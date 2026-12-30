/* ===== デザインモード「クールファッション」（12/2） =====
   見た目の土台はクラフトホワイト（data-style="white"）を使い、data-fx で色合いを変える。
   ホームの時計とカレンダーを、写真の入れられる大きな「ウィジェット」の形で見せる。写真はスマホの中だけ。 */
/* 12/3 本人：fashion の表示名は「クールファッション・アクア」（元ブルー）。12/2 本人：「クールファッション ブルー」（style=fashion）と「クールファッション セピア」（style=sepia）の2つに分けた */
const FX_EN={'私と家族':'FAMILY','健康':'HEALTH','生活管理':'LIFE','交友・アドレス':'FRIENDS','店・利用施設':'PLACES','おたのしみ':'FUN','NEWS・知識':'NEWS','ビジネス':'BUSINESS','設定・機能':'SETTINGS','カレンダー':'CALENDAR','1日のカード':'DAY CARD','ナビ':'NAVI','パスワード金庫':'VAULT','メモ帳':'NOTES','人物帳':'PEOPLE','施設帳':'PLACES','食事・買い物のお店':'SHOPS','ゴミ出し':'GARBAGE','天気':'WEATHER','ゲーム':'GAMES','家計管理':'MONEY','お薬':'MEDICINE'};
function fxSet(){ return S.set.fx=S.set.fx||{tone:'aqua',pic:'',wall:'',noSample:false}; }
/* 自分の写真がなければ、色合いごとの見本の写真（自作）を使う */
function fxImg(k,tt){ const f=fxSet(), t=tt||fxTone(); return f[t+'_'+k]||(f.noSample?'':(FX_IMG[t+'_'+k]||'')); }
/* 12/6 本人：デザインモード「和風」（style=wafu, data-fx=wa）。色と背景は桜と和柄、ボタン配置は大きな日付・時計の枠と白い角丸のマス（本人の見本2枚） */
/* 12/6 本人：デザインモード「ギャル系」（style=gal, data-fx=gal）。淡いピンクのぼかし地の真ん中に、寂しげなぶーちん。ボタン配置はベージュの角丸の枠 */
const fxOn=()=>['fashion','sepia','wafu','gal'].includes(S.set.style);
const fxTone=()=>({sepia:'sand',wafu:'wa',gal:'gal'})[S.set.style]||'aqua';
const _fxRender=render; render=function(){
  _fxRender.apply(this,arguments);
  const root=document.documentElement;
  if(fxOn()){ const f=fxSet(); root.setAttribute('data-style','white'); root.setAttribute('data-fx',fxTone()); fxEnglish();
    const w=fxImg('wall'); if(w) root.style.setProperty('--fxwall',`url("${w}")`); else root.style.removeProperty('--fxwall');
    root.classList.toggle('fxwall',!!w); fxHands(); }
  else { root.removeAttribute('data-fx'); root.classList.remove('fxwall'); root.style.removeProperty('--fxwall'); }
  fxThemeColor();
};
/* スマホのいちばん上と下の帯の色（いつもは黄色）。クールファッションは濃い青／茶色に（12/2 本人） */
function fxThemeColor(){ const c=({fashion:'#1F4E66',sepia:'#4A3828',wafu:'#B8202A',gal:'#E59AB0',white:'#4A5638',black:'#3A3A3A',ladies:'#C2185B'})[S.set.style]||'#F6C915';
  let m=document.querySelector('meta[name="theme-color"]'); if(!m){ m=document.createElement('meta'); m.name='theme-color'; document.head.appendChild(m); }
  if(m.content!==c) m.content=c; document.documentElement.style.backgroundColor=S.set.style?c:''; document.documentElement.style.setProperty('--barc',c); }
