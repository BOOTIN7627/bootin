/* ===== 便利道具（11/30 作り直し）=====
   入口は一覧。時計を押したときは「時間の道具」だけ（時計・世界の時計・タイマー・ストップウォッチ）。
   計算機・満月カレンダー・潮見表は「暮らしの道具」。どれも1つずつホームのボタンに置ける（core.js の TOOL_LIST）。 */
const TIME_TOOLS=['clock','world','timer','sw'];
const _vToolsOld=vToolsBase;
const gRow=(attr,em,n,s)=>attr.startsWith('data-href')?`<a class="row" href="${attr.slice(11,-1)}" target="_blank" rel="noopener"><span class="em">${em}</span><span class="t"><b>${n}</b><span>${s}</span></span><span class="go">›</span></a>`:`<button class="row" ${attr}><span class="em">${em}</span><span class="t"><b>${n}</b><span>${s}</span></span><span class="go">›</span></button>`;
/* 12/13 本人：A 予定をGoogleカレンダーへ（これからの予定を選ぶ） */
function gcalPick(){ const t=today(); const L=(S.events||[]).filter(e=>e.date>=t||e.rep).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).slice(0,15);
  sheet('📅 予定をGoogleカレンダーへ',`<p style="margin:0 0 8px">送りたい予定を押すと、Googleカレンダーが開きます。開いた画面で「保存」を押してください。BOOTINを閉じていても、スマホが時間に知らせてくれます。</p>
   <div class="list">${L.map(e=>`<a class="row" href="${gcalUrl(e)}" target="_blank" rel="noopener"><span class="em">📅</span><span class="t"><b>${h(e.title||'予定')}</b><span>${e.date.slice(5).replace('-','/')} ${e.time||'終日'}${e.rep?'（くり返し）':''}</span></span><span class="go">›</span></a>`).join('')||'<p class="muted">これからの予定がありません。カレンダーで予定を入れてから使ってください。</p>'}</div>`); }
