
/* ===== 子育て（★9 身長・体重・頭囲の成長曲線・★10 健診・予防接種の日程と接種済み）=====
   S.kids=[{id,name,bday,grow:[{date,h,w,hd}],shots:{名前:[{date,done}]},checks:{名前:{date,done}}}]
   予定を入れると「子育て」の色でカレンダーに出る（S.events、cat:'kids'） */
const KID_CHECKS=['1か月健診','3〜4か月健診','6〜7か月健診','9〜10か月健診','1歳6か月健診','3歳児健診'];
const KID_SHOTS=[['B型肝炎',3],['ロタウイルス',3],['5種混合（4種混合＋ヒブ）',4],['小児用肺炎球菌',4],['BCG',1],['MR（麻しん風しん）',2],['水痘（水ぼうそう）',2],['日本脳炎',4],['おたふくかぜ（任意）',2],['インフルエンザ（任意）',2]];
function kidAge(b,s){ if(!b) return ''; const [y,m,d]=b.split('-').map(Number); const t=parseD(s||today()); let mo=(t.getFullYear()-y)*12+(t.getMonth()+1-m); if(t.getDate()<d) mo--; if(mo<0) return ''; return mo<24?`${mo}か月`:`${Math.floor(mo/12)}歳${mo%12?mo%12+'か月':''}`; }
/* 学年（4月2日〜翌4月1日生まれが同じ学年） */
function kidGrade(b){ if(!b) return ''; const [y,m,d]=b.split('-').map(Number); const fy=(m<4||(m===4&&d===1))?y-1:y; const t=parseD(today()); const cur=t.getMonth()+1>=4?t.getFullYear():t.getFullYear()-1; const n=cur-(fy+7)+1;
  return n<=0?'':n<=6?'小学'+n+'年':n<=9?'中学'+(n-6)+'年':n<=12?'高校'+(n-9)+'年':''; }
