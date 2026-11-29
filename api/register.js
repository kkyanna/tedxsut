// POST /api/register — stage-one registration (application) form.
import { route, send, readJson, clientIp, HttpError, str, toEnDigits } from "./_lib/util.js";
import { db, dbConfigured, getContent, rateLimit } from "./_lib/db.js";
import { mailConfigured, sendMail, confirmEmail } from "./_lib/mail.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(\+98|0098|0)?9\d{9}$/;

export default route({
  async POST(req, res) {
    const b = await readJson(req);
    if (b.website) return send(res, 200, { ok: true }); // honeypot

    const { data } = await getContent();
    const reg = data.settings.registration;
    const eventId = data.settings.currentEventId;
    const fa = b.lang !== "en";
    if (!reg.open) throw new HttpError(403, fa ? "ثبت‌نام در حال حاضر بسته است." : "Registration is currently closed.");
    if (!dbConfigured()) {
      console.error("Registration received but DATABASE_URL is not configured");
      throw new HttpError(503, fa ? "ثبت‌نام موقتاً در دسترس نیست. لطفاً کمی بعد دوباره تلاش کنید." : "Registration is temporarily unavailable. Please try again shortly.");
    }

    const r = {
      first_name: str(b.first_name, 60),
      last_name: str(b.last_name, 60),
      phone: toEnDigits(str(b.phone, 20)).replace(/[^\d+]/g, ""),
      email: str(b.email, 120).toLowerCase(),
      birth_year: toEnDigits(str(b.birth_year, 4)),
      ticket: str(b.ticket, 30),
      major: str(b.major, 100),
      university: str(b.university, 100),
      motivation: str(b.motivation, 1500),
      about: str(b.about, 1500),
      linkedin: str(b.linkedin, 200),
      instagram: str(b.instagram, 100),
      resume: str(b.resume, 300),
      referral: str(b.referral, 60),
      lang: fa ? "fa" : "en",
      accepted_guidelines: b.accepted_guidelines === "yes",
    };
    if (!r.accepted_guidelines) throw new HttpError(400, fa ? "لطفاً ابتدا دستورالعمل ثبت‌نام را مطالعه و تأیید کنید." : "Please read and accept the registration guidelines first.");

    const ticket = reg.tickets.find((t) => t.id === r.ticket);
    const errors = [];
    if (!r.first_name) errors.push("first_name");
    if (!r.last_name) errors.push("last_name");
    if (!PHONE.test(r.phone)) errors.push("phone");
    if (!EMAIL.test(r.email)) errors.push("email");
    if (!ticket) errors.push("ticket");
    if (r.motivation.length < 20) errors.push("motivation");
    if (r.ticket === "student" && (!r.major || !r.university)) errors.push("student");
    if (r.resume && !/^https?:\/\//i.test(r.resume)) r.resume = "https://" + r.resume;
    if (errors.length) throw new HttpError(400, (fa ? "لطفاً فیلدها را بررسی کنید: " : "Please check: ") + errors.join(", "));

    const ip = clientIp(req);
    if (!(await rateLimit("reg:" + ip, 5, 10))) throw new HttpError(429, fa ? "تعداد درخواست‌ها زیاد است. چند دقیقه بعد دوباره تلاش کنید." : "Too many requests. Please try again in a few minutes.");

    const q = await db();
    const dup = await q(`select 1 from registrations where event_id = $1 and lower(email) = $2 limit 1`, [eventId, r.email]);
    const rows = await q(
      `insert into registrations (event_id, email, first_name, last_name, phone, ticket, data, duplicate, ip)
       values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) returning id`,
      [eventId, r.email, r.first_name, r.last_name, r.phone, ticket.label, JSON.stringify(r), dup.length > 0, ip]
    );

    if (mailConfigured() && !dup.length) {
      try {
        const m = confirmEmail({ ...r, ticketLabel: fa ? ticket.label : ticket.labelEn || ticket.label });
        await Promise.race([sendMail({ to: r.email, ...m }), new Promise((_, j) => setTimeout(() => j(new Error("mail timeout")), 8000))]);
        await q(`update registrations set confirm_sent = true where id = $1`, [rows[0].id]);
      } catch (e) {
        console.error("confirm mail failed", e.message);
      }
    }
    send(res, 200, { ok: true });
  },
});
