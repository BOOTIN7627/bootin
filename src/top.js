
/* ===== ホーム画面まわり（11/28）：クロにゃんに聞く・ナビ・時計の光・お薬1行 ===== */
function speechOK(){ return !!(window.SpeechRecognition||window.webkitSpeechRecognition); }
/* マイクで話した言葉を入れる（Chromeの音声入力。使えないときはキーボードのマイクを案内） */
function listen(cb){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){ toast('このスマホでは声で入れられません。文字で書いてください'); return; }
  try{ const r=new R(); r.lang='ja-JP'; r.interimResults=false; r.maxAlternatives=1;
    const ov=document.createElement('div'); ov.className='micov'; ov.setAttribute('role','status');
    ov.innerHTML='<div class="micb"><span class="micdot">🎤</span><b>聞いています</b><span>どうぞ、話してください</span><button class="btn plain" type="button">やめる</button></div>';
    const off=()=>ov.remove(); ov.querySelector('button').onclick=()=>{ try{r.abort();}catch(e){} off(); };
    r.onresult=e=>{ const t=(e.results[0]&&e.results[0][0].transcript||'').trim(); off(); if(t) cb(t); };
    r.onerror=e=>{ off(); toast(e.error==='not-allowed'?'マイクを使う許可が必要です':'うまく聞き取れませんでした。もう一度押してください'); };
    r.onend=off; document.body.appendChild(ov);
    r.start(); }catch(e){ toast('マイクが使えませんでした'); }
}
/* --- クロにゃんに聞く：アプリの使い方と、アプリの中を探す。外の調べものはリンクで --- */
function vKuro(q){
  q=(q||'').trim(); let res='';
  if(q){
    const ws=q.replace(/[？?。、！!]/g,' ').split(/\s+/).filter(Boolean);
    const hit=x=>ws.some(w=>x.includes(w));
    const gd=[]; GUIDE.forEach(([em,t,items])=>items.forEach(([a,b])=>{ if(hit(t+a+b)) gd.push([em,t,a,b]); }));
    const nodes=Object.values(NODES).filter(n=>!isOff(n.id)&&hasImpl(n.id)&&hit(n.name+' '+(n.items||[]).map(x=>x[0]).join(' '))).slice(0,8);
    res=(gd.length?`<div class="sec"><h3>使い方（${gd.length}）</h3>${gd.slice(0,8).map(([em,t,a,b])=>`<details class="gitem"><summary>${em} ${h(t)}：${h(a)}</summary><p>${h(b)}</p></details>`).join('')}</div>`:'')
      +(nodes.length?`<div class="sec"><h3>アプリの中の機能</h3><div class="list">${nodes.map(n=>`<button class="row" data-act="open" data-id="${h(n.id)}"><span class="em">${emojiOf(n.id)}</span><span class="t"><b>${h(n.name)}</b><span>${crumbOf(n.id)}</span></span><span class="go">›</span></button>`).join('')}</div></div>`:'')
      +`<div class="sec"><h3>外で調べる</h3><div class="list">
        <a class="row" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(q)}"><span class="em">🌐</span><span class="t"><b>Googleで調べる</b><span>${h(q)}</span></span><span class="go">›</span></a>
        <a class="row" target="_blank" rel="noopener" href="https://ja.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}"><span class="em">📚</span><span class="t"><b>ウィキペディアで調べる</b><span>${h(q)}</span></span><span class="go">›</span></a>
        <button class="row" data-go="search/${h(q)}"><span class="em">🔍</span><span class="t"><b>アプリ内検索で探す</b><span>人・場所・予定・メモの中から</span></span><span class="go">›</span></button></div></div>`;
  }
  const cool=!!S.set.style;
  return sub(cool?'AIに聞く':'クロにゃんに聞く',`${cool?`<p class="kuro-cool">${q?`「${h(q)}」について、わかることを並べました。`:'何でも聞いてください。アプリの使い方も、調べものの手がかりもご案内します。'}</p>`:`<div class="kuro-hero"><img src="${charaImg('kuro')}" alt="クロにゃん"><div class="b">${q?`「${h(q)}」だにゃ。わかることを並べたにゃ。`:'何でも聞いてにゃ。アプリの使い方も、調べものの手がかりも教えるにゃ。'}</div></div>`}
   <button class="btn kmic1" data-act="kmic">🎤 話して聞く（押して話す）</button>
   <form data-form="kuro" class="kuro-f"><input class="search" id="kq" data-nomic name="q" type="search" value="${h(q)}" placeholder="例：薬の飲み忘れ、ゴミの日、静岡の天気"><button class="btn">聞く</button></form>
   ${res}${typeof aiAskBox==='function'?aiAskBox(q):''}<p class="small muted">${cool?'いまは、アプリの説明書と中身から答えます。会話して答える機能は、もう少し先にできる予定です。':'いまのクロにゃんは、アプリの説明書と中身から答えます。会話して答えるクロにゃんは、もう少し先にできる予定です。'}</p>`,{crumb:'設定・機能 › その他の機能'});
}
/* --- ナビ：話して行き先→地図アプリで道案内、今いる場所を送る、近くのトイレ・喫煙所 --- */
const NAVIMODE={car:['🚗','車','driving'],walk:['🚶','歩き','walking'],train:['🚃','電車','transit']};
function naviGo(dest){ if(!dest) return; const m=NAVIMODE[S.set.naviMode||'car'][2];
  location.href=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=${m}&dir_action=navigate`; }
/* 12/12 本人「自宅とか、登録した場所へ道案内してくれる機能を。帰り道でさんざん迷った」
   → 🏠家に帰る（ワンタップでGoogleマップの道案内が始まる）＋ 登録した場所（施設帳・現在地メモリー）へ道案内。費用ゼロ。
   自宅は おたすけの自宅（S.set.home.addr）→ なければ登録のときの住所（S.set.me.addr） */
const homeAddr=()=>(S.set.home&&S.set.home.addr)||(S.set.me&&S.set.me.addr)||'';
function homeSetSheet(){
  const a=homeAddr();
  const bg=sheet('🏠 自宅の場所',`<form data-form="homeaddr"><div class="f"><label for="ha-addr">自宅の住所</label><input id="ha-addr" name="addr" value="${h(a)}" placeholder="例：静岡県静岡市葵区○○町1-2-3"></div>
    <div class="btns"><button class="btn" type="submit">登録する</button></div></form>
    <div class="btns" style="margin-top:6px"><button class="btn plain" data-act="homehere">📍 今いる場所を自宅にする</button></div>
    <p class="small muted" style="margin:6px 0 0">家にいるときに「今いる場所を自宅にする」を押すと、住所を書かなくても登録できます。おたすけの「自宅へ道案内」と同じ自宅です。</p>`);
  return bg;
}
/* 12/12 本人「登録地への案内と項目を立てて、10くらいまで登録できるように。高齢者モードにも」
   S.dests=[{id,name,addr}]（addr は住所か「緯度,経度」）。10か所まで */
const DEST_MAX=10;
function destSave(id,name,addr){ const L=S.dests=S.dests||[]; if(id){ const d=L.find(x=>x.id===id); if(d){ d.name=name; d.addr=addr; } } else { if(L.length>=DEST_MAX){ toast(DEST_MAX+'か所までです'); return; } L.push({id:uid(),name,addr}); } save(); $('.sheet-bg')?.remove(); toast('📍 登録しました'); render(); }
function vDests(){
  const L=S.dests||[];
  return sub('登録地への案内',`<p class="small muted" style="margin:0 0 8px">よく行く場所を${DEST_MAX}か所まで登録できます。名前を押すと、すぐ道案内が始まります。</p>
   <div class="list">${L.map(d=>`<div class="drow"><button class="row" data-act="navito" data-d="${h(d.addr)}"><span class="em">📍</span><span class="t"><b>${h(d.name)}</b><span>${h(d.addr.match(/^-?[\d.]+,-?[\d.]+$/)?'登録した時にいた場所':d.addr)}</span></span><span class="go">🧭</span></button>
     <div class="drb"><button class="mini" data-act="destedit" data-id="${d.id}">✏️ 直す</button><button class="mini del" data-act="destdel" data-id="${d.id}">削除</button></div></div>`).join('')||'<p class="muted">まだありません。下の「＋ 場所を登録する」から入れてください。</p>'}</div>
   ${L.length<DEST_MAX?`<div class="btns"><button class="btn big" data-act="destedit">＋ 場所を登録する</button></div>`:`<p class="small muted">${DEST_MAX}か所まで登録しました。使わない場所を削除すると、新しく入れられます。</p>`}
   <div class="chips cwrap" style="margin-top:8px">${Object.entries(NAVIMODE).map(([k,[em,n]])=>`<button class="chip" aria-pressed="${(S.set.naviMode||'car')===k}" data-act="navimode" data-c="${k}">${em} ${n}</button>`).join('')}</div>`,{crumb:'店・利用施設 › ナビ'});
}
function destSheet(id){
  const d=(S.dests||[]).find(x=>x.id===id)||{name:'',addr:''};
  sheet(id?'✏️ 登録地を直す':'📍 場所を登録する',`<form data-form="dest"><input type="hidden" name="id" value="${h(id||'')}">
    <div class="f"><label for="ds-n">名前</label><input id="ds-n" name="name" value="${h(d.name)}" placeholder="例：実家、病院、駅の駐車場"></div>
    <div class="f"><label for="ds-a">住所</label><input id="ds-a" name="addr" value="${h(d.addr)}" placeholder="例：静岡市葵区○○町1-2"></div>
    <div class="btns"><button class="btn" type="submit">登録する</button></div></form>
    <div class="btns" style="margin-top:6px"><button class="btn plain" data-act="desthere">📍 住所のかわりに、今いる場所にする</button></div>
    <p class="small muted" style="margin:6px 0 0">その場所にいるときは、名前だけ書いて「今いる場所にする」を押すと、住所がなくても登録できます。</p>`);
}
function vNavi(){
  const md=S.set.naviMode||'car', ha=homeAddr();
  const pls=(S.places||[]).filter(p=>p.addr);
  const hs=(typeof hereList==='function'?hereList():[]);
  const when=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${pad(d.getMinutes())}`; };
  return sub('ナビ',`<div class="sec navi-big">
    <button class="btn big gohomeb" data-act="gohome" style="width:100%"><span class="em">🏠</span> 家に帰る<small>${ha?h(ha.length>26?ha.slice(0,26)+'…':ha):'自宅の場所を入れてください'}</small></button>
    ${ha?`<p class="small muted" style="margin:4px 0 8px">押すとGoogleマップの道案内がすぐ始まります。<button class="linkb" data-act="homeset">自宅を直す</button></p>`:''}
    <button class="btn big plain destsb" data-go="dests" style="width:100%;margin-top:8px">📍 登録地への案内<small>${(S.dests||[]).length?`${(S.dests||[]).length}か所 登録ずみ`:`よく行く場所を${DEST_MAX}か所まで`}</small></button>
    ${nearSec()}
    <div class="chips cwrap">${Object.entries(NAVIMODE).map(([k,[em,n]])=>`<button class="chip" aria-pressed="${md===k}" data-act="navimode" data-c="${k}">${em} ${n}</button>`).join('')}</div>
    <h3 style="margin:10px 0 6px">行き先を入れる</h3>
    <form data-form="navi" class="navi-f"><input class="search" name="dest" type="search" placeholder="行き先（例：静岡駅、○○病院）" aria-label="行き先" data-nomic>
    <button class="btn big navigo" type="submit" style="width:100%;margin-top:6px">🧭 この行き先へ案内する</button>
    ${speechOK()?'<div class="navi2"><button class="btn big plain" type="button" data-act="navimic">🎤 話して案内</button></div>':''}</form>
    <p class="small muted" style="margin:4px 0 0">行き先を書いたら、すぐ下の「🧭 この行き先へ案内する」を押します（キーボードの「検索」や「→」でも始まります）。${speechOK()?'書かずに「🎤 話して案内」を押して、行き先を言うこともできます。':''}</p>
    <h3 style="margin:10px 0 4px">登録した場所へ</h3>
    ${pls.length||hs.length?`<div class="list">${pls.slice(0,UI.naviAll?999:8).map(p=>`<button class="row" data-act="navito" data-d="${h(p.addr)}"><span class="em">🏢</span><span class="t"><b>${h(p.name)}</b><span>${h(p.addr)}</span></span><span class="go">🧭</span></button>`).join('')}${hs.map(p=>`<button class="row" data-act="navito" data-d="${p.lat},${p.lon}"><span class="em">📍</span><span class="t"><b>${h(p.memo||'覚えた場所')}</b><span>現在地メモリー ${when(p.t)}</span></span><span class="go">🧭</span></button>`).join('')}</div>${pls.length>8&&!UI.naviAll?`<button class="btn plain" data-act="naviall" style="width:100%;margin-top:6px">もっと見る（ほか${pls.length-8}か所）</button>`:''}`:''}
    <p class="small muted" style="margin:4px 0 0">施設帳に住所を入れた場所と、📍現在地メモリーで覚えた場所が並びます。押すと道案内が始まります。</p>
    <div class="btns"><button class="btn plain" data-go="places">🏢 施設帳に場所を入れる</button></div></div>
   <div class="sec"><h3>🌍 地図をくわしく見る</h3>
    <input class="search" id="mxq" type="search" placeholder="場所（空のときは今いる場所）" aria-label="場所">
    <div class="mxrow">${Object.entries(MAPX).map(([k,[em,n]])=>`<button class="btn plain" data-act="mapx" data-k="${k}">${em} ${n}</button>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">Google Earth＝立体の地球で、建物や地形まで見られます。航空写真＝上から写した写真の地図。ゼンリンの地図＝Yahoo!マップで開きます（地図はゼンリンのくわしい住宅地図のデータ）。</p></div>
   <div class="sec"><h3>📍 現在地メモリー</h3><p class="small" style="margin:0 0 8px">今いる場所を覚えて、あとで戻れます。今いる場所を地図で見たり、LINEやメールで送ったりもここでできます。</p>
    <button class="btn big" data-act="park" style="width:100%">📍 現在地メモリーを開く</button></div></div>`,{crumb:'店・利用施設 › 近くを探す'});
}
function hereGet(cb){
  if(!navigator.geolocation){ toast('このスマホでは場所がわかりません'); return; }
  toast('📍 今いる場所を調べています…');
  navigator.geolocation.getCurrentPosition(p=>cb(p.coords.latitude.toFixed(6),p.coords.longitude.toFixed(6)),()=>toast('場所を使う許可が必要です'),{enableHighAccuracy:true,timeout:15000});
}
/* --- お薬（ふだんのモード）：1行で「今日の分は飲みました」 --- */
/* 12/4 本人：お薬とゴミ出しは「絵のボタン＋完了」だけのシンプルな形。横に並べ、空いたところには好きな画像を入れられる */
function medCell(){
  const t=today(); if(isOff('健康')||isOff('健康/健康管理')) return ''; if(S.set.mode!=='elder'&&S.set.mode!=='biz'&&!topShow().med) return '';
  const ds=dosesOn(t); if(!ds.length) return '';
  const now=new Date(), hm=pad(now.getHours())+':'+pad(now.getMinutes());
  const due=ds.filter(d=>!taken(t,d.key)&&d.time<=addMin(hm,60));
  const next=ds.find(d=>!taken(t,d.key));
  const keys=due.map(d=>d.key).join(',');
  if(!notiOn('med','home')) return '';
  return `<div class="chore ${!next?'ok':''} ${due.length?'due':''}" data-noti="med"><button class="cic" data-go="meds" aria-label="お薬">💊</button>${!next?'<span class="cok">✓ OK！</span>':due.length?`<button class="cdone" data-act="medtakeg" data-k="${h(keys)}" data-s="${t}">完了</button>`:`<span class="cnx">${ds.some(d=>taken(t,d.key))?'✓ OK！<small>':'<small>'}次は ${next.time}</small></span>`}</div>`;
}
function gomiCell(){
  if(S.set.mode!=='elder'&&S.set.mode!=='biz'&&!topShow().gomi) return '';
  const t=today(); const td=gomiOn(t); const hr=new Date().getHours();
  const tm=hr>=15?gomiOn(addDays(t,1)):[];
  const done=((S.gomiDone||{})[t]);
  if(!notiOn('gomi','home')) return '';
  if(td.length&&!done) return `<div class="chore due" data-noti="gomi"><button class="cic" data-go="gomi" aria-label="ゴミ出し（${td.map(g=>h(g.name)).join('・')}）">🗑️</button><span class="cty">${td.map(g=>g.em||'').join('')}</span><button class="cdone" data-act="gomidone">完了</button></div>`;
  if(td.length&&done) return `<div class="chore ok" data-noti="gomi"><button class="cic" data-go="gomi" aria-label="ゴミ出し">🗑️</button><span class="cok">✓ OK！</span>${tm.length?`<span class="cnx"><small>明日 ${tm.map(g=>g.em||'').join('')}</small></span>`:''}</div>`;
  if(tm.length) return `<div class="chore" data-noti="gomi"><button class="cic" data-go="gomi" aria-label="ゴミ出し（明日：${tm.map(g=>h(g.name)).join('・')}）">🗑️</button><span class="cnx"><small>明日</small> ${tm.map(g=>g.em||'').join('')}</span></div>`;
  return '';
}
/* 12/4 本人：薬とゴミは「今日の予定」の中、予定を入れるボタンと同じ1行に */
function choreCells(){ return [S.set.mode==='elder'?'':medCell(),gomiCell()].filter(Boolean).join(''); }
function medLow(){ return S.set.mode!=='elder'&&!isOff('健康')&&notiOn('medlow','home')&&(S.meds||[]).some(lowStock)?`<p class="small" data-noti="medlow" data-ngo="meds" style="margin:6px 0 0;color:var(--warn);font-weight:700">⚠ 残りが少ないお薬があります</p>`:''; }
/* カレンダーの右の空き：好きな画像（12/4 本人：ぶーちんよりは一番下の右へ） */
function styleBtn(sm){ return `<button class="stylebar${sm?' sm':''}" data-act="stylepick" aria-label="デザインモードを変える（今：${h(styleName())}）"><span class="sbl1">🎨 デザインモード</span>${sm?'':`<span class="sbl2">${h(styleName())} ›</span>`}</button>`; }
function topImgBox(noSt){ const img=S.set.topImg;
  return `${noSt?'':styleBtn()}${img?`<button class="topimgb" data-act="topimg" aria-label="写真（押すと 取り替える・色・外す）"><img src="${img}" alt=""><span class="phedit">✏️ 写真</span></button>`:`<button class="topimgb smp" data-act="topimg" aria-label="見本の写真（押すと自分の写真を入れられます）"><img src="${TOPIMG_SAMPLE}" alt=""><span class="smpb">見本・枠を押して自分の写真に</span></button>`}<input type="file" id="topimg-f" accept="image/*" hidden>`; }
function medLine(){ return ''; }
Object.assign(ACTS,{
  gomidone:()=>{ const t=today(); S.gomiDone=S.gomiDone||{}; S.gomiDone={[t]:!S.gomiDone[t]}; save(); render(); toast('🗑️ OK！ゴミ出し完了'); },
  /* 12/6 本人：写真が入っている枠を押したら「取り替える・色を変える・外す」を選べる（どのスタイルも同じ） */
  topimg:()=>{ if(!S.set.topImg) return ACTS.topimgnew(); sheet('🖼️ ホームの写真',`<img src="${S.set.topImg}" alt="" style="max-height:140px;max-width:100%;border-radius:12px;display:block;margin:0 auto 10px">
    <div class="btns" style="flex-direction:column"><button class="btn" data-act="topimgnew">📷 ほかの写真に取り替える</button><button class="btn plain" data-act="topimgcol">🎨 色を変える</button><button class="btn plain" style="color:var(--warn)" data-act="topimgoff">写真を外す（空の枠にもどす）</button></div>`); },
  topimgnew:()=>{ $('.sheet-bg')?.remove(); const f=$('#topimg-f'); if(!f) return; f.onchange=async()=>{ const x=f.files[0]; if(!x) return; try{ S.set.topImgOrig=await readPhoto(x,480); await topImgTone(S.set.topImgTone||'mono'); topImgPick(); }catch(e){ toast('画像を読めませんでした'); } }; f.click(); },
  topimgoff:()=>{ delete S.set.topImg; delete S.set.topImgOrig; delete S.set.topImgTone; $('.sheet-bg')?.remove(); save(); render(); toast('写真を外しました'); },
  topimgcol:()=>{ $('.sheet-bg')?.remove(); if(!S.set.topImgOrig&&S.set.topImg) S.set.topImgOrig=S.set.topImg; topImgPick(); },
  topimgtone:async(el,d)=>{ await topImgTone(d.c); $('.sheet-bg')?.remove(); render(); toast('写真の色を変えました'); },
  cglow:()=>{ const o=['off','night','on']; const n=o[(o.indexOf(S.set.clockGlow||'off')+1)%3]; S.set.clockGlow=n; save(); render(); toast({off:'時計：光らない',night:'時計：夜（6時〜朝6時）だけ光る',on:'時計：いつも光る'}[n]); },
  kmic:()=>listen(t=>go('kuro/'+t,true)),
  navimic:()=>listen(t=>{ toast('🧭 「'+t+'」へ案内します'); setTimeout(()=>naviGo(t),600); }),
  navimode:(el,d)=>{ S.set.naviMode=d.c; save(); render(); },
  navito:(el,d)=>naviGo(d.d),
  gohome:()=>{ const a=homeAddr(); if(a) naviGo(a); else homeSetSheet(); },
  homeset:()=>homeSetSheet(),
  mapx:(el,d)=>{ const u=MAPX[d.k][2]; const q=($('#mxq')?.value||'').trim(); const go=x=>window.open(u(x),'_blank','noopener'); if(q) go(q); else hereGet((a,b)=>go(a+','+b)); },
  mapxs:()=>{ sheet('🌍 地図をくわしく見る',`<input class="search" id="mxq" type="search" placeholder="場所（空のときは今いる場所）" aria-label="場所">
    <div class="mxrow">${Object.entries(MAPX).map(([k,[em,n]])=>`<button class="btn plain" data-act="mapx" data-k="${k}">${em} ${n}</button>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">Google Earth＝立体の地球。航空写真＝上から写した写真の地図。ゼンリンの地図＝Yahoo!マップで開きます（地図はゼンリンのデータ）。</p>`); },
  destedit:(el,d)=>destSheet(d.id),
  destdel:(el,d)=>askDel('この登録地を<br>削除しますか？',()=>{ S.dests=(S.dests||[]).filter(x=>x.id!==d.id); save(); toast('削除しました'); render(); }),
  desthere:()=>{ const n=($('#ds-n')?.value||'').trim(); if(!n){ toast('先に名前を入れてください'); return; } const id=$('form[data-form=dest] [name=id]')?.value||'';
    hereGet((a,b)=>{ destSave(id,n,a+','+b); }); },
  naviall:()=>{ UI.naviAll=1; render(); },
  homehere:()=>hereGet((a,b)=>{ S.set.home=Object.assign({},S.set.home||{},{addr:a+','+b}); save(); $('.sheet-bg')?.remove(); toast('🏠 今いる場所を自宅にしました'); render(); }),
  hereshare:()=>hereGet((a,b)=>{ const url=`https://www.google.com/maps/search/?api=1&query=${a},${b}`; const text='今ここにいます（地図を開くと場所がわかります）';
    if(navigator.share) navigator.share({title:'今いる場所',text,url}).catch(()=>{});
    else { try{ navigator.clipboard.writeText(text+'\n'+url); toast('地図のリンクを写しました。LINEなどに貼ってください'); }catch(e){ location.href=url; } } }),
  heremap:()=>hereGet((a,b)=>{ location.href=`https://www.google.com/maps/search/?api=1&query=${a},${b}`; }),
  medall:()=>{ const t=today(); const ds=dosesOn(t); S.medlog=S.medlog||{}; const day=S.medlog[t]=S.medlog[t]||{};
    const all=ds.every(d=>day[d.key]);
    if(all){ ds.forEach(d=>{ delete day[d.key]; medStep(d.med,-1); }); toast('取り消しました'); }
    else { const n=new Date(); const hm=pad(n.getHours())+':'+pad(n.getMinutes()); ds.forEach(d=>{ if(!day[d.key]){ day[d.key]=hm; medStep(d.med,1); } }); toast('✓ OK！ 今日の分に飲んだ印を付けました'); }
    save(); render(); }
});
FORMS.kuro=(f,fd)=>{ go('kuro/'+String(fd.get('q')||'').trim(),true); };
FORMS.navi=(f,fd)=>{ const d=String(fd.get('dest')||'').trim(); if(!d){ toast('行き先を書いてください'); return; } naviGo(d); };
/* ストップウォッチとタイマーを、なめらかに動かす（画面の書きかえに合わせて） */
(function smooth(){ const sw=document.getElementById('swT'); if(sw&&T.swRun) sw.textContent=fmtSW(swNow());
  const tm=document.getElementById('tmT'); if(tm&&T.timerRun) tm.textContent=fmtMS(T.timerEnd-Date.now());
  requestAnimationFrame(smooth); })();
