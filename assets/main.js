(function () {
  "use strict";
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
  const esc = (s = "") => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const root = document.documentElement;
  const page = document.body.dataset.page;

  /* ---------------- language ---------------- */
  const urlLang = new URLSearchParams(location.search).get("lang");
  let lang = urlLang === "en" || urlLang === "fa" ? urlLang : store.get("lang") === "en" ? "en" : "fa";
  if (urlLang === "en" || urlLang === "fa") store.set("lang", urlLang);
  const D = () => window.I18N.dyn[lang];
  const num = (n) => (lang === "fa" ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n));
  /** localized field: obj.keyEn in English (falls back to Persian) */
  const L = (o, k) => (o ? (lang === "en" && o[k + "En"] ? o[k + "En"] : o[k]) || "" : "");

  function applyStatic() {
    root.lang = lang;
    root.dir = lang === "fa" ? "rtl" : "ltr";
    const en = window.I18N.en;
    $$("[data-i18n]").forEach((el) => {
      if (el.dataset.fa === undefined) el.dataset.fa = el.innerHTML;
      const k = el.dataset.i18n;
      el.innerHTML = lang === "en" && en[k] ? en[k] : el.dataset.fa;
    });
    $$("[data-i18n-ph]").forEach((el) => {
      if (el.dataset.faPh === undefined) el.dataset.faPh = el.placeholder;
      const k = el.dataset.i18nPh;
      el.placeholder = lang === "en" && en[k] ? en[k] : el.dataset.faPh;
    });
    if (document.title && !root.dataset.faTitle) root.dataset.faTitle = document.title;
    const t = document.body.dataset.titleEn;
    document.title = lang === "en" && t ? t : root.dataset.faTitle;
  }

  /* ---------------- theme ---------------- */
  const setTheme = (t) => { root.dataset.theme = t; store.set("theme", t); };

  /* ---------------- data ---------------- */
  let C = null; // content

  async function load() {
    try {
      const r = await fetch("/api/content", { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      const r = await fetch("/content/default.json");
      const d = await r.json();
      d.events = d.events.filter((x) => x.published);
      return d;
    }
  }
  const current = () => C.events.find((e) => e.id === C.settings.currentEventId) || C.events[0] || {};
  const pastEvents = () => C.events.filter((e) => e.id !== C.settings.currentEventId);

  /* ---------------- chrome ---------------- */
  function header() {
    const el = $("#site-header");
    if (!el) return;
    const path = location.pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/";
    const en = window.I18N.en;
    const tx = (k, fa) => (lang === "en" ? en[k] : fa);
    const items = [
      ["/", "nav.home", "خانه"],
      ["/register", "nav.register", "ثبت‌نام"],
      ["/events", "nav.events", "رویدادهای گذشته"],
      ["/sponsors", "nav.sponsors", "حامیان"],
      ...(C && (current().team || []).length ? [["/team", "nav.team", "تیم"]] : []),
      ["/faq", "nav.faq", "سؤالات متداول"],
      ["/links", "nav.links", "ما را دنبال کنید"],
    ];
    const active = (h) => path === h || (h === "/events" && path.startsWith("/events"));
    el.innerHTML = `
      <nav class="nav" aria-label="${lang === "fa" ? "منوی اصلی" : "Main"}"><div class="wrap">
        <a href="/" class="logo" aria-label="TEDxSUT"><b>TEDx</b>SUT</a>
        <ul id="menu">${items.map(([h, k, fa]) => `<li><a href="${h}"${active(h) ? ' class="active" aria-current="page"' : ""}>${tx(k, fa)}</a></li>`).join("")}</ul>
        <div class="nav-actions">
          ${path !== "/register" ? `<a href="/register" class="btn btn-sm">${tx("nav.cta", "ثبت‌نام")}</a>` : ""}
          <button class="icon-btn lang-btn" id="lang-btn" aria-label="${D().langBtn}" title="${D().langBtn}">${lang === "fa" ? "EN" : "فا"}</button>
          <button class="icon-btn" id="theme-btn" aria-label="${D().themeBtn}" title="${D().themeBtn}">${root.dataset.theme === "dark" ? "☀" : "☾"}</button>
          <button class="icon-btn burger" id="burger" aria-label="${D().menu}" aria-expanded="false" aria-controls="menu">☰</button>
        </div>
      </div></nav>`;
    $("#theme-btn").onclick = (e) => { setTheme(root.dataset.theme === "dark" ? "light" : "dark"); e.currentTarget.textContent = root.dataset.theme === "dark" ? "☀" : "☾"; };
    $("#lang-btn").onclick = () => { lang = lang === "fa" ? "en" : "fa"; store.set("lang", lang); renderAll(); };
    const burger = $("#burger"), menu = $("#menu");
    burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "✕" : "☰"; };
  }

  function footer() {
    const el = $("#site-footer");
    if (!el) return;
    const s = C ? C.settings.social : [];
    el.innerHTML = `
      <footer><div class="wrap">
        <div>${lang === "fa" ? "تدکس دانشگاه صنعتی شریف" : "TEDx Sharif University of Technology"} · <span class="ltr">TEDxSUT</span></div>
        <div class="soc">${s.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L(x, "label"))}</a>`).join("")}<a href="/links">${lang === "fa" ? "همه‌ی لینک‌ها" : "All links"}</a></div>
        <p class="license">This independent TEDx event is operated under license from TED.</p>
      </div></footer>`;
  }

  /* ---------------- components ---------------- */
  const initials = (n) => esc((n || "").trim().charAt(0));
  const ICON = {
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
    li: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9.5 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21h-4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>',
  };
  const ext = 'target="_blank" rel="noopener"';
  // Speaker card: poster-style photo; a short bio appears on hover (first tap on touch screens).
  // The photo and name open the speaker's Instagram (or LinkedIn); the talk has its own YouTube button.
  const person = (p) => {
    const bio = L(p, "bio"), name = esc(L(p, "name"));
    const profile = p.instagram || p.linkedin || "";
    const photo = p.cutout ? `<span class="chev" aria-hidden="true"></span><img src="${esc(p.cutout)}" alt="${name}" loading="lazy">`
      : p.photo ? `<img src="${esc(p.photo)}" alt="${name}" loading="lazy">` : `<span class="ini">${initials(L(p, "name"))}</span>`;
    const over = bio ? `<div class="bio"><span class="bio-name">${name}</span><p>${esc(bio)}</p></div><span class="bio-hint" aria-hidden="true">i</span>` : "";
    const phCls = `ph${p.cutout ? " cut" : ""}`;
    const socials = [p.instagram && `<a class="soc-ic ig" href="${esc(p.instagram)}" ${ext} aria-label="${D().igOf(name)}" title="Instagram">${ICON.ig}</a>`,
      p.linkedin && `<a class="soc-ic li" href="${esc(p.linkedin)}" ${ext} aria-label="${D().liOf(name)}" title="LinkedIn">${ICON.li}</a>`].filter(Boolean).join("");
    return `
    <article class="person reveal${bio ? " has-bio" : ""}${profile ? " has-link" : ""}"${bio && !profile ? ' tabindex="0"' : ""}>
      ${profile ? `<a class="${phCls}" href="${esc(profile)}" ${ext} aria-label="${D().profileOf(name)}"${bio ? " data-tap" : ""}>${photo}${over}</a>` : `<div class="${phCls}">${photo}${over}</div>`}
      <div class="info">
        <div class="name-row"><h3>${profile ? `<a href="${esc(profile)}" ${ext}>${name}</a>` : name}</h3>${socials ? `<span class="socs">${socials}</span>` : ""}</div>
        <p>${esc(L(p, "title") || L(p, "role"))}</p>
        ${p.youtube || p.aparat ? `<div class="vids">${p.youtube ? `<a class="yt-btn" href="${esc(p.youtube)}" ${ext}>${ICON.play}<span>${D().watch}</span></a>` : ""}${p.aparat ? `<a class="ap" href="${esc(p.aparat)}" ${ext}>${D().aparat}</a>` : ""}</div>` : ""}
      </div>
    </article>`;
  };
  // touch screens: the first tap on a speaker photo shows the bio, the second opens the profile
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".person a[data-tap]");
    if (!a || matchMedia("(hover: hover)").matches || a.dataset.armed) return;
    e.preventDefault();
    $$(".person a[data-armed]").forEach((x) => delete x.dataset.armed);
    a.dataset.armed = "1";
    a.focus({ preventScroll: true });
    a.addEventListener("blur", () => delete a.dataset.armed, { once: true });
  });
  const people = (list, empty) => (list && list.length ? `<div class="grid g3">${list.map((p) => person(p)).join("")}</div>` : `<div class="empty">${empty}</div>`);
  // a sponsor is a link only when it has a URL
  const sponsorTag = (s, cls, inner) => s.url
    ? `<a class="${cls}" href="${esc(s.url)}" target="_blank" rel="noopener sponsored" title="${esc(L(s, "name"))}">${inner}</a>`
    : `<div class="${cls}" title="${esc(L(s, "name"))}">${inner}</div>`;
  const logoGrid = (list) => `<div class="grid g4">${list.map((s) => sponsorTag(s, "sponsor reveal",
    s.logo ? `<img src="${esc(s.logo)}" alt="${esc(L(s, "name"))}" loading="lazy">` : `<span>${esc(L(s, "name"))}</span>`)).join("")}</div>`;
  // Instagram-style slider of sponsor posts (used when sponsors have a `slide` image)
  const slider = (list) => `
    <div class="slider" data-slider>
      <div class="slides" tabindex="0" aria-label="${D().sponsors}">${list.map((s) => sponsorTag(s, "slide",
        `<img src="${esc(s.slide)}" alt="${esc(L(s, "name"))}" loading="lazy"><span class="cap">${esc(L(s, "name"))}${s.url ? ' <i aria-hidden="true">↗</i>' : ""}</span>`)).join("")}</div>
      <button class="icon-btn sl-prev" type="button" aria-label="prev">‹</button>
      <button class="icon-btn sl-next" type="button" aria-label="next">›</button>
    </div>`;
  const sponsorsGrid = (list) => {
    const withSlides = list.filter((s) => s.slide), rest = list.filter((s) => !s.slide);
    return (withSlides.length ? slider(withSlides) : "") + (rest.length ? logoGrid(rest) : "");
  };
  function bindSliders() {
    $$("[data-slider]").forEach((sl) => {
      if (sl.dataset.bound) return;
      sl.dataset.bound = 1;
      const track = $(".slides", sl);
      const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 16;
      const dir = () => (getComputedStyle(track).direction === "rtl" ? -1 : 1);
      const go = (n) => {
        const max = track.scrollWidth - track.clientWidth;
        const atEnd = Math.abs(track.scrollLeft) >= max - 4;
        if (n > 0 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
        else track.scrollBy({ left: n * step() * dir(), behavior: "smooth" });
      };
      $(".sl-prev", sl).onclick = () => go(-1);
      $(".sl-next", sl).onclick = () => go(1);
      if (!calm) {
        let t = setInterval(() => go(1), 3500);
        const stop = () => { clearInterval(t); t = null; };
        ["pointerenter", "focusin", "touchstart"].forEach((ev) => sl.addEventListener(ev, stop, { passive: true }));
        sl.addEventListener("pointerleave", () => { if (!t) t = setInterval(() => go(1), 3500); });
      }
    });
  }
  const tickets = () => C.settings.registration.tickets.map((t) => `<div class="ticket"><span>${lang === "en" ? esc(L(t, "label")) + " ticket" : D().ticket + " " + esc(L(t, "label"))}</span><strong>${esc(L(t, "price") || D().priceSoon)}</strong></div>`).join("");
  const faqList = (list) => list.map((f) => `<details><summary>${esc(L(f, "q"))}</summary><p>${esc(L(f, "a"))}</p></details>`).join("");
  // hosts/MCs are shown with the speakers but not counted as speakers
  const isHost = (p) => !!p.host || /^(مجری|میزبان)/.test(p.title || "");
  const talks = (e) => (e.speakers || []).filter((p) => !isHost(p)).length;
  const eventCard = (e) => `
    <a class="ev-card reveal" href="/events/${esc(e.id)}">
      ${e.cover ? `<img src="${esc(e.cover)}" alt="" loading="lazy">` : `<div class="ev-ph" aria-hidden="true"></div>`}
      <div class="ev-body">
        <span class="purple">${esc(lang === "fa" && e.yearFa ? e.yearFa : e.id.match(/^\d{4}$/) ? e.id : "")}</span>
        <h3 class="ltr-text">${esc(e.title)}</h3>
        ${e.themeEn || e.themeFa ? `<p>${esc(lang === "fa" ? e.themeFa || e.themeEn : e.themeEn || e.themeFa)}</p>` : ""}
        <small>${talks(e) ? D().spkCount(num(talks(e))) : ""}</small>
      </div>
    </a>`;
  const sec = (title, inner, alt) => `<section${alt ? ' class="alt"' : ""}><div class="wrap"><div class="sec-head reveal"><h2 class="sec-title">${title}</h2></div>${inner}</div></section>`;

  /* ---------------- pages ---------------- */
  function heroFill(e) {
    const h1 = $("[data-hero-title]"), h2 = $("[data-hero-sub]");
    if (h1) {
      const words = (e.themeEn || e.title || "TEDxSUT").split(/\s+/);
      h1.classList.add("split");
      h1.setAttribute("aria-label", words.join(" "));
      h1.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}" aria-hidden="true">${esc(w)}</span>`).join(" ");
    }
    if (h2) h2.textContent = lang === "fa" ? e.themeFa || "ایده‌هایی که ارزش گسترش دارند" : e.themeEn ? e.title : "Ideas worth spreading";
    const meta = $("[data-hero-meta]");
    if (meta) {
      const chips = [`📅 ${esc(L(e, "date") || D().dateSoon)}`];
      if (L(e, "time")) chips.push(`🕗 ${esc(L(e, "time"))}`);
      if (L(e, "venue")) chips.push(e.mapUrl ? `<a href="${esc(e.mapUrl)}" target="_blank" rel="noopener">📍 ${esc(L(e, "venue"))}</a>` : `📍 ${esc(L(e, "venue"))}`);
      meta.innerHTML = chips.map((c) => `<span class="chip">${c}</span>`).join("");
    }
  }

  const pages = {
    home() {
      const e = current();
      heroFill(e);
      $("#speakers").innerHTML = people(e.speakers, D().spkSoon);
      $("#tickets").innerHTML = tickets();
      const fm = C.settings.filimo || {};
      $("#live-sec").classList.toggle("hidden", !!fm.hidden);
      $("#filimo-btn").href = fm.url || "https://www.filimo.com";
      $("#filimo-label").textContent = fm.registration ? D().filimoReg : D().filimoVisit;
      const past = pastEvents();
      $("#past-sec").classList.toggle("hidden", !past.length);
      $("#past").innerHTML = `<div class="grid g3">${past.slice(0, 3).map(eventCard).join("")}</div>`;
      $("#faq").innerHTML = faqList(C.faq.slice(0, 5));
    },
    register() { renderForm(); },
    events() {
      const past = pastEvents();
      $("#events").innerHTML = past.length ? `<div class="grid g3">${past.map(eventCard).join("")}</div>` : `<div class="empty">${D().noPast}</div>`;
    },
    event() {
      const id = decodeURIComponent(location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("id") || "");
      const e = C.events.find((x) => x.id === id);
      const main = $("#event");
      if (!e) { main.innerHTML = `<section class="hero" style="min-height:50svh"><div class="wrap hero-inner"><h1>404</h1><h2>${D().notFound}</h2></div></section>`; return; }
      document.title = `${e.title} | TEDxSUT`;
      const g = e.gallery || [];
      main.innerHTML = `
        <section class="hero hero-sm">
          <div class="beam" aria-hidden="true"></div><div class="crack" aria-hidden="true"></div><div class="spot" aria-hidden="true"></div>
          <div class="wrap hero-inner">
            <p class="kicker">${esc(e.title)}</p>
            <h1 data-hero-title></h1><h2 data-hero-sub></h2>
            <div class="meta" data-hero-meta></div>
            ${L(e, "intro") ? `<p class="lead">${esc(L(e, "intro"))}</p>` : ""}
          </div>
        </section>
        ${sec(D().speakers, people(e.speakers, D().spkSoonPast), true)}
        ${g.length ? sec(D().gallery, `<div class="gallery">${g.map((src) => `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="${esc(e.title)}" loading="lazy"></a>`).join("")}</div>`) : ""}
        ${(e.sponsors || []).length ? sec(D().sponsors, sponsorsGrid(e.sponsors), true) : ""}
        ${(e.team || []).length ? sec(D().team, people(e.team, "")) : ""}`;
      heroFill(e);
      if (!L(e, "date")) $$("[data-hero-meta] .chip")[0]?.remove();
    },
    sponsors() {
      const cur = current();
      const list = cur.sponsors || [];
      const past = pastEvents().filter((e) => (e.sponsors || []).length);
      $("#sponsors").innerHTML =
        `<h2 class="sec-title sm">${esc(cur.title || "")}</h2>` +
        (list.length ? sponsorsGrid(list) : `<div class="empty">${D().sponsorsSoon}</div>`) +
        past.map((e) => `<h2 class="sec-title sm" style="margin-top:56px"><a href="/events/${esc(e.id)}">${esc(e.title)}</a></h2>${sponsorsGrid(e.sponsors)}`).join("");
      const em = $("[data-email]");
      if (em) { em.textContent = C.settings.contact.email; em.href = "mailto:" + C.settings.contact.email; }
    },
    team() { $("#team").innerHTML = people(current().team, D().teamSoon); },
    faq() { $("#faq").innerHTML = faqList(C.faq); },
    links() {
      const s = C.settings;
      $("#social-list").innerHTML =
        s.social.map((x) => `<a class="link-btn" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L(x, "label"))}<span class="ltr">${esc(x.handle)}</span></a>`).join("") +
        (s.contact.telegram ? `<a class="link-btn" href="https://t.me/${esc(s.contact.telegram.replace("@", ""))}" target="_blank" rel="noopener">${D().tgSupport}<span class="ltr">${esc(s.contact.telegram)}</span></a>` : "") +
        (s.contact.email ? `<a class="link-btn" href="mailto:${esc(s.contact.email)}">${D().email}<span class="ltr">${esc(s.contact.email)}</span></a>` : "");
    },
  };

  /* ---------------- registration form ---------------- */
  let formBound = false;
  function renderForm() {
    const form = $("#reg-form");
    if (!form) return;
    const R = C.settings.registration;
    const checked = $("input[name=ticket]:checked", form)?.value;
    $("#ticket-choice").innerHTML = R.tickets.map((t) => `
      <label><input type="radio" name="ticket" value="${esc(t.id)}" required${checked === t.id ? " checked" : ""}>
      <b>${esc(L(t, "label"))}</b><span class="price">${esc(L(t, "price") || D().priceSoon)}</span></label>`).join("");
    const ref = $("#referral"), refVal = ref.value;
    ref.innerHTML = `<option value="">${lang === "fa" ? "انتخاب کنید" : "Choose…"}</option>` + window.I18N.dyn.fa.referral.map((v, i) => `<option value="${esc(v)}">${esc(D().referral[i])}</option>`).join("");
    ref.value = refVal;
    const dl = $("[data-deadline]");
    if (dl) dl.textContent = R.deadline ? D().deadline + L(R, "deadline") : "";
    const submit = $("button[type=submit]", form);
    $("#reg-closed").classList.toggle("hidden", R.open);
    submit.disabled = !R.open;
    submit.textContent = R.open ? D().toReview : D().closedBtn;
    const rs = $("#rev-submit");
    if (rs && !rs.disabled) rs.textContent = D().confirm;
    syncStudent();
    // step 1: guidelines (shown before the form; must be acknowledged)
    const lines = (lang === "en" && (R.guidelinesEn || []).length ? R.guidelinesEn : R.guidelines) || [];
    $("#guide-list").innerHTML = lines.map((t) => `<li>${esc(t)}</li>`).join("");
    if (!formBound) { bindGuide(); bindForm(form); }
  }

  function bindGuide() {
    const agree = $("#agree"), next = $("#guide-next"), guide = $("#guide"), step = $("#form-step");
    agree.addEventListener("change", () => (next.disabled = !agree.checked));
    next.addEventListener("click", () => {
      if (!agree.checked) return;
      $("#accepted_guidelines").value = "yes";
      guide.classList.add("hidden");
      step.classList.remove("hidden");
      step.querySelectorAll(".reveal:not(.in)").forEach((el) => el.classList.add("in"));
      step.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      setTimeout(() => $("#first_name").focus({ preventScroll: true }), 400);
    });
    $("#show-guide").addEventListener("click", () => {
      step.classList.add("hidden");
      guide.classList.remove("hidden");
      guide.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    });
  }

  function syncStudent() {
    const form = $("#reg-form");
    const isStudent = $("input[name=ticket]:checked", form)?.value === "student";
    $("#student-fields").classList.toggle("hidden", !isStudent);
    const picked = !!$("input[name=ticket]:checked", form);
    const hint = $("#id-hint");
    hint.classList.toggle("hidden", !picked);
    hint.textContent = isStudent ? D().idStudent : D().idRegular;
    $$("#student-fields input").forEach((i) => (i.required = isStudent));
  }

  function bindForm(form) {
    formBound = true;
    const msg = $("#reg-msg");
    const submit = $("button[type=submit]", form);
    const toEn = (s) => s.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    form.addEventListener("change", (e) => { if (e.target.name === "ticket") syncStudent(); });

    $$("textarea[maxlength]", form).forEach((t) => {
      const c = document.createElement("span");
      c.className = "counter";
      const upd = () => (c.textContent = num(t.value.length) + " / " + num(t.maxLength));
      t.parentElement.querySelector("label").appendChild(c);
      t.addEventListener("input", upd);
      upd();
    });

    const phone = $("#phone", form);
    phone.addEventListener("input", () => {
      phone.value = toEn(phone.value).replace(/[^\d+]/g, "");
      phone.setCustomValidity(!phone.value || /^(\+98|0098|0)?9\d{9}$/.test(phone.value) ? "" : D().badPhone);
    });

    // keep a local draft so an accidental refresh doesn't lose answers
    const KEY = "tedxsut-draft";
    try {
      const d = JSON.parse(store.get(KEY) || "{}");
      Object.entries(d).forEach(([k, v]) => {
        if (k === "ticket") { const r = $(`input[name=ticket][value="${CSS.escape(v)}"]`, form); if (r) r.checked = true; }
        else if (form.elements[k]) form.elements[k].value = v;
      });
      syncStudent();
    } catch (e) {}
    form.addEventListener("input", () => {
      const o = {};
      new FormData(form).forEach((v, k) => { if (k !== "website") o[k] = v; });
      store.set(KEY, JSON.stringify(o));
    });

    // step 2 → step 3: check the form, then show a summary and the ticket price before sending
    const review = $("#review-step"), formStep = $("#form-step"), revMsg = $("#rev-msg"), revSubmit = $("#rev-submit");
    const go = (el) => { el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); el.focus({ preventScroll: true }); };
    const labelOf = (id) => {
      const l = $(`label[for="${id}"]`, form);
      if (!l) return id;
      const c = l.cloneNode(true);
      $$("small,.counter", c).forEach((x) => x.remove());
      return c.textContent.trim();
    };
    let pending = null;
    const collect = () => {
      const body = Object.fromEntries(new FormData(form));
      body.lang = lang;
      body.birth_year = toEn(body.birth_year || "");
      if (body.ticket !== "student") { body.major = ""; body.university = ""; }
      return body;
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msg.className = ""; msg.textContent = "";
      if (!C.settings.registration.open) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const body = collect();
      if (body.accepted_guidelines !== "yes") { $("#show-guide").click(); return; }
      pending = body;
      const t = C.settings.registration.tickets.find((x) => x.id === body.ticket) || {};
      const refI = window.I18N.dyn.fa.referral.indexOf(body.referral);
      const rows = [
        [D().fullName, `${body.first_name} ${body.last_name}`],
        [labelOf("phone"), body.phone, true], [labelOf("email"), body.email, true],
        [labelOf("birth_year"), body.birth_year && num(body.birth_year)],
        [D().ticketType, L(t, "label")],
        [labelOf("major"), body.major], [labelOf("university"), body.university],
        [labelOf("motivation"), body.motivation], [labelOf("about"), body.about],
        [labelOf("linkedin"), body.linkedin, true], [labelOf("instagram"), body.instagram, true],
        [labelOf("referral"), refI >= 0 ? D().referral[refI] : body.referral],
      ].filter((r) => r[1]);
      $("#rev-list").innerHTML = rows.map(([k, v, ltr]) => `<div><dt>${esc(k)}</dt><dd${ltr ? ' dir="ltr"' : ""}>${esc(v)}</dd></div>`).join("");
      $("#rev-price").innerHTML = `<p>${D().priceIs(esc(L(t, "label")), esc(L(t, "price") || D().priceSoon))}</p><small>${D().payNote}</small>`;
      revMsg.className = ""; revMsg.textContent = "";
      revSubmit.disabled = false; revSubmit.textContent = D().confirm;
      formStep.classList.add("hidden");
      review.classList.remove("hidden");
      fixDir();
      go(review);
    });
    $("#rev-edit").addEventListener("click", () => {
      review.classList.add("hidden");
      formStep.classList.remove("hidden");
      go(formStep);
    });
    revSubmit.addEventListener("click", async () => {
      if (!pending) return;
      const body = pending;
      revMsg.className = ""; revMsg.textContent = "";
      revSubmit.disabled = true; revSubmit.textContent = D().submitting;
      try {
        const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || D().netErr);
        try { localStorage.removeItem(KEY); } catch (er) {}
        formStep.classList.add("hidden");
        review.outerHTML = `
          <div class="success" role="status">
            <div class="big">✓</div>
            <h2>${esc(D().okTitle(body.first_name))}</h2>
            <p>${D().okBody(esc(body.email))}</p>
            <p style="margin-top:20px"><a class="btn ghost" href="/links">${D().okFollow}</a></p>
          </div>`;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        revMsg.className = "msg err";
        revMsg.textContent = err.message && err.message !== "Failed to fetch" ? err.message : D().netErr;
        revSubmit.disabled = false; revSubmit.textContent = D().confirm;
      }
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  let io;
  function reveal() {
    io = io || ("IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.08 }) : null);
    $$(".reveal:not(.in)").forEach((el) => {
      // siblings appear one after another
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
      el.style.setProperty("--d", (Math.max(0, sibs.indexOf(el)) % 6) * 0.08 + "s");
      io ? io.observe(el) : el.classList.add("in");
    });
  }

  /* ---------------- ambient motion ---------------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm) {
    const bar = $("#progress");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        const beam = $(".hero .beam");
        if (beam && scrollY < innerHeight * 1.2) beam.style.setProperty("--py", scrollY * 0.3 + "px");
        ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (matchMedia("(pointer: fine)").matches) {
      const GLOW = ".card,.step,.person,.ev-card,.ticket,.link-btn:not(.primary),.choice label";
      let last = null;
      document.addEventListener("pointermove", (e) => {
        const hero = e.target.closest(".hero");
        if (hero) {
          const r = hero.getBoundingClientRect();
          hero.style.setProperty("--mx", e.clientX - r.left + "px");
          hero.style.setProperty("--my", e.clientY - r.top + "px");
        }
        const card = e.target.closest(GLOW);
        if (last && last !== card) last.classList.remove("glow-on");
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--x", e.clientX - r.left + "px");
          card.style.setProperty("--y", e.clientY - r.top + "px");
          card.classList.add("glow-on");
        }
        last = card;
      }, { passive: true });
    }
  }

  /* Admin-entered text can be in either language regardless of the page language.
     Direction comes from the text itself: any Persian letter → rtl (so "TEDx چیست…" stays rtl). */
  const BIDI = ".lead,.person h3,.person p,.bio p,.ev-body p,details summary,details p,.ticket span,.ticket strong,.choice b,.choice span,.chip,footer .soc a,.link-btn span,[data-hero-sub]";
  const fixDir = () => $$(BIDI).forEach((el) => {
    const t = el.textContent.trim();
    if (t) el.dir = /[؀-ۿ]/.test(t) ? "rtl" : "ltr";
  });

  function renderAll() {
    applyStatic();
    header();
    footer();
    if (C && pages[page]) pages[page]();
    fixDir();
    bindSliders();
    reveal();
  }

  renderAll(); // static text + chrome immediately
  load().then((data) => { C = data; renderAll(); }).catch((e) => console.error(e));
})();
