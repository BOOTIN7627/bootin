/* ✉️ メッセージの事前準備（本人 1/2「LINEで送れる形のものを事前に用意」「誕生日だけでなく記念日や何でも」台帳203）
   誕生日（人物帳・家族）・記念日（S.annivs）はそのまま使い、それ以外の好きな日は S.msgDays。
   文と絵は S.bdMsgs に相手ごとに1つ。端末の中だけ。当日の1日のカードから、押してLINEなどで送る。
   先々「BOOTINで送る」は bdSheet のボタンに足す。 */
const bdPerson=x=>x.p||S.people.find(p=>famKey(p.name)===famKey(x.name))||null;
const bdKey=x=>{ const p=bdPerson(x); return p?p.id:'f:'+famKey(x.name); };
const bdRec=k=>(S.bdMsgs||{})[k]||{};
/* 絵は BOOTIN の自分のキャラだけ */
const BD_STAMPS=[['boo_joy','ぶーちん'],['boo_fun','ぶーちん'],['en_joy','エンちん'],['eri_joy','チビえり'],['aya_joy','アーヤ'],['fa_joy','ファー'],['angie_joy','アンギエ'],['','絵なし']].filter(x=>!x[0]||CHARA_SVG[x[0]]);
/* その日の物。k=文の置き場、name=見出しの名前、head=画像の大きな字、text=初めの文 */
function bdOn(s){
  const md=s.slice(5);
  const bd=itemsOn(s,'home','day').flatMap(it=>it.k==='bd'&&!it.nocard?[{name:it.p.name,p:it.p}]:it.k==='an'&&it.a.go==='family'&&!it.a.nocard?[{name:it.a.name.replace(/さんの誕生日$/,''),p:null}]:[])
    .map(x=>({k:bdKey(x),name:x.name+'さん',head:'お誕生日おめでとう',text:x.name+'さん、お誕生日おめでとうございます。\n健やかで楽しい一年になりますように。',kind:'bd'}));
  const an=(S.annivs||[]).filter(a=>a.date&&a.date.slice(5)===md&&a.date<=s).map(a=>({k:'an:'+a.id,name:a.name,head:a.name,text:a.name+'ですね。\nいつもありがとう。',kind:'an'}));
  const day=(S.msgDays||[]).filter(d=>d.yearly?d.date.slice(5)===md:d.date===s).map(d=>({k:'d:'+d.id,name:d.to+'さん　'+d.title,head:d.title,text:d.to+'さんへ\n',kind:'day',id:d.id,to:d.to}));
  return [...bd,...an,...day];
}
/* 送った日＝送る画面で押した日（届いたかは分からない） */
const bdSent=(r,s)=>!!r.sent&&r.sent>=addDays(s,-7)&&r.sent<=addDays(s,1);
const bdDate=d=>(d.slice(0,4)===today().slice(0,4)?'':d.slice(0,4)+'年')+(+d.slice(5,7))+'月'+(+d.slice(8))+'日';
function bdMark(){ const to=UI.bdTo; if(!to) return; const d=today(); bdStore({sent:d});
  S.msgLog=S.msgLog||[]; if(!S.msgLog.some(x=>x.d===d&&x.k===to.k)) S.msgLog.unshift({id:uid(),d,k:to.k,name:to.name}); save(); }
const bdRow=(x,s,when)=>{ const r=bdRec(x.k), now=s===today();
  const note=bdSent(r,s)?'✅ 送った日：'+bdDate(r.sent):r.t?(now?'用意した文があります。押すと送れます':'✏️ 文は用意してあります'):(now?'押すと、文が出ます':'押すと、前もって文を用意できます');
  const plan=r.at&&r.occ===s&&!bdSent(r,s)?'⏰ 送る予定 '+bdAt(r.at):'';
  return `<button class="ev cdrow" data-act="bdopen" data-s="${s}" data-k="${h(x.k)}"><span class="tm">${x.kind==='bd'?'🎂':x.kind==='an'?'🎉':'✉️'}</span><span class="bd"><b>${h(when)}　${h(x.name)}</b><span>${plan||note}</span></span></button>`; };
