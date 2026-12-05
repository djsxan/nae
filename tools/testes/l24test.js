/* Lista 24 (05/12): clique para andar (casa livre mais perto, rota em trechos), canteiro de linho da Ti Benta, missão do
   cavalo antes da Capitã (e da carta), pescar sempre na roda, baú da Herdade com F, mochila guardada ao voltar, herança e
   cavalo guardados ao sair e voltar, coleta com a aba escondida. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], fala = [];
  Net.toOne = (id, m) => { if (m) rec.push(Object.assign({ _to: id }, m)); if (m && m.t === 'npc') fala.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { };
  initNpcs(); estateLoad(); const H = hdRec();
  /* 1. clique */
  { let bx = -1, by = -1; for (let y = 560; y < 700 && bx < 0; y++) for (let x = 560; x < 700; x++) if (!walkableTile(x, y, 0) && walkableTile(x + 1, y, 0) && WORLD.bld[y * MAP_W + x] < 0) { bx = x; by = y; break; }
    const q = l24Perto(bx, by, 0, bx + 0.3, by); ok(q && walkableTile(q[0], q[1], 0) && Math.hypot(q[0] - bx, q[1] - by) < 2, 'clique numa casa fechada vai para a casa livre mais perto');
    let sx = -1, sy = -1; for (let y = 640; y < 700 && sx < 0; y++) for (let x = 600; x < 640; x++) { let livre = true; for (let k = 0; k < 14 && livre; k++) if (!walkableTile(x + k, y, 0) || WORLD.bld[y * MAP_W + x + k] >= 0) livre = false; if (livre) { sx = x; sy = y; break; } }
    G.me = { id: 'A', x: sx, y: sy, rx: sx, ry: sy, z: 0, fl: 0, inv: {}, hp: 100 }; G.keys.clear(); G.path = null; const pts = []; for (let k = 0; k <= 12; k += 2) pts.push([sx + k + 0.5, sy + 0.5]);
    l24Vai(pts, [sx + 12, sy]); ok(G.l24r && G.path && G.path.length > 0, 'rota longa: começa a andar por um trecho'); ok(G.l24r.pts.every(p => Number.isInteger(p[0]) && Number.isInteger(p[1])), 'os pontos da rota ficam no centro das casas');
    const p0 = G.path; G.path = null; l24RotaTick(performance.now() + 500); ok(G.l24r && G.path && G.path !== p0, 'esbarrou e perdeu o caminho: refaz o trecho em vez de parar');
    Object.assign(G.me, { x: sx + 12, y: sy }); l24RotaTick(performance.now() + 1000); ok(!G.l24r, 'chegou: a rota termina');
    l24Vai(pts, [sx + 12, sy]); G.me.x = sx; G.keys.add('d'); l24RotaTick(performance.now() + 1500); G.keys.clear(); ok(!G.l24r, 'andar com o teclado cancela a rota'); G.path = null; }
  /* 2. linho */
  { const c = tvB('caldeirao'); ok(TV_LINHO.length >= 8 && TV_LINHO.every(([x, y]) => WORLD.obj[y * MAP_W + x] === O.TALLGRASS), 'canteiro de linho: ' + TV_LINHO.length + ' pés de capim');
    ok(TV_LINHO.every(([x, y]) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (WORLD.bld[(y + dy) * MAP_W + x + dx] >= 0) return false; return true; }) && TV_LINHO.every(([x, y]) => Math.hypot(x - (c.x + c.w / 2), y - (c.y + c.h / 2)) < 22), 'em campo aberto perto do Caldeirão (nenhum prédio a 3 casas, para o telhado não esconder)');
    const p = { id: 'L', x: c.x, y: c.y + c.h + 2, inv: {} }, a = tvAlvo(p, { s: 3 }); ok(a && TV_LINHO.some(([x, y]) => x === a[0] && y === a[1]), 'a seta do linho aponta para o canteiro');
    ok(a && gatherOf(WORLD.obj[a[1] * MAP_W + a[0]]).min === 1, 'e é capim que o recém-chegado consegue colher (nível 1)');
    ok(/Coleta automática/.test(TRAV.passos[3].d), 'o passo da foice ensina a coleta automática'); }
  /* 3. cavalo */
  { hostOnClient('B', { t: 'hello', name: 'Bia', cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const p = S.players.B; p.feats.trav = { s: 8, v: 3, st: Date.now(), t: [] }; const T = p.feats.trav, n = S.npcs.cv_rubra;
    tvCavTick(p, T); const h = T.cvid && cvRec().h[T.cvid]; ok(h && h.dono === estOwner(p) && h.est === 'solto', 'passo 8: nasce um cavalo solto que é do recém-chegado');
    ok(h && canStand(h.x, h.y, 0), 'num lugar onde dá para chegar'); const v = tvView(p); ok(v.cv === 1 && v.alvo && Math.abs(v.alvo[0] - h.x) < 1 && Math.abs(v.alvo[1] - h.y) < 1, 'a seta aponta para o cavalo');
    Object.assign(p, { x: n.x + 0.8, y: n.y, fl: n.fl || 0, fb: n.fb ?? -1 }); fala.length = 0; npcAction(p, { n: 'cv_rubra', a: 'cvtalk' }); ok(T.s === 8 && !p.inv.tv_passe && /cavalo/.test(fala.join(' ')), 'sem o cavalo a Capitã não conversa (nem dá passe ou carta)');
    const n0 = Object.keys(cvRec().h).length; tvCavTick(p, T); ok(Object.keys(cvRec().h).length === n0, 'não nasce um segundo cavalo');
    p.cav = h.id; tvCavTick(p, T); ok(T.cvok === 1 && tvView(p).cv === 2, 'montou: a missão do cavalo está cumprida'); p.cav = null;
    npcAction(p, { n: 'cv_rubra', a: 'cvtalk' }); ok(T.s === 9 && p.inv.tv_passe === 1, 'agora a Capitã dá o passe (e a carta, se a herdade estiver livre)');
    /* sair e voltar */
    T.her = 2; hostOnClient('B', { t: 'hello', name: 'Bia', cls: 'knight', lvl: 1, skin: '', ver: VERSION, feats: { trav: JSON.parse(JSON.stringify(T)) } }); const T2 = S.players.B.feats.trav; ok(T2.cvok === 1 && T2.her === 2 && T2.s === 9, 'ao sair e voltar, o cavalo e a herança continuam cumpridos'); }
  /* 4. pesca */
  { G.me = { id: 'A', x: 600, y: 600, z: 0, fl: 0, inv: {} }; ok(emoteList().some(e => e.k === 'pesca'), 'Pescar aparece na roda mesmo sem a vara'); G.me.inv.vara = 1; ok(emoteList().filter(e => e.k === 'pesca').length === 1, 'com a vara, aparece uma vez só'); }
  /* 5. baú */
  { const c = l24BauLugar(); ok(c && c.bi === hdBi(), 'o baú da Herdade tem lugar na sala'); hostOnClient('D', { t: 'hello', name: 'Dona', cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const p = S.players.D; H.dono = estOwner(p); H.nomeDono = p.name; H.passo = 5; H.bau = { rope: 3 };
    Object.assign(p, { x: c.x, y: c.y + 1, fl: 0 }); p.inv = { log: 4 }; rec.length = 0; hdMsg(p, { a: 'bauver' }); ok(rec.some(m => m.t === 'hdbau' && m.bau.rope === 3 && m.max >= 16), 'F perto do baú: o anfitrião manda o conteúdo');
    rec.length = 0; hdMsg(p, { a: 'bau', op: 'put', k: 'log', q: 999, ui: 'bau' }); ok(H.bau.log === 4 && !p.inv.log && rec.some(m => m.t === 'hdbau') && !rec.some(m => m.t === 'hdinfo'), 'guardar tudo: atualiza o baú sem abrir o painel da Herdade');
    rec.length = 0; hdMsg(p, { a: 'bau', op: 'take', k: 'rope', q: 1, ui: 'bau' }); ok(H.bau.rope === 2 && p.inv.rope === 1, 'pegar um');
    G.me = { id: 'D', x: c.x, y: c.y + 1, z: 0, fl: 0, inv: {} }; G.hd = { eu: 'dono', passo: 5 }; ok(l24BauPerto(), 'perto do baú, o F é dele'); env.length = 0; ok(hdF() === true && env.some(m => m.a === 'bauver'), 'o F pede o baú (e não o painel)');
    ok(jobsPrompt() === 'F: abrir o baú da Herdade', 'a dica do F diz que é o baú'); G.me.x = c.x + 3; G.me.y = c.y + 3; ok(!l24BauPerto(), 'longe do baú, não'); }
  /* 6. mochila */
  ok(packFromHello({ lvl: 1, pk: { sz: 'saco', sk: 'rustico' } }).sz === 'saco', 'o saco guardado volta como saco');
  ok(packFromHello({ lvl: 1 }).sz === 'saco' && packFromHello({ lvl: 5 }).sz === 'viajante', 'sem mochila guardada: nível 1 fica com o saco; herói antigo, a de viajante');
  ok(packFromHello({ lvl: 3, pk: null }) === null, 'quem deixou a mochila no chão volta sem ela');
  /* 7. aba escondida */
  { let n = 0; const _j = jobsTickC; jobsTickC = function (t) { n++; return _j.apply(this, arguments); }; G.started = true; G.me = { id: 'A', x: 600, y: 600, rx: 600, ry: 600, z: 0, fl: 0, inv: {}, hp: 100 }; l24Fundo(5000); jobsTickC = _j; ok(n === 1, 'com a aba escondida o relógio de fundo roda a coleta'); }
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
