const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: (() => { /* sorteio fixo: o teste não depende mais da sorte da linha de sucessão */ const M = Object.create(null); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; let sd = +(process.env.SEMENTE || 20261128); M.random = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return M; })(), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 11; empHour = () => HR; const nextDay = () => { const d = estDay(); while (estDay() === d) setT(getT() + 5000); step(3); }; step(40);
  const U = sucRec(), C = crownRec(); lnRec(); U.alive.lyra = 0; ok(U.king === 'edric' && sucLine()[0] === 'alaric' && sucLine()[1] === 'corwyn' && sucLine().length >= 7, 'linha: ' + sucLine().map(sucName).join(' > '));
  const pub = infSuccessor().suc; ok(pub && pub.king === 'Rei Edric, o Velho' && pub.line.length === 7, 'aba Casas recebe a linha, legitimidade do rei ' + pub.kl);
  /* dia 20: o irmao volta e o rei pode piorar */
  cpRec().born = estDay() - 18; const rnd = Math.random; Math.random = () => 0.01; nextDay(); Math.random = rnd;
  ok(U.corwynIn && U.stage === 'dying', 'dia ' + sucRealmDay() + ': Corwyn voltou e o rei esta a beira da morte | ' + last(2));
  step(30); const cw = S.npcs.k_corwyn; ok(!!cw, 'Corwyn entrou pelo portao em ' + (cw && cw.x.toFixed(0) + ',' + cw.y.toFixed(0)));
  const [hx, hy] = sucCorwynSpot(); const kc = step(3000, () => dist(cw.x, cw.y, hx, hy) < 0.5); ok(dist(cw.x, cw.y, hx, hy) < 0.5, 'Corwyn chegou a pousada andando em ' + (kc / 10).toFixed(0) + ' s');
  ok(sucLegit('corwyn') >= SUC.buyBase + SUC.buyPerDay, 'Corwyn comprando apoio: legitimidade ' + sucLegit('corwyn'));
  /* jogadores com favor */
  const p = mk('Kael', 0, 0), q = mk('Lia', 0, 0); C.favor[estOwner(p)] = 40; C.favor[estOwner(q)] = 31; C.vow[estOwner(q)] = 1;
  /* a morte: so de manha, depois de 2 dias */
  setT(U.dieAt + 1000); HR = 5.5; step(5); ok(U.stage === 'dying', 'antes das 6h ainda nao'); HR = 6.4; step(5); ok(U.stage === 'death' && !S.npcs.k_king, 'morreu: sino de manha e o trono vazio | ' + last());
  step(20); ok(!S.npcs.k_king, 'o rei morto nao volta');
  HR = 7.1; step(5); const cf = S.npcs.k_coffin; ok(U.stage === 'funeral' && !!cf, 'cortejo: o caixao saiu do castelo');
  step(80); const fol = SUC_FOLLOW.map(id => S.npcs[id]).filter(Boolean), near0 = fol.filter(n => dist(n.x, n.y, cf.x, cf.y) < 4).length; ok(near0 >= 6, near0 + ' de ' + fol.length + ' da corte e da guarda seguem o caixao');
  const [tx, ty] = sucTempleIn(); let jumps = 0, px = cf.x, py = cf.y; const kf = step(4000, () => { if (dist(px, py, cf.x, cf.y) > 2) jumps++; px = cf.x; py = cf.y; return dist(cf.x, cf.y, tx, ty) < 0.6; });
  ok(dist(cf.x, cf.y, tx, ty) < 0.6 && !jumps, 'o caixao chegou a Catedral andando em ' + (kf / 10).toFixed(0) + ' s (saltos ' + jumps + ')');
  ok(fol.filter(n => dist(n.x, n.y, cf.x, cf.y) < 5).length >= 6, 'a corte chegou junto');
  HR = 9.2; step(5); ok(U.stage === 'mourning' && !S.npcs.k_coffin, 'sepultado | ' + last());
  /* coroacao */
  HR = 18.1; step(5); ok(U.stage === 'coronation' && U.king === 'alaric' && !COURT.some(d => d.id === 'k_prince'), 'coroado: ' + sucKingName() + ' | ' + last());
  ok(C.favor[estOwner(p)] === 20 && C.favor[estOwner(q)] === 15 + 10, 'favor caiu pela metade; vassala da coroa ganhou 10 (' + C.favor[estOwner(p)] + ', ' + C.favor[estOwner(q)] + ')');
  step(40); const k = S.npcs.k_king, ts = throneSeat(); ok(k && k.name === 'Rei Alaric Aurenfell' && dist(k.x, k.y, ts.x, ts.y) < 0.6, 'o novo rei esta no trono');
  const b = castleB(), [rx, ry] = localToWorld(b, 9.5, 9); p.x = rx; p.y = ry; p.fl = 0; p.fb = -1; step(5); ok(C.favor[estOwner(p)] === 30, 'Kael estava no salao: +10 de favor');
  const lords = Object.values(S.npcs).filter(n => n.hrole === 'lord'); const kl = step(3500, () => lords.every(n => WORLD.bld[tileAt(n.x, n.y)] === BUILDINGS.indexOf(b))); ok(lords.every(n => WORLD.bld[tileAt(n.x, n.y)] === BUILDINGS.indexOf(b)), 'os cinco lordes vieram a coroacao andando (' + (kl / 10).toFixed(0) + ' s)');
  HR = 19.2; step(5); ok(U.stage === 'done' && C.bad === 0 && C.hp === 100, 'fim da coroacao; o rei novo nao adoece');
  ok(sucLine()[0] === 'corwyn', 'agora o proximo da linha e ' + sucName(sucLine()[0]));
  sucInitCourt(); ok(COURT.find(d => d.id === 'k_king').name === 'Rei Alaric Aurenfell', 'ao reabrir o mundo o rei continua o Alaric');
  ok(sucAge() === 24 && !sucCanSicken(), 'o Alaric tem 24 anos e ainda nao adoece');
  U.since = estDay() - 37 * 3; ok(sucAge() === 61 && sucCanSicken(), 'anos depois: ' + sucAge() + ' anos, ja pode adoecer');
  HR = 11; Math.random = () => 0.01; nextDay(); Math.random = rnd; ok(U.stage === 'dying', 'o Rei Alaric piorou | ' + last());
  setT(U.dieAt + 1000); HR = 6.4; step(5); ok(U.stage === 'death' && U.dead === 'Rei Alaric Aurenfell', 'morreu o Rei Alaric | ' + last()); HR = 7.1; step(5); HR = 9.2; step(5); HR = 18.1; step(5);
  ok(U.king === 'corwyn' && sucKingName() === 'Rei Corwyn Aurenfell' && COURT.find(d => d.id === 'k_king').kind === 'k_corwyn' && !S.npcs.k_corwyn, 'coroado o Rei Corwyn, que deixou a pousada');
  ok(sucAge() >= 58, 'o Corwyn ja chega velho: ' + sucAge() + ' anos');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
