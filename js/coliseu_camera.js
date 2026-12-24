/* Coliseu (v1.409.0): A CÂMERA DA ARENA. Com a arena de 37 x 31 casas, quem está na arquibancada ficava longe demais para ver a
   luta: o centro da areia caía fora da tela. Agora, enquanto há luta e você está na arquibancada, nos camarotes ou no
   terraço (não na areia), a tela desliza para o meio do caminho entre você e a luta e afasta um pouco; você continua
   aparecendo na borda. Sair da arquibancada, ou o fim da luta, devolve a câmera. Quem mexeu no zoom por conta própria
   mantém o zoom que escolheu: só o deslize acontece. */
const COLK = { puxa: 0.93, zoom: 0.68, zoomMin: 1.3, vel: 2.2 };
function colCamFoco() { const now = performance.now(); if (G.colCamF && now - G.colCamF.t < (G.colBiga ? 60 : 350)) return G.colCamF.p; let p = null;
  try { const L = colLote(), cx = L.x0 - 0.5 + COL3.cx, cz = L.y0 - 0.5 + COL3.cz, A = COL3.arena[0] + 0.5, B = COL3.arena[1] + 0.5, na = e => e && ((e.rx - cx) / A) ** 2 + ((e.ry - cz) / B) ** 2 < 1 && !(e.fl || 0); let sx = 0, sy = 0, n = 0;
    for (const id in G.npcs) { const e = G.npcs[id]; if (e && e.kind && e.kind.slice(0, 3) === 'gl_' && e.visible !== false && na(e)) { sx += e.rx; sy += e.ry; n++; } }
    for (const id in G.monsters) { const e = G.monsters[id]; if (na(e) && !e.dieAt) { sx += e.rx; sy += e.ry; n++; } }
    for (const id in G.players) { const e = G.players[id]; if (id !== G.myId && na(e)) { sx += e.rx; sy += e.ry; n++; } }
    if (G.cvs) for (const id in G.cvs) { const c = G.cvs[id]; if (c && c.x1 != null && ((c.x1 - cx) / A) ** 2 + ((c.y1 - cz) / B) ** 2 < 1) { sx += c.x1; sy += c.y1; n++; } }
    if (G.colMont) { sx += cx * 3; sy += cz * 3; n += 3; }   /* luta montada: a raia do meio */
    if (G.colBiga && typeof colbOnde === 'function') { const M = G.colBiga, vivos = M.st === 'apostas' ? [] : M.l.filter(q => !q[12]), eu = M.st !== 'apostas' && M.eu >= 0 && !M.l[M.eu][12] ? M.l[M.eu] : null, P = colbP(), lid = eu || vivos.slice().sort((a, b) => (b[9] * P + b[8]) - (a[9] * P + a[8]))[0]; if (lid) { const o = colbOnde(M, lid, now); sx = o.x * (eu ? 1 : 2) + cx * (eu ? 0 : 3); sy = o.y * (eu ? 1 : 2) + cz * (eu ? 0 : 3); n = eu ? 1 : 5; } else { sx = cx; sy = cz; n = 1; } }   /* bigas: quem conduz vê a própria biga; a arquibancada vê a líder, puxando para o centro */
    if (G.colNau && G.colNau.st !== 'apostas' && typeof colnOnde === 'function') { const M = G.colNau, eu = M.eu >= 0 ? M.l[M.eu] : null, vivos = M.l.filter(q => q[8] === 0 || q[8] === 3); if (eu && eu[8] !== 2) { const o = colnOnde(M, eu, now); sx = o.x; sy = o.y; n = 1; } else { sx = cx * 2; sy = cz * 2; n = 2; for (const q of vivos) { sx += M.cx + q[2]; sy += M.cz + q[3]; n++; } } }   /* naumaquia: o seu barco, ou o meio da batalha */ if (!n && G.colMar && !G.colNau) { sx = cx; sy = cz; n = 1; }   /* a arena enchendo ou escoando: o meio da água */
    if (n) p = { x: sx / n, y: sy / n }; else if (G.colApT && now - G.colApT < 4000 && G.colApSt !== 'fim') p = { x: cx, y: cz }; } catch (e) { }
  G.colCamF = { t: now, p }; return p; }
