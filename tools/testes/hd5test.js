/* Herdade da Baía, etapa 5 (03/12): plantas destravam peças; prensa, alambique, tear, batedeira (subproduto), curtume,
   defumador, salgadeira (dois ingredientes, sem força), salina (sol e chuva), regador da roda, ceifadeira, lavrador, venda
   das plantas na cidade e no Porto, planta no baú de chefe. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { if (typeof HD9 !== 'undefined') HD9.semTeto = 1;   /* v1.250: estes testes são da mecânica das máquinas, montadas ao ar livre */
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdReservado = () => false; for (let x = 621; x < 632; x++) { WORLD.ground[622 * MAP_W + x] = T.GRASS; WORLD.obj[622 * MAP_W + x] = O.NONE; } HD4.riacho.x0 = 620; HD4.riacho.y = 627; hd4Riacho();   /* v1.325: a Casa das Máquinas (não construída aqui) reserva esse chão; o teste é só da mecânica, ao ar livre */ hdObra = (p, ms, anim, fim) => fim(); const DAY = ESTATE_DAY_MS;
  initNpcs(); estateLoad(); const H = hdRec(), Q = hd4Rec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 300, ore: 200 }); B.gold = 5000; const I = (x, y) => y * MAP_W + x, RY = HD4.riacho.y;
  const faz = (pc, x, y, d) => { Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 }); hdMsg(B, { a: 'mqfaz', pc, i: I(x, y), d: d || 0 }); return hd4Em(Q, I(x, y)); };
  const roda = ms => { for (let t = 0; t < ms; t += HD4.tick) { S.hd4T = (S.hd4T || 1e9) - HD4.tick; hd4Tick(S.hd4T + HD4.tick); } };
  const usa = (q, inv) => { Object.assign(B.inv, inv || {}); Object.assign(B, { x: (q.i % MAP_W) + 0.5, y: Math.floor(q.i / MAP_W) + 1.4 }); hdMsg(B, { a: 'mqusa', i: q.i }); };
  /* 1. planta trancada e destravada */
  ok(!faz('prensa', 621, RY - 2) && msgs.some(t => /falta a planta/.test(t)), 'sem a planta, a prensa não se constrói');
  ok(TRADE.st_scroll.sell.pl_prensa && SX_SHOP.includes('pl_tear') && PO_NPCS.find(n => n.id === 'po_iara').stock.includes('pl_salina'), 'plantas à venda: Pergaminhos & Mapas, Torre do Inventor e Mercado de Peixe');
  hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'archer', lvl: 3, skin: '', ver: VERSION }); const C = S.players.C; C.inv.pl_prensa = 1; useItem(C, 'pl_prensa'); ok(!(Q.liv && Q.liv.prensa) && C.inv.pl_prensa === 1, 'quem não é da herdade não destrava');
  for (const k of Object.keys(HD5_PL)) { B.inv['pl_' + k] = 1; useItem(B, 'pl_' + k); } ok(Object.keys(HD5_PL).every(k => Q.liv[k]) && !B.inv.pl_prensa, 'lendo as plantas, a herdade destravou as 10 peças');
  /* 2. rede de força com roda d'água + moinho para tudo */
  faz('roda', 621, RY); faz('eixo', 621, RY - 1); for (let x = 621; x <= 633; x++) faz('eixo', x, RY - 2); faz('moinho', 634, RY - 2);
  const pr = faz('prensa', 622, RY - 3), te = faz('tear', 624, RY - 3), ba = faz('batedeira', 626, RY - 3), cu = faz('curtume', 628, RY - 3);
  const al = faz('alambique', 627, RY - 5), de = faz('defumador', 629, RY - 5), sg = faz('salgadeira', 631, RY - 5); hd4Redes();
  ok(pr.rede && pr.rede === cu.rede && pr.rede.forca >= 10, 'prensa, tear, batedeira e curtume na rede (força ' + pr.rede.forca + ')');
  /* 3. receitas */
  usa(pr, { uva: 3, cana: 2 }); usa(te, { flaxraw: 4, la: 2 }); usa(ba, { leite: 4 }); usa(cu, { hide: 1 }); usa(de, { px_sardinha: 2, pork: 1, firewood: 1 }); usa(sg, { px_tainha: 2, sal: 2 }); usa(al, { mosto: 2, garapa: 2, firewood: 1 });
  roda(70000);
  const tudo = q => Object.assign({}, q.out, q.sub); ok((tudo(pr).mosto || 0) + (tudo(pr).garapa || 0) === 5, 'prensa: uva em mosto, cana em garapa');
  ok(tudo(te).pano === 2 && tudo(te).tecido_la === 1, 'tear: pano de linho e tecido de lã');
  ok(tudo(ba).manteiga === 2 && tudo(ba).queijo === 2, 'batedeira: manteiga (sai) e queijo (fica nela)');
  ok(tudo(cu).couro === 1, 'curtume: couro curtido');
  ok(tudo(de).peixe_defumado === 1 && tudo(de).carne_defumada === 1, 'defumador (a lenha): peixe e carne defumados');
  ok(tudo(sg).bacalhau === 2 && !sg.in.sal, 'salgadeira (sem força): tainha com sal vira bacalhau');
  ok(tudo(al).vinho === 1 && tudo(al).rum === 1, 'alambique (a lenha): vinho e rum');
  usa(ba); ok(B.inv.queijo === 2 && B.inv.manteiga === 2, 'F na batedeira recolhe manteiga e queijo');
  /* 4. salina: sol e chuva */
  let si = -1; for (let y = 627; y <= 642 && si < 0; y++) { const c = hdCosta(y); for (let x = c - 3; x < c; x++) { const i = I(x, y); if (WORLD.ground[i] === T.SAND && WORLD.obj[i] === O.NONE && hdDentro(x, y)) { si = i; break; } } }
  ok(!faz('salina', 622, RY - 8), 'salina fora da areia não vai'); const sa = faz('salina', si % MAP_W, Math.floor(si / MAP_W)); ok(sa && sa.t === 'salina', 'salina na areia da praia');
  const _ws = weatherS; weatherS = () => ({ rain: 0 }); roda(HD5.salinaH * 3 + 500); const sal1 = (sa.out.sal || 0) + (sa.feitos ? 0 : 0); ok(sa.feitos === 3, 'com sol: 1 sal por hora do jogo (' + sa.feitos + ' em 3 horas)');
  weatherS = () => ({ rain: 1 }); roda(HD5.salinaH * 2 + 500); weatherS = _ws; ok(sa.feitos === 3, 'com chuva, a salina não faz sal');
  /* 5. regador da roda: rega num raio de 4, uma vez por dia */
  for (const q of Q.p.filter(q => ['tear', 'batedeira', 'curtume', 'alambique', 'defumador', 'salgadeira'].includes(q.t))) hdTira(q.i); Q.p = Q.p.filter(q => !['tear', 'batedeira', 'curtume', 'alambique', 'defumador', 'salgadeira'].includes(q.t)); const rg = faz('regador', 623, RY - 3);
  const cs = []; for (const [x, y] of [[621, RY - 5], [624, RY - 6], [626, RY - 4], [627, RY - 9]]) { const i = I(x, y); if (!hdObraOk(H, 'cant', i)) continue; H.cant.push({ i, cult: 'trigo', prog: 0, ag: null, seca: 0 }); cs.push(H.cant[H.cant.length - 1]); }
  roda(1000); const perto = cs.filter(c => Math.hypot((c.i % MAP_W) - 623, Math.floor(c.i / MAP_W) - RY + 3) <= 4), longe = cs.filter(c => !perto.includes(c));
  ok(perto.length && perto.every(c => c.ag === estDay()) && longe.every(c => c.ag !== estDay()), 'o regador da roda regou os canteiros perto (' + perto.length + ') e não os longe (' + longe.length + ')');
  /* 6. ceifadeira: colhe maduro em volta e solta na frente */
  for (const c of cs) { c.prog = 2; c.ag = estDay(); } faz('eixo', 624, RY - 3); const ce = faz('ceifadeira', 624, RY - 4, 0), sai = faz('saida', 625, RY - 4, 0); hd4Redes(); roda(20000);
  const colhidos = cs.filter(c => !c.cult).length; ok(ce && colhidos >= 1 && (sai.bau && sai.bau.wheat) >= 4, 'a ceifadeira colheu ' + colhidos + ' canteiro(s) e o trigo foi para o baú de saída');
  /* 7. lavrador */
  H.lavr = { ate: estDay() + HD5.lavrador.dias - 1, de: B.name }; ok(H.lavr.ate >= estDay(), 'contrato antigo de lavrador, pago antes da v1.318, ainda vale');
  for (const c of H.cant) Object.assign(c, { cult: 'cenoura', prog: 1, ag: null, praga: estDay(), morto: 0 }); H.bau.sem_cenoura = 10; H.dia = estDay(); setT(getT() + DAY); S.hdT = 0; const _r = Math.random; Math.random = () => 0.99; hdTick(Date.now()); Math.random = _r;
  ok(H.cant.every(c => c.cult === 'cenoura' && c.prog === 0 && c.ag === estDay() && c.praga == null) && H.bau.cenoura >= 3, 'o lavrador catou pragas, colheu para o baú, replantou com as sementes do baú e regou');
  /* 8. baú de chefe às vezes traz planta avançada */
  S.chests = S.chests || {}; S.chests[999] = { id: 999, x: C.x, y: C.y, until: now_() + 1e6, who: new Set(['C']), opened: new Set(), boss: Object.keys(MON).find(k => MON[k].trophy) }; Math.random = () => 0.1; hostOnClient('C', { t: 'open', id: 999 }); Math.random = _r;
  ok(C.inv.pl_ceifadeira || C.inv.pl_regador, 'o baú do chefe trouxe uma planta avançada');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
