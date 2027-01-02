
/* ===== ご意見・ご要望 と ぶーちんの部屋 =====
   受け渡し場所は Google スプレッドシート＋Apps Script（無料）。FB_URL にその公開アドレスを入れる。
   合言葉はスクリプトの側だけで確かめる（このファイルは誰でも見られるので、合言葉は書かない）。
   S.set.fbId＝このスマホの目印（返事を受け取るため） S.fbSeen＝読んだ返事のid */
const FB_URL='https://script.google.com/macros/s/AKfycby9dHC_t_959Zwu6ojmpVs-vy1rkSOv8zGtFG6fzaf_vD0wdR_FcMFlr7BBiqa4MRp1Qg/exec';
function fbId(){ if(!S.set.fbId){ S.set.fbId='u'+uid()+uid(); save(); } return S.set.fbId; }
async function fbCall(body){
  /* 12/17 「読み込めませんでした」の原因が分かるよう、どこで止まったかを FB.why に残す */
  let r; try{ r=await fetch(FB_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),redirect:'follow'}); }catch(e){ FB.why='受付まで届きませんでした（通信）'; throw new Error('net'); }
  if(!r.ok){ FB.why='受付の返事が「'+r.status+'」でした'; throw new Error('http'); }
  const t=await r.text(); let d; try{ d=JSON.parse(t); }catch(e){ FB.why='受付の返事が読めませんでした（'+(/<title>([^<]*)/i.exec(t)||[,t.slice(0,40)])[1].trim()+'）'; throw new Error('json'); }
  if(d.err){ FB.why='受付の返事：'+d.err; throw new Error(d.err); } FB.why=''; return d;
}
let FB={mine:null,loading:false,err:'',room:null,pass:''};
function fbLoadMine(){ if(!FB_URL||FB.loading) return; FB.loading=true; FB.at=Date.now();
  fbCall({a:'mine',uid:fbId()}).then(d=>{FB.mine=d.rows||[];FB.err='';}).catch(()=>{FB.err='読み込めませんでした';}).finally(()=>{FB.loading=false; if(cur()==='iken') render();}); }
function vIken(){
  if(!FB_URL) return sub('ご意見・ご要望',`<div class="junbi">${BOO_IMG}<div><span class="stamp">【準備中】</span></div><p>ぶーちんへのご意見・ご要望を送る窓口を、ただいま準備しています。</p></div>`,{crumb:'設定・機能'});
  if((FB.mine===null||Date.now()-(FB.at||0)>20000)&&!FB.err) fbLoadMine();
  const me=S.set.me||{};
  const mine=(FB.mine||[]).slice().reverse();
  return sub('ご意見・ご要望',`${sayBoo('使ってみて「ここが使いにくい」「こんなのがほしい」と思ったら、なんでも書いて送ってね。作っている人に届くよ。')}
  <form class="sec" data-form="iken"><div class="f"><label for="ik-n">お名前（ニックネームでも）</label><input id="ik-n" name="name" value="${h(UI.ikName??(me.name||''))}" maxlength="40"></div>
    <div class="f"><label for="ik-t">ご意見・ご要望</label><textarea id="ik-t" name="text" rows="5" required maxlength="2000" placeholder="例：カレンダーの文字をもう少し大きくしてほしい"></textarea></div>
    <p class="small muted" style="margin:0 0 6px">暗証番号・カード番号・マイナンバーは書かないでください。</p>
    <div class="btns"><button class="btn" type="submit" ${UI.ikSending?'disabled':''}>${UI.ikSending?'送っています…':'送る'}</button></div></form>
  <div class="sec"><h3>送ったものと、ぶーちんからの返事</h3>
    ${FB.err?`<p class="small" style="color:var(--warn)">${FB.err}</p>`:''}${FB.mine===null&&!FB.err?'<p class="small muted">読み込んでいます…</p>':''}
    ${mine.map(m=>`<div class="ikrow"><div class="small muted">${h(fmtTs(m.time))}</div><div>${h(m.text)}</div>${m.reply?`<div class="ikrep"><img src="${BOO_F}" alt=""><span><b>ぶーちんより</b>${h(m.reply)}</span></div>`:'<div class="small muted">まだ返事はありません</div>'}</div>`).join('')||(FB.mine?'<p class="small muted" style="margin:0">まだ送っていません。</p>':'')}
    <div class="btns"><button class="btn plain" data-act="ikreload">返事を見る 🔄</button></div></div>`,{crumb:'設定・機能'});
}
function fmtTs(t){ const d=new Date(t); if(isNaN(d)) return ''; return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${pad(d.getMinutes())}`; }
function vRoom(){
  const body=!FB_URL?'<p>受け渡し場所の設定がまだです。</p>'
   :FB.room===null?`<form class="sec" data-form="room" action="#room" method="post"><h3>🔑 合言葉</h3><input name="username" type="text" autocomplete="username" value="bootin-admin" readonly tabindex="-1" aria-hidden="true" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;border:0;padding:0"><div class="f"><input id="rm-p" name="pass" type="password" autocomplete="current-password" aria-label="合言葉" required></div><div class="btns"><button class="btn" type="submit">入る</button></div>${FB.err?`<p class="small" style="color:var(--warn)">${h(FB.err)}</p>`:''}</form>`
   :`<div class="roomtab">${[['iken','📮 ご意見'],['meibo','📋 名簿・コード'],['bd','🎂 お誕生日メッセージ']].map(([k,t])=>`<button class="btn ${(UI.roomTab||'iken')===k?'':'plain'}" data-act="roomtab" data-k="${k}">${t}</button>`).join('')}</div>`+(UI.roomTab==='bd'?roomBd():(UI.roomTab||'iken')==='meibo'?roomMeibo():`<p class="small muted">届いたご意見 ${FB.room.length}件（新しい順）</p>${FB.room.slice().reverse().map(m=>`<div class="sec ikrow"><div class="small muted">${h(fmtTs(m.time))}　<b>${h(m.name||'名前なし')}</b></div><div style="white-space:pre-wrap">${h(m.text)}</div>
     <form data-form="rreply" data-id="${h(m.id)}"><textarea name="text" rows="2" placeholder="返事を書く" aria-label="返事">${h(m.reply||'')}</textarea><div class="btns"><button class="btn plain" type="submit">${m.reply?'返事を直す':'返事を送る'}</button></div></form></div>`).join('')}
     <div class="btns"><button class="btn plain" data-act="roomreload">新しく読み直す 🔄</button><button class="btn plain" data-act="roomout">部屋を出る</button></div>`)+(UI.roomTab==='meibo'?`<div class="btns"><button class="btn plain" data-act="roomout">部屋を出る</button></div>`:'');
  return sub('管理者専用室',`<p class="small muted" style="margin:0 0 8px">（管理者以外はご遠慮ください）</p>${body}`,{crumb:'設定・機能'});
}
/* 1/2 本人：2カ月分のお誕生日の一覧と、一言の書き込み欄。書いた文は、その方の当日の画面に足して出る */
function roomBd(){
  const foot='<div class="btns"><button class="btn plain" data-act="bdreload">読み直す 🔄</button><button class="btn plain" data-act="roomout">部屋を出る</button></div>';
  if(FB.bd===undefined){ if(!FB.bdLoading) bdLoad(); return '<p class="small muted">読み込んでいます…</p>'; }
  if(FB.bd===null) return `<p class="small" style="color:var(--warn)">${h(FB.bdErr)}</p>${foot}`;
  return `<p class="small muted">今日から2カ月先までの、お祝いメッセージに同意した方（${FB.bd.length}人）。書いた一言は、当日のお祝いメッセージの下に出ます。書かない方は、そのままで大丈夫です。</p>
  ${FB.bd.map(r=>{ const [m,d]=r.md.split('/'); return `<form class="sec" data-form="bdmsg" data-n="${h(r.name)}"><b>${h(m)}月${h(d)}日　${h(r.name)} 様</b> <span class="small muted">${r.days?'あと'+r.days+'日':'今日'}</span>
    <textarea name="msg" rows="3" maxlength="500" placeholder="この方への一言" aria-label="${h(r.name)}様への一言">${h(r.msg)}</textarea><div class="btns"><button class="btn${r.msg?' plain':''}" type="submit">${r.msg?'一言を直して保存':'保存する'}</button></div></form>`; }).join('')||'<p class="muted">2カ月先まで、お誕生日の方はいません。</p>'}${foot}`;
}
function bdLoad(){ FB.bdLoading=1; fbCall({a:'bdList',pass:FB.pass}).then(d=>{ FB.bd=d.rows||[]; }).catch(e=>{ FB.bd=null; FB.bdErr=e.message==='a'?'受付の台本を貼り替えると使えるようになります。':'読み込めませんでした。電波の良い所で「読み直す」を押してください。'; }).finally(()=>{ FB.bdLoading=0; render(); }); }
FORMS.bdmsg=(f,fd)=>{ const name=f.dataset.n, msg=String(fd.get('msg')||'').trim(), bt=f.querySelector('button[type=submit]'); bt.disabled=true; bt.textContent='保存しています…';
  fbCall({a:'bdMsg',pass:FB.pass,name,msg}).then(d=>{ const got=(d.rows||[]).find(r=>r.name===name); if(!got) throw new Error('none'); const r=(FB.bd||[]).find(x=>x.name===name); if(r) r.msg=got.msg; bt.disabled=false; bt.textContent='✅ 保存しました'; toast('✅ 保存しました'); })
  .catch(()=>{ bt.disabled=false; bt.textContent='保存する'; toast('保存できませんでした。もう一度押してください'); }); };
