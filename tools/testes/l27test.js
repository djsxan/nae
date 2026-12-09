/* Lista 27 (v1.277.0): mudar uma peça de lugar não prende quem está embaixo; convite de sócio avisa o convidado e
   aceita nome sem acento ou só o começo; estradas do mapa todas ligadas (cada prédio alcança a rede pela estrada). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push([id, m]); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('Z', { t: 'hello', name: 'Zé Ângelo', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const Z = S.players.Z;
  hostOnClient('Y', { t: 'hello', name: 'Zélia', cls: 'knight', lvl: 5, skin: '', ver: VERSION });
  Object.assign(B.inv, { log: 300, ore: 100, palha: 40, rope: 20, plank: 100 }); B.gold = 1000;
  for (let y = 633; y <= 642; y++) for (let x = 624; x <= 638; x++) if (WORLD.bld[I(x, y)] < 0 && WORLD.obj[I(x, y)] !== O.NONE && !hdReservado(I(x, y))) WORLD.obj[I(x, y)] = O.NONE;
  /* 1. preso embaixo da peça */
  Object.assign(B, { x: 626.5, y: 636.4, fl: 0 }); hdMsg(B, { a: 'obra', o: 'curral', i: I(626, 635), d: 0 }); const ch = H.obras.find(q => q.o === 'curral'); ok(!!ch, 'curral de pé (' + msgs.slice(-1) + ')');
  Object.assign(B, { x: 632, y: 640, fl: 0, z: 0 }); Object.assign(Z, { x: 630.2, y: 639.1, fl: 0, z: 0 }); env.length = 0; hdMsg(B, { a: 'mover', i: ch.i, j: I(631, 639), d: 0 });
  ok(ch.i === I(631, 639), 'curral mudou para cima de onde o dono estava (' + msgs.slice(-1) + ')'); ok(canStand(B.x, B.y, 0, 0.15) && Math.hypot(B.x - 632, B.y - 640) > 0.2 && Math.hypot(B.x - 632, B.y - 640) < 4, 'o dono não ficou preso: foi posto ao lado da peça (' + B.x.toFixed(1) + ', ' + B.y.toFixed(1) + ')');
  ok(canStand(Z.x, Z.y, 0, 0.15), 'quem estava junto também não ficou preso'); ok(env.some(([id, m]) => id === 'B' && m.t === 'tp'), 'o cliente recebe a posição nova');
  Object.assign(B, { x: 628.5, y: 641.4 }); const n0 = l27Solta(); ok(n0 === 0, 'quem está livre não é mexido');
  /* 2. convite */
  ok(l27Acha(B, 'ze angelo') === Z && l27Acha(B, 'ZÉ Â') === Z && l27Acha(B, 'ze') === null && l27Acha(B, 'zelia') === S.players.Y && l27Acha(B, 'bartolina') === null, 'nome do convite: sem acento, só o começo quando não há dúvida, nunca o próprio dono');
  env.length = 0; msgs.length = 0; hdMsg(B, { a: 'convidar', n: 'ze angelo' }); ok(H.socios.some(s => s.n === 'Zé Ângelo'), 'convidado vira sócio'); ok(env.some(([id, m]) => id === 'Z' && m.t === 'hdconv' && m.de === 'Bartolina'), 'convidado recebe o aviso de tela');
  ok(msgs.some(t => /agora é sócio/.test(t)), 'dono recebe a confirmação'); msgs.length = 0; hdMsg(B, { a: 'convidar', n: 'Fulano' }); ok(msgs.some(t => /Não achei/.test(t)), 'nome que não está no reino: aviso claro');
  /* 5. estradas ligadas */
  { const N = MAP_W * MAP_H, vis = new Uint8Array(N); let s = I(Math.round(TEMPLE_SPAWN.x), Math.round(TEMPLE_SPAWN.y)), ini = -1; for (let r = 0; r < 40 && ini < 0; r++) for (let dy = -r; dy <= r && ini < 0; dy++) for (let dx = -r; dx <= r; dx++) if (estradaTile(s + dy * MAP_W + dx)) { ini = s + dy * MAP_W + dx; break; }
    const q = [ini]; vis[ini] = 1; let n = 0; while (q.length) { const i = q.pop(); n++; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dy * MAP_W + dx; if (j < 0 || j >= N || vis[j] || !estradaTile(j)) continue; vis[j] = 1; q.push(j); } }
    ok(n > 25000, 'a rede de estradas que sai do templo é uma só e grande (' + n + ' casas)'); ok(ESTR.ligados > 80 && ESTR.pontes > 0, 'o costureiro ligou trechos soltos (' + ESTR.ligados + ') e fez pontes (' + ESTR.pontes + ' casas)');
    const fora = []; BUILDINGS.forEach((b, bi) => { if (!b || b.lot) return; const [dx, dy] = doorTile(b); let tem = false; for (let ay = -3; ay <= 3 && !tem; ay++) for (let ax = -3; ax <= 3; ax++) if (vis[I(dx + ax, dy + ay)]) { tem = true; break; } if (!tem) fora.push(b.name || bi); });
    ok(fora.length === 0, 'toda porta de prédio tem a rede de estradas a até 3 casas (fora: ' + fora.join(', ') + ')');
    const perto = (x, y, r) => { for (let ay = -r; ay <= r; ay++) for (let ax = -r; ax <= r; ax++) if (vis[I(x + ax, y + ay)]) return true; return false; };
    ok(perto(HD.porta[0], HD.porta[1], 3) && perto(HARBOR.x0 + 10, HARBOR.y0 + 10, 12) && perto(CAVEIRA.cave[0], CAVEIRA.cave[1], 30), 'Herdade, Bairro do Porto e Baía da Caveira estão na rede');
    let dentro = 0; for (const i of ESTR.mudou) if (hdDentro(i % MAP_W, Math.floor(i / MAP_W)) || WORLD.bld[i] >= 0) dentro++; ok(dentro === 0, 'nenhuma casa nova de estrada dentro da cerca da Herdade nem dentro de prédio');
    { let lav = 0, tot = 0; for (let i = 0; i < N; i++) if (ESTR.campo[i]) { tot++; if (estradaTile(i)) lav++; } ok(tot > 5000 && lav === 0, 'lavouras e chão pisado largo não contam como estrada (' + tot + ' casas de fora)'); }
    ok(estradaEm(TEMPLE_SPAWN.x, TEMPLE_SPAWN.y) === estradaTile(tileAt(TEMPLE_SPAWN.x, TEMPLE_SPAWN.y)) && cavEstradaEm(ini % MAP_W, Math.floor(ini / MAP_W)), 'cavalo e passeio a pé usam a mesma regra de estrada'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
