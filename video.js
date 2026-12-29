/* The college video (campus.mp4). The welcome card shows the name for 3 seconds,
   then the video plays to the end, and repeats.
   It has a sound button. Phones may refuse to start a video with sound, so it then starts muted. The sign-in page plays it under the logo. To change it, replace campus.mp4. */
(() => {
  const NAME_MS = 3000;
  const skip = () => matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData;
  const make = () => { const v = document.createElement("video"); v.muted = v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "none"; v.disablePictureInPicture = true; return v; };
  let player, box, showing = false, timer;   /* one player for the dashboard, so it carries on where it left off */
  const play = v => { if (!v.src) v.src = "campus.mp4?v=2"; v.play()?.catch(() => { if (!v.muted) { v.muted = true; v.play()?.catch(() => {}); } }); };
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
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", () => { const v = document.querySelector(".cv.on-login video") || (showing && player); if (!v) return; if (document.hidden) v.pause(); else if (!skip()) play(v); });
  place();
})();
