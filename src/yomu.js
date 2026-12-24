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
  b.innerHTML=`<div class="ymt"><b>🔊 ${h(YM.title)}</b><span>${YM.i+1}／${YM.parts.length}</span></div><div class="ymb"><button type="button" class="btn" data-act="yomupause">${YM.paused?'▶ 続ける':'⏸ 一時停止'}</button><button type="button" class="btn plain" data-act="yomustop">⏹ 止める</button><button type="button" class="btn plain" data-act="yomuset">⚙ 声・速さ</button></div>`; }
async function yomuLock(on){ try{ if(on){ if(!YM.lock&&'wakeLock' in navigator&&!document.hidden){ const l=await navigator.wakeLock.request('screen'); if(!YM.on||YM.paused||YM.lock){ l.release(); return; } YM.lock=l; l.addEventListener('release',()=>{ if(YM.lock===l) YM.lock=null; }); } } else if(YM.lock){ const l=YM.lock; YM.lock=null; await l.release(); } }catch(e){} }
/* 今の文から最後までをまとめて声に渡す（画面が裏に回っても、次の文へ進みやすいように） */
function yomuSpeak(){ const run=++YM.run, sy=window.speechSynthesis; try{ sy.cancel(); }catch(e){} YM.keep=[]; YM.paused=false; let began=false;
  const ja=yomuVoice();
  YM.parts.slice(YM.i).forEach((t,k)=>{ const n=YM.i+k, u=new SpeechSynthesisUtterance(t); u.lang='ja-JP'; if(ja) u.voice=ja; u.rate=+S.set.yomuRate||1; u.pitch=+S.set.yomuPitch||1;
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
/* 声の設定（12/25 本人「声も進めて」）。声そのものを選べるのは、日本語の声が2つ以上アプリに伝わる機種だけ（主にiPhone）。
   AndroidのChromeは声の一覧を渡さないので、スマホの設定での変え方を案内する */
const YOMU_PITCH=[['0.8','低め'],['1','ふつう'],['1.25','高め']];
const YOMU_SEX={Kyoko:'女性','O-Ren':'女性',Otoya:'男性',Hattori:'男性'};
function yomuVoices(){ const seen=new Set(); return (yomuOK()?speechSynthesis.getVoices()||[]:[]).filter(v=>/^ja/i.test(v.lang)&&!seen.has(v.name)&&seen.add(v.name)); }
function yomuVoice(){ const L=yomuVoices(); return L.find(v=>v.name===S.set.yomuVoice)||L.find(v=>v.default)||L[0]||null; }
function yomuSetHtml(){ const V=yomuVoices(), now=yomuVoice();
  const r=(k,L,val)=>`<div class="choose" role="radiogroup">${L.map(([v,n])=>`<label><input type="radio" name="${k}" value="${h(v)}" ${String(val)===v?'checked':''}>${h(n)}</label>`).join('')}</div>`;
  return `<div class="f"><span class="lb">読む速さ</span>${r('yomuRate',YOMU_RATES,S.set.yomuRate||'1')}</div>
  <div class="f"><span class="lb">声の高さ</span>${r('yomuPitch',YOMU_PITCH,S.set.yomuPitch||'1')}</div>
  ${V.length>1?`<div class="f"><span class="lb">声の種類</span>${r('yomuVoice',V.map(v=>{ const k=Object.keys(YOMU_SEX).find(x=>v.name.startsWith(x)); return [v.name,v.name+(k?'（'+YOMU_SEX[k]+'）':'')]; }),now&&now.name)}</div>`:''}
  <div class="btns"><button type="button" class="btn plain" data-act="yomutest">🔊 ためしに聞く</button></div>
  ${more(`<p>音量は、スマホの横の音量ボタンで変えられます。</p>${V.length>1?'':'<p>声そのもの（男性・女性など）を変えるときは、スマホの「設定」→「ユーザー補助」→「テキスト読み上げの設定」を開きます。選べる声は機種によって違い、1つだけのスマホもあります。</p>'}<p>選んだ速さと高さは、次からも同じになります。</p>`,'音量・声を変えるには')}`; }
document.addEventListener('change',ev=>{ const n=ev.target.name; if(!['yomuRate','yomuPitch','yomuVoice'].includes(n)) return; S.set[n]=ev.target.value; save(); if(YM.on&&!YM.paused) yomuSpeak(); });
/* 読み始め。初めてのときだけ、イヤホンの一言を先に出す */
function yomuStart(title,text){ const parts=yomuSplit((title?title+'\n':'')+text); if(!parts.length){ toast('読み上げる文字がありません'); return; }
  const run=()=>{ Object.assign(YM,{on:true,parts,i:0,title:title||'読み上げ'}); yomuSpeak(); };
  if(S.set.yomuEar) return run(); YM.next=run;
  sheet('🎧 読み上げを始める前に',`<p>スマホから声が出ます。電車の中など、まわりに人がいる所では、先に<b>イヤホンをつないで</b>ください。</p><p>音量は、スマホの横の音量ボタンで変えられます。</p><div class="btns"><button class="btn" data-act="yomuear">🔊 読み上げる</button><button class="btn plain" data-act="closesheet">やめる</button></div><p class="small muted">この案内は最初の1回だけです。</p>`); }
/* 声が重なる・自分の声をマイクが拾うのを防ぐ：声の入力を始めた・画面の中の動画を押したときは一時停止 */
const yomuHush=()=>{ if(YM.on&&!YM.paused) yomuPause(); };
{ const _listen=listen; listen=function(cb){ yomuHush(); return _listen(cb); }; }
window.addEventListener('blur',()=>setTimeout(()=>{ const a=document.activeElement; if(a&&a.tagName==='IFRAME') yomuHush(); },0));
window.addEventListener('resize',()=>{ if(YM.on) yomuBar(); });
/* 便利道具「🔊 読み上げ」：文を貼って聞く・メモから選ぶ・ニュースの記事 */
function vYomu(){ const L=S.memos.filter(m=>memoPlain(m).trim()).sort((a,b)=>(b.u||b.t).localeCompare(a.u||a.t)).slice(0,5);
  if(!yomuOK()) return sub('読み上げ',`<div class="empty">このスマホのブラウザには、読み上げの声がありません。</div><div class="btns">${yomuNewsBtn()}</div>`,{crumb:'設定・機能 › 便利道具'});
  return sub('読み上げ',`${more('<p>スマホに入っている声で、文を読み上げます（無料）。読み上げている間も、カレンダーやメモなど、BOOTINのほかの画面を使えます。</p><p>画面を消したり、ほかのアプリを開いたりすると、止まるスマホがあります。止まったら、BOOTINに戻って「▶ 続ける」を押してください。</p><p>ほかの人が書いた文は、自分で聞くためだけに使い、人に送ったり公開したりしないでください。</p>')}
  <div class="sec"><h3>文を貼って聞く</h3><textarea class="search" id="yomutxt" style="min-height:120px" placeholder="議事録など、聞きたい文をここに入れます" aria-label="聞きたい文">${h(UI.yomuTxt||'')}</textarea>
   <div class="btns"><button class="btn" data-act="yomutxt">🔊 読み上げる</button><button class="btn plain" data-act="yomupaste">📋 貼り付ける</button></div>
   <div class="minis"><button class="mini" data-act="yomukeep">📝 この文をメモに残す</button><button class="mini" data-act="yomuclear">空にする</button></div></div>
  <div class="sec"><h3>メモを聞く</h3>${L.length?`<div class="list">${L.map(m=>`<button class="row" data-act="yomu" data-id="${m.id}"><span class="em">🔊</span><span class="t"><b>${h(m.title||memoPlain(m).trim().slice(0,18))}</b><span>${jpDate(m.t.slice(0,10),false)}　${h(catName(m.cat))}</span></span></button>`).join('')}</div>`:'<p class="small muted">まだメモがありません。</p>'}<div class="btns"><button class="btn plain" data-go="memo">✏️ メモを開く</button></div></div>
  <div class="sec"><h3>ニュースの記事を聞く</h3>${yomuNewsBtn()}</div>
  <div class="sec"><h3>声・速さ</h3>${yomuSetHtml()}</div>`,{crumb:'設定・機能 › 便利道具'}); }
document.addEventListener('input',ev=>{ if(ev.target.id==='yomutxt') UI.yomuTxt=ev.target.value; });
async function yomuClip(){ let t=''; try{ t=await navigator.clipboard.readText(); }catch(e){ toast('文の欄を長押しして「貼り付け」を押してください'); return ''; }
  if(!t.trim()) toast('コピーした文がありません。先に文をコピーしてください'); return t.trim()?t:''; }
const yomuBtn=m=>yomuOK()&&memoPlain(m).trim()?`<button class="mini" data-act="yomu" data-id="${m.id}">🔊 読み上げ</button>`:'';

/* ニュースの記事を耳で聞く方法（スマホの種類に合う方を先に出す） */
const yomuNewsBtn=()=>`<button class="btn plain w" data-act="yomunews">🔊 記事を耳で聞く方法</button>`;
function yomuNewsBody(){ const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  const A=`<ol class="ymol"><li>聞きたい記事を開きます。「記事全文を読む」のボタンがあれば、押して全文を出します。</li><li>右上の<b>「︙」</b>を押します。</li><li><b>「このページを読み上げ」</b>を押すと、読み始めます。</li></ol><p>見当たらないときは、「︙」の中の<b>「Chromeで開く」</b>を押してから、もう一度「︙」を押してください。</p><p>画面を消しても続くので、電車の中でイヤホンで聞くのに向いています。速さは、下に出る帯を押して「1.0x」の所で変えられます。</p>`;
  const I=`<ol class="ymol"><li>聞きたい記事を開きます。「記事全文を読む」のボタンがあれば、押して全文を出します。</li><li>アドレス（サイトの名前）が出ている欄の、<b>左端のボタン</b>を押します。</li><li><b>「ページの読み上げを聞く」</b>を押すと、読み始めます。</li></ol><p>見当たらないときは、<b>コンパスの印</b>（Safariで開く）を押してから、もう一度ためしてください。iOS17より前のiPhoneにはありません。</p>`;
  const a=['Androidのスマホ（Chrome）',A], i=['iPhone（Safari）',I], [x,y]=ios?[i,a]:[a,i];
  return `<div class="ymnews"><p>スマホのブラウザに、記事を読み上げる機能が付いています（無料）。</p><h3>${x[0]}</h3>${x[1]}<details class="more"><summary>ℹ️ ${y[0]}の方はこちら</summary><div class="morebody">${y[1]}</div></details><p class="small muted">読み上げができないページもあります。</p></div>`; }
Object.assign(ACTS,{
  yomu:(el,d)=>{ const m=S.memos.find(x=>x.id===d.id); if(!m) return; yomuStart(m.title,memoLines(m)); },
  yomuear:()=>{ S.set.yomuEar=1; save(); $('.sheet-bg')?.remove(); const f=YM.next; YM.next=null; if(f) f(); },
  yomuset:()=>{ sheet('⚙ 声・速さ',yomuSetHtml()); },
  yomutest:()=>{ if(YM.on&&!YM.paused) return yomuSpeak(); yomuStart('','こんにちは。BOOTINの読み上げです。この声と速さで読みます。'); },
  yomutxt:()=>yomuStart('',$('#yomutxt').value),
  yomupaste:async()=>{ const t=await yomuClip(); if(!t) return; const x=$('#yomutxt'); if(!x) return; x.value=UI.yomuTxt=(x.value.trim()?x.value+'\n':'')+t; toast('📋 貼り付けました'); },
  yomuclear:()=>{ $('#yomutxt').value=UI.yomuTxt=''; },
  yomukeep:()=>{ const t=$('#yomutxt').value.trim(); if(!t){ toast('文を入れてください'); return; } const n=new Date(); S.memos.push({id:uid(),t:ymd(n)+'T'+pad(n.getHours())+':'+pad(n.getMinutes()),text:t,from:'読み上げ',title:'',cat:''}); save(); toast('メモ保管庫に入れました'); render(); },
  yomupause:()=>{ YM.paused?yomuSpeak():yomuPause(); },
  yomustop:()=>yomuStop(),
  yomunews:()=>{ yomuHush(); /* ブラウザの読み上げと声が重ならないように */ sheet('🔊 記事を耳で聞く方法',yomuNewsBody()); }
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
  mepaste:async()=>{ const b=$('#me-body'); if(!b) return; const t=await yomuClip(); if(!t) return;
    b.insertAdjacentHTML('beforeend',(b.textContent.trim()?'<br>':'')+h(t).replace(/\r?\n/g,'<br>')); toast('📋 貼り付けました'); }
});