function kidMonths(b,s){ const [y,m,d]=b.split('-').map(Number); const t=parseD(s); return (t.getFullYear()-y)*12+(t.getMonth()+1-m)+(t.getDate()-d)/30.4; }
function vKids(id){
  const K=S.kids||[]; const k=K.find(x=>x.id===id)||(id?null:(K.find(x=>['baby','pre'].includes(kidStage(x)))||K[0])); /* 子育ての入口は小さい子から */
  const tabs=kidTabs(id==='new'?null:k,'kids');
  if(!k||id==='new') return sub('子ども',`${tabs}${K.length?'':sayBoo('お子さんの名前と生まれた日を入れると、成長の記録と、健診・予防接種の表が使えるよ。')}${famKidChips()}
    <form class="sec" data-form="kid"><h3>子どもを足す</h3><div class="f"><label for="kd-n">名前</label><input id="kd-n" name="name" required placeholder="例：はると"></div>
    <div class="f"><span class="lb">生まれた日（年・月・日を選ぶ）</span>${ymdSel('bday','',{y0:+today().slice(0,4)-30,y1:+today().slice(0,4),req:true})}</div><div class="btns"><button class="btn" type="submit">登録する</button></div></form>`,{crumb:'私と家族 › 子ども'});
  const g=(k.grow||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));
  const ser=(key,name,color,unit)=>{ const pts=g.filter(x=>x[key]!==''&&x[key]!=null&&!isNaN(+x[key])).map(x=>[x.date,+x[key]]); return pts.length?`<div class="hck1"><b>${name}</b><span class="small muted">（${unit}）　最新 ${pts[pts.length-1][1]}${unit}</span>${pts.length>1?lineChart([{name,color,pts}],{label:name+'のグラフ',h:110}):''}</div>`:''; };
  const sh=k.shots||{}; const ck=k.checks||{};
  const older=kidStage(k)!=='baby'; /* 赤ちゃん以外は健診・接種をたたむ（スクロールを少なく） */
  const stage=kidStage(k);
  const growth=`<div class="sec"><h3>📏 ${h(k.name)}の成長の記録</h3>
    ${(()=>{ const last=g[g.length-1]||{}; const small=kidMonths(k.bday,today())<36;
      const latest=g.length?`<div class="kdlatest"><span class="lb">いま</span><b>${[last.h?'身長 '+last.h+'cm':'',last.w?'体重 '+last.w+'kg':'',last.hd&&small?'頭囲 '+last.hd+'cm':''].filter(Boolean).join('　')}</b><small>${jpDate(last.date,false)}に測った（${kidAge(k.bday,last.date)}）</small></div>`:'<p class="small muted" style="margin:0 0 4px">まだ記録がありません。</p>';
      const row=x=>`<div class="hrow"><span>${jpDate(x.date,false)}<br><span class="small muted">${kidAge(k.bday,x.date)}</span></span><span>${[x.h?'身長'+x.h+'cm':'',x.w?'体重'+x.w+'kg':'',x.hd?'頭囲'+x.hd+'cm':''].filter(Boolean).join('　')} <button class="mini edit" data-act="growedit" data-k="${k.id}" data-d="${x.date}">✏️ 直す</button><button class="mini del" data-act="growdel" data-k="${k.id}" data-d="${x.date}">削除</button></span></div>`;
      const rev=g.slice().reverse();
      return `${latest}
    <details class="hadd kdgrowadd"><summary class="btn">📏 新しく測った身長・体重を入れる</summary><form data-form="grow" data-id="${k.id}">
      <p class="small muted" style="margin:0 0 6px">前の値が入っています。変わったところだけ書きかえてください。前の記録は下に残ります。</p>
      <div class="f"><label for="gr-d">測った日</label><input id="gr-d" type="date" name="date" value="${today()}" required></div>
      <div class="hrec"><span class="lb">身長</span><span><input name="h" inputmode="decimal" value="${h(last.h||'')}" style="width:5.6em" aria-label="身長"> cm</span><span class="lb">体重</span><span><input name="w" inputmode="decimal" value="${h(last.w||'')}" style="width:5.6em" aria-label="体重"> kg</span>${small?`<span class="lb">頭囲</span><span><input name="hd" inputmode="decimal" value="${h(last.hd||'')}" style="width:5.6em" aria-label="頭囲"> cm</span>`:''}</div>
      <div class="btns"><button class="btn" type="submit">登録する</button></div></form></details>
    ${g.length>1?ser('h','身長','#1565C0','cm')+ser('w','体重','#2E8B57','kg')+(small?ser('hd','頭囲','#C07A00','cm'):''):''}
    ${g.length?`<p class="lb" style="margin:8px 0 2px;font-weight:700">これまでの記録（間違えたら ✏️ 直す）</p>${rev.slice(0,3).map(row).join('')}${rev.length>3?`<details class="hadd"><summary>もっと前の記録（${rev.length-3}回）</summary>${rev.slice(3).map(row).join('')}</details>`:''}`:''}`; })()}
    <p class="small muted" style="margin:6px 0 0">標準の範囲（成長曲線の帯）は、母子手帳のグラフと見比べてください。</p></div>`;
  const checks=`${older?`<details class="sec kdold"><summary><b>🩺 健診・💉 予防接種の記録</b></summary>`:''}<div class="sec"><h3>🩺 健診</h3>${KID_CHECKS.map(n=>{const c=ck[n]||{};return `<div class="kdrow"><button class="ck ${c.done?'on':''}" data-act="kidck" data-k="${k.id}" data-n="${h(n)}" aria-label="${h(n)} 済み">${c.done?'✓':''}</button><span class="t">${h(n)}</span><input type="date" value="${h(c.date||'')}" data-kdate="check" data-k="${k.id}" data-n="${h(n)}" aria-label="${h(n)}の日"></div>`;}).join('')}</div>
  <div class="sec"><h3>💉 予防接種</h3>${KID_SHOTS.map(([n,c])=>{const L=sh[n]||[];return `<div class="kdshot"><b>${h(n)}</b><div class="kdcells">${[...Array(c)].map((_,i)=>{const x=L[i]||{};return `<span class="kdc ${x.done?'on':''}"><button class="ck ${x.done?'on':''}" data-act="shotck" data-k="${k.id}" data-n="${h(n)}" data-i="${i}" aria-label="${h(n)} ${i+1}回目 済み">${x.done?'✓':i+1}</button><input type="date" value="${h(x.date||'')}" data-kdate="shot" data-k="${k.id}" data-n="${h(n)}" data-i="${i}" aria-label="${h(n)} ${i+1}回目の日"></span>`;}).join('')}</div></div>`;}).join('')}
    <p class="small muted" style="margin:6px 0 0">回数と時期は、母子手帳と市町村のお知らせで確かめてください。日にちを入れると、まだ済んでいないものはカレンダーに「子ども」の色で出ます。</p></div>${older?'</details>':''}`;
  const fold=(t,x)=>`<details class="sec kdold"><summary><b>${t}</b></summary>${x.replace(/^<div class="sec">/,'<div>')}</details>`;
  const H=kidHub(k), P=['baby','pre'].includes(stage)?null:schoolParts(k), M=kidMeds(k), EV=kidEvents(k);
  /* 12/4 本人と決めた：子育てと学生の子は1つのページ。年齢で出す項目と並びを変える */
  const babyLog=`<div class="sec kidhub kdsoon"><h3>🍼 授乳・ミルク・おむつ・ねんね <span class="soonmark">準備中</span></h3><p class="small muted" style="margin:0">赤ちゃんの毎日の記録は、このあと作ります。今は「メモ」に書いておけます。</p></div>`;
  const parts=stage==='baby'?[growth,checks,EV,babyLog,H.contacts,M,H.memo]
    :stage==='pre'?[H.contacts,EV,M,H.memo,growth,checks]
    :stage==='elem'?[P.tt,H.contacts,P.tests,M,H.memo,EV,P.club,fold('📏 成長の記録',growth),checks]
    :[kidPhone(k),P.tt,P.tests,P.club,H.contacts,M,H.memo,EV,fold('📏 成長の記録',growth),checks];
  return sub('子ども',`${tabs}${kidBase(k)}${parts.join('')}
  <div class="btns"><button class="btn danger" data-act="kiddel" data-id="${k.id}">${h(k.name)}の記録を削除</button></div>`,{crumb:'私と家族 › 家族のプロフィール'});
}
/* 12/4 本人：子どものページは、名前・生年月日などの基本が先頭。子育てと学生の子で同じ形 */
/* 12/4 本人：赤ちゃんの時期と、保育園から上は全然違う → 赤ちゃん（3歳まで）／保育園・幼稚園／小学生／中高生 */
function kidStage(k){ const gr=kidGrade(k.bday), mo=kidMonths(k.bday,today()); return gr?(gr.startsWith('小学')?'elem':'teen'):mo>=19*12?'teen':mo<36?'baby':'pre'; }
function kidBase(k){ const gr=kidGrade(k.bday);
  return `<div class="sec kdbase"><div class="kdname"><span class="kdem">${kidStage(k)==='baby'?'👶':'🧒'}</span><div><b>${h(k.name)}</b><span>${jpDate(k.bday,false)}生まれ・${kidAge(k.bday)}${gr?'・'+gr:''}</span></div><button class="mini edit" data-act="kidedit" data-id="${k.id}">✏️ 直す</button></div></div>`; }
