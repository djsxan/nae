/* Colheita do mato (v1.438.0): cada planta dá o que mostra na estação, a colhida fica vazia e volta, nada se colhe duas vezes. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const its = new Set(); for (const k in COLHE.plantas) for (const q of COLHE.plantas[k]) its.add(q.it);
  for (const k of [...its, 'xarope_sabugo', 'cha_lavanda', 'sopa_cogumelo', 'assado_alecrim', 'torta_avela', 'geleia_rosa']) ok(LOOT[k] && LOOT[k].desc && LOOT[k].price > 0, 'item ' + k);
  for (const k of ['sopa_cogumelo', 'assado_alecrim', 'torta_avela', 'geleia_rosa', 'xarope_sabugo', 'cha_lavanda']) ok(Object.keys(RECIPES[k].need).every(n => n === 'meat' || LOOT[n]) && LOOT[RECIPES[k].out], 'receita ' + k);
  const conta = {}, um = {}; for (const e of ['spring', 'summer', 'autumn', 'winter']) { window.natEstForce = e; const C = conta[e] = {}; for (let i = 0; i < WORLD.obj.length; i++) { const Q = colheQue(i); if (!Q) continue; C[Q.it] = (C[Q.it] || 0) + 1; const u = um[Q.it + e] = um[Q.it + e] || []; if (u.length < 3) u.push(i); if (WORLD.zone[i] === Z.VILLAGE || hdDentro(i % MAP_W, Math.floor(i / MAP_W)) || tropico(i % MAP_W, Math.floor(i / MAP_W))) C.fora = 1; } out.push('     ' + e + ' ' + JSON.stringify(C)); }
  let br = 0, er = 0; for (const o of WORLD.obj) { if (o === O.BERRY) br++; if (o === O.HERB) er++; } out.push('     hoje: ' + br + ' pes de fruta silvestre e ' + er + ' ervas');
  ok(!Object.values(conta).some(c => c.fora), 'nada na cidade, nas Herdades e no litoral quente'); ok(!conta.winter.cogumelo && !conta.winter.apple && conta.winter.cinorrodo > 0 && conta.winter.alecrim > 0, 'no inverno só baga de roseira e alecrim'); ok(conta.autumn.avela > 0 && conta.autumn.sabugo > 0 && !conta.summer.avela, 'avelã e sabugo só no outono');
  Net.toAll = () => { }; Net.toOne = () => { }; sendStat = () => { }; const p = { id: 'a', name: 'T', cls: 'knight', voc: 1, inv: {}, pots: {}, skills: {}, feats: {}, prof: {}, use: {}, buffs: {}, body: {}, bleed: {}, x: 0, y: 0, z: 0, fl: 0, lvl: 5, xp: 0, hp: 50, maxHp: 100, mp: 0, maxMp: 100, food: 50, water: 50 }; const falas = []; const _t = tell; S.objBack = [];
  const vai = i => { p.x = i % MAP_W; p.y = Math.floor(i / MAP_W); p.colheT = 0; };
  window.natEstForce = 'autumn'; const a = um['avelaautumn'][0]; vai(a); ok(colheFaz(p, a) && p.inv.avela >= 2 && p.inv.avela <= 4 && WORLD.obj[a] === O.COLHIDA, 'colhe avelã e o arbusto fica vazio');
  const n0 = p.inv.avela; p.colheT = 0; colheFaz(p, a); ok(p.inv.avela === n0 && !colheQue(a), 'não colhe duas vezes'); ok(n2Planta(O.COLHIDA, p.x, p.y)[0] === 'aveleira', 'continua sendo a mesma planta'); ok(!BLOCKING.has(O.COLHIDA) && !FLAMMABLE.has(O.COLHIDA), 'vazia não barra nem queima');
  const b = um['avelaautumn'][1]; p.x += 30; p.colheT = 0; colheFaz(p, b); ok(p.inv.avela === n0 || Math.hypot(p.x - b % MAP_W, p.y - Math.floor(b / MAP_W)) <= 1.8, 'de longe não colhe');
  const c = um['cogumeloautumn'][0], oc = WORLD.obj[c]; vai(c); colheFaz(p, c); ok(p.inv.cogumelo > 0 && [O.NONE, O.COLHIDAF].includes(WORLD.obj[c]), 'colhe cogumelo'); ok(S.objBack.length === 2 && S.objBack[1].o === oc && S.objBack[0].o === O.BUSH, 'as plantas voltam ao que eram');
  const m = um['appleautumn'][0]; vai(m); S.objBack.push({ i: m, o: O.BERRY, at: 1e15 }); colheFaz(p, m); ok(!p.inv.apple && WORLD.obj[m] === O.BUSH, 'pé de fruta silvestre brotando não dá maçã');
  p.inv = {}; for (let k = 0; k < invCapOf(p) + 1; k++) p.inv['x' + k] = 1; const l = um['alecrimautumn'][0]; vai(l); colheFaz(p, l); ok(!p.inv.alecrim, 'mochila cheia não colhe');
  const usa = k => { p.inv = { [k]: 1 }; p.useT = 0; useItem(p, k); }; Object.assign(p, { food: 20, water: 20, hp: 50, infect: 2, cold: 60, sickUntil: 1e15 });
  usa('sopa_cogumelo'); ok(p.food > 60 && p.water >= 40 && !p.inv.sopa_cogumelo, 'sopa sacia e mata a sede'); usa('xarope_sabugo'); ok(p.infect === 0 && p.cold === 0 && p.buffs.warm > now_(), 'xarope baixa a febre e tira o frio'); usa('cha_lavanda'); ok(p.sickUntil === 0 && p.mp === 15, 'chá passa o enjoo e devolve mana'); usa('geleia_rosa'); ok(p.hp >= 58, 'geleia cura um pouco'); const h = p.hp; usa('amanita'); ok(p.hp < h && p.sickUntil > now_(), 'amanita envenena'); usa('alecrim'); ok(p.inv.alecrim === 1, 'tempero não se gasta ao clicar');
  window.natEstForce = null; ok(TRADE.fruit.buys.includes('avela') && TRADE.st_witch.buys.includes('amanita'), 'lojas compram');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
