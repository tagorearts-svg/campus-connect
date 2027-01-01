/* Tagore Connect service worker: caches the app shell so it opens fast and installs like an app.
   Data from Supabase is never cached, so people always see live attendance, marks and fees. */
const CACHE = "tc-shell-v181";
const SHELL = ["./", "index.html", "app.js", "erp.js", "library.js", "payslip.js", "podcast.js", "achieve.js", "opps.js", "papers.js", "alerts.js", "edu.js", "results.js", "tests.js", "logins.js", "chat.js", "viewas.js", "staffrep.js", "campus.jpg", "video-cover.jpg", "features.css", "theme.css", "effects.css", "effects.js", "video.js", "studsearch.js", "campus-poster.jpg", "config.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.endsWith("supabase.co")) return; // live data: network only
  if (u.pathname.endsWith(".mp4")) return; // video: let the browser stream it
  if (u.origin === location.origin) {
    // Network first, so updates appear right away; fall back to cache when offline.
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
  } else {
    // Fonts and libraries from CDNs: cache first.
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; })));
  }
});

/* Push notifications sent from the college (Send Alert) */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Tagore Connect", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Tagore Connect", { body: d.body || "", icon: "icons/icon-192.png", badge: "icons/favicon-32.png", data: { url: d.url || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => { const c = cs[0]; if (c) return c.focus(); return self.clients.openWindow((e.notification.data && e.notification.data.url) || "./"); }));
});
