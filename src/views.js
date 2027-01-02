/* ===== 画面 ===== */
const IN_FRAME=(()=>{try{return window.top!==window;}catch(e){return true;}})();
let stack=['home'];
const UI={plArea:'home',plNear:null,editGrid:false,dayCat:'',calCat:'',pCat:'',pQ:'',plBig:'',plQ:'',plK:'',shopTab:'all',memoSrc:'',memoQ:'',toolTab:'clock',openReds:new Set(),confirm:''};
const cur=()=>stack[stack.length-1];
function go(r,replace){
  UI.confirm='';
  /* カレンダーをよそから開いたときは、いつもマス目で出す */
  if(!replace&&String(r).startsWith('cal')&&!String(cur()).startsWith('cal')){ UI.calView=''; UI.calWk=''; }
  /* ビジネスから開いたときだけ「仕事」にしぼる。ほかから開いたら、しぼりを外す */
  if(!replace&&!UI.keepCat){ if(String(r).startsWith('cal')&&!String(cur()).startsWith('cal')) UI.calCat=''; if(r==='people'&&cur()!=='people') UI.pCat=''; }
  UI.keepCat=false;
  if(replace) stack[stack.length-1]=r; else stack.push(r);
  if(!IN_FRAME){ try{ replace?history.replaceState(null,'','#'+r):history.pushState(null,'','#'+r);}catch(e){} }
  render(); window.scrollTo(0,0);
}
function back(){
  if(stack.length>1){ if(!IN_FRAME){ history.back(); return; } stack.pop(); render(); window.scrollTo(0,0); }
  else go('home',true);
}
window.addEventListener('popstate',()=>{ if(IN_FRAME) return; if(UI.skipPop){ UI.skipPop=false; return; } const r=decodeURI(location.hash.slice(1))||'home'; if(stack.length>1&&stack[stack.length-2]===r) stack.pop(); else stack=r==='home'?['home']:['home',r]; render(); });

function openNode(id){
  const im=implOf(id);
  /* ビジネスのカレンダー・人物帳は、ふつうのカレンダー・人物帳の「仕事」だけを見せる（12/3 本人OK） */
  if(String(id).startsWith('ビジネス/カレンダー')){ UI.calCat='work'; UI.keepCat=true; }
  if(String(id).startsWith('ビジネス/ビジネス人物帳')){ const c=S.set.pcats.find(c=>c.name==='仕事'); if(c){ UI.pCat=c.id; UI.keepCat=true; } }
  const R={cal:'cal/'+today().slice(0,7),people:'people',places:'places',shops:'shops',memo:'memo',tools:'tools',search:'search/',settings:'settings',data:'data',weather:'weather',otayori:'otayori',meds:'meds'};
  go(im?(R[im]||im):'node/'+id);
}

const BOO_IMG=`<img src="${BOO_F}" alt="ぶーちん">`;
function sub(title,body,opt={}){
  return `<div class="hd"><button class="ib" data-act="back" aria-label="もどる">← もどる</button><div class="grow"><h1>${h(title)}</h1>${opt.crumb?`<div class="small muted crumb">いまいる場所：${opt.crumb}</div>`:''}</div><button class="topbtn" data-go="home" aria-label="ホーム画面へ">🏠ホーム</button></div>${body}${/* 12/6 本人U4：設定の画面は一番下に「ホームへ」 */ String(opt.crumb||'').startsWith('設定・機能')&&!opt.noHomeEnd?'<div class="btns sethome"><button class="btn plain" data-go="home">🏠 ホームへ</button></div>':''}${/* 12/6 本人U16：「つぎへ」（大カテゴリー9つ）をほかの画面にも。設定・入力の画面と、もう付いている画面は除く */
  !opt.noNext&&!String(opt.crumb||'').startsWith('設定・機能')&&!body.includes('nextnav')&&!body.includes('<form')&&typeof nextNav==='function'?nextNav([],opt.here||''):''}`;
}
/* 12/6 本人U2：設定・機能は5つの柱（スマホの設定アプリと同じ分け方） */
function setPillars(){ const p=(go,em,t,sub,act)=>`<button class="row pillar" ${act?`data-act="${act}"`:`data-go="${go}"`}><span class="em">${em}</span><span class="t"><b>${t}</b><span>${sub}</span></span><span class="go">›</span></button>`;
  return `<div class="pillars">${/* 12/13 本人：おすすめ機能（便利道具も中に）は設定・機能のいちばん上。モードになじむ薄い色 */p('osusume','⭐','おすすめ機能・便利道具','よく使う道具がここに全部あります。押せばすぐ使えます').replace('class="row pillar"','class="row pillar osu"')}${p('modeset','🎨','モード設定（ホームデザイン）',`今：${h(MODE_NAME[S.set.mode]||MODE_NAME.normal)}・${h(styleName())}`)}${p('','🏠','ホームのボタン','ホーム（トップ）に出すもの・ボタンの色・外のアプリ','topset')}${p('','💾','データとバックアップ','バックアップ・書き出し・読み込み・自動の控え','setdata')}${p('moshi','🚨','もしもの時','もしもの時の画面・おたすけの準備・緊急時カード')}${p('features','🔌','機能のオン・オフ','使わない機能を見えないようにする')}${p('helpset','📖','使い方・お問い合わせ','機能の一覧・使い方ガイド・メニューの全体図・ご意見')}</div><h3 class="pilsub">そのほかの設定</h3>`; }
/* 12/12 本人「本当によく使うような機能だけ紹介したい」：おすすめ機能（設定・機能の6つ目のボタン）。押せばすぐ使えるものだけ */
function vOsusume(){ /* 12/13 本人：便利道具（9つ）もここへ。見出しで4つに分ける */
  const t=(em,n,d,attr)=>`<button class="ostile" ${attr}><span class="em">${em}</span><b>${n}</b><small>${d}</small></button>`;
  const a=(em,n,d,u)=>`<a class="ostile" href="${u}" target="_blank" rel="noopener"><span class="em">${em}</span><b>${n}</b><small>${d}</small></a>`;
  const g=(title,tiles)=>`<h3 class="osh">${title}</h3><div class="osgrid">${tiles}</div>`;
  return sub('おすすめ機能・便利道具',
   g('🚶 お出かけ',t('🏠','家に帰る','すぐ道案内','data-act="gohome"')+t('📍','現在地メモリー','覚えて戻る・送る','data-act="park"')+t('🏬','ショッピング施設の<br>フロア図','店名で開く','data-go="floor"')+t('🗺️','登録地への案内','よく行く場所へ','data-go="dests"')+t('🌍','地図をくわしく','Earth・航空写真・ゼンリン','data-act="mapxs"')+t('🏕️','宿・キャンプ・<br>車中泊','泊まる所をさがす','data-go="stay"')+t('👨‍👩‍👧','家族と居場所を共有','Googleマップで見守り','data-act="locshare"')+t('📱','スマホを探す','なくしたとき','data-act="findphone"'))
   +g('🧰 暮らしの道具',t('🔳','QRコード','かざして読む','data-go="tools/qr"')+t('🔦','ライト','カメラのライト・画面ライト','data-go="tools/light"')+t('🔍','虫めがね','小さな字を大きく','data-go="tools/mushi"')+t('🔊','読み上げ','文やメモを耳で聞く','data-go="tools/yomu"')+`<label class="ostile"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden><span class="em">📷</span><b>カメラ</b><small>写真帳やメモへ</small></label>`+t('🧮','計算機','税込み・割り勘','data-go="tools/calc"')+t('✍️','敬語・文章','直す・文例','data-go="keigo"')+t('〒','郵便番号帳','〒と住所','data-go="tools/zip"')+t('🌕','満月カレンダー','月の形','data-go="tools/moon"')+t('🌊','潮見表','大潮・小潮','data-go="tools/tide"')+t('💾','バックアップ','データを守る','data-act="bkgo"'))
   +g('⏰ 時間の道具',t('🕐','時計','数字と針','data-go="tools/clock"')+t('🌏','世界の時計','外国の時刻','data-go="tools/world"')+t('⏲️','タイマー','料理・薬・駐車','data-go="tools/timer"')+t('⏱️','ストップ<br>ウォッチ','時間をはかる','data-go="tools/sw"'))
   +g('🔍 Googleの道具',t('📅','Googleカレンダーへ','閉じていても知らせる','data-act="gcalpick"')+a('🔎','写真で調べる','Googleレンズ',GURL.lens)+a('🈂️','カメラで翻訳','外国語を日本語に',GURL.ctrans))
   +`<p class="osmore">この他にも、たくさんの機能があります。<br>すべて見たい方はこちらへ</p>
   <button class="btn big" data-go="feats" style="width:100%">📋 機能の一覧を見る</button>`,{crumb:'設定・機能'});
}
function vHelpSet(){ const r=(go,em,t,s2)=>`<button class="row" data-go="${go}"><span class="em">${em}</span><span class="t"><b>${t}</b><span>${s2}</span></span><span class="go">›</span></button>`;
  return sub('使い方・お問い合わせ',`<div class="list">${r('feats','📋','機能の一覧','どんな機能があるかを、カテゴリーごとに全部見られます（準備中も）')}${r('guide','📖','使い方・機能の説明','ライフサポート万能アプリ「BOOTIN」の機能の説明がぜんぶ見られます')}${r('menumap','🗺️','メニューの全体図','どのボタンの中に、どの機能があるかを一覧で見られます')}${r('otayori','📬','管理者からのお便り','お知らせ・新しい機能の案内')}${r('kuro','🐈‍⬛','クロにゃんに聞く','知りたいことを書くと、その機能を教えてくれます')}${r('iken','📮','ご意見・ご要望','使いにくいところ、ほしい機能を送れます')}${r('aisatsu','✉️','ぶーちんからのごあいさつ','このアプリを作った理由と、お願い')}${r('taikai','🚪','退会（枠をゆずる）','あまり使わない方は、遠慮なく枠をおゆずりください')}</div>`,{crumb:'設定・機能'}); }
function crumbOf(id){ const parts=[]; let n=NODES[NODES[id]?.parent]; while(n){parts.unshift(n.name); n=NODES[n.parent];} return parts.map(h).join(' › '); }
function sayBoo(text){return `<div class="say">${BOO_IMG}<div class="b">${text}</div></div>`;}

/* ---------- ホーム画面 ---------- */
const WXT={0:['☀️','晴れ'],1:['🌤️','晴れ'],2:['⛅','くもり時々晴れ'],3:['☁️','くもり'],45:['🌫️','きり'],48:['🌫️','きり'],51:['🌦️','小雨'],53:['🌦️','小雨'],55:['🌧️','雨'],56:['🌧️','冷たい雨'],57:['🌧️','冷たい雨'],61:['🌧️','雨'],63:['🌧️','雨'],65:['🌧️','強い雨'],66:['🌧️','冷たい雨'],67:['🌧️','冷たい雨'],71:['🌨️','雪'],73:['🌨️','雪'],75:['❄️','大雪'],77:['🌨️','雪'],80:['🌦️','にわか雨'],81:['🌧️','にわか雨'],82:['⛈️','激しい雨'],85:['🌨️','にわか雪'],86:['❄️','大雪'],95:['⛈️','雷雨'],96:['⛈️','雷雨'],99:['⛈️','雷雨']};
const wxt=c=>WXT[c]||['🌡️',''];
function menuCells(){
  return S.set.grid.slice(0,9).filter(id=>NODES[id]&&!isOff(id)).map(id=>`<button class="cell" data-act="open" data-id="${h(id)}"><span class="em">${emojiOf(id)}</span><span class="nm">${h(shortName(id))}</span></button>`).join('');
}
function vHome(){
  if(S.set.mode==='biz'&&!UI.editGrid) return vBizHome();
  const t=today(); const l=lunar(t); const elder=S.set.mode==='elder'; const stu=S.set.mode==='student';
  const nw=(S.set.mode==='normal'||S.set.mode==='student')&&!UI.editGrid; const tsh=topShow();
  /* 12/5 本人：BOOTINシアター（キャラありのいつものデザイン）では、好きな画像を時計と天気の右3分の1に */
  const th=nw&&!(typeof coolStyle==='function'&&coolStyle())&&!fxOn(); tsh.th=th;
  const items=itemsOn(t,undefined,'home').slice(0,4);
  let grid=S.set.grid.slice(0,9); while(grid.length<9) grid.push('');
  const show=grid;
  const cells=show.map((id,i)=>{
    const n=NODES[id]; const ok=n&&!isOff(id);
    const ctl=UI.editGrid?`<span class="ctl"><button data-act="gmove" data-i="${i}" data-d="-1" aria-label="前へ">◀</button><button data-act="gpick" data-i="${i}" aria-label="変える">✎</button><button data-act="gmove" data-i="${i}" data-d="1" aria-label="後ろへ">▶</button></span>`:'';
    if(!ok) return `<div class="cell empty" ${UI.editGrid?'':`data-act="gpick" data-i="${i}" role="button" tabindex="0"`}><span class="em">＋</span><span class="nm">空き</span>${ctl}</div>`;
    const tag=UI.editGrid?'div':'button';
    return `<${tag} class="cell" ${UI.editGrid?'':`data-act="open" data-id="${h(id)}"`}><span class="em">${emojiOf(id)}</span><span class="nm">${h(shortName(id))}</span>${ctl}</${tag}>`;
  }).join('');
  const star=S.events.filter(e=>e.top&&occurs(e,t));
  const todaySec=`${(notiOn('star','home')?star:[]).map(e=>`<button class="evstar" data-noti="star" data-go="ev/${e.id}"><span class="em">⭐</span><span class="t"><b>${h(e.title)}</b><span>今日 ${e.time?e.time.replace(/^0/,'')+'から':'（時間なし）'}${e.place?'　'+h(e.place):''}</span></span><span class="go">›</span></button>`).join('')}${typeof cdRows==='function'&&notiOn('cd','home')?`<div data-noti="cd">${cdRows()}</div>`:''}<div class="sec t-today"><h2>今日の予定 <button class="detb" data-go="day/${t}">詳細を見る ›</button></h2>${tobanTag()}
    ${items.length?`<div class="evs">${items.map(it=>evRow(it,t,true)).join('')}</div>`:`<p class="muted" style="margin:0">今日の予定はまだありません。</p>`}
    <div class="btns evaddrow">${(()=>{const cc=choreCells();return `<button class="btn evadd" data-go="evnew/${t}">${cc?'＋ 予定':'＋ 予定を入れる'}</button>${cc}`;})()}</div>${medLow()}</div>`;
  /* 12/5 本人OK：通常・学生のホームでは今日の予定を1行に（次の予定だけ、押すと1日のカード） */
  const todayN=(()=>{ const all=itemsOn(t,undefined,'home'); const now=new Date().toTimeString().slice(0,5);
    const nx=all.find(it=>it.time&&it.time>=now)||all.find(it=>!it.time)||null;
    const nm=it=>it.k==='ev'?it.e.title:it.k==='bd'?it.p.name+'さんの誕生日':it.a.name;
    const gmN=gomiOn(t).length&&notiOn('gomi','home')?1:0; const rest=nx?all.length-1+gmN:0; const cc=choreCells();
    return `${star.map(e=>`<button class="evstar" data-go="ev/${e.id}"><span class="em">⭐</span><span class="t"><b>${h(e.title)}</b><span>今日 ${e.time?e.time.replace(/^0/,'')+'から':'（時間なし）'}${e.place?'　'+h(e.place):''}</span></span><span class="go">›</span></button>`).join('')}${typeof cdRows==='function'?cdRows():''}<div class="sec t-today tdn"><button class="tdl" data-go="day/${t}"><span class="tdh">今日の予定</span><span class="tdx">${nx?`${nx.time?`<b>${nx.time.replace(/^0/,'')}</b> `:''}${h(nm(nx))}${rest>0?`<small>ほか${rest}件</small>`:''}`:gmN?'🗑️ ゴミ出し':'<span class="muted">なし</span>'}</span><span class="go">›</span></button><button class="tdadd" data-go="evnew/${t}" aria-label="予定を入れる">＋</button></div>${cc?`<div class="btns evaddrow tdcc">${cc}</div>`:''}${tobanTag()}${medLow()}`; })();
  const fav=elder?S.people.filter(p=>p.fav&&p.phones&&p.phones[0]&&p.phones[0].num):[];
  const glow=clockGlowOn();
  const head0=elder?`<button class="ib hb moshi" data-go="moshi">🚨 もしもの時</button><button class="ib hb help" data-act="otasuke">🆘 おたすけ</button><button class="ib hb kuro" data-go="kuro"><img src="${charaImg('kuro')}" alt="">聞く</button>`
    :stu?`<button class="ib hb dic" data-go="dict/kokugo">国語</button><button class="ib hb dic" data-go="dict/kanwa">漢和</button><button class="ib hb dic" data-go="dict/waei">和英</button><button class="ib hb kuro" data-go="kuro"><img src="${charaImg('kuro')}" alt="">聞く</button>`
    :`<button class="ib hb kuro" data-go="kuro"><img src="${charaImg('kuro')}" alt="">クロにゃんに聞く</button>`;
  return `
  <div class="hcol1"><div class="hd hhd"><button class="brand grow" data-act="opening" aria-label="BOOTIN（オープニングを見る）"><img src="${BOO_F}" alt=""><span class="bn">BOOTIN<i class="tkmark">体験版</i></span></button>${impLight()}
    ${elder||stu?'':head0}${stu&&nw?menuBtn():elder||stu?'<button class="ib hb gear gtxt" data-go="node/設定・機能" aria-label="設定・機能（モードの切りかえもここ）">⚙️ 設定・機能</button>':nw?menuBtn():'<button class="ib hb ghost icon gear" data-go="node/設定・機能" aria-label="設定・機能">⚙️</button>'}</div>${elder||stu?`<div class="hbtns ${elder?'el':'st'}">${head0}</div>`:''}
  ${fxOn()?fxHero():''}${th?'<div class="tth"><div class="tthl">':''}<div class="clockrow ${nw&&!tsh.cam?'nocam':''} ${nw&&cbPhotoTop(tsh,th)?'cbph':''}" ${fxOn()||(nw&&!tsh.clock)?'hidden':''}>${nw&&cbPhotoTop(tsh,th)?`<div class="cbphw">${topImgBox(1)}</div>`:''}<div class="clockw"><button class="clock ${glow?'glow':''}" id="clockBox" data-go="tools/clock"><span class="d" id="clockD">${jpDate(t)}</span><span class="t" id="clockT">--:--</span>
    <span class="k">${wareki(t)}${l?`・旧暦${l.leap?'閏':''}${l.m}月${l.d}日・${rokuyo(t)}`:''}${sekki(t)?`・${sekki(t)}`:''}${holJP(t)?`・${holJP(t)}`:''}</span></button>
    <button class="cglow" data-act="cglow" aria-label="時計の光り方を変える（今：${['光らない','夜だけ光る','いつも光る'][['off','night','on'].indexOf(S.set.clockGlow||'off')]}）">${{off:'✨',night:'🌙',on:'💡'}[S.set.clockGlow||'off']}</button></div>
    ${nw&&!tsh.cam?'':`${elder?'<div class="camcol">':''}<label class="camb" aria-label="カメラで撮る"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden><span class="em">📷</span><b>カメラ</b><small>押すとすぐ撮れます</small></label>${elder?nearCamBtn()+'</div>':''}`}</div>${th?`</div><div class="tthr">${topImgBox(1)}</div></div><div class="tth tth2"><div class="twx">${tsh.wx?wxMini():''}</div>${styleBtn(1)}</div>`:''}
  ${elder&&UI.nearOpen&&!S.set.nearOff?nearRow(false):''}${bosaiBar()}
  ${nw?topBtnsN(tsh):''}${UI.editGrid||nw?'':`<div class="topnav top0 ${elder?'elder':''}"><div class="t0l">${wxMini()}<button class="cell srchb" data-go="search/" aria-label="アプリ内検索"><span class="em">🔍</span><span class="nm">アプリ内<br>検索</span></button>
    ${/* 12/3 本人A案：9つの枠を入れかえて、見えなくなった赤枠のカテゴリーがある人にだけ出す */ ROOTS.slice(0,9).some(r=>!(S.set.grid||[]).slice(0,9).includes(r))?`<button class="qb q-menu" data-act="menu" aria-label="基本メニュー（赤枠のカテゴリーがいつでも出ます）"><span class="em">▦</span><span>基本メニュー</span></button>`:''}</div></div>`}
  ${UI.editGrid?`<div class="editbar edtop"><span><b>ボタンの並べかえ中</b><br><span class="small">◀ ▶ で並べかえ、✎ で中身を変えます</span></span><button class="ib" data-act="gedit">✓ 完了</button></div>`:''}
  ${nw?'':UI.editGrid?`<div class="grid">${cells}</div>`:`<div class="topnav ${elder?'elder':''}"><div class="grid compact sq">${stu?stuCells9():cells}</div>
    <div class="quick"><button class="qb q-cal" data-go="cal/${t.slice(0,7)}"><span class="em">📅</span><span>カレンダー</span></button>
    <button class="qb q-day" data-go="day/${t}"><span class="em">🗓️</span><span>1日のカード</span></button>
    <button class="qb q-navi ${elder?'nabi':''}" data-go="navi"><span class="em">🧭</span><span>ナビ</span></button></div></div>`}
  ${elder&&!UI.editGrid?`<div class="elgo"><button class="btn big" data-act="gohome">🏠 家に帰る</button><button class="btn big plain" data-go="dests">📍 登録地への案内</button></div>`:''}${quickRows()}${UI.editGrid?'':nearStrip()}
  ${nw?miniRowN(tsh,th):''}${rainNote()}${laundryBar()}${nw?'':bkBar()}
  <div class="mobile-only">${nw?todayN:todaySec}</div>${stuTop()}${S.set.mode==='elder'?medTop():''}${nw?'':myBtns()}
  ${nw?'':`<div class="minirow">${miniCal()}<div class="minibox">${topImgBox()}</div></div>`}
  ${/* 12/6 本人：「ホームに出すものを変える」はお知らせのように見えるので、ホームからは外し、決まった場所（設定・機能／≡メニューの一番下）に置く */ nw||UI.editGrid?'':`<button class="setbig" data-go="node/設定・機能"><span class="em">⚙️</span><span class="t"><b>設定・機能</b><small>モードの切りかえ・ホームに出すもの・データ・使い方</small></span><span class="go">›</span></button>${otaMini()?`<div class="editbar end">${otaMini()}</div>`:''}`}
  ${newsBox()}${UI.editGrid?'':featBig()+TAIKEN_NOTE}
  </div><div class="hcol2 pc-only">${todaySec}${topCal()}</div>`;
}
const TAIKEN_NOTE='<p class="tknote">現在このアプリは体験版です</p>';
/* 12/17 本人：ホームの一番下（ニュースの下）に、目立つ「機能の一覧を見る」 */
function featBig(){ return `<button class="setbig featbig" data-go="featpick"><span class="em">📋</span><span class="t"><b>機能の一覧を見る</b><small>できることを一覧で見られます</small></span><span class="go">›</span></button>`; }
/* 時計を光らせる：off／night（夜6時〜朝6時）／on */
function clockGlowOn(){ const g=S.set.clockGlow||'off'; if(g==='on') return true; if(g==='night'){ const hr=new Date().getHours(); return hr>=18||hr<6; } return false; }
/* ホームの小さい天気：マークと気温だけ。雨のときだけ「今 雨」 */
function wxName(){ const n=S.set.wx.name||''; return n==='今いる場所'?'現在地':n; }
function wxMini(){ const b=wxMini0(), r=typeof recBtn==='function'?recBtn():''; return r?`<span class="wxw">${b}${r}</span>`:b; }
function wxMini0(){
  const w=S.cache.wx&&S.cache.wx.data;
  if(!w) return `<button class="mini-wx" data-go="weather"><span class="big">🌤️</span><span class="t"><em>📍${h(wxName())}</em><b>天気</b></span></button>`;
  const c=w.current.weather_code, raining=RAINCODES.includes(c);
  return `<button class="mini-wx ${raining?'rain':''}" data-go="weather" aria-label="${h(S.set.wx.name)}の天気 ${h(wxt(c)[1])} ${Math.round(w.current.temperature_2m)}度"><span class="big">${wxt(c)[0]}</span><span class="t"><em>📍${h(wxName())}</em><b>${Math.round(w.current.temperature_2m)}℃</b>${raining?'<i>今 雨</i>':''}</span></button>`;
}
/* ぶーちんのお便り：キャラと「ぶーちんより」、新しいのが来たら「新着」 */
function otaKey(){ const o=OTAYORI[0]; return o?o.d+'|'+o.t:''; }
function otaMini(){ const isNew=S.set.otaSeen!==otaKey();
  return `<button class="mini-ota" data-go="otayori"><img src="${BOO_F}" alt=""><span class="t">ぶーちんより</span>${isNew?'<span class="newb">新着</span>':''}</button>`; }
