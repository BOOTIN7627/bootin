/* ===== 📖 便利な早見表（設計図♠♠「便利豆知識」、12/30）。和暦・単位・各県（旧国名・城・名物・見どころ）・世界遺産・お酒。
   ジュニアではお酒を出さない（設計図）。世界の国は sekai（世界の国の一覧）を使う。世界遺産は2026年7月の登録まで（27件）。 */
const BN_TABS=[['wareki','📅 和暦と年齢'],['tani','📏 単位'],['ken','🗾 各県'],['isan','🏯 世界遺産'],['sake','🍶 お酒']];
const BN_ERA=[['令和',2019,'5月1日から'],['平成',1989,'1月8日から'],['昭和',1926,'12月25日から'],['大正',1912,'7月30日から'],['明治',1868,'']];
const bnNum=v=>parseFloat(String(v||'').normalize('NFKC').replace(/,/g,''));
const bnEto=y=>['子（ねずみ）','丑（うし）','寅（とら）','卯（うさぎ）','辰（たつ）','巳（へび）','午（うま）','未（ひつじ）','申（さる）','酉（とり）','戌（いぬ）','亥（いのしし）'][((y-4)%12+12)%12];
const bnWa=y=>{ const out=[]; BN_ERA.forEach(([n,s],i)=>{ const end=i?BN_ERA[i-1][1]:9999; if(y>=s&&y<=end) out.push(n+(y-s+1===1?'元':y-s+1)+'年'); }); return out.reverse().join('・')||'明治より前'; };
function bnYear(y){ const now=+today().slice(0,4); if(!(y>=1868&&y<=now+50)) return '';
  const age=now-y; return `<div style="font-size:1.2rem;line-height:1.8"><b>西暦${y}年＝${bnWa(y)}</b><br>えと：${bnEto(y)}${age>=0?`<br>今年${age}歳（誕生日の前は${Math.max(age-1,0)}歳）`:''}</div>`; }
function bnWaBox(){ const y=bnNum(UI.bnY), e=UI.bnE||'昭和', n=bnNum(UI.bnN), s=(BN_ERA.find(x=>x[0]===e)||BN_ERA[2])[1];
  return `<div class="sec"><h3>西暦から</h3><div class="f"><label for="bn-y">西暦の年（例：1958）</label><input id="bn-y" inputmode="numeric" value="${h(UI.bnY||'')}"></div><div id="bn-yr">${bnYear(y)}</div></div>
    <div class="sec"><h3>和暦から</h3><div class="f"><label for="bn-e">元号</label><select id="bn-e">${BN_ERA.map(x=>`<option ${x[0]===e?'selected':''}>${x[0]}</option>`).join('')}</select></div><div class="f"><label for="bn-n">年（元年は1）</label><input id="bn-n" inputmode="numeric" value="${h(UI.bnN||'')}"></div><div id="bn-nr">${n>=1?bnYear(s+n-1):''}</div></div>
    <div class="sec"><h3>元号の始まり</h3>${BN_ERA.map(([n,s,d])=>`<div>${n}：${s}年${d?'（'+d+'）':''}</div>`).join('')}</div>`; }
/* [単位, 何にする, 倍率, 分け方] */
const BN_U=[['寸','cm',3.0303,'長さ'],['尺','cm',30.303,'長さ'],['間','m',1.8182,'長さ'],['町（長さ）','m',109.09,'長さ'],['里','km',3.9273,'長さ'],['インチ','cm',2.54,'長さ'],['フィート','cm',30.48,'長さ'],['ヤード','m',0.9144,'長さ'],['マイル','km',1.609344,'長さ'],
  ['坪','㎡',3.3058,'広さ'],['畳（目安）','㎡',1.62,'広さ'],['反','㎡',991.74,'広さ'],['町（広さ）','㎡',9917.4,'広さ'],['ヘクタール','㎡',10000,'広さ'],
  ['合','mL',180.39,'かさ'],['升','L',1.8039,'かさ'],['斗','L',18.039,'かさ'],['大さじ','mL',15,'かさ'],['小さじ','mL',5,'かさ'],['カップ（料理）','mL',200,'かさ'],
  ['匁','g',3.75,'重さ'],['斤（尺貫）','g',600,'重さ'],['貫','kg',3.75,'重さ'],['ポンド','g',453.59,'重さ'],['オンス','g',28.35,'重さ']];
