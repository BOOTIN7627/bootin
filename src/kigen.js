/* ===== 📇 カード・書類と期限と大切な書類（設計図★★・♠♠、12/29）=====
   S.kigen=[{id,kind,name,date,memo,pid}] 写真はカメラ・写真帳と同じ保管場所。番号は書かせない。 */
/* 12/30 本人「カード類とサービスの期限は分けたい。紛失した時の連絡先もつなげて」 */
const KG_CARD=['免許証','保険証','パスポート','車検','マイナンバーカード','クレジットカード','キャッシュカード','交通系ICカード','定期券','会員証・カード','診察券'];
const KG_SVC=['保険','サービス・契約','サブスク','その他'];
const KG_KINDS=[...KG_CARD,...KG_SVC];
/* 車両管理の車検・保険の日は、同じ日付を両方で使う（本人 12/30「車両管理と連動させて」） */
const kgCar=x=>{ const [b,id,k]=String(x&&x.from||'').split(':'); const c=b==='b_car'&&(S.b_car||[]).find(v=>v.id===id); return c?{c,k}:null; };
/* 帳面（化粧品・ペット・防災グッズ・野菜など）の日付も、カード・書類と期限で直したら帳面に書き戻す */
const kgBook=x=>{ const [b,id,k]=String(x&&x.from||'').split(':'); const c=b.startsWith('b_')&&k&&(S[b]||[]).find(v=>v.id===id); return c?{c,k}:null; };
const kgKind=x=>{ const v=kgCar(x); return v?(v.k==='shaken'?'車検':'保険'):x.kind; };
const kgIsCard=x=>KG_CARD.includes(kgKind(x));
const kgTel=t=>String(t||'').normalize('NFKC').replace(/[^\d+#]/g,'');
const kgDays=()=>Number(S.set.kgDays)||30;
const kgLeft=x=>Math.round((parseD(x.date)-parseD(today()))/864e5);
const kgBefore=x=>Number(x.before)||kgDays();
const kgWord=n=>n<0?`${-n}日 過ぎています`:n===0?'今日まで':`あと${n}日`;
/* 分類の整理⑥：同じ物の知らせが2つ並ぶ時は1つだけ出す（記録は両方そのまま）。
   ・車の保険の日（車両管理）と、保険の一覧の自動車保険が同じ日 → 連絡先のある保険の一覧の方
   ・免許・資格の帳面に書いた運転免許が、運転免許証の画面と同じ日 → 運転免許証の方 */
function kgDup(x){
  if(x.wallet||x.lostTel) return false;
  const [b,id]=String(x.from||'').split(':'), others=()=>(S.kigen||[]).filter(y=>y!==x&&y.date===x.date);
  const c=kgCar(x); if(c&&c.k==='hoken') return others().some(y=>String(y.from||'').startsWith('b_hoken:')&&/車|バイク/.test(y.name||''));
  if(b==='b_kenshu'&&/(運転|自動車)免許/.test(x.name||'')) return others().some(y=>String(y.from||'').startsWith('licenses:'));
  return false;
}
const kgList=()=>(S.kigen||[]).filter(x=>!kgDup(x)).sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
function vKigen(){
  const row=x=>{ const n=x.date?kgLeft(x):null; return `<div class="sec"><h3 style="margin:0 0 4px">${h(x.name)}${x.wallet?' 👛':''}</h3><div class="small">${h(kgKind(x))}${kgCar(x)?'（車両管理とつながっています）':''}${x.date?'　'+jpDate(x.date)+'まで':''}</div>
    ${x.date?`<div><b${n<=kgBefore(x)&&x.done!==x.date?' style="color:#c0392b"':''}>${kgWord(n)}</b></div>`:''}${x.date&&x.done===x.date?`<div class="small">✅ 完了（1日のカードには出ません） <button class="mini" data-act="dueundo" data-k="kigen" data-id="${x.id}">元に戻す</button></div>`:''}${x.memo?`<div class="small">${h(x.memo)}</div>`:''}
    ${x.lostTel||x.lostMemo?`<div class="small">📞 なくした時：${h(x.lostTel||'')}${x.lostMemo?'　'+h(x.lostMemo):''}</div>`:''}
    <div class="btns">${kgTel(x.lostTel)?`<a class="btn plain" href="tel:${kgTel(x.lostTel)}">📞 紛失の連絡先に電話</a>`:''}<button class="btn plain" data-act="kgphoto" data-id="${x.id}">📷 ${x.pid?'写真をとり直す':'写真を付ける'}</button>${x.pid?`<button class="btn plain" data-act="kgshow" data-id="${x.id}">🖼️ 写真を見る</button>`:''}</div>
    <div class="btns kbe"><button class="mini edit" data-act="kgedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="kgdel" data-id="${x.id}">削除</button></div></div>`; };
  const all=kgList(), cards=all.filter(kgIsCard), svc=all.filter(x=>!kgIsCard(x));
  return sub('📇 カード・書類と期限',`${more('<p>免許証・保険証・車検など、期限のある物をまとめておく画面です。「＋ 期限を足す」で種類と日にちを入れます。写真も付けられます。</p><p>期限が近づくと「1日のカード」の下の方に出ます。押して「完了」にすると出なくなります。新しい期限に直すと、また近くで出ます。出すかどうかは下のチェックで選べます。</p><p>番号（免許証番号など）は書かないでください。写真はこのスマホの「写真帳」にも入り、バックアップのファイルにも含まれます。閉じている間は鳴りません。</p>')}
    <div class="btns"><button class="btn big" style="width:100%" data-act="kgnew">＋ 期限・カードを足す</button><button class="btn plain w" data-go="wallet">👛 財布紛失時など</button></div>
    ${all.length?`<h3>💳 カード・証明書</h3>${cards.map(row).join('')||'<p class="small muted">まだありません。</p>'}<h3>🔁 サービス・契約の期限</h3>${svc.map(row).join('')||'<p class="small muted">まだありません。</p>'}`:'<p class="small muted">まだ登録がありません。免許証・保険証・パスポート・車検・定期券などの期限を足してください。</p>'}
    <div class="sec"><div class="f"><label for="kg-days">1日のカードに出すのは何日前から（いつもの日数）</label><select id="kg-days">${[7,14,30,60,90].map(n=>`<option value="${n}" ${n===kgDays()?'selected':''}>${n}日前から</option>`).join('')}</select></div></div>
    ${dueToggle('kigen')}`,{crumb:'私と家族 › 大切な控え',noNext:1});
}
function kgForm(x){
  const isNew=!x, link=x&&kgBook(x), cars=S.b_car||[];
  recEdit({title:'期限',isNew,val:x?{...x,kind:kgKind(x)}:{kind:KG_KINDS[0]},doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:[
    ...(link?[]:[{k:'kind',label:'種類',type:'select',opts:KG_KINDS.map(k=>[k,k])},{k:'name',label:'名前（空なら種類の名前）'},...(cars.length&&!(x&&(x.from||x.goodsId))?[{k:'car',label:'車検の時だけ：どの車（車両管理とつなぐ）',type:'select',opts:[['','（つなげない）'],...cars.map(c=>[c.id,c.name])]}]:[])]),{k:'date',label:'期限の日（カードで期限がなければ空で）',type:'date'},{k:'before',label:'何日前から知らせる',type:'select',opts:[['','いつもの通り（下で選んだ日数）'],...[7,14,30,60,90,180].map(n=>[n,n+'日前から'])]},{k:'memo',label:'ひとこと'},
    {k:'wallet',label:'財布に入れている（なくした時の一覧に出す）',type:'check'},{k:'lostTel',label:'なくした時の連絡先（電話。カードの裏や公式ページで確かめて）',type:'tel'},{k:'lostMemo',label:'止め方・再発行のメモ'}],
    save:v=>{ if(!v.date&&!KG_CARD.includes(v.kind)){ toast('期限の日を入れてください'); return false; } if(/\d{4}[\s-]?\d{4}[\s-]?\d{4}/.test([v.name,v.memo,v.lostMemo].join(' '))){ toast('カード番号のような数字は入れないでください'); return false; } S.kigen=S.kigen||[];
      if(link){ if(!v.date){ toast('期限の日を入れてください'); return false; } Object.assign(x,v); link.c[link.k]=v.date; return; }
      const car=v.kind==='車検'&&cars.find(c=>c.id===v.car); delete v.car; v.name=v.name||(car?car.name+'の車検':v.kind);
      let t=x; if(isNew){ t={id:uid(),...v}; S.kigen.push(t); } else Object.assign(x,v);
      if(car){ const from='b_car:'+car.id+':shaken', dup=S.kigen.find(y=>y!==t&&y.from===from);
        if(dup){ for(const k of ['memo','pid','wallet','lostTel','lostMemo']) if(!t[k]&&dup[k]) t[k]=dup[k]; S.kigen=S.kigen.filter(y=>y!==dup); }
        t.from=from; car.shaken=t.date; } }});
}
const kgFind=id=>(S.kigen||[]).find(x=>x.id===id);
function kgPhoto(x){
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='kg-file'; f.hidden=true;
  document.querySelectorAll('#kg-file').forEach(e=>e.remove()); document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'メモ・書類',memo:x.name,img,thumb});
      x.pid=id; save(); toast('✅ 登録しました'); render(); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
document.addEventListener('change',e=>{ if(e.target.id==='kg-days'){ S.set.kgDays=Number(e.target.value); save(); toast('✅ 登録しました'); render(); } });
Object.assign(ACTS,{
  kgnew:()=>kgForm(null),
  kgedit:(el,d)=>{ const x=kgFind(d.id); if(x) kgForm(x); },
  kgdel:(el,d)=>{ const x=kgFind(d.id); if(x) askDel('「'+h(x.name)+'」の期限を<br>削除しますか？<br><small>'+(kgCar(x)?'車両管理の日付も空になります（車の記録は残ります）。':kgBook(x)?'元の帳面の日付も空になります（記録は残ります）。':'')+'写真は写真帳に残ります</small>',()=>{ const v=kgBook(x); if(v) v.c[v.k]=''; S.kigen=S.kigen.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); },
  kgphoto:(el,d)=>{ const x=kgFind(d.id); if(x) kgPhoto(x); },
  kgshow:async(el,d)=>{ const x=kgFind(d.id); const p=x&&x.pid&&await phGet(x.pid); if(!p){ toast('写真が見つかりません'); return; } sheet('🖼️ '+h(x.name),`<img src="${p.img}" alt="${h(x.name)}" style="width:100%">`); }
});
/* 12/29 本人：期限の表示はホームに出さず、1日のカードの下の方に。済むまで出し、押して「完了」で消す */
const DUE={
  kigen:{em:'📇',L:()=>(S.kigen||[]).filter(x=>x.date&&!kgDup(x)&&!String(x.from||'').startsWith('toku:')),date:x=>x.date,key:x=>x.date,near:x=>kgLeft(x)<=kgBefore(x),word:x=>x.name+'の期限',sub:x=>kgWord(kgLeft(x))+'　'+jpDate(x.date),go:'kigen'},
  toku:{em:'🏷️',L:()=>(S.kigen||[]).filter(x=>String(x.from||'').startsWith('toku:')),date:x=>x.date,key:x=>x.date,near:x=>kgLeft(x)<=kgBefore(x),word:x=>x.name+'の期限',sub:x=>kgWord(kgLeft(x))+'　'+jpDate(x.date),go:'toku'},
  fridge:{em:'🧊',L:()=>S.fridge||[],date:x=>fridgeDue(x),key:x=>fridgeDue(x),near:x=>!!fridgeDue(x)&&fridgeLeft(x)<=2,word:x=>x.name,sub:x=>fridgeWord(fridgeLeft(x)),go:'ryori'},
  stock:{em:'🧺',L:()=>(S.stock||[]).filter(x=>!x.low),date:x=>x.exp||'',key:x=>(x.buys||[]).slice(-1)[0]+'|'+(x.exp||''),near:x=>!!stockDue(x),word:x=>x.name,sub:x=>stockDue(x),go:'zaiko'},
  clean:{em:'🧹',L:()=>(S.clean||[]).filter(x=>x.last),date:x=>cleanNext(x),key:x=>x.last,near:x=>cleanNext(x)<=today(),word:x=>x.name+'の掃除',sub:x=>'前回 '+jpDate(x.last),go:'souji',finish:x=>{ x.last=today(); delete x.done; }}
};
const dueDone=(k,x)=>x.done===DUE[k].key(x);
/* 12/30 本人「1日のカードに出すかは、すべて利用者が選べる。割引券などは初めはオフ」。前からある知らせは初めはオンのまま */
const DUE_OFF0={toku:true};
const dueOn=k=>{ const o=S.set.dueOff||{}; return k in o?!o[k]:!DUE_OFF0[k]; };
const DUE_NAMES=[['bdeve','🎂 明日が誕生日の人（お祝いの下書き）'],['kigen','📇 カード・書類と期限（免許証・保険証・車検など）'],['toku','🏷️ 割引券・ポイントカード・シルバー割引の期限'],['fridge','🧊 冷蔵庫の期限・開けた日'],['stock','🧺 買い置きの賞味期限・そろそろ'],['clean','🧹 掃除の時期'],['meds','💊 この日のお薬'],['gomi','🗑️ ゴミ出し'],['book','📒 帳面の予約・次に会う日（飲み会・体育館・家族の予定など）']];
const dueCk=(k,label)=>`<label class="ck" style="display:block;margin:12px 0"><input type="checkbox" data-duetg="${k}" ${dueOn(k)?'checked':''}> ${label}</label>`;
function dueDay(s){
  const t=today(); if(s<t) return '';
  const rows=Object.entries(DUE).filter(([k])=>dueOn(k)).map(([k,d])=>d.L().filter(x=>!dueDone(k,x)&&(s===t?d.near(x):d.date(x)===s)).sort((a,b)=>String(d.date(a)).localeCompare(String(d.date(b))))
    .map(x=>`<button class="ev cdrow" data-act="dueopen" data-k="${k}" data-id="${x.id}"><span class="tm">${d.em}</span><span class="bd"><b>${h(d.word(x))}</b><span>${s===t?d.sub(x):'この日まで'}</span></span></button>`).join('')).join('');
  return bdEve(s)+(rows?`<div class="sec daydue"><h3>⏰ 期限と、そろそろの物</h3><div class="evs cdrows">${rows}</div></div>`:'');
}
/* N18（本人 12/6 採用）：誕生日の前の日に、お祝いの下書き。送るのは本人が押した時だけ */
const bdTomorrow=s=>itemsOn(addDays(s,1),'home','day').flatMap(it=>it.k==='bd'&&!it.nocard?[{name:it.p.name,p:it.p}]:it.k==='an'&&it.a.go==='family'&&!it.a.nocard?[{name:it.a.name.replace(/さんの誕生日$/,''),p:null}]:[]);
function bdEve(s){ if(s!==today()||!dueOn('bdeve')) return ''; const L=bdTomorrow(s); if(!L.length) return '';
  return `<div class="sec daydue bdeve"><h3>🎂 明日は誕生日</h3><div class="evs cdrows">${L.map((x,i)=>`<button class="ev cdrow" data-act="bddraft" data-i="${i}"><span class="tm">🎂</span><span class="bd"><b>${h(x.name)}さん</b><span>押すと、お祝いの下書きが出ます</span></span></button>`).join('')}</div></div>`; }
/* 12/29 本人：出すかどうかは各自で選ぶ */
const dueToggle=k=>dueCk(k,'「1日のカード」に知らせを出す');
document.addEventListener('change',e=>{ const k=e.target.dataset&&e.target.dataset.duetg; if(!k) return; S.set.dueOff=S.set.dueOff||{}; S.set.dueOff[k]=!e.target.checked; save(); toast('✅ 登録しました'); if(!e.target.closest('.sheet-bg')) return; render(); });
const dueFind=d=>(DUE[d.k]?DUE[d.k].L():[]).find(x=>x.id===d.id);
Object.assign(ACTS,{
  bddraft:(el,d)=>{ const x=bdTomorrow(today())[+d.i]; if(!x) return; const tel=x.p&&((x.p.phones||[]).find(t=>t.num)||{}).num, mail=x.p&&(x.p.emails||[]).find(Boolean);
    UI.bdTo={tel:tel||'',mail:mail||''};
    sheet('🎂 '+h(x.name)+'さんへのお祝い',`<p class="small muted" style="margin-top:0">直してから使ってください。送るボタンを押すまで、何も送られません。</p><textarea id="bdtext" rows="5" style="width:100%">${h(x.name)}さん、お誕生日おめでとうございます。
健やかで楽しい一年になりますように。</textarea>
    <div class="btns"><button class="btn" data-act="bdsend" data-w="copy">📋 コピー</button><button class="btn plain" data-act="bdsend" data-w="line">LINEで送る</button>${tel?'<button class="btn plain" data-act="bdsend" data-w="sms">ショートメール</button>':''}${mail?'<button class="btn plain" data-act="bdsend" data-w="mail">メール</button>':''}<button class="btn plain" data-act="closesheet">閉じる</button></div>`); },
  bdsend:async(el,d)=>{ const t=(document.getElementById('bdtext')||{}).value||'', q=encodeURIComponent(t), to=UI.bdTo||{};
    if(d.w==='copy'){ try{ await navigator.clipboard.writeText(t); toast('コピーしました。LINEやメールに貼れます。'); }catch(e){ const a=document.getElementById('bdtext'); a.select(); toast('コピーできませんでした。文を長押しして、コピーしてください。'); } return; }
    if(d.w==='line') window.open('https://line.me/R/msg/text/?'+q,'_blank','noopener');
    else if(d.w==='sms') location.href='sms:'+to.tel.replace(/[^0-9+]/g,'')+'?body='+q;
    else location.href='mailto:'+encodeURIComponent(to.mail)+'?subject='+encodeURIComponent('お誕生日おめでとうございます')+'&body='+q; },
  duepick:()=>sheet('⚙️ 1日のカードに出すもの',`<p class="small muted" style="margin-top:0">チェックを入れた物だけ出ます。予定とメモはいつも出ます。</p>${DUE_NAMES.map(([k,n])=>dueCk(k,n)).join('')}<div class="btns"><button class="btn w" data-act="closesheet">閉じる</button></div>`),
  dueopen:(el,d)=>{ const x=dueFind(d); if(!x) return; const u=DUE[d.k];
    sheet(u.em+' '+h(u.word(x)),`<p style="margin-top:0">${h(u.sub(x))}</p><button class="btn big" style="width:100%" data-act="duedone" data-k="${d.k}" data-id="${x.id}">✅ 完了（もう表示しない）</button>
    <div class="btns"><button class="btn plain" data-act="duego" data-k="${d.k}">中身を開く</button><button class="btn plain" data-act="closesheet">やめる</button></div>`); },
  duedone:(el,d)=>{ const x=dueFind(d); document.querySelector('.sheet-bg')?.remove(); if(!x) return; if(DUE[d.k].finish) DUE[d.k].finish(x); else x.done=DUE[d.k].key(x); save(); toast('✅ 完了にしました'); render(); },
  duego:(el,d)=>{ document.querySelector('.sheet-bg')?.remove(); go(DUE[d.k].go); },
  dueundo:(el,d)=>{ const x=dueFind(d); if(!x) return; delete x.done; save(); toast('元に戻しました'); render(); }
});

/* 👛 財布をなくした時：「財布に入れている」の印を付けた物と、電話先を並べる（番号は本人が入れた物だけ） */
const wlList=()=>[...(S.kigen||[]).filter(x=>x.wallet&&!String(x.from||'').startsWith('toku:')),...(S.toku||[]).filter(x=>x.wallet),...(S.iccards||[]).filter(x=>x.wallet!==false)]; /* 交通系ICカードの画面に入れた物も */
function vWallet(){
  const L=wlList(), left=L.filter(x=>!x.told).length;
  return sub('👛 財布紛失時など',`<div class="sec"><p><b>落ち着いて、上から順に。</b><br>① 盗まれたと思ったら110番。落とした時は近くの交番・警察署に遺失届<br>② 銀行のカードとクレジットカードを先に止める<br>③ ほかのカードと証明書に連絡</p></div>
    <div id="a4" class="sec"><h3 style="margin:0 0 8px">財布に入れている物と連絡先</h3>${L.map(x=>`<div class="wlrow"><b>${h(x.name)}</b>${x.kind&&x.kind!==x.name?`<span class="small">（${h(x.kind)}）</span>`:''}<div>${x.lostTel?'📞 '+h(x.lostTel):'<span class="small muted">連絡先が未登録</span>'}${x.lostMemo?'　'+h(x.lostMemo):''}</div>
      <div class="noprint">${kgTel(x.lostTel)?`<a class="btn" href="tel:${kgTel(x.lostTel)}">📞 電話する</a>`:''}<label class="ck"><input type="checkbox" data-told="${x.id}" ${x.told?'checked':''}> 連絡した${x.told?`（${jpDate(x.told,false)}）`:''}</label></div></div>`).join('')||'<p class="small">まだありません。「カード・書類と期限」でカードを足すか直して、「財布に入れている」に印を付けてください。</p>'}${S.walletMemo?`<p class="small"><b>メモ</b><br>${h(S.walletMemo).replace(/\n/g,'<br>')}</p>`:''}</div>
    <div class="sec"><div class="f"><label for="wl-memo">📝 メモ（財布の中身、口座のある銀行名など。番号は書かない）</label><textarea id="wl-memo" rows="3">${h(S.walletMemo||'')}</textarea></div><div class="btns"><button class="btn" data-act="wlmemo">登録する</button></div></div>
    ${L.length?`<p class="small">${left?`あと${left}件です。`:'全部に「連絡した」の印が付いています。'}</p><div class="btns"><button class="btn plain w" data-act="chprint">🖨️ 紙に印刷しておく（スマホもなくした時のため）</button><button class="btn plain" data-act="wlclear">「連絡した」の印を全部消す</button></div>`:''}
    <div class="btns"><button class="btn plain" data-go="kigen">📇 カード・書類と期限で足す・直す</button><button class="btn plain" data-go="vault">🔐 パスワード金庫を開く（下4けたの控え）</button></div>`,{crumb:'私と家族 › もしものとき',noNext:1});
}
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.told; if(!id) return; const x=wlList().find(y=>y.id===id); if(!x) return; x.told=e.target.checked?today():''; save(); render(); });
ACTS.wlmemo=()=>{ const t=document.getElementById('wl-memo'); if(!t) return; S.walletMemo=t.value.trim(); save(); toast('✅ メモを登録しました'); render(); };
ACTS.wlclear=()=>{ for(const x of wlList()) delete x.told; save(); toast('印を消しました'); render(); };
