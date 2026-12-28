/* ============================================================
   FORTIM DOS DESERTORES (v1.428.0) — o reduto do Capitão Varrick com altura de verdade.
   O torreão (FORTIM, em js/world.js) tem o topo a 9 m do chão: ground CLIFF + fl1 1 = andar z 1, como o Covil e os mirantes.
   Sobe-se pela escada encostada na fachada sul. Norte e oeste têm paredes altas; sul e leste, só um parapeito quebrado.
   · A GUARNIÇÃO DO ALTO (Varrick, os de escudo e os lanceiros; m.tr = 1) vive e luta lá em cima. Enquanto um deles pensa,
     TRM aponta para ele e o "chão" do jogo inteiro (canStand, walkableTile, sightClear, nvOk) passa a ser o topo e a escada.
     Eles não descem ao acampamento, e quem está embaixo não é alvo deles. Os bandidos do acampamento não sobem.
   · A QUEDA: quem é arremessado por cima do parapeito cai os 9 m e morre, de vida cheia. Contra as paredes altas, só bate.
     Do parapeito do sul para os degraus altos da escada são poucos metros: machuca. Rolar pela escada também. Andando ninguém cai: o parapeito segura.
   · Escudo erguido, esquiva e sair da frente continuam valendo (js/varrick.js). Nada de aviso no chão nem texto sobre ninguém.
   ============================================================ */
if (typeof WORLD !== 'undefined' && typeof WORLD_FORTIM !== 'undefined' && WORLD_FORTIM) {
  WORLD.fortim = WORLD_FORTIM; if (!WORLD.stairN) WORLD.stairN = new Uint8Array(MAP_W * MAP_H);
  for (let k = 0; k < FORTIM.esc.n; k++) for (let q = 0; q < FORTIM.esc.larg; q++) WORLD.stairN[(FORTIM.esc.y0 + q) * MAP_W + FORTIM.esc.x0 + k] = FORTIM.esc.n;
}
const FORTIM_R = { sobe: 0.3 /* a partir desta altura da escada a guarnição já vê e enfrenta quem sobe */, queda: 800 /* ms do parapeito ao chão */, longe: 1.7 /* cai pelo menos a esta distância da parede */, passaDe: 6, tipos: ['deserter', 'desesc', 'deserterchief'] };
/* ---------- regras (servidor e cliente) ---------- */
function ftEm(x, y) { return !!(WORLD.fortim && inBounds(Math.round(x), Math.round(y)) && WORLD.fortim[tileAt(x, y)]); }
function ftAltura(x, y) { const h = stairH(x, y); return h >= 0 ? h : 1; }
function ftPisa(x, y, r) { if (!ftEm(x, y)) return false; const h = stairH(x, y); return h >= 0 ? h >= FORTIM_R.sobe : canStandZ(x, y, 1, r); }
function ftAlvo(p) { return !(p.fl || 0) && (p.z || 0) >= FORTIM_R.sobe && ftEm(p.x, p.y); }
/* parede alta: norte, oeste e o torreão do canto */
function ftParede(x, y) { const a = Math.round(x) - FORTIM.x0, j = Math.round(y) - FORTIM.y0; return a <= 0 || j <= 0 || (a < 3 && j < 3); }
/* por onde passa o corpo arremessado do alto: por cima do parapeito e dos móveis; bate na parede alta; fora da torre, cai */
function ftTrilho(p, ux, uy, D, segura) { const quem = TRM; TRM = null; try { return ftTrilho0(p, ux, uy, D, segura); } finally { TRM = quem; } }   /* a queda termina no chão de todos, mesmo com Varrick pensando no alto */
function ftTrilho0(p, ux, uy, D, segura) {
  const z0 = p.z || 0, r = { x: p.x, y: p.y, z: z0, muro: 0, estaca: 0, bate: 0, caiu: 0, kb: 0 }; let sai = 0, borda = 0;
  for (let s = 0.2; s <= D + (sai ? FORTIM_R.passaDe : 0); s += 0.2) { const x = p.x + ux * s, y = p.y + uy * s; if (!inBounds(Math.round(x), Math.round(y))) break;
    if (ftEm(x, y)) { if (sai) break; if (ftParede(x, y)) { r.bate = 1; break; } const h = ftAltura(x, y); if (h > z0 + 0.35 && z0 < 0.5) { r.bate = 1; break; } if (h >= 1 && !canStandZ(x, y, 1, 0.02)) borda = s; if (canStandZ(x, y, h, 0.24)) { r.x = x; r.y = y; r.z = h; } continue; }
    if (segura) break; if (!sai) sai = s;
    if (canStand(x, y, 0, 0.3)) { r.x = x; r.y = y; r.z = 0; r.caiu = 1; if (s >= sai + FORTIM_R.longe) break; } }
  if (sai && !r.caiu) { const x0 = p.x + ux * (sai + 1), y0 = p.y + uy * (sai + 1); for (let R = 0.5; R < 7 && !r.caiu; R += 0.5) for (let k = 0; k < 16 && !r.caiu; k++) { const x = x0 + Math.cos(k * 0.3927) * R, y = y0 + Math.sin(k * 0.3927) * R; if (!ftEm(x, y) && canStand(x, y, 0, 0.3)) { r.x = x; r.y = y; r.z = 0; r.caiu = 1; } } }   /* só água à frente: a margem mais perto */
  if (!r.caiu && borda && z0 - r.z >= 0.5 && z0 >= 0.5) { r.caiu = 1; sai = borda; }   /* por cima do parapeito do sul, direto nos degraus lá embaixo */
  if (r.caiu) { r.kb = Math.min(0.95, sai / Math.max(0.1, dist(r.x, r.y, p.x, p.y))); if (z0 < 0.5) { r.caiu = 0; r.muro = 1; } }   /* do pé da escada não é queda de matar */
  else if (z0 - r.z > 0.3) r.muro = 1;   /* rolou pela escada */
  return r;
}
function ftMorre(p, m, txt) { gpMata(p, m, txt || '🏰 Você caiu do alto da Torre dos Desertores. São nove metros até o chão.', 2800); }

