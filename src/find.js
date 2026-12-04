/* 12/4 本人と決めた「お店をネットでさがす」（自分の帳面＝施設帳とは別の柱）
   探し方は3つ：①自由検索 ②カテゴリーから（→場所）③目的から。さがす前に「細かい条件」を足せる。場所が空なら現在地のまわり。
   よく探すカテゴリー・目的は自然に上へ。見つけた店はGoogleマップの「共有」→BOOTINで施設帳へ（share_target）。 */
const FD_PURP0=[['🍱','ランチ','ランチ'],['🍺','飲みに行く','居酒屋'],['☕','ひと休み','カフェ'],['🤒','急に具合が悪い','今やっている病院 診療所'],['🦷','歯が痛い','歯医者'],['💊','薬がほしい','ドラッグストア 薬局'],['💇','髪を切る','美容室 理容室'],['🚗','車の故障','自動車修理'],['⛽','ガソリン','ガソリンスタンド'],['🅿️','車を止めたい','駐車場'],['🏧','お金をおろす','ATM'],['🎁','手みやげ','和菓子 洋菓子'],['♨️','温泉・お風呂','日帰り温泉 銭湯'],['🐶','ペットのこと','動物病院 ペットショップ']];
const FD_COND=['今営業中','駐車場あり','子連れOK','個室','禁煙','車いすOK','予約できる','安い'];
UI.fdMode=UI.fdMode||'free'; UI.fdW=UI.fdW||''; UI.fdA=UI.fdA||''; UI.fdC=UI.fdC||[];
function fdPurps(){ const u=S.set.fdUse||{}; const L=FD_PURP0.concat((S.set.fdPurp||[]).map(x=>['⭐',x,x])); return L.slice().sort((a,b)=>(u['p:'+b[1]]||0)-(u['p:'+a[1]]||0)); }
function fdQuery(){ return [UI.fdW,...UI.fdC].filter(Boolean).join(' ').trim(); }
function fdSearchUrl(site){ const w=fdQuery(), a=UI.fdA.trim(), e=encodeURIComponent;
  if(site==='tabelog') return `https://tabelog.com/rst/rstsearch/?sk=${e(UI.fdW)}&sa=${e(a)}`;
  if(site==='hp') return `https://www.google.com/search?q=${e('site:hotpepper.jp '+[UI.fdW,a].filter(Boolean).join(' '))}`;
  return `https://www.google.com/maps/search/?api=1&query=${e(a?w+' '+a:w)}`; } /* 場所が空のとき、Googleマップは現在地のまわりを出す */
function fdGoBox(){ const ok=!!UI.fdW.trim();
  return `<div class="fdwhere"><label class="lb" for="fda">場所</label><input id="fda" type="search" value="${h(UI.fdA)}" placeholder="空なら現在地（例：静岡駅の近く）"></div>
  <details class="fdcond" ${UI.fdC.length?'open':''}><summary>細かい条件${UI.fdC.length?`（${UI.fdC.length}）`:''}</summary><div class="chips cwrap">${FD_COND.map(c=>`<button class="chip" aria-pressed="${UI.fdC.includes(c)}" data-act="fdcond" data-c="${c}">${c}</button>`).join('')}</div><p class="small muted" style="margin:2px 0 0">条件はGoogleの検索に足します。合うかどうかはGoogleの情報しだいです。</p></details>
  <button class="btn big fdgo" data-act="fdgo" ${ok?'':'disabled'}>🔍 さがす${ok?`「${h(UI.fdW)}」`:''}</button>
  <div class="fdsub">${ok?`<button class="mini" data-act="fdgo" data-s="tabelog">食べログで見る</button><button class="mini" data-act="fdgo" data-s="hp">ホットペッパーで見る</button>`:'<span class="small muted">さがすものを決めると押せます</span>'}</div>`; }
