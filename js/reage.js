/* ============================================================
   NATUREZA QUE REAGE (lista 31, v1.306.0) — só no cliente, só aparência.
   · Plantas: capim alto, arbustos, juncos, samambaias e trigo balançam quando alguém (você, NPC, bicho, cavalo)
     passa por cima ou encosta; soltam folhas e pétalas de vez em quando.
   · Pássaros pousados: bandinhos ciscando na grama de dia; quando alguém chega perto, levantam voo e somem.
   · Sapos na beira d'água (fora do inverno): quando alguém chega perto, pulam na água com um respingo.
   · Borboletas fogem de quem se aproxima.
   · Trilhas: onde muita gente pisa a grama, aparece terra batida (vai sumindo devagar se ninguém passa).
     Fica guardado neste navegador.
   ============================================================ */
const REAGE = { curva: 1.0, folhas: 0.12, aves: 7, sapos: 5, sustoAve: 2.6, sustoSapo: 2.0, sustoBorb: 30, trilhaMin: 14, trilhaMax: 60, guarda: 60000, decai: 0.985 };
const REAGE_CURVA = typeof O !== 'undefined' ? new Set([O.TALLGRASS, O.BUSH, O.REEDS, O.FERN, O.WHEAT, O.WHEATSPROUT, O.FLOWER, O.HERB, O.BERRY].filter(v => v != null)) : new Set();
const REAGE_PETALA = typeof O !== 'undefined' ? new Set([O.FLOWER, O.BUSH, O.BERRY].filter(v => v != null)) : new Set();
const RGE = { ult: new Map(), aves: [], sapos: [], voando: [], trilha: null, trilhaT: 0, chave: null };
function rgNivel() { return typeof qLevelNow === 'function' ? qLevelNow() : 4; }
const RG_CACHE = { t: -1, L: null };
function rgGente() { const tq = typeof performance !== 'undefined' ? performance.now() : 0; if (RG_CACHE.L && tq && tq - RG_CACHE.t < 14 && tq >= RG_CACHE.t) return RG_CACHE.L; const L = rgGente0(); RG_CACHE.t = tq; RG_CACHE.L = L; return L; }
function rgGente0() { const L = []; for (const M of [G.players, G.npcs, G.monsters]) for (const id in M || {}) { const e = M[id]; if (!e || e.dead || e.npDead || (e.fl || 0) || e.rx == null || e.visible === false) continue; L.push(e); } return L; }
function rgVerao() { const k = typeof natEst === 'function' ? natEst() : 'summer'; return k !== 'winter'; }

/* ---------- plantas e trilhas: quem anda mexe no que pisa ---------- */
function rgPisadas(now) { const gente = rgGente(), shk = G.objShake = G.objShake || {};
  for (const e of gente) { const k = e.id || e.name, ant = RGE.ult.get(k), tx = Math.round(e.rx), ty = Math.round(e.ry); RGE.ult.set(k, [e.rx, e.ry, tx, ty]); if (!ant) continue;
    const mov = Math.hypot(e.rx - ant[0], e.ry - ant[1]); if (mov < 0.004) continue;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) { const x = tx + dx, y = ty + dy; if (!inBounds(x, y)) continue; const i = y * MAP_W + x, o = WORLD.obj[i]; if (!REAGE_CURVA.has(o)) continue; const perto = Math.hypot(e.rx - x, e.ry - y); if (perto > 0.9) continue;
      if (!(shk[i] > now + 150)) shk[i] = now + 450 * REAGE.curva;
      if (Math.random() < REAGE.folhas * (REAGE_PETALA.has(o) ? 1.5 : 0.6) && typeof spawnPart === 'function') { const p = iso(x, y); spawnPart('leaf', p.sx + (Math.random() - 0.5) * 18, p.sy - 10 - Math.random() * 10, { color: REAGE_PETALA.has(o) ? ['#f2bcd0', '#f4e070', '#f0f0e8', '#e89ab0'][Math.floor(Math.random() * 4)] : '#7aa04a', life: 1800 }); } }
    if (ant[2] !== tx || ant[3] !== ty) rgPasso(tx, ty); }
  if (RGE.ult.size > 600) RGE.ult.clear(); }