/* 日にちだけの小さいカレンダー（どこを押しても大きいカレンダーが開く。日にちは大きいカレンダーで選ぶ） */
function miniCal(){
  const t=today(); const [y,m]=t.split('-').map(Number); const first=new Date(y,m-1,1), days=new Date(y,m,0).getDate();
  let cells=''; for(let i=0;i<first.getDay();i++) cells+='<span></span>';
  for(let d=1;d<=days;d++){ const s=`${y}-${pad(m)}-${pad(d)}`; const wd=(first.getDay()+d-1)%7; const has=itemsOn(s).length>0;
    cells+=`<button class="${s===t?'td':''} ${has?'has':''} ${wd===0||holJP(s)?'su':wd===6?'sa':''}" data-go="cal/${t.slice(0,7)}" aria-label="${m}月${d}日${has?' 予定あり':''}">${d}${has?'<i></i>':''}</button>`; }
  return `<div class="minical" data-go="cal/${t.slice(0,7)}" role="button"><button class="mch" data-go="cal/${t.slice(0,7)}">${y}年${m}月 <span>大きく ›</span></button><div class="mcw">${'日月火水木金土'.split('').map((x,i)=>`<span class="${i===0?'su':i===6?'sa':''}">${x}</span>`).join('')}</div><div class="mcg">${cells}</div></div>`;
}
function evRow(it,s,compact,tools){
  if(it.k==='an'){ const a=it.a; return `<div class="ev" style="border-left-color:${it.color}"><span class="tm">${a.em||(a.me?'🎂':'💐')}</span><span class="bd"><button style="all:unset;cursor:pointer;display:block" data-go="${a.go||(a.em?'kids':'profile')}"><b>${h(a.name)}${a.age!=null?`（${a.age}歳）`:''}${it.yrs!=null?`（${it.yrs}${a.me?'歳':'周年'}）`:''}</b>${a.memo&&!compact?`<span>${h(a.memo)}</span>`:''}</button></span></div>`; }
  if(it.k==='bd'){ const p=it.p; const tel=p.phones&&p.phones.find(x=>x.num);
    return `<div class="ev" style="border-left-color:${it.color}"><span class="tm">🎂</span><span class="bd"><button style="all:unset;cursor:pointer" data-go="person/${p.id}"><b>${h(p.name)}さんの誕生日${it.age!=null?`（${it.age}歳）`:''}</b></button>${tel&&!compact?`<span class="minis"><a class="mini tel" href="${telHref(tel.num)}">📞 電話</a></span>`:''}</span></div>`; }
  const e=it.e; const pl=placeOf(e); const ppl=(e.people||[]).map(id=>S.people.find(p=>p.id===id)).filter(Boolean);
  const tm=e.time?(e.time+(e.etime&&!compact?`<br><span class="small muted">〜${e.etime}</span>`:'')):(e.tmode==='unknown'?'<span class="unk">時刻<br>不明</span>':'終日');
  return `<div class="ev" style="border-left-color:${it.color}"><span class="tm">${tm}</span><span class="bd">
    ${tools?'<div class="evtx">':`<button style="all:unset;cursor:pointer;display:block" data-go="${compact&&s?'day/'+s:'ev/'+e.id+(e.rep&&s?'~'+s:'')}">`}<b>${h(e.title)}</b>${pl&&pl.id&&plClosed(pl.id,s||e.date)?'<span style="color:#c0392b;font-weight:700">⚠️ この日は定休日です</span>':''}
    <span>${h(evCat(e.cat).name)}${e.rep?'・'+repLabel(e):''}${pl?'・📍'+h(pl.name):''}${ppl.length?'・'+ppl.map(p=>h(p.name)).join('、'):''}</span>
    ${e.memo&&!compact?`<span>${h(e.memo)}</span>`:''}${tools?'</div>':'</button>'}
    ${!compact&&(pl||ppl.some(p=>p.phones&&p.phones[0]&&p.phones[0].num))?`<span class="minis">${pl?mapBtns(pl.q):''}${ppl.filter(p=>p.phones&&p.phones[0]&&p.phones[0].num).map(p=>`<a class="mini tel" href="${telHref(p.phones[0].num)}">📞 ${h(p.name)}</a>`).join('')}</span>`:''}
  </span>${tools?`<span class="evtools"><button class="mini edit" data-go="ev/${e.id}${e.rep&&s?'~'+s:''}">✏️ 直す</button><button class="mini del" data-act="evdel2" data-id="${e.id}">削除</button></span>`:''}</div>`;
}

/* ---------- 枠のページと【準備中】 ---------- */
const WHEN={'★★':['s','年明け'],'♠♠':['p','3月ごろ'],'♥♥':['p','その後']};
function detBtn(k){ return `<button class="detb" data-act="det" data-c="${k}" aria-expanded="${!!(UI.det||{})[k]}">詳細説明 ${(UI.det||{})[k]?'▲':'▼'}</button>`; }
function detOn(k){ return !!(UI.det||{})[k]; }
function vNode(id){
  const n=NODES[id]; if(!n) return sub('見つかりません','<p>この画面は見つかりませんでした。</p>');
  if(n.lv==='y'||!n.kids.length){
    const items=n.items||[];
    return sub(n.name,`${lvBand(n)}<div class="junbi">${BOO_IMG}<div><span class="stamp">【準備中】</span></div><p>「${h(n.name)}」はただいま準備中です。<br>できたら、ぶーちんのお便りでお知らせします。</p></div>
      ${items.length?`<div class="sec"><h3>この中に入る予定のもの</h3><ul class="plan">${items.map(([t,c,w])=>`<li>${WHEN[w]?`<span class="when ${WHEN[w][0]}">${WHEN[w][1]}</span>`:''}<span>${h(t)}</span></li>`).join('')}</ul></div>`:''}
      <div class="btns"><button class="btn plain" data-act="qmemo">✏️ ここに欲しいことをさらっとメモ</button></div>${redOf(id)==='ビジネス'?nextNav([],id):''}`,{crumb:crumbOf(id)});
  }
  const kids=n.kids.filter(k=>!isOff(k)&&!NODES[k].tool&&!(id==='店・利用施設'&&SHOP_DOOR_IDS.includes(k))).sort((a,b)=>hasImpl(b)-hasImpl(a)); const hidden=n.kids.filter(k=>isOff(k)||NODES[k].tool).length;
  const rc=redOf(id), mc=S.memos.filter(m=>m.kept&&m.cat===rc).length;
  return sub(n.name,`${lvBand(n)}${/* 12/6 本人U2：設定・機能は5つの柱を上に */ id==='設定・機能'?setPillars():''}${id==='店・利用施設'?shopDoors():''}<div class="list lvlist lv-${n.lv==='r'?'b':'y'}">${kids.map(k=>{const kn=NODES[k];const ok=readyOf(k);
      return `<button class="row" data-act="open" data-id="${h(k)}"><span class="em">${emojiOf(k)}</span><span class="t"><b>${h(kn.name)}</b><span>${kn.sub?h(kn.sub):kn.kids.length?kn.kids.map(x=>NODES[x].name).join('・'):(kn.items||[]).slice(0,2).map(x=>x[0]).join('・')}</span></span>${badgeOf(k)}<span class="go">›</span></button>`;}).join('')}</div>
    ${id==='おたのしみ'&&['black','ladies','white','fashion','sepia','wafu','gal'].includes(S.set.style)?`<p class="small" style="margin:6px 0">🎭 ぶーちん劇場（キャラの紹介・4コマ）は、デザインモードが「BOOTINシアター」のときだけ出ます。<button class="more" style="background:none;border:0;color:var(--accent);font-weight:700" data-go="settings">設定で変える</button></p>`:''}
    ${hidden?`<p class="small muted">オフにしている機能が${hidden}個あります。<button class="more" style="background:none;border:0;color:var(--accent);font-weight:700" data-go="features">設定で出す</button></p>`:''}<button class="row memorow" data-go="kiroku/${encodeURIComponent(rc)}"><span class="em">📒</span><span class="t"><b>${h(rc)}記録帳</b><span>${mc?mc+'件あります':'まだありません。押すと直接書けます'}</span></span><span class="badge ok">使える</span><span class="go">›</span></button>${id==='設定・機能'?`<button class="row adminrow" data-go="room"><span class="em">🔑</span><span class="t"><b>管理者専用室</b><span>（管理者以外はご遠慮ください）</span></span><span class="go">›</span></button><p class="small muted" style="text-align:center">この画面の版：${BUILD}</p>`:''}${redOf(id)==='ビジネス'&&id!=='ビジネス'?nextNav([],id):''}`,{crumb:crumbOf(id)});
}

/* ---------- 1日のカード ---------- */
function vDay(s){
  if(!/^\d{4}-\d\d-\d\d$/.test(s)) s=today();
  const l=lunar(s); const hj=holJP(s); const hc=holCN(s); const sk=sekki(s);
  /* 12/4 本人：色の説明はやめ、色の○だけ。時刻順、時刻のないものは下。ゴミは燃えるゴミ以外だけ脇に小さく。下は大カテゴリー9つ */
  const items=itemsOn(s,'','day').filter(it=>!(it.k==='an'&&(it.a.me?S.set.me.bdayOff:it.a.nocard))&&!(it.k==='bd'&&it.nocard)).slice().sort((a,b)=>(!a.time-!b.time)||a.time.localeCompare(b.time));
  /* 12/6 本人：ゴミ出しは（燃えるゴミも含めて全部）予定のいちばん最後に出す */
  const gm=dueOn('gomi')?gomiOn(s):[];
  return sub('1日のカード',`
  <div class="dayhd"><button class="arrow" data-go-r="day/${addDays(s,-1)}" aria-label="前の日">◀</button>
    <div class="c"><b class="${dayClass(s)}">${jpDate(s)}</b></div>
    <button class="arrow" data-go-r="day/${addDays(s,1)}" aria-label="次の日">▶</button></div>
  <div class="koyomi daykoyo"><span class="kk">${wareki(s)}</span>${l?`<span class="kk">旧暦 ${l.leap?'閏':''}${l.m}月${l.d}日</span><span class="kk">${rokuyo(s)}</span>`:''}${sk?`<span class="kk">${sk}</span>`:''}
    ${hj?`<button class="kk hol" data-act="explain" data-k="jp" data-n="${h(hj)}">🎌 ${h(hj)} ⓘ</button>`:''}${hc?`<button class="kk cn" data-act="explain" data-k="cn" data-n="${h(hc)}">中国：${h(hc)} ⓘ</button>`:''}
    ${s!==today()?`<button class="kk" data-go-r="day/${today()}">今日へ</button>`:''}</div>
  <!-- 12/22 本人「予定を入れる・月のカレンダーがスクロールしないと出ない」→ 日付のすぐ下に。予定も天気より上に -->
  <div class="btns daybtns"><button class="btn" data-go="evnew/${s}">＋ 予定を入れる</button><button class="btn plain" data-go="cal/${s.slice(0,7)}">📅 月のカレンダー</button></div>
  ${typeof dayTLToggle==='function'?dayTLToggle(items):''}
  ${UI.dayTL&&typeof dayTimeline==='function'&&items.some(it=>it.time)?dayTimeline(items,s):items.length||gm.length?`<div class="evs dayevs">${items.map(it=>evRow(it,s,false,true).replace('<b>',`<b><i class="evdot" style="background:${it.color}"></i>`)).join('')}${gm.length?`<button class="gomiband" data-go="gomi">🗑️ <b>ゴミ出し</b>　${gm.map(g=>`${g.em||''}${h(g.name)}`).join('・')}<span class="go">›</span></button>`:''}</div>`:`<div class="empty">この日の予定はありません。</div>`}
  ${dayInfo(s)}
  ${medDay(s)}
  <div class="sec"><div class="sh"><h3>📝 この日のメモ</h3><span class="mbtns">${speechOK()?'<button class="btn plain" data-act="qmemomic" style="flex:none">🎤 話して書く</button>':''}<button class="btn plain" data-act="memopick" style="flex:none">✏️ メモを書く</button></span></div>${dayMemos(s)}</div>
  ${typeof dueDay==='function'?dueDay(s):''}
  ${s===today()&&typeof owAsk==='function'?owAsk():''}
  <div class="btns"><button class="btn plain" data-act="duepick">⚙️ このカードに出すものを選ぶ</button></div>
  ${nextNav([['❤️ 健康の記録','健康/健康管理/健康管理']])}`);
}

