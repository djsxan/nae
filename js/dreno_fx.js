/* ============================================================
   RAIO DO DRENO DE VIDA (v1.301.0) — magia, rodada 2, etapa 4.
   Enquanto o canal está aberto, todos por perto veem um fio de sangue e sombra ligando o alvo ao mago: uma fita que ondula,
   com gotas de luz correndo do alvo para o mago (a vida sendo puxada) e um brilho rubro no peito dos dois.
   Servidor: a cada 300 ms avisa quem está perto ({t:'drenofx', by, k, id}). Cliente: some 700 ms depois do último aviso.
   ============================================================ */
const DRFX = { envio: 300, some: 700, gotas: 7 };
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof invTick === 'function')
  Nae.gancho('invTick', 'drenofx.envia', function (next, now) { const r = next(now); try { for (const p of Object.values(S.players)) { const D = p.dreno; if (!D || now - (p._drfxT || 0) < DRFX.envio) continue; p._drfxT = now; near(p.x, p.y, { t: 'drenofx', by: p.id, k: D.tipo, id: D.id }); } } catch (e) { } return r; }, 40500);
if (typeof Nae !== 'undefined' && typeof document !== 'undefined' && typeof progEvent === 'function') {
  Nae.gancho('progEvent', 'drenofx.cliente', function (next, m, now) { if (m && m.t === 'drenofx') { G.drenos = G.drenos || {}; const d = G.drenos[m.by] || (G.drenos[m.by] = { t0: performance.now() }); d.k = m.k; d.id = m.id; d.t = performance.now(); return true; } return next(m, now); }, 40500);
  if (typeof drawEntFx === 'function') Nae.gancho('drawEntFx', 'drenofx.raio', function (next, ctx, now) { const r = next(ctx, now); try { const L = G.drenos, t = performance.now(); if (!L || !G.view || !G.me) return r;
      for (const by in L) { const d = L[by]; if (t - d.t > DRFX.some) { delete L[by]; continue; } const a = G.players && G.players[by], e = d.k === 'm' ? (G.monsters && G.monsters[d.id]) : d.k === 'p' ? (G.players && G.players[d.id]) : (G.npcs && G.npcs[d.id]); if (!a || !e || a.visible === false || (a.fl || 0) !== (G.me.fl || 0)) continue;
        const pa = iso(a.rx ?? a.x, a.ry ?? a.y), pe = iso(e.rx ?? e.x, e.ry ?? e.y), ax = pa.sx + G.view.ox, ay = pa.sy + G.view.oy - 62, he = d.k === 'm' ? ((typeof MON_H !== 'undefined' && MON_H[e.type]) || 80) * 0.55 : 60, ex = pe.sx + G.view.ox, ey = pe.sy + G.view.oy - he;
        const dx = ax - ex, dy = ay - ey, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, some = Math.min(1, (DRFX.some - (t - d.t)) / 250), nasce = Math.min(1, (t - d.t0) / 250), al = Math.max(0, Math.min(some, nasce));
        const pt = (u, fase, amp) => { const w = Math.sin(u * Math.PI) * amp * Math.sin(u * 9 - t / 140 + fase), arco = -Math.sin(u * Math.PI) * len * 0.12; return [ex + dx * u + nx * w, ey + dy * u + ny * w + arco]; };
        const fita = (fase, amp, larg, cor, alfa) => { ctx.strokeStyle = cor; ctx.globalAlpha = alfa * al; ctx.lineWidth = larg; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = pt(i / 24, fase, amp); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); };
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; fita(0, 5, 7, '#1a0408', 0.55); ctx.globalCompositeOperation = 'lighter'; fita(0, 5, 4.2, '#b01228', 0.8); fita(2.1, 7, 1.8, '#ff5a6a', 0.75); fita(4.2, 3, 1.1, '#ffd0c8', 0.7);
        for (let i = 0; i < DRFX.gotas; i++) { const u = ((t / 900 + i / DRFX.gotas) % 1), [x, y] = pt(u, 0, 5), rr = 2.2 + 2.2 * Math.sin(u * Math.PI); const g = ctx.createRadialGradient(x, y, 0, x, y, rr * 2.2); g.addColorStop(0, 'rgba(255,220,210,0.95)'); g.addColorStop(0.4, 'rgba(240,50,70,0.7)'); g.addColorStop(1, 'rgba(120,0,20,0)'); ctx.globalAlpha = al; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr * 2.2, 0, 7); ctx.fill(); }
        for (const [x, y, rr] of [[ex, ey, 15], [ax, ay, 11 + 3 * Math.sin(t / 160)]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(255,90,100,0.75)'); g.addColorStop(1, 'rgba(120,0,20,0)'); ctx.globalAlpha = al; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
        ctx.restore(); if (G.lights) { G.lights.push({ x: ex, y: ey, r: 36, c: '255,60,80', a: 0.5 * al }); G.lights.push({ x: ax, y: ay, r: 30, c: '255,60,80', a: 0.4 * al }); } } } catch (e) { } return r; }, 40500);
}
