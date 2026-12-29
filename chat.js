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

  /* data is reused for a minute, so follow-up questions answer at once */
  const seen = {};
  async function load(keys) {
    const stale = keys.filter(k => !S.data[k] || !(seen[owner + k] > Date.now() - 60000));
    if (stale.length) { await need(stale); stale.forEach(k => (seen[owner + k] = Date.now())); }
  }
  const student = () => S.me.role === "student";
  const teacher = () => ["faculty", "hod"].includes(S.me.role);
  const tomorrow = () => { const d = new Date(NOW); d.setDate(d.getDate() + 1); return d; };
  const dayOrder = () => {
    const f = d => { const n = dayOrderFor(d); return n ? `Day Order <b>${ROMAN[n]}</b>` : "<b>Holiday</b>"; };
    return `Today: ${f(NOW)}<br>Tomorrow: ${f(tomorrow())}${open("timetable", "Open timetable")}`;
  };
  async function timetable(text) {
    if (!student() && !teacher()) return null;
    const tom = /tomorrow/.test(text), real = dayOrderFor(tom ? tomorrow() : NOW);
    const d = real || (tom ? null : nextWorkingDO());
    if (!d) return "Tomorrow is a <b>holiday</b>." + open("timetable", "Open timetable");
    const when = tom ? "Tomorrow" : real ? "Today" : "Today is a holiday. Next working day";
    let rows;
    if (student()) {
      if (!S.sp?.section_id) return "Your class has not been assigned yet. Ask the college office.";
      await load(["myTT"]);
      rows = periodsOf(myYear()).map((p, i) => { const e = ttEntry(S.data.myTT, d, i); return `${p[0]} (${p[1]}): ${e ? `<b>${esc(e.sub?.name || "?")}</b>` : "Free"}`; });
    } else {
      await load(["facTT"]);
      rows = scheduleFor(S.data.facTT, d).map(x => `${x.p[0]} (${x.p[1]}): <b>${esc(subjectOf(x.cs)?.name || "")}</b>, ${esc(sectionLabel(x.cs.section_id))}`);
    }
    return `${when}, Day Order <b>${ROMAN[d]}</b>:` + (rows.length ? list(rows) : "<br>No classes for you.") + open("timetable", "Open timetable");
  }
  async function exams() {
    let out = "";
    if (student()) {
      await load(["exams"]);
      const [tests, tries] = await Promise.all([q(sb.from("online_tests").select("id,title,class_subject_id,opens_at,closes_at")), q(sb.from("online_attempts").select("test_id").eq("student_id", S.me.id))]);
      const openNow = (tests || []).filter(t => tsState(t) === "open" && byId(L.allocations, t.class_subject_id)?.section_id === S.sp?.section_id && !(tries || []).some(a => a.test_id === t.id));
      const course = courseOf(mySection())?.id, next = (S.data.exams || []).filter(e => e.exam_date >= TODAY && byId(L.subjects, e.subject_id)?.course_id === course).slice(0, 4);
      if (openNow.length) out += "Online exams open now:" + list(openNow.map(t => `<b>${esc(t.title)}</b>`));
      out += next.length ? "Upcoming exams:" + list(next.map(e => `${fmtShort(e.exam_date)}: ${esc(byId(L.subjects, e.subject_id)?.name || "")} (${esc(e.exam_type)})`)) : openNow.length ? "" : "No upcoming exams are listed for your class.";
    } else out = "Online tests and internal marks are on the Internal Exam page.";
    return out + open("onlineexams", "Open internal exam") + open("exams", "Open examinations");
  }
  async function assignments() {
    if (!student()) return has("materials") ? "Assignments and materials are on the Materials page." + open("materials", "Open materials") : null;
    await load(["assignments", "submissions"]);
    const done = new Set((S.data.submissions || []).filter(x => x.student_id === S.me.id).map(x => x.assignment_id));
    const due = (S.data.assignments || []).filter(a => !done.has(a.id) && a.due_date >= TODAY).sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 5);
    return (due.length ? "Pending assignments:" + list(due.map(a => `${esc(a.title)}: due ${fmtShort(a.due_date)}`)) : "You have no pending assignments.") + open("academics", "Open academics");
  }
  async function hall() {
    if (!student()) return has("halls") ? "You can find any student's exam hall by register number." + open("halls", "Open exam halls") : null;
    const num = regDigits(S.sp?.register_no); if (!num) return "Your register number is not on your record yet. Ask the college office.";
    await load(["halls"]);
    const found = hallLookup(num, S.data.halls || [], false).filter(m => m.se.exam_date >= TODAY).sort((a, b) => a.se.exam_date.localeCompare(b.se.exam_date)).slice(0, 3);
    return (found.length ? "Your exam hall:" + list(found.map(m => `${fmtShort(m.se.exam_date)} ${m.se.session === "AN" ? "afternoon" : "forenoon"}: <b>Hall ${esc(m.rows[0].h)}</b> ${esc([m.rows[0].b, m.rows[0].fl].filter(Boolean).join(", "))}`)) : "No seating list has your register number yet.") + open("halls", "Open exam halls");
  }
  async function leave() {
    if (!student()) return (has("leave") || has("approvals")) ? "Leave is here:" + open("leave", "My leave") + open("approvals", "Leave approvals") : null;
    await load(["leaves"]);
    const mine = (S.data.leaves || []).filter(l => l.student_id === S.me.id).slice(0, 3);
    return (mine.length ? "Your recent leave requests:" + list(mine.map(l => `${fmtShort(l.from_date)}: <b>${esc(String(l.status).replace(/_/g, " "))}</b>`)) : "You have no leave requests yet.") + open("leave", "Apply leave");
  }
  async function attendance() {
    if (S.me.role === "student") {
      await load(["myAtt"]); const a = attStats();
      return (a.p == null ? "No attendance has been marked for you yet." : `Your attendance is <b>${a.p}%</b> (${a.A} of ${a.T} periods).${a.low.length ? "<br>Low in:" + list(a.low.map(r => `${esc(r.sub?.name || "")}: ${r.p}%, attend the next ${r.need} classes`)) : ""}`) + open("attendance", "Open attendance");
    }
    const pages = navItems(S.me.role).filter(x => /attendance/i.test(x[1]));
    return pages.length ? "Here is where to see attendance:" + pages.map(x => open(x[0], esc(x[1]))).join("") : "Attendance is not available for your login.";
  }
  async function fees() {
    if (S.me.role !== "student") return has("fees") ? "Fee records are on the Fees page." + open("fees", "Open fees") : "Fees are handled by the college office.";
    await load(["fees"]); const due = (S.data.fees || []).filter(f => f.status === "due" && f.student_id === S.me.id);
    return (due.length ? `You have <b>${inr(due.reduce((t, f) => t + Number(f.amount), 0))}</b> pending:` + list(due.slice(0, 5).map(f => `${esc(f.fee_head)}: ${inr(f.amount)}`)) : "You have no pending fees.") + open("fees", "Open fees");
  }
  async function events() {
    await load(["events"]); const e = (S.data.events || []).filter(x => x.event_date >= TODAY).slice(0, 4);
    return (e.length ? "Upcoming events:" + list(e.map(x => `${fmtShort(x.event_date)}: ${esc(x.title || "Event")}`)) : "No upcoming events are listed.") + open("events", "Open events");
  }
  async function notices() {
    await load(["notices"]); const n = (S.data.notices || []).slice(0, 4);
    return (n.length ? "Latest circulars:" + list(n.map(x => esc(x.title || "Circular"))) : "No circulars have been published yet.") + open("circulars", "Open circulars") + open("notices", "Open notices");
  }
  async function pending() {
    if (S.me.role !== "admin") return null;
    const a = adminAttn().filter(x => x[1]);
    return a.length ? "Waiting for you:" + list(a.map(x => `${x[0]}: <b>${x[1]}</b>`)) : "Nothing is waiting for you right now.";
  }
  async function counts() {
    if (S.me.role !== "admin") return null;
    await load(["counts"]); const c = S.data.counts;
    return `Students: <b>${c.student}</b><br>Staff: <b>${c.faculty + c.hod + c.office}</b>${open("students", "Open students")}${open("staff", "Open staff")}`;
  }

  /* everyday words, short forms and Tamil typed in English, turned into words the rules know */
  const SAME = { att: "attendance", attd: "attendance", atendance: "attendance", varugai: "attendance", tt: "timetable", kattanam: "fees", feez: "fees", fess: "fees",
    pariksha: "exam", thervu: "exam", exm: "exam", vidumurai: "holiday", leav: "leave", tmrw: "tomorrow", tmr: "tomorrow", naalai: "tomorrow", naalaikku: "tomorrow", nalaiku: "tomorrow",
    inniku: "today", innaiku: "today", indru: "today", rslt: "result", reslt: "result", sambalam: "salary", noolagam: "library", pwd: "password", asgn: "assignment", hw: "assignment" };
  const WORDS = ["attendance", "timetable", "assignment", "circular", "library", "password", "result", "events", "salary", "payslip", "holiday", "tomorrow", "internal", "announcement", "podcast"];
  const near = (a, b) => { /* one letter wrong, missing, extra or swapped */
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); };
  const clean = text => String(text).toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF ]+/g, " ").split(/\s+/).filter(Boolean)
    .map(w => SAME[w] || (w.length >= 6 && !WORDS.includes(w) ? WORDS.find(k => near(w, k)) : null) || w).join(" ");

  /* [words to look for, answer, follow-up buttons]; the first answer that applies wins */
  const INTENTS = [
    [/^(hi|hii+|hello|hey|vanakkam|good (morning|afternoon|evening))\b/, () => `Hello ${esc(S.me.full_name || "")}. What can I help you with?`],
    [/thank|nandri/, () => "You're welcome."],
    [/pay ?slip|salary/, () => has("payslips") ? "Your monthly pay slips are here." + open("payslips", "Open pay slips") : "Pay slips are only for college staff."],
    [/password|forgot|otp|log ?in|sign ?in/, () => "To change your password, sign out and choose the forgot password option on the sign-in page. The college office can give you the reset code."],
    [/pending (work|approval)|waiting|attention/, pending],
    [/how many|total|strength|count/, counts],
    [/day ?order|holiday/, dayOrder, ["Today's classes", "Events"]],
    [/\bhall\b|seating|room number/, hall, ["Upcoming exams"]],
    [/assignment|homework|submission/, assignments, ["Upcoming exams", "Today's classes"]],
    [/result|unom/, () => has("results") ? "University of Madras results are on the Results page." + open("results", "Open results") : null],
    [/internal|my marks|\bmarks?\b|\bcia\b/, () => has("onlineexams") ? "Internal exams and marks are on the Internal Exam page." + open("onlineexams", "Open internal exam") : null, ["Upcoming exams"]],
    [/exam|\btest\b|question paper/, exams, ["Exam hall", "Results"]],
    [/attendance|present|absent|percentage/, attendance, ["Apply leave", "Today's classes"]],
    [/time ?table|period|class(es)?\b|schedule/, timetable, ["Tomorrow's classes", "Day order"]],
    [/leave|\bod\b/, leave, ["My attendance"]],
    [/today|tomorrow/, dayOrder, ["Today's classes"]],
    [/\bfees?\b|payment|dues/, fees],
    [/library|book/, () => has("library") ? "Books and your borrowing are on the Library page." + open("library", "Open library") : null],
    [/id ?card|digital id/, () => has("idcard") ? "Your Digital ID is here." + open("idcard", "Open Digital ID") : null],
    [/profile|my details|phone number|photo/, () => has("profile") ? "Your details are on My Profile." + open("profile", "Open my profile") : null],
    [/complaint|help ?desk|problem|issue/, () => has("helpdesk") ? "Raise a request in the Help Desk." + open("helpdesk", "Open help desk") : null],
    [/event|function/, events],
    [/circular|notice|announcement|news/, notices],
    [/podcast|spotify|vox/, () => "Listen to our college podcast." + open("podcasts", "Open Tagore Vox")],
    [/insta|facebook|social/, () => "Follow the college:" + ext(LINKS.insta.url, "Instagram") + ext(LINKS.fb.url, "Facebook")],
    [/\b(web ?|e-?)?mail\b/, () => "College webmail:" + ext(LINKS.webmail.url, "Open webmail")],
    [/umis/, () => "Government student portal:" + ext(LINKS.umis.url, "Open UMIS")],
    [/website|contact|address|phone|admission/, () => "Tagore College of Arts and Science, Chromepet, Chennai. For contact and admission details, see the website." + ext(LINKS.web.url, "College website")],
  ];
  async function answer(raw) {
    const person = await lookup(raw); if (person) return person;
    const text = clean(raw);
    for (const [re, fn, more] of INTENTS) if (re.test(text)) { const a = await fn(text); if (a) return { html: a, more }; }
    const hit = navItems(S.me.role).filter(x => x[0] !== "dashboard" && x[1].toLowerCase().split(/\W+/).some(w => w.length > 3 && text.includes(w.replace(/s$/, ""))));
    if (hit.length) return { html: "You can find it here:" + hit.slice(0, 4).map(x => open(x[0], esc(x[1]))).join("") };
    /* a few words that match nothing else may be a student's name */
    if (mayFind() && /^[a-z .]{3,40}$/i.test(raw.trim()) && raw.trim().split(/\s+/).length <= 4) { const s = await students(raw.trim(), true); if (s) return s; }
    return { html: "Sorry, I don't have an answer for that. Try one of the buttons below, or ask the college office." };
  }
  /* ---------- finding a student (staff only; the database decides what each login may read) ---------- */
  let waiting = false, found = { text: "", rows: [], opened: {} };
  const forget = () => { waiting = false; found = { text: "", rows: [], opened: {} }; };
  const mayFind = () => !!window.StudSearch?.may();
  const askName = () => { waiting = true; return { html: "Type the student's name, register number or roll number." }; };
  const pageLink = (label, id = "") => `<a class="cb-go" href="#studsearch" data-ss-page="${esc(id)}">${label}</a>`;
  const clip = text => text.replace(/\b(attendance|results?|marks?|fees?|late(?: coming| entr(?:y|ies))?|pending|details?|of|for)\b/gi, " ").replace(/\s+/g, " ").trim();
  async function students(term, quiet) {
    const rows = await window.StudSearch.find(term);
    if (rows === null) return quiet ? null : askName();
    if (!rows.length) return quiet ? null : { html: "No student found that your login can see." };
    found = { text: term, rows, opened: {} };
    return { html: (rows.length > 1 ? "Tap the student:" : "Tap to see details:")
      + rows.slice(0, 6).map(r => `<button type="button" class="cb-go cb-stu" data-ss="${esc(r.person_id)}"><b>${esc(window.StudSearch.name(r))}</b><br><small>${esc(r.register_no || "")} · ${esc(window.StudSearch.cls(r.section_id))}</small></button>`).join("")
      + (rows.length > 6 ? pageLink("See all on Student Search") : "") };
  }
  async function lookup(raw) {
    const text = raw.trim(), wasWaiting = waiting; waiting = false;
    if (!mayFind()) return null;
    if (text === FIND) return askName();
    if (wasWaiting && !starters().includes(text)) return students(clip(text) || text);
    let m = /^(?:(?:find|search|show|check)\s+)?(?:a\s+)?student(?:s)?\b[\s:-]*(?:search\b)?(.*)$/i.exec(text);
    if (m) { const term = clip(m[1]); return term ? students(term) : askName(); }
    m = /^(?:find|search)\s+(?:for\s+)?(.+)$/i.exec(text);
    if (m && clip(m[1])) return students(clip(m[1]), true);
    const num = clip(text);  /* a register or roll number, typed by itself or with "fees", "attendance"… */
    return /^[a-z0-9\/-]{3,}$/i.test(num) && /\d{3}/.test(num) ? students(num, true) : null;
  }
  async function openStudent(id) {
    const row = found.rows.find(r => r.person_id === id); if (!row) return { html: "Please search for the student again." };
    const d = await window.StudSearch.detail(row); found.opened[id] = d;
    return { html: window.StudSearch.brief(d) + pageLink("Open full details", id) };
  }

  const FIND = "Find a student";
  const starters = () => mayFind() ? [FIND, ...roleStarters()] : roleStarters();
  const roleStarters = () => student() ? ["Today's classes", "My attendance", "Upcoming exams", "My fees", "Assignments", "Exam hall", "Circulars"]
    : teacher() ? ["Today's classes", "Day order", "Attendance", "Pay slip", "Events", "Circulars"]
    : S.me.role === "admin" ? ["Pending work", "Total students", "Day order", "Events", "Circulars"] : ["Day order", "Pay slip", "Attendance", "Events", "Circulars"];
  const buttons = more => { chips.innerHTML = [...new Set([...(more || []), ...starters()])].map(x => `<button type="button">${x}</button>`).join(""); chips.scrollLeft = 0; };
  let turn = Promise.resolve();
  function ask(text, work = () => answer(text)) {
    say(esc(text), "me"); const wait = say('<span class="cb-dots"><i></i><i></i><i></i></span>'), who = owner;
    turn = turn.then(async () => {  /* replies stay in the order the questions were asked */
      let a; try { a = await work(); } catch (e) { console.warn(e); a = { html: "I couldn't load that just now. Please check your internet and try again." }; }
      if (who !== owner) return;
      wait.innerHTML = a.html; log.scrollTop = wait.offsetTop - log.offsetTop - 40; buttons(a.more);
    });
  }
  function reset() {
    log.innerHTML = ""; forget(); buttons();
    say(`Hello ${esc(S.me.full_name || "")}. ${student() ? "Ask me about your classes, attendance, exams or fees." : "Ask me about the day order, events, circulars or where to find something."}`);
  }
  const show = v => { box.hidden = !v; fab.hidden = v || !on(); };
  const on = () => !!(S.me && S.settings && S.route === "dashboard");
  function sync() {
    const id = S.me ? S.me.id + S.me.role : null;
    if (id !== owner) { owner = id; log.innerHTML = ""; chips.innerHTML = ""; box.hidden = true; forget(); }  /* never carry a chat across accounts */
    if (!on()) box.hidden = true;
    fab.hidden = !on() || !box.hidden; document.body.classList.toggle("has-chat", on());
  }
  fab.addEventListener("click", () => { if (!log.childElementCount) reset(); show(true); });
  box.querySelector(".cb-x").addEventListener("click", () => show(false));
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
  box.querySelector("form").addEventListener("submit", e => { e.preventDefault(); e.stopPropagation(); const v = input.value.trim(); if (!v) return; input.value = ""; ask(v); });
  log.addEventListener("click", e => {
    const pick = e.target.closest("[data-ss]");
    if (pick) return ask(pick.querySelector("b").textContent, () => openStudent(pick.dataset.ss));
    const link = e.target.closest('a[href^="#"]'); if (!link) return;
    if (link.hasAttribute("data-ss-page")) window.StudSearch.show(found.text, found.rows, found.opened[link.dataset.ssPage]);
    show(false);
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) show(false); });
  const r0 = render; render = function (...a) { const out = r0.apply(this, a); sync(); return out; };
  sync();
})();
