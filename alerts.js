/* ================= Notifications by type =================
   Built from what the signed-in person can already see. Admins keep their own Notifications page. */
(() => {
  const TYPES = { important: ["Important", "alert", "#C0392B"], circular: ["Circulars", "mega", "#1D5FD1"], exam: ["Exams", "file", "#7B3FC4"],
    attendance: ["Attendance", "check", "#C0392B"], fees: ["Fees", "wallet", "#A86A00"], leave: ["Leave", "send", "#1E8E5A"], assignment: ["Assignments", "list", "#0E7C86"],
    event: ["Events", "star", "#C2337A"], opportunity: ["Scholarships & Jobs", "buoy", "#8A6D00"], achievement: ["Achievements", "star", "#C75B12"] };
  const ROLES = ["student", "faculty", "hod", "office", "security"];
  const days = n => { const d = new Date(NOW); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
  const day = ts => (ts ? istDay(ts) : TODAY);

  async function build() {
    const me = S.me, out = [], student = me.role === "student";
    const add = (type, id, title, sub, at, href, urgent) => out.push({ type, id, title, sub, at: at || TODAY, href, urgent });
    /* one source failing must not hide the others */
    const from = async fn => { try { await fn(); } catch (e) { console.warn("notifications", e); } };
    await Promise.all([
      from(async () => (await FETCH.notices() || []).filter(n => noteForMe(n) && !(student && n.audience === "Staff")).slice(0, 30).forEach(n =>
        add(n.category === "important" ? "important" : n.category === "exam" ? "exam" : n.category === "event" ? "event" : "circular", n.id, n.title, n.issued_by || "Circular", day(n.published_at), "#notices"))),
      from(async () => (await FETCH.events() || []).filter(e => e.event_date >= TODAY && e.event_date <= days(30)).forEach(e =>
        add("event", "ev-" + e.id, e.title || "Event", "On " + fmtDate(e.event_date), day(e.created_at), "#events"))),
      from(async () => (await q(sb.from("opportunities").select("*").order("created_at", { ascending: false }).limit(20)) || []).filter(o => !o.last_date || o.last_date >= TODAY).forEach(o =>
        add("opportunity", "op-" + o.id, o.title, o.kind + (o.last_date ? " · apply by " + fmtDate(o.last_date) : ""), day(o.created_at), "#opportunities"))),
      from(async () => {
        const rows = await q(sb.from("achievements").select("id,title,status,person_id,student_name,created_at").order("created_at", { ascending: false }).limit(50)) || [];
        if (student) rows.filter(a => a.person_id === me.id && a.status !== "pending").forEach(a => add("achievement", `ac-${a.id}-${a.status}`, a.title, a.status === "approved" ? "Your achievement was approved" : "Your achievement was not approved", day(a.created_at), "#achievements"));
        else if (["faculty", "hod"].includes(me.role)) rows.filter(a => a.status === "pending").forEach(a => add("achievement", "ac-" + a.id, a.title, `${a.student_name} · waiting for your approval`, day(a.created_at), "#achievements", true));
      }),
      from(async () => {
        if (!["student", "faculty", "hod"].includes(me.role)) return;
        const rows = await FETCH.leaves() || [];
        if (student) rows.filter(l => l.student_id === me.id && !/pending|withdrawn/i.test(l.status)).slice(0, 5).forEach(l => add("leave", `lv-${l.id}-${l.status}`, `Leave ${String(l.status).replace(/_/g, " ")}`, "From " + fmtDate(l.from_date), day(l.created_at), "#leave"));
        else { const n = rows.filter(l => /^pending/i.test(l.status)).length; if (n) add("leave", `lv-wait-${TODAY}-${n}`, `${n} leave request${n > 1 ? "s" : ""} waiting`, "Open approvals to review", TODAY, "#approvals", true); }
      }),
      student && from(async () => (await FETCH.fees() || []).filter(f => f.status === "due" && f.student_id === me.id).forEach(f =>
        add("fees", "fee-" + f.id, `${f.fee_head}: ${inr(f.amount)} due`, f.due_date ? "Pay by " + fmtDate(f.due_date) : "Fee pending", day(f.created_at), "#fees", true))),
      student && from(async () => { await need(["myAtt"]); const a = attStats();
        a.low.forEach(r => add("attendance", `att-${r.cs.id}-${TODAY.slice(0, 7)}`, `Low attendance: ${r.sub?.name || "a subject"}`, `${r.p}% · attend the next ${r.need} classes`, TODAY, "#attendance", true)); }),
      student && S.sp?.section_id && from(async () => {
        const [exams, tests, tries] = await Promise.all([FETCH.exams(), q(sb.from("online_tests").select("id,title,class_subject_id,opens_at,closes_at,published_at")), q(sb.from("online_attempts").select("test_id").eq("student_id", me.id))]);
        const course = courseOf(mySection())?.id;
        (exams || []).filter(e => e.exam_date >= TODAY && e.exam_date <= days(21) && byId(L.subjects, e.subject_id)?.course_id === course).forEach(e =>
          add("exam", "ex-" + e.id, `${e.exam_type} exam: ${byId(L.subjects, e.subject_id)?.name || ""}`, "On " + fmtDate(e.exam_date), TODAY, "#academics"));
        (tests || []).filter(t => byId(L.allocations, t.class_subject_id)?.section_id === S.sp.section_id && tsState(t) === "open" && !(tries || []).some(a => a.test_id === t.id)).forEach(t =>
          add("exam", "ot-" + t.id, "Online exam open: " + t.title, "Closes " + tsWhen(t.closes_at), day(t.opens_at), "#onlineexams", true));
      }),
      student && from(async () => {
        const [list, subs] = await Promise.all([FETCH.assignments(), FETCH.submissions()]), done = new Set((subs || []).filter(x => x.student_id === me.id).map(x => x.assignment_id));
        (list || []).filter(a => !done.has(a.id) && a.due_date >= TODAY).forEach(a => add("assignment", "as-" + a.id, a.title, "Due " + fmtDate(a.due_date), day(a.created_at), "#academics"));
      }),
    ].filter(Boolean));
    return out.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || String(b.at).localeCompare(String(a.at)));
  }

  let owner = "", when = 0, busy = null;
  const key = () => S.me.id + S.me.role;
  function load(force) {
    const k = key();
    if (busy && owner === k) return busy;
    if (!force && owner === k && Date.now() - when < 300000) return Promise.resolve();
    if (owner !== k) S.data.alerts = null;
    owner = k;
    return (busy = build().then(list => { if (owner === k && S.me && key() === k) { S.data.alerts = list; when = Date.now(); paint(); } }).finally(() => { busy = null; }));
  }
  const unread = () => { if (!S.me || owner !== key()) return 0; const r = readSet(); return (S.data.alerts || []).filter(a => !r.has(a.id)).length; };
  const dot = () => { const n = unread(); return n ? `<span class="dot">${n > 99 ? "99+" : n}</span>` : ""; };
  function paint() { document.querySelectorAll('.topbar a[href="#alerts"]').forEach(a => { a.querySelector(".dot")?.remove(); a.insertAdjacentHTML("beforeend", dot()); }); }

  function view() {
    const all = S.data.alerts || [], read = readSet(), have = Object.keys(TYPES).filter(t => all.some(a => a.type === t)), cur = have.includes(S.ui.alType) ? S.ui.alType : "all";
    const list = all.filter(a => cur === "all" || a.type === cur), n = unread();
    return `${pageHead("Notifications", n ? `${n} new` : "You are all caught up.", n ? `<button class="btn btn-ghost btn-sm" data-act="al-all">Mark all as read</button>` : "")}
      <div class="ts-sub">${["all", ...have].map(t => `<button type="button" aria-pressed="${t === cur}" data-act="ui" data-k="alType" data-v="${t}">${t === "all" ? "All" : TYPES[t][0]} (${t === "all" ? all.length : all.filter(a => a.type === t).length})</button>`).join("")}</div>
      <section class="card stack al-list">${list.map(a => { const [label, ic, color] = TYPES[a.type];
        return `<a class="al-item ${read.has(a.id) ? "" : "new"}" style="--al:${color}" href="${a.href}" data-al="${esc(a.id)}"><span class="al-ic">${icon(ic)}</span><span class="al-tx"><small>${label}${a.urgent ? " · Action needed" : ""}</small><b>${esc(a.title)}</b><span>${esc(a.sub)}</span></span></a>`; }).join("") || empty("No notifications yet.", "bell")}</section>`;
  }
  ACT["al-all"] = () => { markRead((S.data.alerts || []).map(a => a.id)); rerender(); paint(); };
  document.addEventListener("click", e => { const a = e.target.closest?.("[data-al]"); if (a) markRead([a.dataset.al]); });

  ROLES.forEach(r => {
    if (!VIEWS[r]) return;
    LOAD[r] ||= {}; LOAD[r].alerts = () => load(true); VIEWS[r].alerts = view;
    const g = NAV[r]?.[0]; if (g && !g[1].some(x => x[0] === "alerts")) g[1].push(["alerts", "Notifications", "bell"]);
  });
  { const _on = officeNav; officeNav = () => { _on(); const g = NAV.office?.[0]; if (g && !g[1].some(x => x[0] === "alerts")) g[1].push(["alerts", "Notifications", "bell"]); }; }
  const head = topHeader;
  topHeader = role => { const html = head(role); if (!ROLES.includes(role)) return html;
    const bell = `<a class="icon-btn" href="#alerts" aria-label="Notifications" title="Notifications">${icon("bell")}${dot()}</a>`;
    return html.includes('href="#notices"') ? html.replace(/<a class="icon-btn" href="#notices"[\s\S]*?<\/a>/, bell) : html.replace('<a class="icon-btn prof"', bell + '<a class="icon-btn prof"'); };
  const r0 = render; render = function (...a) { const out = r0.apply(this, a); if (S.me && S.settings && ROLES.includes(S.me.role) && (owner !== key() || Date.now() - when > 300000)) load().catch(e => console.warn(e)); return out; };
  if (S.booted && S.me) { if (S.me.role === "office") officeNav(); rerender(); }
})();
