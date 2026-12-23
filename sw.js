/* Service worker — hanya untuk ASET statis (cache-dulu + segarkan di latar) dan cadangan offline.
   Panggilan API Google Apps Script TIDAK PERNAH di-cache. Naikkan VERSI setiap rilis. */
const VERSI = 'ppg-v1.1.0';
const ASET = ['./', './index.html', './manifest.json', './css/style.css?v=1.1.0', './js/config.js?v=1.1.0', './js/ikon.js?v=1.1.0', './js/core.js?v=1.1.0', './js/charts.js?v=1.1.0',
  './js/hal-dashboard.js?v=1.1.0', './js/hal-generus.js?v=1.1.0', './js/hal-belajar.js?v=1.1.0', './js/hal-jurnal-raport.js?v=1.1.0', './js/hal-komunikasi.js?v=1.1.0', './js/hal-admin.js?v=1.1.0', './js/hal-forum-sarpras.js?v=1.1.0',
  './js/app.js?v=1.1.0', './js/mulai.js?v=1.1.0', './icons/icon-192.png', './icons/icon-512.png',
  './fonts/plus-jakarta-sans-latin-400-normal.woff2', './fonts/plus-jakarta-sans-latin-500-normal.woff2', './fonts/plus-jakarta-sans-latin-600-normal.woff2', './fonts/plus-jakarta-sans-latin-700-normal.woff2',
  './fonts/amiri-arabic-400-normal.woff2', './fonts/amiri-arabic-700-normal.woff2', './fonts/amiri-latin-400-normal.woff2', './fonts/amiri-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;                    // GAS, Google Sign-In, dll: langsung ke jaringan
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('./index.html'))); return; }   // navigasi: jaringan-dulu, cadangan offline
  if (u.pathname.endsWith('/js/config.js')) { e.respondWith(fetch(r).then(res => { if (res.ok) caches.open(VERSI).then(c => c.put(r, res.clone())); return res; }).catch(() => caches.match(r))); return; }   // config.js: jaringan-dulu (URL GAS tak boleh basi)
  e.respondWith(caches.match(r).then(hit => {
    const jaringan = fetch(r).then(res => { if (res.ok) caches.open(VERSI).then(c => c.put(r, res.clone())); return res; }).catch(() => hit);
    return hit || jaringan;                                                           // aset: cache-dulu, segarkan di latar
  }));
});
