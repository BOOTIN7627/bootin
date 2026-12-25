/* ===== 🔗 よく見るサイト（12/25 利用者の要望「インスタやNHKにBOOTINから行けるか」→ 本人「リンクを登録できるように」）=====
   ・名前とアドレスで20個まで。押すとそのサイトが開く。並べ替え（↑↓）・✏️ 直す・削除
   ・よく使うサイトは押すだけで足せる候補つき
   ・保存は S.sites（このスマホの中だけ）。ホームには「ホームに出すもの」でこの機能のボタンを置ける */
const SITE_MAX=30, SITE_HOME=5;
const SITE_CAND=[['Instagram','https://www.instagram.com/'],['YouTube','https://www.youtube.com/'],['NHKニュース','https://www3.nhk.or.jp/news/'],['NHKプラス','https://plus.nhk.jp/'],['TVer','https://tver.jp/'],['Yahoo!天気','https://weather.yahoo.co.jp/weather/'],['X（旧Twitter）','https://x.com/'],['Facebook','https://www.facebook.com/'],['Amazon','https://www.amazon.co.jp/'],['楽天市場','https://www.rakuten.co.jp/'],['Googleマップ','https://www.google.com/maps'],['Gmail','https://mail.google.com/']];
function siteUrl(u){ u=String(u||'').trim(); if(!u) return ''; if(!/^https?:\/\//i.test(u)) u='https://'+u.replace(/^\/+/,''); return u; }
function siteHost(u){ try{ return new URL(u).hostname.replace(/^www\./,''); }catch(e){ return u; } }
function vSites(){
  const L=S.sites=S.sites||[]; const full=L.length>=SITE_MAX; const have=new Set(L.map(x=>x.url));
  const rows=L.map((x,i)=>`<div class="row siterow"><span class="em">🔗</span><a class="t" target="_blank" rel="noopener" href="${h(x.url)}"><b>${h(x.name)}</b><span>${h(siteHost(x.url))}</span></a>
    <button class="mini sitestar" data-act="sitehome" data-i="${i}" aria-label="ホームに出す">${x.home?'★':'☆'}</button><span class="siteord"><button class="mini" data-act="siteup" data-i="${i}" ${i===0?'disabled':''} aria-label="上へ">↑</button><button class="mini" data-act="sitedn" data-i="${i}" ${i===L.length-1?'disabled':''} aria-label="下へ">↓</button></span>
    <button class="mini edit" data-act="siteedit" data-i="${i}">✏️ 直す</button><button class="mini del" data-act="sitedel" data-i="${i}">削除</button></div>`).join('');
  const cand=SITE_CAND.filter(([,u])=>!have.has(u));
  const nh=L.filter(x=>x.home).length;
  return sub('📦 アプリBOX',`${sayBoo('よく使うアプリやサイトを'+SITE_MAX+'個までしまえるよ。☆を押した'+SITE_HOME+'つは、ホームに並ぶよ。')}
  <p class="small" style="margin:4px 0">ホームに出す：<b>${nh}</b>／${SITE_HOME}つ（☆→★）</p>
  <div class="list">${rows||'<p class="small muted" style="margin:6px 0">まだ登録がありません。下の候補を押すか、名前とアドレスを入れてください。</p>'}</div>
  <p class="small muted" style="margin:6px 0">${L.length}／${SITE_MAX}個</p>
  ${full?'<p class="small" style="color:var(--warn)">いっぱいです。使わないものを「削除」すると足せます。</p>':`
  ${cand.length?`<div class="sec"><h3 style="margin-top:0">押すだけで足せる候補</h3><div class="chips cwrap">${cand.map(([n,u])=>`<button class="chip" data-act="siteadd" data-n="${h(n)}" data-u="${h(u)}">＋ ${h(n)}</button>`).join('')}</div></div>`:''}
  <form data-form="site" class="sec"><h3 style="margin-top:0">自分で足す</h3><div class="f"><label for="st-n">名前</label><input id="st-n" name="name" placeholder="例：町内会のページ" required maxlength="30"></div><div class="f"><label for="st-u">アドレス</label><input id="st-u" name="url" type="text" inputmode="url" placeholder="https://〜" required></div>
  <p class="small muted" style="margin:0 0 6px">アドレスは、そのサイトを開いて上の欄（https://〜）を長押し→コピーして、ここに貼り付けます。</p><div class="btns"><button class="btn" type="submit">登録する</button></div></form>`}
  <p class="small muted">ゲームのページは「おたのしみ → ゲーム → アプリ外ゲーム」にも登録できます。ホームにこのボタンを置くときは「設定 → ホームに出すもの」で「よく見るサイト」を選んでください。</p>`,{crumb:'おたのしみ › 趣味'});
}
FORMS.site=(f,fd)=>{ const name=String(fd.get('name')||'').trim(), url=siteUrl(fd.get('url')); if(!name||!url) return; if(!/^https?:\/\/[^\s.]+\.[^\s]+/.test(url)){ toast('アドレスを確かめてください（例：https://www.nhk.or.jp/）'); return; }
  S.sites=S.sites||[]; if(S.sites.length>=SITE_MAX){ toast('いっぱいです（'+SITE_MAX+'個まで）'); return; } S.sites.push({name,url}); save(); toast('✅ 登録しました'); render(); };
FORMS.siteed=(f,fd)=>{ const x=(S.sites||[])[+f.dataset.i]; if(!x) return; const name=String(fd.get('name')||'').trim(), url=siteUrl(fd.get('url')); if(!name||!url) return; x.name=name; x.url=url; save(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 直しました'); render(); };
Object.assign(ACTS,{
  siteadd:el=>{ S.sites=S.sites||[]; if(S.sites.length>=SITE_MAX){ toast('いっぱいです（'+SITE_MAX+'個まで）'); return; } S.sites.push({name:el.dataset.n,url:el.dataset.u}); save(); toast('✅ '+el.dataset.n+'を登録しました'); render(); },
  siteedit:el=>{ const i=+el.dataset.i, x=(S.sites||[])[i]; if(!x) return; sheet('✏️ サイトを直す',`<form data-form="siteed" data-i="${i}"><div class="f"><label>名前</label><input name="name" value="${h(x.name)}" required maxlength="30"></div><div class="f"><label>アドレス</label><input name="url" type="text" inputmode="url" value="${h(x.url)}" required></div><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  sitedel:el=>{ const i=+el.dataset.i, x=(S.sites||[])[i]; if(!x) return; askDel('「'+h(x.name)+'」を<br>一覧から削除しますか？',()=>{ S.sites.splice(i,1); save(); toast('🗑 削除しました'); render(); }); },
  siteup:el=>{ const i=+el.dataset.i, L=S.sites||[]; if(i<1) return; [L[i-1],L[i]]=[L[i],L[i-1]]; save(); render(); },
  sitehome:el=>{ const x=(S.sites||[])[+el.dataset.i]; if(!x) return; if(!x.home&&S.sites.filter(y=>y.home).length>=SITE_HOME){ toast('ホームに出せるのは'+SITE_HOME+'つまでです。どれかの★を押して外してください'); return; } x.home=!x.home; save(); toast(x.home?'✅ ホームに出しました':'ホームから外しました'); render(); },
  sitedn:el=>{ const i=+el.dataset.i, L=S.sites||[]; if(i>=L.length-1) return; [L[i+1],L[i]]=[L[i],L[i+1]]; save(); render(); }
});

function siteIcon(x){ const k=siteHost(x.url); const m={'instagram.com':'📸','youtube.com':'▶️','nhk.or.jp':'📺','www3.nhk.or.jp':'📺','plus.nhk.jp':'📺','tver.jp':'📺','x.com':'✖️','facebook.com':'👥','amazon.co.jp':'📦','rakuten.co.jp':'🛍️','mail.google.com':'✉️','google.com':'🗺️','weather.yahoo.co.jp':'🌤️'}; return m[k]||'🔗'; }
function siteHomeRow(){ const L=(S.sites||[]).filter(x=>x.home).slice(0,SITE_HOME); if(!L.length&&!(S.sites||[]).length) return '';
  return `<div class="abrow" aria-label="アプリBOX">${L.map(x=>`<a class="abb" target="_blank" rel="noopener" href="${h(x.url)}"><span class="em">${siteIcon(x)}</span><small>${h(x.name)}</small></a>`).join('')}<button class="abb abmore" data-go="sites"><span class="em">📦</span><small>さらに見る</small></button></div>`; }
