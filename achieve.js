/* ================= Student achievements =================
   Students submit, staff approve; approved ones are visible to everyone signed in. */
const ACH_CATS = ["Academics", "Sports", "Cultural", "Technical", "Social service", "Other"];
const ACH_LEVELS = ["College", "District", "State", "National", "International"];
const achStaff = () => ["admin", "hod", "faculty"].includes(S.me.role);

async function achLoad() {
  const rows = await q(sb.from("achievements").select("*").order("event_date", { ascending: false }).limit(200)) || [];
  /* photos are private, so each one needs a short-lived link */
  const paths = rows.map(a => a.photo_path).filter(Boolean), urls = {};
  if (paths.length) try { const { data } = await sb.storage.from("photos").createSignedUrls(paths, 3600); (data || []).forEach(d => { if (d.signedUrl) urls[d.path] = d.signedUrl; }); } catch (e) { console.warn(e); }
  S.data.ach = rows; S.data.achUrls = urls;
}
function achCard(a) {
  const url = S.data.achUrls?.[a.photo_path], wait = a.status === "pending";
  const photo = achStaff() || a.person_id === S.me.id ? `<label class="btn btn-ghost btn-sm">${a.photo_path ? "Change photo" : "Add photo"}<input type="file" hidden accept="image/*" data-change="ach-photo" data-id="${a.id}"></label>` : "";
  const actions = photo + (achStaff() && wait ? `<button class="btn btn-primary btn-sm" data-act="ach-ok" data-id="${a.id}">Approve</button><button class="btn btn-ghost btn-sm" data-act="ach-no" data-id="${a.id}">Not approve</button>` : "")
    + (achStaff() || (a.person_id === S.me.id && a.status !== "approved") ? `<button class="btn btn-ghost btn-sm" data-act="ach-del" data-id="${a.id}">Remove</button>` : "");
  return `<article class="ach">${url ? `<img src="${esc(url)}" alt="${esc(a.title)}" loading="lazy">` : ""}<div class="ach-b">
    <div class="ts-chips"><span>${esc(a.category)}</span><span>${esc(a.level)} level</span></div>
    <b>${esc(a.title)}</b><div class="ach-who">${esc(a.student_name)}${a.section_id ? `<small>${esc(sectionLabel(a.section_id))}</small>` : ""}</div>
    ${a.details ? `<p>${esc(a.details)}</p>` : ""}<small class="faint">${fmtDate(a.event_date)}</small>
    ${a.status !== "approved" ? badge(wait ? "Waiting for approval" : "Not approved", wait ? "warn" : "bad") : ""}
    ${actions ? `<div class="row">${actions}</div>` : ""}</div></article>`;
}
function achView() {
  const all = S.data.ach || [], cat = ACH_CATS.includes(S.ui.achCat) ? S.ui.achCat : "All";
  const review = all.filter(a => a.status === "pending" && (achStaff() || a.person_id === S.me.id));
  const mine = all.filter(a => a.status === "rejected" && a.person_id === S.me.id);
  const done = all.filter(a => a.status === "approved" && (cat === "All" || a.category === cat));
  const add = achStaff() || S.me.role === "student" ? `<button class="btn btn-primary" data-act="ach-new">+ Add achievement</button>` : "";
  const grid = l => `<div class="ach-grid">${l.map(achCard).join("")}</div>`;
  return `${pageHead("Achievements", "What our students have won and done.", add)}
    ${review.length ? `${pdSec(achStaff() ? `Waiting for approval (${review.length})` : "Waiting for approval")}${grid(review)}` : ""}
    ${mine.length ? `${pdSec("Not approved")}${grid(mine)}` : ""}
    <div class="ts-sub">${["All", ...ACH_CATS].map(c => `<button type="button" aria-pressed="${c === cat}" data-act="ui" data-k="achCat" data-v="${c}">${c}</button>`).join("")}</div>
    ${done.length ? grid(done) : `<section class="card">${empty("No achievements here yet.", "star")}</section>`}`;
}

