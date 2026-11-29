/* ===== トップに出すもの（9マス・マイボタン・よく電話する人・店・ゲームを1ページで） =====
   機能は名前（NODES の id）で覚えるので、あとで機能が増えても設定はずれない。
   画面に出す番号は枠の1〜9だけ。 */
const SHORT={'ふるさと・ゆかりの地':'ふるさと','大切な書類と期限':'大切な書類','さっとメモ（メモの一元管理）':'さっとメモ','家族のプロフィール':'家族','マイプロフィール':'プロフィール',
  'お買い物メモ・メモ帳':'買い物メモ','家の在庫（ストック）':'家の在庫','交通（定期券・ICカード）':'定期券・IC','引っ越し・リフォーム':'引っ越し','食の記録・利用の記録':'食の記録',
  '自身の通所介護施設':'通所介護','体育館・スポーツ施設':'体育館','サイズ帳（本人と家族ごと）':'サイズ帳','トップ画面の設定':'トップ設定','マイルームの設定':'マイルーム',
  '飲み会・会食の一覧':'飲み会','連絡（トーク・メール）':'連絡','幹事帳（進行と係）':'幹事帳','ビジネス人物帳':'仕事の人','地域コミュニティ':'地域','すべての場所の元':'施設帳'};
function shortName(id){ const n=NODES[id]; if(!n) return ''; const s=n.name; if(SHORT[s]) return SHORT[s];
  let t=s.replace(/（.*?）/g,''); if(t.length>7&&t.includes('・')) t=t.split('・')[0]; return t; }
