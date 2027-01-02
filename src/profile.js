
/* ===== マイプロフィール（★1）と記念日（★2）=====
   名前・ふりがな・生年月日・血液型・住所・電話は緊急時カード（S.set.me）と同じものを使う。
   S.set.me に足すもの：zip, tels[], mails[], honseki
   S.annivs=[{id,date:'YYYY-MM-DD',name,memo}] → カレンダーと1日のカードに毎年出る */
const PF_NONE='<span class="small muted">未登録</span>';
const pfList=a=>(a||[]).length?a.map(h).join('<br>'):PF_NONE;
/* 「いくつでも」の欄は、その場で足せる（本人 1/2「2つしか入らないよ」） */
const pfMore=n=>`<button type="button" class="mini pfmore" data-act="pfmore" data-n="${n}">＋ もう1つ足す</button>`;
const pfMulti=(name,list,label,ex)=>{ const a=(list||[]).concat(['','']).slice(0,Math.max(2,(list||[]).length+1)); return `<div class="f"><span class="lb">${label}（いくつでも）</span>${a.map((t,i)=>`<input name="${name}" value="${h(t)}" placeholder="${i?(i+1)+'つ目':ex}" aria-label="${label}${i+1}" style="margin-bottom:4px">`).join('')}${pfMore(name)}</div>`; };
/* 記念日の日付：年は昔まで選べて、分からなければ空（0000として持つ） */
function annYmd(date){ const [y,m,d]=(date||'').split('-'), now=+today().slice(0,4);
  const num=(n,v,l)=>`<option value="">${l}</option>`+[...Array(n)].map((_,i)=>`<option value="${pad(i+1)}" ${+v===i+1?'selected':''}>${i+1}${l}</option>`).join('');
  let ys=`<option value="">年（分からない）</option>`; for(let v=now;v>=1900;v--) ys+=`<option value="${v}" ${+y===v?'selected':''}>${v}年（${wareki(v+'-07-01').replace(/年.*/,'年')}）</option>`;
  return `<div class="annymd"><select name="ay" aria-label="年">${ys}</select><select name="am" aria-label="月" required>${num(12,m,'月')}</select><select name="ad" aria-label="日" required>${num(31,d,'日')}</select></div>`; }
function annDate(fd){ const y=fd.get('ay')||'0000', m=fd.get('am'), d=fd.get('ad'); if(!m||!d) return '';
  const t=new Date(y==='0000'?2000:+y,+m-1,+d); return t.getMonth()===+m-1?`${y}-${m}-${d}`:''; }
