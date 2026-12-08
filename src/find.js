/* 12/4 本人と決めた「お店をネットでさがす」（自分の帳面＝施設帳とは別の柱）
   探し方は3つ：①自由検索 ②カテゴリーから（→場所）③目的から。さがす前に「細かい条件」を足せる。場所が空なら現在地のまわり。
   よく探すカテゴリー・目的は自然に上へ。見つけた店はGoogleマップの「共有」→BOOTINで施設帳へ（share_target）。 */
const FD_PURP0=[['🍱','ランチ','ランチ'],['🍺','飲みに行く','居酒屋'],['☕','ひと休み','カフェ'],['🤒','急に具合が悪い','今やっている病院 診療所'],['🦷','歯が痛い','歯医者'],['💊','薬がほしい','ドラッグストア 薬局'],['💇','髪を切る','美容室 理容室'],['🚗','車の故障','自動車修理'],['⛽','ガソリン','ガソリンスタンド'],['🅿️','車を止めたい','駐車場'],['🏧','お金をおろす','ATM'],['🎁','手みやげ','和菓子 洋菓子'],['♨️','温泉・お風呂','日帰り温泉 銭湯'],['🐶','ペットのこと','動物病院 ペットショップ']];
const FD_COND=['今営業中'];
UI.fdMode=UI.fdMode||'free'; UI.fdOther=UI.fdOther||false; UI.fdW=UI.fdW||''; UI.fdA=UI.fdA||''; UI.fdC=(UI.fdC||[]).filter(c=>c==='今営業中');
function fdPurps(){ const u=S.set.fdUse||{}; const L=FD_PURP0.concat((S.set.fdPurp||[]).map(x=>['⭐',x,x])); return L.slice().sort((a,b)=>(u['p:'+b[1]]||0)-(u['p:'+a[1]]||0)); }
function fdQuery(){ return [UI.fdW,...UI.fdC].filter(Boolean).join(' ').trim(); }
function fdSearchUrl(site){ const w=fdQuery(), a=UI.fdA.trim(), e=encodeURIComponent;
  if(site==='tabelog') return `https://tabelog.com/rst/rstsearch/?sk=${e(UI.fdW)}&sa=${e(a)}`;
  if(site==='hp') return `https://www.google.com/search?q=${e('site:hotpepper.jp '+[UI.fdW,a].filter(Boolean).join(' '))}`;
  return `https://www.google.com/maps/search/?api=1&query=${e(a?w+' '+a:w)}`; } /* 場所が空のとき、Googleマップは現在地のまわりを出す */
function fdGoBox(){ const ok=!!UI.fdW.trim(); const n=plNorm(UI.fdW);
  const hits=n?S.places.filter(p=>plNorm(p.name).includes(n)).slice(0,3):[];
  const wh=UI.fdA.trim()?UI.fdA.trim()+'のまわり':'今いる場所のまわり';
  return `<button class="btn big fdgo" data-act="fdgo">🔍 さがす${ok?`「${h(UI.fdW)}」<small>${h(wh)}${UI.fdC.includes('今営業中')?'・今営業中':''}</small>`:'<small>上に入れるか、下の分類から選ぶ</small>'}</button>
  ${ok?`<div class="fdsub"><span class="small muted">ほかのサイト：</span><button class="mini" data-act="fdgo" data-s="tabelog">食べログ</button><button class="mini" data-act="fdgo" data-s="hp">ホットペッパー</button></div>`:''}
  ${hits.map(p=>`<button class="pldup fdhit" data-go="place/${p.id}">📒 <b>「${h(p.name)}」は帳面にあります</b> ›</button>`).join('')}`; }
/* 12/6 本人S1：タブ3つをやめ1画面に（上に自由検索、下に目的のボタン、カテゴリーはボタン1つで開く）
   S2：細かい条件はGoogleに確実に効く「今営業中」だけ。個室・禁煙などは食べログの絞り込みで。
   S3：「急に具合が悪い」はナビの「近くを探す」へつなぐ */
