/* ===== ビジネス（12/5 本人：ホーム画面のデザインだけ先に。中身は準備中で「これができるんだ」と見せる）=====
   配置2〜3種・色の選択と中身は1月。使えるもの（仕事のカレンダー・やること・ビジネス人物帳）はそのまま開く */
const BIZ_TILES=[
  ['📒','営業台帳','chou/eigyo'],
  ['🎙️','会議の録音','voice'],
  ['🗒️','議事録','chou/kaigi'],
  ['🪪','名刺管理','meishi'],
  ['🤝','商談・面談メモ','chou/shodan'],
  ['🧾','経費メモ','chou/keihi'],
  ['✈️','出張計画','trips'],
  ['📅','仕事のカレンダー','cal'],
  ['✅','やること','todo'],
  ['📇','ビジネス人物帳','people'],
];
function bizRoute(x){ return x[2]==='cal'?'cal/'+today().slice(0,7):x[2]==='soon'?'bizsoon/'+encodeURIComponent(x[1]):x[2]; }
/* 本人 12/3・12/5：配置は2〜3種類、色も数種類から選べる（最初は今までと同じ紺・3列） */
const BIZ_COL=[['navy','紺'],['green','深緑'],['beige','ベージュ'],['black','黒']], BIZ_LAY=[['g3','3列'],['g2','大きく2列'],['list','1列']];
const bizCol=()=>S.set.bizColor||'navy', bizLay=()=>S.set.bizLay||'g3';
const bizPick=(k,L,cur)=>`<div class="bzpick">${L.map(([v,n])=>`<button class="${v===cur?'on':''} ${k==='bizColor'?'sw-'+v:''}" data-act="bizset" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
function vBizHome(){
  const t=today(); const now=new Date();
  const work=itemsOn(t,undefined,'home').filter(it=>it.k==='ev').sort((a,b)=>(!a.time-!b.time)||a.time.localeCompare(b.time)).slice(0,5);
  const td=(S.todos||[]).filter(x=>!x.done).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,3);
  const tile=x=>`<button class="bztile ${x[2]==='soon'?'soon':''}" data-go="${bizRoute(x)}"><span class="em">${x[0]}</span><b>${h(x[1])}</b>${x[2]==='soon'?'<i class="bzsoon">準備中</i>':''}</button>`;
  return `<div class="bizhome bzc-${bizCol()} bzl-${bizLay()}">
  <div class="bzhead"><span class="bzbrand"><img src="${BOO_F}" alt="">BOOTIN <em>BUSINESS</em><i class="tkmark">体験版</i></span><span class="bzhr"><button class="ib hb kuro" data-go="kuro"><img src="${charaImg('kuro')}" alt="">聞く</button>${menuBtn()}</span></div>
  <div class="bzhero"><div><span class="bzdate">${jpDate(t)}</span><span class="bzclock" id="clockT">--:--</span></div>${wxMini()}</div>
  <div class="bzsec"><h2>今日の仕事 <button class="bzmore" data-go="day/${t}">1日のカード ›</button></h2>
    ${work.length?`<div class="evs">${work.map(it=>evRow(it,t,true)).join('')}</div>`:'<p class="bzempty">今日の予定はありません。</p>'}
    <div class="bzbtns"><button class="bzbtn" data-go="evnew/${t}">＋ 予定</button><button class="bzbtn" data-go="todo">＋ やること</button><button class="bzbtn" data-act="qmemo">✏️ メモ</button></div></div>
  ${td.length?`<div class="bzsec"><h2>やること <button class="bzmore" data-go="todo">一覧 ›</button></h2>${td.map(x=>todoRow(x)).join('')}</div>`:''}
  <div class="bzsec"><h2>仕事の道具</h2><div class="bzgrid">${typeof fbOn==='function'&&fbOn()?`<button class="bztile" data-go="fb"><span class="em">🏢</span><b>富士防専用</b></button>`:''}${BIZ_TILES.map(tile).join('')}</div>
</div>
  <div class="bzsec"><h2>経済のニュースと、気分転換</h2><div class="nwbtns">${newsLink('📈 日経電子版を開く','https://www.nikkei.com/','btn plain w')}${newsLink('💹 NHKの経済ニュースを開く','https://www3.nhk.or.jp/news/cat05.html','btn plain w')}${newsLink('📰 Yahoo!の経済ニュースを開く',NEWS_Y+'categories/business','btn plain w')}${newsLink('🌍 面白い・不思議なニュースを開く',NEWS_FUSHIGI,'btn plain w')}</div><p class="bzempty">見出しは取り込まず、押すとニュースのサイトが開きます。</p></div>
  <details class="bzsec bzlook" ${UI.bizLook?'open':''}><summary data-act="bizlook">🎨 色と並びを変える</summary><p class="bzempty">色</p>${bizPick('bizColor',BIZ_COL,bizCol())}<p class="bzempty">道具の並び</p>${bizPick('bizLay',BIZ_LAY,bizLay())}</details>
  ${featBig()}${TAIKEN_NOTE}<div class="bzfoot"><button class="bzbtn ghost" data-act="bizoff">🏠 ノーマルへ戻す</button></div>
  </div>`;
}
function vBizSoon(name){
  const x=BIZ_TILES.find(y=>y[1]===name); if(!x) return sub('ビジネス','<p>見つかりませんでした。</p>');
  return sub(x[1],`<div class="junbi">${BOO_IMG}<div><span class="stamp">【準備中】</span></div><p><b>${h(x[3])}</b></p><p style="text-align:left">${h(x[5])}</p></div>
  <div class="btns"><button class="btn plain" data-act="qmemo">✏️ ここに欲しいことをさらっとメモ</button></div>`,{crumb:'ビジネス'});
}
Object.assign(ACTS,{ bizset:(el,d)=>{ S.set[d.k]=d.v; UI.bizLook=true; save(); render(); }, bizlook:el=>{ setTimeout(()=>{ UI.bizLook=el.parentNode.open; },0); }, bizon:()=>{ S.set.mode='biz'; save(); UI.nearOpen=false; go('home'); toast('ビジネスモードにしました'); }, bizoff:()=>{ S.set.mode='normal'; save(); go('home'); toast('ノーマルに戻しました'); } });