const BLOODS=['','A','B','O','AB','わからない'];
function meTels(){ const m=S.set.me; const t=(m.tels&&m.tels.length)?m.tels:(m.tel?[m.tel]:[]); return t.filter(Boolean); }
function bdayText(b){
  if(!/^\d{4}-\d\d-\d\d$/.test(b||'')) return h(b||'');
  const w=wareki(b); const a=age(b,today());
  return `${jpDate(b,false)}${w?`（${w}）`:''}${a!=null&&a>=0?`　${a}歳`:''}`;
}
function annivOn(s){ return (S.annivs||[]).filter(a=>a.date&&a.date.slice(5)===s.slice(5)&&a.date<=s); }
function annivYears(a,s){ const y=+s.slice(0,4)-+a.date.slice(0,4); return y>0?y:null; }
function vProfile(){
  const m=S.set.me; const tels=meTels(); const mails=(m.mails||[]).filter(Boolean);
  const isD=/^\d{4}-\d\d-\d\d$/.test(m.bday||'');
  const sz=isD?seiza(m.bday.slice(5)):'';
  const has=m.name||tels.length||m.addr||m.bday||m.work||(m.schools||[]).length||(m.groups||[]).length||m.from||meSkills().length||(m.hobbies||[]).length;
  const pad=a=>a.concat(['','']).slice(0,Math.max(2,a.length+1)); const ts=pad(tels), ms=pad(mails);
  const an=(S.annivs||[]).slice().sort((a,b)=>a.date.slice(5).localeCompare(b.date.slice(5)));
  return sub('マイプロフィール',`
  ${typeof owProfile==='function'?owProfile():''}
  ${has?`<div class="sec prof"><h3>${h(m.name||'（名前なし）')}${m.kana?`<span class="small muted">　${h(m.kana)}</span>`:''}</h3><dl class="kv">
    <dt>生年月日</dt><dd>${m.bday?bdayText(m.bday):PF_NONE}</dd>
    <dt>星座</dt><dd>${sz||PF_NONE}</dd>
    <dt>血液型</dt><dd>${m.blood?h(m.blood)+(/^(A|B|O|AB)$/.test(m.blood)?'型':''):PF_NONE}</dd>
    <dt>出身地</dt><dd>${m.from?h(m.from):PF_NONE}</dd>
    <dt>出身校</dt><dd>${pfList(m.schools)}</dd>
    <dt>勤務先</dt><dd>${m.work?h(m.work):PF_NONE}</dd>
    <dt>所属団体</dt><dd>${pfList(m.groups)}</dd>
    <dt>資格・免許</dt><dd>${pfList(meSkills().map(x=>x.name))}</dd>
    <dt>趣味・特技</dt><dd>${pfList(m.hobbies)}</dd>
    ${m.sex&&m.sex!=='未選択'?`<dt>性別</dt><dd>${h(m.sex)}</dd>`:''}
    ${m.addr||m.zip?`<dt>住所</dt><dd>${m.zip?`〒${h(m.zip)}<br>`:''}${h(m.addr||'')}${m.addr?`<span class="minis">${mapBtns(m.addr)}</span>`:''}</dd>`:''}
    ${tels.map((t,i)=>`<dt>電話${tels.length>1?i+1:''}</dt><dd><a href="${telHref(t)}">${h(t)}</a></dd>`).join('')}
    ${mails.map((t,i)=>`<dt>メール${mails.length>1?i+1:''}</dt><dd><a href="mailto:${h(t)}">${h(t)}</a></dd>`).join('')}
    ${m.honseki?`<dt>本籍地</dt><dd>${h(m.honseki)}</dd>`:''}
  </dl></div>`:sayBoo('あなたのことを書いておくページだよ。名前や生年月日は緊急時カードと同じものを使うよ。')}
  ${has&&!UI.pfEdit?`<div class="btns" style="margin-top:0"><button class="btn" data-act="pfedit" data-c="1">✏️ 直す</button></div>`:`  <form class="sec cardedit" data-form="profile"><h3>${has?'✏️ 直す':'書いておくこと'}</h3>
    <div class="f"><label for="pf-name">名前</label><input id="pf-name" name="name" value="${h(m.name||'')}"></div>
    <div class="f"><label for="pf-kana">ふりがな</label><input id="pf-kana" name="kana" value="${h(m.kana||'')}"></div>
    <div class="f"><span class="lb">生年月日（年・月・日を選ぶ）</span>${isD||!m.bday?ymdSel('bday',m.bday||'',{y0:1900,mid:1960}):`<input id="pf-bday" name="bday" value="${h(m.bday)}">`}<span class="small muted">星座と和暦は自動で出ます</span></div>
    <div class="f"><label for="pf-sex">性別（女性の健康の記録を出すかどうかに使います）</label><select id="pf-sex" name="sex">${['','女性','男性'].map(x=>`<option value="${x}" ${x===(m.sex||'')?'selected':''}>${x||'― 選ばない ―'}</option>`).join('')}</select></div>
    <div class="f"><label for="pf-blood">血液型</label><select id="pf-blood" name="blood">${BLOODS.concat(BLOODS.includes(m.blood||'')?[]:[m.blood]).map(b=>`<option value="${h(b)}" ${b===(m.blood||'')?'selected':''}>${b?h(b)+(/^(A|B|O|AB)$/.test(b)?'型':''):'（選ぶ）'}</option>`).join('')}</select></div>
    <div class="f"><label for="pf-from">出身地</label><input id="pf-from" name="from" value="${h(m.from||'')}" placeholder="例：岡山県"></div>
    ${pfMulti('schools',m.schools,'出身校','例：〇〇高校')}
    <div class="f"><label for="pf-work">勤務先</label><input id="pf-work" name="work" value="${h(m.work||'')}"></div>
    ${pfMulti('groups',m.groups,'所属団体','例：町内会、同窓会')}
    <div class="btns"><button type="button" class="btn plain" data-go="chou/shikaku">🎓 免許・資格を足す・直す</button></div>
    ${pfMulti('hobbies',m.hobbies,'趣味・特技','例：釣り')}
    <div class="f"><label for="pf-zip">郵便番号</label><input id="pf-zip" name="zip" inputmode="numeric" placeholder="例：420-0000" value="${h(m.zip||'')}" style="max-width:10em"></div>
    <div class="f"><label for="pf-addr">住所</label><input id="pf-addr" name="addr" value="${h(m.addr||'')}"></div>
    <div class="f"><span class="lb">電話（いくつでも）</span>${ts.map((t,i)=>`<input name="tels" type="tel" value="${h(t)}" placeholder="${i?(i+1)+'つ目の番号':'例：090-0000-0000'}" aria-label="電話${i+1}" style="margin-bottom:4px">`).join('')}${pfMore('tels')}</div>
    <div class="f"><span class="lb">メール（いくつでも）</span>${ms.map((t,i)=>`<input name="mails" type="email" value="${h(t)}" placeholder="${i?(i+1)+'つ目のアドレス':'例：name@example.com'}" aria-label="メール${i+1}" style="margin-bottom:4px">`).join('')}${pfMore('mails')}</div>
    <div class="f"><label for="pf-hon">本籍地</label><input id="pf-hon" name="honseki" value="${h(m.honseki||'')}"></div>
    <p class="small muted">暗証番号・カード番号・マイナンバーは書かないでください。</p>
    <div class="btns"><button class="btn" type="submit">${has?'マイプロフィールを保存する':'登録する'}</button>${has?'<button class="btn plain" type="button" data-act="pfedit" data-c="">やめる</button>':''}<button class="btn plain" type="button" data-go="me">緊急時カードを見る</button></div>
  </form>`}
  <div class="btns"><button class="btn plain w" data-go="resume">📄 私の履歴書・略歴</button></div>
  <div class="sec"><h3>記念日</h3>
    ${an.length?`<div class="list">${an.map(a=>{const nx=nextAnniv(a);return `<div class="row anrow"><span class="em">💐</span><span class="t"><b>${h(a.name)}</b><span>${+a.date.slice(5,7)}月${+a.date.slice(8)}日${a.date.slice(0,4)!=='0000'?`（${jpDate(a.date,false)}から）`:''}${nx.days===0?'　<b class="today">今日です</b>':`　あと${nx.days}日`}</span>${a.memo?`<span>${h(a.memo)}</span>`:''}<label class="ck small"><input type="checkbox" data-anncard="${a.id}" ${a.nocard?'':'checked'}> カードに出す</label></span><button class="mini edit" data-act="annedit" data-id="${a.id}">✏️ 直す</button><button class="mini del" data-act="anndel" data-id="${a.id}">削除</button></div>`;}).join('')}</div>`:'<p class="muted small" style="margin:0 0 6px">まだありません。結婚記念日や、家族の大事な日などを入れておけます。</p>'}
    <form data-form="anniv" class="anform"><div class="f2"><input name="name" required placeholder="例：結婚記念日" aria-label="記念日の名前"></div>${annYmd('')}
      <input name="memo" placeholder="ひとこと（なくてもよい）" aria-label="メモ"><button class="btn" type="submit">登録する</button></form>
    <p class="small muted" style="margin:6px 0 0">記念日は毎年くり返し出ます。いくつでも登録できます。</p>
    ${m.bday?`<label class="ck" style="display:block;margin:10px 0"><input type="checkbox" data-anncard="me" ${m.bdayOff?'':'checked'}> 自分の誕生日を1日のカードに出す</label>`:''}</div>
`,{crumb:'私と家族 › 自分のこと'});
}
function nextAnniv(a){ const t=today(); let y=+t.slice(0,4); let s=`${y}-${a.date.slice(5)}`; if(s<t){ y++; s=`${y}-${a.date.slice(5)}`; }
  return {s,days:Math.round((parseD(s)-parseD(t))/864e5)}; }
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.anncard; if(!id) return;
  if(id==='me') S.set.me.bdayOff=!e.target.checked; else { const a=(S.annivs||[]).find(x=>x.id===id); if(a) a.nocard=!e.target.checked; } save(); toast('✅ 登録しました'); });
