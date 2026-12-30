/* ===== 📔 趣味の記録帳（設計図♠♠「記録帳の見本」16の趣味、12/30）。園芸の帳面・釣りノートと行き来できる。
   S.b_shumi=[{id,kind,title,date,place,cost,memo,ph,more:[]}]。写真は写真帳（分け方「趣味」）。作りは釣りノートと同じ（写真の並び→詳しい画面） */
const SM_KIND=[['🌱','園芸・家庭菜園'],['🎣','釣り'],['🧶','手芸・編み物'],['🍰','お菓子作り'],['📷','写真'],['⛰️','登山・キャンプ'],['🚲','サイクリング'],['🎵','楽器・合唱'],['🖌️','書道・絵画'],['📚','読書'],['🎬','映画・ドラマ'],['🚆','鉄道・飛行機'],['🛠️','模型'],['🗃️','コレクション'],['💃','ダンス'],['🧘','ヨガ'],['✒️','俳句・短歌'],['🎤','カラオケの持ち歌'],['🪴','植物'],['🌺','華道・茶道'],['⭐','そのほか']];
const smKinds=()=>[...SM_KIND.slice(0,-1),...(S.shumiKinds||[]).map(n=>['📔',n]),SM_KIND[SM_KIND.length-1]];
const SM_WORD={'読書':'本の名前','映画・ドラマ':'作品の名前','お菓子作り':'作ったお菓子','登山・キャンプ':'山・キャンプ場の名前','コレクション':'集めた物の名前','俳句・短歌':'詠んだ句・歌','カラオケの持ち歌':'曲の名前','植物':'植物の名前'};
const SM_MORE=3;
const smL=()=>S.b_shumi||(S.b_shumi=[]);
const smEm=k=>(smKinds().find(x=>x[1]===k)||['📔'])[0];
const smGet=id=>smL().find(x=>x.id===id);
const smSorted=l=>[...l].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
function smFields(kind){ return [{k:'kind',label:'趣味',type:'select',opts:smKinds().map(([e,n])=>[n,e+' '+h(n)])},{k:'title',label:SM_WORD[kind]||'何をしたか（題）',req:1},{k:'date',label:'日にち',type:'date',req:1},{k:'place',label:'場所・お店'},{k:'cost',label:'使ったお金（円）',type:'num',kk:{cat:'趣味・娯楽'}},{k:'memo',label:'ひとこと・感想・次にやること',type:'area'}]; }
async function smPhoto(file){ const full=await shrink(file,1600,.82), thumb=await shrink(file,320,.7), now=new Date(), id=uid();
  if(!phCats().includes('趣味')) S.photoCats=[...phCats(),'趣味'];
  await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'趣味',memo:'',img:full,thumb}); return id; }
