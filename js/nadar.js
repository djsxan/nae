/* ============================================================
   NADAR (lista 31, etapa 7.2, v1.316.0): dá para entrar nos rios, nos lagos e no mar.
   · Na beira (a primeira casa de água) a pessoa vadeia com água no joelho: mais devagar, sem gastar fôlego.
   · No fundo, nada: gasta estamina o tempo todo. Mochila pesada e armadura de metal gastam mais rápido; correr também.
   · Sem estamina, afunda: perde vida a cada segundo. Se cair, as águas levam o corpo para a margem mais próxima,
     e quem estiver por perto pode ajudar.
   · No fundo não se luta nem se trabalha; a tocha apaga e só volta a acender 15 s depois de sair. No inverno dá frio.
   · Só gente nada. Cavalo, carroça, moradores e monstros continuam parando na beira.
   Servidor: quem decide o gasto e o dano. O caminho passa pela mesma função (canStandZ) nos dois lados: NADO.on fica
   ligado só enquanto se confere o passo de um jogador que pode nadar.
   ============================================================ */
const NADO = { on: 0, r: 0.16, gasto: 9, rapido: 1.7, banda: [1, 1.3, 1.8, 2.6], metal: 0.09, sab: 0.07, velV: 0.72, velN: 0.5, velS: 0.3, tochaMs: 15000, t: 0,
  trava: new Set(['atk', 'skill', 'shoot', 'throw', 'parry', 'flame', 'kick', 'sbash', 'gathering', 'gather', 'medit', 'sit', 'drawT', 'draw', 'duel', 'lift', 'carry', 'carve', 'forjar', 'harvest', 'cook']) };
