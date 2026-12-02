
/* ---------- オープニング（BOOTINの文字を押したときだけ） ----------
   パターンを OP_PATTERNS に並べ、押すたびにランダムで1つ選ぶ（前回と同じものは続けて出さない） */
let opLast=-1;
function opBooWrap(){
  const arms=`<svg class="op-arms" viewBox="0 0 218 210" aria-hidden="true"><g stroke="#6B4A3A" stroke-width="5" stroke-linecap="round" fill="#FAD4D8">
    <path d="M58 138 Q110 128 150 158 Q156 170 144 172 Q104 150 62 158 Q48 150 58 138 Z"/>
    <path d="M160 138 Q108 128 68 158 Q62 170 74 172 Q114 150 156 158 Q170 150 160 138 Z"/></g></svg>`;
  const shades=`<svg class="op-shades" viewBox="0 0 100 30" aria-hidden="true"><path d="M2 4 H46 Q47 26 25 26 Q4 26 2 4 Z M54 4 H98 Q96 26 75 26 Q53 26 54 4 Z" fill="#111"/><path d="M44 7 Q50 2 56 7" fill="none" stroke="#111" stroke-width="4"/><path d="M10 9 H22 M62 9 H74" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>`;
  return `<div class="op-booWrap"><div class="op-boo"><img class="op-b1" src="${OP_BOO}" alt="ぶーちん">${arms}<img class="op-b2" src="${OP_SAD}" alt="">${shades}<span class="op-sweat">💧</span></div>
      <span class="op-name op-nBoo">ぶーちん</span></div>`;
}
function opJag(html,cls,tail){
  // tail: 'r'＝右下へ（右にいる人が話す） 'l'＝左下へ 'b'＝下へ
  const P='100,6 112,22 130,8 134,26 156,14 154,34 180,28 170,46 194,54 176,64 192,80 170,82 178,100 154,94 150,112 132,100 120,114 106,100 90,114 80,98 60,108 58,90 36,98 40,80 14,82 26,66 6,56 26,46 12,30 38,32 34,14 58,24 64,6 80,20';
  const T=tail==='r'?'M146 80 L198 116 L126 96 Z':tail==='l'?'M60 80 L2 114 L80 98 Z':'M88 96 L100 122 L114 96 Z';
  return `<div class="op-jag ${cls||''}"><svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff" stroke="#1E1B14" stroke-width="3.5" stroke-linejoin="round"><path d="${T}"/><polygon points="${P}"/></g><path d="${T}" fill="#fff"/></svg><span>${html}</span></div>`;
}
const OP_LOGO=`<div class="op-logo" aria-label="BOOTIN"><span>BOOTIN</span></div>`;
const OP_PATTERNS=[
  /* 1: エンちんに叩かれる → トンじい */
  ()=>`<div class="op-burst"></div><div class="op-flash"></div>
    <div class="op-ton"><span class="op-say op-sTon">だから言ったの</span><img src="${OP_TON}" alt=""><span class="op-name">トンじい</span></div>
    ${opBooWrap()}
    <div class="op-say op-s1">何でもオレに任せな！</div>
    <div class="op-say op-s3">しょんぼり…</div>
    ${opJag('💢 なに調子に<br>乗ってんの！','op-jagEn','r')}
    <div class="op-en"><img src="${OP_EN}" alt=""><span class="op-name">エンちん</span></div>
    <div class="op-pow">バシッ</div>${OP_LOGO}<div class="op-catch">ライフサポート万能アプリ</div>`,
  /* 2: チビえりにお祓いされる → アーヤ */
  ()=>`<div class="op-burst"></div><div class="op-flash op-flashW"></div>
    <div class="op-aya"><img src="${OP_AYA}" alt=""><span class="op-name">アーヤ</span><span class="op-say op-sAya">あ、いつもの<br>情けないぶーちんに<br>戻ったわ</span></div>
    ${opBooWrap()}
    <div class="op-say op-s1">オレは全知全能だぜ！</div>
    <div class="op-say op-s3">もじもじ…</div>
    <div class="op-eri"><div class="op-say op-sEri">憑いてるね。<br>お祓いしてこ</div><img src="${OP_ERI}" alt=""><span class="op-name">チビえり</span></div>
    <div class="op-pow op-powE">シャラーン</div>${OP_LOGO}<div class="op-catch">ライフサポート万能アプリ</div>`,
  /* 3: アンギエのいたずら（サングラスを取られる）→ ファーの一喝 */
  ()=>{ const s=k=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(OP3_SVG[k]||'');
   return `<div class="op-burst"></div><div class="op-flash"></div>
    <img class="op3-peek" src="${s('angie_joy')}" alt="">
    ${opBooWrap().replace('<img class="op-b2"',`<img class="op3-bk" src="${s('boo_bikkuri')}" alt=""><img class="op-b2"`)}
    <div class="op-say op-s1">最強伝説が始まるぜ！</div>
    <div class="op3-wild"><img src="${s('angie_wild')}" alt=""><span class="op-name">アンギエ</span></div>
    <div class="op-pow op3-hyoi">ヒョイッ</div>
    ${opJag('アンギエの<br>方が似合うぜ','op3-jag1','b')}
    <div class="op-say op3-s2">主役はオレなのに…</div>
    <div class="op3-sad"><img src="${s('angie_sad')}" alt=""><span class="op-name">アンギエ</span></div>
    <div class="op3-fa"><img src="${s('fa_ang')}" alt=""><span class="op-name">ファー</span></div>
    ${opJag('💢 いたずらアンギエ、<br>お兄さんをイジメると<br>ご飯抜きだよ！','op3-jag2','l')}
    ${OP_LOGO}<div class="op3-catch">ライフサポート万能アプリ</div>`; }
];
function playOpening(n){
  $('.op-bg')?.remove();
  if(n==null){ do{ n=Math.floor(Math.random()*OP_PATTERNS.length); }while(OP_PATTERNS.length>1&&n===opLast); }
  opLast=n;
  const bg=document.createElement('div'); bg.className='op-bg op-p'+(n+1); bg.setAttribute('role','dialog'); bg.setAttribute('aria-label','オープニング');
  bg.innerHTML=OP_PATTERNS[n]()+`<button class="op-close" aria-label="閉じる">タップで閉じる ✕</button>`;
  const close=()=>{ bg.classList.add('op-out'); setTimeout(()=>bg.remove(),250); };
  bg.addEventListener('click',close);
  document.body.appendChild(bg);
}