/* 12/7 本人OK（整理案③）：①何を（欄＋カテゴリーはボタンで開く）②どこで（今いる場所／自宅のまわり／自分で入れる）→ 大きな「Googleマップで見る」。
   名前を打って帳面にあれば「帳面にあります」の札。目的のボタン（S1）はカテゴリーの中へ。具合が悪い（S3）は下の小さなボタンからナビへ */
function vFind(){
  const P=fdPurps().filter(x=>x[1]!=='急に具合が悪い');
  const hist=(S.set.fdHist||[]).slice(0,4); const ha=homeArea(); const hm=[ha.pref,ha.city].filter(Boolean).join('');
  const where=[['','📍 今いる場所'],...(hm?[[hm,'🏠 自宅のまわり']]:[])];
  return sub('店・施設を探す',`${more('<p>ネットの店・施設（知らない所）を探す画面です。自分で登録したお店は「📒 登録したお店」で探してください（ここには混ぜません）。</p><p>①外食〜⑨その他の分類を押すと、中の種類（スーパー・内科・市役所など）が出ます。種類を押してから、すぐ下の「🔍 さがす」を押します。</p><p>上の欄に店の種類か名前（例：居酒屋）を書いて「さがす」を押すだけです。カテゴリーや場所を選んだあとは、すぐ下の大きな「🔍 さがす」を押します。Googleマップが開き、今いる場所のまわりのお店が出ます。</p><p>場所を変えたいときだけ「🏠 自宅のまわり」「✏️ ほかの場所」を押します。</p><p>打った名前が自分の帳面にあれば、緑の「帳面にあります」が出ます。押すとその店のページです。</p><p><b>見つけた店を帳面に入れる</b>：Googleマップでお店を開き「共有」→「BOOTIN」を選ぶと、自動で入って「✅ 施設帳に入れました」と出ます（ホーム画面に入れたBOOTINで使えます）。iPhoneなどで出ないときは「共有」→「コピー」して、登録したお店の「＋ 登録する」の「貼りつけ」に入れてください。</p>','使い方・帳面に入れるには')}
  ${searchBox('fdw','例：居酒屋、ラーメン',UI.fdW,false,'autocomplete="off"','data-act="fdgo"')}
  <div class="chips cwrap fdwh"><span class="small muted">場所：</span>${where.map(([v2,t])=>`<button class="chip" aria-pressed="${UI.fdA===v2&&!UI.fdOther}" data-act="fdwhere" data-a="${h(v2)}">${t}</button>`).join('')}<button class="chip" aria-pressed="${!!UI.fdOther}" data-act="fdother">✏️ ほかの場所</button><button class="chip" aria-pressed="${UI.fdC.includes('今営業中')}" data-act="fdcond" data-c="今営業中">🕒 今営業中</button></div>
  ${UI.fdOther?`<div class="sbrow fdwhere"><input id="fda" type="search" enterkeyhint="search" value="${h(UI.fdA)}" placeholder="駅や町の名前（例：静岡駅）" aria-label="場所を自分で入れる"><button type="button" class="btn sgo" data-act="fdgo">さがす</button></div>`:''}
  <div class="fdgwrap"><h3 class="fdh">何を探しますか？（押すと中身が出ます）</h3>
  ${fdGroups()}</div>
  <div id="fdbox">${fdGoBox()}</div>
  ${hist.length&&!UI.fdW?`<div class="fdhist"><span class="small muted">前にさがした：</span>${hist.map(x=>`<button class="chip" data-act="fdagain" data-w="${h(x.w)}" data-a="${h(x.a||'')}">${h(x.w)}${x.a?'・'+h(x.a):''}</button>`).join('')}</div>`:''}
  <div class="btns"><button class="btn plain" data-go="navi">🤒 具合が悪いときは「近くを探す」</button></div>`,{crumb:'店・利用施設'});
}
/* 12/8 本人：「店・施設を探す」の柱。何を探すかを9つの分類から選ぶ（押すと中の種類が出る）。外食は使う回数が多いので1番目 */
const FD_GROUPS=[
 ['🍽️','外食',[['飲食店',['居酒屋','ランチ','ラーメン','焼肉','寿司','そば・うどん','定食','ファミレス','中華料理','イタリアン','焼き鳥']],['カフェ・バー',['カフェ','喫茶店','スイーツ','パン屋','バー']]]],
 ['🛒','買い物・商業施設',[['スーパー・食料品店',['スーパー','八百屋','精肉店','鮮魚店']],['コンビニ',['コンビニ']],['ドラッグストア',['ドラッグストア']],['ショッピングモール・百貨店',['ショッピングモール','百貨店','家電量販店','衣料品店']],['ホームセンター',['ホームセンター','家具店','園芸店']],['生活サービス・専門店',['美容室','理容室','クリーニング','ペットショップ','靴修理','合鍵']]]],
 ['🏥','医療・福祉施設',[['病院・クリニック',['内科','小児科','歯科','眼科','耳鼻科','皮膚科','整形外科','総合病院']],['調剤薬局',['調剤薬局']],['介護・福祉施設',['デイサービス','老人ホーム','地域包括支援センター']]]],
 ['🎒','教育・子育て施設',[['保育・幼児教育',['保育園','幼稚園','認定こども園']],['学校',['小学校','中学校','高校','大学']],['学習・習い事',['学習塾','英会話教室','スイミングスクール','ピアノ教室']],['児童館・学童保育',['児童館','学童保育']]]],
 ['🏛️','公共・行政・インフラ',[['役所・行政窓口',['市役所','区役所','出張所']],['治安・防災',['警察署','交番','消防署']],['コミュニティ施設',['公民館','地区センター','市民ホール']],['ライフライン',['ゴミ処理施設','水道局']]]],
 ['🏦','金融・郵便・通信',[['金融機関',['銀行','信用金庫','ATM']],['郵便局',['郵便局','ポスト']],['通信',['携帯ショップ']]]],
 ['🚉','交通・移動',[['公共交通',['駅','バス停','フェリー乗り場','タクシー乗り場']],['自動車関連',['ガソリンスタンド','コインパーキング','カーシェア','洗車場','自動車修理']]]],
 ['🎡','文化・スポーツ・娯楽',[['公園・緑地',['公園','総合公園','ドッグラン']],['文化・教養',['図書館','美術館','博物館']],['スポーツ・健康',['スポーツジム','市民プール','体育館']],['レジャー',['映画館','日帰り温泉','銭湯','カラオケ']]]],
 ['🧩','その他',[]]]; /* 12/8 本人：📍は近くを探すと同じなので変えた */
