"""Run the G6 proof in disposable, loopback-only PostgreSQL and SQLite files."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import secrets
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
from uuid import UUID


def uid(value):
    return str(UUID(int=value))


A, B = uid(1), uid(2)
A1, A2, B1 = uid(11), uid(12), uid(13)
L1, L2, LB, EXPIRED = (uid(i) for i in range(21, 25))
ITEM = 'snapi:42'
CLAIMS = {
    'A1': ('authenticated', A, A1),
    'A2': ('authenticated', A, A2),
    'B1': ('authenticated', B, B1),
    'anon': ('anon', None, None),
    'worker': ('g6_delete_worker', None, None),
}


BOOTSTRAP = """
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE g6_owner NOLOGIN;
CREATE ROLE g6_delete_worker NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
    SELECT coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
$$;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
    SELECT (auth.jwt() ->> 'sub')::uuid;
$$;
GRANT USAGE ON SCHEMA auth TO g6_owner;
"""


def intent(lease, operation, saved, item=ITEM):
    return f"SELECT api.apply_favourite('{lease}', '{uid(operation)}', '{item}', {str(saved).lower()});"


def run(command, **kwargs):
    result = subprocess.run(command, text=True, capture_output=True, timeout=30, **kwargs)
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or result.stdout.strip())
    return result.stdout.strip()


class Postgres:
    def __init__(self, binaries, folder):
        self.binaries = binaries
        self.folder = folder
        self.data = folder / 'postgres'
        self.password = secrets.token_hex(24)
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            self.port = listener.getsockname()[1]

    def tool(self, name):
        return str(self.binaries / (name + ('.exe' if os.name == 'nt' else '')))

    def start(self):
        password_file = self.folder / 'init-password'
        password_file.write_text(self.password + '\n', encoding='ascii')
        try:
            run([self.tool('initdb'), '-D', str(self.data), '-U', 'g6_admin',
                 '--auth=scram-sha-256', '--pwfile', str(password_file), '--encoding=UTF8', '--no-locale'])
        finally:
            password_file.unlink(missing_ok=True)
        # A Windows pg_ctl child can keep inherited capture pipes open after
        # its launcher exits. Route the server to a file and the launcher to NUL.
        subprocess.run([self.tool('pg_ctl'), 'start', '-w', '-D', str(self.data),
                        '-l', str(self.folder / 'postgres.log'), '-o', f'-h 127.0.0.1 -p {self.port}'],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True, timeout=30)

    def stop(self):
        if (self.data / 'postmaster.pid').is_file():
            run([self.tool('pg_ctl'), 'stop', '-w', '-m', 'fast', '-D', str(self.data)])

    def sql(self, statement, actor=None, denial=None, label='g6-proof'):
        prefix = '\\set VERBOSITY sqlstate\n'
        if actor:
            role, subject, session = CLAIMS[actor]
            claims = json.dumps({'sub': subject, 'session_id': session}) if subject else '{}'
            prefix += f"SET ROLE {role}; SET request.jwt.claims = '{claims}';\n"
        result = subprocess.run(
            [self.tool('psql'), '-XqAt', '-w', '-v', 'ON_ERROR_STOP=1',
             '-h', '127.0.0.1', '-p', str(self.port), '-U', 'g6_admin', '-d', 'postgres'],
            input=prefix + statement, text=True, capture_output=True, timeout=18,
            env={**os.environ, 'PGPASSWORD': self.password, 'PGAPPNAME': label},
        )
        if denial:
            assert result.returncode != 0 and denial in result.stderr, (denial, result.stderr)
        elif result.returncode:
            raise RuntimeError(result.stderr.strip())
        return result.stdout.strip()

    def observe(self, app_name, wait):
        for _ in range(30):
            result = self.sql(f"SELECT coalesce(wait_event_type, '') FROM pg_stat_activity WHERE application_name = '{app_name}';")
            if result == wait:
                return
            time.sleep(.05)
        raise AssertionError(f'{app_name} never reached {wait}')


def seed(db):
    schema = Path(__file__).with_name('ownership-proof.sql').read_text(encoding='utf-8')
    db.sql(BOOTSTRAP + schema)
    db.sql(f"INSERT INTO g6.account(subject) VALUES ('{A}'), ('{B}');"
           f"INSERT INTO g6.session(id,subject) VALUES ('{A1}','{A}'),('{A2}','{A}'),('{B1}','{B}');"
           f"INSERT INTO g6.lease VALUES ('{L1}','{A}','{A1}',now()+interval '7 days'),"
           f"('{L2}','{A}','{A2}',now()+interval '7 days'),('{LB}','{B}','{B1}',now()+interval '7 days'),"
           f"('{EXPIRED}','{A}','{A2}',now()-interval '1 day');")


def local_db(path):
    with sqlite3.connect(path) as db:
        db.execute('PRAGMA journal_mode = WAL')
        db.execute('PRAGMA synchronous = FULL')
        db.executescript('''
            CREATE TABLE IF NOT EXISTS projection (content_id TEXT PRIMARY KEY, saved INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS outbox (sequence INTEGER PRIMARY KEY, operation TEXT UNIQUE,
                 content_id TEXT NOT NULL, saved INTEGER NOT NULL);
        ''')
        return db


def crash_write(path, stage):
    db = local_db(path)
    db.execute('BEGIN IMMEDIATE')
    db.execute('INSERT INTO projection VALUES (?, 1)', (ITEM,))
    if stage == 'before_outbox':
        os._exit(86)
    db.execute('INSERT INTO outbox VALUES (1, ?, ?, 1)', (uid(120), ITEM))
    db.commit()
    os._exit(87)


def counts(db):
    selected = db.execute('SELECT count(*) FROM projection').fetchone()[0]
    queued = db.execute('SELECT count(*) FROM outbox').fetchone()[0]
    return selected, queued


def sqlite_checks(folder, snapshot):
    local_a = folder / 'scope-a.sqlite'
    local_b = folder / 'scope-b.sqlite'
    for stage, exit_code, expected in [('before_outbox', 86, (0, 0)), ('after_commit', 87, (1, 1))]:
        child = subprocess.run([sys.executable, '-B', __file__, '--crash', str(local_a), stage], check=False)
        assert child.returncode == exit_code
        db = local_db(local_a)
        assert counts(db) == expected
        db.close()
    print('PASS SQLite process death: before outbox commit 0/0; after commit 1/1.')
    a_db = local_db(local_a)
    b_db = local_db(local_b)
    try:
        # A full snapshot changes the acknowledged baseline. Pending intents
        # remain in a separate table and are reapplied in acceptance order.
        with a_db:
            a_db.execute('DELETE FROM projection')
            a_db.executemany('INSERT INTO projection VALUES (?, 1)',
                             [(row['content_id'],) for row in snapshot['rows']])
            a_db.execute('INSERT OR REPLACE INTO projection '
                         'SELECT content_id, saved FROM outbox ORDER BY sequence')
        assert a_db.execute('SELECT saved FROM projection WHERE content_id=?', (ITEM,)).fetchone() == (1,)
        assert a_db.execute('SELECT operation FROM outbox').fetchone() == (uid(120),)
        print('PASS expired cursor: full server snapshot merged; newer local intent and ID retained.')

        with b_db:
            b_db.execute('INSERT INTO projection VALUES (?, 1)', ('snapi:80',))
            b_db.execute('INSERT INTO outbox VALUES (1, ?, ?, 1)', (uid(120), 'snapi:80'))
        active_scope = ('B', 2)
        captured_scope = ('A', 1)

        def acknowledge(scope, store, operation):
            if scope != active_scope:
                return False
            with store:
                store.execute('DELETE FROM outbox WHERE operation=?', (operation,))
            return True

        assert not acknowledge(captured_scope, b_db, uid(120))
        assert b_db.execute('SELECT content_id FROM projection').fetchall() == [('snapi:80',)]
        assert b_db.execute('SELECT content_id FROM outbox').fetchall() == [('snapi:80',)]
        assert a_db.execute('SELECT count(*) FROM outbox').fetchone() == (1,)
        print('PASS account switch: old acknowledgement with matching UUID dropped; A and B queues retained.')
    finally:
        a_db.close()
        b_db.close()


def postgresql_checks(db, folder):
    print('PostgreSQL', db.sql('SHOW server_version;'), '| SQLite', sqlite3.sqlite_version)
    seed(db)
    save = intent(L1, 101, True)
    committed = db.sql(save, 'A1')
    assert json.loads(committed) == {'revision': 1, 'saved': True}
    assert db.sql(save, 'A1') == committed
    db.sql(intent(L1, 101, False), 'A1', '22023')
    assert db.sql('SELECT count(*) FROM g6.change;') == '1'
    assert db.sql('SELECT count(*) FROM g6.receipt;') == '1'
    print('PASS lost response: replay returned original revision 1; one event/receipt; altered intent denied.')

    assert db.sql('SELECT content_id FROM api.favourite;', 'A1') == ITEM
    assert db.sql('SELECT count(*) FROM api.favourite;', 'B1') == '0'
    assert db.sql(f"UPDATE api.favourite SET subject = '{B}' WHERE subject = '{A}';", 'B1', '42501') == ''
    db.sql(f"DELETE FROM api.favourite WHERE subject = '{A}';", 'B1', '42501')
    db.sql(f"INSERT INTO api.favourite VALUES ('{A}', 'snapi:80', now(), 1);", 'B1', '42501')
    db.sql(intent(L1, 103, False), 'B1', '42501')
    db.sql('SELECT * FROM api.favourite;', 'anon', '42501')
    db.sql(intent(L1, 104, False), 'anon', '42501')
    db.sql(f"SELECT api.erase_library('{A}');", 'B1', '42501')
    assert json.loads(db.sql(intent(LB, 101, True, 'snapi:80'), 'B1'))['revision'] == 1
    assert db.sql('SELECT content_id FROM api.favourite;', 'B1') == 'snapi:80'
    assert db.sql('SELECT content_id FROM api.favourite;', 'A1') == ITEM
    print('PASS role/ownership: A and B read/write only own scopes, anon/RPC foreign lease/forged owner/admin erase denied.')

    with ThreadPoolExecutor(2) as pool:
        first = pool.submit(db.sql, 'BEGIN; ' + intent(L1, 105, True) + 'SELECT pg_sleep(3); COMMIT;', 'A1', None, 'first-save')
        db.observe('first-save', 'Timeout')
        second = pool.submit(db.sql, intent(L2, 106, False), 'A2', None, 'second-remove')
        db.observe('second-remove', 'Lock')
        assert json.loads(first.result().splitlines()[0])['revision'] == 2
        assert json.loads(second.result()) == {'revision': 3, 'saved': False}
    for actor in ('A1', 'A2'):
        delta = json.loads(db.sql('SELECT api.pull_library(1);', actor))
        assert delta['cursor'] == 3 and [row['saved'] for row in delta['rows']] == [True, False]
        assert db.sql('SELECT count(*) FROM api.favourite;', actor) == '0'
    assert db.sql(save, 'A1') == committed
    assert db.sql('SELECT count(*) FROM api.favourite;', 'A1') == '0'
    print('PASS two-device race: save r2, remove r3; late replay returned r1 and did not restore the item.')

    db.sql(f"BEGIN; UPDATE g6.account SET cursor_floor=2 WHERE subject='{A}';"
           f"DELETE FROM g6.change WHERE subject='{A}' AND revision<=2; COMMIT;")
    assert json.loads(db.sql('SELECT api.pull_library(1);', 'A2'))['kind'] == 'resync_required'
    snapshot = json.loads(db.sql('SELECT api.pull_library();', 'A2'))
    assert snapshot['cursor'] == 3 and snapshot['rows'] == []
    sqlite_checks(folder, snapshot)

    db.sql(intent(EXPIRED, 109, True), 'A2', '42501')
    with ThreadPoolExecutor(2) as pool:
        closing = pool.submit(db.sql, 'BEGIN; SELECT api.close_library_session(); SELECT pg_sleep(3); COMMIT;',
                              'A1', None, 'close-a1')
        db.observe('close-a1', 'Timeout')
        replay = pool.submit(db.sql, intent(L1, 110, True), 'A1', '42501', 'replay-a1')
        db.observe('replay-a1', 'Lock')
        closing.result()
        replay.result()
    db.sql('SELECT api.close_library_session();', 'A1')
    db.sql(save, 'A1', '42501')
    db.sql('SELECT api.pull_library();', 'A1', '42501')
    assert json.loads(db.sql('SELECT api.pull_library();', 'A2'))['cursor'] == 3
    print('PASS logout/expiry: expired lease and retired session denied, repeat close safe, A2 remains admitted.')

    with ThreadPoolExecutor(2) as pool:
        deletion = pool.submit(db.sql, f"BEGIN; SELECT api.erase_library('{A}'); SELECT pg_sleep(3); COMMIT;",
                               'worker', None, 'delete-a')
        db.observe('delete-a', 'Timeout')
        replay = pool.submit(db.sql, intent(L2, 111, True), 'A2', '42501', 'replay-a')
        db.observe('replay-a', 'Lock')
        deletion.result()
        replay.result()
    db.sql(intent(L2, 106, False), 'A2', '42501')
    assert db.sql(f"SELECT count(*) FROM g6.receipt WHERE subject='{A}';") == '0'
    assert db.sql(f"SELECT count(*) FROM g6.change WHERE subject='{A}';") == '0'
    assert db.sql('SELECT content_id FROM api.favourite;', 'B1') == 'snapi:80'
    assert db.sql('SELECT count(*) FROM api.favourite;', 'A2') == '0'
    print('PASS deletion race: queued replay waited and was denied; stale receipt denied, A erased, B intact.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pg-bin', type=Path)
    parser.add_argument('--crash', nargs=2)
    args = parser.parse_args()
    if args.crash:
        crash_write(Path(args.crash[0]), args.crash[1])
    elif args.pg_bin:
        with tempfile.TemporaryDirectory(prefix='orbit-g6-') as temporary:
            folder = Path(temporary)
            database = Postgres(args.pg_bin, folder)
            try:
                database.start()
                postgresql_checks(database, folder)
            finally:
                database.stop()
    else:
        parser.error('--pg-bin is required')
