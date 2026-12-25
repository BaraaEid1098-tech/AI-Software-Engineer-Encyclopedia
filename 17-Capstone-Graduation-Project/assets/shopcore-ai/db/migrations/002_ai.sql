SET ROLE shopcore_owner;

-- One spelling for Arabic text, so a search for "الارجاع" also finds "الإرجاع".
CREATE FUNCTION normalize_text(input text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
    SELECT translate(
        regexp_replace(lower(input), '[\u064B-\u0652\u0640]', '', 'g'),
        'أإآىة', 'ااايه')
$$;

CREATE TABLE documents (
    id         uuid PRIMARY KEY,
    tenant_id  uuid NOT NULL REFERENCES tenants (id),
    title      text NOT NULL,
    body       text NOT NULL CHECK (length(body) BETWEEN 20 AND 200000),
    status     text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'indexed', 'failed')),
    error      text,
    created_at timestamptz NOT NULL DEFAULT now(),
    indexed_at timestamptz,
    UNIQUE (tenant_id, id)
);

CREATE TABLE chunks (
    id          uuid PRIMARY KEY,
    tenant_id   uuid NOT NULL,
    document_id uuid NOT NULL,
    ordinal     integer NOT NULL,
    heading     text NOT NULL,
    content     text NOT NULL,
    model       text NOT NULL,
    embedding   vector(384) NOT NULL,
    tsv         tsvector GENERATED ALWAYS AS
                (to_tsvector('simple', normalize_text(heading || ' ' || content))) STORED,
    UNIQUE (tenant_id, document_id, ordinal),
    FOREIGN KEY (tenant_id, document_id) REFERENCES documents (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX chunks_embedding ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX chunks_tsv ON chunks USING gin (tsv);
CREATE INDEX chunks_tenant ON chunks (tenant_id);

CREATE TABLE conversations (
    id         uuid PRIMARY KEY,
    tenant_id  uuid NOT NULL,
    user_id    uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, id),
    FOREIGN KEY (tenant_id, user_id) REFERENCES users (tenant_id, id)
);

CREATE TABLE messages (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id       uuid NOT NULL,
    conversation_id uuid NOT NULL,
    role            text NOT NULL CHECK (role IN ('user', 'assistant')),
    content         text NOT NULL,
    citations       jsonb NOT NULL DEFAULT '[]',
    created_at      timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (tenant_id, conversation_id) REFERENCES conversations (tenant_id, id)
);
CREATE INDEX messages_by_conversation ON messages (tenant_id, conversation_id, id);

-- One row per tenant and month. "reserved" is money promised to answers that are still running.
CREATE TABLE ai_budget (
    tenant_id uuid NOT NULL REFERENCES tenants (id),
    month     date NOT NULL,
    used      bigint NOT NULL DEFAULT 0 CHECK (used >= 0),
    reserved  bigint NOT NULL DEFAULT 0 CHECK (reserved >= 0),
    PRIMARY KEY (tenant_id, month)
);

-- One row per question: who asked, what it cost, how fast it was, how it ended.
CREATE TABLE ai_calls (
    id              uuid PRIMARY KEY,
    tenant_id       uuid NOT NULL REFERENCES tenants (id),
    user_id         uuid NOT NULL,
    month           date NOT NULL,
    reserved_tokens bigint NOT NULL,
    model           text,
    input_tokens    integer NOT NULL DEFAULT 0,
    output_tokens   integer NOT NULL DEFAULT 0,
    cost_usd        numeric(12, 6) NOT NULL DEFAULT 0,
    ttft_ms         integer,
    total_ms        integer,
    outcome         text NOT NULL DEFAULT 'running'
                    CHECK (outcome IN ('running', 'answered', 'abstained', 'needs_approval', 'cancelled', 'failed', 'expired')),
    created_at      timestamptz NOT NULL DEFAULT now(),
    settled_at      timestamptz
);
CREATE INDEX ai_calls_by_month ON ai_calls (tenant_id, month);
CREATE INDEX ai_calls_running ON ai_calls (created_at) WHERE outcome = 'running';

-- A tool that moves money stops here until a person decides.
CREATE TABLE approvals (
    id           uuid PRIMARY KEY,
    tenant_id    uuid NOT NULL REFERENCES tenants (id),
    tool         text NOT NULL,
    arguments    jsonb NOT NULL,
    summary      text NOT NULL,
    requested_by uuid NOT NULL,
    status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'failed')),
    decided_by   uuid,
    decided_at   timestamptz,
    result       text,
    created_at   timestamptz NOT NULL DEFAULT now(),
    CHECK ((status = 'pending') = (decided_by IS NULL)),
    CHECK (decided_by IS NULL OR decided_by <> requested_by)
);
CREATE INDEX approvals_pending ON approvals (tenant_id, created_at) WHERE status = 'pending';

CREATE TABLE refunds (
    id           uuid PRIMARY KEY,
    tenant_id    uuid NOT NULL,
    order_id     uuid NOT NULL,
    amount_cents bigint NOT NULL CHECK (amount_cents > 0),
    approval_id  uuid NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, order_id),
    FOREIGN KEY (tenant_id, order_id) REFERENCES orders (tenant_id, id)
);

RESET ROLE;
