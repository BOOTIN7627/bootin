/* ===== 🍳 冷蔵庫と開封日メモ／📖 マイレシピ（設計図★★、12/29）=====
   S.fridge=[{id,name,opened,days,exp,memo}] / S.recipes=[{id,name,cat,from,mat,memo,steps:[{id,text,pid}]}] */
const fridgeDue=x=>{ const L=[]; if(x.exp) L.push(x.exp); if(x.opened&&Number(x.days)) L.push(addDaysStr(x.opened,Number(x.days))); return L.sort()[0]||''; };
function addDaysStr(d,n){ const x=parseD(d); x.setDate(x.getDate()+n); return ymd(x); }
const fridgeLeft=x=>Math.round((parseD(fridgeDue(x))-parseD(today()))/864e5);
const fridgeWord=n=>n<0?`${-n}日 過ぎています`:n===0?'今日まで':`あと${n}日`;
const ryBtns=(k,id)=>`<div class="btns kbe"><button class="mini edit" data-act="ryedit" data-k="${k}" data-id="${id}">✏️ 直す</button><button class="mini del" data-act="rydel" data-k="${k}" data-id="${id}">削除</button></div>`;
function vRyori(){
  const key=x=>fridgeDue(x)||'9999';
  const rows=(S.fridge||[]).slice().sort((a,b)=>key(a).localeCompare(key(b))).map(x=>{ const d=fridgeDue(x), n=d?fridgeLeft(x):null;
    return `<div class="sec" style="padding:10px 12px"><b>${h(x.name)}</b>${d?`　<b${n<=2?' style="color:#c0392b"':''}>${fridgeWord(n)}</b>`:''}
    <div class="small muted">${x.opened?'開けた日：'+jpDate(x.opened):''}${x.exp?'　賞味期限：'+jpDate(x.exp):''}</div>${x.memo?`<div class="small">${h(x.memo)}</div>`:''}<div class="btns"><button class="btn plain" data-act="rybuy" data-id="${x.id}">🛒 お買い物メモへ</button></div>${ryBtns('fridge',x.id)}</div>`; }).join('');
  return sub('🍳 料理',`${more('<p>牛乳やソースなど、開けた日や賞味期限を残す画面です。「開けてから何日で使い切る」も入れられます。</p><p>期限の2日前から「1日のカード」の下の方に出ます。押して「完了」で消せます。出すかどうかは下のチェックで選べます。</p><p>献立の提案・料理の記録・旬の一覧は準備中です。</p>')}
    <button class="btn big" style="width:100%" data-act="rynew">＋ 冷蔵庫の物・開けた物を足す</button>
    ${rows||'<p class="small muted">牛乳やソースなど、開けた日や賞味期限を残せます。期限の2日前から「1日のカード」の下の方に出ます。押して「完了」で消せます。</p>'}
    <div class="btns"><button class="btn plain" data-go="myrecipe">📖 マイレシピ</button><button class="btn plain" data-go="kaimono">🛒 お買い物メモ</button></div>
    ${dueToggle('fridge')}`,{crumb:'生活管理 › 日常管理',noNext:1});
}
const RC_CATS=['簡単料理','日々の料理','来客対応料理','スイーツ','その他'];
function vMyRecipe(){
  const f=UI.rcCat||'';
  const L=(S.recipes||[]).filter(x=>!f||x.cat===f);
  return sub('📖 マイレシピ',`${more('<p>自分のレシピを書き留める画面です。「＋ レシピを書く」で名前と材料を入れます。</p><p>開いたレシピで「作り方の工程を足す」を押すと、工程ごとに写真を付けられます。写真はこのスマホの「写真帳」に入ります。</p>')}
    <button class="btn big" style="width:100%" data-act="rcnew">＋ レシピを書く</button>
    <div class="choose" style="margin:6px 0">${['',...RC_CATS].map(c=>`<button class="chip${f===c?' on':''}" aria-pressed="${f===c}" data-act="rccat" data-v="${c}">${f===c?'✓ ':''}${c||'すべて'}</button>`).join('')}</div>
    ${L.length?`<div class="list">${L.map(x=>`<button class="row" data-go="recipe/${x.id}"><span class="em">🍽️</span><span class="t"><b>${h(x.name)}</b><span>${h(x.cat||'')}${x.from?'・'+h(x.from):''}</span></span><span class="go">›</span></button>`).join('')}</div>`:'<p class="small muted">テレビで見た料理や、自分で考えた料理を書き留められます。</p>'}`,{crumb:'生活管理 › 日常管理',noNext:1});
}
const rcFind=id=>(S.recipes||[]).find(x=>x.id===id);
/* N10（本人 12/6 採用）：料理の間は画面を暗くしない。レシピの画面を離れたら元に戻る */
const RCW={on:false,lock:null};
function rcAwakeOff(){ RCW.on=false; try{ RCW.lock&&RCW.lock.release(); }catch(e){} RCW.lock=null; }
async function rcAwakeLock(){ try{ RCW.lock=await navigator.wakeLock.request('screen'); }catch(e){ RCW.on=false; toast('このスマホでは、画面を消さない設定が使えませんでした'); render(); } }
document.addEventListener('visibilitychange',()=>{ if(RCW.on&&!document.hidden) rcAwakeLock(); });
Object.assign(ACTS,{ rcawake:async()=>{ if(RCW.on){ rcAwakeOff(); render(); return; } if(!('wakeLock' in navigator)){ toast('このスマホでは、画面を消さない設定が使えません'); return; } RCW.on=true; render(); await rcAwakeLock(); } });
function vRecipe(id){
  const x=rcFind(id); if(!x) return vMyRecipe();
  const steps=(x.steps||[]).map((s,i)=>`<div class="sec" style="padding:10px 12px"><b>工程 ${i+1}</b><div style="white-space:pre-wrap">${h(s.text)}</div>${s.pid?`<img data-ph="${s.pid}" alt="工程${i+1}の写真" style="width:100%;border-radius:8px">`:''}
    <div class="btns"><button class="btn plain" data-act="rcphoto" data-id="${x.id}" data-s="${s.id}">📷 ${s.pid?'写真をとり直す':'写真を付ける'}</button></div>
    <div class="btns kbe"><button class="mini edit" data-act="rcstep" data-id="${x.id}" data-s="${s.id}">✏️ 直す</button><button class="mini del" data-act="rcstepdel" data-id="${x.id}" data-s="${s.id}">削除</button></div></div>`).join('');
  setTimeout(()=>document.querySelectorAll('img[data-ph]').forEach(async el=>{ const p=await phGet(el.dataset.ph); if(p) el.src=p.img; }),0);
  return sub(h(x.name),`<div class="sec"><div class="small muted">${h(x.cat||'')}${x.from?'・'+h(x.from):''}</div>${x.mat?`<h3>材料</h3><div style="white-space:pre-wrap">${h(x.mat)}</div>`:''}${x.memo?`<h3>メモ</h3><div style="white-space:pre-wrap">${h(x.memo)}</div>`:''}${ryBtns('recipes',x.id)}</div>
    <button class="btn plain" style="width:100%;margin-bottom:8px" data-act="rcawake">${RCW.on?'💡 画面はつけたまま（押すと元に戻す）':'💡 作る間、画面を消さない'}</button>
    ${steps}<button class="btn" style="width:100%" data-act="rcstep" data-id="${x.id}">＋ 作り方の工程を足す</button>`,{crumb:'生活管理 › マイレシピ',noNext:1});
}
function ryForm(k,x){
  const F={fridge:['冷蔵庫の物',[{k:'name',label:'名前（例：牛乳）',req:1},{k:'opened',label:'開けた日',type:'date'},{k:'days',label:'開けてから何日で使い切る',type:'num'},{k:'exp',label:'賞味期限',type:'date'},{k:'memo',label:'ひとこと'}]],
    recipes:['レシピ',[{k:'name',label:'料理の名前',req:1},{k:'cat',label:'分類',type:'select',opts:RC_CATS.map(c=>[c,c])},{k:'from',label:'どこで知ったか（テレビ・自分で考えた など）'},{k:'mat',label:'材料',type:'area'},{k:'memo',label:'メモ',type:'area'}]]}[k];
  const id=x?x.id:uid();
  recEdit({title:F[0],isNew:!x,val:x||(k==='fridge'?{opened:today()}:{cat:RC_CATS[0]}),fields:F[1],doneMsg:x?'✅ 直しました':'✅ 登録しました',
    save:v=>{ S[k]=S[k]||[]; if(x) Object.assign(x,v); else S[k].push({id,...v,...(k==='recipes'?{steps:[]}:{})}); }});
}
function rcPhoto(r,s){
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='rc-file'; f.hidden=true;
  document.querySelectorAll('#rc-file').forEach(e=>e.remove()); document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1280,.82), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'料理',memo:r.name,img,thumb});
      s.pid=id; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
