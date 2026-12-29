/* ================= Super admin: "View as" a role. A read-only preview of the menu and pages that role gets. ================= */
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
async function vaEnter(id, label) {
  if (!isSuper() && !VA) return;
  try {
    const p = await q(sb.from("people").select("*").eq("id", id).maybeSingle());
    if (!p) return toast("That person was not found.", "bad");
    if (p.role === "principal" || p.role === "super_admin") { p.realRole = p.role; p.role = "admin"; }
    const sp = p.role === "student" ? await q(sb.from("student_profiles").select("*").eq("person_id", p.id).maybeSingle()) : null;
    let photo = null;
    if (sp?.photo_path) { const { data } = await sb.storage.from("photos").createSignedUrl(sp.photo_path, 3600); photo = data?.signedUrl || null; }
    p.full_name = label; photo = null;   /* the preview shows the role, not whose account it borrows */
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

/* choosing the role. One account of that role is borrowed for the preview: the one with the most to show. */
async function vaSample(role) {
  const stu = (await q(sb.from("student_profiles").select("person_id,section_id").not("section_id", "is", null).limit(1)))?.[0];
  if (role === "student") {
    if (stu) return stu.person_id;
    return (await q(sb.from("people").select("id").eq("role", "student").eq("is_active", true).limit(1)))?.[0]?.id;
  }
  const dept = stu ? deptOfSection(stu.section_id) : null;
  const score = p => role === "office" ? Object.keys(p.permissions || {}).length
    : (role === "faculty" && (L.allocations || []).some(a => a.faculty_id === p.id) ? 2 : 0) + (dept && p.department_id === dept ? 1 : 0);
  return (L.staff || []).filter(p => p.role === role && p.is_active !== false).sort((a, b) => score(b) - score(a))[0]?.id;
}
async function vaRole(role) {
  if (!isSuper()) return;
  const label = VA_ROLES.find(x => x[0] === role)[1];
  try {
    const id = await vaSample(role);
    if (!id) return toast(`There is no ${label} account yet.`, "bad");
    await vaEnter(id, label);
  } catch (e) { toast(errMsg(e), "bad"); }
}
function vaPick() {
  if (!isSuper()) return;
  openModal({ title: "View as", body: `<div class="stack">${VA_ROLES.map(([v, l]) => `<button type="button" class="btn btn-ghost btn-block" style="padding:12px" data-act="va-role" data-v="${v}">${l}</button>`).join("")}</div>` });
}
ACT["va-open"] = () => vaPick();
ACT["va-role"] = t => vaRole(t.dataset.v);
ACT["va-exit"] = () => vaExit();

/* the button for the super admin, and the bar shown during a preview */
{ const _r = render; render = function () {
    _r.apply(this, arguments);
    const c = document.getElementById("content"); if (!c || !S.me) return;
    if (VA) c.insertAdjacentHTML("afterbegin", `<div class="alert warn" style="position:sticky;top:64px;z-index:20">${icon("user")}<div class="row between" style="flex:1;gap:8px"><p style="margin:0">Viewing as <b>${esc(S.me.full_name)}</b>. View only.</p><button class="btn btn-primary btn-sm" data-act="va-exit">Exit view</button></div></div>`);
    else if (isSuper() && S.route === "dashboard" && !S.loading) c.insertAdjacentHTML("afterbegin", `<div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="va-open">${icon("user", "sm")} View as user</button></div>`);
  }; }
{ const _lm = loadMe; loadMe = async () => { VA = null; await _lm(); }; }
{ const _so = signOutNow; signOutNow = async (...a) => { VA = null; return _so(...a); }; }
if (S.me && S.booted) render();
