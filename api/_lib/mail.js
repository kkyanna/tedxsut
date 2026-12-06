// Email via SMTP (e.g. Gmail with an App Password). Configure: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.
import nodemailer from "nodemailer";

let transport;
export const mailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

function t() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

export async function sendMail({ to, subject, html }) {
  if (!mailConfigured()) throw new Error("SMTP is not configured");
  const from = process.env.MAIL_FROM || `TEDxSUT <${process.env.SMTP_USER}>`;
  await t().sendMail({ from, to, subject, html });
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SITE = process.env.SITE_URL || "https://tedxsut.com";

function wrap(inner, lang) {
  return `<div dir="${lang === "en" ? "ltr" : "rtl"}" style="font-family:Vazirmatn,Vazir,Tahoma,Arial,sans-serif;background:#f4f4f5;padding:24px">
  <div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">
    <div style="background:#0a0a0b;padding:20px 24px;direction:ltr;font:900 22px Vazirmatn,Vazir,Arial,sans-serif;color:#fff"><span style="color:#d3263a">TEDx</span>SUT</div>
    <div style="height:4px;background:#8707d8;background:linear-gradient(90deg,#8707d8,#3b0865)"></div>
    <div style="padding:24px;line-height:1.9;color:#111;font-size:15px">${inner}</div>
    <div style="padding:16px 24px;background:#fafafa;color:#888;font-size:12px;text-align:center">
      <a href="${SITE}" style="color:#8707d8">${SITE.replace(/^https?:\/\//, "")}</a><br>
      <span dir="ltr">This independent TEDx event is operated under license from TED.</span>
    </div>
  </div></div>`;
}

const row = (k, v) => `<tr><td style="padding:6px 0;color:#777;width:110px">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`;

const T = {
  fa: {
    cSubject: "TEDxSUT | درخواست ثبت‌نام شما دریافت شد",
    hi: (n) => `${esc(n)} عزیز، سلام`,
    c1: "درخواست ثبت‌نام شما در TEDxSUT دریافت شد. ممنون که وقت گذاشتید.",
    c2: "تیم ما همه‌ی درخواست‌ها را با دقت می‌خواند. اگر انتخاب شوید، لینک ثبت‌نام نهایی به همراه یک <b>کد اختصاصی و یک‌بارمصرف</b> به همین ایمیل ارسال می‌شود.",
    name: "نام", phone: "موبایل", ticket: "نوع بلیت",
    notYou: "اگر این فرم را شما پر نکرده‌اید، این ایمیل را نادیده بگیرید.",
    iSubject: "TEDxSUT | دعوت به ثبت‌نام نهایی 🎉",
    congrats: (n) => `${esc(n)} عزیز، تبریک!`,
    i1: "شما برای حضور در TEDxSUT انتخاب شده‌اید. برای نهایی کردن ثبت‌نام و تهیه‌ی بلیت، از لینک زیر و کد اختصاصی خودتان استفاده کنید.",
    yourCode: "کد اختصاصی شما", cta: "ثبت‌نام نهایی",
    i2: "این کد فقط برای شما معتبر است و یک بار قابل استفاده است؛ لطفاً آن را با کسی به اشتراک نگذارید.",
  },
  en: {
    cSubject: "TEDxSUT | We received your application",
    hi: (n) => `Hi ${esc(n)},`,
    c1: "Thanks for applying to TEDxSUT — we've received your application.",
    c2: "Our team reads every application carefully. If you're selected, we'll email you the final registration link together with a <b>personal, single-use code</b>.",
    name: "Name", phone: "Phone", ticket: "Ticket",
    notYou: "If you didn't fill in this form, you can ignore this email.",
    iSubject: "TEDxSUT | You're invited to complete your registration 🎉",
    congrats: (n) => `Congratulations, ${esc(n)}!`,
    i1: "You've been selected to attend TEDxSUT. Use the link below and your personal code to complete your registration and get your ticket.",
    yourCode: "Your personal code", cta: "Complete registration",
    i2: "This code is valid only for you and can be used once — please don't share it.",
  },
};

export function confirmEmail(r) {
  const L = T[r.lang === "en" ? "en" : "fa"];
  return {
    subject: L.cSubject,
    html: wrap(`
      <h2 style="margin:0 0 12px">${L.hi(r.first_name)}</h2>
      <p>${L.c1}</p><p>${L.c2}</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
        ${row(L.name, r.first_name + " " + r.last_name)}${row(L.phone, r.phone)}${row(L.ticket, r.ticketLabel)}
      </table>
      <p style="color:#777;font-size:13px">${L.notYou}</p>`, r.lang),
  };
}

export function inviteEmail({ first_name, code, link, lang }) {
  const L = T[lang === "en" ? "en" : "fa"];
  return {
    subject: L.iSubject,
    html: wrap(`
      <h2 style="margin:0 0 12px">${L.congrats(first_name)}</h2>
      <p>${L.i1}</p>
      <div style="text-align:center;margin:24px 0">
        <div style="font-size:13px;color:#777">${L.yourCode}</div>
        <div style="font-family:monospace;font-size:28px;font-weight:bold;letter-spacing:4px;direction:ltr;margin:6px 0 20px">${esc(code)}</div>
        <a href="${esc(link)}" style="background:#8707d8;color:#fff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold;display:inline-block">${L.cta}</a>
      </div>
      <p style="color:#777;font-size:13px">${L.i2}</p>`, lang),
  };
}
