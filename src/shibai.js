/* 使い方説明の動画（本人 1/2 に「紙芝居」から改名。本人 12/6 決定・約束は1月）：5分ほど。ぶーちんとエンちんが吹き出しで話し、画面の見本を指さす。声はスマホの読み上げ。章に分ける。
   最初の1回だけ自動で流すかは本人に確かめてから（今は「使い方の説明」から開く）。内容は説明書に書いてある事だけ。 */
const SB_TOP=['🐷 BOOTIN','🐈‍⬛ クロにゃんに聞く','≡ メニュー'], SB_BAND=['🔍 検索','🗓️ 1日カード','📅 カレンダー','🧭 ナビ','✏️ メモ','⚙️ 設定'];
const SB_HOME=['🕘 時計・天気','🔲 ボタン','🔎 近くを探す','📅 小さいカレンダー','💾 バックアップ','✉️ お便り'];
function sbCats(){ return ROOTS.slice(0,9).map(id=>`${emojiOf(id)} ${shortName(id)}`); }
/* [章, [ [話す人, せりふ, 見本のますの並び, 指す番号（-1は無し）, 開いてみる先] ]] */
function sbBook(){ const c=sbCats(); return [
 ['どんなアプリ？',[
  ['boo','こんにちは、ぶーちんです。これから5分ほどで、BOOTINの使い方を紹介するね。',['🐷 BOOTIN'],-1],
  ['en','エンちんよ。予定、お店、道案内、天気、メモ、健康、お金。暮らしのことを1つにまとめたアプリなの。',['📅 予定','🏪 お店','🧭 道案内','🌤️ 天気','✏️ メモ','💰 お金'],-1],
  ['boo','いっぱいあるから、むずかしそう…。',['📅 予定','🏪 お店','🧭 道案内','🌤️ 天気','✏️ メモ','💰 お金'],-1],
  ['en','全部使わなくていいの。自分に要るものだけ、ホームに置けばいいのよ。',['📅 予定','✏️ メモ','🌤️ 天気'],-1],
  ['en','入れた予定やメモは、あなたのスマホの中にしまわれます。ほかの人には見えません。',['📱 あなたのスマホ','🔒 中にしまう'],1]]],
 ['ホームの見方',[
  ['en','いちばん上の右に「クロにゃんに聞く」。使い方が分からない時は、ここで聞いてね。',SB_TOP,1,'kuro',['home',127,21,136,40]],
  ['en','となりの「メニュー」を押すと、全部の機能がカテゴリーで並びます。',SB_TOP,2,'',['home',271,14,73,53]],
  ['boo','真ん中には、自分で選んだボタンが並ぶんだよ。',SB_HOME,1,'',['home',16,266,328,190]],
  ['en','日付と時計の近くの天気を押すと、くわしい天気が開きます。',SB_HOME,0,'weather',['home',16,205,151,53]],
  ['en','下の帯の6つは、どの画面でもすぐ使えます。',SB_BAND,-1,'',['home',3,659,354,58]],
  ['boo','迷ったら、「ホーム」のおうちの印を押せば戻れるよ。',['← もどる','🏠 ホーム'],1,'',['day',267,14,77,40]],
  ['en','ホームの形は、ノーマル、字の大きいシルバー、ジュニア、ビジネスから選べます。',['ノーマル','シルバー','ジュニア','ビジネス'],1,'node/設定・機能',['modeset',16,160,328,328]],
  ['en','見た目の色や雰囲気は「デザインモード」で変えられます。',['🎨 デザインモード'],0,'',['home',227,205,117,53]]]],
 ['9つのカテゴリー',[
  ['en','機能は9つのカテゴリーに分かれています。順に紹介するわね。',c,-1],
  ['en','まず、私と家族。自分のことや家族のこと、大切な控えをしまいます。',c,0],
  ['en','健康では、血圧や体重の記録、お薬、通院の予定が使えます。',c,1],
  ['boo','生活管理には、カレンダーやゴミの日、家計簿があるよ。',c,2],
  ['en','交友・アドレスは、人物帳。電話や住所、誕生日を入れられます。',c,3],
  ['en','店・利用施設では、自分のお店の帳面や、近くを探すことができます。',c,4],
  ['boo','おたのしみは、旅行の計画やゲーム、ぼくの劇場もあるよ！',c,5],
  ['en','ニュースと知識、ビジネス、そして設定と機能。これで9つです。',c,8]]],
 ['よく使う機能',[
  ['en','予定は、カレンダーを開いて「予定を入れる」。最後に「登録する」を押します。',['📅 カレンダー','＋ 予定を入れる','登録する'],1,'cal/'+today().slice(0,7)],
  ['boo','「1日のカード」を見れば、今日のことがまとめて分かるんだ。',['🗓️ 1日のカード','予定','ゴミの日','お薬'],0,'day/'+today()],
  ['en','字を打つのが大変な時は、欄の横のマイクを押して話すと文字になります。',['✏️ メモ','🎤 話して入力'],1,'memo'],
  ['en','Androidなら、Googleマップでお店を開いて「共有」からBOOTINを選ぶと、施設帳に入ります。',['🗺️ マップ','📤 共有','🐷 BOOTIN'],2],
  ['boo','出先でトイレやコンビニを探す時は「近くを探す」が便利だよ。',['🔎 近くを探す','🚻 トイレ','🏪 コンビニ','⛽ ガソリン'],0],
  ['en','パスワードのおぼえ書きは、暗証番号で鍵をかける「金庫」にしまいます。',['🔐 金庫'],0,'vault']]],
 ['できないこと',[
  ['en','大事なことを先に言うわね。BOOTINを閉じている間は、お知らせの音は鳴りません。',['📱 閉じている','🔕 鳴らない'],1],
  ['en','忘れてはいけない時刻は、スマホの目覚ましも一緒に使ってください。',['⏰ スマホの目覚まし'],0],
  ['boo','地図やニュースは、外のサイトが開くんだ。戻る時はスマホの「戻る」を押してね。',['🗺️ 地図','📰 ニュース','↩️ 戻る'],2]]],
 ['バックアップ',[
  ['en','最後に、いちばん大事な話。データはこのスマホの中だけにあります。',['📱 このスマホ'],0],
  ['boo','スマホをなくしたら、消えちゃうの？',['📱 ？'],-1],
  ['en','だから週に1回、ホームの「バックアップ」を押して、Googleドライブなどに保存してね。',['💾 バックアップ','☁️ ドライブ','保存'],0,'data'],
  ['en','新しいスマホでは、そのファイルを読み込めば元に戻せます。',['💾 ファイル','📱 新しいスマホ'],1],
  ['boo','これでおしまい！ゆっくり、少しずつ使ってね。',['🐷 BOOTIN'],-1]]]]; }
