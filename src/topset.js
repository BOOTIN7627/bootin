/* ===== ホームに出すもの（9マス・マイボタン・よく電話する人・店・ゲームを1ページで） =====
   機能は名前（NODES の id）で覚えるので、あとで機能が増えても設定はずれない。
   画面に出す番号は枠の1〜9だけ。 */
const SHORT={'ふるさと・ゆかりの地':'ふるさと','大切な書類と期限':'大切な書類','さらっとメモ（メモの一元管理）':'さらっとメモ','家族のプロフィール':'家族','マイプロフィール':'プロフィール',
  'お買い物メモ':'買い物メモ','家の在庫（ストック）':'家の在庫','交通（定期券・ICカード）':'定期券・IC','引っ越し・リフォーム':'引っ越し','食の記録・利用の記録':'食の記録',
  '自身の通所介護施設':'通所介護','体育館・スポーツ施設':'体育館','サイズ帳（本人と家族ごと）':'サイズ帳','ホーム画面の設定':'ホーム設定','マイルームの設定':'マイルーム',
  '飲み会・会食の一覧':'飲み会','連絡（トーク・メール）':'連絡','幹事帳（進行と係）':'幹事帳','ビジネス人物帳':'仕事の人','地域コミュニティ':'地域','すべての場所の元':'施設帳'};
function shortName(id){ const n=NODES[id]; if(!n) return ''; const s=n.name; if(SHORT[s]) return SHORT[s];
  let t=s.replace(/（.*?）/g,''); if(t.length>7&&t.includes('・')) t=t.split('・')[0]; return t; }
