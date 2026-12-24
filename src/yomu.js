/* ===== 12/25 ご要望：耳で聞く =====
   ①メモの読み上げ：スマホに入っている読み上げの声（無料）で読む。下に操作の帯（一時停止・止める・速さ）。画面を移っても続く
   ②ニュースの記事：BOOTINは中身を取り込めないので、ブラウザの読み上げの使い方を案内する（本人 12/24「そっちの方がいい」） */
const YOMU_RATES=[['0.8','ゆっくり'],['1','ふつう'],['1.3','速い'],['1.6','とても速い']];
const YM={on:false,paused:false,parts:[],i:0,title:'',run:0,keep:[],lock:null};
function yomuOK(){ return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
/* 書式つきのメモは、行の変わり目を残して文字だけにする */
function memoLines(m){ if(!m.html) return m.text||'';
  return new DOMParser().parseFromString(cleanHtml(m.html).replace(/<br>|<\/(div|p|li|h3|h4|ul|ol|blockquote)>/gi,x=>x+'\n'),'text/html').body.textContent; }
/* 文ごとに分ける。長いまま渡すと途中で止まる機種があり、一時停止のあとも文の頭から続けられるように */
function yomuSplit(t){ const out=[];
  String(t||'').replace(/https?:\/\/[^\s　、。）」]+/g,' ').split(/\n+/).forEach(line=>{
    (line.match(/[^。！？!?]+[。！？!?]*[」』）)]*/g)||[]).forEach(s=>{ s=s.trim(); if(!/[\p{L}\p{N}]/u.test(s)) return;
      while(s.length>120){ let c=s.lastIndexOf('、',120)+1; if(c<30) c=120; out.push(s.slice(0,c)); s=s.slice(c); }
      if(s) out.push(s); }); });
  return out; }
function yomuBar(){ let b=$('#yomubar'); if(!YM.on){ if(b) b.remove(); document.body.classList.remove('yomuon'); return; }
  if(!b){ b=document.createElement('div'); b.id='yomubar'; b.setAttribute('role','region'); b.setAttribute('aria-label','読み上げ'); document.body.appendChild(b); }
  const tb=$('.tabbar'); b.style.bottom=(tb?tb.offsetHeight:0)+'px'; document.body.classList.add('yomuon');
  b.innerHTML=`<div class="ymt"><b>🔊 ${h(YM.title)}</b><span>${YM.i+1}／${YM.parts.length}</span></div><div class="ymb"><button type="button" class="btn" data-act="yomupause">${YM.paused?'▶ 続ける':'⏸ 一時停止'}</button><button type="button" class="btn plain" data-act="yomustop">⏹ 止める</button><select id="yomurate" aria-label="読む速さ">${YOMU_RATES.map(([v,n])=>`<option value="${v}" ${String(S.set.yomuRate||'1')===v?'selected':''}>${n}</option>`).join('')}</select></div>`; }
async function yomuLock(on){ try{ if(on){ if(!YM.lock&&'wakeLock' in navigator&&!document.hidden){ const l=await navigator.wakeLock.request('screen'); if(!YM.on||YM.paused||YM.lock){ l.release(); return; } YM.lock=l; l.addEventListener('release',()=>{ if(YM.lock===l) YM.lock=null; }); } } else if(YM.lock){ const l=YM.lock; YM.lock=null; await l.release(); } }catch(e){} }
/* 今の文から最後までをまとめて声に渡す（画面が裏に回っても、次の文へ進みやすいように） */
function yomuSpeak(){ const run=++YM.run, sy=window.speechSynthesis; try{ sy.cancel(); }catch(e){} YM.keep=[]; YM.paused=false; let began=false;
  const ja=(sy.getVoices()||[]).find(v=>/^ja/i.test(v.lang));
  YM.parts.slice(YM.i).forEach((t,k)=>{ const n=YM.i+k, u=new SpeechSynthesisUtterance(t); u.lang='ja-JP'; if(ja) u.voice=ja; u.rate=+S.set.yomuRate||1;
    u.onstart=()=>{ if(run!==YM.run) return; began=true; YM.i=n; yomuBar(); };
    u.onend=()=>{ if(run!==YM.run) return; began=true; if(n===YM.parts.length-1){ yomuStop(); toast('🔊 最後まで読みました'); } };
    u.onerror=e=>{ if(run!==YM.run||['canceled','interrupted'].includes(e.error)) return; yomuStop(); toast('このスマホでは読み上げの声が出せませんでした'); };
    YM.keep.push(u); sy.speak(u); });
  setTimeout(()=>{ if(run===YM.run&&YM.on&&!YM.paused&&!began&&!sy.speaking){ yomuStop(); toast('このスマホでは読み上げの声が出せませんでした'); } },6000);
  yomuBar(); yomuLock(true); }
