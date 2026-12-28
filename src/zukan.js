/* ===== 🐟 魚の名前を調べる（12/28 本人「写真で聞く」と「図鑑」の両方）=====
   ・アプリの中でAI判定はしない（費用と誤り）。写真は本人がGoogleレンズ／Geminiに見せる
   ・図鑑の絵は自分で描いた簡単なSVG（他の図鑑の写真・絵は使わない）。似た魚があるので、絵だけで食べる判断をしないと明記 */
const ZK_SHAPE=[['slim','細長い'],['mid','ふつうの魚の形'],['tall','背が高い（丸っこい）'],['flat','平べったい（底にいる）'],['big','頭が大きい'],['soft','イカ・タコ']];
const ZK_COLOR=[['silver','銀色'],['blue','背中が青・緑'],['red','赤・ピンク'],['brown','茶色・黒'],['yellow','黄色が目立つ']];
const ZK_HEX={silver:['#c9d3dc','#8c9aa8'],blue:['#d5dee6','#35719c'],red:['#f3a39a','#cc4b45'],brown:['#b09a7c','#6b543d'],yellow:['#efe09a','#b58f22'],dark:['#8b8f96','#3b4048']};
/* [名前, 形, 色, 絵の色, 模様, 見分け方, 料理, 注意] */
const ZK=[
 ['アジ','mid',['silver','blue'],'blue',['zeigo','ytail'],'体の横に、硬いトゲ状のウロコ（ぜいご）が1列ある。','刺身・塩焼き・アジフライ'],
 ['サバ','slim',['blue'],'blue',['wave'],'背中にくねくねした模様。腹に点々があるのはゴマサバ。','塩焼き・味噌煮','傷みが早い。アニサキス（寄生虫）に注意し、よく冷やして持ち帰る。'],
 ['イワシ','slim',['silver','blue'],'blue',['dots'],'体の横に黒い点が並ぶ（マイワシ）。ウロコがはがれやすい。','刺身・梅煮・フライ'],
 ['サンマ','slim',['silver','blue'],'blue',['beak'],'とても細長く、下あごの先が黄色っぽい。','塩焼き'],
 ['キス','slim',['silver','yellow'],'silver',[],'砂浜にいる、細長く薄い黄色がかった銀色の魚。','天ぷら・塩焼き'],
 ['ハゼ','big',['brown'],'brown',['spots'],'川の河口に多い。腹びれが吸盤のようにつながっている。','天ぷら・唐揚げ'],
 ['タチウオ','slim',['silver'],'silver',['ribbon'],'刀のように長く平たい銀色。尾の先が糸のように細い。','塩焼き・刺身','歯がとても鋭いので、口に触らない。'],
 ['ブリ（イナダ・ワラサ）','mid',['silver','blue','yellow'],'blue',['yline','ytail'],'体の横に黄色い線、尾びれが黄色っぽい。大きさで呼び名が変わる。','刺身・照り焼き・ぶり大根'],
 ['カンパチ','mid',['silver','yellow'],'blue',['eyeline'],'頭を正面や上から見ると、目を通る斜めの帯が「八」の字に見える。','刺身'],
 ['スズキ（セイゴ・フッコ）','mid',['silver'],'silver',[],'口が大きく、下あごが前に出る。河口や港にいる。','刺身・塩焼き・ムニエル','エラぶたのふちが鋭いので注意。'],
 ['ボラ','mid',['silver','brown'],'silver',['lines'],'頭の上が平たく、体に細い筋が何本もある。','唐揚げ・刺身（きれいな水の物）'],
 ['マダイ','tall',['red'],'red',['bluedots'],'赤い体に青い小さな点。尾びれの後ろのふちが黒い。','刺身・塩焼き・鯛めし'],
 ['クロダイ（チヌ）','tall',['silver','brown'],'dark',['bars'],'黒っぽい銀色で、体が高い。','刺身・塩焼き・煮付け','背びれのトゲに注意。'],
 ['メジナ（グレ）','tall',['brown','blue'],'dark',[],'全体が黒っぽい青緑で、口が小さい。磯にいる。','刺身・煮付け'],
 ['イシダイ','tall',['silver','brown'],'silver',['stripes'],'白黒のはっきりした縦じまが7本ほど（若い魚）。','刺身'],
 ['カワハギ','tall',['brown','silver'],'brown',['horn','spots'],'おちょぼ口で、目の上に1本の角（トゲ）。皮がざらざら。','肝あえ刺身・煮付け・鍋'],
 ['アイゴ','tall',['brown','yellow'],'brown',['spots','spines'],'小さな口で、体に白っぽい点。','地域によって食べる','⚠️ ひれのトゲに毒。死んだ後も残るので、素手で触らない。'],
 ['ヒラメ','flat',['brown'],'brown',['left','spots'],'目が体の左側（腹を手前にして左向き）。口が大きく、歯が鋭い。','刺身・ムニエル'],
 ['カレイ','flat',['brown'],'brown',['right','spots'],'ふつうは目が右側。口が小さい。','煮付け・唐揚げ'],
 ['マゴチ','flat',['brown'],'brown',['top'],'上から押しつぶしたような平たい頭。砂底にいる。','刺身・天ぷら','頭のトゲに注意。'],
 ['カサゴ（ガシラ）','big',['red','brown'],'red',['spines','spots'],'赤茶色のまだら模様。岩の間にいる。','煮付け・唐揚げ・味噌汁','トゲが刺さると痛い。'],
 ['メバル','big',['brown','red'],'brown',['bigeye'],'目が大きい。岩場や堤防のまわりにいる。','煮付け'],
 ['アイナメ','mid',['brown','yellow'],'brown',['spots'],'細長めの茶色〜黄色。岩場の底にいる。','煮付け・唐揚げ'],
 ['ハオコゼ','big',['red','brown'],'red',['spines','spots'],'手のひらより小さい赤茶の魚。背びれのトゲが長い。','食べない','⚠️ 毒のトゲ。素手で触らない。'],
 ['ミノカサゴ','big',['red','brown'],'red',['fan','stripes'],'ひれが扇のように大きく広がり、しま模様。','持ち帰らない','⚠️ 毒のトゲ。触らない。'],
 ['ゴンズイ','slim',['brown','yellow'],'dark',['yline','whisker'],'ナマズのような口ひげと、黄色い線。群れで泳ぐ。','持ち帰らない','⚠️ 背びれと胸びれに毒のトゲ。死んでも触らない。'],
 ['フグの仲間','big',['brown','silver'],'silver',['spots','puff'],'丸い体で、口に板のような歯。怒るとふくらむ。','自分で料理しない','⚠️ 猛毒。資格のない人は絶対にさばかない・食べない。'],
 ['ニジマス','mid',['silver','red'],'silver',['pink','spots'],'体の横に赤紫の帯と、黒い点。','塩焼き・ムニエル'],
 ['ヤマメ','mid',['silver','brown'],'silver',['parr','spots'],'体の横に楕円の模様が並ぶ。渓流にいる。','塩焼き','川の釣りは、漁協の券や解禁の時期を確かめる。'],
 ['アユ','slim',['yellow','silver'],'yellow',[],'胸のあたりに黄色い丸い模様。川の石の藻を食べる。','塩焼き','川の釣りは、漁協の券や解禁の時期を確かめる。'],
 ['ブラックバス','mid',['brown','blue'],'brown',['band'],'口がとても大きく、体の横に黒い帯。池や湖にいる。','—','生きたまま運ぶことは法律で禁止。地域の決まりを確かめる。'],
 ['ヘラブナ','tall',['silver','brown'],'silver',[],'ひし形に近い、背の高いフナ。','—'],
 ['スルメイカ・アオリイカ','soft',['brown','red','silver'],'red',['squid'],'三角（スルメイカ）や丸くて大きい（アオリイカ）ひれ。足は10本。','刺身・焼き物・煮物','生で食べるときはアニサキスに注意。'],
 ['マダコ','soft',['brown','red'],'brown',['octo'],'丸い頭（胴）に、吸盤の付いた足が8本。','刺身・たこ飯・唐揚げ']];