/* 中高生：本人の携帯・LINE（名前と生まれた日の「✏️ 直す」で入れる） */
function kidPhone(k){ const has=k.tel||k.line;
  return `<div class="sec kidhub"><h3>📱 ${h(k.name)}の携帯</h3>${has?`<div class="kdlink"><span class="t"><b>${h(k.tel||'')}</b></span><span class="kdbtn">${k.tel?`<a class="mini" href="${telHref(k.tel)}">📞 電話</a>`:''}${k.line?`<a class="mini" href="${/^https?:/.test(k.line)?h(k.line):'https://line.me/R/'}" target="_blank" rel="noopener">LINE</a>`:''}</span></div>`:`<button class="btn plain kdaddbtn" data-act="kidedit" data-id="${k.id}">＋ 携帯の番号・LINEを入れる</button>`}</div>`; }
/* この子のお薬（お薬の登録で「誰のお薬」を選んだもの） */
function kidMeds(k){ const L=(S.meds||[]).filter(m=>m.who===k.id); const t=today(); const ds=dosesOn(t,k.id);
  return `<div class="sec kidhub"><h3>💊 ${h(k.name)}のお薬 <button class="mini" data-act="kidmednew" data-id="${k.id}">＋ 登録</button></h3>
   ${ds.length?`<div class="evs">${ds.map(d=>doseBtn(d,t)).join('')}</div>`:''}
   ${L.length?L.map(m=>`<button class="kdmemo" data-go="medit/${m.id}">💊 ${h(m.name)} <small>${h(medSchedText(m))}</small></button>`).join(''):'<p class="small muted" style="margin:0">飲み薬・塗り薬などを登録すると、飲んだ印を付けられます。</p>'}</div>`; }
