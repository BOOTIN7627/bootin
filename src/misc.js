/* ===== 🚲 走った・歩いた道の記録（GPS、画面を開いている間だけ）／🧰 その他の機能の一覧／🙋 自分のページ（設計図♠♠、12/31） */
const TK={on:false,watch:null,lock:null,path:[],km:0,start:0,kind:'自転車',timer:0,msg:''};
const tkDist=(a,b)=>{ const r=Math.PI/180, x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2; return 12742*Math.asin(Math.sqrt(x)); };
const tkMin=()=>Math.round((Date.now()-TK.start)/60000);
function tkText(){ const s=Math.floor((Date.now()-TK.start)/1000); return `${TK.km.toFixed(2)} km　${Math.floor(s/60)}分${pad(s%60)}秒`; }
function tkShape(path){ if(!path||path.length<2) return ''; const k=Math.cos(path[0][0]*Math.PI/180), P=path.map(([a,o])=>[o*k,-a]);
  const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs), y0=Math.min(...ys), w=Math.max(...xs)-x0, hh=Math.max(...ys)-y0, s=280/Math.max(w,hh,1e-6);
  const pt=P.map(([x,y])=>[10+(x-x0)*s+(280-w*s)/2,10+(y-y0)*s+(280-hh*s)/2].map(v=>v.toFixed(1))), e=pt[pt.length-1];
  return `<svg viewBox="0 0 300 300" style="width:100%;max-width:300px;display:block;background:#eef3f6;border-radius:12px;margin:6px 0" role="img" aria-label="通った道の形"><polyline points="${pt.join(' ')}" fill="none" stroke="#2b6cb0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pt[0][0]}" cy="${pt[0][1]}" r="8" fill="#2f855a"/><circle cx="${e[0]}" cy="${e[1]}" r="8" fill="#c53030"/></svg>`; }
/* Googleマップは途中の点を9つまで */
function tkMapUrl(path){ const n=path.length, mid=[]; for(let i=1;i<=8;i++){ const p=path[Math.round(i*(n-1)/9)]; if(p) mid.push(p.join(',')); }
  return `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${path[0].join(',')}&destination=${path[n-1].join(',')}&waypoints=${encodeURIComponent(mid.join('|'))}`; }
const tkMore=x=>x.path&&x.path.length>1?`${tkShape(x.path)}<div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="${tkMapUrl(x.path)}">🗺️ 地図で見る（だいたいの道）</a></div>`:'';
function tkBox(){ return `<div class="sec"><h3>📍 道を自動で記録</h3><p class="small muted">緑が出発、赤がゴールです。画面を開いている間だけ記録できます。画面を消したり、ほかのアプリに切りかえると止まります。走りながら画面を見ないでください。</p>
  ${TK.on?`<p style="text-align:center;font-size:1.6rem" aria-live="polite"><b id="tk-now">${tkText()}</b></p><p class="small muted" id="tk-msg">${TK.msg}</p><button class="btn big" style="width:100%;background:#c0392b;color:#fff" data-act="tkstop">⏹ 終わって残す</button>`
  :`<div class="btns"><button class="btn" data-act="tkgo" data-k="自転車">🚲 自転車で始める</button><button class="btn" data-act="tkgo" data-k="歩き">🚶 歩きで始める</button></div>`}</div>`; }
function tkPoint(p){ if(!TK.on) return; const c=p.coords, msg=document.getElementById('tk-msg');
  if(c.accuracy>50){ TK.msg='場所の精度が低いので、少し待っています（屋外だと良くなります）'; if(msg) msg.textContent=TK.msg; return; }
  const q=[+c.latitude.toFixed(5),+c.longitude.toFixed(5)], last=TK.path[TK.path.length-1];
  if(last){ const d=tkDist(last,q); if(d<Math.max(.008,c.accuracy/2000)) return; TK.km+=d; }
  TK.path.push(q); TK.msg='記録しています'; if(msg) msg.textContent=TK.msg; }
