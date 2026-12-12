/* ===== シアターのキャラのひょっこり登場（本人 12/8）=====
   シアターのホームで、ときどき右下の片すみからキャラが顔を出す。出る割合（本人指定）：
   ぶーちん・エンちん・トンじい・チビえり 各10％／アンギエ・マーシー・アーヤ・クロにゃん・てるチン・メイメイ 各5％／残り30％をほかの6人で均等（各5％）。
   出るのは ホームを開いたとき3回に1回くらい、前に出てから3分以上あいたときだけ。7秒で引っこむ。押すとそのキャラの紹介。 */
const CAMEO_W=[['boo',10],['en',10],['ton',10],['eri',10],['angie',5],['masi',5],['aya',5],['kuro',5],['teru',5],['mei',5],['fa',5],['oz',5],['mina',5],['koji',5],['take',5],['kane',5]];
const CAMEO_SAY=['やあ！','元気？','今日もいい日に','ちょっとのぞいただけ','がんばってね','またね！'];
function cameoPick(){ let x=Math.random()*100; for(const [k,w] of CAMEO_W){ if((x-=w)<0) return k; } return 'boo'; }
function cameoOff(){ document.querySelector('.cameo')?.remove(); }
function cameoTry(r){
  if(r!=='home'||coolStyle()||S.set.cameoOff){ cameoOff(); return; }
  if(document.querySelector('.cameo')||document.querySelector('.op-bg')) return;
  const now=Date.now(); if(UI.cameoAt&&now-UI.cameoAt<180000) return; if(!UI.cameoForce&&Math.random()>0.35) return;
  UI.cameoAt=now; const k=UI.cameoForce||cameoPick(); UI.cameoForce=null; const c=CHARA.find(x=>x[0]===k); if(!c||!CHARA_PNG[k]) return;
  const el=document.createElement('button'); el.className='cameo'; el.setAttribute('aria-label',c[1]+'の紹介を見る');
  el.innerHTML=`<span class="cmsay">${h(CAMEO_SAY[Math.floor(Math.random()*CAMEO_SAY.length)])}</span><img src="${CHARA_PNG[k]}" alt="${h(c[1])}">`;
  el.addEventListener('click',()=>{ cameoOff(); go('chara/'+k); });
  document.body.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),600); },7000);
}
