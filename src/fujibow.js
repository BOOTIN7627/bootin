/* ===== 富士防専用モード（STEP 1：ホームのボタン配置への組み込み・上司の共有スイッチ） 2026-12-12 =====
   仕様書『BOOTIN拡張・富士防専用モード 統合設計・実装仕様書』に合わせる。
   ・データは S.bootin_fujibow_v1 に分けてしまう（BOOTIN本体のデータと混ぜない）。キー名はPC版（fujibow_enterprise_crm.html）と同じ。
     BOOTINだけで使う物（オン・オフ、この端末の役割、上司の暗証番号の確かめ用）は _bootin の中。PC版へ書き出すときは _bootin を外す。
   ・ふだんは出さない（オフ）。アプリ内検索で「富士防」と入れたときだけ「使う」入口が出る。
   ・ボタン配置は、BOOTINの「ホーム（トップ）に出すもの」（9つの枠・マイボタン）をそのまま使う。富士防の機能は「ビジネス › 富士防専用」の中の機能として並ぶので、
     ふつうの機能と同じように選んだり並べかえたりできる（操作の統一ルール）。
   ・上司かどうか：BOOTINにはログインがないので、この端末で「上司の暗証番号」を決めた人を上司とする。暗証番号はそのまま残さず、確かめ用の形（PBKDF2）だけ残す。
     ※スマホの中だけの鍵なので、本当の意味の守り（他人のスマホからの書きかえを防ぐ）ではない。会社で共有する置き場を作るときに、会社のアカウントで本物の権限に置きかえる。 */
const FB_KEY='bootin_fujibow_v1';
const FB_BLUE='ビジネス/富士防専用';
const FB_HOME=FB_BLUE+'/富士防のホーム';
const FB_COMPANIES=['富士防','レインボウ','全社統合'];
/* 富士防の機能（STEP 2・3で作る物は準備中で中身の説明を見せる） */
const FB_FEATS=[
  ['富士防のホーム','🏢','会社区分・共有の切りかえ・富士防の機能の一覧',null],
  ['物件一覧','🏗️','期別タブ・段階・担当や管理会社などで絞り込み、営業会議モード','STEP 2'],
  ['物件カード','📋','物件の詳しい中身・見積書（暗証番号）・添付と写真10件・協力会社','STEP 2'],
  ['顧客カード','🤝','管理会社・設計事務所など、飲食と贈答の手帳','STEP 3'],
  ['協力会社カード','👷','塗装・防水・足場などの協力会社と委託金額','STEP 3'],
  ['売上自動計算','💹','期別×受注熱の10パターンで集計','STEP 3'],
  ['見積書作成','🧾','建築工事内訳書の自動計算・A4印刷・物件カードへ転記','STEP 3'],
  ['ABOUT 富士防','ℹ️','企業理念・会社概要・資格・組織図・7拠点の電話と地図','STEP 3'],
];
function fbFresh(){ return {companyFilter:'富士防',isManagerShared:false,currentUser:'',termFilter:'すべて',salesStaffList:[],projects:[],_bootin:{on:false,role:'staff',mgr:null}}; }
function fbData(){ let f=S[FB_KEY]; if(!f||typeof f!=='object'){ f=S[FB_KEY]=fbFresh(); } const d=fbFresh(); for(const k in d) if(f[k]===undefined) f[k]=d[k]; for(const k in d._bootin) if(f._bootin[k]===undefined) f._bootin[k]=d._bootin[k]; return f; }
function fbOn(){ const f=S&&S[FB_KEY]; return !!(f&&f._bootin&&f._bootin.on); }
function fbIsMgr(){ const f=S&&S[FB_KEY]; return !!(f&&f._bootin&&f._bootin.role==='manager'&&f._bootin.mgr); }
/* PC版へ渡す形（BOOTINだけの _bootin を外す）。STEP 3 の書き出しで使う */
function fbExport(){ const {_bootin,...o}=fbData(); return o; }

/* 機能の木に「ビジネス › 富士防専用」を足す（オフのときは isOff で隠れる） */
(function(){
  if(!NODES['ビジネス']||NODES[FB_BLUE]) return;
  NODES[FB_BLUE]={id:FB_BLUE,name:'富士防専用',lv:'b',kids:[],parent:'ビジネス'};
  NODES['ビジネス'].kids.unshift(FB_BLUE);
  BLUE_EMOJI['富士防専用']='🏢';
  for(const [n,em,desc,step] of FB_FEATS){
    const id=FB_BLUE+'/'+n;
    NODES[id]={id,name:n,lv:'y',kids:[],parent:FB_BLUE,items:[[desc,'AA','★★']]};
    NODES[FB_BLUE].kids.push(id); BLUE_EMOJI[n]=em;
    if(step) SOON.add(id); else IMPL[id]='fb';
  }
  IMPL[FB_BLUE]='fb';
  const _isOff=isOff;
  isOff=function(id){ if(!fbOn()&&(String(id)===FB_BLUE||String(id).startsWith(FB_BLUE+'/'))) return true; return _isOff(id); };
})();

