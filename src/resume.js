/* ===== 📄 履歴書（設計図♠♠、12/30 本人「マイプロフィールに履歴書も。印刷できる形」）=====
   厚生労働省の履歴書様式例の欄の並びを参考に作る（性別は任意）。名前・生年月日・住所などはマイプロフィールのまま使う。
   S.resume={edu:[{y,m,t}],work:[],lic:[],motive,wish,award,addr2,showSex,pid} */
const rsm=()=>{ const r=S.resume=S.resume||{}; const m=S.set.me||{};
  if(!r.edu) r.edu=(m.schools||[]).map(t=>({y:'',m:'',t}));
  if(!r.work) r.work=m.work?[{y:'',m:'',t:m.work}]:[];
  return r; };
const RS_LISTS=[['edu','🎓 学歴','例：〇〇高等学校 卒業'],['work','💼 職歴','例：株式会社〇〇 入社']];
const rsLic=()=>meSkills().map(x=>({y:(x.got||'').slice(0,4),m:x.got?String(+x.got.slice(5,7)):'',t:x.name}));
const rsRow=(k,x,ex)=>`<div class="rsrow" data-k="${k}"><input inputmode="numeric" maxlength="4" data-f="y" value="${h(x.y||'')}" placeholder="年" aria-label="年"><input inputmode="numeric" maxlength="2" data-f="m" value="${h(x.m||'')}" placeholder="月" aria-label="月"><input data-f="t" value="${h(x.t||'')}" placeholder="${ex||''}" aria-label="内容"></div>`;
function vResume(){
  const r=rsm(), m=S.set.me||{};
  const area=(k,l,ph)=>`<div class="f"><label for="rs-${k}">${l}</label><textarea id="rs-${k}" data-rs="${k}" rows="3" placeholder="${ph}">${h(r[k]||'')}</textarea></div>`;
  return sub('📄 私の履歴書・略歴',`<div class="noprint">${more('<p>名前・ふりがな・生年月日・住所・電話・メールは、マイプロフィールの内容をそのまま使います。下の欄を入れて「登録する」を押すと、下の「略歴」と「履歴書」に出ます。</p><p>欄の並びは、厚生労働省の履歴書の様式例を参考にしました。性別は書かなくてもかまいません。</p>')}
    ${m.name?'':'<p class="small" style="color:#c0392b">先にマイプロフィールで名前や住所を入れてください。</p>'}
    <div class="btns"><button class="btn plain" data-go="profile">✏️ 名前・住所などを直す（マイプロフィール）</button></div>
    <div class="sec" id="rsform">${RS_LISTS.map(([k,l,ex])=>`<h3>${l}</h3><p class="small muted" style="margin:0 0 4px">年・月・内容（古い順）</p><div id="rsl-${k}">${[...r[k],{},...(r[k].length?[]:[{}])].map((x,i)=>rsRow(k,x,i?'':ex)).join('')}</div><button class="mini" data-act="rsadd" data-k="${k}">＋ 行を足す</button>`).join('')}
      <h3>📜 免許・資格</h3><p class="small muted" style="margin:0 0 4px">資格の帳面の内容が出ます。</p><div class="btns"><button type="button" class="btn plain" data-go="chou/shikaku">🎓 免許・資格を足す・直す</button></div>
      ${area('motive','志望の動機、特技、アピールしたいこと','')}${area('wish','本人希望記入欄（勤務時間、勤務地など）','例：貴社の規定に従います')}${area('award','賞罰（空なら「なし」と載ります）','')}
      <div class="f"><label for="rs-addr2">連絡先（現住所と違う時だけ）</label><input id="rs-addr2" data-rs="addr2" value="${h(r.addr2||'')}"></div>
      <label class="ck" style="display:block;margin:10px 0"><input type="checkbox" data-rs="showSex" ${r.showSex?'checked':''}> 性別を書く（任意）</label>
      <div class="btns"><label class="btn plain">📷 ${r.pid?'写真をとり直す':'写真を付ける'}<input type="file" accept="image/*" id="rs-photo" hidden></label>${r.pid?'<button class="mini del" data-act="rsphotodel">写真を外す</button>':''}</div>
      <div class="btns"><button class="btn w" data-act="rssave">登録する</button></div></div>
    ${rsBio(r,m)}
    <h3>📄 履歴書の見本</h3></div>${rsSheet(r,m)}
    <div class="btns noprint"><button class="btn w" data-act="chprint">🖨️ 印刷・PDFにする（A4）</button></div>`,{crumb:'私と家族 › マイプロフィール',noNext:1});
}
function rsSheet(r,m){
  const br=s=>h(s||'').replace(/\n/g,'<br>'), t=today(), isD=/^\d{4}-\d\d-\d\d$/.test(m.bday||'');
  const line=x=>`<tr><td>${h(x.y||'')}</td><td>${h(x.m||'')}</td><td class="l">${h(x.t||'')}</td></tr>`;
  const mid=s=>`<tr><td></td><td></td><td class="c">${s}</td></tr>`, blank=n=>Array(Math.max(n,0)).fill(line({})).join('');
  const hist=[mid('学歴'),...r.edu.map(line),mid('職歴'),...(r.work.length?r.work.map(line):[mid('なし')]),mid('賞罰'),...String(r.award||'なし').split('\n').filter(Boolean).map(t=>line({t})),'<tr><td></td><td></td><td class="r">以上</td></tr>'];
  const table=(head,rows)=>`<table class="rst"><thead><tr><th class="y">年</th><th class="mo">月</th><th>${head}</th></tr></thead><tbody>${rows}</tbody></table>`;
  return `<div id="a4" class="sec rsa4"><div class="rshead"><b>履歴書</b><span>${jpDate(t,false)}現在</span></div>
    <div class="rstop"><table class="rst"><tbody>
      <tr><th class="h">ふりがな</th><td class="l">${h(m.kana||'')}</td></tr><tr><th class="h">氏名</th><td class="l big">${h(m.name||'')}</td></tr>
      <tr><th class="h">生年月日</th><td class="l">${isD?jpDate(m.bday,false)+'生（満'+age(m.bday,t)+'歳）':h(m.bday||'')}</td></tr>
      <tr><th class="h">性別</th><td class="l">${r.showSex&&m.sex&&m.sex!=='未選択'?h(m.sex):''}</td></tr></tbody></table>
      <div class="rsphoto">${r.pid?'<img data-rsph="'+r.pid+'" alt="写真">':'<span>写真<br>縦40×横30mm</span>'}</div></div>
    <table class="rst"><tbody><tr><th class="h">現住所</th><td class="l">${m.zip?'〒'+h(m.zip)+'<br>':''}${h(m.addr||'')}</td></tr><tr><th class="h">電話</th><td class="l">${meTels().map(h).join('、')}</td></tr><tr><th class="h">メール</th><td class="l">${(m.mails||[]).filter(Boolean).map(h).join('、')}</td></tr><tr><th class="h">連絡先</th><td class="l">${h(r.addr2||'同上')}</td></tr></tbody></table>
    ${table('学歴・職歴',hist.join('')+blank(12-hist.length))}
    ${table('免許・資格',rsLic().map(line).join('')+blank(4-rsLic().length))}
    <div class="rsbox"><b>志望の動機、特技、アピールしたいこと</b><div>${br(r.motive)}</div></div>
    <div class="rsbox short"><b>本人希望記入欄</b><div>${br(r.wish)}</div></div></div>`;
}
/* 略歴（12/30 本人「すぐにコピペして送れるテキスト」）。住所・電話は入れない（送っても困らないように）。
   手で直した文は S.resume.bioS / bioL に残し、直していなければ入力内容から作り直して出す */
