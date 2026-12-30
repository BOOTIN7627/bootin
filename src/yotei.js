/* ===== 12/19 予定の改善（本人OK 12/16「劣っているものはすべてやりましょう」）=====
   ・くり返しの「この日だけ休み・この日だけ変える」
   ・一言で入れる／LINEやメールの文を貼って入れる
   ・あと○日（ホームに出す）
   ・クロにゃん「AIにくわしく聞く」（使うAIを選ぶ）
   ・旅行の行程をカレンダーに入れる */

/* ---- 一言・貼り付けの読み取り ---- */
function yNorm(t){ return String(t||'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/[：]/g,':').replace(/[／]/g,'/').replace(/[～〜]/g,'〜').replace(/\r/g,''); }
function yParse(text){
  const t=yNorm(text); const now=parseD(today()); const out={date:'',time:'',etime:'',place:'',title:''}; const cut=[];
  const ds=d=>ymd(d); const WDS='日月火水木金土'; let m;
  if((m=t.match(/(\d{4})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})日?/))){ out.date=ds(new Date(+m[1],+m[2]-1,+m[3])); cut.push(m[0]); }
  else if((m=t.match(/(\d{1,2})月(\d{1,2})日/))||(m=t.match(/(?<![\d\/:])(\d{1,2})\/(\d{1,2})(?![\d\/])/))){ let d=new Date(now.getFullYear(),+m[1]-1,+m[2]); if(d<now) d=new Date(now.getFullYear()+1,+m[1]-1,+m[2]); out.date=ds(d); cut.push(m[0]); }
  else if((m=t.match(/明後日|あさって/))){ out.date=addDays(today(),2); cut.push(m[0]); }
  else if((m=t.match(/明日|あした|あす/))){ out.date=addDays(today(),1); cut.push(m[0]); }
  else if((m=t.match(/今日|きょう|本日/))){ out.date=today(); cut.push(m[0]); }
  else if((m=t.match(/(再来週|来週|今週)の?\s*([日月火水木金土])曜?日?/))){ const sun=addDays(today(),-now.getDay()); const add={今週:0,来週:7,再来週:14}[m[1]]; out.date=addDays(sun,add+WDS.indexOf(m[2])); cut.push(m[0]); }
  else if((m=t.match(/(?:次の|今度の)?([日月火水木金土])曜日?/))){ let n=(WDS.indexOf(m[1])-now.getDay()+7)%7; out.date=addDays(today(),n); cut.push(m[0]); }
  else if((m=t.match(/(?<![\d月\/])(\d{1,2})日(?!間)/))){ let d=new Date(now.getFullYear(),now.getMonth(),+m[1]); if(d<now) d=new Date(now.getFullYear(),now.getMonth()+1,+m[1]); out.date=ds(d); cut.push(m[0]); }
  /* 時刻 */
  const re=/(午前|午後|朝|夕方|夜)?\s*(\d{1,2})(?::(\d{2})|時(?:(\d{1,2})分|(半))?)/g; const tms=[];
  while((m=re.exec(t))){ let hh=+m[2]; const mm=m[3]?+m[3]:m[4]?+m[4]:m[5]?30:0; if(hh>24||mm>59) continue; if(/午後|夕方|夜/.test(m[1]||'')&&hh<12) hh+=12; tms.push({v:pad(hh%24)+':'+pad(mm),i:m.index,e:m.index+m[0].length,s:m[0]}); }
  if(tms.length){ out.time=tms[0].v; cut.push(tms[0].s);
    if(tms[1]&&/〜|~|-|ー|から/.test(t.slice(tms[0].e,tms[1].i+1))&&tms[1].i-tms[0].e<6){ out.etime=tms[1].v; cut.push(t.slice(tms[0].e,tms[1].e)); } }
  if((m=t.match(/(?:場所|会場|集合場所|集合)\s*[:は]?\s*([^\n]+)/))){ out.place=m[1].trim().slice(0,40); cut.push(m[0]); }
  else if((m=t.match(/[@＠]\s*(\S+)/))){ out.place=m[1]; cut.push(m[0]); }
  /* なにをする */
  if((m=t.match(/(?:件名|用件|タイトル|内容|行事)\s*[:は]\s*([^\n]+)/))) out.title=m[1].trim();
  else { const lines=t.split('\n').map(x=>x.trim()).filter(Boolean); const clean=l=>{ let x=l; for(const c of cut) x=x.split(c).join(' '); x=x.replace(/[（(][日月火水木金土祝][）)]/g,' ').replace(/[「」『』【】、。,.!！?？]/g,' ').replace(/\s+/g,' ').trim(); x=x.replace(/^(に|から|で|は|の|を)\s*/,'').replace(/\s*(に|から|で|は|を|です|があります|あります|します|しましょう|予定)$/,'').trim(); return x; };
    const hit=lines.find(l=>cut.some(c=>c&&l.includes(c.split('\n')[0])))||lines[0]||''; out.title=clean(hit)||(lines.map(clean).find(Boolean)||''); }
  out.title=out.title.slice(0,40); return out;
}
function yFill(r){
  const set=(sel,v)=>{ const el=$(sel); if(el&&v) el.value=v; };
  set('#ev-title',r.title); if(r.date){ set('#ev-date',r.date); $('#ev-date')?.dispatchEvent(new Event('change',{bubbles:true})); } set('#ev-place',r.place);
  const tsel=(nm,v)=>{ if(!v) return; const [hh,mm]=v.split(':'); const H=$(`[name=${nm}_h]`), M=$(`[name=${nm}_m]`); if(!H||!M) return; H.value=hh; if(![...M.options].some(o=>o.value===mm)){ const o=document.createElement('option'); o.value=mm; o.textContent=mm+'分'; M.appendChild(o); } M.value=mm; };
  if(r.time){ const rd=$('#ev-tmode input[value=set]'); if(rd){ rd.checked=true; $('#ev-times').hidden=false; } tsel('time',r.time); tsel('etime',r.etime); }
}

/* ---- くり返しの選び方：日にちを変えたら「毎月第○○曜」の名前も変える ---- */
document.addEventListener('change',ev=>{ const tg=ev.target; if(!tg) return;
  if(tg.id==='ev-rep'){ const w=$('#ev-untilw'); if(w) w.hidden=!tg.value; }
  if(tg.id==='ev-date'&&tg.value){ const sel=$('#ev-rep'); if(!sel) return; for(const o of sel.options){ if(o.value==='mn') o.textContent=repLabel({rep:'mn',date:tg.value})+'（第○曜日）'; if(o.value==='m') o.textContent='毎月'+(+tg.value.slice(8))+'日'; } }
});