const bnFmt=x=>x.toLocaleString('ja-JP',{maximumFractionDigits:x<10?3:x<1000?2:0});
function bnTaniOut(){ const u=BN_U.find(x=>x[0]===(UI.bnU||'坪'))||BN_U[9], v=bnNum(UI.bnV); if(!(v>=0)) return '<p class="small muted">数を入れてください。</p>';
  return `<div style="font-size:1.3rem;line-height:1.8"><b>${bnFmt(v)}${u[0].replace(/（.*?）/,'')} ＝ 約${bnFmt(v*u[2])}${u[1]}</b><br><span class="small">逆に　${bnFmt(v)}${u[1]} ＝ 約${bnFmt(v/u[2])}${u[0].replace(/（.*?）/,'')}</span></div>`; }
function bnTani(){ const groups=[...new Set(BN_U.map(u=>u[3]))];
  return `<div class="sec"><div class="f"><label for="bn-u">単位を選ぶ</label><select id="bn-u">${groups.map(g=>`<optgroup label="${g}">${BN_U.filter(u=>u[3]===g).map(u=>`<option ${u[0]===(UI.bnU||'坪')?'selected':''}>${u[0]}</option>`).join('')}</optgroup>`).join('')}</select></div>
    <div class="f"><label for="bn-v">数</label><input id="bn-v" inputmode="decimal" value="${h(UI.bnV??'1')}"></div><div id="bn-vr">${bnTaniOut()}</div></div>`; }
