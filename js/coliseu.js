/* ============================================================
   COLISEU NO JOGO (etapa 3, parte 1): o prédio aparece no lote do Parque do Norte em peças (fotos pequenas, cada uma com a
   sua profundidade, em faixas de 32 px como os prédios), e o chão tem colisão própria: fachada maciça com as quatro entradas
   dos eixos, o corredor térreo em volta, os túneis dos portões leste e oeste até a arena, e a arena.
   O modelo e a geometria comum (colDL, colTL, colVao, colGeo, colPecaDe) estão em js/coliseu3d.js.
   As casas do lote que são maciças por inteiro viram O.PART (bloqueio invisível) para o caminho do clique, os monstros e
   os NPCs não tentarem atravessar.
   ============================================================ */
const COLI = { esc: 0.55 };   /* escala das fotos das peças (as casas usam 1): o Coliseu inteiro em 3,4 px por unidade passaria de 100 MP */
function colLote() { return { x0: CENTER + 18, y0: CASTLE.y0 + 1, w: COL3.lw, h: COL3.lh }; }
/* coordenadas do lote (X, Z) a partir das do mundo (o canto noroeste do lote é x0 − 0,5, y0 − 0,5) */
function colLocal(x, y) { const L = colLote(); return [x - (L.x0 - 0.5), y - (L.y0 - 0.5)]; }
/* chão (andar 0): true = pode, false = parede, null = fora do Coliseu (o mundo decide) */
function colChaoL(X, Z, r) {
  const dx = X - COL3.cx, dz = Z - COL3.cz, C = COL3; if ((dx / (C.a + 1.2)) ** 2 + (dz / (C.b + 1.2)) ** 2 > 1) return null;
  const G = colGeo(), d = colDL(X, Z); if (d < G.dFach - r) return null; if (d > G.dF - 0.12 + r) return true;
  const T = colVaosT(), t = colTL(X, Z, d), k = colVao(t), P2 = 2 * Math.PI; let u = t; while (u < T[0]) u += P2; while (u >= T[0] + P2) u -= P2;
  const off = Math.abs(u - (T[k] + T[k + 1]) / 2) * (G.ai - d + G.bi - d) / 2, eixo = k % COL3.q === 0, portao = k === COL3.q || k === 3 * COL3.q;
  if (d < G.dFachI + r) return eixo && off < 0.8 - r;          /* fachada: só as quatro entradas */
  if (d < G.dAnel2 - r) return true;                           /* corredor térreo */
  if (d < r) return eixo && off < 0.95 - r;                    /* segundo anel: os arcos largos dos eixos */
  return portao && off < 1.1 - r;                              /* por baixo da arquibancada: só os túneis dos portões */
}
function colPodeMundo(x, y, r) { const [X, Z] = colLocal(x, y); return colChaoL(X, Z, r); }
function colDentro(x, y) { const [X, Z] = colLocal(x, y), dx = X - COL3.cx, dz = Z - COL3.cz; if ((dx / COL3.a) ** 2 + (dz / COL3.b) ** 2 > 1.05) return false; return colDL(X, Z) > colGeo().dFachI; }
Nae.gancho('canStandZ', 'coliseu.chao', function (next, x, y, z, r = 0.24, fl = 0, fb = -1) { if (!fl && (z || 0) < 0.5) { const v = colPodeMundo(x, y, r); if (v === false) return false; if (v === true && colDentro(x, y)) return true; } return next(x, y, z, r, fl, fb); }, 46010);
Nae.gancho('canStand', 'coliseu.chao', function (next, x, y, z = 0, r = 0.28) { if (!z) { const v = colPodeMundo(x, y, r); if (v === false) return false; if (v === true && colDentro(x, y)) return true; } return next(x, y, z, r); }, 46010);
/* casas maciças por inteiro: bloqueio invisível (caminho do clique, monstros, NPCs) */
(function colMarcaChao() {
  if (typeof WORLD === 'undefined' || !WORLD.obj) return; const L = colLote();
  for (let ty = L.y0; ty < L.y0 + L.h; ty++) for (let tx = L.x0; tx < L.x0 + L.w; tx++) { const i = ty * MAP_W + tx; if (WORLD.obj[i] !== O.NONE) continue; let solido = true;
    for (const [ox, oy] of [[0, 0], [-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { const [X, Z] = colLocal(tx + ox, ty + oy); if (colChaoL(X, Z, 0) !== false) { solido = false; break; } }
    if (solido) WORLD.obj[i] = O.PART; }
})();
/* ---------- desenho em peças ---------- */
function colPrepara() {
  if (COLI.meta || COLI.erro) return; const t0 = performance.now();
  { const q = typeof qLevelNow === 'function' ? qLevelNow() : 4; COLI.esc = q >= 4 ? 0.55 : q === 3 ? 0.46 : 0.38; COLI.q = q; }   /* v1.405: em aparelho fraco as peças saem com menos resolução (metade da memória na qualidade Baixa) */
  try { const M = mColiseu({ w: COL3.lw, h: COL3.lh }, false, true), meta = [];
    const ajuste = k => k[0] === 'G' ? -1.2 : 0, chao = k => /^[SI]\d/.test(k) || 'WPT'.includes(k[0]);   /* pisos (passeios, fileiras, terraço): entram pela borda de trás, quem pisa neles fica por cima */
    for (const [mapa, tipoV] of [[M.pecas, false], [M.toldo, true]]) for (const [k, g] of mapa) { const cols = new Map(); g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const c = Math.floor(p[i] - p[i + 2]), dd = p[i] + p[i + 2], v = cols.get(c); if (v === undefined) cols.set(c, [dd, dd]); else { if (dd > v[0]) v[0] = dd; if (dd < v[1]) v[1] = dd; } } });
      meta.push({ k, dmax: Math.max(...[...cols.values()].map(v => v[0])), dmin: Math.min(...[...cols.values()].map(v => v[1])), tipo: tipoV ? 'V' : k === 'A' ? 'A' : k[0], chao: !tipoV && chao(k), hb: /^[FC]\d/.test(k) ? +k[1] : k[0] === 'G' ? 3 : null, g, cols: [...cols], dd: ajuste(k), foto: null }); S3.pin.add('col|' + k); }
    COLI.meta = meta; COLI.ms = Math.round(performance.now() - t0); } catch (e) { COLI.erro = e; console.warn('coliseu', e); } }
