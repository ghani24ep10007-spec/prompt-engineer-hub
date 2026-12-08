// E:\Server\Projects\prompt-engineer-hub\lib\evidence-citation-engine.js
// Pure ES Module - Magic-Byte Validation + SHA-256 + Mandatory Citation Gate

const MAGIC_SIGNATURES = {
  jpg:  [0xff, 0xd8, 0xff],
  png:  [0x89, 0x50, 0x4e, 0x47],
  pdf:  [0x25, 0x50, 0x44, 0x46],
  docx: [0x50, 0x4b, 0x03, 0x04]
};

export function escapeHtml(input) {
  return String(input || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function detectBinaryType(uint8Array) {
  if (!(uint8Array instanceof Uint8Array) || uint8Array.length < 4) {
    return "unknown";
  }
  if (
    uint8Array.length >= 12 &&
    uint8Array[0] === 0x52 && uint8Array[1] === 0x49 &&
    uint8Array[2] === 0x46 && uint8Array[3] === 0x46 &&
    uint8Array[8] === 0x57 && uint8Array[9] === 0x45 &&
    uint8Array[10] === 0x42 && uint8Array[11] === 0x50
  ) {
    return "webp";
  }
  for (const [type, sig] of Object.entries(MAGIC_SIGNATURES)) {
    const match = sig.every((byte, idx) => uint8Array[idx] === byte);
    if (match) return type;
  }
  return "text_or_other";
}

export function validateAttachmentHeader({ filename, bytes, maxBytes = 3 * 1024 * 1024 }) {
  if (!filename || typeof filename !== "string") {
    throw new Error("Nama berkas tidak valid.");
  }
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
    throw new Error("Berkas '" + filename + "' kosong (0 byte).");
  }
  if (bytes.length > maxBytes) {
    throw new Error(
      "Ukuran '" + filename + "' (" + bytes.length + " byte) melampaui batas aman (" +
      maxBytes + " byte). Kompres JPG sisi klien atau pecah dokumen."
    );
  }

  const parts = filename.split(".");
  const ext = parts.length > 1 ? parts.pop().toLowerCase() : "";
  const detected = detectBinaryType(bytes);
  const allowedText = new Set(["txt", "md", "csv", "json"]);

  if ((ext === "jpg" || ext === "jpeg") && detected !== "jpg") {
    throw new Error("Spoofing terdeteksi pada '" + filename + "': ekstensi JPG tetapi magic bytes = " + detected);
  }
  if (ext === "png" && detected !== "png") {
    throw new Error("Spoofing terdeteksi pada '" + filename + "': ekstensi PNG tetapi magic bytes = " + detected);
  }
  if (ext === "webp" && detected !== "webp") {
    throw new Error("Spoofing terdeteksi pada '" + filename + "': ekstensi WEBP tetapi magic bytes = " + detected);
  }
  if (ext === "pdf" && detected !== "pdf") {
    throw new Error("Spoofing terdeteksi pada '" + filename + "': ekstensi PDF tetapi magic bytes = " + detected);
  }
  if (ext === "docx" && detected !== "docx") {
    throw new Error("Spoofing terdeteksi pada '" + filename + "': ekstensi DOCX tetapi magic bytes = " + detected);
  }
  if (!["jpg", "jpeg", "png", "webp", "pdf", "docx"].includes(ext) && !allowedText.has(ext)) {
    throw new Error("Format '." + ext + "' tidak didukung. Gunakan JPG/PNG/WEBP/PDF/DOCX/TXT/MD/CSV/JSON.");
  }

  const estimatedBase64Bytes = Math.ceil(bytes.length / 3) * 4;
  return {
    valid: true,
    filename,
    ext,
    detectedType: allowedText.has(ext) ? "text" : detected,
    rawBytes: bytes.length,
    estimatedBase64Bytes,
    base64OverheadPct: Number((((estimatedBase64Bytes - bytes.length) / bytes.length) * 100).toFixed(2))
  };
}

export async function sha256Hex(uint8Array) {
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", uint8Array);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function validateMandatoryReferences(references) {
  if (!Array.isArray(references) || references.length === 0) {
    return {
      passed: false,
      code: "BLOCKED_MISSING_CITATION",
      errors: ["Wajib mencantumkan minimal 1 sumber referensi terverifikasi sebelum prompt dibuat."]
    };
  }

  const errors = [];
  const doiRegex = /^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i;
  const urlRegex = /^https:\/\/[^\s]+$/i;
  const shaRegex = /^sha256:[a-f0-9]{64}$/i;

  references.forEach((ref, i) => {
    const label = "Referensi #" + (i + 1);
    if (!ref || !ref.title || String(ref.title).trim().length < 5) {
      errors.push(label + ": Judul sumber minimal 5 karakter.");
    }
    if (!ref || !ref.author || String(ref.author).trim().length < 2) {
      errors.push(label + ": Nama penulis/instansi wajib diisi.");
    }
    const yr = Number(ref && ref.year);
    if (!Number.isInteger(yr) || yr < 1900 || yr > 2100) {
      errors.push(label + ": Tahun terbit tidak valid (1900-2100).");
    }
    const loc = String((ref && ref.locator) || "").trim();
    const validLoc = doiRegex.test(loc) || urlRegex.test(loc) || shaRegex.test(loc);
    if (!validLoc) {
      errors.push(label + ": Wajib memiliki DOI (10.xxxx/...), URL https://..., atau sha256:<hash_berkas>.");
    }
  });

  return {
    passed: errors.length === 0,
    code: errors.length === 0 ? "CITATION_GATE_PASSED" : "BLOCKED_INVALID_CITATION",
    errors
  };
}

export function compileGroundedPrompt({ role, task, attachments = [], references = [] }) {
  const gate = validateMandatoryReferences(references);
  if (!gate.passed) {
    throw new Error(gate.code + ": " + gate.errors.join(" | "));
  }

  const attachmentLines = attachments.length === 0
    ? "- [Tidak ada lampiran biner/dokumen tambahan]"
    : attachments.map((att, idx) => {
        const isImg = ["jpg", "jpeg", "png", "webp"].includes(att.ext);
        const tag = (isImg ? "IMG-" : "DOC-") + (idx + 1);
        const caption = String(att.explanation || "").trim();
        if (caption.length < 5) {
          throw new Error("Lampiran [" + tag + "] (" + att.filename + ") wajib memiliki penjelasan konteks minimal 5 karakter.");
        }
        return (
          "- [" + tag + "] " + att.filename + " (" + String(att.detectedType).toUpperCase() +
          ", " + att.rawBytes + " byte, sha256:" + att.sha256 + ")\n" +
          "  Penjelasan Lampiran: " + caption
        );
      }).join("\n");

  const refLines = references.map((r, idx) =>
    "[REF-" + (idx + 1) + "] " + r.author + " (" + r.year + "). " + r.title + ". Sumber: " + r.locator
  ).join("\n");

  return [
    "# PROMPT TERVERIFIKASI /NO-HALLUCINATION (PROMPT-ENGINEER-HUB)",
    "## 1. PERAN\n" + String(role || "").trim(),
    "## 2. TUGAS SPESIFIK\n" + String(task || "").trim(),
    "## 3. LAMPIRAN GAMBAR & DOKUMEN PENJELASAN\n" + attachmentLines,
    "## 4. DAFTAR SUMBER REFERENSI WAJIB\n" + refLines,
    "## 5. ATURAN PAGAR ANTI-HALUSINASI",
    "1. Hanya gunakan fakta dari [IMG-*], [DOC-*], dan [REF-*] di atas.",
    "2. Tandai setiap data nyata dengan [FAKTA], estimasi dengan [ASUMSI], dan data tak tersedia dengan [DATA TIDAK TERSEDIA / PERLU VERIFIKASI].",
    "3. Dilarang mengarang DOI, URL, angka statistik, atau isi lampiran yang tidak tercantum."
  ].join("\n\n");
}