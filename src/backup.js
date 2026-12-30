/* ===== 12/5 データの守り（N20）：本人「機種変更で消えるなら誰も使わない」
   1) ブラウザに「このデータは消さないで」と頼む（容量不足での自動削除を防ぐ）
   2) バックアップ＝写真帳の写真も入れた1つのファイル。共有でGoogleドライブ・LINEなどに保存
   3) 週1回（12/5 本人：月1→週1）ホームに「バックアップしますか」。色はモードになじむ .laundry の形 ===== */
function bkPersist(){ try{ if(navigator.storage&&navigator.storage.persist){ navigator.storage.persisted().then(p=>p||navigator.storage.persist()).then(ok=>{ if(S.set.persisted!==!!ok){ S.set.persisted=!!ok; save(); } }).catch(()=>{}); } }catch(e){} }
const bkDays=d=>d?Math.floor((new Date(today())-new Date(d))/864e5):null;
function bkDue(){
  if(IN_FRAME) return false;
  const t=today(); if(S.set.bkSnooze&&S.set.bkSnooze>t) return false;
  const used=bkDays(S.set.started)||0, last=bkDays(S.set.lastBackup);
  const has=S.people.length+S.places.length+S.events.length+S.memos.length+S.meds.length>0;
  if(!has) return false;
  return last===null?used>=3:last>=7;
}
function bkBar(){
  if(!bkDue()||!notiOn('backup','home')) return ''; const last=bkDays(S.set.lastBackup);
  return `<div class="laundry bkbar" data-noti="backup" data-ngo="setdata"><span class="t"><b>💾 バックアップしますか？</b><span>${last===null?'まだ一度もしていません':'最後は'+last+'日前'}</span></span>
    <span class="bkbtns"><button class="btn" data-act="bkgo">する</button><button class="btn plain" data-act="bklater">あとで</button></span></div>`;
}
/* 写真帳（IndexedDB）の写真を全部とり出す */
async function bkPhotos(){ try{ const db=await phdb(); return await new Promise((ok,ng)=>{ const r=db.transaction('p').objectStore('p').getAll(); r.onsuccess=()=>ok(r.result||[]); r.onerror=()=>ng(r.error); }); }catch(e){ return []; } }
async function bkFile(){
  const o={...S,cache:{},_bk:{at:new Date().toISOString(),build:typeof BUILD!=='undefined'?BUILD:''}}; delete o.vault; if(o.kabuLock) delete o.kabu; /* 株ノートも暗号の形（kabuEnc）だけ */ /* 金庫は鍵のかかった形（vaultEnc）だけ入れる */
  o._photos=await bkPhotos();
  if(typeof bkFiles==='function') o._files=await bkFiles();
  const name='BOOTIN体験版_バックアップ_'+today()+'.txt';
  return new File([JSON.stringify(o)],name,{type:'text/plain'});
}
function bkDone(){ S.set.lastBackup=today(); delete S.set.bkSnooze; save(); render(); }
function bkDownload(f){ const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
let bkReady=null;
const IS_MOB=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
async function bkShare(f){
  if(IS_MOB&&navigator.canShare&&navigator.canShare({files:[f]})){
    try{ await navigator.share({files:[f],title:'BOOTINのバックアップ',text:'BOOTINのバックアップ（'+today()+'）。新しいスマホのBOOTINで「データ → 読み込み」で選ぶと元に戻ります。'}); bkReady=null; bkDone(); toast('💾 バックアップしました'); return; }
    catch(e){ if(e&&e.name==='AbortError'){ toast('やめました'); return; } if(e&&e.name==='NotAllowedError'){ bkReady=f; UI.bkAsk=true; render(); return; } }
  }
  bkDownload(f); bkReady=null; bkDone(); toast('💾 ファイルに保存しました（ダウンロードを見てください）');
}
Object.assign(ACTS,{
  /* 12/5 本人「共有と出るが何？」→ 先に1枚、次の画面で何を押すかを見せる。ファイルはその間に作っておく */
  bkgo:()=>{ bkReady=null; bkFile().then(f=>{ bkReady=f; }).catch(()=>{});
    if(!IS_MOB){ sheet('💾 バックアップ（パソコン）',`<p style="margin:0 0 8px">パソコンでは、バックアップのファイルを<b>「ダウンロード」</b>に保存します。</p><ol class="bksteps"><li>下の「ファイルに保存」を押す</li><li><a href="https://drive.google.com/" target="_blank" rel="noopener">Googleドライブ（drive.google.com）</a>を開く</li><li>ダウンロードした「BOOTIN-backup-日付.txt」を、ドライブの画面に引っぱって入れる</li></ol><p class="small muted">スマホのBOOTINでは「共有」から、そのまま「ドライブ」に保存できます。メール（Outlookなど）は選ばないでください。</p><div class="btns"><button class="btn big" data-act="bkdl">ファイルに保存</button></div>`); return; }
    sheet('💾 バックアップ',`<p style="margin:0 0 8px">次に<b>「共有」</b>という画面が出ます。これは<b>保存する場所を選ぶ画面</b>です。</p>
    <ol class="bksteps"><li><b>「ドライブ」</b>（Googleドライブ）を押す</li><li>右上の<b>「保存」</b>を押す</li></ol>
    <p class="small muted" style="margin:4px 0 10px">💡 「ドライブ」を長押しして「固定」を押すと、次から一番上に出ます。<br>iPhoneの人は「"ファイル"に保存」→「iCloud Drive」を選びます。</p>
    <div class="btns"><button class="btn big" data-act="bkgo3">次へ（保存する場所を選ぶ）</button></div>
    <div class="btns"><button class="btn plain" data-act="bkdl">このスマホに保存</button></div>`); },
  bkgo3:async()=>{ $('.sheet-bg')?.remove(); try{ const f=bkReady||await bkFile(); await bkShare(f); }catch(e){ toast('バックアップを作れませんでした'); } },
  bkgo2:async()=>{ UI.bkAsk=false; if(bkReady) await bkShare(bkReady); else ACTS.bkgo(); },
  bklater:()=>{ const d=new Date(); d.setDate(d.getDate()+2); S.set.bkSnooze=ymd(d); save(); render(); toast("2日後にまたお知らせします"); },
  bkdl:async()=>{ $('.sheet-bg')?.remove(); try{ const f=await bkFile(); bkDownload(f); bkDone(); toast('💾 ファイルに保存しました（ダウンロードを見てください）'); }catch(e){ toast('保存できませんでした'); } }
});
/* 読み込み：写真も戻す。戻した枚数を返す */
async function bkRestorePhotos(list){ let n=0; if(!Array.isArray(list)) return 0; for(const p of list){ if(p&&p.id&&p.img){ try{ await phPut(p); n++; }catch(e){} } } return n; }
function bkSec(){
  const last=bkDays(S.set.lastBackup);
  return `<div class="sec"><h3>バックアップ（スマホを替えても戻せるように）</h3>
  <p class="bklast ${last===null||last>=7?'warn':''}">${last===null?'⚠️ まだ一度もバックアップしていません':last===0?'✓ 今日バックアップしました':'最後のバックアップ：'+last+'日前（'+S.set.lastBackup+'）'}</p>
  <div class="btns">${UI.bkAsk?'<button class="btn" data-act="bkgo2">💾 できました。保存先を選ぶ</button>':'<button class="btn" data-act="bkgo">💾 バックアップする</button>'}<button class="btn plain" data-act="bkdl">このスマホに保存</button></div>
  <details class="more"><summary>ℹ️ 説明を見る</summary><div class="morebody small">
  <p>「バックアップする」を押すと、入れたデータと写真帳の写真が1つのファイルになり、<b>Googleドライブ</b>に保存できます（スマホを替えても残ります）。iPhoneの人はiCloud Driveに保存します。</p>
  <p>新しいスマホでは、BOOTINを入れて「設定・機能 → マイルームの設定 → データ → 読み込み」でそのファイルを選ぶと、元に戻ります。</p>
  <p>週に1回、ホームに「バックアップしますか」と出ます。パスワード金庫は鍵がかかったまま入ります（戻すときも同じ暗証番号で開きます）。ファイルは人に送らないでください。</p>
  <p>このスマホの中のデータは、${S.set.persisted?'<b>消さないように設定済み</b>です（空き容量が少なくなっても自動では消されません）':'ブラウザが「消さないで」の設定を受け付けていません。ホーム画面のBOOTINから開くと受け付けられることがあります'}。ただし、Chromeの「閲覧データを削除」で「Cookieとサイトデータ」を消すと消えます。</p></div></details></div>`;
}
setTimeout(()=>{ try{ bkPersist(); }catch(e){} },1500);
/* ===== 12/5 データの守り（2）：2か所の保存のつき合わせ、自動の控え（毎日1つ・7日分＋読み込み・削除の前）、前の状態に戻す ===== */
function bkApply(j){ S=j; const f=fresh(); for(const k in f) if(S[k]===undefined) S[k]=f[k]; for(const k in f.set) if(S.set[k]===undefined) S.set[k]=f.set[k]; try{ offMigrate(); idMigrate(); }catch(e){} }
async function bkStart(){
  if(IN_FRAME) return;
  let main=null; try{ main=await ddbGet('main'); }catch(e){ return; }
  let lsHas=false; try{ lsHas=!!localStorage.getItem(KEY); }catch(e){}
  if(main){ try{ const j=JSON.parse(main); if(j&&j.v&&j.set&&(j._t||0)>(S._t||0)&&(!lsHas||(j._t||0)>(S._t||0))){
      const recovered=!lsHas; bkApply(j); try{ localStorage.setItem(KEY,main); }catch(e){} render();
      if(recovered) toast('💾 スマホの保管場所からデータを戻しました'); } }catch(e){} }
  else if(lsHas){ try{ await ddbPut('main',saveStr(1)); }catch(e){} }
  await bkSnapDaily();
  if(typeof linkStart==='function') await linkStart();
}
const bkCount=j=>({p:(j.people||[]).length,pl:(j.places||[]).length,e:(j.events||[]).length,m:(j.memos||[]).length});
async function bkSnap(key){ try{ await ddbPut(key,saveStr(1)); }catch(e){} }
async function bkSnapDaily(){
  try{ const ks=(await ddbKeys()).filter(k=>typeof k==='string'); const t='snap-'+today();
    const has=S.people.length+S.places.length+S.events.length+S.memos.length+S.meds.length>0;
    if(has&&!ks.includes(t)) await bkSnap(t);
    const days=ks.filter(k=>/^snap-\d/.test(k)).concat(ks.includes(t)||!has?[]:[t]).sort().reverse(); for(const k of [...new Set(days)].slice(7)) await ddbDel(k);
    const pre=ks.filter(k=>/^pre-/.test(k)).sort().reverse(); for(const k of pre.slice(5)) await ddbDel(k);
  }catch(e){}
}
/* 読み込み・すべて削除・前に戻す の前に、今の状態を控える（同じ文字列をすぐ取る） */
function bkSnapPre(){ const str=saveStr(1); const d=new Date(); const k='pre-'+ymd(d)+'T'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds()); ddbPut(k,str).catch(()=>{}); }
async function bkSnapList(){
  try{ const ks=(await ddbKeys()).filter(k=>typeof k==='string'&&/^(snap|pre|link)-/.test(k)).sort().reverse(); const out=[];
    for(const k of ks){ try{ const j=JSON.parse(await ddbGet(k)); out.push({k,c:bkCount(j)}); }catch(e){} } return out; }catch(e){ return null; }
}
function bkSnapLabel(k){ if(k==='link-before') return '家族と人物帳をつなぐ前（12月30日の直し）'; if(k.startsWith('snap-')){ const d=k.slice(5); const n=bkDays(d); return (n===0?'今日':n===1?'きのう':n+'日前')+'（'+d.slice(5).replace('-','/')+'）最初に開いたとき'; }
  const d=k.slice(4,14), tm=k.slice(15,17)+':'+k.slice(17,19); return d.slice(5).replace('-','/')+' '+tm+'（読み込み・削除などの直前）'; }