function nadoTile(x, y) { x = Math.round(x); y = Math.round(y); if (!inBounds(x, y)) return false; const i = y * MAP_W + x; return WORLD.ground[i] === T.WATER && WORLD.bld[i] < 0 && !(BLOCKING.has(WORLD.obj[i]) && !OBJ_R[WORLD.obj[i]]); }
/* 0 = fora da água; 1 = beira (vadeia); 2 = fundo (nada) */
function nadoEm(p) { if (!p || (p.fl || 0) !== 0 || (p.z || 0) >= 0.5) return 0; const x = Math.round(p.x), y = Math.round(p.y); return nadoTile(x, y) ? (DEPTH[y * MAP_W + x] > 0 ? 2 : 1) : 0; }
function nadoLivre(x, y, r0) { const r = Math.max(NADO.r, r0 || 0);   /* v1.338: o mesmo raio do passo; com raios diferentes sobrava uma faixa morta na beira */ let agua = 0; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const tx = Math.round(x + a), ty = Math.round(y + b); if (nadoTile(tx, ty)) agua = 1; else if (solidTile(tx, ty, 0)) return false; } return !!agua && !wallHit(x, y, r) && !roundHit(x, y, r); }
/* quem pode entrar na água agora */
function nadoPodeS(p) { return !!p && !p.downed && !p.carrying && !p.lifted && !p.riding && !p.cav && !p.drag && !p.bound && !p.kjail && !(p.jailUntil > now_()); }
function nadoPodeC() { const me = G.me; return !!me && !me.downed && !me.carrying && !me.lifted && !me.bound && !me.dragged && !G.riding && !(G.cav && G.cav.id) && !(typeof cavPuxaEu === 'function' && cavPuxaEu()) && !G.kjail; }
/* armadura de metal pesa mais na água do que na balança */
function nadoMetal(p) { let n = 0; const E = p.eq || {}; for (const e of PCA.esp) { const q = E[e] && PCA.p[E[e]]; if (q && /malha|ferro|aco/.test(q[1])) n += pcaDobro(e); } return n; }
function nadoGasto(p) { return NADO.gasto * NADO.banda[typeof loadBand === 'function' ? loadBand(p) : 0] * (1 + NADO.metal * nadoMetal(p)) * (p.running && p.walking ? NADO.rapido : 1) * (p.walking ? 1 : 0.6); }
/* a margem mais próxima, em terra firme */
function nadoMargem(x, y) { const cx = Math.round(x), cy = Math.round(y); for (let r = 1; r < 60; r++) { let best = null, bd = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const X = cx + a, Y = cy + b; if (!inBounds(X, Y) || WORLD.bld[Y * MAP_W + X] >= 0 || !canStand(X, Y, 0, 0.24)) continue; const d = a * a + b * b; if (d < bd) { bd = d; best = [X, Y]; } } if (best) return best; } return null; }
function nadoTick(now) {
  const dt = Math.min(1, (now - (S.nadoT || now)) / 1000); if (S.nadoT && now - S.nadoT < 250) return; S.nadoT = now;
  for (const p of Object.values(S.players)) { const em = p.dev ? 0 : nadoEm(p), antes = p.nado || 0; p.nado = em;
    if (em && !antes && !p.nadoDica) { p.nadoDica = 1; tell(p, '🌊 Na beira a água bate no joelho. No fundo você nada e gasta estamina; sem ela, afunda. Mochila pesada e armadura de metal cansam mais rápido.'); }
    if (em !== 2) { if (antes === 2) { p.ndSeca = now + NADO.tochaMs; p.nadoAv = 0; } if (p._ndTch && now > (p.ndSeca || 0)) { p._ndTch = 0; if (typeof ivManda === 'function' && p.eq) ivManda(p); } continue; }
    if (antes !== 2) { if (p.atk) p.atk = null; p.parry = null; p.casting = null; p.sit = null; p.drawT = 0; p.ndSeca = now + NADO.tochaMs; if (p.eq && p.eq.secundaria === 'tocha') { p._ndTch = 1; if (typeof ivManda === 'function') ivManda(p); tell(p, 'A tocha apagou na água.'); } }
    if (p.downed) { const M = nadoMargem(p.x, p.y); if (M) { p.x = M[0]; p.y = M[1]; p.z = 0; p.nado = 0; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); } continue; }   /* caído na água por outro motivo: também vai para a margem */
    if (!p.sheathed && typeof sheatheToggle === 'function') sheatheToggle(p, true, true);
    p.ndSeca = now + NADO.tochaMs; p.cstT = now; p.cst = Math.max(0, (p.cst ?? cstMaxOf(p)) - nadoGasto(p) * dt); if (typeof seasonNow === 'function' && seasonNow().k === 'winter' && !buffOn(p, 'warm')) p.cold = Math.min(100, (p.cold || 0) + 2.5 * dt);
    const mx = cstMaxOf(p); if (p.cst < mx * 0.25 && !p.nadoAv) { p.nadoAv = 1; tell(p, '⚠ O fôlego está acabando: volte para a margem.'); }
    if (p.cst <= 0 && now - (p.nadoD || 0) >= 1000) { p.nadoD = now; if (p.nadoAv !== 2) { p.nadoAv = 2; tell(p, '🌊 Você está se afogando!'); } const peso = 1 + 0.35 * (typeof loadBand === 'function' ? loadBand(p) : 0) + 0.12 * nadoMetal(p), d = Math.max(1, Math.round(p.maxHp * NADO.sab * peso)); p.hp -= d; p.lastCombat = now; near(p.x, p.y, { t: 'hit', k: 'p', id: p.id, x: p.x, y: p.y, dmg: d, d: 0, ax: p.x, ay: p.y - 1 });
      if (p.hp <= 0) { const M = nadoMargem(p.x, p.y); if (M) { p.x = M[0]; p.y = M[1]; p.z = 0; } p.nado = 0; goDown(p, { afoga: 1, x: p.x, y: p.y }); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); tell(p, '🌊 Você desmaiou na água e foi levado para a margem.'); continue; } }
    if (now - (p.nadoS || 0) > 480) { p.nadoS = now; sendStat(p); } } }
