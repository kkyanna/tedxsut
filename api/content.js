// GET /api/content — public site content (published events only, no private settings).
import { route, send } from "./_lib/util.js";
import { getContent, defaultContent } from "./_lib/db.js";

export function publicView(data) {
  const d = structuredClone(data);
  const cur = d.settings?.currentEventId;
  d.events = (d.events || []).filter((e) => e.published || e.id === cur);
  if (d.settings?.registration) delete d.settings.registration.finalLink;
  return d;
}

export default route({
  async GET(req, res) {
    let data;
    try {
      ({ data } = await getContent());
    } catch (e) {
      console.error(e);
      data = defaultContent();
    }
    send(res, 200, publicView(data), { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300" });
  },
});
