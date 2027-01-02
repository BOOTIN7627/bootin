/* ===== 仮登録（初めて開いたときに1回だけ） =====
   住所・年齢・電話・メールはこのスマホの中だけ（S.set.reg）。
   受付（Googleスプレッドシート）に届けるのは「お名前」と「紹介者」だけ（本人決定 2026-11-29）。
   受付の準備ができるまで（FB_URL が空のあいだ）は送らずに覚えておき、準備ができたら次に開いたとき送る。 */
/* ごあいさつ（12/2 本人「読みづらいと言われた」→ 手紙は短く、コンセプトなどは枠で囲んで箇条書きに。言葉は本人の文から） */
const AISATSU=`　いつもお世話になっております。または、初めまして。ぶーちんと申します。
　この度、「ライフサポート万能アプリ『BOOTIN』」の体験版（3月15日まで、4月1日に公開）をお届けします。まだ試作の途中で、これから機能を増やしながら、使い勝手を直していきます。

　私は前職を定年退職した、昭和生まれの人間です。世の中には便利なアプリが溢れていますが、私たち世代は限られたアプリしか使えておらず、その存在すら知らないでいます。本来ならば、私たちのような人間こそ、アプリに生活を助けてもらえるはずなのに…と思い、このアプリを作りました。

　高齢なぶーちん最後のあがきとして、AIを駆使して作ってみました。気軽に触ってみてください。`;
/* 元の全文（本人が思いを込めて書いたもの。「ごあいさつ正式バージョン」として開くと読める） */
const AISATSU_FULL=`　いつもお世話になっております。または、初めまして。ぶーちんと申します。
　この度、「ライフサポート万能アプリ『BOOTIN』」の運用をスタートしました。
　と申しましても、現在は試作段階であり、今後順次機能を増やしながら、使い勝手や機能面の精査、改修を進めて参ります。今はその途中です。今お届けしているのは、4月1日の公開に向けた試作体験版（3月15日まで）です。公開後も機能を増やし、改良を進めていくことになります。

　早速ですが、同アプリを作りました理由と目的についてお話させていただきます。
　私は、一旦は前職を定年退職しました、昭和生まれの人間になります。ネット社会の中で取り残されつつある世代です。年齢を重ねると物忘れも激しくなりますし、両親や諸先輩を観察する中で、私もあと10年もすると通常の生活さえおぼつかない状況になることも予想に難くありません。
　世の中には便利なアプリが溢れ、これらを上手に使うことで、色々な暮らしの瞬間に多様な恩恵を受けることができます。若い世代は、それぞれの用途に応じて専門的なアプリを組み合わせながら生活に役立てています。
　ところが残念なことに、私たち高齢な人間は、ラインやフェイスブック、カメラや計算機などいくつかの限られたアプリを利用しているだけで、その他のアプリの存在すら知らないでいます。
　本来ならば、と思いました。本来ならば、私たちのような高齢な人間こそ、アプリによって生活を助けていただけるはずなのに…と。

　この種のアプリ開発は、ほとんどが専門性に特化したものを目指すのがセオリーです。しかし、高齢な人間にとっては一つのアプリで何でもできる、このアプリさえ使い方を理解してしまえば困らない、そんなアプリの方が求められているのではないかと考えました。広く浅くでよいので、さまざまな機能が入っているアプリ。これこそが「BOOTIN」の開発コンセプトです。

　では、完全高齢者向けのアプリを作ればいいじゃないかというと、そうではありません。学生向け、若い人向けといったカテゴリーにおいて、「高齢者向け」という一つの牢獄に閉じ込められて、若い人や家族とのコミュニケーションが絶たれ、隅っこに追いやられてしまうのでは意味がありません。人は社会とのつながりの中でこそ、元気に生きがいを持って歩んでいける存在だからです。
　そこで、皆が使える、つながる、家族で使ってもらえる、そんなアプリを―というのも、重要な開発コンセプトとなっています。そして、われわれ世代は今からこのアプリになじんでおけば将来も便利に生活を支えてもらえる、そんなアプリを目指してみました。

　使用にあたって、ご登録いただくお名前と紹介者以外の個人情報は、私からは見えない仕組みになっています。このアプリは無料の公開場所に置いており、私が運用をやめない限り閉じることはありませんので、安心して色々な機能をお使いいただいて、登録などを進めていただければと存じます。

　ここでお詫び申し上げねばなりません。当アプリは、私の仲間たちの利用を想定したものであり、利用登録者数の上限を100人とさせていただきます。家族で使って欲しいと言いながら、上限100人では20家族くらいしか使えないではないか―と思われることでしょう。大変申し訳ありません。
　当アプリは、あくまでも趣味で作成していますから、もちろんですが何らの使用料もいただかない形での運用になります。登録者を100人と限らせていただきますのは、無料のサーバーを利用し、AIや他のアプリやサイトの機能を無償で使用させていただくことには限界があるためです。
　100人を上回りますと、サーバー料や機能使用料などの経費が月々最低でも数万円は必要になってくるのです。仮に先々、利用者100人の制限を解き、誰でもが気軽に使ってもらえるようにするためには、有料機能を設けるとか、広告を引き込むとか、そんな商品としての展開が必要になって参ります。
　今のところ私には、そんな能力も気力も考えもありません。ですから、身近な皆さん100人限定での公開とさせていただきます。何卒ご容赦のほどよろしくお願いいたします。

　とはいえ、機能はすべて本物ですし、さらなる改善意欲はございます。使ってみて、「もっと使い勝手を良くしてほしい」「こんな機能もあったらよいな」と言ったご意見がありましたら、アプリ内にぶーちんに届くようなメール枠を設けていますのでお気軽にご連絡下さい。できる限り、要望に沿って改良して参ります。
　ここ数年、AIは進化し、私たち一般人にとっても身近な存在になって参りました。これから世の中の価値観や日々の営みが、ごっそりとひっくり返るような時代が到来します。
　ぶーちん世代は、その流れについていくことは難しくなりますが、高齢なぶーちん最後のあがきとして、とりあえずAIを駆使して開発してみましたので、何卒ご理解のほどよろしくお願いいたします。開発コンセプトが引き継がれていくことを切に望みます。`;
const AIS_BOX=[
 ['💡 BOOTINの開発コンセプト',['一つのアプリで何でもできる。このアプリさえ覚えれば困らない（広く浅く、いろいろな機能が入っています）','高齢者だけのアプリにしない。皆が使える、つながる、家族で使ってもらえる、そんなアプリに','今からなじんでおけば、将来も便利に暮らしを支えてもらえる']],
 ['📅 これからの予定',['12月24日：体験版をお届け（身近な方へ）','1月〜：「体験希望」と返信いただいた若干名に、順に体験版をお届け','3月：本登録のご案内（アプリの中で）','3月15日：体験版の終わり','4月1日：公開（その前に、皆さんにお知らせのメッセージをお送りします）。その後も機能を増やし、改善を続けます']],
 ['🔒 安心してお使いください',['登録いただくお名前と紹介者以外の個人情報は、私からは見えない仕組みです','無料の公開場所に置いており、私が運用をやめない限り閉じることはありません','使用料はいただきません（趣味で作っています）','BOOTINには、データを守る「💾 バックアップ」があります。写真も含めて1つのファイルにまとめ、Googleドライブ（iPhoneはiCloud Drive）に保存できます。週に1回ホームでお知らせするので、忘れずに続けられます。さらにスマホの中にも毎日の控えが7日分残り、まちがえて消したときは「この時に戻す」で戻せます。','私1人で作っているため、機能の新規開発が止まることがあるかもしれませんが、半永続的に現在の機能はそのままお使いいただけます。私が元気な間は、ご質問やお困りごとへのサポートも続けて参ります。長く続けて運用できる仕組みも、これから考えて参ります。']],
 ['🙇 100人限定のお願い',['BOOTINは、4月1日の公開を前に作った試作体験版で、身近な皆さんにだけお配りしています。この体験版は3月15日までの限定運用です。','本日、体験版のご案内が届いた皆さん（あとから「体験希望」の返信で加わった方も同じです）は、4月以降も続けてご利用いただける権利をお持ちです。3月に改めてアプリ内でご案内しますが、4月以降も使う場合は本登録が必要です（何もしなければ、3月15日で自然に終わります）。','体験版であっても、ご利用・ご登録いただいた内容は、すべて4月の公開後にも引き継がれますので、遠慮なく使ってください（同じスマホ・同じブラウザで続けて使う場合）。','BOOTINは非売品で、無料でお使いいただけるのは原則100人までです（100人を超えると、機能の使用料やサーバー料が必要になるためです）。「ほかの便利なアプリを使っているから」「あまり使わないかな」という方は、僕への遠慮は一切いりません。本登録をせずに、必要としている方へ枠をおゆずりください。','上限100人のため、積極的に広めることはお控えください。体験版の期間中は、ご家族・お友達の紹介登録はお受けしていません（体験版にあとから加わるのは、予告カードに「体験希望」と返信いただいた若干名の方だけです）。ご家族・お友達の紹介登録は、4月1日の公開からになります（100人の枠に空きがある範囲で）。','ある程度使ってみて、あまり使わないなと思った方は、「⚙️ 設定・機能」→「使い方・お問い合わせ」の「🚪 退会（枠をゆずる）」から、遠慮なく退会してくださいね。']],
 ['✉️ ご意見をお寄せください',['「もっと使いやすく」「こんな機能があったら」など、アプリの中からぶーちんに届けられます。できる限り改良して参ります']]
];
function aisatsuHtml(){ return AISATSU.split('\n\n').map(p=>`<p>${p.split('\n').map(l=>`<span class="al">${h(l)}</span>`).join('')}</p>`).join('')+'<p class="sign">開発者・ぶーちんより</p>'
  +AIS_BOX.map(([t,l])=>`<div class="aisbox"><b>${t}</b><ul>${l.map(x=>`<li>${h(x).replace(/\[\[(.*?)\]\]/g,'<span style="opacity:.55">$1</span>')}</li>`).join('')}</ul></div>`).join('')
  +'<p class="aisend">開発コンセプトが引き継がれていくことを、切に望みます。</p>'
  +`<details class="aisfull"><summary>📜 ごあいさつ正式バージョン（全文を読む）</summary>${AISATSU_FULL.split('\n\n').map(p=>`<p>${p.split('\n').map(l=>`<span class="al">${h(l)}</span>`).join('')}</p>`).join('')}<p class="sign">開発者・ぶーちんより</p></details>`; }
