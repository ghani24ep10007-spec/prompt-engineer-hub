import {
  sendJson, verifyRequestAuth, hasPerm, getLiveMarketData,
  hydrateMessageByIndex, ACCENT_SPECTRUM, TOTAL_MESSAGES
} from "../lib/core.js";

export default async function handler(req, res) {
  const auth = verifyRequestAuth(req);
  if (!auth.ok) return sendJson(res, auth.status, { error: auth.error });
  if (!hasPerm(auth, "VIEW_1M_MESSAGES")) return sendJson(res, 403, { error: "Role Anda dibatasi dari feed 1.000.000 pesan eksekutif." });

  const url = new URL(req.url, "http://localhost");
  const accentFilter = String(url.searchParams.get("accent") || "ALL").toLowerCase();
  const q            = String(url.searchParams.get("q") || "").trim().toLowerCase();
  const limit        = Math.min(48, Math.max(6, Number(url.searchParams.get("limit") || 24)));
  const page         = Math.max(1, Number(url.searchParams.get("page") || 1));
  const jump         = Number(url.searchParams.get("jump") || 0);

  const snapshot = await getLiveMarketData(false);
  const accentIdx = ACCENT_SPECTRUM.findIndex((a) => a.key === accentFilter);
  const step = accentIdx >= 0 ? ACCENT_SPECTRUM.length : 1;
  const baseStart = accentIdx >= 0 ? (accentIdx + 1) : 1;
  const totalMatched = accentIdx >= 0 ? Math.floor((TOTAL_MESSAGES - baseStart) / step) + 1 : TOTAL_MESSAGES;

  let startRank = (page - 1) * limit;
  if (jump >= 1 && jump <= TOTAL_MESSAGES) {
    startRank = accentIdx >= 0 ? Math.floor((jump - baseStart) / step) : (jump - 1);
    if (startRank < 0) startRank = 0;
  }

  const items = [];
  let cursor = startRank;
  let scanned = 0;
  const maxScan = q ? 800 : limit;

  while (items.length < limit && scanned < maxScan) {
    const idx = baseStart + cursor * step;
    if (idx > TOTAL_MESSAGES) break;
    const msg = hydrateMessageByIndex(idx, snapshot);
    if (!q || msg.title.toLowerCase().includes(q) || msg.body.toLowerCase().includes(q) || msg.id.toLowerCase().includes(q) || msg.sector.toLowerCase().includes(q)) {
      items.push(msg);
    }
    cursor++;
    scanned++;
  }

  return sendJson(res, 200, {
    totalUniverse: TOTAL_MESSAGES,
    totalFiltered: totalMatched,
    page: Math.floor(startRank / limit) + 1,
    totalPages: Math.ceil(totalMatched / limit),
    limit,
    accent: accentFilter,
    items
  });
}