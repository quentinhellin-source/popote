/* Popote – service worker : app utilisable hors connexion */
const VERSION = 'popote-v4';
const SHELL = ['./', 'index.html', 'js/data.js', 'js/classics.js', 'js/engine.js', 'js/concepts.js', 'js/online.js', 'js/ui.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'popote-img' && k !== 'popote-font').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // App : réseau d'abord (mises à jour), cache si hors ligne
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // Photos des recettes et polices : cache d'abord
  if (/themealdb\.com\/images|upload\.wikimedia\.org|commons\.wikimedia\.org\/wiki\/Special:FilePath|spoonacular\.com\/recipeImages|img\.spoonacular/.test(url.href) || /fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    const bucket = /fonts/.test(url.host) ? 'popote-font' : 'popote-img';
    e.respondWith(caches.open(bucket).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
  }
});