function kidTabs(cur,route){ const K=S.kids||[]; return K.length>1||route==='kids'?`<div class="chips cwrap kdtabs">${K.map(x=>`<button class="chip" aria-pressed="${cur&&x.id===cur.id}" data-go-r="${route}/${x.id}">${kidStage(x)==='baby'?'👶':'🧒'} ${h(x.name)}</button>`).join('')}<button class="chip" data-go-r="kids/new">＋ 子どもを足す</button></div>`:''; }
/* 12/4 本人：子どものことをこのページで一元管理。かかりつけ医・学校などの連絡先（電話・メール・LINE）と、子どもごとのメモ（メモ保管庫と連動） */
function kidHub(k){
  const L=(k.links||[]).map(x=>({...x,p:S.places.find(p=>p.id===x.pid)})).filter(x=>x.p);
  const memos=S.memos.filter(m=>m.kid===k.id).sort((a,b)=>(b.u||b.t).localeCompare(a.u||a.t));
  const cand=S.places.filter(p=>!(k.links||[]).some(x=>x.pid===p.id)).sort((a,b)=>(+(b.big||[]).some(x=>x==='医療'||x==='学び・子ども'))-(+(a.big||[]).some(x=>x==='医療'||x==='学び・子ども'))||a.name.localeCompare(b.name,'ja'));
  const ed=UI.kidLinkEd===k.id; const st=kidStage(k);
  const TT={baby:['🏥','かかりつけ医','かかりつけ医・病院などを足す'],pre:['🏫','保育園・幼稚園・かかりつけ医','保育園・幼稚園・病院・習い事などを足す'],elem:['🏫','学校・学童・習い事','学校・学童・習い事などを足す'],teen:['🏫','学校・塾・習い事','学校・塾・習い事などを足す']}[st];
  return {contacts:`<div class="sec kidhub"><h3>${TT[0]} ${TT[1]} ${L.length||ed?`<button class="mini edit" data-act="kidlinked" data-id="${k.id}">${ed?'できた':'✏️ 直す'}</button>`:''}</h3>
   ${L.length?L.map(x=>`<div class="kdlink"><button class="t" data-go="place/${x.p.id}"><span class="em">${BIG_EMOJI[(x.p.big||[])[0]]||'🏢'}</span><b>${h(x.p.name)}</b>${x.role?`<small>${h(x.role)}</small>`:''}</button><span class="kdbtn">${x.p.tel?`<a class="mini" href="${telHref(x.p.tel)}">📞</a>`:''}${x.mail?`<a class="mini" href="mailto:${h(x.mail)}">✉️</a>`:''}${x.line?`<a class="mini" href="${/^https?:/.test(x.line)?h(x.line):'https://line.me/R/'}" target="_blank" rel="noopener">LINE</a>`:''}${ed?`<button class="mini del" data-act="kidlinkdel" data-k="${k.id}" data-id="${x.pid}">外す</button>`:''}</span></div>`).join(''):`${ed?'':`<button class="btn plain kdaddbtn" data-act="kidlinked" data-id="${k.id}">＋ ${TT[2]}</button>`}${more('<p>かかりつけ医・学校・保育園・塾・習い事などを施設帳から選んで並べると、ここから電話・メール・LINE・道案内ができます。</p><p>施設帳にない所は「施設帳に新しく登録」から入れてください。</p>')}`}
   ${ed?`<form class="kdadd" data-form="kidlink" data-id="${k.id}"><select name="pid" aria-label="施設帳から選ぶ"><option value="">施設帳から選ぶ…</option>${cand.map(p=>`<option value="${p.id}">${h(p.name)}</option>`).join('')}</select><input name="role" placeholder="役わり（例：かかりつけ医・担任・ピアノ）"><input name="mail" type="email" placeholder="メール（なくてもよい）"><input name="line" placeholder="LINEのリンク（なくてもよい）"><div class="btns" style="margin:0"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-go="pledit/new">施設帳に新しく登録</button></div></form>`:''}
  </div>`,memo:`<div class="sec kidhub"><h3>📝 ${h(k.name)}のメモ <button class="mini" data-act="kidmemo" data-id="${k.id}">＋ 書く</button></h3>
   ${memos.length?memos.slice(0,5).map(m=>`<button class="kdmemo" data-go="memobox"><small>${h((m.u||m.t).slice(5,10).replace('-','/'))}</small> ${h(m.title||m.text.slice(0,40)||'写真')}</button>`).join('')+(memos.length>5?`<p class="small muted" style="margin:4px 0 0">ほか${memos.length-5}件はメモ保管庫にあります。</p>`:''):'<p class="small muted" style="margin:0">学校のお知らせ・先生や病院で言われたことなどを書いておけます。</p>'}
  </div>`};
}
/* 健診・接種の日にちをカレンダー（子育ての色）に出す */
function kidItemsOn(s){ const out=[]; for(const k of S.kids||[]){
  for(const [n,c] of Object.entries(k.checks||{})) if(c.date===s) out.push({k:'an',a:{name:`${k.name}：${n}${c.done?'（済み）':''}`,em:'🩺'},allday:true,time:'',color:'#D6457A',yrs:null});
  for(const [n,L] of Object.entries(k.shots||{})) (L||[]).forEach((x,i)=>{ if(x&&x.date===s) out.push({k:'an',a:{name:`${k.name}：${n} ${i+1}回目${x.done?'（済み）':''}`,em:'💉'},allday:true,time:'',color:'#D6457A',yrs:null}); });
 } return out; }