ACTS.bdreload=()=>{ FB.bd=undefined; render(); };
/* 12/24朝 本人「スマホでは文のボタンが出ない・いちいちコピーは無理」→ パソコンの「☁️ スマホへ送る」で、印・あいさつ・ひとことを受付（本人のGoogleの表）に預け、
   スマホは管理者専用室に入るだけで自動で受け取る。ご意見の一覧には出さない（1件2000字までなので分けて送る） */
const MB_TAG='BOOTIN控え|';
/* 12/25 本人「管理人は僕1人。パソコンとスマホに互換性がないと意味ない」→ 受付の表（シート「管理の控え」）を正本に、開いたら自動で受け取り、印を付けたら自動で送る（台本12/25版の a:'mbGet'/'mbPut'）。台本が古いうちは手動の送る/受け取るを出す */
function mbCloudLine(){ return `<p class="small" style="margin:4px 0 8px;font-weight:700">☁️ 印・あいさつ・ひとこと・「送った」は、パソコンとスマホで自動で合わせています${FB.mbCloudAt?'（'+h(fmtTs(FB.mbCloudAt))+'）':''}。</p>`; }
function mbCloudGet(){ if(!FB.pass) return; fbCall({a:'mbGet',pass:FB.pass}).then(d=>{ FB.mbCloud='ok'; if(d&&d.data){ try{ mbMerge(JSON.parse(d.data)); mbSaveLocal(); }catch(e){} } FB.mbCloudAt=Date.now(); mbCloudPut(1); render(); }).catch(e=>{ if(e.message==='a') FB.mbCloud='old'; render(); }); }
let mbPutTm=0;
function mbCloudPut(now){ if(FB.mbCloud!=='ok'||!FB.pass) return; clearTimeout(mbPutTm); mbPutTm=setTimeout(()=>{ fbCall({a:'mbPut',pass:FB.pass,data:JSON.stringify({mbSend:S.mbSend||{},mbGreet:S.mbGreet||{},cardOnly:S.cardOnly||[]})}).then(()=>{ FB.mbCloudAt=Date.now(); }).catch(()=>{ toast('印を受付に送れませんでした。電波のよい所で、もう一度押してください'); }); }, now?0:1500); }
function mbPush(){ const o=JSON.stringify({mbSend:S.mbSend||{},mbGreet:S.mbGreet||{},cardOnly:S.cardOnly||[]}), st=Date.now(); S.set.mbPulled=st; const N=Math.ceil(o.length/1500), parts=[];
  for(let k=0;k<N;k++) parts.push(MB_TAG+st+'|'+(k+1)+'/'+N+'|'+o.slice(k*1500,(k+1)*1500));
  UI.mbPushing=1; render(); return parts.reduce((p,t)=>p.then(()=>fbCall({a:'send',uid:fbId(),name:'BOOTIN控え',text:t})),Promise.resolve()).then(()=>{ toast('✅ 送りました。もう一方の機械で管理者専用室に入ると、自動で受け取ります'); }).catch(()=>toast('送れませんでした。もう一度押してください')).finally(()=>{ UI.mbPushing=0; render(); }); }
function mbPull(rows){ const G={}; (rows||[]).forEach(r=>{ const t=String(r.text||''); if(t.indexOf(MB_TAG)) return; const m=t.slice(MB_TAG.length).match(/^(\d+)\|(\d+)\/(\d+)\|([\s\S]*)$/); if(!m) return; const g=G[m[1]]=G[m[1]]||{n:+m[3],p:{}}; g.p[+m[2]]=m[4]; });
  const st=Object.keys(G).filter(k=>Object.keys(G[k].p).length===G[k].n).sort().pop(); if(!st||+st<=(S.set.mbPulled||0)) return;
  try{ const g=G[st], j=JSON.parse(Array.from({length:g.n},(_,i)=>g.p[i+1]).join('')); mbMerge(j); S.set.mbPulled=+st; mbSave(); setTimeout(()=>toast('✅ もう一方の機械の印・あいさつ・ひとことを受け取りました（送った印は両方を合わせました）'),300); }catch(e){} }
/* 12/25 本人「昨日送った印を付けたのに0人」→ 印はパソコンとスマホで別々。受け取るときは上書きせず合わせる：「送った」はどちらかで付いていれば残す（新しい方の日時）。カードだけの一覧も名前ごとに合わせる */
function mbMerge(j){ const M=S.mbSend||{}; Object.keys(j.mbSend||{}).forEach(n=>{ const a=M[n]||{}, b=j.mbSend[n]||{}; M[n]={...a,...b,sent:Math.max(+a.sent||0,+b.sent||0)}; if(!M[n].sent) delete M[n].sent; }); S.mbSend=M; S.mbGreet={...(S.mbGreet||{}),...(j.mbGreet||{})};
  const L=S.cardOnly||[]; (j.cardOnly||[]).forEach(x=>{ const y=L.find(z=>mbNz(z.name)===mbNz(x.name)); if(!y) L.push(x); else { y.sent=Math.max(+y.sent||0,+x.sent||0); if(x.cm&&!y.cm) y.cm=x.cm; } }); S.cardOnly=L; }
function roomLoad(){ return fbCall({a:'list',pass:FB.pass}).then(d=>{const all=d.rows||[]; mbPull(all); FB.room=all.filter(r=>String(r.text||'').indexOf(MB_TAG)!==0);FB.err='';}).catch(e=>{FB.room=null;FB.err=e.message==='pass'?'合言葉がちがいます':'読み込めませんでした'+(FB.why?'：'+FB.why:'');}).finally(()=>render()); }
Object.assign(ACTS,{
  ikreload:()=>{ FB.mine=null; FB.err=''; render(); },
  roomreload:()=>{ roomLoad(); },
  roomout:()=>{ FB.room=null; FB.pass=''; FB.meibo=null; FB.bd=undefined; UI.roomTab=''; render(); }
});
FORMS.iken=(f,fd)=>{ const text=String(fd.get('text')||'').trim(); if(!text) return; UI.ikName=String(fd.get('name')||'').trim(); UI.ikSending=true; render();
  fbCall({a:'send',uid:fbId(),name:UI.ikName,text}).then(()=>{toast('送りました。ありがとう！'); FB.mine=null;}).catch(()=>toast('送れませんでした。電波のよいところでもう一度')).finally(()=>{UI.ikSending=false; render();}); };
FORMS.room=(f,fd)=>{ FB.pass=String(fd.get('pass')||'').normalize('NFKC').trim(); /* 12/14 全角で打っても半角と同じに */ roomLoad(); };
FORMS.rreply=(f,fd)=>{ const text=String(fd.get('text')||'').trim(); fbCall({a:'reply',pass:FB.pass,id:f.dataset.id,text}).then(()=>{toast('返事を送りました'); roomLoad();}).catch(()=>toast('送れませんでした')); };

