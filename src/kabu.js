/* ===== 📈 株ノート（12/26 本人「株ノートの案を。各銘柄の公式ページへ飛ぶ形とか、できる範囲で」）=====
   ・株価の自動表示はしない（取引所データの契約が要る・無料の元は規約上むずかしい）。現在値は自分で入れる
   ・持っている銘柄（名前・証券コード・株数・買値）を登録 → 損益を計算。おすすめ銘柄などは出さない（金融商品取引法）
   ・銘柄ごとに「Yahoo!ファイナンス」「会社のIR（投資家向け）ページを探す」を開くボタン。保存は S.kabu（このスマホの中だけ） */
const kbYen=n=>(n<0?'−':'')+Math.round(Math.abs(n)).toLocaleString('ja-JP')+'円';
const kabuNum=v=>{ const n=parseFloat(String(v||'').normalize('NFKC').replace(/[,円株\s]/g,'')); return isFinite(n)?n:NaN; };
function kabuYahoo(c){ c=String(c||'').normalize('NFKC').trim().toUpperCase(); return /^[0-9][0-9A-Z]{3}$/.test(c)?'https://finance.yahoo.co.jp/quote/'+c+'.T':'https://finance.yahoo.co.jp/search/?query='+encodeURIComponent(c); }
function kabuIR(x){ return x.ir||('https://www.google.com/search?q='+encodeURIComponent((x.name||'')+' IR 投資家情報')); }
function vKabu(){ const L=S.kabu=S.kabu||[];
  let cost=0,val=0,known=0; L.forEach(x=>{ const c=x.qty*x.buy; cost+=c; if(isFinite(x.now)&&x.now>0){ val+=x.qty*x.now; known+=c; } });
  const pl=val-known;
  const rows=L.map((x,i)=>{ const has=isFinite(x.now)&&x.now>0, p=has?(x.now-x.buy)*x.qty:0, pc=has&&x.buy?((x.now/x.buy-1)*100):0;
    return `<div class="sec kabu1"><div class="kbh"><b class="kbn">${h(x.name)}</b><span class="kbc">${h(x.code||'')}</span></div>
    <div class="kbg"><span>株数<b>${(x.qty||0).toLocaleString()}株</b></span><span>買った値段<b>${kbYen(x.buy)}</b></span><span>今の値段<b>${has?kbYen(x.now):'—'}</b></span><span>損益<b class="${has?(p>=0?'kbup':'kbdn'):''}">${has?(p>=0?'＋':'')+kbYen(p)+`（${pc>=0?'＋':''}${pc.toFixed(1)}%）`:'今の値段を入れると出ます'}</b></span></div>
    ${x.nowAt?`<p class="small muted" style="margin:2px 0 6px">今の値段は ${h(x.nowAt)} に入れたもの</p>`:''}
    <div class="btns kbb"><button class="btn" data-act="kabunow" data-i="${i}">💴 今の値段を入れる</button><a class="btn plain" target="_blank" rel="noopener" href="${h(kabuYahoo(x.code||x.name))}">📈 株価を見る（Yahoo!ファイナンス）</a><a class="btn plain" target="_blank" rel="noopener" href="${h(kabuIR(x))}">🏢 会社のIRページ</a></div>
    <div class="btns kbe"><button class="mini edit" data-act="kabuedit" data-i="${i}">✏️ 直す</button><button class="mini del" data-act="kabudel" data-i="${i}">削除</button></div></div>`; }).join('');
  return sub('📈 株ノート',`${sayBoo('持っている株を書いておくと、損か得かがすぐ分かるよ。株価は、ボタンでYahoo!ファイナンスを開いて見てね。')}
  ${L.length?`<div class="sec kbsum"><div class="kbg"><span>買った金額の合計<b>${kbYen(cost)}</b></span><span>損益の合計<b class="${pl>=0?'kbup':'kbdn'}">${known?(pl>=0?'＋':'')+kbYen(pl):'—'}</b></span></div><p class="small muted" style="margin:4px 0 0">今の値段を入れた銘柄だけで計算しています。</p></div>`:''}
  ${rows||'<p class="small muted">まだ登録がありません。下から、持っている株を足してください。</p>'}
  <form data-form="kabu" class="sec"><h3 style="margin-top:0">＋ 株を足す</h3>
  <div class="f"><label for="kb-n">銘柄の名前</label><input id="kb-n" name="name" required placeholder="例：トヨタ自動車"></div>
  <div class="f"><label for="kb-c">証券コード（4けた）<span class="small muted">（分からなければ空でもよい）</span></label><input id="kb-c" name="code" inputmode="numeric" maxlength="4" placeholder="例：7203"></div>
  <div class="f2"><div class="f"><label for="kb-q">株数</label><input id="kb-q" name="qty" inputmode="numeric" required placeholder="例：100"></div><div class="f"><label for="kb-b">買った値段（1株）</label><input id="kb-b" name="buy" inputmode="decimal" required placeholder="例：2500"></div></div>
  <div class="btns"><button class="btn" type="submit">登録する</button></div></form>
  <p class="small muted">株価は自動では出ません（取引所の情報は有料の契約が要るため）。おすすめの銘柄や売り買いの助言はしません。売り買いは、ご自分の判断でお願いします。</p>`,{crumb:'生活管理 › 家計管理'});
}
FORMS.kabu=(f,fd)=>{ const name=String(fd.get('name')||'').trim(), code=String(fd.get('code')||'').normalize('NFKC').trim().toUpperCase(), qty=kabuNum(fd.get('qty')), buy=kabuNum(fd.get('buy'));
  if(!name||!(qty>0)||!(buy>0)){ toast('名前・株数・買った値段を入れてください'); return; }
  S.kabu=S.kabu||[]; S.kabu.push({name,code,qty,buy}); save(); toast('✅ 登録しました'); render(); };
