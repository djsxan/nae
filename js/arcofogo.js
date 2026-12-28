/* ============================================================
   FLECHA DE FOGO E FLECHAS DE VOLTA (v1.427.0) — segunda leva dos monstros, entrega 1 (pedido do dono de 28/12).
   · FLECHA DE FOGO: a ponta leva estopa de linho acesa. Dano ×0,85 e o alvo arde por 3 s. Num draugr caído, queima o corpo e ele não levanta;
     o draugr que morre por ela também fica morto. Queima as teias da tecelã no caminho e o chão de teia da Jorōgumo, e solta quem está preso na seda
     ao lado de onde ela cai. Quem está molhado não arde: vira vapor. Queima junto com o alvo: não se recolhe.
     Vende na Guilda dos Arqueiros (feixe de 20 por 80) e se faz lá com 1 tora, 1 minério e 2 linhos crus (Artesão 2).
   · FLECHAS DE VOLTA: quando a criatura morre, cada flecha cravada nela tem 70% de chance de sair inteira e volta para a aljava de quem atirou,
     se estiver a até 16 casas. As que erram continuam no chão por 60 s (js/arcos.js).
   Números em AFOGO.
   ============================================================ */
const AFOGO = { volta: 0.7, longe: 16, dano: 0.85, teia: 0.6, dura: 600, preco: 80 };
if (typeof FLECHA !== 'undefined' && typeof LOOT !== 'undefined') {
  FLECHA.tipos.flecha_fogo = { n: 'de fogo', fogo: 1, dano: AFOGO.dano, muitas: 'flechas de fogo', curto: 'Fogo' }; if (!FL_TIPOS.includes('flecha_fogo')) FL_TIPOS.push('flecha_fogo'); FLECHA.feixe.feixe_fogo = 'flecha_fogo';
  FLECHA.faz.flecha_fogo = { need: { log: 1, ore: 1, flaxraw: 2 }, prof: 'artesao', nv: 2, com: 'gd_archer' };
  LOOT.flecha_fogo = { name: 'Flecha de fogo', price: 0, icon: '🔥', color: '#e07a2a', kg: 0.04, desc: 'Estopa de linho acesa na ponta: dano ×0,85, e o alvo arde por 3 segundos. Queima teias e impede o draugr caído de levantar. Queima junto: não dá para recolher. Clique para usar esta flecha no arco.' };
  LOOT.feixe_fogo = { name: 'Feixe de 20 flechas de fogo', price: AFOGO.preco, icon: '🏹', color: '#e07a2a', kg: 0.8, desc: 'Vinte flechas com estopa de linho na ponta. Incendeiam o alvo, queimam teias e o corpo do draugr caído. Com lugar na aljava do Arqueiro, o feixe se abre sozinho.' };
  if (typeof TRADE !== 'undefined' && TRADE.gd_archer) TRADE.gd_archer.sell.feixe_fogo = 10;
  if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.gd_archer) NPC_DIALOG.gd_archer.opts.splice(3, 0, ['🔨 Fazer 20 flechas de fogo — 1 tora, 1 minério e 2 linhos crus (Artesão 2)', { a: 'flfaz', k: 'flecha_fogo' }]);
}
const afE = k => !!(k && FLECHA.tipos[k] && FLECHA.tipos[k].fogo);

/* ---------- servidor ---------- */
/* anota a flecha cravada, por dono e por tipo */
function afCrava(m, p, k, n) { if (!m || !p || afE(k) || !FLECHA.tipos[k]) return; const F = m._fls || (m._fls = {}), D = F[p.id] || (F[p.id] = {}); D[k] = (D[k] || 0) + (n || 1); }
/* a criatura morreu: as inteiras voltam para a aljava de cada um */
function afVolta(m) {
  const F = m._fls; if (!F) return; m._fls = null;
  for (const id in F) { const p = S.players[id]; if (!flArq(p) || p.downed || p.gpMorto || dist(p.x, p.y, m.x, m.y) > AFOGO.longe) continue; let cabe = FLECHA.max - flTotal(p), t = 0;
    for (const k in F[id]) { let n = 0; for (let i = 0; i < F[id][k]; i++) if (Math.random() < AFOGO.volta) n++; n = Math.min(n, cabe); if (n <= 0) continue; p.inv[k] = (p.inv[k] || 0) + n; cabe -= n; t += n; }
    if (t) { Net.toOne(p.id, { t: 'flpega', ids: Array.from({ length: t }, (_, i) => -1 - i), de: p.id }); sendStat(p); } }
}
/* põe fogo no alvo (o mesmo fogo do mago; molhado vira vapor) */
function afAcende(p, q, k) {
  const now = now_(), molhado = typeof estTem === 'function' && estTem(q, 'wet'), ardia = (q._burnT || 0) > now; if (typeof estRecebe === 'function') estRecebe(q, 'fogo', p); if (k === 'm' && !molhado && !ardia && S.monsters[q.id]) { q._burnT = now + 3000; emberBurn(p, q); }
}
/* o rastro das flechas de fogo dos últimos instantes: [x0, y0, x1, y1, até quando] */
const afRastro = now => (S.afR = (S.afR || []).filter(r => r[4] > now));
function afPassa(now, x0, y0, x1, y1) { afRastro(now).push([x0, y0, x1, y1, now + AFOGO.dura]); }

