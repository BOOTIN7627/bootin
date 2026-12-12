/* ===== 心理テスト・どうぶつ占い（本人 12/8「ゲームに心理テスト系・動物占い的なものを数種類」）=====
   中身はすべてBOOTINのオリジナル（よその本やサイトの写しではない）。あそびなので当たり外れは気にしない、と画面にも書く。
   どうぶつ占いは生年月日から独自の計算で12のどうぶつに分ける（市販の「動物占い」の分け方とは別物）。 */
const SHINRI=[
 {id:'mori',em:'🏠',t:'森の中の小さな家',q:'森の中を歩いていると、小さな家を見つけました。そっと扉を開けると、最初に目に入ったのは何ですか？',
  a:[['あたたかい暖炉','今いちばん欲しいのは「安心」です。がんばりすぎていませんか？　今週は早めに休む日を1日つくると、気持ちが軽くなります。'],
     ['ごちそうの並んだテーブル','今いちばん欲しいのは「楽しい時間」です。気の合う人と、おいしい物を食べに行くと運が開けます。'],
     ['大きな本棚','今いちばん欲しいのは「新しい知識」です。前から気になっていたことを、ひとつ調べてみると良いことがあります。'],
     ['窓の外の景色','今いちばん欲しいのは「自由」です。いつもと違う道を通ったり、少し遠くへ出かけたりすると気分が晴れます。']]},
 {id:'shima',em:'🏝️',t:'無人島にひとつだけ',q:'無人島で3日間すごすことになりました。持っていけるのはひとつだけ。どれにしますか？',
  a:[['ナイフ','あなたが大切にしているのは「自分の力」。困ったときも自分で道を切り開く頼もしい人です。たまには人に頼ってもいいんですよ。'],
     ['毛布','あなたが大切にしているのは「くつろぎ」。まわりの人をほっとさせる、やさしい空気を持っています。'],
     ['手紙を書くノート','あなたが大切にしているのは「人とのつながり」。しばらく話していない人に連絡すると、うれしい知らせが来るかも。'],
     ['釣りざお','あなたが大切にしているのは「工夫」。ある物で楽しめる、知恵のある人です。身近な所に小さな幸せが見つかります。']]},
 {id:'bento',em:'🍱',t:'ぶーちんのお弁当',q:'ぶーちんがお弁当を作ってくれました。最初に食べるおかずはどれですか？',
  a:[['たまご焼き','人付き合いは「まずは安心から」のタイプ。いつもの仲間を大切にします。そのまじめさに、まわりはいつも助けられています。'],
     ['からあげ','人付き合いは「好きなものは好き」のタイプ。気持ちをまっすぐ伝えられるので、あなたといると元気になる人が多いはず。'],
     ['ブロッコリー','人付き合いは「相手を先に」のタイプ。気配り上手ですが、自分の気持ちもときどき口に出してみましょう。'],
     ['梅干し','人付き合いは「じっくり」のタイプ。すぐには打ちとけなくても、一度仲良くなると長く続く深い関係を作れます。']]},
 {id:'niji',em:'🌈',t:'雨上がりの空',q:'雨が上がって空を見上げると、何が見えましたか？',
  a:[['大きなにじ','これから来るのは「うれしい知らせ」。待っていた返事やお誘いが届きそうです。'],
     ['飛んでいく鳥','これから来るのは「新しい出会い」。初めての場所や集まりに、思い切って顔を出してみましょう。'],
     ['光る水たまり','これから来るのは「小さなごほうび」。がんばってきたことが、思わぬ形でほめられそうです。'],
     ['まだ残っている雲','これから来るのは「ひと休みの時間」。あせらずに準備をしておくと、次の晴れ間で大きく伸びます。']]},
 {id:'kagi',em:'🔑',t:'なくした鍵',q:'家の鍵が見つかりません。まず、どこを探しますか？',
  a:[['かばんの中','あなたは「順番を守る」しっかり者。計画どおりに進めるのが得意です。今月は予定を書き出すと物事がうまく回ります。'],
     ['上着のポケット','あなたは「すぐ動く」行動派。思い立ったらすぐ動けるのが強みです。迷ったら、まずやってみて正解です。'],
     ['玄関のまわり','あなたは「落ち着いて考える」タイプ。あわてずに振り返る力があります。大事な決め事は、ひと晩おくと良い答えが出ます。'],
     ['家族に聞く','あなたは「人を頼れる」上手な人。ひとりで抱えないのは立派な才能です。今週は人からのひと言がヒントになります。']]}
];
const DOBUTSU=[
 ['🐘','ゾウ','どっしり構えた、頼れる人。決めたことは最後までやり通します。','ゆっくりでも確かな一歩を','みどり'],
 ['🦊','キツネ','頭の回転が速い、気のきく人。場の空気を読むのが上手です。','ひらめきを人に話してみて','オレンジ'],
 ['🐢','カメ','あせらず、こつこつ型。長く続けることで大きな実を結びます。','今日の小さな続きが宝物','こげちゃ'],
 ['🦁','ライオン','みんなを引っぱる、親分肌。困った人をほうっておけません。','たまには人に任せてみて','金色'],
 ['🐧','ペンギン','まじめで、仲間思い。集まりの中で力を出せる人です。','声をかけると輪が広がる','水色'],
 ['🐿️','リス','好奇心いっぱいの働き者。小さな楽しみを見つけるのが得意です。','気になった物は手に取って','くり色'],
 ['🦉','フクロウ','物知りで、落ち着いた相談役。人の話をよく聞けます。','聞いた話が自分の助けに','むらさき'],
 ['🐬','イルカ','明るく人なつっこい。まわりを笑顔にする力があります。','楽しいことは分け合って','青'],
 ['🐻','クマ','おおらかで、やさしい力持ち。いざというとき頼りにされます。','よく食べて、よく休んで','茶色'],
 ['🐇','ウサギ','細やかで、気配り上手。ちょっとした変化にすぐ気づきます。','気づいたことを言葉にして','ピンク'],
 ['🦅','タカ','目標に向かってまっすぐ。決めたら早い、行動の人です。','遠くを見て、近くも大切に','銀色'],
 ['🐼','パンダ','マイペースで、いるだけで場がなごむ人。人に好かれます。','自分のペースが一番の近道','白']
];
function dbIdx(bd){ const d=String(bd).replace(/\D/g,''); if(d.length<8) return -1; let s=0; for(const c of d) s+=+c; return (s*7+(+d.slice(4,6))*3+(+d.slice(6,8)))%12; }
function vShinri(id){
  if(id==='dobutsu') return vDobutsu();
  const T=SHINRI.find(x=>x.id===id);
  if(!T){ UI.shinri=null; UI.dbShow=false; } if(!T) return sub('心理テスト・占い',`${sayBoo('ちょっとした心理テストと占いだよ。どれも、ぼくたちのオリジナル。あそびだから、当たっても外れても気にしないでね。')}
    <div class="list">${SHINRI.map(x=>`<button class="row" data-go="shinri/${x.id}"><span class="em">${x.em}</span><span class="t"><b>${h(x.t)}</b><span>4つから1つ選ぶ心理テスト</span></span><span class="go">›</span></button>`).join('')}
    <button class="row" data-go="shinri/dobutsu"><span class="em">🐾</span><span class="t"><b>BOOTIN どうぶつ占い</b><span>生年月日から、あなたのどうぶつを出します</span></span><span class="go">›</span></button></div>`,{crumb:'おたのしみ › ゲーム'});
  const pick=UI.shinri&&UI.shinri[0]===id?UI.shinri[1]:-1;
  if(pick<0) return sub(T.t,`<div class="sec shq"><div class="shem">${T.em}</div><p class="shqt">${h(T.q)}</p>
    <div class="shans">${T.a.map((a,i)=>`<button class="btn plain" data-act="shpick" data-id="${id}" data-i="${i}">${h(a[0])}</button>`).join('')}</div></div>`,{crumb:'おたのしみ › 心理テスト・占い'});
  const a=T.a[pick], nx=SHINRI[(SHINRI.indexOf(T)+1)%SHINRI.length];
  return sub(T.t,`<div class="sec shres"><p class="small muted" style="margin:0">あなたが選んだのは「${h(a[0])}」</p><div class="shem">${T.em}</div><p class="shrt">${h(a[1])}</p>
    <p class="small muted" style="margin:6px 0 0">※ あそびの心理テストです。</p></div>
    <div class="btns"><button class="btn" data-go="shinri/${nx.id}">次のテスト「${h(nx.t)}」</button><button class="btn plain" data-act="shpick" data-id="${id}" data-i="-1">もう一度</button><button class="btn plain" data-go="shinri">一覧へ</button></div>`,{crumb:'おたのしみ › 心理テスト・占い'});
}
function vDobutsu(){
  const bd=UI.dbBd||((S.set.me||{}).bday)||''; const i=UI.dbShow?dbIdx(bd):-1;
  const form=`<form data-form="dobutsu" class="sec"><div class="f"><label for="db-bd">生年月日</label><input id="db-bd" name="bd" type="date" value="${h(bd)}" required></div><button class="btn">占う</button>${(S.set.me||{}).bday?'<p class="small muted" style="margin:6px 0 0">「私のこと」の生年月日を入れてあります。家族や友だちの日付に変えても占えます。</p>':''}</form>`;
  if(i<0) return sub('BOOTIN どうぶつ占い',`${sayBoo('生年月日を入れると、あなたに近いどうぶつが出るよ。BOOTINのオリジナル占いだよ。')}${form}`,{crumb:'おたのしみ › 心理テスト・占い'});
  const D=DOBUTSU[i]; const t=today(); const lucky=DOBUTSU[(i+dbIdx(t))%12];
  return sub('BOOTIN どうぶつ占い',`<div class="sec shres"><p class="small muted" style="margin:0">${h(bd.replace(/-/g,'/'))} 生まれのあなたは…</p><div class="shem big">${D[0]}</div><h2 style="margin:0">${h(D[1])}タイプ</h2>
    <p class="shrt">${h(D[2])}</p><dl class="kv"><dt>ひとこと</dt><dd>${h(D[3])}</dd><dt>ラッキーカラー</dt><dd>${h(D[4])}</dd><dt>今日の相性</dt><dd>${lucky[0]} ${h(lucky[1])}タイプの人</dd></dl>
    <p class="small muted" style="margin:6px 0 0">※ あそびの占いです。</p></div>
    <div class="btns"><button class="btn plain" data-act="dbagain">ほかの日付で占う</button><button class="btn plain" data-go="shinri">一覧へ</button></div>`,{crumb:'おたのしみ › 心理テスト・占い'});
}
FORMS.dobutsu=(f,fd)=>{ UI.dbBd=String(fd.get('bd')||''); UI.dbShow=dbIdx(UI.dbBd)>=0; if(!UI.dbShow) toast('生年月日を入れてください'); render(); window.scrollTo(0,0); };
Object.assign(ACTS,{
  shpick:(el,d)=>{ UI.shinri=[d.id,+d.i]; render(); window.scrollTo(0,0); },
  dbagain:()=>{ UI.dbShow=false; render(); }
});
