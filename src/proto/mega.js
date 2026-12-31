/* ===== メガモードの試作（台帳187、本人 12/31）。公開版には入れない。icontest/mega.html にだけ足す（src/proto/mega.py）。
   8列×5段（40）。横に4つずつ見え、すべらせると残り。段ごとに5色で囲む。ホーム以外は今の画面のまま。
   中身は今の登録（ホームの9つ・マイボタン）を先に並べ、残りはよく使う画面で埋める。入れかえは S.mega.cells */
const MG_DEF=[['📅','カレンダー','cal'],['🗓️','1日カード','day'],['✅','やること','todo'],['📝','メモ','memo'],['👤','人物帳','people'],['🏢','施設帳','places'],['💊','お薬','meds'],['🛒','買い物','kaimono'],
['💰','家計簿','kakei'],['🧭','ナビ','navi'],['🌤️','天気','weather'],['🗑️','ゴミ','gomi'],['🍳','料理','ryori'],['🧹','掃除・洗濯','souji'],['📔','日記','nikki'],['✈️','旅行','trips'],
['🔍','探す','search/'],['🚨','防災','bosai'],['📑','期限','kigen'],['📇','名刺','meishi'],['✉️','宛名印刷','atena'],['🎰','ゲーム','gamec'],['🎲','簡単ゲーム','hajime'],['📔','趣味帳','shumi'],
['🎣','釣りノート','turi'],['📺','番組','bangumi'],['🏟️','応援チーム','shiai'],['🌐','翻訳','honyaku'],['🎙️','録音','voice'],['📁','書類','docs'],['🧠','脳トレ','brain'],['📖','辞書','dict'],
['🖼️','写真','photos'],['📈','株ノート','kabu'],['🎬','劇場','gekijo'],['📰','早見表','benri'],['🧘','ストレッチ','stretch'],['🏘️','地域','chiiki'],['🧸','子ども','kids'],['⭐','推し活','oshi'],['🔐','金庫','vault'],['📱','アプリBOX','sites'],['⚙️','設定','node/設定・機能']];
/* ビジネス版の40（本人 12/31「ビジネスモードは作ります」） */
const MG_BIZ=[['📅','カレンダー','cal'],['🗓️','1日カード','day'],['✅','やること','todo'],['📝','メモ','memo'],['📇','名刺管理','meishi'],['👤','人物帳','people'],['🤝','商談','chou/shodan'],['📝','日報・週報','chou/nippo'],
['🗒️','議事録','chou/gijiroku'],['🎙️','録音','voice'],['📊','案件','chou/proj'],['🧾','見積・請求','chou/mitsu'],['🧾','経費','chou/keihi'],['⏰','勤怠','chou/kintai'],['🚄','出張報告','chou/shuccho'],['✈️','出張計画','trips'],
['✉️','定型文','chou/teikei'],['📨','文を整える','keigo'],['✉️','宛名印刷','atena'],['📁','書類','docs'],['🎓','資格・研修','chou/kenshu'],['🎌','会社の行事','chou/gyoji'],['🍻','幹事帳','kanji'],['💴','割り勘','chou/warikan'],
['📋','進行表','chou/shinko'],['🙋','係の割り当て','chou/kakari'],['📇','交換記録','chou/meishi'],['🏢','施設帳','places'],['🧭','ナビ','navi'],['🌤️','天気','weather'],['📈','株ノート','kabu'],['🌐','翻訳','honyaku'],
['📖','辞書','dict'],['🔤','単語帳','chou/tango'],['🛠️','便利道具','tools'],['📰','早見表','benri'],['🔍','探す','search/'],['🔐','金庫','vault'],['📱','アプリBOX','sites'],['⚙️','設定','node/設定・機能']];
const mgBiz=()=>cur()==='megaset'&&UI.mgSetBiz!=null?!!UI.mgSetBiz:!!mgM().biz;
const mgList=()=>mgBiz()?MG_BIZ:MG_DEF;
const mgSlots=()=>{ const m=mgM(); return mgBiz()?(m.bcells||(m.bcells=[])):(m.cells||(m.cells=[])); };
const mgPut=c=>{ mgM()[mgBiz()?'bcells':'cells']=c; };
const MG_COL=[['#fbd5ea','#d6569b'],['#c9def5','#3f7fc4'],['#dcefd3','#569a42'],['#ffe9a8','#c99a10'],['#dcdadb','#77767a']];
const mgM=()=>S.mega||(S.mega={cells:[]});
const mgKey=x=>x.n?'n:'+x.n:'g:'+x.g;
const mgItem=k=>{ if(!k) return null; if(k.startsWith('n:')){ const id=k.slice(2); return NODES[id]&&!isOff(id)?{n:id,em:emojiOf(id),nm:shortName(id)}:null; } const d=[...mgList(),...MG_DEF].find(x=>'g:'+x[2]===k); return d?{g:d[2],em:d[0],nm:d[1]}:null; };
function mgCells(){ let mine=[]; if(!mgBiz()) for(const id of S.set.grid||[]) if(id&&NODES[id]&&!isOff(id)&&!mine.includes('n:'+id)) mine.push('n:'+id);
  const used=new Set(mine.map(k=>IMPL[k.slice(2)]).filter(Boolean)), rest=mgList().filter(d=>!used.has(d[2])).map(d=>'g:'+d[2]);
  const auto=[...mine,...rest]; const c=mgSlots(); const set=new Set(c.filter(Boolean)); let j=0;
  return [...Array(40)].map((_,i)=>{ if(c[i]==='-') return ''; if(c[i]&&mgItem(c[i])) return c[i]; while(j<auto.length&&set.has(auto[j])) j++; return auto[j++]||''; }); }
