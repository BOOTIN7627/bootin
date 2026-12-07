/* 12/4 本人と決めた「お店をネットでさがす」（自分の帳面＝施設帳とは別の柱）
   探し方は3つ：①自由検索 ②カテゴリーから（→場所）③目的から。さがす前に「細かい条件」を足せる。場所が空なら現在地のまわり。
   よく探すカテゴリー・目的は自然に上へ。見つけた店はGoogleマップの「共有」→BOOTINで施設帳へ（share_target）。 */
const FD_PURP0=[['🍱','ランチ','ランチ'],['🍺','飲みに行く','居酒屋'],['☕','ひと休み','カフェ'],['🤒','急に具合が悪い','今やっている病院 診療所'],['🦷','歯が痛い','歯医者'],['💊','薬がほしい','ドラッグストア 薬局'],['💇','髪を切る','美容室 理容室'],['🚗','車の故障','自動車修理'],['⛽','ガソリン','ガソリンスタンド'],['🅿️','車を止めたい','駐車場'],['🏧','お金をおろす','ATM'],['🎁','手みやげ','和菓子 洋菓子'],['♨️','温泉・お風呂','日帰り温泉 銭湯'],['🐶','ペットのこと','動物病院 ペットショップ']];
const FD_COND=['今営業中'];
UI.fdMode=UI.fdMode||'free'; UI.fdW=UI.fdW||''; UI.fdA=UI.fdA||''; UI.fdC=(UI.fdC||[]).filter(c=>c==='今営業中');
function fdPurps(){ const u=S.set.fdUse||{}; const L=FD_PURP0.concat((S.set.fdPurp||[]).map(x=>['⭐',x,x])); return L.slice().sort((a,b)=>(u['p:'+b[1]]||0)-(u['p:'+a[1]]||0)); }
function fdQuery(){ return [UI.fdW,...UI.fdC].filter(Boolean).join(' ').trim(); }
function fdSearchUrl(site){ const w=fdQuery(), a=UI.fdA.trim(), e=encodeURIComponent;
  if(site==='tabelog') return `https://tabelog.com/rst/rstsearch/?sk=${e(UI.fdW)}&sa=${e(a)}`;
  if(site==='hp') return `https://www.google.com/search?q=${e('site:hotpepper.jp '+[UI.fdW,a].filter(Boolean).join(' '))}`;
  return `https://www.google.com/maps/search/?api=1&query=${e(a?w+' '+a:w)}`; } /* 場所が空のとき、Googleマップは現在地のまわりを出す */
function fdGoBox(){ const ok=!!UI.fdW.trim();
  return `<div class="fdwhere"><label class="lb" for="fda">場所</label><input id="fda" type="search" value="${h(UI.fdA)}" placeholder="空なら現在地（例：静岡駅の近く）"></div>
  <div class="fdcond"><button class="chip" aria-pressed="${UI.fdC.includes('今営業中')}" data-act="fdcond" data-c="今営業中">🕒 今営業中だけ</button><span class="small muted">個室・禁煙・駐車場などは「食べログで見る」の絞り込みで選べます</span></div>
  <button class="btn big fdgo" data-act="fdgo" ${ok?'':'disabled'}>🔍 さがす${ok?`「${h(UI.fdW)}」`:''}</button>
  <div class="fdsub">${ok?`<button class="mini" data-act="fdgo" data-s="tabelog">食べログで見る</button><button class="mini" data-act="fdgo" data-s="hp">ホットペッパーで見る</button>`:'<span class="small muted">さがすものを決めると押せます</span>'}</div>`; }
/* 12/6 本人S1：タブ3つをやめ1画面に（上に自由検索、下に目的のボタン、カテゴリーはボタン1つで開く）
   S2：細かい条件はGoogleに確実に効く「今営業中」だけ。個室・禁煙などは食べログの絞り込みで。
   S3：「急に具合が悪い」はナビの「近くを探す」へつなぐ */
