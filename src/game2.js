/* ===== 頭と対局（設計図♥♥、12/31）：落ちものパズル・麻雀牌合わせ・花合わせ（花札）。絵はすべて文字と色の自作、賭けはしない ===== */
const G2C={crumb:'おたのしみ › ゲーム',noNext:1};
const g2Best=(k,v,low)=>{ const b=S.g2||(S.g2={}); if(b[k]==null||(low?v<b[k]:v>b[k])){ b[k]=v; save(); return true; } return false; };
const g2Sh=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* ---- 落ちものパズル：同じ色が3つ以上つながると消える ---- */
const DW=6, DH=10, DCOL=['#e74c3c','#2e86de','#27ae60','#f1c40f'], DMARK=['●','▲','■','★'];
let DP=null, dpT=0;
const dpStop=()=>{ clearInterval(dpT); dpT=0; };
const dpRun=()=>{ dpStop(); dpT=setInterval(dpStep,650); };
function dpNew(){ DP={b:Array(DW*DH).fill(-1),score:0,over:false,p:null,next:Math.floor(Math.random()*4),pause:false}; dpSpawn(); dpRun(); }
function dpSpawn(){ const x=2; if(DP.b[x]>=0){ DP.over=true; DP.p=null; dpStop(); g2Best('drop',DP.score); return; } DP.p={x,y:0,c:DP.next}; DP.next=Math.floor(Math.random()*4); }
const dpFree=(x,y)=>x>=0&&x<DW&&y<DH&&DP.b[y*DW+x]<0;
function dpClear(){ let chain=0; for(;;){ const seen=new Set(), gone=[]; for(let i=0;i<DW*DH;i++){ if(DP.b[i]<0||seen.has(i)) continue; const g=[i]; seen.add(i);
      for(let k=0;k<g.length;k++){ const j=g[k], x=j%DW; [x>0?j-1:-1,x<DW-1?j+1:-1,j-DW,j+DW].forEach(n=>{ if(n>=0&&n<DW*DH&&!seen.has(n)&&DP.b[n]===DP.b[i]){ seen.add(n); g.push(n); } }); }
      if(g.length>=3) gone.push(...g); }
    if(!gone.length) return; chain++; gone.forEach(i=>DP.b[i]=-1); DP.score+=gone.length*10*chain;
    for(let x=0;x<DW;x++){ const col=[]; for(let y=DH-1;y>=0;y--) if(DP.b[y*DW+x]>=0) col.push(DP.b[y*DW+x]); for(let y=DH-1,k=0;y>=0;y--,k++) DP.b[y*DW+x]=k<col.length?col[k]:-1; } } }
function dpLand(){ const p=DP.p; DP.b[p.y*DW+p.x]=p.c; dpClear(); dpSpawn(); }
function dpStep(){ if(!DP||DP.over||DP.pause||!DP.p) return; if(!document.getElementById('dp-board')){ dpStop(); return; } if(dpFree(DP.p.x,DP.p.y+1)) DP.p.y++; else dpLand(); dpDraw(); }
function dpCells(){ return DP.b.map((v,i)=>{ const c=DP.p&&DP.p.y*DW+DP.p.x===i?DP.p.c:v; return `<div style="aspect-ratio:1;border-radius:8px;background:${c<0?'#eee':DCOL[c]};color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.1rem">${c<0?'':DMARK[c]}</div>`; }).join(''); }
const dpInfo=()=>`点数 <b>${DP.score}</b>　次 <span style="color:${DCOL[DP.next]}">${DMARK[DP.next]}</span>${DP.over?'　<b>おしまい</b>':DP.pause?'　（休み中）':''}`;
function dpDraw(){ const b=document.getElementById('dp-board'); if(!b) return; b.innerHTML=dpCells(); document.getElementById('dp-info').innerHTML=dpInfo(); }
function vDrop(){
  const best=(S.g2||{}).drop;
  if(!DP) return sub('🟥 落ちものパズル',`<p>落ちてくる玉を左右に動かします。同じ色が3つ以上、縦か横につながると消えます。</p>${best?`<p>一番：<b>${best}点</b></p>`:''}<button class="btn big" style="width:100%" data-act="dpnew">始める</button>`,G2C);
  const btn=(k,t,l)=>`<button class="btn" style="flex:1;font-size:1.5rem" data-act="dpkey" data-k="${k}" aria-label="${l}">${t}</button>`;
  return sub('🟥 落ちものパズル',`<p id="dp-info" style="text-align:center;margin:4px 0">${dpInfo()}</p><div id="dp-board" style="display:grid;grid-template-columns:repeat(${DW},1fr);gap:3px;max-width:240px;margin:0 auto">${dpCells()}</div>
    <div style="display:flex;gap:8px;margin-top:10px">${btn('l','◀','左')}${btn('d','▼','下へ落とす')}${btn('r','▶','右')}</div><div class="btns"><button class="btn plain" data-act="dpkey" data-k="p">${DP.pause?'つづける':'休む'}</button><button class="btn plain" data-act="dpnew">はじめから</button></div>`,G2C);
}
/* ---- 麻雀牌合わせ：左か右があいている牌から、同じ2枚を取る ---- */
const MJ_FACE=['一|萬','三|萬','五|萬','九|萬','二|筒','四|筒','七|筒','三|索','六|索','八|索','東| ','南| ','西| ','北| ','白| ','發| ','中| ','花| '];
let MJ=null;
const mjFree=i=>{ const x=i%6; return x===0||x===5||MJ.t[i-1]==null||MJ.t[i+1]==null; };
const mjMoves=()=>{ const m={}; MJ.t.forEach((v,i)=>{ if(v!=null&&mjFree(i)) m[v]=(m[v]||0)+1; }); return Object.values(m).some(n=>n>1); };
/* 必ず最後まで取れる並びを作る：牌のある場所（at）から、取れる2か所を順にえらんで同じ牌を置く */
function mjFill(at,faces){ const rest=at.slice(), t=Array(36).fill(null);
  faces.forEach(f=>{ const free=rest.filter(i=>{ const x=i%6; return x===0||x===5||!rest.includes(i-1)||!rest.includes(i+1); }); g2Sh(free).slice(0,2).forEach(i=>{ t[i]=f; rest.splice(rest.indexOf(i),1); }); });
  return t; }
