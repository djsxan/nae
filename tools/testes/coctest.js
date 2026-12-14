/* Carroça Militar e Coche (v1.330.0, lista 37): comprar, estacionar, dirigir pela estrada sem entrar em parede, ritmo, campo,
   caronas e lugares, empregado que sobe junto, proteção, carga, porta fechada, trazer, sair do jogo lá de dentro. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => env.push([id, m]); Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  initNpcs(); estateLoad(); ok(COC_NPCS.length === 2 && COC_NPCS.every(d => S.npcs[d.id]), 'os dois vendedores estão no mundo: ' + COC_NPCS.map(d => d.id + ' ' + d.at).join(' · '));
  const entra = (id, name) => { hostOnClient(id, { t: 'hello', name, cls: 'knight', lvl: 5, voc: 1, uid: name.toLowerCase() + '1234', skin: '', ver: VERSION }); return S.players[id]; }, A = entra('A', 'Alda'), B = entra('B', 'Beto'); A.gold = 100;
  const junto = (p, n) => Object.assign(p, { x: n.x + 0.8, y: n.y, z: 0, fl: 0, fb: -1 }), diz = r => msgs.slice(-3).some(t => r.test(t)), manda = (id, m) => hostOnClient(id, Object.assign({ t: 'coc' }, m));
  const passa = s => { for (let k = 0; k < s * 10; k++) { setT(getT() + 100); S.cocT = Date.now() - 100; cocTick(); } };
  /* comprar */
  junto(A, S.npcs.coc_bras); npcAction(A, { n: 'coc_bras', a: 'cocloja', tp: 'mil' }); ok(env.some(e => e[0] === 'A' && e[1].t === 'cocloja' && e[1].tp === 'mil'), 'a loja abre falando com o Intendente');
  manda('A', { a: 'compra', tp: 'mil' }); ok(!cocDe(A).length && diz(/1200 de ouro/), 'sem ouro não compra'); A.gold = 9000; manda('A', { a: 'compra', tp: 'mil' }); const V = cocDe(A)[0];
  ok(V && A.gold === 7800, 'a carroça custa 1200'); ok(V && cocCabe(V.x, V.y, V.a, true) && dist(V.x, V.y, S.npcs.coc_bras.x, S.npcs.coc_bras.y) < 15, 'nasce estacionada perto, em lugar que cabe inteira (' + (V && [V.x, V.y, V.a.toFixed(2)]) + ', estrada ' + (V && estradaEm(V.x, V.y)) + ')');
  manda('A', { a: 'compra', tp: 'mil' }); ok(cocDe(A).length === 1, 'só uma de cada tipo'); junto(A, S.npcs.coc_teo); manda('A', { a: 'compra', tp: 'coche' }); const K = cocDe(A)[1]; ok(K && K.tp === 'coche' && A.gold === 5300, 'o Coche custa 2500, no Estábulo');
  /* subir */
  A.x = V.x + 8; A.y = V.y; manda('A', { a: 'sobe', id: V.id }); ok(!A.coc, 'de longe não sobe'); const lado = p => { const s = cocLado(V); p.x = s[0]; p.y = s[1]; }; lado(A); manda('A', { a: 'sobe', id: V.id }); ok(A.coc && A.coc.l === 0, 'o dono assume as rédeas');
  lado(B); manda('B', { a: 'sobe', id: V.id }); ok(B.coc && B.coc.l === 1, 'outro jogador sobe de carona'); { const x0 = B.x; hostOnClient('B', { t: 'mv', x: B.x + 1, y: B.y }); ok(B.x === x0, 'dentro, ninguém anda sozinho'); }
  { const C = entra('C', 'Caio'), D = entra('D', 'Duda'), E = entra('E', 'Enzo'), F = entra('F', 'Fina'), Q = entra('Q', 'Quim'); for (const p of [C, D, E, F]) { lado(p); manda(p.id, { a: 'sobe', id: V.id }); } ok([C, D, E, F].every(p => p.coc) && Object.keys(cocRt(V).lug).length === 6, 'cabem 6 pessoas, contando quem dirige'); lado(Q); manda('Q', { a: 'sobe', id: V.id }); ok(!Q.coc && diz(/Não há lugar/), 'a sétima fica'); for (const p of [C, D, E, F, Q]) hostOnLeave(p.id); passa(0.2); ok(Object.keys(cocRt(V).lug).length === 2, 'quem sai do jogo deixa o lugar'); }
  /* dirigir: do campo aberto, na estrada e fora dela */
  const reta = (estr) => { for (let y = 200; y < 620; y++) for (let x = 200; x < 560; x++) { let b = 1; for (let k = -3; k < 14 && b; k++) if (!cocLivre(x + k, y) || !cocLivre(x + k, y + 0.5) || !cocLivre(x + k, y - 0.5) || !!cavEstradaEm(x + k, y) !== estr) b = 0; if (b) return [x, y]; } }, poe = (W, q, a) => { Object.assign(W, { x: q[0], y: q[1], a: a || 0 }); Object.assign(cocRt(W), { v: 0, alvo: null, preso: 0 }); };
  const E1 = reta(true), C1 = reta(false); ok(E1 && C1, 'achei um trecho de estrada e um de campo (' + E1 + ' · ' + C1 + ')');
  const mede = (q, n) => { poe(V, q); manda('A', { a: 'guia', r: 0, n }); passa(4); const v = cocRt(V).v; return v; }; const vE = mede(E1, 2), vC = mede(C1, 2), vP = mede(C1, 1);
  ok(Math.abs(vE - 2.9) < 0.05, 'na estrada, ritmo normal: ' + vE.toFixed(2) + ' casas por segundo'); ok(vC < vE && vC > 2, 'no campo anda menos: ' + vC.toFixed(2)); ok(vP < vC, 'o passeio é mais devagar: ' + vP.toFixed(2)); ok(dist(A.x, A.y, V.x, V.y) < 2 && dist(B.x, B.y, V.x, V.y) < 2, 'quem está dentro vai junto');
  manda('A', { a: 'guia', r: null }); passa(3); ok(cocRt(V).v === 0, 'soltou a direção: para'); { const x = V.x; manda('B', { a: 'guia', r: 0, n: 3 }); passa(1); ok(V.x === x, 'carona não dirige'); }
  poe(V, C1); manda('A', { a: 'guia', r: Math.PI / 2, n: 1 }); passa(0.3); ok(Math.abs(V.a) < 0.6, 'não gira de repente (' + V.a.toFixed(2) + ' em 0,3 s)'); passa(4); ok(Math.abs(carNorm(V.a - Math.PI / 2)) < 0.7, 'mas chega ao rumo pedido (' + V.a.toFixed(2) + ')');
  /* nunca entra em prédio nem na água: passeio às cegas pela cidade */
  { let ruim = 0, andou = 0; const s0 = cocVaga(S.npcs.coc_bras.x, S.npcs.coc_bras.y, 14); poe(V, [s0.x, s0.y], s0.a); for (let k = 0; k < 60; k++) { const x = V.x, y = V.y; manda('A', { a: 'guia', r: (k * 2.399) % 6.283, n: 3 }); passa(2); andou += dist(x, y, V.x, V.y); const i = tileAt(V.x, V.y); if (WORLD.bld[i] >= 0 || WORLD.ground[i] === T.WATER || !canStandZ(V.x, V.y, 0, 0.1, 0, -1)) ruim++; } ok(!ruim && andou > 60, 'dois minutos às cegas pela cidade: nunca entra em parede nem na água (andou ' + andou.toFixed(0) + ')'); }
  /* proteção e queda */
  { manda('A', { a: 'guia', r: null }); passa(2); const tira = p => { p.hp = p.maxHp = 500; const h = p.hp; damagePlayer(p, 40, null, 0, null, 'torso'); return h - p.hp; }, dA = tira(A), dB = tira(B); ok(dB <= dA * 0.6, 'quem vai atrás leva metade (' + dA + ' na boleia, ' + dB + ' atrás)'); B.downed = { until: now_() + 9e4 }; passa(0.2); ok(!B.coc && !cocRt(V).lug[1], 'quem cai sai do lugar'); B.downed = null; }
  /* empregado segue */
  { const n = Object.values(S.npcs).find(q => !q.dead && q.id !== 'coc_bras' && q.id !== 'coc_teo'); const s = cocLado(V); Object.assign(n, { x: s[0], y: s[1], fl: 0 }); ok(cvGarupaNpc(n, A) && n.cocId === V.id, 'o empregado que segue o dono sobe junto'); manda('A', { a: 'desce' }); ok(!A.coc && cocLivre(A.x, A.y), 'o dono desce ao lado'); cvGarupaNpc(n, A); ok(!n.cocId, 'e o empregado desce também'); }
  /* porta e carga */
  lado(A); manda('A', { a: 'porta', id: V.id }); lado(B); manda('B', { a: 'sobe', id: V.id }); ok(!B.coc && diz(/não está dando carona/), 'porta fechada: só os do dono'); manda('A', { a: 'porta', id: V.id });
  A.inv = { log: 60 }; manda('A', { a: 'poe', id: V.id, k: 'log', q: 999 }); ok(V.carga.log === 40 && A.inv.log === 20, 'leva 40 itens'); manda('B', { a: 'tira', id: V.id, k: 'log', q: 5 }); ok(V.carga.log === 40, 'a carga é só do dono'); manda('A', { a: 'tira', id: V.id, k: 'log', q: 10 }); ok(V.carga.log === 30 && A.inv.log === 30, 'e ele tira de volta');
  /* trazer, salvar e sair de dentro */
  poe(V, C1); junto(A, S.npcs.coc_bras); { const g = A.gold; manda('A', { a: 'trazer', tp: 'mil' }); ok(A.gold === g - 25 && dist(V.x, V.y, A.x, A.y) < 16, 'trazer de longe custa 25'); }
  ok(JSON.parse(JSON.stringify(S.estate.coc)).v[V.id].carga.log === 30, 'o veículo e a carga ficam salvos no mundo'); lado(A); manda('A', { a: 'sobe', id: V.id }); hostOnLeave('A'); const A2 = entra('A2', 'Alda'); ok(!A2.coc && cocDist(V, A2) < 2.5 && cocLivre(A2.x, A2.y), 'saiu do jogo dentro dela: volta ao lado'); ok(env.some(e => e[0] === 'A2' && e[1].t === 'coc' && e[1].l.length === 2), 'quem entra recebe os veículos do mundo');
  lado(A2); manda('A2', { a: 'sobe', id: V.id }); ok(A2.coc && A2.coc.l === 0, 'e continua dono');
  /* entre dois postes do Estábulo, insistindo no mesmo rumo: contorna e sai */
  { const K2 = cocDe(A2).find(v => v.tp === 'coche'), R = cocRt(K2); Object.assign(K2, { x: 471.2, y: 415.1, a: 1.2 }); Object.assign(R, { v: 0, preso: 0, esc: null, ritmo: 2 }); for (let t = 0; t < 40; t++) { R.alvo = Math.atan2(417 - K2.y, 472 - K2.x); if (K2.y > 416.5) break; cocAnda(K2, R, 0.1); } ok(K2.y > 416.5 && cocLivre(K2.x, K2.y), 'preso entre postes, contorna e segue (' + K2.x.toFixed(1) + ', ' + K2.y.toFixed(1) + ')'); R.alvo = null; R.esc = null; }
  console.log(out.join('\\n')); console.log(out.filter(x => x.startsWith('ok')).length + ' ok, ' + out.filter(x => x.startsWith('FAIL')).length + ' FAIL');
})()`);
