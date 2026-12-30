// The home page's toys. Nothing is loaded from elsewhere, nothing is stored. Made-up numbers are labelled on the page.
"use strict";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(f => setTimeout(f, still ? Math.min(ms, 60) : ms));
const again = (el, name) => { el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); };
const art = id => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("viewBox", "0 0 100 100"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "img/cast.svg#" + id); s.append(u); return s; };

/* ---------- every Ghost looks at the pointer ---------- */
if (!still) addEventListener("pointermove", e => $$(".ghost").forEach(g => {
  const r = g.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .5), far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 260);
  const go = (part, x, y) => $(part, g).setAttribute("transform", `translate(${(dx / far * x * k).toFixed(2)} ${(dy / far * y * k).toFixed(2)})`);
  go(".face", 1.6, 1.2); go(".eyes", 3.2, 2);
}), { passive: true });

/* ---------- 1. throw the problems at Ghost ---------- */
(function hero() {
  const box = $("#hero"), ghost = $("[data-ghost]"), bubble = $("[data-bubble]"), title = $("#hero-title"), redo = $("[data-again]"), hint = $("[data-hint]");
  const TASTE = {
    lag: "Mmm, lag. Stormrix measures your processor, memory and disk, then names the app that’s hogging them.",
    heat: "Spicy! Stormrix finds what keeps your fans screaming.",
    full: "So full. Stormrix shows what’s eating your space, biggest first.",
    mute: "Crunchy. Stormrix checks your sound step by step until you hear something.",
    crash: "Bitter. Stormrix reads what Windows wrote down when it crashed, and explains it." };
  const mons = $$(".mon").map((el, i) => ({ el, kind: el.dataset.kind, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 50, held: false, gone: false, pull: 0, nap: i * 40 }));
  let W = 0, H = 0, solids = [], words = [], mouth = { x: 0, y: 0, r: 0 }, running = false, eaten = 0, last = 0;

  function measure() {
    const b = box.getBoundingClientRect(), at = el => { const r = el.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, el }; };
    W = b.width; H = b.height;
    words = $$("svg.w", title).map(at).map(s => ({ ...s, y: s.y + s.h * .3, h: s.h * .44 })); solids = W < 860 ? [] : $$(".lede, .btn", box).filter(e => !e.hidden).map(at);
    const g = at(ghost); mouth = { x: g.x + g.w / 2, y: g.y + g.h * .47, r: g.w * .3 };
    mons.forEach(m => { m.r = m.el.offsetWidth / 2; });
  }
  const put = m => { m.el.style.transform = `translate(${(m.x - m.r).toFixed(1)}px, ${(m.y - m.r).toFixed(1)}px) rotate(${m.a.toFixed(1)}deg) scale(${(1 - m.pull * .75).toFixed(3)})`; };
  function start() {
    measure(); eaten = 0;
    const phone = W < 860, from = phone ? .1 : .4, to = phone ? .9 : .66;
    mons.forEach((m, i) => { Object.assign(m, { x: W * (from + (to - from) * i / 4), y: still ? H - m.r - (phone ? 330 : 10) - (i % 2) * (phone ? 90 : 0) : -m.r - 60 - i * 130, vx: (i - 2) * 30, vy: 0, a: 0, va: (i - 2) * 40, gone: false, pull: 0, held: false, thrown: false }); m.el.classList.remove("eaten"); put(m); });
    if (still && !phone) mons.forEach((m, i) => { m.x = W * (.4 + .075 * i); put(m); });
  }

  function step(dt) {
    let hungry = false;
    for (const m of mons) {
      if (m.gone) continue;
      const mx = mouth.x - m.x, my = mouth.y - m.y, far = Math.hypot(mx, my);
      if (m.pull > 0) {                                      // on its way in
        m.pull = Math.min(1, m.pull + dt * 3.2); m.x += mx * Math.min(1, dt * 9); m.y += my * Math.min(1, dt * 9); m.a += 600 * dt; hungry = true;
        if (m.pull >= 1) swallow(m); else put(m);
        continue;
      }
      if (far < mouth.r * 2.4 && (m.held || m.thrown)) hungry = true;
      if (m.held) { if (far < mouth.r) { m.held = false; m.pull = .01; } put(m); continue; }
      if (m.thrown && far < mouth.r * 1.15) { m.pull = .01; continue; }
      if (far < mouth.r * 1.5 + m.r * .5 && !m.thrown) { const v = (m.vx * mx + m.vy * my) / far; m.x -= mx / far * 3; if (v > 0) { m.vx -= 1.5 * v * mx / far; m.vy -= 1.5 * v * my / far; } }     // he only eats what you give him
      if (m.thrown && Math.hypot(m.vx, m.vy) > 500) for (const s of words) if (m.x > s.x && m.x < s.x + s.w && m.y > s.y && m.y < s.y + s.h && s.el !== m.hit) { m.hit = s.el; s.el.style.setProperty("--tip", (m.vx > 0 ? 3 : -3) + "deg"); again(s.el, "bump"); }
      m.vy += 1900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt;
      const floor = H - m.r * .92 - 8;
      if (m.y > floor) { m.y = floor; if (m.vy > 90) { m.vy *= -.52; m.va = m.vx * .8; } else { m.vy = 0; if (Math.abs(m.vx) < 160) m.thrown = false; } m.hit = null; m.vx *= .97; m.va *= .9; m.a *= .94; }
      if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx) * .75; } else if (m.x > W - m.r) { m.x = W - m.r; m.vx = -Math.abs(m.vx) * .75; }
      for (const s of solids) {
        const cx = Math.max(s.x, Math.min(m.x, s.x + s.w)), cy = Math.max(s.y, Math.min(m.y, s.y + s.h)), nx = m.x - cx, ny = m.y - cy, d = Math.hypot(nx, ny), R = m.r * .86;
        if (d >= R || (d === 0)) { if (d === 0 && R) m.vy -= 60; continue; }
        const ux = nx / d, uy = ny / d, v = m.vx * ux + m.vy * uy;
        m.x += ux * (R - d); m.y += uy * (R - d);
        if (v < 0) { m.vx -= 1.6 * v * ux; m.vy -= 1.6 * v * uy; m.va = m.vx * .8; }
      }
      if (--m.nap < 0 && m.vy === 0) { m.nap = 90 + Math.random() * 260; m.vy = -330 - Math.random() * 260; m.vx += (Math.random() - .5) * 260; }      // a little hop by itself
    }
    for (let i = 0; i < mons.length; i++) for (let j = i + 1; j < mons.length; j++) {
      const a = mons[i], b = mons[j];
      if (a.gone || b.gone || a.pull || b.pull) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, need = (a.r + b.r) * .86;
      if (d >= need) continue;
      const ux = dx / d, uy = dy / d, half = (need - d) / 2, rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      if (!a.held) { a.x -= ux * half; a.y -= uy * half; } if (!b.held) { b.x += ux * half; b.y += uy * half; }
      if (rel < 0) { if (!a.held) { a.vx += rel * .8 * ux; a.vy += rel * .8 * uy; } if (!b.held) { b.vx -= rel * .8 * ux; b.vy -= rel * .8 * uy; } }
    }
    mons.forEach(m => m.gone || m.pull || put(m));
    ghost.classList.toggle("open", hungry);
  }
  function swallow(m) {
    if (m.gone) return;
    const had = document.activeElement === m.el;
    m.gone = true; m.pull = 0; m.el.classList.add("eaten"); eaten++;
    ghost.classList.remove("open"); again(ghost, "gulp"); setTimeout(() => ghost.classList.remove("gulp"), 600);
    bubble.textContent = TASTE[m.kind];
    hint.textContent = eaten < 5 ? `${eaten} down, ${5 - eaten} to go.` : "That’s all of them.";
    if (eaten < 5) { if (had) mons.find(o => !o.gone).el.focus({ preventScroll: true }); return; }
    setTimeout(() => {
      box.style.setProperty("--fx", mouth.x + "px"); box.style.setProperty("--fy", mouth.y + "px"); box.classList.add("fixed");
      epicoWrite(title, "All fixed.|Burp."); redo.hidden = false; if (had) redo.focus({ preventScroll: true }); measure();
    }, still ? 0 : 900);
  }
  redo.addEventListener("click", () => {
    box.classList.remove("fixed"); redo.hidden = true; bubble.textContent = "More? Yes please."; hint.textContent = "Throw the problems at Ghost.";
    epicoWrite(title, "Your PC is|being weird."); start(); mons[0].el.focus({ preventScroll: true });
  });

  mons.forEach(m => {
    let trail = [], moved = 0, dx = 0, dy = 0;
    const spot = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    m.el.addEventListener("pointerdown", e => { if (e.button) return; m.el.setPointerCapture(e.pointerId); const [x, y] = spot(e); dx = m.x - x; dy = m.y - y; moved = 0; trail = [[x, y, e.timeStamp]]; m.held = true; m.vx = m.vy = 0; });
    m.el.addEventListener("pointermove", e => {
      if (!m.held) return;
      const [x, y] = spot(e); moved += Math.hypot(x - trail[trail.length - 1][0], y - trail[trail.length - 1][1]);
      trail.push([x, y, e.timeStamp]); if (trail.length > 6) trail.shift();
      m.x = Math.max(0, Math.min(W, x + dx)); m.y = Math.max(0, Math.min(H, y + dy)); m.a = (x - trail[0][0]) * .25; put(m);
    });
    const drop = e => {
      if (!m.held) return;
      m.held = false;
      const [a, b] = [trail[0], trail[trail.length - 1]], ms = Math.max(16, e.timeStamp - a[2]), cap = v => Math.max(-2600, Math.min(2600, v));
      m.vx = cap((b[0] - a[0]) / ms * 1000); m.vy = cap((b[1] - a[1]) / ms * 1000); m.va = m.vx * .5; m.thrown = true;
      if (still && Math.hypot(m.x - mouth.x, m.y - mouth.y) < mouth.r * 1.6) swallow(m);
    };
    m.el.addEventListener("pointerup", drop); m.el.addEventListener("pointercancel", drop);
    m.el.addEventListener("click", e => { if (moved > 8 && e.detail) return; if (still) swallow(m); else if (!m.gone) { m.held = false; m.pull = .01; } });       // a tap or Enter does it too
  });

  function frame(now) {
    if (!running) return;
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    step(dt / 2); step(dt / 2);
    requestAnimationFrame(frame);
  }
  const wake = on => { if (still || on === running) return; running = on; if (on) { last = performance.now(); requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => wake(e.isIntersecting && !document.hidden)).observe(box);
  document.addEventListener("visibilitychange", () => wake(!document.hidden && scrollY < innerHeight));
  addEventListener("resize", () => { measure(); mons.forEach(m => { m.x = Math.min(m.x, W - m.r); }); });
  start(); addEventListener("load", measure);
})();

