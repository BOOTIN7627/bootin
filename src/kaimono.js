/* ===== 🛒 お買い物メモ と 🧺 家の在庫（設計図★★、12/29）=====
   S.kai=[{id,name,done,sid}] / S.stock=[{id,name,exp,low,buys:[]}] */
const KAI_SAMPLES=['米','牛乳','たまご','パン','しょうゆ','みそ','トイレットペーパー','ティッシュ','洗剤'];
const kaiFind=(k,id)=>(S[k]||[]).find(x=>x.id===id);
function kaiAdd(name,sid){ S.kai=S.kai||[]; const old=S.kai.find(x=>x.name===name&&!x.done); if(old){ if(sid) old.sid=sid; return false; } S.kai.push({id:uid(),name,sid:sid||''}); return true; }
function stockDue(x){
  if(x.exp){ const n=Math.round((parseD(x.exp)-parseD(today()))/864e5); if(n<=3) return n<0?`賞味期限が${-n}日過ぎています`:n===0?'賞味期限は今日まで':`賞味期限まであと${n}日`; }
  const b=x.buys||[]; if(b.length>=2){ const gap=(parseD(b[b.length-1])-parseD(b[0]))/(b.length-1)/864e5; const past=(parseD(today())-parseD(b[b.length-1]))/864e5; if(past>=gap*.85) return `そろそろ（いつも約${Math.round(gap)}日でなくなります）`; }
  return '';
}
const kaiEdBtns=(k,id)=>`<div class="btns kbe"><button class="mini edit" data-act="kaiedit" data-k="${k}" data-id="${id}">✏️ 直す</button><button class="mini del" data-act="kaidel" data-k="${k}" data-id="${id}">削除</button></div>`;
const kaiInput=(id,ph,act)=>`<form class="kaiform" data-k="${act}" style="display:flex;gap:8px"><input class="search" id="${id}" placeholder="${ph}" style="flex:1;min-width:0" aria-label="${ph}"><button class="btn" type="submit" style="white-space:nowrap;flex:none">登録する</button></form>`;
function vKaimono(){
  const L=S.kai||[], todo=L.filter(x=>!x.done), done=L.filter(x=>x.done);
  const row=x=>`<div class="sec" style="padding:10px 12px"><button class="btn ${x.done?'plain':''}" data-act="kaicheck" data-id="${x.id}" style="width:100%;text-align:left;${x.done?'text-decoration:line-through;opacity:.6':''}">${x.done?'☑':'☐'} ${h(x.name)}</button>${kaiEdBtns('kai',x.id)}</div>`;
  const have=new Set(todo.map(x=>x.name));
  const shops=(S.places||[]).filter(p=>(p.genre||[]).includes('スーパー')||((p.big||[]).includes('買い物')&&p.often)).sort((a,b)=>(b.often?1:0)-(a.often?1:0));
  const sup=shops.map(p=>`<div class="sec" style="padding:10px 12px"><button class="btn plain" style="width:100%;text-align:left" data-go="place/${p.id}">🏪 ${h(p.name)} ›</button><div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(p.name+' チラシ')}">📰 チラシをさがす</a><a class="btn plain" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+' '+(p.addr||''))}">🗺️ 地図</a></div></div>`).join('')||'<p class="small muted">施設帳に「スーパー」を登録すると、ここに出ます。</p>';
  return sub('🛒 お買い物メモ',`${more('<p>買う物を書いて「登録する」。買ったら品物を押すと線が引かれます。</p><p>「家族に送る」は、今の一覧を文章でLINEなどに送ります。相手の画面とは自動でそろいません。</p><p>下のスーパーは、施設帳に入れたお店が出ます。チラシはGoogleで検索して開きます。</p>')}
    ${kaiInput('kai-new','買う物（例：牛乳）','kai')}
    <div class="choose" style="margin:6px 0">${KAI_SAMPLES.filter(n=>!have.has(n)).map(n=>`<button class="chip" data-act="kaisample" data-v="${n}">＋${n}</button>`).join('')}</div>
    ${todo.map(row).join('')||'<p class="small muted">買う物はありません。</p>'}
    ${todo.length?'<div class="btns"><button class="btn plain" data-act="kaisend">📤 家族に送る（LINEなど）</button></div>':''}
    ${done.length?`<h3>買った物</h3>${done.map(row).join('')}<div class="btns"><button class="btn" data-act="lnshop">💴 払った金額を家計簿に入れる</button><button class="btn plain" data-act="kaiclear">買った物を片づける</button></div>`:''}
    <div class="btns"><button class="btn plain" data-go="zaiko">🧺 家の在庫を見る</button></div>
    <h3>よく行くスーパー</h3>${sup}<button class="btn plain" style="width:100%" data-go="places">📒 施設帳を開いて足す</button>`,{crumb:'生活管理 › 日常管理',noNext:1});
}
function vZaiko(){
  const have=new Set((S.stock||[]).map(x=>x.name));
  const rows=(S.stock||[]).slice().sort((a,b)=>(b.low?1:0)-(a.low?1:0)).map(x=>{ const d=stockDue(x), last=(x.buys||[]).slice(-1)[0];
    return `<div class="sec" style="padding:10px 12px"><b>${h(x.name)}</b>${x.low?'　<span style="color:#c0392b">お買い物メモに入っています</span>':''}${d?`<div style="color:#c0392b">${d}</div>`:''}
    <div class="small muted">${last?'最後に買った日：'+jpDate(last):''}${x.exp?'　賞味期限：'+jpDate(x.exp):''}</div>
    <div class="btns"><button class="btn ${x.low?'plain':''}" data-act="stlow" data-id="${x.id}">残り少ない</button><button class="btn plain" data-act="stbuy" data-id="${x.id}">今日 買った</button></div>${kaiEdBtns('stock',x.id)}</div>`; }).join('');
  return sub('🧺 家の在庫',`${more('<p>米やしょうゆなど、よく使う物を登録します。「残り少ない」を押すとお買い物メモに入ります。</p><p>2回以上「買った」を記録すると、なくなる頃に「そろそろ」と「1日のカード」の下の方に出ます。出すかどうかは下のチェックで選べます。</p><p>賞味期限は「直す」で入れられます。</p>')}
    ${kaiInput('st-new','よく使う物（例：米）','stock')}
    <div class="choose" style="margin:6px 0">${KAI_SAMPLES.filter(n=>!have.has(n)).map(n=>`<button class="chip" data-act="stsample" data-v="${n}">＋${n}</button>`).join('')}</div>
    ${rows||'<p class="small muted">よく使う物を登録してください。「残り少ない」を押すとお買い物メモに入ります。</p>'}
    ${(()=>{ const L=(S.fridge||[]).filter(x=>fridgeDue(x)&&fridgeLeft(x)<=3).sort((a,b)=>fridgeDue(a).localeCompare(fridgeDue(b)));
      return L.length?`<h3>🧊 冷蔵庫の期限が近い物</h3><div class="list">${L.map(x=>`<button class="row" data-go="ryori"><span class="t"><b>${h(x.name)}</b><span>${fridgeWord(fridgeLeft(x))}</span></span><span class="go">›</span></button>`).join('')}</div>`:''; })()}
    <div class="btns"><button class="btn plain" data-go="kaimono">🛒 お買い物メモを見る</button></div>
    ${dueToggle('stock')}`,{crumb:'生活管理 › 日常管理',noNext:1});
}
const stockNew=name=>{ S.stock=S.stock||[]; if(!S.stock.some(x=>x.name===name)) S.stock.push({id:uid(),name,buys:[]}); };
function stockBought(x){ x.buys=x.buys||[]; if(x.buys[x.buys.length-1]!==today()) x.buys.push(today()); x.buys=x.buys.slice(-6); x.low=false; x.exp=''; }
const kaiDone=m=>{ save(); toast(m); render(); };
document.addEventListener('submit',e=>{ const f=e.target.closest('.kaiform'); if(!f) return; e.preventDefault();
  const v=f.querySelector('input').value.trim(); if(!v) return;
  if(f.dataset.k==='kai') kaiAdd(v); else stockNew(v); kaiDone('✅ 登録しました'); });