function fdGroups(){ const op=UI.fdG; const u=S.set.plKUse||{};
  const grid=`<div class="fdgrid">${FD_GROUPS.map(([e,t],i)=>`<button class="fdgb" aria-expanded="${op===i}" data-act="fdgrp" data-i="${i}"><span class="n">${'①②③④⑤⑥⑦⑧⑨'[i]}</span><span class="e">${e}</span><b>${h(t)}</b></button>`).join('')}</div>`;
  if(op==null||!FD_GROUPS[op]) return grid;
  const [e,t,secs]=FD_GROUPS[op];
  const chip=w=>`<button class="chip" aria-pressed="${UI.fdW===w}" data-act="fdpick" data-c="${h(w)}">${h(w)}</button>`;
  const body=op===8?`<div class="fdpurps">${fdPurps().filter(x=>x[1]!=='急に具合が悪い').map(([e2,t2,q])=>`<button class="fdp" aria-pressed="${UI.fdW===q}" data-act="fdpick" data-c="${h(q)}" data-p="${h(t2)}"><span>${e2}</span>${h(t2)}</button>`).join('')}<button class="fdp" data-act="fdpadd"><span>＋</span>目的を足す</button></div><p class="small muted" style="margin:4px 0 0">ここにないものは、いちばん上の欄に書いて「さがす」</p>`
    :secs.map(([st,ws])=>`<div class="fdsec"><span class="small muted">${h(st)}</span><div class="chips cwrap">${ws.map(chip).join('')}</div></div>`).join('');
  return grid.replace(`data-i="${op}">`,`data-i="${op}">`)+`<div class="plcatbox fdopen"><h3>${e} ${h(t)}</h3>${body}</div>`; }
