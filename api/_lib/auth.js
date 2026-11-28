// Admin authentication: one shared password (ADMIN_PASSWORD env var) → signed, HttpOnly session cookie.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { HttpError } from "./util.js";

const COOKIE = "tx_admin";
const TTL_HOURS = 12;

function secret() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new HttpError(503, "ADMIN_PASSWORD is not configured.");
  return process.env.SESSION_SECRET || createHash("sha256").update("tedxsut:" + pw).digest("hex");
}

const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (payload) => createHmac("sha256", secret()).update(payload).digest("base64url");

function safeEqual(a, b) {
  const A = createHash("sha256").update(String(a)).digest();
  const B = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(A, B);
}

export function checkPassword(pw) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new HttpError(503, "ADMIN_PASSWORD is not configured.");
  return safeEqual(pw || "", expected);
}

export function sessionCookie(req) {
  const payload = b64(JSON.stringify({ exp: Date.now() + TTL_HOURS * 3600e3 }));
  const token = payload + "." + sign(payload);
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TTL_HOURS * 3600}${isSecure(req) ? "; Secure" : ""}`;
}

export const clearCookie = (req) => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${isSecure(req) ? "; Secure" : ""}`;

const isSecure = (req) => (req.headers["x-forwarded-proto"] || "").includes("https");

export function isAdmin(req) {
  const m = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req) {
  if (!isAdmin(req)) throw new HttpError(401, "Unauthorized");
  // CSRF: state-changing admin requests must come from our own pages (SameSite=Strict + Origin check)
  if (req.method !== "GET") {
    const origin = req.headers.origin;
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    if (origin && new URL(origin).host !== host) throw new HttpError(403, "Bad origin");
  }
}