function vFind(){
  const P=fdPurps().filter(x=>x[1]!=='急に具合が悪い');
  const hist=(S.set.fdHist||[]).slice(0,4);
  return sub('お店をネットでさがす',`<div class="plsearch">${searchBox('fdw','店の名前・種類など（例：ラーメン）',UI.fdW,false)}
  ${hist.length&&!UI.fdW?`<div class="fdhist"><span class="small muted">前の検索：</span>${hist.map(x=>`<button class="chip" data-act="fdagain" data-w="${h(x.w)}" data-a="${h(x.a||'')}">${h(x.w)}${x.a?'・'+h(x.a):''}</button>`).join('')}</div>`:''}
  <div id="fdbox">${fdGoBox()}</div>
  <h3 class="fdh">目的から選ぶ</h3>
  <div class="fdpurps"><button class="fdp fdsick" data-go="navi"><span>🤒</span>急に具合が悪い</button>${P.map(([e,t,q])=>`<button class="fdp" aria-pressed="${UI.fdW===q}" data-act="fdpick" data-c="${h(q)}" data-p="${h(t)}"><span>${e}</span>${h(t)}</button>`).join('')}<button class="fdp" data-act="fdpadd"><span>＋</span>目的を足す</button></div>
  <button class="btn plain fdcatb" data-act="fdcat" aria-expanded="${!!UI.fdCat}">🗂️ カテゴリーから選ぶ ${UI.fdCat?'▲':'▼'}</button>
  ${UI.fdCat?plKeyChips('fdpick',UI.fdW):''}</div>
  ${more('<p>ネットのお店をさがします。自分で登録したお店は「施設帳」で探してください（ここには混ぜません）。</p><p>上の欄に書くか、「目的から選ぶ」「カテゴリーから選ぶ」を押すと、さがすものが決まります。場所が空なら今いる場所のまわりをさがします。</p><p>「急に具合が悪い」は、ナビの「近くを探す」が開きます（近くの病院・薬局をすぐ地図に出します）。</p><p><b>見つけた店を施設帳に入れる</b>：Googleマップでお店を開き「共有」→「BOOTIN」を選ぶと、名前・住所・地図が入った登録画面が開きます（ホーム画面に入れたBOOTINで使えます）。iPhoneなどで出ないときは、「共有」→「コピー」してから施設帳の「＋ 場所を登録」の「貼りつけ」に入れてください。</p>','使い方・施設帳に入れるには')}
  <div class="btns"><button class="btn plain" data-go="places">施設帳（自分の帳面）を開く</button></div>`,{crumb:'店・利用施設'});
}
function fdUse(k){ const u=S.set.fdUse=S.set.fdUse||{}; u[k]=(u[k]||0)+1; }
Object.assign(ACTS,{
  fdcat:()=>{ UI.fdCat=!UI.fdCat; render(); },
  fdpick:(el,d)=>{ UI.fdW=UI.fdW===d.c?'':d.c; if(UI.fdW){ if(d.p) fdUse('p:'+d.p); else { const u=S.set.plKUse=S.set.plKUse||{}; u[d.c]=(u[d.c]||0)+1; } save(); } render(); },
  fdcond:(el,d)=>{ UI.fdC=UI.fdC.includes(d.c)?UI.fdC.filter(x=>x!==d.c):UI.fdC.concat(d.c); $('#fdbox').innerHTML=fdGoBox(); },
  fdgo:(el,d)=>{ if(!UI.fdW.trim()) return; const H=(S.set.fdHist||[]).filter(x=>!(x.w===UI.fdW&&(x.a||'')===UI.fdA)); H.unshift({w:UI.fdW,a:UI.fdA}); S.set.fdHist=H.slice(0,8); save(); window.open(fdSearchUrl(d.s),'_blank','noopener'); },
  fdagain:(el,d)=>{ UI.fdW=d.w; UI.fdA=d.a; render(); },
  fdpadd:()=>{ recEdit({title:'目的を足す',val:{t:''},fields:[{k:'t',label:'目的やさがすもの（例：キャンプ用品、ハンコ屋）',req:1}],save:v=>{ S.set.fdPurp=(S.set.fdPurp||[]).concat(v.t); }}); }
});
document.addEventListener('input',ev=>{ const t=ev.target;
  if(t.id==='fdw'){ UI.fdW=t.value; const b=$('#fdbox'); if(b){ const a=document.activeElement; b.innerHTML=fdGoBox(); a&&a.focus&&a.focus(); } }
  if(t.id==='fda'){ UI.fdA=t.value; }
});
document.addEventListener('keydown',ev=>{ if(ev.key==='Enter'&&(ev.target.id==='fdw'||ev.target.id==='fda')){ ev.preventDefault(); ACTS.fdgo(ev.target,{}); } });
/* Googleマップなどから「共有」→BOOTIN：施設帳の登録画面に名前・住所・地図のリンクを入れて開く */
function shareParse(txt){ const s=String(txt||''); const urls=s.match(/https?:\/\/\S+/g)||[]; const url=urls.find(u=>/tabelog|maps|goo\.gl|hotpepper|retty/.test(u))||urls[0]||'';
  let lines=s.split(/\n+/).map(x=>urls.reduce((a,u)=>a.replace(u,''),x).trim()).filter(Boolean);
  const addr=lines.find(l=>/[都道府県].*[市区町村郡]|〒\s*\d|^\d{3}-\d{4}/.test(l))||'';
  /* 12/6 本人：食べログの共有は「店名 (駅/ジャンル) - 食べログ」「店名 - 駅/ジャンル [食べログ]」の形。店名だけにする */
  const tl=/tabelog/.test(url)||/食べログ/.test(s);
  let name=(lines.find(l=>l!==addr&&!/^(食べログ|Google ?マップ)/.test(l))||'');
  const genre=((name.match(/[（(]([^）)]*)[）)]/)||name.match(/ - ([^\[\]-]+?)\s*\[食べログ\]/)||[])[1]||'').trim();
  name=name.replace(/\s*\[食べログ\]\s*$/,'').replace(/\s*[-|｜]\s*(食べログ|Retty|ホットペッパー.*|Google ?マップ)\s*$/,'').replace(/\s*[（(][^）)]*[）)]\s*$/,'');
  if(tl) name=name.replace(/\s+-\s+[^-]*$/,'');
  return {name:name.trim(),addr:addr.replace(/^〒?\s*\d{3}-\d{4}\s*/,''),hp:url,food:tl||/hotpepper|retty/.test(url),memo:genre}; }
