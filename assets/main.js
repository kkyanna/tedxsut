(function () {
  "use strict";
  const S = window.SITE;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const initials = name => esc((name || "").trim().charAt(0));
  const R = S.registration;
  const regOpen = !!(R.open && R.sheetUrl);

  /* ---------- theme (dark by default) ---------- */
  const root = document.documentElement;
  const setTheme = t => { root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} };

  /* ---------- header ---------- */
  const path = location.pathname.replace(/\/$/, "").replace(/\.html$/, "").replace(/\/index$/, "") || "/";
  const nav = [
    ["/", "خانه"],
    ["/register", "پیش‌ثبت‌نام"],
    ["/2025", "TEDxSUT 2025"],
    ["/sponsors", "حامیان"],
    ...(S.team.length ? [["/team", "تیم"]] : []),
    ["/links", "ما را دنبال کنید"],
  ];
  const header = $("#site-header");
  if (header) {
    header.innerHTML = `
      <nav class="nav" aria-label="منوی اصلی"><div class="wrap">
        <a href="/" class="logo" aria-label="TEDxSUT">TED<b>x</b>SUT</a>
        <ul id="menu">${nav.map(([h, t]) => `<li><a href="${h}"${path === h ? ' class="active" aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul>
        <div class="nav-actions">
          ${path !== "/register" ? `<a href="/register" class="btn btn-sm">پیش‌ثبت‌نام</a>` : ""}
          <button class="icon-btn" id="theme-btn" aria-label="تغییر تم روشن/تیره">☾</button>
          <button class="icon-btn burger" id="burger" aria-label="منو" aria-expanded="false" aria-controls="menu">☰</button>
        </div>
      </div></nav>`;
    const tb = $("#theme-btn"); const icon = () => (tb.textContent = root.dataset.theme === "dark" ? "☀" : "☾"); icon();
    tb.onclick = () => { setTheme(root.dataset.theme === "dark" ? "light" : "dark"); icon(); };
    const burger = $("#burger"), menu = $("#menu");
    burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "✕" : "☰"; };
  }

  /* ---------- footer ---------- */
  const footer = $("#site-footer");
  if (footer) {
    footer.innerHTML = `
      <footer><div class="wrap">
        <div>${esc(S.nameFa)} · <span class="ltr">${esc(S.name)}</span></div>
        <div class="soc">${S.social.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("")}<a href="/links">همه‌ی لینک‌ها</a></div>
        <p class="license">${esc(S.license)}</p>
      </div></footer>`;
  }

  /* ---------- simple bindings ---------- */
  const E = S.event;
  const fill = (sel, val) => $$(sel).forEach(el => { if (val) el.textContent = val; });
  fill("[data-theme-en]", E.themeEn || `${S.name} ${E.year}`);
  fill("[data-theme-fa]", E.themeFa || "ایده‌هایی که ارزش گسترش دارند");
  fill("[data-date]", E.date || "تاریخ به‌زودی اعلام می‌شود");
  fill("[data-venue]", E.venue);
  fill("[data-capacity]", fa(E.capacity));
  $$("[data-time]").forEach(el => E.time ? (el.textContent = "🕗 " + E.time) : el.remove());
  $$("[data-map]").forEach(el => (el.href = E.mapUrl));
  $$("[data-deadline]").forEach(el => R.deadline ? (el.textContent = "مهلت پیش‌ثبت‌نام: " + R.deadline) : el.remove());
  $$("[data-reg-status]").forEach(el => {
    el.textContent = regOpen ? "پیش‌ثبت‌نام باز است" : "پیش‌ثبت‌نام به‌زودی";
    if (regOpen) el.classList.add("live");
  });
  $$("[data-email]").forEach(el => { el.textContent = S.contact.email; el.href = "mailto:" + S.contact.email; });

  /* ---------- people grids ---------- */
  const personCard = p => `
    <article class="person reveal">
      <div class="ph">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : initials(p.name)}</div>
      <div class="info"><h3>${esc(p.name)}</h3><p>${esc(p.title || p.role || "")}</p>
      ${p.youtube ? `<a class="yt" href="${esc(p.youtube)}" target="_blank" rel="noopener">▶ تماشای سخنرانی</a>` : ""}</div>
    </article>`;
  const renderPeople = (el, list, emptyHtml) => {
    if (!el) return;
    el.innerHTML = list.length ? `<div class="grid g3">${list.map(personCard).join("")}</div>` : `<div class="empty">${emptyHtml}</div>`;
  };
  const igLink = `<a href="https://instagram.com/tedx.sut" target="_blank" rel="noopener">اینستاگرام تدکس شریف</a>`;
  renderPeople($("#speakers"), S.speakers, `سخنرانان امسال به‌زودی معرفی می‌شوند. ${igLink} را دنبال کنید.`);
  renderPeople($("#speakers-2025"), S.past2025.speakers, "اطلاعات سخنرانان ۲۰۲۵ به‌زودی اضافه می‌شود.");
  renderPeople($("#team"), S.team, "معرفی تیم به‌زودی.");

  /* ---------- 2025 ---------- */
  fill("[data-2025-en]", S.past2025.themeEn);
  fill("[data-2025-fa]", S.past2025.themeFa);
  fill("[data-2025-intro]", S.past2025.intro);
  const gallery = $("#gallery-2025");
  if (gallery) {
    if (S.past2025.gallery.length) gallery.innerHTML = `<div class="gallery">${S.past2025.gallery.map(src => `<img src="${esc(src)}" alt="TEDxSUT 2025" loading="lazy">`).join("")}</div>`;
    else gallery.closest("section").remove();
  }

  /* ---------- tickets ---------- */
  $$("[data-tickets]").forEach(el => {
    el.innerHTML = R.tickets.map(t => `<div class="ticket"><span>بلیت ${esc(t.label)}</span><strong>${esc(t.price || "به‌زودی")}</strong></div>`).join("");
  });

  /* ---------- faq ---------- */
  const faq = $("#faq");
  if (faq) faq.innerHTML = S.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

  /* ---------- sponsors ---------- */
  const sponsors = $("#sponsors");
  if (sponsors) sponsors.innerHTML = S.sponsors.length
    ? `<div class="grid g4">${S.sponsors.map(s => `<a class="sponsor reveal" href="${esc(s.url)}" target="_blank" rel="noopener sponsored" title="${esc(s.name)}"><img src="${esc(s.logo)}" alt="${esc(s.name)}" loading="lazy"></a>`).join("")}</div>`
    : `<div class="empty">فهرست حامیان این دوره به‌زودی منتشر می‌شود.</div>`;

  /* ---------- links page ---------- */
  const social = $("#social-list");
  if (social) {
    social.innerHTML = S.social.map(s => `<a class="link-btn" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="ltr">${esc(s.handle)}</span></a>`).join("")
      + (S.contact.telegram ? `<a class="link-btn" href="https://t.me/${esc(S.contact.telegram.replace("@", ""))}" target="_blank" rel="noopener">پشتیبانی در تلگرام<span class="ltr">${esc(S.contact.telegram)}</span></a>` : "")
      + (S.contact.email ? `<a class="link-btn" href="mailto:${esc(S.contact.email)}">ایمیل<span class="ltr">${esc(S.contact.email)}</span></a>` : "");
  }

  /* ---------- registration form ---------- */
  const form = $("#reg-form");
  if (form) initForm(form);

  function initForm(form) {
    const submit = $("button[type=submit]", form);
    const msg = $("#reg-msg");

    // ticket choices from data
    $("#ticket-choice").innerHTML = R.tickets.map((t, i) => `
      <label><input type="radio" name="ticket" value="${esc(t.label)}" data-id="${esc(t.id)}" required${i === 0 ? "" : ""}>
      <b>${esc(t.label)}</b><span>${esc(t.price || "قیمت به‌زودی")}</span></label>`).join("");

    if (!regOpen) {
      $("#reg-closed").classList.remove("hidden");
      submit.disabled = true;
      submit.textContent = "پیش‌ثبت‌نام به‌زودی باز می‌شود";
    }

    // student fields toggle
    const studentBox = $("#student-fields");
    const syncStudent = () => {
      const sel = $("input[name=ticket]:checked", form);
      const isStudent = sel && sel.dataset.id === "student";
      studentBox.classList.toggle("hidden", !isStudent);
      $$("input", studentBox).forEach(i => (i.required = isStudent));
    };
    form.addEventListener("change", e => { if (e.target.name === "ticket") syncStudent(); });

    // char counters
    $$("textarea[maxlength]", form).forEach(t => {
      const c = document.createElement("span");
      c.className = "counter";
      const upd = () => (c.textContent = fa(t.value.length) + " / " + fa(t.maxLength));
      t.previousElementSibling.appendChild(c); t.addEventListener("input", upd); upd();
    });

    // normalize Persian/Arabic digits
    const toEn = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    const phone = $("#phone", form);
    phone.addEventListener("input", () => {
      phone.value = toEn(phone.value).replace(/[^\d+]/g, "");
      phone.setCustomValidity(/^(\+98|0098|0)?9\d{9}$/.test(phone.value) || !phone.value ? "" : "شماره موبایل معتبر وارد کنید (مثلا 09121234567)");
    });

    // restore draft
    const KEY = "tedxsut-draft";
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "{}");
      Object.entries(d).forEach(([k, v]) => {
        const el = form.elements[k];
        if (!el) return;
        if (el instanceof RadioNodeList) $$(`input[name="${k}"]`, form).forEach(r => (r.checked = r.value === v));
        else el.value = v;
      });
      syncStudent();
    } catch (e) {}
    form.addEventListener("input", () => {
      try {
        const o = {};
        new FormData(form).forEach((v, k) => { if (k !== "website") o[k] = v; });
        localStorage.setItem(KEY, JSON.stringify(o));
      } catch (e) {}
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      msg.className = ""; msg.textContent = "";
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!regOpen) return;
      if (form.elements.website.value) return; // honeypot

      submit.disabled = true; submit.textContent = "در حال ارسال…";
      const fd = new FormData(form);
      fd.delete("website");
      fd.set("phone", phone.value);
      fd.set("birth_year", toEn(fd.get("birth_year") || ""));
      try {
        await fetch(R.sheetUrl, { method: "POST", body: fd, mode: "no-cors" });
        try { localStorage.removeItem(KEY); } catch (e) {}
        const name = esc(fd.get("first_name"));
        form.outerHTML = `
          <div class="success" role="status">
            <div class="big">✓</div>
            <h2>${name} عزیز، پیش‌ثبت‌نامت ثبت شد</h2>
            <p>یک ایمیل تأیید به <span class="ltr">${esc(fd.get("email"))}</span> فرستادیم (پوشه‌ی Spam را هم چک کن). اگر انتخاب شوی، لینک ثبت‌نام نهایی و کد اختصاصی‌ات را از طریق همین ایمیل دریافت می‌کنی.</p>
            <p style="margin-top:20px"><a class="btn ghost" href="/links">ما را دنبال کنید</a></p>
          </div>`;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        msg.className = "msg err";
        msg.textContent = "ارسال با خطا مواجه شد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.";
        submit.disabled = false; submit.textContent = "ثبت پیش‌ثبت‌نام";
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.1 })
    : null;
  $$(".reveal").forEach(el => (io ? io.observe(el) : el.classList.add("in")));
})();