/* 12/19 登録の前に：LINEの中ならブラウザで開き直す／ホーム画面にアイコンを置く（Android・iPhone）
   LINEの中やiPhoneのSafariで登録すると、個人コードが使われたのにアイコンの方は未登録になるので、登録の欄を出さない */
const REG_UA=navigator.userAgent||'';
const REG_IOS=/iPhone|iPad|iPod/.test(REG_UA)||(/Macintosh/.test(REG_UA)&&navigator.maxTouchPoints>1);
const REG_AND=/Android/.test(REG_UA);
function inApp(){ return /Line\/|FBAN|FBAV|Instagram/i.test(REG_UA); }
function isStand(){ try{ return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true; }catch(e){ return false; } }
function regStop(){ if(IN_FRAME) return ''; if(inApp()) return 'line'; if(REG_IOS&&!isStand()) return 'ios'; return ''; }
/* 12/25 本人「︙ と ≡ が同じメニューの入口だと最初はまったく分からなかった。絵で解説を」→ 自前の絵（SVG）で3コマ。押す所を赤丸で囲む。
   「あなたはどれ？」で Android／iPhone／LINEの中 を選べる（最初は機械から推測）。画面写真は使わない（著作権・商標の心配のため） */
const RP_RED='#e0322b';
function rpPhone(inner){ return `<svg viewBox="0 0 120 200" class="rpsvg" aria-hidden="true"><rect x="4" y="4" width="112" height="192" rx="16" fill="#fff" stroke="#333" stroke-width="4"/><rect x="44" y="10" width="32" height="5" rx="2.5" fill="#bbb"/>${inner}</svg>`; }
const rpRing=(x,y,r=13)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${RP_RED}" stroke-width="4"/>`;
const rpLines=(y0,n,hi,lb)=>Array.from({length:n},(_,i)=>`<rect x="16" y="${y0+i*18}" width="${i===hi?88:70}" height="${i===hi?14:11}" rx="3" fill="${i===hi?'#fff':'#e6e6e6'}" ${i===hi?`stroke="${RP_RED}" stroke-width="3"`:''}/>${i===hi?`<text x="20" y="${y0+i*18+10.5}" font-size="9.5" font-weight="800" fill="#222" textLength="78" lengthAdjust="spacingAndGlyphs">${lb}</text>`:''}`).join('');
const rpDots=(x,y)=>`<circle cx="${x}" cy="${y-6}" r="2.6" fill="#222"/><circle cx="${x}" cy="${y}" r="2.6" fill="#222"/><circle cx="${x}" cy="${y+6}" r="2.6" fill="#222"/>`;
const rpShare=(x,y)=>`<rect x="${x-7}" y="${y-4}" width="14" height="13" rx="2" fill="none" stroke="#1a6be0" stroke-width="2.4"/><path d="M${x} ${y+3}V${y-11}M${x-5} ${y-6}L${x} ${y-11}L${x+5} ${y-6}" fill="none" stroke="#1a6be0" stroke-width="2.4" stroke-linecap="round"/>`;
const rpPig=(x,y)=>`<rect x="${x-14}" y="${y-14}" width="28" height="28" rx="7" fill="#ffd6e0" stroke="#c46" stroke-width="2"/><circle cx="${x}" cy="${y+1}" r="8" fill="#f7a8bd"/><ellipse cx="${x}" cy="${y+3}" rx="4" ry="2.6" fill="#e07994"/>`;
function rpHome(){ let g=''; for(let r=0;r<3;r++) for(let c=0;c<3;c++){ const x=28+c*32, y=50+r*36; if(r===2&&c===1) continue; g+=`<rect x="${x-11}" y="${y-11}" width="22" height="22" rx="6" fill="#dfe6ee"/>`; } return rpPhone(g+rpPig(60,122)+rpRing(60,122,20)+`<text x="60" y="152" font-size="9" text-anchor="middle" fill="#222">BOOTIN</text>`); }
function rpFrames(kind){
  const bar=`<rect x="12" y="22" width="96" height="20" rx="10" fill="#eef1f4"/><text x="20" y="35" font-size="8" fill="#888">bootin7627…</text>`;
  if(kind==='ios') return [
    [rpPhone(`<rect x="12" y="24" width="96" height="140" rx="6" fill="#f6f6f6"/><rect x="8" y="168" width="104" height="22" fill="#eef1f4"/>${rpShare(60,181)}${rpRing(60,179,14)}`),'① 画面の下（または上）の<b>共有ボタン</b>（四角に↑）を押す'],
    [rpPhone(`<rect x="10" y="60" width="100" height="128" rx="10" fill="#f2f2f7"/>${rpLines(76,5,3,'ホーム画面に追加 ⊞')}<text x="60" y="186" font-size="8" text-anchor="middle" fill="#555">下に動かすと出ます</text>`),'②「<b>ホーム画面に追加</b>」→ 右上の「追加」'],
    [rpHome(),'③ できた<b>BOOTIN</b>のアイコンから開く']];
  if(kind==='line') return [
    [rpPhone(`<rect x="8" y="20" width="104" height="24" fill="#06c755"/><text x="16" y="36" font-size="9" fill="#fff">LINE</text>${rpDots(98,32)}${rpRing(98,32,12)}<rect x="12" y="50" width="96" height="130" rx="6" fill="#f6f6f6"/>`),'① 右上（iPhoneは右下のことも）の「<b>︙</b>」や「<b>…</b>」を押す'],
    [rpPhone(`<rect x="10" y="60" width="100" height="110" rx="10" fill="#f2f2f7"/>${rpLines(76,4,1,'ブラウザで開く')}`),'②「<b>ブラウザで開く</b>」（iPhoneは「<b>Safariで開く</b>」）を押す'],
    [rpPhone(`${bar}<rect x="12" y="50" width="96" height="130" rx="6" fill="#f6f6f6"/><text x="60" y="110" font-size="11" text-anchor="middle" fill="#222">ブラウザで</text><text x="60" y="126" font-size="11" text-anchor="middle" fill="#222">開きました</text>`),'③ 開いたら、上の「あなたはどれ？」でAndroidかiPhoneを選んで続ける']];
  return [
    [rpPhone(`${bar}${rpDots(100,32)}${rpRing(100,32,12)}<rect x="12" y="50" width="96" height="130" rx="6" fill="#f6f6f6"/>`),'① 右上の「<b>︙</b>」（点3つ）を押す'],
    [rpPhone(`${bar}<rect x="34" y="40" width="80" height="120" rx="8" fill="#fff" stroke="#ccc" stroke-width="2"/>${rpLines(50,6,4,'ホーム画面に追加').replace(/x="16"/g,'x="40"').replace(/width="70"/g,'width="64"').replace(/width="88"/g,'width="70"').replace(/x="20"/g,'x="44"').replace(/textLength="78"/,'textLength="62"')}`),'②「<b>ホーム画面に追加</b>」→「インストール」（または「追加」）'],
    [rpHome(),'③ できた<b>BOOTIN</b>のアイコンから開く']];
}
function rpGuide(){ const det=inApp()?'line':REG_IOS?'ios':REG_AND?'and':''; const k=UI.regDev||det||'and';
  const ch=(v,t)=>`<button class="chip" aria-pressed="${k===v}" data-act="regdev" data-v="${v}">${t}</button>`;
  return `<div class="rpwho"><b>あなたはどれ？</b><div class="chips cwrap">${ch('and','🤖 Android（Chrome）')}${ch('ios','🍎 iPhone（Safari）')}${ch('line','💬 LINEの中で開いている')}</div></div>
  <div class="rpnote"><span class="rpicons"><svg viewBox="0 0 90 24" aria-hidden="true"><g transform="translate(8,12)">${rpDots(0,0)}</g><g transform="translate(-4,0)"><rect x="34" y="5" width="16" height="2.8" rx="1.4" fill="#222"/><rect x="34" y="10.6" width="16" height="2.8" rx="1.4" fill="#222"/><rect x="34" y="16.2" width="16" height="2.8" rx="1.4" fill="#222"/></g><g transform="translate(70,12)"><circle cx="-6" cy="0" r="2.6" fill="#222"/><circle cx="0" cy="0" r="2.6" fill="#222"/><circle cx="6" cy="0" r="2.6" fill="#222"/></g></svg></span><span>「︙」「≡」「…」は、どれも<b>メニューの入口</b>です。押すと、いろいろな項目が出てきます。</span></div>
  <div class="rpframes">${rpFrames(k).map(([svg,cap])=>`<figure class="rpf">${svg}<figcaption>${cap}</figcaption></figure>`).join('')}</div>`; }