/* ---------- ligações (servidor e passo) ---------- */
if (typeof Nae !== 'undefined') Nae.depois(() => {
  Nae.gancho('canStandZ', 'nadar.passo', function (next, x, y, z, r, fl, fb) { const q = next(x, y, z, r, fl, fb); if (q || !NADO.on || (fl || 0) !== 0 || z >= 0.5) return q; return nadoLivre(x, y, r); }, 41000);
  Nae.gancho('handleMove', 'nadar.servidor', function (next, p, m) { const a = NADO.on; NADO.on = nadoPodeS(p) ? 1 : 0; try { return next(p, m); } finally { NADO.on = a; } }, 41000);
  Nae.gancho('estateTick', 'nadar.tick', function (next, now) { const r = next(now); try { nadoTick(now_()); } catch (e) { if (!NADO.erro) { NADO.erro = 1; console.warn('nadar', e); } } return r; }, 41000);
  Nae.gancho('hostOnClient', 'nadar.trava', function (next, from, m) { const p = m && NADO.trava.has(m.t) && S.players && S.players[from]; if (p && !p.dev && nadoEm(p) === 2 && !(m.t === 'parry' && !m.on)) { const now = now_(); if (now - (p.nadoTr || 0) > 2500) { p.nadoTr = now; tell(p, 'Nadando não dá: volte para a beira.'); } return; } return next(from, m); }, 41000);
  if (typeof pc5Tocha === 'function') Nae.gancho('pc5Tocha', 'nadar.tocha', function (next, p) { return p && (p.ndSeca || 0) > now_() ? 0 : next(p); }, 41000);
  if (typeof freeAt === 'function' && typeof G !== 'undefined') Nae.gancho('freeAt', 'nadar.cliente', function (next, x, y, z) { const a = NADO.on; NADO.on = nadoPodeC() ? 1 : 0; try { return next(x, y, z); } finally { NADO.on = a; } }, 41000);
  if (typeof speedMul === 'function') Nae.gancho('speedMul', 'nadar.passo', function (next) { const k = next(); if (!G.me || G.dev) return k; const e = nadoEm(G.me); return e === 2 ? k * ((G.cst ?? 99) <= 0.5 ? NADO.velS : NADO.velN) : e ? k * NADO.velV : k; }, 41000);
  if (typeof drawHeroEntity === 'function' && typeof document !== 'undefined') Nae.gancho('drawHeroEntity', 'nadar.corpo', function (next, ctx, e, sx, sy, now) { const k = e && !e.isNpc && !e.jang && !(e === G.me && G.jang) && !e.downed && !e.bathing && e.visible !== false && !e.fling ? nadoEm({ x: e.rx ?? e.x, y: e.ry ?? e.y, z: e.z, fl: e.fl }) : 0; if (!k) { if (e) e._nd = 0; return next(ctx, e, sx, sy, now); }
    if (ctx.canvas === AGUA_ENT || (typeof TPL_ENT !== 'undefined' && ctx.canvas === TPL_ENT)) return; return nadoDesenha(next, ctx, e, sx, sy, now, k); }, 99000);
});
/* ---------- desenho ---------- */
let NADO_C = null;
/* de bruços, com a roupa que estiver usando (heroSprite3D cuida de roupa, peças e mochila); a pose de braçada entra no buildPose */
function nadoSprite(e, f, now) { const P0 = heroPoseFor(e, now), P = Object.assign({}, P0, { dir: (e.dir | 0) % 8, walk: -1, run: false, act: null, down: true, prone: 1, bed: 1, nowp: 1, nado: f, tch: 0, hold: null, sit: null }); return heroSprite3D(e.cls, e.skin, e.color, P); }
if (typeof Nae !== 'undefined' && typeof buildPose === 'function' && typeof pose3Key === 'function') {
  const ST = [[2.95, 0.25, 0.12], [1.7, 0.85, 0.55], [-0.35, 0.3, 0.25], [1.1, 0.55, 0.95]];
  Nae.gancho('buildPose', 'nadar.bracada', function (next, cls, P) { if (!P || P.nado == null) return next(cls, P); const f = P.nado | 0, Q = next(cls, { dir: P.dir, walk: -1, sit: 'g' }); return Object.assign(Q, { tl: 0, ht: 0.38, hw: 0, tw: 0, aA: ST[f % 4], aB: ST[(f + 2) % 4], lA: [f % 2 ? 0.28 : -0.06, -0.12], lB: [f % 2 ? -0.06 : 0.28, -0.12], sway: 0, yaw: 0 }); }, 41000);
  Nae.gancho('pose3Key', 'nadar.chave', function (next, P) { return next(P) + (P && P.nado != null ? '|nd' + P.nado : ''); }, 41000);
}
function nadoAnel(ctx, sx, wy, now, per, n, r0, dr, a) { ctx.lineWidth = 0.7; for (let q = 0; q < n; q++) { const ph = (now / per + q / n) % 1; ctx.strokeStyle = 'rgba(240,250,252,' + (a * (1 - ph)).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(sx, wy, r0 + ph * dr, (r0 + ph * dr) * 0.42, 0, 0, 6.2832); ctx.stroke(); } }
function nadoDesenha(next, ctx, e, sx, sy, now, k) {
  if (k === 2 && e.walking && typeof R3 !== 'undefined' && R3.ok) { e._nd = 1; const f = Math.floor(now / (e.running ? 170 : 240)) % 4, s = nadoSprite(e, f, now), wy = sy, x0 = sx - s.ax, y0 = wy - s.ay + 7 + Math.sin(now / 420) * 0.8; ctx.save(); ctx.imageSmoothingEnabled = true;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, wy + 2, s.w + 4, s.h); ctx.clip(); ctx.globalAlpha *= 0.3; ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, y0 - 2, s.w + 4, wy + 4 - y0); ctx.clip(); ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore();
    const V = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][(e.dir | 0) % 8], bx = -(V[0] - V[1]) * 6, by = -(V[0] + V[1]) * 3; for (let q = 0; q < 3; q++) { const ph = (now / 800 + q / 3) % 1; ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(245,252,254,' + (0.55 * (1 - ph)).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(sx + bx * ph * 2.4, wy + 2 + by * ph * 2.4, 6 + ph * 11, 2.4 + ph * 3.6, 0, 0, 6.2832); ctx.stroke(); }
    ctx.restore(); if (G.view && Math.random() < 0.14) spawnPart('sparkle', sx - G.view.ox + (Math.random() - 0.5) * 14, sy - G.view.oy - 3, { color: 'rgba(225,244,250,A)', vx: (Math.random() - 0.5) * 0.04, vy: -0.05 - Math.random() * 0.04, life: 420 }); return; }
  /* em pé: joelho na beira, ombros no fundo */
  const af = (e === G.me ? (G.cst ?? 99) <= 0.5 : false), alvo = k === 2 ? 1 : 0.32; e._nd = e._nd ? e._nd + (alvo - e._nd) * 0.12 : alvo; const bob = k === 2 ? Math.sin(now / (af ? 260 : 620)) * (af ? 3.5 : 1.2) : 0, sink = 28 * e._nd + bob, K = Math.min(3, ctx.getTransform().a || 1), w = 150, h = 190, C = NADO_C || (NADO_C = document.createElement('canvas')), W = Math.ceil(w * K), H = Math.ceil(h * K); if (C.width !== W || C.height !== H) { C.width = W; C.height = H; }
  const X = C.getContext('2d'); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.setTransform(K, 0, 0, K, 0, 0); next(X, e, w / 2, h - 30, now); const x0 = sx - w / 2, y0 = sy + sink - (h - 30), corte = h - 30 - sink;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(C, 0, 0, W, corte * K, x0, y0, w, corte); ctx.globalAlpha *= 0.28; ctx.drawImage(C, 0, corte * K, W, sink * K, x0, sy, w, sink); ctx.restore();
  nadoAnel(ctx, sx, sy + 0.5, now, e.walking ? 620 : 1500, 2, 6, e.walking ? 13 : 8, 0.6); if (k === 1 && e.walking && G.view && Math.random() < 0.18) spawnPart('sparkle', sx - G.view.ox + (Math.random() - 0.5) * 10, sy - G.view.oy - 2, { color: 'rgba(225,244,250,A)', vx: (Math.random() - 0.5) * 0.05, vy: -0.07, life: 380 });
}
