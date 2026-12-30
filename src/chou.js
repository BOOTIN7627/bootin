/* ===== 📚 いろいろな帳面（設計図♠♠、12/29）。同じ形の一覧をまとめて作る =====
   各帳面は S['b_…'] に保存。期限は「カード・書類と期限」に出し、写真は写真帳と同じ保管場所。 */
const CHB={};
const chT=(k,l,x={})=>({k,label:l,...x});
const chN0=(k,l)=>({k,label:l,type:'num'});
const chD=(k,l)=>({k,label:l,type:'date'});
const chY=(k,l,x={})=>({k,label:l,type:'ymd',...x});
const chS=(k,l,o)=>({k,label:l,type:'select',opts:o.map(v=>[v,v||'（選ばない）'])});
const chA=(k,l)=>({k,label:l,type:'area'});
function chb(id,o){ CHB['b_'+id]=o; LK_NAME['b_'+id]=x=>String(x[o.f[0].k]||o.t); }
/* サイズ帳 */
chb('size',{t:'👕 服と靴のサイズ',add:'人を足す',f:[chT('who','だれの',{req:1,list:()=>famNames()}),chT('tops','上の服（例：M、9号）'),chT('bottom','下の服・ウエスト'),chT('shoe','靴のサイズ'),chT('shoem','合う靴のメーカー'),chT('chest','胸囲（cm）'),chT('waist','ウエスト（cm）'),chT('neck','首回り（cm）'),chT('inseam','股下（cm）'),chT('yuki','裄丈（cm）'),chT('gou','号数'),chT('memo','ひとこと（指輪・帽子など）')]});
/* ペット */
chb('pet',{t:'🐶 うちの子',add:'ペットを足す',ph:1,f:[chT('name','名前',{req:1}),chT('kind','種類'),chY('bday','誕生日',{y0:+today().slice(0,4)-40}),chT('hosp','かかりつけ動物病院',{pl:'医療',plTel:'tel'}),chT('tel','病院の電話',{type:'tel'}),chT('hotel','ペットホテル',{pl:'その他'}),chA('memo','メモ（好きな物、体の様子など）')]});
chb('petlog',{t:'💉 ワクチン・トリミング・体重',add:'記録を足す',rec:1,f:[chS('kind','種類',['ワクチン','トリミング','体重','病院','その他']),chT('name','どの子・内容',{req:1,list:()=>(S.b_pet||[]).map(x=>x.name)}),chD('date','日にち'),chT('val','体重（kg）など'),chD('next','次の予定日')],due:[['next',x=>x.name+'の'+x.kind]]});
/* 美容・おしゃれ */
chb('cosme',{t:'💄 化粧品帳',add:'化粧品を足す',ph:1,f:[chT('name','品名',{req:1}),chT('brand','ブランド'),chT('color','色番号'),chD('start','使い始めた日'),chD('exp','使い切りたい期限'),chT('shop','買った店',{pl:'買い物',list:()=>shNames()}),chS('state','いまの様子',['','もうすぐ無くなる','合わなかった','使い切った']),chT('memo','ひとこと')],due:[['exp',x=>x.name+'の使用期限']]});
chb('skin',{t:'🪞 肌の調子',add:'肌の調子を書く',rec:1,f:[chD('date','日にち'),chT('text','肌の様子・合わなかった物',{req:1})]});
chb('salon',{t:'💇 美容室・ネイル・ヨガなどに行った記録',add:'行った記録を足す',rec:1,ph:1,f:[chT('shop','お店',{pl:'美容',req:1,list:()=>shNames()}),chD('date','日にち'),chT('staff','担当の人'),chT('memo','注文した内容・ひとこと')]});
chb('wish',{t:'✨ 欲しい物・季節のメイク',add:'足す',f:[chT('name','品名・やりたいメイク',{req:1}),chS('season','季節',['','春','夏','秋','冬']),chT('memo','ひとこと')]});
/* もしもの備え */
chb('moshi',{t:'📓 もしもノート（家族に伝えたいこと）',add:'書き足す',f:[chT('title','見出し（例：ペットのこと）',{req:1}),chA('body','伝えたいこと')]});
chb('hoken',{t:'📑 保険・サービスの一覧',add:'足す',f:[chT('name','名前（保険・会員サービスなど）',{req:1}),chT('co','会社'),chT('tel','連絡先',{type:'tel'}),chT('where','書類のある場所'),chD('exp','更新・満期の日'),chA('memo','メモ')],dueKind:'保険',due:[['exp',x=>x.name]]});
chb('sogi',{t:'🕊️ 葬儀の連絡先',add:'連絡する人を足す',f:[chT('name','名前（人物帳から選べます）',{req:1,list:()=>S.people.map(p=>p.name)}),chT('rel','続き柄'),chT('addr','住所'),chT('tel','電話',{type:'tel'}),chA('memo','メモ')],links:x=>sogiFrom(x)});
chb('sogisha',{t:'⚱️ 葬儀社との契約・積み立て（互助会など）',add:'契約を足す',ph:1,f:[chT('name','会社・互助会の名前',{pl:'その他',plTel:'tel',req:1}),chT('tel','電話',{type:'tel'}),chT('member','会員番号（口座番号・カード番号は書かない）'),chN0('month','毎月の積み立て額（円）'),chD('start','契約した日'),chT('where','証書のある場所'),chA('memo','メモ（内容、解約の条件など）')]});
chb('bousai',{t:'🎒 防災グッズ',add:'グッズを足す',f:[chT('name','品名',{req:1}),chT('qty','数'),chT('place','置き場所'),chD('exp','使える期限'),chA('memo','メモ')],due:[['exp',x=>x.name+'（防災グッズ）']]});
chb('hinan',{t:'🏫 わが家の避難所',add:'避難所を足す',map:'addr',f:[chT('name','名前',{req:1}),chT('addr','住所'),chT('memo','集まる場所・道の注意')]});
/* 車両 */
chb('car',{t:'🚗 車・バイク・自転車',add:'車両を足す',ph:1,f:[chT('name','名前（例：軽の白）',{req:1}),chS('kind','種類',['車','バイク','自転車']),chT('model','型式'),chD('shaken','車検の期限'),chD('hoken','保険の期限'),chT('fuel','燃費'),chT('size','大きさ・重さ'),chD('oil','オイル交換した日'),chD('tire','タイヤ交換した日'),chT('bouhan','防犯登録番号（自転車）'),chT('memo','ひとこと')],due:[['shaken',x=>x.name+'の車検'],['hoken',x=>x.name+'の保険']]});
/* 健康の控え */
chb('chiryo',{t:'🏥 いま治療している病気',add:'足す',f:[chT('name','病名',{req:1}),chT('hosp','医院',{pl:'医療'}),chT('dr','医者の名前'),chT('memo','ひとこと'),{k:'oncard',label:'緊急時カードに出す',type:'check'}]});
chb('kiou',{t:'📋 これまでにかかった病気（既往歴）',add:'足す',f:[chT('name','病名・手術',{req:1}),chT('when','いつごろ'),chT('memo','ひとこと')]});
chb('yobou',{t:'💉 予防接種の記録',add:'足す',rec:1,f:[chT('name','内容（例：インフルエンザ）',{req:1}),chD('date','日にち'),chT('memo','ひとこと')]});
/* 探し物・仏事・防犯 */
chb('sagasu',{t:'🔎 しまった場所',add:'品物を足す',ph:1,find:1,f:[chT('name','品名',{req:1}),chT('place','しまった場所',{req:1}),chT('memo','ひとこと')]});
chb('butsu',{t:'🪷 命日と法要',add:'足す',f:[chT('name','お名前（戒名）',{req:1}),chY('date','命日',{mid:2000}),chT('rel','続き柄'),chT('memo','ひとこと')],more:x=>chKaiki(x.date)});
chb('kagi',{t:'🔑 鍵と防犯カメラ',add:'記録を足す',f:[chT('name','どの鍵・カメラ',{req:1}),chT('who','合鍵を渡した人'),chD('date','交換した日'),chT('memo','ひとこと')]});
/* 園芸・習い事・贈答 */
chb('plant',{t:'🥬 野菜・プランター',add:'足す',ph:1,f:[chT('name','野菜の名前',{req:1}),chD('sow','種まき・植えた日'),chD('har','収穫の予定日'),chT('memo','育て方のメモ')],due:[['har',x=>x.name+'の収穫']]});
chb('flower',{t:'🌷 育てている花',add:'花を足す',ph:1,f:[chT('name','花の名前',{req:1}),chS('life','多年草か一年草か',['','多年草','一年草','わからない']),chT('bloom','咲く時期'),chA('tip','特徴と育て方')]});
chb('drug',{t:'🧴 殺虫剤・肥料',add:'足す',rec:1,f:[chT('name','品名',{req:1}),chD('date','使った日'),chT('caution','使い方の注意')]});
chb('lesson',{t:'🎹 習い事',add:'習い事を足す',ph:1,f:[chT('name','習い事・通っている教室（例：書道）',{req:1}),chT('who','だれが通う（空なら自分）',{list:()=>famNames()}),chT('place','教室の名前',{pl:'学び・子ども',plTel:'tel',list:()=>S.places.filter(p=>(p.big||[]).includes('学び・子ども')).map(p=>p.name)}),chT('teacher','先生'),chT('tel','電話',{type:'tel'}),chT('when','曜日と時間'),chT('fee','月謝'),chT('memo','ひとこと')],links:x=>{ const p=x.place&&famFind(S.places,x.place); return p?`<button class="btn plain" data-go="place/${p.id}">🏢 施設帳を開く</button>`:''; }});
chb('gift',{t:'🎁 贈った物・お付き合いの記録',add:'記録を足す',rec:1,find:1,f:[chT('to','誰に',{req:1,list:()=>allNames()}),chD('date','日にち'),chS('kind','種類',['お中元','お歳暮','手土産','お祝い','お返し','お見舞い','お悔やみ','その他']),chT('what','何を'),chT('price','いくら',{type:'num',kk:{cat:'交際'}}),chT('memo','ひとこと')]});
/* 回忌の年：1・3・7・13・17・23・27・33・50 */
function chKaiki(d){ if(!d) return ''; const y=Number(d.slice(0,4)), now=Number(today().slice(0,4));
  for(const n of [1,3,7,13,17,23,27,33,50]){ const yy=y+(n===1?1:n-1); if(yy>=now) return `次の法要：${n}回忌　${yy}年`; } return ''; }
