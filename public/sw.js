/*
 * Service worker „Acasă cu nou-născutul”.
 * - Pagina de semne de alarmă, pagina principală și pagina offline sunt salvate la instalare.
 * - Paginile vizitate sunt salvate pentru consultare offline (strategie: rețea întâi, apoi cache).
 * - Zona de administrare și API-ul nu sunt niciodată salvate.
 */
const VERSIUNE = 'acasa-v1';
const ESENTIALE = ['/', '/semne-de-alarma', '/offline', '/manifest.webmanifest', '/pictograma.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIUNE).then((c) => c.addAll(ESENTIALE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSIUNE).map((x) => caches.delete(x)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (r.ok) caches.open(VERSIUNE).then((c) => c.put(req, r.clone()));
          return r;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/offline'))),
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/') || /\.(?:css|js|woff2|png|svg)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((r) => {
            if (r.ok) caches.open(VERSIUNE).then((c) => c.put(req, r.clone()));
            return r;
          }),
      ),
    );
  }
});
