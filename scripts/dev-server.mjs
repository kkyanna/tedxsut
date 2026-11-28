// Local dev server that mimics Vercel: static files + cleanUrls + rewrites + /api functions.
// Usage: DATABASE_URL=postgres://user:pass@localhost:5432/db ADMIN_PASSWORD=test node scripts/dev-server.mjs
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".txt": "text/plain", ".xml": "application/xml" };
const exists = async (f) => (await stat(f).catch(() => null))?.isFile();

http.createServer(async (req, res) => {
  let u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  try {
    if (u.startsWith("/api/")) {
      const file = path.join(ROOT, u.replace(/\/$/, "") + ".js");
      if (!(await exists(file)) || u.includes("/_")) { res.statusCode = 404; return res.end("not found"); }
      const mod = await import(pathToFileURL(file).href);
      return await mod.default(req, res);
    }
    if (/^\/events\/[^/]+$/.test(u)) u = "/event";
    const redirects = { "/contact": "/links", "/follow": "/links", "/2025": "/events/2025" };
    if (redirects[u]) { res.writeHead(307, { Location: redirects[u] }); return res.end(); }
    let file = path.join(ROOT, u);
    if (!file.startsWith(ROOT)) throw new Error("bad path");
    if (u.endsWith("/")) file = path.join(file, "index.html");
    else if (!path.extname(file)) file = (await exists(file + ".html")) ? file + ".html" : path.join(file, "index.html");
    if (!(await exists(file))) { res.writeHead(404, { "Content-Type": TYPES[".html"] }); return res.end(await readFile(path.join(ROOT, "404.html"))); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch (e) {
    console.error(e);
    res.statusCode = 500; res.end("dev server error");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
