self.addEventListener('push',e=>{const d=e.data.json();e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'icon.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
const F=['./','index.html','app.js','config.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open('v1').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