function mjNew(){ MJ={t:mjFill([...Array(36).keys()],g2Sh([...Array(18).keys()])),sel:-1,start:Date.now(),sec:0}; }
function vMahjong(){
  const best=(S.g2||{}).mj;
  if(!MJ) return sub('🀄 麻雀牌合わせ',`<p>同じ牌を2枚ずつ取ります。左か右があいている牌だけ取れます。全部取れたら勝ちです。</p>${best?`<p>一番：<b>${best}秒</b></p>`:''}<button class="btn big" style="width:100%" data-act="mjnew">始める</button>`,G2C);
  const left=MJ.t.filter(v=>v!=null).length, stuck=left&&!mjMoves();
  return sub('🀄 麻雀牌合わせ',`<p style="text-align:center">残り ${left}枚${left?'':`　🎉 全部取れました！ ${MJ.sec}秒`}${stuck?'　取れる組がありません':''}</p>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${MJ.t.map((v,i)=>{ if(v==null) return '<div></div>'; const [a,b]=MJ_FACE[v].split('|'), free=mjFree(i);
      return `<button data-act="mjtap" data-i="${i}" aria-label="${a}${b}${free?'':'（まだ取れない）'}" style="aspect-ratio:3/4;border:2px solid #555;border-bottom-width:5px;border-radius:7px;background:${MJ.sel===i?'#f5c518':free?'#fffdf4':'#cfcabb'};color:${v===15?'#1e7d32':v===16?'#c0392b':'#111'};font-size:1.25rem;font-weight:800;line-height:1.15;padding:0">${a}<br>${b.trim()}</button>`; }).join('')}</div>
    <div class="btns">${stuck?'<button class="btn" data-act="mjmix">残りを混ぜる</button>':''}<button class="btn plain" data-act="mjnew">はじめから</button></div>`,G2C);
}
/* ---- 花合わせ（花札）：同じ月の札を取る。1人と相手（アプリ） ---- */
const HF_M=['松','梅','桜','藤','菖蒲','牡丹','萩','芒','菊','紅葉','柳','桐'];
const HF_K={L:['光',20],T:['タネ',10],S:['短冊',5],C:['かす',1]};
const HF_DECK=['LSCC','TSCC','LSCC','TSCC','TSCC','TSCC','TSCC','LTCC','TSCC','TSCC','LTSC','LCCC'].join('').split('').map((k,i)=>({m:Math.floor(i/4),k}));
let HF=null;
const hfCard=(i,attr='',on=false)=>{ const c=HF_DECK[i], [n,p]=HF_K[c.k]; return `<button ${attr} aria-label="${c.m+1}月 ${HF_M[c.m]} ${n}" style="width:100%;border:3px solid ${on?'#f5c518':'#222'};border-radius:8px;background:${c.k==='L'?'#fbe7a1':c.k==='T'?'#dcefe0':c.k==='S'?'#f8dbe0':'#fff'};color:#111;padding:6px 0;line-height:1.2"><span style="font-size:.75rem">${c.m+1}月</span><br><b style="font-size:1.1rem">${HF_M[c.m]}</b><br><span style="font-size:.75rem">${n}${p}</span></button>`; };
const hfPts=a=>a.reduce((s,i)=>s+HF_K[HF_DECK[i].k][1],0);
function hfNew(){ const d=g2Sh([...Array(48).keys()]); HF={me:d.splice(0,8),cpu:d.splice(0,8),field:d.splice(0,8),deck:d,got:[],cgot:[],msg:'手札を1枚押してください'}; }
/* 出した札：同じ月が場にあれば点の高い1枚と一緒に取り、なければ場に置く */
function hfPut(c,pile){ const same=HF.field.filter(i=>HF_DECK[i].m===HF_DECK[c].m);
  if(!same.length){ HF.field.push(c); return 0; }
  const take=same.length===3?same:[same.sort((a,b)=>HF_K[HF_DECK[b].k][1]-HF_K[HF_DECK[a].k][1])[0]];
  HF.field=HF.field.filter(i=>!take.includes(i)); pile.push(c,...take); return take.length+1; }
