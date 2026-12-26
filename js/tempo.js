/* ============================================================
   TEMPO POR LUGAR (lista 31, etapa 6D, v1.315.0) — só no cliente, só aparência.
   · Neblina nos vales: de manhã cedo, bancos de névoa baixa deslizam sobre os rios, os lagos e as margens.
   · Poças: a chuva enche poças na terra, nas ruas e no campo; elas refletem o céu e quem passa, pingam enquanto
     chove e secam devagar depois que a chuva para.
   · Serra: perto dos picos o vento é mais forte e cai neve fina o ano todo (a chuva vira neve lá em cima).
   · Arco-íris: quando a chuva passa de dia, aparece por cerca de um minuto e some.
   ============================================================ */
const TPL = { enche: 45, seca: 200, raio: 14, pocaA: 0.085, arcoMs: 75000, alto: 0, vale: 0, mol: 0, arco: 0, t: 0, K: '', A: 0, V: 0, pico: 0 };
/* quanto do entorno é pico (penhasco alto) e quanto é água: amostra de 4 em 4 casas, refeita só quando a câmera anda */
function tplLugar(x, y) { const xi = Math.round(x / 3) * 3, yi = Math.round(y / 3) * 3, K = xi + ',' + yi; if (TPL.K === K) return; TPL.K = K; let n = 0, a = 0, v = 0;
  for (let dy = -TPL.raio; dy <= TPL.raio; dy += 2) for (let dx = -TPL.raio; dx <= TPL.raio; dx += 2) { if (!inBounds(xi + dx, yi + dy)) continue; n++; const i = (yi + dy) * MAP_W + xi + dx; if (WORLD.ground[i] === T.WATER) v++; else if (WORLD.ground[i] === T.CLIFF && WORLD.zone[i] === Z.MOUNT && WORLD.height[i] >= 4) a++; }
  TPL.A = n ? Math.min(1, a / n * 2.6) : 0; TPL.V = n ? Math.min(1, v / n * 5) : 0; }
/* chuva natural num instante (a mesma conta do weatherNow): serve para quem entra no jogo logo depois da chuva achar as poças cheias */
function tplChuvaEm(t) { return clamp((Math.sin(t / 260) + Math.sin(t / 97) * 0.4 - 0.75) * 2.2, 0, 1); }
function tplMolha(m, rain, s, seca) { return clamp(rain > 0.12 ? m + rain * s / TPL.enche : m - s / (TPL.seca * (seca || 1)), 0, 1); }
function tplComeca() { const t = Date.now() / 1000; let m = 0; if (typeof WT === 'undefined' || WT.rain == null) for (let k = 300; k > 0; k -= 5) m = tplMolha(m, tplChuvaEm(t - k), 5); TPL.mol = m; }
function tplAnda(x, y, dt) { const agora = Date.now(), s = Math.min(2, dt / 1000); if (!TPL.t) tplComeca(); TPL.t = agora; tplLugar(x, y); const k = Math.min(1, dt * 0.0012);
  TPL.alto += (TPL.A - TPL.alto) * k; TPL.vale += (TPL.V - TPL.vale) * k;
  const ch = typeof WT !== 'undefined' && WT.cRain != null ? WT.cRain : ATM.rain; TPL.mol = tplMolha(TPL.mol, ch, s, typeof seasonNow === 'function' && seasonNow().k === 'summer' ? 0.7 : 1);
  if (ch > 0.35) TPL.choveu = agora; if (ch < 0.15 && TPL.choveu && TPL.mol > 0.25) { TPL.arco = agora + TPL.arcoMs; TPL.choveu = 0; }
  if (TPL.alto > 0.02) { const al = TPL.alto; ATM.snow = Math.max(ATM.snow, al * (0.5 + 0.5 * ch)); ATM.rain *= 1 - al * Math.min(1, k * 6); } }