function fdUse(k){ const u=S.set.fdUse=S.set.fdUse||{}; u[k]=(u[k]||0)+1; }
Object.assign(ACTS,{
  fdcat:()=>{ UI.fdCat=!UI.fdCat; render(); },
  fdgrp:(el,d)=>{ const i=+d.i; UI.fdG=UI.fdG===i?null:i; render(); setTimeout(()=>{ const o=$('.fdopen'); if(o) o.scrollIntoView({behavior:'smooth',block:'nearest'}); },60); },
  fdwhere:(el,d)=>{ UI.fdA=d.a||''; UI.fdOther=false; render(); },
  fdother:()=>{ UI.fdOther=!UI.fdOther; UI.fdA=''; render(); if(UI.fdOther) setTimeout(()=>$('#fda')&&$('#fda').focus(),50); },
  sgo:(el,d)=>{ const i=$('#'+d.i); if(!i) return; if(!i.value.trim()){ toast('ことばを入れてください'); i.focus(); return; } if(i.form&&i.form.requestSubmit){ i.form.requestSubmit(); return; } i.dispatchEvent(new Event('input',{bubbles:true})); i.blur(); const row=i.closest('.sbrow'); let nx=row&&row.nextElementSibling; if(nx&&nx.classList.contains('shint')) nx=nx.nextElementSibling; if(nx) nx.scrollIntoView({behavior:'smooth',block:'start'}); },
  tofind:(el,d)=>{ UI.fdW=d.q||''; UI.fdCat=false; go('find'); },
  plcatopen:()=>{ UI.plCatOpen=!UI.plCatOpen; render(); },
  fdpick:(el,d)=>{ setTimeout(()=>{ const g=$('#fdbox .fdgo'); if(g) g.scrollIntoView({behavior:'smooth',block:'center'}); },60); UI.fdW=UI.fdW===d.c?'':d.c; if(UI.fdW){ if(d.p) fdUse('p:'+d.p); else { const u=S.set.plKUse=S.set.plKUse||{}; u[d.c]=(u[d.c]||0)+1; } save(); } render(); },
  fdcond:(el,d)=>{ UI.fdC=UI.fdC.includes(d.c)?UI.fdC.filter(x=>x!==d.c):UI.fdC.concat(d.c); render(); },
  fdgo:(el,d)=>{ const wi=$('#fdw'); if(wi) UI.fdW=wi.value; if(!UI.fdW.trim()){ toast('さがすものを入れてください'); wi&&wi.focus(); return; } wi&&wi.blur(); const H=(S.set.fdHist||[]).filter(x=>!(x.w===UI.fdW&&(x.a||'')===UI.fdA)); H.unshift({w:UI.fdW,a:UI.fdA}); S.set.fdHist=H.slice(0,8); save(); window.open(fdSearchUrl(d.s),'_blank','noopener'); },
  fdagain:(el,d)=>{ UI.fdW=d.w; UI.fdA=d.a; render(); },
  fdpadd:()=>{ recEdit({title:'目的を足す',val:{t:''},fields:[{k:'t',label:'目的やさがすもの（例：キャンプ用品、ハンコ屋）',req:1}],save:v=>{ S.set.fdPurp=(S.set.fdPurp||[]).concat(v.t); }}); }
});
document.addEventListener('input',ev=>{ const t=ev.target;
  if(t.id==='fdw'){ UI.fdW=t.value; const b=$('#fdbox'); if(b){ const a=document.activeElement; b.innerHTML=fdGoBox(); a&&a.focus&&a.focus(); } }
  if(t.id==='fda'){ UI.fdA=t.value; const b=$('#fdbox'); if(b) b.innerHTML=fdGoBox(); }
  if(t.id==='pl-name'){ const b=$('#pl-dup'); if(b) b.innerHTML=plDupNote(t.value,t.dataset.self||''); }
});
document.addEventListener('keydown',ev=>{ if(ev.key==='Enter'&&(ev.target.id==='fdw'||ev.target.id==='fda')){ ev.preventDefault(); ACTS.fdgo(ev.target,{}); } });
/* Googleマップなどから「共有」→BOOTIN：施設帳の登録画面に名前・住所・地図のリンクを入れて開く */
/* 12/7 本人：共有で届く文から、名前・住所・電話・地図のリンクを取り出す。
   Googleマップは「店名\n住所\nリンク」「店名」＋リンクだけ「「店名」をGoogle マップで見る」など、版によって形が違うので広く受ける */
