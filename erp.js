/* =====================================================================
   TAGORE CONNECT · ERP layer
   Grouped sidebar, admin dashboard and charts, reports, account settings,
   student and staff profiles, table paging. Uses only existing Supabase
   tables; no schema changes. Loaded after app.js, which it extends.
   ===================================================================== */

/* ---------- Sidebar ---------- */
const ERP_GROUPS = [
  ["Dashboard", "home", ["dashboard"]],
  ["College Settings", "building", ["settings-page"]],
  ["Login Activity", "lock", ["logins"]],
  ["Students", "cap", ["students"]],
  ["Staff", "users", ["staff", "staffleave"]],
  ["Academics", "book", ["departments", "courses", "sections", "subjects", "allocations", "timetables", "holidays", "exams", "library", "lab"]],
  ["Attendance", "check", ["attendance", "attedit", "staffatt", "attreqs"]],
  ["Fees & Finance", "wallet", ["fees"]],
  ["Events & Circulars", "mega", ["circulars", "events"]],
  ["Reports", "chart", ["reports"]],
  ["Notifications", "bell", ["alerts"]],
  ["Settings", "shield", ["account", "passwords", "bulk", "backup"]],
];
const ERP_LABEL = { alerts: "Send Alerts", account: "My Account", attendance: "Student Attendance", attedit: "Edit Attendance", attreqs: "Attendance Requests" };

/* Add the two new pages to every role's menu */
NAV.admin[0][1].push(["reports", "Reports", "chart"]);
["student", "faculty", "hod", "admin", "office", "security"].forEach(r => NAV[r].push(["Account", [["account", "My Account", "user"]]]));

/* Regroup the admin menu. Safe to run repeatedly: other modules add and remove pages at sign-in. */
function regroupAdmin() {
  const by = new Map(navItems("admin").map(x => [x[0], x])), used = new Set();
  const groups = ERP_GROUPS.map(([name, ic, keys]) => {
    const items = keys.map(k => { const it = by.get(k); if (!it) return null; used.add(k); return [k, ERP_LABEL[k] || it[1], it[2]]; }).filter(Boolean);
    return [name, items, ic];
  });
  /* anything not listed above (gate passes, visitors, help desk, future pages) stays reachable */
  const rest = [...by.values()].filter(x => !used.has(x[0]));
  if (rest.length) groups.splice(groups.length - 1, 0, ["Campus Services", rest, "grid"]);
  NAV.admin.length = 0; NAV.admin.push(...groups.filter(g => g[1].length));
}

const CHEV = '<svg class="chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const navLink = (r, label, ic) => `<a href="#${r}" title="${esc(label)}" ${r === S.route ? 'aria-current="page"' : ""}>${icon(ic)}<span>${esc(label)}</span></a>`;
navHtml = function (role) {
  if (role !== "admin") return NAV[role].map(([g, its]) => `<div class="nav-label">${esc(g)}</div>` + its.map(x => navLink(...x)).join("")).join("");
  const open = (S.ui.navOpen ||= {});
  return NAV.admin.map(([name, its, ic]) => {
    if (its.length === 1) return navLink(its[0][0], name, ic || its[0][2]);
    const has = its.some(x => x[0] === S.route), o = open[name] ?? has;
    return `<div class="nav-grp ${o ? "open" : ""}"><button type="button" class="nav-toggle" data-act="nav-g" data-g="${esc(name)}" title="${esc(name)}" aria-expanded="${o}">${icon(ic || its[0][2])}<span>${esc(name)}</span>${CHEV}</button><div class="nav-items"><div class="nav-in">${its.map(x => navLink(...x)).join("")}</div></div></div>`;
  }).join("");
};

/* Collapse / expand */
const sideMini = on => {
  document.documentElement.classList.toggle("side-mini", on);
  try { localStorage.setItem("tc-side", on ? "mini" : "full"); } catch (e) { }
  const b = document.querySelector(".side-toggle"); if (b) b.setAttribute("aria-expanded", String(!on));
};
try { if (localStorage.getItem("tc-side") === "mini") document.documentElement.classList.add("side-mini"); } catch (e) { }
ACT["side-toggle"] = () => sideMini(!document.documentElement.classList.contains("side-mini"));
const erpToggleGroup = ACT["nav-g"];
ACT["nav-g"] = t => {
  if (document.documentElement.classList.contains("side-mini") && matchMedia("(min-width:901px)").matches) { sideMini(false); if (t.closest(".nav-grp").classList.contains("open")) return; }
  erpToggleGroup(t);
};

