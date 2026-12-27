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

/* Question types. True/False is stored as multiple choice; short and long answers are both "written". */
const TS_TYPES = [
  ["mcq", "Choose the answer", "Choose the correct answer", 1],
  ["tf", "True or False", "Say whether each statement is true or false", 1],
  ["fill", "Fill in the blank", "Fill in the blanks", 1],
  ["short", "Short answer", "Answer briefly", 2],
  ["long", "Long answer", "Answer in detail", 5]];
const tsTypeInfo = k => TS_TYPES.find(x => x[0] === k);
const tsType = x => x.kind === "written" ? (x.long_answer ? "long" : "short") : x.kind === "fill" ? "fill" : x.options?.join("|") === "True|False" ? "tf" : "mcq";
/* questions grouped into Part A, Part B … in a fixed order */
const tsParts = qs => TS_TYPES.map(t => ({ type: t[0], title: t[2], list: qs.filter(x => tsType(x) === t[0]) })).filter(p => p.list.length)
  .map((p, i) => ({ ...p, name: "Part " + "ABCDE"[i], marks: p.list.reduce((s, x) => s + Number(x.marks), 0) }));
const tsBlank = type => ({ type, text: "", marks: String(tsTypeInfo(type)[3]), opts: ["", "", "", ""], right: null, ans: "" });

/* Cards from the builder -> rows for the database, ordered part by part */
function tsBuild(cards) {
  const rows = cards.map((c, i) => {
    const n = `Question ${i + 1}`, question = c.text.trim(), marks = Number(c.marks);
    if (!question) throw new Error(`${n} has no question text.`);
    if (!(marks > 0 && marks <= 100)) throw new Error(`${n}: marks must be from 1 to 100.`);
    const x = { question: question.slice(0, 1000), marks, kind: "mcq", options: null, correct: null, accept: null, long_answer: false };
    if (c.type === "mcq") {
      const filled = c.opts.map((o, k) => [o.trim(), k]).filter(o => o[0]);
      if (filled.length < 2) throw new Error(`${n} needs at least 2 options.`);
      x.options = filled.map(o => o[0]); x.correct = filled.findIndex(o => o[1] === c.right);
      if (x.correct < 0) throw new Error(`${n}: tick the correct option.`);
    } else if (c.type === "tf") {
      if (c.right !== 0 && c.right !== 1) throw new Error(`${n}: choose True or False.`);
      x.options = ["True", "False"]; x.correct = c.right;
    } else if (c.type === "fill") {
      x.kind = "fill"; x.accept = c.ans.split(";").map(a => a.trim()).filter(Boolean).slice(0, 6);
      if (!x.accept.length) throw new Error(`${n}: type the correct answer.`);
    } else { x.kind = "written"; x.long_answer = c.type === "long"; }
    return x;
  });
  return tsParts(rows).flatMap(p => p.list).map((x, i) => ({ ...x, position: i + 1 }));
}

/* Paste many at once: a blank line between questions. Option lines with * before the right one; "= answer" for a
   fill in the blank; a question on its own with marks like [5] is a written answer (long from 5 marks up). */
function tsParse(text) {
  const blocks = String(text || "").replace(/\r/g, "").split(/\n\s*\n/).map(b => b.split("\n").map(x => x.trim()).filter(Boolean)).filter(b => b.length);
  return blocks.map((b, i) => {
    let [question, ...opts] = b; const n = `Pasted question ${i + 1}`, tag = question.match(/\s*\[(\d+(?:\.\d+)?)\]$/), marks = tag ? Number(tag[1]) : 1;
    if (tag) question = question.slice(0, tag.index).trim();
    const card = type => ({ ...tsBlank(type), text: question, marks: String(marks) });
    if (!opts.length) { if (!tag) throw new Error(`${n}: add options, or put marks like [5] at the end for a written answer.`); return card(marks >= 5 ? "long" : "short"); }
    if (opts.every(o => o.startsWith("="))) return { ...card("fill"), ans: opts.map(o => o.slice(1).trim()).join("; ") };
    if (opts.length < 2 || opts.length > 6) throw new Error(`${n} needs 2 to 6 options, one on each line.`);
    const right = opts.map((o, k) => o.startsWith("*") ? k : -1).filter(k => k >= 0);
    if (right.length !== 1) throw new Error(`${n}: put * in front of exactly one correct option.`);
    const clean = opts.map(o => o.replace(/^\*\s*/, ""));
    if (clean.length === 2 && clean.join("|").toLowerCase() === "true|false") return { ...card("tf"), right: right[0] };
    return { ...card("mcq"), opts: clean, right: right[0] };
  });
}
const tsPct = (a, b) => b ? Math.round(Number(a) / Number(b) * 100) : 0;
const tsWaiting = (t, a) => !!a?.submitted_at && a.score == null;

