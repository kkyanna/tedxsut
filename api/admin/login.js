// /api/admin/login — GET: session status · POST {password}: log in · DELETE: log out
import { route, send, readJson, clientIp, HttpError } from "../_lib/util.js";
import { checkPassword, sessionCookie, clearCookie, isAdmin } from "../_lib/auth.js";
import { rateLimit, dbConfigured } from "../_lib/db.js";
import { mailConfigured } from "../_lib/mail.js";

export default route({
  async GET(req, res) {
    send(res, 200, {
      admin: isAdmin(req),
      config: { db: dbConfigured(), mail: mailConfigured(), blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN), password: Boolean(process.env.ADMIN_PASSWORD) },
    });
  },
  async POST(req, res) {
    const { password } = await readJson(req);
    if (dbConfigured() && !(await rateLimit("login:" + clientIp(req), 10, 15))) throw new HttpError(429, "تلاش‌های ناموفق زیاد. ۱۵ دقیقه بعد دوباره امتحان کنید.");
    if (!checkPassword(password)) {
      await new Promise((r) => setTimeout(r, 600));
      throw new HttpError(401, "رمز عبور اشتباه است.");
    }
    send(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(req) });
  },
  async DELETE(req, res) {
    send(res, 200, { ok: true }, { "Set-Cookie": clearCookie(req) });
  },
});