/* 12/14 本人：名簿と個人コードの表を管理者専用室に（名簿は受付の表の中だけ。合言葉が合ったときだけ取ってくる） */
function roomMeibo(){
  mbSync();
  if(FB.meibo===undefined||FB.meibo===null){ if(!FB.mbLoading){ FB.mbLoading=1; fbCall({a:'meibo',pass:FB.pass}).then(d=>{FB.meibo=d.rows||[];FB.machi=d.machi||[];FB.mbErr=''; mbCloudGet();}).catch(e=>{FB.meibo=[];FB.mbErr=e.message==='pass'?'合言葉がちがいます':'名簿を読み込めませんでした（受付の台本が新しい版か確かめてください）';}).finally(()=>{FB.mbLoading=0;render();}); }
    return '<p class="small muted">名簿を読み込んでいます…</p>'; }
  const rows=FB.meibo; const isIn=r=>(r.used||/コード不要/.test(r.memo))&&!r.out; const nu=rows.filter(isIn).length, no=rows.filter(r=>r.out).length, mc=(FB.machi||[]).length;
  /* 12/18 本人：登録者数・退会者数は管理者専用室だけ。表向きは「原則100人」、裏では予備枠100（101人目から予備枠） */
  return `${FB.mbErr?`<p class="small" style="color:var(--warn)">${h(FB.mbErr)}</p>`:''}<div class="mbsum"><div><b>${rows.filter(r=>r.used&&!r.out).length}</b><span>コード登録</span></div><div><b>${rows.filter(r=>!r.used&&/コード不要/.test(r.memo)&&!r.out).length}</b><span>前から使用</span></div><div><b>${Math.min(nu,100)}<small>/100</small></b><span>通常枠</span></div><div><b>${Math.max(0,nu-100)}<small>/100</small></b><span>予備枠</span></div><div><b>${no}</b><span>退会者</span></div><div><b>${mc}</b><span>順番待ち</span></div></div>
  <p class="small muted" style="margin:0 0 8px">名簿 ${rows.length}人（まだ登録していない方 ${rows.length-nu-no}人${(()=>{const c=rows.filter(r=>!r.out&&!r.used&&mbSt(r.name).plan==='card').length;return c?`、そのうちカードだけの方 ${c}人`:''})()}）。コードはお一人さま1回だけ使えます。</p>
  ${mbSendBox(rows)}${mbGreetStat(rows)}${FB.mbCloud==='ok'?mbCloudLine():`<div class="btns" style="margin:4px 0 8px"><button class="btn" data-act="mbpush" ${UI.mbPushing?'disabled':''}>${UI.mbPushing?'送っています…':'☁️ この機械の印を、もう一方へ送る'}</button><button class="btn plain" data-act="mbpull">☁️ もう一方から受け取る</button></div><p class="small muted" style="margin:0 0 8px">印・あいさつ・ひとこと・「送った」の印は、パソコンとスマホで別々に残ります。付けた方の機械で「送る」→もう一方で「受け取る」で合わせます（管理者専用室に入るだけでも自動で受け取ります。消えずに合わさります）。</p>`}${mbGreetBox(rows)}
  <div class="mbtbl">${mbOrder(rows).map(([r,i])=>mbShow(r)?`<div class="mbrow ${r.used?'used':''}"><div class="mbn">${h(r.name)}<span class="small muted">${r.out?'🚪 退会 '+h(fmtTs(r.out))+(r.used?'（登録 '+h(fmtTs(r.used))+'）':''):r.used?'✅ 登録 '+h(fmtTs(r.used)):(mbNoCode(r)?h(r.memo):'まだ')}</span>${mbNoCode(r)&&r.code?`<button class="mini" data-act="mbunmark" data-n="${h(r.name)}">↩ 使用中を取り消す</button>`:''}<span class="mbed">${!r.used&&!r.out&&mbOrphans().length&&(!mbGreet(r.name)||(!mbSt(r.name).plan&&mbOrphans().some(k=>Object.keys(S.mbSend||{}).some(x=>mbNz(x)===k&&(S.mbSend[x]||{}).plan))))?`<button class="mini on" data-act="mbinh" data-n="${h(r.name)}">🔁 前の名前から引き継ぐ</button>`:''}<button class="mini" data-act="mbedit" data-n="${h(r.name)}">✏️ 直す</button><button class="mini del" data-act="mbdel" data-n="${h(r.name)}">削除</button></span></div><div class="mbc">${h(r.code||'―')}</div>${mbRowBtns(r,i)}${mbSendBtns(r)}</div>`:'').join('')}</div>
  ${cardOnlyBox()}
  <form class="sec" data-form="mbadd"><h3>＋ お名前を足す</h3><div class="f"><input name="name" required placeholder="例：山田花子" aria-label="足すお名前"></div><div class="btns"><button class="btn" type="submit">名簿に足す</button></div><p class="small muted">足すと、4けたのコードが自動で付きます。下の名前が後で分かったら、受付の表の「名簿」で書き直してください（コードはそのまま使えます）。</p></form>
  <div class="sec"><h3>⏳ 順番待ち（${mc}人）</h3><p class="small muted" style="margin:0 0 6px">枠が空いたら、上から順にお声がけします。「枠に入れる」を押すと名簿に移り、コードが付きます。</p>
  ${(FB.machi||[]).map((m,i)=>`<div class="mbrow"><div class="mbn">${i+1}. ${h(m.name)}<span class="small muted">${m.memo?h(m.memo)+'・':''}${m.at?h(fmtTs(m.at)):''}</span></div><div class="mbb"><button class="mini" data-act="mcmove" data-i="${i}">➡ 枠に入れる</button><button class="mini" data-act="mcedit" data-i="${i}">✏️ 直す</button><button class="mini del" data-act="mcdel" data-i="${i}">削除</button></div></div>`).join('')||'<p class="small muted">まだいません。</p>'}
  <form data-form="mcadd" style="margin-top:8px"><div class="f"><input name="name" required placeholder="お名前（例：山田花子）" aria-label="順番待ちに足すお名前"></div><div class="f"><input name="memo" placeholder="メモ（例：東野さんの奥さま）" aria-label="メモ"></div><div class="btns"><button class="btn" type="submit">順番待ちに足す</button></div></form></div>
  <div class="btns"><button class="btn plain" data-act="mbreload">名簿を読み直す 🔄</button></div>`;
}

/* 12/22 本人「LINEの文は1通目・2通目とどう分かれる？今回送る人・送った人に印を付けたい」
   → 送る順番（1〜4通目）を上に。行ごとに「今回送る／送らない」と「✅ 送った（日付）」。印はこのスマホの中（S.mbSend、バックアップにも入る） */
const MB_URL='https://bootin7627.github.io/bootin/';
/* 12/25夜 本人「入室が難関」→ その方専用のリンク。openExternalBrowser=1 でLINEの中でなくChrome・Safariで開く。k=個人コードで「○○様、ようこそ」→「はじめる」1回 */
const mbLink=r=>MB_URL+'?openExternalBrowser=1&k='+encodeURIComponent(r.code||'');
/* 12/25夜 本人「2回も3回も送りにくい人もいる。前の案内で登録しても通るように。1押しでコピーして再送できる文」 */
const MB_EASY=r=>`お手数をおかけしました。BOOTINに、もっとかんたんに入れるようにしました。\n下のリンクを押して「始める」を押すだけです（お名前やコードを入れる必要はありません）。\n${mbLink(r)}`;
const MB_AGAIN=r=>`BOOTINの入り方を、もっとかんたんにしました。\n下のリンクを押して「始める」を押すだけで使えます（お名前やコードを入れる必要はありません）。\n${mbLink(r)}`;
const mbSnsW=t=>t.replace('このLINEで聞いて','このメッセージで聞いて');
const MB_MSG={
 1:'メリークリスマス🎄\nhttps://bootin7627.github.io/bootin/xmas.html',
 /* 12/22 本人：カードだけの方には一言（ぶーちんのセリフなので「待っててね」1つに統一） */
 c2:'メリークリスマス🎄\nhttps://bootin7627.github.io/bootin/xmas.html?c=1\n4月1日の公開を、楽しみに待っててね。',
 2:'下のリンクを押して「始める」を押すだけで、僕が作っているアプリ（体験版）が使えます。お名前やコードを入れる必要はありません。\nウィルスや詐欺ではありません。心配なときは、開く前にこのLINEで聞いてください。\n100人限定なので、広めるのはご遠慮ください。\n'+MB_URL+'?openExternalBrowser=1'};