function tsWhere(id){ const g=S.set.grid||[]; const i=g.indexOf(id); return i<0?'':i<9?String(i+1):'my'; }
const MYN=9; /* マイボタンは9つまで（grid の 9〜17番） */
function myIdx(){ const g=S.set.grid||[]; const a=[]; for(let i=9;i<9+MYN;i++) if(g[i]&&NODES[g[i]]&&!isOff(g[i])) a.push(i); return a; }
function myFree(){ const g=S.set.grid||[]; for(let i=9;i<9+MYN;i++) if(!g[i]||!NODES[g[i]]||isOff(g[i])) return i; return null; }
function slotName(i){ return i<9?`${i+1}の枠`:'マイボタン'; }
function vTopSet(){
  const g=S.set.grid=S.set.grid||[]; while(g.length<9) g.push('');
  const sw=UI.tsSwap;
  const cell=i=>{ const id=g[i]; const ok=id&&NODES[id]&&!isOff(id);
    return `<button class="tscell ${sw===i?'on':''} ${sw!=null&&sw!==i?'cand':''} ${ok?'':'empty'}" data-act="tstap" data-i="${i}" aria-label="${i+1}の枠"><span class="no">${i+1}</span><span class="em">${ok?emojiOf(id):'＋'}</span><span class="nm">${ok?h(shortName(id)):'空き'}</span></button>`; };
  const my=myIdx(), free=myFree();
  const md=S.set.mode;
  const ppl=S.people.filter(p=>(p.phones||[]).some(x=>x.num));
  const pls=(S.places||[]).filter(p=>p.tel);
  const ck=(kind,id,on,label)=>`<label class="ck"><input type="checkbox" data-act="tspin" data-k="${kind}" data-id="${h(id)}" ${on?'checked':''}> ${h(label)}</label>`;
  return sub('ホーム（トップ）に出すもの',`${md==='normal'||md==='student'?topSetN():''}
  <div class="sec"><h3>${md==='normal'||md==='student'?'メニューの9つのカテゴリー（≡ メニューの中）':'9つの枠'}</h3><p class="tsguide">${sw!=null?`<b>${sw+1}の枠と場所を取りかえる枠を押してください。</b> <button class="mini" data-act="tsswapoff">やめる</button>`:'変えたい枠を押してください。'}</p>
    <div class="tsgrid">${[...Array(9)].map((_,i)=>cell(i)).join('')}</div></div>
  <div class="sec"><h3>マイボタン（${MYN}つまで）</h3><p class="small muted" style="margin:0 0 6px">${md==='normal'||md==='student'?'よく使う機能を、表のボタンの後ろに足せます。押すと外せます。':'9つの枠のほかに、よく使う機能をホームの下のほうに足せます。押すと外せます。'}</p>
    <div class="chips cwrap">${my.map(i=>`<button class="chip" data-act="tsmy" data-i="${i}">${emojiOf(g[i])} ${h(shortName(g[i]))}</button>`).join('')}${free!=null?`<button class="chip add" data-go="tspick/${free}">＋ 足す</button>`:''}</div></div>
  ${md==='elder'||md==='student'?`<div class="sec"><h3>よく電話する人（4人まで）</h3>${ppl.length?ppl.map(p=>ck('fav',p.id,p.fav,p.name)).join(''):'<p class="small muted" style="margin:0">人物帳で電話番号を入れた人が、ここに並びます。</p>'}</div>`:''}
  ${md==='elder'?`<div class="sec"><h3>よく電話する店・施設（4つまで）</h3>${pls.length?pls.map(p=>ck('often',p.id,p.often,p.name)).join(''):'<p class="small muted" style="margin:0">施設帳で電話番号を入れた場所が、ここに並びます。</p>'}</div>`:''}
  ${md==='student'?`<div class="sec"><h3>アプリ外ゲーム</h3><button class="row" data-go="games"><span class="em">🎮</span><span class="t"><b>ゲームを登録する</b><span>4つまで</span></span><span class="go">›</span></button></div>`:''}
  `,{crumb:'設定・機能'});
}
/* 選ぶ画面：① カテゴリー（赤）を選ぶ → ② 中の機能（大・中・小）から1つ選ぶ */
function vTsPick(arg){
  const [si,rid0]=String(arg||'').split('/'); const i=+si; const rid=rid0?decodeURIComponent(rid0):'';
  const g=S.set.grid||[]; const cur=g[i]&&NODES[g[i]]?g[i]:'';
  const title=`${slotName(i)}に入れる機能を選ぶ`;
  const now=cur?`<p class="tsnow">いま：${emojiOf(cur)} <b>${h(NODES[cur].name)}</b></p>`:'';
  if(!rid||!NODES[rid]){
    return sub(title,`${now}<p class="tsstep"><span class="sn">1</span> どのカテゴリーの中にある機能ですか？　カテゴリーを押してください。</p>
    <div class="tsreds">${ROOTS.filter(r=>!isOff(r)||NODES[r].kids.some(b=>!isOff(b))).map(r=>`<button class="tsred" data-go="tspick/${i}/${encodeURIComponent(r)}"><span class="em">${RED_EMOJI[r]}</span><span>${h(r)}</span></button>`).join('')}</div>`,{crumb:'設定・機能 › ホーム（トップ）に出すもの'});
  }
  const row=(id,lv)=>{ const here=g.indexOf(id); const isCur=id===cur;
    return `<button class="tsopt l${lv}" data-act="tsask" data-i="${i}" data-id="${h(id)}" ${isCur?'disabled':''}><span class="lv">${['大','中','小'][lv]}</span><span class="t">${emojiOf(id)} ${h(NODES[id].name)}${readyOf(id)?'':' <span class="badge wait">準備中</span>'}</span><span class="where">${isCur?'いまここ':here>=0?(here<9?`${here+1}の枠にあり`:'マイボタンにあり'):''}</span></button>`; };
  const body=(isOff(rid)?'':row(rid,0))+NODES[rid].kids.filter(b=>!isOff(b)).map(b=>row(b,1)+NODES[b].kids.filter(y=>!isOff(y)&&NODES[y].name!==NODES[b].name).map(y=>row(y,2)).join('')).join('');
  return sub(title,`${now}<p class="tsstep"><span class="sn">2</span> 入れたい機能を押してください。</p><p class="small muted" style="margin:-4px 0 8px">大＝カテゴリーそのもの、中・小＝その中の機能です。</p>
  <div class="tsopts">${body}</div>
  <div class="btns"><button class="btn plain" data-go="tspick/${i}">← ほかのカテゴリーを選ぶ</button></div>`,{crumb:'設定・機能 › ホーム（トップ）に出すもの'});
}
/* 選ぶ画面（tspick）を閉じて「ホームに出すもの」へ戻る */
function tsBack(){ let k=0; while(stack.length>1&&String(stack[stack.length-1]).startsWith('tspick')){ stack.pop(); k++; }
  if(!k){ go('topset',true); return; } if(!IN_FRAME){ UI.skipPop=true; history.go(-k); } render(); window.scrollTo(0,0); }
