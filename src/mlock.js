/* ===== 🔒 お金の画面の鍵（12/30 本人「家計関係も人に見られたくない。指紋認証、暗証番号を」）=====
   家計簿とローンの画面を隠す鍵。中身は暗号にしない（忘れても記録が消えないように）。初めは切で、各自が選ぶ。株ノートは別の鍵（中身も暗号）。
   S.set.mlock={salt,hash,it,cred,release} */
let mOpen=false, mTimer=null;
const mL=()=>S.set.mlock;
const mOn=()=>!!mL();
const mIsMoney=()=>/^#\/?(kakei|chou\/(loan|onna))/.test(location.hash);
async function mHash(pin,salt,it){ const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},base,256)); }
const mCanBio=()=>!!(window.PublicKeyCredential&&navigator.credentials);
function mTouch(){ clearTimeout(mTimer); mTimer=setTimeout(()=>{ mOpen=false; if(mIsMoney()) render(); },5*60*1000); }
function mUnlock(){ mOpen=true; UI.mMiss=0; if(mL().release){ delete mL().release; save(); toast('鍵を外す予約は取り消しました'); } mTouch(); render(); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&mOpen&&!UI.mBusy){ mOpen=false; if(mIsMoney()) render(); } });
const _mRender=render; render=function(){ if(mOpen&&!mIsMoney()) mOpen=false; return _mRender.apply(this,arguments); };
const M_HONEST='<p class="small">この鍵は<b>画面を隠す鍵</b>です。中身は暗号にしていません。ほかの人がこのスマホで画面を開いても見えませんが、詳しい人がスマホの中を直接調べれば読めます。バックアップのファイルにも中身が入ります。</p>';
function mLockPage(title,crumb='生活管理 › 家計管理'){
  if(mL().release&&Date.now()>=mL().release){ delete S.set.mlock; save(); toast('鍵を外しました。記録はそのままです'); return null; }
  const wait=UI.mWait&&UI.mWait>Date.now(), r=mL().release;
  return sub(title,`<form class="sec vlockf" data-form="mpin"><h3>🔒 鍵が掛かっています</h3>
    <div class="f"><label for="mpin">暗証番号</label><input id="mpin" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" required ${wait?'disabled':''}></div>
    ${wait?'<p class="small" style="color:#C62828">何度もまちがえたので、30秒たってからもう一度入れてください。</p>':''}
    <button class="btn" type="submit" ${wait?'disabled':''}>開ける</button></form>
    ${mL().cred&&mCanBio()?'<button class="btn big plain" style="width:100%" data-act="mbio">👆 指紋・顔で開ける</button>':''}
    <details class="sec"><summary><b>暗証番号を忘れたとき</b></summary>
    ${r?`<p class="small">鍵を外す予約があります。<b>${new Date(r).getMonth()+1}月${new Date(r).getDate()}日 ${new Date(r).getHours()}時${pad(new Date(r).getMinutes())}分</b>を過ぎてから、この画面を開くと鍵が外れます。記録は消えません。</p><button class="btn plain" data-act="mcancel">予約をやめる</button>`
      :`<p class="small">記録を消さずに鍵を外せます。ただし、ほかの人がすぐに外せないように、<b>予約してから24時間後</b>です。その間に正しい暗証番号で開くと、予約は取り消されます。</p><button class="btn plain" data-act="mrelease">24時間後に鍵を外す予約をする</button>`}</details>
    ${M_HONEST}`,{crumb});
}
function mBox(){
  if(!mOn()) return `<details class="sec"><summary><b>🔒 この画面に鍵を付ける（人に見られたくないとき）</b></summary>
    <p class="small">家計簿、ローン状況、女性の健康の画面を開くときに、暗証番号を聞くようになります。付けるかどうかは自由です。</p>${M_HONEST}
    <form data-form="mset"><div class="f"><label for="ms1">暗証番号（数字4〜8けた）</label><input id="ms1" name="p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></div>
    <div class="f"><label for="ms2">もう一度</label><input id="ms2" name="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></div>
    <p class="small muted">パスワード金庫と同じ番号にしておくと覚えやすいです。</p><button class="btn" type="submit">この暗証番号で鍵を付ける</button></form></details>`;
  return `<div class="sec"><h3>🔒 鍵が付いています</h3><p class="small">ほかの画面に移る、スマホを閉じる、5分さわらない、のどれかで自動で鍵が掛かります。</p>
    <button class="btn big plain" style="width:100%" data-act="mnow">今すぐ鍵を掛ける</button>
    ${mCanBio()?(mL().cred?'<div class="btns"><button class="btn plain" data-act="mbiooff">指紋・顔で開けるのをやめる</button></div>':'<div class="btns"><button class="btn plain" data-act="mbioon">👆 指紋・顔でも開けるようにする</button></div><p class="small muted">スマホに画面ロック（指紋・顔など）を設定している場合だけ使えます。</p>'):'<p class="small muted">このスマホでは指紋・顔は使えません。</p>'}
    <div class="btns"><button class="btn plain" data-act="mremove">鍵を外す（記録は残ります）</button></div></div>`;
}
FORMS.mset=async(f,fd)=>{ const a=String(fd.get('p1')||''), b=String(fd.get('p2')||'');
  if(!/^\d{4,8}$/.test(a)){ toast('暗証番号は数字4〜8けたで入れてください'); return; } if(a!==b){ toast('2回の暗証番号がちがいます'); return; }
  if(!(window.crypto&&crypto.subtle)){ toast('この画面では鍵が使えません。ホーム画面に置いたBOOTINから開いてください'); return; }
  const salt=crypto.getRandomValues(new Uint8Array(16)), it=200000; S.set.mlock={salt:b64(salt),it,hash:await mHash(a,salt,it)}; save(); mOpen=true; mTouch(); toast('✅ 鍵を付けました'); render(); };
