/* ================= Results: internal exam marks, and University of Madras (UNOM) result links ================= */
const resCanEdit = () => S.me.role === "admin" || (S.me.role === "office" && canManage("exams"));
const resStaffAllocs = () => S.me.role === "admin" ? L.allocations : myAllocations();
async function resLoad() {
  S.data.resLinks = await q(sb.from("result_links").select("*").order("created_at", { ascending: false }));
  if (S.me.role === "student") return need(["marks", "myAtt"]);
  const list = resStaffAllocs(); if (!list.length) return;
  if (!list.some(a => a.id === S.ui.resCs)) S.ui.resCs = list[0].id;
  const cs = byId(L.allocations, S.ui.resCs);
  [S.data.resRoster, S.data.resMarks] = await Promise.all([roster(cs.section_id), q(sb.from("internal_marks").select("*").eq("class_subject_id", cs.id))]);
}
function resInternal() {
  const mx = MAXES(), cell = v => `<td class="r num">${v ?? "–"}</td>`;
  const heads = [`>CIA-I /${mx.cia}`, `>CIA-II /${mx.cia}`, `>Model /${mx.model}`, ">Exams /10", ">Seminar /5", ">Assignment /5"];
  const cols = m => cell(m?.test1) + cell(m?.test2) + cell(m?.model) + cell(m ? exams10(m) : null) + cell(m?.seminar) + cell(m?.assignment);
  if (S.me.role === "student") {
    if (!S.sp?.section_id) return noProfile();
    const rows = attStats().rows;
    return table(["Subject", ...heads, ">Attendance /5", ">Internal /25"], rows.map(r => { const m = (S.data.marks || []).find(x => x.class_subject_id === r.cs.id && x.student_id === S.me.id);
      return `<tr><td><b>${esc(r.sub?.name || "")}</b></td>${cols(m)}${cell(attMarks(r.p))}<td class="r"><b class="num">${m ? internal25(m, r.p) : "–"}</b></td></tr>`; }), "No subjects allocated yet.");
  }
  const list = resStaffAllocs();
  const enter = navItems(S.me.role).some(x => x[0] === "marks") ? `<a class="btn btn-primary" href="#marks">Enter or change marks</a>` : "";
  if (!list.length) return `<p class="muted">No classes are allocated yet. Marks appear here after subjects are allocated to staff.</p>${enter}`;
  const marks = S.data.resMarks || [];
  return `<div class="row" style="flex-wrap:wrap"><div class="field" style="flex:1;min-width:220px;max-width:420px"><label for="res-cs">Class and subject</label><select class="input" id="res-cs" data-ui="resCs" data-reload="1">${allocOpts(list).map(([v, l]) => `<option value="${v}" ${v === S.ui.resCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>${enter}</div>
    ${table(["Register No.", "Name", ...heads], (S.data.resRoster || []).map(s => `<tr><td class="mono">${esc(s.reg)}</td><td><b>${esc(s.name)}</b></td>${cols(marks.find(x => x.student_id === s.id))}</tr>`), "No active students in this class yet.")}`;
}
function resUnom() {
  const edit = resCanEdit(), list = (S.data.resLinks || []).map(r => `<div class="res-link"><div class="res-tx"><b>${esc(r.title)}</b>${r.note ? `<span class="muted">${esc(r.note)}</span>` : ""}<span class="faint">Added ${fmtShort(new Date(r.created_at))}</span></div>
    <div class="row"><a class="btn btn-primary" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">View result ↗</a>${edit ? `<button class="btn btn-ghost" data-act="res-del" data-id="${r.id}">Remove</button>` : ""}</div></div>`).join("");
  const form = edit ? `<div class="stack res-form"><h3 style="margin:0">Add a result link</h3>
    <div class="field"><label for="res-t">Title</label><input class="input" id="res-t" maxlength="150" placeholder="UNOM UG results – November 2026"></div>
    <div class="field"><label for="res-u">Result link</label><input class="input" id="res-u" type="url" maxlength="600" placeholder="Paste the link here"></div>
    <div class="field"><label for="res-n">Note for students (optional)</label><input class="input" id="res-n" maxlength="500"></div>
    <button class="btn btn-primary" data-act="res-add">Publish link</button></div>` : "";
  return (list || empty("No university result links have been published yet.", "file")) + form;
}
function resView() {
  const tab = S.ui.resTab || "internal";
  return `${pageHead("Results", "Internal exam marks and University of Madras results.")}
    <section class="card stack">${tabs("resTab", [["internal", "Internal exam"], ["unom", "UNOM results"]], tab)}${tab === "unom" ? resUnom() : resInternal()}</section>`;
}
ACT["res-add"] = async t => {
  const title = $("#res-t").value.trim(), url = $("#res-u").value.trim(), note = $("#res-n").value.trim();
  if (!title) return toast("Type a title for the result.", "bad");
  if (!/^https?:\/\/[^\s"<>]+$/i.test(url)) return toast("Paste the full link, starting with https://", "bad");
  const done = await busyBtn(t);
  try { await q(sb.from("result_links").insert({ title, url, note: note || null })); toast("Result link published"); await refresh(); }
  catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["res-del"] = t => confirmBox("Remove this result link?", "Students will no longer see it.", "Remove", async () => { try { await q(sb.from("result_links").delete().eq("id", t.dataset.id)); toast("Link removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

function resNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "results"))) return;
  const g = groups.find(x => x[1].some(y => ["academics", "marks", "exams"].includes(y[0]))) || groups[0];
  g[1].push(["results", "Results", "file"]);
}
["student", "faculty", "hod", "admin", "office"].forEach(r => { LOAD[r] ||= {}; LOAD[r].results = resLoad; VIEWS[r].results = resView; resNav(r); });
{ const _on = officeNav; officeNav = () => { _on(); resNav("office"); }; }
/* A way in from the Examinations page */
["admin", "office"].forEach(r => { const v = VIEWS[r].exams; if (v) VIEWS[r].exams = (...a) => `<a class="card res-entry" href="#results"><span><b>Results</b><br><span class="muted">Internal exam marks and UNOM result links</span></span>${icon("right")}</a>` + v(...a); });
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("result_links");
if (S.booted && S.me) { if (S.me.role === "office") resNav("office"); rerender(); }
