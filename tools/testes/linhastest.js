/* Lista 34: todas as linhas prontas, montadas na Casa das Máquinas (ou ao ar livre) em todos os lados em que cabem, levam o
   que entra até o baú de saída; esteiras fazem curva; item segue o arco; receita de dois ingredientes não trava. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  const perto = (x, y) => Object.assign(B, { x: x + 0.5, y: y + 0.5, fl: 0 }), mat = () => Object.assign(B.inv, { log: 900, ore: 900, rope: 20, flaxraw: 90 }); B.gold = 50000; mat();
  for (const k of ['oeste', 'sul', 'estab', 'deck', 'maq']) { Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); hdMsg(B, { a: 'ala', k }); }
  const mbi = hd9Bi('maq'), mb = BUILDINGS[mbi], Q = hd4Rec(); ok(!!mb && !mb.lot, 'Casa das Máquinas de pé (' + mb.w + ' por ' + mb.h + ')');
  /* sem as plantas, a máquina é recusada; depois, todas liberadas */
  perto(mb.x + 1, mb.y + 2); hdMsg(B, { a: 'mqfaz', pc: 'tear', i: I(mb.x + 1, mb.y + 2), d: 0 }); ok(!Q.p.length && msgs.some(t => /falta a planta/.test(t)), 'sem a planta, o tear é recusado');
  Q.liv = {}; for (const t in HD4.pecas) if (HD4.pecas[t].liv) Q.liv[t] = 1; env.length = 0; hdSync('B'); ok(env.some(m => m && m.t === 'hdst' && m.liv && m.liv.tear), 'o painel recebe as plantas conhecidas');
  const pecasRio = []; for (let x = HD4.riacho.x0; x < HD4.riacho.x0 + 14 && pecasRio.length < 3; x++) if (hd4NoRiacho(I(x, HD4.riacho.y))) pecasRio.push(I(x, HD4.riacho.y));
  const fontes = pecasRio.map((i, k) => ({ id: 900 + k, t: 'roda', i, d: 0 }));
  ok(new Set(L28_LINHAS.map(l => l.k)).size === L28_LINHAS.length && L28_LINHAS.length >= 34, L28_LINHAS.length + ' linhas, sem nome repetido'); ok(L28_LINHAS.every(l => LN_GRUPOS.some(g => g[0] === l.g) && l.s && l.e), 'toda linha tem assunto, entrada e saída');
  /* toda receita do jogo aparece em alguma linha */
  const feitos = new Set(L28_LINHAS.map(l => l.s)), falta = []; for (const t in HD4.pecas) for (const r of hd4Recs(HD4.pecas[t])) if (!Object.keys(r.out).some(k => feitos.has(k))) falta.push(t + ':' + Object.keys(r.out)); ok(!falta.length, 'toda receita das máquinas tem uma linha' + (falta.length ? ' (faltam ' + falta.join(' ') + ')' : ''));
  const livre = i => WORLD.bld[i] < 0 && hdObraOk(H, 'mq', i) && !hd4NoRiacho(i) && !hd4Em(Q, i);
  for (const ln of L28_LINHAS) { const N = ln.p.filter(q => HD4.pecas[q[0]].maq).length; if (N > HD4.maxMaq - 1) { ok(false, ln.n + ': máquinas demais'); continue; } const lados = [], ruins = [];
    for (let d = 0; d < 4; d++) { let base = -1; const x0 = ln.fora ? 612 : mb.x, x1 = ln.fora ? 645 : mb.x + mb.w, y0 = ln.fora ? 628 : mb.y, y1 = ln.fora ? 652 : mb.y + mb.h;
      for (let y = y0; y < y1 && base < 0; y++) for (let x = x0; x < x1 && base < 0; x++) { const P = l28LinhaPecas(ln, I(x, y), d); if (P.every(q => ln.fora ? livre(q.i) && (!HD4.pecas[q.t].areia || WORLD.ground[q.i] === T.SAND) && (ln.areia || WORLD.ground[q.i] !== T.SAND) : WORLD.bld[q.i] === mbi && hdObraOk(H, 'mq', q.i) && !hd4Em(Q, q.i))) base = I(x, y); }
      if (base < 0) continue; mat(); msgs.length = 0; const P = l28LinhaPecas(ln, base, d), F = P.map(q => { perto(q.i % MAP_W, Math.floor(q.i / MAP_W)); hdMsg(B, { a: 'mqfaz', pc: q.t, i: q.i, d: q.d }); return hd4Em(Q, q.i); });
      if (!F.every(Boolean)) { ruins.push(d + ': peça recusada (' + msgs.slice(-1) + ')'); } else { Q.p.push(...fontes); const en = F.filter(q => q.t === 'entrada'), sd = F.filter(q => q.t === 'saida'); if (en[0]) en[0].bau = Object.assign({}, ln.e); if (en[1]) en[1].bau = { px_tainha: 4, sal: 4 };
        /* lenha: no mesmo baú quando ele alimenta direto a máquina de fogo; senão, à mão */
        const prim = ln.p.find(q => HD4.pecas[q[0]].maq)[0]; for (const q of F) if (HD4.pecas[q.t].lenha) { if (HD4.pecas[prim].lenha && en.length === 1) en[0].bau.firewood = 3 * F.filter(z => HD4.pecas[z.t].lenha).length; else q.lenha = 12; }
        if (ln.k === 'colheita') { const cx = base % MAP_W, cy = Math.floor(base / MAP_W), e0 = { id: 950, t: 'eixo', i: -5, d: 0 }; const k = Object.keys(HD2.cult).find(c => HD2.cult[c].colhe.wheat); for (const [dx, dy] of [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, -2], [0, 2], [-2, 0]]) H.cant.push({ i: I(cx + dx, cy + dy), cult: k, prog: 99, d0: 0 }); const [vx, vy] = HD4_DIR[(d + 2) & 3]; Q.p.push({ id: 960, t: 'moinho', i: I(cx + vx, cy + vy), d: 0 }); }
        for (let s = 0; s < 900; s++) hd4Passo(500);
        const tem = sd.reduce((s, q) => s + ((q.bau || {})[ln.s] || 0), 0), preso = F.filter(q => q.it).length, resta = en.reduce((s, q) => s + Object.entries(q.bau || {}).filter(([k]) => k !== 'firewood').reduce((a, [, n]) => a + n, 0), 0);
        const min = ln.k === 'sal' ? 1 : ln.k === 'colheita' ? 1 : 2; const cru = sd.some(q => Object.keys(ln.e).some(k => (q.bau || {})[k] > 0)); if (cru) ruins.push(d + ': a matéria-prima foi parar no baú de saída'); if (tem < min || preso || resta) ruins.push(d + ': saiu ' + tem + ' de ' + ln.s + ', presos ' + preso + ', sobrou ' + resta); else lados.push(tem);
        if (ln.k === 'peixaria' && !((sd[0].bau || {}).bacalhau > 0)) ruins.push(d + ': a fileira de baixo não chegou'); if (ln.k === 'queijo' && !((sd[0].bau || {}).manteiga > 0)) ruins.push('faltou a manteiga'); if (ln.k === 'colheita') H.cant.length = 0; }
      Q.p.length = 0; for (const q of P) hdTira(q.i); }
    ok(lados.length && !ruins.length, ln.n + ': funciona em ' + lados.length + ' lado(s), saem ' + (lados[0] || 0) + ' de ' + ln.s + (ruins.length ? ' · RUIM ' + ruins.join(' | ') : '')); }
  /* curva */
  const A = { '0,0': { t: 'entrada', d: 0 }, '1,0': { t: 'esteira', d: 1 }, '1,1': { t: 'esteira', d: 0 }, '2,1': { t: 'esteira', d: 0 }, '2,0': { t: 'esteira', d: 1 } }, at = (x, y) => A[x + ',' + y], q = (x, y) => Object.assign({ x, y }, at(x, y));
  ok(mqCurva(q(1, 0), at) === 1 && mqCurva(q(1, 1), at) === -1, 'esteira que recebe pelo lado faz a curva para o lado certo'); ok(mqCurva(q(2, 1), at) === 0, 'recebendo por trás e pelo lado, continua reta (junção)');
  const c0 = mqCaminho(q(1, 0), at, 0), c1 = mqCaminho(q(1, 0), at, 1), cm = mqCaminho(q(1, 0), at, 0.5); ok(Math.abs(c0.x - 0.5) < 0.01 && Math.abs(c0.y) < 0.01 && Math.abs(c1.x - 1) < 0.01 && Math.abs(c1.y - 0.5) < 0.01, 'o item entra pela borda oeste e sai pela borda sul'); ok(Math.abs(Math.hypot(cm.x - 0.5, cm.y - 0.5) - 0.5) < 0.01, 'no meio do caminho está no arco');
  const n0 = mqCaminho(q(1, 1), at, 0); ok(Math.abs(n0.x - c1.x) < 0.01 && Math.abs(n0.y - c1.y) < 0.01, 'uma curva emenda na outra sem salto');
  /* tora queima como lenha e racha em duas */
  { const fo = { t: 'forno', i: 2, d: 0 }; ok(hd4Aceita(fo, 'log') && hd4Aceita(fo, 'firewood'), 'forno aceita tora e lenha'); hd4Poe(fo, 'log'); const c1 = fo.lenha; hd4Poe(fo, 'firewood'); ok(c1 === 2 * HD4.lenhaPor && fo.lenha === 3 * HD4.lenhaPor, '1 tora vale 2 lenhas (assa ' + c1 + ')'); ok(hd4Aceita({ t: 'serra', i: 3, d: 0 }, 'log') && !hd4Aceita({ t: 'serra', i: 3, d: 0 }, 'firewood'), 'na serra a tora continua virando tábua');
    B.inv = { log: 5 }; hostOnClient('B', { t: 'racha', q: 2 }); ok(B.inv.log === 5 && !B.inv.firewood && msgs.some(t => /machado/.test(t)), 'sem machado não racha'); B.inv.axe = 1; hostOnClient('B', { t: 'racha', q: 2 }); ok(B.inv.log === 3 && B.inv.firewood === 4, 'com machado, 2 toras viram 4 lenhas');
    Q.p.length = 0; const f2 = { id: 990, t: 'forno', i: I(mb.x + 2, mb.y + 2), d: 0 }; Q.p.push(f2); perto(mb.x + 2, mb.y + 3); B.inv = { log: 40, axe: 1 }; hdMsg(B, { a: 'mqusa', i: f2.i }); ok(f2.lenha === 16 && B.inv.log === 38, 'F no forno queima só 2 toras, não a pilha toda'); Q.p.length = 0; }
  /* dois ingredientes */
  const sg = { t: 'salgadeira', i: 1, d: 0, in: {} }; let sal = 0; for (let k = 0; k < 20; k++) if (hd4Aceita(sg, 'sal')) { hd4Poe(sg, 'sal'); sal++; } ok(sal === 4 && hd4Aceita(sg, 'px_sardinha'), 'sal sozinho enche só 4 lugares: o peixe ainda entra');
})();`);