function hfTurn(c,hand,pile){ hand.splice(hand.indexOf(c),1); let n=hfPut(c,pile); if(HF.deck.length) n+=hfPut(HF.deck.pop(),pile); return n; }
function hfPlay(c){ if(!HF||!HF.me.includes(c)) return; const n=hfTurn(c,HF.me,HF.got);
  let m=0; if(HF.cpu.length){ const val=i=>{ const s=HF.field.filter(f=>HF_DECK[f].m===HF_DECK[i].m); return s.length?HF_K[HF_DECK[i].k][1]+Math.max(...s.map(f=>HF_K[HF_DECK[f].k][1]))+100:-HF_K[HF_DECK[i].k][1]; }; const pick=HF.cpu.slice().sort((a,b)=>val(b)-val(a))[0]; m=hfTurn(pick,HF.cpu,HF.cgot); }
  HF.msg=`あなたは${n}枚、相手は${m}枚取りました`;
  if(!HF.me.length){ const a=hfPts(HF.got), b=hfPts(HF.cgot); HF.msg=`${a>b?'🎉 あなたの勝ち':a<b?'相手の勝ち':'引き分け'}（あなた ${a}点・相手 ${b}点）`; if(a>b){ const s=S.g2||(S.g2={}); s.hfWin=(s.hfWin||0)+1; save(); } } }
function vHana(){
  if(!HF) return sub('🌸 花合わせ（花札）',`<p>手札を1枚出して、場に同じ月の札があれば取ります。次に山から1枚めくり、同じように取ります。取った札の点が多い方の勝ちです。</p>${(S.g2||{}).hfWin?`<p>勝った回数：<b>${S.g2.hfWin}回</b></p>`:''}<button class="btn big" style="width:100%" data-act="hfnew">始める</button>`,G2C);
  const grid=x=>`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${x}</div>`, months=new Set(HF.me.map(i=>HF_DECK[i].m));
  return sub('🌸 花合わせ（花札）',`<p style="text-align:center;font-weight:700" aria-live="polite">${HF.msg}</p><div class="small">場の札</div>${grid(HF.field.map(i=>hfCard(i,'disabled',months.has(HF_DECK[i].m))).join(''))}
    <div class="small" style="margin-top:10px">あなたの手札（取った点 ${hfPts(HF.got)}・相手 ${hfPts(HF.cgot)}）</div>${grid(HF.me.map(i=>hfCard(i,`data-act="hfplay" data-i="${i}"`,HF.field.some(f=>HF_DECK[f].m===HF_DECK[i].m))).join(''))}
    <p class="small muted">黄色い枠は、同じ月があって取れる札です。</p><div class="btns"><button class="btn plain" data-act="hfnew">はじめから</button></div>`,G2C);
}
Object.assign(ACTS,{
  dpnew:()=>{ dpNew(); render(); },
  dpkey:(el,d)=>{ if(!DP||DP.over) return; if(d.k==='p'){ DP.pause=!DP.pause; render(); return; } if(DP.pause||!DP.p) return; if(!dpT) dpRun(); const p=DP.p;
    if(d.k==='l'&&dpFree(p.x-1,p.y)) p.x--; else if(d.k==='r'&&dpFree(p.x+1,p.y)) p.x++; else if(d.k==='d'){ while(dpFree(p.x,p.y+1)) p.y++; dpLand(); } dpDraw(); },
  mjnew:()=>{ mjNew(); render(); },
  mjtap:(el,d)=>{ const i=+d.i; if(!MJ||MJ.t[i]==null||!mjFree(i)) return; if(MJ.sel>=0&&MJ.sel!==i&&MJ.t[MJ.sel]===MJ.t[i]){ MJ.t[MJ.sel]=MJ.t[i]=null; MJ.sel=-1; if(MJ.t.every(v=>v==null)){ MJ.sec=Math.round((Date.now()-MJ.start)/1000); g2Best('mj',MJ.sec,true); } } else MJ.sel=MJ.sel===i?-1:i; render(); },
  mjmix:()=>{ if(!MJ) return; const rest=MJ.t.filter(v=>v!=null), faces=g2Sh(rest.sort().filter((_,i)=>i%2===0)); MJ.t=mjFill([...Array(rest.length).keys()],faces); /* 前に詰めて並べ直す */ MJ.sel=-1; render(); },
  hfnew:()=>{ hfNew(); render(); },
  hfplay:(el,d)=>{ hfPlay(+d.i); render(); }
});