ACTS.regdev=el=>{ UI.regDev=el.dataset.v; render(); };
function regPlace(){
  if(IN_FRAME||isStand()) return '';
  if(inApp()) return `<div class="regplace stop"><b>📲 アイコンを置きたいとき</b>
    <p>LINEの中からは置けません。下の絵のように、ふだんのブラウザで開き直してください。</p>${rpGuide()}</div>`;
  return `<div class="regplace"><b>📲 まず、スマホのホーム画面にBOOTINのアイコンを置きましょう</b>
    ${REG_IOS||REG_AND||UI.regDev?rpGuide():`<p class="small">スマホの方：下の絵の手順でホーム画面に置けます。パソコンの方は、このまま登録できます。</p>${rpGuide()}`}
    ${REG_AND?'<p class="small muted">アイコンを置いたら、そこから開くといつでもすぐ使えます（このまま下で登録しても大丈夫です）。</p>':''}</div>`;
}
/* 12/25夜 本人「60代には入室・登録・アイコンが難関。仕組みの問題。徹底的にシンプルに」
   → その人専用のリンク（?k=個人コード）なら「○○様、ようこそ」＋「はじめる」1回で登録。名前・コードは打たない。
   → リンクがない人も、入れるのは「お名前」と「個人コード」の2つだけ。住所などは4月の本登録で。
   → アイコンは登録の後（あとでもよい）。iPhoneのSafariでもそのまま登録できる（アイコンから開くと、同じリンクでもう一度「はじめる」）。
   台本12/25版：a:'code' に peek:1 で名簿の名前だけ返す（登録しない）、ap:1（アイコンから）は3台目まで・Gmailなし */