Object.assign(ACTS,{
  tstap:(el,d)=>{ const i=+d.i, g=S.set.grid;
    if(UI.tsSwap!=null){ const a=UI.tsSwap; UI.tsSwap=null; if(a!==i){ [g[a],g[i]]=[g[i],g[a]]; save(); toast(`${a+1}の枠と${i+1}の枠を取りかえました`); } render(); return; }
    const id=g[i]&&NODES[g[i]]&&!isOff(g[i])?g[i]:'';
    UI.tsSel=i; render();
    sheet(`${i+1}の枠`,`<p class="tsnow" style="margin-top:0">いま：${id?`${emojiOf(id)} <b>${h(NODES[id].name)}</b>`:'<b>空き</b>'}</p>
    <div class="tsmenu"><button class="btn big" data-act="tsgo" data-i="${i}">🔄 ほかの機能に入れかえる</button>
    ${id?`<button class="btn plain" data-act="tsswapon" data-i="${i}">↔ ほかの枠と場所を取りかえる</button><button class="btn plain" data-act="tsclear" data-i="${i}">この枠を空にする</button>`:''}
    <button class="btn plain" data-act="tsclose">このままにする</button></div>`); },
  tsgo:(el,d)=>{ $('.sheet-bg')?.remove(); UI.tsSel=null; go('tspick/'+d.i); },
  tsswapon:(el,d)=>{ $('.sheet-bg')?.remove(); UI.tsSel=null; UI.tsSwap=+d.i; render(); },
  tsswapoff:()=>{ UI.tsSwap=null; render(); },
  tsclose:()=>{ $('.sheet-bg')?.remove(); UI.tsSel=null; render(); },
  tsmy:(el,d)=>{ const i=+d.i, id=S.set.grid[i]; sheet('マイボタン',`<p class="tsnow" style="margin-top:0">${emojiOf(id)} <b>${h(NODES[id].name)}</b></p><div class="tsmenu"><button class="btn plain" data-act="tsclear" data-i="${i}">マイボタンから外す</button><button class="btn plain" data-act="tsclose">このままにする</button></div>`); },
  tsask:(el,d)=>{ const i=+d.i, id=d.id, g=S.set.grid; const cur=g[i]&&NODES[g[i]]?g[i]:''; const here=g.indexOf(id);
    const note=here>=0?`<p class="small muted" style="margin:-6px 0 12px">「${h(shortName(id))}」は今${slotName(here)}にあります。${cur&&here<9?`そこには「${h(shortName(cur))}」が移ります。`:'そこからは外れます。'}</p>`:'';
    sheet('入れかえの確認',`<div class="emconf"><p class="emq">${slotName(i)}を<br>${cur?`「${h(shortName(cur))}」から<br>`:''}「${emojiOf(id)} ${h(shortName(id))}」に${cur?'入れかえ':'し'}ますか？</p>${note}
    <div class="btns" style="justify-content:center"><button class="btn big" data-act="tsdo" data-i="${i}" data-id="${h(id)}">${cur?'入れかえる':'入れる'}</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`); },
  tsdo:(el,d)=>{ $('.sheet-bg')?.remove(); const i=+d.i, id=d.id, g=S.set.grid; while(g.length<9) g.push('');
    const cur=g[i]&&NODES[g[i]]?g[i]:''; const here=g.indexOf(id);
    if(here>=0&&here!==i) g[here]=(here<9&&i<9)?cur:'';
    g[i]=id; save(); toast(`${slotName(i)}に「${shortName(id)}」を入れました`); tsBack(); },
  tsclear:(el,d)=>{ $('.sheet-bg')?.remove(); S.set.grid[+d.i]=''; UI.tsSel=null; save(); toast('空にしました'); render(); },
  topset:()=>{ UI.tsSel=null; UI.tsSwap=null; go('topset'); }
});
document.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.dataset.act==='tsput'){ const id=el.dataset.id, v=el.value, g=S.set.grid; while(g.length<9) g.push('');
    const old=g.indexOf(id); if(old>=0) g[old]='';
    if(v==='my'){ let f=-1; for(let i=9;i<18;i++) if(!g[i]||!NODES[g[i]]){ f=i; break; } if(f<0){ toast('マイボタンは9つまでです'); if(old>=0) g[old]=id; render(); return; } g[f]=id; toast('マイボタンに入れました'); }
    else if(v!==''){ g[+v]=id; toast((+v+1)+'の枠に置きました'); }
    save(); render(); }
  if(el.dataset.act==='tspin'){ const k=el.dataset.k; const arr=k==='fav'?S.people:S.places; const x=arr.find(p=>p.id===el.dataset.id); if(!x) return;
    const n=arr.filter(p=>p[k]).length; if(el.checked&&n>=4){ el.checked=false; toast('4つまでです。どれかを外してください'); return; }
    x[k]=el.checked; save(); }
});

