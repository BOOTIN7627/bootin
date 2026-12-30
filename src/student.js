
/* ===== ジュニア（T10・★132）と学生の子（時間割・部活・塾・テストの点・進路メモ）=====
   ホームを大きな6マス（カレンダー・やること・時間割とテスト・脳トレ・辞書・家族に連絡）にする。
   親の合言葉（4けた）を決めておくと、ジュニアから戻すときに聞く。ビジネスのカテゴリーは出さない。
   S.todos=[{id,t,due,done}]  S.school={tt:{'曜-時限':'科目'},club,juku,shinro}  S.tests=[{id,date,name,subj,score,max}]  S.brain={best} */
const STU_DAYS=['月','火','水','木','金','土'];
function stuCells(){
  const t=today();
  return [['📅','カレンダー',`cal/${t.slice(0,7)}`],['✅','やること','todo'],['🏫','時間割・テスト','school'],['🧠','脳トレ','brain'],['📖','辞書','dict'],['📞','家族に連絡','famcall']]
    .map(([e,n,r])=>`<button class="cell" data-go="${r}"><span class="em">${e}</span><span class="nm">${n}</span></button>`).join('');
}
function stuTop(){
  if(S.set.mode!=='student') return '';
  const t=today(); const wd=parseD(t).getDay(); const tt=(S.school||{}).tt||{};
  const per=[1,2,3,4,5,6].map(i=>tt[`${wd}-${i}`]).map((s,i)=>s?`<span><b>${i+1}</b>${h(s)}</span>`:'').join('');
  const td=(S.todos||[]).filter(x=>!x.done).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,4);
  return `<div class="sec t-stu"><h2>✅ やること <button class="more" data-go="todo">一覧 ›</button></h2>
    ${td.length?td.map(x=>todoRow(x)).join(''):'<p class="small muted" style="margin:0">やることはありません。</p>'}
    ${wd>=1&&wd<=6&&per?`<h3 class="stuh">🏫 今日の時間割</h3><div class="ttday">${per}</div>`:''}</div>`;
}
function todoRow(x){ const t=today(); const late=x.due&&x.due<t&&!x.done;
  return `<div class="todo ${x.done?'done':''}"><button class="ck" data-act="todock" data-id="${x.id}" aria-label="${x.done?'やっていないに戻す':'できた'}">${x.done?'✓':''}</button><span class="tdt">${h(x.t)}${x.rep?`<small>🔁 ${({d:'毎日',w:'毎週',m:'毎月'})[x.rep]}</small>`:''}${(x.subs||[]).length?`<small>${x.subs.filter(s=>s.done).length}/${x.subs.length}</small>`:''}${x.due?`<small class="${late?'late':''}">${x.due===t?'今日まで':late?'期限すぎ '+(+x.due.slice(5,7))+'/'+(+x.due.slice(8)):'〜'+(+x.due.slice(5,7))+'/'+(+x.due.slice(8))}</small>`:''}</span><button class="mini edit" data-act="todoedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="tododel" data-id="${x.id}">削除</button></div>${(x.subs||[]).length&&!x.done?`<div class="tdsubs">${x.subs.map((s,i)=>`<button class="tdsub ${s.done?'done':''}" data-act="todosub" data-id="${x.id}" data-i="${i}"><span class="ck">${s.done?'✓':''}</span>${h(s.t)}</button>`).join('')}</div>`:''}`; }