{ const base = render;
  render = function () {
    if (S.me?.role === "admin") regroupAdmin();
    base.apply(this, arguments);
    const bar = document.querySelector(".topbar"); if (!bar || bar.querySelector(".side-toggle")) return;
    bar.insertAdjacentHTML("afterbegin", `<button class="icon-btn side-toggle" data-act="side-toggle" aria-label="Collapse or expand the menu" aria-expanded="${!document.documentElement.classList.contains("side-mini")}">${icon("list")}</button>`);
    const out = bar.querySelector('[data-act="logout"]');
    if (out) out.insertAdjacentHTML("beforebegin", `<a class="icon-btn" href="#account" aria-label="My account" title="My account">${icon("user")}</a>`);
  };
}

/* ---------- Charts (inline SVG with tooltips) ---------- */
const erpNice = v => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 2.5, 5, 10].map(m => m * p).find(x => x >= v); };
/* points: [{ l: axis label, v: number|null, tip: text }] */
function viz(type, points, { max, unit = "", label = "Chart" } = {}) {
  const W = 560, H = 200, L0 = 46, R = 8, T = 10, B = 26, iw = W - L0 - R, ih = H - T - B;
  const top = max || erpNice(Math.max(0, ...points.map(p => p.v || 0))), step = iw / points.length;
  const x = i => L0 + step * (i + 0.5), y = v => T + ih - (v / top) * ih;
  const short = v => v >= 1e5 ? +(v / 1e5).toFixed(1) + "L" : v >= 1e3 ? +(v / 1e3).toFixed(1) + "k" : +v.toFixed(1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}">`;
  [0, .5, 1].forEach(f => s += `<line class="gl" x1="${L0}" x2="${W - R}" y1="${y(top * f)}" y2="${y(top * f)}"/><text x="${L0 - 8}" y="${y(top * f) + 4}" text-anchor="end">${short(top * f)}${unit}</text>`);
  if (type === "bar") points.forEach((p, i) => { if (p.v) { const bw = Math.min(34, step * .56); s += `<rect class="br" x="${x(i) - bw / 2}" y="${y(p.v)}" width="${bw}" height="${T + ih - y(p.v)}" rx="4"/>`; } });
  else {
    /* days with no record leave a gap instead of being drawn as zero */
    let run = [];
    const flush = () => { if (run.length > 1) s += `<polygon class="ar" points="${run[0][0]},${T + ih} ${run.map(a => a.join()).join(" ")} ${run[run.length - 1][0]},${T + ih}"/><polyline class="ln" points="${run.map(a => a.join()).join(" ")}"/>`; run.forEach(a => s += `<circle class="dot" cx="${a[0]}" cy="${a[1]}" r="3.5"/>`); run = []; };
    points.forEach((p, i) => p.v == null ? flush() : run.push([x(i), y(p.v)])); flush();
  }
  const every = Math.ceil(points.length / 8);
  points.forEach((p, i) => {
    if ((points.length - 1 - i) % every === 0) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>`;
    s += `<rect class="hit" x="${L0 + step * i}" y="${T}" width="${step}" height="${ih}" tabindex="0" data-tip="${esc(p.tip)}" aria-label="${esc(p.tip)}" data-y="${p.v == null ? T + ih : y(p.v)}"/>`;
  });
  return `<div class="viz">${s}</svg><div class="viz-tip" hidden></div></div>`;
}
const tipShow = e => {
  const h = e.target.closest?.(".viz .hit"); if (!h) return;
  const box = h.closest(".viz"), tip = box.querySelector(".viz-tip"), r = h.getBoundingClientRect(), b = box.getBoundingClientRect(), svg = box.querySelector("svg").getBoundingClientRect();
  tip.textContent = h.dataset.tip; tip.hidden = false;
  const half = tip.offsetWidth / 2;
  tip.style.left = Math.max(half, Math.min(b.width - half, r.left - b.left + r.width / 2)) + "px";
  tip.style.top = (Number(h.dataset.y) * svg.height / 200 - 8) + "px";
};
const tipHide = e => { const h = e.target.closest?.(".viz .hit"); if (h) h.closest(".viz").querySelector(".viz-tip").hidden = true; };
document.addEventListener("pointerover", tipShow); document.addEventListener("focusin", tipShow);
document.addEventListener("pointerout", tipHide); document.addEventListener("focusout", tipHide);

/* ---------- Dashboard data ---------- */
const erpDays = n => { const out = []; const d = new Date(NOW); for (let i = 0; out.length < n && i < n * 3; i++) { if (isWorking(d)) out.unshift(iso(d)); d.setDate(d.getDate() - 1); } return out; };
const erpMonths = n => Array.from({ length: n }, (_, i) => { const d = new Date(NOW.getFullYear(), NOW.getMonth() - (n - 1 - i), 1); return { key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, l: d.toLocaleDateString("en-IN", { month: "short" }) }; });
const dayLbl = d => String(Number(d.slice(8)));
async function erpCount(date, statuses) {
  let r = sb.from("attendance").select("student_id", { count: "exact", head: true }).eq("date", date);
  if (statuses) r = r.in("status", statuses);
  const { count, error } = await r; if (error) throw error; return count || 0;
}
/* Each block loads on its own: if one query fails, only its tile says "Unavailable" */
const erpSafe = async p => { try { return await p; } catch (e) { console.warn(e); return null; } };
async function erpLoadAnalytics() {
  const days = erpDays(12);
  const [stu, staffAtt, fees, students] = await Promise.all([
    erpSafe(Promise.all(days.map(async d => { const [all, present] = await Promise.all([erpCount(d), erpCount(d, ["present", "on_duty"])]); return { d, all, present }; }))),
    erpSafe(fetchAll(() => sb.from("staff_attendance").select("person_id,on_date,in_time,status").gte("on_date", days[0]).lte("on_date", TODAY))),
    erpSafe(fetchAll(() => sb.from("fee_records").select("amount,status,paid_on,verify_status"))),
    erpSafe(fetchAll(() => sb.from("student_profiles").select("section_id,status"))),
  ]);
  S.data.erp = { days, stu, staffAtt, fees, students };
}
const noData = (what, ic = "chart") => empty(what, ic);
function erpStaffDay(rows, d) { const rs = rows.filter(r => r.on_date === d); return { n: rs.length, present: rs.filter(r => ["present", "half", "od"].includes(r.status)).length, absent: rs.filter(r => r.status === "absent").length, late: rs.filter(isLate).length, leave: rs.filter(r => ["cl", "pl", "leave"].includes(r.status)).length }; }

function erpCharts() {
  const E = S.data.erp || {};
  const unavailable = noData("This data could not be loaded. Use Refresh to try again.", "alert");
  const stu = !E.stu ? unavailable : !E.stu.some(x => x.all) ? noData("No student attendance marked in the last 12 working days.", "check")
    : viz("line", E.stu.map(x => { const p = x.all ? pct(x.present, x.all) : null; return { l: dayLbl(x.d), v: p, tip: `${fmtShort(x.d)}: ${p == null ? "not marked" : p + "% present (" + x.present + " of " + x.all + " periods)"}` }; }), { max: 100, unit: "%", label: "Student attendance by day" });
  let staff = unavailable;
  if (E.staffAtt) staff = !E.staffAtt.length ? noData("No biometric attendance uploaded for this period.", "clock")
    : viz("line", E.days.map(d => { const c = erpStaffDay(E.staffAtt, d), p = c.n ? pct(c.present, c.n) : null; return { l: dayLbl(d), v: p, tip: `${fmtShort(d)}: ${p == null ? "no data" : p + "% present (" + c.present + " of " + c.n + " staff)"}` }; }), { max: 100, unit: "%", label: "Staff attendance by day" });
  let fee = unavailable;
  if (E.fees) {
    const months = erpMonths(6), sum = k => E.fees.filter(f => f.status === "paid" && (f.paid_on || "").startsWith(k)).reduce((a, f) => a + Number(f.amount), 0);
    const pts = months.map(m => ({ l: m.l, v: sum(m.key), tip: `${m.l}: ${inr(sum(m.key))} collected` }));
    fee = pts.some(p => p.v) ? viz("bar", pts, { label: "Fee collection by month" }) : noData("No fee payments recorded in the last 6 months.", "wallet");
  }
  let dept = unavailable;
  if (E.students) {
    const n = {}; E.students.filter(s => (s.status || "Active") === "Active").forEach(s => { const d = byId(L.departments, deptOfSection(s.section_id)); const k = d ? d.code : "No class"; n[k] = (n[k] || 0) + 1; });
    const rows = Object.entries(n).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...rows.map(r => r[1]));
    dept = rows.length ? `<div class="hbars">${rows.map(([k, v]) => `<div class="hbar" title="${esc(k)}: ${v} students"><span>${esc(k)}</span><div class="bar"><i style="width:${v * 100 / mx}%"></i></div><b>${v}</b></div>`).join("")}</div>` : noData("Add students to see strength by department.", "cap");
  }
  return `<div class="grid g2">
    ${card("Student attendance trend", stu, `<span class="muted">Last 12 working days</span>`)}
    ${card("Staff attendance trend", staff, `<span class="muted">Last 12 working days</span>`)}
    ${card("Monthly fee collection", fee, `<span class="muted">Last 6 months</span>`)}
    ${card("Student strength by department", dept, `<span class="muted">Active students</span>`)}
  </div>`;
}

/* ---------- Admin dashboard ---------- */
const kpi = (label, value, sub, ic, href, tn = "") => `<a class="card kpi ${tn}" href="${href}"><span class="kpi-top">${esc(label)}${icon(ic)}</span><b>${value}</b><small>${sub}</small></a>`;

LOAD.admin.dashboard = async () => {
  S.ui.logDate = TODAY;
  await Promise.all([need(["counts"]), erpLoadAnalytics(), ...["notices", "events", "logins", "report", "staffLeaves", "reqPending"].map(k => erpSafe(need([k]))),
    erpSafe(q(sb.from("password_resets").select("id,code,created_at,expires_at,attempts,people(full_name,role,email)").is("used_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }))).then(r => { S.data.resets = r; })]);
};

function resetCard() {
  const rs = S.data.resets;
  return `<section class="card stack" id="rs-card"><div class="row between"><div class="row"><h3>Password reset requests</h3>${rs?.length ? `<span class="badge bad">${rs.length} waiting</span>` : ""}</div><button class="btn btn-ghost btn-sm" data-act="rs-refresh">Refresh</button></div>
    ${rs?.length ? rs.map(x => { const left = Math.max(1, Math.round((new Date(x.expires_at) - Date.now()) / 60000)), c = String(x.code), p = one(x.people) || {};
      return `<div class="rs-row"><div class="rs-who"><b>${esc(p.full_name || "Unknown")}</b><span class="muted">${esc(p.role || "")} · ${esc(p.email || "")}</span></div><div class="rs-code" aria-label="Reset code">${esc(c.slice(0, 4))} ${esc(c.slice(4))}</div><div class="rs-act"><span class="muted">${left} min left</span><button class="btn btn-ghost btn-sm" data-act="rs-done" data-id="${esc(x.id)}">Done</button></div></div>`; }).join("")
      : `<p class="muted">${rs ? "No pending requests." : "Could not load requests."}</p>`}
    <p class="muted" style="font-size:.76rem">Give a code only to the person it belongs to, after checking their ID card. Codes expire in 15 minutes and work once.</p></section>`;
}

VIEWS.admin.dashboard = () => {
  const c = S.data.counts || {}, E = S.data.erp || {}, R = S.data.report || {}, logins = S.data.logins, staffN = (c.faculty || 0) + (c.hod || 0);
  const today = E.staffAtt ? erpStaffDay(E.staffAtt, TODAY) : null, bio = today && today.n;
  const stuToday = E.stu?.find(x => x.d === TODAY);
  const fees = E.fees, month = TODAY.slice(0, 7);
  const sumF = f => (fees || []).filter(f).reduce((a, x) => a + Number(x.amount), 0);
  const paidAll = sumF(f => f.status === "paid"), paidMonth = sumF(f => f.status === "paid" && (f.paid_on || "").startsWith(month));
  const dueRows = (fees || []).filter(f => f.status === "due"), toVerify = (fees || []).filter(f => ["pending", "mismatch"].includes(f.verify_status)).length;
  const hr = new Date().getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const q1 = (act, ic, label, primary) => `<button class="btn ${primary ? "btn-primary" : "btn-ghost"}" data-act="quick" data-q="${act}">${icon(ic, "sm")} ${label}</button>`;
  const leaveWaiting = (S.data.staffLeaves || []).filter(l => l.status === "pending_principal").length;
  const attn = [
    ["Password reset requests", S.data.resets?.length, "#dashboard", "rs"], ["Staff absent today", bio ? today.absent : null, "#staffatt"],
    ["Fee payments to verify", fees ? toVerify : null, "#fees"], ["Student leave waiting", R.lv, "#attendance"],
    ["Staff leave waiting", S.data.staffLeaves ? leaveWaiting : null, "#staffleave"], ["Attendance change requests", S.data.reqPending?.length, "#attreqs"], ["Help desk open", R.hd, "#helpdesk"],
  ];
  const steps = [["departments", "Add departments", L.departments.length], ["courses", "Add courses", L.courses.length], ["sections", "Add classes", L.sections.length], ["subjects", "Add subjects", L.subjects.length], ["staff", "Add HODs and faculty", staffN], ["students", "Add students", c.student], ["allocations", "Allocate subjects to faculty", L.allocations.length], ["timetables", "Build the timetable", c.tt]];
  const todo = steps.filter(s => !s[2]);
  const notices = (S.data.notices || []).slice(0, 4);

  const todayDO = dayOrderFor(NOW);
  return `<div class="dh-head"><div><h1>${greet}, ${esc(firstName(S.me.full_name))}</h1>
      <div class="dh-meta"><span>${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span><span class="dh-pill">Academic year ${esc(S.settings.academic_year.replace("-", "–"))}</span><span class="dh-pill ${todayDO ? "" : "off"}">${todayDO ? "Day Order " + ROMAN[todayDO] : "No classes today"}</span></div></div>
  </div>
  <div class="dh-toolbar" role="group" aria-label="Quick actions">${q1("student", "plus", "Add Student", true)}${q1("staff", "plus", "Add Staff")}${q1("attendance", "check", "Mark Attendance")}${q1("circular", "send", "Send Circular")}${q1("fees", "wallet", "Collect Fees")}${q1("reports", "chart", "Generate Reports")}</div>
  <div class="dh-kpis">
    ${kpi("Total students", c.student ?? "–", `${L.departments.length} departments · ${L.sections.length} classes`, "cap", "#students")}
    ${kpi("Total staff", staffN, `${c.faculty || 0} faculty · ${c.hod || 0} HODs`, "users", "#staff")}
    ${kpi("Staff present today", bio ? today.present : "–", bio ? `${today.late} late · ${today.leave} on leave` : today ? "No biometric data today" : "Unavailable", "check", "#staffatt", "ok")}
    ${kpi("Staff absent today", bio ? today.absent : "–", bio ? `${Math.max(0, staffN - today.n)} without a record` : today ? "No biometric data today" : "Unavailable", "xc", "#staffatt", bio && today.absent ? "bad" : "")}
    ${kpi("Student attendance", stuToday?.all ? pct(stuToday.present, stuToday.all) + "%" : "–", !E.stu ? "Unavailable" : stuToday?.all ? "Today, all classes" : "Not marked today", "chart", "#attendance")}
    ${kpi("Fee collection", fees ? inr(paidMonth) : "–", fees ? `This month · ${inr(paidAll)} in total` : "Unavailable", "wallet", "#fees", "ok")}
    ${kpi("Pending fee records", fees ? dueRows.length : "–", fees ? `${inr(dueRows.reduce((a, x) => a + Number(x.amount), 0))} outstanding` : "Unavailable", "receipt", "#fees", dueRows.length ? "warn" : "")}
    ${kpi("Password reset requests", S.data.resets ? S.data.resets.length : "–", S.data.resets ? "Codes waiting to be given" : "Unavailable", "shield", "#dashboard", S.data.resets?.length ? "bad" : "")}
  </div>
  ${erpCharts()}
  <div class="grid g3">
    ${card("Needs attention", `<div class="att-list">${attn.map(([l, v, h, k]) => `<a class="att-item" href="${h}" ${k ? 'data-act="rs-jump"' : ""}><span>${l}</span>${v == null ? `<span class="badge plain">No data</span>` : badge(String(v), v ? "warn" : "ok")}</a>`).join("")}</div>`)}
    ${card("Recent login activity", logins?.length ? logins.slice(0, 6).map(loginRow).join("") : noData(logins ? "No one has signed in yet today." : "Could not load sign-ins.", "lock"), `<a href="#logins">See all</a>`)}
    ${card("Recent announcements", notices.length ? `<div class="att-list">${notices.map(n => `<a class="att-item" href="#circulars"><span>${esc(n.title)}</span><span class="muted">${ago(n.published_at)}</span></a>`).join("")}</div>` : noData("No circulars published yet.", "mega"), `<a href="#circulars">See all</a>`)}
  </div>
  ${doStrip()}
  ${feedTop()}
  ${resetCard()}
  ${todo.length ? card(`Finish setting up · ${steps.length - todo.length} of ${steps.length} done`, `<div class="att-list">${todo.map(([r, l]) => `<a class="att-item" href="#${r}"><span>${l}</span>${icon("right", "sm")}</a>`).join("")}</div>`) : ""}
  ${quickLinks()}`;
};
ACT["rs-jump"] = () => document.getElementById("rs-card")?.scrollIntoView({ behavior: "smooth" });

/* Quick actions: open the real page, then the same form its own button opens */
ACT.quick = async t => {
  const map = { student: ["students", "stu-edit"], staff: ["staff", "staff-edit"], attendance: ["attedit"], circular: ["circulars"], fees: ["fees"], reports: ["reports"] };
  const [route, action] = map[t.dataset.q];
  if (location.hash !== "#" + route) history.pushState(null, "", "#" + route);
  await go(route);
  if (S.route !== route) return;
  if (action) ACT[action]({ dataset: {} });
  else if (t.dataset.q === "circular") { const f = document.querySelector("#content form[data-form='circular'] input:not([type=hidden])"); f?.scrollIntoView({ block: "center" }); f?.focus(); }
};

/* ---------- Reports ---------- */
LOAD.admin.reports = erpLoadAnalytics;
VIEWS.admin.reports = () => {
  const items = [
    ["#attendance", "check", "Student attendance", "Daily, weekly, monthly and overall sheets by class, plus CSV overview."],
    ["#staffatt", "clock", "Staff attendance", "Day, week and month reports from the biometric data."],
    ["#fees", "wallet", "Fees and collections", "Export fee records to Excel; view receipts and payment history."],
    ["#logins", "lock", "Login activity", "Who signed in, when and on which device."],
    ["#passwords", "shield", "Login sheets", "Department-wise sign-in sheets for students, staff and HODs."],
    ["#backup", "download", "Data backup", "Download a full copy of the college data."],
  ];
  return `${pageHead("Reports and analytics", "Trends from your live records, and every downloadable report.")}
  <div class="rep-links">${items.map(([h, ic, t, d]) => `<a class="card rep-link" href="${h}">${icon(ic)}<span><h3>${t}</h3><p>${d}</p></span></a>`).join("")}</div>
  ${erpCharts()}`;
};

/* ---------- My account (every role) ---------- */
function accountView() {
  const m = S.me, fp = byId(L.fprofiles, m.id) || {};
  const rows = [["Name", m.full_name], ["Email", m.email], ["Mobile", m.phone], ["Role", ROLE_LABEL[m.role] || m.role], ["Department", m.department_id ? deptName(m.department_id) : ""], ...(m.role === "student" ? [["Register number", S.sp?.register_no]] : [["Employee ID", fp.employee_id], ["Designation", fp.designation]])];
  return `${pageHead("My account", "Your college record and sign-in password.")}
  <div class="grid g2">
    ${card("Profile", `<dl class="dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || "–")}</dd></div>`).join("")}</dl><p class="muted" style="margin-top:14px;font-size:.8rem">To correct any of these details, contact the college office.</p>`)}
    ${card("Change password", `<form id="acc-form" data-form="account-pw" novalidate class="stack">
      ${fld({ n: "password", l: "New password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"', hint: "At least 8 characters." })}
      ${fld({ n: "password2", l: "Confirm new password", type: "password", req: true, attrs: 'autocomplete="new-password"' })}
      <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" type="submit" data-busy="Saving…">Update password</button></div></form>`)}
  </div>`;
}
["student", "faculty", "hod", "admin", "office", "security"].forEach(r => { VIEWS[r].account = accountView; });
FORM["account-pw"] = async (v, btn, form) => {
  if (!samePw(v, form)) return;
  const done = await busyBtn(btn);
  try { const { error } = await sb.auth.updateUser({ password: v.password }); if (error) throw error; } finally { done(); }
  form.reset(); toast("Password updated");
};

/* ---------- Student and staff profiles ---------- */
const dlist = rows => `<dl class="dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || "–")}</dd></div>`).join("")}</dl>`;
const profHead = (name, sub, status) => `<div class="prof-head"><span class="avatar xl">${esc(String(name || "?").replace(/^(Dr|Mr|Mrs|Ms|Prof)\.?\s*/i, "").charAt(0))}</span><div><h3>${esc(name)}</h3><p class="muted">${esc(sub)}</p>${status}</div></div>`;
ACT["stu-view"] = async t => {
  const id = t.dataset.id, s = (S.data.students || []).find(x => x.person_id === id); if (!s) return;
  const p = one(s.person) || {};
  openModal({ title: "Student profile", wide: true, body: `<div class="skel" style="height:180px"></div>` });
  const marker = document.querySelector("#modal-root .modal");
  const [att, fees] = await Promise.all([
    erpSafe(q(sb.from("attendance_summary").select("*").eq("student_id", id))),
    erpSafe(q(sb.from("fee_records").select("*").eq("student_id", id).order("due_date", { ascending: false }))),
  ]);
  if (!marker?.isConnected) return; /* closed while loading */
  const A = (att || []).reduce((a, x) => a + Number(x.attended || 0), 0), T = (att || []).reduce((a, x) => a + Number(x.conducted || 0), 0);
  const due = (fees || []).filter(f => f.status === "due").reduce((a, f) => a + Number(f.amount), 0);
  marker.querySelector(".modal-b").innerHTML = `${profHead(p.full_name, `${s.register_no}${s.roll_no ? " · Roll " + s.roll_no : ""}`, sbadge(s.status || "Active"))}
    ${dlist([["Class", sectionLabel(s.section_id)], ["Department", deptOfSection(s.section_id) ? deptName(deptOfSection(s.section_id)) : ""], ["Semester", s.semester], ["Batch", s.batch], ["Email", p.email], ["Mobile", p.phone], ["Parent / guardian", s.parent_name], ["Parent mobile", s.parent_phone], ["Date of birth", s.dob ? fmtDate(s.dob) : ""], ["Address", s.address]])}
    <h4>Attendance history</h4>${!att ? empty("Could not load attendance.", "alert") : !T ? empty("No attendance marked yet.", "check") : `<p><b>${pct(A, T)}%</b> · ${A} of ${T} periods attended</p>${table(["Subject", ">Attended", ">Conducted", ">%"], att.map(x => `<tr><td>${esc(subjectOf(byId(L.allocations, x.class_subject_id))?.name || "Subject")}</td><td class="r">${x.attended}</td><td class="r">${x.conducted}</td><td class="r">${pct(Number(x.attended), Number(x.conducted))}</td></tr>`))}`}
    <h4>Fee status</h4>${!fees ? empty("Could not load fee records, or you do not have access to them.", "alert") : !fees.length ? empty("No fee records.", "wallet") : `<p>${due ? `<b>${inr(due)}</b> pending` : "No pending dues"}</p>${table(["Particulars", ">Amount", "Due", "Status", "Receipt"], fees.map(f => `<tr><td>${esc(f.fee_head)}</td><td class="r">${inr(f.amount)}</td><td>${f.due_date ? fmtShort(f.due_date) : "–"}</td><td>${sbadge(stLabel(f.status))}</td><td>${esc(f.receipt_no || "–")}</td></tr>`))}`}`;
};
ACT["staff-view"] = async t => {
  const p = byId(L.staff, t.dataset.id); if (!p) return;
  const fp = byId(L.fprofiles, p.id) || {};
  openModal({ title: "Staff profile", wide: true, body: `<div class="skel" style="height:180px"></div>` });
  const marker = document.querySelector("#modal-root .modal");
  const [att, leaves] = await Promise.all([
    erpSafe(q(sb.from("staff_attendance").select("on_date,in_time,out_time,status").eq("person_id", p.id).gte("on_date", addDays(TODAY, -30)).order("on_date", { ascending: false }))),
    erpSafe(q(sb.from("staff_leaves").select("*").eq("person_id", p.id).order("from_date", { ascending: false }).limit(20))),
  ]);
  if (!marker?.isConnected) return;
  marker.querySelector(".modal-b").innerHTML = `${profHead(p.full_name, fp.designation || ROLE_LABEL[p.role] || p.role, badge(p.is_active ? "Active" : "Disabled", p.is_active ? "ok" : "bad"))}
    ${dlist([["Employee ID", fp.employee_id], ["Role", ROLE_LABEL[p.role] || p.role], ["Department", p.department_id ? deptName(p.department_id) : ""], ["Designation", fp.designation], ["Qualification", fp.qualification], ["Email", p.email], ["Mobile", p.phone]])}
    <h4>Attendance, last 30 days</h4>${!att ? empty("Could not load attendance.", "alert") : !att.length ? empty("No biometric records in the last 30 days.", "clock") : table(["Date", "In", "Out", "Status"], att.map(a => `<tr><td>${fmtShort(a.on_date)}</td><td>${esc(a.in_time || "–")}</td><td>${esc(a.out_time || "–")}</td><td>${badge(String(a.status).toUpperCase(), a.status === "absent" ? "bad" : a.status === "present" ? "ok" : "warn")}</td></tr>`))}
    <h4>Leave</h4>${!leaves ? empty("Could not load leave records.", "alert") : !leaves.length ? empty("No leave requests.", "file") : table(["Type", "From", "To", "Status"], leaves.map(l => `<tr><td>${esc(l.leave_type)}</td><td>${fmtShort(l.from_date)}</td><td>${fmtShort(l.to_date)}</td><td>${esc(String(l.status).replace(/_/g, " "))}</td></tr>`))}`;
};

/* ---------- Table paging (all long lists) ---------- */
const PG_SIZE = 25;
function erpPaginate() {
  document.querySelectorAll("#content .tbl-wrap, #modal-root .tbl-wrap").forEach((wrap, idx) => {
    const t = wrap.firstElementChild;
    /* entry grids keep every row on screen so nothing typed is hidden */
    if (!t || t.dataset.paged || t.classList.contains("tt-grid") || t.querySelector("tbody input:not([type=checkbox]), tbody select, tbody textarea")) return;
    t.dataset.paged = "1";
    const rows = [...(t.tBodies[0]?.rows || [])]; if (rows.length <= PG_SIZE) return;
    const key = `${S.route}:${idx}`, store = (S.ui.pg ||= {}), prev = store[key];
    let page = prev && prev.n === rows.length ? prev.p : 0; /* a new search or filter starts at page 1 */
    const bar = document.createElement("nav"); bar.className = "pager"; bar.setAttribute("aria-label", "Table pages");
    const draw = () => {
      const pages = Math.ceil(rows.length / PG_SIZE); page = Math.max(0, Math.min(page, pages - 1)); store[key] = { p: page, n: rows.length };
      rows.forEach((r, i) => r.classList.toggle("pg-off", i < page * PG_SIZE || i >= (page + 1) * PG_SIZE));
      bar.innerHTML = `<span>Showing ${page * PG_SIZE + 1}–${Math.min(rows.length, (page + 1) * PG_SIZE)} of ${rows.length}</span><span class="row"><button type="button" class="btn btn-ghost btn-sm" data-pg="-1" ${page ? "" : "disabled"}>Previous</button><span>Page ${page + 1} of ${pages}</span><button type="button" class="btn btn-ghost btn-sm" data-pg="1" ${page < pages - 1 ? "" : "disabled"}>Next</button></span>`;
    };
    bar.addEventListener("click", e => { const b = e.target.closest("[data-pg]"); if (!b) return; page += Number(b.dataset.pg); draw(); });
    draw(); wrap.after(bar);
  });
}
{ let queued = false; new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; erpPaginate(); }); } }).observe(document.body, { childList: true, subtree: true }); }

boot();
