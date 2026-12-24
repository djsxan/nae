/* Coliseu (v1.409.0): A CÂMERA DA ARENA. Com a arena de 37 x 31 casas, quem está na arquibancada ficava longe demais para ver a
   luta: o centro da areia caía fora da tela. Agora, enquanto há luta e você está na arquibancada, nos camarotes ou no
   terraço (não na areia), a tela desliza para o meio do caminho entre você e a luta e afasta um pouco; você continua
   aparecendo na borda. Sair da arquibancada, ou o fim da luta, devolve a câmera. Quem mexeu no zoom por conta própria
   mantém o zoom que escolheu: só o deslize acontece. */
const COLK = { puxa: 0.93, zoom: 0.68, zoomMin: 1.3, vel: 2.2 };
function colCamFoco() { const now = performance.now(); if (G.colCamF && now - G.colCamF.t < 350) return G.colCamF.p; let p = null;
  try { const L = colLote(), cx = L.x0 - 0.5 + COL3.cx, cz = L.y0 - 0.5 + COL3.cz, A = COL3.arena[0] + 0.5, B = COL3.arena[1] + 0.5, na = e => e && ((e.rx - cx) / A) ** 2 + ((e.ry - cz) / B) ** 2 < 1 && !(e.fl || 0); let sx = 0, sy = 0, n = 0;
    for (const id in G.npcs) { const e = G.npcs[id]; if (e && e.kind && e.kind.slice(0, 3) === 'gl_' && e.visible !== false && na(e)) { sx += e.rx; sy += e.ry; n++; } }
    for (const id in G.monsters) { const e = G.monsters[id]; if (na(e) && !e.dieAt) { sx += e.rx; sy += e.ry; n++; } }
    for (const id in G.players) { const e = G.players[id]; if (id !== G.myId && na(e)) { sx += e.rx; sy += e.ry; n++; } }
    if (G.cvs) for (const id in G.cvs) { const c = G.cvs[id]; if (c && c.x1 != null && ((c.x1 - cx) / A) ** 2 + ((c.y1 - cz) / B) ** 2 < 1) { sx += c.x1; sy += c.y1; n++; } }
    if (G.colMont) { sx += cx * 3; sy += cz * 3; n += 3; }   /* luta montada: a raia do meio */
    if (n) p = { x: sx / n, y: sy / n }; else if (G.colApT && now - G.colApT < 4000 && G.colApSt !== 'fim') p = { x: cx, y: cz }; } catch (e) { }
  G.colCamF = { t: now, p }; return p; }
function colCamera(cam, dt) { const me = G.me; if (!me || typeof COLI === 'undefined' || COLI.bi == null || typeof colDentro !== 'function') return cam;
  const eques = !!(G.colMont && G.colMont.eu >= 0), naArq = eques || ((me.fl || 0) >= 1 && me.fb === COLI.bi), foco = naArq && colDentro(me.rx, me.ry) ? colCamFoco() : null, quer = foco ? 1 : 0; G.colCamK = (G.colCamK || 0) + (quer - (G.colCamK || 0)) * Math.min(1, dt * COLK.vel);
  if (foco) G.colCamP = foco; const k = G.colCamK, P = G.colCamP; if (k < 0.004 || !P) { if (G.colCamZ) { G.colCamZ = 0; if (!G.zoomUser && G.baseScale) SCALE = G.baseScale; } return cam; }
  if (!G.zoomUser && G.baseScale) { const alvo = Math.max(COLK.zoomMin, G.baseScale * (1 - (1 - COLK.zoom) * k)); SCALE += (alvo - SCALE) * Math.min(1, dt * 4); G.colCamZ = 1; }
  if (quer && !G.colCamAviso) { G.colCamAviso = 1; if (typeof showToast === 'function') showToast('A tela acompanha a luta enquanto você está na arquibancada.'); }
  return { x: cam.x + (P.x - cam.x) * COLK.puxa * k, y: cam.y + (P.y - cam.y) * COLK.puxa * k, z: cam.z * (1 - 0.93 * k) }; }
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.camera', function (next, m) { if (m && m.t === 'colAp') { G.colApT = performance.now(); G.colApSt = m.st; } return next(m); }, 46131);
