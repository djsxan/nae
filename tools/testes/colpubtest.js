/* Coliseu, etapa 4 (v1.403.0): o público. Dia de jogos forçado: quem vai, onde senta (nobres no terraço), a torcida numa
   mensagem só para quem está perto, e a saída (lugares livres, NPCs de volta às rotinas). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(30);
  ok(COLI.bi != null && BUILDINGS[COLI.bi].coliseu && COLI.s1 - COLI.s0 > 900, 'o Coliseu está na lista de prédios e tem ' + (COLI.s1 - COLI.s0) + ' lugares');
  /* um jogador longe (ninguém vê o Coliseu: todos chegam direto) */
  hostOnClient('Kael', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 10, voc: 1, skin: '', uid: 'Kael123', ver: VERSION }); passo(20); const K = S.players.Kael; Object.assign(K, { x: CENTER, y: CENTER + 40 });
  S.colForca = 2; passo(10);
  const E = S.colEv; ok(E && E.ids.length >= 80, 'dia de jogos: ' + (E ? E.ids.length : 0) + ' pessoas vão ao Coliseu');
  passo(500);   /* 50 s: todos já chegaram */
  const A = E.ids.map(id => S.npcs[id]).filter(n => n && n.colAt && n.colAt.t0 === E.t0)   /* a primeira leva (o rodízio já pode ter chamado mais alguém, que ainda está a caminho) */, sent = A.filter(n => n.colAt && n.colAt.fase === 'sentado'), vem = A.filter(n => n.colAt && n.colAt.fase === 'vai' && getT() - n.colAt.t < 60000 && (n.walk || n.doorWait));   /* a partida é sorteada em até 40 s, e quem está à vista de um jogador vai a pé: pode ainda estar no caminho */
  ok(sent.length + vem.length === A.length && vem.length <= 5, 'todos sentados, fora quem ainda vem andando (' + sent.length + ' e ' + vem.length + ' de ' + A.length + ')');
  const ks = new Set(sent.map(n => n.colAt.k)); ok(ks.size === sent.length && sent.every(n => S.seatTaken[n.colAt.k] === n.id), 'cada um no seu lugar, reservado');
  ok(sent.every(n => { const s = WORLD.seats[n.colAt.k]; return n.x === s.x && n.y === s.y && n.fl === s.fl && n.fb === COLI.bi && (n.sitting || n.colTorAte); }), 'posição, andar e prédio do lugar; sentados (ou de pé torcendo)');
  const grupos = {}; for (const n of sent) grupos[n.colAt.g] = (grupos[n.colAt.g] || 0) + 1; out.push('     grupos: ' + JSON.stringify(grupos));
  { let foi = 0; for (let d = 0; d < 60; d++) { const g = colGrupo(S.npcs.col_lan); if (g && colHash('col_lan', d) < COLP.vai[g]) foi++; } ok(foi === 0 && !S.npcs.col_lan.colAt, 'o lanista nunca larga o posto para assistir'); }
  const nob = sent.filter(n => n.colAt.g === 'nobre'); ok(nob.length >= 5 && nob.every(n => WORLD.seats[n.colAt.k].casa ? WORLD.seats[n.colAt.k].casa === n.house : Math.abs(WORLD.seats[n.colAt.k].col - COL3.cav.yPod) < 0.05), 'nobres no camarote da casa ou no terraço do pódio (' + nob.length + ')');
  ok((grupos.morador || 0) + (grupos.outro || 0) > 18 && grupos.escola > 8   /* v1.410: só 72% da cidade entra de cada vez; o resto vem no rodízio */, 'moradores, trabalhadores e a Escola na arquibancada');
  const rei = sent.filter(n => n.colAt.g === 'rei'); ok(rei.length >= 2 && rei.some(n => COLI.cam.rei.includes(n.colAt.k)), 'a família real no camarote do rei (' + rei.map(n => n.court).join(', ') + ')');
  const L = colLote(); ok(sent.filter(n => n.y < L.y0 - 0.5 + 18.5).length > sent.length * 0.55, 'o lado norte (que a câmera vê) enche primeiro');
  /* torcida: um jogador perto recebe a mensagem colTor */
  Object.assign(K, { x: L.x0 + 20, y: L.y0 + 30 }); env.length = 0; passo(60);
  const tor = env.filter(m => m && m.t === 'colTor'); ok(tor.length >= 3 && tor.every(m => m.l.length > 0), 'a torcida grita e levanta (' + tor.length + ' mensagens, ' + tor.reduce((s, m) => s + m.l.length, 0) + ' reações)');
  ok(tor.every(m => JSON.stringify(m).length < 8000), 'cada mensagem da torcida é pequena');
  ok(!A.some(n => n.colAt && n.colAt.fase === 'sentado' && !n.sitting && !n.colTorAte), 'quem levanta volta a sentar');
  /* fim */
  S.colForca = 0; for (let i = 0; i < 1500 && S.colEv; i++) passo(1); ok(!S.colEv, 'fim dos jogos (depois da luta em andamento)'); passo(400);
  const V = A.filter(n => S.npcs[n.id] === n);   /* quem foi trocado no meio (filhos das casas) já não existe */ ok(V.length >= A.length - 5 && V.every(n => !n.colAt), 'todos saíram (' + V.filter(n => n.colAt).length + ' ainda lá)'); { const pr = Object.keys(S.seatTaken || {}).filter(k => +k >= COLI.s0 && +k < COLI.s1); ok(!pr.length, 'lugares livres, sem reserva de quem sumiu (' + pr.length + ')'); }
  ok(V.every(n => n.fb !== COLI.bi), 'ninguém ficou preso num andar do Coliseu');
  passo(200); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