function smForm(x,file){
  const isNew=!x, kind=x?x.kind:(UI.smKind||'そのほか');
  const val=x?{...x}:{kind,date:today()};
  recEdit({title:'趣味の記録',isNew,val,doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:smFields(kind),save:v=>{
    const r=x||{id:uid()}; Object.assign(r,v); if(isNew) smL().unshift(r);
    if(UI.smKind&&UI.smKind!==r.kind) UI.smKind=r.kind;
    if(file) smPhoto(file).then(id=>{ r.ph=id; save(); render(); }).catch(()=>toast('写真は保存できませんでした'));
  }});
}
function smTile(x){ return `<button class="tutile" data-go="shumi/${x.id}"><span class="tupic">${x.ph?`<img data-tuph="${x.ph}" alt="${h(x.title)}の写真">`:`<span class="tunoph">${smEm(x.kind)}</span><small>写真なし</small>`}</span><b>${(x.more||[]).length?'📷+'+x.more.length+' ':''}${h(x.title)}</b><span>${jpDate(x.date,false)}</span><span>${h(x.place||x.kind)}</span></button>`; }
function smDetail(x){
  const line=(a,b)=>b?`<div><span class="small muted">${a}</span><br>${h(String(b)).replace(/\n/g,'<br>')}</div>`:'';
  const m=x.more||[], left=SM_MORE-m.length+(x.ph?0:1), all=[x.ph,...m].filter(Boolean);
  return sub(smEm(x.kind)+' '+h(x.title),`<div class="sec tucard">${x.ph?`<button class="tuph tubig" data-go="photo/${x.ph}"><img data-tuph="${x.ph}" data-full="1" alt="${h(x.title)}の写真"></button>`:''}
      ${line('趣味',x.kind)}${line('日にち',jpDate(x.date,false))}${line('場所・お店',x.place)}${line('使ったお金',x.cost?x.cost+'円':'')}${line('ひとこと',x.memo)}
      ${x.place?`<div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.place)}">🗺️ 地図</a></div>`:''}
      <div class="btns kbe"><button class="mini edit" data-act="smedit" data-id="${x.id}">✏️ 直す</button></div></div>
    <div class="sec"><h3>📸 写真（一覧の1枚と、ほかに${SM_MORE}枚まで）</h3>${m.length?`<div class="tumore">${m.map(id=>`<div class="tumitem"><button class="tupic" data-go="photo/${id}"><img data-tuph="${id}" alt="写真"></button><button class="mini del" data-act="smphdel" data-id="${x.id}" data-ph="${id}">外す</button></div>`).join('')}</div>`:''}
      <div class="btns">${left>0?`<label class="btn">＋ 写真を足す（あと${left}枚）<input type="file" accept="image/*" multiple class="smadd" data-id="${x.id}" hidden></label>`:''}${all.length?`<button class="btn plain" data-act="smlook" data-id="${x.id}">🖼️ 写真を眺める（${all.length}枚）</button>`:''}</div></div>
    <div class="btns kbe"><button class="mini del" data-act="smdel" data-id="${x.id}">🗑 この記録を削除</button></div>`,{crumb:'趣味 › 趣味の記録帳',noNext:1});
}
function vShumi(arg){
  if(arg){ const x=smGet(arg); if(x) return smDetail(x); }
  const all=smL(), k=UI.smKind||'';
  const q=(UI.q_shumi||'').trim();
  const L=smSorted(all.filter(x=>(!k||x.kind===k)&&(!q||[x.title,x.place,x.memo].some(v=>String(v||'').includes(q)))));
  const sum=L.reduce((a,x)=>a+(+String(x.cost||'').normalize('NFKC').replace(/[^\d]/g,'')||0),0);
  return sub('📔 趣味の記録帳',`${more('<p>楽しんだこと・作った物・読んだ本などを、写真といっしょに残します。</p><p>写真を押すと詳しい画面が開き、写真を足したり、直したりできます。</p>')}
    <div class="btns"><label class="btn">📷 写真から書く<input type="file" accept="image/*" class="smnew" hidden></label><button class="btn plain" data-act="smnew">✏️ 写真なしで書く</button></div>
    <div class="f"><label for="sm-kind" class="small">趣味を選ぶ</label><select id="sm-kind"><option value="">すべての趣味</option>${smKinds().map(([e,n])=>`<option value="${h(n)}" ${k===n?'selected':''}>${e} ${h(n)}${all.some(x=>x.kind===n)?'（'+all.filter(x=>x.kind===n).length+'）':''}</option>`).join('')}</select></div>
    <div class="btns"><button class="btn plain" data-act="smaddkind">＋ 趣味の種類を自分で足す</button></div>
    ${k==='園芸・家庭菜園'?'<div class="btns"><button class="btn plain" data-go="chou/engei">🌱 園芸の帳面（野菜・花・肥料）</button></div>':''}${k==='釣り'?'<div class="btns"><button class="btn plain" data-go="turi">🎣 釣りノート（釣果・船宿・仕掛け）</button></div>':''}
    ${all.length>3?searchBox('shumi-q','言葉でさがす',UI.q_shumi):''}
    <div id="sm-list">${smGrid(L)}</div>${sum?`<div class="small">使ったお金の合計：${sum.toLocaleString()}円</div>`:''}`,{crumb:'おたのしみ › 趣味',noNext:1});
}
const smGrid=L=>L.length?`<div class="tugrid">${L.map(smTile).join('')}</div>`:`<p class="small muted">${smL().length?'この条件の記録はありません。':'まだ記録がありません。上のボタンから書いてください。'}</p>`;
async function smLook(x){ const d=document.createElement('div'); d.className='tulook'; d.innerHTML='<button class="btn w tulclose">✕ 閉じる</button>';
  d.querySelector('.tulclose').onclick=()=>d.remove(); document.body.appendChild(d);
  for(const id of [x.ph,...(x.more||[])].filter(Boolean)){ const p=await phGet(id).catch(()=>null); if(p){ const i=new Image(); i.src=p.img; i.alt=x.title+'の写真'; d.appendChild(i); } } }
document.addEventListener('input',e=>{ if(e.target.id!=='shumi-q') return; UI.q_shumi=e.target.value; const q=e.target.value.trim(), k=UI.smKind||'', l=document.getElementById('sm-list'); if(!l) return;
  l.innerHTML=smGrid(smSorted(smL().filter(x=>(!k||x.kind===k)&&(!q||[x.title,x.place,x.memo].some(v=>String(v||'').includes(q)))))); turiAfter(); });
document.addEventListener('change',async e=>{ const t=e.target;
  if(t.id==='sm-kind'){ UI.smKind=t.value; render(); return; }
  /* 追加の画面で趣味を変えたら、題の呼び方も合わせる */
  if(t.id==='re-kind'){ const lb=t.form&&t.form.querySelector('label[for="re-title"]'); if(lb) lb.textContent=SM_WORD[t.value]||'何をしたか（題）'; return; }
  if(!t.classList) return; const files=[...(t.files||[])]; if(!files.length) return;
  if(t.classList.contains('smnew')){ t.value=''; smForm(null,files[0]); }
  else if(t.classList.contains('smadd')){ const x=smGet(t.dataset.id); if(!x) return; const left=SM_MORE-(x.more||[]).length+(x.ph?0:1); toast('保存しています…'); let n=0;
    for(const one of files.slice(0,Math.max(left,0))){ try{ const id=await smPhoto(one); if(!x.ph) x.ph=id; else x.more=[...(x.more||[]),id]; save(); n++; }catch(err){} }
    render(); toast(!n?'写真は保存できませんでした':files.length>left?`✅ ${n}枚足しました（いっぱいです）`:`✅ ${n}枚足しました`); } });
Object.assign(ACTS,{
  smnew:()=>smForm(null),
  smaddkind:()=>recEdit({title:'趣味の種類',isNew:true,val:{},doneMsg:'✅ 足しました',fields:[{k:'name',label:'種類の名前（例：盆栽）',req:1}],save:v=>{ const n=v.name.trim(); if(!n) return false; if(!smKinds().some(x=>x[1]===n)) S.shumiKinds=[...(S.shumiKinds||[]),n]; UI.smKind=n; }}),
  smkind:(el,d)=>{ UI.smKind=d.k; render(); },
  smedit:(el,d)=>{ const x=smGet(d.id); if(x) smForm(x); },
  smlook:(el,d)=>{ const x=smGet(d.id); if(x) smLook(x); },
  smphdel:(el,d)=>{ const x=smGet(d.id); if(x) askDel('この写真を<br>外しますか？<br><small>写真は写真帳に残ります</small>',()=>{ x.more=(x.more||[]).filter(p=>p!==d.ph); save(); toast('写真を外しました'); render(); }); },
  smdel:(el,d)=>{ const x=smGet(d.id); if(x) askDel('「'+h(x.title)+'」を<br>削除しますか？'+(x.ph?'<br><small>写真は写真帳に残ります</small>':''),()=>{ S.b_shumi=smL().filter(y=>y!==x); save(); toast('🗑 削除しました'); go('shumi'); }); }
});
