/* BOOTIN 点検役（動かして調べる部分）
   使い方: node check_run.js <組み立てた index.html> [--all] [--shots 出力フォルダ]
   ・ふだん（直すたび）: 通常モード×シアターで全部の画面を開き、エラー・はみ出し・古い呼び方・押しても何も起きないボタンを調べる。
     あわせて 6つのデザイン×4つのモードのホームだけを開いて同じ点検（写真は撮らない＝軽い）。
   ・--all : 6×4 の全部の組み合わせで、全部の画面を調べる（重い。週1回の点検用）
   ・--shots フォルダ : 週1回の見た目点検用。6×4 の主な画面を写して、組み合わせごとに1枚の一覧画像にまとめる
   結果は JSON で標準出力に出す（check.py が読んで日本語の一覧にする）。 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const file = path.resolve(process.argv[2] || 'pwa/index.html');
const ALL = process.argv.includes('--all');
const si = process.argv.indexOf('--shots');
const SHOTS = si > 0 ? path.resolve(process.argv[si + 1]) : '';
const STYLES = [['', 'シアター'], ['black', 'クールブラック'], ['ladies', 'クールレディース'], ['white', 'ホワイトクラフト'], ['fashion', 'クールファッション'], ['sepia', 'セピア']];
const MODES = [['normal', '通常'], ['student', '学生'], ['elder', 'シルバー'], ['biz', 'ビジネス']];
/* 週1回の写真で撮る主な画面 */
const MAIN = ['home', 'menu', 'day/@today', 'cal/@month', 'people', 'places', 'memo', 'node/設定・機能', 'settings', 'search/'];

