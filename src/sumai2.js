/* ===== 🚃 定期券・ICカード、🪪 運転免許証、🚚 引っ越し・リフォーム、ケアマネ・施設の連絡先（設計図★★、12/29）=====
   期限は「カード・書類と期限」(S.kigen の from) にも出す。業者と介護の連絡先は施設帳(S.places)そのもの。 */
const lkDue=from=>(S.kigen||[]).find(k=>k.from===from);
function lkSet(from,name,date,kind,pid){
  S.kigen=S.kigen||[]; const g=lkDue(from);
  if(!date){ if(g) S.kigen=S.kigen.filter(y=>y!==g); return; }
  if(g) Object.assign(g,{name,date,kind,pid:pid||g.pid}); else S.kigen.push({id:uid(),from,name,date,kind,pid});
}
const lkDate=from=>{ const g=lkDue(from); return g?g.date:''; };
const lkLine=from=>{ const g=lkDue(from); return g?`<div><b${kgLeft(g)<=kgBefore(g)?' style="color:#c0392b"':''}>${jpDate(g.date)}まで（${kgWord(kgLeft(g))}）</b></div>`:''; };
const lkBtns=(act,id)=>`<div class="btns kbe"><button class="mini edit" data-act="${act}edit" data-id="${id}">✏️ 直す</button><button class="mini del" data-act="${act}del" data-id="${id}">削除</button></div>`;
const lkPh=(list,x)=>`<div class="btns"><button class="btn plain" data-act="lkphoto" data-l="${list}" data-id="${x.id}">📷 ${x.pid?'写真をとり直す':'写真を付ける'}</button>${x.pid?`<button class="btn plain" data-act="lkshow" data-l="${list}" data-id="${x.id}">🖼️ 写真を見る</button>`:''}</div>`;
const lkSmall=a=>{ const t=a.filter(Boolean).join('　'); return t?`<div class="small">${h(t)}</div>`:''; };
const lkGet=(l,id)=>(S[l]||[]).find(x=>x.id===id);
function lkSave(l,x,v){ S[l]=S[l]||[]; if(x){ Object.assign(x,v); return x; } const t={id:uid(),...v}; S[l].push(t); return t; }
function lkDel(l,id,name,after){ askDel('「'+h(name)+'」を<br>削除しますか？',()=>{ S[l]=(S[l]||[]).filter(y=>y.id!==id); S.kigen=(S.kigen||[]).filter(y=>y.from!==l+':'+id); if(after) after(); save(); toast('🗑 削除しました'); render(); }); }

/* --- 定期券・ICカード --- */
function vTeiki(){
  const tk=(S.passes||[]).map(x=>`<div class="sec"><h3 style="margin:0 0 4px">🎫 ${h(x.route)}</h3>${lkSmall([x.type,x.price&&gdYen(x.price),x.memo])}${lkLine('passes:'+x.id)}${lkPh('passes',x)}${lkBtns('tk',x.id)}</div>`).join('');
  const ic=(S.iccards||[]).map(x=>`<div class="sec"><h3 style="margin:0 0 4px">💳 ${h(x.name)}</h3>${lkSmall([x.last4&&'下4けた '+x.last4,x.memo])}${lkBtns('ic',x.id)}</div>`).join('');
  return sub('🚃 定期券・ICカード',`${more('<p>定期券の区間と期限、交通系ICカードの控えを残す画面です。期限は「カード・書類と期限」にも出て、近づくと「1日のカード」の下の方に知らせます。</p><p>ICカードの番号は<b>下4けただけ</b>にしてください。残高は自動では分かりません。記録はこのスマホの中だけです。</p>')}
    <button class="btn big" style="width:100%" data-act="tknew">＋ 定期券を足す</button>${tk}
    <button class="btn big" style="width:100%;margin-top:12px" data-act="icnew">＋ ICカードを足す</button>${ic}`,{crumb:'生活管理 › 住まい管理',noNext:1});
}
function tkForm(x){ recEdit({title:'定期券',isNew:!x,val:x?{...x,exp:lkDate('passes:'+x.id)}:{type:'通勤'},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[
  {k:'route',label:'区間（例：三原〜広島）',req:1},{k:'type',label:'種類',type:'select',opts:['通勤','通学','その他'].map(v=>[v,v])},{k:'exp',label:'有効期限',type:'date'},{k:'price',label:'金額',type:'num'},{k:'memo',label:'ひとこと'}],
  save:v=>{ const exp=v.exp; delete v.exp; const t=lkSave('passes',x,v); lkSet('passes:'+t.id,'定期券 '+t.route,exp,'定期券',t.pid); }}); }