function zkSvg(f){
  const [,shape,,col,m]=f, [c1,c2]=ZK_HEX[col], has=k=>m.includes(k), id='zg'+col;
  const S0=`<svg viewBox="0 0 200 100" role="img" aria-label="${h(f[0])}の絵"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".55" stop-color="${c1}"/></linearGradient></defs>`, fill=`fill="url(#${id})" stroke="#3a3f45" stroke-width="1.6"`;
  if(has('squid')) return S0+`<path d="M20 50 L55 22 L70 36 L140 34 Q152 50 140 66 L70 64 L55 78 Z" ${fill}/>${[30,39,48,57,66].map((y,i)=>`<path d="M142 ${y} q22 ${i%2?8:-8} 44 ${(i-2)*5}" fill="none" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>`).join('')}<circle cx="132" cy="44" r="5" fill="#222"/></svg>`;
  if(has('octo')) return S0+`${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${70+i*9} 56 q${(i-3.5)*12} 14 ${(i-3.5)*16} ${34-(i%2)*7}" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>`).join('')}<ellipse cx="101" cy="36" rx="34" ry="28" ${fill}/><circle cx="88" cy="46" r="5" fill="#222"/><circle cx="114" cy="46" r="5" fill="#222"/></svg>`;
  const B={slim:['M14 50 Q60 30 165 46 L165 54 Q60 70 14 50Z',165],mid:['M16 52 Q60 16 120 28 Q152 38 164 46 L164 54 Q150 66 118 74 Q60 84 16 52Z',164],
    tall:['M24 56 Q48 10 104 14 Q146 24 162 45 L162 55 Q146 78 108 86 Q52 90 24 56Z',162],flat:['M18 50 Q55 8 110 12 Q150 26 164 46 L164 54 Q150 74 110 88 Q55 92 18 50Z',164],
    big:['M20 52 Q34 14 80 20 Q128 30 162 46 L162 56 Q120 74 76 80 Q32 82 20 52Z',162]}[shape];
  const x=B[1], tail=has('ribbon')?`<path d="M${x-2} 50 L196 50" stroke="${c2}" stroke-width="2"/>`:`<path d="M${x-3} 50 L190 ${shape==='slim'?32:24} Q180 50 190 ${shape==='slim'?68:76}Z" fill="${has('ytail')?'#e6c02c':c2}" stroke="#3a3f45" stroke-width="1.4"/>`;
  const top={slim:39,mid:24,tall:14,flat:12,big:23}[shape], bot=100-top;
  let fin=`<path d="M70 ${top+4} Q92 ${top-10} 122 ${top+8}Z" fill="${c2}"/><path d="M96 ${bot-6} Q110 ${bot+8} 128 ${bot-8}Z" fill="${c2}"/>`;
  if(has('spines')) fin=[0,1,2,3,4,5].map(i=>`<path d="M${62+i*12} ${top+8} l5 -${16-i} l5 ${16-i}Z" fill="${c2}"/>`).join('')+fin;
  if(has('fan')) fin=[-3,-2,-1,0,1,2,3].map(i=>`<path d="M80 50 L${92+i*17} 3" stroke="${c2}" stroke-width="2.5"/><path d="M80 60 L${104+i*14} 98" stroke="${c2}" stroke-width="2.5"/>`).join('');
  let d=S0+tail+fin+`<path d="${B[0]}" ${fill}/>`;
  const dot=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
  if(has('stripes')) d+=[52,68,84,100,116,132,146].map(a=>{ const e=Math.abs(a-96)/3; return `<path d="M${a} ${top+6+e} L${a} ${bot-8-e}" stroke="#333" stroke-width="7"/>`; }).join('');
  if(has('bars')) d+=[66,86,106,126].map(a=>`<path d="M${a} ${top+10} L${a} ${bot-14}" stroke="#2d3138" stroke-width="4" opacity=".5"/>`).join('');
  if(has('wave')) d+=[58,74,90,106,122,138].map(a=>`<path d="M${a} 39 q5 4 0 8" fill="none" stroke="#12354f" stroke-width="3"/>`).join('');
  if(has('dots')) d+=[60,75,90,105,120,135].map(a=>dot(a,49,2.6,'#1c2b38')).join('');
  if(has('spots')) d+=[[70,42],[92,36],[112,47],[132,42],[84,60],[108,64],[142,52],[66,58]].map(([a,b])=>dot(a,b,2.6,has('pink')||col==='silver'?'#333':'#4a3626')).join('');
  if(has('bluedots')) d+=[[80,34],[96,30],[112,36],[92,44],[128,42]].map(([a,b])=>dot(a,b,2.4,'#2f7fd0')).join('')+`<path d="M189 25 Q180 50 189 75" fill="none" stroke="#222" stroke-width="3"/>`;
  if(has('zeigo')) d+=[96,104,112,120,128,136,144,152].map(a=>`<path d="M${a} 47 l5 3 l-5 3" fill="none" stroke="#56636f" stroke-width="2"/>`).join('');
  if(has('yline')) d+=`<path d="M46 50 L${x} 50" stroke="#e6c02c" stroke-width="4"/>`;
  if(has('pink')) d+=`<path d="M50 52 L${x} 50" stroke="#d96a8c" stroke-width="10" opacity=".65"/>`;
  if(has('parr')) d+=[64,84,104,124,144].map(a=>`<ellipse cx="${a}" cy="50" rx="6" ry="10" fill="#52606c" opacity=".55"/>`).join('');
  if(has('band')) d+=`<path d="M50 52 L${x} 50" stroke="#2c2a22" stroke-width="8" stroke-dasharray="14 3" opacity=".75"/>`;
  if(has('lines')) d+=[40,47,54,61].map(y=>`<path d="M62 ${y} L150 ${y}" stroke="#6d7883" stroke-width="1.2"/>`).join('');
  if(has('eyeline')) d+=`<path d="M20 58 L66 26" stroke="#8a6d1c" stroke-width="5" opacity=".8"/><path d="M50 50 L${x} 50" stroke="#e6c02c" stroke-width="3"/>`;
  if(has('horn')) d+=`<path d="M60 ${top+10} L64 2" stroke="#3a3f45" stroke-width="3" stroke-linecap="round"/>`;
  if(has('whisker')) d+=`<path d="M18 52 q-8 8 -6 20 M22 54 q0 12 8 18 M18 47 q-10 -6 -12 -16" fill="none" stroke="#3a3f45" stroke-width="1.8"/>`;
  if(has('beak')) d+=`<path d="M16 51 L3 52" stroke="#d9b21e" stroke-width="3"/>`;
  if(has('puff')) d+=`<path d="M22 56 l10 1 M24 61 l9 0" stroke="#333" stroke-width="2.5"/>`;
  const er=has('bigeye')?9:5.5, eye=(a,b)=>`<circle cx="${a}" cy="${b}" r="${er}" fill="#fff" stroke="#333"/><circle cx="${a}" cy="${b}" r="${er*.55}" fill="#111"/>`;
  if(shape==='flat') d+=eye(46,36)+eye(62,30);
  else if(has('top')) d+=eye(48,40)+`<ellipse cx="44" cy="52" rx="26" ry="8" fill="none" stroke="#3a3f45"/>`;
  else d+=eye(shape==='slim'?36:46,shape==='slim'?47:44);
  d+=`<path d="M${shape==='slim'?15:shape==='tall'?26:19} ${shape==='tall'?59:54} l${has('left')?20:11} 3" stroke="#3a3f45" stroke-width="1.8" fill="none"/>`;
  /* 「左ヒラメに右カレイ」：カレイは右向きに描く */
  return (has('right')?d.replace('</defs>','</defs><g transform="translate(200 0) scale(-1 1)">')+'</g>':d)+'</svg>';
}
const zkCard=(f,i)=>`<div class="sec zkcard">${zkSvg(f)}<h3>${h(f[0])}</h3>${f[7]?`<p class="zkwarn${f[7].startsWith('⚠️')?' red':''}">${h(f[7])}</p>`:''}<p>${h(f[5])}</p><p class="small muted">料理：${h(f[6])}</p>
  <div class="btns"><button class="btn plain" data-act="zkadd" data-i="${i}">✏️ この名前で釣果に登録</button><a class="btn plain" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(f[0]+' 魚')}">📷 本物の写真を見る</a></div></div>`;