const bdAt=v=>bdDate(v.slice(0,10))+' '+(+v.slice(11,13))+':'+v.slice(14,16);
function bdEve(s){ if(s!==today()||!dueOn('bdeve')) return '';
  /* 記念日は予定にも出るので、文を用意した物だけ */
  const rows=[[s,'今日'],[addDays(s,1),'明日']].map(([d,w])=>bdOn(d).filter(x=>x.kind!=='an'||bdRec(x.k).t).map(x=>bdRow(x,d,w)).join('')).join('');
  /* 送る日を別の日にした物は、その日にも出す */
  const due=Object.entries(S.bdMsgs||{}).filter(([k,r])=>r.at&&r.at.slice(0,10)===s&&r.occ!==s&&r.occ!==addDays(s,1)).map(([k,r])=>{ const x=bdOn(r.occ).find(y=>y.k===k); return x?bdRow(x,r.occ,'今日送る'):''; }).join('');
  const all=rows+due;
  return all?`<div class="sec daydue bdeve"><h3>✉️ お祝い・メッセージ</h3><div class="evs cdrows">${all}</div></div>`:''; }
/* 画像カード */
const bdImg=src=>new Promise(ok=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=src; });
const bdLines=(g,t,w)=>String(t).split('\n').flatMap(p=>{ const out=[]; let l=''; for(const c of p){ if(l&&g.measureText(l+c).width>w){ out.push(l); l=c; } else l+=c; } out.push(l); return out; });
async function bdCard(head,text,stamp){
  const W=1080, cv=document.createElement('canvas'), g=cv.getContext('2d'), pic=stamp&&CHARA_SVG[stamp]?await bdImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(CHARA_SVG[stamp].replace('<svg ','<svg width="440" height="440" '))):null;
  cv.width=W; cv.height=10; g.font='40px sans-serif'; const lines=bdLines(g,text.trim(),960);
  const top=pic?720:300, H=Math.max(W,top+lines.length*68+80); cv.height=H;
  g.fillStyle='#FFF8E1'; g.fillRect(0,0,W,H); g.strokeStyle='#F5C400'; g.lineWidth=28; g.strokeRect(14,14,W-28,H-28);
  g.textAlign='center'; g.fillStyle='#D6457A';
  let fs=76; do{ g.font=`bold ${fs}px sans-serif`; fs-=4; }while(g.measureText(head).width>960&&fs>36); g.fillText(head,W/2,150);
  if(pic) g.drawImage(pic,(W-440)/2,200,440,440);
  g.fillStyle='#1E1A14'; g.font='40px sans-serif'; lines.forEach((l,i)=>g.fillText(l,W/2,top+i*68));
  return new Promise(ok=>cv.toBlob(ok,'image/png'));
}
const bdFile=blob=>new File([blob],'message.png',{type:'image/png'});
const bdCanShare=()=>{ try{ return !!(navigator.canShare&&navigator.canShare({files:[new File([''],'a.png',{type:'image/png'})]})); }catch(e){ return false; } };
let bdTimer=0;
function bdPreview(){ clearTimeout(bdTimer); bdTimer=setTimeout(async()=>{ const to=UI.bdTo, t=document.getElementById('bdtext'), im=document.getElementById('bdprev'); if(!to||!t||!im) return;
  const blob=await bdCard(to.head,t.value,to.stamp); if(!blob||UI.bdTo!==to) return; to.blob=blob; if(im.src) URL.revokeObjectURL(im.src); im.src=URL.createObjectURL(blob); },250); }
