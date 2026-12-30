
/* はじめ */
load();
if(!IN_FRAME&&typeof gOkIn==='function') gOkIn();
if(!IN_FRAME){ if(!(typeof evIn==='function'&&evIn())&&!shareIn()) shareRestore(); } /* 共有→BOOTIN で来たとき（開き直しても「入れました」を出す） */
/* アイコン長押しの近道（アイデアN6）：?go=day などで開いたら、その画面へ */
if(!IN_FRAME){ const g=new URLSearchParams(location.search).get('go'); if(['day','memo','kaimono','cal'].includes(g)&&!location.hash){ try{ history.replaceState(null,'',location.pathname+'?app=2#'+g); }catch(e){} } }
if(!IN_FRAME){ const r=decodeURI(location.hash.slice(1)); if(r&&r!=='home') stack=(stack.length>1&&stack[stack.length-1]!==r)?stack.concat(r):/^(place|pledit)\//.test(r)?['home','places',r]:['home',r]; /* 12/8 店のページで開き直しても、もどる→登録したお店 */ /* 共有で来たときは 施設帳→店 の順に戻れるように */ try{ /* 12/7 本人：共有などで途中の画面から始まっても「もどる」で前の画面へ戻れるよう、履歴を積んでおく */ history.replaceState(null,'','#'+stack[0]); for(let i=1;i<stack.length;i++) history.pushState(null,'','#'+stack[i]); }catch(e){} }
render();
if('serviceWorker' in navigator && !IN_FRAME && location.protocol==='https:'){ const had=!!navigator.serviceWorker.controller; let rl=false;
  /* 12/18 本人：開いてすぐ触ると立ち上がりの画面に戻るのはやめる。新しい版が届いても、見ている間は何もしない。
     画面が裏に回ったときにだけ、そっと読み直す（次に開くと新しい版）。知らせの帯も出さない */
  let want=false; const quiet=()=>{ want=true; if(document.hidden&&!rl){ rl=true; location.reload(); } };
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(had) quiet(); });
  navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.t==='fresh') quiet(); });
  document.addEventListener('visibilitychange',()=>{ if(want&&document.hidden&&!rl){ rl=true; location.reload(); } });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}); }

/* 12/19 体験版のポスター（カードから来たとき・初めての人に1回だけ） */
taikenPoster();
if(!document.querySelector('.tkp')) nengaCard();
/* 立ち上がりの画面を、そっと消す */
(function(){ const sp=document.getElementById('splash'); if(!sp) return; setTimeout(()=>{ sp.style.opacity='0'; setTimeout(()=>sp.remove(),400); },700); })();
