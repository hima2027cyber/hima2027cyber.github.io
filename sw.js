// يستقبل إشعارات FCM لما التطبيق يكون مقفول خالص ويطلّعها كإشعار نظام
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyBu3v5nJ236JWYY1PhpbAi6wQC7Siu4A5M",authDomain:"sohba-978a4.firebaseapp.com",projectId:"sohba-978a4",storageBucket:"sohba-978a4.firebasestorage.app",messagingSenderId:"895276233738",appId:"1:895276233738:web:3da3c9f0f12b6c5b785bf3"});
try{
  const messaging=firebase.messaging();
  messaging.onBackgroundMessage(p=>{
    const n=p.notification||{},d=p.data||{};
    self.registration.showNotification(n.title||"شلة",{body:n.body||"",icon:"icon-192.png",badge:"icon-192.png",data:d,tag:d.tag||"shilla"});
  });
}catch(e){}
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(clients.matchAll({type:"window"}).then(list=>{
    for(const c of list) if("focus" in c) return c.focus();
    return clients.openWindow(url);
  }));
});

// opens from the phone's copy, then refreshes it in the background
const CACHE="shilla-v18",FILES=["./","index.html","ludo.html","logo.webp","game-ui.js","bricks.html","domino.html","stack.html"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||u.pathname.includes("/__/"))return;
  e.respondWith(caches.open(CACHE).then(async c=>{const key=u.origin+u.pathname,hit=await c.match(key);
    const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():clients.openWindow("./")))});