ACT["ach-new"] = () => {
  const f = (id, label, html, hint = "") => `<div class="field"><label for="${id}">${label}</label>${html}${hint ? `<small class="faint">${hint}</small>` : ""}</div>`;
  const opts = l => l.map(x => `<option>${x}</option>`).join("");
  openModal({ title: "Add achievement", body: `<div class="stack">
    ${achStaff() ? f("ach-reg", "Student's register number", `<input class="input" id="ach-reg" inputmode="numeric" maxlength="30">`) : `<p class="muted" style="margin:0">Staff will check it before others can see it.</p>`}
    ${f("ach-title", "Achievement", `<input class="input" id="ach-title" maxlength="150" placeholder="First prize, inter-college quiz">`)}
    ${f("ach-cat", "Category", `<select class="input" id="ach-cat">${opts(ACH_CATS)}</select>`)}
    ${f("ach-level", "Level", `<select class="input" id="ach-level">${opts(ACH_LEVELS)}</select>`)}
    ${f("ach-date", "Date", `<input class="input" id="ach-date" type="date" max="${TODAY}" value="${TODAY}">`)}
    ${f("ach-text", "Details (optional)", `<textarea class="input" id="ach-text" rows="3" maxlength="1000"></textarea>`)}
    ${f("ach-photo", "Photo or certificate (optional)", `<input class="input" id="ach-photo" type="file" accept="image/*">`, "Everyone in the college can see it once approved.")}</div>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" data-act="ach-save">${achStaff() ? "Publish" : "Send for approval"}</button>` });
};
ACT["ach-save"] = async b => {
  const title = $("#ach-title").value.trim(), date = $("#ach-date").value, reg = achStaff() ? $("#ach-reg").value.trim() : null, file = $("#ach-photo").files[0];
  if (achStaff() && !reg) return toast("Type the student's register number.", "bad");
  if (!title) return toast("Type what the achievement is.", "bad");
  if (!date || date > TODAY) return toast("Choose a date that is not in the future.", "bad");
  const done = await busyBtn(b); let path = null;
  try {
    if (file) path = await uploadFile("photos", await achShrink(file));
    await q(sb.from("achievements").insert({ register_no: reg, title, category: $("#ach-cat").value, level: $("#ach-level").value, event_date: date, details: $("#ach-text").value.trim() || null, photo_path: path }));
    closeModal(); toast(achStaff() ? "Achievement published" : "Sent to your staff for approval"); await refresh();
  } catch (e) { if (path) sb.storage.from("photos").remove([path]).catch(() => {}); done(); toast(e.message || errMsg(e), "bad"); }
};
/* phone photos are large, so they are made smaller before upload */
async function achShrink(file) {
  let img; try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new Error("That photo could not be opened. Choose a JPG or PNG picture."); }
  const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); img.close();
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
  return new File([blob], "achievement.jpg", { type: "image/jpeg" });
}
document.addEventListener("change", async e => {
  const t = e.target; if (t.dataset?.change !== "ach-photo" || !t.files[0]) return;
  const a = (S.data.ach || []).find(x => x.id === t.dataset.id); if (!a) return;
  let path = null;
  try {
    toast("Uploading photo…", "info");
    path = await uploadFile("photos", await achShrink(t.files[0]));
    const rows = await q(sb.from("achievements").update({ photo_path: path }).eq("id", a.id).select("id"));
    if (!rows?.length) throw new Error("You cannot change this photo.");
    if (a.photo_path) sb.storage.from("photos").remove([a.photo_path]).catch(() => {});
    toast(achStaff() ? "Photo updated" : "Photo updated. Staff will approve it again."); await refresh();
  } catch (err) { if (path) sb.storage.from("photos").remove([path]).catch(() => {}); toast(err.message || errMsg(err), "bad"); }
});
const achSet = async (id, status, msg) => { try { await q(sb.from("achievements").update({ status }).eq("id", id)); toast(msg); refresh(); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ach-ok"] = b => achSet(b.dataset.id, "approved", "Approved");
ACT["ach-no"] = b => confirmBox("Do not approve this?", "The student will see it as not approved. Others will not see it.", "Not approve", () => { closeModal(); achSet(b.dataset.id, "rejected", "Marked as not approved"); });
ACT["ach-del"] = b => confirmBox("Remove this achievement?", "It will be deleted from the app.", "Remove", async () => { try { await q(sb.from("achievements").delete().eq("id", b.dataset.id)); closeModal(); toast("Removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

const achCardDash = () => `<a class="card pod-card" href="#achievements"><span class="pod-ic ach-ic">★</span><span><b>Student Achievements</b><br><span class="muted">See what our students have won</span></span></a>`;
function achNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "achievements"))) return;
  const g = groups.find(x => x[1].some(y => ["events", "circulars", "notices"].includes(y[0]))) || groups[0];
  g[1].push(["achievements", "Achievements", "star"]);
}
Object.keys(VIEWS).forEach(r => {
  LOAD[r] ||= {}; LOAD[r].achievements = achLoad; VIEWS[r].achievements = achView; achNav(r);
  const dash = VIEWS[r].dashboard; if (dash) VIEWS[r].dashboard = (...a) => dash(...a) + achCardDash();
});
{ const _on = officeNav; officeNav = () => { _on(); achNav("office"); }; }
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("achievements");
if (S.booted && S.me) { if (S.me.role === "office") achNav("office"); rerender(); }
