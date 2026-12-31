// opens from the phone's copy, then refreshes it in the background
const CACHE="shilla-v15",FILES=["./","index.html","ludo.html","logo.webp","game-ui.js","bricks.html","domino.html","stack.html"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||u.pathname.includes("/__/"))return;
  e.respondWith(caches.open(CACHE).then(async c=>{const key=u.origin+u.pathname,hit=await c.match(key);
    const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():clients.openWindow("./")))});
