/* ===== パスワード金庫（12/1 先行版）：IDとパスワードの一覧。コピーして貼り付けるだけ。
   暗証番号の鍵は3月までに付ける（それまでは鍵なし）。データはこのスマホの中だけ。S.vault=[{id,kind,name,uid,pw,url,note}] */
const VK=[['site','🌐 サイト'],['app','📱 アプリ'],['card','💳 カード'],['other','🗝️ そのほか']];
const vkEm=k=>(VK.find(x=>x[0]===k)||VK[3])[1].split(' ')[0];
function vVault(){
  const L=(S.vault||[]).slice().sort((a,b)=>(a.kind||'').localeCompare(b.kind||'')||a.name.localeCompare(b.name,'ja'));
  const q=(UI.vq||'').trim(); const F=q?L.filter(x=>(x.name+x.uid+(x.note||'')).includes(q)):L;
  const ask=coolStyle()?`<button class="row vask" data-go="kuro"><span class="em">🤖</span><span class="t"><b>AIに聞く</b><span>パスワード変更などの手続き等に関する質問があればこちらから</span></span><span class="go">›</span></button>`
    :`<button class="kuro-hero vask" data-go="kuro" style="width:100%;text-align:left;border:0"><img src="${charaImg('kuro')}" alt="クロにゃん"><span class="b">パスワード変更などの手続き等に関する質問があれば聞いてね。<br><span class="small" style="opacity:.85">ここを押すと、クロにゃんに聞けるにゃ ›</span></span></button>`;
  return sub('パスワード金庫',`${ask}<div class="camnote warn" style="margin:0 0 8px"><b>今はまだ鍵が掛かっていません。</b>暗証番号で開く鍵は3月までに付けます。それまでは、スマホを人に貸すときに気をつけてください。データはこのスマホの中だけにあり、どこにも送りません。</div>
  ${L.length>5?`<input class="search" id="vq" type="search" placeholder="名前で探す" value="${h(q)}">`:''}
  <div class="list">${F.map(x=>`<div class="sec vrow">
    <div class="vhd"><span class="em">${vkEm(x.kind)}</span><b>${h(x.name)}</b>${edBtn('vaultedit','data-id="'+x.id+'"')}</div>
    ${x.uid?`<div class="vline"><span class="lb">ID</span><span class="vv">${h(x.uid)}</span><button class="mini move" data-act="vcopy" data-id="${x.id}" data-f="uid">📋 IDをコピー</button></div>`:''}
    ${x.pw?`<div class="vline"><span class="lb">パスワード</span><span class="vv">${UI.vshow===x.id?h(x.pw):'●●●●●●'}</span><button class="mini" data-act="vshow" data-id="${x.id}">${UI.vshow===x.id?'隠す':'見る'}</button><button class="mini move" data-act="vcopy" data-id="${x.id}" data-f="pw">📋 パスワードをコピー</button></div>`:''}
    ${x.last4?`<div class="vline"><span class="lb">カード番号</span><span class="vv">＊＊＊＊ ${h(x.last4)}</span></div>`:''}
    ${[1,2,3].filter(i=>x['c'+i]).map(i=>`<div class="vline"><span class="lb">${h(x['c'+i+'n']||'電話'+i)}</span><span class="vv">${h(x['c'+i])}</span><a class="mini move" href="${telHref(x['c'+i])}">📞 電話する</a></div>`).join('')}
    ${x.url?`<div class="vline"><a class="mini edit" href="${h(/^https?:/.test(x.url)?x.url:'https://'+x.url)}" target="_blank" rel="noopener">🔗 サイトを開く</a></div>`:''}
    ${x.note?`<div class="small muted">${h(x.note)}</div>`:''}</div>`).join('')||`<div class="empty">まだありません。下の「＋ 登録する」から入れてください。</div>`}</div>
  <div class="btns"><button class="btn" data-act="vaultedit" data-id="">＋ 登録する</button></div>
  <p class="small muted">使い方：「サイトを開く」でログインの画面を出し、BOOTINに戻って「パスワードをコピー」を押して、ログインの欄に貼り付けます。<br>ふだんのログインは、スマホの「Googleパスワードマネージャー」に保存しておくと自動で入って便利です。<br><b>銀行の暗証番号・カード番号・マイナンバーは入れないでください。</b>カードは、カードの名前・番号の下4けた・なくしたときの電話番号・ネットで使うIDやパスワードを入れておけます。</p>`,{crumb:'私と家族 › マイプロフィール'});
}
function copyText(t){ const ok=()=>toast('コピーしました。貼り付けたい所で長押しして「貼り付け」'); 
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,()=>fb()); else fb();
  function fb(){ const a=document.createElement('textarea'); a.value=t; a.style.position='fixed'; a.style.opacity='0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); ok(); }catch(e){ toast('コピーできませんでした'); } a.remove(); } }
Object.assign(ACTS,{
  vcopy:el=>{ const x=(S.vault||[]).find(y=>y.id===el.dataset.id); if(x) copyText(x[el.dataset.f]||''); },
  vshow:el=>{ UI.vshow=UI.vshow===el.dataset.id?null:el.dataset.id; render(); },
  vaultedit:el=>{ S.vault=S.vault||[]; const x=el.dataset.id?S.vault.find(y=>y.id===el.dataset.id):null;
    recEdit({isNew:!x,doneMsg:x?'直しました':'登録しました',title:x?x.name:'登録する',val:x||{kind:'site'},fields:[{k:'kind',label:'種類',type:'radio',opts:VK},{k:'name',label:'名前（サイト・アプリ・カードの名前）',req:1},{k:'uid',label:'ID・アカウント（メールアドレスなど）'},{k:'pw',label:'パスワード'},{k:'last4',label:'カード番号の下4けた',type:'num',only:'kind:card'},{k:'url',label:'サイトのアドレス（なくてもよい）'},{k:'c1n',label:'電話する先1の名前（例：カスタマーセンター）'},{k:'c1',label:'電話する先1の番号',type:'tel'},{k:'c2n',label:'電話する先2の名前（例：紛失・盗難の窓口）'},{k:'c2',label:'電話する先2の番号',type:'tel'},{k:'c3n',label:'電話する先3の名前'},{k:'c3',label:'電話する先3の番号',type:'tel'},{k:'note',label:'ひとこと（秘密の質問の答えのヒントなど）'}],
      save:v=>{ if(v.kind!=='card') v.last4=''; if(v.last4&&!/^\d{4}$/.test(v.last4)){ toast('下4けたは数字4つで入れてください'); return false; }
        if(/\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{2,4}/.test(v.uid+v.pw+v.note)){ toast('カード番号のような数字は入れないでください'); return false; }
        if(x) Object.assign(x,v); else S.vault.push({id:uid(),...v}); },
      del:x?()=>{ S.vault=S.vault.filter(y=>y!==x); }:null, delMsg:'「'+(x?x.name:'')+'」を金庫から削除しますか？'}); }
});
document.addEventListener('input',ev=>{ if(ev.target.id==='vq'){ UI.vq=ev.target.value; const pos=ev.target.selectionStart; render(); const e=$('#vq'); if(e){ e.focus(); try{e.setSelectionRange(pos,pos);}catch(_){} } } });

/* クロにゃん（AIに聞く）が答えられるように、パスワードの手続きの説明を使い方に足す */
GUIDE.push(['🔐','パスワードの手続き',[
  ['パスワードを変えるには','たいていのサイトやアプリは、ログインしてから「設定」→「アカウント」や「セキュリティ」→「パスワードの変更」で変えられます。今のパスワードを入れてから、新しいパスワードを2回入れます。変えたら、金庫の「✏️ 直す」で新しいパスワードに直しておきましょう。'],
  ['パスワードを忘れたとき','ログインの画面の「パスワードをお忘れの方」を押すと、登録したメールアドレスや電話番号に、作り直すための案内が届きます。届いた案内から新しいパスワードを決めます。'],
  ['LINEのパスワード','LINEは「ホーム」→ 右上の歯車（設定）→「アカウント」→「パスワード」で変えられます。機種変更の前に、メールアドレスとパスワードを登録しておくと安心です。'],
  ['よいパスワードの作り方','8文字以上で、英字・数字・記号をまぜます。誕生日や電話番号は避け、サイトごとに違うものにします。覚えきれない分は、この金庫に書いておきます。'],
  ['カードをなくしたとき','すぐにカード会社の「紛失・盗難」の窓口に電話して止めてもらいます。金庫に電話する先を入れておけば「📞 電話する」ですぐかけられます。そのあと警察に届けます。']]]);