/* ---- あと○日（ホーム） ---- */
function cdRows(){
  const t=today(); const L=S.events.filter(e=>e.cd&&!e.rep&&e.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  if(!L.length) return '';
  return `<div class="evs cdrows">${L.map(e=>{ const n=Math.round((parseD(e.date)-parseD(t))/864e5);
    return `<button class="ev cdrow" data-go="ev/${e.id}"><span class="tm">⏳</span><span class="bd"><b>${n?`${h(e.title)}まで あと${n}日`:`${h(e.title)}は 今日です`}</b><span>${jpDate(e.date)}</span></span></button>`; }).join('')}</div>`;
}

/* ---- AIにくわしく聞く ---- */
const AIS=[['gemini','ジェミニ','https://gemini.google.com/app',false],['claude','Claude','https://claude.ai/new?q=',true],['chatgpt','ChatGPT','https://chatgpt.com/?q=',true]];
function aiAskBox(q){
  const cur=S.set.aiPick||'gemini';
  return `<div class="sec aiask"><h3>🤖 AIにくわしく聞く</h3>
    <p class="small" style="margin:0 0 6px">会話で答えてほしいときは、使うAIを押してください。${q?'いまの質問':'質問'}がコピーされ、そのAIが開きます。</p>
    <div class="chips" style="flex-wrap:wrap;overflow:visible">${AIS.map(([k,n])=>`<button class="chip" aria-pressed="${cur===k}" data-act="aiask" data-k="${k}">${n}</button>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">どれも無料で使えます（はじめに登録が要ることがあります）。BOOTINの外のサービスなので、名前や住所など大事なことは書かないでください。</p></div>`;
}

Object.assign(ACTS,{
  evskip:(el,d)=>{ const e=S.events.find(x=>x.id===d.id); if(!e) return; e.skip=e.skip||[]; if(!e.skip.includes(d.d)) e.skip.push(d.d); save(); toast('✅ '+jpDate(d.d,false)+'だけ休みにしました'); stack=['home']; go('day/'+d.d,true); },
  evunskip:(el,d)=>{ const e=S.events.find(x=>x.id===d.id); if(!e) return; e.skip=(e.skip||[]).filter(x=>x!==d.d); save(); toast('✅ '+jpDate(d.d,false)+'を元に戻しました'); render(); },
  evonly:(el,d)=>{ const e=S.events.find(x=>x.id===d.id); if(!e) return; e.skip=e.skip||[]; if(!e.skip.includes(d.d)) e.skip.push(d.d);
    const c={...JSON.parse(JSON.stringify(e)),id:uid(),date:d.d,rep:'',until:'',end:'',skip:[]}; S.events.push(c); save();
    toast('この日だけの予定を作りました。直して「登録する」を押してください'); go('ev/'+c.id); },
  evquick:()=>{ const v=($('#evq')||{}).value||''; if(!v.trim()){ toast('上の枠に「明日10時 歯医者」のように書いてください'); return; }
    const r=yParse(v); yFill(r); UI.evQuick=true;
    toast(r.date||r.time?`読み取りました：${r.date?jpDate(r.date,false):''} ${r.time||''}。確かめて「登録する」を押してください`:'日にちが読み取れませんでした。下で選んでください');
    $('#ev-title')?.scrollIntoView({block:'center'}); },
  aiask:(el,d)=>{ const a=AIS.find(x=>x[0]===d.k); if(!a) return; S.set.aiPick=a[0]; save();
    const q=(($('#kq')||{}).value||'').trim(); const tx=q?q+'\n\n（やさしい日本語で、要点を短く答えてください）':'';
    if(tx&&navigator.clipboard) navigator.clipboard.writeText(tx).catch(()=>{});
    window.open(a[3]&&tx?a[2]+encodeURIComponent(tx):a[2].replace(/\?q=$/,''),'_blank','noopener');
    toast(tx?(a[3]?a[1]+'を開きました。質問が入っていなければ、入力欄を長押しして「貼り付け」てください':'質問をコピーしました。'+a[1]+'の入力欄を長押しして「貼り付け」→送ってください'):a[1]+'を開きました'); },
  trip2cal:(el,d)=>{ const tr=(S.trips||[]).find(x=>x.id===d.id); if(!tr) return;
    if(!tr.from){ toast('先に「✏️ 直す」で「行く日」を入れてください'); return; }
    const lines=[]; try{ for(const dy of tripPlan(tr)){ lines.push(dy.d+'日目'+(dy.date?'（'+(+dy.date.slice(5,7))+'/'+(+dy.date.slice(8))+'）':'')); for(const r of dy.rows) if(r.kind==='stop'&&!r.s.inn) lines.push('　'+m2t(r.arr)+' '+r.s.name); } }catch(e){ (tr.stops||[]).forEach(s=>lines.push((s.day||1)+'日目 '+(s.time||'')+' '+s.name)); }
    let e=S.events.find(x=>x.tripId===tr.id); const isNew=!e; if(!e){ e={id:uid(),tripId:tr.id}; S.events.push(e); }
    Object.assign(e,{title:'🧳 '+tr.name,date:tr.from,end:tr.to&&tr.to>tr.from?tr.to:'',time:'',etime:'',tmode:'',cat:'hobby',rep:'',until:'',placeId:'',place:'',people:e.people||[],memo:lines.join('\n'),top:false,alarm:'',cd:true});
    save(); toast(isNew?'✅ カレンダーに入れました（ホームに「あと○日」も出ます）':'✅ カレンダーの旅行の予定を新しい行程に直しました'); go('day/'+tr.from); },
});

/* ---- ぶーちんカード（12/16 本人：24日に合わせて送れるように。今ある絵に一言を重ねた1枚の画像） ---- */
const BC_CH=[['boo','ぶーちん'],['en','エンちん'],['kuro','クロにゃん'],['teru','てるチン'],['eri','チビえり'],['ton','トンじい']];
const BC_MSG=['メリークリスマス','あけましておめでとう','お誕生日おめでとう','ありがとう','おつかれさま','また会おうね'];
const BC_BG=[['#FFF3C4','#E0A800'],['#FDE2E4','#D6457A'],['#DFF1E6','#2E8B57'],['#E3EEFB','#2D6CDF'],['#F3EDE2','#7A7363']];
UI.bc=UI.bc||{ch:'boo',msg:BC_MSG[0],sub:'',bg:0};
function vBCard(){ const c=UI.bc;
  return sub('ぶーちんカード',`${sayBoo('絵と一言を選ぶと、カードの画像ができるよ。LINEで送ってね。')}
  <div class="sec bcard"><canvas id="bc-cv" width="1080" height="1080" style="width:100%;max-width:420px;display:block;margin:0 auto;border-radius:12px"></canvas>
  <div class="btns"><button class="btn big w" data-act="bcsend">📤 LINEなどで送る</button></div>
  <p class="small muted" style="margin:0">送る先が出ないときは「💾 画像を保存する」で保存して、LINEで写真として送ってください。</p>
  <div class="btns"><button class="btn plain w" data-act="bcsave">💾 画像を保存する</button></div></div>
  <div class="sec"><div class="f"><span class="lb">絵</span><div class="chips" style="flex-wrap:wrap;overflow:visible">${BC_CH.map(([k,n])=>`<button class="chip" aria-pressed="${c.ch===k}" data-act="bcset" data-k="ch" data-v="${k}">${n}</button>`).join('')}</div></div>
  <div class="f"><span class="lb">一言</span><div class="chips" style="flex-wrap:wrap;overflow:visible">${BC_MSG.map(m=>`<button class="chip" aria-pressed="${c.msg===m}" data-act="bcset" data-k="msg" data-v="${m}">${m}</button>`).join('')}</div>
    <input id="bc-msg" value="${h(c.msg)}" maxlength="16" placeholder="自分で書いてもOK（16文字まで）" style="margin-top:6px"></div>
  <div class="f"><label for="bc-sub">小さく添える言葉（なくてもよい）</label><input id="bc-sub" value="${h(c.sub)}" maxlength="24" placeholder="例：いつもありがとう　〇〇より"></div>
  <div class="f"><span class="lb">色</span><div class="chips">${BC_BG.map((b,i)=>`<button class="chip" aria-pressed="${c.bg===i}" data-act="bcset" data-k="bg" data-v="${i}" aria-label="色${i+1}"><span class="dot" style="background:${b[1]}"></span></button>`).join('')}</div></div></div>`,{crumb:'おたのしみ › ぶーちん劇場'}); }
function bcDraw(){ const cv=$('#bc-cv'); if(!cv) return; const x=cv.getContext('2d'), c=UI.bc, [bg,fg]=BC_BG[c.bg]||BC_BG[0];
  x.fillStyle=bg; x.fillRect(0,0,1080,1080); x.strokeStyle=fg; x.lineWidth=18; x.beginPath(); x.roundRect?x.roundRect(36,36,1008,1008,48):x.rect(36,36,1008,1008); x.stroke();
  for(let i=0;i<14;i++){ x.fillStyle=fg+'33'; x.beginPath(); x.arc(90+((i*173)%900),90+((i*311)%900),10+(i%4)*6,0,7); x.fill(); }
  const fit=(t,max,sz)=>{ let s=sz; do{ x.font=`900 ${s}px "Zen Maru Gothic","BIZ UDPGothic",sans-serif`; s-=4; }while(x.measureText(t).width>max&&s>30); };
  x.textAlign='center'; x.fillStyle=fg; fit(c.msg,920,130); x.fillText(c.msg,540,210);
  if(c.sub){ x.fillStyle='#4a4237'; fit(c.sub,900,58); x.fillText(c.sub,540,990); }
  x.font='700 30px sans-serif'; x.fillStyle=fg+'AA'; x.textAlign='right'; x.fillText('BOOTIN',1000,90);
  const im=new Image(); im.onload=()=>{ if(UI.bc!==c||!$('#bc-cv')) return; const H=c.sub?640:700, W=im.width*H/im.height; x.drawImage(im,540-W/2,c.sub?270:290,W,H); }; im.src=charaImg(c.ch); }
function bcBlob(){ return new Promise(r=>{ const cv=$('#bc-cv'); if(!cv) return r(null); cv.toBlob(r,'image/png'); }); }
document.addEventListener('input',ev=>{ const tg=ev.target; if(!tg) return; if(tg.id==='bc-msg'){ UI.bc={...UI.bc,msg:tg.value}; bcDraw(); } if(tg.id==='bc-sub'){ UI.bc={...UI.bc,sub:tg.value}; bcDraw(); } });
new MutationObserver(()=>{ const cv=$('#bc-cv'); if(cv&&!cv.dataset.done){ cv.dataset.done=1; bcDraw(); } }).observe(document.documentElement,{childList:true,subtree:true});
Object.assign(ACTS,{
  bcset:(el,d)=>{ const v=d.k==='bg'?+d.v:d.v; UI.bc={...UI.bc,[d.k]:v}; render(); },
  bcsend:async()=>{ const b=await bcBlob(); if(!b) return; const f=new File([b],'bootin-card.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); }catch(e){} }
    else ACTS.bcsave(); },
  bcsave:async()=>{ const b=await bcBlob(); if(!b) return; const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='bootin-card.png'; document.body.appendChild(a); a.click(); a.remove(); toast('✅ 画像を保存しました。LINEで写真として送れます'); },
});

/* ---- 何日分もまとめて入れる（12/28 本人：ビジネス版の感想「複数日まとめて登録したい」） ---- */
function evMultiBox(e,isNew){
  const base=e.date||today(); const [y,m]=base.split('-').map(Number);
  const month=(yy,mm)=>{ const f=new Date(yy,mm-1,1), n=new Date(yy,mm,0).getDate(); let c=''; for(let i=0;i<f.getDay();i++) c+='<span></span>';
    for(let d=1;d<=n;d++){ const s=`${yy}-${pad(mm)}-${pad(d)}`; c+=`<label><input type="checkbox" name="multi" value="${s}" ${s===base?'disabled':''}><span>${d}</span></label>`; }
    return `<div class="mpkm">${yy}年${mm}月</div><div class="mpk">${'日月火水木金土'.split('').map(x=>`<b class="small">${x}</b>`).join('')}${c}</div>`; };
  const nx=new Date(y,m,1);
  return `<details class="sec evmulti" ${e.end?'open':''}><summary><b>📆 何日分もまとめて入れる</b> <small id="ev-mcount">${e.end?'（'+jpDate(e.end,false)+'まで）':''}</small></summary>
    <div class="f" style="margin-top:8px"><label for="ev-end">続けて何日も（出張・旅行など）：終わる日</label><input id="ev-end" type="date" name="end" value="${h(e.end||'')}" min="${h(base)}">
    <span class="small muted">1つの予定として、始まりの日からこの日まで毎日に出ます。くり返しの予定では使えません。</span></div>
    ${isNew?`<p class="small" style="margin:10px 0 0"><b>または、ほかの日を押して選ぶ</b>（同じ予定が、選んだ日それぞれに入ります。押した日は色が変わります）</p>${month(y,m)}${month(nx.getFullYear(),nx.getMonth()+1)}`:''}</details>`;
}
document.addEventListener('change',ev=>{ const tg=ev.target; if(!tg) return;
  if(tg.name==='multi'||tg.id==='ev-end'){ const n=document.querySelectorAll('input[name=multi]:checked').length, en=($('#ev-end')||{}).value; const c=$('#ev-mcount'); if(c) c.textContent=[en?'（'+jpDate(en,false)+'まで）':'',n?`（ほか${n}日を選択中）`:''].join(''); }
  if(tg.id==='ev-date'&&tg.value){ const en=$('#ev-end'); if(en) en.min=tg.value; document.querySelectorAll('input[name=multi]').forEach(x=>{ x.disabled=x.value===tg.value; if(x.disabled) x.checked=false; }); }
});

/* ---- 前に使った機能（12/28 本人：天気・気温の右端に置く。押すと最近使った6つ） ---- */
const REC_R={cal:'cal/'+today().slice(0,7),people:'people',places:'places',shops:'shops',memo:'memo',tools:'tools',search:'search/',settings:'settings',data:'data',weather:'weather',otayori:'otayori',meds:'meds'};
const REC_SKIP=new Set(['home','search','node','ev','evnew','day','reg','tsfirst','menu','otayori','settings','topset','person','pedit','place','pl','tripprint','trippaste','kuro','news']);
let REC_MAP=null;
function recKey(r){ r=String(r||''); const a=r.split('/'); return a[0]==='tools'&&a[1]?'tools/'+a[1]:a[0]; }
function recMap(){ if(REC_MAP) return REC_MAP; REC_MAP={}; for(const id in IMPL){ if(typeof isOff==='function'&&isOff(id)) continue; const k=recKey(REC_R[IMPL[id]]||IMPL[id]); const biz=id.startsWith('ビジネス/'), cb=REC_MAP[k]&&REC_MAP[k].startsWith('ビジネス/'); if(!REC_MAP[k]||(cb&&!biz)||(cb===biz&&id.split('/').length<REC_MAP[k].split('/').length)) REC_MAP[k]=id; } return REC_MAP; }
function recTrack(r){ try{ const k=recKey(r); if(!k||REC_SKIP.has(k)) return; const c=String(cur()); const id=(c==='home'&&S.set.mode==='biz'||c.startsWith('node/ビジネス'))&&Object.keys(IMPL).find(x=>x.startsWith('ビジネス/')&&recKey(REC_R[IMPL[x]]||IMPL[x])===k)||recMap()[k]; if(!id) return; const L=(S.set.recent||[]).filter(x=>x!==id); L.unshift(id); S.set.recent=L.slice(0,6); }catch(e){} }
const _goRec=go; go=function(r,rep){ recTrack(r); return _goRec(r,rep); };
function recBtn(){ if(S.set.mode==='elder') return ''; return `<button class="recb" data-act="recent" aria-label="前に使った機能"><span>🕘</span><small>前に<br>使った</small></button>`; }
Object.assign(ACTS,{
  recent:()=>{ const L=(S.set.recent||[]).filter(id=>NODES[id]);
    sheet('🕘 前に使った機能',L.length?`<p class="small" style="margin:0 0 8px">新しく使った順です（6つまで）。押すと開きます。</p><div class="list">${L.map(id=>`<button class="row" data-act="recgo" data-id="${h(id)}"><span class="em">${emojiOf(id)}</span><span class="t"><b>${h(NODES[id].name)}</b><span>${h(String(id).split('/').slice(0,-1).join(' › '))}</span></span><span class="go">›</span></button>`).join('')}</div>`
      :'<p>まだありません。機能を使うと、ここに新しい順で6つまで出ます。</p>'); },
  recgo:(el,d)=>{ $('.sheet-bg')?.remove(); openNode(d.id); },
});

/* ---- Googleカレンダーとファイルで受け渡し（12/28 本人：C＝審査なしの形を先に。Googleとは直接つながない） ---- */
function icsUnfold(t){ return String(t).replace(/\r\n/g,'\n').replace(/\n[ \t]/g,''); }
function icsVal(v){ return String(v||'').replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1').trim(); }
function icsDate(line){ /* [params, value] → {date:'YYYY-MM-DD', time:'HH:MM'|''} を日本時間で */
  const [p,v]=line; if(!v) return null; const m=v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if(!m) return null;
  if(!m[4]) return {date:`${m[1]}-${m[2]}-${m[3]}`,time:''};
  let d; if(m[7]) d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])); else d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);
  return {date:ymd(d),time:pad(d.getHours())+':'+pad(d.getMinutes())}; }
