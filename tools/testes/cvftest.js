/* Cavalos, ferimentos e quedas (v1.233.0): flecha de verdade (voo) na pata e no corpo, queda a galope com o cavaleiro
   arremessado e ferido, caído levanta, mancar limita a andadura, golpe corpo a corpo por zona, monstro acerta o cavalo do
   cavaleiro, agonia com tônico, morte, cura no Estábulo, cura natural por dia. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const _st = setTimeout; setTimeout = f => { f(); return 0; }; const _r = Math.random;
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 3000;
  hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'archer', lvl: 8, skin: '', ver: VERSION }); const C = S.players.C;
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); const h = cvSolto(B), r = cvRt(h); cvMigra(h);
  ok(h.vmax === 150 && h.vida === 150 && h.fer.FE === 0, 'cavalo novo com 150 de vida e as quatro patas inteiras');
  /* campo aberto para os testes */
  for (let y = 150; y <= 175; y++) for (let x = 214; x <= 240; x++) { const i = y * MAP_W + x; if (WORLD.obj[i]) WORLD.obj[i] = O.NONE; }
  Object.assign(r, { x: 226.5, y: 162.5, dir: 2 }); Object.assign(B, { x: r.x, y: r.y }); cvMsg(B, { a: 'montar' }); ok(B.cav === h.id, 'montado no campo');
  /* 1. flecha de verdade na pata, a galope: cai */
  r.n = 3; const [ux, uy] = cvVetor(r.dir); const fx = r.x + ux * 0.42, fy = r.y + uy * 0.42, px = fx - uy * 6, py = fy + ux * 6;   /* atira de lado, na frente do cavalo */
  S.arrows = [{ id: 901, by: 'C', x: px, y: py, h: 0.45, vx: uy * 20, vy: -ux * 20, vz: BOW.g * 0.15, t0: now_(), pow: 1, a: 0, bi0: -1, fl: 0, fb: -1 }]; Object.assign(C, { x: px - uy, y: py + ux });
  Math.random = () => 0.1; const hp0 = B.hp, x0 = B.x; arrowTick(now_(), 0.6); Math.random = _r;