function icForm(x){ recEdit({title:'ICカード',isNew:!x,val:x?{wallet:true,...x}:{wallet:true},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[{k:'name',label:'カードの名前（Suica、ICOCAなど）',req:1},{k:'last4',label:'番号の下4けた',type:'num'},{k:'wallet',label:'財布に入れている（なくした時の一覧に出す）',type:'check'},{k:'lostTel',label:'なくした時の連絡先（電話。公式ページで確かめて）',type:'tel'},{k:'memo',label:'ひとこと'}],
  save:v=>{ if(v.last4&&!/^\d{1,4}$/.test(v.last4)){ toast('番号は下4けただけにしてください'); return false; } lkSave('iccards',x,v); }}); }

/* --- 運転免許証 --- */
function vMenkyo(){
  const rows=(S.licenses||[]).map(x=>`<div class="sec"><h3 style="margin:0 0 4px">🪪 ${h(x.who||'自分')}の免許証</h3>${lkSmall([x.kinds,x.cond&&'条件：'+x.cond,x.gold?'ゴールド':''])}${lkLine('licenses:'+x.id)}${x.kousyu?`<div class="small">更新講習の予定：${jpDate(x.kousyu)}</div>`:''}${lkSmall([x.memo])}${lkPh('licenses',x)}${lkBtns('mk',x.id)}</div>`).join('');
  const ac=(S.accidents||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div style="margin:8px 0"><b>${jpDate(x.date)}</b>　${h(x.what)}${lkBtns('ac',x.id)}</div>`).join('');
  return sub('🪪 運転免許証',`${more('<p>免許の種類、有効期限、条件、更新講習の予定を残す画面です。有効期限は「カード・書類と期限」にも出て、近づくと「1日のカード」の下の方に知らせます。</p><p>免許証の番号は書かないでください。写真はこのスマホの「写真帳」にだけ残ります。</p><p>下の「事故・違反の記録」は自分の控えです。</p>')}
    <button class="btn big" style="width:100%" data-act="mknew">＋ 免許証を足す</button>${rows}
    <div class="sec"><h3>事故・違反の記録</h3>${ac||'<p class="small muted">まだありません。</p>'}<button class="btn plain" data-act="acnew">＋ 記録を足す</button></div>`,{crumb:'生活管理 › 住まい管理',noNext:1});
}
function mkForm(x){ recEdit({title:'免許証',isNew:!x,val:x?{...x,exp:lkDate('licenses:'+x.id)}:{},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[
  {k:'who',label:'だれの（空なら自分）'},{k:'kinds',label:'種類（例：普通、二輪）'},{k:'exp',label:'有効期限',type:'date',req:1},{k:'cond',label:'条件（例：眼鏡等）'},{k:'gold',label:'ゴールド免許',type:'check'},{k:'kousyu',label:'更新講習の予定日',type:'date'},{k:'memo',label:'ひとこと'}],
  save:v=>{ const exp=v.exp; delete v.exp; const t=lkSave('licenses',x,v); lkSet('licenses:'+t.id,(t.who||'自分')+'の免許証',exp,'免許証',t.pid); }}); }
function acForm(x){ recEdit({title:'事故・違反',isNew:!x,val:x||{date:today()},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[{k:'date',label:'日にち',type:'date',req:1},{k:'what',label:'内容',req:1}],save:v=>{ lkSave('accidents',x,v); }}); }

/* --- 引っ越し・リフォーム・連絡先 --- */
const LL_KINDS=['ガス','電気','水道','有線放送','ネット','電話','その他'];
const MOVE_PRESET=['役所の届け（転出・転入）','郵便の転送届','ガス・電気・水道の停止と開始','ネット・電話の移転','銀行・カード・保険の住所変更','免許証の住所変更','学校・勤め先への届け','粗大ごみの申し込み','引っ越し会社の手配'];
const plOf=(big)=>S.places.filter(p=>(p.big||[]).includes(big)).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
const plRows=(big)=>plOf(big).map(p=>`<div style="margin:8px 0"><button class="ev cdrow" data-go="place/${p.id}"><span class="tm">${big==='業者'?'🧰':big==='運動'?'🏟️':big==='寺社'?'⛩️':'🏥'}</span><span class="bd"><b>${h(p.name)}</b><span>${h([(p.genre||[]).join('・'),p.tel].filter(Boolean).join('　'))}</span></span></button>
  <div class="btns">${p.tel?`<a class="btn plain" href="${telHref(p.tel)}">📞 電話</a>`:''}<a class="btn plain" href="${mapUrl(p.addr||p.name)}" target="_blank" rel="noopener">🗺️ MAP</a><a class="btn plain" href="${naviUrl(p.addr||p.name)}" target="_blank" rel="noopener">🧭 NAVI</a></div></div>`).join('')||'<p class="small muted">まだありません。</p>';
function plAdd(big,kinds){ recEdit({title:big==='業者'?'業者':big==='運動'?'施設':big==='寺社'?'お寺・神社':'連絡先',isNew:true,val:{genre:kinds[0]},doneMsg:'✅ 登録しました',fields:[{k:'name',label:'名前（会社・事業所）',req:1},{k:'genre',label:'種類',type:'select',opts:kinds.map(v=>[v,v])},{k:'tel',label:'電話番号',type:'tel'},{k:'addr',label:'住所'},{k:'memo',label:'ひとこと（担当の人など）'}],
  save:v=>{ S.places.push({id:uid(),name:v.name,big:[big],genre:[v.genre],tel:v.tel,addr:v.addr,memo:v.memo,score:0}); }}); }
function vRenraku(arg){
  const src='<p class="small muted">ここで足した連絡先は「施設帳」にも入ります。直す・削除は、名前を押して開いた画面でできます。</p>';
  if(arg==='kaigo') return sub('🏥 ケアマネ・施設の連絡先',`${src}<button class="btn big" style="width:100%" data-act="pladdkaigo">＋ 足す</button>${plRows('介護')}`,{crumb:'健康 › 自身の通所介護施設',noNext:1});
  const ll=(S.lifeline||[]).map(x=>`<div style="margin:0 0 16px"><h4 style="margin:0 0 4px">${h(x.kind)}　${h(x.name)}</h4>${lkSmall([x.where&&'お客様番号の書いてある所：'+x.where,x.memo])}${x.tel?`<div class="btns"><a class="btn plain" href="${telHref(x.tel)}">📞 ${h(x.tel)}</a></div>`:''}
    <label class="ck" style="display:block"><input type="checkbox" data-llck="stop" data-id="${x.id}" ${x.stop?'checked':''}> 引っ越し：解約・停止の手続きをした</label><label class="ck" style="display:block"><input type="checkbox" data-llck="start" data-id="${x.id}" ${x.start?'checked':''}> 引っ越し：開始の手続きをした</label>${lkBtns('ll',x.id)}</div>`).join('');
  const mv=(S.moving||[]).map(x=>`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label class="ck" style="flex:1"><input type="checkbox" data-mvck="${x.id}" ${x.done?'checked':''}> ${h(x.text)}</label><button class="mini del" data-act="mvdel" data-id="${x.id}">削除</button></div>`).join('');
  const rf=(S.reforms||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div style="margin:0 0 16px"><h4 style="margin:0 0 4px">${h(x.what)}</h4>${lkSmall([jpDate(x.date),x.by,x.cost&&gdYen(x.cost),x.war&&'保証：'+x.war,x.memo])}${lkDue('reforms:'+x.id)?'<div class="small">次の点検・修繕の目安</div>'+lkLine('reforms:'+x.id):''}${lkPh('reforms',x)}${lkBtns('rf',x.id)}</div>`).join('');
  return sub('🚚 引っ越し・リフォーム',`${more('<p>業者やライフライン（ガス・電気・水道など）の連絡先、引っ越しの手続き、リフォームの記録をまとめる画面です。</p><p>お客様番号そのものは書かず、「どこに書いてあるか」を残します。</p><p>リフォームの「次の点検の目安」を入れると「カード・書類と期限」にも出ます。</p>')}
    <div class="sec"><h3>🧰 業者の連絡先</h3>${src}${plRows('業者')}<button class="btn plain" data-act="pladdgyo">＋ 業者を足す</button></div>
    <div class="sec"><h3>💡 ライフラインの連絡先</h3>${ll}<button class="btn plain" data-act="llnew">＋ 足す</button></div>
    <div class="sec"><h3>📦 引っ越しの手続き</h3>${mv||'<button class="btn plain" data-act="mvpreset">よくある手続きを入れる</button> '}<button class="btn plain" data-act="mvnew">＋ 手続きを足す</button></div>
    <div class="sec"><h3>🔨 リフォーム・修繕の記録</h3>${rf}<button class="btn plain" data-act="rfnew">＋ 記録を足す</button></div>`,{crumb:'生活管理 › 住まい管理',noNext:1});
}
function llForm(x){ recEdit({title:'ライフライン',isNew:!x,val:x||{kind:'ガス'},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[{k:'kind',label:'種類',type:'select',opts:LL_KINDS.map(v=>[v,v])},{k:'name',label:'会社名',req:1},{k:'tel',label:'電話番号',type:'tel'},{k:'where',label:'お客様番号が書いてある場所（検針票など）'},{k:'memo',label:'ひとこと'}],save:v=>{ lkSave('lifeline',x,v); }}); }
function rfForm(x){ recEdit({title:'リフォーム・修繕',isNew:!x,val:x?{...x,next:lkDate('reforms:'+x.id)}:{date:today()},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[{k:'date',label:'日にち',type:'date',req:1},{k:'what',label:'内容（例：外壁の修繕）',req:1},{k:'by',label:'業者'},{k:'cost',label:'費用',type:'num',kk:{cat:'住まい'}},{k:'war',label:'保証（例：10年）'},{k:'next',label:'次の点検・修繕の目安',type:'date'},{k:'memo',label:'ひとこと'}],
  save:v=>{ const nx=v.next; delete v.next; const t=lkSave('reforms',x,v); lkSet('reforms:'+t.id,t.what+'の次の点検',nx,'その他',t.pid); }}); }