function rgTrilhaChave() { try { return 'nae-trilhas-' + (typeof worldKey === 'function' ? worldKey() : (G.worldId || 'mundo')); } catch (e) { return 'nae-trilhas'; } }
function rgTrilhaCarrega() { RGE.chave = rgTrilhaChave(); RGE.trilha = new Map(); try { const s = localStorage.getItem(RGE.chave); if (s) for (const [i, n] of JSON.parse(s)) RGE.trilha.set(i, n); } catch (e) { } }
function rgPasso(x, y) { if (!RGE.trilha) rgTrilhaCarrega(); const i = y * MAP_W + x, g = WORLD.ground[i]; if ((g !== T.GRASS && g !== T.FOREST) || WORLD.bld[i] >= 0) return; RGE.trilha.set(i, Math.min(REAGE.trilhaMax, (RGE.trilha.get(i) || 0) + 1)); }
function rgTrilhaGuarda(now) { if (!RGE.trilha || now - RGE.trilhaT < REAGE.guarda) return; RGE.trilhaT = now; const L = []; for (const [i, n] of RGE.trilha) { const m = n * REAGE.decai; if (m >= 1) { RGE.trilha.set(i, m); L.push([i, Math.round(m * 10) / 10]); } else RGE.trilha.delete(i); } L.sort((a, b) => b[1] - a[1]); try { localStorage.setItem(RGE.chave, JSON.stringify(L.slice(0, 6000))); } catch (e) { } }
function rgTrilhaDesenha(ctx, ox, oy) { if (!RGE.trilha || !RGE.trilha.size) return; const k = ctx.getTransform().a || 1, W = ctx.canvas.width / k, H = ctx.canvas.height / k;
  /* caminho de terra batida: cada casa pisada vira um trecho, ligado às vizinhas também pisadas; 3 faixas de força */
  const nv = [[], [], []];
  for (const [i, n] of RGE.trilha) { if (n < REAGE.trilhaMin) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), p = iso(x, y), sx = p.sx + ox, sy = p.sy + oy; if (sx < -60 || sy < -40 || sx > W + 60 || sy > H + 40) continue;
    const f = Math.min(1, (n - REAGE.trilhaMin) / (REAGE.trilhaMax - REAGE.trilhaMin)), b = f < 0.34 ? 0 : f < 0.67 ? 1 : 2, jx = sx + (hash2(x, y, 401) - 0.5) * 6, jy = sy + (hash2(x, y, 402) - 0.5) * 3, viz = [];
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = RGE.trilha.get((y + dy) * MAP_W + x + dx); if (m >= REAGE.trilhaMin) { const q = iso(x + dx, y + dy); viz.push([q.sx + ox + (hash2(x + dx, y + dy, 401) - 0.5) * 6, q.sy + oy + (hash2(x + dx, y + dy, 402) - 0.5) * 3]); } }
    nv[b].push([jx, jy, viz]); }
  const cv = ctx.canvas, tr = ctx.getTransform(); RGE.cam = RGE.cam || [];
  for (let b = 0; b < 3; b++) { if (!nv[b].length) continue; let C = RGE.cam[b]; if (!C) C = RGE.cam[b] = document.createElement('canvas'); if (C.width !== cv.width || C.height !== cv.height) { C.width = cv.width; C.height = cv.height; } const X = C.getContext('2d');
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.setTransform(tr); X.lineCap = 'round'; X.lineJoin = 'round';
    for (const [w, cor] of [[34, '#5e4c3a'], [24, '#857058']]) { X.fillStyle = cor; X.strokeStyle = cor; X.beginPath(); for (const [jx, jy] of nv[b]) { X.moveTo(jx + w * 0.5, jy); X.ellipse(jx, jy, w * 0.5, w * 0.3, 0, 0, 6.2832); } X.fill();
      X.lineWidth = w * 0.55; X.beginPath(); for (const [jx, jy, viz] of nv[b]) for (const [vx, vy] of viz) { X.moveTo(jx, jy); X.lineTo(vx, vy); } X.stroke(); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = [0.3, 0.45, 0.6][b]; ctx.drawImage(C, 0, 0); ctx.restore(); } }

