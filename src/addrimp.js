/* ===== 住所録の取り込み（12/1）：スマホの連絡帳（vCard .vcf）と、筆ぐるめなどの住所録（CSV）を人物帳へ =====
   ファイルはスマホの中で読むだけで、どこにも送らない。同じ名前の人は最初は外しておく（二重登録を防ぐ） */
let AIMP=null;
function vAddrImp(){
  const L=AIMP;
  return sub('住所録を取り込む',`<p class="small" style="margin:0 0 8px">今お使いの電話帳や年賀状ソフトの住所録を、ファイルにして読み込むと、人物帳にまとめて入ります。ファイルはこのスマホの中で読むだけで、どこにも送りません。</p>
  <div class="sec"><h3>1. 住所録をファイルにする</h3>
   <details class="gitem"><summary>📱 Androidの電話帳（連絡帳）</summary><p>「連絡帳」アプリ →（右上の︙や「修正と管理」）→「ファイルにエクスポート」→ 保存。「.vcf」という名前のファイルができます。それをここで選ぶと、人物帳にいる人に電話番号だけ足すこともできます。</p></details>
   <details class="gitem"><summary>📱 iPhoneの連絡先</summary><p>パソコンで iCloud.com の「連絡先」を開き、全部選んで「vCardを書き出す」。できた「.vcf」ファイルをスマホに送ります。</p></details>
   <details class="gitem"><summary>🖌️ 筆ぐるめ・筆まめ・はがきソフト</summary><p>筆ぐるめは、住所録の画面の「保存」の右の「▼」→「別形式保存」→「CSV形式」で保存します。ほかのソフトは「書き出し（エクスポート）」で「CSV」を選びます。できたファイルをメールなどでスマホに送ります。連名・敬称・会社の住所も取り込みます。</p></details>
   <details class="gitem"><summary>📊 エクセルの住所録</summary><p>「名前を付けて保存」で「CSV」を選んで保存します。1行目に「氏名」「住所」「電話」などの見出しがあれば読めます。</p></details></div>
  <div class="sec"><h3>2. ファイルを選ぶ</h3><label class="btn" for="aimp-file">📂 ファイルを選ぶ（.vcf／.csv）</label><input type="file" id="aimp-file" accept=".vcf,.csv,.txt,text/vcard,text/csv" hidden></div>
  ${aimpTelBox()}
  ${L?`${AIMP_TEL?'<details class="gitem"><summary>ほかの使い方：連絡帳の新しい人も人物帳に入れる</summary>':''}<div class="sec"><h3>3. 取り込む人を確かめる（${L.length}人）</h3>
    <p class="small muted" style="margin:0 0 6px">✓の付いた人が入ります。「登録あり」の人は二重にせず、まだ空いている欄（住所・連名など）だけを足します。</p>
    <div class="btns" style="margin-top:0"><button class="btn plain" data-act="aimpall" data-c="1">全部に✓</button><button class="btn plain" data-act="aimpall" data-c="">全部外す</button></div>
    <div class="list">${L.map((p,i)=>`<label class="row aimprow"><input type="checkbox" data-act="aimpck" data-i="${i}" ${p.on?'checked':''}><span class="t"><b>${h(p.name)}${p.dup?' <span class="badge wait">登録あり</span>':''}</b><span>${h([p.ren&&p.ren.length?'連名：'+p.ren.map(x=>x.n).join('・'):'',p.zip?'〒'+p.zip:'',p.addr,p.addr?'':p.coaddr?'（会社）'+p.coaddr:'',(p.phones.find(x=>x.num)||{}).num].filter(Boolean).join('　'))||'（名前だけ）'}</span></span></label>`).join('')}</div>
    <div class="btns"><button class="btn" data-act="aimpgo">✓の付いた ${L.filter(p=>p.on).length}人を人物帳に入れる</button><button class="btn plain" data-act="aimpclear">やめる</button></div></div>${AIMP_TEL?'</details>':''}`:''}`,{crumb:'交友・アドレス › 人物帳'});
}
/* 名前の揺れをならす：全角半角・空白・敬称・かっこ書き・旧字や異体字・ひらがなカタカナ */
const AIMP_OLD=Object.fromEntries('髙高﨑崎嵜崎齋斎齊斉邊辺邉辺濱浜濵浜澤沢櫻桜國国廣広德徳惠恵榮栄眞真嶋島嶌島冨富曾曽瀨瀬關関藏蔵壽寿龍竜條条瀧滝內内𠮷吉實実會会靜静萬万禮礼稻稲穗穂槇槙圓円豐豊'.match(/../gu).map(x=>[...x]));
const aimpKana=s=>String(s||'').normalize('NFKC').replace(/[\s・]/g,'').replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const aimpNm=s=>aimpKana(String(s||'').normalize('NFKC').replace(/[（(【\[].*?[）)】\]]/g,'').trim().replace(/(様|さま|さん|殿|先生|君|くん|ちゃん|氏)$/,'')).replace(/./gu,c=>AIMP_OLD[c]||c).toLowerCase();
const aimpNums=p=>p.phones.filter(t=>String(t.num).trim());
/* 連絡帳の人（番号あり）を人物帳と比べる。auto＝名前が1人だけに合う。cand＝ふりがなが同じ、または同じ名前が2人以上（自分で✓） */
/* 人物帳が多くても固まらないよう、名前とふりがなの索引を先に作る */
function aimpIndex(){ const nm=new Map(), kn=new Map(), put=(m,k,p)=>{ if(!k) return; (m.get(k)||m.set(k,[]).get(k)).push(p); };
  for(const p of S.people){ put(nm,aimpNm(p.name),p); put(kn,aimpKana(p.kana),p); } return {nm,kn}; }
