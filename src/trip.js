
/* ===== 旅行計画（10件まで）→ 行程の組み立て・旅のしおり・車の運行計画表・A4縦で印刷/PDF（11/28 本人の要望） =====
   費用ゼロ版：AIは使わず、行きたい場所の順番と「移動の目安（国土地理院の住所検索で距離→交通手段ごとの速さ）」で組み立てる。
   クロにゃん（AI）が自動で組み立てる形は後の段階（CC♥♥）。
   S.trips=[{id,name,from,to,memo,start,startTime,dayStart,mode,members,stops:[{id,day,ord,time,name,addr,tel,hp,memo,move,mv,stay,km,lat,lon,driver}]}] */
const MOVES=['','🚃 電車','🚗 車','🚙 レンタカー','🚌 バス','🚢 船','✈️ 飛行機','🚶 歩き','🚕 タクシー'];
const MOVE_KMH={'🚃 電車':45,'🚗 車':40,'🚙 レンタカー':40,'🚌 バス':25,'🚢 船':25,'✈️ 飛行機':450,'🚶 歩き':4,'🚕 タクシー':30};
const MOVE_ADD={'🚃 電車':15,'✈️ 飛行機':90,'🚢 船':20,'🚌 バス':10};   /* 乗りかえ・待ち時間の目安 */
const isCar=m=>m==='🚗 車'||m==='🚙 レンタカー'||m==='🚕 タクシー';
/* 移動時間の目安（分）。車は長い距離なら高速道路の速さで */
function mvEst(km,mode){ if(km==null||!MOVE_KMH[mode]) return 0; let v=MOVE_KMH[mode]; if(isCar(mode)) v=km>60?75:km>20?50:30; return Math.max(5,Math.round(km/v*60+(MOVE_ADD[mode]||0))); }
const t2m=t=>{ if(!t) return null; const [a,b]=t.split(':').map(Number); return a*60+(b||0); };
const m2t=m=>{ m=Math.max(0,Math.round(m)); return pad(Math.floor(m/60)%24)+':'+pad(m%60); };
const mnTxt=m=>m>=60?`${Math.floor(m/60)}時間${m%60?m%60+'分':''}`:`${m}分`;
/* 子ども連れ：kids＝'' なし／'baby' 乳幼児（0〜3才）／'small' 幼児・小学生 */
const KIDS=[['','いない'],['baby','乳幼児（0〜3才）がいる'],['small','幼児・小学生がいる']];
const restEvery=tr=>tr.kids==='baby'?60:tr.kids==='small'?90:120;
const stayAdd=tr=>tr.kids==='baby'?30:tr.kids==='small'?15:0;
function tripBring(tr){ const n=(+tr.adults||0)+(+tr.children||0); const L=['保険証（コピーでも）','お金・カード','スマホと充電器','常備薬'];
  if(tripDays(tr)>1) L.push('着替え（'+(tripDays(tr)-1)+'泊分）','洗面道具');
  if(tripHasCar(tr)) L.push('運転免許証','ETCカード','酔い止め');
  if(tr.shachu) L.push('寝袋・毛布','マット','窓の目隠し（シェード）','ポータブル電源・ライト','ごみ袋');
  if(tr.kids==='baby') L.push('おむつ・おしりふき','ミルク・哺乳びん・離乳食','母子手帳・こどもの保険証','着替え（多めに）','抱っこひも・ベビーカー','ビニール袋');
  if(tr.kids==='small') L.push('こどもの保険証','おやつ・飲み物','着替え1組','ハンカチ・ティッシュ','車や電車で遊べるもの');
  return L; }
const isRail=m=>m==='🚃 電車'||m==='🚌 バス'||m==='✈️ 飛行機'||m==='🚢 船';
const placeQ=s=>s?(s.addr||s.name||''):'';
function transitLinks(from,to,date,time){ if(!from||!to) return '';
  const g=`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&travelmode=transit`;
  let y=`https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&type=1`;
  if(date&&time){ const [Y,M,D]=date.split('-'); const [hh,mm]=time.split(':'); y+=`&y=${Y}&m=${M}&d=${D}&hh=${+hh}&m1=${mm[0]}&m2=${mm[1]}`; }
  return `<a class="mini" href="${y}" target="_blank" rel="noopener">🚃 乗換案内</a><a class="mini" href="${g}" target="_blank" rel="noopener">🗺️ 電車の道順</a>`; }
/* 名前から場所を探す（国土地理院・無料）。住所らしい名前が返ってきたら住所の目安にする */
async function tripGeo(q){ try{ const r=await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q='+encodeURIComponent(q)); const j=await r.json();
  if(j&&j[0]){ const [lon,lat]=j[0].geometry.coordinates; const ti=(j[0].properties&&j[0].properties.title)||''; return {lat:+lat,lon:+lon,title:/[都道府県]/.test(ti)?ti:''}; } }catch(e){} return null; }