function vTodo(){
  const L=(S.todos||[]).slice().sort((a,b)=>(a.done-b.done)||(a.due||'9').localeCompare(b.due||'9'));
  const done=L.filter(x=>x.done).length;
  return sub('やること',`<form class="sec" data-form="todo"><div class="f"><input name="t" required placeholder="例：数学のプリント" aria-label="やること"></div>
    <div class="two"><div class="f"><label for="td-d">いつまで</label><input id="td-d" type="date" name="due"></div><div class="f"><label for="td-r">くり返し</label><select id="td-r" name="rep"><option value="">なし</option><option value="d">毎日</option><option value="w">毎週</option><option value="m">毎月</option></select></div></div>
    <p class="small muted" style="margin:0 0 6px">くり返しにすると、「できた」を押した時に次の分が自動で入ります。小さく分けたいときは、登録したあと「✏️ 直す」で「小分け」に書けます。</p>
    <div class="btns" style="margin:0"><button class="btn" type="submit">登録する</button></div></form>
    <div class="sec">${L.length?L.map(todoRow).join(''):'<p class="muted" style="margin:0">まだありません。</p>'}
    ${done?`<div class="btns"><button class="btn plain" data-act="tododone">できたもの（${done}件）を消す</button></div>`:''}</div>${S.set.mode==='student'?'':nextNav([],'ビジネス/仕事の道具/やること')}`,{crumb:S.set.mode==='student'?'ジュニア':'ビジネス › 仕事の道具'});
}
/* 12/4 本人：学生の子（親が見る）は子どもごと。一番上に子どもの名前、2人以上ならボタンで切りかえ。ジュニア（本人が使う）は自分の分 */
function vKidSchool(id){
  const K=S.kids||[]; const k=K.find(x=>x.id===id)||K.find(x=>kidGrade(x.bday))||K[0];
  if(!k) return sub('子ども',`<div class="empty">${BOO_IMG}まだ子どもが登録されていません。<br>名前と生まれた日を入れると、子どもごとに時間割・テストの点・部活や塾の記録をつけられます。</div><div class="btns"><button class="btn" data-go-r="kids/new">＋ 子どもを登録</button></div>`,{crumb:'私と家族 › 学生の子'});
  /* 前に「学生の子」に入れた分（子ども分けの前）は、最初に開いた子に移す。ジュニアの人の分は動かさない */
  if(S.set.mode!=='student'&&!S.set.schoolMoved){ S.set.schoolMoved=true; const sc=S.school||{};
    if(Object.keys(sc.tt||{}).length||sc.club||sc.juku||sc.shinro||(S.tests||[]).some(x=>!x.kid)){ k.school=k.school||sc; S.school={}; (S.tests||[]).forEach(x=>{ if(!x.kid) x.kid=k.id; }); }
    save(); }
  return vKids(k.id);
}
function schoolParts(k){
  const sc=(k?k.school:S.school)||{}; const tt=sc.tt||{}; const ed=UI.ttEdit; const kid=k?k.id:''; const kd=`data-kid="${kid}"`;
  const head=`<div></div>${STU_DAYS.map(d=>`<div class="th">${d}</div>`).join('')}`;
  const body=[1,2,3,4,5,6].map(i=>`<div class="th">${i}</div>${STU_DAYS.map((d,j)=>{const k=`${j+1}-${i}`;return ed?`<input name="tt_${k}" value="${h(tt[k]||'')}" aria-label="${d}曜${i}時間目">`:`<div class="td">${h(tt[k]||'')}</div>`;}).join('')}`).join('');
  const tests=(S.tests||[]).filter(x=>(x.kid||'')===kid).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const groups={}; for(const x of tests){ const k=x.date+'|'+x.name; (groups[k]=groups[k]||[]).push(x); }
  return {tt:`  <form class="sec ${ed?'cardedit':''}" data-form="tt" ${kd}><h3>🏫 時間割 ${ed?'':'<button type="button" class="more" data-act="ttedit">✏️ 直す</button>'}</h3>
    <div class="tt">${head}${body}</div>${ed?'<div class="btns"><button class="btn" type="submit">時間割を保存する</button><button class="btn plain" type="button" data-act="ttcancel">やめる</button></div>':''}</form>
`,tests:`  <div class="sec"><h3>📝 テストの点</h3>${testTrend(groups)}
    ${Object.entries(groups).map(([k,xs])=>{const [d,n]=k.split('|');const sum=xs.reduce((a,x)=>a+(+x.score||0),0);return `<div class="tgrp"><b>${h(n||'テスト')}</b> <span class="small muted">${jpDate(d,false)}　合計 ${sum}点</span>
      <div class="tsc">${xs.map(x=>`<span>${h(x.subj)} <b>${h(x.score)}</b>${x.max&&+x.max!==100?`/${h(x.max)}`:''}${x.rank?` <span class="small muted">${h(x.rank)}位${x.of?'/'+h(x.of)+'人':''}</span>`:''}<button class="mini edit" data-act="testedit" data-id="${x.id}">✏️ 直す</button><button class="x" data-act="testdel" data-id="${x.id}" aria-label="消す">×</button></span>`).join('')}</div></div>`;}).join('')||'<p class="small muted" style="margin:0 0 6px">まだありません。</p>'}
    <details class="hadd"><summary>＋ 点数を入れる</summary><form data-form="test" ${kd}>
      <div class="two"><div class="f"><label for="ts-d">日にち</label><input id="ts-d" type="date" name="date" required value="${today()}"></div><div class="f"><label for="ts-n">テストの名前</label><input id="ts-n" name="name" placeholder="例：2学期期末" value="${h(UI.lastTest||'')}"></div></div>
      <div class="two"><div class="f"><label for="ts-s">科目</label><input id="ts-s" name="subj" required placeholder="例：数学"></div><div class="f"><label for="ts-p">点数</label><input id="ts-p" name="score" inputmode="numeric" required></div></div>
      <div class="f"><label for="ts-m">満点（100点でなければ）</label><input id="ts-m" name="max" inputmode="numeric" placeholder="100" style="max-width:8em"></div>
      <div class="two"><div class="f"><label for="ts-r">順位（わかれば）</label><input id="ts-r" name="rank" inputmode="numeric" placeholder="例：12"></div><div class="f"><label for="ts-n">何人中</label><input id="ts-n" name="of" inputmode="numeric" placeholder="例：160"></div></div>
      <div class="btns"><button class="btn" type="submit">登録する</button></div></form></details></div>
`,club:UI.clubEd?`  <form class="sec cardedit" data-form="schoolmemo" ${kd}><h3>⚽ 部活・塾・進路の記録</h3>
    <div class="f"><label for="sc-c">部活</label><textarea id="sc-c" name="club" rows="2" placeholder="例：練習は火・木・土、試合の日程">${h(sc.club||'')}</textarea></div>
    <div class="f"><label for="sc-j">塾・習い事</label><textarea id="sc-j" name="juku" rows="2" placeholder="例：月・水 19時〜">${h(sc.juku||'')}</textarea></div>
    <div class="f"><label for="sc-s">進路のこと</label><textarea id="sc-s" name="shinro" rows="3" placeholder="例：行きたい学校、説明会の日">${h(sc.shinro||'')}</textarea></div>
    <div class="btns"><button class="btn" type="submit">記録を保存する</button><button class="btn plain" type="button" data-act="clubcancel">やめる</button></div></form>`
  :`<div class="sec"><h3>⚽ 部活・塾・進路の記録 <button type="button" class="mini edit" data-act="clubedit">✏️ 直す</button></h3>${[['部活',sc.club],['塾・習い事',sc.juku],['進路のこと',sc.shinro]].filter(x=>x[1]).map(([t,v])=>`<p style="margin:0 0 6px"><b class="small">${t}</b><br>${h(v).replace(/\n/g,'<br>')}</p>`).join('')||'<p class="small muted" style="margin:0">部活の日程・塾・進路のことを書いておけます。</p>'}</div>`};
}
function vSchool(k){ const P=schoolParts(k);
  return sub('時間割・テスト',P.tt+P.tests+P.club,{crumb:'時間割・テスト'});
}
/* 12/4 本人：テストの上がり下がりが見えるように。平均点のグラフと、前回より何点上がった・下がったか */
function testTrend(groups){
  const G=Object.entries(groups).map(([k,xs])=>{ const [d,n]=k.split('|'); const pc=xs.map(x=>(+x.score||0)/((+x.max||100))*100); return {d,n,xs,avg:pc.reduce((a,b)=>a+b,0)/pc.length}; }).sort((a,b)=>a.d.localeCompare(b.d));
  if(G.length<2) return G.length?'<p class="small muted" style="margin:0 0 6px">2回目のテストを入れると、上がり下がりのグラフが出ます。</p>':'';
  const cur=G[G.length-1], prev=G[G.length-2];
  const diff=cur.xs.map(x=>{ const p=prev.xs.find(y=>y.subj===x.subj); if(!p) return ''; const dv=(+x.score||0)-(+p.score||0); return `<span class="tdiff ${dv>0?'up':dv<0?'down':''}">${h(x.subj)} ${dv>0?'▲+'+dv:dv<0?'▼'+dv:'±0'}</span>`; }).filter(Boolean).join('');
  const rk=cur.xs.find(x=>x.rank), rp=prev.xs.find(x=>x.rank);
  return `<div class="ttrend"><b>平均点の動き</b><span class="small muted">（100点に直して）</span>${lineChart([{name:'平均点',color:'#1565C0',pts:G.map(g=>[g.d,Math.round(g.avg*10)/10])}],{label:'テストの平均点のグラフ',h:110})}
   ${diff?`<p class="small" style="margin:4px 0 0"><b>前回（${h(prev.n||'テスト')}）より</b></p><div class="tdiffs">${diff}</div>`:''}${rk&&rp?`<p class="small" style="margin:4px 0 0">順位：${h(rp.rank)}位 → <b>${h(rk.rank)}位</b></p>`:''}</div>`;
}
/* 脳トレ：かんたん計算10問 */
let BR=null;
function brainQ(){ const ops=['+','-','×']; const o=ops[Math.floor(Math.random()*3)]; let a,b;
  if(o==='×'){a=2+Math.floor(Math.random()*8);b=2+Math.floor(Math.random()*8);} else {a=5+Math.floor(Math.random()*45);b=1+Math.floor(Math.random()*30); if(o==='-'&&b>a)[a,b]=[b,a];}
  return {a,b,o,ans:o==='+'?a+b:o==='-'?a-b:a*b}; }
