-- Disposable proof only. The harness supplies the three Supabase-style roles
-- and an auth context stub. Never run that harness against shared infrastructure.
CREATE SCHEMA g6 AUTHORIZATION g6_owner;
CREATE SCHEMA api AUTHORIZATION g6_owner;
SET ROLE g6_owner;

CREATE DOMAIN g6.content_id AS text CHECK (VALUE ~ '^snapi:[1-9][0-9]{0,18}$');
CREATE TABLE g6.account (
    subject uuid PRIMARY KEY,
    active boolean NOT NULL DEFAULT true,
    revision bigint NOT NULL DEFAULT 0 CHECK (revision >= 0),
    cursor_floor bigint NOT NULL DEFAULT 0 CHECK (cursor_floor BETWEEN 0 AND revision)
);
CREATE TABLE g6.session (
    id uuid PRIMARY KEY,
    subject uuid NOT NULL REFERENCES g6.account,
    active boolean NOT NULL DEFAULT true,
    UNIQUE (id, subject)
);
CREATE TABLE g6.lease (
    id uuid PRIMARY KEY,
    subject uuid NOT NULL REFERENCES g6.account,
    session_id uuid NOT NULL,
    expires_at timestamptz NOT NULL,
    UNIQUE (id, subject),
    FOREIGN KEY (session_id, subject) REFERENCES g6.session (id, subject)
);
CREATE TABLE api.favourite (
    subject uuid NOT NULL REFERENCES g6.account,
    content_id g6.content_id NOT NULL,
    saved_at timestamptz NOT NULL,
    revision bigint NOT NULL CHECK (revision > 0),
    PRIMARY KEY (subject, content_id)
);
CREATE TABLE g6.change (
    subject uuid NOT NULL REFERENCES g6.account,
    revision bigint NOT NULL CHECK (revision > 0),
    content_id g6.content_id NOT NULL,
    saved boolean NOT NULL,
    saved_at timestamptz CHECK (saved = (saved_at IS NOT NULL)),
    recorded_at timestamptz NOT NULL,
    PRIMARY KEY (subject, revision)
);
CREATE TABLE g6.receipt (
    subject uuid NOT NULL REFERENCES g6.account,
    lease_id uuid NOT NULL,
    operation_id uuid NOT NULL,
    content_id g6.content_id NOT NULL,
    saved boolean NOT NULL,
    revision bigint NOT NULL CHECK (revision > 0),
    recorded_at timestamptz NOT NULL,
    PRIMARY KEY (subject, lease_id, operation_id),
    FOREIGN KEY (lease_id, subject) REFERENCES g6.lease (id, subject)
);
CREATE INDEX receipt_recorded_at ON g6.receipt (recorded_at);
CREATE INDEX change_recorded_at ON g6.change (recorded_at);
CREATE INDEX session_subject ON g6.session (subject);
CREATE INDEX lease_expiry ON g6.lease (expires_at);

CREATE FUNCTION g6.session_id() RETURNS uuid
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (auth.jwt() ->> 'session_id')::uuid;
$$;

