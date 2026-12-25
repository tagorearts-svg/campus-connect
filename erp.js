/* =====================================================================
   TAGORE CONNECT · ERP layer
   Grouped sidebar, admin dashboard and charts, reports, account settings,
   student and staff profiles, table paging. Uses only existing Supabase
   tables; no schema changes. Loaded after app.js, which it extends.
   ===================================================================== */

/* ---------- Sidebar ---------- */
/* [group, icon, pages, section]. Every page that existed before stays reachable, inside one of these groups. */
const ERP_GROUPS = [
  ["Dashboard", "home", ["dashboard"], "MAIN MENU"],
  ["Student Management", "cap", ["students", "bulk"], "MAIN MENU"],
  ["Staff Management", "users", ["staff", "staffleave", "myatt"], "MAIN MENU"],
  ["Academics", "book", ["departments", "courses", "sections", "subjects", "allocations", "timetables", "holidays", "library", "lab"], "MAIN MENU"],
  ["Attendance", "check", ["attendance", "attedit", "staffatt", "attreqs", "latereport"], "MAIN MENU"],
  ["Fees & Finance", "wallet", ["fees"], "MAIN MENU"],
  ["Examination", "file", ["exams"], "MAIN MENU"],
  ["Events & Circulars", "mega", ["circulars", "events", "alerts"], "MAIN MENU"],
  ["Reports", "chart", ["reports"], "MAIN MENU"],
  ["College Settings", "gear", ["settings-page"], "SYSTEM"],
  ["User Permissions", "shield", ["permissions", "passwords"], "SYSTEM"],
  ["Login Activity", "lock", ["logins"], "SYSTEM"],
  ["Backup & Restore", "download", ["backup"], "SYSTEM"],
  ["Account", "user", ["account", "notifications"], "hidden"],
];
const ERP_LABEL = { notifications: "Notifications", alerts: "Send Alerts", account: "My Account", attendance: "Student Attendance", attedit: "Edit Attendance", attreqs: "Attendance Requests", latereport: "Student Late Register", bulk: "Bulk Upload (Excel)", passwords: "Passwords & Logins" };

Object.assign(IC, {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  calck: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
});

/* Admin-only page: who has which access (reads people.permissions, which the Staff form already writes) */
NAV.admin[0][1].push(["permissions", "User Permissions", "shield"], ["reports", "Reports", "chart"], ["notifications", "Notifications", "bell"]);
["student", "faculty", "hod", "admin", "office", "security"].forEach(r => NAV[r].push(["Account", [["account", "My Account", "user"]]]));

/* Regroup the admin menu. Safe to run repeatedly: other modules add and remove pages at sign-in. */
function regroupAdmin() {
  const by = new Map(navItems("admin").map(x => [x[0], x])), used = new Set();
  const groups = ERP_GROUPS.map(([name, ic, keys, sec]) => {
    const items = keys.map(k => { const it = by.get(k); if (!it) return null; used.add(k); return [k, ERP_LABEL[k] || it[1], it[2]]; }).filter(Boolean);
    return [name, items, ic, sec];
  });
  /* anything not listed above (gate passes, visitors, help desk, future pages) stays reachable */
  const rest = [...by.values()].filter(x => !used.has(x[0]));
  if (rest.length) groups.splice(groups.findIndex(g => g[3] === "SYSTEM"), 0, ["Campus Services", rest, "grid", "MAIN MENU"]);
  NAV.admin.length = 0; NAV.admin.push(...groups.filter(g => g[1].length));
}

const ARW = '<svg class="go" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
const CHEV = ARW.replace('class="go"', 'class="chev"');
const navLink = (r, label, ic, arrow) => `<a href="#${r}" title="${esc(label)}" ${r === S.route ? 'aria-current="page"' : ""}>${icon(ic)}<span>${esc(label)}</span>${arrow ? ARW : ""}</a>`;
navHtml = function (role) {
  if (role !== "admin") return navG(role).map(([g, its]) => `<div class="nav-label">${esc(g)}</div>` + its.map(x => navLink(...x)).join("")).join("");
  const open = (S.ui.navOpen ||= {}); let last = "";
  return NAV.admin.map(([name, its, ic, sec]) => {
    if (sec === "hidden") return "";
    const lab = sec !== last ? `<div class="nav-label">${esc(sec)}</div>` : ""; last = sec;
    if (its.length === 1) return lab + navLink(its[0][0], name, ic || its[0][2], true);
    const has = its.some(x => x[0] === S.route), o = open[name] ?? has;
    return lab + `<div class="nav-grp ${o ? "open" : ""} ${has ? "has-active" : ""}"><button type="button" class="nav-toggle" data-act="nav-g" data-g="${esc(name)}" title="${esc(name)}" aria-expanded="${o}">${icon(ic || its[0][2])}<span>${esc(name)}</span>${CHEV}</button><div class="nav-items"><div class="nav-in">${its.map(x => navLink(...x)).join("")}</div></div></div>`;
  }).join("");
};

