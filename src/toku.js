/* ===== 🏷️ おトク帳、👪 家族の名簿（設計図★★、12/29）=====
   S.toku=[{id,type,name,placeId,off,cond,memo,pid}] 期限は「カード・書類と期限」。お店の分は施設帳のその店の画面にも出す。
   S.family=[{id,name,kana,rel,bday,blood,personId,memo,pid}] */
const TK_TYPES=['割引券・クーポン','ポイントカード','年齢・条件の割引','ポイントのつくレシート'];
const TK_EM=['🎟️','💳','👴','🧾'];
const tkEm=t=>TK_EM[TK_TYPES.indexOf(t)]||'🏷️';
const tkPlace=x=>x.placeId&&S.places.find(p=>p.id===x.placeId);
function tkCard(x){ const p=tkPlace(x);
  return `<div class="sec"><h3 style="margin:0 0 4px">${tkEm(x.type)} ${h(x.name)}</h3>${lkSmall([x.type,p&&p.name,x.off,x.cond&&'条件：'+x.cond,x.memo])}${lkLine('toku:'+x.id)}${lkPh('toku',x)}${p?`<div class="btns"><button class="mini" data-go="place/${p.id}">🏬 お店を開く</button></div>`:''}${lkBtns('ot',x.id)}</div>`; }
function vToku(){ const f=UI.otk||'', L=(S.toku||[]).filter(x=>!f||x.type===f);
  return sub('🏷️ おトク帳',`${more('<p>割引券、ポイントカード、シルバー割引などをまとめておく画面です。お店を選ぶと、施設帳のそのお店の画面にも出ます。</p><p>期限を入れると「カード・書類と期限」にも出て、「1日のカード」にも知らせてほしい時は、下のチェックを入れてください（初めは出ません）。カードの番号は書かないでください。</p>')}
    <button class="btn big" style="width:100%" data-act="otnew">＋ 足す</button>
    ${(S.toku||[]).length?`<div class="btns">${['',...TK_TYPES].map(t=>`<button class="mini" data-act="otkind" data-t="${t}">${f===t?'✓ ':''}${t||'全部'}</button>`).join('')}</div>`:''}
    ${L.map(tkCard).join('')||'<p class="small muted">まだありません。</p>'}${dueToggle('toku')}`,{crumb:'生活管理 › 家計管理',noNext:1});
}
function tkPlaceBox(p){ const L=(S.toku||[]).filter(x=>x.placeId===p.id);
  return L.length?`<div class="sec"><h3>🏷️ このお店のおトク</h3>${L.map(x=>`<div style="margin:6px 0">${tkEm(x.type)} <b>${h(x.name)}</b>${lkSmall([x.off,x.cond])}${lkLine('toku:'+x.id)}</div>`).join('')}<button class="mini" data-go="toku">おトク帳を開く</button></div>`:''; }
function otForm(x){ recEdit({title:'おトク',isNew:!x,val:x?{...x,exp:lkDate('toku:'+x.id)}:{type:UI.otk||TK_TYPES[0]},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[
  {k:'type',label:'種類',type:'select',opts:TK_TYPES.map(v=>[v,v])},{k:'name',label:'名前（例：50円引き券）',req:1},{k:'placeId',label:'お店（施設帳から）',type:'select',opts:[['','（選ばない）'],...S.places.slice().sort((a,b)=>a.name.localeCompare(b.name,'ja')).map(p=>[p.id,p.name])]},
  {k:'off',label:'おトクの中身（例：1割引き）'},{k:'cond',label:'条件（例：65歳以上、水曜日）'},{k:'exp',label:'使える期限',type:'date'},{k:'wallet',label:'財布に入れている（なくした時の一覧に出す）',type:'check'},{k:'lostTel',label:'なくした時の連絡先（電話）',type:'tel'},{k:'memo',label:'ひとこと'}],
  save:v=>{ const exp=v.exp; delete v.exp; const t=lkSave('toku',x,v); lkSet('toku:'+t.id,t.name,exp,'会員証・カード',t.pid); }}); }