function tripDays(tr){ return tr.from&&tr.to?Math.max(1,Math.round((parseD(tr.to)-parseD(tr.from))/864e5)+1):1; }
function tripStops(tr,d){ return (tr.stops||[]).filter(s=>(+s.day||1)===d).sort((a,b)=>((a.ord??999)-(b.ord??999))||(a.time||'99').localeCompare(b.time||'99')); }
/* 行程を組み立てる：出発時刻から、移動時間＋滞在時間を足していく。車は2時間ごとに休憩を入れる */
function tripPlan(tr){
  const days=[]; const nd=tripDays(tr); let prevPt=tr.start?{name:tr.start,lat:tr.slat,lon:tr.slon}:null;
  const inn=tr.inn?{name:tr.inn,lat:tr.ilat,lon:tr.ilon}:null;
  for(let d=1;d<=nd;d++){
    let cur=t2m(d===1?(tr.startTime||'08:00'):(tr.dayStart||'09:00')); const rows=[]; let drive=0, sumKm=0, sumDrive=0;
    if(d===1&&tr.start) rows.push({kind:'start',name:tr.start,dep:cur});
    else if(d>1&&inn){ rows.push({kind:'start',name:'🏨 '+inn.name,dep:cur}); prevPt=inn; }
    else if(d>1&&prevPt) rows.push({kind:'start',name:prevPt.name,dep:cur});
    const legs=tripStops(tr,d).map(s=>({s,mode:s.move||tr.mode||''}));
    if(d<nd&&inn){ const last=legs.length?legs[legs.length-1]:null; const km=last&&last.s.lat!=null&&inn.lat!=null?Math.round(kmBetween(last.s.lat,last.s.lon,inn.lat,inn.lon)*1.3*10)/10:null;
      legs.push({s:{id:'inn',name:'🏨 '+inn.name+'（泊まる所）',km,stay:0,inn:1},mode:tr.mode||''}); }
    for(const L of legs){ const s=L.s, mode=L.mode;
      let mv=+s.mv||mvEst(s.km,mode); if(!mv&&rows.length) mv=30;
      let rest=0; const RE=restEvery(tr); if(isCar(mode)&&mv){ rest=Math.floor((drive+mv)/RE); drive=(drive+mv)%RE; }
      const fixed=t2m(s.time); const arr=fixed!=null?fixed:cur+mv+rest*15; const st0=s.stay!=null&&s.stay!==''?+s.stay:60; const stay=st0+(!s.inn&&st0>0?stayAdd(tr):0);
      rows.push({kind:'stop',s,mode,mv,rest,fromName:String((prevPt&&prevPt.name)||'').replace(/^🏨 /,'').replace(/（泊まる所）$/,''),from:cur,arr,dep:arr+stay,stay,km:s.km,est:!s.mv});
      if(isCar(mode)){ sumDrive+=mv; sumKm+=s.km||0; }
      cur=arr+stay; prevPt=s;
    }
    days.push({d,date:tr.from?addDays(tr.from,d-1):'',rows,sumKm,sumDrive});
  }
  return days;
}
function tripWishTxt(tr){ const w=tr.wish||{}; return [w.eat?'食べたいもの：'+w.eat:'',w.see?'見たい・したいこと：'+w.see:'',w.move?'移動の希望：'+w.move:''].filter(Boolean).join('\n'); }
const tripHasCar=tr=>[tr.mode,...(tr.stops||[]).map(s=>s.move)].some(isCar);
function tripPeople(tr){ const a=+tr.adults||0, c=+tr.children||0; if(!a&&!c) return ''; return `${a+c}人（大人${a}${c?`・子ども${c}`:''}）`+(tr.kids==='baby'?'・乳幼児連れ':tr.kids==='small'?'・子ども連れ':''); }
function tripDateTxt(tr){ return tr.from?jpDate(tr.from)+(tr.to&&tr.to!==tr.from?' 〜 '+jpDate(tr.to):''):'日にち未定'; }
const OMA_LIKE=['温泉','自然・景色','おいしい物・食べ歩き','歴史・街歩き','海','山・高原','花・紅葉','買い物','子どもが楽しめる','のんびり過ごす'];
function omaNights(n){ return n?`<div class="f"><label>夜ごとの泊まり方</label>${[...Array(n)].map((_,i)=>`<div class="two" style="align-items:center;margin-bottom:4px"><span>${i+1}日目の夜</span><select class="om-ng"><option>宿（旅館・ホテル）</option><option>🚐 車中泊</option></select></div>`).join('')}</div>`:''; }
document.addEventListener('change',ev=>{ if(ev.target&&ev.target.id==='om-n'){ UI.omaN=+ev.target.value; const b=$('#om-ngs'); if(b) b.innerHTML=omaNights(UI.omaN); } });
function vTripOmakase(){
  const n=+(UI.omaN??2);
  return sub('行き先をおまかせで探す',`${sayBoo('いつ・何泊・好みを選ぶと、ジェミニ（Googleの無料のAI）への頼み文を作るよ。候補が3つ返ってくるよ。')}
  <div class="sec"><div class="two"><div class="f"><label for="om-d">行く日（だいたいで）</label><input id="om-d" type="date"></div><div class="f"><label for="om-n">何泊</label><select id="om-n">${[0,1,2,3,4,5,6,7].map(i=>`<option value="${i}" ${i===n?'selected':''}>${i?i+'泊'+(i+1)+'日':'日帰り'}</option>`).join('')}</select></div></div>
  <div class="f"><label for="om-s">出発する場所</label><button class="btn plain" type="button" data-act="omahome" style="margin:0 0 6px">🏠 自宅から出発する</button><input id="om-s" placeholder="例：静岡市"></div>
  <div class="f"><label for="om-m">行き方</label><select id="om-m">${['車','電車・新幹線','どちらでも'].map(x=>`<option>${x}</option>`).join('')}</select></div>
  <div id="om-ngs">${omaNights(n)}</div>
  <div class="f"><label>好み（いくつでも）</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${OMA_LIKE.map(x=>`<label class="chip"><input type="checkbox" class="om-lk" value="${x}"> ${x}</label>`).join('')}</div></div>
  <label class="ck"><input type="checkbox" id="om-c" checked> 混んでいる所はなるべく避けたい</label>
  <div class="f"><label for="om-w">ほかに希望（なくてもよい）</label><input id="om-w" placeholder="例：妻と2人、運転は片道4時間まで"></div>
  <div class="btns"><button class="btn big w" data-act="omago">💬 ジェミニに候補を出してもらう</button></div>
  <ol class="small" style="margin:4px 0 0;padding-left:1.3em;line-height:1.7"><li>押すと頼み文がコピーされ、ジェミニが開きます</li><li>ジェミニの入力欄に<b>貼り付けて</b>送ると、候補が3つ出ます</li><li>気に入った候補を「この案で行程を詳しく」と頼み、答えをコピー</li><li>BOOTINの「旅行計画」→「📋 ジェミニなどで作った計画を貼り付けて作る」に貼ると、しおりになります</li></ol></div>
  <div class="btns"><button class="btn plain w" data-act="stk" data-k="car" data-then="stay">🚐 車中泊できる所・宿・キャンプ場をさがす</button></div>`,{crumb:'おたのしみ › 旅行'}); }
/* ===== 12/13 本人：宿・キャンプ・車中泊をさがす（店・施設を探すと同じ形：何を→どこで→大きな「さがす」） ===== */
const STAY_K=[['inn','🏨','旅館・ホテル','ホテル 旅館'],['camp','⛺','キャンプ場','キャンプ場'],['car','🚐','車中泊スポット','RVパーク']];
UI.stK=UI.stK||'inn'; UI.stA=UI.stA||''; UI.stOther=UI.stOther||false;
function stayUrl(site){ const e=encodeURIComponent, a=UI.stA.trim(), k=STAY_K.find(x=>x[0]===UI.stK);
  const g=q=>`https://www.google.com/search?q=${e(q)}`;
  if(site==='rakuten') return g('楽天トラベル '+(a||'')+' 宿');
  if(site==='jalan') return g('じゃらん '+(a||'')+' 宿');
  if(site==='nap') return g('なっぷ キャンプ場 '+(a||''));
  if(site==='rv') return g('RVパーク '+(a||'')+' 日本RV協会');
  if(site==='michi') return `https://www.google.com/maps/search/?api=1&query=${e('道の駅 '+a)}`;
  if(site==='onsen') return `https://www.google.com/maps/search/?api=1&query=${e('日帰り温泉 '+a)}`;
  return `https://www.google.com/maps/search/?api=1&query=${e((a?k[3]+' '+a:k[3]))}`; }
