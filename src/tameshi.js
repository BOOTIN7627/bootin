/* ===== 隠し入口（本人 12/31、台帳188・190）。2/15より後の新機能は newOk() で囲んで作る。
   4/1（本公開）からは全員に見える。それまでは、この部屋で切りかえたスマホだけに出る。
   公開の置き場は誰でも中身を読めるので、鍵ではなく「ふだん目に触れないようにする」だけ。秘密の物は入れない。 */
const tameshiOn=()=>!!(S.set&&S.set.tameshi);
const newOk=()=>tameshiOn()||today()>='2027-04-01';
/* アプリ内検索で「ためし部屋」と入れたときだけ出す */
function tameshiHit(q){
  if(!/^(ためし|試し)(部屋|べや)$/.test(q||'')) return '';
  const on=tameshiOn();
  return `<div class="sec"><h3>🔑 ためし部屋</h3><p class="small">公開前の新しい機能を、先に試すための部屋です。いまは<b>${on?'「ためし中」':'ふつうの画面'}</b>です。</p><div class="btns"><button class="btn${on?' plain':''}" data-act="tameshi">${on?'ふつうの画面に戻す':'このスマホで「ためし中」にする'}</button></div></div>`;
}
Object.assign(ACTS,{ tameshi:()=>{ S.set.tameshi=!S.set.tameshi; save(); toast(S.set.tameshi?'「ためし中」にしました':'ふつうの画面に戻しました'); render(); } });
