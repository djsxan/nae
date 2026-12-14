/* Lista 37 (v1.329.0): o herói volta ao lugar exato em que saiu (mesmo mundo, com andar e prédio) e o baú da Herdade paga
   máquinas, sementes, adubo e ferramentas em todo o terreno, sem precisar abrir o painel. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push([id, m]); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec();
  const oi = (id, o) => { hostOnClient(id, Object.assign({ t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, voc: 1, uid: 'abcd1234', skin: '', ver: VERSION }, o)); return S.players[id]; }, perto = (p, x, y) => Math.hypot(p.x - x, p.y - y);
  const livre = (x0, y0) => { for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = x0 + dx + 0.37, y = y0 + dy + 0.41; if (canStandZ(x, y, 0, 0.18, 0, -1) && WORLD.bld[tileAt(x, y)] < 0) return [x, y]; } };
  /* 1. voltar ao lugar exato */
  let B = oi('B'); const [ax, ay] = livre(600, 520); Object.assign(B, { x: ax, y: ay, z: 0, fl: 0, fb: -1 }); hostOnLeave('B'); ok(!S.players.B && !!S.estate.onde, 'ao sair, o mundo guarda o lugar');
  B = oi('B2'); ok(perto(B, ax, ay) < 0.01 && !B.ptShow, 'volta no lugar exato, sem passar pelo portal (' + perto(B, ax, ay).toFixed(3) + ')');
  { const w = env.filter(e => e[0] === 'B2' && e[1].t === 'welcome').pop(); ok(w && Math.hypot(w[1].x - ax, w[1].y - ay) < 0.01, 'a tela do jogador recebe o mesmo lugar'); }
  /* fechar a aba: ninguém avisa a saída; vale o último salvamento do mundo */
  const [bx, by] = livre(560, 400); Object.assign(B, { x: bx, y: by }); estateSave(); const salvo = JSON.parse(JSON.stringify(S.estate.onde)); delete S.players.B2; S.estate.onde = salvo; B = oi('B3'); ok(perto(B, bx, by) < 0.01, 'fechou a aba: volta para o último lugar salvo');
  /* em cima, num prédio */
  { let alvo = null; for (let bi = 0; bi < BUILDINGS.length && !alvo; bi++) { const b = BUILDINGS[bi]; if (!b || b.lot || floorsOf(b) < 2) continue; for (let x = b.x; x < b.x + b.w && !alvo; x += 0.5) for (let y = b.y; y < b.y + b.h; y += 0.5) if (canStandZ(x + 0.2, y + 0.2, 0, 0.18, 1, bi)) { alvo = [x + 0.2, y + 0.2, bi]; break; } }
    Object.assign(B, { x: alvo[0], y: alvo[1], fl: 1, fb: alvo[2] }); hostOnLeave('B3'); B = oi('B4'); ok(perto(B, alvo[0], alvo[1]) < 0.01 && B.fl === 1 && B.fb === alvo[2], 'volta no mesmo andar do mesmo prédio (' + (BUILDINGS[alvo[2]].name || alvo[2]) + ')'); }
  /* algo no lugar: a casa livre mais perto */
  { let p = null; for (let y = 430; y < 700 && !p; y++) for (let x = 300; x < 560; x++) if (!canStandZ(x + 0.5, y + 0.5, 0, 0.18, 0, -1) && WORLD.bld[y * MAP_W + x] < 0 && livre(x, y) && Math.hypot(livre(x, y)[0] - x - 0.5, livre(x, y)[1] - y - 0.5) < 1.2) { p = [x + 0.5, y + 0.5]; break; }
    if (p) { Object.assign(B, { x: p[0], y: p[1], fl: 0, fb: -1 }); hostOnLeave('B4'); B = oi('B5'); ok(perto(B, p[0], p[1]) < 2.4 && canStandZ(B.x, B.y, 0, 0.18, 0, -1), 'com algo no lugar, para na casa livre mais perto (' + perto(B, p[0], p[1]).toFixed(1) + ')'); } else { ok(false, 'não achei lugar bloqueado para o teste'); hostOnLeave('B4'); B = oi('B5'); } }
  /* não vale para outro herói, herói novo, caído nem preso */
  Object.assign(B, { x: ax, y: ay, fl: 0, fb: -1 }); hostOnLeave('B5'); { const C = oi('C', { uid: 'zzzz9999' }); ok(perto(C, ax, ay) > 3, 'outro herói com o mesmo nome não herda o lugar'); hostOnLeave('C'); }
  B = oi('B6'); B.downed = { until: now_() + 60000 }; hostOnLeave('B6'); B = oi('B7'); ok(perto(B, ax, ay) > 3, 'quem sai caído não volta para o meio da luta'); 
  Object.assign(B, { x: ax, y: ay, fl: 0, fb: -1 }); hostOnLeave('B7'); B = oi('B8', { jailLeft: 60000 }); ok(!(perto(B, ax, ay) < 0.01 && B.hadPos), 'quem deve cadeia não usa o lugar salvo'); hostOnLeave('B8');
  /* 2. o baú paga no terreno todo */
  B = oi('D', { uid: 'dddd1234', name: 'Dora' }); H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply(); H.bau = {}; B.inv = {};
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  const achar = o => { for (let y = 638; y <= 642; y++) for (let x = 617; x <= 634; x++) { const i = y * MAP_W + x; if (hdObraOk(H, o, i)) return i; } return -1; }, vai = i => Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.6, fl: 0, fb: -1 });
  const ci = achar('cant'); vai(ci); hdMsg(B, { t: 'hd', a: 'arar', i: ci }); ok(!H.cant.length, 'sem enxada em lugar nenhum não ara'); H.bau.enxada = 1; hdMsg(B, { t: 'hd', a: 'arar', i: ci }); ok(H.cant.length === 1, 'a enxada do baú serve para arar');
  const ck = Object.keys(HD2.cult)[0], C = HD2.cult[ck]; Object.assign(H.bau, C.sem); hdMsg(B, { t: 'hd', a: 'semear', i: ci, cult: ck }); ok(H.cant[0].cult === ck && Object.keys(C.sem).every(k => !H.bau[k]) && !Object.keys(B.inv).length, 'semeia ' + C.n.toLowerCase() + ' com a semente do baú, de mochila vazia');
  H.bau.regador = 1; B.feats.rega = 5; hdMsg(B, { t: 'hd', a: 'cant', i: ci }); ok(H.cant[0].ag === estDay(), 'rega com o regador do baú'); H.bau.adubo = 2; hdMsg(B, { t: 'hd', a: 'cant', i: ci }); ok(H.cant[0].adubo === 1 && H.bau.adubo === 1, 'aduba com o adubo do baú');
  { const t = Object.keys(HD4.pecas).find(k => { const D = HD4.pecas[k]; return D.maq && !D.liv && !D.agua && !D.areia && !D.fonte; }), D = HD4.pecas[t]; let mi = -1; H.alas = H.alas || {}; H.alas.maq = 1; hd9Apply(); for (let i = 0; i < WORLD.bld.length && mi < 0; i++) if (hdMaqBi(WORLD.bld[i]) && hdObraOk(H, 'mq', i) && !hd9TetoFalta(t, i)) mi = i;
    Object.assign(B, { x: (mi % MAP_W) + 0.5, y: Math.floor(mi / MAP_W) + 0.5 }); Object.assign(H.bau, D.need); hdMsg(B, { t: 'hd', a: 'mqfaz', pc: t, i: mi, d: 0 }); ok(hd4Rec().p.some(q => q.i === mi) && Object.keys(D.need).every(k => !H.bau[k]), 'constrói ' + D.n + ' só com o material do baú' + (hd4Rec().p.length ? '' : ': ' + msgs.slice(-1)[0])); }
  /* a tela sabe do baú sem abrir nada */
  const bq = () => env.filter(e => e[0] === 'D' && e[1].t === 'hdbauq'), tique = () => { S.bauTerT = 0; estateTick(now_()); }; env.length = 0; tique(); ok(bq().length === 1, 'dentro do terreno, o conteúdo do baú chega sozinho'); tique(); ok(bq().length === 1, 'sem mudança, não manda de novo'); H.bau.log = 33; tique(); ok(bq().length === 2 && bq()[1][1].bau.log === 33, 'mudou (um empregado guardou toras): chega na hora');
  vai(ci); B.x -= 60; tique(); H.bau.log = 34; tique(); ok(bq().length === 2, 'fora do terreno não chega');
  G.me = B; G.hd = { eu: 'dono', passo: 5, bau: { log: 5 } }; B.inv = { log: 2 }; ok(hd7Tem({ log: 7 }) && !hd7Tem({ log: 8 }) && hdTenho('log') === 7, 'na tela, mochila e baú somam'); progEvent({ t: 'hdbauq', bau: { log: 50 } }, 0); ok(hd7Tem({ log: 52 }), 'e o número novo entra no modo construção');
  { const sk = Object.keys(C.sem)[0]; G.hd.bau[sk] = 9; const it = hd7Itens().find(q => q.id === 'pl_' + ck); ok(/tem 9 \\(9 no baú\\)/.test(it.custo), 'a ficha da semente conta o baú: ' + it.custo); }
  console.log(out.join('\\n')); console.log(out.filter(x => x.startsWith('ok')).length + ' ok, ' + out.filter(x => x.startsWith('FAIL')).length + ' FAIL');
})()`);
