/* ===== 🔗 二重の帳面を1か所にまとめる（本人 12/30「とにかくまとめてみて」）=====
   何度呼んでも同じ結果。元の内容は *Old に控えを残し、記録は消さない */
function mergeBooks(){
  if(!S||!S.set) return; let ch=false; const me=S.set.me||{};
  const K=()=>S.b_kenshu=S.b_kenshu||[];
  /* A：お見舞い・お悔やみ → 贈った物と同じ帳面 */
  if((S.b_mimai||[]).length){ S.b_gift=S.b_gift||[]; S.b_mimaiOld=(S.b_mimaiOld||[]).concat(S.b_mimai);
    for(const x of S.b_mimai) if(!S.b_gift.some(g=>g.id===x.id)) S.b_gift.push({...x}); S.b_mimai=[]; ch=true; }
  /* B：プロフィールの持病 → いま治療している病気 */
  if(me.sick){ S.b_chiryo=S.b_chiryo||[]; if(!S.b_chiryo.some(x=>x.name===me.sick)) S.b_chiryo.push({id:uid(),name:me.sick,oncard:true}); me.sickOld=me.sick; me.sick=''; ch=true; }
  /* C：プロフィール・履歴書の免許・資格 → 資格の帳面 */
  if((me.skills||[]).length){ for(const n of me.skills) if(!famFind(K(),n)) K().push({id:uid(),name:n}); me.skillsOld=me.skills; me.skills=[]; ch=true; }
  const lic=S.resume&&S.resume.lic;
  if(lic){ for(const r of lic){ if(!r.t) continue; const got=r.y?`${r.y}-${pad(+r.m||1)}-01`:''; const k=famFind(K(),r.t); if(!k) K().push({id:uid(),name:r.t,got}); else if(!k.got&&got) k.got=got; }
    S.resume.licOld=lic; delete S.resume.lic; ch=true; }
  /* D：カード・書類と期限に直接入れた保険 → 保険・サービスの一覧（期限はつながったまま） */
  for(const x of S.kigen||[]) if(x.kind==='保険'&&!x.from&&x.date){ const id=uid(); S.b_hoken=S.b_hoken||[];
    S.b_hoken.push({id,name:x.name,tel:x.lostTel||'',exp:x.date,memo:x.memo||'',pid:x.pid}); x.from='b_hoken:'+id+':exp'; ch=true; }
  /* F：カード・書類と期限に直接入れた免許証 → 運転免許証の画面と同じ1件にする（重なる分は控えへ） */
  for(const x of (S.kigen||[]).slice()) if(x.kind==='免許証'&&!x.from&&x.date){
    const same=S.kigen.find(y=>y!==x&&y.date===x.date&&String(y.from||'').startsWith('licenses:'));
    const who=(String(x.name||'').match(/^(.+)の免許証$/)||[])[1]||'';
    if(same){ for(const k of ['memo','pid','wallet','lostTel','lostMemo']) if(!same[k]&&x[k]) same[k]=x[k];
      S.kigenOld=(S.kigenOld||[]).concat(x); S.kigen=S.kigen.filter(y=>y!==x); ch=true; }
    else if(!(S.licenses||[]).some(l=>(l.who||'')===(who==='自分'?'':who))){ const id=uid(); S.licenses=(S.licenses||[]).concat({id,who:who==='自分'?'':who,pid:x.pid,memo:x.memo||''}); x.from='licenses:'+id; ch=true; }
  }
  /* G：自治会の画面に書いた避難場所 → 防災の「わが家の避難所」にも1回だけ写す */
  const jh=S.jichi&&S.jichi.hinan;
  if(jh&&S.jichi.hinanMoved!==jh){ if(!(S.b_hinan||[]).some(x=>famKey(x.name)===famKey(jh))) S.b_hinan=(S.b_hinan||[]).concat({id:uid(),name:jh,memo:'自治会情報から'}); S.jichi.hinanMoved=jh; ch=true; }
  if(ch) save();
}
/* 資格の帳面のうち、研修でない物（プロフィール・履歴書に出す） */
const meSkills=()=>(S.b_kenshu||[]).filter(x=>x.type!=='研修'&&x.name).slice().sort((a,b)=>String(a.got||'').localeCompare(String(b.got||'')));
/* E：葬儀の連絡先は人物帳の人と同じ。電話は人物帳に持つ */
function sogiLink(x){ const p=famFind(S.people,x.name); if(!p) return;
  if(x.tel&&!(p.phones||[]).some(y=>y.num)){ p.phones=[{label:'携帯',num:x.tel}]; x.tel=''; }
  if(x.addr&&!p.addr){ p.addr=x.addr; x.addr=''; } save(); }
function sogiFrom(x){ const p=famFind(S.people,x.name); if(!p) return '';
  const tel=(p.phones||[]).find(y=>y.num);
  return (!x.tel&&tel?`<a class="btn plain" href="${telHref(tel.num)}">📞 ${h(tel.num)}</a>`:'')+`<button class="btn plain" data-go="person/${p.id}">📇 人物帳を開く</button>`; }
