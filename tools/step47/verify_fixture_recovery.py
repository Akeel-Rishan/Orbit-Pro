"""Demonstrate deletion suppression after restoring a disposable G6 fixture."""

import argparse
import hashlib
import os
from pathlib import Path
import sys
import tempfile
from time import perf_counter

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'step46'))
import run_proof as g6


def archive_command(db, tool, *args):
    return g6.run(
        [db.tool(tool), '-h', '127.0.0.1', '-p', str(db.port), '-U', 'g6_admin',
         '-w', '-d', 'postgres', *args],
        env={**os.environ, 'PGPASSWORD': db.password},
    )


def schema_digest(db):
    schema = archive_command(
        db, 'pg_dump', '--schema-only', '--restrict-key=OrbitFixtureSchemaCheck',
    )
    return hashlib.sha256(schema.encode('utf-8')).hexdigest()


def check_recovery(source, restored, archive):
    source.start()
    g6.seed(source)
    original_operation = g6.intent(g6.L1, 501, True)
    other_operation = g6.intent(g6.LB, 502, True, 'snapi:80')
    saved_items = 'SELECT content_id FROM api.favourite;'
    source.sql(original_operation, 'A1')
    other_receipt = source.sql(other_operation, 'B1')
    expected_schema = schema_digest(source)
    archive_command(source, 'pg_dump', '--format=custom', '--file', str(archive))
    backup_finished = perf_counter()

    source.sql(f"SELECT api.erase_library('{g6.A}');", 'worker')
    source.sql(original_operation, 'A1', '42501')
    deleted_subject = source.sql(f"SELECT subject FROM g6.account WHERE subject='{g6.A}' AND NOT active;")
    assert deleted_subject == g6.A

    restored.start()
    # Cluster roles are outside the database archive. Restore into a separate
    # fixture with those role names and keep it closed to all real clients.
    restored.sql(g6.BOOTSTRAP.split('CREATE SCHEMA auth;', 1)[0])
    restore_started = perf_counter()
    archive_command(restored, 'pg_restore', '--exit-on-error', str(archive))
    restore_finished = perf_counter()
    assert schema_digest(restored) == expected_schema
    print(f'PASS restored schema and grants match fixture SHA-256 {expected_schema}.')

    assert restored.sql(saved_items, 'A1') == g6.ITEM
    assert restored.sql(saved_items, 'B1') == 'snapi:80'
    restored.sql(saved_items, 'anon', '42501')
    restored.sql(original_operation, 'B1', '42501')
    print('PASS negative control: the older archive restored the deleted fixture library. Role isolation still held.')

    # The surviving source supplies a synthetic deletion marker for this drill.
    restored.sql(f"SELECT api.erase_library('{deleted_subject}');", 'worker')
    restored.sql(original_operation, 'A1', '42501')
    restored.sql(g6.intent(g6.L1, 503, True), 'A1', '42501')
    restored.sql('SELECT api.pull_library();', 'A1', '42501')
    assert restored.sql(saved_items, 'A1') == ''
    assert restored.sql(saved_items, 'B1') == 'snapi:80'
    assert restored.sql(other_operation, 'B1') == other_receipt
    assert restored.sql(f"""
        SELECT (SELECT count(*) FROM api.favourite WHERE subject='{g6.A}')
             + (SELECT count(*) FROM g6.receipt WHERE subject='{g6.A}')
             + (SELECT count(*) FROM g6.change WHERE subject='{g6.A}');
    """) == '0'
    ready = perf_counter()
    print('PASS recovery: suppression blocked pull and replay, purged A records, and preserved B library and receipt.')
    print(f'Archive bytes: {archive.stat().st_size}.')
    print(f'Backup age at restore start: {restore_started - backup_finished:.3f}s.')
    print(f'pg_restore elapsed: {restore_finished - restore_started:.3f}s.')
    print(f'Restore start through suppression and verification: {ready - restore_started:.3f}s.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pg-bin', type=Path, required=True)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='orbit-step47-') as directory:
        folder = Path(directory)
        for name in ('source', 'restored'):
            (folder / name).mkdir()
        source = g6.Postgres(args.pg_bin, folder / 'source')
        restored = g6.Postgres(args.pg_bin, folder / 'restored')
        try:
            check_recovery(source, restored, folder / 'before-deletion.dump')
        finally:
            try:
                restored.stop()
            finally:
                source.stop()