function fxCal(){
  const t=today(); const [y,m]=t.split('-').map(Number); const first=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate();
  let c=''; for(let i=0;i<first;i++) c+='<span></span>';
  for(let d=1;d<=days;d++){ const s=`${y}-${pad(m)}-${pad(d)}`; c+=`<span class="${s===t?'td':''} ${itemsOn(s).length?'has':''}">${d}</span>`; }
  return `<button class="fxw fxcal" data-go="cal/${t.slice(0,7)}" aria-label="${m}月のカレンダー"><b class="mo">${['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][m-1]}</b><span class="wk">${'SMTWTFS'.split('').map(x=>`<i>${x}</i>`).join('')}</span><span class="ds">${c}</span></button>`;
}
function fxAna(){ return `<button class="fxw fxana" data-go="tools/clock" aria-label="時計">${fxAnaSvg()}</button>`; }
function fxAnaSvg(){
  const n=[...Array(12)].map((_,i)=>{ const a=(i+1)*Math.PI/6; return `<text x="${50+38*Math.sin(a)}" y="${50-38*Math.cos(a)+4}" text-anchor="middle">${i+1}</text>`; }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${n}<line id="fxHh" x1="50" y1="50" x2="50" y2="28"/><line id="fxHm" x1="50" y1="50" x2="50" y2="18"/><line id="fxHs" x1="50" y1="56" x2="50" y2="15"/><circle cx="50" cy="50" r="2.6"/></svg>`;
}
function fxHands(){ const now=new Date(), s=now.getSeconds(), mi=now.getMinutes()+s/60, ho=(now.getHours()%12)+mi/60;
  const set=(id,deg)=>{ const e=document.getElementById(id); if(e) e.setAttribute('transform',`rotate(${deg} 50 50)`); };
  set('fxHh',ho*30); set('fxHm',mi*6); set('fxHs',s*6); }
setInterval(()=>{ if(fxOn()) fxHands(); },1000);
function fxToday(){
  const t=today(); const its=itemsOn(t,undefined,'home').slice(0,3);
  const tt=it=>it.k==='ev'?`${it.e.time?it.e.time.replace(/^0/,''):'終日'}　${h(it.e.title)}`:it.k==='bd'?`🎂 ${h(it.p.name)}さんの誕生日`:h((it.a&&it.a.name)||'');
  return `<button class="fxw fxtoday" data-go="day/${t}"><b class="ttl">TODAY</b>${its.length?its.map(it=>`<span class="it">${tt(it)}</span>`).join(''):'<span class="it none">今日の予定はありません</span>'}</button>`;
}
/* 12/9 本人：アクアは上の写真の枠にカレンダーを入れない（下の小さいカレンダーと重なって無駄に見えるため。写真は上と下の2枚） */
function fxHero(){
  const f=fxSet(), t=today(), d=new Date(t+'T00:00'), pic=fxImg('pic');
  const lay2=(fxTone()==='sand'); const gal=fxTone()==='gal'; /* サンドは写真を真ん中にはさむ配置（12/2 本人） */
  const own=!!f[fxTone()+'_pic']; /* 12/9 本人：自分の写真を一度入れたら「✏️ 写真」の印は出さない（押せば直す画面が開く） */
  const mid=lay2&&pic?`<div class="fxw fxphoto" data-act="fxpicmenu" style="background-image:url('${pic}')">${own?'':'<span class="phedit">✏️ 写真</span>'}<span class="fxanaon" data-go="tools/clock" role="button" aria-label="時計">${fxAnaSvg()}</span><span class="fxdd">${pad(d.getDate())}</span><span class="fxmm">${['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][d.getMonth()]}<br>${['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][d.getDay()]}</span></div>`:'';
  const big=lay2||gal?'':pic;
  /* 12/6 本人：COOL GAL は 左に時計・真ん中に正方形のぶーちん（水彩のぼかしの絵）・右に自分の写真の枠 */
  const timg=S.set.topImg;
  const midG=gal?`<div class="galrow">${fxAna()}<div class="fxw fxphoto galpic" style="background-image:url('${pic}')" role="img" aria-label="ぶーちん"></div><button class="fxw galph" data-act="topimg" aria-label="写真の枠（押すと写真を入れられます）">${timg?`<img src="${timg}" alt="">`:'<span class="phtap">📷 枠を押して写真を入れる</span>'}</button></div>`:'';
  return `<div class="fxhero ${lay2?'lay2':''}">
  <div class="fxw fxbig ${big?'pic':''}" ${big?`data-act="fxpicmenu" style="background-image:url('${big}')"`:''}>
    <button class="fxclock" id="clockBox" data-go="tools/clock"><span class="t" id="clockT">--:--</span><span class="d">${['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]}, ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]} ${d.getDate()}</span><span class="k">${wareki(t)}・${rokuyo(t)}${holJP(t)?'・'+holJP(t):''}</span></button>
    ${fxTone()==='aqua'?'':fxCal()}
    ${own?'':`<button class="fxpic" data-act="fxpicmenu2" aria-label="この枠の写真（取り替える・色・外す）">✏️ 写真</button>`}
  </div>${mid}${midG}
  <div class="fxrow ${mid||gal?'two':''}">${mid||gal?'':fxAna()}${fxToday()}<label class="fxw fxcam" aria-label="カメラで撮る"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden><span class="em">📷</span><b>CAMERA</b></label></div>
  </div>`;
}
/* 写真は縮めてから入れる（スマホの保存場所を使いすぎないように） */
function fxShrink(file,max,cb){ const fr=new FileReader(); fr.onload=()=>{ const im=new Image(); im.onload=()=>{ const r=Math.min(1,max/Math.max(im.width,im.height)); const c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height); cb(c.toDataURL('image/jpeg',.78)); }; im.onerror=()=>toast('この写真は読めませんでした'); im.src=fr.result; }; fr.readAsDataURL(file); }
function vFxSet(arg){
  const f=fxSet();
  const T=['sand','aqua','wa','gal'].includes(arg)?arg:fxTone(); const TN={aqua:'クールファッション・アクア',sand:'クールファッション・セピア',wa:'クールなでしこ',gal:'COOL GAL'}; const pv=(k,lab,desc)=>{ const u=fxImg(k,T), fk=f[T+'_'+k]; return `<div class="fxsl"><div class="fxpv ${k}" ${u?`style="background-image:url('${u}')"`:''}>${u?(fk?'':'<span class="smp">見本</span>'):'写真なし'}</div><div class="t"><b>${lab}</b><span class="small muted">${desc}</span>
    <div class="btns"><label class="btn">📷 写真を選ぶ<input type="file" accept="image/*" data-act="fxfile" data-k="${k}" data-t="${T}" hidden></label>${fk?`<button class="btn plain" data-act="fxdel" data-k="${k}" data-t="${T}">外す</button>`:''}</div></div></div>` };
  return sub(TN[T]+'の写真',`
  <div class="chips">${[['aqua','💎 アクアの写真'],['sand','📸 セピアの写真'],['wa','🎎 なでしこの写真'],['gal','🎀 COOL GALの写真']].map(([k,n])=>`<button class="chip" aria-pressed="${T===k}" data-go-r="fxset/${k}">${n}</button>`).join('')}</div>
  ${fxTone()!==T||!fxOn()?`<div class="sec"><p class="small" style="margin:0 0 8px">ここでは「${TN[T]}」の写真を入れかえられます。</p><button class="btn" data-act="fxuse" data-c="${({aqua:'fashion',sand:'sepia',wa:'wafu',gal:'gal'})[T]}">${TN[T]}に切りかえる</button></div>`:''}
  <div class="sec"><h3>写真</h3><p class="small muted" style="margin:0 0 8px">お気に入りの写真を入れられます。写真はこのスマホの中だけに置かれます。</p>
    ${pv('pic',T==='sand'?'真ん中の写真':'大きい時計の後ろ',T==='sand'?'時計とカレンダーの下の枠に出ます':'ホームのいちばん上の大きな枠に出ます')}
    ${pv('wall','壁紙','画面全体のうしろに出ます')}
    <label class="ck" style="margin-top:6px"><input type="checkbox" data-act="fxsample" ${f.noSample?'':'checked'}> 自分の写真がないところは、見本の写真を使う</label></div>`,{crumb:'設定 › デザインモード'});
}
/* 12/6 本人：写真の入った枠を押すと「取り替える・色を変える・外す」（ホームの写真の枠と同じ形） */
function fxPicMenu(){ const T=fxTone(), f=fxSet(), own=f[T+'_pic'], u=fxImg('pic');
  sheet('🖼️ この枠の写真',`${u?`<img src="${u}" alt="" style="max-height:140px;max-width:100%;border-radius:12px;display:block;margin:0 auto 10px">`:''}${own?'':'<p class="small muted" style="margin:0 0 8px;text-align:center">今は見本の写真です。</p>'}
  <div class="btns" style="flex-direction:column"><label class="btn">📷 ${own?'ほかの写真に取り替える':'自分の写真を入れる'}<input type="file" accept="image/*" data-act="fxfile" data-k="pic" data-t="${T}" hidden></label>
  ${own?`<button class="btn plain" data-act="fxpictone">🎨 色を変える</button><button class="btn plain" style="color:var(--warn)" data-act="fxdel" data-k="pic" data-t="${T}">写真を外す（見本にもどす）</button>`:''}
  <button class="btn plain" data-go="fxset">壁紙も変える（写真の設定へ）</button></div>`); }
async function fxPicTone(){ const T=fxTone(), f=fxSet(), o=f[T+'_pic_o']||f[T+'_pic']; if(!o) return; f[T+'_pic_o']=o; const cur=f[T+'_pic_t']||'none';
  const pv=await Promise.all(TOPIMG_TONES.map(([k])=>topImgDraw(o,k)));
  sheet('🖼️ 写真の色を選ぶ',`<div class="tipal">${TOPIMG_TONES.map(([k,n],i)=>`<button class="tipc ${k===cur?'on':''}" data-act="fxpictc" data-c="${k}"><img src="${pv[i]}" alt="">${n}</button>`).join('')}</div>`); }
Object.assign(ACTS,{
  fxpicmenu2:()=>fxPicMenu(),
  fxpicmenu:(el,d,ev)=>{ if(ev&&ev.target.closest('.fxcal,.fxclock,.fxanaon')) return; fxPicMenu(); },
  fxpictone:()=>{ $('.sheet-bg')?.remove(); fxPicTone(); },
  fxpictc:async(el,d)=>{ const T=fxTone(), f=fxSet(), o=f[T+'_pic_o']; if(!o) return; f[T+'_pic']=await topImgDraw(o,d.c); f[T+'_pic_t']=d.c; save(); $('.sheet-bg')?.remove(); render(); toast('写真の色を変えました'); },
  fxdel:(el,d)=>{ const ff=fxSet(), kk=(d.t||fxTone())+'_'+d.k; ff[kk]=''; delete ff[kk+'_o']; delete ff[kk+'_t']; $('.sheet-bg')?.remove(); save(); toast('写真を外しました'); render(); },
  fxuse:(el,d)=>{ setStyle(['sepia','wafu','gal'].includes(d.c)?d.c:'fashion'); save(); toast(styleName()+'にしました'); render(); }
});
document.addEventListener('change',ev=>{ const el=ev.target;
  if(el.dataset.act==='fxsample'){ fxSet().noSample=!el.checked; save(); render(); }
  if(el.dataset.act==='fxfile'&&el.files&&el.files[0]){ const k=el.dataset.k; fxShrink(el.files[0],k==='wall'?1100:900,u=>{ const ff=fxSet(), kk=(el.dataset.t||fxTone())+'_'+k; ff[kk]=u; delete ff[kk+'_o']; delete ff[kk+'_t']; $('.sheet-bg')?.remove(); save(); toast('写真を入れました'); render(); }); }
});

/* ボタンの英語表記（押した先は今までと同じ） */
function fxEnglish(){ if(cur()!=='home') return;
  $$('#app .topnav .grid .cell .nm, #app .quick .qb span:not(.em)').forEach(n=>{ if(n.dataset.en) return; const ja=n.textContent.trim(), en=FX_EN[ja]; if(!en) return; n.dataset.en=1; n.innerHTML=`<b class="fxen">${en}</b><small class="fxja">${h(ja)}</small>`; }); }
/* 前の形（fashion＋サンド）から移す */
setTimeout(()=>{ try{ const f=S.set.fx; if(f&&S.set.style==='fashion'&&f.tone==='sand'){ setStyle('sepia'); save(); render(); } }catch(e){} },0);