/* ---------- pássaros pousados e sapos ---------- */
function rgPerto(x, y, r) { for (const e of rgGente()) if (Math.hypot(e.rx - x, e.ry - y) < r) return e; return null; }
function rgNasce(now) { const me = G.me; if (!me || (me.fl || 0)) return; const day = typeof dayInfo === 'function' ? dayInfo() : { night: false };
  RGE.aves = RGE.aves.filter(a => Math.hypot(a.x - me.x, a.y - me.y) < 22); RGE.sapos = RGE.sapos.filter(s => Math.hypot(s.x - me.x, s.y - me.y) < 18);
  if (!day.night && (typeof ATM === 'undefined' || ATM.rain < 0.4) && RGE.aves.length < REAGE.aves && Math.random() < 0.04) { for (let t = 0; t < 6; t++) { const a = Math.random() * 6.28, r = 5 + Math.random() * 9, x = Math.round(me.x + Math.cos(a) * r), y = Math.round(me.y + Math.sin(a) * r); if (!inBounds(x, y)) continue; const i = y * MAP_W + x, g = WORLD.ground[i];
      if ((g === T.GRASS || g === T.DIRT || g === T.SAND) && WORLD.bld[i] < 0 && WORLD.obj[i] === O.NONE && !rgPerto(x, y, 4)) { const n = 2 + Math.floor(Math.random() * 4), cor = [['#6a5038', '#c8a888'], ['#3a3a40', '#8a8a92'], ['#8a6040', '#e0c090']][Math.floor(Math.random() * 3)]; for (let k = 0; k < n && RGE.aves.length < REAGE.aves; k++) RGE.aves.push({ x: x + (Math.random() - 0.5) * 1.4, y: y + (Math.random() - 0.5) * 1.4, cor, fase: Math.random() * 9, dir: Math.random() < 0.5 ? -1 : 1 }); break; } } }
  if (rgVerao() && RGE.sapos.length < REAGE.sapos && Math.random() < 0.03) { for (let t = 0; t < 8; t++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 8, x = Math.round(me.x + Math.cos(a) * r), y = Math.round(me.y + Math.sin(a) * r); if (!inBounds(x, y)) continue; const i = y * MAP_W + x, g = WORLD.ground[i]; if (g === T.WATER || g === T.BRIDGE || WORLD.bld[i] >= 0 || WORLD.obj[i] !== O.NONE && !REAGE_CURVA.has(WORLD.obj[i])) continue;
      let ag = null; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]) if (inBounds(x + dx, y + dy) && WORLD.ground[(y + dy) * MAP_W + x + dx] === T.WATER) { ag = [dx, dy]; break; } if (!ag || rgPerto(x, y, 3)) continue; RGE.sapos.push({ x: x + (Math.random() - 0.5) * 0.5, y: y + (Math.random() - 0.5) * 0.5, ag, fase: Math.random() * 9 }); break; } } }
function rgSustos(now) {
  for (const a of RGE.aves) { if (a.voa) continue; const e = rgPerto(a.x, a.y, REAGE.sustoAve); if (e) { const ang = Math.atan2(a.y - e.ry, a.x - e.rx) + (Math.random() - 0.5) * 0.8; a.voa = { t0: now, vx: Math.cos(ang), vy: Math.sin(ang) }; RGE.aves.filter(b => !b.voa && Math.hypot(b.x - a.x, b.y - a.y) < 2.5).forEach(b => { b.voa = { t0: now + Math.random() * 180, vx: Math.cos(ang + (Math.random() - 0.5)), vy: Math.sin(ang + (Math.random() - 0.5)) }; }); } }   /* um assusta, o bando todo voa */
  for (const s of RGE.sapos) { if (s.pulo) continue; if (rgPerto(s.x, s.y, REAGE.sustoSapo)) s.pulo = { t0: now }; }
  RGE.aves = RGE.aves.filter(a => !a.voa || now - a.voa.t0 < 2600); RGE.sapos = RGE.sapos.filter(s => !s.pulo || now - s.pulo.t0 < 1400);
  /* borboletas fogem */
  if (G.parts) { const gs = rgGente().map(e => iso(e.rx, e.ry)); for (const p of G.parts) { if (p.kind !== 'butterfly') continue; for (const g of gs) { const dx = p.x - g.sx, dy = p.y - (g.sy - 8), d = Math.hypot(dx, dy); if (d < REAGE.sustoBorb && d > 0.1) { p.vx = (p.vx || 0) * 0.7 + dx / d * 0.03; p.vy = (p.vy || 0) * 0.7 + dy / d * 0.02 - 0.01; } } } } }
/* desenho no chão: pássaros ciscando e sapos; os que voam vão por cima de tudo (depois das partículas) */
function rgAveDesenha(ctx, sx, sy, a, now, voando) { const C = a.cor; ctx.save(); ctx.translate(sx, sy); ctx.scale(a.dir * 1.8, 1.8);   /* ×1,8: legível de longe */
  if (!voando) { const bica = Math.sin(now / 180 + a.fase) > 0.6; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0, 0.5, 2.6, 0.9, 0, 0, 7); ctx.fill(); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.ellipse(0, -1.6, 2.4, 1.5, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = C[1]; ctx.beginPath(); ctx.ellipse(0.4, -1.1, 1.4, 0.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C[0]; ctx.beginPath(); ctx.arc(bica ? 2.4 : 2.0, bica ? -1.0 : -2.8, 1.05, 0, 7); ctx.fill(); ctx.fillStyle = '#d8a040'; ctx.fillRect(bica ? 3.2 : 2.9, bica ? -0.8 : -2.9, 0.9, 0.45); ctx.fillStyle = C[0]; ctx.fillRect(-3.2, -2.2, 1.2, 0.6); }
  else { const asa = Math.sin(now / 45 + a.fase); ctx.strokeStyle = C[0]; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-3, -asa * 2.2); ctx.quadraticCurveTo(-1.2, 0.4, 0, 0); ctx.quadraticCurveTo(1.2, 0.4, 3, -asa * 2.2); ctx.stroke(); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.ellipse(0, 0.3, 1.2, 0.7, 0, 0, 7); ctx.fill(); }
  ctx.restore(); }
