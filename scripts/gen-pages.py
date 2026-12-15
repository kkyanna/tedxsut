# Generates the static HTML pages. Run from anywhere: python3 scripts/gen-pages.py .
import os, sys
os.chdir(sys.argv[1])
def head(title, title_en, desc, path, page):
    return f'''<!doctype html>
<html lang="fa" dir="rtl" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0a0a0b">
<link rel="canonical" href="https://tedxsut.com{path}">
<meta property="og:site_name" content="TEDxSUT">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://tedxsut.com{path}">
<meta property="og:type" content="website">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/Vazirmatn-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t;var q=new URLSearchParams(location.search).get("lang"),l=q||localStorage.getItem("lang");if(l==="en"){{document.documentElement.lang="en";document.documentElement.dir="ltr"}}}}catch(e){{}}</script>
</head>
<body data-page="{page}" data-title-en="{title_en}">
<a class="skip" href="#main">Skip</a>
<div id="progress" aria-hidden="true"></div>
<div id="site-header"></div>
'''
TAIL = '''<div id="site-footer"></div>
<script src="/assets/i18n.js"></script>
<script src="/assets/main.js"></script>
</body>
</html>
'''
P = {}
P["index.html"] = head("TEDxSUT | تدکس دانشگاه صنعتی شریف", "TEDxSUT | TEDx Sharif University of Technology",
  "TEDxSUT، رویداد مستقل TEDx در دانشگاه صنعتی شریف: ثبت‌نام، سخنرانان، بلیت‌ها و رویدادهای گذشته.", "/", "home") + '''
<main id="main">
<section class="hero">
  <div class="beam" aria-hidden="true"></div><div class="crack" aria-hidden="true"></div><div class="spot" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    <p class="kicker" data-i18n="hero.kicker">TEDx Sharif University of Technology</p>
    <h1 data-hero-title>TEDxSUT</h1>
    <h2 data-hero-sub>&nbsp;</h2>
    <div class="meta" data-hero-meta></div>
    <div class="cta">
      <a href="/register" class="btn" data-i18n="hero.cta">ثبت‌نام</a>
    </div>
  </div>
  <span class="scroll-hint" aria-hidden="true">↓</span>
</section>
<div class="marquee" aria-hidden="true"><div class="track"><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i><span>IDEAS WORTH SPREADING</span><i>✦</i><span>ایده‌هایی که ارزش گسترش دارند</span><i>✦</i><span><b>TEDx</b>SUT</span><i>✦</i></div></div>

<section id="how" class="alt"><div class="wrap">
  <div class="sec-head reveal">
    <span class="eyebrow" data-i18n="how.eyebrow">نحوه‌ی ثبت‌نام</span>
    <h2 class="sec-title" data-i18n="how.title">ثبت‌نام در دو مرحله</h2>
    <p class="sec-sub" data-i18n="how.sub">با توجه به ظرفیت محدود رویداد، ثبت‌نام در دو مرحله انجام می‌شود.</p>
  </div>
  <div class="steps">
    <div class="step reveal"><h3 data-i18n="how.s1t">تکمیل فرم</h3><p data-i18n="how.s1">فرم ثبت‌نام را تکمیل کنید و انگیزه‌ی خود را برای حضور در رویداد با ما در میان بگذارید.</p></div>
    <div class="step reveal"><h3 data-i18n="how.s2t">بررسی درخواست‌ها</h3><p data-i18n="how.s2">درخواست‌ها توسط تیم برگزاری TEDxSUT بررسی می‌شوند.</p></div>
    <div class="step reveal"><h3 data-i18n="how.s3t">ثبت‌نام نهایی</h3><p data-i18n="how.s3">دعوت‌نامه‌ی ثبت‌نام نهایی و تهیه‌ی بلیت برای افراد منتخب ارسال می‌شود.</p></div>
  </div>
</div></section>

<section id="about"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow" data-i18n="about.eyebrow">درباره‌ی ما</span><h2 class="sec-title" data-i18n="about.title">ایده‌هایی که ارزش گسترش دارند</h2></div>
  <div class="grid g2">
    <div class="card reveal"><h3 data-i18n="about.tedx.t">TEDx چیست؟</h3>
      <p data-i18n="about.tedx">TED سازمانی غیرانتفاعی است که با هدف گسترش ایده‌ها، معمولاً در قالب سخنرانی‌های کوتاه و اثرگذار، فعالیت می‌کند. TEDx برنامه‌ای برای رویدادهای محلی و مستقل است که با همین روح، مردم را دور هم جمع می‌کند تا تجربه‌ای شبیه TED داشته باشند.</p>
      <p style="margin-top:12px"><a class="purple" href="https://www.ted.com/about/programs-initiatives/tedx-program" target="_blank" rel="noopener" data-i18n="about.tedx.link">درباره‌ی برنامه‌ی TEDx</a></p></div>
    <div class="card reveal"><h3 data-i18n="about.sut.t">TEDxSUT</h3>
      <p data-i18n="about.sut">TEDxSUT رویدادی مستقل است که توسط دانشجویان و فارغ‌التحصیلان دانشگاه صنعتی شریف برگزار می‌شود و ایده‌ها و تجربه‌های الهام‌بخش را از جامعه‌ی دانشگاهی و فراتر از آن به صحنه می‌آورد.</p></div>
  </div>
</div></section>

<section class="alt"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow" data-i18n="spk.eyebrow">سخنرانان</span><h2 class="sec-title" data-i18n="spk.title">سخنرانان این دوره</h2></div>
  <div id="speakers"></div>
</div></section>

<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow" data-i18n="tix.eyebrow">بلیت‌ها</span><h2 class="sec-title" data-i18n="tix.title">هزینه‌ی حضور</h2>
  <p class="sec-sub" data-i18n="tix.sub">تکمیل فرم ثبت‌نام رایگان است و پرداخت تنها در مرحله‌ی ثبت‌نام نهایی انجام می‌شود.</p></div>
  <div class="tickets reveal" id="tickets"></div>
  <p style="margin-top:32px" class="reveal"><a href="/register" class="btn" data-i18n="tix.cta">رفتن به فرم ثبت‌نام</a></p>
</div></section>

<section class="alt" id="live-sec"><div class="wrap">
  <div class="live reveal">
    <div class="live-text">
      <span class="eyebrow"><i class="live-dot" aria-hidden="true"></i><span data-i18n="live.eyebrow">پخش آنلاین</span></span>
      <h2 class="sec-title" data-i18n="live.title">تماشای آنلاین رویداد</h2>
      <p class="sec-sub" data-i18n="live.sub">اگر امکان حضور در سالن را ندارید، می‌توانید TEDxSUT را به‌صورت آنلاین از طریق فیلیمو تماشا کنید.</p>
    </div>
    <a class="btn live-btn" id="filimo-btn" href="https://www.filimo.com" target="_blank" rel="noopener"><span id="filimo-label">مراجعه به صفحه فیلیمو تدکس شریف</span><span class="arr" aria-hidden="true">↗</span></a>
  </div>
</div></section>

<section class="alt" id="past-sec"><div class="wrap">
  <div class="sec-head reveal row-head"><div><span class="eyebrow" data-i18n="past.eyebrow">دوره‌های گذشته</span><h2 class="sec-title" data-i18n="past.title">دوره‌های پیشین TEDxSUT</h2></div>
  <a class="btn ghost btn-sm" href="/events" data-i18n="past.all">همه‌ی رویدادها</a></div>
  <div id="past"></div>
</div></section>

<section><div class="wrap">
  <div class="sec-head reveal row-head"><div><span class="eyebrow" data-i18n="faq.eyebrow">سؤالات متداول</span><h2 class="sec-title" data-i18n="faq.title">پرسش‌های پرتکرار</h2></div>
  <a class="btn ghost btn-sm" href="/faq" data-i18n="faq.all">همه‌ی سؤال‌ها</a></div>
  <div id="faq" class="faq"></div>
</div></section>
</main>
''' + TAIL

