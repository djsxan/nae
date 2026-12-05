/* v1.253.1 (05/12): a auto coleta nunca arranca toco (a árvore rebrota do toco) e tem "Mato da Herdade", que limpa
   pelo mesmo pedido do F e conta na missão; o capim cortado com a foice dentro da cerca também conta e não volta. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { };
  initNpcs(); estateLoad(); const H = hdRec(); H.dono = 'kael'; H.nomeDono = 'Kael'; H.passo = 1; H.mato = 0; hdApply();
  /* tocos fora */
  let toco = -1; for (let k = 0; k < WORLD.obj.length && toco < 0; k++) if (WORLD.obj[k] === O.STUMP && WORLD.bld[k] < 0) toco = k;
  G.me = { id: 'B', x: 0, y: 0, prof: { lenhador: 1 }, inv: { axe: 1 } };
  if (toco < 0) { toco = 600 * MAP_W + 560; setObj(toco, O.STUMP); }
  ok(toco >= 0 && !!gatherOf(WORLD.obj[toco]) && !acServe(toco, acRec('log')), 'a auto coleta de lenha não escolhe toco');
  ok(AC.recursos.some(r => r.k === 'mato'), 'tem a opção Mato da Herdade');
  /* mato da Herdade */
  const M = HD_MATO(); let mi = -1; for (let y = HD.box[1]; y <= HD.box[2] && mi < 0; y++) for (let x = hdX0(y); x <= hdX1(y); x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.TALLGRASS && WORLD.bld[i] < 0) { mi = i; break; } }
  if (mi < 0) { for (let y = HD.box[1] + 3; y <= HD.box[2] && mi < 0; y++) for (let x = hdX0(y) + 3; x <= hdX1(y); x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0) { setObj(i, O.TALLGRASS); mi = i; break; } } }
  const mx = mi % MAP_W, my = Math.floor(mi / MAP_W);
  ok(mi >= 0 && !!acServe(mi, acRec('mato')), 'capim dentro da cerca serve para Mato da Herdade');
  { let fora = -1; for (let k = 0; k < WORLD.obj.length && fora < 0; k++) if (WORLD.obj[k] === O.TALLGRASS && !hdDentro(k % MAP_W, Math.floor(k / MAP_W))) fora = k; ok(fora >= 0 && !acServe(fora, acRec('mato')), 'capim fora da Herdade não'); }
  G.me = { id: 'kael', x: mx + 0.5, y: my + 1.3, rx: mx + 0.5, ry: my + 1.3, z: 0, fl: 0, prof: {}, inv: {}, hp: 100 }; G.path = null; G.acol = null; G.keys.clear();
  acComeca('mato'); ok(G.acol && G.acol.k === 'mato', 'começa sem precisar de ferramenta');
  let t = 1000; env.length = 0; for (let k = 0; k < 6 && !env.some(m => m.t === 'hd'); k++) { acTick(t); t += 400; }
  const pedido = env.find(m => m.t === 'hd'); ok(pedido && pedido.a === 'limpar' && pedido.i >= 0 && hdDentro(pedido.i % MAP_W, Math.floor(pedido.i / MAP_W)), 'manda o mesmo pedido do F (limpar) para um mato da cerca');
  /* o anfitrião conta */
  const p = { id: 'kael', name: 'Kael', cls: 'knight', x: mx + 0.5, y: my + 1.3, inv: {}, hp: 100 }; S.players.kael = p; H.dono = estOwner(p);
  const _st = setTimeout; setTimeout = f => f(); try { hdMsg(p, { a: 'limpar', i: mi }); } finally { setTimeout = _st; }
  ok(WORLD.obj[mi] === O.NONE && H.mato === 1, 'limpar pelo pedido conta 1 na missão');
  /* foice comum dentro da cerca */
  const antes = H.mato; let gi = -1; for (let y = HD.box[1] + 3; y <= HD.box[2] && gi < 0; y++) for (let x = hdX0(y) + 3; x <= hdX1(y); x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && i !== mi) { gi = i; break; } }
  setObj(gi, O.TALLGRASS); const gx = gi % MAP_W, gy = Math.floor(gi / MAP_W); Object.assign(p, { x: gx, y: gy + 1, inv: { sickle: 1 }, prof: {}, buffs: {}, cst: 999, food: 100, gatherT: 0 }); COLETA.rende.sickle = 1; S.objBack = [];
  sendStat = () => { }; gather(p, { i: gi }); ok(WORLD.obj[gi] === O.NONE && H.mato === antes + 1, 'capim cortado com a foice na coleta comum dentro da cerca conta na missão');
  ok(!S.objBack.some(q => q.i === gi), 'e não volta a crescer');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
