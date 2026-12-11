/* Martelo de construção (v1.241.0): vem no baú do tio; quem já tinha a herdade ganha um; usar o martelo manda abrir o modo
   construção; desmontar obra devolve todo o material (lista 32); abrigo com animais não desmonta; quem não é da herdade não desmonta. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { if (typeof HD9 !== 'undefined') HD9.semTeto = 1;
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push([id, m]); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec();
  ok(HD.heranca.martelo === 1 && LOOT.martelo && INV_TOYS.martelo, 'o martelo vem no baú do tio');
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'archer', lvl: 3, skin: '', ver: VERSION }); const C = S.players.C;
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 0; H.bau = {}; hdApply(); ok(H.bau.martelo === 1 && H.v241 === 1, 'quem já tinha a herdade ganha um martelo no baú'); hdApply(); ok(H.bau.martelo === 1, 'só uma vez');
  B.inv.martelo = 1; env.length = 0; useItem(B, 'martelo'); ok(env.some(([id, m]) => id === 'B' && m.t === 'hdmartelo') && B.inv.martelo === 1, 'usar o martelo abre o modo construção (não gasta)');
  const I = (x, y) => y * MAP_W + x; for (let y = 636; y <= 642; y++) for (let x = 618; x <= 625; x++) { const i = I(x, y); if (WORLD.obj[i] !== O.NONE && WORLD.obj[i] !== O.FENCE && !WORLD.rdir[i]) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 40, palha: 10, ore: 20 }); const vai = (p, i) => Object.assign(p, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.2, fl: 0 });
  const e1 = I(620, 639); vai(B, e1); hdMsg(B, { a: 'obra', o: 'espant', i: e1 }); ok(H.obras.some(o => o.o === 'espant' && o.i === e1), 'espantalho construído');
  vai(C, e1); hdMsg(C, { a: 'obratira', i: e1 }); ok(H.obras.some(o => o.i === e1), 'quem não é da herdade não desmonta');
  const l0 = B.inv.log, p0 = B.inv.palha; vai(B, e1); hdMsg(B, { a: 'obratira', i: e1 }); ok(!H.obras.some(o => o.i === e1) && !S.hdObj[e1] && B.inv.log === l0 + HD2.obras.espant.need.log && B.inv.palha === p0 + (HD2.obras.espant.need.palha || 0), 'desmontar devolve todo o material (lista 32) e o lugar fica livre');
  const g1 = I(622, 640); vai(B, g1); hdMsg(B, { a: 'obra', o: 'galinheiro', i: g1 }); H.anim = H.anim || []; H.anim.push({ id: 'a1', k: 'galinha', fome: 0 }); msgs.length = 0; hdMsg(B, { a: 'obratira', i: g1 });
  ok(H.obras.some(o => o.i === g1) && msgs.some(t => /animais/.test(t)), 'galinheiro com galinhas não se desmonta'); H.anim = [];
  hdMsg(B, { a: 'obratira', i: g1 }); ok(!H.obras.some(o => o.i === g1), 'sem animais, desmonta');
  const w1 = I(624, 638); vai(B, w1); hdMsg(B, { a: 'obra', o: 'poco', i: w1 }); ok(WORLD.obj[w1] === O.WELL, 'poço construído'); hdMsg(B, { a: 'obratira', i: w1 }); ok(WORLD.obj[w1] === O.NONE && !H.obras.some(o => o.o === 'poco'), 'poço desmontado: o chão volta a ficar livre');
  /* cliente: itens do menu e encaixe da planta */
  if (typeof hd7Itens === 'function') { const L = hd7Itens(); ok(L.some(q => q.id === 'cant') && L.some(q => q.id === 'estufa' && q.aba === 'lav') && L.some(q => q.id === 'roda' && q.aba === 'maq' && q.gira) && L.some(q => q.id === 'carroca' && q.aba === 'esc') && L.some(q => q.id === 'galinheiro' && q.aba === 'ani'), 'menu de construção: ' + L.length + ' peças em 4 abas');
    for (const k in HD_FOTO) delete HD_FOTO[k]; const est = L.find(q => q.id === 'estufa'), roda = L.find(q => q.id === 'roda'), ry = HD4.riacho.y;
    ok(hd7Cabe(est, I(621, 639)) && !hd7Cabe(est, I(617, 630)) && !hd7Cabe(est, I(600, 639)), 'a planta cabe em chão limpo, não em cima da casa nem fora da cerca');
    ok(hd7Cabe(roda, I(622, ry)) && !hd7Cabe(roda, I(622, ry + 3)) && !hd7Cabe(est, I(622, ry)), "a roda d'água só encaixa no riacho; o resto, fora dele");
    const m = hd7Msg(roda, 5, 2); ok(m.a === 'mqfaz' && m.pc === 'roda' && m.d === 2 && hd7Msg(est, 7, 0).a === 'obra' && hd7Msg(L.find(q => q.id === 'cant'), 9, 0).a === 'arar', 'cada peça manda o pedido certo ao servidor'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