/* ジュニアの9マス */
function stuCells9(){
  const t=today();
  return [['📰','ニュース','node/NEWS・知識/NEWS'],['✅','やること','todo'],['🏫','時間割・テスト','school'],['🧠','脳トレ','brain'],['📖','辞書','dict'],['📞','家族に連絡','famcall'],['🌤️','天気','weather'],['📝','メモ','memo'],['🎈','おたのしみ','node/おたのしみ']]
    .map(([e,n,r])=>`<button class="cell" data-go="${r}"><span class="em">${e}</span><span class="nm">${n}</span></button>`).join('');
}
/* よく電話する人／よく電話する店・施設／アプリ外ゲーム：4つずつワンタッチ */
function quickRows(){
  const md=S.set.mode; if(md!=='elder'&&md!=='student') return '';
  const four=(arr,cls,empty,go)=>{ const out=arr.slice(0,4).map(x=>x); while(out.length<4) out.push(null);
    return `<div class="qrow ${cls}">${out.map(x=>x||`<button class="qr empty" data-go="${go}"><span class="em">＋</span><span>${empty}</span></button>`).join('')}</div>`; };
  const ppl=S.people.filter(p=>p.fav&&(p.phones||[]).some(x=>x.num)).map(p=>`<a class="qr" href="${telHref(p.phones.find(x=>x.num).num)}">${face(p,30)}<span>${h(p.name)}</span></a>`);
  let html=four(ppl,'tel','電話する人','people');
  if(md==='elder'){ const pls=(S.places||[]).filter(p=>p.often&&p.tel).map(p=>`<a class="qr" href="${telHref(p.tel)}"><span class="em">${BIG_EMOJI[(p.big||[])[0]]||'🏢'}</span><span>${h(p.name)}</span></a>`);
    html+=four(pls,'shop','お店・施設','places'); }
  else { const gs=(S.set.games||[]).map(g=>`<a class="qr" target="_blank" rel="noopener" href="${h(g.url)}"><span class="em">🎮</span><span>${h(g.name)}</span></a>`);
    html+=four(gs,'game','ゲーム','games'); }
  return html+`<p class="small muted qnote">${md==='elder'?'人物帳で「よく電話する人」、施設帳で「よく行く」に印を付けて電話番号を入れると、ここに並びます。':'人物帳で「よく電話する人」に印を付けると上の段に、下の段には好きなゲームのリンクを入れられます。'}</p>`;
}
function vGames(){
  const gs=S.set.games||[];
  return sub('アプリ外ゲーム',`${sayBoo('よく遊ぶゲームのページを8つまで登録できるよ。押すとそのゲームが開くよ。ゲームのページを開いて、上のアドレスを写して貼り付けてね。')}
   <div class="list">${gs.map((g,i)=>`<div class="row"><span class="em">🎮</span><a class="t" target="_blank" rel="noopener" href="${h(g.url)}"><b>${h(g.name)}</b><span>${h(g.url)}</span></a><button class="mini edit" data-act="gameedit" data-i="${i}">✏️ 直す</button><button class="mini del" data-act="gamedel" data-i="${i}">削除</button></div>`).join('')||'<p class="muted">まだありません。</p>'}</div>
   <p class="small muted">BOOTINの中で遊べるゲームは「簡単ゲーム」にあります。${S.set.mode==='student'?'先頭の4つはホームにも並びます。':''}</p>
   ${gs.length<8?`<form data-form="game" class="sec"><div class="f"><label>名前</label><input name="name" placeholder="例：パズル" required></div><div class="f"><label>アドレス（https://〜）</label><input name="url" type="url" placeholder="https://" required></div><button class="btn">登録する</button></form>`:''}`,{crumb:'おたのしみ › ゲーム'});
}
FORMS.game=(f,fd)=>{ const url=String(fd.get('url')||'').trim(); if(!/^https?:\/\//.test(url)){ toast('https:// で始まるアドレスを入れてください'); return; }
  S.set.games=S.set.games||[]; S.set.games.push({name:String(fd.get('name')).trim(),url}); save(); toast('入れました'); render(); };
Object.assign(ACTS,{ gamedel:(el,d)=>{ const g=S.set.games[+d.i]; if(!g) return; askDel('「'+h(g.name)+'」を<br>一覧から削除しますか？',()=>{ S.set.games.splice(+d.i,1); save(); toast('🗑 削除しました'); render(); }); } });
/* カレンダー：1週間を大きな字で（その週の予定を全部、文字で並べる） */
function calWeek(ym){
  const t=today(); let st=UI.calWk||'';
  if(!st||st.slice(0,7)!==ym&&ymd(new Date(parseD(st).getTime()+6*864e5)).slice(0,7)!==ym){ st=ym===t.slice(0,7)?t:ym+'-01'; }
  const sd=parseD(st); const days=[...Array(7)].map((_,i)=>{const d=new Date(sd); d.setDate(sd.getDate()+i); return ymd(d);});
  const pw=ymd(new Date(sd.getTime()-7*864e5)), nw=ymd(new Date(sd.getTime()+7*864e5));
  const rows=days.map(s=>{ const its=itemsOn(s,UI.calCat); const d=parseD(s); const hj=holJP(s);
    return `<button class="wkrow ${s===t?'today':''}" data-go="day/${s}"><span class="wkd ${dayClass(s)}"><b>${d.getMonth()+1}/${d.getDate()}</b>${WD[d.getDay()]}</span><span class="wki">${hj?`<i class="hol">${h(hj)}</i>`:''}${its.length?its.map(it=>`<span class="wke"><i style="background:${it.color}"></i>${it.k==='bd'?'🎂'+h(it.p.name)+'の誕生日':it.k==='an'?(it.a.em||'💐')+h(it.a.name):(it.e.time?`<em>${it.e.time.replace(/^0/,'')}</em>`:'')+h(it.e.title)}</span>`).join(''):'<span class="muted">予定なし</span>'}</span></button>`; }).join('');
  return `<div class="wknav"><button class="btn plain" data-act="calwk" data-c="${pw}">◀ 前の週</button><button class="btn plain" data-act="calwk" data-c="${nw}">次の週 ▶</button></div><div class="wk ${S.set.calBig?'calbig':''}">${rows}</div>`;
}
Object.assign(ACTS,{
  calview:(el,d)=>{ UI.calView=d.c; UI.calWk=''; if(d.c!=='w'){ S.set.calMode=d.c; save(); } render(); },
  calbig:(el,d)=>{ S.set.calBig=d.c; save(); render(); },
  calwk:(el,d)=>{ UI.calWk=d.c; const ym=d.c.slice(0,7); go('cal/'+ym,true); }
});
/* いまどの段にいるか：1段目（赤）→2段目（青）→3段目（黄） */
const LVNAME={r:['1段目','大カテゴリー'],b:['2段目','中カテゴリー'],y:['3段目','機能']};
function lvBand(n){ const path=[]; let x=n; while(x){ path.unshift(x); x=NODES[x.parent]; }
  return `<div class="lvband"><span class="small muted">いまいる場所：</span>${path.map(p=>p===n?`<span class="lvchip lv-${p.lv}" aria-current="page"><i>${LVNAME[p.lv][0]}</i>${h(p.name)}</span>`:`<button class="lvchip lv-${p.lv}" data-act="open" data-id="${h(p.id)}" aria-label="${h(p.name)}にもどる"><i>${LVNAME[p.lv][0]}</i>${h(p.name)}</button>`).join('<span class="lvsep">›</span>')}</div>`; }
/* メニューの全体図：赤→青→黄の一覧 */
function vMenuMap(){
  const reds=TREE.map(r=>NODES[r.name]).filter(n=>n&&!isOff(n.id));
  return sub('メニューの全体図',`<p class="small" style="margin:0 0 8px">色で段がわかります。<span class="lvchip lv-r"><i>1段目</i>赤</span> <span class="lvchip lv-b"><i>2段目</i>青</span> <span class="lvchip lv-y"><i>3段目</i>黄</span>　押すとその画面が開きます。</p>
  ${reds.map(r=>`<details class="mm" ${UI.mmOpen===r.id?'open':''}><summary class="mmr"><span class="em">${emojiOf(r.id)}</span>${h(r.name)}<span class="small">（${r.kids.filter(k=>!isOff(k)).length}）</span></summary>
    ${r.kids.filter(k=>!isOff(k)).map(b=>{ const bn=NODES[b]; return `<div class="mmb"><button class="mmbh" data-act="open" data-id="${h(b)}">${emojiOf(b)} ${h(bn.name)}</button><div class="mmys">${bn.kids.filter(k=>!isOff(k)).map(y=>`<button class="mmy ${hasImpl(y)?'ok':''}" data-act="open" data-id="${h(y)}">${h(NODES[y].name)}</button>`).join('')}</div></div>`; }).join('')}</details>`).join('')}
  <p class="small muted">黄色の濃いボタンは使える機能、うすいボタンは準備中です。</p>`,{crumb:'設定・機能'});
}
/* ===== 郵便番号（無料のHeartRails Geo APIをJSONPで使う。登録や費用はなし） ===== */
function geoapi(params){ return new Promise((ok,ng)=>{ const cb='geo'+Date.now().toString(36)+Math.floor(Math.random()*1e4); const sc=document.createElement('script');
  const t=setTimeout(()=>{ cleanup(); ng(new Error('timeout')); },10000);
  function cleanup(){ clearTimeout(t); delete window[cb]; sc.remove(); }
  window[cb]=d=>{ cleanup(); ok(d&&d.response||{}); };
  sc.src='https://geoapi.heartrails.com/api/json?'+new URLSearchParams({...params,jsonp:cb}).toString(); sc.onerror=()=>{ cleanup(); ng(new Error('net')); }; document.head.appendChild(sc); }); }
const zfmt=z=>{ z=String(z||'').replace(/[^0-9]/g,''); return z.length===7?z.slice(0,3)+'-'+z.slice(3):z; };
async function zipToAddr(z){ z=String(z||'').replace(/[^0-9]/g,''); if(z.length!==7) return []; const r=await geoapi({method:'searchByPostal',postal:z}); return (r.location||[]).map(x=>x.prefecture+x.city+x.town); }
async function addrToZip(a){ a=String(a||'').replace(/\s/g,''); const p=prefOf(a); if(!p) return [];
  let rest=a.slice(a.startsWith(p)?p.length:p.replace(/[都府県]$/,'').length); const m=rest.match(/^(.+?市.+?区|.+?郡.+?[町村]|.+?市|.+?区|.+?[町村])/); if(!m) return [];
  const city=m[1]; const town=rest.slice(city.length).replace(/[0-9０-９\-－ー丁目番地号].*$/,'');
  const r=await geoapi({method:'getTowns',prefecture:p,city}); const ts=(r.location||[]);
  let hit=town?ts.filter(x=>town.startsWith(x.town.replace(/（.*$/,''))||x.town.startsWith(town)):[];
  hit.sort((x,y)=>y.town.length-x.town.length);
  return hit.slice(0,8).map(x=>({zip:zfmt(x.postal),addr:x.prefecture+x.city+x.town})); }
/* 住所を入れたら郵便番号を自動で（郵便番号が空のときだけ）。郵便番号を7けた入れたら住所を自動で（住所が空のときだけ） */
function zipAfter(){
  for(const [zid,aid] of [['p-zip','p-addr'],['pf-zip','pf-addr']]){ const z=$('#'+zid), a=$('#'+aid); if(!z||!a||z.dataset.zw) continue; z.dataset.zw='1';
    a.addEventListener('change',async()=>{ if(z.value.trim()) return; try{ const r=await addrToZip(a.value); if(r.length){ z.value=r[0].zip; toast('〒'+r[0].zip+' を入れました'); } }catch(e){} });
    z.addEventListener('input',async()=>{ const v=z.value.replace(/[^0-9]/g,''); if(v.length!==7||a.value.trim()) return; try{ const r=await zipToAddr(v); if(r.length){ a.value=r[0]; z.value=zfmt(v); toast('住所を入れました。番地を足してください'); } }catch(e){} });
  }
}
function vZip(){
  return sub('郵便番号を調べる',`<div class="sec"><h3>〒から住所</h3><form data-form="zip1" class="kuro-f"><input class="search" name="z" inputmode="numeric" placeholder="例：420-0853" aria-label="郵便番号"><button class="btn">調べる</button></form><div id="zip1r"></div></div>
   <div class="sec"><h3>住所から〒</h3><form data-form="zip2" class="kuro-f"><input class="search" name="a" placeholder="例：静岡県静岡市葵区追手町" aria-label="住所"><button class="btn">調べる</button></form><div id="zip2r"></div>
   <p class="small muted" style="margin:6px 0 0">都道府県から町の名前まで入れると見つかります。人物帳やプロフィールで住所を入れると、郵便番号は自動で入ります。</p></div>
   <p class="small muted">無料の郵便番号の案内サービスを使っています。</p>`,{crumb:'便利道具'});
}
FORMS.zip1=async(f,fd)=>{ const o=$('#zip1r'); o.innerHTML='<p class="muted">調べています…</p>'; try{ const r=await zipToAddr(fd.get('z')); o.innerHTML=r.length?r.map(x=>`<div class="row"><span class="t"><b>${h(x)}</b></span></div>`).join(''):'<p class="muted">見つかりませんでした。7けたで入れてください。</p>'; }catch(e){ o.innerHTML='<p class="muted">つながりませんでした。電波のよいところでもう一度。</p>'; } };
FORMS.zip2=async(f,fd)=>{ const o=$('#zip2r'); o.innerHTML='<p class="muted">調べています…</p>'; try{ const r=await addrToZip(fd.get('a')); o.innerHTML=r.length?r.map(x=>`<div class="row"><span class="t"><b>〒${h(x.zip)}</b><span>${h(x.addr)}</span></span></div>`).join(''):'<p class="muted">見つかりませんでした。都道府県から町の名前まで入れてください。</p>'; }catch(e){ o.innerHTML='<p class="muted">つながりませんでした。電波のよいところでもう一度。</p>'; } };

/* 人物帳：あいうえお順・ひらがなでもカタカナでも候補が出る */
const toHira=s=>String(s||'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const GOJU=[['あ','あいうえおぁぃぅぇぉ'],['か','かきくけこがぎぐげご'],['さ','さしすせそざじずぜぞ'],['た','たちつてとだぢづでどっ'],['な','なにぬねの'],['は','はひふへほばびぶべぼぱぴぷぺぽ'],['ま','まみむめも'],['や','やゆよゃゅょ'],['ら','らりるれろ'],['わ','わをん']];
Object.assign(ACTS,{ prow:(el,d)=>{ UI.pRow=UI.pRow===d.c?'':d.c; const l=$('#plist'); if(l){ l.innerHTML=peopleList(); $$('.gojuon button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===UI.pRow)); } else render(); } });

/* 生年月日など：年・月・日を別々に選ぶ（スマホのカレンダーで何年もさかのぼらなくてよい） */
function ymdSel(name,val,o={}){
  const [vy,vm,vd]=(val||'').split('-'); const y0=o.y0||1920, y1=o.y1||+today().slice(0,4);
  const ys=[]; for(let y=y1;y>=y0;y--) ys.push(y);
  const opt=(arr,v,lab)=>`<option value="">${lab}</option>`+arr.map(x=>`<option value="${pad(x)}" ${v&&+v===+x?'selected':''}>${x}</option>`).join('');
  return `<span class="ymd"><select class="ymd-y" aria-label="年" ${o.req?'required':''}>${(()=>{ const ph=`<option value="" ${vy?'':'selected'}>年</option>`; const os=ys.map(y=>`${o.mid&&!vy&&y===o.mid?ph:''}<option value="${y}" ${+vy===y?'selected':''}>${y}年（${wareki(y+'-07-01').replace(/年.*/,'年')}）</option>`).join(''); return (o.mid&&!vy&&ys.includes(o.mid))?os:ph+os; })()}</select><select class="ymd-m" aria-label="月" ${o.req?'required':''}>${opt([...Array(12)].map((_,i)=>i+1),vm,'月')}</select><select class="ymd-d" aria-label="日" ${o.req?'required':''}>${opt([...Array(31)].map((_,i)=>i+1),vd,'日')}</select><input type="hidden" name="${name}" value="${h(val||'')}"></span>`;
}
/* 「生まれた年はわからない」に印がある時は、月と日だけで登録できる（年は仮に2000年で持つ） */
const ymdNoYear=w=>!!w.closest('form')?.querySelector('input[name=noyear]:checked');
function ymdSync(w){ const y=w.querySelector('.ymd-y').value||(ymdNoYear(w)?'2000':''), m=w.querySelector('.ymd-m').value, d=w.querySelector('.ymd-d').value;
  w.querySelector('input[type=hidden]').value=y&&m&&d?`${y}-${m}-${d}`:''; }
document.addEventListener('change',e=>{ const t=e.target; if(!t.closest) return; const w=t.closest('.ymd');
  if(w) ymdSync(w); else if(t.name==='noyear') t.closest('form').querySelectorAll('.ymd').forEach(ymdSync); });

/* 年・月・日を一部だけ選んだまま登録すると日付が消えるので、知らせて止める */
function ymdHalf(form){ for(const w of form.querySelectorAll('.ymd')){ const keys=ymdNoYear(w)?['m','d']:['y','m','d']; const n=keys.filter(k=>w.querySelector('.ymd-'+k).value).length; if(n&&n<keys.length){ toast('日付は、年・月・日の3つとも選んでください'); return true; } } return false; }

/* マイボタン：好きな機能（青・黄の枠も）を、ホームに9つまで足せる（S.set.grid の10番目から） */
/* 「よく使う機能をホームに足す」：並べかえボタンの横に置く（マイボタンがまだ無いときだけ） */
function myAddBtn(){ const g=S.set.grid||[]; const my=[]; for(let i=9;i<18;i++) if(g[i]&&NODES[g[i]]&&!isOff(g[i])) my.push(i);
  const free=[...Array(9)].map((_,k)=>k+9).find(i=>!g[i]); return !my.length&&free!=null?`<button class="ib ghost" data-act="topset">＋ よく使う機能をホームに足す</button>`:''; }
function myBtns(){
  const g=S.set.grid||[]; const my=[]; for(let i=9;i<18;i++) if(g[i]&&NODES[g[i]]&&!isOff(g[i])) my.push(i);
  const free=[...Array(9)].map((_,k)=>k+9).find(i=>!g[i]);
  if(!my.length&&!UI.editGrid) return '';
  return `<div class="mybtns"><span class="mylab">マイボタン</span>${my.map(i=>`<span class="mybw"><button class="myb" data-act="open" data-id="${h(g[i])}">${emojiOf(g[i])} ${h(shortName(g[i]))}</button>${UI.editGrid?`<button class="myx" data-act="gset" data-i="${i}" data-id="" aria-label="外す">✕</button>`:''}</span>`).join('')}${free!=null?`<button class="myb add" data-go="tspick/${free}">＋</button>`:''}</div>`;
}

/* 予定のお知らせ：決めた分だけ前に、ピピッと1回（アプリを開いている間。通知を許可していれば通知も） */
const EVFIRED=new Set();
function evAlarmCheck(now){
  const t=today(); const hm=pad(now.getHours())+':'+pad(now.getMinutes());
  for(const e of S.events){ if(e.alarm===''||e.alarm==null||!e.time||!occurs(e,t)) continue;
    if(addMin(e.time,-(+e.alarm))!==hm) continue; const key=e.id+t; if(EVFIRED.has(key)) continue; EVFIRED.add(key);
    pipi(); toast(`🔔 ${+e.alarm?e.alarm+'分後':'今から'}：${e.title}`);
    try{ if('Notification' in window&&Notification.permission==='granted') new Notification('BOOTIN 予定のお知らせ',{body:`${e.time} ${e.title}`,icon:'icon4-192.png'}); }catch(x){} }
}
function pipi(){ try{ const A=window.AudioContext||window.webkitAudioContext; const a=new A(); [0,.16].forEach(s=>{ const o=a.createOscillator(),g=a.createGain(); o.frequency.value=1320; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.25,a.currentTime+s); o.start(a.currentTime+s); o.stop(a.currentTime+s+.1); }); }catch(e){} try{navigator.vibrate&&navigator.vibrate(150);}catch(e){} }

/* 文字を書く欄には、どこでも同じ🎤ボタンを付ける（12/1 本人「アプリ内のマイクにそろえる」）。
   声の入力が使えない機種では付けない。付けたくない欄は data-nomic */
function addMics(root){ if(!speechOK()) return;
  root.querySelectorAll('textarea,input:not([type]),input[type=text],input[type=search]').forEach(el=>{
    if(el.dataset.mic||el.hasAttribute('data-nomic')||/numeric|decimal|tel/.test(el.inputMode||'')||el.readOnly||el.disabled||el.closest('.micwrap,.kuro-f')) return;
    el.dataset.mic='1';
    const w=document.createElement('span'); w.className='micwrap'+(el.tagName==='TEXTAREA'?' ta':'');
    el.parentNode.insertBefore(w,el); w.appendChild(el);
    const b=document.createElement('button'); b.type='button'; b.className='micbtn'; b.textContent='🎤'; b.setAttribute('aria-label','声で入れる');
    b.addEventListener('click',()=>listen(t=>{ const sep=el.tagName==='TEXTAREA'?'\n':' '; el.value+=(el.value?sep:'')+t; el.dispatchEvent(new Event('input',{bubbles:true})); el.focus(); }));
    w.appendChild(b); }); }
new MutationObserver(()=>addMics(document.body)).observe(document.body,{childList:true,subtree:true});
setTimeout(()=>addMics(document.body),0);

/* 12/6 本人：ホームの好きな写真は、入れるときに色を選ぶ（モノクロ・セピア・青・ピンク・緑。はじめはモノクロ）。元の写真も残すので、あとで何度でも変えられる */
const TOPIMG_TONES=[['none','元の色'],['mono','モノクロ'],['sepia','セピア'],['blue','青'],['pink','ピンク'],['green','緑']];
/* 12/6 本人：写真はスタイルごとに別々（COOL GALに入れた写真がセピアにも出ないように）。色の加工もスタイルごと */
function setStyle(k){ const s=S.set, old=s.style||'theater', nw=k||'theater'; if(old===nw){ s.style=k; return; }
  const M=s.topImgs=s.topImgs||{}; if(s.topImg) M[old]={img:s.topImg,orig:s.topImgOrig||'',tone:s.topImgTone||''}; else delete M[old];
  const n=M[nw]; delete s.topImg; delete s.topImgOrig; delete s.topImgTone;
  if(n){ s.topImg=n.img; if(n.orig) s.topImgOrig=n.orig; if(n.tone) s.topImgTone=n.tone; }
  s.style=k; }
function topImgDraw(src,tone){ return new Promise((ok,ng)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0);
  if(tone!=='none'){ const d=x.getImageData(0,0,c.width,c.height), p=d.data; const T={mono:[1,1,1],sepia:[1.07,.9,.7],blue:[.78,.92,1.12],pink:[1.12,.84,.92],green:[.82,1.05,.84]}[tone]||[1,1,1];
    for(let i=0;i<p.length;i+=4){ const y=.299*p[i]+.587*p[i+1]+.114*p[i+2]; const v=tone==='mono'?y:y*.9+20; p[i]=Math.min(255,v*T[0]); p[i+1]=Math.min(255,v*T[1]); p[i+2]=Math.min(255,v*T[2]); } x.putImageData(d,0,0); }
  ok(c.toDataURL('image/jpeg',.85)); }; im.onerror=ng; im.src=src; }); }
async function topImgTone(t){ const o=S.set.topImgOrig||S.set.topImg; if(!o) return; S.set.topImgTone=t; S.set.topImg=await topImgDraw(o,t); save(); }
async function topImgPick(){ const o=S.set.topImgOrig; if(!o){ render(); return; } const cur=S.set.topImgTone||'mono';
  const pv=await Promise.all(TOPIMG_TONES.map(([k])=>topImgDraw(o,k)));
  sheet('🖼️ 写真の色を選ぶ',`<p class="small muted" style="margin:0 0 8px">ホームの雰囲気に合わせて、写真の色を選べます。あとで「色を変える」から何度でも選び直せます。</p><div class="tipal">${TOPIMG_TONES.map(([k,n],i)=>`<button class="tipc ${k===cur?'on':''}" data-act="topimgtone" data-c="${k}"><img src="${pv[i]}" alt="">${n}</button>`).join('')}</div>`); render(); }

/* ===== 12/18 本人：ホームに出た知らせを押したら、すぐ「出す・出さない」を選べる画面 =====
   知らせの中の「完了」「する」などのボタンは今まで通り。それ以外の所を押すとこの画面（いちばん上に元の「開く」） */
window.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-noti]'); if(!el) return;
  const b=ev.target.closest('button,a'); if(b&&b!==el&&(b.dataset.act||b.tagName==='A')) return;
  ev.preventDefault(); ev.stopPropagation();
  const go=(b&&b!==el&&b.dataset.go)||el.dataset.go||el.dataset.ngo||el.querySelector('[data-go]')?.dataset.go||'';
  notiSheet(el.dataset.noti,go);
},true);
function notiName(k){ const n=NOTI.find(x=>x[0]===k); return n?n[1]:k; }
function notiSheet(k,go){ UI.notiK=k; UI.notiGo=go;
  const n=NOTI.find(x=>x[0]===k)||[k,k,0]; const hm=notiOn(k,'home'), cl=notiOn(k,'cal');
  sheet(`${n[1]}の知らせ`,`${go?`<div class="btns"><button class="btn big" data-act="notigo" style="width:100%">› 中身を開く</button></div>`:''}
  <div class="notisw">
   <button class="nsw ${hm?'on':''}" data-act="notiset" data-k="${k}" data-w="home"><span>ホームに出す</span><b>${hm?'オン':'オフ'}</b></button>
   ${n[2]?`<button class="nsw ${cl?'on':''}" data-act="notiset" data-k="${k}" data-w="cal"><span>カレンダーに出す</span><b>${cl?'オン':'オフ'}</b></button>`:''}
   <button class="btn plain" data-act="notiday" data-k="${k}" style="width:100%">1日のカードだけに出す</button>
  </div>
  <p class="small muted" style="margin:8px 0 6px">元に戻すときは「⚙️ 設定・機能」→「🏠 ホームのボタン」→「🔔 知らせの出し方」。</p>
  <div class="btns"><button class="btn plain" data-act="notiall" style="width:100%">🔔 知らせの出し方（全部の設定のし直し）</button></div>`); }
function vNotiSet(){
  return sub('知らせの出し方',`<p class="small muted" style="margin:0 0 8px">ホームやカレンダーに自動で出る知らせを、種類ごとに選べます。両方オフにすると「1日のカード」の中だけに出ます。</p>
  <div class="notilist">${NOTI.map(([k,nm,c])=>{ const hm=notiOn(k,'home'), cl=notiOn(k,'cal');
    return `<div class="notirow"><b>${nm}</b><div class="notisw"><button class="nsw ${hm?'on':''}" data-act="notiset" data-k="${k}" data-w="home"><span>ホーム</span><b>${hm?'オン':'オフ'}</b></button>${c?`<button class="nsw ${cl?'on':''}" data-act="notiset" data-k="${k}" data-w="cal"><span>カレンダー</span><b>${cl?'オン':'オフ'}</b></button>`:''}</div></div>`; }).join('')}</div>
  <div class="btns"><button class="btn plain" data-act="notireset">すべて元に戻す（全部オン）</button></div>`,{crumb:'設定・機能 › ホームのボタン'}); }
Object.assign(ACTS,{
  notigo:()=>{ $('.sheet-bg')?.remove(); if(UI.notiGo) go(UI.notiGo); },
  notiset:(el,d)=>{ S.set.noti=S.set.noti||{}; const o=S.set.noti[d.k]=S.set.noti[d.k]||{}; const now=notiOn(d.k,d.w); o[d.w]=!now; save();
    toast(`${now?'🔕':'🔔'} ${notiName(d.k)}を${d.w==='home'?'ホーム':'カレンダー'}に${now?'出さないようにしました':'出すようにしました'}`);
    if($('.sheet-bg')){ $('.sheet-bg').remove(); notiSheet(d.k,UI.notiGo); } render(); },
  notiday:(el,d)=>{ S.set.noti=S.set.noti||{}; S.set.noti[d.k]={home:false,cal:false}; save(); $('.sheet-bg')?.remove(); render(); toast(`🔕 ${notiName(d.k)}は1日のカードだけに出します`); },
  notiall:()=>{ $('.sheet-bg')?.remove(); go('notiset'); },
  notireset:()=>{ S.set.noti={}; save(); render(); toast('🔔 すべての知らせを元に戻しました'); }
});

/* 12/14 本人：ガソリンスタンド・トイレ・喫煙所がすぐ探せないと意味がない → ナビの上の方と、ホームにいつも見える1列 */
const NEAR_S={'漫画喫茶':'漫喫','フリーWi-Fi':'Wi-Fi','ドラッグストア':'ドラッグ','100円ショップ':'100均','ガソリン':'ガソリン'};
/* 12/22 本人：重要度の順に（出先で急ぐもの→お金・薬→その他） */
const NEAR=[['🚻','トイレ','トイレ'],['🏪','コンビニ','コンビニ'],['⛽','ガソリン','ガソリンスタンド'],['🅿️','駐車場','駐車場'],['🏥','病院','今やっている病院 診療所'],['🏧','ATM','ATM'],['💊','ドラッグストア','ドラッグストア'],['⚕️','調剤薬局','調剤薬局'],['🚬','喫煙所','喫煙所 喫煙スペース'],['🛍️','100円ショップ','100円ショップ'],['🔌','充電','充電できる場所 充電スポット'],['🏨','ホテル','ホテル'],['📚','漫画喫茶','漫画喫茶 ネットカフェ'],['📶','フリーWi-Fi','フリーWi-Fi']];
const nearUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('近くの'+q);
function nearSec(){ return `<div class="nearsec"><h3 style="margin:10px 0 6px">🔎 近くを探す</h3><div class="qgrid">${NEAR.map(([em,n,q])=>`<a class="qgb" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('近くの'+q)}"><span class="em">${em}</span>${NEAR_S[n]||n}</a>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">地図のアプリで、今いる場所の近くを探します。駅の中や駅前の公共の喫煙所は、Googleマップに載っていないことが多く、出ない場合があります。</p><button class="btn plain w" data-go="floor">🏬 ショッピング施設のフロア図</button></div>`; }
/* 12/22 本人：ホームに10個を並べっぱなしにしない。「近くを探す」ボタン1つ→押すと横に流れる施設のボタンが開く。「探す」の中は開いた形で */
function nearRow(lbl){ return `<div class="nearstrip" aria-label="近くを探す">${lbl?'<span class="nsl">🔎近く</span>':''}${NEAR.map(([em,n,q])=>`<a class="nsb" target="_blank" rel="noopener" href="${nearUrl(q)}"><span>${em}</span><small>${NEAR_S[n]||n}</small></a>`).join('')}</div>`; }
function nearStrip(){ if(S.set.nearOff&&S.set.mode!=='normal') return ''; const o=!!UI.nearOpen&&!S.set.nearOff, md=S.set.mode;
  /* 12/23 本人：シルバーは「近くを探す」をカメラの下半分へ（ここには開いた列だけ）。ノーマルは半分の幅にして、右半分に「ビジネスモード」への切り替え */
  if(md==='elder') return '';
  const nb=S.set.nearOff?'':`<button class="nearbtn" data-act="nearopen" aria-expanded="${o}"><span class="em">🔎</span><b>近くを探す</b>${md==='normal'?'':'<small>トイレ・コンビニ・ガソリンなど</small>'}<span class="go">${o?'▲':'▼'}</span></button>`;
  if(md==='normal') return `<div class="nearpair">${nb}<button class="bizgo" data-act="bizon"><span class="em">💼</span><b>ビジネス<wbr>モード</b></button></div>${o?nearRow(false):''}`;
  return nb+(o?nearRow(false):''); }
/* シルバー：カメラの下半分の「近くを探す」 */
function nearCamBtn(){ if(S.set.nearOff) return ''; const o=!!UI.nearOpen; return `<button class="nearcam" data-act="nearopen" aria-expanded="${o}"><span class="em">🔎</span><b>近くを<br>探す</b></button>`; }
