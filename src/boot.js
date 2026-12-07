
/* はじめ */
load();
if(!IN_FRAME) shareIn(); /* 共有→BOOTIN で来たとき */
if(!IN_FRAME){ const r=decodeURI(location.hash.slice(1)); if(r&&r!=='home') stack=(stack.length>1&&stack[stack.length-1]!==r)?stack.concat(r):['home',r]; /* 共有で来たときは 施設帳→店 の順に戻れるように */ try{ /* 12/7 本人：共有などで途中の画面から始まっても「もどる」で前の画面へ戻れるよう、履歴を積んでおく */ history.replaceState(null,'','#'+stack[0]); for(let i=1;i<stack.length;i++) history.pushState(null,'','#'+stack[i]); }catch(e){} }
render();
if('serviceWorker' in navigator && !IN_FRAME && location.protocol==='https:'){ const had=!!navigator.serviceWorker.controller; let rl=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(had&&!rl){ rl=true; location.reload(); } });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}); }

/* 立ち上がりの画面を、そっと消す */
(function(){ const sp=document.getElementById('splash'); if(!sp) return; setTimeout(()=>{ sp.style.opacity='0'; setTimeout(()=>sp.remove(),400); },700); })();
