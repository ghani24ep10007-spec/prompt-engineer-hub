function scoreRange(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    return res.status(200).json({
      status: "success",
      service: "enterprise-prompt-engine",
      frameworks: ["GHANI-HARD-SPEC", "CO-STAR", "CRISPE", "RISEN", "RTF"]
    });
  }

  try {
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body || {};

    const framework   = String(body.framework || "GHANI-HARD-SPEC").trim();
    const standard    = String(body.standard || "Enterprise Full-Stack Cloud & ISO 27001").trim();
    const targetAi    = String(body.targetAi || "Gemini / ChatGPT / Claude Code").trim();
    const role        = String(body.role || "").trim();
    const context     = String(body.context || "").trim();
    const objective   = String(body.objective || "").trim();
    const outputFmt   = String(body.outputFormat || "Laporan Eksekutif Markdown + Kode Siap Eksekusi").trim();
    const constraints = String(body.constraints || "").trim();
    const modifiers   = Array.isArray(body.modifiers) ? body.modifiers.filter(Boolean) : [];
    const groundedPt  = body.groundedPt || null;
    const datasetNote = String(body.datasetSummary || "").trim();

    if (!objective) {
      return res.status(400).json({ status: "error", message: "Kolom Objective / Tujuan Prompt wajib diisi." });
    }

    // 1. Susun blok Grounding Data Riil PT
    let realDataBlock = "";
    if (groundedPt && groundedPt.symbol) {
      realDataBlock = [
        "[REAL-TIME CORPORATE GROUNDING DATA — VERIFIED]",
        "- Emiten / Perusahaan : " + groundedPt.name + " (" + groundedPt.symbol + ")",
        "- Pasar & Sektor      : " + (groundedPt.scope || "-") + " | " + (groundedPt.sector || "-") + " | Bursa: " + (groundedPt.exchange || "-"),
        "- Harga Saham Riil    : " + (groundedPt.price !== null ? (groundedPt.price + " " + groundedPt.currency) : "N/A") + (groundedPt.priceIdr ? (" (Setara Rp " + Number(groundedPt.priceIdr).toLocaleString("id-ID") + ")") : ""),
        "- Perubahan Harian    : " + (groundedPt.changePct !== null ? ((Number(groundedPt.changePct) >= 0 ? "+" : "") + groundedPt.changePct + "%") : "N/A") + " | Volume: " + Number(groundedPt.volume || 0).toLocaleString("id-ID"),
        "- Waktu Snapshot      : " + new Date().toISOString()
      ].join("\n");
    }
    if (datasetNote) {
      realDataBlock += (realDataBlock ? "\n\n" : "") + "[IMPORTED CSV/JSON DATASET CONTEXT]\n" + datasetNote;
    }

    // 2. Kompilasi Prompt sesuai Framework terpilih
    const modLine = modifiers.length ? modifiers.join(" ") : "/expertmode /academic /TLDR /deepdive";
    const lines = [];

    if (framework === "CO-STAR") {
      lines.push(modLine);
      lines.push("");
      lines.push("# CONTEXT");
      lines.push(context || "Ekosistem Enterprise Rizqi Ghani Adinata (Standar: " + standard + ").");
      if (realDataBlock) { lines.push(""); lines.push(realDataBlock); }
      lines.push("");
      lines.push("# OBJECTIVE");
      lines.push(objective);
      lines.push("");
      lines.push("# STYLE & ROLE");
      lines.push(role || "Senior Enterprise Cloud & Data Architect.");
      lines.push("");
      lines.push("# TONE & AUDIENCE");
      lines.push("Direksi / Stakeholder Korporat & Engineer — lugas, berbasis bukti, tanpa basa-basi.");
      lines.push("");
      lines.push("# RESPONSE FORMAT & HARD CONSTRAINTS");
      lines.push("- Format Output Target : " + outputFmt);
      lines.push("- Target Model AI      : " + targetAi);
      lines.push("- Standar Industri     : " + standard);
      lines.push("- Batasan Wajib        : " + (constraints || "Zero-hallucination, verifikasi HTTP 200 & validasi sintaks sebelum eksekusi."));
    } else if (framework === "CRISPE") {
      lines.push(modLine);
      lines.push("");
      lines.push("[CAPACITY & ROLE] " + (role || "Principal Industrial Architect & Data Scientist"));
      lines.push("[INSIGHT & CONTEXT] " + (context || "Standar industri: " + standard));
      if (realDataBlock) { lines.push(""); lines.push(realDataBlock); }
      lines.push("");
      lines.push("[STATEMENT / OBJECTIVE] " + objective);
      lines.push("[PERSONALITY] Analitis, tegas, ramah eksekutif, fokus pada keputusan nyata.");
      lines.push("[EXPERIMENT / DELIVERABLE] Hasilkan output dalam format: " + outputFmt + ". Patuhi seluruh batasan: " + (constraints || "Idempoten, validasi lokal, format angka Indonesia."));
    } else if (framework === "RISEN") {
      lines.push(modLine);
      lines.push("");
      lines.push("1. ROLE: " + (role || "Senior Enterprise Architect"));
      lines.push("2. INSTRUCTIONS: " + objective);
      lines.push("3. STEPS: (a) Validasi asumsi & data riil, (b) Rancang arsitektur sesuai " + standard + ", (c) Bangun artefak siap pakai (" + outputFmt + "), (d) Jalankan checklist verifikasi.");
      lines.push("4. END GOAL & CONTEXT: " + (context || "Menghasilkan solusi siap produksi untuk ekosistem WebApp Ghani."));
      if (realDataBlock) { lines.push(""); lines.push(realDataBlock); }
      lines.push("5. NARROWING / CONSTRAINTS: " + (constraints || "Zero-error, nol data fiktif, 1 warna aksen = 1 pesan."));
    } else if (framework === "RTF") {
      lines.push(modLine);
      lines.push("");
      lines.push("ROLE: " + (role || "Enterprise Technical Lead"));
      lines.push("TASK: " + objective);
      if (context) lines.push("CONTEXT: " + context);
      if (realDataBlock) { lines.push(""); lines.push(realDataBlock); }
      lines.push("FORMAT: " + outputFmt + " | Standar: " + standard + " | Batasan: " + (constraints || "Ringkas, terverifikasi, siap eksekusi."));
    } else {
      // Default: GHANI-HARD-SPEC (selaras dengan format produksi user)
      lines.push(modLine);
      lines.push("[ROLE] " + (role || "Senior Full-Stack Cloud Architect (Node 22 LTS/Vercel/Cloudflare/Supabase) & Windows PowerShell 5.1 DevOps Specialist."));
      lines.push("[INDUSTRY STANDARD] " + standard + " | Target AI: " + targetAi);
      lines.push("[CONTEXT] " + (context || "Ekosistem Rizqi Ghani Adinata | Node Utama: Lenovo ThinkPad (E:\\Server) | Node Backup: ASUS (D:\\Server) | Registry: E:\\Server\\Configs\\master-webapps.json"));
      if (realDataBlock) { lines.push(""); lines.push(realDataBlock); }
      lines.push("");
      lines.push("[OBJECTIVE]");
      lines.push(objective);
      lines.push("");
      lines.push("[OUTPUT SPECIFICATION]");
      lines.push(outputFmt);
      lines.push("");
      lines.push("[HARD CONSTRAINTS & VERIFICATION]");
      lines.push(constraints || "1. Zero-Error & Idempoten.\n2. Gunakan hanya data terverifikasi.\n3. Visualisasi eksekutif: 1 warna aksen = 1 pesan (Navy #1E3A5F + Oranye #EA580C + Abu-abu #CBD5E1), batang mulai 0.\n4. Akhiri dengan langkah verifikasi nyata.");
    }

    const compiledPrompt = lines.join("\n");

    // 3. Audit Kualitas Prompt Deterministik (6 Dimensi: 0 - 100)
    const sRole = scoreRange(role.length >= 45 ? 95 : (role.length >= 20 ? 78 : (role.length > 0 ? 58 : 35)), 0, 100);
    const sCtx  = scoreRange((context.length >= 40 ? 60 : (context.length > 0 ? 40 : 20)) + (groundedPt ? 25 : 0) + (datasetNote ? 15 : 0), 0, 100);
    const sObj  = scoreRange(objective.length >= 80 ? 96 : (objective.length >= 40 ? 82 : 62), 0, 100);
    const sCons = scoreRange(constraints.length >= 60 ? 95 : (constraints.length >= 25 ? 78 : (constraints.length > 0 ? 55 : 30)), 0, 100);
    const sFmt  = scoreRange(outputFmt.length >= 20 ? 92 : 70, 0, 100);
    const sVer  = scoreRange((/verifikasi|uji|http 200|check|test|audit|validasi/i.test(compiledPrompt) ? 55 : 25) + (modifiers.length >= 2 ? 40 : (modifiers.length === 1 ? 25 : 10)), 0, 100);

    const dimensions = [
      { key: "Role & Persona", score: sRole },
      { key: "Konteks & Data Riil", score: sCtx },
      { key: "Ketajaman Objective", score: sObj },
      { key: "Hard Constraints", score: sCons },
      { key: "Spesifikasi Output", score: sFmt },
      { key: "Verifikasi & Guardrail", score: sVer }
    ];

    const totalScore = Math.round(dimensions.reduce((a, b) => a + b.score, 0) / dimensions.length);
    let grade = "C (Perlu Dipertajam)";
    if (totalScore >= 88) grade = "A (Enterprise Ready)";
    else if (totalScore >= 75) grade = "B (Produksi Baik)";

    const suggestions = [];
    if (!groundedPt && !datasetNote) suggestions.push("Suntikkan minimal 1 data PT riil atau impor CSV agar prompt bebas halusinasi angka.");
    if (sRole < 75) suggestions.push("Perjelas senioritas & spesialisasi teknis pada kolom [ROLE].");
    if (sCons < 75) suggestions.push("Tambahkan batasan tegas (format angka, larangan asumsi, atau standar runtime) di [HARD CONSTRAINTS].");
    if (sVer < 75) suggestions.push("Aktifkan modifier /zero-hallucination atau cantumkan kriteria uji verifikasi (mis. HTTP 200 / node --check).");
    if (!suggestions.length) suggestions.push("Prompt sudah memenuhi standar korporat — siap langsung dieksekusi ke " + targetAi + ".");

    const estTokens = Math.max(30, Math.round(compiledPrompt.length / 3.8));
    const complexity = estTokens > 450 ? "Tinggi (Multi-Artefak)" : (estTokens > 180 ? "Menengah (Produksi)" : "Ringkas (Cepat)");

    return res.status(200).json({
      status: "success",
      compiled_at: new Date().toISOString(),
      framework,
      standard,
      total_score: totalScore,
      grade,
      estimated_tokens: estTokens,
      char_count: compiledPrompt.length,
      complexity,
      grounded_real_data: Boolean(groundedPt || datasetNote),
      dimensions,
      suggestions,
      compiled_prompt: compiledPrompt
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
};