/* クールブラックのときのオープニング（CSSの動きだけ・約6秒）。閉じ方はほかのオープニングと同じ */
function opCoolBlack(){ return `<div class="cb-photo" style="background-image:url(${CB_BG})"></div><div class="cb-dim"></div><div class="cb-beam cb-beamL"></div><div class="cb-beam cb-beamR"></div><div class="cb-spot"></div><div class="cb-boo"><div class="lay cb-sil"><svg class="arms" viewBox="0 0 218 210"><g fill="#18181B" stroke="#5E5E66" stroke-width="2.5" stroke-linejoin="round"><path d="M72 120 L26 58 L34 134 Z"/><path d="M146 120 L192 58 L184 134 Z"/></g></svg><img class="face" src="${OP_BOO}" alt=""><svg class="arms" viewBox="0 0 218 210"><path d="M56 118 Q109 142 162 118 L210 210 L8 210 Z" fill="#141417" stroke="#5E5E66" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 148 L62 210 M134 148 L156 210 M109 140 L109 210" stroke="#2C2C31" stroke-width="3"/><path d="M60 122 Q109 146 158 122" fill="none" stroke="#8A8A92" stroke-width="1.5" opacity=".7"/><circle cx="109" cy="134" r="6" fill="#77777F" stroke="#2C2C31" stroke-width="2"/></svg></div><div class="lay cb-col"><svg class="arms" viewBox="0 0 218 210"><g fill="#18181B" stroke="#5E5E66" stroke-width="2.5" stroke-linejoin="round"><path d="M72 120 L26 58 L34 134 Z"/><path d="M146 120 L192 58 L184 134 Z"/></g></svg><img class="face" src="${OP_BOO}" alt="ぶーちん"><svg class="arms" viewBox="0 0 218 210"><path d="M56 118 Q109 142 162 118 L210 210 L8 210 Z" fill="#141417" stroke="#5E5E66" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 148 L62 210 M134 148 L156 210 M109 140 L109 210" stroke="#2C2C31" stroke-width="3"/><path d="M60 122 Q109 146 158 122" fill="none" stroke="#8A8A92" stroke-width="1.5" opacity=".7"/><circle cx="109" cy="134" r="6" fill="#77777F" stroke="#2C2C31" stroke-width="2"/></svg><svg class="cb-shades" viewBox="0 0 100 30"><path d="M2 4 H46 Q47 26 25 26 Q4 26 2 4 Z M54 4 H98 Q96 26 75 26 Q53 26 54 4 Z" fill="#111"/><path d="M44 7 Q50 2 56 7" fill="none" stroke="#111" stroke-width="4"/><path d="M10 9 H22 M62 9 H74" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg></div></div><div class="cb-txt cb-logo">BOOTIN</div><div class="cb-txt cb-sub">LIFE SUPPORT APP</div><div class="cb-flash"></div>`; }
function playOpeningCB(){
  $('.op-bg')?.remove();
  const bg=document.createElement('div'); bg.className='op-bg cb-bg'; bg.setAttribute('role','dialog'); bg.setAttribute('aria-label','オープニング');
  bg.innerHTML=opCoolBlack()+`<button class="op-close" aria-label="閉じる">タップで閉じる ✕</button>`;
  const close=()=>{ bg.classList.add('op-out'); setTimeout(()=>bg.remove(),250); };
  bg.addEventListener('click',close);
  document.body.appendChild(bg);
}

