
/* ===== ぶーちん劇場：キャラ紹介と相関図（絵はキャラ担当スレッドの chara-svg、CHARA_SVG に埋め込み）=====
   表情 n=ふだん joy=喜 ang=怒 sad=哀 fun=楽。クロにゃんは n だけ、OZ は PNG（CHARA_OZ）だけ。 */
const CHARA=[
 ['boo','ぶーちん','どこにでも登場','家族','甘え体質の寂しがり。でも、サングラスをかけると全知全能の神だと思い込み、能力アップ','妻はエンちん。てるチン・メイメイの父。以前は万能社、現在はLS社に勤務','要するにさ…えーっと、なんだっけ','#FDECEF'],
 ['en','エンちん','どこにでも登場','家族','優しいけど、強気で口うるさいしっかり者','ぶーちんの奥さん。妹はファー','まったく、また忘れてるでしょ','#E8EEF9'],
 ['teru','てるチン','主に天気担当','家族','気分屋でマイペースだが、臆病なところも','ぶーちんとエンちんの長男','……べつに。晴れるんじゃない','#E3F2FD'],
 ['kuro','クロにゃん','物知りで、何にでも解答','仲間','かわいいが、本当の全知全能の神的存在','ぶーちんの家の猫。OZの友達','何でも聞いてにゃ','#EEE9F6'],
 ['ton','トンじい','主に管理系に登場','仲間','亭主関白で口うるさいくらいのしっかり者だが、可愛い女に弱い','万能社のぶーちんの先輩','だからオレ、言ったの','#F3EEE6'],
 ['eri','チビえり','占い、管理系に登場','仲間','しっかり者で誰にでも面倒見がいい','万能社時代のぶーちんの後輩で、トンじいの部下','行ってこ！見てこ！','#FDEDEA'],
 ['aya','アーヤ','健康・スポーツ系に登場','仲間','スポーツ万能で、肉体美が自慢。ぶーちんなど半数の男には上から目線','万能社時代のぶーちんの後輩、トンじいの部下','やってみそ！／アンタ私のこと好きなんでしょ','#FFF3E0'],
 ['masi','マーシー','健康・スポーツ系に登場','仲間','ひょうきんで明るいけど、繊細な一面も','LS社でぶーちんの同僚、カネっち部長の部下','あなたヤバい人ですね','#E8F1FB'],
 ['fa','ファー','主に生活管理系に登場','仲間','しっかり者で、よく気が利く','エンちんの妹。ぶーちんには優しいが、夫のアンギエをよく叱る','お兄さん、元気あるよ？','#FDECEC'],
 ['angie','アンギエ','主に生活管理系に登場','仲間','お調子者で明るく元気なやんちゃ坊主','ファーの旦那。ぶーちんの義弟で、二人は仲良し','アンギエ、おなかすいた','#EFEFEF'],
 ['oz','OZ','主に機能解説などに登場','仲間','賢くて繊細。面倒見がよく、皆を助けてくれる','万能社時代のぶーちんの後輩','ハハハ、それは無理です','#F5EEE6'],
 /* ▼ 11/28 追加の5人。紹介文は仮（本人が12月の初段公開までに書き換える）。
    並びは [呼び名, 名前, 肩書き, 家族/仲間, 性格, 関係, ひとこと, 背景色]。ひとことを2つ以上にするときは「／」で区切る */
 ['mei','メイメイ','主にスポーツ情報系で登場','家族','ぼーっとしたひょうきん者。優しくて素直な甘えん坊','ぶーちんとエンちんの次男','よっしゃあ〜、雨で学校休みだわ','#FFF8E1'],
 ['mina','ミナみん','主にニュースなどの情報系に登場','仲間','明るく優しい。いけないことにはガンと怒る','ぶーちんの飲み仲間で先輩。小次郎とは大の仲良し','代行呼んでちょーだい','#EDE7F6'],
 ['koji','小次郎','主に芸術系に登場','仲間','明るく陽気でマイペース。楽しく人なつっこい','ミナみんはもちろん、ぶーちん・エンちんとも仲良し','もうちょっと飲ませてよ','#E8F5E9'],
 ['take','タケちゃん','主に学びの関係に登場','仲間','めちゃくちゃ前向きな努力家。老いてなお向上心の高い突貫小僧的タイプ','LS社のぶーちんの先輩。上司はカネっち部長','実はですねえ','#EFEBE9'],
 ['kane','カネっち部長','主にビジネス系やニュースなどの情報系に登場','仲間','頭脳明晰で腰の低いキレ者営業マン','マーシー、ぶーちん、タケちゃんの上司で、マーシーには先輩風','マーシー、そういうとこだよ','#E3F2FD']
 /* ▲ 追加ここまで */
];
/* 4コマ（新しいものを先頭に）。who＝出てくるキャラ（キャラ紹介からつなぐ） */
const KOMA=[{id:'mizu',t:'水も滴る…',who:['boo'],d:'2026-12-12'},{id:'gyoretsu',t:'行列',who:['kane','masi','take','boo'],d:'2026-12-10'},{id:'kowai',t:'本当にこわいもの',who:['boo'],d:'2026-12-10'},{id:'star',t:'マーシーの夢',who:['masi'],d:'2026-12-10'},{id:'yakyu',t:'野球中継',who:['mei','boo','en','teru'],d:'2026-12-01'},{id:'iden',t:'遺伝',who:['teru','en','boo','mei'],d:'2026-12-01'},{id:'marathon',t:'マラソン大会',who:['ton','boo','en','aya','eri','masi'],d:'2026-12-01'},{id:'dame',t:'ダメとは言われてない',who:['mina','koji','boo','en'],d:'2026-12-01'},{id:'phrase',t:'あのフレーズ',who:['kane','masi','take','boo'],d:'2026-12-01'},{id:'chi',t:'血は争えん',who:['ton'],d:'2026-11-27'},{id:'kan',t:'オレの勘',who:['boo','en','ton'],d:'2026-11-27'}];
const EXPR=[['n','ふだん'],['joy','喜'],['ang','怒'],['sad','哀'],['fun','楽']];
const CIMG={};
/* 12/10 本人：Geminiで描き直した絵（CHARA_PNG）を使う。表情を指定したときだけ前の絵（SVG）。前の絵は消さずに残す */
function charaImg(k,e){ if((!e||e==='n')&&CHARA_PNG[k]) return CHARA_PNG[k]; e=e||'n'; const key=k+'_'+e; if(CIMG[key]) return CIMG[key];
  if(k==='oz') return CHARA_OZ; const s=CHARA_SVG[key]||CHARA_SVG[k+'_n']; if(!s) return BOO_F;
  return CIMG[key]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); }