/* 本人 12/31：本日の予定とニュースを下に続ける */
function mgToday(t){ const star=notiOn('star','home')?S.events.filter(e=>e.top&&occurs(e,t)):[]; const items=itemsOn(t,undefined,'home');
  return `${rainNote()}${laundryBar()}<div class="sec mgtoday"><div class="sh"><h3>🗓️ 今日の予定</h3><button class="mini" data-go="day/${t}">1日のカード ›</button></div>
  ${star.map(e=>`<button class="evstar" data-noti="star" data-go="ev/${e.id}"><span class="em">⭐</span><span class="t"><b>${h(e.title)}</b><span>今日 ${e.time?e.time.replace(/^0/,'')+'から':'（時間なし）'}${e.place?'　'+h(e.place):''}</span></span><span class="go">›</span></button>`).join('')}
  ${items.length?`<div class="evs">${items.map(it=>evRow(it,t,true)).join('')}</div>`:'<p class="muted" style="margin:0">今日の予定はまだありません。</p>'}
  <div class="btns evaddrow"><button class="btn evadd" data-go="evnew/${t}">＋ 予定を入れる</button>${choreCells()}</div>${medLow()}</div>`; }
/* 本人 12/31：5段は1段ずつ横に動く。「全体」との切り替えで比べられる（最初は1段ずつ） */
const mgWhole=()=>!!mgM().whole;
function mgArea(keys,cell,ed){
  const sw=`<div class="mgsel"><button data-act="mgmove" data-w="" class="${mgWhole()?'':'on'}">1段ずつ動く</button><button data-act="mgmove" data-w="1" class="${mgWhole()?'on':''}">全体が動く</button></div>`;
  const edit='<button class="mini" data-act="mghome">⏮ 全段を最初に戻す</button><button class="mini" data-go="megaset">✎ ボタンを選ぶ</button>';
  if(!mgWhole()) return `${sw}<div class="mgrows">${MG_COL.map(([bg,bd],r)=>`<div class="mgrowband" style="background:${bg};border-color:${bd}"><div class="mgrow" data-r="${r}">${[0,1,2,3,20,21,22,23].map(n=>{ const i=n+r*4; return cell(keys[i],i); }).join('')}</div></div>`).join('')}</div>
  <div class="mgdots"><span>段ごとに、横にすべらせると続きが出ます</span>${edit}</div>`;
  return `${sw}<div class="mgwrap">${MG_COL.map(([bg,bd],r)=>`<div class="mgband" style="top:${r*62}px;background:${bg};border-color:${bd}"></div>`).join('')}<div class="mgscroll" id="mgscroll">${keys.map(cell).join('')}</div></div>
  <div class="mgdots"><button data-act="mgpage" data-p="0" aria-label="1枚目" id="mgd0">●</button><button data-act="mgpage" data-p="1" aria-label="2枚目" id="mgd1">○</button><span>横にすべらせると、続きが出ます</span>${edit}</div>`;
}
/* 本人 12/31：このモード用のボタンの選択。5段×8のます目のまま選ぶ */
function vMegaSet(){
  if(UI.mgSetBiz==null) UI.mgSetBiz=!!mgM().biz;
  const keys=mgCells();
  const cell=i=>{ const x=mgItem(keys[i]); return `<button class="mgc${i>=20?' mgback':''}" data-act="mgpick" data-i="${i}"><span>${x?x.em:'＋'}</span><b>${h(x?x.nm:'空き')}</b></button>`; };
  const four=n=>`<div class="mgfour">${[0,1,2,3].map(c=>cell(n+c)).join('')}</div>`;
  return sub('メガモードのボタン',`<div class="mega-set">
  <div class="mgsel"><button data-act="mgver" data-b="" class="${mgBiz()?'':'on'}">通常版</button><button data-act="mgver" data-b="1" class="${mgBiz()?'on':''}">ビジネス版</button></div>
  <p class="small" style="margin:0">変えたい枠を押して、入れる物を選びます。ほかの枠にある物を選ぶと、場所が入れ替わります。白は前半、レモン色はすべらせた先です。</p>
  ${MG_COL.map(([bg,bd],r)=>`<div class="mgrowband" style="background:${bg};border-color:${bd}"><b class="mglab">${r+1}段目</b>${four(r*4)}${four(20+r*4)}</div>`).join('')}
  <button class="btn plain w" data-act="mgreset">↩️ この版をおまかせの並びに戻す</button></div>`);
}
const mgRouteView=routeView;
routeView=function(r){ if(r==='megaset') return vMegaSet(); UI.mgSetBiz=null; return mgRouteView(r); };
function vMega(){
  const t=today(), now=new Date(), keys=mgCells(), ed=UI.mgEdit;
  const cell=(k,i)=>{ const x=mgItem(k), page=Math.floor(i/20), r=Math.floor((i%20)/4), col=(i%4)+page*4+1;
    const at=ed?`data-act="mgpick" data-i="${i}"`:x?(x.n?`data-act="open" data-id="${h(x.n)}"`:`data-go="${h(x.g)}"`):`data-act="mgpick" data-i="${i}"`;
    return `<button class="mgc${page?' mgback':''}${page&&i%4===0?' mgsnap':!page&&i%4===0?' mgsnap':''}" style="grid-row:${r+1};grid-column:${col};border-color:${MG_COL[r][1]}" ${at}><span>${x?x.em:'＋'}</span><b>${h(x?x.nm:'空き')}</b></button>`; };
  setTimeout(mgWatch,0);
  return `<div class="mega"><div class="hd hhd"><div class="brand grow"><span class="bn">BOOTIN${mgBiz()?'<i class="tkmark">BUSINESS</i>':''}</span></div><button class="ib hb kuro" data-go="kuro">AIに聞く</button></div>
  <div class="mgtop"><button class="mgbox" data-go="cal/${t.slice(0,7)}"><b id="mg-clock">${now.getHours()}:${pad(now.getMinutes())}</b><span>${now.getMonth()+1}月${now.getDate()}日（${'日月火水木金土'[now.getDay()]}）</span></button>${wxMini0()}<label class="camb" aria-label="カメラで撮る"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden><span class="em">📷</span><b>カメラ</b></label></div>
  ${ed?'<p class="mgnote"><b>入れかえ中</b>：変えたい枠を押してください。</p>':''}
  ${mgArea(keys,cell,ed)}
  <div class="mgmid">${miniCal()}<div class="mgside">${menuBtn()}<button class="tb mgsw" data-act="mgmode">${mgBiz()?'🏠 通常版へ':'💼 ビジネス版へ'}</button>${osuTile()}<button class="tb mgsw" data-go="node/設定・機能">⚙️ 設定</button><button class="tb mgsw" data-go="otayori">✉️ お便り${S.set.otaSeen!==otaKey()?'（新着）':''}</button>${bkTile()}</div></div>
  ${extRow()}${mgToday(t)}${newsBox()}${featBig()}<p class="mgnote">メガモードの試作です。登録した中身は、ふだんのBOOTINと同じものです。</p></div>`;
}
/* 本人 12/31：最初の1回だけ、段が少し動いて「すべらせられる」と教える。触ったらすぐやめる */
function mgHint(){
  const rows=[...document.querySelectorAll('.mgrow')]; if(!rows.length||mgM().hinted||UI.mgHinting) return;
  /* 上にお知らせや動画が出ている間は待つ */
  if(document.querySelector('.sheet-bg,.op-bg,#splash')){ setTimeout(mgHint,800); return; }
  UI.mgHinting=true; let stop=false; const t0=performance.now(), quit=()=>{ stop=true; };
  addEventListener('pointerdown',quit,{once:true,capture:true});
  rows.forEach(e=>e.style.scrollSnapType='none');
  const step=now=>{ let busy=false;
    rows.forEach((e,i)=>{ const p=Math.min(1,Math.max(0,(now-t0-500-i*130)/1100)); if(p<1) busy=true; e.scrollLeft=Math.sin(p*Math.PI)*70; });
    const gone=!rows[0].isConnected;
    if(busy&&!stop&&!gone) return requestAnimationFrame(step);
    UI.mgHinting=false; removeEventListener('pointerdown',quit,{capture:true});
    if(gone) return;
    rows.forEach(e=>{ if(!stop) e.scrollLeft=0; e.style.scrollSnapType=''; }); mgM().hinted=1; save(); };
  requestAnimationFrame(step);
}
function mgWatch(){ document.querySelectorAll('.mgrow').forEach(e=>{ const r=e.dataset.r, P=UI.mgRow||(UI.mgRow={}); e.scrollLeft=P[r]||0; e.addEventListener('scroll',()=>{ if(!UI.mgHinting) P[r]=e.scrollLeft; },{passive:true}); });
  mgHint();
  const s=document.getElementById('mgscroll'); if(!s) return; const dots=()=>{ const p=s.scrollLeft>s.clientWidth/2?1:0; UI.mgPage=p; [0,1].forEach(i=>{ const d=document.getElementById('mgd'+i); if(d) d.textContent=i===p?'●':'○'; }); };
  s.scrollLeft=(UI.mgPage||0)*(s.clientWidth+6); dots(); s.addEventListener('scroll',dots,{passive:true}); }
