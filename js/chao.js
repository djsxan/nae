/* ============================================================
   CHÃO COM DETALHE (lista 31, etapa 6C, v1.314.0) — só no cliente, só aparência.
   · Pintado junto com o chão (blocos guardados, custo zero por quadro): folhas caídas e gravetos debaixo das
     árvores (agulhas marrons sob os pinheiros), raízes saindo do pé de cada árvore, pedrinhas na terra e no
     campo, cogumelos soltos na mata e, raramente, uma roda de cogumelos.
   · As flores do campo fecham à noite e abrem de manhã (o chão é repintado na virada).
   · Orvalho: de manhã cedo, gotas brilham na grama e somem quando o sol esquenta.
   ============================================================ */
const CHAO = { folhas: 9, galho: 0.4, pedra: 0.22, cogu: 1 / 45, roda: 1 / 900, orvalho: [4.6, 8.6], orvPico: 6.2 };
const CHAO_ARV = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.PALM, O.DEADTREE].filter(v => v != null));
const CHAO_FOLHA = { def: ['#6e5c2c', '#7c6a34', '#5c4c26', '#8a6c36', '#66603a'], pine: ['#7a5a34', '#6a4c2c', '#8a6a40'], palm: ['#8a7a4a', '#7a6a3a'] };
function chaoHash(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function chaoNeve(x, y) { return typeof NAT_EST !== 'undefined' && NAT_EST.snow > 0 && typeof natSnowCover === 'function' ? natSnowCover(x, y, NAT_EST.snow) : 0; }
/* chamado pelo terrain.js para cada casa do bloco, antes do capim (o capim fica por cima) */
function chaoDet(g2, p, i, x, y, gt, z) {
  if (gt !== T.GRASS && gt !== T.FOREST && gt !== T.DIRT && gt !== T.STONE && gt !== T.DEAD) return;
  if ((WORLD.rdir && WORLD.rdir[i]) || WORLD.bld[i] >= 0) return;
  if (chaoNeve(x, y) > 0.6) return;
  const R = rng(i * 31 + 17), o = WORLD.obj[i], est = typeof natEst === 'function' ? natEst() : 'summer';
  let arv = 0, pinho = 0, palma = 0;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const xx = x + a, yy = y + b; if (xx < 0 || yy < 0 || xx >= MAP_W || yy >= MAP_H) continue; const q = WORLD.obj[yy * MAP_W + xx]; if (!CHAO_ARV.has(q)) continue; const d = Math.hypot(a, b), w = d < 0.5 ? 1 : d < 1.6 ? 0.9 : d < 2.3 ? 0.35 : 0.1; arv += w; if (q === O.PINE) pinho += w; if (q === O.PALM) palma += w; }
  arv = Math.min(3, arv);
  const dentro = (ox, oy) => Math.abs(ox) / 32 + Math.abs(oy) / 16 <= 1;
  /* raízes no pé da árvore */
  if (CHAO_ARV.has(o) && o !== O.PALM) { const n = 5 + Math.floor(R() * 3), a0 = R() * 6.28; for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.28 + (R() - 0.5) * 0.6, L = 20 + R() * 11, ex = p.sx + Math.cos(a) * L, ey = p.sy + Math.sin(a) * L * 0.5, mx = p.sx + Math.cos(a + 0.35) * L * 0.55, my = p.sy + Math.sin(a + 0.35) * L * 0.28;
    g2.strokeStyle = 'rgba(40,28,16,0.35)'; g2.lineWidth = 3.4; g2.beginPath(); g2.moveTo(p.sx, p.sy + 0.6); g2.quadraticCurveTo(mx, my + 0.6, ex, ey + 0.6); g2.stroke();
    g2.strokeStyle = 'rgba(96,70,44,0.9)'; g2.lineWidth = 2.5; g2.beginPath(); g2.moveTo(p.sx, p.sy); g2.quadraticCurveTo(mx, my, ex, ey); g2.stroke();
    g2.strokeStyle = 'rgba(150,118,80,0.5)'; g2.lineWidth = 0.6; g2.beginPath(); g2.moveTo(p.sx, p.sy - 0.5); g2.quadraticCurveTo(mx, my - 0.5, ex, ey - 0.4); g2.stroke(); } }
  /* folhas caídas e gravetos debaixo das árvores */
  if (arv && gt !== T.STONE) {
    const pal = pinho > arv / 2 ? CHAO_FOLHA.pine : palma > arv / 2 ? CHAO_FOLHA.palm : CHAO_FOLHA.def, n = Math.round(arv * CHAO.folhas * (gt === T.FOREST ? 1.5 : 1) * (est === 'spring' ? 0.6 : 1));
    for (let k = 0; k < n; k++) { const ox = (R() - 0.5) * 58, oy = (R() - 0.5) * 27; if (!dentro(ox, oy)) continue; const c = pal[Math.floor(R() * pal.length)];
      if (pal === CHAO_FOLHA.pine) { const a = R() * 3.14, l = 1.6 + R() * 1.6; g2.strokeStyle = c; g2.lineWidth = 0.5; g2.beginPath(); g2.moveTo(p.sx + ox, p.sy + oy); g2.lineTo(p.sx + ox + Math.cos(a) * l, p.sy + oy + Math.sin(a) * l * 0.5); g2.stroke(); }
      else { g2.globalAlpha = 0.85; dab(g2, p.sx + ox, p.sy + oy, 1.5 + R() * 0.7, 0.65 + R() * 0.3, c, R() * 3.14); g2.globalAlpha = 1; } }
    if (R() < CHAO.galho * Math.min(2, arv)) { const ox = (R() - 0.5) * 44, oy = (R() - 0.5) * 20, a = R() * 3.14, l = 4 + R() * 4, ex = p.sx + ox + Math.cos(a) * l, ey = p.sy + oy + Math.sin(a) * l * 0.5;
      g2.strokeStyle = 'rgba(30,22,12,0.3)'; g2.lineWidth = 1.3; g2.beginPath(); g2.moveTo(p.sx + ox, p.sy + oy + 0.5); g2.lineTo(ex, ey + 0.5); g2.stroke();
      g2.strokeStyle = '#6a5034'; g2.lineWidth = 0.9; g2.beginPath(); g2.moveTo(p.sx + ox, p.sy + oy); g2.lineTo(ex, ey); g2.lineTo(ex + Math.cos(a + 0.7) * 2, ey + Math.sin(a + 0.7)); g2.stroke(); }
  }
  /* pedrinhas */
  if (R() < CHAO.pedra * (gt === T.DIRT || gt === T.STONE || gt === T.DEAD ? 2.2 : 1)) { const n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const ox = (R() - 0.5) * 50, oy = (R() - 0.5) * 22; if (!dentro(ox, oy)) continue; const r = 0.8 + R() * 1.1, v = 110 + Math.floor(R() * 50);
    dab(g2, p.sx + ox + 0.4, p.sy + oy + 0.5, r * 1.1, r * 0.55, 'rgba(20,16,10,0.3)'); dab(g2, p.sx + ox, p.sy + oy, r, r * 0.6, `rgb(${v},${v - 4},${v - 12})`); dab(g2, p.sx + ox - r * 0.3, p.sy + oy - r * 0.2, r * 0.4, r * 0.22, `rgba(235,230,215,0.45)`); } }
  /* cogumelos: soltos na mata e, raramente, em roda */
  if ((gt === T.FOREST || (gt === T.GRASS && arv)) && est !== 'winter') {
    const roda = gt === T.FOREST && chaoHash(x, y, 881) < CHAO.roda, solto = !roda && chaoHash(x, y, 882) < CHAO.cogu * (gt === T.FOREST ? 1 : 0.5);
    const cogu = (fx, fy, s, cap) => { dab(g2, fx + 0.3, fy + 0.4, 1.3 * s, 0.5 * s, 'rgba(20,14,8,0.3)'); g2.fillStyle = '#e8e0cc'; g2.fillRect(fx - 0.35 * s, fy - 2 * s, 0.7 * s, 2 * s); dab(g2, fx, fy - 2 * s, 1.3 * s, 0.75 * s, cap); dab(g2, fx - 0.4 * s, fy - 2.3 * s, 0.45 * s, 0.22 * s, 'rgba(255,250,235,0.6)'); };
    if (roda) { const caps = ['#c8b08a', '#b89a70', '#d8c4a0'], n = 9; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + R() * 0.3, rr = 13 + R() * 2; cogu(p.sx + Math.cos(a) * rr, p.sy + Math.sin(a) * rr * 0.5, 0.9 + R() * 0.4, caps[k % 3]); } }
    else if (solto) { const ox = (R() - 0.5) * 30, oy = (R() - 0.5) * 12, cap = R() < 0.3 ? '#b8322a' : '#a88a5a'; cogu(p.sx + ox, p.sy + oy, 1.1, cap); if (cap === '#b8322a') { g2.fillStyle = '#f4eee0'; g2.fillRect(p.sx + ox - 0.6, p.sy + oy - 2.4, 0.5, 0.4); g2.fillRect(p.sx + ox + 0.4, p.sy + oy - 2.1, 0.4, 0.35); } if (R() < 0.6) cogu(p.sx + ox + 2.2, p.sy + oy + 0.8, 0.75, cap); }
  }
}
/* hora do jogo (a fase 0 do dia é o meio-dia) */
function chaoHora() { return ((gameNow() % ESTATE_DAY_MS) / ESTATE_DAY_MS * 24 + 12) % 24; }
/* orvalho: gotas que brilham na grama de manhã cedo */
function chaoOrvalho(ctx, ox, oy, now) {
  const h = chaoHora(), [h0, h1] = CHAO.orvalho; if (h < h0 || h > h1) return; if (typeof NAT_EST !== 'undefined' && NAT_EST.snow > 0.3) return;
  const forca = h < CHAO.orvPico ? (h - h0) / (CHAO.orvPico - h0) : 1 - (h - CHAO.orvPico) / (h1 - CHAO.orvPico); if (forca <= 0.02) return;
  const me = G.me, R0 = 24, x0 = Math.max(0, Math.floor(me.x - R0)), x1 = Math.min(MAP_W - 1, Math.ceil(me.x + R0)), y0 = Math.max(0, Math.floor(me.y - R0)), y1 = Math.min(MAP_H - 1, Math.ceil(me.y + R0));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * MAP_W + x, g = WORLD.ground[i]; if (g !== T.GRASS && g !== T.FOREST) continue; const hs = chaoHash(x, y, 913); if (hs > 0.42 || WORLD.bld[i] >= 0 || (WORLD.rdir && WORLD.rdir[i])) continue;
    const p = iso(x, y), n = hs < 0.14 ? 3 : 2;
    for (let k = 0; k < n; k++) { const a = chaoHash(x, y, 920 + k), b = chaoHash(x, y, 930 + k), dx = (a - 0.5) * 52, dy = (b - 0.5) * 24; if (Math.abs(dx) / 32 + Math.abs(dy) / 16 > 1) continue;
      const tw = 0.35 + 0.65 * Math.max(0, Math.sin(now / 420 + a * 40 + b * 17)), al = forca * tw * 0.85, sx = p.sx + dx + ox, sy = p.sy + dy + oy - 2.5;
      ctx.fillStyle = `rgba(235,248,255,${al.toFixed(2)})`; ctx.fillRect(sx - 0.6, sy - 0.6, 1.3, 1.3);
      if (tw > 0.92) { ctx.fillStyle = `rgba(255,255,255,${(al * 0.7).toFixed(2)})`; ctx.fillRect(sx - 2, sy - 0.2, 4, 0.5); ctx.fillRect(sx - 0.2, sy - 2, 0.5, 4); } } }
}
if (typeof Nae !== 'undefined' && typeof natPegDraw === 'function') Nae.gancho('natPegDraw', 'chao.orvalho', function (next, ctx, ox, oy, now) { const r = next(ctx, ox, oy, now); try { if (G.started && G.me && !(G.me.fl || 0) && !G.cellarDark && !window.estOff && (typeof qLevelNow !== 'function' || qLevelNow() >= 1)) chaoOrvalho(ctx, ox, oy, now); } catch (e) { if (!CHAO.erro) { CHAO.erro = 1; console.warn('chao', e); } } return r; }, 7795);
