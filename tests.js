/* ================= Online tests (internal exam): students see their score on finishing =================
   Answers are checked on the server; the answer key is never sent to a student. */
const tsStudent = () => S.me.role === "student";
const tsViewing = () => typeof VA !== "undefined" && !!VA;
const tsWhen = s => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const tsSubject = id => subjectOf(byId(L.allocations, id))?.name || "Subject";
const tsState = t => Date.now() < new Date(t.opens_at) ? "soon" : Date.now() >= new Date(t.closes_at) ? "closed" : "open";

async function tsLoad() {
  const tests = await q(sb.from("online_tests").select("*").order("created_at", { ascending: false }).limit(200)) || [];
  if (tsStudent()) {
    S.data.tsTests = tests.filter(t => byId(L.allocations, t.class_subject_id)?.section_id === S.sp?.section_id);
    const mine = () => q(sb.from("online_attempts").select("test_id,submitted_at,score").eq("student_id", S.me.id));
    S.data.tsMine = (await mine()) || [];
    const left = S.data.tsMine.filter(a => !a.submitted_at);
    if (left.length && !tsViewing() && !document.querySelector(".ts-full")) {
      for (const a of left) await q(sb.rpc("test_finish", { p_test: a.test_id }));
      S.data.tsMine = (await mine()) || [];
    }
  } else {
    const list = resStaffAllocs(); if (list.length && !list.some(a => a.id === S.ui.tsCs)) S.ui.tsCs = list[0].id;
    S.data.tsTests = tests.filter(t => t.class_subject_id === S.ui.tsCs);
  }
}

/* One blank line between questions. A question with option lines is multiple choice (* marks the right one);
   a question on its own, ending with marks like [5], is a written answer. */
function tsParse(text) {
  const blocks = String(text || "").replace(/\r/g, "").split(/\n\s*\n/).map(b => b.split("\n").map(x => x.trim()).filter(Boolean)).filter(b => b.length);
  return blocks.map((b, i) => {
    let [question, ...opts] = b; const n = `Question ${i + 1}`, tag = question.match(/\s*\[(\d+(?:\.\d+)?)\]$/), marks = tag ? Number(tag[1]) : 1;
    if (tag) question = question.slice(0, tag.index).trim();
    if (!question) throw new Error(`${n} has no question text.`);
    if (!(marks > 0 && marks <= 100)) throw new Error(`${n}: marks must be from 1 to 100.`);
    const base = { position: i + 1, question: question.slice(0, 1000), marks };
    if (!opts.length) { if (!tag) throw new Error(`${n}: add options, or put marks like [5] at the end for a written answer.`); return { ...base, kind: "written", options: null, correct: null }; }
    if (opts.length < 2 || opts.length > 6) throw new Error(`${n} needs 2 to 6 options, one on each line.`);
    const right = opts.map((o, k) => o.startsWith("*") ? k : -1).filter(k => k >= 0);
    if (right.length !== 1) throw new Error(`${n}: put * in front of exactly one correct option.`);
    const options = opts.map(o => o.replace(/^\*\s*/, ""));
    if (options.some(o => !o)) throw new Error(`${n} has an empty option.`);
    return { ...base, kind: "mcq", options, correct: right[0] };
  });
}
const tsPct = (a, b) => b ? Math.round(Number(a) / Number(b) * 100) : 0;
const tsWaiting = (t, a) => !!a?.submitted_at && a.score == null;

