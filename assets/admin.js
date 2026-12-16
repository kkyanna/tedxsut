/* TEDxSUT admin panel — vanilla JS, no build step. */
(function () {
  "use strict";
  const app = document.getElementById("app");

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else if (k in el && typeof v !== "string") el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const toast = (msg, kind = "") => {
    const t = h("div", { class: kind }, msg);
    document.getElementById("toast").append(t);
    setTimeout(() => t.remove(), kind === "err" ? 6000 : 3000);
  };

  async function api(path, opts = {}) {
    const r = await fetch(path, { credentials: "same-origin", ...opts, headers: { ...(opts.body && !(opts.body instanceof Blob) ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== "/api/admin/login") { showLogin(); throw new Error("ورود لازم است"); }
    if (!r.ok) throw new Error(j.error || "خطا " + r.status);
    return j;
  }

  /* ---------- state ---------- */
  let S = null, updatedAt = null, dirty = false, cfg = {}, tab = "settings", evSel = null;
  const markDirty = () => { dirty = true; document.querySelector(".savebar")?.classList.add("show"); };
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- boot ---------- */
  async function boot() {
    const s = await api("/api/admin/login");
    cfg = s.config;
    if (!s.admin) return showLogin();
    await loadContent();
    render();
  }

  async function loadContent() {
    const r = await api("/api/admin/content");
    S = r.data; updatedAt = r.updatedAt; dirty = false;
    S.events.forEach((e) => ["speakers", "gallery", "sponsors", "team"].forEach((k) => (e[k] = e[k] || [])));
    S.settings.filimo = S.settings.filimo || { url: "", registration: false };
  }

  function showLogin() {
    const pw = h("input", { type: "password", placeholder: "رمز عبور", autocomplete: "current-password", required: true });
    const err = h("div", { class: "msg err" });
    const form = h("form", { class: "login", onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      try { await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pw.value }) }); await boot(); }
      catch (x) { err.textContent = x.message; }
    } },
      h("div", { class: "logo" }, h("b", {}, "TEDx"), "SUT"),
      h("p", { class: "muted", style: "text-align:center" }, "پنل مدیریت"),
      !cfg.password ? h("div", { class: "notice" }, "متغیر ADMIN_PASSWORD در Vercel تنظیم نشده است.") : null,
      pw, err, h("button", { class: "btn", type: "submit" }, "ورود"));
    app.replaceChildren(h("div", { class: "center" }, form));
    pw.focus();
  }

  /* ---------- field builders ---------- */
  function field(obj, key, label, type = "text", opt = {}) {
    const isEn = /En$/.test(key) || opt.en;
    const set = (v) => { obj[key] = v; markDirty(); opt.onChange && opt.onChange(v); };
    let input;
    if (type === "textarea") input = h("textarea", { class: isEn ? "en" : "", oninput: (e) => set(e.target.value) }, obj[key] || "");
    else if (type === "bool") {
      input = h("input", { type: "checkbox", checked: !!obj[key], onchange: (e) => set(e.target.checked) });
      return h("div", { class: "f check" + (opt.wide ? " wide" : "") }, h("label", {}, input, label));
    } else if (type === "select") {
      input = h("select", { onchange: (e) => set(e.target.value) }, opt.options.map(([v, t]) => h("option", { value: v, selected: obj[key] === v }, t)));
    } else if (type === "image") return h("div", { class: "f" + (opt.wide ? " wide" : "") }, h("label", {}, label), imageInput(obj, key));
    else input = h("input", { type: type === "number" ? "number" : "text", value: obj[key] ?? "", class: isEn || type === "url" ? "en" : "", placeholder: opt.ph || (type === "url" ? "https://" : ""), readOnly: !!opt.readonly, oninput: (e) => set(type === "number" ? Number(e.target.value) : e.target.value) });
    return h("div", { class: "f" + (opt.wide || type === "textarea" ? " wide" : "") }, h("label", {}, label), input, opt.help ? h("div", { class: "help" }, opt.help) : null);
  }

  /** textarea ⇄ array of lines */
  function linesField(obj, key, label) {
    const ta = h("textarea", { class: /En$/.test(key) ? "en" : "", style: "min-height:180px", oninput: (e) => { obj[key] = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); markDirty(); } }, (obj[key] || []).join("\n"));
    return h("div", { class: "f wide" }, h("label", {}, label), ta);
  }

  function imageInput(obj, key) {
    const img = h("img", { src: obj[key] || "", alt: "" });
    const url = h("input", { type: "text", value: obj[key] || "", placeholder: "https://… یا آپلود کنید", oninput: (e) => { obj[key] = e.target.value; img.src = e.target.value; markDirty(); } });
    const file = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      btn.disabled = true; btn.textContent = "…";
      try { const u = await upload(f); obj[key] = u; url.value = u; img.src = u; markDirty(); toast("آپلود شد", "ok"); }
      catch (x) { toast(x.message, "err"); }
      btn.disabled = false; btn.textContent = "آپلود";
    } });
    const btn = h("button", { type: "button", class: "btn sec xs", onclick: () => file.click() }, "آپلود");
    return h("div", { class: "img-field" }, img, url, btn, file);
  }

  /** shrink big photos in the browser before upload (keeps uploads fast and under the 4MB limit) */
  async function compress(file) {
    if (file.type === "image/svg+xml" || file.type === "image/gif") return file;
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return file;
    const max = 1800, scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 500_000) return file;
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const type = file.type === "image/png" ? "image/png" : "image/webp";
    const blob = await new Promise((r) => c.toBlob(r, type, 0.85));
    return blob && blob.size < file.size ? blob : file;
  }

  async function upload(f) {
    const b = await compress(f);
    const r = await fetch("/api/admin/upload?name=" + encodeURIComponent(f.name), { method: "POST", body: b, headers: { "Content-Type": b.type || f.type }, credentials: "same-origin" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "آپلود ناموفق بود");
    return j.url;
  }

  /** editable list of objects with reorder/delete */
  function listEditor(arr, { title, thumb, fields, blank, addLabel }) {
    const wrap = h("div", { class: "list" });
    const draw = (openIdx) => {
      wrap.replaceChildren(
        ...arr.map((item, i) => {
          const move = (d) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; markDirty(); draw(j); };
          const d = h("details", { class: "item", open: i === openIdx },
            h("summary", {},
              thumb ? h("img", { class: "thumb", src: item[thumb] || "", alt: "" }) : null,
              h("span", { class: "t" }, title(item) || "(بدون عنوان)"),
              h("span", { class: "acts" },
                h("button", { type: "button", title: "بالا", onclick: (e) => { e.preventDefault(); move(-1); } }, "↑"),
                h("button", { type: "button", title: "پایین", onclick: (e) => { e.preventDefault(); move(1); } }, "↓"),
                h("button", { type: "button", title: "حذف", onclick: (e) => { e.preventDefault(); if (confirm("حذف شود؟")) { arr.splice(i, 1); markDirty(); draw(); } } }, "✕"))),
            h("div", { class: "body" }, h("div", { class: "fields" }, fields(item))));
          return d;
        }),
        h("div", {}, h("button", { type: "button", class: "btn sec xs", onclick: () => { arr.push(structuredClone(blank)); markDirty(); draw(arr.length - 1); } }, "+ " + addLabel))
      );
    };
    draw();
    return wrap;
  }

  /* ---------- layout ---------- */
  function render() {
    const pill = (ok, label) => h("span", { class: "pill " + (ok ? "ok" : "no"), title: ok ? "تنظیم شده" : "تنظیم نشده" }, (ok ? "✓ " : "✕ ") + label);
    const tabs = [["settings", "تنظیمات"], ["events", "رویدادها"], ["faq", "سؤالات متداول"], ["regs", "ثبت‌نام‌ها"]];
    const panel = h("div", { class: "panel" });
    app.replaceChildren(
      h("header", { class: "topbar" }, h("div", { class: "wrap" },
        h("a", { class: "logo", href: "/", target: "_blank" }, h("b", {}, "TEDx"), "SUT"),
        h("span", { class: "muted" }, "پنل مدیریت"),
        h("span", { class: "grow" }),
        h("span", { class: "status" }, pill(cfg.db, "دیتابیس"), pill(cfg.blob, "آپلود عکس"), pill(cfg.mail, "ایمیل")),
        h("a", { class: "btn sec xs", href: "/", target: "_blank" }, "مشاهده‌ی سایت"),
        h("button", { class: "btn sec xs", onclick: async () => { if (dirty && !confirm("تغییرات ذخیره نشده از بین می‌رود. خارج می‌شوید؟")) return; await api("/api/admin/login", { method: "DELETE" }); dirty = false; showLogin(); } }, "خروج"))),
      h("main", { class: "wrap" },
        h("nav", { class: "tabs" }, tabs.map(([k, t]) => h("button", { class: tab === k ? "on" : "", onclick: () => { tab = k; render(); } }, t))),
        panel),
      h("div", { class: "savebar" + (dirty ? " show" : "") },
        h("span", {}, "تغییرات ذخیره نشده"),
        h("button", { class: "btn sec xs", onclick: async () => { if (confirm("همه‌ی تغییرات ذخیره‌نشده دور ریخته شود؟")) { await loadContent(); render(); } } }, "لغو"),
        h("button", { class: "btn xs", onclick: save }, "ذخیره"))
    );
    ({ settings: renderSettings, events: renderEvents, faq: renderFaq, regs: renderRegs })[tab](panel);
  }

  async function save() {
    try {
      const r = await api("/api/admin/content", { method: "PUT", body: JSON.stringify({ data: S, updatedAt }) });
      updatedAt = r.updatedAt; dirty = false;
      document.querySelector(".savebar")?.classList.remove("show");
      toast("ذخیره شد. تغییرات حداکثر تا یک دقیقه روی سایت دیده می‌شود.", "ok");
    } catch (x) { toast(x.message, "err"); }
  }

  /* ---------- settings ---------- */
  function renderSettings(p) {
    const st = S.settings, R = st.registration;
    p.append(
      h("div", { class: "box" }, h("h3", {}, "رویداد امسال"),
        h("div", { class: "fields" },
          field(st, "currentEventId", "رویدادی که در صفحه‌ی اصلی نمایش داده شود", "select", { options: S.events.map((e) => [e.id, e.title]) }),
          field(st, "capacity", "ظرفیت کل", "number"))),
      h("div", { class: "box" }, h("h3", {}, "ثبت‌نام"),
        h("div", { class: "fields" },
          field(R, "open", "ثبت‌نام باز است", "bool"),
          field(R, "deadline", "مهلت (فارسی)", "text", { ph: "مثلا تا ۲۰ آذر" }),
          field(R, "deadlineEn", "Deadline (English)"),
          field(R, "finalLink", "لینک ثبت‌نام نهایی (سینماتیکت) — فقط در ایمیل دعوت استفاده می‌شود", "url", { wide: true })),
        h("h3", { style: "margin-top:18px" }, "دستورالعمل ثبت‌نام"),
        h("p", { class: "help", style: "margin:-8px 0 12px" }, "پیش از فرم نمایش داده می‌شود و متقاضی باید تأیید کند که آن را خوانده است. هر خط یک بند."),
        h("div", { class: "fields" }, linesField(R, "guidelines", "فارسی"), linesField(R, "guidelinesEn", "English")),
        h("h3", { style: "margin-top:18px" }, "بلیت‌ها"),
        listEditor(R.tickets, {
          title: (t) => `${t.label || ""} — ${t.price || "بدون قیمت"}`, addLabel: "بلیت جدید", blank: { id: "", label: "", labelEn: "", price: "", priceEn: "" },
          fields: (t) => [field(t, "id", "شناسه (انگلیسی)", "text", { en: true, help: "برای بلیت دانشجویی حتماً student باشد تا فیلدهای رشته/دانشگاه نمایش داده شوند." }),
            field(t, "label", "عنوان"), field(t, "labelEn", "Label (English)"), field(t, "price", "قیمت (فارسی)", "text", { ph: "۴۵۰ هزار تومان" }), field(t, "priceEn", "Price (English)", "text", { ph: "450,000 Toman" })],
        })),
      h("div", { class: "box" }, h("h3", {}, "پخش آنلاین (فیلیمو)"),
        h("p", { class: "help", style: "margin:-8px 0 12px" }, "دکمه‌ی فیلیمو در صفحه‌ی اصلی. تا وقتی ثبت‌نام آنلاین باز نشده عنوانش «مراجعه به صفحه فیلیمو تدکس شریف» است؛ با روشن کردن گزینه‌ی زیر عنوان به «ثبت‌نام تماشای آنلاین از طریق فیلیمو» تغییر می‌کند. لینک همان می‌ماند."),
        h("div", { class: "fields" },
          field(st.filimo, "url", "لینک صفحه‌ی TEDxSUT در فیلیمو", "url", { wide: true, help: "اگر خالی باشد، دکمه به صفحه‌ی اصلی فیلیمو می‌رود." }),
          field(st.filimo, "registration", "ثبت‌نام حضوری تمام شده — عنوان دکمه «ثبت‌نام تماشای آنلاین از طریق فیلیمو» شود", "bool", { wide: true }),
          field(st.filimo, "hidden", "بخش فیلیمو در صفحه‌ی اصلی نمایش داده نشود", "bool", { wide: true }))),
      h("div", { class: "box" }, h("h3", {}, "راه‌های ارتباطی"),
        h("div", { class: "fields" }, field(st.contact, "email", "ایمیل", "url", { ph: "" }), field(st.contact, "telegram", "آیدی تلگرام پشتیبانی (اختیاری — خالی بماند تا نمایش داده نشود)", "text", { en: true })),
        h("h3", { style: "margin-top:18px" }, "شبکه‌های اجتماعی"),
        listEditor(st.social, {
          title: (s) => s.label, addLabel: "شبکه‌ی جدید", blank: { label: "", labelEn: "", handle: "", url: "" },
          fields: (s) => [field(s, "label", "عنوان"), field(s, "labelEn", "Label (English)"), field(s, "handle", "آیدی", "text", { en: true }), field(s, "url", "لینک", "url")],
        }))
    );
  }

  /* ---------- events ---------- */
  function renderEvents(p) {
    if (!evSel || !S.events.find((e) => e.id === evSel)) evSel = S.settings.currentEventId;
    const ev = S.events.find((e) => e.id === evSel);
    const list = h("div", { class: "ev-list" },
      S.events.map((e) => h("button", { class: e.id === evSel ? "on" : "", onclick: () => { evSel = e.id; render(); } },
        h("span", {}, e.title || e.id),
        e.id === S.settings.currentEventId ? h("span", { class: "tag cur" }, "امسال") : !e.published ? h("span", { class: "tag draft" }, "پیش‌نویس") : null)),
      h("button", { class: "btn sec xs", onclick: addEvent }, "+ رویداد جدید"));
    p.append(h("div", { class: "ev-layout" }, list, ev ? eventEditor(ev) : h("div")));
  }

  function addEvent() {
    const id = (prompt("شناسه‌ی رویداد (انگلیسی، مثلا 2027 یا women-2026). در آدرس صفحه استفاده می‌شود:") || "").trim().toLowerCase();
    if (!id) return;
    if (!/^[a-z0-9-]{1,40}$/.test(id)) return toast("فقط حروف کوچک انگلیسی، عدد و -", "err");
    if (S.events.some((e) => e.id === id)) return toast("این شناسه وجود دارد", "err");
    S.events.unshift({ id, published: false, title: "TEDxSUT " + id, yearFa: "", themeEn: "", themeFa: "", date: "", time: "", venue: "دانشگاه صنعتی شریف", mapUrl: "", intro: "", cover: "", speakers: [], gallery: [], sponsors: [], team: [] });
    evSel = id; markDirty(); render();
  }

  function eventEditor(e) {
    const isCur = e.id === S.settings.currentEventId;
    const gal = h("div", { class: "gal" });
    const drawGal = () => gal.replaceChildren(...e.gallery.map((src, i) => h("div", {}, h("img", { src, alt: "" }), h("button", { type: "button", title: "حذف", onclick: () => { e.gallery.splice(i, 1); markDirty(); drawGal(); } }, "✕"))));
    drawGal();
    const multi = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange: async (ev) => {
      const files = [...ev.target.files];
      for (const [i, f] of files.entries()) {
        toast(`آپلود ${i + 1} از ${files.length}…`);
        try { e.gallery.push(await upload(f)); markDirty(); drawGal(); } catch (x) { toast(x.message, "err"); }
      }
      multi.value = "";
    } });

    return h("div", {},
      h("div", { class: "box" },
        h("div", { class: "toolbar", style: "justify-content:space-between" },
          h("h3", { style: "margin:0" }, e.title),
          h("span", { class: "toolbar", style: "margin:0" },
            h("a", { class: "btn sec xs", href: "/events/" + e.id, target: "_blank" }, "مشاهده"),
            !isCur ? h("button", { class: "btn danger xs", onclick: () => { if (confirm(`رویداد «${e.title}» با همه‌ی محتوایش حذف شود؟`)) { S.events = S.events.filter((x) => x !== e); evSel = null; markDirty(); render(); } } }, "حذف رویداد") : null)),
        h("div", { class: "fields" },
          field(e, "id", "شناسه (در آدرس صفحه)", "text", { en: true, readonly: true }),
          field(e, "published", isCur ? "نمایش در سایت (رویداد امسال همیشه نمایش داده می‌شود)" : "نمایش در سایت", "bool"),
          field(e, "title", "عنوان", "text", { en: true, onChange: () => {} }),
          field(e, "yearFa", "سال شمسی", "text", { ph: "۱۴۰۵" }),
          field(e, "themeEn", "تم (انگلیسی)", "text", { en: true }),
          field(e, "themeFa", "تم (فارسی)"),
          field(e, "date", "تاریخ (فارسی)", "text", { ph: "پنجشنبه ۴ دی ۱۴۰۵" }),
          field(e, "dateEn", "Date (English)", "text", { ph: "Thursday, Dec 25, 2026" }),
          field(e, "time", "ساعت (فارسی)", "text", { ph: "۸ تا ۱۶" }),
          field(e, "timeEn", "Time (English)", "text", { ph: "8:00–16:00" }),
          field(e, "venue", "مکان (فارسی)"),
          field(e, "venueEn", "Venue (English)"),
          field(e, "mapUrl", "لینک نقشه", "url"),
          field(e, "cover", "عکس کاور (برای کارت رویداد در آرشیو، ۱۶:۹)", "image"),
          field(e, "intro", "معرفی کوتاه (فارسی)", "textarea"),
          field(e, "introEn", "Intro (English)", "textarea"))),
      h("div", { class: "box" }, h("h3", {}, "سخنرانان"),
        listEditor(e.speakers, {
          title: (s) => [s.name, s.title].filter(Boolean).join(" — "), thumb: "photo", addLabel: "سخنران جدید",
          blank: { name: "", nameEn: "", title: "", titleEn: "", photo: "", bio: "", bioEn: "", instagram: "", linkedin: "", youtube: "", aparat: "" },
          fields: (s) => [field(s, "name", "نام"), field(s, "nameEn", "Name (English)"), field(s, "title", "عنوان سخنرانی / حوزه"), field(s, "host", "مجری / میزبان رویداد است (در تعداد سخنرانان شمرده نمی‌شود)", "bool", { wide: true }), field(s, "titleEn", "Talk title (English)"),
            field(s, "photo", "عکس (عمودی ۴:۵)", "image", { wide: true }), field(s, "cutout", "عکس بدون پس‌زمینه (PNG/WebP شفاف — اختیاری؛ اگر باشد به سبک پوستر نمایش داده می‌شود)", "image", { wide: true }), field(s, "bio", "معرفی کوتاه (با بردن موس روی عکس نمایش داده می‌شود)", "textarea"), field(s, "bioEn", "Short bio (English)", "textarea"), field(s, "instagram", "اینستاگرام (کلیک روی کارت سخنران به این صفحه می‌رود)", "url"), field(s, "linkedin", "لینکدین (اگر اینستاگرام نباشد، کلیک روی کارت به لینکدین می‌رود)", "url"), field(s, "youtube", "لینک سخنرانی در یوتیوب (دکمه‌ی «تماشای سخنرانی در یوتیوب»)", "url"), field(s, "aparat", "لینک آپارات (اختیاری)", "url")],
        })),
      h("div", { class: "box" }, h("h3", {}, "گالری"), gal,
        h("div", { style: "margin-top:12px" }, h("button", { type: "button", class: "btn sec xs", onclick: () => multi.click() }, "+ افزودن عکس‌ها"), multi)),
      h("div", { class: "box" }, h("h3", {}, "حامیان"),
        h("p", { class: "help", style: "margin:-8px 0 12px" }, "طبق قوانین TED، لوگوی حامیان فقط در صفحه‌ی «حامیان» و صفحه‌ی همین رویداد نمایش داده می‌شود، نه صفحه‌ی اصلی."),
        listEditor(e.sponsors, {
          title: (s) => s.name, thumb: "logo", addLabel: "حامی جدید", blank: { name: "", nameEn: "", logo: "", slide: "", url: "", tier: "" },
          fields: (s) => [field(s, "name", "نام"), field(s, "nameEn", "Name (English)"),
            field(s, "tier", "سطح حمایت", "select", { options: [["", "—"], ["special", "حامی ویژه"], ["partner", "حامی همراه"]] }),
            field(s, "url", "لینک سایت", "url"),
            field(s, "logo", "لوگو (PNG/SVG با پس‌زمینه‌ی شفاف)", "image", { wide: true }),
            field(s, "slide", "پست اسلایدر (اختیاری، ۴:۵ — اگر پر باشد به‌جای لوگو در اسلایدر نمایش داده می‌شود)", "image", { wide: true })],
        })),
      h("div", { class: "box" }, h("h3", {}, "تیم برگزاری"),
        listEditor(e.team, {
          title: (s) => [s.name, s.role].filter(Boolean).join(" — "), thumb: "photo", addLabel: "عضو جدید", blank: { name: "", nameEn: "", role: "", roleEn: "", photo: "" },
          fields: (s) => [field(s, "name", "نام"), field(s, "nameEn", "Name (English)"), field(s, "role", "نقش"), field(s, "roleEn", "Role (English)"), field(s, "photo", "عکس", "image", { wide: true })],
        }))
    );
  }

  /* ---------- FAQ ---------- */
  function renderFaq(p) {
    p.append(h("div", { class: "box" }, h("h3", {}, "سؤالات متداول"),
      h("p", { class: "help", style: "margin:-8px 0 12px" }, "پنج سؤال اول در صفحه‌ی اصلی نمایش داده می‌شوند؛ همه در صفحه‌ی «سؤالات متداول»."),
      listEditor(S.faq, {
        title: (f) => f.q, addLabel: "سؤال جدید", blank: { q: "", qEn: "", a: "", aEn: "" },
        fields: (f) => [field(f, "q", "سؤال", "text", { wide: true }), field(f, "qEn", "Question (English)", "text", { wide: true }), field(f, "a", "پاسخ", "textarea"), field(f, "aEn", "Answer (English)", "textarea")],
      })));
  }

  /* ---------- registrations ---------- */
  let regs = null, regEvent = null, regQ = "", regFilter = "all", openRow = null;

  async function renderRegs(p) {
    regEvent = regEvent || S.settings.currentEventId;
    if (!cfg.db) { p.append(h("div", { class: "notice" }, "دیتابیس وصل نیست.")); return; }
    p.append(h("div", { class: "muted" }, "در حال بارگذاری…"));
    try { regs = await api("/api/admin/registrations?event=" + encodeURIComponent(regEvent)); }
    catch (x) { p.replaceChildren(h("div", { class: "msg err" }, x.message)); return; }
    drawRegs(p);
  }

  function drawRegs(p) {
    const rows = regs.rows;
    const n = (f) => rows.filter(f).length;
    const q = regQ.trim().toLowerCase();
    const shown = rows.filter((r) =>
      (regFilter === "all" || (regFilter === "sel" && r.selected) || (regFilter === "unsel" && !r.selected) || (regFilter === "dup" && r.duplicate) || (regFilter === "inv" && r.invited_at) || (regFilter === "student" && /دانشجو/.test(r.ticket))) &&
      (!q || [r.first_name, r.last_name, r.email, r.phone, r.university, r.code].join(" ").toLowerCase().includes(q)));

    const toggle = async (r, val) => {
      try { await api("/api/admin/registrations", { method: "PATCH", body: JSON.stringify({ ids: [r.id], selected: val }) }); r.selected = val; drawRegs(p); }
      catch (x) { toast(x.message, "err"); }
    };
    const fmt = (d) => (d ? new Date(d).toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short" }) : "");
    const LABELS = { birth_year: "سال تولد", major: "رشته", university: "محل تحصیل", motivation: "انگیزه", about: "درباره", linkedin: "لینکدین", instagram: "اینستاگرام", resume: "رزومه", referral: "نحوه‌ی آشنایی", lang: "زبان فرم", accepted_guidelines: "تأیید دستورالعمل" };

    const tbody = h("tbody", {}, shown.flatMap((r) => {
      const tr = h("tr", { class: "row" + (r.selected ? " sel" : ""), onclick: (e) => { if (e.target.tagName === "INPUT") return; openRow = openRow === r.id ? null : r.id; drawRegs(p); } },
        h("td", {}, h("input", { type: "checkbox", checked: r.selected, title: "منتخب", onchange: (e) => toggle(r, e.target.checked) })),
        h("td", {}, `${r.first_name} ${r.last_name} `, r.duplicate ? h("span", { class: "badge dup" }, "تکراری") : null),
        h("td", { class: "ltr" }, r.phone), h("td", { class: "ltr" }, r.email), h("td", {}, r.ticket),
        h("td", {}, fmt(r.created_at)), h("td", { class: "code" }, r.code || ""), h("td", {}, r.invited_at ? "✓ " + fmt(r.invited_at) : ""));
      if (openRow !== r.id) return [tr];
      const dl = h("dl", { class: "kv" }, Object.entries(LABELS).filter(([k]) => r[k]).flatMap(([k, l]) => [h("dt", {}, l), h("dd", {}, r[k] === true ? "✓ بله" : /^https?:/.test(r[k]) ? h("a", { href: r[k], target: "_blank", rel: "noopener", class: "purple ltr" }, r[k]) : r[k])]));
      return [tr, h("tr", { class: "detail" }, h("td", { colspan: 8 }, dl,
        h("div", { style: "margin-top:12px" }, h("button", { class: "btn danger xs", onclick: async () => {
          if (!confirm("این ثبت‌نام برای همیشه حذف شود؟")) return;
          try { await api("/api/admin/registrations", { method: "DELETE", body: JSON.stringify({ ids: [r.id] }) }); regs.rows = regs.rows.filter((x) => x.id !== r.id); drawRegs(p); } catch (x) { toast(x.message, "err"); }
        } }, "حذف"))))];
    }));

    const search = h("input", { type: "search", placeholder: "جستجو: نام، ایمیل، موبایل، کد…", value: regQ, oninput: (e) => { regQ = e.target.value; clearTimeout(drawRegs.t); drawRegs.t = setTimeout(() => { drawRegs(p); const s = p.querySelector("input[type=search]"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }, 250); } });

    p.replaceChildren(
      h("div", { class: "toolbar" },
        h("label", { style: "margin:0" }, "رویداد: "),
        h("select", { onchange: (e) => { regEvent = e.target.value; render(); } }, S.events.map((e) => h("option", { value: e.id, selected: e.id === regEvent }, e.title))),
        h("span", { class: "grow" }),
        h("a", { class: "btn sec xs", href: "/api/admin/registrations?format=csv&event=" + encodeURIComponent(regEvent) }, "⬇ خروجی اکسل (CSV)")),
      h("div", { class: "stats" },
        [["کل", rows.length], ["منتخب", n((r) => r.selected)], ["کد ساخته‌شده", n((r) => r.code)], ["دعوت‌شده", n((r) => r.invited_at)], ["تکراری", n((r) => r.duplicate)], ["دانشجویی", n((r) => /دانشجو/.test(r.ticket))]]
          .map(([l, v]) => h("div", {}, h("b", {}, v.toLocaleString("fa-IR")), h("span", {}, l)))),
      regEvent === S.settings.currentEventId ? h("div", { class: "box" }, h("h3", {}, "دعوت منتخب‌ها"),
        h("p", { class: "help", style: "margin:-8px 0 12px" }, "۱) کنار افراد منتخب تیک بزنید. ۲) برای منتخب‌ها کد یک‌بارمصرف بسازید. ۳) ایمیل دعوت (لینک ثبت‌نام نهایی + کد) را بفرستید. هر نفر فقط یک بار دعوت می‌شود."),
        h("div", { class: "toolbar", style: "margin:0" },
          h("button", { class: "btn sec xs", onclick: async () => { try { const r = await api("/api/admin/registrations", { method: "POST", body: JSON.stringify({ action: "codes" }) }); toast(`${r.made} کد ساخته شد`, "ok"); renderRegsAgain(p); } catch (x) { toast(x.message, "err"); } } }, "ساخت کد برای منتخب‌ها"),
          h("button", { class: "btn xs", onclick: (e) => sendInvites(e.currentTarget, p) }, "ارسال ایمیل دعوت"),
          !regs.mail ? h("span", { class: "pill no" }, "ایمیل تنظیم نشده") : null,
          !S.settings.registration.finalLink ? h("span", { class: "pill no" }, "لینک ثبت‌نام نهایی در تنظیمات خالی است") : null)) : null,
      h("div", { class: "toolbar" }, search,
        h("select", { onchange: (e) => { regFilter = e.target.value; drawRegs(p); } },
          [["all", "همه"], ["sel", "منتخب"], ["unsel", "انتخاب‌نشده"], ["student", "دانشجویی"], ["inv", "دعوت‌شده"], ["dup", "تکراری"]].map(([v, t]) => h("option", { value: v, selected: regFilter === v }, t))),
        h("span", { class: "muted" }, `${shown.length.toLocaleString("fa-IR")} مورد`)),
      shown.length ? h("div", { class: "table-wrap" }, h("table", {},
        h("thead", {}, h("tr", {}, ["✓", "نام", "موبایل", "ایمیل", "بلیت", "زمان ثبت", "کد", "دعوت"].map((t) => h("th", {}, t)))), tbody))
        : h("div", { class: "empty" }, rows.length ? "موردی با این فیلتر نیست." : "هنوز ثبت‌نامی نشده است.")
    );
  }

  async function renderRegsAgain(p) {
    regs = await api("/api/admin/registrations?event=" + encodeURIComponent(regEvent));
    drawRegs(p);
  }

  async function sendInvites(btn, p) {
    const pending = regs.rows.filter((r) => r.selected && r.code && !r.invited_at).length;
    if (!pending) return toast("کسی برای دعوت نیست. منتخب‌ها را تیک بزنید و اول کد بسازید.", "err");
    if (!confirm(`برای ${pending} نفر ایمیل دعوت ارسال شود؟`)) return;
    btn.disabled = true;
    let total = 0;
    try {
      for (;;) {
        const r = await api("/api/admin/registrations", { method: "POST", body: JSON.stringify({ action: "invite" }) });
        total += r.sent;
        btn.textContent = `ارسال… (${total})`;
        if (r.failed.length) { toast(`ارسال متوقف شد: ${r.failed[0].error}`, "err"); break; }
        if (!r.remaining || !r.sent) break;
      }
      toast(`${total} دعوت ارسال شد`, "ok");
    } catch (x) { toast(x.message, "err"); }
    await renderRegsAgain(p);
  }

  boot().catch((e) => { app.replaceChildren(h("div", { class: "center" }, h("div", { class: "msg err" }, e.message))); });
})();
