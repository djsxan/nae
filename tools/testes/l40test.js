/* Lista 40 (v1.338.0): beira do deque sem faixa morta, pulo e subida, água na roda de emojis, clique no morador conversa. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; initNpcs(); estateLoad();
  /* bordas */
  G.me = { x: 0, y: 0, z: 0, fl: 0, inv: {} }; G.started = true; let tot = 0, ida = 0, volta = 0;
  for (const i of PALAF.tab) { const x = i % MAP_W, y = (i / MAP_W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + b) * MAP_W + x + a; if (WORLD.ground[j] !== T.WATER || PALAF.tab.has(j) || WORLD.obj[j]) continue; G.me.x = x; G.me.y = y; if (!freeAt(x, y, 0)) continue; tot++; let f = true, v = true; for (let t = 0; t <= 1.001; t += 0.05) if (!freeAt(x + a * t, y + b * t, 0)) f = false; for (let t = 1; t >= -0.001; t -= 0.05) if (!freeAt(x + a * t, y + b * t, 0)) v = false; ida += f; volta += v; } }
  ok(tot > 90 && ida === tot && volta === tot, 'deque: entra e sai da água em todas as ' + tot + ' bordas por onde se anda (entra ' + ida + ', sai ' + volta + ')');
  /* pulo e subida no servidor */
  hostOnClient('P', { t: 'hello', name: 'Pedro', cls: 'knight', lvl: 5, voc: 1, uid: 'pedro12345', skin: '', ver: VERSION }); const p = S.players.P; let x = 610, y = 686; Object.assign(p, { x, y, z: 0, fl: 0, fb: -1, lastMv: 0 }); env.length = 0;
  for (let k = 1; k <= 8; k++) { setT(getT() + 120); hostOnClient('P', { t: 'mv', x, y: y + k * 0.12, z: 0, d: 0, w: 1 }); }
  ok(p.y > 686.6 && env.some(m => m.t === 'anim' && m.a === 'deqpula'), 'do deque para a água: pula (' + p.y.toFixed(2) + ')'); setT(getT() + 2000); env.length = 0; const y1 = p.y;
  for (let k = 1; k <= 8; k++) { setT(getT() + 120); hostOnClient('P', { t: 'mv', x, y: y1 - k * 0.12, z: 0, d: 4, w: 1 }); }
  ok(p.y < 686.5 && env.some(m => m.t === 'anim' && m.a === 'deqsobe'), 'da água para o deque: se agarra e sobe (' + p.y.toFixed(2) + ')');
  ok(ACTS.deqpula && ACTS.deqsobe && ACT_MS.deqpula > 0, 'as duas animações existem');
  /* roda de emojis */
  G.me = Object.assign({}, p, { hasSkin: true, pots: { water: 3 }, bathing: false, downed: false }); const L = emoteList(); ok(L.some(e => e.k === 'l40beber'), 'a roda tem beber água: ' + L.filter(e => /^l40/.test(e.k)).map(e => e.n).join(', '));
  const man = []; Net.send = m => man.push(m); G.wheel = { sel: L.findIndex(e => e.k === 'l40beber') }; G.me.x = G.me.rx = 300; G.me.y = G.me.ry = 300; G.wheel = { sel: emoteList().findIndex(e => e.k === 'l40beber') }; closeEmoteWheel(true); ok(man.some(m => m.t === 'use' && m.k === 'water'), 'longe da água: bebe do cantil');
  /* clique no morador */
  const id = Object.keys(G.npcs || {})[0] || 'merchant'; G.npcs = G.npcs || {}; G.npcs.tst = { id: 'tst', kind: 'merchant', name: 'Teste', rx: G.me.x + 6, ry: G.me.y, x: G.me.x + 6, y: G.me.y }; findPath = () => [[G.me.x + 5, G.me.y]]; G.pendingNpc = null; l40Conversa('tst'); ok(G.pendingNpc === 'tst' && G.path, 'longe: anda até o morador e guarda a conversa');
  let abriu = null; const _od = openDialog; openDialog = i => { abriu = i; }; G.npcs.tst.rx = G.me.x + 1; l40Conversa('tst'); ok(abriu === 'tst', 'perto: abre a conversa na hora'); openDialog = _od;
  } catch (e) { ok(false, 'erro: ' + e.stack); } console.log(out.join('\\n')); console.log(out.filter(x => x.startsWith('ok')).length + ' ok, ' + out.filter(x => x.startsWith('FAIL')).length + ' FAIL'); })()`);
process.exit(0);
