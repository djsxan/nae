/* v1.318.0: os domésticos da Herdade dão a volta nos canteiros e trabalham do chão livre ao lado; contrato antigo de lavrador fechado. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.text) msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply(); B.gold = 5000;
  for (let y = 632; y <= 642; y++) for (let x = 622; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); empHour = () => 12; const d = estDay();
  hdMsg(B, { a: 'domcontrata', k: 0 }); const w = hd12Rec().l[0], n = S.npcs[hd12Nid(w)]; ok(!!n, 'trabalhador contratado está no mundo');
  for (const k of Object.keys(HD12.tarefas)) hdMsg(B, { a: 'domtarefa', id: w.id, k, on: 0 });
  const planta = (xs, ys) => { for (const c of H.cant) hdTira(c.i); H.cant.length = 0; for (const y of ys) for (const x of xs) { const i = I(x, y); H.cant.push({ i, cult: 'trigo', prog: 0, d0: d, ag: d, seca: 0 }); hdPut(i, 'hdcant', 1); } };
  const anda = (de, ate) => { Object.assign(n, { x: de[0], y: de[1], path: null, legs: null, walkKey: null, walkT: null, task: null, goal: null }); let pisou = 0, t = 0, fim = false; for (; t < 60000 && !fim; t += 100) { S.pathWin = null; fim = npcWalk(n, ate[0], ate[1], 1.2, 0.1); if (hd12Pisa(tileAt(n.x, n.y))) pisou++; } return { pisou, t, fim, d: dist(n.x, n.y, ate[0], ate[1]) }; };

  /* 1. faixa de canteiros no caminho: dá a volta */
  planta([628, 629, 630, 631, 632], [637]); ok(H.cant.every(c => hd12Pisa(c.i)), 'a faixa de canteiros está no chão');
  const r = anda([630, 634], [630, 640]); ok(r.fim && r.pisou === 0, 'atravessa o terreno dando a volta na faixa, sem pisar (pisou ' + r.pisou + ', ' + (r.t / 1000).toFixed(1) + ' s)');
  ok(NPC_EVITA === null, 'a regra desliga depois de cada passo (não vale para os outros)');
  { Object.assign(B, { x: 634, y: 632, fl: 0 }); const o = { id: 'zz', kind: n.kind, x: 630, y: 634 }; let p = 0; for (let t = 0; t < 30000; t += 100) { S.pathWin = null; if (npcWalk(o, 630, 640, 1.2, 0.1)) break; if (hd12Pisa(tileAt(o.x, o.y))) p++; } ok(p > 0, 'quem não é da Herdade continua andando como antes'); }

  /* 2. sai de dentro de um canteiro e o destino num canteiro continua alcançável */
  planta([628, 629, 630], [636, 637, 638]); const s = anda([629, 637], [634, 637]); ok(s.fim, 'quem já está no meio dos canteiros consegue sair (' + (s.t / 1000).toFixed(1) + ' s)');
  const z = anda([634, 634], [629, 637]); ok(z.fim, 'canteiro cercado por outros ainda é alcançável');

  /* 3. o lugar de trabalhar é o chão livre ao lado */
  ok(hd12Beira(I(629, 637)) === null, 'canteiro do meio do bloco não tem beira livre'); const b = hd12Beira(I(629, 638)); ok(b && b[0] === 629 && b[1] === 639, 'canteiro da borda: trabalha do lado de baixo');
  for (const c of H.cant) c.ag = d - 1; w.rega = 10; w.t = { lavoura: 1 }; const J1 = hd12Trabalho(w, H); ok(J1 && !hd12Pisa(tileAt(J1.x, J1.y)) && hd12Pisa(I(J1.fx, J1.fy)) && Math.max(Math.abs(J1.x - J1.fx), Math.abs(J1.y - J1.fy)) <= 1, 'o serviço é feito de fora, virado para o canteiro (' + JSON.stringify([J1.x, J1.y, J1.fx, J1.fy]) + ')');

  /* 4. um dia de lavoura inteiro: rega tudo, sem pisar */
  planta([627, 628, 629, 631, 632, 633], [636, 637, 639, 640]); for (const c of H.cant) c.ag = d - 1; H.bau = {}; Object.assign(n, { x: 625, y: 634, goal: null, task: null, nextT: 0, path: null, legs: null, walkKey: null });
  let T = now_() + 1e7, pis = 0, passos = 0; const P = hd12Poco(); for (let t = 0; t < 900000 && H.cant.some(c => c.ag !== d); t += 100) { T += 100; S.pathWin = null; w.rega = 10; if (n.task) n.task.until = Math.min(n.task.until, T); hd12NpcTick(n, T, 0.1); passos++; if (n.walk && hd12Pisa(tileAt(n.x, n.y))) pis++; }
  ok(H.cant.every(c => c.ag === d), 'os 24 canteiros foram regados (' + (passos / 10).toFixed(0) + ' s)'); ok(pis === 0, 'sem pisar em nenhum (passos em cima: ' + pis + ')');

  /* 5. contrato antigo de lavrador */
  msgs.length = 0; const g = B.gold; hdMsg(B, { a: 'lavrador' }); ok(!H.lavr && B.gold === g, 'o contrato antigo de lavrador não é mais vendido nem cobra ouro');
  console.log(out.join('\\n')); console.log('FALHAS: ' + out.filter(l => l.startsWith('FAIL')).length);
})()`);
process.exit(0);