/* força do arco-íris agora: sobe em 8 s, some nos últimos 20 s; só de dia, com sol e sem chuva */
function tplArcoA(now, day, rain) { const f = TPL.arco - now; if (f <= 0 || !day || day.night) return 0; return clamp((TPL.arcoMs - f) / 8000, 0, 1) * clamp(f / 20000, 0, 1) * clamp(1 - (day.dark || 0) * 2, 0, 1) * (1 - Math.min(1, rain * 3)); }
/* ---------- poças ---------- */
function tplPoca(x, y) { if (!inBounds(x, y)) return 0; const i = y * MAP_W + x, g = WORLD.ground[i]; if (WORLD.bld[i] >= 0) return 0; const r = WORLD.rdir && WORLD.rdir[i];
  const p = g === T.DIRT ? 1 : g === T.COBBLE ? 0.55 : g === T.STONE ? 0.5 : g === T.DEAD ? 0.7 : g === T.SWAMP ? 1.2 : g === T.GRASS ? 0.35 : 0; if (!p) return 0; const o = WORLD.obj[i]; if (o !== O.NONE && !FLAT.has(o) && o !== O.TALLGRASS) return 0;
  const h = hash2(x, y, 1511); return h < TPL.pocaA * p * (r ? 1.25 : 1) ? 0.35 + Math.pow(hash2(x, y, 1512), 1.6) * 0.95 : 0; }
function tplForma(ctx, x, y, cx, cy, r) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = hash2(x, y, 1520 + k) * 6.28, d = k ? r * (0.45 + hash2(x, y, 1526 + k) * 0.5) : 0, q = k ? 0.24 + hash2(x, y, 1533 + k) * 0.34 : 0.66; ctx.moveTo(cx + Math.cos(a) * d + r * q, cy + Math.sin(a) * d * 0.5); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.5, r * q, r * q * 0.46, 0, 0, 6.2832); } }
let TPL_ENT = null;
function tplTela(ctx, ox, oy, folga) { const k = ctx.getTransform().a || 1, W = ctx.canvas.width / k, H = ctx.canvas.height / k, c = [unIso(-ox, -oy - folga), unIso(W - ox, -oy - folga), unIso(-ox, H - oy + folga), unIso(W - ox, H - oy + folga)];
  return { W, H, x0: Math.max(1, Math.floor(Math.min(...c.map(q => q.x)))), x1: Math.min(MAP_W - 2, Math.ceil(Math.max(...c.map(q => q.x)))), y0: Math.max(1, Math.floor(Math.min(...c.map(q => q.y)))), y1: Math.min(MAP_H - 2, Math.ceil(Math.max(...c.map(q => q.y)))) }; }
