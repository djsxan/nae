/* Torres da Passarela (v1.340.0): plantas, elevador e espiral, passarela, suíte, moradia, zelador. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('ERRO ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = () => { }; Net.toOthers = () => { }; initNpcs(); estateLoad();
  const T = torresBi(), O = BUILDINGS[T[0]], L = BUILDINGS[T[1]]; ok(O && L && O.x + O.w + 4 === L.x, 'duas torres com a rua de 4 casas no meio (' + T + ')');
  let camas = 0; for (const fl of [1, 2, 3, 4]) camas += dormSlots(T[0], fl).length; for (const fl of [1, 2]) camas += dormSlots(T[1], fl).length; ok(camas === 48, '48 camas nos apartamentos (' + camas + ')');
  ok(PROPS_BY.apTPS && PROPS_BY.apTPS.buy === 12000, 'a suíte está à venda por 12 mil');
  /* caminho: da porta a cada cama, em todos os andares */
  const ruins = []; for (const [bi, fls] of [[T[0], [0, 1, 2, 3, 4, 5]], [T[1], [0, 1, 2, 3, 4, 5]]]) { const b = BUILDINGS[bi]; for (const fl of fls) { const Lo = interiorLayout(b, fl); const ini = fl === 0 ? worldToLocal(b, ...doorTile(b)).map(Math.floor) : (stairSpec(b, Math.min(fl, b.liftMax != null && fl > b.liftMax ? fl - 1 : fl - 1))).arrive;
      const A = TORRES.A, D = TORRES.D, bloq = new Set(); for (const f of Lo.F) if (f.b || /bed|chest|table|counter|stove|bar|vtub|vsofa|ofuro|planter|trough|vmoonbed|fireplace|bookcase|shelf|crate|barrel|lift|spiral/.test(f.t)) for (let i = f.i; i < f.i + (f.w || 1); i++) for (let j = f.j; j < f.j + (f.h || 1); j++) bloq.add(i + ',' + j);
      const W = iwallsLocal(b, fl) || [], corta = (a, c, d, e) => W.some(([u0, v0, u1, v1]) => { if (u0 === u1) { const x = u0; return (a + 0.5 - x) * (d + 0.5 - x) < 0 && Math.min(v0, v1) <= c && Math.max(v0, v1) >= c + 1; } const y = v0; return (c + 0.5 - y) * (e + 0.5 - y) < 0 && Math.min(u0, u1) <= a && Math.max(u0, u1) >= a + 1; });
      const vis = new Set([ini.join()]), fila = [ini]; while (fila.length) { const [a, c] = fila.shift(); for (const [da, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = a + da, e = c + dc; if (d < 0 || e < 0 || d >= A || e >= D || vis.has(d + ',' + e) || bloq.has(d + ',' + e) || corta(a, c, d, e)) continue; vis.add(d + ',' + e); fila.push([d, e]); } }
      for (const f of Lo.F) if (/bed|vmoonbed/.test(f.t)) { const viz = [[f.i - 1, f.j], [f.i + 1, f.j], [f.i, f.j - 1], [f.i, f.j + (f.h || 1)], [f.i - 1, f.j + 1], [f.i + 1, f.j + 1]]; if (!viz.some(q => vis.has(q.join()))) ruins.push(b.torre + '/' + fl + ' ' + f.t + '@' + f.i + ',' + f.j); } } }
  ok(!ruins.length, 'toda cama tem caminho a partir do elevador ou da porta' + (ruins.length ? ': ' + ruins.join(' | ') : ''));
  /* elevador e espiral */
  hostOnClient('P', { t: 'hello', name: 'Pedro', cls: 'knight', lvl: 5, voc: 1, uid: 'pedro12345', skin: '', ver: VERSION }); const p = S.players.P, sw = stairWorld(O, 0);
  Object.assign(p, { x: (sw.L[0] + sw.U[0]) / 2 + 0.3, y: (sw.L[1] + sw.U[1]) / 2 + 0.3, fl: 0, fb: -1 }); hostOnClient('P', { t: 'floor', b: T[0], to: 2, lift: 1 }); ok(p.fl === 2 && p.fb === T[0], 'elevador da Oeste leva ao 2º');
  /* passarela */
  const [px, py] = localToWorld(O, 9.38, 3.5); Object.assign(p, { x: px - 0.3, y: py, lastMv: 0 }); env.length = 0; setT(getT() + 200); hostOnClient('P', { t: 'mv', x: px, y: py, z: 0, d: 2, w: 1 }); ok(p.fb === T[1] && p.fl === 2 && env.some(m => m.t === 'tp'), 'a passarela leva à Torre Leste' + (p.fb === T[1] ? '' : ' (ficou em ' + worldToLocal(O, p.x, p.y).map(v => v.toFixed(2)) + ', anda ' + canStandFloor(px, py, T[0], 2, 0.22) + ')'));
  const [qx, qy] = localToWorld(L, 0.62, 3.5); setT(getT() + 2000); Object.assign(p, { x: qx + 0.3, y: qy, lastMv: 0 }); hostOnClient('P', { t: 'mv', x: qx, y: qy, z: 0, d: 6, w: 1 }); ok(p.fb === T[0], 'e volta para a Oeste');
  /* elevador da Leste para no 3º; a espiral sobe ao 4º */
  const sl = stairWorld(L, 0); Object.assign(p, { fb: T[1], fl: 2, x: (sl.L[0] + sl.U[0]) / 2 + 0.3, y: (sl.L[1] + sl.U[1]) / 2 + 0.3 }); hostOnClient('P', { t: 'floor', b: T[1], to: 4, lift: 1 }); ok(p.fl === 2, 'o elevador da Leste não vai ao 4º');
  hostOnClient('P', { t: 'floor', b: T[1], to: 3, lift: 1 }); ok(p.fl === 3, 'vai ao 3º (a suíte, sem dono, aberta para visita)');
  const es = stairWorld(L, 3); Object.assign(p, { x: es.L[0], y: es.L[1] }); hostOnClient('P', { t: 'floor', b: T[1], to: 4 }); ok(p.fl === 4, 'a espiral sobe ao 4º');
  /* suíte com dono: outro não sobe */
  S.estate.r.apTPS = { owner: 'outro|dono' }; Object.assign(p, { fl: 2, x: (sl.L[0] + sl.U[0]) / 2 + 0.3, y: (sl.L[1] + sl.U[1]) / 2 + 0.3 }); env.length = 0; hostOnClient('P', { t: 'floor', b: T[1], to: 3, lift: 1 }); ok(p.fl === 2 && env.some(m => /tem dono/.test(m.text || '')), 'suíte comprada: quem não é o dono não sobe'); delete S.estate.r.apTPS;
  /* moradia */
  const casas = popCasas(), tc = casas.filter(c => T.includes(c.bi)); ok(tc.length === 2 && tc.reduce((s, c) => s + c.beds, 0) >= 48, 'as torres entram na conta de camas da cidade (' + tc.map(c => c.beds) + ')');
  const n = Object.values(S.npcs).find(q => q.home != null && !q.dead && !q.transient && !/^tp_/.test(q.id)); n.home = T[0]; const c = dormSlotOf(n.id); ok(c && c.bi === T[0] && c.fl >= 1, 'quem mora na torre dorme no andar dele (' + (c && c.fl) + ')');
  const m2 = Object.values(S.npcs).find(q => q !== n && q.home != null && !q.dead && !q.transient && !/^tp_/.test(q.id)); m2.homeless = true; S.tpT = 0; estateTick(now_() + 30000); ok(T.includes(m2.home) && !m2.homeless, 'despejado ganha apartamento');
  ok(S.npcs.tp_zelador && S.npcs.tp_tav, 'zelador e taverneira estão lá'); env.length = 0; Object.assign(p, { fl: 0, fb: -1, x: S.npcs.tp_zelador.x + 1, y: S.npcs.tp_zelador.y }); hostOnClient('P', { t: 'npc', n: 'tp_zelador', a: 'tpmora' }); ok(env.some(m => m.t === 'npc' && /Moram aqui|Ainda ninguém/.test(m.text)), 'o zelador sabe quem mora');
  } catch (e) { ok(false, 'erro: ' + e.stack); } console.log(out.join('\\n')); console.log(out.filter(x => x.startsWith('ok')).length + ' ok, ' + out.filter(x => x.startsWith('FAIL')).length + ' FAIL'); })()`);
process.exit(0);
