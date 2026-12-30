/* ===== 🎰 ゲームコーナー（共通のお金「ぶー」）（設計図♥♥を前倒し、12/31）。
   ぶーは本物のお金と交換しない。S.boo={bal,day,month}：毎日1,000、毎月10,000を、開いた時に1回足す。ジュニアでは賭けるゲームは出さない。脳トレや絵合わせは前からある「簡単ゲーム」(student.js)を使う。 */
function booMoney(){ const t=today(), b=S.boo||(S.boo={bal:0,day:'',month:''}); let add=0;
  if(b.month!==t.slice(0,7)){ b.month=t.slice(0,7); add+=10000; } if(b.day!==t){ b.day=t; add+=1000; }
  if(add){ b.bal+=add; save(); toast('🐷 '+add.toLocaleString()+'ぶー もらいました'); } return b; }
const GM=[['slot','🎰','スロット','3つそろえる'],['chohan','🎲','丁半','さいころ2つの合計が偶数か奇数か'],['hilo','🃏','ハイ＆ロー','次の札は大きい？小さい？'],['roulette','🎡','ルーレット','赤か黒か、数字を当てる'],['bj','🂡','ブラックジャック','21に近づける']];
const gmRnd=n=>Math.floor(Math.random()*n);
const gmBet=()=>Math.min(UI.gmBet||100,S.boo.bal);
function gmPay(win){ S.boo.bal+=win; save(); }
/* 賭けの分を先に引く。足りなければ false */
function gmTake(){ const n=gmBet(); if(n<=0){ toast('ぶーがありません。あしたまた もらえます'); return 0; } S.boo.bal-=n; save(); return n; }
const gmHead=(msg,locked)=>`<div class="sec" style="text-align:center"><div style="font-size:1.4rem;font-weight:800">🐷 ${S.boo.bal.toLocaleString()} ぶー</div>
  <div class="small">かけるぶー</div><div class="chips" style="justify-content:center">${[10,100,500,1000].map(n=>`<button class="chip" aria-pressed="${(UI.gmBet||100)===n}" data-act="gmbet" data-n="${n}" ${locked?'disabled':''}>${n}</button>`).join('')}</div></div>
  <p style="text-align:center;font-size:1.2rem;font-weight:700;min-height:1.6em" aria-live="polite">${msg||''}</p>`;
