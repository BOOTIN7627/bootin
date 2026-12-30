/* BOOTIN つなぐ土台（輪の箱）。
   ここに届く中身は、輪の人のスマホで鍵をかけた後の物だけ。鍵はここに来ないので、ここからは読めない。
   ここで分かるのは「どの目印の人が、いつ、どの輪を使ったか」と大きさだけ。
   Wa=輪ごとの箱 / Shotai=招待の番号の預かり / Mon=作りすぎを止める門番 */
import { DurableObject } from 'cloudflare:workers';

const HOUR = 3600e3, DAY = 24 * HOUR;
const LIM = { blob: 600_000, body: 700_000, members: 50, total: 100_000_000, writes: 60, page: 200, pageBytes: 4_000_000, circlesDay: 300, circlesIp: 10, invitesIp: 100, tries: 60 };
const ID = /^[A-Za-z0-9_-]{16,64}$/;
const isId = x => typeof x === 'string' && ID.test(x);
const isBlob = x => typeof x === 'string' && x.length > 0 && x.length <= LIM.blob && /^[A-Za-z0-9_-]+$/.test(x);
class Ng extends Error { constructor(code, st) { super(code); this.st = st; } }
const ng = (c, st = 400) => { throw new Ng(c, st); };
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const run = async f => { try { return J({ ok: 1, ...(await f()) }); } catch (e) { if (e instanceof Ng) return J({ err: e.message }, e.st); console.error(e && e.stack); return J({ err: 'server' }, 500); } };
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

