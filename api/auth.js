import {
  sendJson, readJsonBody, envTrim, hashScrypt, timingSafeHexEqual,
  signToken, verifyRequestAuth, supabaseRest, logAudit, RBAC_ROLES
} from "../lib/core.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const auth = verifyRequestAuth(req);
    if (!auth.ok) return sendJson(res, auth.status, { error: auth.error });
    return sendJson(res, 200, { user: auth.user, roleDef: auth.roleDef, roles: RBAC_ROLES });
  }

  if (req.method !== "POST") return sendJson(res, 405, { error: "Method tidak diizinkan." });

  const ownerSecret = envTrim("OWNER_SECRET");
  const ownerEmail  = envTrim("OWNER_EMAIL").toLowerCase();
  const ownerSalt   = envTrim("OWNER_SALT");
  const ownerHash   = envTrim("OWNER_PASS_HASH");
  const ownerPin    = envTrim("OWNER_PIN");

  if (!ownerSecret || !ownerHash) {
    return sendJson(res, 503, { error: "Konfigurasi keamanan Owner belum aktif di Vercel Environment Variables." });
  }

  const body     = await readJsonBody(req);
  const email    = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const pin      = String(body.pin || "").trim();

  // 1. Cek Kredensial Pribadi Owner Super Admin
  if (email === ownerEmail) {
    const calcHash = hashScrypt(password, ownerSalt);
    if (timingSafeHexEqual(calcHash, ownerHash) && timingSafeHexEqual(pin, ownerPin)) {
      const payload = {
        email: ownerEmail,
        name: "Rizqi Ghani Adinata (Owner)",
        role: "owner_super_admin",
        isOwner: true,
        exp: Date.now() + 8 * 3600 * 1000
      };
      const token = signToken(payload);
      await logAudit(email, "owner_super_admin", "OWNER_LOGIN", "ALLOW");
      return sendJson(res, 200, { token, user: payload, roles: RBAC_ROLES });
    }
    await logAudit(email, "owner_super_admin", "OWNER_LOGIN", "DENIED");
    return sendJson(res, 401, { error: "Password atau PIN 6-digit Owner tidak cocok." });
  }

  // 2. Cek Pengguna Undangan yang Disetujui Owner di Supabase Allowlist
  const q = `hub_access_allowlist?email=eq.${encodeURIComponent(email)}&is_approved_by_owner=eq.true&revoked_at=is.null&select=*`;
  const sb = await supabaseRest(q, "GET");
  if (sb.configured && sb.ok && Array.isArray(sb.data) && sb.data.length > 0) {
    const u = sb.data[0];
    const calcHash = hashScrypt(password, u.pass_salt);
    if (timingSafeHexEqual(calcHash, u.pass_hash) && timingSafeHexEqual(pin, u.pin_code)) {
      const payload = {
        email: u.email,
        name: u.full_name,
        role: u.role,
        isOwner: false,
        exp: Date.now() + 4 * 3600 * 1000
      };
      const token = signToken(payload);
      await logAudit(u.email, u.role, "INVITED_LOGIN", "ALLOW");
      return sendJson(res, 200, { token, user: payload, roles: RBAC_ROLES });
    }
  }

  await logAudit(email || "anonymous", "UNAUTHORIZED", "LOGIN_BLOCKED", "DENIED");
  return sendJson(res, 401, { error: "Akses Ditolak. Hanya Owner atau akun yang disetujui Owner yang diizinkan masuk." });
}