/* ---------- Brand block and header ---------- */
const sideBrand = () => `<div class="side-brand">${CREST("side-logo crest-img")}<b>TAGORE CONNECT</b><span>College Management ERP</span></div>`;
const acYear = () => { const y = String(S.settings?.academic_year || ""), m = y.match(/^(\d{4})-(\d{2,4})$/); return m ? `${m[1]}–${m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]}` : y.replace("-", "–"); };
function topHeader(role) {
  const st = S.settings || {}, hasNotices = navItems(role).some(x => x[0] === "notices");
  const attn = role === "admin" ? adminAttnCount() : 0;
  const initials = S.me.full_name.split(/\s+/).filter(w => /^[A-Za-z]/.test(w) && !/^(Dr|Mr|Mrs|Ms|Prof)\.?$/i.test(w)).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "U";
  const bell = role === "admin" ? `<a class="icon-btn" href="#notifications" ${S.route === "notifications" ? 'aria-current="page"' : ""} aria-label="Notifications${attn ? `, ${attn} need attention` : ""}" title="Notifications">${icon("bell")}${attn ? `<span class="dot">${attn > 99 ? "99+" : attn}</span>` : ""}</a>` : hasNotices ? `<a class="icon-btn" href="#notices" aria-label="Notices" title="Notices">${icon("bell")}</a>` : "";
  const year = role === "admin" ? `<a class="t-year" href="#settings-page" title="Change the academic year in College Settings">${acYear()}${icon("right", "sm")}</a>` : `<span class="t-year">${acYear()}</span>`;
  return `<header class="topbar">
    <button class="icon-btn menu-btn" data-act="drawer" aria-label="Open menu">${icon("menu")}</button>
    ${CREST("mob-crest crest-img")}
    <div class="t-brand"><h2>${esc(st.college_name || "Tagore College of Arts and Science")}</h2><p>Tagore Connect<i></i>Academic Year ${acYear()}</p></div>
    <div class="spacer"></div>
    <div class="t-right">
      <div class="t-date">${icon("cal")}<span>${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
      ${year}${bell}
      <a class="icon-btn prof" href="#account" aria-label="My account" title="${esc(S.me.full_name)}">${S.ui.photoUrl ? `<img src="${esc(S.ui.photoUrl)}" alt="">` : esc(initials)}</a>
    </div></header>`;
}
const drawer = on => document.documentElement.classList.toggle("drawer-open", on);
ACT.drawer = () => drawer(!document.documentElement.classList.contains("drawer-open"));
window.addEventListener("hashchange", () => drawer(false));
document.addEventListener("click", e => { if (e.target.closest(".side a")) drawer(false); });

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
    bar.insertAdjacentHTML("afterbegin", `<button class="icon-btn side-toggle" data-act="side-toggle" aria-label="Collapse or expand the menu" aria-expanded="${!document.documentElement.classList.contains("side-mini")}">${icon("menu")}</button>`);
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

