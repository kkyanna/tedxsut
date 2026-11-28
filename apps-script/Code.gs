/**
 * TEDxSUT — پیش‌ثبت‌نام
 * این کد را در Extensions → Apps Script یک Google Sheet جدید بچسبانید.
 * راهنمای کامل: docs/registration-setup.md
 */

// ===================== تنظیمات =====================
const CONFIG = {
  // ارسال ایمیل تأیید به متقاضی بعد از پر کردن فرم
  SEND_CONFIRMATION: true,
  // چند ایمیل از سهمیه‌ی روزانه برای ارسال دعوت‌ها کنار گذاشته شود
  // (سهمیه‌ی جیمیل معمولی ≈ ۱۰۰ ایمیل در روز است)
  RESERVE_QUOTA: 0,
  EVENT_NAME: 'TEDxSUT',
  SITE_URL: 'https://tedxsut.com',
  SENDER_NAME: 'TEDxSUT',
};

// ترتیب ستون‌ها در شیت (کلید فرم ← عنوان ستون)
const COLUMNS = [
  ['submitted_at', 'زمان ثبت'],
  ['first_name', 'نام'],
  ['last_name', 'نام خانوادگی'],
  ['phone', 'موبایل'],
  ['email', 'ایمیل'],
  ['birth_year', 'سال تولد'],
  ['ticket', 'نوع بلیت'],
  ['major', 'رشته'],
  ['university', 'محل تحصیل'],
  ['motivation', 'انگیزه'],
  ['about', 'درباره'],
  ['linkedin', 'لینکدین'],
  ['instagram', 'اینستاگرام'],
  ['resume', 'رزومه'],
  ['referral', 'نحوه‌ی آشنایی'],
  ['duplicate', 'تکراری؟'],
  ['selected', 'انتخاب ✔'],
  ['code', 'کد دعوت'],
  ['invited_at', 'زمان ارسال دعوت'],
];
const COL = Object.fromEntries(COLUMNS.map(([k], i) => [k, i + 1]));

// ===================== دریافت فرم =====================
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return ok_(); // honeypot ربات‌ها
    if (!p.email || !p.first_name) return ok_();

    const sheet = sheet_();
    const email = String(p.email).trim().toLowerCase();
    const isDup = emailExists_(sheet, email);

    const row = COLUMNS.map(([k]) => {
      if (k === 'submitted_at') return new Date();
      if (k === 'email') return email;
      if (k === 'duplicate') return isDup ? 'بله' : '';
      if (['selected', 'code', 'invited_at'].includes(k)) return '';
      return clean_(p[k]);
    });
    sheet.appendRow(row);
    sheet.getRange(sheet.getLastRow(), COL.selected).insertCheckboxes();

    if (CONFIG.SEND_CONFIRMATION && !isDup &&
        MailApp.getRemainingDailyQuota() > CONFIG.RESERVE_QUOTA) {
      try { sendConfirmation_(p, email); } catch (err) { console.error(err); }
    }
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return ContentService.createTextOutput('TEDxSUT registration endpoint is running.'); }

// ===================== منوی شیت =====================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('TEDxSUT')
    .addItem('۱. تنظیم لینک ثبت‌نام نهایی', 'setFinalLink')
    .addItem('۲. ساخت کد برای ردیف‌های تیک‌خورده', 'generateCodes')
    .addItem('۳. ارسال ایمیل دعوت برای ردیف‌های تیک‌خورده', 'sendInvites')
    .addSeparator()
    .addItem('سهمیه‌ی ایمیل باقی‌مانده‌ی امروز', 'showQuota')
    .addToUi();
}

function setFinalLink() {
  const ui = SpreadsheetApp.getUi();
  const cur = PropertiesService.getScriptProperties().getProperty('FINAL_LINK') || '';
  const r = ui.prompt('لینک ثبت‌نام نهایی (سینماتیکت)', 'لینک فعلی: ' + (cur || '—'), ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() === ui.Button.OK && r.getResponseText().trim()) {
    PropertiesService.getScriptProperties().setProperty('FINAL_LINK', r.getResponseText().trim());
    ui.alert('ذخیره شد.');
  }
}

