/* ===== ✉️ 年賀状の宛名・宛名シール・CSV（設計図♥♥を前倒し、12/31）。人物帳の住所をそのまま使う（写しは作らない）。
   S.atena={sel:{id:1},mode:'hagaki'|'label',from:true} */
const at=()=>S.atena||(S.atena={sel:{},mode:'hagaki',from:true});
/* 送り先：会社を選んだ人と、自宅の住所がない人は会社へ */
const atDest=p=>{ const co=String(p.coaddr||'').trim(), home=String(p.addr||'').trim(); return co&&(p.to==='co'||!home)?{zip:p.cozip,addr:co,co:p.co||''}:{zip:p.zip,addr:home,co:''}; };
const atNames=p=>[{n:p.name,k:p.kei==null?'様':p.kei},...(p.ren||[])];
const atPeople=()=>S.people.filter(p=>atDest(p).addr).sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,'ja'));
const atZip=z=>String(z||'').normalize('NFKC').replace(/\D/g,'').slice(0,7);
const atZipT=z=>{ const d=atZip(z); return d.length===7?d.slice(0,3)+'-'+d.slice(3):''; };
const atV=s=>String(s||'').normalize('NFKC').replace(/[0-9A-Za-z]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xFEE0)).replace(/[-−‐‑–—]/g,'ー');
function atCard(p,me,from){ const d=atDest(p), long=Math.max(...d.addr.split(/[\s　]+/).map(t=>t.length))>18, N=atNames(p), small=N.length>3||N.some(x=>x.n.length>7);
  return `<div class="athg"><div class="atzip">${[...atZip(d.zip)].map(c=>`<span>${c}</span>`).join('')}</div>
    <div class="atadr${long?' s':''}">${d.addr.split(/[\s　]+/).map((t,i)=>`<div class="${i?'atbld':''}">${h(atV(t))}</div>`).join('')}</div>${d.co?`<div class="atco">${h(d.co)}</div>`:''}
    <div class="atnm${small?' s':''}${N.length>4?' xs':''}">${N.map((x,i)=>`<div class="atcol${i?' r':''}"><span>${h(x.n)}</span>${x.k?`<span class="atk">${h(x.k)}</span>`:''}</div>`).join('')}</div>
    ${from&&me.name?`<div class="atme"><div>${h(atV(me.addr||''))}</div><div class="atmn">${h(me.name)}</div></div><div class="atmz">${atZipT(me.zip)?'〒'+atZipT(me.zip):''}</div>`:''}</div>`; }
const atLabel=p=>{ const d=atDest(p); return `<div class="atlb"><div>${atZipT(d.zip)?'〒'+atZipT(d.zip):''}</div><div>${h(d.addr)}</div>${d.co?`<div>${h(d.co)}</div>`:''}<div class="atln">${atNames(p).map(x=>`<span>${h(x.n)}${x.k?'　'+h(x.k):''}</span>`).join('　')}</div></div>`; };
function atSheet(){ const a=at(), L=atPeople().filter(p=>a.sel[p.id]), me=S.set.me||{};
  if(!L.length) return '<p class="small muted">送る人にチェックを入れると、ここに見本が出ます。</p>';
  if(a.mode==='label'){ const pages=[]; for(let i=0;i<L.length;i+=12) pages.push(`<div class="atpage">${L.slice(i,i+12).map(atLabel).join('')}</div>`); return `<div id="a4" class="atwrap">${pages.join('')}</div>`; }
  return `<div id="a4" class="atwrap">${L.map(p=>atCard(p,me,a.from)).join('')}</div>`; }
