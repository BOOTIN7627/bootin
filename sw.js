const C='bootin-1796510454';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon4-192.png','icon4-512.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
/* 12/4 トンネルなど電波が弱いとき：3秒待っても全部届かなければ、スマホにしまってある版で開く */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const nav=e.request.mode==='navigate';
const cached=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r);}};
 const t=setTimeout(()=>cached().then(fin),nav?3000:4000);
 fetch(nav?u.pathname+'?v='+Date.now():e.request.url,{cache:nav?'no-store':'no-cache',credentials:'same-origin'}).then(r=>{if(!r.ok)throw 0;return nav?r.blob().then(b=>new Response(b,{status:200,headers:r.headers})):r;}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(nav?'index.html':e.request,cp));clearTimeout(t);fin(r);})
 .catch(()=>{clearTimeout(t);cached().then(r=>fin(r||Response.error()));});}));});
