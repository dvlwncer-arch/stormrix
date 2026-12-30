// Stormrix site behaviour. No dependencies, no network calls except the same-origin build manifest.
// All text inserted from data uses textContent (never innerHTML).
"use strict";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- theme ---------- */
function storedTheme() {
  try { return localStorage.getItem("epico-theme"); } catch { return null; }
}
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $$("[data-theme-toggle]").forEach(b => b.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme"));
  $$("img[data-theme-src-dark]").forEach(img => { img.src = img.dataset["themeSrc" + (t === "dark" ? "Dark" : "Light")]; });
}
applyTheme(storedTheme() || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-theme-toggle]");
  if (!btn) return;
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  // Circular wipe from the toggle (View Transitions); instant without support or with reduced motion.
  if (document.startViewTransition && !reduced) {
    const r = btn.getBoundingClientRect();
    document.documentElement.style.setProperty("--wx", r.left + r.width / 2 + "px");
    document.documentElement.style.setProperty("--wy", r.top + r.height / 2 + "px");
    document.startViewTransition(() => applyTheme(next));
  } else applyTheme(next);
  try { localStorage.setItem("epico-theme", next); } catch { /* private mode: theme just isn't remembered */ }
});

/* ---------- comparison slider: mouse, touch, keyboard ---------- */
$$("[data-compare]").forEach(frame => {
  const top = $(".compare-top", frame), handle = $(".compare-handle", frame);
  let pct = 50;
  const set = p => {
    pct = Math.max(0, Math.min(100, p));
    top.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = pct + "%";
    handle.setAttribute("aria-valuenow", Math.round(pct));
    handle.setAttribute("aria-valuetext", `${Math.round(pct)}% light`);
  };
  const fromEvent = e => { const r = frame.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  let dragging = false;
  frame.addEventListener("pointerdown", e => { dragging = true; frame.setPointerCapture(e.pointerId); fromEvent(e); });
  frame.addEventListener("pointermove", e => dragging && fromEvent(e));
  frame.addEventListener("pointerup", () => { dragging = false; });
  frame.addEventListener("pointercancel", () => { dragging = false; });
  handle.addEventListener("keydown", e => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") set(pct - step);
    else if (e.key === "ArrowRight") set(pct + step);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(100);
    else return;
    e.preventDefault();
  });
  set(50);
});

/* ---------- feature tour: ARIA tabs with roving focus ---------- */
$$('[role="tablist"]').forEach(list => {
  const tabs = $$('[role="tab"]', list);
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (n) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
      if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
      if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
});

/* ---------- Island preview ---------- */
$$("[data-island]").forEach(b => b.addEventListener("click", () => {
  b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true");
}));

/* ---------- Pico look picker (radio group) ---------- */
(function pico() {
  const pico = $("[data-pico]"), choices = $$("[data-pico-choice]");
  if (!pico) return;
  const pick = (btn, focus) => {
    choices.forEach(c => { const on = c === btn; c.setAttribute("aria-checked", on); c.tabIndex = on ? 0 : -1; });
    pico.dataset.pico = btn.dataset.picoChoice;
    if (focus) btn.focus();
  };
  choices.forEach((c, i) => {
    c.addEventListener("click", () => pick(c));
    c.addEventListener("keydown", e => {
      const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (n) { e.preventDefault(); pick(choices[(i + n + choices.length) % choices.length], true); }
    });
  });
})();

/* ---------- Live preview: a clearly labelled, scripted simulation ---------- */
(function live() {
  const box = $("[data-live]");
  if (!box) return;
  const line = $(".live-line", box), btn = $("[data-live-play]", box);
  const script = [
    ["Simulation · You", "Hey Stormrix, how much free space is on my C drive?"],
    ["Simulation · Stormrix", "Let me measure. You have plenty of room on the system drive."],
    ["Simulation", "Microphone off. Nothing was recorded."]
  ];
  let timer = null;
  btn.addEventListener("click", () => {
    clearTimeout(timer);
    let i = 0;
    box.classList.add("playing");
    btn.disabled = true;
    const next = () => {
      if (i >= script.length) { box.classList.remove("playing"); btn.disabled = false; btn.textContent = "Play again"; return; }
      line.textContent = `${script[i][0]}: “${script[i][1]}”`;
      i++;
      timer = setTimeout(next, reduced ? 1200 : 2200);
    };
    next();
  });
})();