if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && WORLD.fortim) {
  /* ---------- a guarnição do alto ---------- */
  if (typeof monsterThink === 'function') Nae.gancho('monsterThink', 'fortim.pensa', function (next, m, players, now, dt) {
    if (!m.tr) return next(m, players, now, dt);
    if (!ftPisa(m.x, m.y, 0.1)) { m.x = m.homeX; m.y = m.homeY; m.path = null; m.gp = null; }   /* empurrado para dentro de um móvel: volta ao posto */
    TRM = m; try { const a = m.aggro && S.players[m.aggro]; if (a && !ftAlvo(a) && !(a.gpMorto)) { m.aggro = null; m.taunt = null; m.atk = null; if (m.gp && m.gp.f !== 5) m.gp = null; m.returning = dist(m.x, m.y, m.homeX, m.homeY) > 1.5; }   /* o alvo desceu: cada um volta ao posto */
      return next(m, players, now, dt); } finally { TRM = null; m.z = ftAltura(m.x, m.y); }
  }, 146273);
  if (typeof bdTique === 'function') Nae.gancho('bdTique', 'fortim.bando', function (next, B, players, now) { if (!B.tr || TRM) return next(B, players, now); TRM = S.monsters[B.ids[0]] || B; try { return next(B, players, now); } finally { TRM = null; } }, 146274);
  Nae.gancho('spawnAt', 'fortim.nasce', function (next, type, x, y, extra) { if (extra && extra.bs === 'fort' && extra.z && FORTIM_R.tipos.includes(type)) extra.tr = 1; return next(type, x, y, extra); }, 146275);
  /* vagas: Varrick, os de escudo e os lanceiros no topo; os bandidos e a patrulha no acampamento */
  Nae.gancho('initBastions', 'fortim.vagas', function (next) { const r = next(), L = [];
    for (let j = 2; j <= FORTIM.h - 2; j++) for (let a = 2; a <= FORTIM.w - 2; a++) { const x = FORTIM.x0 + a, y = FORTIM.y0 + j; if (canStandZ(x, y, 1, 0.35) && !(a >= 11 && j >= 8)) L.push([x, y]); }   /* livre perto da chegada da escada */
    let n = 0; for (const s of S.bslots) { if (s.b.id !== 'fort' || s.patrol || !FORTIM_R.tipos.includes(s.type) || !L.length) continue; s.z = 1; s.pos = s.boss ? [FORTIM.x0 + 7, FORTIM.y0 + 4] : L[(n++ * 37 + 11) % L.length].slice(); } return r; }, 146276);
  /* ---------- quem é arremessado lá do alto por qualquer golpe (os dois escudos, por exemplo) ---------- */
  Nae.gancho('gpArremessa', 'fortim.arremessa', function (next, p, ux, uy, D, extra) {
    if (!p || p.dev || (p.fl || 0) || !ftEm(p.x, p.y) || (p.z || 0) < 0.05) return next(p, ux, uy, D, extra);
    if (p.carrying && typeof dropCarried === 'function') dropCarried(p); const now = now_(), R = ftTrilho(p, ux, uy, D, psNovo(p)), l = dist(R.x, R.y, p.x, p.y), ms = Math.round(650 + l * 60 + (R.caiu ? FORTIM_R.queda : 0));
    near(p.x, p.y, { t: 'fling', id: p.id, fx: p.x, fy: p.y, fz: p.z || 0, tx: R.x, ty: R.y, tz: R.z, ms, kb: R.caiu ? +R.kb.toFixed(2) : 0, ...extra });
    Object.assign(p, { x: R.x, y: R.y, z: R.z, flungUntil: now + ms + 900, lastMv: now, sit: null, atk: null });
    if (R.caiu) { const mid = extra && extra.por; setTimeout(() => { try { if (S.players[p.id] === p && !p.gpMorto) ftMorre(p, S.monsters[mid] || null); } catch (e) { console.warn('torre', e); } }, ms); }
    return ms; }, 146277);
  /* cavalo não fica no alto nem dentro da pedra: sem cavaleiro (derrubado da sela lá em cima, ou salvo ali antes de a torre existir), espera ao pé da escada */
  if (typeof cvTick === 'function') Nae.gancho('cvTick', 'fortim.cavalo', function (next, now) {
    for (const id in S.cvR) { const r = S.cvR[id]; if (!r.rider && ftEm(r.x, r.y)) { r.x = FORTIM.esc.x0 - 2; r.y = FORTIM.esc.y0 + 1; r.alvo = null; const L = cvRec(), h = L && L.h[id]; if (h) { h.x = r.x; h.y = r.y; } } } return next(now); }, 146278);
}

