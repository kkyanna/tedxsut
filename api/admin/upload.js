// POST /api/admin/upload?name=photo.jpg — raw image body → Vercel Blob public URL
import { route, send, readRaw, query, HttpError } from "../_lib/util.js";
import { requireAdmin } from "../_lib/auth.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/svg+xml": "svg", "image/gif": "gif" };

export default route({
  async POST(req, res) {
    requireAdmin(req);
    const type = (req.headers["content-type"] || "").split(";")[0].trim();
    if (!TYPES[type]) throw new HttpError(415, "فقط تصویر (JPG, PNG, WebP, SVG, GIF) مجاز است.");
    if (!process.env.BLOB_READ_WRITE_TOKEN) throw new HttpError(503, "Vercel Blob وصل نشده است (BLOB_READ_WRITE_TOKEN).");
    const buf = await readRaw(req, 4 * 1024 * 1024);
    const base = (query(req).name || "image").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "").slice(0, 40) || "image";
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${base}.${TYPES[type]}`, buf, { access: "public", contentType: type, addRandomSuffix: true });
    send(res, 200, { url: blob.url });
  },
});
