/* Lugares altos (lista 31, etapa 8A, planta aprovada em 11/12): chão alto onde se anda, como a mesa do Covil do Dragão
   (ground CLIFF + height 5 + fl1 1 = andar 1, z 1), com subida por rampa longa (WORLD.stairN: n degraus numa trilha que
   faz curvas; stairH em world.js usa esse n). Sem câmera afastando nos mirantes (dono, 11/12).
   v1.308.0 — Mirante da Serra: platô na serra a oeste da cachoeira do Rio Claro, trilha em zigue-zague subindo a encosta,
   bancos, marco de pedra, braseiro de vigia e mureta na borda. */
const ALTO = {
  mirante: {
    nome: 'Mirante da Serra', topo: [354, 39], rx: 6.5, ry: 3.6,
    /* a trilha, de baixo para cima (cada trecho anda numa direção só) */
    trilha: [[352, 64], [352, 60], [362, 60], [362, 55], [348, 55], [348, 50], [362, 50], [362, 45], [354, 45], [354, 43]],
    largura: 2
  }
};
if (!TEST3D && MAP_W >= 768) (function altoTiles() {
  const W = WORLD, idx = (x, y) => y * MAP_W + x, inb = (x, y) => x > 1 && y > 1 && x < MAP_W - 2 && y < MAP_H - 2;
  if (!W.stairN) W.stairN = new Uint8Array(MAP_W * MAP_H);
  /* casas da trilha em ordem, com a direção em que sobem (1 leste, 2 oeste, 3 sul, 4 norte; igual a stairH) */
  function passos(pts) {
    const out = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = Math.sign(bx - ax), dy = Math.sign(by - ay), d = dx > 0 ? 1 : dx < 0 ? 2 : dy > 0 ? 3 : 4;
      for (let x = ax, y = ay; x !== bx || y !== by; x += dx, y += dy) out.push([x, y, d, dx, dy]);
    }
    const [lx, ly] = pts[pts.length - 1], q = out[out.length - 1]; out.push([lx, ly, q[2], q[3], q[4]]);
    return out;
  }
  function mesa(cx, cy, rx, ry, seed) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      if (!inb(x, y)) continue; const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash2(x, y, seed) - 0.5) * 0.25; if (e > 1) continue;
      const i = idx(x, y); W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; W.stair[i] = 0; W.river[i] = 0;
    }
  }
  function trilha(pts, larg) {
    const P = passos(pts), N = P.length, feito = new Uint8Array(MAP_W * MAP_H);
    P.forEach(([x, y, d, dx, dy], k) => {
      for (let w = 0; w < larg; w++) {   /* a largura vai para a direita de quem sobe */
        const X = x + (dy ? (dy < 0 ? w : -w) : 0), Y = y + (dx ? (dx > 0 ? w : -w) : 0); if (!inb(X, Y)) continue; const i = idx(X, Y); if (feito[i]) continue; feito[i] = 1;
        W.ground[i] = T.FLOORSTONE; W.height[i] = 0; W.obj[i] = O.STAIRS; W.stair[i] = d; W.stairK[i] = k; W.stairN[i] = N; W.fl1[i] = 3; W.rdir[i] = 0; W.river[i] = 0;
      }
    });
    /* pé da trilha: limpa o mato para achar a entrada */
    const [x0, y0] = pts[0];
    for (let y = y0; y <= y0 + 7; y++) for (let x = x0 - 4; x <= x0 + 5; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (W.ground[i] !== T.CLIFF && !W.stair[i]) { W.obj[i] = O.NONE; W.ground[i] = T.DIRT; } }
    return P;
  }
  /* ---- Mirante da Serra ---- */
  const M = ALTO.mirante, [tx, ty] = M.topo;
  mesa(tx, ty, M.rx, M.ry, 1401);
  const P = trilha(M.trilha, M.largura), fim = P[P.length - 1];
  /* o topo encosta no fim da trilha */
  for (let w = -1; w <= M.largura; w++) for (const dy of [-1, -2]) { const x = fim[0] + w, y = fim[1] + dy, i = idx(x, y); if (W.stair[i]) continue; W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; }
  /* em volta da trilha, a encosta acompanha a subida: a rocha do lado fica na altura do trecho (um degrau acima na 2ª casa),
     senão a trilha parece afundada numa vala */
  const CH = [0, 40, 68, 96, 124, 176], alt = k => k / P.length * CH[5], perto2 = new Map();
  P.forEach(([x, y], k) => { for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) { const X = x + ox, Y = y + oy, i = idx(X, Y); if (!inb(X, Y) || W.stair[i] || W.fl1[i]) continue;
    const d = Math.max(Math.abs(ox), Math.abs(oy)), a = alt(k) + (d === 2 ? 30 : 0), o = perto2.get(i); if (o == null || a < o) perto2.set(i, a); } });
  for (const [i, a] of perto2) { let h = 0; for (let q = 1; q <= 4; q++) if (CH[q] <= a + 8) h = q;
    if (h) { W.ground[i] = T.CLIFF; W.height[i] = h; W.obj[i] = O.NONE; } else { W.ground[i] = T.DIRT; W.height[i] = 0; if (W.obj[i] !== O.NONE && W.obj[i] !== O.TREE && W.obj[i] !== O.PINE) W.obj[i] = O.NONE; } }
  /* no alto: mureta na borda (deixando a chegada da trilha), bancos virados para o sul, marco de pedra e braseiro de vigia */
  const top = (x, y) => { const i = idx(x, y); return W.ground[i] === T.CLIFF && W.fl1[i] === 1; };
  for (let y = Math.floor(ty - M.ry - 1); y <= ty + M.ry + 1; y++) for (let x = Math.floor(tx - M.rx - 1); x <= tx + M.rx + 1; x++) {
    if (!top(x, y)) continue; const borda = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !top(x + a, y + b) && !W.stair[idx(x + a, y + b)]);
    const perto = Math.abs(x - fim[0]) <= M.largura + 1 && y >= fim[1] - 2; if (borda && !perto && y >= ty) W.obj[idx(x, y)] = O.LOWWALL;
  }
  const put = (x, y, o) => { if (top(x, y) && W.obj[idx(x, y)] === O.NONE) W.obj[idx(x, y)] = o; };
  put(tx - 3, ty + 1, O.BENCH); put(tx + 3, ty + 1, O.BENCH); put(tx - 4, ty - 1, O.BOULDER); put(tx + 4, ty - 1, O.BRAZIER);
})();
