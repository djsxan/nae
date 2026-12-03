/* Cavalos (v1.232.0): comprar no Estábulo, limite de 3, um solto por vez, retirar e guardar, montar, andar rápido montado,
   fôlego por andadura, cansaço (trote e às vezes empina), assobio, não entra em prédio, cair derrubado desmonta, salvo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 2000;
  ok(st && BUILDINGS[st.bi].kind === 'stable', 'o Estábulo existe e tem porta');
  /* 1. comprar */
  Object.assign(B, { x: CENTER, y: CENTER, fl: 0 }); cvMsg(B, { a: 'comprar', pel: 'baio' }); ok(!Object.keys(L.h).length && msgs.some(t => /Estábulo/.test(t)), 'longe do estábulo não compra');
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); cvMsg(B, { a: 'comprar', pel: 'preto' }); cvMsg(B, { a: 'comprar', pel: 'pampa' }); cvMsg(B, { a: 'comprar', pel: 'alazao' });
  const H = cvDe(B); ok(H.length === 3 && B.gold === 2000 - 3 * CAVJ.preco && msgs.some(t => /no máximo 3/.test(t)), 'comprou 3 cavalos (o 4º não cabe)');
  ok(H.filter(h => h.est === 'solto').length === 1 && H[0].est === 'solto', 'só o primeiro fica solto; os outros vão para o estábulo');
  /* 2. retirar troca o solto */
  cvMsg(B, { a: 'retirar', id: H[1].id }); ok(H[1].est === 'solto' && H[0].est === 'estabulo', 'retirar outro guarda o que estava solto');
  /* 3. montar */
  const h = cvSolto(B), r = cvRt(h); Object.assign(B, { x: r.x + 3, y: r.y }); cvMsg(B, { a: 'montar' }); ok(!B.cav, 'longe do cavalo não monta');
  Object.assign(B, { x: r.x + 1, y: r.y }); cvMsg(B, { a: 'montar' }); ok(B.cav === h.id && r.rider === 'B', 'montou');
  /* 4. andar rápido montado (galope) é aceito */
  const [ddx, ddy] = [[7.5, 0], [-7.5, 0], [0, 7.5], [0, -7.5], [5.3, 5.3], [-5.3, 5.3], [5.3, -5.3], [-5.3, -5.3]].find(([a, b]) => canStandZ(B.x + a, B.y + b, 0, 0.18, 0, -1) && WORLD.bld[tileAt(B.x + a, B.y + b)] < 0); B.lastMv = now_() - 1000; const x0 = B.x, y0 = B.y; hostOnClient('B', { t: 'mv', x: B.x + ddx, y: B.y + ddy, z: 0, d: 2, w: 1, cg: 4 }); ok(Math.abs(B.x - (x0 + ddx)) + Math.abs(B.y - (y0 + ddy)) < 0.01 && r.n === 4, 'montado, um passo de disparada (7,5 casas em 1 s) é aceito');
  cvDesmonta(B); B.lastMv = now_() - 1000; const x1 = B.x, y1 = B.y; hostOnClient('B', { t: 'mv', x: B.x - ddx, y: B.y - ddy, z: 0, d: 2, w: 1 }); ok(Math.abs(B.x - x1) + Math.abs(B.y - y1) < 0.01, 'a pé, o mesmo passo não é aceito');
  Object.assign(B, { x: r.x + 0.5, y: r.y }); cvMsg(B, { a: 'montar' });
  /* 5. fôlego: disparada gasta, parado recupera */
  r.n = 4; const f0 = h.fol; S.cvT = Date.now() - 1000; for (let k = 0; k < 5; k++) { S.cvT = Date.now() - 1000; r.n = 4; cvTick(Date.now()); } ok(h.fol < f0 - 40, 'disparada gasta fôlego rápido (' + Math.round(f0) + ' → ' + Math.round(h.fol) + ')');
  /* 6. sem fôlego: trota, ou empina e derruba */
  const _r = Math.random; Math.random = () => 0.9; h.fol = 0.5; S.cvT = Date.now() - 1000; r.n = 4; cvTick(Date.now()); Math.random = _r; ok(r.exausto && B.cav && msgs.some(t => /sem fôlego/.test(t)), 'sem fôlego: avisa e só trota');
  B.lastMv = now_() - 1000; hostOnClient('B', { t: 'mv', x: B.x + 1, y: B.y, z: 0, d: 2, w: 1, cg: 4 }); ok(r.n === 2, 'cansado, a andadura fica no trote');
  for (let k = 0; k < 8; k++) { S.cvT = Date.now() - 1000; r.n = 0; cvTick(Date.now()); } ok(!r.exausto && h.fol >= CAVJ.cansado, 'parado, recupera o fôlego');
  r.exausto = 0; Math.random = () => 0.1; h.fol = 0.5; S.cvT = Date.now() - 1000; r.n = 4; cvTick(Date.now()); Math.random = _r; ok(!B.cav && msgs.some(t => /empinou/.test(t)), 'às vezes, sem fôlego, empina e derruba o cavaleiro');
  /* 7. assobio */
  Object.assign(B, { x: r.x + 12, y: r.y }); cvMsg(B, { a: 'assobio' }); ok(r.alvo === 'B', 'assobio: o cavalo vem');
  for (let k = 0; k < 40; k++) { S.cvT = Date.now() - 200; cvTick(Date.now()); } ok(dist(r.x, r.y, B.x, B.y) < 2, 'o cavalo chegou perto (' + dist(r.x, r.y, B.x, B.y).toFixed(1) + ')');
  Object.assign(B, { x: r.x + 500, y: r.y }); cvMsg(B, { a: 'assobio' }); ok(!r.alvo && msgs.some(t => /longe demais/.test(t)), 'longe demais não ouve');
  /* 8. não entra em prédio */
  Object.assign(B, { x: r.x + 0.5, y: r.y }); cvMsg(B, { a: 'montar' }); const bb = BUILDINGS[st.bi]; B.lastMv = now_() - 1000; hostOnClient('B', { t: 'mv', x: bb.x + 1.5, y: bb.y + 1.5, z: 0, d: 2, w: 1, cg: 1 }); ok(!B.cav && msgs.some(t => /não entra em prédio/.test(t)), 'cavalo não entra em prédio: desce na porta');
  /* 9. derrubado desmonta */
  Object.assign(B, { x: r.x + 0.5, y: r.y }); cvMsg(B, { a: 'montar' }); B.hp = 1; damagePlayer(B, 500, null); ok(!B.cav || !B.downed, 'derrubado, desmonta (' + (B.downed ? 'caído' : 'de pé') + ')');
  /* 10. guardar no estábulo */
  B.downed = null; B.hp = 100; if (B.cav) cvDesmonta(B); Object.assign(r, { x: st.x + 1, y: st.y + 1 }); Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'guardar', id: h.id }); ok(h.est === 'estabulo' && !cvSolto(B), 'guardou o cavalo no estábulo');
  /* 11. lista para quem está perto, com o dono marcado */
  cvMsg(B, { a: 'retirar', id: H[2].id }); sent.length = 0; S.cvEnv = 0; cvTick(Date.now()); const m = sent.find(q => q.t === 'cvs'); ok(m && m.l.length === 1 && m.l[0][8] === 1, 'quem está perto recebe o cavalo (marcado como seu)');
  ok(JSON.stringify(cvRec().h[H[2].id]).includes('pampa'), 'os cavalos ficam salvos no reino');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
