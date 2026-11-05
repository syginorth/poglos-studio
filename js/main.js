(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- Menu mobilne ---------- */
  const toggle = $(".menu-toggle");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("a", menu).focus({ preventScroll: true });
  };
  // Kolejne linki wchodzą co 60 ms, cała sekwencja maksymalnie 400 ms
  const items = $$("li", menu);
  const step = Math.min(60, 400 / Math.max(items.length, 1));
  items.forEach((li, i) => li.style.setProperty("--i", String((i * step) / 60)));

  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => e.matches && setMenu(false));

  /* ---------- Wejścia sekcji ---------- */
  const revealIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealIO.unobserve(entry.target); // tylko raz
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
  );
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- Aktywna pozycja w nawigacji ---------- */
  const navLinks = $$('.nav-links a, .mobile-menu a.mm-link');
  const sections = ["uslugi", "jak-to-dziala", "cennik", "opinie", "faq"].map((id) => document.getElementById(id));
  const setCurrent = (id) => navLinks.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + id)));
  const navIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => s && navIO.observe(s));
  new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent("")), {
    rootMargin: "-45% 0px -50% 0px",
  }).observe($("#top"));

  /* ---------- Odtwarzacz w hero ---------- */
  const episodes = [
    { cover: "var(--cover-mustard)", show: "Księgowa po godzinach", kicker: "Podcast · odc. 47", title: "Ile naprawdę kosztuje JDG", sub: "Marta Sobczak · nagrane w Studiu A", total: 2467 },
    { cover: "var(--cover-teal)", show: "Kod i kawa", kicker: "Podcast · odc. 112", title: "Pierwsza praca w IT po trzydziestce", sub: "Tomasz Wierzbicki · nagrane w Studiu A", total: 3194 },
    { cover: "var(--cover-coral)", show: "Łódzkie opowieści", kicker: "Audiobook · rozdział 3", title: "Fabrykanci z Księżego Młyna", sub: "Lektor: Paweł Nowicki · Studio B", total: 1873 },
  ];
  const player = $("#player");
  const playBtn = $("#play");
  const playIcon = $("#play-icon use");
  const fill = $("#progress-fill");
  const tNow = $("#time-now");
  const tTotal = $("#time-total");
  let ep = 0;
  let pos = 768;
  let playing = false;
  let last = 0;
  let raf = 0;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const paint = () => {
    const e = episodes[ep];
    fill.style.transform = `scaleX(${Math.min(pos / e.total, 1)})`;
    tNow.textContent = fmt(pos);
    tTotal.textContent = fmt(e.total);
  };
  const loadEpisode = (i) => {
    ep = (i + episodes.length) % episodes.length;
    const e = episodes[ep];
    $("#player-cover").style.backgroundColor = e.cover;
    $("#player-cover-title").textContent = e.show;
    $("#player-kicker").textContent = e.kicker;
    $("#player-title").textContent = e.title;
    $("#player-sub").textContent = e.sub;
    pos = Math.round(e.total * 0.12);
    paint();
  };
  const tick = (t) => {
    if (!playing) return;
    if (last) pos += (t - last) / 1000;
    last = t;
    if (pos >= episodes[ep].total) loadEpisode(ep + 1);
    paint();
    raf = requestAnimationFrame(tick);
  };
  const setPlaying = (on) => {
    playing = on;
    player.classList.toggle("is-playing", on);
    playIcon.setAttribute("href", on ? "#i-pause-fill" : "#i-play-fill");
    playBtn.setAttribute("aria-label", on ? "Wstrzymaj podgląd" : "Odtwórz podgląd");
    last = 0;
    cancelAnimationFrame(raf);
    if (on) raf = requestAnimationFrame(tick);
  };
  playBtn.addEventListener("click", () => setPlaying(!playing));
  $("#next").addEventListener("click", () => loadEpisode(ep + 1));
  $("#prev").addEventListener("click", () => loadEpisode(ep - 1));
  $$("[data-toggle], .like", player).forEach((b) =>
    b.addEventListener("click", () => {
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("is-on", on);
      if (b.classList.contains("like")) b.style.color = on ? "var(--accent)" : "var(--text-muted)";
    })
  );
  paint();

  /* ---------- Hasło odsłaniane słowo po słowie ---------- */
  const tagline = $("#tagline");
  if (tagline) {
    const words = [];
    const wrap = (node, accent) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
            const span = document.createElement("span");
            span.className = "w" + (accent ? " accent" : "");
            span.textContent = part;
            words.push(span);
            frag.appendChild(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrap(child, accent || child.classList.contains("accent-run"));
        }
      });
    };
    wrap(tagline, false);

    if (reduceMotion) {
      words.forEach((w) => w.classList.add("on"));
    } else {
      let ticking = false;
      let active = false;
      const update = () => {
        ticking = false;
        const r = tagline.getBoundingClientRect();
        const vh = window.innerHeight;
        // Postęp od chwili, gdy góra tekstu mija 85% ekranu, do chwili, gdy dół mija 45%
        const start = vh * 0.85;
        const end = vh * 0.45;
        const p = Math.min(Math.max((start - r.top) / (start - end + r.height), 0), 1);
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle("on", i < n));
      };
      const onScroll = () => {
        if (!active || ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      };
      new IntersectionObserver((entries) => {
        active = entries[0].isIntersecting;
        if (active) onScroll();
      }).observe(tagline);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
  }

  /* ---------- Wolne terminy ---------- */
  const slotsEl = $("#slots");
  const skeleton = $("#slots-skeleton");
  const dayFmt = new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "numeric", month: "short" });
  const hours = [["10:00", "16:00"], ["12:30", "18:00"], ["9:30", "14:00"]];
  const buildSlots = () => {
    const out = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    let added = 0;
    while (added < 3) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() === 0) continue; // niedziela tylko dla stałych klientów
      hours[added].forEach((h) => out.push({ date: new Date(d), hour: h }));
      added++;
    }
    return out;
  };
  const slots = buildSlots();
  const slotLabel = (s) => `${dayFmt.format(s.date)}, ${s.hour}`;
  $("#nowbar-slot").textContent = `Najbliższy wolny termin: ${slotLabel(slots[0])}`;
  setTimeout(() => {
    slotsEl.innerHTML = slots
      .map((s, i) => {
        const day = dayFmt.format(s.date);
        return `<label class="slot"><input type="radio" name="slot" value="${i}"><span><b>${s.hour}</b><small>${day}</small></span></label>`;
      })
      .join("");
    skeleton.remove();
    slotsEl.hidden = false;
  }, 700);

  /* ---------- Wybór pakietu z cennika ---------- */
  $$("[data-plan]").forEach((a) =>
    a.addEventListener("click", () => {
      $("#f-plan").value = a.dataset.plan;
      clearError("plan");
    })
  );

  /* ---------- Formularz ---------- */
  const form = $("#booking-form");
  const success = $("#success");
  const submitBtn = $("#submit-btn");
  const fieldEl = (name) => $(`[data-field="${name}"]`, form);
  const setError = (name, msg) => {
    const f = fieldEl(name);
    f.classList.add("has-error");
    $(".error-msg", f).textContent = msg;
    const input = $("input, select", f);
    if (input) input.setAttribute("aria-invalid", "true");
  };
  const clearError = (name) => {
    const f = fieldEl(name);
    if (!f) return;
    f.classList.remove("has-error");
    $(".error-msg", f).textContent = "";
    $$("input, select", f).forEach((i) => i.removeAttribute("aria-invalid"));
  };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const validate = () => {
    const data = new FormData(form);
    const errors = [];
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    if (name.length < 2) errors.push(["name", "Wpisz imię i nazwisko, żebyśmy wiedzieli, kogo się spodziewać."]);
    if (!email) errors.push(["email", "Wpisz adres email. Na niego wyślemy potwierdzenie."]);
    else if (!emailOk(email)) errors.push(["email", "Ten adres wygląda na niepełny. Sprawdź, czy ma znak @ i domenę."]);
    if (!data.get("plan")) errors.push(["plan", "Wybierz pakiet. Cena zależy od rodzaju nagrania."]);
    if (data.get("slot") === null) errors.push(["slot", "Wybierz jeden z wolnych terminów."]);
    if (!data.get("consent")) errors.push(["consent", "Zaznacz zgodę, bez niej nie możemy obsłużyć rezerwacji."]);
    ["name", "email", "plan", "slot", "consent"].forEach(clearError);
    errors.forEach(([n, m]) => setError(n, m));
    return { ok: errors.length === 0, errors, name, email, slot: data.get("slot") };
  };

  form.addEventListener("input", (e) => {
    const f = e.target.closest("[data-field]");
    if (f && f.classList.contains("has-error")) clearError(f.dataset.field);
  });
  form.addEventListener("change", (e) => {
    const f = e.target.closest("[data-field]");
    if (f && f.classList.contains("has-error")) clearError(f.dataset.field);
  });
  $("#f-email").addEventListener("blur", (e) => {
    const v = e.target.value.trim();
    if (v && !emailOk(v)) setError("email", "Ten adres wygląda na niepełny. Sprawdź, czy ma znak @ i domenę.");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = validate();
    if (!res.ok) {
      const first = fieldEl(res.errors[0][0]);
      const focusable = $("input, select", first);
      if (focusable) focusable.focus();
      return;
    }
    submitBtn.classList.add("is-loading");
    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-busy", "true");
    // Wersja demonstracyjna: tu podłącz prawdziwą wysyłkę (np. Formspree albo własne API)
    setTimeout(() => {
      const firstName = res.name.split(/\s+/)[0];
      $("#success-text").textContent = `Dziękujemy, ${firstName}. Potwierdzenie terminu ${slotLabel(slots[Number(res.slot)])} wyślemy na ${res.email} w ciągu 24 godzin.`;
      form.hidden = true;
      success.classList.add("is-visible");
      success.focus();
      submitBtn.classList.remove("is-loading");
      submitBtn.disabled = false;
      submitBtn.removeAttribute("aria-busy");
    }, 1100);
  });

  $("#again").addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    success.classList.remove("is-visible");
    $("#f-name").focus();
  });

  /* ---------- Pasek z terminem na dole ---------- */
  const nowbar = $("#nowbar");
  let pastHero = false;
  let nearBooking = false;
  const syncBar = () => nowbar.classList.toggle("is-visible", pastHero && !nearBooking && !document.body.classList.contains("menu-open"));
  new IntersectionObserver((en) => { pastHero = !en[0].isIntersecting; syncBar(); }).observe($(".hero-actions"));
  new IntersectionObserver((en) => { nearBooking = en[0].isIntersecting; syncBar(); }, { rootMargin: "0px 0px 0px 0px" }).observe($("#rezerwacja"));
  new IntersectionObserver((en) => { if (en[0].isIntersecting) { nearBooking = true; syncBar(); } }).observe($(".footer"));
  toggle.addEventListener("click", syncBar);

  $("#year").textContent = String(new Date().getFullYear());
})();