function kaiForm(k,x){
  const F={kai:['買う物',[{k:'name',label:'買う物',req:1}]],stock:['在庫',[{k:'name',label:'名前',req:1},{k:'exp',label:'賞味期限（なければ空）',type:'date'}]]}[k];
  recEdit({title:F[0],isNew:!x,val:x||{},fields:F[1],doneMsg:x?'✅ 直しました':'✅ 登録しました',save:v=>{ S[k]=S[k]||[]; if(x) Object.assign(x,v); else S[k].push({id:uid(),...v}); }});
}
Object.assign(ACTS,{
  kaisample:(el,d)=>{ kaiAdd(d.v); kaiDone('✅ 登録しました'); },
  stsample:(el,d)=>{ stockNew(d.v); kaiDone('✅ 登録しました'); },
  kaicheck:(el,d)=>{ const x=kaiFind('kai',d.id); if(!x) return; x.done=!x.done; const s=x.sid&&kaiFind('stock',x.sid);
    if(s){ if(x.done){ s.prev={buys:(s.buys||[]).slice(),exp:s.exp}; stockBought(s); } else if(s.prev){ Object.assign(s,s.prev,{low:true}); delete s.prev; } } save(); render(); },
  kaiclear:()=>askDel('買った物を<br>一覧から消しますか？',()=>{ S.kai=S.kai.filter(x=>!x.done); kaiDone('🗑 削除しました'); }),
  kaiedit:(el,d)=>{ const x=kaiFind(d.k,d.id); if(x) kaiForm(d.k,x); },
  kaidel:(el,d)=>{ const x=kaiFind(d.k,d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？',()=>{ S[d.k]=S[d.k].filter(y=>y!==x); kaiDone('🗑 削除しました'); }); },
  kaisend:async()=>{ const t='お買い物メモ\n'+(S.kai||[]).filter(x=>!x.done).map(x=>'・'+x.name).join('\n');
    try{ if(navigator.share){ await navigator.share({text:t}); return; } }catch(e){ if(e&&e.name==='AbortError') return; }
    try{ await navigator.clipboard.writeText(t); toast('コピーしました。LINEに貼り付けてください'); }catch(e){ toast('送れませんでした'); } },
  stlow:(el,d)=>{ const x=kaiFind('stock',d.id); if(!x) return; x.low=true; kaiAdd(x.name,x.id); kaiDone('🛒 お買い物メモに入れました'); },
  stbuy:(el,d)=>{ const x=kaiFind('stock',d.id); if(!x) return; stockBought(x); (S.kai||[]).forEach(k=>{ if(k.sid===x.id) k.done=true; }); kaiDone('✅ 登録しました'); }
});