function shareIn(){ try{ const q=new URLSearchParams(location.search); if(!q.has('share')&&!q.has('text')&&!q.has('url')&&!q.has('title')) return false; const p=shareParse([q.get('title')||'',q.get('text')||'',q.get('url')||''].join('\n'));
  /* 12/7 本人：共有で選んだら、そのまま施設帳に入れて「入れました」と見せる（ボタンを探さなくてよい）。同じ名前があればそれを開く */
  if(!p.name&&!p.hp){ UI.plPrefill=p; history.replaceState(null,'',location.pathname+'#pledit/new'); return true; }
  const nm=plNorm(p.name); let x=nm&&S.places.find(o=>plNorm(o.name)===nm);
  if(x){ UI.shareMsg={id:x.id,dup:1}; }
  else { x={id:uid(),log:[],name:p.name||'（名前なし）',big:[p.food?'食事':'その他'],genre:[],addr:p.addr||'',pref:prefOf(p.addr||''),city:cityOf(p.addr||''),tel:'',hp:p.hp||'',hours:'',score:0,often:false,want:true,silver:false};
    if(p.memo) x.log.push({d:ymd(new Date())+'T00:00',text:p.memo});
    S.places.push(x); save(); if(x.addr) geocode(x.addr).then(g=>{ if(g){ x.lat=g.lat; x.lon=g.lon; save(); } }); UI.shareMsg={id:x.id}; }
  UI.noOpening=1; history.replaceState(null,'',location.pathname+'#place/'+x.id); return true; }catch(e){ return false; } }
function shareBanner(p){ const m=UI.shareMsg; if(!m||m.id!==p.id) return '';
  return `<div class="sharebn ${m.dup?'dup':''}"><b>${m.dup?'📒 このお店は、もう施設帳に入っています':'✅ 施設帳に入れました'}</b><span>${m.dup?'前に入れたものを開きました。':'これで「施設帳」の探す欄から、いつでも呼び出せます。'}${(p.genre||[]).length?'':'<br>「✏️ 直す」で種類（居酒屋など）を選ぶと、種類でも探せます。'}</span><div class="minis"><button class="mini" data-go="pledit/${p.id}">✏️ 直す</button><button class="mini" data-act="sharebnx">閉じる</button></div></div>`; }
ACTS.sharebnx=()=>{ UI.shareMsg=null; render(); };

/* 施設帳・お店の帳の「さがす」と外のサイト（plFindBox は views.js）。12/7 本人：さがすを押したらキーボードを閉じて候補を見せる */
Object.assign(ACTS,{
  plfgo:(el,d)=>{ const i=$('#'+d.i); if(!i) return; if(!i.value.trim()){ toast('名前や種類を入れてください'); i.focus(); return; } UI.plIme=false; plFindUpdate(i); i.blur(); const l=$('#'+d.l); if(l) l.scrollIntoView({behavior:'smooth',block:'start'}); },
  plnet:(el,d)=>{ const q=(d.q||'').trim(); if(!q) return; const e=encodeURIComponent; window.open(d.s==='tabelog'?`https://tabelog.com/rst/rstsearch/?sk=${e(q)}`:d.s==='hp'?`https://www.google.com/search?q=${e('site:hotpepper.jp '+q)}`:`https://www.google.com/maps/search/?api=1&query=${e(q)}`,'_blank','noopener'); }
});
