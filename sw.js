const V="v13";
const SHELL=["./","./index.html","./mushaf/index.html","./manifest.webmanifest","./apple-touch-icon-v2.png","./icon-192-v2.png","./icon-512-v2.png"].concat(Array.from({length:31},(_,i)=>"./q/"+String(i).padStart(2,"0")+".json"));
self.addEventListener("install",e=>{e.waitUntil(caches.open("mz-shell-"+V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("mz-shell-")&&k!=="mz-shell-"+V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const AUD=/(^|\.)everyayah\.com$|(^|\.)archive\.org$/;
const STAT=/^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(AUD.test(u.hostname)){e.respondWith(audio(r));return}
  if(u.origin===location.origin){
    if(r.mode==="navigate"||u.pathname.endsWith(".html")||u.pathname.endsWith("/")){e.respondWith(netFirst(r));return}
    e.respondWith(cacheFirst(r,"mz-static"));return}
  if(STAT.test(u.hostname)){e.respondWith(cacheFirst(r,"mz-static"));return}
});
async function netFirst(r){const c=await caches.open("mz-shell-"+V);
  try{const n=await fetch(r);if(n.ok)c.put(r.url.split("?")[0],n.clone());return n}
  catch(e){return (await caches.match(r.url.split("?")[0]))||(await caches.match(r,{ignoreSearch:true}))||(await caches.match("./index.html"))||new Response("غير متصل",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}})}}
async function cacheFirst(r,name){const m=await caches.match(r.url);if(m)return m;
  try{const n=await fetch(r);if(n.ok||n.type==="opaque"){const c=await caches.open(name);c.put(r.url,n.clone())}return n}
  catch(e){return new Response("",{status:504})}}
async function audio(r){const c=await caches.open("mz-audio");const m=await c.match(r.url);if(!m)return fetch(r);
  const range=r.headers.get("range");if(!range||m.type==="opaque")return m;
  const b=await m.blob();const mm=/bytes=(\d*)-(\d*)/.exec(range)||[];let s=mm[1]?+mm[1]:0,en=mm[2]?+mm[2]:b.size-1;
  if(!mm[1]&&mm[2]){s=Math.max(0,b.size-+mm[2]);en=b.size-1}en=Math.min(en,b.size-1);
  return new Response(b.slice(s,en+1),{status:206,headers:{"Content-Type":m.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${s}-${en}/${b.size}`,"Content-Length":String(en-s+1),"Accept-Ranges":"bytes"}})}
