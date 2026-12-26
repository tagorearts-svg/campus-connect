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

/* One blank line between questions; first line is the question, then the options; * marks the right one. */
function tsParse(text) {
  const blocks = String(text || "").replace(/\r/g, "").split(/\n\s*\n/).map(b => b.split("\n").map(x => x.trim()).filter(Boolean)).filter(b => b.length);
  return blocks.map((b, i) => {
    const [question, ...opts] = b, n = `Question ${i + 1}`;
    if (opts.length < 2 || opts.length > 6) throw new Error(`${n} needs 2 to 6 options, one on each line.`);
    const right = opts.map((o, k) => o.startsWith("*") ? k : -1).filter(k => k >= 0);
    if (right.length !== 1) throw new Error(`${n}: put * in front of exactly one correct option.`);
    const options = opts.map(o => o.replace(/^\*\s*/, ""));
    if (options.some(o => !o)) throw new Error(`${n} has an empty option.`);
    return { position: i + 1, question: question.slice(0, 1000), options, correct: right[0] };
  });
}

function tsStudentView() {
  if (!S.sp?.section_id) return noProfile();
  const tests = S.data.tsTests || [], mine = S.data.tsMine || [];
  if (!tests.length) return empty("No online tests for your class yet.", "file");
  return tests.map(t => { const a = mine.find(x => x.test_id === t.id), st = tsState(t), done = a?.submitted_at;
    const right = done ? `<span class="ts-score"><b>${a.score}</b> / ${t.total}</span>` : a ? badge("Ended", "bad") : st === "open" ? `<button class="btn btn-primary" data-act="ts-start" data-id="${t.id}">Start test</button>` : badge(st === "soon" ? "Not open yet" : "Closed", st === "soon" ? "warn" : "bad");
    return `<div class="res-link"><div class="res-tx"><b>${esc(t.title)}</b><span class="muted">${esc(tsSubject(t.class_subject_id))} · ${t.total} questions · ${t.duration_min} minutes</span><span class="faint">${done ? "Finished " + tsWhen(a.submitted_at) : st === "soon" ? "Opens " + tsWhen(t.opens_at) : "Closes " + tsWhen(t.closes_at)}</span></div>${right}</div>`; }).join("");
}

