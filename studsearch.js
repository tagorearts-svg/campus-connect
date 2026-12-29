/* Student search: find by name, register number or roll number; then show attendance, results and fees pending.
   The database decides what each login may read, so a part the login cannot read is said so, never shown as "nothing". */
(() => {
  const SEL = "person_id,register_no,roll_no,semester,section_id,person:people!student_profiles_person_id_fkey!inner(full_name,is_active)";
  const role = () => S.me.role, has = k => typeof canView === "function" && canView(k);
  const canFees = () => role() === "admin" || has("fees");
  const canResults = () => role() === "admin" || role() === "hod" || role() === "faculty" || has("exams") || has("cgpa_marks") || has("model_marks");
  const canAtt = () => role() === "admin" || role() === "hod" || role() === "faculty" || has("attendance") || has("mark_attendance");
  const canLate = () => role() === "admin" || role() === "hod";   /* who the database lets read the late register */
  const cls = id => { const s = byId(L.sections, id); return s ? sectionLabel(s) : "No class"; };

  async function find(text) {
    const s = String(text || "").replace(/[,()"'\\%*]/g, " ").trim();
    if (s.length < 2) return null;
    const [byNo, byName] = await Promise.all([
      q(sb.from("student_profiles").select(SEL).or(`register_no.ilike.%${s}%,roll_no.ilike.%${s}%`).order("register_no").limit(25)),
      q(sb.from("student_profiles").select(SEL).ilike("person.full_name", `%${s}%`).order("register_no").limit(25))]);
    /* faculty: their whole department too (names, numbers and class only). Without the database function they keep the classes they teach. */
    let dept = [];
    if (role() === "faculty") {
      try { dept = (await q(sb.rpc("dept_students", { p_text: s })) || []).map(r => ({ ...r, person: { full_name: r.full_name } })); } catch (e) { console.warn(e); }
    }
    return [...new Map([...byNo, ...byName, ...dept].map(r => [r.person_id, r])).values()].slice(0, 30);
  }
  async function detail(row) {
    const id = row.person_id, mine = t => sb.from(t).select("*").eq("student_id", id);
    const [att, res, model, fees, late] = await Promise.all([
      canAtt() ? q(mine("attendance_summary")) : null,
      canResults() ? q(mine("semester_results").order("semester").order("subject")) : null,
      canResults() ? q(mine("model_marks").order("semester").order("subject")) : null,
      canFees() ? q(mine("fee_records").eq("status", "due").order("due_date")) : null,
      canLate() ? q(mine("student_late_entries").order("late_date", { ascending: false }).limit(300)) : null]);
    let names = [];
    if (att?.length) names = await q(sb.from("class_subjects").select("id,subjects(code,name)").in("id", att.map(a => a.class_subject_id)));
    return { row, att, res, model, fees, late, names };
  }

  /* ---------- drawing ---------- */
  const name = r => one(r.person)?.full_name || "–";
  const list = rows => rows === null ? `<p class="muted" style="margin:0">Type at least 2 letters or numbers.</p>`
    : !rows.length ? empty("No student found.", "search")
    : `<div class="list">${rows.map(r => `<button type="button" class="ss-row" data-act="ss-pick" data-id="${esc(r.person_id)}"><b>${esc(name(r))}</b><span class="faint">${esc(r.register_no || "")}${r.roll_no ? " · Roll " + esc(r.roll_no) : ""} · ${esc(cls(r.section_id))}</span></button>`).join("")}</div>`;
  const hidden = what => `<p class="muted" style="margin:0">Your login cannot see ${what}.</p>`;
  const none = text => `<p class="muted" style="margin:0">${role() === "admin" ? text : "Nothing here that your login can see."}</p>`;
  const pcBadge = p => badge(p + "%", tone(p));
  function attCard(d) {
    if (!d.att) return card("Attendance", hidden("attendance"));
    const a = d.att.filter(x => Number(x.conducted)), done = a.reduce((n, x) => n + Number(x.attended), 0), total = a.reduce((n, x) => n + Number(x.conducted), 0);
    if (!total) return card("Attendance", none("No attendance marked yet."));
    const sub = id => { const s = one(byId(d.names, id)?.subjects); return s ? `${s.code} ${s.name}` : "Subject"; };
    return card("Attendance", `<div class="stack"><p style="margin:0">Overall ${pcBadge(pct(done, total))} <span class="faint">${done} of ${total} periods${role() === "faculty" ? " (classes you can see)" : ""}</span></p>
      ${table(["Subject", "Attended", "%"], a.map(x => `<tr><td>${esc(sub(x.class_subject_id))}</td><td>${x.attended}/${x.conducted}</td><td>${pcBadge(pct(Number(x.attended), Number(x.conducted)))}</td></tr>`))}</div>`);
  }
  const lateTime = x => x.scanned_at ? new Date(x.scanned_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "–";
  const times = n => `${n} time${n > 1 ? "s" : ""}`;
  function lateCard(d) {
    if (!d.late) return card("Late coming", hidden("late entries"));
    if (!d.late.length) return card("Late coming", none("No late entry recorded."));
    return card("Late coming", `<div class="stack"><p style="margin:0">Late ${badge(times(d.late.length), "bad")}${d.late.length > 10 ? ` <span class="faint">last 10 shown</span>` : ""}</p>${table(["Date", "Time"], d.late.slice(0, 10).map(x => `<tr><td>${fmtShort(x.late_date)}</td><td>${lateTime(x)}</td></tr>`))}</div>`);
  }
  function resCard(d) {
    if (!d.res) return card("Results", hidden("results"));
    if (!d.res.length && !d.model.length) return card("Results", none("No marks entered yet."));
    const pass = d.res.filter(r => r.passed), cr = pass.reduce((n, r) => n + Number(r.credits), 0);
    const cgpa = cr ? (pass.reduce((n, r) => n + Number(r.credits) * Number(r.grade_point), 0) / cr).toFixed(2) : "–";
    const arrears = d.res.filter(r => !r.passed).length;
    const total = r => r.internal === null || r.internal === undefined ? +(Number(r.grade_point) * 10).toFixed(2) : Number(r.internal) + Number(r.external);
    const sems = [...new Set(d.res.map(r => r.semester))];
    return card("Results", `<div class="stack">${d.res.length ? `<p style="margin:0">CGPA <b>${cgpa}</b> ${arrears ? badge(arrears + (arrears > 1 ? " arrears" : " arrear"), "bad") : badge("No arrears", "ok")}</p>` : ""}
      ${sems.map(s => `<h3 style="margin:0;font-size:.95rem">Semester ${s}</h3>${table(["Subject", "Total", "Result"], d.res.filter(r => r.semester === s).map(r => `<tr><td>${esc(r.subject)}</td><td>${total(r)}</td><td>${badge(r.passed ? "Pass" : "Arrear", r.passed ? "ok" : "bad")}</td></tr>`))}`).join("")}
      ${d.model.length ? `<h3 style="margin:0;font-size:.95rem">Model exam</h3>${table(["Subject", "Sem", "Marks"], d.model.map(m => `<tr><td>${esc(m.subject)}</td><td>${m.semester}</td><td>${m.absent ? badge("Absent", "bad") : `${m.marks} / ${m.max_marks}`}</td></tr>`))}` : ""}</div>`);
  }
  function feeCard(d) {
    if (!d.fees) return card("Fees pending", hidden("fees"));
    if (!d.fees.length) return card("Fees pending", `<p class="muted" style="margin:0">No fee is pending in the app.</p>`);
    const sum = d.fees.reduce((n, f) => n + Number(f.amount), 0);
    return card("Fees pending", `<div class="stack"><p style="margin:0">Total ${badge(inr(sum), "bad")}</p>${table(["Fee", "Amount", "Due"], d.fees.map(f => `<tr><td>${esc(f.fee_head)}${f.verify_status === "pending" ? ` <span class="faint">(payment being checked)</span>` : ""}</td><td>${inr(f.amount)}</td><td>${f.due_date ? fmtShort(f.due_date) : "–"}</td></tr>`))}</div>`);
  }
  const sheet = d => !d ? "" : `<section class="card stack"><div class="row between" style="gap:8px"><div><h2 style="margin:0;font-size:1.15rem">${esc(name(d.row))}</h2>
      <div class="faint">${esc(d.row.register_no || "")}${d.row.roll_no ? " · Roll " + esc(d.row.roll_no) : ""} · ${esc(cls(d.row.section_id))}${d.row.semester ? " · Semester " + d.row.semester : ""}</div></div>
      <button class="btn btn-ghost btn-sm" data-act="ss-back">Back to list</button></div></section>${attCard(d)}${lateCard(d)}${resCard(d)}${feeCard(d)}`;

  /* a short answer for the chatbot */
  function brief(d) {
    const line = (label, text) => `<br>${label}: ${text}`;
    const blank = text => role() === "admin" ? text : "nothing your login can see";
    let att = "your login cannot see this", res = att, fee = att, late = att;
    if (d.att) {
      const done = d.att.reduce((n, x) => n + Number(x.attended), 0), total = d.att.reduce((n, x) => n + Number(x.conducted), 0);
      att = total ? `<b>${pct(done, total)}%</b> (${done} of ${total} periods${role() === "faculty" ? " you can see" : ""})` : blank("not marked yet");
    }
    if (d.late) late = d.late.length ? `<b>${times(d.late.length)}</b>, last on ${fmtShort(d.late[0].late_date)}` : blank("no late entry recorded");
    if (d.res) {
      const pass = d.res.filter(r => r.passed), cr = pass.reduce((n, r) => n + Number(r.credits), 0), arrears = d.res.length - pass.length;
      res = d.res.length ? `CGPA <b>${cr ? (pass.reduce((n, r) => n + Number(r.credits) * Number(r.grade_point), 0) / cr).toFixed(2) : "–"}</b>, ${arrears ? `<b>${arrears}</b> arrear${arrears > 1 ? "s" : ""}` : "no arrears"}`
        : d.model.length ? `model exam marks for ${d.model.length} subject${d.model.length > 1 ? "s" : ""}` : blank("no marks entered yet");
    }
    if (d.fees) fee = d.fees.length ? `<b>${inr(d.fees.reduce((n, f) => n + Number(f.amount), 0))}</b>` : "no fee is pending in the app";
    return `<b>${esc(name(d.row))}</b><br>${esc(d.row.register_no || "")}${d.row.roll_no ? " · Roll " + esc(d.row.roll_no) : ""} · ${esc(cls(d.row.section_id))}`
      + line("Attendance", att) + line("Late coming", late) + line("Results", res) + line("Fees pending", fee);
  }

  const view = () => `${pageHead("Student Search", "Search by name, register number or roll number.")}
    <section class="card stack" ${S.data.ssStu ? "hidden" : ""} id="ss-find"><input class="input" id="ss-q" type="search" autocomplete="off" placeholder="Name, register no. or roll no." aria-label="Search students" value="${esc(S.ui.ssQ || "")}">
      <div id="ss-list">${list(S.data.ssRows === undefined ? null : S.data.ssRows)}</div></section>
    <div id="ss-sheet" class="stack">${sheet(S.data.ssStu)}</div>`;

  let timer, seq = 0;
  async function search(text) {
    S.ui.ssQ = text; const n = ++seq;
    let rows = null;
    try { rows = await find(text); } catch (e) { return toast(errMsg(e), "bad"); }
    if (n !== seq) return;                       /* a newer search has started */
    S.data.ssRows = rows;
    const box = document.getElementById("ss-list"); if (box) box.innerHTML = list(rows);
  }
  document.addEventListener("input", e => { if (e.target.id !== "ss-q") return; clearTimeout(timer); const v = e.target.value; S.ui.ssQ = v; timer = setTimeout(() => search(v), 300); });
  ACT["ss-pick"] = async t => {
    const row = (S.data.ssRows || []).find(r => r.person_id === t.dataset.id); if (!row) return;
    try { S.data.ssStu = await detail(row); rerender(); window.scrollTo(0, 0); } catch (e) { toast(errMsg(e), "bad"); }
  };
  ACT["ss-back"] = () => { S.data.ssStu = null; if (S.data.ssRows === undefined && S.ui.ssQ) search(S.ui.ssQ); rerender(); };

  /* ---------- menus ---------- */
  for (const r of ["admin", "hod", "faculty", "office"]) {
    LOAD[r] = LOAD[r] || {}; VIEWS[r] = VIEWS[r] || {};
    LOAD[r].studsearch = async () => {};
    VIEWS[r].studsearch = view;
  }
  const ITEM = ["studsearch", "Student Search", "search"];
  const addTo = groups => { if (groups?.[0] && !groups.some(g => g[1].some(x => x[0] === ITEM[0]))) groups[0][1].splice(1, 0, ITEM); };
  const officeMay = () => has("students") || has("fees") || has("attendance") || has("exams") || has("cgpa_marks") || has("model_marks");
  const menus = () => { ["admin", "hod", "faculty"].forEach(r => addTo(NAV[r])); if (S.me?.role === "office" && officeMay()) addTo(NAV.office); };
  { const o = officeNav; officeNav = function () { o.apply(this, arguments); menus(); }; }
  menus();
  ERP_GROUPS.find(g => g[2].includes("students"))?.[2].splice(1, 0, "studsearch");

  /* a search button on the dashboard, above the circulars */
  const button = () => `<a class="ss-open" href="#studsearch">${icon("search", "sm")} Search student by name or number</a>`;
  for (const r of ["admin", "hod", "faculty", "office"]) {
    const dash = VIEWS[r].dashboard; if (!dash) continue;
    VIEWS[r].dashboard = (...a) => { const h = dash(...a); if (r === "office" && !officeMay()) return h; const i = h.indexOf('<section class="feed'); return i < 0 ? button() + h : h.slice(0, i) + button() + h.slice(i); };
  }
  /* used by the chatbot; show() fills the Student Search page before it opens */
  window.StudSearch = {
    may: () => !!S.me && (["admin", "hod", "faculty"].includes(role()) || (role() === "office" && officeMay())),
    find, detail, brief, name, cls,
    show: (text, rows, d) => { clearTimeout(timer); seq++; S.ui.ssQ = text; S.data.ssRows = rows; S.data.ssStu = d || null; if (S.route === "studsearch") rerender(); },
  };
  if (S.booted && S.me) rerender();
})();