function icsParse(text){
  const out=[]; let cur=null;
  for(const raw of icsUnfold(text).split('\n')){ const i=raw.indexOf(':'); if(i<0) continue; const k=raw.slice(0,i), v=raw.slice(i+1), name=k.split(';')[0].toUpperCase();
    if(name==='BEGIN'&&v.trim()==='VEVENT'){ cur={ex:[]}; continue; } if(!cur) continue;
    if(name==='END'&&v.trim()==='VEVENT'){ out.push(cur); cur=null; continue; }
    if(name==='DTSTART') cur.st=icsDate([k,v.trim()]); else if(name==='DTEND') cur.en=icsDate([k,v.trim()]);
    else if(name==='SUMMARY') cur.title=icsVal(v); else if(name==='LOCATION') cur.place=icsVal(v); else if(name==='DESCRIPTION') cur.memo=icsVal(v);
    else if(name==='UID') cur.uid=v.trim(); else if(name==='RRULE') cur.rr=v.trim(); else if(name==='EXDATE') v.split(',').forEach(x=>{ const d=icsDate([k,x.trim()]); if(d) cur.ex.push(d.date); });
    else if(name==='RECURRENCE-ID') cur.rid=1; else if(name==='STATUS') cur.status=v.trim(); }
  return out; }
