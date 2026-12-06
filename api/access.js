import crypto from "node:crypto";
import {
  sendJson, readJsonBody, verifyRequestAuth, hashScrypt,
  supabaseRest, logAudit, RBAC_ROLES, signToken
} from "../lib/core.js";

export default async function handler(req, res) {
  const auth = verifyRequestAuth(req);
  if (!auth.ok) return sendJson(res, auth.status, { error: auth.error });
  if (!auth.user.isOwner && auth.user.role !== "owner_super_admin") {
    return sendJson(res, 403, { error: "Khusus Owner Super Admin. Anda tidak memiliki izin mengelola akses pribadi." });
  }

  if (req.method === "GET") {
    const [allowRes, auditRes] = await Promise.all([
      supabaseRest("hub_access_allowlist?select=id,email,full_name,role,is_approved_by_owner,approved_at,revoked_at,created_at&order=created_at.desc", "GET"),
      supabaseRest("hub_audit_logs?select=log_id,event_at,actor_email,actor_role,action,outcome&order=log_id.desc&limit=20", "GET")
    ]);
    return sendJson(res, 200, {
      owner: auth.user.email,
      supabaseConnected: allowRes.configured,
      allowlist: Array.isArray(allowRes.data) ? allowRes.data : [],
      auditLogs: Array.isArray(auditRes.data) ? auditRes.data : [],
      roles: RBAC_ROLES
    });
  }

  if (req.method === "POST") {
    const body = await readJsonBody(req);
    const action = String(body.action || "");

    // Simulasi preview role oleh Owner tanpa kehilangan identitas Owner
    if (action === "simulate_role") {
      const targetRole = String(body.role || "owner_super_admin");
      const valid = RBAC_ROLES.find((r) => r.id === targetRole);
      if (!valid) return sendJson(res, 400, { error: "Role tidak dikenal." });
      const payload = { ...auth.user, role: targetRole, exp: Date.now() + 8 * 3600 * 1000 };
      const token = signToken(payload);
      await logAudit(auth.user.email, "owner_super_admin", `SIMULATE_${targetRole.toUpperCase()}`, "ALLOW");
      return sendJson(res, 200, { token, user: payload });
    }

    if (action === "approve_user") {
      const email = String(body.email || "").trim().toLowerCase();
      const fullName = String(body.fullName || "Invited User").trim();
      const role = String(body.role || "invited_viewer");
      if (!email || !email.includes("@")) return sendJson(res, 400, { error: "Email tidak valid." });

      const tempPass = "Hub#" + crypto.randomBytes(4).toString("hex") + "!";
      const tempPin  = String(crypto.randomInt(100000, 999999));
      const salt     = crypto.randomBytes(16).toString("hex");
      const passHash = hashScrypt(tempPass, salt);

      const sb = await supabaseRest("hub_access_allowlist", "POST", {
        email,
        full_name: fullName,
        role,
        pass_salt: salt,
        pass_hash: passHash,
        pin_code: tempPin,
        is_approved_by_owner: true,
        approved_by: auth.user.email,
        approved_at: new Date().toISOString()
      });
      if (!sb.configured) {
        return sendJson(res, 400, { error: "Tambahkan SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di Vercel Env agar manajemen undangan tersimpan permanen." });
      }
      if (!sb.ok) return sendJson(res, 500, { error: "Gagal menyimpan allowlist di Supabase.", detail: sb.data });
      await logAudit(auth.user.email, "owner_super_admin", "APPROVE_USER", "ALLOW", { target: email, role });
      return sendJson(res, 200, { ok: true, email, role, tempPass, tempPin });
    }

    if (action === "revoke_user") {
      const id = String(body.id || "").trim();
      if (!id) return sendJson(res, 400, { error: "ID wajib diisi." });
      const sb = await supabaseRest(`hub_access_allowlist?id=eq.${encodeURIComponent(id)}`, "PATCH", {
        is_approved_by_owner: false,
        revoked_at: new Date().toISOString()
      });
      if (!sb.configured) return sendJson(res, 400, { error: "Supabase belum terhubung." });
      await logAudit(auth.user.email, "owner_super_admin", "REVOKE_USER", "ALLOW", { id });
      return sendJson(res, 200, { ok: true });
    }
  }

  return sendJson(res, 405, { error: "Method tidak didukung." });
}