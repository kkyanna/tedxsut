# راه‌اندازی TEDxSUT روی Vercel

سایت = صفحه‌های استاتیک + چند تابع سرورلس در پوشه‌ی `api/` + دیتابیس Postgres (Neon) + فضای ذخیره‌ی عکس (Vercel Blob).
همه‌ی این‌ها روی پلن رایگان Vercel کار می‌کنند.

## ۱. ساخت پروژه در Vercel
1. vercel.com → با GitHub وارد شوید → **Add New… → Project** → ریپوی `tedxsut` → **Import**.
2. Framework Preset: **Other** → **Deploy**.

## ۲. دیتابیس (Neon)
پروژه → تب **Storage** → **Create Database** → **Neon (Serverless Postgres)** → Region نزدیک (مثلا Frankfurt) → **Create** → پروژه‌ی `tedxsut` را **Connect** کنید.
متغیر `DATABASE_URL` خودکار اضافه می‌شود. جدول‌ها اولین بار خودکار ساخته می‌شوند.

## ۳. آپلود عکس (Vercel Blob)
تب **Storage** → **Create Database** → **Blob** → **Create** → به پروژه Connect کنید. (`BLOB_READ_WRITE_TOKEN` خودکار اضافه می‌شود.)

## ۴. متغیرها
پروژه → **Settings → Environment Variables**:

| نام | مقدار | توضیح |
|---|---|---|
| `ADMIN_PASSWORD` | یک رمز قوی | رمز ورود به `/admin` |
| `SESSION_SECRET` | یک رشته‌ی تصادفی طولانی | (اختیاری) امضای نشست ادمین |
| `SMTP_HOST` | `smtp.gmail.com` | ایمیل تأیید و دعوت |
| `SMTP_PORT` | `465` | |
| `SMTP_USER` | `tedxsut@gmail.com` | |
| `SMTP_PASS` | App Password جیمیل | نه رمز اصلی جیمیل! |
| `MAIL_FROM` | `TEDxSUT <tedxsut@gmail.com>` | |
| `SITE_URL` | `https://tedxsut.com` | لینک پایین ایمیل‌ها |

**App Password جیمیل:** myaccount.google.com → Security → 2-Step Verification (باید روشن باشد) → App passwords → یک رمز ۱۶ حرفی بسازید.
جیمیل معمولی روزانه حدود ۵۰۰ ایمیل اجازه می‌دهد.

بعد از اضافه کردن متغیرها: **Deployments → … → Redeploy**.

## ۵. استفاده
- پنل: `https://<دامنه>/admin`
- **تنظیمات:** باز/بسته کردن ثبت‌نام، قیمت بلیت‌ها، لینک سینماتیکت، رویداد امسال.
- **رویدادها:** هر دوره (امسال و قبلی‌ها) با سخنرانان (عکس + یوتیوب/آپارات)، گالری، حامیان و تیم. «نمایش در سایت» را برای پیش‌نویس‌ها خاموش بگذارید.
- **ثبت‌نام‌ها:** جستجو و فیلتر، تیک منتخب‌ها → «ساخت کد» → «ارسال ایمیل دعوت»؛ خروجی اکسل (CSV).
- هر فیلد «English» اگر خالی بماند، در نسخه‌ی انگلیسی سایت متن فارسی نمایش داده می‌شود.
- تغییرات محتوا حداکثر ظرف یک دقیقه روی سایت دیده می‌شوند.

## ۶. دامنه
Settings → Domains → `tedxsut.com` و `www.tedxsut.com` → رکوردهایی که Vercel نشان می‌دهد را در پنل دامنه وارد کنید.
اگر دامنه هنوز به پروژه‌ی Vercel دیگری وصل است، اول باید از آن پروژه حذف شود.

## اجرای محلی
```bash
npm install
DATABASE_URL=postgres://postgres@localhost:5432/tedx ADMIN_PASSWORD=test node scripts/dev-server.mjs
```