/* 12/23 本人：押し間違いの「すでに使用中（コード不要）」を、このスマホの中で取り消す（表は変えない。コードはそのまま使える） */
function mbNoCode(r){ return /コード不要/.test(r.memo||'')&&!mbSt(r.name).unmark; }
/* 12/23 本人「体験版・カードだけの印がまた外れた」→ 印（S.mbSend）・あいさつ（S.mbGreet）・カードだけの一覧（S.cardOnly）は、
   ふだんのデータとは別の小さな保存先（localStorage 'bootin.mb' ＋ IndexedDB 'mb'）にも書き、名簿を開くたびにそこから読む。
   ほかのタブの古い保存や、大きなデータの保存の失敗で上書きされても、印は消えない */
const MB_KEY='bootin.mb';
function mbSave(){ mbSaveLocal(); mbCloudPut(); }
function mbSaveLocal(){ save(); try{ const o=JSON.stringify({mbSend:S.mbSend||{},mbGreet:S.mbGreet||{},cardOnly:S.cardOnly||[],t:Date.now()}); localStorage.setItem(MB_KEY,o); if(typeof ddbPut==='function') ddbPut('mb',o).catch(()=>{}); }catch(e){} }
function mbSync(){ try{ const j=JSON.parse(localStorage.getItem(MB_KEY)||'null'); if(j){ S.mbSend=j.mbSend||{}; S.mbGreet=j.mbGreet||{}; S.cardOnly=j.cardOnly||[]; return; } }catch(e){}
  if(!FB.mbIdb&&typeof ddbGet==='function'){ FB.mbIdb=1; ddbGet('mb').then(v=>{ if(v&&!localStorage.getItem(MB_KEY)){ localStorage.setItem(MB_KEY,v); render(); } }).catch(()=>{}); } }
window.addEventListener('storage',ev=>{ if(ev.key===MB_KEY&&typeof cur==='function'&&cur()==='room'&&!document.querySelector('.sheet-bg')) render(); });
function mbSt(n){ S.mbSend=S.mbSend||{}; const st=S.mbSend[n]||{}; /* 12/22 前の印を引き継ぐ：今回送る→体験版、今回は送らない→カードだけ（本人の意図） */
  if(st.plan==='send') st.plan='trial'; else if(st.plan==='skip') st.plan='card'; return st; }
function mbShow(r){ const f=UI.mbFilter||'all', st=mbSt(r.name); if(f==='trial') return st.plan==='trial'; if(f==='card') return st.plan==='card'; if(f==='yet') return (st.plan==='trial'||st.plan==='card')&&!st.sent; if(f==='noreg') return st.plan==='trial'&&!r.used&&!r.out&&!mbNoCode(r); return true; }
function mbSendBtns(r){ if(r.out||r.used) return ''; const st=mbSt(r.name), n=h(r.name), b=(v,t)=>`<button class="mini ${st.plan===v?'on':''}" data-act="mbplan" data-n="${n}" data-v="${v}">${t}</button>`;
  return `<div class="mbsend">${b('trial','📱 体験版を送る')}${b('card','🎄 カードだけ')}${b('none','送らない')}${st.plan==='trial'?`<button class="mini ${st.sns?'on':''}" data-act="mbsnstog" data-n="${n}">${st.sns?'💬 SNSで送る（オン）':'💬 SNSで送る'}</button>`:''}${st.plan==='trial'||st.plan==='card'?`<button class="mini ${st.sent?'on':''}" data-act="mbsent" data-n="${n}">${st.sent?'✅ 送った '+h(fmtTs(st.sent)):'□ 送った'}</button>`:''}</div>`; }
function mbSendBox(rows){ const live=rows.filter(r=>!r.out&&!r.used); const P=r=>mbSt(r.name).plan; const nt=live.filter(r=>P(r)==='trial').length, nc=live.filter(r=>P(r)==='card').length, ny=live.filter(r=>(P(r)==='trial'||P(r)==='card')&&!mbSt(r.name).sent).length, f=UI.mbFilter||'all';
  const cp=k=>`<button class="mini" data-act="mbmsg" data-k="${k}">📋 ${k}通目の文をコピー</button>`;
  return `<details class="sec mbord" ${UI.mbOrd?'open':''}><summary><b>📨 LINEで送る順番（体験版の人は1・2通目、カードだけの人は下の「🎄 予告カードだけ送る方」の文1通）</b></summary><ol class="mbol">
   <li><b>1通目</b>（予告カード。カードだけの人もこれだけ送ります）：${cp(1)}</li>
   <li><b>2通目</b>（お一人ずつ違う文）：先に画像「BOOTIN_かんたん紹介.jpg」をLINEの「写真」から送り、続けて下の名簿のその方の行の「📋 2通目 体験版」を押して貼ります。<b>その方専用のリンク</b>が入っているので、押して「始める」だけで使えます。個人コードの文（3通目）は、もう送らなくて大丈夫です。</li></ol>
   <p class="small muted" style="margin:4px 0 0">コピーしたら、LINEのその方とのトークを開き、文を入れる欄を長押しして「貼り付け」→ 送信です。</p></details>
  <p class="small muted" style="margin:8px 0 4px">名簿の1人ずつに「📱 体験版を送る」「🎄 カードだけ」「送らない」のどれかを押し、送ったら「□ 送った」を押します。</p><div class="chips cwrap mbflt"><button class="chip" aria-pressed="${f==='all'}" data-act="mbflt" data-v="all">全員</button><button class="chip" aria-pressed="${f==='trial'}" data-act="mbflt" data-v="trial">📱 体験版を送る人（${nt}）</button><button class="chip" aria-pressed="${f==='card'}" data-act="mbflt" data-v="card">🎄 カードだけの人（${nc}）</button><button class="chip" aria-pressed="${f==='yet'}" data-act="mbflt" data-v="yet">まだ送っていない人（${ny}）</button><button class="chip" aria-pressed="${f==='noreg'}" data-act="mbflt" data-v="noreg">🔔 体験版を送ったのに未登録（${live.filter(r=>P(r)==='trial'&&!mbNoCode(r)).length}）</button></div>`; }
/* 12/23 本人：LINEでなくSNS（メッセージ）で送る人用。1通目カード・2通目体験版・3通目個人コードを1通ずつコピー。LINEの言葉は「メッセージ」に */
const MB_SNS2=MB_MSG[2].replace('このLINEで聞いて','このメッセージで聞いて');
function mbSnsText(r,k){ return k==='1'?mbFirst(r.name,'trial'):k==='2'?mbTwo(r,1):k==='L'?MB_EASY(r):k==='R'?MB_AGAIN(r):mbLine(r); }
function mbTwo(r,sns){ return (sns?MB_SNS2:MB_MSG[2]).replace(MB_URL+'?openExternalBrowser=1',mbLink(r)); }
/* 12/23 本人：人ごとの冒頭のあいさつ（本人のWordの文を貼って読み込む）。お名前と文はこのパソコン／スマホの中（S.mbGreet）だけに置き、公開の場所には出さない */
const mbNz=x=>String(x||'').replace(/[\s　]/g,'');
function mbGreet(name){ const G=S.mbGreet||{}; return G[mbNz(name)]||''; }
/* 12/23 本人「カードの人には、メリークリスマスの後に簡易メッセージ」→ カードだけの方は1人ずつ「ひとこと」（S.mbSend[名前].cm）を打てる。メリークリスマス🎄の次の行に入る */
/* 12/24 名前が変わった方：名簿にもカードだけの一覧にもない名前の、あいさつ・印・ひとこと（＝前の名前）を、その方の行の「🔁 前の名前から引き継ぐ」で移す */
function mbOrphans(){ const have=new Set((FB.meibo||[]).map(r=>mbNz(r.name)).concat((S.cardOnly||[]).map(x=>mbNz(x.name)))); const o=new Set(); Object.keys(S.mbGreet||{}).forEach(k=>{ if(!have.has(k)) o.add(k); }); Object.keys(S.mbSend||{}).forEach(k=>{ const st=S.mbSend[k]||{}; if(!have.has(mbNz(k))&&(st.plan||st.cm||st.sent)) o.add(mbNz(k)); }); return [...o]; }
function mbCm(name){ return ((S.mbSend||{})[name]||{}).cm||''; }
function mbFirst(name,plan){ const cm=plan==='card'?mbCm(name):''; const base=plan==='card'?(cm?MB_MSG.c2.replace('メリークリスマス🎄\n','メリークリスマス🎄\n'+cm+'\n'):MB_MSG.c2):MB_MSG[1], g=mbGreet(name); return g?g+'\n\n'+base:base; }
function mbCmBtn(name){ const cm=mbCm(name); return `<button class="mini" data-act="mbcm" data-n="${h(name)}">${cm?'✏️ ひとこと：'+h(cm.length>14?cm.slice(0,14)+'…':cm):'✏️ メリークリスマスの後のひとこと'}</button>`; }
function mbGreetParse(t){ const out={}; let cur=null, buf=[], stop=false;
  const flush=()=>{ if(cur){ const g=buf.join('\n').replace(/^\s+|\s+$/g,''); if(g) out[mbNz(cur)]=g; } };
  String(t).replace(/\r/g,'').split('\n').forEach(l=>{ const m=l.replace(/[\s　]/g,'').match(/^[「｢『]([^」｣』]{1,30})[」｣』]$/);
    if(m){ flush(); cur=m[1]; buf=[]; stop=false; return; }
    if(!cur||stop) return; if(/以下は共通の文章/.test(l)){ stop=true; return; } buf.push(l.replace(/\s+$/,'')); });
  flush(); return out; }