function rsBioText(long,r,m){
  const ym=x=>x.y?x.y+'年'+(x.m?x.m+'月':'')+'　':'', list=a=>(a||[]).filter(x=>x.t), born=/^\d{4}/.test(m.bday||'')&&!m.bday.startsWith('0000')?m.bday.slice(0,4)+'年生まれ':'';
  const who=(m.name||'（名前）')+(m.kana?'（'+m.kana+'）':''), from=m.from?m.from+'出身':'';
  if(!long){ const e=list(r.edu).slice(-1)[0], w=list(r.work).slice(-1)[0];
    return [who,[born,from].filter(Boolean).join('、'),[e&&e.t,w&&w.t,...rsLic().map(x=>x.t)].filter(Boolean).join('／')].filter(Boolean).join('\n'); }
  const part=(title,rows)=>rows.length?'\n■'+title+'\n'+rows.join('\n'):'';
  return [who,[born,from].filter(Boolean).join('、')].filter(Boolean).join('\n')
    +part('学歴',list(r.edu).map(x=>ym(x)+x.t))+part('職歴',list(r.work).map(x=>ym(x)+x.t))+part('免許・資格',rsLic().map(x=>ym(x)+x.t))
    +part('所属団体',(m.groups||[]).filter(Boolean))+part('賞罰',r.award?[r.award]:[])+part('趣味・特技',(m.hobbies||[]).filter(Boolean));
}
const RS_BIO=[['bioS','短い版',4],['bioL','詳しい版',12]];
const rsBio=(r,m)=>`<div class="sec"><h3>🙂 略歴（コピーして送る）</h3><p class="small muted" style="margin:0 0 6px">住所と電話は入れていません。文は自由に直せます（直した文は残ります）。</p>${RS_BIO.map(([k,l,n])=>`<div class="f"><label for="rs-${k}">${l}</label><textarea id="rs-${k}" data-bio="${k}" rows="${n}">${h(r[k]!=null?r[k]:rsBioText(k==='bioL',r,m))}</textarea></div>
  <div class="btns"><button class="btn w" data-act="rscopy" data-k="${k}">📋 ${l}をコピー</button><button class="mini" data-act="rsredo" data-k="${k}">入力内容から作り直す</button></div>`).join('')}</div>`;
