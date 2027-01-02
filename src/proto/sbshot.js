/* 使い方説明の動画の画面の絵を撮り直す道具。ローカルで 8792 を立てて node sbshot.js → /tmp/sbs/*.png → src/sb/*.webp。見本のデータだけを使う。 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:360,height:720},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await c.newPage();
await p.goto('http://localhost:8792/');await p.waitForTimeout(1000);
await p.evaluate(()=>{S.set.reg={name:'見本',legacy:1,sent:true,coded:1};S.set.msFirst=1;S.set.tsFirst=1;S.set.nengaSeen=1;save()});await p.reload();await p.waitForTimeout(6000);
for(const r of ['home','day','modeset']){await p.evaluate(r=>{document.querySelectorAll('.sheet-bg,.nyc,.op-bg,#splash').forEach(e=>e.remove());go(r)},r);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('.sheet-bg,.nyc,.op-bg,#splash,#toast,.cameo').forEach(e=>e.remove()));await p.screenshot({path:'/tmp/sbs/'+r+'.png'});
console.log(r,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#app button,.tabbar')].slice(0,40).map(e=>{const r=e.getBoundingClientRect();return [(e.className||'').slice(0,20),e.dataset.go||e.dataset.act||'',(e.innerText||'').replace(/\n/g,'').slice(0,10),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}))));}
await b.close()})();