const chVal=(f,v)=>f.type==='date'||f.type==='ymd'?jpDate(v,false):v;
const chLine=(f,x)=>f.type==='check'?`<div class="small">✅ ${f.label}</div>`:`<div class="small">${f.label.replace(/（.*?）/,'')}：${f.type==='tel'?`<a href="${telHref(x[f.k])}">${h(x[f.k])}</a>`:h(chVal(f,x[f.k])).replace(/\n/g,'<br>')}</div>`;
function chRows(key,only){ const o=CHB[key], q=only?'':(UI['q_'+key]||'').trim();
  let L=(only||S[key]||[]).filter(x=>!q||o.f.some(f=>String(x[f.k]||'').includes(q)));
  if(o.rec) L=L.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const first=o.f.find(f=>f.req)||o.f[0];
  return L.map(x=>`<div style="margin:0 0 18px"><h4 style="margin:0 0 4px">${h(x[first.k]?chVal(first,x[first.k]):'')}</h4>${o.f.filter(f=>f!==first&&x[f.k]&&!(o.hide||[]).includes(f.k)).map(f=>chLine(f,x)).join('')}${o.hide&&o.hide.some(k=>x[k])?`<details><summary>答えを見る</summary>${o.f.filter(f=>o.hide.includes(f.k)&&x[f.k]).map(f=>chLine(f,x)).join('')}</details>`:''}${o.act?`<div class="btns"><button class="btn plain" data-act="chact" data-b="${key}" data-id="${x.id}">${o.act[1]}</button></div>`:''}${o.copy?`<div class="btns"><button class="btn plain" data-act="chcopy" data-b="${key}" data-id="${x.id}">📋 文をコピー</button></div>`:''}
    ${o.f.filter(f=>f.pl).map(f=>plLink(x,f.k)).join(' ')}${key==='b_cosme'&&x.state==='もうすぐ無くなる'?`<div class="btns"><button class="btn plain" data-act="cosbuy" data-id="${x.id}">🛒 お買い物メモに入れる</button></div>`:''}${o.map2?o.map2(x):''}${o.more&&o.more(x)?`<div><b>${o.more(x)}</b></div>`:''}${(o.due||[]).map(([k])=>lkLine(key+':'+x.id+':'+k)).join('')}${o.map&&(x[o.map]||x.name)?`<div class="btns"><a class="btn plain" href="${mapUrl(x[o.map]||x.name)}" target="_blank" rel="noopener">🗺️ 地図</a></div>`:''}${o.ph?lkPh(key,x):''}${o.links&&o.links(x)?`<div class="btns">${o.links(x)}</div>`:''}
    <div class="btns kbe"><button class="mini edit" data-act="chedit" data-b="${key}" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="chdel" data-b="${key}" data-id="${x.id}">削除</button></div></div>`).join('')||(q?'<p class="small muted">見つかりませんでした。</p>':'');
}
function chSec(id){ const key='b_'+id, o=CHB[key];
  return `<div class="sec"><h3>${o.t}</h3>${o.sum&&(S[key]||[]).length&&o.sum(S[key])?`<div><b>${o.sum(S[key])}</b></div>`:''}${o.find&&(S[key]||[]).length>3?searchBox('ch-'+key,'言葉でさがす',UI['q_'+key]):''}<div id="chl-${key}">${chRows(key)}</div><button class="btn plain" data-act="chnew" data-b="${key}">＋ ${o.add}</button></div>`; }
