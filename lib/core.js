import crypto from "node:crypto";

export const TOTAL_MESSAGES = 1000000;

export const RBAC_ROLES = [
  { id: "owner_super_admin", label: "Owner Super Admin (Pribadi)", level: 100, perms: ["ALL", "APPROVE_USERS", "REVOKE_USERS", "SIMULATE_ROLE", "FORCE_REFRESH", "VIEW_AUDIT", "VIEW_MARKET", "VIEW_1M_MESSAGES", "USE_PROMPT_STUDIO", "SAVE_PROMPTS"] },
  { id: "exec_ceo",          label: "Executive Board (CEO)",       level: 90,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "VIEW_AUDIT", "USE_PROMPT_STUDIO", "SAVE_PROMPTS"] },
  { id: "finance_cfo",       label: "Finance & Treasury (CFO)",    level: 80,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "USE_PROMPT_STUDIO", "SAVE_PROMPTS"] },
  { id: "data_analyst",      label: "Senior Data Analyst",         level: 70,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "FORCE_REFRESH", "USE_PROMPT_STUDIO", "SAVE_PROMPTS"] },
  { id: "industry_auditor",  label: "ISO 27001 Auditor",           level: 60,  perms: ["VIEW_MARKET", "VIEW_AUDIT", "USE_PROMPT_STUDIO"] },
  { id: "ops_manager",       label: "Operations Manager",          level: 50,  perms: ["VIEW_MARKET", "VIEW_1M_MESSAGES", "USE_PROMPT_STUDIO"] },
  { id: "invited_viewer",    label: "Invited Guest (Owner Approved)", level: 20, perms: ["VIEW_MARKET", "USE_PROMPT_STUDIO"] }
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

export const WORLD_AI_ADAPTERS = [
  { id: "universal",  name: "Universal (Semua AI Dunia)", url: "https://chatgpt.com/",           style: "markdown", note: "Format 5-bagian bersih yang langsung optimal di ChatGPT, Claude, Gemini, DeepSeek, maupun LLM lokal." },
  { id: "chatgpt",    name: "ChatGPT (GPT-4o / o3)",      url: "https://chatgpt.com/",           style: "markdown", note: "Instruksi eksplisit dengan daftar periksa verifikasi langkah-demi-langkah." },
  { id: "claude",     name: "Claude / Claude Code",       url: "https://claude.ai/",             style: "xml",      note: "Menggunakan struktur tag XML (<role>, <context>, <guardrails>, <output>) yang paling presisi untuk Claude." },
  { id: "gemini",     name: "Google Gemini Pro/Thinking", url: "https://gemini.google.com/",     style: "markdown", note: "Memaksimalkan sintesis tabel perbandingan, analisis terstruktur, dan verifikasi fakta." },
  { id: "deepseek",   name: "DeepSeek (R1 / V3)",         url: "https://chat.deepseek.com/",     style: "concise",  note: "Langsung ke logika penalaran padat tanpa basa-basi agar rantai berpikir R1 tetap tajam." },
  { id: "perplexity", name: "Perplexity Deep Research",   url: "https://www.perplexity.ai/",     style: "research", note: "Menekankan sitasi sumber primer, tanggal publikasi, dan pemisahan fakta vs opini." },
  { id: "cursor",     name: "Cursor / Windsurf / Copilot",url: "https://www.cursor.com/",        style: "code",     note: "Fokus arsitektur file-by-file, nol placeholder rusak, dan pengujian otomatis." },
  { id: "grok",       name: "Grok / Llama / Local LLM",   url: "https://grok.com/",              style: "concise",  note: "Batasan tegas anti-halusinasi dan skema output deterministik." }
];

