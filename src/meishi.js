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
/* 名刺アプリ myBridge との受け渡し（12/8に約束、12/31）。自動でつなぐのは規約で不可なので、ファイルで行き来する */
const mbBox=()=>`<details class="sec"><summary><b>🔁 myBridge（名刺アプリ）との受け渡し</b></summary>
  <p class="small"><b>myBridge から BOOTIN へ</b><br>myBridge で「ファイルでエクスポート」を選び、形式は「端末の連絡先用（.vcf）」にします。できたファイルを下のボタンで選びます（Excel の形は読めません）。同じ名前の人は二重にせず、空いている欄を足します。</p>
  <div class="btns"><button class="btn" data-go="addrimp">📂 ファイルを取り込む</button></div>
  <p class="small"><b>BOOTIN から myBridge へ</b><br>会社か役職か名刺が入っている人を、ファイル（CSV）にします。パソコンで myBridge の取り込みの画面を開いて、そのファイルを登録します。写真は入りません。</p>
  <div class="btns"><button class="btn plain" data-act="mbcsv">📤 名刺のファイルを作る</button></div>
  <div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="https://jp.mybridge.com/">myBridgeを開く ↗</a><a class="btn plain" target="_blank" rel="noopener" href="https://jp.mybridge.com/provider/import">取り込みの画面 ↗</a></div></details>`;
