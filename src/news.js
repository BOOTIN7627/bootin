/* 12/8 本人「ニュースは大切」：見出しは GitHub Actions が2時間おきに RSS（Yahoo!ニュース・NHK）から news.json を作る。
   ホームの下に見出し5本、押すと元の記事（外のサイト）が開く。NEWS の画面は分野ごと。 */
const NEWS_URL=/github\.io$/.test(location.hostname)||location.protocol==='http:'?'news.json':'https://bootin7627.github.io/bootin/news.json';
const NEWS_CATS=['主要','国内','国際','経済','地域','スポーツ','エンタメ','IT・科学'];
function newsData(){ return (S.cache&&S.cache.news)||null; }
async function newsLoad(force){ const c=newsData(); if(!force&&c&&Date.now()-(c.got||0)<20*60*1000) return;
  try{ const r=await fetch(NEWS_URL+'?t='+Math.floor(Date.now()/600000),{cache:'no-cache'}); if(!r.ok) return; const j=await r.json(); if(!j||!j.cats) return;
    S.cache=S.cache||{}; S.cache.news={...j,got:Date.now()}; save(); const b=$('#newsbox'); if(b) b.outerHTML=newsBox(); else if(location.hash.startsWith('#news')) render(); }catch(e){} }
function newsAgo(at){ if(!at) return ''; const m=Math.round((Date.now()/1000-at)/60); return m<60?`${Math.max(1,m)}分前`:m<1440?`${Math.round(m/60)}時間前`:`${Math.round(m/1440)}日前`; }
function newsRow(x){ return `<a class="nwrow" href="${h(x.u)}" target="_blank" rel="noopener"><span class="t">${h(x.t)}</span><span class="s">${h(x.s||'')}${x.at?'・'+newsAgo(x.at):''}</span></a>`; }
function newsBox(){ if(UI.editGrid||S.set.newsOff) return '<div id="newsbox" hidden></div>'; const d=newsData(); const L=d&&d.cats&&(d.cats['主要']||[]).slice(0,5);
  return `<div class="sec newsbox" id="newsbox"><div class="sh"><h3>📰 ニュース</h3><button class="mini" data-go="news">もっと見る ›</button></div>
  ${L&&L.length?`<div class="nwlist">${L.map(newsRow).join('')}</div>`:'<p class="small muted" style="margin:0">ニュースを読みこんでいます…（電波のよい所で開くと出ます）</p>'}</div>`; }
function vNews(cat){ cat=NEWS_CATS.includes(cat)?cat:'主要'; const d=newsData(); const L=d&&d.cats&&d.cats[cat]||[]; newsLoad();
  return sub('ニュース',`${more('<p>Yahoo!ニュースとNHKの見出しを、2時間おきに集めています。見出しを押すと、元の記事のページが開きます（BOOTINの外のサイトです）。</p><p>ホームに出す・出さないは「ホーム（トップ）に出すもの」の「表に出すもの」で選べます。</p>')}
  <div class="chips cwrap nwcats">${NEWS_CATS.filter(c=>!d||!d.cats||d.cats[c]).map(c=>`<button class="chip" aria-pressed="${c===cat}" data-go-r="news/${encodeURIComponent(c)}">${h(c)}</button>`).join('')}</div>
  ${L.length?`<div class="nwlist">${L.map(newsRow).join('')}</div>`:'<div class="empty">ニュースを読みこんでいます…<br>電波のよい所で、もう一度開いてください。</div>'}
  ${d&&d.at?`<p class="small muted" style="margin:8px 0 0">${new Date(d.at*1000).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})} に集めた見出しです。</p>`:''}`,{crumb:'NEWS・知識 › NEWS'}); }
setTimeout(()=>newsLoad(),1500);
