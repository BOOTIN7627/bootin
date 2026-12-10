/* ===== 12/9 本人：QRコードの読み取り（居酒屋の注文など）=====
   ・カメラを向けると読む（Android Chrome は標準の BarcodeDetector、使えない機種は同梱の jsQR）
   ・カメラが使えないときは「写真から読む」
   ・読めたら、開く前に行き先を大きな字で見せ、怪しいところがあれば注意を出してから「開く」 */
let QR={stream:null,timer:0,det:null,busy:false};
function qrStop(){ clearInterval(QR.timer); QR.timer=0; if(QR.stream){ QR.stream.getTracks().forEach(t=>t.stop()); QR.stream=null; } }
function vQr(){
  setTimeout(qrStart,0);
  return sub('QRコードを読む',`${more('<p>お店の注文のページなど、QRコードをカメラの枠に入れると読み取ります。読めたら、どこのページかを大きな字で見せます。よく確かめてから「開く」を押してください。</p><p>カメラが使えないときは、下の「スマホの写真から読む」か「BOOTINの写真帳から読む」で、QRコードの写真を選んでください。</p>')}
  <div id="qrbox"><div class="qrcam"><video id="qrv" playsinline muted autoplay></video><i class="qrframe"></i></div>
  <p class="qrmsg" id="qrmsg">カメラの用意をしています…</p></div>
  <div class="btns qrfiles"><button class="btn plain" data-act="qrpick">📱 スマホの写真から読む</button><button class="btn plain" data-act="qrbook">🗂️ BOOTINの写真帳から読む</button></div>`);
}
async function qrStart(){
  qrStop(); const v=document.getElementById('qrv'), m=document.getElementById('qrmsg'); if(!v) return;
  try{ if('BarcodeDetector' in window){ const f=await BarcodeDetector.getSupportedFormats(); if(f.includes('qr_code')) QR.det=new BarcodeDetector({formats:['qr_code']}); } }catch(e){ QR.det=null; }
  try{ QR.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}); }
  catch(e){ if(m) m.textContent='カメラが使えませんでした。下の「写真から読む」ボタンを使ってください。'; return; }
  if(!document.getElementById('qrv')){ qrStop(); return; }
  v.srcObject=QR.stream; await v.play().catch(()=>{});
  if(m) m.textContent='QRコードを枠の中に入れてください';
  const c=document.createElement('canvas'), x=c.getContext('2d',{willReadFrequently:true});
  QR.timer=setInterval(async()=>{ if(QR.busy) return; const vv=document.getElementById('qrv'); if(!vv){ qrStop(); return; } if(!vv.videoWidth) return; QR.busy=true;
    try{ const t=await qrRead(vv,c,x); if(t){ qrStop(); qrShow(t); } }catch(e){} QR.busy=false; },250);
}
async function qrRead(src,c,x){
  if(QR.det){ try{ const r=await QR.det.detect(src); if(r&&r[0]) return r[0].rawValue; }catch(e){} }
  if(typeof jsQR!=='function') return '';
  const w=src.videoWidth||src.naturalWidth||src.width, h=src.videoHeight||src.naturalHeight||src.height; const k=Math.min(1,800/Math.max(w,h));
  c.width=Math.round(w*k); c.height=Math.round(h*k); x.drawImage(src,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height); const r=jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'}); return r?r.data:'';
}
/* 怪しいところの点検（よくある手口だけ。安全とは言い切れないので、いつも確かめてもらう） */
function qrCheck(u){ const w=[];
  if(u.protocol==='http:') w.push('鍵のない「http」のページです。名前・電話番号・カード番号は入れないでください。');
  if(/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)||u.hostname.includes(':')) w.push('お店の名前ではなく、数字だけの住所のページです。');
  if(u.hostname.split('.').some(p=>p.startsWith('xn--'))) w.push('見た目が似た別の字を使った住所かもしれません。');
  if(/(^|\.)(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|ow\.ly|reurl\.cc|x\.gd|qr\.paps\.jp)$/i.test(u.hostname)) w.push('短くしたリンクです。開くと別のページへ移ります。');
  if(u.username||u.password||/@/.test(u.href.split('?')[0].replace(u.protocol+'//',''))) w.push('住所に「@」が入っています。本当の行き先が違うことがあります。');
  if(/^(javascript|data|file):/i.test(u.protocol)) w.push('ページではなく、動きを起こすリンクです。開かないでください。');
  return w; }
