/* ===== 📇 期限の一覧と大切な書類（設計図★★・♠♠、12/29）=====
   S.kigen=[{id,kind,name,date,memo,pid}] 写真はカメラ・写真帳と同じ保管場所。番号は書かせない。 */
const KG_KINDS=['免許証','保険証','パスポート','車検','定期券','保険','会員証・カード','その他'];
const kgDays=()=>Number(S.set.kgDays)||30;
const kgLeft=x=>Math.round((parseD(x.date)-parseD(today()))/864e5);
const kgBefore=x=>Number(x.before)||kgDays();
const kgWord=n=>n<0?`${-n}日 過ぎています`:n===0?'今日まで':`あと${n}日`;
const kgList=()=>(S.kigen||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));
function vKigen(){
  const rows=kgList().map(x=>{ const n=kgLeft(x); return `<div class="sec"><h3 style="margin:0 0 4px">${h(x.name)}</h3><div class="small">${h(x.kind)}　${jpDate(x.date)}まで</div>
    <div><b${n<=kgBefore(x)&&x.done!==x.date?' style="color:#c0392b"':''}>${kgWord(n)}</b></div>${x.done===x.date?`<div class="small">✅ 完了（1日のカードには出ません） <button class="mini" data-act="dueundo" data-k="kigen" data-id="${x.id}">元に戻す</button></div>`:''}${x.memo?`<div class="small">${h(x.memo)}</div>`:''}
    <div class="btns"><button class="btn plain" data-act="kgphoto" data-id="${x.id}">📷 ${x.pid?'写真をとり直す':'写真を付ける'}</button>${x.pid?`<button class="btn plain" data-act="kgshow" data-id="${x.id}">🖼️ 写真を見る</button>`:''}</div>
    <div class="btns kbe"><button class="mini edit" data-act="kgedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="kgdel" data-id="${x.id}">削除</button></div></div>`; }).join('');
  return sub('📇 期限の一覧',`${more('<p>免許証・保険証・車検など、期限のある物をまとめておく画面です。「＋ 期限を足す」で種類と日にちを入れます。写真も付けられます。</p><p>期限が近づくと「1日のカード」の下の方に出ます。押して「完了」にすると出なくなります。新しい期限に直すと、また近くで出ます。出すかどうかは下のチェックで選べます。</p><p>番号（免許証番号など）は書かないでください。写真はこのスマホの「写真帳」にも入り、バックアップのファイルにも含まれます。閉じている間は鳴りません。</p>')}
    <button class="btn big" style="width:100%" data-act="kgnew">＋ 期限を足す</button>
    ${rows||'<p class="small muted">まだ登録がありません。免許証・保険証・パスポート・車検・定期券などの期限を足してください。</p>'}
    <div class="sec"><div class="f"><label for="kg-days">1日のカードに出すのは何日前から（いつもの日数）</label><select id="kg-days">${[7,14,30,60,90].map(n=>`<option value="${n}" ${n===kgDays()?'selected':''}>${n}日前から</option>`).join('')}</select></div></div>
    ${dueToggle('kigen')}`,{crumb:'私と家族 › プライベート',noNext:1});
}
function kgForm(x){
  const isNew=!x;
  recEdit({title:'期限',isNew,val:x||{kind:KG_KINDS[0]},doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:[
    {k:'kind',label:'種類',type:'select',opts:KG_KINDS.map(k=>[k,k])},{k:'name',label:'名前（空なら種類の名前）'},{k:'date',label:'期限の日',type:'date',req:1},{k:'before',label:'何日前から知らせる',type:'select',opts:[['','いつもの通り（下で選んだ日数）'],...[7,14,30,60,90,180].map(n=>[n,n+'日前から'])]},{k:'memo',label:'ひとこと'}],
    save:v=>{ v.name=v.name||v.kind; S.kigen=S.kigen||[]; if(isNew) S.kigen.push({id:uid(),...v}); else Object.assign(x,v); }});
}
const kgFind=id=>(S.kigen||[]).find(x=>x.id===id);
function kgPhoto(x){
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='kg-file'; f.hidden=true;
  document.querySelectorAll('#kg-file').forEach(e=>e.remove()); document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:x.name,img,thumb});
      x.pid=id; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
