/* The college video (campus.mp4). The welcome card shows the name for 3 seconds,
   then the video plays to the end, and repeats.
   Touching the video shows a small sound button. Phones may refuse to start a video with sound, so it then starts muted. The sign-in page plays it under the logo. To change it, replace campus.mp4. */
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
  const ICON_ON = '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>', ICON_OFF = '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>';
  const soundButton = v => {
    const b = document.createElement("button"); b.type = "button"; b.className = "cv-snd";
    const label = () => { b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v.muted ? ICON_OFF : ICON_ON}</svg>`; b.setAttribute("aria-label", v.muted ? "Turn the video sound on" : "Mute the video"); };
    b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); v.muted = !v.muted; try { localStorage.setItem(KEY, v.muted ? "1" : "0"); } catch {} if (v.paused) play(v); label(); });
    v.addEventListener("volumechange", label); v.addEventListener("playing", label); label();   /* "playing" too: loading the file can drop the volume event */
    return b;
  };
  /* touch the video: the button appears for a few seconds */
  document.addEventListener("click", e => {
    const c = e.target.closest?.(".clgv"); if (!c) return;
    c.classList.add("touched"); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove("touched"), 3000);
  });
  /* "Remove video" leaves a tiny marker picture beside the video; while it is there, no video is shown anywhere. */
  const OFF = "welcome/off.png";
  let off = null;                                   /* null until checked */
  const checkOff = async () => {
    try { const u = sb.storage.from(BUCKET).getPublicUrl(OFF).data.publicUrl; off = (await fetch(u + "?t=" + Date.now(), { method: "HEAD", cache: "no-store" })).ok; }
    catch { off = false; }
    if (off) document.querySelectorAll(".clgv").forEach(c => c.remove());
    place();
  };
  /* scrolled out of sight: stop the video, so the phone is not busy playing it while you read */
  const away = new WeakSet();
  const sight = window.IntersectionObserver ? new IntersectionObserver(list => list.forEach(e => {
    const v = e.target.querySelector("video"); if (!v) return;
    if (!e.isIntersecting) { away.add(v); v.pause(); }
    else if (away.delete(v) && (v !== player || showing) && !document.hidden && !skip()) play(v);
  }), { threshold: 0.2 }) : null;
  const hide = () => { showing = false; box?.classList.remove("show"); };
  /* name first, then the whole video; when it ends, the name again */
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!box?.isConnected || skip()) return; if (document.hidden) return later(); showing = true; player.muted = !wantsSound(); if (!away.has(player)) play(player); }, NAME_MS); };
  const place = () => {
    if (off !== false) return;
    const hero = document.querySelector(".pd-hero");
    if (!hero && showing) { hide(); player.pause(); }              /* left the dashboard */
    if (!hero) clearTimeout(timer);
    if (hero && !hero.querySelector(".clgv")) {
      if (!player) {
        player = make();
        player.addEventListener("playing", () => { if (showing) box.classList.add("show"); });
        player.addEventListener("ended", () => { hide(); later(); });
      }
      box = document.createElement("div"); box.className = "clgv on-hero"; box.append(player, soundButton(player)); hero.appendChild(box); away.delete(player); sight?.observe(hero);
      if (showing) { box.classList.add("show"); play(player); } else later();   /* a refresh of the same page keeps the video on */
    }
    const foot = document.querySelector(".login .login-brand .login-foot");
    if (foot && !foot.parentNode.querySelector(".clgv")) {
      const b = document.createElement("div"), v = make(); b.className = "clgv on-login"; v.loop = true; v.poster = "campus-poster.jpg"; b.append(v, soundButton(v));
      foot.parentNode.insertBefore(b, foot); sight?.observe(b); if (!skip()) { v.autoplay = true; play(v); }
    }
  };
  /* ---------- Admin page: change the video ---------- */
  const MAX_MB = 50;
  const forget = () => { player?.pause(); player = null; showing = false; clearTimeout(timer); };   /* so the dashboard loads the new one */
  LOAD.admin.welcomevideo = async () => {
    const url = uploaded(); let own = false;
    try { own = !!url && (await fetch(url, { method: "HEAD", cache: "no-store" })).ok; } catch {}
    await checkOff();
    S.data.wv = { own, off, src: own ? url + "?t=" + Date.now() : BUILT_IN };
  };
  VIEWS.admin.welcomevideo = () => {
    const w = S.data.wv || { own: false, src: BUILT_IN };
    return pageHead("Welcome Video", "The video on the sign-in page and the dashboard.")
      + card(w.off ? "The video is removed" : w.own ? "Now showing: your upload" : "Now showing: the original college video",
        `<div class="stack">${w.off ? `<p class="muted" style="margin:0">No video is shown on the sign-in page or the dashboard.</p><div><button class="btn btn-primary" data-act="wv-show">Show the video again</button></div>`
          : `<video class="wv-prev" src="${w.src}" poster="campus-poster.jpg" controls playsinline preload="metadata"></video>
             <div class="row"><button class="btn btn-ghost" data-act="wv-off">Remove video</button>${w.own ? `<button class="btn btn-ghost" data-act="wv-remove">Delete my upload and use the original</button>` : ""}</div>`}</div>`)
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
      await sb.storage.from(BUCKET).remove([OFF]);   /* uploading a video shows it again */
      forget(); toast("Video uploaded. Others see it within a few minutes."); await refresh();
    } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
  };
  ACT["wv-off"] = () => confirmBox("Remove the video?", "It will no longer show on the sign-in page or the dashboard. You can bring it back here.", "Remove video", async () => {
    try {
      const bytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="), c => c.charCodeAt(0));
      const dot = new Blob([bytes], { type: "image/png" });
      const { error } = await sb.storage.from(BUCKET).upload(OFF, dot, { upsert: true, contentType: "image/png", cacheControl: "60" });
      if (error) throw error;
      closeModal(); forget(); toast("Video removed"); refresh();
    } catch (e) { toast(errMsg(e), "bad"); }
  });
  ACT["wv-show"] = async btn => {
    const done = await busyBtn(btn);
    try {
      const { data, error } = await sb.storage.from(BUCKET).remove([OFF]);
      if (error) throw error; if (!data?.length) throw new Error("The video could not be switched on.");
      forget(); toast("The video is showing again"); await refresh();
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
  document.addEventListener("visibilitychange", () => { const v = document.querySelector(".clgv.on-login video") || (showing && player); if (!v) return; if (document.hidden) v.pause(); else if (!skip() && !away.has(v)) play(v); });
  checkOff();
})();