function colFoto(P) { if (P.foto) return P.foto; const vez = (COLI.vez || 0) < 4, e0 = S3.escalaTmp, b0 = S3.budget; S3.escalaTmp = COLI.esc; if (vez) { S3.budget = 1e9; COLI.vez = (COLI.vez || 0) + 1; }   /* as peças passam na frente das outras fotos (até 4 por quadro): sem elas o público aparece "no chão" */
  try { const s = scen3('col|' + P.k, () => P.g); if (s) { P.foto = s; P.g = null; } return s; } finally { S3.escalaTmp = e0; if (vez) S3.budget = b0; } }
function colItens(items, ox, oy, vw, vh) {
  if (typeof S3 === 'undefined' || !S3.ok || typeof mColiseu !== 'function') return;
  const L = colLote(), p = iso(L.x0 - 0.5, L.y0 - 0.5), sx = p.sx + ox, sy = p.sy + oy;
  COLI.vez = 0;
  if (sx < -2300 || sx > vw + 2300 || sy < -(COL3.lw + COL3.lh) * 16 - 220 || sy > vh + 1950) {   /* v1.415: o limite de cima era o do Coliseu pequeno (-1050): na porta sul o prédio inteiro sumia, porque o canto de onde ele é desenhado fica 1.900 px acima do chão da frente */ colNivelMeu(); const me0 = G.me; if (me0 && Math.hypot(me0.rx - (L.x0 + COL3.cx), me0.ry - (L.y0 + COL3.cz)) < 95) { colPrepara(); if (COLI.meta) { COLI.vez = 2; for (const P of COLI.meta) if (!P.foto) { colFoto(P); if (COLI.vez >= 4) break; } } } return; }   /* perto: já vai preparando as peças fora da tela */
  colNivelMeu(); colPrepara(); if (!COLI.meta) return; const baixo = !!(G.me && G.me.fl === -1 && G.me.fb === COLI.bi); if (baixo) colPreparaSub();
  COLI.sx = sx; COLI.sy = sy; const longe = !G.me || Math.hypot(G.me.rx - (L.x0 + COL3.cx), G.me.ry - (L.y0 + COL3.cz)) > 38;
  const me = G.me, dentro = !!(me && colDentro(me.rx, me.ry)), meD = me ? me.rx + me.ry : 0, base = L.x0 + L.y0 - 1; let corr = -9; if (me && dentro) { const [X, Z] = colLocal(me.rx, me.ry), dm = colDL(X, Z); if (dm < 0 && (me.fl || 0) >= 0 && (me.fl || 0) <= 3) corr = me.fl || 0; }   /* corr: o andar do corredor em que você está */
  let nIt = 0;
  let cMe = 0, mx = -1e9, my = -1e9; if (me) { const [X, Z] = colLocal(me.rx, me.ry), q = iso(me.rx, me.ry); cMe = Math.floor(X - Z); mx = q.sx + ox; my = q.sy + oy - 20; }
  if (me) { const h = colAlturaE(me); if (h) my -= h * HV; }
  const cobre1 = (s, px, py) => { const lx = px - (sx - s.ax), ly = py - (sy - s.ay); if (lx < 0 || ly < 0 || lx >= s.w || ly >= s.h) return false; const m = maskOf(s); return m.a[Math.floor(ly / 2) * m.w + Math.floor(lx / 2)] > 60; }, cobre = (s, c) => { const px = Math.min(Math.max(mx, sx + c * 32 + 2), sx + c * 32 + 30); return cobre1(s, px, my + 14) || cobre1(s, px, my - 4) || cobre1(s, px, my - 26) || cobre1(s, px, my - 60); };
  /* durante uma luta, a parte da frente abre também em volta de cada gladiador (quem está na arquibancada vê a luta) */
  const foco = []; if (dentro && G.npcs) for (const id in G.npcs) { const e = G.npcs[id]; if (!e || !e.kind || e.kind.slice(0, 3) !== 'gl_' || !e.visible) continue; const q = iso(e.rx, e.ry), [X, Z] = colLocal(e.rx, e.ry); foco.push({ x: q.sx + ox, y: q.sy + oy - 20, c: Math.floor(X - Z), d: e.rx + e.ry }); }
  if (dentro && G.colLam) { const Lm = G.colLam; for (const [fx, fy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const wx = Lm.x + fx * Lm.r * 0.8, wy = Lm.y + fy * Lm.r * 0.8, q = iso(wx, wy), [X, Z] = colLocal(wx, wy); foco.push({ x: q.sx + ox, y: q.sy + oy - 20, c: Math.floor(X - Z), d: wx + wy }); } }   /* Grandes Jogos: abre também em volta da lâmina */
  const cobreP = (s, c, P0) => { const px = Math.min(Math.max(P0.x, sx + c * 32 + 2), sx + c * 32 + 30); return cobre1(s, px, P0.y + 14) || cobre1(s, px, P0.y - 4) || cobre1(s, px, P0.y - 26); };
  if (baixo) items.push({ d: 1e9, k: 9, fig: ctx => colEscuroSub(ctx, sx, sy) });
  for (const P of (baixo && COLI.metaSub ? COLI.metaSub : COLI.meta)) { if (P.tipo === 'V' && dentro) continue;   /* dentro: o toldo some */ if (P.tipo === 'A' && baixo) continue;   /* no subsolo só se desenha o subsolo */ if (longe && P.tipo !== 'A' && P.tipo !== 'H') { const s = colFoto(P); if (!s) continue; const it = P.itL || (P.itL = { k: 0, P, fig(ctx) { const s2 = this.P.foto; ctx.imageSmoothingEnabled = true; ctx.drawImage(s2.c, COLI.sx - s2.ax, COLI.sy - s2.ay, s2.w, s2.h); } }); it.d = P.chao ? base + P.dmin + 0.05 : base + P.dmax + P.dd; items.push(it); nIt++; continue; }   /* de longe: a peça inteira de uma vez */
    const s = colFoto(P); if (!s) continue;
    for (const [c, [dd, dmin]] of P.cols) { const d = P.tipo === 'A' ? -1e9 : P.k === 'HF' ? -1e9 + 1 : P.chao ? base + dmin + 0.05 : base + dd + P.dd, x0c = sx + c * 32; if (x0c < -40 || x0c > vw + 40) continue;
      if (corr >= 0 && P.hb != null && P.hb > corr && Math.abs(c - cMe) <= 4) continue;   /* no corredor: os andares de cima, perto de você, somem */
      nIt++; const frente = d > meD, al = P.tipo !== 'A' && foco.some(F => d > F.d && Math.abs(c - F.c) <= 2 && cobreP(s, c, F)) ? 0.2 : !frente || P.tipo === 'A' ? 1 : dentro ? (P.tipo === 'V' ? 0.16 : Math.abs(c - cMe) <= 2 && cobre(s, c) ? 0.2 : 1) : Math.abs(c - cMe) <= 1 && cobre(s, c) ? 0.38 : 1;   /* dentro: tudo o que fica na frente de você vira silhueta (a arquibancada sul tapa a arena na câmera de cima); fora, atrás da fachada: só a faixa que cobre você */
      const its = P.its || (P.its = {}), it = its[c] || (its[c] = { k: 0, P, c, fig(ctx) { colFaixa(ctx, this.P.foto, COLI.sx, COLI.sy, this.c, this.al); } }); it.d = d; it.al = baixo && COLI.subAl ? COLI.subAl(P, c, al) : al;   /* v1.412: no corredor do subsolo, o lado sul vira silhueta (js/coliseu_hipogeu.js) */ items.push(it); } }
  COLI.nItens = nIt;
}
function colEscuroSub(ctx, sx, sy) { const H = COL_HIPO, P = [], pr = (X, Y, Z) => P.push([sx + (X - Z) * HTW, sy + (X + Z) * HTH - Y * HV]);
  for (let i = 0; i < 64; i++) { const t = i / 64 * 2 * Math.PI, X = COL3.cx + Math.cos(t) * (H.A + 0.5), Z = COL3.cz + Math.sin(t) * (H.B + 0.5); pr(X, 0, Z); pr(X, H.y, Z); }
  for (const s of [-1, 1]) for (const dx of [-0.9, 0.9]) for (const z of [6, 15]) for (const Y of [H.y, 0.6]) pr(COL3.cx + dx, Y, COL3.cz + s * z);
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];   /* casca convexa */
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)); ctx.save(); ctx.beginPath(); ctx.rect(sx - 6000, sy - 6000, 12000, 12000); hull.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = 'rgba(6,4,2,0.82)'; ctx.fill('evenodd'); ctx.restore(); }
function colFaixa(ctx, s, sx, sy, c, al) { const kp = s.c.width / s.w, sx0 = (s.ax + c * 32) * kp, x0 = Math.max(0, sx0), x1 = Math.min(s.c.width, sx0 + 32.6 * kp); if (x1 <= x0) return;
  if (al < 1) ctx.globalAlpha = al; ctx.imageSmoothingEnabled = true; ctx.drawImage(s.c, x0, 0, x1 - x0, s.c.height, sx - s.ax + x0 / kp, sy - s.ay, (x1 - x0) / kp, s.h); if (al < 1) ctx.globalAlpha = 1; }
