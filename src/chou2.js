/* ===== 📚 いろいろな帳面 その2（設計図♠♠、12/29）。仕組みは chou.js ===== */
const chC=(k,l)=>({k,label:l,type:'check'});
const chN=(k,l)=>({k,label:l,type:'num'});
const chWD=['','毎日','月','火','水','木','金','土','日'];
const chSum=(L,k)=>Math.round(L.reduce((a,x)=>a+(Number(x[k])||0),0)*10)/10;
/* 家族の介護 */
chb('kaigodoc',{t:'📄 介護保険などの書類',add:'書類を足す',ph:1,f:[chT('name','書類の名前（例：介護保険証、負担割合証）',{req:1}),chT('who','だれの',{list:()=>famNames()}),chD('exp','有効期限'),chT('where','しまった場所'),chT('memo','ひとこと（番号は書かない）')],dueKind:'保険',due:[['exp',x=>x.name+(x.who?'（'+x.who+'）':'')]]});
chb('fkaigo',{t:'🦽 介護の帳面',add:'書き足す',rec:1,ph:1,f:[chT('text','様子・したこと',{req:1}),chD('date','日にち'),chT('who','だれの',{list:()=>famNames()}),chT('memo','次に気をつけること')]});
chb('odekake',{t:'🚶 おでかけのルート記録',add:'記録を足す',rec:1,f:[chT('name','行き先',{req:1}),chD('date','日にち'),chT('route','通った道・乗り物'),chT('time','かかった時間'),chT('memo','段差・トイレ・休める場所')]});
/* 歯・目・耳の点検 */
chb('kenshin',{t:'🦷 歯医者・目・耳の点検',add:'足す',rec:1,f:[chS('kind','種類',['歯医者','目','耳','そのほか']),chT('name','医院',{pl:'医療',req:1}),chD('date','行った日'),chD('next','次の目安'),chT('memo','言われたこと')],due:[['next',x=>x.kind+'の歯・目・耳の点検']]});
chb('megane',{t:'👓 メガネ・コンタクトの度数',add:'足す',rec:1,f:[chT('name','どのメガネ・レンズ',{req:1}),chD('date','作った日'),chT('r','右の度数'),chT('l','左の度数'),chT('shop','お店',{pl:'買い物'}),chT('memo','ひとこと')]});
chb('kenketsu',{t:'🩸 献血・人間ドック',add:'足す',rec:1,ph:1,f:[chS('kind','種類',['献血','人間ドック','健康診断']),chT('name','場所',{pl:'医療',req:1}),chD('date','日にち'),chD('next','次の予定'),chT('memo','結果・ひとこと')],due:[['next',x=>x.kind]]});
/* 運動 */
chb('menu',{t:'🏋️ 自分のメニュー',add:'種目を足す',f:[chT('name','種目（例：スクワット）',{req:1}),chN('rep','回数'),chN('set','セット'),chS('wd','曜日',chWD)]});
chb('bike',{t:'🚲 走った・歩いた記録',map2:x=>tkMore(x),add:'記録を足す',rec:1,sum:L=>'合計 '+chSum(L,'km')+' km',f:[chT('name','ルート・行き先',{req:1}),chS('kind','どちら',['自転車','歩き']),chD('date','日にち'),chN('km','距離（km）'),chN('min','時間（分）'),chT('memo','ひとこと')]});
chb('yoyaku',{t:'📅 体育館・コートの予約の控え',add:'予約を足す',rec:1,f:[chT('name','施設',{pl:'運動',req:1}),chD('date','使う日'),chT('time','時間'),chT('sport','種目'),chT('memo','ひとこと')]});
chb('studio',{t:'📸 教室のスケジュール（写真）',add:'足す',ph:1,f:[chT('name','クラブ・教室の名前',{req:1}),chT('memo','ひとこと')]});
/* お付き合い */
chb('mimai',{t:'💐 お見舞い・お悔やみ',add:'記録を足す',rec:1,find:1,f:[chT('to','どなたに',{req:1}),chS('kind','種類',['お見舞い','お悔やみ','お祝い','その他']),chD('date','日にち'),chT('what','何を'),chN('price','いくら'),chT('memo','ひとこと')]});
chb('warikan',{t:'💴 割り勘と立て替え',add:'足す',rec:1,f:[chT('name','何の代金',{req:1}),chD('date','日にち'),chN('total','全部でいくら'),chN('n','何人で割る'),chT('paid','立て替えた人'),chT('yet','まだもらっていない人'),chC('done','精算が終わった')],
  more:x=>Number(x.total)>0&&Number(x.n)>0?`1人 ${Math.ceil(Number(x.total)/Number(x.n)).toLocaleString()}円（切り上げ）`:''});
