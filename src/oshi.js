
/* ===== 推しの帳（★121 誕生日・記念日のお祝い、ライブ・舞台の日程とチケット）=====
   S.oshi=[{id,name,kind,bday,days:[{date,name}],memo,lives:[{id,date,time,title,place,ticket}]}]
   誕生日・記念日・ライブはカレンダー（趣味の色）と今日の予定に出る */
const OSHI_KIND=['歌手・アイドル','俳優','声優','アニメ・漫画','VTuber','お笑い','スポーツ選手','チーム','その他'];
function oshiItemsOn(s){ const out=[]; for(const o of S.oshi||[]){
  if(o.bday&&o.bday.slice(5)===s.slice(5)) out.push({k:'an',a:{name:`${o.name}の誕生日🎉`,em:'💖',go:'oshi/'+o.id},allday:true,time:'',color:'#13979A',yrs:null});
  for(const d of o.days||[]) if(d.date&&d.date.slice(5)===s.slice(5)&&d.date<=s){ const y=+s.slice(0,4)-+d.date.slice(0,4); out.push({k:'an',a:{name:`${o.name}：${d.name}${y>0?`（${y}周年）`:''}`,em:'💖',go:'oshi/'+o.id},allday:true,time:'',color:'#13979A',yrs:null}); }
  for(const m of o.mine||[]) if(m.date===s) out.push({k:'an',a:{name:`${o.name}（自分）：${m.title}`,em:'🙋',go:'oshi/'+o.id},allday:true,time:'',color:'#13979A',yrs:null});
  for(const l of o.lives||[]) if(l.date===s) out.push({k:'an',a:{name:`${o.name}：${l.title}${l.time?' '+l.time:''}${l.place?'（'+l.place+'）':''}`,em:'🎤',go:'oshi/'+o.id},allday:true,time:'',color:'#13979A',yrs:null});
 } return out; }
