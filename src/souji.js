/* ===== 🧹 掃除：大掃除のリストと、ふだんの掃除の記録（設計図★★、12/29）=====
   S.osoji=[{id,name,who,done:'2026'}] / S.clean=[{id,name,days,last}] */
const OSOJI_S=['窓ふき','網戸','換気扇の中','レンジまわり','冷蔵庫の中','お風呂のカビ取り','トイレ','照明のかさ','玄関','押し入れの整理','エアコン','車の中'];
const CLEAN_S=[['お風呂の排水口',7],['トイレ',7],['エアコンのフィルター',30],['冷蔵庫の中',30],['換気扇',90]];
const osoYear=()=>{ const t=today(); return String(+t.slice(0,4)-(t.slice(5,7)==='01'?1:0)); };
const cleanNext=x=>x.last?addDaysStr(x.last,Number(x.days)||30):'';
const cleanDays=n=>n===7?'1週間':n===30?'1か月':n===90?'3か月':n===180?'半年':n===365?'1年':n+'日';
const sjBtns=(k,id)=>`<div class="btns kbe"><button class="mini edit" data-act="sjedit" data-k="${k}" data-id="${id}">✏️ 直す</button><button class="mini del" data-act="sjdel" data-k="${k}" data-id="${id}">削除</button></div>`;
function vSouji(){
  const y=osoYear(), O=(S.osoji||[]).slice().sort((a,b)=>(a.done===y)-(b.done===y)), C=S.clean||[];
  const haveO=new Set(O.map(x=>x.name)), haveC=new Set(C.map(x=>x.name)), n=O.filter(x=>x.done===y).length;
  const orow=x=>`<div class="sec" style="padding:10px 12px"><button class="btn ${x.done===y?'plain':''}" data-act="sjcheck" data-id="${x.id}" style="width:100%;text-align:left${x.done===y?';text-decoration:line-through;opacity:.6':''}">${x.done===y?'☑':'☐'} ${h(x.name)}${x.who?`（${h(x.who)}）`:''}</button>${sjBtns('osoji',x.id)}</div>`;
  const crow=x=>{ const nx=cleanNext(x), due=nx&&nx<=today(); return `<div class="sec" style="padding:10px 12px"><b>${h(x.name)}</b>　<span class="small muted">${cleanDays(Number(x.days)||30)}ごと</span>
    <div class="small">${x.last?`前回：${jpDate(x.last)}<br><span${due?' style="color:#c0392b;font-weight:700"':''}>次の目安：${jpDate(nx)}</span>`:'まだ記録がありません'}</div>
    <button class="btn plain" style="width:100%" data-act="sjdid" data-id="${x.id}">🧹 今日やった</button>${sjBtns('clean',x.id)}</div>`; };
  return sub('🧹 掃除',`${more('<p>上は大掃除のリストです。場所を足して、終わったら押します。次の年はまた空の印から使えます。</p><p>下はふだんの掃除の記録です。「今日やった」を押すと次の目安の日が出て、その日が来ると「1日のカード」の下の方に出ます。ペースは「直す」で変えられます。</p><p>衣替え・洗濯表示・クリーニングの記録は準備中です。</p>')}
    <h3>🎍 大掃除のリスト${O.length?`　<span class="small">${n}／${O.length} 済み</span>`:''}</h3>
    <div class="choose" style="margin:6px 0">${OSOJI_S.filter(v=>!haveO.has(v)).map(v=>`<button class="chip" data-act="sjos" data-v="${v}">＋${v}</button>`).join('')}</div>
    ${O.map(orow).join('')||'<p class="small muted">上の場所を押すと足せます。</p>'}
    <button class="btn plain" style="width:100%" data-act="sjnew" data-k="osoji">＋ 自分で場所を足す</button>
    <h3>ふだんの掃除の記録</h3>
    <div class="choose" style="margin:6px 0">${CLEAN_S.filter(v=>!haveC.has(v[0])).map(v=>`<button class="chip" data-act="sjcl" data-v="${v[0]}" data-d="${v[1]}">＋${v[0]}</button>`).join('')}</div>
    ${C.map(crow).join('')}
    <button class="btn plain" style="width:100%" data-act="sjnew" data-k="clean">＋ 自分で場所を足す</button>
    ${dueToggle('clean')}`,{crumb:'生活管理 › 日常管理',noNext:1});
}
const sjSave=m=>{ save(); toast(m); render(); };
function sjForm(k,x){
  const F=k==='osoji'?['大掃除の場所',[{k:'name',label:'場所（例：窓ふき）',req:1},{k:'who',label:'する人（なければ空）'}]]
    :['掃除の場所',[{k:'name',label:'場所（例：換気扇）',req:1},{k:'days',label:'次の目安',type:'select',opts:[7,14,30,60,90,180,365].map(n=>[n,cleanDays(n)+'ごと'])},{k:'last',label:'前に掃除した日（分からなければ空）',type:'date'}]];
  recEdit({title:F[0],isNew:!x,val:x||{days:30},fields:F[1],doneMsg:x?'✅ 直しました':'✅ 登録しました',save:v=>{ S[k]=S[k]||[]; if(x) Object.assign(x,v); else S[k].push({id:uid(),...v}); }});
}
Object.assign(ACTS,{
  sjos:(el,d)=>{ S.osoji=S.osoji||[]; S.osoji.push({id:uid(),name:d.v,who:''}); sjSave('✅ 登録しました'); },
  sjcl:(el,d)=>{ S.clean=S.clean||[]; S.clean.push({id:uid(),name:d.v,days:+d.d,last:''}); sjSave('✅ 登録しました'); },
  sjcheck:(el,d)=>{ const x=(S.osoji||[]).find(y=>y.id===d.id); if(!x) return; x.done=x.done===osoYear()?'':osoYear(); save(); render(); },
  sjdid:(el,d)=>{ const x=(S.clean||[]).find(y=>y.id===d.id); if(!x) return; x.last=today(); delete x.done; sjSave('✅ 記録しました'); },
  sjnew:(el,d)=>sjForm(d.k,null),
  sjedit:(el,d)=>{ const x=(S[d.k]||[]).find(y=>y.id===d.id); if(x) sjForm(d.k,x); },
  sjdel:(el,d)=>{ const x=(S[d.k]||[]).find(y=>y.id===d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？',()=>{ S[d.k]=S[d.k].filter(y=>y!==x); sjSave('🗑 削除しました'); }); }
});