function kidSave(el,fn){ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); if(!k) return; fn(k); save(); }
Object.assign(ACTS,{
  kidlinked:(el,d)=>{ UI.kidLinkEd=UI.kidLinkEd===d.id?'':d.id; render(); },
  kidlinkdel:(el,d)=>{ const k=(S.kids||[]).find(x=>x.id===d.k); if(!k) return; k.links=(k.links||[]).filter(x=>x.pid!==d.id); save(); render(); },
  kidmednew:(el,d)=>{ UI.medWho=d.id; go('medit/new'); },
  kidmemo:(el,d)=>{ const k=(S.kids||[]).find(x=>x.id===d.id); if(k) quickMemo({from:'子ども：'+k.name,kid:k.id}); },
  kidck:el=>{ kidSave(el,k=>{ k.checks=k.checks||{}; const c=k.checks[el.dataset.n]=k.checks[el.dataset.n]||{}; c.done=!c.done; if(c.done&&!c.date) c.date=today(); }); render(); },
  shotck:el=>{ kidSave(el,k=>{ k.shots=k.shots||{}; const L=k.shots[el.dataset.n]=k.shots[el.dataset.n]||[]; const i=+el.dataset.i; const x=L[i]=L[i]||{}; x.done=!x.done; if(x.done&&!x.date) x.date=today(); }); render(); },
  growdel:el=>{ if(!sure(el)) return; kidSave(el,k=>{ k.grow=(k.grow||[]).filter(x=>x.date!==el.dataset.d); }); render(); },
  kiddel:el=>{ if(!sure(el,'この子の記録を<br>すべて削除しますか？')) return; S.kids=(S.kids||[]).filter(x=>x.id!==el.dataset.id); save(); go('kids',true); }
});
function kidsAfter(){ $$('input[data-kdate]').forEach(i=>i.addEventListener('change',()=>{ kidSave(i,k=>{ if(i.dataset.kdate==='check'){ k.checks=k.checks||{}; (k.checks[i.dataset.n]=k.checks[i.dataset.n]||{}).date=i.value; } else { k.shots=k.shots||{}; const L=k.shots[i.dataset.n]=k.shots[i.dataset.n]||[]; (L[+i.dataset.i]=L[+i.dataset.i]||{}).date=i.value; } }); toast('日にちを入れました'); })); }
FORMS.kid=(f,fd)=>{ S.kids=S.kids||[]; const k={id:uid(),name:String(fd.get('name')).trim(),bday:fd.get('bday'),grow:[],shots:{},checks:{}}; S.kids.push(k); famSync('kids',k); save(); toast('足しました'); go('kids/'+k.id,true); };
FORMS.grow=(f,fd)=>{ kidSave({dataset:{k:f.dataset.id}},k=>{ const d=fd.get('date'); const r={date:d}; for(const x of ['h','w','hd']){ const v=String(fd.get(x)||'').trim(); if(v) r[x]=v; } k.grow=(k.grow||[]).filter(g=>g.date!==d); k.grow.push(r); }); toast('記録しました'); render(); };
FORMS.kidlink=(f,fd)=>{ const k=(S.kids||[]).find(x=>x.id===f.dataset.id); const pid=fd.get('pid'); if(!k) return; if(!pid) return toast('施設帳から選んでください（なければ「施設帳に新しく登録」）');
  k.links=(k.links||[]).filter(x=>x.pid!==pid); k.links.push({pid,role:String(fd.get('role')||'').trim(),mail:String(fd.get('mail')||'').trim(),line:String(fd.get('line')||'').trim()}); save(); render(); toast('並べました'); };