function tsStudentView() {
  if (!S.sp?.section_id) return noProfile();
  const mine = S.data.tsMine || [], att = t => mine.find(x => x.test_id === t.id), tests = S.data.tsTests || [];
  if (!tests.length) return empty("No online exams for your class yet.", "file");
  const scored = tests.map(t => ({ t, a: att(t) })).filter(x => x.a?.score != null);
  const avg = scored.length ? `<p class="ts-avg">Your average: <b>${Math.round(scored.reduce((s, x) => s + tsPct(x.a.score, x.t.total), 0) / scored.length)}%</b> in ${scored.length} test${scored.length > 1 ? "s" : ""}</p>` : "";
  return avg + tests.map(t => { const a = att(t), st = tsState(t), done = a?.submitted_at;
    const right = a?.score != null ? `<span class="ts-score"><b>${Number(a.score)}</b> / ${Number(t.total)}</span><button class="btn btn-ghost btn-sm" data-act="ts-card" data-id="${t.id}">Scorecard</button>`
      : tsWaiting(t, a) ? badge("Being evaluated", "warn") : a ? badge("Ended", "bad") : st === "open" ? `<button class="btn btn-primary" data-act="ts-start" data-id="${t.id}">Start exam</button>` : badge(st === "soon" ? "Not open yet" : "Closed", st === "soon" ? "warn" : "bad");
    return tsItem(t, tsSubject(t.class_subject_id), done ? "Finished " + tsWhen(a.submitted_at) : st === "soon" ? "Opens " + tsWhen(t.opens_at) : "Closes " + tsWhen(t.closes_at), right); }).join("");
}
const tsItem = (t, line, when, actions) => `<article class="ts-item"><div class="ts-item-h"><div><small>${esc(line)}</small><b>${esc(t.title)}</b></div></div>
  <div class="ts-chips"><span>${Number(t.total)} marks</span><span>${t.duration_min} minutes</span><span>${esc(when)}</span></div><div class="ts-item-f">${actions}</div></article>`;
