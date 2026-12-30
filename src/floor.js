/* ===== 🏬 ショッピング施設のフロア図（12/28 本人「店名を入れただけで開くように」）=====
   各社のページは形がばらばらなので「店名＋フロアガイド」の検索を開く（図の転載はしない）。
   一度ページを登録した店は次から直接開く。今いる場所はGoogleマップで（館内図が出るのは一部の大きな施設だけ）。S.floors */
const flMap=n=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(n);
const flFind=n=>'https://www.google.com/search?q='+encodeURIComponent(n+' フロアガイド');
const flOk=u=>/^https?:\/\//.test(u||'');
function vFloor(){
  const L=S.floors=S.floors||[], q=UI.flQ||'';
  const rows=L.map(x=>`<div class="sec"><h3 style="margin:0 0 6px">${h(x.name)}</h3>${x.memo?`<div class="small">${h(x.memo)}</div>`:''}
    <div class="btns"><a class="btn" target="_blank" rel="noopener" href="${h(flOk(x.url)?x.url:flFind(x.name))}">🏬 ${flOk(x.url)?'フロア図を開く':'フロア図をさがす'}</a><a class="btn plain" target="_blank" rel="noopener" href="${h(flMap(x.name))}">🗺️ Googleマップで見る</a></div>
    <div class="btns kbe"><button class="mini edit" data-act="fledit" data-id="${x.id}">✏️ 直す</button><button class="mini del" data-act="fldel" data-id="${x.id}">削除</button></div></div>`).join('');
  return sub('🏬 ショッピング施設のフロア図',`<form class="sec" data-form="floor"><div class="f"><label for="fl-q">店や施設の名前</label><input id="fl-q" name="q" value="${h(q)}" placeholder="例：イオン 静岡〇〇店"></div><button class="btn big" type="submit" style="width:100%">さがす</button></form>
    ${q?`<div class="sec"><h3 style="margin:0 0 6px">${h(q)}</h3><div class="btns"><a class="btn" target="_blank" rel="noopener" href="${h(flFind(q))}">🏬 フロア図をさがして開く</a><a class="btn plain" target="_blank" rel="noopener" href="${h(flMap(q))}">🗺️ Googleマップで見る</a></div>
    <p class="small muted" style="margin:6px 0">開いた検索の画面で、お店の公式の「フロアガイド」を押してください。</p><button class="btn plain w" data-act="flnew">⭐ このフロア図を登録する</button></div>`:''}
    <h3>登録したフロア図</h3>${rows||'<p class="small muted">まだ登録がありません。</p>'}
    <p class="small muted">今いる場所は「Googleマップで見る」で確かめます。館内の図と現在地が出るのは一部の大きな施設だけで、屋内は位置がずれることがあります。</p>`,{crumb:'おすすめ機能 › お出かけ',noNext:1});
}
function flForm(x){
  const isNew=!x;
  recEdit({title:'登録したフロア図',isNew,val:x||{name:UI.flQ||''},doneMsg:isNew?'✅ 登録しました':'✅ 直しました',fields:[{k:'name',label:'店や施設の名前',req:1},{k:'url',label:'フロアガイドのページのアドレス（なくてもよい）'},{k:'memo',label:'ひとこと'}],
    save:v=>{ if(v.url&&!flOk(v.url)){ toast('アドレスは https:// から入れてください'); return false; } S.floors=S.floors||[]; if(isNew) S.floors.unshift({id:uid(),...v}); else Object.assign(x,v); }});
}
FORMS.floor=(f,fd)=>{ const q=String(fd.get('q')||'').trim(); if(!q){ toast('店の名前を入れてください'); return; } UI.flQ=q; render(); };
Object.assign(ACTS,{
  flnew:()=>flForm(null),
  fledit:(el,d)=>{ const x=(S.floors||[]).find(y=>y.id===d.id); if(x) flForm(x); },
  fldel:(el,d)=>{ const x=(S.floors||[]).find(y=>y.id===d.id); if(x) askDel('「'+h(x.name)+'」を<br>削除しますか？',()=>{ S.floors=S.floors.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); }); }
});