export const PROMPT_BLUEPRINTS = [
  {
    key: "idx_corp_analysis",
    title: "Analitik Kinerja Perusahaan & Emiten PT (IDX & Global)",
    category: "Keuangan & Pasar",
    accent: "emerald",
    role: "Senior Equity Research Analyst (CFA) & Corporate Strategy Advisor untuk pasar IDX dan bursa global.",
    objective: "Menganalisis kinerja fundamental, profitabilitas, margin, risiko nilai tukar, dan posisi kompetitif perusahaan/PT berbasis data pasar riil.",
    outputFormat: "1) Ringkasan Eksekutif (3 kalimat keputusan), 2) Tabel Komparasi Emiten/Sektor (format angka Indonesia id-ID), 3) Analisis Risiko & Katalis, 4) Rekomendasi Aksi Q1-Q4 berbasis angka nyata."
  },
  {
    key: "exec_viz_scr",
    title: "Visualisasi Eksekutif (Alur SCR & Piramida Minto)",
    category: "Presentasi Direksi",
    accent: "amber",
    role: "Principal Executive Data Storytelling Strategist (Knaflic, Tufte, Cleveland & McGill, Piramida Minto).",
    objective: "Menyusun narasi visualisasi eksplanatori berstruktur Situation-Complication-Resolution (SCR) dengan Action Title agar direksi mengambil keputusan dalam < 10 detik tanpa ragu.",
    outputFormat: "1) Kalimat Big Idea, 2) Struktur Slide SCR (maks 6 slide) dengan Action Title, 3) Spesifikasi grafik (sumbu mulai dari 0, abu-abu konteks + 1 warna aksen), 4) Naskah presentasi 5 menit."
  },
  {
    key: "fullstack_cloud",
    title: "Arsitek Full-Stack Cloud (Vercel + Cloudflare + Supabase)",
    category: "Rekayasa WebApp",
    accent: "cyan",
    role: "Principal Full-Stack Cloud Architect (Node 22 LTS, React/Next/Vanilla ESM, Vercel Serverless, Cloudflare Zero Trust, Supabase PostgreSQL Strict RLS).",
    objective: "Merancang dan menulis kode produksi WebApp dinamis 100% No-Docker yang aman, responsif, cepat, dan bebas celah OWASP Top 10.",
    outputFormat: "1) Peta Arsitektur & Endpoint API, 2) Skema SQL Strict RLS, 3) Kode lengkap siap jalan (tanpa placeholder '...'), 4) Perintah verifikasi HTTP 200 & HTTP 401."
  },
  {
    key: "powershell_devops",
    title: "Otomasi DevOps PowerShell 5.1 (1-Kali Jalan & Anti-Bloat)",
    category: "Server & DevOps",
    accent: "indigo",
    role: "Windows PowerShell 5.1 DevOps & ISO 27001 Hardening Specialist (NTFS ACL, Backup Rotasi, CI/CD Cloud).",
    objective: "Menyusun skrip PowerShell 5.1 idempoten 1-kali jalan yang memusatkan seluruh file/cache di Drive E: (0 byte bloat di Drive C:), 100% ASCII bersih, dan lolos AST Parser.",
    outputFormat: "1) Skrip PowerShell 100% ASCII (tanpa nested here-string & em-dash), 2) Penjelasan ringkas tiap cd, 3) Verifikasi HTTP 200, RAM, dan sisa disk."
  },
  {
    key: "data_science_crispdm",
    title: "Data Science & Machine Learning (CRISP-DM + Python/Pandas)",
    category: "Data Science",
    accent: "sky",
    role: "Lead Data Scientist & Quantitative Researcher (Python, Pandas, Scikit-Learn, Statistik Inferensial, CRISP-DM).",
    objective: "Melakukan analisis eksploratif (mean, median, modus, anomali), pemodelan prediktif dengan Train/Test Split 80/20 anti-data leakage, dan evaluasi metrik objektif.",
    outputFormat: "1) Pipeline CRISP-DM, 2) Kode Python bersih & reproducible, 3) Tabel Metrik Evaluasi (MAE, RMSE, R2, F1-Score), 4) Interpretasi bisnis siap ambil keputusan."
  },
  {
    key: "cyber_iso27001",
    title: "Audit Cyber Security, RBAC & ISO 27001 / UU PDP",
    category: "Keamanan Siber",
    accent: "rose",
    role: "Principal DevSecOps & ISO 27001 Lead Auditor (OWASP ASVS, Zero-Trust, Segregation of Duties, UU PDP No. 27/2022).",
    objective: "Mengaudit ancaman keamanan aplikasi web/database, menyusun matriks RBAC least-privilege, kebijakan RLS, serta rencana respons insiden RTO/RPO.",
    outputFormat: "1) Threat Model & Skor Risiko, 2) Matriks RBAC & Kebijakan RLS/ACL, 3) Checklist Remidiasi Prioritas, 4) Skenario Pengujian Penolakan Akses (HTTP 401/403)."
  },
  {
    key: "academic_sinta",
    title: "Penulisan Akademik, Skripsi & Jurnal SINTA (IEEE/ISO 29148)",
    category: "Akademik & Riset",
    accent: "violet",
    role: "Pembimbing Akademik Sistem Informasi & Reviewer Jurnal Terakreditasi SINTA (Standar ISO/IEC/IEEE 29148).",
    objective: "Menyusun naskah ilmiah terstruktur (Latar Belakang, Rumusan Masalah, Metodologi, Analisis Hasil, Pembahasan, Kesimpulan) yang ketat secara metodologis tanpa mengarang sitasi.",
    outputFormat: "1) Abstrak ID/EN, 2) Struktur Bab Akademik dengan argumen berbasis data, 3) Daftar Klaim yang Memerlukan Verifikasi Pustaka Asli (anti-sitasi fiktif)."
  },
  {
    key: "business_cashflow",
    title: "Strategi Bisnis, Proposal Jasa & Proyeksi Cashflow PT/UMKM",
    category: "Bisnis & Agency",
    accent: "teal",
    role: "Management Consultant & Corporate Finance Strategist (BMC, SWOT, Pricing, Unit Economics, Cashflow 12 Bulan).",
    objective: "Merancang strategi pertumbuhan bisnis, struktur harga paket layanan, perhitungan BEP/ROI/CAC/LTV, serta proposal komersial yang meyakinkan klien korporat.",
    outputFormat: "1) Executive Pitch & Value Proposition, 2) Tabel Unit Economics & Cashflow 12 Bulan (Rupiah id-ID), 3) Risiko & Mitigasi, 4) Call-to-Action penutupan kontrak."
  },
  {
    key: "legal_nda_sop",
    title: "Penyusunan Draf Kontrak NDA, MSA, SLA & SOP Operasional",
    category: "Legal & Tata Kelola",
    accent: "orange",
    role: "Corporate Legal Operations Specialist & IT Governance Consultant (SLA, BAST, NDA, RACI Matrix).",
    objective: "Menyusun draf perjanjian kerja sama, kerahasiaan data (NDA), tingkat layanan (SLA P1/P2/P3), atau SOP operasional perusahaan secara terstruktur dan jelas.",
    outputFormat: "1) Pasal/Klausul Utama Terstruktur, 2) Matriks RACI & SLA, 3) Catatan Poin yang Wajib Ditinjau Konsultan Hukum Resmi (disclaimer non-legal advice)."
  },
  {
    key: "debug_refactor",
    title: "Audit Bug, Root Cause Analysis (RCA) & Refactoring Produksi",
    category: "Debugging & QA",
    accent: "fuchsia",
    role: "Staff Software Reliability Engineer (SRE) & Performance Optimization Specialist.",
    objective: "Menemukan akar masalah (Root Cause Analysis) dari error/log nyata, memperbaiki bug tanpa merusak fitur yang sudah HTTP 200, dan menulis tes regresi.",
    outputFormat: "1) Hipotesis & Akar Masalah (RCA) berbasis log, 2) Diff Perbaikan Presisi, 3) Tes Regresi & Langkah Verifikasi, 4) Pencegahan Jangka Panjang."
  },
  {
    key: "fx_macro_synthesis",
    title: "Sintesis Kurs Valas Seluruh Negara (Fundamental & Teknikal)",
    category: "Makro & Valas",
    accent: "lime",
    role: "Global FX Strategist & Macroeconomist (Analisis Fundamental Suku Bunga/Inflasi + Analisis Teknikal Support/Resistance).",
    objective: "Mensintesiskan faktor fundamental makroekonomi dan level teknikal kurs mata uang dunia terhadap IDR untuk strategi hedging impor/ekspor perusahaan.",
    outputFormat: "1) Peta Kurs Riil Lintas Negara ke IDR, 2) Sintesis Fundamental vs Teknikal, 3) Skenario Bull/Base/Bear, 4) Kebijakan Hedging Treasury PT."
  },
  {
    key: "uiux_motion",
    title: "Desain Sistem UI/UX Eksekutif & Motion 60fps Ringan",
    category: "UI/UX & Produk",
    accent: "pink",
    role: "Principal Product Designer & Frontend Motion Architect (Design System, Aksesibilitas WCAG, Micro-Interactions 60fps).",
    objective: "Merancang antarmuka WebApp kelas enterprise yang elegan, cepat dimuat, ramah buta warna, dan hemat RAM/GPU tanpa dependensi berat.",
    outputFormat: "1) Token Warna & Tipografi, 2) Wireframe Hierarki Pola-Z, 3) Spesifikasi Animasi CSS/Canvas Ringan + Mode Hemat Daya, 4) Checklist Aksesibilitas."
  }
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

export function envTrim(key) { return String(process.env[key] || "").trim(); }

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 65536) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
  });
}

