// ============================================================
//  DUAS HERDADES (16/12) — liga a 2ª (Herdade do Rio) ao jogo. O contexto (HDM, hdUsa, hdEm) está em js/herdade.js.
//  Regra: cada mensagem de um jogador roda no contexto da herdade em que ele está (dentro da cerca, num prédio dela,
//  ou da qual ele é dono/sócio; senão a mais perto). Os relógios e os desenhos da herdade rodam uma vez para cada uma.
//  O servidor marca com hdi as mensagens 'hd…' mandadas no contexto da 2ª; o cliente processa cada uma no contexto certo.
//  Herança: a 2ª vai para o segundo jogador que completar a Travessia (a 1ª já tendo dono), de graça, como a 1ª.
// ============================================================
function hdQual(x, y, quem) {   /* em qual herdade fica (x, y); quem = jogador (servidor) para cair na dele quando estiver longe */
  if (typeof BUILDINGS === 'undefined') return 0;
  for (let i = 0; i < HDM.n; i++) if (hdEm(i, () => hdOk() && hdDentro(x, y))) return i;
  if (quem) { const bi = (quem.fl || 0) ? quem.fb : (typeof tileAt === 'function' && WORLD.bld ? WORLD.bld[tileAt(x, y)] : -1), b = bi >= 0 ? BUILDINGS[bi] : null; if (b && (b.hd || b.hdAla || b.hdSub === 'porao')) return b.hdI | 0;
    if (typeof S !== 'undefined' && S.estate && typeof hdMembro === 'function') for (let i = 0; i < HDM.n; i++) if (hdEm(i, () => { const H = hdRec(); return !!H && !!H.dono && hdMembro(quem, H); })) return i;
    for (let i = 0; i < HDM.n; i++) if (hdEm(i, () => { const E = typeof hd6Rec === 'function' && hdRec() ? hd6Rec() : null; if (!E || !E.puxa) return false; const q = Object.values(S.players).find(z => estOwner(z) === E.puxa); return !!q && Math.hypot(q.x - x, q.y - y) < 6; })) return i;   /* perto de quem puxa a carroça de uma herdade (carona) */
    return 0; }
  let best = 0, bd = 1e9; for (let i = 0; i < HDM.n; i++) { const [px, py] = HDM.cfg[i].hd.porta, d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = i; } } return best; }
/* a ligação do jogador com uma herdade (dono, sócio ou carta a caminho) */
function hdLigado(p, i) { return hdEm(i, () => { const H = typeof S !== 'undefined' && S.estate ? hdRec() : null; if (!H) return false; const k = estOwner(p); return H.dono === k || H.carta === k || (typeof hdMembro === 'function' && !!H.dono && hdMembro(p, H)); }); }
const hdOutra = (p, i) => { for (let j = 0; j < HDM.n; j++) if (j !== i && hdLigado(p, j)) return true; return false; };

/* ---- terreno da 2ª (o da 1ª roda quando js/herdade.js carrega) ---- */
try { if (typeof WORLD !== 'undefined' && WORLD.ground && typeof hdTerreno === 'function') hdEm(1, () => hdTerreno()); } catch (e) { console.warn('herdade2 terreno', e); }

