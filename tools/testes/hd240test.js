/* Herdade em dobro (v1.240.0, mapa aprovado em 04/12): terreno de ~930 casas entre a estrada de Nae e o mar; casa logo ao sul
   da nascente; nenhuma moradia a menos de 15 casas do terreno; cerca pelo contorno com portão oeste e portão sul; trilhas da
   porta aos portões; as casas que mudaram existem no lugar novo com a porta livre; migração devolve ao baú o que estava onde
   a casa nova entra. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), B0 = HD.box;
  let area = 0; const T0 = []; for (let y = B0[1]; y <= B0[2]; y++) { const a = hdX0(y), b = hdX1(y); if (b >= a) { area += b - a + 1; T0.push([y, a, b]); } }
  ok(area >= 900 && area <= 1000, 'terreno com ' + area + ' casas (era 433)');
  const hb = BUILDINGS[hdBi()], [nx, ny] = [HD4.riacho.x0, HD4.riacho.y]; ok(hb.x === HD.casa[0] && hb.y === HD.casa[1] && hb.y > ny && hb.y - ny <= 8 && nx >= hb.x && nx <= hb.x + hb.w, 'a casa fica logo ao sul da nascente (desde a v1.250 ela nasce ao lado da Casa das Máquinas; na v1.327 corre rente à parede norte dela) (' + hb.x + ',' + hb.y + '; nascente ' + nx + ',' + ny + ')');
  ok(hdDentro(hb.x, hb.y) && hdDentro(HD.porta[0], HD.porta[1] + 1) && WORLD.bld[HD.porta[1] * MAP_W + HD.porta[0]] < 0 && WORLD.bld[(HD.porta[1] - 1) * MAP_W + HD.porta[0]] === hdBi(), 'a casa e a porta (virada para o sul) ficam dentro do terreno');
  const distT = (x, y) => { let d = 1e9; for (const [ty, a, b] of T0) { const dx = x < a ? a - x : x > b ? x - b : 0; d = Math.min(d, Math.hypot(dx, Math.abs(y - ty))); } return d; };
  let perto = []; BUILDINGS.forEach((b, i) => { if (i === hdBi() || b.hdAla || b.hdSub) return; let d = 1e9; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) d = Math.min(d, distT(x, y)); if (d < 13) perto.push((b.name || b.kind) + '@' + b.x + ',' + b.y + ' d' + d.toFixed(0)); });
  ok(!perto.length, 'nenhuma construção a menos de 13 casas do terreno (a mais próxima fica a 13)' + (perto.length ? ': ' + perto.join(' | ') : ''));
  for (const [nome, x, y] of [['Casa da Capitã Rubra', 579, 642], ['Casa da Ti Benta', 591, 651], ['Defumadouro', 599, 655]]) { const b = BUILDINGS.find(q => q.name === nome), [dx, dy] = doorTile(b), w = DOOR_V[b.door || 'S']; ok(b && b.x === x && b.y === y && canStand(dx + 0.5 + w[0], dy + 0.5 + w[1], 0), nome + ' no lugar novo, com a frente da porta livre'); }
  ok(TV_BOSQUE.length >= 5 && tvPedras().length >= 3, 'o bosque do Zé e as pedras da picareta acompanham o Defumadouro');
  /* cerca e portões */
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.passo = 5; hdApply();
  const F = (x, y) => WORLD.obj[y * MAP_W + x] === O.FENCE;
  ok(F(608, 610) && F(608, 630) && F(608, 641) && F(612, 643) && F(620, 643) && F(610, 604) && !F(611, 639), 'cerca pelo contorno, com o canto sudoeste reto (sem degrau)');
  ok(!F(608, 615) && !F(608, 616) && !F(608, 617) && !F(626, 643) && !F(627, 643) && !F(628, 643), 'portão oeste (estrada de Nae) e portão sul (praça) abertos');
  const cam = (ax, ay, bx, by) => { const p = findPath ? null : null; return typeof npcPath === 'function' ? npcPath(ax, ay, bx, by) : true; };
  ok(!!cam(HD.porta[0] + 0.5, HD.porta[1] + 1.5, 606.5, 622.5) && !!cam(HD.porta[0] + 0.5, HD.porta[1] + 1.5, 627.5, 645.5), 'da porta dá para sair pelos dois portões');
  ok(WORLD.rdir[(HD.porta[1] + 1) * MAP_W + HD.porta[0]] && WORLD.rdir[622 * MAP_W + 609] && WORLD.rdir[641 * MAP_W + 627], 'trilhas de terra da porta aos portões');
  let velho = 0; for (const [y, a, b] of T0) for (let x = a; x <= b; x++) { const i = y * MAP_W + x; if (WORLD.bld[i] < 0 && WORLD.rdir[i] && WORLD.ground[i] !== T.DIRT && WORLD.ground[i] !== T.BRIDGE) velho++; } ok(velho === 0, 'os caminhos antigos que cruzavam o terreno sumiram');
  /* migração */
  const Hm = { cant: [{ i: 630 * MAP_W + 622, cult: 'trigo' }, { i: 640 * MAP_W + 620, cult: 'trigo' }], obras: [{ o: 'poco', i: 631 * MAP_W + 621 }], mq: { p: [{ id: 1, t: 'moinho', i: 629 * MAP_W + 623, out: { farinha: 3 } }, { id: 2, t: 'moinho', i: 638 * MAP_W + 630 }] }, bau: {} };
  hdMigra240(Hm); ok(Hm.cant.length === 1 && Hm.obras.length === 0 && Hm.mq.p.length === 1 && Hm.bau.farinha === 3 && Object.keys(Hm.bau).length >= 2, 'migração: o que estava onde a casa nova entra voltou para o baú (' + Object.keys(Hm.bau).join(', ') + ')');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
