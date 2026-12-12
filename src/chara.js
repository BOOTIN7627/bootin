
/* ===== ぶーちん劇場：キャラ紹介と相関図（絵はキャラ担当スレッドの chara-svg、CHARA_SVG に埋め込み）=====
   表情 n=ふだん joy=喜 ang=怒 sad=哀 fun=楽。クロにゃんは n だけ、OZ は PNG（CHARA_OZ）だけ。 */
const CHARA=[
 ['boo','ぶーちん','主人公・子ぶた','家族','世話を焼かれる寂しがり屋の意気地なし。サングラスをかけると全知全能の神だと思い込み、能力アップ','妻はエンちん。てるチン・メイメイの父。前は万能社、今はLS社','要するにさ…えーっと、なんだっけ','#FDECEF'],
 ['en','エンちん','ツバメ・ぶーちんの奥さん','家族','優しいけど、強気で口うるさいしっかり者','ぶーちんの奥さん。妹はファー','まったく、また忘れてるでしょ','#E8EEF9'],
 ['teru','てるチン','息子・天気の係','家族','気分屋でマイペースだが、臆病なところも','ぶーちんとエンちんの長男','……べつに。晴れるんじゃない','#E3F2FD'],
 ['kuro','クロにゃん','黒猫・家の物知り','仲間','かわいいが、本当の全知全能の神的存在','ぶーちんの家の猫。OZの友達','何でも聞いてにゃ','#EEE9F6'],
 ['ton','トンじい','ぶーちんの先輩','仲間','細かい性格だが、しっかり者。でも可愛い女に弱い','万能社のぶーちんの先輩','だからオレ、言ったの','#F3EEE6'],
 ['eri','チビえり','巫女・静岡弁','仲間','しっかり者で誰にでも面倒見がいい','ぶーちんの後輩で、トンじいの部下','行ってこ！見てこ！','#FDEDEA'],
 ['aya','アーヤ','健康コーチ・遠州弁','仲間','スポーツ万能のしっかり者。男は皆自分に「気がある」と思っている。肉体美が自慢','ぶーちんの後輩、トンじいの部下、チビえりの友人','やってみそ！／アンタ私のこと好きなんでしょ','#FFF3E0'],
 ['masi','マーシー','会社の仲間・マラソン','仲間','ひょうきんで明るいけど、繊細な一面も','LS社でぶーちんの同僚、カネっち部長の部下','あなたヤバい人ですね','#E8F1FB'],
 ['fa','ファー','エンちんの妹','仲間','しっかり者で、よく気が利く','エンちんの妹。ぶーちんには優しいが、夫のアンギエをよく叱る','お兄さん、元気あるよ？','#FDECEC'],
 ['angie','アンギエ','ファーの旦那・黒豚','仲間','お調子者で明るく元気なやんちゃ坊主','ぶーちんの義弟で、二人は仲良し','アンギエ、おなかすいた','#EFEFEF'],
 ['oz','OZ','前の会社の後輩・ネズミ','仲間','賢くて繊細。面倒見がよく、皆を助けてくれる','万能社のぶーちんの後輩','ハハハ、それは無理です','#F5EEE6'],
 /* ▼ 11/28 追加の5人。紹介文は仮（本人が12月の初段公開までに書き換える）。
    並びは [呼び名, 名前, 肩書き, 家族/仲間, 性格, 関係, ひとこと, 背景色]。ひとことを2つ以上にするときは「／」で区切る */
 ['mei','メイメイ','ぶーちんの次男','家族','ぼーっとしたひょうきん者。優しくて素直な甘えん坊','ぶーちんとエンちんの次男','よっしゃあ〜、雨で学校休みだわ','#FFF8E1'],
 ['mina','ミナみん','ぶーちんの先輩・飲み仲間','仲間','明るく優しい。いけないことにはガンと怒る','ぶーちんの飲み仲間で先輩。小次郎とは大の仲良し','代行呼んでちょーだい','#EDE7F6'],
 ['koji','小次郎','ぶーちんの先輩・飲み仲間','仲間','明るく陽気でマイペース。楽しく人なつっこい','ミナみんはもちろん、ぶーちん・エンちんとも仲良し','もうちょっと飲ませてよ','#E8F5E9'],
 ['take','タケちゃん','会社の大先輩','仲間','めちゃくちゃ前向きな努力家。老いてなお突貫小僧のような勢い','LS社のぶーちんの先輩。上司はカネっち部長','実はですねえ','#EFEBE9'],
 ['kane','カネっち部長','会社の上司','仲間','頭脳明晰で腰の低いキレ者営業マン','マーシーには強気だが、他には腰が低い。ぶーちん・タケちゃんの上司','マーシー、そういうとこだよ','#E3F2FD']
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
  if(tab==='otayori') body=OTAYORI.map(o=>`<div class="sec"><div class="small muted">${jpDate(o.d)}</div><h3 style="margin:2px 0 6px">${h(o.t)}</h3>${sayBoo(h(o.b).replace(/\n/g,'<br>'))}</div>`).join('');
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
/* 相関図の置き場所（x,y）。MAPH＝図の高さ */
const MAPN={oz:[110,140],kuro:[340,130],teru:[560,120],mei:[705,240],mina:[95,380],en:[675,450],boo:[390,560],koji:[110,610],fa:[680,690],ton:[110,830],angie:[660,930],masi:[110,1010],kane:[530,1050],take:[300,1130],aya:[130,1270],eri:[400,1290]}, MAPH=1400;
function soukanzu(){
  const N=MAPN;
  const E=[['boo','en','夫婦 ♥','#D9443F',0],['boo','teru','息子','#D9443F',0],['en','teru','','#D9443F',0],['en','fa','姉妹','#D9443F',0],['fa','angie','夫婦 ♥','#D9443F',0],['boo','fa','お兄さん','#D9443F',1],['boo','angie','カンペー仲間','#E08A00',1],
   ['boo','kuro','家の物知り','#2D8A57',0],['kuro','oz','友達','#2D8A57',0],['boo','oz','前の会社の後輩','#2D6CDF',0],['boo','ton','先輩・友人','#2D6CDF',0],['boo','masi','会社の仲間','#2D6CDF',0],
   ['masi','aya','コーチ仲間','#E08A00',0],['boo','aya','しごかれる','#E08A00',1],['boo','eri','お祓い','#8E5BD0',1],
   ['boo','mei','息子','#D9443F',0],['en','mei','','#D9443F',0],['teru','mei','兄弟','#D9443F',1],
   ['boo','mina','飲み仲間','#2D8A57',0],['boo','koji','飲み仲間','#2D8A57',0],['mina','koji','飲み友達','#2D8A57',0],
   ['boo','take','大先輩','#2D6CDF',0],['masi','take','大先輩','#2D6CDF',0],['boo','kane','上司','#2D6CDF',0],['masi','kane','マーシー、頼むよ！','#8E5BD0',1]];
  const OFF={'boo|angie':[-30,-10],'en|fa':[0,22],'boo|aya':[0,0],'masi|aya':[20,0],'boo|fa':[-40,-8],'boo|eri':[45,0],'boo|oz':[20,0],'teru|mei':[35,-35],'masi|kane':[0,-45],'boo|kuro':[0,20],'fa|angie':[0,10]};
  let ln='',lb='';
  for(const [a,b,t,c,d] of E){ const [x1,y1]=N[a],[x2,y2]=N[b];
    ln+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="6" ${d?'stroke-dasharray="14 10"':''} stroke-linecap="round"/>`;
    if(!t) continue; const o=OFF[a+'|'+b]||[0,0]; const f=({'boo|en':0.45,'boo|oz':0.45,'boo|aya':0.4,'boo|masi':0.5,'boo|take':0.6,'boo|eri':0.85})[a+'|'+b]||(a==='boo'?0.6:0.5); const mx=x1+(x2-x1)*f+o[0], my=y1+(y2-y1)*f+o[1]; const w=t.length*25+28;
    lb+=`<g><rect x="${mx-w/2}" y="${my-21}" width="${w}" height="42" rx="21" fill="#fff" stroke="${c}" stroke-width="4"/><text x="${mx}" y="${my+9}" text-anchor="middle" fill="${c}" class="sl">${h(t)}</text></g>`; }
  let nd='';
  for(const [k,[x,y]] of Object.entries(N)){ const big=k==='boo', r=big?92:70; const c=CHARA.find(z=>z[0]===k);
    nd+=`<g class="snode" data-go="chara/${k}"><circle cx="${x}" cy="${y}" r="${r}" fill="${big?'#FFF1C2':'#fff'}" stroke="${big?'#F6C915':'#1E1B14'}" stroke-width="6"/>
     <image href="${charaImg(k)}" x="${x-r+12}" y="${y-r+12}" width="${2*r-24}" height="${2*r-24}"/>
     <rect x="${x-c[1].length*15-18}" y="${y+r-16}" width="${c[1].length*30+36}" height="44" rx="22" fill="#1E1B14"/><text x="${x}" y="${y+r+15}" text-anchor="middle" class="sn">${h(c[1])}</text></g>`; }
  const leg=[['家族','#D9443F'],['仕事','#2D6CDF'],['友達・家','#2D8A57'],['いじり・コーチ','#E08A00'],['ツッコミ','#8E5BD0']].map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('');
  return `<div class="hleg smleg">${leg}<span>点線＝ときどき絡む</span></div>
  <div class="smap"><svg viewBox="0 0 780 ${MAPH}" role="img" aria-label="キャラの相関図"><style>.sl{font:900 26px sans-serif}.sn{font:900 28px sans-serif;fill:#fff}</style>${ln}${nd}${lb}
  <g><rect x="560" y="${MAPH-75}" width="210" height="66" rx="16" fill="#FFF5F8" stroke="#F4A7B9" stroke-width="3" stroke-dasharray="8 6"/><text x="665" y="${MAPH-46}" text-anchor="middle" font-size="22" font-weight="900" fill="#B0466A">レアキャラは</text><text x="665" y="${MAPH-20}" text-anchor="middle" font-size="20" fill="#B0466A">会うと仲間入り</text></g></svg></div>
  <p class="small muted">キャラを押すと、紹介のページが開きます。</p>`;
}
Object.assign(ACTS,{ cexpr:el=>{ UI.cExpr=[el.dataset.k,el.dataset.e]; render(); },
  chichiran:()=>sheet('📖 キャラクター大図鑑',`<p class="small muted" style="margin:0 0 6px">指で広げると大きくなります。</p><img src="${CHARA_ICHIRAN}" alt="ぶーちん劇場 キャラクター大図鑑" style="width:100%;border-radius:10px;display:block">`) });
