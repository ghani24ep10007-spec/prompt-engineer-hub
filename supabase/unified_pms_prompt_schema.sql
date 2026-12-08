-- ============================================================================
-- UNIFIED SUPABASE POSTGRESQL SCHEMA: PMS (tools.ghanisyifa.my.id)
-- + EVIDENCE & MANDATORY CITATION HUB (prompt-engineer-hub.vercel.app)
-- Standards: ISO/IEC/IEEE 29148 | ISO/IEC 27001:2022 | UU PDP No. 27/2022
-- NOTE: Execute ONLY inside Supabase Dashboard -> SQL Editor (NOT PowerShell)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PMS TABLES (tools.ghanisyifa.my.id)
CREATE TABLE IF NOT EXISTS public.pms_projects (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    project_code        VARCHAR(40) UNIQUE NOT NULL,
    title               VARCHAR(180) NOT NULL,
    bac_idr             NUMERIC(16,2) NOT NULL CHECK (bac_idr >= 0),
    fx_baseline_usd_idr NUMERIC(12,2) NOT NULL DEFAULT 16000.00 CHECK (fx_baseline_usd_idr > 0),
    status              VARCHAR(30) NOT NULL DEFAULT 'Active'
                        CHECK (status IN ('Draft', 'Active', 'On Hold', 'Completed', 'Archived')),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pms_wbs_tasks (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    project_id          UUID NOT NULL REFERENCES public.pms_projects(id) ON DELETE RESTRICT,
    task_code           VARCHAR(30) NOT NULL,
    task_name           VARCHAR(180) NOT NULL,
    duration_days       INT NOT NULL CHECK (duration_days > 0),
    predecessors        TEXT[] NOT NULL DEFAULT '{}',
    progress_pct        NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
    planned_cost_idr    NUMERIC(16,2) NOT NULL DEFAULT 0 CHECK (planned_cost_idr >= 0),
    actual_cost_idr     NUMERIC(16,2) NOT NULL DEFAULT 0 CHECK (actual_cost_idr >= 0),
    raci_responsible    VARCHAR(120) NOT NULL,
    raci_accountable    VARCHAR(120) NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (project_id, task_code)
);

CREATE TABLE IF NOT EXISTS public.pms_risks (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    project_id          UUID NOT NULL REFERENCES public.pms_projects(id) ON DELETE RESTRICT,
    category            VARCHAR(40) NOT NULL CHECK (category IN ('Teknis', 'Kurs/Makro', 'Jadwal', 'Keamanan', 'Klien')),
    description         TEXT NOT NULL,
    probability         INT NOT NULL CHECK (probability BETWEEN 1 AND 5),
    impact              INT NOT NULL CHECK (impact BETWEEN 1 AND 5),
    mitigation_plan     TEXT,
    linked_sla_ticket   VARCHAR(40),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROMPT HUB EVIDENCE, ATTACHMENTS & MANDATORY CITATION TABLES
CREATE TABLE IF NOT EXISTS public.prompt_evidence_bundles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    linked_project_id   UUID REFERENCES public.pms_projects(id) ON DELETE SET NULL,
    title               VARCHAR(200) NOT NULL,
    role_prompt         TEXT NOT NULL,
    task_prompt         TEXT NOT NULL,
    compiled_prompt     TEXT NOT NULL,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prompt_attachments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    bundle_id           UUID NOT NULL REFERENCES public.prompt_evidence_bundles(id) ON DELETE RESTRICT,
    file_name           VARCHAR(255) NOT NULL,
    media_kind          VARCHAR(20) NOT NULL CHECK (media_kind IN ('jpg', 'png', 'webp', 'pdf', 'docx', 'text')),
    storage_path        TEXT NOT NULL,
    size_bytes          BIGINT NOT NULL CHECK (size_bytes > 0),
    sha256_hex          CHAR(64) NOT NULL CHECK (sha256_hex ~ '^[a-f0-9]{64}$'),
    explanation_text    TEXT NOT NULL CHECK (char_length(trim(explanation_text)) >= 5),
    extracted_excerpt   TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prompt_references (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    bundle_id           UUID NOT NULL REFERENCES public.prompt_evidence_bundles(id) ON DELETE RESTRICT,
    citation_key        VARCHAR(32) NOT NULL,
    author              VARCHAR(255) NOT NULL,
    pub_year            INT NOT NULL CHECK (pub_year BETWEEN 1900 AND 2100),
    title               TEXT NOT NULL CHECK (char_length(trim(title)) >= 5),
    locator             TEXT NOT NULL,
    verified_status     VARCHAR(30) NOT NULL DEFAULT 'USER_UPLOADED'
                        CHECK (verified_status IN ('VERIFIED_CORPUS', 'USER_UPLOADED', 'NEEDS_PRIMARY_CHECK')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. IMMUTABLE WORM APPEND-ONLY AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.unified_audit_logs (
    log_id              BIGSERIAL PRIMARY KEY,
    owner_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    actor_email         VARCHAR(180) NOT NULL,
    app_source          VARCHAR(40) NOT NULL CHECK (app_source IN ('tools-pms', 'prompt-hub')),
    action              VARCHAR(60) NOT NULL,
    entity_type         VARCHAR(60) NOT NULL,
    entity_id           UUID,
    payload_hash        CHAR(64),
    event_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ANTI-HARD DELETE & WORM IMMUTABILITY TRIGGERS
CREATE OR REPLACE FUNCTION public.fn_unified_block_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'SECURITY POLICY: Operation % is prohibited on table % (WORM / Anti-Hard Delete).', TG_OP, TG_TABLE_NAME
        USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_worm_unified_audit ON public.unified_audit_logs;
CREATE TRIGGER trg_worm_unified_audit
    BEFORE UPDATE OR DELETE ON public.unified_audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.fn_unified_block_mutation();

DROP TRIGGER IF EXISTS trg_nodel_pms_projects ON public.pms_projects;
CREATE TRIGGER trg_nodel_pms_projects
    BEFORE DELETE ON public.pms_projects
    FOR EACH ROW EXECUTE FUNCTION public.fn_unified_block_mutation();

DROP TRIGGER IF EXISTS trg_nodel_prompt_bundles ON public.prompt_evidence_bundles;
CREATE TRIGGER trg_nodel_prompt_bundles
    BEFORE DELETE ON public.prompt_evidence_bundles
    FOR EACH ROW EXECUTE FUNCTION public.fn_unified_block_mutation();

-- 5. ENABLE & FORCE STRICT ROW LEVEL SECURITY (DEFAULT-DENY)
ALTER TABLE public.pms_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pms_projects FORCE ROW LEVEL SECURITY;

ALTER TABLE public.pms_wbs_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pms_wbs_tasks FORCE ROW LEVEL SECURITY;

ALTER TABLE public.pms_risks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pms_risks FORCE ROW LEVEL SECURITY;

ALTER TABLE public.prompt_evidence_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_evidence_bundles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.prompt_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_attachments FORCE ROW LEVEL SECURITY;

ALTER TABLE public.prompt_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_references FORCE ROW LEVEL SECURITY;

ALTER TABLE public.unified_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unified_audit_logs FORCE ROW LEVEL SECURITY;

REVOKE ALL ON public.pms_projects, public.pms_wbs_tasks, public.pms_risks,
    public.prompt_evidence_bundles, public.prompt_attachments,
    public.prompt_references, public.unified_audit_logs FROM anon;

GRANT SELECT, INSERT, UPDATE ON public.pms_projects, public.pms_wbs_tasks, public.pms_risks,
    public.prompt_evidence_bundles, public.prompt_attachments, public.prompt_references TO authenticated;
GRANT SELECT, INSERT ON public.unified_audit_logs TO authenticated;

-- 6. OWNER-ISOLATED STRICT RLS POLICIES
DROP POLICY IF EXISTS p_pms_proj_all ON public.pms_projects;
CREATE POLICY p_pms_proj_all ON public.pms_projects
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_pms_wbs_all ON public.pms_wbs_tasks;
CREATE POLICY p_pms_wbs_all ON public.pms_wbs_tasks
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_pms_risk_all ON public.pms_risks;
CREATE POLICY p_pms_risk_all ON public.pms_risks
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_peh_bundle_all ON public.prompt_evidence_bundles;
CREATE POLICY p_peh_bundle_all ON public.prompt_evidence_bundles
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_peh_att_all ON public.prompt_attachments;
CREATE POLICY p_peh_att_all ON public.prompt_attachments
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_peh_ref_all ON public.prompt_references;
CREATE POLICY p_peh_ref_all ON public.prompt_references
    FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS p_audit_select ON public.unified_audit_logs;
CREATE POLICY p_audit_select ON public.unified_audit_logs
    FOR SELECT TO authenticated USING (owner_id = auth.uid());

DROP POLICY IF EXISTS p_audit_insert ON public.unified_audit_logs;
CREATE POLICY p_audit_insert ON public.unified_audit_logs
    FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());