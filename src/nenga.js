/* 12/27 本人：2027年の新年カード。1月1日〜7日に開いたとき、登録した人に1回だけ全画面で出す（?nenga=1 で見本） */
const NENGA_FROM='2027-01-01', NENGA_TO='2027-01-07';
const NENGA_MSG=[ /* 1行ずつ（変なところで切れないように） */
 '日頃より、「BOOTIN」をご愛用いただき','まして、ありがとうございます。','ことし1年が、皆さまにとって','必ず良い年になるよう、ぶーちんが','神様にお祈りしておきます。','ですから、張り切って前を向きましょう!'];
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
  document.body.appendChild(el);
  const done=()=>{ if(!mihon){ S.set.nengaSeen=1; save(); } el.classList.add('out'); setTimeout(()=>el.remove(),600); };
  el.addEventListener('click',done);
}
