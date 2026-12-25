SET ROLE shopcore_owner;

-- Row Level Security: the database itself adds "tenant_id = current_tenant()" to every query.
DO $$
DECLARE t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['users','refresh_tokens','products','orders','order_lines','idempotency_keys',
                             'support_tickets','audit_log','documents','chunks','conversations','messages',
                             'ai_budget','ai_calls','approvals','refunds','outbox']
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
        EXECUTE format('CREATE POLICY tenant_only ON %I USING (tenant_id = current_tenant()) '
                       'WITH CHECK (tenant_id = current_tenant())', t);
    END LOOP;
END $$;

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_tenant ON tenants USING (id = current_tenant());

-- Least privilege: each role gets only the verbs it really uses.
GRANT SELECT, INSERT, UPDATE ON users, refresh_tokens, products, orders, idempotency_keys, support_tickets,
      conversations, ai_budget, ai_calls, approvals TO shopcore_app;
GRANT SELECT, INSERT ON order_lines, messages, refunds, audit_log, outbox TO shopcore_app;
GRANT SELECT, INSERT, DELETE ON documents TO shopcore_app;
GRANT UPDATE (content) ON messages TO shopcore_app;
GRANT SELECT ON chunks, tenants TO shopcore_app;
GRANT UPDATE (ai_enabled) ON tenants TO shopcore_app;

GRANT SELECT, UPDATE (status, error, indexed_at) ON documents TO shopcore_worker;
GRANT SELECT, INSERT, DELETE ON chunks TO shopcore_worker;

REVOKE EXECUTE ON FUNCTION outbox_claim(text[], integer, interval), outbox_complete(bigint), outbox_fail(bigint, text),
       release_stale_reservations(interval), tenant_id_for_slug(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION outbox_claim(text[], integer, interval), outbox_complete(bigint), outbox_fail(bigint, text)
      TO shopcore_app, shopcore_worker;
GRANT EXECUTE ON FUNCTION release_stale_reservations(interval), tenant_id_for_slug(text) TO shopcore_app;

RESET ROLE;
