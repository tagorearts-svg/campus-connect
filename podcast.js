/* ================= Tagore Vox: the college podcast on Spotify ================= */
const POD_URL = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(episode|show)\/([A-Za-z0-9]{10,40})/;
const podParse = v => { const m = String(v || "").match(POD_URL); return m ? { kind: m[1], id: m[2], url: `https://open.spotify.com/${m[1]}/${m[2]}` } : null; };
async function podLoad() { S.data.pods = await q(sb.from("podcasts").select("*").order("created_at", { ascending: false })); }
function podView() {
  const admin = S.me.role === "admin";
  const list = (S.data.pods || []).map(p => { const s = podParse(p.spotify_url); if (!s) return "";
    return `<section class="card stack"><h3 style="margin:0">${esc(p.title)}</h3>${p.description ? `<p class="muted" style="margin:0">${esc(p.description)}</p>` : ""}
      <iframe class="pod-frame" src="https://open.spotify.com/embed/${s.kind}/${s.id}" title="${esc(p.title)}" height="${s.kind === "show" ? 352 : 152}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
      <div class="row" style="flex-wrap:wrap"><a class="btn btn-primary" href="${s.url}" target="_blank" rel="noopener">Open in Spotify</a>${admin ? `<button class="btn btn-ghost" data-act="pod-del" data-id="${p.id}">Remove</button>` : ""}</div></section>`; }).join("");
  const form = admin ? `<section class="card stack"><h3 style="margin:0">Add an episode</h3>
    <div class="field"><label for="pod-u">Spotify link</label><input class="input" id="pod-u" type="url" placeholder="https://open.spotify.com/episode/…"></div>
    <div class="field"><label for="pod-t">Title</label><input class="input" id="pod-t" maxlength="200"></div>
    <div class="field"><label for="pod-d">About this episode (optional)</label><textarea class="input" id="pod-d" rows="3" maxlength="1000"></textarea></div>
    <button class="btn btn-primary" data-act="pod-add">Add episode</button></section>` : "";
  return pageHead("Tagore Vox", "Our college podcast on Spotify.") + (list || `<section class="card">${empty("No episodes yet.", "star")}</section>`) + form;
}
ACT["pod-add"] = async t => {
  const s = podParse($("#pod-u").value), title = $("#pod-t").value.trim();
  if (!s) return toast("Paste a Spotify episode or show link.", "bad");
  if (!title) return toast("Type a title for the episode.", "bad");
  const done = await busyBtn(t);
  try { await q(sb.from("podcasts").insert({ title, description: $("#pod-d").value.trim() || null, spotify_url: s.url })); toast("Episode added"); await refresh(); }
  catch (e) { done(); toast(errMsg(e), "bad"); }
};
ACT["pod-del"] = t => confirmBox("Remove this episode?", "It will disappear from the app. It stays on Spotify.", "Remove", async () => { try { await q(sb.from("podcasts").delete().eq("id", t.dataset.id)); toast("Episode removed"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });

const POD_PAGE = ["podcasts", "Tagore Vox", "star"];
function podNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "podcasts"))) return;
  const g = groups.find(x => x[1].some(y => ["events", "circulars", "notices"].includes(y[0]))) || groups[0];
  g[1].push(POD_PAGE);
}
const podCard = () => `<a class="card pod-card" href="#podcasts"><span class="pod-ic">▶</span><span><b>Tagore Vox</b><br><span class="muted">Listen to our college podcast</span></span></a>`;
Object.keys(VIEWS).forEach(r => {
  LOAD[r] ||= {}; LOAD[r].podcasts = podLoad; VIEWS[r].podcasts = podView; podNav(r);
  const dash = VIEWS[r].dashboard; if (dash) VIEWS[r].dashboard = (...a) => dash(...a) + podCard();
});
{ const _on = officeNav; officeNav = () => { _on(); podNav("office"); }; }
if (typeof BK_TABLES !== "undefined") BK_TABLES.push("podcasts");
if (S.booted && S.me) { if (S.me.role === "office") podNav("office"); rerender(); }
