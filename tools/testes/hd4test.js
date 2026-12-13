/* Herdade da Baía, etapa 4 (03/12): força e máquinas — riacho, roda d'água só no riacho, eixos ligam, máquinas sem força
   param, linha trigo → debulhadora → mó → baú de saída por esteiras, forno a lenha, serra, divisor, falta de força deixa
   mais lento, moinho pelo vento, roda de tração com burro, teto de 12 máquinas, girar e desmontar. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { if (typeof HD9 !== 'undefined') HD9.semTeto = 1;   /* v1.250: estes testes são da mecânica das máquinas, montadas ao ar livre */
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], belt = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); if (m && m.t === 'hdbelt') belt.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdReservado = () => false; for (let x = 621; x < 632; x++) { WORLD.ground[622 * MAP_W + x] = T.GRASS; WORLD.obj[622 * MAP_W + x] = O.NONE; } HD4.riacho.x0 = 620; HD4.riacho.y = 627; hd4Riacho();   /* v1.325: a Casa das Máquinas (não construída aqui) reserva esse chão; o teste é só da mecânica, ao ar livre */ hdObra = (p, ms, anim, fim) => fim();
  initNpcs(); estateLoad(); const H = hdRec(), Q = hd4Rec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 200, ore: 80, flaxraw: 4 }); B.gold = 1000;
  const I = (x, y) => y * MAP_W + x, RY = HD4.riacho.y;
  const faz = (pc, x, y, d) => { Object.assign(B, { x: x + 0.5, y: y + 1.4, fl: 0 }); hdMsg(B, { a: 'mqfaz', pc, i: I(x, y), d: d || 0 }); return hd4Em(Q, I(x, y)); };
  const roda = (ms) => { for (let t = 0; t < ms; t += HD4.tick) { S.hd4T = (S.hd4T || 1e9) - HD4.tick; hd4Tick(S.hd4T + HD4.tick); } };
  /* 1. riacho */
  ok(WORLD.ground[I(HD4.riacho.x0, RY)] === T.SHALLOW && WORLD.ground[I(hdCosta(RY) - 1, RY)] === T.SHALLOW, 'o riacho desce da nascente até o mar');
  /* 2. roda d'água só no riacho */
  ok(!faz('roda', 620, 632), 'roda d\\'água fora do riacho não vai'); const rd = faz('roda', 621, RY); ok(rd && rd.t === 'roda', 'roda d\\'água no riacho');
  /* 3. eixo e máquinas: debulhadora ligada pelo eixo; mó longe, sem força */
  faz('eixo', 621, RY - 1); const deb = faz('debulha', 621, RY - 2, 0); const mo = faz('mo', 623, RY - 2, 0); faz('esteira', 622, RY - 2, 0);
  hd4Redes(); ok(deb.rede && deb.rede.forca === 10 && mo.rede !== deb.rede && mo.rede.forca === 0, 'a debulhadora está na rede da roda (10); a mó, sem eixo, não tem força');
  /* 4. linha: trigo na debulhadora → esteira → mó; mó parada sem força */
  B.inv.wheat = 6; Object.assign(B, { x: 621.5, y: RY + -0.6 }); hdMsg(B, { a: 'mqusa', i: deb.i }); ok(deb.in.wheat === 6 && !B.inv.wheat, 'pôs 6 trigos na debulhadora');
  roda(20000); ok((deb.feitos || 0) >= 2 && (mo.in && mo.in.grao) > 0 && !(mo.feitos > 0), 'a debulhadora trabalha e o grão chega na mó pela esteira; a mó, sem força, para');
  /* 5. liga a mó com outro eixo e uma saída */
  faz('eixo', 621, RY - 3); faz('eixo', 622, RY - 3); faz('eixo', 623, RY - 3); const sai = faz('saida', 624, RY - 2, 0); hd4Redes(); ok(mo.rede === deb.rede && deb.rede.gasto >= 3, 'com eixos, a mó entrou na rede (força ' + deb.rede.forca + ', gasto ' + deb.rede.gasto + ')');
  roda(90000); const far = (sai.bau && sai.bau.farinha) || 0; ok(far >= 4 && (deb.out.palha || 0) + ((sai.bau && sai.bau.palha) || 0) >= 0, 'trigo virou farinha no baú de saída (' + far + ')');
  ok(belt.length > 10 && belt.some(m => m.l.length), 'quem está perto vê os itens andando na esteira');
  /* 6. recolher do baú de saída e da debulhadora */
  Object.assign(B, { x: 624.5, y: RY + -0.6 }); hdMsg(B, { a: 'mqbau', i: sai.i, op: 'take', k: 'farinha', q: 999 }); ok(B.inv.farinha === far && !Object.keys(sai.bau).length, 'o baú de saída abre como baú normal e dá para pegar a farinha (lista 32)');
  Object.assign(B, { x: 621.5, y: RY + -0.6 }); hdMsg(B, { a: 'mqusa', i: deb.i }); ok(B.inv.palha >= 6, 'F na debulhadora recolhe a palha que ficou nela (' + B.inv.palha + ')');
  /* 7. forno a lenha */
  const fo = faz('forno', 627, RY - 4, 0); B.inv.log = Math.max(B.inv.log || 0, 5); const toras0 = B.inv.log; B.inv.farinha = 3; B.inv.firewood = 1; Object.assign(B, { x: 627.5, y: RY + -2.6 }); hdMsg(B, { a: 'mqusa', i: fo.i }); ok(fo.in.farinha === 3 && fo.lenha === HD4.lenhaPor, 'farinha e lenha no forno'); ok(B.inv.log === toras0, 'com lenha na mochila, as toras não vão para o fogo'); const guarda = B.inv.log; delete B.inv.log;
  roda(30000); hdMsg(B, { a: 'mqusa', i: fo.i }); ok(B.inv.bread >= 3 && fo.lenha === HD4.lenhaPor - 3, 'o forno assou 3 pães a lenha (sem força)'); B.inv.log = guarda;
  /* 8. falta de força deixa mais lento: serra (5) + debulhadora (3) + mó (4) = 12 > 10 */
  const se = faz('serra', 622, RY - 1, 0); hd4Redes(); B.inv.wheat = 10; B.inv.log += 0; deb.in = { wheat: 10 }; se.in = { log: 5 }; mo.in = { grao: 5 }; roda(1000); hd4Redes(); ok(se.rede === deb.rede && deb.rede.gasto === 12 && deb.rede.k < 1, 'serra, debulhadora e mó juntas pedem 12 de 10: tudo anda a ' + Math.round(deb.rede.k * 100) + '%');
  roda(15000); ok((se.out.tabua || 0) + ((se.feitos || 0) * 2) >= 2, 'a serra fez tábuas (' + (se.feitos || 0) + ' toras)');
  /* 9. moinho de vento */
  const mv = faz('moinho', 621, RY - 7, 0); faz('eixo', 622, RY - 7); const se2 = faz('serra', 623, RY - 7, 0); hd4Redes(); ok(mv.rede.forca >= 4 && mv.rede.forca <= 12 && se2.rede === mv.rede, 'moinho de vento dá ' + mv.rede.forca + ' de força (vento ' + hd4Vento() + ')');
  /* 10. roda de tração precisa de burro */
  const tr = faz('tracao', 621, RY - 9, 0); hd4Redes(); ok(tr.rede.forca === 0, 'roda de tração sem burro não gira');
  H.obras.push({ o: 'curral', i: I(634, RY + 1) }); hdMsg(B, { a: 'animal', k: 'burro', g: 'm' }); hd4Redes(); ok(H.anim.some(a => a.k === 'burro') && tr.rede.forca === 6, 'com o burro, a roda de tração dá 6');
  /* 11. teto de 12 máquinas */
  const n0 = Q.p.filter(q => HD4.pecas[q.t].maq).length; for (let k = 0; k < 16; k++) faz('debulha', 612 + k, RY - 12, 0); ok(Q.p.filter(q => HD4.pecas[q.t].maq).length === HD4.maxMaq && msgs.some(t => /20 máquinas/.test(t)), 'teto de 20 máquinas (as fontes contam)');
  /* 12. girar e desmontar */
  const es = Q.p.find(q => q.t === 'esteira'), d0 = es.d; Object.assign(B, { x: (es.i % MAP_W) + 0.5, y: Math.floor(es.i / MAP_W) + 1.4 }); hdMsg(B, { a: 'mqgira', i: es.i }); ok(es.d === ((d0 + 1) & 3), 'girou a esteira');
  const lg = B.inv.log; hdMsg(B, { a: 'mqtira', i: es.i }); ok(!Q.p.includes(es) && B.inv.log === lg + HD4.pecas.esteira.need.log && WORLD.obj[es.i] === O.NONE, 'desmontou a esteira (devolve todo o material, lista 32)');
  /* 13. divisor reparte */
  Q.p = Q.p.filter(q => !['esteira', 'divisor', 'entrada', 'saida'].includes(q.t)); let cx = 0, cy = 0; for (let y = 630; y <= 642 && !cx; y++) for (let x = 618; x <= 636; x++) { if ([[-1, 0], [0, 0], [1, 0], [0, -1], [0, 1]].every(([dx, dy]) => hdObraOk(H, 'mq', I(x + dx, y + dy)) && !hd4NoRiacho(I(x + dx, y + dy)))) { cx = x; cy = y; break; } }
  const ent = faz('entrada', cx - 1, cy, 0), dv = faz('divisor', cx, cy, 0), sa1 = faz('saida', cx + 1, cy, 0), sa2 = faz('saida', cx, cy - 1, 0), sa3 = faz('saida', cx, cy + 1, 0);
  B.inv.grao = 9; Object.assign(B, { x: cx - 0.5, y: cy + 1.4 }); hdMsg(B, { a: 'mqbau', i: ent.i, op: 'put', k: 'grao', q: 9 }); roda(30000); const cnt = [sa1, sa2, sa3].map(s => (s.bau && s.bau.grao) || 0); ok(cnt.reduce((a, b) => a + b, 0) === 9 && cnt.every(c => c >= 2), 'o divisor repartiu o grão nas três saídas (' + cnt.join(', ') + ')');
  /* 14. salvo e refeito */
  const antes = JSON.stringify(Q.p.map(q => [q.t, q.i, q.d])); hdApply(); ok(JSON.stringify(hd4Rec().p.map(q => [q.t, q.i, q.d])) === antes && Q.p.every(q => WORLD.obj[q.i] === O.HDPROTO && S.hdObj[q.i][0] === HD4.pecas[q.t].mod), 'as peças ficam salvas e voltam iguais ao abrir o reino');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