/* Outlook の CSV の形（myBridge が受け付ける形）。表計算で式にならないように = + - @ の前に ' を付ける */
function mbCsv(){ const q=v=>{ let s=String(v??''); if(/^[=@]|^[+\-](?![\d\s])/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
  const rows=S.people.filter(mcHas).map(p=>{ const n=String(p.name).trim().split(/[\s　]+/), ph=(p.phones||[]).filter(t=>t.num), mob=ph.find(t=>/^0[789]0/.test(t.num)), tel=ph.find(t=>t!==mob);
    return [n.length>1?n.slice(1).join(' '):'',n[0],p.co||'',p.post||'',(p.emails||[])[0]||'',p.coaddr||p.addr||'',p.coaddr?p.cozip||'':p.zip||'',tel?tel.num:'',mob?mob.num:'']; });
  return '\ufeff'+[['First Name','Last Name','Company','Job Title','E-mail Address','Business Street','Business Postal Code','Business Phone','Mobile Phone'],...rows].map(r=>r.map(q).join(',')).join('\r\n'); }
Object.assign(ACTS,{
  mbcsv:()=>{ const n=S.people.filter(mcHas).length; if(!n){ toast('会社や役職が入っている人がいません'); return; }
    const f=new File([mbCsv()],'BOOTIN名刺_'+today()+'.csv',{type:'text/csv'}), u=URL.createObjectURL(f), x=document.createElement('a'); x.href=u; x.download=f.name; document.body.appendChild(x); x.click(); x.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); toast(n+'人分をファイルにしました',1); }
});
function vMeishi(){
  return sub('📇 名刺管理',`${more('<p>もらった名刺の表と裏を撮り、名前・会社・役職を手で入れてしまっておきます。持ち主は人物帳の人と同じ記録なので、どちらから見ても同じで、二度入れなくて大丈夫です。</p><p>字の読み取りは、登録の画面の「📖 名刺の文字を読み取る」で、Googleレンズなどで読んだ文字を貼る形です。このアプリに入れた写真は、このスマホの中だけです。</p>')}
    <button class="btn big" style="width:100%" data-act="mhnew">＋ 名刺を登録</button>
    ${S.people.filter(mcHas).length>3?searchBox('mcq','名前・会社でさがす',UI.mcQ||''):''}<div id="mclist">${mcRows()}</div>
    ${msPeopleBox(true)}${mbBox()}`,{crumb:'ビジネス',noNext:1});
}
/* 名刺の下の人物帳の画面の箱 */
function mcPersonBox(p){ if(!(p.co||p.post||p.cardF||p.cardB)) return `<div class="btns"><button class="btn plain" data-act="mhedit" data-id="${p.id}">📇 名刺を入れる</button></div>`;
  setTimeout(mcFill,0);
  return `<div class="sec"><h3>📇 名刺</h3>${p.co?`<div>${h(p.co)}</div>`:''}${p.post?`<div class="small">${h(p.post)}</div>`:''}${mcImgs(p)}<div class="btns"><button class="mini edit" data-act="mhedit" data-id="${p.id}">✏️ 名刺を直す</button></div></div>`; }
/* 名刺の文字を貼ると欄に振り分ける（費用0。文字の読み取りは Googleレンズなどに任せる）。間違いは直してから登録 */
function mcParse(text){
  const out={}, lines=String(text||'').normalize('NFKC').split(/\r?\n/).map(s=>s.trim()).filter(Boolean), rest=[], tels=[];
  const CO=/(株式会社|有限会社|合同会社|合資会社|\(株\)|\(有\)|社団法人|財団法人|法人|組合|事務所|病院|医院|クリニック|学校|大学|銀行|信用金庫|協会|商会|商店|工業所|工務店|Inc\.?|Co\.,?\s?Ltd|LLC)/i;
  const POST=/(税理士|弁護士|行政書士|司法書士|会計士|社労士|建築士|医師|教授|代表|社長|会長|専務|常務|取締役|部長|次長|課長|係長|主任|主査|担当|店長|所長|院長|理事|役員|マネージャー|営業|事業部|支店|支社|営業所|部$|課$|室$)/;
  const PREF=/(北海道|東京都|京都府|大阪府|.{2,3}県)/;
  for(let s of lines){
    const m=s.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/); if(m){ if(!out.mail) out.mail=m[0]; continue; }
    const z=s.match(/〒\s*(\d{3}-?\d{4})/); if(z){ out.zip=z[1]; s=s.replace(z[0],'').trim(); if(!s) continue; }
    if(/https?:|www\./i.test(s)) continue;
    const nums=[...s.matchAll(/(\+81[-\s]?|0)\d{1,4}[-\s()]{0,2}\d{1,4}[-\s)]{0,2}\d{3,4}/g)];
    if(nums.length&&!PREF.test(s)){ let last=0; for(const n of nums){ const label=s.slice(last,n.index); last=n.index+n[0].length;
        if(/fax|ファックス|F\s*[:.]?\s*$/i.test(label)) continue; tels.push({n:n[0].trim(),mobile:/^(\+81[-\s]?)?0?[789]0/.test(n[0])}); } continue; }
    if(PREF.test(s)||/[市区町村郡].*\d/.test(s)||/\d+(丁目|番地)/.test(s)){ out.addr=out.addr?out.addr+' '+s:s; continue; }
    if(/(ビル|マンション|\d+F$|\d+階)/.test(s)&&out.addr){ out.addr+=' '+s; continue; }
    if(!out.co&&CO.test(s)){ out.co=s; continue; }
    rest.push(s);
  }
  if(tels.length){ const mob=tels.find(t=>t.mobile); out.tel=(tels.find(t=>!t.mobile)||tels[0]).n; if(mob&&mob.n!==out.tel) out.tel2=mob.n; }
  const posts=[]; let name='';
  for(const s of rest){
    if(/^[ぁ-んァ-ヶー]+([ 　]+[ぁ-んァ-ヶー]+)?$/.test(s)){ if(!out.kana) out.kana=s; continue; }
    /* 「営業部 課長 山田太郎」のように1行にある時は、役職の後ろの部分を名前にする */
    const parts=s.split(/[ 　]+/);
    if(POST.test(s)){ const tail=[]; while(parts.length&&!POST.test(parts[parts.length-1])) tail.unshift(parts.pop());
      posts.push(parts.join(' ')); if(!name&&tail.length&&/^[一-龠々ぁ-んァ-ヶー ]{2,10}$/.test(tail.join(' '))) name=tail.join(' '); continue; }
    if(!name&&/^[一-龠々ヶぁ-んァ-ヶー]{1,6}([ 　]*[一-龠々ヶぁ-んァ-ヶー]{1,6})?$/.test(s)) name=s.replace(/　/g,' ');
    else if(!name&&/^[A-Z][a-z]+ [A-Z][A-Za-z]+$/.test(s)) name=s;
  }
  if(name) out.name=name; if(posts.length) out.post=posts.filter(Boolean).join(' ');
  return out;
}
const mcReadBox=()=>`<details class="sec mcread"><summary><b>📖 名刺の文字を読み取る</b></summary>
  <ol class="small" style="padding-left:1.3em"><li>下の「Googleレンズを開く」で名刺を写し、「テキスト」→「すべて選択」→「コピー」<br><span class="muted">（iPhoneは、写真で文字を長押ししてコピー）</span></li><li>ここに戻って下の欄に貼る</li><li>「欄に振り分ける」を押して、間違いを直して登録</li></ol>
  <p class="small" style="color:#a33">Googleレンズを使うと、名刺の写真（相手の名前や電話番号）がGoogleに送られます。</p>
  <div class="btns"><a class="btn plain" href="${GURL.lens}" target="_blank" rel="noopener">🔎 Googleレンズを開く</a></div>
  <div class="f"><label for="mc-ocr">コピーした文字をここに貼る</label><textarea id="mc-ocr" rows="5"></textarea></div>
  <div class="btns"><button type="button" class="btn" data-act="mhsplit">欄に振り分ける</button></div></details>`;