P["register.html"] = head("ثبت‌نام | TEDxSUT", "Register | TEDxSUT", "فرم ثبت‌نام رویداد تدکس دانشگاه صنعتی شریف (TEDxSUT).", "/register", "register") + '''
<main id="main"><section><div class="wrap">
  <div class="sec-head">
    <span class="eyebrow" data-i18n="reg.eyebrow">TEDxSUT</span>
    <h1 class="sec-title" data-i18n="reg.title">فرم ثبت‌نام</h1>
    <p class="sec-sub" data-i18n="reg.sub">تکمیل فرم حدود سه دقیقه زمان می‌برد. پاسخ به موارد اختیاری الزامی نیست، اما به شناخت بهتر شما کمک می‌کند.</p>
    <p class="deadline" data-deadline></p>
  </div>
  <div id="guide" class="guide">
    <span class="step-tag" data-i18n="guide.step">مرحله‌ی ۱ از ۳</span>
    <h2 data-i18n="guide.title">دستورالعمل ثبت‌نام</h2>
    <p data-i18n="guide.sub">لطفاً پیش از تکمیل فرم، نکات زیر را با دقت مطالعه کنید.</p>
    <ol id="guide-list"></ol>
    <label class="agree"><input type="checkbox" id="agree"> <span data-i18n="guide.agree">دستورالعمل ثبت‌نام را مطالعه کرده‌ام و با فرایند ثبت‌نام آشنا هستم.</span></label>
    <button type="button" class="btn" id="guide-next" disabled data-i18n="guide.next">ادامه و تکمیل فرم</button>
  </div>
  <div class="form-wrap hidden" id="form-step">
    <form id="reg-form" class="form" novalidate>
      <div class="toolbar-line"><span class="step-tag" data-i18n="guide.step2">مرحله‌ی ۲ از ۳</span> · <button type="button" class="edit-guide" id="show-guide" data-i18n="guide.again">مشاهده‌ی دوباره‌ی دستورالعمل</button></div>
      <input type="hidden" name="accepted_guidelines" id="accepted_guidelines" value="">
      <div id="reg-closed" class="notice hidden"><span data-i18n="reg.closed">ثبت‌نام هنوز آغاز نشده است. زمان شروع از طریق</span> <a class="purple" href="/links" data-i18n="reg.closed.link">صفحات رسمی TEDxSUT</a> <span data-i18n="reg.closed2">اطلاع‌رسانی می‌شود.</span></div>
      <fieldset>
        <legend data-i18n="reg.contact">اطلاعات تماس</legend>
        <div class="row2">
          <div><label for="first_name" data-i18n="reg.first">نام</label><input id="first_name" name="first_name" required maxlength="60" autocomplete="given-name"></div>
          <div><label for="last_name" data-i18n="reg.last">نام خانوادگی</label><input id="last_name" name="last_name" required maxlength="60" autocomplete="family-name"></div>
        </div>
        <div class="row2">
          <div><label for="phone" data-i18n="reg.phone">شماره موبایل</label><input id="phone" name="phone" type="tel" dir="ltr" required inputmode="tel" placeholder="09xxxxxxxxx" autocomplete="tel"></div>
          <div><label for="email"><span data-i18n="reg.email">ایمیل</span> <small data-i18n="reg.email.hint">(نتیجه به این نشانی اطلاع داده می‌شود)</small></label><input id="email" name="email" type="email" dir="ltr" required maxlength="120" autocomplete="email"></div>
        </div>
        <div><label for="birth_year"><span data-i18n="reg.birth">سال تولد</span> <small data-i18n="reg.opt">(اختیاری)</small></label><input id="birth_year" name="birth_year" inputmode="numeric" maxlength="4" placeholder="مثلا ۱۳۸۰" data-i18n-ph="ph.birth"></div>
      </fieldset>
      <fieldset>
        <legend data-i18n="reg.ticket">نوع بلیت</legend>
        <div class="choice" id="ticket-choice" role="radiogroup"></div>
        <div id="student-fields" class="row2 hidden">
          <div><label for="major" data-i18n="reg.major">رشته</label><input id="major" name="major" maxlength="100"></div>
          <div><label for="university" data-i18n="reg.uni">محل تحصیل</label><input id="university" name="university" maxlength="100" placeholder="مثلا دانشگاه صنعتی شریف" data-i18n-ph="ph.uni"></div>
        </div>
        <p class="hint" data-i18n="reg.student.hint">ممکن است ارائه‌ی کارت دانشجویی معتبر هنگام ورود درخواست شود.</p>
      </fieldset>
      <fieldset>
        <legend data-i18n="reg.you">درباره‌ی شما</legend>
        <div><label for="motivation" data-i18n="reg.why">انگیزه‌ی شما برای حضور در TEDxSUT چیست؟</label><textarea id="motivation" name="motivation" required minlength="20" maxlength="1500"></textarea></div>
        <div><label for="about"><span data-i18n="reg.aboutYou">معرفی کوتاه</span> <small data-i18n="reg.aboutYou.hint">(اختیاری · حوزه‌ی فعالیت، علاقه‌مندی‌ها و…)</small></label><textarea id="about" name="about" maxlength="1500"></textarea></div>
        <div class="row2">
          <div><label for="linkedin"><span data-i18n="reg.linkedin">لینکدین</span> <small data-i18n="reg.opt">(اختیاری)</small></label><input id="linkedin" name="linkedin" dir="ltr" maxlength="200" placeholder="linkedin.com/in/…"></div>
          <div><label for="instagram"><span data-i18n="reg.instagram">اینستاگرام</span> <small data-i18n="reg.opt">(اختیاری)</small></label><input id="instagram" name="instagram" dir="ltr" maxlength="100" placeholder="@username"></div>
        </div>
        <div><label for="referral"><span data-i18n="reg.ref">نحوه‌ی آشنایی با TEDxSUT</span> <small data-i18n="reg.opt">(اختیاری)</small></label><select id="referral" name="referral"></select></div>
      </fieldset>
      <div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
      <div id="reg-msg" role="alert"></div>
      <div><button type="submit" class="btn" disabled>…</button></div>
    </form>
  </div>
  <div id="review-step" class="review hidden" tabindex="-1">
    <span class="step-tag" data-i18n="guide.step3">مرحله‌ی ۳ از ۳</span>
    <h2 data-i18n="rev.title">مرور و تأیید اطلاعات</h2>
    <p class="review-sub" data-i18n="rev.sub">لطفاً اطلاعات واردشده را بررسی کنید. اگر موردی نیاز به اصلاح دارد، «ویرایش اطلاعات» را بزنید.</p>
    <dl id="rev-list" class="rev-list"></dl>
    <div class="price-box" id="rev-price"></div>
    <div id="rev-msg" role="alert"></div>
    <div class="rev-actions">
      <button type="button" class="btn" id="rev-submit" data-i18n="rev.submit">تأیید و ارسال</button>
      <button type="button" class="btn ghost" id="rev-edit" data-i18n="rev.edit">ویرایش اطلاعات</button>
    </div>
  </div>
</div></section></main>
''' + TAIL