async function tkGo(kind){
  if(TK.on) return; if(!navigator.geolocation){ toast('このスマホでは場所がわかりません'); return; }
  Object.assign(TK,{on:true,path:[],km:0,start:Date.now(),kind,msg:'場所を調べています…'});
  TK.watch=navigator.geolocation.watchPosition(tkPoint,e=>{ if(e.code===1){ tkEnd(true); toast('場所を使う許可が必要です'); render(); } },{enableHighAccuracy:true,maximumAge:0});
  TK.timer=setInterval(()=>{ const el=document.getElementById('tk-now'); if(el) el.textContent=tkText(); },1000);
  render();
  try{ if('wakeLock' in navigator) TK.lock=await navigator.wakeLock.request('screen'); }catch(e){}
}
function tkEnd(discard){ if(!TK.on) return; TK.on=false; navigator.geolocation.clearWatch(TK.watch); clearInterval(TK.timer); try{ TK.lock&&TK.lock.release(); }catch(e){} TK.lock=null;
  if(discard) return;
  if(TK.path.length<2){ toast('道を記録できませんでした（動いていないか、場所が分かりませんでした）'); return; }
  const step=Math.max(1,Math.ceil(TK.path.length/300)), path=TK.path.filter((_,i)=>i%step===0||i===TK.path.length-1);
  S.b_bike=S.b_bike||[]; S.b_bike.push({id:uid(),kind:TK.kind,name:TK.kind==='歩き'?'歩いた道':'自転車で走った道',date:today(),km:String(Math.round(TK.km*100)/100),min:String(Math.max(1,tkMin())),path}); save(); toast('✅ 記録を残しました'); }
/* 画面を離れたら、そこまでを残して止める（files.js の leaveStop） */
/* ---- その他の機能の一覧（今ある画面への入口をまとめる） ---- */
function vSonota(){
  const addr=((S.set.home&&S.set.home.addr)||'').slice(0,8);
  const R=(em,t,d,go,url)=>`<${url?`a class="row" style="text-decoration:none;color:inherit" href="${h(url)}" ${/^https/.test(url)?'target="_blank" rel="noopener"':''}`:`button class="row" data-go="${go}"`}><span class="em">${em}</span><span class="t"><b>${t}</b><span>${d}</span></span></${url?'a':'button'}>`;
  return sub('🧰 その他の機能',`<div class="list">${[
    R('📖','辞書','国語・漢和・和英','dict'), R('🌐','翻訳','外国の言葉','node/NEWS・知識/翻訳'),
    R('🗺️','地図とナビ','Googleマップを開く','','https://www.google.com/maps'), R('🚃','路線検索','Yahoo!の乗換案内','','https://transit.yahoo.co.jp/'),
    R('🔢','計算機','割り勘もできます','tools/calc'), R('🌏','海外の時間','世界の時計','tools/world'), R('✉️','メール','スマホのメールを開く','','mailto:'),
    R('🎙️','ボイスレコーダー','声を録音して残す','voice'), R('🔐','パスワード金庫','鍵をかけてしまう','vault'), R('🏦','ローン状況','鍵をかけられます','chou/loan'),
    R('🧳','旅行の計画','行き先と予定をまとめる','trips'), R('🏨','宿をさがす','楽天トラベルを開く','','https://travel.rakuten.co.jp/'),
    R('📰','ニュース','分野を選んで読む','news'), R('🎪','地域のイベント','住んでいる町の催しを調べる','','https://www.google.com/search?q='+encodeURIComponent(addr+' イベント 今週'))
  ].join('')}</div>`,{crumb:'設定・機能',noNext:1});
}
/* ---- 自分のページ：名前・勤め先・所属はマイプロフィールと同じ記録（二度入力しない） ---- */
function vMypage(){
  const m=S.set.me, line=(a,b)=>b?`<div style="margin-bottom:8px"><span class="small muted">${a}</span><br>${h(b).replace(/\n/g,'<br>')}</div>`:'';
  const link=m.link&&/^https?:\/\//.test(m.link)?m.link:'';
  const aff=[m.work,...(m.groups||[])].filter(Boolean).join('\n');
  return sub('🙋 自分のページ',`<div class="sec" style="text-align:center">${m.icon?`<img src="${m.icon}" alt="アイコン" style="width:110px;height:110px;border-radius:50%;object-fit:cover">`:'<div style="font-size:64px">🙂</div>'}
      <div style="font-size:1.5rem;font-weight:800">${h(m.name||'（名前はまだ）')}</div>
      <label class="btn plain">📷 アイコンの写真を選ぶ<input type="file" accept="image/*" class="my-icon" hidden></label></div>
    <div class="sec">${line('ひとこと・PR',m.pr)}${line('勤め先・所属',aff)}${link?`<div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="${h(link)}">🔗 私のリンク</a></div>`:''}
      <button class="btn big" style="width:100%" data-act="myedit">✏️ PRとリンクを直す</button><div class="btns"><button class="btn plain" data-go="profile">名前・勤め先はマイプロフィールで直す</button></div></div>
    <div class="sec"><h3>私の利用サイト</h3>${(S.sites||[]).map(x=>`<a class="btn plain" ${/^https?:/.test(x.url)?'target="_blank" rel="noopener"':''} href="${h(x.url)}">${h(x.name)}</a>`).join(' ')||'<p class="small muted">まだありません。</p>'}<div class="btns"><button class="btn plain" data-go="sites">📦 アプリBOXで足す・直す</button></div></div>`,{crumb:'設定・機能 › マイルームの設定',noNext:1});
}
document.addEventListener('change',async e=>{ const t=e.target; if(!t.classList||!t.classList.contains('my-icon')) return; const f=t.files&&t.files[0]; if(!f) return;
  try{ S.set.me.icon=await shrink(f,240,.8); save(); toast('✅ 登録しました'); render(); }catch(err){ toast('写真を読み込めませんでした'); } });