function vBrain(){
  const best=(S.brain||{}).best;
  if(!BR) return sub('脳トレ',`${sayBoo('かんたんな計算を10問。早く正しく答えてね。')}
    ${best?`<p style="text-align:center">これまでの一番：<b>${(best/1000).toFixed(1)}秒</b>（10問全部正解）</p>`:''}
    <div class="btns" style="justify-content:center"><button class="btn" data-act="brainstart">はじめる</button></div>`,{crumb:'おたのしみ › ゲーム'});
  if(BR.i>=10){ const sec=(BR.end-BR.start)/1000;
    return sub('脳トレ',`<div class="sec" style="text-align:center"><h3>おわり！</h3><p style="font-size:1.6rem;margin:6px 0"><b>${BR.ok}</b> / 10問 正解</p><p>かかった時間 <b>${sec.toFixed(1)}秒</b>${BR.newBest?'<br><b style="color:var(--warn)">新記録！</b>':''}</p>
      <div class="btns" style="justify-content:center"><button class="btn" data-act="brainstart">もう一度</button><button class="btn plain" data-act="brainend">おしまい</button></div></div>`,{crumb:'おたのしみ › ゲーム'}); }
  const q=BR.q;
  return sub('脳トレ',`<div class="sec brain"><p class="small muted" style="margin:0">${BR.i+1} / 10問　${BR.last||''}</p><div class="bq">${q.a} ${q.o} ${q.b} =</div>
    <form data-form="brain"><input id="br-a" name="a" inputmode="numeric" autocomplete="off" aria-label="答え" class="ba"><button class="btn" type="submit">答える</button></form></div>`,{crumb:'おたのしみ › ゲーム'});
}
function vDict(k){
  const w=UI.dictW||'';
  let L=[['国語辞典','https://www.weblio.jp/content/'],['英和・和英','https://ejje.weblio.jp/content/'],['中国語','https://cjjc.weblio.jp/content/'],['漢字（読み・書き順）','https://kanji.jitenon.jp/cat/search?getdata='],['ウィキペディア','https://ja.wikipedia.org/wiki/Special:Search?search=']];
  const FIRST={kokugo:'国語辞典',kanwa:'漢字（読み・書き順）',waei:'英和・和英'}[k]; if(FIRST) L=[...L.filter(x=>x[0]===FIRST),...L.filter(x=>x[0]!==FIRST)];
  return sub('辞書',`<div class="camnote" style="margin:0 0 8px"><b>【準備中】</b>アプリの中の辞典は、ただいま準備中です。今は下のボタンで、外の無料の辞書サイトを開いて調べられます。</div><div class="sec"><div class="f">${searchBox('dict-w','調べたい言葉',w,false)}</div>
    <div class="list">${L.map(([n,u])=>`<a class="row" target="_blank" rel="noopener" data-dict="${u}" href="${w?u+encodeURIComponent(w):'#'}"><span class="em">📖</span><span class="t"><b>${n}で調べる</b><span>${w?h(w):'言葉を入れてから押します'}</span></span><span class="go">↗</span></a>`).join('')}</div>
    <p class="small muted">外の辞書サイト（無料）が開きます。</p></div>`,{crumb:'NEWS・知識 › 辞書'});
}
function vFamCall(){
  const fam=S.people.filter(p=>(p.cats||[]).includes('c1'));
  const me=S.set.me||{};
  return sub('家族に連絡',`${fam.length?`<div class="list">${fam.map(p=>{const tel=(p.phones||[]).find(x=>x.num);const mail=(p.emails||[]).find(Boolean);return `<div class="row famrow">${face(p,52)}<span class="t"><b>${h(p.name)}</b><span class="minis">${tel?`<a class="mini tel" href="${telHref(tel.num)}">📞 電話</a>`:''}${p.line?`<a class="mini" href="https://line.me/R/" target="_blank" rel="noopener">💬 LINE</a>`:''}${mail?`<a class="mini" href="mailto:${h(typeof mail==='string'?mail:mail.addr||'')}">✉️ メール</a>`:''}</span></span></div>`;}).join('')}</div>`
    :sayBoo('人物帳で「家族」のカテゴリーに入れた人が、ここに並ぶよ。')}
    ${me.contact||me.contactTel?`<div class="sec"><h3>もしもの時の連絡先</h3><p style="margin:0">${h(me.contact||'')}　${me.contactTel?`<a href="${telHref(me.contactTel)}">${h(me.contactTel)}</a>`:''}</p></div>`:''}
    <div class="btns"><button class="btn plain" data-go="people">人物帳を開く</button></div>`,{crumb:'交友・アドレス'});
}
Object.assign(ACTS,{
  tododel:el=>{ const x=(S.todos||[]).find(y=>y.id===el.dataset.id); if(!x) return; if(!sure(el,'「'+h(x.t)+'」を<br>削除しますか？')) return; S.todos=S.todos.filter(y=>y!==x); save(); toast('🗑️ 削除しました'); render(); },
  todock:el=>{ const x=(S.todos||[]).find(t=>t.id===el.dataset.id); if(!x) return; x.done=!x.done;
    /* くり返しのやることは、できたら次の分を入れる（他の予定アプリと比べた6番） */
    if(x.done&&x.rep&&!x.nextMade){ const b=x.due||today(); const d=parseD(b); if(x.rep==='d') d.setDate(d.getDate()+1); else if(x.rep==='w') d.setDate(d.getDate()+7); else d.setMonth(d.getMonth()+1);
      S.todos.push({id:uid(),t:x.t,due:ymd(d),rep:x.rep,subs:(x.subs||[]).map(s=>({t:s.t,done:false})),done:false}); x.nextMade=true; toast('✅ できました。次の分（'+(d.getMonth()+1)+'/'+d.getDate()+'まで）を入れました'); }
    save(); render(); },
  todosub:el=>{ const x=(S.todos||[]).find(t=>t.id===el.dataset.id); const s=x&&(x.subs||[])[+el.dataset.i]; if(!s) return; s.done=!s.done; if(x.subs.every(y=>y.done)) toast('小分けが全部できました。上の □ を押すと、このやることが「できた」になります'); save(); render(); },
  tododone:()=>{ S.todos=(S.todos||[]).filter(x=>!x.done); save(); render(); },
  ttedit:()=>{ UI.ttEdit=true; render(); },
  ttcancel:()=>{ UI.ttEdit=false; render(); },
  clubedit:()=>{ UI.clubEd=true; render(); },
  clubcancel:()=>{ UI.clubEd=false; render(); },
  testdel:el=>{ if(!sure(el)) return; S.tests=(S.tests||[]).filter(x=>x.id!==el.dataset.id); save(); render(); },
  brainstart:()=>{ BR={i:0,ok:0,start:Date.now(),q:brainQ()}; render(); setTimeout(()=>{const a=$('#br-a'); if(a) a.focus();},50); },
  brainend:()=>{ BR=null; render(); },
  pinunlock:()=>{ const v=($('#pin-in')||{}).value||''; if(v===S.set.parentPin){ UI.pinOk=true; render(); } else toast('合言葉がちがいます'); }
});
FORMS.todo=(f,fd)=>{ const t=String(fd.get('t')||'').trim(); if(!t) return; S.todos=S.todos||[]; S.todos.push({id:uid(),t,due:fd.get('due')||'',rep:fd.get('rep')||'',done:false}); save(); toast('✅ 登録しました'); render(); };
function kidSc(f){ const id=f.dataset.kid; const k=id&&(S.kids||[]).find(x=>x.id===id); if(k) return (k.school=k.school||{}); return (S.school=S.school||{}); }
FORMS.tt=(f,fd)=>{ const sc=kidSc(f); const tt={}; for(const [k,v] of fd.entries()) if(k.startsWith('tt_')&&String(v).trim()) tt[k.slice(3)]=String(v).trim(); sc.tt=tt; UI.ttEdit=false; save(); toast('保存しました'); render(); };
FORMS.test=(f,fd)=>{ S.tests=S.tests||[]; const name=String(fd.get('name')||'').trim(); UI.lastTest=name; S.tests.push({id:uid(),kid:f.dataset.kid||'',date:fd.get('date'),name,subj:String(fd.get('subj')).trim(),score:String(fd.get('score')).trim(),max:String(fd.get('max')||'').trim(),rank:String(fd.get('rank')||'').trim(),of:String(fd.get('of')||'').trim()}); save(); toast('入れました'); render(); };
FORMS.schoolmemo=(f,fd)=>{ const sc=kidSc(f); for(const k of ['club','juku','shinro']) sc[k]=String(fd.get(k)||'').trim(); UI.clubEd=false; save(); toast('保存しました'); render(); };
FORMS.brain=(f,fd)=>{ if(!BR) return; const v=String(fd.get('a')||'').trim(); if(v==='') return;
  const ok=+v===BR.q.ans; if(ok) BR.ok++; BR.last=ok?'⭕ 正解':`❌ ${BR.q.a} ${BR.q.o} ${BR.q.b} = ${BR.q.ans}`; BR.i++;
  if(BR.i>=10){ BR.end=Date.now(); const tm=BR.end-BR.start; S.brain=S.brain||{}; if(BR.ok===10&&(!S.brain.best||tm<S.brain.best)){ S.brain.best=tm; BR.newBest=true; save(); } }
  else BR.q=brainQ();
  render(); setTimeout(()=>{const a=$('#br-a'); if(a) a.focus();},50); };