Object.assign(ACTS,{
  rynew:()=>ryForm('fridge',null),
  rybuy:(el,d)=>{ const x=(S.fridge||[]).find(y=>y.id===d.id); if(x){ kaiAdd(x.name); save(); toast('🛒 お買い物メモに入れました'); } },
  rcnew:()=>ryForm('recipes',null),
  rccat:(el,d)=>{ UI.rcCat=d.v; render(); },
  ryedit:(el,d)=>{ const x=(S[d.k]||[]).find(y=>y.id===d.id); if(x) ryForm(d.k,x); },
  rydel:(el,d)=>{ const x=(S[d.k]||[]).find(y=>y.id===d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？',()=>{ S[d.k]=S[d.k].filter(y=>y!==x); save(); toast('🗑 削除しました'); if(d.k==='recipes') go('myrecipe',true); else render(); }); },
  rcstep:(el,d)=>{ const r=rcFind(d.id); if(!r) return; const s=(r.steps||[]).find(y=>y.id===d.s);
    recEdit({title:'工程',isNew:!s,val:s||{},fields:[{k:'text',label:'することを書く',type:'area',req:1}],doneMsg:s?'✅ 直しました':'✅ 登録しました',save:v=>{ if(!v.text) return false; r.steps=r.steps||[]; if(s) Object.assign(s,v); else r.steps.push({id:uid(),...v}); }}); },
  rcstepdel:(el,d)=>{ const r=rcFind(d.id); if(r) askDel('この工程を<br>削除しますか？',()=>{ r.steps=r.steps.filter(y=>y.id!==d.s); save(); toast('🗑 削除しました'); render(); }); },
  rcphoto:(el,d)=>{ const r=rcFind(d.id); const s=r&&(r.steps||[]).find(y=>y.id===d.s); if(s) rcPhoto(r,s); }
});
