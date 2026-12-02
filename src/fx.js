/* ===== デザインのモード「クールファッション」（12/2） =====
   見た目の土台はクラフトホワイト（data-style="white"）を使い、data-fx で色合いを変える。
   トップの時計とカレンダーを、写真の入れられる大きな「ウィジェット」の形で見せる。写真はスマホの中だけ。 */
const FX_TONES=[['mono','モノトーン'],['aqua','アクア'],['sand','サンド']];
function fxSet(){ return S.set.fx=S.set.fx||{tone:'aqua',pic:'',wall:'',noSample:false}; }
/* 自分の写真がなければ、色合いごとの見本の写真（自作）を使う */
function fxImg(k){ const f=fxSet(); return f[k]||(f.noSample?'':(FX_IMG[(f.tone||'mono')+'_'+k]||'')); }
const fxOn=()=>S.set.style==='fashion';
const _fxRender=render; render=function(){
  _fxRender.apply(this,arguments);
  const root=document.documentElement;
  if(fxOn()){ const f=fxSet(); root.setAttribute('data-style','white'); root.setAttribute('data-fx',f.tone||'mono');
    const w=fxImg('wall'); if(w) root.style.setProperty('--fxwall',`url("${w}")`); else root.style.removeProperty('--fxwall');
    root.classList.toggle('fxwall',!!w); fxHands(); }
  else { root.removeAttribute('data-fx'); root.classList.remove('fxwall'); root.style.removeProperty('--fxwall'); }
};
function fxCal(){
  const t=today(); const [y,m]=t.split('-').map(Number); const first=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate();
  let c=''; for(let i=0;i<first;i++) c+='<span></span>';
  for(let d=1;d<=days;d++){ const s=`${y}-${pad(m)}-${pad(d)}`; c+=`<span class="${s===t?'td':''} ${itemsOn(s).length?'has':''}">${d}</span>`; }
  return `<button class="fxw fxcal" data-go="cal/${t.slice(0,7)}" aria-label="${m}月のカレンダー"><b class="mo">${['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][m-1]}</b><span class="wk">${'SMTWTFS'.split('').map(x=>`<i>${x}</i>`).join('')}</span><span class="ds">${c}</span></button>`;
}
function fxAna(){
  const n=[...Array(12)].map((_,i)=>{ const a=(i+1)*Math.PI/6; return `<text x="${50+38*Math.sin(a)}" y="${50-38*Math.cos(a)+4}" text-anchor="middle">${i+1}</text>`; }).join('');
  return `<button class="fxw fxana" data-go="tools/clock" aria-label="時計"><svg viewBox="0 0 100 100" aria-hidden="true">${n}<line id="fxHh" x1="50" y1="50" x2="50" y2="28"/><line id="fxHm" x1="50" y1="50" x2="50" y2="18"/><line id="fxHs" x1="50" y1="56" x2="50" y2="15"/><circle cx="50" cy="50" r="2.6"/></svg></button>`;
}
function fxHands(){ const now=new Date(), s=now.getSeconds(), mi=now.getMinutes()+s/60, ho=(now.getHours()%12)+mi/60;
  const set=(id,deg)=>{ const e=document.getElementById(id); if(e) e.setAttribute('transform',`rotate(${deg} 50 50)`); };
  set('fxHh',ho*30); set('fxHm',mi*6); set('fxHs',s*6); }