function mcForm(p){
  const ph=(k,n)=>`<div class="f"><span class="lb">名刺の${n}の写真${p&&p[k]?'（撮り直す時だけ）':''}</span><input type="file" accept="image/*" name="${k}" aria-label="名刺の${n}の写真"></div>`;
  sheet(p?'📇 名刺を直す':'📇 名刺を登録',`<form data-form="card" data-id="${p?p.id:''}">${mcReadBox()}${ph('cardF','表')}${ph('cardB','裏')}
    <div class="f"><label for="mc-n">名前</label><input id="mc-n" name="name" required value="${h(p?p.name:'')}" list="mc-nl" autocomplete="off"><datalist id="mc-nl">${S.people.map(x=>`<option value="${h(x.name)}">`).join('')}</datalist></div>
    <div class="f"><label for="mc-k">ふりがな</label><input id="mc-k" name="kana" value="${h(p&&p.kana||'')}"></div>
    <div class="f"><label for="mc-c">会社</label><input id="mc-c" name="co" value="${h(p&&p.co||'')}"></div>
    <div class="f"><label for="mc-p">役職・部署</label><input id="mc-p" name="post" value="${h(p&&p.post||'')}"></div>
    <div class="f"><label for="mc-t">電話${p?'（足す時だけ）':''}</label><input id="mc-t" name="tel" type="tel"></div><div class="f"><label for="mc-t2">携帯${p?'（足す時だけ）':''}</label><input id="mc-t2" name="tel2" type="tel"></div><div class="f"><label for="mc-m">メール${p?'（足す時だけ）':''}</label><input id="mc-m" name="mail" type="email"></div>
    <div class="f"><label for="mc-z">郵便番号</label><input id="mc-z" name="zip" value="${h(p&&p.zip||'')}"></div><div class="f"><label for="mc-a">住所</label><input id="mc-a" name="addr" value="${h(p&&p.addr||'')}"></div>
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
  /* 住所は、人物帳が空の時（直す時は入れた内容）だけ書く */
  for(const k of ['zip','addr']) if(v(k)&&(editing||!p[k])) p[k]=v(k);
  const mail=v('mail'); let full=false;
  for(const [tel,label] of [[v('tel'),'仕事'],[v('tel2'),'携帯']]) if(tel&&!(p.phones||[]).some(x=>x.num===tel)){ p.phones=p.phones||[]; let i=p.phones.findIndex(x=>!x.num); if(i<0&&p.phones.length<4) i=p.phones.length; if(i<0) full=true; else p.phones[i]={label,num:tel}; }
  if(mail&&!(p.emails||[]).includes(mail)){ p.emails=(p.emails||[]).filter(Boolean); if(p.emails.length<2) p.emails.push(mail); else full=true; }
  save(); document.querySelector('.sheet-bg')?.remove(); toast(full?'登録しました。電話かメールの欄がいっぱいで入らない分があります':'✅ 登録しました'); render();
};
Object.assign(ACTS,{
  mhsplit:()=>{ const t=document.getElementById('mc-ocr'); if(!t||!t.value.trim()){ toast('先に、コピーした文字を貼ってください'); return; }
    const r=mcParse(t.value), map={name:'mc-n',kana:'mc-k',co:'mc-c',post:'mc-p',tel:'mc-t',tel2:'mc-t2',mail:'mc-m',zip:'mc-z',addr:'mc-a'}; let n=0;
    for(const [k,id] of Object.entries(map)){ const e=document.getElementById(id); if(e&&r[k]){ e.value=r[k]; n++; } }
    toast(n?'欄に入れました。間違いがないか見てください':'うまく分けられませんでした。欄に直接入れてください'); },
  mhnew:()=>mcForm(null),
  mhedit:(el,d)=>{ const p=S.people.find(x=>x.id===d.id); if(p) mcForm(p); },
  mhview:async(el,d)=>{ const x=await phGet(d.pid).catch(()=>null); if(!x) return; const o=document.createElement('div'); o.className='tulook'; o.innerHTML=`<img src="${x.img}" alt="名刺">`; o.onclick=()=>o.remove(); document.body.appendChild(o); }
});
document.addEventListener('input',e=>{ if(e.target.id!=='mcq') return; UI.mcQ=e.target.value; const l=document.getElementById('mclist'); if(l) l.innerHTML=mcRows(); });
addEventListener('hashchange',()=>document.querySelectorAll('.tulook').forEach(e=>e.remove()));
