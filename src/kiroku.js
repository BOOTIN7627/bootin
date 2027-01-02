/* ===== 💭 気分・🏆 挑戦表・🏃 運動と睡眠・📓 日記・🍱 食の記録（設計図★★中心、12/29）=====
   体重と睡眠時間は「健康管理の毎日の記録」S.hl だけに持つ（二重入力なし）。 */
const krDays=(n)=>{ const t=parseD(today()); return Array.from({length:n},(_,i)=>ymd(new Date(t.getTime()-(n-1-i)*864e5))); };
const krList=l=>(S[l]||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
const krStars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const krForm=(title,l,x,def,fields,save)=>recEdit({title,isNew:!x,val:x||def,doneMsg:x?'✅ 直しました':'✅ 登録しました',fields,save:v=>{ if(save&&save(v)===false) return false; lkSave(l,x,v); }});
const krDel=(l,word)=>(el,d)=>{ const x=lkGet(l,d.id); if(x) askDel(jpDate(x.date)+'の'+word+'を<br>削除しますか？',()=>{ S[l]=S[l].filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); };

/* --- 気分 --- */
const KB=[[5,'😄','とてもいい'],[4,'🙂','いい'],[3,'😐','ふつう'],[2,'😟','つかれ気味'],[1,'😣','つらい']];
function vKibun(){
  const t=today(), now=(S.moods||[]).find(x=>x.date===t), pts=krDays(30).map(d=>{ const x=(S.moods||[]).find(y=>y.date===d); return {d,x}; });
  const low=krDays(7).filter(d=>(S.moods||[]).some(y=>y.date===d&&y.v<=2)).length;
  const rows=krList('moods').slice(0,30).map(x=>`<div style="margin:8px 0"><b>${jpDate(x.date)}</b>　${KB.find(k=>k[0]===x.v)[1]} ${KB.find(k=>k[0]===x.v)[2]}${lkSmall([x.memo])}<button class="mini edit" data-act="kbedit" data-id="${x.id}">✏️ 直す</button> <button class="mini del" data-act="kbdel" data-id="${x.id}">削除</button></div>`).join('');
  return sub('💭 心の記録',`${more('<p>今日の気分を1回押すだけで残せます。ひとことは後から「直す」で書けます。</p><p>これは自分の控えで、診断ではありません。つらい日が続くときは、家族や医師、相談窓口に話してください。記録はこのスマホの中だけです。</p>')}
    <div class="sec"><h3>今日の気分は？</h3><div class="btns">${KB.map(([v,e,n])=>`<button class="btn${now&&now.v===v?'':' plain'}" data-act="kbset" data-v="${v}">${e} ${n}</button>`).join('')}</div></div>
    ${low>=4?`<div class="sec"><b>この7日で、つらい日が${low}日ありました。</b><p class="small">ひとりで抱えず、身近な人や医師に話してみてください。</p><a class="btn plain" href="https://www.mhlw.go.jp/mamorouyokokoro/" target="_blank" rel="noopener">相談できる窓口（厚生労働省）</a></div>`:''}
    <div class="sec"><h3>この30日</h3><div style="display:flex;gap:2px;align-items:flex-end;height:90px" role="img" aria-label="この30日の気分のグラフ">${pts.map(p=>`<i style="flex:1;background:${p.x?(p.x.v<=2?'#c0392b':'#2E8B57'):'#ddd'};height:${p.x?p.x.v*20:4}%"></i>`).join('')}</div><p class="small muted">高いほど気分がいい日です。赤はつらい日です。</p></div>
    <div class="sec"><h3>記録</h3>${rows||'<p class="small muted">まだありません。</p>'}</div>`,{crumb:'健康 › からだと心',noNext:1});
}

/* --- 挑戦表 --- */
function vChosen(){
  const goal=Number(S.set.wGoal)||0, ws=Object.keys(S.hl||{}).filter(d=>S.hl[d].w).sort(), last=ws.length?Number(S.hl[ws[ws.length-1]].w):0;
  const pts=krDays(90).filter(d=>S.hl&&S.hl[d]&&S.hl[d].w).map(d=>[d,Number(S.hl[d].w)]);
  const ch=(S.quits||[]).map(x=>{ const n=Math.max(0,Math.round((parseD(today())-parseD(x.date))/864e5)); return `<div style="margin:0 0 16px"><h4 style="margin:0 0 4px">${h(x.what)}</h4><div><b>${n}日 続いています</b>（${jpDate(x.date)}から）</div><button class="btn plain" data-act="qtreset" data-id="${x.id}">今日から数え直す</button>${lkBtns('qt',x.id)}</div>`; }).join('');
  return sub('🏆 挑戦表',`${more('<p>禁煙・禁酒などは、始めた日から何日続いたかを数えます。</p><p>ダイエットは、毎日の体重の線と目標を並べて見ます。体重は「健康管理の毎日の記録」と同じ物なので、どちらに入れても1回で済みます。</p>')}
    ${wkBox()}
    <div class="sec"><h3>⚖️ 体重と目標</h3>${last?`<div>いま <b>${last} kg</b>${goal?`　目標 ${goal} kg　<b>${last>goal?'あと '+(Math.round((last-goal)*10)/10)+' kg':'目標に届いています'}</b>`:''}</div>`:'<p class="small muted">まだ体重の記録がありません。</p>'}
      <div class="btns"><button class="btn" data-act="wtoday">今日の体重を入れる</button><button class="btn plain" data-act="wgoal">目標を決める</button></div>
      ${pts.length>1?lineChart([{name:'体重',color:'#2E8B57',pts}],{label:'体重のグラフ（90日）'}):''}</div>
    <div class="sec"><h3>🚭 やめる・続ける挑戦</h3>${ch}<button class="btn plain" data-act="qtnew">＋ 挑戦を足す</button></div>`,{crumb:'健康 › からだと心',noNext:1});
}
const qtForm=x=>krForm('挑戦','quits',x,{date:today()},[{k:'what',label:'何に挑戦（例：禁煙）',req:1},{k:'date',label:'始めた日',type:'date',req:1}]);

/* --- 運動と睡眠 --- */
const krMin=t=>{ const [a,b]=t.split(':').map(Number); return a*60+b; };
function vUndo(){
  const sl=krDays(14).reverse().filter(d=>S.hl&&S.hl[d]&&(S.hl[d].sl||S.hl[d].bed)).map(d=>{ const r=S.hl[d]; return `<div>${jpDate(d)}　<b>${r.sl?r.sl+'時間':''}</b>　<span class="small muted">${r.bed?'寝 '+h(r.bed):''}${r.wake?'　起 '+h(r.wake):''}</span></div>`; }).join('');
  const ex=krList('exercises').slice(0,30).map(x=>`<div style="margin:8px 0"><b>${jpDate(x.date)}</b>　${h(x.what)}${lkSmall([x.min&&x.min+'分',x.memo])}<button class="mini edit" data-act="exedit" data-id="${x.id}">✏️ 直す</button> <button class="mini del" data-act="exdel" data-id="${x.id}">削除</button></div>`).join('');
  return sub('🏃 運動と睡眠',`${more('<p>寝た時刻と起きた時刻を入れると、睡眠時間を計算して「健康管理の毎日の記録」に入れます。</p><p>水泳・ジョギング・ジムなどの運動も残せます。通っている施設は「施設帳」に入ります。歩数の自動の記録は、まだありません。</p>')}
    <div class="sec"><h3>😴 睡眠</h3><button class="btn big" style="width:100%" data-act="slnew">寝た時刻・起きた時刻を入れる</button>${sl}</div>
    <div class="sec"><h3>🏊 運動の記録</h3>${ex}<button class="btn plain" data-act="exnew">＋ 運動を足す</button></div>
    <div class="sec"><h3>🏟️ 利用する施設（ジム・プールなど）</h3>${plRows('運動')}<button class="btn plain" data-act="pladdundo">＋ 施設を足す</button></div>`,{crumb:'健康 › 運動管理',noNext:1});
}
const exForm=x=>krForm('運動','exercises',x,{date:today()},[{k:'date',label:'日にち',type:'date',req:1},{k:'what',label:'何をした（例：水泳）',req:1},{k:'min',label:'時間（分）',type:'num'},{k:'memo',label:'ひとこと'}]);

/* --- 日記と食の記録（写真1枚） --- */
const MEAL_CATS=['和食','洋食','中華','麺','寿司・魚','肉','甘いもの','喫茶','その他'];
const krImg=x=>x.thumb?`<button data-act="krshow" data-p="${x.pid}" style="border:0;background:none;padding:0;display:block"><img src="${x.thumb}" alt="写真" style="max-width:100%;border-radius:10px"></button>`:'';
const krPhBtn=(l,x)=>`<button class="btn plain" data-act="krphoto" data-l="${l}" data-id="${x.id}">📷 ${x.pid?'写真をとり直す':'写真を付ける'}</button>`;
function nkRows(){ const q=(UI.nkq||'').trim(); const L=krList('diary').filter(x=>!q||x.text.includes(q));
  return L.slice(0,60).map(x=>`<div class="sec"><h3 style="margin:0 0 4px">${jpDate(x.date)}</h3><div>${h(x.text).replace(/\n/g,'<br>')}</div>${krImg(x)}<div class="btns">${krPhBtn('diary',x)}</div><div class="btns" data-diaryfiles="${x.id}"></div><div class="btns"><button class="btn plain" data-act="nkblog" data-id="${x.id}">📝 ブログ用にコピー</button></div><div class="btns"><label class="btn plain">📎 PDFなどを付ける<input type="file" class="doc-diary" data-id="${x.id}" hidden></label></div>${lkBtns('nk',x.id)}</div>`).join('')||`<p class="small muted">${q?'見つかりませんでした。':'まだありません。'}</p>`; }
function vNikki(){ return sub('📓 日記',`${more('<p>文と写真1枚の、かんたんな日記です。記録はこのスマホの中だけです。写真は「写真帳」にも入ります。</p>')}
  <button class="btn big" style="width:100%" data-act="nknew">＋ 今日の日記を書く</button>${(S.diary||[]).length>5?searchBox('nk-q','言葉でさがす',UI.nkq):''}<div class="btns"><button class="btn plain" data-go="docs">📁 付けた書類を見る</button></div><div id="nk-list">${nkRows()}</div>`,{crumb:'おたのしみ › 日記・ブログ',noNext:1}); }
const nkForm=x=>krForm('日記','diary',x,{date:today()},[{k:'date',label:'日にち',type:'date',req:1},{k:'text',label:'今日のこと',type:'area',req:1}]);
function mlRows(){ const q=(UI.mlq||'').trim(), f=UI.mlc||''; const L=krList('meals').filter(x=>(!f||x.cat===f)&&(!q||[x.name,x.shop,x.memo].join(' ').includes(q)));
  return L.slice(0,60).map(x=>`<div class="sec"><h3 style="margin:0 0 4px">${h(x.name)}</h3><div>${krStars(Number(x.score)||0)}</div>${lkSmall([jpDate(x.date),x.cat,x.shop,x.kcal&&x.kcal+' kcal',x.memo])}${krImg(x)}<div class="btns">${krPhBtn('meals',x)}</div>${lkBtns('ml',x.id)}</div>`).join('')||`<p class="small muted">${q||f?'見つかりませんでした。':'まだありません。'}</p>`; }
/* 摂取カロリー：kcalを入れた分の、今日と直近7日の合計 */
function mlKcal(){ const t=today(), from=addDays(t,-6); const L=(S.meals||[]).filter(x=>+x.kcal>0&&x.date>=from&&x.date<=t); if(!L.length) return '';
  const day=L.filter(x=>x.date===t).reduce((a,x)=>a+ +x.kcal,0), days=new Set(L.map(x=>x.date)).size, avg=Math.round(L.reduce((a,x)=>a+ +x.kcal,0)/days);
  return `<div class="sec"><b>🔥 今日の合計 ${day} kcal</b><br><span class="small muted">直近7日で入れた日の平均 ${avg} kcal（kcalを入れた分だけ）</span></div>`; }
function vShoku(){ const cats=[...new Set((S.meals||[]).map(x=>x.cat))];
  return sub('🍱 食の記録',`${more('<p>食べた物を、写真・分類・星で残します。「あの店のあれ」を後でさがせます。記録はこのスマホの中だけです。</p>')}
  ${mlKcal()}<button class="btn big" style="width:100%" data-act="mlnew">＋ 食べた物を足す</button><div class="btns"><button class="btn plain" data-go="chou/biyou">💇 美容室・服の買い物の記録</button><button class="btn plain" data-go="chou/size">👕 服と靴のサイズ</button></div>${(S.meals||[]).length>5?searchBox('ml-q','料理やお店でさがす',UI.mlq):''}
  ${cats.length>1?`<div class="btns">${['',...cats].map(c=>`<button class="mini" data-act="mlcat" data-c="${h(c)}">${(UI.mlc||'')===c?'✓ ':''}${c?h(c):'全部'}</button>`).join('')}</div>`:''}<div id="ml-list">${mlRows()}</div>`,{crumb:'店・利用施設',noNext:1}); }
const mlForm=x=>krForm('食べた物','meals',x,{date:today(),cat:MEAL_CATS[0],score:'3'},[{k:'name',label:'料理の名前',req:1},{k:'date',label:'日にち',type:'date',req:1},{k:'cat',label:'分類',type:'select',opts:MEAL_CATS.map(v=>[v,v])},{k:'score',label:'星',type:'select',opts:[5,4,3,2,1].map(n=>[n,krStars(n)])},{k:'shop',label:'お店（家なら空で）',pl:'外食'},{k:'kcal',label:'カロリー（分かれば、kcal）',type:'num'},{k:'memo',label:'ひとこと'}]);
function krPhoto(l,x){
  document.querySelectorAll('#kr-file').forEach(e=>e.remove());
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='kr-file'; f.hidden=true; document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:l==='meals'?'料理':'その他',memo:l==='meals'?x.name:'日記 '+x.date,img,thumb});
      x.pid=id; x.thumb=thumb; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
document.addEventListener('input',e=>{ const m={'nk-q':['nkq','nk-list',nkRows],'ml-q':['mlq','ml-list',mlRows]}[e.target.id]; if(!m) return; UI[m[0]]=e.target.value; const l=document.getElementById(m[1]); if(l) l.innerHTML=m[2](); });
Object.assign(ACTS,{
  kbset:(el,d)=>{ const t=today(), x=(S.moods||[]).find(y=>y.date===t); lkSave('moods',x,{date:t,v:Number(d.v)}); save(); toast('✅ 登録しました'); render(); },
  kbedit:(el,d)=>{ const x=lkGet('moods',d.id); if(x) recEdit({title:'気分',val:x,fields:[{k:'v',label:'気分',type:'select',opts:KB.map(k=>[k[0],k[1]+' '+k[2]])},{k:'memo',label:'ひとこと'}],save:v=>{ v.v=Number(v.v); Object.assign(x,v); }}); },
  kbdel:krDel('moods','気分の記録'),
  wtoday:()=>recEdit({title:'今日の体重',isNew:true,val:{w:S.hl?.[today()]?.w||''},doneMsg:'✅ 登録しました',fields:[{k:'w',label:'体重（kg）',type:'num',req:1}],save:v=>{ if(!(Number(v.w)>0)){ toast('数字で入れてください'); return false; } S.hl=S.hl||{}; (S.hl[today()]=S.hl[today()]||{}).w=v.w; }}),
  wgoal:()=>recEdit({title:'目標の体重',val:{g:S.set.wGoal||''},doneMsg:'✅ 登録しました',fields:[{k:'g',label:'目標（kg）',type:'num'}],save:v=>{ S.set.wGoal=Number(v.g)||0; }}),
  qtnew:()=>qtForm(null), qtedit:lkOf('quits',qtForm), qtdel:lkOf('quits',x=>lkDel('quits',x.id,x.what)),
  qtreset:lkOf('quits',x=>askDel('「'+h(x.what)+'」を<br>今日から数え直しますか？',()=>{ x.date=today(); save(); toast('✅ 登録しました'); render(); })),
  slnew:()=>recEdit({title:'睡眠',isNew:true,val:{date:today(),bed:S.hl?.[today()]?.bed||'',wake:S.hl?.[today()]?.wake||''},doneMsg:'✅ 登録しました',fields:[{k:'date',label:'起きた日',type:'date',req:1},{k:'bed',label:'寝た時刻',type:'time',req:1},{k:'wake',label:'起きた時刻',type:'time',req:1}],
    save:v=>{ const m=(krMin(v.wake)-krMin(v.bed)+1440)%1440; S.hl=S.hl||{}; const r=S.hl[v.date]=S.hl[v.date]||{}; r.bed=v.bed; r.wake=v.wake; r.sl=String(Math.round(m/6)/10); }}),
  exnew:()=>exForm(null), exedit:lkOf('exercises',exForm), exdel:krDel('exercises','運動の記録'),
  pladdundo:()=>plAdd('運動',['ジム','プール','教室','体育館','その他の運動施設']),
  nknew:()=>nkForm(null), nkedit:lkOf('diary',nkForm), nkdel:krDel('diary','日記'),
  mlnew:()=>mlForm(null), mledit:lkOf('meals',mlForm), mldel:krDel('meals','食の記録'),
  mlcat:(el,d)=>{ UI.mlc=d.c; render(); },
  krphoto:(el,d)=>{ const x=lkGet(d.l,d.id); if(x) krPhoto(d.l,x); },
  krshow:async(el,d)=>{ const p=await phGet(d.p); if(!p){ toast('写真が見つかりません'); return; } sheet('🖼️ 写真',`<img src="${p.img}" alt="" style="width:100%">`); }
});