function shareClean(l){ return String(l||'').replace(/^[「『"]|[」』"]$/g,'').replace(/^Google ?マップで[「『]?(.+?)[」』]?を見る.*$/,'$1').replace(/^[「『]?(.+?)[」』]?\s*を\s*Google ?マップで(見る|表示).*$/,'$1').replace(/^(Check out|見てみて)[:：]?\s*/i,'').trim(); }
function shareParse(txt,title){ const s=String(txt||''); const urls=s.match(/https?:\/\/\S+/g)||[]; const url=urls.find(u=>/tabelog|maps|goo\.gl|hotpepper|retty/.test(u))||urls[0]||'';
  let lines=s.split(/\n+/).map(x=>urls.reduce((a,u)=>a.replace(u,''),x).trim()).filter(Boolean);
  const isAddr=l=>/[都道府県].*[市区町村郡]|〒\s*\d|^\d{3}-\d{4}|^日本、/.test(l);
  const telM=s.match(/(?:\+81[\s-]?|0)\d{1,4}[\s-]?\d{1,4}[\s-]?\d{3,4}/); const tel=telM?telM[0].replace(/^\+81[\s-]?/,'0').replace(/\s/g,'-'):'';
  const addr=(lines.find(isAddr)||'').replace(/^日本、\s*/,'');
  const tl=/tabelog/.test(url)||/食べログ/.test(s);
  const bad=l=>!l||isAddr(l)||/^(食べログ|Google ?マップ|ホットペッパー)$/.test(l)||(tel&&l.replace(/\s/g,'-').includes(tel))||/^[★☆\d.\s·・()（）]+$/.test(l)||/^https?:/.test(l);
  const t=shareClean(title||''); let name=!bad(t)?t:(lines.map(shareClean).find(l=>!bad(l))||'');
  /* 12/6 本人：食べログの共有は「店名 (駅/ジャンル) - 食べログ」「店名 - 駅/ジャンル [食べログ]」の形。店名だけにする */
  const genre=((name.match(/[（(]([^）)]*)[）)]/)||name.match(/ - ([^\[\]-]+?)\s*\[食べログ\]/)||[])[1]||'').trim();
  name=name.replace(/\s*\[食べログ\]\s*$/,'').replace(/\s*[-|｜]\s*(食べログ|Retty|ホットペッパー.*|Google ?マップ)\s*$/,'').replace(/\s*[（(][^）)]*[）)]\s*$/,'');
  if(tl) name=name.replace(/\s+-\s+[^-]*$/,'');
  return {name:name.trim(),addr:addr.replace(/^〒?\s*\d{3}-\d{4}\s*/,''),tel,hp:url,food:tl||/hotpepper|retty/.test(url),memo:genre}; }
function shareIn(){ try{ const q=new URLSearchParams(location.search); if(!q.has('share')&&!q.has('text')&&!q.has('url')&&!q.has('title')) return false;
  const raw=[q.get('title')||'',q.get('text')||'',q.get('url')||''].filter(Boolean).join('\n');
  const p=shareParse([q.get('text')||'',q.get('url')||''].join('\n'),q.get('title')||''); p.raw=raw;
  S.set.shareLog=[{at:Date.now(),raw}].concat(S.set.shareLog||[]).slice(0,3);
  /* 名前が届かなかったときは、勝手に「名前なし」で入れない。登録画面を開いて名前だけ入れてもらう */
  if(!p.name){ UI.plPrefill=p; save(); stack=['home','places']; history.replaceState(null,'',location.pathname+'#pledit/new'); return true; }
  /* 12/7 本人：共有で選んだら、そのまま施設帳に入れて「入れました」と見せる。同じ名前か同じ地図のリンクがあれば、それを開く（いつも同じ決まりで判定） */
  const nm=plNorm(p.name); let x=S.places.find(o=>plNorm(o.name)===nm||(p.hp&&o.hp===p.hp));
  if(x){ let add=0; if(!x.addr&&p.addr){ x.addr=p.addr; x.pref=x.pref||prefOf(p.addr); x.city=x.city||cityOf(p.addr); add=1; } if(!x.tel&&p.tel){ x.tel=p.tel; add=1; } if(!x.hp&&p.hp){ x.hp=p.hp; add=1; } if(add) save(); UI.shareMsg={id:x.id,dup:1,add}; }
  else { x={id:uid(),log:[],name:p.name,big:[p.food?'食事':'その他'],genre:[],addr:p.addr||'',pref:prefOf(p.addr||''),city:cityOf(p.addr||''),tel:p.tel||'',hp:p.hp||'',hours:'',score:0,often:false,want:true,silver:false};
    if(p.memo) x.log.push({d:ymd(new Date())+'T00:00',text:p.memo});
    S.places.push(x); save(); if(x.addr) geocode(x.addr).then(g=>{ if(g){ x.lat=g.lat; x.lon=g.lon; save(); } }); UI.shareMsg={id:x.id}; }
  UI.shareRaw=raw; shareKeep(); stack=['home','places']; history.replaceState(null,'',location.pathname+'#place/'+x.id); return true; }catch(e){ return false; } }
