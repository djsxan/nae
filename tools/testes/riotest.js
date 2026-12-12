/* Física da água (v1.317.0): correnteza, mochila que desce o rio, troncos, jangadas e o que se joga na água. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  const msgs = [], tl0 = tell; tell = (q, t) => { msgs.push(t); }; const env = [], to0 = Net.toOne, ta0 = Net.toAll; Net.toOne = (id, m) => { env.push(m); }; Net.toAll = m => { env.push(m); };
  const C = rioCaminhos(); ok(C.length >= 2, 'os rios têm caminho para os troncos (' + C.map(c => Math.round(c.length / 2)).join(', ') + ' casas)');
  ok(C.every(P => P.every(([x, y]) => WORLD.ground[Math.round(y) * MAP_W + Math.round(x)] === T.WATER)), 'o caminho fica sempre na água');
  const t1 = rioTroncos(1e6), t2 = rioTroncos(1e6 + 2000); ok(t1.length >= 3, 'há troncos descendo (' + t1.length + ')'); ok(t1.some(a => { const b = t2.find(q => q[0] === a[0]); return b && Math.hypot(a[1] - b[1], a[2] - b[2]) > 0.5; }), 'os troncos andam com a correnteza');
  const f = rioFluxo(t1[0][1], t1[0][2]); ok(f && Math.hypot(f[0], f[1]) > 0.5, 'a correnteza tem força no meio do rio'); ok(rioFluxo(Math.round(TEMPLE_SPAWN.x), Math.round(TEMPLE_SPAWN.y)) === null, 'em terra não empurra');
  const D = rioDocas(); ok(D.length >= 4, 'jangadas em vários pontos (' + D.map(d => d.join(',')).join(' ') + ')'); ok(D.every(([x, y]) => nadoTile(x, y)), 'todas na água'); ok(rioDocas() === D, 'a lista não muda');
  hostOnClient('ri', { t: 'hello', name: 'ri', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const p = S.players.ri, JG = rioJang()[0]; Object.assign(p, { x: JG.x, y: JG.y, z: 0, fl: 0, fb: -1, inv: {}, jailUntil: 0, flungUntil: 0, knockUntil: 0, downed: null }); let terra = null; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (canStand(JG.x + a, JG.y + b, 0, 0.24)) terra = [JG.x + a, JG.y + b]; p.x = terra[0]; p.y = terra[1];
  hostOnClient('ri', { t: 'rio', a: 'sobe', id: JG.id }); ok(p.jang === JG.id && JG.by === 'ri' && p.x === JG.casa[0], 'F sobe na jangada'); ok(nadoEm(p) === 0, 'na jangada não nada (não gasta fôlego)');
  p.lastMv = now_() - 2500; handleMove(p, { x: terra[0], y: terra[1], z: 0, w: 1, d: 0 }); ok(p.x === JG.casa[0] && p.y === JG.casa[1], 'a jangada não sobe na terra');
  let fundo = null; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (nadoTile(JG.casa[0] + a, JG.casa[1] + b)) fundo = [JG.casa[0] + a, JG.casa[1] + b]; p.lastMv = now_() - 2500; handleMove(p, { x: fundo[0], y: fundo[1], z: 0, w: 1, d: 0 }); S.rioT = 0; rioTick(now_()); ok(p.x === fundo[0] && JG.x === fundo[0] && JG.y === fundo[1], 'rema para o fundo e a jangada vai junto');
  hostOnClient('rj', { t: 'hello', name: 'rj', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const q = S.players.rj; Object.assign(q, { x: JG.x, y: JG.y, z: 0, fl: 0 }); ok(!rioSobe(q, JG.id) && !q.jang, 'só cabe um'); ok(rioRows(p).some(r => r[0] === JG.id && r[4] === 'ri'), 'os outros veem quem está nela');
  hostOnClient('ri', { t: 'rio', a: 'desce' }); ok(!p.jang && canStand(p.x, p.y, 0, 0.2) && !JG.by, 'F perto da margem desce'); Object.assign(p, terra ? { x: 5, y: 5 } : {}); Object.assign(q, { x: 5, y: 5 }); S.rioT = 0; JG.t = now_() - RIOF.volta - 1; rioTick(now_()); ok(JG.x === JG.casa[0] && JG.y === JG.casa[1], 'vazia, volta para o lugar dela');
  /* mochila */
  const m = C[0][Math.floor(C[0].length / 3)]; S.packs = { pkz: { id: 'pkz', sz: 'saco', sk: 'rustico', inv: {}, x: m[0], y: m[1], z: 0, fl: 0, own: 'z', t: now_() } }; let t = now_(); S.rioT = t; for (let k = 0; k < 60; k++) { t += 200; rioTick(t); } const K = S.packs.pkz; ok(Math.hypot(K.x - m[0], K.y - m[1]) > 2, 'a mochila na água desce o rio (' + Math.hypot(K.x - m[0], K.y - m[1]).toFixed(1) + ' casas em 12 s)'); ok(nadoTile(K.x, K.y) || canStand(K.x, K.y, 0, 0.05), 'sem entrar em pedra ou parede');
  const s0 = [TEMPLE_SPAWN.x, TEMPLE_SPAWN.y]; Object.assign(K, { x: s0[0], y: s0[1] }); t += 200; rioTick(t); ok(K.x === s0[0], 'em terra a mochila fica onde está'); delete S.packs.pkz;
  /* tronco */
  const g0 = gameNow, G1 = 1e6; gameNow = () => G1; const A = rioTroncos(G1)[0]; Object.assign(p, { x: A[1] + 1, y: A[2], inv: {} }); ok(rioPega(p, A[0]) && p.inv.log === 1, 'F puxa o tronco e dá uma lenha'); ok(!rioPega(p, A[0]) && p.inv.log === 1, 'o mesmo tronco só uma vez'); const B = rioTroncos(G1)[1]; p.x = B[1] + 9; ok(!rioPega(p, B[0]), 'de longe não pega'); gameNow = g0;
  env.length = 0; const nr = near; let boia = 0; near = (x, y, o, rr) => { if (o && o.t === 'rboia') boia++; return nr(x, y, o, rr); }; Object.assign(p, { x: terra[0], y: terra[1], inv: { bone: 2 } }); hostOnClient('ri', { t: 'descarta', k: 'bone', q: 1 }); ok(boia === 1, 'o que se joga fora na margem sai boiando'); near = nr;
  Net.toOne = to0; Net.toAll = ta0; tell = tl0; delete S.players.ri; delete S.players.rj;
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