/* ---- servidor ---- */
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  /* a carga do mundo aplica as duas */
  if (typeof estateLoad === 'function') Nae.gancho('estateLoad', 'herdade2.carga', function (next, ...a) { const E = next(...a); try { if (E && S.hdApplied2 !== E && typeof WORLD !== 'undefined') { S.hdApplied2 = E; hdEm(1, () => { if (hdOk()) hdApply(); }); } } catch (e) { console.warn('herdade2', e); } return E; }, 35851);
  /* cada mensagem roda no contexto da herdade do jogador */
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'herdade2.contexto', function (next, from, m) { const p = S.players && S.players[from]; if (!p || p.x == null) return next(from, m); const i = hdQual(p.x, p.y, p); return hdEm(i, () => next(from, m)); }, 99990);
  /* a carta: a 1ª primeiro; a 2ª só depois que a 1ª tiver dono; ninguém recebe as duas */
  if (typeof hdApto === 'function') Nae.gancho('hdApto', 'herdade2.apto', function (next, p) { if (hdOutra(p, HDM.i)) return false; return next(p); }, 100);
  if (typeof hdCartaCheck === 'function') Nae.gancho('hdCartaCheck', 'herdade2.carta', function (next) { const r = hdEm(0, () => next()); if (hdEm(0, () => { const H = hdRec(); return !!H && !!H.dono; })) hdEm(1, () => next()); return r; }, 100);
  if (typeof hdCartaPara === 'function') Nae.gancho('hdCartaPara', 'herdade2.cartapara', function (next, p) { for (let i = 0; i < HDM.n; i++) { if (hdOutra(p, i)) continue; if (i > 0 && !hdEm(0, () => { const H = hdRec(); return !!H && !!H.dono; })) break; if (hdEm(i, () => next(p))) return true; } return false; }, 100);
  /* o servidor marca as mensagens da 2ª para o cliente saber de qual herdade elas são */
  Nae.depois(() => { if (typeof Net === 'undefined' || Net._hdi) return; Net._hdi = 1; const marca = m => (HDM.i && m && typeof m.t === 'string' && m.t.slice(0, 2) === 'hd' && m.hdi == null) ? Object.assign({ hdi: HDM.i }, m) : m;
    for (const k of ['toOne', 'toAll', 'toOthers']) { const f = Net[k]; if (typeof f !== 'function') continue; Net[k] = function (...a) { const j = k === 'toAll' ? 0 : 1; if (a.length > j) a[j] = marca(a[j]); return f.apply(this, a); }; } }); }

/* ---- os relógios e os desenhos rodam para cada herdade: as entradas da 1ª ganham uma volta extra na 2ª ---- */
const HDM_EXTRA = { estateTick: ['herdade.tick', 'baus.terreno'], estSignItems: ['herdade.animais', 'herdade4.esteira', 'herdade7.planta', 'herdade7.portoes', 'herdade6.carroca', 'lista28.corpos', 'lista28.linha'] };
const HDM_HELLO = ['herdade.msgs', 'herdade5.bau', 'herdade9.ola', 'herdade6.ola'];
if (typeof Nae !== 'undefined') Nae.depois(() => {
  const nada = () => undefined;
  for (const alvo in HDM_EXTRA) { const r = Nae.G[alvo], desenho = alvo === 'estSignItems'; if (!r) continue; for (const e of r.lista) if (HDM_EXTRA[alvo].includes(e.nome) && !e._hdm) { const f0 = e.fn; e._hdm = 1;
    e.fn = function (next, ...a) { const base = HDM.i, res = hdEm(base, () => f0.call(this, next, ...a)); for (let i = 0; i < HDM.n; i++) if (i !== base) try { if (desenho && hdLongeCli(i)) continue; hdEm(i, () => f0.call(this, nada, ...a)); } catch (er) { console.warn('herdade2 ' + e.nome, er); } return res; }; } r.comp = null; }
  /* ao entrar no jogo, o cliente recebe o estado das duas */
  const r = Nae.G.hostOnClient; if (r) { for (const e of r.lista) if (HDM_HELLO.includes(e.nome) && !e._hdm) { const f0 = e.fn; e._hdm = 1;
    e.fn = function (next, from, m) { const res = f0.call(this, next, from, m); if (m && m.t === 'hello') { const base = HDM.i; for (let i = 0; i < HDM.n; i++) if (i !== base) try { hdEm(i, () => f0.call(this, () => undefined, from, m)); } catch (er) { console.warn('herdade2 ' + e.nome, er); } } return res; }; } r.comp = null; }
  /* a paz dentro da cerca vale nas duas */
  const rd = Nae.G.damagePlayer; if (rd) { for (const e of rd.lista) if (e.nome === 'herdade.paz' && !e._hdm) { const f0 = e.fn; e._hdm = 1; e.fn = function (next, p, ...a) { return hdEm(p && p.x != null ? hdQual(p.x, p.y) : 0, () => f0.call(this, next, p, ...a)); }; } rd.comp = null; }
});