const LK_NAME={passes:x=>'定期券 '+x.route,licenses:x=>(x.who||'自分')+'の免許証',reforms:x=>x.what};
function lkPhoto(l,x){
  document.querySelectorAll('#lk-file').forEach(e=>e.remove());
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='lk-file'; f.hidden=true; document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:LK_NAME[l](x),img,thumb});
      x.pid=id; const g=lkDue(l+':'+x.id); if(g) g.pid=id; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
document.addEventListener('change',e=>{ const d=e.target.dataset||{};
  if(d.llck){ const x=lkGet('lifeline',d.id); if(x){ x[d.llck]=e.target.checked; save(); toast('✅ 登録しました'); } }
  else if(d.mvck){ const x=lkGet('moving',d.mvck); if(x){ x.done=e.target.checked; save(); toast('✅ 登録しました'); } } });
const lkOf=(l,fn)=>(el,d)=>{ const x=lkGet(l,d.id); if(x) fn(x); };
Object.assign(ACTS,{
  tknew:()=>tkForm(null), tkedit:lkOf('passes',tkForm), tkdel:lkOf('passes',x=>lkDel('passes',x.id,x.route)),
  icnew:()=>icForm(null), icedit:lkOf('iccards',icForm), icdel:lkOf('iccards',x=>lkDel('iccards',x.id,x.name)),
  mknew:()=>mkForm(null), mkedit:lkOf('licenses',mkForm), mkdel:lkOf('licenses',x=>lkDel('licenses',x.id,(x.who||'自分')+'の免許証')),
  acnew:()=>acForm(null), acedit:lkOf('accidents',acForm), acdel:lkOf('accidents',x=>lkDel('accidents',x.id,x.what)),
  llnew:()=>llForm(null), lledit:lkOf('lifeline',llForm), lldel:lkOf('lifeline',x=>lkDel('lifeline',x.id,x.name)),
  rfnew:()=>rfForm(null), rfedit:lkOf('reforms',rfForm), rfdel:lkOf('reforms',x=>lkDel('reforms',x.id,x.what)),
  pladdgyo:()=>plAdd('業者',['引っ越し会社','清掃会社','リフォーム業者','その他の業者']),
  pladdkaigo:()=>plAdd('介護',['ケアマネ事業所','デイサービス','デイケア','訪問介護','訪問看護','地域包括支援センター','老人ホーム','その他の施設']),
  mvpreset:()=>{ S.moving=MOVE_PRESET.map(text=>({id:uid(),text})); save(); toast('✅ 登録しました'); render(); },
  mvnew:()=>recEdit({title:'手続き',isNew:true,val:{},doneMsg:'✅ 登録しました',fields:[{k:'text',label:'手続き',req:1}],save:v=>{ lkSave('moving',null,v); }}),
  mvdel:(el,d)=>{ const x=lkGet('moving',d.id); if(x) askDel('「'+h(x.text)+'」を<br>削除しますか？',()=>{ S.moving=S.moving.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  lkphoto:(el,d)=>{ const x=lkGet(d.l,d.id); if(x) lkPhoto(d.l,x); },
  lkshow:async(el,d)=>{ const x=lkGet(d.l,d.id); const p=x&&x.pid&&await phGet(x.pid); if(!p){ toast('写真が見つかりません'); return; } sheet('🖼️ 写真',`<img src="${p.img}" alt="" style="width:100%">`); }
});
