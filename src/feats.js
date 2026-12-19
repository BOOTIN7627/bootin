/* ===== 12/9 本人：機能の一覧（どんな機能があるかを、9つのカテゴリーごとに見られる）=====
   ・中身はメニューと同じデータ（tree.json → NODES）から作るので、二重に管理しない
   ・使える機能と準備中を印で分ける。押すと短い説明、長い説明は「ℹ️ 説明を見る」の中。使える機能は「開く」 */
function featTxt(s){ return String(s||'').replace(/家内専用/g,'自分専用').replace(/家内と共有/g,'家族と共有'); }
function featItems(id){ return ((NODES[id]&&NODES[id].items)||[]).map(x=>featTxt(x[0])).filter(s=>s&&!/^（/.test(s)); }
function vFeats(){
  const q=(UI.featQ||'').trim(); const th=!(typeof isCoolTop==='function'&&isCoolTop());
  const op=UI.featOpen||(UI.featOpen=new Set());
  const hit=id=>!q||tsQ(NODES[id].name+' '+featItems(id).join(' '),q);
  let nOk=0,nSoon=0;
  const row=id=>{ const ok=readyOf(id); ok?nOk++:nSoon++; return `<button class="ftrow ${ok?'ok':'soon'}" data-act="featinfo" data-id="${h(id)}" ${hit(id)?'':'hidden'}><span class="em">${emojiOf(id)}</span><span class="t">${h(NODES[id].name)}</span><i class="ftb">${ok?'使える':'準備中'}</i></button>`; };
  const cats=ROOTS.filter(r=>NODES[r]&&!isOff(r)).map(r=>{
    const col=th?(RED_COL[r]||''):'';
    const blues=NODES[r].kids.filter(b=>!isOff(b)).map(b=>{ const ys=NODES[b].kids.filter(y=>!isOff(y)); const list=ys.length?ys:[b];
      const anyHit=list.some(hit); return `<div class="ftb2" ${anyHit?'':'hidden'}><div class="fth2">${emojiOf(b)} ${h(NODES[b].name)}</div>${list.map(row).join('')}</div>`; }).join('');
    const all=NODES[r].kids.flatMap(b=>NODES[b].kids.length?NODES[b].kids:[b]).filter(y=>!isOff(y)); const k=all.filter(readyOf).length;
    return `<details class="ftcat" data-r="${h(r)}" ${q||op.has(r)?'open':''} ${col?`style="--ftc:${col}"`:''}><summary><span class="em">${RED_EMOJI[r]||'📁'}</span><b>${h(r)}</b><small>使える ${k}／全部 ${all.length}</small></summary>${blues}</details>`; }).join('');
  return sub('機能の一覧',`${more('<p>BOOTINに入っている機能を、9つのカテゴリーごとに全部のせています。名前を押すと、どんな機能かの短い説明が出ます。</p><p><b>使える</b>＝今すぐ使える機能、<b>準備中</b>＝これから順に作っていく機能です。使える機能は、説明の下の「開く」からすぐに使えます。</p><p>よく使う機能は「ホームに出すもの」で、ホームのボタンに置けます。</p>')}
  ${searchBox('featq','例：お薬、家計、地図',q,false,'autocomplete="off"','data-act="featgo"')}
  <p class="ftsum">使える <b>${nOk}</b>　準備中 <b>${nSoon}</b>　（カテゴリーを押すと開きます）</p>
  <div class="ftlist">${cats}</div>`,{crumb:'設定・機能 › 使い方・お問い合わせ'});
}
Object.assign(ACTS,{
  featinfo:(el,d)=>{ const id=d.id, n=NODES[id]; if(!n) return; const ok=readyOf(id); const it=featItems(id);
    const path=id.split('/').slice(0,-1).join(' › ');
    const first=it.slice(0,2), rest=it.slice(2);
    sheet(`${emojiOf(id)} ${n.name}`,`<p class="small muted" style="margin:0 0 6px">${h(path)}　<b class="ftb ${ok?'ok':'soon'}">${ok?'使える':'準備中'}</b></p>
      ${first.length?`<ul class="ftul">${first.map(s=>`<li>${h(s)}</li>`).join('')}</ul>`:'<p>くわしい説明は準備中です。</p>'}
      ${rest.length?more(`<ul class="ftul">${rest.map(s=>`<li>${h(s)}</li>`).join('')}</ul>`):''}
      ${ok?`<button class="btn" style="width:100%;margin-top:8px" data-act="featopen" data-id="${h(id)}">▶ 開く</button>`:'<p class="small muted" style="margin:8px 0 0">この機能はこれから作ります。できたら、ここから開けるようになります。</p>'}`); },
  featopen:(el,d)=>{ $('.sheet-bg')?.remove(); openNode(d.id); },
  featgo:()=>{ const e=document.getElementById('featq'); UI.featQ=e?e.value:''; render(); }
});
document.addEventListener('toggle',ev=>{ const d=ev.target; if(!d.classList||!d.classList.contains('ftcat')) return; const s=UI.featOpen||(UI.featOpen=new Set()); d.open?s.add(d.dataset.r):s.delete(d.dataset.r); },true);
document.addEventListener('input',ev=>{ const t=ev.target; if(t.id!=='featq'||ev.isComposing) return; UI.featQ=t.value; const q=t.value.trim();
  document.querySelectorAll('.ftrow').forEach(b=>{ const id=b.dataset.id; b.hidden=!!q&&!tsQ(NODES[id].name+' '+featItems(id).join(' '),q); });
  document.querySelectorAll('.ftb2').forEach(g=>{ g.hidden=![...g.querySelectorAll('.ftrow')].some(b=>!b.hidden); });
  document.querySelectorAll('.ftcat').forEach(c=>{ const any=[...c.querySelectorAll('.ftrow')].some(b=>!b.hidden); c.hidden=!any; if(q) c.open=true; }); });
