/* 🎂 お誕生日メッセージ（本人 1/2「LINEで送れる形のものを事前に用意できる形」台帳203）
   前もって書いて保存 → 当日の1日のカードに出る → 1回押して LINE（メール・ショートメール）。端末の中だけ。
   文は S.bdMsgs に人ごとに1つ。人物帳にいる人は人物の id、いない家族は名前で持つ。
   先々「BOOTINで送る」は bdSheet のボタンに足す。 */
const bdPerson=x=>x.p||S.people.find(p=>famKey(p.name)===famKey(x.name))||null;
const bdKey=x=>{ const p=bdPerson(x); return p?p.id:'f:'+famKey(x.name); };
const bdRec=k=>(S.bdMsgs||{})[k]||{};
const bdDefault=name=>name+'さん、お誕生日おめでとうございます。\n健やかで楽しい一年になりますように。';
/* その日に誕生日の人（人物帳と家族） */
const bdOn=s=>itemsOn(s,'home','day').flatMap(it=>it.k==='bd'&&!it.nocard?[{name:it.p.name,p:it.p}]:it.k==='an'&&it.a.go==='family'&&!it.a.nocard?[{name:it.a.name.replace(/さんの誕生日$/,''),p:null}]:[]);
const bdSent=r=>r.sent===today().slice(0,4);
const bdRow=(x,when)=>{ const k=bdKey(x), r=bdRec(k);
  const note=bdSent(r)?'✅ 送る画面を開きました':r.t?(when==='今日'?'用意した文があります。押すと送れます':'✏️ 文は用意してあります'):(when==='今日'?'押すと、お祝いの文が出ます':'押すと、前もって文を用意できます');
  return `<button class="ev cdrow" data-act="bdopen" data-n="${h(x.name)}" data-k="${h(k)}"><span class="tm">🎂</span><span class="bd"><b>${when?h(when)+'　':''}${h(x.name)}さん</b><span>${note}</span></span></button>`; };
function bdEve(s){ if(s!==today()||!dueOn('bdeve')) return '';
  const a=bdOn(s), b=bdOn(addDays(s,1)); if(!a.length&&!b.length) return '';
  return `<div class="sec daydue bdeve"><h3>🎂 お誕生日</h3><div class="evs cdrows">${a.map(x=>bdRow(x,'今日')).join('')}${b.map(x=>bdRow(x,'明日')).join('')}</div></div>`; }
function bdSheet(name,k){
  document.querySelector('.sheet-bg')?.remove();
  const p=S.people.find(q=>q.id===k), tel=p&&((p.phones||[]).find(t=>t.num)||{}).num, mail=p&&(p.emails||[]).find(Boolean), r=bdRec(k);
  UI.bdTo={k,name,tel:tel||'',mail:mail||''};
  sheet('🎂 '+h(name)+'さんへのお祝い',`<p class="small muted" style="margin-top:0">直して「登録する」と、誕生日の当日の「1日のカード」に出ます。送るボタンを押すまで、何も送られません。</p><textarea id="bdtext" rows="5" style="width:100%">${h(r.t||bdDefault(name))}</textarea>
    <div class="btns"><button class="btn w" data-act="bdsave">登録する</button></div>
    <div class="btns"><button class="btn" data-act="bdsend" data-w="line">LINEで送る</button>${mail?'<button class="btn plain" data-act="bdsend" data-w="mail">メール</button>':''}${tel?'<button class="btn plain" data-act="bdsend" data-w="sms">ショートメール</button>':''}<button class="btn plain" data-act="bdsend" data-w="copy">📋 コピー</button></div>
    <div class="btns">${r.t?`<button class="btn plain delsoft" data-act="bddel">削除</button>`:''}<button class="btn plain" data-act="closesheet">閉じる</button></div>`);
}
function bdStore(extra){ const to=UI.bdTo; if(!to) return; const t=(document.getElementById('bdtext')||{}).value||''; S.bdMsgs=S.bdMsgs||{}; S.bdMsgs[to.k]={...bdRec(to.k),t,...extra}; save(); }
/* 今日から2カ月先まで */
function vBdmsg(){
  const t=today(), rows=[];
  for(let i=0;i<=62;i++){ const s=addDays(t,i); for(const x of bdOn(s)) rows.push(bdRow(x,i===0?'今日':+s.slice(5,7)+'月'+(+s.slice(8))+'日')); }
  return sub('🎂 お誕生日メッセージ',`<div class="sec"><p class="small" style="margin-top:0">今日から2カ月先までの方です。名前を押して、前もって文を書いておけます。当日の「1日のカード」に出るので、押してLINEなどで送ってください。文はこの端末の中だけに残ります。</p>${rows.length?`<div class="evs cdrows">${rows.join('')}</div>`:'<p class="small">2カ月先までに誕生日の方はいません。人物帳や家族に誕生日を入れると、ここに出ます。</p>'}</div>
    <div class="sec">${dueCk('bdeve','「1日のカード」に知らせを出す')}</div>`,{crumb:'交友・アドレス'});
}
Object.assign(ACTS,{
  bdopen:(el,d)=>bdSheet(d.n,d.k),
  bdperson:(el,d)=>{ const p=S.people.find(x=>x.id===d.id); if(p) bdSheet(p.name,p.id); },
  bdsave:()=>{ bdStore(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 登録しました'); render(); },
  bddel:()=>{ const to=UI.bdTo; if(!to) return; document.querySelector('.sheet-bg')?.remove(); askDel(h(to.name)+'さんに用意した文を<br>削除しますか？',()=>{ delete S.bdMsgs[to.k]; save(); render(); }); },
  bdsend:async(el,d)=>{ const t=(document.getElementById('bdtext')||{}).value||'', q=encodeURIComponent(t), to=UI.bdTo||{};
    if(d.w==='copy'){ bdStore(); try{ await navigator.clipboard.writeText(t); toast('コピーしました。LINEやメールに貼れます。'); }catch(e){ const a=document.getElementById('bdtext'); a.select(); toast('コピーできませんでした。文を長押しして、コピーしてください。'); } return; }
    /* 当日に開いた時だけ「送る画面を開いた」の印を付ける */
    bdStore(bdOn(today()).some(x=>bdKey(x)===to.k)?{sent:today().slice(0,4)}:{});
    if(d.w==='line') window.open('https://line.me/R/msg/text/?'+q,'_blank','noopener');
    else if(d.w==='sms') location.href='sms:'+to.tel.replace(/[^0-9+]/g,'')+'?body='+q;
    else location.href='mailto:'+encodeURIComponent(to.mail)+'?subject='+encodeURIComponent('お誕生日おめでとうございます')+'&body='+q; }
});
