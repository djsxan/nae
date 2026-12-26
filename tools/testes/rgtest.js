/* Natureza que reage (v1.306.0): plantas balançam quando alguém passa, trilha de terra onde muita gente pisa,
   pássaros levantam voo (o bando todo), sapos pulam na água, borboletas fogem. Só cliente; aqui sem desenho. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  ok(J_LOAD_OK = true, 'carregou');
  /* acha uma casa de capim alto e um gramado livre */
  let cap = -1; for (let i = 0; i < WORLD.obj.length && cap < 0; i++) if (WORLD.obj[i] === O.TALLGRASS && WORLD.bld[i] < 0) cap = i; ok(cap >= 0, 'há capim alto no mapa');
  const cx = cap % MAP_W, cy = Math.floor(cap / MAP_W); G.players = {}; G.npcs = {}; G.monsters = {}; G.objShake = {};
  const e = { id: 'A', rx: cx - 0.6, ry: cy, fl: 0 }; G.players.A = e; let now = 1e6;
  rgPisadas(now); e.rx = cx - 0.1; rgPisadas(now); ok(G.objShake[cap] > now, 'quem passa pelo capim faz ele balançar');
  const s0 = G.objShake[cap]; rgPisadas(now + 10); ok(G.objShake[cap] === s0, 'parado, não mexe de novo');
  /* trilha */
  let gr = -1; for (let i = MAP_W * 50; i < WORLD.ground.length && gr < 0; i++) if (WORLD.ground[i] === T.GRASS && WORLD.bld[i] < 0) gr = i; const gx = gr % MAP_W, gy = Math.floor(gr / MAP_W);
  RGE.trilha = new Map(); for (let k = 0; k < 20; k++) rgPasso(gx, gy); ok(RGE.trilha.get(gr) === 20, 'cada passo na grama conta (' + RGE.trilha.get(gr) + ')');
  for (let k = 0; k < 100; k++) rgPasso(gx, gy); ok(RGE.trilha.get(gr) === REAGE.trilhaMax, 'a trilha tem um teto');
  let pedra = -1; for (let i = 0; i < WORLD.ground.length && pedra < 0; i++) if (WORLD.ground[i] === T.COBBLE) pedra = i; rgPasso(pedra % MAP_W, Math.floor(pedra / MAP_W)); ok(!RGE.trilha.has(pedra), 'na rua de pedra não vira trilha');
  RGE.trilhaT = 0; RGE.chave = 'teste'; const antes = RGE.trilha.get(gr); rgTrilhaGuarda(now + 1e6); ok(RGE.trilha.get(gr) < antes, 'sem ninguém passar, a trilha vai sumindo devagar');
  /* pássaros: um se assusta, o bando voa */
  RGE.aves = [{ x: gx, y: gy, cor: ['#000', '#fff'], fase: 0, dir: 1 }, { x: gx + 1, y: gy, cor: ['#000', '#fff'], fase: 0, dir: 1 }, { x: gx + 8, y: gy, cor: ['#000', '#fff'], fase: 0, dir: 1 }];
  G.players.A = { id: 'A', rx: gx - 6, ry: gy, fl: 0 }; if (typeof RG_CACHE !== 'undefined') RG_CACHE.L = null;   /* o relogio do teste fica parado: a lista de gente em cache (14 ms no jogo) nao veria quem acabou de chegar */ rgSustos(now); ok(RGE.aves.every(a => !a.voa), 'longe, os pássaros continuam ciscando');
  G.players.A.rx = gx - 2; rgSustos(now); ok(RGE.aves[0].voa && RGE.aves[1].voa && !RGE.aves[2].voa, 'chegou perto: o bando voa, o pássaro longe fica');
  ok(RGE.aves[0].voa.vx > 0, 'voa para longe de quem chegou');
  rgSustos(now + 5000); ok(RGE.aves.length === 1, 'quem voou some depois de um tempo');
  /* sapos */
  RGE.sapos = [{ x: gx, y: gy, ag: [1, 0], fase: 0 }]; G.players.A.rx = gx - 1.5; rgSustos(now); ok(!!RGE.sapos[0].pulo, 'o sapo pula na água quando alguém chega');
  /* borboletas */
  const p0 = iso(gx, gy); G.parts = [{ kind: 'butterfly', x: p0.sx + 5, y: p0.sy - 8, vx: 0, vy: 0 }]; G.players.A.rx = gx; G.players.A.ry = gy; rgSustos(now); ok(G.parts[0].vx > 0, 'a borboleta foge de quem chega');
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})()`.replace('J_LOAD_OK = true', 'true'));