/* 12/6 本人：1日のカードは「今日はここを見れば全部わかる」。天気・気温・雨・紫外線・日の出入り・月・花粉・星座のひとこと */
const SEIZA=[['やぎ座',120],['みずがめ座',219],['うお座',321],['おひつじ座',420],['おうし座',521],['ふたご座',622],['かに座',723],['しし座',823],['おとめ座',923],['てんびん座',1024],['さそり座',1123],['いて座',1222],['やぎ座',1232]];
function seizaOf(bd){ const md=+bd.slice(5,7)*100+ +bd.slice(8,10); return SEIZA.find(x=>md<x[1])[0]; }
const URANAI=['いつもより少し早く動くと、うれしいことがありそう。','人の話をゆっくり聞くと、いい知らせが届きそう。','小さな片づけが、気分を軽くしてくれる日。','久しぶりの人に連絡してみると、話がはずみそう。','無理をせず、早めに休むのが一番の運気アップ。','新しいお店やメニューを試すと、楽しい発見がありそう。','笑顔のあいさつが、思わぬ助けを呼んでくれそう。','お金の使い方を見直すと、すっきりする日。','外の空気を吸うと、いい考えが浮かびそう。','家族とのおしゃべりが、運を運んでくれそう。','ていねいな字でメモをすると、物事がうまく進みそう。','好きな音楽を聞くと、元気がわいてくる日。'];
const LUCKY=['赤','オレンジ','黄色','緑','青','紫','ピンク','白','茶色','金色','水色','黒'];
function uvLv(u){ return u<3?'弱い':u<6?'中くらい':u<8?'強い':u<11?'とても強い':'きわめて強い'; }
function dayInfo(s){
  const w=S.cache.wx&&S.cache.wx.data, d=w&&w.daily, i=d?d.time.indexOf(s):-1; const out=[];
  if(i>=0){ const c=d.weather_code[i];
    out.push(`<div class="di wide"><span class="dii">${wxt(c)[0]}</span><span><b>${h(wxt(c)[1])}</b>　最高 <b>${Math.round(d.temperature_2m_max[i])}℃</b> ／ 最低 <b>${Math.round(d.temperature_2m_min[i])}℃</b><br><span class="small">☔ 雨の確率 ${d.precipitation_probability_max[i]??'-'}%　📍${h(wxName())}</span></span></div>`);
    if(d.uv_index_max) out.push(`<div class="di"><span class="dii">🕶️</span><span>紫外線<br><b>${uvLv(d.uv_index_max[i]||0)}</b></span></div>`);
    if(d.sunrise&&d.sunset) out.push(`<div class="di"><span class="dii">🌅</span><span>日の出 ${d.sunrise[i].slice(11,16)}<br>日の入 ${d.sunset[i].slice(11,16)}</span></div>`);
  } else out.push(`<div class="di wide"><span class="dii">🌤️</span><span class="small">天気は今日から1週間先まで出ます。<button class="more" data-go="weather" style="background:none;border:0;color:var(--accent);font-weight:700">天気を見る</button></span></div>`);
  if(typeof moonAge==='function'){ const a=moonAge(new Date(s+'T12:00')); const nm=a<1.5||a>28?'新月':a>13.8&&a<15.8?'満月':a<7.4?'三日月のころ':a<11?'上弦のころ':a<22?'下弦のころ':'有明の月'; out.push(`<div class="di"><span class="dii">🌙</span><span>月齢 ${a.toFixed(1)}<br><b>${nm}</b></span></div>`); }
  out.push(`<a class="di" href="https://tenki.jp/pollen/" target="_blank" rel="noopener"><span class="dii">🌲</span><span>花粉の量<br><b>tenki.jpで見る ›</b></span></a>`);
  const bd=(S.set.me||{}).bday;
  if(/^\d{4}-\d\d-\d\d$/.test(bd||'')){ const z=seizaOf(bd); let hs=0; for(const ch of s+z) hs=(hs*31+ch.charCodeAt(0))>>>0;
    out.push(`<div class="di wide"><span class="dii">🔮</span><span><b>${z}</b>の今日のひとこと：${URANAI[hs%URANAI.length]}<br><span class="small">ラッキーカラー：${LUCKY[(hs>>4)%LUCKY.length]}（楽しみのための占いです）</span></span></div>`); }
  else out.push(`<button class="di wide" data-go="me"><span class="dii">🔮</span><span class="small">緊急時カードに生年月日を入れると、星座の今日のひとことが出ます ›</span></button>`);
  return `<div class="dinfo">${out.join('')}</div>`;
}
/* ---------- 月のカレンダー ---------- */
function calGrid(ym,cat){
  const [y,m]=ym.split('-').map(Number); const first=new Date(y,m-1,1); const start=new Date(y,m-1,1-first.getDay());
  const weeks=Math.ceil((first.getDay()+new Date(y,m,0).getDate())/7);
  return calCells(start,weeks,cat,d=>d.getMonth()!==m-1?'out':'');
}
function calFromToday(cat){
  const n=new Date(); const start=new Date(n.getFullYear(),n.getMonth(),n.getDate()-n.getDay()); const t=today();
  return calCells(start,5,cat,d=>{const s=ymd(d); if(s<t) return 'past'; const k=(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth(); return k===1?'nx':k>=2?'nx nx2':'';});
}
function topCal(){
  const mode=S.set.topCal||'from'; const t=today(); const ym=UI.topYm||'';
  const show=ym&&ym!==t.slice(0,7)?ym:'';
  const base=show||t.slice(0,7); const [y,m]=base.split('-').map(Number);
  const prev=ymd(new Date(y,m-2,1)).slice(0,7), next=ymd(new Date(y,m,1)).slice(0,7);
  const body=show?calGrid(show,''):(mode==='from'?calFromToday(''):calGrid(t.slice(0,7),''));
  return `<div class="sec t-cal"><h2>📅 カレンダー <button class="more" data-go="cal/${show||t.slice(0,7)}">大きく見る ›</button></h2>
  <div class="chips" style="padding-top:0"><button class="chip" aria-pressed="${!show&&mode==='from'}" data-act="topcal" data-c="from">今日から1か月</button><button class="chip" aria-pressed="${!show&&mode==='month'}" data-act="topcal" data-c="month">今月（${+t.slice(5,7)}月）</button></div>
  ${calNav(show?`${y}年${m}月`:(mode==='from'?'今日から1か月':`${y}年${m}月`),`data-act="topym" data-ym="${prev}"`,`data-act="topym" data-ym="${next}"`,show?`data-act="topym" data-ym=""`:'')}
  <div data-swipe="top" data-prev="${prev}" data-next="${next}">${body}</div>
  ${!show&&mode==='from'?`<p class="small muted" style="margin:4px 0 0">色の付いた日は来月です。</p>`:''}</div>`;
}
/* 前の月・次の月・今日 のボタン（左右に指でスライドしても動く） */
function calNav(title,pa,na,ta){
  return `<div class="calnav"><button class="btn plain" ${pa} aria-label="前の月">◀ 前の月</button><div class="c"><b>${title}</b>${ta?`<button class="todayb" ${ta}>今日へ</button>`:''}</div><button class="btn plain" ${na} aria-label="次の月">次の月 ▶</button></div>`;
}
/* 12/23 本人：ゴミ出しをカレンダーに出す（ゴミ出しの画面のスイッチでオン・オフ） */
function gomiCal(s){ if(!notiOn('gomi','cal')) return ''; const g=gomiOn(s); return g.length?`<span class="gmc">${g.map(x=>(x.em||'🗑️')+h(x.name)).join(' ')}</span>`:''; }
function calCells(start,weeks,cat,cls){
  const t=today(); let cells='';
  for(let i=0;i<weeks*7;i++){
    const d=new Date(start); d.setDate(start.getDate()+i); const s=ymd(d);
    const its=itemsOn(s,cat); const hj=holJP(s); const hc=holCN(s);
    const shown=its.slice(0,2).map(it=>`<span class="e" style="background:${it.color}">${it.k==='bd'?'🎂'+h(it.p.name):it.k==='an'?(it.a.em||(it.a.me?'🎂':'💐'))+h(it.a.name):(it.e.time&&S.set.calBig?it.e.time.replace(/^0/,'')+' ':'')+h(it.e.title)}</span>`).join('');
    const c=cls(d); cells+=`<button class="dy ${c} ${s===t?'today':''} ${its.length?'has':''}" data-go="day/${s}" aria-label="${jpDate(s)} 予定${its.length}件"><span class="n ${dayClass(s)}">${d.getDate()===1&&c!=='out'?(d.getMonth()+1)+'/':''}${d.getDate()}</span>${hj?`<span class="hn">${h(hj)}</span>`:hc?`<span class="hn" style="color:#B23A3A">${h(hc)}</span>`:''}${shown}${its.length>2?`<span class="mo">他${its.length-2}件</span>`:''}${gomiCal(s)}</button>`;
  }
  return `<div class="cal">${[...WD].map((w,i)=>`<div class="wd ${i===0?'c-sun':i===6?'c-sat':''}">${w}</div>`).join('')}${cells}</div>`;
}
function vCal(ym){
  const cv=UI.calView||S.set.calMode||'m';
  if(!/^\d{4}-\d\d$/.test(ym)) ym=today().slice(0,7);
  const [y,m]=ym.split('-').map(Number);
  const prev=ymd(new Date(y,m-2,1)).slice(0,7), next=ymd(new Date(y,m,1)).slice(0,7); const t=today();
  const chips=[{id:'',name:'総合'}].concat(S.set.evcats).map(c=>`<button class="chip" aria-pressed="${UI.calCat===c.id}" data-act="calcat" data-c="${c.id}">${c.color?`<span class="dot" style="background:${c.color}"></span>`:''}${h(c.name)}</button>`).join('');
  return sub('カレンダー',`
  <div class="c" style="text-align:center"><b style="font-size:1.4rem">${y}年${m}月</b> <span class="small muted">${wareki(ym+'-01')}</span></div>
  ${calNav(`${m}月`,`data-go-r="cal/${prev}"`,`data-go-r="cal/${next}"`,ym!==t.slice(0,7)?`data-go-r="cal/${t.slice(0,7)}"`:'')}
  <div class="chips">${chips}</div>
  <div class="calview"><span class="seg">${[['m','▦ その月'],['f','▦ 今日から1か月'],['w','☰ 1日ずつ']].map(([k,n])=>`<button aria-pressed="${cv===k}" data-act="calview" data-c="${k}">${n}</button>`).join('')}</span>
   <span class="seg">${[['','カレンダーふつう'],['big','カレンダーを大きく']].map(([k,n])=>`<button aria-pressed="${(S.set.calBig||'')===k}" data-act="calbig" data-c="${k}">${n}</button>`).join('')}</span></div>
  ${cv==='w'?calWeek(ym):cv==='f'&&ym===t.slice(0,7)?`<div class="${S.set.calBig?'calbig':''}">${calFromToday(UI.calCat)}</div><p class="small" style="margin:4px 0 0"><span class="nxkey"></span> 色の付いた日は来月です。月の境目で色が変わります。</p>`:`<div data-swipe="big" data-prev="${prev}" data-next="${next}" class="${S.set.calBig?'calbig':''}">${calGrid(ym,UI.calCat)}</div>`}
  <p class="small muted">左右に指でスライドしても月が変わります。日にちを押すと、その日の「1日のカード」が開きます。<span class="c-hol"><span style="display:inline-block;width:1.1em;height:1.1em;border-radius:50%;background:rgba(229,57,53,.2);vertical-align:-3px;margin-right:2px"></span>祝日</span>　<span class="c-sun">■日曜</span>　<span class="c-sat">■土曜</span></p>
  <div class="btns"><button class="btn" data-go="evnew/${ym===t.slice(0,7)?t:ym+'-01'}">＋ 予定を入れる</button><button class="btn plain" data-go="gsync">🔄 Googleカレンダーと受け渡し</button></div>${typeof ntBox==='function'?ntBox():''}`);
}

/* ---------- 予定を入れる ---------- */
function timeSel(name,val,id){
  const step=+S.set.minStep||15; const [vh,vm]=(val||'').split(':'); const hs=+S.set.hFrom, he=+S.set.hTo;
  const main=[],other=[]; for(let i=0;i<24;i++) (i>=hs&&i<=he?main:other).push(i);
  const opt=i=>`<option value="${pad(i)}" ${vh===pad(i)?'selected':''}>${i}時</option>`;
  const mins=[]; for(let m=0;m<60;m+=step) mins.push(m); if(vm&&!mins.includes(+vm)){mins.push(+vm);mins.sort((a,b)=>a-b);}
  return `<span class="tsel"><select id="${id}" name="${name}_h" aria-label="時"><option value="">--</option>${main.map(opt).join('')}${other.length?`<optgroup label="早朝・深夜">${other.map(opt).join('')}</optgroup>`:''}</select><select name="${name}_m" aria-label="分">${mins.map(m=>`<option value="${pad(m)}" ${vm===pad(m)?'selected':''}>${pad(m)}分</option>`).join('')}</select></span>`;
}
function vEvent(id,date){
  let od=''; if(id&&id.includes('~')) [id,od]=id.split('~');
  const isNew=!id; const dcat=UI.evNewCat||'home'; if(UI.evNewCat) setTimeout(()=>{UI.evNewCat='';},0); const cp=isNew&&UI.evCopy?S.events.find(x=>x.id===UI.evCopy):null; if(isNew) UI.evCopy=''; const e=cp?{...JSON.parse(JSON.stringify(cp)),id:'',date:date||today(),end:'',skip:[],gevId:'',gid:'',src:'',tripId:''}:isNew?{date:date||today(),time:'',etime:'',cat:dcat,title:'',place:'',placeId:'',people:[],memo:'',rep:'',until:''}:S.events.find(x=>x.id===id);
  if(!e) return sub('予定','<p>この予定は見つかりませんでした。</p>');
  const pls=S.places.slice().sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  const ppl=S.people.slice().sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,'ja'));
  const repOpts=d=>[['','なし'],['d','毎日'],['wd','平日だけ（月〜金）'],['w','毎週'],['2w','隔週（2週に1回）'],['mn',repLabel({rep:'mn',date:d})+'（第○曜日）'],['m','毎月'+(+d.slice(8))+'日'],['y','毎年']];
  const rpBox=!isNew&&e.rep&&od?`<div class="sec evrep1"><b>🔁 くり返しの予定です（${jpDate(od,false)}の分）</b>
    <p class="small" style="margin:4px 0 8px">下で直すと、くり返しの<b>全部の日</b>が変わります。この日だけ変えたいときは、このボタンを使ってください。</p>
    <div class="btns" style="margin:0"><button class="btn plain" type="button" data-act="evskip" data-id="${id}" data-d="${od}">💤 この日だけ休みにする</button><button class="btn plain" type="button" data-act="evonly" data-id="${id}" data-d="${od}">✏️ この日だけ変える</button></div></div>`:'';
  const skips=!isNew&&e.rep&&(e.skip||[]).length?`<div class="f"><span class="lb">休みにした日</span><div class="chips" style="flex-wrap:wrap;overflow:visible">${e.skip.slice().sort().map(d=>`<button type="button" class="chip" data-act="evunskip" data-id="${id}" data-d="${d}">${jpDate(d,false)} ↩️ 戻す</button>`).join('')}</div></div>`:'';
  const quick=isNew?`<details class="sec evquick" ${UI.evQuick?'open':''}><summary><b>✍️ 一言で入れる・LINEやメールの文を貼って入れる</b></summary>
    <p class="small" style="margin:6px 0">例：「明日10時 歯医者」「12/24 18時半 クリスマス会」「来週火曜 町内会」。LINEやメールの文を長押しで貼り付けてもOKです。</p>
    <textarea id="evq" rows="3" placeholder="例：明日10時 歯医者"></textarea>
    <div class="btns" style="margin:6px 0 0"><button class="btn" type="button" data-act="evquick">🔍 読み取って下に入れる</button></div></details>`:'';
  return sub(isNew?'予定を入れる':'予定を直す',`${rpBox}${quick}<form data-form="event" data-id="${id||''}">
  <div class="f"><label for="ev-title">なにをする</label><input id="ev-title" name="title" required value="${h(e.title)}" placeholder="例：歯医者、町内会の溝掃除"></div>
  <div class="two"><div class="f"><label for="ev-date">日にち</label><input id="ev-date" type="date" name="date" required value="${e.date}"></div>
    <div class="f"><label for="ev-rep">くり返し</label><select id="ev-rep" name="rep">${repOpts(e.date).map(([v,t])=>`<option value="${v}" ${(e.rep||'')===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
  <div class="f" id="ev-untilw" ${e.rep?'':'hidden'}><label for="ev-until">くり返すのはいつまで（なくてもよい）</label><input id="ev-until" type="date" name="until" value="${h(e.until||'')}"></div>
  ${typeof evMultiBox==='function'?evMultiBox(e,isNew):''}
  ${skips}
  <div class="f"><span class="lb">時刻</span><div class="choose" id="ev-tmode">${[['set','🕘 時刻を決める'],['allday','☀️ 終日'],['unknown','❓ 時刻不明']].map(([v,t])=>`<label><input type="radio" name="tmode" value="${v}" ${(e.time?'set':(e.tmode==='unknown'?'unknown':(isNew?'set':'allday')))===v?'checked':''}>${t}</label>`).join('')}</div>
  <p class="small muted" style="margin:4px 0 0">終日＝一日じゅうの予定。時刻不明＝あるのは決まっているが、時間がまだわからない予定。</p></div>
  <div id="ev-times" ${e.time||isNew?'':'hidden'}><div class="two"><div class="f"><label for="ev-time">始まり</label>${timeSel('time',e.time,'ev-time')}</div>
    <div class="f"><label for="ev-etime">終わり（なくてもよい）</label>${timeSel('etime',e.etime,'ev-etime')}</div></div>
  <p class="small muted" style="margin:2px 0 0">分は${S.set.minStep||15}分きざみ。きざみ方とよく使う時間帯は「設定」で変えられます。</p></div>
  <div class="f"><button type="button" class="evspbtn" data-act="evsp"><span class="em">⭐🔔</span><span><b>大事な予定・音で知らせる・あと○日</b><small id="ev-spsum">${[e.top?'⭐ 大事な予定':'',e.alarm!==''&&e.alarm!=null?'🔔 音で知らせる':'',e.cd?'⏳ あと○日':''].filter(Boolean).join('・')||'押すと、特別な設定ができます'}</small></span><span class="go">›</span></button></div>
  <div class="evsp" id="ev-sp" hidden><div class="evsp-in"><h2>⭐🔔 特別な設定</h2>
    <p class="small" style="margin:0 0 10px">この予定だけの特別な設定です。使うものに✓を付けて、下の「決めて戻る」を押してください。</p>
    <div class="evsp-box"><b>⭐ 大事な予定</b><p class="small" style="margin:2px 0 6px">✓を付けると、その日のホームのいちばん上に、目立つ色で出ます。忘れてはいけない予定に。</p></div>
    <div class="evsp-box"><b>🔔 音で知らせる</b><p class="small" style="margin:2px 0 6px">時刻がある予定だけ使えます。決めた時間になると、アプリを開いている間ピピッと鳴ります（スマホの設定によっては鳴らないことがあります）。</p></div>

    <label class="ck"><input type="checkbox" name="top" ${e.top?'checked':''}> ⭐ 大事な予定にする<span class="small muted">（その日、ホームにいちばん目立つように出ます）</span></label>
    <label class="ck"><input type="checkbox" name="alon" id="ev-alon" ${e.alarm!==''&&e.alarm!=null?'checked':''}> 🔔 音で知らせる<span class="small muted">（時刻がある予定だけ。アプリを開いている間、ピピッと鳴ります）</span></label>
    <div id="ev-alw" class="evalw" ${e.alarm!==''&&e.alarm!=null?'':'hidden'}><label for="ev-al">鳴らす時間</label><select id="ev-al" name="alarm">${[['0','その時刻に'],['5','5分前'],['10','10分前'],['15','15分前'],['30','30分前'],['60','1時間前'],['120','2時間前']].map(([v,n])=>`<option value="${v}" ${String(e.alarm??'10')===v?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="evsp-box"><b>⏳ あと○日を出す</b><p class="small" style="margin:2px 0 6px">✓を付けると、その日まで毎日、ホームに「旅行まで あと5日」のように出ます。楽しみな予定や、準備のいる予定に。</p></div>
    <label class="ck"><input type="checkbox" name="cd" ${e.cd?'checked':''}> ⏳ あと○日を出す<span class="small muted">（その日まで、ホームに出ます）</span></label>
    <button type="button" class="btn big" data-act="evspok" style="width:100%;margin-top:14px">✓ 決めて、予定の画面に戻る</button></div></div>
  <div class="f"><span class="lb">カテゴリー（色）</span><div class="choose">${S.set.evcats.map(c=>`<label><input type="radio" name="cat" value="${c.id}" ${e.cat===c.id?'checked':''}><span class="dot" style="background:${c.color}"></span>${h(c.name)}</label>`).join('')}</div></div>
  <div class="f"><label for="ev-pid">場所（施設帳から選ぶ）</label><select id="ev-pid" name="placeId"><option value="">― 選ばない ―</option>${pls.map(p=>`<option value="${p.id}" ${e.placeId===p.id?'selected':''}>${h(p.name)}</option>`).join('')}</select></div>
  <div class="f"><label for="ev-place">場所（自由に書く）</label><input id="ev-place" name="place" value="${h(e.place||'')}" placeholder="例：静岡駅北口、〇〇公民館"></div>
  ${ppl.length?`<div class="f"><span class="lb">いっしょの人（人物帳から）</span><div class="choose">${ppl.map(p=>`<label><input type="checkbox" name="people" value="${p.id}" ${(e.people||[]).includes(p.id)?'checked':''}>${h(p.name)}</label>`).join('')}</div></div>`:''}
  <div class="f"><label for="ev-memo">ひとこと</label><textarea id="ev-memo" name="memo" placeholder="持ち物、話すことなど">${h(e.memo||'')}</textarea></div>
  <div class="btns"><button class="btn" type="submit">${isNew?'登録する':'直した内容を保存する'}</button>${isNew?'':`<button class="btn danger" type="button" data-act="delev" data-id="${id}">${UI.confirm==='ev'+id?'本当に削除する':'この予定を削除'}</button>`}</div>
  </form>
  ${isNew?'':`<div class="btns"><button class="btn plain w" data-act="evcopy" data-id="${id}">📋 この予定を写して、別の日に入れる<small>同じ名前・時刻・場所・メモのまま、日にちだけ選び直せます</small></button><button class="btn plain w" data-act="evsend" data-id="${id}" data-date="${e.rep&&od?od:''}">💬 この予定を家族に送る（LINEなど）<small>相手もBOOTINなら、押すだけで相手のカレンダーに入ります</small></button></div>`}${isNew?'':`<div class="sec gcalbox"><a class="btn plain" href="${gcalUrl(e)}" target="_blank" rel="noopener" style="width:100%">📅 Googleカレンダーにも入れる</a>
  <p class="small muted" style="margin:6px 0 0">Googleカレンダーに入れておくと、BOOTINを閉じていてもスマホが時間に知らせてくれます。家族とも共有できます。開いた画面で「保存」を押してください。<br><b>このボタンで入れた予定は、あとでBOOTINで直したり削除したりしても、Googleの方は変わりません。</b>Googleの方も同じように直してください。</p></div>`}${isNew||typeof ntBox!=='function'?'':ntBox()}`);
}

/* ---------- 人物帳 ---------- */
function vPeople(){
  const chips=[{id:'',name:'すべて'}].concat(S.set.pcats).map(c=>`<button class="chip" aria-pressed="${UI.pCat===c.id}" data-act="pcat" data-c="${c.id}">${c.color!=null?`<span class="dot" style="background:${COLORS10[c.color]}"></span>`:''}${h(c.name)}</button>`).join('');
  return sub('人物帳',`${searchBox('pq','名前・ふりがな・メモで探す',UI.pQ)}
  <details class="sec plfilter" ${UI.pCat||UI.pRow?'open':''}><summary><b>細かい条件（カテゴリー・五十音）</b></summary><div class="chips">${chips}</div><div class="gojuon">${GOJU.map(([k])=>`<button aria-pressed="${UI.pRow===k}" data-act="prow" data-c="${k}">${k}</button>`).join('')}</div></details><div id="plist">${peopleList()}</div>
  ${msPeopleBox()}<div class="btns"><button class="btn" data-go="pedit/new">＋ 人を登録</button><button class="btn plain" data-go="pcats">🎨 カテゴリーと色</button><button class="btn plain" data-go="bdmsg">✉️ メッセージの事前準備</button><button class="btn plain" data-go="ikkatsu">✉️ まとめてメール</button><button class="btn plain" data-go="addrimp">📥 住所録を取り込む</button></div>`,{crumb:'交友・アドレス'});
}
function peopleList(){
  const q=UI.pQ.trim(), qh=toHira(q);
  const row=UI.pRow?GOJU.find(x=>x[0]===UI.pRow):null;
  const list=S.people.filter(p=>(!UI.pCat||(p.cats&&p.cats.length?p.cats:['other']).includes(UI.pCat))
      &&(!q||p.name.includes(q)||toHira(p.kana||'').startsWith(qh)||toHira(p.name).startsWith(qh)||(p.log||[]).some(x=>x.text.includes(q)))
      &&(!row||row[1].includes(toHira(p.kana||p.name).charAt(0))))
    .sort((a,b)=>toHira(a.kana||a.name).localeCompare(toHira(b.kana||b.name),'ja'));
  if(!S.people.length) return `<div class="empty">${BOO_IMG}まだだれも登録されていません。<br>まずは家族や友だちから登録してみよう。<div class="btns"><button class="btn plain" data-act="sample">見本の人とお店を入れてみる</button></div></div>`;
  if(!list.length) return `<div class="empty">見つかりませんでした。</div>`;
  return `<div class="list">${list.map(p=>{const tel=p.phones&&p.phones.find(x=>x.num);
    return `<button class="row" data-go="person/${p.id}">${face(p,50)}<span class="t"><b>${h(p.name)}</b><span>${h(p.kana||'')}${tel?'　📞'+h(tel.num):''}</span></span><span style="display:flex;gap:3px">${(p.cats||[]).map(c=>pcat(c)).filter(Boolean).map(c=>`<span class="dot" title="${h(c.name)}" style="background:${COLORS10[c.color]}"></span>`).join('')}</span><span class="go">›</span></button>`;}).join('')}</div>`;
}
function vPerson(id){
  const p=S.people.find(x=>x.id===id); if(!p) return sub('人物帳','<p>見つかりませんでした。</p>');
  const tel=(p.phones||[]).filter(x=>x.num); const mail=(p.emails||[]).filter(Boolean);
  const md=p.bday?p.bday.slice(5):''; const a=age(p.bday,today());
  const cats=(p.cats&&p.cats.length?p.cats:['other']).map(pcat).filter(Boolean);
  const act=(em,label,href,small)=>`<a class="act" ${href?`href="${href}" ${href.startsWith('http')?'target="_blank" rel="noopener"':''}`:'aria-disabled="true"'}><span class="em">${em}</span>${label}${small?`<small>${h(small)}</small>`:''}</a>`;
  const evs=S.events.filter(e=>(e.people||[]).includes(id)&&(e.rep||e.date>=today())).sort((x,y)=>x.date.localeCompare(y.date)).slice(0,5);
  return sub('人物帳',`<div class="hero">${face(p,92)}<div style="min-width:0"><h2>${h(p.name)}</h2><div class="kana">${h(p.kana||'')}</div>
    <div class="tags">${cats.map(c=>`<span class="tag"><span class="dot" style="background:${COLORS10[c.color]}"></span>${h(c.name)}</span>`).join('')}</div></div></div>
  <div class="acts">${act('📞','電話',tel[0]&&telHref(tel[0].num),tel[0]&&tel[0].label)}${act('✉️','メール',mail[0]&&'mailto:'+mail[0])}${act('🗺️','地図',p.addr&&mapUrl(p.addr))}
    ${act('💬','LINE',p.line&&'https://line.me/R/ti/p/~'+encodeURIComponent(p.line),p.line)}${act('📘','Facebook',p.fb&&(p.fb.startsWith('http')?p.fb:'https://www.facebook.com/'+encodeURIComponent(p.fb)))}${act('🟢','WeChat',p.wechat&&'weixin://',p.wechat)}</div>
  ${mcPersonBox(p)}${msPersonBox(p)}
  <div class="sec"><dl class="kv">
    ${tel.map(x=>`<dt>📞 ${h(x.label||'電話')}</dt><dd><a href="${telHref(x.num)}">${h(x.num)}</a></dd>`).join('')}
    ${mail.map(m=>`<dt>✉️ メール</dt><dd><a href="mailto:${h(m)}">${h(m)}</a><div class="minis"><label class="mini edit">📷 写真を付けて送る<input type="file" accept="image/*" multiple hidden class="psend" data-mail="${h(m)}" data-name="${h(p.name)}"></label></div></dd>`).join('')}
    ${p.addr?`<dt>🏠 住所</dt><dd>${p.zip?'〒'+h(p.zip)+'<br>':''}${h(p.addr)}<div class="minis">${mapBtns(p.addr)}</div></dd>`:''}
    ${p.ren&&p.ren.length?`<dt>👫 連名</dt><dd>${p.ren.map(x=>h(x.n+' '+x.k)).join('<br>')}</dd>`:''}
    ${p.co||p.coaddr?`<dt>🏢 会社</dt><dd>${h(p.co||'')}${p.coaddr?`<br>${p.cozip?'〒'+h(p.cozip)+'<br>':''}${h(p.coaddr)}<div class="minis">${mapBtns(p.coaddr)}</div>`:''}</dd>`:''}
    ${p.bday?`<dt>🎂 誕生日</dt><dd>${p.bday.startsWith('0000')?`${+md.slice(0,2)}月${+md.slice(3)}日`:`${jpDate(p.bday,false)}（${wareki(p.bday)}）`}${a!=null?`　${a}歳`:''}<br><span class="small muted">${seiza(md)}</span><div class="minis"><button class="mini edit" data-act="bdperson" data-id="${p.id}">🎂 お祝いの文を用意する</button></div></dd>`:''}
    ${p.blood?`<dt>🩸 血液型</dt><dd>${h(p.blood)}型</dd>`:''}
    <dt>⭕ 輪</dt><dd class="small muted">輪（グループで共有）は準備中です</dd>
  </dl></div>
  ${evs.length?`<div class="sec"><h3>いっしょの予定</h3><div class="evs">${evs.map(e=>evRow({k:'ev',e,color:evCat(e.cat).color},e.date,true).replace('<span class="tm">',`<span class="tm"><span class="small">${+e.date.slice(5,7)}/${+e.date.slice(8)}</span><br>`)).join('')}</div></div>`:''}
  ${logBox('person',p)}
  <div class="btns"><button class="btn plain" data-go="pedit/${p.id}">✏️ 直す</button><button class="btn plain delsoft" data-act="delperson" data-id="${p.id}">削除</button><button class="btn plain" data-act="evwith" data-id="${p.id}">＋ この人と予定</button></div>
  `,{crumb:'交友・アドレス › 人物帳'});
}
function logBox(kind,obj){
  const log=(obj.log||[]).slice().sort((a,b)=>b.d.localeCompare(a.d));
  return `<div class="sec"><h3>📒 ${kind==='person'?'この人':'この場所'}の記録（日付つき）</h3>
  <form data-form="log" data-kind="${kind}" data-id="${obj.id}"><textarea class="search" id="logtext" name="text" style="min-height:90px" placeholder="${kind==='person'?'好きなもの、話したこと、会った記録など':'感想、頼んだもの、担当の人など'}"></textarea>
  <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:6px">${kind==='person'?'<label class="ck"><input type="checkbox" name="met"> 会った記録にする</label>':'<label class="ck"><input type="checkbox" name="met"> 行った記録にする</label>'}<button class="btn" type="submit">書き足す</button></div></form>
  ${log.length?`<ul class="log" style="margin-top:10px">${log.map(x=>`<li><span class="minis" style="float:right"><button class="mini edit" data-act="logedit" data-kind="${kind}" data-id="${obj.id}" data-i="${obj.log.indexOf(x)}">✏️ 直す</button><button class="mini del" data-act="logdel" data-kind="${kind}" data-id="${obj.id}" data-i="${obj.log.indexOf(x)}">削除</button></span><time>${jpDate(x.d.slice(0,10))}${x.met?(kind==='person'?'　🤝会った':'　👣行った'):''}</time>${h(x.text)}</li>`).join('')}</ul>`:''}</div>`;
}
const KEI=['様','殿','先生','君','ちゃん','御中',''];
function keiSel(n,v){ const c=v==null?'様':v; return `<select id="p-${n}" name="${n}">${(KEI.includes(c)?KEI:[c,...KEI]).map(k=>`<option value="${h(k)}" ${k===c?'selected':''}>${h(k)||'なし'}</option>`).join('')}</select>`; }
function vPEdit(id){
  const isNew=id==='new'; const p=isNew?{name:'',kana:'',cats:[],phones:[],emails:[],zip:'',addr:'',bday:'',blood:'',line:'',fb:'',wechat:'',photo:'',fav:false}:S.people.find(x=>x.id===id);
  if(!p) return sub('人物帳','<p>見つかりませんでした。</p>');
  const ph=[0,1,2,3].map(i=>(p.phones||[])[i]||{label:['携帯','自宅','携帯2','仕事'][i],num:''});
  const noYear=p.bday&&p.bday.startsWith('0000');
  return sub(isNew?'人を登録':'登録内容を直す',`<form data-form="person" data-id="${isNew?'':p.id}">
  <div class="f"><span class="lb">顔写真</span><div class="photo-pick"><label class="phslot" for="ph-file"><span id="ph-prev">${face(p,72)}</span><span class="phtap">📷 枠を押して写真を入れる</span></label><input type="file" id="ph-file" accept="image/*" hidden><input type="hidden" name="photo" id="ph-data" value="${h(p.photo||'')}"></div><span class="small muted">写真はこのスマホの中にだけ、小さくして保存します。</span></div>
  <div class="two"><div class="f"><label for="p-name">名前</label><input id="p-name" name="name" required value="${h(p.name)}"></div><div class="f"><label for="p-kana">ふりがな</label><input id="p-kana" name="kana" value="${h(p.kana||'')}"></div></div>
  <div class="f"><span class="lb">カテゴリー（いくつでも）</span><div class="choose">${S.set.pcats.map(c=>`<label><input type="checkbox" name="cats" value="${c.id}" ${(p.cats||[]).includes(c.id)?'checked':''}><span class="dot" style="background:${COLORS10[c.color]}"></span>${h(c.name)}</label>`).join('')}</div></div>
  ${ph.map((x,i)=>`<div class="two"><div class="f"><label for="p-pl${i}">電話${i+1}の名前</label><input id="p-pl${i}" name="pl${i}" value="${h(x.label)}"></div><div class="f"><label for="p-pn${i}">番号</label><input id="p-pn${i}" name="pn${i}" type="tel" value="${h(x.num)}"></div></div>`).join('')}
  <div class="f"><label for="p-m0">メール</label><input id="p-m0" name="m0" type="email" value="${h((p.emails||[])[0]||'')}"></div>
  <div class="f"><label for="p-m1">メール2</label><input id="p-m1" name="m1" type="email" value="${h((p.emails||[])[1]||'')}"></div>
  <div class="two"><div class="f"><label for="p-zip">郵便番号</label><input id="p-zip" name="zip" inputmode="numeric" value="${h(p.zip||'')}" placeholder="420-0000"></div><div class="f"><label for="p-blood">血液型</label><select id="p-blood" name="blood">${['','A','B','O','AB'].map(b=>`<option ${p.blood===b?'selected':''} value="${b}">${b||'―'}</option>`).join('')}</select></div></div>
  <div class="f"><label for="p-addr">住所</label><input id="p-addr" name="addr" value="${h(p.addr||'')}"></div>
  <details class="gitem" ${(p.ren&&p.ren.length)||p.coaddr||p.kei!=null?'open':''}><summary>✉️ 宛名の欄（敬称・連名・会社）</summary>
  <div class="f"><label for="p-kei">敬称</label>${keiSel('kei',p.kei)}</div>
  ${[0,1,2,3,4].map(i=>{ const r=(p.ren||[])[i]||{}; return `<div class="two"><div class="f"><label for="p-rn${i}">連名${i+1}</label><input id="p-rn${i}" name="rn${i}" value="${h(r.n||'')}"></div><div class="f"><label for="p-rk${i}">敬称</label>${keiSel('rk'+i,r.k)}</div></div>`; }).join('')}
  <div class="f"><label for="p-co">会社名</label><input id="p-co" name="co" value="${h(p.co||'')}"></div>
  <div class="f"><label for="p-cozip">会社の郵便番号</label><input id="p-cozip" name="cozip" inputmode="numeric" value="${h(p.cozip||'')}"></div>
  <div class="f"><label for="p-coaddr">会社の住所</label><input id="p-coaddr" name="coaddr" value="${h(p.coaddr||'')}"></div>
  <div class="f"><label for="p-to">年賀状の送り先</label><select id="p-to" name="to"><option value="">自宅（自宅がなければ会社）</option><option value="co" ${p.to==='co'?'selected':''}>会社</option></select></div></details>
  <div class="f"><span class="lb">誕生日（年・月・日を選ぶ）</span>${ymdSel('bday',p.bday&&!noYear?p.bday:p.bday?'2000'+p.bday.slice(4):'',{y0:1910,y1:+today().slice(0,4)})}<label class="ck"><input type="checkbox" name="noyear" ${noYear?'checked':''}> 生まれた年はわからない</label></div>
  <div class="two"><div class="f"><label for="p-line">LINE ID</label><input id="p-line" name="line" value="${h(p.line||'')}"></div><div class="f"><label for="p-wc">WeChat ID</label><input id="p-wc" name="wechat" value="${h(p.wechat||'')}"></div></div>
  <div class="f"><label for="p-fb">Facebook（名前かアドレス）</label><input id="p-fb" name="fb" value="${h(p.fb||'')}"></div>
  <label class="ck"><input type="checkbox" name="fav" ${p.fav?'checked':''}> よく電話する人（シルバーのホームに顔と名前を出す）</label>
  <div class="btns"><button class="btn" type="submit">${isNew?'登録する':'直した内容を保存する'}</button>${isNew?'':`<button class="btn danger" type="button" data-act="delperson" data-id="${p.id}">${UI.confirm==='p'+p.id?'本当に削除する':'この人を削除'}</button>`}</div></form>`);
}
function vPCats(){
  return sub('カテゴリーと色',`<p class="small muted">人物帳の分け方です。1人をいくつにでも入れられます。「その他」は消せません。</p>
  <form data-form="pcats"><div class="list">${S.set.pcats.map((c,i)=>`<div class="row"><span class="dot" style="background:${COLORS10[c.color]};width:20px;height:20px"></span><span class="t"><input name="n${i}" aria-label="名前" value="${h(c.name)}" ${c.id==='other'?'readonly':''} style="width:100%;border:0;background:none;font-weight:700"></span>
    <select name="c${i}" aria-label="色">${COLORS10.map((col,j)=>`<option value="${j}" ${c.color===j?'selected':''}>色${j+1}</option>`).join('')}</select>
    ${c.id==='other'?'':`<button type="button" class="mini" data-act="delpcat" data-i="${i}">削除</button>`}</div>`).join('')}</div>
  <div class="f"><label for="pc-new">新しいカテゴリー</label><input id="pc-new" name="newname" placeholder="例：同窓会、ゴルフ仲間"></div>
  <div class="btns"><button class="btn" type="submit">登録する</button></div></form>`);
}

/* ---------- 施設帳 ---------- */
/* 12/7 本人OK（整理案）：店・利用施設の入口は大きなボタン2つ。いつもの店＝📒登録したお店（施設帳）、知らない店＝🔎お店をさがす。2つは混ぜない */
const SHOP_DOOR_IDS=['店・利用施設/施設帳','店・利用施設/お店をネットでさがす'];
function shopDoors(){ const fav=S.places.filter(p=>p.often).length;
  return `<div class="shdoors"><button class="shdoor" data-go="places"><i>📒</i><span><b>登録したお店</b><small>施設帳。名前を打てば、すぐ出ます</small></span></button>
  <button class="shdoor" data-go="find"><i>🔎</i><span><b>店・施設を探す</b><small>外食・買い物・病院・役所など。Googleマップで</small></span></button>
  <button class="row" data-go="often"><span class="em">⭐</span><span class="t"><b>よく行く店</b><span>${fav?fav+'件':'施設帳で⭐を付けた店'}</span></span><span class="go">›</span></button></div>`; }
const BIG_EMOJI={'食事':'🍽️','買い物':'🛒','医療':'🏥','介護':'🤝','運動':'🏃','遊び・趣味':'🎤','公共':'🏛️','寺社':'⛩️','業者':'🔧','美容':'💇','車・交通':'🚗','学び・子ども':'🎒','その他':'📍'};
function stars(sc){ sc=+sc||0; if(!sc) return '<span class="muted small">点数なし</span>'; if(sc>=10) return '<span class="stars"><span class="ten">★</span></span> <span class="small">10点</span>'; return `<span class="stars">${'★'.repeat(Math.floor(sc/5))}${'☆'.repeat(sc%5)}</span> <span class="small">${sc}点</span>`; }
function placeRow(p){ const b=(p.big||[])[0]||'その他';
  return `<button class="row" data-go="place/${p.id}"><span class="em">${BIG_EMOJI[b]||'📍'}</span><span class="t"><b>${p.often?'⭐ ':''}${h(p.name)}</b><span>${h([(p.genre||[]).join('・'),[p.pref,p.city].filter(Boolean).join(' ')||p.addr].filter(Boolean).join('　'))}${p._km!=null?`　<b class="km">約${p._km<1?Math.round(p._km*1000)+'m':p._km.toFixed(1)+'km'}</b>`:''}</span></span>${p.silver?'<span class="badge ok">シルバー割</span>':''}<span class="go">›</span></button>`; }
function vPlaces(){
  const chips=[''].concat(PLACE_BIG).map(b=>`<button class="chip" aria-pressed="${UI.plBig===b}" data-act="plbig" data-c="${b}">${b?BIG_EMOJI[b]+' '+b:'すべて'}</button>`).join('');
  /* 12/7 本人OK（整理案②）：自分の帳面だけを探す。ネットの話は出さない。カテゴリーはボタンを押したときだけ開く */
  return sub('施設帳（登録したお店）',`${more('<p>ここは<b>自分で登録したお店・病院など（施設帳）</b>だけを探す画面です。</p><p>上の欄に名前の一部（例：かず）を入れて「さがす」を押すと、すぐ下に出ます。ひらがな・カタカナ・漢字のどれでも探せます。</p><p>種類から探すときは「🗂️ カテゴリーから選ぶ」を押してください。</p><p>帳面にない店は「🔎 お店をさがす」でGoogleマップから探せます。見つけた店は、Googleマップの「共有」→「BOOTIN」で、ここに自動で入ります。</p><p>自分で書いて入れるときは、いちばん下の「＋ 登録する」です。</p>')}
  ${plFindBox('plq',UI.plQ,'pllist')}
  <div class="btns"><button class="btn plain" data-go="shops">🍽️ 食事・買い物のお店だけ見る</button></div>
  <div id="pllist">${placeList()}</div>
  <details class="sec plfilter" ${UI.plBig||UI.plNear||UI.plMin||(UI.plArea&&UI.plArea!=='home')?'open':''}><summary><b>細かい条件（エリア・評価・分け方）</b></summary>
  ${plAreaBar()}
  <div class="chips cwrap" style="margin:6px 0"><span class="small muted">評価：</span>${[0,5,7,9].map(n=>`<button class="chip" aria-pressed="${(UI.plMin||0)===n}" data-act="plmin" data-c="${n}">${n?n+'点以上':'すべて'}</button>`).join('')}</div>
  <div class="chips">${chips}</div>${UI.plBig?plGenreChips():''}</details>
  <div class="btns"><button class="btn" data-go="pledit/new">＋ 登録する</button></div>`,{crumb:'店・利用施設'});
}
/* 12/4 本人：よく使う種類（居酒屋など）はボタンで最初から用意。押すだけで絞り込める。自分で足す・外すもできる */
const PL_KEYS0=['居酒屋','ラーメン','焼肉','寿司','カフェ・喫茶店','スーパー','コンビニ','ドラッグストア','内科','歯科','薬局','美容室'];
/* 自分で直していなければ、登録した店の種類から自動で作る（多い順）。足りなければ見本で埋める。押した回数の多い順に並ぶ */
function plAllGenres(){ const ks=plKeys(); const all=[...new Set(Object.values(PLACE_GENRE).flatMap(d=>Object.values(d).flat()))].filter(g=>!ks.includes(g));
  return `<select class="plallg" id="plallg" aria-label="ほかの種類から選ぶ"><option value="">ほかの種類から選ぶ…</option>${all.map(g=>`<option ${UI.plK===g?'selected':''}>${h(g)}</option>`).join('')}</select>`; }
function plKeys(){
  let ks=S.set.plKeys;
  if(!ks){ /* 12/4 本人OK：決め打ちの12個はやめ、押した回数の多い種類と登録した店の種類から自動で（最初は空でもよい） */ const c={...(S.set.plKUse||{})}; S.places.forEach(p=>(p.genre||[]).forEach(g=>c[g]=(c[g]||0)+1)); ks=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,10); }
  if(!UI.plKU) UI.plKU={...(S.set.plKUse||{})}; /* 並び順は開いた時点の回数で固定（押した瞬間にボタンが動かないように） */
  const u=UI.plKU; return ks.slice().sort((a,b)=>(u[b]||0)-(u[a]||0));
}
function plRecentRow(){
  const r=(S.plRecent||[]).map(id=>S.places.find(p=>p.id===id)).filter(Boolean).slice(0,3);
  if(UI.plQ||UI.plK||UI.plBig) return '';
  const fav=S.places.filter(p=>p.often).length;
  return `<div class="plrecent"><button class="chip favchip" data-go="often">⭐ よく行く店${fav?`（${fav}）`:''}</button>${r.length?'<span class="small muted">最近見た：</span>':''}${r.map(p=>`<button class="chip" data-go="place/${p.id}">${h(p.name)}</button>`).join('')}</div>`;
}
/* 12/4 本人OK：種類の選び方（施設帳・お店を探すで共通）。①よく使う（自分で足す・外す）②分け方の大きなボタン→その中の種類 */
function plKeyChips(act,cur){ act=act||'plk'; cur=cur===undefined?UI.plK:cur;
  const ks=plKeys(); const ed=UI.plKEd;
  const all=[...new Set(Object.values(PLACE_GENRE).flatMap(d=>Object.values(d).flat()))].filter(g=>!ks.includes(g));
  const cat=UI.plCat||''; const gs=cat?[...new Set(Object.values(PLACE_GENRE[cat]||{}).flat())]:[];
  return `<div class="plkeys"><span class="small muted">よく使う：</span>${ks.length?ks.map(k=>ed?`<button class="chip" data-act="plkdel" data-c="${h(k)}">${h(k)} ✕</button>`:`<button class="chip" aria-pressed="${cur===k}" data-act="${act}" data-c="${h(k)}">${h(k.replace(/・.*/,''))}</button>`).join(''):'<span class="small muted">（よく押す種類が自動で並びます）</span>'}<button class="mini edit" data-act="plked">${ed?'できた':'✏️ 直す'}</button></div>
  ${ed?`<div class="plkadd"><select id="plk-sel" aria-label="種類を選んで足す"><option value="">種類を選んで足す…</option>${all.map(g=>`<option>${h(g)}</option>`).join('')}</select><input id="plk-in" placeholder="ことばで足す（例：もつ鍋）"><button class="mini" data-act="plkadd">＋ 足す</button></div>`:''}
  <div class="plcats">${PLACE_BIG.filter(b=>b!=='その他').map(b=>`<button class="chip" aria-pressed="${cat===b}" data-act="plcat" data-c="${b}">${BIG_EMOJI[b]||''} ${b}</button>`).join('')}</div>
  ${gs.length?`<div class="chips cwrap plgs">${gs.map(g=>`<button class="chip" aria-pressed="${cur===g}" data-act="${act}" data-c="${h(g)}">${h(g)}</button>`).join('')}</div>`:''}`;
}
function plGenreChips(){
  const used=[...new Set(S.places.filter(p=>(p.big||[]).includes(UI.plBig)).flatMap(p=>p.genre||[]))];
  if(!used.length) return '';
  return `<div class="chips" style="padding-top:0"><span class="small muted">細かく：</span>${['',...used].map(g=>`<button class="chip" aria-pressed="${(UI.plG||'')===g}" data-act="plg" data-c="${h(g)}">${g?h(g):'すべて'}</button>`).join('')}</div>`;
}
function plAreaBar(){
  const ha=homeArea(); const used={}; S.places.forEach(p=>{ if(p.pref) used[p.pref]=(used[p.pref]||0)+1; });
  const opts=[['home',ha.pref?`🏠 ふだんの地域（${ha.pref}${ha.city?' '+ha.city:''}）`:'🏠 ふだんの地域（まだ決めていません）'],['','🗾 全国（すべて）']].concat(PREFS.filter(p=>used[p]).map(p=>[p,`${p}（${used[p]}）`]));
  return `<div class="plarea"><select id="plarea" aria-label="地域">${opts.map(([v,t])=>`<option value="${h(v)}" ${UI.plArea===v?'selected':''}>${h(t)}</option>`).join('')}</select>
  <button class="btn ${UI.plNear?'':'plain'}" data-act="plnear">📍 ${UI.plNear?'近い順をやめる':'現在地から近い順'}</button></div>
  ${!ha.pref?`<p class="small muted" style="margin:4px 0 0">ふだんの地域は <button class="linkb" data-go="settings">設定</button> で決められます（自宅の住所からも自動で決まります）。</p>`:''}
  ${UI.plNear?`<p class="small muted" style="margin:4px 0 0">今いる場所から近い順に、全国の登録店を並べています。</p>`:''}`;
}
function plText(p){ return [p.name,(p.big||[]).join(' '),(p.genre||[]).join(' '),p.addr,p.pref,p.city,p.hours,(p.log||[]).map(x=>x.text).join(' ')].join(' '); }
/* 12/7 本人OK（整理案②）：打てばすぐ下に候補。なければ「帳面にありません」と🔎お店をさがす のボタン1つ。打っていないときは「カテゴリーから選ぶ」のボタンと、よく行く順の一覧 */
function plNone(q){ return `<div class="plnone"><b>📒 登録したお店に「${h(q)}」はありません</b><button class="btn plnetgo" data-act="tofind" data-q="${h(q)}">🔎 店・施設を探す で「${h(q)}」を探す</button><span class="small muted">自分で書いて入れるときは、いちばん下の「＋ 登録する」</span></div>`; }
function plCatToggle(open,act,cur,clr){ return `${cur?`<div class="plcur"><span class="small muted">しぼり込み中：</span><button class="chip" aria-pressed="true" data-act="${clr}" data-c="${h(cur)}">🗂️ ${h(cur)} ✕</button></div>`:''}<button class="btn plain plcatb" data-act="${act}" aria-expanded="${!!open}">🗂️ カテゴリーから選ぶ ${open?'▲':'▼'}</button>`; }
function placeList(){
  const q=(UI.plQ||'').trim(); const ha=homeArea();
  if(q){ const n=S.places.filter(p=>plHit(p,q)).length;
    return n?`<p class="plhit">📒 <b>${n}件</b> 見つかりました</p>${plListBody(q,ha)}<p class="small muted plfoot">帳面にない店は <button class="linkb" data-act="tofind" data-q="${h(q)}">🔎 店・施設を探す</button></p>`:plNone(q); }
  return `${plCatToggle(UI.plCatOpen,'plcatopen',UI.plK,'plk')}${UI.plCatOpen?`<div class="plcatbox">${plKeyChips()}</div>`:''}${plListBody(UI.plK||'',ha)}`;
}
function plListBody(q,ha){
  if(!S.places.length) return `<div class="empty">${BOO_IMG}まだ場所が登録されていません。<br>よく行くお店やかかりつけの病院から入れてみよう。<div class="btns"><button class="btn plain" data-act="sample">見本の人とお店を入れてみる</button></div></div>`;
  let list=S.places.filter(p=>(!UI.plK||(p.genre||[]).includes(UI.plK)||plText(p).includes(UI.plK))&&(!UI.plBig||(p.big||[]).includes(UI.plBig))&&(!UI.plG||(p.genre||[]).includes(UI.plG))&&(!q||plHit(p,q))&&(!UI.plMin||(+p.score||0)>=UI.plMin));
  list.forEach(p=>{ p._km=(UI.plNear&&p.lat!=null)?kmBetween(UI.plNear.lat,UI.plNear.lon,p.lat,p.lon):null; });
  const byName=(a,b)=>a.name.localeCompare(b.name,'ja');
  if(UI.plNear){ list.sort((a,b)=>(a._km??1e9)-(b._km??1e9)||byName(a,b)); const known=list.filter(p=>p._km!=null), unk=list.filter(p=>p._km==null);
    return (known.length?`<div class="list">${known.map(placeRow).join('')}</div>`:'<div class="empty">近い店は見つかりませんでした。</div>')+(unk.length?`<h3 class="small muted" style="margin:10px 0 4px">場所がわからない店（住所を入れると近い順に入ります）</h3><div class="list">${unk.map(placeRow).join('')}</div>`:''); }
  const rec=S.plRecent||[]; const favF=(a,b)=>((rec.indexOf(a.id)+1||99)-(rec.indexOf(b.id)+1||99))||(b.often?1:0)-(a.often?1:0); /* 12/8 最近入れた・見た店を上に */
  list.sort(UI.plMin?(a,b)=>(b.score||0)-(a.score||0)||byName(a,b):q?byName:(a,b)=>favF(a,b)||byName(a,b));
  const area=UI.plArea==='home'?ha.pref:UI.plArea;
  if(!area) return list.length?`<div class="list">${list.map(placeRow).join('')}</div>`:'<div class="empty">見つかりませんでした。</div>';
  const inA=list.filter(p=>p.pref===area||!p.pref), outA=list.filter(p=>p.pref&&p.pref!==area); /* 12/8 本人：住所なしで入った店が「ほかの地域」に隠れていた */
  const homeCity=UI.plArea==='home'&&ha.city; if(homeCity&&q) inA.sort((a,b)=>(b.city===homeCity)-(a.city===homeCity)||byName(a,b)); /* 12/8 打っていないときは、最近入れた・見た順のまま */
  let html=inA.length?`<div class="list">${inA.map(placeRow).join('')}</div>`:`<div class="empty">${h(area)}には${q?'「'+h(q)+'」に合う店が':'登録した場所が'}ありません。</div>`;
  if(outA.length) html+=q?`<h3 class="small muted" style="margin:10px 0 4px">ほかの地域（${outA.length}件）</h3><div class="list">${outA.map(placeRow).join('')}</div>`:`<p class="small muted" style="margin:8px 0 0">ほかの地域にも${outA.length}件あります。<button class="linkb" data-act="plall">全国で見る</button></p>`;
  return html;
}
/* 12/4 本人：施設帳で「よく行く」に印 → ホームなどから押すと一覧、押した店は施設帳の店のページ（電話・道案内）へ */
function vOften(){
  const L=S.places.filter(p=>p.often).sort((a,b)=>((S.plRecent||[]).indexOf(a.id)+1||99)-((S.plRecent||[]).indexOf(b.id)+1||99)||a.name.localeCompare(b.name,'ja'));
  return sub('よく行く店',`${L.length?`<div class="list">${L.map(p=>placeRow(p)).join('')}</div>`:`<div class="empty">${BOO_IMG}まだありません。<br>施設帳で店を開き、「⭐ よく行く印をつける」を押すと、ここに並びます。</div>`}
  ${more('<p>店を押すと、電話・地図・道案内のある店のページが開きます。</p><p>ホームに置くには、設定の「ホームに出すもの」のマイボタンで「よく行く店」を選んでください。</p>')}
  <div class="btns"><button class="btn plain" data-go="places">施設帳を開く</button></div>`,{crumb:'店・利用施設 › 施設帳'});
}
function vShops(){
  const tabs=[['often','よく行く'],['want','行ってみたい'],['all','すべて']];
  const base=S.places.filter(p=>(p.big||[]).some(b=>b==='食事'||b==='買い物'));
  /* 12/6 本人U14：しぼり込みの形をそろえる（上に検索欄、その下に「細かい条件」をたたむ＝施設帳と同じ） */
  return sub('🍽️ 食事・買い物のお店',`<p class="small muted" style="margin:0">施設帳の「食事」「買い物」のお店を集めて見る帳面です。</p>
  ${plFindBox('shq',UI.shopQ||'','shwrap')}
  <div id="shwrap">${shopList()}</div>
  <details class="sec plfilter" ${UI.shopTab!=='all'?'open':''}><summary><b>細かい条件（よく行く・行ってみたい）</b></summary><div class="chips">${tabs.map(([k,t])=>`<button class="chip" aria-pressed="${UI.shopTab===k}" data-act="shoptab" data-c="${k}">${t}</button>`).join('')}</div></details>
  <div class="btns"><button class="btn" data-go="pledit/new">＋ 登録する</button></div>`,{crumb:'店・利用施設'});
}
function shopList(){
  const base=S.places.filter(p=>(p.big||[]).some(b=>b==='食事'||b==='買い物'));
  const sq=(UI.shopQ||'').trim();
  const list=base.filter(p=>(UI.shopTab==='all'||p[UI.shopTab])&&(!sq||plHit(p,sq))).sort((a,b)=>(b.score||0)-(a.score||0));
  const rows=list.length?`<div class="list" id="shlist">${list.map(p=>placeRow(p).replace('<span class="go">',`<span class="small">${stars(p.score)}</span><span class="go">`)).join('')}</div>`:'';
  if(sq) return list.length?`<p class="plhit">📒 <b>${list.length}件</b> 見つかりました</p>${rows}`:plNone(sq);
  return rows||'<div class="empty">ここに入るお店はまだありません。お店を登録するときに「よく行く」「行ってみたい」を付けてください。</div>';
}
function vPlace(id){
  const p=S.places.find(x=>x.id===id); if(!p) return sub('施設帳','<p>見つかりませんでした。</p>');
  { const r=(S.plRecent||[]).filter(x=>x!==id); r.unshift(id); S.plRecent=r.slice(0,5); save(); }
  const q=p.addr||p.name; const mlink=!p.addr&&/google\.|goo\.gl|maps\./.test(p.hp||'')?p.hp:''; const evs=S.events.filter(e=>e.placeId===id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
  const act=(em,label,href,blank)=>`<a class="act" ${href?`href="${href}" ${blank?'target="_blank" rel="noopener"':''}`:'aria-disabled="true"'}><span class="em">${em}</span>${label}</a>`;
  return sub('施設帳',`${typeof shareBanner==='function'?shareBanner(p):''}<div class="hero"><span class="face" style="width:72px;height:72px;display:grid;place-items:center;font-size:2.2rem">${BIG_EMOJI[(p.big||[])[0]]||'📍'}</span><div style="min-width:0"><h2>${h(p.name)}</h2>
    <div class="tags">${(p.big||[]).map(b=>`<span class="tag">${h(b)}</span>`).join('')}${(p.genre||[]).map(g=>`<span class="tag">${h(g)}</span>`).join('')}${p.often?'<span class="tag">よく行く</span>':''}${p.want?'<span class="tag">行ってみたい</span>':''}${p.silver?'<span class="tag" style="border-color:var(--ok);color:var(--ok)">シルバー割あり</span>':''}</div>
    <div>${stars(p.score)}</div></div></div>
  <div class="acts">${act('📞','電話',p.tel&&telHref(p.tel))}${act('🗺️','MAP',mlink||mapUrl(q),1)}${act('🧭','NAVI',mlink||naviUrl(q),1)}</div>
  <div class="mxrow">${Object.values(MAPX).map(([em,n,u])=>`<a class="btn plain" href="${u(q)}" target="_blank" rel="noopener">${em} ${n}</a>`).join('')}</div>
  ${(()=>{ const ha=(S.set.home&&S.set.home.addr)||(S.set.me&&S.set.me.addr)||''; const pc=matchMedia('(pointer:fine)').matches;
    return `<p class="small muted naviwhere">🧭 NAVIは「今いる場所」から道案内します。${pc?'パソコンでは今いる場所がずれることがあります（スマホのほうが正確です）。':''}${ha?` <a href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ha)}&destination=${encodeURIComponent(q)}" target="_blank" rel="noopener">🏠 自宅からの道順を見る</a>`:''}</p>`; })()}
  <div class="sec"><dl class="kv">${p.addr?`<dt>住所</dt><dd>${h(p.addr)}</dd>`:''}${p.tel?`<dt>電話</dt><dd><a href="${telHref(p.tel)}">${h(p.tel)}</a></dd>`:''}${p.hours?`<dt>営業時間</dt><dd>${h(p.hours)}</dd>`:''}${plOffText(p)?`<dt>定休日</dt><dd>${h(plOffText(p))}${plClosed(p.id,today())?' <b style="color:#c0392b">今日はお休みです</b>':''}</dd>`:''}${p.hp?`<dt>HP</dt><dd><a href="${h(p.hp)}" target="_blank" rel="noopener">${h(p.hp)}</a></dd>`:''}</dl>
  ${!p.addr&&!p.tel&&!p.hours&&!p.hp&&!plOffText(p)?'<p class="small muted" style="margin:0">住所や電話はまだ入っていません。</p>':''}</div>
  ${evs.length?`<div class="sec"><h3>ここでの予定</h3><div class="list">${evs.map(e=>`<button class="row" data-go="ev/${e.id}"><span class="t"><b>${h(e.title)}</b><span>${jpDate(e.date)}${e.time?' '+e.time:''}${e.rep?'・'+repLabel(e):''}</span></span><span class="go">›</span></button>`).join('')}</div></div>`:''}
  ${tkPlaceBox(p)}
  ${(p.big||[]).some(b=>/買い物|美容/.test(b))?'<div class="btns"><button class="btn plain" data-go="chou/size">👕 服と靴のサイズを見る</button></div>':''}
  ${logBox('place',p)}
  <div class="btns"><button class="btn plain" data-go="pledit/${p.id}">✏️ 直す</button><button class="btn plain delsoft" data-act="delplace" data-id="${p.id}">削除</button><button class="btn plain" data-act="evat" data-id="${p.id}">＋ ここで予定</button><button class="btn plain" data-act="plfav" data-id="${p.id}">${p.often?'⭐ よく行く印を外す':'⭐ よく行く印をつける'}</button></div>`,{crumb:'店・利用施設 › 施設帳'});
}
function genreChips(bigs,sel,q){
  q=(q||'').trim(); const seen=new Set();
  const bl=q?PLACE_BIG.filter(b=>Object.values(genresOf(b)).flat().some(g=>g.includes(q))):bigs;
  const chip=(g,b)=>{seen.add(g); return `<label><input type="checkbox" name="genre" value="${h(g)}" data-big="${h(b)}" ${sel.includes(g)?'checked':''}>${h(g)}</label>`;};
  let out=bl.map(b=>{
    const groups=Object.entries(genresOf(b)).map(([gn,gs])=>{const v=gs.filter(g=>!q||g.includes(q)&&!seen.has(g)); if(!v.length) return ''; return `${gn?`<div class="gsub">${h(gn)}</div>`:''}<div class="choose">${v.map(g=>chip(g,b)).join('')}</div>`;}).join('');
    return groups?`<div class="gbox"><div class="gbig">${BIG_EMOJI[b]||'📍'} ${h(b)}</div>${groups}</div>`:'';}).join('');
  const rest=sel.filter(g=>!seen.has(g));
  if(rest.length) out+=`<div class="gbox"><div class="gbig">選んでいるもの</div><div class="choose">${rest.map(g=>chip(g,'')).join('')}</div></div>`;
  if(!out) out=q?`<span class="small muted">「${h(q)}」は見つかりません。右の「足す」で新しく作れます。</span>`:'<span class="small muted">先に上の「大きなジャンル」を選ぶと、細かいジャンルが出ます。</span>';
  return out;
}
function vPlEdit(id){
  const isNew=id==='new'; const pf=isNew&&UI.plPrefill||{}; if(isNew) UI.plPrefill=null; const p=isNew?{name:pf.name||'',big:pf.food?['食事']:[],genre:[],memo:pf.memo||'',addr:pf.addr||'',tel:pf.tel||'',hp:pf.hp||'',hours:'',score:0,often:false,want:!!pf.name,silver:false}:S.places.find(x=>x.id===id);
  if(!p) return sub('施設帳','<p>見つかりませんでした。</p>');
  return sub(isNew?'お店を登録する':'登録内容を直す',`<form data-form="place" data-id="${isNew?'':p.id}">
  ${isNew?(pf.raw!=null||pf.hp?`<div class="sharebn dup"><b>📥 共有でお店が届きました</b><span>お店の名前が届かなかったので、<b>名前</b>を入れて、いちばん下の「登録する」を押してください。${pf.hp?` <a href="${h(pf.hp)}" target="_blank" rel="noopener">🗺️ 届いた地図を開いて名前を見る</a>`:''}</span>${pf.raw?`<details class="small muted"><summary>届いた文を見る</summary><pre style="white-space:pre-wrap;margin:4px 0">${h(pf.raw)}</pre></details>`:''}</div>`:`<details class="hadd"><summary>📋 Googleマップなどからコピーした文を貼りつける</summary><textarea id="pl-paste" rows="3" placeholder="ここに貼りつけると、名前・住所・地図のリンクを入れます"></textarea></details>`):''}
  <div class="f"><label for="pl-name">名前</label><input id="pl-name" name="name" required value="${h(p.name)}" placeholder="例：〇〇歯科、△△スーパー" autocomplete="off" data-self="${isNew?'':p.id}"><div id="pl-dup">${plDupNote(p.name,isNew?'':p.id)}</div></div>
  <div class="f"><span class="lb">① 大きなジャンル（1つ選ぶ）</span><div class="choose" id="pl-big">${PLACE_BIG.map(b=>`<label><input type="radio" name="big" value="${b}" ${(p.big||[])[0]===b?'checked':''}>${BIG_EMOJI[b]} ${b}</label>`).join('')}</div></div>
  <div class="f"><span class="lb">② 細かいジャンル</span>
    <div style="display:flex;gap:6px;margin-bottom:6px"><input id="pl-newg" type="search" placeholder="🔍 探す・足す（例：飲み屋、うなぎ）" style="flex:1;min-width:0;padding:8px 10px;border:2px solid var(--line);border-radius:10px;background:var(--card)"><button type="button" class="mini" data-act="addgenre">足す</button></div>
    <div id="pl-genre">${genreChips(p.big||[],p.genre||[])}</div></div>
  <div class="f"><label for="pl-addr">住所（MAP・NAVI・近い順に使います）</label><input id="pl-addr" name="addr" value="${h(p.addr||'')}" placeholder="例：東京都新宿区西新宿2-8-1"></div>
  <div class="two"><div class="f"><label for="pl-pref">都道府県</label><select id="pl-pref" name="pref"><option value="">（えらぶ）</option>${PREFS.map(x=>`<option ${(p.pref||'')===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="f"><label for="pl-city">市区町村</label><input id="pl-city" name="city" value="${h(p.city||'')}" placeholder="例：静岡市"></div></div>
  <input type="hidden" name="lat" value="${p.lat??''}"><input type="hidden" name="lon" value="${p.lon??''}">
  <p class="small muted" style="margin:-4px 0 8px"><span id="pl-pos">${p.lat!=null?'📍 位置は登録済みです':'住所を入れると、登録するときに位置を自動で調べます'}</span>　<button type="button" class="linkb" data-act="plhere">今いる場所をこの店の位置にする</button></p>
  <div class="two"><div class="f"><label for="pl-tel">電話</label><input id="pl-tel" type="tel" name="tel" value="${h(p.tel||'')}"></div><div class="f"><label for="pl-score">点数（10点満点）</label><select id="pl-score" name="score">${[0,1,2,3,4,5,6,7,8,9,10].map(n=>`<option value="${n}" ${+p.score===n?'selected':''}>${n?n+'点':'なし'}</option>`).join('')}</select></div></div>
  <div class="f"><label for="pl-hours">営業時間・休み</label><input id="pl-hours" name="hours" value="${h(p.hours||'')}" placeholder="例：9:00〜18:00　木曜休み"></div>
  <div class="f"><span class="lb">定休日（決まっている曜日があれば）</span><div class="choose">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" name="off" value="${d}" ${(p.off||[]).includes(d)?'checked':''}>${WD[d]}</label>`).join('')}</div></div>
  <div class="f"><label for="pl-hp">ホームページ</label><input id="pl-hp" type="url" name="hp" value="${h(p.hp||'')}" placeholder="https://"></div>
  <label class="ck"><input type="checkbox" name="often" ${p.often?'checked':''}> よく行く</label>
  <label class="ck"><input type="checkbox" name="want" ${p.want?'checked':''}> 行ってみたい</label>
  <label class="ck"><input type="checkbox" name="silver" ${p.silver?'checked':''}> シルバー割引などがある</label>
  <div class="btns"><button class="btn" type="submit">${isNew?'登録する':'直した内容を保存する'}</button>${isNew?'':`<button class="btn danger" type="button" data-act="delplace" data-id="${p.id}">${UI.confirm==='pl'+p.id?'本当に削除する':'この場所を削除'}</button>`}</div></form>`);
}

/* ---------- さらっとメモ ---------- */
function allMemos(){
  const out=[];
  for(const m of S.memos) out.push({src:'さらっとメモ',sub:m.from||'',t:m.t||'',text:m.text||(m.html&&typeof memoPlain==='function'?memoPlain(m):'')||m.title||'',photo:m.photo,photos:m.photos,id:m.id,go:''});

  for(const p of S.people) for(const x of p.log||[]) out.push({src:'人物帳',sub:p.name,t:x.d,text:x.text,go:'person/'+p.id});
  for(const p of S.places) for(const x of p.log||[]) out.push({src:'施設帳',sub:p.name,t:x.d,text:x.text,go:'place/'+p.id});
  /* 12/6 本人U12：ほかの画面のメモ（自治会の自由メモ・回覧板・推しのひとこと・子どもの行事のひとこと）も、保管庫とアプリ内検索から探せるように */
  if(S.jichi&&S.jichi.memo) out.push({src:'自治会',sub:S.jichi.name||'自由メモ',t:S.jichi.u||'',text:S.jichi.memo,go:'jichi'});
  for(const x of S.kairan||[]) if(x.text) out.push({src:'回覧板',sub:x.kind||'',t:x.date||'',text:x.text,go:'kairan'});
  for(const o of S.oshi||[]) if(o.memo) out.push({src:'推しの帳',sub:o.name,t:o.u||'',text:o.memo,go:'oshi/'+o.id});
  for(const k of S.kids||[]) for(const [n,e] of Object.entries(k.evs||{})) if(e&&e.memo) out.push({src:'子ども',sub:k.name+'・'+n,t:e.date||'',text:e.memo,go:'kids/'+k.id});
  for(const x of S.b_shumi||[]) out.push({src:'趣味の記録帳',sub:x.kind||'',t:x.date||'',text:[x.title,x.place,x.memo].filter(Boolean).join('　'),go:'shumi/'+x.id});
  return out.map(m=>(m.t=m.t||'',m.text=m.text||'',m)).sort((a,b)=>b.t.localeCompare(a.t));
}
function vMemo(){
  const srcs=['','さらっとメモ','1日のカード','人物帳','施設帳'];
  return sub('さらっとメモ',`<p class="small muted" style="margin:0 0 6px">どこで書いたメモも、ここに全部集まります。いちばん下の「✏️ メモ」でいつでも書けます。</p>
  ${searchBox('mq','メモを探す（例：買い物）',UI.memoQ)}
  <div class="chips">${srcs.map(s=>`<button class="chip" aria-pressed="${UI.memoSrc===s}" data-act="memosrc" data-c="${s}">${s||'すべて'}</button>`).join('')}</div>
  <div id="mlist">${memoList()}</div>`,{crumb:'設定・機能 › その他の機能'});
}
function memoList(){
  const q=UI.memoQ.trim(); const list=allMemos().filter(m=>(!UI.memoSrc||m.src===UI.memoSrc)&&(!q||(m.text+m.sub).includes(q)));
  if(!list.length) return `<div class="empty">${BOO_IMG}メモはまだありません。いちばん下の「✏️ メモ」から書いてみよう。</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec" style="margin:0"><div class="small"><span class="src">${h(m.src)}</span>${h(m.sub)}　<span class="muted">${m.t.length>10?jpDate(m.t.slice(0,10),false)+' '+m.t.slice(11,16):''}</span></div>
    <div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${h(m.text)}</div>${[m.photo,...(m.photos||[])].filter(Boolean).map(u=>`<img class="memoimg" src="${u}" alt="メモの写真">`).join('')}
    <div class="minis">${m.go?`<button class="mini" data-go="${m.go}">書いた所を開く ›</button>`:''}${m.id?`<button class="mini" data-act="delmemo" data-id="${m.id}">${UI.confirm==='m'+m.id?'本当に削除する':'削除'}</button>`:''}</div></div>`).join('')}</div>`;
}

/* ---------- 便利道具 ---------- */
const T={timerEnd:0,timerLeft:0,timerRun:false,swStart:0,swAcc:0,swRun:false,laps:[],calc:'',calcPeople:2};
function vToolsBase(){
  const tabs=[['clock','🕐 時計'],['world','🌏 世界の時計'],['timer','⏲️ タイマー'],['sw','⏱️ ストップウォッチ'],['calc','🧮 計算機']];
  let body='';
  if(UI.toolTab==='clock') body=`<div class="sec"><div class="tool-t" id="bigT">--:--:--</div><p style="text-align:center;margin:4px 0 0;font-weight:700">${jpDate(today())}　${wareki(today())}</p></div>`;
  if(UI.toolTab==='world') body=`<div class="list" id="world">${worldRows()}</div>`;
  if(UI.toolTab==='timer') body=`<div class="sec"><div class="tool-t" id="tmT">${fmtMS(T.timerRun?T.timerEnd-Date.now():T.timerLeft)}</div>
    <div class="btns">${[1,3,5,10,30].map(n=>`<button class="btn plain" data-act="tmadd" data-s="${n*60}">＋${n}分</button>`).join('')}<button class="btn plain" data-act="tmadd" data-s="10">＋10秒</button></div>
    <div class="btns"><button class="btn" data-act="tmgo">${T.timerRun?'一時停止':'スタート'}</button><button class="btn plain" data-act="tmreset">リセット</button></div></div>`;
  if(UI.toolTab==='sw') body=`<div class="sec"><div class="tool-t" id="swT">${fmtSW(swNow())}</div>
    <div class="btns"><button class="btn" data-act="swgo">${T.swRun?'ストップ':'スタート'}</button><button class="btn plain" data-act="swlap">ラップ</button><button class="btn plain" data-act="swreset">リセット</button></div>
    ${T.laps.length?`<ol class="small" style="font-variant-numeric:tabular-nums">${T.laps.map(x=>`<li>${fmtSW(x)}</li>`).join('')}</ol>`:''}</div>`;
  if(UI.toolTab==='calc') body=`<div class="sec"><div class="calc-d" id="calcD">${h(T.calc||'0')}</div>
    <div class="calc">${['C','(',')','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','00','.','='].map(k=>`<button data-act="ck" data-k="${k}" class="${'÷×−+()C'.includes(k)?'op':k==='='?'eq':''}">${k}</button>`).join('')}</div>
    <div class="btns"><button class="btn plain" data-act="ck" data-k="tax10">税込10%</button><button class="btn plain" data-act="ck" data-k="tax8">税込8%</button></div>
    <div class="btns" style="align-items:center"><label for="wkp" style="flex:0 0 auto;font-weight:700">割り勘</label><input id="wkp" type="number" min="1" value="${T.calcPeople}" style="width:5em;flex:0 0 auto;padding:8px;border:2px solid var(--line);border-radius:10px;background:var(--card)"> 人で <button class="btn plain" data-act="ck" data-k="split">割る（100円単位で切り上げ）</button></div>
    <p class="small muted" id="splitR"></p></div>`;
  return sub('便利道具',`<div class="chips tooltabs">${tabs.map(([k,t])=>`<button class="chip" aria-pressed="${UI.toolTab===k}" data-act="tooltab" data-c="${k}">${t}</button>`).join('')}</div>${body}`,{crumb:'設定・機能 › その他の機能'});
}
const WORLD=[['東京','Asia/Tokyo'],['北京・上海','Asia/Shanghai'],['ソウル','Asia/Seoul'],['ハワイ','Pacific/Honolulu'],['ロサンゼルス','America/Los_Angeles'],['ニューヨーク','America/New_York'],['ロンドン','Europe/London'],['パリ','Europe/Paris'],['シドニー','Australia/Sydney']];
function worldRows(){ const now=new Date(); return WORLD.map(([n,z])=>{ let t='';try{t=new Intl.DateTimeFormat('ja-JP',{timeZone:z,month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit'}).format(now);}catch(e){} return `<div class="row"><span class="t"><b>${n}</b></span><span style="font-weight:700;font-variant-numeric:tabular-nums">${t}</span></div>`;}).join(''); }
const fmtMS=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return pad(Math.floor(s/60))+':'+pad(s%60);};
const swNow=()=>T.swAcc+(T.swRun?Date.now()-T.swStart:0);
const fmtSW=ms=>{const cs=Math.floor(ms/10)%100,s=Math.floor(ms/1000);return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)+'.'+pad(cs);};
function beep(){ try{ const A=window.AudioContext||window.webkitAudioContext; const a=new A(); [0,0.4,0.8].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.3,a.currentTime+t);o.start(a.currentTime+t);o.stop(a.currentTime+t+.25);}); }catch(e){} try{navigator.vibrate&&navigator.vibrate([300,150,300]);}catch(e){} }
function calcEval(src){
  const toks=src.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').match(/\d+\.?\d*|\.\d+|[-+*/()]/g)||[];
  let i=0; const peek=()=>toks[i], next=()=>toks[i++];
  function prim(){ const t=next(); if(t==='('){const v=expr(); next(); return v;} if(t==='-') return -prim(); const v=parseFloat(t); if(isNaN(v)) throw 0; return v; }
  function term(){ let v=prim(); while(peek()==='*'||peek()==='/'){ const o=next(); const r=prim(); v=o==='*'?v*r:v/r; } return v; }
  function expr(){ let v=term(); while(peek()==='+'||peek()==='-'){ const o=next(); const r=term(); v=o==='+'?v+r:v-r; } return v; }
  const v=expr(); if(i<toks.length||!isFinite(v)) throw 0; return Math.round(v*1e8)/1e8;
}

/* ---------- 天気 ---------- */
const CITIES=[['札幌',43.06,141.35],['仙台',38.27,140.87],['東京',35.68,139.77],['横浜',35.44,139.64],['名古屋',35.18,136.91],['静岡',34.98,138.38],['大阪',34.69,135.5],['京都',35.01,135.77],['神戸',34.69,135.2],['岡山',34.66,133.92],['広島',34.39,132.46],['福岡',33.59,130.4],['那覇',26.21,127.68],['北京',39.9,116.4],['上海',31.23,121.47]];
let wxLoading=false;
async function loadWx(force){
  const c=S.cache.wx; if(!force&&c&&c.lat===S.set.wx.lat&&c.lon===S.set.wx.lon&&Date.now()-c.at<30*60e3) return c.data;
  if(wxLoading) return null; wxLoading=true;
  try{
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${S.set.wx.lat}&longitude=${S.set.wx.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset&minutely_15=precipitation&forecast_minutely_15=16&timezone=auto&forecast_days=7`;
    const r=await fetch(u); if(!r.ok) throw 0; const d=await r.json();
    S.cache.wx={at:Date.now(),lat:S.set.wx.lat,lon:S.set.wx.lon,data:d}; save(); return d;
  }catch(e){ S.cache.wxErr=Date.now(); return null; } finally{ wxLoading=false; }
}
function uvText(u){return u>=11?'極端に強い':u>=8?'非常に強い':u>=6?'強い':u>=3?'中くらい':'弱い';}
function heatText(t){return t>=35?'危険（運動は原則中止）':t>=31?'厳重警戒':t>=28?'警戒':t>=25?'注意':'';}
/* 洗濯物：これから3時間に雨が降りそうか（15分ごとの雨量＋1時間ごとの雨の確率） */
function rainSoon(d){
  if(!d||!d.current||!d.hourly) return null; const now=d.current.time.slice(0,16);
  if([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(d.current.weather_code)) return {now:true};
  const M=d.minutely_15;
  if(M&&M.time) for(let i=0;i<M.time.length;i++){ const t=M.time[i]; if(t<now) continue; if((M.precipitation[i]||0)>=0.1) return {at:t.slice(11,16).replace(/^0/,''),mm:M.precipitation[i]}; }
  const H=d.hourly; let st=H.time.findIndex(x=>x.slice(0,13)>=now.slice(0,13)); if(st<0) return null;
  for(let i=st;i<st+3&&i<H.time.length;i++){ const p=H.precipitation_probability[i]||0, mm=H.precipitation?H.precipitation[i]||0:0; if(p>=50||mm>=0.2) return {at:+H.time[i].slice(11,13)+'時',p}; }
  return null;
}
const RAINCODES=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99];
function rainNote(){
  const w=S.cache.wx&&S.cache.wx.data; const r=rainSoon(w); if(!r||r.now) return '';
  if(!notiOn('rain','home')) return '';
  return `<button class="rainnote" data-noti="rain" data-go="weather/h"><img src="${charaImg('teru','sad')}" alt="てるチン"><b>まもなく雨</b><span>${h(r.at)}ごろから${r.p!=null?`（${r.p}%）`:''}　傘と洗濯物に注意</span><span class="go">›</span></button>`;
}
function laundryBar(){
  if(S.set.laundry===false) return ''; const w=S.cache.wx&&S.cache.wx.data; const nd=new Date(); const hr=nd.getHours();
  const ss=w&&w.daily&&w.daily.sunset&&w.daily.time[0]===today()?w.daily.sunset[0]:null;
  if(ss){ const [H,M]=ss.slice(11,16).split(':').map(Number); const m=hr*60+nd.getMinutes(), s=H*60+M;
    if(m>=s-30&&m<=s+90&&notiOn('laundry','home')) return `<button class="laundry sun" data-noti="laundry" data-go="weather"><span class="em">🌇👕</span><span class="t"><b>時間です、洗濯物取り込んで！</b><span>今日の日の入り ${H}:${String(M).padStart(2,'0')}（${h(S.set.wx.name)}）</span></span><span class="go">›</span></button>`; }
  return '';
}
function vWeather(mode){
  const c=S.cache.wx; const d=c&&c.lat===S.set.wx.lat&&c.lon===S.set.wx.lon?c.data:null;
  let body='';
  if(!d) body=`<div class="empty">${S.cache.wxErr&&!wxLoading?'天気を読み込めませんでした。電波のある所でもう一度開いてください。<br><span class="small">（この試作の見本画面では、天気が出ないことがあります）</span>':'天気を読み込んでいます…'}</div>`;
  else{
    const cu=d.current; const hrs=[]; const nowH=new Date().toISOString().slice(0,13);
    let st=d.hourly.time.findIndex(x=>x.slice(0,13)>=cu.time.slice(0,13)); if(st<0) st=0;
    for(let i=st;i<st+24&&i<d.hourly.time.length;i+=3) hrs.push(i);
    const ht=heatText(d.daily.temperature_2m_max[0]);
    const H=d.hourly; let hl='', lastDay='';
    for(let i=st;i<st+48&&i<H.time.length;i++){ const tt=H.time[i], dd=tt.slice(0,10);
      if(dd!==lastDay){ lastDay=dd; hl+=`<div class="hday">${dd===today()?'今日　':dd===ymd(new Date(Date.now()+864e5))?'明日　':''}${+dd.slice(5,7)}/${+dd.slice(8)}（${WD[parseD(dd).getDay()]}）</div>`; }
      const pp=H.precipitation_probability[i], pr=H.precipitation?H.precipitation[i]:null, ws=H.wind_speed_10m?H.wind_speed_10m[i]:null;
      hl+=`<div class="hrow ${i===st?'now':''}"><span class="hh">${i===st?'今':+tt.slice(11,13)+'時'}</span><span class="hi">${wxt(H.weather_code[i])[0]}</span><span class="hp ${pp>=50?'wet':''}"><b>☔${pp??'-'}%</b>${pr?`<small>${pr}mm</small>`:''}</span><span class="ht">${Math.round(H.temperature_2m[i])}℃</span><span class="hw">${h(wxt(H.weather_code[i])[1])}</span><span class="hv">${ws==null?'':'風'+Math.round(ws/3.6)}</span></div>`; }
    const M=d.minutely_15; let m15='';
    if(M&&M.time){ const now=cu.time.slice(0,16); const ix=M.time.map((t,i)=>i).filter(i=>M.time[i]>=now).slice(0,12);
      if(ix.length) m15=`<div class="sec"><h3>これから3時間の雨（15分ごと）</h3><div class="hours">${ix.map(i=>{const mm=M.precipitation[i]||0; return `<div class="${mm>=0.1?'wet15':''}"><div class="small">${M.time[i].slice(11,16).replace(/^0/,'')}</div><div style="font-size:1.3rem">${mm>=0.1?'☔':'－'}</div><b class="small">${mm>=0.1?mm+'mm':'なし'}</b></div>`;}).join('')}</div></div>`; }
    const hourSec=`<div class="sec" id="wx-hours"><h3>さらに詳細な1時間ごとの天気（2日分）</h3><p class="small muted" style="margin:0 0 6px">☔は雨の降る確率（大きい字）、mmは1時間の雨の量、その次が気温、風は風の強さ（m/s）です。</p><div class="hlist">${hl}</div></div>`;
    const bz=wxBosaiRow(); const rainNow=M&&M.precipitation&&M.precipitation.slice(0,12).some(x=>x>=0.1);
    const radar=`<a class="row radar" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/nowc/#lat:${(+S.set.wx.lat).toFixed(4)}/lon:${(+S.set.wx.lon).toFixed(4)}/zoom:8/colordepth:normal/elements:hrpns&slmcs"><span class="em">🌧️</span><span class="t"><b>雨雲レーダー（気象庁）</b><span>雨雲の今と1時間先の動き（雨がないと地図は無色）</span></span><span class="go">›</span></a>`;
    body=`<div class="sec" style="display:flex;gap:14px;align-items:center"><span style="font-size:3.2rem">${wxt(cu.weather_code)[0]}</span><div><b style="font-size:2rem;font-family:var(--f-disp)">${Math.round(cu.temperature_2m)}℃</b> ${h(wxt(cu.weather_code)[1])}<div class="small muted">体感 ${Math.round(cu.apparent_temperature)}℃・湿度 ${cu.relative_humidity_2m}%・風 ${Math.round(cu.wind_speed_10m/3.6)}m/s</div></div></div>
    ${bz.top?bz.html:''}<div class="sec"><h3>3時間ごと</h3><div class="hours">${hrs.map(i=>`<div><div class="small">${+d.hourly.time[i].slice(11,13)}時</div><div style="font-size:1.4rem">${wxt(d.hourly.weather_code[i])[0]}</div><b>${Math.round(d.hourly.temperature_2m[i])}℃</b><div class="small muted">☔${d.hourly.precipitation_probability[i]??'-'}%</div></div>`).join('')}</div></div>
    ${rainNow?m15:''}${mode==='h'?hourSec:''}${wxBosaiSec(d,`<dl class="kv">${d.daily.sunset?`<dt>日の入り</dt><dd>${+d.daily.sunset[0].slice(11,13)}:${d.daily.sunset[0].slice(14,16)}</dd>`:''}<dt>紫外線</dt><dd>${uvText(d.daily.uv_index_max[0])}（${Math.round(d.daily.uv_index_max[0])}）</dd>${ht?`<dt>熱中症</dt><dd>${ht}</dd>`:''}<dt>花粉</dt><dd><a href="https://tenki.jp/pollen/" target="_blank" rel="noopener">tenki.jpで見る ›</a></dd></dl>`)}
    ${radar}
    <div class="sec"><h3>1週間</h3>${d.daily.time.map((t,i)=>`<div class="wxday"><span class="${dayClass(t)}" style="font-weight:700">${+t.slice(5,7)}/${+t.slice(8)}（${WD[parseD(t).getDay()]}）</span><span style="font-size:1.3rem">${wxt(d.daily.weather_code[i])[0]}</span><span>${h(wxt(d.daily.weather_code[i])[1])} <span class="small muted">☔${d.daily.precipitation_probability_max[i]??'-'}%</span></span><span style="font-variant-numeric:tabular-nums"><b style="color:var(--sun)">${Math.round(d.daily.temperature_2m_max[i])}</b> / <b style="color:var(--sat)">${Math.round(d.daily.temperature_2m_min[i])}</b></span></div>`).join('')}</div>
    ${rainNow?'':m15}${mode==='h'?'':hourSec}${bz.top?'':bz.html}<p class="small muted">天気のデータ：<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>（無料）</p>`;
  }
  /* 12/21 本人：「今いる場所」は場所の選択の中だけに（下のボタンと重複していた） */
  return sub('天気',`<div class="wxtop f"><select id="wx-city" aria-label="地域の選択"><option value="__here">📍 今いる場所（調べる）</option>${CITIES.map(([n])=>`<option ${S.set.wx.name===n?'selected':''}>${n}</option>`).join('')}${CITIES.some(c=>c[0]===S.set.wx.name)?'':`<option selected>${S.set.wx.here?'📍 ':''}${h(S.set.wx.name)}</option>`}</select><button class="btn wxrl" data-act="wxreload" aria-label="最新情報に更新"><span class="rl" aria-hidden="true">🔄</span> 更新</button></div>${body}`,{crumb:'生活管理 › 天気・防災'});
}

/* ---------- お便り ---------- */
function otaX(o){ return o.x?o.x.map(([t,b],i)=>`<details class="tsread sm"${i===0?' open':''}><summary>${t}</summary><div class="tsreadb">${b}</div></details>`).join(''):''; }
/* 12/29 本人：管理者より＝「お知らせ」「ご意見・ご要望を送る」「更新情報」の3つの柱にきちんと分ける。中は新しいものが上 */
/* 12/29 利用者の声「お知らせが長い」：題と2〜3行だけ出し、残りは消さずに「くわしく」で開く */
function otaBody(o){
  const br=t=>h(t).replace(/\n/g,'<br>');
  const parts=String(o.b||'').match(/[^。！？\n]*[。！？]?\n*/g).filter(Boolean);
  let head='', i=0; while(i<parts.length&&(i===0||(head+parts[i]).trim().length<=90&&head.trim().split('\n').length<3)) head+=parts[i++];
  const rest=parts.slice(i).join('');
  if(rest.trim().length<30) return sayBoo(br(String(o.b||'')));
  return sayBoo(br(head.trim()))+`<details class="more"><summary>くわしく</summary><div class="morebody">${br(rest.trim())}</div></details>`;
}
const otaList=k=>OTAYORI.filter(o=>!!o.n===(k==='news')).sort((a,b)=>b.d.localeCompare(a.d));
function vOtayori(k){
  if(S.set.otaSeen!==otaKey()){ UI.otaNew=OTAYORI[0].n?'news':'up'; S.set.otaSeen=otaKey(); save(); }
  const opt={crumb:'設定・機能 › ホーム画面の設定'};
  if(k==='news'||k==='up'){ if(UI.otaNew===k) UI.otaNew='';
    return sub(k==='news'?'📢 お知らせ':'🆕 更新情報',otaList(k).map(o=>`<div class="sec"><div class="small muted">${jpDate(o.d)}</div>${o.req?'<span class="tag">🙌 ご要望にお応えしました</span>':''}<h3 style="margin:2px 0 6px">${h(o.t)}</h3>${otaBody(o)}${o.go?`<button class="btn" data-go="${h(o.go)}">▶ ${h(o.gol||'開いてみる')}</button>`:''}${otaX(o)}</div>`).join('')+'<p class="small muted">運営からのお知らせは、オフにできません。</p>',opt); }
  const p=(go,em,t,s2,nw)=>`<button class="row pillar" data-go="${go}"><span class="em">${em}</span><span class="t"><b>${t}${nw?' <span class="newb">新着</span>':''}</b><span>${s2}</span></span><span class="go">›</span></button>`;
  return sub('ぶーちんからのお便り',`<div class="pillars otap">${p('otayori/news','📢','お知らせ','体験版のことなど、大事な連絡',UI.otaNew==='news')}${p('iken','📮','ご意見・ご要望を送る','「使いにくい」「こんな機能欲しい」どんどん投稿をお願いします')}${p('otayori/up','🆕','更新情報','新しい機能や修正・更新のお知らせ',UI.otaNew==='up')}</div>`,opt);
}

/* ---------- 探す ---------- */
/* 12/30 本人OK（魅力の検証・案1）：ふだんの言葉でも見つかるように、言葉→機能の対応をここに持つ。
   機能を足したら、その機能を人が呼びそうな言葉を1行足す。n=NODES の id（オフの機能は出ない）、go/act/url=それ以外の行き先。
   まだ無い機能（ラジオなど）は書かない */
const SW_TOOL='設定・機能/その他の機能/';
const SEARCH_WORDS=[
  {w:'懐中電灯 かいちゅうでんとう 電灯 明かり 灯り 暗い 停電',n:SW_TOOL+'ライト'},
  {w:'字を大きく 字が小さい 文字を大きく 文字が小さい 文字サイズ 大きい字 見えない 見えにくい 老眼',act:'srfont',em:'🔠',t:'文字の大きさ',d:'BOOTINの字を大きく'},
  {w:'字を大きく 字が小さい 文字を大きく 文字が小さい 大きい字 見えない 見えにくい 老眼 拡大 ルーペ 拡大鏡',n:SW_TOOL+'虫めがね'},
  {w:'シルバー 高齢者 字を大きく お年寄り かんたん 簡単 大きいボタン ボタンを大きく',go:'modeset',em:'👵',t:'シルバーに変える',d:'字とボタンが大きい画面'},
  {w:'道に迷った 迷子 迷った 帰り道 帰れない 帰りたい 家に帰る 自宅',act:'gohome',em:'🏠',t:'家に帰る',d:'自宅まで地図で案内'},
  {w:'道に迷った 迷子 迷った 現在地 今どこ ここはどこ 駐車した場所 車を停めた',act:'park',em:'📍',t:'現在地メモリー',d:'今いる場所を覚える・地図で見る・送る'},
  {w:'道案内 行き方 地図 マップ ナビ カーナビ',go:'navi',em:'🧭',t:'ナビ',d:'行き先を入れて地図で案内'},
  {w:'財布をなくした 財布を落とした 財布がない カードをなくした カードを落とした 紛失 落とし物 盗まれた 盗難',n:'私と家族/プライベート/財布紛失時など'},
  {w:'スマホをなくした スマホを落とした スマホがない 携帯をなくした 携帯を落とした 紛失 落とし物',act:'findphone',em:'📱',t:'スマホを探す',d:'なくしたスマホの場所を調べる'},
  {w:'どこに置いた 見つからない 失くした 無くした なくした 物忘れ しまった場所',n:'生活管理/住まい管理/探し物'},
  {w:'物忘れ 忘れる 忘れっぽい 覚え書き 控え',n:SW_TOOL+'さらっとメモ（メモの一元管理）'},
  {w:'脳トレ 頭の体操 物忘れ ボケ防止 認知症',go:'brain',em:'🧠',t:'脳トレ',d:'頭の体操の問題'},
  {w:'認知症 物忘れ 顔が分からない 名前が出ない 名前を忘れた',n:'ビジネス/ビジネス人物帳/顔を覚える'},
  {w:'認知症 デイサービス ヘルパー ケアマネ 親の世話',n:'私と家族/家族のプロフィール/介護'},
  {w:'避難所 避難 地震 台風 警報 津波 大雨 災害 防災グッズ 非常食',n:'生活管理/天気・防災/防災情報'},
  {w:'119 110 救急車 警察 緊急 倒れた 助けて 避難所 避難 災害 171 伝言ダイヤル',go:'moshi',em:'🚨',t:'もしもの時',d:'おたすけ・緊急時カード・近くの避難所・171'},
  {w:'薬 くすり お薬手帳 飲み忘れ 服薬',n:'健康/健康管理/お薬'},
  {w:'血圧 体重 体温 脈拍 健康診断 通院',n:'健康/健康管理/健康管理'},
  {w:'肩こり 腰痛 ヨガ 体操 運動不足',n:'健康/運動管理/ストレッチ動画'},
  {w:'お金 家計 支出 出費 レシート 節約',n:'生活管理/家計管理/家計管理'},
  {w:'クーポン 割引 ポイント ポイントカード 節約',n:'生活管理/家計管理/おトク帳'},
  {w:'遺言 相続 お墓 終活 エンディングノート 葬式 お葬式',n:'私と家族/プライベート/もしものとき'},
  {w:'香典 法事 法要 命日 お盆',n:'生活管理/住まい管理/仏事'},
  {w:'孫 赤ちゃん 予防接種 保育園 幼稚園',n:'私と家族/家族のプロフィール/子ども'},
  {w:'孫 息子 娘 夫 妻 親戚',n:'私と家族/家族のプロフィール/家族のプロフィール'},
  {w:'電話 電話帳 連絡先 家族に電話 電話番号',go:'famcall',em:'📞',t:'家族に連絡',d:'家族へすぐ電話'},
  {w:'電話 電話帳 連絡先 住所録 友達 友だち 電話番号',n:'交友・アドレス/人物帳/登録すること'},
  {w:'写真 アルバム',n:'設定・機能/写真管理/写真管理'},
  {w:'買い物 買う物 買い忘れ スーパー',n:'生活管理/日常管理/お買い物メモ'},
  {w:'冷蔵庫 賞味期限 消費期限 献立 おかず',n:'生活管理/日常管理/料理'},
  {w:'ゴミ ごみ 燃えるゴミ 収集日 粗大ごみ',n:'生活管理/日常管理/ゴミ出し'},
  {w:'冷蔵庫が壊れた 保証書 説明書 修理 家電',n:'生活管理/住まい管理/家電'},
  {w:'詐欺 空き巣 不審 戸締まり オレオレ',n:'生活管理/住まい管理/防犯'},
  {w:'パスワード 暗証番号 ログイン',n:'私と家族/プライベート/パスワード金庫'},
  {w:'車検 車 自動車 オイル交換 ガソリン代',n:'生活管理/住まい管理/車両管理'},
  {w:'電車 路線 乗り換え 乗換 時刻表 終電 駅',url:'https://transit.yahoo.co.jp/',em:'🚃',t:'路線検索',d:'Yahoo!の乗換案内を開く'},
  {w:'翻訳 英語 外国語 通訳',url:GURL.ctrans,em:'🈂️',t:'カメラで翻訳',d:'外国語を日本語に（Google翻訳を開く）'},
  {w:'漢字 意味 読み方 国語 辞典',go:'dict',em:'📖',t:'辞書',d:'国語・漢和・和英'},
  {w:'割り勘 電卓 計算 消費税 税込み',n:SW_TOOL+'計算機'},
  {w:'アラーム 目覚まし 目覚し 知らせて 時間をはかる',n:SW_TOOL+'タイマー'},
  {w:'読んで 音読 朗読 耳で聞く 声で',n:SW_TOOL+'読み上げ'},
  {w:'新聞 記事',n:'NEWS・知識/NEWS/分野'},
  {w:'旅行 観光 しおり 温泉',n:'おたのしみ/旅行/旅行計画'},
  {w:'日記 日誌',n:'おたのしみ/日記・ブログ/日記'},
  {w:'年賀状 宛名 はがき ラベル シール CSV',go:'atena',em:'✉️',t:'年賀状の宛名・宛名シール',d:'人物帳の住所を印刷'},
  {w:'録音 ボイスレコーダー 声を残す',go:'voice',em:'🎙️',t:'ボイスレコーダー',d:'医者の説明や会議を録音'},
  {w:'遺言 手紙 想い 残す言葉 宝箱',go:'takara',em:'💝',t:'想いの宝箱',d:'合言葉の鍵をかけた手紙'},
  {w:'和暦 西暦 年齢早見 干支 坪 合 尺 単位 旧国名 名物 世界遺産',go:'benri',em:'📖',t:'便利な早見表',d:'和暦・単位・各県・世界遺産'},
  {w:'定型文 挨拶文 あいさつ文 お礼状 お礼メール お詫び',go:'chou/teikei',em:'✉️',t:'あいさつ・お礼の定型文',d:'コピーして使う'},
  {w:'見積 請求 入金',go:'chou/mitsu',em:'🧾',t:'見積・請求のメモ',d:'金額と期限を控える'},
  {w:'ウォーキング 散歩 歩いた道 サイクリング 距離',go:'chou/bike',em:'🚲',t:'自転車・歩きの記録',d:'道と距離を残す'},
  {w:'ふるさと 故郷 実家 地元',go:'chou/furusato',em:'🏞️',t:'ふるさと・ゆかりの地',d:'ニュースや催しを開く'},
  {w:'テレビ 番組 TVer 見逃し 録画',go:'bangumi',em:'📺',t:'見たい番組',d:'登録して見逃しを探す'},
  {w:'試合 速報 野球 サッカー 応援 チーム',go:'shiai',em:'🏟️',t:'応援チーム',d:'試合の速報と予定'},
  {w:'翻訳 中国語 英語 ほんやく',go:'honyaku',em:'🌐',t:'翻訳',d:'日本語・中国語・英語'},
  {w:'落ちもの パズル 麻雀 花札 花合わせ',go:'hajime',em:'🎲',t:'簡単ゲーム',d:'落ちもの・麻雀牌合わせ・花合わせ'},
  {w:'ゲーム 競馬 ポーカー ビンゴ スロット ルーレット ブラックジャック 丁半 遊び',go:'gamec',em:'🎰',t:'ゲームコーナー',d:'遊びのお金「ぶー」'},
  {w:'趣味 園芸 手芸 読書 登山 俳句 カラオケ',go:'shumi',em:'📔',t:'趣味の記録帳',d:'写真つきで残す'},
  {w:'書類 PDF ワード エクセル ファイル',go:'docs',em:'📁',t:'書類のフォルダー',d:'PDFなどを分けて残す'},
  {w:'機種変更 データが消えた 引き継ぎ 引継ぎ バックアップ 復元',act:'bkgo',em:'💾',t:'バックアップ',d:'データを守る・戻す'}
];
/* 空白・大文字小文字・カタカナとひらがなの違いを気にしないでくらべる */
const swNorm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\s　、。・！？!?]/g,'').replace(/[無失亡]く/g,'なく').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
function wordHits(q){
  const k=swNorm(q); if(!k) return {ids:[],rows:[]}; const ids=[], rows=[];
  /* 打った言葉が対応の言葉の始まり（ぴったりも）か、対応の言葉（2文字以上）を含む時に当たり。短い言葉は当たり過ぎないようにする */
  const hit=w=>{ const x=swNorm(w); return x===k||(k.length>=2&&x.startsWith(k))||(x.length>=3&&k.includes(x)); };
  for(const e of SEARCH_WORDS){ if(!e.w.split(' ').some(hit)) continue;
    if(e.go==='modeset'&&S.set.mode==='elder') continue; /* もうシルバーの人には出さない */
    if(e.n){ if(NODES[e.n]&&!isOff(e.n)&&readyOf(e.n)&&!ids.includes(e.n)) ids.push(e.n); } else rows.push(e); }
  return {ids,rows};
}
const swRow=e=>{ const in_=`<span class="em">${e.em}</span><span class="t"><b>${h(e.t)}</b><span>${h(e.d)}</span></span><span class="go">›</span>`;
  return e.url?`<a class="row" href="${h(e.url)}" target="_blank" rel="noopener">${in_}</a>`:`<button class="row" ${e.act?`data-act="${e.act}"`:`data-go="${e.go}"`}>${in_}</button>`; };
function searchRes(q){
  q=(q||'').trim(); let res='';
  if(q){
    const wh=wordHits(q), nm=n=>[n.name,...(n.alias||[])].some(a=>a.includes(q));
    /* 順番：①ふだんの言葉の対応 ②名前に入っている ③説明に入っている */
    const rank=n=>{ const i=wh.ids.indexOf(n.id); return i>=0?i:nm(n)?1000:2000; };
    const nodes=Object.values(NODES).filter(n=>!isOff(n.id)&&(wh.ids.includes(n.id)||nm(n)||(n.items||[]).some(x=>x[0].includes(q)))).sort((a,b)=>rank(a)-rank(b)).slice(0,30);
    /* 「近くを探す」の言葉（トイレ・コンビニなど）は、地図で開くボタンを出す */
    const kq=swNorm(q); const near=kq.length>=2?NEAR.filter(([,n])=>swNorm(n).includes(kq)||kq.includes(swNorm(n))).map(([em,n,g])=>({w:'',url:nearUrl(g),em,t:'近くの'+n,d:'地図で今いる場所の近くを探す'})):[];
    const quick=near.concat(wh.rows);
    const ppl=S.people.filter(p=>[p.name,p.kana,(p.log||[]).map(x=>x.text).join(' ')].join(' ').includes(q));
    const pls=S.places.filter(p=>plText(p).includes(q));
    const evs=S.events.filter(e=>(e.title+' '+(e.memo||'')).includes(q)).slice(0,20);
    const mms=allMemos().filter(m=>m.text.includes(q)).slice(0,20);
    const sec=(t,arr,f)=>arr.length?`<div class="sec"><h3>${t}（${arr.length}）</h3><div class="list">${arr.map(f).join('')}</div></div>`:'';
    res=(quick.length?`<div class="sec"><h3>すぐ使える</h3><div class="list">${quick.map(swRow).join('')}</div></div>`:'')+sec('機能',nodes,n=>`<button class="row" data-act="open" data-id="${h(n.id)}"><span class="em">${emojiOf(n.id)}</span><span class="t"><b>${h(n.name)}</b><span>${crumbOf(n.id)}</span></span>${badgeOf(n.id)}</button>`)
      +sec('人',ppl,p=>`<button class="row" data-go="person/${p.id}">${face(p,40)}<span class="t"><b>${h(p.name)}</b></span></button>`)
      +sec('場所',pls,placeRow)
      +sec('予定',evs,e=>`<button class="row" data-go="ev/${e.id}"><span class="t"><b>${h(e.title)}</b><span>${jpDate(e.date)}</span></span></button>`)
      +sec('メモ',mms,m=>`<button class="row" ${m.go?`data-go="${m.go}"`:'data-go="memo"'}><span class="t"><b>${h(m.text.slice(0,40))}</b><span>${h(m.src)} ${h(m.sub)}</span></span></button>`);
    if(/モード|デザイン|ユーザー|見た目|着せ|スタイル|配置/.test(q)) res=`<div class="sec"><h3>設定</h3><div class="list"><button class="row" data-go="modeset"><span class="em">🎨</span><span class="t"><b>モード設定（ユーザーモード・デザインモード）</b><span>設定・機能</span></span></button></div></div>`+res; /* 12/23 呼び名の変更 */
    if(typeof fbSearchHit==='function') res=fbSearchHit(q)+res;
    if(typeof tameshiHit==='function') res=tameshiHit(q)+res;
    if(!res) res='<div class="empty">見つかりませんでした。ほかの言葉でも探してみてください。</div>';
  }
  return res;
}
function vSearch(q){
  q=(q||'').trim(); const res=searchRes(q);
  return sub('探す（アプリ内検索）',`<form data-form="search">${searchBox('sq','例：歯医者、誕生日、ゴミの日',q,'機能・人・場所・予定・メモを、まとめて探します。入れて「さがす」を押すと、すぐ下に出ます。','name="q" autofocus')}</form>
  <div id="sex" ${q?'hidden':''}><div class="sec srnear"><h3 style="margin:0 0 2px">🔎 近くを探す</h3><p class="small muted" style="margin:0 0 4px">トイレ・コンビニなどを押すと、地図で今いる場所の近くが出ます。</p>${nearRow(false)}<button class="btn plain w" data-go="floor">🏬 ショッピング施設のフロア図</button></div></div><div id="sres">${res}</div>`);
}

/* ---------- 設定 ---------- */
function vSettings(){
  const s=S.set; const r=(name,val,cur,label)=>`<label><input type="radio" name="${name}" value="${val}" ${cur===val?'checked':''} data-act="setr">${label}</label>`;
  return sub('設定',`
  <button class="row guiderow" data-go="menumap"><span class="em">🗺️</span><span class="t"><b>メニューの全体図</b><span>どのボタンの中に、どの機能があるかを一覧で見られます</span></span><span class="go">›</span></button>
  <button class="row guiderow" data-go="guide"><span class="em">📖</span><span class="t"><b>使い方・機能の説明</b><span>ライフサポート万能アプリ「BOOTIN」の細かい機能の説明がぜんぶ見られます</span></span><span class="go">›</span></button>
  <div class="list">
    <button class="row" data-act="topset"><span class="em">⇄</span><span class="t"><b>ホーム（トップ）に出すもの</b><span>表のボタン・外のアプリ・メニューの9つのカテゴリー・よく電話する人などを、ここでまとめて決められます</span></span><span class="go">›</span></button>
    <button class="row" data-go="features"><span class="em">🔌</span><span class="t"><b>機能のオン・オフ</b><span>使わない機能を表示しないようにできます（いつでも戻せます）</span></span><span class="go">›</span></button>
  </div>
  <details class="setgrp" data-g="look" ${UI.setOpen&&UI.setOpen.has('look')?'open':''}><summary><span class="em">🎨</span><span class="t"><b>モード設定（ホームデザイン）</b><span>モード・デザイン・ボタンの色・好きな画像・着せかえ・文字の大きさ・明るさ</span></span></summary><div class="setin">
  <button class="row homeset" data-go="modeset"><span class="em">🏠</span><span class="t"><b>モード設定（ホームデザイン）</b><span>ユーザーモード（ノーマル・シルバー・ジュニア・ビジネス）とデザインモード（シアター・クール系）、色・写真はこちら</span></span><span class="go">›</span></button>
  <div class="sec"><h3>🖼️ ホームの好きな画像</h3><p class="small muted" style="margin:0 0 6px">BOOTINシアターでは時計と天気の右に、クール系のデザインでは小さいカレンダーの右に出ます（クールファッションは専用の写真の設定があります）。シルバーではお薬・ゴミ出しの横に出ます。</p>${s.topImg?`<img src="${s.topImg}" alt="" style="max-height:90px;border-radius:10px;display:block;margin-bottom:6px">`:''}<div class="btns" style="margin:0"><button class="btn plain" data-act="topimg">${s.topImg?'変える':'画像を選ぶ'}</button>${s.topImg?'<button class="btn plain" data-act="topimgcol">🎨 色を変える</button><button class="btn plain" data-act="topimgoff">外す</button>':''}</div><p class="small muted" style="margin:6px 0 0">写真を選ぶと、色（元の色・モノクロ・セピア・青・ピンク・緑）を選ぶ画面が出ます。</p><input type="file" id="topimg-f" accept="image/*" hidden></div>
  <div class="sec kisewrap ${s.style?'kiseoff':''}"><h3>🎨 着せかえ（BOOTINシアターのときだけ）</h3><p class="small" style="margin:0 0 4px">ここにある「カテゴリーの上のライン」「枠の色」「柄のある着せかえ」は、デザインモードが<b>「BOOTINシアター」のときだけ</b>使えます。${s.style?'<b style="color:#C62828">今はほかのデザインモードなので、使えません。使うときは、上の「デザインモード」で「BOOTINシアター」を選んでください。</b>':''}</p>
  ${s.style?'':`<h3 style="margin-top:12px">ホームのカテゴリーの上のライン</h3><div class="choose">${[['r','#E0452B','赤'],['bee','var(--bee)','枠と同じ色'],['ink','#1E1B14','黒'],['b','#3B82D6','青'],['g','#2E9B4F','緑'],['rb','linear-gradient(90deg,#E0452B,#F08A00,#D9B300,#2E9B4F,#2D6CDF,#B94FC8)','にじ'],['none','transparent','なし']].map(([k,c,t])=>r('gline',k,s.gline||'r',`<span class="sw" style="background:${c};width:22px;height:8px;border-radius:4px;display:inline-block;border:1px solid var(--line)"></span>${t}`)).join('')}</div>
  <h3 style="margin-top:12px">着せかえ（枠の色）</h3><p class="small muted" style="margin:0 0 6px">押すとすぐ変わります。気分で変えてください。</p><div class="choose kise">${[['bee','#F6C915','きいろ'],['aka','#D93A2B','あか'],['ao','#2D62C8','あお'],['kuro','#1E1B14','くろ'],['midori','#2E8B4F','みどり'],['orange','#F08A00','オレンジ'],['murasaki','#6B4FC8','むらさき'],['sakura','#F4A7B9','さくら'],['sora','#8CCBF0','そら'],['wakaba','#A8D672','わかば']].map(([k,c,t])=>r('kise',k,s.kise,`<span class="sw" style="background:${c}"></span>${t}`)).join('')}</div>
  <h3 style="margin-top:12px">柄のある着せかえ</h3><div class="choose kise">${[['kisetsu','🍁🌸','季節で自動'],['haru','🌸','春・さくら'],['natsu','🌊','夏・なみ'],['momiji','🍁','秋・もみじ'],['yuki','❄️','冬・ゆき'],['seigaiha','🌀','和・青海波（藍）'],['ichimatsu','◼️','和・市松（渋い緑）']].map(([k,e,t])=>r('kise',k,s.kise,`${e} ${t}`)).join('')}</div>
  <p class="small muted" style="margin:6px 0 0">「季節で自動」は、3〜5月は春、6〜8月は夏、9〜11月は秋、12〜2月は冬に自動で変わります。</p>`}
  </div>
  <div class="sec"><h3>文字の大きさ</h3><div class="choose">${r('font',1,s.font,'ふつう')}${r('font',2,s.font,'大きめ')}${r('font',3,s.font,'とても大きい')}</div></div>
  ${['black','fashion','sepia','wafu','gal'].includes(s.style)?'':`<div class="sec"><h3>画面の明るさ</h3><div class="choose">${r('theme','',s.theme==='light'?'':s.theme,'明るさ：明るい')}${r('theme','dark',s.theme,'暗い')}${r('theme','auto',s.theme,'スマホに合わせる（夜やダークモードで暗く）')}</div></div>`}
  </div></details>
  <details class="setgrp" data-g="cal" ${UI.setOpen&&UI.setOpen.has('cal')?'open':''}><summary><span class="em">📅</span><span class="t"><b>予定とカレンダー</b><span>予定の時刻のきざみ・よく使う時間帯・暦</span></span></summary><div class="setin">
  <div class="sec"><h3>予定の時刻</h3><div class="choose">${r('minStep',15,+s.minStep,'15分きざみ')}${r('minStep',10,+s.minStep,'10分きざみ')}${r('minStep',5,+s.minStep,'5分きざみ')}${r('minStep',1,+s.minStep,'1分きざみ')}</div>
    <div class="f"><span class="lb">よく使う時間帯（この外は「早朝・深夜」にまとめます）</span><span class="tsel"><select data-act="sethr" data-k="hFrom" aria-label="から">${[...Array(24).keys()].map(i=>`<option value="${i}" ${+s.hFrom===i?'selected':''}>${i}時</option>`).join('')}</select>から<select data-act="sethr" data-k="hTo" aria-label="まで">${[...Array(24).keys()].map(i=>`<option value="${i}" ${+s.hTo===i?'selected':''}>${i}時</option>`).join('')}</select>まで</span></div></div>
  <div class="sec"><h3>暦</h3><label class="ck"><input type="checkbox" data-act="setcn" ${s.cn?'checked':''}> 中国の祝日・行事も出す（春節・中秋節など）</label></div>
  ${typeof ntStatus==='function'?`<div class="list"><button class="row" data-act="ntopen"><span class="em">📲</span><span class="t"><b>アプリを閉じていても知らせる</b><span>${ntStatus()}（⭐🔔の予定・期限・冷蔵庫・掃除。Androidだけ）</span></span><span class="go">›</span></button></div>`:''}
  </div></details>
  <details class="setgrp" data-g="area" ${UI.setOpen&&UI.setOpen.has('area')?'open':''}><summary><span class="em">🗾</span><span class="t"><b>地域と天気</b><span>ふだんの地域・天気の場所・洗濯物のお知らせ</span></span></summary><div class="setin">
  <div class="sec"><h3>ふだんの地域</h3><p class="small muted" style="margin:0 0 6px">施設帳では、ふだんはこの地域の店が先に出ます。空のときは自宅の住所から決めます。</p>
  <div class="two"><select data-act="setarea" data-k="pref" aria-label="都道府県"><option value="">（自宅の住所から）</option>${PREFS.map(x=>`<option ${(s.area||{}).pref===x?'selected':''}>${x}</option>`).join('')}</select><input data-act="setarea" data-k="city" value="${h((s.area||{}).city||'')}" placeholder="市区町村（例：静岡市）" aria-label="市区町村"></div></div>
  <div class="list">    <button class="row" data-go="weather"><span class="em">🌤️</span><span class="t"><b>天気の場所</b><span>${h(s.wx.name)}</span></span><span class="go">›</span></button></div>
  <div class="sec"><div class="sh"><h3>洗濯物のお知らせ</h3>${detBtn('laundry')}</div><label class="ck"><input type="checkbox" data-act="setlaundry" ${s.laundry!==false?'checked':''}> ホームに洗濯物のお知らせを出す</label>${detOn('laundry')?`<div class="detbox">・雨が降りそうなとき（朝6時〜夜8時）：赤い「雨危険、洗濯物取り込んで！」。これから3時間の天気（15分ごとの雨の量と、1時間ごとの雨の確率50%以上）で判断します。<br>・日の入りの30分前から1時間半後まで：オレンジの「時間です、洗濯物取り込んで！」。日の入りの時刻は天気の場所に合わせて毎日自動で変わります。<br>アプリを開いたときに出ます。</div>`:''}</div>
  </div></details>
  <details class="setgrp" data-g="moshi" ${UI.setOpen&&UI.setOpen.has('moshi')?'open':''}><summary><span class="em">🚨</span><span class="t"><b>もしもの時</b><span>もしもの時の画面・おたすけボタンの準備・緊急時カード</span></span></summary><div class="setin">
  <div class="list">
    <button class="row" data-go="moshi"><span class="em">🚨</span><span class="t"><b>もしもの時の画面を開く</b><span>おたすけ・緊急時カード・防災・避難所・171</span></span><span class="go">›</span></button>
    <button class="row" data-go="otasukeset"><span class="em">🆘</span><span class="t"><b>おたすけボタンの準備</b><span>${s.home.addr?'自宅：'+h(s.home.addr):'自宅の住所と家族の電話を入れておきます'}</span></span><span class="go">›</span></button>
    <button class="row" data-go="me"><span class="em">🪪</span><span class="t"><b>緊急時カード</b><span>もしもの時に見せるカード（日本語・中国語・英語）</span></span><span class="go">›</span></button>
  </div>
  </div></details>
  <details class="setgrp" data-g="data" ${UI.setOpen&&UI.setOpen.has('data')?'open':''}><summary><span class="em">💾</span><span class="t"><b>データとアプリ</b><span>書き出し・読み込み・ホーム画面に置く方法</span></span></summary><div class="setin">
  <div class="list">
    <button class="row" data-go="data"><span class="em">💾</span><span class="t"><b>データ（書き出し・読み込み・見本）</b><span>スマホの中に保存しているデータの管理</span></span><span class="go">›</span></button>
    <button class="row" data-go="install"><span class="em">📲</span><span class="t"><b>ホーム画面に置く方法</b><span>アプリのように1回押しで開けます</span></span><span class="go">›</span></button>
  </div>
  </div></details>
  <p class="small muted">BOOTIN 体験版 ${VERSION}</p>
  <p class="small muted" style="text-align:center">この画面の版：${BUILD}</p>`,{crumb:'設定・機能'});
}
function vFeatures(){
  const sw=(id,cls)=>{const n=NODES[id];const lock=LOCKED.has(id);const on=(!S.set.off[id]||lock)&&!(FEM_ONLY.includes(id)&&isOff(id));
    return `<div class="tw ${cls} ${on?'lit':'off'}"><span class="nm">${on?'':'<span class="stop">停止中</span>'}${h(n.name)} ${badgeOf(id)}</span>${lock?'<span class="lock">🔒いつもオン</span>':''}<span class="sw"><input type="checkbox" data-act="feat" data-id="${h(id)}" ${on?'checked':''} ${lock?'disabled':''} aria-label="${h(n.name)}"><i></i></span></div>`;};
  return sub('機能のオン・オフ',`<p class="small muted" style="margin:0">赤・青・黄のどの枠も、1つずつオン・オフできます。オフにした枠は灰色になり、ホームや一覧に出なくなります（中のデータは消えません）。赤枠をオフにしても、中の青枠・黄枠をオンにすれば、「ホームに出すもの」でホームのボタンやマイボタンに置いて使えます。1日のカード・設定・おたすけ・お便りはいつもオンです。</p>
  <div class="btns"><button class="btn plain" data-act="featall">全部出す</button><button class="btn plain" data-act="featimpl">使える機能だけ出す</button></div>
  ${ROOTS.map(rid=>{const r=NODES[rid];return `<details class="tree ftree ${!S.set.off[rid]||LOCKED.has(rid)?'lit':'off'}" ${UI.openReds.has(rid)?'open':''} data-red="${h(rid)}"><summary><span>${RED_EMOJI[rid]}</span><span style="flex:1">${h(rid)}</span><span class="sw" data-act="none"><input type="checkbox" data-act="feat" data-id="${h(rid)}" ${!S.set.off[rid]||LOCKED.has(rid)?'checked':''} ${LOCKED.has(rid)?'disabled':''} aria-label="${h(rid)}"><i></i></span></summary>
    ${r.kids.map(b=>sw(b,'b')+NODES[b].kids.map(y=>sw(y,'y')).join('')).join('')}</details>`;}).join('')}`,{crumb:'設定・機能'});
}
function vGridPick(i){
  i=+i; const curId=S.set.grid[i];
  const btn=(id,cls)=>{const n=NODES[id];return `<div class="tw ${cls}"><span class="nm">${cls==='r'?RED_EMOJI[id]+' ':''}${h(n.name)} ${readyOf(id)?'':'<span class="badge wait">準備中</span>'}</span><button class="mini" data-act="gset" data-i="${i}" data-id="${h(id)}" ${curId===id?'disabled':''}>${curId===id?'置いてある':'ここに置く'}</button></div>`;};
  return sub(i>=9?'マイボタンに置くもの':`${i+1}番目のマスに置くもの`,`<p class="small muted" style="margin:0">大カテゴリー（赤枠）だけでなく、中の枠（青・黄）も直接置けます。</p>
  <div class="btns"><button class="btn plain" data-act="gset" data-i="${i}" data-id="">このマスを空にする</button></div>
  ${ROOTS.filter(r=>!isOff(r)).map(rid=>`<details class="tree"><summary>${RED_EMOJI[rid]} ${h(rid)}</summary>${btn(rid,'b').replace('tw b','tw')}${NODES[rid].kids.filter(b=>!isOff(b)).map(b=>btn(b,'b')+NODES[b].kids.filter(y=>!isOff(y)).map(y=>btn(y,'y')).join('')).join('')}</details>`).join('')}`);
}
function vOtasukeSet(){
  const hm=S.set.home;
  return sub('おたすけボタンの準備',`<form data-form="otasuke">
  <div class="f"><label for="o-addr">自宅の住所（「自宅へ道案内」に使います）</label><input id="o-addr" name="addr" value="${h(hm.addr)}"></div>
  ${S.set.me&&S.set.me.addr&&hm.addr&&famKey(S.set.me.addr)!==famKey(hm.addr)?`<p class="small" style="color:#c0392b;margin:0 0 4px">マイプロフィールの住所（${h(S.set.me.addr)}）と違います。</p><div class="btns"><button type="button" class="btn plain" data-act="addrsame">マイプロフィールの住所にそろえる</button></div>`:''}
  <div class="two"><div class="f"><label for="o-tn">電話する家族の名前</label><input id="o-tn" name="telName" value="${h(hm.telName)}" placeholder="例：妻、長男"></div><div class="f"><label for="o-tel">その電話番号</label><input id="o-tel" type="tel" name="tel" value="${h(hm.tel)}"></div></div>
  <p class="small muted">家族の名簿・連絡網に入れた電話と、人物帳で「家族」に入れた人の電話も、おたすけに並びます。</p>
  <div class="btns"><button class="btn" type="submit">登録する</button></div></form>`);
}
function vMe(){
  const m=S.set.me; const L=(ja,zh,en)=>`<dt>${ja}<br><span class="small">${zh} / ${en}</span></dt>`;
  /* 12/3 本人：もしもの時は人に見てもらう前提。お薬に登録した薬と、おたすけの連絡先もここに出す */
  const t0=today(), mdn=(S.meds||[]).filter(x=>x.name&&(!x.end||x.end>=t0)).map(x=>x.name+(x.dose?` ${x.dose}${x.unit||''}`:''));
  const hm=(S.set.home||{}), cts=[]; if(m.contact||m.contactTel) cts.push([m.contact,m.contactTel]); if(hm.tel&&hm.tel!==m.contactTel) cts.push([hm.telName,hm.tel]);
  for(const x of famAll()) if(x.rec&&x.rec.mecard&&(x.tel||x.tel2)&&!cts.some(c=>c[1]===(x.tel||x.tel2))) cts.push([x.name,x.tel||x.tel2]);
  const ill=(S.b_chiryo||[]).filter(x=>x.oncard&&x.name).map(x=>x.name);
  const has=m.name||m.tel||m.contact||m.doc||mdn.length||cts.length||ill.length;
  return sub('緊急時カード',`
  ${has?`<div class="mecard"><h3>私のこと　关于我　About me</h3><dl class="kv" style="grid-template-columns:8.5em 1fr">
    ${m.name?L('名前','姓名','Name')+`<dd><b style="font-size:1.2rem">${h(m.name)}</b>${m.kana?`<br><span class="small">${h(m.kana)}</span>`:''}</dd>`:''}
    ${m.bday?L('生年月日','出生日期','Birth')+`<dd>${/^\d{4}-\d\d-\d\d$/.test(m.bday)?`${h(m.bday.replace(/-/g,'/'))}<br><span class="small">${bdayText(m.bday)}</span>`:h(m.bday)}</dd>`:''}
    ${m.blood?L('血液型','血型','Blood')+`<dd>${h(m.blood)}</dd>`:''}
    ${m.addr?L('住所','住址','Address')+`<dd>${h(m.addr)}</dd>`:''}
    ${m.sick||ill.length?L('持病','慢性病','Conditions')+`<dd>${[m.sick,...ill].filter(Boolean).map(h).join('<br>')}</dd>`:''}
    ${m.med||mdn.length?L('飲んでいる薬','正在服用的药','Medicine')+`<dd>${mdn.map(h).join('<br>')}${m.med?(mdn.length?'<br>':'')+h(m.med):''}</dd>`:''}
    ${m.allergy?L('アレルギー','过敏','Allergy')+`<dd>${h(m.allergy)}</dd>`:''}
    ${m.doc||m.docTel?L('かかりつけ医','常去的医院','Doctor')+`<dd>${h(m.doc||'')}${m.docTel?`<br><a href="${telHref(m.docTel)}">${h(m.docTel)}</a>`:''}</dd>`:''}
    ${cts.length?L('緊急連絡先','紧急联系人','Emergency')+`<dd>${cts.map(([n,t])=>`${h(n||'')}${t?`<br><a href="${telHref(t)}">${h(t)}</a>`:''}`).join('<hr style="border:0;border-top:1px dashed #ccc;margin:6px 0">')}</dd>`:''}
    ${m.note?L('ひとこと','备注','Note')+`<dd>${h(m.note)}</dd>`:''}</dl></div>`:sayBoo('もしもの時に、まわりの人に見せるカードだよ。下に書いておくと、おたすけボタンからすぐ出せるよ。')}
  ${has&&!UI.meEdit?`<div class="btns"><button class="btn" data-act="meedit" data-c="1">✏️ 直す</button></div>`:`<form class="sec cardedit" data-form="me"><h3 style="margin-top:18px">${has?'✏️ 書き直す':'カードに書くこと'}</h3>
  ${[['name','名前'],['kana','ふりがな・ローマ字'],['bday','生年月日'],['blood','血液型'],['addr','住所'],['med','飲んでいる薬（お薬に登録していない物だけ）'],['allergy','アレルギー'],['doc','かかりつけの病院'],['docTel','かかりつけの病院の電話'],['contact','緊急連絡先（名前・続き柄）'],['contactTel','緊急連絡先の電話'],['note','ひとこと（例：耳が遠いです）']].map(([k,t])=>`<div class="f"><label for="me-${k}">${t}</label><input id="me-${k}" name="${k}" value="${h(m[k]||'')}"></div>`).join('')}
  <div class="btns"><button type="button" class="btn plain" data-go="chou/rireki">🏥 持病（治療中の病気）を足す・直す</button></div>
  <p class="small muted">持病は「病気と予防接種の控え」で「緊急時カードに出す」に印を付けた物が出ます。</p>
  <p class="small muted">「お薬」に登録した薬と、「おたすけボタンの準備」の家族の電話は、書かなくても自動でカードに出ます。名前・生年月日・血液型・住所はマイプロフィールと同じです。</p>
  <p class="small muted">暗証番号・カード番号・マイナンバーは書かないでください。</p>
  <div class="btns"><button class="btn" type="submit">${has?'このカードを保存する':'登録する'}</button>${has?'<button class="btn plain" type="button" data-act="meedit" data-c="">やめる</button>':''}</div></form>`}`,{crumb:'私と家族 › もしもの時'});
}
function vData(){
  let size=0; try{size=(localStorage.getItem(KEY)||'').length;}catch(e){}
  const hasSample=S.people.some(p=>p.sample)||S.places.some(p=>p.sample);
  return sub('データ',`<div class="sec"><h3>保存しているデータ</h3><dl class="kv"><dt>人物帳</dt><dd>${S.people.length}人</dd><dt>施設帳</dt><dd>${S.places.length}か所</dd><dt>予定</dt><dd>${S.events.length}件</dd><dt>メモ</dt><dd>${S.memos.length}件</dd><dt>使っている量</dt><dd>約${Math.ceil(size*2/1024)}KB</dd><dt>保存先</dt><dd>2か所（${lsFull?'⚠️ 1か所目がいっぱい・2か所目に保存中':'どちらも保存中'}）</dd></dl>
  <p class="small muted" style="margin:6px 0 0">データはこのスマホの中にだけ保存しています。機種変更・故障・なくしたときに備えて、週に1回はバックアップしてください。</p></div>
  ${bkSec()}${bkSnapSec()}
  <div class="sec"><h3>読み込み（元に戻す）</h3><p class="small muted" style="margin:0">バックアップのファイルを選ぶと、今のデータと入れかわります（写真帳の写真も戻ります）。</p><div class="f"><input type="file" id="imp-file" accept=".json,application/json,text/plain" aria-label="読み込むファイル"></div>
    <div class="f"><label for="imp-text">または、コピーした文字をここに貼る</label><textarea id="imp-text"></textarea></div><div class="btns"><button class="btn plain" data-act="importtext">貼った文字から読み込む</button><button class="btn plain" data-act="exportcopy">📋 データを文字でコピー（写真なし）</button></div></div>
  <div class="sec"><h3>見本</h3><div class="btns">${hasSample?'<button class="btn plain" data-act="unsample">見本のデータを削除</button>':'<button class="btn plain" data-act="sample">見本の人・お店・予定を入れる</button>'}</div></div>
  <div class="sec"><h3>すべて削除</h3><button class="btn danger" data-act="wipe">${UI.confirm==='wipe'?'本当にすべて削除する（元に戻せません）':'すべてのデータを削除'}</button></div>`,{crumb:'設定・機能 › マイルームの設定'});
}
function vInstall(){
  return sub('ホーム画面に置く方法',`${sayBoo('BOOTINはお店（アプリストア）を通さないアプリだよ。下のやり方で、スマホのホーム画面に置けるよ。')}
  <div class="sec"><h3>iPhone（Safari）</h3><ol><li>SafariでBOOTINのページを開く</li><li>下の「共有」ボタン（□に↑）を押す</li><li>「ホーム画面に追加」を押す</li><li>右上の「追加」を押す</li></ol></div>
  <div class="sec"><h3>Android（Chrome）</h3><ol><li>ChromeでBOOTINのページを開く</li><li>右上の「︙」を押す</li><li>「ホーム画面に追加」または「アプリをインストール」を押す</li></ol></div>
  <p class="small muted">ホーム画面のぶーちんのアイコンから開くと、アプリと同じように全画面で使えます。データは開いたスマホの中に保存されます。</p>`);
}
/* 設定のページの見出し：開いた見出しを覚えておく（押して設定を変えても閉じない） */
document.addEventListener('toggle',e=>{ const d=e.target; if(!d.matches||!d.matches('details.setgrp')) return; UI.setOpen=UI.setOpen||new Set(); d.open?UI.setOpen.add(d.dataset.g):UI.setOpen.delete(d.dataset.g); },true);
/* 12/3：予定の色「家庭」→「家族」（人物帳の分け方にそろえる） */
setTimeout(()=>{ try{ const c=(S.set.evcats||[]).find(x=>x.id==='home'&&x.name==='家庭'); if(c){ c.name='家族'; save(); render(); } }catch(e){} },0);

/* 12/4 本人：「つぎへ」はどのページも同じ形に統一。流れから行きたそうな先（使える物だけ）＋大カテゴリー9つ */
function nextNav(flow,here){
  const f=(flow||[]).filter(([,id])=>NODES[id]&&!isOff(id)&&readyOf(id)&&id!==here);
  const reds=ROOTS.slice(0,9).filter(r=>!isOff(r));
  /* 12/4 本人：ビジネスのページでは、ビジネスの中の項目を9つのカテゴリーより先に出す */
  const biz=here&&String(here).startsWith('ビジネス')&&NODES['ビジネス']?NODES['ビジネス'].kids.filter(k=>!isOff(k)&&readyOf(k)&&k!==here&&!String(here).startsWith(k+'/')):[];
  return `<div class="sec nextnav"><h3>つぎへ</h3>${f.length?`<div class="btns" style="margin:0 0 8px">${f.map(([t,id])=>`<button class="btn plain" data-act="open" data-id="${h(id)}">${t}</button>`).join('')}</div>`:''}${biz.length?`<p class="small muted" style="margin:0 0 4px">💼 ビジネスの中</p><div class="dayred bizred" style="margin-bottom:10px">${biz.map(k=>`<button class="rb" data-act="open" data-id="${h(k)}"><span class="em">${emojiOf(k)}</span>${h(NODES[k].name)}</button>`).join('')}</div><p class="small muted" style="margin:0 0 4px">大カテゴリー</p>`:''}<div class="dayred">${reds.map(r=>`<button class="rb" data-act="open" data-id="${h(r)}"><span class="em">${RED_EMOJI[r]||''}</span>${h(NODES[r].name)}</button>`).join('')}</div></div>`;
}

/* ===== 12/5 本人：ノーマルのホームは「自分で選んだボタン」だけ。9つのカテゴリーは右上の「≡ メニュー」へ。
   ボタンの字は 日本語／英語／マーク から選ぶ（S.set.btnLab）。表に出すものは S.set.topShow ===== */
const TOPB={
  menu:{ja:'メニュー',en:'MENU',ic:'≡',act:'menu'},
  day:{ja:'1日カード',en:'DAY',ic:'🗓️',go:()=>'day/'+today()},
  cal:{ja:'カレンダー',en:'CALENDAR',ic:'📅',go:()=>'cal/'+today().slice(0,7)},
  wx:{ja:'天気',en:'WEATHER',ic:'⛅',go:()=>'weather'},
  navi:{ja:'ナビ',en:'NAVI',ic:'🧭',go:()=>'navi'},
  set:{ja:'設定・機能',en:'SETTINGS',ic:'⚙️',go:()=>'node/設定・機能'},
  search:{ja:'アプリ内|検索',en:'SEARCH',ic:'🔍',go:()=>'search/'},
  mail:{ja:'ぶーちん|より',en:"BOOTIN'S MAIL",ic:'✉️',go:()=>'otayori'},
  cam:{ja:'カメラ',en:'CAMERA',ic:'📷',cam:true},
  memo:{ja:'メモ',en:'MEMO',ic:'✏️',go:()=>'memo'},
  todo:{ja:'やること',en:'TO DO',ic:'✅',go:()=>'todo'},
  school:{ja:'時間割・|テスト',en:'SCHOOL',ic:'🏫',go:()=>'school'},
  brain:{ja:'脳トレ',en:'BRAIN',ic:'🧠',go:()=>'brain'},
  dict:{ja:'辞書',en:'DICTIONARY',ic:'📖',go:()=>'dict'},
  famcall:{ja:'家族に|連絡',en:'CALL HOME',ic:'📞',go:()=>'famcall'},
  news:{ja:'ニュース',en:'NEWS',ic:'📰',go:()=>'news'},
  gohome:{ja:'家に|帰る',en:'GO HOME',ic:'🏠',act:'gohome'},
  dests:{ja:'登録地へ|の案内',en:'MY PLACES',ic:'📍',go:()=>'dests'},
  park:{ja:'現在地|メモリー',en:'HERE MEMO',ic:'📍',act:'park'},
  people:{ja:'人物帳',en:'PEOPLE',ic:'📇',go:()=>'people'},
  circle:{ja:'交流の輪',en:'CIRCLES',ic:'⭕',node:'交友・アドレス/交流の輪'},
  places:{ja:'施設帳',en:'PLACES',ic:'🏢',go:()=>'places'},
  shops:{ja:'施設帳（お店）',en:'SHOPS',ic:'🏪',go:()=>'shops'},
  calc:{ja:'計算機',en:'CALC',ic:'🧮',go:()=>'tools/calc'},
  qr:{ja:'QRコード|読み取り',en:'QR',ic:'🔳',go:()=>'tools/qr'},
  mushi:{ja:'虫めがね',en:'LOUPE',ic:'🔍',go:()=>'tools/mushi'},
  light:{ja:'ライト',en:'LIGHT',ic:'🔦',go:()=>'tools/light'},
  yomu:{ja:'読み上げ',en:'LISTEN',ic:'🔊',go:()=>'tools/yomu'},
  train:{ja:'路線|検索',en:'TRAIN',ic:'🚃',url:'https://transit.yahoo.co.jp/'},
  trans:{ja:'翻訳',en:'TRANSLATE',ic:'🌐',node:'NEWS・知識/翻訳'},
  game:{ja:'ゲーム',en:'GAME',ic:'🎮',node:'おたのしみ/ゲーム'}
};
/* 12/5 本人：はじめに表に置いておく機能（優先順。ボタンが少ないモードは後ろから削る）。選び直すまでの仮置き */
const TOPF0=['park','news','people','circle','places','shops','calc','train','trans','game'];
/* 12/25夜 本人OK：新しく登録した人（S.set.newTop）だけ、9マスの初期を毎日使う物に。前からの人の9マスは変えない（見た目は変えない） */
const TOPF_NEW=['gohome','famcall','people','places','cam','calc','light','yomu','news'];
const TOPF_STU=['todo','school','dict','famcall','brain','news','people','calc','trans'];
/* 12/5 本人：メニュー・検索・設定・1日カード・カレンダー・ナビ・お便りは上下のバーへ。表の数（通常9・クール6）はバーの外のボタンだけ */
const BAR_KEYS=['menu','day','cal','wx','navi','set','search','mail'];
const TOPB0_STU=['menu','day','cal','wx','todo','school','dict','famcall'];
/* 表に出すものはモードごとに覚える（通常＝topShow、学生＝topShowStu）。12/5 本人：高齢者をのぞく全モード */
const tsKey=()=>S.set.mode==='student'?'topShowStu':'topShow';
const TOPB0=['menu','day','cal','wx','navi','set','search','mail'];
const EN_NAME={"自分のこと":"PRIVATE","家族のこと":"FAMILY","大切な控え":"IMPORTANT","家族の名簿":"FAMILY","カード・書類と期限":"DOCUMENTS","緊急時カード":"EMERGENCY","乗り物と交通":"TRANSIT","家電・家具":"APPLIANCES","勉強帳・単語帳":"STUDY","歯・目・耳の点検":"CHECKUP","家計簿":"BUDGET","私と家族": "FAMILY", "プライベート": "PRIVATE", "マイプロフィール": "PROFILE", "ふるさと・ゆかりの地": "HOMETOWN", "大切な書類と期限": "DOCUMENTS", "パスワード金庫": "VAULT", "もしもの時": "EMERGENCY", "家族のプロフィール": "FAMILY", "家族の予定・連絡": "FAMILY PLAN", "サイズ帳（本人と家族ごと）": "SIZES", "子ども": "KIDS", "介護": "CARE", "ペット": "PETS", "美容・おしゃれ": "BEAUTY", "健康": "HEALTH", "健康管理": "HEALTH", "からだと心": "BODY & MIND", "女性の健康": "WOMEN'S HEALTH", "定期点検": "CHECKUP", "心の記録": "MOOD", "挑戦表": "CHALLENGE", "自身の通所介護施設": "DAY CARE", "通所の毎日": "DAY CARE", "助成と手続き": "SUPPORT", "運動管理": "EXERCISE", "ストレッチ動画": "STRETCH", "トレーニングメニュー": "TRAINING", "自転車の走行記録": "CYCLING", "体育館・スポーツ施設": "GYM", "生活管理": "LIFE", "カレンダー": "CALENDAR", "暦と色": "KOYOMI", "重ねて表示": "OVERLAY", "日常管理": "DAILY", "料理": "COOKING", "マイレシピ": "RECIPES", "掃除・洗濯": "CHORES", "ゴミ出し": "GARBAGE", "地域コミュニティ": "COMMUNITY", "お買い物メモ": "SHOPPING", "家の在庫（ストック）": "STOCK", "家計管理": "BUDGET", "おトク帳": "DEALS", "ローン状況": "LOANS", "天気・防災": "WEATHER", "天気": "WEATHER", "防災情報": "DISASTER", "住まい管理": "HOME", "住まいと物": "HOME", "家電": "APPLIANCES", "引っ越し・リフォーム": "MOVING", "交通（定期券・ICカード）": "TRANSIT", "車両管理": "CAR", "運転免許証": "LICENSE", "探し物": "LOST ITEMS", "仏事": "MEMORIAL", "防犯": "SECURITY", "交友・アドレス": "FRIENDS", "人物帳": "PEOPLE", "交流の輪": "CIRCLES", "輪のページ": "CIRCLES", "連絡（トーク・メール）": "MESSAGES", "集まりとお祝い": "PARTIES", "飲み会・会食の一覧": "DINNERS", "幹事帳": "ORGANIZER", "幹事帳（進行と係）": "ORGANIZER", "店・利用施設": "PLACES", "お店をネットでさがす": "FIND SHOPS", "施設帳": "PLACES", "よく行く店": "FAVORITES", "すべての場所の元": "PLACES", "お店の帳": "SHOPS", "施設帳（お店）": "SHOPS", "食の記録・利用の記録": "FOOD LOG", "近くを探す": "NEARBY", "おたのしみ": "FUN", "ゲーム": "GAMES", "簡単ゲーム": "GAMES", "アプリ外ゲーム": "GAMES", "ゲームコーナー": "GAMES", "頭と対局": "BRAIN", "TV": "TV", "番組": "TV", "試合": "SPORTS", "旅行": "TRAVEL", "旅行計画": "TRAVEL", "日記・ブログ": "DIARY", "日記": "DIARY", "ぶーちん劇場": "THEATER", "劇場": "THEATER", "趣味": "HOBBIES", "私の利用サイト": "MY SITES", "趣味の記録": "HOBBIES", "園芸": "GARDEN", "習い事・巡り": "LESSONS", "推しの帳": "OSHI", "スポーツ": "SPORTS", "NEWS・知識": "NEWS", "NEWS": "NEWS", "天気の詳細": "WEATHER", "辞書": "DICTIONARY", "翻訳": "TRANSLATE", "教養・知識": "KNOWLEDGE", "すぐ使える知識": "TIPS", "便利豆知識": "TIPS", "学び": "LEARN", "ビジネス": "BUSINESS", "仕事のカレンダー": "WORK CAL", "プロジェクト帳": "PROJECTS", "ビジネス人物帳": "CONTACTS", "商談と取引先": "DEALS", "商談・面談": "MEETINGS", "贈答": "GIFTS", "会議レコーダー": "RECORDER", "会議": "MEETINGS", "出張計画": "BUSINESS TRIP", "書類とメール": "DOCS & MAIL", "仕事の道具": "WORK TOOLS", "やること": "TO DO", "記録と雛形": "TEMPLATES", "飲み会・会食": "DINNERS", "報告と記録": "REPORTS", "設定・機能": "SETTINGS", "マイルームの設定": "MY ROOM", "ホーム画面の設定": "HOME SET", "お知らせ": "NOTICES", "共有": "SHARE", "写真管理": "PHOTOS", "写真": "PHOTOS", "その他の機能": "MORE", "さらっとメモ（メモの一元管理）": "MEMO", "便利道具": "TOOLS", "聞く・探す": "ASK"};
function enName(id){ const n=NODES[id]; return n&&EN_NAME[n.name]||shortName(id); }
/* 12/5 本人：クール系（ブラック・レディース・ホワイト・クールファッション）は表のボタンを6つまで（少なめで、すっきり大きく） */
const TOPB_MAX=9, TOPB_COOLMAX=6;
const isCoolTop=()=>typeof coolStyle==='function'&&coolStyle()||(typeof fxOn==='function'&&fxOn());
/* 12/5 本人：表のボタンは全部の機能から選べる。'n:'＋機能の名前（NODES の id）で覚える */
function tbDef(k){ if(TOPB[k]) return TOPB[k]; if(typeof k==='string'&&k.startsWith('n:')){ const id=k.slice(2); if(NODES[id]&&!isOff(id)) return {ja:shortName(id),en:enName(id),ic:emojiOf(id),node:id}; } return null; }
function topShow(){ const o=S.set[tsKey()]||{}; const cool=isCoolTop(); const stu=S.set.mode==='student';
  const max=cool?TOPB_COOLMAX:TOPB_MAX;
  let btns=Array.isArray(o.btns)?o.btns.filter(k=>tbDef(k)&&!BAR_KEYS.includes(k)):(stu?TOPF_STU:S.set.newTop?TOPF_NEW:TOPF0).slice();
  btns=btns.slice(0,max);
  return {clock:o.clock!==false,wx:o.wx!==false,mini:o.mini!==false,cam:!!o.cam,gomi:o.gomi!==false,med:o.med!==false,laundry:S.set.laundry!==false,cool,max,btns}; }
/* 自動で表に出すお知らせ：新着のお便り（表に「ぶーちんより」ボタンがないとき） */
/* 12/25 本人「要望の機能を付けたら管理人から知らせる。意見を言えばやってもらえると思ってもらう」→ req:1 のお便りは、どのモードでもホームに1回だけ帯で出す（読めば消える） */
function otaBar(tsh){ if((S.set.mode==='normal'||S.set.mode==='student')&&!(OTAYORI[0]&&OTAYORI[0].req)) return ''; if(S.set.otaSeen===otaKey()||!OTAYORI.length) return '';
  return `<button class="laundry otabar" data-go="otayori/${OTAYORI[0].n?'news':'up'}"><span class="em">${OTAYORI[0].req?'🙌':'✉️'}</span><span class="t"><b>${OTAYORI[0].req?'ご要望にお応えしました':'新着のお便りがあります'}</b><span>${h(OTAYORI[0].t)}</span></span><span class="go">›</span></button>`; }
function mailBtn(){ const nw=S.set.otaSeen!==otaKey(); return `<button class="ib hb mailb" data-go="otayori" aria-label="${typeof coolStyle==='function'&&coolStyle()?'管理者より':'ぶーちんより'}${nw?'（新着あり）':''}"><span class="mi">✉️</span><span class="ml">お便り</span>${nw?'<i class="tnew">新着</i>':''}</button>`; }
function menuBtn(){ return `<button class="ib hb menub" data-act="menu" aria-label="メニュー（9つのカテゴリー）"><span class="mi">≡</span><span class="ml">メニュー</span></button>`; }
/* 12/6 本人：BOOTINシアターのボタンの色は、9つのカテゴリーごとに淡い色を1つ決め、そのカテゴリーの中の機能は同じ色にする（自動。ボタンごとに選ぶ仕組みはやめた） */
const RED_COL={'私と家族':'#E27FA6','健康':'#5DAE72','生活管理':'#EE9A45','交友・アドレス':'#5A8FDB','店・利用施設':'#B08A63','おたのしみ':'#E6C23A','NEWS・知識':'#3FA7A8','ビジネス':'#7A86A8','設定・機能':'#9A7BD6'};
/* 入口を持たない表のボタンが、どのカテゴリーの仲間か */
const TB_RED={day:'生活管理',cal:'生活管理',wx:'生活管理',navi:'店・利用施設',park:'店・利用施設',places:'店・利用施設',shops:'店・利用施設',set:'設定・機能',search:'設定・機能',cam:'設定・機能',memo:'設定・機能',calc:'設定・機能',train:'設定・機能',mail:'おたのしみ',brain:'おたのしみ',game:'おたのしみ',todo:'ビジネス',school:'私と家族',famcall:'私と家族',dict:'NEWS・知識',news:'NEWS・知識',trans:'NEWS・知識',people:'交友・アドレス',circle:'交友・アドレス'};
function tbRed(k){ if(TB_RED[k]) return TB_RED[k]; const d=tbDef(k); return d&&d.node?redOf(d.node):''; }
/* 12/6 本人：「ボタンの色を全部そろえる」も選べる（淡い色から1色）。S.set.tbUni＝''ならカテゴリーごと */
const TBUNI=[['aka','#E06A5A','赤'],['ora','#EE9A45','オレンジ'],['kii','#E6C23A','黄'],['mid','#5DAE72','緑'],['ao','#5A8FDB','青'],['mura','#9A7BD6','紫'],['pink','#E27FA6','ピンク'],['cha','#B08A63','茶'],['none','','白（色なし）']];
function tbUniHtml(){ const u=S.set.tbUni||''; const th=!(typeof isCoolTop==='function'&&isCoolTop()); if(!th) return `<p style="margin:0">今のデザインモード（クール系）では、ボタンはデザインに合った色になるので、色を選ぶ必要はありません。色を付けたいときは、モード設定でデザインモードを「BOOTINシアター」にしてください。</p>`; /* 12/6 本人：先に「統一したい方はチェック」、その下で色を選ぶ。クール系でも選べる */
  return `<div class="tbuni"><p style="margin:0 0 6px">${th?'ふだんは、9つのカテゴリーごとに色が決まっていて、そのカテゴリーの中の機能も同じ色になります。<br><b>ボタンの色を統一したい方は、下にチェックしてください。</b>':'今のデザインでは、ふだんボタンはデザインに合った色です。<br><b>ボタンに色を付けたい方は、下にチェックしてください。</b>（全部のボタンが選んだ色になります）'}</p>
  <label class="ck"><input type="checkbox" data-act="tbunick" ${u?'checked':''}> ボタンの色を全部同じ色にそろえる</label>
  ${u?`<p class="small" style="margin:6px 0 4px">そろえる色を選んでください。</p><div class="chips cwrap">${TBUNI.map(([k,c,n])=>`<button class="chip" aria-pressed="${u===k}" data-act="tbuni" data-c="${k}"><i class="tbsw" style="background:color-mix(in srgb,${c} 30%,#fff);border-color:${c}"></i>${n}</button>`).join('')}</div>`:''}</div>`; }
function tbColor(k){ const u=S.set.tbUni&&TBUNI.find(x=>x[0]===S.set.tbUni); if(u) return u[1]; return RED_COL[tbRed(k)]||''; }
function tbStyle(tsh,k,i){ if(!tsh.th) return ''; const c=tbColor(k); /* 12/6 本人：クール系でも「全部同じ色」を選べば色が付く */ return c?` style="--tbc:${c}"`:''; }
function topBtnsN(tsh){
  const lab=S.set.btnLab||'ja';
  const b=tsh.btns.map(k=>{ const d=tbDef(k); const inner=lab==='ic'?`<span class="tic">${d.ic}</span>`:`<span class="ttx">${h(d[lab]||d.ja).replace('|','<br>')}</span>`;
    const isNew=k==='mail'&&S.set.otaSeen!==otaKey()?'<i class="tnew">新着</i>':'';
    if(d.cam) return `<label class="tb" aria-label="${d.ja}"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden>${inner}</label>`;
    const al=h(d.ja.replace('|',''));
    if(d.url) return `<a class="tb" href="${h(d.url)}" target="_blank" rel="noopener" aria-label="${al}">${inner}</a>`;
    if(d.node) return NODES[d.node]&&!isOff(d.node)?`<button class="tb" data-act="open" data-id="${h(d.node)}" aria-label="${al}">${inner}</button>`:'';
    return `<button class="tb" ${d.act?`data-act="${d.act}"`:`data-go="${h(d.go())}"`} aria-label="${al}">${inner}${isNew}</button>`; }).map((x,i)=>x.replace('class="tb"','class="tb"'+tbStyle(tsh,tsh.btns[i],i))).join('');
  const g=S.set.grid||[]; const my=[]; for(let i=9;i<18;i++) if(g[i]&&NODES[g[i]]&&!isOff(g[i])) my.push(g[i]);
  const mb1=id=>{ const ja=shortName(id); const inner=lab==='ic'?`<span class="tic">${emojiOf(id)}</span>`:`<span class="ttx">${h(lab==='en'?enName(id):ja)}</span>`;
    return `<button class="tb" data-act="open" data-id="${h(id)}" aria-label="${h(ja)}">${inner}</button>`; };
  const mb=my.map(mb1).join('');
  return `${tsh.wx&&!tsh.th?`<div class="twx ${S.set.style==='gal'&&fxOn()?'twxg':''}">${wxMini()}</div>`:''}<div class="tbtns pick lab-${lab} ${tsh.cool?'cool':''} ${tsh.th?'tcol':''}">${b}${my.slice(0,Math.max(0,tsh.max-tsh.btns.length)).map((id,j)=>mb1(id).replace('class="tb"','class="tb"'+tbStyle(tsh,'n:'+id,tsh.btns.length+j))).join('')}</div>${otaBar(tsh)}`;
}

/* ===== 12/5 本人：外のアプリ（LINE・WeChat・Facebook・Instagram など）を表の下に小さく一列。
   押すとそのアプリが開くだけ（中身はBOOTINに映せない）。S.set.extApps＝選んだキー、S.set.extMine＝自分で足したもの ===== */
const EXTAPPS={
  line:{n:'LINE',ic:'💬',u:'https://line.me/R/'},
  wechat:{n:'WeChat',s:'ウィー チャット',ic:'🟩',u:'weixin://'},
  fb:{n:'Facebook',s:'FB',ic:'📘',u:'https://www.facebook.com/'},
  insta:{n:'Instagram',s:'インスタ',ic:'📸',u:'https://www.instagram.com/'},
  x:{n:'X',ic:'✖️',u:'https://x.com/'},
  yt:{n:'YouTube',s:'YouTube',ic:'▶️',u:'https://www.youtube.com/'},
  tiktok:{n:'TikTok',ic:'🎵',u:'https://www.tiktok.com/'},
  gmail:{n:'Gmail',ic:'✉️',u:'https://mail.google.com/'},
  gmap:{n:'Googleマップ',s:'マップ',ic:'🗺️',u:'https://www.google.com/maps'},
  gphoto:{n:'Googleフォト',s:'フォト',ic:'🖼️',u:'https://photos.google.com/'},
  tel:{n:'電話',ic:'📞',u:'tel:'}
};
/* 12/25 本人：外のアプリは「📦 アプリBOX」（sites.js、S.sites）にまとめた。ホームの一列＝★を付けた5つ＋「さらに見る」 */
const extList=()=>{ boxMigrate(); return (S.sites||[]).filter(x=>x.home).slice(0,SITE_HOME).map((x,i)=>({k:'s'+i,n:x.name,s:x.short||(Object.values(EXTAPPS).find(a=>a.u===x.url)||{}).s,ic:siteIcon(x),u:x.url})); };
function extRow(bk,cls){ const L=extList();
  const last=bk?bkDays(S.set.lastBackup):0, due=bk&&(bkDue()||last===null||last>=7);
  return `<div class="extrow ${cls||''} ${bk?'wbk':''}" aria-label="外のアプリ（アプリBOX）">${bk?`<button class="extb extbk ${due?'due':''}" data-act="bkgo" aria-label="バックアップする（${last===null?'まだしていません':last===0?'今日 済み':last+'日前'}）"><span class="exi">💾</span><span class="exn">バックアップ</span></button>`:''}${L.map(a=>`<a class="extb" href="${h(a.u)}" ${/^https?:/.test(a.u)?'target="_blank" rel="noopener"':''} aria-label="${h(a.n)}"><span class="exi">${a.ic}</span><span class="exn">${h(a.s||a.n)}</span></a>`).join('')}<button class="extb extadd" data-go="sites" aria-label="アプリBOXを開く（さらに見る・足す）"><span class="exi">📦</span><span class="exn">${L.length?'さらに<wbr>見る':'足す'}</span></button></div>`; }

/* 12/5 本人：MENUを押したら、基本メニューの9つを今までのホームと同じ大きなボタンで1画面に出す */
function vMenuPage(){
  const th=!(typeof isCoolTop==='function'&&isCoolTop());
  const cells=S.set.grid.slice(0,9).filter(id=>NODES[id]&&!isOff(id)).map(id=>`<button class="cell"${th&&tbColor('n:'+id)?` style="--tbc:${tbColor('n:'+id)}"`:''} data-act="open" data-id="${h(id)}"><span class="em">${emojiOf(id)}</span><span class="nm">${h(shortName(id))}</span></button>`).join('');
  return sub('メニュー',`<div class="grid compact sq menupage">${cells}</div>
  <div class="menuex"><button class="btn plain" data-go="search/">🔍 探す</button><button class="btn plain" data-go="people">📇 人物帳</button><button class="btn plain" data-go="places">🏢 施設帳</button><button class="btn plain" data-go="guide">📖 使い方</button></div>
  <button class="btn plain menuedit" data-act="topset">⇄ ホーム（トップ）に出すもの（ボタンの色・ボタン選び）</button>`);
}


/* 12/5 本人：バックアップはお知らせの帯でなく、機能ボタンくらいの大きさで常に置く（押せばすぐ保存）。小さいカレンダーは上へ（表のボタンのすぐ下） */
function bkTile(){ const last=bkDays(S.set.lastBackup); const due=bkDue()||last===null||last>=7;
  return `<button class="tb bktile ${due?'due':''}" data-act="bkgo" aria-label="バックアップする"><span class="bkt1">💾 バックアップ</span><span class="bkt2">${last===null?'まだしていません':last===0?'今日 済み':last+'日前'}</span></button>`; }
/* 12/9 本人（ホームのボタン配置の微修正）：
   クールレディース＝カレンダーの右は正方形の写真だけ、その下に 管理者より・バックアップ・スタイル を横並び
   クールブラック＝写真は時計の枠の左端へ。右は スタイル・管理者より・バックアップ を同じ高さで
   COOL GAL＝スタイルのボタンは天気の帯の後ろへ */
function galStyBtn(){ return `<button class="stylebar galsty" data-act="stylepick" aria-label="デザインモードを変える"><span class="sbl1">🎨 デザインモード</span></button>`; }
function cbPhotoTop(tsh,th){ return !th&&S.set.style==='black'&&tsh.clock!==false; }
/* 12/13 本人：ホームに「⭐ おすすめ」ボタン（おすすめ機能・便利道具へ）。置き場所はスタイルごとに本人指定。
   バックアップはLINEの列（外のアプリの丸）へ下げる（アクア・なでしこ・GALは今の場所のまま） */
function osuTile(){ return `<button class="tb osutile" data-go="osusume" aria-label="おすすめ機能・便利道具"><span class="osu1">⭐ おすすめ</span></button>`; }
function miniRowN(tsh,th){
  const st=S.set.style;
  if(!th&&st==='ladies') return `<div class="minirow mrn mrsq ${tsh.mini?'':'one'}">${tsh.mini?miniCal():''}<div class="minibox mrside">${topImgBox(1)}</div></div><div class="mrbar">${otaTile()}${osuTile()}${styleBtn(1)}</div>${extRow(1)}`;
  /* セピア：写真の右に おすすめ・スタイル・管理者より（バックアップはLINEの列へ） */
  if(!th&&st==='sepia') return `<div class="minirow mrn mrwide mreq"><div class="widepic">${topImgBox(1)}</div><div class="minibox mrside">${osuTile()}${styleBtn(1)}${otaTile()}</div></div>${extRow(1)}`;
  /* なでしこ：写真の右に おすすめ（赤地に白抜き）・スタイル・管理者より・バックアップ を同じ高さで */
  if(!th&&st==='wafu') return `<div class="minirow mrn mrwide mreq"><div class="widepic">${topImgBox(1)}</div><div class="minibox mrside">${osuTile()}${styleBtn(1)}${otaTile()}${bkTile()}</div></div>${extRow()}`;
  /* クラフトホワイト：カレンダーの右は写真、下に 管理者より・おすすめ・スタイル を横並び */
  if(!th&&st==='white') return `<div class="minirow mrn ${tsh.mini?'':'one'}">${tsh.mini?miniCal():''}<div class="minibox mrside">${topImgBox(1)}</div></div><div class="mrbar">${otaTile()}${osuTile()}${styleBtn(1)}</div>${extRow(1)}`;
  const gal=typeof fxTone==='function'&&fxOn()&&fxTone()==='gal';
  const aqua=!th&&st==='fashion';
  /* GAL：カレンダーの右に おすすめ・スタイル・管理者より・バックアップ を同じ大きさで（スタイルは天気の帯から戻した） */
  /* アクア：カレンダーの下の余白に 左から おすすめ・管理者より・バックアップ */
  const right=th?`${osuTile()}${otaTile()}`:gal?`<input type="file" id="topimg-f" accept="image/*" hidden>${osuTile()}${galStyBtn()}${otaTile()}${bkTile()}`:cbPhotoTop(tsh,th)?`${osuTile()}${styleBtn()}${otaTile()}`:aqua?topImgBox():`${topImgBox()}${otaTile()}${bkTile()}`;
  const cal=tsh.mini?(aqua?`<div class="aqcol">${miniCal()}<div class="aqbar">${osuTile()}${otaTile()}${bkTile()}</div></div>`:miniCal()):'';
  const bkDown=th||cbPhotoTop(tsh,th);
  return `<div class="minirow mrn ${tsh.mini?'':'one'} ${cbPhotoTop(tsh,th)||gal?'mreq':''} ${gal?'galcal':''}">${cal}<div class="minibox mrside">${right}</div></div>${!tsh.mini&&aqua?`<div class="mrbar">${osuTile()}${otaTile()}${bkTile()}</div>`:''}${extRow(bkDown)}`;
}

/* 12/5 本人：お便りは上のバーから下ろし、バックアップ（半分の大きさ）の上に */
function otaTile(){ const nw=S.set.otaSeen!==otaKey(); const cool=typeof coolStyle==='function'&&coolStyle();
  return `<button class="tb otatile ${nw?'new':''}" data-go="otayori" aria-label="${cool?'管理者より':'ぶーちんより'}${nw?'（新着あり）':''}">${cool?'':`<img src="${BOO_F}" alt="">`}<span class="ot1">✉️ ${cool?'管理者より':'お便り'}</span>${nw?'<i class="tnew">新着</i>':''}</button>`; }

/* 12/7 本人：お店・施設を探す欄（施設帳・食事・買い物のお店で共通）。
   ・欄は1つ。1文字ずつ打つたびに、自分の帳面の候補をすぐ下に出す（画面全体は描き直さない＝打っている字が消えない）
   ・日本語の変換中は何もしない（変換が決まってから出す）。ひらがな・カタカナ・大文字小文字の違いは気にしない
   ・帳面に見つからなければ、すぐ下に大きな「ネットで探す（Googleマップ）」。見つかったときは候補の下に出す */
/* 12/7 本人OK（整理案⑥）：自分で登録するとき、同じ名前があれば知らせる */
function plDupNote(name,self){ const n=plNorm(name); if(!n) return ''; const x=S.places.find(o=>o.id!==self&&plNorm(o.name)===n); return x?`<button type="button" class="pldup" data-go="place/${x.id}">📒 <b>同じ名前がもうあります</b>「${h(x.name)}」 › 開く</button>`:''; }
function plNorm(s){ return String(s||'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,''); }
function plHit(p,q){ const n=plNorm(q); return !n||plNorm(plText(p)+' '+(p.memo||'')).includes(n); }
function plFindBox(id,val,wrap){ return `<div class="plfind">${searchBox(id,'例：かず、歯医者',val,false,'autocomplete="off" data-wrap="'+wrap+'"','data-act="plfgo" data-l="'+wrap+'"')}</div>`; }
function plNetBar(id,q,n){ const e=h(q);
  return `<div class="plnet ${n?'':'none'}">${n?'':`<p class="plhit">📒 施設帳には「${e}」はありません</p>`}
  <button class="btn ${n?'plain':''} plnetgo" data-act="plnet" data-q="${e}" data-s="map">🌐 ネットで探す「${e}」<small>Googleマップ（今いる場所のまわり）</small></button>
  <div class="plnetsub"><span class="small muted">ほかのサイト：</span><button class="mini" data-act="plnet" data-q="${e}" data-s="tabelog">🍽️ 食べログ</button><button class="mini" data-act="plnet" data-q="${e}" data-s="hp">🌶️ ホットペッパー</button></div>
  <p class="small muted plsharehint">気に入ったお店は、Googleマップなどの「共有」→「BOOTIN」で施設帳に入ります。</p></div>`; }
function plFindUpdate(t){ const w=$('#'+t.dataset.wrap); if(!w) return;
  if(t.id==='plq'){ UI.plQ=t.value; if(UI.plQ.trim()) UI.plK=''; w.innerHTML=placeList(); }
  else if(t.id==='shq'){ UI.shopQ=t.value; w.innerHTML=shopList(); } }
document.addEventListener('input',ev=>{ const t=ev.target; if((t.id==='plq'||t.id==='shq')&&!ev.isComposing&&!UI.plIme) plFindUpdate(t); });
document.addEventListener('compositionstart',ev=>{ if(ev.target.id==='plq'||ev.target.id==='shq') UI.plIme=true; });
document.addEventListener('compositionend',ev=>{ const t=ev.target; if(t.id==='plq'||t.id==='shq'){ UI.plIme=false; if(!t.value.trim()) setTimeout(()=>plFindUpdate(t),0); } });
document.addEventListener('keydown',ev=>{ const t=ev.target; if((t.id==='plq'||t.id==='shq')&&ev.key==='Enter'&&!ev.isComposing){ ev.preventDefault(); plFindUpdate(t); t.blur(); } });