export function hashScrypt(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 32).toString("hex");
}

export function timingSafeHexEqual(a, b) {
  const sA = String(a || ""), sB = String(b || "");
  if (!sA || sA.length !== sB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sA), Buffer.from(sB));
}

export function signToken(payload) {
  const secret = envTrim("OWNER_SECRET");
  if (!secret) throw new Error("OWNER_SECRET belum aktif.");
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyRequestAuth(req) {
  const secret = envTrim("OWNER_SECRET");
  if (!secret) return { ok: false, status: 503, error: "Brankas terkunci: OWNER_SECRET belum dikonfigurasi di Vercel Env." };
  const h = String(req.headers["authorization"] || "");
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : String(req.headers["x-auth-token"] || "").trim();
  if (!token || !token.includes(".")) {
    return { ok: false, status: 401, error: "Akses Ditolak (HTTP 401). WebApp pribadi khusus Owner & akun berizin." };
  }
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  if (!timingSafeHexEqual(sig, expected)) return { ok: false, status: 401, error: "Token sesi tidak valid." };
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed.exp || Date.now() > parsed.exp) return { ok: false, status: 401, error: "Sesi kedaluwarsa. Login ulang." };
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
    actor_email: actorEmail, actor_role: actorRole, action, outcome, meta_json: meta
  });
}