/* 12/5 通常モードのホーム：表のボタン・表示・ボタンの字 */
function topSetN(){
  const t=topShow(); const lab=S.set.btnLab||'ja';
  const on=t.btns, off=Object.keys(TOPB).filter(k=>!on.includes(k)&&!BAR_KEYS.includes(k));
  const th=!t.cool&&!(typeof fxOn==='function'&&fxOn());
  const row=(k,i)=>{ const D=tbDef(k); if(!D) return ''; const cc=i!=null&&th?tbColor(k):''; return `<div class="tsbrow">${i!=null&&th?`<span class="tbdot ${cc?'':'none'}" style="${cc?`background:color-mix(in srgb,${cc} 30%,#fff);border-color:${cc}`:''}" title="${h(tbRed(k))}の色" aria-hidden="true"></span>`:''}<label class="ck"><input type="checkbox" data-act="tsbtn" data-k="${h(k)}" ${on.includes(k)?'checked':''}> ${D.ic} ${h(D.ja.replace('|',''))}</label>${i!=null?`<span class="tsmv"><button class="mini" data-act="tsbmv" data-k="${k}" data-d="-1" aria-label="前へ" ${i===0?'disabled':''}>▲</button><button class="mini" data-act="tsbmv" data-k="${k}" data-d="1" aria-label="後ろへ" ${i===on.length-1?'disabled':''}>▼</button></span>`:''}</div>`; };
  const sh=(k,n)=>`<label class="ck"><input type="checkbox" data-act="tsshow" data-k="${k}" ${t[k]?'checked':''}> ${n}</label>`;
  const nB=ROOTS.reduce((a,r)=>a+NODES[r].kids.length,0), nY=Object.values(NODES).filter(n=>n.lv==='y').length, nI=Object.values(NODES).reduce((a,n)=>a+((n.items||[]).length),0), nI10=Math.floor(nI/10)*10;
  /* 12/6 本人：最初に「まずここを読んで」。①ボタンの色 → ②カテゴリー・機能、の順。長い説明はボタンを押して開く */
  return `<details class="tsread"><summary>📖 まずここを読んでください</summary><div class="tsreadb">
    <p>このアプリには、「ライフサポート万能アプリ」の名前の通り、さまざまな<b>${nI10}種類以上</b>の機能が詰まっています。その中から、皆さんがご自分で使いたい機能を、自由に選んでいただけるようになっています。</p>
    <p>ホーム（トップ）画面の自由選択ボタンは、カテゴリーとその中の機能が選べて、ボタンの色も自由に変更できます。</p>
    <p><b>まずは ① ボタンの色、② カテゴリー・機能 の順に設定してください。</b></p></div></details>
  <div class="sec"><h3><span class="tsno">1</span> ボタンの色</h3>${th?tbUniHtml():`<p style="margin:0">今のデザイン（${t.cool?'クール系':'写真のデザイン'}）では、ボタンの色はデザインに合わせて自動で決まります。色を選べるのは「BOOTINシアター」のときです（設定・機能 › デザインのモード）。</p>`}</div>
  <div class="sec"><h3><span class="tsno">2</span> ボタンのカテゴリーや機能を選ぶ</h3>
    <p style="margin:0 0 6px">次に、ボタンのカテゴリーや機能を選んでください。くわしい説明は、下のボタンを押すと出ます。</p>
    <details class="tsread sm"><summary>📖 カテゴリーと機能の説明</summary><div class="tsreadb">
    <p>大きなカテゴリーでボタンを設定いただいても、よく使う具体的な機能を設定していただいても構いません。</p>
    <p>大カテゴリーは<b>${ROOTS.length}つ</b>、中カテゴリーは<b>${nB}</b>あります。さらにその下に、たくさんの小カテゴリー（${nY}）や便利機能があり、機能は管理者の開発によって増えたりもします。</p>
    <p>チェックしたボタンがホームに並びます。▲▼で順番を変えます。${t.cool?'今のデザイン（クール系）では<b>6つまで</b>です。':'<b>9つまで</b>並びます（マイボタンも合わせて）。'}</p>
    <p>検索・1日カード・カレンダー・ナビ・メモ・設定は下のバー、お便りとメニューは上のバーにいつもあります。9つのカテゴリーは、右上の「≡ メニュー」から全部使えます。</p></div></details>
    <button class="btn tsallb" data-go="tsall">＋ ボタンを足す・選びなおす<small>全部の機能から。名前で探せます</small></button><p class="small muted" style="margin:6px 0 4px">いまホームに並んでいるボタン（${on.length}／${t.max}）</p>${on.map((k,i)=>row(k,i)).join('')}</div>
  <p class="small muted" style="margin:-4px 2px 8px">下の「マイボタン」で足した機能も、同じボタンの形で表に並びます（字も日本語・English・マークに合わせて変わります）。</p>
  <div class="sec"><h3>ボタンの字</h3><div class="chips">${[['ja','日本語'],['en','English'],['ic','マーク']].map(([k,n])=>`<button class="chip" aria-pressed="${lab===k}" data-act="tslab" data-k="${k}">${n}</button>`).join('')}</div></div>
  <div class="sec"><h3>表に出すもの</h3>${sh('clock','時計・日付')}${sh('wx','天気（気温）')}${sh('mini','小さいカレンダー')}${sh('cam','カメラ（時計の横）')}
    <div class="tsimg"><b>🖼️ 好きな画像</b>${S.set.topImg?`<img src="${S.set.topImg}" alt="">`:''}<button class="mini" data-act="topimg">${S.set.topImg?'変える':'選ぶ'}</button>${S.set.topImg?'<button class="mini" data-act="topimgcol">🎨 色を変える</button><button class="mini" data-act="topimgoff">外す</button>':''}<input type="file" id="topimg-f" accept="image/*" hidden></div></div>
  <div class="sec"><h3>外のアプリ（下に小さく一列）</h3><p class="small muted" style="margin:0 0 6px">押すとそのアプリが開きます（アプリが入っていないときはホームページが開きます）。</p>
    <div class="chips cwrap">${Object.entries(EXTAPPS).map(([k,a])=>`<button class="chip" aria-pressed="${(S.set.extApps||['line']).includes(k)}" data-act="extt" data-k="${k}">${a.ic} ${h(a.n)}</button>`).join('')}${(S.set.extMine||[]).map((m,i)=>`<button class="chip" aria-pressed="true" data-act="extdel" data-i="${i}">🔗 ${h(m.n)} ✕</button>`).join('')}</div>
    <form class="extadd" data-form="extadd"><input name="n" placeholder="名前（例：楽天）" aria-label="足すアプリの名前"><input name="u" placeholder="アドレス（https://…）" aria-label="足すアプリのアドレス" inputmode="url"><button class="btn plain" type="submit">＋ 足す</button></form></div>
  <div class="sec"><h3>表に出すお知らせ</h3><p class="small muted" style="margin:0 0 6px">大事な予定・雨の注意・新着のお便り・防災は、いつも自動で出ます。下の3つは選べます。</p>${sh('gomi','ゴミの日')}${sh('med','お薬（今日の分）')}${sh('laundry','洗濯物の取り込み')}</div>`;
}
Object.assign(ACTS,{
  tsbtn:(el,d)=>{ const t=topShow(); const a=t.btns; const i=a.indexOf(d.k); if(i>=0) a.splice(i,1); else { if(a.length>=t.max){ toast('表には'+t.max+'つまでです。先にどれかを外してください'); render(); return; } a.push(d.k); } S.set[tsKey()]={...(S.set[tsKey()]||{}),btns:a}; save(); render(); },
  tsbmv:(el,d)=>{ const a=topShow().btns; const i=a.indexOf(d.k), j=i+(+d.d); if(i<0||j<0||j>=a.length) return; [a[i],a[j]]=[a[j],a[i]]; S.set[tsKey()]={...(S.set[tsKey()]||{}),btns:a}; save(); render(); },
  tsshow:(el,d)=>{ if(d.k==='laundry'){ S.set.laundry=S.set.laundry===false; save(); render(); return; } const o={...(S.set[tsKey()]||{})}; const t=topShow(); o[d.k]=!t[d.k]; S.set[tsKey()]=o; save(); render(); },
  tslab:(el,d)=>{ S.set.btnLab=d.k; save(); render(); }
});