/* ============================================================
   ETAPA 3, PARTE 3: troca de andar exata e o subsolo. Antes de cada passo o jogo calcula o piso de destino pela altura em que
   a pessoa está (colNivelPara) e testa só esse piso: não se pula da arena para o subsolo nem do túnel para a fileira de cima.
   O subsolo (andar −1) se alcança pelas rampas dos eixos norte e sul (do segundo anel de arcos, por baixo dos camarotes) e é
   desenhado em peças quando você está lá embaixo; a areia da arena some, e quem está na arena some para quem está embaixo.
   ============================================================ */
const COL_HIPO = { A: COL3.arena[0] - 0.2, B: COL3.arena[1] - 0.2, zc: COL3.hipo.zc, zb: COL3.hipo.zb, xe: COL3.hipo.xe, x0: COL3.hipo.xe + 0.85, lifts: COL3.lifts, y: -3.4, get rampaFim() { return colGeo().bi - (COL3.arena[1] - 0.6); } };   /* v1.405: tudo sai das medidas do modelo */
/* andável no subsolo? (hx, hz: a partir do centro da arena) */
function colHipoOk(hx, hz, r) {
  const H = COL_HIPO, az = Math.abs(hz), ax = Math.abs(hx);
  if ((hx / (H.A - r)) ** 2 + (hz / (H.B - r)) ** 2 > 1) return Math.abs(hx) < 0.55 - r && az > H.B - 1;   /* fora da parede curva: só a boca das rampas norte e sul */
  if (az < H.zc - 0.15 - r) return ax < H.x0 + 0.1;                                                        /* corredor central */
  if (az > H.zb + 0.15 + r) return true;                                                                    /* corredor curvo de serviço */
  const lift = H.lifts.find(x => Math.abs(hx - x) < 0.85);
  if (lift == null) { if (hz < 0) return false; const bay = Math.round((hx + H.xe) / 1.7); if (Math.abs(hx - (-H.xe + bay * 1.7)) > 0.85 - 0.13 - r) return false; return az < H.zc + 0.15 ? Math.abs(hx - (-H.xe + bay * 1.7)) < 0.45 - r : az < H.zb - 0.15 - r; }   /* jaulas (norte) fechadas; celas (sul) pela porta */
  if (az > H.zb - 0.15 - r) return Math.abs(hx - lift) < 0.45 - r;   /* porta de trás do elevador */
  return Math.abs(hx - lift) < 0.62 - r;                              /* poço do elevador */
}
function colNivelPara(x0, y0, fl0, x1, y1) { const [X, Z] = colLocal(x1, y1), S = colSupL(X, Z); if (!S) return 0; if (!S.length) return null;
  const h0 = colAlturaW(x0, y0, fl0 || 0), hr = h0 == null ? 0 : h0; let best = null, bd = 0.7; for (const s of S) { const dd = Math.abs(s.h - hr) + (s.fl === (fl0 || 0) ? 0 : 0.01); if (dd < bd) { bd = dd; best = s; } } return best ? best.fl : null; }