document.addEventListener('change',e=>{ if(e.target.id==='kg-days'){ S.set.kgDays=Number(e.target.value); save(); toast('✅ 登録しました'); render(); } });
Object.assign(ACTS,{
  kgnew:()=>kgForm(null),
  kgedit:(el,d)=>{ const x=kgFind(d.id); if(x) kgForm(x); },
  kgdel:(el,d)=>{ const x=kgFind(d.id); if(x) askDel('「'+h(x.name)+'」の期限を<br>削除しますか？<br><small>写真は写真帳に残ります</small>',()=>{ S.kigen=S.kigen.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  kgphoto:(el,d)=>{ const x=kgFind(d.id); if(x) kgPhoto(x); },
  kgshow:async(el,d)=>{ const x=kgFind(d.id); const p=x&&x.pid&&await phGet(x.pid); if(!p){ toast('写真が見つかりません'); return; } sheet('🖼️ '+h(x.name),`<img src="${p.img}" alt="${h(x.name)}" style="width:100%">`); }
});
/* 12/29 本人：期限の表示はホームに出さず、1日のカードの下の方に。済むまで出し、押して「完了」で消す */
const DUE={
  kigen:{em:'📇',L:()=>(S.kigen||[]).filter(x=>!String(x.from||'').startsWith('toku:')),date:x=>x.date,key:x=>x.date,near:x=>kgLeft(x)<=kgBefore(x),word:x=>x.name+'の期限',sub:x=>kgWord(kgLeft(x))+'　'+jpDate(x.date),go:'kigen'},
  toku:{em:'🏷️',L:()=>(S.kigen||[]).filter(x=>String(x.from||'').startsWith('toku:')),date:x=>x.date,key:x=>x.date,near:x=>kgLeft(x)<=kgBefore(x),word:x=>x.name+'の期限',sub:x=>kgWord(kgLeft(x))+'　'+jpDate(x.date),go:'toku'},
  fridge:{em:'🧊',L:()=>S.fridge||[],date:x=>fridgeDue(x),key:x=>fridgeDue(x),near:x=>!!fridgeDue(x)&&fridgeLeft(x)<=2,word:x=>x.name,sub:x=>fridgeWord(fridgeLeft(x)),go:'ryori'},
  stock:{em:'🧺',L:()=>(S.stock||[]).filter(x=>!x.low),date:x=>x.exp||'',key:x=>(x.buys||[]).slice(-1)[0]+'|'+(x.exp||''),near:x=>!!stockDue(x),word:x=>x.name,sub:x=>stockDue(x),go:'zaiko'},
  clean:{em:'🧹',L:()=>(S.clean||[]).filter(x=>x.last),date:x=>cleanNext(x),key:x=>x.last,near:x=>cleanNext(x)<=today(),word:x=>x.name+'の掃除',sub:x=>'前回 '+jpDate(x.last),go:'souji',finish:x=>{ x.last=today(); delete x.done; }}
};
const dueDone=(k,x)=>x.done===DUE[k].key(x);
/* 12/30 本人「1日のカードに出すかは、すべて利用者が選べる。割引券などは初めはオフ」。前からある知らせは初めはオンのまま */
const DUE_OFF0={toku:true};
const dueOn=k=>{ const o=S.set.dueOff||{}; return k in o?!o[k]:!DUE_OFF0[k]; };
const DUE_NAMES=[['kigen','📇 期限の一覧（免許証・保険証・車検など）'],['toku','🏷️ 割引券・ポイントカード・シルバー割引の期限'],['fridge','🧊 冷蔵庫の期限・開けた日'],['stock','🧺 買い置きの賞味期限・そろそろ'],['clean','🧹 掃除の時期'],['meds','💊 この日のお薬'],['gomi','🗑️ ゴミ出し']];
const dueCk=(k,label)=>`<label class="ck" style="display:block;margin:12px 0"><input type="checkbox" data-duetg="${k}" ${dueOn(k)?'checked':''}> ${label}</label>`;
function dueDay(s){
  const t=today(); if(s<t) return '';
  const rows=Object.entries(DUE).filter(([k])=>dueOn(k)).map(([k,d])=>d.L().filter(x=>!dueDone(k,x)&&(s===t?d.near(x):d.date(x)===s)).sort((a,b)=>String(d.date(a)).localeCompare(String(d.date(b))))
    .map(x=>`<button class="ev cdrow" data-act="dueopen" data-k="${k}" data-id="${x.id}"><span class="tm">${d.em}</span><span class="bd"><b>${h(d.word(x))}</b><span>${s===t?d.sub(x):'この日まで'}</span></span></button>`).join('')).join('');
  return rows?`<div class="sec daydue"><h3>⏰ 期限と、そろそろの物</h3><div class="evs cdrows">${rows}</div></div>`:'';
}
/* 12/29 本人：出すかどうかは各自で選ぶ */
const dueToggle=k=>dueCk(k,'「1日のカード」に知らせを出す');
document.addEventListener('change',e=>{ const k=e.target.dataset&&e.target.dataset.duetg; if(!k) return; S.set.dueOff=S.set.dueOff||{}; S.set.dueOff[k]=!e.target.checked; save(); toast('✅ 登録しました'); if(!e.target.closest('.sheet-bg')) return; render(); });
const dueFind=d=>(DUE[d.k]?DUE[d.k].L():[]).find(x=>x.id===d.id);
Object.assign(ACTS,{
  duepick:()=>sheet('⚙️ 1日のカードに出すもの',`<p class="small muted" style="margin-top:0">チェックを入れた物だけ出ます。予定とメモはいつも出ます。</p>${DUE_NAMES.map(([k,n])=>dueCk(k,n)).join('')}<div class="btns"><button class="btn w" data-act="closesheet">閉じる</button></div>`),
  dueopen:(el,d)=>{ const x=dueFind(d); if(!x) return; const u=DUE[d.k];
    sheet(u.em+' '+h(u.word(x)),`<p style="margin-top:0">${h(u.sub(x))}</p><button class="btn big" style="width:100%" data-act="duedone" data-k="${d.k}" data-id="${x.id}">✅ 完了（もう表示しない）</button>
    <div class="btns"><button class="btn plain" data-act="duego" data-k="${d.k}">中身を開く</button><button class="btn plain" data-act="closesheet">やめる</button></div>`); },
  duedone:(el,d)=>{ const x=dueFind(d); document.querySelector('.sheet-bg')?.remove(); if(!x) return; if(DUE[d.k].finish) DUE[d.k].finish(x); else x.done=DUE[d.k].key(x); save(); toast('✅ 完了にしました'); render(); },
  duego:(el,d)=>{ document.querySelector('.sheet-bg')?.remove(); go(DUE[d.k].go); },
  dueundo:(el,d)=>{ const x=dueFind(d); if(!x) return; delete x.done; save(); toast('元に戻しました'); render(); }
});