/* Mon..Sun averages for a month, from real attendance rows. null = no data for that weekday. */
const WK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], wkIdx = d => (new Date(d + "T00:00:00").getDay() + 6) % 7;
const erpMonthRange = off => { const f = new Date(NOW.getFullYear(), NOW.getMonth() + off, 1), l = off ? new Date(NOW.getFullYear(), NOW.getMonth() + off + 1, 0) : NOW; return [iso(f), iso(l)]; };
let ERP_FAST_OFF = false;
async function erpWeekly(off) {
  const [from, to] = erpMonthRange(off), days = []; for (let d = new Date(from + "T00:00:00"); iso(d) <= to; d.setDate(d.getDate() + 1)) days.push(iso(d));
  /* One query for the whole month when the database function exists; otherwise count day by day (slow). */
  const fast = async () => { const r = await sb.rpc("dash_att_days", { p_from: from, p_to: to }); if (r.error) { ERP_FAST_OFF = true; return null; } return (r.data || []).filter(x => Number(x.total)).map(x => ({ d: x.d, all: Number(x.total), present: Number(x.present) })); };
  const [stuDays, staffRows] = await Promise.all([
    erpSafe((async () => { if (!ERP_FAST_OFF) { const f = await fast(); if (f) return f; } const out = []; for (let i = 0; i < days.length; i += 10) out.push(...await Promise.all(days.slice(i, i + 10).map(async d => { const all = await erpCount(d); return all ? { d, all, present: await erpCount(d, ["present", "on_duty"]) } : null; }))); return out.filter(Boolean); })()),
    erpSafe(fetchAll(() => sb.from("staff_attendance").select("on_date,status").gte("on_date", from).lte("on_date", to))),
  ]);
  const agg = (items, fn) => WK.map((_, w) => { const v = items.filter(x => wkIdx(fn.d(x)) === w).map(fn.p).filter(p => p != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; });
  const stu = stuDays && agg(stuDays, { d: x => x.d, p: x => pct(x.present, x.all) });
  let staff = null;
  if (staffRows) { const by = {}; staffRows.forEach(r => (by[r.on_date] ||= []).push(r)); const list = Object.entries(by).map(([d, rs]) => ({ d, p: pct(rs.filter(r => ["present", "half", "od"].includes(r.status)).length, rs.length) })); staff = agg(list, { d: x => x.d, p: x => x.p }); }
  return { stu, staff };
}
/* Redraw the dashboard as each piece arrives, at most a few times a second. */
let _dashT = null;
const dashTick = () => { clearTimeout(_dashT); _dashT = setTimeout(() => { if (S.me && S.route === "dashboard" && S.me.role === "admin") rerender(); }, 600); };
function erpDashData() {
  const since = new Date(NOW); since.setDate(since.getDate() - 30); const sinceIso = since.toISOString(), prev = new Date(NOW); prev.setDate(prev.getDate() - 10);
  const cnt = role => erpSafe(sb.from("people").select("id", { count: "exact", head: true }).in("role", role).gte("created_at", sinceIso).then(r => r.error ? null : r.count));
  const D = S.data.dash = S.data.dash || { wk: {}, act: {} };
  const put = (p, fn) => erpSafe(p).then(v => { fn(v); dashTick(); });
  return Promise.all([
    put(erpWeekly(0), v => { D.wk[0] = v; }),
    put(fetchAll(() => sb.from("fee_records").select("amount,status,due_date")), v => { D.fees = v; }),
    put(cnt(["student"]), v => { D.newStu = v; }), put(cnt(["faculty", "hod"]), v => { D.newStaff = v; }),
    put(fetchAll(() => sb.from("staff_attendance").select("on_date,status").gte("on_date", iso(prev)).lte("on_date", TODAY)), v => { D.staffAtt = v; }),
    put(q(sb.from("people").select("full_name,created_at,department_id").eq("role", "student").order("created_at", { ascending: false }).limit(1)), v => { D.act.lastAdm = v; }),
    put(q(sb.from("attendance").select("date,period,updated_at").order("updated_at", { ascending: false }).limit(1)), v => { D.act.lastAtt = v; }),
    put(q(sb.from("fee_records").select("amount,fee_head,updated_at,paid_on,student:people!fee_records_student_id_fkey(full_name)").eq("status", "paid").order("updated_at", { ascending: false }).limit(1)), v => { D.act.lastFee = v; }),
  ]);
}
/* Open the dashboard at once: wait only for the head counts, then fill in the rest in the background. */
LOAD.admin.dashboard = async () => {
  S.ui.logDate = TODAY; S.ui.wkMonth ||= 0;
  const first = !S.data.counts; if (first) await erpSafe(need(["counts"]));
  S.ui.wkMonth = 0;
  const bg = [erpDashData(), ...[...(first ? [] : ["counts"]), "notices", "events", "logins", "report", "staffLeaves", "reqPending"].map(k => erpSafe(need([k])).then(dashTick)),
    erpSafe(q(sb.from("password_resets").select("id,code,created_at,expires_at,attempts,people(full_name,role,email)").is("used_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }))).then(r => { S.data.resets = r; dashTick(); })];
  Promise.all(bg).catch(() => {});
};
document.addEventListener("change", async e => {
  const el = e.target.closest?.("[data-sel]"); if (!el) return;
  if (el.dataset.sel === "wk-month") {
    const off = Number(el.value), D = S.data.dash; if (!D) return;
    if (!D.wk[off]) { el.disabled = true; try { D.wk[off] = await erpWeekly(off); } finally { el.disabled = false; } }
    S.ui.wkMonth = off; rerender();
  } else if (el.dataset.sel === "fee-range") { S.ui.feeRange = el.value; rerender(); }
});

function resetCard() {
  const rs = S.data.resets;
  return `<section class="card stack" id="rs-card"><div class="row between"><div class="row"><h3>Password reset requests</h3>${rs?.length ? `<span class="badge bad">${rs.length} waiting</span>` : ""}</div><button class="btn btn-ghost btn-sm" data-act="rs-refresh">Refresh</button></div>
    ${rs?.length ? rs.map(x => { const left = Math.max(1, Math.round((new Date(x.expires_at) - Date.now()) / 60000)), c = String(x.code), p = one(x.people) || {};
      return `<div class="rs-row"><div class="rs-who"><b>${esc(p.full_name || "Unknown")}</b><span class="muted">${esc(p.role || "")} · ${esc(p.email || "")}</span></div><div class="rs-code" aria-label="Reset code">${esc(c.slice(0, 4))} ${esc(c.slice(4))}</div><div class="rs-act"><span class="muted">${left} min left</span><button class="btn btn-ghost btn-sm" data-act="rs-done" data-id="${esc(x.id)}">Done</button></div></div>`; }).join("")
      : `<p class="muted">${rs ? "No pending requests." : "Could not load requests."}</p>`}
    <p class="muted" style="font-size:.76rem">Give a code only to the person it belongs to, after checking their ID card. Codes expire in 15 minutes and work once.</p></section>`;
}

const greet = () => { const h = new Date().getHours(); return (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + " · " + new Date().toLocaleDateString("en-IN", { weekday: "long" }); };
/* smooth Mon..Sun line chart (Catmull-Rom curve), values 0-100 or null */
function wkChart(vals, color, fill, label) {
  const W = 540, H = 290, L = 40, R = 16, T = 30, B = 30, iw = W - L - R, ih = H - T - B, x = i => L + (i + .5) * iw / 7, y = v => T + ih - v / 100 * ih;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
  [0, 25, 50, 75, 100].forEach(g => s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}"/><text x="${L - 8}" y="${y(g) + 4}" text-anchor="end">${g}</text>`);
  const runs = []; let cur = []; vals.forEach((v, i) => { if (v == null) { if (cur.length) runs.push(cur); cur = []; } else cur.push([x(i), y(v), v, i]); }); if (cur.length) runs.push(cur);
  const path = p => { let d = `M${p[0][0]},${p[0][1]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`; } return d; };
  runs.forEach(p => { if (p.length > 1) s += `<path class="ar" d="${path(p)}L${p[p.length - 1][0]},${T + ih}L${p[0][0]},${T + ih}Z" fill="${fill}"/><path d="${path(p)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" pathLength="1"/>`; });
  runs.flat().forEach(([cx, cy, v, i]) => s += `<circle data-i="${i}" data-v="${v}" cx="${cx}" cy="${cy}" r="4" fill="#fff" stroke="${color}" stroke-width="2.4"><title>${WK[i]}: ${v}%</title></circle><text class="val" x="${cx}" y="${cy - 11}" text-anchor="middle">${v}%</text>`);
  WK.forEach((d, i) => s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${d}</text>`);
  return `<div class="wk">${s}<line class="xh" y1="${T}" y2="${T + ih}" x1="0" x2="0"/></svg><div class="wk-tip" hidden></div></div>`;
}
const trend = (now, before) => before > 0 && now != null ? (() => { const p = Math.round((now - before) / before * 100); return p ? `<span class="sc-tr ${p > 0 ? "up" : "down"}" title="Compared with the earlier figure">${p > 0 ? "↑" : "↓"} ${Math.abs(p)}%</span>` : ""; })() : "";
const monthSel = cur => `<select class="sel-mini" data-sel="wk-month" aria-label="Month"><option value="0" ${cur == 0 ? "selected" : ""}>This Month</option><option value="-1" ${cur == -1 ? "selected" : ""}>Last Month</option></select>`;
const campusSvg = `<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC4F5"/><stop offset="1" stop-color="#E6F0FD"/></linearGradient></defs><rect width="400" height="150" fill="url(#sk)"/><rect y="118" width="400" height="32" fill="#4C8A55"/><rect x="40" y="62" width="270" height="58" fill="#F2EFE8"/><rect x="40" y="56" width="270" height="8" fill="#D9D4C8"/><rect x="140" y="38" width="70" height="82" fill="#E9E5DA"/><rect x="132" y="32" width="86" height="8" fill="#CFC9BB"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${52 + i * 25}" y="74" width="12" height="14" fill="#5B86C2"/><rect x="${52 + i * 25}" y="96" width="12" height="14" fill="#5B86C2"/>`).join("")}<rect x="160" y="50" width="30" height="40" fill="#3F6BB0"/><rect x="154" y="96" width="42" height="24" fill="#2C5090"/><circle cx="20" cy="96" r="22" fill="#2F6B3A"/><circle cx="372" cy="92" r="26" fill="#2F6B3A"/></svg>`;
const promoSvg = `<svg viewBox="0 0 300 230" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7BEF"/><stop offset="1" stop-color="#06245A"/></linearGradient></defs><g fill="none" stroke="#E6B84A" stroke-width="3" stroke-linecap="round"><path d="M92 170C70 150 66 118 80 92"/><path d="M208 170c22-20 26-52 12-78"/></g><g fill="#E6B84A">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${72 + i * 3}" cy="${158 - i * 14}" rx="4" ry="8" transform="rotate(${-30 + i * 6} ${72 + i * 3} ${158 - i * 14})"/><ellipse cx="${228 - i * 3}" cy="${158 - i * 14}" rx="4" ry="8" transform="rotate(${30 - i * 6} ${228 - i * 3} ${158 - i * 14})"/>`).join("")}</g><path d="M150 52 76 82l74 30 74-30z" fill="#0B1B3F"/><path d="M104 98v26c0 14 92 14 92 0V98l-46 18z" fill="#13294F"/><path d="M224 84v34" stroke="#E6B84A" stroke-width="3"/><circle cx="224" cy="122" r="5" fill="#E6B84A"/><g transform="rotate(-14 150 150)"><rect x="96" y="132" width="116" height="22" rx="11" fill="#F4E9CB"/><rect x="190" y="132" width="22" height="22" rx="11" fill="#E6D6A6"/><rect x="158" y="130" width="10" height="26" fill="#C93B3B"/></g></svg>`;

VIEWS.admin.dashboard = () => {
  const c = S.data.counts || {}, D = S.data.dash || {}, R = S.data.report || {}, logins = S.data.logins, staffN = (c.faculty || 0) + (c.hod || 0) + (c.office || 0);
  const off = S.ui.wkMonth || 0, wk = D.wk?.[off], staffAtt = D.staffAtt;
  const today = staffAtt ? erpStaffDay(staffAtt, TODAY) : null, bio = today && today.n;
  const prevDay = staffAtt && [...new Set(staffAtt.map(r => r.on_date))].filter(d => d < TODAY).sort().pop();
  const prevPresent = prevDay ? erpStaffDay(staffAtt, prevDay).present : 0;
  const fees = D.fees, dueRows = (fees || []).filter(f => f.status === "due"), pendingAmt = dueRows.reduce((a, x) => a + Number(x.amount), 0);
  const leaveWaiting = (S.data.staffLeaves || []).filter(l => l.status === "pending_principal").length;
  const toVerify = 0;
  const attn = adminAttn("#dashboard");
  const steps = [["departments", "Add departments", L.departments.length], ["courses", "Add courses", L.courses.length], ["sections", "Add classes", L.sections.length], ["subjects", "Add subjects", L.subjects.length], ["staff", "Add HODs and faculty", staffN], ["students", "Add students", c.student], ["allocations", "Allocate subjects to faculty", L.allocations.length], ["timetables", "Build the timetable", c.tt]];
  const todo = steps.filter(s => !s[2]);

  /* recent activities, each from the newest real record of its kind */
  const A = D.act || {}, acts = [];
  const adm = A.lastAdm?.[0]; if (adm) acts.push({ ic: "userplus", tone: "blue", t: "New Student Admission", d: `${adm.full_name}${adm.department_id ? " · " + deptName(adm.department_id) : ""}`, ts: adm.created_at });
  const at = A.lastAtt?.[0]; if (at) acts.push({ ic: "check", tone: "green", t: "Attendance Updated", d: `Period ${at.period} · ${fmtShort(at.date)}`, ts: at.updated_at });
  const fe = A.lastFee?.[0]; if (fe) acts.push({ ic: "rupee", tone: "purple", t: "Fee Received", d: `${inr(fe.amount)} · ${fe.fee_head}${one(fe.student)?.full_name ? " · " + one(fe.student).full_name : ""}`, ts: fe.updated_at || fe.paid_on });
  const nc = (S.data.notices || [])[0]; if (nc) acts.push({ ic: "file", tone: "orange", t: "New Circular Published", d: nc.title, ts: nc.published_at });

  /* fee overview */
  const fr = S.ui.feeRange || "all", y0 = Number(String(S.settings.academic_year || "").slice(0, 4)) || NOW.getFullYear();
  const inRange = f => fr === "all" || (f.due_date >= `${y0}-06-01` && f.due_date <= `${y0 + 1}-05-31`);
  const fset = (fees || []).filter(inRange), col = fset.filter(f => f.status === "paid").reduce((a, f) => a + Number(f.amount), 0), pen = fset.filter(f => f.status === "due").reduce((a, f) => a + Number(f.amount), 0), tot = col + pen;
  const P = tot ? Math.round(col / tot * 100) : 0, CIR = 2 * Math.PI * 52;
  const donut = fees === undefined ? noData("Loading…") : !fees ? noData("Fee records could not be loaded.", "alert") : !tot ? noData("No fee records for this period.", "wallet") : `<div class="fee-wrap"><div class="donut"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#F28A25" stroke-width="14"/><circle cx="60" cy="60" r="52" fill="none" stroke="#0866EA" stroke-width="14" stroke-dasharray="${CIR * col / tot} ${CIR}"/></svg><div class="donut-c"><b>${P}%</b><span>Collected</span></div></div>
    <div class="fee-leg"><div><i style="background:#0866EA"></i><span>Collected</span><b>${inr(col)}</b></div><div><i style="background:#F28A25"></i><span>Pending</span><b>${inr(pen)}</b></div><div><i style="background:#06245A"></i><span>Total Fee</span><b>${inr(tot)}</b></div></div></div>`;

  const evs = (S.data.events || []).filter(e => e.event_date >= TODAY).slice(0, 3);
  const qa = [["student", "userplus", "Add Student", "blue"], ["staff", "userplus", "Add Staff", "green"], ["attendance", "calck", "Mark Attendance", "purple"], ["circular", "send", "Send Circular", "orange"],
    ["fees", "rupee", "Fees Collection", "green"], ["reports", "file", "View Reports", "purple"], ["settings", "gear", "College Settings", "blue"], ["access", "shield", "User Access", "blue"]];
  const stat = (tone, ic, val, lab, extra, href) => `<a class="sc ${tone}" href="${href}">${icon(ic, "sc-wm")}<span class="ic3d ${tone}">${icon(ic)}</span><span><b>${val}</b><small>${lab}</small></span>${extra || ""}</a>`;
  const nm = esc(S.me.full_name), coll = esc(S.settings.college_name || "Tagore College of Arts and Science");
  return `<section class="wb"><div class="wb-photo">${campusSvg}<img src="campus.jpg" alt="" onerror="this.remove()"></div>
      <div class="wb-mid"><span class="wb-pill">${greet()}</span><em>Welcome Back,</em><h1>${nm}</h1><p>Administrator – ${coll}</p></div>
      <div class="wb-quote"><span>Knowledge</span><span>Builds a Better Tomorrow...</span><i></i></div></section>
  <div class="stats">
    ${stat("blue", "cap", c.student ?? "–", "Total Students", trend(c.student, (c.student || 0) - (D.newStu || 0)).replace("Compared with the earlier figure", `${D.newStu ?? 0} added in the last 30 days`), "#students")}
    ${stat("green", "users", staffN, "Total Staff", trend(staffN, staffN - (D.newStaff || 0)).replace("Compared with the earlier figure", `${D.newStaff ?? 0} added in the last 30 days`), "#staff")}
    ${stat("purple", "calck", bio ? today.present : "–", "Staff Present Today", bio && prevPresent ? trend(today.present, prevPresent).replace("Compared with the earlier figure", "Compared with the last day with a record") : "", "#staffatt")}
    ${stat("orange", "rupee", fees ? inr(pendingAmt) : "–", "Pending Fees", "", "#fees")}
  </div>
  <div class="dash-r1">
    ${card(`<span class="card-t">${icon("chart")} Student Attendance Trend</span>`, !wk ? noData("Loading…") : !wk.stu ? noData("Could not load attendance.", "alert") : wk.stu.some(v => v != null) ? wkChart(wk.stu, "#0866EA", "rgba(8,102,234,.12)", "Student attendance by weekday") : noData("No attendance marked in this month.", "check"), monthSel(off))}
    ${card(`<span class="card-t green">${icon("users")} Staff Attendance Trend</span>`, !wk ? noData("Loading…") : !wk.staff ? noData("Could not load attendance.", "alert") : wk.staff.some(v => v != null) ? wkChart(wk.staff, "#15966B", "rgba(21,150,107,.12)", "Staff attendance by weekday") : noData("No biometric attendance uploaded for this month.", "clock"), monthSel(off))}
    ${card(`<span class="card-t">${icon("zap")} Recent Activities</span>`, acts.length ? `<div class="act-list">${acts.map(a => `<div class="act"><span class="act-ic ${a.tone}">${icon(a.ic)}</span><div class="act-tx"><b>${esc(a.t)}</b><span>${esc(a.d)}</span></div><time>${a.ts ? ago(a.ts) : ""}</time></div>`).join("")}</div>` : noData("Activity will appear here as records are added.", "clock"), `<a class="link" href="#logins">View All ${icon("arrow", "sm")}</a>`)}
  </div>
  <div class="dash-r2">
    ${card(`<span class="card-t">${icon("zap")} Quick Actions</span>`, `<div class="qa-grid">${qa.map(([k, ic, l, t]) => `<button class="qa ${t}" data-act="quick" data-q="${k}"><span class="ic3d sm ${t}">${icon(ic)}</span><span>${l}</span></button>`).join("")}</div>`)}
    ${card(`<span class="card-t">${icon("rupee")} Fee Collection Overview</span>`, donut, `<select class="sel-mini" data-sel="fee-range" aria-label="Period"><option value="all" ${fr === "all" ? "selected" : ""}>All time</option><option value="year" ${fr === "year" ? "selected" : ""}>This Year</option></select>`)}
    ${card(`<span class="card-t">${icon("cal")} Upcoming Events</span>`, evs.length ? `<div class="ev-list">${evs.map(e => { const d = parseISO(e.event_date); return `<a class="ev" href="#events"><span class="ev-d"><b>${pad(d.getDate())}</b><span>${d.toLocaleDateString("en-IN", { month: "short" })}</span></span><span><b class="t">${esc(e.title)}</b><span class="m">${esc(e.venue || e.category || "")}</span></span></a>`; }).join("")}</div>` : noData("No upcoming events.", "cal"), `<a class="link" href="#events">View All ${icon("arrow", "sm")}</a>`)}
    <div class="promo">${promoSvg}<p>Education<br>Empowers...</p></div>
  </div>
  <div class="dash-r3">
    ${card("Needs attention", `<div class="att-list">${attn.map(([l, v, h, k]) => `<a class="att-item" href="${h}" ${k ? 'data-act="rs-jump"' : ""}><span>${l}</span>${v == null ? `<span class="badge plain">No data</span>` : badge(String(v), v ? "warn" : "ok")}</a>`).join("")}</div>`)}
    ${card("Recent login activity", logins?.length ? logins.slice(0, 6).map(loginRow).join("") : noData(logins ? "No one has signed in yet today." : "Could not load sign-ins.", "lock"), `<a href="#logins">See all</a>`)}
    ${card("Recent announcements", (S.data.notices || []).length ? `<div class="att-list">${S.data.notices.slice(0, 4).map(n => `<a class="att-item" href="#circulars"><span>${esc(n.title)}</span><span class="muted">${ago(n.published_at)}</span></a>`).join("")}</div>` : noData("No circulars published yet.", "mega"), `<a href="#circulars">See all</a>`)}
  </div>
  ${doStrip()}
  ${resetCard()}
  ${todo.length ? card(`Finish setting up · ${steps.length - todo.length} of ${steps.length} done`, `<div class="att-list">${todo.map(([r, l]) => `<a class="att-item" href="#${r}"><span>${l}</span>${icon("right", "sm")}</a>`).join("")}</div>`) : ""}
  ${quickLinks()}`;
};
/* ---------- Notifications: one list feeds the bell badge, the dashboard card and the Notifications page ---------- */
/* Each row: [label, count (null = no data), link, "rs" for the reset-codes card, icon] */
function adminAttn(resetHref = "#notifications") {
  const R = S.data.report || {}, sa = S.data.dash?.staffAtt, today = sa ? erpStaffDay(sa, TODAY) : null, bio = today && today.n;
  const leaveWaiting = (S.data.staffLeaves || []).filter(l => l.status === "pending_principal").length;
  return [
    ["Password reset requests", S.data.resets?.length, resetHref, "rs", "lock"], ["Staff absent today", bio ? today.absent : null, "#staffatt", "", "clock"],
    ["Student leave waiting", R.lv, "#attendance", "", "file"], ["Staff leave waiting", S.data.staffLeaves ? leaveWaiting : null, "#staffleave", "", "ok"],
    ["Attendance change requests", S.data.reqPending?.length, "#attreqs", "", "check"], ["Help desk open", R.hd, "#helpdesk", "", "buoy"],
  ];
}
const adminAttnCount = () => (S.data.attnCount = adminAttn().reduce((a, x) => a + (x[1] || 0), 0));

LOAD.admin.notifications = async () => {
  S.ui.logDate = TODAY;
  const prev = new Date(NOW); prev.setDate(prev.getDate() - 10);
  const [staffAtt] = await Promise.all([
    erpSafe(fetchAll(() => sb.from("staff_attendance").select("on_date,status").gte("on_date", iso(prev)).lte("on_date", TODAY))),
    ...["notices", "events", "report", "staffLeaves", "reqPending"].map(k => erpSafe(need([k]))),
    erpSafe(q(sb.from("password_resets").select("id,code,created_at,expires_at,attempts,people(full_name,role,email)").is("used_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }))).then(r => { S.data.resets = r; }),
  ]);
  S.data.dash = { ...(S.data.dash || {}), staffAtt: staffAtt ?? S.data.dash?.staffAtt };
};
VIEWS.admin.notifications = () => {
  const R = S.data.report || {}, total = adminAttnCount();
  const items = adminAttn().map((x, i) => [...x, i]).sort((a, b) => (b[1] || 0) - (a[1] || 0) || (a[1] == null) - (b[1] == null) || a[5] - b[5]);
  const evName = id => (S.data.events || []).find(e => e.id === id)?.title || "an event", week = Date.now() - 7 * 864e5;
  const ups = [
    ...(R.lvR || []).map(r => ({ at: r.created_at, ic: "file", tn: "warn", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> applied for ${esc((r.leave_type || "leave").toLowerCase())} leave`, s: `${fmtShort(r.from_date)}${r.to_date && r.to_date !== r.from_date ? " – " + fmtShort(r.to_date) : ""} · ${esc(r.status)}` })),
    ...(R.hdR || []).map(r => ({ at: r.created_at, ic: "buoy", tn: "bad", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> raised a help desk request`, s: `${esc(r.request_type || "")} · ${esc(r.subject || "")}` })),
    ...(R.rgR || []).map(r => ({ at: r.created_at, ic: "star", tn: "ok", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> registered for ${esc(evName(r.event_id))}`, s: "Event registration" })),
    ...(S.data.staffLeaves || []).filter(l => l.created_at && new Date(l.created_at).getTime() > week).slice(0, 15).map(l => ({ at: l.created_at, ic: "ok", tn: "warn", t: `<b>${esc(one(l.person)?.full_name || "A staff member")}</b> requested leave`, s: "Staff leave" })),
    ...(S.data.notices || []).slice(0, 6).map(n => ({ at: n.published_at, ic: "mega", tn: "plain", t: `Circular published: <b>${esc(n.title)}</b>`, s: esc(n.issued_by || "") })),
  ].filter(x => x.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20);
  return `${pageHead("Notifications", total ? `${total} item${total === 1 ? "" : "s"} need your attention.` : "You are all caught up. Nothing needs your attention right now.", `<button class="btn btn-ghost btn-sm" data-act="rs-refresh">${icon("trend", "sm")} Refresh</button>`)}
    ${card(`${icon("alert")} Needs your attention`, `<div class="att-list">${items.map(([l, v, h, k, ic]) => `<a class="att-item" href="${h}" ${k ? 'data-act="rs-jump"' : ""}><span class="row" style="gap:8px">${icon(ic, "sm")}${esc(l)}</span>${v == null ? `<span class="badge plain">No data</span>` : badge(String(v), v ? "warn" : "ok")}</a>`).join("")}</div>`)}
    ${S.data.resets?.length ? resetCard() : ""}
    ${card(`${icon("clock")} Latest updates`, ups.length ? `<ol class="tl">${ups.map((u, i) => `<li style="--i:${i}"><span class="tl-ic ${u.tn}">${icon(u.ic, "sm")}</span><div style="min-width:0"><p>${u.t}</p><span class="muted">${u.s}</span></div><time>${ago(u.at)}</time></li>`).join("")}</ol>` : empty("Updates from students and staff will appear here.", "bell"))}`;
};
setInterval(() => { if (S.route === "notifications" && S.me?.role === "admin" && !document.hidden && !document.querySelector(".modal, #modal-root .sheet")) refresh(); }, 60000);

