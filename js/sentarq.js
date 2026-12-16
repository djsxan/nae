// ============================================================
//  ARQUEIROS DA MURALHA (16/12, pedido do dono: "arqueiros que atiram")
//  Um arqueiro da Guarda no alto do muro, colado a cada torre da muralha da cidade (28 torres). Atiram em monstros e
//  bandidos que chegam perto do lado de fora, de dia e de noite, com as flechas de verdade (S.arrows: voam, caem, erram,
//  acertam pela altura). Não são moradores: não entram na simulação da cidade, não morrem e não andam. As flechas deles
//  não ferem jogadores nem moradores no caminho. O monstro abatido fica no chão para ser revistado, sem experiência para
//  ninguém. As posições saem do mapa (iguais no anfitrião e nos convidados); o anfitrião manda só o tiro.
// ============================================================
const SARQ = { alcance: 15, cad: [2600, 3600], erro: 0.05, pow: 0.92, dano: 11, tick: 250, h: 3.5 + 1.45, frente: 0.95, lista: null };

/* posições: para cada torre quadrada da volta da cidade, a casa de muro mais perto, e o lado de fora */
function sarqPos() { if (SARQ.lista) return SARQ.lista; const L = SARQ.lista = []; if (typeof WORLD === 'undefined' || typeof O === 'undefined' || !WORLD.gates) return L;
  const G0 = k => WORLD.gates.find(g => g.kind === k), gS = G0('main'), gN = G0('small'), gW = G0('west'), gE = G0('east'); if (!gS || !gN || !gW || !gE) return L;
  const x0 = gW.x0, X1 = gE.x0, y0 = gN.y, y1 = gS.y, W = MAP_W, usado = new Set();
  for (let y = y0 - 4; y <= y1 + 4; y++) for (let x = x0 - 4; x <= X1 + 4; x++) { const i = y * W + x; if (WORLD.obj[i] !== O.TOWER || WORLD.tvar[i] < 6 || WORLD.tvar[i] > 8) continue;
    const lado = y <= y0 + 1 ? 'N' : y >= y1 - 1 ? 'S' : x <= x0 + 1 ? 'W' : 'E', fora = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[lado];
    let best = null, bd = 1e9; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const xx = x + dx, yy = y + dy, j = yy * W + xx; if (WORLD.obj[j] !== O.WALL || usado.has(j)) continue;
      if ((lado === 'N' || lado === 'S') && yy !== (lado === 'N' ? y0 : y1)) continue; if ((lado === 'W' || lado === 'E') && xx !== (lado === 'W' ? x0 : X1)) continue;
      if (WORLD.gates.some(g => Math.abs(xx - (g.x0 + (g.x1 ?? g.x0)) / 2) < 4 && Math.abs(yy - (g.y ?? (g.y0 + 2))) < 4)) continue;
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = [xx, yy, j]; } }
    if (best) { usado.add(best[2]); L.push({ k: L.length, x: best[0], y: best[1], fora, lado }); } }
  return L; }

/* ================= SERVIDOR ================= */
function sarqAlvo(A, now) { let best = null, bd = SARQ.alcance;
  for (const m of Object.values(S.monsters || {})) { const D = MON[m.type]; if (!D || m.hp <= 0 || !(D.aggro > 0) || (m.alt || 0) > 1.2 || m.entOf) continue;
    const ox = m.x - A.x, oy = m.y - A.y; if (ox * A.fora[0] + oy * A.fora[1] < 0.8) continue;   /* só do lado de fora do muro */
    const d = Math.hypot(ox, oy); if (d < bd) { bd = d; best = m; } }
  return best; }
function sarqAtira(A, m, now) { const v = (BOW.vMin + (BOW.vMax - BOW.vMin) * SARQ.pow) * 2, g = BOW.g;
  const sx = A.x + A.fora[0] * SARQ.frente, sy = A.y + A.fora[1] * SARQ.frente, a = Math.atan2(m.y - sy, m.x - sx) + (Math.random() - 0.5) * 2 * SARQ.erro, D = Math.hypot(m.x - sx, m.y - sy) * 2;   /* metros (1 casa = 2 m), como no arco do jogador */
  const h0 = groundH(A.x, A.y) + SARQ.h, dh = (groundH(m.x, m.y) + (MON_HT[m.type] || 1.6) * 0.62) - h0, disc = v ** 4 - g * (g * D * D + 2 * dh * v * v);
  const th = (disc >= 0 ? Math.atan((v * v - Math.sqrt(disc)) / (g * D)) : Math.PI / 4) + (Math.random() - 0.5) * SARQ.erro;
  const R = { id: _arrowId++, by: 'SA' + A.k, sa: A.k + 1, x: sx, y: sy, h: h0, vx: Math.cos(a) * v * Math.cos(th) / 2, vy: Math.sin(a) * v * Math.cos(th) / 2, vz: v * Math.sin(th), t0: now, pow: SARQ.pow, a, bi0: WORLD.bld[tileAt(sx, sy)], fl: 0, fb: -1 };
  (S.arrows = S.arrows || []).push(R);
  near(sx, sy, { t: 'arrow', id: R.id, x: R.x, y: R.y, h: R.h, vx: R.vx, vy: R.vy, vz: R.vz, g }, VIEW_RADIUS + 10);
  near(A.x, A.y, { t: 'sarq', k: A.k, a: +a.toFixed(3) }, VIEW_RADIUS + 10); }
