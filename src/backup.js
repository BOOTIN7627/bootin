/* ===== 12/5 データの守り（N20）：本人「機種変更で消えるなら誰も使わない」
   1) ブラウザに「このデータは消さないで」と頼む（容量不足での自動削除を防ぐ）
   2) バックアップ＝写真帳の写真も入れた1つのファイル。共有でGoogleドライブ・LINEなどに保存
   3) 月1回（はじめは使い始めて7日目）トップに「バックアップしますか」。色はモードになじむ .laundry の形 ===== */
function bkPersist(){ try{ if(navigator.storage&&navigator.storage.persist){ navigator.storage.persisted().then(p=>p||navigator.storage.persist()).then(ok=>{ if(S.set.persisted!==!!ok){ S.set.persisted=!!ok; save(); } }).catch(()=>{}); } }catch(e){} }
const bkDays=d=>d?Math.floor((new Date(today())-new Date(d))/864e5):null;
function bkDue(){
  if(IN_FRAME) return false;
  const t=today(); if(S.set.bkSnooze&&S.set.bkSnooze>t) return false;
  const used=bkDays(S.set.started)||0, last=bkDays(S.set.lastBackup);
  const has=S.people.length+S.places.length+S.events.length+S.memos.length+S.meds.length>0;
  if(!has) return false;
  return last===null?used>=7:last>=30;
}
function bkBar(){
  if(!bkDue()) return ''; const last=bkDays(S.set.lastBackup);
  return `<div class="laundry bkbar"><span class="t"><b>💾 バックアップしますか？</b><span>${last===null?'まだ一度もしていません':'最後は'+last+'日前'}</span></span>
    <span class="bkbtns"><button class="btn" data-act="bkgo">する</button><button class="btn plain" data-act="bklater">あとで</button></span></div>`;
}
/* 写真帳（IndexedDB）の写真を全部とり出す */
async function bkPhotos(){ try{ const db=await phdb(); return await new Promise((ok,ng)=>{ const r=db.transaction('p').objectStore('p').getAll(); r.onsuccess=()=>ok(r.result||[]); r.onerror=()=>ng(r.error); }); }catch(e){ return []; } }
async function bkFile(){
  const o={...S,cache:{},_bk:{at:new Date().toISOString(),build:typeof BUILD!=='undefined'?BUILD:''}}; delete o.vault; /* 金庫は鍵のかかった形（vaultEnc）だけ入れる */
  o._photos=await bkPhotos();
  const name='BOOTIN-backup-'+today()+'.txt';
  return new File([JSON.stringify(o)],name,{type:'text/plain'});
}
function bkDone(){ S.set.lastBackup=today(); delete S.set.bkSnooze; save(); render(); }
function bkDownload(f){ const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
let bkReady=null;
async function bkShare(f){
  if(navigator.canShare&&navigator.canShare({files:[f]})){
    try{ await navigator.share({files:[f],title:'BOOTINのバックアップ',text:'BOOTINのバックアップ（'+today()+'）。新しいスマホのBOOTINで「データ → 読み込み」で選ぶと元に戻ります。'}); bkReady=null; bkDone(); toast('💾 バックアップしました'); return; }
    catch(e){ if(e&&e.name==='AbortError'){ toast('やめました'); return; } if(e&&e.name==='NotAllowedError'){ bkReady=f; UI.bkAsk=true; render(); return; } }
  }
  bkDownload(f); bkReady=null; bkDone(); toast('💾 ファイルに保存しました（ダウンロードを見てください）');
}
Object.assign(ACTS,{
  bkgo:async()=>{ toast('バックアップを作っています…'); try{ const f=await bkFile(); await bkShare(f); }catch(e){ toast('バックアップを作れませんでした'); } },
  bkgo2:async()=>{ UI.bkAsk=false; if(bkReady) await bkShare(bkReady); else ACTS.bkgo(); },
  bklater:()=>{ const d=new Date(); d.setDate(d.getDate()+7); S.set.bkSnooze=ymd(d); save(); render(); toast('7日後にまたお知らせします'); },
  bkdl:async()=>{ try{ const f=await bkFile(); bkDownload(f); bkDone(); toast('💾 ファイルに保存しました（ダウンロードを見てください）'); }catch(e){ toast('保存できませんでした'); } }
});
/* 読み込み：写真も戻す。戻した枚数を返す */
async function bkRestorePhotos(list){ let n=0; if(!Array.isArray(list)) return 0; for(const p of list){ if(p&&p.id&&p.img){ try{ await phPut(p); n++; }catch(e){} } } return n; }
function bkSec(){
  const last=bkDays(S.set.lastBackup);
  return `<div class="sec"><h3>バックアップ（スマホを替えても戻せるように）</h3>
  <p class="bklast ${last===null||last>=30?'warn':''}">${last===null?'⚠️ まだ一度もバックアップしていません':last===0?'✓ 今日バックアップしました':'最後のバックアップ：'+last+'日前（'+S.set.lastBackup+'）'}</p>
  <div class="btns">${UI.bkAsk?'<button class="btn" data-act="bkgo2">💾 できました。保存先を選ぶ</button>':'<button class="btn" data-act="bkgo">💾 バックアップする</button>'}<button class="btn plain" data-act="bkdl">このスマホに保存</button></div>
  <details class="more"><summary>ℹ️ 説明を見る</summary><div class="morebody small">
  <p>「バックアップする」を押すと、入れたデータと写真帳の写真が1つのファイルになり、保存先を選べます。<b>Googleドライブ</b>か、<b>LINEの「Keepメモ」</b>がおすすめです（スマホを替えても残ります）。</p>
  <p>新しいスマホでは、BOOTINを入れて「設定・機能 → マイルームの設定 → データ → 読み込み」でそのファイルを選ぶと、元に戻ります。</p>
  <p>月に1回、トップに「バックアップしますか」と出ます。パスワード金庫は鍵がかかったまま入ります（戻すときも同じ暗証番号で開きます）。ファイルは人に送らないでください。</p>
  <p>このスマホの中のデータは、${S.set.persisted?'<b>消さないように設定済み</b>です（空き容量が少なくなっても自動では消されません）':'ブラウザが「消さないで」の設定を受け付けていません。ホーム画面のBOOTINから開くと受け付けられることがあります'}。ただし、Chromeの「閲覧データを削除」で「Cookieとサイトデータ」を消すと消えます。</p></div></details></div>`;
}
setTimeout(()=>{ try{ bkPersist(); }catch(e){} },1500);