const aimpKeys=c=>[...new Set([c.name,...(c.alt||[])].map(aimpNm).filter(Boolean))];
function aimpMatch(list){ const auto=[], cand=[], none=[], fresh=[], X=aimpIndex();
  for(const c of list){ const hit=[...new Set(aimpKeys(c).flatMap(k=>X.nm.get(k)||[]))];
    if(!aimpNums(c).length){ if(!hit.length&&!(aimpKana(c.kana)&&X.kn.has(aimpKana(c.kana)))) fresh.push(c); continue; }
    if(hit.length===1){ auto.push({c,p:hit[0]}); continue; }
    const m=hit.length?hit:X.kn.get(aimpKana(c.kana))||[];
    if(m.length) m.forEach(p=>cand.push({c,p,on:false,same:!!hit.length})); else none.push(c); }
  return {auto,cand,none,fresh}; }
/* 人物帳にいない人（番号なしも）。「もしかして」で✓を付けなかった人は別の人として入れる。同じ名前が人物帳に2人以上いる時は増やさない */
function aimpNew(M){ const used=new Set(M.cand.filter(x=>x.on||x.same).map(x=>x.c));
  return [...new Set([...M.none,...M.cand.map(x=>x.c).filter(c=>!used.has(c)),...M.fresh])]; }
function aimpPerson(c){ const ph=c.phones.slice(0,4).map(t=>({...t})); while(ph.length<4) ph.push({label:'',num:''});
  const x={id:uid(),log:[],name:c.name,kana:c.kana,cats:[],photo:'',phones:ph,emails:c.emails.slice(0,2),zip:c.zip,addr:c.addr,bday:c.bday,blood:'',line:'',fb:'',wechat:'',fav:false}; aimpFill(x,c); return x; }
/* 番号だけを空いている欄へ足す。足した番号の数を返す（電話は4つまで） */
function aimpTel(x,c){ const num=telKey; x.phones=x.phones||[]; let n=0;
  for(const t of aimpNums(c)){ if(x.phones.some(y=>y.num&&num(y.num)===num(t.num))) continue; const i=x.phones.findIndex(y=>!y.num); if(i>=0) x.phones[i]={...t}; else if(x.phones.length<4) x.phones.push({...t}); else continue; n++; }
  return n; }
