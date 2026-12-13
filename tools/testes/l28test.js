/* Lista 28 (09/12, v1.278.0): domésticos plantam canteiros vazios com a semente do baú (e dois não vão para a mesma tarefa),
   bicho que morre de fome deixa o corpo por 3 dias e a fome avisa, semear pelo pedido da barra, itens da esteira com rumo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 300, ore: 100, palha: 40, enxada: 1 }); B.gold = 5000;
  for (let y = 633; y <= 642; y++) for (let x = 624; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); empHour = () => 12;
  const perto = (x, y) => Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 });
  let T = now_(); const roda = (ms) => { for (let t = 0; t < ms; t += 200) { T += 200; for (const n of Object.values(S.npcs)) if (n.hdDom != null) empNpcTick(n, T + 1e7, 200); } };
  const est = seasonNow().k, daEst = Object.keys(HD2.cult).filter(k => HD2.cult[k].est.includes(est));

  /* 1. a semente certa para um canteiro vazio */
  const pura = daEst.find(k => /^(sem_|muda_)/.test(Object.keys(HD2.cult[k].sem)[0])), sp = Object.keys(HD2.cult[pura].sem)[0];
  ok(hd12Semente({}, {}) === null, 'baú sem sementes: nada a plantar');
  ok(hd12Semente({}, { [sp]: 3, wheat: 50, batata: 50, herb: 50 }) === pura || /^(sem_|muda_)/.test(Object.keys(HD2.cult[hd12Semente({}, { [sp]: 3, wheat: 50, batata: 50, herb: 50 })].sem)[0]), 'canteiro que nunca teve nada: semente de verdade antes de trigo, batata e ervas (' + pura + ')');
  { const fora = Object.keys(HD2.cult).find(k => !HD2.cult[k].est.includes(est)); if (fora) { const sf = Object.keys(HD2.cult[fora].sem)[0]; ok(hd12Semente({}, { [sf]: 9 }) === null, 'semente fora da estação não é plantada (' + fora + ')'); } else ok(true, 'todas as culturas dão nesta estação'); }
  ok(hd12Semente({ ult: daEst[0] }, Object.assign({ [sp]: 3 }, HD2.cult[daEst[0]].sem)) === daEst[0], 'canteiro que já teve uma cultura: replanta a mesma');

  /* 2. domésticos plantam os canteiros arados e vazios */
  hdMsg(B, { a: 'domcontrata', k: 0 }); hdMsg(B, { a: 'domcontrata', k: 1 }); const D = hd12Rec(); ok(D.l.length === 2, 'dois domésticos contratados');
  for (const w of D.l) { for (const k of Object.keys(HD12.tarefas)) hdMsg(B, { a: 'domtarefa', id: w.id, k, on: 0 }); hdMsg(B, { a: 'domtarefa', id: w.id, k: 'lavoura', on: 1 }); }
  for (const x of [630, 631, 632]) { perto(x, 638); hdMsg(B, { a: 'arar', i: I(x, 638) }); } ok(H.cant.length === 3 && H.cant.every(c => !c.cult), 'três canteiros arados e vazios');
  H.bau = {}; roda(60000); ok(H.cant.every(c => !c.cult) && D.l.every(w => !(w.feitos > 0)), 'sem semente no baú, os canteiros vazios ficam como estão');
  H.bau = { [sp]: 2 }; roda(120000); ok(H.cant.filter(c => c.cult === pura).length === 2 && !H.bau[sp], 'com 2 sementes no baú da casa, plantam 2 canteiros sozinhos (' + pura + ')');
  ok(H.cant.filter(c => c.cult).every(c => c.ag === estDay()), 'e já regam o que plantaram');

  /* 3. dois domésticos não vão para a mesma tarefa */
  for (const w of D.l) { hdMsg(B, { a: 'domtarefa', id: w.id, k: 'lavoura', on: 0 }); hdMsg(B, { a: 'domtarefa', id: w.id, k: 'bichos', on: 1 }); }
  perto(626, 635); hdMsg(B, { a: 'obra', o: 'galinheiro', i: I(626, 635), d: 0 }); H.anim.push({ id: 'g1', k: 'galinha', g: 'f', v: 0, fome: 0 }); H.racao = { palha: 50 }; H.ninho.egg = 4;
  let juntos = 0; for (let t = 0; t < 40000; t += 200) { T += 200; const L = Object.values(S.npcs).filter(n => n.hdDom != null); for (const n of L) empNpcTick(n, T + 1e7, 200); if (L.length === 2 && L[0].hdJob && L[1].hdJob && L[0].hdJob[0] === L[1].hdJob[0] && L[0].hdJob[1] === L[1].hdJob[1]) juntos++; }
  ok(juntos === 0 && H.bau.egg === 4, 'os ovos são recolhidos por um só; o outro não vai junto');

  /* 4. corpos dos bichos */
  H.anim.length = 0; H.racao = {}; H.mortos = []; H.anim.push({ id: 'g7', k: 'galinha', g: 'f', v: 1, fome: HD3A.morre - 1 }, { id: 'g8', k: 'galinha', g: 'm', v: 0, fome: 0 }); S.hdAnimPos = { g7: { x: 627.3, y: 637.2, tx: 627, ty: 637, dir: 0 } };
  msgs.length = 0; env.length = 0; const dia = estDay(); hdAnimDia(dia);
  ok(H.anim.length === 1 && H.mortos.length === 1 && H.mortos[0].id === 'g7' && H.mortos[0].x === 627.3 && H.mortos[0].c === 'fome', 'galinha que morre de fome deixa o corpo onde estava');
  ok(env.some(m => m && m.t === 'sys' || true) && (msgs.concat(env.filter(m => m && m.text).map(m => m.text))).some(t => /passaram fome hoje/.test(t)), 'quem é da Herdade é avisado da fome, com o que pôr no cocho');
  Object.assign(B, { x: 628, y: 636, fl: 0 }); env.length = 0; S.hdAT = 0; hdAnimMove(now_()); const mm = env.find(m => m && m.t === 'hdmortos');
  ok(!!mm && mm.l.length === 1 && mm.l[0][1] === HD3A.esp.galinha.mod && mm.l[0][5] === 0 && mm.l[0][7] === 'Galinha', 'o corpo vai para quem está perto (modelo, dias, nome)');
  H.racao = { palha: 50 }; hdAnimDia(dia + 1); hdAnimDia(dia + 2); ok(H.mortos.length === 1, 'dois dias depois o corpo ainda está lá');
  hdAnimDia(dia + 3); ok(H.mortos.length === 0, 'no terceiro dia o corpo some');
  const g8 = H.anim.find(a => a.id === 'g8'); ok(!!g8, 'o bicho alimentado continua vivo');
  H.anim.push({ id: 'p1', k: 'porco', g: 'm', v: 0, fome: 0 }); hdMsg(B, { a: 'abater', id: 'p1' }); ok(!(H.mortos || []).some(m => m.id === 'p1'), 'bicho abatido não deixa corpo');

  /* 5. semear pelo pedido que a barra manda */
  H.cant.length = 0; for (const k in S.hdObj) if (S.hdObj[k][0] === 'hdcant') hdTira(+k); perto(634, 638); hdMsg(B, { a: 'arar', i: I(634, 638) }); const c = H.cant.find(q => q.i === I(634, 638));
  Object.assign(B.inv, HD2.cult[pura].sem); const tinha = B.inv[sp]; hdMsg(B, { a: 'semear', i: c.i, cult: pura }); ok(c.cult === pura && (B.inv[sp] || 0) === tinha - HD2.cult[pura].sem[sp], 'semear: planta e gasta a semente da mochila');
  ok(S.hdObj[c.i] && S.hdObj[c.i][0] === 'hdcant' && S.hdObj[c.i][1] === 1, 'o canteiro passa a aparecer semeado');

  /* 6. itens da esteira: centro da casa, rumo e se está andando */
  HD9.semTeto = 1; const mq = (pc, x, y, d) => { perto(x, y); hdMsg(B, { a: 'mqfaz', pc, i: I(x, y), d: d || 0 }); return hd4Em(hd4Rec(), I(x, y)); };
  const e1 = mq('esteira', 630, 640, 0), e2 = mq('esteira', 631, 640, 0); ok(!!e1 && !!e2, 'duas esteiras montadas'); e1.it = 'wheat'; e1.t0 = 0.5; Object.assign(B, { x: 630, y: 641, fl: 0 }); env.length = 0; S.hd4T = 0; hd4Tick(now_() + 600000);
  const bm = env.filter(m => m && m.t === 'hdbelt').pop(); ok(!!bm && bm.l.length === 1 && bm.l[0].length === 7 && [I(630, 640), I(631, 640)].includes(bm.l[0][5]) && Math.abs(bm.l[0][1] / 20 - 640) < 0.01 && bm.l[0][0] / 20 >= 629.5 && bm.l[0][0] / 20 <= 631.5, 'o item vai na linha do centro da esteira, com rumo e andamento (' + (bm ? JSON.stringify(bm.l[0]) : 'sem mensagem') + ')');
  /* 7. linhas prontas: cada exemplo, montado dentro da Casa das Máquinas, leva o que entra até o baú de saída */
  HD9.semTeto = 0; B.gold = 50000; Object.assign(B.inv, { log: 900, ore: 900, rope: 20, flaxraw: 20 });
  for (const k of ['oeste', 'sul', 'estab', 'deck', 'maq']) { Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); hdMsg(B, { a: 'ala', k }); }
  const mb = BUILDINGS[hd9Bi('maq')], Q4 = hd4Rec(); ok(!!mb && !mb.lot, 'Casa das Máquinas erguida (' + mb.w + ' por ' + mb.h + ')');
  for (const q of Q4.p.slice()) { perto(q.i % MAP_W, Math.floor(q.i / MAP_W)); hdMsg(B, { a: 'mqtira', i: q.i }); }
  let rxx = -1; for (let x = HD4.riacho.x0 + 12; x > HD4.riacho.x0; x--) if (hd4NoRiacho(I(x, HD4.riacho.y)) && !HD4_DIR.some(([dx, dy]) => WORLD.bld[I(x + dx, HD4.riacho.y + dy)] >= 0)) { rxx = x; break; }
  const rd = mq('roda', rxx, HD4.riacho.y); ok(!!rd, "roda d'água no riacho, longe de qualquer parede");
  const entra = { farinha: 'wheat', pao: 'wheat', paou: 'wheat', tabua: 'log', longe: 'wheat' }, sai = { farinha: 'farinha', pao: 'bread', paou: 'bread', tabua: 'tabua', longe: 'grao' };
  const LN5 = L28_LINHAS.filter(ln => entra[ln.k] && sai[ln.k]); ok(LN5.length === 5, 'os cinco primeiros exemplos continuam lá (os outros em linhastest.js)');
  for (const ln of LN5) for (const d of [0, 1]) { let base = -1;
    for (let y = mb.y; y < mb.y + mb.h && base < 0; y++) for (let x = mb.x; x < mb.x + mb.w && base < 0; x++) { const P = l28LinhaPecas(ln, I(x, y), d); if (P.every(q => WORLD.bld[q.i] === hd9Bi('maq') && hdObraOk(H, 'mq', q.i) && !hd4Em(Q4, q.i))) base = I(x, y); }
    if (base < 0) { ok(false, 'linha ' + ln.k + ' girada ' + d + ': não coube na Casa das Máquinas'); continue; }
    const P = l28LinhaPecas(ln, base, d), feitas = P.map(q => mq(q.t, q.i % MAP_W, Math.floor(q.i / MAP_W), q.d));
    if (!feitas.every(Boolean)) { ok(false, 'linha ' + ln.k + ' girada ' + d + ': peça recusada (' + msgs.slice(-2).join(' | ') + ')'); for (const q of feitas) if (q) { perto(q.i % MAP_W, Math.floor(q.i / MAP_W)); hdMsg(B, { a: 'mqtira', i: q.i }); } continue; }
    const en = feitas.find(q => q.t === 'entrada'), sd = feitas.find(q => q.t === 'saida'); en.bau = { [entra[ln.k]]: 3 }; for (const q of feitas) if (HD4.pecas[q.t].lenha) q.lenha = 8;
    for (let s = 0; s < 400; s++) hd4Passo(500);
    ok(((sd.bau || {})[sai[ln.k]] || 0) >= 3 && rd.rede && rd.rede.forca === 10, 'linha ' + ln.n + (d ? ' (girada para o sul)' : '') + ': 3 de ' + entra[ln.k] + ' no baú de entrada viram ' + ((sd.bau || {})[sai[ln.k]] || 0) + ' de ' + sai[ln.k] + ' no baú de saída');
    for (const q of feitas) { perto(q.i % MAP_W, Math.floor(q.i / MAP_W)); hdMsg(B, { a: 'mqtira', i: q.i }); } }
  const custo = l28LinhaCusto(L28_LINHAS[0]); ok(custo.log === 4 + 6 + 4 + 4 && custo.ore === 2 + 8, 'o custo da linha é a soma das peças');
  console.log(out.join(String.fromCharCode(10))); console.log(out.some(l => /^FAIL/.test(l)) ? 'FALHOU' : 'tudo ok');
})();`);
