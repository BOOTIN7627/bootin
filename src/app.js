/* ===== 動き ===== */
function routeView(r){
  const [a,...rest]=r.split('/'); const arg=decodeURIComponent(rest.join('/'));
  switch(a){
    case 'home': regLegacy(); return (!S.set.reg&&!IN_FRAME)?vReg():(!S.set.msFirst&&!S.set.tsFirst&&!IN_FRAME)?vModeSet():(!S.set.tsFirst&&!IN_FRAME&&(S.set.mode==='normal'||S.set.mode==='student'))?vTsFirst():vHome();
    case 'tsfirst': return vTsFirst();
    case 'day': return vDay(arg);
    case 'cal': return vCal(arg);
    case 'ev': return vEvent(arg);
    case 'evnew': return vEvent('',arg);
    case 'bcard': return vBCard();
    case 'gsync': return vGsync();
    case 'evin': return vEvIn();
    case 'node': return vNode(arg);
    case 'people': return vPeople();
    case 'meishi': return vMeishi();
    case 'bizpeople': { const c=msWork(); if(c){ UI.pCat=c.id; UI.keepCat=true; } setTimeout(()=>go('people',true),0); return ''; }
    case 'person': return vPerson(arg);
    case 'pedit': return vPEdit(arg);
    case 'pcats': return vPCats();
    case 'places': return vPlaces();
    case 'shops': return vShops();
    case 'often': return vOften();
    case 'find': return vFind();
    case 'news': return vNews(arg);
    case 'place': return vPlace(arg);
    case 'pledit': return vPlEdit(arg);
    case 'cam': return vCam();
    case 'memo': return vMemo();
    case 'memobox': return vMemoBox();
    case 'kiroku': return vKiroku(arg);
    case 'memoedit': return vMemoEdit(arg);
    case 'photos': return vPhotos(arg);
    case 'photo': return vPhoto(arg);
    case 'tools': return vTools(arg);
    case 'kuro': return vKuro(arg);
    case 'navi': return vNavi();
    case 'games': return vGames();
    case 'menumap': return vMenuMap();
    case 'feats': return vFeats();
    case 'featpick': return vFeatPick();
    case 'featosu': return vFeatOsu();
    case 'osusume': return vOsusume();
    case 'dests': return vDests();
    case 'shibai': return vShibai();
    case 'zip': return vZip();
    case 'weather': return vWeather(arg);
    case 'bosai': return vBosai();
    case 'guide': return vGuide();
    case 'gomi': return vGomi();
    case 'otayori': return vOtayori(arg);
    case 'search': return vSearch(arg);
    case 'menu': return vMenuPage();
    case 'settings': return vSettings();
    case 'features': return vFeatures();
    case 'gridpick': return vTsPick(arg);
    case 'tspick': return vTsPick(arg);
    case 'tsall': return vTsAll();
    case 'moshi': return vMoshi();
    case 'fxset': return vFxSet(arg);
    case 'topset': return vTopSet();
    case 'modeset': return vModeSet(arg);
    case 'helpset': return vHelpSet();
    case 'medbook': return vMedBook();
    case 'reg': return vReg();
    case 'regicon': return vRegIcon();
    case 'otasukeset': return vOtasukeSet();
    case 'me': return vMe();
    case 'profile': return vProfile();
    case 'health': return vHealth();
    case 'hmonth': return vHmonth(arg);
    case 'todo': return vTodo();
    case 'gekijo': return vGekijo(arg);
    case 'chara': return vChara(arg);
    case 'oshi': return vOshi(arg);
    case 'trips': return vTrips(arg);
    case 'stay': return vStay(arg);
    case 'tripprint': return vTripPrint(arg);
    case 'trippaste': return vTripPaste(arg);
    case 'kids': return vKids(arg);
    case 'fb': return vFb();
    case 'bizsoon': return vBizSoon(decodeURIComponent(arg||''));
    case 'kakei': return vKakei(arg);
    case 'stretch': return vStretch(arg);
    case 'sites': return vSites();
    case 'kabu': return vKabu();
    case 'keigo': return vKeigo();
    case 'turi': return vTuri(arg);
    case 'shumi': return vShumi(arg);
    case 'floor': return vFloor();
    case 'kigen': return vKigen();
    case 'bdmsg': return vBdmsg();
    case 'wallet': return vWallet();
    case 'resume': setTimeout(rsImg,0); return vResume();
    case 'kaimono': return vKaimono();
    case 'zaiko': return vZaiko();
    case 'ryori': return vRyori();
    case 'souji': return vSouji();
    case 'kaden': return vKaden(arg);
    case 'chou': return vChou(arg);
    case 'ikkatsu': return vIkkatsu();
    case 'kao': return vKao(arg);
    case 'sekai': return vSekai();
    case 'gamec': return vGameC(arg);
    case 'voice': return vRec(arg);
    case 'docs': return vDocs();
    case 'atena': return vAtena();
    case 'takara': return vTakara(arg);
    case 'sonota': return vSonota();
    case 'mypage': return vMypage();
    case 'benri': return vBenri();
    case 'zatsu': return vZatsu();
    case 'toku': return vToku();
    case 'family': return vFamily();
    case 'kibun': return vKibun();
    case 'chosen': return vChosen();
    case 'undo': return vUndo();
    case 'nikki': return vNikki();
    case 'shoku': return vShoku();
    case 'kaigo': return vKaigo();
    case 'tsusho': return vTsusho();
    case 'josei': return vJosei();
    case 'teiki': return vTeiki();
    case 'menkyo': return vMenkyo();
    case 'renraku': return vRenraku(arg);
    case 'kanji': return vKanji(arg);
    case 'myrecipe': return vMyRecipe();
    case 'recipe': return vRecipe(arg);
    case 'zukan': return vZukan();
    case 'fishask': return vFishAsk();
    case 'chiiki': return vChiiki();
    case 'toban': return vToban();
    case 'jichi': return vJichi();
    case 'kairan': return vKairan();
    case 'iken': return vIken();
    case 'room': return vRoom();
    case 'taikai': return vTaikai();
    case 'notiset': return vNotiSet();
    case 'school': return vSchool();
    case 'kidschool': return vKidSchool(arg);
    case 'brain': return vBrain();
    case 'hajime': return vHajime();
    case 'shinri': return vShinri(arg);
    case 'addrimp': return vAddrImp();
    case 'vault': return vVault();
    case 'aisatsu': return sub('ぶーちんからのごあいさつ',`<div class="sec aisatsu">${aisatsuHtml()}</div>`,{crumb:'設定・機能'});
    case 'ntouch': return vNTouch();
    case 'pairs': return vPairs();
    case 'drop': return vDrop();
    case 'mahjong': return vMahjong();
    case 'hana': return vHana();
    case 'bangumi': return vBangumi();
    case 'shiai': return vShiai();
    case 'honyaku': return vHonyaku();
    case 'dict': return vDict(arg);
    case 'famcall': return vFamCall();
    case 'hlist': return vHList();
    case 'hcheck': return vHCheck();
    case 'data': return vData();
    case 'install': return vInstall();
    case 'meds': return vMeds();
    case 'medit': return vMedEdit(arg);
  }
  return vHome();
}
function sideNav(){
  const r=cur(); const reds=ROOTS.filter(x=>!isOff(x));
  const it=(go,em,t,act)=>`<button class="sn ${act?'on':''}" ${go.startsWith('@')?`data-act="${go.slice(1)}"`:`data-go="${go}"`}><span>${em}</span>${h(t)}</button>`;
  return `<aside class="side"><button class="brand" data-act="opening" aria-label="BOOTIN（オープニングを見る）"><img src="${BOO_F}" alt="">BOOTIN</button>
  ${r==='home'?it('home','🏠','ホーム',true):`<button class="sn topsn" data-go="home"><span>🏠</span>ホーム</button>`}${it('cal/'+today().slice(0,7),'📅','カレンダー',r.startsWith('cal'))}${it('day/'+today(),'🗓️','今日の1日カード',r.startsWith('day'))}
  <div class="sn-h">カテゴリー</div>${reds.map(id=>`<button class="sn ${r==='node/'+id?'on':''}" data-act="open" data-id="${h(id)}"><span>${RED_EMOJI[id]}</span>${h(id)}</button>`).join('')}
  <div class="sn-h">いつでも</div>${it('memo','✏️','メモ',r==='memo')}${it('search/','🔍','探す',r.startsWith('search'))}${it('tools','🧰','便利道具',r==='tools')}${it('@otasuke','🆘','おたすけ')}</aside>`;
}
/* 12/23 本人「ひらがなに開くのはシルバーだけ。ほかは『探す』のような漢字の方が短く分かりやすい」
   → 画面の文はシルバー向けのひらがなで書いてあるので、シルバー以外では描いたあとで漢字まじりに置きかえる */