function aimpTelBox(){ const M=AIMP_TEL, done=AIMP_DONE;
  if(done) return `<div class="sec" id="aimp-done"><h3>✅ 番号を足した結果</h3><p>番号を足した人：<b>${done.n}人</b>${done.add?`<br>新しく入れた人：<b>${done.add}人</b>`:''}</p>
    ${done.no.length?`<details class="gitem"><summary>人物帳で、まだ番号がない人（${done.no.length}人）</summary><p>${done.no.map(h).join('、')}</p></details>`:'<p>人物帳の全員に番号があります。</p>'}
    ${done.none.length?`<details class="gitem"><summary>連絡帳にあって、人物帳の人と合わなかった人（${done.none.length}人・入れていません）</summary><p>${done.none.map(h).join('、')}</p></details>`:''}
    <div class="btns"><button class="btn" data-go="people">人物帳を見る</button></div></div>`;
  if(!M) return '';
  const nAuto=new Set(M.auto.map(x=>x.p.id)).size;
  return `<div class="sec" id="aimp-tel"><h3>📞 連絡帳の電話番号を人物帳へ</h3><p>名前が合った人：<b>${nAuto}人</b>。人物帳にいない人：<b>${aimpNew(M).length}人</b>。今ある番号は消しません。</p>
    ${M.cand.length?`<p style="margin-bottom:4px"><b>もしかして同じ人？</b>（同じ人だけ✓を付けてください。付けない人は別の人として扱います）</p>${M.cand.map((x,i)=>`<label class="ck" style="display:block;margin:8px 0"><input type="checkbox" class="aimp-cand" data-i="${i}" ${x.on?'checked':''}> 連絡帳の「${h(x.c.name)}」→ 人物帳の「${h(x.p.name)}」<span class="small muted">　${h(aimpNums(x.c)[0].num)}</span></label>`).join('')}`:''}
    <div class="btns"><button class="btn big" data-act="aimptel" data-new="1">📞 番号を足して、いない人も入れる</button></div>
    <div class="btns"><button class="btn plain" data-act="aimptel">番号を足すだけ（新しい人は入れない）</button></div></div>`; }
let AIMP_TEL=null, AIMP_DONE=null;
async function aimpRead(file){
  const buf=await file.arrayBuffer(); let txt;
  try{ txt=new TextDecoder('utf-8',{fatal:true}).decode(buf); }catch(e){ txt=new TextDecoder('shift_jis').decode(buf); }
  txt=txt.replace(/^﻿/,'');
  const list=/BEGIN:VCARD/i.test(txt)?parseVcf(txt):parseAddrCsv(txt);
  if(!list.length){ toast('読み取れる人が見つかりませんでした'); return; }
  const have=new Set(S.people.map(p=>p.name.replace(/\s/g,'')));
  const M=aimpMatch(list), vcf=/BEGIN:VCARD/i.test(txt); AIMP_DONE=null; AIMP_TEL=vcf||M.auto.length||M.cand.length?M:null;
  const book=new Set(S.people.map(p=>aimpNm(p.name)));
  list.forEach(p=>{ p.dup=have.has(p.name.replace(/\s/g,''))||book.has(aimpNm(p.name)); p.on=true; });
  AIMP=list; render(); toast(list.length+'人を読み取りました'); document.getElementById('aimp-tel')?.scrollIntoView();
}
function qpDecode(s,cs){ const b=[]; s=s.replace(/=\r?\n/g,''); for(let i=0;i<s.length;i++){ if(s[i]==='='&&/^[0-9A-F]{2}$/i.test(s.substr(i+1,2))){ b.push(parseInt(s.substr(i+1,2),16)); i+=2; } else b.push(s.charCodeAt(i)&255); } return new TextDecoder(cs||'utf-8').decode(new Uint8Array(b)); }
/* 長い行の折り返しをつなぐ（Androidの連絡帳は行末の = で折る。ほかは次の行が空白で始まる） */
function vcfLines(txt){ const L=[]; for(const raw of txt.replace(/\r\n?/g,'\n').split('\n')){ const n=L.length-1;
    if(n>=0&&/QUOTED-PRINTABLE/i.test(L[n])&&L[n].endsWith('=')) L[n]=L[n].slice(0,-1)+raw; else if(n>=0&&/^[ \t]/.test(raw)) L[n]+=raw.slice(1); else L.push(raw); }
  return L.join('\n'); }
