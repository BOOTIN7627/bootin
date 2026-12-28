/* ===== ✍️ 敬語・文章（12/28 本人「敬語・添削は無料の範囲でOK」）=====
   アプリの中で自動で直すのは有料なので、①頼み文と文章をまとめてコピー → 自分のGeminiなどに貼る ②定型の敬語文集、の2つ。
   書いた文はどこにも送らず、保存もしない */
const KG_JOBS=[['keigo','ていねいな敬語に直す','次の文章を、仕事で使える自然な敬語に直してください。意味は変えないでください。'],
  ['tensaku','まちがいを直す（添削）','次の文章の誤字・脱字、おかしな言い回し、敬語のまちがいを直してください。直した文を先に出し、そのあと直した所を短く説明してください。'],
  ['mail','ビジネスメールにする','次の内容を、件名つきのビジネスメールの文章にしてください。長すぎず、ていねいにしてください。'],
  ['orei','お礼の文にする','次の内容をもとに、心のこもったお礼の文章を作ってください。'],
  ['owabi','お詫びの文にする','次の内容をもとに、誠意の伝わるお詫びの文章を作ってください。言い訳に聞こえないようにしてください。'],
  ['kotowari','やわらかく断る文にする','次の内容をもとに、相手の気分を害さない、やわらかいお断りの文章を作ってください。']];
const KG_PHRASES=[
  ['あいさつ',['いつもお世話になっております。','ご無沙汰しております。お変わりございませんでしょうか。','平素は格別のお引き立てを賜り、厚く御礼申し上げます。','今後ともどうぞよろしくお願い申し上げます。']],
  ['お願い',['お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。','お手数をおかけいたしますが、ご返信をいただけますと幸いです。','ご都合のよい日時を、いくつか教えていただけますでしょうか。','差し支えなければ、ご検討いただけますと幸いです。']],
  ['お礼',['このたびはお時間をいただき、誠にありがとうございました。','早速ご対応いただき、ありがとうございます。','お心遣いをいただき、心より御礼申し上げます。']],
  ['お詫び',['このたびはご迷惑をおかけし、誠に申し訳ございません。','ご返信が遅くなりまして、大変失礼いたしました。','今後はこのようなことがないよう、十分に気をつけてまいります。']],
  ['お断り',['せっかくのお話ですが、今回は見送らせていただきたく存じます。','あいにく先約がございまして、伺うことができません。また別の機会にお誘いいただけますと幸いです。']],
  ['返事・締め',['承知いたしました。','かしこまりました。確認して、改めてご連絡いたします。','ご不明な点がございましたら、お気軽にお申し付けください。','略儀ながら、まずはメールにてご挨拶申し上げます。']]];
async function kgCopy(t){ try{ await navigator.clipboard.writeText(t); return true; }catch(e){ const x=document.createElement('textarea'); x.value=t; document.body.appendChild(x); x.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(_){} x.remove(); return ok; } }
function vKeigo(){
  const tab=UI.kgTab||'fix';
  const chips=`<div class="chips">${[['fix','✍️ 自分の文を直す'],['rei','📋 敬語の文例']].map(([k,n])=>`<button class="chip" aria-pressed="${tab===k}" data-act="kgtab" data-k="${k}">${n}</button>`).join('')}</div>`;
  const body=tab==='fix'?`<div class="sec"><div class="f"><label for="kg-t">直したい文章（話して入れてもOK）</label><textarea id="kg-t" rows="6" placeholder="例：あしたの打ち合わせ、30分おくれます">${h(UI.kgText||'')}</textarea></div>
    <div class="f"><label for="kg-j">どうしてほしい？</label><select id="kg-j">${KG_JOBS.map(([k,n])=>`<option value="${k}" ${UI.kgJob===k?'selected':''}>${n}</option>`).join('')}</select></div>
    <button class="btn big" data-act="kgcopy" style="width:100%">① 頼み文をコピーする</button>
    <a class="btn plain" target="_blank" rel="noopener" href="https://gemini.google.com/app" style="display:block;text-align:center;margin-top:8px">② Gemini（ジェミニ）を開く</a>
    <p class="small muted" style="margin:8px 0 0">開いた画面の入力欄を長押しして「貼り付け」→ 送ると、直した文が出ます（無料。Googleのログインが必要なことがあります）。会社の秘密やお客様の名前は入れないでください。</p></div>`
  :KG_PHRASES.map(([g,L])=>`<div class="sec"><h3 style="margin-top:0">${g}</h3>${L.map(t=>`<div class="kgline"><span>${h(t)}</span><button class="mini edit" data-act="kgph" data-t="${h(t)}">📋 コピー</button></div>`).join('')}</div>`).join('');
  return sub('✍️ 敬語・文章',chips+body,{crumb:'ビジネス › 仕事の道具',noNext:1});
}
const kgKeep=()=>{ const t=$('#kg-t'), j=$('#kg-j'); if(t) UI.kgText=t.value; if(j) UI.kgJob=j.value; };
Object.assign(ACTS,{
  kgtab:(el,d)=>{ kgKeep(); UI.kgTab=d.k; render(); },
  kgcopy:async()=>{ kgKeep(); const t=String(UI.kgText||'').trim(); if(!t){ toast('先に、直したい文章を入れてください'); return; }
    const job=KG_JOBS.find(x=>x[0]===UI.kgJob)||KG_JOBS[0]; toast(await kgCopy(job[2]+'\n\n---\n'+t)?'📋 コピーしました。②を押して貼り付けてください':'コピーできませんでした'); },
  kgph:async(el,d)=>{ toast(await kgCopy(d.t)?'📋 コピーしました。貼り付けて使えます':'コピーできませんでした'); }
});
