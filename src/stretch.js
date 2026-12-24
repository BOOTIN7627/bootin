/* ===== ストレッチ動画（12/24 利用者の要望 → 本人「各種3本ずつ」）=====
   ・動画のファイルは持たない。題名を押したときだけ、YouTubeの再生画面（埋め込み）を読み込む
   ・YouTubeの決まり：再生画面の上に何も重ねない・画面を離れたら止まる（render で消える）・Referer を隠さない
   ・足す・外すは STV に1行。[種類, YouTubeの番号, 題名, 投稿元, 長さ（分からなければ空）]
   ・出どころの一覧：/mnt/project-files/bootin/stretch/ */
const STV_CAT=[['kata','😌','肩こり・首'],['hip','✨','ヒップ・美容'],['ashi','🪑','座って足腰'],['tv','📺','テレビを見ながら']];
const STV=[
  ['kata','-fQK8tZ0C1M','肩甲骨ほぐし','ミズノ','約2分半'],
  ['kata','GZs63Zymyqg','頑固なコリに簡単ストレッチ','町田市','約6分半'],
  ['kata','ZGbTkZ_EdaM','1分スッキリ体操のまとめ','横浜市','約9分'],
  ['hip','iiA4R-GMLQk','お尻と内もも引き締め','ミズノ','約2分半'],
  ['hip','gOvGGUqDHIE','メイクついでにエクササイズ','福岡市','3分'],
  ['hip','v8eOj7Mv4II','キッチンdeエクササイズ','福岡市','約3分'],
  ['ashi','bkOM6lg0Wqo','筋力アップ体操','泉大津市','5分'],
  ['ashi','MBcc7sOq6yE','膝の痛み予防の体操','生駒市','約10分'],
  ['ashi','e6HMKB7gUvQ','お椅子でエクササイズ','武蔵野市','約5分'],
  ['tv','agi9XnRtmyQ','テレビを見ながらストレッチ','静岡県','約4分半'],
  ['tv','-JtiTdLSkdM','肩こり・腰痛予防のストレッチ','鳥取県','約4分'],
  ['tv','S0druA4CFXQ','座りながら全身ストレッチ','板橋区','約21分']
];
const STV_CRUMB='健康 › 運動管理';
const STV_STOP='<p class="stvstop">⚠️ 痛みがあるときは中止してください</p>';
function vStretch(id){
  const v=id&&STV.find(x=>x[1]===id); if(v) return vStretchPlay(v);
  const c=STV_CAT.some(x=>x[0]===UI.stvCat)?UI.stvCat:STV_CAT[0][0];
  return sub('ストレッチ動画',`${more('<p>県や市、ミズノが公開している体操の動画を、BOOTINの中で見られます。題名を押して、出てきた画面の ▶ を押すと始まります。</p><p>動画はYouTubeのものです。見るにはインターネットが必要で、通信量がかかります（Wi-Fiがおすすめです）。最初や途中に、YouTubeの広告が出ることがあります。</p><p>動画を開くと、YouTube（Google）に通信の情報が伝わります。BOOTINに入れた予定や記録が伝わることはありません。</p><p>病気やけがの治療中の方、運動を止められている方は、先にお医者さんに相談してください。</p>')}
  ${STV_STOP}
  <div class="stvcats">${STV_CAT.map(([k,em,n])=>`<button class="chip" data-act="stvcat" data-c="${k}" aria-pressed="${k===c}">${em} ${n}</button>`).join('')}</div>
  <div class="list">${stvRows(STV.filter(x=>x[0]===c))}</div>`,{crumb:STV_CRUMB});
}
function stvRows(L){ return L.map(x=>`<button class="row" data-go="stretch/${x[1]}"><span class="em">▶️</span><span class="t"><b>${h(x[2])}</b><span>${h(x[3])}${x[4]?`・${h(x[4])}`:''}</span></span><span class="go">›</span></button>`).join(''); }
function vStretchPlay(v){
  const [c,id,t,by,len]=v; const url='https://www.youtube.com/watch?v='+id; const cat=STV_CAT.find(x=>x[0]===c);
  const net=navigator.onLine===false;
  return sub(t,`${net?'<div class="sec"><p style="margin:0">今、インターネットにつながっていないようです。つながってから、もう一度開いてください。</p></div>'
   :`<div class="stvbox"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1" title="${h(t)}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`}
  ${STV_STOP}
  <p class="small muted" style="margin:0 0 8px">動画：${h(by)}（YouTube）${len?`・${h(len)}`:''}</p>
  <div class="btns"><a class="btn plain" href="${url}" target="_blank" rel="noopener">映らないときは YouTubeで開く</a></div>
  <h3 class="osh">${cat[1]} ${cat[2]}のほかの動画</h3><div class="list">${stvRows(STV.filter(x=>x[0]===c&&x[1]!==id))}</div>`,{crumb:STV_CRUMB+' › ストレッチ動画'});
}
ACTS.stvcat=(el,d)=>{ UI.stvCat=d.c; render(); };
