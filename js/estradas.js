// ============================================================
//  ESTRADAS LIGADAS (v1.277.0, lista 27)
//  O mundo nasce com trilhas e ruas em pedaços soltos (a trilha para na beira do rio, a rua acaba num largo de pedra,
//  a vila não encosta na estrada). Aqui, depois de tudo gerado, cada trecho solto e cada porta de prédio são ligados à
//  rede principal pelo caminho mais barato: terra batida no campo, calçamento na cidade e nos arredores, ponte de
//  madeira onde cruza água. Não mexe em prédio, muro, penhasco nem dentro da Herdade. É determinístico: anfitrião e
//  convidados chegam ao mesmo mapa. estradaEm(x, y) é a regra única do que conta como estrada (cavalo e passeio a pé).
// ============================================================
const ESTR = { minimo: 30, aguaMax: 16, custoMax: 420, feitos: 0, pontes: 0, ligados: 0, mudou: [], campo: null };
/* chão de estrada: terra batida, ponte, calçamento, laje; pedra só dentro da cidade */
function estrBase(i) { const g = WORLD.ground[i]; return WORLD.bld[i] < 0 && (g === 5 || g === 6 || g === 7 || g === 12 || (g === 4 && WORLD.zone[i] === Z.VILLAGE)); }
/* estrada de verdade: chão de estrada que não é lavoura, chão pisado largo nem fileira do olival (ESTR.campo) */
function estradaTile(i) { return estrBase(i) && !(ESTR.campo && ESTR.campo[i]); }
/* marca o que é terra mas não é caminho: manchas largas de terra (lavouras, acampamentos) e as fileiras do olival */
function estrCampo() { const W = MAP_W, Hh = MAP_H, N = W * Hh, G0 = WORLD.ground, ZN = WORLD.zone, RD = WORLD.rdir, t = new Uint8Array(N), nucleo = new Uint8Array(N), campo = new Uint8Array(N);
  for (let i = 0; i < N; i++) t[i] = G0[i] === T.DIRT && WORLD.bld[i] < 0 && !(RD && RD[i]) && ZN[i] !== Z.VILLAGE && ZN[i] !== Z.OUTSKIRTS ? 1 : 0;
  for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (!t[i]) continue; let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) n += t[i + dy * W + dx]; if (n >= 20) nucleo[i] = 1; }
  for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (!t[i]) continue; let perto = 0; for (let dy = -2; dy <= 2 && !perto; dy++) for (let dx = -2; dx <= 2; dx++) if (nucleo[i + dy * W + dx]) { perto = 1; break; } if (perto) { campo[i] = 1; continue; }
    if (ZN[i] === Z.OLIVE) { const rw = (y + 1000) % 7; if (rw === 3 && !t[i - W] && !t[i + 2 * W]) campo[i] = 1; else if (rw === 4 && !t[i - 2 * W] && !t[i + W]) campo[i] = 1; } }
  ESTR.campo = campo; }