function bkSnapSec(){
  return `<div class="sec"><h3>自動の控え（前の状態に戻す）</h3><p class="small muted" style="margin:0 0 6px">まちがえて消したときに使います。毎日1回と、読み込み・すべて削除の直前に、自動で控えを取っています（7日分）。</p><div id="bksnaps"><p class="muted small">読み込んでいます…</p></div></div>`;
}
async function bkSnapAfter(){
  const el=$('#bksnaps'); if(!el||el.dataset.w) return; el.dataset.w=1;
  const L=await bkSnapList(); if(!el.isConnected) return;
  if(L===null){ el.innerHTML='<p class="small">この画面では控えを使えません。</p>'; return; }
  if(!L.length){ el.innerHTML='<p class="small muted">まだ控えはありません（明日から増えます）。</p>'; return; }
  el.innerHTML=L.map(x=>`<div class="bksnap"><span><b>${h(bkSnapLabel(x.k))}</b><br><span class="small muted">人物${x.c.p}・施設${x.c.pl}・予定${x.c.e}・メモ${x.c.m}</span></span><button class="btn plain" data-act="bkback" data-k="${h(x.k)}">${UI.confirm==='bk:'+x.k?'本当に戻す':'この時に戻す'}</button></div>`).join('');
}
Object.assign(ACTS,{
  bkback:async(el,d)=>{ if(UI.confirm!=='bk:'+d.k){ UI.confirm='bk:'+d.k; render(); return; } UI.confirm='';
    try{ const j=JSON.parse(await ddbGet(d.k)); if(!j||!j.v) throw 0; bkSnapPre(); delete j.vault; if(j.kabuLock) delete j.kabu; bkApply(j); if(d.k==='link-before') S.set.linkOff=true; /* 戻した直後に、またつながないように */ save(); toast('戻しました'); stack=['home']; go('home',true); }catch(e){ toast('戻せませんでした'); } }
});
setTimeout(()=>{ bkStart().catch(()=>{}); },300);