/** برای هر ردیف تیک‌خورده که هنوز کد ندارد، یک کد یکتا می‌سازد. */
function generateCodes() {
  const sheet = sheet_();
  const data = rows_(sheet);
  const used = new Set(data.map(r => r[COL.code - 1]).filter(String));
  let n = 0;
  data.forEach((r, i) => {
    if (r[COL.selected - 1] === true && !r[COL.code - 1]) {
      let code;
      do { code = makeCode_(); } while (used.has(code));
      used.add(code);
      sheet.getRange(i + 2, COL.code).setValue(code);
      n++;
    }
  });
  SpreadsheetApp.getUi().alert(n + ' کد جدید ساخته شد.');
}

/** برای ردیف‌های تیک‌خورده‌ای که کد دارند و هنوز دعوت نشده‌اند، ایمیل دعوت می‌فرستد. */
function sendInvites() {
  const ui = SpreadsheetApp.getUi();
  const link = PropertiesService.getScriptProperties().getProperty('FINAL_LINK');
  if (!link) { ui.alert('اول از منو «تنظیم لینک ثبت‌نام نهایی» را بزنید.'); return; }

  const sheet = sheet_();
  const data = rows_(sheet);
  const todo = data.map((r, i) => ({ r, row: i + 2 }))
    .filter(x => x.r[COL.selected - 1] === true && x.r[COL.code - 1] && !x.r[COL.invited_at - 1]);
  if (!todo.length) { ui.alert('ردیفی برای ارسال نیست. (تیک بزنید و اول کد بسازید.)'); return; }

  const quota = MailApp.getRemainingDailyQuota();
  const ans = ui.alert('ارسال دعوت',
    todo.length + ' دعوت آماده‌ی ارسال است. سهمیه‌ی امروز: ' + quota + '\nادامه می‌دهید؟', ui.ButtonSet.YES_NO);
  if (ans !== ui.Button.YES) return;

  let sent = 0;
  for (const x of todo) {
    if (MailApp.getRemainingDailyQuota() < 1) break;
    const name = x.r[COL.first_name - 1];
    const email = x.r[COL.email - 1];
    const code = x.r[COL.code - 1];
    MailApp.sendEmail({
      to: email,
      name: CONFIG.SENDER_NAME,
      subject: CONFIG.EVENT_NAME + ' | دعوت به ثبت‌نام نهایی',
      htmlBody: inviteHtml_(name, code, link),
    });
    sheet.getRange(x.row, COL.invited_at).setValue(new Date());
    sent++;
  }
  ui.alert(sent + ' دعوت ارسال شد.' + (sent < todo.length ? '\nسهمیه‌ی امروز تمام شد؛ بقیه را فردا ارسال کنید.' : ''));
}

function showQuota() {
  SpreadsheetApp.getUi().alert('سهمیه‌ی ایمیل باقی‌مانده‌ی امروز: ' + MailApp.getRemainingDailyQuota());
}

// ===================== ایمیل‌ها =====================
function sendConfirmation_(p, email) {
  MailApp.sendEmail({
    to: email,
    name: CONFIG.SENDER_NAME,
    subject: CONFIG.EVENT_NAME + ' | پیش‌ثبت‌نام شما دریافت شد',
    htmlBody: wrap_(
      '<h2 style="margin:0 0 12px">' + esc_(p.first_name) + ' عزیز، سلام</h2>' +
      '<p>پیش‌ثبت‌نام شما در ' + CONFIG.EVENT_NAME + ' با موفقیت دریافت شد. ممنون که وقت گذاشتید.</p>' +
      '<p>تیم ما همه‌ی درخواست‌ها را با دقت بررسی می‌کند. اگر انتخاب شوید، لینک ثبت‌نام نهایی به همراه یک <b>کد اختصاصی و یک‌بارمصرف</b> به همین ایمیل ارسال می‌شود.</p>' +
      '<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">' +
      tr_('نام', esc_(p.first_name) + ' ' + esc_(p.last_name)) +
      tr_('موبایل', esc_(p.phone)) +
      tr_('نوع بلیت', esc_(p.ticket)) +
      '</table>' +
      '<p style="color:#777;font-size:13px">اگر این فرم را شما پر نکرده‌اید، این ایمیل را نادیده بگیرید.</p>'
    ),
  });
}

