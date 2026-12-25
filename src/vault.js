/* ===== パスワード金庫：IDとパスワードの「ヒント」の一覧。データはこのスマホの中だけ。
   12/1 本人OK：①暗証番号の鍵（初段公開までに）②パスワードそのものでなく「ヒント」を書く案内 ③大事なパスワードはGoogle／iPhoneの管理アプリへ
   鍵のしくみ：暗証番号から鍵を作り（PBKDF2）、中身を暗号にして（AES-GCM）S.vaultEnc に保存。S.vault は開いている間だけメモリにある。
   S.vaultLock={salt,it}／S.vaultEnc={iv,ct}／S.vault=[{id,kind,name,uid,pw(=ヒント),url,note,last4,c1..c3}] */
const VK=[['site','🌐 サイト'],['app','📱 アプリ'],['sub','📺 サブスク（動画・音楽など）'],['card','💳 カード'],['other','🗝️ そのほか']];
const vkEm=k=>(VK.find(x=>x[0]===k)||VK[3])[1].split(' ')[0];
const IS_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
/* ---- 鍵（暗号） ---- */
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function vDerive(pin,salt,it){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']); }
async function vEncrypt(key,data){ const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(data))); return {iv:b64(iv),ct:b64(ct)}; }
async function vDecrypt(key,enc){ const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(enc.iv)},key,unb64(enc.ct)); return JSON.parse(new TextDecoder().decode(pt)); }
let vKey=null, vTimer=null;
const vOpen=()=>!!(S.vaultLock&&vKey&&Array.isArray(S.vault));
/* 変えたら暗号にしてしまい直す（save のたびに呼ばれる） */
async function vSeal(){ if(!vOpen()) return; try{ S.vaultEnc=await vEncrypt(vKey,S.vault); localStorage.setItem(KEY,JSON.stringify({...S,vault:undefined,kabu:S.kabuLock?undefined:S.kabu})); }catch(e){ toast('金庫の保存に失敗しました'); } }
function vLock(){ if(S.vaultLock){ vKey=null; delete S.vault; } clearTimeout(vTimer); UI.vshow=null; UI.vPinChange=false; }
function vTouch(){ clearTimeout(vTimer); vTimer=setTimeout(()=>{ vLock(); if(cur()==='vault') render(); },5*60*1000); }
/* 画面を離れたら、スマホを閉じたら、5分さわらなかったら鍵を掛ける */
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&vOpen()){ vLock(); if(cur()==='vault') render(); } });
const _vRender=render; render=function(){ if(vOpen()&&cur()!=='vault') vLock(); return _vRender.apply(this,arguments); };

