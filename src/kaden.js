/* ===== 🔌 家電・家具の帳（設計図★★、12/29）=====
   S.goods=[{id,kind,name,maker,model,bought,shop,price,w,d,ht,wt,place,url,parts,memo,pid,wpid,mpid,reps:[{id,date,what,by,cost}]}]
   保証期限は「カード・書類と期限」(S.kigen の goodsId) だけに持つ。写真は写真帳と同じ保管場所。 */
const GD_KINDS=['家電','家具','部屋・窓'];
const gdList=()=>S.goods||[];
const gdFind=id=>gdList().find(x=>x.id===id);
const gdWar=x=>(S.kigen||[]).find(k=>k.goodsId===x.id);
const gdSize=x=>[x.w&&'幅'+x.w,x.d&&'奥行き'+x.d,x.ht&&'高さ'+x.ht].filter(Boolean).join('×')+(x.wt?'　重さ'+x.wt+'kg':'');
const gdYen=v=>{ const n=Number(String(v).replace(/[,，円]/g,'')); return v&&!isNaN(n)?n.toLocaleString()+'円':v; };
const gdRow=x=>{ const k=gdWar(x); return `<button class="ev cdrow" data-act="gdopen" data-id="${x.id}"><span class="tm">${x.kind==='家電'?'🔌':x.kind==='家具'?'🛋️':'🪟'}</span><span class="bd"><b>${h(x.name)}</b><span>${h([x.place,x.maker,x.model,gdSize(x)].filter(Boolean).join('　'))}${k?'　保証 '+jpDate(k.date)+'まで':''}</span></span></button>`; };
function gdRows(){
  const q=(UI.gdq||'').trim().toLowerCase(), f=UI.gdk||'';
  const rows=gdList().filter(x=>(!f||x.kind===f)&&(!q||[x.name,x.maker,x.model,x.place,x.shop,x.parts,x.memo].join(' ').toLowerCase().includes(q))).sort((a,b)=>String(a.place||'').localeCompare(String(b.place||''),'ja')||a.name.localeCompare(b.name,'ja'));
  return rows.length?`<div class="evs cdrows">${rows.map(gdRow).join('')}</div>`:`<p class="small muted">${gdList().length?'見つかりませんでした。':'まだ登録がありません。「＋ 足す」で、冷蔵庫やエアコンから入れてみてください。'}</p>`;
}
function vKaden(id){
  const x=id&&gdFind(id); if(x) return gdDetail(x);
  return sub('🔌 家電・家具の帳',`${more('<p>家電・家具・部屋や窓の大きさをまとめておく画面です。買い替えや修理、引っ越しのときに役立ちます。</p><p>型番、買った日と店、サイズ、保証書の写真、説明書、修理の記録、フィルターなどの型番が入れられます。分かる所だけで大丈夫です。</p><p>保証の期限を入れると「カード・書類と期限」にも出て、近づくと「1日のカード」の下の方に知らせます。</p><p>記録はこのスマホの中だけに残ります。</p>')}
    <button class="btn big" style="width:100%" data-act="gdnew">＋ 足す</button>
    ${gdList().length>5?searchBox('gd-q','名前・型番・置き場所でさがす',UI.gdq):''}
    ${gdList().length?`<div class="btns">${[['','全部'],...GD_KINDS.map(k=>[k,k])].map(([k,n])=>`<button class="mini${(UI.gdk||'')===k?' on':''}" data-act="gdkind" data-k="${k}">${(UI.gdk||'')===k?'✓ ':''}${n}</button>`).join('')}</div>`:''}
    <div id="gd-list">${gdRows()}</div>`,{crumb:'生活管理 › 住まい管理',noNext:1});
}
const GD_PH=[['pid','品物'],['wpid','保証書'],['mpid','説明書']];
function gdDetail(x){
  const k=gdWar(x), line=(l,v)=>v?`<div><span class="small muted">${l}</span><br>${v}</div>`:'';
  return sub(h(x.name),`<div class="sec">${line('種類',h(x.kind))}${line('置き場所',h(x.place||''))}${line('メーカー・型番',h([x.maker,x.model].filter(Boolean).join('　')))}${line('サイズ（cm）',h(gdSize(x)))}
      ${line('買った日',x.bought?jpDate(x.bought):'')}${line('買った店',x.shop?h(x.shop)+' <a class="mini" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.shop)+'" target="_blank" rel="noopener">🗺️ 地図</a>':'')}${line('値段',h(gdYen(x.price)||''))}
      ${line('保証',k?jpDate(k.date)+'まで（'+kgWord(kgLeft(k))+'）':'')}${line('フィルターなど消耗品の型番',h(x.parts||'').replace(/\n/g,'<br>'))}${line('ひとこと',h(x.memo||''))}
      ${x.url&&/^https?:\/\//.test(x.url)?`<div class="btns"><a class="btn plain" href="${h(x.url)}" target="_blank" rel="noopener">📖 説明書のページを開く</a></div>`:''}
      <div class="btns kbe"><button class="mini edit" data-act="gdedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="gddel" data-id="${x.id}">削除</button></div></div>
    <div class="sec"><h3>📷 写真</h3>${GD_PH.map(([s,n])=>`<div class="btns"><button class="btn plain" data-act="gdphoto" data-id="${x.id}" data-s="${s}">${x[s]?n+'の写真をとり直す':n+'の写真を付ける'}</button>${x[s]?`<button class="btn plain" data-act="gdshow" data-id="${x.id}" data-s="${s}">🖼️ 見る</button>`:''}</div>`).join('')}</div>
    <div class="sec"><h3>🔧 修理の記録</h3>${(x.reps||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div style="margin:8px 0"><b>${jpDate(r.date)}</b>　${h(r.what)}<div class="small">${h([r.by,gdYen(r.cost)].filter(Boolean).join('　'))}</div><button class="mini edit" data-act="gdrep" data-id="${x.id}" data-r="${r.id}">✏️ 直す</button> <button class="mini del" data-act="gdrepdel" data-id="${x.id}" data-r="${r.id}">削除</button></div>`).join('')||'<p class="small muted">まだありません。</p>'}
      <button class="btn plain" data-act="gdrep" data-id="${x.id}">＋ 修理を足す</button></div>`,{crumb:'住まい管理 › 家電・家具の帳',noNext:1});
}
function gdForm(x){
  const isNew=!x, k=x&&gdWar(x);
  recEdit({title:'家電・家具',isNew,val:x?{...x,war:k?k.date:''}:{kind:UI.gdk||'家電'},doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:[
    {k:'kind',label:'種類',type:'select',opts:GD_KINDS.map(v=>[v,v])},{k:'name',label:'名前（例：冷蔵庫、居間の窓）',req:1},{k:'place',label:'置き場所（部屋）'},{k:'maker',label:'メーカー（ブランド）'},{k:'model',label:'型番'},
    {k:'w',label:'幅（cm）',type:'num'},{k:'d',label:'奥行き（cm）',type:'num'},{k:'ht',label:'高さ（cm）',type:'num'},{k:'wt',label:'重さ（kg）',type:'num'},
    {k:'bought',label:'買った日（だいたいでよい）',type:'date'},{k:'shop',label:'買った店',pl:'買い物'},{k:'price',label:'値段',type:'num',kk:{cat:'住まい',date:'bought'}},{k:'war',label:'保証が切れる日',type:'date'},
    {k:'url',label:'説明書のページ（https://〜）',type:'url'},{k:'parts',label:'フィルターなど消耗品の型番',type:'area'},{k:'memo',label:'ひとこと'}],
    save:v=>{ const war=v.war; delete v.war; let t=x; S.goods=S.goods||[]; if(isNew){ t={id:uid(),...v}; S.goods.push(t); } else Object.assign(t,v);
      S.kigen=S.kigen||[]; const g=gdWar(t);
      if(!war){ if(g) S.kigen=S.kigen.filter(y=>y!==g); }
      else if(g){ g.date=war; g.name=t.name+'の保証'; } else S.kigen.push({id:uid(),kind:'その他',name:t.name+'の保証',date:war,goodsId:t.id}); }});
}
function gdRep(x,r){
  recEdit({title:'修理',isNew:!r,val:r||{date:today()},doneMsg:r?'✅ 直しました':'✅ 登録しました',fields:[{k:'date',label:'日にち',type:'date',req:1},{k:'what',label:'何を直したか',req:1},{k:'by',label:'頼んだ所'},{k:'cost',label:'費用',type:'num',kk:{cat:'住まい'}}],
    save:v=>{ x.reps=x.reps||[]; if(r) Object.assign(r,v); else x.reps.push({id:uid(),...v}); }});
}
function gdPhoto(x,s){
  document.querySelectorAll('#gd-file').forEach(e=>e.remove());
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='gd-file'; f.hidden=true; document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:x.name+'の'+GD_PH.find(p=>p[0]===s)[1],img,thumb});
      x[s]=id; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
document.addEventListener('input',e=>{ if(e.target.id==='gd-q'){ UI.gdq=e.target.value; const l=document.getElementById('gd-list'); if(l) l.innerHTML=gdRows(); } });
Object.assign(ACTS,{
  gdnew:()=>gdForm(null),
  gdopen:(el,d)=>go('kaden/'+d.id),
  gdkind:(el,d)=>{ UI.gdk=d.k; render(); },
  gdedit:(el,d)=>{ const x=gdFind(d.id); if(x) gdForm(x); },
  gddel:(el,d)=>{ const x=gdFind(d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？<br><small>保証の期限も消えます。写真は写真帳に残ります</small>',()=>{ S.goods=S.goods.filter(y=>y!==x); S.kigen=(S.kigen||[]).filter(y=>y.goodsId!==x.id); save(); toast('🗑 削除しました'); go('kaden'); }); },
  gdphoto:(el,d)=>{ const x=gdFind(d.id); if(x) gdPhoto(x,d.s); },
  gdshow:async(el,d)=>{ const x=gdFind(d.id); const p=x&&x[d.s]&&await phGet(x[d.s]); if(!p){ toast('写真が見つかりません'); return; } sheet('🖼️ '+h(x.name),`<img src="${p.img}" alt="${h(x.name)}" style="width:100%">`); },
  gdrep:(el,d)=>{ const x=gdFind(d.id); if(x) gdRep(x,(x.reps||[]).find(r=>r.id===d.r)); },
  gdrepdel:(el,d)=>{ const x=gdFind(d.id); const r=x&&(x.reps||[]).find(y=>y.id===d.r); if(r) askDel('「'+h(r.what)+'」の記録を<br>削除しますか？',()=>{ x.reps=x.reps.filter(y=>y!==r); save(); toast('🗑 削除しました'); render(); }); }
});
