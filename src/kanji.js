/* ===== 🍻 飲み会・会食の一覧 と 幹事帳（設計図★★、12/29）=====
   S.enkai=[{id,name,date,time,pid,shop,course,fee,num,kanji,total,gift,round,memo,evId,members:[{id,name,dept,w,att,paid,adv,fix}]}] */
const EK_W=[['up','多め（上司・先輩）',1.5],['std','ふつう',1],['nodrink','飲まない',0.7],['late','途中から参加',0.5],['guest','主賓（無料）',0]];
const EK_RE=/飲み会|会食|懇親|宴会|歓迎会|送別会|忘年会|新年会|打ち上げ|同窓会|納会|慰労会/;
const ekGet=id=>(S.enkai||[]).find(x=>x.id===id);
const ekYen=n=>Number(n||0).toLocaleString('ja-JP')+'円';
const ekNum=v=>+String(v||'').replace(/[^\d]/g,'')||0;
const ekShop=e=>{ const p=e.pid&&(S.places||[]).find(x=>x.id===e.pid); return p?{name:p.name,addr:p.addr||'',tel:p.tel||'',id:p.id}:{name:e.shop||'',addr:'',tel:'',id:''}; };
const ekMap=s=>s.name?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([s.name,s.addr].filter(Boolean).join(' ')):'';
/* 傾斜をつけて分ける。主賓は0、手で決めた人はその額、残りを重みで分けて切り上げ */
function ekCalc(e){
  const m=(e.members||[]).filter(x=>x.att!=='欠'); const unit=+e.round||100;
  const total=ekNum(e.total)||ekNum(e.fee)*m.filter(x=>x.w!=='guest').length, all=total+ekNum(e.gift);
  const fixed=x=>x.w!=='guest'&&ekNum(x.fix)>0;
  const rest=Math.max(0,all-m.filter(fixed).reduce((a,x)=>a+ekNum(x.fix),0));
  const wt=x=>(EK_W.find(w=>w[0]===x.w)||EK_W[1])[2];
  const sumW=m.filter(x=>!fixed(x)).reduce((a,x)=>a+wt(x),0);
  const amt={}; for(const x of m) amt[x.id]=fixed(x)?ekNum(x.fix):(sumW&&wt(x)?Math.ceil(rest*wt(x)/sumW/unit)*unit:0);
  const plan=m.reduce((a,x)=>a+amt[x.id],0);
  const got=m.filter(x=>x.paid).reduce((a,x)=>a+amt[x.id],0);
  const adv=(e.members||[]).reduce((a,x)=>a+ekNum(x.adv),0);
  return {m,amt,all,plan,got,adv,unpaid:m.filter(x=>!x.paid&&amt[x.id]>0),over:plan-all,out:all-got};
}
const ekDate=e=>e.date?jpDate(e.date)+(e.time?' '+e.time:''):'日にち未定';
function vKanji(id){
  if(id){ const e=ekGet(id); if(e) return vKanjiOne(e); }
  const L=(S.enkai||[]).slice(), t=today();
  const next=L.filter(e=>!e.date||e.date>=t).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')), past=L.filter(e=>e.date&&e.date<t).sort((a,b)=>b.date.localeCompare(a.date));
  const row=e=>{ const s=ekShop(e); return `<button class="row" data-go="kanji/${e.id}"><span class="em">${e.kanji?'📣':'🍶'}</span><span class="t"><b>${h(e.name)}</b><span>${ekDate(e)}${s.name?'　'+h(s.name):''}${e.fee?'　会費'+ekYen(ekNum(e.fee)):''}${e.kanji?'　幹事':''}</span></span></button>`; };
  const linked=new Set(L.map(e=>e.evId).filter(Boolean));
  const cal=(S.events||[]).filter(v=>v.date>=t&&!linked.has(v.id)&&EK_RE.test(v.title||'')).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,10)
    .map(v=>`<div class="sec" style="padding:10px 12px"><b>${h(v.title)}</b><div class="small muted">${jpDate(v.date)}${v.time?' '+h(v.time):''}</div><button class="btn plain" data-act="ekfromcal" data-id="${v.id}" style="width:100%">＋ 一覧に入れる</button></div>`).join('');
  return sub('🍻 飲み会・会食の一覧',`${more('<p>飲み会や会食を1か所にまとめます。幹事の時は、人の名前と金額を入れると、割り勘の計算・集金の確認・案内文づくりができます。</p><p>カレンダーに「忘年会」「会食」などの予定があると、下に出て「一覧に入れる」で写せます。</p>')}
    <button class="btn" style="width:100%" data-act="eknew">＋ 飲み会・会食を登録</button>
    <div class="btns"><button class="btn plain" data-go="chou/shinko">📋 会の進行と係（当日の進行表・係の割り当て）</button></div>
    ${next.length?'<h3>これから</h3><div class="list">'+next.map(row).join('')+'</div>':'<p class="small muted">これからの予定はまだありません。</p>'}
    ${cal?'<h3>カレンダーにある会</h3>'+cal:''}
    ${past.length?'<details class="sec"><summary><b>前の会（'+past.length+'件）</b></summary><div class="list">'+past.map(row).join('')+'</div></details>':''}`,{crumb:'交友・アドレス › 交流の輪',noNext:1});
}
function vKanjiOne(e){
  const c=ekCalc(e), s=ekShop(e), sort=UI.ekSort||'順';
  const list=(e.members||[]).slice();
  if(sort==='部署') list.sort((a,b)=>(a.dept||'').localeCompare(b.dept||'','ja'));
  if(sort==='名前') list.sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  if(sort==='未払い') list.sort((a,b)=>(a.att==='欠'?2:a.paid?1:0)-(b.att==='欠'?2:b.paid?1:0));
  const n=k=>(e.members||[]).filter(x=>(x.att||'未')===k).length;
  const mrow=x=>{ const a=x.att||'未'; return `<div class="sec ekm" data-n="${h(x.name+' '+(x.dept||''))}" style="padding:10px 12px${a==='欠'?';opacity:.55':''}"><b>${h(x.name)}</b>${x.dept?' <span class="small muted">'+h(x.dept)+'</span>':''}${x.w&&x.w!=='std'?' <span class="small muted">'+h(EK_W.find(w=>w[0]===x.w)[1])+'</span>':''}
    ${a!=='欠'?`<div style="font-size:1.15em"><b>${ekYen(c.amt[x.id])}</b></div>`:''}${ekNum(x.adv)?`<div class="small">立て替え ${ekYen(ekNum(x.adv))}</div>`:''}
    <div class="btns"><button class="btn plain" data-act="ekatt" data-id="${e.id}" data-m="${x.id}">${a==='出'?'🙆 出席':a==='欠'?'🙅 欠席':'❔ 返事まち'}</button>${a!=='欠'?`<button class="btn ${x.paid?'':'plain'}" data-act="ekpaid" data-id="${e.id}" data-m="${x.id}">${x.paid?'○ 払った':'まだ'}</button>`:''}</div>
    <div class="btns"><button class="mini edit" data-act="ekmedit" data-id="${e.id}" data-m="${x.id}">✏️ 直す</button><button class="mini del" data-act="ekmdel" data-id="${e.id}" data-m="${x.id}">削除</button></div></div>`; };
  const depts={}; for(const x of c.m){ const d=x.dept||''; if(!d) continue; depts[d]=depts[d]||{n:0,a:0}; depts[d].n++; depts[d].a+=c.amt[x.id]; }
  return sub((e.kanji?'📣 ':'🍶 ')+h(e.name),`<div class="sec"><b>${ekDate(e)}</b>${s.name?'<div>🏮 '+h(s.name)+'</div>':''}${e.course?'<div class="small">コース：'+h(e.course)+'</div>':''}${e.fee?'<div class="small">会費：'+ekYen(ekNum(e.fee))+'</div>':''}${e.num?'<div class="small">予約人数：'+h(e.num)+'人</div>':''}${e.memo?'<div class="small">'+h(e.memo)+'</div>':''}
      <div class="btns">${s.name?`<a class="btn plain" target="_blank" rel="noopener" href="${ekMap(s)}">🗺️ 地図・道案内</a>`:''}${s.tel?`<a class="btn plain" href="tel:${h(s.tel)}">📞 電話</a>`:''}${s.id?`<button class="btn plain" data-go="place/${s.id}">お店を見る</button>`:''}</div>
      <div class="btns"><button class="mini edit" data-act="ekedit" data-id="${e.id}">✏️ 直す</button><button class="mini del" data-act="ekdel" data-id="${e.id}">削除</button></div></div>
    <button class="btn plain" style="width:100%" data-act="ekcopy" data-k="annai" data-id="${e.id}">✉️ 案内文をコピー</button>
    <h3>割り勘と集金</h3>
    ${c.m.length&&c.all?`<div class="sec"><div>お店と贈り物の合計 <b>${ekYen(c.all)}</b></div><div>集めた額 <b>${ekYen(c.got)}</b></div>
      ${c.out>0?`<div style="color:#c0392b">幹事の持ち出し <b>${ekYen(c.out)}</b>（まだ払っていない人の分を含みます）</div>`:`<div>余り <b>${ekYen(-c.out)}</b></div>`}
      <div class="small muted">全員から集めると${c.over>=0?ekYen(c.over)+' 余ります':ekYen(-c.over)+' 足りません'}。</div>${c.adv?`<div class="small">立て替えの合計 ${ekYen(c.adv)}</div>`:''}</div>`:'<p class="small muted">「直す」でお店の支払い合計（または会費）を入れ、下で人を足すと、ひとり分が出ます。</p>'}
    ${c.unpaid.length&&c.all?`<button class="btn plain" style="width:100%" data-act="ekcopy" data-k="saisoku" data-id="${e.id}">📨 まだの人（${c.unpaid.length}人）へのお願い文をコピー</button>`:''}
    <h3>参加する人${(e.members||[]).length?`（出席${n('出')}・欠席${n('欠')}・返事まち${n('未')}）`:''}</h3>
    <button class="btn" style="width:100%" data-act="ekadd" data-id="${e.id}">＋ 人を足す</button>
    ${(e.members||[]).length>5?searchBox('ek-q','名前や部署でさがす',''):''}
    ${(e.members||[]).length>1?`<div class="choose" style="margin:6px 0">${['順','部署','名前','未払い'].map(k=>`<button class="chip${sort===k?' on':''}" data-act="eksort" data-v="${k}">${sort===k?'✓ ':''}${k==='順'?'入れた順':k+'順'}</button>`).join('')}</div>`:''}
    ${list.map(mrow).join('')}
    ${Object.keys(depts).length?'<div class="sec"><b>部署ごとの小計</b>'+Object.entries(depts).map(([d,v])=>`<div>${h(d)}　${v.n}人　${ekYen(v.a)}</div>`).join('')+'</div>':''}
    <div class="btns"><button class="btn plain" data-go="kanji">🍻 一覧へ</button></div>`,{crumb:'飲み会・会食の一覧 › 幹事帳',noNext:1});
}
function ekForm(e){
  const places=(S.places||[]).filter(p=>(p.big||[]).includes('食事')).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  const val=e?{...e,kanji:!!e.kanji}:{round:'100',date:''};
  recEdit({title:'飲み会・会食',isNew:!e,val,doneMsg:e?'✅ 直しました':'✅ 登録しました',fields:[
    {k:'name',label:'会の名前（例：忘年会）',req:1},{k:'date',label:'日にち',type:'date'},{k:'time',label:'始まる時刻',type:'time'},
    {k:'pid',label:'お店（施設帳から）',type:'select',opts:[['','選ばない']].concat(places.map(p=>[p.id,p.name]))},
    {k:'shop',label:'お店の名前（施設帳にない時）'},{k:'course',label:'コース'},{k:'fee',label:'会費（ひとり）',type:'num'},{k:'num',label:'予約人数',type:'num'},
    {k:'kanji',label:'自分が幹事',type:'check'},{k:'total',label:'お店の支払い合計（空なら会費×人数）',type:'num'},{k:'gift',label:'プレゼント・花束代',type:'num'},
    {k:'round',label:'端数の丸め方',type:'select',opts:[['100','100円単位'],['500','500円単位']]},{k:'memo',label:'メモ（予約の名前など）',type:'area'}],
    save:v=>{ S.enkai=S.enkai||[]; if(e) Object.assign(e,v); else { const x={id:uid(),members:[],...v}; S.enkai.push(x); setTimeout(()=>go('kanji/'+x.id),0); } }});
}
function ekText(e,kind){
  const s=ekShop(e), c=ekCalc(e);
  if(kind==='saisoku') return `【${e.name}】会費のお願い\nお忙しいところすみません。次の方は、お手すきの時にお願いします。\n`+c.unpaid.map(x=>`・${x.name}さん　${ekYen(c.amt[x.id])}`).join('\n');
  return [`【${e.name}のご案内】`,`日時：${ekDate(e)}`,s.name?`場所：${s.name}${s.addr?'（'+s.addr+'）':''}`:'',ekNum(e.fee)?`会費：${ekYen(ekNum(e.fee))}`:'',s.name?`地図：${ekMap(s)}`:'','出席か欠席かをお知らせください。'].filter(Boolean).join('\n');
}
function ekMember(e,x){
  if(!x){ /* 一度に何人でも：1行に1人（名前 部署） */
    recEdit({title:'参加する人',isNew:1,val:{},doneMsg:'✅ 登録しました',fields:[{k:'names',label:'名前を1行に1人（部署は空けて後ろに。例：山田 営業部）',type:'area',req:1}],
      save:v=>{ e.members=e.members||[]; for(const l of v.names.split(/\n/)){ const [nm,...d]=l.trim().split(/[ 　\t]+/); if(nm) e.members.push({id:uid(),name:nm,dept:d.join(' '),w:'std',att:'未'}); } }}); return; }
  recEdit({title:'参加する人',val:x,fields:[{k:'name',label:'名前',req:1},{k:'dept',label:'部署・所属'},{k:'w',label:'払い方',type:'select',opts:EK_W.map(w=>[w[0],w[1]])},{k:'fix',label:'金額を決める時（空なら自動で計算）',type:'num'},{k:'adv',label:'立て替えてくれた額',type:'num'}],doneMsg:'✅ 直しました',save:v=>{ Object.assign(x,v); }});
}
const ekM=(d)=>{ const e=ekGet(d.id); return [e,e&&(e.members||[]).find(x=>x.id===d.m)]; };
document.addEventListener('input',ev=>{ if(ev.target.id!=='ek-q') return; const q=ev.target.value.trim(); document.querySelectorAll('.ekm').forEach(d=>{ d.style.display=q&&!d.dataset.n.includes(q)?'none':''; }); });
Object.assign(ACTS,{
  eknew:()=>ekForm(),
  ekedit:(el,d)=>{ const e=ekGet(d.id); if(e) ekForm(e); },
  ekdel:(el,d)=>{ const e=ekGet(d.id); if(e) askDel('「'+h(e.name)+'」を<br>削除しますか？',()=>{ S.enkai=S.enkai.filter(x=>x!==e); save(); toast('🗑 削除しました'); go('kanji'); }); },
  ekfromcal:(el,d)=>{ const v=(S.events||[]).find(x=>x.id===d.id); if(!v) return; S.enkai=S.enkai||[]; S.enkai.push({id:uid(),evId:v.id,name:v.title,date:v.date,time:v.time||'',pid:v.placeId||'',round:'100',members:[]}); save(); toast('✅ 登録しました'); render(); },
  ekadd:(el,d)=>{ const e=ekGet(d.id); if(e) ekMember(e); },
  ekmedit:(el,d)=>{ const [e,x]=ekM(d); if(x) ekMember(e,x); },
  ekmdel:(el,d)=>{ const [e,x]=ekM(d); if(x) askDel('「'+h(x.name)+'」さんを<br>削除しますか？',()=>{ e.members=e.members.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  ekatt:(el,d)=>{ const [,x]=ekM(d); if(!x) return; x.att=x.att==='出'?'欠':x.att==='欠'?'未':'出'; save(); render(); },
  ekpaid:(el,d)=>{ const [,x]=ekM(d); if(!x) return; x.paid=!x.paid; save(); render(); },
  eksort:(el,d)=>{ UI.ekSort=d.v; render(); },
  ekcopy:async(el,d)=>{ const e=ekGet(d.id); if(!e) return; const t=ekText(e,d.k);
    try{ await navigator.clipboard.writeText(t); toast('コピーしました。LINEやメールに貼り付けてください'); }catch(x){ sheet('この文を長押しでコピー',`<textarea style="width:100%;height:220px">${h(t)}</textarea>`); } }
});
