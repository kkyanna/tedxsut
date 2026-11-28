// Shared helpers for the serverless API (files in _lib are not exposed as routes).

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (!headers["Cache-Control"]) res.setHeader("Cache-Control", "no-store");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

/** Wrap a handler: method routing + uniform error responses. */
export function route(methods) {
  return async (req, res) => {
    const fn = methods[req.method];
    if (!fn) return send(res, 405, { error: "Method not allowed" }, { Allow: Object.keys(methods).join(", ") });
    try {
      await fn(req, res);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error(err);
      send(res, status, { error: status === 500 ? "Server error" : err.message });
    }
  };
}

export async function readRaw(req, limit = 5 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new HttpError(413, "File too large");
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req) {
  let b = req.body;
  if (b && typeof b === "object" && !Buffer.isBuffer(b)) return b;
  if (b === undefined) b = await readRaw(req, 1024 * 1024);
  const text = Buffer.isBuffer(b) ? b.toString("utf8") : String(b || "");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Invalid JSON");
  }
}

export function clientIp(req) {
  const xf = req.headers["x-forwarded-for"];
  return (Array.isArray(xf) ? xf[0] : (xf || "")).split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
}

export function query(req) {
  return Object.fromEntries(new URL(req.url, "http://x").searchParams);
}

const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
export const toEnDigits = (s) => String(s ?? "").replace(/[۰-۹٠-٩]/g, (d) => String(FA.includes(d) ? FA.indexOf(d) : AR.indexOf(d)));

export const str = (v, max = 500) => String(v ?? "").trim().slice(0, max);
