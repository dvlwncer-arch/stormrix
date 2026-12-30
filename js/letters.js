// Our own lettering: every letter is one line with round ends, like the ring in the logo. Drawn here, so there is no font to load or license.
// Letters get thicker near the pointer. Without scripts the headline is ordinary text.
"use strict";
(function letters() {
  const B = "a27 30 0 1 0 -54 0 a27 30 0 1 0 54 0", O = "a27 30 0 1 1 54 0 a27 30 0 1 1 -54 0";
  const G = {          // letter: [line, width]. x-height 40 to 100, tall letters from 10
    a: [`M54 40V100M54 70${B}`, 54], b: [`M0 10V100M0 70${O}`, 54], c: ["M48 50A27 30 0 1 0 48 90", 48], d: [`M54 10V100M54 70${B}`, 54],
    e: ["M0 70H54A27 30 0 1 0 47 91", 54], f: ["M36 13C20 6 14 16 14 32V100M0 44H33", 32], g: [`M54 40V102C54 122 41 128 27 128C16 128 8 124 4 117M54 70${B}`, 54],
    h: ["M0 10V100M0 68C0 32 50 32 50 68V100", 50], i: ["M0 42V100M0 14v.01", 0], j: ["M12 42V108C12 122 4 127 -5 125M12 14v.01", 12], k: ["M0 10V100M42 42L0 78M15 66L46 100", 44],
    l: ["M0 10V100", 0], m: ["M0 42V100M0 62C0 32 40 32 40 62V100M40 62C40 32 80 32 80 62V100", 80], n: ["M0 42V100M0 68C0 32 50 32 50 68V100", 50], o: [`M0 70${O}`, 54],
    p: [`M0 42V128M0 70${O}`, 54], q: [`M54 42V128M54 70${B}`, 54], r: ["M0 42V100M0 70C0 46 14 38 32 43", 28], s: ["M42 51C36 36 3 35 3 54C3 72 46 67 46 85C46 105 7 105 0 90", 46],
    t: ["M14 16V80C14 98 24 103 36 98M0 42H34", 34], u: ["M50 42V100M50 72C50 110 0 110 0 72V42", 50], v: ["M0 42L25 100L50 42", 50], w: ["M0 42L19 100L39 50L59 100L78 42", 78],
    x: ["M0 42L46 100M46 42L0 100", 46], y: ["M0 42L26 98M52 42L24 114C20 125 11 128 3 125", 52], z: ["M0 42H44L0 100H46", 46], "\u2019": ["M2 8L-1 25", 0], ".": ["M0 99v.01", 0],
    "?": ["M0 32C0 3 46 3 46 32C46 52 23 52 23 74M23 99v.01", 46], "!": ["M0 10V72M0 99v.01", 0], ",": ["M2 98L-4 114", 0],
    0: ["M0 55a27 45 0 1 1 54 0a27 45 0 1 1 -54 0", 54], 1: ["M0 28L19 11V100", 19], 2: ["M2 35C2 3 52 3 52 35C52 57 5 77 0 100H54", 54], 5: ["M49 12H11L6 52C20 40 54 42 54 71C54 107 9 108 0 87", 54],
    $: ["M47 32C40 12 4 13 4 34C4 57 52 50 52 77C52 101 9 102 0 82M27 0V110", 52] };
  const NS = "http://www.w3.org/2000/svg", still = matchMedia("(prefers-reduced-motion: reduce)").matches, GAP = 27, PAD = 13;
  const make = (tag, set) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); return e; };

  function word(text) {
    const svg = make("svg", { class: "w", "aria-hidden": "true" });
    let x = PAD;
    for (const ch of text) {
      const [d, w] = G[ch] || G["."];
      const p = make("path", { d, transform: `translate(${x} 0)`, pathLength: 1 });
      p.mid = x + w / 2; svg.append(p); x += w + GAP;
    }
    const wide = x - GAP + PAD;
    svg.setAttribute("viewBox", `0 -4 ${wide} 144`);
    svg.style.setProperty("--w", (wide / 100).toFixed(3));
    return svg;
  }
  function write(el, text) {
    const spoken = document.createElement("span");
    spoken.className = "sr-only"; spoken.textContent = text;
    const lines = document.createElement("span"); lines.className = "tube";
    let i = 0;
    text.toLowerCase().replace(/'/g, "\u2019").split("|").forEach(line => {
      const row = document.createElement("span"); row.className = "tl";
      line.trim().split(/\s+/).forEach(t => { const s = word(t); [...s.children].forEach(p => p.style.setProperty("--i", i++)); row.append(s); });
      lines.append(row);
    });
    spoken.textContent = text.replace(/\|/g, " ");
    el.replaceChildren(spoken, lines);
    watch.observe(el);
  }

  const near = new Set();        // headlines on screen, the only ones that react
  const watch = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { near.add(e.target); e.target.classList.add("in"); } else near.delete(e.target);
  }), { threshold: .15 });

  let px = -9999, py = -9999, queued = false;
  function swell() {
    queued = false;
    near.forEach(el => el.querySelectorAll("svg.w").forEach(s => {
      const r = s.getBoundingClientRect(), k = r.height / 144, reach = Math.max(150, r.height * 1.1);
      const dy = Math.max(0, Math.abs(py - (r.top + r.height / 2)) - r.height * .35);
      for (const p of s.children) {
        const d = Math.hypot(px - (r.left + p.mid * k), dy), m = d < reach ? (1 - d / reach) ** 2 : 0;
        p.style.strokeWidth = m > .01 ? (17 + 9 * m).toFixed(1) : "";
      }
    }));
  }
  if (!still && matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; if (!queued) { queued = true; requestAnimationFrame(swell); } }, { passive: true });

  window.epicoWrite = write;
  document.querySelectorAll("[data-tube]").forEach(el => write(el, el.dataset.tube));
})();