function inviteHtml_(name, code, link) {
  return wrap_(
    '<h2 style="margin:0 0 12px">' + esc_(name) + ' عزیز، تبریک! 🎉</h2>' +
    '<p>شما برای حضور در ' + CONFIG.EVENT_NAME + ' انتخاب شده‌اید. برای نهایی کردن ثبت‌نام و تهیه‌ی بلیت، از لینک زیر و کد اختصاصی خودتان استفاده کنید.</p>' +
    '<div style="text-align:center;margin:24px 0">' +
    '<div style="font-size:13px;color:#777">کد اختصاصی شما</div>' +
    '<div style="font-family:monospace;font-size:28px;font-weight:bold;letter-spacing:4px;direction:ltr;margin:6px 0 20px">' + esc_(code) + '</div>' +
    '<a href="' + esc_(link) + '" style="background:#e62b1e;color:#fff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold;display:inline-block">ثبت‌نام نهایی</a>' +
    '</div>' +
    '<p style="color:#777;font-size:13px">این کد فقط برای شما معتبر است و یک بار قابل استفاده است؛ لطفاً آن را با کسی به اشتراک نگذارید.</p>'
  );
}

function wrap_(inner) {
  return '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#f4f4f5;padding:24px">' +
    '<div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">' +
    '<div style="background:#0a0a0b;padding:20px 24px;direction:ltr;font:900 22px Arial;color:#fff">TED<span style="color:#e62b1e">x</span>SUT</div>' +
    '<div style="height:4px;background:linear-gradient(90deg,#e62b1e,#7b3fe4)"></div>' +
    '<div style="padding:24px;line-height:1.9;color:#111;font-size:15px">' + inner + '</div>' +
    '<div style="padding:16px 24px;background:#fafafa;color:#888;font-size:12px;text-align:center">' +
    '<a href="' + CONFIG.SITE_URL + '" style="color:#7b3fe4">' + CONFIG.SITE_URL.replace('https://', '') + '</a><br>' +
    '<span dir="ltr">This independent TEDx event is operated under license from TED.</span></div>' +
    '</div></div>';
}

// ===================== کمکی =====================
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Registrations');
  if (!sh) {
    sh = ss.insertSheet('Registrations');
    sh.appendRow(COLUMNS.map(c => c[1]));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#efe9fb');
    sh.setRightToLeft(true);
  }
  return sh;
}
function rows_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, COLUMNS.length).getValues() : [];
}
function emailExists_(sh, email) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return false;
  return sh.getRange(2, COL.email, n, 1).getValues().some(r => String(r[0]).toLowerCase() === email);
}
function makeCode_() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // بدون حروف مبهم مثل O/0 و I/1
  let s = '';
  for (let i = 0; i < 6; i++) s += A.charAt(Math.floor(Math.random() * A.length));
  return 'SUT-' + s;
}
function clean_(v) {
  let s = (v == null ? '' : String(v)).trim().slice(0, 2000);
  // جلوگیری از اجرای فرمول، و حفظ صفر اول شماره‌ها (متن بماند نه عدد)
  if (/^[=+\-@]/.test(s) || /^0\d+$/.test(s)) s = "'" + s;
  return s;
}
function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function tr_(k, v) {
  return '<tr><td style="padding:6px 0;color:#777;width:110px">' + k + '</td><td style="padding:6px 0">' + v + '</td></tr>';
}
function ok_() { return ContentService.createTextOutput('ok'); }
