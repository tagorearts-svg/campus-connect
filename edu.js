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

/* ---------- 4. CGPA and arrears ---------- */
const cgMarks = gp => +(Number(gp) * 10).toFixed(2);
/* A typed code becomes the full "code · name" when the app knows it, so one paper is never saved twice. */
const cgSubject = text => {
  const t = String(text || "").trim().replace(/\s+/g, " "), code = t.split("·")[0].trim().toUpperCase();
  const known = L.subjects.find(x => String(x.code || "").toUpperCase() === code);
  return known ? cgLabel(known) : /^\S+$/.test(t) ? t.toUpperCase() : t;
};
/* Typing marks sets Pass or Fail (40 is the pass mark); it can still be changed by hand. */
document.addEventListener("input", e => {
  if (e.target.dataset?.c !== "grade" || e.target.value === "") return;
  const res = e.target.closest(".ed-mark, .ed-stu")?.querySelector('[data-c="res"]'); if (res) res.value = Number(e.target.value) >= 40 ? "pass" : "fail";
});
const CG_SEL = "id,semester,subject,credits,grade_point,passed";
async function cgLoad() {
  const id = S.me.role === "student" ? S.me.id : S.ui.cgStudent?.id;
  S.data.cg = id ? await q(sb.from("semester_results").select(CG_SEL).eq("student_id", id).order("semester").order("subject")) : [];
}
const cgAvg = rows => { const p = rows.filter(r => r.passed), c = p.reduce((s, r) => s + Number(r.credits), 0); return c ? (p.reduce((s, r) => s + Number(r.credits) * Number(r.grade_point), 0) / c).toFixed(2) : "–"; };
function cgSheet(rows) {
  if (!rows.length) return `<section class="card">${empty("No semester marks entered yet.", "file")}</section>`;
  const arrears = rows.filter(r => !r.passed), sems = [...new Set(rows.map(r => r.semester))];
  return `<div class="grid g3">${stat("CGPA", cgAvg(rows), "Passed papers only", "cap", "ok")}${stat("Pending papers", arrears.length, "", "alert", arrears.length ? "bad" : "")}${stat("Semesters", sems.length, "", "cal")}</div>
  ${arrears.length ? card("Pending papers (arrears)", arrears.map(r => `<div class="res-link"><b>${esc(r.subject)}</b><span class="muted">Semester ${r.semester}</span></div>`).join(""), "", "stack") : ""}
  ${sems.map(n => { const s = rows.filter(r => r.semester === n); return card(`Semester ${n} <span class="muted">· GPA ${cgAvg(s)}</span>`, table(["Subject", "Credits", "Marks", "Result", ...(S.me.role === "admin" ? [""] : [])], s.map(r => `<tr><td>${esc(r.subject)}</td><td class="num">${Number(r.credits)}</td><td class="num">${cgMarks(r.grade_point)}</td><td>${badge(r.passed ? "Pass" : "Arrear", r.passed ? "ok" : "bad")}</td>${S.me.role === "admin" ? `<td><button class="btn btn-ghost btn-sm" data-act="cg-del" data-id="${r.id}">Remove</button></td>` : ""}</tr>`))); }).join("")}
  <p class="muted">Worked out by the app from the marks entered. The university mark sheet is the official record.</p>`;
}
function cgView() {
  if (S.me.role === "student") return `${pageHead("CGPA & Arrears", "Your semester marks and pending papers.")}${cgSheet(S.data.cg || [])}`;
  const who = S.ui.cgStudent;
  return `${pageHead("CGPA & Arrears", S.me.role === "admin" ? "Enter semester marks and look up any student." : "Look up a student in your department.", S.me.role === "admin" ? `<button class="btn btn-primary" data-act="cg-class">Enter class marks</button><button class="btn btn-ghost" data-act="cg-form">One student</button><button class="btn btn-ghost" data-act="cg-new">Paste from Excel</button>` : "")}
  <section class="card stack">${edFld("cg-reg", "Register number", `<input class="input" id="cg-reg" maxlength="30" value="${esc(who?.reg || "")}">`)}<div class="row"><button class="btn btn-primary" data-act="cg-find">Show marks</button></div>${who ? `<b>${esc(who.name)} · ${esc(who.reg)}</b>` : ""}</section>
  ${who ? cgSheet(S.data.cg || []) : ""}`;
}
ACT["cg-find"] = async b => {
  const reg = $("#cg-reg").value.trim(); if (!reg) return toast("Type the register number.", "bad");
  const done = await busyBtn(b);
  try {
    const rows = await q(sb.from("student_profiles").select("person_id,register_no,person:people!student_profiles_person_id_fkey(full_name)").ilike("register_no", reg.replace(/[%_\\]/g, "")).limit(1));
    if (!rows.length) { done(); return toast("No student found with that register number.", "bad"); }
    S.ui.cgStudent = { id: rows[0].person_id, reg: rows[0].register_no, name: rows[0].person?.full_name || "" }; await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};
/* One line per paper: register number, semester, subject, credits, grade point, pass/fail. Comma or tab separated. */
function cgParse(text) {
  const rows = [], bad = [];
  text.split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    const c = line.split(line.includes("\t") ? "\t" : ",").map(x => x.trim());
    const semester = Number(c[1]), credits = Number(c[3]), marks = Number(c[4]), res = (c[5] || "").toLowerCase();
    if (c.length !== 6 || !c[0] || !c[2] || !(Number.isInteger(semester) && semester >= 1 && semester <= 6) || !(credits > 0 && credits <= 20) || c[4] === "" || !(marks >= 0 && marks <= 100) || !/^(p|pass|f|fail|ra|arrear)$/.test(res)) bad.push(i + 1);
    else rows.push({ register_no: c[0], semester, subject: cgSubject(c[2]).slice(0, 150), credits, grade_point: marks / 10, passed: res[0] === "p" });
  });
  return { rows, bad };
}
ACT["cg-new"] = () => openModal({ title: "Paste marks from Excel", wide: true, body: `<div class="stack"><p class="muted">Paste from Excel, or type one paper per line:<br><b>register number, semester, subject, credits, marks out of 100, pass or fail</b><br>Entering the same student, semester and subject again replaces the old mark.</p>
  ${edFld("cg-txt", "Marks", `<textarea class="input" id="cg-txt" rows="10" placeholder="REG001, 1, Financial Accounting, 4, 85, pass"></textarea>`)}</div>`, foot: `${edCancel}<button class="btn btn-primary" data-act="cg-save">Save marks</button>` });