function vOshi(id){
  const L=S.oshi||[]; const o=id&&id!=='new'?L.find(x=>x.id===id):null;
  if(!o&&id!=='new') return sub('推しの帳',`${L.length?'':sayBoo('好きな人やチームを登録すると、誕生日や記念日、ライブの日をお知らせするよ。')}
    <div class="list">${L.map(x=>{const nx=(x.lives||[]).filter(l=>l.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];return `<button class="row" data-go="oshi/${x.id}"><span class="em">💖</span><span class="t"><b>${h(x.name)}</b><span>${h(x.kind||'')}${x.bday?`・誕生日 ${+x.bday.slice(5,7)}/${+x.bday.slice(8)}`:''}${nx?`・次の予定 ${+nx.date.slice(5,7)}/${+nx.date.slice(8)}`:''}</span></span><span class="go">›</span></button>`;}).join('')}</div>
    <div class="btns"><button class="btn" data-go="oshi/new">＋ 推しを登録</button></div>${oshiAllYear()}`,{crumb:'おたのしみ › 推しの帳'});
  if(id==='new'||UI.oshiEdit===id){ const x=o||{name:'',kind:'',bday:'',memo:''};
    return sub(o?'推しを直す':'推しを登録',`<form class="sec" data-form="oshi" data-id="${o?o.id:''}">
      <div class="f"><label for="os-n">名前</label><input id="os-n" name="name" required value="${h(x.name)}" placeholder="例：好きな歌手、チーム"></div>
      <div class="f"><label for="os-k">種類</label><select id="os-k" name="kind">${OSHI_KIND.map(k=>`<option ${k===x.kind?'selected':''}>${k}</option>`).join('')}</select></div>
      <div class="f"><span class="lb">誕生日（わかれば。年は分からなければ今年で）</span>${ymdSel('bday',x.bday||'',{y0:1910,y1:+today().slice(0,4)})}</div>
      <div class="f"><label for="os-m">ひとこと（好きなところ、公式サイトなど）</label><textarea id="os-m" name="memo" rows="3">${h(x.memo||'')}</textarea></div>
      <div class="btns"><button class="btn" type="submit">登録する</button>${o?`<button class="btn danger" type="button" data-act="oshidel" data-id="${o.id}">削除</button>`:''}</div></form>`,{crumb:'おたのしみ › 推しの帳'}); }
  const lives=(o.lives||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)); const t=today();
  return sub(o.name,`<div class="sec"><h3>💖 ${h(o.name)} <button class="more" data-act="oshiedit" data-id="${o.id}">✏️ 直す</button><button class="mini del tpdel" data-act="oshidel" data-id="${o.id}">削除</button></h3>
    <dl class="kv">${o.kind?`<dt>種類</dt><dd>${h(o.kind)}</dd>`:''}${o.bday?`<dt>誕生日</dt><dd>${+o.bday.slice(5,7)}月${+o.bday.slice(8)}日</dd>`:''}${o.memo?`<dt>ひとこと</dt><dd style="white-space:pre-wrap">${linkify(o.memo)}</dd>`:''}</dl></div>
  ${oshiPhotos(o)}
  ${oshiYear(o)}
  ${oshiShops(o)}
  <div class="sec"><h3>🎉 記念日</h3>${(o.days||[]).map((d,i)=>`<div class="kdrow"><span>💖</span><span class="t">${h(d.name)}　<span class="small muted">${jpDate(d.date,false)}</span></span><button class="mini edit" data-act="oshidayedit" data-id="${o.id}" data-i="${i}">✏️ 直す</button><button class="mini del" data-act="oshidaydel" data-id="${o.id}" data-i="${i}">削除</button></div>`).join('')||'<p class="small muted" style="margin:0 0 6px">デビュー日、結成日など。毎年カレンダーに出ます。</p>'}
    <form data-form="oshiday" data-id="${o.id}" class="anform"><div class="f2"><input type="date" name="date" required aria-label="日付"><input name="name" required placeholder="例：デビュー日" aria-label="記念日の名前"></div><button class="btn" type="submit">登録する</button></form></div>
  <div class="sec"><h3>🎤 推しの予定（ライブ・舞台・出演・発売日）とチケット</h3>${lives.map(l=>`<div class="kdrow ${l.date<t?'past':''}"><span>🎤</span><span class="t"><b>${h(l.title)}</b><br><span class="small">${jpDate(l.date)}${l.time?' '+l.time:''}${l.place?'・'+h(l.place):''}</span>${l.ticket?`<br><span class="small muted">🎫 ${h(l.ticket)}</span>`:''}</span><button class="mini edit" data-act="liveedit" data-id="${o.id}" data-l="${l.id}">✏️ 直す</button><button class="mini del" data-act="livedel" data-id="${o.id}" data-l="${l.id}">削除</button></div>`).join('')||'<p class="small muted" style="margin:0 0 6px">まだありません。</p>'}
    <details class="hadd"><summary>＋ 日程を入れる</summary><form data-form="live" data-id="${o.id}">
      <div class="f"><label for="lv-t">公演の名前</label><input id="lv-t" name="title" required placeholder="例：全国ツアー 静岡公演"></div>
      <div class="two"><div class="f"><label for="lv-d">日にち</label><input id="lv-d" type="date" name="date" required></div><div class="f"><label for="lv-h">開演</label>${timeSel('time','','lv-h')}</div></div>
      <div class="f"><label for="lv-p">会場</label><input id="lv-p" name="place"></div>
      <div class="f"><label for="lv-k">チケット（席・受け取り方・発券の締め切りなど）</label><input id="lv-k" name="ticket" placeholder="例：A席 3列、コンビニ発券 12/1まで"></div>
      <div class="btns"><button class="btn" type="submit">登録する</button></div></form></details></div>`,{crumb:'おたのしみ › 推しの帳'});
}
/* 12/4 本人：写真2〜3枚・推しの年間スケジュールと自分のスケジュール・チケットの販売先 */
function oshiPhotos(o){ const P=o.photos||[];
  return `<div class="sec"><h3>📷 写真（3枚まで）</h3><div class="osph">${P.map((p,i)=>`<span class="osp"><img src="${p}" alt="${h(o.name)}の写真${i+1}"><button class="mini del" data-act="oshiphdel" data-id="${o.id}" data-i="${i}" aria-label="この写真を外す">✕</button></span>`).join('')}${P.length<3?`<label class="osp add"><input type="file" accept="image/*" hidden data-oshiph="${o.id}"><span class="phtap">📷 枠を押して写真を入れる</span></label>`:''}</div></div>`; }
