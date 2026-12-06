-- ============================================================================
-- PROMPT-ENGINEER-HUB v9.0: OWNER-ONLY + 7-ROLE RBAC + PROMPT LIBRARY + WORM
-- Jalankan di Supabase SQL Editor (PostgreSQL 15+)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
    CREATE TYPE public.hub_role AS ENUM (
        'owner_super_admin',
        'exec_ceo',
        'finance_cfo',
        'data_analyst',
        'industry_auditor',
        'ops_manager',
        'invited_viewer'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. ALLOWLIST PRIBADI OWNER (DEFAULT-DENY)
CREATE TABLE IF NOT EXISTS public.hub_access_allowlist (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email                VARCHAR(180) NOT NULL UNIQUE,
    full_name            VARCHAR(150) NOT NULL,
    role                 public.hub_role NOT NULL DEFAULT 'invited_viewer',
    pass_salt            TEXT NOT NULL,
    pass_hash            TEXT NOT NULL,
    pin_code             VARCHAR(12) NOT NULL,
    is_approved_by_owner BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by          VARCHAR(180),
    approved_at          TIMESTAMPTZ,
    revoked_at           TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PUSTAKA PROMPT ANTI-HALUSINASI TERSIMPAN (/promptengineer)
CREATE TABLE IF NOT EXISTS public.hub_prompt_library (
    prompt_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                VARCHAR(180) NOT NULL,
    purpose_key          VARCHAR(50) NOT NULL,
    target_ai            VARCHAR(40) NOT NULL,
    prompt_text          TEXT NOT NULL,
    injected_market      BOOLEAN NOT NULL DEFAULT FALSE,
    author_email         VARCHAR(180) NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ANOTASI EKSEKUTIF 1.000.000 PESAN
CREATE TABLE IF NOT EXISTS public.hub_exec_annotations (
    annotation_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_index        INTEGER NOT NULL CHECK (message_index BETWEEN 1 AND 1000000),
    accent_color         VARCHAR(24) NOT NULL,
    sector_code          VARCHAR(60) NOT NULL,
    author_email         VARCHAR(180) NOT NULL,
    decision_note        TEXT NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SNAPSHOT PASAR RIIL IDX & GLOBAL
CREATE TABLE IF NOT EXISTS public.hub_market_snapshots (
    snapshot_id          BIGSERIAL PRIMARY KEY,
    captured_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ihsg_price           NUMERIC(14,2),
    usd_idr_rate         NUMERIC(14,2),
    payload_json         JSONB NOT NULL
);

-- 5. WORM AUDIT LOGS (APPEND-ONLY ISO 27001)
CREATE TABLE IF NOT EXISTS public.hub_audit_logs (
    log_id               BIGSERIAL PRIMARY KEY,
    event_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_email          VARCHAR(180) NOT NULL,
    actor_role           VARCHAR(40) NOT NULL,
    action               VARCHAR(60) NOT NULL,
    outcome              VARCHAR(20) NOT NULL,
    meta_json            JSONB NOT NULL DEFAULT '{}'::JSONB
);

CREATE OR REPLACE FUNCTION public.fn_hub_audit_worm()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'WORM POLICY: hub_audit_logs bersifat append-only dan tidak boleh diubah/dihapus.' USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_hub_audit_worm ON public.hub_audit_logs;
CREATE TRIGGER trg_hub_audit_worm
    BEFORE UPDATE OR DELETE ON public.hub_audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.fn_hub_audit_worm();

ALTER TABLE public.hub_access_allowlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_prompt_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_exec_annotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_market_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.hub_access_allowlist FROM anon, authenticated;
REVOKE ALL ON public.hub_prompt_library FROM anon, authenticated;
REVOKE ALL ON public.hub_audit_logs FROM anon, authenticated;