/* v1.262 (06/12): o mundo usa o equipamento — guardas com as peças (Guarda de cota de malha e elmo de nasal; guardas das
   casas com a sobreveste), alforje de cavalo largado pode ser levado por um morador, cinto no controle (LT + direcional),
   arreio de tiro no cavalo atrelado. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
if (process.env.EXTRA) J.run(require('fs').readFileSync(process.env.EXTRA, 'utf8'));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), falas = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t); sfx = () => { };
  initNpcs(); estateLoad();
  /* guardas: o visual próprio continua */
  const casa = HOUSES[0]; ok(!npcLookOf('guard').pcaOn && !npcLookOf('hh_guard_' + casa.id).pcaOn, 'os guardas mantêm a armadura própria (não viram peças genéricas)');
  /* alforje largado */
  const p = { id: 'k', name: 'Kael', cls: 'knight', voc: 1, lvl: 3, x: 300, y: 300, fl: 0, inv: {}, gold: 0, hp: 100, feats: {}, prof: {}, pots: { hp: 0, mp: 0, band: 0 } }; S.players.k = p; const L = cvRec();
  L.h.c1 = { id: 'c1', dono: estOwner(p), nomeDono: 'Kael', nome: 'Trovão', pel: 'baio', est: 'solto', x: 340, y: 340, fol: 100, vida: 100, vinc: 0, alf: 'alforje_m', alfInv: { log: 5, apple: 2, ore: 3 } }; const r = cvRt(L.h.c1);
  const n = Object.values(S.npcs).find(q => !q.dead && !q.role && !/guard|^hh_|^k_/.test(String(q.kind)) && q.kind !== 'guard'); Object.assign(n, { x: r.x + 0.6, y: r.y, fl: 0, downed: false, pkInv: null }); const _r = Math.random; Math.random = () => 0.01;
  let t = 1000000; meqAlforje(t); ok(Object.keys(L.h.c1.alfInv).length === 3 && L.h.c1._so === t, 'dono longe: começa a contar, ninguém mexe ainda'); meqAlforje(t + 60000); ok(Object.keys(L.h.c1.alfInv).length === 3, 'com um minuto, ainda não');
  falas.length = 0; meqAlforje(t + MEQ.espera + 1000); ok(Object.keys(L.h.c1.alfInv).length === 1 && n.pkInv && Object.keys(n.pkInv).length === 2 && n.pkOwn === estOwner(p), 'depois de três minutos, um morador ao lado leva dois tipos de item num saco'); ok(falas.some(x => /alforje de Trovão/.test(x)), 'o dono é avisado');
  const antes = JSON.stringify(L.h.c1.alfInv); Object.assign(p, { x: r.x + 3, y: r.y }); meqAlforje(t + MEQ.espera * 3); ok(JSON.stringify(L.h.c1.alfInv) === antes && !L.h.c1._so, 'com o dono por perto, ninguém mexe'); Math.random = _r;
  const g2 = Object.values(S.npcs).find(q => q.kind === 'guard'); if (g2) { Object.assign(p, { x: 300, y: 300 }); n.x = 10; n.y = 10; Object.assign(g2, { x: r.x + 0.5, y: r.y, fl: 0 }); L.h.c1._so = 1; Math.random = () => 0.01; meqAlforje(t + MEQ.espera * 5); Math.random = _r; ok(JSON.stringify(L.h.c1.alfInv) === antes, 'guarda não furta'); }
  /* arreio do cavalo atrelado */
  L.h.c1.sela = 'sela_s'; ok(c26GearCode(L.h.c1) === 12, 'cavalo solto: sela e alforje'); L.h.c1.atr = 1; ok(c26GearCode(L.h.c1) === 112, 'atrelado: o desenho ganha o arreio de tiro');
  /* controle */
  ok(PAD_MAPA.some(q => /LT \+/.test(q[0]) && /cinto/.test(q[1])), 'o mapa dos botões mostra LT + direcional para o cinto');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
