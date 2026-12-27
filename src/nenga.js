/* 12/27 本人：2027年の新年カード。1月1日〜7日に開いたとき、登録した人に1回だけ全画面で出す（?nenga=1 で見本） */
const NENGA_FROM='2027-01-01', NENGA_TO='2027-01-07';
const NENGA_MSG=[ /* 1行ずつ（変なところで切れないように）。'' は段落の区切り */
 'あけましておめでとう！','',
 '日頃より、「BOOTIN」をご愛用いただき','まして ありがとうございます。','',
 'ことし1年が、皆さまにとって','必ず良い年になるよう、ぶーちんが','神様にお祈りしておきますね。','ですから、さあ前を向いて','張り切って参りましょう！'];
function nengaCard(force){
  if(IN_FRAME) return;
  const mihon=/[?&]nenga=1/.test(location.search), d=today();
  if(!force&&!mihon&&(!S.set.reg||S.set.nengaSeen||d<NENGA_FROM||d>NENGA_TO)) return;
  if(document.querySelector('.nyc')) return;
  const el=document.createElement('div'); el.className='nyc';
  el.innerHTML=`<div class="nyc-in"><img src="nenga/n1.webp" alt="">
    <div class="nyc-logo">BOOTIN</div><div class="nyc-ls">LIFE SUPPORT APP</div>
    </div><div class="nyc-msg">${NENGA_MSG.map(h).join('<br>')}<div class="nyc-sign">ぶーちんより</div></div>
    <button class="nyc-x" type="button" aria-label="閉じる">✕</button>
    <div class="nyc-tap">画面を押すと閉じます</div>`;
  /* どかん：花火が上がる → 光って、カードが真ん中から飛び出す → 文が1行ずつ */
  el.querySelectorAll('.nyc-msg br').forEach(b=>b.remove());
  el.querySelector('.nyc-msg').innerHTML=NENGA_MSG.map((t,i)=>t?`<span class="nyc-l${i?'':' nyc-l1'}" style="animation-delay:${3.3+i*.3}s">${h(t)}</span>`:'<span class="nyc-gap"></span>').join('')+`<div class="nyc-sign nyc-l" style="animation-delay:${3.3+NENGA_MSG.length*.3+.2}s">ぶーちんより</div>`;
  const cv=document.createElement('canvas'); cv.className='nyc-fw'; el.appendChild(cv);
  const fl=document.createElement('div'); fl.className='nyc-flash'; el.appendChild(fl);
  el.classList.add('nyc-pre');
  document.body.appendChild(el);
  const W=cv.width=innerWidth, H=cv.height=innerHeight, cx=cv.getContext('2d'); let parts=[], t0=performance.now(), live=true;
  const COL=['#ffd76a','#ff8fa3','#8ff3ea','#ffffff','#b8a4ff'];
  const boom=(x,y)=>{ const c=COL[Math.random()*COL.length|0]; for(let i=0;i<70;i++){ const a=Math.random()*6.283, v=1.5+Math.random()*3.5; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c}); } };
  const plan=[[.3,.32,200],[.7,.25,650],[.5,.4,1100],[.22,.2,1500],[.78,.38,1800]]; let pi=0;
  const fw=t=>{ if(!live||!el.isConnected) return; const e=t-t0;
    while(pi<plan.length&&e>=plan[pi][2]){ boom(plan[pi][0]*W,plan[pi][1]*H); pi++; }
    cx.globalCompositeOperation='destination-out'; cx.fillStyle='rgba(0,0,0,.28)'; cx.fillRect(0,0,W,H); cx.globalCompositeOperation='source-over';
    parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=.05; p.vx*=.985; p.vy*=.985; p.l-=.013; if(p.l>0){ cx.globalAlpha=p.l; cx.fillStyle=p.c; cx.beginPath(); cx.arc(p.x,p.y,2.2,0,6.283); cx.fill(); } });
    cx.globalAlpha=1; parts=parts.filter(p=>p.l>0);
    if(e>2400&&el.classList.contains('nyc-pre')) open_();
    if(e<4200) requestAnimationFrame(fw); else { cv.remove(); live=false; } };
  const open_=()=>{ el.classList.remove('nyc-pre'); el.classList.add('nyc-go'); };
  requestAnimationFrame(fw);
  const done=()=>{ if(!mihon){ S.set.nengaSeen=1; save(); } live=false; el.classList.add('out'); setTimeout(()=>el.remove(),600); };
  /* 花火の途中で押したら、すぐカードを全部出す（閉じない） */
  el.addEventListener('click',e=>{ if(e.target.closest('.nyc-x')) return done();
    if(!el.classList.contains('nyc-done')){ live=false; cv.remove(); open_(); el.classList.add('nyc-done'); return; } done(); });
  setTimeout(()=>el.classList.add('nyc-done'),6500);
}
