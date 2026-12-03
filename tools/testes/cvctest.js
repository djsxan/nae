/* Carroça puxada pelo cavalo (v1.235.0): puxando a carroça e montando, ela fica atrelada (aviso); com a carroça o cavalo
   vai só até o galope (servidor limita a disparada) e gasta mais fôlego; sem a carroça volta ao normal; vende montado. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), E = hd6Rec(), I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 50, ore: 20 }); B.gold = 3000;
  let ci = -1; for (let y = 638; y <= 642 && ci < 0; y++) for (let x = 617; x <= 630; x++) if (hdObraOk(H, 'carroca', I(x, y))) { ci = I(x, y); break; }
  Object.assign(B, { x: (ci % MAP_W) + 0.5, y: Math.floor(ci / MAP_W) + 1.4, fl: 0 }); hdMsg(B, { a: 'obra', o: 'carroca', i: ci }); ok(hd6Carroca(H), 'carroça construída');
  H.bau = { vinho: 10, queijo: 6 }; hdMsg(B, { a: 'escarrega' }); hdMsg(B, { a: 'espuxa' }); ok(cvPuxa(B), 'puxando a carroça (a pé)');
  /* cavalo comprado e trazido para perto */
  const st = cvEstabulo(), bx = B.x, by = B.y; Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); const h = cvSolto(B), r = cvRt(h); Object.assign(B, { x: bx, y: by }); Object.assign(r, { x: bx + 0.8, y: by });
  msgs.length = 0; cvMsg(B, { a: 'montar' }); ok(B.cav === h.id && msgs.some(t => /atrelou a carroça/.test(t)), 'montou puxando: a carroça foi atrelada no cavalo');
  /* disparada vira galope com a carroça */
  B.lastMv = now_() - 1000; hostOnClient('B', { t: 'mv', x: B.x - 1, y: B.y, z: 0, d: 2, w: 1, cg: 4 }); ok(r.n === CVC.max, 'com a carroça, a disparada fica no galope (nível ' + r.n + ')');
  /* fôlego: galope com carroça gasta mais */
  h.fol = 100; for (let k = 0; k < 5; k++) { S.cvT = Date.now() - 1000; r.n = 3; cvTick(Date.now()); } const comC = 100 - h.fol;
  const pux = E.puxa; E.puxa = null; h.fol = 100; for (let k = 0; k < 5; k++) { S.cvT = Date.now() - 1000; r.n = 3; cvTick(Date.now()); } const semC = 100 - h.fol; E.puxa = pux;
  ok(comC > semC * 1.4, 'a galope, com a carroça gasta mais fôlego (' + comC.toFixed(1) + ' contra ' + semC.toFixed(1) + ')');
  E.puxa = null; B.lastMv = now_() - 1000; hostOnClient('B', { t: 'mv', x: B.x - 1, y: B.y, z: 0, d: 2, w: 1, cg: 4 }); ok(r.n === 4, 'sem a carroça, a disparada volta'); E.puxa = pux;
  /* vender montado ao taverneiro */
  const inn = S.npcs.innkeeper; Object.assign(B, { x: inn.x + 1.5, y: inn.y, fl: inn.fl || 0 }); const g0 = B.gold; hdMsg(B, { a: 'esvende', id: 'innkeeper' }); ok(B.cav === h.id && (B.gold > g0 || E.cofre > 0) && !E.carga.vinho, 'montado, vendeu a carga ao taverneiro sem descer (+' + (B.gold - g0) + ')');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