/* ================= CLIENTE ================= */
/* o voo com queda: fica na altura até passar da borda e só então despenca, cada vez mais depressa */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof stepFling === 'function') Nae.gancho('stepFling', 'fortim.voo', function (next, e, now) {
  const f = e.fling; next(e, now); if (f && f.kb > 0) { /* kb: parte do caminho até a borda; os últimos FORTIM_R.queda ms são a queda */
    const k = Math.min(1, (now - f.t0) / f.ms), kt = 1 - FORTIM_R.queda / f.ms, q = k <= kt ? 0 : (k - kt) / (1 - kt), h = k <= kt ? f.kb * k / kt : f.kb + (1 - f.kb) * (1 - (1 - q) * (1 - q)); e.x = e.rx = f.fx + (f.tx - f.fx) * h; e.y = e.ry = f.fy + (f.ty - f.fy) * h; e.z = f.fz + (f.tz - f.fz) * q * q; } }, 100);
/* ---------- desenho: duas fotos do modelo (js/fortim3d.js), cortadas em faixas de 32 px ----------
   'corpo': fachadas, escada, paredes do norte e do oeste, móveis encostados; 'frente': os parapeitos do sul, do leste e do patamar,
   que ficam por cima de quem está no topo. A profundidade do corpo em cada faixa fica entre quem está atrás e quem está na frente. */
const FORTIM_D = { luz: [[8.5, 5.15, 1.0, 74, 1], [15.95, 3.1, 3.2, 30, 0], [15.95, 3.1, 8.8, 30, 0], [2.4, 2.5, 13.0, 30, 0]] };
function ftFotos() { const D = FORTIM_D; if (D.erro || typeof mFortim !== 'function') return null;
  if (!D.P) { try { const cols = g => { const M = new Map(), v = new THREE.Vector3(), t = [0, 1, 2].map(() => new THREE.Vector3()); g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
        for (let i = 0; i < n; i += 3) { for (let q = 0; q < 3; q++) { v.fromBufferAttribute(p, ix ? ix.getX(i + q) : i + q).applyMatrix4(o.matrixWorld); t[q].copy(v); } for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3], c0 = a.x - a.z, c1 = b.x - b.z, d0 = a.x + a.z, d1 = b.x + b.z, s = Math.max(1, Math.ceil(Math.abs(c1 - c0) * 2)); for (let w = 0; w <= s; w++) { const c = Math.floor(c0 + (c1 - c0) * w / s), dd = d0 + (d1 - d0) * w / s; if (!(M.get(c) >= dd)) M.set(c, dd); } } } }); return M; };
      D.P = ['corpo', 'frente'].map(k => { const g = mFortim(k); if (S3.pin) S3.pin.add('fortim|' + k); return { k, g, cols: [...cols(g)], foto: null, its: {} }; }); } catch (e) { D.erro = e; console.warn('torre3d', e); return null; } }
  for (const P of D.P) if (!P.foto) { const e0 = S3.escalaTmp, b0 = S3.budget; S3.escalaTmp = 1; S3.budget = 1e9; try { P.foto = scen3('fortim|' + P.k, () => P.g); if (P.foto) P.g = null; } finally { S3.escalaTmp = e0; S3.budget = b0; } }
  return D.P.every(P => P.foto) ? D.P : null; }
