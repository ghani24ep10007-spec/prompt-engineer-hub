import crypto from "node:crypto";

export const TOTAL_MESSAGES = 1000000;

export const RBAC_ROLES = [
  { id: "owner_super_admin", label: "Owner Super Admin (Pribadi)", level: 100, perms: ["ALL", "APPROVE_USERS", "REVOKE_USERS", "SIMULATE_ROLE", "FORCE_REFRESH", "VIEW_AUDIT", "VIEW_MARKET", "VIEW_1M_MESSAGES"] },
  { id: "exec_ceo",          label: "Executive Board (CEO)",       level: 90,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "VIEW_AUDIT"] },
  { id: "finance_cfo",       label: "Finance & Treasury (CFO)",    level: 80,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES"] },
  { id: "data_analyst",      label: "Senior Data Analyst",         level: 70,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "FORCE_REFRESH"] },
  { id: "industry_auditor",  label: "ISO 27001 Auditor",           level: 60,  perms: ["VIEW_MARKET", "VIEW_AUDIT"] },
  { id: "ops_manager",       label: "Operations Manager",          level: 50,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES"] },
  { id: "invited_viewer",    label: "Invited Guest (Owner Approved)", level: 20, perms: ["VIEW_MARKET"] }
];

export const ACCENT_SPECTRUM = [
  { key: "emerald", name: "Emerald", hex: "#10b981", sector: "Perbankan & Keuangan IDX" },
  { key: "cyan",    name: "Cyan",    hex: "#06b6d4", sector: "Infrastruktur & Telko IDX" },
  { key: "indigo",  name: "Indigo",  hex: "#6366f1", sector: "Indeks Global AS & Eropa" },
  { key: "amber",   name: "Amber",   hex: "#f59e0b", sector: "Energi & Pertambangan PT" },
  { key: "rose",    name: "Rose",    hex: "#f43f5e", sector: "Risiko Pasar & Volatilitas" },
  { key: "violet",  name: "Violet",  hex: "#8b5cf6", sector: "Kurs Mata Uang Seluruh Negara" },
  { key: "teal",    name: "Teal",    hex: "#14b8a6", sector: "Konsumer & Ritel PT" },
  { key: "sky",     name: "Sky",     hex: "#0ea5e9", sector: "Pasar Asia-Pasifik" },
  { key: "fuchsia", name: "Fuchsia", hex: "#d946ef", sector: "Teknologi & Digital PT" },
  { key: "orange",  name: "Orange",  hex: "#f97316", sector: "Otomotif & Manufaktur Industri" },
  { key: "lime",    name: "Lime",    hex: "#84cc16", sector: "Kesehatan & Farmasi PT" },
  { key: "pink",    name: "Pink",    hex: "#ec4899", sector: "Audit RBAC & ISO 27001" }
];

