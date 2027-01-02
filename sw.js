/* GTArge service worker: offline spelen na het eerste bezoek (de muziek van Radio Arge. wordt niet in de cache gezet: te groot) */
const CACHE = 'gtarge-v49-test';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'assets/arge-logo.svg', 'assets/arge-logo-pixel.png', 'assets/title-gtarge-nieuw.svg',
  'assets/title-gtarge.png', 'assets/logo-spotify.png', 'assets/logo-youtube.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png',
  'icons/favicon-64.png', 'assets/sfx/pack.json', 'assets/sfx/pack.bin', 'fonts/jersey-15-latin-400-normal.woff2',
  'fonts/jersey-10-latin-400-normal.woff2', 'js/core.js', 'js/argelogo.js', 'js/audio.js', 'js/nieuw_publiek.js', 'js/sprites.js', 'js/maps.js', 'js/content.js',
  'js/game.js', 'js/extras.js', 'js/nieuw_acties.js', 'js/nieuw_campus.js', 'js/nieuw_fietsen.js', 'js/nieuw_uitgaan.js', 'js/nieuw_voetbal.js', 'js/nieuw_ijshockey.js', 'js/nieuw_schotel.js', 'js/nieuw_uitreis.js', 'js/nieuw_optreden.js', 'js/r3d_o13.js', 'js/nieuw_snooker.js', 'js/nieuw_vaart.js', 'js/nieuw_dans.js', 'js/missions.js',
  'js/tracks.js', 'js/radio.js', 'js/render.js', 'js/vendor/three.min.js', 'js/r3d_tex.js', 'js/r3d_geo.js', 'js/r3d_toon.js', 'js/r3d_tilly.js',
  'js/r3d_eindje.js', 'js/r3d_uitgaan.js', 'js/r3d_voetbal.js', 'js/r3d_ijs.js', 'js/r3d_rand.js', 'js/r3d_stad.js', 'js/r3d_world.js', 'js/r3d.js', 'js/r3d_dyn.js', 'js/r3d_people.js', 'js/r3d_cars.js',
  'js/roads.js', 'js/city_kets.js', 'js/city_tilly.js', 'js/city_eindje.js', 'js/argewinkel.js', 'js/ui.js', 'js/feel.js', 'js/main.js'];
/* elk bestand apart: ontbreekt er een (bijvoorbeeld het geluidspakket), dan werkt offline spelen voor de rest gewoon */
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^gtarge-v/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // muziek (en alle 'Range'-verzoeken van audio/video) gaan rechtstreeks naar het netwerk
  if (req.headers.has('range') || /\/assets\/music\//.test(req.url)) return;
  // netwerk eerst (altijd de nieuwste versie), cache als terugvaloptie
  e.respondWith(fetch(req).then((r) => { if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; }).catch(() => caches.match(req)));
});
