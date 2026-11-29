// /api/admin/registrations
//   GET  ?event=2026[&format=csv]       list (or Excel-compatible CSV export)
//   PATCH {ids:[...], selected:bool}    mark selected / unselected
//   POST {action:"codes"}               generate one-time codes for selected rows without one
//   POST {action:"invite", ids?}        email invites (batch of up to 15 per call)
//   DELETE {ids:[...]}                  delete rows (e.g. spam)
import { randomInt } from "node:crypto";
import { route, send, readJson, query, HttpError } from "../_lib/util.js";
import { requireAdmin } from "../_lib/auth.js";
import { db, getContent } from "../_lib/db.js";
import { mailConfigured, sendMail, inviteEmail } from "../_lib/mail.js";

const COLS = [
  ["id", "شناسه"], ["created_at", "زمان ثبت"], ["first_name", "نام"], ["last_name", "نام خانوادگی"],
  ["phone", "موبایل"], ["email", "ایمیل"], ["birth_year", "سال تولد"], ["ticket", "نوع بلیت"],
  ["major", "رشته"], ["university", "محل تحصیل"], ["motivation", "انگیزه"], ["about", "درباره"],
  ["linkedin", "لینکدین"], ["instagram", "اینستاگرام"], ["resume", "رزومه"], ["referral", "نحوه‌ی آشنایی"],
  ["lang", "زبان"], ["accepted_guidelines", "تأیید دستورالعمل"], ["duplicate", "تکراری"], ["selected", "منتخب"], ["code", "کد دعوت"], ["invited_at", "زمان دعوت"],
];

const ids = (v) => (Array.isArray(v) ? v.map(Number).filter(Number.isInteger) : []);
const currentEvent = async () => (await getContent()).data.settings.currentEventId;

function flatten(r) {
  return {
    ...r.data,
    id: r.id, created_at: r.created_at, email: r.email, first_name: r.first_name, last_name: r.last_name,
    phone: r.phone, ticket: r.ticket, duplicate: r.duplicate, selected: r.selected, code: r.code,
    invited_at: r.invited_at, confirm_sent: r.confirm_sent,
  };
}

function csv(rows) {
  const cell = (v) => {
    let s = v == null ? "" : v instanceof Date ? v.toISOString() : typeof v === "boolean" ? (v ? "بله" : "") : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // no formula injection in Excel
    if (/^0\d+$/.test(s)) s = "\t" + s;   // keep leading zero of phone numbers
    return /[",\n\r\t]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [COLS.map((c) => c[1]).join(","), ...rows.map((r) => COLS.map(([k]) => cell(r[k])).join(","))].join("\r\n");
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () => "SUT-" + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export default route({
  async GET(req, res) {
    requireAdmin(req);
    const q = await db();
    const ev = query(req).event || (await currentEvent());
    const rows = (await q(`select * from registrations where event_id = $1 order by id desc`, [ev])).map(flatten);
    if (query(req).format === "csv") {
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="tedxsut-${ev}-registrations.csv"`);
      res.setHeader("Cache-Control", "no-store");
      return res.end(csv(rows));
    }
    send(res, 200, { event: ev, rows, mail: mailConfigured() });
  },

  async PATCH(req, res) {
    requireAdmin(req);
    const b = await readJson(req);
    const list = ids(b.ids);
    if (!list.length) throw new HttpError(400, "No ids");
    const q = await db();
    await q(`update registrations set selected = $1 where id = any($2::bigint[])`, [Boolean(b.selected), list]);
    send(res, 200, { ok: true });
  },

  async DELETE(req, res) {
    requireAdmin(req);
    const list = ids((await readJson(req)).ids);
    if (!list.length) throw new HttpError(400, "No ids");
    const q = await db();
    await q(`delete from registrations where id = any($1::bigint[])`, [list]);
    send(res, 200, { ok: true });
  },

  async POST(req, res) {
    requireAdmin(req);
    const b = await readJson(req);
    const q = await db();
    const { data } = await getContent();
    const ev = data.settings.currentEventId;

    if (b.action === "codes") {
      const rows = await q(`select id from registrations where event_id = $1 and selected and code is null`, [ev]);
      let made = 0;
      for (const { id } of rows) {
        for (let tries = 0; tries < 5; tries++) {
          try {
            await q(`update registrations set code = $1 where id = $2 and code is null`, [makeCode(), id]);
            made++;
            break;
          } catch (e) {
            if (!/unique|duplicate/i.test(e.message)) throw e;
          }
        }
      }
      return send(res, 200, { ok: true, made });
    }

    if (b.action === "invite") {
      const link = data.settings.registration.finalLink;
      if (!link) throw new HttpError(400, "اول «لینک ثبت‌نام نهایی» را در تنظیمات وارد کنید.");
      if (!mailConfigured()) throw new HttpError(503, "ایمیل (SMTP) تنظیم نشده است.");
      const only = ids(b.ids);
      const pending = await q(
        `select id, email, first_name, code, data->>'lang' as lang from registrations
         where event_id = $1 and selected and code is not null and invited_at is null
         ${only.length ? "and id = any($2::bigint[])" : ""} order by id limit 15`,
        only.length ? [ev, only] : [ev]
      );
      let sent = 0;
      const failed = [];
      for (const r of pending) {
        try {
          await sendMail({ to: r.email, ...inviteEmail({ first_name: r.first_name, code: r.code, link, lang: r.lang }) });
          await q(`update registrations set invited_at = now() where id = $1`, [r.id]);
          sent++;
        } catch (e) {
          failed.push({ id: r.id, email: r.email, error: e.message });
          break; // most failures (quota, auth) affect the whole batch
        }
      }
      const [{ n }] = await q(
        `select count(*)::int as n from registrations where event_id = $1 and selected and code is not null and invited_at is null`,
        [ev]
      );
      return send(res, 200, { ok: !failed.length, sent, remaining: n, failed });
    }

    throw new HttpError(400, "Unknown action");
  },
});