function atStyle(){ return at().mode==='label'?'@media print{@page{size:A4 portrait;margin:0}.atpage{padding:21.5mm 0 0 18.6mm}}':'@media print{@page{size:100mm 148mm;margin:0}}'; }
function vAtena(){
  const a=at(), all=atPeople(), n=all.filter(p=>a.sel[p.id]).length, none=S.people.length-all.length;
  return sub('✉️ 宛名の印刷',`<div class="noprint">${more('<p>人物帳に住所が入っている人の宛名を、はがきやシールに印刷します。喪中の人などはチェックを外してください。</p><p>印刷の画面では「実際のサイズ（倍率100％）」「余白なし」を選んでください。<b>はじめは普通の紙に1枚だけ試して</b>、位置を確かめてから本番にしてください。</p><p>シールは、A4で12面（1枚86.4×42.3mm）の用紙に合わせています。</p>')}
    <div class="chips">${[['hagaki','📮 はがき'],['label','🏷️ 宛名シール']].map(([k,t])=>`<button class="chip" aria-pressed="${a.mode===k}" data-act="atmode" data-k="${k}">${t}</button>`).join('')}</div>
    ${a.mode==='hagaki'?`<label class="ck"><input type="checkbox" id="at-from" ${a.from?'checked':''}> 差出人（自分の名前と住所）も入れる</label>`:''}
    ${all.length?`<div class="btns"><button class="btn plain" data-act="atall" data-v="1">全員を選ぶ</button><button class="btn plain" data-act="atall" data-v="">全部外す</button></div>
    <div class="sec">${all.map(p=>`<label class="ck" style="display:block;margin:6px 0"><input type="checkbox" data-atp="${p.id}" ${a.sel[p.id]?'checked':''}> ${h(p.name)}<span class="small muted">　${h((atDest(p).co?'会社　':'')+atDest(p).addr.slice(0,14))}</span></label>`).join('')}</div>`:'<p>住所が入っている人が、まだいません。人物帳で住所を入れてください。</p>'}
    ${none>0?`<p class="small muted">住所がまだの人：${none}人（人物帳で足せます）</p>`:''}
    <div class="btns"><button class="btn big" data-act="atprint" ${n?'':'disabled'}>🖨️ ${n}人分を印刷・PDF</button></div>
    <div class="btns"><button class="btn plain" data-act="atcsv" ${n?'':'disabled'}>📤 宛名ソフト用のファイル（CSV）にする</button></div></div>
    <style>${atStyle()}</style>${atSheet()}`,{crumb:'交友・アドレス › まとめて使う',noNext:1});
}
/* 表計算で式として動かないように、先頭の = + - @ は ' を付ける */
const atQ=v=>{ let s=String(v??''); if(/^[=+\-@]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
function atCsv(){ const a=at(), rows=[['氏名','フリガナ','敬称','郵便番号','住所','電話','会社名',...[1,2,3,4,5].flatMap(n=>['連名'+n,'敬称'+n])],...atPeople().filter(p=>a.sel[p.id]).map(p=>{ const d=atDest(p), N=atNames(p); return [p.name,p.kana||'',N[0].k,atZipT(d.zip),d.addr,((p.phones||[])[0]||{}).num||'',d.co,...[1,2,3,4,5].flatMap(n=>[(N[n]||{}).n||'',(N[n]||{}).k||''])]; })];
  return '\ufeff'+rows.map(r=>r.map(atQ).join(',')).join('\r\n'); }
document.addEventListener('change',e=>{ const t=e.target;
  if(t.dataset&&t.dataset.atp){ if(t.checked) at().sel[t.dataset.atp]=1; else delete at().sel[t.dataset.atp]; save(); render(); }
  else if(t.id==='at-from'){ at().from=t.checked; save(); render(); } });
Object.assign(ACTS,{
  atmode:(el,d)=>{ at().mode=d.k; save(); render(); },
  atall:(el,d)=>{ at().sel=d.v?Object.fromEntries(atPeople().map(p=>[p.id,1])):{}; save(); render(); },
  atprint:()=>window.print(),
  atcsv:()=>{ const f=new File([atCsv()],'BOOTIN宛名_'+today()+'.csv',{type:'text/csv'}); const u=URL.createObjectURL(f), x=document.createElement('a'); x.href=u; x.download=f.name; document.body.appendChild(x); x.click(); x.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); toast('📤 ファイルにしました'); }
});
