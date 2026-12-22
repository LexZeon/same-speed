// 🟢 HOW IT WORKS: Players exchange race data directly. PeerJS and its public server help the browsers find each other,
// 🟣 BEGINNER TIP: PeerJS is loaded only when someone creates or joins a room; keep solo play independent of networking.
// 🔴 DEBUG: The host assigns player slots and relays messages. When a room fails, inspect connection events and slot membership first.

const PEER_LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const PEER_HASH = 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const ROOM = 'same-speed-', LETTERS = 'ABCDEFGHJKMNPQRTUVWXY';

let peerLib;
const loadPeer = () => peerLib ||= new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = PEER_LIB; s.integrity = PEER_HASH; s.crossOrigin = 'anonymous'; s.onload = ok;
  s.onerror = () => { peerLib = null; s.remove(); fail(Error('Could not load the online part. Check your connection and try again.')); };
  document.head.append(s);
});

class Room {
  // on(event, data) hears: open, players, start, pos, finish, error
  constructor(on) { this.on = on; this.links = new Map(); this.players = [0]; this.slot = 0; this.racing = false; }

  async host() {
    await loadPeer(); if (this.closed) return;
    this.isHost = true;
    this.code = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => LETTERS[n % LETTERS.length]).join('');
    this.peer = new Peer(ROOM + this.code);
    this.peer.on('open', () => this.on('open'));
    this.peer.on('connection', link => link.on('open', () => this.welcome(link)));
    this.watch();
  }
  async join(code) {
    await loadPeer(); if (this.closed) return;
    this.code = code; this.peer = new Peer(); this.watch();
    this.timer = setTimeout(() => this.fail('No answer from that room. It may be closed, or one of your networks blocks direct connections.'), 15000);
    this.peer.on('open', () => {
      const link = this.up = this.peer.connect(ROOM + code, { reliable: true });
      link.on('data', m => this.hear(m));
      link.on('close', () => this.fail('The host left, so the room is closed.'));
    });
  }
  watch() {
    this.peer.on('error', e => {
      if (e.type === 'unavailable-id') { this.peer.destroy(); return this.host(); }
      if (e.type === 'peer-unavailable') return this.fail('There is no open room with that code.');
      if (!this.isHost || !this.links.size) this.fail('Could not reach the server that connects players. Try again in a minute.');
    });
    this.peer.on('disconnected', () => { if (!this.closed && this.isHost && !this.peer.destroyed) setTimeout(() => !this.closed && !this.peer.destroyed && this.peer.reconnect(), 1500); });
  }

  welcome(link) {
    const slot = [1, 2, 3].find(s => !this.links.has(s));
    if (!slot || this.racing) { link.send({ t: 'no', why: slot ? 'That race has already started. Ask the host to let you in after it.' : 'That room is full.' }); setTimeout(() => link.close(), 500); return; }
    this.links.set(slot, link);
    link.on('data', m => { if (m && (m.t === 'pos' || m.t === 'finish')) { const msg = { ...m, s: slot }; this.hear(msg); this.tell(msg, slot); } });
    link.on('close', () => { if (this.links.get(slot) === link) { this.links.delete(slot); this.share(); } });
    link.send({ t: 'hi', s: slot }); this.share();
  }
  share() { this.players = [0, ...this.links.keys()].sort(); this.tell({ t: 'players', list: this.players }); this.on('players'); }
  tell(m, except) { for (const [slot, link] of this.links) if (slot !== except && link.open) link.send(m); }

  start() { this.racing = true; this.tell({ t: 'start' }); this.on('start'); }
  send(m) { m.s = this.slot; if (this.isHost) this.tell(m); else if (this.up?.open) this.up.send(m); }

  hear(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hi') { clearTimeout(this.timer); this.slot = clamp(m.s | 0, 1, 3); this.on('open'); }
    else if (m.t === 'no') this.fail(m.why === 'That room is full.' ? m.why : 'That race has already started. Ask the host to let you in after it.');
    else if (m.t === 'players' && Array.isArray(m.list)) { this.players = m.list.map(Number).filter(s => s >= 0 && s <= 3); this.on('players'); }
    else if (m.t === 'start') this.on('start');
    else if (m.t === 'pos' || m.t === 'finish') {
      const n = [m.m, m.x, m.y, m.r].map(Number); if (n.some(v => !Number.isFinite(v)) || !this.players.includes(m.s)) return;
      this.on(m.t, { s: m.s, m: n[0], x: n[1], y: n[2], r: n[3], d: !!m.d });
    }
  }
  fail(text) { if (!this.closed) { this.close(); this.on('error', text); } }
  close() { this.closed = true; clearTimeout(this.timer); this.peer?.destroy(); }
}