/* 県|旧国名|城|名物|見どころ */
const BN_KEN=`北海道|蝦夷地|五稜郭・松前城|ジンギスカン・海鮮・じゃがいも・乳製品|知床・富良野・小樽運河・函館の夜景
青森県|陸奥|弘前城|りんご・大間まぐろ・せんべい汁|奥入瀬渓流・十和田湖・三内丸山遺跡
岩手県|陸中など|盛岡城跡|わんこそば・盛岡冷麺・南部鉄器|中尊寺・龍泉洞・浄土ヶ浜
宮城県|陸前など|仙台城跡|牛たん・ずんだ餅・笹かまぼこ|松島・瑞巌寺・蔵王
秋田県|羽後など|久保田城跡|きりたんぽ・稲庭うどん・いぶりがっこ|角館の武家屋敷・田沢湖・男鹿半島
山形県|羽前・羽後|山形城跡|さくらんぼ・米沢牛・芋煮|山寺（立石寺）・銀山温泉・蔵王の樹氷
福島県|岩代・磐城|鶴ヶ城（会津若松城）|桃・喜多方ラーメン・赤べこ|大内宿・五色沼・猪苗代湖
茨城県|常陸など|水戸城跡|納豆・あんこう・メロン|偕楽園・袋田の滝・ひたち海浜公園
栃木県|下野|宇都宮城址公園|いちご・宇都宮餃子・ゆば|日光東照宮・華厳の滝・那須高原
群馬県|上野|沼田城跡|こんにゃく・水沢うどん・焼きまんじゅう|草津温泉・伊香保温泉・尾瀬
埼玉県|武蔵|川越城本丸御殿|草加せんべい・狭山茶・深谷ねぎ|川越の蔵の町並み・長瀞・秩父神社
千葉県|下総・上総・安房|大多喜城|落花生・なめろう・しょうゆ|成田山新勝寺・鴨川・犬吠埼
東京都|武蔵など|江戸城跡（皇居）|江戸前寿司・もんじゃ焼き・深川めし|浅草寺・東京スカイツリー・高尾山
神奈川県|相模・武蔵|小田原城|しゅうまい・かまぼこ・しらす|鎌倉の大仏・箱根・横浜中華街
新潟県|越後・佐渡|春日山城跡|米・へぎそば・笹団子・日本酒|佐渡島・清津峡・弥彦神社
富山県|越中|高岡城跡|ますのすし・白えび・ホタルイカ|黒部ダム・立山・五箇山
石川県|加賀・能登|金沢城|加賀料理・のどぐろ・金箔|兼六園・ひがし茶屋街・能登半島
福井県|越前・若狭|丸岡城|越前がに・ソースカツ丼・越前そば|東尋坊・永平寺・恐竜博物館
山梨県|甲斐|甲府城跡|ぶどう・桃・ほうとう|富士五湖・昇仙峡・忍野八海
長野県|信濃|松本城|信州そば・おやき・りんご・野沢菜|善光寺・上高地・軽井沢
岐阜県|美濃・飛騨|岐阜城|飛騨牛・鮎・朴葉みそ|白川郷・高山の古い町並み・下呂温泉
静岡県|駿河・遠江・伊豆|掛川城・駿府城公園|お茶・うなぎ・桜えび・みかん|富士山・三保の松原・熱海温泉
愛知県|尾張・三河|名古屋城・犬山城|みそかつ・ひつまぶし・きしめん|熱田神宮・明治村・香嵐渓
三重県|伊勢・伊賀・志摩など|伊賀上野城|松阪牛・伊勢えび・伊勢うどん|伊勢神宮・熊野古道・英虞湾
滋賀県|近江|彦根城|近江牛・鮒ずし|琵琶湖・比叡山延暦寺・黒壁の町並み
京都府|山城・丹波・丹後|二条城|京料理・湯豆腐・八つ橋・宇治茶|清水寺・金閣寺・天橋立
大阪府|摂津・河内・和泉|大阪城|たこ焼き・お好み焼き・串かつ|道頓堀・住吉大社・万博記念公園
兵庫県|播磨・但馬・淡路など|姫路城|神戸牛・明石焼き・松葉がに|有馬温泉・城崎温泉・神戸港
奈良県|大和|大和郡山城跡|柿の葉ずし・三輪そうめん・奈良漬|東大寺・法隆寺・吉野山
和歌山県|紀伊|和歌山城|梅干し・みかん・和歌山ラーメン|高野山・那智の滝・白浜温泉
鳥取県|因幡・伯耆|鳥取城跡|二十世紀梨・松葉がに・らっきょう|鳥取砂丘・大山・水木しげるロード
島根県|出雲・石見・隠岐|松江城|出雲そば・しじみ|出雲大社・石見銀山・足立美術館
岡山県|備前・備中・美作|岡山城・備中松山城|桃・マスカット・きびだんご・ばらずし|後楽園・倉敷美観地区・蒜山高原
広島県|安芸・備後|広島城・福山城|かき・広島お好み焼き・もみじまんじゅう|厳島神社・原爆ドーム・尾道
山口県|周防・長門|萩城跡|ふぐ・瓦そば|錦帯橋・秋吉台・角島大橋
徳島県|阿波|徳島城跡|すだち・鳴門金時・徳島ラーメン|鳴門の渦潮・祖谷のかずら橋・阿波おどり
香川県|讃岐|丸亀城・高松城跡|讃岐うどん・骨付鳥・オリーブ|金刀比羅宮・栗林公園・小豆島
愛媛県|伊予|松山城|みかん・鯛めし・じゃこ天|道後温泉・しまなみ海道・内子の町並み
高知県|土佐|高知城|かつおのたたき・ゆず・皿鉢料理|桂浜・四万十川・足摺岬
福岡県|筑前・筑後・豊前|福岡城跡|博多ラーメン・もつ鍋・明太子|太宰府天満宮・門司港・柳川の川下り
佐賀県|肥前|唐津城|佐賀牛・呼子のいか・有田焼|吉野ヶ里遺跡・祐徳稲荷神社・虹の松原
長崎県|肥前・壱岐・対馬|島原城|ちゃんぽん・カステラ・皿うどん|グラバー園・ハウステンボス・雲仙
熊本県|肥後|熊本城|馬刺し・からしれんこん・すいか|阿蘇山・黒川温泉・天草
大分県|豊後・豊前|岡城跡|関あじ・とり天・しいたけ・かぼす|別府温泉・湯布院・宇佐神宮
宮崎県|日向|飫肥城|宮崎牛・チキン南蛮・マンゴー|高千穂峡・青島神社・日南海岸
鹿児島県|薩摩・大隅|鹿児島城跡（鶴丸城）|黒豚・さつま揚げ・さつまいも・焼酎|桜島・屋久島・指宿の砂むし温泉
沖縄県|琉球|首里城公園|沖縄そば・ゴーヤーチャンプルー・黒糖|美ら海水族館・国際通り・石垣島`.split('\n').map(l=>{ const [n,old,castle,food,see]=l.split('|'); return {n,old,castle,food,see}; });
const bnKenName=()=>{ if(UI.bnK) return UI.bnK; const a=String((S.set.home&&S.set.home.addr)||''); return (BN_KEN.find(k=>a.includes(k.n))||BN_KEN[33]).n; };
const bnMap=q=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
function bnKenBox(){ const q=(UI.bnQ||'').trim();
  if(q){ const L=BN_KEN.filter(k=>Object.values(k).join(' ').includes(q)); return L.map(k=>`<button class="row" data-act="bnken" data-k="${k.n}"><span class="em">🗾</span><span class="t"><b>${k.n}</b><span>${h(k.old+'　'+k.castle)}</span></span></button>`).join('')||'<p class="small muted">見つかりませんでした。</p>'; }
  const k=BN_KEN.find(x=>x.n===bnKenName()), line=(a,b)=>`<div style="margin-bottom:8px"><span class="small muted">${a}</span><br>${h(b)}</div>`;
  return `<div class="sec"><h3>${k.n}</h3>${line('旧国名（むかしの国の名前）',k.old)}${line('城・城跡',k.castle)}${line('名物',k.food)}${line('見どころ',k.see)}
    <div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="${bnMap(k.n+' 観光')}">🗺️ 地図で見どころ</a><a class="btn plain" target="_blank" rel="noopener" href="${bnMap(k.n+' 名物 ランチ')}">🍴 名物の店</a></div>
    <div class="btns"><button class="btn plain" data-go="trips">🧳 旅行の計画へ</button></div></div>`; }