/* 会の進行と係 */
chb('shinko',{t:'📋 進行表',add:'項目を足す',f:[chT('name','内容（例：乾杯）',{req:1}),chT('time','時刻',{type:'time'}),chT('who','担当・挨拶する人'),chC('ok','依頼して引き受けてもらった'),chT('memo','ひとこと')]});
chb('kakari',{t:'🙋 係の割り当て',add:'係を足す',f:[chS('role','係',['会計','司会','受付','乾杯','花束','写真','挨拶','その他']),chT('name','頼む人',{req:1}),chT('party','会の名前と日'),chC('asked','依頼した'),chC('ok','引き受けてもらった')],
  copy:x=>`${x.name}さん\n\nお疲れさまです。${x.party?x.party+'で、':''}「${x.role}」の係をお願いできないでしょうか。\nご都合を教えてください。よろしくお願いします。`});
/* 学び */
chb('shikakuS',{t:'📖 資格・検定の勉強帳',add:'足す',rec:1,sum:L=>'勉強した時間の合計 '+chSum(L,'h')+' 時間',f:[chT('name','勉強した内容',{req:1}),chD('date','日にち'),chN('h','時間'),chT('memo','分からなかった所')]});
chb('tango',{t:'🔤 単語帳',add:'言葉を足す',find:1,hide:['ans'],f:[chT('name','言葉・問題',{req:1}),chT('ans','意味・答え',{req:1}),chT('memo','例文')]});
/* 仕事 */
chb('proj',{t:'📊 プロジェクト帳',add:'プロジェクトを足す',ph:1,f:[chT('name','名前',{req:1}),chD('end','期限'),chT('who','関わる人'),chA('todo','やること'),chA('meet','会議・決まったこと'),chT('docs','書類のある場所'),chT('memo','メモ')],due:[['end',x=>x.name+'の期限']]});
chb('shodan',{t:'🤝 商談・面談の記録',add:'記録を足す',rec:1,find:1,ph:1,f:[chT('to','相手（会社・人）',{req:1,list:()=>allNames()}),chD('date','日にち'),chA('text','内容'),chT('next','次の約束'),chD('nextd','次に会う日')],due:[['nextd',x=>x.to+'との約束']]});
/* 営業台帳（本人 12/3「大変重要」、1月の約束）：相手の会社と人・案件・段階・見積・受注・経緯を1か所で。次の日はカレンダーにも出る */
const EG_ST=['引き合い','提案中','見積提出','交渉中','受注','失注','保留'];
const egNum=v=>+String(v||'').normalize('NFKC').replace(/[^\d]/g,'')||0;
const egCos=()=>[...new Set([...(S.b_eigyo||[]).map(x=>x.co),...S.people.map(p=>p.co)].filter(Boolean))];
chb('eigyo',{t:'📒 営業台帳',add:'案件を足す',find:1,ph:1,sum:L=>{ const open=L.filter(x=>!['受注','失注'].includes(x.stage)), won=L.filter(x=>x.stage==='受注'), yen=(a,k)=>a.reduce((n,x)=>n+egNum(x[k]),0).toLocaleString();
    return `進めている案件 ${open.length}件（見積の合計 ${yen(open,'est')}円）／受注 ${won.length}件（${yen(won,'won')}円）`; },
  f:[chT('name','案件の名前',{req:1}),chT('co','相手の会社',{list:()=>egCos()}),chT('who','担当の方（人物帳から選べます）',{list:()=>S.people.map(p=>p.name)}),{k:'key',label:'この方が決める人（決定権者）',type:'check'},chS('stage','いまの段階',EG_ST),chT('est','見積の金額（円）',{type:'text'}),chT('estn','見積を出した回数'),chT('won','受注の金額（円）'),chT('cond','受注の条件'),chT('next','次にすること'),chD('nextd','次に動く日'),chA('log','これまでの経緯（日付を付けて書き足す）')],
  due:[['nextd',x=>(x.co||x.name)+'：'+(x.next||'次の予定')]]});
