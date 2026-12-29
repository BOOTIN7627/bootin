/* ===== 🧠 顔を覚える（設計図★★、12/29）=====
   写真の顔を指で丸で囲んで名前を付ける（手作業。自動の顔認識はしない）。切り抜いた顔は人物帳へ。
   S.meets=[{id,date,place,pid,ids:[人物帳のid]}] */
let kaoImg=null, kaoPt=null;
const kaoNames=ids=>(ids||[]).map(i=>S.people.find(p=>p.id===i)).filter(Boolean);
function vKao(arg){
  if(arg==='quiz') return vKaoQuiz();
  const list=(S.meets||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(m=>`<div class="sec"><h3 style="margin:0 0 4px">${jpDate(m.date)}${m.place?'　'+h(m.place):''}</h3>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${kaoNames(m.ids).map(p=>`<button data-go="person/${p.id}" style="border:0;background:none;padding:0;width:76px;text-align:center">${face(p,68)}<div class="small">${h(p.name)}</div></button>`).join('')||'<span class="small muted">まだ顔を登録していません。</span>'}</div>
    <div class="btns"><button class="btn plain" data-act="kaoopen" data-id="${m.id}">👆 顔を囲む</button></div>${lkBtns('kao',m.id)}</div>`).join('');
  return sub('🧠 顔を覚える',`${more('<p>集合写真や会議の写真を選び、顔を指で押して丸で囲み、名前を付けます。切り抜いた顔が「人物帳」に入ります。名刺を登録した人を選べば、同じ人につながります。</p><p>顔を自動で見分ける機能はありません。写っている人の写真は、本人に失礼のない使い方にしてください。記録はこのスマホの中だけです。</p>')}
    <button class="btn big" style="width:100%" data-act="kaonew">＋ 写真を選ぶ</button>${list}
    ${S.people.filter(p=>p.photo).length>=2?'<div class="btns"><button class="btn plain" data-go="kao/quiz">❓ 顔と名前クイズ</button></div>':''}`,{crumb:'ビジネス › 人物帳',noNext:1});
}
function vKaoQuiz(){
  const L=S.people.filter(p=>p.photo); if(L.length<2) return sub('顔と名前クイズ','<p>顔の写真がある人が2人以上になると遊べます。</p>',{noNext:1});
  if(!UI.kq||!L.some(p=>p.id===UI.kq.id)){ const ans=L[Math.floor(Math.random()*L.length)]; const others=L.filter(p=>p!==ans).sort(()=>Math.random()-.5).slice(0,2);
    UI.kq={id:ans.id,opts:[ans,...others].map(p=>p.id).sort(()=>Math.random()-.5),pick:''}; }
  const q=UI.kq, a=L.find(p=>p.id===q.id);
  return sub('❓ 顔と名前クイズ',`<div class="sec" style="text-align:center"><div style="display:flex;justify-content:center">${face(a,160)}</div><h3>この人はだれ？</h3>
    ${kaoNames(q.opts).map(p=>`<button class="btn${q.pick===p.id?'':' plain'}" style="width:100%;margin:6px 0" data-act="kaoans" data-id="${p.id}" ${q.pick?'disabled':''}>${q.pick&&p.id===q.id?'⭕ ':q.pick===p.id?'✖ ':''}${h(p.name)}</button>`).join('')}
    ${q.pick?`<p><b>${q.pick===q.id?'正解です！':'正しくは「'+h(a.name)+'」さんです。'}</b></p><button class="btn big" data-act="kaonext">次の問題</button>`:''}</div>`,{crumb:'ビジネス › 顔を覚える',noNext:1});
}
function kaoFile(done){
  document.querySelectorAll('#kao-file').forEach(e=>e.remove());
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.id='kao-file'; f.hidden=true; document.body.appendChild(f);
  f.onchange=async()=>{ const file=f.files[0]; f.remove(); if(!file) return;
    try{ const img=await shrink(file,1600,.85), thumb=await shrink(file,320,.7), id=uid(), now=new Date();
      await phPut({id,t:ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()),cat:'その他',memo:'顔を覚える',img,thumb});
      done(id); }catch(e){ toast('写真を読み込めませんでした'); } };
  f.click();
}
function kaoForm(x){ recEdit({title:'集まり',isNew:!x,val:x||{date:today()},doneMsg:x?'✅ 直しました':'✅ 登録しました',fields:[{k:'date',label:'会った日',type:'date',req:1},{k:'place',label:'場所・集まりの名前'}],
  save:v=>{ const t=lkSave('meets',x,v); t.ids=t.ids||[]; if(!x&&t.pid===undefined) t.pid=UI.kaoPid; }}); }
