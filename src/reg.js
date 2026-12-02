/* ===== 仮登録（初めて開いたときに1回だけ） =====
   住所・年齢・電話・メールはこのスマホの中だけ（S.set.reg）。
   受付（Googleスプレッドシート）に届けるのは「お名前」と「紹介者」だけ（本人決定 2026-11-29）。
   受付の準備ができるまで（FB_URL が空のあいだ）は送らずに覚えておき、準備ができたら次に開いたとき送る。 */
/* ごあいさつ（12/2 本人「読みづらいと言われた」→ 手紙は短く、コンセプトなどは枠で囲んで箇条書きに。言葉は本人の文から） */
const AISATSU=`　いつもお世話になっております。または、初めまして。ぶーちんと申します。
　この度、「ライフサポート万能アプリ『BOOTIN』」の運用をスタートしました。まだ試作の途中で、これから機能を増やしながら、使い勝手を直していきます。

　私は前職を定年退職した60代半ばの人間です。世の中には便利なアプリが溢れていますが、私たち世代は限られたアプリしか使えておらず、その存在すら知らないでいます。本来ならば、私たちのような人間こそ、アプリに生活を助けてもらえるはずなのに…と思い、このアプリを作りました。

　高齢なぶーちん最後のあがきとして、AIを駆使して作ってみました。気軽に触ってみてください。`;
const AIS_BOX=[
 ['💡 BOOTINの開発コンセプト',['一つのアプリで何でもできる。このアプリさえ覚えれば困らない（広く浅く、いろいろな機能が入っています）','高齢者だけのアプリにしない。学生も若い人も家族も、皆が使えて、つながれる','今からなじんでおけば、将来も便利に暮らしを支えてもらえる']],
 ['📅 これからの予定',['12月下旬：試験運用の公開（家族・友人）','1月：暫定公開','3月：一般公開。その後も改良を続けます']],
 ['🔒 安心してお使いください',['登録いただくお名前と紹介者以外の個人情報は、私からは見えない仕組みです','無料の公開場所に置いており、私が運用をやめない限り閉じることはありません','使用料はいただきません（趣味で作っています）']],
 ['🙇 100人限定のお願い',['無料のサーバーやAIの機能を使っているため、利用者は100人までとさせてください','100人を超えると、月々数万円の経費がかかってしまいます。家族で使ってほしいと言いながら申し訳ありません']],
 ['✉️ ご意見をお寄せください',['「もっと使いやすく」「こんな機能があったら」など、アプリの中からぶーちんに届けられます。できる限り改良して参ります']]
];
function aisatsuHtml(){ return AISATSU.split('\n\n').map(p=>`<p>${p.split('\n').map(l=>`<span class="al">${h(l)}</span>`).join('')}</p>`).join('')+'<p class="sign">開発者・ぶーちんより</p>'
  +AIS_BOX.map(([t,l])=>`<div class="aisbox"><b>${t}</b><ul>${l.map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`).join('')
  +'<p class="aisend">開発コンセプトが引き継がれていくことを、切に望みます。</p>'; }
function vReg(){
  const r=S.set.reg||{}; const v=UI.regDraft||{};
  const f=(k,label,need,type='text',ph='')=>`<div class="f"><label for="rg-${k}">${label}${need?' <span class="need">必須</span>':' <span class="small muted">（書かなくてもよい）</span>'}</label><input id="rg-${k}" name="${k}" type="${type}" ${need?'required':''} value="${h(v[k]??r[k]??'')}" placeholder="${ph}" ${type==='number'?'min="1" max="120" inputmode="numeric"':''}></div>`;
  return `<div class="hd"><div class="grow"><h1>はじめに（仮登録）</h1><div class="small muted">ライフサポート万能アプリ BOOTIN</div></div></div>
  ${sayBoo('ようこそ！ 使い始める前に、ぶーちんからのごあいさつと、かんたんな登録をお願いします。')}
  <details class="sec aisatsu" ${UI.regOpen===false?'':'open'}><summary><b>ぶーちんからのごあいさつとお願い</b></summary>${aisatsuHtml()}</details>
  <form class="sec" data-form="reg"><h3>登録すること</h3>
    ${f('name','お名前',1,'text','例：山田 花子')}
    ${f('addr','ご住所',1,'text','例：静岡県静岡市葵区…')}
    ${f('age','年齢',1,'number','例：65')}
    ${f('intro','このアプリを紹介してくれた人',1,'text','例：藤原さん')}
    ${f('tel','電話番号',0,'tel')}
    ${f('mail','メールアドレス',0,'email')}
    <p class="small muted">ぶーちんに届くのは「お名前」と「紹介してくれた人」だけです。ご住所・年齢・電話・メールは、このスマホの中だけに保存され、ほかの人には見えません。</p>
    <div class="btns"><button class="btn" type="submit">登録して始める</button></div></form>`;
}
FORMS.reg=(f,fd)=>{
  const g=k=>String(fd.get(k)||'').trim();
  const reg={name:g('name'),addr:g('addr'),age:g('age'),intro:g('intro'),tel:g('tel'),mail:g('mail'),date:today(),sent:false};
  if(!reg.name||!reg.addr||!reg.age||!reg.intro){ toast('必須のところを入れてください'); return; }
  S.set.reg=reg; UI.regDraft=null;
  /* 「私のこと」カードがまだ空なら、名前と住所を写しておく */
  S.set.me=S.set.me||{}; if(!S.set.me.name) S.set.me.name=reg.name; if(!S.set.me.addr) S.set.me.addr=reg.addr;
  save(); regSend(); toast('登録しました。ようこそ！'); stack=['home']; render();
};
function regSend(){ const r=S.set.reg; if(!r||r.sent||!FB_URL) return;
  fbCall({a:'reg',uid:fbId(),name:r.name,intro:r.intro}).then(()=>{ r.sent=true; save(); }).catch(()=>{}); }
document.addEventListener('input',ev=>{ const el=ev.target; if(el.id&&el.id.startsWith('rg-')){ UI.regDraft=UI.regDraft||{}; UI.regDraft[el.name]=el.value; } });
setTimeout(regSend,3000);