function regK(){ if(UI.regK!==undefined) return UI.regK; const m=location.search.match(/[?&]k=([0-9０-９]{4})/); let k=m?m[1].normalize('NFKC'):'';
  try{ if(k) localStorage.setItem('bootin.k',k); else k=localStorage.getItem('bootin.k')||''; }catch(e){}
  if(k&&REG_IOS&&!isStand()){ /* iPhoneは「ホーム画面に追加」のとき今のアドレス（?k=…）でアイコンを作るよう、決まった開き先の指定を外す */ document.querySelector('link[rel=manifest]')?.remove(); }
  UI.regK=k; return k; }
function regPeek(){ const k=regK(); if(!k||UI.regPeek!==undefined) return; UI.regPeek='wait';
  fbCall({a:'code',peek:1,uid:fbId(),name:'',code:k}).then(d=>{ UI.regPeek=d&&d.ask?String(d.ask):''; render(); }).catch(()=>{ UI.regPeek=''; render(); }); }
const REG_NOTE='<p class="regnote">「はじめる」を押すと、下の「ご利用にあたって」に同意したことになります。</p>';
function vReg(){
  const v=UI.regDraft||{}; regPeek(); const pk=UI.regPeek, k=regK();
  const head=`<div class="hd"><div class="grow"><h1>BOOTINへようこそ</h1><div class="small muted">ライフサポート万能アプリ BOOTIN <b class="tkmark">体験版</b></div></div></div>`;
  const more=`${regAgree()}<details class="sec aisatsu"><summary><b>ぶーちんからのごあいさつ（読まなくても始められます）</b></summary>${aisatsuHtml()}</details>`;
  /* 12/25夜 本人「前の案内（LINEの中で開くリンク）で来た人も受け入れる」→ まず自動でChrome・Safariへ開き直す。だめなら、このまま始められるボタン */
  if(inApp()&&!UI.lineOk){ if(!/[?&]openExternalBrowser=1/.test(location.search)&&!UI.lineTried){ UI.lineTried=1; try{ const u=new URL(location.href); u.searchParams.set('openExternalBrowser','1'); setTimeout(()=>location.replace(u.href),80); }catch(e){} return head+'<div class="regwel"><p class="regwait">開き直しています…</p></div>'; }
    return head+`<div class="regwel"><p class="regw2"><b>いまはLINEの中で開いています。</b>このままでも使えます。</p><button class="btn regstart" data-act="lineok">このまま始める ▶</button>
    <p class="regnote">ふだんのブラウザで開くと、ホーム画面にアイコンを置けます（下の絵）。</p></div>${regPlace()}`; }
  if(pk==='wait') return head+`<div class="regwel"><p class="regwait">確かめています…</p></div>`;
  if(pk) return head+`<div class="regwel"><p class="regw1">ようこそ</p><p class="regnm">${h(pk)} 様</p>
    <button class="btn regstart" data-act="regquick">はじめる ▶</button>${REG_NOTE}
    <p class="small muted" style="margin:10px 0 0">お名前がちがうときは、はじめずに藤原にお知らせください。</p></div>${more}`;
  return head+`<form data-form="reg" class="sec regwel regform">
    <p class="regw2">お名前と、LINEで届いた<b>4けたの個人コード</b>を入れて「はじめる」を押してください。</p>
    <div class="f"><label for="rg-name">お名前</label><input id="rg-name" name="name" type="text" required value="${h(v.name||'')}" placeholder="例：山田 花子" autocomplete="name"></div>
    <div class="f"><label for="rg-code">個人コード（4けたの数字）</label><input id="rg-code" name="code" type="text" inputmode="numeric" maxlength="4" required value="${h(v.code||k||'')}" placeholder="例：1234"></div>
    <div class="btns"><button class="btn regstart" type="submit">はじめる ▶</button></div>${REG_NOTE}
    <p class="small muted" style="margin:8px 0 0">⚠️ 個人コードはご本人専用です。必ずご本人が最初に入れてください。</p></form>${more}`;
}
function regErr(e){ const m=String(e&&e.message||'');
  if(m==='nomatch') regNg('お名前と個人コードが合いませんでした。','数字とお名前をもう一度お確かめください。それでも進めないときは、藤原にお問い合わせください。');
  else if(m==='used') regNg('この個人コードは、すでに使われています。','ご家族など別の方が先に使ったのかもしれません。お手数ですが、藤原にお問い合わせください（新しいコードをお送りします）。');
  else if(m==='many') regNg('何度もうまくいかなかったため、しばらく受け付けを止めています。','1時間ほどおいてから、もう一度お試しください。お急ぎのときは、藤原にお問い合わせください。');
  else regNg('受付とつながりませんでした。','電波のよい所で、もう一度「はじめる」を押してください。続くときは、藤原にお問い合わせください。'); }
