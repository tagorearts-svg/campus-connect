/* ================= Old question papers, department by department =================
   Staff upload; everyone signed in can browse and open them. */
const qpStaff = () => ["admin", "hod", "faculty"].includes(S.me.role);
const qpMyDept = () => S.me.department_id || (S.me.role === "student" ? courseOf(mySection())?.department_id : null) || "";

async function qpLoad() {
  const [qps, cls, shelf] = await Promise.all([
    q(sb.from("question_papers").select("*").order("exam_year", { ascending: false }).order("subject").limit(1000)),
    q(sb.from("study_materials").select("*").eq("material_type", "Question paper").order("created_at", { ascending: false }).limit(200)).catch(() => []),
    q(sb.from("library_qpapers").select("*").order("year", { ascending: false }).limit(500)).catch(() => [])]);
  S.data.qps = qps || []; S.data.qpClass = cls || []; S.data.qpShelf = shelf || [];
}
/* Papers teachers shared with a class, and the library's list of printed papers. */
function qpExtra() {
  const cls = S.data.qpClass || [], shelf = S.data.qpShelf || [];
  return `${cls.length ? `<section class="card stack"><h3 style="margin:0">Shared by teachers for classes</h3>${cls.map(m => `<div class="res-link"><div class="res-tx"><b>${esc(m.title)}</b><span class="muted">${esc(subjectOf(byId(L.allocations, m.class_subject_id))?.name || "")}</span></div>${m.file_path ? `<button class="btn btn-primary btn-sm" data-act="open-stored" data-bucket="study-materials" data-path="${esc(m.file_path)}">Open</button>` : ""}</div>`).join("")}</section>` : ""}
  ${shelf.length ? `<section class="card stack"><h3 style="margin:0">Printed papers in the library</h3>${table(["Subject", "Code", "Course", "Exam"], shelf.map(p => `<tr><td>${esc(p.subject || "")}</td><td class="mono">${esc(p.subject_code || "")}</td><td>${esc(p.course || p.department || "")}</td><td>${esc([p.month, p.year].filter(Boolean).join(" "))}</td></tr>`))}</section>` : ""}`;
}
function qpView() {
  const all = S.data.qps || [], count = id => all.filter(p => p.department_id === id).length;
  const depts = L.departments.filter(d => count(d.id) || L.courses.some(c => c.department_id === d.id));
  const cur = depts.some(d => d.id === S.ui.qpDept) ? S.ui.qpDept : depts.some(d => d.id === qpMyDept()) ? qpMyDept() : depts[0]?.id;
  const list = all.filter(p => p.department_id === cur), sems = [...new Set(list.map(p => p.semester))].sort((a, b) => a - b);
  const item = p => `<div class="res-link"><div class="res-tx"><b>${esc(p.subject)}</b><span class="muted">${esc(p.session)} ${p.exam_year}</span></div><div class="row">
    <button class="btn btn-primary btn-sm" data-act="open-stored" data-bucket="study-materials" data-path="${esc(p.file_path)}">Open</button>${S.me.role === "admin" || (qpStaff() && p.uploaded_by === S.me.id) ? `<button class="btn btn-ghost btn-sm" data-act="qp-del" data-id="${p.id}">Remove</button>` : ""}</div></div>`;
  return `${pageHead("Question Papers", "Old question papers, department by department.", qpStaff() ? `<button class="btn btn-primary" data-act="qp-new">+ Upload paper</button>` : "")}
    <section class="card stack">
      <div class="field"><label for="qp-pick">Department</label><select class="input" id="qp-pick" data-change="qp-dept">${depts.map(d => `<option value="${d.id}" ${d.id === cur ? "selected" : ""}>${esc(d.name)} (${count(d.id)})</option>`).join("")}</select></div>
      ${sems.map(n => `${pdSec("Semester " + n)}${list.filter(p => p.semester === n).map(item).join("")}`).join("") || empty("No question papers for this department yet.", "file")}
    </section>${qpExtra()}`;
}
document.addEventListener("change", e => { if (e.target.dataset?.change === "qp-dept") { S.ui.qpDept = e.target.value; rerender(); } });

ACT["qp-new"] = () => {
  const f = (id, label, html) => `<div class="field"><label for="${id}">${label}</label>${html}</div>`, year = Number(TODAY.slice(0, 4));
  const cur = $("#qp-pick")?.value || qpMyDept();
  openModal({ title: "Upload an old question paper", body: `<div class="stack">
    ${f("qp-d", "Department", `<select class="input" id="qp-d">${L.departments.map(d => `<option value="${d.id}" ${d.id === cur ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select>`)}
    ${f("qp-sub", "Subject", `<input class="input" id="qp-sub" maxlength="150" list="qp-subs"><datalist id="qp-subs">${[...new Set(L.subjects.map(s => s.name))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>`)}
    ${f("qp-sem", "Semester", `<select class="input" id="qp-sem">${[1, 2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join("")}</select>`)}
    ${f("qp-ses", "Exam month", `<select class="input" id="qp-ses"><option>April</option><option>November</option></select>`)}
    ${f("qp-year", "Exam year", `<input class="input" id="qp-year" type="number" min="2000" max="${year}" value="${year}">`)}
    ${f("qp-file", "File (PDF or photo, up to 25 MB)", `<input class="input" id="qp-file" type="file" accept=".pdf,.jpg,.jpeg,.png">`)}</div>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" data-act="qp-save">Upload</button>` });
};
ACT["qp-save"] = async b => {
  const dept = $("#qp-d").value, subject = $("#qp-sub").value.trim(), year = Number($("#qp-year").value), file = $("#qp-file").files[0];
  if (!subject) return toast("Type the subject name.", "bad");
  if (!(Number.isInteger(year) && year >= 2000 && year <= Number(TODAY.slice(0, 4)))) return toast("Check the exam year.", "bad");
  if (!file) return toast("Choose the question paper file.", "bad");
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 25 * 1048576) return toast("Use a PDF, JPG or PNG up to 25 MB.", "bad");
  const done = await busyBtn(b); let path = null;
  try {
    path = await uploadFile("study-materials", file);
    await q(sb.from("question_papers").insert({ department_id: dept, subject, semester: Number($("#qp-sem").value), session: $("#qp-ses").value, exam_year: year, file_path: path }));
    S.ui.qpDept = dept; closeModal(); toast("Question paper uploaded"); await refresh();
  } catch (e) { if (path) sb.storage.from("study-materials").remove([path]).catch(() => {}); done(); toast(errMsg(e), "bad"); }
};
ACT["qp-del"] = t => confirmBox("Remove this question paper?", "Students will no longer see it.", "Remove", async () => {
  const p = (S.data.qps || []).find(x => x.id === t.dataset.id);
  try { await q(sb.from("question_papers").delete().eq("id", p.id)); sb.storage.from("study-materials").remove([p.file_path]).catch(() => {}); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

function qpNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "papers"))) return;
  const g = groups.find(x => x[1].some(y => ["academics", "materials", "subjects"].includes(y[0]))) || groups[0];
  g[1].push(["papers", "Question Papers", "file"]);
}
["student", "faculty", "hod", "admin"].forEach(r => { LOAD[r].papers = qpLoad; VIEWS[r].papers = qpView; qpNav(r); });
{ const v = VIEWS.student.academics; VIEWS.student.academics = (...a) => v(...a) + `<a class="card pod-card" href="#papers"><span class="pod-ic ach-ic">?</span><span><b>Old question papers</b><br><span class="muted">Browse by department</span></span></a>`; }
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("question_papers");
if (S.booted && S.me) rerender();