/* ---------- 2. who did it? ---------- */
(function game() {
  const CASES = [
    { says: "“My game stutters every few seconds.”", who: 1, apps: [["Browser", 12, 31, 3], ["Game launcher", 22, 9, 97], ["Music", 2, 4, 1], ["Chat", 4, 7, 2]],
      why: "Got it. The launcher is updating another game and keeps your disk at 97%, so yours has to wait. Pause the update." },
    { says: "“Every click takes ages.”", who: 0, apps: [["Browser, 64 tabs", 9, 81, 6], ["Photo editor", 3, 6, 1], ["Antivirus", 8, 4, 11], ["Music", 2, 3, 1]],
      why: "Yes. 64 open tabs hold most of your memory, so Windows keeps moving things to the disk. Close a few." },
    { says: "“My laptop sounds like a hair dryer.”", who: 2, apps: [["Chat", 3, 8, 1], ["Browser", 11, 28, 2], ["Video export", 96, 17, 9], ["Cloud backup", 5, 3, 34]],
      why: "That’s the one. The export uses 96% of the processor, and that heat has to go somewhere. It will calm down when it’s done." }];
  const host = $("[data-suspects]"), verdict = $("[data-verdict]"), says = $("[data-says]"), next = $("[data-next]");
  let n = 0, solved = false, seen = false;
  function show() {
    const c = CASES[n]; solved = false; next.hidden = true; says.textContent = c.says; verdict.textContent = "Watch the bars, then pick the one that’s guilty.";
    host.replaceChildren(...c.apps.map(([name, ...v], i) => {
      const b = document.createElement("button"), t = document.createElement("b"); b.type = "button"; t.textContent = name; b.append(t);
      ["Processor", "Memory", "Disk"].forEach((label, k) => { const m = document.createElement("span"), bar = document.createElement("i"); m.className = "meter"; m.append(`${label} ${v[k]}%`, bar); bar.style.setProperty("--v", v[k]); bar.base = v[k]; b.append(m); });
      b.addEventListener("click", () => {
        if (solved) return;
        if (i !== c.who) { again(b, "no"); verdict.textContent = `Not ${name.split(",")[0]}. Its highest bar is only ${Math.max(...v)}%.`; return; }
        solved = true; b.classList.add("guilty"); verdict.textContent = c.why; next.hidden = false; next.textContent = n < CASES.length - 1 ? "Next case" : "Play again";
      });
      return b;
    }));
  }
  next.addEventListener("click", () => { n = (n + 1) % CASES.length; show(); $("button", host).focus({ preventScroll: true }); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(host);
  if (!still) setInterval(() => { if (seen && !document.hidden) $$(".meter i", host).forEach(b => b.style.setProperty("--v", Math.max(1, Math.min(99, b.base + (Math.random() - .5) * 7)))); }, 700);
  show();
})();

/* ---------- 3. it worked on Monday ---------- */
(function week() {
  const host = $("[data-week]"), bar = $("input", host), days = $$(".days li", host), track = $(".track", host), rider = $(".rider", host), found = $("[data-found]");
  const CRASH = [0, 0, 0, 3, 2, 4, 3], DID = { 1: ["Photo app installed"], 3: ["Graphics driver updated", true], 5: ["Browser updated"] };
  const SAY = ["Monday. All good.", "Tuesday. A new photo app. Still no crashes.", "Wednesday. Quiet.", "Thursday. A new graphics driver, and three crashes the same day.", "Friday. Two more.", "Saturday. The browser changed too, but the crashes were already here.", "It’s the driver from Thursday. Stormrix points at it and opens the right place to put the old one back."];
  let shown = -1, before = 0;
  function move() {
    const v = +bar.value, day = Math.round(v);
    track.style.setProperty("--at", v / 6); rider.style.rotate = `${Math.max(-18, Math.min(18, (v - before) * 60))}deg`; before = v;
    clearTimeout(move.rest); move.rest = setTimeout(() => { rider.style.rotate = "0deg"; }, 120);
    bar.setAttribute("aria-valuetext", SAY[day]);
    if (day === shown) return;
    days.forEach((li, i) => {
      const pile = $(".pile", li), did = $(".did", li), on = i <= day;
      if (on && !li.on) { for (let k = 0; k < CRASH[i]; k++) { const s = art("crash"); s.style.animationDelay = k * 90 + "ms"; pile.append(s); } if (DID[i]) { const e = document.createElement("em"); e.textContent = DID[i][0]; if (DID[i][1]) e.className = "bad"; did.append(e); } }
      if (!on && li.on) { pile.replaceChildren(); did.replaceChildren(); }
      li.on = on;
    });
    if (shown >= 0) found.textContent = SAY[day];
    shown = day;
  }
  bar.addEventListener("input", move); move();
})();

/* ---------- 4. say it, it's done ---------- */
(function overdrive() {
  const desk = $("[data-desk]"), isle = $("[data-isle]"), hand = $(".hand", desk), first = $("[data-first]"), me = $("[data-me]"), typed = $("[data-type]"), t = n => $(`[data-t="${n}"]`, desk);
  let run = 0;
  const go = async (el) => {
    const d = desk.getBoundingClientRect(), r = el.getBoundingClientRect();
    hand.style.setProperty("--hx", r.left - d.left + r.width * .5 + "px"); hand.style.setProperty("--hy", r.top - d.top + r.height * .5 + "px"); await wait(620);
    hand.style.setProperty("--hs", .75); await wait(130); hand.style.setProperty("--hs", 1); await wait(120);
  };
  const reset = () => { first.hidden = true; me.textContent = typed.textContent = ""; $$(".on", desk).forEach(e => e.classList.remove("on")); };
  async function act(job, button) {
    const mine = ++run, ok = () => mine === run;
    $$("[data-job]").forEach(b => b.setAttribute("aria-pressed", b === button)); reset();
    desk.classList.add("busy"); desk.dataset.show = ""; isle.textContent = button.textContent; await wait(700); if (!ok()) return;
    desk.classList.remove("busy"); desk.dataset.show = job; await wait(560); if (!ok()) return;
    if (job === "song") {
      isle.textContent = "Opening Liked songs"; await go(t("liked")); if (!ok()) return; t("liked").classList.add("on"); $(".songs", desk).classList.add("on");
      isle.textContent = "Pressing play"; await go(t("play")); if (!ok()) return; t("play").classList.add("on"); $(".eq", desk).classList.add("on"); isle.textContent = "Playing";
    } else if (job === "big") {
      isle.textContent = "Making it bigger"; await go(t("knob")); if (!ok()) return; $(".page", desk).classList.add("on"); await wait(600); if (ok()) isle.textContent = "Better?";
    } else {
      isle.textContent = "Writing to Sam"; await go(t("box"));
      for (const ch of "Running late, sorry!") { if (!ok()) return; typed.textContent += ch; await wait(38); }
      if (!ok()) return; isle.textContent = "Send it?"; first.hidden = false;
    }
  }
  $$("[data-job]").forEach(b => { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => act(b.dataset.job, b)); });
  $("[data-yes]").addEventListener("click", async () => { const mine = ++run; first.hidden = true; $('[data-job="late"]').focus({ preventScroll: true }); await go(t("send")); if (mine !== run) return; me.textContent = typed.textContent; typed.textContent = ""; isle.textContent = "Sent"; });
  $("[data-no]").addEventListener("click", () => { run++; reset(); $('[data-job="late"]').focus({ preventScroll: true }); isle.textContent = "Okay, not sent"; });
})();

/* ---------- 5. pull the plug ---------- */
(function plug() {
  const room = $("#plug"), wall = $(".wall", room), top = $("[data-plug]"), line = $(".cable path", room), say = $("[data-plugsay]"), talk = $("[data-talk]"), answer = $("[data-a]");
  const TEXT = "Your fan is loud because something is working hard. Want me to check what it is?";
  let x = 0, y = 0, held = null, moved = 0, off = false, run = 0;
  const base = () => ({ x: top.offsetLeft + top.offsetWidth, y: wall.offsetHeight / 2 });
  function draw() {
    const b = base(), x1 = b.x + x - 6, y1 = b.y + y, x2 = wall.offsetWidth + 120, y2 = wall.offsetHeight * .72, sag = Math.max(60, (x2 - x1) * .45);
    top.style.setProperty("--tx", x + "px"); top.style.setProperty("--out", Math.min(1, x / 60).toFixed(2)); top.style.setProperty("--ty", y + "px"); top.style.setProperty("--rot", (y * .06).toFixed(1) + "deg");
    line.setAttribute("d", `M${x1} ${y1} C${x1 + sag} ${y1 + y * .2}, ${x2 - sag} ${y2 + 40}, ${x2} ${y2}`);
  }
  async function set(now) {
    const mine = ++run;
    off = now; room.classList.toggle("off", off); top.setAttribute("aria-pressed", off); top.setAttribute("aria-label", off ? "Plug the internet back in" : "Unplug the internet");
    top.classList.add("back"); x = off ? Math.min(wall.offsetWidth * .3, 330) : 0; y = off ? wall.offsetHeight * .16 : 0; glide();
    talk.hidden = !off; answer.textContent = "";
    if (!off) { say.textContent = "Welcome back. Nobody missed you but your email."; return; }
    say.textContent = "No internet. Stormrix doesn’t mind.";
    await wait(700);
    for (const word of TEXT.split(" ")) { if (mine !== run) return; answer.textContent += word + " "; await wait(70); }
  }
  function glide() { const t0 = performance.now(), [fx, fy] = [glide.x || 0, glide.y || 0], [tx, ty] = [x, y]; glide.x = x; glide.y = y;
    top.classList.remove("back");
    const f = now => { if (held) return; const k = still ? 1 : Math.min(1, (now - t0) / 420), e = 1 - (1 - k) ** 3 * Math.cos(k * 5); x = fx + (tx - fx) * e; y = fy + (ty - fy) * e; draw(); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  top.addEventListener("pointerdown", e => { if (e.button) return; top.setPointerCapture(e.pointerId); held = [e.clientX - x, e.clientY - y]; moved = 0; });
  top.addEventListener("pointermove", e => {
    if (!held) return;
    const nx = e.clientX - held[0], ny = e.clientY - held[1]; moved = Math.max(moved, Math.hypot(nx - glide.x || 0, ny - glide.y || 0));
    x = Math.max(0, Math.min(wall.offsetWidth - top.offsetLeft - top.offsetWidth, nx)); y = Math.max(-wall.offsetHeight * .4, Math.min(wall.offsetHeight * .4, ny));
    if (!off && x < 46) { x *= .35; y *= .1; }          // it holds on a little first
    draw();
  });
  const drop = () => { if (!held) return; held = null; glide.x = x; glide.y = y; if (moved < 8) return; const out = x > 60; if (out !== off) set(out); else if (!off) { x = y = 0; glide(); } };
  top.addEventListener("pointerup", drop); top.addEventListener("pointercancel", drop);
  top.addEventListener("click", e => { if (e.detail && moved >= 8) return; set(!off); });
  addEventListener("resize", draw); draw();
})();

/* ---------- 8. dress Ghost ---------- */
(function dress() {
  const HAT = { cap: [15, -10, 36, 23], crown: [17, -12, 30, 20], party: [17, -15, 30, 21], phones: [2, 0, 60, 60] }, model = $("[data-model]");
  const pick = (all, b) => { all.forEach(o => o.setAttribute("aria-pressed", o === b)); again(model, "gulp"); };
  const hats = $$("[data-hat]"), skins = $$(".skins button");
  hats.forEach(b => b.addEventListener("click", () => {
    pick(hats, b);
    $$(".ghost .hat").forEach(u => { const h = HAT[b.dataset.hat]; if (!h) { u.removeAttribute("href"); return; } ["x", "y", "width", "height"].forEach((k, i) => u.setAttribute(k, h[i])); u.setAttribute("href", "img/cast.svg#hat-" + b.dataset.hat); });
  }));
  skins.forEach(b => b.addEventListener("click", () => { pick(skins, b); document.body.dataset.skin = b.dataset.skin; }));
  model.addEventListener("click", () => again(model, "gulp"));
})();