ACT["rs-jump"] = () => document.getElementById("rs-card")?.scrollIntoView({ behavior: "smooth" });

/* Quick actions: open the real page, then the same form its own button opens */
ACT.quick = async t => {
  const map = { student: ["students", "stu-edit"], staff: ["staff", "staff-edit"], attendance: ["attedit"], circular: ["circulars"], fees: ["fees"], reports: ["reports"], settings: ["settings-page"], access: ["permissions"] };
  const [route, action] = map[t.dataset.q]; drawer(false);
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


/* ---------- User permissions (admin) ---------- */
LOAD.admin.permissions = async () => {
  S.data.permPeople = await q(sb.from("people").select("id,full_name,role,department_id,permissions,is_active,email").in("role", ["super_admin", "principal", "admin", "office", "hod", "faculty"]).order("full_name"));
};
const permBadges = p => {
  if (["admin", "principal", "super_admin"].includes(p.role)) return badge("Full access to everything", "navy");
  const own = { hod: "Own department, approvals", faculty: "Own classes, attendance marking", office: "Only the pages granted below" }[p.role];
  const extra = OFFICE_MODULES.map(m => { const v = p.permissions?.[m.key]; return v ? badge(`${m.label}: ${v === "manage" ? "full" : "view"}`, v === "manage" ? "ok" : "info") : ""; }).join(" ");
  const ds = p.role === "office" && Array.isArray(p.permissions?._depts) && p.permissions._depts.length ? ` <span class="muted">· Departments: ${p.permissions._depts.map(i => esc(byId(L.departments, i)?.code || byId(L.departments, i)?.name || "")).join(", ")}</span>` : (p.role === "office" ? ` <span class="muted">· All departments</span>` : "");
  return `<span class="muted">${own}</span> ${extra}${ds}`;
};
VIEWS.admin.permissions = () => {
  const list = S.data.permPeople || [], q0 = (S.ui.permQ || "").toLowerCase();
  const rows = list.filter(p => !q0 || `${p.full_name} ${p.role} ${p.email || ""}`.toLowerCase().includes(q0));
  return `${pageHead("User permissions", "What each staff account can open. Admin has everything; HOD and Faculty get their role pages; Office accounts get only the pages you grant.")}
  ${card("", `<div class="row" style="margin-bottom:12px"><input class="input" type="search" data-sel="perm-q" placeholder="Search by name, role or email" value="${esc(S.ui.permQ || "")}" aria-label="Search accounts" style="max-width:340px"></div>
    ${rows.length ? table(["Name", "Role", "Department", "Access", "Account", ""], rows.map(p => `<tr style="${p.is_active ? "" : "opacity:.55"}"><td><b>${esc(p.full_name)}</b><div class="faint" style="font-size:.74rem">${esc(p.email || "No email yet")}</div></td><td>${badge((p.role === "office" && p.permissions?._title) || ROLE_LABEL[p.role], p.role === "admin" ? "navy" : p.role === "hod" ? "warn" : "info")}</td><td>${esc(deptName(p.department_id))}</td><td>${permBadges(p)}</td><td>${p.is_active ? badge("Active", "ok") : badge("Disabled", "plain")}</td><td>${p.role === "admin" ? "" : `<button class="btn btn-ghost btn-sm" data-act="perm-edit" data-id="${esc(p.id)}">Edit access</button>`}</td></tr>`)) : noData(list.length ? "No account matches your search." : "No staff accounts yet.", "shield")}`)}`;
};
ACT["perm-edit"] = async t => { await go("staff"); ACT["staff-edit"]({ dataset: { id: t.dataset.id } }); };
document.addEventListener("input", e => { const el = e.target.closest?.('[data-sel="perm-q"]'); if (!el) return; S.ui.permQ = el.value; const pos = el.selectionStart; rerender(); const n = document.querySelector('[data-sel="perm-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } });


/* ---------- Motion: page entrance and number count-up, once per page visit ---------- */
const erpReduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function erpCountUp(el) {
  const m = el.textContent.trim().match(/^(\D*)([\d,]+)(\D*)$/); if (!m) return;
  const end = Number(m[2].replace(/,/g, "")); if (!end) return;
  const t0 = performance.now(), dur = 900;
  const step = now => { const k = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = m[1] + v.toLocaleString("en-IN") + m[3]; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
{ const base = render; let seen = null;
  render = function () {
    base.apply(this, arguments);
    const c = document.getElementById("content"); if (!c || S.loading || !S.me) return;
    const key = S.me.id + "|" + S.route; if (key === seen) return; seen = key;
    if (erpReduced()) return;
    [...c.children].slice(0, 14).forEach((n, i) => n.style.setProperty("--i", i));
    c.querySelectorAll(".act,.ev,.att-item").forEach((n, i) => n.style.setProperty("--j", i % 6));
    c.querySelectorAll(".qa").forEach((n, i) => n.style.setProperty("--j", i));
    c.querySelectorAll("tbody tr").forEach((n, i) => i < 16 && n.style.setProperty("--j", i));
    c.classList.add("enter"); setTimeout(() => c.classList.remove("enter"), 2600);
    c.querySelectorAll(".sc b,.donut-c b,.card.stat b").forEach(erpCountUp);
  };
}

/* opening splash: logo is filled in here, the animation and fade-out are pure CSS, the node is removed once it has faded */
{ const sp = document.getElementById("splash"); if (sp) { const l = sp.querySelector(".sp-logo"); if (l) l.innerHTML = CREST("sp-img"); setTimeout(() => sp.remove(), 2600); sp.addEventListener("click", () => sp.remove()); } }
/* login page: entrance runs once per visit (after the splash if it is showing); orbs follow the pointer a little */
{ const base = render;
  render = function () {
    base.apply(this, arguments);
    const lg = document.querySelector(".login"); if (!lg) { document.documentElement.classList.remove("lg-seen"); return; }
    if (!document.documentElement.classList.contains("lg-seen") && !lg.dataset.armed) {
      lg.dataset.armed = "1"; lg.style.setProperty("--d", document.getElementById("splash") ? "1.9s" : "0s");
      setTimeout(() => document.documentElement.classList.add("lg-seen"), document.getElementById("splash") ? 4200 : 2300);
    }
  };
  let raf = 0;
  document.addEventListener("pointermove", ev => { if (ev.pointerType === "touch") return;
    const b = ev.target.closest?.(".login-brand"); if (!b || erpReduced() || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; const r = b.getBoundingClientRect(); b.style.setProperty("--mx", ((ev.clientX - r.left) / r.width - .5).toFixed(3)); b.style.setProperty("--my", ((ev.clientY - r.top) / r.height - .5).toFixed(3)); });
  });
}
/* chart hover readout: a guide line and a small bubble that follow the pointer to the nearest day */
document.addEventListener("pointermove", ev => { if (ev.pointerType === "touch") return;
  const w = ev.target.closest?.(".wk"); document.querySelectorAll(".wk.hot").forEach(x => { if (x !== w) { x.classList.remove("hot"); x.querySelector(".wk-tip").hidden = true; } });
  if (!w) return;
  const svg = w.querySelector("svg"), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, px = (ev.clientX - r.left) / r.width * vb.width;
  let best = null; svg.querySelectorAll("circle[data-v]").forEach(c => { const d = Math.abs(Number(c.getAttribute("cx")) - px); if (!best || d < best.d) best = { d, c }; });
  const tip = w.querySelector(".wk-tip"), xh = svg.querySelector(".xh"); if (!best || best.d > 46) { w.classList.remove("hot"); tip.hidden = true; return; }
  const cx = Number(best.c.getAttribute("cx")), cy = Number(best.c.getAttribute("cy"));
  xh.setAttribute("x1", cx); xh.setAttribute("x2", cx); w.classList.add("hot");
  svg.querySelectorAll("circle.on").forEach(c => c.classList.remove("on")); best.c.classList.add("on");
  tip.hidden = false; tip.innerHTML = `<b>${best.c.getAttribute("data-v")}%</b><span>${WK[best.c.getAttribute("data-i")]}</span>`;
  tip.style.left = (cx / vb.width * 100) + "%"; tip.style.top = (cy / vb.height * r.height) + "px";
});
/* live time next to the date */
{ const tick = () => { const el = document.querySelector(".t-date span"); if (!el) return; const d = new Date(), base = d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); el.textContent = `${base} · ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`; };
  tick(); setInterval(tick, 20000); const b0 = render; render = function () { b0.apply(this, arguments); tick(); }; }
/* 3D tilt: cards turn slightly toward the pointer */
{ let raf = 0;
  document.addEventListener("pointermove", ev => { if (ev.pointerType === "touch") return;
    if (erpReduced() || ev.pointerType === "touch" || raf) return;
    const t = ev.target.closest?.(".sc,.qa-grid .qa,.promo,.card.stat"); document.querySelectorAll(".tilting").forEach(x => { if (x !== t) { x.classList.remove("tilting"); x.style.removeProperty("--rx"); x.style.removeProperty("--ry"); } });
    if (!t) return;
    raf = requestAnimationFrame(() => { raf = 0; const r = t.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; t.classList.add("tilting"); t.style.setProperty("--ry", (x * 9).toFixed(2) + "deg"); t.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg"); });
  });
  document.addEventListener("pointerleave", () => document.querySelectorAll(".tilting").forEach(x => { x.classList.remove("tilting"); x.style.removeProperty("--rx"); x.style.removeProperty("--ry"); }), true);
}
/* Staff attendance: live search and clear-filter */
document.addEventListener("input", ev => { if (ev.target.id !== "sa-search") return; const el = ev.target, pos = el.selectionStart; S.ui.saQ = el.value; rerender(); const n = document.getElementById("sa-search"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } });
ACT["sa-clear"] = () => { S.ui.saF = ""; S.ui.saQ = ""; rerender(); };
boot();