/* 金庫のしくみ（本人の依頼 12/1：しくみを説明して、不安な方は登録を控えてもらう一文） */
function vHow(){
  return `<div class="sec vhow"><h3>🔐 この金庫のしくみ</h3><ul class="small" style="margin:0 0 6px;padding-left:1.2em;line-height:1.7">
  <li>入れたものは、<b>このスマホの中だけ</b>にしまいます。インターネットや、ほかの人・会社に送ることはありません。</li>
  <li>中身は、決めた<b>暗証番号で暗号</b>（読めない文字の並び）にしてしまっています。暗証番号を入れたときだけ読める形に戻ります。</li>
  <li>ほかの画面に移ったとき、スマホを閉じたとき、5分さわらなかったときは、<b>自動で鍵</b>が掛かります。</li>
  <li>暗証番号を5回まちがえると、しばらく入れられなくなります。</li></ul>
  <p class="small" style="margin:0;font-weight:700;color:#D32F2F">安全だとは思いますが、不安な方はパスワードなどの登録はお控えください。責任は負いかねますので、ご注意ください。</p></div>`;
}
function vVaultGuide(){
  return `<div class="sec vguide"><h3>🛡️ 大事なパスワードは、スマホの守りの固い置き場所へ</h3>
  <p class="small" style="margin:0 0 6px">銀行・メール・カード会社など大事なパスワードは、${IS_IOS?'iPhoneの<b>「パスワード」アプリ</b>':'<b>Googleパスワードマネージャー</b>'}に保存するのがいちばん安全です（無料・暗号で守られ、ログインのときに自動で入ります）。この金庫には、<b>パスワードそのものではなく「ヒント」</b>を書いておきます。</p>
  <div class="btns">${IS_IOS?`<span class="small">iPhone：ホーム画面の「パスワード」アプリ（古いiPhoneは「設定」→「パスワード」）を開きます。</span>`
    :`<a class="btn plain" href="https://passwords.google.com/" target="_blank" rel="noopener">🔑 Googleパスワードマネージャーを開く</a>`}</div></div>`;
}
function vVault(){
  if(!(window.crypto&&crypto.subtle)) return sub('パスワード金庫','<p>この画面では鍵の機能が使えません。ホーム画面に追加したBOOTINから開いてください。</p>',{crumb:'私と家族 › プライベート'});
  if(!S.vaultLock||(UI.vPinChange&&vOpen())) return sub('パスワード金庫',`<form class="sec" data-form="vpinset"><h3>🔐 ${UI.vPinChange?'新しい暗証番号を決めます':'はじめに、金庫の暗証番号を決めます'}</h3>
    <p class="small" style="margin:0 0 8px">金庫を開くたびに、この暗証番号を入れます。中身は暗証番号で暗号にして、このスマホの中だけにしまいます。どこにも送りません。</p>
    <div class="f"><label for="vp1">暗証番号（数字4〜8けた）</label><input id="vp1" name="p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></div>
    <div class="f"><label for="vp2">もう一度</label><input id="vp2" name="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></div>
    <div class="camnote warn" style="margin:0 0 8px"><b>暗証番号を忘れると、中身は誰にも開けません</b>（作った私たちにも開けません）。紙に書いて、スマホとは別の所にしまっておいてください。銀行の暗証番号と同じ番号は使わないでください。</div>
    <button class="btn" type="submit">この暗証番号で鍵を掛ける</button></form>${vHow()}${vVaultGuide()}`,{crumb:'私と家族 › プライベート'});
  if(!vOpen()){ const wait=UI.vWait&&UI.vWait>Date.now();
    return sub('パスワード金庫',`<form class="sec vlockf" data-form="vpin"><h3>🔒 金庫には鍵が掛かっています</h3>
    <div class="f"><label for="vpin">暗証番号</label><input id="vpin" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" required ${wait?'disabled':''} autofocus></div>
    ${wait?`<p class="small" style="color:#C62828">何度もまちがえたので、30秒たってからもう一度入れてください。</p>`:''}
    <button class="btn" type="submit" ${wait?'disabled':''}>開ける</button>
    <p class="small muted" style="margin:8px 0 0">開いたあと、ほかの画面に移ったり、スマホを閉じたり、5分さわらなかったりすると、自動で鍵が掛かります。</p></form>${vHow()}
    <details class="sec"><summary><b>暗証番号を忘れたとき</b></summary><p class="small">暗証番号がないと、中身は開けません。金庫の中身を<b>全部消して</b>、暗証番号を決め直すことはできます。</p>
    <button class="btn danger" data-act="vreset">${UI.vResetAsk?'もう一度押すと、金庫の中身を全部消します':'金庫の中身を全部消して、やり直す'}</button></details>`,{crumb:'私と家族 › プライベート'}); }
  vTouch();
  const L=S.vault.slice().sort((a,b)=>(a.kind||'').localeCompare(b.kind||'')||a.name.localeCompare(b.name,'ja'));
  const q=(UI.vq||'').trim(); const F=q?L.filter(x=>(x.name+x.uid+(x.note||'')).includes(q)):L;
  const ask=coolStyle()?`<button class="row vask" data-go="kuro"><span class="em">🤖</span><span class="t"><b>AIに聞く</b><span>パスワード変更などの手続き等に関する質問があればこちらから</span></span><span class="go">›</span></button>`
    :`<button class="kuro-hero vask" data-go="kuro" style="width:100%;text-align:left;border:0"><img src="${charaImg('kuro')}" alt="クロにゃん"><span class="b">パスワード変更などの手続き等に関する質問があれば聞いてね。<br><span class="small" style="opacity:.85">ここを押すと、クロにゃんに聞けるにゃ ›</span></span></button>`;
  return sub('パスワード金庫',`<div class="vbar"><span>🔓 開いています</span><button class="mini" data-act="vlocknow">🔒 鍵を掛ける</button></div>${ask}
  ${L.length>5?`${searchBox('vq','名前で探す',q)}`:''}
  <div class="list">${F.map(x=>`<div class="sec vrow">
    <div class="vhd"><span class="em">${vkEm(x.kind)}</span><b>${h(x.name)}</b>${edBtn('vaultedit','data-id="'+x.id+'"')}<button class="mini del" data-act="vaultdel" data-id="${x.id}">削除</button></div>
    ${x.uid?`<div class="vline"><span class="lb">ID</span><span class="vv">${h(x.uid)}</span><button class="mini move" data-act="vcopy" data-id="${x.id}" data-f="uid">📋 IDをコピー</button></div>`:''}
    ${x.pw?`<div class="vline"><span class="lb">パスワードのヒント</span><span class="vv">${UI.vshow===x.id?h(x.pw):'●●●●●●'}</span><button class="mini" data-act="vshow" data-id="${x.id}">${UI.vshow===x.id?'隠す':'見る'}</button><button class="mini move" data-act="vcopy" data-id="${x.id}" data-f="pw">📋 コピー</button></div>`:''}
    ${x.last4?`<div class="vline"><span class="lb">カード番号</span><span class="vv">＊＊＊＊ ${h(x.last4)}</span></div>`:''}
    ${[1,2,3].filter(i=>x['c'+i]).map(i=>`<div class="vline"><span class="lb">${h(x['c'+i+'n']||'電話'+i)}</span><span class="vv">${h(x['c'+i])}</span><a class="mini move" href="${telHref(x['c'+i])}">📞 電話する</a></div>`).join('')}
    ${x.url?`<div class="vline"><a class="mini edit" href="${h(/^https?:/.test(x.url)?x.url:'https://'+x.url)}" target="_blank" rel="noopener">🔗 サイトを開く</a></div>`:''}
    ${x.note?`<div class="small muted">${h(x.note)}</div>`:''}</div>`).join('')||`<div class="empty">まだありません。下の「＋ 登録する」から入れてください。</div>`}</div>
  <div class="btns"><button class="btn" data-act="vaultedit" data-id="">＋ 登録する</button></div>
  ${vHow()}${vVaultGuide()}
  <p class="small muted">「パスワードのヒント」には、本人にだけわかる手がかり（例：「いつものに猫の名前」「Googleに保存済み」）を書きます。前にパスワードそのものを入れた所は、「✏️ 直す」でヒントに書きかえてください。<br><b>銀行の暗証番号・カード番号・マイナンバーは入れないでください。</b>カードは、カードの名前・番号の下4けた・なくしたときの電話番号を入れておけます。<br><button class="linkb" data-act="vpinchange">暗証番号を変える</button></p>`,{crumb:'私と家族 › プライベート'});
}
function copyText(t){ const ok=()=>toast('コピーしました。貼り付けたい所で長押しして「貼り付け」');
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,()=>fb()); else fb();
  function fb(){ const a=document.createElement('textarea'); a.value=t; a.style.position='fixed'; a.style.opacity='0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); ok(); }catch(e){ toast('コピーできませんでした'); } a.remove(); } }
const pinOk=p=>/^\d{4,8}$/.test(p);
FORMS.vpinset=async(f,fd)=>{ const p1=String(fd.get('p1')||''), p2=String(fd.get('p2')||'');
  if(!pinOk(p1)){ toast('暗証番号は数字4〜8けたで入れてください'); return; } if(p1!==p2){ toast('2回の暗証番号がちがいます'); return; }
  const salt=crypto.getRandomValues(new Uint8Array(16)), it=200000; const key=await vDerive(p1,salt,it);
  const items=Array.isArray(S.vault)?S.vault:[]; S.vaultLock={salt:b64(salt),it}; vKey=key; S.vault=items; UI.vPinChange=false; await vSeal(); toast('鍵を掛けました。次からはこの暗証番号で開きます'); render(); };
FORMS.vpin=async(f,fd)=>{ const p=String(fd.get('pin')||''); const L=S.vaultLock;
  try{ const key=await vDerive(p,unb64(L.salt),L.it); const items=S.vaultEnc?await vDecrypt(key,S.vaultEnc):[]; vKey=key; S.vault=items; UI.vMiss=0; render(); }
  catch(e){ UI.vMiss=(UI.vMiss||0)+1; if(UI.vMiss>=5){ UI.vWait=Date.now()+30000; UI.vMiss=0; setTimeout(()=>{ if(cur()==='vault') render(); },30500); render(); } else toast('暗証番号がちがいます'); } };
const _vSave=save; save=function(){ if(S.vaultLock){ const v=S.vault; delete S.vault; try{ _vSave(); } finally{ if(v) S.vault=v; } vSeal(); } else _vSave(); };
Object.assign(ACTS,{
  vaultdel:el=>{ if(!vOpen()) return; const x=S.vault.find(y=>y.id===el.dataset.id); if(!x) return; if(!sure(el,'「'+h(x.name)+'」を<br>金庫から削除しますか？')) return; S.vault=S.vault.filter(y=>y!==x); save(); toast('🗑️ 削除しました'); render(); },
  vcopy:el=>{ const x=(S.vault||[]).find(y=>y.id===el.dataset.id); if(x) copyText(x[el.dataset.f]||''); },
  vshow:el=>{ UI.vshow=UI.vshow===el.dataset.id?null:el.dataset.id; render(); },
  vlocknow:()=>{ vLock(); toast('鍵を掛けました'); render(); },
  vreset:()=>{ if(!UI.vResetAsk){ UI.vResetAsk=true; render(); return; } UI.vResetAsk=false; vLock(); delete S.vaultLock; delete S.vaultEnc; S.vault=[]; save(); toast('金庫を空にしました。暗証番号を決め直してください'); render(); },
  vpinchange:()=>{ if(!vOpen()) return; UI.vPinChange=true; render(); },
  vaultedit:el=>{ if(!vOpen()) return; const x=el.dataset.id?S.vault.find(y=>y.id===el.dataset.id):null;
    recEdit({isNew:!x,doneMsg:x?'直しました':'登録しました',title:x?x.name:'登録する',val:x||{kind:'site'},fields:[{k:'kind',label:'種類',type:'radio',opts:VK},{k:'name',label:'名前（サイト・アプリ・カードの名前）',req:1},{k:'uid',label:'ID・アカウント（メールアドレスなど）'},{k:'pw',label:'パスワードのヒント（パスワードそのものは書かない。例：「いつものに猫の名前」「Googleに保存済み」）'},{k:'last4',label:'カード番号の下4けた',type:'num',only:'kind:card'},{k:'url',label:'サイトのアドレス（なくてもよい）'},{k:'c1n',label:'電話する先1の名前（例：カスタマーセンター）'},{k:'c1',label:'電話する先1の番号',type:'tel'},{k:'c2n',label:'電話する先2の名前（例：紛失・盗難の窓口）'},{k:'c2',label:'電話する先2の番号',type:'tel'},{k:'c3n',label:'電話する先3の名前'},{k:'c3',label:'電話する先3の番号',type:'tel'},{k:'note',label:'ひとこと（秘密の質問の答えのヒントなど）'}],
      save:v=>{ if(!vOpen()){ toast('鍵が掛かったので、もう一度開いてから入れてください'); return false; } if(v.kind!=='card') v.last4=''; if(v.last4&&!/^\d{4}$/.test(v.last4)){ toast('下4けたは数字4つで入れてください'); return false; }
        if(/\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{2,4}/.test(v.uid+v.pw+v.note)){ toast('カード番号のような数字は入れないでください'); return false; }
        if(x) Object.assign(x,v); else S.vault.push({id:uid(),...v}); },
      del:x?()=>{ S.vault=S.vault.filter(y=>y!==x); }:null, delMsg:'「'+(x?x.name:'')+'」を金庫から削除しますか？'}); }
});
document.addEventListener('input',ev=>{ if(ev.target.id==='vq'){ UI.vq=ev.target.value; const pos=ev.target.selectionStart; render(); const e=$('#vq'); if(e){ e.focus(); try{e.setSelectionRange(pos,pos);}catch(_){} } } });
