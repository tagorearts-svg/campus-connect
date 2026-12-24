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
    box.appendChild(dot); document.body.appendChild(box); setTimeout(() => box.remove(), 600);
  }, { passive: true });
  addEventListener("scroll", () => document.documentElement.classList.toggle("fx-scrolled", scrollY > 6), { passive: true });
})();
