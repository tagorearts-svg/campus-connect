/* ================= Study: syllabus, lesson plan, academic calendar, CGPA and arrears,
   doubt box and anonymous teaching feedback ================= */
const edStaff = () => ["admin", "hod", "faculty"].includes(S.me.role);
const edFld = (id, label, html) => `<div class="field"><label for="${id}">${label}</label>${html}</div>`;
const edSel = (id, list, cur, extra = "") => `<select class="input" id="${id}" ${extra}>${list.map(([v, l]) => `<option value="${esc(String(v))}" ${String(v) === String(cur) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const edCancel = `<button class="btn btn-ghost" data-act="close-modal">Cancel</button>`;
const edMyDept = () => S.me.department_id || (S.me.role === "student" ? courseOf(mySection())?.department_id : null) || "";
const edMine = () => S.me.role === "student" ? L.allocations.filter(a => a.section_id === S.sp?.section_id) : myAllocations();
const edSeen = () => {
  if (S.me.role === "admin") return L.allocations;
  if (S.me.role !== "hod") return edMine();
  return L.allocations.filter(a => teachesAlloc(a, S.me.id) || courseOf(byId(L.sections, a.section_id))?.department_id === S.me.department_id);
};
const edName = cs => S.me.role === "student" ? (subjectOf(cs)?.name || "?") : csLabel(cs);
/* A class picker shared by the lesson plan and the doubt box. */
const edPick = (key, list) => {
  const cur = list.some(a => a.id === S.ui[key]) ? S.ui[key] : list[0]?.id;
  return { cur, html: list.length ? edFld("ed-" + key, "Class and subject", edSel("ed-" + key, list.map(a => [a.id, edName(a)]), cur, `data-ed="${key}"`)) : "" };
};
document.addEventListener("change", e => { const k = e.target.dataset?.ed; if (k) { S.ui[k] = e.target.value; refresh(); } });
const edFail = (b, done) => e => { done(); toast(errMsg(e), "bad"); };

/* ---------- 1. Syllabus ---------- */
async function syLoad() { S.data.syl = await fetchAll(() => sb.from("syllabus").select("*").order("semester").order("subject")); }
function syView() {
  const all = S.data.syl || [], depts = L.departments.filter(d => all.some(x => x.department_id === d.id) || L.courses.some(c => c.department_id === d.id));
  const cur = depts.some(d => d.id === S.ui.syDept) ? S.ui.syDept : depts.some(d => d.id === edMyDept()) ? edMyDept() : depts[0]?.id;
  const list = all.filter(x => x.department_id === cur), sems = [...new Set(list.map(x => x.semester))].sort((a, b) => a - b);
  const item = x => `<div class="res-link"><div class="res-tx"><b>${esc(x.subject)}</b></div><div class="row"><button class="btn btn-primary btn-sm" data-act="open-stored" data-bucket="study-materials" data-path="${esc(x.file_path)}">Open</button>${S.me.role === "admin" || (edStaff() && x.uploaded_by === S.me.id) ? `<button class="btn btn-ghost btn-sm" data-act="sy-del" data-id="${x.id}">Remove</button>` : ""}</div></div>`;
  return `${pageHead("Syllabus", "The syllabus for each department, semester by semester.", edStaff() ? `<button class="btn btn-primary" data-act="sy-new">+ Upload syllabus</button>` : "")}
  <section class="card stack">${edFld("sy-pick", "Department", edSel("sy-pick", depts.map(d => [d.id, d.name]), cur, `data-ed="syDept"`))}
  ${sems.map(n => `${pdSec("Semester " + n)}${list.filter(x => x.semester === n).map(item).join("")}`).join("") || empty("No syllabus for this department yet.", "book")}</section>`;
}
ACT["sy-new"] = () => openModal({ title: "Upload syllabus", body: `<div class="stack">
  ${edFld("sy-d", "Department", edSel("sy-d", L.departments.map(d => [d.id, d.name]), $("#sy-pick")?.value || edMyDept()))}
  ${edFld("sy-sub", "Subject (or “All subjects”)", `<input class="input" id="sy-sub" maxlength="150" list="sy-subs"><datalist id="sy-subs">${[...new Set(L.subjects.map(s => s.name))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>`)}
  ${edFld("sy-sem", "Semester", edSel("sy-sem", [1, 2, 3, 4, 5, 6].map(n => [n, n]), 1))}
  ${edFld("sy-file", "PDF file (up to 25 MB)", `<input class="input" id="sy-file" type="file" accept=".pdf">`)}</div>`,
  foot: `${edCancel}<button class="btn btn-primary" data-act="sy-save">Upload</button>` });
ACT["sy-save"] = async b => {
  const department_id = $("#sy-d").value, subject = $("#sy-sub").value.trim(), file = $("#sy-file").files[0];
  if (!subject) return toast("Type the subject name.", "bad");
  if (!file || !/\.pdf$/i.test(file.name) || file.size > 25 * 1048576) return toast("Choose a PDF up to 25 MB.", "bad");
  const done = await busyBtn(b); let path = null;
  try {
    path = await uploadFile("study-materials", file);
    await q(sb.from("syllabus").insert({ department_id, subject, semester: Number($("#sy-sem").value), file_path: path }));
    S.ui.syDept = department_id; closeModal(); toast("Syllabus uploaded"); await refresh();
  } catch (e) { if (path) sb.storage.from("study-materials").remove([path]).catch(() => {}); done(); toast(errMsg(e), "bad"); }
};
ACT["sy-del"] = t => confirmBox("Remove this syllabus?", "Students will no longer see it.", "Remove", async () => {
  const x = (S.data.syl || []).find(v => v.id === t.dataset.id);
  try { await q(sb.from("syllabus").delete().eq("id", x.id)); sb.storage.from("study-materials").remove([x.file_path]).catch(() => {}); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- 2. Lesson plan and progress ---------- */
async function lpLoad() { S.data.lesson = await fetchAll(() => sb.from("lesson_units").select("*").order("class_subject_id").order("unit_no")); }
const lpCanEdit = cs => S.me.role === "admin" || (edStaff() && teachesAlloc(cs, S.me.id));
function lpView() {
  const all = S.data.lesson || [], list = edSeen(), pick = edPick("lpCs", list), cs = byId(list, pick.cur);
  const stats = id => { const u = all.filter(x => x.class_subject_id === id); return { u, n: u.filter(x => x.done_on).length }; };
  const bar = (n, total) => `<progress class="ed-bar" max="${total || 1}" value="${n}" aria-label="${n} of ${total} units covered"></progress>`;
  const s = cs ? stats(cs.id) : { u: [], n: 0 }, edit = cs && lpCanEdit(cs);
  const overview = ["admin", "hod", "student"].includes(S.me.role) ? list.filter(a => stats(a.id).u.length).map(a => { const t = stats(a.id); return `<div class="res-link"><div class="res-tx"><b>${esc(edName(a))}</b><span class="muted">${S.me.role === "student" ? "" : esc(staffName(a.faculty_id)) + " · "}${t.n} of ${t.u.length} units covered</span></div>${bar(t.n, t.u.length)}</div>`; }).join("") : "";
  return `${pageHead("Lesson Plan", "Units planned for each subject and how far the class has reached.")}
  <section class="card stack">${pick.html || empty("No classes to show yet.", "list")}
    ${cs ? `<div class="res-link"><b>${s.n} of ${s.u.length} units covered</b>${bar(s.n, s.u.length)}</div>` : ""}
    ${s.u.map(u => `<div class="res-link"><div class="res-tx"><b>${u.unit_no}. ${esc(u.title)}</b><span class="muted">${u.done_on ? "Covered on " + fmtDate(u.done_on) : u.planned_date ? "Planned for " + fmtDate(u.planned_date) : "Not covered yet"}</span></div>
      ${edit ? `<div class="row"><button class="btn ${u.done_on ? "btn-ghost" : "btn-primary"} btn-sm" data-act="lp-done" data-id="${u.id}">${u.done_on ? "Undo" : "Mark covered"}</button><button class="btn btn-ghost btn-sm" data-act="lp-del" data-id="${u.id}">Remove</button></div>` : u.done_on ? badge("Covered", "ok") : ""}</div>`).join("")}
    ${cs && !s.u.length ? empty("No units added for this subject yet.", "list") : ""}
    ${edit ? `<div class="row"><button class="btn btn-primary" data-act="lp-new" data-id="${cs.id}">+ Add units</button></div>` : ""}</section>
  ${overview ? `<section class="card stack"><h3 style="margin:0">All subjects</h3>${overview}</section>` : ""}`;
}
ACT["lp-new"] = t => openModal({ title: "Add units", body: `<div class="stack">${edFld("lp-txt", "One unit or topic per line", `<textarea class="input" id="lp-txt" rows="8" placeholder="Unit 1: Introduction&#10;Unit 2: Journal entries"></textarea>`)}
  ${edFld("lp-date", "Planned date for these (optional)", `<input class="input" id="lp-date" type="date">`)}</div>`, foot: `${edCancel}<button class="btn btn-primary" data-act="lp-save" data-id="${t.dataset.id}">Add</button>` });
ACT["lp-save"] = async b => {
  const lines = $("#lp-txt").value.split("\n").map(x => x.trim().slice(0, 200)).filter(Boolean), cs = b.dataset.id;
  if (!lines.length || lines.length > 60) return toast("Type 1 to 60 units, one per line.", "bad");
  const last = Math.max(0, ...(S.data.lesson || []).filter(x => x.class_subject_id === cs).map(x => x.unit_no)), done = await busyBtn(b);
  try { await q(sb.from("lesson_units").insert(lines.map((title, i) => ({ class_subject_id: cs, unit_no: last + i + 1, title, planned_date: $("#lp-date").value || null })))); closeModal(); toast("Units added"); await refresh(); }
  catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["lp-done"] = async b => {
  const u = (S.data.lesson || []).find(x => x.id === b.dataset.id), done = await busyBtn(b);
  try { await q(sb.from("lesson_units").update({ done_on: u.done_on ? null : TODAY }).eq("id", u.id)); await refresh(); } catch (e) { edFail(b, done)(e); }
};
ACT["lp-del"] = t => confirmBox("Remove this unit?", "It will be taken out of the lesson plan.", "Remove", async () => {
  try { await q(sb.from("lesson_units").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- 3. Academic calendar (from holidays, exams and events already in the app) ---------- */
async function calLoad() {
  const [exams, events, hol] = await Promise.all([FETCH.exams(), FETCH.events(), q(sb.from("holidays").select("*").order("on_date")).catch(() => L.holidays || [])]);
  L.holidays = hol; await loadDeptHol(); S.data.cal = { exams, events };
}
function calView() {
  const d = S.data.cal || { exams: [], events: [] }, ym = S.ui.calYm || TODAY.slice(0, 7), [y, m] = ym.split("-").map(Number);
  const dept = edMyDept(), aud = S.me.role === "student" ? "students" : "staff", course = S.me.role === "student" ? courseOf(mySection())?.id : null;
  const shift = n => iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
  let working = 0; const days = [];
  for (let i = 1; i <= new Date(y, m, 0).getDate(); i++) {
    const date = new Date(y, m - 1, i), ds = iso(date), hol = hdFor(ds, dept, aud), items = [];
    if (date.getDay() !== 0 && !hol) working++;
    if (hol) items.push([badge("Holiday", "bad"), hol]);
    d.exams.filter(e => e.exam_date === ds).forEach(e => { const s = byId(L.subjects, e.subject_id); if (!course || s?.course_id === course) items.push([badge("Exam", "info"), [e.exam_type, s?.name, e.session].filter(Boolean).join(" · ")]); });
    d.events.filter(e => e.event_date === ds).forEach(e => items.push([badge("Event", "ok"), e.title]));
    if (items.length) days.push(`<div class="res-link ed-day"><div class="res-tx"><b>${fmtShort(date)}</b><span class="muted">${date.toLocaleDateString("en-IN", { weekday: "long" })}${ds === TODAY ? " · Today" : ""}</span></div><div class="stack ed-items">${items.map(([b, t]) => `<div>${b} ${esc(t)}</div>`).join("")}</div></div>`);
  }
  return `${pageHead("Academic Calendar", "Working days, holidays, exams and events in one place.")}
  <section class="card stack"><div class="row between"><button class="btn btn-ghost btn-sm" data-act="ui" data-k="calYm" data-v="${shift(-1)}">‹ Previous</button><h3 style="margin:0">${new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3><button class="btn btn-ghost btn-sm" data-act="ui" data-k="calYm" data-v="${shift(1)}">Next ›</button></div>
    <p class="muted">${working} working days this month (Sundays and holidays left out).</p>
    ${days.join("") || empty("No holidays, exams or events this month.", "cal")}</section>`;
}

/* ---------- 4. CGPA and arrears ----------
   Staff choose department and class, tap a student's name, then enter internal and external marks
   one semester at a time. Grade point = total out of 100 / 10. */
const CG_SEL = "id,semester,subject,credits,grade_point,passed,internal,external,internal_max";
/* Admin, or faculty, HOD and office staff given the "Enter CGPA marks" tick. */
const cgMayEnter = sec => S.me.role === "office" ? secInScope(sec) : !!S.me.department_id && deptOfSection(sec) === S.me.department_id;
const cgCanEdit = () => S.me.role === "admin" || (canManage("cgpa_marks") && cgMayEnter(byId(L.sections, S.ui.cgSec)?.id));
/* The super admin chooses how 100 marks split between internal and external. */
const cgTheory = () => Number(S.data.cgRule?.theory_internal) || 30;
const cgPractical = () => Number(S.data.cgRule?.practical_internal) || 40;
const cgNum = v => v === null || v === undefined ? "" : Number(v);
/* Pass needs 40 in total and 40% of the end semester paper. */
const cgPass = (i, e, imax) => i + e >= 40 && e >= Math.ceil((100 - imax) * 0.4);
/* A typed code becomes the full "code · name" when the app knows it, so one paper is never saved twice. */
const cgSubject = text => {
  const t = String(text || "").trim().replace(/\s+/g, " "), code = t.split("·")[0].trim().toUpperCase();
  const known = L.subjects.find(x => String(x.code || "").toUpperCase() === code);
  return known ? [known.code, known.name].filter(Boolean).join(" · ") : /^\S+$/.test(t) ? t.toUpperCase() : t;
};
/* Admin sees every class, an HOD the department's, a teacher the classes they teach or advise. */
function cgSections(key = "cgpa_marks") {
  if (S.me.role === "admin") return L.sections;
  const granted = canManage(key);
  if (S.me.role === "office") return granted ? L.sections.filter(s => secInScope(s.id)) : [];
  const own = new Set(myAllocations().map(a => a.section_id));
  return L.sections.filter(s => own.has(s.id) || s.advisor_id === S.me.id || ((S.me.role === "hod" || granted) && courseOf(s)?.department_id === S.me.department_id));
}
function cgChoice(key) {
  const secs = cgSections(key), depts = L.departments.filter(d => secs.some(s => courseOf(s)?.department_id === d.id));
  const dept = depts.some(d => d.id === S.ui.cgDept) ? S.ui.cgDept : depts.some(d => d.id === edMyDept()) ? edMyDept() : depts[0]?.id;
  const classes = secs.filter(s => courseOf(s)?.department_id === dept).sort((a, b) => sectionLabel(a).localeCompare(sectionLabel(b)));
  return { depts, dept, classes, sec: classes.some(s => s.id === S.ui.cgSec) ? S.ui.cgSec : classes[0]?.id };
}
const cgByStudent = (ids, sel) => ids.length ? fetchAll(() => sb.from("semester_results").select(sel).in("student_id", ids).order("id")) : [];
async function cgLoad() {
  if (S.me.role === "student") { S.data.cg = await q(sb.from("semester_results").select(CG_SEL).eq("student_id", S.me.id).order("semester").order("subject")); return; }
  if (S.ui.cgStudent) { S.data.cg = await q(sb.from("semester_results").select(CG_SEL).eq("student_id", S.ui.cgStudent.id).order("semester").order("subject")); return; }
  S.data.cgRule = (await q(sb.from("result_rules").select("theory_internal,practical_internal").limit(1)))?.[0];
  const { sec } = cgChoice(), studs = sec ? await roster(sec) : [];
  S.data.cgList = { studs, rows: await cgByStudent(studs.map(s => s.id), "student_id,semester,credits,grade_point,passed") };
}
const cgAvg = rows => { const p = rows.filter(r => r.passed), c = p.reduce((s, r) => s + Number(r.credits), 0); return c ? (p.reduce((s, r) => s + Number(r.credits) * Number(r.grade_point), 0) / c).toFixed(2) : "–"; };
const cgTotal = r => r.internal === null || r.internal === undefined ? +(Number(r.grade_point) * 10).toFixed(2) : Number(r.internal) + Number(r.external);
function cgSheet(rows) {
  if (!rows.length) return `<section class="card">${empty("No semester marks entered yet.", "file")}</section>`;
  const arrears = rows.filter(r => !r.passed), sems = [...new Set(rows.map(r => r.semester))].sort((a, b) => a - b), edit = cgCanEdit();
  return `<div class="grid g3">${stat("CGPA", cgAvg(rows), "Passed papers only", "cap", "ok")}${stat("Arrears", arrears.length, "", "alert", arrears.length ? "bad" : "")}${stat("Semesters", sems.length, "of 6 entered", "cal")}</div>
  ${arrears.length ? card("Pending papers (arrears)", arrears.map(r => `<div class="res-link"><b>${esc(r.subject)}</b><span class="muted">Semester ${r.semester}</span></div>`).join(""), "", "stack") : ""}
  ${sems.map(n => { const s = rows.filter(r => r.semester === n); return card(`Semester ${n} <span class="muted">· GPA ${cgAvg(s)}</span>`, table(["Subject", "Credits", "Internal", "External", "Total", "Result", ...(edit ? [""] : [])], s.map(r => `<tr><td>${esc(r.subject)}</td><td class="num">${Number(r.credits)}</td><td class="num">${cgNum(r.internal) === "" ? "–" : cgNum(r.internal)}</td><td class="num">${cgNum(r.external) === "" ? "–" : cgNum(r.external)}</td><td class="num">${cgTotal(r)}</td><td>${badge(r.passed ? "Pass" : "Arrear", r.passed ? "ok" : "bad")}</td>${edit ? `<td><button class="btn btn-ghost btn-sm" data-act="cg-del" data-id="${r.id}">Remove</button></td>` : ""}</tr>`))); }).join("")}
  <p class="muted">Worked out by the app from the marks entered. The university mark sheet is the official record.</p>`;
}
function cgView() {
  if (S.me.role === "student") return `${pageHead("CGPA & Arrears", "Your semester marks and pending papers.")}${cgSheet(S.data.cg || [])}`;
  const who = S.ui.cgStudent;
  if (who) return `${pageHead(who.name, esc(who.reg || "No register number"), `<button class="btn btn-ghost" data-act="cg-back">‹ Back to class</button>${cgCanEdit() ? `<button class="btn btn-primary" data-act="cg-form">Enter semester marks</button>` : ""}`)}${cgSheet(S.data.cg || [])}`;
  const c = cgChoice(), d = S.data.cgList || { studs: [], rows: [] };
  return `${pageHead("CGPA & Arrears", cgCanEdit() ? "Choose the class, then tap a student to enter or see marks." : "Choose the class, then tap a student to see marks.", isSuper() ? `<button class="btn btn-ghost" data-act="cg-rule">Marks split: ${cgTheory()} + ${100 - cgTheory()}</button>` : "")}
  <section class="card stack">${c.depts.length ? edFld("cg-dept", "Department", edSel("cg-dept", c.depts.map(x => [x.id, x.name]), c.dept, `data-ed="cgDept"`)) + edFld("cg-sec", "Class", edSel("cg-sec", c.classes.map(x => [x.id, sectionLabel(x)]), c.sec, `data-ed="cgSec"`)) : empty("No classes to show.", "users")}
  ${d.studs.map(s => { const r = d.rows.filter(x => x.student_id === s.id), n = new Set(r.map(x => x.semester)).size, a = r.filter(x => !x.passed).length;
    return `<button type="button" class="ed-name" data-act="cg-open" data-id="${s.id}"><span class="ed-who"><b>${esc(s.name)}</b><span class="muted">${esc(s.reg || "No register number")}${n ? ` · ${n} of 6 semesters · CGPA ${cgAvg(r)}` : " · No marks yet"}</span></span>${a ? badge(a + (a > 1 ? " arrears" : " arrear"), "bad") : n ? badge("No arrears", "ok") : ""}<span aria-hidden="true">›</span></button>`; }).join("")}
  ${c.sec && !d.studs.length ? empty("No active students in this class.", "users") : ""}</section>`;
}
ACT["cg-open"] = t => {
  const s = (S.data.cgList?.studs || []).find(x => x.id === t.dataset.id), c = cgChoice(); if (!s) return;
  Object.assign(S.ui, { cgDept: c.dept, cgSec: c.sec, cgStudent: { id: s.id, reg: s.reg, name: s.name } }); S.data.cg = []; window.scrollTo(0, 0); refresh();
};
ACT["cg-back"] = () => { S.ui.cgStudent = null; refresh(); };

ACT["cg-rule"] = () => {
  const box = (id, label, val) => edFld(id, label, `<input class="input" id="${id}" type="number" inputmode="numeric" min="0" max="100" step="1" value="${val}">`);
  openModal({ title: "Marks split", body: `<div class="stack"><p class="muted">Type the internal marks. External is the rest of 100. For 30 + 70, type 30.</p>
    ${box("cg-rt", "Theory: internal marks", cgTheory())}${box("cg-rp", "Practical: internal marks", cgPractical())}</div>`,
    foot: `${edCancel}<button class="btn btn-primary" data-act="cg-rule-save">Save</button>` });
};
ACT["cg-rule-save"] = async b => {
  const theory_internal = Number($("#cg-rt").value), practical_internal = Number($("#cg-rp").value);
  if ([theory_internal, practical_internal].some(n => !(Number.isInteger(n) && n > 0 && n < 100))) return toast("Type a whole number from 1 to 99.", "bad");
  const done = await busyBtn(b);
  try {
    const r = await q(sb.from("result_rules").update({ theory_internal, practical_internal }).eq("id", 1).select());
    if (!r.length) { done(); return toast("Only the super admin can change this.", "bad"); }
    closeModal(); toast("Marks split saved"); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};

/* The entry screen: one student, one semester. */
const cgRow = (r = {}) => {
  const imax = Number(r.internal_max) || cgTheory(), has = cgNum(r.internal) !== "";
  const papers = [[cgTheory(), "Theory"], [cgPractical(), "Practical"]];
  if (!papers.some(p => p[0] === imax)) papers.push([imax, "Earlier"]);
  const sel = papers.findIndex(p => p[0] === imax);
  return `<div class="ed-mark">
  <input class="input ed-wide" data-c="subject" aria-label="Subject code" placeholder="Subject code" maxlength="150" list="cg-subs" autocomplete="off" autocapitalize="characters" value="${esc(r.subject || "")}" ${r.id ? "readonly" : ""}>
  <label>Credits<input class="input" data-c="credits" type="number" inputmode="decimal" min="0.5" max="20" step="0.5" value="${r.credits ? Number(r.credits) : ""}"></label>
  <label>Paper<select class="input" data-c="imax">${papers.map(([v, l], i) => `<option value="${v}" ${i === sel ? "selected" : ""}>${l} ${v} + ${100 - v}</option>`).join("")}</select></label>
  <label>Internal<input class="input" data-c="internal" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="${has ? cgNum(r.internal) : ""}"></label>
  <label>External<input class="input" data-c="external" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="${has ? cgNum(r.external) : ""}"></label>
  <span class="ed-total" data-c="total">${has ? "Total " + cgTotal(r) : ""}</span>
  <label>Result<select class="input" data-c="res"><option value="pass">Pass</option><option value="fail" ${r.id && !r.passed ? "selected" : ""}>Fail</option></select></label></div>`;
};
/* Typing marks shows the total and sets Pass or Fail; it can still be changed by hand. */
document.addEventListener("input", e => {
  const row = e.target.closest?.(".ed-mark"); if (!row || !["internal", "external", "imax"].includes(e.target.dataset.c)) return;
  const el = c => row.querySelector(`[data-c="${c}"]`), i = el("internal").value, x = el("external").value;
  el("total").textContent = i === "" && x === "" ? "" : "Total " + (Number(i) + Number(x));
  if (i !== "" && x !== "") el("res").value = cgPass(Number(i), Number(x), Number(el("imax").value)) ? "pass" : "fail";
});
/* Shows what is already saved, plus the subjects already typed for classmates so they are not typed again. */
async function cgFill() {
  const sem = Number($("#cgf-sem").value), box = $("#cgf-rows"), id = S.ui.cgStudent.id, key = id + "|" + sem;
  box.dataset.key = key; box.innerHTML = `<p class="muted">Loading…</p>`;
  const mine = (S.data.cg || []).filter(r => r.semester === sem);
  let others = [];
  try {
    const ids = (S.data.cgList?.studs || []).map(s => s.id).filter(x => x !== id);
    others = (await cgByStudent(ids, "semester,subject,credits,internal_max")).filter(r => r.semester === sem);
  } catch (e) { toast(errMsg(e), "bad"); }
  if (!box.isConnected || box.dataset.key !== key) return;
  const seen = new Set(mine.map(r => r.subject)), extra = [];
  others.forEach(r => { if (!seen.has(r.subject)) { seen.add(r.subject); extra.push({ subject: r.subject, credits: r.credits, internal_max: r.internal_max }); } });
  extra.sort((a, b) => a.subject.localeCompare(b.subject));
  const rows = [...mine, ...extra];
  box.innerHTML = rows.length ? rows.map(cgRow).join("") + cgRow() : cgRow().repeat(5);
}
document.addEventListener("change", e => { if (e.target.id === "cgf-sem") cgFill(); });
ACT["cg-form"] = () => {
  const who = S.ui.cgStudent, entered = new Set((S.data.cg || []).map(r => r.semester)), next = [1, 2, 3, 4, 5, 6].find(n => !entered.has(n)) || 1;
  openModal({ title: esc(who.name), wide: true, body: `<div class="stack"><span class="muted">${esc(who.reg || "")}</span>
    ${edFld("cgf-sem", "Semester", edSel("cgf-sem", [1, 2, 3, 4, 5, 6].map(n => [n, "Semester " + n + (entered.has(n) ? " (entered)" : "")]), next))}
    <datalist id="cg-subs">${L.subjects.filter(s => s.code).map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join("")}</datalist>
    <p class="muted">For an absent student, leave the marks empty and choose Fail. Subjects left empty with Pass are not saved.</p>
    <div id="cgf-rows"></div>
    <button type="button" class="btn btn-ghost" data-act="cg-more">+ Add another subject</button></div>`,
    foot: `${edCancel}<button class="btn btn-primary" data-act="cg-put">Save marks</button>` });
  cgFill();
};
ACT["cg-more"] = () => $("#cgf-rows").insertAdjacentHTML("beforeend", cgRow());
ACT["cg-put"] = async b => {
  const who = S.ui.cgStudent, semester = Number($("#cgf-sem").value), rows = [];
  if (!who.reg) return toast("This student has no register number. Add it in Students first.", "bad");
  for (const el of document.querySelectorAll("#cgf-rows .ed-mark")) {
    const v = c => el.querySelector(`[data-c="${c}"]`).value.trim(), subject = v("subject") && cgSubject(v("subject")).slice(0, 150);
    const passed = v("res") === "pass", blank = v("internal") === "" && v("external") === "";
    if (blank && passed) continue;
    if (!subject) return toast("Type the subject code for every mark you enter.", "bad");
    const credits = Number(v("credits")), imax = Number(v("imax"));
    if (!(credits > 0 && credits <= 20)) return toast(`Check the credits for ${subject}.`, "bad");
    if (passed && (v("internal") === "" || v("external") === "")) return toast(`Enter both internal and external marks for ${subject}.`, "bad");
    const internal = Number(v("internal")), external = Number(v("external"));
    if (!(internal >= 0 && internal <= imax)) return toast(`Internal for ${subject} must be 0 to ${imax}.`, "bad");
    if (!(external >= 0 && external <= 100 - imax)) return toast(`External for ${subject} must be 0 to ${100 - imax}.`, "bad");
    rows.push({ register_no: who.reg, semester, subject, credits, internal, external, internal_max: imax, grade_point: (internal + external) / 10, passed });
  }
  if (!rows.length) return toast("Enter marks for at least one subject.", "bad");
  const done = await busyBtn(b);
  try {
    const r = await q(sb.rpc("results_save", { rows }));
    if (r.unknown.length) { done(); return toast("This register number was not found.", "bad"); }
    closeModal(); toast(`Semester ${semester} saved.`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["cg-del"] = t => confirmBox("Remove this mark?", "It will be taken off the student's record in the app.", "Remove", async () => {
  try { await q(sb.from("semester_results").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- Model exam marks: same steps as CGPA (department, class, student, semester) ---------- */
const MX_SEL = "id,student_id,semester,subject,marks,max_marks,absent";
const mxMax = () => Number(S.settings?.model_max) || 100;
const mxPass = r => !r.absent && Number(r.marks) >= Math.ceil(Number(r.max_marks) * 0.4);
const mxCanEdit = () => S.me.role === "admin" || (canManage("model_marks") && cgMayEnter(byId(L.sections, S.ui.cgSec)?.id));
const mxMine = id => q(sb.from("model_marks").select(MX_SEL).eq("student_id", id).order("semester").order("subject"));
async function mxLoad() {
  if (S.me.role === "student") { S.data.mx = await mxMine(S.me.id); return; }
  if (S.ui.mxStudent) { S.data.mx = await mxMine(S.ui.mxStudent.id); return; }
  const { sec } = cgChoice("model_marks"), studs = sec ? await roster(sec) : [];
  S.data.mxList = { studs, rows: await mxFor(studs.map(s => s.id)) };
}
const mxFor = ids => ids.length ? fetchAll(() => sb.from("model_marks").select(MX_SEL).in("student_id", ids).order("id")) : [];
function mxSheet(rows) {
  if (!rows.length) return `<section class="card">${empty("No model exam marks entered yet.", "file")}</section>`;
  const sems = [...new Set(rows.map(r => r.semester))].sort((a, b) => a - b), edit = mxCanEdit();
  return sems.map(n => { const s = rows.filter(r => r.semester === n), max = s.reduce((t, r) => t + Number(r.max_marks), 0), got = s.reduce((t, r) => t + (r.absent ? 0 : Number(r.marks)), 0);
    return card(`Semester ${n} <span class="muted">· ${+got.toFixed(2)} of ${max} (${Math.round(got / max * 100)}%)</span>`, table(["Subject", "Marks", "Out of", "Result", ...(edit ? [""] : [])], s.map(r => `<tr><td>${esc(r.subject)}</td><td class="num">${r.absent ? "Absent" : Number(r.marks)}</td><td class="num">${Number(r.max_marks)}</td><td>${badge(mxPass(r) ? "Pass" : "Fail", mxPass(r) ? "ok" : "bad")}</td>${edit ? `<td><button class="btn btn-ghost btn-sm" data-act="mx-del" data-id="${r.id}">Remove</button></td>` : ""}</tr>`))); }).join("");
}
function mxView() {
  if (S.me.role === "student") return `${pageHead("Model Exam", "Your model exam marks, semester by semester.")}${mxSheet(S.data.mx || [])}`;
  const who = S.ui.mxStudent;
  if (who) return `${pageHead(who.name, esc(who.reg || "No register number"), `<button class="btn btn-ghost" data-act="mx-back">‹ Back to class</button>${mxCanEdit() ? `<button class="btn btn-primary" data-act="mx-form">Enter model exam marks</button>` : ""}`)}${mxSheet(S.data.mx || [])}`;
  const c = cgChoice("model_marks"), d = S.data.mxList || { studs: [], rows: [] };
  return `${pageHead("Model Exam", "Choose the class, then tap a student to enter or see model exam marks.")}
  <section class="card stack">${c.depts.length ? edFld("mx-dept", "Department", edSel("mx-dept", c.depts.map(x => [x.id, x.name]), c.dept, `data-ed="cgDept"`)) + edFld("mx-sec", "Class", edSel("mx-sec", c.classes.map(x => [x.id, sectionLabel(x)]), c.sec, `data-ed="cgSec"`)) : empty("No classes to show.", "users")}
  ${d.studs.map(s => { const r = d.rows.filter(x => x.student_id === s.id), f = r.filter(x => !mxPass(x)).length;
    return `<button type="button" class="ed-name" data-act="mx-open" data-id="${s.id}"><span class="ed-who"><b>${esc(s.name)}</b><span class="muted">${esc(s.reg || "No register number")}${r.length ? ` · ${r.length} subject${r.length > 1 ? "s" : ""} entered` : " · No marks yet"}</span></span>${f ? badge(f + " failed", "bad") : r.length ? badge("All pass", "ok") : ""}<span aria-hidden="true">›</span></button>`; }).join("")}
  ${c.sec && !d.studs.length ? empty("No students have been added to this class yet.", "users") : ""}</section>`;
}
ACT["mx-open"] = t => {
  const s = (S.data.mxList?.studs || []).find(x => x.id === t.dataset.id), c = cgChoice("model_marks"); if (!s) return;
  Object.assign(S.ui, { cgDept: c.dept, cgSec: c.sec, mxStudent: { id: s.id, reg: s.reg, name: s.name } }); S.data.mx = []; window.scrollTo(0, 0); refresh();
};
ACT["mx-back"] = () => { S.ui.mxStudent = null; refresh(); };
const mxRow = (r = {}) => `<div class="ed-mark ed-mx">
  <input class="input ed-wide" data-c="subject" aria-label="Subject code" placeholder="Subject code" maxlength="150" list="mx-subs" autocomplete="off" autocapitalize="characters" value="${esc(r.subject || "")}" ${r.id ? "readonly" : ""}>
  <label>Marks<input class="input" data-c="marks" type="number" inputmode="decimal" min="0" step="0.5" value="${r.id && !r.absent ? Number(r.marks) : ""}"></label>
  <label>Attendance<select class="input" data-c="att"><option value="p">Present</option><option value="a" ${r.absent ? "selected" : ""}>Absent</option></select></label></div>`;
/* Saved marks first, then the subjects already typed for classmates. */
async function mxFill() {
  const sem = Number($("#mxf-sem").value), box = $("#mxf-rows"), id = S.ui.mxStudent.id, key = id + "|" + sem;
  box.dataset.key = key; box.innerHTML = `<p class="muted">Loading…</p>`;
  const mine = (S.data.mx || []).filter(r => r.semester === sem);
  let others = [];
  try { others = (await mxFor((S.data.mxList?.studs || []).map(s => s.id).filter(x => x !== id))).filter(r => r.semester === sem); } catch (e) { toast(errMsg(e), "bad"); }
  if (!box.isConnected || box.dataset.key !== key) return;
  const seen = new Set(mine.map(r => r.subject)), extra = [];
  others.forEach(r => { if (!seen.has(r.subject)) { seen.add(r.subject); extra.push({ subject: r.subject }); } });
  extra.sort((a, b) => a.subject.localeCompare(b.subject));
  if (mine[0]) $("#mxf-max").value = Number(mine[0].max_marks);
  const rows = [...mine, ...extra];
  box.innerHTML = rows.length ? rows.map(mxRow).join("") + mxRow() : mxRow().repeat(5);
}
document.addEventListener("change", e => { if (e.target.id === "mxf-sem") mxFill(); });
ACT["mx-form"] = () => {
  const who = S.ui.mxStudent, entered = new Set((S.data.mx || []).map(r => r.semester)), next = [1, 2, 3, 4, 5, 6].find(n => !entered.has(n)) || 1;
  openModal({ title: esc(who.name), wide: true, body: `<div class="stack"><span class="muted">${esc(who.reg || "")}</span>
    ${edFld("mxf-sem", "Semester", edSel("mxf-sem", [1, 2, 3, 4, 5, 6].map(n => [n, "Semester " + n + (entered.has(n) ? " (entered)" : "")]), next))}
    ${edFld("mxf-max", "Each paper is out of", `<input class="input" id="mxf-max" type="number" inputmode="numeric" min="1" max="1000" value="${mxMax()}">`)}
    <datalist id="mx-subs">${L.subjects.filter(s => s.code).map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join("")}</datalist>
    <div id="mxf-rows"></div>
    <button type="button" class="btn btn-ghost" data-act="mx-more">+ Add another subject</button></div>`,
    foot: `${edCancel}<button class="btn btn-primary" data-act="mx-put">Save marks</button>` });
  mxFill();
};
ACT["mx-more"] = () => $("#mxf-rows").insertAdjacentHTML("beforeend", mxRow());
ACT["mx-put"] = async b => {
  const who = S.ui.mxStudent, semester = Number($("#mxf-sem").value), max_marks = Number($("#mxf-max").value), rows = [];
  if (!(max_marks > 0 && max_marks <= 1000)) return toast("Check the “out of” marks.", "bad");
  for (const el of document.querySelectorAll("#mxf-rows .ed-mark")) {
    const v = c => el.querySelector(`[data-c="${c}"]`).value.trim(), subject = v("subject") && cgSubject(v("subject")).slice(0, 150), absent = v("att") === "a";
    if (v("marks") === "" && !absent) continue;
    if (!subject) return toast("Type the subject code for every mark you enter.", "bad");
    const marks = absent ? 0 : Number(v("marks"));
    if (!(marks >= 0 && marks <= max_marks)) return toast(`Marks for ${subject} must be 0 to ${max_marks}.`, "bad");
    rows.push({ student_id: who.id, semester, subject, marks, max_marks, absent });
  }
  if (!rows.length) return toast("Enter marks for at least one subject.", "bad");
  if (new Set(rows.map(r => r.subject)).size !== rows.length) return toast("A subject code is entered twice.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.from("model_marks").upsert(rows, { onConflict: "student_id,semester,subject" })); closeModal(); toast(`Semester ${semester} saved.`); await refresh(); }
  catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["mx-del"] = t => confirmBox("Remove this mark?", "It will be taken off the student's model exam record.", "Remove", async () => {
  try { await q(sb.from("model_marks").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- 5. Doubt box ---------- */
async function dbLoad() {
  S.data.dbt = await q(sb.from("doubts").select("*, student:people!doubts_student_id_fkey(full_name)").order("created_at", { ascending: false }).limit(300));
}
function dbView() {
  const mine = S.me.role === "student", list = S.data.dbt || [];
  const items = list.map(x => { const cs = byId(L.allocations, x.class_subject_id), can = !mine && (S.me.role === "admin" || teachesAlloc(cs, S.me.id));
    return `<div class="ed-doubt"><div class="row between"><span class="muted">${esc(cs ? edName(cs) : "")}${mine ? "" : " · " + esc(x.student?.full_name || "Student")} · ${fmtShort(istDay(x.created_at))}</span>${x.answer ? badge("Answered", "ok") : badge("Waiting", "warn")}</div>
      <p class="ed-q">${esc(x.question)}</p>${x.answer ? `<p class="ed-a"><b>Answer:</b> ${esc(x.answer)}</p>` : ""}
      <div class="row">${can ? `<button class="btn btn-primary btn-sm" data-act="db-ans" data-id="${x.id}">${x.answer ? "Edit answer" : "Answer"}</button>` : ""}${(mine && !x.answer) || S.me.role === "admin" ? `<button class="btn btn-ghost btn-sm" data-act="db-del" data-id="${x.id}">Remove</button>` : ""}</div></div>`; }).join("");
  return `${pageHead("Doubt Box", mine ? "Ask a subject doubt. Only you and that subject's teacher can see it." : "Doubts your students have asked.", mine ? `<button class="btn btn-primary" data-act="db-new">+ Ask a doubt</button>` : "")}
  <section class="card stack">${items || empty(mine ? "You have not asked any doubts yet." : "No doubts from your students yet.", "mail")}</section>`;
}
ACT["db-new"] = () => {
  const list = edMine(); if (!list.length) return toast("No subjects are set for your class yet.", "bad");
  openModal({ title: "Ask a doubt", body: `<div class="stack">${edFld("db-cs", "Subject", edSel("db-cs", list.map(a => [a.id, edName(a)]), list[0].id))}${edFld("db-q", "Your question", `<textarea class="input" id="db-q" rows="5" maxlength="1000"></textarea>`)}</div>`, foot: `${edCancel}<button class="btn btn-primary" data-act="db-save">Send</button>` });
};
ACT["db-save"] = async b => {
  const question = $("#db-q").value.trim(); if (question.length < 5) return toast("Type your question.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.from("doubts").insert({ class_subject_id: $("#db-cs").value, question })); closeModal(); toast("Sent to your teacher"); await refresh(); } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["db-ans"] = t => { const x = (S.data.dbt || []).find(v => v.id === t.dataset.id);
  openModal({ title: "Answer", body: `<div class="stack"><p class="ed-q">${esc(x.question)}</p>${edFld("db-a", "Your answer", `<textarea class="input" id="db-a" rows="6" maxlength="3000">${esc(x.answer || "")}</textarea>`)}</div>`, foot: `${edCancel}<button class="btn btn-primary" data-act="db-reply" data-id="${x.id}">Send answer</button>` });
};
ACT["db-reply"] = async b => {
  const answer = $("#db-a").value.trim(); if (!answer) return toast("Type the answer.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.from("doubts").update({ answer }).eq("id", b.dataset.id)); closeModal(); toast("Answer sent"); await refresh(); } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["db-del"] = t => confirmBox("Remove this doubt?", "It cannot be brought back.", "Remove", async () => {
  try { await q(sb.from("doubts").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- 6. Teaching feedback (anonymous) ---------- */
const FB_Q = [["r1", "Explains the subject clearly"], ["r2", "Comes prepared and uses class time well"], ["r3", "Helps when students have doubts"]];
async function fbLoad() {
  const st = await q(sb.rpc("feedback_status"));
  const term = S.me.role === "student" ? st.open_term : (st.closed_terms || []).includes(S.ui.fbTerm) ? S.ui.fbTerm : st.closed_terms?.[0];
  S.data.fb = { ...st, term, summary: S.me.role !== "student" && term ? await q(sb.rpc("feedback_summary", { p_term: term })) : [] };
}
function fbView() {
  const d = S.data.fb || {};
  if (S.me.role === "student") {
    const done = new Set(d.done || []);
    return `${pageHead("Teaching Feedback", "Your name is not stored with your answers.")}
    <section class="card stack">${d.open_term ? `<h3 style="margin:0">${esc(d.open_term)}</h3>${edMine().map(a => `<div class="res-link"><div class="res-tx"><b>${esc(edName(a))}</b><span class="muted">${esc(staffName(a.faculty_id))}</span></div>${done.has(a.id) ? badge("Sent", "ok") : `<button class="btn btn-primary btn-sm" data-act="fb-new" data-id="${a.id}">Give feedback</button>`}</div>`).join("") || empty("No subjects are set for your class yet.", "book")}` : empty("Feedback is not open now. It opens at the end of the semester.", "star")}</section>`;
  }
  const admin = S.me.role === "admin", sum = d.summary || [];
  return `${pageHead("Teaching Feedback", "Anonymous. Results show after feedback is closed, for classes with at least 5 replies.", admin ? (d.open_term ? `<button class="btn btn-primary" data-act="fb-close">Close feedback</button>` : `<button class="btn btn-primary" data-act="fb-open">Open feedback</button>`) : "")}
  ${d.open_term ? `<section class="card"><b>Open now: ${esc(d.open_term)}</b><p class="muted">Students can send feedback until the admin closes it.</p></section>` : ""}
  <section class="card stack">${(d.closed_terms || []).length ? edFld("fb-term", "Semester", edSel("fb-term", d.closed_terms.map(t => [t, t]), d.term, `data-ed="fbTerm"`)) : ""}
  ${sum.map(r => { const cs = byId(L.allocations, r.class_subject_id); return `<div class="ed-doubt"><div class="row between"><b>${esc(cs ? csLabel(cs) : "Class")}</b><span class="muted">${esc(staffName(cs?.faculty_id))} · ${r.replies} replies</span></div>${r.averages ? FB_Q.map(([k, l]) => `<div class="row between"><span>${l}</span><b>${r.averages[k]} / 5</b></div>`).join("") + (r.comments || []).map(c => `<p class="ed-a">${esc(c)}</p>`).join("") : `<p class="muted">Fewer than 5 replies, so results stay hidden.</p>`}</div>`; }).join("") || empty("No feedback results yet.", "star")}</section>`;
}
ACT["fb-new"] = t => openModal({ title: "Feedback: " + esc(edName(byId(L.allocations, t.dataset.id))), body: `<div class="stack">${FB_Q.map(([k, l]) => edFld("fb-" + k, l, edSel("fb-" + k, [["", "Choose…"], [5, "5 · Very good"], [4, "4 · Good"], [3, "3 · Average"], [2, "2 · Poor"], [1, "1 · Very poor"]], ""))).join("")}
  ${edFld("fb-c", "Comment (optional, do not write your name)", `<textarea class="input" id="fb-c" rows="3" maxlength="500"></textarea>`)}</div>`, foot: `${edCancel}<button class="btn btn-primary" data-act="fb-send" data-id="${t.dataset.id}">Send</button>` });
ACT["fb-send"] = async b => {
  const v = FB_Q.map(([k]) => Number($("#fb-" + k).value)); if (v.some(x => !x)) return toast("Answer all three questions.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.rpc("feedback_submit", { cs: b.dataset.id, r1: v[0], r2: v[1], r3: v[2], note: $("#fb-c").value.trim() })); closeModal(); toast("Thank you. Your feedback was sent."); await refresh(); } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["fb-open"] = () => openModal({ title: "Open teaching feedback", body: edFld("fb-name", "Name of this round", `<input class="input" id="fb-name" maxlength="60" placeholder="2026-27 Odd semester">`), foot: `${edCancel}<button class="btn btn-primary" data-act="fb-open-save">Open</button>` });
ACT["fb-open-save"] = async b => {
  const term = $("#fb-name").value.trim(); if (!term) return toast("Type a name, such as 2026-27 Odd semester.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.from("feedback_window").insert({ term, is_open: true })); closeModal(); toast("Feedback is open"); await refresh(); } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["fb-close"] = () => confirmBox("Close feedback?", "Students can no longer send it, and it cannot be opened again under the same name.", "Close", async () => {
  try { await q(sb.from("feedback_window").update({ is_open: false }).eq("term", S.data.fb.open_term)); closeModal(); toast("Feedback closed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* ---------- Menu ---------- */
{
  const PAGES = [["syllabus", "Syllabus", "book", syLoad, syView], ["lessons", "Lesson Plan", "list", lpLoad, lpView], ["acadcal", "Academic Calendar", "cal", calLoad, calView],
    ["cgpa", "CGPA & Arrears", "cap", cgLoad, cgView], ["modelexam", "Model Exam", "pencil", mxLoad, mxView], ["doubts", "Doubt Box", "mail", dbLoad, dbView], ["feedback", "Teaching Feedback", "star", fbLoad, fbView]];
  ["student", "faculty", "hod", "admin"].forEach(role => {
    const mine = PAGES;
    mine.forEach(([k, , , load, view]) => { LOAD[role][k] = load; VIEWS[role][k] = view; });
    if (role === "admin") NAV.admin[0][1].push(...mine.map(p => p.slice(0, 3)));
    else NAV[role].splice(NAV[role].length - 1, 0, ["Study", mine.map(p => p.slice(0, 3))]);
  });
  const erp = name => ERP_GROUPS.find(g => g[0] === name)[2];
  erp("Academics").push("syllabus", "lessons", "acadcal", "papers", "doubts", "feedback");
  erp("Examination").push("cgpa", "modelexam");
}
/* The tick box in Staff, like "Edit timetable". */
OFFICE_MODULES.push({ key: "cgpa_marks", label: "Enter CGPA marks", desc: "Tick to let this person enter internal and external marks and see those students' details: their own department (faculty, HOD) or the chosen departments (office).", group: "People", grant: true, onLabel: "Can enter", pages: [["cgpa", "CGPA & Arrears", "cap"]] });
OFFICE_MODULES.push({ key: "model_marks", label: "Enter model exam marks", desc: "Tick to let this person enter model exam marks and see those students' details: their own department (faculty, HOD) or the chosen departments (office).", group: "People", grant: true, onLabel: "Can enter", pages: [["modelexam", "Model Exam", "pencil"]] });
LOAD.office.cgpa = cgLoad; VIEWS.office.cgpa = cgView; LOAD.office.modelexam = mxLoad; VIEWS.office.modelexam = mxView;
officeNav(); extraNav();
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("syllabus", "lesson_units", "semester_results", "model_marks", "doubts");
if (S.booted && S.me) rerender();
