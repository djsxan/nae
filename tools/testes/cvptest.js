/* Passageiros e andar de cavalo (v1.237.0, lista 19): garupa (2 no cavalo), carroça atrelada com 4, passageiro não anda
   sozinho e vai junto, desce com F e quando quem conduz desce; inércia (acelera e freia aos poucos, segue andando ao soltar);
   rota até o destino preferindo estrada; seguir a estrada ao soltar as rédeas. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(id + ':' + m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const st = cvEstabulo();
  const novo = (id, nm) => { hostOnClient(id, { t: 'hello', name: nm, cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const p = S.players[id]; p.feats = p.feats || {}; return p; };
  const B = novo('B', 'Bartolina'), C = novo('C', 'Caio'), D = novo('D', 'Dora'), E = novo('E', 'Elói'), F = novo('F', 'Fausto'); B.gold = 3000;
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); const h = cvSolto(B), r = cvRt(h);
  for (let y = 150; y <= 175; y++) for (let x = 214; x <= 240; x++) { const i = y * MAP_W + x; if (WORLD.obj[i]) WORLD.obj[i] = O.NONE; }
  Object.assign(r, { x: 226.5, y: 162.5 }); Object.assign(B, { x: 226.5, y: 162.5 }); cvMsg(B, { a: 'montar' }); ok(B.cav === h.id, 'Bartolina montou');
  const perto = p => Object.assign(p, { x: B.x + 1, y: B.y, fl: 0 }), carona = p => hostOnClient(p.id, { t: 'cv', a: 'carona' });
  perto(C); carona(C); ok(S.cvCar.C && S.cvCar.C.h === 'B', 'Caio subiu na garupa');
  perto(D); carona(D); ok(!S.cvCar.D && msgs.some(t => /já leva dois/.test(t)), 'o cavalo leva só dois: Dora fica');
  const cx = C.x; C.lastMv = now_() - 1000; hostOnClient('C', { t: 'mv', x: C.x + 3, y: C.y, z: 0, d: 2, w: 1 }); ok(Math.abs(C.x - cx) < 0.01, 'passageiro não anda sozinho');
  B.x += 4; cvCaronaTick(); ok(Math.abs(C.x - B.x) < 0.01 && Math.abs(C.y - B.y) < 0.01, 'passageiro vai junto com quem conduz');
  carona(C); ok(!S.cvCar.C && Math.hypot(C.x - B.x, C.y - B.y) > 0.5, 'F de novo: Caio desce ao lado');
  perto(C); carona(C); cvDesmonta(B); cvCaronaTick(); ok(!S.cvCar.C, 'quem conduz desceu: o passageiro desce também');
  /* carroça atrelada: 4 pessoas */
  const H = hdRec(); H.dono = estOwner(B); H.passo = 5; hdApply(); const E6 = hd6Rec(); H.obras = H.obras || []; if (!hd6Carroca(H)) H.obras.push({ o: 'carroca', i: 640 * MAP_W + 620 }); E6.puxa = estOwner(B);
  Object.assign(r, { x: B.x + 0.5, y: B.y }); cvMsg(B, { a: 'montar' }); ok(B.cav === h.id && cvPuxa(B), 'montou com a carroça atrelada');
  for (const p of [C, D, E]) { perto(p); carona(p); } ok(['C', 'D', 'E'].every(k => S.cvCar[k]) && S.cvCar.C.l === 0 && S.cvCar.D.l === 1 && S.cvCar.E.l === 2, 'na carroça: um no banco e dois atrás');
  perto(F); carona(F); ok(!S.cvCar.F, 'a quinta pessoa não cabe (' + (msgs[msgs.length - 1] || '') + ')');
  E6.puxa = null; cvCaronaTick(); ok(S.cvCar.C && !S.cvCar.D && !S.cvCar.E, 'sem a carroça, os de trás descem e a garupa fica');
  const lista = []; Net.toOne = (id, m) => { if (m && m.t === 'cvs') lista.push(m); }; S.cvEnv = 0; cvTick(Date.now()); const L = lista.find(m => m.l.length); ok(L && JSON.stringify(L.l[0][15]).includes('C'), 'a lista dos cavalos leva os passageiros (para desenhar)');
  /* cliente: inércia, rota e estrada */
  if (typeof G !== 'undefined' && typeof cavMove === 'function') {
    G.me = { x: 226.5, y: 162.5 }; G.myId = 'B'; G.cav = { id: 'x', nivel: 2, toque: 1e15, vAt: 0, fol: 100 }; G.hdPuxa = null; G.carona = null; const me = G.me;
    let v = cavMove([1, 0], me, 0, 0.1); ok(G.cav.vAt > 0 && G.cav.vAt < 1, 'parado, começa a andar devagar (' + G.cav.vAt.toFixed(2) + ')');
    for (let k = 0; k < 30; k++) cavMove([1, 0], me, 0, 0.1); ok(Math.abs(G.cav.vAt - CAVJ.vel[3]) < 0.01, 'em 3 s chega ao galope (' + G.cav.vAt.toFixed(2) + ')');
    v = cavMove(null, me, 0, 0.1); ok(v && G.cav.vAt > 4, 'soltou as teclas: segue andando e freando (' + G.cav.vAt.toFixed(2) + ')');
    for (let k = 0; k < 30; k++) v = cavMove(null, me, 0, 0.1); ok(!v && G.cav.vAt === 0, 'para sozinho depois de alguns segundos');
    for (let k = 0; k < 30; k++) cavMove([1, 0], me, 0, 0.1); cavMove([0, 1], me, 0, 0.1); ok(G.cav.vDir[0] > 0.9, 'a galope, a curva é aberta (não vira de uma vez)');
    let rx = -1, ry = -1; for (let y = 140; y < 200 && rx < 0; y++) for (let x = 200; x < 260; x++) if (WORLD.ground[y * MAP_W + x] === T.DIRT || WORLD.ground[y * MAP_W + x] === T.COBBLE) { rx = x; ry = y; break; }
    const R0 = cavRota(226.5, 162.5, 236.5, 168.5); ok(R0 && R0.achou && R0.pts.length > 2, 'rota até o destino (' + (R0 ? R0.pts.length : 0) + ' pontos)');
    ok(typeof cavEstradaEm === 'function' && (rx < 0 || cavEstradaEm(rx + 0.5, ry + 0.5)), 'reconhece a estrada');
  } else ok(true, '(sem o cliente carregado: pula a parte do cliente)');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