Object.assign(ACTS,{ gcalpick:()=>gcalPick() });
function vTools(arg){
  const k=arg||'';
  if(!k) return vOsusume(); /* 12/13 本人：便利道具はおすすめ機能の中へ */
  if(!k){
    const b=(id,em,n,s)=>`<button class="row" data-go="tools/${id}"><span class="em">${em}</span><span class="t"><b>${n}</b><span>${s}</span></span><span class="go">›</span></button>`;
    return sub('便利道具',`<div class="sec"><h3>時間の道具</h3><div class="list">${b('clock','🕐','時計','数字の時計と、針の時計')}${b('world','🌏','世界の時計','外国の今の時刻')}${b('timer','⏲️','タイマー','1分・3分・5分…')}${b('sw','⏱️','ストップウォッチ','ラップも取れる')}</div></div>
    <div class="sec"><h3>暮らしの道具</h3><div class="list">${b('qr','🔳','QRコードを読む','お店の注文ページなど。開く前に行き先を確かめられます')}${b('calc','🧮','計算機','税込み・割り勘も')}${b('moon','🌕','満月カレンダー','満月・新月の日と、毎日の月の形')}${b('tide','🌊','潮見表','今日の潮（大潮・小潮など）と、気象庁の潮位表')}${b('zip','〒','郵便番号帳','〒から住所、住所から〒')}</div></div>
    <div class="sec"><h3>Googleの道具</h3><div class="list">${gRow('data-act="gcalpick"','📅','予定をGoogleカレンダーへ','BOOTINを閉じていても、スマホが時間に知らせてくれます')}${gRow('data-act="findphone"','📱','スマホを探す','なくしたスマホの場所を、家族のスマホから調べる')}${gRow('data-act="locshare"','👨‍👩‍👧','家族と居場所を共有','Googleマップの「現在地の共有」の手順')}${gRow(`data-href="${GURL.lens}"`,'🔎','写真で調べる','Googleレンズ（花・虫・商品）')}${gRow(`data-href="${GURL.ctrans}"`,'🈂️','カメラで翻訳','外国語を日本語に（Google翻訳）')}</div></div>
    <p class="small muted">どの道具も、「ホームに出すもの」の「＋ ボタンを足す・選びなおす」で、ホームの表のボタンに置けます。</p>`,{crumb:'設定・機能 › その他の機能'});
  }
  if(k==='qr') return vQr();
  if(k==='light') return vLight();
  if(k==='mushi') return vMushi();
  if(k==='yomu') return vYomu();
  if(k==='moon') return vMoon();
  if(k==='tide') return vTide();
  if(k==='zip') return vZip();
  UI.toolTab=k;
  let html=_vToolsOld();
  /* 時間の道具のときは、時間の道具だけを切りかえに出す。計算機は単独 */
  html=html.replace(/<div class="chips tooltabs">[\s\S]*?<\/div>/,TIME_TOOLS.includes(k)?`<div class="chips tooltabs">${[['clock','🕐 時計'],['world','🌏 世界の時計'],['timer','⏲️ タイマー'],['sw','⏱️ ストップウォッチ']].map(([x,t])=>`<button class="chip" aria-pressed="${k===x}" data-go-r="tools/${x}">${t}</button>`).join('')}</div>`:'');
  html=html.replace('<h1>便利道具</h1>',`<h1>${TIME_TOOLS.includes(k)?'時間の道具':'計算機'}</h1>`);
  if(k==='clock'){
    const an=S.set.clockAnalog;
    html=html.replace('<div class="sec"><div class="tool-t" id="bigT">',`<div class="chips"><button class="chip" aria-pressed="${!an}" data-act="clkmode" data-c="">数字</button><button class="chip" aria-pressed="${!!an}" data-act="clkmode" data-c="1">針</button></div>${an?`<div class="sec"><svg id="anaClk" viewBox="0 0 200 200" class="anaclk" role="img" aria-label="針の時計">${anaFace()}</svg></div>`:''}<div class="sec" ${an?'hidden':''}><div class="tool-t" id="bigT">`);
  }
  return html;
}
function anaFace(){
  let s='<circle cx="100" cy="100" r="94" class="af"/>';
  for(let i=0;i<60;i++){ const a=i*Math.PI/30, l=i%5?6:12, w=i%5?1.5:3.5; s+=`<line x1="${100+Math.sin(a)*(90-l)}" y1="${100-Math.cos(a)*(90-l)}" x2="${100+Math.sin(a)*88}" y2="${100-Math.cos(a)*88}" stroke-width="${w}" class="at"/>`; }
  for(let i=1;i<=12;i++){ const a=i*Math.PI/6; s+=`<text x="${100+Math.sin(a)*68}" y="${100-Math.cos(a)*68+7}" class="an">${i}</text>`; }
  return s+'<line id="aH" x1="100" y1="100" x2="100" y2="55" class="ah"/><line id="aM" x1="100" y1="100" x2="100" y2="30" class="am"/><line id="aS" x1="100" y1="112" x2="100" y2="24" class="as"/><circle cx="100" cy="100" r="5" class="ac"/>';
}
setInterval(()=>{ const c=document.getElementById('anaClk'); if(!c) return; const d=new Date(); const s=d.getSeconds(), m=d.getMinutes()+s/60, hr=(d.getHours()%12)+m/60;
  const set=(id,deg)=>{ const e=document.getElementById(id); if(e) e.setAttribute('transform',`rotate(${deg} 100 100)`); };
  set('aH',hr*30); set('aM',m*6); set('aS',s*6); },250);
Object.assign(ACTS,{ clkmode:(el,d)=>{ S.set.clockAnalog=!!d.c; save(); render(); } });

/* ---- 月の満ち欠け（計算で出す。だいたい半日くらいの誤差） ---- */
const SYN=29.530588853;
function moonAge(date){ const jd=date.getTime()/86400000+2440587.5; return ((jd-2451550.1)%SYN+SYN)%SYN; }
function moonAt(ymdStr){ const [y,m,d]=ymdStr.split('-').map(Number); return moonAge(new Date(y,m-1,d,12)); }
function moonEmoji(a){ const i=Math.round(a/SYN*8)%8; return ['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'][i]; }
function moonName(a){ if(a<1.5||a>28) return '新月'; if(Math.abs(a-14.77)<1) return '満月'; if(Math.abs(a-7.4)<1) return '上弦'; if(Math.abs(a-22.1)<1) return '下弦'; return ''; }
/* 満月・新月の日：その日の正午の月齢が、いちばん近い日 */
function moonEvents(y,m){ const out=[]; const days=new Date(y,m,0).getDate();
  for(let d=1;d<=days;d++){ const s=`${y}-${pad(m)}-${pad(d)}`; const a=moonAt(s); const prev=moonAge(new Date(y,m-1,d-1,12)), next=moonAge(new Date(y,m-1,d+1,12));
    const dist=x=>Math.abs(x-14.77); if(dist(a)<=dist(prev)&&dist(a)<dist(next)&&dist(a)<1.2) out.push([d,'🌕','満月']);
    const dn=x=>Math.min(x,SYN-x); if(dn(a)<=dn(prev)&&dn(a)<dn(next)&&dn(a)<1.2) out.push([d,'🌑','新月']); }
  return out; }
