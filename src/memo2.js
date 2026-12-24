
/* ===== メモ帳（11/28）：メモは1か所に集める。カテゴリーと題名を付けて整理、大きな画面で書式つき編集 =====
   S.memos=[{id,t,text,html?,title?,cat?,kept?,photo?,from?}]  kept=true で「整理済み」、なければ「未整理（とりあえず保管）」 */
function memoCats(){ return TREE.map(r=>r.name).concat(['その他']); }
/* いま開いている画面が、どの大カテゴリー（1段目）の中か */
function curCat(){
  const r=cur(); if(r.startsWith('node/')) return redOf(r.slice(5));
  const base=r.split('/')[0]; for(const [id,v] of Object.entries(IMPL)) if(v===base) return redOf(id);
  return '';
}
/* 書式つきメモの安全な表示（決まった書式だけ残す） */
function cleanHtml(html){
  const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');
  const OK=new Set(['B','STRONG','I','EM','U','S','BR','DIV','P','UL','OL','LI','H3','H4','SPAN','FONT','MARK','BLOCKQUOTE']);
  const walk=el=>{ [...el.childNodes].forEach(n=>{ if(n.nodeType===3) return; if(n.nodeType!==1){ n.remove(); return; }
      if(!OK.has(n.tagName)){ n.replaceWith(...n.childNodes); return; }
      const col=n.getAttribute('color')||(n.style&&n.style.color)||''; const bg=n.style&&n.style.backgroundColor||''; const fs=n.getAttribute('size')||'';
      [...n.attributes].forEach(a=>n.removeAttribute(a.name));
      if(/^(#[0-9a-f]{3,6}|rgb\([\d, ]+\))$/i.test(col)) n.style.color=col;
      if(/^(#[0-9a-f]{3,6}|rgb\([\d, ]+\))$/i.test(bg)) n.style.backgroundColor=bg;
      if(n.tagName==='FONT'&&/^[1-7]$/.test(fs)) n.setAttribute('size',fs);
      walk(n); }); };
  const root=doc.body.firstChild; walk(root); return root.innerHTML;
}
const memoBody=m=>m.html?`<div class="mhtml">${cleanHtml(m.html)}</div>`:`<div style="white-space:pre-wrap;overflow-wrap:anywhere">${h(m.text||'')}</div>`;
const memoPlain=m=>m.html?new DOMParser().parseFromString(m.html,'text/html').body.textContent:(m.text||'');
function vMemo(){
  const cats=memoCats(); const tab=UI.memoTab||'all';
  const tabs=[['all','すべて'],['tmp','未整理'],['kept','整理済み'],['other','ほかの場所のメモ']];
  return sub('メモ帳',`<div class="btns" style="margin-top:0"><button class="btn" data-go="memoedit/new">📝 新しく書く（大きい画面）</button></div>
  ${searchBox('mq','メモを探す（例：買い物）',UI.memoQ)}
  <div class="chips cwrap">${tabs.map(([k,n])=>`<button class="chip" aria-pressed="${tab===k}" data-act="memotab" data-c="${k}">${n}</button>`).join('')}</div>
  <div class="chips">${['',...cats].map(c=>`<button class="chip" aria-pressed="${(UI.memoCat||'')===c}" data-act="memocat" data-c="${h(c)}">${c?emojiOf(c)+' '+h(c):'カテゴリー：全部'}</button>`).join('')}</div>
  <div id="mlist">${memoList()}</div>
  <p class="small muted">いちばん下の「✏️ メモ」で、どの画面からでもすぐ書けます。題名とカテゴリーは、あとで「整理」で付けられます。</p>`,{crumb:'設定・機能 › その他の機能'});
}
function memoList(){
  const q=UI.memoQ.trim(), tab=UI.memoTab||'all', cat=UI.memoCat||'';
  if(tab==='other'){
    const list=allMemos().filter(m=>m.src!=='さらっとメモ'&&(!q||(m.text+m.sub).includes(q)));
    if(!list.length) return `<div class="empty">ほかの場所（1日のカード・人物帳・施設帳）に書いたメモは、まだありません。</div>`;
    return `<div class="list">${list.map(m=>`<div class="sec mcard"><div class="small"><span class="src">${h(m.src)}</span>${h(m.sub)}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${h(m.text)}</div><div class="minis"><button class="mini" data-go="${m.go}">書いた所を開く ›</button></div></div>`).join('')}</div>`;
  }
  const list=S.memos.filter(m=>(tab==='all'||(tab==='kept'?m.kept:!m.kept))&&(!cat||m.cat===cat)&&(!q||(memoPlain(m)+(m.title||'')+(m.from||'')).includes(q))).sort((a,b)=>(b.u||b.t).localeCompare(a.u||a.t));
  if(!list.length) return `<div class="empty">${BOO_IMG}${q||cat||tab!=='all'?'この条件のメモはありません。':'メモはまだありません。いちばん下の「✏️ メモ」から書いてみよう。'}</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec mcard ${m.kept?'kept':''}"><div class="mhead"><b>${h(m.title||'無題')}</b>${m.cat?`<span class="mcat">${emojiOf(m.cat)} ${h(m.cat)}</span>`:''}<span class="mstate">${m.kept?'整理済み':'未整理'}</span></div>
    <div class="small muted">${jpDate(m.t.slice(0,10),false)} ${m.t.slice(11,16)}${m.from?'　'+h(m.from)+'で':''}</div>
    <div class="mprev">${memoBody(m)}</div>${[m.photo,...(m.photos||[])].filter(Boolean).map(u=>`<img class="memoimg" src="${u}" alt="メモの写真">`).join('')}
    <div class="minis"><button class="mini" data-go="memoedit/${m.id}">✏️ 直す・整理</button><button class="mini" data-act="delmemo" data-id="${m.id}">${UI.confirm==='m'+m.id?'本当に削除する':'削除'}</button></div></div>`).join('')}</div>`;
}
/* 大きい画面で書く・直す（太字・色・大きい字・見出し・箇条書き） */
function vMemoEdit(id){
  const isNew=id==='new'; const m=isNew?{title:'',cat:curCatPrev(),html:'',text:''}:S.memos.find(x=>x.id===id); if(!m) return vMemo();
  const body=m.html?cleanHtml(m.html):h(m.text||'').replace(/\n/g,'<br>');
  const TB=[['bold','<b>B</b>','太字'],['underline','<u>U</u>','下線'],['red','<span style="color:#D32F2F">赤</span>','赤い字'],['blue','<span style="color:#1565E8">青</span>','青い字'],['green','<span style="color:#2E7D32">緑</span>','緑の字'],['mark','<mark>蛍</mark>','蛍光ペン'],['big','大','大きい字'],['h3','見出し','見出し'],['ul','・箇条','箇条書き'],['clear','消','書式を消す']];
  return sub(isNew?'メモを書く':'メモを直す・整理',`<div class="f"><input name="mt" id="me-title" value="${h(m.title||'')}" placeholder="題名（入れなければ「無題」）" aria-label="題名"></div>
   <div class="f"><select id="me-cat" data-mcat="${h(m.cat||'')}" aria-label="カテゴリー"><option value="">カテゴリー（あとで決めてもよい）</option>${catOpts(m.cat)}</select></div>${catNewRow()}
   <div class="metb">${TB.map(([k,l,a])=>`<button type="button" data-act="mefmt" data-c="${k}" aria-label="${a}">${l}</button>`).join('')}</div>
   <div class="minis" style="margin:0 0 6px"><button type="button" class="mini" data-act="mepaste">📋 コピーした文を貼り付ける</button></div>
   <div id="me-body" class="mebody" contenteditable="true" aria-label="メモの中身">${body}</div>
   <div class="mephotos" id="me-photos">${mePhotosHtml(UI.mePhFor===(m.id||'new')?UI.mePh:(UI.mePhFor=(m.id||'new'),UI.mePh=(m.photos||(m.photo?[m.photo]:[])).slice()))}</div>
   <label class="phslot" style="margin-top:6px;min-height:52px"><span class="phtap">📷 枠を押して写真を入れる（4枚まで）</span><input type="file" accept="image/*" id="me-file" hidden></label>
   <div class="btns"><button class="btn" data-act="mesave" data-id="${isNew?'':m.id}" data-k="1">📁 整理して保管</button><button class="btn plain" data-act="mesave" data-id="${isNew?'':m.id}" data-k="">とりあえず保管</button></div>
   <p class="small muted">「整理して保管」は手帳のように取っておくメモ、「とりあえず保管」は未整理のメモです。いらなくなったら一覧の「削除」で消せます。ワード10枚分くらいまで書けます。</p>`,{crumb:'メモ帳'});
}
function mePhotosHtml(a){ return a.map((u,i)=>`<span class="meph"><img src="${u}" alt="貼った写真${i+1}"><button type="button" class="mini del" data-act="mephdel" data-i="${i}">✕ はずす</button></span>`).join(''); }
document.addEventListener('change',async ev=>{ const el=ev.target; if(el.id!=='me-file') return; const f=el.files&&el.files[0]; el.value=''; if(!f) return;
  UI.mePh=UI.mePh||[]; if(UI.mePh.length>=4){ toast('写真は4枚までです'); return; }
  try{ UI.mePh.push(await readPhoto(f,900)); const w=$('#me-photos'); if(w) w.innerHTML=mePhotosHtml(UI.mePh); }catch(e){ toast('写真を読み込めませんでした'); } });
function curCatPrev(){ const p=stack[stack.length-2]||''; if(p.startsWith('kiroku/')) return decodeURIComponent(p.slice(7)); /* 12/25 記録帳の「＋ 書く」から来たら、その記録帳を選んでおく */ if(p.startsWith('node/')) return redOf(p.slice(5)); const base=p.split('/')[0]; for(const [id,v] of Object.entries(IMPL)) if(v===base) return redOf(id); return ''; }
Object.assign(ACTS,{
  memotab:(el,d)=>{ UI.memoTab=d.c; render(); },
  memocat:(el,d)=>{ UI.memoCat=d.c; render(); },
  mefmt:(el,d)=>{ const b=$('#me-body'); if(!b) return; b.focus(); const ex=(c,v)=>{ try{ document.execCommand(c,false,v); }catch(e){} };
    ({bold:()=>ex('bold'),underline:()=>ex('underline'),red:()=>ex('foreColor','#D32F2F'),blue:()=>ex('foreColor','#1565E8'),green:()=>ex('foreColor','#2E7D32'),mark:()=>ex('hiliteColor','#FFF176'),big:()=>ex('fontSize','5'),h3:()=>ex('formatBlock','h3'),ul:()=>ex('insertUnorderedList'),clear:()=>{ ex('removeFormat'); ex('formatBlock','div'); }}[d.c]||(()=>{}))(); },
  mephdel:(el,d)=>{ (UI.mePh||[]).splice(+d.i,1); const w=$('#me-photos'); if(w) w.innerHTML=mePhotosHtml(UI.mePh); },
  mesave:(el,d)=>{ const b=$('#me-body'); const html=cleanHtml(b.innerHTML); const text=b.innerText.trim(); const phs=(UI.mePh||[]).slice(); if(!text&&!phs.length){ toast('なにか書いてください'); return; }
    if(html.length>200000){ toast('長すぎます。2つに分けてください'); return; }
    const now=new Date(), ts=ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes());
    const cat=$('#me-cat').value; if(d.k&&!cat){ toast('記録帳に入れるときは、どのカテゴリーか選んでください'); return; }
    let m=d.id?S.memos.find(x=>x.id===d.id):null; if(!m){ m={id:uid(),t:ts,from:'メモ帳'}; S.memos.push(m); }
    Object.assign(m,{title:$('#me-title').value.trim(),cat,html,text,kept:!!d.k,u:ts,photos:phs}); delete m.photo; UI.mePhFor=''; save(); UI.kNew=''; toast(d.k?cat+'記録帳に保管しました':'メモ保管庫に入れました'); go(d.k?'kiroku/'+encodeURIComponent(cat):'memobox',true); }
});
Object.assign(ACTS,{ memoof:(el,d)=>{ UI.memoCat=d.c; UI.memoTab='all'; go('memo'); } });

/* ===== 11/30 メモの整理（本人の案）=====
   ・メモの入口：さらっとメモ／長いメモ／メモ保管庫、その下にカテゴリーごとの「記録帳」
   ・メモ保管庫＝まだ整理していないメモ（kept なし）。整理したら入口の「記録帳」へ移す（kept=true, cat=入口名）
   ・記録帳＝カテゴリーごとに残すメモ。直接書くこともできる
   ・カテゴリーなしは「未分類」。未分類のメモは保管庫にだけ置ける */
const MISC='未分類';
function memoCats(){ return TREE.map(r=>r.name).concat(myCats()); } /* 12/25 自分で作った種類（yomu.js）も */
const catName=c=>c||MISC;
function kirokuCount(c){ return S.memos.filter(m=>m.kept&&m.cat===c).length; }
function vMemo(){
  const box=S.memos.filter(m=>!m.kept).length;
  const q=UI.memoQ.trim();
  const hits=q?S.memos.filter(m=>(memoPlain(m)+(m.title||'')+(m.from||'')).includes(q)):[];
  return sub('メモ',`<div class="memohub">
    <button class="mhb" data-act="qmemo"><span class="em">✏️</span><b>さらっとメモ</b><small>思いついたことを、すぐ書く</small></button>
    <button class="mhb" data-go="memoedit/new"><span class="em">📝</span><b>長いメモ</b><small>大きい画面で、太字や色を付けて書く</small></button>
    <button class="mhb box" data-go="memobox"><span class="em">🗃️</span><b>メモ保管庫</b><small>まだ整理していないメモ ${box}件</small></button></div>
  ${searchBox('mq','すべてのメモから探す',UI.memoQ)}
  <div id="mlist">${q?memoCards(hits,'search')+memoOtherHits(q):''}</div>
  <div class="sec"><h3>記録帳（カテゴリーごとに残すメモ）</h3><div class="list">${memoCats().filter(c=>!isOff(c)).map(c=>`<button class="row" data-go="kiroku/${encodeURIComponent(c)}"><span class="em">${catEm(c)}</span><span class="t"><b>${h(c)}記録帳</b><span>${kirokuCount(c)}件</span></span><span class="go">›</span></button>`).join('')}<button class="row" data-act="mcnew"><span class="em">＋</span><span class="t"><b>自分の種類を作る</b><span>例：釣り、議事録</span></span><span class="go">›</span></button></div></div>
  <div class="sec"><h3>ほかの画面に書いたメモ</h3><button class="row" data-act="memotab" data-c="other"><span class="em">📎</span><span class="t"><b>1日のカード・人物帳・施設帳などのメモ</b><span>書いた所から開けます</span></span><span class="go">›</span></button>${UI.memoTab==='other'?memoOther():''}</div>
  <p class="small muted">さらっとメモは、まず「メモ保管庫」に入ります。大事なものは保管庫で「記録帳へ移す」を押して、カテゴリーごとの記録帳に整理してください。</p>`,{crumb:'メモ'});
}
function memoOther(){
  const list=allMemos().filter(m=>m.src!=='さらっとメモ');
  if(!list.length) return `<div class="empty">まだありません。</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec mcard"><div class="small"><span class="src">${h(m.src)}</span>${h(m.sub)}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${h(m.text)}</div><div class="minis"><button class="mini edit" data-go="${m.go}">書いた所を開く ›</button></div></div>`).join('')}</div>`;
}
function memoList(){ const q=UI.memoQ.trim(); if(cur()==='memobox') return memoCards(boxList(),'box'); return q?memoCards(S.memos.filter(m=>(memoPlain(m)+(m.title||'')+(m.from||'')).includes(q)),'search')+memoOtherHits(q):''; }
/* 12/6 本人U12：ほかの画面に書いたメモも、ここの検索で一緒に出す */
function memoOtherHits(q){ const L=allMemos().filter(m=>m.src!=='さらっとメモ'&&(m.text+m.sub).includes(q)); if(!L.length) return '';
  return `<h3 class="moh">ほかの画面に書いたメモ（${L.length}件）</h3><div class="list">${L.map(m=>`<div class="sec mcard"><div class="small"><span class="src">${h(m.src)}</span>${h(m.sub)}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${h(m.text)}</div><div class="minis"><button class="mini edit" data-go="${m.go}">書いた所を開く ›</button></div></div>`).join('')}</div>`; }
/* メモのカード。where＝box（保管庫）/kiroku（記録帳）/search */
function memoCards(list,where){
  list=list.slice().sort((a,b)=>(b.u||b.t).localeCompare(a.u||a.t));
  if(!list.length) return `<div class="empty">${BOO_IMG}${where==='box'?'保管庫は空っぽです。':where==='kiroku'?'まだありません。上の「＋ 書く」で書けます。':'見つかりませんでした。'}</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec mcard ${m.kept?'kept':''}">
    ${where==='box'?`<label class="mpick"><input type="checkbox" data-act="mpick" data-id="${m.id}" ${UI.mpick&&UI.mpick.has(m.id)?'checked':''}> 選ぶ</label>`:''}
    <div class="mhead"><b>${h(m.title||'無題')}</b><span class="mcat">${m.cat?catEm(m.cat)+' ':''}${h(catName(m.cat))}</span><span class="mstate">${m.kept?'記録帳':'保管庫'+(m.folder?'・📁'+h(m.folder):'')}</span></div>
    <div class="small muted">${jpDate(m.t.slice(0,10),false)} ${m.t.slice(11,16)}${m.from?'　'+h(m.from)+'で':''}</div>
    <div class="mprev">${memoBody(m)}</div>${[m.photo,...(m.photos||[])].filter(Boolean).map(u=>`<img class="memoimg" src="${u}" alt="メモの写真">`).join('')}
    <div class="minis"><button class="mini edit" data-go="memoedit/${m.id}">✏️ 直す</button>${yomuBtn(m)}
      ${m.kept?`<button class="mini move" data-act="mtobox" data-id="${m.id}">🗃️ 保管庫へ戻す</button>`:`<button class="mini move" data-act="mtokiroku" data-id="${m.id}">📒 記録帳へ移す</button><button class="mini move" data-act="mtofold" data-id="${m.id}">📁 ${m.folder?h(m.folder):'フォルダーへ'}</button>`}
      <button class="mini del" data-act="delmemo" data-id="${m.id}">🗑️ 削除</button></div></div>`).join('')}</div>`;
}
/* 12/6 本人N5・U12：メモ保管庫にフォルダー（自分で作って名前を付ける）。S.set.mfolders＝名前の一覧、メモの folder＝入っているフォルダー */
function mFolders(){ return S.set.mfolders=S.set.mfolders||[]; }
function boxList(){ const f=UI.mFold||''; const q=(UI.mbq||'').trim(); return S.memos.filter(m=>!m.kept&&(f===''||(f==='-'?!m.folder:m.folder===f))&&(!q||(memoPlain(m)+(m.title||'')).includes(q))); }
function vMemoBox(){
  const F=mFolders(); if(UI.mFold&&UI.mFold!=='-'&&!F.includes(UI.mFold)) UI.mFold='';
  const all=S.memos.filter(m=>!m.kept); const list=boxList(); const n=UI.mpick?UI.mpick.size:0; const f=UI.mFold||'';
  const cnt=x=>all.filter(m=>x==='-'?!m.folder:m.folder===x).length;
  return sub('メモ保管庫',`<p class="small muted" style="margin:0">まだ整理していないメモです。フォルダーに分けたり、「記録帳へ移す」で整理できます。</p>
  ${searchBox('mbq','保管庫のメモから探す',UI.mbq||'')}
  <div class="chips cwrap mfolds"><button class="chip" aria-pressed="${f===''}" data-act="mfold" data-c="">すべて（${all.length}）</button>${F.map(x=>`<button class="chip" aria-pressed="${f===x}" data-act="mfold" data-c="${h(x)}">📁 ${h(x)}（${cnt(x)}）</button>`).join('')}${F.length?`<button class="chip" aria-pressed="${f==='-'}" data-act="mfold" data-c="-">フォルダーなし（${cnt('-')}）</button>`:''}<button class="chip" data-act="mfnew">＋ フォルダーを作る</button></div>
  ${f&&f!=='-'?`<div class="minis" style="margin:0 0 6px"><button class="mini edit" data-act="mfren" data-c="${h(f)}">✏️ 「${h(f)}」の名前を変える</button><button class="mini del" data-act="mfdel" data-c="${h(f)}">🗑️ フォルダーを削除</button></div>`:''}
  ${list.length?`<div class="minis mpbar"><button class="mini" data-act="mpickall">${n&&n===list.length?'選ぶのをやめる':'☑ 全部選ぶ'}</button>${n?`${mFolders().length?`<button class="mini move" data-act="mpickfold">📁 選んだ${n}件をフォルダーへ</button>`:''}<button class="mini del" data-act="mdelpicked">🗑️ 選んだ${n}件を削除</button>`:''}</div>`:''}
  <div id="mlist">${memoCards(list,'box')}</div>`,{crumb:'メモ'});
}
function vKiroku(c){
  const list=S.memos.filter(m=>m.kept&&m.cat===c);
  return sub(c+'記録帳',`<div class="btns" style="margin-top:0"><button class="btn" data-act="kwrite" data-c="${h(c)}">＋ 書く</button></div>
  ${myCats().includes(c)?`<div class="minis" style="margin:0 0 6px"><button class="mini edit" data-act="mcren" data-c="${h(c)}">✏️ 種類の名前を直す</button><button class="mini del" data-act="mcatdel" data-c="${h(c)}">🗑️ 種類を削除</button></div>`:''}
  <div id="mlist">${memoCards(list,'kiroku')}</div>
  <p class="small muted">ここに直接書いたメモと、メモ保管庫から移したメモが並びます。</p>`,{crumb:'メモ › 記録帳'});
}
/* 長いメモ：保存先を「記録帳」か「保管庫」で選ぶ */
const _vMemoEdit=vMemoEdit;
vMemoEdit=function(id){
  let html=_vMemoEdit(id);
  html=html.replace('<option value="">カテゴリー（あとで決めてもよい）</option>','<option value="">'+MISC+'（あとで決めてもよい）</option>')
    .replace(/📁 整理して保管/,'📒 記録帳に保管').replace(/>とりあえず保管</,'>🗃️ メモ保管庫に入れる<')
    .replace(/「整理して保管」は手帳のように取っておくメモ、「とりあえず保管」は未整理のメモです。/,'「記録帳に保管」はカテゴリーごとの記録帳へ、「メモ保管庫に入れる」はあとで整理するメモです。');
  return html;
};
Object.assign(ACTS,{
  kwrite:(el,d)=>{ UI.kNew=d.c; go('memoedit/new'); },
  mtobox:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; m.kept=false; save(); toast('保管庫へ戻しました'); render(); },
  mtokiroku:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return;
    sheet('📒 どの記録帳へ移しますか',`<div class="list">${memoCats().filter(c=>!isOff(c)).map(c=>`<button class="row" data-act="mtok2" data-id="${m.id}" data-c="${h(c)}"><span class="em">${catEm(c)}</span><span class="t"><b>${h(c)}記録帳</b></span><span class="go">›</span></button>`).join('')}<button class="row" data-act="mcnew" data-id="${m.id}"><span class="em">＋</span><span class="t"><b>自分の種類を作って移す</b></span><span class="go">›</span></button></div>`); },
  mtok2:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; m.kept=true; m.cat=d.c; save(); $('.sheet-bg')?.remove(); toast(d.c+'記録帳へ移しました'); render(); },
  mpickall:()=>{ const ids=boxList().map(m=>m.id); UI.mpick=UI.mpick&&UI.mpick.size===ids.length?new Set():new Set(ids); render(); },
  mdelpicked:()=>{ const n=UI.mpick?UI.mpick.size:0; if(!n) return;
    askDel(`選んだメモ ${n}件を<br>削除しますか？`,()=>{ S.memos=S.memos.filter(m=>!UI.mpick.has(m.id)); UI.mpick=new Set(); save(); toast(n+'件を削除しました'); render(); }); },
  delmemo:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); askDel(`メモ「${h(m&&m.title||'無題')}」を<br>削除しますか？`,()=>{ S.memos=S.memos.filter(x=>x.id!==d.id); save(); toast('削除しました'); if(cur().startsWith('memoedit')) go('memo',true); else render(); }); }
});
document.addEventListener('change',ev=>{ const el=ev.target; if(el.dataset.act==='mpick'){ UI.mpick=UI.mpick||new Set(); if(el.checked) UI.mpick.add(el.dataset.id); else UI.mpick.delete(el.dataset.id); render(); } });

/* 1日のカード：前の「大きなメモ欄」はやめて、その日に書いたメモ（選択制のメモ）を並べる。
   前に書いてあった文は、メモ保管庫へ1回だけ移す（12/1） */
function dayMemos(s){ const list=S.memos.filter(m=>(m.t||'').slice(0,10)===s);
  return list.length?memoCards(list,'day'):'<p class="small muted" style="margin:0">この日に書いたメモはありません。</p>'; }
function dayMemoMigrate(){ const dm=S.daymemo||{}; let n=0;
  for(const [d,txt] of Object.entries(dm)){ if(txt&&txt.trim()){ S.memos.push({id:uid(),t:d+'T00:00',text:txt,from:'1日のカード',title:(+d.slice(5,7))+'/'+(+d.slice(8,10))+' の1日のカードのメモ',cat:''}); n++; } }
  if(n||Object.keys(dm).length){ S.daymemo={}; save(); } }

/* 12/6 フォルダーの操作 */
function mFoldSheet(title,ids){ const F=mFolders();
  sheet(title,`<div class="list">${F.map(x=>`<button class="row" data-act="mtof2" data-ids="${ids.join(',')}" data-c="${h(x)}"><span class="em">📁</span><span class="t"><b>${h(x)}</b></span><span class="go">›</span></button>`).join('')}<button class="row" data-act="mtof2" data-ids="${ids.join(',')}" data-c=""><span class="em">🗃️</span><span class="t"><b>フォルダーから出す</b></span><span class="go">›</span></button><button class="row" data-act="mfnew" data-ids="${ids.join(',')}"><span class="em">＋</span><span class="t"><b>新しいフォルダーを作って入れる</b></span><span class="go">›</span></button></div>`); }
Object.assign(ACTS,{
  mfold:(el,d)=>{ UI.mFold=d.c; UI.mpick=new Set(); render(); },
  mfnew:(el,d)=>{ const ids=d.ids?d.ids.split(','):[]; $('.sheet-bg')?.remove();
    recEdit({title:'フォルダーを作る',isNew:true,doneMsg:'フォルダーを作りました',val:{t:''},fields:[{k:'t',label:'フォルダーの名前（例：レシピ、旅行、仕事）',req:1}],save:v=>{ const t=String(v.t).trim(); if(!t) return; if(!mFolders().includes(t)) mFolders().push(t); ids.forEach(id=>{ const m=S.memos.find(x=>x.id===id); if(m) m.folder=t; }); UI.mFold=t; }}); },
  mfren:(el,d)=>{ const o=d.c; recEdit({title:'フォルダーの名前を変える',val:{t:o},fields:[{k:'t',label:'新しい名前',req:1}],save:v=>{ const t=String(v.t).trim(); if(!t||t===o) return; const F=mFolders(); F[F.indexOf(o)]=t; S.memos.forEach(m=>{ if(m.folder===o) m.folder=t; }); UI.mFold=t; }}); },
  mfdel:(el,d)=>{ askDel(`フォルダー「${h(d.c)}」を<br>削除しますか？<br><small>中のメモは消えずに「フォルダーなし」に戻ります</small>`,()=>{ S.set.mfolders=mFolders().filter(x=>x!==d.c); S.memos.forEach(m=>{ if(m.folder===d.c) delete m.folder; }); UI.mFold=''; save(); toast('フォルダーを削除しました'); render(); }); },
  mtofold:(el,d)=>{ mFolders().length?mFoldSheet('📁 どのフォルダーに入れますか',[d.id]):ACTS.mfnew(el,{ids:d.id}); },
  mpickfold:()=>{ const ids=[...(UI.mpick||[])]; if(ids.length) mFoldSheet('📁 選んだ'+ids.length+'件をどのフォルダーに入れますか',ids); },
  mtof2:(el,d)=>{ d.ids.split(',').forEach(id=>{ const m=S.memos.find(x=>x.id===id); if(m){ if(d.c) m.folder=d.c; else delete m.folder; } }); UI.mpick=new Set(); save(); $('.sheet-bg')?.remove(); toast(d.c?'「'+d.c+'」に入れました':'フォルダーから出しました'); render(); }
});
document.addEventListener('input',ev=>{ if(ev.target.id==='mbq'){ UI.mbq=ev.target.value; const L=$('#mlist'); if(L) L.innerHTML=memoCards(boxList(),'box'); } });
