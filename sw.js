const C='bootin-1797697857';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon4-192.png','icon4-512.png'].map(x=>new Request(x,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
/* 12/4 トンネルなど電波が弱いとき：3秒待っても全部届かなければ、スマホにしまってある版で開く */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/icontest/')||u.pathname.includes('/xmas'))return;
const nav=e.request.mode==='navigate';
const cached=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r);}};
 const t=setTimeout(()=>cached().then(fin),nav?3000:4000);
 fetch(nav?u.pathname+'?v='+Date.now():e.request.url,{cache:nav?'no-store':'no-cache',credentials:'same-origin'}).then(r=>{if(!r.ok)throw 0;return nav?r.blob().then(b=>new Response(b,{status:200,headers:r.headers})):r;}).then(r=>{const cp=r.clone();const late=done;caches.open(C).then(async c=>{const k=nav?'index.html':e.request;let old=null;if(nav&&late){const o=await c.match(k);if(o)old=(await o.blob()).size;}const nb=nav&&late?await cp.clone().blob():null;await c.put(k,cp);
  /* 12/12 古い版で開いたあとに新しい版が届いたら、画面に「新しい版が届きました」を出す */
  if(nb&&old!==null&&nb.size!==old){const cl=await self.clients.matchAll({type:'window'});cl.forEach(x=>x.postMessage({t:'fresh'}));}});clearTimeout(t);fin(r);})
 .catch(()=>{clearTimeout(t);cached().then(r=>fin(r||Response.error()));});}));});