const KANJI_W=[['さがす','探す'],['さがし','探し'],['もどる','戻る'],['もどす','戻す'],['もどし','戻し'],['切りかえ','切り替え'],['切りかわ','切り替わ'],['くわしく','詳しく'],['くわしい','詳しい'],['なおす','直す'],['はじめる','始める'],['とじる','閉じる'],['えらぶ','選ぶ']];
function kanjiOne(t){ for(const [a,b] of KANJI_W) if(t.includes(a)) t=t.split(a).join(b); return t; }
function kanjiText(el){ if(!el) return; const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const v=n.nodeValue; if(/[さもくな切はとえ]/.test(v)){ const k=kanjiOne(v); if(k!==v) n.nodeValue=k; } }
  el.querySelectorAll('[placeholder],[aria-label]').forEach(e=>{ for(const at of ['placeholder','aria-label']){ const v=e.getAttribute(at); if(v){ const k=kanjiOne(v); if(k!==v) e.setAttribute(at,k); } } }); }
/* 12/23 本人：シルバーだけ「ユーザーモード（使う人）」「デザインモード（デザイン）」と言い換えを添える */
function eldModeWords(el){ if(!el) return; const f=t=>t.replace(/ユーザーモード(?!（使う人）)/g,'ユーザーモード（使う人）').replace(/デザインモード(?!（デザイン）)/g,'デザインモード（デザイン）'); const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const v=n.nodeValue; if(v.includes('ーモード')||v.includes('ンモード')){ const k=f(v); if(k!==v) n.nodeValue=k; } } }
function render(){
  /* 12/23 見本の予定「ゴミ出し（燃えるゴミ）」は本物のゴミ出しとまぎらわしいので、1回だけ消す（自分で入れた予定は消さない） */
  if(S.events&&!(S.set||{}).mig1223){ S.set.mig1223=1; const n=S.events.length; S.events=S.events.filter(e=>!(e.sample&&e.title==='ゴミ出し（燃えるゴミ）')); save(); }
  const root=document.documentElement;
  /* シルバーは元が大きい（22px）ので、そこから「大きめ」「とても大きい」と段階を上げる */
  const eld=S.set.mode==='elder', fl=+S.set.font||1; root.classList.toggle('f2',!eld&&fl===2); root.classList.toggle('f3',eld||fl===3); root.classList.toggle('f4',eld&&fl===2); root.classList.toggle('f5',eld&&fl===3);
  /* いつもは明るい画面。スマホのダークモードに合わせるのは「スマホに合わせる」を選んだときだけ */
  if(S.set.theme==='auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme',S.set.theme||'light');
  root.setAttribute('data-gline',S.set.gline||'r'); root.setAttribute('data-kise',(S.set.kise==='kisetsu')?['yuki','yuki','haru','haru','haru','natsu','natsu','natsu','momiji','momiji','momiji','yuki'][new Date().getMonth()]:(S.set.kise||'bee'));
  const r=cur();
  if(typeof leaveStop==='function') leaveStop(r);
  if(r!=='shibai'&&typeof sbStop==='function') sbStop();
  if(!r.startsWith('recipe/')&&typeof rcAwakeOff==='function') rcAwakeOff();
  if(r!=='tools/light'&&typeof ltStop==='function') ltStop(); /* 12/13 ライトの画面を離れたら消す */
  if(typeof mergeBooks==='function') mergeBooks();
  if(typeof famPeopleSync==='function'&&famPeopleSync()) save();
  if(typeof plSync==='function'&&plSync()) save();
  if(typeof msStop==='function') msStop(); /* 虫めがね：描き直し・画面移動のたびにカメラを止める */
  if(r!=='tools/qr'&&typeof qrStop==='function') qrStop(); /* 12/9 QR読み取りの画面を離れたらカメラを止める */
  if(r==='home'&&!IN_FRAME) {}
  $('#app').innerHTML=`<div class="shell">${sideNav()}<main class="wrap ${r==='home'?'home':''}">${routeView(r)}</main></div><nav class="tabbar" aria-label="移動">${r==='home'?'':`<button data-act="back"><span>←</span>もどる</button>`}${(r==='home'?((S.set.mode==='normal'||S.set.mode==='student')?[['search/','🔍','検索'],['day/'+today(),'🗓️','1日カード'],['cal/'+today().slice(0,7),'📅','カレンダー'],['navi','🧭','ナビ'],['memo','✏️','メモ'],['node/設定・機能','⚙️','設定']]:[['search/','🔍','アプリ内検索'],['memo','✏️','メモ'],['node/設定・機能','⚙️','設定・機能']]):[['home','','ホーム'],['@menu','','メニュー'],['day/'+today(),'🗓️','1日カード'],['cal/'+today().slice(0,7),'📅','カレンダー'],['memo','✏️','メモ']]).map(([g,e,t])=>(g==='@menu'?`<button class="tb-menu" data-act="menu" aria-label="メニュー（9つのカテゴリー）"><span class="mn">≡</span>メニュー</button>`:g==='home'?`<button class="tb-top" data-go="home" aria-label="ホームへ" ${r==='home'?'aria-current="page"':''}><span class="topbtn"><b class="hic">🏠</b>ホーム</span></button>`:(g==='memo'?`<button data-act="memopick" aria-label="メモを書く" ${r==='memo'?'aria-current="page"':''}><span>${e}</span>${t}</button>`:`<button data-go="${g}" ${r.split('/')[0]===g.split('/')[0]?'aria-current="page"':''}><span>${e}</span>${t}</button>`))).join('')}</nav>`;
  after(r);
  if(typeof YM!=='undefined'&&YM.on) yomuBar(); /* 12/25 読み上げの帯を下の帯に合わせ直す */
  if(!eld) kanjiText($('#app')); else eldModeWords($('#app'));
  if(typeof cameoTry==='function') try{ cameoTry(r); }catch(e){}
}
function after(r){
  tick();
  if((r==='home'||r.startsWith('weather')||r==='bosai')&&!bosaiLoading){ const b=S.cache.bosai; if(!(b&&b.lat===S.set.wx.lat&&b.lon===S.set.wx.lon&&Date.now()-b.at<10*60e3)&&!(S.cache.bosaiErr&&Date.now()-S.cache.bosaiErr<60e3)){ loadBosai().then(d=>{ if(!d) S.cache.bosaiErr=Date.now(); if(cur()===r) render(); }).catch(()=>{ S.cache.bosaiErr=Date.now(); if(cur()===r) render(); }); } }
  if(r==='home'||r.startsWith('weather')){ const c=S.cache.wx; if(!(c&&c.lat===S.set.wx.lat&&c.lon===S.set.wx.lon&&Date.now()-c.at<30*60e3)&&!(S.cache.wxErr&&Date.now()-S.cache.wxErr<60e3)){ if(!wxLoading) loadWx().then(d=>{ if((d||S.cache.wxErr)&&cur()===r) render(); }); } }
  const pq=$('#pq'); if(pq) pq.addEventListener('input',()=>{UI.pQ=pq.value;$('#plist').innerHTML=peopleList();});
  const alo=$('#ev-alon'); if(alo) alo.addEventListener('change',()=>{ $('#ev-alw').hidden=!alo.checked; });
  const tmo=$('#ev-tmode'); if(tmo) tmo.addEventListener('change',()=>{ const v=$('#ev-tmode input:checked').value; $('#ev-times').hidden=v!=='set'; });
  const pla=$('#plarea'); if(pla) pla.addEventListener('change',()=>{UI.plArea=pla.value; UI.plNear=null; render();});
  const pst=$('#pl-paste'); if(pst) pst.addEventListener('input',()=>{ const r=shareParse(pst.value); if(r.name) $('#pl-name').value=r.name; if(r.addr){ $('#pl-addr').value=r.addr; $('#pl-addr').dispatchEvent(new Event('input')); } if(r.hp&&$('#pl-hp')) $('#pl-hp').value=r.hp; });
  const pad_=$('#pl-addr'); if(pad_) pad_.addEventListener('input',()=>{ const pr=prefOf(pad_.value), ct=cityOf(pad_.value); if(pr) $('#pl-pref').value=pr; if(ct) $('#pl-city').value=ct; $('[name=lat]').value=''; $('[name=lon]').value=''; $('#pl-pos').textContent='住所を入れると、登録するときに位置を自動で調べます'; });
  const gmm=$('#gm-mode'); if(gmm) gmm.addEventListener('change',()=>{ $('#gm-nth').hidden=$('#gm-mode input:checked').value!=='nth'; });
  const gq=$('#gq'); if(gq) gq.addEventListener('input',()=>{UI.gQ=gq.value; const tmp=document.createElement('div'); tmp.innerHTML=vGuide(); const n=tmp.querySelector('#glist'); if(n) $('#glist').innerHTML=n.innerHTML;});
  const sq=$('#sq'); if(sq){ let tm; sq.addEventListener('input',()=>{ clearTimeout(tm); tm=setTimeout(()=>{ const v=sq.value.trim(); $('#sres').innerHTML=searchRes(v); $('#sex').hidden=!!v; try{history.replaceState(null,'','#search/'+encodeURIComponent(v));}catch(e){} },250); }); }
  const mq=$('#mq'); if(mq) mq.addEventListener('input',()=>{UI.memoQ=mq.value;$('#mlist').innerHTML=memoList();});
  if(sq&&!sq.value) try{sq.focus();}catch(e){}
  const wc=$('#wx-city'); if(wc) wc.addEventListener('change',()=>{ if(wc.value==='__here'){ ACTS.wxhere(); return; } const c=CITIES.find(x=>x[0]===wc.value); if(c){S.set.wx={name:c[0],lat:c[1],lon:c[2]}; S.cache.wxErr=0; save(); render(); loadWx(true).then(()=>render());}});
  const pf=$('#ph-file'); if(pf) pf.addEventListener('change',async()=>{const f=pf.files[0]; if(!f) return; try{const d=await readPhoto(f,320); $('#ph-data').value=d; $('#ph-prev').innerHTML=face({photo:d},72);}catch(e){toast('写真を読み込めませんでした');}});
  const big=$('#pl-big'); if(big){
    const regen=()=>{const bigs=$$('#pl-big input:checked').map(x=>x.value); const sel=[...new Set($$('#pl-genre input:checked').map(x=>x.value))]; $('#pl-genre').innerHTML=genreChips(bigs,sel,$('#pl-newg').value);};
    big.addEventListener('change',regen); $('#pl-newg').addEventListener('input',regen);
    $('#pl-newg').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); ACTS.addgenre(); } });
    $('#pl-genre').addEventListener('change',e=>{ const t=e.target; if(t.checked&&t.dataset.big){ const b=$(`#pl-big input[value="${t.dataset.big}"]`); if(b&&!b.checked) b.checked=true; } });
  }
  const imf=$('#imp-file'); if(imf) imf.addEventListener('change',()=>{const f=imf.files[0]; if(!f) return; const fr=new FileReader(); fr.onload=()=>doImport(fr.result); fr.readAsText(f);});
  const hd=$('#hl-date'); if(hd) hd.addEventListener('change',()=>{ if(hd.value) hGoDate(hd.value); });
  const dw=$('#dict-w'); if(dw) dw.addEventListener('input',()=>{UI.dictW=dw.value.trim(); $$('a[data-dict]').forEach(a=>{a.href=UI.dictW?a.dataset.dict+encodeURIComponent(UI.dictW):'#'; a.querySelector('.t span').textContent=UI.dictW||'言葉を入れてから押します';});});
  kidsAfter();
  photosAfter(); photoAfter(); turiAfter(); filesAfter(); if(typeof bkSnapAfter==='function') bkSnapAfter();
  zipAfter();
  medAfter();
  $$('details.tree[data-red]').forEach(d=>d.addEventListener('toggle',()=>{d.open?UI.openReds.add(d.dataset.red):UI.openReds.delete(d.dataset.red);}));
}

