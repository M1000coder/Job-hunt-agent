// Offline app shell cache (same-origin files only; job data stays in localStorage)
const CACHE='job-hunt-agent-v3';
const FILES=['./','index.html','style.css','i18n.js','core.js','pro.js','formats.js','app.js','manifest.webmanifest','assets/hero.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
