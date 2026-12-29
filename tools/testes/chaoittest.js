/* Itens no chão (v1.434.1): cada item largado vai pela rede com o que ele é e tem figura própria. */
const fs = require('fs'), path = require('path'), { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo(); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try { Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; initNpcs(); estateLoad(); S.packs = {};
  for (const [id, n] of [['C', 'Caio'], ['D', 'Dante']]) hostOnClient(id, { t: 'hello', name: n, cls: 'knight', lvl: 5, skin: '', ver: VERSION });
  const p = S.players.C, q = S.players.D; Object.assign(p, { x: 600, y: 690, z: 0, fl: 0, fb: -1 }); Object.assign(q, { x: 602, y: 690, z: 0, fl: 0, fb: -1 }); S.mtick = 0;
  S.packs = {}; p.eq = null; p.wpn = null; p.inv = { wp_waraxe: 1, bread: 3, wheat: 9, pk_couro_rustico: 1, wp_pilo: 1 }; hostOnClient('C', { t: 'solta', k: 'wp_waraxe', q: 1 });
  let L = packRows(q); ok(L.length === 1 && L[0][10] === 'wp_waraxe:1' && L[0][9] === 1, 'quem está perto recebe que o item é o machado (' + JSON.stringify(L[0]) + ')');
  hostOnClient('C', { t: 'solta', k: 'bread', q: 3 }); hostOnClient('C', { t: 'solta', k: 'wheat', q: 9 }); L = packRows(q); ok(L.length === 1 && L[0][10] === 'wp_waraxe:1,bread:2,wheat:3', 'três itens no mesmo monte, cada um com as suas cópias (' + L[0][10] + ')');
  const P = Object.values(packsS())[0], tq = getT(); setT(tq + 5000); let vezes = 0; for (let k = 0; k < 40; k++) { S.mtick = k; if (packRows(q)[0][10] != null) vezes++; } ok(vezes === 4, 'parado, o conteúdo vai uma vez por segundo (' + vezes + ' em 40)');
  hostOnClient('D', { t: 'pkx', id: P.id }); delete P.inv.bread; S.mtick = 3; ok(packRows(q)[0][10] === 'wp_waraxe:1,wheat:3', 'o que mudou vai na hora');
  /* cliente */
  const linha = c => ({ id: c[0], x: c[1] / 100, y: c[2] / 100, z: c[3] / 100, fl: c[4], code: c[5], tipo: c[9] || 0, it: c[10] == null ? null : c[10] });
  let c = linha(packRows(q)[0]), M = chaoMonte(c); ok(M.L.length === 2 && chaoNome(c) === '2 itens', 'o convidado monta os 2 itens'); const sw = M.L.find(e => e.k === 'wp_waraxe'); c = Object.assign({}, c, { it: null }); ok(chaoMonte(c).L.length === 2, 'mensagem sem o conteúdo: continua o que já sabia');
  c = Object.assign({}, c, { it: 'wheat:3,wp_waraxe:1,bread:1' }); const s2 = chaoMonte(c).L.find(e => e.k === 'wp_waraxe'); ok(s2.x === sw.x && s2.y === sw.y, 'chegar outro item não tira o machado do lugar'); c = Object.assign({}, c, { it: 'wp_waraxe:1' }); ok(chaoMonte(c) && chaoNome(c) === LOOT.wp_waraxe.name, 'um item só: aparece o nome dele (' + chaoNome(c) + ')');
  /* mochila de verdade */
  S.packs = {}; p.pk = { sz: 'couro', sk: 'rustico' }; packDrop(p); L = packRows(q); ok(L.length === 1 && L[0][10] === undefined && !L[0][9], 'a mochila posta no chão continua sendo a mochila');
  /* dardo caído */
  S.packs = {}; arrCai({ arr: 'pilo', mun: 'wp_pilo', x: p.x, y: p.y, fl: 0, fb: -1 }); p.inv.gem = 1; hostOnClient('C', { t: 'solta', k: 'gem', q: 1 }); const V = Object.values(packsS()); ok(V.length === 2 && !V.find(o => o.arr).inv.gem, 'o item solto junto do pilo caído não entra no monte do pilo (sumiria em 60 s)'); ok(packRows(q).some(l => l[5] > 100000 && l[10] === undefined), 'o pilo continua fincado');
  /* muita coisa: a mensagem não estoura */
  S.packs = {}; const ks = Object.keys(LOOT); let n = 0; for (let i = 0; i < 60; i++) { const inv = {}; for (let j = 0; j < 24; j++) inv[ks[n++ % ks.length]] = 5; packsS()['z' + i] = { id: 'z' + i, sz: 'saco', sk: 'rustico', inv, x: 600 + i % 8, y: 690 + (i >> 3), z: 0, fl: 0, fb: -1, own: '', ownName: 'ninguém', t: 0, solta: 1 }; }
  let maior = 0; const viu = new Set(); for (let k = 0; k < 60; k++) { S.mtick = k; const R = packRows(q); maior = Math.max(maior, JSON.stringify(R).length); for (const l of R) if (l[10]) viu.add(l[0]); } ok(maior < 7000, '60 montes cheios: a parte dos montes não passa de ' + maior + ' bytes'); ok(viu.size === 60, 'e todos chegam em 6 segundos (' + viu.size + ')');
  const sem = ks.filter(k => !chaoPos(k)); ok(!sem.length, 'todo item do jogo tem figura no chão' + (sem.length ? ': falta ' + sem.join(' ') + ' (rode tools/miniaturas/chao.js)' : ' (' + ks.length + ')'));
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); } console.log(out.join('\\n')); })();`);
console.log((fs.existsSync(path.join(__dirname, '../../img/chao.webp')) ? 'ok   ' : 'FAIL ') + 'a folha img/chao.webp existe'); process.exit(0);
