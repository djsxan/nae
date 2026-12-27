/* Repaginada da magia, etapa 6 (v1.290.0): inimigos magos. Xamã orc (Faíscas, Pele de Pedra num aliado, Totem de cura) e
   Meiga (v1.419: mau-olhado, Lodaçal, pó do sono; o detalhe está no meigatest); Selo cala, Espelho devolve, Dissipar apaga totem e poça. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], fx = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = (x, y, m) => { if (m && m.t === 'fx') fx.push(m.text); };
  initNpcs(); estateLoad(); ESC.hora = () => 10; ESC.dia = () => 700; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; escDe(M).n.def = 15;
  const t = () => now_(), nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); const m = S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; m.aggro = 'M'; return m; }, limpa = () => { for (const k in S.monsters) delete S.monsters[k]; S.totens = []; S.lamas = []; S.selos = []; fx.length = 0; M.hp = M.maxHp; M.est = {}; M.stunUntil = 0; M.slowUntil = 0; M.buffs.espelho = 0; }, so = (m, k) => { m.iniCd = {}; for (const q in INI.cd) if (q !== k) m.iniCd[q] = t() + 1e9; m.iniT = 0; };
  ok(MON.orcshaman && !MON.orcshaman.mago && MON.swampwitch && BASTIONS.find(c => c.id === 'pools').mons.swampwitch === 2, 'o xamã virou yamabushi e não lança mais Faíscas; as meigas seguem nas Salinas Podres');
  /* meiga: o feitiço que sai no fim da preparação */
  const meiga = (x, f) => { const b = nasce('swampwitch', x, 300.5); b.mg = { cd: {}, prox: 0 }; const g = { f, t0: t(), a: Math.PI, id: 'M' }; b.gp = g; return [b, g]; }, livra = () => { M.mgS = null; M.mgL = null; M.mgLivre = 0; M.knockUntil = 0; M.dodgeUntil = 0; M.lvl = 14; };
  { limpa(); livra(); const x = nasce('orcshaman', 304.5, 300.5); x.onT = x.onO = 0; x.aggro = 'M'; S.selos = [{ k: 'selo', x: 304.5, y: 300.5, fl: 0, r: 3, by: 'M', until: t() + 5000, avisoT: 0 }]; onPensa(x, [M], t(), 0.1); const calado = !x.gp; S.selos = []; onPensa(x, [M], t(), 0.1); ok(calado && x.gp && x.gp.f === 7, 'dentro do Selo o yamabushi não atira talismã; fora dele, atira'); }
  { limpa(); livra(); const x = nasce('orcshaman', 304.5, 300.5); M.buffs.espelho = t() + 60000; PS_CAI.ofuda({ alvo: 'M', m: x.id, x0: x.x, y0: x.y, x1: M.x, y1: M.y }, t()); ok(!M.gar && M.hp === M.maxHp && x.stunUntil > t() + 1500, 'o Espelho Arcano devolve o talismã para o yamabushi'); }
  { limpa(); livra(); const [b, g] = meiga(304.5, 1); mgLanca(b, g, M, t()); ok(M.knockUntil > t() + 1200 && M.hp < M.maxHp, 'mau-olhado da meiga: o herói vai ao chão e se fere'); }
  { limpa(); livra(); const [b, g] = meiga(304.5, 2); mgLanca(b, g, M, t()); ok(S.lamas.length === 1 && S.mgLam.length === 1, 'Lodaçal da meiga: a poça brota no chão'); S.mgLam[0].t -= 1000; for (let k = 0; k < 12; k++) mgLamaTique([M], t(), 0.1); ok(M.slowUntil > t() && M.mgL && M.mgL.d > 0.5, 'quem está na poça fica lento e afunda');
    M.pcd = {}; M.mp = M.maxMp; hostOnClient('M', { t: 'pskill', id: 'dissipar', tx: S.lamas[0].x, ty: S.lamas[0].y, a: 0 }); mgLamaTique([M], t() + 1, 0.1); ok(!S.lamas.length && !S.mgLam.length, 'Dissipar apaga a poça'); }
  { limpa(); livra(); const [b, g] = meiga(302, 3); mgLanca(b, g, M, t()); ok(M.mgS && M.stunUntil > t() + 2000, 'pó da meiga: o jogador dorme'); mgAcorda(M, 'passou', t()); }
  { limpa(); livra(); const [b, g] = meiga(302, 3); M.buffs.espelho = t() + 60000; mgLanca(b, g, M, t()); ok(!M.mgS && b.stunUntil > t() + 7000, 'com o Espelho, quem dorme é a meiga (8 s)'); }
  { limpa(); livra(); const [b, g] = meiga(320, 1); mgLanca(b, g, M, t()); ok(M.hp === M.maxHp && !(M.knockUntil > t()), 'longe demais o mau-olhado não pega'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
