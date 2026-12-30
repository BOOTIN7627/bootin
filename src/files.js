/* ===== 🎙️ ボイスレコーダー と 📁 書類のフォルダー（設計図♠♠、12/31）。医者の説明の録音・会議の録音・日記のPDFも同じ置き場。
   中身は IndexedDB 'bootin-files'（大きいので S に入れない）。バックアップには bkFiles() で一緒に入る。外へは送らない。 */
let FDB=null;
function fdb(){ if(FDB) return FDB; FDB=new Promise((ok,ng)=>{ try{ const r=indexedDB.open('bootin-files',1); r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'}); r.onsuccess=()=>ok(r.result); r.onerror=()=>ng(r.error); }catch(e){ ng(e); } }); FDB.catch(()=>{ FDB=null; }); return FDB; }
async function fTx(mode,fn){ const db=await fdb(); return new Promise((ok,ng)=>{ const t=db.transaction('f',mode), r=fn(t.objectStore('f')); t.oncomplete=()=>ok(r&&r.result); t.onerror=t.onabort=()=>ng(t.error); }); }
const fAll=()=>fTx('readonly',s=>s.getAll()).then(l=>(l||[]).sort((a,b)=>b.t.localeCompare(a.t)));
const fGet=id=>fTx('readonly',s=>s.get(id));
const fPut=o=>fTx('readwrite',s=>s.put(o));
const fDel=id=>fTx('readwrite',s=>s.delete(id));
const fNow=()=>{ const n=new Date(); return ymd(n)+'T'+pad(n.getHours())+':'+pad(n.getMinutes())+':'+pad(n.getSeconds()); };
const fSize=n=>n>1e6?(n/1e6).toFixed(1)+'MB':Math.max(1,Math.round(n/1e3))+'KB';
const fExt=t=>/mp4/.test(t)?'m4a':/ogg/.test(t)?'ogg':'webm';
async function bkFiles(){ try{ const out=[]; for(const x of await fAll()){ const data=await new Promise((ok,ng)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=()=>ng(r.error); r.readAsDataURL(x.blob); }); const {blob,...m}=x; out.push({...m,data}); } return out; }catch(e){ return []; } }
async function bkRestoreFiles(list){ let n=0; for(const {data,...m} of list||[]){ try{ const blob=await (await fetch(data)).blob(); await fPut({...m,blob}); n++; }catch(e){} } return n; }
function fDownload(x){ const a=document.createElement('a'); a.href=URL.createObjectURL(x.blob); a.download=x.kind==='voice'?x.name.replace(/[\\/:*?"<>|]/g,'_')+'.'+fExt(x.type):x.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
/* ---- 録音 ---- */
const REC_TAGS=['メモ','会議','医者の説明','そのほか'];
const RC={m:null,chunks:[],start:0,timer:0,lock:null,stream:null,busy:false};
const recTime=()=>{ const s=Math.floor((Date.now()-RC.start)/1000); return Math.floor(s/60)+':'+pad(s%60); };
function vRec(arg){
  if(arg) UI.recTag=REC_TAGS.includes(decodeURIComponent(arg))?decodeURIComponent(arg):UI.recTag;
  const tag=UI.recTag||'メモ', on=!!RC.m;
  return sub('🎙️ ボイスレコーダー',`${more('<p>声をこのスマホの中に録音します。医者の説明や会議を録るときは、<b>相手に断ってから</b>にしてください。</p><p>録音中は、画面を消したり、ほかのアプリに切りかえたりしないでください。止まることがあります。</p><p>大事な録音は「取り出す」で、スマホの中のファイルにも残せます。</p>')}
    <div class="f"><label for="rec-tag">何の録音</label><select id="rec-tag" ${on?'disabled':''}>${REC_TAGS.map(t=>`<option ${t===tag?'selected':''}>${t}</option>`).join('')}</select></div>
    <button class="btn big" style="width:100%;${on?'background:#c0392b;color:#fff':''}" data-act="${on?'vcstop':'vcgo'}">${on?'⏹ 録音を止めて残す':'⏺ 録音を始める'}</button>
    ${on?`<p style="text-align:center;font-size:1.6rem" aria-live="polite">● 録音中　<b id="rec-time">${recTime()}</b></p>`:''}
    <div id="rec-list"></div>`,{crumb:'設定・機能 › その他の機能',noNext:1});
}
async function recGo(){
  if(RC.m||RC.busy) return;
  if(!navigator.mediaDevices||!window.MediaRecorder){ toast('このスマホでは録音できません'); return; }
  RC.busy=true;
  try{ RC.stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ RC.busy=false; toast('マイクが使えません。「許可」を選んでください'); return; }
  const tag=document.getElementById('rec-tag')?.value||UI.recTag||'メモ'; UI.recTag=tag;
  const m=new MediaRecorder(RC.stream); RC.m=m; RC.chunks=[]; RC.start=Date.now(); RC.busy=false;
  m.ondataavailable=e=>{ if(e.data.size) RC.chunks.push(e.data); };
  m.onstop=async()=>{ clearInterval(RC.timer); RC.stream.getTracks().forEach(t=>t.stop()); try{ RC.lock&&RC.lock.release(); }catch(e){} RC.lock=null;
    const type=m.mimeType||'audio/webm', blob=new Blob(RC.chunks,{type}), t=fNow(); RC.m=null; RC.chunks=[];
    if(blob.size){ try{ await fPut({id:uid(),kind:'voice',t,name:tag+' '+(+t.slice(5,7))+'月'+(+t.slice(8,10))+'日 '+t.slice(11,16),tag,memo:'',type,size:blob.size,blob}); toast('✅ 録音を残しました'); }
      catch(e){ toast('保存できませんでした。空きが足りないかもしれません'); fDownload({kind:'voice',name:tag,type,blob}); } }
    if(/#voice/.test(location.hash)) render(); };
  m.start(1000);
  try{ if('wakeLock' in navigator) RC.lock=await navigator.wakeLock.request('screen'); }catch(e){}
  RC.timer=setInterval(()=>{ const el=document.getElementById('rec-time'); if(el) el.textContent=recTime(); },500);
  render();
}
const recStop=()=>{ if(RC.m&&RC.m.state!=='inactive') RC.m.stop(); };
/* 画面を離れたら、録った分を残して止める（録りっぱなしにしない） */
/* go() は hashchange を出さないので、描くたびに app.js から呼ぶ */
function leaveStop(r){ const at=x=>r===x||r.startsWith(x+'/'); if(RC.m&&!at('voice')) recStop(); if(TK.on&&r!=='chou/bike') tkEnd(); if(!at('takara')) UI.tbOpen=null; if(typeof dpStop==='function'&&r!=='drop') dpStop(); }
const F_URL=[];
/* ---- 書類のフォルダー ---- */
function vDocs(){
  return sub('📁 書類のフォルダー',`${more('<p>PDFやWord・Excelなどの書類を、フォルダーに分けて残します。「開く」で見て、直した新しい書類があれば「差し替え」ます。</p><p>書類はこのスマホの中だけに残ります。暗証番号やカード番号の書かれた物は入れないでください。</p>')}
    <div class="btns"><button class="btn plain" data-go="keigo">✉️ メールの文を整える</button></div><label class="btn big" style="display:block;text-align:center">＋ 書類を入れる<input type="file" multiple class="doc-add" hidden></label><div id="doc-list"></div>`,{crumb:'ビジネス › 仕事の道具',noNext:1});
}
const docRow=x=>`<div class="sec"><h4 style="margin:0 0 4px">${x.type==='application/pdf'?'📕':'📄'} ${h(x.name)}</h4><div class="small muted">${jpDate(x.t.slice(0,10))}・${fSize(x.size)}${x.memo?'　'+h(x.memo):''}</div>
  <div class="btns"><button class="btn" data-act="fopen" data-id="${x.id}">開く</button><label class="btn plain">差し替え<input type="file" class="doc-swap" data-id="${x.id}" hidden></label></div>
  <div class="btns kbe"><button class="mini edit" data-act="fedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="fdel" data-id="${x.id}">削除</button></div></div>`;
async function filesAfter(){
  const rl=document.getElementById('rec-list'), dl=document.getElementById('doc-list'), diary=document.querySelectorAll('[data-diaryfiles]');
  if(!rl&&!dl&&!diary.length) return;
  F_URL.splice(0).forEach(u=>URL.revokeObjectURL(u));
  let L; try{ L=await fAll(); }catch(e){ const el=rl||dl; if(el) el.innerHTML='<p class="small muted">このスマホでは保存できません。</p>'; return; }
  if(rl){ const v=L.filter(x=>x.kind==='voice');
    rl.innerHTML=v.length?v.map(x=>{ const u=URL.createObjectURL(x.blob); F_URL.push(u); return `<div class="sec"><h4 style="margin:0 0 4px">${h(x.name)}</h4>${x.memo?`<div class="small">${h(x.memo)}</div>`:''}<audio controls preload="metadata" src="${u}" style="width:100%"></audio>
      <div class="btns"><button class="btn plain" data-act="fsave" data-id="${x.id}">📤 取り出す</button></div><div class="btns kbe"><button class="mini edit" data-act="fedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="fdel" data-id="${x.id}">削除</button></div></div>`; }).join(''):'<p class="small muted">まだ録音はありません。</p>'; }
  if(dl){ const d=L.filter(x=>x.kind==='doc'), folders=[...new Set(d.map(x=>x.folder||'そのほか'))].sort((a,b)=>a.localeCompare(b,'ja'));
    dl.innerHTML=d.length?folders.map(f=>`<h3>📁 ${h(f)}</h3>${d.filter(x=>(x.folder||'そのほか')===f).map(docRow).join('')}`).join(''):'<p class="small muted">まだ書類はありません。</p>'; }
  diary.forEach(el=>{ el.innerHTML=L.filter(x=>x.link==='diary:'+el.dataset.diaryfiles).map(x=>`<button class="btn plain" data-act="fopen" data-id="${x.id}">📎 ${h(x.name)}</button>`).join(''); });
}
async function docAdd(file,extra){ await fPut({id:uid(),kind:'doc',t:fNow(),name:file.name,folder:'そのほか',memo:'',type:file.type,size:file.size,blob:file,...extra}); }
document.addEventListener('change',async e=>{ const t=e.target;
  if(t.id==='rec-tag'){ UI.recTag=t.value; return; }
  if(!t.classList||!t.files) return; const files=[...t.files]; if(!files.length) return;
  if(!(t.classList.contains('doc-add')||t.classList.contains('doc-swap')||t.classList.contains('doc-diary'))) return;
  if(files.some(f=>f.size>20e6)){ toast('1つ20MBまでの書類にしてください'); t.value=''; return; }
  try{
    if(t.classList.contains('doc-swap')){ const x=await fGet(t.dataset.id); if(!x) return; const f=files[0]; await fPut({...x,name:f.name,type:f.type,size:f.size,blob:f,t:fNow()}); toast('✅ 差し替えました'); }
    else { const dy=t.classList.contains('doc-diary')?{folder:'日記',link:'diary:'+t.dataset.id}:{}; for(const f of files) await docAdd(f,dy); toast('✅ 書類を入れました'); }
  }catch(err){ toast('保存できませんでした。空きが足りないかもしれません'); }
  t.value=''; render(); });
Object.assign(ACTS,{
  vcgo:()=>recGo(), vcstop:()=>recStop(),
  fsave:async(el,d)=>{ const x=await fGet(d.id); if(x) fDownload(x); },
  fopen:async(el,d)=>{ const x=await fGet(d.id); if(!x) return; if(x.type==='application/pdf'||/^image\//.test(x.type)){ const u=URL.createObjectURL(x.blob); window.open(u,'_blank'); setTimeout(()=>URL.revokeObjectURL(u),60000); } else fDownload(x); },
  fedit:async(el,d)=>{ const x=await fGet(d.id); if(!x) return; const voice=x.kind==='voice';
    recEdit({title:voice?'録音':'書類',isNew:false,val:x,doneMsg:'✅ 直しました',fields:voice?[{k:'name',label:'名前',req:1},{k:'memo',label:'ひとこと'}]:[{k:'name',label:'名前',req:1},{k:'folder',label:'フォルダー',list:()=>['仕事','家のこと','健康','日記','そのほか']},{k:'memo',label:'ひとこと'}],
      save:v=>{ fPut({...x,...v}).then(render).catch(()=>toast('保存できませんでした')); }}); },
  fdel:async(el,d)=>{ const x=await fGet(d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？',()=>{ fDel(x.id).then(()=>{ toast('🗑 削除しました'); render(); }); }); }
});