function vZukan(){
  const s=UI.zkS||'', c=UI.zkC||'';
  const L=ZK.map((f,i)=>[f,i]).filter(([f])=>(!s||f[1]===s)&&(!c||f[2].includes(c)));
  const chips=(list,cur,act)=>`<div class="chips tutabs">${[['','全部'],...list].map(([k,n])=>`<button class="chip" aria-pressed="${cur===k}" data-act="${act}" data-v="${k}">${n}</button>`).join('')}</div>`;
  return sub('🐟 魚の図鑑',`<h3 class="zkh">① 形を選ぶ</h3>${chips(ZK_SHAPE,s,'zkshape')}<h3 class="zkh">② 色を選ぶ</h3>${chips(ZK_COLOR,c,'zkcolor')}
    <p class="small">${L.length}種類です。絵は特ちょうを表した簡単な図で、本物の色や形は季節や大きさで変わります。<b>毒のある魚もいます。絵だけで「食べられる」と決めないで、分からない魚は触らず・食べないでください。</b></p>
    ${L.map(([f,i])=>zkCard(f,i)).join('')||'<p class="small muted">当てはまる魚がありません。「全部」にするか、写真で聞いてみてください。</p>'}
    <button class="btn w" data-go="fishask">📷 写真で名前を聞く</button>`,{crumb:'おたのしみ › 趣味 › 釣りノート',noNext:1});
}
const ZK_ASK='この写真の魚の名前を教えてください。似ている魚との見分け方と、毒があるかどうかも教えてください。はっきり分からないときは、そう言ってください。';
function vFishAsk(){
  return sub('📷 写真で名前を聞く',`<div class="sec"><h3 style="margin-top:0">ジェミニに聞く</h3><ol class="zkol"><li>先に、魚の写真をスマホで撮っておきます。</li><li>下の「聞き方の文をコピー」を押します。</li><li>「ジェミニを開く」を押します。</li><li>写真を足すボタン（＋など）で魚の写真を選び、入力欄を長押しして「貼り付け」て送ります。</li></ol>
    <button class="btn big w" data-act="zkcopy">📋 聞き方の文をコピー</button><a class="btn plain w zka" target="_blank" rel="noopener" href="https://gemini.google.com/app">ジェミニを開く</a></div>
    <div class="sec"><h3 style="margin-top:0">Googleレンズで調べる</h3><p class="small">Googleのアプリを開き、検索の欄にあるカメラの印を押して、魚の写真を選びます。</p><a class="btn plain w zka" target="_blank" rel="noopener" href="${GURL.lens}">Googleレンズを開く</a></div>
    <p class="small"><b>答えは間違うことがあります。</b>毒のある魚もいるので、はっきりしない魚は食べないでください。</p>
    <form class="sec" data-form="zkname"><div class="f"><label for="zk-n">分かった魚の名前</label><input id="zk-n" name="n" placeholder="例：アジ"></div><button class="btn w" type="submit">この名前で釣果に登録</button></form>`,{crumb:'おたのしみ › 趣味 › 釣りノート',noNext:1});
}
const zkToNote=n=>{ UI.tuTab='k'; go('turi'); setTimeout(()=>tuForm('k',null,null,{fish:n}),150); };
FORMS.zkname=(f,fd)=>{ const n=String(fd.get('n')||'').trim(); if(!n){ toast('魚の名前を入れてください'); return; } zkToNote(n); };
Object.assign(ACTS,{
  zkshape:(el,d)=>{ UI.zkS=d.v; render(); },
  zkcolor:(el,d)=>{ UI.zkC=d.v; render(); },
  zkadd:(el,d)=>zkToNote(ZK[+d.i][0].split('（')[0]),
  zkcopy:async()=>{ toast(await kgCopy(ZK_ASK)?'📋 コピーしました。ジェミニを開いて貼り付けてください':'コピーできませんでした'); }
});