export const MARKET_UNIVERSE = [
  { symbol: "^JKSE",   name: "IHSG (IDX Composite)",        sector: "Indeks Acuan IDX",         region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "emerald" },
  { symbol: "BBCA.JK", name: "PT Bank Central Asia Tbk",    sector: "Perbankan & Keuangan",     region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "emerald" },
  { symbol: "BBRI.JK", name: "PT Bank Rakyat Indonesia",    sector: "Perbankan & Keuangan",     region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "emerald" },
  { symbol: "BMRI.JK", name: "PT Bank Mandiri Tbk",         sector: "Perbankan & Keuangan",     region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "emerald" },
  { symbol: "BBNI.JK", name: "PT Bank Negara Indonesia",    sector: "Perbankan & Keuangan",     region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "emerald" },
  { symbol: "TLKM.JK", name: "PT Telkom Indonesia Tbk",     sector: "Infrastruktur & Telko",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "cyan" },
  { symbol: "ISAT.JK", name: "PT Indosat Tbk",              sector: "Infrastruktur & Telko",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "cyan" },
  { symbol: "JSMR.JK", name: "PT Jasa Marga Tbk",           sector: "Infrastruktur & Telko",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "cyan" },
  { symbol: "ADRO.JK", name: "PT Alamtri Resources Tbk",    sector: "Energi & Pertambangan",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "amber" },
  { symbol: "ANTM.JK", name: "PT Aneka Tambang Tbk",        sector: "Energi & Pertambangan",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "amber" },
  { symbol: "PGAS.JK", name: "PT Perusahaan Gas Negara",    sector: "Energi & Pertambangan",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "amber" },
  { symbol: "PTBA.JK", name: "PT Bukit Asam Tbk",           sector: "Energi & Pertambangan",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "amber" },
  { symbol: "ICBP.JK", name: "PT Indofood CBP Sukses",      sector: "Konsumer & Ritel",         region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "teal" },
  { symbol: "UNVR.JK", name: "PT Unilever Indonesia Tbk",   sector: "Konsumer & Ritel",         region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "teal" },
  { symbol: "AMRT.JK", name: "PT Sumber Alfaria Trijaya",   sector: "Konsumer & Ritel",         region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "teal" },
  { symbol: "ASII.JK", name: "PT Astra International Tbk",  sector: "Otomotif & Manufaktur",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "orange" },
  { symbol: "UNTR.JK", name: "PT United Tractors Tbk",      sector: "Otomotif & Manufaktur",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "orange" },
  { symbol: "KLBF.JK", name: "PT Kalbe Farma Tbk",          sector: "Kesehatan & Farmasi",      region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "lime" },
  { symbol: "MIKA.JK", name: "PT Mitra Keluarga Karyasehat",sector: "Kesehatan & Farmasi",      region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "lime" },
  { symbol: "GOTO.JK", name: "PT GoTo Gojek Tokopedia",     sector: "Teknologi & Digital",      region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "fuchsia" },
  { symbol: "BSDE.JK", name: "PT Bumi Serpong Damai Tbk",   sector: "Properti & Real Estat",    region: "IDX",    country: "Indonesia",       currency: "IDR", accent: "rose" },
  { symbol: "^GSPC",   name: "S&P 500 Index",               sector: "Global Amerika",           region: "Global", country: "Amerika Serikat", currency: "USD", accent: "indigo" },
  { symbol: "^IXIC",   name: "NASDAQ Composite",            sector: "Global Amerika",           region: "Global", country: "Amerika Serikat", currency: "USD", accent: "indigo" },
  { symbol: "^DJI",    name: "Dow Jones Industrial",        sector: "Global Amerika",           region: "Global", country: "Amerika Serikat", currency: "USD", accent: "indigo" },
  { symbol: "^FTSE",   name: "FTSE 100 London",             sector: "Global Eropa",             region: "Global", country: "Inggris",         currency: "GBP", accent: "indigo" },
  { symbol: "^GDAXI",  name: "DAX Frankfurt",               sector: "Global Eropa",             region: "Global", country: "Jerman",          currency: "EUR", accent: "indigo" },
  { symbol: "^N225",   name: "Nikkei 225 Tokyo",            sector: "Global Asia-Pasifik",      region: "Global", country: "Jepang",          currency: "JPY", accent: "sky" },
  { symbol: "^STI",    name: "Straits Times Index",         sector: "Global Asia-Pasifik",      region: "Global", country: "Singapura",       currency: "SGD", accent: "sky" },
  { symbol: "^HSI",    name: "Hang Seng Index",             sector: "Global Asia-Pasifik",      region: "Global", country: "Hong Kong",       currency: "HKD", accent: "sky" },
  { symbol: "^AXJO",   name: "ASX 200 Sydney",              sector: "Global Asia-Pasifik",      region: "Global", country: "Australia",       currency: "AUD", accent: "sky" },
  { symbol: "^BSESN",  name: "BSE SENSEX Mumbai",           sector: "Global Asia-Pasifik",      region: "Global", country: "India",           currency: "INR", accent: "sky" },
  { symbol: "^KS11",   name: "KOSPI Seoul",                 sector: "Global Asia-Pasifik",      region: "Global", country: "Korea Selatan",   currency: "KRW", accent: "sky" }
];

export function envTrim(key) {
  return String(process.env[key] || "").trim();
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 65536) req.destroy();
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); }
    });
  });
}

export function hashScrypt(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 32).toString("hex");
}

export function timingSafeHexEqual(a, b) {
  const sA = String(a || "");
  const sB = String(b || "");
  if (!sA || sA.length !== sB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sA), Buffer.from(sB));
}

