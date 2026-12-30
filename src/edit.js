/* ===== 登録したものを直す（12/1 本人「直す機能は絶対必要。どこも同じ仕組みに」） =====
   一覧の1件ずつ：「✏️ 直す」→ 下から直す画面が出る（今の内容が入っている）→「登録する」か「やめる」。
   ページ全体の記録（プロフィール・人物帳など）：「✏️ 直す」→ 入力欄が開く →「登録する」か「やめる」。 */
const edBtn=(act,attrs)=>`<button class="mini edit" data-act="${act}" ${attrs}>✏️ 直す</button>`;
function recEdit(o){
  const v=o.val||{};
  const fld=f=>{ const id='re-'+f.k, val=v[f.k]??'';
    const lab=`<label for="${id}">${f.label}</label>`;
    if(f.type==='area') return `<div class="f">${lab}<textarea id="${id}" name="${f.k}">${h(val)}</textarea></div>`;
    if(f.type==='select') return `<div class="f">${lab}<select id="${id}" name="${f.k}">${f.opts.map(([a,b])=>`<option value="${h(a)}" ${String(val)===String(a)?'selected':''}>${h(b)}</option>`).join('')}</select></div>`;
    if(f.type==='radio') return `<div class="f"><span class="lb">${f.label}</span><div class="choose">${f.opts.map(([a,b])=>`<label><input type="radio" name="${f.k}" value="${h(a)}" ${String(val)===String(a)?'checked':''}>${h(b)}</label>`).join('')}</div></div>`;
    if(f.type==='checks') return `<div class="f"><span class="lb">${f.label}</span><div class="choose">${f.opts.map(([a,b])=>`<label><input type="checkbox" name="${f.k}" value="${h(a)}" ${(val||[]).map(String).includes(String(a))?'checked':''}>${h(b)}</label>`).join('')}</div></div>`;
    if(f.type==='check') return `<div class="f"><label class="ck"><input type="checkbox" name="${f.k}" ${val?'checked':''}> ${f.label}</label></div>`;
    if(f.type==='ymd') return `<div class="f"><span class="lb">${f.label}（年・月・日を選ぶ）</span>${ymdSel(f.k,val,{y0:f.y0||1900,y1:+today().slice(0,4),mid:val?0:f.mid,req:f.req})}</div>`;
    if(f.pl) return plFieldHtml(f,val);
    if(f.list) return `<div class="f">${lab}<input id="${id}" name="${f.k}" list="${id}-l" value="${h(val)}" ${f.req?'required':''} autocomplete="off"><datalist id="${id}-l">${f.list().map(n=>`<option value="${h(n)}">`).join('')}</datalist></div>`;
    const t=f.type==='num'?'text" inputmode="decimal':f.type||'text';
    return `<div class="f">${lab}<input id="${id}" name="${f.k}" type="${t}" value="${h(val)}" ${f.req?'required':''}></div>`; };
  const fw=f=>f.only?`<div data-only="${f.only}">${fld(f)}</div>`:fld(f)+(typeof kkHtml==='function'?kkHtml(f,v):'');
  const bg=sheet(o.isNew?'＋ '+h(o.title):'✏️ '+h(o.title)+'を直す',`<form class="recform">${o.fields.map(fw).join('')}
    <div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div>
    ${o.del?`<div class="btns" style="margin-top:14px"><button class="btn danger" type="button" id="re-del">🗑️ 削除する</button></div>`:''}</form>`);
  const form=bg.querySelector('form');
  const sync=()=>form.querySelectorAll('[data-only]').forEach(d=>{ const [k,val]=d.dataset.only.split(':'); const c=form.querySelector(`[name="${k}"]:checked`)||form.querySelector(`[name="${k}"]`); d.hidden=!(c&&c.value===val); });
  form.addEventListener('change',sync); sync();
  form.addEventListener('submit',e=>{ e.preventDefault(); if(ymdHalf(form)) return; const fd=new FormData(form); const out={};
    for(const f of o.fields) out[f.k]=f.type==='checks'?fd.getAll(f.k):f.type==='check'?!!fd.get(f.k):String(fd.get(f.k)??'').trim();
    for(const f of o.fields) if(f.req&&!out[f.k]){ toast(f.label+'を入れてください'); return; }
    const n0=S.places.length; plApply(o.fields,out,fd);
    const nk=(S.kakei||[]).length; kkApply(o.fields,out,fd);
    if(o.save(out)===false){ S.places.length=n0; if(S.kakei) S.kakei.length=nk; return; } save(); bg.remove(); toast(o.doneMsg||'直しました'); render(); });
  const db=bg.querySelector('#re-del'); if(db) db.addEventListener('click',()=>{ bg.remove(); askDel(o.delMsg||'削除しますか？',()=>{ o.del(); save(); render(); }); });
}
const numOr=x=>x===''?'':x;
Object.assign(ACTS,{
  annedit:el=>{ const a=(S.annivs||[]).find(x=>x.id===el.dataset.id); if(!a) return;
    sheet('✏️ 記念日を直す',`<form data-form="annived" data-id="${a.id}"><div class="f"><label>名前</label><input name="name" value="${h(a.name)}" required></div><div class="f"><span class="lb">日付（年は分からなければ空で）</span>${annYmd(a.date)}</div><div class="f"><label>ひとこと</label><input name="memo" value="${h(a.memo||'')}"></div><div class="btns"><button class="btn" type="submit">登録する</button><button class="btn plain" type="button" data-act="closesheet">やめる</button></div></form>`); },
  kidedit:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.id); if(!k) return;
    recEdit({title:!['elem','teen'].includes(kidStage(k))?'子どもの名前と生まれた日':'名前・生まれた日・携帯',val:k,fields:[{k:'name',label:'名前',req:1},{k:'bday',label:'生まれた日',type:'ymd',y0:+today().slice(0,4)-30,req:1}].concat([{k:'boy',label:'男の子（初節句を5月5日に）',type:'check'}]).concat(['elem','teen'].includes(kidStage(k))?[{k:'tel',label:'本人の携帯の番号（持っていれば）'},{k:'line',label:'LINEのリンク（なくてもよい）'}]:[]),save:v=>{ const old=k.name; Object.assign(k,v); famSync('kids',v,old); }}); },
  growedit:el=>{ const k=(S.kids||[]).find(x=>x.id===el.dataset.k); const g=k&&(k.grow||[]).find(x=>x.date===el.dataset.d); if(!g) return;
    recEdit({title:'成長の記録',val:g,fields:[{k:'date',label:'測った日',type:'date',req:1},{k:'h',label:'身長（cm）',type:'num'},{k:'w',label:'体重（kg）',type:'num'}].concat(kidMonths(k.bday,today())<36||g.hd?[{k:'hd',label:'頭囲（cm）',type:'num'}]:[]),
      save:v=>{ k.grow=k.grow.filter(x=>x===g||x.date!==v.date); g.date=v.date; for(const x of ['h','w','hd']){ if(v[x]) g[x]=v[x]; else delete g[x]; } }}); },
  hckedit:el=>{ const c=hck(); const r=c.recs.find(x=>x.id===el.dataset.id); if(!r) return; const val={date:r.date}; c.items.forEach(i=>val['v_'+i.id]=r.v[i.id]??'');
    recEdit({title:'健康診断の結果',val,fields:[{k:'date',label:'受けた日',type:'date',req:1}].concat(c.items.map(i=>({k:'v_'+i.id,label:`${i.name}（${i.unit}）`,type:'num'}))),
      save:v=>{ r.date=v.date; r.v={}; c.items.forEach(i=>{ const x=v['v_'+i.id]; if(x!==''&&!isNaN(+x)) r.v[i.id]=x; }); }}); },
  kkedit:el=>{ const x=(S.kakei||[]).find(y=>y.id===el.dataset.id); if(!x) return;
    const cats=[...new Set(KK_OUT.concat(KK_IN).map(c=>c[1]).concat([x.cat]))];
    recEdit({title:'家計簿',val:x,fields:[{k:'io',label:'出たか入ったか',type:'radio',opts:[['out','出たお金'],['in','入ったお金']]},{k:'date',label:'日にち',type:'date',req:1},{k:'cat',label:'分類',type:'select',opts:cats.map(c=>[c,c])},{k:'amount',label:'金額（円）',type:'num',req:1},{k:'memo',label:'ひとこと'}],
      save:v=>{ const a=+String(v.amount).replace(/[^\d]/g,''); if(!a){ toast('金額を入れてください'); return false; } Object.assign(x,v,{amount:a}); }}); },
  kredit:el=>{ const x=(S.kairan||[]).find(y=>y.id===el.dataset.id); if(!x) return;
    recEdit({title:'回覧板・会費の記録',val:x,fields:[{k:'kind',label:'種類',type:'radio',opts:[['回覧板','📋 回覧板'],['会費','💴 会費'],['メモ','📝 そのほか']]},{k:'date',label:'日にち',type:'date'},{k:'amount',label:'金額（会費のとき）',type:'num'},{k:'text',label:'内容',req:1}],
      save:v=>{ Object.assign(x,v,{amount:String(v.amount).replace(/[^\d]/g,'')}); }}); },
  liveedit:el=>{ const o=(S.oshi||[]).find(y=>y.id===el.dataset.id); const l=o&&(o.lives||[]).find(y=>y.id===el.dataset.l); if(!l) return;
    recEdit({title:'ライブ・舞台',val:l,fields:[{k:'title',label:'名前',req:1},{k:'date',label:'日にち',type:'date',req:1},{k:'time',label:'時刻',type:'time'},{k:'place',label:'場所'},{k:'ticket',label:'チケット'}],save:v=>{ Object.assign(l,v); }}); },
  oshidayedit:el=>{ const o=(S.oshi||[]).find(y=>y.id===el.dataset.id); const d=o&&(o.days||[])[+el.dataset.i]; if(!d) return;
    recEdit({title:'記念日',val:d,fields:[{k:'name',label:'名前',req:1},{k:'date',label:'日付',type:'date',req:1}],save:v=>{ Object.assign(d,v); }}); },
  testedit:el=>{ const x=(S.tests||[]).find(y=>y.id===el.dataset.id); if(!x) return;
    recEdit({title:'テストの点',val:x,fields:[{k:'date',label:'日にち',type:'date',req:1},{k:'name',label:'テストの名前'},{k:'subj',label:'科目',req:1},{k:'score',label:'点数',type:'num',req:1},{k:'max',label:'満点',type:'num'},{k:'rank',label:'順位',type:'num'},{k:'of',label:'何人中',type:'num'}],
      save:v=>{ Object.assign(x,v); }, del:()=>{ S.tests=S.tests.filter(y=>y!==x); }, delMsg:'このテストの点を削除しますか？'}); },
  todoedit:el=>{ const x=(S.todos||[]).find(y=>y.id===el.dataset.id); if(!x) return;
    recEdit({title:'やること',val:{...x,subsT:(x.subs||[]).map(s=>s.t).join('\n')},fields:[{k:'t',label:'やること',req:1},{k:'due',label:'いつまで',type:'date'},{k:'rep',label:'くり返し',type:'select',opts:[['','なし'],['d','毎日'],['w','毎週'],['m','毎月']]},{k:'subsT',label:'小分け（1行に1つ。例：資料を集める／下書き／見直し）',type:'area'}],
      save:v=>{ const old=x.subs||[]; x.subs=String(v.subsT||'').split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,done:!!(old.find(o=>o.t===t)||{}).done})); delete v.subsT; Object.assign(x,v); }, del:()=>{ S.todos=S.todos.filter(y=>y!==x); }, delMsg:'このやることを削除しますか？'}); },
  gameedit:el=>{ const g=(S.set.games||[])[+el.dataset.i]; if(!g) return;
    recEdit({title:'よく使うゲーム',val:g,fields:[{k:'name',label:'名前',req:1},{k:'url',label:'アドレス（https://〜）',req:1}],save:v=>{ if(!/^https?:\/\//.test(v.url)){ toast('https:// で始まるアドレスを入れてください'); return false; } Object.assign(g,v); }}); },
  logdel:el=>{ const arr=el.dataset.kind==='person'?S.people:S.places; const o=arr.find(x=>x.id===el.dataset.id); const x=o&&(o.log||[])[+el.dataset.i]; if(!x) return; if(!sure(el,'この記録を<br>削除しますか？')) return; o.log=o.log.filter(y=>y!==x); save(); toast('🗑️ 削除しました'); render(); },
  logedit:el=>{ const arr=el.dataset.kind==='person'?S.people:S.places; const o=arr.find(x=>x.id===el.dataset.id); const x=o&&(o.log||[])[+el.dataset.i]; if(!x) return;
    recEdit({title:'記録',val:{date:x.d.slice(0,10),text:x.text,met:x.met},fields:[{k:'date',label:'日にち',type:'date',req:1},{k:'text',label:'内容',type:'area',req:1},{k:'met',label:el.dataset.kind==='person'?'会った記録にする':'行った記録にする',type:'check'}],
      save:v=>{ x.d=v.date+x.d.slice(10); x.text=v.text; x.met=v.met; }, del:()=>{ o.log=o.log.filter(y=>y!==x); }, delMsg:'この記録を削除しますか？'}); },
  gomied:el=>{ const g=(S.gomi||[]).find(y=>y.id===el.dataset.id); if(!g) return;
    recEdit({title:'ゴミの日',val:{...g,days:g.days,nth:g.nth},fields:[{k:'em',label:'印（絵）'},{k:'name',label:'ゴミの種類',req:1},{k:'mode',label:'くり返し',type:'radio',opts:[['week','毎週'],['nth','毎月（第○週）']]},{k:'nth',label:'毎月のとき：第何週？',type:'checks',opts:[1,2,3,4,5].map(i=>[i,'第'+i])},{k:'days',label:'曜日（いくつでも）',type:'checks',opts:[0,1,2,3,4,5,6].map(i=>[i,WD[i]])}],
      save:v=>{ const days=v.days.map(Number), nth=v.nth.map(Number); if(!days.length){ toast('曜日を選んでください'); return false; } if(v.mode==='nth'&&!nth.length){ toast('何週目かを選んでください'); return false; }
        Object.assign(g,{em:v.em,name:v.name,mode:v.mode,days,nth:v.mode==='nth'?nth:[]}); }}); }
});