Object.assign(ACTS,{
  anndel:el=>{ if(!sure(el)) return; S.annivs=(S.annivs||[]).filter(a=>a.id!==el.dataset.id); save(); render(); }
});
FORMS.profile=(f,fd)=>{
  const m=S.set.me;
  for(const k of ['name','kana','bday','sex','blood','zip','addr','honseki','work','from']) m[k]=String(fd.get(k)||'').trim();
  for(const k of ['schools','groups','hobbies']) m[k]=fd.getAll(k).map(x=>String(x).trim()).filter(Boolean);
  m.tels=fd.getAll('tels').map(x=>String(x).trim()).filter(Boolean); m.tel=m.tels[0]||'';
  m.mails=fd.getAll('mails').map(x=>String(x).trim()).filter(Boolean);
  UI.pfEdit=false; save(); toast('保存しました'); render(); window.scrollTo(0,0);
};
ACTS.pfmore=(el,d)=>{ const ins=el.parentNode.querySelectorAll(`input[name="${d.n}"]`), last=ins[ins.length-1]; if(!last) return;
  const c=last.cloneNode(); c.value=''; c.removeAttribute('data-mic'); c.removeAttribute('value'); c.style.marginBottom='4px';
  c.placeholder=(ins.length+1)+'つ目'; c.setAttribute('aria-label',(last.getAttribute('aria-label')||'').replace(/\d+$/,'')+(ins.length+1));
  el.parentNode.insertBefore(c,el); c.focus(); };
ACTS.pfedit=(el,d)=>{ UI.pfEdit=!!d.c; render(); };
ACTS.meedit=(el,d)=>{ UI.meEdit=!!d.c; render(); };
FORMS.anniv=(f,fd)=>{
  const date=annDate(fd), name=String(fd.get('name')||'').trim(); if(!date||!name){ toast('名前と、ある日付（月・日）を選んでください'); return; }
  S.annivs=S.annivs||[]; S.annivs.push({id:'a'+Date.now().toString(36),date,name,memo:String(fd.get('memo')||'').trim()});
  save(); toast('記念日を足しました'); render();
};
FORMS.annived=(f,fd)=>{ const a=(S.annivs||[]).find(x=>x.id===f.dataset.id); if(!a) return; const date=annDate(fd), name=String(fd.get('name')||'').trim(); if(!date||!name){ toast('名前と、ある日付（月・日）を選んでください'); return; }
  Object.assign(a,{date,name,memo:String(fd.get('memo')||'').trim()}); save(); document.querySelector('.sheet-bg')?.remove(); toast('✅ 直しました'); render(); };