/* o monstro que cai pela flecha do muro: corpo no chão com o saque, sem experiência */
function sarqMata(m) { delete S.monsters[m.id]; if (typeof obsCount === 'function') obsCount('mon', m.x, m.y); near(m.x, m.y, { t: 'mdie', id: m.id, d: 0 });
  for (const id in S.players) if (S.players[id].target === m.id) S.players[id].target = null;
  const def = MON[m.type], gold = rint(def.gold[0], def.gold[1]), drops = []; for (const [k, ch] of MON_LOOT[m.type] || []) if (Math.random() < ch) drops.push(k);
  if (m.type !== 'wisp') (S.corpses = S.corpses || {})[m.id] = { lost: m.lost || 0, id: m.id, type: m.type, x: m.x, y: m.y, z: m.z || 0, gold, items: drops, looted: !gold && !drops.length, until: now_() + 1800000 }; }
if (typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'sentarq.dano', function (next, A, p, q, k, part, h, dx, dy, fa) {
    if (!A || !A.sa) return next(A, p, q, k, part, h, dx, dy, fa);
    if (k !== 'm' || !S.monsters[q.id]) return;   /* não fere gente: a flecha some */
    const dmg = Math.round(SARQ.dano * (part === 'head' ? 2 : part.startsWith('leg') ? 0.75 : 1) * (0.85 + Math.random() * 0.3));
    q.hp -= dmg; q.arrows = (q.arrows || 0) + 1; if (part.startsWith('leg')) q.slowUntil = Math.max(q.slowUntil || 0, now_() + 60000);
    near(q.x, q.y, { t: 'hit', k: 'm', id: q.id, x: q.x, y: q.y, dmg, crit: part === 'head', d: 0, by: A.by, ax: A.x, ay: A.y, hv: part === 'head' ? 1 : 0 });
    near(q.x, q.y, { t: 'stick', k, id: q.id, part, h, lx: dx, ly: dy, a: fa }, VIEW_RADIUS + 10);
    if (q.hp <= 0) sarqMata(q); }, 500);
  /* quem morre sangrando de flecha sem um atirador por perto (as do muro, ou o jogador que saiu) sumia do anfitrião sem avisar
     ninguém: na tela o bicho ficava parado para sempre. Agora cai, com corpo e saque, como os outros. */
  if (typeof arrowBleedTick === 'function') Nae.gancho('arrowBleedTick', 'sentarq.sangra', function (next, now) {
    if (now - (S.arrowBleedT || 0) >= 1000) for (const m of Object.values(S.monsters || {})) if (m.arrows && m.hp - m.arrows <= 0 && !S.players[m.arrowBy]) sarqMata(m);
    return next(now); }, 500);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'sentarq.tiro', function (next, ...a) { const r = next(...a); try { const now = now_(); if (now - (S.sarqT || 0) < SARQ.tick) return r; S.sarqT = now;
      if (!Object.keys(S.players || {}).length) return r;
      for (const A of sarqPos()) { const st = (S.sarq = S.sarq || {})[A.k] || (S.sarq[A.k] = { prox: 0 }); if (now < st.prox) continue;
        if (!Object.values(S.players).some(p => !(p.fl || 0) && Math.abs(p.x - A.x) < 40 && Math.abs(p.y - A.y) < 40)) continue;   /* ninguém por perto: o muro descansa */
        const m = sarqAlvo(A, now); if (!m) { st.prox = now + 700; continue; }
        sarqAtira(A, m, now); st.prox = now + SARQ.cad[0] + Math.random() * (SARQ.cad[1] - SARQ.cad[0]); } } catch (e) { console.warn('sentarq', e); } return r; }, 500);
}

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  G.sarq = {};
  if (typeof clientOnServer === 'function') { const _coSA = clientOnServer; clientOnServer = function (m) { if (m && m.t === 'sarq') { G.sarq[m.k] = { a: m.a, t: performance.now() }; return; } return _coSA.apply(this, arguments); }; }
  /* desenho: o arqueiro em pé no alto do muro (uma altura de andar), virado para fora ou para o último alvo */
  function sarqDesenha(ctx, now) { if (typeof heroSprite3D !== 'function' || typeof iso !== 'function' || !G.me || (G.me.fl || 0)) return; const ox = G.view.ox, oy = G.view.oy, vw = ctx.canvas.width / (window.devicePixelRatio || 1) / SCALE, vh = ctx.canvas.height / (window.devicePixelRatio || 1) / SCALE;
    for (const A of sarqPos()) { if (Math.abs(A.x - G.me.x) > 30 || Math.abs(A.y - G.me.y) > 30) continue; const p = iso(A.x, A.y), sx = p.sx + ox, sy = p.sy + oy - FLOOR_PX; if (sx < -60 || sx > vw + 60 || sy < -80 || sy > vh + 120) continue;
      const T = G.sarq[A.k], pn = performance.now(), dt = T ? pn - T.t : 1e9, ang = T && dt < 6000 ? T.a : Math.atan2(A.fora[1], A.fora[0]);
      const P = { dir: dirFromVecS(Math.cos(ang), Math.sin(ang)), walk: -1 }; if (dt < BOW.loose) P.act = { k: 'loose', f: Math.min(11, Math.floor(dt / BOW.loose * 12)) }; else if (dt < BOW.loose + BOW.nock) P.act = { k: 'nock', f: Math.min(11, Math.floor((dt - BOW.loose) / BOW.nock * 12)) };
      const s = heroSprite3D('archer', '', '#7a2a22', P); if (s) pblit(ctx, s, sx, sy); } }
  globalThis.sarqDesenha = sarqDesenha;
  addEventListener('load', () => { if (typeof drawJobsOverlay !== 'function') return; const _djSA = drawJobsOverlay; drawJobsOverlay = function (ctx, now) { try { sarqDesenha(ctx, now); } catch (e) { } return _djSA.apply(this, arguments); }; });
}