/* 12/4 本人：推しが何人いても、全部の推しの予定と自分の行く日を1つの年間予定表に */
function oshiAllYear(){ const L0=S.oshi||[]; if(!L0.length) return ''; const y=today().slice(0,4), t=today();
  const L=L0.flatMap(o=>[...(o.lives||[]).map(l=>({o,d:l.date,who:'推し',t:l.title+(l.place?'（'+l.place+'）':''),em:'🎤'})),...(o.mine||[]).map(m=>({o,d:m.date,who:'自分',t:m.title,em:'🙋'}))]).filter(x=>x.d&&x.d.slice(0,4)>=y).sort((a,b)=>a.d.localeCompare(b.d));
  let cm=''; const rows=L.map(x=>{ const m=x.d.slice(0,7); const hd=m!==cm?`<h4 class="osm">${+m.slice(5)}月${m.slice(0,4)!==y?'（'+m.slice(0,4)+'年）':''}</h4>`:''; cm=m;
    return hd+`<button class="kdrow osrow ${x.d<t?'past':''}" data-go="oshi/${x.o.id}"><span>${x.em}</span><span class="t"><span class="small muted">${+x.d.slice(8)}日（${WD[parseD(x.d).getDay()]}）</span> <b>${h(x.o.name)}</b>${x.who==='自分'?'<span class="small"> 自分</span>':''}　${h(x.t)}</span></button>`; }).join('');
  return `<div class="sec"><h3>📅 ${y}年からの年間予定表（推し全部）</h3>${rows||'<p class="small muted" style="margin:0">推しを開いて、推しの予定や自分の行く日を入れると、ここに全部まとめて並びます。</p>'}<p class="small muted" style="margin:6px 0 0">🎤＝推しの予定　🙋＝自分の予定（観戦・コンサートに行く日など）</p></div>`; }
function oshiYear(o){ const y=today().slice(0,4); const t=today();
  const L=[...(o.lives||[]).map(l=>({d:l.date,who:'推し',t:l.title+(l.place?'（'+l.place+'）':''),em:'🎤'})),...(o.mine||[]).map((m,i)=>({d:m.date,who:'自分',t:m.title,em:'🙋',i}))].filter(x=>x.d&&x.d.slice(0,4)>=y).sort((a,b)=>a.d.localeCompare(b.d));
  return `<div class="sec"><h3>📅 ${y}年からのスケジュール</h3>${L.length?L.map(x=>`<div class="kdrow ${x.d<t?'past':''}"><span>${x.em}</span><span class="t"><span class="small muted">${+x.d.slice(5,7)}/${+x.d.slice(8)}（${x.who}）</span> ${h(x.t)}</span>${x.who==='自分'?`<button class="mini del" data-act="oshiminedel" data-id="${o.id}" data-i="${x.i}">削除</button>`:''}</div>`).join(''):'<p class="small muted" style="margin:0">推しの予定（下の「推しの予定」）と、自分の予定（チケット申込・遠征など）が日付順に並びます。</p>'}
   <form data-form="oshimine" data-id="${o.id}" class="anform"><div class="f2"><input type="date" name="date" required aria-label="日付"><input name="title" required placeholder="自分の予定（例：観戦に行く・チケット申込）" aria-label="自分の予定"></div><button class="btn" type="submit">登録する</button></form></div>`; }
function oshiShops(o){ const L=o.shops||[];
  return `<div class="sec"><h3>🎫 チケットの販売先</h3>${L.map((x,i)=>`<div class="kdlink"><a class="t" href="${/^https?:/.test(x.url)?h(x.url):'#'}" target="_blank" rel="noopener"><b>${h(x.name)}</b></a><span class="kdbtn"><button class="mini del" data-act="oshishopdel" data-id="${o.id}" data-i="${i}">外す</button></span></div>`).join('')||'<p class="small muted" style="margin:0">ファンクラブ・チケットサイトなどを登録すると、ここから1回で開けます。</p>'}
   <form data-form="oshishop" data-id="${o.id}" class="kdadd"><input name="name" required placeholder="名前（例：ファンクラブ、チケットぴあ）"><input name="url" type="url" placeholder="https://…（なくてもよい）"><div class="btns" style="margin:0"><button class="btn" type="submit">登録する</button></div></form></div>`; }