document.addEventListener('input',e=>{ if(e.target.id==='bdtext') bdPreview(); });
function bdSheet(x){
  document.querySelector('.sheet-bg')?.remove();
  const p=S.people.find(q=>q.id===x.k), tel=p&&((p.phones||[]).find(t=>t.num)||{}).num, mail=p&&(p.emails||[]).find(Boolean), r=bdRec(x.k);
  const occ=x.occ||today(), at=r.at&&r.at.slice(0,10)>=today()&&r.occ===occ?r.at:occ+'T09:00';
  UI.bdTo={...x,occ,tel:tel||'',mail:mail||'',stamp:r.stamp!=null?r.stamp:'boo_joy'};
  const share=bdCanShare();
  sheet('✉️ '+h(x.name),`<p class="small muted" style="margin-top:0">直して「登録する」と、当日の「1日のカード」に出ます。送るボタンを押すまで、何も送られません。</p><textarea id="bdtext" rows="4" style="width:100%">${h(r.t||x.text)}</textarea>
    <p class="small" style="margin:8px 0 4px"><b>絵をえらぶ</b></p><div class="bdstamps">${BD_STAMPS.map(([k,n])=>`<button type="button" data-act="bdstamp" data-v="${k}" aria-pressed="${UI.bdTo.stamp===k}" aria-label="${h(n)}">${k?CHARA_SVG[k]:'絵なし'}</button>`).join('')}</div>
    <img id="bdprev" class="bdprev" alt="送る画像の見本">
    <p class="small" id="bdsentnote">${r.sent?'✅ 送った日：'+bdDate(r.sent):''}</p>
    <div class="f"><label for="bdd">送る日と時間</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="date" id="bdd" value="${at.slice(0,10)}" style="flex:3;min-width:0">${timeSel('bdt',at.slice(11,16),'bdh')}</div></div>
    <div class="btns"><button class="btn w" data-act="bdsave">登録する</button></div>
    <div class="btns"><button class="btn plain w" data-act="bdcal">⏰ この時刻をGoogleカレンダーに入れる</button></div><p class="small muted" style="margin:0 0 8px">カレンダーの知らせで思い出せます。送るのはご自分で押します。</p>
    <div class="btns"><button class="btn w" data-act="bdsend" data-w="${share?'share':'down'}">${share?'🖼️ 絵つきで送る（LINEなど）':'🖼️ 絵を保存する'}</button></div>
    <div class="btns"><button class="btn plain" data-act="bdsend" data-w="line">文だけLINEで送る</button>${mail?'<button class="btn plain" data-act="bdsend" data-w="mail">メール</button>':''}${tel?'<button class="btn plain" data-act="bdsend" data-w="sms">ショートメール</button>':''}<button class="btn plain" data-act="bdsend" data-w="copy">📋 コピー</button></div>
    <details class="small" style="margin:8px 0"><summary><b>LINEの予約送信を使う（LINEの有料会員向け）</b></summary><p style="margin:6px 0">LINEの「予約メッセージ」は、LYPプレミアム（スタンダードかwith Netflix）の会員だけが使えます。文字だけで、絵は送れません。</p><ol style="margin:0 0 8px;padding-left:1.3em;line-height:1.8"><li>下のボタンで文をコピー</li><li>LINEで相手のトークを開き、文を貼る</li><li>送信ボタンを長押し →「予約メッセージ」</li><li>日と時間を選んで予約</li></ol><button class="btn plain" data-act="bdsend" data-w="copy">📋 文をコピー</button></details>
    <div class="btns">${x.kind==='day'?`<button class="btn plain" data-act="bddayedit" data-id="${x.id}">✏️ 日を直す</button><button class="btn plain delsoft" data-act="bddaydel" data-id="${x.id}">削除</button>`:r.t?'<button class="btn plain delsoft" data-act="bddel">削除</button>':''}<button class="btn plain" data-act="closesheet">閉じる</button></div>`);
  bdPreview();
}
const bdTime=()=>{ const h=(document.getElementById('bdh')||{}).value, m=(document.querySelector('[name=bdt_m]')||{}).value; return h?h+':'+(m||'00'):'09:00'; };
function bdStore(extra){ const to=UI.bdTo; if(!to) return; const t=(document.getElementById('bdtext')||{}).value||''; S.bdMsgs=S.bdMsgs||{}; const d=(document.getElementById('bdd')||{}).value, m=bdTime(); S.bdMsgs[to.k]={...bdRec(to.k),t,stamp:to.stamp,...(d?{at:d+'T'+m,occ:to.occ}:{}),...extra}; save(); }
/* 今日から2カ月先まで */
function vBdmsg(){
  const t=today(), rows=[];
  for(let i=0;i<=62;i++){ const s=addDays(t,i); for(const x of bdOn(s)) rows.push(bdRow(x,s,i===0?'今日':+s.slice(5,7)+'月'+(+s.slice(8))+'日')); }
  const d=(S.msgDays||[]).find(x=>x.id===UI.msgEdit)||{};
  const later=(S.msgDays||[]).filter(x=>!x.yearly&&x.date>addDays(t,62));
  return sub('✉️ メッセージの事前準備',`<div class="sec"><p class="small" style="margin-top:0">今日から2カ月先までの誕生日・記念日・好きな日です。押して、前もって文と絵を用意できます。当日の「1日のカード」に出るので、押してLINEなどで送ってください。文はこの端末の中だけに残ります。</p>${rows.length?`<div class="evs cdrows">${rows.join('')}</div>`:'<p class="small">2カ月先までの物はまだありません。</p>'}
    ${later.length?`<p class="small">2カ月より先：${later.map(x=>`<button class="mini edit" data-act="bddayedit" data-id="${x.id}">${jpDate(x.date,false)} ${h(x.to)}さん ✏️</button>`).join('')}</p>`:''}</div>
    <div class="sec" id="msgform"><h3>${d.id?'✏️ 日を直す':'＋ 好きな日を足す'}</h3><form data-form="msgday" data-id="${d.id||''}" class="anform">
    <div class="f"><label>送る相手</label><input name="to" required list="msgpeople" value="${h(d.to||'')}" placeholder="例：山田さん"><datalist id="msgpeople">${S.people.map(p=>`<option value="${h(p.name)}">`).join('')}</datalist></div>
    <div class="f"><label>何の日</label><input name="title" required value="${h(d.title||'')}" placeholder="例：退職の日、入学祝い"></div>
    <div class="f"><label>日付</label><input type="date" name="date" required value="${d.date||''}"></div>
    <label class="ck"><input type="checkbox" name="yearly" ${d.yearly?'checked':''}> 毎年</label>
    <div class="btns"><button class="btn" type="submit">登録する</button>${d.id?'<button class="btn plain" type="button" data-act="bddaycancel">やめる</button>':''}</div></form>
    <p class="small muted">誕生日は人物帳や家族に入れると出ます。記念日は<button class="mini edit" data-go="profile">マイプロフィールの記念日</button>に入れると出ます。</p></div>
    ${(S.msgLog||[]).length?`<details class="sec"><summary><b>📮 送った記録（${S.msgLog.length}件）</b></summary><p class="small muted">送る画面で押した日です。届いたかどうかは分かりません。</p><ul class="log">${S.msgLog.map(x=>`<li><span class="minis" style="float:right"><button class="mini del" data-act="bdlogdel" data-id="${x.id}">削除</button></span><time>${bdDate(x.d)}</time> ${h(x.name)}</li>`).join('')}</ul></details>`:''}
    <div class="sec">${dueCk('bdeve','「1日のカード」に知らせを出す')}</div>`,{crumb:'交友・アドレス'});
}
FORMS.msgday=(f,fd)=>{
  const to=String(fd.get('to')||'').trim().replace(/さん$/,''), title=String(fd.get('title')||'').trim(), date=String(fd.get('date')||''); if(!to||!title||!date){ toast('相手・何の日・日付を入れてください'); return; }
  S.msgDays=S.msgDays||[]; const old=S.msgDays.find(x=>x.id===f.dataset.id), v={id:old?old.id:'m'+uid(),to,title,date,yearly:!!fd.get('yearly')};
  if(old) Object.assign(old,v); else S.msgDays.push(v); delete UI.msgEdit; save(); toast('✅ 登録しました'); render();
};
Object.assign(ACTS,{
  bdopen:(el,d)=>{ const x=bdOn(d.s).find(y=>y.k===d.k); if(x) bdSheet({...x,occ:d.s}); },
  bdperson:(el,d)=>{ const p=S.people.find(x=>x.id===d.id); if(!p) return; const md=(p.bday||'').slice(4), y=+today().slice(0,4); let occ=y+md; if(occ<today()) occ=(y+1)+md; bdSheet({occ,k:p.id,name:p.name+'さん',head:'お誕生日おめでとう',text:p.name+'さん、お誕生日おめでとうございます。\n健やかで楽しい一年になりますように。',kind:'bd'}); },
  bdcal:()=>{ const to=UI.bdTo, d=(document.getElementById('bdd')||{}).value, m=bdTime(); if(!to||!d){ toast('送る日を選んでください'); return; } bdStore(); window.open(gcalUrl({date:d,time:m,title:'✉️ '+to.name+'にメッセージを送る',memo:'BOOTINの「メッセージの事前準備」から送ります'}),'_blank','noopener'); },
  bdstamp:(el,d)=>{ if(!UI.bdTo) return; UI.bdTo.stamp=d.v; el.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el)); bdPreview(); },
  bdsave:()=>{ bdStore(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 登録しました'); render(); },
  bddel:()=>{ const to=UI.bdTo; if(!to) return; document.querySelector('.sheet-bg')?.remove(); askDel(h(to.name)+'に用意した文を<br>削除しますか？',()=>{ delete S.bdMsgs[to.k]; save(); render(); }); },
  bdlogdel:(el,d)=>askDel('この記録を<br>削除しますか？',()=>{ S.msgLog=(S.msgLog||[]).filter(x=>x.id!==d.id); save(); render(); }),
  bddayedit:(el,d)=>{ document.querySelector('.sheet-bg')?.remove(); UI.msgEdit=d.id; go('bdmsg'); render(); document.getElementById('msgform')?.scrollIntoView(); },
  bddaycancel:()=>{ delete UI.msgEdit; render(); },
  bddaydel:(el,d)=>{ document.querySelector('.sheet-bg')?.remove(); askDel('この日と用意した文を<br>削除しますか？',()=>{ S.msgDays=(S.msgDays||[]).filter(x=>x.id!==d.id); if(S.bdMsgs) delete S.bdMsgs['d:'+d.id]; save(); render(); }); },
  bdsend:async(el,d)=>{ const t=(document.getElementById('bdtext')||{}).value||'', q=encodeURIComponent(t), to=UI.bdTo; if(!to) return;
    const mark=()=>{ bdMark(); const m=document.getElementById('bdsentnote'); if(m) m.textContent='✅ 送った日：'+bdDate(today()); if(cur()==='bdmsg') render(); };
    if(d.w==='copy'){ bdStore(); try{ await navigator.clipboard.writeText(t); toast('コピーしました。LINEやメールに貼れます。'); }catch(e){ document.getElementById('bdtext').select(); toast('コピーできませんでした。文を長押しして、コピーしてください。'); } return; }
    if(d.w==='share'||d.w==='down'){ const blob=await bdCard(to.head,t,to.stamp); if(!blob){ toast('画像を作れませんでした。文だけで送ってください。'); return; }
      if(d.w==='share'){ try{ await navigator.share({files:[bdFile(blob)]}); mark(); }catch(e){ if(e.name!=='AbortError') toast('共有できませんでした。「文だけLINEで送る」を使ってください。'); } return; }
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='message.png'; a.click(); bdStore(); toast('画像を保存しました'); return; }
    mark();
    if(d.w==='line') window.open('https://line.me/R/msg/text/?'+q,'_blank','noopener');
    else if(d.w==='sms') location.href='sms:'+to.tel.replace(/[^0-9+]/g,'')+'?body='+q;
    else location.href='mailto:'+encodeURIComponent(to.mail)+'?subject='+encodeURIComponent(to.head)+'&body='+q; }
});