/* 時計 */
function tick(){
  const now=new Date(); const hm=pad(now.getHours())+':'+pad(now.getMinutes());
  const a=$('#clockT'); if(a) a.textContent=hm;
  const cb=$('#clockBox'); if(cb&&now.getSeconds()===0) cb.classList.toggle('glow',clockGlowOn());
  const b=$('#bigT'); if(b) b.textContent=hm+':'+pad(now.getSeconds());
  const w=$('#world'); if(w&&now.getSeconds()===0) w.innerHTML=worldRows();
  const tm=$('#tmT'); if(tm&&T.timerRun) tm.textContent=fmtMS(T.timerEnd-Date.now());
  if(now.getSeconds()<1){ medCheck(); evAlarmCheck(now); }
  if(T.timerRun&&Date.now()>=T.timerEnd){ T.timerRun=false; T.timerLeft=0; beep(); toast('⏲️ 時間です！'); if(cur()==='tools') render(); }
  const sw=$('#swT'); if(sw&&T.swRun) sw.textContent=fmtSW(swNow());
  if($('#clockD')&&$('#clockD').textContent!==jpDate(today())&&cur()==='home') render();
}
setInterval(tick,250);

/* 左右に指でスライドして月を変える */
let swX=0,swY=0,swT=null;
document.addEventListener('touchstart',ev=>{const t=ev.target.closest('[data-swipe]'); swT=t; if(!t) return; swX=ev.touches[0].clientX; swY=ev.touches[0].clientY;},{passive:true});
document.addEventListener('touchend',ev=>{ if(!swT) return; const t=swT; swT=null;
  const dx=ev.changedTouches[0].clientX-swX, dy=ev.changedTouches[0].clientY-swY;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5) return;
  const ym=dx<0?t.dataset.next:t.dataset.prev;
  swipeBlock=Date.now();
  if(t.dataset.swipe==='big') go('cal/'+ym,true); else { UI.topYm=ym; render(); }
},{passive:true});
let swipeBlock=0;