if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof FLECHA !== 'undefined' && typeof arrowTick === 'function') {
  Nae.gancho('bowLoose', 'arcofogo.solta', function (next, p, m) { const id0 = _arrowId, r = next(p, m), A = _arrowId > id0 && (S.arrows || []).find(q => q.id === id0); if (A && afE(A.ft)) near(p.x, p.y, { t: 'arfogo', id: A.id }, VIEW_RADIUS + 10); return r; }, 146270);
  Nae.gancho('arrowHit', 'arcofogo.acerto', function (next, A, p, q, k, ...r) {
    A.hitou = 1; if (!A.ft) return next(A, p, q, k, ...r); const fogo = afE(A.ft), n0 = k === 'm' ? q.arrows || 0 : 0, h0 = q.hp, el = p && p._el; if (fogo && p) p._el = 'fire';
    try { return next(A, p, q, k, ...r); } finally { if (fogo && p) p._el = el || null;
      try { if (k === 'm' && p) { if (!fogo && (q.arrows || 0) > n0) { afCrava(q, p, A.ft); if (!S.monsters[q.id]) afVolta(q); } } if (fogo && p && q.hp > 0 && q.hp < h0) afAcende(p, q, k); } catch (e) { console.warn('arcofogo', e); } } }, 146270);
  Nae.gancho('killMonster', 'arcofogo.volta', function (next, m, ...r) { const x = next(m, ...r); try { if (m && m._fls && !S.monsters[m.id]) afVolta(m); } catch (e) { console.warn('arcofogo', e); } return x; }, 146272);
  /* ataque automático e habilidades: a flecha não voa de verdade, o golpe sai na hora do tiro. _afK = a flecha usada, _afN = quantas ainda podem cravar */
  const usando = (p, n, fn) => { const k = flArq(p) && !p._melee ? flUsa(p) : null; if (!k) return fn(); p._afK = k; p._afN = n; try { return fn(); } finally { p._afK = null; p._afN = 0; } };
  Nae.gancho('basicAttack', 'arcofogo.ataque', function (next, p, m, now) { return usando(p, 1, () => next(p, m, now)); }, 146270);
  Nae.gancho('useSkill', 'arcofogo.habilidade', function (next, p, i, msg) { const sk = flArq(p) && (SKILLS.archer || [])[i], n = sk && FLECHA.gasta[sk.id]; return n ? usando(p, n, () => next(p, i, msg)) : next(p, i, msg); }, 146270);
  Nae.gancho('hitMonster', 'arcofogo.golpe', function (next, p, m, mult, delay) {
    const k = p && p._afK; if (!k || !m || S._estIn || !S.monsters[m.id]) return next(p, m, mult, delay); const fogo = afE(k), el = p._el, h = m.hp; if (fogo) { p._el = 'fire'; mult = (mult || 1) * AFOGO.dano; }
    try { return next(p, m, mult, delay); } finally { p._el = el || null; try { if (fogo) { afPassa(now_(), p.x, p.y, m.x, m.y); if (m.hp > 0 && m.hp < h) afAcende(p, m, 'm'); } else if (p._afN > 0 && m.hp < h) { p._afN--; afCrava(m, p, k); if (!S.monsters[m.id]) afVolta(m); } } catch (e) { console.warn('arcofogo', e); } } }, 146271);
  Nae.gancho('anim', 'arcofogo.anim', function (next, w, e, a, x, y, o, ...r) { return next(w, e, a, x, y, o && o.proj === 'arrow' && e && afE(e._afK) ? Object.assign({}, o, { proj: 'farrow' }) : o, ...r); }, 146270);
  Nae.gancho('shot', 'arcofogo.tiro', function (next, p, kind, ...r) { return next(p, kind === 'arrow' && p && afE(p._afK) ? 'farrow' : kind, ...r); }, 146270);
  /* o voo: por onde a de fogo passou, e onde se apagou */
  Nae.gancho('arrowTick', 'arcofogo.voo', function (next, now, dt) {
    const V = (S.arrows || []).filter(A => afE(A.ft)).map(A => [A, A.x, A.y]), r = next(now, dt); if (!V.length) return r; const vivas = new Set(S.arrows || []);
    for (const [A, x, y] of V) { if (!(A.fl || 0)) afPassa(now, x, y, A.x, A.y); if (vivas.has(A)) continue; near(A.x, A.y, { t: 'arfogo', id: A.id, fim: 1, x: A.x, y: A.y, h: Math.max(0, A.h || 0), hit: A.hitou ? 1 : 0 }, VIEW_RADIUS + 10);
      if (!(A.fl || 0) && typeof JORO !== 'undefined') for (const m of Object.values(S.monsters)) if (m.type === 'spiderqueen' && dist(m.x, m.y, A.x, A.y) < JORO.teia.r) { if (now >= (m.joQ || 0)) for (const q of Object.values(S.players)) if (dist(q.x, q.y, m.x, m.y) < 12) tell(q, '🔥 A flecha põe fogo na teia, e ela some do chão.'); m.joQ = now + JORO.teia.queima; } }
    return r; }, 146270);
  if (typeof flCai === 'function') Nae.gancho('flCai', 'arcofogo.cai', function (next, A) { if (afE(A.ft)) return; return next(A); }, 146270);
  if (typeof tcArde === 'function') Nae.gancho('tcArde', 'arcofogo.teia', function (next, x1, y1, x2, y2) { if (next(x1, y1, x2, y2)) return true; const R = S.afR; if (!R || !R.length) return false; const now = now_(), T = { x1, y1, x2, y2 }; return R.some(r => r[4] > now && (tcCruza(r[0], r[1], r[2], r[3], T) != null || tcSeg(r[2], r[3], x1, y1, x2, y2)[0] < AFOGO.teia)); }, 146270);
  if (typeof tcFogoPerto === 'function') Nae.gancho('tcFogoPerto', 'arcofogo.perto', function (next, x, y) { if (next(x, y)) return true; const R = S.afR, now = now_(); return !!(R && R.some(r => r[4] > now && tcSeg(x, y, r[0], r[1], r[2], r[3])[0] < 1)); }, 146270);
}