/* ---------- Beta page: show only builds whose checksum was verified at publish time ---------- */
(async function builds() {
  const host = $("[data-builds]");
  if (!host || location.protocol === "file:") return;   // folder copy: keep the cards built into the page
  const empty = () => { host.replaceChildren(); const p = document.createElement("p"); p.className = "notice";
    p.textContent = "No beta build is available yet. A download will appear here only after a build has passed testing and its SHA-256 checksum is published."; host.append(p); };
  try {
    const res = await fetch("downloads/manifest.json", { cache: "no-store" });
    if (!res.ok) return;   // keep the built-in cards
    const data = await res.json();
    const ok = (data.builds || []).filter(b =>
      typeof b.file === "string" && /^[\w.-]+\.(zip|exe|msix)$/.test(b.file) &&
      typeof b.sha256 === "string" && /^[a-f0-9]{64}$/.test(b.sha256) && b.verified === true);
    if (!ok.length) return empty();
    host.replaceChildren();
    ok.forEach(b => {
      const card = document.createElement("div"); card.className = "build";
      const h = document.createElement("h3"); h.textContent = `Stormrix ${String(b.version || "").slice(0, 20)}`;
      const a = document.createElement("a"); a.className = "btn primary"; a.href = "downloads/" + b.file; a.textContent = "Download " + b.file;
      const p = document.createElement("p"); p.textContent = "SHA-256: ";
      const c = document.createElement("code"); c.textContent = b.sha256; p.append(c);
      const meta = document.createElement("p"); meta.className = "fine";
      meta.textContent = [typeof b.size_mb === "number" ? `${b.size_mb} MB` : "", String(b.notes || "").slice(0, 160)].filter(Boolean).join(" · ");
      a.setAttribute("download", "");
      card.append(h, meta, a, p); host.append(card);
    });
  } catch { /* keep the built-in cards */ }
})();

/* ---------- loading states for images ---------- */
$$("main img").forEach(img => {
  if (img.complete && img.naturalWidth) return;
  img.classList.add("loading");
  img.addEventListener("load", () => { img.classList.remove("loading"); img.classList.add("loaded"); }, { once: true });
  img.addEventListener("error", () => {   // broken asset: keep the space, show the alt text
    img.classList.remove("loading");
    const p = document.createElement("p"); p.className = "notice"; p.textContent = "Image unavailable: " + img.alt;
    img.replaceWith(p);
  }, { once: true });
});

/* ---------- sticky mobile CTA appears after the first screen ---------- */
(function mobileCta() {
  const bar = $("[data-mobile-cta]");
  if (!bar) return;
  const onScroll = () => bar.classList.toggle("show", scrollY > innerHeight * 0.6);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* ---------- feedback form: inline errors, loading state, safe submit ---------- */
(function feedback() {
  const form = $("[data-feedback]");
  if (!form) return;
  if (location.protocol === "file:") {   // opened from a folder: there is no server to store feedback
    const n = document.createElement("p"); n.className = "notice";
    n.textContent = "You're viewing a copy of this site from a folder, so the feedback form is off. The contact page says where to write.";
    form.replaceWith(n);
    return;
  }
  const summary = $(".form-summary", form), btn = $("button[type=submit]", form);
  if (new URLSearchParams(location.search).get("error")) {
    summary.hidden = false; summary.textContent = "Some fields need attention. Please check the form and try again.";
  }
  const show = errors => {
    ["email", "message", "consent"].forEach(k => {
      const input = form.elements[k], el = document.getElementById("e-" + k);
      if (errors[k]) { input.setAttribute("aria-invalid", "true"); el.hidden = false; el.textContent = errors[k]; }
      else { input.removeAttribute("aria-invalid"); el.hidden = true; el.textContent = ""; }
    });
    const keys = Object.keys(errors);
    summary.hidden = !keys.length;
    if (keys.length) {
      summary.textContent = keys.length === 1 ? "1 field needs attention." : `${keys.length} fields need attention.`;
      form.elements[keys[0]].focus();        // straight to the first one to fix; the summary is read out by itself
    }
    return !keys.length;
  };
  const check = () => {
    const e = {}, msg = form.elements.message.value.trim(), email = form.elements.email.value.trim();
    if (msg.length < 10) e.message = "Please write at least 10 characters.";
    else if (msg.length > 2000) e.message = "Please keep it under 2,000 characters.";
    if (email && !/^[^@\s]{1,64}@[^@\s]{1,120}\.[A-Za-z]{2,24}$/.test(email)) e.email = "That email address doesn't look right.";
    if (!form.elements.consent.checked) e.consent = "Please agree so we can store your feedback.";
    return e;
  };
  let sending = false;
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (sending || !show(check())) return;          // no duplicate submissions
    sending = true; btn.setAttribute("aria-busy", "true"); $(".label", btn).textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", headers: { "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(form)) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { location.href = "thanks.html"; return; }
      if (data.errors) show(data.errors);
      else { summary.hidden = false; summary.textContent = data.error || "Something went wrong. Please try again."; summary.focus(); }
    } catch {
      summary.hidden = false; summary.textContent = "Couldn't reach the server. Check your connection and try again."; summary.focus();
    } finally {
      sending = false; btn.removeAttribute("aria-busy"); $(".label", btn).textContent = "Send feedback";
    }
  });
})();


