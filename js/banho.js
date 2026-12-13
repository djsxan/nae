/* ============================================================
   BANHO NO DEQUE (v1.280.0) — o ofurô oval do Deque do Mar da Herdade vira banho de verdade.
   · Entrar andando: o herói fica só de roupa de banho, com a água pela cintura (como nas piscinas das Termas).
   · F dentro d'água: sentar no banco (água no peito) ou boiar; F de novo ou andar levanta.
   · 15 s sentado ou boiando: Bem descansado, aquecido e fôlego cheio.
   · Usa o mesmo estado das Termas (p.thSit com hd: 1): gestos de afeto na água, fumar e brindar funcionam igual.
   Regras do arquivo: funções do registro só por Nae.gancho; carregar depois de prazeres/termas/dojo/herdade9.
   ============================================================ */
const BNH = { a: 1.22, b: 0.72, as: 0.95, bs: 0.5, alt: 0.37, secs: 15 };   /* semi-eixos da água (casas), do banco, e quanto a água fica acima da das Termas (em alturas) */
function bnhC() { return typeof HD_DQ !== 'undefined' ? [HD_DQ.ofuro[0], HD_DQ.ofuro[1] - 0.5] : null; }
/* v1.327: a segunda banheira, no quarto de casal em cima do pórtico (andar 1), oval no sentido norte-sul */
function bnhQuarto() { if (typeof hd9Bi !== 'function') return null; const bi = hd9Bi('deck'), b = bi >= 0 ? BUILDINGS[bi] : null; if (!b || b.lot || floorsOf(b) < 2) return null; return { bi, c: localToWorld(b, 6.5, 4), a: 0.62, b: 1.02, as: 0.42, bs: 0.78, fl: 1 }; }
function bnhTina(x, y, fl) { if (typeof hdDequeDePe !== 'function' || !hdDequeDePe()) return null; let T = null; if (fl) { T = fl === 1 ? bnhQuarto() : null; } else { const c = bnhC(); if (c) T = { c, a: BNH.a, b: BNH.b, as: BNH.as, bs: BNH.bs, fl: 0 }; } if (!T) return null; const dx = (x - T.c[0]) / T.a, dy = (y - T.c[1]) / T.b; return dx * dx + dy * dy < 1 ? T : null; }
function bnhEm(x, y, fl) { return !!bnhTina(x, y, fl || 0); }
function bnhProf() { return HD_DQ.ofuro[0] + HD_DQ.ofuro[1] + 0.05; }   /* quem está dentro é desenhado depois da tina */

/* ---------------- ANFITRIÃO ---------------- */
function bnhSenta(p, mode) {
  const T = p.downed || p.cav ? null : bnhTina(p.x, p.y, p.fl || 0); if (!T) { tell(p, 'Entre na água primeiro.'); return; } if (typeof naeOcupado === 'function' && naeOcupado(p, 'carrying')) return;
  const c = T.c; if (mode === 'float') { if (Object.values(S.players).some(q => q !== p && q.thSit && q.thSit.hd && (q.fl || 0) === T.fl)) { tell(p, 'Para boiar, a água precisa estar só com você.'); return; } p.x = c[0]; p.y = c[1]; }
  else { let dx = (p.x - c[0]) / T.as, dy = (p.y - c[1]) / T.bs; const r = Math.hypot(dx, dy) || 1; dx /= r; dy /= r;   /* senta no banco, junto da borda mais próxima, de frente para o meio */
    p.x = c[0] + dx * T.as; p.y = c[1] + dy * T.bs; if (typeof dirFromVecS === 'function') p.dir = dirFromVecS(c[0] - p.x, c[1] - p.y); }
  Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: T.fl, fb: T.fl ? T.bi : -1 });
  p.thSit = { mode: mode === 'float' ? 'float' : 'seat', hd: 1, t0: now_(), n: 0 }; p.sit = 'g'; p.walking = false; if (p.atk) p.atk = null; if (!p.sheathed && typeof sheatheToggle === 'function') sheatheToggle(p, true, true);
  near(p.x, p.y, { t: 'bath', id: p.id, on: 1, x: p.x, y: p.y, mode: p.thSit.mode, dir: p.dir });
}
function bnhTick(now) { if (now - (S.bnhT || 0) < 1000) return; S.bnhT = now;
  for (const p of Object.values(S.players)) { const B = p.thSit; if (!B || !B.hd) continue; if (!p.sit || p.downed || !bnhEm(p.x, p.y, p.fl)) { B.sai = 1; thStand(p); continue; }
    B.n = (B.n || 0) + 1; if (B.n === BNH.secs) { p.buffs = p.buffs || {}; const t = now_(); p.buffs.rested = Math.max(p.buffs.rested || 0, t + 600000); p.buffs.warm = Math.max(p.buffs.warm || 0, t + 300000); if (typeof cstMaxOf === 'function') p.cst = cstMaxOf(p); sendStat(p);
      tell(p, '♨ Banho tomado: Bem descansado (10 min: recupera vida e mana mais rápido e ganha um pouco mais de experiência), aquecido e com o fôlego cheio.'); } } }