function tsStaffView() {
  const list = resStaffAllocs();
  if (!list.length) return empty("No classes are allocated yet. Online tests can be created after subjects are allocated to staff.", "file");
  const d = S.ui.tsDraft || {}, local = ms => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const tests = (S.data.tsTests || []).map(t => { const st = tsState(t);
    return `<div class="res-link"><div class="res-tx"><b>${esc(t.title)}</b><span class="muted">${t.total} questions · ${t.duration_min} minutes</span><span class="faint">${tsWhen(t.opens_at)} to ${tsWhen(t.closes_at)}</span></div>
      <div class="row">${badge(st === "open" ? "Open" : st === "soon" ? "Scheduled" : "Closed", st === "open" ? "ok" : st === "soon" ? "warn" : "plain")}<button class="btn btn-primary" data-act="ts-scores" data-id="${t.id}">Scores</button><button class="btn btn-ghost" data-act="ts-del" data-id="${t.id}">Delete</button></div></div>`; }).join("");
  return `<div class="field" style="max-width:420px"><label for="ts-cs">Class and subject</label><select class="input" id="ts-cs" data-ui="tsCs" data-reload="1">${allocOpts(list).map(([v, l]) => `<option value="${v}" ${v === S.ui.tsCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    ${tests || empty("No online tests for this class yet.", "file")}
    <div class="stack res-form"><h3 style="margin:0">New online test</h3>
      <div class="field"><label for="ts-title">Test name</label><input class="input" id="ts-title" data-ts="title" maxlength="150" value="${esc(d.title || "")}" placeholder="CIA-I online test"></div>
      <div class="field"><label for="ts-min">Time allowed (minutes)</label><input class="input" id="ts-min" data-ts="min" type="number" min="1" max="180" value="${esc(d.min || "30")}"></div>
      <div class="field"><label for="ts-open">Opens</label><input class="input" id="ts-open" data-ts="open" type="datetime-local" value="${esc(d.open || local(Date.now()))}"></div>
      <div class="field"><label for="ts-close">Closes</label><input class="input" id="ts-close" data-ts="close" type="datetime-local" value="${esc(d.close || local(Date.now() + 864e5))}"></div>
      <div class="field"><label for="ts-q">Questions</label><textarea class="input" id="ts-q" data-ts="q" rows="10" placeholder="What is 2 + 2?&#10;3&#10;*4&#10;5&#10;&#10;Capital of Tamil Nadu?&#10;*Chennai&#10;Madurai">${esc(d.q || "")}</textarea></div>
      <p class="muted" style="margin:0;font-size:.82rem">Leave an empty line between questions. Put * in front of the correct option.</p>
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
    const row = await q(sb.from("online_tests").insert({ class_subject_id: S.ui.tsCs, title, duration_min: min, opens_at: o.toISOString(), closes_at: c.toISOString(), total: qs.length }).select().single());
    try { await q(sb.from("online_questions").insert(qs.map(x => ({ ...x, test_id: row.id })))); }
    catch (e) { await sb.from("online_tests").delete().eq("id", row.id); throw e; }
    S.ui.tsDraft = null; toast(`Test created with ${qs.length} question${qs.length > 1 ? "s" : ""}`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["ts-del"] = t => confirmBox("Delete this test?", "Its questions and all student scores will be deleted.", "Delete", async () => { try { await q(sb.from("online_tests").delete().eq("id", t.dataset.id)); toast("Test deleted"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

async function tsScores(id) {
  const t = (S.data.tsTests || []).find(x => x.id === id); if (!t) return;
  try {
    await q(sb.rpc("test_close_overdue", { p_test: id }));
    const [students, tries] = await Promise.all([roster(byId(L.allocations, t.class_subject_id).section_id), q(sb.from("online_attempts").select("student_id,submitted_at,score").eq("test_id", id))]);
    const rows = students.map(s => { const a = (tries || []).find(x => x.student_id === s.id); return { s, a, status: !a ? "Not taken" : a.submitted_at ? "Finished" : "Writing now" }; });
    S.data.tsSheet = { t, rows };
    openModal({ title: esc(t.title), wide: true, body: `<div class="stack"><p class="muted" style="margin:0">${rows.filter(r => r.a?.submitted_at).length} of ${rows.length} students finished.${S.me.role === "admin" ? "" : " Only the admin can let a student take it again."}</p>
      ${table(["Register No.", "Name", ">Score /" + t.total, "Status"], rows.map(r => `<tr><td class="mono">${esc(r.s.reg)}</td><td><b>${esc(r.s.name)}</b></td><td class="r num">${r.a?.submitted_at ? r.a.score : "–"}</td><td>${esc(r.status)}${r.a && S.me.role === "admin" ? ` <button class="btn btn-ghost btn-sm" data-act="ts-retake" data-id="${id}" data-s="${r.s.id}">Allow again</button>` : ""}</td></tr>`), "No active students in this class.")}</div>`,
      foot: `<button class="btn btn-primary" data-act="ts-xlsx">Download Excel</button>` });
  } catch (e) { toast(errMsg(e), "bad"); }
}
ACT["ts-scores"] = t => tsScores(t.dataset.id);
ACT["ts-retake"] = async t => { try { await q(sb.from("online_attempts").delete().eq("test_id", t.dataset.id).eq("student_id", t.dataset.s)); toast("The student can take the test again while it is open"); tsScores(t.dataset.id); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ts-xlsx"] = () => { const x = S.data.tsSheet; if (x) saveXlsx(`online-test-${TODAY}.xlsx`, [["Register No.", "Name", `Score /${x.t.total}`, "Status"], ...x.rows.map(r => [r.s.reg, r.s.name, r.a?.submitted_at ? r.a.score : "", r.status])], "scores"); };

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
    <div class="ts-body">${data.questions.map((x, i) => `<fieldset><legend>${i + 1}. ${esc(x.question)}</legend>${x.options.map((o, k) => `<label><input type="radio" name="${x.id}" value="${k}"><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("")}</div>
    <footer><p class="ts-warn">Do not close or reload this page. Leaving ends your test.</p><p class="ts-msg" aria-live="polite"></p><div class="row"><button type="button" class="btn btn-primary ts-send">Submit test</button></div></footer>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; document.documentElement.style.overscrollBehavior = "none"; /* no pull-to-refresh */
  /* warn before a close or reload, and keep the Back button from leaving */
  const warn = e => { e.preventDefault(); e.returnValue = ""; }, stay = () => history.pushState({ ts: 1 }, "", location.href);
  addEventListener("beforeunload", warn); stay(); addEventListener("popstate", stay);
  const unlock = () => { removeEventListener("beforeunload", warn); removeEventListener("popstate", stay); document.documentElement.style.overscrollBehavior = ""; };
  const clock = el.querySelector(".ts-clock"), msg = el.querySelector(".ts-msg"), send = el.querySelector(".ts-send");
  let sending = false, asked = false, auto = false, finished = false;
  const close = () => { clearInterval(timer); unlock(); el.remove(); document.body.style.overflow = ""; };
  const submit = async () => {
    if (sending || finished) return; sending = true; send.disabled = true; msg.textContent = "Submitting…";
    try {
      await saving;
      let r; try { r = await q(sb.rpc("test_submit", { p_test: test.id, p_answers: saved })); }
      catch (e) { if (!/time is over/i.test(e.message || "")) throw e; r = await q(sb.rpc("test_finish", { p_test: test.id })); }
      finished = true; clearInterval(timer); unlock();
      el.querySelector(".ts-body").innerHTML = `<div class="ts-done"><p>Your score</p><b>${r.score} / ${r.total}</b><p class="muted">Your staff can also see this score.</p></div>`;
      el.querySelector("footer").innerHTML = '<div class="row"><button type="button" class="btn btn-primary ts-ok">Done</button></div>';
      el.querySelector(".ts-ok").onclick = () => { close(); refresh(); };
    } catch (e) { msg.textContent = errMsg(e) + " Your answers are still here."; send.disabled = false; }
    sending = false;
  };
  /* save answers one after another, so an older save can never overwrite a newer one */
  let saving = Promise.resolve(); const keep = () => { saving = saving.then(() => q(sb.rpc("test_save", { p_test: test.id, p_answers: { ...saved } }))).catch(e => console.warn(e)); };
  const tick = () => {
    if (!S.me || S.me.id !== me) return close();
    const s = Math.max(0, Math.round((end - Date.now()) / 1000)); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; clock.classList.toggle("low", s <= 60);
    if (!s && !auto) { auto = true; submit(); }
  };
  const timer = setInterval(tick, 1000); tick();
  el.addEventListener("change", e => { if (e.target.type !== "radio") return; saved[e.target.name] = Number(e.target.value); asked = false; msg.textContent = ""; keep(); });
  send.onclick = () => { const left = data.questions.filter(x => saved[x.id] === undefined).length;
    if (!asked) { asked = true; msg.textContent = `${left ? left + " question(s) not answered. " : ""}Tap Submit again to finish.`; return; }
    submit(); };
}

/* ---------- Internal exam tab: online tests first, written marks second ---------- */
{ const marks = resInternal;
  resInternal = () => { const sub = S.ui.tsSub || "online";
    return `<div class="ts-sub">${[["online", "Online tests"], ["written", "Written exam marks"]].map(([v, l]) => `<button type="button" aria-pressed="${v === sub}" data-act="ui" data-k="tsSub" data-v="${v}">${l}</button>`).join("")}</div>
      ${sub === "written" ? marks() : tsStudent() ? tsStudentView() : tsStaffView()}`; }; }
["student", "faculty", "hod", "admin", "office"].forEach(r => { const l = LOAD[r].results; LOAD[r].results = async () => { await Promise.all([l(), tsLoad()]); }; });
/* office accounts may look at marks, but tests are made by the subject's staff and admin */
{ const v = tsStaffView; tsStaffView = () => S.me.role === "office" ? empty("Online tests are created by the subject staff and admin.", "file") : v(); }
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("online_tests", "online_questions", "online_attempts");
if (S.booted && S.me && S.route === "results") refresh();