function estradaEm(x, y) { if (typeof WORLD === 'undefined' || !inBounds(Math.round(x), Math.round(y))) return false; return estradaTile(tileAt(x, y)); }
function estrLiga() { if (typeof WORLD === 'undefined' || typeof TEST3D !== 'undefined' && TEST3D || MAP_W < 768) return;
  const W = MAP_W, Hh = MAP_H, N = W * Hh, G0 = WORLD.ground, OB = WORLD.obj, BL = WORLD.bld, ZN = WORLD.zone;
  const NAT = new Set([O.NONE, O.TREE, O.PINE, O.ROCK, O.BUSH, O.FLOWER, O.TALLGRASS, O.MUSHROOM, O.REEDS, O.LILY, O.STUMP, O.DEADTREE, O.OAK, O.BIRCH, O.WILLOW, O.FERN, O.ROOTS, O.SHROOMS, O.BERRY, O.HERB, O.WHEAT, O.WHEATSPROUT, O.PALM, O.OLIVE]);
  const ARV = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.ROCK, O.PALM, O.OLIVE]);
  estrCampo(); const campo = ESTR.campo, rd = new Uint8Array(N); for (let i = 0; i < N; i++) rd[i] = estradaTile(i) ? 1 : 0;
  /* a Herdade: nada novo dentro da cerca nem colado nela (a cerca nasce depois), salvo em frente aos dois portões */
  const herd = (x, y) => { if (typeof hdDentro !== 'function' || typeof hdOk !== 'function' || !hdOk()) return false; if (hdDentro(x, y)) return true; if (!(hdDentro(x + 1, y) || hdDentro(x - 1, y) || hdDentro(x, y + 1) || hdDentro(x, y - 1))) return false; const B = HD.box; return !((x < B[0] && y >= HD.gate[0] && y <= HD.gate[1]) || (y > B[2] && x >= HD.gateSul[0] && x <= HD.gateSul[1])); };
  /* custo de pisar na casa i (0 = não passa) */
  const custo = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0, g = G0[i], o = OB[i]; let c = 0;
    if (x < 2 || y < 2 || x >= W - 2 || y >= Hh - 2 || BL[i] >= 0 || g === T.CLIFF) c = 0;
    else if (o === O.GATE) c = 0.2;
    else if (!NAT.has(o)) c = 0;
    else if (rd[i]) c = 0.15;
    else if (herd(x, y)) c = 0;
    else if (campo[i]) c = 1.4;   /* lavoura: passa, mas prefere contornar */
    else if (g === T.WATER) c = 11; else if (g === T.SHALLOW) c = 7; else if (g === T.SWAMP) c = 2.5; else c = 1 + (ARV.has(o) ? 0.6 : 0);
    custo[i] = c; }
  /* o canteiro de linho da Travessia fica de fora: a estrada contorna */
  if (typeof TV_LINHO !== 'undefined') for (const [x, y] of TV_LINHO) if (inBounds(x, y)) custo[y * W + x] = 0;
  const agua = new Uint8Array(N); for (let i = 0; i < N; i++) agua[i] = !rd[i] && (G0[i] === T.WATER || G0[i] === T.SHALLOW) ? 1 : 0;
  /* componentes da estrada (8 vizinhos) */
  const comp = new Int32Array(N).fill(-1), tam = [], cx = []; const viz = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  for (let s = 0; s < N; s++) { if (!rd[s] || comp[s] >= 0) continue; const c = tam.length, q = [s]; comp[s] = c; let n = 0, b = [1e9, 1e9, -1, -1];
    while (q.length) { const i = q.pop(), x = i % W, y = (i / W) | 0; n++; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
      for (const [dx, dy] of viz) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= Hh) continue; const j = ny * W + nx; if (rd[j] && comp[j] < 0) { comp[j] = c; q.push(j); } } }
    tam.push(n); cx.push(b); }
  if (!tam.length) return; let main = 0; for (let c = 1; c < tam.length; c++) if (tam[c] > tam[main]) main = c;
  /* um Dijkstra só, saindo de toda a rede principal */
  const dist = new Float64Array(N).fill(Infinity), pai = new Int32Array(N).fill(-1), hk = [], hv = [];
  const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const pop = () => { const v0 = hv[0], k = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return v0; };
  for (let i = 0; i < N; i++) if (comp[i] === main) { dist[i] = 0; push(0, i); }
  while (hk.length) { const k = hk[0], i = pop(); if (k > dist[i]) continue; const x = i % W, y = (i / W) | 0;
    for (const [dx, dy, m] of viz) { const j = i + dy * W + dx, cj = custo[j]; if (!cj) continue; if (dx && dy && (!custo[i + dx] || !custo[i + dy * W] || agua[i] || agua[j])) continue;   /* ponte só em linha reta: na água não se anda na diagonal */ const nd = k + cj * m; if (nd < dist[j]) { dist[j] = nd; pai[j] = i; push(nd, j); } } }
  /* alvos: trechos soltos com cara de caminho + a frente da porta de cada prédio */
  const alvos = [];
  { const melhor = new Map(); for (let i = 0; i < N; i++) { const c = comp[i]; if (c < 0 || c === main || dist[i] === Infinity) continue; const m = melhor.get(c); if (m === undefined || dist[i] < dist[m]) melhor.set(c, i); }
    for (const [c, i] of melhor) { const b = cx[c], w = b[2] - b[0] + 1, h = b[3] - b[1] + 1; if (tam[c] < ESTR.minimo || Math.max(w, h) < 12 || tam[c] / (w * h) > 0.5) continue; alvos.push(i); } }
  if (typeof BUILDINGS !== 'undefined' && typeof doorTile === 'function') BUILDINGS.forEach(b => { if (!b || b.lot) return; const [dx, dy] = doorTile(b); let best = -1; for (let ay = -2; ay <= 2; ay++) for (let ax = -2; ax <= 2; ax++) { const x = dx + ax, y = dy + ay; if (x < 2 || y < 2 || x >= W - 2 || y >= Hh - 2) continue; const j = y * W + x; if (BL[j] >= 0 || dist[j] === Infinity) continue; if (best < 0 || Math.hypot(ax, ay) + dist[j] * 0.01 < Math.hypot((best % W) - dx, ((best / W) | 0) - dy) + dist[best] * 0.01) best = j; } if (best >= 0 && dist[best] > 0) alvos.push(best); });
  alvos.sort((a, b) => dist[a] - dist[b] || a - b);
  const pinta = (i, larga) => { if (rd[i] || !custo[i] || OB[i] === O.GATE) return; const g = G0[i], wet = g === T.WATER || g === T.SHALLOW; if (larga && wet) return;
    G0[i] = wet ? T.BRIDGE : (ZN[i] === Z.VILLAGE || ZN[i] === Z.OUTSKIRTS ? T.COBBLE : T.DIRT); if (OB[i] !== O.NONE) OB[i] = O.NONE; rd[i] = 1; campo[i] = 0; ESTR.feitos++; if (wet) ESTR.pontes++; ESTR.mudou.push(i); };
  for (const a of alvos) { if (dist[a] > ESTR.custoMax) continue; const L = []; let agua = 0; for (let i = a; i >= 0 && dist[i] > 0; i = pai[i]) { L.push(i); if (!rd[i] && (G0[i] === T.WATER || G0[i] === T.SHALLOW)) agua++; } if (agua > ESTR.aguaMax) continue;
    let novo = 0; for (const i of L) { if (!rd[i]) novo++;
      if (agua[i] && !rd[i]) { const horiz = Math.abs(i - pai[i]) === 1, j = horiz ? i + W : i + 1;   /* ponte de duas tábuas de largura, atravessada ao rio */ pinta(i, false); if (WORLD.rdir) WORLD.rdir[i] = horiz ? 1 : 2; if (agua[j] && !rd[j] && custo[j]) { pinta(j, false); if (WORLD.rdir) WORLD.rdir[j] = horiz ? 1 : 2; } } else { pinta(i, false); pinta(i + 1, true); pinta(i + W, true); } }
    if (novo) ESTR.ligados++; }
  /* o minimapa já foi pintado: retoca as casas que mudaram */
  if (typeof MINI !== 'undefined' && MINI && MINI.getContext) { const m = MINI.getContext('2d'), cor = { [T.DIRT]: '#7d5f3e', [T.COBBLE]: '#9c978b', [T.BRIDGE]: '#6f4a2a' }; for (const i of ESTR.mudou) { m.fillStyle = cor[G0[i]] || '#7d5f3e'; m.fillRect(i % W, (i / W) | 0, 1, 1); } } }
try { estrLiga(); } catch (e) { ESTR.erro = String(e && e.stack || e); if (typeof console !== 'undefined') console.warn('estradas', e); }