if (typeof Nae !== 'undefined') {
  if (typeof thStand === 'function') Nae.gancho('thStand', 'banho.fica', function (next, p) { if (p && p.thSit && p.thSit.hd && !p.thSit.sai && p.sit && !p.downed && bnhEm(p.x, p.y, p.fl)) return; return next(p); }, 39010);   /* o ciclo das Termas não levanta quem está no ofurô da Herdade */
  if (typeof prazMsg === 'function') Nae.gancho('prazMsg', 'banho.msg', function (next, p, m) { if (m && (m.a === 'hdsit' || m.a === 'hdfloat')) { if (p.thSit && p.thSit.hd) { p.thSit.sai = 1; thStand(p); } bnhSenta(p, m.a === 'hdfloat' ? 'float' : 'seat'); return; }
    if (m && m.a === 'stand' && p.thSit && p.thSit.hd) { p.thSit.sai = 1; thStand(p); return; } return next(p, m); }, 39010);
  if (typeof hdTick === 'function') Nae.gancho('hdTick', 'banho.tick', function (next, now) { const r = next(now); try { bnhTick(Date.now()); } catch (e) { } return r; }, 39010);
}

/* ---------------- CLIENTE ---------------- */
function bnhAqui() { const me = typeof G !== 'undefined' && G.me; return !!(me && !me.downed && !(G.cav && G.cav.id) && bnhEm(me.x, me.y, me.fl)); }
function bnhMenu() { const me = G.me; if (me.bathing) { Net.send({ t: 'praz', a: 'stand' }); return; }
  prazPanel((me.fl || 0) ? 'Banheira do quarto' : 'Ofurô do deque', 'Água quente com vista para o mar. Andar ou apertar F de novo faz você se levantar; 15 s de molho deixam você descansado.', [['hdsit', 'Sentar no banco', 'com a água no peito, de frente para o meio'], ['hdfloat', 'Boiar', 'de costas, sem pressa (só se você estiver sozinho na água)']]); }
if (typeof Nae !== 'undefined' && typeof document !== 'undefined') {
  /* de pé na água: roupa de banho e o corpo cortado na linha d'água (a tina fica na frente das pernas) */
  const corta = (ctx, sy, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + sy - (0.33 + BNH.alt) * HV + 1.5); ctx.clip(); const o = G._thb; G._thb = 1; try { fn(); } finally { G._thb = o; ctx.restore(); } };
  const dentro = e => bnhEm(e.rx, e.ry, e.fl);
  if (typeof wadingNow === 'function') Nae.gancho('wadingNow', 'banho.vadeia', function (next, e) { if (typeof R3 !== 'undefined' && R3.ok && e && !e.bathing && !e.downed && !e.isNpc && dentro(e)) return true; return next(e); }, 39010);
  if (typeof drawWader === 'function') Nae.gancho('drawWader', 'banho.vadeia', function (next, ctx, e, sx, sy, now) { if (!dentro(e)) return next(ctx, e, sx, sy, now); corta(ctx, sy, () => next(ctx, e, sx, sy - (0.33 + BNH.alt - 0.42) * HV, now)); }, 39010);
  if (typeof drawBath === 'function') Nae.gancho('drawBath', 'banho.senta', function (next, ctx, e, sx, sy, now) { if (!dentro(e) || G._bnhIn) return next(ctx, e, sx, sy, now); G._bnhIn = 1; try { corta(ctx, sy, () => next(ctx, e, sx, sy - BNH.alt * HV, now)); } finally { G._bnhIn = 0; } }, 39010);
  if (typeof prazInPool === 'function') Nae.gancho('prazInPool', 'banho.aqui', function (next) { return bnhAqui() || next(); }, 39010);
  if (typeof prazPoolMenu === 'function') Nae.gancho('prazPoolMenu', 'banho.menu', function (next) { if (bnhAqui()) return bnhMenu(); return next(); }, 39010);
  if (typeof jobsPrompt === 'function') Nae.gancho('jobsPrompt', 'banho.dica', function (next) { if (bnhAqui() && !(typeof estChestHere === 'function' && estChestHere())) return G.me.bathing ? 'F: ficar de pé na água · andar também para' : 'F: sentar no banco ou boiar'; return next(); }, 39010);
}
