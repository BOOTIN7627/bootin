/* ===== 🎰 ゲームコーナー（共通のお金「ぶー」）（設計図♥♥を前倒し、12/31）。
   ぶーは本物のお金と交換しない。S.boo={bal,day,month}：毎日1,000、毎月10,000を、開いた時に1回足す。ジュニアでは賭けるゲームは出さない。脳トレや絵合わせは前からある「簡単ゲーム」(student.js)を使う。 */
function booMoney(){ const t=today(), b=S.boo||(S.boo={bal:0,day:'',month:''}); let add=0;
  if(b.month!==t.slice(0,7)){ b.month=t.slice(0,7); add+=10000; } if(b.day!==t){ b.day=t; add+=1000; }
  if(add){ b.bal+=add; save(); toast('🐷 '+add.toLocaleString()+'ぶー もらいました'); } return b; }
const GM=[['slot','🎰','スロット','3つそろえる'],['chohan','🎲','丁半','さいころ2つの合計が偶数か奇数か'],['hilo','🃏','ハイ＆ロー','次の札は大きい？小さい？'],['roulette','🎡','ルーレット','赤か黒か、数字を当てる'],['bj','🂡','ブラックジャック','21に近づける'],['poker','🂮','ポーカー','5枚を1回だけ取りかえて役を作る'],['bingo','🔵','ビンゴ','40個の玉で、何列そろうか'],['derby','🏇','競馬（一発レース）','18頭。勝つ馬を1頭当てる。自分の馬も走る']];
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
  bj:G=>{ const on=G.p&&!G.done; return gmHead(G.msg,on)+(G.p?`<div style="text-align:center"><div class="small">親${G.done?'（'+gmScore(G.d)+'）':''}</div>${G.done?G.d.map(gmCard).join(''):gmCard(G.d[0])+gmBack}<div class="small" style="margin-top:8px">あなた（${gmScore(G.p)}）</div>${G.p.map(gmCard).join('')}</div>`:'')+(on?gmBtn('gmhit','もう1枚')+gmBtn('gmstand','これで勝負'):gmBtn('gmdeal','札を配る'))+'<p class="small muted">21をこえたら負け。勝つと2倍、はじめの2枚で21なら2.5倍です。親は17以上になるまで引きます。</p>'; },
  poker:G=>{ const on=G.p&&!G.done; return gmHead(G.msg,on)+(G.p?`<div style="display:flex;justify-content:center;gap:4px">${G.p.map((v,i)=>`<button data-act="pkhold" data-i="${i}" aria-pressed="${!!(G.keep&&G.keep[i])}" aria-label="${i+1}枚目を残す" style="background:none;border:0;padding:0;text-align:center" ${on?'':'disabled'}>${gmCard(v)}<div class="small">${on&&G.keep[i]?'✅残す':'　'}</div></button>`).join('')}</div>`:'')+(on?gmBtn('pkdraw','残す以外を取りかえる'):gmBtn('pkdeal','札を配る'))+'<p class="small muted">残したい札を押してから取りかえます（1回だけ）。倍率：J以上のワンペア1倍（戻る）・ツーペア2・スリーカード3・ストレート4・フラッシュ6・フルハウス9・フォーカード25・ストレートフラッシュ50。</p>'; },
  bingo:G=>gmHead(G.msg)+(G.card?`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:360px;margin:0 auto">${G.card.map((n,i)=>{ const hit=i===12||G.balls.includes(n); return `<div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;border:2px solid #333;border-radius:8px;font-size:1.3rem;font-weight:800;background:${hit?'#f5c518':'#fff'};color:#111">${i===12?'🐷':n}</div>`; }).join('')}</div><p class="small muted">出た玉：${G.balls.join('、')}</p>`:'')+gmBtn('bggo','かけて40個ひく')+'<p class="small muted">1列で2倍、2列で5倍、3列以上で20倍です。</p>',
  derby:G=>{ if(!G.pow) Object.assign(G,dbNew()); const wins=(S.derby&&S.derby.wins)||[];
    const run=G.order?`<div class="sec"><b>着順</b>${G.order.slice(0,3).map((h_,k)=>`<div>${['🥇','🥈','🥉'][k]} ${h_+1}番 ${h(dbName(h_))}</div>`).join('')}</div>${gmBtn('dbnext','次のレース')}`:`<div class="list">${G.pow.map((p,i)=>`<button class="row" data-act="dbpick" data-i="${i}" aria-pressed="${G.pick===i}" style="${G.pick===i?'outline:3px solid #f5c518':''}"><span class="em">${i===0?'🐷':'🐎'}</span><span class="t"><b>${i+1}番 ${h(dbName(i))}</b><span>${G.odds[i]}倍${i===0?'（あなたの馬）':''}</span></span></button>`).join('')}</div>${gmBtn('dbrun','この馬にかけてスタート')}`;
    return gmHead(G.msg)+run+`<div class="f" style="margin-top:14px"><label for="db-name">あなたの馬の名前</label><input id="db-name" maxlength="12" value="${h((S.derby&&S.derby.name)||'')}" placeholder="ぶーちん号"></div>${gmBtn('dbname','登録する')}
      <div class="sec"><b>🏆 表彰展示室（あなたの馬の優勝）</b>${wins.length?wins.slice().reverse().map(w=>`<div>🏆 ${h(w.n)}　${jpDate(w.d)}　${w.o}倍</div>`).join(''):'<div class="small muted">まだありません。</div>'}</div>`; }

};
/* ポーカーの役（倍率はかけた分を含む） */
const pkHand=h5=>{ const r=h5.map(v=>v%13||13).sort((a,b)=>a-b), cnt={}; r.forEach(x=>cnt[x]=(cnt[x]||0)+1); const n=Object.values(cnt).sort((a,b)=>b-a), flush=h5.every(v=>Math.floor(v/13)===Math.floor(h5[0]/13));
  const u=[...new Set(h5.map(v=>v%13))].sort((a,b)=>a-b), straight=u.length===5&&(u[4]-u[0]===4||u.join()==='0,9,10,11,12'), high=Object.keys(cnt).some(k=>cnt[k]===2&&+k>=10);
  if(straight&&flush) return ['ストレートフラッシュ',50]; if(n[0]===4) return ['フォーカード',25]; if(n[0]===3&&n[1]===2) return ['フルハウス',9]; if(flush) return ['フラッシュ',6]; if(straight) return ['ストレート',4]; if(n[0]===3) return ['スリーカード',3]; if(n[0]===2&&n[1]===2) return ['ツーペア',2]; if(high) return ['J以上のワンペア',1]; return ['役なし',0]; };