function chForm(key,x){ const o=CHB[key];
  const val=x?{...x}:{}; if(!x){ for(const f of o.f){ if(f.type==='select') val[f.k]=f.opts[0][0]; if(f.k==='date'&&o.rec) val.date=today(); } }
  if(!x&&UI.chPre){ Object.assign(val,UI.chPre); UI.chPre=null; }
  recEdit({title:o.t.replace(/^\S+\s/,''),isNew:!x,val,doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:o.f,
    save:v=>{ const old=x&&x.name; const t=lkSave(key,x,v); if(key==='b_renmo') famSync('renmo',t,old); if(key==='b_sogi') sogiLink(t); if(key==='b_myshop') shToPlaces(t); if(key==='b_meishi') msLink(t); for(const [k,name] of o.due||[]) lkSet(key+':'+t.id+':'+k,name(t),t[k],o.dueKind||'その他',t.pid); }}); }
/* ページ：[見出し, 場所, 説明, 帳面, 下に足すボタン] */
const CHP={
  size:['👕 サイズ帳','私と家族 › 家族のこと','本人と家族の服・靴・仕立てのサイズをまとめます。買い物のときに開けば分かります。',['size']],
  pet:['🐶 ペット','私と家族 › 家族のこと','ペットの名前とかかりつけ、ワクチンやトリミング、体重を残します。次の予定日を入れると「カード・書類と期限」にも出ます。',['pet','petlog']],
  biyou:['💄 美容・おしゃれ','私と家族 › 自分のこと','洋服や化粧品の買い物、注文中の物、よく行くお店や通う所、化粧品の色番号、肌の調子を残します。この画面の中身は、家族や輪には共有しません。',['buy','myshop','cosme','salon','skin','wish']],
  sonae:['🕊️ 終活関連','私と家族 › 自分のこと','家族に伝えたいこと、保険の一覧、葬儀社との契約と連絡先をまとめます。<b>暗証番号・口座番号・カード番号は書かないでください。</b>記録はこのスマホの中だけです。',['moshi','hoken','sogisha','sogi'],[['me','🪪 緊急時カード（緊急時）'],['takara','💝 想いの宝箱（鍵つきの手紙）']]],
  kuruma:['🚗 車両管理','生活管理 › 乗り物と交通','車・バイク・自転車の控えです。車検と保険の期限は「カード・書類と期限」にも出ます。車検証などは写真で残せます。',['car'],[['menkyo','🪪 免許証と事故・違反の記録']]],
  rireki:['📋 病気と予防接種の控え','健康 › 健康管理','治療中の病気、これまでの病気、予防接種を残します。自分の控えです。',['chiryo','kiou','yobou'],[['health','❤️ 健康管理へ']]],
  sagashi:['🔎 探し物','生活管理 › 住まい管理','大事な物をしまった場所を残しておく画面です。忘れない工夫にも、家族に見せる控えにも使えます。',['sagasu']],
  butsuji:['🪷 仏事','私と家族 › 家族のこと','命日を入れると、次の回忌の年が出ます。宗派や地域で数え方が違うことがあります。お寺の連絡先は「施設帳」にも入ります。',['butsu']],
  bouhan:['🛡️ 防犯','生活管理 › 住まい管理','鍵や防犯カメラの控えと、詐欺などの知らせを見るページです。あやしいと思ったら、お金を払う前に家族や警察（#9110）に相談してください。',['kagi']],
  engei:['🌱 園芸','おたのしみ › 趣味','野菜の植えた日と収穫の予定、花の育て方、使った薬や肥料を残します。収穫の予定日は「カード・書類と期限」にも出ます。',['plant','flower','drug']],
  narai:['🎹 習い事','おたのしみ › 趣味','習い事の教室、先生、曜日、月謝をまとめます。「私と家族 → 自分のこと → 学び」と同じ記録です。',['lesson']],
  manabu:['📚 学び','私と家族 › 自分のこと','通っている教室や習い事をまとめます。「おたのしみ → 習い事」と同じ記録なので、どちらかに1回入れれば両方に出ます。教室の名前を入れると施設帳にも入ります。',['lesson']],
  zoutou:['🎁 贈答の記録','ビジネス › 商談と取引先','お中元・お祝い・お見舞い・お悔やみなど、誰に何を贈ったかをまとめて残します。「お付き合いの記録」と同じ記録です。',['gift']]
};
function vChou(id){ const P=CHP[id]; if(!P) return sub('帳面','<p>見つかりませんでした。</p>');
  const [title,crumb,help,books,links]=P; let extra=typeof CHX!=='undefined'&&CHX[id]?CHX[id]():'';
  if(id==='renrakumo') extra=famRenmoBox();
  if(id==='biyou') extra=shOrders();
  if(id==='butsuji') extra=`<div class="sec"><h3>⛩️ お寺・神社の連絡先</h3>${plRows('寺社')}<button class="btn plain" data-act="pladdji">＋ 足す</button></div>`;
  if(id==='bouhan') extra=sgBox()+`<div class="sec"><h3>知らせを見る</h3><div class="btns"><a class="btn plain" href="https://www.npa.go.jp/bureau/safetylife/sos47/" target="_blank" rel="noopener">詐欺の手口（警察庁）</a><a class="btn plain" href="https://www.google.com/search?q=${encodeURIComponent(((S.set.home&&S.set.home.addr)||'').slice(0,8)+' 不審者情報 警察 公式')}" target="_blank" rel="noopener">近くの不審者情報をさがす</a></div></div>`;
  if(id==='engei'){ const n=(S.b_shumi||[]).filter(x=>x.kind==='園芸・家庭菜園').length; extra=`<div class="sec"><h3>📔 写真つきの記録</h3><button class="btn plain" data-act="smengei">趣味の記録帳（園芸）を開く${n?'（'+n+'件）':''}</button></div>`; }
  const lk=(links||[]).map(([r,n])=>`<div class="btns"><button class="btn plain" data-go="${r}">${n}</button></div>`).join('');
  /* 終活関連は、葬儀をいちばん下にする（本人 12/30）ので、ほかの画面へのボタンは上 */
  return sub(title,`${more('<p>'+help+'</p>')}${id==='sonae'?lk:''}${id==='biyou'?extra:''}${id==='bike'?extra:''}${books.map(chSec).join('')}${id==='biyou'||id==='bike'?'':extra}${id==='sonae'?'':lk}`,{crumb,noNext:1});
}
document.addEventListener('input',e=>{ const id=e.target.id||''; if(!id.startsWith('ch-b_')) return; const key=id.slice(3); UI['q_'+key]=e.target.value; const l=document.getElementById('chl-'+key); if(l) l.innerHTML=chRows(key); });
Object.assign(ACTS,{
  chnew:(el,d)=>chForm(d.b,null),
  chedit:(el,d)=>{ const x=lkGet(d.b,d.id); if(x) chForm(d.b,x); },
  chdel:(el,d)=>{ const x=lkGet(d.b,d.id); if(x) askDel('「'+h(String((f=>x[f.k]?chVal(f,x[f.k]):'')(CHB[d.b].f.find(f=>f.req)||CHB[d.b].f[0])))+'」を<br>削除しますか？',()=>{ S[d.b]=S[d.b].filter(y=>y!==x); S.kigen=(S.kigen||[]).filter(k=>!String(k.from||'').startsWith(d.b+':'+x.id+':')); save(); toast('🗑 削除しました'); render(); }); },
  chcopy:async(el,d)=>{ const x=lkGet(d.b,d.id); if(!x) return; const t=CHB[d.b].copy(x); try{ await navigator.clipboard.writeText(t); toast('✅ コピーしました'); }catch(e){ sheet('文',`<textarea style="width:100%" rows="10">${h(t)}</textarea>`); } },
  smengei:()=>{ UI.smKind='園芸・家庭菜園'; go('shumi'); },
  pladdji:()=>plAdd('寺社',['お寺','神社','教会','墓地・霊園','その他'])
});