const SB_NAME={boo:'ぶーちん',en:'エンちん'};
const sbList=()=>sbBook().flatMap(([ch,l],n)=>l.map(x=>({ch,n,who:x[0],say:x[1],cells:x[2],hi:x[3],go:x[4],shot:x[5]})));
const sbS=()=>UI.sb||(UI.sb={i:0,play:false,run:0});
const sbCanSay=()=>'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
/* 作り置きの声（本人 1/2「Bでいいよ」）：VOICEVOX（ぶーちん＝ずんだもん、エンちん＝春日部つむぎ）。src/proto/sbkoe.py で作る。
   せりふから名前を決めるので、せりふを直して作り直していない所や、電波がない時は、スマホの読み上げになる */
const sbKey=x=>{ let n=5381; for(const c of x.who+x.say) n=(n*33+c.charCodeAt(0))>>>0; return n.toString(36); };
let sbAu=null;
function sbHush(){ if(sbAu){ sbAu.onended=sbAu.onerror=null; sbAu.pause(); } try{ speechSynthesis.cancel(); }catch(e){} }
function sbStop(){ const s=UI.sb; if(!s||!s.play) return; s.play=false; s.run++; clearTimeout(s.t); sbHush(); }
/* 声と読み方（本人 1/2「中国の人が読んでいるよう」）。日本語の声を必ず指定し、自然な声を先に選ぶ。読み違えやすい言葉は、話す時だけかなにする */
const SB_YOMI=[[/BOOTIN/g,'ブーチン'],[/クロにゃん/g,'くろにゃん'],[/ぶーちん/g,'ぶーちん'],[/9つ/g,'ここのつ'],[/6つ/g,'むっつ'],[/1つ/g,'ひとつ'],[/人物帳/g,'じんぶつちょう'],[/施設帳/g,'しせつちょう'],[/帳面/g,'ちょうめん'],[/控え/g,'ひかえ'],[/出先/g,'でさき'],[/下の帯/g,'したのおび'],[/字を打つ/g,'じをうつ'],[/字の大きい/g,'じのおおきい'],[/欄/g,'らん'],[/雰囲気/g,'ふんいき'],[/押/g,'お'],[/…/g,'。']];
const sbYomi=t=>SB_YOMI.reduce((s,[a,b])=>s.replace(a,b),t);
function sbVoices(who){ let v=[]; try{ v=speechSynthesis.getVoices().filter(x=>/^ja/i.test(x.lang)); }catch(e){}
  const pt=x=>(/natural|neural|enhanced|premium|拡張|プレミアム/i.test(x.name)?4:0)+(/google|nanami|kyoko|o-ren|haruka|ayumi|sayaka/i.test(x.name)?2:0);
  const list=v.sort((a,b)=>pt(b)-pt(a)), en=list[0]||null, boo=list.find(x=>x!==en&&pt(x)>=4)||en; /* ぶーちんは、自然な声が2つある時だけ別の声 */
  const voice=who==='boo'?boo:en, natural=voice&&pt(voice)>=4;
  return {voice,pitch:who==='boo'?(voice!==en?1.1:natural?1.12:1.25):1}; }
