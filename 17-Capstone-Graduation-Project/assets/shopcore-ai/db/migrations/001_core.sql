-- Three roles. Nobody who serves a request owns the tables, so nobody can switch isolation off.
CREATE ROLE shopcore_owner NOLOGIN;
CREATE ROLE shopcore_app    LOGIN PASSWORD :'app_password'    NOSUPERUSER NOCREATEDB NOBYPASSRLS;
CREATE ROLE shopcore_worker LOGIN PASSWORD :'worker_password' NOSUPERUSER NOCREATEDB NOBYPASSRLS;

CREATE EXTENSION IF NOT EXISTS vector;
GRANT USAGE, CREATE ON SCHEMA public TO shopcore_owner;
GRANT USAGE ON SCHEMA public TO shopcore_app, shopcore_worker;
SET ROLE shopcore_owner;

-- The tenant of the current transaction. Empty or missing means NULL, and NULL matches no row.
CREATE FUNCTION current_tenant() RETURNS uuid
LANGUAGE sql STABLE AS $$
    SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid
$$;

CREATE TABLE tenants (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{2,40}$'),
    name                text NOT NULL,
    plan                text NOT NULL DEFAULT 'growth',
    monthly_token_limit bigint NOT NULL DEFAULT 2000000 CHECK (monthly_token_limit >= 0),
    ai_enabled          boolean NOT NULL DEFAULT true,
    created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id            uuid PRIMARY KEY,
    tenant_id     uuid NOT NULL REFERENCES tenants (id),
    email         text NOT NULL,
    display_name  text NOT NULL,
    password_hash text NOT NULL,
    role          text NOT NULL CHECK (role IN ('customer', 'agent', 'admin')),
    erased_at     timestamptz,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, email),
    UNIQUE (tenant_id, id)
);

CREATE TABLE refresh_tokens (
    id         uuid PRIMARY KEY,
    tenant_id  uuid NOT NULL,
    user_id    uuid NOT NULL,
    family_id  uuid NOT NULL,
    token_hash text NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at    timestamptz,
    revoked_at timestamptz,
    FOREIGN KEY (tenant_id, user_id) REFERENCES users (tenant_id, id)
);
CREATE INDEX refresh_tokens_family ON refresh_tokens (tenant_id, family_id);

CREATE TABLE products (
    id          uuid PRIMARY KEY,
    tenant_id   uuid NOT NULL REFERENCES tenants (id),
    sku         text NOT NULL,
    name        text NOT NULL,
    description text NOT NULL DEFAULT '',
    category    text NOT NULL,
    price_cents bigint NOT NULL CHECK (price_cents > 0),
    stock       integer NOT NULL CHECK (stock >= 0),
    created_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, sku),
    UNIQUE (tenant_id, id)
);
-- Matches the keyset page query exactly: newest first inside one tenant.
CREATE INDEX products_page ON products (tenant_id, created_at DESC, id DESC);

CREATE TABLE orders (
    id          uuid PRIMARY KEY,
    tenant_id   uuid NOT NULL,
    number      bigint NOT NULL GENERATED ALWAYS AS IDENTITY (START WITH 1001),
    user_id     uuid NOT NULL,
    status      text NOT NULL CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded')),
    total_cents bigint NOT NULL CHECK (total_cents > 0),
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, id),
    UNIQUE (tenant_id, number),
    FOREIGN KEY (tenant_id, user_id) REFERENCES users (tenant_id, id)
);
CREATE INDEX orders_by_user ON orders (tenant_id, user_id, created_at DESC);

CREATE TABLE order_lines (
    tenant_id        uuid NOT NULL,
    order_id         uuid NOT NULL,
    product_id       uuid NOT NULL,
    product_name     text NOT NULL,
    quantity         integer NOT NULL CHECK (quantity BETWEEN 1 AND 20),
    unit_price_cents bigint NOT NULL CHECK (unit_price_cents > 0),
    PRIMARY KEY (tenant_id, order_id, product_id),
    FOREIGN KEY (tenant_id, order_id) REFERENCES orders (tenant_id, id),
    FOREIGN KEY (tenant_id, product_id) REFERENCES products (tenant_id, id)
);

CREATE TABLE idempotency_keys (
    tenant_id     uuid NOT NULL,
    user_id       uuid NOT NULL,
    key           text NOT NULL CHECK (length(key) BETWEEN 8 AND 100),
    request_hash  text NOT NULL,
    response_body jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, user_id, key)
);

CREATE TABLE support_tickets (
    id         uuid PRIMARY KEY,
    tenant_id  uuid NOT NULL,
    user_id    uuid NOT NULL,
    subject    text NOT NULL,
    body       text NOT NULL,
    status     text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (tenant_id, user_id) REFERENCES users (tenant_id, id)
);

-- Every risky or personal-data action leaves a row here. The app can add and read, never change.
CREATE TABLE audit_log (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id  uuid NOT NULL,
    actor_id   uuid,
    action     text NOT NULL,
    subject    text NOT NULL,
    details    jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_recent ON audit_log (tenant_id, id DESC);

RESET ROLE;