/* --- 家族の名簿 --- */
const famAge=b=>{ const t=today(); return Number(t.slice(0,4))-Number(b.slice(0,4))-(t.slice(5)<b.slice(5)?1:0); };
function vFamily(){
  const L=famAll().map(x=>{ const p=x.personId&&S.people.find(y=>y.id===x.personId);
    return `<div class="sec"><h3 style="margin:0 0 2px">${h(x.name)}</h3>${lkSmall([x.kana,x.rel])}${x.bday?`<div>${jpDate(x.bday,false)}生まれ（${famAge(x.bday)}歳）　${seiza(x.bday.slice(5))}</div>`:''}${lkSmall([x.blood&&x.blood+'型',x.memo])}${[x.tel,x.tel2].filter(Boolean).map(t=>`<div><a href="${telHref(t)}">📞 ${h(t)}</a></div>`).join('')}
      ${lnAskBox(x.name)}${x.rec?`${x.bday?`<label class="ck" style="display:block;margin:8px 0"><input type="checkbox" data-famcard="${x.id}" ${x.nocard?'':'checked'}> 誕生日を1日のカードに出す</label>`:''}${x.tel||x.tel2?`<label class="ck" style="display:block;margin:8px 0"><input type="checkbox" data-fammecard="${x.id}" ${x.rec.mecard?'checked':''}> 電話を緊急時カードにも出す</label>`:''}${lkPh('family',x.rec)}${p?`<div class="btns"><button class="mini" data-go="person/${p.id}">📇 人物帳を開く</button></div>`:''}${lkBtns('fm',x.id)}`
      :`<p class="small muted" style="margin:4px 0">${x.from}に入れた人です。</p><div class="btns"><button class="mini edit" data-act="famtel" data-n="${h(x.name)}">✏️ 直す・くわしく入れる</button></div>`}</div>`; }).join('');
  return sub('👪 家族の名簿',`${more('<p>家族の名前、ふりがな、生年月日、血液型、電話をまとめる画面です。年齢と星座は自動で出ます。</p><p>ここに入れた人は「子ども」「家族の連絡網」「サイズ帳」などでも使えるので、同じことを何度も入れなくて大丈夫です。子どもの記録や連絡網に先に入れた人も、ここに並びます。</p><p>ここに入れた家族は人物帳にも並びます。電話や誕生日は、どちらで直しても両方そろいます。ここで家族を削除しても、人物帳には残ります。</p><p>保険証などの書類は写真で残せます。番号の部分は隠して撮ってください。記録はこのスマホの中だけです。</p>')}
    <button class="btn big" style="width:100%" data-act="fmnew">＋ 家族を足す</button>${L||'<p class="small muted">まだありません。</p>'}`,{crumb:'私と家族 › 家族のこと',noNext:1});
}
function fmForm(x,pre){ recEdit({title:'家族',isNew:!x,val:x||(pre?{name:pre.name,rel:pre.rel,bday:pre.bday,tel:pre.tel,tel2:pre.tel2}:{}),doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[
  {k:'name',label:'氏名',req:1},{k:'kana',label:'ふりがな'},{k:'rel',label:'続き柄（例：妻、長男）'},{k:'bday',label:'生年月日',type:'ymd',mid:1970},{k:'blood',label:'血液型',type:'select',opts:['','A','B','O','AB'].map(v=>[v,v||'（わからない）'])},{k:'tel',label:'電話',type:'tel'},{k:'tel2',label:'勤め先・学校の電話',type:'tel'},
  {k:'personId',label:'人物帳の人とつなぐ',type:'select',opts:[['','（つながない）'],...S.people.map(p=>[p.id,p.name])]},{k:'memo',label:'メモ',type:'area'}],
  save:v=>{ const old=x?x.name:pre&&pre.name;
    /* つなぎ先を自分で変えた時：「つながない」はそのまま守る。別の人を選んだら、あらためてそろえる */
    if(x&&(x.personId||'')!==(v.personId||'')){ v.syn=null; v.nolink=!v.personId; v.ask=''; }
    famFromPerson(v); const t=lkSave('family',x,v); famSync('family',t,old); }}); }
LK_NAME.toku=x=>x.name; LK_NAME.family=x=>x.name+'の書類';
Object.assign(ACTS,{
  otnew:()=>otForm(null), otedit:lkOf('toku',otForm), otdel:lkOf('toku',x=>lkDel('toku',x.id,x.name)), otkind:(el,d)=>{ UI.otk=d.t; render(); },
  fmnew:()=>fmForm(null), fmedit:lkOf('family',x=>fmForm(x)), fmdel:lkOf('family',x=>lkDel('family',x.id,x.name))
});
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.fammecard; if(!id) return; const x=(S.family||[]).find(y=>y.id===id); if(x){ x.mecard=e.target.checked; save(); toast('✅ 登録しました'); } });
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.famcard; if(!id) return; const x=(S.family||[]).find(y=>y.id===id); if(x){ x.nocard=!e.target.checked; save(); toast('✅ 登録しました'); } });
