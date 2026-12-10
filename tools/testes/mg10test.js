/* Repaginada da magia, etapa 10 (v1.294.0): o Umbramante (Passo Sombrio, Manto de Sombra). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], tps = [];
  Net.toOne = (id, m) => { if (m && m.t === 'tp') tps.push(m); if (m && m.t === 'ilume') msgs.push('ILUME' + (m.inv ? 1 : 0)); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); let hora = 12, dia = 990; ESC.hora = () => 10; ESC.dia = () => dia; UMB.hora = () => hora; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1;
  const t = () => now_(), H = ocuRec(), lanca = (id, tx, ty) => { M.pcd = {}; M.mp = M.maxMp; msgs.length = 0; tps.length = 0; hostOnClient('M', { t: 'pskill', id, tx: tx == null ? M.x : tx, ty: ty == null ? M.y : ty, a: 0 }); };
  OCU.rnd = () => 0.99; for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80;
  try {
  S.ocuT = 0; ocuTick(t()); const dn = S.npcs.oc_mestra, bi = ocuBi();
  ok(NPC_DIALOG.oc_mestra.opts.some(o => o[1].k === 'umbra'), 'a Dona Dorvina oferece a lição de Umbramante');
  Object.assign(M, { x: dn.x + 0.7, y: dn.y, fl: -1, fb: bi }); for (let i = 1; i <= 2; i++) { dia = 990 + i; npcAction(M, { n: 'oc_mestra', a: 'oclicao', k: 'umbra' }); } ok(camSabe(M, 'passo') && camSabe(M, 'manto'), 'duas lições: Passo Sombrio e Manto de Sombra');
  /* Passo Sombrio no porão (interior) */
  { const livres = []; const b = BUILDINGS[bi]; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (canStandFloor(x + 0.5, y + 0.5, bi, -1, 0.2)) livres.push([x + 0.5, y + 0.5]); const a = livres[0], z = livres[livres.length - 1]; Object.assign(M, { x: a[0], y: a[1] });
    hora = 12; lanca('passo', z[0], z[1]); ok(M.x === z[0] && M.y === z[1] && tps.length === 1 && tps[0].fl === -1 && tps[0].fb === bi && M.mp === M.maxMp - 12, 'dentro de um prédio o Passo Sombrio vale de dia: salta para um lugar livre do mesmo andar');
    lanca('passo', b.x - 3.5, b.y + 0.5); ok(M.x === z[0] && M.mp === M.maxMp && msgs.some(s => /mesmo andar/.test(s)), 'não atravessa a parede para fora'); }
  /* na rua */
  Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); hora = 12; lanca('passo', 305.5, 300.5); ok(M.x === 300.5 && M.mp === M.maxMp && msgs.some(s => /só entre sombras/.test(s)), 'de dia, na rua, o Passo Sombrio não sai');
  hora = 22; { let alvo = null; for (let d = 5; d <= 7 && !alvo; d++) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const x = 300.5 + dx * d, y = 300.5 + dy * d; if (WORLD.bld[tileAt(x, y)] < 0 && canStand(x, y, 0, 0.2)) { alvo = [x, y]; break; } }
    lanca('passo', alvo[0], alvo[1]); ok(M.x === alvo[0] && M.y === alvo[1] && tps.length === 1, 'à noite, na rua, salta até onde está o mouse'); Object.assign(M, { x: 300.5, y: 300.5 });
    lanca('passo', 300.5 + 20, 300.5); ok(dist(M.x, M.y, 300.5, 300.5) <= 8.01, 'no máximo 8 casas'); Object.assign(M, { x: 300.5, y: 300.5 });
    M.jailUntil = t() + 60000; lanca('passo', alvo[0], alvo[1]); ok(M.x === 300.5 && msgs.some(s => /grades/.test(s)), 'preso, não escapa pela sombra'); M.jailUntil = 0; }
  /* Manto de Sombra */
  hora = 12; lanca('manto'); ok(!iluTem(M, 'iluInv') && M.mp === M.maxMp && msgs.some(s => /só se veste no escuro/.test(s)), 'de dia, na rua, o Manto não se veste');
  hora = 22; { const o = (() => { const ids = new Set(Object.keys(S.monsters)); spawnAt('orc', 303.5, 300.5); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; })(); o.aggro = 'M'; lanca('manto'); ok(iluTem(M, 'iluInv') && M.umbManto === 1 && !o.aggro && msgs.includes('ILUME1'), 'à noite: invisível, e quem perseguia perde o alvo');
    ok(witnessCrime(M, CENTER, CENTER + 12, 'assault') === false, 'sob o manto, as sentinelas não veem o que você faz');
    umbTick(t()); ok(iluTem(M, 'iluInv'), 'parado ou andando devagar, o manto fica'); M.running = true; msgs.length = 0; umbTick(t()); ok(!iluTem(M, 'iluInv') && !M.umbManto && msgs.some(s => /você correu/.test(s)), 'correr desfaz o manto'); M.running = false;
    lanca('manto'); hora = 9; msgs.length = 0; umbTick(t()); ok(!iluTem(M, 'iluInv') && msgs.some(s => /luz forte/.test(s)), 'a luz do dia revela'); hora = 22;
    lanca('manto'); M.cds = []; hostOnClient('M', { t: 'skill', i: 5, a: 0 }); ok(!iluTem(M, 'iluInv'), 'lançar outra magia desfaz o manto'); for (const k in S.monsters) delete S.monsters[k]; }
  /* heresia: o gesto de vestir o manto é visto */
  { const w = Object.values(S.npcs).find(o => !o.transient && !o.dead && o.kind !== 'guard' && o.id !== 'priest'); Object.assign(w, { x: CENTER + 5.5, y: CENTER + 14.5, fl: 0, fb: -1, sleeping: false }); Object.assign(M, { x: CENTER + 2.5, y: CENTER + 14.5 }); OCU.rnd = () => 0; H.m = 0; lanca('manto'); ok(!!ocuCasoDe(M), 'vestir o manto na frente de um morador é heresia vista'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1] + ' // ' + msgs.slice(-3).join(' // ')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
