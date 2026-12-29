/* ===== 🎣 釣りノート（12/27 釣果の写真、12/28 本人「釣りは早めに。船宿、調理法、釣り場ポイント、仕掛け」）=====
   S.turi={k:釣果,y:船宿,r:調理法,p:ポイント,s:仕掛け}。写真は写真帳（分け方「釣り」）に入れ、ph に番号を持つ */
const TU_TABS=[['k','🐟 釣果'],['y','🚤 船宿'],['r','🍳 調理法'],['p','📍 ポイント'],['s','🪝 仕掛け']];
const TU_FISH=['アジ','サバ','イワシ','キス','ハゼ','メバル','カサゴ','タイ','クロダイ','スズキ','ブリ','カンパチ','ヒラメ','カレイ','タチウオ','イカ','タコ','アイナメ','メジナ','カワハギ','マゴチ','ニジマス','ヤマメ','アユ','ブラックバス','ヘラブナ'];
const TU_HOW=['刺身','塩焼き','煮付け','フライ','天ぷら','唐揚げ','干物','なめろう','鍋・汁','そのほか'];
const tu=()=>{ S.turi=S.turi||{}; for(const [k] of TU_TABS) S.turi[k]=S.turi[k]||[]; return S.turi; };
const tuMap=x=>x.lat?`https://www.google.com/maps/search/?api=1&query=${x.lat},${x.lon}`:x.place?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.place)}`:'';
const tuTel=t=>String(t||'').normalize('NFKC').replace(/[^\d+]/g,'');
const tuUrl=u=>/^https?:\/\//.test(u||'')?u:'';
const tuA=(href,t)=>`<a class="btn plain" target="_blank" rel="noopener" href="${h(href)}">${t}</a>`;
function tuFields(k){
  if(k==='k') return [{k:'fish',label:'魚の名前',req:1},{k:'date',label:'釣った日',type:'date',req:1},{k:'time',label:'時刻（分かれば）',type:'time'},{k:'place',label:'場所（地名や港）'},{k:'yado',label:'船宿（船で釣ったとき）'},{k:'size',label:'大きさ（cm）　魚の長さ',type:'num'},{k:'num',label:'数（匹）',type:'num'},
    {k:'wx',label:'天気',type:'select',opts:['','晴れ','くもり','雨','雪','風が強い'].map(x=>[x,x||'（書かない）'])},{k:'tide',label:'潮',type:'select',opts:['','大潮','中潮','小潮','長潮','若潮'].map(x=>[x,x||'（書かない）'])},{k:'rig',label:'仕掛け・えさ'},{k:'memo',label:'コメント',type:'area'}];
  if(k==='y') return [{k:'name',label:'船宿の名前',req:1},{k:'tel',label:'電話番号',type:'tel'},{k:'place',label:'場所（港の名前や住所）'},{k:'fee',label:'料金'},{k:'url',label:'ホームページ（https://〜）'},{k:'memo',label:'ひとこと（出船の時刻、よく釣れる魚など）',type:'area'}];
  if(k==='r') return [{k:'fish',label:'魚の名前',req:1},{k:'how',label:'料理の仕方',type:'select',opts:TU_HOW.map(x=>[x,x])},{k:'memo',label:'作り方・味付け',type:'area'},{k:'url',label:'参考のページ（https://〜）'}];
  if(k==='p') return [{k:'name',label:'ポイントの名前',req:1},{k:'place',label:'場所（地名や住所）'},{k:'fish',label:'釣れる魚'},{k:'memo',label:'ひとこと（駐車場、足場、時間帯など）',type:'area'}];
  return [{k:'name',label:'仕掛けの名前',req:1},{k:'fish',label:'ねらう魚'},{k:'rod',label:'竿・リール'},{k:'line',label:'糸・針・おもり'},{k:'bait',label:'えさ'},{k:'memo',label:'ひとこと',type:'area'}];
}
const TU_WORD={k:'釣果',y:'船宿',r:'調理法',p:'釣り場ポイント',s:'仕掛け'};
/* 写真に残っている撮影の日時と場所を読む（JPEGのExif。LINEやメールで受け取った写真は消えていることが多い） */
async function tuExif(file){ const out={}; try{
  const v=new DataView(await file.slice(0,262144).arrayBuffer()); if(v.getUint16(0)!==0xFFD8) return out;
  let o=2; while(o+4<v.byteLength){ const m=v.getUint16(o), len=v.getUint16(o+2); if(m===0xFFE1&&v.getUint32(o+4)===0x45786966) break; if((m&0xFF00)!==0xFF00) return out; o+=2+len; }
  const t=o+10; if(t+8>v.byteLength) return out; const le=v.getUint16(t)===0x4949, u16=p=>v.getUint16(p,le), u32=p=>v.getUint32(p,le);
  const ifd=off=>{ const p=t+off, r={}; for(let i=0,n=u16(p);i<n;i++){ const e=p+2+i*12; r[u16(e)]={type:u16(e+2),n:u32(e+4),at:e+8}; } return r; };
  const str=e=>{ const p=e.n>4?t+u32(e.at):e.at; let s=''; for(let i=0;i<e.n-1;i++) s+=String.fromCharCode(v.getUint8(p+i)); return s; };
  const deg=e=>{ const p=t+u32(e.at); let d=0; for(let i=0;i<3;i++) d+=u32(p+i*8)/(u32(p+i*8+4)||1)/Math.pow(60,i); return d; };
  const z=ifd(u32(t+4)); let dt=z[0x132]&&str(z[0x132]);
  if(z[0x8769]){ const x=ifd(u32(z[0x8769].at)); if(x[0x9003]) dt=str(x[0x9003]); }
  const m=dt&&dt.match(/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/); if(m&&+m[1]>1990){ out.date=`${m[1]}-${m[2]}-${m[3]}`; out.time=m[4]; }
  if(z[0x8825]){ const g=ifd(u32(z[0x8825].at)); if(g[2]&&g[4]){ const la=deg(g[2])*(g[1]&&str(g[1])==='S'?-1:1), lo=deg(g[4])*(g[3]&&str(g[3])==='W'?-1:1); if(la||lo){ out.lat=la.toFixed(6); out.lon=lo.toFixed(6); } } }
}catch(e){} return out; }
async function tuPhoto(file){ const full=await shrink(file,1600,.82), thumb=await shrink(file,320,.7), now=new Date(), id=uid();
  if(!phCats().includes('釣り')) S.photoCats=[...phCats(),'釣り'];
  await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'釣り',memo:'',img:full,thumb}); return id; }
/* 足す・直す（どこも同じ recEdit。場所の欄の下に「今いる場所」のボタンを足す） */
function tuForm(k,x,file,pre){
  const isNew=!x, now=new Date();
  const val=x?{...x}:Object.assign(k==='k'?{date:today(),time:pad(now.getHours())+':'+pad(now.getMinutes()),num:'1'}:{},pre||{});
  let pos=val.lat?{lat:val.lat,lon:val.lon}:null;
  recEdit({title:TU_WORD[k],isNew,val,doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:tuFields(k),save:v=>{
    if(v.url&&!tuUrl(v.url)){ toast('ホームページは https:// から入れてください'); return false; }
    const r=x||{id:uid()}; Object.assign(r,v); delete r.lat; delete r.lon; if(pos){ r.lat=pos.lat; r.lon=pos.lon; }
    if(isNew) tu()[k].unshift(r);
    if(file) tuPhoto(file).then(id=>{ r.ph=id; save(); render(); }).catch(()=>toast('写真は保存できませんでした'));
  }});
  const form=[...document.querySelectorAll('.sheet-bg form.recform')].pop(); if(!form) return;
  if(k==='k'||k==='r'){ const f=form.querySelector('#re-fish'); if(f){ f.setAttribute('list','tu-fish'); f.insertAdjacentHTML('afterend',`<datalist id="tu-fish">${TU_FISH.map(n=>`<option value="${n}">`).join('')}</datalist>`); } }
  if(k==='k'){ const f=form.querySelector('#re-yado'); if(f&&tu().y.length){ f.setAttribute('list','tu-yado'); f.insertAdjacentHTML('afterend',`<datalist id="tu-yado">${tu().y.map(y=>`<option value="${h(y.name)}">`).join('')}</datalist>`); } }
  if(k==='k'||k==='y'||k==='p'){ const f=form.querySelector('#re-place'); if(f){
    const d=document.createElement('div'); d.className='tuhere';
    const paint=()=>{ d.innerHTML=`<button type="button" class="btn plain">📍 今いる場所を入れる</button>${pos?'<span class="small">✅ 地図の位置が入っています <button type="button" class="mini del">外す</button></span>':''}`;
      d.querySelector('.btn').onclick=()=>hereGet((lat,lon)=>{ pos={lat,lon}; paint(); });
      const c=d.querySelector('.mini'); if(c) c.onclick=()=>{ pos=null; paint(); }; };
    paint(); f.parentNode.appendChild(d); } }
}
function tuCard(k,x){
  let title='', lines=[], btns=[];
  const L=(a,b)=>{ if(b) lines.push(`<div><span class="small muted">${a}</span> ${h(String(b)).replace(/\n/g,'<br>')}</div>`); };
  if(k==='k'){ title=`${h(x.fish)}　<span class="small">${x.size?h(x.size)+'cm ':''}${x.num?h(x.num)+'匹':''}</span>`; L('日',jpDate(x.date,false)+(x.time?' '+x.time:'')); L('場所',x.place); L('天気・潮',[x.wx,x.tide].filter(Boolean).join('・')); L('仕掛け',x.rig); L('コメント',x.memo); }
  else if(k==='y'){ title=h(x.name); L('場所',x.place); L('料金',x.fee); L('電話',x.tel); L('ひとこと',x.memo); btns.push(`<button class="btn plain" data-act="lnboat" data-id="${x.id}">📅 予約を予定に入れる</button>`); if(tuTel(x.tel)) btns.push(`<a class="btn" href="tel:${tuTel(x.tel)}">📞 電話する</a>`); if(tuUrl(x.url)) btns.push(tuA(x.url,'🌐 ホームページ')); }
  else if(k==='r'){ title=`${h(x.fish)}の${h(x.how||'料理')}`; L('作り方',x.memo); if(tuUrl(x.url)) btns.push(tuA(x.url,'🌐 参考のページ')); btns.push(tuA('https://www.google.com/search?q='+encodeURIComponent(x.fish+' '+(x.how||'')+' 作り方'),'🔎 作り方を調べる')); }
  else if(k==='p'){ title=h(x.name); L('場所',x.place); L('魚',x.fish); L('ひとこと',x.memo); }
  else { title=h(x.name); L('ねらう魚',x.fish); L('竿・リール',x.rod); L('糸・針',x.line); L('えさ',x.bait); L('ひとこと',x.memo); }
  if((k==='k'||k==='y'||k==='p')&&tuMap(x)) btns.push(tuA(tuMap(x),'🗺️ 地図'));
  return `<div class="sec tucard"><h3 style="margin:0 0 4px">${title}</h3>${x.ph?`<button class="tuph" data-go="photo/${x.ph}"><img data-tuph="${x.ph}" alt="写真"></button>`:''}${lines.join('')}
    ${btns.length?`<div class="btns">${btns.join('')}</div>`:''}
    <div class="btns kbe"><label class="mini move">📷 写真<input type="file" accept="image/*" class="tuadd" data-k="${k}" data-id="${x.id}" hidden></label><button class="mini edit" data-act="tuedit" data-k="${k}" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="tudel" data-k="${k}" data-id="${x.id}">削除</button></div></div>`;
}
/* 12/30 本人「ずらっと写真、下に日付と場所。写真を押すと詳しく」 */
const tuZk=n=>ZK.find(f=>f[0]===n)||ZK.find(f=>String(n||'').includes(f[0]));
function tuTile(x){ const z=tuZk(x.fish), alt=z?zkSvg(z):'<span class="tunoph">🐟</span>';
  return `<button class="tutile" data-go="turi/${x.id}">${x.ph?`<span class="tupic"><img data-tuph="${x.ph}" alt="${h(x.fish)}の写真"></span>`:`<span class="tupic">${alt}<small>写真なし</small></span>`}<b>${(x.more||[]).length?'📷+'+x.more.length+' ':''}${h(x.fish)}${x.size?'　'+h(x.size)+'cm':''}</b><span>${jpDate(x.date,false)}</span><span>${h(x.place||x.yado||'')}</span></button>`; }
/* 12/30 本人「裏に3枚程度写真も入れられるように（魚と一緒に撮った写真など）」。番号は more に持つ */
const TU_MORE=3;
function tuMore(x){ const m=x.more||[], left=TU_MORE-m.length+(x.ph?0:1), all=[x.ph,...m].filter(Boolean);
  return `<div class="sec"><h3>📸 写真（一覧の1枚と、ほかに${TU_MORE}枚まで）</h3><p class="small muted">魚と一緒の写真、仲間や船の写真などを残せます。</p>
    ${m.length?`<div class="tumore">${m.map(id=>`<div class="tumitem"><button class="tupic" data-go="photo/${id}"><img data-tuph="${id}" alt="思い出の写真"></button><button class="mini del" data-act="tumoredel" data-id="${x.id}" data-ph="${id}">外す</button></div>`).join('')}</div>`:''}
    <div class="btns">${left>0?`<label class="btn">＋ 写真を足す（あと${left}枚）<input type="file" accept="image/*" multiple class="tumadd" data-id="${x.id}" hidden></label>`:''}${all.length?`<button class="btn plain" data-act="tulook" data-id="${x.id}">🖼️ 写真を眺める（${all.length}枚）</button>`:''}</div></div>`;
}
/* 写真を大きく縦に並べて眺める */
async function tuLook(x){
  const d=document.createElement('div'); d.className='tulook';
  d.innerHTML='<button class="btn w tulclose">✕ 閉じる</button>';
  d.querySelector('.tulclose').onclick=()=>d.remove();
  document.body.appendChild(d);
  for(const id of [x.ph,...(x.more||[])].filter(Boolean)){ const p=await phGet(id).catch(()=>null); if(p){ const i=new Image(); i.src=p.img; i.alt=x.fish+'の写真'; d.appendChild(i); } }
}
addEventListener('hashchange',()=>document.querySelectorAll('.tulook').forEach(e=>e.remove()));
function tuDetail(x){
  const z=tuZk(x.fish), y=x.yado&&tu().y.find(v=>v.name===x.yado);
  const line=(a,b)=>b?`<div><span class="small muted">${a}</span><br>${h(String(b)).replace(/\n/g,'<br>')}</div>`:'';
  return sub('🐟 '+h(x.fish),`<div class="sec tucard">${x.ph?`<button class="tuph tubig" data-go="photo/${x.ph}"><img data-tuph="${x.ph}" data-full="1" alt="${h(x.fish)}の写真"></button>`:''}
      <div style="font-size:1.6rem;font-weight:800;margin:6px 0">${h(x.fish)}${x.size?'　'+h(x.size)+'cm':''}${x.num?'　<span style="font-size:1.1rem">'+h(x.num)+'匹</span>':''}</div>
      ${line('釣った日',jpDate(x.date,false)+(x.time?' '+x.time:''))}${line('場所',x.place)}${line('仕掛け・えさ',x.rig)}${line('船宿',x.yado)}${line('天気・潮',[x.wx,x.tide].filter(Boolean).join('・'))}
      <div class="btns">${tuMap(x)?tuA(tuMap(x),'🗺️ 地図'):''}${y&&tuTel(y.tel)?`<a class="btn" href="tel:${tuTel(y.tel)}">📞 船宿に電話</a>`:''}${y&&tuUrl(y.url)?tuA(y.url,'🌐 船宿のページ'):''}</div>
      <div class="btns kbe">${x.ph?`<label class="mini move">📷 一覧の写真を入れかえる<input type="file" accept="image/*" class="tuadd" data-k="k" data-id="${x.id}" hidden></label>`:''}<button class="mini edit" data-act="tuedit" data-k="k" data-id="${x.id}">✏️ 直す</button></div></div>
    <div class="sec"><div class="f"><label for="tu-com">💬 コメント</label><textarea id="tu-com" data-id="${x.id}" rows="4" placeholder="思い出、次に気をつけることなど">${h(x.memo||'')}</textarea></div><div class="btns"><button class="btn" data-act="tucom" data-id="${x.id}">登録する</button></div></div>
    ${tuMore(x)}
    <div class="sec"><h3>魚の特徴</h3>${z?`${zkSvg(z)}<p>${h(z[5])}</p>${z[6]?line('料理',z[6]):''}${z[7]?`<p class="zkwarn${z[7].startsWith('⚠️')?' red':''}">${h(z[7])}</p>`:''}`:'<p class="small muted">この名前の魚は、図鑑にまだありません。</p>'}
      <div class="btns"><button class="btn plain" data-go="zukan">🐟 魚の図鑑を開く</button></div></div>
    <div class="btns kbe"><button class="mini del" data-act="tudel" data-k="k" data-id="${x.id}">🗑 この記録を削除</button></div>`,{crumb:'趣味 › 釣りノート',noNext:1});
}
function vTuri(arg){
  if(arg){ const x=tu().k.find(v=>v.id===arg); if(x) return tuDetail(x); }
  const T=tu(), tab=UI.tuTab||'k'; let L=T[tab];
  let filt='';
  if(tab==='k'){ L=[...L].sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||'')));
    const places=[...new Set(T.k.map(x=>x.place).filter(Boolean))], season=!!UI.tuSeason, pl=places.includes(UI.tuPlace)?UI.tuPlace:'';
    if(season){ const doy=d=>{ const x=new Date(d+'T00:00'); return Math.round((x-new Date(x.getFullYear(),0,1))/864e5); }, n=doy(today()); L=L.filter(x=>{ const d=Math.abs(doy(x.date)-n); return Math.min(d,365-d)<=15; }); }
    if(pl) L=L.filter(x=>x.place===pl);
    if(T.k.length) filt=`<div class="chips"><button class="chip" aria-pressed="${!season}" data-act="tuseason" data-v="">すべての時期</button><button class="chip" aria-pressed="${season}" data-act="tuseason" data-v="1">今ごろ釣れた魚</button></div>${places.length?`<div class="f"><label for="tu-place" class="small">場所でしぼる</label><select id="tu-place"><option value="">すべての場所</option>${places.map(p=>`<option ${p===pl?'selected':''}>${h(p)}</option>`).join('')}</select></div>`:''}`; }
  const add=tab==='k'?`<div class="btns"><label class="btn">📷 写真を撮る<input type="file" accept="image/*" capture="environment" class="tunew" hidden></label><label class="btn">🖼️ 写真を選んで登録<input type="file" accept="image/*" class="tunew" hidden></label><button class="btn plain" data-act="tunew">✏️ 写真なしで登録</button></div>`
    :`<div class="btns"><button class="btn" data-act="tunew">＋ ${TU_WORD[tab]}を足す</button></div>`;
  const extra=tab==='p'||tab==='k'?`<button class="btn plain w" data-go="tools/tide">🌊 潮見表を見る</button>`:'';
  const fishbtn=tab==='k'||tab==='r'?`<div class="btns"><button class="btn plain" data-go="fishask">📷 写真で魚の名前を聞く</button><button class="btn plain" data-go="zukan">🐟 魚の図鑑</button></div>`:'';
  return sub('🎣 釣りノート',`<div class="chips tutabs">${TU_TABS.map(([k,n])=>`<button class="chip" aria-pressed="${tab===k}" data-act="tutab" data-k="${k}">${n}${T[k].length?` ${T[k].length}`:''}</button>`).join('')}</div>${add}${fishbtn}${filt}
    ${(tab==='k'&&L.length?`<div class="tugrid">${L.map(tuTile).join('')}</div>`:L.map(x=>tuCard(tab,x)).join(''))||`<p class="small muted">${T[tab].length?'この条件の記録はありません。':'まだ登録がありません。上のボタンから足してください。'}</p>`}${extra}`,{crumb:'おたのしみ › 趣味',noNext:1});
}
async function turiAfter(){
  for(const img of document.querySelectorAll('img[data-tuph]')){ const p=await phGet(img.dataset.tuph).catch(()=>null); if(p) img.src=img.dataset.full?p.img:p.thumb; else img.closest('.tuph,.tupic').innerHTML='<span class="tunoph">'+(img.closest('.tumore')?'写真が<br>ありません':'🐟')+'</span>'; }
}
document.addEventListener('change',async e=>{ const t=e.target;
  if(t.id==='tu-com'){ const x=tu().k.find(y=>y.id===t.dataset.id); if(x){ x.memo=t.value.trim(); save(); } return; }
  if(t.id==='tu-place'){ UI.tuPlace=t.value; render(); return; }
  if(!t.classList) return; const f=t.files&&t.files[0];
  if(t.classList.contains('tunew')){ if(!f) return; const ex=await tuExif(f); t.value=''; tuForm('k',null,f,ex); if(ex.date) toast('写真の撮影日'+(ex.lat?'と場所':'')+'を入れました'); }
  else if(t.classList.contains('tumadd')){ const x=tu().k.find(y=>y.id===t.dataset.id), files=[...t.files]; if(!x||!files.length) return;
    const left=TU_MORE-(x.more||[]).length+(x.ph?0:1); toast('保存しています…'); let n=0;
    for(const one of files.slice(0,Math.max(left,0))){ try{ const id=await tuPhoto(one); if(!x.ph) x.ph=id; else x.more=[...(x.more||[]),id]; save(); n++; }catch(err){} }
    render(); toast(!n?'写真は保存できませんでした':files.length>left?`✅ ${n}枚足しました（いっぱいです）`:`✅ ${n}枚足しました`); }
  else if(t.classList.contains('tuadd')){ if(!f) return; const x=tu()[t.dataset.k].find(y=>y.id===t.dataset.id); if(!x) return; toast('保存しています…');
    try{ x.ph=await tuPhoto(f); save(); toast('✅ 写真を付けました'); render(); }catch(err){ toast('写真は保存できませんでした'); } } });
Object.assign(ACTS,{
  tutab:(el,d)=>{ UI.tuTab=d.k; render(); },
  tuseason:(el,d)=>{ UI.tuSeason=!!d.v; render(); },
  tunew:()=>{ const k=UI.tuTab||'k'; tuForm(k,null); },
  tuedit:(el,d)=>{ const x=tu()[d.k].find(y=>y.id===d.id); if(x) tuForm(d.k,x); },
  tucom:(el,d)=>{ const x=tu().k.find(y=>y.id===d.id), t=document.getElementById('tu-com'); if(!x||!t) return; x.memo=t.value.trim(); save(); toast('✅ コメントを登録しました'); },
  tulook:(el,d)=>{ const x=tu().k.find(y=>y.id===d.id); if(x) tuLook(x); },
  tumoredel:(el,d)=>{ const x=tu().k.find(y=>y.id===d.id); if(!x) return; askDel('この写真を<br>外しますか？<br><small>写真は写真帳に残ります</small>',()=>{ x.more=(x.more||[]).filter(p=>p!==d.ph); save(); toast('写真を外しました'); render(); }); },
  tudel:(el,d)=>{ const x=tu()[d.k].find(y=>y.id===d.id); if(!x) return; askDel('この'+TU_WORD[d.k]+'を<br>削除しますか？'+(x.ph||(x.more||[]).length?'<br><small>写真は写真帳に残ります</small>':''),()=>{ S.turi[d.k]=S.turi[d.k].filter(y=>y.id!==d.id); save(); toast('🗑 削除しました'); if(d.k==='k'&&/turi\//.test(location.hash)) go('turi'); else render(); }); }
});