function rgChao(ctx, ox, oy, now) {
  for (const a of RGE.aves) { if (a.voa && now >= a.voa.t0) continue; if (Math.random() < 0.004) a.dir = -a.dir; if (Math.random() < 0.01) { a.x += (Math.random() - 0.5) * 0.25; a.y += (Math.random() - 0.5) * 0.25; } const p = iso(a.x, a.y), pulinho = Math.max(0, Math.sin(now / 260 + a.fase * 3)) > 0.97 ? -1.2 : 0; rgAveDesenha(ctx, p.sx + ox, p.sy + oy + pulinho, a, now, false); }
  for (const s of RGE.sapos) { const p0 = iso(s.x, s.y); let sx = p0.sx + ox, sy = p0.sy + oy, z = 0, vis = 1;
    if (s.pulo) { const t = Math.min(1, (now - s.pulo.t0) / 520), p1 = iso(s.x + s.ag[0] * 1.1, s.y + s.ag[1] * 1.1); sx += (p1.sx - p0.sx) * t; sy += (p1.sy - p0.sy) * t; z = Math.sin(t * Math.PI) * 9; if (t >= 1) { vis = 0; const rt = (now - s.pulo.t0 - 520) / 880; if (rt < 1) { ctx.strokeStyle = 'rgba(230,240,240,' + (0.6 * (1 - rt)).toFixed(3) + ')'; ctx.lineWidth = 0.8; for (const k of [0, 0.35]) if (rt > k) { const r = 1.5 + (rt - k) * 10; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.45, 0, 0, 7); ctx.stroke(); } } } }
    if (!vis) continue; ctx.save(); ctx.translate(sx, sy); ctx.scale(1.6, 1.6); ctx.translate(-sx, -sy); const resp = 1 + Math.sin(now / 300 + s.fase) * 0.08; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(sx, sy + 0.4, 2.2, 0.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a7a34'; ctx.beginPath(); ctx.ellipse(sx, sy - 1.2 - z, 2.1, 1.3 * resp, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#6a9a4a'; ctx.beginPath(); ctx.ellipse(sx + 0.3, sy - 1.6 - z, 1.3, 0.7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1a10'; ctx.fillRect(sx + 0.8, sy - 2.5 - z, 0.6, 0.6); ctx.fillRect(sx - 1.2, sy - 2.5 - z, 0.6, 0.6); ctx.restore(); } }
function rgVoando(ctx, ox, oy, now) { for (const a of RGE.aves) { if (!a.voa || now < a.voa.t0) continue; const t = (now - a.voa.t0) / 1000, d = t * 4.2, p = iso(a.x + a.voa.vx * d, a.y + a.voa.vy * d), alt = 4 + t * t * 26 + t * 10; ctx.globalAlpha = Math.min(1, Math.max(0, 2.6 - t) / 0.8); rgAveDesenha(ctx, p.sx + ox, p.sy + oy - alt, Object.assign({}, a, { dir: a.voa.vx >= 0 ? 1 : -1 }), now, true); ctx.globalAlpha = 1; } }

/* ---------- ligações ---------- */
function rgQuadro(ctx, ox, oy, now) { if (!G.started || !G.me || (G.me.fl || 0) || G.cellarDark || window.estOff) return; const nv = rgNivel(); rgPisadas(now); rgTrilhaGuarda(now); try { rgTrilhaDesenha(ctx, ox, oy); } catch (e) { } if (nv < 1) return; rgNasce(now); rgSustos(now); rgChao(ctx, ox, oy, now); }
if (typeof Nae !== 'undefined' && typeof natPegDraw === 'function') Nae.gancho('natPegDraw', 'reage.chao', function (next, ctx, ox, oy, now) { const r = next(ctx, ox, oy, now); try { rgQuadro(ctx, ox, oy, now); } catch (e) { if (!REAGE.erro) { REAGE.erro = 1; console.warn('reage', e); } } return r; }   /* depois do chão de folhas, senão ele cobre a trilha */, 7790);
if (typeof Nae !== 'undefined' && typeof drawParticles === 'function') Nae.gancho('drawParticles', 'reage.voo', function (next, ctx, ox, oy, now, dt) { const r = next(ctx, ox, oy, now, dt); try { if (G.started && G.me && !(G.me.fl || 0)) rgVoando(ctx, ox, oy, now); } catch (e) { } return r; }, 7790);