document.addEventListener('input',ev=>{ if(ev.target&&ev.target.id==='sta'){ UI.stA=ev.target.value; const w=$('#stwh'); if(w) w.textContent=(UI.stA.trim()?UI.stA.trim()+'のまわり':'今いる場所のまわり')+'・Googleマップ'; } });
function vStay(){
  const ha=homeArea(); const hm=[ha.pref,ha.city].filter(Boolean).join('');
  const where=[['','📍 今いる場所'],...(hm?[[hm,'🏠 自宅のまわり']]:[])]; const k=STAY_K.find(x=>x[0]===UI.stK);
  const wh=UI.stA.trim()?UI.stA.trim()+'のまわり':'今いる場所のまわり';
  const sub2={inn:[['rakuten','楽天トラベル'],['jalan','じゃらん']],camp:[['nap','なっぷ（キャンプ場の予約）']],car:[['rv','RVパークの公式の一覧'],['michi','道の駅'],['onsen','近くの日帰り温泉']]}[UI.stK];
  return sub('宿・キャンプ・車中泊をさがす',`<h3 class="fdh">何をさがしますか？</h3>
  <div class="osgrid">${STAY_K.map(([id,em,n])=>`<button class="ostile" aria-pressed="${UI.stK===id}" data-act="stk" data-k="${id}" style="${UI.stK===id?'outline:3px solid currentColor':''}"><span class="em">${em}</span><b>${n}</b></button>`).join('')}</div>
  <div class="chips cwrap fdwh" style="margin-top:8px"><span class="small muted">場所：</span>${where.map(([v2,t])=>`<button class="chip" aria-pressed="${UI.stA===v2&&!UI.stOther}" data-act="stwhere" data-a="${h(v2)}">${t}</button>`).join('')}<button class="chip" aria-pressed="${!!UI.stOther}" data-act="stother">✏️ ほかの場所</button></div>
  ${UI.stOther?`<div class="sbrow fdwhere"><input id="sta" type="search" enterkeyhint="search" value="${h(UI.stA)}" placeholder="行き先の町や駅（例：黒部、軽井沢）" aria-label="場所を自分で入れる"><button type="button" class="btn sgo" data-act="stgo">さがす</button></div>`:''}
  <button class="btn big fdgo" data-act="stgo">🔍 さがす「${k[2]}」<small id="stwh">${h(wh)}・Googleマップ</small></button>
  <div class="fdsub"><span class="small muted">ほかのサイト：</span>${sub2.map(([s2,n])=>`<button class="mini" data-act="stgo" data-s="${s2}">${n}</button>`).join('')}</div>
  ${UI.stK==='car'?'<p class="small muted" style="margin:6px 0 0">車中泊は、RVパーク・オートキャンプ場・車中泊を認めている道の駅で。禁止の道の駅もあるので、行く前に確かめてください。</p>':''}
  ${UI.stK==='inn'?'<p class="small muted" style="margin:6px 0 0">予約は楽天トラベル・じゃらんなどのサイトで行います。</p>':''}
  <div class="btns" style="margin-top:10px"><button class="btn plain" data-go="trips">🧳 旅行計画へ</button><button class="btn plain" data-go="trips/omakase">🧭 行き先をおまかせで探す</button></div>`,{crumb:'おたのしみ › 旅行'}); }