FORMS.kabued=(f,fd)=>{ const x=(S.kabu||[])[+f.dataset.i]; if(!x) return; const qty=kabuNum(fd.get('qty')), buy=kabuNum(fd.get('buy'));
  x.name=String(fd.get('name')||'').trim()||x.name; x.code=String(fd.get('code')||'').normalize('NFKC').trim().toUpperCase(); if(qty>0) x.qty=qty; if(buy>0) x.buy=buy; x.ir=String(fd.get('ir')||'').trim()||undefined;
  save(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 直しました'); render(); };
FORMS.kabunow=(f,fd)=>{ const x=(S.kabu||[])[+f.dataset.i]; if(!x) return; const n=kabuNum(fd.get('now')); if(!(n>0)){ toast('今の値段（1株）を入れてください'); return; }
  x.now=n; x.nowAt=jpDate(today()); save(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 登録しました'); render(); };
Object.assign(ACTS,{
  kabunow:el=>{ const i=+el.dataset.i, x=(S.kabu||[])[i]; if(!x) return; sheet('💴 '+h(x.name)+' の今の値段',`<form data-form="kabunow" data-i="${i}"><p class="small" style="margin:0 0 6px">「📈 株価を見る」で今の株価を見て、1株の値段を入れてください。</p><div class="f"><label>今の値段（1株）</label><input name="now" inputmode="decimal" required value="${isFinite(x.now)?x.now:''}" placeholder="例：2650"></div><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  kabuedit:el=>{ const i=+el.dataset.i, x=(S.kabu||[])[i]; if(!x) return; sheet('✏️ '+h(x.name)+' を直す',`<form data-form="kabued" data-i="${i}"><div class="f"><label>銘柄の名前</label><input name="name" value="${h(x.name)}" required></div><div class="f"><label>証券コード</label><input name="code" value="${h(x.code||'')}" maxlength="4"></div><div class="f2"><div class="f"><label>株数</label><input name="qty" inputmode="numeric" value="${x.qty}"></div><div class="f"><label>買った値段（1株）</label><input name="buy" inputmode="decimal" value="${x.buy}"></div></div><div class="f"><label>会社のIRページのアドレス（分かれば）</label><input name="ir" inputmode="url" value="${h(x.ir||'')}" placeholder="https://〜"></div><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  kabudel:el=>{ const i=+el.dataset.i, x=(S.kabu||[])[i]; if(!x) return; askDel('「'+h(x.name)+'」を<br>株ノートから削除しますか？',()=>{ S.kabu.splice(i,1); save(); toast('🗑 削除しました'); render(); }); }
});
