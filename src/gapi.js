/* ===== Googleカレンダーと直接つなぐ（一発反映）=====
   12/28 本人：審査を通して使えるようにする（B）。サーバーなし・無料：ブラウザだけで Google の許可（OAuth）をもらい、
   Google Calendar API で読み書きする。GCLIENT（Google Cloud で作るクライアントID）が入るまでは画面に出さない。
   受け取った予定はスマホの中だけ（privacy.html のとおり）。 */
const GCLIENT='';
const GSCOPE='https://www.googleapis.com/auth/calendar.events';
let gTok=null, gTokAt=0, gTc=null;
function gReady(){ return !!GCLIENT; }
function gLoad(){ return new Promise((ok,ng)=>{ if(window.google&&google.accounts&&google.accounts.oauth2) return ok();
  const s=document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true; s.onload=()=>ok(); s.onerror=()=>ng(new Error('load')); document.head.appendChild(s); }); }
async function gToken(){
  if(gTok&&Date.now()-gTokAt<50*60e3) return gTok;
  await gLoad();
  return new Promise((ok,ng)=>{ gTc=google.accounts.oauth2.initTokenClient({client_id:GCLIENT,scope:GSCOPE,prompt:S.set.gLinked?'':'consent',
    callback:r=>{ if(r&&r.access_token){ gTok=r.access_token; gTokAt=Date.now(); S.set.gLinked=true; save(); ok(gTok); } else ng(new Error(r&&r.error||'denied')); },
    error_callback:e=>ng(new Error(e&&e.type||'closed')) }); gTc.requestAccessToken(); }); }
async function gFetch(path,opt={}){
  const t=await gToken(); const r=await fetch('https://www.googleapis.com/calendar/v3/'+path,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+t,'Content-Type':'application/json'}});
  if(r.status===401){ gTok=null; throw new Error('auth'); } if(!r.ok) throw new Error('http'+r.status); return r.status===204?null:r.json(); }
/* Google の予定 → BOOTIN（ファイル取り込みと同じ変換 icsToEv を使う。UID で同じ予定は直す＝ファイルで入れた分とも重ならない） */
function gToIcsLike(g){ const st=g.start||{}, en=g.end||{};
  const dt=o=>o.date?{date:o.date,time:''}:o.dateTime?(d=>({date:ymd(d),time:pad(d.getHours())+':'+pad(d.getMinutes())}))(new Date(o.dateTime)):null;
  const rr=(g.recurrence||[]).find(x=>x.startsWith('RRULE:')); const ex=[]; (g.recurrence||[]).filter(x=>x.startsWith('EXDATE')).forEach(x=>x.split(':')[1].split(',').forEach(v=>{ const d=icsDate(['',v.trim()]); if(d) ex.push(d.date); }));
  return {st:dt(st),en:dt(en),title:g.summary||'',place:g.location||'',memo:g.description||'',uid:g.iCalUID||g.id,rr:rr?rr.slice(6):'',ex,status:(g.status||'').toUpperCase(),rid:g.recurringEventId?1:0}; }
function bToG(e){ const BD=['SU','MO','TU','WE','TH','FR','SA'], d0=parseD(e.date);
  const g={summary:e.title,location:e.place||'',description:(e.memo||'')+'\n（BOOTINから）'};
  if(e.time){ const en=e.etime||(()=>{ const [a,b]=e.time.split(':').map(Number); const m=Math.min(23*60+59,a*60+b+60); return pad(Math.floor(m/60))+':'+pad(m%60); })();
    g.start={dateTime:e.date+'T'+e.time+':00',timeZone:'Asia/Tokyo'}; g.end={dateTime:(e.end||e.date)+'T'+en+':00',timeZone:'Asia/Tokyo'}; }
  else { g.start={date:e.date}; g.end={date:addDays(e.end||e.date,1)}; }
  const rr={d:'FREQ=DAILY',wd:'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',w:'FREQ=WEEKLY','2w':'FREQ=WEEKLY;INTERVAL=2',mn:'FREQ=MONTHLY;BYDAY='+Math.ceil(d0.getDate()/7)+BD[d0.getDay()],m:'FREQ=MONTHLY',y:'FREQ=YEARLY'}[e.rep||''];
  if(rr){ g.recurrence=['RRULE:'+rr+(e.until?';UNTIL='+e.until.replace(/-/g,'')+'T235959Z':'')]; if((e.skip||[]).length) g.recurrence.push(e.time?'EXDATE;TZID=Asia/Tokyo:'+e.skip.map(x=>x.replace(/-/g,'')+'T'+e.time.replace(':','')+'00').join(','):'EXDATE;VALUE=DATE:'+e.skip.map(x=>x.replace(/-/g,'')).join(',')); }
  return g; }