Object.assign(ACTS,{
  mgpage:(el,d)=>{ const s=document.getElementById('mgscroll'); if(s) s.scrollTo({left:+d.p*(s.clientWidth+6),behavior:'smooth'}); },
  mgmode:()=>{ mgM().biz=!mgBiz(); UI.mgPage=0; UI.mgRow={}; UI.mgEdit=false; save(); render(); window.scrollTo(0,0); },
  mgmove:(el,d)=>{ mgM().whole=d.w?1:0; UI.mgPage=0; UI.mgRow={}; save(); render(); },
  mghome:()=>{ UI.mgRow={}; UI.mgPage=0; document.querySelectorAll('.mgrow,.mgscroll').forEach(e=>e.scrollTo({left:0,behavior:'smooth'})); },
  mgver:(el,d)=>{ UI.mgSetBiz=!!d.b; render(); },
  mgreset:()=>{ sheet('おまかせの並びに戻しますか？',`<p>${mgBiz()?'ビジネス版':'通常版'}のボタンの並びだけを戻します。登録した中身は消えません。</p><div class="btns"><button class="btn" data-act="mgresetok">戻す</button><button class="btn plain" data-act="mgresetno">やめる</button></div>`); },
  mgresetok:()=>{ mgPut([]); save(); document.querySelector('.sheet-bg')?.remove(); render(); },
  mgresetno:()=>document.querySelector('.sheet-bg')?.remove(),
  mgpick:(el,d)=>{ UI.mgSlot=+d.i; const nodes=Object.values(NODES).filter(n=>n.parent&&IMPL[n.id]&&readyOf(n.id)&&!isOff(n.id));
    const opt=(k,em,nm)=>`<button class="row" data-act="mgset" data-k="${h(k)}"><span class="em">${em}</span><span class="t"><b>${h(nm)}</b></span></button>`;
    const i=+d.i; sheet(`${Math.floor((i%20)/4)+1}段目の${(i<20?0:4)+i%4+1}番目に入れる物`,`<div class="list">${opt('','↩️','おまかせにする')}${opt('-','⬜','空けておく')}${mgList().map(x=>opt('g:'+x[2],x[0],x[1])).join('')}${nodes.map(n=>opt('n:'+n.id,emojiOf(n.id),shortName(n.id))).join('')}</div>`); },
  mgset:(el,d)=>{ const i=UI.mgSlot, k=d.k, old=mgSlots(), c=mgCells().map((x,j)=>old[j]==='-'?'-':x); if(k&&k!=='-'){ const j=c.indexOf(k); if(j>=0) c[j]=c[i]; } c[i]=k; mgPut(c); save(); document.querySelector('.sheet-bg')?.remove(); render(); }
});
setInterval(()=>{ const e=document.getElementById('mg-clock'); if(e){ const n=new Date(); e.textContent=n.getHours()+':'+pad(n.getMinutes()); } },5000);
vHome=vMega;
/* 本人 12/31：このモードはキャラを出さない（オープニングの動画は別の物を後で入れる） */
cameoTry=()=>cameoOff(); ACTS.opening=()=>{};
/* 本人 12/31：シアターモードの一種ではなく独立したモード。ほかのモードの色や壁紙はホームに持ち込まない */
const mgRender=render;
render=function(){ mgRender(); if(cur()!=='home') return; const r=document.documentElement; r.removeAttribute('data-style'); r.removeAttribute('data-fx'); r.classList.remove('fxwall'); r.style.removeProperty('--fxwall'); r.setAttribute('data-theme','light'); };
render();