/* 押したとき */
document.addEventListener('click',async ev=>{
  if(Date.now()-swipeBlock<400){ ev.preventDefault(); return; }
  const g=ev.target.closest('[data-go],[data-go-r]');
  /* 12/23 本人「カレンダーのマスを押すとゴミ出しに飛ぶ」→ 画面が変わった直後の2回目のタップ（同じ場所の別のボタン）を受け付けない */
  if(g&&Date.now()-(window._goAt||0)<450){ ev.preventDefault(); return; }
  if(g&&!ev.target.closest('a')){ ev.preventDefault(); window._goAt=Date.now(); if(g.dataset.go==='home'||g.dataset.goR==='home') UI.editGrid=false; if(g.dataset.goR) go(g.dataset.goR,true); else go(g.dataset.go); return; }
  const el=ev.target.closest('[data-act]'); if(!el) return;
  const A=el.dataset.act; const d=el.dataset;
  if(A==='none') { ev.stopPropagation(); return; }
  if(el.tagName==='BUTTON'||el.getAttribute('role')==='button') ev.preventDefault();
  const fn=ACTS[A]; if(fn) await fn(el,d,ev);
});
document.addEventListener('keydown',ev=>{ if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('[role=button][data-act]')){ev.preventDefault();ev.target.click();} if(ev.key==='Escape'){const s=$('.sheet-bg'); if(s) s.remove();} });
document.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.id==='plallg'){ UI.plK=el.value; render(); return; }
  if(el.dataset.act==='setr'){ const v=isNaN(+el.value)||el.value===''?el.value:+el.value; S.set[el.name]=v; save(); render(); }
  if(el.dataset.act==='sethr'){ S.set[el.dataset.k]=+el.value; if(+S.set.hFrom>+S.set.hTo){const a=S.set.hFrom;S.set.hFrom=S.set.hTo;S.set.hTo=a;} save(); render(); }
  if(el.dataset.act==='setarea'){ S.set.area=S.set.area||{pref:'',city:''}; S.set.area[el.dataset.k]=el.value.trim(); save(); }
  if(el.dataset.act==='setcn'){ S.set.cn=el.checked; save(); }
  if(el.dataset.act==='setlaundry'){ S.set.laundry=el.checked; save(); }
  if(el.dataset.act==='feat'){ const id=el.dataset.id; const n=NODES[id]; if(FEM_ONLY.some(p=>id===p||id.startsWith(p+'/'))||FEM_ONLY.some(p=>p.startsWith(id+'/'))){ if(FEM_ONLY.includes(id)) S.set.femOn=el.checked; } const set=x=>{ if(LOCKED.has(x)) return; if(el.checked) delete S.set.off[x]; else S.set.off[x]=true; };
    set(id); if(n&&n.lv!=='y') descOf(id).forEach(set); save(); render(); }
});
document.addEventListener('submit',async ev=>{
  const f=ev.target.closest('form[data-form]'); if(!f) return; ev.preventDefault();
  if(ymdHalf(f)) return;
  const fd=new FormData(f); [...fd.keys()].filter(k=>k.endsWith('_h')).forEach(k=>{ const b=k.slice(0,-2); if(!fd.has(b)) fd.set(b, fd.get(k)?fd.get(k)+':'+(fd.get(b+'_m')||'00'):''); }); /* 時・分を選ぶ形（timeSel）を「時刻」1つにまとめて渡す */
  const fn=FORMS[f.dataset.form]; if(fn) await fn(f,fd);
});

