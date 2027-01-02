/* ===== シアターのキャラのひょっこり登場（本人 12/8）=====
   シアターのホームで、ときどき右下の片すみからキャラが顔を出す。出る割合（本人指定）：
   ぶーちん・エンちん・トンじい・チビえり 各10％／アンギエ・マーシー・アーヤ・クロにゃん・てるチン・メイメイ 各5％／残り30％をほかの6人で均等（各5％）。
   出るのは ホームを開いたとき3回に1回くらい、前に出てから3分以上あいたときだけ。7秒で引っこむ。押すとそのキャラの紹介。 */
const CAMEO_W=[['boo',10],['en',10],['ton',10],['eri',10],['angie',5],['masi',5],['aya',5],['kuro',5],['teru',5],['mei',5],['fa',5],['oz',5],['mina',5],['koji',5],['take',5],['kane',5]];
const CAMEO_SAY=['やあ！','元気？','今日もいい日に','ちょっとのぞいただけ','がんばってね','またね！'];
/* 本人 12/16：時々表に出るキャラには、なるべく役割にちなんだ一言を。役割の一言 2/3、今までのあいさつ 1/3。
   アンギエのセリフは頭に「アンギエ、」の決まり。口ぐせ（4コマ用）とは別。 */
const CAMEO_ROLE={
 boo:['なんでもボクにまかせて！…たぶん','今日はなにする？','サングラス、どこだっけ'],
 en:['予定、ちゃんと見た？','忘れ物ない？','ほら、メモしときなさい'],
 teru:['今日の空、見た？','傘…いるかもね','天気は1日のカードにあるよ'],
 mei:['今日、試合あるかな〜','スポーツのニュース見た？','ゴール決まったら教えて〜'],
 kuro:['わからないことは聞くにゃ','調べものなら任せるにゃ','それ、知ってるにゃ'],
 ton:['家計簿、つけたか？','予定は前もって入れとけよ','ゴミの日、忘れるなよ'],
 eri:['今日の運勢、見てこ！','やること、片付けてこ！','星座占い、出てるよ'],
 aya:['今日、歩いた？','体重、記録しなさいよ','ストレッチくらいしなさい'],
 masi:['コンプラ違反ですよ、コンプラ大丈夫ですか？'], /* 12/19 本人：登場するときは必ずこの決めゼリフ */
 fa:['買い物リスト作ったあるか？','冷蔵庫の中、大丈夫あるか？','ゴミの日、近いあるよ'],
 angie:['アンギエ、買い物いってくる！','アンギエ、お掃除したよ…たぶん','アンギエ、ゴミ出しまかせて！'],
 oz:['使い方で困ったら、説明を見てね','設定・機能から好きに変えられますよ','バックアップ、忘れずにね'],
 take:['今日もひとつ覚えましょう！','勉強はいくつになっても楽しい！','新しいこと、始めませんか？'],
 mina:['ニュース、見た？','今日の見出し、チェックしよ','世の中いろいろあるねえ'],
 koji:['いい写真、撮れた？','今日の空、絵になるねえ','美術館でも行かない？'],
 kane:['今日の商談、準備OK？','経済ニュースもチェックですよ','やること、優先順位つけましょう']
};
function cameoSay(k){ if(k==='masi') return CAMEO_ROLE.masi[0]; const r=CAMEO_ROLE[k]; const a=(r&&Math.random()<2/3)?r:CAMEO_SAY; return a[Math.floor(Math.random()*a.length)]; }
function cameoPick(){ let x=Math.random()*100; for(const [k,w] of CAMEO_W){ if((x-=w)<0) return k; } return 'boo'; }
function cameoOff(){ document.querySelector('.cameo')?.remove(); }
function cameoTry(r){
  if(r!=='home'||!S.set.reg||coolStyle()||S.set.cameoOff){ /* 12/26 登録前の画面には出さない */ cameoOff(); return; }
  if(document.querySelector('.cameo')||document.querySelector('.op-bg')) return;
  const now=Date.now(); if(UI.cameoAt&&now-UI.cameoAt<180000) return; if(!UI.cameoForce&&Math.random()>0.35) return;
  UI.cameoAt=now; const k=UI.cameoForce||cameoPick(); UI.cameoForce=null; const c=CHARA.find(x=>x[0]===k); if(!c||!CHARA_PNG[k]) return;
  const el=document.createElement('button'); el.className='cameo'; el.setAttribute('aria-label',c[1]+'の紹介を見る');
  el.innerHTML=`<span class="cmsay">${h(cameoSay(k))}</span><img src="${CHARA_PNG[k]}" alt="${h(c[1])}">`;
  el.addEventListener('click',()=>{ cameoOff(); go('chara/'+k); });
  document.body.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),600); },7000);
}
