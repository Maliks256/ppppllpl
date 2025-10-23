// ---------------------------
// service-worker.js (final)
// ---------------------------

const CACHE_NAME = 'btc-splash-v2'; // ubah versinya kalau kamu update file
const ASSETS = [
  './',
  './index.html',
  './tnc.html',
  './bitcoin.png',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Install — cache semua file penting
self.addEventListener('install', event => {
  console.log('[ServiceWorker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[ServiceWorker] Caching assets');
      return cache.addAll(ASSETS);
    })
  );
});

// Activate — hapus cache lama kalau ada
self.addEventListener('activate', event => {
  console.log('[ServiceWorker] Activate');
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('[ServiceWorker] Hapus cache lama:', cache);
            return caches.delete(cache);
          }
        })
      )
    )
  );
});

// Fetch — ambil dari cache dulu, kalau gagal baru fetch online
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Jika file ada di cache → return dari cache
      if (response) return response;

      // Jika tidak → fetch dari internet
      return fetch(event.request)
        .then(networkResponse => {
          // Simpan hasil fetch ke cache untuk offline selanjutnya
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          // fallback optional (misal tampilan offline)
        });
    })
  );
});