/* 上司の暗証番号：そのまま残さず、確かめ用の形にして残す */
async function fbHash(pin,saltB64){
  const salt=saltB64?Uint8Array.from(atob(saltB64),c=>c.charCodeAt(0)):crypto.getRandomValues(new Uint8Array(16));
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},base,256);
  const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
  return {salt:b64(salt),h:b64(bits)};
}
async function fbCheck(pin){ const m=fbData()._bootin.mgr; if(!m) return false; const r=await fbHash(pin,m.salt); return r.h===m.h; }

/* アプリ内検索で「富士防」と入れたときだけ出す入口 */
function fbSearchHit(q){
  if(!q||!/富士防|ふじぼう|フジボウ|fujibo/i.test(q)) return '';
  return `<div class="sec"><h3>会社の専用モード</h3><div class="list"><button class="row" data-go="fb"><span class="em">🏢</span><span class="t"><b>富士防専用モード</b><span>${fbOn()?'使っています（押すと開きます）':'富士防の社員の方だけが使うモードです'}</span></span><span class="go">›</span></button></div></div>`;
}

/* ---------- 富士防のホーム ---------- */
function vFb(){
  const f=fbData(), b=f._bootin;
  if(!b.on) return sub('富士防専用モード',`<div class="sec"><h3>🏢 富士防の社員の方へ</h3>
    <p style="margin:0 0 8px">物件・顧客・協力会社の帳面や売上の集計など、富士防の営業の仕事に使う機能を、BOOTINの中に出します。</p>
    ${more(`<p>・入れたデータはBOOTINのほかのデータとは分けて、このスマホの中にしまいます。</p><p>・使い始めると、メニューの「ビジネス」の中に「富士防専用」が出ます。ホームのボタンやマイボタンにも置けます。</p><p>・止めると、また見えなくなります（入れたデータは消えません）。</p><p>・物件一覧などの中身は順番に作っています。まだのものは「準備中」と出ます。</p>`)}
    <div class="btns"><button class="btn" data-act="fbstart">使い始める</button></div></div>`,{crumb:'ビジネス'});
  const seg=FB_COMPANIES.map(c=>`<button class="fbseg ${f.companyFilter===c?'on':''}" data-act="fbco" data-c="${h(c)}" aria-pressed="${f.companyFilter===c}">${h(c)}</button>`).join('');
  const mgr=fbIsMgr();
  const share=`<div class="sec fbshare"><h3>📤 共有の切りかえ <span class="small muted">（上司だけ）</span></h3>
    <div class="fbsw"><span class="fbstate ${f.isManagerShared?'on':''}">${f.isManagerShared?'共有する':'共有しない'}</span>
    ${mgr?`<button class="btn plain" data-act="fbshare">${f.isManagerShared?'「共有しない」にする':'「共有する」にする'}</button>`:`<span class="small muted">切りかえは上司のスマホでできます</span>`}</div>
    ${more('<p>「共有する」にすると、営業担当の人も物件カードを会社の仲間に送れるようになります。「共有しない」のときは、一人ずつの仕事用です（送る機能は出ません）。</p><p>この切りかえは、上司の暗証番号を決めたスマホだけでできます。上司が決めた状態は、上司から届いたファイルを開くと、営業担当のスマホにも写ります（物件カードを作るときに入れます）。</p>')}</div>`;
  const grid=FB_FEATS.slice(1).map(([n,em,desc,step])=>`<button class="fbtile" data-act="open" data-id="${h(FB_BLUE+'/'+n)}"><span class="em">${em}</span><b>${h(n)}</b><small>${h(desc)}</small>${step?'<i class="badge wait">準備中</i>':''}</button>`).join('');
  return sub('富士防のホーム',`<div class="fbco" role="group" aria-label="会社区分">${seg}</div>
  <div class="sec"><h3>富士防の機能</h3><div class="fbgrid">${grid}</div>
    <div class="btns" style="margin-top:8px"><button class="btn plain" data-act="topset">⇄ ホームのボタンに置く・並べかえる</button></div></div>
  ${share}
  <div class="sec"><h3>👤 このスマホの役割</h3><p style="margin:0 0 6px"><b>${mgr?'上司':'営業担当'}</b>${f.currentUser?`（${h(f.currentUser)}）`:''}</p>
    <div class="btns"><button class="btn plain" data-act="fbname">名前を入れる</button>${mgr?`<button class="btn plain" data-act="fbstaff">営業担当に戻す</button>`:`<button class="btn plain" data-act="fbmgr">上司にする</button>`}</div></div>
  <div class="btns"><button class="btn plain" data-act="fbstop">富士防専用モードを止める</button></div>`,{crumb:'ビジネス › 富士防専用',noNext:true});
}