try{ speechSynthesis.getVoices(); }catch(e){}
/* いまの1枚を話して（声なしのときは読める時間だけ待って）次へ */
function sbRun(){ const s=sbS(), run=++s.run, list=sbList(), x=list[s.i]; clearTimeout(s.t); if(!s.play||!x) return;
  const next=()=>{ if(run!==s.run||!s.play||cur()!=='shibai') return; if(s.i>=list.length-1){ s.play=false; render(); return; } s.i++; render(); sbRun(); };
  const wait=2500+x.say.length*170;
  const done=()=>{ if(run!==s.run) return; clearTimeout(s.t); s.t=setTimeout(next,500); };
  const tts=()=>{ if(run!==s.run) return; clearTimeout(s.t);
    if(sbCanSay()){ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(sbYomi(x.say)), v=sbVoices(x.who); u.lang='ja-JP'; if(v.voice) u.voice=v.voice; u.pitch=v.pitch; u.rate=1;
      u.onend=done; s.u=u; speechSynthesis.speak(u); s.t=setTimeout(next,wait+5000); return; }catch(e){} }
    s.t=setTimeout(next,wait); };
  sbHush(); if(S.set.sbMute){ s.t=setTimeout(next,wait); return; }
  try{ sbAu=sbAu||new Audio(); let fell=false; const fall=()=>{ if(fell||run!==s.run) return; fell=true; sbAu.onended=sbAu.onerror=null; tts(); };
    sbAu.onended=done; sbAu.onerror=fall; sbAu.src='sbvoice/'+sbKey(x)+'.mp3'; s.t=setTimeout(next,wait+15000);
    const p=sbAu.play(); if(p&&p.catch) p.catch(fall); }catch(e){ tts(); } }
