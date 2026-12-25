SET ROLE shopcore_owner;

-- Events are written in the same transaction as the change they describe.
CREATE TABLE outbox (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id    uuid NOT NULL,
    type         text NOT NULL,
    payload      jsonb NOT NULL,
    traceparent  text,
    attempts     integer NOT NULL DEFAULT 0,
    available_at timestamptz NOT NULL DEFAULT now(),
    processed_at timestamptz,
    dead_at      timestamptz,
    last_error   text,
    created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX outbox_ready ON outbox (available_at, id) WHERE processed_at IS NULL AND dead_at IS NULL;

-- Workers must see events of every tenant, but nothing else. These three functions are that small door:
-- SECURITY DEFINER runs them as the owner, so the worker role itself never bypasses row security.
CREATE FUNCTION outbox_claim(types text[], batch integer, lease interval)
RETURNS TABLE (id bigint, tenant_id uuid, type text, payload jsonb, traceparent text, attempts integer)
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    UPDATE outbox o
    SET attempts = o.attempts + 1, available_at = now() + lease
    WHERE o.id IN (
        SELECT c.id FROM outbox c
        WHERE c.processed_at IS NULL AND c.dead_at IS NULL
          AND c.available_at <= now() AND c.type = ANY (types)
        ORDER BY c.id
        LIMIT batch
        FOR UPDATE SKIP LOCKED
    )
    RETURNING o.id, o.tenant_id, o.type, o.payload, o.traceparent, o.attempts
$$;

CREATE FUNCTION outbox_complete(event_id bigint) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    UPDATE outbox SET processed_at = now(), last_error = NULL WHERE id = event_id
$$;

-- Wait longer after every failure; after five tries park the event for a human.
CREATE FUNCTION outbox_fail(event_id bigint, reason text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    UPDATE outbox
    SET last_error = left(reason, 500),
        available_at = now() + (interval '2 seconds' * power(2, attempts)),
        dead_at = CASE WHEN attempts >= 5 THEN now() END
    WHERE id = event_id
$$;

-- If a server dies in the middle of an answer, its reserved tokens must come back.
CREATE FUNCTION release_stale_reservations(older_than interval) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE released integer;
BEGIN
    WITH stale AS (
        UPDATE ai_calls SET outcome = 'expired', settled_at = now()
        WHERE outcome = 'running' AND created_at < now() - older_than
        RETURNING tenant_id, month, reserved_tokens
    ), totals AS (
        SELECT tenant_id, month, sum(reserved_tokens) AS tokens FROM stale GROUP BY tenant_id, month
    )
    UPDATE ai_budget b SET reserved = b.reserved - t.tokens
    FROM totals t WHERE b.tenant_id = t.tenant_id AND b.month = t.month;
    GET DIAGNOSTICS released = ROW_COUNT;
    RETURN released;
END $$;

-- Login happens before a tenant is known; this answers only "which id has this slug".
CREATE FUNCTION tenant_id_for_slug(wanted text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT id FROM tenants WHERE slug = wanted
$$;

RESET ROLE;
