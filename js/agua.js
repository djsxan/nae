/* ============================================================
   ÁGUA, ETAPA 1 (lista 31, v1.305.0): a água bonita.
   · Reflexo: árvores, pedras, juncos, pessoas e bichos na beira da água aparecem de cabeça para baixo na água,
     escurecidos e ondulando (desenhados numa camada própria, em faixas que balançam com o tempo).
   · Fundo no raso: perto da margem se vê areia e pedrinhas debaixo d'água.
   · Ondas: no mar e no lago, cristas que andam até a praia e quebram em espuma; no rio continua a correnteza.
   · Chuva: círculos que abrem na água onde está chovendo.
   · Margem molhada: a terra colada na água fica mais escura.
   Tudo só no cliente e só desenho: nada muda no mundo, no caminho nem no que é salvo. Níveis baixos de gráfico desligam
   o reflexo e as ondas para não pesar.
   ============================================================ */
const AGUA = { reflA: 0.5, reflY: 0.86, faixa: 3, onda: 2.2, raioRefl: 2, nivelRefl: 2, nivelOnda: 1 };
const AGUA_COR = { areia: ['#c8b48a', '#b8a47a', '#a89470'], pedra: ['#6a6a62', '#7a766a', '#5a5a54'] };
function aguaEm(x, y) { return inBounds(x, y) && WORLD.ground[y * MAP_W + x] === T.WATER; }
function aguaNivel() { return typeof qLevelNow === 'function' ? qLevelNow() : 4; }
/* direção da praia: para onde fica a terra mais perto (pela profundidade das vizinhas) */
function aguaPraia(x, y) { let dx = 0, dy = 0; for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) { if (!ox && !oy) continue; if (!aguaEm(x + ox, y + oy)) { const w = 1 / (ox * ox + oy * oy); dx += ox * w; dy += oy * w; } } const L = Math.hypot(dx, dy); return L > 0 ? [dx / L, dy / L] : null; }
let AGUA_PRAIA = null;
function aguaPraiaDe(i) { if (!AGUA_PRAIA) AGUA_PRAIA = new Map(); let v = AGUA_PRAIA.get(i); if (v === undefined) { v = aguaPraia(i % MAP_W, Math.floor(i / MAP_W)); AGUA_PRAIA.set(i, v); } return v; }