const TAGC={'家族':'#F6C915','仲間':'#9FD3F5','レア':'#F4A7B9'};
function vGekijo(tab){
  tab=tab||'chara';
  const tabs=`<div class="chips gktabs">${[['chara','みんな'],['map','相関図'],['4koma','4コマ'],['rare','レア図鑑'],['otayori','お便り']].map(([k,n])=>`<button class="chip" aria-pressed="${tab===k}" data-go-r="gekijo/${k}">${n}</button>`).join('')}</div>`;
  let body='';
  if(tab==='chara') body=`<button class="btn plain w" data-act="chichiran" style="margin:0 0 8px">📖 キャラクター大図鑑（1枚で見る）</button><div class="cgrid">${CHARA.slice().sort((a,b)=>(a[3]!=='家族')-(b[3]!=='家族')).map(c=>`<button class="ccard" data-go="chara/${c[0]}"><span class="ctag" style="background:${TAGC[c[3]]}">${c[3]}</span><img src="${charaImg(c[0])}" alt=""><b>${h(c[1])}</b><span>${h(c[2])}</span></button>`).join('')}
    <div class="ccard rare"><span class="ctag" style="background:${TAGC['レア']}">レア</span><span class="shadow">？</span><b>？？？</b><span>まだ会っていない</span></div></div>`;
  if(tab==='map') body=soukanzu();
  if(tab==='rare') body=`<div class="sec" style="text-align:center">${sayBoo('めったに会えない「レアキャラ」がいるらしいよ。会えたら、ここに集まるよ。')}<div class="cgrid">${[1,2,3].map(()=>`<div class="ccard rare"><span class="shadow">？</span><b>？？？</b><span>まだ会っていない</span></div>`).join('')}</div></div>`;
  if(tab==='4koma') body=KOMA.map(m=>`<div class="sec koma" id="koma-${m.id}"><h3 style="margin:2px 0 2px">${h(m.t)}</h3><div class="small muted">${jpDate(m.d)}・${m.who.map(k=>h(CHARA.find(c=>c[0]===k)[1])).join('・')}ほか</div><img src="${KOMA_IMG[m.id]}" alt="4コマ「${h(m.t)}」" loading="lazy"></div>`).join('')+`<p class="small muted" style="text-align:center">4コマは、ときどき増えます。</p>`;
  if(tab==='otayori') body=OTAYORI.map(o=>`<div class="sec"><div class="small muted">${jpDate(o.d)}</div><h3 style="margin:2px 0 6px">${h(o.t)}</h3>${sayBoo(h(o.b).replace(/\n/g,'<br>'))}${otaX(o)}</div>`).join('');
  return sub('ぶーちん劇場',tabs+body,{crumb:'おたのしみ'});
}
/* 12/8 本人：紹介は表情1つ（ぶーちんだけ ふだん・サングラスの2つ）。口ぐせ（ひとこと）と「この子が出てくる4コマ」は載せない */
function vChara(k){
  const c=CHARA.find(x=>x[0]===k); if(!c) return vGekijo('chara');
  const pics=k==='boo'?`<div class="chpair"><figure><img src="${CHARA_PNG.boo}" alt="ぶーちん"><figcaption>ふだん</figcaption></figure><figure><img src="${CHARA_PNG.boo_god}" alt="サングラスのぶーちん"><figcaption>サングラス</figcaption></figure></div>`:`<img src="${charaImg(k)}" alt="${h(c[1])}">`;
  return sub(c[1],`<div class="chero${k==='boo'?' two':''}" style="background:${c[7]}">${pics}<div><h2>${h(c[1])}</h2><span class="small">${h(c[2])}</span></div></div>
  <dl class="kv cdl"><dt>性格</dt><dd>${h(c[4])}</dd><dt>関係</dt><dd>${h(c[5])}</dd></dl>
  <div class="btns"><button class="btn plain" data-go-r="gekijo/map">相関図で見る</button><button class="btn plain" data-go-r="gekijo/chara">みんなにもどる</button></div>`,{crumb:'ぶーちん劇場 › キャラ紹介'});
}
function soukanzu(){ /* 12/12 本人OK：相関図はキャラ担当が作った1枚の絵（家族・万能社・LS社・飲み仲間）。押すと大きくして見られる */
  return `<button class="skimg" data-act="skzoom" aria-label="相関図を大きくして見る"><img src="${SOUKANZU}" alt="ぶーちん劇場 相関図"></button>
  <div class="btns"><button class="btn plain" data-act="skzoom">🔍 大きくして見る</button></div>
  <p class="small muted">絵を押すと大きくなります。指で広げたり、動かしたりして見られます。</p>`;
}
Object.assign(ACTS,{ skzoom:()=>{ const d=document.createElement('div'); d.className='skzoom'; d.innerHTML=`<img src="${SOUKANZU}" alt="相関図"><button class="btn skclose" aria-label="閉じる">✕ 閉じる</button>`; d.querySelector('.skclose').onclick=()=>d.remove(); document.body.appendChild(d); } });
Object.assign(ACTS,{ cexpr:el=>{ UI.cExpr=[el.dataset.k,el.dataset.e]; render(); },
  chichiran:()=>sheet('📖 キャラクター大図鑑',`<p class="small muted" style="margin:0 0 6px">指で広げると大きくなります。</p><img src="${CHARA_ICHIRAN}" alt="ぶーちん劇場 キャラクター大図鑑" style="width:100%;border-radius:10px;display:block">`) });