function colCamera(cam, dt) { const me = G.me; if (!me || typeof COLI === 'undefined' || COLI.bi == null || typeof colDentro !== 'function') return cam;
  const eques = !!((G.colMont && G.colMont.eu >= 0) || (G.colBiga && G.colBiga.eu >= 0) || (G.colNau && G.colNau.eu >= 0)), naArq = eques || ((me.fl || 0) >= 1 && me.fb === COLI.bi), foco = naArq && colDentro(me.rx, me.ry) ? colCamFoco() : null, quer = foco ? 1 : 0; G.colCamK = (G.colCamK || 0) + (quer - (G.colCamK || 0)) * Math.min(1, dt * COLK.vel);
  if (foco) G.colCamP = foco; const k = G.colCamK, P = G.colCamP; if (k < 0.004 || !P) { if (G.colCamZ) { G.colCamZ = 0; if (!G.zoomUser && G.baseScale) SCALE = G.baseScale; } return cam; }
  if (!G.zoomUser && G.baseScale) { const alvo = Math.max(COLK.zoomMin, G.baseScale * (1 - (1 - COLK.zoom) * k)); SCALE += (alvo - SCALE) * Math.min(1, dt * 4); G.colCamZ = 1; }
  if (quer && !G.colCamAviso) { G.colCamAviso = 1; if (typeof showToast === 'function') showToast('A tela acompanha a luta enquanto você está na arquibancada.'); }
  const puxa = (G.colBiga && G.colBiga.eu >= 0) || (G.colNau && G.colNau.eu >= 0) ? 1 : COLK.puxa;   /* quem conduz a biga fica no centro da tela */ return { x: cam.x + (P.x - cam.x) * puxa * k, y: cam.y + (P.y - cam.y) * puxa * k, z: cam.z * (1 - 0.93 * k) }; }
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.camera', function (next, m) { if (m && m.t === 'colAp') { G.colApT = performance.now(); G.colApSt = m.st; } return next(m); }, 46131);

/* ---------- v1.410: o Coliseu de noite. Os jogos agora entram pela noite: braseiros no muro do pódio, tochas no alto da
   arquibancada e a claridade deles sobre a areia (sem isso a arena ficava no escuro, só com a luz de quem assiste). ---------- */
const COLN = { rim: 16, alto: 20, rRim: 62, rAlto: 42, rAreia: 96 };
function colnLuzes() { if (COLN.l) return COLN.l; const [ax, az] = COL3.arena, L = [];
  for (let i = 0; i < COLN.rim; i++) { const t = (i + 0.5) / COLN.rim * Math.PI * 2; L.push([Math.cos(t) * (ax + 0.6), Math.sin(t) * (az + 0.6), 1.5, COLN.rRim, 0.5, 1]); }
  for (let i = 0; i < COLN.alto; i++) { const t = i / COLN.alto * Math.PI * 2; L.push([Math.cos(t) * (COL3.a - 3), Math.sin(t) * (COL3.b - 3), 7.5, COLN.rAlto, 0.42, 1]); }
  for (const [kx, kz] of [[-0.6, 0], [-0.2, -0.3], [0.2, 0.3], [0.6, 0], [-0.2, 0.35], [0.2, -0.35]]) L.push([kx * ax, kz * az, 0.2, COLN.rAreia, 0.26, 0]);   /* a claridade sobre a areia (sem chama desenhada) */
  return COLN.l = L; }
const COLN_IT = { k: 0, d: 1e9 - 6, fig(ctx) { const t = performance.now(), HVv = typeof HV !== 'undefined' ? HV : 16;
  for (const [X, Z, Y, r, a, chama] of colnLuzes()) { const q = tileW(this.cx + X, this.cz + Z, Y * HVv), x = q.x + this.ox, y = q.y + this.oy; if (x < -r || y < -r || x > this.vw + r || y > this.vh + r) continue; const tr = chama ? 0.86 + 0.14 * Math.sin(t / 130 + X * 3.1 + Z) : 1;
    if (chama) { const R = r * 0.34, g = ctx.createRadialGradient(x, y, 1, x, y, R); g.addColorStop(0, 'rgba(255,220,140,' + (0.85 * tr) + ')'); g.addColorStop(0.25, 'rgba(255,150,50,' + (0.35 * tr) + ')'); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); }
    G.lights.push({ x, y, r, c: chama ? '255,160,70' : '255,190,120', a: a * tr }); } } };
if (typeof colItens === 'function') Nae.gancho('colItens', 'coliseu.noite', function (next, items, ox, oy, vw, vh) { const r = next(items, ox, oy, vw, vh);
  try { if (typeof dayInfo === 'function' && dayInfo().night && COLI.bi != null) { const [cx, cz] = colCentro(), p = iso(cx, cz), sx = p.sx + ox, sy = p.sy + oy; if (sx > -1600 && sx < vw + 1600 && sy > -1300 && sy < vh + 1300) { Object.assign(COLN_IT, { cx, cz, ox, oy, vw, vh }); items.push(COLN_IT); } } } catch (e) { if (!COLN.avisou) { COLN.avisou = 1; console.warn('colnLuzes', e); } } return r; }, 46140);