function mbGreetStat(rows){ const G=S.mbGreet||{}, n=Object.keys(G).length; const hit=rows.filter(r=>G[mbNz(r.name)]).length;
  return n?`<p class="small" style="margin:8px 0 4px;font-weight:700">✉️ あいさつ：${n}人分 読み込み済み（名簿で一致 ${hit}人）</p>`:`<p class="small" style="margin:8px 0 4px;font-weight:700;color:var(--warn)">✉️ あいさつは、まだ読み込んでいません（すぐ下の「✉️ 1通目の冒頭あいさつ」から）</p>`; }
function mbGreetBox(rows){ const G=S.mbGreet||{}, ks=Object.keys(G), inR=new Set(rows.map(r=>mbNz(r.name)).concat((S.cardOnly||[]).map(x=>mbNz(x.name)))), miss=ks.filter(k=>!inR.has(k));
  return `<details class="sec" ${UI.mbGOpen?'open':''}><summary><b>✉️ 1通目の冒頭あいさつ（人ごと）${ks.length?`：${ks.length}人分 読み込み済み`:''}</b></summary>
  <p class="small muted" style="margin:6px 0">あいさつを書いたWordを開き、Ctrl＋A（全部選ぶ）→ Ctrl＋C（コピー）。下の枠に貼り付けて「読み込む」を押します。「」のお名前ごとに分け、「以下は共通の文章になります。」より後は使いません。文はこの機械の中だけに残ります。</p>
  <textarea id="mbgIn" rows="4" style="width:100%" placeholder="ここに貼り付け"></textarea>
  <div class="btns"><button class="btn" data-act="mbgload">読み込む</button>${ks.length?'<button class="btn plain" data-act="mbgall">読み込んだ方を全員「📱 体験版を送る」にする</button>':''}${ks.length?'<button class="btn plain" data-act="mbgclear">読み込んだ文を消す</button>':''}</div>
  ${ks.length?`<p class="small" style="margin:6px 0 0">名簿のその方の行の「📋 1通目 カード（あいさつ付き）」で、あいさつが頭に付きます。</p>`:''}
  ${miss.length?`<div class="small" style="margin-top:8px"><b>名簿にも「カードだけ」の一覧にもいない方（${miss.length}人）</b>：体験版を送る方なら、押すと名簿に足してコードが付きます（カードだけの方は、下の「🎄 予告カードだけ送る方」で足してください）。<div class="chips cwrap" style="margin-top:4px">${miss.map(k=>`<button class="chip" data-act="mbgadd" data-n="${h(k)}">＋ ${h(k)}</button>`).join('')}</div><div style="margin-top:6px">名前が変わった方（結婚など）は、こちらで付け替え：</div><div class="chips cwrap" style="margin-top:4px">${miss.map(k=>`<button class="chip" data-act="mbgmv" data-n="${h(k)}">🔁 ${h(k)} → 名簿の別の名前へ</button>`).join('')}</div></div>`:''}</details>`; }
/* 12/23 本人「1通目はどこをコピー？」→ 行ごとに番号つきで「1通目」「2通目」「3通目」を並べる（カードだけの方は1通目だけ）。あいさつを読み込んでいればその方の1通目の頭に付く。SNSで送る方は2通目がSNS用の言葉 */
function mbRowBtns(r,i){ if(!r.code||r.used||r.out||mbNoCode(r)) return ''; const st=mbSt(r.name), n=h(r.name), g=mbGreet(r.name)?'（あいさつ付き）':'';
  const b=(k,t)=>`<button class="mini mbnum" data-act="mbnum" data-i="${i}" data-k="${k}">📋 ${t}</button>`;
  const ez=`<div class="mbb mbre"><span class="small" style="width:100%;font-weight:700">🔁 送り直すとき（押すとコピー→LINEに貼るだけ）</span><button class="mini mbnum" data-act="mbnum" data-i="${i}" data-k="L">🆘 入れなかった方へ</button><button class="mini mbnum" data-act="mbnum" data-i="${i}" data-k="R">📨 入り方がかんたんに（再送）</button></div>`;
  if(st.plan==='card') return `<div class="mbb">${b('1','1通目 カード'+g)}${mbCmBtn(r.name)}${b('2','📱 体験したい方へ：体験版の案内（これ1通でOK）')}</div>`;
  const sn=st.sns?'（SNS用）':'';
  if(st.plan==='trial') return `<div class="mbb">${st.sns?`<div class="small" style="width:100%;font-weight:700">💬 この方はSNSで送ります（下の3つの文はSNS用）</div>`:''}${b('1','1通目 カード'+g+sn)}${b('2','2通目 体験版（その方専用のリンク入り）'+sn)}${b('3','（予備）個人コードの文'+sn)}</div>${ez}<div class="mbb mbsub"><button class="mini" data-act="mbcopy" data-i="${i}" data-f="code">コードだけ</button><button class="mini" data-act="mbmark" data-i="${i}">✅ 使用中にする</button></div>`;
  return `<div class="mbb"><button class="mini" data-act="mbcopy" data-i="${i}" data-f="code">📋 コード</button><button class="mini" data-act="mbcopy" data-i="${i}" data-f="line">📋 LINEの文</button><button class="mini" data-act="mbmark" data-i="${i}">✅ 使用中にする</button></div>`; }
