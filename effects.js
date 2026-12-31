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

/* Tap burst: the pressed button springs, its icon pops, and coloured dots fly out from the finger.
   It runs on click, so scrolling over a button does not set it off. */
(() => {
  const TARGETS = ".btn,.bottom-nav a,.bottom-nav button,.tabs button,.qa,.sc,.nav a,.icon-btn,.pd-act,.pd-kpi,.pd-row,.ss-open,.cb-fab,.cb-chips button,.cb-go,.ql-apps a,.fx-chips a";
  const COLORS = ["#2F7BF6", "#A066F7", "#14B88A", "#F59E0B", "#F43F5E"];
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const spring = "cubic-bezier(.2,.8,.3,1)";
  const piece = (cls, x, y, frames, ms, colour) => {
    const n = document.createElement("span"); n.className = cls; n.setAttribute("aria-hidden", "true");
    n.style.left = `${x}px`; n.style.top = `${y}px`; if (colour) n.style.background = colour;
    document.body.appendChild(n); n.animate(frames, { duration: ms, easing: spring, fill: "forwards" }); setTimeout(() => n.remove(), ms);
  };
  document.addEventListener("click", e => {
    const el = e.target.closest?.(TARGETS); if (!el || el.disabled || reduced.matches || !el.animate) return;
    el.animate([{ scale: 1 }, { scale: .9 }, { scale: 1.06 }, { scale: 1 }], { duration: 420, easing: "ease-out" });
    el.querySelector(".pd-act span,svg.i")?.animate([{ rotate: "0deg", scale: 1 }, { rotate: "-14deg", scale: 1.25 }, { rotate: "9deg", scale: 1.1 }, { rotate: "0deg", scale: 1 }], { duration: 520, easing: "ease-out" });
    if ((!e.clientX && !e.clientY) || document.querySelectorAll(".fx-spark").length > 30) return;   /* keyboard press, or many fast taps */
    piece("fx-ring", e.clientX, e.clientY, [{ transform: "scale(.2)", opacity: .9 }, { transform: "scale(1.5)", opacity: 0 }], 480);
    for (let i = 0; i < 10; i++) {
      const turn = (Math.PI * 2 * i) / 10 + Math.random() * .4, far = 34 + Math.random() * 30;
      piece("fx-spark", e.clientX, e.clientY, [{ transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${Math.cos(turn) * far}px,${Math.sin(turn) * far}px) scale(.2)`, opacity: 0 }], 520 + Math.random() * 160, COLORS[i % COLORS.length]);
    }
  }, true);
})();

/* Menu tiles pop in one after another when the menu opens (not every time it redraws). */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  document.addEventListener("click", e => {
    const b = e.target.closest?.('[data-act="drawer"],[data-act="more"]'); if (!b || reduced.matches || !matchMedia("(max-width:900px)").matches) return;
    requestAnimationFrame(() => {
      const list = b.dataset.act === "more" ? document.querySelectorAll(".sheet .sheet-grid a")
        : document.documentElement.classList.contains("drawer-open") ? document.querySelectorAll(".side .nav>*") : [];
      list.forEach((n, i) => n.animate?.([{ opacity: 0, translate: "0 22px", scale: .7 }, { opacity: 1, translate: "0 0", scale: 1 }],
        { duration: 420, delay: Math.min(i * 30, 420), easing: "cubic-bezier(.2,1.4,.4,1)", fill: "backwards" }));
    });
  });
})();

/* Round shortcut pills at the top of every dashboard, built from the pages that person can already open. */
(() => {
  if (typeof VIEWS === "undefined") return;
  for (const role of Object.keys(VIEWS)) {
    const dash = VIEWS[role].dashboard; if (!dash || ["admin", "student", "faculty", "hod"].includes(role)) continue; /* these have their own quick actions */
    VIEWS[role].dashboard = (...a) => {
      const chips = navItems(role).filter(x => x[0] !== "dashboard").slice(0, 8)
        .map(([r, l, ic]) => `<a href="#${r}">${icon(ic)}<span>${l}</span></a>`).join("");
      return (chips ? `<nav class="fx-chips" aria-label="Shortcuts">${chips}</nav>` : "") + dash(...a);
    };
  }
})();

/* Liquid scrolling: a wave swells under the header with the speed of the scroll and springs back.
   Only the wave moves. Stretching the cards as well made scrolling lag on phones. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const wave = document.createElement("div"); wave.className = "fx-liquid"; wave.setAttribute("aria-hidden", "true");
  wave.innerHTML = '<svg viewBox="0 0 360 30" preserveAspectRatio="none"><path d="M0 0H360V8C300 32 240 30 180 16S60 2 0 22Z"/></svg>';
  document.body.appendChild(wave);
  let last = scrollY, push = 0, pos = 0, vel = 0, running = false;
  const rest = () => { wave.style.transform = ""; wave.style.opacity = ""; running = false; };
  const frame = () => {
    push *= 0.82; vel = (vel + (push - pos) * 0.14) * 0.78; pos += vel;
    if (Math.abs(pos) < 0.15 && Math.abs(vel) < 0.15 && Math.abs(push) < 0.3) return rest();
    const px = Math.min(10, Math.abs(pos) * 0.4);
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
    running = true; requestAnimationFrame(frame);
  }, { passive: true });
})();