function tsWhere(id){ const g=S.set.grid||[]; const i=g.indexOf(id); return i<0?'':i<9?String(i+1):'my'; }
function vTopSet(){
  const g=S.set.grid=S.set.grid||[]; while(g.length<9) g.push('');
  const sel=UI.tsSel;
  const cell=i=>{ const id=g[i]; const ok=id&&NODES[id]&&!isOff(id);
    return `<button class="tscell ${sel===i?'on':''} ${ok?'':'empty'}" data-act="tsswap" data-i="${i}" aria-label="${i+1}の枠"><span class="no">${i+1}</span><span class="em">${ok?emojiOf(id):'＋'}</span><span class="nm">${ok?h(shortName(id)):'空き'}</span></button>`; };
  const my=[]; for(let i=9;i<17;i++) if(g[i]&&NODES[g[i]]&&!isOff(g[i])) my.push(i);
  const opt=id=>{ const w=tsWhere(id); return `<select class="tssel" data-act="tsput" data-id="${h(id)}" aria-label="${h(NODES[id].name)}を置く場所"><option value="">―</option>${[...Array(9)].map((_,k)=>`<option value="${k}" ${w===String(k+1)?'selected':''}>${k+1}の枠</option>`).join('')}<option value="my" ${w==='my'?'selected':''}>マイボタン</option></select>`; };
  const row=(id,cls)=>`<div class="tsrow ${cls}"><span class="t">${emojiOf(id)} ${h(NODES[id].name)}${readyOf(id)?'':' <span class="badge wait">準備中</span>'}</span>${opt(id)}</div>`;
  const list=ROOTS.map(rid=>{
    const inner=NODES[rid].kids.filter(b=>!isOff(b)).map(b=>{
      const ys=NODES[b].kids.filter(y=>!isOff(y)&&NODES[y].name!==NODES[b].name);  /* 青と同じ名前の黄は1回だけ */
      return row(b,'b')+ys.map(y=>row(y,'y')).join(''); }).join('');
    if(isOff(rid)&&!inner) return ''; return `<details class="tree"><summary>${RED_EMOJI[rid]} ${h(rid)}</summary>${isOff(rid)?'':row(rid,'r')}${inner}</details>`; }).join('');
  const md=S.set.mode;
  const ppl=S.people.filter(p=>(p.phones||[]).some(x=>x.num));
  const pls=(S.places||[]).filter(p=>p.tel);
  const ck=(kind,id,on,label)=>`<label class="ck"><input type="checkbox" data-act="tspin" data-k="${kind}" data-id="${h(id)}" ${on?'checked':''}> ${h(label)}</label>`;
  return sub('トップに出すもの',`<p class="small muted" style="margin:0">トップに出すボタンは、全部このページで決められます。</p>
  <div class="sec"><h3>9つの枠</h3><p class="small muted" style="margin:0 0 6px">枠を1つ押してから別の枠を押すと、中身が入れかわります。${sel!=null?`<b>いま ${sel+1}の枠を選んでいます。</b>`:''}</p>
    <div class="tsgrid">${[...Array(9)].map((_,i)=>cell(i)).join('')}</div>
    ${sel!=null?`<div class="btns"><button class="btn plain" data-act="tsclear" data-i="${sel}">${sel+1}の枠を空にする</button><button class="btn plain" data-act="tsswap" data-i="${sel}">選ぶのをやめる</button></div>`:''}</div>
  <div class="sec"><h3>マイボタン（8つまで）</h3>${my.length?`<div class="chips cwrap">${my.map(i=>`<button class="chip" data-act="tsclear" data-i="${i}">${emojiOf(g[i])} ${h(shortName(g[i]))} ✕</button>`).join('')}</div>`:'<p class="small muted" style="margin:0">まだありません。下の一覧で「マイボタン」を選ぶと入ります。</p>'}</div>
  <div class="sec"><h3>機能の一覧</h3><p class="small muted" style="margin:0 0 6px">入口を開いて、置きたい機能の右で「○の枠」か「マイボタン」を選んでください。前にその枠にあったものは外れます。</p>${list}</div>
  ${md==='elder'||md==='student'?`<div class="sec"><h3>よく電話する人（4人まで）</h3>${ppl.length?ppl.map(p=>ck('fav',p.id,p.fav,p.name)).join(''):'<p class="small muted" style="margin:0">人物帳で電話番号を入れた人が、ここに並びます。</p>'}</div>`:''}
  ${md==='elder'?`<div class="sec"><h3>よく電話する店・施設（4つまで）</h3>${pls.length?pls.map(p=>ck('often',p.id,p.often,p.name)).join(''):'<p class="small muted" style="margin:0">施設帳で電話番号を入れた場所が、ここに並びます。</p>'}</div>`:''}
  ${md==='student'?`<div class="sec"><h3>よく使うゲーム</h3><button class="row" data-go="games"><span class="em">🎮</span><span class="t"><b>ゲームを登録する</b><span>4つまで</span></span><span class="go">›</span></button></div>`:''}
  `,{crumb:'設定・機能'});
}
Object.assign(ACTS,{
  tsswap:(el,d)=>{ const i=+d.i, g=S.set.grid; if(UI.tsSel==null){ UI.tsSel=i; }
    else if(UI.tsSel===i){ UI.tsSel=null; }
    else { [g[UI.tsSel],g[i]]=[g[i],g[UI.tsSel]]; UI.tsSel=null; save(); toast('入れかえました'); }
    render(); },
  tsclear:(el,d)=>{ S.set.grid[+d.i]=''; UI.tsSel=null; save(); render(); },
  topset:()=>{ UI.tsSel=null; go('topset'); }
});
document.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.dataset.act==='tsput'){ const id=el.dataset.id, v=el.value, g=S.set.grid; while(g.length<9) g.push('');
    const old=g.indexOf(id); if(old>=0) g[old]='';
    if(v==='my'){ let f=-1; for(let i=9;i<17;i++) if(!g[i]||!NODES[g[i]]){ f=i; break; } if(f<0){ toast('マイボタンは8つまでです'); if(old>=0) g[old]=id; render(); return; } g[f]=id; toast('マイボタンに入れました'); }
    else if(v!==''){ g[+v]=id; toast((+v+1)+'の枠に置きました'); }
    save(); render(); }
  if(el.dataset.act==='tspin'){ const k=el.dataset.k; const arr=k==='fav'?S.people:S.places; const x=arr.find(p=>p.id===el.dataset.id); if(!x) return;
    const n=arr.filter(p=>p[k]).length; if(el.checked&&n>=4){ el.checked=false; toast('4つまでです。どれかを外してください'); return; }
    x[k]=el.checked; save(); }
});