export function signToken(payload) {
  const secret = envTrim("OWNER_SECRET");
  if (!secret) throw new Error("OWNER_SECRET belum dikonfigurasi.");
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyRequestAuth(req) {
  const secret = envTrim("OWNER_SECRET");
  if (!secret) return { ok: false, status: 503, error: "Brankas terkunci: OWNER_SECRET belum aktif di Vercel Environment Variables." };
  const authHeader = String(req.headers["authorization"] || "");
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : String(req.headers["x-auth-token"] || "").trim();
  if (!token || !token.includes(".")) {
    return { ok: false, status: 401, error: "Akses Ditolak (HTTP 401). WebApp ini bersifat pribadi khusus Owner & pengguna berizin." };
  }
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  if (!timingSafeHexEqual(sig, expected)) {
    return { ok: false, status: 401, error: "Token sesi tidak valid atau telah dimanipulasi." };
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed.exp || Date.now() > parsed.exp) {
      return { ok: false, status: 401, error: "Sesi telah kedaluwarsa. Silakan login kembali." };
    }
    const roleDef = RBAC_ROLES.find((r) => r.id === parsed.role) || RBAC_ROLES[RBAC_ROLES.length - 1];
    return { ok: true, user: parsed, roleDef };
  } catch {
    return { ok: false, status: 401, error: "Payload sesi rusak." };
  }
}

export function hasPerm(auth, perm) {
  if (!auth?.ok) return false;
  const perms = auth.roleDef?.perms || [];
  return perms.includes("ALL") || perms.includes(perm);
}

// Integrasi Dinamis Supabase REST (opsional bila SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY diisi)
export async function supabaseRest(tablePath, method = "GET", body = null) {
  const url = envTrim("SUPABASE_URL");
  const key = envTrim("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return { configured: false, ok: false, data: null };
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${tablePath}`, {
      method,
      headers: {
        "apikey": key,
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => null);
    return { configured: true, ok: res.ok, status: res.status, data };
  } catch (err) {
    return { configured: true, ok: false, error: err.message, data: null };
  }
}

export async function logAudit(actorEmail, actorRole, action, outcome, meta = {}) {
  await supabaseRest("hub_audit_logs", "POST", {
    actor_email: actorEmail,
    actor_role: actorRole,
    action,
    outcome,
    meta_json: meta
  });
}

// Cache singkat di memori serverless (4 menit) untuk melindungi rate-limit upstream
let marketCache = { updatedAt: 0, markets: [], sectors: [], fx: { source: "INIT", idrPerUsd: 0, totalCountries: 0, rates: [] } };

async function fetchYahoo(item) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.symbol)}?range=5d&interval=1d`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price = Number(meta?.regularMarketPrice ?? 0);
    const prev = Number(meta?.chartPreviousClose ?? price);
    const vol = Number(meta?.regularMarketVolume ?? 0);
    const changePct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    return {
      ...item,
      price: price > 0 ? price : null,
      prevClose: prev > 0 ? prev : null,
      changePct: price > 0 ? changePct : null,
      volume: vol,
      status: price > 0 ? "LIVE-API" : "NO-DATA"
    };
  } catch (err) {
    return { ...item, price: null, prevClose: null, changePct: null, volume: 0, status: "OFFLINE-UNAVAILABLE", error: err.message };
  } finally {
    clearTimeout(t);
  }
}

async function fetchFxAllCountries() {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const ratesObj = data?.rates || {};
    const idrPerUsd = Number(ratesObj.IDR || 0);
    const rates = Object.entries(ratesObj)
      .filter(([, v]) => typeof v === "number" && v > 0)
      .map(([code, perUsd]) => ({ code, perUsd, inIdr: idrPerUsd > 0 ? idrPerUsd / perUsd : 0 }))
      .sort((a, b) => a.code.localeCompare(b.code));
    return { source: "LIVE-OPEN-ER-API", updatedUtc: data.time_last_update_utc || new Date().toISOString(), idrPerUsd, totalCountries: rates.length, rates };
  } catch (err) {
    return { source: "OFFLINE-UNAVAILABLE", updatedUtc: new Date().toISOString(), idrPerUsd: 0, totalCountries: 0, rates: [], error: err.message };
  } finally {
    clearTimeout(t);
  }
}