function vFind(){
  const m=UI.fdMode; const tab=(k,t)=>`<button role="tab" aria-selected="${m===k}" data-act="fdmode" data-c="${k}">${t}</button>`;
  let top='';
  if(m==='free') top=searchBox('fdw','店の名前・種類など（例：ラーメン）',UI.fdW,false);
  else if(m==='cat') top=plKeyChips('fdpick',UI.fdW);
  else { const P=fdPurps(); top=`<div class="fdpurps">${P.map(([e,t,q])=>`<button class="fdp" aria-pressed="${UI.fdW===q}" data-act="fdpick" data-c="${h(q)}" data-p="${h(t)}"><span>${e}</span>${h(t)}</button>`).join('')}<button class="fdp" data-act="fdpadd"><span>＋</span>目的を足す</button></div>`; }
  const hist=(S.set.fdHist||[]).slice(0,4);
  return sub('お店をネットでさがす',`<div class="plsearch"><div class="pltabs" role="tablist">${tab('free','自由検索')}${tab('cat','カテゴリー')}${tab('purp','目的から')}</div>
  ${top}${hist.length&&!UI.fdW?`<div class="fdhist"><span class="small muted">前の検索：</span>${hist.map(x=>`<button class="chip" data-act="fdagain" data-w="${h(x.w)}" data-a="${h(x.a||'')}">${h(x.w)}${x.a?'・'+h(x.a):''}</button>`).join('')}</div>`:''}
  <div id="fdbox">${fdGoBox()}</div></div>
  ${more('<p>ネットのお店をさがします。自分で登録したお店は「施設帳」で探してください（ここには混ぜません）。</p><p><b>見つけた店を施設帳に入れる</b>：Googleマップでお店を開き「共有」→「BOOTIN」を選ぶと、名前・住所・地図が入った登録画面が開きます（ホーム画面に入れたBOOTINで使えます）。iPhoneなどで出ないときは、「共有」→「コピー」してから施設帳の「＋ 場所を登録」の「貼りつけ」に入れてください。</p>','使い方・施設帳に入れるには')}
  <div class="btns"><button class="btn plain" data-go="places">施設帳（自分の帳面）を開く</button></div>`,{crumb:'店・利用施設'});
}
function fdUse(k){ const u=S.set.fdUse=S.set.fdUse||{}; u[k]=(u[k]||0)+1; }
Object.assign(ACTS,{
  fdmode:(el,d)=>{ UI.fdMode=d.c; UI.fdW=''; render(); if(d.c==='free') setTimeout(()=>{const q=$('#fdw'); if(q) q.focus();},50); },
  fdpick:(el,d)=>{ UI.fdW=UI.fdW===d.c?'':d.c; if(UI.fdW){ if(d.p) fdUse('p:'+d.p); else { const u=S.set.plKUse=S.set.plKUse||{}; u[d.c]=(u[d.c]||0)+1; } save(); } render(); },
  fdcond:(el,d)=>{ UI.fdC=UI.fdC.includes(d.c)?UI.fdC.filter(x=>x!==d.c):UI.fdC.concat(d.c); $('#fdbox').innerHTML=fdGoBox(); },
  fdgo:(el,d)=>{ if(!UI.fdW.trim()) return; const H=(S.set.fdHist||[]).filter(x=>!(x.w===UI.fdW&&(x.a||'')===UI.fdA)); H.unshift({w:UI.fdW,a:UI.fdA}); S.set.fdHist=H.slice(0,8); save(); window.open(fdSearchUrl(d.s),'_blank','noopener'); },
  fdagain:(el,d)=>{ UI.fdMode='free'; UI.fdW=d.w; UI.fdA=d.a; render(); },
  fdpadd:()=>{ recEdit({title:'目的を足す',val:{t:''},fields:[{k:'t',label:'目的やさがすもの（例：キャンプ用品、ハンコ屋）',req:1}],save:v=>{ S.set.fdPurp=(S.set.fdPurp||[]).concat(v.t); }}); }
});
document.addEventListener('input',ev=>{ const t=ev.target;
  if(t.id==='fdw'){ UI.fdW=t.value; const b=$('#fdbox'); if(b){ const a=document.activeElement; b.innerHTML=fdGoBox(); a&&a.focus&&a.focus(); } }
  if(t.id==='fda'){ UI.fdA=t.value; }
});
document.addEventListener('keydown',ev=>{ if(ev.key==='Enter'&&(ev.target.id==='fdw'||ev.target.id==='fda')){ ev.preventDefault(); ACTS.fdgo(ev.target,{}); } });
/* Googleマップなどから「共有」→BOOTIN：施設帳の登録画面に名前・住所・地図のリンクを入れて開く */
function shareParse(txt){ const s=String(txt||''); const url=(s.match(/https?:\/\/\S+/)||[''])[0]; const lines=s.replace(url,'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const addr=lines.find(l=>/[都道府県].*[市区町村]|〒|\d+-\d+/.test(l))||''; const name=lines.find(l=>l!==addr)||''; return {name,addr:addr.replace(/^〒?\d{3}-\d{4}\s*/,''),hp:url}; }
function shareIn(){ try{ const q=new URLSearchParams(location.search); if(!q.has('share')&&!q.has('text')&&!q.has('url')&&!q.has('title')) return false; const p=shareParse([q.get('title')||'',q.get('text')||'',q.get('url')||''].join('\n'));
  UI.plPrefill=p; history.replaceState(null,'',location.pathname+'#pledit/new'); return true; }catch(e){ return false; } }