setInterval(()=>{ if(fxOn()) fxHands(); },1000);
function fxToday(){
  const t=today(); const its=itemsOn(t).slice(0,3);
  const tt=it=>it.k==='ev'?`${it.e.time?it.e.time.replace(/^0/,''):'終日'}　${h(it.e.title)}`:it.k==='bd'?`🎂 ${h(it.p.name)}さんの誕生日`:h((it.a&&it.a.name)||'');
  return `<button class="fxw fxtoday" data-go="day/${t}"><b class="ttl">TODAY</b>${its.length?its.map(it=>`<span class="it">${tt(it)}</span>`).join(''):'<span class="it none">今日の予定はありません</span>'}</button>`;
}
function fxHero(){
  const f=fxSet(), t=today(), d=new Date(t+'T00:00'), pic=fxImg('pic');
  const lay2=(f.tone==='sand'); /* サンドは写真を真ん中にはさむ配置（12/2 本人） */
  const mid=lay2&&pic?`<button class="fxw fxphoto" data-go="fxset" style="background-image:url('${pic}')" aria-label="写真を変える"><span class="fxdd">${pad(d.getDate())}</span><span class="fxmm">${['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][d.getMonth()]}<br>${['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][d.getDay()]}</span></button>`:'';
  const big=lay2?'':pic;
  return `<div class="fxhero ${lay2?'lay2':''}">
  <div class="fxw fxbig ${big?'pic':''}" ${big?`style="background-image:url('${big}')"`:''}>
    <button class="fxclock" id="clockBox" data-go="tools/clock"><span class="t" id="clockT">--:--</span><span class="d">${['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]}, ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]} ${d.getDate()}</span><span class="k">${wareki(t)}・${rokuyo(t)}${holJP(t)?'・'+holJP(t):''}</span></button>
    ${fxCal()}
    <button class="fxpic" data-go="fxset" aria-label="写真と色合いを変える">🖼️</button>
  </div>${mid}
  <div class="fxrow">${fxAna()}${fxToday()}<label class="fxw fxcam" aria-label="カメラで撮る"><input type="file" accept="image/*" capture="environment" class="cam-in" hidden><span class="em">📷</span><b>CAMERA</b></label></div>
  </div>`;
}
/* 写真は縮めてから入れる（スマホの保存場所を使いすぎないように） */
function fxShrink(file,max,cb){ const fr=new FileReader(); fr.onload=()=>{ const im=new Image(); im.onload=()=>{ const r=Math.min(1,max/Math.max(im.width,im.height)); const c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height); cb(c.toDataURL('image/jpeg',.78)); }; im.onerror=()=>toast('この写真は読めませんでした'); im.src=fr.result; }; fr.readAsDataURL(file); }
function vFxSet(){
  const f=fxSet();
  const pv=(k,lab,desc)=>{ const u=fxImg(k); return `<div class="fxsl"><div class="fxpv ${k}" ${u?`style="background-image:url('${u}')"`:''}>${u?(f[k]?'':'<span class="smp">見本</span>'):'写真なし'}</div><div class="t"><b>${lab}</b><span class="small muted">${desc}</span>
    <div class="btns"><label class="btn">📷 写真を選ぶ<input type="file" accept="image/*" data-act="fxfile" data-k="${k}" hidden></label>${f[k]?`<button class="btn plain" data-act="fxdel" data-k="${k}">外す</button>`:''}</div></div></div>` };
  return sub('クールファッションの設定',`
  ${fxOn()?'':`<div class="sec"><p style="margin:0 0 8px">今はほかのデザインのモードです。</p><button class="btn" data-act="fxuse">🖤 クールファッションにする</button></div>`}
  <div class="sec"><h3>色合い</h3><div class="choose">${FX_TONES.map(([k,t])=>`<label><input type="radio" name="fxtone" value="${k}" ${(f.tone||'mono')===k?'checked':''} data-act="fxtone"><span class="fxsw ${k}"></span>${t}</label>`).join('')}</div></div>
  <div class="sec"><h3>写真</h3><p class="small muted" style="margin:0 0 8px">お気に入りの写真を入れられます。写真はこのスマホの中だけに置かれます。</p>
    ${pv('pic','大きい時計の後ろ','トップのいちばん上の大きな枠に出ます')}
    ${pv('wall','壁紙','画面全体のうしろに出ます')}
    <label class="ck" style="margin-top:6px"><input type="checkbox" data-act="fxsample" ${f.noSample?'':'checked'}> 自分の写真がないところは、見本の写真（アクア＝水面、サンド＝セピア色の街並みと葉の影）を使う</label></div>`,{crumb:'設定 › デザインのモード'});
}
Object.assign(ACTS,{
  fxdel:(el,d)=>{ fxSet()[d.k]=''; save(); toast('写真を外しました'); render(); },
  fxuse:()=>{ S.set.style='fashion'; save(); toast('クールファッションにしました'); render(); }
});
document.addEventListener('change',ev=>{ const el=ev.target;
  if(el.dataset.act==='fxsample'){ fxSet().noSample=!el.checked; save(); render(); }
  if(el.dataset.act==='fxtone'){ fxSet().tone=el.value; save(); render(); }
  if(el.dataset.act==='fxfile'&&el.files&&el.files[0]){ const k=el.dataset.k; fxShrink(el.files[0],k==='wall'?1100:900,u=>{ fxSet()[k]=u; save(); toast('写真を入れました'); render(); }); }
});