function bnKen(){ const cur=bnKenName();
  return `<div class="f"><label for="bn-k">県を選ぶ</label><select id="bn-k">${BN_KEN.map(k=>`<option ${k.n===cur?'selected':''}>${k.n}</option>`).join('')}</select></div>${searchBox('bn-q','城や名物の名前でさがす',UI.bnQ)}<div id="bn-kl">${bnKenBox()}</div>`; }
const BN_ISAN=[['法隆寺地域の仏教建造物',1993,'奈良県'],['姫路城',1993,'兵庫県'],['屋久島',1993,'鹿児島県',1],['白神山地',1993,'青森県・秋田県',1],['古都京都の文化財',1994,'京都府・滋賀県'],['白川郷・五箇山の合掌造り集落',1995,'岐阜県・富山県'],['原爆ドーム',1996,'広島県'],['厳島神社',1996,'広島県'],['古都奈良の文化財',1998,'奈良県'],['日光の社寺',1999,'栃木県'],['琉球王国のグスク及び関連遺産群',2000,'沖縄県'],['紀伊山地の霊場と参詣道',2004,'和歌山県・奈良県・三重県'],['知床',2005,'北海道',1],['石見銀山遺跡とその文化的景観',2007,'島根県'],['平泉',2011,'岩手県'],['小笠原諸島',2011,'東京都',1],['富士山',2013,'静岡県・山梨県'],['富岡製糸場と絹産業遺産群',2014,'群馬県'],['明治日本の産業革命遺産',2015,'九州・山口など8県'],['ル・コルビュジエの建築作品（国立西洋美術館）',2016,'東京都'],['宗像・沖ノ島と関連遺産群',2017,'福岡県'],['長崎と天草地方の潜伏キリシタン関連遺産',2018,'長崎県・熊本県'],['百舌鳥・古市古墳群',2019,'大阪府'],['奄美大島・徳之島・沖縄島北部及び西表島',2021,'鹿児島県・沖縄県',1],['北海道・北東北の縄文遺跡群',2021,'北海道・青森県・岩手県・秋田県'],['佐渡島の金山',2024,'新潟県'],['飛鳥・藤原の宮都',2026,'奈良県']];
function bnIsan(){ return `<p>日本の世界遺産は${BN_ISAN.length}件（文化${BN_ISAN.filter(x=>!x[3]).length}・自然${BN_ISAN.filter(x=>x[3]).length}）です。押すと地図が開きます。</p><div class="list">${BN_ISAN.map(([n,y,p,nat])=>`<a class="row" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="${bnMap(n)}"><span class="em">${nat?'🌳':'🏯'}</span><span class="t"><b>${n}</b><span>${y}年　${p}</span></span></a>`).join('')}</div>`; }
/* お酒：純アルコール量（g）＝量(mL)×度数÷100×0.8 */
const BN_SAKE=[['ビール（中びん1本）',500,5],['ビール（350mL缶）',350,5],['日本酒（1合）',180,15],['焼酎（0.6合）',110,25],['ワイン（グラス1杯）',120,12],['ウイスキー（ダブル1杯）',60,43],['チューハイ（350mL缶・7%）',350,7]];
const bnAl=(ml,pc)=>Math.round(ml*pc/100*0.8);
function bnSakeOut(){ const ml=bnNum(UI.bnMl), pc=bnNum(UI.bnPc); return ml>0&&pc>0?`<div style="font-size:1.3rem"><b>純アルコール　約${bnAl(ml,pc)}g</b></div>`:''; }
function bnSake(){ return `<div class="sec"><h3>1杯の中のアルコール</h3>${BN_SAKE.map(([n,ml,pc])=>`<div>${n}：約${bnAl(ml,pc)}g</div>`).join('')}<p class="small muted">厚生労働省の目安では、生活習慣病の危険が高まるのは1日あたり男性40g以上、女性20g以上です。少なくても体に合わない人がいます。薬を飲んでいる人は医師や薬剤師に確かめてください。飲んだら運転はできません。</p></div>
  <div class="sec"><h3>自分で計算する</h3><div class="f"><label for="bn-ml">飲んだ量（mL）</label><input id="bn-ml" inputmode="decimal" value="${h(UI.bnMl||'')}"></div><div class="f"><label for="bn-pc">度数（％）</label><input id="bn-pc" inputmode="decimal" value="${h(UI.bnPc||'')}"></div><div id="bn-sr">${bnSakeOut()}</div></div>`; }
