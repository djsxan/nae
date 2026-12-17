/* Lista 25 (05/12, noite): coleta gasta fôlego de verdade, depósito do Defumadouro, adaga saca na primeira vez, cavalo
   com clique (rota pelo centro das casas) e F que desce, quadro da Herdade, abas Talentos / Habilidades com ofícios,
   dica da coleta automática. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [];
  Net.toOne = (id, m) => { if (m) rec.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { };
  initNpcs(); estateLoad();
  /* 2. fôlego */
  { let ti = -1; for (let k = 0; k < WORLD.obj.length && ti < 0; k++) if (WORLD.obj[k] === O.TREE && WORLD.bld[k] < 0) ti = k; const tx = ti % MAP_W, ty = Math.floor(ti / MAP_W);
    const p = { id: 'k', name: 'K', cls: 'knight', x: tx, y: ty + 1, inv: { axe: 1 }, prof: {}, buffs: {}, cst: 400, food: 100, gatherT: 0, hp: 100 }; S.players.k = p; const t0 = now_();
    gather(p, { i: ti }); ok(p.cst === 400 - COLETA.cst, 'um golpe de coleta gasta ' + COLETA.cst + ' de fôlego');
    ok(p.cstT - t0 >= COLETA.ms - 700 && !(t0 + COLETA.ms - 100 - p.cstT > 900), 'o fôlego não volta antes do golpe seguinte');
    ok(t0 + COLETA.ms + 1600 - p.cstT > 900, 'parou de trabalhar: volta a encher logo depois');
    p.cst = 5; p.gatherT = 0; rec.length = 0; gather(p, { i: ti }); ok(rec.some(m => m.t === 'gstop') && p.cst === 5, 'sem fôlego não trabalha'); delete S.players.k; }
  /* coleta automática respira */
  { G.me = { id: 'A', x: 600, y: 640, rx: 600, ry: 640, z: 0, fl: 0, inv: { axe: 1 }, prof: {}, hp: 100 }; G.keys.clear(); G.path = null; G.gath = null; G.acol = { k: 'log', fase: 'busca', ruins: new Set(), hp: 100, t: 0, path: null, alvo: -1 }; G.cst = 4; G.cstMax = 400;
    acTick(1000); ok(G.acol && G.acol.l25d === 1 && !G.path, 'coleta automática sem fôlego: para e respira, sem desligar');
    G.cst = 100; acTick(2000); ok(G.acol && G.acol.l25d === 1, 'continua respirando abaixo de 60%'); G.cst = 300; acTick(3000); ok(G.acol && !G.acol.l25d, 'com o fôlego de volta, continua'); G.acol = null; G.path = null; }
  /* 3. depósito */
  { const d = l25DepLugar(), b = BUILDINGS.find(q => q.name === 'Defumadouro'), dt = doorTile(b); ok(d && WORLD.obj[d[1] * MAP_W + d[0]] === O.TVDEP && Math.hypot(d[0] - dt[0], d[1] - dt[1]) < 4, 'depósito de lenha e pedra ao lado da porta do Defumadouro');
    ok(BLOCKING.has(O.TVDEP) && walkableTile(d[0], d[1] + 1, 0), 'bloqueia o passo, com a frente livre'); const e = tvDef(); ok(Math.hypot(e[0] - d[0], e[1] - d[1]) <= 1.5, 'a entrega da missão é na frente do depósito');
    ok(/depósito/.test(TRAV.passos[4].d), 'o texto da missão fala do depósito'); ok(findPath(dt[0], dt[1] + 1, e[0], e[1], 0, 0) != null, 'dá para chegar da porta ao depósito'); }
  /* 4. adaga */
  { const p = { id: 'a', name: 'A', cls: 'knight', voc: 0, x: 620, y: 682, inv: {}, sheathed: false, autoShea: true, hp: 100 }; S.players.a = p; tvAdaga(p); ok(p.inv.tv_adaga === 1 && p.sheathed === true && p.wpn === 'dagger' && !p.autoShea, 'ganhou a adaga: fica guardada, mesmo depois de coletar');
    const _st = setTimeout; setTimeout = f => f(); try { hostOnClient('a', { t: 'sheathe' }); } finally { setTimeout = _st; } ok(p.sheathed === false, 'o primeiro G saca a adaga');
    const q = { id: 'b', name: 'B', cls: 'knight', voc: 0, x: 620, y: 682, inv: { tv_adaga: 1 }, sheathed: false, hp: 100 }; S.players.b = q; setTimeout = f => f(); try { hostOnClient('b', { t: 'sheathe' }); } finally { setTimeout = _st; } ok(q.sheathed === false && q.wpn === 'dagger', 'quem já tinha a adaga e estava de punhos: o G também saca'); delete S.players.a; delete S.players.b; }
  /* 5. cavalo */
  { const r = cavRota(620, 690, 606, 660); ok(r && r.pts.length > 3 && r.pts.every(q => Number.isInteger(q[0]) && Number.isInteger(q[1])), 'a rota do cavalo passa pelo centro das casas');
    ok(r.pts.every(q => cavLivre(q[0], q[1]) || (q[0] === 606 && q[1] === 660)), 'e só por casas livres');
    G.me = { id: 'A', x: 620, y: 690, rx: 620, ry: 690, z: 0, fl: 0, inv: {}, hp: 100 }; G.cav = { id: 'c1', nivel: 0, vAt: 0, fol: 100 }; G.path = [[1, 1]]; l25CavVai(606, 660);
    ok(G.cav.auto && G.cav.auto.k === 'destino' && G.cav.auto.clique && G.path === null && G.cav.nivel >= 1, 'montado, o clique manda o cavalo até lá');
    const v = cavMove(null, G.me, performance.now(), 0.05); ok(G.cav.auto && G.cav.vAt > 0, 'e ele começa a andar sozinho'); cavMove([1, 0], G.me, performance.now(), 0.05); ok(!G.cav.auto, 'qualquer direção retoma as rédeas');
    env.length = 0; G.carona = null; ok(cavF() === true && env.some(m => m.t === 'cv' && m.a === 'desmontar'), 'montado, F desce do cavalo'); G.cav = { id: null }; G.path = null; }
  /* 6. quadro da Herdade */
  { const q = l25QuadroLugar(); ok(q && WORLD.obj[q[1] * MAP_W + q[0]] === O.HDQUADRO && Math.abs(q[0] - HD.porta[0]) <= 2 && q[1] === HD.porta[1], 'quadro da Herdade ao lado da porta principal');
    { const H = hdRec(); H.passo = 3; hdApply(); } ok(walkableTile(HD.porta[0], HD.porta[1], 0) && WORLD.obj[q[1] * MAP_W + q[0]] === O.HDQUADRO, 'com a casa reerguida a frente da porta fica livre e o quadro continua lá');
    G.me = { id: 'A', x: q[0], y: q[1] + 1, z: 0, fl: 0, inv: {}, hp: 100 }; G.hd = { eu: 1 }; env.length = 0; ok(hdF() === true && env.some(m => m.t === 'hd' && m.a === 'info'), 'F no quadro abre o painel'); ok(/quadro da Herdade/.test(jobsPrompt() || ''), 'e o aviso na tela diz isso');
    G.me.x = HD.box[0] + 12; G.me.y = HD.box[1] + 6; ok(!emoteList().some(e => e.k === 'hdpainel'), 'o painel saiu da roda de emojis');
    WORLD.obj[q[1] * MAP_W + q[0]] = O.NONE; S.l25T = 0; const mods = []; const _so = setObj; setObj = (i, o) => { mods.push([i, o]); WORLD.obj[i] = o; }; try { affTick(now_() + 6000); } catch (e) { } setObj = _so; ok(WORLD.obj[q[1] * MAP_W + q[0]] === O.HDQUADRO, 'se o quadro sumir do mundo guardado, o anfitrião põe de volta'); }
  /* 9. abas */
  ok(GM_TABS.some(t => t[0] === 'prog' && t[1] === 'Habilidades') && GM_TABS.some(t => t[0] === 'skills' && t[1] === 'Talentos') && !GM_TABS.some(t => t[1] === 'Progresso'), 'abas: Progresso virou Habilidades e a antiga virou Talentos');
  G.me = { id: 'A', x: 600, y: 640, z: 0, fl: 0, inv: {}, prof: { lenhador: 120 }, hp: 100 }; { const h = habHtml(); ok(Object.values(PROFS).every(n => h.includes(n)) && /Lenhador[\\s\\S]{0,160}mais rápido/.test(h), 'a aba Habilidades mostra todos os ofícios, com a porcentagem'); ok(!/jb-profs.*Lenhador/.test(profsHtml()) && !/Seus ofícios/.test(gmCraftHtml()), 'os ofícios saíram da Jornada e das Receitas'); };
  /* 1. dica */
  G.trav = { s: 3, sub: [1, 5] }; G.me.inv = { sickle: 1 }; G.acol = null; L25.viuAc = false; ok(l25DicaOn(), 'missão do linho aberta: a dica da coleta automática aparece');
  L25.viuAc = true; ok(!l25DicaOn(), 'depois de usar a coleta automática, some'); L25.viuAc = false; G.trav = { s: 4 }; ok(!l25DicaOn(), 'fora da missão do linho, não aparece');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
