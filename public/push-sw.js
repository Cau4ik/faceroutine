// Loaded into the generated service worker via workbox.importScripts.
self.addEventListener('push', (event) => {
  let d = { title: 'FaceRoutine', body: '' }
  try {
    d = event.data ? event.data.json() : d
  } catch {}
  event.waitUntil(
    self.registration.showNotification(d.title, { body: d.body, icon: 'pwa-192x192.png', badge: 'pwa-64x64.png', tag: 'faceroutine-' + d.title }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))),
  )
})