function icsToEv(x){
  if(!x.st||!x.title||x.status==='CANCELLED') return null;
  const e={title:x.title.slice(0,80),date:x.st.date,time:x.st.time,etime:'',tmode:'',cat:'other',rep:'',until:'',end:'',placeId:'',place:(x.place||'').slice(0,80),people:[],memo:(x.memo||'').slice(0,500),top:false,alarm:'',gid:x.uid||'',src:'google',skip:x.ex.slice()};
  if(x.en){ if(x.st.time&&x.en.date===x.st.date) e.etime=x.en.time; if(!x.st.time){ const last=addDays(x.en.date,-1); if(last>x.st.date) e.end=last; } else if(x.en.date>x.st.date) e.end=x.en.date; }
  if(x.rr){ const r=Object.fromEntries(x.rr.split(';').map(s=>s.split('='))); const iv=+(r.INTERVAL||1);
    if(r.FREQ==='DAILY'&&iv===1) e.rep='d';
    else if(r.FREQ==='WEEKLY'&&r.BYDAY==='MO,TU,WE,TH,FR') e.rep='wd';
    else if(r.FREQ==='WEEKLY'&&iv<=2&&(!r.BYDAY||!r.BYDAY.includes(','))) e.rep=iv===2?'2w':'w';
    else if(r.FREQ==='MONTHLY'&&iv===1) e.rep=/^\d[A-Z]{2}$/.test(r.BYDAY||'')?'mn':'m';
    else if(r.FREQ==='YEARLY'&&iv===1) e.rep='y';
    else e.memo=(e.memo?e.memo+'\n':'')+'（Googleでは複雑なくり返しの予定です。BOOTINでは最初の日だけ入れました）';
    if(e.rep&&r.UNTIL){ const u=icsDate(['',r.UNTIL]); if(u) e.until=u.date; } if(e.rep&&r.COUNT) e.memo=(e.memo?e.memo+'\n':'')+'（回数の決まったくり返し：'+r.COUNT+'回）'; e.end=''; }
  return e; }
async function unzipIcs(buf){ /* Googleの「エクスポート」はzip。中の .ics を取り出す */
  const u=new Uint8Array(buf), dv=new DataView(buf), texts=[]; let i=0;
  while(i+30<u.length&&dv.getUint32(i,true)===0x04034b50){ const meth=dv.getUint16(i+8,true), csz=dv.getUint32(i+18,true), nl=dv.getUint16(i+26,true), xl=dv.getUint16(i+28,true);
    const name=new TextDecoder().decode(u.subarray(i+30,i+30+nl)); const st=i+30+nl+xl; const data=u.subarray(st,st+csz);
    if(/\.ics$/i.test(name)){ let b=data; if(meth===8){ const ds=new DecompressionStream('deflate-raw'); b=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer()); } texts.push(new TextDecoder().decode(b)); }
    i=st+csz; }
  return texts; }
async function gImport(file){
  try{ const buf=await file.arrayBuffer(); const head=new Uint8Array(buf.slice(0,2)); const texts=head[0]===0x50&&head[1]===0x4b?await unzipIcs(buf):[new TextDecoder().decode(buf)];
    const from=addDays(today(),-365); let add=0,upd=0,old=0;
    for(const t of texts) for(const x of icsParse(t)){ if(x.rid) continue; const e=icsToEv(x); if(!e) continue; if(!e.rep&&(e.end||e.date)<from){ old++; continue; }
      const ex=e.gid&&S.events.find(y=>y.gid===e.gid); if(ex){ Object.assign(ex,{...e,id:ex.id,cat:ex.cat,people:ex.people,top:ex.top,alarm:ex.alarm,cd:ex.cd}); upd++; } else { S.events.push({id:uid(),...e}); add++; } }
    if(!add&&!upd){ toast('取り込める予定が見つかりませんでした。Googleカレンダーから書き出したファイルか確かめてください'); return; }
    save(); $('.sheet-bg')?.remove(); toast(add?`✅ Googleカレンダーから${add}件を取り込みました${upd?`（${upd}件は新しい内容に直しました）`:''}`:`✅ ${upd}件を新しい内容に直しました（もう入っていた予定です）`); render();
  }catch(e){ toast('読み込めませんでした。Googleカレンダーから書き出したファイルか確かめてください'); } }