/* 画面の絵：指す所が真ん中に来るように 360×400 の窓で切り出し、赤い囲みと指で示す */
function sbShot(m){ const [k,x,y,w,ht]=m, H=400, top=Math.max(0,Math.min(720-H,y+ht/2-H/2)), ry=y-top, up=ry<70, pc=(v,b)=>(v/b*100).toFixed(2)+'%';
  return `<div class="sbshot"><img src="${SB_IMG[k]}" alt="" style="transform:translateY(-${pc(top,720)})"><span class="sbring" style="left:${pc(x,360)};top:${pc(ry,H)};width:${pc(w,360)};height:${pc(ht,H)}"></span><span class="sbhand ${up?'up':''}" style="left:${pc(Math.max(24,Math.min(336,x+w/2)),360)};top:${pc(up?ry+ht:ry,H)}">${up?'👆':'👇'}</span></div>`; }
function vShibai(){ const s=sbS(), list=sbList(), x=list[s.i]||list[0], chs=sbBook().map(c=>c[0]);
  const face=w=>`<figure class="sbc ${w} ${x.who===w?'on':''}"><img src="${CHARA_PNG[w]}" alt="${SB_NAME[w]}"><figcaption>${SB_NAME[w]}</figcaption></figure>`;
  return sub('使い方説明の動画',`<div class="sbchs">${chs.map((t,n)=>x.n===n&&list.findIndex(y=>y.n===n)===s.i?`<span class="chip on">${n+1}. ${h(t)}</span>`:`<button class="chip ${x.n===n?'on':''}" data-act="sbch" data-n="${n}">${n+1}. ${h(t)}</button>`).join('')}</div>
  <div class="sbstage">${x.shot?sbShot(x.shot):`<div class="sbscr ${x.cells.length>4?'many':''}">${x.cells.map((t,i)=>`<div class="sbcell ${i===x.hi?'hi':''}">${x.cells.length>4?`<em>${h(t.split(' ')[0])}</em>${h(t.split(' ').slice(1).join(' ')||'')}`:h(t)}${i===x.hi?'<i>👆</i>':''}</div>`).join('')}</div>`}
  <p class="sbsay ${x.who}" aria-live="polite"><b>${SB_NAME[x.who]}</b>${h(x.say)}</p><div class="sbcast">${face('boo')}${face('en')}</div></div>
  <div class="sbctl"><button class="btn plain" data-act="sbprev" ${s.i?'':'disabled'}>◀ 前</button><button class="btn" data-act="sbplay">${s.play?'⏸ 止める':'▶ 見る'}</button><button class="btn plain" data-act="sbnext" ${s.i<list.length-1?'':'disabled'}>次 ▶</button></div>
  <div class="sbsub"><span class="small muted">${s.i+1} / ${list.length}</span><button class="mini" data-act="sbvoice">${S.set.sbMute?'🔇 声なし':'🔊 声あり'}</button>${x.go?`<button class="mini" data-go="${h(x.go)}">この画面を開いてみる ›</button>`:''}</div>
  <p class="small muted" style="text-align:center;margin:8px 0 0">声：VOICEVOX:ずんだもん／VOICEVOX:春日部つむぎ</p>`,{crumb:'使い方'}); }
function sbMove(i){ const s=sbS(); s.i=Math.max(0,Math.min(sbList().length-1,i)); render(); const on=document.querySelector('.sbchs .on'); if(on) on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.offsetLeft; if(s.play) sbRun(); }
Object.assign(ACTS,{
  sbplay:()=>{ const s=sbS(); if(s.play){ sbStop(); render(); return; } if(s.i>=sbList().length-1) s.i=0; s.play=true; render(); sbRun(); },
  sbprev:()=>sbMove(sbS().i-1), sbnext:()=>sbMove(sbS().i+1),
  sbch:(el,d)=>{ sbS().play=true; sbMove(sbList().findIndex(x=>x.n===+d.n)); }, /* 章を押すと、その章から始まる */
  sbvoice:()=>{ const s=sbS(); S.set.sbMute=!S.set.sbMute; save(); sbHush(); render(); if(s.play) sbRun(); }
});
