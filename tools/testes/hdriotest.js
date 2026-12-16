/* A 2ª Herdade (Herdade do Rio, 16/12): prédios próprios, clareira com mato, contexto por lugar, herança do 2º jogador que
   completa a Travessia, ninguém com as duas, limpar o mato e o telhado nela sem mexer na 1ª, e o registro separado. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = []; try {
  Net.toOne = (id, m) => { if (m && (m.t === 'err' || m.t === 'msg')) msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad();
  const b0 = BUILDINGS[hdBi()], b1i = hdEm(1, () => hdBi()), b1 = BUILDINGS[b1i];
  ok(b0 && b0.name === 'Herdade da Baía' && b1 && b1.name === 'Herdade do Rio' && b1.hdI === 1, 'as duas casas existem, cada uma no seu contexto');
  ok(BUILDINGS.filter(b => b.hdI === 1 && b.hdAla).length === 5, 'a 2ª tem as cinco alas (biblioteca, oeste, estábulo, deque, máquinas)');
  const [cx, cy] = HDM.cfg[1].hd.casa; ok(hdQual(cx + 2, cy + 6) === 1 && hdQual(630, 640) === 0, 'o lugar decide a herdade');
  const M = HD_MATO(); let mato = 0, arv = 0; hdEm(1, () => { const B = HD.box; for (let y = B[1]; y <= B[2]; y++) for (let x = B[0]; x <= hdX1(y); x++) { const o = WORLD.obj[y * MAP_W + x]; if (M.includes(o)) mato++; if (o === O.TREE || o === O.PINE || o === O.OAK) arv++; } });
  ok(mato >= HD.mato && arv === 0, 'a clareira da mata está tomada pelo mato, sem árvores (' + mato + ' tufos)');
  ok(hdEm(1, () => !!hdOk() && hdCosta(610) === 595), 'a cerca da 2ª vai até a coluna 594 (sem mar)');
  /* herança */
  const hello = (id, nm) => { hostOnClient(id, { t: 'hello', name: nm, cls: 'knight', lvl: 3, skin: '', ver: VERSION }); const p = S.players[id]; p.feats = p.feats || {}; p.feats.tr = { s: 8, t: [], st: 0 }; Object.assign(p, { x: 500, y: 500, fl: 0 }); return p; };
  const A = hello('A', 'Primeira'); S.hdT = 0; hdTick(Date.now());
  const H0 = hdRec(); ok(H0.carta === estOwner(A) && !hdEm(1, () => hdRec().carta), 'o primeiro herdeiro recebe a carta da 1ª; a 2ª espera');
  Object.assign(A, { x: 630.5, y: 640.5 }); hdTick(Date.now()); ok(H0.dono === estOwner(A), 'ele herda a 1ª');
  const B = hello('B', 'Segundo'); hdCartaCheck(); const H1 = hdEm(1, () => hdRec());
  ok(H1.carta === estOwner(B) && B.inv.hd_carta === 1 && H0.dono === estOwner(A), 'o segundo herdeiro recebe a carta da 2ª');
  ok(!hdEm(1, () => hdApto(A)), 'quem já tem a 1ª não recebe a 2ª');
  Object.assign(B, { x: cx + 2.5, y: cy + 8.5 }); hdEm(1, () => hdTick(Date.now())); ok(H1.dono === estOwner(B) && H1.passo === 1 && H0.dono === estOwner(A), 'chegou com a carta: herdou a 2ª (passo 1)');
  ok(S.estate.hd !== S.estate.hd2 && S.estate.hd2 === H1, 'os registros ficam separados (hd e hd2)');
  /* limpar o mato na 2ª pela mensagem, sem tocar na 1ª */
  const matos = []; hdEm(1, () => { const B2 = HD.box; for (let y = B2[1]; y <= B2[2]; y++) for (let x = B2[0]; x <= hdX1(y); x++) if (M.includes(WORLD.obj[y * MAP_W + x])) matos.push(y * MAP_W + x); });
  for (const i of matos.slice(0, HD.mato)) { Object.assign(B, { x: i % MAP_W + 0.5, y: Math.floor(i / MAP_W) + 0.5 }); hostOnClient('B', { t: 'hd', a: 'limpar', i }); }
  ok(H1.passo === 2 && H0.passo === 1, 'mato limpo na 2ª: passo 2, e a 1ª continua no passo dela');
  const pi = HDM.cfg[1].hd.porta[1] * MAP_W + HDM.cfg[1].hd.porta[0]; B.inv.log = 6; B.inv.rope = 2; Object.assign(B, { x: HDM.cfg[1].hd.porta[0] + 0.5, y: HDM.cfg[1].hd.porta[1] + 1.2 }); hostOnClient('B', { t: 'hd', a: 'telhado' });
  ok(H1.passo === 3 && WORLD.obj[pi] !== O.LOG && b1.mstyle == null && b0.mstyle === 'ruina', 'telhado novo na 2ª; a 1ª continua em ruína');
  ok(HDM.i === 0, 'o contexto volta para a 1ª depois de cada mensagem');
  } catch (e) { out.push('FAIL erro: ' + e.message + ' ' + (e.stack || '').split('\\n').slice(1, 3).join(' / ')); } console.log(out.join('\\n')); })()`);