/* ---------- toast stack (max 3) ---------- */
function toast(text, action) {
  const host = $(".toasts");
  if (!host) return;
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  const span = document.createElement("span"); span.textContent = text; t.append(span);
  if (action) { const b = document.createElement("button"); b.type = "button"; b.textContent = action.label;
    b.addEventListener("click", () => { action.run(); close(); }); t.append(b); }
  const close = () => { t.classList.add("out"); setTimeout(() => t.remove(), reduced ? 0 : 300); };
  host.append(t);
  while (host.children.length > 3) host.firstElementChild.remove();
  setTimeout(close, 4500);
}

/* ---------- headline decode (screen readers get the final text at once) ---------- */
(function decode() {
  const em = $(".hero h1 em");
  if (!em || reduced) return;
  const final = em.textContent, glyphs = "abcdefghijkmnopqrstuvwxyz";
  const h1 = em.closest("h1");
  h1.setAttribute("aria-label", Array.from(h1.childNodes, n => n.nodeName === "BR" ? " " : n.textContent).join("").replace(/\s+/g, " ").trim());
  const t0 = performance.now(), dur = 700;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), fixed = Math.floor(p * final.length);
    em.textContent = final.slice(0, fixed) + Array.from(final.slice(fixed), c => c === " " || c === "." ? c : glyphs[Math.random() * glyphs.length | 0]).join("");
    if (p < 1) requestAnimationFrame(step); else em.textContent = final;
  };
  setTimeout(() => requestAnimationFrame(step), 250);
})();

/* ---------- reveal on scroll + odometers ---------- */
(function reveal() {
  const targets = $$("main > section:not(.hero) .section-head, .home h2, .rows li, .flip-body, .odo-card, .preview, .deck, .compare-frame, .facts li, table, details");
  const odos = $$("[data-odo]");
  const roll = el => {
    const v = parseFloat(el.dataset.odo), dec = +(el.dataset.decimals || 0), suffix = el.dataset.suffix || "";
    const str = v.toFixed(dec);
    el.textContent = "";
    for (const ch of str) {
      if (!/\d/.test(ch)) { el.append(ch); continue; }
      const d = document.createElement("span"); d.className = "digit"; d.setAttribute("aria-hidden", "true");
      const reel = document.createElement("span"); reel.className = "reel";
      for (let i = 0; i <= 9; i++) { const n = document.createElement("span"); n.textContent = i; reel.append(n); }
      d.append(reel); el.append(d);
      requestAnimationFrame(() => requestAnimationFrame(() => { reel.style.transform = `translateY(-${+ch}em)`; }));
    }
    if (suffix) el.append(suffix);
    const sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = el.getAttribute("aria-label"); el.append(sr);
  };
  if (reduced || !("IntersectionObserver" in window)) {
    odos.forEach(el => { el.textContent = (+el.dataset.odo).toFixed(+(el.dataset.decimals || 0)) + (el.dataset.suffix || ""); });
    return;
  }
  targets.forEach(t => t.classList.add("reveal"));
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    io.unobserve(en.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  targets.forEach(t => io.observe(t));
  const io2 = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { roll(en.target); io2.unobserve(en.target); }
  }), { threshold: 0.6 });
  odos.forEach(o => io2.observe(o));
})();

