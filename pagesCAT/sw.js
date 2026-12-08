/* guaitaDictat — service worker (SPDX-License-Identifier: AGPL-3.0-only)
   Copyright (c) 2026 SBS BiM Consulting, Jordi Subirós
   Desa l'app a la memòria cau perquè funcioni sense connexió. */
const VERSION = 'guaitaDictat-0.3.0';
const FILES = ['./', './guaitaDictat.html', './manifest.webmanifest', './HLP%20guaitaDictat-ajuda.html',
  '../icones/icona-180.png', '../icones/icona-192.png', '../icones/icona-512.png', '../icones/icona-512-maskable.png', '../icones/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (req, r) => { if (r.ok && new URL(req.url).origin === location.origin) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; };

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // HTML: primer la xarxa (per rebre versions noves), si no, la memòria cau.
  if (e.request.mode === 'navigate' || /\.html$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(fetch(e.request).then((r) => keep(e.request, r))
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((h) => h || caches.match('./guaitaDictat.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true })
    .then((hit) => hit || fetch(e.request).then((r) => keep(e.request, r))));
});