chb('keihi',{t:'🧾 旅費・経費メモ',add:'足す',rec:1,ph:1,sum:L=>'まだ精算していない分 '+L.filter(x=>!x.done).reduce((a,x)=>a+(Number(x.price)||0),0).toLocaleString()+'円',f:[chT('name','内容',{req:1}),chD('date','日にち'),chN('price','金額'),chS('kind','種類',['交通','宿泊','会食','消耗品','その他']),chC('done','精算した')]});
chb('kintai',{t:'⏰ 勤怠メモ',add:'足す',rec:1,f:[chD('date','日にち'),chT('in','出社',{type:'time'}),chT('out','退社',{type:'time'}),chT('memo','ひとこと（休み・直行など）',{req:1})]});
chb('meishi',{t:'📇 名刺交換の記録',add:'記録を足す',rec:1,find:1,ph:1,f:[chT('to','相手の名前（人物帳から選べます）',{req:1,list:()=>S.people.map(p=>p.name)}),chT('co','会社・役職'),chD('date','交換した日'),chT('place','場所'),chD('next','次に会う日'),chT('memo','話したこと')],due:[['next',x=>x.to+'と会う']]});
const chRep=(head,x,keys)=>`【${head}】${x.date?jpDate(x.date,false):''}\n`+keys.map(([k,l])=>`■${l}\n${x[k]||''}\n`).join('\n');
chb('nippo',{t:'📝 日報・週報',add:'書く',rec:1,f:[chS('kind','種類',['日報','週報']),chD('date','日にち'),chA('did','したこと'),chA('next','これからすること'),chT('memo','相談・気づき')],copy:x=>chRep(x.kind,x,[['did','実施したこと'],['next','今後の予定'],['memo','相談・気づき']])});
chb('teikei',{t:'✉️ あいさつ・お礼の定型文',add:'文を足す',find:1,f:[chT('name','どんな時の文',{req:1}),chA('body','文')],copy:x=>x.body||''});
chb('mitsu',{t:'🧾 見積・請求のメモ',add:'メモを足す',rec:1,find:1,ph:1,sum:L=>{ const n=L.filter(x=>x.kind==='請求'&&x.state!=='入金・支払い済み').reduce((a,x)=>a+(+String(x.amount||'').normalize('NFKC').replace(/[^\d]/g,'')||0),0); return n?'まだ済んでいない請求の合計 '+n.toLocaleString()+'円':''; },f:[chT('to','相手（会社・人）',{req:1,list:()=>allNames()}),chS('kind','種類',['見積','請求']),chD('date','日にち'),chT('name','件名'),chN('amount','金額（円）'),chD('due','期限'),chS('state','いまの様子',['','返事待ち','受注','入金・支払い済み','取りやめ'])],due:[['due',x=>x.to+'の'+(x.kind||'見積')+(x.state==='入金・支払い済み'?'（済）':'')+'の期限']]});
const TEIKEI=[['お礼（訪問のあと）','本日はお忙しい中、お時間をいただきありがとうございました。\n今後ともどうぞよろしくお願いいたします。'],['お礼（贈り物をいただいた）','このたびは、心のこもったお品をいただき、誠にありがとうございました。\n大切に使わせていただきます。'],['日にちの相談','お世話になっております。\n打ち合わせの日にちをご相談させてください。\nご都合のよい日をいくつか教えていただけますでしょうか。'],['おわび（返事が遅れた）','お返事が遅くなり、申し訳ありませんでした。'],['年末のあいさつ','本年も大変お世話になりました。\n来年もどうぞよろしくお願いいたします。\nよいお年をお迎えください。'],['年始のあいさつ','あけましておめでとうございます。\n本年もどうぞよろしくお願いいたします。'],
  ['年賀状（目上の方へ）','謹んで新年のお慶びを申し上げます。\n旧年中は格別のご厚情を賜り、厚く御礼申し上げます。\n本年も変わらぬご指導のほど、お願い申し上げます。'],
  ['年賀状（友人へ）','あけましておめでとう！\n昨年はいろいろとありがとう。\n今年も元気に会いましょう。'],
  ['年賀状（ごぶさたの方へ）','明けましておめでとうございます。\nごぶさたしておりますが、お変わりありませんか。\n皆さまのご健康をお祈りいたします。'],
  ['寒中見舞い','寒中お見舞い申し上げます。\n寒さ厳しい折、くれぐれもご自愛ください。'],
  ['暑中見舞い','暑中お見舞い申し上げます。\n暑さ厳しい折、お体を大切にお過ごしください。'],
  ['誕生日のカード','お誕生日おめでとうございます。\n健やかで楽しい一年になりますように。'],
  ['お祝いのカード','このたびは、本当におめでとうございます。\n心よりお祝い申し上げます。']];