let marketCache = { updatedAt: 0, markets: [], sectors: [], fx: { source: "INIT", idrPerUsd: 0, totalCountries: 0, rates: [] } };

async function fetchYahoo(item) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.symbol)}?range=5d&interval=1d`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price = Number(meta?.regularMarketPrice ?? 0);
    const prev = Number(meta?.chartPreviousClose ?? price);
    const vol = Number(meta?.regularMarketVolume ?? 0);
    const changePct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    return { ...item, price: price > 0 ? price : null, prevClose: prev > 0 ? prev : null, changePct: price > 0 ? changePct : null, volume: vol, status: price > 0 ? "LIVE-API" : "NO-DATA" };
  } catch (err) {
    return { ...item, price: null, prevClose: null, changePct: null, volume: 0, status: "OFFLINE-UNAVAILABLE", error: err.message };
  } finally { clearTimeout(t); }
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
  } finally { clearTimeout(t); }
}

function buildSectorSummary(markets) {
  const map = new Map();
  for (const m of markets) {
    if (!map.has(m.sector)) map.set(m.sector, { sector: m.sector, region: m.region, accent: m.accent, count: 0, liveCount: 0, sumPct: 0, advancers: 0, decliners: 0 });
    const g = map.get(m.sector);
    g.count++;
    if (m.changePct !== null) {
      g.liveCount++; g.sumPct += m.changePct;
      if (m.changePct >= 0) g.advancers++; else g.decliners++;
    }
  }
  return Array.from(map.values()).map((g) => ({ ...g, avgChangePct: g.liveCount > 0 ? g.sumPct / g.liveCount : null }))
    .sort((a, b) => (b.avgChangePct ?? -999) - (a.avgChangePct ?? -999));
}

export async function getLiveMarketData(force = false) {
  const now = Date.now();
  if (!force && marketCache.updatedAt && now - marketCache.updatedAt < 240000) return marketCache;
  const [markets, fx] = await Promise.all([Promise.all(MARKET_UNIVERSE.map(fetchYahoo)), fetchFxAllCountries()]);
  marketCache = { updatedAt: now, markets, sectors: buildSectorSummary(markets), fx };
  return marketCache;
}

export function compileZeroHallucinationPrompt({ purposeKey, targetAi, topic, customContext, depth, lang, injectMarket, snapshot }) {
  const bp = PROMPT_BLUEPRINTS.find((b) => b.key === purposeKey) || PROMPT_BLUEPRINTS[0];
  const ai = WORLD_AI_ADAPTERS.find((a) => a.id === targetAi) || WORLD_AI_ADAPTERS[0];
  const fmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

  const depthRules = {
    executive: "Ringkas padat level Direksi (poin inti, tabel angka, langsung keputusan dalam < 2 menit baca).",
    deepdive:  "Analisis teknis mendalam langkah-demi-langkah lengkap dengan bukti, perhitungan, dan edge-case.",
    code:      "Fokus artefak siap produksi (kode/SQL/skrip lengkap 1-kali jalan tanpa placeholder '...' + perintah uji)."
  };
  const chosenDepth = depthRules[depth] || depthRules.deepdive;
  const langRule = lang === "en" ? "Gunakan Bahasa Inggris profesional presisi." : "Gunakan Bahasa Indonesia teknis, lugas, dan format angka Indonesia (id-ID).";

  let marketBlock = "";
  if (injectMarket && snapshot && snapshot.markets.length > 0) {
    const liveTop = snapshot.markets.filter((m) => m.price !== null).slice(0, 10)
      .map((m) => `- ${m.symbol} (${m.name} | ${m.sector}): ${fmt.format(m.price)} ${m.currency} (${m.changePct >= 0 ? "+" : ""}${fmt.format(m.changePct)}%) [${m.status}]`).join("\n");
    const usdTxt = snapshot.fx.idrPerUsd > 0 ? `USD/IDR = Rp ${fmt.format(snapshot.fx.idrPerUsd)} (${snapshot.fx.totalCountries} mata uang negara, sumber ${snapshot.fx.source})` : "Data kurs sedang offline";
    marketBlock = `SNAPSHOT DATA PASAR RIIL TERINJEKSI (${new Date(snapshot.updatedAt).toISOString()}):\n${liveTop || "- Upstream pasar sedang offline; gunakan label [BUTUH DATA RIIL]."}\n- Valas Global: ${usdTxt}`;
  }

  const guardrails = [
    "1. ZERO-HALLUCINATION KETAT: Dilarang mengarang angka keuangan, URL, nama pustaka, API, atau sitasi ilmiah. Jika fakta tidak ada di konteks atau tidak dapat diverifikasi, tulis eksplisit [DATA TIDAK TERSEDIA / PERLU VERIFIKASI].",
    "2. PISAHKAN FAKTA VS ASUMSI: Tandai setiap data nyata dengan [FAKTA] dan setiap estimasi/hipotesis dengan [ASUMSI].",
    "3. ANTI-KONFLIK INSTRUKSI: Ikuti satu tingkat kedalaman yang ditetapkan (" + chosenDepth + ") tanpa mengorbankan akurasi.",
    "4. VERIFIKASI MANDIRI: Akhiri jawaban dengan bagian 'Checklist Verifikasi' yang merinci langkah uji nyata agar pengguna dapat membuktikan kebenaran hasil Anda."
  ].join("\n");

  const finalTopic = String(topic || bp.objective).trim();
  const finalCtx = [String(customContext || "").trim(), marketBlock].filter(Boolean).join("\n\n");

  if (ai.style === "xml") {
    return [
      `<role>\n${bp.role}\n</role>`,
      `<context>\nTujuan Modul: ${bp.title} (${bp.category})\nTarget AI: ${ai.name}\n${finalCtx || "Gunakan standar industri terkini tanpa asumsi tersembunyi."}\n</context>`,
      `<task>\n${finalTopic}\n</task>`,
      `<no_hallucination_guardrails>\n${guardrails}\n</no_hallucination_guardrails>`,
      `<output_specification>\n${bp.outputFormat}\nBahasa & Gaya: ${langRule}\n</output_specification>`
    ].join("\n\n");
  }

  return [
    `# /PROMPTENGINEER ANTI-HALUSINASI (${bp.title.toUpperCase()})`,
    `[TARGET AI: ${ai.name} | MODE: /no-hallucination]`,
    `\n## 1. ROLE & STANDAR KEAHLIAN\n${bp.role}`,
    `\n## 2. KONTEKS & DATA RIIL\n${finalCtx || "Tidak ada konteks tambahan; wajib nyatakan asumsi secara transparan."}`,
    `\n## 3. TUGAS SPESIFIK (TEPAT SASARAN)\n${finalTopic}`,
    `\n## 4. PAGAR KEAMANAN /NO-HALLUCINATION\n${guardrails}`,
    `\n## 5. FORMAT OUTPUT & VERIFIKASI\n${bp.outputFormat}\n- Bahasa: ${langRule}\n- Catatan Adaptor (${ai.name}): ${ai.note}`
  ].join("\n");
}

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

  let title = "", body = "", metric = "";
  if (accent.key === "violet" && fx) {
    title = `[${fx.code}/IDR] ${angle}`;
    body = `Kurs riil ${snapshot.fx.source} (Siklus #${cycle}): 1 ${fx.code} = Rp ${fmt.format(fx.inIdr)} (${fmt.format(fx.perUsd)} per USD). Referensi lindung nilai treasury PT.`;
    metric = `Rp ${fmt.format(fx.inIdr)}`;
  } else if (accent.key === "pink") {
    title = `Audit Keamanan Owner-Only & RBAC #${cycle}`;
    body = `Brankas prompt-engineer-hub.vercel.app terkunci: HMAC-SHA256 + PIN 6 digit + Supabase Strict RLS. Zero akses tanpa persetujuan Owner.`;
    metric = `ISO 27001 LOCKED`;
  } else {
    const pTxt = m.price !== null ? `${fmt.format(m.price)} ${m.currency}` : "OFFLINE";
    const cTxt = m.changePct !== null ? `${m.changePct >= 0 ? "+" : ""}${fmt.format(m.changePct)}%` : "N/A";
    title = `${m.symbol} (${m.name}) - ${angle}`;
    body = `Sektor ${m.sector} [${m.country} | ${m.status}]. Batch #${cycle} siap diinjeksi menjadi prompt /no-hallucination lintas AI.`;
    metric = `${pTxt} (${cTxt})`;
  }

  return {
    id, index, accent: accent.key, accentName: accent.name, accentHex: accent.hex,
    sector: m.sector, region: m.region, symbol: m.symbol, title, body, metric,
    generatedAt: new Date(snapshot.updatedAt || Date.now()).toISOString()
  };
}