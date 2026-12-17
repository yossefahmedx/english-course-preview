/* Kill switch for the old admin worker at /admin/. The admin panel moved to
   https://yossefahmedx.github.io/masry-admin/ . This worker only clears the old
   admin caches and then stays out of the way: it never intercepts requests. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.indexOf('masry-admin-') === 0).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
