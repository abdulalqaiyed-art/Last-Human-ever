// keeps a copy of the game on the phone so it opens with no internet
const CACHE='last-human-v21';
const FILES=['./','./index.html','./icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(keys=>Promise.all(keys.filter(k=>k.startsWith('last-human-')&&k!==CACHE).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())));
// answer from the saved copy first, then refresh it when there is internet
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const saved=await c.match(e.request,{ignoreSearch:true});
  const fresh=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
  if(saved){e.waitUntil(fresh.catch(()=>{}));return saved}
  return fresh}))});
