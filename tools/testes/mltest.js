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
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 10; empHour = () => HR; step(40); const U = sucRec(), rnd = Math.random;
  /* seguranças: dois do Kael (jurado à coroa) e um da Lia (jurada à Draemor, que se rebela) */
  const p = mk('Kael', CENTER, CENTER + 8), k = estOwner(p), q = mk('Lia', CENTER + 2, CENTER + 8), kq = estOwner(q); crownRec().vow[k] = 'Aurenfell'; hRec().vow[kq] = 'draemor';
  const SL = segLoad(); SL[k] = [{ id: 9001, n: 'Bram', w: 10, paid: estDay() }, { id: 9002, n: 'Odo', w: 10, paid: estDay() }]; SL[kq] = [{ id: 9003, n: 'Vida', w: 10, paid: estDay() }]; step(15);
  ok(S.npcs.seg_9001 && S.npcs.seg_9003, 'seguranças com os jogadores');
  /* cerco comum, rei legítimo: sem plebeus nem Irmãos */
  sgStart({ rebel: 'h:draemor', troop: 'draemor', pow: 40, cp: 40, lg: 1 }); const S0 = sgRec(); const sides = Object.values(S.npcs).filter(n => n.siege && /segurança/.test(n.name)).map(n => n.name.split(' (')[0] + ':' + n.side);
  ok(sides.length === 3 && sides.includes('Bram:d') && sides.includes('Vida:r') && !S.npcs.seg_9001, 'no cerco: ' + sides.join(', ') + ' (cada um do lado que o patrão apoia)');
  ok(!Object.values(S.npcs).some(n => n.pleb || n.friar), 'rei legítimo: nem plebeus nem Irmãos');
  const bram = Object.values(S.npcs).find(n => n.siege && /^Bram/.test(n.name)); bram.dead = true; sgEnd('d', 'captured'); step(15);
  ok(!SL[k].some(r => r.id === 9001) && SL[k].some(r => r.id === 9002) && S.npcs.seg_9002, 'fim do cerco: Bram morreu de verdade, Odo voltou | ' + last());
  /* rei condenado: legitimidade abaixo de 15% */
  S0.next = 0; const legit0 = sucLegit; sucLegit = k2 => k2 === U.king ? 10 : legit0(k2); fhRec().h.draemor && delete fhRec().h.draemor;
  sgStart({ rebel: 'h:valcarne', troop: 'valcarne', pow: 40, cp: 40, lg: 1 }); const pl = Object.values(S.npcs).filter(n => n.pleb), fr = Object.values(S.npcs).filter(n => n.friar);
  ok(pl.length === 10 && pl.every(n => n.side === 'r' && n.maxHp === 80), '10 plebeus armados com os rebeldes, mais fracos (80 de vida)');
  ok(fr.length === 4 && fr.every(n => n.side === 'r'), 'os 4 Irmãos Descalços lutam contra o rei condenado');
  const sold = Object.values(S.npcs).find(n => n.siege && n.side === 'd' && !n.sgKing), reb = Object.values(S.npcs).find(n => n.siege && n.side === 'r' && !n.friar && !n.pleb), hp0 = sold.hp; sgHitSoldier(sold, 10, reb); ok(hp0 - sold.hp === 14, 'cada Irmão de pé dá +10%: 10 de dano viraram ' + (hp0 - sold.hp));
  /* sacrilégio */
  const z = mk('Zed', 0, 0), kz = estOwner(z); hRec().vow[kz] = 'moranthe'; const f0 = infRec().faith.moranthe, b = fr[0]; npcDamage(b, 999, z);
  ok(z.wanted > now_() && infRec().faith.moranthe <= f0 - 40 + 1 && mlRec().cond.moranthe, 'Zed derrubou ' + b.name + ': procurado por sacrilégio, a Casa Moranthe perde Fé e será condenada no sermão | ' + last());
  const pre0 = JSON.stringify(infRec()); massSermon(); ok(true, 'sermão com a casa condenada rodou');
  sgEnd('d', 'captured'); step(5);
  /* levante sozinho */
  S0.next = 0; sgRec().on = 0; const R = mlRec(); R.low = estDay() - ML.riseDays; S.mlT = 0; Math.random = () => 0.99; step(25); Math.random = rnd;
  ok(sgRec().on && Object.values(S.npcs).filter(n => n.pleb).length === 10, 'rei abaixo de 15% por ' + ML.riseDays + ' dias sem cerco: o povo se levanta sozinho | ' + last(2));
  sucLegit = legit0;
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