P["events.html"] = head("رویدادهای گذشته | TEDxSUT", "Past events | TEDxSUT", "آرشیو دوره‌های گذشته‌ی تدکس دانشگاه صنعتی شریف: سخنرانان، ویدئوها و تصاویر.", "/events", "events") + '''
<main id="main"><section><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-i18n="ev.eyebrow">آرشیو</span><h1 class="sec-title" data-i18n="ev.title">رویدادهای گذشته</h1>
  <p class="sec-sub" data-i18n="ev.sub">سخنرانی‌ها، سخنرانان و لحظه‌هایی از دوره‌های قبلی TEDxSUT.</p></div>
  <div id="events"></div>
</div></section></main>
''' + TAIL

P["event.html"] = head("TEDxSUT", "TEDxSUT", "سخنرانان، ویدئوها و تصاویر یکی از دوره‌های TEDxSUT.", "/events", "event") + '''
<main id="main"><div id="event"><section class="hero hero-sm"><div class="beam" aria-hidden="true"></div></section></div></main>
''' + TAIL

P["sponsors.html"] = head("حامیان | TEDxSUT", "Partners | TEDxSUT", "حامیان رویداد تدکس دانشگاه صنعتی شریف.", "/sponsors", "sponsors") + '''
<main id="main"><section><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-i18n="sp.eyebrow">با سپاس</span><h1 class="sec-title" data-i18n="sp.title">حامیان TEDxSUT</h1>
  <p class="sec-sub" data-i18n="sp.sub">برگزاری این رویداد بدون همراهی حامیانمان ممکن نبود.</p></div>
  <div id="sponsors"></div>
  <div class="notice" style="margin-top:40px"><span data-i18n="sp.contact">برای حمایت از TEDxSUT با ما در ارتباط باشید:</span> <a class="purple ltr" data-email></a></div>
</div></section></main>
''' + TAIL

