/* ===== 🏥 自身の通所介護施設（通所の毎日・助成と手続き、設計図★★・♠♠、12/29）=====
   S.care={fac,staff,cm,cmtel,level,days:[],t1,t2,evIds:[],bathEvery,cityq,pid} 予定はカレンダー、利用料は家計簿に入る。 */
const cr=()=>S.care||(S.care={});
const CR_WD=['日','月','火','水','木','金','土'];
const crNav=cur=>`<div class="btns">${[['kaigo','施設と担当'],['tsusho','通所の毎日'],['josei','助成と手続き']].map(([r,n])=>`<button class="mini${r===cur?' on':''}" data-go="${r}">${r===cur?'✓ ':''}${n}</button>`).join('')}</div>`;
const crPage=(cur,title,help,body)=>sub(title,`${crNav(cur)}${more(help)}${body}`,{crumb:'健康 › 自身の通所介護施設',noNext:1});
const crRow=(l,v)=>v?`<div><span class="small muted">${l}</span><br>${h(v)}</div>`:'';
function vKaigo(){ const c=cr();
  return crPage('kaigo','🏥 通っている施設と担当','<p>通っている施設、日程、担当の人、ケアマネの連絡先を1か所に残す画面です。記録はこのスマホの中だけです。</p>',
    `<div class="sec">${crRow('通っている施設',c.fac)}${crRow('担当の人',c.staff)}${crRow('通う曜日',(c.days||[]).map(i=>CR_WD[i]).join('・'))}${crRow('ケアマネ',c.cm)}${c.cmtel?`<div class="btns"><a class="btn plain" href="${telHref(c.cmtel)}">📞 ケアマネに電話</a></div>`:''}
      <button class="btn big" style="width:100%" data-act="crfac">✏️ ${c.fac||c.cm?'直す':'入れる'}</button></div>
    <div class="sec"><h3>ケアマネ・施設の連絡先</h3><p class="small muted">ここで足した連絡先は「施設帳」にも入ります。直す・削除は、名前を押して開いた画面でできます。</p>${plRows('介護')}<button class="btn plain" data-act="pladdkaigo">＋ 足す</button></div>`);
}
function vTsusho(){ const c=cr(), t=today();
  const baths=(S.baths||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)), last=baths[0], ev=Number(c.bathEvery)||0;
  const next=last&&ev?ymd(new Date(parseD(last.date).getTime()+ev*864e5)):'';
  const bag=(S.careBag||[]).map(x=>`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label class="ck" style="flex:1"><input type="checkbox" data-bag="${x.id}" ${x.on===t?'checked':''}> ${h(x.text)}</label><button class="mini del" data-act="crbagdel" data-id="${x.id}">削除</button></div>`).join('');
  const notes=(S.careNotes||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div style="margin:0 0 16px"><b>${jpDate(x.date)}</b><div>${h(x.text).replace(/\n/g,'<br>')}</div>${lkPh('careNotes',x)}${lkBtns('crn',x.id)}</div>`).join('');
  return crPage('tsusho','🚐 通所の毎日','<p>利用日と送迎の時間を選ぶと、カレンダーに毎週の予定が入ります。</p><p>入浴した日、持ち物、施設からの連絡（連絡帳の写真）、ショートステイの予定も残せます。持ち物のチェックは次の日には外れます。</p>',
    `<div class="sec"><h3>利用日と送迎</h3>${(c.days||[]).length?`<div>毎週 ${c.days.map(i=>CR_WD[i]).join('・')}　${c.t1?'迎え '+h(c.t1):''}${c.t2?'　送り '+h(c.t2):''}</div>`:'<p class="small muted">まだ決めていません。</p>'}<button class="btn big" style="width:100%" data-act="crdays">曜日と時間を決める</button></div>
    <div class="sec"><h3>🛁 入浴の記録</h3>${last?`<div>前回：${jpDate(last.date)}（${h(last.where)}）</div>`:'<p class="small muted">まだありません。</p>'}${next?`<div><b${next<=t?' style="color:#c0392b"':''}>次の目安：${jpDate(next)}</b></div>`:''}
      <div class="btns"><button class="btn" data-act="crbath" data-w="施設">今日 施設で入った</button><button class="btn" data-act="crbath" data-w="家">今日 家で入った</button></div>
      <div class="f"><label for="cr-every">次の目安（何日おき）</label><select id="cr-every">${[0,1,2,3,4,7].map(n=>`<option value="${n}" ${n===ev?'selected':''}>${n?n+'日おき':'出さない'}</option>`).join('')}</select></div>
      ${baths.slice(0,5).map(x=>`<div class="small">${jpDate(x.date)}　${h(x.where)} <button class="mini del" data-act="crbathdel" data-id="${x.id}">削除</button></div>`).join('')}</div>
    <div class="sec"><h3>🎒 持ち物チェック</h3>${bag}<div class="btns">${bag?'':'<button class="btn plain" data-act="crbagpre">よくある持ち物を入れる</button>'}<button class="btn plain" data-act="crbagnew">＋ 持ち物を足す</button></div></div>
    <div class="sec"><h3>📒 施設からの連絡</h3>${notes}<button class="btn plain" data-act="crnnew">＋ 連絡を足す</button></div>
    <div class="sec"><h3>🛏️ ショートステイ</h3><button class="btn plain" data-act="crshort">＋ 予定を入れる</button><div class="btns"><button class="mini" data-go="cal">📅 カレンダーを開く</button></div></div>`);
}
function vJosei(){ const c=cr();
  const tk=(S.careTickets||[]).map(x=>`<div style="margin:0 0 16px"><h4 style="margin:0 0 4px">${h(x.name)}　残り ${Number(x.left)||0}枚</h4>${lkLine('careTickets:'+x.id)}${lkSmall([x.memo])}<button class="btn" data-act="crtkuse" data-id="${x.id}" ${Number(x.left)>0?'':'disabled'}>1枚 使った</button>${lkBtns('crtk',x.id)}</div>`).join('');
  const city=c.cityq||(S.set.home&&S.set.home.addr)||'';
  return crPage('josei','📝 助成と手続き','<p>タクシー券やおむつ券などの残り枚数、要介護度と認定の更新日、利用料を残す画面です。</p><p>期限は「カード・書類と期限」にも出て、近づくと「1日のカード」の下の方に知らせます。利用料は「家計簿」の医療に入ります。</p><p>制度の中身は市区町村で違います。市のページやケアマネに確かめてください。</p>',
    `<div class="sec"><h3>要介護度と認定</h3>${crRow('要介護度',c.level)}${lkLine('care:nintei')}<button class="btn plain" data-act="crlevel">✏️ 入れる・直す</button></div>
    <div class="sec"><h3>🎫 助成の券</h3>${tk}<button class="btn plain" data-act="crtknew">＋ 券を足す</button></div>
    <div class="sec"><h3>💴 利用料</h3><button class="btn plain" data-act="crfee">＋ 払った利用料を家計簿に入れる</button></div>
    <div class="sec"><h3>🏛️ 市の福祉のページ</h3><div class="f"><label for="cr-city">住んでいる市区町村</label><input id="cr-city" value="${h(city)}" placeholder="例：三原市"></div><button class="btn big" style="width:100%" data-act="crcity">市の福祉のページをさがす</button></div>`);
}
const crEv=o=>({id:uid(),time:'',etime:'',rep:'',place:'',placeId:'',people:[],memo:'',...o});
const CR_F=(title,val,fields,save,isNew)=>recEdit({title,isNew,val,doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields,save});
const crnForm=x=>CR_F('施設からの連絡',x||{date:today()},[{k:'date',label:'日にち',type:'date',req:1},{k:'text',label:'内容（写真だけなら「連絡帳」など）',type:'area',req:1}],v=>{ lkSave('careNotes',x,v); },!x);
const crtkForm=x=>CR_F('券',x?{...x,exp:lkDate('careTickets:'+x.id)}:{},[{k:'name',label:'券の名前（例：タクシー券）',req:1},{k:'left',label:'残りの枚数',type:'num',req:1},{k:'exp',label:'使える期限',type:'date'},{k:'memo',label:'ひとこと'}],
  v=>{ const exp=v.exp; delete v.exp; const t=lkSave('careTickets',x,v); lkSet('careTickets:'+t.id,t.name,exp,'その他'); },!x);
LK_NAME.careNotes=x=>'施設の連絡 '+x.date;
document.addEventListener('change',e=>{ const t=e.target;
  if(t.id==='cr-every'){ cr().bathEvery=+t.value; save(); toast('✅ 登録しました'); render(); }
  else if(t.dataset&&t.dataset.bag){ const x=lkGet('careBag',t.dataset.bag); if(x){ x.on=t.checked?today():''; save(); } } });
Object.assign(ACTS,{
  crfac:()=>CR_F('施設と担当',cr(),[{k:'fac',label:'通っている施設',pl:'介護'},{k:'staff',label:'担当の人'},{k:'cm',label:'ケアマネの名前'},{k:'cmtel',label:'ケアマネの電話番号',type:'tel'}],v=>{ Object.assign(cr(),v); }),
  crdays:()=>CR_F('利用日と送迎',cr(),[{k:'days',label:'通う曜日',type:'checks',opts:CR_WD.map((w,i)=>[i,w])},{k:'t1',label:'迎えの時刻',type:'time'},{k:'t2',label:'送りの時刻',type:'time'}],v=>{ const c=cr(); v.days=v.days.map(Number); Object.assign(c,v);
    const old=c.evIds||[]; S.events=S.events.filter(e=>!old.includes(e.id));
    c.evIds=v.days.map(w=>{ const d=new Date(); d.setDate(d.getDate()+(w-d.getDay()+7)%7); const e=crEv({title:'デイサービス'+(c.fac?'（'+c.fac+'）':''),date:ymd(d),time:v.t1,etime:v.t2,cat:'health',rep:'w'}); S.events.push(e); return e.id; }); }),
  crbath:(el,d)=>{ S.baths=S.baths||[]; S.baths.push({id:uid(),date:today(),where:d.w}); save(); toast('✅ 登録しました'); render(); },
  crbathdel:(el,d)=>{ const x=lkGet('baths',d.id); if(x) askDel(jpDate(x.date)+'の入浴の記録を<br>削除しますか？',()=>{ S.baths=S.baths.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  crbagpre:()=>{ S.careBag=['着替え','タオル','おむつ・パッド','飲んでいる薬','連絡帳','上ばき','歯ブラシ'].map(text=>({id:uid(),text})); save(); toast('✅ 登録しました'); render(); },
  crbagnew:()=>CR_F('持ち物',{},[{k:'text',label:'持ち物',req:1}],v=>{ lkSave('careBag',null,v); },true),
  crbagdel:(el,d)=>{ const x=lkGet('careBag',d.id); if(x) askDel('「'+h(x.text)+'」を<br>削除しますか？',()=>{ S.careBag=S.careBag.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  crnnew:()=>crnForm(null), crnedit:lkOf('careNotes',crnForm), crndel:lkOf('careNotes',x=>lkDel('careNotes',x.id,jpDate(x.date)+' の連絡')),
  crshort:()=>CR_F('ショートステイ',{date:today()},[{k:'date',label:'始まる日',type:'date',req:1},{k:'end',label:'帰る日',type:'date',req:1},{k:'name',label:'施設の名前'}],v=>{ if(v.end<v.date){ toast('帰る日を確かめてください'); return false; } S.events.push(crEv({title:'ショートステイ'+(v.name?'（'+v.name+'）':''),date:v.date,end:v.end>v.date?v.end:'',cat:'health'})); },true),
  crlevel:()=>CR_F('要介護度と認定',{level:cr().level||'',next:lkDate('care:nintei')},[{k:'level',label:'要介護度',type:'select',opts:['','要支援1','要支援2','要介護1','要介護2','要介護3','要介護4','要介護5'].map(v=>[v,v||'（まだ）'])},{k:'next',label:'認定の更新日',type:'date'}],v=>{ cr().level=v.level; lkSet('care:nintei','介護認定の更新',v.next,'その他'); }),
  crtknew:()=>crtkForm(null), crtkedit:lkOf('careTickets',crtkForm), crtkdel:lkOf('careTickets',x=>lkDel('careTickets',x.id,x.name)),
  crtkuse:lkOf('careTickets',x=>{ x.left=Math.max(0,(Number(x.left)||0)-1); save(); toast('残り '+x.left+'枚'); render(); }),
  crfee:()=>CR_F('利用料',{date:today()},[{k:'date',label:'払った日',type:'date',req:1},{k:'amount',label:'金額（円）',type:'num',req:1},{k:'memo',label:'ひとこと'}],v=>{ const a=v.amount.replace(/[^\d]/g,''); if(!a){ toast('金額を入れてください'); return false; } S.kakei=S.kakei||[]; S.kakei.push({id:uid(),date:v.date,io:'out',cat:'医療',amount:+a,memo:'介護の利用料'+(v.memo?' '+v.memo:'')}); },true),
  crcity:()=>{ const v=(document.getElementById('cr-city')?.value||'').trim(); if(!v){ toast('市区町村を入れてください'); return; } cr().cityq=v; save(); window.open('https://www.google.com/search?q='+encodeURIComponent(v+' 高齢者福祉 助成 公式'),'_blank','noopener'); }
});
