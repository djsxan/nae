const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: (() => { /* sorteio fixo: o teste não depende da sorte (as moças brindarem no tempo do teste) */ const M = Object.create(null); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; let sd = +(process.env.SEMENTE || 3); M.random = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return M; })(), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','afeto','afeto2','termas2','veludo4','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','afeto3','fe','afeto4'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  SIMCLK.real = getT(); SIMCLK.base = getT(); SIMCLK.rate = 1; SIMCLK.paused = true; vlClosed = () => null; H = 15;
  const last = id => (sent.filter(m => m._to === id && m.t === 'err').slice(-1)[0] || {}).text || '';
  let si = -1; WORLD.seats.forEach((s, i) => { if (si >= 0 || (s.fl || 0)) return; if (WORLD.seats.some((t, k) => k !== i && !(t.fl || 0) && Math.hypot(t.x - s.x, t.y - s.y) > 0.4 && Math.hypot(t.x - s.x, t.y - s.y) < 1.2)) si = i; });
  const S1 = WORLD.seats[si], p = mk('Kael', S1.x + 0.5, S1.y), q = mk('Mira', S1.x + 1, S1.y + 0.3); q.cls = 'archer';
  hostOnClient('Kael', { t: 'sit', on: 1, s: si }); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'sLapMe' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(p.aff && p.aff.k === 'sLapMe' && q.sit, 'Sentar no seu colo (sentados)');
  ok(AFF_CTX.water.includes('wLapK') && AFF_CTX.edge.includes('eLapMe') && AFF_CTX.bed.includes('bLapMeK') && AFF_CTX.seat.includes('sLapMeK'), 'colo em todos os lugares no menu');
  ok(p.feats.intim['p:' + estOwner(q)] === 1 && q.feats.intim['p:' + estOwner(p)] === 1, 'intimidade conta os gestos');
  affEnd(p); hostOnClient('Kael', { t: 'sit', on: 0 }); hostOnClient('Mira', { t: 'sit', on: 0 }); step(60);
  /* casados: Apaixonado mais forte */
  mrRec().m[estOwner(p)] = { kind: 'player', partner: estOwner(q), t: 1 }; mrRec().m[estOwner(q)] = { kind: 'player', partner: estOwner(p), t: 1 };
  let ox = 0, oy = 0; for (let y = 100; y < 160 && !ox; y++) for (let x = 100; x < 160; x++) if ([[0,0],[1,0],[-1,0],[.5,-.5],[-.5,.5]].every(([dx,dy]) => canStandZ(x+dx, y+dy, 0, 0.18, 0, -1))) { ox = x; oy = y; break; } p.x = ox; p.y = oy; q.x = ox + 1; q.y = oy; p.buffs = {}; q.buffs = {}; p.loveM = 0;
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hug' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(p.loveM >= 1.5 && /forte|verdade/.test(sent.filter(m => m._to === 'Kael' && m.t === 'err').map(m => m.text).join(' ')), 'com o conjuge o Apaixonado fica forte (x' + (p.loveM || 0).toFixed(2) + ')');
  affEnd(p); step(60);
  /* cama: dois jogadores conversam */
  const bk = BEDS.findIndex(B => !(B.fl || 0) && !B.apt && !B.vlRoom && !(BUILDINGS[B.bi] && BUILDINGS[B.bi].kind === 'hotel')), BB = BEDS[bk]; p.x = BB.x + 0.5; p.y = BB.y; q.x = BB.x + 1; q.y = BB.y + 0.5;
  hostOnClient('Kael', { t: 'sleep', on: 1, b: bk }); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'bLap' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(p.aff && p.aff.k === 'bLap' && q.sleep === bk, 'colo na cama');
  const r0 = p.buffs.rested || 0; for (let k = 0; k < 6; k++) { setT(getT() + 30000); af4BedTick(getT()); } ok((p.buffs.rested || 0) > r0 && /conversam/.test(last('Kael')), 'conversa na cama entre jogadores: ' + last('Kael'));
  hostOnClient('Mira', { t: 'sleep', on: 0 }); hostOnClient('Kael', { t: 'sleep', on: 0 }); step(5);
  /* Casa de Veludo: tres mocas e a bandeja */
  velTick(getT() + 1000); step(10); const c = mk('Cliente', ...L2W(5.2, 8.6)); c.gold = 2000; const mi = S.npcs.vl_mirela; c.x = mi.x + 1; c.y = mi.y; hostOnClient('Cliente', { t: 'vel', a: 'booth', c: 0 });
  const s0 = vlSeatOf(0, 0), Q0 = WORLD.seats[s0]; c.x = Q0.x + 0.3; c.y = Q0.y; hostOnClient('Cliente', { t: 'sit', on: 1, s: s0 }); step(15); ok(sent.some(m => m._to === 'Cliente' && m.t === 'vlbooth' && m.on), 'sentado no reservado: aparece o botao da bandeja');
  for (let q2 = 0; q2 < 1400 && !sent.some(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id); q2++) step(1); let off = sent.filter(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id).slice(-1)[0]; hostOnClient('Cliente', { t: 'vel', a: 'drink', id: off.id, ok: 1 }); ok(af4Girls(c).length === 1 && c._af4Next > getT(), 'a primeira mocinha senta; a proxima so depois de um tempo');
  hostOnClient('Cliente', { t: 'vel', a: 'tray' }); ok(S.vlTrayRun && S.vlTrayRun.who === 'Cliente' && c.gold < 2000 - 80 - 20 - 100, 'pede a bandeja (150): a Jade vem trazendo');
  for (let q2 = 0; q2 < 600 && !(S.vlTray && S.vlTray.Cliente); q2++) step(1); ok(S.vlTray && S.vlTray.Cliente && sent.some(m => m.t === 'pzfx' && m.k === 'tray'), 'a bandeja chega na mesa (15 min)');
  step(15); const g1 = af4Girls(c)[0]; ok(S.vlTable[g1].until >= S.vlTray.Cliente.until - 1000, 'com a bandeja a moca fica sem pedir bebida');
  for (let q2 = 0; q2 < 1400 && af4Girls(c).length < 2; q2++) { step(1); const o2 = sent.filter(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id && m.id !== g1).slice(-1)[0]; if (o2 && S.vlOffer[o2.id]) hostOnClient('Cliente', { t: 'vel', a: 'drink', id: o2.id, ok: 1 }); } ok(af4Girls(c).length === 2, 'uma segunda moca senta na mesa');
  let danced = false, sips = false; for (let q2 = 0; q2 < 2400 && !danced; q2++) { step(1); if (Object.values(S.vlTable).some(T => T.dance)) danced = true; if (sent.some(m => m.t === 'anim' && m.a === 'cheer')) sips = true; } ok(danced, 'com a bandeja, de vez em quando uma levanta e danca'); ok(sips, 'elas bebem (brindam) em copos');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