function icsEsc(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1'); }
function icsBuild(list){
  const D=s=>s.replace(/-/g,''), T=t=>t.replace(':','')+'00'; const BD=['SU','MO','TU','WE','TH','FR','SA'];
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BOOTIN//JA','CALSCALE:GREGORIAN','X-WR-TIMEZONE:Asia/Tokyo'];
  const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  for(const e of list){ L.push('BEGIN:VEVENT','UID:'+(e.gid||e.id+'@bootin'),'DTSTAMP:'+stamp,'SUMMARY:'+icsEsc(e.title));
    if(e.time){ L.push('DTSTART;TZID=Asia/Tokyo:'+D(e.date)+'T'+T(e.time)); const en=e.etime||(()=>{ const [a,b]=e.time.split(':').map(Number); const m=Math.min(23*60+59,a*60+b+60); return pad(Math.floor(m/60))+':'+pad(m%60); })(); L.push('DTEND;TZID=Asia/Tokyo:'+D(e.end||e.date)+'T'+T(en)); }
    else { L.push('DTSTART;VALUE=DATE:'+D(e.date),'DTEND;VALUE=DATE:'+D(addDays(e.end||e.date,1))); }
    const d0=parseD(e.date); const rr={d:'FREQ=DAILY',wd:'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',w:'FREQ=WEEKLY','2w':'FREQ=WEEKLY;INTERVAL=2',mn:'FREQ=MONTHLY;BYDAY='+Math.ceil(d0.getDate()/7)+BD[d0.getDay()],m:'FREQ=MONTHLY',y:'FREQ=YEARLY'}[e.rep||''];
    if(rr) L.push('RRULE:'+rr+(e.until?';UNTIL='+D(e.until)+'T235959Z':'')); if(rr&&(e.skip||[]).length) L.push(e.time?'EXDATE;TZID=Asia/Tokyo:'+e.skip.map(x=>D(x)+'T'+T(e.time)).join(','):'EXDATE;VALUE=DATE:'+e.skip.map(D).join(','));
    if(e.place) L.push('LOCATION:'+icsEsc(e.place)); if(e.memo) L.push('DESCRIPTION:'+icsEsc(e.memo+'\n（BOOTINから）'));
    L.push('END:VEVENT'); }
  L.push('END:VCALENDAR'); return L.join('\r\n'); }
function vGsync(){
  const n=S.events.filter(e=>e.src!=='google'&&(e.rep||(e.end||e.date)>=today())).length;
  return sub('Googleカレンダーと受け渡し',`${sayBoo('Googleカレンダーとは、ファイルで予定を受け渡すよ。Googleとは直接つながないから、登録や審査は要らないよ。')}${typeof gBox==='function'?gBox():''}
  ${typeof gReady==='function'&&gReady()?'':`<p class="small muted" style="margin:0 0 10px">Googleカレンダーと直接つなぐ形（押すだけで両方がそろう形）は、基本はお受けしていません。どうしても必要な方は、管理者へご連絡ください。別に許可が必要です。<button class="mini" data-go="iken">✉️ 管理者に連絡する</button></p>`}
  <div class="sec"><h3>📥 Googleカレンダーの予定を、BOOTINに入れる</h3>
    <ol class="small" style="margin:0 0 8px;padding-left:1.3em;line-height:1.8"><li><b>パソコン</b>でGoogleカレンダーを開き、右上の⚙（歯車）→「設定」を押す</li><li>左の「インポート / エクスポート」→「エクスポート」を押す（ファイルができます）</li><li>そのファイルをスマホに送る（Googleドライブに入れるか、LINEで自分に送る）</li><li>下の「ファイルを選ぶ」で、そのファイルを選ぶ</li></ol>
    <label class="btn big w" style="text-align:center">📂 ファイルを選ぶ<input type="file" id="gsync-in" accept=".ics,.zip,text/calendar,application/zip" hidden></label>
    <p class="small muted" style="margin:6px 0 0">同じファイルをもう一度入れても、同じ予定が2つにはなりません（新しい内容に直ります）。1年より前の予定は入れません。</p></div>
  <div class="sec"><h3>📤 BOOTINの予定を、Googleカレンダーにまとめて入れる</h3>
    <p class="small" style="margin:0 0 6px">これから先の予定とくり返しの予定、<b>${n}件</b>を1つのファイルにします。</p>
    <div class="btns" style="margin:0"><button class="btn w" data-act="gexport">📤 ファイルを作って送る</button></div>
    <ol class="small" style="margin:6px 0 0;padding-left:1.3em;line-height:1.8"><li>できたファイルを、パソコンに送る（Googleドライブかメール）</li><li>パソコンのGoogleカレンダーで ⚙→「設定」→「インポート / エクスポート」→「インポート」でファイルを選ぶ</li></ol>
    <p class="small muted" style="margin:6px 0 0">1件だけなら、予定の画面の「📅 Googleカレンダーにも入れる」がスマホだけでできて簡単です。</p></div>`,{crumb:'生活管理 › カレンダー'}); }
document.addEventListener('change',ev=>{ if(ev.target&&ev.target.id==='gsync-in'&&ev.target.files[0]) gImport(ev.target.files[0]); });
Object.assign(ACTS,{
  gexport:async()=>{ const L=S.events.filter(e=>e.src!=='google'&&(e.rep||(e.end||e.date)>=today())); if(!L.length){ toast('送る予定がありません'); return; }
    const f=new File([icsBuild(L)],'bootin-yotei.ics',{type:'text/calendar'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:'BOOTINの予定'}); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
    const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download='bootin-yotei.ics'; document.body.appendChild(a); a.click(); a.remove(); toast('✅ ファイルを保存しました（bootin-yotei.ics）'); },
});

/* ---- 予定を写す（くらべた結果の4番：TimeTree などにある「予定のコピー」） ---- */
Object.assign(ACTS,{ evcopy:(el,d)=>{ UI.evCopy=d.id; go('evnew/'+today()); toast('写しました。日にちを選んで「登録する」を押してください'); } });

/* ---- 1日の時間の流れ（くらべた結果の7番：Googleカレンダーの「日」表示のように、時刻の目盛りに予定を並べる） ---- */
function dayTLToggle(items){ if(!items.some(it=>it.time)) return '';
  return `<div class="calview" style="margin:6px 0"><span class="seg">${[['','☰ 一覧で見る'],['1','🕘 時間の流れで見る']].map(([k,n])=>`<button aria-pressed="${(UI.dayTL?'1':'')===k}" data-act="daytl" data-c="${k}">${n}</button>`).join('')}</span></div>`; }
function dayTimeline(items,s){
  const m=t=>{ const [a,b]=t.split(':').map(Number); return a*60+b; };
  const T=items.filter(it=>it.time).map(it=>{ const st=m(it.time); let en=it.k==='ev'&&it.e.etime?m(it.e.etime):st+60; if(en<=st) en=st+30; return {it,st,en}; });
  const A=items.filter(it=>!it.time);
  let h0=Math.min(+S.set.hFrom||6,...T.map(x=>Math.floor(x.st/60))), h1=Math.max(+S.set.hTo||22,...T.map(x=>Math.ceil(x.en/60))); h1=Math.min(24,h1);
  /* 重なる予定は横に並べる */
  T.sort((a,b)=>a.st-b.st); let grp=[], gEnd=-1; const close=()=>{ const n=Math.max(1,...grp.map(x=>x.c+1)); grp.forEach(x=>x.nc=n); grp=[]; };
  for(const x of T){ if(x.st>=gEnd&&grp.length){ close(); } const used=grp.filter(y=>y.en>x.st).map(y=>y.c); let c=0; while(used.includes(c)) c++; x.c=c; grp.push(x); gEnd=Math.max(gEnd,x.en); } close();
  const H=48, now=new Date(), nowM=s===today()?now.getHours()*60+now.getMinutes():-1;
  return `${A.length?`<div class="evs dayevs">${A.map(it=>evRow(it,s,true)).join('')}</div>`:''}
  <div class="dtl" style="height:${(h1-h0)*H}px">${Array.from({length:h1-h0},(_,i)=>`<div class="dtlh" style="top:${i*H}px"><span>${h0+i}時</span></div>`).join('')}
    ${nowM>=h0*60&&nowM<=h1*60?`<div class="dtlnow" style="top:${(nowM-h0*60)/60*H}px"></div>`:''}
    ${T.map(x=>{ const e=x.it.e; const top=(x.st-h0*60)/60*H, ht=Math.max(22,(x.en-x.st)/60*H-2), w=100/x.nc;
      const go=x.it.k==='ev'?`ev/${e.id}${e.rep?'~'+s:''}`:'day/'+s;
      return `<button class="dtle ${ht<40?'one':''}" data-go="${go}" style="top:${top}px;height:${ht}px;left:calc(46px + (100% - 50px)*${x.c*w/100});width:calc((100% - 50px)*${w/100} - 3px);border-left-color:${x.it.color}"><b>${h(x.it.k==='ev'?e.title:x.it.k==='bd'?x.it.p.name+'さんの誕生日':x.it.a.name)}</b><small>${x.it.time}${x.it.k==='ev'&&e.etime?'〜'+e.etime:''}${x.it.k==='ev'&&e.place?' 📍'+h(e.place):''}</small></button>`; }).join('')}</div>`; }
Object.assign(ACTS,{ daytl:(el,d)=>{ UI.dayTL=!!d.c; render(); } });

/* ---- 8 予定1件を家族に送る（LINE・メールなど）。受け取った人がBOOTINを使っていれば、リンクを押すと「入れますか？」が出て1回で入る。
   使っていない人にも読める文と、Googleカレンダーに入れるリンクを付ける。サーバーは使わない（中身はリンクの中だけ） ---- */
const EV_BASE='https://bootin7627.github.io/bootin/';
function b64u(s){ return btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function unb64u(s){ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; return new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))); }
function evPack(e,date){ const o={t:e.title,d:date||e.date}; if(e.time){ o.s=e.time; if(e.etime) o.e=e.etime; } if(e.tmode==='unknown') o.k=1;
  if(e.end&&!date) o.n=e.end; if(e.rep&&!date){ o.r=e.rep; if(e.until) o.u=e.until; }
  const pl=e.placeId&&S.places.find(p=>p.id===e.placeId); const place=e.place||(pl?pl.name:''); if(place) o.p=place.slice(0,80); if(pl&&pl.addr) o.a=pl.addr.slice(0,100);
  if(e.memo) o.m=e.memo.slice(0,300); return o; }