/* v1.416: cada poça (terra molhada, água, reflexo das coisas paradas, brilho e borda) é pintada uma vez numa imagem e carimbada; só o reflexo de quem passa é feito na hora */
const TPL_SPR = new Map(); let TPL_ENT_E = null, TPL_ENT_T = -1;
function tplPocaSpr(x, y, cx, cy, r, cheia, pal, nv, ox, oy, k, now) { const key = y * MAP_W + x; let S = TPL_SPR.get(key);
  if (S && S.r === r && S.pal === pal && S.nv === nv && S.k === k && now - S.t < 20000 && now >= S.t) return S;
  if (!S && TPL_SPR.size > 260) TPL_SPR.clear();
  const hw = Math.ceil(r * 1.85) + 3, hh = Math.ceil(r * 0.95) + 3, c = (S && S.c) || document.createElement('canvas'); c.width = Math.ceil(hw * 2 * k); c.height = Math.ceil(hh * 2 * k);
  const X = c.getContext('2d'), noite = pal === 0; X.setTransform(k, 0, 0, k, k * (hw - cx), k * (hh - cy)); X.imageSmoothingEnabled = true;
  X.save(); X.globalAlpha = 0.4 * Math.min(1, cheia * 2); X.fillStyle = '#2c2218'; tplForma(X, x, y, cx, cy + 0.6, r * 1.13); X.fill();   /* terra encharcada em volta */
  tplForma(X, x, y, cx, cy, r); X.clip(); X.globalAlpha = noite ? 0.6 : 0.66; const gr = X.createLinearGradient(cx, cy - r * 0.5, cx, cy + r * 0.5);
  if (noite) { gr.addColorStop(0, '#1a2636'); gr.addColorStop(1, '#26384c'); } else if (pal === 1) { gr.addColorStop(0, '#8a7a72'); gr.addColorStop(1, '#d8b48a'); } else { gr.addColorStop(0, pal === 2 ? '#4a5052' : '#4c5f68'); gr.addColorStop(0.6, pal === 2 ? '#6a7478' : '#7d98a4'); gr.addColorStop(1, pal === 2 ? '#848e92' : '#a6c0cc'); }
  X.fillStyle = gr; X.fillRect(cx - r * 2, cy - r, r * 4, r * 2);
  if (nv >= 3) { X.globalAlpha = noite ? 0.35 : 0.62; for (const [a, b] of [[-1, -1], [-1, 0], [0, -1], [-2, -2]]) { if (!inBounds(x + a, y + b)) continue; const o = WORLD.obj[(y + b) * MAP_W + x + a]; if (o === O.NONE || FLAT.has(o) || WORLD.bld[(y + b) * MAP_W + x + a] >= 0) continue; let sp = null; try { sp = seasonTint(objSprite(o, x + a, y + b), o); } catch (e) { } if (!sp || !sp.c) continue; const q = iso(x + a, y + b); X.save(); X.translate(0, (q.sy + oy) * 2); X.scale(1, -1); X.drawImage(sp.c, q.sx + ox - sp.ax, q.sy + oy - sp.ay, sp.w, sp.h); X.restore(); } }
  X.globalAlpha = noite ? 0.08 : 0.2; X.fillStyle = '#f4fafc'; X.beginPath(); X.ellipse(cx - r * 0.3, cy - r * 0.14, r * 0.34, r * 0.06, -0.1, 0, 6.2832); X.fill();
  X.globalAlpha = 0.35; X.strokeStyle = '#1e1810'; X.lineWidth = 1.6; X.beginPath(); X.ellipse(cx, cy - 0.8, r * 0.66, r * 0.3, 0, 3.3, 6.1); X.stroke(); X.restore();
  S = { c, r, pal, nv, k, t: now, hw, hh, w: c.width / k, h: c.height / k }; TPL_SPR.set(key, S); return S; }
