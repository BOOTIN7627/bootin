/* 12/19 本人：ニュースの見出しはRSSの利用条件で載せられないので外す（案A）。
   ホームには「📰 今日のニュースを見る」と分野のボタンだけ。押すと元のサイト（Yahoo!ニュース・NHK）が開く。見出しは取り込まない。 */
const NEWS_Y='https://news.yahoo.co.jp/';
const NEWS_CATS=[['主要',''],['国内','categories/domestic'],['国際','categories/world'],['経済','categories/business'],['地域','categories/local'],['スポーツ','categories/sports'],['エンタメ','categories/entertainment'],['IT','categories/it'],['科学','categories/science']];
const NEWS_NHK='https://www3.nhk.or.jp/news/';
const NEWS_FUSHIGI='https://karapaia.com/'; /* 12/19 本人：カラパイア（リンクだけ、見出しは取り込まない） */
function newsLink(lb,u,cls){ return `<a class="${cls}" href="${h(u)}" target="_blank" rel="noopener">${lb}</a>`; }
function newsBox(){ if(UI.editGrid||S.set.newsOff) return '<div id="newsbox" hidden></div>';
  return `<div class="sec newsbox" id="newsbox"><div class="sh"><h3>📰 ニュース</h3><button class="mini" data-go="news">分野で選ぶ ›</button></div>
  <div class="nwbtns">${newsLink('📰 今日のニュースを見る（Yahoo!）',NEWS_Y,'btn w')}${newsLink('📺 NHKニュースを見る',NEWS_NHK,'btn plain w')}${newsLink('🌍 世界のふしぎニュース',NEWS_FUSHIGI,'btn plain w')}${yomuNewsBtn()}</div>
  <div class="chips cwrap nwcats">${NEWS_CATS.slice(1).map(([c,p])=>newsLink(h(c),NEWS_Y+p,'chip')).join('')}</div>
  <p class="small muted" style="margin:4px 0 0">押すとニュースのサイトが開きます。BOOTINに戻るときは、左上の「×」か、スマホの「戻る」を押してください。</p></div>`; }
function vNews(){
  return sub('ニュース',`${more('<p>ボタンを押すと、Yahoo!ニュースやNHKニュースのページが開きます（BOOTINの外のサイトです）。</p><p>BOOTINに戻るときは、ニュースの画面の左上にある「×」か、スマホの「戻る」を押してください。iPhoneでは左上の「完了」か「◀ BOOTIN」を押します。BOOTINは開いたままなので、元の画面に戻ります。</p><p>ホームに出す・出さないは「ホーム（トップ）に出すもの」の「表に出すお知らせ」で選べます。</p>')}
  <div class="nwbtns">${yomuNewsBtn()}</div>
  <div class="sec"><h3>Yahoo!ニュース</h3><div class="nwgrid">${NEWS_CATS.map(([c,p])=>newsLink(h(c),NEWS_Y+p,'btn plain')).join('')}</div></div>
  <div class="sec"><h3>NHKニュース</h3>${newsLink('📺 NHKニュースを開く',NEWS_NHK,'btn plain w')}</div>
  <div class="sec"><h3>世界のふしぎニュース</h3>${newsLink('🌍 カラパイアを開く',NEWS_FUSHIGI,'btn plain w')}<p class="small muted" style="margin:6px 0 0">世界の動物・自然・科学などの、ふしぎで面白い話が読めます。</p></div>`,{crumb:'NEWS・知識 › NEWS'}); }
/* 前に取り込んだ見出しがスマホに残っていたら消す */
setTimeout(()=>{ if(S&&S.cache&&S.cache.news){ delete S.cache.news; save(); } },3000);
