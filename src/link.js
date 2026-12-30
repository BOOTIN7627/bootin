/* ===== 🔗 分類の整理④（12/30 本人「全部この案で」）：家族も人物帳の人と同じ記録にする =====
   ・移す前に丸ごとの控えを1つ取る（'link-before'。自動の控えと違い、古くなっても消さない）。控えが取れない時は何もしない
   ・家族の名簿（S.family）と子どもの記録（S.kids）は消さず、personId（つなぐ印）で人物帳の人とつなぐ
   ・名前だけで同じ人と決めない。誕生日か電話も合う時だけ自動、そうでなければ名簿の画面で1回聞く
   ・syn＝前にそろえた時の値。どちらで直したかを見分けて、もう一方へ写す。両方違う時は両方そのまま残す */
let LINK_OK=false;
const lnNum=t=>String(t||'').replace(/[^\d+]/g,'');
const lnDay=b=>/^\d{4}-\d\d-\d\d$/.test(b||'')&&!b.startsWith('0000');
/* 同じ人と言えるか（名前が同じ上で、誕生日の月日か、電話が合う） */
function lnSure(f,p){
  if(f.bday&&p.bday&&f.bday.slice(5)===p.bday.slice(5)&&(!lnDay(f.bday)||!lnDay(p.bday)||f.bday===p.bday)) return true;
  const a=[f.tel,f.tel2].map(lnNum).filter(Boolean); return (p.phones||[]).some(x=>x.num&&a.includes(lnNum(x.num)));
}
/* 電話1つ分をそろえる */
function lnTel(f,p,syn,key,label){
  p.phones=p.phones||[];
  const has=n=>p.phones.some(x=>x.num&&lnNum(x.num)===lnNum(n));
  const first=()=>key==='tel'?((p.phones.find(x=>x.label==='携帯'&&x.num)||p.phones.find(x=>x.num&&lnNum(x.num)!==lnNum(f.tel2))||{}).num||''):'';
  const a=f[key]||'', old=syn[key]||'';
  if(a&&old===a&&!has(a)) f[key]=first();            /* 人物帳の側で直した・消した */
  else if(a&&!has(a)){                               /* 名簿の側で入れた・直した */
    let i=old?p.phones.findIndex(x=>lnNum(x.num)===lnNum(old)):-1;
    if(i<0) i=p.phones.findIndex(x=>!x.num);
    if(i<0&&p.phones.length<4) i=p.phones.length;
    if(i>=0) p.phones[i]={label:(p.phones[i]&&p.phones[i].num?p.phones[i].label:label),num:a};
  }
  else if(!a){
    if(old){ const i=p.phones.findIndex(x=>lnNum(x.num)===lnNum(old)); if(i>=0) p.phones.splice(i,1); } /* 名簿の側で消した */
    else if(first()) f[key]=first();
  }
  syn[key]=f[key]||'';
}
function famPeopleSync(){
  if(!LINK_OK||!S||!S.set||S.set.linkOff) return false;
  const fam=S.family||[], list=fam.concat((S.kids||[]).filter(k=>!famFind(fam,k.name)));
  if(!list.length) return false;
  const before=JSON.stringify([list,S.people]);
  const used=new Set(list.map(f=>f.personId).filter(Boolean));
  for(const f of list){
    if(!f.name||f.nolink) continue;
    const isFam=fam.includes(f);
    let p=f.personId&&S.people.find(y=>y.id===f.personId);
    if(f.personId&&!p){ delete f.personId; if(f.syn){ f.nolink=true; delete f.syn; continue; } } /* 人物帳で消した人は、作り直さない */
    if(!p){
      const r=famFind(S.b_renmo,f.name); if(isFam&&r){ if(!f.tel&&r.tel) f.tel=r.tel; if(!f.tel2&&r.tel2) f.tel2=r.tel2; }
      const same=S.people.filter(y=>famKey(y.name)===famKey(f.name)&&!used.has(y.id)&&!(f.notSame||[]).includes(y.id));
      p=same.find(y=>lnSure(f,y));
      if(!p&&same.length){ f.ask=same[0].id; continue; }
      if(!p){ p={id:uid(),name:f.name,kana:f.kana||'',cats:[],phones:[],emails:[],log:[]}; S.people.push(p); }
      if((S.set.pcats||[]).some(c=>c.id==='c1')&&!(p.cats||[]).includes('c1')) p.cats=(p.cats||[]).concat('c1');
      f.personId=p.id; used.add(p.id); delete f.ask; delete f.syn;
    }
    const syn=f.syn||{}, oldName=syn.name||f.name;
    for(const k of isFam?['name','kana','bday','blood']:['name','bday']){
      const a=f[k]||'', b=p[k]||'';
      /* 名簿へ写せる値か（年の分からない誕生日や、選べない血液型は写さない） */
      const ok=k==='bday'?lnDay(b):k==='blood'?['A','B','O','AB'].includes(b):true;
      if(a===b){ syn[k]=a; continue; }
      if(!a){ if(syn[k]&&syn[k]===b) p[k]=''; else if(b&&ok) f[k]=b; }
      else if(!b){ if(syn[k]&&syn[k]===a) f[k]=''; else p[k]=a; }
      else if(k==='bday'&&!lnDay(b)) p[k]=a;
      else if(syn[k]===b) p[k]=a;
      else if(syn[k]===a&&ok) f[k]=b;
      syn[k]=f[k]||'';
    }
    if(isFam){ const was=[syn.tel,syn.tel2]; lnTel(f,p,syn,'tel','携帯'); lnTel(f,p,syn,'tel2','仕事');
      const r=famFind(S.b_renmo,oldName); if(r) ['tel','tel2'].forEach((k,i)=>{ if(was[i]&&!f[k]&&lnNum(r[k])===lnNum(was[i])) r[k]=''; }); } /* 消した番号が連絡網から戻らないように */
    f.syn=syn;
    famSync(isFam?'family':'kids',f,oldName);
  }
  return JSON.stringify([list,S.people])!==before;
}
/* 起動の時：スマホの保管場所から読み直し終わってから、控えを取ってつなぐ */
async function linkStart(){
  try{ const ks=await ddbKeys(); if(!ks.includes('link-before')&&((S.family||[]).length||(S.kids||[]).length)) await ddbPut('link-before',saveStr(1)); }
  catch(e){ return; }
  LINK_OK=true; if(famPeopleSync()){ save(); if(!document.querySelector('.sheet-bg')) render(); }
}
/* 家族の名簿で「同じ人ですか？」 */
function lnAskBox(name){
  const f=famFind(S.family,name)||famFind(S.kids,name); const p=f&&f.ask&&S.people.find(y=>y.id===f.ask); if(!p) return '';
  const t=(p.phones||[]).find(x=>x.num);
  return `<div class="sec" style="margin:8px 0"><p style="margin:0 0 6px">人物帳の「${h(p.name)}」さん${[t&&t.num,lnDay(p.bday)&&jpDate(p.bday,false)+'生まれ'].filter(Boolean).map(x=>'（'+h(x)+'）').join('')}と、同じ人ですか？</p><div class="btns"><button class="btn" data-act="lnsame" data-n="${h(f.name)}">同じ人です</button><button class="btn plain" data-act="lnother" data-n="${h(f.name)}">別の人です</button></div></div>`;
}
Object.assign(ACTS,{
  lnsame:(el,d)=>{ const f=famFind(S.family,d.n)||famFind(S.kids,d.n); if(!f||!f.ask) return; f.personId=f.ask; delete f.ask; delete f.syn; save(); toast('✅ つなぎました'); render(); },
  lnother:(el,d)=>{ const f=famFind(S.family,d.n)||famFind(S.kids,d.n); if(!f||!f.ask) return; f.notSame=(f.notSame||[]).concat(f.ask); delete f.ask; save(); toast('✅ 別の人にしました'); render(); }
});
/* 人を選ぶ欄に出す名前（家族と人物帳） */
const allNames=()=>[...new Set([...famNames(),...S.people.map(p=>p.name)])];