const gmBig=t=>`<div style="text-align:center;font-size:3.6rem;line-height:1.4;letter-spacing:.1em">${t}</div>`;
const gmBtn=(act,t,d='')=>`<button class="btn big" style="width:100%;margin-top:8px" data-act="${act}" ${d}>${t}</button>`;
const gmCard=v=>{ const s='♠♥♦♣'[Math.floor(v/13)], n=['A','2','3','4','5','6','7','8','9','10','J','Q','K'][v%13]; return `<span style="display:inline-block;min-width:2.6em;padding:8px 6px;margin:3px;border:2px solid #333;border-radius:10px;background:#fff;color:${s==='♥'||s==='♦'?'#c0392b':'#111'};font-size:1.6rem;font-weight:800;text-align:center">${s}${n}</span>`; };
const gmBack='<span style="display:inline-block;min-width:2.6em;padding:8px 6px;margin:3px;border:2px solid #333;border-radius:10px;background:#6a4c93;color:#fff;font-size:1.6rem;text-align:center">？</span>';
const SL_SYM=['🐷','🍒','🔔','🍋','⭐','7️⃣'];
const gmScore=h=>{ let t=0,a=0; for(const v of h){ const r=v%13; t+=r===0?11:Math.min(r+1,10); if(r===0) a++; } while(t>21&&a){ t-=10; a--; } return t; };
const RL_RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
const gmViews={
  slot:G=>gmHead(G.msg)+gmBig((G.r||[0,0,0]).map(i=>SL_SYM[i]).join(''))+gmBtn('gmslot','まわす')+'<p class="small muted">7️⃣が3つで30倍、🐷が3つで20倍、ほかの3つは10倍、🍒が2つで2倍です。</p>',
  chohan:G=>gmHead(G.msg)+gmBig(G.r?G.r.map(i=>'⚀⚁⚂⚃⚄⚅'[i]).join(' '):'🎲 🎲')+gmBtn('gmcho','丁（偶数）','data-v="0"')+gmBtn('gmcho','半（奇数）','data-v="1"')+'<p class="small muted">当たると2倍です。</p>',
  hilo:G=>{ if(G.c==null) G.c=gmRnd(52); return gmHead(G.msg)+`<div style="text-align:center">${gmCard(G.c)} → ${G.n!=null?gmCard(G.n):gmBack}</div>`+(G.n==null?gmBtn('gmhilo','⬆️ 大きい','data-v="1"')+gmBtn('gmhilo','⬇️ 小さい','data-v="-1"'):gmBtn('gmnext','次へ'))+'<p class="small muted">当たると2倍。同じ数は引き分けで戻ります。Aがいちばん小さい数です。</p>'; },
  roulette:G=>gmHead(G.msg)+gmBig(G.r==null?'🎡':`<span style="display:inline-block;min-width:2.2em;border-radius:50%;background:${G.r===0?'#2f855a':RL_RED.includes(G.r)?'#c0392b':'#222'};color:#fff">${G.r}</span>`)+gmBtn('gmrl','🔴 赤（2倍）','data-v="red"')+gmBtn('gmrl','⚫ 黒（2倍）','data-v="black"')+`<div class="f"><label for="gm-num">数字で当てる（0〜36、36倍）</label><input id="gm-num" inputmode="numeric" value="${h(UI.gmNum||'7')}"></div>`+gmBtn('gmrl','この数字にかける','data-v="num"'),
  bj:G=>{ const on=G.p&&!G.done; return gmHead(G.msg,on)+(G.p?`<div style="text-align:center"><div class="small">親${G.done?'（'+gmScore(G.d)+'）':''}</div>${G.done?G.d.map(gmCard).join(''):gmCard(G.d[0])+gmBack}<div class="small" style="margin-top:8px">あなた（${gmScore(G.p)}）</div>${G.p.map(gmCard).join('')}</div>`:'')+(on?gmBtn('gmhit','もう1枚')+gmBtn('gmstand','これで勝負'):gmBtn('gmdeal','札を配る'))+'<p class="small muted">21をこえたら負け。勝つと2倍、はじめの2枚で21なら2.5倍です。親は17以上になるまで引きます。</p>'; }
};
const gmG=k=>{ UI.gm=UI.gm||{}; return UI.gm[k]||(UI.gm[k]={}); };
function vGameC(arg){
  const C={crumb:'おたのしみ › ゲーム',noNext:1}, jr=S.set.mode==='student'; booMoney();
  if(arg&&gmViews[arg]&&!jr){ const g=GM.find(x=>x[0]===arg); return sub(g[1]+' '+g[2],gmViews[arg](gmG(arg)),C); }
  return sub('🎰 ゲームコーナー',`${more('<p>「ぶー」はこのアプリの中だけの遊びのお金です。本物のお金や品物とは交換しません。</p><p>毎日1,000ぶー、毎月10,000ぶーがもらえます。</p>')}
    <p style="text-align:center;font-size:1.4rem;font-weight:800">🐷 ${S.boo.bal.toLocaleString()} ぶー</p>
    ${jr?'<p>ジュニアの画面では、賭けるゲームは出しません。</p>':`<div class="list">${GM.map(([k,e,n,d])=>`<button class="row" data-go="gamec/${k}"><span class="em">${e}</span><span class="t"><b>${n}</b><span>${d}</span></span></button>`).join('')}</div>`}
    <div class="btns"><button class="btn plain" data-go="hajime">🧠 脳トレなどの簡単ゲーム</button></div>`,C);
}
function gmEnd(G,win,bet){ gmPay(win); G.msg=win>bet?'🎉 当たり！ '+win.toLocaleString()+'ぶー':win===bet?'引き分け（戻ります）':'残念！'; render(); }
Object.assign(ACTS,{
  gmbet:(el,d)=>{ UI.gmBet=+d.n; render(); },
  gmslot:()=>{ const bet=gmTake(); if(!bet) return; const G=gmG('slot'), r=[gmRnd(6),gmRnd(6),gmRnd(6)]; G.r=r; const same=r[0]===r[1]&&r[1]===r[2], ch=r.filter(i=>i===1).length;
    gmEnd(G,same?bet*(r[0]===5?30:r[0]===0?20:10):ch===2?bet*2:0,bet); },
  gmcho:(el,d)=>{ const bet=gmTake(); if(!bet) return; const G=gmG('chohan'); G.r=[gmRnd(6),gmRnd(6)]; const sum=G.r[0]+G.r[1]+2; gmEnd(G,sum%2===+d.v?bet*2:0,bet); G.msg=sum+'で'+(sum%2?'半':'丁')+'。'+G.msg; render(); },
  gmhilo:(el,d)=>{ const G=gmG('hilo'); if(G.n!=null) return; const bet=gmTake(); if(!bet) return; do{ G.n=gmRnd(52); }while(G.n===G.c); const diff=Math.sign(G.n%13-G.c%13); gmEnd(G,diff===0?bet:diff===+d.v?bet*2:0,bet); },
  gmnext:()=>{ const G=gmG('hilo'); G.c=G.n; G.n=null; G.msg=''; render(); },
  gmrl:(el,d)=>{ let num=null; if(d.v==='num'){ UI.gmNum=(document.getElementById('gm-num')||{}).value||''; const s=UI.gmNum.normalize('NFKC').trim(); num=/^\d+$/.test(s)?+s:-1; if(num<0||num>36){ toast('0から36の数字を入れてください'); return; } }
    const bet=gmTake(); if(!bet) return; const G=gmG('roulette'); G.r=gmRnd(37); const red=RL_RED.includes(G.r);
    gmEnd(G,d.v==='num'?(G.r===num?bet*36:0):(G.r!==0&&(d.v==='red')===red?bet*2:0),bet); },
  gmdeal:()=>{ const G=gmG('bj'); if(G.p&&!G.done) return; const bet=gmTake(); if(!bet) return; const deck=[...Array(52).keys()]; for(let i=51;i>0;i--){ const j=gmRnd(i+1); [deck[i],deck[j]]=[deck[j],deck[i]]; }
    Object.assign(G,{deck,p:[deck.pop(),deck.pop()],d:[deck.pop(),deck.pop()],bet,done:false,msg:''}); if(gmScore(G.p)===21){ G.done=true; gmEnd(G,gmScore(G.d)===21?bet:Math.round(bet*2.5),bet); } else render(); },
  gmhit:()=>{ const G=gmG('bj'); if(!G.p||G.done) return; G.p.push(G.deck.pop()); if(gmScore(G.p)>21){ G.done=true; gmEnd(G,0,G.bet); } else if(gmScore(G.p)===21) ACTS.gmstand(); else render(); },
  gmstand:()=>{ const G=gmG('bj'); if(!G.p||G.done) return; while(gmScore(G.d)<17) G.d.push(G.deck.pop()); G.done=true; const a=gmScore(G.p), b=gmScore(G.d); gmEnd(G,b>21||a>b?G.bet*2:a===b?G.bet:0,G.bet); }
});