const ACTS={
  srfont:()=>{ UI.setOpen=new Set(['look']); go('settings'); setTimeout(()=>{ const r=document.querySelector('input[name=font]'); r&&r.closest('.sec').scrollIntoView({block:'center'}); },60); },
  nearopen:()=>{ UI.nearOpen=!UI.nearOpen; render(); },
  setdata:()=>{ UI.setOpen=new Set(['data']); go('settings'); setTimeout(()=>{ const d=document.querySelector('details.setgrp[data-g=data]'); if(d){ d.open=true; d.scrollIntoView({block:'start'}); } },60); },
  back:()=>back(),
  open:(el,d)=>openNode(d.id),
  gedit:()=>{UI.editGrid=!UI.editGrid; render();},
  gotoedit:()=>{UI.editGrid=true; go('home');},
  gmove:(el,d)=>{const i=+d.i,j=i+(+d.d); const g=S.set.grid; while(g.length<9) g.push(''); if(j<0||j>8) return; [g[i],g[j]]=[g[j],g[i]]; save(); render();},
  gpick:(el,d)=>{UI.tsSel=null; UI.editGrid=false; go('topset');},
  gset:(el,d)=>{const g=S.set.grid; while(g.length<9) g.push(''); g[+d.i]=d.id; save(); toast(d.id?'置きました':'空にしました'); UI.editGrid=true; stack=['home']; go('home',true);},
  daycat:(el,d)=>{UI.dayCat=d.c; render();},
  calcat:(el,d)=>{UI.calCat=d.c; render();},
  pcat:(el,d)=>{UI.pCat=d.c; render();},
  plbig:(el,d)=>{UI.plG='';UI.plBig=d.c; render();},
  shoptab:(el,d)=>{UI.shopTab=d.c; render();},
  memosrc:(el,d)=>{UI.memoSrc=d.c; render();},
  tooltab:(el,d)=>{UI.toolTab=d.c; render();},
  explain:(el,d)=>{const t=(d.k==='jp'?HOL_EXPLAIN:CN_EXPLAIN)[d.n]||''; sheet(`${d.k==='jp'?'🎌':'🇨🇳'} ${h(d.n)}`,`<p style="font-size:1.1rem">${h(t||'説明はまだありません。')}</p>`);},
  evdel2:(el,d)=>{ const e=S.events.find(x=>x.id===d.id); if(!e) return; askDel(e.rep?'くり返しの予定「'+h(e.title)+'」を<br>すべて削除しますか？':'予定「'+h(e.title)+'」を<br>削除しますか？',()=>{ S.events=S.events.filter(x=>x.id!==d.id); save(); toast('🗑 削除しました'); render(); }); },
  delev:(el,d)=>askDel('この予定を<br>削除しますか？',()=>{ if(typeof gDelOne==='function') gDelOne(S.events.find(e=>e.id===d.id)); S.events=S.events.filter(e=>e.id!==d.id); save(); toast('予定を削除しました'); UI.confirm=''; back(); }),
  delperson:(el,d)=>askDel('この人を<br>削除しますか？',()=>{ S.people=S.people.filter(p=>p.id!==d.id); S.events.forEach(e=>{if(e.people)e.people=e.people.filter(x=>x!==d.id);}); save(); toast('削除しました'); stack=['home']; go('people',false); }),
  delplace:(el,d)=>askDel('このお店（場所）を<br>施設帳から外しますか？',()=>{ S.places=S.places.filter(p=>p.id!==d.id); S.events.forEach(e=>{if(e.placeId===d.id){e.place=e.place||'';e.placeId='';}}); save(); toast('削除しました'); stack=['home']; go('places',false); }),
  delpcat:(el,d)=>{ const c=S.set.pcats[+d.i]; if(!c||c.id==='other') return; S.set.pcats.splice(+d.i,1); S.people.forEach(p=>{p.cats=(p.cats||[]).filter(x=>x!==c.id);}); save(); render(); },
  evwith:(el,d)=>{ go('evnew/'+today()); setTimeout(()=>{const c=$(`input[name=people][value="${d.id}"]`); if(c) c.checked=true;},0); },
  evat:(el,d)=>{ go('evnew/'+today()); setTimeout(()=>{const s=$('#ev-pid'); if(s) s.value=d.id;},0); },
  addgenre:()=>{ const inp=$('#pl-newg'); const v=inp.value.trim(); if(!v) return; let bigs=$$('#pl-big input:checked').map(x=>x.value); if(!bigs.length){ const o=$('#pl-big input[value="その他"]'); if(o) o.checked=true; bigs=['その他']; }
    const exists=PLACE_BIG.some(b=>Object.values(genresOf(b)).flat().includes(v));
    if(!exists){ const b=bigs[0]; S.set.genres[b]=S.set.genres[b]||[]; S.set.genres[b].push(v); save(); toast('「'+v+'」を「'+b+'」に足しました'); }
    const sel=[...new Set($$('#pl-genre input:checked').map(x=>x.value).concat(v))]; inp.value=''; $('#pl-genre').innerHTML=genreChips(bigs,sel); },
  plg:(el,d)=>{ UI.plG=d.c; render(); },
  plfav:(el,d)=>{ const p=S.places.find(x=>x.id===d.id); if(!p) return; p.often=!p.often; save(); render(); toast(p.often?'⭐ よく行く店にも入れました（施設帳にも入っています）':'よく行く店から外しました（施設帳には残っています）'); },
  plmode:(el,d)=>{ UI.plMode=d.c; UI.plQ=''; UI.plK=''; render(); if(d.c==='name') setTimeout(()=>{const q=$('#plq'); if(q) q.focus();},50); },
  plk:(el,d)=>{ UI.plK=UI.plK===d.c?'':d.c; if(UI.plK) UI.plCatOpen=false; if(UI.plK){ const u=S.set.plKUse=S.set.plKUse||{}; u[d.c]=(u[d.c]||0)+1; save(); } render(); },
  plcat:(el,d)=>{ UI.plCat=UI.plCat===d.c?'':d.c; render(); },
  plmin:(el,d)=>{ UI.plMin=+d.c||0; $('#pllist').innerHTML=placeList(); $$('[data-act=plmin]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c===UI.plMin))); },
  plked:()=>{ UI.plKEd=!UI.plKEd; render(); },
  plkdel:(el,d)=>{ S.set.plKeys=plKeys().filter(k=>k!==d.c); if(UI.plK===d.c) UI.plK=''; save(); render(); },
  plkadd:()=>{ const v=(($('#plk-sel')||{}).value||(($('#plk-in')||{}).value||'').trim()); if(!v) return toast('種類を選ぶか、ことばを書いてください'); const ks=plKeys(); if(!ks.includes(v)) S.set.plKeys=[...ks,v]; save(); render(); toast('「'+v+'」を足しました'); },
  opening:()=>playOpening(),
  menu:()=>{ $('.sheet-bg')?.remove(); go('menu'); },
  menusheet:()=>{ const bg=sheet('メニュー',`<div class="grid menu">${menuCells()}</div>
    <div class="btns" style="margin-top:10px"><button class="btn plain" data-go="search/">🔍 探す</button><button class="btn plain" data-go="people">📇 人物帳</button><button class="btn plain" data-go="places">🏢 施設帳</button><button class="btn plain" data-go="settings">⚙️ 設定</button><button class="btn plain" data-go="guide">📖 使い方</button></div>`);
    bg.querySelectorAll('[data-act=open],[data-go]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>bg.remove(),0))); },
  plall:()=>{ UI.plArea=''; render(); },
  plnear:async()=>{ if(UI.plNear){UI.plNear=null; UI.plArea='home'; render(); return;}
    if(!navigator.geolocation){ toast('この画面では今いる場所が使えません'); return; }
    toast('今いる場所を調べています…');
    navigator.geolocation.getCurrentPosition(async pos=>{ UI.plNear={lat:pos.coords.latitude,lon:pos.coords.longitude}; UI.plArea=''; render();
      const need=S.places.filter(p=>p.lat==null&&p.addr).slice(0,30); let ch=0;
      for(const p of need){ const g=await geocode(p.addr); if(g){p.lat=g.lat;p.lon=g.lon;ch++;} }
      if(ch){ save(); if(UI.plNear) render(); } },
      ()=>toast('今いる場所を使えませんでした。スマホの位置情報をオンにしてください'),{timeout:10000,maximumAge:60000}); },
  plhere:()=>{ if(!navigator.geolocation){ toast('この画面では今いる場所が使えません'); return; }
    navigator.geolocation.getCurrentPosition(pos=>{ $('[name=lat]').value=pos.coords.latitude.toFixed(6); $('[name=lon]').value=pos.coords.longitude.toFixed(6); $('#pl-pos').textContent='📍 今いる場所を位置にしました（登録すると保存）'; },()=>toast('今いる場所を使えませんでした'),{timeout:10000}); },
  qmemo:()=>quickMemo(),
  /* 下の帯の「メモ」：どのメモにするか選ぶ（11/30、12/3 右下の丸いボタンはやめて下の帯に一本化） */
  memopick:()=>{ const cc=curCat();
    sheet('✏️ メモ',`<div class="memohub">
      <button class="mhb" data-act="qmemo"><span class="em">✏️</span><b>さらっとメモ</b><small>思いついたことを、すぐ書く</small></button>
      ${speechOK()?'<button class="mhb" data-act="qmemomic"><span class="em">🎤</span><b>話して書く</b><small>声でメモする</small></button>':''}
      <button class="mhb" data-act="mpgo" data-c="memoedit/new"><span class="em">📝</span><b>長いメモ</b><small>大きい画面で書く</small></button>
      <button class="mhb box" data-act="mpgo" data-c="memobox"><span class="em">🗃️</span><b>メモ保管庫</b><small>整理していないメモ</small></button></div>
      ${cc?`<button class="row" data-act="mpgo" data-c="kiroku/${encodeURIComponent(cc)}"><span class="em">📒</span><span class="t"><b>${h(cc)}記録帳</b><span>いま開いているカテゴリーの記録帳</span></span><span class="badge ok">使える</span><span class="go">›</span></button>`:''}`); },
  mpgo:(el,d)=>{ $('.sheet-bg')?.remove(); go(d.c); },
  otasuke:()=>otasuke(),
  evsp:()=>{ const o=$('#ev-sp'); if(o){ o.hidden=false; o.scrollTop=0; } },
  evspok:()=>{ const o=$('#ev-sp'); if(!o) return; o.hidden=true; const f=o.closest('form');
    const t=f&&f.querySelector('[name=top]')?.checked, a=f&&f.querySelector('[name=alon]')?.checked, c=f&&f.querySelector('[name=cd]')?.checked;
    const sm=$('#ev-spsum'); if(sm) sm.textContent=[t?'⭐ 大事な予定':'',a?'🔔 音で知らせる':'',c?'⏳ あと○日':''].filter(Boolean).join('・')||'押すと、特別な設定ができます';
    $('.evspbtn')?.scrollIntoView({block:'center'}); },
  qmemomic:()=>{ quickMemo(); setTimeout(()=>{ const ta=$('#qm-text'); if(ta) listen(t=>{ ta.value+=(ta.value?'\n':'')+t; ta.focus(); }); },150); },
  det:(el,d)=>{ UI.det=UI.det||{}; UI.det[d.c]=!UI.det[d.c]; render(); },
  /* 119・110は間違い防止で2回たずねてからつなぐ */
  emcall:(el,d)=>{ const n=d.n, what=n==='119'?'救急・火事':'事件・事故'; const box=$('.sheet .list'); if(!box) return;
    box.innerHTML=`<div class="emconf"><p class="emq">${n}番（${what}）に<br>電話しますか？</p><div class="btns"><button class="btn big red" data-act="emcall2" data-n="${n}">はい</button><button class="btn plain big" data-act="emno">やめる</button></div></div>`; },
  /* 2回目は場所も形も変えて、画面いっぱいの「最後の確認」にする（同じ所を2回押してつながらないように） */
  emcall2:(el,d)=>{ const n=d.n, what=n==='119'?'救急・火事':'事件・事故'; $('.sheet-bg')?.remove();
    const ov=document.createElement('div'); ov.className='emfinal'; ov.setAttribute('role','alertdialog');
    ov.innerHTML=`<div class="emf-top"><div class="emf-warn">⚠ 最後の確認</div><p class="emf-q">本当に<br><b>${n}番（${what}）</b>に<br>電話をかけますか？</p><p class="emf-s">押すと、すぐに電話がつながります。</p></div>
      <button class="btn big plain emf-no" data-act="emno">✕ やめる（かけない）</button>
      <div class="emf-bottom"><a class="btn big red emf-call" href="tel:${n}" aria-disabled="true">📞 ${n}番に電話する</a><p class="emf-s">ボタンは少しすると押せるようになります</p></div>`;
    document.body.appendChild(ov); const a=ov.querySelector('.emf-call'); a.addEventListener('click',e=>{ if(a.getAttribute('aria-disabled')==='true') e.preventDefault(); });
    setTimeout(()=>{ a.setAttribute('aria-disabled','false'); const p=ov.querySelector('.emf-bottom .emf-s'); if(p) p.textContent='まちがいなければ、押してください'; },1500); },
  emno:()=>{ $('.sheet-bg')?.remove(); $('.emfinal')?.remove(); otasuke(); },
  tmadd:(el,d)=>{ if(T.timerRun) T.timerEnd+=(+d.s)*1000; else T.timerLeft+=(+d.s)*1000; render(); },
  tmgo:()=>{ if(T.timerRun){T.timerLeft=T.timerEnd-Date.now();T.timerRun=false;} else if(T.timerLeft>0){T.timerEnd=Date.now()+T.timerLeft;T.timerRun=true;} else toast('先に時間を足してください'); render(); },
  tmreset:()=>{T.timerRun=false;T.timerLeft=0;render();},
  swgo:()=>{ if(T.swRun){T.swAcc+=Date.now()-T.swStart;T.swRun=false;} else {T.swStart=Date.now();T.swRun=true;} render(); },
  swlap:()=>{ if(T.swRun){T.laps.unshift(swNow()); render();} },
  swreset:()=>{T.swRun=false;T.swAcc=0;T.laps=[];render();},
  ck:(el,d)=>{
    const k=d.k; const D=$('#calcD'); const R=$('#splitR'); if(R) R.textContent='';
    try{
      if(k==='C') T.calc='';
      else if(k==='=') T.calc=String(calcEval(T.calc||'0'));
      else if(k==='tax10'||k==='tax8'){ const v=calcEval(T.calc||'0'); T.calc=String(Math.floor(v*(k==='tax10'?1.1:1.08))); }
      else if(k==='split'){ const v=calcEval(T.calc||'0'); const n=Math.max(1,+$('#wkp').value||1); T.calcPeople=n; const per=Math.ceil(v/n/100)*100; T.calc=String(per); if(R) R.textContent=`${v.toLocaleString()}円を${n}人で：1人${per.toLocaleString()}円（集めると${(per*n).toLocaleString()}円、${(per*n-v).toLocaleString()}円あまり）`; }
      else T.calc+=k;
    }catch(e){ T.calc=''; toast('式が正しくありません'); }
    D.textContent=T.calc||'0';
  },
  /* 12/21 本人「今いる場所が反応しない」→ 調べている間も表示を出し、天気の読み込み中でも必ず読み直す。断られたときは直し方を言う */
  wxhere:()=>{ if(!navigator.geolocation){toast('この画面では今いる場所が使えません');return;}
    toast('📍 今いる場所を調べています…（数秒かかります）');
    navigator.geolocation.getCurrentPosition(async p=>{S.set.wx={name:'今いる場所',lat:+p.coords.latitude.toFixed(2),lon:+p.coords.longitude.toFixed(2)}; S.cache.wxErr=0; save(); render();
      const nm=await placeName(S.set.wx.lat,S.set.wx.lon); if(nm){ S.set.wx.name=nm; S.set.wx.here=1; save(); render(); }
      for(let k=0;k<40&&wxLoading;k++) await new Promise(r=>setTimeout(r,250));
      const d=await loadWx(true); render(); toast(d?'✅ '+(nm?nm+'（今いる場所）':'今いる場所')+'の天気にしました':'場所は変えましたが、天気を読み込めませんでした。電波のある所で「最新情報に更新」を押してください');},
      e=>{render();toast(e&&e.code===1?'位置情報が許可されていません。スマホの設定で、位置情報をオンにし、BOOTIN（Chrome）に位置情報を許可してください':'今いる場所が分かりませんでした。少し待ってもう一度押すか、一覧から選んでください');},{timeout:15000,maximumAge:300000}); },
  bosaireload:()=>{ S.cache.bosaiErr=0; if(bosaiLoading) return; loadBosai(true).then(()=>render()).catch(()=>render()); render(); },
  wxreload:()=>{ S.cache.wxErr=0; S.cache.wx=null; render(); loadWx(true).then(()=>render()); },
  featall:()=>{ S.set.off={}; save(); render(); toast('すべて表示しました'); },
  featimpl:()=>{ const off={}; for(const id in NODES){ const n=NODES[id]; if(n.lv==='y'&&!hasImpl(id)&&!LOCKED.has(id)) off[id]=true; if(n.lv!=='y'&&!hasImpl(id)&&!LOCKED.has(id)) off[id]=true; } S.set.off=off; save(); render(); toast('使える機能だけにしました'); },
  export:()=>ACTS.bkdl(),
  exportcopy:async()=>{ const o={...S,cache:{}}; delete o.vault; const txt=JSON.stringify(o); try{ await navigator.clipboard.writeText(txt); toast('コピーしました。メモ帳などに貼って保存してください'); }catch(e){ const t=$('#imp-text'); t.value=txt; t.select(); toast('下の欄に出しました。全部選んでコピーしてください'); } },
  importtext:()=>doImport($('#imp-text').value),
  sample:()=>{ addSample(); toast('見本を入れました'); render(); },
  unsample:(el)=>{ if(!sure(el,'見本のデータを<br>削除しますか？<br><small>自分で入れたものは消えません</small>')) return; S.people=S.people.filter(p=>!p.sample); S.places=S.places.filter(p=>!p.sample); S.events=S.events.filter(p=>!p.sample); S.memos=S.memos.filter(p=>!p.sample); S.meds=(S.meds||[]).filter(p=>!p.sample); S.gomi=(S.gomi||[]).filter(p=>!p.sample); save(); toast('見本を削除しました'); render(); },
  wipe:()=>{ if(UI.confirm!=='wipe'){UI.confirm='wipe'; render(); return;} if(typeof bkSnapPre==='function') bkSnapPre(); S=fresh(); save(); UI.confirm=''; toast('すべて削除しました'); stack=['home']; go('home',true); },
  topcal:(el,d)=>{S.set.topCal=d.c; UI.topYm=''; save(); render();},
  topym:(el,d)=>{UI.topYm=d.ym; render();},
  closesheet:()=>{ const s=$('.sheet-bg'); if(s) s.remove(); },
  qphoto:async()=>{},
};
function doImport(txt){
  try{ const j=JSON.parse(txt); if(!j||!j.v||!j.set) throw 0; if(typeof bkSnapPre==='function') bkSnapPre(); const ph=j._photos, fl=j._files; delete j._files; if(j._bk&&j._bk.at) j.set.lastBackup=j._bk.at.slice(0,10); delete j._photos; delete j._bk; delete j.vault; S=j; const f=fresh(); for(const k in f) if(S[k]===undefined) S[k]=f[k]; save();
    if(ph&&ph.length&&typeof bkRestorePhotos==='function'){ bkRestorePhotos(ph).then(n=>toast('読み込みました（写真'+n+'枚も戻しました）')); } else toast('読み込みました');
    if(fl&&fl.length) bkRestoreFiles(fl).then(n=>toast('録音・書類'+n+'件も戻しました'));
    stack=['home']; go('home',true); }
  catch(e){ toast('読み込めませんでした。BOOTINで書き出したものか確かめてください'); }
}

const FORMS={
  event:(f,fd)=>{
    const id=f.dataset.id; const e=id?S.events.find(x=>x.id===id):{id:uid()};
    const tm=k=>fd.get(k+'_h')?fd.get(k+'_h')+':'+fd.get(k+'_m'):'';
    Object.assign(e,{title:fd.get('title').trim(),date:fd.get('date'),time:fd.get('tmode')==='set'?tm('time'):'',etime:fd.get('tmode')==='set'&&tm('time')?tm('etime'):'',tmode:fd.get('tmode')==='unknown'?'unknown':'',cat:fd.get('cat')||'other',rep:fd.get('rep')||'',until:fd.get('rep')?(fd.get('until')||''):'',cd:!!fd.get('cd'),end:!fd.get('rep')&&fd.get('end')>fd.get('date')?fd.get('end'):'',placeId:fd.get('placeId')||'',place:fd.get('place').trim(),people:fd.getAll('people'),memo:fd.get('memo').trim(),top:!!fd.get('top'),alarm:fd.get('alon')?(fd.get('alarm')||'0'):''});
    if(!id) S.events.push(e);
    const more=id?[]:fd.getAll('multi').filter(d=>d&&d!==e.date); for(const d of more) S.events.push({...JSON.parse(JSON.stringify(e)),id:uid(),date:d,end:'',rep:'',until:''});
    if(typeof gPushOne==='function') gPushOne(e);
    save(); toast(f.dataset.id?'✅ 予定を直しました':more.length?`✅ 予定を登録しました（ほか${more.length}日にも）`:'✅ 予定を登録しました'); stack=['home']; go('day/'+e.date,true);
  },
  person:(f,fd)=>{
    const id=f.dataset.id; const p=id?S.people.find(x=>x.id===id):{id:uid(),log:[]};
    let bday=fd.get('bday')||''; if(bday&&fd.get('noyear')) bday='0000'+bday.slice(4);
    Object.assign(p,{name:fd.get('name').trim(),kana:fd.get('kana').trim(),cats:fd.getAll('cats'),photo:fd.get('photo')||'',
      phones:[0,1,2,3].map(i=>({label:fd.get('pl'+i).trim(),num:fd.get('pn'+i).trim()})),emails:[fd.get('m0').trim(),fd.get('m1').trim()].filter(Boolean),
      zip:fd.get('zip').trim(),addr:fd.get('addr').trim(),bday,blood:fd.get('blood'),line:fd.get('line').trim(),fb:fd.get('fb').trim(),wechat:fd.get('wechat').trim(),fav:!!fd.get('fav'),
      kei:fd.get('kei'),ren:[0,1,2,3,4].map(i=>({n:fd.get('rn'+i).trim(),k:fd.get('rk'+i)})).filter(x=>x.n),co:fd.get('co').trim(),cozip:fd.get('cozip').trim(),coaddr:fd.get('coaddr').trim(),to:fd.get('to')});
    if(!id) S.people.push(p); save(); toast('登録しました'); go('person/'+p.id,true);
  },
  place:(f,fd)=>{
    const id=f.dataset.id; const p=id?S.places.find(x=>x.id===id):{id:uid(),log:[]};
    const oldAddr=p.addr; Object.assign(p,{name:fd.get('name').trim(),big:fd.getAll('big'),genre:[...new Set(fd.getAll('genre'))],addr:fd.get('addr').trim(),pref:fd.get('pref')||prefOf(fd.get('addr')),city:(fd.get('city')||'').trim()||cityOf(fd.get('addr')),tel:fd.get('tel').trim(),off:fd.getAll('off').map(Number),hp:fd.get('hp').trim(),hours:fd.get('hours').trim(),score:+fd.get('score')||0,often:!!fd.get('often'),want:!!fd.get('want'),silver:!!fd.get('silver')});
    const la=fd.get('lat'), lo=fd.get('lon');
    if(la&&lo){ p.lat=+la; p.lon=+lo; } else if(p.addr!==oldAddr){ delete p.lat; delete p.lon; }
    if(!p.big.length) p.big=['その他'];
    if(p.addr&&p.lat==null){ geocode(p.addr).then(g=>{ if(g){ p.lat=g.lat; p.lon=g.lon; save(); } }); }
    if(!id) S.places.push(p); save(); toast(id?'直しました':'✅ 登録しました'); go('place/'+p.id,true);
  },
  log:(f,fd)=>{
    const txt=(fd.get('text')||'').trim(); if(!txt) return;
    const arr=f.dataset.kind==='person'?S.people:S.places; const o=arr.find(x=>x.id===f.dataset.id); if(!o) return;
    o.log=o.log||[]; const now=new Date(); o.log.push({d:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes()),text:txt,met:!!fd.get('met')}); save(); render(); toast('書き足しました');
  },
  pcats:(f,fd)=>{
    S.set.pcats.forEach((c,i)=>{ const n=(fd.get('n'+i)||'').trim(); if(n&&c.id!=='other') c.name=n; c.color=+fd.get('c'+i); });
    const nn=(fd.get('newname')||'').trim(); if(nn){ const used=S.set.pcats.map(c=>c.color); S.set.pcats.splice(S.set.pcats.length-1,0,{id:uid(),name:nn,color:[0,1,2,3,4,5,6,7,8].find(x=>!used.includes(x))??0}); }
    save(); toast('登録しました'); render();
  },
  search:(f,fd)=>go('search/'+encodeURIComponent((fd.get('q')||'').trim()),true),
  dest:(f,fd)=>{ const n=fd.get('name').trim(), a=fd.get('addr').trim(); if(!n||!a){ toast('名前と住所を入れてください'); return; } destSave(fd.get('id'),n,a); },
  homeaddr:(f,fd)=>{ const a=fd.get('addr').trim(); if(!a){ toast('住所を入れてください'); return; } S.set.home=Object.assign({},S.set.home||{},{addr:a}); save(); $('.sheet-bg')?.remove(); toast('🏠 自宅を登録しました'); render(); },
  otasuke:(f,fd)=>{ S.set.home={addr:fd.get('addr').trim(),tel:fd.get('tel').trim(),telName:fd.get('telName').trim()}; save(); toast('登録しました'); back(); },
  me:(f,fd)=>{ for(const [k,v] of fd.entries()) S.set.me[k]=String(v).trim(); const me=S.set.me; if(me.tels&&me.tels.length){ if(me.tel) me.tels[0]=me.tel; else me.tels.shift(); } UI.meEdit=false; save(); toast('保存しました'); render(); window.scrollTo(0,0); },
  qmemo:(f,fd)=>{
    const txt=(fd.get('text')||'').trim(); const ph=fd.get('photo')||''; if(!txt&&!ph){toast('なにか書いてください');return;}
    const now=new Date(); S.memos.push({id:uid(),t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes()),text:txt,photo:ph,from:f.dataset.from||'',title:String(fd.get('title')||'').trim(),cat:fd.get('cat')||'',...(f.dataset.kid?{kid:f.dataset.kid}:{})}); save();
    $('.sheet-bg')?.remove(); toast('メモ保管庫に入れました'); if(['memo','memobox'].includes(cur())||f.dataset.kid) render();
  }
};

Object.assign(ACTS,MED_ACTS); Object.assign(FORMS,MED_FORMS);
/* 下から出る窓 */
function sheet(title,body){
  $('.sheet-bg')?.remove();
  const bg=document.createElement('div'); bg.className='sheet-bg';
  bg.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${h(title.replace(/<[^>]+>/g,''))}"><h2>${title}<button class="ib ghost x" data-act="closesheet" aria-label="閉じる">✕</button></h2>${body}</div>`;
  if(S.set.mode!=='elder') kanjiText(bg); else eldModeWords(bg);
  bg.addEventListener('click',e=>{ if(e.target===bg) bg.remove(); });
  document.body.appendChild(bg); return bg;
}
function pageTitle(){ const h1=$('main h1'); return h1?h1.textContent:'ホーム'; }
function quickMemo(o){
  o=o||{}; const from=o.from||pageTitle();
  const cc=curCat();
  const bg=sheet('✏️ さらっとメモ',`<form data-form="qmemo" data-from="${h(from)}" data-kid="${h(o.kid||'')}">
    <div class="qmrow"><input name="title" placeholder="題名（なくてもよい）" aria-label="題名"><select name="cat" data-mcat="${h(cc)}" aria-label="カテゴリー"><option value="">未分類</option>${catOpts(cc)}</select></div>${catNewRow()}
    <textarea class="search" name="text" id="qm-text" style="min-height:150px" placeholder="思いついたことを、なんでも"></textarea>
    <div class="photo-pick" style="margin-top:8px"><label class="phslot" for="qm-file" style="min-height:52px"><span class="phtap">📷 枠を押して写真を入れる</span></label><input type="file" id="qm-file" accept="image/*" hidden><input type="hidden" name="photo" id="qm-photo"><span id="qm-prev" class="small muted"></span></div>
    <p class="small muted" style="margin:6px 0 0">「${h(from)}」で書いた印が付きます。急ぐときは題名もカテゴリーもなしで大丈夫。メモは「メモ保管庫」に入ります。あとで記録帳に整理できます。</p>
    <div class="btns"><button class="btn" type="submit">登録する</button></div></form>`);
  const fi=$('#qm-file',bg); fi.addEventListener('change',async()=>{ const f=fi.files[0]; if(!f) return; try{ const d=await readPhoto(f,900); $('#qm-photo',bg).value=d; $('#qm-prev',bg).innerHTML=`<img src="${d}" alt="" style="height:60px;border-radius:8px">`; }catch(e){ toast('写真を読み込めませんでした'); } });
  setTimeout(()=>{try{$('#qm-text',bg).focus();}catch(e){}},50);
}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
/* おたすけに並べる家族の電話：家族の名簿・子ども・連絡網（famAll）と、人物帳で「家族」の人。同じ番号は1回だけ */
function otasukeFam(hm){
  const num=t=>String(t||'').replace(/[^\d+]/g,''), seen=new Set(), names=new Set(), out=[];
  if(hm.tel) seen.add(num(hm.tel));
  const put=(name,tel,p)=>{ const n=num(tel); if(!n||seen.has(n)) return; seen.add(n); names.add(famKey(name)); out.push({name,tel,p}); };
  for(const x of famAll()) put(x.name,x.tel||x.tel2,S.people.find(p=>p.id===x.personId)||famFind(S.people,x.name));
  for(const p of S.people) if((p.cats||[]).includes('c1')&&!names.has(famKey(p.name))) put(p.name,((p.phones||[]).find(x=>x.num)||{}).num,p);
  return out;
}
function otasuke(){
  const hm=Object.assign({},S.set.home||{},{addr:homeAddr()}); const fam=otasukeFam(hm);
  sheet('🆘 おたすけ',`<div class="list">
    <div class="emrow"><button class="bigbtn red" data-act="emcall" data-n="119"><span class="em">🚑</span><span>119番<small>救急・火事</small></span></button><button class="bigbtn red" data-act="emcall" data-n="110"><span class="em">🚓</span><span>110番<small>事件・事故</small></span></button></div>
    <a class="bigbtn" href="https://www.google.com/maps/@?api=1&map_action=map" target="_blank" rel="noopener"><span class="em">📍</span><span>ここはどこ？<small>地図で今いる場所を見る</small></span></a>
    ${hm.addr?`<a class="bigbtn" href="${naviUrl(hm.addr)}" target="_blank" rel="noopener"><span class="em">🏠</span><span>自宅へ道案内<small>${h(hm.addr)}</small></span></a>`:`<button class="bigbtn" data-go="otasukeset"><span class="em">🏠</span><span>自宅へ道案内<small>まだ自宅の住所がありません。押して入れてください</small></span></button>`}
    ${hm.tel?`<a class="bigbtn" href="${telHref(hm.tel)}"><span class="em">📞</span><span>${h(hm.telName||'家族')}へ電話<small>${h(hm.tel)}</small></span></a>`:''}
    ${fam.map(x=>`<a class="bigbtn" href="${telHref(x.tel)}">${x.p?face(x.p,44):'<span class="em">📞</span>'}<span>${h(x.name)}へ電話<small>${h(x.tel)}</small></span></a>`).join('')}
    ${!hm.tel&&!fam.length?`<button class="bigbtn" data-go="otasukeset"><span class="em">📞</span><span>家族へ電話<small>まだ電話番号がありません。押して入れてください</small></span></button>`:''}
    <button class="bigbtn" data-go="me"><span class="em">🪪</span><span>緊急時カード<small>まわりの人に見せる</small></span></button>
    <a class="bigbtn red" href="tel:188"><span class="em">☎️</span><span>188（消費者ホットライン）<small>あやしい電話・契約で困ったとき</small></span></a>
  </div>`);
  $$('.sheet [data-go]').forEach(b=>b.addEventListener('click',()=>$('.sheet-bg')?.remove()));
}

/* 見本 */
function addSample(){
  const t=today(); const P=(o)=>({id:uid(),sample:true,log:[],phones:[],emails:[],cats:[],...o});
  const a=P({name:'見本 花子',kana:'みほん はなこ',cats:['c1'],phones:[{label:'携帯',num:'090-0000-0001'}],bday:'1958-'+t.slice(5),blood:'A',addr:'静岡県静岡市葵区追手町9-6',fav:true,log:[{d:t+'T09:00',text:'見本です。好きなもの：あんみつ、園芸',met:false}]});
  const b=P({name:'見本 一郎',kana:'みほん いちろう',cats:['c3','c4'],phones:[{label:'携帯',num:'090-0000-0002'}],bday:'0000-'+addDays(t,3).slice(5),fav:true});
  const c=P({name:'見本 三郎',kana:'みほん さぶろう',cats:['c5'],phones:[{label:'自宅',num:'054-000-0003'}]});
  S.people.push(a,b,c);
  const L=(o)=>({id:uid(),sample:true,log:[],genre:[],score:0,...o});
  const s1=L({name:'見本スーパー',big:['買い物'],genre:['スーパー'],addr:'静岡駅',pref:'静岡県',city:'静岡市',lat:34.9716,lon:138.389,often:true,score:7,silver:true,hours:'9:00〜21:00'});
  const s2=L({name:'見本歯科',big:['医療'],genre:['歯科'],addr:'静岡市役所',pref:'静岡県',city:'静岡市',lat:34.9756,lon:138.3828,tel:'054-000-0010',hours:'9:00〜18:00　木・日休み'});
  const s3=L({name:'見本食堂',big:['食事'],genre:['和食'],addr:'駿府城公園',pref:'静岡県',city:'静岡市',lat:34.9786,lon:138.383,want:true,score:10});
  const s4=L({name:'見本ラーメン',big:['食事'],genre:['ラーメン'],addr:'東京都千代田区丸の内1丁目',pref:'東京都',city:'千代田区',lat:35.681,lon:139.767,want:true,score:8});
  S.places.push(s1,s2,s3,s4);
  const E=(o)=>({id:uid(),sample:true,time:'',etime:'',rep:'',place:'',placeId:'',people:[],memo:'',...o});
  S.events.push(E({title:'歯医者（見本）',date:t,time:'10:30',etime:'11:00',cat:'health',placeId:s2.id,memo:'保険証を持っていく'}),
    E({title:'一郎さんと昼ごはん（見本）',date:addDays(t,2),time:'12:00',cat:'hobby',placeId:s3.id,people:[b.id]}),
    E({title:'会議（見本）',date:addDays(t,1),time:'14:00',etime:'15:00',cat:'work'}));
  S.meds=S.meds||[]; S.meds.push({id:uid(),sample:true,name:'血圧の薬（見本）',purpose:'血圧を下げる',dose:'1',unit:'錠',freq:'daily',days:[],every:2,slots:['b'],timing:'after',times:[],start:t,end:'',left:20,low:5,placeId:s2.id,photo:'',memo:''});
  S.memos.push({id:uid(),sample:true,t:t+'T08:00',text:'見本のメモ：牛乳と卵を買う',from:'ホーム'});
  S.gomi=S.gomi||[]; if(!S.gomi.length) S.gomi.push({id:uid(),sample:true,name:'燃えるゴミ（見本）',em:'🔥',type:'w',days:[parseD(t).getDay()]});
  save();
}

/* 削除の確かめ：大きな字で聞く（11/30 本人の指示） */
let DELFN=null;
function askDel(msg,fn){ DELFN=fn;
  sheet('🗑️ 削除の確認',`<div class="emconf"><p class="emq">${msg}</p><p class="small muted" style="margin:-6px 0 14px">削除すると元に戻せません。</p><div class="btns" style="justify-content:center"><button class="btn big red" data-act="delyes">削除する</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`); }
Object.assign(ACTS,{ delyes:()=>{ $('.sheet-bg')?.remove(); const f=DELFN; DELFN=null; if(f) f(); } });
/* 12/6 本人：ホームの写真は長押しでブラウザのメニュー（コピー・ダウンロード）を出さない */
document.addEventListener('contextmenu',ev=>{ if(ev.target.closest('.topimgb,.galph,.fxbig.pic,.fxphoto')) ev.preventDefault(); });
