/* ===== 📇 名刺交換の記録はビジネス人物帳の中（本人 12/30「名刺管理の中ではなかったの？」）=====
   記録は今までの S.b_meishi のまま（消さない・次に会う日の知らせもそのまま）。personId で人物帳の人とつなぐ */
const msWork=()=>(S.set.pcats||[]).find(c=>c.name==='仕事');
const msPersonOf=x=>S.people.find(p=>p.id===x.personId)||famFind(S.people,x.to);
/* 保存したら人物帳の人とつなぐ。いない人は「仕事」で人物帳に足す */
function msLink(x){ let p=famFind(S.people,x.to); if(!p){ const c=msWork();
    p={id:uid(),log:[],name:x.to,kana:'',cats:c?[c.id]:[],photo:'',phones:[],emails:[],zip:'',addr:'',bday:'',blood:'',line:'',fb:'',wechat:'',fav:false}; S.people.push(p); toast('✅ 人物帳にも入れました'); }
  x.personId=p.id; save(); }
/* 人の画面 */
function msPersonBox(p){ const L=(S.b_meishi||[]).filter(x=>(msPersonOf(x)||{}).id===p.id), c=msWork();
  if(!L.length&&!(c&&(p.cats||[]).includes(c.id))) return '';
  return `<div class="sec"><h3>📇 名刺交換の記録</h3>${L.length?chRows('b_meishi',L):'<p class="small muted">まだありません。</p>'}<button class="btn plain" data-act="msnew" data-id="${p.id}">＋ 記録を足す</button></div>`; }
/* ビジネス人物帳（人物帳を「仕事」でしぼった画面）：全部の記録を見て足せる */
function msPeopleBox(){ const c=msWork(); const L=S.b_meishi||[], loose=L.filter(x=>!msPersonOf(x));
  if(!(c&&UI.pCat===c.id)&&!loose.length) return '';
  const named=L.filter(x=>msPersonOf(x)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  return `<div class="sec" id="msbox"><h3>📇 名刺交換の記録</h3>
    ${named.length?`<div class="list">${named.map(x=>{ const p=msPersonOf(x); return `<button class="row" data-go="person/${p.id}"><span class="em">📇</span><span class="t"><b>${h(p.name)}</b><span>${h([x.co,x.date&&jpDate(x.date,false),x.place].filter(Boolean).join('・'))}</span></span><span class="go">›</span></button>`; }).join('')}</div>`:''}
    ${loose.length?`<p class="small muted">前に入れた記録で、まだ人物帳の人とつながっていないもの（${loose.length}件）。「直す」で名前を人物帳と同じにするか、そのまま「人物帳に入れる」を押してください。</p>${chRows('b_meishi',loose)}${loose.map(x=>`<div class="btns"><button class="btn plain" data-act="msadd" data-id="${x.id}">👤「${h(x.to)}」を人物帳に入れる</button></div>`).join('')}`:''}
    <button class="btn plain" data-act="msnew">＋ 名刺交換を記録する</button></div>`; }
Object.assign(ACTS,{
  msnew:(el,d)=>{ const p=d.id&&S.people.find(y=>y.id===d.id); if(p) UI.chPre={to:p.name}; chForm('b_meishi',null); },
  msadd:(el,d)=>{ const x=lkGet('b_meishi',d.id); if(x){ msLink(x); render(); } }
});