FORMS.pin=(f,fd)=>{ const v=String(fd.get('pin')||'').trim(); if(v&&!/^\d{4}$/.test(v)){ toast('数字4けたにしてください'); return; } S.set.parentPin=v; save(); toast(v?'合言葉を決めました':'合言葉をなくしました'); render(); };
/* 設定のモード欄 */
function modeSec(){
  const s=S.set; const r=(val,label)=>`<label><input type="radio" name="mode" value="${val}" ${s.mode===val?'checked':''} data-act="setr">${label}</label>`;
  const locked=s.mode==='student'&&s.parentPin&&!UI.pinOk;
  return `<div class="sec"><div class="sh"><h3>ユーザーモード</h3>${detBtn('mode')}</div>${detOn('mode')?`<div class="detbox">ボタンの標準の並びが違います。モードを変えると、ホームのボタンの並び方が変わります。黒・ピンクなどの見た目は、すぐ下の「デザインモード」で変えます。<br>シルバー：ホームのボタンを大きくして、「よく電話する人」を上に出します。<br>ジュニア：ホームを「カレンダー・やること・時間割とテスト・脳トレ・辞書・家族に連絡」などにします。ビジネスのカテゴリーは出しません。</div>`:''}
    ${locked?`<p class="small" style="margin:0 0 6px">ジュニアを変えるには、親の合言葉（4けた）を入れてください。</p><div class="two"><input id="pin-in" inputmode="numeric" maxlength="4" aria-label="親の合言葉" class="pinin"><button class="btn plain" data-act="pinunlock">開ける</button></div>`
      :`<div class="choose">${r('normal','ノーマル（普通）')}${r('elder','シルバー（高齢者向け）')}${r('student','ジュニア（学生向け）')}${r('biz','ビジネス（仕事向け）')}</div>${s.mode==='biz'?'<p class="small muted" style="margin:6px 0 0">ビジネス：ホームが仕事用の画面になります（道具の多くは1月公開予定）。</p>':''}`}
    ${s.mode==='student'&&!locked?`<form data-form="pin" class="two" style="margin-top:8px"><div class="f"><label for="pin-set">親の合言葉（4けた・なくてもよい）</label><input id="pin-set" name="pin" inputmode="numeric" maxlength="4" value="${h(s.parentPin||'')}"></div><div class="f" style="align-self:end"><button class="btn plain" type="submit">決める</button></div></form><p class="small muted" style="margin:0">決めておくと、ジュニアから戻すときに聞きます。</p>`:''}</div>`;
}