function mbCopyText(t,msg){ (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(msg)).catch(()=>sheet('コピーできませんでした',`<p>下の文を長押しして選んでください。</p><textarea style="width:100%;min-height:200px">${h(t)}</textarea>`)); }
Object.assign(ACTS,{
  /* 12/23 本人：SNSで送る人だけ。押した行にだけ「📋 SNS用の文」を出す（ふだんはオフ） */
  mbunmark:el=>{ const n=el.dataset.n; S.mbSend=S.mbSend||{}; const st=S.mbSend[n]=S.mbSend[n]||{}; st.unmark=1; mbSave(); render(); toast('使用中を取り消しました'); },
  mbpush:()=>{ mbPush(); },
  mbpull:()=>{ S.set.mbPulled=0; toast('受け取っています…'); roomLoad().then(()=>{ if(!S.set.mbPulled) toast('まだ届いていません。印を付けた方の機械で「☁️ この機械の印を、もう一方へ送る」を押してください'); }); },
  mbgout:()=>{ const o={mbSend:S.mbSend||{},mbGreet:S.mbGreet||{},cardOnly:S.cardOnly||[]}; mbCopyText('BOOTIN名簿の控え'+JSON.stringify(o),'控えをコピーしました。LINEの自分あて（Keepメモ等）に貼って送り、スマホでそれをコピー→この枠に貼って「読み込む」'); },
  mbgload:()=>{ const t=(document.getElementById('mbgIn')||{}).value||''; UI.mbGOpen=1;
    const k=t.indexOf('BOOTIN名簿の控え'); if(k>=0){ try{ const j=JSON.parse(t.slice(k+'BOOTIN名簿の控え'.length).trim()); mbMerge(j); mbSave(); render(); toast('✅ パソコンの印・あいさつ・ひとことを取り込みました'); }catch(e){ toast('控えが途中で切れているようです。もう一度コピーして貼ってください'); } return; }
    const g=mbGreetParse(t); const n=Object.keys(g).length; UI.mbGOpen=1; if(!n){ toast('読み込めませんでした。「」のお名前の行があるか確かめてください'); return; } S.mbGreet={...(S.mbGreet||{}),...g}; mbSave(); render(); toast(n+'人分のあいさつを読み込みました'); },
  mbgall:()=>{ const G=S.mbGreet||{}; let n=0; (FB.meibo||[]).forEach(r=>{ if(r.used||r.out||!G[mbNz(r.name)]) return; const st=mbSt(r.name); if(st.plan) return; S.mbSend[r.name]={...st,plan:'trial'}; n++; }); mbSave(); render(); toast(n+'人を「体験版を送る」にしました（もう選んである方はそのまま）'); },
  mbcm:el=>{ const n=el.dataset.n; sheet('✏️ '+h(n)+'さんへのひとこと',`<form data-form="mbcm" data-n="${h(n)}"><p class="small muted" style="margin:0 0 6px">カードの文の「メリークリスマス🎄」のすぐ下に入ります。空にして登録すると、ひとことなしに戻ります。</p><textarea name="cm" class="search" style="min-height:90px" placeholder="例：今年もお世話になりました！">${h(mbCm(n))}</textarea><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  mbgclear:()=>{ S.mbGreet={}; mbSave(); render(); toast('読み込んだ文を消しました'); },
  mbgmv:el=>{ const k=el.dataset.n, G=S.mbGreet||{}; const cand=(FB.meibo||[]).filter(r=>!r.used&&!r.out&&!G[mbNz(r.name)]).map(r=>r.name).concat((S.cardOnly||[]).map(x=>x.name).filter(n=>!G[mbNz(n)]));
    sheet('🔁 '+h(k)+'様のあいさつ・印を付け替え',`<p class="small" style="margin:0 0 8px">新しいお名前を押してください（あいさつ・印・ひとことが移ります）。</p><div class="chips cwrap">${cand.map(n=>`<button class="chip" data-act="mbgmv2" data-o="${h(k)}" data-n="${h(n)}">${h(n)}</button>`).join('')||'<span class="small muted">あいさつのない名簿の方がいません</span>'}</div>`); },
  mbgmv2:el=>{ const o=el.dataset.o, n=el.dataset.n, G=S.mbGreet||{}; G[mbNz(n)]=G[o]; delete G[o]; S.mbGreet=G; const M=S.mbSend||{}; Object.keys(M).forEach(x=>{ if(mbNz(x)===o){ M[n]={...M[x],...(M[n]||{})}; if(x!==n) delete M[x]; } }); S.mbSend=M; mbSave(); document.querySelector('.sheet-bg')?.remove(); render(); toast('✅ '+n+'様に付け替えました'); },
  mbinh:el=>{ const n=el.dataset.n; sheet('🔁 '+h(n)+'様に引き継ぐ',`<p class="small" style="margin:0 0 8px">前のお名前を押してください。あいさつ・印・ひとことが${h(n)}様に移ります。</p><div class="chips cwrap">${mbOrphans().map(k=>`<button class="chip" data-act="mbinh2" data-o="${h(k)}" data-n="${h(n)}">${h(k)}</button>`).join('')}</div>`); },
  mbinh2:el=>{ const o=el.dataset.o, n=el.dataset.n, G=S.mbGreet||{}; if(G[o]){ if(!G[mbNz(n)]) G[mbNz(n)]=G[o]; delete G[o]; } S.mbGreet=G; const M=S.mbSend||{}; Object.keys(M).forEach(x=>{ if(mbNz(x)===o&&x!==n){ M[n]={...M[x],...(M[n]||{})}; delete M[x]; } }); S.mbSend=M; mbSave(); document.querySelector('.sheet-bg')?.remove(); render(); toast('✅ '+n+'様に引き継ぎました'); if((!G[mbNz(n)]||!(M[n]||{}).plan)&&mbOrphans().length) setTimeout(()=>{ ACTS.mbinh({dataset:{n}}); const q=document.querySelector('.sheet p'); if(q) q.innerHTML='続けて、'+(G[mbNz(n)]?'印':'あいさつ')+'の入っている前のお名前があれば押してください（なければ ✕ で閉じる）。'; },900); },
  mbedit:el=>{ const n=el.dataset.n; sheet('✏️ '+h(n)+'様のお名前を直す',`<form data-form="mbedit" data-n="${h(n)}"><p class="small muted" style="margin:0 0 6px">個人コード・あいさつ・印・ひとことは、そのまま引き継ぎます。ご本人は登録のとき新しいお名前を入れます。</p><input name="to" class="search" value="${h(n)}" aria-label="新しいお名前"><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  mbdel:el=>{ const n=el.dataset.n; askDel(`${h(n)}様を名簿から削除しますか？（個人コードも使えなくなります。登録済みの方のスマホのデータは消えません）`,()=>{ fbCall({a:'meiboDel',pass:FB.pass,name:n}).then(d=>{ if(d&&d.err){ throw new Error(d.err); } FB.meibo=d.rows||[]; toast('🗑 削除しました'); render(); }).catch(e=>toast(e.message==='a'?'受付の表の更新がまだです（今夜パソコンで1回だけ作業が要ります）。今はGoogleの「名簿」の行を消してください':'削除できませんでした。電波のよいところでもう一度')); }); },
  mbgadd:el=>{ const name=el.dataset.n; fbCall({a:'meiboAdd',pass:FB.pass,name}).then(d=>{FB.meibo=d.rows||[]; toast(name+'様を名簿に足しました'); render();}).catch(()=>toast('足せませんでした。電波のよいところでもう一度')); },
  mbgcopy2:el=>{ mbCopyText(mbFirst(el.dataset.n,'card'),'あいさつ付きのカードの文をコピーしました。LINEに貼りつけてください'); },
  mbgcopy:el=>{ const n=el.dataset.n; mbCopyText(mbFirst(n,mbSt(n).plan),'あいさつ付きの1通目をコピーしました。LINEに貼りつけてください'); },
  mbnum:el=>{ const r=(FB.meibo||[])[+el.dataset.i]; if(!r) return; const k=el.dataset.k, st=mbSt(r.name);
    const t=k==='1'?mbFirst(r.name,st.plan):k==='2'?mbTwo(r,st.sns):k==='L'?MB_EASY(r):k==='R'?MB_AGAIN(r):mbLine(r);
    /* 12/23 本人「押しても中が見えない」→ コピーした全文を画面に出して確かめられるように */
    const show=()=>sheet('📋 '+h(r.name)+'様の'+({L:'「入れなかった方へ」の文',R:'「入り方がかんたんに」の文'}[k]||(st.plan==='card'&&k==='2'?'体験版の案内':k+'通目')),`<p class="small" style="margin:0 0 6px">${k==='2'?'先に画像「かんたん紹介」を送ってから、':''}この文が${st.sns?'メッセージ':'LINE'}に貼れる状態です（コピー済み）。</p><textarea readonly style="width:100%;min-height:220px;font-size:.95rem">${h(t)}</textarea>${k==='1'&&st.plan!=='none'&&!mbGreet(r.name)?'<p class="small" style="color:var(--warn);margin:6px 0 0">この方のあいさつは読み込まれていません。</p>':''}<div class="btns"><button class="btn plain" data-act="closesheet">閉じる</button></div>`);
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(show).catch(()=>sheet('コピーできませんでした',`<p>下の文を長押しして選んでください。</p><textarea style="width:100%;min-height:220px">${h(t)}</textarea>`)); },
  mbsnstog:el=>{ const n=el.dataset.n; S.mbSend=S.mbSend||{}; const st=S.mbSend[n]=S.mbSend[n]||{}; st.sns=!st.sns; mbSave(); render(); },
  mbsns:el=>{ const i=+el.dataset.i, r=(FB.meibo||[])[i]; if(!r) return; const b=(k,t)=>`<button class="btn plain" style="width:100%;margin:4px 0" data-act="mbsnsc" data-i="${i}" data-k="${k}">${t}</button>`;
    sheet('📋 SNS用の文（'+h(r.name)+'様）',`<p class="small muted" style="margin:0 0 6px">SNSのメッセージで、上から順に1通ずつ送ります。押すとコピーされるので、相手とのメッセージ欄に貼り付けて送信してください。</p>${b('1','① 1通目 クリスマスカード')}<p class="small muted" style="margin:6px 0 0">② の前に、画像「かんたん紹介」を送れるSNSなら先に送ってください。</p>${b('2','② 2通目 体験版のリンク')}${b('3','③ 3通目 個人コード')}`); },
  mbsnsc:el=>{ const r=(FB.meibo||[])[+el.dataset.i]; if(!r) return; const k=el.dataset.k; mbCopyText(mbSnsText(r,k),k+'通目の文をコピーしました。メッセージに貼りつけてください'); },
  mbmsg:el=>{ UI.mbOrd=1; const k=el.dataset.k; mbCopyText(MB_MSG[k],(k[0]==='c'?'カードの文':k+'通目の文')+'をコピーしました。LINEに貼りつけてください'); },
  mbplan:el=>{ const n=el.dataset.n, st=mbSt(n); S.mbSend[n]={...st,plan:st.plan===el.dataset.v?'':el.dataset.v}; if(S.mbSend[n].plan==='none') S.mbSend[n].sent=0; mbSave(); render(); },
  mbsent:el=>{ const n=el.dataset.n, st=mbSt(n); S.mbSend[n]={...st,sent:st.sent?0:Date.now()}; mbSave(); render(); },
  mbflt:el=>{ UI.mbFilter=el.dataset.v; UI.mbOrd2=null; render(); }
});

/* 12/22 本人「カードだけ送る人と体験版に入れる人を分けないと」→ カードだけの人は名簿（受付の表・100人枠）に入れず、このスマホの中だけの一覧（S.cardOnly） */
function cardOnlyBox(){ const L=S.cardOnly||[]; const R=(FB.meibo||[]).filter(r=>!r.out&&!r.used&&mbSt(r.name).plan==='card');
  const nd=L.filter(x=>x.sent).length+R.filter(r=>mbSt(r.name).sent).length, n=L.length+R.length;
  return `<details class="sec mbcard" ${UI.coOpen?'open':''}><summary><b>🎄 予告カードだけ送る方（${n}人・送った ${nd}人）</b></summary>
  <p class="small muted" style="margin:6px 0">名簿で「🎄 カードだけ」を押した方は、ここにも自動で出ます。名簿にいない方は、下で名前を足せます（名簿・個人コード・100人の枠には入りません）。送るのは予告カード1通だけです。</p>
  <div class="btns"><button class="btn plain" data-act="mbmsg" data-k="c2">📋 予告カードの文をコピー</button></div>
  ${R.map(r=>{const st=mbSt(r.name);return `<div class="mbrow"><div class="mbn">${h(r.name)}<span class="small muted">名簿の方</span></div><div class="mbsend"><button class="mini ${st.sent?'on':''}" data-act="mbsent" data-n="${h(r.name)}">${st.sent?'✅ 送った '+h(fmtTs(st.sent)):'□ 送った'}</button></div></div>`;}).join('')}
  ${L.map((x,i)=>`<div class="mbrow"><div class="mbn">${h(x.name)}</div><div class="mbsend"><button class="mini on" data-act="mbgcopy2" data-n="${h(x.name)}">📋 1通目 カード${mbGreet(x.name)?'（あいさつ付き）':''}</button>${mbCmBtn(x.name)}<button class="mini ${x.sent?'on':''}" data-act="cosent" data-i="${i}">${x.sent?'✅ 送った '+h(fmtTs(x.sent)):'□ 送った'}</button><button class="mini del" data-act="codel" data-i="${i}">削除</button></div></div>`).join('')}
  <form data-form="coadd" style="margin-top:8px"><div class="f"><input name="name" required placeholder="名簿にいない方のお名前" aria-label="カードだけ送る方のお名前"></div><div class="btns"><button class="btn" type="submit">＋ 足す</button></div></form></details>`; }
Object.assign(ACTS,{
  cosent:el=>{ const x=(S.cardOnly||[])[+el.dataset.i]; if(!x) return; x.sent=x.sent?0:Date.now(); mbSave(); render(); },
  codel:el=>{ const L=S.cardOnly||[], x=L[+el.dataset.i]; if(!x) return; askDel(`${h(x.name)}さんを「カードだけ送る方」から外しますか？`,()=>{ L.splice(+el.dataset.i,1); mbSave(); toast('🗑 削除しました'); render(); }); }
});
FORMS.mbcm=(f,fd)=>{ const n=f.dataset.n, cm=String(fd.get('cm')||'').replace(/\s+$/,'').replace(/^\s+/,''); S.mbSend=S.mbSend||{}; S.mbSend[n]={...(S.mbSend[n]||{}),cm}; mbSave(); document.querySelector('.sheet-bg')?.remove(); render(); toast(cm?'✅ ひとことを登録しました':'ひとことを外しました'); };
FORMS.mbedit=(f,fd)=>{ const o=f.dataset.n, to=String(fd.get('to')||'').trim(); if(!to||to===o){ document.querySelector('.sheet-bg')?.remove(); return; }
  fbCall({a:'meiboEdit',pass:FB.pass,name:o,to}).then(d=>{ if(d&&d.err) throw new Error(d.err); FB.meibo=d.rows||[];
    const G=S.mbGreet||{}; if(G[mbNz(o)]&&!G[mbNz(to)]){ G[mbNz(to)]=G[mbNz(o)]; delete G[mbNz(o)]; } const M=S.mbSend||{}; Object.keys(M).forEach(x=>{ if(mbNz(x)===mbNz(o)&&x!==to){ M[to]={...M[x],...(M[to]||{})}; delete M[x]; } }); S.mbGreet=G; S.mbSend=M; mbSave();
    document.querySelector('.sheet-bg')?.remove(); render(); toast('✅ '+to+'様に直しました'); })
  .catch(e=>toast(e.message==='a'?'受付の表の更新がまだです（今夜パソコンで1回だけ作業が要ります）。今はGoogleの「名簿」でお名前を書き直してください':'直せませんでした。電波のよいところでもう一度')); };
FORMS.coadd=(f,fd)=>{ const name=String(fd.get('name')||'').trim(); if(!name) return; S.cardOnly=S.cardOnly||[]; S.cardOnly.push({name,at:Date.now()}); UI.coOpen=1; mbSave(); toast('✅ 足しました'); render(); };

/* 12/22 本人「今回送る人を上に」→ ①体験版（未送信→送った）②カードだけ ③印なし ④送らない ⑤登録済み・退会。
   押した瞬間に行が動かないよう、並びは絞り込み・読み直し・開き直しのときに決める（UI.mbOrd2） */
function mbRank(r){ if(r.out||r.used) return 9; const st=mbSt(r.name); return st.plan==='trial'?(st.sent?1:0):st.plan==='card'?(st.sent?3:2):st.plan==='none'?5:4; }
function mbOrder(rows){ const key=rows.map(r=>r.name).join('|'); if(!UI.mbOrd2||UI.mbOrd2.key!==key){ UI.mbOrd2={key,ix:rows.map((r,i)=>i).sort((a,b)=>mbRank(rows[a])-mbRank(rows[b])||a-b)}; }
  return UI.mbOrd2.ix.filter(i=>rows[i]).map(i=>[rows[i],i]); }
function mbLine(r){ return `${r.name}様の個人コードは「${r.code}」です。\n上のリンクを押すと「${r.name} 様、ようこそ」と出ます。「はじめる」を押すだけで使えます（コードは自動で入ります）。\nもし個人コードを聞かれたら、この4けたを入れてください。\nこのコードは${r.name}様だけにお送りしたもので、一度使うと、ほかの方は使えなくなります。お子さんなどが先に試すと、${r.name}様ご本人が入れなくなってしまいますので、必ずご本人が最初に入れてください。\nご家族・お友達の紹介登録は、4月1日の公開からになります（100人の枠に空きがある範囲で）。`; }
Object.assign(ACTS,{
  roomtab:el=>{ UI.roomTab=el.dataset.k; UI.mbOrd2=null; render(); },
  mbreload:()=>{ FB.meibo=null; UI.mbOrd2=null; render(); },
  mcmove:el=>{ const m=(FB.machi||[])[+el.dataset.i]; if(!m) return; fbCall({a:'machiMove',pass:FB.pass,name:m.name}).then(d=>{FB.meibo=d.rows||[];FB.machi=d.machi||[]; toast('✅ 名簿に入れました（コードが付きました）'); render();}).catch(()=>toast('できませんでした。受付の台本が新しい版か確かめてください')); },
  mcedit:el=>{ const i=+el.dataset.i, m=(FB.machi||[])[i]; if(!m) return; sheet('✏️ 順番待ちを直す',`<form data-form="mcedit" data-i="${i}"><div class="f"><label>お名前</label><input name="name" class="search" value="${h(m.name)}"></div><div class="f"><label>メモ</label><input name="memo" class="search" value="${h(m.memo||'')}"></div><p class="small muted" style="margin:4px 0">※直すと順番待ちのいちばん後ろになります。</p><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  mcdel:el=>{ const m=(FB.machi||[])[+el.dataset.i]; if(!m) return; askDel(`${h(m.name)}さんを順番待ちから外しますか？`,()=>fbCall({a:'machiDel',pass:FB.pass,name:m.name}).then(d=>{FB.meibo=d.rows||[];FB.machi=d.machi||[]; toast('🗑 外しました'); render();}).catch(()=>toast('できませんでした'))); },
  /* 12/23 本人が押し間違えた→押す前に確かめる（取り消しは受付の表のE列を消す） */
  mbmark:el=>{ const i=+el.dataset.i, r=(FB.meibo||[])[i]; if(!r) return; sheet('✅ 使用中にしますか？',`<div class="emconf"><p class="emq">${h(r.name)}様を「すでに使用中（コード不要）」にしますか？</p><p class="small muted" style="margin:-6px 0 14px">すでにBOOTINを使っている方にだけ使います。これから体験版を送る方には押さないでください。</p><div class="btns" style="justify-content:center"><button class="btn big" data-act="mbmarkyes" data-i="${i}">使用中にする</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`); },
  mbmarkyes:el=>{ $('.sheet-bg')?.remove(); const r=(FB.meibo||[])[+el.dataset.i]; if(!r) return; fbCall({a:'meiboMark',pass:FB.pass,name:r.name}).then(d=>{FB.meibo=d.rows||[]; toast('✅ 使用中にしました'); render();}).catch(()=>toast('できませんでした。受付の台本が新しい版か確かめてください')); },
  mbcopy:el=>{ const r=(FB.meibo||[])[+el.dataset.i]; if(!r) return; const t=el.dataset.f==='code'?r.code:mbLine(r);
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(el.dataset.f==='code'?'コードをコピーしました':'LINEの文をコピーしました。LINEに貼りつけてください')).catch(()=>sheet('コピーできませんでした',`<p>下の文を長押しして選んでください。</p><textarea rows="6" style="width:100%">${h(t)}</textarea>`)); }
});
FORMS.mcedit=(f,fd)=>{ const m=(FB.machi||[])[+f.dataset.i]; if(!m) return; const name=String(fd.get('name')||'').trim(), memo=String(fd.get('memo')||'').trim(); if(!name) return;
  if(name===m.name&&memo===(m.memo||'')){ document.querySelector('.sheet-bg')?.remove(); return; }
  fbCall({a:'machiDel',pass:FB.pass,name:m.name}).then(()=>fbCall({a:'machiAdd',pass:FB.pass,name,memo})).then(d=>{FB.meibo=d.rows||[];FB.machi=d.machi||[]; document.querySelector('.sheet-bg')?.remove(); toast('✅ 直しました'); render();}).catch(()=>toast('直せませんでした。電波のよいところでもう一度')); };
FORMS.mcadd=(f,fd)=>{ const name=String(fd.get('name')||'').trim(); if(!name) return; fbCall({a:'machiAdd',pass:FB.pass,name,memo:String(fd.get('memo')||'')}).then(d=>{FB.meibo=d.rows||[];FB.machi=d.machi||[]; toast('✅ 順番待ちに足しました'); render();}).catch(()=>toast('足せませんでした。受付の台本が新しい版か確かめてください')); };
FORMS.mbadd=(f,fd)=>{ const name=String(fd.get('name')||'').trim(); if(!name) return; fbCall({a:'meiboAdd',pass:FB.pass,name}).then(d=>{FB.meibo=d.rows||[]; toast('名簿に足しました'); render();}).catch(()=>toast('足せませんでした。電波のよいところでもう一度')); };

/* ===== 12/19 退会（枠をゆずる）。本人 12/18：100人枠なので、あまり使わない方は気兼ねなく退会して枠をゆずってほしい =====
   ①先にバックアップを案内 ②確かめを2回 ③受付の名簿に「退会日」を記録（その個人コードは使えなくなり、枠が空く）
   ④このスマホのデータを消す。受付に届かないとき（電波がない等）は消さない */
function vTaikai(){
  const r=S.set.reg||{};
  return sub(S.set.mode==='elder'?'🚪 退会':'退会（枠をゆずる）',`<div class="sec" style="line-height:1.75">${S.set.mode==='elder'?'<h3 style="margin:0 0 6px">枠をゆずる</h3>':''}
    <p style="margin:0 0 8px">BOOTINは、無料でお使いいただけるのが原則100人までです。「あまり使わないな」と思った方は、遠慮なく退会して、必要としている方へ枠をおゆずりください。</p>
    <p style="margin:0 0 8px">退会すると、<b>このスマホの中のBOOTINのデータ（予定・メモ・写真など）はすべて消えます。</b>あとで見返したいものがあれば、先にバックアップを取ってください。</p>
    <div class="btns"><button class="btn plain big" type="button" data-act="bkgo">💾 先にバックアップを取る</button></div>
  </div>
  <div class="sec"><div class="btns"><button class="btn big red" type="button" data-act="taikai1">退会する</button></div>
  <p class="small muted" style="margin:6px 0 0">${r.name?h(r.name)+' さんの登録を外します。':''}退会したあと、もう一度使いたくなったときは、藤原にご連絡ください（空きがあればご案内します）。</p></div>`,{crumb:'設定・機能 › 使い方・お問い合わせ'});
}
async function taikaiWipe(){
  SAVE_OFF=true; clearTimeout(saveTm);
  try{ Object.keys(localStorage).filter(k=>k.startsWith('bootin')).forEach(k=>localStorage.removeItem(k)); }catch(e){}
  try{ const db=await ddb(); db.close(); }catch(e){}
  try{ indexedDB.deleteDatabase('bootin-data'); }catch(e){}
}
Object.assign(ACTS,{
  taikai1:()=>sheet('退会の確認',`<div class="emconf"><p class="emq">本当に退会しますか？</p><p class="small muted" style="margin:-6px 0 14px">このスマホのBOOTINのデータはすべて消え、元に戻せません。</p>
    <div class="btns" style="justify-content:center"><button class="btn big red" data-act="taikai2">はい、退会する</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`),
  taikai2:()=>sheet('最後の確認',`<div class="emconf"><p class="emq">枠をゆずって、退会します。<br>よろしいですか？</p>
    <div class="btns" style="justify-content:center"><button class="btn big red" data-act="taikai3">退会する</button><button class="btn plain big" data-act="closesheet">やめる</button></div></div>`),
  taikai3:async()=>{ $('.sheet-bg')?.remove(); toast('受付に知らせています…');
    try{ const d=await fbCall({a:'taikai',uid:fbId(),name:(S.set.reg||{}).name||''}); if(!d||!d.ok) throw new Error(d&&d.err||'x'); }
    catch(e){ sheet('退会できませんでした',`<p>受付に届きませんでした。電波のよい所で、もう一度お試しください。<br>データは消していません。</p><div class="btns"><button class="btn big" data-act="closesheet">とじる</button></div>`); return; }
    await taikaiWipe();
    document.body.innerHTML=`<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;line-height:1.8;font-size:1.1rem"><img src="${BOO_F}" alt="" style="width:120px"><p><b>退会しました。</b><br>枠をゆずってくださり、ありがとうございました。<br>またいつか、どこかで。</p><p class="small" style="color:#666">ホーム画面のBOOTINのアイコンは、長押しして「削除」（またはアンインストール）で消せます。</p></div>`; }
});
