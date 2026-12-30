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
function msPeopleBox(all){ const c=msWork(); const L=S.b_meishi||[], loose=L.filter(x=>!msPersonOf(x));
  if(!all&&!(c&&UI.pCat===c.id)&&!loose.length) return '';
  const named=L.filter(x=>msPersonOf(x)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  return `<div class="sec" id="msbox"><h3>📇 名刺交換の記録</h3>
    ${named.length?`<div class="list">${named.map(x=>{ const p=msPersonOf(x); return `<button class="row" data-go="person/${p.id}"><span class="em">📇</span><span class="t"><b>${h(p.name)}</b><span>${h([x.co,x.date&&jpDate(x.date,false),x.place].filter(Boolean).join('・'))}</span></span><span class="go">›</span></button>`; }).join('')}</div>`:''}
    ${loose.length?`<p class="small muted">前に入れた記録で、まだ人物帳の人とつながっていないもの（${loose.length}件）。「直す」で名前を人物帳と同じにするか、そのまま「人物帳に入れる」を押してください。</p>${chRows('b_meishi',loose)}${loose.map(x=>`<div class="btns"><button class="btn plain" data-act="msadd" data-id="${x.id}">👤「${h(x.to)}」を人物帳に入れる</button></div>`).join('')}`:''}
    <button class="btn plain" data-act="msnew">＋ 名刺交換を記録する</button></div>`; }
Object.assign(ACTS,{
  msnew:(el,d)=>{ const p=d.id&&S.people.find(y=>y.id===d.id); if(p) UI.chPre={to:p.name}; chForm('b_meishi',null); },
  msadd:(el,d)=>{ const x=lkGet('b_meishi',d.id); if(x){ msLink(x); render(); } }
});

/* ===== 📇 名刺管理（12/30 本人「ビジネスの中に名刺管理機能は必要」、設計図★★「名刺の保管：表と裏の写真、名前・会社・役職は手入力」）=====
   持ち主は人物帳の人と同じ記録（p.co 会社, p.post 役職, p.cardF / p.cardB 表と裏の写真）。二重に持たない */
const mcHas=p=>p.co||p.post||p.cardF||p.cardB||(S.b_meishi||[]).some(x=>(msPersonOf(x)||{}).id===p.id);
const mcImgs=p=>{ const L=[['cardF','表'],['cardB','裏']].filter(([k])=>p[k]); return L.length?`<div class="mcimgs">${L.map(([k,n])=>`<button type="button" data-act="mhview" data-pid="${p[k]}"><img data-mc="${p[k]}" alt="名刺の${n}"><small>${n}</small></button>`).join('')}</div>`:''; };
const mcFill=async()=>{ for(const i of document.querySelectorAll('img[data-mc]')){ if(i.src) continue; const x=await phGet(i.dataset.mc).catch(()=>null); if(x) i.src=x.img; } };
function mcRows(){ const q=toHira((UI.mcQ||'').trim()), all=S.people.filter(mcHas);
  const L=all.filter(p=>!q||[p.name,p.kana,p.co,p.post].some(v=>toHira(v||'').includes(q))).sort((a,b)=>toHira(a.kana||a.name).localeCompare(toHira(b.kana||b.name),'ja'));
  setTimeout(mcFill,0);
  if(!all.length) return '<p class="small muted">まだありません。「＋ 名刺を登録」で、もらった名刺を撮って入れてください。</p>';
  return L.map(p=>`<div class="sec"><button class="row" data-go="person/${p.id}">${face(p,44)}<span class="t"><b>${h(p.name)}</b><span>${h([p.co,p.post].filter(Boolean).join('　'))}</span></span><span class="go">›</span></button>${mcImgs(p)}<div class="btns"><button class="mini edit" data-act="mhedit" data-id="${p.id}">✏️ 名刺を直す</button></div></div>`).join('')||'<p class="small muted">見つかりませんでした。</p>'; }
function vMeishi(){
  return sub('📇 名刺管理',`${more('<p>もらった名刺の表と裏を撮り、名前・会社・役職を手で入れてしまっておきます。持ち主は人物帳の人と同じ記録なので、どちらから見ても同じで、二度入れなくて大丈夫です。</p><p>名刺を撮るだけで字を読み取る機能は、まだありません。写真はこのスマホの中だけです。</p>')}
    <button class="btn big" style="width:100%" data-act="mhnew">＋ 名刺を登録</button>
    ${S.people.filter(mcHas).length>3?searchBox('mcq','名前・会社でさがす',UI.mcQ||''):''}<div id="mclist">${mcRows()}</div>
    ${msPeopleBox(true)}`,{crumb:'ビジネス',noNext:1});
}
/* 名刺の下の人物帳の画面の箱 */
function mcPersonBox(p){ if(!(p.co||p.post||p.cardF||p.cardB)) return `<div class="btns"><button class="btn plain" data-act="mhedit" data-id="${p.id}">📇 名刺を入れる</button></div>`;
  setTimeout(mcFill,0);
  return `<div class="sec"><h3>📇 名刺</h3>${p.co?`<div>${h(p.co)}</div>`:''}${p.post?`<div class="small">${h(p.post)}</div>`:''}${mcImgs(p)}<div class="btns"><button class="mini edit" data-act="mhedit" data-id="${p.id}">✏️ 名刺を直す</button></div></div>`; }
function mcForm(p){
  const ph=(k,n)=>`<div class="f"><span class="lb">名刺の${n}の写真${p&&p[k]?'（撮り直す時だけ）':''}</span><input type="file" accept="image/*" name="${k}" aria-label="名刺の${n}の写真"></div>`;
  sheet(p?'📇 名刺を直す':'📇 名刺を登録',`<form data-form="card" data-id="${p?p.id:''}">${ph('cardF','表')}${ph('cardB','裏')}
    <div class="f"><label for="mc-n">名前</label><input id="mc-n" name="name" required value="${h(p?p.name:'')}" list="mc-nl" autocomplete="off"><datalist id="mc-nl">${S.people.map(x=>`<option value="${h(x.name)}">`).join('')}</datalist></div>
    <div class="f"><label for="mc-k">ふりがな</label><input id="mc-k" name="kana" value="${h(p&&p.kana||'')}"></div>
    <div class="f"><label for="mc-c">会社</label><input id="mc-c" name="co" value="${h(p&&p.co||'')}"></div>
    <div class="f"><label for="mc-p">役職・部署</label><input id="mc-p" name="post" value="${h(p&&p.post||'')}"></div>
    ${p?'':'<div class="f"><label for="mc-t">電話</label><input id="mc-t" name="tel" type="tel"></div><div class="f"><label for="mc-m">メール</label><input id="mc-m" name="mail" type="email"></div>'}
    <div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`);
}
FORMS.card=async(f,fd)=>{
  const name=String(fd.get('name')||'').trim(); if(!name){ toast('名前を入れてください'); return; }
  const v=k=>String(fd.get(k)||'').trim(); const pics={};
  try{ for(const k of ['cardF','cardB']){ const file=fd.get(k); if(!file||!file.size) continue; const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:name+'さんの名刺',img,thumb}); pics[k]=id; } }
  catch(e){ toast('写真を読み込めませんでした'); return; }
  let p=f.dataset.id?S.people.find(x=>x.id===f.dataset.id):famFind(S.people,name);
  if(!p){ const c=msWork(); p={id:uid(),log:[],name,kana:'',cats:c?[c.id]:[],photo:'',phones:[],emails:[],zip:'',addr:'',bday:'',blood:'',line:'',fb:'',wechat:'',fav:false}; S.people.push(p); }
  const editing=!!f.dataset.id;
  if(editing){ p.name=name; p.kana=v('kana'); p.co=v('co'); p.post=v('post'); }
  else { for(const k of ['kana','co','post']) if(v(k)) p[k]=v(k); }
  Object.assign(p,pics);
  const tel=v('tel'), mail=v('mail'); let full=false;
  if(tel&&!(p.phones||[]).some(x=>x.num===tel)){ p.phones=p.phones||[]; let i=p.phones.findIndex(x=>!x.num); if(i<0&&p.phones.length<4) i=p.phones.length; if(i<0) full=true; else p.phones[i]={label:'仕事',num:tel}; }
  if(mail&&!(p.emails||[]).includes(mail)){ p.emails=(p.emails||[]).filter(Boolean); if(p.emails.length<2) p.emails.push(mail); else full=true; }
  save(); document.querySelector('.sheet-bg')?.remove(); toast(full?'登録しました。電話かメールの欄がいっぱいで入らない分があります':'✅ 登録しました'); render();
};
Object.assign(ACTS,{
  mhnew:()=>mcForm(null),
  mhedit:(el,d)=>{ const p=S.people.find(x=>x.id===d.id); if(p) mcForm(p); },
  mhview:async(el,d)=>{ const x=await phGet(d.pid).catch(()=>null); if(!x) return; const o=document.createElement('div'); o.className='tulook'; o.innerHTML=`<img src="${x.img}" alt="名刺">`; o.onclick=()=>o.remove(); document.body.appendChild(o); }
});
document.addEventListener('input',e=>{ if(e.target.id!=='mcq') return; UI.mcQ=e.target.value; const l=document.getElementById('mclist'); if(l) l.innerHTML=mcRows(); });
addEventListener('hashchange',()=>document.querySelectorAll('.tulook').forEach(e=>e.remove()));