CREATE FUNCTION g6.can_read(p_subject uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT p_subject = auth.uid() AND EXISTS (
        SELECT 1 FROM g6.account a JOIN g6.session s USING (subject)
        WHERE a.subject = p_subject AND s.id = g6.session_id() AND a.active AND s.active
    );
$$;

ALTER TABLE api.favourite ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_favourites ON api.favourite FOR SELECT TO authenticated
    USING (g6.can_read(subject));

CREATE FUNCTION g6.lock_active() RETURNS g6.account
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    owner_row g6.account;
BEGIN
    SELECT * INTO owner_row FROM g6.account WHERE subject = auth.uid() FOR UPDATE;
    IF NOT FOUND OR NOT owner_row.active OR NOT EXISTS (
        SELECT 1 FROM g6.session WHERE subject = owner_row.subject AND id = g6.session_id() AND active
    ) THEN
        RAISE EXCEPTION 'session no longer admitted' USING ERRCODE = '42501';
    END IF;
    RETURN owner_row;
END;
$$;

CREATE FUNCTION api.apply_favourite(
    p_lease uuid, p_operation uuid, p_content text, p_saved boolean
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    owner_row g6.account := g6.lock_active();
    item g6.content_id := p_content;
    ticket g6.lease;
    receipt g6.receipt;
    accepted_revision bigint;
    saved_time timestamptz;
    write_time timestamptz := clock_timestamp();
BEGIN
    IF item IS NULL OR p_operation IS NULL OR p_saved IS NULL THEN
        RAISE EXCEPTION 'missing intent' USING ERRCODE = '22023';
    END IF;
    SELECT * INTO ticket FROM g6.lease
    WHERE id = p_lease AND subject = owner_row.subject AND session_id = g6.session_id();
    IF NOT FOUND THEN
        RAISE EXCEPTION 'lease not admitted' USING ERRCODE = '42501';
    END IF;
    SELECT * INTO receipt FROM g6.receipt
    WHERE subject = owner_row.subject AND lease_id = p_lease AND operation_id = p_operation;
    IF FOUND THEN
        IF receipt.content_id <> item OR receipt.saved <> p_saved THEN
            RAISE EXCEPTION 'intent mismatch' USING ERRCODE = '22023';
        END IF;
        RETURN jsonb_build_object('revision', receipt.revision, 'saved', receipt.saved);
    END IF;
    IF ticket.expires_at <= write_time THEN
        RAISE EXCEPTION 'lease expired' USING ERRCODE = '42501';
    END IF;
    UPDATE g6.account SET revision = revision + 1 WHERE subject = owner_row.subject
        RETURNING revision INTO accepted_revision;
    IF p_saved THEN
        INSERT INTO api.favourite VALUES (owner_row.subject, item, write_time, accepted_revision)
        ON CONFLICT (subject, content_id) DO UPDATE SET revision = EXCLUDED.revision
        RETURNING saved_at INTO saved_time;
    ELSE
        DELETE FROM api.favourite WHERE subject = owner_row.subject AND content_id = item;
    END IF;
    INSERT INTO g6.change VALUES (owner_row.subject, accepted_revision, item, p_saved, saved_time, write_time);
    INSERT INTO g6.receipt VALUES (owner_row.subject, p_lease, p_operation, item, p_saved,
        accepted_revision, write_time);
    RETURN jsonb_build_object('revision', accepted_revision, 'saved', p_saved);
END;
$$;

CREATE FUNCTION api.pull_library(p_after bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    owner_row g6.account := g6.lock_active();
    rows_json jsonb;
    page_end bigint;
BEGIN
    IF p_after IS NULL THEN
        SELECT coalesce(jsonb_agg(jsonb_build_object('content_id', content_id,
            'saved_at', saved_at, 'revision', revision) ORDER BY content_id), '[]'::jsonb)
        INTO rows_json FROM api.favourite WHERE subject = owner_row.subject;
        RETURN jsonb_build_object('kind', 'snapshot', 'cursor', owner_row.revision, 'rows', rows_json);
    END IF;
    IF p_after NOT BETWEEN owner_row.cursor_floor AND owner_row.revision THEN
        RETURN jsonb_build_object('kind', 'resync_required');
    END IF;
    SELECT coalesce(max(revision), p_after),
        coalesce(jsonb_agg(jsonb_build_object('content_id', content_id,
            'saved', saved, 'revision', revision, 'saved_at', saved_at) ORDER BY revision), '[]'::jsonb)
    INTO page_end, rows_json FROM (
        SELECT * FROM g6.change WHERE subject = owner_row.subject AND revision > p_after
        ORDER BY revision LIMIT 100
    ) AS page;
    RETURN jsonb_build_object('kind', 'delta', 'cursor', page_end,
        'has_more', page_end < owner_row.revision, 'rows', rows_json);
END;
$$;

CREATE FUNCTION api.close_library_session() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    IF auth.uid() IS NULL OR g6.session_id() IS NULL THEN
        RAISE EXCEPTION 'session missing' USING ERRCODE = '42501';
    END IF;
    PERFORM 1 FROM g6.account WHERE subject = auth.uid() FOR UPDATE;
    UPDATE g6.session SET active = false WHERE subject = auth.uid() AND id = g6.session_id();
END;
$$;

CREATE FUNCTION api.erase_library(p_subject uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    UPDATE g6.account SET active = false WHERE subject = p_subject;
    IF NOT FOUND THEN
        RETURN;
    END IF;
    DELETE FROM g6.receipt WHERE subject = p_subject;
    DELETE FROM g6.change WHERE subject = p_subject;
    DELETE FROM api.favourite WHERE subject = p_subject;
    DELETE FROM g6.lease WHERE subject = p_subject;
    DELETE FROM g6.session WHERE subject = p_subject;
END;
$$;

REVOKE ALL ON SCHEMA g6, api FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA g6, api FROM PUBLIC;
GRANT USAGE ON SCHEMA api TO anon, authenticated, g6_delete_worker;
GRANT SELECT ON api.favourite TO authenticated;
GRANT EXECUTE ON FUNCTION g6.can_read(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION api.apply_favourite(uuid, uuid, text, boolean),
    api.pull_library(bigint), api.close_library_session() TO authenticated;
GRANT EXECUTE ON FUNCTION api.erase_library(uuid) TO g6_delete_worker;
RESET ROLE;
