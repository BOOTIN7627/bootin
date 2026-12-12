/* 12/13 本人OK：「ライト」1つ（おすすめ機能・暮らしの道具）。
   ① カメラのライト（Androidの Chrome だけ。明るさはスマホの標準以上にはできない。iPhoneはコントロールセンターのライトを案内）
   ② 画面ライト：どのスマホでも画面いっぱいを白・赤・緑・青・黄で光らせる（画面が消えないようにする、暗い赤＝目にやさしい、点滅も）
   ③ 画面の明るさはアプリから上げられないので、上げ方を案内する */
const LT={stream:null,track:null,on:false,lock:null,blink:null};
const LT_COL=[['#FFFFFF','白','#222'],['#FF2A2A','赤','#fff'],['#5A0000','暗い赤','#E8B0B0'],['#22CC44','緑','#fff'],['#2A6BFF','青','#fff'],['#FFD400','黄','#222']];
const ltIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function vLight(){
  const ios=ltIOS();
  return sub('ライト',`${more('<b>カメラのライト</b>はスマホの裏のライトを点けます（Androidのスマホだけ。明るさはスマホの標準のライトと同じです）。<br><b>画面ライト</b>はどのスマホでも使えます。画面いっぱいが光り、画面を押すと戻ります。<br>画面ライトをもっと明るくしたいときは、画面の上から下へ指でなぞり、明るさの棒を右いっぱいにしてください。')}
  <div class="sec ltsec">
    <button class="btn big ltmain ${LT.on?'on':''}" id="ltTorch" data-act="lttorch">${LT.on?'🔦 カメラのライトを消す':'🔦 カメラのライトを点ける'}</button>
    ${ios?'<p class="small ltnote">iPhoneはアプリからライトを点けられません。画面の右上から下へなぞり、🔦 のボタンを押してください。下の「画面ライト」はiPhoneでも使えます。</p>':'<p class="small muted ltnote">初めての時は「カメラを使いますか」と聞かれます。「許可」を押してください。</p>'}
  </div>
  <div class="sec"><h3>💡 画面ライト（どのスマホでも）</h3>
    <div class="ltcols">${LT_COL.map(([c,n,tx])=>`<button class="ltc" style="background:${c};color:${tx}" data-act="ltscreen" data-c="${c}">${n}</button>`).join('')}</div>
    <button class="btn plain ltblink" data-act="ltscreen" data-c="#FF2A2A" data-b="1">🚨 赤く点滅（合図・目印に）</button>
    <p class="small muted">暗い赤は、夜に目がくらまないやさしい光です。画面を押すと戻ります。</p>
  </div>`,{crumb:'設定・機能 › おすすめ機能・便利道具'});
}
async function ltTorchOn(){
  if(ltIOS()){ toast('iPhoneは画面の右上から下へなぞり、🔦を押してください'); return; }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ toast('このスマホではカメラのライトを使えません。画面ライトを使ってください'); return; }
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});
    const tr=s.getVideoTracks()[0]; const cap=tr.getCapabilities?tr.getCapabilities():{};
    if(!cap.torch){ s.getTracks().forEach(t=>t.stop()); toast('このスマホはアプリからライトを点けられません。画面ライトを使ってください'); return; }
    await tr.applyConstraints({advanced:[{torch:true}]});
    LT.stream=s; LT.track=tr; LT.on=true; ltBtn();
  }catch(e){ ltTorchOff(); toast('ライトを点けられませんでした（カメラの許可がないかもしれません）'); }
}
function ltTorchOff(){ try{ if(LT.track) LT.track.applyConstraints({advanced:[{torch:false}]}).catch(()=>{}); }catch(e){} try{ LT.stream&&LT.stream.getTracks().forEach(t=>t.stop()); }catch(e){} LT.stream=LT.track=null; LT.on=false; ltBtn(); }
function ltBtn(){ const b=document.getElementById('ltTorch'); if(b){ b.classList.toggle('on',LT.on); b.textContent=LT.on?'🔦 カメラのライトを消す':'🔦 カメラのライトを点ける'; } }
function ltStop(){ if(LT.on) ltTorchOff(); ltScreenOff(); } /* 画面を離れたら消す（app.js render） */
async function ltScreen(c,blink){
  ltScreenOff();
  const o=document.createElement('div'); o.className='ltover'; o.style.background=c; o.setAttribute('role','button'); o.setAttribute('aria-label','画面ライト（押すと戻る）');
  o.innerHTML='<span class="lthint">押すと戻ります</span>'; o.onclick=ltScreenOff; document.body.appendChild(o);
  if(blink){ let v=true; LT.blink=setInterval(()=>{ v=!v; o.style.background=v?c:'#000'; },500); }
  try{ if('wakeLock' in navigator) LT.lock=await navigator.wakeLock.request('screen'); }catch(e){}
  try{ const el=document.documentElement; if(el.requestFullscreen&&!document.fullscreenElement) el.requestFullscreen().catch(()=>{}); }catch(e){}
}
function ltScreenOff(){ const o=document.querySelector('.ltover'); if(o) o.remove(); if(LT.blink){ clearInterval(LT.blink); LT.blink=null; } try{ LT.lock&&LT.lock.release(); }catch(e){} LT.lock=null; try{ if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&LT.on) ltTorchOff(); });
Object.assign(ACTS,{
  lttorch:()=>{ LT.on?ltTorchOff():ltTorchOn(); },
  ltscreen:(el,d)=>{ ltScreen(d.c,!!d.b); }
});