export default {
  async fetch(req, env) {
    const u = new URL(req.url), org = req.headers.get('Origin') || '';
    const okOrg = env.ALLOW.split(',').includes(org);
    const cors = r => { if (r.webSocket) return r; const h = new Headers(r.headers); if (okOrg) h.set('Access-Control-Allow-Origin', org); h.set('Vary', 'Origin'); return new Response(r.body, { status: r.status, headers: h }); };
    if (u.pathname === '/') return J({ ok: 1, msg: 'BOOTINのつなぐ土台は動いています' });
    if (!okOrg) return J({ err: 'origin' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': org, 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Authorization,Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } });
    const m = /^\/(wa|shotai)\/([A-Za-z0-9_-]{16,64})\/([a-z]+)$/.exec(u.pathname);
    if (!m) return cors(J({ err: 'path' }, 404));
    const [, kind, id, act] = m;
    if (act === 'ws') { if (kind !== 'wa' || req.headers.get('Upgrade') !== 'websocket') return cors(J({ err: 'ws' }, 426)); return env.WA.get(env.WA.idFromName(id)).fetch(req); }
    if (req.method !== 'POST') return cors(J({ err: 'method' }, 405));
    return cors(await run(async () => {
      const t = await req.text(); if (t.length > LIM.body) ng('big', 413);
      let d; try { d = JSON.parse(t || '{}'); } catch { ng('json'); } if (!d || typeof d !== 'object' || Array.isArray(d)) ng('json');
      const gate = kind === 'shotai' ? (act === 'put' ? 'invite' : 'try') : act === 'create' ? 'circle' : '';
      if (gate) { const ip = await sha('bootin|' + (req.headers.get('CF-Connecting-IP') || '')); const g = await env.MON.get(env.MON.idFromName('mon')).pass(gate, ip); if (!g) ng('toomany', 429); }
      const auth = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      const st = kind === 'wa' ? env.WA.get(env.WA.idFromName(id)) : env.SHOTAI.get(env.SHOTAI.idFromName(id));
      const r = await st.call(act, d, auth); if (r.err) ng(r.err, r.st); return r;
    }));
  }
};

/* エラーは番号つきの返事にして外へ渡す */
const rpc = async f => { try { return await f(); } catch (e) { if (e instanceof Ng) return { err: e.message, st: e.st }; throw e; } };

export class Mon extends DurableObject {
  constructor(c, e) { super(c, e); c.storage.sql.exec('CREATE TABLE IF NOT EXISTS n(k TEXT PRIMARY KEY, day INT, c INT)'); }
  pass(kind, ip) {
    const s = this.ctx.storage.sql, day = Math.floor(Date.now() / DAY);
    s.exec('DELETE FROM n WHERE day<?', day);
    const up = (k, max) => { const c = (s.exec('SELECT c FROM n WHERE k=?', k).toArray()[0] || { c: 0 }).c; if (c >= max) return false; s.exec('INSERT INTO n VALUES(?,?,1) ON CONFLICT(k) DO UPDATE SET c=c+1', k, day); return true; };
    if (!up(kind + '|' + ip, { circle: LIM.circlesIp, invite: LIM.invitesIp, try: LIM.tries }[kind])) return false;
    return kind !== 'circle' || up('circle', LIM.circlesDay);
  }
}

/* 招待の番号そのものは届かない。番号から作った目印と、鍵のかかった包みだけを24時間預かる */
export class Shotai extends DurableObject {
  call(act, d) { return rpc(async () => {
    const st = this.ctx.storage, x = await st.get('x');
    if (act === 'put') { if (x && x.until > Date.now()) ng('used', 409); if (!isBlob(d.blob) || d.blob.length > 4000) ng('blob'); const until = Date.now() + DAY; await st.put('x', { blob: d.blob, until }); await st.setAlarm(until); return { until }; }
    if (act === 'get') { if (!x || x.until <= Date.now()) ng('none', 404); return { blob: x.blob }; }
    ng('act', 404);
  }); }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

export class Wa extends DurableObject {
  constructor(c, e) { super(c, e); this.rate = new Map(); this.sql = c.storage.sql; this.tables(); }
  tables() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS mem(mid TEXT PRIMARY KEY, th TEXT UNIQUE, owner INT, joined INT, seen INT);
      CREATE TABLE IF NOT EXISTS item(iid TEXT PRIMARY KEY, seq INT, mid TEXT, at INT, lock INT, blob TEXT);
      CREATE INDEX IF NOT EXISTS item_seq ON item(seq);
      CREATE TABLE IF NOT EXISTS tick(th TEXT PRIMARY KEY, until INT);
      CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v INT)`);
  }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  meta(k) { return (this.one('SELECT v FROM meta WHERE k=?', k) || { v: 0 }).v; }
  setMeta(k, v) { this.sql.exec('INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v); }
  next() { const s = this.meta('seq') + 1; this.setMeta('seq', s); return s; }
  async who(tok) { if (!isId(tok)) ng('auth', 401); const m = this.one('SELECT * FROM mem WHERE th=?', await sha(tok)); if (!m) ng('auth', 401); return m; }
  addMem(mid, th, owner) { const n = Date.now(); this.sql.exec('INSERT INTO mem VALUES(?,?,?,?,?)', mid, th, owner, n, n); }
  slow(mid) { const n = Date.now(), r = this.rate.get(mid); if (!r || n - r.t > 60e3) { this.rate.set(mid, { t: n, c: 1 }); return; } if (++r.c > LIM.writes) ng('toomany', 429); }
  tell(o, not) { const t = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { try { if (w !== not) w.send(t); } catch {} } }
  cut(mid) { for (const w of this.ctx.getWebSockets(mid)) { try { w.close(4001, 'out'); } catch {} } }
  mems() { return this.sql.exec('SELECT mid,owner,joined,seen FROM mem ORDER BY joined').toArray(); }

  call(act, d, tok) { return rpc(async () => {
    if (act === 'create') {
      if (!isId(d.mid) || !isId(d.tok)) ng('id'); const th = await sha(d.tok);
      if (this.meta('made')) ng('used', 409); this.setMeta('made', Date.now()); this.addMem(d.mid, th, 1); return {};
    }
    if (act === 'join') {
      if (!isId(d.mid) || !isId(d.tok) || !isId(d.ticket)) ng('id'); const th = await sha(d.tok), tk = await sha(d.ticket);
      const same = this.one('SELECT mid FROM mem WHERE th=?', th); if (same) { if (same.mid === d.mid) return {}; ng('used', 409); } /* 電波が切れてもう一度送った時 */
      const t = this.one('SELECT until FROM tick WHERE th=?', tk); if (!t || t.until < Date.now()) ng('ticket', 403);
      if (this.one('SELECT 1 x FROM mem WHERE mid=?', d.mid)) ng('used', 409);
      if (this.one('SELECT count(*) c FROM mem').c >= LIM.members) ng('full', 403);
      this.sql.exec('DELETE FROM tick WHERE th=?', tk); this.addMem(d.mid, th, 0); this.tell({ mem: 1 }); return {};
    }
    const me = await this.who(tok);
    if (act === 'sync') {
      const since = Number.isSafeInteger(d.since) && d.since >= 0 ? d.since : 0; const now = Date.now();
      if (now - me.seen > 10 * 60e3) this.sql.exec('UPDATE mem SET seen=? WHERE mid=?', now, me.mid);
      const out = []; let bytes = 0, more = false;
      for (const r of this.sql.exec('SELECT iid,seq,mid,at,lock,blob FROM item WHERE seq>? ORDER BY seq LIMIT ?', since, LIM.page + 1)) {
        if (out.length === LIM.page || (out.length && bytes + (r.blob || '').length > LIM.pageBytes)) { more = true; break; }
        out.push(r); bytes += (r.blob || '').length; }
      return { items: out, more, mems: this.mems(), me: me.mid };
    }
    if (act === 'put' || act === 'del') {
      this.slow(me.mid); if (!isId(d.iid)) ng('id');
      const old = this.one('SELECT seq,mid,lock,length(blob) n FROM item WHERE iid=?', d.iid);
      if (old && old.lock && old.mid !== me.mid) ng('notyours', 403);
      if (old && old.n === null) ng('gone', 410);
      if (old && d.base !== undefined && d.base !== old.seq) ng('changed', 409); /* 2人が同時に直した時 */
      const at = Date.now(); let blob = null;
      if (act === 'put') { if (!isBlob(d.blob)) ng('blob'); blob = d.blob; } else if (!old) ng('none', 404);
      const size = this.meta('size') + (blob ? blob.length : 0) - (old ? old.n : 0); if (blob && size > LIM.total) ng('fullbox', 507);
      const lock = old ? old.lock : d.lock ? 1 : 0, by = old ? old.mid : me.mid, seq = this.next();
      this.sql.exec('INSERT INTO item VALUES(?,?,?,?,?,?) ON CONFLICT(iid) DO UPDATE SET seq=excluded.seq,at=excluded.at,blob=excluded.blob', d.iid, seq, by, at, lock, blob);
      this.setMeta('size', size); this.tell({ seq }); return { seq, at };
    }
    if (act === 'ticket') {
      this.slow(me.mid); if (!isId(d.ticket)) ng('id'); const th = await sha(d.ticket);
      this.sql.exec('DELETE FROM tick WHERE until<?', Date.now()); if (this.one('SELECT count(*) c FROM tick').c >= 20) ng('toomany', 429);
      this.sql.exec('INSERT OR REPLACE INTO tick VALUES(?,?)', th, Date.now() + DAY); return {};
    }
    if (act === 'out') { /* 自分が抜ける／輪を作った人が外す */
      const mid = d.mid || me.mid; if (mid !== me.mid && !me.owner) ng('owner', 403);
      if (!this.one('SELECT 1 x FROM mem WHERE mid=?', mid)) ng('none', 404);
      this.sql.exec('DELETE FROM mem WHERE mid=?', mid); this.cut(mid);
      if (mid !== me.mid) this.sql.exec('DELETE FROM tick'); /* 外した人が知っている招待も止める */
      const left = this.mems(); if (!left.length) { await this.wipe(); return { wiped: 1 }; }
      if (!left.some(x => x.owner)) this.sql.exec('UPDATE mem SET owner=1 WHERE mid=?', left[0].mid);
      this.tell({ mem: 1 }); return {};
    }
    if (act === 'wipe') { if (!me.owner) ng('owner', 403); for (const x of this.mems()) this.cut(x.mid); await this.wipe(); return { wiped: 1 }; }
    ng('act', 404);
  }); }
  async wipe() { await this.ctx.storage.deleteAll(); this.tables(); this.setMeta('made', 1); /* 同じ番号の輪を他人が作り直せないように印だけ残す */ }

  async fetch(req) {
    const p = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(x => x.trim());
    let me; try { if (p[0] !== 'bootin') ng('auth', 401); me = await this.who(p[1]); } catch { return new Response('auth', { status: 401 }); }
    if (this.ctx.getWebSockets(me.mid).length >= 5) return new Response('toomany', { status: 429 });
    const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s, [me.mid]);
    return new Response(null, { status: 101, webSocket: c, headers: { 'Sec-WebSocket-Protocol': 'bootin' } });
  }
  webSocketMessage() { /* 書き込みは call だけ。ここは知らせを送るだけ */ }
  webSocketClose(ws) { try { ws.close(); } catch {} }
}