/* 打った内容を読み取って残す（画面を移っても消えないように、打つたびにも残す） */
function rsRead(){ const f=document.getElementById('rsform'); if(!f) return false; const r=rsm();
  for(const [k] of RS_LISTS) r[k]=[...f.querySelectorAll('.rsrow[data-k="'+k+'"]')].map(row=>Object.fromEntries(['y','m','t'].map(n=>[n,row.querySelector('[data-f="'+n+'"]').value.trim()]))).filter(x=>x.y||x.m||x.t);
  f.querySelectorAll('[data-rs]').forEach(e=>{ r[e.dataset.rs]=e.type==='checkbox'?e.checked:e.value.trim(); }); return true; }
const rsImg=async()=>{ for(const i of document.querySelectorAll('img[data-rsph]')){ const p=await phGet(i.dataset.rsph).catch(()=>null); if(p) i.src=p.img; } };
document.addEventListener('change',async e=>{ const t=e.target;
  if(t.id==='rs-photo'){ const f=t.files&&t.files[0]; if(!f) return; rsRead(); try{ const img=await shrink(f,900,.85), thumb=await shrink(f,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:'履歴書の写真',img,thumb}); rsm().pid=id; save(); toast('✅ 写真を付けました'); render(); }catch(x){ toast('写真を読み込めませんでした'); } return; }
  if(t.closest&&t.closest('#rsform')){ rsRead(); save(); }
  if(t.dataset&&t.dataset.bio){ rsm()[t.dataset.bio]=t.value; save(); } });
Object.assign(ACTS,{
  rsadd:(el,d)=>{ const l=document.getElementById('rsl-'+d.k); if(l) l.insertAdjacentHTML('beforeend',rsRow(d.k,{})); },
  rscopy:(el,d)=>{ const t=document.getElementById('rs-'+d.k); if(t) mbCopyText(t.value,'✅ コピーしました。メールやLINEに貼り付けてください'); },
  rsredo:(el,d)=>{ const go1=()=>{ delete rsm()[d.k]; save(); render(); };
    if(rsm()[d.k]==null){ rsRead(); save(); render(); } else { DELFN=go1; sheet('略歴を作り直す',`<div class="emconf"><p class="emq">直した文を消して<br>作り直しますか？</p><div class="btns" style="justify-content:center"><button class="btn big" data-act="delyes">作り直す</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`); } },
  rssave:()=>{ if(rsRead()){ save(); toast('✅ 登録しました'); render(); } },
  rsphotodel:()=>askDel('履歴書の写真を<br>外しますか？<br><small>写真は写真帳に残ります</small>',()=>{ delete rsm().pid; save(); render(); })
});
