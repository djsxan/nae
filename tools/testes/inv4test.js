/* Inventário, etapa 4 (v1.259): só as peças protegem (por parte do corpo), desgaste e conserto, mãos e pés como membros,
   placas cansam quem não é Cavaleiro, fabricação, joias e presentes das casas. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
if (process.env.EXTRA) J.run(require('fs').readFileSync(process.env.EXTRA, 'utf8'));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], falas = [], todos = [];
  Net.toOne = (id, m) => { if (m) rec.push(m); }; Net.toAll = m => { if (m) todos.push(m); }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t); near = () => { }; sfx = () => { };
  initNpcs(); estateLoad();
  const novo = (id, cls, voc) => { const p = { id, name: id, cls, voc, lvl: 5, x: 300, y: 300, z: 0, inv: {}, gold: 2000, prof: {}, feats: {}, buffs: {}, tree: {}, use: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, pk: { sz: 'armacao', sk: 'rustico' }, color: '#888', skin: SKINS[cls][0].id, outfit: voc ? null : 'cas', food: 100, water: 100, lastCombat: 0 };
    p.body = Object.fromEntries(BODY_PARTS.map(k => [k, 100])); p.bleed = Object.fromEntries(BODY_PARTS.map(k => [k, 0])); p.maxHp = maxHpOf(p); p.hp = p.maxHp; p.maxMp = maxMpOf(p); p.mp = p.maxMp; S.players[id] = p; return p; };
  ok(BODY_PARTS.length === 10 && BODY_NAMES.handA && BODY_NAMES.footR, 'mãos e pés são membros (10 partes do corpo)');
  /* proteção por parte */
  const kn = novo('kn', 'knight', 1); pcaKit(kn);
  ok(Math.abs(pcaProt(kn, 'torso') - 0.30) < 1e-9 && Math.abs(pcaProt(kn, 'armA') - 0.30) < 1e-9 && Math.abs(pcaProt(kn, 'head') - 0.45) < 1e-9 && Math.abs(pcaProt(kn, 'footL') - 0.45) < 1e-9 && pcaProt(kn, 'legL') === 0 && pcaProt(kn, 'handA') === 0, 'kit do cavaleiro: malha no tronco e braços (30%), ferro na cabeça e nos pés (45%), pernas e mãos sem nada');
  const mg = novo('mg', 'mage', 1); pcaKit(mg); ok(Math.abs(pcaProt(mg, 'legL') - 0.10) < 1e-9 && Math.abs(pcaProt(mg, 'torso') - 0.10) < 1e-9, 'o manto do mago cobre também as pernas (10%)');
  kn.outfit = 'cas'; ok(pcaProt(kn, 'torso') === 0, 'de roupa casual, sem proteção'); kn.outfit = null;
  const nu = novo('nu', 'knight', 1); nu.feats.pck = 1; ivRec(nu); ok(pcaProt(nu, 'torso') === 0, 'sem peça, sem proteção: a da vocação saiu');
  /* dano de verdade: mesmo golpe no tronco, com e sem cota */
  const bate = (p, part) => { p.hp = p.maxHp; p.body[part] = 100; const h0 = p.hp; damagePlayer(p, 100, null, 0, null, part); return h0 - p.hp; };
  const dNu = bate(nu, 'torso'), dKn = bate(kn, 'torso'); ok(dNu > 0 && Math.abs(dKn / dNu - 0.7) < 0.03, 'golpe de 100 no tronco: sem peça leva ' + dNu + ', de cota de malha leva ' + dKn + ' (30% a menos)');
  const dPerna = bate(kn, 'legL'); ok(Math.abs(dPerna / dNu - 1) < 0.03, 'na perna sem peça, o cavaleiro leva o golpe inteiro (' + dPerna + ')');
  /* desgaste e conserto */
  const d0 = pc4Dur(kn, 'pc_cota'); ok(d0 === 99, 'o golpe no tronco gastou a cota (' + d0 + ' de 100)'); kn.eq.d.pc_cota = 20; ok(Math.abs(pcaProt(kn, 'torso') - 0.15) < 1e-9, 'muito gasta: protege a metade'); kn.eq.d.pc_cota = 0; ok(pcaProt(kn, 'torso') === 0, 'quebrada: não protege');
  const eq = (id, o) => hostOnClient(id, Object.assign({ t: 'eq' }, o)); falas.length = 0; eq('kn', { a: 'conserta', k: 'pc_cota' }); ok(pc4Dur(kn, 'pc_cota') === 0 && falas.some(t => /Forja/.test(t)), 'longe da Forja não conserta');
  const smith = Object.values(S.npcs).find(n => n.kind === 'smith'), tailor = Object.values(S.npcs).find(n => n.kind === 'st_tailor'); ok(!!smith && !!tailor, 'o ferreiro e o alfaiate existem');
  Object.assign(kn, { x: smith.x + 1, y: smith.y }); const g0 = kn.gold; eq('kn', { a: 'conserta', k: 'pc_cota' }); ok(pc4Dur(kn, 'pc_cota') === 100 && g0 - kn.gold === Math.round(LOOT.pc_cota.price * 0.25), 'na Forja, consertar a cota quebrada custa um quarto do preço (' + (g0 - kn.gold) + ')');
  /* fabricação */
  kn.prof = { ferreiro: 25 * 2 * 2 }; Object.assign(kn.inv, { ore: 40, log: 4, gem: 2 }); falas.length = 0; eq('kn', { a: 'fabrica', k: 'pc_peitoral_aco' }); ok(!kn.inv.pc_peitoral_aco && falas.some(t => /nível 5/.test(t)), 'aço pede Ferreiro nível 5');
  eq('kn', { a: 'fabrica', k: 'pc_manoplas' }); ok(kn.inv.pc_manoplas === 1 && kn.inv.ore === 34, 'Ferreiro nível 3 faz manoplas de ferro com 6 minérios e 1 tora');
  kn.prof.ferreiro = 25 * 6 * 6; eq('kn', { a: 'fabrica', k: 'pc_peitoral_aco' }); ok(kn.inv.pc_peitoral_aco === 1 && kn.inv.gem === 0 || kn.inv.pc_peitoral_aco === 1 && !kn.inv.gem, 'Ferreiro alto faz o peitoral de aço (o dobro do material)'); ok(pc4Dur(kn, 'pc_peitoral_aco') === 150, 'dois níveis acima do pedido: peça bem-feita (150)');
  falas.length = 0; eq('kn', { a: 'fabrica', k: 'pc_gibao' }); ok(!kn.inv.pc_gibao && falas.some(t => /Alfaiataria/.test(t)), 'pano e couro se fazem na Alfaiataria');
  /* placas cansam quem não é cavaleiro */
  const ar = novo('ar', 'archer', 1); pcaKit(ar); const f0 = survFactor(ar); ar.inv.pc_peitoral = 1; ar.inv.pc_elmo_fechado = 1; eq('ar', { a: 'poe', s: 'tronco', k: 'pc_peitoral' }); eq('ar', { a: 'poe', s: 'cabeca', k: 'pc_elmo_fechado' });
  ok(Math.abs(survFactor(ar) / f0 - 0.88) < 1e-9, 'arqueiro com duas placas de ferro recupera 12% menos fôlego'); ok(survFactor(kn) === survFactor(nu), 'cavaleiro não se cansa com placas');
  /* mãos e pés */
  let maos = 0, pes = 0; for (let k = 0; k < 4000; k++) { const pt = pickPart(null); if (/^hand/.test(pt)) maos++; if (/^foot/.test(pt)) pes++; } ok(maos > 60 && pes > 20, 'parte dos golpes pega as mãos (' + maos + ') e os pés (' + pes + ') em 4000');
  nu.body.handA = 100; damagePlayer(nu, 60, null, 0, null, 'handA'); ok(nu.body.handA < 100 && nu.hp < nu.maxHp, 'golpe na mão fere a mão');
  /* joias */
  const hp0 = maxHpOf(nu), cs0 = cstMaxOf(nu); Object.assign(nu.inv, { am_vida: 1, an_vigor: 1, an_guarda: 1 }); eq('nu', { a: 'poe', s: 'amuleto', k: 'am_vida' }); eq('nu', { a: 'poe', s: 'anel1', k: 'an_vigor' }); eq('nu', { a: 'poe', s: 'anel2', k: 'an_guarda' });
  ok(maxHpOf(nu) > hp0 && nu.maxHp === maxHpOf(nu), 'Amuleto do Urso: +5% de vida (' + hp0 + ' → ' + maxHpOf(nu) + ')'); ok(cstMaxOf(nu) > cs0, 'Anel de Cobre: +4% de fôlego'); ok(Math.abs(pcaProt(nu, 'torso') - 0.03) < 1e-9, 'Anel de Ferro: 3% menos dano em qualquer parte');
  eq('nu', { a: 'tira', s: 'amuleto' }); ok(maxHpOf(nu) === hp0 && nu.maxHp === hp0, 'tirou o amuleto: a vida máxima volta'); ok(pc4Joia(mg, 'crit') === 0, 'Amuleto da Sorte só vale equipado');
  ok(TRADE.st_witch.sell.am_vida > 0 && TRADE.merchant.sell.an_trevo > 0, 'amuletos na Lua Prateada, anéis no Empório');
  /* presente da casa */
  const H = hRec(), hk = estOwner(ar), casa = HOUSES[0]; H.vow[hk] = casa.id; H.favor[hk] = { [casa.id]: 49 }; ok(!pc4Presente(ar), 'favor 49: ainda não'); hFavor(ar, casa.id, 1, 'teste'); ok(ar.inv['pc_casa_' + casa.id] === 1, 'jurou lealdade e chegou a 50 de favor: ganha a sobreveste da casa'); hFavor(ar, casa.id, 5, 'teste'); ok(ar.inv['pc_casa_' + casa.id] === 1, 'uma vez só');
  eq('ar', { a: 'poe', s: 'tronco', k: 'pc_casa_' + casa.id }); ok(Math.abs(pcaProt(ar, 'torso') - 0.30) < 1e-9, 'a sobreveste protege como malha'); const Lc = heroLook('archer', SKINS.archer[0].id + '~p' + pcaCode(ar.eq), '#888'); ok(Lc.pc3 && Lc.pc3.tronco === 'pc_casa_' + casa.id && JSON.stringify(Lc.accent) === JSON.stringify(tone(casa.c1)), 'e aparece com as cores da casa');
  ok(pcaDeCode(pcaCode({ tronco: 'pc_cota' })).tronco === 'pc_cota' && PCA.porEsp.tronco.indexOf('pc_cota') === 3, 'os códigos das peças antigas não mudaram');
  /* tela */
  G.eq = JSON.parse(JSON.stringify(kn.eq)); G.eq.d = { pc_cota: 60 }; const E = invqEstado(Object.assign({}, kn, { shea: true, stb: 0 })); ok(/60%/.test(E.tronco.t) && /30% menos dano/.test(E.tronco.dica), 'a tela mostra o estado e a proteção da peça');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
