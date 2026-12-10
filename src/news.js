/* 12/8 本人「ニュースは大切」：見出しは GitHub Actions が2時間おきに RSS（Yahoo!ニュース）から news.json を作る。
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
  return `<div class="sec newsbox" id="newsbox"><div class="sh"><h3>📰 ニュース</h3><button class="mini" data-go="news/すべて">もっと見る ›</button></div>
  ${L&&L.length?`<div class="nwlist">${L.map(newsRow).join('')}</div><button class="btn plain w nwmore" data-go="news/すべて">📰 ニュースをもっと見る ›</button>`:'<p class="small muted" style="margin:0">ニュースを読みこんでいます…（電波のよい所で開くと出ます）</p>'}</div>`; }
/* 12/10 本人「もっと見るでどんどん見えるように」：最初は「すべて」（全分野を新しい順に）。20本ずつ、下の「もっと見る」で続きを出す */
const NEWS_STEP=20;
function newsList(d,cat){ if(!d||!d.cats) return []; if(cat!=='すべて') return d.cats[cat]||[];
  const seen=new Set(), out=[]; Object.values(d.cats).flat().sort((a,b)=>(b.at||0)-(a.at||0)).forEach(x=>{ if(seen.has(x.u)||seen.has(x.t)) return; seen.add(x.u); seen.add(x.t); out.push(x); }); return out; }
function vNews(cat){ cat=cat==='すべて'||NEWS_CATS.includes(cat)?cat:'すべて'; const d=newsData(); const L=newsList(d,cat); newsLoad();
  if(!UI.newsN||UI.newsCat!==cat){ UI.newsN=NEWS_STEP; UI.newsCat=cat; } const n=UI.newsN;
  return sub('ニュース',`${more('<p>Yahoo!ニュースの見出しを、2時間おきに集めています（3日分まで）。見出しを押すと、元の記事のページが開きます（BOOTINの外のサイトです）。</p><p>いちばん下の「もっと見る」を押すと、続きが出ます。</p><p>ホームに出す・出さないは「ホーム（トップ）に出すもの」の「表に出すもの」で選べます。</p>')}
  <div class="chips cwrap nwcats">${['すべて',...NEWS_CATS].filter(c=>c==='すべて'||!d||!d.cats||d.cats[c]).map(c=>`<button class="chip" aria-pressed="${c===cat}" data-go-r="news/${encodeURIComponent(c)}">${h(c)}</button>`).join('')}</div>
  ${L.length?`<div class="nwlist">${L.slice(0,n).map(newsRow).join('')}</div>${L.length>n?`<button class="btn plain w nwmore" data-act="newsmore">⬇ もっと見る（あと${L.length-n}本）</button>`:`<p class="small muted" style="text-align:center;margin:8px 0 0">ここまでです（全${L.length}本）</p>`}`:'<div class="empty">ニュースを読みこんでいます…<br>電波のよい所で、もう一度開いてください。</div>'}
  ${d&&d.at?`<p class="small muted" style="margin:8px 0 0">${new Date(d.at*1000).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})} に集めた見出しです。</p>`:''}`,{crumb:'NEWS・知識 › NEWS'}); }
Object.assign(ACTS,{ newsmore:()=>{ const y=window.scrollY; UI.newsN=(UI.newsN||NEWS_STEP)+NEWS_STEP; render(); window.scrollTo(0,y); } });
setTimeout(()=>newsLoad(),1500);
