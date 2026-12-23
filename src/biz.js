/* ===== ビジネス（12/5 本人：ホーム画面のデザインだけ先に。中身は準備中で「これができるんだ」と見せる）=====
   配置2〜3種・色の選択と中身は1月。使えるもの（仕事のカレンダー・やること・ビジネス人物帳）はそのまま開く */
const BIZ_TILES=[
  ['📒','営業台帳','soon','相手の会社と人・案件・見積・受注を1か所で','1月','取引先（組織と人・決定権者の印）、案件ごとの段階、見積の回数と金額、受注金額と条件、折衝の経緯をまとめて記録します。次の一手はカレンダーとやることへ自動で入ります。'],
  ['🎙️','会議レコーダー','soon','録音して、議事録の形にまとめる','1月','会議や打ち合わせを録音し、文字にして、決まったこと・宿題・次回の予定に分けた議事録の下書きを作ります。'],
  ['🪪','名刺読み取り','soon','撮るだけで人物帳に登録','1月','名刺をカメラで撮ると、会社名・名前・役職・電話・メールを読み取って、ビジネス人物帳に入れます。'],
  ['🤝','商談・面談メモ','soon','会った日・話した内容・次の約束','1月','いつ誰と会って何を話したか、次に何をするかを、相手ごとに時系列で残します。営業台帳とつながります。'],
  ['🧾','経費メモ','soon','領収書を撮って、月ごとに集計','1月','領収書を撮っておくと、日付・金額・用途を一覧にし、月ごとに合計します。精算のときに見せられます。'],
  ['✈️','出張計画','soon','行き先・移動・宿・持ち物を1枚に','1月','出張の日程、新幹線や飛行機、宿、訪問先、持ち物をまとめ、当日は順番に案内します。'],
  ['📅','仕事のカレンダー','cal','仕事の予定だけを見る',''],
  ['✅','やること','todo','締め切りのある仕事を順に',''],
  ['📇','ビジネス人物帳','people','顔と名前・会社・役職',''],
];
function bizRoute(x){ return x[2]==='cal'?'cal/'+today().slice(0,7):x[2]==='soon'?'bizsoon/'+encodeURIComponent(x[1]):x[2]; }
function vBizHome(){
  const t=today(); const now=new Date();
  const work=itemsOn(t,undefined,'home').filter(it=>it.k==='ev').sort((a,b)=>(!a.time-!b.time)||a.time.localeCompare(b.time)).slice(0,5);
  const td=(S.todos||[]).filter(x=>!x.done).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,3);
  const tile=x=>`<button class="bztile ${x[2]==='soon'?'soon':''}" data-go="${bizRoute(x)}"><span class="em">${x[0]}</span><b>${h(x[1])}</b>${x[2]==='soon'?'<i class="bzsoon">準備中</i>':''}</button>`;
  return `<div class="bizhome">
  <div class="bzhead"><span class="bzbrand"><img src="${BOO_F}" alt="">BOOTIN <em>BUSINESS</em><i class="tkmark">体験版</i></span><span class="bzhr"><button class="ib hb kuro" data-go="kuro"><img src="${charaImg('kuro')}" alt="">聞く</button>${menuBtn()}</span></div>
  <div class="bzhero"><div><span class="bzdate">${jpDate(t)}</span><span class="bzclock" id="clockT">--:--</span></div>${wxMini()}</div>
  <div class="bzsec"><h2>今日の仕事 <button class="bzmore" data-go="day/${t}">1日のカード ›</button></h2>
    ${work.length?`<div class="evs">${work.map(it=>evRow(it,t,true)).join('')}</div>`:'<p class="bzempty">今日の予定はありません。</p>'}
    <div class="bzbtns"><button class="bzbtn" data-go="evnew/${t}">＋ 予定</button><button class="bzbtn" data-go="todo">＋ やること</button><button class="bzbtn" data-act="qmemo">✏️ メモ</button></div></div>
  ${td.length?`<div class="bzsec"><h2>やること <button class="bzmore" data-go="todo">一覧 ›</button></h2>${td.map(x=>todoRow(x)).join('')}</div>`:''}
  <div class="bzsec"><h2>仕事の道具</h2><div class="bzgrid">${typeof fbOn==='function'&&fbOn()?`<button class="bztile" data-go="fb"><span class="em">🏢</span><b>富士防専用</b></button>`:''}${BIZ_TILES.map(tile).join('')}</div>
    <p class="bzempty" style="margin-top:8px">「準備中」の道具は、押すと何ができるようになるかが見られます。</p></div>
  ${featBig()}${TAIKEN_NOTE}<div class="bzfoot"><button class="bzbtn ghost" data-act="bizoff">🏠 ノーマルへ戻す</button></div>
  </div>`;
}
function vBizSoon(name){
  const x=BIZ_TILES.find(y=>y[1]===name); if(!x) return sub('ビジネス','<p>見つかりませんでした。</p>');
  return sub(x[1],`<div class="junbi">${BOO_IMG}<div><span class="stamp">【準備中】</span></div><p><b>${h(x[3])}</b></p><p style="text-align:left">${h(x[5])}</p></div>
  <div class="btns"><button class="btn plain" data-act="qmemo">✏️ ここに欲しいことをさらっとメモ</button></div>`,{crumb:'ビジネス'});
}
Object.assign(ACTS,{ bizon:()=>{ S.set.mode='biz'; save(); UI.nearOpen=false; go('home'); toast('ビジネスモードにしました'); }, bizoff:()=>{ S.set.mode='normal'; save(); go('home'); toast('ノーマルに戻しました'); } });
