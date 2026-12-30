self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<meta charset="utf-8"><h2 dir="rtl" style="text-align:center;margin-top:40vh">مفيش نت، حاول تاني</h2>',
    {headers: {'Content-Type': 'text/html; charset=utf-8'}})));
});
