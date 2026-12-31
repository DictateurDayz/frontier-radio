// Changer ce numéro à chaque mise à jour de l'appli.
const CACHE = 'frontier-radio-4'
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'discord.js', 'manifest.webmanifest', 'emblem.png', 'icon-180.png', 'icon-512.png',
    ...[400, 500, 600, 700].flatMap(w => [`bj-${w}.woff2`, `bj-ext-${w}.woff2`])]

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('frontier-radio-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)))
})
