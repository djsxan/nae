const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 14; empHour = () => HR; const rnd = Math.random; step(40); const U = sucRec(), S0 = sgRec(), H = hRec(), ts = throneSeat();
  const setup = () => { const reb = sucLine()[0].slice(2); for (const h of HOUSES) if (sucRec().king !== 'h:' + h.id) { H.st[h.id].crown = 20; H.st[h.id].power = 40; } H.st[reb].power = 85; H.st[reb].crown = -10; S0.next = 0; U.stage = 'done'; return reb; };
  ok(!sgRebelNow(), 'com o Alaric como herdeiro, ninguem se rebela');
  U.alive.alaric = 0; U.alive.corwyn = 0; U.alive.lyra = 0; const reb = setup(); const R = sgRebelNow(); ok(R && R.troop === reb, 'a ' + HOUSE_BY[reb].n + ' (poder 85) passa da coroa');
  const p = mk('Kael', ts.x + 2, ts.y + 6); Math.random = () => 0.01; S.sgH = -1; step(5); Math.random = rnd; ok(S0.on && S.npcs.k_king.sgKing, 'sem aviso, o cerco comecou e o rei luta junto ao trono | ' + last());
  const L0 = sgSoldiers('d').filter(n => !n.sgKing).map(n => n.loyal); ok(L0.length && L0.every(v => v >= 0 && v <= 100), 'lealdade dos soldados da coroa: ' + L0.join(', ') + ' (dc ' + S0.dc + ' abs ' + S0.abstract + ' todos ' + Object.values(S.npcs).filter(n => n.siege).map(n => n.side + (n.yield ? 'Y' : '') + (n.downed ? 'D' : '') + (n.dead ? 'X' : '')).join('') + ')');
  step(20); const rs = sgSoldiers('r').find(n => !n.lead); if (rs) { npcDamage(rs, 5, p); ok(S0.sides[estOwner(p)] === 'd' && !(p.wanted > getT()), 'Kael bateu num rebelde: luta pela coroa, e nao e crime'); }
  /* rendicao: soldados pouco leais e em desvantagem largam as armas */
  S0.t0 = getT() - 31000; for (const n of sgSoldiers('d')) if (!n.sgKing) { n.loyal = 5; n.hp = 99999; } const d0 = sgSoldiers('d').filter(n => !n.sgKing).length; for (let i = 0; i < 4; i++) sgSpawn('r', 40 + i, sgGate());
  step(80); const yielded = Object.values(S.npcs).filter(n => n.siege && n.yield).length; ok(yielded > 0, yielded + ' soldados pouco leais se renderam (de ' + d0 + ') | ' + last());
  /* os rebeldes matam o rei e tomam o poder */
  for (const n of sgSoldiers('d')) if (!n.sgKing) n.dead = true; const L = S.npcs.sg_lead; if (L) L.hp = 99999; const oldName = sucKingName(); p.x = ts.x + 20;
  const kf = step(3000, () => !S0.on); ok(!S0.on && U.king === 'h:' + reb && U.alive.alaric === 0, 'os rebeldes mataram ' + oldName + ' e o lider foi coroado: ' + sucKingName() + ' (' + (kf / 10).toFixed(0) + ' s) | ' + last());
  ok(COURT.some(d => d.id === 'k_qn'), 'a familia rebelde foi para o castelo');
  /* soldados muito leais lutam ate o fim */
  p.murderer = false; p.wanted = 0; p.downed = null; const reb2 = setup(); sgStart(sgRebelNow()); p.x = ts.x + 2; p.y = ts.y + 6; step(15); S0.t0 = getT() - 31000; for (const n of sgSoldiers('d')) if (!n.sgKing) { n.loyal = 100; n.hp = 99999; } for (let i = 0; i < 6; i++) sgSpawn('r', 50 + i, sgGate());
  step(80); ok(!Object.values(S.npcs).some(n => n.siege && n.yield), 'soldados muito leais nao se rendem, mesmo em desvantagem');
  /* o lider cai: acabou */
  const lord2 = HOUSE_BY[reb2].lord, king2 = U.king; const tr = mk('Rui', ts.x + 3, ts.y + 5); S0.sides[estOwner(tr)] = 'r'; if (S.npcs.sg_lead) sgHitSoldier(S.npcs.sg_lead, 99999, null); step(5);
  ok(!S0.on && U.king === king2 && HOUSE_BY[reb2].lord !== lord2 && fhIs(reb2) && H.st[reb2].power === 0 && !tr.murderer, 'o lider ' + lord2 + ' caiu: acabou, o rei continua, a casa dele foi para o exilio, Rui (rebelde) fugiu sem ser preso | ' + last());
  ok(S.npcs.k_king && !S.npcs.k_king.sgKing, 'o rei volta a ser so o rei');
  /* sem jogador: calculado */
  setup(); p.x = ts.x + 90; tr.x += 200; sgStart(sgRebelNow()); step(5); ok(S0.abstract && !Object.values(S.npcs).some(n => n.siege && !n.sgKing), 'sem ninguem perto, a luta vira conta');
  const k4 = step(4000, () => !S0.on); ok(!S0.on, 'o cerco calculado terminou em ' + (k4 / 10).toFixed(0) + ' s | ' + last());
  const cm = S.npcs.k_cmd, q = mk('Lia', cm.x + 1, cm.y); q.fl = cm.fl || 0; q.fb = cm.fb; q.gold = 3500; Math.random = () => 0.9; sgMsg(q, { a: 'bribe' }); Math.random = rnd; ok(S0.bribed && q.gold === 500, 'comandante subornado (3.000)');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