async function kaoOpen(m){
  const p=m.pid&&await phGet(m.pid); if(!p){ toast('写真が見つかりません'); return; }
  const bg=sheet('👆 顔を押してください',`<canvas id="kao-cv" style="width:100%;touch-action:manipulation" aria-label="写真。顔の真ん中を押す"></canvas>
    <div class="f"><label for="kao-r">丸の大きさ</label><input id="kao-r" type="range" min="4" max="30" value="10" style="width:100%"></div>
    <div class="f"><label for="kao-who">だれ</label><select id="kao-who"><option value="">（新しい人）</option>${S.people.slice().sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,'ja')).map(q=>`<option value="${q.id}">${h(q.name)}</option>`).join('')}</select></div>
    <div class="f"><label for="kao-name">新しい人の名前</label><input id="kao-name"></div>
    <label class="ck" style="display:block"><input type="checkbox" id="kao-swap"> 人物帳に写真がある人は、この顔に入れかえる</label>
    <div class="btns"><button class="btn" data-act="kaosave" data-id="${m.id}">この顔を登録する</button><button class="btn plain" data-act="closesheet">おわる</button></div>`);
  const cv=bg.querySelector('#kao-cv'), im=new Image(), rg=bg.querySelector('#kao-r');
  kaoPt=null;
  const draw=()=>{ const g=cv.getContext('2d'); g.drawImage(im,0,0); if(!kaoPt) return; g.lineWidth=Math.max(4,cv.width/150); g.strokeStyle='#ffd400'; g.beginPath(); g.arc(kaoPt.x,kaoPt.y,cv.width*rg.value/100,0,Math.PI*2); g.stroke(); };
  im.onload=()=>{ cv.width=im.naturalWidth; cv.height=im.naturalHeight; kaoImg=im; draw(); };
  im.src=p.img;
  cv.addEventListener('click',e=>{ const r=cv.getBoundingClientRect(); kaoPt={x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}; draw(); });
  rg.addEventListener('input',draw);
}
function kaoCrop(){ const r=kaoImg.naturalWidth*document.getElementById('kao-r').value/100, c=document.createElement('canvas'); c.width=c.height=240;
  c.getContext('2d').drawImage(kaoImg,kaoPt.x-r,kaoPt.y-r,r*2,r*2,0,0,240,240); return c.toDataURL('image/jpeg',.85); }
Object.assign(ACTS,{
  kaonew:()=>kaoFile(id=>{ UI.kaoPid=id; kaoForm(null); }),
  kaoedit:lkOf('meets',kaoForm),
  kaodel:lkOf('meets',x=>askDel(jpDate(x.date)+'の集まりを<br>削除しますか？<br><small>人物帳の人と写真は残ります</small>',()=>{ S.meets=S.meets.filter(y=>y!==x); save(); toast('🗑 削除しました'); render(); })),
  kaoopen:lkOf('meets',kaoOpen),
  kaosave:(el,d)=>{ const m=lkGet('meets',d.id); if(!m) return; if(!kaoPt){ toast('写真の顔を押してください'); return; }
    let p=S.people.find(q=>q.id===document.getElementById('kao-who').value); const name=document.getElementById('kao-name').value.trim();
    if(!p&&!name){ toast('だれかを選ぶか、名前を入れてください'); return; }
    const pic=kaoCrop();
    if(!p){ p={id:uid(),log:[],name,kana:'',cats:[],photo:pic,phones:[],emails:[],zip:'',addr:'',bday:'',blood:'',line:'',fb:'',wechat:'',fav:false}; S.people.push(p); }
    else if(!p.photo) p.photo=pic;
    else if(document.getElementById('kao-swap').checked) p.photo=pic;
    m.ids=m.ids||[]; if(!m.ids.includes(p.id)) m.ids.push(p.id); save(); toast('✅ 登録しました：'+p.name);
    document.getElementById('kao-name').value=''; document.getElementById('kao-who').value=''; kaoPt=null; kaoImg&&document.getElementById('kao-cv')?.getContext('2d').drawImage(kaoImg,0,0); render(); },
  kaoans:(el,d)=>{ if(UI.kq){ UI.kq.pick=d.id; render(); } },
  kaonext:()=>{ UI.kq=null; render(); }
});

