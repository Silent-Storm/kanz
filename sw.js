// كنز جواهر - offline support
const CACHE='kanz-1797009124';
const SHELL=['./','./index.html','./baba.html','./manifest.json','./baba.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // never touch the live database
  if(u.hostname.endsWith('firebaseio.com')||u.hostname.endsWith('firebasedatabase.app'))return;
  if(r.mode==='navigate'||u.origin===location.origin){
    // pages: network first so updates arrive, cache when offline
    e.respondWith(fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-store',credentials:'same-origin'}):r,{cache:'no-store'}).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
    return;
  }
  if(u.hostname==='www.gstatic.com'||u.hostname.endsWith('googleapis.com')||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res;})));
  }
});