/* 12/18 本人：「機能の一覧を見る」を押したら2択（全機能一覧／おすすめの便利機能）。
   おすすめの中身は本人があとで選ぶ → OSUSUME_FEATS の並び（機能の名前＝NODES の id）を差し替えるだけ。
   おすすめからは、その場で「🏠 ホームに出す」（マイボタンに足す）ができる。 */
const OSUSUME_FEATS=[ /* 仮の6つ（本人が選んだら差し替え） */
  '生活管理/日常管理/ゴミ出し','店・利用施設/近くを探す/近くを探す','私と家族/プライベート/パスワード金庫',
  'おたのしみ/旅行/旅行計画','設定・機能/その他の機能/さらっとメモ（メモの一元管理）','設定・機能/その他の機能/QRコードを読む'];
function vFeatPick(){
  return sub('機能の一覧',`<div class="fpick">
   <button class="setbig" data-go="feats"><span class="em">📋</span><span class="t"><b>全機能一覧を見る</b><small>9つのカテゴリーごとに、全部の機能</small></span><span class="go">›</span></button>
   <button class="setbig" data-go="featosu"><span class="em">⭐</span><span class="t"><b>おすすめの便利機能を見る</b><small>まず使ってほしい機能。その場でホームに出せます</small></span><span class="go">›</span></button></div>`,{crumb:'設定・機能'}); }
function vFeatOsu(){
  const g=S.set.grid||[];
  const L=OSUSUME_FEATS.filter(id=>NODES[id]&&!isOff(id));
  return sub('おすすめの便利機能',`<p class="small muted" style="margin:0 0 8px">「🏠 ホームに出す」を押すと、ホームのマイボタンに入ります。</p>
  <div class="list">${L.map(id=>{ const on=g.indexOf(id)>=0; const d=(featItems(id)[0]||'');
    return `<div class="osurow"><button class="row" data-act="featopen" data-id="${h(id)}"><span class="em">${emojiOf(id)}</span><span class="t"><b>${h(NODES[id].name.replace(/（.*?）/g,''))}</b><span>${h(d)}</span></span><span class="go">›</span></button>
    <button class="mini ${on?'':'edit'}" data-act="osuhome" data-id="${h(id)}">${on?'✓ ホームに出ています（外す）':'🏠 ホームに出す'}</button></div>`; }).join('')}</div>
  <button class="btn plain" data-go="feats" style="width:100%;margin-top:10px">📋 全機能一覧を見る</button>`,{crumb:'設定・機能 › 機能の一覧'}); }
ACTS.osuhome=(el,d)=>{ const g=S.set.grid=S.set.grid||[]; while(g.length<9) g.push(''); const id=d.id; const i=g.indexOf(id);
  if(i>=0){ if(i<9){ toast('メニューの9つの枠に入っています。外すときは「ホームに出すもの」から'); return; } g[i]=''; save(); toast('🏠 ホームから外しました'); render(); return; }
  const f=myFree(); if(f==null){ toast('マイボタンがいっぱいです（9つまで）。「ホームに出すもの」で外してから足してください'); return; }
  g[f]=id; save(); toast('🏠 ホームに出しました'); render(); };