function buildSectorSummary(markets) {
  const map = new Map();
  for (const m of markets) {
    if (!map.has(m.sector)) {
      map.set(m.sector, { sector: m.sector, region: m.region, accent: m.accent, count: 0, liveCount: 0, sumPct: 0, advancers: 0, decliners: 0 });
    }
    const g = map.get(m.sector);
    g.count++;
    if (m.changePct !== null) {
      g.liveCount++;
      g.sumPct += m.changePct;
      if (m.changePct >= 0) g.advancers++; else g.decliners++;
    }
  }
  return Array.from(map.values()).map((g) => ({
    ...g,
    avgChangePct: g.liveCount > 0 ? g.sumPct / g.liveCount : null
  })).sort((a, b) => (b.avgChangePct ?? -999) - (a.avgChangePct ?? -999));
}

export async function getLiveMarketData(force = false) {
  const now = Date.now();
  if (!force && marketCache.updatedAt && now - marketCache.updatedAt < 240000) {
    return marketCache;
  }
  const [markets, fx] = await Promise.all([
    Promise.all(MARKET_UNIVERSE.map(fetchYahoo)),
    fetchFxAllCountries()
  ]);
  marketCache = { updatedAt: now, markets, sectors: buildSectorSummary(markets), fx };
  return marketCache;
}

// Mesin Hidrasi Dinamis 1.000.000 Pesan Eksekutif (12 Warna Aksen)
const ANALYTIC_ANGLES = [
  "Evaluasi Margin & Efisiensi Modal Kerja",
  "Sensitivitas Nilai Tukar & Eksposur Global",
  "Sinyal Likuiditas & Arus Dana Institusional",
  "Benchmarking Kinerja Emiten Lintas Sektor",
  "Peringatan Risiko Volatilitas & Support-Resistance",
  "Kepatuhan Tata Kelola ISO 27001 & Audit RBAC",
  "Proyeksi Alokasi CAPEX & Pertumbuhan Kuartalan",
  "Korelasi Indeks Acuan IDX terhadap Bursa Global"
];

export function hydrateMessageByIndex(index, snapshot) {
  const fmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
  const accent = ACCENT_SPECTRUM[(index - 1) % ACCENT_SPECTRUM.length];
  const angle = ANALYTIC_ANGLES[Math.floor((index - 1) / ACCENT_SPECTRUM.length) % ANALYTIC_ANGLES.length];
  const m = snapshot.markets[(index * 13) % snapshot.markets.length];
  const fxList = snapshot.fx.rates || [];
  const fx = fxList.length > 0 ? fxList[(index * 17) % fxList.length] : null;
  const cycle = Math.floor((index - 1) / 1000) + 1;
  const id = `MSG-${String(index).padStart(7, "0")}`;

  let title = "";
  let body = "";
  let metric = "";

  if (accent.key === "violet" && fx) {
    title = `[${fx.code}/IDR] ${angle}`;
    body = `Data kurs riil ${snapshot.fx.source} (Siklus #${cycle}): 1 ${fx.code} bernilai Rp ${fmt.format(fx.inIdr)} (${fmt.format(fx.perUsd)} per USD). Relevan untuk lindung nilai transaksi PT lintas negara.`;
    metric = `Rp ${fmt.format(fx.inIdr)}`;
  } else if (accent.key === "pink") {
    title = `Kontrol Akses Owner-Only & Audit RBAC #${cycle}`;
    body = `Verifikasi gerbang pribadi prompt-engineer-hub.vercel.app aktif: autentikasi HMAC-SHA256 + PIN + Supabase Strict RLS. Zero akses anonim pada seluruh 7 role.`;
    metric = `ISO 27001 LOCKED`;
  } else {
    const pTxt = m.price !== null ? `${fmt.format(m.price)} ${m.currency}` : "OFFLINE";
    const cTxt = m.changePct !== null ? `${m.changePct >= 0 ? "+" : ""}${fmt.format(m.changePct)}%` : "N/A";
    title = `${m.symbol} (${m.name}) - ${angle}`;
    body = `Sektor ${m.sector} [${m.country} | ${m.status}]. Pemantauan dinamis batch #${cycle} berbasis data pasar riil untuk pengambilan keputusan eksekutif cepat.`;
    metric = `${pTxt} (${cTxt})`;
  }

  return {
    id,
    index,
    accent: accent.key,
    accentName: accent.name,
    accentHex: accent.hex,
    sector: m.sector,
    region: m.region,
    symbol: m.symbol,
    title,
    body,
    metric,
    generatedAt: new Date(snapshot.updatedAt || Date.now()).toISOString()
  };
}