/* ===== はじめのゲーム（12/1）：脳トレ（計算）・数字タッチ・絵合わせ。外の素材なし、スマホの中だけ ===== */
function vHajime(){ const g=S.g1||{};
  const r=(go,em,n,s,b)=>`<button class="row" data-go="${go}"><span class="em">${em}</span><span class="t"><b>${n}</b><span>${s}${b?`　<b>一番：${b}</b>`:''}</span></span><span class="go">›</span></button>`;
  return sub('簡単ゲーム',`<div class="list">${r('brain','🧮','脳トレ（計算）','かんたんな計算を10問',S.brain&&S.brain.best?(S.brain.best/1000).toFixed(1)+'秒':'')}
  ${r('ntouch','🔢','数字タッチ','1から16まで、順番に早く押す',g.nt?(g.nt/1000).toFixed(1)+'秒':'')}
  ${r('pairs','🃏','絵合わせ','同じ絵のカードを2枚ずつ見つける',g.pr?g.pr+'回':'')}
  ${r('drop','🟥','落ちものパズル','同じ色を3つつなげて消す',(S.g2||{}).drop?S.g2.drop+'点':'')}
  ${r('mahjong','🀄','麻雀牌合わせ','同じ牌を2枚ずつ取る',(S.g2||{}).mj?S.g2.mj+'秒':'')}
  ${r('hana','🌸','花合わせ（花札）','同じ月の札を取って点を競う')}
  ${r('shinri','🔮','心理テスト・占い','心理テスト5つと、BOOTIN どうぶつ占い')}</div>
  <p class="small muted">どれも1回1〜2分で遊べます。記録はこのスマホの中だけです。</p>`,{crumb:'おたのしみ › ゲーム'}); }
