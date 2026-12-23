/* ================= Super admin: "View as" any user. A read-only preview of exactly which menu and pages that person gets. ================= */
let VA = null; /* the super admin's own record while a preview is open */
const VA_ROLES = [["hod", "HOD"], ["faculty", "Faculty"], ["student", "Student"], ["office", "Office staff"], ["security", "Gate security"], ["admin", "Admin"]];
const VA_MSG = "This is a preview, so nothing can be saved or sent. Press Exit view first.";
const VA_READ_RPC = ["event_seat_counts", "dash_att_days", "setup_needed", "is_principal", "session_conflict", "claim_session"];

/* nothing is written while previewing */
function vaRefuse() { const p = new Proxy({}, { get: (_, k) => k === "then" ? (ok, no) => Promise.resolve({ data: null, error: { message: VA_MSG } }).then(ok, no) : () => p }); return p; }
{
  const from = sb.from.bind(sb), rpc = sb.rpc.bind(sb);
  sb.from = t => { const b = from(t); return VA ? { select: (...a) => b.select(...a), insert: vaRefuse, update: vaRefuse, upsert: vaRefuse, delete: vaRefuse } : b; };
  sb.rpc = (n, ...a) => VA && !VA_READ_RPC.includes(n) ? vaRefuse() : rpc(n, ...a);
  if (sb.storage?.from) { const sf = sb.storage.from.bind(sb.storage); sb.storage.from = n => { const b = sf(n); if (VA) ["upload", "remove", "update", "move"].forEach(m => { b[m] = vaRefuse; }); return b; }; }
  if (sb.functions) { const fn = sb.functions; const inv = fn.invoke?.bind(fn); if (inv) { const wrapped = (...a) => VA ? vaRefuse() : inv(...a); Object.defineProperty(sb, "functions", { configurable: true, get: () => ({ invoke: wrapped }) }); } }
  if (sb.auth?.updateUser) { const up = sb.auth.updateUser.bind(sb.auth); sb.auth.updateUser = (...a) => VA ? vaRefuse() : up(...a); }
}

/* lists the super admin can read in full are narrowed to what a student would get */
["marks", "submissions", "leaves", "requests", "fees"].forEach(k => { const f = FETCH[k]; if (!f) return; FETCH[k] = async (...a) => { const r = await f(...a); return VA && S.me.role === "student" ? (r || []).filter(x => x.student_id === S.me.id) : r; }; });

function vaMenus() { officeNav(); extraNav(); gateNav(); }
function vaReset() { S.data = {}; S.ui = {}; S.error = null; closeModal(); const sr = $("#sheet-root"); if (sr) sr.innerHTML = ""; }
async function vaEnter(id) {
  if (!isSuper() && !VA) return;
  try {
    const p = await q(sb.from("people").select("*").eq("id", id).maybeSingle());
    if (!p) return toast("That person was not found.", "bad");
    if (p.role === "principal" || p.role === "super_admin") { p.realRole = p.role; p.role = "admin"; }
    const sp = p.role === "student" ? await q(sb.from("student_profiles").select("*").eq("person_id", p.id).maybeSingle()) : null;
    let photo = null;
    if (sp?.photo_path) { const { data } = await sb.storage.from("photos").createSignedUrl(sp.photo_path, 3600); photo = data?.signedUrl || null; }
    const own = VA || { me: S.me, sp: S.sp, photo: S.ui.photoUrl };
    vaReset(); VA = own; S.me = p; S.sp = sp; S.ui.photoUrl = photo; vaMenus();
    history.replaceState(null, "", "#dashboard"); await go("dashboard");
  } catch (e) { toast(errMsg(e), "bad"); }
}
async function vaExit() {
  if (!VA) return;
  const own = VA; VA = null; vaReset(); S.me = own.me; S.sp = own.sp; S.ui.photoUrl = own.photo; vaMenus();
  history.replaceState(null, "", "#dashboard"); await go("dashboard");
}