function regGo(name,code,bt){
  if(UI.regBusy) return; if(!navigator.onLine){ regNg('インターネットにつながっていないようです。','電波の届く所で、もう一度「はじめる」を押してください。'); return; }
  const reg={name,intro:'',date:today(),sent:false,agreeAt:new Date().toISOString(),agreeV:REG_AGREE_V};
  UI.regBusy=1; const txt=bt?bt.textContent:''; if(bt){ bt.disabled=true; bt.textContent='確かめています…'; }
  const reset=()=>{ UI.regBusy=0; if(bt){ bt.disabled=false; bt.textContent=txt; } };
  const call=nm=>fbCall({a:'code',uid:fbId(),name:nm,code,ap:isStand()?1:0});
  UI.regAskDo=nm=>{ document.querySelector('.sheet-bg')?.remove(); reg.name=nm; UI.regBusy=1; call(nm).then(d=>{ UI.regBusy=0; if(d&&d.ok) regDone(reg); else { reset(); regErr(); } }).catch(e=>{ reset(); regErr(e); }); };
  call(name).then(d=>{ if(d&&d.ask){ reset(); UI.regAskName=d.ask; sheet('🙇 お名前の確認',`<p style="font-size:1.2rem;font-weight:800;margin:0 0 10px">${h(d.ask)} 様で、まちがいありませんか？</p><div class="btns"><button class="btn" data-act="regaskyes">はい、私です</button><button class="btn plain" data-act="closesheet">ちがいます</button></div>`); return; }
    UI.regBusy=0; if(d&&d.ok) regDone(reg); else { reset(); regErr(); } }).catch(e=>{ reset(); regErr(e); });
}
FORMS.reg=(f,fd)=>{ const name=String(fd.get('name')||'').trim(), code=String(fd.get('code')||'').normalize('NFKC').replace(/\D/g,'');
  if(!name){ toast('お名前を入れてください'); return; } if(code.length!==4){ toast('個人コード（4けたの数字）を入れてください'); return; }
  regGo(name,code,f.querySelector('button[type=submit]')); };