Object.assign(ACTS,{
  extt:(el,d)=>{ const a=(S.set.extApps||['line']).slice(); const i=a.indexOf(d.k); if(i>=0) a.splice(i,1); else a.push(d.k); S.set.extApps=a; save(); render(); },
  extdel:(el,d)=>{ (S.set.extMine||[]).splice(+d.i,1); save(); render(); }
});
FORMS.extadd=(f,fd)=>{ const n=String(fd.get('n')||'').trim(), u=String(fd.get('u')||'').trim(); if(!n||!/^(https?:|tel:|mailto:|[a-z]+:\/\/)/i.test(u)){ toast('名前と、https:// で始まるアドレスを入れてください'); return; } (S.set.extMine=S.set.extMine||[]).push({n,u}); save(); render(); toast('足しました'); };

/* ===== 12/5 N11→本人「現在地メモリー」：今いる場所を押して残し、あとで歩いて戻る（車を停めた所、初めての店から人を迎えに出るときなど）。
   5か所まで、新しい順。データはスマホの中（S.here）。古い S.park は引き継ぐ ===== */
function hereList(){ if(S.park&&!S.here){ S.here=[{id:uid(),...S.park}]; delete S.park; save(); } return S.here=S.here||[]; }
function parkSheet(){
  const L=hereList();
  const row=p=>{ const d=new Date(p.t); return `<div class="herei"><div class="hh"><b>${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${pad(d.getMinutes())}</b><input class="hmemo" data-id="${p.id}" value="${h(p.memo||'')}" placeholder="メモ（例：駐車場B2 青の3、〇〇カフェ）" aria-label="この場所のメモ"></div>
    <div class="btns"><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking" target="_blank" rel="noopener">🚶 ここに戻る（道案内）</a><a class="btn plain" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" target="_blank" rel="noopener">🗺️ 地図</a><button class="btn plain" data-act="parkdel" data-id="${p.id}">削除</button></div></div>`; };
  const bg=sheet('📍 現在地メモリー',`<p style="margin:0 0 8px">今いる場所を覚えておき、あとで歩いて戻れます。車を停めたとき、初めてのお店から人を迎えに出るときなどに。</p>
    <div class="btns"><button class="btn big" data-act="parkset">📍 今いる場所を覚える</button></div>${L.map(row).join('')}
    <p class="small muted" style="margin:8px 0 0">5か所まで残ります（古いものから消えます）。場所はこのスマホの中だけに残します。地下や建物の中では、ずれることがあります。</p>`);
  bg.querySelectorAll('.hmemo').forEach(m=>m.addEventListener('change',()=>{ const p=hereList().find(x=>x.id===m.dataset.id); if(p){ p.memo=m.value.trim(); save(); toast('メモを残しました'); } }));
}
Object.assign(ACTS,{
  park:()=>parkSheet(),
  parkset:()=>{ if(!navigator.geolocation){ toast('この画面では今いる場所が使えません'); return; } toast('場所を調べています…');
    navigator.geolocation.getCurrentPosition(q=>{ const L=hereList(); L.unshift({id:uid(),lat:+q.coords.latitude.toFixed(6),lon:+q.coords.longitude.toFixed(6),t:Date.now(),memo:''}); S.here=L.slice(0,5); save(); $('.sheet-bg')?.remove(); toast('📍 今いる場所を覚えました'); parkSheet(); },
      ()=>toast('今いる場所を使えませんでした。位置情報をオンにしてください'),{enableHighAccuracy:true,timeout:15000}); },
  parkdel:(el,d)=>askDel('この場所を<br>削除しますか？',()=>{ S.here=hereList().filter(x=>x.id!==d.id); save(); $('.sheet-bg')?.remove(); toast('削除しました'); parkSheet(); })
});

