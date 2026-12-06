import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) process.env[m[1].trim()] = m[2].trim();
  }
}

const PORT = Number(process.env.PORT || 8095);
const routes = {
  "/api/health": (await import("./api/health.js")).default,
  "/api/auth": (await import("./api/auth.js")).default,
  "/api/prompts": (await import("./api/prompts.js")).default,
  "/api/market": (await import("./api/market.js")).default,
  "/api/messages": (await import("./api/messages.js")).default,
  "/api/access": (await import("./api/access.js")).default
};

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (routes[u.pathname]) {
    try { return await routes[u.pathname](req, res); }
    catch (err) { res.statusCode = 500; return res.end(JSON.stringify({ error: err.message })); }
  }
  const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});

server.listen(PORT, "127.0.0.1", () => console.log(`[READY] Local Preview: http://127.0.0.1:${PORT}`));