/* 画面の中で調べること（ページの中で動く） */
function inspect() {
  const out = { text: [], overflow: [], deadAct: [], deadForm: [], deadGo: [], loud: [] };
  const vw = window.innerWidth;
  const main = document.querySelector('main') || document.body;
  const txt = main.innerText || '';
  /* 1. 変な文字（作りの間違いで出る） */
  for (const w of ['undefined', 'NaN', '[object Object]', 'null']) {
    const re = new RegExp('(^|[^A-Za-z])' + w.replace(/[[\]]/g, '\\$&') + '([^A-Za-z]|$)');
    const m = txt.match(re); if (m) { const i = txt.indexOf(w); out.text.push(w + ' … 「' + txt.slice(Math.max(0, i - 15), i + w.length + 15).replace(/\s+/g, ' ') + '」'); }
  }
  /* 2. 横のはみ出し */
  if (document.documentElement.scrollWidth > vw + 2) out.overflow.push('画面全体が横に ' + (document.documentElement.scrollWidth - vw) + 'px はみ出し');
  const seen = new Set();
  for (const el of main.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.right > vw + 2 || r.left < -2) {
      let p = el.parentElement, clip = false;
      while (p && p !== document.body) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) { clip = true; break; } p = p.parentElement; }
      if (clip) continue;
      const key = (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase());
      if (seen.has(key)) continue; seen.add(key);
      out.overflow.push(key + '「' + (el.innerText || '').trim().slice(0, 20).replace(/\s+/g, ' ') + '」が画面の外へ ' + Math.round(r.right > vw ? r.right - vw : -r.left) + 'px');
      if (out.overflow.length > 6) break;
    }
  }
  /* 2b. 見出しが細く折れて1〜2文字ずつ縦に並んでいないか（シルバーモードで起きやすい） */
  for (const el of document.querySelectorAll('.hd h1, h1, h2')) {
    const t = (el.innerText || '').trim(); if (!t) continue;
    const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3;
    const lines = Math.round(el.getBoundingClientRect().height / lh);
    if (lines >= 2 && t.length / lines < 3.2) out.overflow.push('見出し「' + t.slice(0, 12) + '」が細く折れて ' + lines + ' 行（1行に' + (t.length / lines).toFixed(1) + '文字）');
  }
  /* 2c. 下の帯（タブ）や見出しの中で、ボタンや文字が重なっていないか */
  for (const box of document.querySelectorAll('nav.tabbar, .hd')) {
    const kids = [...box.querySelectorAll(':scope > *, :scope > * > span')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height; });
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue;
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), hh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 4 && hh > 4 && w * hh > 0.15 * Math.min(a.width * a.height, b.width * b.height)) { out.overflow.push((box.className.split(' ')[0] || box.tagName) + ' の中で「' + (kids[i].innerText || '').trim().slice(0, 8) + '」と「' + (kids[j].innerText || '').trim().slice(0, 8) + '」が重なっています'); i = kids.length; break; }
    }
  }
  /* 3. 押しても何も起きないボタン（data-act に動きがない） */
  const SPECIAL = new Set(window.__CHANGE_ACTS || []);
  for (const el of document.querySelectorAll('[data-act]')) { const a = el.dataset.act; if (a === 'none' || SPECIAL.has(a)) continue; if (!ACTS[a]) out.deadAct.push(a + '「' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 15) + '」'); }
  for (const f of document.querySelectorAll('form[data-form]')) if (!FORMS[f.dataset.form]) out.deadForm.push(f.dataset.form);
  /* 4. 行き先のないボタン（data-go の先が無い → だまってホームに戻ってしまう） */
  for (const el of document.querySelectorAll('[data-go],[data-go-r]')) { const g = el.dataset.go || el.dataset.goR; const a = g.split('/')[0]; if (!window.__CASES.includes(a)) out.deadGo.push(g); }
  /* 5. 原色の帯（シアター以外。お知らせ・帯がモードの色になじんでいるか） */
  if (S.set.style) {
    /* モードの色（--mood など）と同じ色合いなら、なじんでいるので数えない */
    const rs = getComputedStyle(document.documentElement);
    const hueOf = (R, G, B) => { const mx = Math.max(R, G, B), mn = Math.min(R, G, B); if (mx === mn) return -1; let h = mx === R ? (G - B) / (mx - mn) : mx === G ? 2 + (B - R) / (mx - mn) : 4 + (R - G) / (mx - mn); return (h * 60 + 360) % 360; };
    const hexHue = v => { v = (v || '').trim(); const m = v.match(/^#([0-9a-f]{6})$/i); if (!m) return -1; const n = parseInt(m[1], 16); return hueOf((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
    const moodHues = ['--mood', '--moodbtn', '--barc', '--pickc', '--fxa'].map(k => hexHue(rs.getPropertyValue(k))).filter(h => h >= 0);
    for (const el of main.querySelectorAll('div,section,a,button,p')) {
      const r = el.getBoundingClientRect(); if (r.width < vw * 0.5 || r.height < 18 || r.height > 140) continue;
      const c = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g); if (!c || (c[3] !== undefined && +c[3] < 0.6)) continue;
      const [R, G, B] = c.slice(0, 3).map(x => x / 255); const mx = Math.max(R, G, B), mn = Math.min(R, G, B); const l = (mx + mn) / 2; const s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      const hu = hueOf(R, G, B); const near = moodHues.some(m => Math.min(Math.abs(m - hu), 360 - Math.abs(m - hu)) < 25);
      if (s > 0.7 && l > 0.3 && l < 0.7 && !near) out.loud.push((el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName) + '「' + (el.innerText || '').trim().slice(0, 18).replace(/\s+/g, ' ') + '」 ' + getComputedStyle(el).backgroundColor);
      if (out.loud.length > 5) break;
    }
  }
  out.visible = txt;
  /* 12/6 本人：配置を変えてホームの部品が消えたら知らせる */
  if (cur() === 'home') { /* 点検では stack だけを切りかえるので、location.hash ではなく cur() で見る */
    const P = { 'スタイル切りかえ🎨': '[data-act=stylepick]', '写真の枠': '[data-act=topimg]', 'お便り・管理者より': '[data-go=otayori]', 'バックアップ': '[data-act=bkgo]', 'カメラ': '.camb,.fxcam,[data-act=fxcam]', '天気': '.mini-wx', 'カレンダー': '.minical,.fxcal', '今日の予定': '[data-go^=day],.tday', '設定・機能': '[data-go="node/設定・機能"]', '検索': '[data-go=search]', 'メニュー': '[data-act=menu]' };
    out.parts = Object.keys(P).filter(k => document.querySelector(P[k]));
  }
  return out;
}

/* 押した後の中身（12/6 本人「説明のボタンを押しても文章が出ない」）
   ・開く部分（details）を全部開いて、中に文章が出るか
   ・「説明」「読んで」「ℹ️」「詳しく」「とは」「使い方」「？」のボタンを押して、画面に何か増えるか（シートが開くか） */