/* ============================================================
   ETAPA 3, PARTE 2: NÍVEIS. Cada ponto tem uma lista de pisos andáveis {fl, h} (andar e altura); quem anda vai para o piso mais
   perto da altura em que estava (sobe a arquibancada degrau a degrau, entra nos vomitórios, troca de corredor pelas escadas).
   Andar 0: chão, arena, corredor térreo e túneis; 1: corredor do 2º, passeio do meio, anel de baixo e terraço; 2: corredor do 3º,
   passeio do alto e anel de cima; 3: a galeria. Quem está nos andares 1–3 tem fb = o índice do Coliseu na lista de prédios
   (o prédio entra por último, como terreno: não marca as casas do chão nem é desenhado como prédio comum).
   ============================================================ */
(function colRegistra() {
  if (typeof BUILDINGS === 'undefined') return; const L = colLote();
  COLI.bi = BUILDINGS.length; BUILDINGS.push({ kind: 'coliseu', name: 'Coliseu de Nae', x: L.x0, y: L.y0, w: L.w, h: L.h, H: 12.5, RH: 0, floors: 4, wall: '#ddd0b0', roof: '#b8402a', door: 'S', dcol: Math.floor(COL3.lw / 2), lot: 1, coliseu: 1 });
})();
function colSupL(X, Z) {
  const dx = X - COL3.cx, dz = Z - COL3.cz, C = COL3; if ((dx / (C.a + 1.2)) ** 2 + (dz / (C.b + 1.2)) ** 2 > 1) return null;
  const G = colGeo(), d = colDL(X, Z); if (d < G.dFach) return null;
  const V = C.cav, oh = C.ordem, b0 = C.base, out = [], H = COL_HIPO;
  if (d > G.dF - 0.12) { out.push({ fl: 0, h: 0.05 }); if (colHipoOk(dx, dz, 0)) out.push({ fl: -1, h: H.y }); else if (Math.abs(dx) < 0.55 && d <= H.rampaFim) out.push({ fl: -1, h: colRampa(d) }); return out; }
  const T = colVaosT(), t = colTL(X, Z, d), k = colVao(t), P2 = 2 * Math.PI; let u = t; while (u < T[0]) u += P2; while (u >= T[0] + P2) u -= P2;
  const fr = (u - T[k]) / (T[k + 1] - T[k]), off = Math.abs(fr - 0.5) * (T[k + 1] - T[k]) * (G.ai - d + G.bi - d) / 2, E = C.esc;
  if (d < G.dFachI) { if (k % C.q === 0 && off < 0.8) out.push({ fl: 0, h: b0 * Math.min(1, Math.max(0, (d - G.dFach) / (G.dFachI - G.dFach))) }); return out; }
  if (d < G.dAnel2) {   /* corredores dos três andares, as escadas e a galeria por cima */
    for (let f = 0; f < 3; f++) { if (E[f].includes(k)) { const h = b0 + (f + fr) * oh; out.push({ fl: h < b0 + (f + 0.5) * oh ? f : f + 1, h }); } else if (!(f > 0 && E[f - 1].includes(k))) out.push({ fl: f, h: b0 + f * oh }); }
    if (!E[2].includes(k)) { const v = (d - G.dFachI) / (G.dAnel2 - G.dFachI); out.push({ fl: 3, h: b0 + 3 * oh + (v < 0.75 ? 0.3 * (3 - Math.floor(v * 4)) : 0.02) }); }
    return out; }
  const vom1 = C.vom1.includes(k) && off < 0.42, vom2 = C.vom2.includes(k) && off < 0.42, portao = (k === C.q || k === 3 * C.q) && off < 1.1, caixa = (k === 2 * C.q && off < 2.4) || (k === 0 && off < 1.8), casaB = d >= G.dC + C.casaF * V.fila - 0.02 ? C.casas.find(c => Math.abs(u - (T[c[0]] + T[c[0] + 1]) / 2) * (G.ai - d + G.bi - d) / 2 < C.casaW / 2 - 0.1) : null,   /* o camarote é mais largo que um vão: mede-se pelo centro dele */ f2d = G.dA + 2 * V.fila, f1d = G.dC + 2 * V.fila, yP2 = colPerfil(G.dB + 0.01);
  if (d < 0) { if (k % C.q === 0 && off < 0.95) out.push({ fl: 0, h: b0 }); if (vom1) out.push({ fl: 0, h: b0 }); if (vom2) out.push({ fl: 1, h: b0 + oh }); if (off < 0.45) out.push({ fl: 2, h: b0 + 2 * oh }); return out; }
  if ((k === 0 || k === 2 * C.q) && off < 0.55 && d <= H.rampaFim) { const h = colRampa(d); out.push({ fl: h > -1.5 ? 0 : -1, h }); }   /* rampas norte e sul para o subsolo, por baixo dos camarotes */
  if (vom1 && d < f1d) out.push({ fl: 0, h: b0 + (V.yPod - b0) * Math.max(0, d / f1d) });   /* túnel do vomitório de baixo: sobe do corredor até o terraço */
  if (portao) out.push({ fl: 0, h: 0.05 });   /* túnel do portão */
  if (d < G.dB) { if (vom2 && d >= f2d) out.push({ fl: 1, h: yP2 }); else { out.push({ fl: 2, h: colPerfil(d) }); if (vom2) out.push({ fl: 1, h: b0 + oh + (yP2 - b0 - oh) * Math.max(0, d / f2d) }); } }
  else if (d < G.dE) { if (casaB) out.push({ fl: 1, h: C.casaY, casa: casaB[1] }); else if (caixa && d >= G.dC) out.push({ fl: 1, h: 2.65 }); else if (vom1 && d >= f1d) out.push({ fl: 1, h: V.yPod }); else if (portao && d >= G.dC) out.push({ fl: 1, h: 3.9 }); else out.push({ fl: 1, h: colPerfil(d) }); }
  else if (casaB && d < G.dF + 0.2) out.push({ fl: 1, h: C.casaY, casa: casaB[1] });
  else if (caixa && d < G.dF + 0.5) out.push({ fl: 1, h: 2.65 });   /* a frente do camarote, por cima da balaustrada */
  return out;
}
/* pode ficar em (x, y) perto do andar fl? (aceita o andar vizinho: a troca de andar acontece depois do passo) */
function colPode(x, y, fl, r) { const [X, Z] = colLocal(x, y), S = colSupL(X, Z); if (!S) return null; const s = S.find(q => q.fl === fl); if (!s) return false;
  for (const [ox, oy] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { const S2 = colSupL(X + ox, Z + oy); if (!S2) { if (s.fl !== 0) return false; continue; } if (!S2.some(q => Math.abs(q.h - s.h) <= 0.62)) return false; } return true; }
function colAlturaW(x, y, fl) { const [X, Z] = colLocal(x, y), S = colSupL(X, Z); if (!S || !S.length) return null; return (S.find(q => q.fl === fl) || S[0]).h; }
function colNivel(e, x0, y0, fl0) { const [X, Z] = colLocal(e.x, e.y), S = colSupL(X, Z); if (!S) { if (COLI.bi != null && e.fb === COLI.bi) { e.fl = 0; e.fb = -1; } return; } if (!S.length) return;
  const h0 = colAlturaW(x0, y0, fl0 || 0); let best = S[0], bd = 1e9; for (const s of S) { const dd = Math.abs(s.h - (h0 == null ? 0 : h0)) + (s.fl === (fl0 || 0) ? 0 : 0.01); if (dd < bd) { bd = dd; best = s; } }
  e.fl = best.fl; e.fb = best.fl ? COLI.bi : -1; }
/* altura de desenho de quem está no Coliseu (null fora) */
function colAlturaE(e) { if (!e || COLI.bi == null) return null; const fl = e.fl || 0; if (fl && e.fb !== COLI.bi) return null; const L = colLote(); if (e.rx < L.x0 - 2 || e.rx > L.x0 + L.w + 1 || e.ry < L.y0 - 2 || e.ry > L.y0 + L.h + 1) return null; return colAlturaW(e.rx, e.ry, fl); }
Nae.gancho('canStandZ', 'coliseu.niveis', function (next, x, y, z, r = 0.24, fl = 0, fb = -1) { if (fl && COLI.bi != null && fb === COLI.bi) { const v = colPode(x, y, fl, r); return v === null ? false : v; } if (!fl && (z || 0) < 0.5) { const v = colPode(x, y, 0, r); if (v === false) return false; if (v === true && colDentro(x, y)) return true; } return next(x, y, z, r, fl, fb); }, 46020);
Nae.gancho('canStandFloor', 'coliseu.niveis', function (next, x, y, bi, fl, r = 0.24) { if (COLI.bi != null && bi === COLI.bi) { const v = colPode(x, y, fl, r); return v === null ? false : v; } return next(x, y, bi, fl, r); }, 46020);
if (typeof handleMove === 'function') Nae.gancho('handleMove', 'coliseu.niveis', function (next, p, m) { const x0 = p.x, y0 = p.y, fl0 = p.fl || 0, fb0 = p.fb, x1 = +m.x, y1 = +m.y; let r; if (isFinite(x1) && isFinite(y1)) { const L = colLote(); if (x1 > L.x0 - 2 && x1 < L.x0 + L.w + 1 && y1 > L.y0 - 2 && y1 < L.y0 + L.h + 1) { const nf = colNivelPara(x0, y0, fl0, x1, y1); if (nf != null) { p.fl = nf; p.fb = nf ? COLI.bi : -1; } } } r = next(p, m); if (p.x === x0 && p.y === y0) { p.fl = fl0; p.fb = fb0; } else colNivel(p, x0, y0, fl0); return r; }, 46020);
function colRampa(d) { return COL3.base - (d + 0.7) / (COL_HIPO.rampaFim + 0.7) * (COL3.base - COL_HIPO.y); }
/* antes do passo: o andar do destino (pela altura em que está); o teste de colisão usa esse andar */
function colComNivel(e, x, y, f) { if (COLI.bi == null || !e) return f(); const L = colLote(); if (x < L.x0 - 2 || x > L.x0 + L.w + 1 || y < L.y0 - 2 || y > L.y0 + L.h + 1) return f();
  const nf = colNivelPara(e.x, e.y, e.fl || 0, x, y); if (nf === null) return false; const fl0 = e.fl, fb0 = e.fb; e.fl = nf; e.fb = nf ? COLI.bi : -1; let r; try { r = f(); } finally { e.fl = fl0; e.fb = fb0; } return r; }
if (typeof freeAt === 'function') Nae.gancho('freeAt', 'coliseu.niveis', function (next, x, y, z) { return colComNivel(G.me, x, y, () => next(x, y, z)); }, 46020);
/* o meu personagem: troca de andar depois de cada passo (chamado a cada quadro pelo desenho) */
function colNivelMeu() { const me = typeof G !== 'undefined' && G.me; if (!me || COLI.bi == null) return; const P = COLI.prev; if (P && (P.x !== me.x || P.y !== me.y)) colNivel(me, P.x, P.y, P.fl); COLI.prev = { x: me.x, y: me.y, fl: me.fl || 0 }; }
/* ---------- assentos: na beirada de cada fileira, virados para a arena; quem senta apoia os pés na fileira de baixo ----------
   (e nos bancos do terraço dos nobres). Entram no fim de WORLD.seats com bi = o Coliseu e o andar do piso onde ficam os pés. */
(function colAssentos() {
  if (typeof WORLD === 'undefined' || !WORLD.seats || COLI.bi == null || typeof dirFromVecS !== 'function') return;
  const G0 = colGeo(), V = COL3.cav, T = colVaosT(), L = colLote(), X0 = L.x0 - 0.5, Z0 = L.y0 - 0.5, P2 = 2 * Math.PI; COLI.s0 = WORLD.seats.length;
  const fileiras = []; for (let j = 0; j < V.n; j++) { fileiras.push(G0.dA + (j + 1) * V.fila + 0.06); fileiras.push(G0.dC + (j + 1) * V.fila + 0.06); }
  fileiras.push(G0.dD + 0.75);   /* bancos do terraço */
  for (const d of fileiras) { const per = Math.PI * (3 * ((G0.ai - d) + (G0.bi - d)) - Math.sqrt((3 * (G0.ai - d) + (G0.bi - d)) * ((G0.ai - d) + 3 * (G0.bi - d)))), n = Math.floor(per / 0.66);
    for (let i = 0; i < n; i++) { const t = T[0] + (i + 0.5) / n * P2, X = COL3.cx + Math.cos(t) * (G0.ai - d), Z = COL3.cz + Math.sin(t) * (G0.bi - d), S = colSupL(X, Z); if (!S || !S.length) continue;
      const s = S.reduce((a, b) => a.h > b.h ? a : b); if (s.fl === 0 || s.casa != null) continue; const ref = colSupL(COL3.cx + Math.cos(t) * (G0.ai - d + 0.3), COL3.cz + Math.sin(t) * (G0.bi - d + 0.3)); if (!ref || !ref.length || Math.abs(ref.reduce((a, b) => a.h > b.h ? a : b).h - s.h - (d > G0.dD ? 0 : V.sobe)) > 0.05) continue;   /* só onde há a fileira de cima de verdade (fora dos vãos) */
      const x = X0 + X, y = Z0 + Z; WORLD.seats.push({ x, y, dir: dirFromVecS(X0 + COL3.cx - x, Z0 + COL3.cz - y), h: 0.3, bi: COLI.bi, fl: s.fl, col: s.h, terr: d > G0.dD ? 1 : undefined }); } }
  /* camarotes: o trono e duas cadeiras no do rei (norte), duas cadeiras no do magistrado (sul) */
  const box = (k, lx, lz) => { const t = (T[k] + T[k + 1]) / 2, d = (G0.dC + G0.dF) / 2 + 0.2, A = G0.ai - d, B = G0.bi - d, X = COL3.cx + Math.cos(t) * A, Z = COL3.cz + Math.sin(t) * B; let nx = -Math.cos(t) * B, nz = -Math.sin(t) * A; const l = Math.hypot(nx, nz); nx /= l; nz /= l; return [X0 + X + nz * lx + nx * lz, Z0 + Z - nx * lx + nz * lz]; };
  COLI.cam = { rei: [], mag: [] }; for (const [k, lista, pts] of [[2 * COL3.q, 'rei', [[0, -0.3], [-1.15, -0.15], [1.15, -0.15]]], [0, 'mag', [[-0.85, -0.25], [0.85, -0.25]]]]) for (const [lx, lz] of pts) { const [x, y] = box(k, lx, lz); COLI.cam[lista].push(WORLD.seats.length); WORLD.seats.push({ x, y, dir: dirFromVecS(X0 + COL3.cx - x, Z0 + COL3.cz - y), h: 0.3, bi: COLI.bi, fl: 1, col: 2.65 }); }
  /* camarotes das casas: a cadeira do lorde e uma de cada lado */
  COLI.cam.casas = {}; { const dm = (G0.dC + COL3.casaF * V.fila + G0.dF) / 2 + 0.1; COL3.casas.forEach(([k, hi]) => { const id = typeof HOUSES !== 'undefined' && HOUSES[hi] ? HOUSES[hi].id : 'casa' + hi, t = (T[k] + T[k + 1]) / 2, A = G0.ai - dm, B = G0.bi - dm, X = COL3.cx + Math.cos(t) * A, Z = COL3.cz + Math.sin(t) * B; let nx = -Math.cos(t) * B, nz = -Math.sin(t) * A; const l = Math.hypot(nx, nz); nx /= l; nz /= l; COLI.cam.casas[id] = [];
      for (const lx of [0, -0.95, 0.95]) { const x = X0 + X + nz * lx - nx * 0.33, y = Z0 + Z - nx * lx - nz * 0.33; COLI.cam.casas[id].push(WORLD.seats.length); WORLD.seats.push({ x, y, dir: dirFromVecS(X0 + COL3.cx - x, Z0 + COL3.cz - y), h: 0.3, bi: COLI.bi, fl: 1, col: COL3.casaY, casa: id }); } }); }
  COLI.s1 = WORLD.seats.length;
})();
/* clique: o mouse mira a altura de cada fileira (o assento desenhado está acima do chão da tela) */
Nae.gancho('seatUnderMouse', 'coliseu.assentos', function (next, cx, cy) { const k0 = next(cx, cy), me = G.me; if (!me || COLI.s0 == null || !(me.fb === COLI.bi || colDentro(me.x, me.y))) return k0;
  let best = k0, bd = k0 >= 0 ? 0.6 : 1e9; const memo = new Map();
  for (let k = COLI.s0; k < COLI.s1; k++) { const st = WORLD.seats[k]; if (st.fl !== (me.fl || 0) || Math.hypot(st.x - me.x, st.y - me.y) > 2.6) continue; let w = memo.get(st.col); if (!w) { w = unIso(cx / SCALE - G.view.ox, cy / SCALE - G.view.oy + st.col * HV); memo.set(st.col, w); } const d = Math.hypot(st.x - w.x, st.y - w.y); if (d < bd && d < 0.6) { bd = d; best = k; } }
  return best; }, 46020);
Nae.gancho('screenToWorld', 'coliseu.altura', function (next, mx, my) { const me = G.me, h = me && COLI.bi != null ? colAlturaE(me) : null; if (h == null) return next(mx, my); return unIso(mx / SCALE - G.view.ox, my / SCALE - G.view.oy + h * HV + (me.z || 0) * FLOOR_PX); }, 46020);

/* peças do subsolo (a laje do chão primeiro; as paredes em faixas de profundidade de 1 casa) */
function colPreparaSub() { if (COLI.metaSub || COLI.erroSub) return; try { const M = mColiseuSub({ w: COL3.lw, h: COL3.lh }, true), meta = [];
  for (const [k, g] of M) { const cols = new Map(); g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const c = Math.floor(p[i] - p[i + 2]), dd = p[i] + p[i + 2], v = cols.get(c); if (v === undefined) cols.set(c, [dd, dd]); else { if (dd > v[0]) v[0] = dd; if (dd < v[1]) v[1] = dd; } } });
    meta.push({ k, tipo: 'H', chao: false, g, cols: [...cols], dd: 0, foto: null }); S3.pin.add('col|' + k); }
  COLI.metaSub = meta; } catch (e) { COLI.erroSub = e; console.warn('coliseu subsolo', e); } }