ACTS.lineok=()=>{ UI.lineOk=1; render(); };
ACTS.regquick=el=>{ regGo(UI.regPeek,regK(),el); };
ACTS.regaskyes=()=>{ if(UI.regAskDo) UI.regAskDo(UI.regAskName); };
function regNg(t,b){ sheet('🙇 ご登録の前に',`<p style="font-size:1.15rem;font-weight:800;margin:0 0 10px">${h(t)}</p><p style="font-size:1.05rem;line-height:1.8">${h(b)}</p><div class="btns"><button class="btn" data-act="closesheet">わかりました</button></div>`); }
function regDone(reg){
  reg.coded=1; S.set.reg=reg; UI.regDraft=null;
  /* 12/25夜 本人「徹底的にシンプルに」→ 登録のあとの「はじめに：モード設定」「ホームのボタン選び」は出さず、すぐホームへ（あとで設定からいつでも変えられる） */
  S.set.msFirst=true; S.set.tsFirst=true; S.set.newTop=1; S.set.posterDue=1;
  /* 緊急時カードがまだ空なら、名前と住所を写しておく */
  S.set.me=S.set.me||{}; if(!S.set.me.sex) S.set.me.sex='未選択'; if(!S.set.me.name) S.set.me.name=reg.name;
  if(reg.tel&&!(S.set.me.tels||[]).length){ S.set.me.tels=[reg.tel]; S.set.me.tel=reg.tel; }
  if(reg.mail&&!(S.set.me.mails||[]).length) S.set.me.mails=[reg.mail];
  save(); regSend(); try{ localStorage.removeItem('bootin.k'); }catch(e){} toast('✅ 登録しました。ようこそ！'); stack=(!isStand()&&(REG_IOS||REG_AND)&&!IN_FRAME)?['home','regicon']:['home']; render(); if(stack.length===1&&typeof taikenPoster==='function') setTimeout(()=>taikenPoster(),300);
};
function regSend(){ const r=S.set.reg; if(!r||r.sent||!FB_URL) return;
  fbCall({a:'reg',uid:fbId(),name:r.name,intro:r.intro}).then(()=>{ r.sent=true; save(); }).catch(()=>{}); }