function myEdit(){ recEdit({title:'自分のページ',isNew:false,val:S.set.me,doneMsg:'✅ 直しました',fields:[{k:'pr',label:'ひとこと・PR文',type:'area'},{k:'link',label:'私のリンク（https://〜）'}],
  save:v=>{ if(v.link&&!/^https?:\/\//.test(v.link)){ toast('リンクは https:// から入れてください'); return false; } Object.assign(S.set.me,v); }}); }
Object.assign(ACTS,{
  tkgo:(el,d)=>tkGo(d.k), tkstop:()=>{ tkEnd(); render(); },
  myedit:()=>myEdit()
});

/* ---- 今週の体のまとめ（挑戦表の一番上。もとの記録を見に行くだけで、写しは作らない） ---- */
function wkBox(){
  const days=krDays(7), from=days[0], inW=x=>x.date>=from&&x.date<=today(), sum=(L,k)=>Math.round(L.reduce((a,x)=>a+(Number(String(x[k]||'').normalize('NFKC'))||0),0)*10)/10;
  const sl=days.map(d=>Number(((S.hl||{})[d]||{}).sl)||0).filter(Boolean), ex=(S.exercises||[]).filter(inW), bk=(S.b_bike||[]).filter(inW), meals=(S.meals||[]).filter(x=>inW(x)&&x.kcal);
  const menu=(S.b_menu||[]).reduce((a,x)=>a+(x.log||[]).filter(d=>d>=from&&d<=today()).length,0), kd=new Set(meals.map(x=>x.date)).size;
  const row=(em,t,v,go)=>`<button class="row" data-go="${go}"><span class="em">${em}</span><span class="t"><b>${t}</b><span>${v}</span></span></button>`;
  return `<div class="sec"><h3>📊 今週の体（この7日）</h3><div class="list">${[
    row('😴','睡眠',sl.length?'1日平均 '+(Math.round(sl.reduce((a,b)=>a+b,0)/sl.length*10)/10)+'時間（'+sl.length+'日分）':'まだ記録なし','undo'),
    row('🏊','運動',ex.length?ex.length+'回　'+sum(ex,'min')+'分':'まだ記録なし','undo'),
    row('🚲','自転車・歩き',bk.length?sum(bk,'km')+' km　'+sum(bk,'min')+'分':'まだ記録なし','chou/bike'),
    row('💪','トレーニングメニュー',menu?'「今日やった」'+menu+'回':'まだ記録なし','chou/menu'),
    row('🍱','食事のカロリー',kd?'入れた日の1日平均 '+Math.round(sum(meals,'kcal')/kd).toLocaleString()+' kcal（'+kd+'日分）':'「食の記録」に入れると出ます','shoku')
  ].join('')}</div></div>`;
}

/* ---- 💝 想いの宝箱：宛先ごとに合言葉の鍵をかけた手紙。S.takara=[{id,to,salt,enc,u}]。中身は暗号のまま保存し、バックアップにもそのまま入る ---- */
const TB_IT=200000;
const tbGet=id=>(S.takara||[]).find(x=>x.id===id);
function vTakara(arg){
  const C={crumb:'私と家族 › 自分のこと',noNext:1};
  if(!(window.crypto&&crypto.subtle)) return sub('💝 想いの宝箱','<p>この画面では鍵の機能が使えません。ホーム画面に追加したBOOTINから開いてください。</p>',C);
  const open=UI.tbOpen&&UI.tbOpen.id===arg?UI.tbOpen:null, x=arg&&tbGet(arg);
  if(x) return sub('💝 '+h(x.to)+'さんへ',open?`<div class="sec" style="white-space:pre-wrap;line-height:1.9;font-size:1.1rem">${h(open.text)}</div>
      <div class="btns kbe"><button class="mini edit" data-act="tkredit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="tkrdel" data-id="${x.id}">削除</button></div>`
    :`<div class="sec"><p>この手紙には鍵がかかっています。</p><div class="f"><label for="tb-pw">合言葉</label><input id="tb-pw" type="password" autocomplete="off"></div><button class="btn big" style="width:100%" data-act="tkropen" data-id="${x.id}">開ける</button></div>
      <div class="btns kbe"><button class="mini del" data-act="tkrdel" data-id="${x.id}">削除</button></div>`,C);
  return sub('💝 想いの宝箱',`${more('<p>家族などに遺したい言葉を、相手ごとに合言葉の鍵をかけて残します。</p><p><b>合言葉を忘れると、だれにも開けられません。</b>相手には、どうやって合言葉を知るかを伝えておいてください。</p><p>手紙はこのスマホの中だけにあります（バックアップには鍵がかかったまま入ります）。自動で相手に届くことはありません。</p>')}
    <button class="btn big" style="width:100%" data-act="tkrnew">＋ 手紙を書く</button>
    <div class="list">${(S.takara||[]).map(x=>`<button class="row" data-go="takara/${x.id}"><span class="em">🔒</span><span class="t"><b>${h(x.to)}さんへ</b><span>${jpDate(x.u)}に書いた</span></span></button>`).join('')}</div>`,C);
}
function tbForm(x,text){
  const d=sheet(x?'手紙を直す':'手紙を書く',`<form class="recform" id="tb-form"><div class="f"><label for="tb-to">だれに</label><input id="tb-to" list="tb-l" value="${h(x?x.to:'')}" required autocomplete="off"><datalist id="tb-l">${famNames().map(n=>`<option value="${h(n)}">`).join('')}</datalist></div>
    <div class="f"><label for="tb-text">伝えたいこと（暗証番号や口座番号は書かない）</label><textarea id="tb-text" rows="8" required>${h(text||'')}</textarea></div>
    <div class="f"><label for="tb-p1">${x?'合言葉（同じでも、新しくてもよい）':'合言葉（4文字以上）'}</label><input id="tb-p1" type="password" autocomplete="new-password" required></div>
    <div class="f"><label for="tb-p2">合言葉をもう一度</label><input id="tb-p2" type="password" autocomplete="new-password" required></div>
    <button class="btn big" style="width:100%">登録する</button></form>`);
  d.querySelector('#tb-form').addEventListener('submit',async e=>{ e.preventDefault(); e.stopPropagation();
    const v=id=>d.querySelector(id).value, to=v('#tb-to').trim(), body=v('#tb-text').trim(), p1=v('#tb-p1');
    if(!to||!body) return; if(p1.length<4){ toast('合言葉は4文字以上にしてください'); return; } if(p1!==v('#tb-p2')){ toast('2つの合言葉がちがいます'); return; }
    const salt=crypto.getRandomValues(new Uint8Array(16)), key=await vDerive(p1,salt,TB_IT), rec={to,salt:b64(salt),enc:await vEncrypt(key,body),u:today()};
    S.takara=S.takara||[]; if(x) Object.assign(x,rec); else S.takara.push({id:uid(),...rec}); UI.tbOpen=null; save(); d.remove(); toast('✅ 鍵をかけて残しました'); render(); });
}
/* 画面を離れたら、開いた手紙は閉じる（files.js の leaveStop） */
Object.assign(ACTS,{
  tkrnew:()=>tbForm(null,''),
  tkropen:async(el,d)=>{ const x=tbGet(d.id), i=document.getElementById('tb-pw'); if(!x||!i||!i.value) return;
    try{ const key=await vDerive(i.value,unb64(x.salt),TB_IT); UI.tbOpen={id:x.id,text:await vDecrypt(key,x.enc)}; render(); }catch(e){ toast('合言葉がちがいます'); } },
  tkredit:(el,d)=>{ const x=tbGet(d.id); if(x&&UI.tbOpen&&UI.tbOpen.id===x.id) tbForm(x,UI.tbOpen.text); },
  tkrdel:(el,d)=>{ const x=tbGet(d.id); if(x) askDel(h(x.to)+'さんへの手紙を<br>削除しますか？<br><small>元には戻せません</small>',()=>{ S.takara=S.takara.filter(y=>y!==x); UI.tbOpen=null; save(); toast('🗑 削除しました'); go('takara'); }); }
});

Object.assign(ACTS,{ tkrsample:()=>{ S.b_teikei=S.b_teikei||[]; for(const [name,body] of TEIKEI) if(!S.b_teikei.some(x=>x.name===name)) S.b_teikei.push({id:uid(),name,body}); save(); toast('✅ 見本を足しました'); render(); } });
Object.assign(ACTS,{ nkblog:async(el,d)=>{ const x=lkGet('diary',d.id); if(!x) return; const t=jpDate(x.date)+'\n\n'+x.text;
  if(navigator.share){ try{ await navigator.share({text:t}); return; }catch(e){ if(e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(t); toast('✅ コピーしました。ブログに貼り付けてください'); }catch(e){ sheet('文',`<textarea style="width:100%" rows="10">${h(t)}</textarea>`); } } });