/* quem está no subsolo só aparece para quem está lá; quem está na arena some para quem está embaixo */
function colOculto(e) { const me = G.me; if (!me || COLI.bi == null || e === me) return false; const meB = me.fl === -1 && me.fb === COLI.bi, eB = e.fl === -1 && e.fb === COLI.bi; if (eB) return !meB; if (!meB || (e.fl || 0) !== 0) return false;
  const [X, Z] = colLocal(e.rx, e.ry); return ((X - COL3.cx) / (COL3.arena[0] + 1)) ** 2 + ((Z - COL3.cz) / (COL3.arena[1] + 1)) ** 2 < 1 && colDL(X, Z) > colGeo().dF - 0.3; }
/* o Coliseu não tem escada de prédio (as dele são rampas): quem pergunta pela escada recebe uma fictícia no canto do lote */
Nae.gancho('stairSpec', 'coliseu.sem-escada', function (next, b, f) { if (b && b.coliseu) return { kind: 'wall', L: [0, 0], U: [0, 0], entry: [0, 0], arrive: [0, 0], trig: [0, 0] }; return next(b, f); }, 46020);
/* nem planta interna de prédio (móveis, paredes finas): o Coliseu é desenhado e andado pelas regras deste arquivo */
const COL_PLANTA = { F: [], walls: [], seats: [], beds: [] };
Nae.gancho('interiorLayout', 'coliseu.sem-planta', function (next, b, fl) { if (b && b.coliseu) return COL_PLANTA; return next(b, fl); }, 46020);
/* o Coliseu não tem foto de interior de prédio comum (ele é desenhado em peças) */
if (typeof interiorSprite === 'function') Nae.gancho('interiorSprite', 'coliseu.sem-interior', function (next, b, fl) { if (b && b.coliseu) return null; return next(b, fl); }, 46020);
