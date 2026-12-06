import { sendJson, verifyRequestAuth, hasPerm, getLiveMarketData, ACCENT_SPECTRUM, TOTAL_MESSAGES } from "../lib/core.js";

export default async function handler(req, res) {
  const auth = verifyRequestAuth(req);
  if (!auth.ok) return sendJson(res, auth.status, { error: auth.error });
  if (!hasPerm(auth, "VIEW_MARKET")) return sendJson(res, 403, { error: "Role Anda tidak memiliki izin melihat analitik pasar." });

  const url = new URL(req.url, "http://localhost");
  const force = url.searchParams.get("refresh") === "1" && hasPerm(auth, "FORCE_REFRESH");
  const snapshot = await getLiveMarketData(force);

  return sendJson(res, 200, {
    updatedAt: new Date(snapshot.updatedAt).toISOString(),
    role: auth.user.role,
    totalMessagesUniverse: TOTAL_MESSAGES,
    accents: ACCENT_SPECTRUM,
    markets: snapshot.markets,
    sectors: snapshot.sectors,
    fx: snapshot.fx
  });
}