/* ================= Help chat on the dashboard =================
   Answers from what the signed-in person can already see. It runs inside the app: nothing is sent to an AI service. */
(() => {
  const fab = document.createElement("button"); fab.type = "button"; fab.className = "cb-fab"; fab.hidden = true;
  fab.setAttribute("aria-label", "Open help chat"); fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
  const box = document.createElement("section"); box.className = "cb-box"; box.hidden = true; box.setAttribute("aria-label", "Help chat");
  box.innerHTML = `<header><div><b>Tagore Assistant</b><small>Quick help in the app</small></div><button type="button" class="cb-x" aria-label="Close chat">✕</button></header>
    <div class="cb-log" aria-live="polite"></div><div class="cb-chips"></div>
    <form class="cb-form"><input class="input" maxlength="200" placeholder="Type your question" aria-label="Your question" autocomplete="off"><button class="btn btn-primary">Send</button></form>`;
  document.body.append(fab, box);
  const log = box.querySelector(".cb-log"), chips = box.querySelector(".cb-chips"), input = box.querySelector("input");
  let owner = null;

  const say = (html, who = "bot") => { const d = document.createElement("div"); d.className = "cb-msg " + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = who === "bot" ? d.offsetTop - log.offsetTop - 40 : log.scrollHeight; return d; };
  const has = r => navItems(S.me.role).some(x => x[0] === r);
  const open = (r, label) => has(r) ? `<a class="cb-go" href="#${r}">${label} →</a>` : "";
  const ext = (url, label) => `<a class="cb-go" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;

  const dayOrder = () => {
    const tom = new Date(NOW); tom.setDate(tom.getDate() + 1);
    const f = d => { const n = dayOrderFor(d); return n ? `Day Order <b>${ROMAN[n]}</b>` : "<b>Holiday</b>"; };
    return `Today: ${f(NOW)}<br>Tomorrow: ${f(tom)}${open("timetable", "Open timetable")}`;
  };
  async function attendance() {
    if (S.me.role === "student") {
      await need(["myAtt"]); const a = attStats();
      return (a.p == null ? "No attendance has been marked for you yet." : `Your attendance is <b>${a.p}%</b> (${a.A} of ${a.T} periods).${a.low.length ? `<br>${a.low.length} subject(s) are below the minimum.` : ""}`) + open("attendance", "Open attendance");
    }
    const pages = navItems(S.me.role).filter(x => /attendance/i.test(x[1]));
    return pages.length ? "Here is where to see attendance:" + pages.map(x => open(x[0], esc(x[1]))).join("") : "Attendance is not available for your login.";
  }
  async function fees() {
    if (S.me.role !== "student") return has("fees") ? "Fee records are on the Fees page." + open("fees", "Open fees") : "Fees are handled by the college office.";
    await need(["fees"]); const due = (S.data.fees || []).filter(f => f.status === "due" && f.student_id === S.me.id);
    return (due.length ? `You have <b>${inr(due.reduce((t, f) => t + Number(f.amount), 0))}</b> pending:` + list(due.slice(0, 5).map(f => `${esc(f.fee_head)}: ${inr(f.amount)}`)) : "You have no pending fees.") + open("fees", "Open fees");
  }
  async function events() {
    await need(["events"]); const e = (S.data.events || []).filter(x => x.event_date >= TODAY).slice(0, 4);
    return (e.length ? "Upcoming events:" + list(e.map(x => `${fmtShort(x.event_date)}: ${esc(x.title || "Event")}`)) : "No upcoming events are listed.") + open("events", "Open events");
  }
  async function notices() {
    await need(["notices"]); const n = (S.data.notices || []).slice(0, 4);
    return (n.length ? "Latest circulars:" + list(n.map(x => esc(x.title || "Circular"))) : "No circulars have been published yet.") + open("circulars", "Open circulars") + open("notices", "Open notices");
  }
  async function pending() {
    if (S.me.role !== "admin") return null;
    const a = adminAttn().filter(x => x[1]);
    return a.length ? "Waiting for you:" + list(a.map(x => `${x[0]}: <b>${x[1]}</b>`)) : "Nothing is waiting for you right now.";
  }
  async function counts() {
    if (S.me.role !== "admin") return null;
    await need(["counts"]); const c = S.data.counts;
    return `Students: <b>${c.student}</b><br>Staff: <b>${c.faculty + c.hod + c.office}</b>${open("students", "Open students")}${open("staff", "Open staff")}`;
  }

  const INTENTS = [
    [/^(hi|hii+|hello|hey|vanakkam|good (morning|afternoon|evening))\b/i, () => `Hello ${esc(S.me.full_name || "")}. What can I help you with?`],
    [/day ?order|holiday|tomorrow|today.*class/i, dayOrder],
    [/pay ?slip|salary/i, () => has("payslips") ? "Your monthly pay slips are here." + open("payslips", "Open pay slips") : "Pay slips are only for college staff."],
    [/password|forgot|otp/i, () => "To change your password, sign out and choose the forgot password option on the sign-in page. The college office can give you the reset code."],
    [/pending|waiting|approval|attention/i, pending],
    [/how many|total|strength|count/i, counts],
    [/online|question paper|take.*(exam|test)|my test/i, () => has("onlineexams") ? "Online exams and internal marks are on the Internal Exam page." + open("onlineexams", "Open internal exam") : null],
    [/internal|my marks/i, () => has("onlineexams") ? "Internal exams and marks are on the Internal Exam page." + open("onlineexams", "Open internal exam") : null],
    [/result|unom/i, () => has("results") ? "University of Madras results are on the Results page." + open("results", "Open results") : null],
    [/attendance|present|absent/i, attendance],
    [/fee|payment|dues/i, fees],
    [/event|function/i, events],
    [/circular|notice|announcement/i, notices],
    [/time ?table|period|class/i, dayOrder],
    [/podcast|spotify|vox/i, () => "Listen to our college podcast." + open("podcasts", "Open Tagore Vox")],
    [/insta|facebook|social/i, () => "Follow the college:" + ext(LINKS.insta.url, "Instagram") + ext(LINKS.fb.url, "Facebook")],
    [/mail/i, () => "College webmail:" + ext(LINKS.webmail.url, "Open webmail")],
    [/umis/i, () => "Government student portal:" + ext(LINKS.umis.url, "Open UMIS")],
    [/website|contact|address|phone|admission/i, () => "Tagore College of Arts and Science, Chromepet, Chennai. For contact and admission details, see the website." + ext(LINKS.web.url, "College website")],
    [/thank|nandri/i, () => "You're welcome."],
  ];
  async function answer(text) {
    for (const [re, fn] of INTENTS) if (re.test(text)) { const a = await fn(); if (a) return a; }
    const t = text.toLowerCase(), hit = navItems(S.me.role).filter(x => x[0] !== "dashboard" && x[1].toLowerCase().split(/\W+/).some(w => w.length > 3 && t.includes(w.replace(/s$/, ""))));
    if (hit.length) return "You can find it here:" + hit.slice(0, 4).map(x => open(x[0], esc(x[1]))).join("");
    return "Sorry, I don't have an answer for that. Try one of the buttons below, or ask the college office.";
  }
  async function ask(text) {
    say(esc(text), "me"); const wait = say("…");
    let a; try { a = await answer(text); } catch (e) { console.warn(e); a = "I couldn't load that just now. Please try again."; }
    wait.remove(); say(a);
  }
  function reset() {
    log.innerHTML = ""; const me = S.me;
    const q = ["Day order", ...(me.role === "admin" ? ["Pending work", "Total students"] : me.role === "student" ? ["My attendance", "My fees"] : ["Pay slip", "Attendance"]), "Results", "Events", "Circulars"];
    chips.innerHTML = q.map(x => `<button type="button">${x}</button>`).join("");
    say(`Hello ${esc(me.full_name || "")}. Ask me about the day order, events, circulars or where to find something.`);
  }
  const show = v => { box.hidden = !v; fab.hidden = v || !on(); };
  const on = () => !!(S.me && S.settings && S.route === "dashboard");
  function sync() {
    const id = S.me ? S.me.id + S.me.role : null;
    if (id !== owner) { owner = id; log.innerHTML = ""; chips.innerHTML = ""; box.hidden = true; }  /* never carry a chat across accounts */
    if (!on()) box.hidden = true;
    fab.hidden = !on() || !box.hidden; document.body.classList.toggle("has-chat", on());
  }
  fab.addEventListener("click", () => { if (!log.childElementCount) reset(); show(true); });
  box.querySelector(".cb-x").addEventListener("click", () => show(false));
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
  box.querySelector("form").addEventListener("submit", e => { e.preventDefault(); e.stopPropagation(); const v = input.value.trim(); if (!v) return; input.value = ""; ask(v); });
  log.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) show(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) show(false); });
  const r0 = render; render = function (...a) { const out = r0.apply(this, a); sync(); return out; };
  sync();
})();