async function gSyncNow(){
  if(!gReady()) return; UI.gBusy=true; render();
  try{
    /* 1) Google → BOOTIN */
    const from=new Date(); from.setFullYear(from.getFullYear()-1); let page='', add=0, upd=0;
    do{ const j=await gFetch('calendars/primary/events?maxResults=2500&showDeleted=false&timeMin='+encodeURIComponent(from.toISOString())+(page?'&pageToken='+page:''));
      for(const g of j.items||[]){ const x=gToIcsLike(g); if(x.rid) continue; const e=icsToEv(x); if(!e) continue; e.gevId=g.id;
        const ex=S.events.find(y=>y.gevId===g.id||(e.gid&&y.gid===e.gid)); if(ex){ if(ex.src==='google'){ Object.assign(ex,{...e,id:ex.id,cat:ex.cat,people:ex.people,top:ex.top,alarm:ex.alarm,cd:ex.cd}); upd++; } else ex.gevId=g.id; } else { S.events.push({id:uid(),...e}); add++; } }
      page=j.nextPageToken||''; }while(page);
    /* 2) BOOTIN → Google（まだ送っていない、これから先の予定とくり返し） */
    let sent=0; for(const e of S.events.filter(e=>e.src!=='google'&&!e.gevId&&(e.rep||(e.end||e.date)>=today()))){ const r=await gFetch('calendars/primary/events',{method:'POST',body:JSON.stringify(bToG(e))}); e.gevId=r.id; e.gid=r.iCalUID; sent++; }
    S.set.gSyncAt=new Date().toISOString(); save();
    toast(`✅ Googleカレンダーとそろえました（取り込み${add}件・送った${sent}件${upd?'・直した'+upd+'件':''}）`);
  }catch(err){ toast(/denied|closed|popup/.test(err.message)?'Googleの許可がされませんでした。もう一度押してください':'Googleとつながりませんでした。電波のよい所で、もう一度押してください'); }
  UI.gBusy=false; render(); }
/* 予定を直したら、つないでいる人はその予定だけ Google にも反映 */
async function gPushOne(e){ if(!gReady()||!S.set.gLinked||!e) return; try{ if(e.gevId) await gFetch('calendars/primary/events/'+encodeURIComponent(e.gevId),{method:'PUT',body:JSON.stringify(bToG(e))}); else { const r=await gFetch('calendars/primary/events',{method:'POST',body:JSON.stringify(bToG(e))}); e.gevId=r.id; e.gid=r.iCalUID; save(); } }catch(err){} }
function gBox(){ if(!gReady()) return '';
  return `<div class="sec"><h3>⚡ Googleカレンダーとつなぐ（押すだけでそろう）</h3>
    <p class="small" style="margin:0 0 6px">押すとGoogleの画面が出ます。「許可」を押すと、Googleカレンダーの予定がBOOTINに入り、BOOTINの予定がGoogleカレンダーに入ります。${S.set.gSyncAt?'<br>前にそろえた時：'+h(S.set.gSyncAt.slice(0,16).replace('T',' ')):''}</p>
    <div class="btns" style="margin:0"><button class="btn big w" data-act="gsyncnow" ${UI.gBusy?'disabled':''}>${UI.gBusy?'⏳ そろえています…':'⚡ 今すぐそろえる'}</button></div>
    <p class="small muted" style="margin:6px 0 0">BOOTINの予定を直すと、Googleの同じ予定も直ります。つながりは、Googleの「アカウント → セキュリティ → サードパーティ製のアプリ」でいつでも外せます。<a href="./privacy.html" target="_blank" rel="noopener">プライバシーポリシー</a></p></div>`; }
Object.assign(ACTS,{ gsyncnow:()=>gSyncNow() });
