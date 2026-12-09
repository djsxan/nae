/* Domésticos da Herdade (v1.275.0): até 3, contratados no quadro (3 candidatos por dia), cada um faz só as tarefas marcadas
   (bichos, lavoura, máquinas, adubo) com o que há no baú da casa; salário por dia, dois dias sem pagar e vão embora;
   de noite não trabalham; só o dono contrata e dispensa. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('Z', { t: 'hello', name: 'Zeca', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const Z = S.players.Z;
  Object.assign(B.inv, { log: 300, ore: 100, palha: 40, enxada: 1 }); B.gold = 1000;
  for (let y = 633; y <= 642; y++) for (let x = 624; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); let hora = 12; empHour = () => hora;
  const perto = (x, y) => Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 });
  /* roda o doméstico por ms de tempo simulado */
  let T = now_(); const roda = (ms) => { for (let t = 0; t < ms; t += 200) { T += 200; for (const n of Object.values(S.npcs)) if (n.hdDom != null) empNpcTick(n, T + 1e7, 200); } };

  /* 1. candidatos e contratação */
  const C = hd12Cands(); ok(C.length === 3 && C.every(c => c.n && c.w >= 12 && HD12.tarefas[c.jeito]), 'três candidatos por dia, com nome, salário e jeito');
  ok(JSON.stringify(hd12Cands()) === JSON.stringify(C), 'os candidatos do dia são os mesmos a cada consulta');
  msgs.length = 0; hdMsg(Z, { a: 'domcontrata', k: 0 }); ok(!hd12Rec().l.length, 'quem não é da herdade não contrata');
  const g0 = B.gold; hdMsg(B, { a: 'domcontrata', k: 0 }); const D = hd12Rec(), w = D.l[0];
  ok(D.l.length === 1 && B.gold === g0 - C[0].w && w.n === C[0].n && w.t[C[0].jeito] === 1, 'contratar cobra o primeiro dia e já marca a tarefa de jeito');
  const n = S.npcs['hddom' + w.id]; ok(!!n && n.hdDom === w.id && hdDentro(n.x, n.y) && n.emp, 'o doméstico aparece como pessoa dentro da Herdade');
  hdMsg(B, { a: 'domcontrata', k: 0 }); ok(D.l.length === 1 && hd12Cands()[0].fora, 'o mesmo candidato não se contrata duas vezes');
  const inf = hdLavInfo(B); ok(inf.dom && inf.dom.l.length === 1 && inf.dom.c.length === 2 && inf.dom.max === 2 && inf.dom.dono === 1, 'o quadro recebe os domésticos e os candidatos que sobram');

  /* 2. tarefas marcadas: sem marca, não faz */
  for (const k of Object.keys(HD12.tarefas)) hdMsg(B, { a: 'domtarefa', id: w.id, k, on: 0 }); ok(!Object.keys(w.t).length, 'dá para desmarcar todas as tarefas');
  perto(626, 635); hdMsg(B, { a: 'obra', o: 'galinheiro', i: I(626, 635), d: 0 }); ok(H.obras.some(o => o.o === 'galinheiro'), 'galinheiro erguido');
  H.ninho.egg = 3; H.anim.push({ id: 901, k: 'galinha', g: 'f', fome: 0 }, { id: 902, k: 'galinha', g: 'f', fome: 0 }); H.bau = { cevada: 20 }; H.racao = {};
  roda(60000); ok(H.ninho.egg === 3 && !H.bau.egg, 'sem tarefa marcada, o doméstico não mexe em nada');

  /* 3. bichos */
  hdMsg(B, { a: 'domtarefa', id: w.id, k: 'bichos', on: 1 }); roda(120000);
  ok(H.bau.egg === 3 && !H.ninho.egg, 'bichos: recolhe os ovos para o baú da casa');
  const rac = Object.values(H.racao).reduce((s, q) => s + q, 0); ok(rac === 2 * HD12.racaoDias && H.bau.cevada === 20 - rac, 'bichos: põe comida do baú no cocho (' + rac + ' para 2 galinhas)');
  ok(w.feitos >= 2 && /cocho|recolheu/.test(w.ult), 'o quadro conta as tarefas feitas (' + w.feitos + ')');
  const f0 = w.feitos; roda(60000); ok(w.feitos === f0, 'sem nada por fazer, fica à toa (não conta tarefa)');

  /* 4. lavoura: colhe para o baú e replanta com as sementes do baú */
  hdMsg(B, { a: 'domtarefa', id: w.id, k: 'bichos', on: 0 }); hdMsg(B, { a: 'domtarefa', id: w.id, k: 'lavoura', on: 1 });
  for (const x of [630, 631, 632]) { perto(x, 638); hdMsg(B, { a: 'arar', i: I(x, 638) }); } ok(H.cant.length === 3, 'três canteiros arados');
  const est = seasonNow().k, cultura = Object.keys(HD2.cult).find(k => HD2.cult[k].est.includes(est) && !HD2.cult[k].so && !HD2.cult[k].perene) || 'trigo', CU = HD2.cult[cultura];
  for (const c of H.cant) Object.assign(c, { cult: cultura, prog: CU.dias, ag: null }); H.cant[2].praga = 1; H.cant[1].prog = 0;
  H.bau = {}; for (const [k, q] of Object.entries(CU.sem)) H.bau[k] = q; const colheK = Object.keys(CU.colhe)[0];
  roda(120000); const dia = estDay();
  ok((H.bau[colheK] || 0) >= CU.colhe[colheK] * 2 - (CU.sem[colheK] || 0), 'lavoura: colhe os maduros para o baú (' + cultura + ')');
  ok(H.cant.filter(c => c.cult === cultura && c.prog === 0).length >= 2 && H.cant.every(c => c.praga == null), 'lavoura: replanta com as sementes do baú e cata a praga');
  ok(H.cant.filter(c => c.cult).every(c => c.ag === dia), 'lavoura: rega o que está plantado');

  /* 5. máquinas */
  hdMsg(B, { a: 'domtarefa', id: w.id, k: 'lavoura', on: 0 }); hdMsg(B, { a: 'domtarefa', id: w.id, k: 'maq', on: 1 });
  perto(634, 640); hdMsg(B, { a: 'mqfaz', pc: 'mo', i: I(634, 640), d: 0 }); const Q = hd4Rec(), mo = Q.p.find(q => q.t === 'mo'); ok(!!mo, 'mó montada');
  H.bau = { grao: 5 }; mo.out = { farinha: 2 }; roda(120000);
  ok(H.bau.farinha === 2 && !(mo.out && mo.out.farinha), 'máquinas: recolhe o que ficou pronto para o baú');
  ok(!H.bau.grao && Object.values(mo.in || {}).reduce((s, q) => s + q, 0) === 5, 'máquinas: abastece a mó com o grão do baú');

  /* 6. adubo */
  hdMsg(B, { a: 'domtarefa', id: w.id, k: 'maq', on: 0 }); hdMsg(B, { a: 'domtarefa', id: w.id, k: 'adubo', on: 1 });
  perto(636, 636); hdMsg(B, { a: 'obra', o: 'compost', i: I(636, 636), d: 0 }); const cp = H.obras.find(o => o.o === 'compost'); ok(!!cp, 'composteira erguida');
  H.comp[cp.i] = { n: 0, pronto: 2, dia: estDay() }; H.bau = { esterco: 3 }; roda(120000);
  ok(H.bau.adubo === 2 && !H.bau.esterco && H.comp[cp.i].n === 3, 'adubo: traz o adubo pronto e leva o esterco do baú para a composteira');

  /* 7. de noite não trabalha */
  hora = 23; hdMsg(B, { a: 'domtarefa', id: w.id, k: 'bichos', on: 1 }); H.ninho.egg = 2; roda(60000); ok(H.ninho.egg === 2, 'de noite o doméstico não trabalha'); hora = 12;

  /* 8. até 3; só o dono dispensa */
  simSet(gameNow() + ESTATE_DAY_MS, 1, true); S.hd12T = 0; B.gold = 1000; const g1 = B.gold; hd12Tick(now_() + 5000);
  ok(w.paid === estDay() && B.gold === g1 - w.w, 'no dia seguinte o salário sai sozinho (' + w.w + ' de ouro)');
  hdMsg(B, { a: 'domcontrata', k: 0 }); ok(D.l.length === 2, 'v1.279: dá para ter dois trabalhadores de fora');
  msgs.length = 0; hdMsg(B, { a: 'domcontrata', k: 1 }); ok(D.l.length === 2 && msgs.some(t => /já tem 2 trabalhadores/.test(t)), 'o terceiro é recusado (a casa por dentro é do doméstico da cidade)');
  ok(Object.values(S.npcs).filter(q => q.hdDom != null).length === 2, 'duas pessoas na Herdade');
  hdMsg(Z, { a: 'domdispensa', id: D.l[1].id }); ok(D.l.length === 2, 'quem não é da herdade não dispensa');
  const sai = D.l[1]; hdMsg(B, { a: 'domdispensa', id: sai.id }); ok(D.l.length === 1 && !S.npcs['hddom' + sai.id], 'o dono dispensa e a pessoa vai embora');

  /* 9. sem salário por dois dias, vai embora */
  B.gold = 0; try { const A = bankLoad().acc[estOwner(B)]; if (A) A.g = 0; } catch (e) { }
  simSet(gameNow() + ESTATE_DAY_MS, 1, true); S.hd12T = 0; msgs.length = 0; hd12Tick(now_() + 9000); ok(D.l.length === 1 && D.l.every(q => q.warn) && msgs.some(t => /não foi pago/.test(t)), 'sem ouro: no primeiro dia, avisa');
  simSet(gameNow() + ESTATE_DAY_MS, 1, true); S.hd12T = 0; msgs.length = 0; hd12Tick(now_() + 13000); ok(!D.l.length && !Object.values(S.npcs).some(q => q.hdDom != null) && msgs.some(t => /foi embora/.test(t)), 'no segundo dia sem salário, vão embora');

  /* 10. o mundo salvo guarda os domésticos */
  B.gold = 500; hdMsg(B, { a: 'domcontrata', k: hd12Cands().find(c => !c.fora).k }); ok(hdRec().dom.l.length === 1 && JSON.parse(JSON.stringify(S.estate.hd.dom)).l[0].n === D.l[0].n, 'os domésticos ficam no mundo salvo');
  const nn = S.npcs['hddom' + D.l[0].id]; delete S.npcs[nn.id]; S.hd12T = 0; hd12Tick(now_() + 20000); ok(!!S.npcs[nn.id], 'ao reabrir o mundo, a pessoa volta para a Herdade');
  console.log(out.join('\\n')); console.log(out.some(l => /^FAIL/.test(l)) ? 'FALHOU' : 'tudo ok');
})();`);
