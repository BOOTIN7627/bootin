
/* ===== 地域コミュニティ（★43 ゴミ出しの日・★44 当番の順番表・★45 回覧板・会費の記録・★46 地域カレンダー）=====
   S.tobans=[{id,name,members:[名前],me:自分の名前,unit:'w'|'m',every:数,start:'YYYY-MM-DD'}]
   S.kairan=[{id,date,kind,text,amount,done}] */
function vChiiki(){
  const g=(S.gomi||[]).length, tb=(S.tobans||[]).length, kr=(S.kairan||[]).filter(x=>!x.done).length;
  const ev=S.events.filter(e=>e.cat==='local'&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const row=(em,t,s,go,act)=>`<button class="row" ${act?`data-act="${act}"`:`data-go="${go}"`}><span class="em">${em}</span><span class="t"><b>${t}</b><span>${s}</span></span><span class="go">›</span></button>`;
  return sub('地域コミュニティ',`<div class="list">
    ${row('🏛️','自治会情報',(S.jichi&&S.jichi.name)?h(S.jichi.name)+((S.yaku||[]).length?`・役員${S.yaku.length}人`:''):'自治会の名前・班・役員と組織・会費・防災・メモ','jichi')}
    ${row('🗑️','ゴミ出しの日',g?`${g}種類を登録`:'曜日を登録すると、今日の予定に出ます','gomi')}
    ${row('🔁','当番の順番表',tb?(S.tobans.map(t=>`${h(t.name)}：今は${h(tobanNow(t).who)}さん`).join('、')):'次は誰かを自動で回します','toban')}
    ${row('📋','回覧板・会費の記録',kr?`済んでいないもの ${kr}件`:'回覧板を回した日、会費を払った記録','kairan')}
    ${row('🏘️','地域カレンダー',ev?`次は ${+ev.date.slice(5,7)}/${+ev.date.slice(8)} ${h(ev.title)}`:'溝掃除・防災訓練・運動会など（「地域」の色）','','localcal')}
  </div>
  <div class="btns"><button class="btn" data-act="localevnew">＋ 地域の行事を入れる</button></div>`,{crumb:'生活管理 › 日常管理'});
}
/* 12/4 本人：自治会の情報を1か所に（所属・組織と役員・当番・会費・防災・自由メモ）。結ネット・My自治会などの自治会アプリを参考に */
const JICHI_F=[['所属','🏘️',[['name','自治会・町内会の名前','例：○○町内会'],['han','班・組','例：3班'],['hancho','今年の班長・組長','例：山田さん（4月から）'],['area','範囲・世帯数','例：1〜3丁目・約120世帯']]],
 ['会費','💴',[['fee','会費（年額・月額）','例：年 6,000円'],['feeWhen','集める時期・集め方','例：4月に班長が集金']]],
 ['防災','⛑️',[['hinan','避難場所・一時集合場所','例：○○小学校 校庭'],['role','自主防災での自分の役わり','例：初期消火班'],['anpi','安否確認のしかた','例：玄関に黄色いタオル']]],
 ['集会所・ゴミ集積所','🏠',[['hall','集会所（場所・鍵の係）','例：公民館、鍵は佐藤さん'],['gomiba','ゴミ集積所の場所・掃除当番','例：角の集積所、月1回の輪番']]]];
function vJichi(){
  const j=S.jichi||{}; const ed=UI.jichiEd;
  const box=([t,em,fs])=>`<div class="sec"><h3>${em} ${t}</h3>${ed?fs.map(([k,l,ph])=>`<div class="f"><label for="jc-${k}">${l}</label><input id="jc-${k}" name="${k}" value="${h(j[k]||'')}" placeholder="${ph}"></div>`).join(''):`<dl class="kv">${fs.map(([k,l])=>`<dt>${l}</dt><dd>${j[k]?h(j[k]):'<span class="muted">―</span>'}</dd>`).join('')}</dl>`}</div>`;
  const tb=(S.tobans||[]).length, kr=(S.kairan||[]).filter(x=>x.kind==='会費').length;
  return sub('自治会情報',`<div class="btns" style="margin:0 0 8px">${ed?'':'<button class="btn plain" data-act="jichied">✏️ 直す</button>'}</div>
  ${ed?'<form class="cardedit" data-form="jichi">':''}
  ${box(JICHI_F[0])}
  ${ed?'':yakuSec()}
  ${JICHI_F.slice(1).map(box).join('')}
  <div class="sec"><h3>📝 自由メモ</h3>${ed?`<textarea name="memo" rows="6" style="width:100%" placeholder="例：総会で決まったこと、規約の要点、回覧板で大事だったこと、子ども会・老人会の連絡先など">${h(j.memo||'')}</textarea>`:(j.memo?`<p style="margin:0;white-space:pre-wrap">${linkify(j.memo)}</p>`:'<p class="small muted" style="margin:0">総会の決定・規約の要点・回覧板で大事だったことなどを書いておけます。</p>')}</div>
  ${ed?'<div class="btns"><button class="btn" type="submit">自治会情報を保存する</button><button class="btn plain" type="button" data-act="jichied">やめる</button></div></form>':''}
  ${ed?'':`<div class="list" style="margin-top:10px"><button class="row" data-go="toban"><span class="em">🔁</span><span class="t"><b>当番の順番表</b><span>${tb?tb+'つ':'班長の輪番・集積所の掃除・回覧板の順番など'}</span></span><span class="go">›</span></button><button class="row" data-go="kairan"><span class="em">💴</span><span class="t"><b>会費を払った記録・回覧板</b><span>${kr?'会費の記録 '+kr+'件':'払った日と金額を残せます'}</span></span><span class="go">›</span></button><button class="row" data-act="localevnew"><span class="em">📅</span><span class="t"><b>地域の行事を入れる</b><span>総会・清掃・防災訓練など（「地域」の色でカレンダーへ）</span></span><span class="go">›</span></button></div>`}`,{crumb:'生活管理 › 地域コミュニティ'});
}
FORMS.jichi=(f,fd)=>{ const j=S.jichi=S.jichi||{}; for(const [,,fs] of JICHI_F) for(const [k] of fs) j[k]=String(fd.get(k)||'').trim(); j.memo=String(fd.get('memo')||'').trim(); j.u=new Date().toISOString().slice(0,16); UI.jichiEd=false; save(); render(); toast('保存しました'); };
/* 12/4 本人：自治会長・役員の名前くらいは入れられるように */
const YAKU0=['自治会長','副会長','会計','書記','班長','組長','防犯部長','環境部長','子ども会','老人会','民生委員','監事'];
function yakuSec(){
  const L=S.yaku||[]; const ed=UI.yakuEd;
  return `<div class="sec"><h3>👥 組織と役員 <button class="mini edit" data-act="yakued">${ed?'できた':'✏️ 直す'}</button></h3>
   ${L.length?L.map((x,i)=>`<div class="kdlink"><span class="t"><b>${h(x.role)}</b>&nbsp;${h(x.name)}</span><span class="kdbtn">${x.tel?`<a class="mini" href="${telHref(x.tel)}">📞</a>`:''}${ed?`<button class="mini del" data-act="yakudel" data-i="${i}">外す</button>`:''}</span></div>`).join(''):'<p class="small muted" style="margin:0">自治会長・班長などの名前と電話を入れておくと、ここからすぐ電話できます。</p>'}
   ${ed||!L.length?`<form class="kdadd" data-form="yaku"><input name="role" list="yaku-l" required placeholder="役（例：自治会長）"><datalist id="yaku-l">${YAKU0.map(r=>`<option value="${r}">`).join('')}</datalist><input name="name" required placeholder="名前"><input name="tel" type="tel" placeholder="電話（なくてもよい）"><div class="btns" style="margin:0"><button class="btn" type="submit">登録する</button></div></form>`:''}
   <p class="small muted" style="margin:6px 0 0">毎年かわる役は、ここを直すだけで大丈夫です。</p></div>`;
}
FORMS.yaku=(f,fd)=>{ S.yaku=S.yaku||[]; S.yaku.push({role:String(fd.get('role')).trim(),name:String(fd.get('name')).trim(),tel:String(fd.get('tel')||'').trim()}); save(); render(); toast('入れました'); };
function tobanIdx(t,s){
  const n=(t.members||[]).length; if(!n||!t.start) return 0;
  let k; if(t.unit==='m'){ k=(+s.slice(0,4)-+t.start.slice(0,4))*12+(+s.slice(5,7)-+t.start.slice(5,7)); }
  else k=Math.floor((dnum(s)-dnum(t.start))/7);
  k=Math.floor(k/Math.max(1,+t.every||1)); return ((k%n)+n)%n;
}
function tobanNow(t){ const n=(t.members||[]).length; const i=tobanIdx(t,today()); return {i,who:n?t.members[i]:'',next:n?t.members[(i+1)%n]:''}; }
function tobanTag(){
  const out=[]; for(const t of S.tobans||[]){ if(!t.me) continue; const x=tobanNow(t);
    const u=t.unit==='m'?'月':'週'; if(x.who===t.me) out.push(`🔁 ${h(t.name)}：今${u}はあなたの番です`); else if(x.next===t.me) out.push(`🔁 ${h(t.name)}：次の${u}はあなたの番です`); }
  return out.length?`<button class="gomitag" data-go="toban"><span>${out.join('　')}</span></button>`:'';
}
function vToban(){
  const L=S.tobans||[]; const ed=UI.tbEdit?L.find(x=>x.id===UI.tbEdit):null; const t=ed||{name:'',members:[],me:'',unit:'w',every:1,start:today()};
  return sub('当番の順番表',`
  ${L.map(x=>{const n=tobanNow(x);return `<div class="sec"><h3>${h(x.name)} <button class="more" data-act="tbedit" data-id="${x.id}">✏️ 直す</button><button class="mini del tpdel" data-act="tbdel" data-id="${x.id}">削除</button></h3>
    <p style="margin:0 0 6px">今の当番：<b class="tbnow">${h(n.who)||'―'}</b>さん　<span class="small muted">次：${h(n.next)}さん（${x.every>1?x.every:''}${x.unit==='m'?'か月':'週'}ごとに交代）</span></p>
    <div class="tblist">${x.members.map((m,i)=>`<span class="${i===n.i?'on':''}">${i+1}. ${h(m)}${m===x.me?'（自分）':''}</span>`).join('')}</div></div>`;}).join('')}
  <form class="sec" data-form="toban" data-id="${ed?ed.id:''}"><h3>${ed?'直す':'＋ 順番表を作る'}</h3>
    <div class="f"><label for="tb-n">名前</label><input id="tb-n" name="name" required value="${h(t.name)}" placeholder="例：ゴミ当番、班長"></div>
    <div class="f"><label for="tb-m">回る順番（1行に1人・1軒）</label><textarea id="tb-m" name="members" rows="5" required placeholder="例：&#10;山田&#10;佐藤&#10;藤原">${h((t.members||[]).join('\n'))}</textarea></div>
    <div class="f"><label for="tb-me">この中の自分（お知らせするため）</label><input id="tb-me" name="me" value="${h(t.me||'')}" placeholder="例：藤原"></div>
    <div class="f"><span class="lb">交代するのは</span><div class="choose"><label><input type="radio" name="unit" value="w" ${t.unit!=='m'?'checked':''}>週ごと</label><label><input type="radio" name="unit" value="m" ${t.unit==='m'?'checked':''}>月ごと</label></div>
      <span class="small muted">何週・何か月ごと：</span><input name="every" type="number" min="1" max="12" value="${h(t.every||1)}" style="width:4em" aria-label="何週・何か月ごと"></div>
    <div class="f"><label for="tb-s">1番目の人の番が始まる日</label><input id="tb-s" type="date" name="start" required value="${h(t.start||today())}"></div>
    <div class="btns"><button class="btn" type="submit">登録する</button>${ed?`<button class="btn plain" type="button" data-act="tbcancel">やめる</button><button class="btn danger" type="button" data-act="tbdel" data-id="${ed.id}">削除</button>`:''}</div>
    <p class="small muted" style="margin:0">自分の番と、その1つ前になると、ホームの「今日の予定」にお知らせが出ます。</p></form>`,{crumb:'生活管理 › 地域コミュニティ'});
}
function vKairan(){
  const L=(S.kairan||[]).slice().sort((a,b)=>(a.done-b.done)||b.date.localeCompare(a.date));
  return sub('回覧板・会費の記録',`<form class="sec" data-form="kairan">
    <div class="f"><div class="choose"><label><input type="radio" name="kind" value="回覧板" checked>📋 回覧板</label><label><input type="radio" name="kind" value="会費">💴 会費</label><label><input type="radio" name="kind" value="メモ">📝 そのほか</label></div></div>
    <div class="two"><div class="f"><label for="kr-d">日にち</label><input id="kr-d" type="date" name="date" value="${today()}"></div><div class="f"><label for="kr-a">金額（会費のとき）</label><input id="kr-a" name="amount" inputmode="numeric" placeholder="例：3000"></div></div>
    <div class="f"><input name="text" required placeholder="例：回覧板が来た（次は佐藤さんへ）" aria-label="内容"></div>
    <div class="btns"><button class="btn" type="submit">登録する</button></div></form>
  <div class="sec">${L.length?L.map(x=>`<div class="todo ${x.done?'done':''}"><button class="ck" data-act="krck" data-id="${x.id}" aria-label="${x.done?'済んでいないに戻す':'済んだ'}">${x.done?'✓':''}</button><span class="tdt">${x.kind==='会費'?'💴':x.kind==='回覧板'?'📋':'📝'} ${h(x.text)}${x.amount?`　<b>${(+x.amount).toLocaleString()}円</b>`:''}<small>${jpDate(x.date,false)}</small></span><button class="mini edit" data-act="kredit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="krdel" data-id="${x.id}">削除</button></div>`).join(''):'<p class="muted" style="margin:0">まだありません。</p>'}
  <p class="small muted" style="margin:6px 0 0">回した・払ったら、左の四角を押して印を付けます。</p></div>`,{crumb:'生活管理 › 地域コミュニティ'});
}
Object.assign(ACTS,{
  tbedit:el=>{ UI.tbEdit=el.dataset.id; render(); setTimeout(()=>{const f=$('form[data-form=toban]'); if(f) f.scrollIntoView();},30); },
  tbcancel:()=>{ UI.tbEdit=''; render(); },
  tbdel:el=>{ const x0=(S.tobans||[]).find(x=>x.id===el.dataset.id); if(!sure(el,'当番表「'+h(x0?x0.name:'')+'」を<br>削除しますか？')) return; toast('🗑️ 削除しました'); S.tobans=(S.tobans||[]).filter(x=>x.id!==el.dataset.id); UI.tbEdit=''; save(); render(); },
  krck:el=>{ const x=(S.kairan||[]).find(k=>k.id===el.dataset.id); if(x){ x.done=!x.done; save(); render(); } },
  krdel:el=>{ if(!sure(el)) return; S.kairan=(S.kairan||[]).filter(k=>k.id!==el.dataset.id); save(); render(); },
  localevnew:()=>{ UI.evNewCat='local'; go('evnew/'+today()); },
  jichied:()=>{ UI.jichiEd=!UI.jichiEd; render(); },
  yakued:()=>{ UI.yakuEd=!UI.yakuEd; render(); },
  yakudel:(el,d)=>{ if(!sure(el)) return; (S.yaku||[]).splice(+d.i,1); save(); render(); },
  localcal:()=>{ UI.calCat='local'; go('cal/'+today().slice(0,7)); }
});
FORMS.toban=(f,fd)=>{
  const id=f.dataset.id; S.tobans=S.tobans||[]; const t=id?S.tobans.find(x=>x.id===id):{id:uid()};
  Object.assign(t,{name:String(fd.get('name')).trim(),members:String(fd.get('members')).split('\n').map(x=>x.trim()).filter(Boolean),me:String(fd.get('me')||'').trim(),unit:fd.get('unit')==='m'?'m':'w',every:Math.max(1,+fd.get('every')||1),start:fd.get('start')});
  if(!id) S.tobans.push(t); UI.tbEdit=''; save(); toast('保存しました'); render(); window.scrollTo(0,0);
};
FORMS.kairan=(f,fd)=>{ S.kairan=S.kairan||[]; S.kairan.push({id:uid(),date:fd.get('date')||today(),kind:fd.get('kind')||'メモ',text:String(fd.get('text')).trim(),amount:String(fd.get('amount')||'').replace(/[^\d]/g,''),done:false}); save(); toast('書いておきました'); render(); };