/* ---------- fundo no raso e ondas (desenhado logo depois da água, antes do chão) ---------- */
function aguaFundo(ctx, minX, maxX, minY, maxY, now, day) { if (AGUA.off) return; const t = now / 1000, noite = day.night, nv = aguaNivel(), chuva = (typeof ATM !== 'undefined' && ATM.rain) || 0;
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) { const i = y * MAP_W + x; if (WORLD.ground[i] !== T.WATER) continue; const dep = DEPTH[i], p = iso(x, y), rio = WORLD.river[i];
    /* areia e pedrinhas no fundo do raso */
    if (dep === 0) { softDab(ctx, p.sx + (hash2(x, y, 301) - 0.5) * 20, p.sy + (hash2(x, y, 302) - 0.5) * 8, 24, noite ? '#3a4a44' : '#b8a882', noite ? 0.08 : 0.2);   /* areia clara no fundo */
      for (let k = 0; k < 4; k++) { const h = hash2(x, y, 300 + k); if (h > 0.6) continue; const ox2 = (hash2(x, y, 310 + k) - 0.5) * 44, oy2 = (hash2(x, y, 320 + k) - 0.5) * 18, r = 0.9 + h * 2.2; ctx.globalAlpha = noite ? 0.14 : 0.3; ctx.fillStyle = AGUA_COR.pedra[Math.floor(hash2(x, y, 330 + k) * 3)]; ctx.beginPath(); ctx.ellipse(p.sx + ox2, p.sy + oy2, r, r * 0.55, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }   /* pedrinhas */
    else if (dep === 1 && hash2(x, y, 340) < 0.4) softDab(ctx, p.sx + (hash2(x, y, 341) - 0.5) * 30, p.sy, 14, noite ? '#2a3a3a' : '#5a7a6a', 0.12);
    /* chuva: círculos abrindo */
    if (chuva > 0.15 && hash2(x, y, 360) < chuva * 0.9) { for (let k = 0; k < 2; k++) { const ph = ((t * 1.3) + hash2(x, y, 370 + k) * 7) % 1, rx = (hash2(x, y, 380 + k) - 0.5) * 40, ry = (hash2(x, y, 390 + k) - 0.5) * 18;
        ctx.strokeStyle = 'rgba(220,232,240,' + ((1 - ph) * 0.4).toFixed(3) + ')'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(p.sx + rx, p.sy + ry, 1 + ph * 7, (1 + ph * 7) * 0.45, 0, 0, 7); ctx.stroke(); } } } }

/* ---------- reflexo ---------- */
let AGUA_CAM = null, AGUA_ENT = null;
function aguaCamada(w, h) { if (!AGUA_CAM) AGUA_CAM = document.createElement('canvas'); if (AGUA_CAM.width !== w || AGUA_CAM.height !== h) { AGUA_CAM.width = w; AGUA_CAM.height = h; } return AGUA_CAM; }
/* tem água logo abaixo (na tela) desta casa? */
function aguaAbaixo(x, y) { if (typeof BALE !== 'undefined' && x >= BALE.x0 && BALE.tab.has(y * MAP_W + x)) return false; /* o casco da Viúva fica na frente (v1.421) */ for (let r = 1; r <= AGUA.raioRefl; r++) if (aguaEm(x + r, y + r) || aguaEm(x + r, y + r - 1) || aguaEm(x + r - 1, y + r)) return true; return aguaEm(x, y); }
/* linha da água abaixo desta casa (na tela): o reflexo espelha ali, não nos pés (o pedaço de areia entre os dois fica sem reflexo, como na vida) */
function aguaLinha(x, y) { if (aguaEm(x, y)) return iso(x, y).sy; for (let r = 1; r <= AGUA.raioRefl + 1; r++) for (const [a, b] of [[r, r], [r, r - 1], [r - 1, r]]) if (aguaEm(x + a, y + b)) return iso(x + a, y + b).sy - HTH * 0.9; return null; }
const AGUA_CX = [0, 0, 0, 0];   /* caixa da tela onde há reflexo: só ela é limpa e desenhada */
function aguaRefletir(X, img, ax, ay, w, h, sx, sy, ym) { const f = AGUA.reflY, B = AGUA_CX, ya = ym * (1 + f) - f * (sy - ay + h), yb = ym * (1 + f) - f * (sy - ay); if (sx - ax < B[0]) B[0] = sx - ax; if (sx - ax + w > B[2]) B[2] = sx - ax + w; if (ya < B[1]) B[1] = ya; if (yb > B[3]) B[3] = yb; X.save(); X.translate(0, ym * (1 + f)); X.scale(1, -f); X.drawImage(img, sx - ax, sy - ay, w, h); X.restore(); }
function aguaReflexo(ctx, minX, maxX, minY, maxY, now, day) { if (AGUA.off || aguaNivel() < AGUA.nivelRefl || !G.started || !G.view || (G.me && (G.me.fl || 0))) return; const M = ctx.getTransform(), k = M.a || 1, W = Math.ceil(ctx.canvas.width / k), H = Math.ceil(ctx.canvas.height / k), ox = G.view.ox, oy = G.view.oy;
  let tem = false; for (let y = minY; y <= maxY && !tem; y++) for (let x = minX; x <= maxX; x++) if (WORLD.ground[y * MAP_W + x] === T.WATER) { tem = true; break; } if (!tem) return;
  const C = aguaCamada(W, H), X = C.getContext('2d'); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.translate(ox, oy); X.imageSmoothingEnabled = true; let n = 0; const B = AGUA_CX; B[0] = B[1] = 1e9; B[2] = B[3] = -1e9;
  /* árvores, pedras, juncos, cercas na beira */
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) { const i = y * MAP_W + x, o = WORLD.obj[i]; if (o === O.NONE || FLAT.has(o) || WORLD.bld[i] >= 0 || WORLD.ground[i] === T.CLIFF || !aguaAbaixo(x, y)) continue; let s = null; try { s = seasonTint(objSprite(o, x, y), o); } catch (e) { } if (!s || !s.c) continue; const p = iso(x, y), ym = aguaLinha(x, y); if (ym == null) continue; aguaRefletir(X, s.c, s.ax, s.ay, s.w, s.h, p.sx, p.sy, Math.max(ym, p.sy)); n++; }
  /* pessoas e bichos */
  if (!AGUA_ENT) { AGUA_ENT = document.createElement('canvas'); AGUA_ENT.width = 200; AGUA_ENT.height = 220; } const E = AGUA_ENT, EX = E.getContext('2d');
  const gente = []; for (const L of [G.players, G.npcs, G.monsters]) for (const id in L || {}) { const e = L[id]; if (!e || e.dead || e.npDead || (e.fl || 0) || e.visible === false || e.rx == null) continue; const tx = Math.round(e.rx), ty = Math.round(e.ry); if (tx < minX || tx > maxX || ty < minY || ty > maxY || !aguaAbaixo(tx, ty)) continue; gente.push([L === G.monsters ? 1 : 0, e]); }
  for (const [mon, e] of gente.slice(0, 14)) { try { EX.setTransform(1, 0, 0, 1, 0, 0); EX.clearRect(0, 0, E.width, E.height); if (mon) drawMonsterEntity(EX, e, 100, 200, now); else drawHeroEntity(EX, e, 100, 200, now); const p = iso(e.rx, e.ry), ym = aguaLinha(Math.round(e.rx), Math.round(e.ry)); if (ym == null) continue; aguaRefletir(X, E, 100, 200, E.width, E.height, p.sx, p.sy, Math.max(ym, p.sy)); n++; } catch (er) { } }
  if (!n) return;
  /* escurece e azula o reflexo, depois desenha em faixas que ondulam */
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'source-atop'; X.fillStyle = day.night ? 'rgba(8,18,30,0.5)' : 'rgba(20,52,64,0.3)'; const bx0 = Math.max(0, Math.floor(B[0] + ox) - 4), bx1 = Math.min(W, Math.ceil(B[2] + ox) + 4), by0 = Math.max(0, Math.floor(B[1] + oy) - 2), by1 = Math.min(H, Math.ceil(B[3] + oy) + 2); if (bx1 <= bx0 || by1 <= by0) return; X.fillRect(bx0, by0, bx1 - bx0, by1 - by0); X.globalCompositeOperation = 'source-over';
  const t = now / 1000, f = AGUA.faixa; ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = day.night ? AGUA.reflA * 0.6 : AGUA.reflA;
  for (let y = Math.floor(by0 / f) * f; y < by1; y += f) { const dx = Math.sin(y / 9 + t * 2.1) * 1.4 + Math.sin(y / 23 - t * 1.3) * 0.8; ctx.drawImage(C, bx0, y, bx1 - bx0, f, bx0 + dx, y, bx1 - bx0, f); }
  ctx.restore(); }

