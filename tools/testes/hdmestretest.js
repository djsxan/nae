/* Eixo-mestre da Casa das Máquinas (v1.276.0): tudo o que está montado dentro dela já está ligado ao eixo do teto; a força
   chega por uma fonte ou um eixo encostado, por fora, numa parede da casa da Herdade; a soma da força continua valendo;
   ao ar livre a regra antiga (encostar num eixo) não muda. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), Q = hd4Rec(), I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 900, ore: 900, rope: 20, flaxraw: 20 }); B.gold = 20000;
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (WORLD.bld[i] < 0 && HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  const faz = (pc, x, y) => { Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 }); msgs.length = 0; hdMsg(B, { a: 'mqfaz', pc, i: I(x, y), d: 0 }); return hd4Em(Q, I(x, y)); };
  const tira = q => { Object.assign(B, { x: (q.i % MAP_W) + 0.5, y: Math.floor(q.i / MAP_W) + 1.4 }); hdMsg(B, { a: 'mqtira', i: q.i }); };
  /* sem a Casa das Máquinas não há eixo-mestre */
  ok(hd4Mestre(Q, () => true).size === 0, 'sem a Casa das Máquinas de pé, não há eixo-mestre');
  for (const k of ['oeste', 'sul', 'estab', 'deck', 'maq']) { Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); hdMsg(B, { a: 'ala', k }); }
  const mb = BUILDINGS[hd9Bi('maq')]; ok(H.alas.maq === 1 && !mb.lot, 'Casa das Máquinas erguida');
  const mo = faz('mo', mb.x + 1, mb.y + 2), de = faz('debulha', mb.x + 3, mb.y + 3); ok(!!mo && !!de, 'mó e debulhadora montadas dentro, longe uma da outra e sem eixo' + (mo && de ? '' : ' (' + msgs.join(' | ') + ')'));
  hd4Redes(); ok(mo.rede && mo.rede === de.rede && mo.rede.mestre === 1 && mo.rede.forca === 0, 'as duas estão no eixo-mestre, ainda sem força');
  /* roda d'água no riacho, colada na parede leste */
  const RY = HD4.riacho.y; let rx = -1; for (let x = HD4.riacho.x0; x < HD4.riacho.x0 + 4; x++) if (hd4NoRiacho(I(x, RY)) && WORLD.bld[I(x - 1, RY)] === hd9Bi('maq')) { rx = x; break; }
  ok(rx >= 0, 'o riacho encosta na parede leste da Casa das Máquinas');
  const roda = faz('roda', rx, RY); hd4Redes(); ok(!!roda && mo.rede.forca === 10 && roda.rede === mo.rede, "roda d'água encostada na parede: 10 de força para tudo lá dentro, sem eixo nenhum");
  mo.ativa = true; de.ativa = true; hd4Redes(); ok(mo.rede.gasto === 7 && mo.rede.k === 1, 'mó (4) + debulhadora (3) gastam 7 de 10: velocidade cheia');
  const se = faz('serra', mb.x + 1, mb.y + 4), fo = faz('forno', mb.x + 3, mb.y + 1); se.ativa = true; hd4Redes(); ok(se.rede === mo.rede && Math.abs(mo.rede.k - 10 / 12) < 0.001, 'com a serra (5) passa de 10: todas andam mais devagar (' + mo.rede.k.toFixed(2) + ')');
  ok(!!fo && fo.rede === mo.rede, 'o forno (a lenha) também fica na rede, sem gastar força');
  /* sem a roda: um moinho longe não basta; com um eixo até a parede, basta */
  tira(roda); hd4Redes(); ok(!hd4Em(Q, I(rx, RY)) && mo.rede.forca === 0, 'sem a roda, a força acaba');
  let livre = null; for (let y = 634; y <= 641 && !livre; y++) for (let x = 626; x <= 636 && !livre; x++) if ([0, 1, 2].every(k => hdObraOk(H, 'mq', I(x + k, y)))) livre = [x, y];
  const mv = faz('moinho', livre[0], livre[1]); hd4Redes(); ok(!!mv && mv.rede === mo.rede && mo.rede.forca >= 4, 'v1.278: moinho longe da casa, sem eixo nenhum, já move a Casa das Máquinas (' + mo.rede.forca + ')'); tira(mv); hd4Redes(); ok(mo.rede.forca === 0, 'sem o moinho, a força acaba');
  /* procura uma casa livre encostada por fora numa parede da casa da Herdade */
  const casa = bi => { const b = bi >= 0 ? BUILDINGS[bi] : null; return !!b && !b.lot && (!!b.hdAla || !!b.hd); }; let parede = null;
  for (let y = HD.box[1] + 1; y < HD.box[2] && !parede; y++) for (let x = HD.box[0] + 1; x < HD.box[0] + 30 && !parede; x++) { const i = I(x, y); if (WORLD.bld[i] >= 0 || !hdObraOk(H, 'mq', i) || hd4NoRiacho(i)) continue; if (HD4_DIR.some(([dx, dy]) => casa(WORLD.bld[I(x + dx, y + dy)]))) parede = [x, y]; }
  ok(!!parede, 'há lugar livre encostado numa parede da casa');
  const ex = faz('eixo', parede[0], parede[1]); hd4Redes(); ok(!!ex && ex.rede === mo.rede && mo.rede.forca === 0, 'um eixo encostado na parede entra no eixo-mestre (sozinho não dá força)');
  tira(ex); const mv2 = faz('moinho', parede[0], parede[1]); hd4Redes(); ok(!!mv2 && mv2.rede === mo.rede && mo.rede.forca >= 4, 'moinho encostado na parede de uma ala: força para a Casa das Máquinas (' + mo.rede.forca + ')');
  /* ao ar livre nada muda */
  HD9.semTeto = 1; const fora = faz('debulha', livre[0] + 1, livre[1] + 1); HD9.semTeto = 0; hd4Redes(); ok(!!fora && fora.rede !== mo.rede && !(fora.rede && fora.rede.mestre), 'máquina ao ar livre, longe da parede, não entra no eixo-mestre');
  console.log(out.join('\\n')); console.log(out.some(l => /^FAIL/.test(l)) ? 'FALHOU' : 'tudo ok');
})();`);
