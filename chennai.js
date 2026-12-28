/* A small moving picture of a student's morning in Chennai: sea, local train, bus, auto and students walking to college.
   Original drawing. Purely decorative: it reads and changes no data. */
(() => {
  const palm = (x, d) => `<g transform="translate(${x} 70)"><path d="M0 0C2-12 1-22 5-32" stroke="#3B2A24" stroke-width="3" fill="none"/><g transform="translate(5 -32)"><g class="ch-sway" style="--d:${d}s" fill="none" stroke="#14603F" stroke-width="3.2" stroke-linecap="round"><path d="M0 0Q-10-8-19 1"/><path d="M0 0Q-7-14-15-11"/><path d="M0 0Q2-15 9-13"/><path d="M0 0Q11-9 19 0"/><path d="M0 0Q9-2 12 9"/></g></g></g>`;
  const student = (x, shirt, bag, d) => `<g transform="translate(${x} 71)"><g class="ch-walk" style="--d:${d}s"><g class="ch-bob"><path class="ch-leg" d="M0 9V20" stroke="#1F2A44" stroke-width="2.6" stroke-linecap="round"/><path class="ch-leg b" d="M0 9V20" stroke="#1F2A44" stroke-width="2.6" stroke-linecap="round"/><rect x="-6" y="-2" width="5" height="9" rx="2" fill="${bag}"/><rect x="-3" y="-3" width="7" height="13" rx="3" fill="${shirt}"/><circle cx="1" cy="-8" r="4.2" fill="#B9784F"/><path d="M-3-9a4.2 4.2 0 0 1 8.400-1Q1-11-3-9Z" fill="#17120F"/></g></g></g>`;
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#151B2B"/><circle cx="${x}" cy="${y}" r="${r / 2.6}" fill="#C9D2E3"/>`;
  const coach = x => `<g transform="translate(${x} 0)"><rect width="66" height="15" rx="3" fill="#E9EEF7"/><rect y="9" width="66" height="4" fill="#6B3FA0"/>${[5, 17, 29, 41, 53].map(i => `<rect x="${i}" y="2.5" width="8" height="5" rx="1" fill="#31456E"/>`).join("")}<circle cx="11" cy="16" r="2.3" fill="#151B2B"/><circle cx="55" cy="16" r="2.3" fill="#151B2B"/></g>`;
  const scene = () => `<div class="ch-scene" role="img" aria-label="A student's morning in Chennai" style="--t0:${(performance.now() / 1000).toFixed(1)}s">
  <svg viewBox="0 0 720 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="ch-sun" cx="452" cy="34" r="13" fill="#FFD166"/>
    <g fill="#5A6FA8" opacity=".55">
      <path d="M196 62V36h7V26l8-9 8 9v10h7v26Z"/><circle cx="211" cy="32" r="3.4" fill="#FFF3D6"/>
      <path d="M300 62l5-34h18l5 34ZM307 28l2-6h10l2 6Z"/><rect x="236" y="46" width="52" height="16"/><rect x="340" y="40" width="22" height="22"/><rect x="366" y="50" width="34" height="12"/><rect x="150" y="48" width="38" height="14"/><rect x="520" y="44" width="30" height="18"/></g>
    <g class="ch-sea" fill="none" stroke="#BFE6FF" stroke-width="1.6" opacity=".9"><path d="M400 58q8-4 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0"/></g>
    <rect y="62" width="720" height="8" fill="#8A93A8"/><path d="M0 62H720" stroke="#4B546B" stroke-width="1.4"/>
    <g transform="translate(0 44)"><g class="ch-train">${coach(0)}${coach(69)}${coach(138)}</g></g>
    <rect y="70" width="720" height="26" fill="#3A4563"/><path class="ch-lane" d="M0 90H720" stroke="#F4F6FB" stroke-width="1.6" stroke-dasharray="14 12"/>
    ${palm(232, 0)}${palm(478, -1.6)}${palm(510, -.7)}
    ${student(288, "#F25F5C", "#1D4E89", 0)}${student(306, "#2EC4B6", "#7A3E9D", -.35)}${student(440, "#FFB703", "#8D2B3A", -.6)}
    <g transform="translate(0 66)"><g class="ch-bus"><rect width="86" height="23" rx="5" fill="#C92A2A"/><rect y="14" width="86" height="4" fill="#F5E6C8"/>${[5, 19, 33, 47, 61].map(i => `<rect x="${i}" y="3" width="11" height="9" rx="1.5" fill="#D8F0FF"/>`).join("")}<rect x="75" y="3" width="8" height="16" rx="1.5" fill="#31456E"/>${wheel(18, 23, 5)}${wheel(68, 23, 5)}</g></g>
    <g transform="translate(0 74)"><g class="ch-auto"><g transform="matrix(-1 0 0 1 36 0)"><path d="M2 14V6Q4 0 12 0h13q7 2 9 14Z" fill="#F7C325"/><path d="M8 3h9v7H8ZM20 3h5q4 2 5 7H20Z" fill="#26324F"/><rect x="1" y="13" width="34" height="4" rx="1.5" fill="#1E5B3A"/>${wheel(8, 18, 3.6)}${wheel(29, 18, 3.6)}</g></g></g>
  </svg></div>`;
  const place = () => {
    if (!document.querySelector(".ch-scene.on-dash")) {
      const hero = document.querySelector(".pd-hero"), wb = !hero && document.querySelector(".wb");
      if (hero || wb) { (hero || wb).insertAdjacentHTML(hero ? "beforeend" : "afterend", scene()); (hero ? hero.lastElementChild : wb.nextElementSibling).classList.add("on-dash"); }
    }
    const login = document.querySelector(".login .login-brand");
    if (login && !login.querySelector(".ch-scene")) { const foot = login.querySelector(".login-foot"); if (foot) foot.insertAdjacentHTML("beforebegin", scene()); }
  };
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  place();
})();