/* ---------- margem molhada (depois do chão) ---------- */
function aguaMargem(ctx, ox, oy, now) { if (AGUA.off || !G.view) return; const k = ctx.getTransform().a || 1, W = ctx.canvas.width / k, H = ctx.canvas.height / k;
  const cs = [unIso(-ox, -oy - 40), unIso(W - ox, -oy - 40), unIso(-ox, H - oy + 60), unIso(W - ox, H - oy + 60)], x0 = Math.max(1, Math.floor(Math.min(...cs.map(q => q.x)))), x1 = Math.min(MAP_W - 2, Math.ceil(Math.max(...cs.map(q => q.x)))), y0 = Math.max(1, Math.floor(Math.min(...cs.map(q => q.y)))), y1 = Math.min(MAP_H - 2, Math.ceil(Math.max(...cs.map(q => q.y))));
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * MAP_W + x, g = WORLD.ground[i]; if (g === T.WATER || g === T.CLIFF || g === T.BRIDGE || WORLD.bld[i] >= 0) continue; let n = 0, ax = 0, ay = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (aguaEm(x + dx, y + dy)) { n++; ax += dx; ay += dy; } if (!n) continue;
    const p = iso(x + ax * 0.32, y + ay * 0.32); softDab(ctx, p.sx + ox, p.sy + oy, 26, '#7a6a58', 0.5); }
  ctx.restore();
  if (aguaNivel() >= AGUA.nivelOnda) aguaOndas(ctx, ox, oy, now, x0, x1, y0, y1); }
