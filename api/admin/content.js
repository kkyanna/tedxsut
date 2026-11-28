// /api/admin/content — GET full content · PUT {data, updatedAt} save
import { route, send, readJson, HttpError } from "../_lib/util.js";
import { requireAdmin } from "../_lib/auth.js";
import { getContent, saveContent } from "../_lib/db.js";

function validate(d) {
  if (!d || typeof d !== "object" || !d.settings || !Array.isArray(d.events) || !Array.isArray(d.faq)) throw new HttpError(400, "ساختار محتوا نامعتبر است.");
  const ids = d.events.map((e) => e.id);
  if (ids.some((id) => !/^[a-z0-9-]{1,40}$/.test(id || ""))) throw new HttpError(400, "شناسه‌ی رویداد فقط می‌تواند حروف کوچک انگلیسی، عدد و - باشد.");
  if (new Set(ids).size !== ids.length) throw new HttpError(400, "شناسه‌ی رویدادها تکراری است.");
  if (!ids.includes(d.settings.currentEventId)) throw new HttpError(400, "رویداد امسال باید یکی از رویدادهای لیست باشد.");
  if (JSON.stringify(d).length > 900_000) throw new HttpError(413, "حجم محتوا بیش از حد است.");
}

export default route({
  async GET(req, res) {
    requireAdmin(req);
    send(res, 200, await getContent());
  },
  async PUT(req, res) {
    requireAdmin(req);
    const { data, updatedAt } = await readJson(req);
    validate(data);
    send(res, 200, { ok: true, updatedAt: await saveContent(data, updatedAt) });
  },
});