/* ===== ✉️ まとめてメール（人物帳のチェックした人へ、スマホのメールアプリをBCCで開く。設計図★★）===== */
function vIkkatsu(){
  const sel=UI.ik||(UI.ik=new Set()), cat=UI.ikc||'';
  const L=S.people.filter(p=>(p.emails||[]).some(Boolean)&&(!cat||(p.cats||[]).includes(cat))).sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,'ja'));
  return sub('✉️ まとめてメール',`${more('<p>送る人にチェックを入れて「メールを作る」を押すと、スマホのメールアプリが開きます。</p><p>宛先は<b>BCC</b>に入るので、受け取った人どうしに、ほかの人のアドレスは見えません。送る前に、メールアプリでBCCになっているか確かめてください。ここではメールは送りません。</p>')}
    <div class="chips cwrap">${[{id:'',name:'すべて'},...S.set.pcats].map(c=>`<button class="chip" aria-pressed="${cat===c.id}" data-act="ikcat" data-c="${c.id}">${h(c.name)}</button>`).join('')}</div>
    <div class="btns"><button class="mini" data-act="ikall">この中を全部えらぶ</button><button class="mini" data-act="iknone">全部はずす</button></div>
    <div class="sec">${L.map(p=>`<label class="ck" style="display:block;margin:10px 0"><input type="checkbox" data-ik="${p.id}" ${sel.has(p.id)?'checked':''}> ${h(p.name)} <span class="small muted">${h(p.emails.find(Boolean))}</span></label>`).join('')||'<p class="small muted">メールアドレスを登録した人がいません。</p>'}</div>
    <button class="btn big" style="width:100%" data-act="iksend">✉️ メールを作る（<span id="ik-n">${sel.size}</span>人）</button>
    <div class="btns"><button class="btn plain" data-act="ikcopy">アドレスをコピーする</button></div>`,{crumb:'ビジネス › 人物帳',noNext:1});
}
const ikList=()=>S.people.filter(p=>UI.ik&&UI.ik.has(p.id)).map(p=>(p.emails||[]).find(Boolean)).filter(Boolean);
document.addEventListener('change',e=>{ const id=e.target.dataset&&e.target.dataset.ik; if(!id) return; e.target.checked?UI.ik.add(id):UI.ik.delete(id); const n=document.getElementById('ik-n'); if(n) n.textContent=UI.ik.size; });
Object.assign(ACTS,{
  ikcat:(el,d)=>{ UI.ikc=d.c; render(); },
  ikall:()=>{ document.querySelectorAll('[data-ik]').forEach(c=>UI.ik.add(c.dataset.ik)); render(); },
  iknone:()=>{ UI.ik.clear(); render(); },
  iksend:()=>{ const L=ikList(); if(!L.length){ toast('送る人にチェックを入れてください'); return; } location.href='mailto:?bcc='+L.map(encodeURIComponent).join(','); },
  ikcopy:async()=>{ const L=ikList(); if(!L.length){ toast('送る人にチェックを入れてください'); return; } try{ await navigator.clipboard.writeText(L.join(', ')); toast('✅ コピーしました。BCCに貼ってください'); }catch(e){ sheet('アドレス',`<textarea style="width:100%" rows="6">${h(L.join(', '))}</textarea>`); } }
});