P["team.html"] = head("تیم | TEDxSUT", "Team | TEDxSUT", "تیم برگزارکننده‌ی تدکس دانشگاه صنعتی شریف.", "/team", "team") + '''
<main id="main"><section><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-i18n="team.eyebrow">پشت صحنه</span><h1 class="sec-title" data-i18n="team.title">تیم TEDxSUT</h1></div>
  <div id="team"></div>
</div></section></main>
''' + TAIL

P["faq.html"] = head("سؤالات متداول | TEDxSUT", "FAQ | TEDxSUT", "پاسخ پرسش‌های پرتکرار درباره‌ی ثبت‌نام و رویداد TEDxSUT.", "/faq", "faq") + '''
<main id="main"><section><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-i18n="faq.eyebrow">سؤالات متداول</span><h1 class="sec-title" data-i18n="faq.title">پرسش‌های پرتکرار</h1>
  <p class="sec-sub"><span data-i18n="faqp.sub">پاسخ پرسش خود را نیافتید؟ از طریق تلگرام یا ایمیل با ما در ارتباط باشید.</span> <a class="purple" href="/links">→</a></p></div>
  <div id="faq" class="faq"></div>
</div></section></main>
''' + TAIL

P["links.html"] = head("ما را دنبال کنید | TEDxSUT", "Follow us | TEDxSUT", "همه‌ی لینک‌های TEDxSUT در یک صفحه.", "/links", "links") + '''
<main id="main" class="links">
  <div class="logo"><b>TEDx</b>SUT</div>
  <p style="color:var(--muted)" data-i18n="links.sub">تدکس دانشگاه صنعتی شریف</p>
  <h2 data-i18n="links.event">رویداد امسال</h2>
  <a class="link-btn primary" href="/register"><span data-i18n="links.register">ثبت‌نام</span><span class="arr" aria-hidden="true"></span></a>
  <a class="link-btn" href="/"><span data-i18n="links.site">سایت TEDxSUT</span><span class="arr" aria-hidden="true"></span></a>
  <h2 data-i18n="links.social">شبکه‌های اجتماعی و تماس</h2>
  <div id="social-list"></div>
  <p class="hint" style="text-align:start;margin-top:4px" data-i18n="links.dm">برای ارتباط با ما می‌توانید در دایرکت اینستاگرام یا تلگرام پیام دهید یا ایمیل بزنید.</p>
  <h2 data-i18n="links.more">بیشتر</h2>
  <a class="link-btn" href="/events"><span data-i18n="links.events">رویدادهای گذشته</span><span class="arr" aria-hidden="true"></span></a>
  <a class="link-btn" href="/sponsors"><span data-i18n="links.sponsors">حامیان</span><span class="arr" aria-hidden="true"></span></a>
</main>
''' + TAIL

P["404.html"] = head("صفحه پیدا نشد | TEDxSUT", "Not found | TEDxSUT", "صفحه پیدا نشد.", "/404", "404") + '''
<main id="main"><section class="hero" style="min-height:70svh"><div class="beam" aria-hidden="true"></div><div class="wrap hero-inner"><h1>404</h1><h2 data-i18n="nf.title">این صفحه پیدا نشد.</h2><div class="cta" style="margin-top:28px"><a href="/" class="btn" data-i18n="nf.home">بازگشت به خانه</a></div></div></section></main>
''' + TAIL

for n, c in P.items():
    open(n, "w", encoding="utf-8").write(c)
urls = ["/", "/register", "/events", "/sponsors", "/faq", "/links"]
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>https://tedxsut.com{u}</loc></url>\n" for u in urls) + "</urlset>\n")
print("ok")
