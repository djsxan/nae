/* Lista 32 (11/12): ordens universais — mimar e afeto dos seguranças, tarefas novas dos trabalhadores da Herdade
   (lenha, minério, plantas), baú das máquinas como baú normal, painel e histórico dos abrigos, desmontar devolve tudo,
   pesca contínua até andar. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 300, ore: 100, buque: 3 }); B.gold = 5000;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); let hora = 10; empHour = () => hora;
  const _st = setTimeout; setTimeout = f => { f(); return 0; };
  try {
  /* 1. segurança: mimar e afeto */
  const ag = S.npcs.agent; Object.assign(B, { x: ag.x + 1, y: ag.y, fl: 0, fb: -1 }); const key = estOwner(B);
  const C = empCands().find(c => c.role === 'seg'); hostOnClient('B', { t: 'emp', a: 'hire', i: C.i }); const sn = Object.values(S.npcs).find(n => n.seg === key && !n.dead); ok(!!sn, 'segurança contratado');
  const sr = segList(key).find(x => x.id === sn.segId); Object.assign(B, { x: sn.x + 1, y: sn.y, fl: sn.fl || 0, fb: sn.fb });
  env.length = 0; hostOnClient('B', { t: 'emp', a: 'ordver', id: sn.id }); const oc = env.find(m => m.t === 'ordcar'); ok(oc && oc.id === sn.id && oc.car === 10, 'o menu do segurança recebe o carinho dele (' + (oc && oc.car) + ')');
  hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'gift', k: 'buque' }); ok(sr.car > 10 && B.inv.buque === 2, 'presente para o segurança sobe o carinho (' + sr.car + ')');
  hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'talk', s: 'chat' }); const c1 = sr.car; hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'talk', s: 'chat' }); ok(sr.car === c1, 'conversa conta uma vez por dia');
  const w0 = sr.w; hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'raise' }); ok(sr.w > w0, 'aumento para o segurança');
  hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'off' }); ok(sr.off === estDay(), 'folga para o segurança');
  sr.mode = 'follow'; segNpcTick(sn, now_(), 0.1); ok(sr.mode === 'home' && sr.offMode === 'follow', 'de folga ele vai para casa e lembra o que fazia');
  ok(!affNpcKind(B, sn), 'sem carinho 60, a roda de afeto não funciona com ele'); sr.car = 70; ok(affNpcKind(B, sn) === 'ord', 'com carinho 60+, a roda de afeto funciona com o segurança');
  hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'stroll' }); ok(!!sr.stroll, 'levar o segurança para passear'); hostOnClient('B', { t: 'emp', a: 'mimo', id: sn.id, o: 'endstroll' }); ok(!sr.stroll, 'encerrar o passeio');

  /* 2. trabalhador da Herdade: lenha, minério e plantas */
  hdMsg(B, { a: 'domcontrata', k: 0 }); const D = hd12Rec(), w = D.l[0]; ok(!!w, 'trabalhador contratado'); w.t = { lenha: 1 }; w.modo = 'trab'; const n = S.npcs['hddom' + w.id];
  ok(HD12.tarefas.lenha && HD12.tarefas.minerio && HD12.tarefas.plantas, 'tarefas novas no quadro: lenha, minério e plantas');
  const tx = HD.porta[0] + 6, ty = HD.porta[1] - 30; for (let y = HD.porta[1] - 45; y <= HD.porta[1] + 45; y++) for (let x = HD.porta[0] - 45; x <= HD.porta[0] + 45; x++) { if (!inBounds(x, y)) continue; const o = WORLD.obj[I(x, y)]; if (ORD_COLETA.lenha(o) || ORD_COLETA.minerio(o) || ORD_COLETA.plantas(o)) WORLD.obj[I(x, y)] = O.NONE; }
  WORLD.obj[I(tx, ty)] = O.TREE; H.bau = H.bau || {}; delete H.bau.log;
  let Jb = hd12Trabalho(w, H); ok(Jb && Jb.i === I(tx, ty) && Jb.tool === 'axe', 'com Lenha marcada ele vai até a árvore mais perto (' + (Jb && Jb.i) + ')');
  ok(Jb && Jb.longe > 16000, 'longe da casa ele tem tempo de chegar (' + (Jb && Jb.longe) + ' ms)');
  Object.assign(n, { x: Jb.x, y: Jb.y }); Jb.faz(); ok((H.bau.log || 0) + (H.bau.hardwood || 0) >= 3 && WORLD.obj[I(tx, ty)] === O.STUMP, 'cortou: toras no baú e a árvore virou toco (' + (H.bau.log || 0) + ')');
  ok(hd12Trabalho(w, H) === null, 'sem árvore em volta, nada a fazer');
  w.t = { minerio: 1 }; WORLD.obj[I(tx + 2, ty)] = O.ROCK; Jb = hd12Trabalho(w, H); Object.assign(n, { x: Jb.x, y: Jb.y }); const ore0 = H.bau.ore || 0; Jb.faz(); ok((H.bau.ore || 0) + (H.bau.gem || 0) > ore0 && WORLD.obj[I(tx + 2, ty)] === O.NONE, 'Minério: quebra a pedra e traz o minério');
  w.t = { plantas: 1 }; WORLD.obj[I(tx - 2, ty)] = O.BERRY; Jb = hd12Trabalho(w, H); Object.assign(n, { x: Jb.x, y: Jb.y }); Jb.faz(); ok((H.bau.berries || 0) >= 2 && WORLD.obj[I(tx - 2, ty)] === O.BUSH, 'Plantas: colhe frutinhas silvestres');
  WORLD.obj[I(tx - 3, ty)] = O.TALLGRASS; Jb = hd12Trabalho(w, H); Object.assign(n, { x: Jb.x, y: Jb.y }); Jb.faz(); ok((H.bau.flaxraw || 0) + (H.bau.silverleaf || 0) >= 1, 'Plantas: colhe o linho do capim alto');
  WORLD.obj[I(tx - 4, ty)] = O.HERB; Jb = hd12Trabalho(w, H); Object.assign(n, { x: tx + 30, y: ty }); Jb.faz(); ok(WORLD.obj[I(tx - 4, ty)] === O.HERB, 'se não chegou perto, não colhe de longe');
  H.bau.log = 500; w.t = { lenha: 1 }; WORLD.obj[I(tx, ty + 2)] = O.TREE; ok(hd12Trabalho(w, H) === null, 'com o baú cheio de toras, para de cortar');
  w.t = { lenha: 1, adubo: 1 }; delete H.bau.log; let viu = new Set(); for (let k = 0; k < 6; k++) { const Jx = hd12Trabalho(w, H); if (Jx) viu.add(Jx.tool === 'axe' ? 'lenha' : 'outra'); } ok(viu.has('lenha'), 'com tarefas antigas e novas, ele também vai à lenha');
  env.length = 0; hdMsg(B, { a: 'domver', id: w.id }); ok(env.some(m => m.t === 'l31dom'), 'F no trabalhador abre o painel dele');

  /* 3. baú de entrada e saída como baú normal */
  const Q = hd4Rec(); Q.p.length = 0; const bi = I(630, 640); Q.p.push({ id: 7, t: 'entrada', i: bi, d: 0 }, { id: 8, t: 'saida', i: I(632, 640), d: 0, bau: { farinha: 4 } }); const [bx, by] = hd4Pos(bi); Object.assign(B, { x: bx + 0.5, y: by + 1.2, fl: 0 }); B.inv.wheat = 10;
  env.length = 0; hdMsg(B, { a: 'mqusa', i: bi }); const pb = env.find(m => m.t === 'ordmqbau'); ok(pb && pb.i === bi && pb.aceita && pb.aceita.includes('wheat'), 'F no baú de entrada abre o baú (e diz o que ele aceita)');
  hdMsg(B, { a: 'mqbau', i: bi, op: 'put', k: 'wheat', q: 3 }); ok(Q.p[0].bau.wheat === 3 && B.inv.wheat === 7, 'guarda 3 trigos no baú de entrada');
  hdMsg(B, { a: 'mqbau', i: bi, op: 'put', k: 'buque', q: 1 }); ok(!Q.p[0].bau.buque, 'o baú de entrada recusa o que as máquinas não usam');
  hdMsg(B, { a: 'mqbau', i: bi, op: 'take', k: 'wheat', q: 999 }); ok(!Q.p[0].bau.wheat && B.inv.wheat === 10, 'pega tudo de volta');
  Object.assign(B, { x: hd4Pos(I(632, 640))[0] + 0.5, y: hd4Pos(I(632, 640))[1] + 1.2 }); hdMsg(B, { a: 'mqbau', i: I(632, 640), op: 'take', k: 'farinha', q: 2 }); ok(Q.p[1].bau.farinha === 2 && B.inv.farinha >= 2, 'pega 2 farinhas do baú de saída');

  /* 4. desmontar devolve todo o material */
  const log0 = B.inv.log; Object.assign(B, { x: bx + 0.5, y: by + 1.2 }); hdMsg(B, { a: 'mqtira', i: bi }); ok(B.inv.log - log0 === HD4.pecas.entrada.need.log, 'desmontar o baú de entrada devolve todas as toras (' + (B.inv.log - log0) + ')'); ok(HD4.pecas.entrada.need.log === 4, 'o custo da peça não mudou');
  ok(HD7.volta === 1, 'desmontar obra devolve todo o material');

  /* 5. painel e histórico do galinheiro */
  const gi = I(624, 646); H.obras.push({ o: 'galinheiro', i: gi }); Object.assign(B, { x: 624.5, y: 647.4 }); H.anim = H.anim.filter(a => a.k !== 'galinha');
  env.length = 0; hdMsg(B, { a: 'abrinfo', i: gi }); let pa = env.find(m => m.t === 'ordabr'); ok(pa && pa.o === 'galinheiro' && pa.esp.some(e => e.k === 'galinha'), 'clicar no galinheiro abre o painel dele');
  env.length = 0; hdMsg(B, { a: 'animal', k: 'galinha', g: 'f', i: gi, ui: 'abr' }); pa = env.find(m => m.t === 'ordabr'); ok(pa && pa.anim.length === 1 && pa.hist.some(h => /trouxe/.test(h.t)), 'comprar galinha pelo painel: aparece nos bichos e no histórico');
  H.bau.palha = 20; H.racao = {}; env.length = 0; hdMsg(B, { a: 'abrcocho', i: gi }); ok(Object.values(H.racao).reduce((s, q) => s + q, 0) === 6 && H.bau.palha === 14, 'encher o cocho com o baú (6 dias para 1 bicho)');
  H.ninho = H.ninho || {}; H.ninho.ovo = 0; const an = H.anim.find(a => a.k === 'galinha'); an.ult = -99; const _r = Math.random; Math.random = () => 0.01; hdAnimDia(estDay()); Math.random = _r; ok((H.ninho.ovo || 0) > 0 && H.hist.some(h => h.o === 'galinheiro' && /ovo/i.test(h.t)), 'a galinha botou: o histórico anota');
  env.length = 0; hdMsg(B, { a: 'abrigo', i: gi, ui: 'abr' }); pa = env.find(m => m.t === 'ordabr'); ok(pa && pa.hist.some(h => /recolheu/.test(h.t)), 'recolher pelo painel entra no histórico');

  /* 6. pesca contínua até andar */
  let px = null; for (let y = HD.porta[1] - 30; y <= HD.porta[1] + 40 && !px; y++) for (let x = HD.porta[0] - 40; x <= HD.porta[0] + 40; x++) { if (!inBounds(x, y) || !canStand(x, y, 0, 0.25)) continue; if (hdPontoAgua({ x, y })) { px = [x, y]; break; } }
  ok(!!px, 'achou beira d\\'água'); Object.assign(B, { x: px[0], y: px[1], fl: 0, downed: false }); B.inv.vara = 1; B.hdPesca = null; hdPesca(B); ok(!!B.hdPesca, 'jogou a linha');
  B.hdPesca.fim = now_() - 1; hdPescaTick(B, now_()); ok(!!B.hdPesca, 'depois do peixe a linha volta para a água sozinha');
  B.hdPesca.fim = now_() - 1; hdPescaTick(B, now_()); ok(!!B.hdPesca, 'e de novo, sem parar');
  B.x += 1; hdPescaTick(B, now_()); ok(!B.hdPesca, 'andou: parou de pescar');
  } catch (e) { ok(false, 'erro: ' + (e && e.stack || e)); }
  setTimeout = _st;
  console.log(out.join('\\n'));
})()`);