const gmDeck=()=>{ const d=[...Array(52).keys()]; for(let i=51;i>0;i--){ const j=gmRnd(i+1); [d[i],d[j]]=[d[j],d[i]]; } return d; };
const bgLines=()=>{ const L=[]; for(let i=0;i<5;i++){ L.push([0,1,2,3,4].map(j=>i*5+j),[0,1,2,3,4].map(j=>j*5+i)); } L.push([0,6,12,18,24],[4,8,12,16,20]); return L; };
/* 競馬：18頭。強さは毎レース変わり、倍率は強さから決める。名前はすべてオリジナル */
const DB_NAMES=['コブタノホシ','アサヤケダッシュ','ネボスケキング','ハナマルスター','ニンジンダイスキ','ソヨカゼボーイ','ヒダマリヒメ','ドロンコレーサー','オヤツマダカナ','ツキミダンゴ','マイペースオー','カゼマカセ','サクラフブキ','ユキダルマ','ナツヤスミ','モミジランナー','フユゴモリ'];
const dbNew=()=>{ const pow=[...Array(18)].map(()=>0.3+Math.random()*Math.random()*3), sum=pow.reduce((a,b)=>a+b,0); return {pow,odds:pow.map(p=>Math.max(1.5,Math.round(0.85*sum/p*10)/10)),pick:-1,order:null,msg:''}; };
const dbName=i=>i===0?((S.derby&&S.derby.name)||'ぶーちん号'):DB_NAMES[i-1];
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
  pkdeal:()=>{ const G=gmG('poker'); if(G.p&&!G.done) return; const bet=gmTake(); if(!bet) return; const deck=gmDeck(); Object.assign(G,{deck,p:deck.splice(0,5),keep:[false,false,false,false,false],bet,done:false,msg:''}); render(); },
  pkhold:(el,d)=>{ const G=gmG('poker'); if(!G.p||G.done) return; G.keep[+d.i]=!G.keep[+d.i]; render(); },
  pkdraw:()=>{ const G=gmG('poker'); if(!G.p||G.done) return; G.p=G.p.map((v,i)=>G.keep[i]?v:G.deck.pop()); G.done=true; const [name,x]=pkHand(G.p); gmEnd(G,G.bet*x,G.bet); G.msg=name+'。'+G.msg; render(); },
  bggo:()=>{ const bet=gmTake(); if(!bet) return; const G=gmG('bingo'), pick=(a,n)=>{ const s=a.slice(), o=[]; while(o.length<n) o.push(s.splice(gmRnd(s.length),1)[0]); return o; };
    const cols=[0,1,2,3,4].map(c=>pick([...Array(15)].map((_,i)=>c*15+i+1),5)); G.card=[...Array(25)].map((_,i)=>cols[i%5][Math.floor(i/5)]); G.balls=pick([...Array(75)].map((_,i)=>i+1),40);
    const L=bgLines().filter(l=>l.every(i=>i===12||G.balls.includes(G.card[i]))).length; gmEnd(G,bet*(L>=3?20:L===2?5:L===1?2:0),bet); G.msg=L+'列。'+G.msg; render(); },
  dbpick:(el,d)=>{ const G=gmG('derby'); if(G.order) return; G.pick=+d.i; render(); },
  dbrun:()=>{ const G=gmG('derby'); if(G.order) return; if(G.pick<0){ toast('馬を1頭えらんでください'); return; } const bet=gmTake(); if(!bet) return;
    const rest=G.pow.map((p,i)=>[i,p]); G.order=[]; while(rest.length){ let r=Math.random()*rest.reduce((a,b)=>a+b[1],0), k=0; while(k<rest.length-1&&(r-=rest[k][1])>0) k++; G.order.push(rest.splice(k,1)[0][0]); }
    const win=G.order[0]===G.pick?Math.round(bet*G.odds[G.pick]):0;
    if(G.order[0]===0){ S.derby=S.derby||{}; (S.derby.wins=S.derby.wins||[]).push({d:today(),n:dbName(0),o:G.odds[0]}); }
    gmEnd(G,win,bet); G.msg='優勝は '+(G.order[0]+1)+'番 '+dbName(G.order[0])+'。'+G.msg; render(); window.scrollTo(0,0); },
  dbnext:()=>{ Object.assign(gmG('derby'),dbNew()); render(); window.scrollTo(0,0); },
  dbname:()=>{ const v=(document.getElementById('db-name')||{}).value||''; S.derby={...(S.derby||{}),name:v.trim()}; save(); toast('登録しました'); render(); },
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
