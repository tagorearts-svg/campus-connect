/* ================= Scholarships, placements and internships =================
   Staff post them; everyone signed in can read and apply through the link. */
const OPP_KINDS = ["Scholarship", "Placement", "Internship"];
const oppStaff = () => ["admin", "hod", "faculty", "office"].includes(S.me.role);
const oppLink = v => (/^https:\/\/[^\s"'<>]+$/i.test(String(v || "").trim()) ? String(v).trim() : null);
const oppOpen = o => !o.last_date || o.last_date >= TODAY;

async function oppLoad() { S.data.opps = await q(sb.from("opportunities").select("*").order("created_at", { ascending: false }).limit(200)) || []; }
function oppCard(o) {
  const url = oppLink(o.link), open = oppOpen(o);
  return `<article class="ts-item"><div class="ts-item-h"><div><small>${esc(o.kind)}${o.organisation ? " · " + esc(o.organisation) : ""}</small><b>${esc(o.title)}</b></div></div>
    <div class="ts-chips"><span>${!o.last_date ? "No last date" : open ? "Apply by " + fmtDate(o.last_date) : "Closed " + fmtDate(o.last_date)}</span></div>
    ${o.eligibility ? `<p class="opp-p"><b>Who can apply:</b> ${esc(o.eligibility)}</p>` : ""}${o.details ? `<p class="opp-p">${esc(o.details)}</p>` : ""}
    <div class="ts-item-f">${url && open ? `<a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Apply / details ↗</a>` : ""}${oppStaff() ? `<button class="btn btn-ghost" data-act="opp-del" data-id="${o.id}">Remove</button>` : ""}</div></article>`;
}
function oppView() {
  const all = S.data.opps || [], kind = OPP_KINDS.includes(S.ui.oppKind) ? S.ui.oppKind : "All";
  const list = all.filter(o => kind === "All" || o.kind === kind);
  const open = list.filter(oppOpen).sort((a, b) => (a.last_date || "9999").localeCompare(b.last_date || "9999")), closed = list.filter(o => !oppOpen(o)).slice(0, 20);
  return `${pageHead("Scholarships & Placements", "Scholarships, jobs and internships for our students.", oppStaff() ? `<button class="btn btn-primary" data-act="opp-new">+ Post new</button>` : "")}
    <div class="ts-sub">${["All", ...OPP_KINDS].map(k => `<button type="button" aria-pressed="${k === kind}" data-act="ui" data-k="oppKind" data-v="${k}">${k}</button>`).join("")}</div>
    ${open.length ? `<div class="ach-grid">${open.map(oppCard).join("")}</div>` : `<section class="card">${empty("Nothing open right now.", "star")}</section>`}
    ${closed.length ? `${pdSec("Closed")}<div class="ach-grid">${closed.map(oppCard).join("")}</div>` : ""}`;
}
ACT["opp-new"] = () => {
  const f = (id, label, html) => `<div class="field"><label for="${id}">${label}</label>${html}</div>`;
  openModal({ title: "Post an opportunity", body: `<div class="stack">
    ${f("opp-kind", "Type", `<select class="input" id="opp-kind">${OPP_KINDS.map(k => `<option>${k}</option>`).join("")}</select>`)}
    ${f("opp-title", "Title", `<input class="input" id="opp-title" maxlength="150">`)}
    ${f("opp-org", "Company or organisation (optional)", `<input class="input" id="opp-org" maxlength="150">`)}
    ${f("opp-who", "Who can apply (optional)", `<input class="input" id="opp-who" maxlength="300" placeholder="Final year B.Com students">`)}
    ${f("opp-last", "Last date to apply (optional)", `<input class="input" id="opp-last" type="date" min="${TODAY}">`)}
    ${f("opp-link", "Apply link (optional)", `<input class="input" id="opp-link" type="url" maxlength="500" placeholder="https://">`)}
    ${f("opp-text", "Details (optional)", `<textarea class="input" id="opp-text" rows="3" maxlength="1500"></textarea>`)}</div>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" data-act="opp-save">Post</button>` });
};
ACT["opp-save"] = async b => {
  const v = id => $("#opp-" + id).value.trim(), title = v("title"), link = v("link");
  if (!title) return toast("Type a title.", "bad");
  if (link && !oppLink(link)) return toast("The link must start with https://", "bad");
  if (v("last") && v("last") < TODAY) return toast("The last date cannot be in the past.", "bad");
  const done = await busyBtn(b);
  try { await q(sb.from("opportunities").insert({ kind: v("kind"), title, organisation: v("org") || null, eligibility: v("who") || null, last_date: v("last") || null, link: link || null, details: v("text") || null }));
    closeModal(); toast("Posted"); await refresh(); }
  catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["opp-del"] = t => confirmBox("Remove this post?", "Students will no longer see it.", "Remove", async () => { try { await q(sb.from("opportunities").delete().eq("id", t.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

const oppCardDash = () => `<a class="card pod-card" href="#opportunities"><span class="pod-ic ach-ic">₹</span><span><b>Scholarships & Placements</b><br><span class="muted">Jobs, internships and scholarships</span></span></a>`;
function oppNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "opportunities"))) return;
  const g = groups.find(x => x[1].some(y => ["events", "circulars", "notices"].includes(y[0]))) || groups[0];
  g[1].push(["opportunities", "Scholarships & Jobs", "star"]);
}
Object.keys(VIEWS).forEach(r => {
  LOAD[r] ||= {}; LOAD[r].opportunities = oppLoad; VIEWS[r].opportunities = oppView; oppNav(r);
  const dash = VIEWS[r].dashboard; if (dash) VIEWS[r].dashboard = (...a) => dash(...a) + oppCardDash();
});
{ const _on = officeNav; officeNav = () => { _on(); oppNav("office"); }; }
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("opportunities");
if (S.booted && S.me) { if (S.me.role === "office") oppNav("office"); rerender(); }