ACT["cg-save"] = async b => {
  const { rows, bad } = cgParse($("#cg-txt").value);
  if (bad.length) return toast("Please check line " + bad.slice(0, 5).join(", ") + ".", "bad");
  if (!rows.length || rows.length > 2000) return toast("Enter 1 to 2000 lines.", "bad");
  const done = await busyBtn(b);
  try {
    const r = await q(sb.rpc("results_save", { rows }));
    closeModal(); toast(`${r.saved} marks saved.` + (r.unknown.length ? ` Not found: ${r.unknown.slice(0, 5).join(", ")}${r.unknown.length > 5 ? "…" : ""}` : ""), r.unknown.length ? "bad" : "ok"); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};

ACT["cg-del"] = t => confirmBox("Remove this mark?", "It will be taken off the student's record in the app.", "Remove", async () => {
  try { await q(sb.from("semester_results").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); }
});

/* Subjects are saved as "code · name", so class entry and single-student entry match. */
const cgLabel = s => [s.code, s.name].filter(Boolean).join(" · ");
/* One class, one semester, one subject: a mark box for every student already in the class. */
const cgcSubject = () => cgSubject($("#cgc-sub").value).slice(0, 150);
const cgcClasses = dept => L.sections.filter(s => courseOf(s)?.department_id === dept).map(s => [s.id, sectionLabel(s)]).sort((a, b) => a[1].localeCompare(b[1]));
/* Codes the app already knows for this course and semester are offered; any other code can be typed. */
function cgcSubjects() {
  const course = courseOf(byId(L.sections, $("#cgc-sec").value))?.id, sem = Number($("#cgc-sem").value);
  $("#cgc-codes").innerHTML = L.subjects.filter(s => s.course_id === course && Number(s.semester) === sem && s.code).map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join("");
}
async function cgcList() {
  const sec = $("#cgc-sec").value, sem = Number($("#cgc-sem").value), subject = cgcSubject(), box = $("#cgc-rows"), key = [sec, sem, subject].join("|");
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  if (!sec || !subject) { box.innerHTML = `<p class="muted">Choose the class and type the subject code to see the students.</p>`; return; }
  box.innerHTML = `<p class="muted">Loading students…</p>`;
  try {
    const studs = await roster(sec);
    const old = studs.length ? await q(sb.from("semester_results").select("student_id,credits,grade_point,passed").in("student_id", studs.map(s => s.id)).eq("semester", sem).eq("subject", subject)) : [];
    if (!box.isConnected || box.dataset.key !== key) return;
    if (old[0]) $("#cgc-cr").value = Number(old[0].credits);
    box.innerHTML = studs.map(s => { const m = old.find(x => x.student_id === s.id);
      return `<div class="ed-stu" data-reg="${esc(s.reg || "")}"><div class="ed-who"><b>${esc(s.name)}</b><span class="muted mono">${esc(s.reg || "No register number")}</span></div>
      <input class="input" data-c="grade" type="number" inputmode="decimal" min="0" max="100" step="0.5" placeholder="Marks" aria-label="Marks for ${esc(s.name)}" value="${m ? cgMarks(m.grade_point) : ""}" ${s.reg ? "" : "disabled"}>
      <select class="input" data-c="res" aria-label="Result for ${esc(s.name)}" ${s.reg ? "" : "disabled"}><option value="pass">Pass</option><option value="fail" ${m && !m.passed ? "selected" : ""}>Fail</option></select></div>`; }).join("") || `<p class="muted">No active students in this class.</p>`;
  } catch (e) { box.dataset.key = ""; box.innerHTML = ""; toast(errMsg(e), "bad"); }
}
document.addEventListener("change", e => {
  const id = e.target.id; if (!["cgc-dept", "cgc-sec", "cgc-sem", "cgc-sub"].includes(id)) return;
  if (id === "cgc-dept") $("#cgc-sec").innerHTML = cgcClasses(e.target.value).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
  if (id !== "cgc-sub") { $("#cgc-sub").value = ""; $("#cgc-cr").value = ""; cgcSubjects(); }
  cgcList();
});
ACT["cg-class"] = () => {
  const depts = L.departments.filter(d => cgcClasses(d.id).length).map(d => [d.id, d.name]);
  if (!depts.length) return toast("No classes are set up yet.", "bad");
  const dept = depts.some(d => d[0] === S.ui.cgDept) ? S.ui.cgDept : depts[0][0];
  openModal({ title: "Enter class marks", wide: true, body: `<div class="stack">
    ${edFld("cgc-dept", "Department", edSel("cgc-dept", depts, dept))}
    ${edFld("cgc-sec", "Class", edSel("cgc-sec", cgcClasses(dept), S.ui.cgSec))}
    ${edFld("cgc-sem", "Semester", edSel("cgc-sem", [1, 2, 3, 4, 5, 6].map(n => [n, "Semester " + n]), S.ui.cgSem || 1))}
    ${edFld("cgc-sub", "Subject code", `<input class="input" id="cgc-sub" maxlength="150" list="cgc-codes" autocomplete="off" autocapitalize="characters" placeholder="Type the subject code"><datalist id="cgc-codes"></datalist>`)}
    ${edFld("cgc-cr", "Credits for this subject", `<input class="input" id="cgc-cr" type="number" inputmode="decimal" min="0.5" max="20" step="0.5">`)}
    <p class="muted">Type marks out of 100. Below 40 is set to Fail; you can change it. For an absent student choose Fail. Students left empty with Pass are not saved.</p>
    <div id="cgc-rows"></div></div>`,
    foot: `${edCancel}<button class="btn btn-primary" data-act="cg-class-save">Save class marks</button>` });
  cgcSubjects(); cgcList();
};
ACT["cg-class-save"] = async b => {
  const subject = cgcSubject(), semester = Number($("#cgc-sem").value), credits = Number($("#cgc-cr").value), rows = [];
  if (!subject) return toast("Type the subject code.", "bad");
  if (!(credits > 0 && credits <= 20)) return toast("Type the credits for this subject.", "bad");
  for (const el of document.querySelectorAll("#cgc-rows .ed-stu")) {
    const raw = el.querySelector('[data-c="grade"]').value.trim(), passed = el.querySelector('[data-c="res"]').value === "pass", register_no = el.dataset.reg;
    if (!register_no || (raw === "" && passed)) continue;
    const grade_point = raw === "" ? 0 : Number(raw) / 10;
    if (!(grade_point >= 0 && grade_point <= 10)) return toast(`Check the marks for ${register_no} (0 to 100).`, "bad");
    rows.push({ register_no, semester, subject, credits, grade_point, passed });
  }
  if (!rows.length) return toast("Type marks for at least one student.", "bad");
  const done = await busyBtn(b);
  try {
    const r = await q(sb.rpc("results_save", { rows }));
    S.ui.cgDept = $("#cgc-dept").value; S.ui.cgSec = $("#cgc-sec").value; S.ui.cgSem = semester;
    closeModal(); toast(`Semester ${semester}: marks saved for ${r.saved} students.`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};

/* The form: one student, one semester, one box for each subject. */
const cgRow = (r = {}) => `<div class="ed-mark">
  <input class="input ed-wide" data-c="subject" aria-label="Subject" placeholder="Subject name" maxlength="150" list="cg-subs" value="${esc(r.subject || "")}" ${r.id ? "readonly" : ""}>
  <label>Credits<input class="input" data-c="credits" type="number" inputmode="decimal" min="0.5" max="20" step="0.5" value="${r.id ? Number(r.credits) : ""}"></label>
  <label>Marks (100)<input class="input" data-c="grade" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="${r.id ? cgMarks(r.grade_point) : ""}"></label>
  <label>Result<select class="input" data-c="res"><option value="pass">Pass</option><option value="fail" ${r.id && !r.passed ? "selected" : ""}>Fail</option></select></label>
  ${r.id ? "" : `<button type="button" class="btn btn-ghost btn-sm ed-wide" data-act="cg-drop">Clear this subject</button>`}</div>`;
const cgStudentBy = async reg => (await q(sb.from("student_profiles").select("person_id,register_no,person:people!student_profiles_person_id_fkey(full_name)").ilike("register_no", reg.replace(/[%_\\]/g, "")).limit(1)))[0];
/* Shows the student's name and any marks already saved for the chosen semester. */
async function cgFill() {
  const reg = $("#cgf-reg").value.trim(), sem = Number($("#cgf-sem").value), key = reg + "|" + sem, box = $("#cgf-rows");
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  let st = null, old = [];
  try {
    if (reg) st = await cgStudentBy(reg);
    if (st) old = await q(sb.from("semester_results").select(CG_SEL).eq("student_id", st.person_id).eq("semester", sem).order("subject"));
  } catch (e) { toast(errMsg(e), "bad"); }
  if (!box.isConnected || box.dataset.key !== key) return;
  $("#cgf-who").textContent = !reg ? "" : st ? (st.person?.full_name || "Student found") : "No student found with that register number.";
  const typed = [...box.querySelectorAll('[data-c="subject"]:not([readonly])')].some(x => x.value.trim()), saved = box.querySelector("[readonly]");
  if (old.length) box.innerHTML = old.map(cgRow).join("") + cgRow();
  else if (saved || !typed) box.innerHTML = cgRow().repeat(5);
}
document.addEventListener("change", e => { if (["cgf-reg", "cgf-sem"].includes(e.target.id)) cgFill(); });
ACT["cg-form"] = () => {
  openModal({ title: "Enter semester marks", wide: true, body: `<div class="stack">
    ${edFld("cgf-reg", "Register number", `<input class="input" id="cgf-reg" maxlength="30" autocomplete="off" value="${esc(S.ui.cgStudent?.reg || "")}">`)}
    <b id="cgf-who"></b>
    ${edFld("cgf-sem", "Semester", edSel("cgf-sem", [1, 2, 3, 4, 5, 6].map(n => [n, "Semester " + n]), S.ui.cgSem || 1))}
    <datalist id="cg-subs">${[...new Set(L.subjects.map(cgLabel))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>
    <div id="cgf-rows">${cgRow().repeat(5)}</div>
    <button type="button" class="btn btn-ghost" data-act="cg-more">+ Add another subject</button></div>`,
    foot: `${edCancel}<button class="btn btn-primary" data-act="cg-put">Save marks</button>` });
  cgFill();
};
ACT["cg-more"] = () => $("#cgf-rows").insertAdjacentHTML("beforeend", cgRow());
ACT["cg-drop"] = t => t.closest(".ed-mark").querySelectorAll("input,select").forEach(x => (x.value = x.tagName === "SELECT" ? "pass" : ""));
ACT["cg-put"] = async b => {
  const reg = $("#cgf-reg").value.trim(), semester = Number($("#cgf-sem").value), rows = [];
  if (!reg) return toast("Type the register number.", "bad");
  for (const el of document.querySelectorAll("#cgf-rows .ed-mark")) {
    const v = c => el.querySelector(`[data-c="${c}"]`).value.trim(), subject = v("subject") && cgSubject(v("subject")), credits = Number(v("credits")), passed = v("res") === "pass";
    if (!subject && !v("credits") && !v("grade")) continue;
    const grade = v("grade") === "" && !passed ? 0 : v("grade") === "" ? NaN : Number(v("grade"));
    if (!subject) return toast("Type the subject name for every subject you fill.", "bad");
    if (!(credits > 0 && credits <= 20)) return toast(`Check the credits for ${subject}.`, "bad");
    if (!(grade >= 0 && grade <= 100)) return toast(`Check the marks for ${subject} (0 to 100).`, "bad");
    rows.push({ register_no: reg, semester, subject, credits, grade_point: grade / 10, passed });
  }
  if (!rows.length) return toast("Fill at least one subject.", "bad");
  const done = await busyBtn(b);
  try {
    const st = await cgStudentBy(reg);
    if (!st) { done(); return toast("No student found with that register number.", "bad"); }
    const r = await q(sb.rpc("results_save", { rows }));
    S.ui.cgSem = semester; S.ui.cgStudent = { id: st.person_id, reg: st.register_no, name: st.person?.full_name || "" };
    closeModal(); toast(`Semester ${semester}: ${r.saved} subjects saved.`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};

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
    ["cgpa", "CGPA & Arrears", "cap", cgLoad, cgView], ["doubts", "Doubt Box", "mail", dbLoad, dbView], ["feedback", "Teaching Feedback", "star", fbLoad, fbView]];
  ["student", "faculty", "hod", "admin"].forEach(role => {
    const mine = PAGES.filter(p => !(role === "faculty" && p[0] === "cgpa"));
    mine.forEach(([k, , , load, view]) => { LOAD[role][k] = load; VIEWS[role][k] = view; });
    if (role === "admin") NAV.admin[0][1].push(...mine.map(p => p.slice(0, 3)));
    else NAV[role].splice(NAV[role].length - 1, 0, ["Study", mine.map(p => p.slice(0, 3))]);
  });
  const erp = name => ERP_GROUPS.find(g => g[0] === name)[2];
  erp("Academics").push("syllabus", "lessons", "acadcal", "papers", "doubts", "feedback");
  erp("Examination").push("cgpa");
}
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("syllabus", "lesson_units", "semester_results", "doubts");
if (S.booted && S.me) rerender();