function tplPocas(ctx, ox, oy, now) { if (TPL.mol < 0.06 || (typeof NAT_EST !== 'undefined' && NAT_EST.snow > 0.4)) return 0; const V = tplTela(ctx, ox, oy, 20), nv = typeof qLevelNow === 'function' ? qLevelNow() : 4, day = dayInfo(), noite = day.night, g = day.gold || 0, chuva = ATM.rain || 0, t = now / 1000, k = Math.min(2, Math.max(1, Math.round((ctx.getTransform().a || 1) * 4) / 4)), pal = noite ? 0 : g > 0.2 ? 1 : chuva > 0.3 ? 2 : 3; let n = 0, refl = nv >= 5 ? 18 : 10;
  const gente = []; if (nv >= 2) for (const L of [G.players, G.npcs, G.monsters]) for (const id in L || {}) { const e = L[id]; if (!e || e.dead || e.npDead || (e.fl || 0) || e.visible === false || e.rx == null) continue; const p = iso(e.rx, e.ry), ex = p.sx + ox, ey = p.sy + oy; if (ex < -60 || ex > V.W + 60 || ey < -40 || ey > V.H + 100) continue; gente.push([L === G.monsters ? 1 : 0, e, ex, ey]); }
  ctx.save(); ctx.imageSmoothingEnabled = true;
  for (let y = V.y0; y <= V.y1; y++) for (let x = V.x0; x <= V.x1; x++) { const f = tplPoca(x, y); if (!f) continue; const p = iso(x, y), cx = p.sx + ox + (hash2(x, y, 1513) - 0.5) * 18, cy = p.sy + oy + (hash2(x, y, 1514) - 0.5) * 8; if (cx < -40 || cy < -30 || cx > V.W + 40 || cy > V.H + 30) continue;
    const cheia = clamp((TPL.mol - (1 - f) * 0.3) * 1.4, 0, 1), r = Math.round(26 * f * Math.sqrt(cheia) * 2) / 2; if (r < 3) continue; n++;
    let S = null; try { S = tplPocaSpr(x, y, cx, cy, r, cheia, pal, nv, ox, oy, k, now); } catch (e) { } if (!S) continue;
    ctx.globalAlpha = 1; ctx.drawImage(S.c, cx - S.hw, cy - S.hh, S.w, S.h);
    if (nv >= 2 && refl > 0) { let aberto = false;
      for (const [mon, e, ex, ey] of gente) { if (Math.abs(ex - cx) > r + 14 || ey > cy + r * 0.5 || cy - ey > 62) continue; if (refl-- <= 0) break; if (!TPL_ENT) { TPL_ENT = document.createElement('canvas'); TPL_ENT.width = 500; TPL_ENT.height = 550; } const E = TPL_ENT, X = E.getContext('2d'); try { if (TPL_ENT_E !== e || TPL_ENT_T !== now) { TPL_ENT_E = null; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, 500, 550); X.setTransform(2.5, 0, 0, 2.5, 0, 0); if (mon) drawMonsterEntity(X, e, 100, 200, now); else drawHeroEntity(X, e, 100, 200, now); TPL_ENT_E = e; TPL_ENT_T = now; }
          if (!aberto) { aberto = true; ctx.save(); tplForma(ctx, x, y, cx, cy, r); ctx.clip(); ctx.globalAlpha = noite ? 0.35 : 0.62; }
          ctx.save(); ctx.translate(0, ey * 2); ctx.scale(1, -1); ctx.drawImage(E, ex - 100, ey - 200, 200, 220); ctx.restore(); } catch (er) { } }
      if (aberto) ctx.restore(); }
    if (chuva > 0.12) { const m = Math.min(1, r / 14); ctx.strokeStyle = '#e8f0f4'; ctx.lineWidth = 0.7; for (let q = 0; q < 2; q++) { const ph = (t * 1.5 + hash2(x, y, 1540 + q) * 5) % 1; ctx.globalAlpha = (1 - ph) * 0.6; ctx.beginPath(); ctx.ellipse(cx + (hash2(x, y, 1550 + q) - 0.5) * r * 0.8, cy + (hash2(x, y, 1560 + q) - 0.5) * r * 0.3, (1 + ph * 6) * m, (1 + ph * 6) * 0.45 * m, 0, 0, 6.2832); ctx.stroke(); } } }
  ctx.restore();
  return n; }
/* ---------- neblina baixa nos vales ---------- */
let TPL_NEV = null;
function tplNevoaTex() { if (TPL_NEV) return TPL_NEV; const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'), R = rng(5151); for (let k = 0; k < 16; k++) softDab(x, 50 + R() * 156, 34 + R() * 28, 18 + R() * 24, '#ffffff', 0.16 + R() * 0.14); return (TPL_NEV = c); }
function tplNevoa(ctx, W0, H0, now, day) { const m = (CEU.morn || 0) * (1 - Math.min(1, (ATM.rain || 0) * 2)); if (m < 0.04 || TPL.vale < 0.02 || !G.view) return 0; const M = SCALE, ox = G.view.ox, oy = G.view.oy, C = tplNevoaTex(); let n = 0;
  const a = unIso(-ox, -oy), b = unIso(W0 / M - ox, -oy), c = unIso(-ox, H0 / M - oy), d = unIso(W0 / M - ox, H0 / M - oy), q = [a, b, c, d], x0 = Math.max(1, Math.floor(Math.min(...q.map(v => v.x))) - 2), x1 = Math.min(MAP_W - 2, Math.ceil(Math.max(...q.map(v => v.x))) + 2), y0 = Math.max(1, Math.floor(Math.min(...q.map(v => v.y))) - 2), y1 = Math.min(MAP_H - 2, Math.ceil(Math.max(...q.map(v => v.y))) + 2);
  ctx.save(); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (WORLD.ground[y * MAP_W + x] !== T.WATER || hash2(x, y, 1570) > 0.3) continue; const p = iso(x, y), h = hash2(x, y, 1571), dx = Math.sin(now / 9000 + h * 20) * 26, sc = 0.75 + h * 0.6, w = 150 * sc, hh = 52 * sc, sx = (p.sx + ox + dx) * M, sy = (p.sy + oy - 8) * M; if (sx < -w * M || sy < -hh * M || sx > W0 + w * M || sy > H0 + hh * M) continue; n++;
    ctx.globalAlpha = m * (0.3 + 0.2 * Math.sin(now / 5200 + h * 30)); ctx.drawImage(C, sx - w * M / 2, sy - hh * M / 2, w * M, hh * M); } ctx.restore(); return n; }