function evWhen(o){ return `${jpDate(o.d)}${o.n?'〜'+jpDate(o.n):''}${o.s?' '+o.s+(o.e?'〜'+o.e:''):o.k?' 時刻未定':' 終日'}`; }
function evSendText(e,date){ const o=evPack(e,date), url=EV_BASE+'?ev='+b64u(JSON.stringify(o));
  const ge={...e,date:o.d,end:o.n||'',rep:o.r||'',until:o.u||'',place:o.p||''}; const g=gcalUrl(ge);
  return { url, text:[`📅 ${o.t}`,`🗓 ${evWhen(o)}${o.r?'（'+repLabel({...e,date:o.d})+'）':''}`,o.p?`📍 ${o.p}${o.a?'（'+o.a+'）':''}`:'',o.m?`📝 ${o.m}`:'','',
    'BOOTINを使っている方は、下を押すと自分のカレンダーに入れられます。',url,g?'\nGoogleカレンダーに入れる方はこちら：\n'+g:''].filter((x,i)=>x!==''||i===4).join('\n') }; }
Object.assign(ACTS,{
  evsend:(el,d)=>{ const e=S.events.find(x=>x.id===d.id); if(!e) return; UI.evSend={id:e.id,date:d.date||''};
    sheet('💬 この予定を家族に送る',`<p class="small" style="margin:0 0 8px">${h(e.title)}／${h(evWhen(evPack(e,d.date)))}</p>
      <div class="btns col"><button class="btn big" data-act="evsendgo" data-how="line">💬 LINEで送る</button><button class="btn plain" data-act="evsendgo" data-how="share">📤 メールなど、ほかの方法で送る</button><button class="btn plain" data-act="evsendgo" data-how="copy">📋 送る文をコピーする</button></div>
      ${more('<p>送った相手がBOOTINを使っていれば、届いたリンクを押すと「この予定を入れますか？」が出て、「入れる」を1回押すだけで相手のカレンダーに入ります。</p><p>BOOTINを使っていない人にも、日時・場所が文で読めます。Googleカレンダーに入れるリンクも付いています。</p><p>送った後にこちらで予定を直しても、相手の方は変わりません。変わったときは、もう一度送ってください。</p>')}`); },
  evsendgo:async(el,d)=>{ const s=UI.evSend, e=s&&S.events.find(x=>x.id===s.id); if(!e) return; const {text}=evSendText(e,s.date);
    if(d.how==='line'){ window.open('https://line.me/R/share?text='+encodeURIComponent(text),'_blank','noopener'); }
    else if(d.how==='share'&&navigator.share){ try{ await navigator.share({text}); }catch(x){} }
    else { try{ await navigator.clipboard.writeText(text); toast('✅ コピーしました'); }catch(x){
      /* コピーできないスマホでは、小窓を出さず、この画面の中に文を出して選んでもらう（共通の形） */
      const sh=$('.sheet'); if(sh&&!sh.querySelector('.evsendtx')){ sh.insertAdjacentHTML('beforeend',`<p class="small" style="margin:8px 0 4px">自動でコピーできませんでした。下の文を長押しして「すべて選択」→「コピー」を押してください。</p><textarea class="evsendtx" readonly rows="8" style="width:100%">${h(text)}</textarea>`); const t=sh.querySelector('.evsendtx'); t.focus(); t.select(); }
      return; } }
    $('.sheet-bg')?.remove(); }
});
/* 受け取る側：?ev= で開いたら、中身を預かって「入れますか？」の画面へ。登録前の人は、登録が済んでから出す */
function evIn(){ try{ const m=location.search.match(/[?&]ev=([A-Za-z0-9_-]+)/); if(!m) return false; const o=JSON.parse(unb64u(m[1]));
    if(!o||!o.t||!/^\d{4}-\d\d-\d\d$/.test(o.d||'')) return false; localStorage.setItem('bootinEvIn',JSON.stringify(o));
    history.replaceState(null,'',location.pathname+(S.set.reg?'#evin':'')); if(S.set.reg) stack=['home','evin']; return true; }catch(x){ return false; } }