async function clickTest(page, route) {
  const res = [];
  const n = await page.evaluate(() => {
    const els = [...document.querySelectorAll('main summary, main [data-act]')].filter(e => !e.closest('[data-go]'));
    let k = 0;
    els.forEach(e => {
      const t = (e.innerText || e.getAttribute('aria-label') || '').trim();
      if (e.tagName === 'SUMMARY' || (t.length <= 20 && /説明|読んで|ℹ️|詳しく|とは|使い方|？|\?/.test(t))) { e.setAttribute('data-ck', k++); }
    });
    return k;
  });
  for (let i = 0; i < Math.min(n, 25); i++) {
    const r = await page.evaluate(async i => {
      const e = document.querySelector(`[data-ck="${i}"]`); if (!e) return null;
      const label = (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 24);
      const vis = () => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      if (!vis() || !label) return null; /* 12/26 点検役：題名が空（入れ子の details を閉じたあと）は飛ばす */
      const before = document.body.innerText.length, r0 = cur();
      const det = e.tagName === 'SUMMARY' ? e.parentElement : null;
      if (det && det.open) return null;
      if (det && det.parentElement.closest('details:not([open])')) return null; // 閉じた箱の中の見出しは、まだ押せない
      e.click();
      await new Promise(r => setTimeout(r, 120));
      let ok, why = '';
      if (det) {
        const body = [...det.children].filter(c => c.tagName !== 'SUMMARY');
        const txt = body.map(c => c.innerText || '').join('').trim();
        const h = body.reduce((a, c) => a + c.getBoundingClientRect().height, 0);
        const ctl = body.some(c => c.matches('input,textarea,select,button,img,canvas') || c.querySelector('input,textarea,select,button,img,canvas'));
        ok = det.open && (txt.length >= 4 || ctl) && h > 8;
        why = !det.open ? '押しても開きません' : txt.length < 4 ? '開いても中が空です' : '開いても中が見えません（高さ0）';
        det.open = false;
      } else {
        const sheet = document.querySelector('.sheet-bg');
        ok = !!sheet || cur() !== r0 || document.body.innerText.length > before + 10;
        why = '押しても説明が出ません（画面が変わりません）';
        if (sheet) sheet.remove();
      }
      return ok ? null : label + '」… ' + why;
    }, i);
    if (r) res.push(r);
    /* 押したことで画面が変わったら元に戻す */
    await page.evaluate(route => { if (cur() !== route) { stack = route === 'home' ? ['home'] : ['home', route]; } document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); render(); }, route);
    await page.evaluate(() => { const els = [...document.querySelectorAll('main summary, main [data-act]')].filter(e => !e.closest('[data-go]')); let k = 0; els.forEach(e => { const t = (e.innerText || e.getAttribute('aria-label') || '').trim(); if (e.tagName === 'SUMMARY' || (t.length <= 20 && /説明|読んで|ℹ️|詳しく|とは|使い方|？|\?/.test(t))) e.setAttribute('data-ck', k++); }); });
  }
  return res;
}