/* choosing the person */
async function vaFind(role, text) {
  const s = String(text || "").replace(/[,()"'\\%*]/g, " ").trim().toLowerCase();
  if (role !== "student") return (L.staff || []).filter(p => p.role === role && p.is_active !== false && (!s || (p.full_name + " " + (p.email || "") + " " + (deptName(p.department_id) || "")).toLowerCase().includes(s))).slice(0, 30).map(p => ({ id: p.id, name: p.full_name, sub: deptName(p.department_id) || p.email || "" }));
  let ids = null;
  if (s) { const byNo = await q(sb.from("student_profiles").select("person_id").or(`register_no.ilike.%${s}%,roll_no.ilike.%${s}%`).limit(30)); ids = byNo.map(x => x.person_id); }
  let rows = await q((() => { let r = sb.from("people").select("id,full_name,department_id").eq("role", "student").eq("is_active", true); if (s) r = r.ilike("full_name", `%${s}%`); return r.order("full_name").limit(30); })());
  if (ids?.length) rows = [...await q(sb.from("people").select("id,full_name,department_id").in("id", ids)), ...rows];
  return [...new Map(rows.map(p => [p.id, { id: p.id, name: p.full_name, sub: deptName(p.department_id) || "" }])).values()].slice(0, 30);
}
const vaList = rows => rows.length ? `<div class="list">${rows.map(r => `<div class="row between" style="flex-wrap:nowrap;gap:8px"><div style="min-width:0"><b>${esc(r.name)}</b><div class="faint" style="font-size:.76rem">${esc(r.sub)}</div></div><button class="btn btn-primary btn-sm" data-act="va-enter" data-id="${esc(r.id)}">View</button></div>`).join("")}</div>` : empty("No one found.", "search");
async function vaPick(role, text = "") {
  if (!isSuper()) return;
  let rows = [];
  try { rows = await vaFind(role, text); } catch (e) { toast(errMsg(e), "bad"); }
  openModal({ title: "View as a user", body: `<div class="stack"><div class="row" style="gap:6px;flex-wrap:wrap">${VA_ROLES.map(([v, l]) => `<button type="button" class="btn btn-sm ${v === role ? "btn-primary" : "btn-ghost"}" data-act="va-role" data-v="${v}">${l}</button>`).join("")}</div>
    <form data-form="vafind" novalidate class="row" style="gap:8px;flex-wrap:nowrap"><input type="hidden" name="role" value="${role}"><input class="input" name="s" value="${esc(text)}" placeholder="${role === "student" ? "Name or roll number" : "Name or department"}" aria-label="Search" style="min-width:0"><button class="btn btn-ghost" type="submit">${icon("search", "sm")} Search</button></form>${vaList(rows)}</div>` });
}
ACT["va-open"] = () => vaPick("hod");
ACT["va-role"] = t => vaPick(t.dataset.v);
ACT["va-enter"] = t => vaEnter(t.dataset.id);
ACT["va-exit"] = () => vaExit();
FORM.vafind = async v => { await vaPick(v.role, v.s); };

/* the button for the super admin, and the bar shown during a preview */
{ const _r = render; render = function () {
    _r.apply(this, arguments);
    const c = document.getElementById("content"); if (!c || !S.me) return;
    if (VA) c.insertAdjacentHTML("afterbegin", `<div class="alert warn" style="position:sticky;top:64px;z-index:20">${icon("user")}<div class="row between" style="flex:1;gap:8px"><p style="margin:0">Viewing as <b>${esc(S.me.full_name)}</b> (${esc((VA_ROLES.find(x => x[0] === S.me.role) || [, S.me.role])[1])}). View only.</p><button class="btn btn-primary btn-sm" data-act="va-exit">Exit view</button></div></div>`);
    else if (isSuper() && S.route === "dashboard" && !S.loading) c.insertAdjacentHTML("afterbegin", `<div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="va-open">${icon("user", "sm")} View as user</button></div>`);
  }; }
{ const _lm = loadMe; loadMe = async () => { VA = null; await _lm(); }; }
{ const _so = signOutNow; signOutNow = async (...a) => { VA = null; return _so(...a); }; }
if (S.me && S.booted) render();
