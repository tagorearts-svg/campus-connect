/* The college video (campus.mp4, silent). The welcome card shows the name for 3 seconds,
   then the video plays to the end, and repeats. The sign-in page plays it under the logo. To change it, replace campus.mp4. */
(() => {
  const NAME_MS = 3000;
  const skip = () => matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData;
  const make = () => { const v = document.createElement("video"); v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "none"; v.setAttribute("aria-hidden", "true"); v.disablePictureInPicture = true; return v; };
  let player, box, showing = false, timer;   /* one player for the dashboard, so it carries on where it left off */
  const play = v => { if (!v.src) v.src = "campus.mp4"; v.play()?.catch(() => {}); };
  const hide = () => { showing = false; box?.classList.remove("show"); };
  /* name first, then the whole video; when it ends, the name again */
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!box?.isConnected || skip()) return; if (document.hidden) return later(); showing = true; play(player); }, NAME_MS); };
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
      box = document.createElement("div"); box.className = "cv on-hero"; box.appendChild(player); hero.appendChild(box);
      if (showing) { box.classList.add("show"); play(player); } else later();   /* a refresh of the same page keeps the video on */
    }
    const foot = document.querySelector(".login .login-brand .login-foot");
    if (foot && !foot.parentNode.querySelector(".cv")) {
      const b = document.createElement("div"), v = make(); b.className = "cv on-login"; v.loop = true; v.poster = "campus-poster.jpg"; b.appendChild(v);
      foot.parentNode.insertBefore(b, foot); if (!skip()) { v.autoplay = true; play(v); }
    }
  };
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", () => { const v = document.querySelector(".cv.on-login video") || (showing && player); if (!v) return; if (document.hidden) v.pause(); else if (!skip()) play(v); });
  place();
})();