let NT=null, PR=null;
function vNTouch(){
  const best=(S.g1||{}).nt;
  if(!NT) return sub('数字タッチ',`<p style="text-align:center">バラバラに並んだ 1〜16 を、<b>1から順番に</b>押してください。</p>${best?`<p style="text-align:center">これまでの一番：<b>${(best/1000).toFixed(1)}秒</b></p>`:''}<div class="btns" style="justify-content:center"><button class="btn" data-act="ntstart">はじめる</button></div>`,{crumb:'おたのしみ › はじめのゲーム'});
  if(NT.end){ const s=(NT.end-NT.start)/1000;
    return sub('数字タッチ',`<div class="sec" style="text-align:center"><h3>おわり！</h3><p style="font-size:1.6rem;margin:6px 0"><b>${s.toFixed(1)}秒</b></p>${NT.newBest?'<p><b>新記録です！</b></p>':''}<div class="btns" style="justify-content:center"><button class="btn" data-act="ntstart">もう一度</button><button class="btn plain" data-go="hajime">ゲームの一覧へ</button></div></div>`,{crumb:'おたのしみ › はじめのゲーム'}); }
  return sub('数字タッチ',`<p style="text-align:center;margin:0 0 8px">次は <b style="font-size:1.6rem">${NT.next}</b></p><div class="ntgrid">${NT.nums.map(n=>`<button class="ntb" data-act="ntap" data-n="${n}" ${n<NT.next?'disabled':''}>${n}</button>`).join('')}</div>`,{crumb:'おたのしみ › はじめのゲーム'});
}
const PR_E=['🍎','🍊','🍇','🍓','🍑','🍒'];
function vPairs(){
  const best=(S.g1||{}).pr;
  if(!PR) return sub('絵合わせ',`<p style="text-align:center">12枚のカードの中から、<b>同じ絵を2枚ずつ</b>見つけてください。少ない回数でそろえるほど上手です。</p>${best?`<p style="text-align:center">これまでの一番：<b>${best}回</b></p>`:''}<div class="btns" style="justify-content:center"><button class="btn" data-act="prstart">はじめる</button></div>`,{crumb:'おたのしみ › はじめのゲーム'});
  const done=PR.cards.every(c=>c.done);
  return sub('絵合わせ',`<p style="text-align:center;margin:0 0 8px">めくった回数 <b>${PR.moves}</b>　そろった組 <b>${PR.cards.filter(c=>c.done).length/2}</b> / 6</p>
  <div class="prgrid">${PR.cards.map((c,i)=>`<button class="prc ${c.open||c.done?'open':''} ${c.done?'done':''}" data-act="prtap" data-i="${i}" aria-label="${c.open||c.done?c.e:'カード'}">${c.open||c.done?c.e:''}</button>`).join('')}</div>
  ${done?`<div class="sec" style="text-align:center"><h3>全部そろいました！</h3><p><b>${PR.moves}回</b>でそろえました。${PR.newBest?'<b>新記録です！</b>':''}</p><div class="btns" style="justify-content:center"><button class="btn" data-act="prstart">もう一度</button><button class="btn plain" data-go="hajime">ゲームの一覧へ</button></div></div>`:''}`,{crumb:'おたのしみ › はじめのゲーム'});
}
const shuf=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
Object.assign(ACTS,{
  ntstart:()=>{ NT={nums:shuf([...Array(16)].map((_,i)=>i+1)),next:1,start:Date.now()}; render(); },
  ntap:(el,d)=>{ if(!NT||NT.end) return; const n=+d.n; if(n!==NT.next){ el.classList.add('ng'); setTimeout(()=>el.classList.remove('ng'),300); return; }
    NT.next++; if(NT.next>16){ NT.end=Date.now(); const t=NT.end-NT.start; S.g1=S.g1||{}; if(!S.g1.nt||t<S.g1.nt){ S.g1.nt=t; NT.newBest=true; save(); } } render(); },
  prstart:()=>{ PR={cards:shuf(PR_E.concat(PR_E)).map(e=>({e,open:false,done:false})),moves:0,lock:false}; render(); },
  prtap:(el,d)=>{ if(!PR||PR.lock) return; const c=PR.cards[+d.i]; if(c.open||c.done) return; c.open=true;
    const op=PR.cards.filter(x=>x.open&&!x.done);
    if(op.length===2){ PR.moves++;
      if(op[0].e===op[1].e){ op.forEach(x=>{x.done=true;x.open=false;}); if(PR.cards.every(x=>x.done)){ S.g1=S.g1||{}; if(!S.g1.pr||PR.moves<S.g1.pr){ S.g1.pr=PR.moves; PR.newBest=true; save(); } } }
      else { PR.lock=true; setTimeout(()=>{ op.forEach(x=>x.open=false); PR.lock=false; if(cur()==='pairs') render(); },900); } }
    render(); }
});