function vTrips(id){
  if(id==='omakase') return vTripOmakase();
  const L=S.trips||[]; const tr=id&&id!=='new'?L.find(x=>x.id===id):null;
  if(id==='new'||(tr&&UI.tripEdit===tr.id)){ const x=tr||{name:'',from:'',to:'',memo:'',start:'',startTime:'08:00',dayStart:'09:00',mode:'🚗 車',members:''};
    if(!tr&&L.length>=10) return sub('旅行計画','<p>旅行計画は10件までです。古いものを削除してから作ってください。</p>');
    return sub(tr?'旅行を直す':'旅行を作る',`<form class="sec" data-form="trip" data-id="${tr?tr.id:''}">
      <div class="f"><label for="tp-n">旅行の名前</label><input id="tp-n" name="name" required value="${h(x.name)}" placeholder="例：京都 紅葉旅行"></div>
      <div class="two"><div class="f"><label for="tp-f">行く日</label><input id="tp-f" type="date" name="from" value="${h(x.from)}"></div><div class="f"><label for="tp-t">帰る日</label><input id="tp-t" type="date" name="to" value="${h(x.to)}"></div></div>
      <div class="f"><label for="tp-s">出発する場所</label><button class="btn plain" type="button" data-act="triphome" style="margin:0 0 6px">🏠 自宅から出発する</button><input id="tp-s" name="start" value="${h(x.start||'')}" placeholder="例：自宅、静岡駅"></div>
      <div class="two"><div class="f"><label for="tp-st">出発の時刻（1日目）</label>${timeSel('startTime',x.startTime||'08:00','tp-st')}</div><div class="f"><label for="tp-ds">2日目からの出発</label>${timeSel('dayStart',x.dayStart||'09:00','tp-ds')}</div></div>
      <div class="f"><label for="tp-inn">泊まる所（泊まりのとき）</label><input id="tp-inn" name="inn" value="${h(x.inn||'')}" placeholder="例：京都〇〇ホテル／〇〇RVパーク（名前か住所）"><label class="ck" style="margin-top:4px"><input type="checkbox" name="shachu" ${x.shachu?'checked':''}> 🚐 車中泊（持ち物に寝袋などが入ります）</label></div>
      <div class="f"><label for="tp-mo">主な交通手段</label><select id="tp-mo" name="mode">${MOVES.map(m=>`<option value="${m}" ${m===(x.mode||'')?'selected':''}>${m||'― 選ばない ―'}</option>`).join('')}</select></div>
      <div class="two"><div class="f"><label for="tp-ad">大人の人数</label><input id="tp-ad" name="adults" type="number" min="0" value="${h(x.adults||'')}" placeholder="例：2"></div><div class="f"><label for="tp-ch">子どもの人数</label><input id="tp-ch" name="children" type="number" min="0" value="${h(x.children||'')}" placeholder="例：1"></div></div>
      <div class="f"><label for="tp-kd">小さい子ども</label><select id="tp-kd" name="kids">${KIDS.map(([k,n])=>`<option value="${k}" ${k===(x.kids||'')?'selected':''}>${n}</option>`).join('')}</select><span class="small muted">子ども連れだと、休憩を多めに・見学の時間を長めにして組み立て、持ち物の例も変わります。</span></div>
      <div class="sec tpwish" style="margin:4px 0 10px"><h3 style="margin-top:0">✨ 旅の希望（わかる所だけ）</h3>
      <div class="f"><label for="tp-pl">行きたい場所</label><span class="small muted" style="display:block;margin:-2px 0 4px">1か所ずつ入れてください。足りなければ「＋ 行きたい場所を足す」で増やせます。</span><div id="tp-pls">${[1,2,3].map(n=>`<input ${n===1?'id="tp-pl" ':''}name="places" placeholder="${n===1?'例：黒部ダム':n===2?'例：富山駅':'例：兼六園'}" style="margin-bottom:6px">`).join('')}</div><button class="btn plain" type="button" data-act="tpplus">＋ 行きたい場所を足す</button><button class="btn plain" type="button" data-act="tpsights" style="margin-top:6px">🗺️ 観光名所の候補を見る</button><span class="small muted" style="display:block">${tr?'ここに入れた場所は行程に足されます（今ある場所はそのまま）。':'入れた場所は、そのまま行程に並びます。順番や何日目かは後で直せます。'}</span></div>
      <div class="f"><label for="tp-eat">食べたいもの</label><input id="tp-eat" name="weat" value="${h((x.wish||{}).eat||'')}" placeholder="例：寿司、白えび、ブラックラーメン"></div>
      <div class="f"><label for="tp-see">見たい・したいこと</label><input id="tp-see" name="wsee" value="${h((x.wish||{}).see||'')}" placeholder="例：トロッコ電車、温泉、紅葉"></div>
      <div class="f"><label for="tp-mvw">移動の希望</label><input id="tp-mvw" name="wmove" value="${h((x.wish||{}).move||'')}" placeholder="例：富山までは新幹線、そこからレンタカー"></div>
      <span class="small muted">希望は、旅行の画面の「💬 ジェミニに相談する」で一緒に渡して、行程を作ってもらえます。</span></div>
      <div class="f"><label for="tp-mb">行く人（しおりに載ります）</label><input id="tp-mb" name="members" value="${h(x.members||'')}" placeholder="例：父・母・ゆうた"></div>
      <div class="f"><label for="tp-m">持ち物・ひとこと（しおりに載ります）</label><textarea id="tp-m" name="memo" rows="3" placeholder="例：保険証、充電器、雨具">${h(x.memo||'')}</textarea></div>
      <div class="btns"><button class="btn" type="submit">登録する</button>${tr?`<button class="btn danger" type="button" data-act="tripdel" data-id="${tr.id}">削除</button>`:''}</div></form>`,{crumb:'おたのしみ › 旅行'}); }
  if(!tr) return sub('旅行計画',`${L.length?'':sayBoo('行きたい場所と交通手段を入れると、時間の目安を組み立てて「旅のしおり」にするよ。車なら運行計画表も作るよ。A4で印刷やPDFにもできるよ。')}
    <div class="list">${L.slice().sort((a,b)=>(b.from||'').localeCompare(a.from||'')).map(x=>`<div class="drow"><button class="row" data-go="trips/${x.id}"><span class="em">🧳</span><span class="t"><b>${h(x.name)}</b><span>${x.from?jpDate(x.from,false)+(x.to&&x.to!==x.from?'〜'+(+x.to.slice(5,7))+'/'+(+x.to.slice(8)):''):'日にち未定'}・行き先${(x.stops||[]).length}か所</span></span><span class="go">›</span></button><div class="drb"><button class="mini edit" data-act="tripedit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="tripdel" data-id="${x.id}">削除</button></div></div>`).join('')}</div>
    <button class="btn plain w" data-go="stay" style="margin:0 0 8px">🏕️ 宿・キャンプ場・車中泊スポットをさがす</button>
    <button class="btn big w" data-go="trips/omakase" style="margin:0 0 8px">🧭 行き先が決まっていない・おすすめを知りたい<small>いつ・何泊・好みを選ぶと、ジェミニが候補を出します（車中泊も）</small></button>
    <div class="btns">${L.length<10?'<button class="btn" data-go="trips/new">＋ 旅行を作る</button><button class="btn plain" data-act="trippastenew">📋 ジェミニなどで作った計画を貼り付けて作る</button>':''}</div><p class="small muted">${L.length}/10件</p>`,{crumb:'おたのしみ › 旅行'});
  const nd=tripDays(tr); const plan=tripPlan(tr); const ed=UI.stopEdit&&(tr.stops||[]).find(s=>s.id===UI.stopEdit);
  let body=''; for(const D of plan){ if(nd>1) body+=`<div class="kkday">${D.d}日目${D.date?`　${jpDate(D.date)}`:''}</div>`;
    const st=tripStops(tr,D.d);
    body+=D.rows.map(r=>{
      if(r.kind==='start') return `<div class="tpstop tpst"><span class="tm">${m2t(r.dep)}</span><span class="t"><b>${r.name.startsWith("🏨")?"":"🏠 "}${h(r.name)}</b><span class="small muted">出発</span></span></div>`;
      const s=r.s; const i=st.indexOf(s);
      const mvl=r.mv?`<div class="tpmove">${h(r.mode||'')} 約${mnTxt(r.mv)}${r.km?`（約${Math.round(r.km)}km）`:''}${r.est?' <span class="muted">目安</span>':''}${r.rest?`<br>☕ 途中で休憩 15分×${r.rest}回（運転${mnTxt(restEvery(tr))}ごと）`:''}${r.s.transit?`<span class="tptr">🚃 ${h(r.s.transit)}</span>`:''}${isRail(r.mode)&&!r.s.inn?`<span class="minis" style="padding:0">${transitLinks(r.fromName,placeQ(r.s),D.date,m2t(r.from))}</span>`:''}</div>`:'';
      if(s.inn) return `${mvl}<div class="tpstop tpst"><span class="tm">${m2t(r.arr)}</span><span class="t"><b>${h(s.name)}</b><span class="small muted">着</span></span></div>`;
      return `${mvl}<div class="tpstop"><span class="tm">${m2t(r.arr)}<small>〜${m2t(r.dep)}</small></span><span class="t"><b>${h(s.name)}</b>${s.addr?`<span>${h(s.addr)}${s.addrEst?' <i class="muted">（自動で入れた目安）</i>':''}</span>`:`<span class="noaddr">⚠️ 住所がまだです（ナビ用に入れてください）</span>`}${s.tel?`<span>☎ ${h(s.tel)}</span>`:''}${s.memo?`<span class="small muted">${h(s.memo)}</span>`:''}<span class="small muted">いる時間 ${mnTxt(r.stay)}</span>
      <span class="minis">${s.addr||s.name?mapBtns(s.addr||s.name):''}${s.tel?`<a class="mini tel" href="${telHref(s.tel)}">📞 電話</a>`:''}${s.hp?`<a class="mini" href="${h(s.hp)}" target="_blank" rel="noopener">🌐 HP</a>`:''}
      ${i>0?`<button class="mini" data-act="stopmv" data-id="${tr.id}" data-s="${s.id}" data-c="-1" aria-label="上へ">▲</button>`:''}${i<st.length-1?`<button class="mini" data-act="stopmv" data-id="${tr.id}" data-s="${s.id}" data-c="1" aria-label="下へ">▼</button>`:''}
      <button class="mini" data-act="stopedit" data-id="${tr.id}" data-s="${s.id}">✏️ 直す</button><button class="mini" data-act="stopdel" data-id="${tr.id}" data-s="${s.id}">削除</button></span></span></div>`; }).join('')||'<p class="small muted" style="margin:0">まだありません。</p>'; }
  const sf=ed||{name:'',day:1,time:'',move:'',mv:'',stay:60,addr:'',tel:'',hp:'',memo:''};
  return sub(tr.name,`<div class="sec"><h3>🧳 ${h(tr.name)} <button class="more" data-act="tripedit" data-id="${tr.id}">✏️ 直す</button><button class="mini del tpdel" data-act="tripdel" data-id="${tr.id}">削除</button></h3>
    <p style="margin:0">${tripDateTxt(tr)}</p><p class="small muted" style="margin:4px 0 0">出発：${h(tr.start||'（未入力）')} ${h(tr.startTime||'08:00')}・主な交通：${h(tr.mode||'未選択')}${tripPeople(tr)?'・'+h(tripPeople(tr)):''}${tr.members?'（'+h(tr.members)+'）':''}</p>${tr.memo?`<p class="small" style="white-space:pre-wrap;margin:6px 0 0">${h(tr.memo)}</p>`:''}${tripWishTxt(tr)?`<p class="small" style="white-space:pre-wrap;margin:6px 0 0">✨ ${h(tripWishTxt(tr))}</p>`:''}</div>
  <div class="btns"><button class="btn w" data-act="tripbuild" data-id="${tr.id}">🧭 時間の目安を出して行程を組み立てる</button></div>
  ${UI.tripBuilt===tr.id?`<div class="tripdone"><b>✅ 行程を組み立てて、旅のしおりができました</b><button class="btn w" data-go="tripprint/${tr.id}">📄 できた旅のしおりを開く</button></div>`:(tr.stops||[]).length?`<div class="btns"><button class="btn plain w" data-go="tripprint/${tr.id}">📄 旅のしおりを開く</button></div>`:''}
  <details class="sec tpai"><summary><b>💬 希望を伝えて、ジェミニに行程を作ってもらう・直してもらう</b></summary>
    <p class="small" style="margin:6px 0">ふつうの直しは、行程の各場所の「✏️ 直す」（何日目・時間を変えられます）と ▲▼ でできます。<br>言葉で相談して全体を組み直したいときは、ジェミニ（Googleの無料のAI）に頼めます。</p>
    <ol class="small" style="margin:0 0 6px;padding-left:1.3em;line-height:1.7"><li>下の「ジェミニに相談する」を押す（今の行程がコピーされ、ジェミニが開きます）</li><li>ジェミニの入力欄に<b>貼り付けて</b>、続けて「2日目に金閣寺を足して」「富山からはレンタカーで」などと書いて送る（旅の希望もいっしょにコピーされます）</li><li>ジェミニの答えをコピーして、BOOTINに戻り「📋 貼り付ける」へ</li></ol>
    <div class="btns"><button class="btn" data-act="tripai" data-id="${tr.id}">💬 ジェミニに相談する</button><button class="btn plain" data-go="trippaste/${tr.id}">📋 答えを貼り付ける</button></div></details>
  <div class="btns"><button class="btn plain w" data-act="tpsights" data-q="${h(((tr.stops||[]).find(x=>!x.inn)||{}).name||tr.name)}">🗺️ 観光名所の候補を見る<small>Googleマップで、近くの観光スポットを探します</small></button></div><div class="btns"><button class="btn plain w" data-go="trippaste/${tr.id}">📋 ジェミニなどで作った計画を貼り付ける</button></div>
  <p class="small muted" style="margin:-2px 0 8px">場所と交通手段から、移動時間の目安（地図の直線距離から計算）を入れて並べます。着く時間・いる時間・移動時間は「✏️ 直す」で自由に変えられます。</p>
  ${(()=>{ const n=(tr.stops||[]).filter(s=>!s.addr).length; return n?`<div class="camnote warn" style="margin:0 0 8px">⚠️ 住所が入っていない場所が <b>${n}か所</b> あります。車のナビに入れるため、各場所の「✏️ 直す」で住所と電話番号（あれば）を入れてください。「MAP」を押すとGoogleマップで住所や電話番号を確かめられます。</div>`:''; })()}
  <div class="sec"><h3>📍 行程</h3>${body}</div>
  <div class="btns"><button class="btn w" data-go="tripprint/${tr.id}">📄 旅のしおり${tripHasCar(tr)?'・運行計画表':''}を見る（A4で印刷・PDF）</button></div>
  <div class="btns"><button class="btn plain w" data-act="trip2cal" data-id="${tr.id}">📅 この旅行をカレンダーに入れる<small>行く日〜帰る日に入り、行程はメモに。ホームに「あと○日」も出ます</small></button></div>
  <form class="sec" data-form="stop" data-id="${tr.id}" data-s="${ed?ed.id:''}" id="stopform"><h3>${ed?'✏️ 行き先を直す':'＋ 行きたい場所を足す'}</h3>
    <div class="f"><label for="sp-n">場所・施設の名前</label><input id="sp-n" name="name" required value="${h(sf.name)}" placeholder="例：清水寺"></div>
    <div class="f"><label for="sp-a">住所（入れると時間の目安が正確になります）</label><input id="sp-a" name="addr" value="${h(sf.addr||'')}"></div>
    <div class="two">${nd>1?`<div class="f"><label for="sp-d">何日目</label><select id="sp-d" name="day">${[...Array(nd)].map((_,i)=>`<option value="${i+1}" ${(+sf.day||1)===i+1?'selected':''}>${i+1}日目</option>`).join('')}</select></div>`:'<input type="hidden" name="day" value="1">'}
      <div class="f"><label for="sp-mv">ここまでの交通手段</label><select id="sp-mv" name="move">${MOVES.map(m=>`<option value="${m}" ${m===(sf.move||'')?'selected':''}>${m||'主な交通手段と同じ'}</option>`).join('')}</select></div></div>
    <div class="two"><div class="f"><label for="sp-st">いる時間（分）</label><input id="sp-st" name="stay" type="number" min="0" step="5" value="${h(sf.stay??60)}"></div><div class="f"><label for="sp-mm">移動時間（分・空なら目安）</label><input id="sp-mm" name="mv" type="number" min="0" step="5" value="${h(sf.mv||'')}"></div></div>
    <div class="f"><label for="sp-t">着く時間を決める（決まっているときだけ）</label>${timeSel('time',sf.time||'','sp-t')}</div>
    <div class="two"><div class="f"><label for="sp-tel">電話</label><input id="sp-tel" name="tel" type="tel" value="${h(sf.tel||'')}"></div><div class="f"><label for="sp-hp">HP</label><input id="sp-hp" name="hp" type="url" placeholder="https://" value="${h(sf.hp||'')}"></div></div>
    <div class="f"><label for="sp-tr">乗り換え・乗る電車やバス（電車・バスのとき）</label><textarea id="sp-tr" name="transit" rows="2" placeholder="例：静岡 8:05 ひかり → 京都 9:50（2号車）／京都 10:02 JR奈良線 → 稲荷">${h(sf.transit||'')}</textarea><span class="small muted">行程の「🚃 乗換案内」で調べて、ここに書いておくとしおりに載ります。</span></div>
    <div class="f"><label for="sp-m">ひとこと（しおりに載ります）</label><input id="sp-m" name="memo" value="${h(sf.memo||'')}" placeholder="例：拝観料 400円、駐車場あり"></div>
    <div class="btns"><button class="btn" type="submit">登録する</button>${ed?'<button class="btn plain" type="button" data-act="stopeditno">やめる</button>':''}</div></form>`,{crumb:'おたのしみ › 旅行'});
}
/* ===== 旅のしおり・運行計画表（A4縦） ===== */
function tripSheet(tr){
  const plan=tripPlan(tr); const car=tripHasCar(tr);
  const days=plan.map(D=>`<h3 class="a4h">${plan.length>1?`${D.d}日目　`:''}${D.date?jpDate(D.date):''}</h3><table class="a4t"><tr><th style="width:5.5em">時間</th><th>行き先・すること</th><th style="width:30%">ひとこと</th></tr>
    ${D.rows.map(r=>r.kind==='start'?`<tr><td>${m2t(r.dep)} 発</td><td>${r.name.startsWith("🏨")?"":"🏠 "}${h(r.name)}</td><td></td></tr>`:`${r.mv?`<tr class="mv"><td></td><td colspan="2">${h(r.mode||'')} 約${mnTxt(r.mv)}${r.km?`・約${Math.round(r.km)}km`:''}${r.rest?`　☕ 途中で休憩15分×${r.rest}回`:''}${r.s.transit?`<br>🚃 ${h(r.s.transit)}`:''}</td></tr>`:''}<tr><td><b>${m2t(r.arr)}</b>${r.s.inn?' 着':'〜'+m2t(r.dep)}</td><td><b>${h(r.s.name)}</b>${r.s.addr?`<br><small>〒 ${h(r.s.addr)}</small>`:r.s.inn?'':'<br><small class="a4miss">住所：</small>'}${r.s.tel?`<br><small>☎ ${h(r.s.tel)}</small>`:''}</td><td><small>${h(r.s.memo||'')}</small></td></tr>`).join('')}</table>`).join('');
  const unko=car?`<div class="a4brk"></div><h2 class="a4title" id="a4unko">🚗 運行計画表</h2><p class="a4sub">${h(tr.name)}　${tripDateTxt(tr)}</p>
    ${plan.map(D=>{ let n=0; const rs=D.rows.filter(r=>r.kind!=='start'); let from=(D.rows.find(r=>r.kind==='start')||{}).name||'出発地';
      const lines=rs.map(r=>{
        const row=isCar(r.mode)?`<tr><td>${++n}</td><td>${h(from)} → ${h(r.s.name)}${r.rest?`<br><small>☕ 途中で休憩15分×${r.rest}回</small>`:''}</td><td>${m2t(r.from)}</td><td>${m2t(r.arr)}</td><td>${r.km?Math.round(r.km)+'km':'―'}</td><td>${mnTxt(r.mv)}</td><td class="navi"><small>${r.s.addr?h(r.s.addr):r.s.inn?h(tr.inn):'<span class="a4miss">（住所未入力）</span>'}${r.s.tel?'<br>☎ '+h(r.s.tel):''}</small></td></tr>`:`<tr class="mv"><td></td><td colspan="6">${h(from)} → ${h(r.s.name)}（${h(r.mode||'車以外')}）</td></tr>`;
        from=r.s.name; return row; }).join('');
      return `<h3 class="a4h">${plan.length>1?`${D.d}日目　`:''}${D.date?jpDate(D.date):''}</h3><table class="a4t"><tr><th>No</th><th>区間</th><th>出発</th><th>到着</th><th>距離</th><th>運転</th><th style="width:32%">ナビに入れる住所・電話</th></tr>${lines}
        <tr class="sum"><td></td><td>合計</td><td></td><td></td><td>${D.sumKm?'約'+Math.round(D.sumKm)+'km':'―'}</td><td>${mnTxt(D.sumDrive)}</td><td></td></tr></table>`; }).join('')}
    <p class="a4note">距離と時間は地図の直線距離から計算した目安です（長い距離は高速道路の速さ）。渋滞や道の混み具合で変わります。運転2時間ごとに15分の休憩を入れています。</p>`:'';
  return `<div class="a4" id="a4">
    <h2 class="a4title">🧳 ${h(tr.name)}</h2><p class="a4sub">旅のしおり　${tripDateTxt(tr)}</p>
    <table class="a4t a4info"><tr><th>出発</th><td>${h(tr.start||'')} ${h(tr.startTime||'')}</td></tr>${tripPeople(tr)||tr.members?`<tr><th>行く人</th><td>${h(tripPeople(tr))} ${h(tr.members||'')}</td></tr>`:''}${tr.inn?`<tr><th>泊まる所</th><td>${tr.shachu?'🚐 車中泊　':''}${h(tr.inn)}</td></tr>`:''}<tr><th>主な交通</th><td>${h(tr.mode||'')}</td></tr></table>
    ${days}
    <h3 class="a4h">🎒 持ち物チェック</h3><div class="a4bring">${tripBring(tr).map(x=>`<span>□ ${h(x)}</span>`).join('')}</div>
    ${tr.memo?`<h3 class="a4h">📝 持ち物・ひとこと</h3><p class="a4memo">${h(tr.memo)}</p>`:''}
    ${unko}
    <p class="a4foot">BOOTIN で作成</p></div>`;
}
function tripText(tr){
  const plan=tripPlan(tr); let t=`🧳 ${tr.name}\n${tripDateTxt(tr)}\n`; if(tr.members) t+=`行く人：${tr.members}\n`;
  for(const D of plan){ t+=`\n【${plan.length>1?D.d+'日目 ':''}${D.date?jpDate(D.date):''}】\n`;
    for(const r of D.rows){ if(r.kind==='start') t+=`${m2t(r.dep)} ${r.name} 出発\n`; else { if(r.mv) t+=`　↓ ${r.mode||''} 約${mnTxt(r.mv)}${r.rest?`（休憩${r.rest}回）`:''}\n`; if(r.s.transit) t+=`　🚃 ${r.s.transit}\n`; t+=`${m2t(r.arr)} ${r.s.name}${r.s.memo?'（'+r.s.memo+'）':''}\n`; if(r.s.addr) t+=`　〒 ${r.s.addr}\n`; if(r.s.tel) t+=`　☎ ${r.s.tel}\n`; } } }
  if(tr.memo) t+=`\n📝 ${tr.memo}\n`; return t;
}
function vTripPrint(id){
  const tr=(S.trips||[]).find(x=>x.id===id); if(!tr) return sub('旅のしおり','<p>見つかりませんでした。</p>');
  return sub('旅のしおり',`<div class="noprint">
    <div class="btns"><button class="btn" data-act="tripshare" data-id="${tr.id}">💬 LINEやメールで送る</button><button class="btn plain" data-act="tripprintgo">📄 PDF・🖨️ 印刷</button></div>
    ${tripHasCar(tr)?`<div class="btns"><button class="btn plain w" data-act="tripunko">🚗 運行計画表を見る（しおりの後ろ）</button></div>`:''}
    <details class="small" style="margin:0 0 4px"><summary>送り方・PDFの作り方</summary><p style="margin:4px 0">「LINEやメールで送る」がいちばん簡単です。送り先の一覧が出るので、LINEやメールを選び、相手を選びます。行程と時間が文字で届きます。</p>
    <ol style="margin:2px 0 0;padding-left:1.3em;line-height:1.7"><li>「PDF・印刷」を押すと印刷の画面が出ます。</li><li><b>印刷する</b>ときは、上の「プリンタを選択」でプリンターを選んで印刷。</li><li><b>PDFにする</b>ときは、「PDF形式で保存」を選んで保存。スマホの「ダウンロード」に入ります。</li><li>LINEのトークで「＋」→「ファイル」から、そのPDFを選んで送ります。</li></ol></details></div>
  ${tripSheet(tr)}`,{crumb:'旅行計画'});
}
function tripOf(el){ return (S.trips||[]).find(x=>x.id===el.dataset.id); }
Object.assign(ACTS,{
  omahome:()=>{ const a=homeAddr(); const i=$('#om-s'); if(a&&i){ i.value=a; toast('自宅の住所を入れました'); } else { toast('自宅の住所がまだです。登録すると、次から押すだけで入ります'); homeSetSheet(); } },
  omago:async()=>{ const n=+(UI.omaN??2), d=$('#om-d').value, st=(v=>{ const m=v.match(/^(.*?[都道府県].*?[市区町村郡])/); return m?m[1]:v; })($('#om-s').value.trim()), m=$('#om-m').value, w=$('#om-w').value.trim(), c=$('#om-c').checked;
    const lk=[...document.querySelectorAll('.om-lk:checked')].map(x=>x.value); const ng=[...document.querySelectorAll('.om-ng')].map((x,i)=>`${i+1}日目の夜：${x.value.replace('🚐 ','')}`); const car=ng.some(x=>x.includes('車中泊'));
    const tx=`旅行の行き先を、おすすめで3つ提案してください。\n・時期：${d?jpDate(d):'未定'}から${n?n+'泊'+(n+1)+'日':'日帰り'}\n・出発する場所：${st||'未定'}\n・行き方：${m}\n`+(ng.length?'・泊まり方：'+ng.join('、')+'\n':'')+(lk.length?'・好み：'+lk.join('、')+'\n':'')+(c?'・混雑はなるべく避けたい（連休なら混みにくい場所や時間帯の工夫も）\n':'')+(w?'・ほかの希望：'+w+'\n':'')
      +`\n候補ごとに、おすすめの理由、移動時間の目安、だいたいの費用、1日ごとの流れを短く書いてください。`+(car?'車中泊の夜は、車中泊できる場所（RVパーク・オートキャンプ場・車中泊を認めている道の駅など。禁止の所は除く）を実在する名前で挙げ、近くの温泉や入浴施設も書いてください。':'')
      +`\n私が候補を選んだら、「1日目」「2日目」の見出しと「08:00 場所の名前」の形の行で、詳しい行程を書いてください。`;
    try{ await navigator.clipboard.writeText(tx); toast('頼み文をコピーしました。ジェミニの入力欄に貼り付けて送ってください'); }catch(e){ toast('コピーできませんでした'); }
    window.open('https://gemini.google.com/app','_blank','noopener'); },
  stk:el=>{ UI.stK=el.dataset.k; if(el.dataset.then) go(el.dataset.then); else render(); },
  stwhere:el=>{ UI.stA=el.dataset.a||''; UI.stOther=false; render(); },
  stother:()=>{ UI.stOther=true; UI.stA=''; render(); setTimeout(()=>$('#sta')?.focus(),50); },
  stgo:el=>{ const i=$('#sta'); if(i) UI.stA=i.value.trim(); window.open(stayUrl(el.dataset.s||''),'_blank','noopener'); },
  /* 12/13 本人：行き先を入れたら、ほかの観光名所の候補も見たい → Googleマップで「○○ 観光スポット」（無料、アプリ内に一覧は持たない） */
  tpsights:el=>{ const q=(el.dataset.q||[...document.querySelectorAll('#tp-pls input')].map(i=>i.value.trim()).find(Boolean)||'').trim(); if(!q){ toast('先に「行きたい場所」に行き先を入れてください（例：富山）'); $('#tp-pl')?.focus(); return; } window.open(mapUrl(q+' 観光スポット'),'_blank','noopener'); },
  tpplus:()=>{ const b=$('#tp-pls'); if(!b) return; const i=document.createElement('input'); i.name='places'; i.style.marginBottom='6px'; b.appendChild(i); i.focus(); },
  triphome:()=>{ const a=homeAddr(); const i=$('#tp-s'); if(a&&i){ i.value=a; toast('自宅の住所を入れました'); } else { toast('自宅の住所がまだです。登録すると、次から押すだけで入ります'); homeSetSheet(); } },
  tripunko:()=>{ $('#a4unko')?.scrollIntoView({behavior:'smooth'}); },
  tripai:async el=>{ const t=tripOf(el); if(!t) return; const tx='次の旅行計画を、旅の希望に合わせて組み立て直してください。実在する場所・お店の名前で、移動手段（電車・レンタカーなど）と移動時間の目安も入れてください。答えは「1日目」「2日目」の見出しと、「08:00 場所の名前」の形の行で、全部を書き直してください。住所が分かれば次の行に「住所：」で書いてください。\n\n'+tripText(t)+(tripWishTxt(t)?'\n【旅の希望】\n'+tripWishTxt(t)+'\n':'')+'\n【ほかの希望】\n';
    try{ await navigator.clipboard.writeText(tx); toast('今の行程をコピーしました。ジェミニの入力欄に貼り付けてください'); }catch(e){ toast('コピーできませんでした'); }
    window.open('https://gemini.google.com/app','_blank','noopener'); },
  tripedit:el=>{ UI.tripEdit=el.dataset.id; if(location.hash!=='#trips/'+el.dataset.id) go('trips/'+el.dataset.id); else render(); },
  tripdel:el=>{ const t0=(S.trips||[]).find(x=>x.id===el.dataset.id); if(!sure(el,`旅行計画「${h(t0?t0.name:'')}」を<br>削除しますか？`)) return; S.trips=(S.trips||[]).filter(x=>x.id!==el.dataset.id); UI.tripEdit=''; save(); go('trips',true); },
  stopdel:el=>{ if(!sure(el)) return; const t=tripOf(el); if(t){ t.stops=t.stops.filter(s=>s.id!==el.dataset.s); save(); render(); } },
  stopedit:el=>{ UI.stopEdit=el.dataset.s; render(); setTimeout(()=>$('#stopform')?.scrollIntoView({behavior:'smooth'}),50); },
  stopeditno:()=>{ UI.stopEdit=''; render(); },
  stopmv:el=>{ const t=tripOf(el); if(!t) return; const s=t.stops.find(x=>x.id===el.dataset.s); const L=tripStops(t,+s.day||1); L.forEach((x,i)=>x.ord=i);
    const i=L.indexOf(s), j=i+(+el.dataset.c); if(j<0||j>=L.length) return; [L[i].ord,L[j].ord]=[L[j].ord,L[i].ord]; save(); render(); },
  tripbuild:async el=>{ const t=tripOf(el); if(!t) return; toast('時間の目安を調べています…');
    let ok=0, ng=0; const pt=async q=>q?await geocode(q):null;
    if(t.start&&t.slat==null){ const g=await pt(t.start); if(g){ t.slat=g.lat; t.slon=g.lon; } }
    if(t.inn&&t.ilat==null){ const g=await pt(t.inn); if(g){ t.ilat=g.lat; t.ilon=g.lon; } }
    const nd=tripDays(t); let prev=t.slat!=null?{lat:t.slat,lon:t.slon}:null;
    for(let d=1;d<=nd;d++){ const L=tripStops(t,d); L.forEach((x,i)=>x.ord=i); if(d>1&&t.ilat!=null) prev={lat:t.ilat,lon:t.ilon};
      for(const s of L){ if(s.lat==null){ const g=await tripGeo(s.addr||s.name); if(g){ s.lat=g.lat; s.lon=g.lon; if(!s.addr&&g.title){ s.addr=g.title; s.addrEst=true; } } }
        if(s.lat!=null&&prev&&prev.lat!=null){ s.km=Math.round(kmBetween(prev.lat,prev.lon,s.lat,s.lon)*1.3*10)/10; ok++; } else if(prev) ng++;
        if(s.lat!=null) prev=s; } }
    UI.tripBuilt=t.id; save(); render(); toast(ng?`${ok}か所の目安を入れました。${ng}か所は場所が見つからず、移動30分で仮置きしました（住所を入れると直ります）`:'しおりができました。すぐ下の「📄 できた旅のしおりを開く」から見られます'); },
  tripprintgo:()=>{ try{ window.print(); }catch(e){ toast('このスマホでは印刷の画面を出せませんでした'); } },
  tripshare:async el=>{ const t=tripOf(el); if(!t) return; const tx=tripText(t);
    try{ if(navigator.share){ await navigator.share({title:t.name,text:tx}); return; } }catch(e){ if(e&&e.name==='AbortError') return; }
    try{ await navigator.clipboard.writeText(tx); toast('文字をコピーしました。LINEなどに貼り付けてください'); }catch(e){ toast('送れませんでした'); } }
});
FORMS.trip=(f,fd)=>{ S.trips=S.trips||[]; const id=f.dataset.id; const t=id?S.trips.find(x=>x.id===id):{id:uid(),stops:[]};
  const st=String(fd.get('start')||'').trim(); if(st!==(t.start||'')){ t.slat=null; t.slon=null; }
  const inn=String(fd.get('inn')||'').trim(); if(inn!==(t.inn||'')){ t.ilat=null; t.ilon=null; } t.inn=inn; t.shachu=!!fd.get('shachu');
  Object.assign(t,{name:String(fd.get('name')).trim(),from:fd.get('from')||'',to:fd.get('to')||fd.get('from')||'',memo:String(fd.get('memo')||'').trim(),
    adults:fd.get('adults')||'',children:fd.get('children')||'',kids:fd.get('kids')||'',start:st,startTime:fd.get('startTime')||'08:00',dayStart:fd.get('dayStart')||'09:00',mode:fd.get('mode')||'',members:String(fd.get('members')||'').trim()});
  t.wish={eat:String(fd.get('weat')||'').trim(),see:String(fd.get('wsee')||'').trim(),move:String(fd.get('wmove')||'').trim()};
  const pl=fd.getAll('places').join('\n').split(/[\n、，,]+/).map(x=>x.trim()).filter(Boolean); t.stops=t.stops||[];
  for(const n of pl) if(!t.stops.some(x=>x.name===n)) t.stops.push({id:uid(),day:1,ord:tripStops(t,1).length,name:n,stay:60});
  if(!id) S.trips.push(t); UI.tripEdit=''; save(); toast(pl.length?`保存しました。行きたい場所を${pl.length}か所入れました`:'保存しました'); go('trips/'+t.id,true); };
FORMS.stop=(f,fd)=>{ const t=tripOf(f); if(!t) return; const hp=String(fd.get('hp')||'').trim(); const sid=f.dataset.s;
  const v={day:+fd.get('day')||1,time:fd.get('time')||'',name:String(fd.get('name')).trim(),addr:String(fd.get('addr')||'').trim(),tel:String(fd.get('tel')||'').trim(),hp:/^https?:\/\//.test(hp)?hp:'',memo:String(fd.get('memo')||'').trim(),move:fd.get('move')||'',transit:String(fd.get('transit')||'').trim(),
    mv:fd.get('mv')===''?'':+fd.get('mv'),stay:fd.get('stay')===''?60:+fd.get('stay')};
  if(sid){ const s=t.stops.find(x=>x.id===sid); if(s){ if(s.addr!==v.addr||s.name!==v.name){ s.lat=null; s.lon=null; s.km=null; } if(s.addr!==v.addr) s.addrEst=false; Object.assign(s,v); } UI.stopEdit=''; toast('直しました'); }
  else { t.stops.push({id:uid(),ord:tripStops(t,v.day).length,...v}); toast('足しました'); }
  save(); render(); };
