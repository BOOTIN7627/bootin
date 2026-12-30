/* スマホ側の鍵と受け渡し（アプリに入れる前の部品）。鍵は輪ごとに1つ、スマホの外へは鍵のかかった招待の包みでしか出ない */
const enc = new TextEncoder(), dec = new TextDecoder(), C = globalThis.crypto;
export const b64 = b => { let s = ''; b = new Uint8Array(b); for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unb = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const rid = () => b64(C.getRandomValues(new Uint8Array(24)));
const aes = raw => C.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(key, aad, o) { const iv = C.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await C.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, key, enc.encode(JSON.stringify(o)))); const r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r); }
async function open(key, aad, t) { const b = unb(t); return JSON.parse(dec.decode(await C.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(aad) }, key, b.subarray(12)))); }
/* 招待の番号：12文字。0とO、1とIなど紛らわしい字は使わない（31文字なので偏りが出ないよう引き直す） */
const AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function newCode() { let s = ''; while (s.length < 12) { const x = C.getRandomValues(new Uint8Array(1))[0]; if (x < 248) s += AB[x % 31]; } return s.replace(/(.{4})(?=.)/g, '$1-'); }
const normCode = t => String(t).normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g, '');
async function fromCode(code) { const k = await C.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveBits']); const b = new Uint8Array(await C.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('bootin-shotai-v1'), iterations: 600000 }, k, 512)); return { look: b64(b.slice(0, 32)), key: await aes(b.slice(32)) }; }

export function tsunagu(base, hdr = {}) {
  async function post(path, body, tok) {
    let r; try { r = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); } catch { throw new Error('net'); }
    let d; try { d = await r.json(); } catch { throw new Error('net'); } if (d.err) throw new Error(d.err); return d;
  }
  const at = (w, a, b) => post('/wa/' + w.id + '/' + a, b, w.tok);
  return {
    post,
    /* w はスマホにしまう物（バックアップにも入れる）：{id, key, mid, tok, seq} */
    async create() { const w = { id: rid(), key: b64(C.getRandomValues(new Uint8Array(32))), mid: rid(), tok: rid(), seq: 0 }; await at(w, 'create', { mid: w.mid, tok: w.tok }); return w; },
    async invite(w, name) { const code = newCode(), ticket = rid(), f = await fromCode(code); await at(w, 'ticket', { ticket }); await post('/shotai/' + f.look + '/put', { blob: await seal(f.key, 'shotai', { id: w.id, key: w.key, ticket, name }) }); return code; },
    async peek(code) { const f = await fromCode(code); return open(f.key, 'shotai', (await post('/shotai/' + f.look + '/get')).blob); },
    async join(p) { const w = { id: p.id, key: p.key, mid: rid(), tok: rid(), seq: 0 }; await at(w, 'join', { mid: w.mid, tok: w.tok, ticket: p.ticket }); return w; },
    async put(w, o, { iid = rid(), lock = false, base } = {}) { const r = await at(w, 'put', { iid, lock, base, blob: await seal(await aes(unb(w.key)), w.id + '|' + iid, o) }); return { iid, ...r }; },
    del: (w, iid) => at(w, 'del', { iid }),
    async sync(w) { const key = await aes(unb(w.key)), items = []; let r; do { r = await at(w, 'sync', { since: w.seq }); for (const x of r.items) { let v = null, bad = false; if (x.blob) try { v = await open(key, w.id + '|' + x.iid, x.blob); } catch { bad = true; } items.push({ iid: x.iid, seq: x.seq, mid: x.mid, at: x.at, v, bad, del: !x.blob }); w.seq = x.seq; } } while (r.more); return { items, mems: r.mems }; },
    out: (w, mid) => at(w, 'out', { mid }),
    wipe: w => at(w, 'wipe', {}),
    listen: (w, f, WS = WebSocket, opt) => { const s = new WS(base.replace(/^http/, 'ws') + '/wa/' + w.id + '/ws', ['bootin', w.tok], opt); s.onmessage = e => f(JSON.parse(e.data)); return s; }
  };
}