(async () => {
  const browser = await chromium.launch();
  const html = fs.readFileSync(file, 'utf8');
  const cases = [...html.matchAll(/case '([a-z0-9]+)':/g)].map(m => m[1]);
  const changeActs = [...new Set([...html.matchAll(/el\.dataset\.act===['"](\w+)['"]/g)].map(m => m[1]))];
  const result = { cases, combos: [], errors: [], shots: [] };
  const combos = [];
  for (const [st, sn] of STYLES) for (const [md, mn] of MODES) {
    const full = ALL || (st === '' && md === 'normal');
    combos.push({ st, sn, md, mn, full });
  }
  for (const cb of combos) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
    const page = await ctx.newPage();
    await page.route('**/*', r => r.request().url().startsWith('file:') || r.request().url().startsWith('data:') ? r.continue() : r.abort());
    let curRoute = '(起動)';
    const errs = [];
    page.on('pageerror', e => errs.push({ route: curRoute, msg: String(e.message).slice(0, 200) }));
    page.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource|ERR_/.test(m.text())) errs.push({ route: curRoute, msg: m.text().slice(0, 200) }); });
    await page.goto('file://' + file);
    await page.waitForTimeout(300);
    const routes = await page.evaluate(([st, md, cases, changeActs, full, MAIN]) => {
      window.__CASES = cases; window.__CHANGE_ACTS = changeActs;
      S.set.reg = S.set.reg || { name: '点検', sent: true }; S.set.tsFirst = true; S.set.lastBackup = today(); delete S.set.bkSnooze;
      if (!S.people.length) addSample();
      S.set.style = st; S.set.mode = md; try { save(); } catch (e) {}
      const t = today(), mo = t.slice(0, 7);
      const sub = r => r.replace('@today', t).replace('@month', mo);
      if (!full) return ['home'];
      const NEEDARG = { day: [t], cal: [mo], ev: [(S.events[0] || {}).id], evnew: [t], person: [(S.people[0] || {}).id], pedit: [(S.people[0] || {}).id, 'new'], place: [(S.places[0] || {}).id], pledit: [(S.places[0] || {}).id, 'new'], memoedit: [(S.memos[0] || {}).id, 'new'], medit: [(S.meds[0] || {}).id, 'new'], weather: ['', 'h'], search: [''], tools: (typeof TOOL_LIST !== 'undefined' ? TOOL_LIST.map(x => x[0]) : ['']) };
      const rs = [];
      for (const c of cases) { if (c === 'reg' || c === 'tsfirst' || c === 'aisatsu') { rs.push(c); continue; } const a = NEEDARG[c]; if (a) a.filter(x => x !== undefined).forEach(x => rs.push(x === '' ? c + '/' : c + '/' + x)); else rs.push(c); }
      for (const id of Object.keys(NODES)) rs.push('node/' + id);
      return [...new Set(rs.map(sub))];
    }, [cb.st, cb.md, cases, changeActs, cb.full, MAIN]);
    const shotRoutes = SHOTS ? await page.evaluate(M => { const t = today(); return M.map(r => r.replace('@today', t).replace('@month', t.slice(0, 7))); }, MAIN) : [];
    const todo = [...new Set([...routes, ...shotRoutes])];
    const rec = { style: cb.sn, mode: cb.mn, full: cb.full, screens: [] };
    const shotFiles = [];
    for (const r of todo) {
      curRoute = r;
      try {
        await page.evaluate(r => { document.querySelectorAll('#splash,.sheet-bg,.op,#op,.opening').forEach(e => e.remove()); UI.confirm = ''; stack = r === 'home' ? ['home'] : ['home', r]; render(); window.scrollTo(0, 0); }, r);
        await page.waitForTimeout(r === 'home' ? 250 : 40);
        const o = await page.evaluate(inspect);
        o.click = cb.full ? await clickTest(page, r) : [];
        rec.screens.push({ route: r, ...o });
        if (SHOTS && shotRoutes.includes(r)) {
          const fn = path.join(SHOTS, `${cb.st || 'theater'}_${cb.md}_${shotRoutes.indexOf(r)}.png`);
          fs.mkdirSync(SHOTS, { recursive: true });
          await page.screenshot({ path: fn });
          shotFiles.push({ fn, label: r.replace(/\/\d{4}-\d{2}(-\d{2})?$/, '') });
        }
      } catch (e) { errs.push({ route: r, msg: String(e.message).slice(0, 200) }); }
    }
    if (SHOTS) (result._sheets = result._sheets || []).push({ st: cb.sn, md: cb.mn, files: shotFiles });
    if (cb.full && !result.inventory) result.inventory = await page.evaluate(() => ({ acts: Object.keys(ACTS).sort(), forms: Object.keys(FORMS).sort(), nodes: Object.keys(NODES).sort(), guide: (typeof GUIDE !== 'undefined' ? GUIDE.flatMap(g => [g[1], ...(g[2] || []).map(x => g[1] + ' › ' + x[0])]) : []) }));
    rec.errors = errs;
    result.combos.push(rec);
    await ctx.close();
  }
  if (SHOTS && result._sheets) {
    /* デザインごとに1枚（4つのモードを段に、主な画面を横に並べる）。見る枚数を6枚に減らして使用量を抑える */
    const ctx = await browser.newContext({ deviceScaleFactor: 1 });
    const p2 = await ctx.newPage();
    for (const [, sn] of STYLES) {
      const rows = result._sheets.filter(x => x.st === sn); if (!rows.length) continue;
      const W = 150;
      const body = rows.map(r => `<h2>${r.md}</h2><div class="row">` + r.files.map(f => `<figure><img src="data:image/png;base64,${fs.readFileSync(f.fn).toString('base64')}"><figcaption>${f.label}</figcaption></figure>`).join('') + '</div>').join('');
      await p2.setViewportSize({ width: MAIN.length * (W + 6) + 30, height: 600 });
      await p2.setContent(`<style>body{margin:0;padding:8px;background:#777;font:12px sans-serif;color:#fff}h1{margin:0 0 4px;font-size:18px}h2{margin:6px 0 2px;font-size:14px}.row{display:flex;gap:6px}figure{margin:0;background:#fff;color:#000}img{width:${W}px;display:block}figcaption{padding:1px 3px;font-size:11px;white-space:nowrap;overflow:hidden}</style><h1>${sn}（通常・学生・シルバー・ビジネス）</h1>${body}`);
      await p2.waitForTimeout(200);
      const sheet = path.join(SHOTS, `見た目点検_${sn}.png`);
      await p2.screenshot({ path: sheet, fullPage: true });
      result.shots.push(sheet);
    }
    result._sheets.forEach(r => r.files.forEach(f => { try { fs.unlinkSync(f.fn); } catch (e) {} }));
    delete result._sheets;
    await ctx.close();
  }
  await browser.close();
  process.stdout.write(JSON.stringify(result));
})().catch(e => { console.error(e); process.exit(2); });
