import { sendJson, envTrim, TOTAL_MESSAGES, ACCENT_SPECTRUM, PROMPT_BLUEPRINTS, WORLD_AI_ADAPTERS } from "../lib/core.js";

export default async function handler(req, res) {
  return sendJson(res, 200, {
    status: "OK",
    version: "9.0.0-dynamic",
    app: "prompt-engineer-hub",
    accessPolicy: "OWNER_ONLY_ZERO_TRUST",
    ownerLockConfigured: Boolean(envTrim("OWNER_SECRET") && envTrim("OWNER_PASS_HASH")),
    supabaseConnected: Boolean(envTrim("SUPABASE_URL") && envTrim("SUPABASE_SERVICE_ROLE_KEY")),
    promptBlueprintsCount: PROMPT_BLUEPRINTS.length,
    worldAiAdaptersCount: WORLD_AI_ADAPTERS.length,
    totalMessagesUniverse: TOTAL_MESSAGES,
    totalAccentColors: ACCENT_SPECTRUM.length,
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  });
}