document.addEventListener('input',ev=>{ const el=ev.target; if(el.id&&el.id.startsWith('rg-')){ UI.regDraft=UI.regDraft||{}; UI.regDraft[el.name]=el.value; } });
setTimeout(regSend,3000);

/* 12/19 本人：登録の前に注意事項を読んで同意してもらう（危機管理）。画面は短く、くわしくはボタンで開く。
   同意した日時はスマホの S.set.reg.agreeAt に残す。受付の名簿のC列（使った日時）も、同意して登録した日時になる */
const REG_AGREE_V='2026-12-19';
const REG_AGREE=[
 ['🔒','預かる情報','いま体験版に登録される方（あとから「体験希望」で登録される方も同じ）：管理者に届くのは、あなたと紹介者のお名前だけです（お誕生日のお祝いメッセージに同意した方は、月日と年代も。生まれ年は送りません）。<br>4月1日の本公開に登録する方（登録は3月以降になります）：もう少し具体的な記入を求めますが、管理者が知ることができるのは、あなたと紹介者のお名前と性別とお住まいのエリアだけです。年齢などその他の情報は、お名前と結びつけず、だれのものか分からない形にまとめてから、商品開発の参考にさせてもらうことはありますが、それ以上の個人データを管理者が知ることはありません。もちろん、他の用途で利用することも、他へ情報を渡すこともありません。'],
 ['💾','体験版のお約束','体験版のため、動作環境やデータの保証はできません。バックアップの取り方はお示ししますが、自己責任となりますし、万一データが消えた場合に戻したり保証したりすることはできません。ただし、体験版で登録いただいたデータは、本登録後もそのまま持ち越すことができます（同じスマホ・同じブラウザで続けてお使いの場合。機種を変えるときは「💾 バックアップ」のファイルから戻せます）。'],
 ['ℹ️','情報は参考です','防災・お薬・健康・ニュースなどの情報は、参考としてお使いください。最後のご判断は、ご自身でお願いします。BOOTINから開くほかのサイトやアプリは、それぞれの決まり（利用規約）に従います。'],
 ['🙏','お願い','上限100人のため、積極的に広めることはお控えください。体験版は3月15日で一度終了します（4月以降も使う方は、3月に本登録のご案内をします）。<br>ご家族・お友達の紹介登録は、4月1日の公開からになります（100人の枠に空きがある範囲で）。']];