function linkify(t){ return h(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`); }
function oshiOf(el){ return (S.oshi||[]).find(x=>x.id===el.dataset.id); }
Object.assign(ACTS,{
  oshiphdel:el=>{ if(!sure(el)) return; const o=oshiOf(el); if(o){ o.photos.splice(+el.dataset.i,1); save(); render(); } },
  oshiminedel:el=>{ if(!sure(el)) return; const o=oshiOf(el); if(o){ o.mine.splice(+el.dataset.i,1); save(); render(); } },
  oshishopdel:el=>{ if(!sure(el)) return; const o=oshiOf(el); if(o){ o.shops.splice(+el.dataset.i,1); save(); render(); } },
  oshiedit:el=>{ UI.oshiEdit=el.dataset.id; render(); },
  oshidel:el=>{ const o0=(S.oshi||[]).find(x=>x.id===el.dataset.id); if(!sure(el,'「'+h(o0?o0.name:'')+'」を<br>推しの帳から削除しますか？')) return; toast('🗑️ 削除しました'); S.oshi=(S.oshi||[]).filter(x=>x.id!==el.dataset.id); UI.oshiEdit=''; save(); go('oshi',true); },
  oshidaydel:el=>{ if(!sure(el,'この記念日を<br>削除しますか？')) return; const o=oshiOf(el); if(o){ o.days.splice(+el.dataset.i,1); save(); render(); } },
  livedel:el=>{ if(!sure(el)) return; const o=oshiOf(el); if(o){ o.lives=o.lives.filter(l=>l.id!==el.dataset.l); save(); render(); } }
});
FORMS.oshi=(f,fd)=>{ S.oshi=S.oshi||[]; const id=f.dataset.id; const o=id?S.oshi.find(x=>x.id===id):{id:uid(),days:[],lives:[]};
  Object.assign(o,{name:String(fd.get('name')).trim(),kind:fd.get('kind'),bday:fd.get('bday')||'',memo:String(fd.get('memo')||'').trim()}); if(!id) S.oshi.push(o); UI.oshiEdit=''; save(); toast('保存しました'); go('oshi/'+o.id,true); };
FORMS.oshiday=(f,fd)=>{ const o=oshiOf(f); if(!o) return; o.days=o.days||[]; o.days.push({date:fd.get('date'),name:String(fd.get('name')).trim()}); save(); render(); };
FORMS.live=(f,fd)=>{ const o=oshiOf(f); if(!o) return; o.lives=o.lives||[]; o.lives.push({id:uid(),date:fd.get('date'),time:fd.get('time')||'',title:String(fd.get('title')).trim(),place:String(fd.get('place')||'').trim(),ticket:String(fd.get('ticket')||'').trim()}); save(); toast('入れました'); render(); };
FORMS.oshimine=(f,fd)=>{ const o=oshiOf(f); if(!o) return; o.mine=o.mine||[]; o.mine.push({date:fd.get('date'),title:String(fd.get('title')).trim()}); save(); toast('入れました'); render(); };
FORMS.oshishop=(f,fd)=>{ const o=oshiOf(f); if(!o) return; o.shops=o.shops||[]; o.shops.push({name:String(fd.get('name')).trim(),url:String(fd.get('url')||'').trim()}); save(); render(); };
document.addEventListener('change',async e=>{ const t=e.target; if(!t.dataset||!t.dataset.oshiph) return; const o=(S.oshi||[]).find(x=>x.id===t.dataset.oshiph); const f=t.files[0]; if(!o||!f) return;
  try{ o.photos=o.photos||[]; if(o.photos.length>=3) return; o.photos.push(await readPhoto(f,640)); save(); render(); toast('写真を入れました'); }catch(x){ toast('写真を読めませんでした'); } });