/* ---------- cliente ---------- */
/* a chama da estopa: nasce na ponta (x, y) e o vento a deita para trás, contra o sentido (dx, dy) do voo */
function afChama(ctx, x, y, dx, dy, now, sem) { const l = Math.hypot(dx, dy) || 1, ax = -dx / l * 0.85, ay = -dy / l * 0.85 - 0.4; ctx.save(); ctx.translate(x - dx / l * 1.5, y - dy / l * 1.5); ctx.rotate(Math.atan2(ax, -ay)); liveFlame(ctx, 0, 1.5, 0.3, now, sem); ctx.scale(0.6, 1.25); liveFlame(ctx, 0, 1, 0.3, now + 70, sem + 5); ctx.restore(); G.lights.push({ x, y, r: 36, c: '255,160,70', a: 0.95, flick: 1 }); }
if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof Nae !== 'undefined' && typeof bowEvent === 'function') {
  G.afF = [];
  Nae.gancho('bowEvent', 'arcofogo.eventos', function (next, m, now) {
    if (m.t !== 'arfogo') return next(m, now); if (!m.fim) { const A = G.flyArrows[m.id]; if (A) A.fogo = 1; return true; }
    G.gArrows = G.gArrows.filter(a => a.id !== m.id); if (!m.hit) G.afF.push({ x: m.x, y: m.y, h: m.h, t0: now }); if (G.afF.length > 40) G.afF.shift(); return true; }, 146270);
  /* a chama na ponta, com luz e fagulha */
  Nae.gancho('flyArrowsDraw', 'arcofogo.chama', function (next, ctx, now, late) {
    next(ctx, now, late); const ox = G.view.ox, oy = G.view.oy;
    for (const id in G.flyArrows) { const A = G.flyArrows[id]; if (!A.fogo || !!A.zo !== late) continue; const t = (now - A.t0) / 1000, p = iso(A.x + A.vx * t, A.y + A.vy * t), sx = p.sx + ox, sy = p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25 - (A.zo || 0); const dx = (A.vx - A.vy) * 32, dy = (A.vx + A.vy) * 16 - (A.vz - A.g * t) * 12.5, l = Math.hypot(dx, dy) || 1; afChama(ctx, sx + dx / l * 6, sy + dy / l * 6, dx, dy, now, +id || 1); if (Math.random() < 0.35) spawnPart('ember', p.sx, sy - oy, 1); }
    if (late) return; G.afF = G.afF.filter(f => now - f.t0 < 1800);
    for (const f of G.afF) { const p = iso(f.x, f.y), k = 1 - (now - f.t0) / 1800, sx = p.sx + ox, sy = p.sy + oy - f.h * 25; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); liveFlame(ctx, sx, sy + 2, 0.3 + 0.25 * k, now, f.t0 % 97); ctx.restore(); G.lights.push({ x: sx, y: sy - 4, r: 30, c: '255,150,60', a: 0.8 * k, flick: 1 }); } }, 146270);
}
