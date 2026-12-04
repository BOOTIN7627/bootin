/* 12/4 本人：「近くを探す」とは別に、ふつうに探す入口。探し方を選べる（施設帳の「種類で探す／店名で探す」はそのまま）
   ①自分の登録から：種類を選んで点数の高い順など ②ネットで探す：食べログ・Googleマップなどをリンクで開く（費用ゼロ） ③近くを探す */
UI.fdMode=UI.fdMode||'mine'; UI.fdK=''; UI.fdQ=''; UI.fdSort='score'; UI.fdW=''; UI.fdA='';
function fdHome(){ const a=(S.set.home&&S.set.home.addr)||(S.set.me&&S.set.me.addr)||''; return cityOf(a)||prefOf(a)||''; }
function fdList(){
  const q=(UI.fdQ||'').trim(), k=UI.fdK;
  let L=S.places.filter(p=>(!k||(p.genre||[]).includes(k)||(p.big||[]).includes(k))&&(!q||[p.name,p.kana,p.addr,p.city,(p.genre||[]).join(' '),p.memo].join(' ').includes(q)));
  const rec=S.plRecent||[];
  L.sort(UI.fdSort==='name'?(a,b)=>a.name.localeCompare(b.name,'ja'):UI.fdSort==='recent'?(a,b)=>((rec.indexOf(a.id)+1)||999)-((rec.indexOf(b.id)+1)||999):(a,b)=>(b.score||0)-(a.score||0)||a.name.localeCompare(b.name,'ja'));
  if(!L.length) return `<div class="empty">${k||q?`登録したお店に「${h(q||k)}」はありません。<br>上の「🌐 ネットで探す」で探せます。`:'まだ登録したお店がありません。'}</div>`;
  return `<div class="list">${L.map(p=>placeRow(p).replace('<span class="go">',`<span class="small">${stars(p.score)}</span><span class="go">`)).join('')}</div>`;
}
function fdLinks(){
  const w=(UI.fdW||'').trim(), a=(UI.fdA||'').trim(), q=[w,a].filter(Boolean).join(' '), e=encodeURIComponent;
  if(!w) return '<p class="small muted" style="margin:6px 0 0">「なにを」を入れると、探すボタンが出ます。</p>';
  const L=[['🗺️','Googleマップで探す','地図と口コミ',`https://www.google.com/maps/search/?api=1&query=${e(q)}`],
    ['🍽️','食べログで探す','点数・口コミ（飲食店）',`https://tabelog.com/rst/rstsearch/?sk=${e(w)}&sa=${e(a)}`],
    ['🎫','ホットペッパーで探す','クーポン・予約（飲食・美容室）',`https://www.google.com/search?q=${e('site:hotpepper.jp '+q)}`],
    ['🔎','Googleで調べる','ランキング・まとめ記事',`https://www.google.com/search?q=${e(q+' おすすめ')}`]];
  return `<div class="list">${L.map(([em,t,s,u])=>`<a class="row" href="${u}" target="_blank" rel="noopener"><span class="em">${em}</span><span class="t"><b>${t}</b><span>${s}</span></span><span class="go">↗</span></a>`).join('')}</div>`;
}
function vFind(){
  const m=UI.fdMode; const keys=plKeys();
  const chip=(act,v,on)=>`<button class="chip" aria-pressed="${on}" data-act="${act}" data-c="${h(v)}">${h(v)}</button>`;
  const tabs=`<div class="pltabs" role="tablist"><button role="tab" aria-selected="${m==='mine'}" data-act="fdmode" data-c="mine">📒 自分の登録から</button><button role="tab" aria-selected="${m==='net'}" data-act="fdmode" data-c="net">🌐 ネットで探す</button><button role="tab" aria-selected="false" data-go="navi">📍 近くを探す</button></div>`;
  let body;
  if(m==='net'){
    if(!UI.fdA) UI.fdA=fdHome();
    body=`<div class="plsearch"><h3>🌐 ネットで探す</h3>${tabs}
    <p class="small" style="margin:8px 0 4px;font-weight:700"><label for="fdw">なにを</label></p>${searchBox('fdw','例：ラーメン、美容室、店の名前',UI.fdW,false)}
    ${plKeyChips('fdw',UI.fdW)}
    <div class="f"><label for="fda">どこで</label><input id="fda" type="search" value="${h(UI.fdA)}" placeholder="例：梅田、京都市、駅の名前"></div></div>
    <div id="fdlinks">${fdLinks()}</div>`;
  } else {
    const sorts=[['score','⭐ 点数の高い順'],['recent','🕘 最近見た順'],['name','あいうえお順']];
    body=`<div class="plsearch"><h3>📒 自分の登録から探す</h3>${tabs}
    ${searchBox('fdq','店の名前・地名・メモのことば',UI.fdQ,false)}
    ${plKeyChips('fdk',UI.fdK)}${UI.fdK?`<button class="mini" data-act="fdk" data-c="">✕ 「${h(UI.fdK)}」をやめて全部を見る</button>`:''}
    <div class="chips cwrap">${sorts.map(([v,t])=>`<button class="chip" aria-pressed="${UI.fdSort===v}" data-act="fdsort" data-c="${v}">${t}</button>`).join('')}</div></div>
    <div id="fdlist">${fdList()}</div>`;
  }
  return sub('お店を探す',`${more('<p>探し方を3つから選べます。</p><ul><li><b>📒 自分の登録から</b>：施設帳に登録したお店を、種類で選んで点数の高い順などに並べます。点数は、お店のページの「直す」で10点満点で付けられます。</li><li><b>🌐 ネットで探す</b>：Googleマップ・食べログなどのサイトが開きます。よかったお店は「＋ 場所を登録」で施設帳に入れておくと、次から「自分の登録から」で出ます。</li><li><b>📍 近くを探す</b>：今いる場所の近くを地図で探します。</li></ul>')}${body}
  <div class="btns"><button class="btn plain" data-go="places">施設帳を開く</button><button class="btn" data-go="pledit/new">＋ 場所を登録</button></div>`,{crumb:'店・利用施設'});
}
function plCount(k){ if(!k) return; const u=S.set.plKUse=S.set.plKUse||{}; u[k]=(u[k]||0)+1; save(); }
Object.assign(ACTS,{
  fdmode:(el,d)=>{ UI.fdMode=d.c; render(); },
  fdk:(el,d)=>{ UI.fdK=UI.fdK===d.c?'':d.c; plCount(UI.fdK); render(); },
  fdsort:(el,d)=>{ UI.fdSort=d.c; render(); },
  fdw:(el,d)=>{ UI.fdW=d.c; plCount(d.c); render(); }
});
document.addEventListener('input',ev=>{ const t=ev.target;
  if(t.id==='fdq'){ UI.fdQ=t.value; const b=$('#fdlist'); if(b) b.innerHTML=fdList(); }
  if(t.id==='fdw'||t.id==='fda'){ UI[t.id==='fdw'?'fdW':'fdA']=t.value; const b=$('#fdlinks'); if(b) b.innerHTML=fdLinks(); }
});
