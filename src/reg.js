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
 ['📅 これからの予定',['12月24日：体験版をお届け（身近な方へ）','1月15日以降：追加登録を若干名','3月：本登録のご案内（アプリの中で）','3月15日：体験版の終わり','4月1日：公開。その後も機能を増やし、改善を続けます']],
 ['🔒 安心してお使いください',['登録いただくお名前と紹介者以外の個人情報は、私からは見えない仕組みです','無料の公開場所に置いており、私が運用をやめない限り閉じることはありません','使用料はいただきません（趣味で作っています）']],
 ['🙇 100人限定のお願い',['BOOTINは、4月1日の公開を前に作った試作体験版で、身近な皆さんにだけお配りしています。この体験版は3月15日までの限定運用です。','本日、体験版のご案内が届いた皆さんは、4月以降も続けてご利用いただける権利をお持ちです。3月に改めてアプリ内でご案内しますが、4月以降も使う場合は本登録が必要です（何もしなければ、3月15日で自然に終わります）。','体験版であっても、ご利用・ご登録いただいた内容は、すべて4月の公開後にも引き継がれますので、遠慮なく使ってください（同じスマホ・同じブラウザで続けて使う場合）。','BOOTINは非売品で、無料でお使いいただけるのは原則100人までです（100人を超えると、機能の使用料やサーバー料が必要になるためです）。「ほかの便利なアプリを使っているから」「あまり使わないかな」という方は、僕への遠慮は一切いりません。本登録をせずに、必要としている方へ枠をおゆずりください。','他の方へのご案内はお控えください。1月15日以降に、追加登録を若干名受け付けます。奥様・旦那様といった方を最優先させていただき、100人枠が上限に達した場合は、退会者などで枠が空くのをお待ちいただくこととなります。','ある程度使ってみて、あまり使わないなと思った方は、「⚙️ 設定・機能」→「使い方・お問い合わせ」の「🚪 退会（枠をゆずる）」から、遠慮なく退会してくださいね。']],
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
function regPlace(){
  if(IN_FRAME||isStand()) return '';
  if(inApp()) return `<div class="regplace stop"><b>⚠️ いまはLINEの中で開いています</b>
    <p>このままでは登録できません。先に、ふだんのブラウザで開き直してください。</p>
    <p class="small"><b>すでにBOOTINをお使いの方は</b>、このページは閉じて、スマホのホーム画面のBOOTINのアイコンから開いてください。</p>
    <ol>${REG_IOS?'<li>右下（または右上）の「…」か共有のボタンを押す</li><li>「Safariで開く」を押す</li>':'<li>右上の「︙」（点3つ）を押す</li><li>「ブラウザで開く」を押す（Chromeで開きます）</li>'}</ol></div>`;
  const and=`<ol><li>右上の「︙」（点3つ）を押す</li><li>「ホーム画面に追加」を押す</li><li>「インストール」（または「追加」）を押す</li><li>ホーム画面にできた<b>BOOTINのアイコン</b>から開き直す</li></ol>`;
  const ios=`<ol><li>画面の下（または上）の<b>共有ボタン</b>（四角に↑の印）を押す</li><li>下に動かして「ホーム画面に追加」を押す</li><li>右上の「追加」を押す</li><li>ホーム画面にできた<b>BOOTINのアイコン</b>から開き直して、そこで登録する</li></ol>`;
  return `<div class="regplace"><b>📲 まず、スマホのホーム画面にBOOTINのアイコンを置きましょう</b>
    <p class="small" style="margin:4px 0"><b>すでにBOOTINをお使いの方は</b>、このページは閉じて、ホーム画面のBOOTINのアイコンから開いてください（ここで登録し直す必要はありません）。</p>
    ${REG_IOS?ios:REG_AND?and:`<p class="small">スマホの方：Androidは右上の「︙」→「ホーム画面に追加」、iPhoneはSafariの共有ボタン→「ホーム画面に追加」。パソコンの方は、このまま登録できます。</p>`}
    ${REG_AND?'<p class="small muted">アイコンを置いたら、そこから開くといつでもすぐ使えます（このまま下で登録しても大丈夫です）。</p>':''}</div>`;
}
function vReg(){
  const r=S.set.reg||{}; const v=UI.regDraft||{};
  const f=(k,label,need,type='text',ph='')=>`<div class="f"><label for="rg-${k}">${label}${need?' <span class="need">必須</span>':' <span class="small muted">（書かなくてもよい）</span>'}</label><input id="rg-${k}" name="${k}" type="${type}" ${need?'required':''} value="${h(v[k]??r[k]??'')}" placeholder="${ph}" ${type==='number'?'min="1" max="120" inputmode="numeric"':''}></div>`;
  return `<div class="hd"><div class="grow"><h1>はじめに（仮登録）</h1><div class="small muted">ライフサポート万能アプリ BOOTIN <b class="tkmark">体験版</b></div></div></div>
  ${regPlace()}
  ${sayBoo('ようこそ！ 使い始める前に、ぶーちんからのごあいさつと、かんたんな登録をお願いします。')}
  <details class="sec aisatsu" ${UI.regOpen===false?'':'open'}><summary><b>ぶーちんからのごあいさつとお願い</b></summary>${aisatsuHtml()}</details>
  ${regStop()?`<div class="sec regstopf"><b>登録は、上の手順のあとでできます。</b><br>${regStop()==='line'?'LINEの中で登録すると、個人コードがむだになってしまいます。':'iPhoneは、ホーム画面のアイコンから開いたBOOTINで登録しないと、データが別々になってしまいます。'}</div>`:`<form class="sec" data-form="reg"><h3>登録すること</h3>
    <div class="regsafe">🔒 <b>ここに入れた内容は、藤原からは見えません。</b><br>ご住所・年齢・電話・メールは、このスマホの中だけに保存されます。<br>藤原に届くのは「お名前」と「紹介してくれた人」の2つだけです。</div>
    <div class="regwarn">⚠️ <b>個人コードは、ご本人専用です。</b>一度使うと、ほかの方は使えなくなります。お子さんなど別の方が先に試さず、<b>必ずご本人が最初に登録してください。</b></div>
    ${f('name','お名前',1,'text','例：山田 花子')}
    <div class="f"><label for="rg-code">個人コード <span class="need">必須</span></label><input id="rg-code" name="code" type="text" inputmode="numeric" maxlength="4" pattern="[0-9０-９]{4}" required value="${h(v.code||'')}" placeholder="例：1234" autocomplete="off" style="font-size:1.4rem;letter-spacing:.3em;max-width:9em"><div class="small muted">藤原からLINEでお送りした、あなた専用の4けたの数字です。一度使うと、ほかの方は使えなくなります（ご家族は、それぞれ別のコードです）。お名前は、そのLINEに書いたお名前と同じように入れてください。</div></div>
    ${f('addr','ご住所',1,'text','例：静岡県静岡市葵区…')}
    ${f('age','年齢',1,'number','例：65')}
    <div class="f"><span class="lb">性別 <span class="small muted">（押すだけ。女性の健康の記録を出すかどうかに使います）</span></span><div class="choose">${['女性','男性'].map(x=>`<label><input type="radio" name="sex" value="${x}">${x}</label>`).join('')}</div></div>
    ${f('intro','このアプリを紹介してくれた人',1,'text','例：藤原さん')}
    ${f('tel','電話番号',0,'tel')}
    ${f('mail','メールアドレス',0,'email')}

    <div class="btns"><button class="btn" type="submit">登録して始める</button></div></form>`}`;
}
FORMS.reg=(f,fd)=>{
  const g=k=>String(fd.get(k)||'').trim();
  const reg={name:g('name'),addr:g('addr'),age:g('age'),intro:g('intro'),tel:g('tel'),mail:g('mail'),date:today(),sent:false};
  if(!reg.name||!reg.addr||!reg.age||!reg.intro){ toast('必須のところを入れてください'); return; }
  const code=g('code').normalize('NFKC').replace(/\D/g,'');
  if(code.length!==4){ toast('個人コード（4けたの数字）を入れてください'); return; }
  /* 12/14 本人：名簿（受付の表の中だけ）と個人コードが合った人だけ登録できる。コードは1回だけ有効 */
  if(UI.regBusy) return;
  if(!navigator.onLine){ regNg('インターネットにつながっていないようです。','電波の届く所で、もう一度「登録して始める」を押してください。'); return; }
  UI.regBusy=1; const bt=f.querySelector('button[type=submit]'); if(bt){ bt.disabled=true; bt.textContent='確かめています…'; }
  fbCall({a:'code',uid:fbId(),name:reg.name,code}).then(()=>{ UI.regBusy=0; regDone(reg,fd); })
   .catch(e=>{ UI.regBusy=0; if(bt){ bt.disabled=false; bt.textContent='登録して始める'; } const m=String(e&&e.message||'');
     if(m==='nomatch') regNg('お名前と個人コードが合いませんでした。','お手数ですが、数字とお名前をもう一度お確かめください。それでも進めないときは、藤原にお問い合わせください。');
     else if(m==='used') regNg('この個人コードは、すでに使われています。','個人コードは、その方専用で1回だけ使えます。ご家族など別の方が先に使ったのかもしれません。お手数ですが、藤原にお問い合わせください（新しいコードをお送りします）。');
     else if(m==='many') regNg('何度もうまくいかなかったため、しばらく受け付けを止めています。','1時間ほどおいてから、もう一度お試しください。お急ぎのときは、藤原にお問い合わせください。');
     else regNg('受付とつながりませんでした。','少し時間をおいて、もう一度「登録して始める」を押してください。続くときは、藤原にお問い合わせください。'); });
};
function regNg(t,b){ sheet('🙇 ご登録の前に',`<p style="font-size:1.15rem;font-weight:800;margin:0 0 10px">${h(t)}</p><p style="font-size:1.05rem;line-height:1.8">${h(b)}</p><div class="btns"><button class="btn" data-act="closesheet">わかりました</button></div>`); }
function regDone(reg,fd){ const g=k=>String(fd.get(k)||'').trim();
  reg.coded=1; S.set.reg=reg; UI.regDraft=null;
  /* 「私のこと」カードがまだ空なら、名前と住所を写しておく */
  S.set.me=S.set.me||{}; S.set.me.sex=g('sex')||'未選択'; if(!S.set.me.name) S.set.me.name=reg.name; if(!S.set.me.addr) S.set.me.addr=reg.addr;
  if(reg.tel&&!(S.set.me.tels||[]).length){ S.set.me.tels=[reg.tel]; S.set.me.tel=reg.tel; }
  if(reg.mail&&!(S.set.me.mails||[]).length) S.set.me.mails=[reg.mail];
  save(); regSend(); toast('登録しました。ようこそ！'); stack=['home']; render();
};
function regSend(){ const r=S.set.reg; if(!r||r.sent||!FB_URL) return;
  fbCall({a:'reg',uid:fbId(),name:r.name,intro:r.intro}).then(()=>{ r.sent=true; save(); }).catch(()=>{}); }
document.addEventListener('input',ev=>{ const el=ev.target; if(el.id&&el.id.startsWith('rg-')){ UI.regDraft=UI.regDraft||{}; UI.regDraft[el.name]=el.value; } });
setTimeout(regSend,3000);

/* 12/19 本人：仮登録の画面ができる前から使っている人（予定などのデータがすでにある端末）は、登録済みとみなして通す。
   データは一切さわらない。受付には何も送らない（sent:true）。新しく入れた人はデータが空なので、ここは通らない */
function regLegacy(){ if(S.set.reg||IN_FRAME) return;
  const n=k=>Array.isArray(S[k])?S[k].length:0;
  const has=['events','people','places','memos','meds','gomi','todos','kakei','trips','kids','vault'].some(k=>n(k)>0)||!!S.vaultEnc||!!S.set.lastBackup;
  if(!has) return;
  S.set.reg={name:(S.set.me&&S.set.me.name)||'',legacy:1,date:today(),sent:true,coded:1}; save(); }