/* 暗証番号を聞く小さな画面（数字だけ・4〜8けた） */
function fbPinSheet(title,lead,form){
  const bg=sheet(title,`<form data-form="${form}"><p style="margin:0 0 8px">${lead}</p>
    <input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" minlength="4" maxlength="8" autocomplete="off" required class="search" aria-label="暗証番号（数字4〜8けた）" placeholder="数字4〜8けた">
    ${form==='fbmgrset'?'<input name="pin2" type="password" inputmode="numeric" pattern="[0-9]{4,8}" minlength="4" maxlength="8" autocomplete="off" required class="search" style="margin-top:6px" aria-label="もう一度" placeholder="もう一度">':''}
    <div class="btns"><button class="btn" type="submit">決定</button></div></form>`);
  setTimeout(()=>{ try{ $('input',bg).focus(); }catch(e){} },50);
}
function fbAddToHome(){
  /* ノーマル・ジュニアはホームの表（9つまで）に空きがあれば置く。シルバー・ビジネスはマイボタンへ */
  if(S.set.mode==='normal'||S.set.mode==='student'){ const k=tsKey(), t=topShow(), key='n:'+FB_HOME;
    if(t.btns.includes(key)) return true; if(t.btns.length>=t.max) return false;
    S.set[k]={...(S.set[k]||{}),btns:[...t.btns,key]}; return true; }
  const g=S.set.grid||(S.set.grid=[]); if(g.includes(FB_HOME)) return true;
  for(let i=9;i<18;i++) if(!g[i]||!NODES[g[i]]){ g[i]=FB_HOME; return true; }
  return false;
}
function fbRemoveFromHome(){
  if(S.set.grid) S.set.grid=S.set.grid.map(x=>x&&String(x).startsWith(FB_BLUE)?null:x);
  for(const k in S.set){ const v=S.set[k]; if(v&&Array.isArray(v.btns)) v.btns=v.btns.filter(b=>!String(b).startsWith('n:'+FB_BLUE)); }
}
Object.assign(ACTS,{
  fbstart:()=>{ const f=fbData(); f._bootin.on=true; const put=fbAddToHome(); save(); render(); toast(put?'使い始めました。ホームに「富士防のホーム」のボタンを置きました':'使い始めました。ホームのボタンがいっぱいなので「ホームのボタンに置く」から入れかえてください'); },
  fbstop:()=>{ sheet('富士防専用モードを止めますか',`<p style="margin:0 0 8px">メニューとホームから富士防の機能が見えなくなります。入れたデータは消えません。もう一度使うときは、アプリ内検索で「富士防」と入れてください。</p><div class="tsmenu"><button class="btn" data-act="fbstop2">止める</button><button class="btn plain" data-act="closesheet">やめる</button></div>`); },
  fbstop2:()=>{ const f=fbData(); f._bootin.on=false; fbRemoveFromHome(); save(); $('.sheet-bg')?.remove(); go('home'); toast('富士防専用モードを止めました'); },
  fbco:(el,d)=>{ fbData().companyFilter=d.c; save(); render(); },
  fbmgr:()=>{ if(!(window.crypto&&crypto.subtle)){ toast('この画面では使えません。ホーム画面に追加したBOOTINから開いてください'); return; }
    fbPinSheet('👔 上司にする','上司の暗証番号を決めてください（数字4〜8けた）。共有を切りかえるときに聞きます。忘れたときは「営業担当に戻す」から決めなおせます。','fbmgrset'); },
  fbstaff:()=>{ const f=fbData(); f._bootin.role='staff'; f._bootin.mgr=null; save(); render(); toast('営業担当に戻しました'); },
  fbshare:()=>{ if(!fbIsMgr()) return; fbPinSheet('📤 共有の切りかえ','上司の暗証番号を入れてください。','fbsharepin'); },
  fbname:()=>{ const f=fbData(); sheet('👤 名前を入れる',`<form data-form="fbname"><input name="n" class="search" value="${h(f.currentUser||'')}" placeholder="例：山田" aria-label="名前" maxlength="20"><div class="btns"><button class="btn" type="submit">登録する</button></div></form>`); },
});
Object.assign(FORMS,{
  fbmgrset:async(f,fd)=>{ const p=String(fd.get('pin')||''), p2=String(fd.get('pin2')||'');
    if(!/^\d{4,8}$/.test(p)){ toast('数字4〜8けたで入れてください'); return; } if(p!==p2){ toast('2回の数字がちがいます'); return; }
    const F=fbData(); F._bootin.mgr=await fbHash(p); F._bootin.role='manager'; save(); $('.sheet-bg')?.remove(); render(); toast('このスマホを上司にしました'); },
  fbsharepin:async(f,fd)=>{ const ok=await fbCheck(String(fd.get('pin')||'')); if(!ok){ toast('暗証番号がちがいます'); return; }
    const F=fbData(); F.isManagerShared=!F.isManagerShared; save(); $('.sheet-bg')?.remove(); render(); toast(F.isManagerShared?'「共有する」にしました':'「共有しない」にしました'); },
  fbname:(f,fd)=>{ fbData().currentUser=String(fd.get('n')||'').trim(); save(); $('.sheet-bg')?.remove(); render(); toast('登録しました'); },
});
