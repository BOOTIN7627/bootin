/* ===== 🔗 連動（12/30 本人「連動させた方がよいものはどんどん」「全部」）===== */
const lnDigits=v=>String(v||'').normalize('NFKC').replace(/[^\d]/g,'');
const lnPay=(date,cat,memo,amount)=>{ S.kakei=S.kakei||[]; S.kakei.push({id:uid(),date:date||today(),io:'out',cat,amount:+amount,memo}); };
/* 1 買い物・4 病院で払った金額を家計簿へ */
function lnPayForm(title,cat,memo){ recEdit({title,isNew:true,val:{date:today(),cat,memo},doneMsg:'✅ 家計簿に入れました',fields:[
  {k:'date',label:'払った日',type:'date',req:1},{k:'amount',label:'金額（円）',type:'num',req:1},{k:'cat',label:'分け方',type:'select',opts:KK_OUT.map(([e,n])=>[n,e+' '+n])},{k:'memo',label:'ひとこと（店や病院の名前など）'}],
  save:v=>{ const a=lnDigits(v.amount); if(!+a){ toast('金額を入れてください'); return false; } lnPay(v.date,v.cat,v.memo,a); }}); }
/* 3 レシピの材料をお買い物メモへ（選んで入れる） */
const lnMats=x=>[...new Set(String(x.mat||'').split(/[\n、,，]+/).map(t=>t.replace(/^[・\-\s]+/,'').trim()).filter(Boolean))];
FORMS.lnmat=(f,fd)=>{ const L=fd.getAll('m'); if(!L.length){ toast('入れる材料に印を付けてください'); return; } for(const n of L) kaiAdd(n); save(); document.querySelector('.sheet-bg')?.remove(); toast('🛒 '+L.length+'件をお買い物メモに入れました'); };
const _lnRecipe=vRecipe; vRecipe=function(id){ const html=_lnRecipe(id), x=rcFind(id);
  return x&&lnMats(x).length?html.replace('<h3>材料</h3>','<h3>材料</h3><div class="btns"><button class="btn plain" data-act="lnmats" data-id="'+x.id+'">🛒 材料をお買い物メモへ</button></div>'):html; };
/* 6 贈った物を、人物帳のその人の画面に */
const lnName=s=>String(s||'').replace(/[\s　]/g,'').replace(/(さん|様|さま|先生)$/,'');
function lnGifts(p){ const n=lnName(p.name), L=(S.b_gift||[]).filter(g=>n&&lnName(g.to)===n).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  return `<div class="sec"><h3>🎁 この人に贈った物</h3>${L.map(g=>`<div style="margin:0 0 8px"><b>${h(g.what||g.kind||'贈り物')}</b><div class="small">${h([g.date&&jpDate(g.date,false),g.kind,g.price&&Number(g.price).toLocaleString()+'円',g.memo].filter(Boolean).join('　'))}</div></div>`).join('')}<button class="btn plain" data-act="lngift" data-id="${p.id}">＋ 贈った物を書く</button></div>`; }
const _lnPerson=vPerson; vPerson=function(id){ const html=_lnPerson(id), p=S.people.find(x=>x.id===id);
  return p?html.replace('<div class="btns"><button class="btn plain" data-go="pedit/',lnGifts(p)+'<div class="btns"><button class="btn plain" data-go="pedit/'):html; };
/* 7 釣り船の予約を予定へ */
function lnBoat(y){ recEdit({title:'釣り船の予約',isNew:true,val:{date:today()},doneMsg:'✅ 予定に入れました',fields:[{k:'date',label:'行く日',type:'date',req:1},{k:'time',label:'集まる時刻',type:'time'},{k:'memo',label:'ひとこと（人数、ねらう魚など）'}],
  save:v=>{ const e={id:uid(),title:y.name+'（釣り船）',date:v.date,time:v.time||'',etime:'',tmode:'',cat:'hobby',rep:'',placeId:'',place:y.place||'',people:[],memo:[v.memo,y.tel&&'電話 '+y.tel].filter(Boolean).join('\n')}; S.events.push(e); if(typeof gPushOne==='function') gPushOne(e); }}); }
Object.assign(ACTS,{
  lnshop:()=>lnPayForm('買い物で払った金額','食費',''),
  lnclinic:()=>lnPayForm('病院で払った金額','医療',''),
  lnmats:(el,d)=>{ const x=rcFind(d.id); if(!x) return; sheet('🛒 お買い物メモに入れる材料',`<form data-form="lnmat"><p class="small muted" style="margin-top:0">家にある物は印を外してください。</p>${lnMats(x).map(m=>`<label class="ck" style="display:block;margin:10px 0"><input type="checkbox" name="m" value="${h(m)}" checked> ${h(m)}</label>`).join('')}<div class="btns"><button class="btn" type="submit">お買い物メモに入れる</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  lngift:(el,d)=>{ const p=S.people.find(x=>x.id===d.id); if(!p) return; const f=CHB.b_gift.f; recEdit({title:'贈った物',isNew:true,val:{to:p.name,date:today(),kind:f.find(x=>x.k==='kind').opts[0][0]},doneMsg:'✅ 登録しました',fields:f,save:v=>{ lkSave('b_gift',null,v); }}); },
  lnboat:(el,d)=>{ const y=tu().y.find(v=>v.id===d.id); if(y) lnBoat(y); }
});