function ftItens(items, upper, ox, oy, vw, vh) {
  if (!WORLD.fortim || typeof S3 === 'undefined' || !S3.ok || typeof colFaixa !== 'function') return; const D = FORTIM_D, p = iso(FORTIM.x0 - 0.5, FORTIM.y0 - 0.5), sx = p.sx + ox, sy = p.sy + oy;
  if (sx < -620 || sx > vw + 540 || sy < -760 || sy > vh + 420) return; const F = ftFotos(); if (!F) return; D.sx = sx; D.sy = sy;
  for (const id in G.monsters) { const e = G.monsters[id]; if (e.rx != null && ftEm(e.rx, e.ry)) e.z = ftAltura(e.rx, e.ry); }
  const me = G.me, base = FORTIM.x0 + FORTIM.y0 - 1, baixo = !!me && (me.z || 0) < 0.5; let cMe = -99, mx = 0, my = 0, meD = -1e9; if (me) { const q = iso(me.rx, me.ry); mx = q.sx + ox; my = q.sy + oy - (me.z || 0) * FLOOR_PX - 20; cMe = Math.floor((mx - sx) / 32); meD = me.rx + me.ry; }
  const cobre = (s, px, py) => { const fx = px - (sx - s.ax), fy = py - (sy - s.ay); if (fx < 0 || fy < 0 || fx >= s.w || fy >= s.h) return false; const m = maskOf(s); return m.a[Math.floor(fy / 2) * m.w + Math.floor(fx / 2)] > 60; };
  for (const P of F) for (const [c, dd] of P.cols) { const x0 = sx + c * 32; if (x0 < -40 || x0 > vw + 40) continue; const corpo = P.k === 'corpo', d = corpo ? base + Math.abs(c + 0.5) + 0.8 : base + dd;
    let al = 1; if (me && d > meD && Math.abs(c - cMe) <= 2 && (corpo ? baixo : true) && (cobre(P.foto, mx, my + 12) || cobre(P.foto, mx, my - 6) || cobre(P.foto, mx, my - 26))) al = corpo ? 0.26 : 0.45;   /* atrás da pedra: abre uma janela oval em volta de você */
    const it = P.its[c] || (P.its[c] = { k: 0, P, c, fig(ctx) { if (this.al >= 1) { colFaixa(ctx, this.P.foto, D.sx, D.sy, this.c, 1); return; } const oval = () => ctx.ellipse(D.mx, D.my, 50, 62, 0, 0, 7);
      ctx.save(); ctx.beginPath(); ctx.rect(D.sx + this.c * 32 - 1, -4000, 34, 9000); oval(); ctx.clip('evenodd'); colFaixa(ctx, this.P.foto, D.sx, D.sy, this.c, 1); ctx.restore(); ctx.save(); ctx.beginPath(); oval(); ctx.clip(); colFaixa(ctx, this.P.foto, D.sx, D.sy, this.c, this.al); ctx.restore(); } }); D.mx = mx; D.my = my; it.d = d; it.al = al; (corpo ? items : upper).push(it); }
  /* lareira e tochas: clarão que treme, mais forte de noite */
  const noite = typeof dayInfo === 'function' && dayInfo().night, L = D.itL || (D.itL = { k: 0, d: 1e9 - 6, fig(ctx) { const t = performance.now(); for (const [X, Y, Z, r, fogo] of D.luz) { const x = D.sx + (X - Z) * 32, y = D.sy + (X + Z) * 16 - Y * HV, tr = 0.86 + 0.14 * Math.sin(t / 130 + X * 3.1 + Z); if (typeof liveFlame === 'function') liveFlame(ctx, x, y + (fogo ? 6 : 2), fogo ? 0.95 : 0.42, t, X * 13 + Z); if (this.n) { G.lights.push({ x, y, r: r * 1.6, c: '255,150,60', a: 0.6 * tr, flick: 1 }); } } } }); L.n = noite; items.push(L);
}
