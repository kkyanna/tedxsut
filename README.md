# TEDxSUT

وب‌سایت دو زبانه‌ی (فارسی/انگلیسی) تدکس دانشگاه صنعتی شریف، با پنل مدیریت. روی Vercel.

- **صفحه‌ها:** `/` · `/register` · `/events` · `/events/<id>` · `/sponsors` · `/team` · `/faq` · `/links` (لینک‌تری برای QR؛ `/contact` هم به این‌جا می‌آید)
- **پنل مدیریت:** `/admin` — ویرایش همه‌ی محتوا (رویدادها، سخنرانان، حامیان، تیم، سؤالات، تنظیمات ثبت‌نام)، آپلود عکس، مدیریت ثبت‌نام‌ها، ساخت کد یک‌بارمصرف و ارسال ایمیل دعوت، خروجی اکسل.
- **فنی:** HTML/CSS/JS بدون build · توابع سرورلس Node در `api/` · Neon Postgres · Vercel Blob · SMTP (nodemailer)
- **محتوای پیش‌فرض:** `content/default.json` (تا وقتی ادمین اولین بار ذخیره کند)

راه‌اندازی: [`docs/setup.md`](docs/setup.md)

## ساختار
```
api/                 توابع سرورلس
  content.js         GET محتوای عمومی
  register.js        POST فرم ثبت‌نام
  admin/             login · content · upload · registrations
  _lib/              db · auth · mail · util
admin/index.html     پنل مدیریت (assets/admin.js, admin.css)
assets/              main.js · i18n.js · style.css · fonts
content/default.json محتوای اولیه
scripts/dev-server.mjs  سرور توسعه‌ی محلی
```
