// Public shell assets only. Each scope maintains its own version and cache.
const base = self.registration.scope
const prefix = 'sphere-static-' + new URL(base).pathname + '-'
const version = prefix + '__BUILD__'
const shell = ['index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'].map(
  (x) => new URL(x, base).href
)
const sources = new Map()
function record(clientId, via) {
  if (!clientId) return
  if (sources.size >= 64) sources.delete(sources.keys().next().value)
  sources.set(clientId, via)
}
self.addEventListener('install', (ev) =>
  ev.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(shell)
      await self.skipWaiting()
    })()
  )
)
self.addEventListener('activate', (ev) =>
  ev.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k)))
      await self.clients.claim()
    })()
  )
)
self.addEventListener('message', (ev) => {
  if (ev.data !== 'sphere:readiness' || !ev.ports?.[0]) return
  ev.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      const found = await Promise.all(shell.map((url) => cache.match(url)))
      ev.ports[0].postMessage({
        ready: found.filter((r) => r?.ok).length,
        required: shell.length,
        via: sources.get(ev.source?.id) || 'unknown'
      })
    })()
  )
})
self.addEventListener('fetch', (ev) => {
  const req = ev.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  url.hash = ''
  url.search = ''
  const target = url.href === base ? shell[0] : url.href
  if (!shell.includes(target)) return
  ev.respondWith(
    (async () => {
      if (target === shell[0]) {
        try {
          const response = await fetch(req)
          if (response.ok) {
            record(ev.resultingClientId, 'network')
            return response
          }
          if (response.status < 500) return response
        } catch {}
      }
      const cache = await caches.open(version)
      const copy = await cache.match(target)
      if (copy && target === shell[0]) record(ev.resultingClientId, 'cache')
      return copy || fetch(req)
    })()
  )
})