function tsStudentView(results) {
  if (!S.sp?.section_id) return noProfile();
  const mine = S.data.tsMine || [], att = t => mine.find(x => x.test_id === t.id);
  const tests = (S.data.tsTests || []).filter(t => !results || att(t)?.submitted_at);
  if (!tests.length) return empty(results ? "No online exam results yet." : "No online exams for your class yet.", "file");
  const scored = results ? tests.map(t => ({ t, a: att(t) })).filter(x => x.a?.score != null) : [];
  const avg = scored.length ? `<p class="ts-avg">Your average: <b>${Math.round(scored.reduce((s, x) => s + tsPct(x.a.score, x.t.total), 0) / scored.length)}%</b> in ${scored.length} test${scored.length > 1 ? "s" : ""}</p>` : "";
  return avg + tests.map(t => { const a = att(t), st = tsState(t), done = a?.submitted_at;
    let right;
    if (results) right = a.score != null ? `<span class="ts-score"><b>${Number(a.score)}</b> / ${Number(t.total)}</span><button class="btn btn-ghost btn-sm" data-act="ts-card" data-id="${t.id}">Scorecard</button>` : badge("Being evaluated", "warn");
    else right = done ? `${badge("Submitted", "ok")}<button class="btn btn-ghost btn-sm" data-act="ts-result">See result</button>` : a ? badge("Ended", "bad") : st === "open" ? `<button class="btn btn-primary" data-act="ts-start" data-id="${t.id}">Start exam</button>` : badge(st === "soon" ? "Not open yet" : "Closed", st === "soon" ? "warn" : "bad");
    return `<div class="res-link"><div class="res-tx"><b>${esc(t.title)}</b><span class="muted">${esc(tsSubject(t.class_subject_id))} · ${Number(t.total)} marks · ${t.duration_min} minutes</span><span class="faint">${done ? "Finished " + tsWhen(a.submitted_at) : st === "soon" ? "Opens " + tsWhen(t.opens_at) : "Closes " + tsWhen(t.closes_at)}</span></div><div class="row">${right}</div></div>`; }).join("");
}
const tsClassSelect = () => `<div class="field" style="max-width:420px"><label for="ts-cs">Class and subject</label><select class="input" id="ts-cs" data-ui="tsCs" data-reload="1">${allocOpts(resStaffAllocs()).map(([v, l]) => `<option value="${v}" ${v === S.ui.tsCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
/* Staff scores on the Results page */
function tsStaffScores() {
  if (!resStaffAllocs().length) return empty("No classes are allocated yet.", "file");
  const tests = (S.data.tsTests || []).map(t => `<div class="res-link"><div class="res-tx"><b>${esc(t.title)}</b><span class="muted">${Number(t.total)} marks${t.has_written ? (t.published_at ? " · results published" : " · written answers, not published") : ""}</span><span class="faint">${tsWhen(t.opens_at)}</span></div><button class="btn btn-primary" data-act="ts-scores" data-id="${t.id}">View scores</button></div>`).join("");
  return tsClassSelect() + (tests || empty("No online exams for this class yet.", "file"));
}
ACT["ts-result"] = () => { S.ui.resTab = "internal"; S.ui.tsSub = "online"; location.hash = "results"; };

function tsStaffView() {
  const list = resStaffAllocs();
  if (!list.length) return empty("No classes are allocated yet. Online tests can be created after subjects are allocated to staff.", "file");
  const d = S.ui.tsDraft || {}, local = ms => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const tests = (S.data.tsTests || []).map(t => { const st = tsState(t);
    return `<div class="res-link"><div class="res-tx"><b>${esc(t.title)}</b><span class="muted">${Number(t.total)} marks · ${t.duration_min} minutes${t.has_written ? (t.published_at ? " · results published" : " · written answers, not published") : ""}</span><span class="faint">${tsWhen(t.opens_at)} to ${tsWhen(t.closes_at)}</span></div>
      <div class="row">${badge(st === "open" ? "Open" : st === "soon" ? "Scheduled" : "Closed", st === "open" ? "ok" : st === "soon" ? "warn" : "plain")}<button class="btn btn-primary" data-act="ts-live" data-id="${t.id}">Monitor</button><button class="btn btn-ghost" data-act="ts-scores" data-id="${t.id}">Evaluate / scores</button><button class="btn btn-ghost" data-act="ts-paper" data-id="${t.id}">Paper</button><button class="btn btn-ghost" data-act="ts-del" data-id="${t.id}">Delete</button></div></div>`; }).join("");
  return `${tsClassSelect()}
    ${tests || empty("No online tests for this class yet.", "file")}
    <div class="stack res-form"><h3 style="margin:0">New online test</h3>
      <div class="field"><label for="ts-title">Test name</label><input class="input" id="ts-title" data-ts="title" maxlength="150" value="${esc(d.title || "")}" placeholder="CIA-I online test"></div>
      <div class="field"><label for="ts-min">Time allowed (minutes)</label><input class="input" id="ts-min" data-ts="min" type="number" min="1" max="180" value="${esc(d.min || "30")}"></div>
      <div class="field"><label for="ts-open">Opens</label><input class="input" id="ts-open" data-ts="open" type="datetime-local" value="${esc(d.open || local(Date.now()))}"></div>
      <div class="field"><label for="ts-close">Closes</label><input class="input" id="ts-close" data-ts="close" type="datetime-local" value="${esc(d.close || local(Date.now() + 864e5))}"></div>
      <div class="field"><label for="ts-q">Questions</label><textarea class="input" id="ts-q" data-ts="q" rows="10" placeholder="What is 2 + 2? [1]&#10;3&#10;*4&#10;5&#10;&#10;Explain double entry. [5]">${esc(d.q || "")}</textarea></div>
      <p class="muted" style="margin:0;font-size:.82rem">Leave an empty line between questions. Marks go in [ ] after the question. For multiple choice, add options and put * before the correct one. For a written answer, give only the question and its marks.</p>
      <button class="btn btn-primary" data-act="ts-create">Create test</button></div>`;
}
document.addEventListener("input", e => { const k = e.target.dataset?.ts; if (k) (S.ui.tsDraft ||= {})[k] = e.target.value; });

ACT["ts-create"] = async t => {
  const title = $("#ts-title").value.trim(), min = Number($("#ts-min").value), o = new Date($("#ts-open").value), c = new Date($("#ts-close").value);
  if (!title) return toast("Type a name for the test.", "bad");
  if (!(Number.isInteger(min) && min >= 1 && min <= 180)) return toast("Time allowed must be 1 to 180 minutes.", "bad");
  if (!(c > o) || c <= new Date()) return toast("The closing time must be after the opening time and in the future.", "bad");
  let qs; try { qs = tsParse($("#ts-q").value); } catch (e) { return toast(e.message, "bad"); }
  if (!qs.length) return toast("Add at least one question.", "bad");
  const done = await busyBtn(t);
  try {
    const row = await q(sb.from("online_tests").insert({ class_subject_id: S.ui.tsCs, title, duration_min: min, opens_at: o.toISOString(), closes_at: c.toISOString(), total: qs.reduce((s, x) => s + x.marks, 0), has_written: qs.some(x => x.kind === "written") }).select().single());
    try { await q(sb.from("online_questions").insert(qs.map(x => ({ ...x, test_id: row.id })))); }
    catch (e) { await sb.from("online_tests").delete().eq("id", row.id); throw e; }
    S.ui.tsDraft = null; toast(`Test created with ${qs.length} question${qs.length > 1 ? "s" : ""}`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["ts-del"] = t => confirmBox("Delete this test?", "Its questions and all student scores will be deleted.", "Delete", async () => { try { await q(sb.from("online_tests").delete().eq("id", t.dataset.id)); toast("Test deleted"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

const tsFind = id => (S.data.tsTests || []).find(x => x.id === id);
const tsCanMark = t => S.me.role === "admin" || teachesAlloc(byId(L.allocations, t.class_subject_id), S.me.id);
async function tsSheet(t) {
  const [students, tries] = await Promise.all([roster(byId(L.allocations, t.class_subject_id).section_id), q(sb.from("online_attempts").select("student_id,started_at,submitted_at,score,answers").eq("test_id", t.id))]);
  return students.map(s => { const a = (tries || []).find(x => x.student_id === s.id);
    return { s, a, status: !a ? "Not started" : !a.submitted_at ? "Writing now" : a.score == null ? "To be evaluated" : "Finished" }; });
}
async function tsScores(id) {
  const t = tsFind(id); if (!t) return;
  try {
    await q(sb.rpc("test_close_overdue", { p_test: id }));
    const rows = await tsSheet(t), marks = rows.filter(r => r.a?.score != null).map(r => Number(r.a.score));
    const finished = rows.filter(r => r.a?.submitted_at).length, low = marks.filter(m => tsPct(m, t.total) < 50).length;
    S.data.tsSheet = { t, rows };
    const stat = (l, v) => `<div><b>${v}</b><span>${l}</span></div>`;
    openModal({ title: esc(t.title), wide: true, body: `<div class="stack"><div class="ts-stats">${stat("finished", `${finished}/${rows.length}`)}${stat("average", marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length * 10) / 10 : "–")}${stat("highest", marks.length ? Math.max(...marks) : "–")}${stat("lowest", marks.length ? Math.min(...marks) : "–")}${stat("below 50%", marks.length ? low : "–")}</div>
      ${S.me.role === "admin" ? "" : `<p class="muted" style="margin:0">Only the admin can let a student take it again.</p>`}
      ${table(["Register No.", "Name", ">Score /" + Number(t.total), "Status"], rows.map(r => `<tr><td class="mono">${esc(r.s.reg)}</td><td><b>${esc(r.s.name)}</b></td><td class="r num">${r.a?.score != null ? Number(r.a.score) : "–"}</td><td>${r.status}${t.has_written && r.a?.submitted_at && tsCanMark(t) ? ` <button class="btn btn-primary btn-sm" data-act="ts-eval" data-id="${id}" data-s="${r.s.id}">Evaluate</button>` : ""}${r.a && S.me.role === "admin" ? ` <button class="btn btn-ghost btn-sm" data-act="ts-retake" data-id="${id}" data-s="${r.s.id}">Allow again</button>` : ""}</td></tr>`), "No active students in this class.")}</div>`,
      foot: `<button class="btn btn-ghost" data-act="ts-xlsx">Download Excel</button>${t.has_written && !t.published_at && tsCanMark(t) ? `<button class="btn btn-primary" data-act="ts-publish" data-id="${id}">Publish results</button>` : ""}` });
  } catch (e) { toast(errMsg(e), "bad"); }
}
ACT["ts-scores"] = t => tsScores(t.dataset.id);
ACT["ts-retake"] = async t => { try { await q(sb.from("online_attempts").delete().eq("test_id", t.dataset.id).eq("student_id", t.dataset.s)); toast("The student can take the test again while it is open"); tsScores(t.dataset.id); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ts-xlsx"] = () => { const x = S.data.tsSheet; if (x) saveXlsx(`online-test-${TODAY}.xlsx`, [["Register No.", "Name", `Score /${Number(x.t.total)}`, "Percent", "Status"], ...x.rows.map(r => [r.s.reg, r.s.name, r.a?.score ?? "", r.a?.score != null ? tsPct(r.a.score, x.t.total) : "", r.status])], "results"); };
ACT["ts-publish"] = async t => { const done = await busyBtn(t); try { await q(sb.rpc("test_publish", { p_test: t.dataset.id })); toast("Results published to students"); closeModal(); await refresh(); } catch (e) { done(); toast(e.message || errMsg(e), "bad"); } };

ACT["ts-eval"] = async b => {
  const t = tsFind(b.dataset.id), r = S.data.tsSheet?.rows.find(x => x.s.id === b.dataset.s); if (!t || !r) return;
  try {
    const [qs, given] = await Promise.all([q(sb.from("online_questions").select("*").eq("test_id", t.id).order("position")), q(sb.from("online_marks").select("question_id,marks").eq("test_id", t.id).eq("student_id", r.s.id))]);
    const written = qs.filter(x => x.kind === "written");
    openModal({ title: esc(r.s.name), wide: true, body: `<div class="stack"><p class="muted" style="margin:0">${esc(r.s.reg)} · ${esc(t.title)}. Multiple choice is already marked.</p>
      ${written.map(x => { const ans = String(r.a.answers?.[x.id] || "").trim(), m = (given || []).find(y => y.question_id === x.id);
        return `<div class="ts-eval"><b>${x.position}. ${esc(x.question)}</b><div class="ts-ans">${ans ? esc(ans) : "<i>No answer</i>"}</div><label>Marks (out of ${Number(x.marks)}) <input class="input ts-mark" type="number" min="0" max="${Number(x.marks)}" step="0.5" data-q="${x.id}" value="${m ? Number(m.marks) : ans ? "" : 0}"></label></div>`; }).join("")}</div>`,
      foot: `<button class="btn btn-ghost" data-act="ts-scores" data-id="${t.id}">Back</button><button class="btn btn-primary" data-act="ts-mark" data-id="${t.id}" data-s="${r.s.id}">Save marks</button>` });
  } catch (e) { toast(errMsg(e), "bad"); }
};
ACT["ts-mark"] = async b => {
  const marks = {}; for (const i of document.querySelectorAll("#modal-root .ts-mark")) { if (i.value === "") continue; const v = Number(i.value); if (!(v >= 0 && v <= Number(i.max))) return toast(`Marks must be from 0 to ${i.max}.`, "bad"); marks[i.dataset.q] = v; }
  const done = await busyBtn(b);
  try { await q(sb.rpc("test_mark", { p_test: b.dataset.id, p_student: b.dataset.s, p_marks: marks })); toast("Marks saved"); await tsScores(b.dataset.id); } catch (e) { done(); toast(e.message || errMsg(e), "bad"); }
};

/* Live view: refreshes every 10 seconds while it is open */
let _tsLive = null;
ACT["ts-live"] = async b => {
  const t = tsFind(b.dataset.id); if (!t) return; clearInterval(_tsLive);
  openModal({ title: "Live: " + esc(t.title), wide: true, body: `<div class="stack" id="ts-live"><p class="muted">Loading…</p></div>` });
  const host = document.getElementById("ts-live");
  const draw = async () => {
    if (!host.isConnected) return clearInterval(_tsLive);
    if (document.hidden) return;
    try {
      const [rows, qs] = await Promise.all([tsSheet(t), q(sb.from("online_questions").select("id").eq("test_id", t.id))]);
      if (!host.isConnected) return;
      const n = a => Object.values(a?.answers || {}).filter(v => v !== "" && v != null).length, count = s => rows.filter(r => r.status === s).length;
      const left = a => { const s = Math.max(0, Math.round((Math.min(+new Date(a.started_at) + t.duration_min * 60000, +new Date(t.closes_at)) - Date.now()) / 60000)); return s ? s + " min left" : "time over"; };
      const order = ["Writing now", "Finished", "To be evaluated", "Not started"];
      host.innerHTML = `<div class="ts-stats"><div><b>${count("Writing now")}</b><span>writing</span></div><div><b>${count("Finished") + count("To be evaluated")}</b><span>finished</span></div><div><b>${count("Not started")}</b><span>not started</span></div></div>
        <p class="muted" style="margin:0;font-size:.8rem">Updated ${new Date().toLocaleTimeString("en-IN")}</p>
        ${table(["Name", "Status", ">Answered"], [...rows].sort((a, c) => order.indexOf(a.status) - order.indexOf(c.status)).map(r => `<tr><td><b>${esc(r.s.name)}</b><div class="faint mono">${esc(r.s.reg)}</div></td><td>${r.status}${r.status === "Writing now" ? `<div class="faint">${left(r.a)}</div>` : ""}</td><td class="r num">${r.a ? `${n(r.a)}/${(qs || []).length}` : "–"}</td></tr>`), "No active students in this class.")}`;
    } catch (e) { console.warn(e); }
  };
  await draw(); _tsLive = setInterval(draw, 10000);
};

/* PDFs: the question paper for staff (without answers) and the student's scorecard */
async function tsDoc() { if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"); return new window.jspdf.jsPDF({ format: "a4", unit: "pt" }); }
const tsClean = x => String(x ?? "").replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
function tsHead(doc, sub) { doc.setFont("helvetica", "bold").setFontSize(14).text("TAGORE COLLEGE OF ARTS AND SCIENCE", 297, 50, { align: "center" }); doc.setFont("helvetica", "normal").setFontSize(10).text("Chromepet, Chennai - 600 044", 297, 66, { align: "center" }); doc.setFont("helvetica", "bold").setFontSize(12).text(sub, 297, 92, { align: "center" }); doc.line(40, 102, 555, 102); }
ACT["ts-paper"] = async b => {
  const t = tsFind(b.dataset.id); if (!t) return; const done = await busyBtn(b);
  try {
    const qs = await q(sb.from("online_questions").select("position,question,options,marks").eq("test_id", t.id).order("position"));
    if (!qs.length) throw new Error("Only the subject staff and admin can open the question paper.");
    const doc = await tsDoc(); tsHead(doc, tsClean(t.title)); doc.setFont("helvetica", "normal").setFontSize(10).text(tsClean(`${tsSubject(t.class_subject_id)}   |   ${Number(t.total)} marks   |   ${t.duration_min} minutes`), 40, 120);
    let y = 144; const line = (text, x, w, bold) => { doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(11); for (const l of doc.splitTextToSize(tsClean(text), w)) { if (y > 800) { doc.addPage(); y = 50; } doc.text(l, x, y); y += 15; } };
    qs.forEach(x => { if (y > 770) { doc.addPage(); y = 50; } const top = y; line(`${x.position}. ${x.question}`, 40, 460, true); doc.setFont("helvetica", "normal").text(`[${Number(x.marks)}]`, 555, top > y ? 50 : top, { align: "right" });
      (x.options || []).forEach((o, k) => line(`(${"abcdef"[k]}) ${o}`, 60, 480)); y += 10; });
    doc.save(`question-paper-${TODAY}.pdf`);
  } catch (e) { toast(e.message || errMsg(e), "bad"); }
  done();
};
ACT["ts-card"] = async b => {
  const t = tsFind(b.dataset.id), a = (S.data.tsMine || []).find(x => x.test_id === b.dataset.id); if (!t || a?.score == null) return; const done = await busyBtn(b);
  try {
    const doc = await tsDoc(); tsHead(doc, "SCORECARD - INTERNAL ONLINE TEST");
    const rows = [["Name", S.me.full_name], ["Register No.", S.sp?.register_no], ["Class", S.sp?.section_id ? sectionLabel(S.sp.section_id) : ""], ["Subject", tsSubject(t.class_subject_id)], ["Test", t.title], ["Finished on", tsWhen(a.submitted_at)], ["Score", `${Number(a.score)} out of ${Number(t.total)}`], ["Percentage", tsPct(a.score, t.total) + "%"]];
    let y = 134; rows.forEach(([k, v]) => { doc.setFont("helvetica", "bold").setFontSize(11).text(k, 60, y); doc.setFont("helvetica", "normal"); const l = doc.splitTextToSize(tsClean(v), 340); doc.text(l, 200, y); y += 16 * l.length + 8; });
    doc.setFontSize(9).text("Downloaded from Tagore Connect on " + new Date().toLocaleDateString("en-IN"), 60, y + 30);
    doc.save(`scorecard-${S.sp?.register_no || "test"}.pdf`);
  } catch (e) { toast(errMsg(e), "bad"); }
  done();
};

/* ---------- Taking a test: its own full screen, so nothing in the app redraws over it ---------- */
ACT["ts-start"] = t => {
  if (tsViewing()) return toast("Tests can only be taken from the student's own login.", "bad");
  const test = (S.data.tsTests || []).find(x => x.id === t.dataset.id); if (!test || document.querySelector(".ts-full")) return;
  let busy = false;
  confirmBox("Start the test?", `You get one sitting of up to ${test.duration_min} minutes. If you close or reload the page, the test ends. Only the admin can let you start again.`, "Start now", async () => {
    if (busy || document.querySelector(".ts-full")) return; busy = true; closeModal();
    try {
      const data = await q(sb.rpc("test_start", { p_test: test.id }));
      if (data.ended) { toast("This test has already ended. Ask the admin to allow it again.", "bad"); await refresh(); } else tsRun(test, data);
    } catch (e) { toast(errMsg(e), "bad"); }
  }, false);
};
function tsRun(test, data) {
  const me = S.me.id, end = Date.now() + data.seconds_left * 1000;
  const saved = {};
  const el = document.createElement("div"); el.className = "ts-full"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", test.title);
  el.innerHTML = `<header><div><b>${esc(test.title)}</b><small>${data.questions.length} questions</small></div><span class="ts-clock" role="timer"></span></header>
    <div class="ts-body">${data.questions.map((x, i) => `<fieldset><legend>${i + 1}. ${esc(x.question)} <small>[${Number(x.marks || 1)}]</small></legend>${x.kind === "written" ? `<textarea class="input" name="${x.id}" rows="6" maxlength="3000" aria-label="Answer to question ${i + 1}" placeholder="Type your answer"></textarea>` : x.options.map((o, k) => `<label><input type="radio" name="${x.id}" value="${k}"><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("")}</div>
    <footer><p class="ts-warn">Do not close or reload this page. Leaving ends your test.</p><p class="ts-msg" aria-live="polite"></p><div class="row"><button type="button" class="btn btn-primary ts-send">Submit test</button></div></footer>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; document.documentElement.style.overscrollBehavior = "none"; /* no pull-to-refresh */
  /* warn before a close or reload, and keep the Back button from leaving */
  const warn = e => { e.preventDefault(); e.returnValue = ""; }, stay = () => history.pushState({ ts: 1 }, "", location.href);
  addEventListener("beforeunload", warn); stay(); addEventListener("popstate", stay);
  const unlock = () => { removeEventListener("beforeunload", warn); removeEventListener("popstate", stay); document.documentElement.style.overscrollBehavior = ""; };
  const clock = el.querySelector(".ts-clock"), msg = el.querySelector(".ts-msg"), send = el.querySelector(".ts-send");
  let sending = false, asked = false, auto = false, finished = false;
  const close = () => { clearInterval(timer); clearTimeout(typing); unlock(); el.remove(); document.body.style.overflow = ""; };
  const submit = async () => {
    if (sending || finished) return; sending = true; send.disabled = true; msg.textContent = "Submitting…";
    try {
      await saving;
      let r; try { r = await q(sb.rpc("test_submit", { p_test: test.id, p_answers: saved })); }
      catch (e) { if (!/time is over/i.test(e.message || "")) throw e; r = await q(sb.rpc("test_finish", { p_test: test.id })); }
      finished = true; clearInterval(timer); clearTimeout(typing); unlock();
      el.querySelector(".ts-body").innerHTML = `${r.pending ? `<div class="ts-done"><b style="font-size:1.6rem">Submitted</b><p class="muted">Your score will appear after your staff evaluate the written answers.</p></div>` : `<div class="ts-done"><p>Your score</p><b>${Number(r.score)} / ${Number(r.total)}</b><p class="muted">Your staff can also see this score.</p></div>`}`;
      el.querySelector("footer").innerHTML = '<div class="row"><button type="button" class="btn btn-primary ts-ok">Done</button></div>';
      el.querySelector(".ts-ok").onclick = () => { close(); refresh(); };
    } catch (e) { msg.textContent = errMsg(e) + " Your answers are still here."; send.disabled = false; }
    sending = false;
  };
  /* save answers one after another, so an older save can never overwrite a newer one */
  let typing = 0, saving = Promise.resolve(); const keep = () => { saving = saving.then(() => q(sb.rpc("test_save", { p_test: test.id, p_answers: { ...saved } }))).catch(e => console.warn(e)); };
  const tick = () => {
    if (!S.me || S.me.id !== me) return close();
    const s = Math.max(0, Math.round((end - Date.now()) / 1000)); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; clock.classList.toggle("low", s <= 60);
    if (!s && !auto) { auto = true; submit(); }
  };
  const timer = setInterval(tick, 1000); tick();
  el.addEventListener("change", e => { if (e.target.type !== "radio") return; saved[e.target.name] = Number(e.target.value); asked = false; msg.textContent = ""; keep(); });
  el.addEventListener("input", e => { if (e.target.tagName !== "TEXTAREA") return; saved[e.target.name] = e.target.value; asked = false; msg.textContent = ""; clearTimeout(typing); typing = setTimeout(keep, 1500); });
  send.onclick = () => { const left = data.questions.filter(x => saved[x.id] === undefined || saved[x.id] === "").length;
    if (!asked) { asked = true; msg.textContent = `${left ? left + " question(s) not answered. " : ""}Tap Submit again to finish.`; return; }
    submit(); };
}

/* ---------- Two pages: Online Exams (take and run tests) and Results (marks and scores) ---------- */
{ const marks = resInternal;
  resInternal = () => { const sub = S.ui.tsSub || "online";
    return `<div class="ts-sub">${[["online", "Online exam scores"], ["written", "Written exam marks"]].map(([v, l]) => `<button type="button" aria-pressed="${v === sub}" data-act="ui" data-k="tsSub" data-v="${v}">${l}</button>`).join("")}</div>
      ${sub === "written" ? marks() : tsStudent() ? tsStudentView(true) : tsStaffScores()}`; }; }
const tsPage = () => `${pageHead("Online Exams", S.me.role === "student" ? "Exams you can take now and soon." : "Create question papers, watch live exams and evaluate answers.")}
  <section class="card stack">${tsStudent() ? tsStudentView(false) : tsStaffView()}</section>`;
function tsNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "onlineexams"))) return;
  const g = groups.find(x => x[1].some(y => y[0] === "results")) || groups[0], at = g[1].findIndex(y => y[0] === "results");
  g[1].splice(at < 0 ? g[1].length : at, 0, ["onlineexams", "Online Exams", "pencil"]);
}
["student", "faculty", "hod", "admin"].forEach(r => { const l = LOAD[r].results; LOAD[r].results = async () => { await Promise.all([l(), tsLoad()]); }; LOAD[r].onlineexams = tsLoad; VIEWS[r].onlineexams = tsPage; tsNav(r); });
{ const l = LOAD.office.results; LOAD.office.results = async () => { await Promise.all([l(), tsLoad()]); }; }
/* office accounts may look at scores, but exams are made by the subject's staff and admin */
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("online_tests", "online_questions", "online_attempts", "online_marks");
/* Students: a test that is open now shows on the dashboard */
{ const l = LOAD.student.dashboard, v = VIEWS.student.dashboard;
  LOAD.student.dashboard = async () => { await Promise.all([l(), Promise.all([q(sb.from("online_tests").select("id,title,class_subject_id,opens_at,closes_at")), q(sb.from("online_attempts").select("test_id").eq("student_id", S.me.id))])
    .then(([t, a]) => { S.data.tsOpen = (t || []).filter(x => tsState(x) === "open" && byId(L.allocations, x.class_subject_id)?.section_id === S.sp?.section_id && !(a || []).some(y => y.test_id === x.id)); }).catch(e => { console.warn(e); S.data.tsOpen = []; })]); };
  VIEWS.student.dashboard = (...a) => ((S.data.tsOpen || []).length ? `<a class="card res-entry ts-now" href="#onlineexams"><span><b>${S.data.tsOpen.length} online exam${S.data.tsOpen.length > 1 ? "s" : ""} open now</b><br><span class="muted">${esc(S.data.tsOpen[0].title)}</span></span>${icon("right")}</a>` : "") + v(...a); }
if (S.booted && S.me && (S.route === "results" || S.route === "onlineexams")) refresh();
