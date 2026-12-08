/* ==========================================================================
   CARKHANAA — site interactions (vanilla JS, no dependencies)
   1. Boot & reduced-motion   4. Scroll reveals       7. Sub-navigation
   2. Header behaviour        5. Parallax             8. Partnership form
   3. Mobile menu             6. Journey line
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
   * BACKEND INTEGRATION POINT
   * Set `endpoint` to your API URL (e.g. "https://api.carkhanaa.in/partner-enquiries")
   * and the form will POST JSON to it. While it is null, NOTHING is sent:
   * the form validates, then tells the visitor honestly that online
   * submission isn't connected yet and offers an email fallback.
   * ---------------------------------------------------------------------- */
  const CONFIG = {
    endpoint: null,
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    contactEmail: "hello@carkhanaa.in",
    timeoutMs: 15000
  };

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  root.classList.add("js");

  /* 1. Boot: stagger hero items, then reveal ----------------------------- */
  document.querySelectorAll("[data-hero-item]").forEach((el, i) => el.style.setProperty("--i", i));
  const markLoaded = () => requestAnimationFrame(() => root.classList.add("is-loaded"));
  if (document.readyState === "complete") markLoaded();
  else window.addEventListener("load", markLoaded, { once: true });
  // Never keep content hidden if load is slow (fonts, big images)
  setTimeout(() => root.classList.add("is-loaded"), 1800);

  /* 2. Header: transparent over hero, solid after scroll, hides on fast scroll down */
  const header = document.querySelector("[data-header]");
  const hasHero = !!document.querySelector(".hero, .page-hero");
  let lastY = window.scrollY;
  function onScrollHeader() {
    const y = window.scrollY;
    const solid = !hasHero || y > 40;
    header.classList.toggle("is-scrolled", solid);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > 600 && !document.body.classList.contains("menu-open")) header.classList.add("is-hidden");
    else if (goingUp || y < 600) header.classList.remove("is-hidden");
    lastY = y;
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  // keyboard users: always show header when focus moves into it
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));

  /* 3. Mobile menu: animated overlay, focus trap, Esc to close ------------ */
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  const toggleLabel = toggle && toggle.querySelector(".sr-only");
  let closeTimer;

  function focusables() {
    return [toggle, ...menu.querySelectorAll("a[href], button:not([disabled])")];
  }
  function openMenu() {
    clearTimeout(closeTimer);
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add("is-open")));
    toggle.setAttribute("aria-expanded", "true");
    toggleLabel.textContent = "Close menu";
    document.body.classList.add("menu-open");
    document.body.style.overflow = "hidden";
    header.classList.remove("is-hidden");
    const first = menu.querySelector("a");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 80);
  }
  function closeMenu(returnFocus = true) {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggleLabel.textContent = "Open menu";
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
    closeTimer = setTimeout(() => { menu.hidden = true; }, reduceMotion.matches ? 0 : 600);
    if (returnFocus) toggle.focus({ preventScroll: true });
  }
  if (toggle && menu) {
    toggle.addEventListener("click", () => (toggle.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(false); });
    document.addEventListener("keydown", (e) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
      if (e.key === "Tab") {
        const f = focusables();
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia("(min-width: 1025px)").addEventListener("change", (m) => {
      if (m.matches && toggle.getAttribute("aria-expanded") === "true") closeMenu(false);
    });
  }

  /* 4. Scroll reveals ----------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal, .reveal-img, .steps-row");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    // gentle stagger for siblings revealed together
    revealEls.forEach((el) => {
      const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("reveal")) : [];
      const idx = sibs.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx, 5) * 80 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* 5. Subtle parallax (desktop, motion allowed) -------------------------- */
  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  const wide = window.matchMedia("(min-width: 761px)");
  let ticking = false;
  function updateParallax() {
    ticking = false;
    if (reduceMotion.matches || !wide.matches) { parallaxEls.forEach((el) => (el.style.translate = "")); return; }
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      const offset = (box.top + box.height / 2 - vh / 2) * -speed;
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    });
  }
  if (parallaxEls.length) {
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); } }, { passive: true });
    window.addEventListener("resize", updateParallax);
    updateParallax();
  }

  /* 6. Journey line: draw route then light up each stop ------------------ */
  document.querySelectorAll("[data-journey]").forEach((route) => {
    route.querySelectorAll(".journey__step").forEach((s, i) => s.style.setProperty("--d", i));
    if (!("IntersectionObserver" in window) || reduceMotion.matches) { route.classList.add("is-active"); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { route.classList.add("is-active"); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(route);
  });

  /* 7. Sub-navigation: highlight current chapter ------------------------- */
  const subLinks = [...document.querySelectorAll("[data-subnav] a")];
  if (subLinks.length && "IntersectionObserver" in window) {
    const map = new Map(subLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        subLinks.forEach((a) => { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
        const link = map.get(entry.target.id);
        if (link) { link.classList.add("is-current"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* 8. Partnership enquiry form ------------------------------------------ */
  const form = document.querySelector("[data-partner-form]");
  if (form) initForm(form);

  function initForm(form) {
    const status = form.querySelector("[data-form-status]");
    const summary = form.querySelector("[data-form-summary]");
    const submitBtn = form.querySelector("[type=submit]");
    const submitLabel = submitBtn.querySelector("[data-label]");

    const rules = {
      cafeName: (v) => (v.trim().length >= 2 ? "" : "Please enter your café’s name."),
      contactName: (v) => (v.trim().length >= 2 ? "" : "Please tell us who we should speak to."),
      city: (v) => (v.trim().length >= 2 ? "" : "Please enter the city your café is in."),
      location: (v) => (v.trim().length >= 3 ? "" : "Please add your café’s area or address."),
      phone: (v) => {
        const digits = v.replace(/[\s\-()]/g, "");
        if (!digits) return "Please enter a phone number.";
        return /^(\+91|0)?[6-9]\d{9}$/.test(digits) || /^\+\d{8,15}$/.test(digits)
          ? "" : "Please enter a valid phone number, e.g. 98765 43210.";
      },
      email: (v) => {
        if (!v.trim()) return "Please enter an email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address, e.g. name@yourcafe.in.";
      },
      experience: () => (form.querySelector("input[name=experience]:checked") ? "" : "Please choose the experience you’re interested in."),
      message: (v) => (v.length <= 1000 ? "" : "Please keep your message under 1,000 characters.")
    };

    function fieldWrap(name) { return form.querySelector(`[data-field="${name}"]`); }

    function validateField(name) {
      const wrap = fieldWrap(name);
      if (!wrap) return true;
      const input = form.elements[name];
      const value = input && "value" in input ? input.value : "";
      const msg = rules[name](value || "");
      const err = wrap.querySelector(".field__error");
      if (msg) {
        wrap.setAttribute("data-invalid", "");
        err.textContent = msg;
        wrap.querySelectorAll("input, textarea").forEach((el) => el.setAttribute("aria-invalid", "true"));
      } else {
        wrap.removeAttribute("data-invalid");
        err.textContent = "";
        wrap.querySelectorAll("input, textarea").forEach((el) => el.removeAttribute("aria-invalid"));
      }
      return !msg;
    }

    // validate on blur, re-validate live once a field has shown an error
    Object.keys(rules).forEach((name) => {
      const wrap = fieldWrap(name);
      if (!wrap) return;
      wrap.querySelectorAll("input, textarea").forEach((el) => {
        el.addEventListener(el.type === "radio" ? "change" : "blur", () => {
          if (el.type === "radio" || el.value.trim() || wrap.hasAttribute("data-invalid")) validateField(name);
        });
        el.addEventListener("input", () => { if (wrap.hasAttribute("data-invalid")) validateField(name); });
      });
    });

    const counter = form.querySelector("[data-count]");
    if (counter) form.elements.message.addEventListener("input", (e) => { counter.textContent = e.target.value.length; });

    function setBusy(busy) {
      submitBtn.setAttribute("aria-busy", busy ? "true" : "false");
      submitBtn.disabled = busy;
      submitLabel.textContent = busy ? "Checking your details…" : "Let’s Connect";
    }

    function showStatus(type, title, html) {
      status.hidden = false;
      status.className = `form__status form__status--${type}`;
      status.innerHTML = `<h3>${title}</h3>${html}`;
      status.setAttribute("tabindex", "-1");
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
    }

    function collect() {
      const fd = new FormData(form);
      const labels = { "virtual-drive-thru": "Virtual Drive-Thru", "in-drive": "In-Drive", "car-dine": "Car Dine", multiple: "Multiple experiences" };
      return {
        cafeName: fd.get("cafeName").trim(),
        contactName: fd.get("contactName").trim(),
        city: fd.get("city").trim(),
        location: fd.get("location").trim(),
        phone: fd.get("phone").trim(),
        email: fd.get("email").trim(),
        experience: fd.get("experience"),
        experienceLabel: labels[fd.get("experience")] || fd.get("experience"),
        message: (fd.get("message") || "").trim(),
        source: "carkhanaa.in/for-cafes",
        submittedAt: new Date().toISOString()
      };
    }

    function mailtoFor(d) {
      const body = [
        `Café name: ${d.cafeName}`, `Contact name: ${d.contactName}`, `City: ${d.city}`, `Café location: ${d.location}`,
        `Phone: ${d.phone}`, `Email: ${d.email}`, `Interested experience: ${d.experienceLabel}`, "", d.message ? `Message:\n${d.message}` : ""
      ].join("\n");
      return `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent("Café partnership enquiry: " + d.cafeName)}&body=${encodeURIComponent(body)}`;
    }

    /**
     * submitPartnerEnquiry(data) — the single function to connect to a backend.
     * Resolves { ok: true, connected: boolean } or throws an Error.
     * Test the error state locally by opening the page with ?form=error
     */
    async function submitPartnerEnquiry(data) {
      if (new URLSearchParams(location.search).get("form") === "error") {
        await wait(900);
        throw new Error("Simulated network error");
      }
      if (!CONFIG.endpoint) {
        await wait(700); // brief pause so the loading state is perceivable
        return { ok: true, connected: false };
      }
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), CONFIG.timeoutMs);
      try {
        const res = await fetch(CONFIG.endpoint, { method: CONFIG.method, headers: CONFIG.headers, body: JSON.stringify(data), signal: ctrl.signal });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        return { ok: true, connected: true };
      } finally { clearTimeout(t); }
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.hidden = true;
      const results = Object.keys(rules).map((n) => [n, validateField(n)]);
      const invalid = results.filter(([, ok]) => !ok).map(([n]) => n);
      if (invalid.length) {
        summary.hidden = false;
        summary.textContent = invalid.length === 1 ? "One field needs your attention." : `${invalid.length} fields need your attention.`;
        const first = fieldWrap(invalid[0]).querySelector("input, textarea");
        first.focus();
        return;
      }
      summary.hidden = true;
      const data = collect();
      setBusy(true);
      try {
        const result = await submitPartnerEnquiry(data);
        if (result.connected) {
          showStatus("success", "Thank you — your enquiry has been received.",
            `<p>We’ll be in touch at ${escapeHtml(data.email)}.</p>`);
          form.reset();
          if (counter) counter.textContent = "0";
        } else {
          showStatus("success", "Your details are ready — online submission is coming soon.",
            `<p>Thanks, ${escapeHtml(data.contactName.split(" ")[0])}. Everything looks good, but this form isn’t connected yet, so <strong>nothing has been sent to Carkhanaa</strong>.</p>
             <p>To reach us now, send your details by email — we’ve filled them in for you.</p>
             <a class="link-arrow" href="${mailtoFor(data)}">Email your enquiry to ${CONFIG.contactEmail} ${arrowSvg()}</a>`);
        }
      } catch (err) {
        console.warn("[Carkhanaa] Enquiry submission failed:", err);
        showStatus("error", "We couldn’t send your enquiry.",
          `<p>Something went wrong on our side and your details weren’t sent. Your answers are still in the form, so you can try again in a moment.</p>
           <a class="link-arrow" href="${mailtoFor(data)}">Or email ${CONFIG.contactEmail} instead ${arrowSvg()}</a>`);
      } finally {
        setBusy(false);
      }
    });
  }

  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function arrowSvg() {
    return '<svg class="btn__arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M3 10h13M11 4.5 16.5 10 11 15.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
})();