chb('gijiroku',{t:'🗒️ 議事録（雛形）',add:'書く',rec:1,find:1,f:[chT('name','会議の名前',{req:1}),chD('date','日にち'),chT('who','出席者'),chA('body','話したこと'),chA('decide','決まったこと'),chA('todo','やること・担当・期限')],copy:x=>chRep('議事録 '+x.name,x,[['who','出席者'],['body','内容'],['decide','決定事項'],['todo','やること']]),act:['todo','✅ 「やること」へ送る']});
chb('gyoji',{t:'🎌 会社のイベント',add:'行事を足す',rec:1,f:[chT('name','行事（例：決算、異動、忘年会）',{req:1}),chD('date','日にち'),chT('memo','ひとこと')],act:['cal','📅 仕事のカレンダーに入れる']});
chb('shuccho',{t:'🚄 出張報告書（雛形）',add:'書く',rec:1,f:[chT('name','行き先',{req:1}),chD('date','日にち'),chT('aim','目的'),chA('body','内容'),chA('res','成果・今後の対応')],copy:x=>chRep('出張報告 '+x.name,x,[['aim','目的'],['body','内容'],['res','成果・今後の対応']])});
chb('kenshu',{t:'🎓 免許・資格・研修と更新期限',add:'足す',ph:1,f:[chT('name','免許・資格・研修の名前',{req:1}),chS('type','種類',['資格・免許','研修']),chD('got','取った日・受けた日'),chD('exp','更新の期限'),chT('memo','ひとこと')],due:[['exp',x=>x.name+'の更新']]});
Object.assign(CHP,{
  shikaku:['🎓 免許・資格・研修','私と家族 › 自分のこと','ここに入れた免許・資格は、マイプロフィールと履歴書にもそのまま出ます（研修は出ません）。',['kenshu']],
  fkaigo:['🦽 家族の介護','私と家族 › 家族のこと','介護の様子と、おでかけで通った道を残します。',['fkaigo','kaigodoc','odekake'],[['josei','📝 助成の券と認定の更新日'],['tsusho','🚐 通所の毎日と施設からの連絡']]],
  tenken:['🩺 歯・目・耳の点検','健康 › 健康管理','歯医者・目・耳の点検、メガネの度数、献血や人間ドックを残します。次の目安は「カード・書類と期限」にも出ます。',['kenshin','megane','kenketsu']],
  menu:['🏋️ トレーニングメニュー','健康 › 運動管理','自分の種目・回数・曜日を決めます。下の「今日やった」に○を付けられます。',['menu']],
  bike:['🚲 自転車・歩きの記録','健康 › 運動管理','走ったり歩いたりした距離と時間を残します。「道を自動で記録」を使うか、手で入れます。',['bike']],
  gym:['🏟️ 体育館・スポーツ施設','健康 › 運動管理','使う施設、予約の控え、教室の予定表の写真をまとめます。予約は自治体などのページでしてください。ここからは予約しません。',['yoyaku','studio']],
  tsukiai:['💐 お付き合いの記録','交友・アドレス › まとめて使う','贈った物・お見舞い・お悔やみと、割り勘・立て替えを残します。「贈答の記録」と同じ記録です。',['gift','warikan'],[['atena','✉️ 年賀状の宛名・宛名シール']]],
  shinko:['📋 会の進行と係','交友・アドレス › 幹事帳','送別会などの進行と係を決めます。係の人に頼む文はコピーしてLINEやメールに貼れます。',['shinko','kakari']],
  manabi:['📖 勉強帳・単語帳','NEWS・知識 › 教養・知識','勉強の記録と、自分で作る単語帳です。',['shikakuS','tango']],
  proj:['📊 プロジェクト帳','ビジネス','仕事のまとまりごとに、人・やること・決まったこと・期限を残します。写真は1枚付けられます。',['proj']],
  eigyo:['📒 営業台帳','ビジネス','相手の会社と人、案件の段階、見積と受注、これまでの経緯を案件ごとにまとめます。次に動く日はカレンダーにも出ます。<b>会社の決まりで持ち出せない情報は入れないでください。</b>記録はこのスマホの中だけです。',['eigyo'],[['chou/shodan','🤝 商談・面談の記録'],['chou/mitsu','🧾 見積・請求のメモ']]],
  shodan:['🤝 商談・面談','ビジネス','いつ誰と何を話し、次はいつかを残します。相手の名前でさがせます。',['shodan'],[['chou/mitsu','🧾 見積・請求のメモ'],['chou/eigyo','📒 営業台帳']]],
  keihi:['🧳 出張の経費と報告','ビジネス › 出張計画','旅費と経費を控え、出張報告の雛形を書きます。レシートは写真で残せます。',['keihi','shuccho']],
  kaigi:['🗒️ 会議の議事録','ビジネス › 会議','議事録の雛形です。書いてから文をコピーできます。録音は下のボタンからできます（文字に起こす機能は、まだありません）。',['gijiroku'],[['voice/会議','🎙️ 会議を録音する']]],
  teikei:['✉️ あいさつ・お礼の定型文','ビジネス › 仕事の道具','よく使う文を残して、コピーしてメールやLINEに貼れます。見本を足してから、自分の言葉に直して使えます。',['teikei']],
  mitsu:['🧾 見積・請求のメモ','ビジネス › 商談と取引先','見積や請求の金額と期限を控えるメモです。本物の見積書・請求書は作れません。',['mitsu']],
  kiroku:['🗃️ 日々の記録','ビジネス › 仕事の道具','勤怠、日報・週報、免許・資格・研修の期限、会社の行事を残します。議事録は「会議」、出張報告は「出張計画」、名刺は「名刺管理」にあります。',['kintai','nippo','kenshu','gyoji'],[['meishi','📇 名刺管理・名刺交換の記録'],['chou/teikei','✉️ あいさつ・お礼の定型文']]],
});
CHP.hokoku=CHP.kiroku;
/* 進行表は印刷できる。メニューは今日の○を付ける */
const CHX={
  teikei:()=>(S.b_teikei||[]).some(x=>/年賀状|寒中/.test(x.name))?'':'<div class="btns"><button class="btn plain" data-act="tkrsample">見本の文を足す（年賀状・お礼・見舞い）</button></div>',
  bike:()=>tkBox(),
  shinko:()=>'<div class="btns"><button class="btn plain" data-act="chprint">🖨️ 進行表を印刷・PDF</button></div><div class="btns"><button class="btn plain" data-go="kanji">🍻 幹事帳へ</button></div>',
  menu:()=>{ const t=today(), w='日月火水木金土'[parseD(t).getDay()], L=(S.b_menu||[]).filter(x=>!x.wd||x.wd==='毎日'||x.wd===w);
    return `<div class="sec"><h3>今日やった（${w}曜日）</h3>${L.map(x=>`<label class="ck" style="display:block;margin:8px 0"><input type="checkbox" data-chday="${x.id}" ${(x.log||[]).includes(t)?'checked':''}> ${h(x.name)}${x.rep?' '+h(x.rep)+'回':''}${x.set?' × '+h(x.set):''}</label>`).join('')||'<p class="small muted">今日の種目はありません。</p>'}</div>`; },
  gym:()=>{ const a=((S.set.home&&S.set.home.addr)||'').slice(0,8); return `<div class="sec"><h3>使う施設</h3><p class="small muted">ここで足した施設は「施設帳」にも入ります。</p>${plRows('運動')}<button class="btn plain" data-act="pladdundo">＋ 施設を足す</button></div><div class="btns"><a class="btn plain" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(a+' 体育館 予約 公式')}">自治体の予約ページをさがす</a></div>`; },
  tsukiai:()=>{ const lim=ymd(new Date(parseD(today()).getTime()-180*864e5)); const L=S.people.map(p=>({p,d:(p.log||[]).map(l=>l.date||l.d||'').sort().pop()})).filter(x=>x.d&&x.d<lim).sort((a,b)=>a.d.localeCompare(b.d));
    return `<div class="sec"><h3>📞 しばらく話していない人</h3><p class="small muted">人物帳の人の「記録」が半年より前の人を出します。</p>${L.map(x=>`<button class="ev cdrow" data-go="person/${x.p.id}"><span class="bd"><b>${h(x.p.name)}</b><span>最後の記録：${jpDate(x.d,false)}</span></span></button>`).join('')||'<p class="small muted">いまはいません。</p>'}</div>`; },
  keihi:()=>'<div class="btns"><button class="btn plain" data-go="trips">🧳 旅行計画（出張にも使えます）</button><button class="btn plain" data-go="navi">🧭 地図・ナビ</button></div>'
};
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.chday; if(!id) return; const x=lkGet('b_menu',id); if(!x) return; const t=today(); x.log=(x.log||[]).filter(d=>d!==t); if(e.target.checked) x.log.push(t); save(); toast('✅ 登録しました'); });
Object.assign(ACTS,{ chprint:()=>window.print(),
  chact:(el,d)=>{ const x=lkGet(d.b,d.id); if(!x) return;
    if(CHB[d.b].act[0]==='todo'){ const L=String(x.todo||'').split('\n').map(t=>t.trim()).filter(Boolean); if(!L.length){ toast('「やること」の欄が空です'); return; } if(x.sent===x.todo){ toast('もう送ってあります'); return; }
      S.todos=S.todos||[]; for(const t of L) S.todos.push({id:uid(),t,due:'',rep:'',done:false}); x.sent=x.todo; save(); toast('✅ '+L.length+'件を「やること」に入れました'); }
    else { if(!x.date){ toast('先に日にちを入れてください'); return; } S.events=S.events.filter(e=>e.id!==x.evId); const e={id:uid(),title:x.name,date:x.date,time:'',etime:'',rep:'',place:'',placeId:'',people:[],memo:x.memo||'',cat:'work'}; S.events.push(e); x.evId=e.id; save(); toast('✅ カレンダーに入れました'); } } });

