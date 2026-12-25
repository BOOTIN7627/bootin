/* ===== 12/19 体験版のポスター（本人のGeminiの絵、文字はこちらで重ねる） =====
   クリスマスカードから入った最初（?from=xmas）と、まだ登録していない人が初めて開いたときに1回だけ。
   1枚目：宇宙の背景にメッセージが流れる → 2枚目：キャラの絵に光るBOOTIN。×か画面を押して閉じる。
   1枚目の文は本人が後で作る → TAIKEN_MSG を入れかえるだけ */
/* 12/19 本人のごあいさつ（全文、改行・空行もそのまま。空の行＝少しあける） */
const TAIKEN_MSG=`ごあいさつ

ようこそ、BOOTINの世界へ。

人は誰でも年を重ね、能力も体力も、いつまでも絶頂には留まれません。
年とともに、家族のこと、健康のこと、お金のこと、孤独のこと、人生の締めくくりのこと…さまざまな不安が頭をもたげます。

これらの不安をすべて解決できるものはありません。
でも、私たちは生きている限り、前向きに、楽しく過ごしていきたいものですね。

そこに寄り添い、少しでも暮らしに役立つアプリを作ってみようと思いました。
このアプリは、昭和生まれの私が、同じ世代とその前後の中高年の方々を対象に作っています。
専門アプリほど深くはありませんが、暮らしに必要なことを、幅広くひとまとめにしました。

このアプリ一つの使い方を今から覚えておけば、年を重ねても、ずっと便利にお役立ていただけます。
―これが、このアプリの開発コンセプトです。
学生さんも、若い皆さんも、もちろん誰でも使えますが、特に高齢者にやさしいアプリを目指しています。

これは、体験版です。
ご意見・ご要望は、アプリの「📮 ご意見・ご要望を送る」ボタンからお聞かせください。
できる限り、お応えしてまいります。

ぶーちん（と、作った私）より`;
const TAIKEN_SPEED=13; /* 流れる速さ（1秒に動く点の数）。遅くするなら数を小さく */
const TAIKEN_NEW=true; /* 12/19 本人「ポスターはOK」 */
const TAIKEN_BUBBLES=[ /* [文, 左%, 上%, 幅%] 本人の見本の絵の吹き出しの位置 */
  ['あ、嫌な奴モードだ。',2,31,36],
  ['何で上から目線なの!!<br>怒るよ!',63,28,35],
  ['僕たちもいるから、<br>安心してね。',18,80,38],
  ['生活を助ける機能<br>満載あるよ!',58,78,36]
];
function taikenPoster(force){
  if(IN_FRAME) return;
  const fromX=/[?&](from=xmas|poster=1)/.test(location.search);
  /* 本人のOKまでは、カードから来たとき（と ?poster=1 の見本）だけ。OK後に TAIKEN_NEW=true で初めての人にも */
  /* 12/25夜 本人OK：ポスターは登録の「後」に1回（前に出すと入口で迷う）。S.set.posterDue は新しく登録した人だけ */
  if(!force&&(S.set.posterSeen&&!/poster=1/.test(location.search)||!((fromX&&S.set.reg)||(TAIKEN_NEW&&S.set.reg&&S.set.posterDue)))) return;
  if(document.querySelector('.tkp')) return;
  const el=document.createElement('div'); el.className='tkp';
  const paras=TAIKEN_MSG.split(/\n\s*\n/).map((p,i)=>`<p class="${i===0?'tkttl':''}${/^ぶーちん.*より$/.test(p.trim())?' tksign':''}">${p.split('\n').map(h).join('<br>')}</p>`).join('');
  el.innerHTML=`<div class="tkp1"><div class="tkcrawl"><div class="tkpad"></div>${paras}<div class="tkpad2"></div></div>
    <div class="tkctl"><button class="tkpause" type="button">⏸ 止める</button><button class="tknext" type="button">つぎへ ›</button></div></div>
   <div class="tkp2" hidden><div class="tkwel">ようこそ！ BOOTINの世界へ</div><div class="tkbt">BOOTIN</div><div class="tkls">LIFE SUPPORT APP</div><div class="tkver">体験版</div>
    <div class="tkmain">これより全知全能の私が、<br>歳を重ねていくキミに寄り添い、<br>全力でサポートしてあげよう。</div>
    ${TAIKEN_BUBBLES.map(([t,x,y,w])=>`<div class="tkbub" style="left:${x}%;top:${y}%;width:${w}%">${t}</div>`).join('')}
    <div class="tktap">画面を押すとはじまります</div></div>
   <button class="tkx" type="button" aria-label="閉じる">✕</button>`;
  document.body.appendChild(el);
  const done=()=>{ S.set.posterSeen=today(); save(); el.classList.add('out'); setTimeout(()=>el.remove(),600);
    if(fromX){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} } };
  const p1=el.querySelector('.tkp1'), p2=el.querySelector('.tkp2');
  let run=true, raf=0, last=0, pos=0; const cr=el.querySelector('.tkcrawl'), pb=el.querySelector('.tkpause');
  const setRun=v=>{ run=v; pb.textContent=v?'⏸ 止める':'▶ 流す'; last=0; };
  const step=t=>{ if(!el.isConnected||p1.hidden) return; if(run){ if(last){ pos+=Math.min(80,t-last)/1000*TAIKEN_SPEED; const mx=cr.scrollHeight-cr.clientHeight; if(pos>=mx){ pos=mx; setRun(false); pb.textContent='↺ はじめから'; el.querySelector('.tknext').classList.add('glow'); } cr.scrollTop=pos; } last=t; } raf=requestAnimationFrame(step); };
  raf=requestAnimationFrame(step);
  /* 指でずらしたら、そこで止めて読める */
  cr.addEventListener('touchstart',()=>setRun(false),{passive:true}); cr.addEventListener('wheel',()=>setRun(false),{passive:true});
  cr.addEventListener('scroll',()=>{ if(!run) pos=cr.scrollTop; });
  pb.addEventListener('click',e=>{ e.stopPropagation(); if(pb.textContent.includes('はじめから')){ pos=0; cr.scrollTop=0; el.querySelector('.tknext').classList.remove('glow'); setRun(true); } else setRun(!run); });
  cr.addEventListener('click',e=>{ e.stopPropagation(); setRun(!run); });
  el.querySelector('.tknext').addEventListener('click',e=>{ e.stopPropagation(); next(); });
  const next=()=>{ if(!p2.hidden) return done(); cancelAnimationFrame(raf); p1.hidden=true; p2.hidden=false; };
  el.querySelector('.tkx').addEventListener('click',e=>{ e.stopPropagation(); done(); });
  p2.addEventListener('click',()=>next());
}
