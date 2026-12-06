/* Inventário, etapa 5 (v1.260): tocha na mão secundária (luz, sem escudo), revista de quem está rendido, a Guarda revista
   ao prender, peça de aço no baú dos chefes, arrastar da mochila. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], falas = [], todos = [];
  Net.toOne = (id, m) => { if (m) rec.push(Object.assign({ _to: id }, m)); }; Net.toAll = m => { if (m) todos.push(m); }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(p.id + ': ' + t); near = () => { }; sfx = () => { };
  initNpcs(); estateLoad();
  const novo = (id, cls, voc) => { const p = { id, name: id, cls, voc, lvl: 5, x: 300, y: 300, z: 0, fl: 0, inv: {}, gold: 100, prof: {}, feats: { pck: 1 }, buffs: {}, tree: {}, use: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, pk: { sz: 'armacao', sk: 'rustico' }, color: '#888', skin: SKINS[cls][0].id, outfit: voc ? null : 'cas', shieldHp: 100 };
    p.body = Object.fromEntries(BODY_PARTS.map(k => [k, 100])); p.bleed = Object.fromEntries(BODY_PARTS.map(k => [k, 0])); p.maxHp = maxHpOf(p); p.hp = p.maxHp; p.maxMp = maxMpOf(p); p.mp = p.maxMp; S.players[id] = p; return p; };
  const eq = (id, o) => hostOnClient(id, Object.assign({ t: 'eq' }, o));
  /* tocha */
  const kn = novo('kn', 'knight', 1); kn.wpn = 'sword'; kn.sheathed = false; ok(hasShield(kn) && pc5Tocha(kn) === 0, 'cavaleiro de espada: tem escudo, sem tocha');
  kn.inv.tocha = 1; eq('kn', { a: 'poe', s: 'secundaria', k: 'tocha' }); ok(kn.eq.secundaria === 'tocha' && pc5Tocha(kn) === 1 && pinfo(kn).tch === 1, 'tocha na mão secundária: acesa e vista por todos');
  ok(!hasShield(kn), 'com a tocha, o escudo fica de fora'); kn.inv.log = 1; falas.length = 0; eq('kn', { a: 'poe', s: 'secundaria', k: 'log' }); ok(kn.eq.secundaria === 'tocha' && falas.length, 'só a tocha vai na mão secundária');
  kn.wpn = 'halberd'; ok(pc5Tocha(kn) === 0, 'arma de duas mãos: a tocha apaga'); kn.wpn = 'sword'; eq('kn', { a: 'tira', s: 'secundaria' }); ok(!kn.eq.secundaria && hasShield(kn) && pc5Tocha(kn) === 0, 'tirou a tocha: o escudo volta');
  ok(TRADE.merchant.sell.tocha > 0 && LOOT.tocha.price === 15, 'a tocha se compra no Empório');
  /* revista */
  const ld = novo('ld', 'archer', 1), vt = novo('vt', 'mage', 1); Object.assign(vt.inv, { amulet_luck: 1, goldring: 1, gem: 1, bread: 2 }); eq('vt', { a: 'poe', s: 'amuleto', k: 'amulet_luck' }); eq('vt', { a: 'poe', s: 'anel1', k: 'goldring' }); eq('vt', { a: 'poe', s: 'escondido', k: 'gem' });
  Object.assign(ld, { x: 301, y: 300 }); falas.length = 0; eq('ld', { a: 'revista', id: 'vt' }); ok(!ld._rev && falas.some(t => /rendido|caído/.test(t)), 'não dá para revistar quem está de pé e livre');
  vt.bound = { kind: 'rope' }; const _st = setTimeout; let fila = []; setTimeout = (f, ms) => { fila.push(f); return 0; }; rec.length = 0; eq('ld', { a: 'revista', id: 'vt' }); ok(ld._rev && ld._rev.id === 'vt' && !rec.some(m => m.t === 'revista') && fila.length === 1, 'amarrado: a revista começa e leva 4 segundos');
  ld.x = 303; fila.shift()(); ok(!ld._rev && !rec.some(m => m.t === 'revista'), 'andou no meio: a revista é interrompida');
  ld.x = 301; eq('ld', { a: 'revista', id: 'vt' }); fila.shift()(); setTimeout = _st; const R = rec.find(m => m.t === 'revista'); ok(R && R._to === 'ld' && R.l.length === 3 && R.l.some(q => q.s === 'escondido' && q.k === 'gem') && R.l.some(q => q.s === 'amuleto'), 'parado 4 s: aparecem o amuleto, o anel e o item escondido');
  ok(!R.l.some(q => q.k === 'bread'), 'a mochila não aparece na revista'); let crime = 0; const _w = witnessCrime; witnessCrime = () => { crime++; };
  eq('ld', { a: 'revtira', id: 'vt', s: 'escondido' }); ok(ld.inv.gem === 1 && !vt.inv.gem && !vt.eq.escondido && crime === 1, 'tirar o item escondido é furto');
  ld._rev.ok = now_() - 1; eq('ld', { a: 'revtira', id: 'vt', s: 'amuleto' }); ok(vt.inv.amulet_luck === 1, 'passado o tempo, precisa revistar de novo'); witnessCrime = _w;
  const liv = novo('liv', 'knight', 1); Object.assign(liv, { x: 300.5, y: 300 }); liv._rev = { id: 'vt', ok: now_() + 9999 }; delete vt.bound; eq('liv', { a: 'revtira', id: 'vt', s: 'amuleto' }); ok(vt.inv.amulet_luck === 1, 'a vítima se soltou: não dá mais para tirar');
  /* a Guarda revista ao prender */
  const pr = novo('pr', 'archer', 1); pr.inv.lockpick = 1; pr.inv.gem = 1; eq('pr', { a: 'poe', s: 'escondido', k: 'lockpick' }); falas.length = 0; const preso = jailPlayer(pr, 60000, { noTp: 1 });
  ok(preso !== false && !pr.inv.lockpick && !pr.eq.escondido && falas.some(t => /apreendida/.test(t)), 'preso com gazua escondida: a Guarda acha e apreende');
  /* aço no baú */
  let n = 0; const _r = Math.random; for (let k = 0; k < 2000; k++) { const a = pc5Aco(); if (a) { n++; if (PCA.p[a][1] !== 'aco') n = -9999; } } ok(n > 150 && n < 340, 'o baú dos chefes traz uma peça de aço em cerca de 12% das vezes (' + n + ' em 2000)');
  /* arrastar: a ordem das chaves acompanha a grade */
  const me = { inv: { log: 2, tocha: 1, bread: 3 }, pots: { hp: 1, mp: 0 }, poc: ['bread'] }; const K = pc5Chaves(me); ok(K.length === 5 && K[0] === 'bread' && K.filter(Boolean).length === 3, 'a lista de arrastar acompanha a ordem da grade (bolsos primeiro)');
  /* tela */
  G.eq = { armas: [], ferr: [], cinto: [], v: 1, secundaria: 'tocha' }; const E = invqEstado({ id: 'A', cls: 'knight', voc: 1, skin: SKINS.knight[0].id, inv: { tocha: 1 }, wpn: 'sword', shea: true, stb: 0 }); ok(/Tocha acesa/.test(E.secundaria.t) && E.secundaria.on, 'a tela mostra a tocha na mão secundária');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
