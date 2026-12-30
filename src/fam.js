/* ===== 👪 家族の情報は1か所（本人 12/30「同じ入力を何回も必要ですか？すべて連携させて」）=====
   元は「家族の名簿」S.family。子どもの記録 S.kids と連絡網 S.b_renmo に先に入れた人も、同じ名前なら1人として扱う。
   片方で直した内容は、同じ名前の所にも写す（空の内容で上書きしない。記録は消さない）。 */
const famKey=n=>String(n||'').normalize('NFKC').replace(/\s/g,'');
const famFind=(L,n)=>(L||[]).find(x=>famKey(x.name)===famKey(n));
/* 家族みんな（家族の名簿＋子どもの記録だけの人＋連絡網だけの人） */
function famAll(){
  const out=(S.family||[]).map(x=>{ const r=famFind(S.b_renmo,x.name)||{}; return {...x,rec:x,tel:x.tel||r.tel||'',tel2:x.tel2||r.tel2||'',rel:x.rel||r.rel||''}; });
  for(const k of S.kids||[]) if(!famFind(out,k.name)) { const r=famFind(S.b_renmo,k.name)||{}; out.push({name:k.name,bday:k.bday||'',rel:r.rel||'子ども',tel:r.tel||'',tel2:r.tel2||'',from:'子どもの記録'}); }
  for(const r of S.b_renmo||[]) if(!famFind(out,r.name)) out.push({name:r.name,rel:r.rel||'',tel:r.tel||'',tel2:r.tel2||'',from:'連絡網'});
  return out;
}
const famNames=()=>famAll().map(x=>x.name);
/* 同じ名前の所に写す。old は直す前の名前 */
function famSync(src,v,old){
  const nm=old||v.name; if(!nm) return;
  const put=(t,keys)=>{ if(!t||t===v) return; for(const k of keys) if(v[k]) t[k]=v[k]; };
  if(src!=='family') put(famFind(S.family,nm),['name','rel','bday','tel','tel2']);
  if(src!=='kids') put(famFind(S.kids,nm),['name','bday']);
  if(src!=='renmo') put(famFind(S.b_renmo,nm),['name','rel','tel','tel2']);
}
/* 人物帳の人とつないだら、空の欄は人物帳から入れる */
function famFromPerson(v){ const p=v.personId&&S.people.find(y=>y.id===v.personId); if(!p) return v;
  if(!v.kana&&p.kana) v.kana=p.kana; if(!v.bday&&p.bday&&!p.bday.startsWith('0000')) v.bday=p.bday; if(!v.blood&&p.blood&&['A','B','O','AB'].includes(p.blood)) v.blood=p.blood; if(!v.tel&&p.phones&&p.phones[0]) v.tel=typeof p.phones[0]==='string'?p.phones[0]:(p.phones[0].v||p.phones[0].n||''); return v; }
/* 子どもの画面：家族の名簿にいる人は、押すだけで足せる */
function famKidChips(){ const y=+today().slice(0,4); const L=(S.family||[]).filter(f=>/^\d{4}-\d\d-\d\d$/.test(f.bday||'')&&y-+f.bday.slice(0,4)<=25&&!famFind(S.kids,f.name));
  return L.length?`<div class="sec"><h3>👪 家族の名簿から足す</h3><p class="small muted">名前と生まれた日を、もう一度入れなくて大丈夫です。</p>${L.map(f=>`<div class="btns"><button class="btn plain" data-act="famkid" data-id="${f.id}">＋ ${h(f.name)}（${jpDate(f.bday,false)}生まれ）</button></div>`).join('')}</div>`:''; }
/* 連絡網：家族の名簿・子どもの記録の人は、初めから並ぶ */
function famRenmoBox(){ const L=famAll().filter(x=>x.from!=='連絡網'&&!famFind(S.b_renmo,x.name));
  return L.length?`<div class="sec"><h3>👪 家族の名簿から（もう一度入れなくて大丈夫）</h3>${L.map(x=>`<div style="margin:0 0 14px"><h4 style="margin:0 0 4px">${h(x.name)}</h4><div class="small">${h(x.rel||'')}</div>${[x.tel,x.tel2].filter(Boolean).map(t=>`<div><a href="${telHref(t)}">📞 ${h(t)}</a></div>`).join('')}<div class="btns"><button class="mini edit" data-act="famtel" data-n="${h(x.name)}">✏️ ${x.tel?'直す':'電話番号を入れる'}</button></div></div>`).join('')}</div>`:''; }
Object.assign(ACTS,{
  famkid:(el,d)=>{ const f=(S.family||[]).find(x=>x.id===d.id); if(!f||famFind(S.kids,f.name)) return; S.kids=S.kids||[]; const k={id:uid(),name:f.name,bday:f.bday,grow:[],shots:{},checks:{}}; S.kids.push(k); save(); toast('✅ 足しました'); go('kids/'+k.id,true); },
  famtel:(el,d)=>{ const x=famFind(S.family,d.n); if(x) return fmForm(x); const y=famFind(famAll(),d.n); if(y) fmForm(null,y); }
});