/* ===== 12/5 本人：最初の案内「ホームのボタンを決めましょう」。登録のあと1回だけ。大事なものから順に押す。
   高齢者モードは決まった並びなので出さない。「おすすめのまま始める」も置く ===== */
function vTsFirst(){
  const t=topShow(); const pick=UI.tsPick=UI.tsPick||[]; const first=S.set.mode==='student'?TOPF_STU:TOPF0; const keys=[...first,...Object.keys(TOPB).filter(k=>!first.includes(k))].filter(k=>!BAR_KEYS.includes(k)&&k!=='cam');
  const lab=k=>TOPB[k].ja.replace('|','');
  return `<div class="tsf"><div class="tsfhd"><img src="${BOO_F}" alt=""><div><h1>ホームのボタンを決めましょう</h1><p>BOOTINは、<b>あなたが使いたいものを使う</b>アプリです。ホームに並べるボタンを、あなたが決めてください。</p></div></div>
  <ol class="tsfsteps"><li>下のボタンを、<b>大事なものから順に</b>押してください（もう一度押すと外れます）。</li>
  <li>ホームに並ぶのは<b>${t.cool?'6つ':'9つ'}まで</b>です（BOOTINシアターは9つ、クール系のデザインは6つ）。</li>
  <li>選ばなかった機能も、右上の<b>「≡ メニュー」</b>から全部使えます。あとで設定・機能の「ホーム（トップ）に出すもの」で、いつでも変えられます。</li></ol>
  <div class="tsfgrid">${keys.map(k=>{ const i=pick.indexOf(k); return `<button class="tsfb ${i>=0?'on':''}" data-act="tsfp" data-k="${k}"><span class="em">${TOPB[k].ic}</span><span>${h(lab(k))}</span>${i>=0?`<i>${i+1}</i>`:''}</button>`; }).join('')}</div>
  <p class="tsfcnt">${pick.length}つ選びました（${t.max}つまで）</p>
  <div class="btns"><button class="btn big" data-act="tsfok" ${pick.length?'':'disabled'}>これで決める</button></div>
  <div class="btns"><button class="btn plain" data-act="tsfrec">おまかせ（自動で並べる）</button></div></div>`;
}
Object.assign(ACTS,{
  tsfp:(el,d)=>{ const p=UI.tsPick=UI.tsPick||[]; const i=p.indexOf(d.k); if(i>=0) p.splice(i,1); else { if(p.length>=topShow().max){ toast(topShow().max+'つまでです。先にどれかを外してください'); return; } p.push(d.k); } render(); },
  tsfok:()=>{ const p=UI.tsPick||[]; if(!p.length) return; S.set[tsKey()]={...(S.set[tsKey()]||{}),btns:p.slice()}; S.set.tsFirst=true; UI.tsPick=null; save(); toast('ホームのボタンを決めました'); stack=['home']; go('home',true); },
  tsfrec:()=>{ S.set.tsFirst=true; UI.tsPick=null; save(); toast("おまかせの並びで始めます"); stack=['home']; go('home',true); }
});

