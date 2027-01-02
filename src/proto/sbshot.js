/* 使い方説明の動画の画面の絵を撮り直す道具。build して 8792 を立ててから、リポジトリの一番上で
   node src/proto/sbshot.js → sbimg/*.webp と src/sbmarks.js を作る（見本のデータだけを使う。ffmpeg が要る） */
const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process');
const T=()=>'day/'+new Date().toLocaleDateString('sv-SE');
/* せりふの番号: [画面, 指す所(CSS), 何番目（省略で全部をまとめて囲む）] */
const SPEC={0:['home','.brand.grow'],1:['menu','.cell'],2:['menu','.cell'],3:['home','.tb'],4:['data','#app .sec',[0]],
 5:['home','.hb.kuro'],6:['home','.hb.menub'],7:['home','.tb'],8:['home','.mini-wx'],9:['home','.tabbar'],10:[T(),'#app .hd .topbtn'],11:['modeset','#app .sec',[0]],12:['home','.stylebar'],
 13:['menu','.cell'],14:['menu','.cell',[0]],15:['menu','.cell',[1]],16:['menu','.cell',[2]],17:['menu','.cell',[3]],18:['menu','.cell',[4]],19:['menu','.cell',[5]],20:['menu','.cell',[6,7,8]],
 21:[T(),'#app [data-go^="evnew/"]',[0]],22:[T(),'#app .arrow'],23:['memo','#app .micbtn',[0]],24:['places','#app .hd h1'],25:['home','.nearbtn'],26:['vault','#app .sec',[0]],
 29:['news','#app .sec',[0]],30:['data','#app .sec',[0]],31:['data','#app .sec',[0]],32:['data','[data-act=bkgo]'],33:['data','#app .sec',[3]],34:['home','.brand.grow']};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:360,height:720},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true})).newPage();
await p.goto('http://localhost:8792/');await p.waitForTimeout(1000);
await p.evaluate(()=>{S.set.reg={name:'見本',legacy:1,sent:true,coded:1};S.set.msFirst=1;S.set.tsFirst=1;S.set.nengaSeen=1;S.set.bd={ok:0};save()});await p.reload();await p.waitForTimeout(6000);
const keys=await p.evaluate(()=>sbList().map(sbKey)); fs.rmSync('sbimg',{recursive:true,force:true});fs.mkdirSync('sbimg');
const marks={},made={};
for(const [i,[route,sel,idx]] of Object.entries(SPEC)){
  await p.evaluate(r=>{document.querySelectorAll('.sheet-bg,.nyc,.op-bg,#splash').forEach(e=>e.remove());go(r);window.scrollTo(0,0)},route);await p.waitForTimeout(700);
  const m=await p.evaluate(([sel,idx])=>{document.querySelectorAll('.sheet-bg,.nyc,.op-bg,#splash,#toast,.cameo').forEach(e=>e.remove());window.scrollTo(0,0);
    let els=[...document.querySelectorAll(sel)].filter(e=>e.getBoundingClientRect().width);if(idx)els=idx.map(n=>els[n]).filter(Boolean);if(!els.length)return null;
    const box=()=>{const r=els.map(e=>e.getBoundingClientRect()),x=Math.min(...r.map(a=>a.left)),y=Math.min(...r.map(a=>a.top));return [x,y,Math.max(...r.map(a=>a.right))-x,Math.max(...r.map(a=>a.bottom))-y]};
    let bx=box();const fixed=els[0].closest('.tabbar');if(!fixed&&bx[1]+bx[3]>640)window.scrollTo(0,Math.max(0,bx[1]-Math.max(80,(640-bx[3])/2)));bx=box();
    return {s:Math.round(scrollY),r:bx.map(Math.round)}},[sel,idx||null]);
  if(!m){console.log('見つからない',i,route,sel);continue;}
  const name=route.split('/')[0]+'_'+m.s;
  if(!made[name]){made[name]=1;await p.waitForTimeout(200);await p.screenshot({path:'/tmp/sbs/'+name+'.png'});cp.execFileSync('ffmpeg',['-y','-loglevel','error','-i','/tmp/sbs/'+name+'.png','-vf','scale=600:1200:flags=lanczos','-quality','72','sbimg/'+name+'.webp']);}
  let [x,y,w,h]=m.r; h=Math.min(h,720-y); marks[keys[i]]=[name,x,y,w,h];
}
fs.writeFileSync('src/sbmarks.js','/* src/proto/sbshot.js が作る。手で直さない */\nconst SB_MARKS='+JSON.stringify(marks)+';\n');
console.log(Object.keys(marks).length,Object.keys(made).length);await b.close()})();