function yomuPause(){ YM.run++; YM.paused=true; try{ speechSynthesis.cancel(); }catch(e){} yomuLock(false); yomuBar(); }
function yomuStop(){ YM.run++; YM.on=false; YM.paused=false; YM.keep=[]; try{ speechSynthesis.cancel(); }catch(e){} yomuLock(false); yomuBar(); }
/* 画面を消した・別のアプリに移った間に声が止まる機種では、戻ったときに「続ける」を出す */
document.addEventListener('visibilitychange',()=>{ if(document.hidden||!YM.on||YM.paused) return; yomuLock(true); const run=YM.run; setTimeout(()=>{ if(run===YM.run&&YM.on&&!YM.paused&&!speechSynthesis.speaking&&!speechSynthesis.pending) yomuPause(); },800); });
window.addEventListener('pagehide',()=>{ if(YM.on) try{ speechSynthesis.cancel(); }catch(e){} });
document.addEventListener('change',ev=>{ if(ev.target.id!=='yomurate') return; S.set.yomuRate=ev.target.value; save(); if(YM.on&&!YM.paused) yomuSpeak(); });
const yomuBtn=m=>yomuOK()&&memoPlain(m).trim()?`<button class="mini" data-act="yomu" data-id="${m.id}">🔊 読み上げ</button>`:'';

/* ニュースの記事を耳で聞く方法（スマホの種類に合う方を先に出す） */
const yomuNewsBtn=()=>`<button class="btn plain w" data-act="yomunews">🔊 記事を耳で聞く方法</button>`;
function yomuNewsBody(){ const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  const A=`<ol class="ymol"><li>聞きたい記事を開きます。「記事全文を読む」のボタンがあれば、押して全文を出します。</li><li>右上の<b>「︙」</b>を押します。</li><li><b>「このページを読み上げ」</b>を押すと、読み始めます。</li></ol><p>見当たらないときは、「︙」の中の<b>「Chromeで開く」</b>を押してから、もう一度「︙」を押してください。</p><p>画面を消しても続くので、電車の中でイヤホンで聞くのに向いています。速さは、下に出る帯を押して「1.0x」の所で変えられます。</p>`;
  const I=`<ol class="ymol"><li>聞きたい記事を開きます。「記事全文を読む」のボタンがあれば、押して全文を出します。</li><li>アドレス（サイトの名前）が出ている欄の、<b>左端のボタン</b>を押します。</li><li><b>「ページの読み上げを聞く」</b>を押すと、読み始めます。</li></ol><p>見当たらないときは、<b>コンパスの印</b>（Safariで開く）を押してから、もう一度ためしてください。iOS17より前のiPhoneにはありません。</p>`;
  const a=['Androidのスマホ（Chrome）',A], i=['iPhone（Safari）',I], [x,y]=ios?[i,a]:[a,i];
  return `<div class="ymnews"><p>スマホのブラウザに、記事を読み上げる機能が付いています（無料）。</p><h3>${x[0]}</h3>${x[1]}<details class="more"><summary>ℹ️ ${y[0]}の方はこちら</summary><div class="morebody">${y[1]}</div></details><p class="small muted">読み上げができないページもあります。</p></div>`; }
Object.assign(ACTS,{
  yomu:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; const parts=yomuSplit((m.title?m.title+'\n':'')+memoLines(m)); if(!parts.length){ toast('読み上げる文字がありません'); return; }
    Object.assign(YM,{on:true,parts,i:0,title:m.title||'メモ'}); yomuSpeak(); },
  yomupause:()=>{ YM.paused?yomuSpeak():yomuPause(); },
  yomustop:()=>yomuStop(),
  yomunews:()=>{ sheet('🔊 記事を耳で聞く方法',yomuNewsBody()); }
});

/* ===== 12/25 ご要望：メモの種類を自分で作る（カスタム） =====
   S.set.mcats＝名前の一覧。カテゴリーの欄・記録帳・「記録帳へ移す」に、9つのカテゴリーの後ろに並ぶ */