/* ---- cliente: o contexto segue o herói; as mensagens da herdade rodam no contexto delas ---- */
if (typeof G !== 'undefined' && typeof Nae !== 'undefined' && typeof document !== 'undefined') {
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'herdade2.contexto', function (next, m, now) { if (m && typeof m.t === 'string' && m.t.slice(0, 2) === 'hd') return hdEm(m.hdi | 0, () => next(m, now)); return next(m, now); }, 99990);
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'herdade2.contexto', function (next, items, ox, oy) { try { const me = G.me; if (me && me.x != null) hdUsa(hdQualCli(me)); } catch (e) { } return next(items, ox, oy); }, 99990); }
function hdLongeCli(i) { const me = typeof G !== 'undefined' && G ? G.me : null; if (!me || me.x == null) return false; const c = HDM.cfg[i].hd.porta; return Math.abs(me.x - c[0]) > 130 || Math.abs(me.y - c[1]) > 130; }
const HDQ_C = { t: 0, x: -1, y: -1, f: -9, v: 0 };
function hdQualCli(me) { const C = HDQ_C, t = typeof performance !== 'undefined' ? performance.now() : Date.now(), x = Math.floor(me.x), y = Math.floor(me.y), f = (me.fl || 0) * 1000 + (me.fb | 0); if (t - C.t < 330 && t >= C.t && C.x === x && C.y === y && C.f === f) return C.v; C.t = t; C.x = x; C.y = y; C.f = f; return C.v = hdQualCli0(me); }
function hdQualCli0(me) { const bi = (me.fl || 0) ? me.fb : (WORLD.bld ? WORLD.bld[tileAt(me.x, me.y)] : -1), b = bi >= 0 ? BUILDINGS[bi] : null; if (b && (b.hd || b.hdAla || b.hdSub === 'porao')) return b.hdI | 0;
  for (let i = 0; i < HDM.n; i++) if (hdEm(i, () => hdOk() && hdDentro(me.x, me.y))) return i;
  let best = 0, bd = 1e9; for (let i = 0; i < HDM.n; i++) { const [px, py] = HDM.cfg[i].hd.porta, d = Math.hypot(me.x - px, me.y - py), meu = hdEm(i, () => G.hd && G.hd.eu); if (meu && d < 140) return i; if (d < bd) { bd = d; best = i; } } return best; }

/* ---- empregados domésticos da herdade: o relógio deles roda nas duas; quem anda pelo terreno usa as regras da herdade em que está ---- */
if (typeof Nae !== 'undefined' && typeof hd12Tick === 'function') Nae.gancho('hd12Tick', 'herdade2.dom', function (next, now) { for (let i = 0; i < HDM.n; i++) hdEm(i, () => next(now)); }, 100);
if (typeof Nae !== 'undefined' && typeof npcWalk === 'function') Nae.gancho('npcWalk', 'herdade2.dom', function (next, n, ...a) { if (!n || n.hdDom == null) return next(n, ...a); return hdEm(typeof n.id === 'string' && n.id.indexOf('hddomr') === 0 ? 1 : 0, () => next(n, ...a)); }, 35885);
/* ---- cuidador de cavalos e ordens dos domésticos: cada doméstico trabalha no contexto da herdade dele ---- */
if (typeof empNpcTick === 'function' && typeof S !== 'undefined') { const _enH2 = empNpcTick; empNpcTick = function (n, ...a) { if (n && n.hdDom != null) return hdEm(typeof n.id === 'string' && n.id.indexOf('hddomr') === 0 ? 1 : 0, () => _enH2.call(this, n, ...a)); return _enH2.call(this, n, ...a); }; }
/* ---- carroça da herdade: os cavalos atrelados seguem a carroça das duas ---- */
HDM_EXTRA.cvTick = ['lista26.atrelados'];
if (typeof Nae !== 'undefined') Nae.depois(() => { const r = Nae.G.cvTick; if (!r) return; for (const e of r.lista) if (e.nome === 'lista26.atrelados' && !e._hdm) { const f0 = e.fn; e._hdm = 1; e.fn = function (next, ...a) { const base = HDM.i, res = hdEm(base, () => f0.call(this, next, ...a)); for (let i = 0; i < HDM.n; i++) if (i !== base) try { hdEm(i, () => f0.call(this, () => undefined, ...a)); } catch (er) { console.warn('herdade2 carroça', er); } return res; }; } r.comp = null; });