/* ===== 12/5 本人OK：表のボタンを全部の機能から選ぶ。上に検索、下は赤枠→青枠→黄枠（色の帯） ===== */
function tsQ(n,q){ return !q||n.toLowerCase().includes(q.toLowerCase()); }
function vTsAll(){
  const t=topShow(); const on=t.btns; const q=UI.tsallQ||''; const op=UI.tsallOpen||(UI.tsallOpen=new Set());
  const opt=(id,lv)=>{ const k='n:'+id; const sel=on.includes(k); const nm=NODES[id].name;
    return `<button class="tsao l${lv} ${sel?'on':''}" data-act="tsbtn" data-k="${h(k)}" data-q="${h(nm+' '+shortName(id))}" ${q&&!tsQ(nm+' '+shortName(id),q)?'hidden':''}><span class="ck2">${sel?'✓':''}</span><span class="em">${emojiOf(id)}</span><span class="t">${h(nm)}${readyOf(id)?'':' <span class="badge wait">準備中</span>'}</span></button>`; };
  const reds=ROOTS.filter(r=>!isOff(r)).map(r=>{
    const kids=NODES[r].kids.filter(b=>!isOff(b)).map(b=>opt(b,1)+NODES[b].kids.filter(y=>!isOff(y)&&NODES[y].name!==NODES[b].name).map(y=>opt(y,2)).join('')).join('');
    const cnt=on.filter(k=>k.startsWith('n:'+r+'/')||k==='n:'+r).length;
    return `<details class="tsar" data-r="${h(r)}" ${q||op.has(r)?'open':''}><summary><span class="em">${RED_EMOJI[r]||'📁'}</span><b>${h(r)}</b>${cnt?`<i class="tsac">${cnt}</i>`:''}</summary>${opt(r,0)}${kids}</details>`; }).join('');
  const fav=Object.keys(TOPB).filter(k=>!BAR_KEYS.includes(k)).map(k=>{ const D=TOPB[k]; const sel=on.includes(k); const nm=D.ja.replace('|','');
    return `<button class="tsao l0 fav ${sel?'on':''}" data-act="tsbtn" data-k="${h(k)}" data-q="${h(nm)}" ${q&&!tsQ(nm,q)?'hidden':''}><span class="ck2">${sel?'✓':''}</span><span class="em">${D.ic}</span><span class="t">${h(nm)}</span></button>`; }).join('');
  const favD=`<details class="tsar favg" data-r="★" ${q||op.has('★o')?'open':''}><summary><span class="em">⭐</span><b>よく使うもの</b></summary>${fav}</details>`;
  return sub('ボタンを選ぶ',`<p class="tsacount">選んだ数 <b>${on.length}</b> ／ ${t.max}つまで${t.cool?'（クール系）':''}</p>
  ${searchBox('tsall-q','機能の名前で探す（例：タイマー）',q,false,'data-tsq="1"').replace('class="search"','class="search tsallq"')}
  <p class="small muted" style="margin:4px 2px 8px">カテゴリー（赤）を押すと中の機能（青・黄）が出ます。押すと表に入り、もう一度押すと外れます。</p>
  <div class="tsall">${favD}${reds}</div><p class="small muted tsnone" ${q&&!ROOTS.some(r=>[r,...allKids(r)].some(id=>tsQ(NODES[id].name+' '+shortName(id),q)))?'':'hidden'}>見つかりませんでした。ちがう言葉で探してください。</p>
  <div class="btns"><button class="btn" data-go="topset">✓ 決めた（並べかえはこちら）</button></div>`,{crumb:'設定・機能 › ホーム（トップ）に出すもの'});
}
function allKids(id){ const n=NODES[id]; return n?n.kids.flatMap(k=>[k,...allKids(k)]):[]; }
document.addEventListener('input',e=>{ const el=e.target; if(!el.matches||!el.matches('.tsallq')) return; const q=UI.tsallQ=el.value.trim(); let any=false;
  document.querySelectorAll('.tsall .tsar').forEach(d=>{ let hit=false; d.querySelectorAll('.tsao').forEach(b=>{ const m=tsQ(b.dataset.q,q); b.hidden=!m; if(m) hit=true; }); d.hidden=!!q&&!hit; const so=UI.tsallOpen||new Set(); d.open=!!q?hit:(d.dataset.r==='★'?so.has('★o'):so.has(d.dataset.r)); if(hit) any=true; });
  const no=document.querySelector('.tsnone'); if(no) no.hidden=!q||any; });
