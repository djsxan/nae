// ============================================================
//  REDE — conexão direta entre navegadores (PeerJS / WebRTC).
//  Quem cria a sala é o "anfitrião": ele simula o mundo.
//  Cada jogador abre 2 canais com o anfitrião:
//   - "rel":  confiável e em ordem (eventos: dano, chat, compras)
//   - "fast": sem ordem (posições 10x por segundo; se um pacote
//             atrasar, o próximo já substitui — evita "engasgos")
// ============================================================
const Net = {
  PREFIX: 'nae-v1-',
  SLOTS: 20, infoFn: null,       // vagas fixas S1..S20: a tela inicial procura reinos abertos nelas
  peer: null, isHost: false, offline: false, myId: null, room: null,
  // servidores de conexão: STUN do Google e TURN do ExpressTURN (plano grátis, 1000 GB/mês) para quando a rede bloqueia a
  // conexão direta. Usuário e senha ficam visíveis para quem joga (o navegador precisa deles); se alguém abusar, troque no
  // painel do ExpressTURN (Refresh Username, Password) e atualize aqui. O Open Relay antigo não responde mais.
  ICE: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' },
    { urls: ['turn:free.expressturn.com:3478', 'turn:free.expressturn.com:3478?transport=tcp'], username: '000000002111275428', credential: 'dhaEfmGmb32YwDLrF5+P1+FYLmA=' }] },
  opts(debug) { return { debug, config: this.ICE }; },
  // TURN da Cloudflare: o Worker (tools/turn-worker) entrega credenciais temporárias. Vazio = usa a lista ICE acima.
  TURN_URL: '',
  iceExp: 0,   /* validade das credenciais em uso (ms) */
  withIce(cb) {
    if (!this.TURN_URL || typeof fetch !== 'function' || this.iceExp > Date.now()) { cb(); return; }
    const use = (list, exp) => { this.ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }].concat(list) }; this.iceExp = exp; };
    try { const c = JSON.parse(sessionStorage.getItem('nae-ice') || 'null'); if (c && c.exp > Date.now() && c.list && c.list.length) { use(c.list, c.exp); cb(); return; } } catch (e) { }
    let fim = false; const done = () => { if (fim) return; fim = true; cb(); };
    const falhou = msg => { console.warn('TURN: ' + msg + '; seguindo sem ele'); this.iceExp = Date.now() + 300000; done(); };   /* sem Worker: usa a lista atual e só tenta de novo daqui a 5 min */
    const tmo = setTimeout(() => falhou('o Worker não respondeu a tempo'), 4000);
    fetch(this.TURN_URL, { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))).then(j => {
      if (j && j.iceServers && j.iceServers.length) { const exp = Date.now() + Math.max(60, (j.ttl || 3600) - 600) * 1000; use(j.iceServers, exp); try { sessionStorage.setItem('nae-ice', JSON.stringify({ list: j.iceServers, exp })); } catch (e) { } }
      clearTimeout(tmo); done(); }).catch(e => { clearTimeout(tmo); falhou('sem credenciais do Worker (' + e.message + ')'); });
  },
  // derruba a conexão atual (para tentar de novo ou virar anfitrião)
  reset() { try { if (this.peer) this.peer.destroy(); } catch (e) { } this.peer = null; this.rel = {}; this.fast = {}; this.hostRel = null; this.hostFast = null; this.isHost = false; },
  rel: {}, fast: {},          // (anfitrião) conexões por jogador
  hostRel: null, hostFast: null,

  onServer: null,       // (msg)          mensagem do anfitrião para este jogador
  onClient: null,       // (fromId, msg)  (só no anfitrião) mensagem de um jogador
  onPeerLeave: null,    // (id)
  onDisconnected: null, // ()

  host(room, cb) { this.withIce(() => this.hostNow(room, cb)); },
  hostNow(room, cb) {
    this.isHost = true; this.room = room;
    if (typeof Peer === 'undefined') { this.goOffline(); cb(null); return; }
    let opened = false;
    const peer = new Peer(this.PREFIX + room, this.opts(1));
    this.peer = peer;
    peer.on('open', id => { opened = true; this.myId = id; cb(null); });
    peer.on('connection', conn => {
      if (conn.label === 'info') { conn.on('open', () => { try { conn.send(this.infoFn ? this.infoFn() : {}); } catch (e) { } setTimeout(() => { try { conn.close(); } catch (e) { } }, 1500); }); return; }
      const who = conn.peer, isFast = conn.label === 'fast';
      (isFast ? this.fast : this.rel)[who] = conn;
      conn.on('data', d => this.onClient(who, d));
      if (isFast) { conn.on('close', () => { delete this.fast[who]; }); return; }
      const gone = () => {
        if (!this.rel[who]) return;
        delete this.rel[who]; delete this.fast[who];
        if (this.onPeerLeave) this.onPeerLeave(who);
      };
      conn.on('close', gone); conn.on('error', e => { if (!conn.open) gone(); else console.warn('PeerJS (jogador ' + who + '):', e); });   /* erro passageiro com o canal ainda aberto não derruba o jogador */
    });
    peer.on('disconnected', () => { if (!peer.destroyed) try { peer.reconnect(); } catch (e) { } });
    peer.on('error', err => { if (!opened) { peer.destroy(); cb(err); } else console.warn('PeerJS:', err); });
    const keep = setInterval(() => { if (peer.destroyed || this.peer !== peer) { clearInterval(keep); return; } if (peer.disconnected) try { peer.reconnect(); } catch (e) { } }, 5000);   /* volta ao catálogo para quem precisa reconectar */
  },

  // procura reinos abertos nas vagas fixas (sem servidor de lista)
  scan(cb) { this.withIce(() => this.scanNow(cb)); },
  scanNow(cb) {
    if (typeof Peer === 'undefined') { cb([]); return; }
    const found = [], peer = new Peer(this.opts(0)), vistas = new Set();   /* vagas já resolvidas. O servidor de encontro pode avisar duas ou três vezes que a mesma está vazia: contar avisos encerrava a busca antes de o reino responder (v1.432.1) */
    let done = false, abriu = false;
    const finish = () => { if (done) return; done = true; try { peer.destroy(); } catch (e) { } cb(found.sort((a, b) => a.slot - b.slot)); };
    const tick = i => { vistas.add(i); if (vistas.size >= this.SLOTS) finish(); };
    const pergunta = i => { const c = peer.connect(this.PREFIX + 'S' + i, { label: 'info', reliable: true, serialization: 'json' }); if (!c) return;
      c.on('data', d => { if (done || vistas.has(i)) return; found.push(Object.assign({ slot: i, code: 'S' + i }, d)); tick(i); });
      c.on('error', () => { }); };   /* a conexão falhou, mas a vaga existe: fica para a segunda pergunta */
    peer.on('open', () => {
      if (abriu) return; abriu = true;
      for (let i = 1; i <= this.SLOTS; i++) pergunta(i);
      setTimeout(() => { if (done) return; try { if (peer.disconnected) return; for (let i = 1; i <= this.SLOTS; i++) if (!vistas.has(i)) pergunta(i); } catch (e) { } }, 4000);   /* quem ficou mudo: pergunta de novo */
      setTimeout(finish, 12000);
    });
    peer.on('error', err => {
      if (err && err.type === 'peer-unavailable') { const m = /S(\d+)\s*$/.exec(err.message || ''); if (m) tick(+m[1]); }
      else if (!abriu) finish(); });   /* depois de aberto, a queda do servidor de encontro não desfaz as conexões em andamento */
  },

  goOffline() { this.offline = true; this.isHost = true; this.myId = 'local'; },

  join(room, cb) { this.withIce(() => this.joinNow(room, cb)); },
  joinNow(room, cb) {
    this.isHost = false; this.room = room;
    if (typeof Peer === 'undefined') { cb({ type: 'no-peerjs' }); return; }
    let done = false;
    const finish = err => { if (done) return; done = true; cb(err); };
    const peer = new Peer(this.opts(1));
    this.peer = peer;
    peer.on('open', id => {
      this.myId = id;
      const rel = peer.connect(this.PREFIX + room, { label: 'rel', reliable: true, serialization: 'json' });
      this.hostRel = rel;
      const timer = setTimeout(() => finish({ type: 'timeout' }), 15000);
      rel.on('open', () => {
        clearTimeout(timer);
        const fast = peer.connect(this.PREFIX + room, { label: 'fast', reliable: false, serialization: 'json' });
        fast.on('open', () => { this.hostFast = fast; });
        fast.on('data', d => this.onServer(d));
        finish(null);
      });
      rel.on('data', d => this.onServer(d));
      rel.on('close', () => { if (done && this.peer === peer && this.onDisconnected) this.onDisconnected(); });
      rel.on('error', e => { if (rel.open) { console.warn('PeerJS:', e); return; } if (done && this.peer === peer && this.onDisconnected) this.onDisconnected(); });
    });
    peer.on('error', err => { if (!done) { peer.destroy(); finish(err); } else console.warn('PeerJS:', err); });
    peer.on('disconnected', () => { if (!peer.destroyed && done) try { peer.reconnect(); } catch (e) { } });
  },

  // jogador -> anfitrião (fast = posição; pode perder/chegar fora de ordem)
  send(msg, fast) {
    if (this.isHost) { this.onClient(this.myId, msg); return; }
    const c = fast && this.hostFast && this.hostFast.open ? this.hostFast : this.hostRel;
    if (c && c.open) c.send(msg);
  },

  // anfitrião -> um jogador
  toOne(id, msg, fast) {
    if (id === this.myId) { this.onServer(msg); return; }
    const c = (fast && this.fast[id] && this.fast[id].open) ? this.fast[id] : this.rel[id];
    if (c && c.open) c.send(msg);
  },
  // anfitrião -> todos
  toAll(msg) {
    for (const id in this.rel) { const c = this.rel[id]; if (c.open) c.send(msg); }
    this.onServer(msg);
  },
  toOthers(msg, exceptId) {
    for (const id in this.rel) { if (id === exceptId) continue; const c = this.rel[id]; if (c.open) c.send(msg); }
    if (exceptId !== this.myId) this.onServer(msg);
  },
};