/* ---------- arco-íris ---------- */
function tplArco(ctx, W, H, al) { const cx = W * 0.56, cy = H * 1.02, R = Math.min(W * 0.62, H * 0.98), L = R * 0.11, gr = ctx.createRadialGradient(cx, cy, R - L, cx, cy, R), C = ['120,80,200', '70,110,230', '60,180,170', '110,210,90', '240,225,80', '250,150,60', '235,70,60'];
  gr.addColorStop(0, 'rgba(120,80,200,0)'); C.forEach((c, k) => gr.addColorStop(0.14 + k * 0.12, `rgba(${c},${(0.24 * al).toFixed(3)})`)); gr.addColorStop(1, 'rgba(235,70,60,0)');
  const A = tplArco.c || (tplArco.c = document.createElement('canvas')); A.width = Math.max(1, Math.round(W / 2)); A.height = Math.max(1, Math.round(H / 2)); const X = A.getContext('2d'); X.setTransform(0.5, 0, 0, 0.5, 0, 0); X.fillStyle = gr; X.fillRect(0, 0, W, H);
  const f = X.createLinearGradient(0, cy - R, 0, cy - R * 0.1); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(0.55, 'rgba(0,0,0,0.45)'); f.addColorStop(1, 'rgba(0,0,0,1)'); X.globalCompositeOperation = 'destination-out'; X.fillStyle = f; X.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingEnabled = true; ctx.drawImage(A, 0, 0, W, H); ctx.restore(); }
/* ---------- ligações ---------- */
if (typeof Nae !== 'undefined' && typeof drawAtmosphere === 'function') {
  const erro = e => { if (!TPL.erro) { TPL.erro = 1; console.warn('tempo', e); } };
  Nae.gancho('ventoUpdate', 'tempo.serra', function (next, rain) { const r = next(rain); if (VENTO.on && !window.ventoForce && TPL.alto > 0.02) { VENTO.s = Math.min(1, VENTO.s * (1 + 0.6 * TPL.alto) + 0.16 * TPL.alto); VENTO.nome = VENTO.s < 0.36 ? 'calmo' : VENTO.s < 0.74 ? 'ventoso' : 'tempestade'; } return r; }, 7810);
  Nae.gancho('updateAtmosphere', 'tempo.lugar', function (next, x, y, dt) { const r = next(x, y, dt); try { if (!window.tempoOff) tplAnda(x, y, dt); } catch (e) { erro(e); } return r; }, 7810);
  Nae.gancho('natPegDraw', 'tempo.pocas', function (next, ctx, ox, oy, now) { try { if (!window.tempoOff && G.me && !(G.me.fl || 0) && !G.cellarDark && (typeof qLevelNow !== 'function' || qLevelNow() >= 1)) tplPocas(ctx, ox, oy, now); } catch (e) { erro(e); } return next(ctx, ox, oy, now); }, 7805);
  Nae.gancho('drawAtmosphere', 'tempo.ceu', function (next, ctx, W, H, now, day, cam) { const fora = !window.tempoOff && G.me && !(G.me.fl || 0); try { if (fora) tplNevoa(ctx, W, H, now, day); } catch (e) { erro(e); } const r = next(ctx, W, H, now, day, cam); try { const a = fora ? tplArcoA(Date.now(), day, ATM.rain || 0) : 0; if (a > 0.01) tplArco(ctx, W, H, a); } catch (e) { erro(e); } return r; }, 7810);
}
