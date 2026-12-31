/* ===== 📺 番組・応援チーム・翻訳（設計図♥♥を前倒し、12/31）。番組表や結果は外の無料サイトを開く。自動で見つける部分は未対応。
   S.tvL=[{id,name,day,time,kw}], S.teams=[{id,name,url}] ===== */
const TV_DAYS=['毎日','月','火','水','木','金','土','日','平日','週末','不定期'];
const tvQ=s=>encodeURIComponent(s);
const tvA=(url,t)=>`<a class="btn plain" target="_blank" rel="noopener" href="${h(url)}">${t} ↗</a>`;
const tvToday=d=>{ const w='日月火水木金土'[new Date().getDay()]; return d===w||d==='毎日'||(d==='平日'&&!'土日'.includes(w))||(d==='週末'&&'土日'.includes(w)); };
function vBangumi(){
  const L=S.tvL||[];
  return sub('📺 見たい番組',`${more('<p>見たい番組や、気になる言葉を登録します。今日の曜日の番組には「今日」の印が出ます。</p><p>「見逃しを探す」は TVer、「放送を調べる」は Google を開きます。押すと、番組の名前か言葉がそのサイトに送られます。自動で番組を見つける機能はまだありません。</p>')}
  <div class="btns"><button class="btn big" data-act="tvnew">＋ 番組を登録する</button></div>
  ${L.map(x=>`<div class="sec"><h3 style="margin:0">${h(x.name)}${tvToday(x.day)?' <span class="badge wait">今日</span>':''}</h3><div class="small muted">${h([x.day,x.time].filter(Boolean).join(' '))}${x.kw?'　言葉：'+h(x.kw):''}</div>
    <div class="btns">${tvA('https://tver.jp/search/'+tvQ(x.kw||x.name),'見逃しを探す')}${tvA('https://www.google.com/search?q='+tvQ((x.kw||x.name)+' テレビ 放送予定'),'放送を調べる')}</div>
    <div class="btns"><button class="btn plain" data-act="tvedit" data-id="${x.id}">✏️ 直す</button><button class="btn plain delsoft" data-act="tvdel" data-id="${x.id}">削除</button></div></div>`).join('')||'<p class="small muted">まだ登録がありません。</p>'}
  <div class="btns">${tvA('https://tver.jp/','TVerを開く')}</div>`,{crumb:'おたのしみ › TV',noNext:1});
}
function vShiai(){
  const L=S.teams||[];
  return sub('🏟️ 応援チーム',`${more('<p>応援するチームや選手を登録すると、1押しで試合の結果や予定を調べられます。公式ページのアドレスを入れておくと、そこも開けます。</p><p>押すとチーム名が Google に送られて、検索の画面が開きます。</p>')}
  <div class="btns"><button class="btn big" data-act="tmnew">＋ チームを登録する</button></div>
  ${L.map(x=>`<div class="sec"><h3 style="margin:0">${h(x.name)}</h3>
    <div class="btns">${tvA('https://www.google.com/search?q='+tvQ(x.name+' 試合 結果 速報'),'試合の速報')}${tvA('https://www.google.com/search?q='+tvQ(x.name+' 試合日程'),'予定')}${/^https?:\/\//.test(x.url||'')?tvA(x.url,'公式ページ'):''}</div>
    <div class="btns"><button class="btn plain" data-act="tmedit" data-id="${x.id}">✏️ 直す</button><button class="btn plain delsoft" data-act="tmdel" data-id="${x.id}">削除</button></div></div>`).join('')||'<p class="small muted">まだ登録がありません。</p>'}`,{crumb:'おたのしみ › TV',noNext:1});
}
function tvForm(key,title,fields,id){
  const L=S[key]||(S[key]=[]), x=L.find(y=>y.id===id);
  recEdit({title,isNew:!x,val:x?{...x}:{},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields,save:v=>{ const r=x||{id:uid()}; Object.assign(r,v); if(!x) L.push(r); save(); render(); }});
}
const tvFields=()=>[{k:'name',label:'番組の名前',req:1},{k:'day',label:'曜日',type:'select',opts:TV_DAYS.map(d=>[d,d])},{k:'time',label:'時間',type:'time'},{k:'kw',label:'探す言葉（空なら番組の名前）'}];
const tmFields=()=>[{k:'name',label:'チーム・選手の名前',req:1},{k:'url',label:'公式ページのアドレス（なくてもよい）',type:'url'}];
/* 翻訳：文は Google 翻訳のページへ渡す。渡ることを画面に出す */
function vHonyaku(){
  const t=UI.trT||'';
  return sub('🌐 翻訳',`<div class="f"><label for="tr-t">訳したい文</label><textarea id="tr-t" style="min-height:120px" placeholder="例：お元気ですか">${h(t)}</textarea></div>
  <div class="btns"><button class="btn" data-act="trgo" data-l="zh-CN">中国語へ ↗</button><button class="btn" data-act="trgo" data-l="en">英語へ ↗</button><button class="btn" data-act="trgo" data-l="ja">日本語へ ↗</button></div>
  <p class="small muted">押すと、入れた文が Google 翻訳（無料）に送られて開きます。暗証番号や人に知られたくないことは入れないでください。訳した文は、Google 翻訳の画面でコピーして、WeChat などに貼れます。</p>`,{crumb:'NEWS・知識 › 翻訳'});
}
Object.assign(ACTS,{
  tvnew:()=>tvForm('tvL','番組',tvFields()), tvedit:(el,d)=>tvForm('tvL','番組',tvFields(),d.id),
  tvdel:(el,d)=>askDel('この番組を<br>削除しますか？',()=>{ S.tvL=(S.tvL||[]).filter(x=>x.id!==d.id); save(); render(); }),
  tmnew:()=>tvForm('teams','応援チーム',tmFields()), tmedit:(el,d)=>tvForm('teams','応援チーム',tmFields(),d.id),
  tmdel:(el,d)=>askDel('このチームを<br>削除しますか？',()=>{ S.teams=(S.teams||[]).filter(x=>x.id!==d.id); save(); render(); }),
  trgo:(el,d)=>{ const t=(document.getElementById('tr-t')||{}).value||''; if(!t.trim()){ toast('訳したい文を入れてください'); return; } UI.trT=t; window.open('https://translate.google.com/?sl=auto&tl='+d.l+'&op=translate&text='+tvQ(t.slice(0,2000)),'_blank','noopener'); }
});
