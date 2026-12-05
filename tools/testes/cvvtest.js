/* Vínculo do cavalo (v1.234.0): níveis por pontos, montar dá pontos, escovar (escova, 1 por dia), alimentar (até 3 por dia,
   devolve fôlego), fôlego máximo e alcance do assobio pelo nível, susto com monstro (solto foge e não deixa montar; F acalma),
   montado empina e às vezes derruba, empinar com Espaço só no nível 2, derrapar só no 3, nível 4 nunca se assusta, lista leva o vínculo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const near0 = near, ev = []; near = (x, y, m, ...a) => { ev.push(m); return near0(x, y, m, ...a); }; const _r = Math.random;
  initNpcs(); estateLoad(); const st = cvEstabulo(); S.monsters = {};
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 3000;
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); const h = cvSolto(B), r = cvRt(h); cvMigra(h);
  ok(cvNiv(h) === 1 && cvFolMax(h) === 100, 'cavalo novo: vínculo 1 (Desconfiado), fôlego 100');
  ok(cvNivXp(99) === 1 && cvNivXp(100) === 2 && cvNivXp(300) === 3 && cvNivXp(700) === 4, 'níveis em 100, 300 e 700 pontos');
  for (let y = 150; y <= 175; y++) for (let x = 214; x <= 240; x++) { const i = y * MAP_W + x; if (WORLD.obj[i]) WORLD.obj[i] = O.NONE; }
  Object.assign(r, { x: 226.5, y: 162.5, dir: 2 }); Object.assign(B, { x: r.x + 1, y: r.y });
  /* 1. escovar */
  cvMsg(B, { a: 'escovar' }); ok(!h.vinc && msgs.some(t => /Escova de Cavalo/.test(t)), 'sem escova não escova');
  Object.assign(B, { x: st.x, y: st.y }); const g0 = B.gold; cvMsg(B, { a: 'comprarescova' }); ok(B.inv.escova === 1 && B.gold === g0 - CVV.escova.preco, 'comprou a escova no Estábulo');
  Object.assign(B, { x: r.x + 1, y: r.y }); cvMsg(B, { a: 'escovar' }); ok(h.vinc === CVV.escova.xp && B.inv.escova === 1, 'escovou: +' + CVV.escova.xp + ' (a escova não gasta)');
  cvMsg(B, { a: 'escovar' }); ok(h.vinc === CVV.escova.xp && msgs.some(t => /já foi escovado hoje/.test(t)), 'só uma vez por dia');
  /* 2. alimentar */
  B.inv.apple = 5; h.fol = 40; for (let k = 0; k < 4; k++) cvMsg(B, { a: 'alimentar' });
  ok(h.vinc === CVV.escova.xp + 3 * CVV.comer.xp && B.inv.apple === 2 && msgs.some(t => /comeu o bastante/.test(t)), 'comeu 3 maçãs (a 4ª não): +' + 3 * CVV.comer.xp);
  ok(h.fol >= 40 + 2 * CVV.comer.fol, 'comer devolve fôlego (' + Math.round(h.fol) + ')');
  /* 3. montar dá pontos */
  cvMsg(B, { a: 'montar' }); ok(B.cav === h.id, 'montou'); const v0 = h.vinc; for (let k = 0; k < 22; k++) { S.cvT = Date.now() - 1000; r.n = 1; cvTick(Date.now()); } ok(h.vinc === v0 + 1, 'andar montado 20 s: +1');
  /* 4. empinar e derrapar pedem nível */
  msgs.length = 0; ev.length = 0; cvMsg(B, { a: 'empinar' }); ok(!ev.some(m => m.t === 'cvempina') && msgs.some(t => /nível 2/.test(t)), 'nível 1: não empina com Espaço');
  sent.length = 0; h.vinc = 95; cvVinc(h, 10, B); ok(cvNiv(h) === 2 && sent.some(m => m.t === 'cvvinc' && /Acostumado/.test(m.txt)), 'subiu para o nível 2 e o dono é avisado');
  ok(cvFolMax(h) === 110, 'nível 2: fôlego 110');
  cvMsg(B, { a: 'empinar' }); ok(ev.some(m => m.t === 'cvempina'), 'nível 2: Espaço empina');
  msgs.length = 0; ev.length = 0; cvMsg(B, { a: 'derrapa' }); ok(!ev.some(m => m.t === 'cvderrapa') && msgs.some(t => /nível 3/.test(t)), 'nível 2: ainda não derrapa');
  h.vinc = 300; cvMsg(B, { a: 'derrapa' }); ok(ev.some(m => m.t === 'cvderrapa') && r.n === 0, 'nível 3: derrapa e para');
  /* 5. assobio pelo nível */
  cvDesmonta(B); h.vinc = 0; Object.assign(B, { x: r.x + 80, y: r.y }); msgs.length = 0; cvMsg(B, { a: 'assobio' }); ok(!r.alvo && msgs.some(t => /longe demais/.test(t)), 'nível 1: a 80 casas não ouve o assobio');
  h.vinc = 300; cvMsg(B, { a: 'assobio' }); ok(r.alvo === 'B', 'nível 3: a 80 casas ouve'); r.alvo = null;
  /* 6. susto com monstro, solto */
  h.vinc = 0; const mt = Object.keys(MON).find(k => !CVV.medo.includes(k));   /* lista 22: bicho pequeno (rato, aranha, javali...) não assusta: o teste usa um monstro de verdade */ S.monsters.m1 = { id: 'm1', type: mt, x: r.x + 3, y: r.y, hp: 50 }; Math.random = () => 0.1; r.vT = 0; ev.length = 0; cvViuMonstro(h, r, Date.now()); Math.random = _r;
  ok(r.susto && ev.some(m => m.t === 'cvempina'), 'monstro perto: o cavalo se assusta e empina');
  ok(!r.foge || r.foge.x < r.x, 'foge para longe do monstro');
  Object.assign(B, { x: r.x + 1, y: r.y }); msgs.length = 0; cvMsg(B, { a: 'montar' }); ok(!B.cav && msgs.some(t => /assustado/.test(t)), 'assustado não deixa montar');
  r.vT = 0; const s0 = r.susto; cvViuMonstro(h, r, Date.now()); ok(r.susto === s0, 'o mesmo monstro não assusta de novo');
  const vv = h.vinc; Object.assign(B, { x: r.x + 1, y: r.y }); cvMsg(B, { a: 'acalmar' }); ok(!r.susto && h.vinc === vv + CVV.calma, 'F acalma: +' + CVV.calma);
  delete S.monsters.m1;
  /* 7. montado: empina e derruba */
  Object.assign(B, { x: r.x + 0.5, y: r.y }); cvMsg(B, { a: 'montar' }); ok(B.cav === h.id, 'montou de novo'); r.sustoCd = 0; S.monsters.m2 = { id: 'm2', type: mt, x: r.x + 3, y: r.y, hp: 50 }; r.vT = 0; Math.random = () => 0.1; cvViuMonstro(h, r, Date.now()); Math.random = _r;
  ok(!B.cav && msgs.some(t => /te derrubou/.test(t)), 'nível 1, susto montado: derrubou o cavaleiro');
  /* 8. nível 4 nunca se assusta */
  delete S.monsters.m2; r.susto = 0; r.sustoCd = 0; h.vinc = 700; S.monsters.m3 = { id: 'm3', type: mt, x: r.x + 3, y: r.y, hp: 50 }; r.vT = 0; Math.random = () => 0; cvViuMonstro(h, r, Date.now()); Math.random = _r; ok(!r.susto, 'nível 4 (Inseparável): monstro perto não assusta');
  delete S.monsters.m3;
  /* 9. a lista leva o vínculo para o dono */
  sent.length = 0; S.cvEnv = 0; Object.assign(B, { x: r.x + 1, y: r.y }); cvTick(Date.now()); const m = sent.find(q => q.t === 'cvs'); ok(m && m.l[0][14] === 700, 'a lista leva o vínculo do seu cavalo');
  ok(JSON.stringify(cvRec().h[h.id]).includes('"vinc":700'), 'o vínculo fica salvo no reino');
  near = near0; sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
