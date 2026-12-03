
/* ===== メモ帳（11/28）：メモは1か所に集める。カテゴリーと題名を付けて整理、大きな画面で書式つき編集 =====
   S.memos=[{id,t,text,html?,title?,cat?,kept?,photo?,from?}]  kept=true で「整理済み」、なければ「未整理（とりあえず保管）」 */
function memoCats(){ return TREE.map(r=>r.name).concat(['その他']); }
/* いま開いている画面が、どの大きい入口（1段目）の中か */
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
  <input class="search" id="mq" type="search" placeholder="メモを探す" value="${h(UI.memoQ)}">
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
   <div class="f"><select id="me-cat" aria-label="カテゴリー"><option value="">カテゴリー（あとで決めてもよい）</option>${memoCats().map(c=>`<option ${m.cat===c?'selected':''}>${h(c)}</option>`).join('')}</select></div>
   <div class="metb">${TB.map(([k,l,a])=>`<button type="button" data-act="mefmt" data-c="${k}" aria-label="${a}">${l}</button>`).join('')}</div>
   <div id="me-body" class="mebody" contenteditable="true" aria-label="メモの中身">${body}</div>
   <div class="mephotos" id="me-photos">${mePhotosHtml(UI.mePhFor===(m.id||'new')?UI.mePh:(UI.mePhFor=(m.id||'new'),UI.mePh=(m.photos||(m.photo?[m.photo]:[])).slice()))}</div>
   <label class="btn plain" style="margin-top:6px">📷 写真を貼る（4枚まで）<input type="file" accept="image/*" id="me-file" hidden></label>
   <div class="btns"><button class="btn" data-act="mesave" data-id="${isNew?'':m.id}" data-k="1">📁 整理して保管</button><button class="btn plain" data-act="mesave" data-id="${isNew?'':m.id}" data-k="">とりあえず保管</button></div>
   <p class="small muted">「整理して保管」は手帳のように取っておくメモ、「とりあえず保管」は未整理のメモです。いらなくなったら一覧の「削除」で消せます。ワード10枚分くらいまで書けます。</p>`,{crumb:'メモ帳'});
}
function mePhotosHtml(a){ return a.map((u,i)=>`<span class="meph"><img src="${u}" alt="貼った写真${i+1}"><button type="button" class="mini del" data-act="mephdel" data-i="${i}">✕ はずす</button></span>`).join(''); }
document.addEventListener('change',async ev=>{ const el=ev.target; if(el.id!=='me-file') return; const f=el.files&&el.files[0]; el.value=''; if(!f) return;
  UI.mePh=UI.mePh||[]; if(UI.mePh.length>=4){ toast('写真は4枚までです'); return; }
  try{ UI.mePh.push(await readPhoto(f,900)); const w=$('#me-photos'); if(w) w.innerHTML=mePhotosHtml(UI.mePh); }catch(e){ toast('写真を読み込めませんでした'); } });
function curCatPrev(){ const p=stack[stack.length-2]||''; if(p.startsWith('node/')) return redOf(p.slice(5)); const base=p.split('/')[0]; for(const [id,v] of Object.entries(IMPL)) if(v===base) return redOf(id); return ''; }
Object.assign(ACTS,{
  memotab:(el,d)=>{ UI.memoTab=d.c; render(); },
  memocat:(el,d)=>{ UI.memoCat=d.c; render(); },
  mefmt:(el,d)=>{ const b=$('#me-body'); if(!b) return; b.focus(); const ex=(c,v)=>{ try{ document.execCommand(c,false,v); }catch(e){} };
    ({bold:()=>ex('bold'),underline:()=>ex('underline'),red:()=>ex('foreColor','#D32F2F'),blue:()=>ex('foreColor','#1565E8'),green:()=>ex('foreColor','#2E7D32'),mark:()=>ex('hiliteColor','#FFF176'),big:()=>ex('fontSize','5'),h3:()=>ex('formatBlock','h3'),ul:()=>ex('insertUnorderedList'),clear:()=>{ ex('removeFormat'); ex('formatBlock','div'); }}[d.c]||(()=>{}))(); },
  mephdel:(el,d)=>{ (UI.mePh||[]).splice(+d.i,1); const w=$('#me-photos'); if(w) w.innerHTML=mePhotosHtml(UI.mePh); },
  mesave:(el,d)=>{ const b=$('#me-body'); const html=cleanHtml(b.innerHTML); const text=b.innerText.trim(); const phs=(UI.mePh||[]).slice(); if(!text&&!phs.length){ toast('なにか書いてください'); return; }
    if(html.length>200000){ toast('長すぎます。2つに分けてください'); return; }
    const now=new Date(), ts=ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes());
    const cat=$('#me-cat').value; if(d.k&&!cat){ toast('記録帳に入れるときは、どの入口か選んでください'); return; }
    let m=d.id?S.memos.find(x=>x.id===d.id):null; if(!m){ m={id:uid(),t:ts,from:'メモ帳'}; S.memos.push(m); }
    Object.assign(m,{title:$('#me-title').value.trim(),cat,html,text,kept:!!d.k,u:ts,photos:phs}); delete m.photo; UI.mePhFor=''; save(); UI.kNew=''; toast(d.k?cat+'記録帳に保管しました':'メモ保管庫に入れました'); go(d.k?'kiroku/'+encodeURIComponent(cat):'memobox',true); }
});
Object.assign(ACTS,{ memoof:(el,d)=>{ UI.memoCat=d.c; UI.memoTab='all'; go('memo'); } });

/* ===== 11/30 メモの整理（本人の案）=====
   ・メモの入口：さらっとメモ／長いメモ／メモ保管庫、その下に入口ごとの「記録帳」
   ・メモ保管庫＝まだ整理していないメモ（kept なし）。整理したら入口の「記録帳」へ移す（kept=true, cat=入口名）
   ・記録帳＝入口ごとに残すメモ。直接書くこともできる
   ・カテゴリーなしは「未分類」。未分類のメモは保管庫にだけ置ける */
const MISC='未分類';
function memoCats(){ return TREE.map(r=>r.name); }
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
  <input class="search" id="mq" type="search" placeholder="すべてのメモから探す" value="${h(UI.memoQ)}">
  <div id="mlist">${q?memoCards(hits,'search'):''}</div>
  <div class="sec"><h3>記録帳（入口ごとに残すメモ）</h3><div class="list">${memoCats().filter(c=>!isOff(c)).map(c=>`<button class="row" data-go="kiroku/${encodeURIComponent(c)}"><span class="em">${emojiOf(c)}</span><span class="t"><b>${h(c)}記録帳</b><span>${kirokuCount(c)}件</span></span><span class="go">›</span></button>`).join('')}</div></div>
  <div class="sec"><h3>ほかの画面に書いたメモ</h3><button class="row" data-act="memotab" data-c="other"><span class="em">📎</span><span class="t"><b>1日のカード・人物帳・施設帳などのメモ</b><span>書いた所から開けます</span></span><span class="go">›</span></button>${UI.memoTab==='other'?memoOther():''}</div>
  <p class="small muted">さらっとメモは、まず「メモ保管庫」に入ります。大事なものは保管庫で「記録帳へ移す」を押して、入口ごとの記録帳に整理してください。</p>`,{crumb:'メモ'});
}
function memoOther(){
  const list=allMemos().filter(m=>m.src!=='さらっとメモ');
  if(!list.length) return `<div class="empty">まだありません。</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec mcard"><div class="small"><span class="src">${h(m.src)}</span>${h(m.sub)}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${h(m.text)}</div><div class="minis"><button class="mini edit" data-go="${m.go}">書いた所を開く ›</button></div></div>`).join('')}</div>`;
}
function memoList(){ const q=UI.memoQ.trim(); return q?memoCards(S.memos.filter(m=>(memoPlain(m)+(m.title||'')+(m.from||'')).includes(q)),'search'):''; }
/* メモのカード。where＝box（保管庫）/kiroku（記録帳）/search */
function memoCards(list,where){
  list=list.slice().sort((a,b)=>(b.u||b.t).localeCompare(a.u||a.t));
  if(!list.length) return `<div class="empty">${BOO_IMG}${where==='box'?'保管庫は空っぽです。':where==='kiroku'?'まだありません。上の「＋ 書く」で書けます。':'見つかりませんでした。'}</div>`;
  return `<div class="list">${list.map(m=>`<div class="sec mcard ${m.kept?'kept':''}">
    ${where==='box'?`<label class="mpick"><input type="checkbox" data-act="mpick" data-id="${m.id}" ${UI.mpick&&UI.mpick.has(m.id)?'checked':''}> 選ぶ</label>`:''}
    <div class="mhead"><b>${h(m.title||'無題')}</b><span class="mcat">${m.cat?emojiOf(m.cat)+' ':''}${h(catName(m.cat))}</span><span class="mstate">${m.kept?'記録帳':'保管庫'}</span></div>
    <div class="small muted">${jpDate(m.t.slice(0,10),false)} ${m.t.slice(11,16)}${m.from?'　'+h(m.from)+'で':''}</div>
    <div class="mprev">${memoBody(m)}</div>${[m.photo,...(m.photos||[])].filter(Boolean).map(u=>`<img class="memoimg" src="${u}" alt="メモの写真">`).join('')}
    <div class="minis"><button class="mini edit" data-go="memoedit/${m.id}">✏️ 直す</button>
      ${m.kept?`<button class="mini move" data-act="mtobox" data-id="${m.id}">🗃️ 保管庫へ戻す</button>`:`<button class="mini move" data-act="mtokiroku" data-id="${m.id}">📒 記録帳へ移す</button>`}
      <button class="mini del" data-act="delmemo" data-id="${m.id}">🗑️ 削除</button></div></div>`).join('')}</div>`;
}
function vMemoBox(){
  const list=S.memos.filter(m=>!m.kept); const n=UI.mpick?UI.mpick.size:0;
  return sub('メモ保管庫',`<p class="small muted" style="margin:0">まだ整理していないメモです。大事なものは「記録帳へ移す」、おぼえ書きや分けられないメモはこのまま置いておけます。</p>
  ${list.length?`<div class="btns">`:''}${list.length?`<button class="btn plain" data-act="mpickall">${n===list.length?'選ぶのをやめる':'全部選ぶ'}</button><button class="btn danger" data-act="mdelpicked" ${n?'':'disabled'}>選んだメモを削除（${n}件）</button></div>`:''}
  <div id="mlist">${memoCards(list,'box')}</div>`,{crumb:'メモ'});
}
function vKiroku(c){
  const list=S.memos.filter(m=>m.kept&&m.cat===c);
  return sub(c+'記録帳',`<div class="btns" style="margin-top:0"><button class="btn" data-act="kwrite" data-c="${h(c)}">＋ 書く</button></div>
  <div id="mlist">${memoCards(list,'kiroku')}</div>
  <p class="small muted">ここに直接書いたメモと、メモ保管庫から移したメモが並びます。</p>`,{crumb:'メモ › 記録帳'});
}
/* 長いメモ：保存先を「記録帳」か「保管庫」で選ぶ */
const _vMemoEdit=vMemoEdit;
vMemoEdit=function(id){
  let html=_vMemoEdit(id);
  html=html.replace('<option value="">カテゴリー（あとで決めてもよい）</option>','<option value="">'+MISC+'（あとで決めてもよい）</option>')
    .replace(/📁 整理して保管/,'📒 記録帳に保管').replace(/>とりあえず保管</,'>🗃️ メモ保管庫に入れる<')
    .replace(/「整理して保管」は手帳のように取っておくメモ、「とりあえず保管」は未整理のメモです。/,'「記録帳に保管」は入口ごとの記録帳へ、「メモ保管庫に入れる」はあとで整理するメモです。');
  if(UI.kNew&&id==='new') html=html.replace(`<option>${h(UI.kNew)}</option>`,`<option selected>${h(UI.kNew)}</option>`);
  return html;
};
Object.assign(ACTS,{
  kwrite:(el,d)=>{ UI.kNew=d.c; go('memoedit/new'); },
  mtobox:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; m.kept=false; save(); toast('保管庫へ戻しました'); render(); },
  mtokiroku:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return;
    sheet('📒 どの記録帳へ移しますか',`<div class="list">${memoCats().filter(c=>!isOff(c)).map(c=>`<button class="row" data-act="mtok2" data-id="${m.id}" data-c="${h(c)}"><span class="em">${emojiOf(c)}</span><span class="t"><b>${h(c)}記録帳</b></span><span class="go">›</span></button>`).join('')}</div>`); },
  mtok2:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; m.kept=true; m.cat=d.c; save(); $('.sheet-bg')?.remove(); toast(d.c+'記録帳へ移しました'); render(); },
  mpickall:()=>{ const ids=S.memos.filter(m=>!m.kept).map(m=>m.id); UI.mpick=UI.mpick&&UI.mpick.size===ids.length?new Set():new Set(ids); render(); },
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
