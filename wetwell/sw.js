/* sw.js — Wet-Well & Pumping Station Builder offline support (scope: ./wetwell/ only). */
const CACHE = 'wetwell-builder-v9';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './ww-data.js',
  './ww-logic.js',
  './ww-draw.js',
  './ww-3d.js',
  './ww-ui.js',
  './vendor/three.module.min.js',
  './vendor/OrbitControls.js',
  './vendor/LICENSE',
  './vendor/flange-data.js',
  './vendor/pumps-data.js',
  './vendor/pumps-logic.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];
const OWN = new Set(FILES.map((f) => new URL(f, self.registration.scope).href));

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('wetwell-builder-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (!OWN.has(u.origin + u.pathname)) return;
  e.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(e.request))
  );
});