const tsClassSelect = () => `<div class="field" style="max-width:420px"><label for="ts-cs">Class and subject</label><select class="input" id="ts-cs" data-ui="tsCs" data-reload="1">${allocOpts(resStaffAllocs()).map(([v, l]) => `<option value="${v}" ${v === S.ui.tsCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
function tsCard(c, i) {
  const n = i + 1, pick = (k, label) => `<input type="radio" name="ts-r${i}" data-qi="${i}" data-f="right" value="${k}" ${c.right === k ? "checked" : ""} aria-label="${label}">`;
  const body = c.type === "mcq" ? `<p class="ts-hint">Tick the correct option.</p>${c.opts.map((o, k) => `<div class="ts-opt">${pick(k, `Option ${"ABCDEF"[k]} is correct`)}<input class="input" data-qi="${i}" data-f="opt" data-k="${k}" maxlength="300" value="${esc(o)}" placeholder="Option ${"ABCDEF"[k]}" aria-label="Option ${"ABCDEF"[k]}"></div>`).join("")}${c.opts.length < 6 ? `<button type="button" class="btn btn-ghost btn-sm" data-act="ts-opt" data-i="${i}">Add option</button>` : ""}`
    : c.type === "tf" ? `<p class="ts-hint">Choose the correct answer.</p><div class="ts-tf">${["True", "False"].map((w, k) => `<label>${pick(k, w)}<span>${w}</span></label>`).join("")}</div>`
    : c.type === "fill" ? `<input class="input" data-qi="${i}" data-f="ans" value="${esc(c.ans)}" placeholder="Correct answer" aria-label="Correct answer"><p class="ts-hint">To accept more than one spelling, separate with ; &nbsp;Capital letters do not matter.</p>`
    : `<p class="ts-hint">The student types the answer. You give the marks after the test.</p>`;
  return `<div class="ts-qcard"><div class="ts-qhead"><b>Q${n}</b><span>${tsTypeInfo(c.type)[1]}</span><label>Marks <input class="input" type="number" min="0.5" max="100" step="0.5" data-qi="${i}" data-f="marks" value="${esc(c.marks)}"></label><button type="button" class="icon-btn" data-act="ts-qdel" data-i="${i}" aria-label="Remove question ${n}">${icon("x")}</button></div>
    <textarea class="input" rows="2" maxlength="1000" data-qi="${i}" data-f="text" aria-label="Question ${n}" placeholder="${c.type === "fill" ? "The capital of Tamil Nadu is ______." : "Type the question"}">${esc(c.text)}</textarea>${body}</div>`;
}
const tsSum = cards => `${cards.length} question${cards.length === 1 ? "" : "s"} · ${cards.reduce((s, c) => s + (Number(c.marks) || 0), 0)} marks`;
function tsBuilder() {
  const d = (S.ui.tsDraft ||= {}), cards = (d.qs ||= []), local = ms => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  d.open ||= local(Date.now()); d.close ||= local(Date.now() + 864e5); d.min ??= "30";
  const field = (k, label, attrs) => `<div class="field"><label for="ts-${k}">${label}</label><input class="input" id="ts-${k}" data-ts="${k}" ${attrs} value="${esc(d[k] || "")}"></div>`;
  return `<div class="stack ts-build"><h3>1. Test details</h3>
    <div class="ts-grid">${field("title", "Test name", 'maxlength="150" placeholder="CIA-I online test"')}${field("min", "Time allowed (minutes)", 'type="number" min="1" max="180"')}${field("open", "Opens", 'type="datetime-local"')}${field("close", "Closes", 'type="datetime-local"')}</div>
    <h3>2. Questions <span id="ts-sum">${tsSum(cards)}</span></h3>
    ${cards.map(tsCard).join("")}
    <div class="ts-add">${TS_TYPES.map(t => `<button type="button" data-act="ts-qadd" data-v="${t[0]}">+ ${t[1]}</button>`).join("")}</div>
    <details class="ts-paste" ${d.paste ? "open" : ""}><summary>Paste many questions at once</summary>
      <textarea class="input" rows="8" data-ts="paste" aria-label="Questions to paste" placeholder="What is 2 + 2? [1]&#10;3&#10;*4&#10;5&#10;&#10;The capital of Tamil Nadu is ______. [1]&#10;= Chennai&#10;&#10;Explain double entry. [5]">${esc(d.paste || "")}</textarea>
      <p class="ts-hint">Empty line between questions. * marks the correct option, = gives a fill-in answer, [ ] gives marks.</p>
      <button type="button" class="btn btn-ghost" data-act="ts-import">Add these questions</button></details>
    <div class="ts-build-f"><button type="button" class="btn btn-ghost" data-act="ts-new">Close</button><button type="button" class="btn btn-primary" data-act="ts-create">Create test</button></div></div>`;
}
function tsStaffView() {
  const list = resStaffAllocs();
  if (!list.length) return empty("No classes are allocated yet. Online tests can be created after subjects are allocated to staff.", "file");
  const tests = (S.data.tsTests || []).map(t => { const st = tsState(t);
    return tsItem(t, st === "open" ? "Open now" : st === "soon" ? "Scheduled" : "Closed" + (t.has_written ? (t.published_at ? " · results published" : " · results not published") : ""), `${tsWhen(t.opens_at)} to ${tsWhen(t.closes_at)}`,
      `<button class="btn btn-primary" data-act="ts-live" data-id="${t.id}">Monitor</button><button class="btn btn-ghost" data-act="ts-scores" data-id="${t.id}">Evaluate / scores</button><button class="btn btn-ghost" data-act="ts-paper" data-id="${t.id}">Paper</button><button class="btn btn-ghost" data-act="ts-del" data-id="${t.id}">Delete</button>`); }).join("");
  return `${tsClassSelect()}
    ${S.ui.tsNew ? tsBuilder() : `<button type="button" class="btn btn-primary" data-act="ts-new">+ Create new test</button>`}
    ${tests || empty("No online tests for this class yet.", "file")}`;
}
document.addEventListener("input", e => {
  const el = e.target, k = el.dataset?.ts; if (k) return void ((S.ui.tsDraft ||= {})[k] = el.value);
  const c = S.ui.tsDraft?.qs?.[el.dataset?.qi]; if (!c) return;
  const f = el.dataset.f; if (f === "opt") c.opts[el.dataset.k] = el.value; else if (f === "right") c.right = Number(el.value); else c[f] = el.value;
  const sum = $("#ts-sum"); if (sum) sum.textContent = tsSum(S.ui.tsDraft.qs);
});
ACT["ts-new"] = () => { S.ui.tsNew = !S.ui.tsNew; rerender(); };
ACT["ts-qadd"] = b => { const q = S.ui.tsDraft.qs; if (q.length >= 100) return toast("A test can have up to 100 questions.", "bad"); q.push(tsBlank(b.dataset.v)); rerender(); setTimeout(() => $(`textarea[data-qi="${q.length - 1}"]`)?.focus(), 30); };
ACT["ts-qdel"] = b => { const c = S.ui.tsDraft.qs[b.dataset.i], go = () => { S.ui.tsDraft.qs.splice(b.dataset.i, 1); rerender(); }; if (!c.text.trim()) return go(); confirmBox("Remove this question?", esc(c.text.slice(0, 120)), "Remove", () => { closeModal(); go(); }); };
ACT["ts-opt"] = b => { S.ui.tsDraft.qs[b.dataset.i].opts.push(""); rerender(); };
ACT["ts-import"] = () => { let cards; try { cards = tsParse(S.ui.tsDraft.paste); } catch (e) { return toast(e.message, "bad"); }
  if (!cards.length) return toast("Paste some questions first.", "bad");
  S.ui.tsDraft.qs.push(...cards); S.ui.tsDraft.paste = ""; rerender(); toast(`${cards.length} question${cards.length > 1 ? "s" : ""} added`); };

ACT["ts-create"] = async t => {
  const d = S.ui.tsDraft || {}, title = String(d.title || "").trim(), min = Number(d.min), o = new Date(d.open), c = new Date(d.close);
  if (!title) return toast("Type a name for the test.", "bad");
  if (!(Number.isInteger(min) && min >= 1 && min <= 180)) return toast("Time allowed must be 1 to 180 minutes.", "bad");
  if (!(c > o) || c <= new Date()) return toast("The closing time must be after the opening time and in the future.", "bad");
  if (!d.qs?.length) return toast("Add at least one question.", "bad");
  if (String(d.paste || "").trim()) return toast("Tap \"Add these questions\" for the pasted text, or clear it.", "bad");
  let qs; try { qs = tsBuild(d.qs); } catch (e) { return toast(e.message, "bad"); }
  const done = await busyBtn(t);
  try {
    const row = await q(sb.from("online_tests").insert({ class_subject_id: S.ui.tsCs, title, duration_min: min, opens_at: o.toISOString(), closes_at: c.toISOString(), total: qs.reduce((s, x) => s + x.marks, 0), has_written: qs.some(x => x.kind === "written") }).select().single());
    try { await q(sb.from("online_questions").insert(qs.map(x => ({ ...x, test_id: row.id })))); }
    catch (e) { await sb.from("online_tests").delete().eq("id", row.id); throw e; }
    S.ui.tsDraft = null; S.ui.tsNew = false; toast(`Test created with ${qs.length} question${qs.length > 1 ? "s" : ""}`); await refresh();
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
    openModal({ title: esc(r.s.name), wide: true, body: `<div class="stack"><p class="muted" style="margin:0">${esc(r.s.reg)} · ${esc(t.title)}. Choose, true/false and fill-in questions are already marked.</p>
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
    const qs = await q(sb.from("online_questions").select("position,kind,long_answer,question,options,marks").eq("test_id", t.id).order("position"));
    if (!qs.length) throw new Error("Only the subject staff and admin can open the question paper.");
    const doc = await tsDoc(); tsHead(doc, tsClean(t.title)); doc.setFont("helvetica", "normal").setFontSize(10).text(tsClean(`${tsSubject(t.class_subject_id)}   |   ${Number(t.total)} marks   |   ${t.duration_min} minutes`), 40, 120);
    let y = 144; const line = (text, x, w, bold) => { doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(11); for (const l of doc.splitTextToSize(tsClean(text), w)) { if (y > 800) { doc.addPage(); y = 50; } doc.text(l, x, y); y += 15; } };
    tsParts(qs).forEach(p => { if (y > 740) { doc.addPage(); y = 50; } y += 6; line(`${p.name} - ${p.title}  (${p.marks} marks)`, 40, 515, true); y += 6;
      p.list.forEach(x => { if (y > 770) { doc.addPage(); y = 50; } const top = y; line(`${x.position}. ${x.question}`, 40, 460, true); doc.setFont("helvetica", "normal").text(`[${Number(x.marks)}]`, 555, top > y ? 50 : top, { align: "right" });
        (x.options || []).forEach((o, k) => line(`(${"abcdef"[k]}) ${o}`, 60, 480)); if (x.kind === "fill") line("Answer: ______________________", 60, 480); y += 10; }); });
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
  const parts = tsParts(data.questions), ordered = parts.flatMap(p => p.list), num = x => ordered.indexOf(x) + 1;
  const answer = x => { const n = num(x);
    if (x.kind === "written") return `<textarea class="input" name="${x.id}" rows="${x.long_answer ? 9 : 3}" maxlength="${x.long_answer ? 3000 : 600}" aria-label="Answer to question ${n}" placeholder="Type your answer"></textarea><small class="ts-count">0 words</small>`;
    if (x.kind === "fill") return `<input class="input ts-fill" name="${x.id}" maxlength="200" autocomplete="off" aria-label="Answer to question ${n}" placeholder="Type the missing word">`;
    return `<div class="${tsType(x) === "tf" ? "ts-tf" : "ts-opts"}">${x.options.map((o, k) => `<label><input type="radio" name="${x.id}" value="${k}"><i>${tsType(x) === "tf" ? o[0] : "ABCDEF"[k]}</i><span>${esc(o)}</span></label>`).join("")}</div>`; };
  el.innerHTML = `<header><div><b>${esc(test.title)}</b><small>${esc(tsSubject(test.class_subject_id))} · ${Number(test.total)} marks</small></div><span class="ts-clock" role="timer"></span></header>
    <nav class="ts-nav" aria-label="Questions"><div class="ts-bar"><span></span></div><p class="ts-progress">0 of ${ordered.length} answered</p><div class="ts-pal">${ordered.map((x, i) => `<button type="button" data-go="${x.id}" aria-label="Question ${i + 1}, not answered">${i + 1}</button>`).join("")}</div></nav>
    <div class="ts-body">${parts.map(p => `<h3 class="ts-part"><span>${p.name}</span><b>${p.title}</b><em>${p.marks} mark${p.marks === 1 ? "" : "s"}</em></h3>${p.list.map(x => `<section class="ts-q" id="tsq-${x.id}"><div class="ts-qt"><b>${num(x)}</b><p>${esc(x.question)}</p><small>${Number(x.marks)} mark${Number(x.marks) === 1 ? "" : "s"}</small></div>${answer(x)}</section>`).join("")}`).join("")}</div>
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
      el.querySelector(".ts-nav").remove(); el.querySelector(".ts-body").innerHTML = `${r.pending ? `<div class="ts-done"><b style="font-size:1.6rem">Submitted</b><p class="muted">Your score will appear after your staff evaluate the written answers.</p></div>` : `<div class="ts-done"><p>Your score</p><b>${Number(r.score)} / ${Number(r.total)}</b><p class="muted">Your staff can also see this score.</p></div>`}`;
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
  const has = id => String(saved[id] ?? "").trim() !== "";
  const mark = () => { let n = 0; el.querySelectorAll(".ts-pal button").forEach((b, i) => { const on = has(b.dataset.go); n += on; b.classList.toggle("on", on); b.setAttribute("aria-label", `Question ${i + 1}, ${on ? "answered" : "not answered"}`); });
    const p = el.querySelector(".ts-progress"); if (p) { p.textContent = `${n} of ${ordered.length} answered`; el.querySelector(".ts-bar span").style.width = n / (ordered.length || 1) * 100 + "%"; } };
  el.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) el.querySelector("#tsq-" + b.dataset.go)?.scrollIntoView({ behavior: "smooth", block: "start" }); });
  el.addEventListener("change", e => { if (e.target.type !== "radio") return; saved[e.target.name] = Number(e.target.value); asked = false; msg.textContent = ""; mark(); keep(); });
  el.addEventListener("input", e => { const t = e.target; if (t.tagName !== "TEXTAREA" && !t.classList.contains("ts-fill")) return; saved[t.name] = t.value; asked = false; msg.textContent = "";
    if (t.tagName === "TEXTAREA") { const w = t.value.trim().split(/\s+/).filter(Boolean).length; t.nextElementSibling.textContent = `${w} word${w === 1 ? "" : "s"}`; }
    mark(); clearTimeout(typing); typing = setTimeout(keep, 1500); });
  send.onclick = () => { const left = data.questions.filter(x => !has(x.id)).length;
    if (!asked) { asked = true; msg.textContent = `${left ? left + " question(s) not answered. " : ""}Tap Submit again to finish.`; return; }
    submit(); };
}

/* ---------- "Internal Exam" holds everything internal; "Results" is University of Madras results only ---------- */
const tsPage = () => { const sub = S.ui.tsSub === "written" ? "written" : "online";
  return `${pageHead("Internal Exam", tsStudent() ? "Online exams, your scores and written exam marks." : "Online exams, evaluation and written exam marks.")}
  <section class="card stack"><div class="ts-sub">${[["online", "Online exams"], ["written", "Written exam marks"]].map(([v, l]) => `<button type="button" aria-pressed="${v === sub}" data-act="ui" data-k="tsSub" data-v="${v}">${l}</button>`).join("")}</div>
  ${sub === "written" ? resInternal() : tsStudent() ? tsStudentView() : tsStaffView()}</section>`; };
const tsUnomPage = () => `${pageHead("Results", "University of Madras (UNOM) results.")}<section class="card stack">${resUnom()}</section>`;
function tsNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "onlineexams"))) return;
  const g = groups.find(x => x[1].some(y => y[0] === "results")) || groups[0], at = g[1].findIndex(y => y[0] === "results");
  g[1].splice(at < 0 ? g[1].length : at, 0, ["onlineexams", "Internal Exam", "pencil"]);
}
["student", "faculty", "hod", "admin"].forEach(r => { LOAD[r].onlineexams = async () => { await Promise.all([resLoad(), tsLoad()]); }; VIEWS[r].onlineexams = tsPage; tsNav(r); });
["student", "faculty", "hod", "admin", "office"].forEach(r => { LOAD[r].results = async () => { S.data.resLinks = await q(sb.from("result_links").select("*").order("created_at", { ascending: false })); }; VIEWS[r].results = tsUnomPage; });
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("online_tests", "online_questions", "online_attempts", "online_marks");
/* Students: a test that is open now shows on the dashboard */
{ const l = LOAD.student.dashboard, v = VIEWS.student.dashboard;
  LOAD.student.dashboard = async () => { await Promise.all([l(), Promise.all([q(sb.from("online_tests").select("id,title,class_subject_id,opens_at,closes_at")), q(sb.from("online_attempts").select("test_id").eq("student_id", S.me.id))])
    .then(([t, a]) => { S.data.tsOpen = (t || []).filter(x => tsState(x) === "open" && byId(L.allocations, x.class_subject_id)?.section_id === S.sp?.section_id && !(a || []).some(y => y.test_id === x.id)); }).catch(e => { console.warn(e); S.data.tsOpen = []; })]); };
  VIEWS.student.dashboard = (...a) => pdTop(v(...a), (S.data.tsOpen || []).length ? `<a class="card res-entry ts-now" href="#onlineexams"><span><b>${S.data.tsOpen.length} online exam${S.data.tsOpen.length > 1 ? "s" : ""} open now</b><br><span class="muted">${esc(S.data.tsOpen[0].title)}</span></span>${icon("right")}</a>` : ""); }
if (S.booted && S.me && (S.route === "results" || S.route === "onlineexams")) refresh();