function parseVcf(txt){
  txt=vcfLines(txt);
  const out=[];
  for(const card of txt.split(/BEGIN:VCARD/i).slice(1)){
    const p={name:'',kana:'',phones:[],emails:[],zip:'',addr:'',bday:''}; let fam='',giv='',kf='',kg='';
    for(const line of card.split('\n')){
      const c=line.indexOf(':'); if(c<0) continue; let key=line.slice(0,c), val=line.slice(c+1);
      const parts=key.split(';'); const k=parts[0].replace(/^item\d+\./i,'').toUpperCase(); const params=parts.slice(1).join(';').toUpperCase();
      if(/QUOTED-PRINTABLE/.test(params)) val=qpDecode(val,/SHIFT.?JIS/.test(params)?'shift_jis':'utf-8');
      val=val.replace(/\\,/g,',').replace(/\\;/g,'\u0001').replace(/\\n/gi,' ');
      const f=val.split(';').map(x=>x.replace(/\u0001/g,';').trim());
      if(k==='FN') p.name=f.join(' ').trim();
      else if(k==='N'){ fam=f[0]||''; giv=f[1]||''; }
      else if(k==='X-PHONETIC-LAST-NAME') kf=val.trim(); else if(k==='X-PHONETIC-FIRST-NAME') kg=val.trim();
      else if(k==='SORT-STRING'&&!kf) kf=val.trim();
      else if(k==='TEL'){ const lb=/CELL/.test(params)?'携帯':/HOME/.test(params)?'自宅':/WORK/.test(params)?'仕事':''; if(val.trim()) p.phones.push({label:lb,num:telJp(val)}); }
      else if(k==='EMAIL'){ if(val.trim()) p.emails.push(val.trim()); }
      else if(k==='ORG'){ if(!p.co){ p.co=f[0]||''; p.dept=f.slice(1).filter(Boolean).join(' '); } }
      else if(k==='TITLE'){ p.title=val.trim(); }
      else if(k==='ADR'){ const z=(f[5]||'').replace(/^〒/,''), a=[f[4],f[3],f[2],f[1]].filter(Boolean).join(''); if(/WORK/.test(params)){ if(!p.coaddr){ p.cozip=z; p.coaddr=a; } } else if(!p.addr){ p.zip=z; p.addr=a; } }
      else if(k==='BDAY'){ const m=val.replace(/-/g,'').match(/^(\d{4})(\d\d)(\d\d)/); if(m) p.bday=`${m[1]}-${m[2]}-${m[3]}`; }
    }
    p.post=[p.dept,p.title].filter(Boolean).join(' '); delete p.dept; delete p.title; if(!p.name) p.name=(fam+' '+giv).trim(); p.kana=(kf+' '+kg).trim(); p.alt=fam&&giv?[fam+giv,giv+fam]:[];
    if(p.name) out.push(p);
  }
  return out;
}
/* +81… は国内の 0… に直す。区切りがない時は、切り方が決まっている番号だけハイフンを入れる（ほかの市外局番は長さがまちまちなので入れない） */
function telJp(s){ const v=String(s||'').normalize('NFKC').trim(); if(!/^\+\s*81/.test(v)) return v;
  let t='0'+v.replace(/^\+\s*81[\s\-]*(\(0\)|0)?[\s\-]*/,'').replace(/[()\s]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
  if(!t.includes('-')) t=t.replace(/^(0[5789]0)(\d{4})(\d{4})$/,'$1-$2-$3').replace(/^(0120|0800)(\d{3})(\d{3,4})$/,'$1-$2-$3').replace(/^(0[36])(\d{4})(\d{4})$/,'$1-$2-$3');
  return t; }
const telKey=s=>telJp(s).replace(/\D/g,'');
function csvRows(txt){ const rows=[]; let row=[],cell='',q=false;
  for(let i=0;i<txt.length;i++){ const ch=txt[i];
    if(q){ if(ch==='"'){ if(txt[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=ch; }
    else if(ch==='"') q=true; else if(ch===','){ row.push(cell); cell=''; } else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&txt[i+1]==='\n') i++; row.push(cell); rows.push(row); row=[]; cell=''; } else cell+=ch; }
  if(cell||row.length){ row.push(cell); rows.push(row); } return rows.filter(r=>r.some(c=>c.trim())); }
function parseAddrCsv(txt){
  const rows=csvRows(txt); if(rows.length<2) return [];
  const hd=rows[0].map(x=>x.normalize('NFKC').trim()); const find=re=>hd.findIndex(x=>re.test(x)); const all=re=>hd.map((x,i)=>re.test(x)?i:-1).filter(i=>i>=0);
  let nm=find(/^(氏名|名前|姓名|お名前|フルネーム|宛名|name)$/i); const sei=find(/^(姓|氏|last name)$/i), mei=find(/^(名|first name)$/i);
  let kn=find(/^((氏名|名前|姓名)?(ふりがな|フリガナ|よみがな|ヨミガナ|読み|よみ|ヨミ|カナ))$/); const ksei=find(/^(姓|氏)?(ふりがな|フリガナ|よみ|ヨミ)$/), kmei=find(/^名(ふりがな|フリガナ|よみ|ヨミ)$/);
  if(nm<0&&sei<0) nm=find(/氏名|名前|宛名/);
  if(nm<0&&sei<0){ toast('見出しに「氏名」や「名前」が見つかりませんでした'); return []; }
  const home=all(/自宅.*(郵便|〒)/); const isCo=/会社|勤務|勤め/; const zp=home.length?home[0]:hd.findIndex(x=>/郵便番号|〒/.test(x)&&!isCo.test(x));
  /* 筆ぐるめなど：敬称・連名1〜5・会社の住所（12/31） */
  const kei=find(/^敬称$/), ren=[1,2,3,4,5].map(n=>({n:find(new RegExp('^連名\\s*'+n+'$')),k:find(new RegExp('^(敬称\\s*'+n+'|連名\\s*'+n+'.*敬称)$'))}));
  const dept=find(/^(部署|部署名|所属|所属1|department)$/i), title=find(/^(役職|役職名|肩書|肩書き|job title)$/i), co=find(/^(会社名|会社|勤務先|勤務先名|company)$/i), cz=find(/(会社|勤務|勤め).*(郵便|〒)/), ca=all(/(会社|勤務|勤め).*住所/), memo=find(/^(メモ|備考)$/);
  let ad=all(/自宅.*住所/); if(!ad.length) ad=all(/住所/).filter(i=>!/会社|勤務|勤め/.test(hd[i]));
  const eng=(re)=>find(re), bs=eng(/^business street$/i), bz=eng(/^business postal code$/i);
  const tels=all(/電話|TEL|携帯|ケータイ|phone$/i).filter(i=>!/FAX/i.test(hd[i]));
  const mails=all(/メール|e-?mail/i); const bd=find(/誕生日|生年月日/);
  const out=[];
  for(const r of rows.slice(1)){ const g=i=>i>=0?(r[i]||'').trim():'';
    const name=nm>=0?g(nm):(g(sei)+' '+g(mei)).trim(); if(!name) continue;
    const kana=kn>=0?g(kn):(g(ksei)+' '+g(kmei)).trim();
    let bday=''; const m=g(bd).replace(/[年月\/.]/g,'-').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(m) bday=`${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
    const one=s=>s.replace(/\s*[\r\n]+\s*/g,' ');
    out.push({name,kana,zip:!ad.some(g)&&(ca.some(g)||g(bs))?'':g(zp).replace(/^〒/,''),addr:one(ad.map(g).filter(Boolean).join(' ')),
      kei:kei>=0?g(kei):'様',ren:ren.filter(x=>g(x.n)).map(x=>({n:g(x.n),k:x.k>=0?g(x.k):'様'})),co:g(co),post:[g(dept),g(title)].filter(Boolean).join(' '),cozip:(g(cz)||g(bz)||(!ad.some(g)&&(ca.some(g)||g(bs))?g(zp):'')).replace(/^〒/,''),coaddr:one([...ca.map(g),g(bs)].filter(Boolean).join(' ')),memo:g(memo),phones:tels.map(i=>({label:/携帯|ケータイ|mobile/i.test(hd[i])?'携帯':/自宅|home/i.test(hd[i])?'自宅':/会社|勤務|business/i.test(hd[i])?'仕事':'',num:telJp(g(i))})).filter(x=>x.num),emails:mails.map(g).filter(Boolean),bday}); }
  return out;
}
document.addEventListener('change',ev=>{ const el=ev.target;
  if(el.id==='aimp-file'&&el.files[0]) aimpRead(el.files[0]).catch(()=>toast('ファイルを読めませんでした'));
  if(el.classList&&el.classList.contains('aimp-cand')&&AIMP_TEL) AIMP_TEL.cand[+el.dataset.i].on=el.checked;
  if(el.dataset&&el.dataset.act==='aimpck'&&AIMP){ AIMP[+el.dataset.i].on=el.checked; const b=$('[data-act=aimpgo]'); if(b) b.textContent=`✓の付いた ${AIMP.filter(p=>p.on).length}人を人物帳に入れる`; } });
/* 空いている欄だけを足す（入っている物は上書きしない） */
function aimpFill(x,p){ const e=k=>!String(x[k]||'').trim();
  if(e('addr')&&p.addr){ x.addr=p.addr; if(p.zip) x.zip=p.zip; } else if(e('zip')&&p.zip&&x.addr===p.addr) x.zip=p.zip;
  for(const k of ['kana','bday','co','post']) if(e(k)&&p[k]) x[k]=p[k];
  if(e('coaddr')&&p.coaddr){ x.coaddr=p.coaddr; x.cozip=p.cozip||''; }
  if(p.kei!=null&&x.kei==null&&p.kei!=='様') x.kei=p.kei;
  if(!(x.ren&&x.ren.length)&&p.ren&&p.ren.length) x.ren=p.ren.slice(0,5);
  const num=telKey; x.phones=x.phones||[];
  for(const t of p.phones){ if(x.phones.some(y=>num(y.num)===num(t.num))) continue; const i=x.phones.findIndex(y=>!y.num); if(i>=0) x.phones[i]={...t}; else if(x.phones.length<4) x.phones.push({...t}); }
  x.emails=[...new Set([...(x.emails||[]),...p.emails])].filter(Boolean).slice(0,2);
  x.log=x.log||[]; if(p.memo&&!x.log.some(l=>l.text===p.memo)) x.log.push({d:today(),text:p.memo}); }
Object.assign(ACTS,{
  aimpall:(el,d)=>{ if(!AIMP) return; AIMP.forEach(p=>p.on=!!d.c); render(); },
  aimpclear:()=>{ AIMP=null; AIMP_TEL=null; render(); },
  aimptel:(el,d)=>{ const M=AIMP_TEL; if(!M) return; const got=new Set();
    for(const {c,p} of [...M.auto,...M.cand.filter(x=>x.on)]){ if(aimpTel(p,c)) got.add(p.id); if(c.co||c.post) aimpFill(p,c); }
    let add=0; const rest=aimpNew(M);
    if(d.new){ const seen=new Map(); for(const c of rest){ const k=aimpNm(c.name), old=seen.get(k); if(old){ aimpFill(old,c); continue; } const x=aimpPerson(c); seen.set(k,x); S.people.push(x); add++; } }
    AIMP_DONE={n:got.size,add,no:S.people.filter(p=>!(p.phones||[]).some(t=>t.num)).map(p=>p.name),none:d.new?[]:rest.filter(c=>aimpNums(c).length).map(c=>c.name)};
    save(); AIMP=null; AIMP_TEL=null; render(); window.scrollTo(0,0); toast([got.size+'人に電話番号を足しました',add?add+'人を新しく入れました':''].filter(Boolean).join('。'),1); },
  aimpgo:()=>{ if(!AIMP) return; const sel=AIMP.filter(p=>p.on); if(!sel.length){ toast('✓の付いた人がいません'); return; }
    let add=0, upd=0; const X=aimpIndex();
    for(const p of sel){ const nm=p.name.replace(/\s/g,''), hit=X.nm.get(aimpNm(p.name))||[], old=hit.find(x=>x.name.replace(/\s/g,'')===nm)||hit[0];
      if(old){ aimpFill(old,p); upd++; continue; }
      const ph=p.phones.slice(0,4); while(ph.length<4) ph.push({label:'',num:''});
      const x={id:uid(),log:[],name:p.name,kana:p.kana,cats:[],photo:'',phones:ph,emails:p.emails.slice(0,2),zip:p.zip,addr:p.addr,bday:p.bday,blood:'',line:'',fb:'',wechat:'',fav:false};
      aimpFill(x,p); S.people.push(x); const k=aimpNm(x.name); (X.nm.get(k)||X.nm.set(k,[]).get(k)).push(x); add++; }
    save(); AIMP=null; AIMP_TEL=null; go('people'); toast([add?add+'人を人物帳に入れました':'',upd?'登録済みの'+upd+'人は、空いている欄を足しました':''].filter(Boolean).join('。'),1); }
});
