-- Trial leads captured from public homepage and signup modals
CREATE TABLE IF NOT EXISTS trial_leads (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL,
    podcast_name TEXT NOT NULL DEFAULT '',
    plan TEXT NOT NULL DEFAULT 'Growth',
    reserved_subdomain TEXT NOT NULL DEFAULT '',
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'PENDING',
    converted_tenant_id BIGINT REFERENCES tenants(id) ON DELETE SET NULL,
    converted_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trial_leads_email ON trial_leads(email);
CREATE INDEX IF NOT EXISTS idx_trial_leads_status ON trial_leads(status);

