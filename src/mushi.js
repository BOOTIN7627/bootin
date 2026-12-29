/* ===== 🔍 虫めがね（アイデアN9、本人 12/6 に採用）：カメラの映像を大きくして見る。撮った写真はどこにも残さない ===== */
const MS={stream:null,track:null,z:2,torch:false,freeze:false};
function vMushi(){
  return sub('虫めがね',`${more('<p>小さな字を大きくして見ます。見たい物にスマホを近づけすぎず、少し離してください。</p><p>「止める」を押すと画面が止まり、手を動かしてもゆっくり読めます。映した物は保存しません。</p>')}
  <div class="btns"><button class="btn w" id="msStart" data-act="msstart">🔍 虫めがねを使う</button></div>
  <div id="msBox" hidden>
    <div class="msview"><video id="msV" playsinline muted></video><canvas id="msC" hidden></canvas></div>
    <label class="mszoom" for="msZ">大きさ<input type="range" id="msZ" min="1" max="6" step="0.5" value="${MS.z}"></label>
    <div class="btns"><button class="btn" id="msFz" data-act="msfreeze">⏸️ 止める</button><button class="btn plain" id="msTo" data-act="mstorch" hidden>🔦 明かりを点ける</button></div>
  </div>
  <p class="small muted">初めての時は「カメラを使いますか」と聞かれます。「許可」を押してください。</p>`,{crumb:'設定・機能 › おすすめ機能・便利道具'});
}
function msZoom(){ for(const id of ['msV','msC']){ const e=document.getElementById(id); if(e) e.style.transform=`scale(${MS.z})`; } }
function msStop(){ try{ MS.stream&&MS.stream.getTracks().forEach(t=>t.stop()); }catch(e){} MS.stream=MS.track=null; MS.torch=false; MS.freeze=false; }
async function msStart(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ toast('このスマホではカメラを使えません'); return; }
  msStop();
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
    const v=document.getElementById('msV'); if(!v){ s.getTracks().forEach(t=>t.stop()); return; } /* 許可を待つ間に画面を離れた */
    MS.stream=s; MS.track=s.getVideoTracks()[0]; v.srcObject=s; await v.play().catch(()=>{});
    document.getElementById('msBox').hidden=false; document.getElementById('msStart').hidden=true; msZoom();
    const cap=MS.track.getCapabilities?MS.track.getCapabilities():{}; document.getElementById('msTo').hidden=!cap.torch;
  }catch(e){ msStop(); toast('カメラを使えませんでした（許可がないかもしれません）'); }
}
document.addEventListener('input',e=>{ if(e.target.id==='msZ'){ MS.z=+e.target.value; msZoom(); } });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&MS.stream){ msStop(); if(cur()==='tools/mushi') render(); } });
Object.assign(ACTS,{
  msstart:()=>msStart(),
  msfreeze:()=>{ const v=document.getElementById('msV'), c=document.getElementById('msC'), b=document.getElementById('msFz'); if(!v||!c) return;
    MS.freeze=!MS.freeze;
    if(MS.freeze){ c.width=v.videoWidth; c.height=v.videoHeight; c.getContext('2d').drawImage(v,0,0); }
    c.hidden=!MS.freeze; v.hidden=MS.freeze; b.textContent=MS.freeze?'▶️ もう一度動かす':'⏸️ 止める'; },
  mstorch:async el=>{ if(!MS.track) return; MS.torch=!MS.torch; try{ await MS.track.applyConstraints({advanced:[{torch:MS.torch}]}); el.textContent=MS.torch?'🔦 明かりを消す':'🔦 明かりを点ける'; }catch(e){ toast('明かりを点けられませんでした'); } }
});