/* ---- ふるさと・ゆかりの地 ---- */
const fsLinks=x=>{ const q=encodeURIComponent(x.name), a=(u,t)=>`<a class="btn plain" target="_blank" rel="noopener" href="${u}">${t}</a>`;
  return `<div class="btns">${a('https://news.google.com/search?hl=ja&gl=JP&ceid=JP:ja&q='+q,'📰 ニュース')}${a('https://www.google.com/search?q='+q+encodeURIComponent(' イベント 今月'),'🎪 催し')}${a('https://www.google.com/maps/search/?api=1&query='+q,'🗺️ 地図')}</div>`; };
chb('furusato',{t:'🏞️ ふるさと・ゆかりの地',add:'地名を足す',map2:fsLinks,f:[chT('name','地名（例：岡山市）',{req:1}),chT('rel','どんな縁',{list:()=>['ふるさと','実家','住んでいた所','家族がいる所','旅で好きになった所']}),chT('memo','思い出・ひとこと')]});
CHP.furusato=['🏞️ ふるさと・ゆかりの地','私と家族 › 自分のこと','地名を登録すると、その土地のニュースや催し、地図をすぐ開けます。',['furusato'],[['benri','🗾 各県の城と名物を見る']]];
CHX.furusato=()=>{ const from=(S.set.me||{}).from; return from&&!(S.b_furusato||[]).some(x=>x.name===from)?`<div class="btns"><button class="btn plain" data-act="fsfrom">出身地の「${h(from)}」を足す</button></div>`:''; };
Object.assign(ACTS,{ fsfrom:()=>{ const from=(S.set.me||{}).from; if(!from) return; S.b_furusato=S.b_furusato||[]; S.b_furusato.push({id:uid(),name:from,rel:'ふるさと'}); save(); toast('✅ 登録しました'); render(); } });