/* 12/4 本人：七五三などの家族の行事も子どものページに。年齢から「次の行事」とおおよその日を出し、行った日・ひとこと・写真を残す */
function kidEvList(k){ const [y,m,d]=k.bday.split('-').map(Number); const iso=dt=>dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());
  const add=n=>iso(new Date(y,m-1,d+n)); const fy=(m<4||(m===4&&d===1))?y-1:y; const apr=n=>(fy+n)+'-04-01', mar=n=>(fy+n)+'-03-20';
  const sek=(()=>{ const a=new Date(y,m-1,d); const g=k.boy?5:3; let yy=a.getFullYear(); const dt=new Date(yy,g-1,g===5?5:3); if(dt<=new Date(y,m-1,d+30)) yy++; return yy+'-'+pad(g)+'-'+pad(g===5?5:3); })();
  return [['お七夜',add(6)],['お宮参り',add(30)],['お食い初め',add(99)],['初節句',sek],['1歳の誕生日（一升餅）',(y+1)+'-'+pad(m)+'-'+pad(d)],
    ['七五三（3歳）',(y+3)+'-11-15'],['七五三（5歳）',(y+5)+'-11-15'],['七五三（7歳）',(y+7)+'-11-15'],['小学校の入学',apr(7)],['小学校の卒業',mar(13)],
    ['中学校の入学',apr(13)],['中学校の卒業',mar(16)],['高校の入学',apr(16)],['高校の卒業',mar(19)],['成人式（はたちのつどい）',(y+20)+'-01-12']].concat((k.fev||[]).map(x=>[x.name,x.date,1])).filter(x=>!((k.evs||{})[x[0]]||{}).hide); }