ok(Object.values(h.fer).some(v => v > 0) && h.vida < 150, 'a flecha baixa acertou uma pata (' + Object.entries(h.fer).filter(([, v]) => v).map(([k]) => k).join(',') + ', vida ' + h.vida + ')');
  ok(r.st === 'cai' && !B.cav, 'a galope, flecha na pata derruba: o cavalo cai e o cavaleiro desce');
  ok(B.flungUntil > now_() && Math.hypot(B.x - x0, B.y - r.y) > 0.5 && B.hp < hp0, 'o cavaleiro foi arremessado e se feriu (-' + (hp0 - B.hp) + ')');
  /* 2. caído, depois levanta */
  r.q.t0 -= CVF.caiMs + 10; cvEstado(h, r, now_()); ok(r.st === 'chao', 'terminada a queda, fica no chão');
  cvMsg(B, { a: 'montar' }); ok(!B.cav && msgs.some(t => /está caído/.test(t)), 'caído não dá para montar');
  r.q.t1 -= CVF.chaoMs + 10; cvEstado(h, r, now_()); ok(r.st === 'levanta', 'depois de uns segundos, levanta'); r.q.t2 -= CVF.levantaMs + 10; cvEstado(h, r, now_()); ok(r.st === 'ok', 'de pé de novo');
  /* 3. mancar */
  ok(cvManca(h) <= 2, 'com a pata ferida, só trota (nível máximo ' + cvManca(h) + ')'); Object.assign(B, { x: r.x + 0.5, y: r.y }); cvMsg(B, { a: 'montar' }); B.lastMv = now_() - 1000; hostOnClient('B', { t: 'mv', x: B.x - 0.5, y: B.y + 0.5, z: 0, d: 2, w: 1, cg: 4 }); ok(r.n <= 2, 'mancando, a disparada vira trote');
  /* 4. flecha alta no corpo: não derruba */
  h.fer = { FE: 0, FD: 0, TE: 0, TD: 0 }; r.n = 3; const v0 = h.vida; S.arrows = [{ id: 902, by: 'C', x: px, y: py, h: 1.6, vx: uy * 20, vy: -ux * 20, vz: BOW.g * 0.15, t0: now_(), pow: 1, a: 0, bi0: -1, fl: 0, fb: -1 }]; Object.assign(r, { x: fx - ux * 0.42, y: fy - uy * 0.42 }); B.x = r.x; B.y = r.y; arrowTick(now_(), 0.6);
  ok(h.vida < v0 && r.st === 'ok' && Object.values(h.fer).every(v => !v), 'flecha no corpo fere, mas não derruba (vida ' + h.vida + ')');
  /* 5. golpe corpo a corpo de baixo pega a pata */
  cvDesmonta(B); r.n = 0; Object.assign(C, { x: r.x - uy * 1.0, y: r.y + ux * 1.0 }); const A = { k: 'under', a: Math.atan2(r.y - C.y, r.x - C.x), reach: 1.5, arc: 0.55, c: 0.2, wpn: 'wp_sword', hit: new Set(), nh: 0 };
  resolvePlayerStrike0(C, A, now_()); ok(Object.values(h.fer).some(v => v > 0), 'golpe de baixo acertou a pata');
  /* 6. monstro acertando o cavaleiro: parte vai para o cavalo */
  Object.assign(B, { x: r.x + 0.5, y: r.y }); h.fer = { FE: 0, FD: 0, TE: 0, TD: 0 }; r.susto = 0; r.foge = null;   /* o ferimento anterior pode assustar por sorteio, e assustado ele não deixa montar */ cvMsg(B, { a: 'montar' }); const mt = Object.keys(MON)[0]; const vh = h.vida, bh = B.hp; Math.random = () => 0.3; damagePlayer(B, 12, { type: mt, x: B.x + 1, y: B.y }); Math.random = _r;
  ok(h.vida < vh && B.hp === bh, 'o golpe do monstro acertou o cavalo, não o cavaleiro');
  /* 7. sem vida: agonia, tônico salva */
  r.n = 0; cvFere(h, 'corpo', 999, 'golpe', null); ok(r.st === 'cai' && r.q.morrendo && !B.cav, 'sem vida, o cavalo cai e o cavaleiro desce');
  r.q.t0 -= CVF.caiMs + 10; cvEstado(h, r, now_()); ok(r.st === 'agonia' && msgs.some(t => /agoniza/.test(t)), 'agoniza e o dono é avisado');
  Object.assign(C, { x: r.x + 1, y: r.y }); cvMsg(C, { a: 'tonico' }); ok(msgs.some(t => /cuida de/.test(t)), 'sem tônico, cuida à mão (v1.279)'); C.cvRean = 0; r.st = 'agonia'; r.q.morrendo = true; h.vida = 0;
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprartonico' }); ok(B.inv.tonico_cav === 1, 'comprou o tônico no Estábulo');
  Object.assign(B, { x: r.x + 1, y: r.y }); cvMsg(B, { a: 'tonico' }); ok(r.st === 'levanta' && h.vida > 0 && !B.inv.tonico_cav, 'o tônico reanimou o cavalo (vida ' + h.vida + ')');
  /* 8. agonia sem tônico: morre */
  r.st = 'ok'; r.q = null; cvFere(h, 'cabeca', 999, 'golpe', null); r.q.t0 -= CVF.caiMs + 10; cvEstado(h, r, now_()); r.q.t1 -= CVF.agoniaMs + 10; cvEstado(h, r, now_());
  ok(h.est === 'morto' && !cvDe(B).length && msgs.some(t => /morreu/.test(t)), 'sem tônico em 30 s, o cavalo morre de vez');
  /* 9. cura no Estábulo e cura natural */
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'preto' }); const h2 = cvSolto(B); cvMigra(h2); h2.fer.TD = 2; h2.vida = 80; const g0 = B.gold; cvMsg(B, { a: 'curar', id: h2.id }); ok(h2.vida === h2.vmax && !h2.fer.TD && B.gold === g0 - 3 * CVF.cura, 'o Estábulo curou (3 × ' + CVF.cura + ')');
  h2.fer.FE = 2; h2.vida = 60; S.cvDia = estDay() - 1; cvTick(Date.now()); ok(h2.fer.FE === 1 && h2.vida > 60, 'a cada dia, as feridas melhoram sozinhas');
  setTimeout = _st; sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