/* クールレディース・クラフトホワイトのときのオープニング（CSSの動きだけ）。閉じ方はほかのオープニングと同じ */
function opLadies(){ return `<div class="ld-photo"></div><div class="ld-haze"></div><svg class="ld-boo" viewBox="0 0 200 200" aria-hidden="true"><defs><filter id="ldBrush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/><feGaussianBlur stdDeviation=".4"/></filter></defs><g filter="url(#ldBrush)"><path d="M138 164 q14 2 12 -9 q-2 -7 -9 -3" fill="none" stroke="#A9708A" stroke-width="3.5" stroke-linecap="round"></path><ellipse cx="80" cy="180" rx="13" ry="7" fill="#FFF3F7" stroke="#A9708A" stroke-width="3.5"></ellipse><ellipse cx="120" cy="180" rx="13" ry="7" fill="#FFF3F7" stroke="#A9708A" stroke-width="3.5"></ellipse><ellipse cx="100" cy="146" rx="44" ry="36" fill="#FFF3F7" stroke="#A9708A" stroke-width="3.5"></ellipse><path d="M58 58 Q50 36 68 40 Q80 44 78 56" fill="#FCE6EE" stroke="#A9708A" stroke-width="3.5" stroke-linejoin="round"></path><path d="M142 58 Q150 36 132 40 Q120 44 122 56" fill="#FCE6EE" stroke="#A9708A" stroke-width="3.5" stroke-linejoin="round"></path><path d="M100 50 Q92 34 104 28 Q100 38 110 40" fill="none" stroke="#A9708A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"></path><ellipse cx="100" cy="90" rx="56" ry="46" fill="#FFF3F7" stroke="#A9708A" stroke-width="3.5"></ellipse><path d="M60 126 Q100 144 140 126 L138 138 Q100 156 62 138 Z" fill="#EAF1FA" stroke="#A9708A" stroke-width="3" stroke-linejoin="round"></path><path d="M120 142 L134 162 L123 164 L113 146 Z" fill="#EAF1FA" stroke="#A9708A" stroke-width="3" stroke-linejoin="round"></path><ellipse cx="66" cy="104" rx="8" ry="5" fill="#F2A6BE" opacity="0.8"></ellipse><ellipse cx="134" cy="104" rx="8" ry="5" fill="#F2A6BE" opacity="0.8"></ellipse><ellipse cx="100" cy="102" rx="15" ry="10" fill="#FCE6EE" stroke="#A9708A" stroke-width="3"></ellipse><ellipse cx="95" cy="102" rx="2.2" ry="3.2" fill="#A9708A"></ellipse><ellipse cx="105" cy="102" rx="2.2" ry="3.2" fill="#A9708A"></ellipse><circle cx="78" cy="88" r="4.2" fill="#7A4E62"></circle><circle cx="122" cy="88" r="4.2" fill="#7A4E62"></circle><path d="M96 116 Q100 119 104 116" fill="none" stroke="#A9708A" stroke-width="3" stroke-linecap="round"></path><ellipse cx="84" cy="142" rx="9" ry="11" fill="#FFF3F7" stroke="#A9708A" stroke-width="3"></ellipse><ellipse cx="116" cy="142" rx="9" ry="11" fill="#FFF3F7" stroke="#A9708A" stroke-width="3"></ellipse></g></svg><div class="ld-txt ld-sub">LIFE SUPPORT APP</div><div class="ld-txt ld-logo">BOOTIN</div>`; }
function opWhite(){ return `<div class="wc-boo"><img src="${OP_BOO}" alt="ぶーちん"></div><div class="wc-txt wc-sub">LIFE SUPPORT APP</div><div class="wc-txt wc-logo">BOOTIN</div><div class="wc-p" style="left:30%;top:46%;width:44%;height:20%;z-index:19;--r:-6deg;--dx:69vw;--dy:-55vh;--d:0.90s;background-color:#FAFCF6;background-image:repeating-linear-gradient(0deg,rgba(120,175,100,.35) 0 8px,transparent 8px 16px),repeating-linear-gradient(90deg,rgba(120,175,100,.35) 0 8px,transparent 8px 16px)"></div><div class="wc-p" style="left:4%;top:30%;width:38%;height:30%;z-index:18;--r:4deg;--dx:-64vw;--dy:-82vh;--d:1.16s;background-color:#F3EEE3;background-image:repeating-linear-gradient(0deg,rgba(160,140,110,.18) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(160,140,110,.16) 0 1px,transparent 1px 3px)"></div><div class="wc-p" style="left:58%;top:22%;width:38%;height:26%;z-index:17;--r:-3deg;--dx:-83vw;--dy:-67vh;--d:1.42s;background-color:#F4EEE2;background-image:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2216%22%20height%3D%2216%22%3E%3Crect%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22%23F4EEE2%22/%3E%3Cpath%20d%3D%22M0%200h8v8H0z%20M8%208h4l4-4v4l-4%204h4v4H8z%20M0%208l4%204H0z%22%20fill%3D%22%23CDBA98%22/%3E%3C/svg%3E')"></div><div class="wc-p" style="left:20%;top:60%;width:40%;height:22%;z-index:16;--r:5deg;--dx:-92vw;--dy:-43vh;--d:1.68s;background-color:#FBFCF8;background-image:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2240%22%20height%3D%2240%22%3E%3Cg%20fill%3D%22%239CC48A%22%20opacity%3D%22.85%22%3E%3Cpath%20d%3D%22M8%2014%20Q14%204%2022%2010%20Q14%2018%208%2014Z%22/%3E%3Cpath%20d%3D%22M26%2032%20Q30%2022%2038%2028%20Q30%2036%2026%2032Z%22/%3E%3C/g%3E%3Cpath%20d%3D%22M8%2014%20L20%2010%20M26%2032%20L36%2028%22%20stroke%3D%22%237FAF6B%22%20stroke-width%3D%221%22/%3E%3C/svg%3E')"></div><div class="wc-p" style="left:52%;top:58%;width:42%;height:24%;z-index:15;--r:-5deg;--dx:-65vw;--dy:-57vh;--d:1.94s;background-color:#E6DAC3;background-image:repeating-linear-gradient(0deg,rgba(120,95,60,.18) 0 2px,transparent 2px 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 2px,transparent 2px 4px)"></div><div class="wc-p" style="left:10%;top:16%;width:40%;height:22%;z-index:14;--r:3deg;--dx:64vw;--dy:-45vh;--d:2.20s;background-color:#A9CB8E;background-image:radial-gradient(circle,rgba(255,255,255,.75) 2px,transparent 2.6px);background-size:9px 9px"></div><div class="wc-p" style="left:36%;top:30%;width:30%;height:22%;z-index:13;--r:-8deg;--dx:-95vw;--dy:-57vh;--d:2.46s;background-color:#F1ECE1;background-image:repeating-linear-gradient(45deg,rgba(150,125,90,.25) 0 2px,transparent 2px 7px),repeating-linear-gradient(-45deg,rgba(150,125,90,.25) 0 2px,transparent 2px 7px);background-size:14px 100%"></div><div class="wc-p" style="left:62%;top:40%;width:32%;height:26%;z-index:12;--r:6deg;--dx:-96vw;--dy:-37vh;--d:2.72s;background-image:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2236%22%20height%3D%2236%22%3E%3Crect%20width%3D%2236%22%20height%3D%2236%22%20fill%3D%22%23FCFDF8%22/%3E%3Cg%20fill%3D%22%238DBF73%22%3E%3Ccircle%20cx%3D%229%22%20cy%3D%227%22%20r%3D%223.2%22/%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2211%22%20r%3D%223.2%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2211%22%20r%3D%223.2%22/%3E%3Ccircle%20cx%3D%2227%22%20cy%3D%2225%22%20r%3D%223.2%22/%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2229%22%20r%3D%223.2%22/%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2229%22%20r%3D%223.2%22/%3E%3C/g%3E%3C/svg%3E')"></div><div class="wc-p" style="left:6%;top:50%;width:36%;height:26%;z-index:11;--r:-4deg;--dx:-100vw;--dy:-70vh;--d:2.98s;background-color:#B7D29E;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.25) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(90,130,70,.18) 0 1px,transparent 1px 5px)"></div><div class="wc-p" style="left:40%;top:14%;width:34%;height:22%;z-index:10;--r:5deg;--dx:-96vw;--dy:-67vh;--d:3.24s;background-color:#EFE8DA;background-image:repeating-linear-gradient(45deg,rgba(150,125,90,.25) 0 2px,transparent 2px 6px)"></div><div class="wc-p" style="left:28%;top:70%;width:46%;height:16%;z-index:9;--r:-2deg;--dx:63vw;--dy:-44vh;--d:3.50s;background-color:#C9D9BC;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.3) 0 1px,transparent 1px 5px)"></div><div class="wc-p" style="left:56%;top:70%;width:36%;height:18%;z-index:8;--r:4deg;--dx:-95vw;--dy:-84vh;--d:3.76s;background-color:#FDFBF6;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.03) 0 1px,transparent 1px 3px)"></div><div class="wc-p" style="left:16%;top:38%;width:64%;height:30%;z-index:7;--r:-1deg;--dx:-78vw;--dy:-56vh;--d:4.02s;background-color:#F3EEE3;background-image:repeating-linear-gradient(0deg,rgba(160,140,110,.18) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(160,140,110,.16) 0 1px,transparent 1px 3px)"></div><div class="wc-p" style="left:22%;top:22%;width:56%;height:52%;z-index:6;--r:2deg;--dx:-94vw;--dy:-37vh;--d:4.28s;background-color:#E6DAC3;background-image:repeating-linear-gradient(0deg,rgba(120,95,60,.18) 0 2px,transparent 2px 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 2px,transparent 2px 4px)"></div>`; }
function playOpeningStyle(st){
  $('.op-bg')?.remove();
  const [cls,html]=st==='black'?['cb-bg',opCoolBlack()]:st==='ladies'?['ld-bg',opLadies()]:['wc-bg',opWhite()];
  const bg=document.createElement('div'); bg.className='op-bg '+cls; bg.setAttribute('role','dialog'); bg.setAttribute('aria-label','オープニング');
  bg.innerHTML=html+`<button class="op-close" aria-label="閉じる">タップで閉じる ✕</button>`;
  const close=()=>{ bg.classList.add('op-out'); setTimeout(()=>bg.remove(),250); };
  bg.addEventListener('click',close);
  document.body.appendChild(bg);
}