document.addEventListener('toggle',e=>{ const d=e.target; if(!d.matches||!d.matches('.tsar')||UI.tsallQ) return; const s=UI.tsallOpen||(UI.tsallOpen=new Set()); if(d.dataset.r==='★'){ d.open?s.add('★o'):s.delete('★o'); return; } d.open?s.add(d.dataset.r):s.delete(d.dataset.r); },true);

/* ===== 12/5 本人OK：「もしものとき」の画面（シルバーの🚨ボタン・私と家族のもしものとき） ===== */
function vMoshi(){
  const B=(em,t,s,attr,cls='')=>`<button class="bigbtn ${cls}" ${attr}><span class="em">${em}</span><span>${t}<small>${s}</small></span></button>`;
  const A=(em,t,s,u,cls='')=>`<a class="bigbtn ${cls}" href="${u}" ${/^https?:/.test(u)?'target="_blank" rel="noopener"':''}><span class="em">${em}</span><span>${t}<small>${s}</small></span></a>`;
  const W=(em,t,s)=>`<div class="bigbtn soon" aria-disabled="true"><span class="em">${em}</span><span>${t} <span class="badge wait">準備中</span><small>${s}</small></span></div>`;
  return sub('もしものとき',`<div class="list moshi">
    ${B('🆘','おたすけ','119・110、家族へ電話、自宅へ道案内','data-act="otasuke"','red')}
    ${B('🪪','「私のこと」カード','まわりの人に見せる（日本語・中国語・英語）','data-go="me"')}
    ${B('⛑️','防災情報','今の警報・地震・台風','data-go="bosai"')}
    ${A('🏫','近くの避難所','地図で今いる場所のまわりを探す','https://www.google.com/maps/search/'+encodeURIComponent('避難所'))}
    ${A('☎️','災害用伝言ダイヤル 171','家族の無事を声で残す・聞く','tel:171')}
    ${A('🌐','災害用伝言板（web171）','文字で無事を残す・見る','https://www.web171.jp/')}
    ${W('📓','もしもノート','家族に伝えたいこと、保険やサービスの一覧')}
    ${W('💌','想いの宝箱','家族へ遺すメッセージ')}
    ${W('📇','葬儀連絡','知らせてほしい人の一覧')}
    ${W('🎒','防災グッズ','中身と使用期限のチェック')}
  </div>`,{crumb:'私と家族 › もしものとき'});
}

/* 12/6 本人：ボタンの色はカテゴリーごとに自動（views.js RED_COL）。ボタンごとに選ぶ仕組みは外した */
Object.assign(ACTS,{ tbuni:(el,d)=>{ S.set.tbUni=d.c||''; save(); render(); }, tbunick:(el)=>{ S.set.tbUni=el.checked?(S.set.tbUniLast||TBUNI[0][0]):''; if(S.set.tbUni) S.set.tbUniLast=S.set.tbUni; save(); render(); } });