/* ---------- depth carousel ---------- */
(function deck() {
  const deck = $("[data-deck]");
  if (!deck) return;
  const cards = $$(".deck-card", deck), count = $(".deck-count");
  let cur = 0;
  const layout = () => {
    cards.forEach((c, i) => {
      let pos = i - cur;
      if (pos > cards.length / 2) pos -= cards.length;
      if (pos < -cards.length / 2) pos += cards.length;
      c.dataset.pos = pos;
      const a = Math.abs(pos);
      c.style.transform = `translateX(calc(-50% + ${pos * 22}%)) translateZ(${-a * 160}px) rotateY(${-pos * 8}deg)`;
      c.style.opacity = a > 1 ? 0 : 1 - a * 0.45;
      c.style.zIndex = 10 - a;
      c.style.filter = a ? "saturate(.7) brightness(.92)" : "none";
      c.setAttribute("aria-hidden", a ? "true" : "false");
      c.querySelector("img").loading = "eager";
    });
    count.textContent = `${cur + 1} of ${cards.length}`;
  };
  const go = d => { cur = (cur + d + cards.length) % cards.length; layout(); };
  $("[data-deck-prev]").addEventListener("click", () => go(-1));
  $("[data-deck-next]").addEventListener("click", () => go(1));
  deck.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  cards.forEach((c, i) => c.addEventListener("click", () => { if (i !== cur) { cur = i; layout(); } }));
  let x0 = null;
  deck.addEventListener("pointerdown", e => { x0 = e.clientX; });
  deck.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(e.clientX < x0 ? 1 : -1); x0 = null; });
  layout();
})();

/* ---------- tasks preview: swipe actions, check draw, delete collapse, undo ---------- */
(function tasks() {
  const list = $("[data-tasks]");
  if (!list) return;
  const original = list.cloneNode(true);   // pristine copy of this page's own markup
  const complete = li => {
    li.classList.toggle("done");
    toast(li.classList.contains("done") ? "Task completed" : "Task reopened");
  };
  const remove = li => {
    li.classList.add("gone");
    const restore = () => li.classList.remove("gone");
    toast("Task deleted", { label: "Undo", run: restore });
  };
  const wire = () => $$(".task", list).forEach(li => {
    const row = $(".task-row", li);
    $("[data-done]", li).addEventListener("click", e => { e.stopPropagation(); complete(li); });
    $("[data-del]", li).addEventListener("click", e => { e.stopPropagation(); remove(li); });
    row.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); complete(li); }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(li); }
    });
    let x0 = null, dx = 0;
    row.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; x0 = e.clientX; dx = 0; row.classList.add("dragging"); row.setPointerCapture(e.pointerId); });
    row.addEventListener("pointermove", e => {
      if (x0 === null) return;
      dx = Math.max(-140, Math.min(140, e.clientX - x0));
      row.style.transform = `translateX(${dx}px)`;
      row.classList.toggle("swipe-right", dx > 40); row.classList.toggle("swipe-left", dx < -40);
    });
    const end = () => {
      if (x0 === null) return;
      row.classList.remove("dragging", "swipe-right", "swipe-left"); row.style.transform = "";
      if (dx > 80) complete(li); else if (dx < -80) remove(li);
      x0 = null;
    };
    row.addEventListener("pointerup", end); row.addEventListener("pointercancel", end);
  });
  wire();
  $("[data-tasks-reset]").addEventListener("click", () => { list.replaceChildren(...original.cloneNode(true).children); wire(); toast("List reset"); });
})();

/* ---------- pointer-driven polish (skipped with reduced motion or touch-only) ---------- */
(function pointerPolish() {
  if (reduced || !matchMedia("(hover: hover)").matches) return;
  // primary buttons lean toward the pointer
  $$(".btn.primary").forEach(b => {
    b.classList.add("magnetic");
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transform = `translate(${x}px, ${y}px) scale(1.04)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
  // hero screenshot tilts gently with the pointer
  const shot = $(".hero-shot img");
  if (shot) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 4}deg)`;
    });
    hero.addEventListener("pointerleave", () => { shot.style.transform = ""; });
  }
})();

/* ---------- scroll progress ---------- */
(function progress() {
  if (reduced) return;
  const bar = document.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update();
})();
