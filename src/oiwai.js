/* ===== 🎂 ご本人への誕生日のお祝い（本人 1/2、台帳194）。当日にその方の画面だけに出す。
   受付へ送るのは、同意した方の「月日」と「年代」だけ（生まれ年は送らない）。お名前は受付の名簿の側で照らし合わせる。
   足した一言は、その日に自分の分だけを受け取る。受け取れない時は型どおりの文を出す。名前・日付・文は公開の置き場に入れない。 */
/* 本人 1/2「1年1年変えましょう」。2027年から順に、5年でひと回り。受付の台本（知らせのGmail）の BD_LINES と同じ文にする */
const OW_LINES=['この1年が、健やかで楽しい年になりますように。','うれしいことが、ひとつでも多い1年になりますように。','笑顔の多い、穏やかな1年になりますように。','今日がすてきな一日になって、よい1年の始まりになりますように。','あなたらしい毎日が、これからも続きますように。'];
const owText=y=>'お誕生日おめでとうございます。\n'+OW_LINES[((y-2027)%OW_LINES.length+OW_LINES.length)%OW_LINES.length];
/* 登録済みの方は全員（個人コードができる前に登録した方には coded の印がない） */
const owReg=()=>!IN_FRAME&&!!S.set.reg;
const owName=()=>(S.set.reg&&S.set.reg.name)||(S.set.me||{}).name||'';
const owIso=b=>/^\d{4}-\d\d-\d\d$/.test(b||'')?b:'';
const owMd=()=>{ const b=owIso((S.set.me||{}).bday); return b?b.slice(5):((S.set.bd||{}).md||''); };
function owAge(){ const b=owIso((S.set.me||{}).bday); if(!b) return ''; const a=age(b,today()); return a>=0&&a<120?(a<10?'10歳未満':Math.floor(a/10)*10+'代'):''; }
/* 今日がお誕生日か（2/29の方は、うるう年でない年は2/28） */
function owIsToday(md){ const t=today(), y=+t.slice(0,4), x=t.slice(5); if(!md) return false; return md===x||(md==='02-29'&&x==='02-28'&&new Date(y,1,29).getMonth()!==1); }
let owBusy=false;
function owSend(){ const b=S.set.bd, md=owMd(); if(owBusy||!owReg()||!b||!b.ok||!md||b.sent===md||!FB_URL) return Promise.resolve();
  owBusy=true; const draw=()=>{ if(cur()==='profile'&&!UI.pfEdit&&!UI.meEdit) render(); };
  return fbCall({a:'bd',uid:fbId(),name:owName(),md,age:owAge()}).then(()=>{ b.sent=md; delete b.err; save(); })
    .catch(e=>{ const m=String(e&&e.message||''); b.err=m==='noname'||m==='used'?m:'net'; save(); }).finally(()=>{ owBusy=false; draw(); }); }
/* 聞くカード：1日のカードと、マイプロフィールに出す（答えたら消える） */
function owAsk(){ if(!owReg()||S.set.bd) return ''; const b=owIso((S.set.me||{}).bday);
  return `<form class="sec owask" data-form="owbd"><h3>🎂 お誕生日のお祝いメッセージ</h3>
  <p style="font-size:1.15rem;font-weight:900;line-height:1.7;margin:4px 0 8px">お誕生日の当日にBOOTINを開くと、ぶーちんからお祝いのメッセージが届きます。</p>
  <p class="small">下のボタンを押すと、<b>お名前と月日だけ</b>を管理者（藤原）の受付の表に送ります。<b>生まれ年は送らない</b>ので、年齢は知られません。年代（例：60代）の人数だけを、開発の参考に集めます。</p>
  <div class="f"><span class="lb">生年月日</span>${annYmd(b)}</div>
  <div class="btns"><button class="btn" type="submit">同意してお祝いメッセージを受け取る</button><button class="btn plain" type="button" data-act="owno">送らない</button></div></form>`; }
FORMS.owbd=(f,fd)=>{ const d=annDate(fd); if(!d){ toast('月と日を選んでください'); return; }
  S.set.bd={ok:1,md:d.slice(5)}; S.set.me=S.set.me||{}; if(d.slice(0,4)!=='0000') S.set.me.bday=d; save(); toast('🎂 ありがとうございます。当日をお楽しみに'); render(); owSend(); };
Object.assign(ACTS,{ owno:()=>{ S.set.bd={ok:0}; save(); toast('送りません。マイプロフィールからいつでも変えられます'); render(); },
  owagain:()=>{ delete S.set.bd; save(); render(); } });
/* プロフィールでは、答えた後も変えられるように */
function owProfile(){ if(!owReg()) return ''; if(!S.set.bd) return owAsk();
  if(S.set.bd.ok&&S.set.bd.sent!==owMd()) setTimeout(()=>{ if(!S.set.bd||!S.set.bd.err) owSend(); },0);
  return `<div class="sec"><p class="small" style="margin:0 0 6px">🎂 お誕生日のお祝いメッセージ：${!S.set.bd.ok?'管理者には送っていません':S.set.bd.sent?'月日を管理者の受付に届けました':S.set.bd.err==='net'?'まだ届いていません（受付とつながりませんでした）。次にアプリを開いた時に、もう一度送ります':S.set.bd.err?'受付の名簿とお名前（'+h(owName())+'）が合わず、届いていません。藤原にお知らせください（当日のお祝いメッセージは出ます）':'月日を送っているところです…'}</p><button class="mini" data-act="owagain">変える</button></div>`; }
/* 当日、開いたときに1回 */
async function owShow(tries){ const md=owMd(), y=today().slice(0,4); if(!owReg()||!owIsToday(md)||S.set.bdShown===y) return;
  if(document.querySelector('.sheet-bg,.nyc,.op-bg,#splash')){ if((tries||0)<30) setTimeout(()=>owShow((tries||0)+1),2000); return; }
  let msg=''; if(S.set.bd&&S.set.bd.ok){ try{ const r=await Promise.race([fbCall({a:'bdGet',uid:fbId()}),new Promise((_,no)=>setTimeout(no,6000))]); msg=String((r&&r.msg)||''); }catch(e){} }
  if(S.set.bdShown===y||document.querySelector('.sheet-bg')) return; S.set.bdShown=y; save();
  const nm=owName();
  sheet('🎂 ハッピーバースデー',`<div style="text-align:center"><img src="${CHARA_PNG.boo}" alt="" style="height:120px"></div>
  ${nm?`<p style="font-size:1.25rem;font-weight:900;text-align:center;margin:6px 0">${h(nm)} 様</p>`:''}<p style="font-size:1.1rem;line-height:1.9;white-space:pre-line">${h(owText(+y))}</p>
  ${msg?`<p style="font-size:1.1rem;line-height:1.9;white-space:pre-line;border-top:2px dashed var(--line);padding-top:10px">${h(msg)}<br><span class="small muted">管理者（藤原）より</span></p>`:''}
  <div class="btns"><button class="btn" data-act="closesheet">ありがとう</button></div>`); }
setTimeout(()=>{ owSend(); owShow(); },3500);
