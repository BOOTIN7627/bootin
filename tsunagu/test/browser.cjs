/* 本物のブラウザ2つで、すぐ届く線と、よそのサイトの締め出しを試す */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const srv = p => http.createServer((q, r) => { const js = q.url.startsWith('/kagi.js'); r.writeHead(200, { 'Content-Type': js ? 'text/javascript' : 'text/html' }); r.end(js ? fs.readFileSync(__dirname + '/../src/kagi.js') : '<!doctype html><title>t</title>'); }).listen(p);
(async () => {
  const s1 = srv(8790), s2 = srv(8791), b = await chromium.launch(); const pg = async p => { const x = await (await b.newContext()).newPage(); await x.goto('http://localhost:' + p); await x.evaluate(async () => { window.K = await import('/kagi.js'); window.T = K.tsunagu('http://localhost:8799'); }); return x; };
  let bad = 0; const t = (n, c) => { if (!c) bad++; console.log((c ? '○ ' : '× ') + n); };
  try {
    const A = await pg(8790), B = await pg(8790), X = await pg(8791);
    const code = await A.evaluate(async () => { window.w = await T.create(); return T.invite(w, '家族'); });
    const ms = await B.evaluate(async c => { const s = performance.now(); window.w = await T.join(await T.peek(c)); window.got = []; await new Promise((r, n) => { window.ws = T.listen(w, m => got.push(m)); ws.onopen = r; ws.onerror = () => n(new Error('ws')); }); return Math.round(performance.now() - s); }, code);
    t('別のブラウザが番号で輪に入り、線がつながる（' + ms + 'ミリ秒）', true);
    await A.evaluate(() => T.put(w, { t: '届いた？' }, { lock: true })); await B.waitForFunction(() => got.length > 0, null, { timeout: 5000 });
    t('開き直さなくても新着が届き、読める', await B.evaluate(async () => (await T.sync(w)).items[0].v.t === '届いた？'));
    t('よそのサイトのページからは使えない', await X.evaluate(() => T.create().then(() => false, () => true)));
    t('知らない人の線はつながらない', await A.evaluate(() => new Promise(r => { const s = T.listen({ ...w, tok: K.rid() }, () => {}); s.onopen = () => r(false); s.onerror = () => r(true); })));
    const cl = B.evaluate(() => new Promise(r => { ws.onclose = e => r(e.code); setTimeout(() => r(0), 5000); })); const mid = await B.evaluate(() => w.mid);
    await A.evaluate(m => T.out(w, m), mid); t('外した人の線はその場で切れる', (await cl) === 4001);
    t('輪を消した後、同じ番号で作り直せない', await A.evaluate(async () => { await T.wipe(w); return T.post('/wa/' + w.id + '/create', { mid: w.mid, tok: w.tok }).then(() => false, e => e.message === 'used'); }));
  } catch (e) { bad++; console.log('×', e.message); }
  await b.close(); s1.close(); s2.close(); process.exit(bad ? 1 : 0);
})();
