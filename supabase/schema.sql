-- ============================================================================
-- PROMPT-ENGINEER-HUB: OWNER-ONLY ZERO-TRUST + 7-ROLE RBAC + WORM AUDIT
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

-- 1. DAFTAR IZIN PRIBADI OWNER (DEFAULT-DENY: TANPA IZIN OWNER = DITOLAK)
CREATE TABLE IF NOT EXISTS public.hub_access_allowlist (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               VARCHAR(180) NOT NULL UNIQUE,
    full_name           VARCHAR(150) NOT NULL,
    role                public.hub_role NOT NULL DEFAULT 'invited_viewer',
    pass_salt           TEXT NOT NULL,
    pass_hash           TEXT NOT NULL,
    pin_code            VARCHAR(12) NOT NULL,
    is_approved_by_owner BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by         VARCHAR(180),
    approved_at         TIMESTAMPTZ,
    revoked_at          TIMESTAMPTZ,
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ANOTASI EKSEKUTIF UNTUK 1.000.000 PESAN (MSG-0000001 s.d. MSG-1000000)
CREATE TABLE IF NOT EXISTS public.hub_exec_annotations (
    annotation_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_index       INTEGER NOT NULL CHECK (message_index BETWEEN 1 AND 1000000),
    accent_color        VARCHAR(24) NOT NULL,
    sector_code         VARCHAR(40) NOT NULL,
    author_email        VARCHAR(180) NOT NULL,
    decision_note       TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SNAPSHOT ANALITIK PASAR RIIL (IDX & GLOBAL)
CREATE TABLE IF NOT EXISTS public.hub_market_snapshots (
    snapshot_id         BIGSERIAL PRIMARY KEY,
    captured_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ihsg_price          NUMERIC(14,2),
    usd_idr_rate        NUMERIC(14,2),
    payload_json        JSONB NOT NULL
);

-- 4. AUDIT TRAIL WORM (APPEND-ONLY ANTI-TAMPER ISO 27001)
CREATE TABLE IF NOT EXISTS public.hub_audit_logs (
    log_id              BIGSERIAL PRIMARY KEY,
    event_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_email         VARCHAR(180) NOT NULL,
    actor_role          VARCHAR(40) NOT NULL,
    action              VARCHAR(60) NOT NULL,
    outcome             VARCHAR(20) NOT NULL,
    meta_json           JSONB NOT NULL DEFAULT '{}'::JSONB
);

CREATE OR REPLACE FUNCTION public.fn_hub_audit_worm()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'WORM POLICY: hub_audit_logs tidak boleh diubah atau dihapus.' USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_hub_audit_worm ON public.hub_audit_logs;
CREATE TRIGGER trg_hub_audit_worm
    BEFORE UPDATE OR DELETE ON public.hub_audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.fn_hub_audit_worm();

-- 5. STRICT ROW LEVEL SECURITY (HANYA SERVICE ROLE / OWNER TERVERIFIKASI)
ALTER TABLE public.hub_access_allowlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_exec_annotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_market_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_audit_logs ENABLE ROW LEVEL SECURITY;

-- Default-Deny untuk anon & authenticated langsung (semua akses wajib via Vercel Serverless Guard)
REVOKE ALL ON public.hub_access_allowlist FROM anon, authenticated;
REVOKE ALL ON public.hub_audit_logs FROM anon, authenticated;