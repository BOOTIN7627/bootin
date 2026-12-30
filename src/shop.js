/* ===== 🛍️ 美容・おしゃれの店と買い物の記録（本人 12/30「ネットショップと実際の店に分け、カテゴリー、店の入力、購入履歴、注文品の一覧」）=====
   お店・通う所 S.b_myshop。実際の店は施設帳にも入れる（同じ名前があれば足さない）。買った物・注文した物 S.b_buy */
const SH_CAT=['洋服','靴・かばん','アクセサリー','化粧品','美容室','ネイル','エステ','ヨガ・体操','その他'];
const SH_WAY=['実際のお店','ネットショップ','通っている所'];
const SH_BIG={'美容室':'美容','ネイル':'美容','エステ':'美容','化粧品':'美容','ヨガ・体操':'運動'};
const shNames=()=>[...new Set([...(S.b_myshop||[]).map(x=>x.name),...S.places.filter(p=>(p.big||[]).some(b=>b==='美容'||b==='買い物'||b==='運動')).map(p=>p.name)])];
const shUrl=u=>/^https?:\/\//.test(u||'')?u:'';
chb('myshop',{t:'🏬 お店・通う所（ネットショップと実際のお店）',add:'お店を足す',find:1,f:[chT('name','お店の名前',{req:1,list:()=>shNames()}),chS('way','どんな所',SH_WAY),chS('cat','分類',SH_CAT),chT('brand','扱っているブランド'),chT('url','ホームページのアドレス（ネットショップなど）'),chT('tel','電話',{type:'tel'}),chT('addr','住所'),chA('memo','メモ')],
  links:x=>{ const p=famFind(S.places,x.name); return (shUrl(x.url)?`<a class="btn plain" href="${h(x.url)}" target="_blank" rel="noopener">🌐 お店を開く</a>`:'')+(p?`<button class="btn plain" data-go="place/${p.id}">🏢 施設帳を開く</button>`:''); }});
chb('buy',{t:'🧾 買った物・注文した物',add:'記録を足す',rec:1,find:1,ph:1,sum:L=>{ const y=today().slice(0,4), a=L.filter(x=>String(x.date||'').startsWith(y)).reduce((s,x)=>s+(Number(x.price)||0),0); return a?`今年の合計 ${a.toLocaleString()}円`:''; },
  f:[chT('name','品名',{req:1}),chS('cat','分類',['洋服','靴・かばん','アクセサリー','化粧品','その他']),chS('state','状態',['買った・届いた','注文中']),chD('date','買った日・注文した日'),chT('shop','お店',{pl:'買い物',list:()=>shNames()}),{...chN('price','金額（円）'),kk:{cat:v=>({'洋服':'衣服','靴・かばん':'衣服','アクセサリー':'衣服','化粧品':'日用品'})[v.cat]||'その他'}},chT('memo','ひとこと（色・サイズなど）')],
  links:x=>x.state==='注文中'?`<button class="btn" data-act="buygot" data-id="${x.id}">✅ 届いた</button>`:''});
/* 実際のお店は施設帳にも入れる */
function shToPlaces(x){ if(!x.name||x.way==='ネットショップ'||famFind(S.places,x.name)) return;
  const big=x.big||SH_BIG[x.cat]||(x.way==='通っている所'?'その他':'買い物');
  S.places.push({id:uid(),log:[],name:x.name,big:[big],genre:x.cat?[x.cat]:[],addr:x.addr||'',pref:prefOf(x.addr||''),city:cityOf(x.addr||''),tel:x.tel||'',hp:shUrl(x.url),hours:'',score:0,often:false,want:false,silver:false}); toast('✅ 施設帳にも入れました'); }
/* 注文中の一覧（上に出す） */
function shOrders(){ const L=(S.b_buy||[]).filter(x=>x.state==='注文中').sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  return `<div class="sec"><h3>📦 注文中の物（${L.length}件）</h3>${L.length?L.map(x=>`<div style="margin:0 0 12px"><b>${h(x.name)}</b><div class="small muted">${[x.date&&jpDate(x.date,false)+'注文',x.shop,x.price&&Number(x.price).toLocaleString()+'円'].filter(Boolean).map(h).join('・')}</div><button class="btn plain" data-act="buygot" data-id="${x.id}">✅ 届いた</button></div>`).join(''):'<p class="small muted">ありません。下の「買った物・注文した物」で状態を「注文中」にすると、ここに並びます。</p>'}</div>`; }
Object.assign(ACTS,{ buygot:(el,d)=>{ const x=lkGet('b_buy',d.id); if(!x) return; x.state='買った・届いた'; save(); toast('✅ 登録しました'); render(); } });