FORMS.mpin=async(f,fd)=>{ const L=mL(); if(!L) return;
  if(await mHash(String(fd.get('pin')||''),unb64(L.salt),L.it)===L.hash){ mUnlock(); return; }
  UI.mMiss=(UI.mMiss||0)+1; if(UI.mMiss>=5){ UI.mWait=Date.now()+30000; UI.mMiss=0; setTimeout(()=>{ if(mIsMoney()) render(); },30500); render(); } else toast('暗証番号がちがいます'); };
Object.assign(ACTS,{
  mnow:()=>{ mOpen=false; toast('鍵を掛けました'); render(); },
  mremove:()=>askDel('画面の鍵を<br>外しますか？<br><small>記録は消えません</small>',()=>{ delete S.set.mlock; save(); toast('鍵を外しました'); render(); }),
  mrelease:()=>{ mL().release=Date.now()+24*3600*1000; save(); toast('予約しました'); render(); },
  mcancel:()=>{ delete mL().release; save(); toast('予約をやめました'); render(); },
  mbioon:async()=>{ UI.mBusy=true; try{ const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'BOOTIN'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'bootin-money',displayName:'BOOTIN 画面の鍵'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});
      mL().cred=b64(c.rawId); save(); toast('✅ 指紋・顔でも開けるようにしました'); }catch(e){ toast('登録できませんでした。スマホの画面ロックの設定を確かめてください'); } UI.mBusy=false; render(); },
  mbiooff:()=>{ delete mL().cred; save(); toast('暗証番号だけにしました'); render(); },
  mbio:async()=>{ UI.mBusy=true; try{ await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(mL().cred),transports:['internal']}],userVerification:'required',timeout:60000}});
      UI.mBusy=false; mUnlock(); return; }catch(e){ toast('確かめられませんでした。暗証番号で開けてください'); } UI.mBusy=false; }
});
const _vKakei=vKakei; vKakei=function(a){ if(mOn()&&!mOpen){ const p=mLockPage('家計簿'); if(p) return p; } if(mOpen) mTouch(); return _vKakei(a); };
/* 女性の健康は、鍵を決めてから使う（本人の設計「暗証番号付き」）。番号はお金の画面と同じ */
const mSetup=()=>sub('🌸 女性の健康',`<div class="sec"><p>この画面は、ほかの人に見られないように<b>暗証番号を決めてから</b>使います。同じ番号の鍵が、家計簿とローン状況の画面にも掛かります。</p></div>${mBox().replace('<details class="sec">','<details class="sec" open>')}`,{crumb:'健康 › からだと心',noNext:1});
const _vChou=vChou; vChou=function(id){ if(id==='loan'||id==='onna'){ if(id==='onna'&&!mOn()) return mSetup(); if(mOn()&&!mOpen){ const p=id==='onna'?mLockPage('🌸 女性の健康','健康 › からだと心'):mLockPage('🏦 ローン状況'); if(p) return p; if(id==='onna') return mSetup(); } if(mOpen) mTouch(); } return _vChou(id); };
/* ローン状況（設計図♠♠） */
chb('loan',{t:'🏦 ローン',add:'ローンを足す',ph:1,sum:L=>'残りの合計 '+L.reduce((a,x)=>a+(Number(x.left)||0),0).toLocaleString()+'円',f:[chT('name','ローンの名前（例：住宅）',{req:1}),chT('bank','借りた先'),chT('rate','利率（％）'),chN('start','借りた金額'),chN('left','残っている金額'),chN('month','毎月の返済'),chD('end','払い終わる予定'),chA('log','返済の経緯・ひとこと')]});
CHP.loan=['🏦 ローン状況','生活管理 › 家計管理','ローンの利率、残り、毎月の返済を控えます。口座番号・カード番号・暗証番号は書かないでください。',['loan']];
CHX.loan=()=>mBox();
