import {
  sendJson, readJsonBody, verifyRequestAuth, hasPerm, getLiveMarketData,
  PROMPT_BLUEPRINTS, WORLD_AI_ADAPTERS, compileZeroHallucinationPrompt,
  supabaseRest, logAudit
} from "../lib/core.js";

export default async function handler(req, res) {
  const auth = verifyRequestAuth(req);
  if (!auth.ok) return sendJson(res, auth.status, { error: auth.error });
  if (!hasPerm(auth, "USE_PROMPT_STUDIO")) return sendJson(res, 403, { error: "Role Anda tidak memiliki akses ke Studio Prompt." });

  if (req.method === "GET") {
    const saved = await supabaseRest("hub_prompt_library?select=prompt_id,title,purpose_key,target_ai,prompt_text,injected_market,author_email,created_at&order=created_at.desc&limit=25", "GET");
    return sendJson(res, 200, {
      blueprints: PROMPT_BLUEPRINTS,
      adapters: WORLD_AI_ADAPTERS,
      supabaseConnected: saved.configured,
      savedPrompts: Array.isArray(saved.data) ? saved.data : []
    });
  }

  if (req.method === "POST") {
    const body = await readJsonBody(req);
    const action = String(body.action || "compile");

    if (action === "save") {
      if (!hasPerm(auth, "SAVE_PROMPTS")) return sendJson(res, 403, { error: "Role Anda hanya boleh menyalin, bukan menyimpan ke pustaka cloud." });
      const sb = await supabaseRest("hub_prompt_library", "POST", {
        title: String(body.title || "Custom Prompt").slice(0, 175),
        purpose_key: String(body.purposeKey || "custom"),
        target_ai: String(body.targetAi || "universal"),
        prompt_text: String(body.promptText || ""),
        injected_market: Boolean(body.injectMarket),
        author_email: auth.user.email
      });
      if (!sb.configured) return sendJson(res, 400, { error: "Isi SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di Vercel Env agar pustaka prompt tersimpan cloud." });
      if (!sb.ok) return sendJson(res, 500, { error: "Gagal menyimpan prompt ke Supabase." });
      await logAudit(auth.user.email, auth.user.role, "SAVE_PROMPT", "ALLOW", { title: body.title });
      return sendJson(res, 200, { ok: true, saved: sb.data });
    }

    const injectMarket = Boolean(body.injectMarket);
    const snapshot = injectMarket ? await getLiveMarketData(false) : null;
    const compiled = compileZeroHallucinationPrompt({
      purposeKey: body.purposeKey,
      targetAi: body.targetAi,
      topic: body.topic,
      customContext: body.customContext,
      depth: body.depth,
      lang: body.lang,
      injectMarket,
      snapshot
    });

    return sendJson(res, 200, {
      ok: true,
      compiledPrompt: compiled,
      wordCount: compiled.split(/\s+/).filter(Boolean).length,
      charCount: compiled.length,
      injectedMarket: injectMarket,
      generatedAt: new Date().toISOString()
    });
  }

  return sendJson(res, 405, { error: "Method tidak didukung." });
}