function qrShow(t){
  const b=document.getElementById('qrbox'); if(!b) return; let u=null; try{ u=new URL(t.trim()); }catch(e){}
  const web=u&&/^https?:$/.test(u.protocol);
  if(web){ const w=qrCheck(u);
    b.innerHTML=`<div class="qrres"><p class="small muted" style="margin:0">読み取ったページの行き先</p><div class="qrhost">${h(u.hostname)}</div><div class="qrurl">${h(u.href)}</div>
    ${w.length?`<div class="qrwarn"><b>⚠ ちょっと注意</b>${w.map(s=>`<p>${h(s)}</p>`).join('')}</div>`:`<p class="qrok">✓ 目立つ怪しい点はありませんでした。お店の名前と合っているか確かめてから開いてください。</p>`}
    <a class="btn ${w.length?'plain ':''}qropen" href="${h(u.href)}" target="_blank" rel="noopener noreferrer">🌐 このページを開く</a>
    <div class="btns"><button class="btn plain" data-act="qrcopy" data-t="${h(u.href)}">📋 コピー</button><button class="btn plain" data-act="qragain">📷 もう一度読む</button></div></div>`;
  } else if(u&&!/^(javascript|data|file|vbscript):/i.test(u.protocol)){
    b.innerHTML=`<div class="qrres"><p class="small muted" style="margin:0">読み取った内容（ほかのアプリで開くリンク）</p><div class="qrurl big">${h(t)}</div>
    <a class="btn qropen" href="${h(u.href)}">開く</a><div class="btns"><button class="btn plain" data-act="qrcopy" data-t="${h(t)}">📋 コピー</button><button class="btn plain" data-act="qragain">📷 もう一度読む</button></div></div>`;
  } else {
    b.innerHTML=`<div class="qrres"><p class="small muted" style="margin:0">読み取った内容（文字）</p><div class="qrurl big">${h(t)}</div>
    ${u?'<div class="qrwarn"><b>⚠ 開かないでください</b><p>ページではなく、動きを起こすリンクです。</p></div>':''}
    <div class="btns"><button class="btn plain" data-act="qrcopy" data-t="${h(t)}">📋 コピー</button><button class="btn plain" data-act="qragain">📷 もう一度読む</button></div></div>`;
  }
  if(navigator.vibrate) try{ navigator.vibrate(60); }catch(e){}
}
Object.assign(ACTS,{
  qrcopy:(el,d)=>{ navigator.clipboard&&navigator.clipboard.writeText(d.t).then(()=>toast('コピーしました'),()=>toast('コピーできませんでした')); },
  qragain:()=>{ render(); }
});
/* 12/10 本人「写真から読むが変な画面で動かない」：カメラを動かしたまま写真を選ぶと Android で画面が乱れるので、先にカメラを止める。
   選ぶ欄は画面の描き直しに左右されないよう、その場で作る。BOOTINの写真帳からも選べる */
async function qrFromImg(src){ const im=new Image(); await new Promise((ok,ng)=>{ im.onload=ok; im.onerror=ng; im.src=src; });
  const c=document.createElement('canvas'), x=c.getContext('2d',{willReadFrequently:true}); let r='';
  if(QR.det){ try{ const a=await QR.det.detect(im); if(a&&a[0]) r=a[0].rawValue; }catch(e){} }
  if(!r&&typeof jsQR==='function'){ for(const mx of [1200,800,1800]){ const k=Math.min(1,mx/Math.max(im.width,im.height)); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); x.drawImage(im,0,0,c.width,c.height); const d=x.getImageData(0,0,c.width,c.height); const q=jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'}); if(q){ r=q.data; break; } } }
  return r; }
function qrPaused(msg){ qrStop(); const b=document.getElementById('qrbox'); if(b) b.innerHTML=`<p class="qrmsg" id="qrmsg">${msg}</p><button class="btn plain w" data-act="qragain">📷 カメラで読む</button>`; }
async function qrDo(src,revoke){ qrPaused('写真を調べています…'); let r=''; try{ r=await qrFromImg(src); }catch(e){} if(revoke) URL.revokeObjectURL(src);
  if(r) qrShow(r); else { qrPaused('この写真からはQRコードが読めませんでした。QRコードを大きく、はっきり写した写真を選んでください。'); toast('読めませんでした'); } }
Object.assign(ACTS,{
  qrpick:()=>{ qrPaused('スマホの写真を選んでください'); const i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.style.display='none';
    i.addEventListener('change',()=>{ const f=i.files&&i.files[0]; i.remove(); if(f) qrDo(URL.createObjectURL(f),true); }); document.body.appendChild(i); i.click(); },
  qrbook:async()=>{ let L=[]; try{ L=(await phAll()).sort((a,b)=>(b.t||'').localeCompare(a.t||'')).slice(0,60); }catch(e){}
    sheet('🗂️ 写真帳から選ぶ',L.length?`<p class="small muted" style="margin:0 0 6px">QRコードが写っている写真を押してください。</p><div class="qrbook">${L.map(p=>`<button data-act="qrbookpick" data-id="${h(p.id)}"><img src="${p.thumb||p.img}" alt=""></button>`).join('')}</div>`:'<p>写真帳にまだ写真がありません。「スマホの写真から読む」を使ってください。</p>'); },
  qrbookpick:async(el,d)=>{ $('.sheet-bg')?.remove(); const p=await phGet(d.id); if(p) qrDo(p.img,false); }
});
window.addEventListener('hashchange',()=>{ if(!/^#qr/.test(location.hash)&&!/tools\/qr/.test(location.hash)) qrStop(); });
