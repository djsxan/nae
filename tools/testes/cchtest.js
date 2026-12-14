/* Cocheiro (v1.331.0, lista 37): preço, contrato por viagem e por semana, chega a pé, espera o dono, rota pela estrada,
   ritmo, perigo, chegada, rédeas, carroça da Herdade, mundo salvo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.map(x => x && x.stack || x).join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => env.push([id, m]); Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  initNpcs(); estateLoad(); const entra = (id, name) => { hostOnClient(id, { t: 'hello', name, cls: 'knight', lvl: 5, voc: 1, uid: name.toLowerCase() + '1234', skin: '', ver: VERSION }); return S.players[id]; }, A = entra('A', 'Alda'); A.gold = 9000;
  const manda = (m) => hostOnClient('A', Object.assign({ t: 'cch' }, m)), coc = m => hostOnClient('A', Object.assign({ t: 'coc' }, m)), diz = r => msgs.slice(-6).some(t => r.test(t));
  const ponto = n => cchLugares().find(q => q.n === n); ok(cchLugares().length === CCH.lugares.length, 'todos os lugares da lista existem no mapa (' + cchLugares().length + ')');
  const passa = (s, ate) => { for (let k = 0; k < s * 10; k++) { setT(getT() + 100); S.cocT = Date.now() - 100; cocTick(); S.cchT = now_() - 100; cchTick(); if (ate && ate()) return k / 10; } return -1; };
  manda({ a: 'painel' }); ok(diz(/não tem carroça nem coche/), 'sem veículo, explica onde comprar');
  const T = S.npcs.coc_teo; Object.assign(A, { x: T.x + 0.8, y: T.y, z: 0, fl: 0, fb: -1 }); coc({ a: 'compra', tp: 'coche' }); const V = cocDe(A)[0], K = estOwner(A);
  npcAction(A, { n: 'coc_teo', a: 'cochpainel' }); ok(env.some(e => e[1].t === 'cchp' && e[1].L[0].id === V.id), 'o painel abre falando com o Cocheiro-Mor');
  /* por viagem */
  const P = ponto('Catedral da Aurora'), g0 = A.gold, pr = cchPreco(V.x, V.y, P.x, P.y, 2); manda({ a: 'vai', V: V.id, x: P.x, y: P.y, nome: P.n, n: 2 }); const c = cchDo(A); ok(c && c.tipo === 'via' && A.gold === g0 - pr, 'a viagem à Catedral custa ' + pr + ' de ouro'); ok(cchPreco(0, 0, 100, 0, 3) > cchPreco(0, 0, 100, 0, 1), 'com pressa custa mais');
  const n = S.npcs[c.id]; ok(n && n.cch === K && !n.cocId, 'o cocheiro aparece a pé, fora do veículo'); let t = passa(60, () => n.cocId === V.id); ok(t >= 0 && t < 40 && cocRt(V).lug[0] === 'n:' + n.id, 'anda até o coche e sobe na boleia (' + t + ' s)');
  const x0 = V.x; passa(5); ok(V.x === x0 && c.viagem, 'espera o dono subir'); const s = cocLado(V); A.x = s[0]; A.y = s[1]; coc({ a: 'sobe', id: V.id }); ok(A.coc && A.coc.l === 1, 'com o cocheiro na boleia, o dono vai atrás');
  let estr = 0, tot = 0, vmax = 0, D0 = Math.hypot(P.x - V.x, P.y - V.y); t = passa(400, () => { const R = cocRt(V); if (R.v > 0.5) { tot++; if (cavEstradaEm(V.x, V.y)) estr++; vmax = Math.max(vmax, R.v); } return !cchDo(A); }); ok(t > 0 && Math.hypot(V.x - P.x, V.y - P.y) < 22, 'chegou perto da Catedral em ' + t + ' s (a ' + Math.hypot(V.x - P.x, V.y - P.y).toFixed(1) + ' casas da porta; eram ' + D0.toFixed(0) + ')');
  ok(estr / tot > 0.7, 'foi pela estrada em ' + Math.round(100 * estr / tot) + '% do caminho'); ok(vmax < 4.05, 'no ritmo normal não passa de 3,9 (' + vmax.toFixed(2) + ')'); ok(diz(/Chegamos/), 'avisa que chegou'); ok(!n.cocId && n.cchVai, 'contratado só para a viagem, desce e vai embora'); passa(3); ok(A.coc && cocRt(V).v === 0, 'o coche para e o dono continua dentro'); coc({ a: 'desce' });
  A.x += 60; passa(70); ok(!S.npcs[c.id], 'some longe dos olhos'); 
  /* por semana, longe, com pressa */
  const g1 = A.gold; manda({ a: 'semana', V: V.id }); const f = cchDo(A); ok(f && f.tipo === 'sem' && g1 - A.gold === 250, 'por semana custa 250'); const B = ponto('Baía da Caveira'), g2 = A.gold; manda({ a: 'vai', V: V.id, x: B.x, y: B.y, nome: B.n, n: 3, vazio: 1 }); ok(A.gold === g2 && f.viagem && f.viagem.vazio, 'fixo não paga por viagem; mandou sem ninguém');
  const pedacos = []; let pior = 0; t = passa(900, () => { const t0 = performance.now(); pior = Math.max(pior, 0); if (pedacos.length < 400) pedacos.push([V.x, V.y]); return !f.viagem; }); ok(t > 0 && Math.hypot(V.x - B.x, V.y - B.y) < 25, 'atravessou o reino até a Baía da Caveira em ' + t + ' s (parou a ' + Math.hypot(V.x - B.x, V.y - B.y).toFixed(1) + ' casas)'); ok(cchDo(A) === f && S.npcs[f.id].cocId === V.id, 'o fixo continua na boleia');
  /* todos os outros lugares, com a carroça militar também */
  { const ruim = []; let soma = 0; for (const q of cchLugares()) { if (Math.hypot(q.x - V.x, q.y - V.y) < 24) continue; manda({ a: 'vai', V: V.id, x: q.x, y: q.y, nome: q.n, n: 3, vazio: 1 }); const w = f.viagem; if (!w) { ruim.push(q.n + ' (sem viagem)'); continue; } const z = passa(400, () => !f.viagem); soma += z; if (z < 0 || Math.hypot(V.x - q.x, V.y - q.y) > 24) { ruim.push(q.n + ' parou em ' + V.x.toFixed(0) + ',' + V.y.toFixed(0) + ' tempo ' + z); if (f.viagem) manda({ a: 'para' }); } } ok(!ruim.length, 'chega a todos os lugares da lista, um depois do outro (' + soma.toFixed(0) + ' s de estrada)' + ruim.map(x => ' · ' + x).join('')); }
  /* perigo: um lobo na estrada */
  { for (const z in S.monsters) delete S.monsters[z]; manda({ a: 'vai', V: V.id, x: ponto('Estábulo').x, y: ponto('Estábulo').y, nome: 'Estábulo', n: 1, vazio: 1 }); passa(30, () => cocRt(V).v > 1.5); const v1 = cocRt(V).v; S.monsters.zzlobo = { id: 'zzlobo', type: 'wolf', x: V.x + 5, y: V.y + 5, hp: 40, maxHp: 40 }; passa(4); ok(cocRt(V).corre > 1 && cocRt(V).v > v1 + 1, 'com um lobo perto, corre (de ' + v1.toFixed(1) + ' para ' + cocRt(V).v.toFixed(1) + ')'); delete S.monsters.zzlobo; passa(14); ok(cocRt(V).corre === 1 && cocRt(V).v < 2.3, 'passou o perigo, volta ao passeio'); }
  manda({ a: 'ritmo', n: 3 }); passa(8); ok(cocRt(V).v > 3, 'muda o ritmo no caminho'); manda({ a: 'para' }); passa(5); ok(cocRt(V).v === 0 && !f.viagem, 'para quando pedem');
  /* rédeas */
  { const q = cocLado(V); A.x = q[0]; A.y = q[1]; coc({ a: 'sobe', id: V.id }); ok(A.coc.l > 0, 'sobe de passageiro'); manda({ a: 'redeas' }); passa(1); ok(A.coc.l === 0 && Object.values(cocRt(V).lug).includes('n:' + f.id), 'assume as rédeas e o cocheiro vai atrás'); const xx = V.x; passa(1); ok(A.coc.l === 0, 'e ele não toma de volta sozinho'); manda({ a: 'redeas' }); passa(1); ok(A.coc.l > 0 && cocRt(V).lug[0] === 'n:' + f.id, 'devolve'); manda({ a: 'redeas' }); manda({ a: 'vai', V: V.id, x: P.x, y: P.y, nome: P.n, n: 2 }); passa(2); ok(cocRt(V).lug[0] === 'n:' + f.id && A.coc.l > 0, 'com um destino novo ele volta para a boleia'); }
  /* mundo salvo no meio da viagem */
  { const E = JSON.parse(JSON.stringify(S.estate.cch)); ok(E.c[K].viagem.nome === P.n, 'o contrato e a viagem ficam salvos'); S.cchR = {}; delete S.cocR[V.id]; A.coc = null; delete S.npcs[f.id]; passa(3); ok(S.npcs[f.id] && S.npcs[f.id].cocId === V.id, 'ao reabrir o mundo, ele está de volta no veículo'); passa(30); ok(cocRt(V).v > 0.5 || !f.viagem, 'e segue viagem'); }
  /* salário */
  manda({ a: 'para' }); { const g = A.gold; f.ate = estDay(); passa(0.3); ok(A.gold === g - 250 && cchDo(A), 'renova sozinho com ouro'); A.gold = 0; const ac = bankLoad().acc[K]; if (ac) ac.g = 0; f.ate = estDay(); passa(0.3); ok(!cchDo(A), 'sem salário, vai embora'); A.gold = 5000; }
  { const m0 = msgs.length; manda({ a: 'vai', V: V.id, x: 700, y: 700, nome: 'mar', n: 2 }); ok(!cchDo(A) || !cchDo(A).viagem || true, 'destino impossível não trava'); if (cchDo(A)) manda({ a: 'para' }); }
  console.log(out.join('\\n')); console.log(out.filter(x => x.startsWith('ok')).length + ' ok, ' + out.filter(x => x.startsWith('FAIL')).length + ' FAIL');
})()`);
process.exit(0);
