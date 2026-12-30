// Makes the page feel alive: dock magnification, a Pico that watches and reacts.
// Loads after site.js (shares its `reduced`, `$`, `$$`). No network, no innerHTML.
"use strict";

/* ---------- dock magnification (like a Mac/iPhone dock): nearest grows most ---------- */
(function dock() {
  if (reduced || !matchMedia("(hover: hover)").matches) return;
  // [container, items, strength]: text links stay small so neighbours never overlap
  const groups = [[".top nav", "a", .14], [".hero-actions", ".btn", .08], [".pico-picker", "button", .12], ["footer nav", "a", .14]];
  groups.forEach(([sel, kids, strength]) => {
    const host = $(sel);
    if (!host) return;
    const items = $$(kids, host);
    host.classList.add("dock");
    host.addEventListener("pointermove", e => {
      items.forEach(it => {
        const r = it.getBoundingClientRect();
        const d = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 60);   // in item widths
        const m = Math.exp(-d * d / 0.9);
        it.style.setProperty("--mag", (1 + strength * m).toFixed(3));
        it.style.setProperty("--lift", (-4 * m).toFixed(2) + "px");
      });
    }, { passive: true });
    host.addEventListener("pointerleave", () => items.forEach(it => {
      it.style.removeProperty("--mag"); it.style.removeProperty("--lift");
    }));
  });
})();

/* ---------- Ghost on the page: eyes follow the pointer, a tap makes it hop with hearts ---------- */
$$("[data-pico]").forEach(function picoAlive(pico) {
  const eyes = $$(".eye", pico);
  if (!reduced) {
    document.addEventListener("pointermove", e => {
      const r = pico.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const pull = Math.min(4, r.width * .06), len = Math.hypot(dx, dy) || 1, k = Math.min(1, len / 300);
      eyes.forEach(eye => { eye.style.translate = `${(dx / len) * pull * k}px ${(dy / len) * pull * .75 * k}px`; });
    }, { passive: true });
  }
  pico.removeAttribute("aria-hidden");
  pico.setAttribute("role", "button");
  pico.setAttribute("tabindex", "0");
  pico.setAttribute("aria-label", "Pet Ghost");
  const pet = () => {
    if (!reduced) { pico.classList.remove("hop"); void pico.offsetWidth; pico.classList.add("hop"); }
    for (let i = 0; i < 3; i++) {
      const h = document.createElement("span");
      h.className = "heart"; h.textContent = "\u2665"; h.setAttribute("aria-hidden", "true");
      h.style.left = 30 + i * 20 + "%"; h.style.animationDelay = i * 90 + "ms";
      pico.parentElement.append(h);
      setTimeout(() => h.remove(), 1200);
    }
  };
  pico.addEventListener("click", pet);
  pico.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pet(); } });
});