function evInGet(){ try{ return JSON.parse(localStorage.getItem('bootinEvIn')||'null'); }catch(x){ return null; } }
function vEvIn(){ const o=evInGet(); if(!S.set.reg) return vReg();
  if(!o) return sub('届いた予定',`<div class="empty">届いた予定はもうありません。</div><div class="btns"><button class="btn" data-go="cal">📅 カレンダーを見る</button></div>`);
  const dup=S.events.find(e=>e.title===o.t&&e.date===o.d&&(e.time||'')===(o.s||''));
  return sub('届いた予定',`<div class="sec evin"><p class="small" style="margin:0 0 6px">家族や知り合いから、予定が届きました。</p>
    <h3 style="margin:0 0 6px">📅 ${h(o.t)}</h3><p style="margin:2px 0">🗓 ${h(evWhen(o))}${o.r?`（${h(repLabel({rep:o.r,date:o.d}))}）`:''}</p>${o.p?`<p style="margin:2px 0">📍 ${h(o.p)}${o.a?`<br><small>${h(o.a)}</small>`:''}</p>`:''}${o.m?`<p style="margin:2px 0;white-space:pre-wrap">📝 ${h(o.m)}</p>`:''}</div>
    ${dup?`<p class="small">同じ名前・日時の予定が、もう入っています。</p><div class="btns"><button class="btn" data-go="ev/${dup.id}">入っている予定を見る</button><button class="btn plain" data-act="evinno">閉じる</button></div>`
    :`<div class="btns"><button class="btn big" data-act="evinok">✅ 自分のカレンダーに入れる</button><button class="btn plain" data-act="evinno">入れない</button></div>`}`); }
Object.assign(ACTS,{
  evinok:()=>{ const o=evInGet(); if(!o) return; const e={id:uid(),title:String(o.t).slice(0,80),date:o.d,time:o.s||'',etime:o.s&&o.e?o.e:'',tmode:o.k?'unknown':'',cat:'other',rep:o.r||'',until:o.r&&o.u||'',end:o.n||'',placeId:'',place:o.p||'',people:[],memo:[o.m||'',o.a?'住所：'+o.a:''].filter(Boolean).join('\n').slice(0,500),top:false,alarm:''};
    S.events.push(e); save(); localStorage.removeItem('bootinEvIn'); if(typeof gPushOne==='function') gPushOne(e); toast('✅ 登録しました'); go('ev/'+e.id,true); },
  evinno:()=>{ localStorage.removeItem('bootinEvIn'); go('home',true); }
});
/* 登録をすませてホームに来たときも、預かっていた予定を出す */
const _vHomeEv=vHome; vHome=function(){ if(S.set.reg&&evInGet()&&!UI.evInShown){ UI.evInShown=1; setTimeout(()=>go('evin'),0); } return _vHomeEv.apply(this,arguments); };

/* ---- 9 アプリを閉じていても、⭐大事な予定と🔔の予定を知らせる（Androidのホーム画面に置いたBOOTINだけ）。
   スマホが1日に1〜2回ほどBOOTINを裏で起こす仕組み（定期バックグラウンド同期）を使う。時刻ぴったりには鳴らせない。
   開いている間に、この先2週間の知らせる予定を「控え」にしておき、裏で起きたときはそれだけを見て知らせる ---- */
const NT_KEY='notifyList';
function ntList(){ const out=[], t0=today();
  for(let i=0;i<15;i++){ const d=addDays(t0,i); for(const e of S.events){ if(!(e.top||(e.alarm!==''&&e.alarm!=null))) continue; if(!occurs(e,d)) continue;
    out.push({k:e.id+'~'+d,d,s:e.time||'',t:e.title,p:e.place||'',top:!!e.top}); } }
  /* 期限・冷蔵庫・掃除：選んだものだけ。1日のカードに出る日（そろそろの日）に知らせる。済んだ物は出さない */
  const NTD={kigen:x=>addDays(x.date,-kgBefore(x)),fridge:x=>fridgeDue(x)?addDays(fridgeDue(x),-2):'',clean:x=>cleanNext(x)};
  if(typeof DUE!=='undefined') for(const k of Object.keys(NTD)){ if(!(S.set.ntDue||{})[k]||!DUE[k]) continue; const D=DUE[k];
    for(const x of D.L()){ if(dueDone(k,x)) continue; let d=''; try{ d=NTD[k](x); }catch(e){} if(!d) continue; if(d<t0) d=t0; if(d>addDays(t0,14)) continue;
      out.push({k:'due:'+k+':'+x.id+':'+D.key(x),d,s:'',t:D.word(x),p:(k!=='clean'&&D.date(x))?jpDate(D.date(x),false)+'まで':'',h:'お知らせ '+D.em,g:D.go}); } }
  return out.slice(0,300); }
const NT_KINDS=[['kigen','📇 カード・書類と期限（免許証・保険証など）'],['fridge','🧊 冷蔵庫の期限・開封日'],['clean','🧹 掃除の時期']];
const ntStatus=()=>S.set.ntOn?'✅ 使っています':'使っていません';
let ntTm=null;
function ntPrep(){ if(!S.set.ntOn) return; try{ ddbPut(NT_KEY,JSON.stringify({at:Date.now(),list:ntList()})).catch(()=>{}); }catch(x){} }
const _saveNt=save; save=function(){ _saveNt.apply(this,arguments); clearTimeout(ntTm); ntTm=setTimeout(ntPrep,1500); };
async function ntCan(){ if(!('serviceWorker' in navigator)||!('Notification' in window)) return 'no';
  try{ const r=await Promise.race([navigator.serviceWorker.ready,new Promise((_,ng)=>setTimeout(ng,2000))]); if(!('periodicSync' in r)) return 'no'; }catch(x){ return 'no'; }
  return matchMedia('(display-mode: standalone)').matches?'ok':'icon'; }