/* ondas do mar e do lago (depois do chão: a areia da praia cobre as primeiras casas de água, e a onda quebra por cima dela, como na vida) */
const AGUA_RIS = []; for (let k = 0; k < 18; k++) AGUA_RIS.push([]);
function aguaOndas(ctx, ox, oy, now, x0, x1, y0, y1) { const t = now / 1000, noite = typeof dayInfo === 'function' && dayInfo().night; for (let k = 0; k < 18; k++) AGUA_RIS[k].length = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * MAP_W + x; if (WORLD.ground[i] !== T.WATER || WORLD.river[i]) continue; const dep = DEPTH[i]; if (dep > 2) continue; const P = aguaPraiaDe(i); if (!P || hash2(x, y, 351) < 0.35) continue;
    const p = iso(x, y), sx = p.sx + ox, sy = p.sy + oy, ph = ((t / AGUA.onda) + hash2(x, y, 350) * 0.12 + (2 - dep) * 0.33) % 1, dx = (P[0] - P[1]) * HTW, dy = (P[0] + P[1]) * HTH, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const tx0 = (-P[1] - P[0]) * HTW, ty0 = (-P[1] + P[0]) * HTH, TL = Math.hypot(tx0, ty0) || 1, tx = tx0 / TL, ty = ty0 / TL;   /* a crista acompanha a linha da praia (a tangente no chão, levada para a tela) */
    const a = Math.sin(ph * Math.PI) * (noite ? 0.16 : 0.32) * (1 - dep * 0.25), cx = sx + ux * (ph - 0.5) * 24 + tx * (hash2(x, y, 352) - 0.5) * 16, cy = sy + uy * (ph - 0.5) * 24 + ty * (hash2(x, y, 352) - 0.5) * 16, w = 9 + hash2(x, y, 353) * 12;
    const bk = Math.min(8, Math.round(a * 25)); if (bk > 0) AGUA_RIS[(dep === 0 ? 0 : 9) + bk].push(cx - tx * w, cy - ty * w, cx + ux * 3, cy + uy * 3, cx + tx * w, cy + ty * w);
    if (dep === 0 && ph > 0.6) softDab(ctx, sx + ux * (10 + (ph - 0.6) * 30), sy + uy * (10 + (ph - 0.6) * 30), 9 + (ph - 0.6) * 26, '#f8fbf8', (1 - ph) * (noite ? 0.6 : 1.3)); }   /* a espuma sobe na areia e volta */
  for (let b = 0; b < 18; b++) { const L = AGUA_RIS[b]; if (!L.length) continue; ctx.strokeStyle = 'rgba(240,248,244,' + ((b % 9) / 25) + ')'; ctx.lineWidth = b < 9 ? 1.7 : 1.2; ctx.beginPath(); for (let k = 0; k < L.length; k += 6) { ctx.moveTo(L[k], L[k + 1]); ctx.quadraticCurveTo(L[k + 2], L[k + 3], L[k + 4], L[k + 5]); } ctx.stroke(); } }

/* ---------- ligações ---------- */
if (typeof Nae !== 'undefined' && typeof drawWaterDetail === 'function') Nae.gancho('drawWaterDetail', 'agua.etapa1', function (next, ctx, minX, maxX, minY, maxY, now, day) { try { aguaFundo(ctx, minX, maxX, minY, maxY, now, day); } catch (e) { } const r = next(ctx, minX, maxX, minY, maxY, now, day); try { aguaReflexo(ctx, minX, maxX, minY, maxY, now, day); } catch (e) { if (!AGUA.erro) { AGUA.erro = 1; console.warn('agua', e); } } return r; }, 7800);
if (typeof Nae !== 'undefined' && typeof natPegDraw === 'function') Nae.gancho('natPegDraw', 'agua.margem', function (next, ctx, ox, oy, now) { try { aguaMargem(ctx, ox, oy, now); } catch (e) { } return next(ctx, ox, oy, now); }, 7800);