function myCats(){ return S.set.mcats=S.set.mcats||[]; }
const catEm=c=>myCats().includes(c)?'🏷️':emojiOf(c);
const MCNEW='__new';
/* カテゴリーの欄の中身。cc＝選んでおくもの */
const catOpts=cc=>`${memoCats().map(c=>`<option ${c===cc?'selected':''}>${h(c)}</option>`).join('')}<option value="${MCNEW}">＋ 自分で作る（カスタム）</option>`;
/* 書きかけの文を消さないよう、欄のすぐ下に開く */
const catNewRow=()=>`<div class="mcnew" hidden><label class="small" for="mcnew-t">種類の名前（例：釣り、議事録）</label><input id="mcnew-t" maxlength="15" data-nomic><div class="btns"><button type="button" class="btn" data-act="mcadd">登録する</button><button type="button" class="btn plain" data-act="mccancel">やめる</button></div></div>`;
function mcCheck(t,old){ if(!t){ toast('種類の名前を入れてください'); return false; } if(t!==old&&(memoCats().includes(t)||t===MISC||t===MCNEW)){ toast('「'+t+'」は、もうあります。別の名前にしてください'); return false; } return true; }
document.addEventListener('change',ev=>{ const el=ev.target; if(!el.matches||!el.matches('select[data-mcat]')) return;
  if(el.value!==MCNEW){ el.dataset.prev=el.value; return; }
  el.value=el.dataset.prev??el.dataset.mcat; const w=$('.mcnew'); if(w){ w.hidden=false; $('#mcnew-t').focus(); } });
document.addEventListener('keydown',ev=>{ if(ev.target.id==='mcnew-t'&&ev.key==='Enter'&&!ev.isComposing){ ev.preventDefault(); ACTS.mcadd(); } });
Object.assign(ACTS,{
  mcadd:()=>{ const i=$('#mcnew-t'), t=i.value.trim(); if(!mcCheck(t)) return; myCats().push(t); save();
    const s=$('select[data-mcat]'); s.querySelector(`option[value="${MCNEW}"]`).insertAdjacentHTML('beforebegin',`<option>${h(t)}</option>`); s.value=t; s.dataset.prev=t; i.value=''; $('.mcnew').hidden=true; toast('種類「'+t+'」を登録しました'); },
  mccancel:()=>{ $('#mcnew-t').value=''; $('.mcnew').hidden=true; },
  mcnew:(el,d)=>{ $('.sheet-bg')?.remove(); recEdit({title:'自分の種類を作る',isNew:true,doneMsg:'種類を登録しました',val:{t:''},fields:[{k:'t',label:'種類の名前（例：釣り、議事録）',req:1}],save:v=>{ const t=v.t.slice(0,15); if(!mcCheck(t)) return false; myCats().push(t); const m=d.id&&S.memos.find(x=>x.id===d.id); if(m){ m.kept=true; m.cat=t; } }}); },
  mcren:(el,d)=>{ const o=d.c; recEdit({title:'種類の名前',val:{t:o},fields:[{k:'t',label:'種類の名前',req:1}],save:v=>{ const t=v.t.slice(0,15); if(!mcCheck(t,o)) return false; const L=myCats(); L[L.indexOf(o)]=t; S.memos.forEach(m=>{ if(m.cat===o) m.cat=t; }); const r='kiroku/'+encodeURIComponent(t); stack[stack.length-1]=r; if(!IN_FRAME) try{ history.replaceState(null,'','#'+r); }catch(e){} }}); },
  mcatdel:(el,d)=>{ const n=S.memos.filter(m=>m.cat===d.c).length; askDel(`種類「${h(d.c)}」を<br>削除しますか？${n?`<br><small>中のメモ${n}件は消えずに、メモ保管庫へ戻ります</small>`:''}`,()=>{ S.set.mcats=myCats().filter(x=>x!==d.c); S.memos.forEach(m=>{ if(m.cat===d.c){ m.cat=''; m.kept=false; } }); save(); toast('種類を削除しました'); back(); }); },
  /* コピーした文を貼る（議事録など）。読み取りを断られたら、長押しの方法を伝える */
  mepaste:async()=>{ const b=$('#me-body'); if(!b) return; let t=''; try{ t=await navigator.clipboard.readText(); }catch(e){ toast('下の白い所を長押しして「貼り付け」を押してください'); return; }
    if(!t.trim()){ toast('コピーした文がありません。先に文をコピーしてください'); return; }
    b.insertAdjacentHTML('beforeend',(b.textContent.trim()?'<br>':'')+h(t).replace(/\r?\n/g,'<br>')); toast('📋 貼り付けました'); }
});
