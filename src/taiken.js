/* ===== 12/19 体験版のポスター（本人のGeminiの絵、文字はこちらで重ねる） =====
   クリスマスカードから入った最初（?from=xmas）と、まだ登録していない人が初めて開いたときに1回だけ。
   1枚目：宇宙の背景にメッセージが流れる → 2枚目：キャラの絵に光るBOOTIN。×か画面を押して閉じる。
   1枚目の文は本人が後で作る → TAIKEN_MSG を入れかえるだけ */
const TAIKEN_MSG=[
  'ようこそ、BOOTINの世界へ。',
  'これは、4月1日の公開に向けて作った',
  '試作の体験版です（3月15日まで）。',
  'ご登録いただいた内容は、',
  '公開後もそのまま引き継がれます。',
  'どうぞ、気軽に触ってみてください。'
];
const TAIKEN_NEW=false;
const TAIKEN_BUBBLES=[ /* [文, 左%, 上%, 幅%] 本人の見本の絵の吹き出しの位置 */
  ['あ、嫌な奴モードだ。',2,31,36],
  ['何で上から目線なの!!<br>怒るよ!',60,28,38],
  ['僕たちもいるから、<br>安心してね。',18,80,38],
  ['生活を助ける機能<br>満載あるよ!',58,78,36]
];
function taikenPoster(force){
  if(IN_FRAME) return;
  const fromX=/[?&](from=xmas|poster=1)/.test(location.search);
  /* 本人のOKまでは、カードから来たとき（と ?poster=1 の見本）だけ。OK後に TAIKEN_NEW=true で初めての人にも */
  if(!force&&(S.set.posterSeen&&!/poster=1/.test(location.search)||!(fromX||(TAIKEN_NEW&&!S.set.reg)))) return;
  if(document.querySelector('.tkp')) return;
  const el=document.createElement('div'); el.className='tkp';
  el.innerHTML=`<div class="tkp1"><div class="tkmsg">${TAIKEN_MSG.map((t,i)=>`<p style="animation-delay:${0.6+i*1.6}s">${h(t)}</p>`).join('')}</div>
    <button class="tknext" type="button" style="animation-delay:${0.8+TAIKEN_MSG.length*1.6}s">つぎへ ›</button></div>
   <div class="tkp2" hidden><div class="tkwel">ようこそ！ BOOTINの世界へ</div><div class="tkbt">BOOTIN</div><div class="tkls">LIFE SUPPORT APP</div><div class="tkver">体験版</div>
    <div class="tkmain">これより全知全能の私が、<br>歳を重ねていくキミに寄り添い、<br>全力でサポートしてあげよう。</div>
    ${TAIKEN_BUBBLES.map(([t,x,y,w])=>`<div class="tkbub" style="left:${x}%;top:${y}%;width:${w}%">${t}</div>`).join('')}
    <div class="tktap">画面を押すとはじまります</div></div>
   <button class="tkx" type="button" aria-label="閉じる">✕</button>`;
  document.body.appendChild(el);
  const done=()=>{ S.set.posterSeen=today(); save(); el.classList.add('out'); setTimeout(()=>el.remove(),600);
    if(fromX){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} } };
  const p1=el.querySelector('.tkp1'), p2=el.querySelector('.tkp2');
  const next=()=>{ if(!p2.hidden) return done(); p1.hidden=true; p2.hidden=false; };
  el.querySelector('.tkx').addEventListener('click',e=>{ e.stopPropagation(); done(); });
  el.addEventListener('click',next);
}
