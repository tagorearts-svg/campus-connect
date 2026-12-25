/* Tap ripple and header shadow. Purely visual: nothing here touches data or changes the pressed element. */
(() => {
  const TARGETS = ".btn,.bottom-nav a,.bottom-nav button,.tabs button,.qa,.sc,.nav a,.nav .nav-toggle,.icon-btn";
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  document.addEventListener("pointerdown", e => {
    const el = e.target.closest?.(TARGETS); if (!el || el.disabled || reduced.matches) return;
    const r = el.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
    const box = document.createElement("span"), dot = document.createElement("i");
    box.className = "fx-ripple"; box.setAttribute("aria-hidden", "true");
    box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderRadius}`;
    dot.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    box.appendChild(dot); document.body.appendChild(box); setTimeout(() => box.remove(), 850);
  }, { passive: true });
  addEventListener("scroll", () => document.documentElement.classList.toggle("fx-scrolled", scrollY > 6), { passive: true });
})();

/* Round shortcut pills at the top of every dashboard, built from the pages that person can already open. */
(() => {
  if (typeof VIEWS === "undefined") return;
  for (const role of Object.keys(VIEWS)) {
    const dash = VIEWS[role].dashboard; if (!dash) continue;
    VIEWS[role].dashboard = (...a) => {
      const chips = navItems(role).filter(x => x[0] !== "dashboard").slice(0, 8)
        .map(([r, l, ic]) => `<a href="#${r}">${icon(ic)}<span>${l}</span></a>`).join("");
      return (chips ? `<nav class="fx-chips" aria-label="Shortcuts">${chips}</nav>` : "") + dash(...a);
    };
  }
})();

/* Liquid scrolling: cards stretch a little with the speed of the scroll and spring back,
   and a wave swells under the header. It only runs while something is moving. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const wave = document.createElement("div"); wave.className = "fx-liquid"; wave.setAttribute("aria-hidden", "true");
  wave.innerHTML = '<svg viewBox="0 0 360 30" preserveAspectRatio="none"><path d="M0 0H360V8C300 32 240 30 180 16S60 2 0 22Z"/></svg>';
  document.body.appendChild(wave);
  let last = scrollY, push = 0, pos = 0, vel = 0, running = false, items = [];
  const rest = () => { items.forEach(el => { el.style.scale = ""; el.style.transformOrigin = ""; }); items = []; wave.style.transform = ""; wave.style.opacity = ""; running = false; };
  const frame = () => {
    push *= 0.82; vel = (vel + (push - pos) * 0.14) * 0.78; pos += vel;
    if (Math.abs(pos) < 0.15 && Math.abs(vel) < 0.15 && Math.abs(push) < 0.3) return rest();
    const px = Math.min(10, Math.abs(pos) * 0.4);
    for (const el of items) { el.style.transformOrigin = pos > 0 ? "50% 0" : "50% 100%"; el.style.scale = `1 ${(1 + px / Math.max(el.offsetHeight, 120)).toFixed(4)}`; }
    wave.style.opacity = Math.min(1, px / 5).toFixed(2); wave.style.transform = `scaleY(${(0.2 + px / 10).toFixed(3)})`;
    requestAnimationFrame(frame);
  };
  addEventListener("scroll", () => {
    const d = scrollY - last; last = scrollY;
    if (reduced.matches || !d || document.querySelector("#modal-root .modal")) return;
    push = Math.max(-34, Math.min(34, push + d * 0.5));
    if (running) return;
    const bar = document.querySelector(".topbar"); if (!bar) return;
    wave.style.top = `${bar.getBoundingClientRect().bottom}px`; wave.style.left = `${bar.getBoundingClientRect().left}px`;
    items = [...document.querySelectorAll("#content > *")].filter(el => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 400; });
    running = true; requestAnimationFrame(frame);
  }, { passive: true });
})();
