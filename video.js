/* The college video (campus.mp4). The welcome card shows the name for 3 seconds,
   then the video plays to the end, and repeats.
   It has a sound button. Phones may refuse to start a video with sound, so it then starts muted. The sign-in page plays it under the logo. To change it, replace campus.mp4. */
(() => {
  const NAME_MS = 3000;
  const skip = () => matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData;
  const make = () => { const v = document.createElement("video"); v.muted = v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "none"; v.disablePictureInPicture = true; return v; };
  let player, box, showing = false, timer;   /* one player for the dashboard, so it carries on where it left off */
  /* The admin's own upload, if there is one; otherwise the video that came with the app. */
  const BUCKET = "campus-media", PATH = "welcome/video.mp4", BUILT_IN = "campus.mp4?v=2";
  const uploaded = () => { try { return sb.storage.from(BUCKET).getPublicUrl(PATH).data.publicUrl; } catch { return ""; } };
  const load = v => {
    if (v.src) return;
    const own = uploaded(); v.src = own || BUILT_IN;
    if (own) v.addEventListener("error", () => { v.src = BUILT_IN; v.play()?.catch(() => {}); }, { once: true });
  };
  const play = v => { load(v); v.play()?.catch(() => { if (!v.muted) { v.muted = true; v.play()?.catch(() => {}); } }); };
  const KEY = "tc-video-muted";
  const wantsSound = () => { try { return localStorage.getItem(KEY) !== "1"; } catch { return true; } };
  const soundButton = v => {
    const b = document.createElement("button"); b.type = "button"; b.className = "cv-snd";
    const label = () => { b.textContent = v.muted ? "\u{1F507} Sound on" : "\u{1F50A} Mute"; b.setAttribute("aria-label", v.muted ? "Turn the video sound on" : "Mute the video"); };
    b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); v.muted = !v.muted; try { localStorage.setItem(KEY, v.muted ? "1" : "0"); } catch {} if (v.paused) play(v); label(); });
    v.addEventListener("volumechange", label); v.addEventListener("playing", label); label();   /* "playing" too: loading the file can drop the volume event */
    return b;
  };
  const hide = () => { showing = false; box?.classList.remove("show"); };
  /* name first, then the whole video; when it ends, the name again */
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!box?.isConnected || skip()) return; if (document.hidden) return later(); showing = true; player.muted = !wantsSound(); play(player); }, NAME_MS); };
  const place = () => {
    const hero = document.querySelector(".pd-hero");
    if (!hero && showing) { hide(); player.pause(); }              /* left the dashboard */
    if (!hero) clearTimeout(timer);
    if (hero && !hero.querySelector(".cv")) {
      if (!player) {
        player = make();
        player.addEventListener("playing", () => { if (showing) box.classList.add("show"); });
        player.addEventListener("ended", () => { hide(); later(); });
      }
      box = document.createElement("div"); box.className = "cv on-hero"; box.append(player, soundButton(player)); hero.appendChild(box);
      if (showing) { box.classList.add("show"); play(player); } else later();   /* a refresh of the same page keeps the video on */
    }
    const foot = document.querySelector(".login .login-brand .login-foot");
    if (foot && !foot.parentNode.querySelector(".cv")) {
      const b = document.createElement("div"), v = make(); b.className = "cv on-login"; v.loop = true; v.poster = "campus-poster.jpg"; b.append(v, soundButton(v));
      foot.parentNode.insertBefore(b, foot); if (!skip()) { v.autoplay = true; play(v); }
    }
  };
  /* ---------- Admin page: change the video ---------- */
  const MAX_MB = 50;
  const forget = () => { player?.pause(); player = null; showing = false; clearTimeout(timer); };   /* so the dashboard loads the new one */
  LOAD.admin.welcomevideo = async () => {
    const url = uploaded(); let own = false;
    try { own = !!url && (await fetch(url, { method: "HEAD", cache: "no-store" })).ok; } catch {}
    S.data.wv = { own, src: own ? url + "?t=" + Date.now() : BUILT_IN };
  };
  VIEWS.admin.welcomevideo = () => {
    const w = S.data.wv || { own: false, src: BUILT_IN };
    return pageHead("Welcome Video", "The video on the sign-in page and the dashboard.")
      + card(w.own ? "Now showing: your upload" : "Now showing: the original college video",
        `<video class="wv-prev" src="${w.src}" controls playsinline preload="metadata"></video>
         ${w.own ? `<div><button class="btn btn-ghost" data-act="wv-remove">Go back to the original video</button></div>` : ""}`)
      + card("Upload a new video",
        `<div class="stack"><label class="field"><span>Video file (MP4, up to ${MAX_MB} MB)</span><input type="file" id="wv-file" accept="video/mp4,.mp4"></label>
         <div class="alert info">${icon("info")}<div><p>Anyone can watch this video, even without signing in. A small file is best: every viewing counts against the college's monthly data limit.</p></div></div>
         <div><button class="btn btn-primary" data-act="wv-upload">${icon("upload")} Upload video</button></div></div>`);
  };
  ACT["wv-upload"] = async btn => {
    const f = document.getElementById("wv-file")?.files[0];
    if (!f) return toast("Choose a video first.", "bad");
    if (!(f.type === "video/mp4" || /\.mp4$/i.test(f.name))) return toast("Please choose an MP4 video.", "bad");
    if (f.size > MAX_MB * 1048576) return toast(`This video is ${Math.ceil(f.size / 1048576)} MB. The limit is ${MAX_MB} MB.`, "bad");
    const done = await busyBtn(btn);
    try {
      const { error } = await sb.storage.from(BUCKET).upload(PATH, f, { upsert: true, contentType: "video/mp4", cacheControl: "300" });
      if (error) throw error;
      forget(); toast("Video uploaded. Others see it within a few minutes."); await refresh();
    } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
  };
  ACT["wv-remove"] = () => confirmBox("Use the original video?", "Your uploaded video will be deleted.", "Delete upload", async () => {
    try {
      const { data, error } = await sb.storage.from(BUCKET).remove([PATH]);
      if (error) throw error; if (!data?.length) throw new Error("The video could not be deleted.");
      closeModal(); forget(); toast("Back to the original video"); refresh();
    } catch (e) { toast(errMsg(e), "bad"); }
  });
  NAV.admin[0][1].push(["welcomevideo", "Welcome Video", "star"]);
  ERP_GROUPS.find(g => g[0] === "Events & Circulars")?.[2].push("welcomevideo");
  if (S.booted && S.me) rerender();

  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", () => { const v = document.querySelector(".cv.on-login video") || (showing && player); if (!v) return; if (document.hidden) v.pause(); else if (!skip()) play(v); });
  place();
})();
