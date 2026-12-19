const CACHE='ccg-fichier-v5';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ccg-fichier-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return r}).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit||caches.match('./index.html'));
    return hit||net;
  }));
});

self.addEventListener('periodicsync',e=>{if(e.tag==='ccg-visitors')e.waitUntil(notifyDue())});
async function notifyDue(){try{const c=await caches.open('ccg-due'),r=await c.match('due.json');if(!r)return;const o=await r.json(),l=o.items||o,dl=o.delai||2,t=new Date();t.setHours(0,0,0,0);const a=l.filter(x=>Math.round((t-new Date(x.d+'T00:00:00'))/864e5)>=dl);if(!a.length)return;await self.registration.showNotification('📞 Nouveaux venus à appeler',{body:a.length+' à contacter : '+a.slice(0,3).map(x=>x.n).join(', ')+(a.length>3?'…':''),icon:'icon-192.png',badge:'icon-192.png',tag:'ccg-visitors',renotify:true})}catch(e){}}
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