function ntBox(){ return `<div class="sec ntbox"><button class="btn plain w" data-act="ntopen">📲 アプリを閉じていても⭐🔔の予定を知らせる<small>${S.set.ntOn?'✅ 使っています（押すと、知らせる物を選べます）':'Androidだけ。押すと先にご説明します'}</small></button></div>`; }
Object.assign(ACTS,{
  ntopen:async()=>{ const c=await ntCan();
    const kinds=`<div class="sec" style="margin:8px 0"><b class="small">いっしょに知らせる物（選んだ物だけ）</b>${NT_KINDS.map(([k,n])=>`<label class="ck"><input type="checkbox" data-nttg="${k}" ${(S.set.ntDue||{})[k]?'checked':''}> ${n}</label>`).join('')}<p class="small muted" style="margin:2px 0 0">「1日のカード」に出るのと同じ日に知らせます。ホームには何も増えません。</p></div>`;
    sheet('📲 閉じていても知らせる',`${S.set.ntOn&&c==='ok'?`<p class="ntst" style="margin:0 0 8px;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px;font-weight:700">✅ 使っています${S.set.ntSince?`（${h(jpDate(S.set.ntSince,false))}から）`:''}</p>`:''}<div class="small">
      <p style="margin:0 0 6px"><b>先にお伝えすること（できないこと）</b></p>
      <ul style="margin:0 0 8px;padding-left:1.2em"><li>使えるのは、<b>AndroidのスマホでBOOTINをホーム画面にアイコンで置いている場合だけ</b>です。iPhoneと、ブラウザで開いている場合は使えません。</li>
      <li><b>時刻ぴったりには鳴りません。</b>スマホが1日に1〜2回ほどBOOTINを裏で起こしたときに、「今日の⭐🔔の予定」をまとめて知らせます。いつ起こすかはスマホが決めます。電池の節約設定やしばらく開いていないと、知らせが来ない日もあります。</li>
      <li>時刻どおりに必ず知らせてほしい予定は、予定の画面の「📅 Googleカレンダーにも入れる」を使うか、スマホの時計のアラームも使ってください。</li></ul>
      <p style="margin:0 0 6px"><b>知らせるもの</b>：⭐大事な予定、🔔音で知らせるを付けた予定（今日の分。夕方以降は明日の分も）。下で選んだ期限・冷蔵庫・掃除の知らせ。</p></div>
      ${c==='no'?'':kinds}
      ${c==='no'?`<p class="small"><b>このスマホ（ブラウザ）では使えません。</b>代わりに「📅 Googleカレンダーにも入れる」をお使いください。</p>`
      :c==='icon'?`<p class="small"><b>今はブラウザで開いています。</b>ホーム画面のBOOTINのアイコンから開いて、もう一度押してください。</p>`
      :S.set.ntOn?`<div class="btns"><button class="btn plain" data-act="closesheet">閉じる</button><button class="btn plain" data-act="ntoff">知らせるのをやめる</button></div>`:`<div class="btns"><button class="btn big" data-act="nton">使う（通知を許可する）</button></div>`}`); },
  nton:async()=>{ try{ const p=await Notification.requestPermission(); if(p!=='granted'){ toast('通知が許可されませんでした。スマホの設定でBOOTINの通知をオンにしてください'); return; }
      const r=await navigator.serviceWorker.ready; try{ const st=await navigator.permissions.query({name:'periodic-background-sync'}); if(st.state==='denied'){ toast('このスマホでは裏で起こす仕組みが止められています'); return; } }catch(x){}
      await r.periodicSync.register('bootin-yotei',{minInterval:6*60*60*1000}); S.set.ntOn=true; S.set.ntSince=today(); save(); ntPrep(); render(); toast('✅ 設定しました'); ACTS.ntopen(); }
    catch(x){ toast('設定できませんでした。ホーム画面のアイコンから開き直してお試しください'); } },
  ntoff:async()=>{ try{ const r=await navigator.serviceWorker.ready; await r.periodicSync.unregister('bootin-yotei'); }catch(x){} S.set.ntOn=false; save(); try{ await ddbDel(NT_KEY); }catch(x){} $('.sheet-bg')?.remove(); toast('知らせるのをやめました'); render(); }
});
if(typeof document!=='undefined') setTimeout(ntPrep,3000);
document.addEventListener('change',e=>{ const k=e.target.dataset&&e.target.dataset.nttg; if(!k) return; S.set.ntDue=S.set.ntDue||{}; S.set.ntDue[k]=e.target.checked; save(); ntPrep(); toast(e.target.checked?'✅ 知らせるようにしました':'知らせないようにしました'); });

/* ---- 12/30 本人「その管理表も整備しましょう」：Googleカレンダー直結の特別許可を、管理者室の名簿（コード管理）の中で管理する。
   別の名簿は作らない。印は名簿の印（S.mbSend[名前].gcal）に入れるので、パソコンとスマホで自動でそろう（台本の貼り替えは要らない）。
   gcal={at:'許可した日', off:'取り消した日', mail:'Gmail（試験中の形のときだけ）'}。Googleの決まりで、使った人は取り消しても100人の数から減らない */
const GCAL_OK_URL='https://bootin7627.github.io/bootin/?gcal=ok';
const gcalSt=n=>((S.mbSend||{})[n]||{}).gcal||null;
function gcalMbBox(rows){ const names=Object.keys(S.mbSend||{}).filter(n=>gcalSt(n)); const on=names.filter(n=>!gcalSt(n).off);
  return `<div class="sec gcalmb"><h3>🔗 Googleカレンダー直結の特別許可：${on.length}人／100人</h3>
    <p class="small muted" style="margin:0 0 4px">ふだんは受け付けていません。管理者に連絡があった方だけ、下の名簿のその方の行の「🔗 直結」で許可します。</p>
    <p class="small muted" style="margin:0">これまでに許可した方の合計：${names.length}人（取り消した方も含む。Googleは一度使った人を100人の数から減らさないため）</p>
    ${on.length?`<p class="small" style="margin:4px 0 0">許可中：${on.map(n=>h(n)+'様').join('、')}</p>`:''}</div>`; }
function gcalMbBtn(name){ const g=gcalSt(name); return `<button class="mini ${g&&!g.off?'on':''}" data-act="gcalmb" data-n="${h(name)}">🔗 直結${g&&!g.off?' 許可中':''}</button>`; }
function gcalMbText(name){ return `${name}様\nGoogleカレンダーと直接つなぐ形を、特別にお使いいただけるようにしました。\n\n①下のリンクを、いつもBOOTINを使っているスマホで押してください。\n${GCAL_OK_URL}\n②開いた画面の「⚡ 今すぐそろえる」を押します。\n③Googleの画面で「このアプリはGoogleで確認されていません」と出たら、「詳細」→「BOOTIN（安全ではないページ）に移動」を押し、「許可」を押してください（BOOTINはGoogleの審査を受けていないため出る表示です。予定はスマホの中のBOOTINとGoogleカレンダーの間だけで受け渡し、ほかには渡しません）。`; }
Object.assign(ACTS,{
  gcalmb:el=>{ const n=el.dataset.n, g=gcalSt(n);
    sheet('🔗 '+h(n)+'様のGoogle直結',g&&!g.off?`<p class="small" style="margin:0 0 8px">${h(jpDate(g.at,false))}に許可しました。</p>
      <div class="btns col"><button class="btn" data-act="gcalmbcp" data-n="${h(n)}">📋 ご案内の文をもう一度コピー</button><button class="btn plain" data-act="gcalmboff" data-n="${h(n)}">許可を取り消す</button></div>`
     :`<p class="small" style="margin:0 0 8px">${h(n)}様に、Googleカレンダーと直接つなぐ形を許可しますか？ 今の許可中は${Object.keys(S.mbSend||{}).filter(x=>gcalSt(x)&&!gcalSt(x).off).length}人です（100人まで）。</p>
      <div class="btns col"><button class="btn big" data-act="gcalmbok" data-n="${h(n)}">許可して、ご案内の文をコピー</button><button class="btn plain" data-act="closesheet">やめる</button></div>`); },
  gcalmbok:el=>{ const n=el.dataset.n; const on=Object.keys(S.mbSend||{}).filter(x=>gcalSt(x)&&!gcalSt(x).off).length; if(on>=100){ toast('100人に達しています。先にどなたかの許可を取り消してください'); return; }
    S.mbSend=S.mbSend||{}; S.mbSend[n]=S.mbSend[n]||{}; S.mbSend[n].gcal={at:today()}; mbSave(); $('.sheet-bg')?.remove(); render(); mbCopyText(gcalMbText(n),'✅ 許可しました。ご案内の文をコピーしたので、LINEなどに貼って送ってください'); },
  gcalmbcp:el=>{ mbCopyText(gcalMbText(el.dataset.n),'ご案内の文をコピーしました'); },
  gcalmboff:el=>{ const n=el.dataset.n; sheet('許可の取り消し',`<div class="emconf"><p class="emq">${h(n)}様のGoogle直結の許可を取り消しますか？</p><p class="small muted" style="margin:-6px 0 14px">名簿の印が外れます。その方のスマホのボタンは残るので、必要ならご本人に「使わないでください」とお伝えください。</p><div class="btns" style="justify-content:center"><button class="btn big" data-act="gcalmboffyes" data-n="${h(n)}">取り消す</button><button class="btn plain" data-act="closesheet">やめる</button></div></div>`); },
  gcalmboffyes:el=>{ const g=gcalSt(el.dataset.n); if(g){ g.off=today(); mbSave(); } $('.sheet-bg')?.remove(); toast('許可を取り消しました'); render(); }
});