/* 12/8 本人「共有したのに何とも出ない」：アプリの更新で開き直したとき知らせが消えていた。1回見せるまで残す */
function shareKeep(){ try{ sessionStorage.setItem('bootinShare',JSON.stringify({m:UI.shareMsg,raw:UI.shareRaw||'',at:Date.now()})); }catch(e){} }
function shareRestore(){ try{ const o=JSON.parse(sessionStorage.getItem('bootinShare')||'null'); if(o&&Date.now()-o.at<10*60*1000&&!UI.shareMsg){ UI.shareMsg=o.m; UI.shareRaw=o.raw; } }catch(e){} }
function shareBanner(p){ const m=UI.shareMsg; if(!m||m.id!==p.id) return '';
  const miss=[!p.addr&&'住所',!p.tel&&'電話'].filter(Boolean);
  return `<div class="sharebn ${m.dup?'dup':''}"><b>${m.dup?'📒 このお店は、前に施設帳に入れてあります':'✅ 施設帳に入れました'}</b><span>${m.dup?(m.add?'届いた住所などを書き足しました。':'前に入れたものを開きました。'):'「📒 登録したお店」（施設帳）の一覧のいちばん上に出ます。よく行くなら下の「☆ よく行く店に入れる」も押せます。'}${miss.length?`<br>${miss.join('・')}は届きませんでした。下の「🗺️ MAP」で地図を開いて確かめ、「✏️ 直す」で入れられます。`:''}</span>
  <div class="minis"><button class="mini" data-go="pledit/${p.id}">✏️ 直す</button><button class="mini" data-act="sharebnx">閉じる</button></div>${UI.shareRaw?`<details class="small muted"><summary>届いた文を見る</summary><pre style="white-space:pre-wrap;margin:4px 0">${h(UI.shareRaw)}</pre></details>`:''}</div>`; }
ACTS.sharebnx=()=>{ UI.shareMsg=null; try{ sessionStorage.removeItem('bootinShare'); }catch(e){} render(); };

/* 施設帳・お店の帳の「さがす」と外のサイト（plFindBox は views.js）。12/7 本人：さがすを押したらキーボードを閉じて候補を見せる */
Object.assign(ACTS,{
  plfgo:(el,d)=>{ const i=$('#'+d.i); if(!i) return; if(!i.value.trim()){ toast('名前や種類を入れてください'); i.focus(); return; } UI.plIme=false; plFindUpdate(i); i.blur(); const l=$('#'+d.l); if(l) l.scrollIntoView({behavior:'smooth',block:'start'}); },
  plnet:(el,d)=>{ const q=(d.q||'').trim(); if(!q) return; const e=encodeURIComponent; window.open(d.s==='tabelog'?`https://tabelog.com/rst/rstsearch/?sk=${e(q)}`:d.s==='hp'?`https://www.google.com/search?q=${e('site:hotpepper.jp '+q)}`:`https://www.google.com/maps/search/?api=1&query=${e(q)}`,'_blank','noopener'); }
});
