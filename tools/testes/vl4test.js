const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: require('./_sorteio')(+process.env.SEMENTE || 12345), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','afeto','afeto2','termas2','veludo4','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  vlClosed = () => null; SIMCLK.real = getT(); SIMCLK.base = getT(); SIMCLK.rate = 1; SIMCLK.paused = true; H = 15; velTick(getT() + 1000); step(10);
  const last = id => (sent.filter(m => m._to === id && m.t === 'err').slice(-1)[0] || {}).text || '';
  const c = mk('Cliente', ...L2W(5.2, 8.6)); c.gold = 1000; const mi = S.npcs.vl_mirela; c.x = mi.x + 1; c.y = mi.y;
  hostOnClient('Cliente', { t: 'vel', a: 'booth', c: 0 }); ok(vlMine(c) === 0, 'reservado alugado as 15h (antes das 21h): ' + vlMine(c) + ' ' + last('Cliente'));
  const s0 = vlSeatOf(0, 0), S0 = WORLD.seats[s0]; c.x = S0.x + 0.3; c.y = S0.y; hostOnClient('Cliente', { t: 'sit', on: 1, s: s0 }); step(25); ok(c.sit, 'sentado no reservado antes das 21h'); ok(!sent.some(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id), 'a moca nao vem na hora'); { let q = 0; for (; q < 1400 && !sent.some(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id); q++) step(1); ok(q > 300, 'ela vem depois de ' + (q / 10 + 2.5).toFixed(0) + ' s sentado'); }
  out.push('info moças ' + vl4Girls().map(T => { const n = S.npcs[T.id]; return T.id + ':' + (n ? [n.fl, !!vl4Busy(T.id)].join('/') : 'X'); }).join(' ') + ' sit ' + c.sit + ' seat ' + JSON.stringify(vl4BoothSeat(c) && vl4BoothSeat(c).vb) + ' own ' + JSON.stringify(vlBooths().own) + ' key ' + estOwner(c)); let off = sent.filter(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id).slice(-1)[0]; ok(off && S.vlOffer[off.id] && S.vlOffer[off.id].who === 'Cliente', 'uma moca vem oferecer companhia: ' + (off && off.name));
  if (!off) { console.log(out.join(String.fromCharCode(10))); return; } const g1 = off.id; hostOnClient('Cliente', { t: 'vel', a: 'drink', id: g1, ok: 0 }); ok(!S.vlOffer[g1] && c.vlDecl[g1] > getT(), 'recusar: ela nao volta logo');
  step(25); off = sent.filter(m => m._to === 'Cliente' && m.t === 'vloffer' && m.id).slice(-1)[0]; ok(off && off.id !== g1, 'outra moca livre vem: ' + off.name);
  const g = off.id, gold0 = c.gold; hostOnClient('Cliente', { t: 'vel', a: 'drink', id: g, ok: 1 }); ok(c.gold === gold0 - 20 && S.vlTable[g] && S.vlTable[g].who === 'Cliente', 'paga a bebida (20) e ela fica na mesa');
  vlBooths().own[0] = estOwner(c); step(40); const n = S.npcs[g]; ok(!c.aff && sent.some(m => m.t === 'anim' && m.id === g && m.a === 'talk'), 'primeiro ela conversa'); for (let q = 0; q < 900 && !c.aff; q++) { vlBooths().own[0] = estOwner(c); step(1); } ok(c.aff && c.aff.w === g && c.aff.k === 'sHand', 'depois da conversa, maos dadas: ' + (c.aff && c.aff.k)); ok(n.sitting && Math.hypot(n.x - WORLD.seats[S.vlTable[g].seat].x, n.y - WORLD.seats[S.vlTable[g].seat].y) < 0.06, 'ela senta no reservado');
  const ks = []; for (let q = 0; q < 900; q++) { vlBooths().own[0] = estOwner(c); S.vlTable[g] && (S.vlTable[g].until = getT() + 60000); step(5); if (c.aff && ks[ks.length - 1] !== c.aff.k) ks.push(c.aff.k); } ok(ks.join(',').startsWith('sHand,sLean,sHug,sKissF2,sKiss,sLap'), 'o clima sobe aos poucos: ' + ks.join(','));
  /* subir ao quarto */
  hostOnClient('Cliente', { t: 'vel', a: 'company', id: g }); ok((S.vlEsc || {})[g] && c.aff && c.aff.k === 'hand' && !c.aff.lead && !c.sit, 'ela pega pela mao: ' + last('Cliente'));
  ok(!sent.some(m => m._to === 'Cliente' && m.t === 'velfx' && m.k === 'fade'), 'sem tela escura');
  let up = false; for (let q = 0; q < 400 && !up; q++) { step(1); c.x = n.x - AFF_SR[0] * 0.45; c.y = n.y - AFF_SR[1] * 0.45; c.lastMv = getT(); if ((c.fl || 0) > 0) up = true; } ok(up && n.fl === c.fl, 'chegam ao elevador e sobem ao ' + c.fl + 'o andar');
  let bedMsg = null; for (let q = 0; q < 400 && !bedMsg; q++) { step(1); if (n.fl === c.fl) { c.x = n.x - AFF_SR[0] * 0.45; c.y = n.y - AFF_SR[1] * 0.45; } bedMsg = sent.find(m => m._to === 'Cliente' && m.t === 'vlbed'); } ok(!!bedMsg, 'ela leva ate a cama do quarto ' + (c.vlVisit || {}).k);
  if (bedMsg) hostOnClient('Cliente', { t: 'sleep', on: 1, b: bedMsg.b }); step(10); ok(bedMsg && c.sleep === bedMsg.b && c.aff && c.aff.k === 'bHold' && c.aff.w === g, 'deitados abracados (sem fade)');
  step(200); hostOnClient('Cliente', { t: 'sleep', on: 0 }); step(5); ok(c.buffs.rested > getT(), 'ao levantar: Bem descansado');
  ok((S.vlAway || {})[g] && S.vlAway[g].who === 'Cliente' && n.fl === c.fl, 'ela fica no quarto');
  /* clientes NPC */
  H = 22; for (let q = 0; q < 40 && !vlGuestBooths().length; q++) SIMCLK.base += ESTATE_DAY_MS; S.vlTable = {}; S.vlAway = {}; S.vlEsc = {}; c.fl = 0; c.fb = -1; c.x = 0; c.y = 0; step(20); out.push('info convidados ' + Object.keys(S.npcs).filter(k => /^vl_g/.test(k)).join(',')); step(60);
  const nt = Object.entries(S.vlTable).find(([k, T]) => T.npc); ok(nt, 'uma moca senta com um cliente NPC: ' + (nt && nt[1].who));
  for (let q = 0; q < 900 && !sent.some(m => m.t === 'affnn' && m.l.length); q++) step(1); ok(sent.some(m => m.t === 'affnn' && m.l.length), 'o par NPC vai para os clientes desenharem (depois da conversa)');
  { const [gid, T] = Object.entries(S.vlTable).find(([k, X]) => X.npc) || []; if (gid) { const R0 = Math.random; Math.random = () => 0.01; T.until = 0; T.k = null; T.next = 0; step(12); Math.random = R0; const E = S.vlEsc && S.vlEsc[gid]; ok(E && E.npc, 'a moca sobe com o cliente NPC, de maos dadas');
    ok(sent.some(m => m.t === 'affnn' && m.l.some(x => x[2] === 'hand')), 'maos dadas NPC vao para os clientes'); const cli = S.npcs[T.who]; for (let q = 0; q < 300 && S.vlEsc[gid]; q++) step(1); ok(cli.fl === 1 && S.vlAway[gid] && S.vlAway[gid].fl === 1, 'os dois chegam ao quarto do 1o andar'); } }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