const REG_AGREE_MORE=`<p><b>預かる情報について</b><br>体験版の登録で藤原に届くのは、お名前・紹介してくれた人・個人コードを使った日時だけです。お誕生日のお祝いメッセージに「同意してお祝いメッセージを受け取る」を押した方は、お誕生日の月日と年代（例：60代）も届きます（生まれ年は送りません。年代は人数だけを集めます）。BOOTINに入れた予定・メモ・写真・お薬・家計などは、すべてお使いのスマホの中だけに保存され、藤原からは見えません。「ご意見・ご要望を送る」を使ったときは、書いた内容が藤原に届きます。退会されたときは、利用枠の管理のために名簿に退会の日付を残しますが、ほかの用途には使いません。お名前を名簿から消してほしいときは、藤原にお申し出ください。</p>
<p><b>データについて</b><br>データはスマホの中にあるため、スマホの故障・紛失・機種変更や、ブラウザのデータ削除で消えることがあります。体験版は無料で、予告なく直したり、止めたりすることがあります。</p>
<p><b>使い方について</b><br>防災・天気・お薬・健康・ニュース・道案内などは、ほかのサービスの情報をもとにした参考です。命や健康、お金にかかわることは、必ず公式の情報や専門家にご確認ください。銀行の暗証番号やカード番号は入れないでください。</p>
<p><b>これからのこと</b><br>私1人で作っているため、機能の新規開発が止まることがあるかもしれませんが、半永続的に現在の機能はそのままお使いいただけます。私が元気な間は、ご質問やお困りごとへのサポートも続けて参ります。長く続けて運用できる仕組みも、これから考えて参ります。</p>
<p><b>この内容の変更</b><br>内容を変えるときは、アプリの「管理者より」でお知らせします。</p>`;
function regAgree(){ return `<details class="sec regagree"><summary><b>📄 ご利用にあたって（大事な4つ）</b></summary>
  ${REG_AGREE.map(([em,t,b])=>`<p class="rgai"><span class="em">${em}</span><span><b>${t}</b>　${b}</span></p>`).join('')}
  <details class="rgmore"><summary>くわしく読む</summary>${REG_AGREE_MORE}</details>
  </details>`; }
/* 12/19 本人：仮登録の画面ができる前から使っている人（予定などのデータがすでにある端末）は、登録済みとみなして通す。
   データは一切さわらない。受付には何も送らない（sent:true）。新しく入れた人はデータが空なので、ここは通らない */
function regLegacy(){ if(S.set.reg||IN_FRAME) return;
  const n=k=>Array.isArray(S[k])?S[k].length:0;
  const has=['events','people','places','memos','meds','gomi','todos','kakei','trips','kids','vault'].some(k=>n(k)>0)||!!S.vaultEnc||!!S.set.lastBackup;
  if(!has) return;
  S.set.reg={name:(S.set.me&&S.set.me.name)||'',legacy:1,date:today(),sent:true,coded:1}; save(); }

/* 12/25夜 登録のあとに「アイコンを置く」（あとでもよい）。Androidはスマホの「追加しますか？」を1回で出す */
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); UI.bip=e; });
function vRegIcon(){ const and=REG_AND&&!REG_IOS;
  return sub('🎉 登録できました',`<div class="regwel"><p class="regw2" style="font-size:1.15rem"><b>最後に、ホーム画面にBOOTINのアイコンを置きましょう。</b><br>次からは、アイコンを押すだけで開けます。</p>
  ${and&&UI.bip?'<button class="btn regstart" data-act="bipgo">📲 アイコンを置く</button><p class="regnote">スマホが「追加しますか？」と聞くので「追加」（または「インストール」）を押してください。</p>':`<div class="rpframes">${rpFrames(REG_IOS?'ios':'and').map(([svg,cap])=>`<figure class="rpf">${svg}<figcaption>${cap}</figcaption></figure>`).join('')}</div><div class="regalt">${REG_IOS?'共有ボタンが見当たらないときは、画面の右下（または右上）の「<b>…</b>」を押すと、中に「<b>共有</b>」があります。画面の一番下の帯が消えているときは、画面を少し下に引っぱると出てきます。':'「ホーム画面に追加」がないときは、同じ所の「<b>アプリをインストール</b>」でも同じです。'}</div>${REG_IOS?'<p class="regnote"><b>アイコンができたら、そのアイコンから開いて、もう一度「はじめる」を押してください。</b>それで終わりです。</p>':''}`}
  <button class="btn plain" style="width:100%;margin-top:12px" data-act="gohomereg">あとで（このまま使う）</button><p class="regnote">あとで置くときは「⚙ 設定」→「使い方」の「スマホのホーム画面に置く」に、同じ絵があります。</p></div>`,{noNext:1});
}
ACTS.bipgo=()=>{ const p=UI.bip; if(!p) return; p.prompt(); (p.userChoice||Promise.resolve({})).then(r=>{ UI.bip=null; if(r&&r.outcome==='accepted'){ toast('✅ アイコンを置きました'); stack=['home']; render(); } else render(); }); };
ACTS.gohomereg=()=>{ stack=['home']; render(); if(typeof taikenPoster==='function') setTimeout(()=>taikenPoster(),300); };
