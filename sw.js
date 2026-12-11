/* Service worker: simpan semua file aplikasi agar bisa dibuka tanpa internet. Audio qari tidak disimpan di sini. */
var CACHE = 'hafalan-quran-v1.1';
var FILES = ['./', 'index.html', 'style.css', 'app.js', 'data/quran.js', 'font/amiri-quran-arabic-400-normal.woff2',
  'img/logo-krn.png', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // audio everyayah.com langsung ke internet
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