function vBenri(){ const jr=S.set.mode==='student', tabs=BN_TABS.filter(t=>!(jr&&t[0]==='sake'));
  const tab=tabs.some(t=>t[0]===UI.bnTab)?UI.bnTab:'wareki', body={wareki:bnWaBox,tani:bnTani,ken:bnKen,isan:bnIsan,sake:bnSake}[tab]();
  return sub('📖 便利な早見表',`<div class="chips">${tabs.map(([k,n])=>`<button class="chip" aria-pressed="${tab===k}" data-act="bntab" data-k="${k}">${n}</button>`).join('')}</div>${body}
    <div class="btns"><button class="btn plain" data-go="sekai">🌏 世界の国の一覧へ</button></div>`,{crumb:'NEWS・知識 › 教養・知識',noNext:1}); }
document.addEventListener('input',e=>{ const id=e.target.id||'', v=e.target.value, put=(i,t)=>{ const el=document.getElementById(i); if(el) el.innerHTML=t; };
  if(id==='bn-y'){ UI.bnY=v; put('bn-yr',bnYear(bnNum(v))); }
  else if(id==='bn-n'){ UI.bnN=v; const s=(BN_ERA.find(x=>x[0]===(UI.bnE||'昭和'))||BN_ERA[2])[1], n=bnNum(v); put('bn-nr',n>=1?bnYear(s+n-1):''); }
  else if(id==='bn-v'){ UI.bnV=v; put('bn-vr',bnTaniOut()); }
  else if(id==='bn-q'){ UI.bnQ=v; put('bn-kl',bnKenBox()); }
  else if(id==='bn-ml'){ UI.bnMl=v; put('bn-sr',bnSakeOut()); }
  else if(id==='bn-pc'){ UI.bnPc=v; put('bn-sr',bnSakeOut()); } });
document.addEventListener('change',e=>{ const id=e.target.id||''; if(id==='bn-e'){ UI.bnE=e.target.value; render(); } else if(id==='bn-u'){ UI.bnU=e.target.value; render(); } else if(id==='bn-k'){ UI.bnK=e.target.value; UI.bnQ=''; render(); } });
Object.assign(ACTS,{ bntab:(el,d)=>{ UI.bnTab=d.k; render(); }, bnken:(el,d)=>{ UI.bnK=d.k; UI.bnQ=''; render(); } });