function kidEvents(k){ const E=k.evs||{}; const t=today(); const L=kidEvList(k).sort((a,b)=>(E[a[0]]&&E[a[0]].date||a[1]).localeCompare(E[b[0]]&&E[b[0]].date||b[1]));
  const row=([n,dd,own])=>{ const e=E[n]||{}; const date=e.date||dd;
    return `<div class="kdev ${e.done?'on':''}"><button class="ck ${e.done?'on':''}" data-act="kevck" data-k="${k.id}" data-n="${h(n)}" aria-label="${h(n)} 済み">${e.done?'✓':''}</button>
     <span class="t"><b>${h(n)}</b><small>${e.date?jpDate(date,false):jpDate(date,false).replace(/\d+日$/,'')+'ごろ'}${e.memo?'　'+h(e.memo):''}</small></span>
     ${e.photo?`<img class="kdevph" src="${e.photo}" alt="${h(n)}の写真">`:''}<label class="mini kdphbtn" aria-label="${h(n)}の写真を入れる">📷<input type="file" accept="image/*" data-kevph="${k.id}" data-n="${h(n)}" hidden></label><button class="mini edit" data-act="kevedit" data-k="${k.id}" data-n="${h(n)}">✏️ 直す</button><button class="mini del" data-act="kevdel" data-k="${k.id}" data-n="${h(n)}">削除</button></div>`; };
  const next=L.filter(x=>!(E[x[0]]||{}).done&&((E[x[0]]||{}).date||x[1])>=t)[0];
  const done=L.filter(x=>(E[x[0]]||{}).done);
  return `<div class="sec kidhub"><h3>🎎 ${h(k.name)}の家族の行事</h3>
   ${next?`<p class="small" style="margin:0 0 4px;font-weight:700">次の行事</p>${row(next)}`:''}
   ${done.length?`<p class="small" style="margin:8px 0 4px;font-weight:700">済んだ行事</p>${done.map(row).join('')}`:''}
   <details class="hadd"><summary>すべての行事（${L.length}）・行事を足す</summary>${L.map(row).join('')}
    <form class="kdadd" data-form="kev" data-id="${k.id}"><input name="name" required placeholder="行事の名前（例：ハーフ成人式）"><input name="date" type="date" required aria-label="日にち"><div class="btns" style="margin:0"><button class="btn" type="submit">登録する</button></div></form>${Object.values(k.evs||{}).some(e=>e.hide)?`<button class="mini" data-act="kevback" data-k="${k.id}">↩ 削除した行事を元に戻す</button>`:''}</details>
   ${more('<p>お宮参り・お食い初め・七五三・入学などのおおよその日を、生まれた日から出しています。行ったら□を押して✓。「✏️ 直す」で本当の日・ひとことを、📷で写真を残せます。</p><p>初節句は、名前と生まれた日の「✏️ 直す」で男の子にすると5月5日になります。</p>')}</div>`; }
Object.assign(ACTS,{
  kevck:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); if(!k) return; k.evs=k.evs||{}; const e=k.evs[el.dataset.n]=k.evs[el.dataset.n]||{}; e.done=!e.done; save(); render(); },
  kevedit:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); if(!k) return; const n=el.dataset.n; k.evs=k.evs||{}; const e=k.evs[n]||{}; const def=(kidEvList(k).find(x=>x[0]===n)||[])[1]||'';
    recEdit({title:n,val:{date:e.date||def,memo:e.memo||'',done:!!e.done},fields:[{k:'date',label:'行った日（行く日）',type:'date'},{k:'memo',label:'ひとこと（場所・来てくれた人など）',type:'area'},{k:'done',label:'済んだ',type:'check'}],save:v=>{ k.evs[n]=Object.assign(k.evs[n]||{},v); }}); },
  kevdel:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); if(!k) return; const n=el.dataset.n; if(!sure(el,'「'+h(n)+'」を<br>行事の一覧から削除しますか？')) return;
    if((k.fev||[]).some(x=>x.name===n)){ k.fev=k.fev.filter(x=>x.name!==n); if(k.evs) delete k.evs[n]; } else { k.evs=k.evs||{}; k.evs[n]=Object.assign(k.evs[n]||{},{hide:true}); }
    save(); toast('🗑️ 削除しました'); render(); },
  kevback:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); if(!k) return; Object.values(k.evs||{}).forEach(e=>{ e.hide=false; }); save(); toast('↩ 元に戻しました'); render(); }
});
FORMS.kev=(f,fd)=>{ const k=(S.kids||[]).find(x=>x.id===f.dataset.id); if(!k) return; k.fev=k.fev||[]; k.fev.push({name:String(fd.get('name')).trim(),date:fd.get('date')}); save(); toast('登録しました'); render(); };
document.addEventListener('change',async e=>{ const t=e.target; if(!t.dataset||!t.dataset.kevph) return; const k=(S.kids||[]).find(x=>x.id===t.dataset.kevph); const f=t.files[0]; if(!k||!f) return;
  try{ k.evs=k.evs||{}; const ev=k.evs[t.dataset.n]=k.evs[t.dataset.n]||{}; ev.photo=await readPhoto(f,640); save(); render(); toast('写真を入れました'); }catch(x){ toast('写真を読めませんでした'); } });