function vMoon(){
  const ym=UI.moonYm||today().slice(0,7); const [y,m]=ym.split('-').map(Number);
  const first=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate(); const t=today();
  const ev=moonEvents(y,m); const evd={}; ev.forEach(([d,e,n])=>evd[d]=n);
  let cells=''; for(let i=0;i<first;i++) cells+='<div></div>';
  for(let d=1;d<=days;d++){ const s=`${y}-${pad(m)}-${pad(d)}`; const a=moonAt(s);
    cells+=`<div class="mcell ${s===t?'today':''} ${evd[d]==='満月'?'full':''}"><span class="md">${d}</span><span class="me">${moonEmoji(a)}</span>${evd[d]?`<span class="mn">${evd[d]}</span>`:''}</div>`; }
  const pm=m===1?`${y-1}-12`:`${y}-${pad(m-1)}`, nm=m===12?`${y+1}-01`:`${y}-${pad(m+1)}`;
  const a0=moonAt(t);
  return sub('満月カレンダー',`<div class="sec mtoday"><span class="big">${moonEmoji(a0)}</span><div><b>今日の月</b><br>月齢 ${a0.toFixed(1)}　${moonName(a0)||''}</div></div>
  <div class="btns" style="align-items:center"><button class="btn plain" data-act="moonym" data-c="${pm}">‹ 前の月</button><b style="flex:1;text-align:center">${y}年${m}月</b><button class="btn plain" data-act="moonym" data-c="${nm}">次の月 ›</button></div>
  <div class="mgrid">${'日月火水木金土'.split('').map(w=>`<div class="mw">${w}</div>`).join('')}${cells}</div>
  <div class="sec"><h3>この月の満月・新月</h3>${ev.map(([d,e,n])=>`<div>${e} ${m}月${d}日 ${n}</div>`).join('')||'<p class="muted">ありません</p>'}</div>
  <p class="small muted">月の形は計算で出しています。満月・新月の日は半日ほどずれることがあります。</p>`,{crumb:'便利道具'});
}
Object.assign(ACTS,{ moonym:(el,d)=>{ UI.moonYm=d.c; render(); } });

/* ---- 潮見表：潮回り（大潮・中潮・小潮・長潮・若潮）は月齢から。満潮・干潮の時刻は気象庁の潮位表へ ---- */
function shioOf(a){ const d=Math.floor(a+0.5)%30;
  const T=['大潮','大潮','大潮','中潮','中潮','中潮','中潮','小潮','小潮','小潮','長潮','若潮','中潮','中潮','大潮','大潮','大潮','大潮','中潮','中潮','中潮','中潮','小潮','小潮','小潮','長潮','若潮','中潮','中潮','大潮'];
  return T[d]; }
const SHIO_EXPLAIN={'大潮':'満ち引きが大きい日。潮干狩りや釣りによい日です','中潮':'満ち引きがほどほどの日','小潮':'満ち引きが小さい日','長潮':'満ち引きがとても小さく、ゆっくりな日','若潮':'長潮のあと、満ち引きがまた大きくなり始める日'};
function vTide(){
  const t=today(); const rows=[]; for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()+i); const s=ymd(d); const a=moonAt(s); rows.push([s,shioOf(a),moonEmoji(a)]); }
  const a0=moonAt(t), s0=shioOf(a0);
  return sub('潮見表',`<div class="sec mtoday"><span class="big">🌊</span><div><b>今日は「${s0}」</b><br><span class="small">${SHIO_EXPLAIN[s0]}</span></div></div>
  <div class="sec"><h3>これから7日</h3><div class="list">${rows.map(([s,n,e])=>`<div class="row"><span class="t"><b>${jpDate(s,true).replace(/^\d+年/,'')}</b></span><span>${e} ${n}</span></div>`).join('')}</div></div>
  <a class="row" target="_blank" rel="noopener" href="https://www.data.jma.go.jp/kaiyou/db/tide/suisan/index.php"><span class="em">🕐</span><span class="t"><b>満潮・干潮の時刻（気象庁の潮位表）</b><span>近くの港を選ぶと、時刻と潮の高さが見られます</span></span><span class="go">›</span></a>
  <p class="small muted">潮回りは月の形から出しています。満潮・干潮の時刻は場所によって違うので、気象庁の潮位表で見てください。</p>`,{crumb:'便利道具'});
}
