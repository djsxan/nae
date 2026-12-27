/* ============================================================
   TECELÃ-GIGANTE (v1.419.0) — redesenho dos monstros, Anel 2 (terceira criatura). Tipo 'spider' (a antiga aranha que fugia).
   Emboscadora e solitária: vive na copa das árvores (ou no alto da rocha, na boca da mina) e quase nunca é vista. Nada de aviso no
   chão nem texto sobre ela: quem presta atenção vê os fios brilharem de leve entre dois troncos, e o cavalo a sente antes.
   · TEIAS (S.tcT, só na memória): fios entre duas árvores ou pedras perto da toca, até TECE.teia.porDona por tecelã e
     TECE.teia.total no mundo. Só existem com jogador por perto, nunca na estrada, perto de prédio, zona segura, Herdade,
     fogueira, morador, escada ou entrada, e se refazem TECE.teia.refaz depois de rompidas.
   · QUEM PASSA fica pendurado (p.gar = { k: 'tecela', f, ... }). A cavalo, é arrancado da sela. Fases do preso (g.f):
       1 preso nos fios   2 sendo enrolado   3 puxado para a copa   4 na copa, sendo picado   (5 morto no casulo, só no cliente)
     Tempo desde a captura: ela aparece em 0,9 s, chega em 2,1 s, enrola até 3,7 s, puxa até 4,9 s, pica e mata em 6,3 s.
   · SOLTAR: ESPAÇO martelado (1,3 s nos fios; 2,3 s depois de enrolado) ou chute antes de enrolar; um aliado cortando os fios
     com a arma, ou ferindo a tecelã, solta na hora; fogo (tocha de alguém colado, magia) queima os fios. O herói cai e se fere.
   · FOGO E CORTE: quem anda de tocha acesa atravessa queimando a teia; um golpe de arma na direção dos fios abre a passagem
     (e chama a dona). Ela recua do fogo e, se ele insiste, volta para a copa.
   · NO CHÃO: bote curto (0,7 s encolhida), picada, jato de seda que atrasa 2 s; ferida, sobe pelo fio e desce em outro ponto.
   · NOVATO (bdNovato): só fica preso, leva duas picadas que não matam e é largado; ela não desce para caçá-lo.
   · Feras da arena (m.colFera): só o chão, sem teia, sem fio e sem jato.
   Altura: m.alt (1 = 2 metros; acima de 1,2 nenhum golpe nem flecha alcança). Escondida na copa (m.tcOc) ela nem vai para os clientes.
   Fases na linha de estado (m.gp.f): 1 encolhe   2 bote   3 no fio   4 enrolando   5 picando na copa   6 jato   7 recua do fogo
   Números em TECE.
   ============================================================ */
const TECE = {
  teia: { porDona: 3, total: 36, raio: 8, par: [2, 4.7], perto: 42, longe: 70, cada: 1100, livre: 5, refaz: [45000, 75000], estrada: 2, predio: 4, seguro: 7, npc: 3.5, entre: 1.7, pega: 0.3, ve: 26, reenvia: 6000 },
  presa: { vem: 900, desce: 1200, enrola: 1600, puxa: 1200, pica: 1400, picadas: [400, 900], dano: 0.55, piso: 0.1, baixo: 0.42, alto: 4.2, esc: 8, escC: 4.5, toque: 100, chute: 24, livre: 2500, junto: 1.15, queda: [0.04, 0.2], fogo: 1.4 },
  nov: { picadas: [400, 1000], larga: 1500, piso: 0.15, dano: 0.3, calma: 45000 },
  copa: { alto: 5.4, desce: 900, sobe: 750, raio: 9, vel: 1.6, cai: 2.4, espera: [2500, 6000], volta: [9000, 15000], galho: 2.8, pedra: 3.2, some: 3000 },
  bote: { min: 1.35, max: 3.3, prep: 700, trava: 150, voa: 260, raio: 0.95, dano: 1, escudo: 0.35, cd: [3800, 6000], recua: 700 },
  jato: { min: 2.6, max: 6.5, prep: 550, vel: 9, raio: 0.8, lento: 2000, cd: [7000, 10000] },
  ferida: { frac: 0.3, cd: 9000, fora: [1500, 2500] },
  fogo: { cada: 300, tocha: 3.8, perto: 2.5, raio: 3, recua: [1200, 1900], volta: [3000, 4800], dist: 4, desiste: 2 },
};
const tcRnd = a => a[0] + Math.random() * (a[1] - a[0]);
/* altura do preso (metros acima do chão) na fase f, t ms depois de ela começar: a mesma conta no servidor e no desenho */
function tcAltura(f, t) {
  const C = TECE.presa; if (f === 1) return C.baixo * Math.min(1, t / 220) * (1 + 0.35 * Math.exp(-t / 260) * Math.sin(t / 70)); if (f === 2) return C.baixo; if (f >= 4) return C.alto;
  const k = Math.max(0, Math.min(1, t / C.puxa)), n = Math.min(2, Math.floor(k * 3)), u = k * 3 - n, e = u * u * (3 - 2 * u); return C.baixo + (C.alto - C.baixo) * Math.min(1, (n + e) / 3);   /* três puxões */
}
/* distância de um ponto ao segmento, e onde ao longo dele (0 a 1) */
function tcSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1e-9, k = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l)); return [Math.hypot(px - x1 - dx * k, py - y1 - dy * k), k]; }
/* o passo de a até b cruza o segmento? devolve a posição ao longo da teia, ou null */
function tcCruza(ax, ay, bx, by, T) { const rx = bx - ax, ry = by - ay, sx = T.x2 - T.x1, sy = T.y2 - T.y1, d = rx * sy - ry * sx; if (Math.abs(d) < 1e-9) return null; const u = ((T.x1 - ax) * sy - (T.y1 - ay) * sx) / d, v = ((T.x1 - ax) * ry - (T.y1 - ay) * rx) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? v : null; }

/* ---------- servidor: as teias ---------- */
function tcT() { return S.tcT || (S.tcT = {}); }
function tcPreso(p) { return !!(p && p.gar && p.gar.k === 'tecela'); }
function tcArv(o) { return (TECE._arv || (TECE._arv = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW]))).has(o); }
function tcAncora(i) { const o = WORLD.obj[i]; return tcArv(o) ? 1 : (TECE._ped || (TECE._ped = new Set([O.ROCK, O.BOULDER, O.DEADTREE, O.RUBBLEBIG].filter(v => v != null)))).has(o) || WORLD.ground[i] === T.CLIFF ? 2 : 0; }
/* tem onde subir perto daqui? (copa de árvore ou rocha) */
function tcGalho(x, y) { const C = TECE.copa, R = 4; x = Math.round(x); y = Math.round(y); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { if (!inBounds(x + a, y + b)) continue; const d = Math.hypot(a, b), i = (y + b) * MAP_W + x + a; if ((d <= C.galho && tcArv(WORLD.obj[i])) || (d <= C.pedra && (WORLD.ground[i] === T.CLIFF || WORLD.obj[i] === O.CAVE))) return true; } return false; }
/* lugar onde nenhum fio pode ser esticado */
function tcProibido(x, y) {
  const C = TECE.teia, X = Math.round(x), Y = Math.round(y), i = Y * MAP_W + X; if (!inBounds(X, Y) || X < 8 || Y < 8 || X > MAP_W - 9 || Y > MAP_H - 9) return true;
  if (inSafe(x, y) || (typeof hdDentro === 'function' && hdDentro(X, Y))) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inSafe(x + a * C.seguro, y + b * C.seguro)) return true;
  const RD = WORLD.rdir; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const j = i + b * MAP_W + a, d = Math.max(Math.abs(a), Math.abs(b)), o = WORLD.obj[j], g = WORLD.ground[j];
    if (d <= C.estrada && ((RD && RD[j]) || g === T.BRIDGE || g === T.COBBLE || g === T.WATER)) return true; if (d <= C.predio && WORLD.bld[j] >= 0) return true;
    if (o && d <= 4 && (o === O.CAMPFIRE || o === O.STAIRS || o === O.CAVE || o === O.GATE || o === O.TENT || o === O.WELL || o === O.BRAZIER)) return true; }
  for (const B of BASTIONS) if (B.id !== 'mine' && dist(x, y, B.x, B.y) < B.r + 5) return true;
  for (const id in S.npcs) { const n = S.npcs[id]; if (n && !n.dead && Math.abs(n.x - x) < C.npc && Math.abs(n.y - y) < C.npc) return true; }
  return false;
}
/* escolhe duas âncoras perto da toca com o meio livre */
function tcEstica(m, now) {
  const C = TECE.teia, hx = Math.round(m.homeX), hy = Math.round(m.homeY), A = [], TT = tcT(); for (let b = -C.raio; b <= C.raio; b++) for (let a = -C.raio; a <= C.raio; a++) { if (!inBounds(hx + a, hy + b)) continue; const i = (hy + b) * MAP_W + hx + a; if (a * a + b * b <= C.raio * C.raio && tcAncora(i)) A.push([hx + a, hy + b]); }
  if (A.length < 2) return null;
  for (let q = 0; q < 40; q++) { const P = A[Math.floor(Math.random() * A.length)], Q = A[Math.floor(Math.random() * A.length)], d = Math.hypot(P[0] - Q[0], P[1] - Q[1]); if (d < C.par[0] || d > C.par[1]) continue;
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2; let ok = true; const n = Math.ceil(d / 0.25); for (let k = 1; k < n && ok; k++) { const s = k / n * d; if (s > 0.7 && s < d - 0.7 && !canStand(P[0] + (Q[0] - P[0]) * k / n, P[1] + (Q[1] - P[1]) * k / n, 0, 0.2)) ok = false; }
    if (!ok || tcProibido(mx, my) || tcProibido(P[0] * 0.8 + Q[0] * 0.2, P[1] * 0.8 + Q[1] * 0.2) || tcProibido(P[0] * 0.2 + Q[0] * 0.8, P[1] * 0.2 + Q[1] * 0.8)) continue;
    for (const id in TT) { const w = TT[id]; if (dist((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2, mx, my) < C.entre) { ok = false; break; } } if (!ok) continue;
    for (const id in S.players) { const p = S.players[id]; if (tcSeg(p.x, p.y, P[0], P[1], Q[0], Q[1])[0] < C.livre) { ok = false; break; } } if (!ok) continue;   /* nunca surge em cima de alguém */
    S.tcN = (S.tcN || 0) + 1; return TT[S.tcN] = { id: S.tcN, x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], i1: P[1] * MAP_W + P[0], i2: Q[1] * MAP_W + Q[0], m: m.id, d: m }; }
  return null;
}
/* a teia se rompe: k = 'corta', 'queima' ou 'pega'; sem k some sem alarde */
function tcRompe(w, now, k) { delete tcT()[w.id]; if (w.d && w.d.tc) w.d.tc.teceT = Math.max(w.d.tc.teceT || 0, now + tcRnd(TECE.teia.refaz)); if (k) near((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2, { t: 'tctx', id: w.id, k, w: [w.x1, w.y1, w.x2, w.y2] }); }
/* fogo encostado nos fios: chamas no chão, mato queimando, muralha de fogo, o jato do mago */
function tcArde(x1, y1, x2, y2) {
  if (S.fires) for (const f of S.fires) if (tcSeg(f.x, f.y, x1, y1, x2, y2)[0] < 0.8) return true;
  if (S.zones) for (const z of S.zones) if ((z.k === 'burn' && tcSeg(z.x, z.y, x1, y1, x2, y2)[0] < 1.5) || (z.k === 'firewall' && tcSeg(z.x, z.y, x1, y1, x2, y2)[0] < 2)) return true;
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.5)); for (let k = 0; k <= n; k++) { const x = x1 + (x2 - x1) * k / n, y = y1 + (y2 - y1) * k / n; if (S.burn && S.burn[Math.round(y) * MAP_W + Math.round(x)]) return true;
    for (const id in S.players) { const F = S.players[id].flame; if (!F) continue; const p = S.players[id], dx = x - p.x, dy = y - p.y, al = dx * Math.cos(F.a) + dy * Math.sin(F.a); if (al > 0.1 && al < flameStats(p).R && Math.abs(-dx * Math.sin(F.a) + dy * Math.cos(F.a)) < 0.4 + al * 0.18) return true; } }
  return false;
}
function tcTocha(p) { return !!(typeof pc5Tocha === 'function' && pc5Tocha(p)); }

/* ---------- servidor: o preso ---------- */
function tcManda(p, f, ms, x) { const g = p.gar || {}; near(p.x, p.y, Object.assign({ t: 'tcp', id: p.id, f, ms: Math.round(ms || 0), m: g.m, w: g.w }, x), VIEW_RADIUS + 6); }
function tcFase(p, f, now) { const g = p.gar; g.f = f; g.ft = now; tcManda(p, f, 0); }
function tcPega(p, w, now, k) {
  const m = w.d; k = Math.max(0.15, Math.min(0.85, k)); const x = w.x1 + (w.x2 - w.x1) * k, y = w.y1 + (w.y2 - w.y1) * k, cav = !!p.cav; if (cav && typeof cvDesmonta === 'function') cvDesmonta(p, '🕸️ Os fios o arrancaram da sela!');
  if (p.drag && typeof stopDrag === 'function') stopDrag(p); if (p.carrying && typeof dropCarried === 'function') dropCarried(p);
  if (canStand(x, y, 0, 0.15)) { p.x = x; p.y = y; }
  p.gar = { k: 'tecela', m: m.id, t0: now, x: p.x, y: p.y, w: [w.x1, w.y1, w.x2, w.y2], f: 1, ft: now, deb: 0, n: 0, nov: typeof bdNovato === 'function' && bdNovato(p) ? 1 : 0 };
  Object.assign(p, { gripBy: 'm:' + m.id, dragBy: 'm:' + m.id, choked: false, esc: 0, atk: null, atkQ: null, parry: null, drawT: null, casting: null, sit: null, walking: false, running: false, knockUntil: 0 });
  tcRompe(w, now, 'pega'); tcManda(p, 1, 0); if (m.tc && m.tc.vit == null) m.tc.vit = p.id;
  tell(p, '🕸️ Fios de seda o prenderam! Martele ESPAÇO para se soltar, antes que a dona da teia chegue.'); sendStat(p);
}
/* solta o preso; como: 'solto' (ele mesmo), 'cortado', 'ferido', 'fogo', 'nov', 'some' (sem queda: levado, preso, teleporte) */
function tcSolta(p, como, now) {
  const g = p.gar, C = TECE.presa; if (!tcPreso(p)) return; now = now || now_(); const h = tcAltura(g.f, now - g.ft), m = S.monsters[g.m], M = m && m.type === 'spider' && m.tc ? m : null;
  p.gar = null; p.gripBy = null; if (p.dragBy === 'm:' + g.m) p.dragBy = null; p.choked = false; p.esc = 0; p.tcLivre = now + C.livre; p.lastMv = now;
  if (M && M.tc.vit === p.id) tcLargou(M, p, como, now, g);
  const voa = como === 'some' ? 0 : Math.round(Math.sqrt(2 * Math.max(0.1, h) / 9.8) * 1000); near(p.x, p.y, { t: 'tcp', id: p.id, f: 0, ms: voa, h: +h.toFixed(2), c: g.f, k: como }, VIEW_RADIUS + 6); sendStat(p);
  if (!voa || p.downed || p.gpMorto) return;
  p.stunUntil = Math.max(p.stunUntil || 0, now + voa + 60); p.flungUntil = Math.max(p.flungUntil || 0, now + voa);
  tell(p, como === 'solto' ? '🕸️ Você arrebentou os fios!' : como === 'cortado' ? '🕸️ Cortaram os fios: você está solto.' : como === 'ferido' ? '🕸️ Feriram a tecelã e ela largou você.' : como === 'fogo' ? '🔥 O fogo comeu os fios: você está solto.' : como === 'nov' ? '🕸️ A tecelã perde o interesse e larga você no chão.' : '🕸️ Os fios cederam: você está solto.');
  setTimeout(() => { try { if (S.players[p.id] !== p || p.downed || p.gpMorto) return; const alto = h > 1, raw = Math.min(Math.round(p.maxHp * (C.queda[0] + (C.queda[1] - C.queda[0]) * Math.min(1, h / C.alto))), Math.floor((p.hp - 1) / 1.35)); if (raw > 0) damagePlayer(p, raw, null, 0, null, alto ? (Math.random() < 0.5 ? 'legL' : 'legR') : 'torso');
    if (!p.downed && como !== 'solto') knockPlayer(p, { x: p.x - 0.4, y: p.y - 0.2 }, now_()); } catch (e) { } }, voa);
}
function tcDebate(p, chute) {
  const g = p.gar, C = TECE.presa, now = now_(); if (chute) { if (g.f !== 1 || now < (p.kickT || 0)) return; p.kickT = now + 900; } else { if (now - (g.deb || 0) < C.toque) return; g.deb = now; }
  p.esc = (p.esc || 0) + (chute ? C.chute : g.f === 1 ? C.esc : C.escC); if (p.esc >= 100) tcSolta(p, 'solto', now); else sendStat(p);
}

/* ---------- servidor: a tecelã ---------- */
function tcFio(m, e, now, de, ate, ms) { const t = m.tc; t.e = e; t.t0 = now; t.de = de; t.ate = ate; t.ms = ms; m.tcOc = 0; m.alt = de; m.atk = null; m.path = null; m.wander = null; m.ac = 0; m.gp = { f: 3, t0: now, a: m.gp ? m.gp.a : Math.PI / 4, id: null, d: 0 }; }
function tcSobe(m, now, fora) { m.tc.fora = fora || 0; tcFio(m, 'sobe', now, m.alt || 0, TECE.copa.alto, TECE.copa.sobe); m.aggro = null; m.taunt = null; m.returning = false; }
function tcChao(m, now) { m.tc.e = 'chao'; m.alt = 0; m.tcOc = 0; m.gp = null; m.tc.hp0 = m.hp; m.tc.so = 0; m.nextAtk = Math.max(m.nextAtk || 0, now + 500); m.tc.boteT = Math.max(m.tc.boteT || 0, now + 900); m.tc.jatoT = Math.max(m.tc.jatoT || 0, now + 1800); }
function tcCopa(m, now) { const t = m.tc; t.e = 'copa'; m.alt = TECE.copa.alto; m.tcOc = 1; m.gp = null; m.aggro = null; m.flee = null; m.stunUntil = 0; m.returning = false; if (!(t.volta && now < t.volta.ate)) { m.x = m.homeX; m.y = m.homeY; } if (now >= (t.desceT || 0)) t.desceT = now + tcRnd(TECE.copa.espera); }
/* depois que o preso escapou */
function tcLargou(m, p, como, now, g) {
  const t = m.tc, C = TECE.copa; t.vit = null; if (t.e === 'copa') { if (como === 'solto' && !g.nov) { t.desceT = 0; t.volta = { id: p.id, t: now + 500, ate: now + 8000 }; } else t.desceT = now + (g.nov ? TECE.nov.calma : tcRnd(C.volta)); return; }
  if (g.nov) t.calmo = now + TECE.nov.calma;
  if (como === 'solto' && !g.nov && (m.alt || 0) < 3) { m.aggro = p.id; tcFio(m, 'desce', now, m.alt || 0, 0, Math.max(200, (m.alt || 0) * 260)); const q = tcPonto(m, p, 1.3, 1.9); if (q) { m.x = q[0]; m.y = q[1]; } return; }   /* soltou-se sozinho: ela desce atrás */
  t.volta = !g.nov && como === 'ferido' ? { id: t.fer || p.id, t: now + tcRnd(TECE.ferida.fora) + C.sobe, ate: now + 12000 } : null; t.desceT = now + (g.nov ? TECE.nov.calma : tcRnd(C.volta)); tcSobe(m, now);
}
/* ponto livre em volta do alvo, de preferência pelas costas dele */
function tcPonto(m, p, r0, r1) { const longe = m.tc && m.tc.volta ? 1.3 : 0, vx = m.x, vy = m.y, a0 = isFinite(p.fa) ? p.fa + Math.PI : Math.random() * 6.283; for (let q = 0; q < 14; q++) { const a = a0 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.45, r = r0 + Math.random() * (r1 - r0), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!inBounds(Math.round(x), Math.round(y)) || !canStand(x, y, 0, 0.35) || inSafe(x, y) || WORLD.bld[tileAt(x, y)] >= 0 || monsterAtPos(x, y, m, 0.7) || (q < 10 && longe && dist(x, y, vx, vy) < longe)) continue; let ok = true; for (const id in S.players) if (dist(S.players[id].x, S.players[id].y, x, y) < 0.9) { ok = false; break; } if (ok) return [x, y]; } return null; }
function tcQuer(p, now) { return bdVale(p, now) && gpAlvoOk(p, now) && !p.gar && !p.cav && !p.riding && !p.dragBy && !p.gripBy && !inSafe(p.x, p.y) && !bdNovato(p) && !tcTocha(p); }
/* picada no preso: nunca derruba antes da hora */
function tcPica(m, p, k, piso) { const d = MON[m.type], raw = Math.min(Math.floor((p.hp - p.maxHp * piso) / 1.35), Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * k)); if (raw > 0) damagePlayer(p, raw, m, 0, 'torso', 'torso'); }
function tcCaptura(m, p, now) {
  const t = m.tc, g = p.gar, C = TECE.presa; m.wander = null; m.ac = 0; m.aggro = null; m.atk = null;
  if (t.e === 'chao') { if (dist(m.x, m.y, g.x, g.y) < 1.4 || !tcGalho(m.x, m.y)) { if (dist(m.x, m.y, g.x, g.y) > 0.9) { m.gp = null; chase(m, g.x, g.y, MON.spider.speed * 0.13 * 1.4, now); m.tc.vai = (m.tc.vai || now); if (now - m.tc.vai > 5000) { m.tc.vai = 0; tcSolta(p, 'cede', now); } return; } m.tc.vai = 0; m.x = g.x + 0.06; m.y = g.y + 0.06; tcFio(m, 'desce', now, 0.3, C.junto, 500); return; } tcSobe(m, now); return; }   /* estava no chão: sobe por um fio (ou vem andando) */
  if (t.e === 'sobe') { tcAnda(m, now); if (t.e === 'copa') t.pr = now + 250; return; }
  if (t.e === 'copa') { if (now < Math.max(g.t0 + C.vem, t.pr || 0) || tcFogoPerto(g.x, g.y, now)) return; m.x = g.x + 0.06; m.y = g.y + 0.06; tcFio(m, 'desce', now, TECE.copa.alto, C.junto, C.desce); return; }
  if (t.e === 'desce') { m.x = g.x + 0.06; m.y = g.y + 0.06; if (t.ate < C.junto) { t.ate = C.junto; } if (!tcAnda(m, now)) return; t.e = 'enrola'; t.t0 = now; m.gp = { f: 4, t0: now, a: Math.PI / 4, id: p.id, d: 0 }; g.n = 0; if (!g.nov) { p.esc = 0; tcFase(p, 2, now); tell(p, '🕷️ A tecelã desceu e enrola você em seda!'); sendStat(p); } return; }
  const el = now - t.t0; m.x = g.x + 0.06; m.y = g.y + 0.06;
  if (g.nov) { const N = TECE.nov; if (g.n < N.picadas.length && el >= N.picadas[g.n]) { g.n++; m.gp.f = 5; tcPica(m, p, N.dano, N.piso); } if (tcPreso(p) && el >= N.larga) tcSolta(p, 'nov', now); return; }
  if (t.e === 'enrola') { m.alt = C.junto; if (el >= C.enrola) { t.e = 'puxa'; t.t0 = now; m.gp = { f: 3, t0: now, a: Math.PI / 4, id: p.id, d: 0 }; tcFase(p, 3, now); } return; }
  if (t.e === 'puxa') { m.alt = C.junto + (tcAltura(3, el) - C.baixo) / 2; if (el >= C.puxa) { t.e = 'pica'; t.t0 = now; g.n = 0; m.gp = { f: 5, t0: now, a: Math.PI / 4, id: p.id, d: 0 }; tcFase(p, 4, now); } return; }
  if (t.e === 'pica') { m.alt = C.junto + (C.alto - C.baixo) / 2; if (g.n < C.picadas.length && el >= C.picadas[g.n]) { g.n++; tcPica(m, p, C.dano, C.piso); if (!tcPreso(p)) return; }
    if (el >= C.pica) { const mi = m.id; tcManda(p, 5, 0); p.gar = null; p.gripBy = null; if (p.dragBy === 'm:' + mi) p.dragBy = null; p.esc = 0; t.vit = null; t.volta = null; t.desceT = now + tcRnd(TECE.copa.volta) * 2; if (gpMata(p, m, '🕷️ Pendurado na copa, você sente a última picada da tecelã.')) p.tcMorto = 1; t.e = 'come'; t.t0 = now; } }
}
/* fogo na mão ou no chão perto de um ponto */
function tcFogoPerto(x, y) { const F = TECE.fogo; for (const id in S.players) { const q = S.players[id]; if (!(q.fl || 0) && Math.abs(q.x - x) < F.perto && Math.abs(q.y - y) < F.perto && dist(q.x, q.y, x, y) <= F.perto && !tcPreso(q) && tcTocha(q)) return true; } return nearFire({ x, y }, F.raio); }
/* anda pelo fio; true quando chegou */
function tcAnda(m, now) { const t = m.tc, k = Math.min(1, (now - t.t0) / t.ms), e = t.ate < t.de ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k); m.alt = t.de + (t.ate - t.de) * e; if (k < 1) return false; m.alt = t.ate; if (t.e === 'sobe') tcCopa(m, now); return true; }
/* esperta na copa: segue por cima quem passa perto da toca e desce nas costas dele */
function tcEspreita(m, players, now, dt) {
  const t = m.tc, C = TECE.copa; let q = null;
  if (t.volta) { if (now >= t.volta.ate) t.volta = null; else if (now >= t.volta.t) q = S.players[t.volta.id]; if (q && (!tcQuer(q, now) || dist(q.x, q.y, m.homeX, m.homeY) > 16)) q = null; }
  if (!q && !t.volta && now >= (t.desceT || 0) && now >= (t.calmo || 0)) { let bd = C.raio, perto = null; for (const p of players) { const d = dist(p.x, p.y, m.homeX, m.homeY); if (d < bd && tcQuer(p, now)) { bd = d; perto = p; } }
    if (perto) { const d = dist(m.x, m.y, perto.x, perto.y); if (d > C.cai) { const s = C.vel * dt / d; m.x += (perto.x - m.x) * s; m.y += (perto.y - m.y) * s; t.esp = now; } else if (tcGalho(perto.x, perto.y)) q = perto; } else if (now - (t.esp || 0) > C.some) { m.x = m.homeX; m.y = m.homeY; } }
  if (!q || !tcGalho(q.x, q.y)) return;
  const P = tcPonto(m, q, 1.7, 2.6); if (!P) return; m.x = P[0]; m.y = P[1]; m.aggro = q.id; t.volta = null; tcFio(m, 'desce', now, C.alto, 0, C.desce); m.gp.a = Math.atan2(q.y - m.y, q.x - m.x); t.desceT = now + tcRnd(C.volta);
}
/* o bote: cai em cima de quem estiver no fim do salto */
function tcMorde(m, now) {
  const g = m.gp, C = TECE.bote, d = MON[m.type];
  for (const p of Object.values(S.players)) { if (!gpAlvoOk(p, now) || p.riding || dist(m.x, m.y, p.x, p.y) > C.raio) continue; if (now < (p.dodgeUntil || 0)) { near(p.x, p.y, { t: 'whiff', id: p.id }); continue; }
    let k = C.dano; if (hasShield(p) && (p.parry ? Math.abs(angDiff(p.parry.a, Math.atan2(m.y - p.y, m.x - p.x))) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(p, m.x, m.y))) { k = C.escudo; shieldWear(p, 6); near(p.x, p.y, { t: 'clang', x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 }); }
    damagePlayer(p, Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * k), m, 0); break; }
  g.ok = 1;
}
function tcJato(m, p, now) {
  const C = TECE.jato, d = dist(m.x, m.y, p.x, p.y), ms = Math.round(d / C.vel * 1000), tx = p.x, ty = p.y, id = p.id; near(m.x, m.y, { t: 'tcjato', x: m.x, y: m.y, tx, ty, ms });
  setTimeout(() => { try { const q = S.players[id], n = now_(); if (!q || !gpAlvoOk(q, n) || q.cav || n < (q.dodgeUntil || 0) || dist(q.x, q.y, tx, ty) > C.raio) return; q.slowUntil = Math.max(q.slowUntil || 0, n + C.lento); near(q.x, q.y, { t: 'tcgruda', id, ms: C.lento }); sendStat(q); tell(q, '🕸️ Seda pegajosa nas pernas: você anda devagar por um instante.'); } catch (e) { } }, ms);
}
function tcFogo(m, p, now, dt) {
  const F = TECE.fogo, t = m.tc; if (now >= (t.fgT || 0)) { t.fgT = now + F.cada; let f = p && dist(m.x, m.y, p.x, p.y) <= F.tocha && tcTocha(p) ? p : null; if (!f) for (const id in S.players) { const q = S.players[id]; if (dist(q.x, q.y, m.x, m.y) <= F.perto && tcTocha(q)) { f = q; break; } } if (!f && nearFire(m, 1.8)) f = p || { x: m.x + 0.5, y: m.y + 0.5 };
    if (f && now >= (t.fog || 0)) { t.rec = now + tcRnd(F.recua); t.fog = t.rec + tcRnd(F.volta); t.nf = (t.nf || 0) + 1; t.de0 = f; if (t.nf >= F.desiste && !m.colFera && tcGalho(m.x, m.y)) { t.nf = 0; t.desceT = now + tcRnd(TECE.copa.volta) * 1.5; t.volta = null; t.rec = 0; tcSobe(m, now); return true; } } }
  if (now >= (t.rec || 0)) { if (m.gp && m.gp.f === 7) m.gp = null; return false; }
  const q = t.de0, a = Math.atan2(q.y - m.y, q.x - m.x); if (!m.gp || m.gp.f !== 7) m.gp = { f: 7, t0: now, a, id: null, d: 0 }; else m.gp.a = a; m.atk = null; m.wander = null; m.path = null; m.ac = 0;
  if (dist(m.x, m.y, q.x, q.y) < F.dist) { const s = bdVel(m, MON[m.type], now) * dt * 0.9; for (const da of [0, 0.7, -0.7]) { const nx = m.x - Math.cos(a + da) * s, ny = m.y - Math.sin(a + da) * s; if (canStand(nx, ny, 0, 0.3) && !monsterAtPos(nx, ny, m)) { m.x = nx; m.y = ny; break; } } }
  return true;
}
/* devolve true quando cuidou dela neste passo */
function tcPensa(m, players, now, dt) {
  if (m.type !== 'spider' || !(m.hp > 0)) return false;
  const t = m.tc || (m.tc = { e: 'novo', vit: null, hp0: m.hp }), arena = !!m.colFera;
  if (t.e === 'novo') { if (arena) { t.e = 'chao'; m.alt = 0; } else { if (!tcGalho(m.x, m.y)) tcLugar(m, 8); if (tcGalho(m.x, m.y)) tcCopa(m, now); else tcChao(m, now); } }
  if (arena && t.e !== 'chao') tcChao(m, now);
  if (!arena && now >= (t.teceT || 0)) { t.teceT = now + TECE.teia.cada; tcFia(m, players, now); }
  const v = t.vit != null ? S.players[t.vit] : null; if (t.vit != null) { if (tcPreso(v) && v.gar.m === m.id) { tcCaptura(m, v, now); return true; } t.vit = null; if (t.e !== 'chao' && t.e !== 'copa') tcSobe(m, now); }
  if (t.e === 'come') { if (now - t.t0 > 1600) tcSobe(m, now); return true; }
  if (t.e === 'enrola' || t.e === 'puxa' || t.e === 'pica') { tcSobe(m, now); return true; }
  if (t.e === 'copa') { m.alt = TECE.copa.alto; m.tcOc = 1; m.atk = null; m.gp = null; m.wander = null; m.aggro = null; m.flee = null; tcEspreita(m, players, now, dt); return true; }
  if (t.e === 'sobe' || t.e === 'desce') { const q = m.aggro && S.players[m.aggro]; if (q && m.gp) m.gp.a = Math.atan2(q.y - m.y, q.x - m.x); m.atk = null; if (tcAnda(m, now) && t.e === 'desce') tcChao(m, now); return true; }
  /* no chão */
  const tonto = now < (m.stunUntil || 0) || m.gripBy, foge = m.flee && m.flee.until > now, g = m.gp, p = S.players[m.aggro]; m.alt = 0;
  if (tonto) { if (g) { m.gp = null; t.boteT = now + 2500; } return false; }
  if (g && g.f === 2) { const C = TECE.bote, k = Math.min(1, (now - g.t0) / C.voa), nx = g.sx + (g.tx - g.sx) * k, ny = g.sy + (g.ty - g.sy) * k; if (canStand(nx, ny, 0, 0.25)) { m.x = nx; m.y = ny; } if (k >= 1) { if (!g.ok) tcMorde(m, now); if (now - g.t0 >= C.voa + 260) { m.gp = null; t.boteT = now + tcRnd(C.cd); m.nextAtk = Math.max(m.nextAtk || 0, now + C.recua); } } return true; }
  if (m.atk) return false;
  if (foge && !arena && tcGalho(m.x, m.y)) { tcSobe(m, now); t.desceT = now + tcRnd(TECE.copa.volta); return true; }
  if (tcFogo(m, p, now, dt)) return true;
  if (foge) { m.gp = null; return false; }
  if (!arena && p && t.hp0 - m.hp >= MON.spider.hp * TECE.ferida.frac && now >= (t.ferT || 0) && !(g && g.f === 1) && tcGalho(m.x, m.y)) { t.ferT = now + TECE.ferida.cd; t.volta = { id: p.id, t: now + TECE.copa.sobe + tcRnd(TECE.ferida.fora), ate: now + 12000 }; tcSobe(m, now); return true; }   /* ferida: sobe e volta por outro lado */
  if (g && g.f === 1) { const C = TECE.bote, el = now - g.t0; m.wander = null; m.ac = 0; if (!p || !gpAlvoOk(p, now)) { m.gp = null; return true; } if (el < C.prep - C.trava) { g.a = Math.atan2(p.y - m.y, p.x - m.x); g.d = dist(m.x, m.y, p.x, p.y); } if (el >= C.prep) { const L = Math.min(C.max, Math.max(0.5, g.d - 0.45)); g.f = 2; g.t0 = now; g.sx = m.x; g.sy = m.y; g.tx = m.x + Math.cos(g.a) * L; g.ty = m.y + Math.sin(g.a) * L; g.ok = 0; } return true; }
  if (g && g.f === 6) { const el = now - g.t0; m.wander = null; m.ac = 0; if (p) g.a = Math.atan2(p.y - m.y, p.x - m.x); if (!g.ok && el >= TECE.jato.prep * 0.7) { g.ok = 1; if (p && gpAlvoOk(p, now)) tcJato(m, p, now); } if (el >= TECE.jato.prep + 200) m.gp = null; return true; }
  if (!p || p.downed || m.returning) { m.gp = null; if (arena) return false; t.so = t.so || now; if (now - t.so > (p ? 600 : 1800) && tcGalho(m.x, m.y)) { t.so = 0; tcSobe(m, now); return true; } return false; }
  t.so = 0; if (!gpAlvoOk(p, now) || inSafe(p.x, p.y) || p.gar || now < (m.nextAtk || 0)) return false;
  const d = dist(m.x, m.y, p.x, p.y), livre = () => gpLivre(m.x, m.y, p.x, p.y);
  if (now >= (t.boteT || 0) && d >= TECE.bote.min && d <= TECE.bote.max && livre()) { m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d }; m.path = null; m.wander = null; return true; }
  if (!arena && now >= (t.jatoT || 0) && d >= TECE.jato.min && d <= TECE.jato.max && !p.cav && livre()) { t.jatoT = now + tcRnd(TECE.jato.cd); m.gp = { f: 6, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d }; m.path = null; m.wander = null; return true; }
  return false;
}
/* mantém as teias dela: só com alguém a até TECE.teia.perto casas */
function tcFia(m, players, now) { const C = TECE.teia, TT = tcT(); let perto = false; for (const p of players) if (!(p.fl || 0) && Math.abs(p.x - m.homeX) < C.perto && Math.abs(p.y - m.homeY) < C.perto) { perto = true; break; } if (!perto) return; let n = 0, tot = 0; for (const id in TT) { tot++; if (TT[id].d === m) n++; } if (n < C.porDona && tot < C.total) tcEstica(m, now); }
/* procura uma toca com árvores (ou rocha) por perto */
function tcLugar(m, R) { const conta = (x, y) => { let n = 0; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (inBounds(x + a, y + b) && tcAncora((y + b) * MAP_W + x + a)) n++; return n; }; let best = null, bn = 5;
  for (let q = 0; q < 40; q++) { const x = Math.round(m.x + (Math.random() * 2 - 1) * R), y = Math.round(m.y + (Math.random() * 2 - 1) * R), i = y * MAP_W + x; if (!inBounds(x, y) || zoneAt(x, y) !== m.zone || !REACH[i] || !canStand(x, y, 0, 0.3) || !tcGalho(x, y) || tcProibido(x, y)) continue; const n = conta(x, y); if (n > bn && n < 45) { bn = n; best = [x, y]; } }
  if (!best) return false; m.x = m.homeX = best[0]; m.y = m.homeY = best[1]; return true; }

/* o tique geral: teias, presos e quem esbarra nos fios */
function tcHost(now) {
  const TT = tcT(), C = TECE.teia, P = Object.values(S.players);
  if (now >= (S.tcV || 0)) { S.tcV = now + 1000; for (const id in TT) { const w = TT[id]; if (!w.d || S.monsters[w.m] !== w.d || !(w.d.hp > 0)) { delete TT[id]; continue; } if (!tcAncora(w.i1) || !tcAncora(w.i2)) { tcRompe(w, now, 'corta'); continue; } if (!P.some(p => Math.abs(p.x - w.x1) < C.longe && Math.abs(p.y - w.y1) < C.longe)) delete TT[id]; } }
  if (now >= (S.tcF || 0)) { S.tcF = now + 200; for (const id in TT) { const w = TT[id]; if (tcArde(w.x1, w.y1, w.x2, w.y2)) { tcRompe(w, now, 'queima'); if (w.d.tc && w.d.tc.e === 'copa') w.d.tc.desceT = Math.max(w.d.tc.desceT || 0, now + tcRnd(TECE.copa.volta)); } } }
  for (const p of P) {
    if (tcPreso(p)) { const g = p.gar, m = S.monsters[g.m];
      if (p.downed || p.gpMorto) { tcSolta(p, 'some', now); continue; }
      if (dist(p.x, p.y, g.x, g.y) > 0.7 || (p.fl || 0) || (p.z || 0) >= 0.5 || p.carriedBy || p.grabbed || p.tied || (p.jailUntil || 0) > now || p.execTok) { tcSolta(p, 'some', now); continue; }   /* levado, preso ou teleportado */
      if (!m || !(m.hp > 0) || m.type !== 'spider') { tcSolta(p, 'cede', now); continue; }
      p.gripBy = 'm:' + g.m; p.dragBy = 'm:' + g.m; p.lastMv = now; p.walking = false; p.atk = null; p.parry = null; p.drawT = null;
      if (m.tc && m.tc.vit == null && (m.tc.e === 'copa' || m.tc.e === 'chao')) m.tc.vit = p.id;   /* outro preso esperava a vez */
      if (g.f === 1 && now - g.t0 > 12000) { tcSolta(p, 'cede', now); continue; }   /* a dona não veio (fogo, outra presa): os fios cedem */
      if (tcTocha(p) || (g.f <= 2 && P.some(q => q !== p && dist(q.x, q.y, p.x, p.y) <= TECE.presa.fogo && tcTocha(q))) || (g.f <= 2 && tcArde(p.x - 0.3, p.y, p.x + 0.3, p.y))) { tcSolta(p, 'fogo', now); continue; }
      if (now >= (g.rep || 0)) { g.rep = now + 1500; tcManda(p, g.f, now - g.ft); }
      continue; }
    if (p.tcMorto && !p.gpMorto) { p.tcMorto = 0; near(p.x, p.y, { t: 'tcp', id: p.id, f: 0, ms: 0 }, 1e9); }
    const x0 = p._tcX, y0 = p._tcY; p._tcX = p.x; p._tcY = p.y; if (x0 == null || p.dev || p.downed || p.gpMorto || (p.fl || 0) || (p.z || 0) >= 0.5 || p.carriedBy || p.gar || p.gripBy || p.dragBy || now < (p.flungUntil || 0) || now < (p.tcLivre || 0)) continue;
    const passo = Math.hypot(p.x - x0, p.y - y0); if (passo > 3) continue;
    for (const id in TT) { const w = TT[id]; if (Math.abs(p.x - w.x1) > 6 || Math.abs(p.y - w.y1) > 6) continue; let k = tcCruza(x0, y0, p.x, p.y, w); if (k == null) { const [d, q] = tcSeg(p.x, p.y, w.x1, w.y1, w.x2, w.y2); if (d < C.pega && q > 0.08 && q < 0.92) k = q; } if (k == null) continue;
      if (tcTocha(p)) { tcRompe(w, now, 'queima'); tell(p, '🔥 A tocha come os fios de uma teia grande demais para uma aranha qualquer.'); const t = w.d.tc; if (t) t.desceT = Math.max(t.desceT || 0, now + tcRnd(TECE.copa.volta)); continue; }
      if (p.riding) { tcRompe(w, now, 'corta'); continue; }   /* a guardiã atravessa */
      tcPega(p, w, now, k); break; } }
  if (now >= (S.tcE || 0)) { S.tcE = now + 500; for (const p of P) { const L = []; if (!(p.fl || 0)) for (const id in TT) { const w = TT[id]; if (Math.abs(w.x1 - p.x) <= C.ve && Math.abs(w.y1 - p.y) <= C.ve) L.push([w.id, w.x1, w.y1, w.x2, w.y2]); } const k = L.map(q => q[0]).join(','), E = p._tcE; if ((!E && !L.length) || (E && E.k === k && now - E.t < C.reenvia)) continue; if (E && !L.length && E.k === '' ) continue; p._tcE = { k, t: now }; Net.toOne(p.id, { t: 'tct', l: L }); } }
}
/* golpe de arma: corta teia vazia e solta quem está pendurado */
function tcGolpe(p, A, now) {
  if (!A || !A.reach || A.wpn === 'fist' || (p.fl || 0)) return; const TT = tcT();
  for (const id in S.players) { const q = S.players[id]; if (q !== p && tcPreso(q) && inArc(p.x, p.y, A.a, q.x, q.y, A.reach, A.arc, 0.45)) tcSolta(q, 'cortado', now); }
  for (const id in TT) { const w = TT[id]; if (Math.abs(w.x1 - p.x) > 7 || Math.abs(w.y1 - p.y) > 7) continue; for (let k = 0.05; k < 1; k += 0.1) if (inArc(p.x, p.y, A.a, w.x1 + (w.x2 - w.x1) * k, w.y1 + (w.y2 - w.y1) * k, A.reach, A.arc, 0.1)) { tcRompe(w, now, 'corta'); const t = w.d.tc; if (t && t.e === 'copa' && t.vit == null && tcQuer(p, now)) t.volta = { id: p.id, t: now + 900, ate: now + 9000 }; break; } }   /* cortar os fios chama a dona */
}
/* flecha que passa por quem está pendurado corta o fio */
function tcFlechas(dt) { if (!S.arrows || !S.arrows.length) return; for (const id in S.players) { const p = S.players[id]; if (!tcPreso(p)) continue; const h = tcAltura(p.gar.f, now_() - p.gar.ft); for (const A of S.arrows) { if (A.by === p.id || (A.fl || 0)) continue; if (tcSeg(p.x, p.y, A.x - A.vx * dt, A.y - A.vy * dt, A.x, A.y)[0] < 0.6 && A.h > h - 0.4 && A.h < h + 3.4) { tcSolta(p, 'cortado', now_()); break; } } } }
const TC_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'atk', 'skill', 'tskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use', 'flame', 'jump']);
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('monsterThink', 'tecela.pensa', function (next, m, players, now, dt) { if (m.type !== 'spider') return next(m, players, now, dt);
    let feito = false; try { feito = tcPensa(m, players, now, dt); } catch (e) { m.gp = null; m.alt = 0; m.tcOc = 0; m.tc = { e: 'chao', vit: null, hp0: m.hp }; console.warn('tecela', e); }
    if (feito) return; return next(m, players, now, dt); }, 46220);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'tecela.preso', function (next, from, m) { const p = S.players && S.players[from];
    if (tcPreso(p) && m) { if (m.t === 'struggle' || m.t === 'kick') { try { tcDebate(p, m.t === 'kick'); } catch (e) { console.warn('tecela', e); } return; } if (TC_NAO.has(m.t)) return; }
    return next(from, m); }, 46221);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'tecela.tique', function (next, ...a) { const r = next(...a); try { tcHost(now_()); } catch (e) { console.warn('tecela', e); } return r; }, 46222);
  /* escondida na copa, nada a acerta; ferida com alguém nos fios, larga na hora */
  const antes = (m, p) => { if (m && m.type === 'spider' && m.tc) { m.tc.fer = p && p.id; } }, depois = (m, p) => { if (!m || m.type !== 'spider' || !m.tc || m.tc.vit == null) return; const v = S.players[m.tc.vit]; if (tcPreso(v) && v !== p && (m.alt || 0) < 4.5) tcSolta(v, 'ferido', now_()); };
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'tecela.ferida', function (next, p, m, mult, delay) { if (m && m.tcOc) return; antes(m, p); const r = next(p, m, mult, delay); try { depois(m, p); } catch (e) { console.warn('tecela', e); } return r; }, 46223);
  if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'tecela.ferida', function (next, p, m, dmg, crit, delay, hv) { if (m && m.tcOc) return; antes(m, p); const r = next(p, m, dmg, crit, delay, hv); try { depois(m, p); } catch (e) { console.warn('tecela', e); } return r; }, 46224);
  if (typeof knockMon === 'function') Nae.gancho('knockMon', 'tecela.firme', function (next, q, by, now) { if (!q || q.type !== 'spider') return next(q, by, now); if (q.tcOc || (q.alt || 0) > 0) return; q.stunUntil = Math.max(q.stunUntil || 0, now + 600); q.atk = null; q.nextAtk = Math.max(q.nextAtk || 0, now + 800); }, 46225);   /* oito pernas: não tomba, só cambaleia */
  if (typeof resolvePlayerStrike === 'function') Nae.gancho('resolvePlayerStrike', 'tecela.corte', function (next, p, A, now) { const r = next(p, A, now); try { tcGolpe(p, A, now); } catch (e) { console.warn('tecela', e); } return r; }, 46226);
  if (typeof arrowTick === 'function') Nae.gancho('arrowTick', 'tecela.flecha', function (next, now, dt) { const r = next(now, dt); try { tcFlechas(dt); } catch (e) { console.warn('tecela', e); } return r; }, 46227);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'tecela.copa', function (next, p, raw, m, ...r) { if (tcPreso(p) && p.gar.f >= 3 && m && m.id !== p.gar.m && m.type) return; return next(p, raw, m, ...r); }, 46228);   /* lá em cima os outros bichos não alcançam */
  if (typeof killMonster === 'function') Nae.gancho('killMonster', 'tecela.morre', function (next, m, p, delay) { if (m && m.type === 'spider') { try { const now = now_(), v = m.tc && S.players[m.tc.vit]; if (tcPreso(v)) tcSolta(v, 'ferido', now); for (const id in tcT()) { const w = tcT()[id]; if (w.d === m) delete tcT()[id]; } for (const id in S.players) { const q = S.players[id]; if (tcPreso(q) && q.gar.m === m.id) tcSolta(q, 'cede', now); } m.alt = 0; m.tcOc = 0; m.gp = null; } catch (e) { console.warn('tecela', e); } } return next(m, p, delay); }, 46229);
}

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') GOLPE.spider = { k: 'tecela' };   /* só para as fases irem na linha de estado; quem pensa é tcPensa */
if (typeof GP_POSE_T !== 'undefined') GP_POSE_T.spider = { 1: ['tc_prep', 700, 12, 0], 2: ['tc_bote', 520, 12, 0], 3: ['tc_fio', 1100, 12, 1], 4: ['tc_enrola', 640, 12, 1], 5: ['tc_pica', 700, 12, 1], 6: ['tc_jato', 750, 12, 0], 7: ['tc_recua', 700, 12, 1] };
/* ---------- modelo ---------- */
const TC_L = [0.64, 0.68, 0.56], TC_H = 0.56 /* altura do corpo de pé */, TC_PASSO = 12 /* quadros do andar por casa percorrida: o pé apoiado não escorrega */;
const TC_ANG = [0.36, 1.05, 1.95, 2.68], TC_RAIO = [1.3, 1.12, 1.06, 1.36];
/* junta peças pequenas numa malha só, com cor por peça e a luz seguindo o corpo (como urFunde, com cor) */
function tcFunde(L, m) {
  let n = 0; const Q = L.map(([g, M, cor, Nc]) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(M); const A = q.attributes.normal.array; if (Nc) for (let k = 0; k < A.length; k += 3) { const x = A[k] * 0.25 + Nc.x, y = A[k + 1] * 0.25 + Nc.y, z = A[k + 2] * 0.25 + Nc.z, l = Math.hypot(x, y, z) || 1; A[k] = x / l; A[k + 1] = y / l; A[k + 2] = z / l; } const c = q.attributes.position.count; n += c; return [q, cor, c]; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let i = 0; const tmp = new THREE.Vector3();
  for (const [q, cor, c] of Q) { P.set(q.attributes.position.array, i); N.set(q.attributes.normal.array, i); for (let k = 0; k < c; k++) { const col = typeof cor === 'function' ? cor(tmp.fromArray(q.attributes.position.array, k * 3)) : cor; C[i + k * 3] = col.r; C[i + k * 3 + 1] = col.g; C[i + k * 3 + 2] = col.b; } i += c * 3; }
  const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.BufferAttribute(N, 3)); B.setAttribute('color', new THREE.BufferAttribute(C, 3)); return new THREE.Mesh(B, m); }
const tcCor = h => new THREE.Color(h).convertSRGBToLinear();
/* desenho do abdome: folha escura de borda recortada e clara no dorso, linha de divisas no meio, flancos rajados, ventre escuro com duas manchas */
function tcDesA(u) { const K = TECE._k || (TECE._k = { b: tcCor('#6a5138'), e: tcCor('#1f1611'), c: tcCor('#c9a970'), m: tcCor('#47352a'), v: tcCor('#2a201a'), r: tcCor('#8a6a44') });
  const s = Math.abs(Math.atan2(u.x, u.y)), z = -u.z /* 1 = fiandeiras */, w = (0.86 - 0.3 * z) * (1 + 0.16 * Math.cos(z * 11)) * Math.sqrt(Math.max(0, 1 - z * z * 0.55)); if (u.y < -0.45) return Math.abs(u.x) > 0.16 && Math.abs(u.x) < 0.34 && Math.abs(u.z) < 0.35 ? K.r : K.v;
  if (s < w - 0.13) { const d = Math.abs(((z * 3.4 + s * 1.7) % 1 + 1) % 1 - 0.5); if (z > -0.35 && s < 0.42 && d < 0.11) return K.c; if (z <= -0.35 && s < 0.12) return K.c; return s < 0.62 ? K.e : K.m; }
  if (s < w) return K.c; return (Math.sin(u.z * 17 + u.x * 9) + Math.sin(s * 13 + u.z * 5)) > 0.75 ? K.e : (Math.sin(u.z * 23 - s * 7) > 0.55 ? K.r : K.b); }
/* carapaça: faixa clara no meio, raios escuros a partir do centro */
function tcDesC(u) { const K = TECE._k2 || (TECE._k2 = { b: tcCor('#4a382a'), e: tcCor('#20170f'), c: tcCor('#a58658'), g: tcCor('#75604a') }); if (u.y < -0.1) return K.e; const a = Math.atan2(u.x, u.z + 0.25); if (Math.abs(u.x) < 0.13 + 0.07 * u.z) return K.c; const r = Math.abs(((a * 2.55 + 0.5) % 1 + 1) % 1 - 0.5); return Math.abs(u.x) > 0.86 ? K.c : r < 0.13 && u.z < 0.6 ? K.e : r > 0.42 ? K.g : K.b; }
/* pelo curto e macio, deitado para trás, com a cor do desenho debaixo dele */
function tcPelo(L, c, r, n, des, o = {}) { const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), g = coneG(0.05, 0.17, 4); let s = (o.semente || 1) * 7919 % 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.92, a = i * 2.39996, k = Math.sqrt(Math.max(0, 1 - y * y)), u = new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k); if (o.fora && o.fora(u)) continue; const N = new THREE.Vector3(u.x / r[0], u.y / r[1], u.z / r[2]).normalize(), F = new THREE.Vector3(0, -0.15, -1), Tt = F.addScaledVector(N, -F.dot(N)); if (Tt.lengthSq() < 0.03) Tt.set(0, -1, 0); Tt.normalize(); const lado = new THREE.Vector3().crossVectors(N, Tt); Tt.addScaledVector(lado, (rnd() - 0.5) * 0.6).addScaledVector(N, (o.erica || 0.42) + rnd() * 0.25).normalize();
    const h = (o.h || 0.075) * (0.7 + rnd() * 0.7), w = (o.w || 0.02) * (0.7 + rnd() * 0.5); q.setFromUnitVectors(up, Tt); const P = new THREE.Vector3(c[0] + u.x * r[0], c[1] + u.y * r[1], c[2] + u.z * r[2]).addScaledVector(Tt, h * 0.32), col = des(u).clone().multiplyScalar(0.85 + rnd() * 0.5); L.push([g, new THREE.Matrix4().compose(P, q, new THREE.Vector3(w / 0.05, h / 0.17, w / 0.05)), col, N]); } }
/* um gomo da perna ao longo de +Y: afunila, com anéis claros e escuros e pelos em volta */
function tcGomo(len, r0, r1, M, tipo, sem) { const g = new THREE.Group(), L = [], K = TECE._k3 || (TECE._k3 = { e: tcCor('#221912'), m: tcCor('#4d3a2a'), c: tcCor('#b08f5c'), t: tcCor('#140f0b') }), des = t => tipo === 2 && t > 0.9 ? K.t : t < 0.13 ? K.c : t > 0.86 ? K.e : (t > 0.4 && t < 0.56) ? K.c : t > 0.56 && t < 0.68 ? K.e : K.m, I = new THREE.Matrix4(); let s = sem * 131 + 17; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cy = new THREE.CylinderGeometry(r1, r0, len, 10, 12); cy.applyMatrix4(new THREE.Matrix4().makeTranslation(0, len / 2, 0)); { const A = cy.attributes.position; for (let i = 0; i < A.count; i++) { const t = A.getY(i) / len, b = 1 + (tipo === 0 ? 0.28 : 0.16) * Math.sin(Math.min(1, t * 1.15) * Math.PI); A.setX(i, A.getX(i) * b); A.setZ(i, A.getZ(i) * b); } cy.computeVertexNormals(); } L.push([cy, I, p => des(p.y / len)]);
  L.push([new THREE.SphereGeometry(r0 * 1.12, 10, 8), I, K.e]); if (tipo < 2) L.push([new THREE.SphereGeometry(r1 * 1.15, 10, 8), new THREE.Matrix4().makeTranslation(0, len, 0), K.e]); else for (const k of [-1, 1]) L.push([coneG(0.007, 0.05, 5), new THREE.Matrix4().compose(new THREE.Vector3(k * 0.007, len + 0.01, 0), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)), K.t]);
  const up = new THREE.Vector3(0, 1, 0), n = tipo === 2 ? 46 : 64; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.39996, r = (r0 + (r1 - r0) * t) * 1.1, N = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), Tt = new THREE.Vector3(N.x * 0.75, 0.75, N.z * 0.75).normalize(), esp = i % 13 === 5 && tipo > 0, h = esp ? 0.11 : (tipo === 2 ? 0.05 : 0.07) * (0.7 + rnd() * 0.6), w = esp ? 0.009 : 0.014, P = new THREE.Vector3(N.x * r, t * len, N.z * r).addScaledVector(Tt, h * 0.3); L.push([coneG(0.05, 0.17, 4), new THREE.Matrix4().compose(P, new THREE.Quaternion().setFromUnitVectors(up, Tt), new THREE.Vector3(w / 0.05, h / 0.17, w / 0.05)), esp ? K.t : des(t).clone().multiplyScalar(0.9 + rnd() * 0.5), N]); }
  g.add(tcFunde(L, M)); return g; }
function tcRig() {
  const M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), olho = mat('#0a0706', 'gem', { roughness: 0.08 }), luz = mat('#fff2d8', 'gem', { emissive: '#d8b070', emissiveIntensity: 0.7 }), quel = mat('#33211a', 'leather', { roughness: 0.5 }), presa = mat('#120a08', 'gem', { roughness: 0.2 }), fia = mat('#8a7152', 'fur'), I = new THREE.Matrix4();
  const root = new THREE.Group(), body = joint(root, 0, TC_H, 0), R = { root, body, tecela: 1, type: 'spider', legs: [], pernas: [], by0: TC_H };
  const elip = (c, r, des, S) => { const g = new THREE.SphereGeometry(1, S || 44, 30), mm = new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(...r)); return [g, mm, p => des(new THREE.Vector3((p.x - c[0]) / r[0], (p.y - c[1]) / r[1], (p.z - c[2]) / r[2]))]; };
  /* cefalotórax e cabeça */
  { const L = [elip([0, 0, 0.2], [0.27, 0.17, 0.33], tcDesC), elip([0, 0.055, 0.43], [0.165, 0.15, 0.17], tcDesC, 28)]; tcPelo(L, [0, 0, 0.2], [0.27, 0.17, 0.33], 420, tcDesC, { semente: 3, h: 0.055, w: 0.016, fora: u => u.z > 0.72 }); tcPelo(L, [0, 0.055, 0.43], [0.165, 0.15, 0.17], 150, tcDesC, { semente: 5, h: 0.05, w: 0.013, erica: 0.7, fora: u => u.z > 0.55 && u.y < 0.75 }); body.add(tcFunde(L, M)); }
  /* oito olhos: dois grandes na frente, dois médios em cima, quatro pequenos */
  for (const [x, y, z, r] of [[0.052, 0.085, 0.585, 0.036], [0.088, 0.152, 0.535, 0.028], [0.118, 0.07, 0.555, 0.019], [0.13, 0.125, 0.49, 0.02]]) for (const s of [-1, 1]) { body.add(mesh(sphG(r), olho, s * x, y, z)); body.add(mesh(sphG(r * 0.27), luz, s * x - r * 0.25, y + r * 0.42, z + r * 0.82)); }
  /* quelíceras móveis com as presas, e os palpos */
  R.quel = []; for (const s of [-1, 1]) { const q = joint(body, s * 0.07, 0.0, 0.55), c = mesh(capG(0.058, 0.13), quel, 0, -0.085, 0.015); q.add(c); const L = []; tcPelo(L, [0, -0.085, 0.015], [0.062, 0.12, 0.062], 46, () => tcCor('#5c4330'), { semente: 9 + s, h: 0.05, w: 0.011, erica: 0.6 }); q.add(tcFunde(L, M)); const f = joint(q, 0, -0.19, 0.03); { const cv = [[0, 0, 0], [s * -0.006, -0.05, 0.016], [s * -0.016, -0.1, 0.012], [s * -0.03, -0.145, -0.012]].map(v => new THREE.Vector3(...v)), tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cv), 8, 0.017, 7, false), P = tg.attributes.position; for (let v = 0; v < P.count; v++) { const a = Math.floor(v / 8) / 8, cc = new THREE.CatmullRomCurve3(cv).getPoint(a), k = 1 - 0.88 * a; P.setXYZ(v, cc.x + (P.getX(v) - cc.x) * k, cc.y + (P.getY(v) - cc.y) * k, cc.z + (P.getZ(v) - cc.z) * k); } tg.computeVertexNormals(); f.add(new THREE.Mesh(tg, presa)); } R.quel.push([q, f, s]); }
  R.palpo = []; for (const s of [-1, 1]) { const a = joint(body, s * 0.15, -0.03, 0.47); a.add(tcGomo(0.2, 0.032, 0.026, M, 0, 40 + s)); const b = joint(a, 0, 0.2, 0); b.add(tcGomo(0.2, 0.027, 0.022, M, 1, 44 + s)); const c = joint(b, 0, 0.2, 0); c.add(tcGomo(0.15, 0.024, 0.02, M, 2, 48 + s)); R.palpo.push([a, b, c, s]); }
  /* cintura e abdome, com as fiandeiras */
  body.add(mesh(cylG(0.045, 0.055, 0.14, 10), quel, 0, 0.01, -0.15)).children.at(-1).rotation.x = Math.PI / 2;
  const abd = joint(body, 0, 0.02, -0.17); R.abd = abd; { const c = [0, 0.09, -0.44], r = [0.39, 0.35, 0.5], L = [elip(c, r, tcDesA, 60)]; tcPelo(L, c, r, 1500, tcDesA, { semente: 7, h: 0.075, w: 0.018 }); abd.add(tcFunde(L, M)); }
  R.fia = []; for (const [x, y, k] of [[0.04, 0.02, 1], [0.055, -0.03, 0.85], [0.025, -0.06, 0.6]]) for (const s of [-1, 1]) { const j = joint(abd, s * x, y - 0.03, -0.9); const c = mesh(coneG(0.03 * k, 0.13 * k, 8), fia, 0, 0, -0.045 * k); c.rotation.x = -Math.PI / 2 - 0.2; j.rotation.y = -s * 0.25; j.add(c); R.fia.push(j); }
  /* oito pernas de três gomos, soltas na raiz: cada quadro resolve onde ficam os joelhos a partir do pé */
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const G0 = TC_L.map((l, k) => { const g = tcGomo(l, [0.066, 0.05, 0.031][k] * (i === 0 || i === 3 ? 1.06 : 1), [0.047, 0.033, 0.014][k], M, k, i * 7 + k * 3 + s + 2); root.add(g); return g; }); R.pernas.push({ i, s, G: G0, q: new THREE.Vector3(s * (0.185 + (i === 1 || i === 2 ? 0.045 : 0)), -0.045, 0.4 - i * 0.135) }); }
  return R;
}
/* leva o pé da perna até f (no espaço da raiz); polo = para onde o joelho aponta; inc = inclinação do último gomo */
function tcPe(R, P, f, polo, inc) {
  const h = P.q.clone().applyMatrix4(R.body.matrix), [a, b, c] = TC_L, d = f.clone().sub(h), up = (polo || new THREE.Vector3(0, 1, 0)).clone().normalize(), fl = d.clone().addScaledVector(up, -d.dot(up)); if (fl.lengthSq() < 1e-6) fl.set(P.s, 0, 0); fl.normalize();
  const t = inc == null ? 0.36 : inc; let k2 = f.clone().addScaledVector(up, c * Math.cos(t)).addScaledVector(fl, -c * Math.sin(t)), v = k2.clone().sub(h), D = v.length(); const mx = a + b - 0.015; if (D > mx) { k2 = h.clone().addScaledVector(v, mx / D); D = mx; v = k2.clone().sub(h); } const mn = 0.16; if (D < mn) { v.normalize(); k2 = h.clone().addScaledVector(v, mn); D = mn; v = k2.clone().sub(h); }
  v.divideScalar(D); const x = (a * a - b * b + D * D) / (2 * D), y = Math.sqrt(Math.max(0, a * a - x * x)), n = up.clone().addScaledVector(v, -up.dot(v)); if (n.lengthSq() < 1e-5) n.copy(fl); n.normalize(); const k1 = h.clone().addScaledVector(v, x).addScaledVector(n, y), pe = k2.clone().add(f.clone().sub(k2).normalize().multiplyScalar(c)), Y = new THREE.Vector3(0, 1, 0);
  [[h, k1], [k1, k2], [k2, pe]].forEach(([p, q], i) => { P.G[i].position.copy(p); P.G[i].quaternion.setFromUnitVectors(Y, q.clone().sub(p).normalize()); });
}
const tcV = (x, y, z) => new THREE.Vector3(x, y, z);
function tcBase(P, dz, abre) { const a = TC_ANG[P.i], r = TC_RAIO[P.i] * (abre || 1); return tcV(P.s * Math.sin(a) * r, 0, Math.cos(a) * r + 0.12 + (dz || 0)); }
/* f: quadro do andar (0–7; -1 parada); atk: quadro da pose; ak: nome da pose */
function tcPose(R, f, atk, ak) {
  const { body, abd, quel, palpo, pernas } = R, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, lim = v => Math.max(0, Math.min(1, v)), sv = v => { v = lim(v); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, t = Math.max(0, atk) / 11, ph = Math.max(0, atk) / 12 * TAU;
  body.position.set(0, TC_H, 0); body.rotation.set(0, 0, 0); abd.rotation.set(0.1, 0, 0); R.solto = 0; let pe = () => null;
  const boca = (abre, presa) => { for (const [q, g, s] of quel) { q.rotation.set(-0.25 - 0.55 * abre, 0, s * 0.3 * abre); g.rotation.x = 0.75 - 1.15 * (presa == null ? abre : presa); } };
  const palpos = (v, w) => { for (const [a, b, c, s] of palpo) { a.rotation.set(1.05 + 0.22 * sin(v + s), 0, -s * 0.35); b.rotation.x = 0.85 + (w || 0) + 0.15 * sin(v * 1.3 + s * 2); c.rotation.x = 0.55; } };
  boca(0.05); palpos(0);
  if (ak === 'tc_prep') {   /* encolhe: o corpo desce e recua, as pernas de trás dobram, as da frente se erguem abertas mostrando as presas */
    const k = sv(t / 0.55), tr = t > 0.55 ? sin(t * 70) * 0.012 : 0; body.position.set(0, TC_H - 0.16 * k + tr, -0.24 * k); body.rotation.x = -0.36 * k; abd.rotation.x = 0.1 + 0.3 * k; boca(k, k); palpos(t * 20, -0.5 * k);
    pe = P => P.i === 0 ? [tcV(P.s * mix(0.46, 0.78, k), 1.62 * k, mix(1.33, 0.95, k)), tcV(P.s * 0.5 * k, 1, 0), mix(0.36, 2.35, k)] : P.i === 1 ? [tcV(P.s * mix(0.97, 1.32, k), 0.95 * k + 0.05 * sin(t * 26 + P.s), mix(0.68, 0.62, k)), null, mix(0.36, 1.9, k)] : tcBase(P); }
  else if (ak === 'tc_bote') {   /* esticada no ar com as pernas da frente abertas; na segunda metade pousa e crava as presas */
    const a = lim(t / 0.5), p = lim((t - 0.5) / 0.2), v = lim((t - 0.72) / 0.28), alto = sin(a * Math.PI) * 0.42 * (1 - p); body.position.set(0, mix(TC_H + alto, 0.44 + 0.12 * v, p), 0.1); body.rotation.x = mix(-0.28, 0.3 * (1 - v), p); boca(mix(1, 0.2, sv((t - 0.55) / 0.2)), t < 0.6 ? 1 : 0); palpos(0, -0.4);
    pe = P => { const B = tcBase(P); if (P.i < 2) return tcV(P.s * mix(0.5, P.i ? 0.7 : 0.34, p), mix(0.55 + alto, 0.02, p), mix(P.i ? 1.05 : 1.42, P.i ? 0.72 : 1.05, p)); return B.lerp(tcV(P.s * 0.55, 0.3 + alto, -1.35), (1 - p) * (P.i === 3 ? 1 : 0.7)); }; }
  else if (ak === 'tc_fio' || ak === 'tc_puxa' || ak === 'tc_enrola' || ak === 'tc_pica' || ak === 'tc_sobe') {   /* pendurada de cabeça para baixo: a origem é o meio do corpo e o fio sai das fiandeiras */
    R.solto = 1; const s = sin(ph), c = cos(ph), D = tcV(0, 0, 1), sob = ak === 'tc_sobe'; body.position.set(0, 0.2, 0); body.rotation.set(Math.PI / 2 - 0.12, 0, 0.05 * s); abd.rotation.x = 0.28; palpos(ph); boca(0.25);
    if (ak === 'tc_enrola') { body.rotation.set(Math.PI / 2 - 0.22, 0.1 * s, 0.12 * s); boca(0.4); } if (ak === 'tc_pica') { const k = Math.pow(0.5 + 0.5 * sin(ph), 2); body.position.y = 0.2 - 0.12 * k; body.rotation.x = Math.PI / 2 - 0.05 + 0.25 * k; boca(0.35 + 0.6 * k, 1 - k); }
    pe = P => { const L = P.s, u = ph + (L > 0 ? Math.PI : 0), g = Math.max(0, sin(u));
      if (P.i === 3) { const y = ak === 'tc_fio' ? 0 : 0.2 * sin(u); return [tcV(L * 0.05, 1.62 + y * (ak === 'tc_puxa' || sob ? 1.2 : 0.4), 0.02), tcV(L, 0.2, 0.55), 0.15]; }
      if (ak === 'tc_enrola') { const q = u + P.i * 2.1; if (P.i === 2) return [tcV(L * (0.55 + 0.1 * sin(q)), 0.75 + 0.2 * cos(q), 0.35), tcV(L, 0.1, 0.6), 0.5]; return [tcV(L * (0.17 + 0.2 * sin(q)), (P.i ? -0.5 : -0.95) + 0.24 * cos(q), 0.52 + 0.08 * cos(q)), tcV(L * 1, 0.1, 0.75), 0.75]; }
      if (ak === 'tc_puxa') { if (P.i === 2) return [tcV(L * 0.42, 0.95 + 0.22 * sin(u + 1.6), 0.25), tcV(L, 0.1, 0.5), 0.5]; return [tcV(L * (P.i ? 0.3 : 0.2), (P.i ? -0.55 : -0.95), 0.42), tcV(L, 0, 0.7), 0.7]; }
      if (ak === 'tc_pica') { if (P.i === 2) return [tcV(L * 0.72, 0.5, 0.25), tcV(L, 0.4, 0.4), 0.5]; return [tcV(L * (P.i ? 0.34 : 0.24), P.i ? -0.6 : -1.05, 0.4 - 0.05 * s), tcV(L, 0.05, 0.6), 0.75]; }
      if (sob) return P.i === 2 ? [tcV(L * 0.12, 1.15 + 0.3 * sin(u + Math.PI), 0.08), tcV(L, 0.1, 0.5), 0.3] : [tcV(L * (P.i ? 0.62 : 0.4), (P.i ? -0.25 : -0.7) + 0.05 * s, 0.3), tcV(L, 0.3, 0.5), 0.9];
      return P.i === 2 ? [tcV(L * (0.98 + 0.05 * s), 0.55 + 0.06 * c, 0.2), tcV(L * 0.5, 0.7, 0.5), 0.7] : P.i === 1 ? [tcV(L * (0.95 - 0.05 * s), -0.38 + 0.07 * s * L, 0.32), tcV(L * 0.4, 0.8, 0.5), 0.75] : [tcV(L * (0.5 + 0.06 * c), -1.12 + 0.08 * s * L, 0.38), tcV(L, 0.35, 0.5), 0.7]; }; }
  else if (ak === 'tc_jato') {   /* empina, curva o abdome por baixo para a frente e lança a seda com as pernas de trás */
    const k = sv(t / 0.5) * (1 - sv((t - 0.82) / 0.18)), j = t > 0.5 && t < 0.8 ? sin((t - 0.5) / 0.3 * Math.PI) : 0; body.position.set(0, TC_H + 0.28 * k, -0.06 * k); body.rotation.x = -0.75 * k; abd.rotation.x = 0.1 - 1.15 * k - 0.15 * j; boca(0.6 * k); palpos(0, -0.4 * k);
    pe = P => P.i === 0 ? [tcV(P.s * mix(0.46, 0.9, k), 1.65 * k, mix(1.33, 0.75, k)), tcV(P.s * 0.5 * k, 1, 0), mix(0.36, 2.3, k)] : P.i === 3 ? tcBase(P).lerp(tcV(P.s * mix(0.5, 0.2, j), 0.12 + 0.2 * j, 0.15 + 0.5 * j), 0.75 * k) : P.i === 1 ? tcV(P.s * 1.02, 0, 0.62) : tcV(P.s * 0.98, 0, -0.42); }
  else if (ak === 'tc_recua' || ak === 'atk_uivo') {   /* ameaça: pernas da frente erguidas e abertas, presas à mostra; diante do fogo cruza-as na frente dos olhos */
    const fogo = ak === 'tc_recua', k = fogo ? 1 : sin(Math.min(1, t * 2.6) * Math.PI / 2) * (1 - lim((t - 0.8) / 0.2)), s = sin(ph), a = f >= 0 ? 0.16 : 0; body.position.set(0.02 * s, TC_H - 0.03 * k, -0.12 * k); body.rotation.x = -0.34 * k; body.rotation.y = 0.06 * s * k; abd.rotation.x = 0.1 + 0.15 * k; boca(0.9 * k); palpos(ph, -0.5);
    pe = P => { const u = ph * 1 + (P.i + (P.s > 0 ? 1 : 0)) % 2 * Math.PI; if (P.i === 0) return fogo ? [tcV(P.s * (0.3 + 0.16 * s * P.s), 1.34 + 0.12 * s, 0.98), tcV(P.s, 0.8, 0), 1.75] : [tcV(P.s * mix(0.46, 0.92, k), 1.72 * k + 0.05 * sin(t * 30), mix(1.33, 0.8, k)), tcV(P.s * 0.5 * k, 1, 0), mix(0.36, 2.45, k)]; if (P.i === 1) return [tcV(P.s * mix(0.97, 1.38, k), (fogo ? 0.85 : 1.12) * k + 0.06 * s * P.s, mix(0.68, 0.6, k)), null, mix(0.36, 2.0, k)]; const B = tcBase(P); B.z += a * cos(u); B.y += a ? 0.16 * Math.max(0, -sin(u)) : 0; return B; }; }
  else if (ak === 'tc_morre') {   /* cede, tomba de costas e as pernas se fecham sobre o ventre */
    const q = sv(t / 0.3), r = sv((t - 0.12) / 0.4), e = sv((t - 0.38) / 0.55), th = 2.62 * r, tr = t < 0.9 ? sin(t * 60) * 0.02 * e : 0; body.position.set(0.12 * r, mix(TC_H, 0.3, q) + 0.2 * sin(r * Math.PI) + 0.08 * r, 0); body.rotation.set(0.1 * r, 0, th); abd.rotation.x = 0.1 + 0.18 * e; boca(0.5 * (1 - e)); palpos(1, 0.5 * e); body.updateMatrix(); const mM = body.matrix.clone();
    pe = P => { const B = tcBase(P, 0, 1 - 0.1 * q), z = (1.5 - P.i) * mix(0.62, 0.17, e), dob = tcV(P.s * mix(1.05, 0.13 + 0.05 * (P.i % 2), e) + tr, mix(-0.3, -0.42 - 0.05 * (P.i % 3), e), 0.16 + z).applyMatrix4(mM), n = tcV(P.s * 1, -0.25 + 0.35 * (1 - e), (1.5 - P.i) * 0.4).transformDirection(mM); B.y = Math.max(B.y, 0); return [B.lerp(dob, sv((t - 0.06) / 0.34)), r > 0.02 ? n.lerp(tcV(0, 1, 0), 1 - sv(r * 1.6)) : tcV(0, 1, 0), mix(0.36, 0.95, e)]; }; }
  else if (ak === 'tc_dor') { const v = 1 - t; body.position.set(0.05 * v, TC_H - 0.17 * v, -0.14 * v); body.rotation.set(-0.12 * v, 0.1 * v, 0.16 * v); abd.rotation.y = 0.2 * v; boca(0.7 * v); palpos(4 * v, -0.6 * v); pe = P => tcBase(P, 0, 1 - 0.24 * v * (P.s > 0 ? 1 : 0.4)); }   /* levou um golpe: encolhe para o lado */
  else if (atk >= 0) {   /* a picada comum (0–7): avança o corpo, as presas abrem e fecham */
    const q = Math.min(1, atk / 7), v = sin(q * Math.PI); body.position.set(0, TC_H - 0.08 * v, 0.24 * v); body.rotation.x = 0.16 * v - 0.18 * (q < 0.3 ? v : 0); boca(q < 0.55 ? v : 0.15 * v, q < 0.5 ? 1 : 0); palpos(q * 6, -0.3 * v); pe = P => P.i === 0 ? tcV(P.s * mix(0.46, 0.4, v), 0.38 * v, 1.33 + 0.02 * v) : tcBase(P); }
  else if (f >= 0) {   /* andar: quatro pernas apoiadas, quatro no ar, alternadas */
    const A = 0.4, p0 = f / 8; body.position.y = TC_H + 0.018 * cos(p0 * TAU * 2); body.rotation.z = 0.025 * sin(p0 * TAU); abd.rotation.y = 0.05 * sin(p0 * TAU); palpos(p0 * TAU); if (ak === 'tc_ferida') { body.position.y -= 0.12; body.rotation.z += 0.09; }
    pe = P => { const u = (p0 + ((P.i + (P.s > 0 ? 1 : 0)) % 2) * 0.5 + P.i * 0.04 + 1) % 1, D = 0.58, B = tcBase(P); if (u < D) B.z += A - 2 * A * u / D; else { const w = (u - D) / (1 - D); B.z += -A + 2 * A * sv(w); B.y = 0.24 * sin(w * Math.PI); } return ak === 'tc_ferida' && P.i === 1 && P.s > 0 ? [tcV(0.62, 0.3 + 0.03 * sin(p0 * TAU), 0.55), null, 0.1] : B; }; }
  else if (ak === 'tc_ferida') { body.position.y = TC_H - 0.16; body.rotation.z = 0.1; abd.rotation.x = 0.02; boca(0.2); pe = P => P.i === 1 && P.s > 0 ? [tcV(0.6, 0.27, 0.52), null, 0.1] : tcBase(P); }   /* muito ferida: baixa, torta, com uma pata encolhida */
  body.updateMatrix(); for (const P of pernas) { const q = pe(P) || tcBase(P); if (Array.isArray(q)) tcPe(R, P, q[0], q[1], q[2]); else tcPe(R, P, q); }
}
function tcSpriteTam(ak) { return /^tc_(fio|puxa|enrola|pica|sobe)$/.test(ak || '') ? [104, 88, 62] : /^(tc_prep|tc_jato|tc_recua|atk_uivo|tc_bote)$/.test(ak || '') ? [130, 72, 42] : [130, 54, 42]; }
/* parte 1 = só as pernas da frente (para passar na frente de quem ela enrola) */
function tcSprite(f, atk, dir, ak, parte) {
  if (ak === 'getup') ak = null; if (ak === 'deita' || ak === 'pasta') { ak = null; atk = -1; } if (ak === 'tc_recua') f = f >= 0 ? 0 : -1; else if (atk >= 0) f = -1; if (!ak && atk < 0 && TECE._fer) ak = 'tc_ferida'; if ((!ak || ak === 'tc_ferida') && TECE._dor != null) { ak = 'tc_dor'; f = -1; atk = TECE._dor; }
  return cache3('m3|spider|' + f + '|' + atk + '|' + dir + '|' + (ak || '') + (parte || ''), () => {
    let R = _rigs.get('crt:spider'); if (!R || !R.tecela) { R = tcRig(); _rigs.set('crt:spider', R); } tcPose(R, f, atk, ak); const a = dir * Math.PI / 4; R.root.rotation.set(0, Math.atan2(0.5 * Math.sin(a), Math.cos(a)), 0); R.root.position.set(0, R.solto ? 0 : 0.015, 0);
    if (parte) { R.body.visible = false; for (const P of R.pernas) if (P.i > 1) for (const g of P.G) g.visible = false; }
    try { const [w, h, b] = tcSpriteTam(ak); return fotoLarga(R.root, w, h, b); } finally { if (parte) { R.body.visible = true; for (const P of R.pernas) for (const g of P.G) g.visible = true; } } }, 'm|spider' + dir + (parte || ''));
}

/* ---------- a seda no herói: casulo em torno do corpo, por níveis (1 fios soltos; 2 até a cintura; 3 até o peito; 4 inteiro) ---------- */
const TC_CAS = [[0.0, 0.07, 0.1], [0.05, 0.12, 0.17], [0.12, 0.13, 0.17], [0.24, 0.12, 0.125], [0.42, 0.135, 0.13], [0.52, 0.15, 0.15], [0.64, 0.155, 0.145], [0.82, 0.21, 0.195], [0.97, 0.235, 0.215], [1.1, 0.24, 0.21], [1.26, 0.27, 0.22], [1.4, 0.3, 0.215], [1.49, 0.265, 0.18], [1.56, 0.15, 0.135], [1.61, 0.125, 0.125], [1.7, 0.135, 0.15], [1.8, 0.128, 0.143], [1.88, 0.085, 0.095], [1.93, 0.035, 0.04], [2.02, 0.016, 0.018], [2.12, 0.008, 0.008]];   /* altura, meia largura, meia profundidade: pés, joelhos, quadril, ombros, pescoço e cabeça */
function tcCasR(y, c) { const L = TC_CAS; c = c || 1; if (y <= L[0][0]) return L[0][c]; for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const k = (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), e = k * k * (3 - 2 * k); return L[i - 1][c] + (L[i][c] - L[i - 1][c]) * e; } return L[L.length - 1][c]; }
function tcSedaMalha(nv) {
  const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }), tons = ['#b5ad9b', '#8f8775', '#c9c2b2', '#a0988a'].map(h => mat(h, 'cloth')), topo = [0, 0, 0.98, 1.44, 2.12][nv], claro = tcCor('#b9b1a0'), esc = tcCor('#6b6354'), sujo = tcCor('#57503f'), fr = v => v - Math.floor(v), ru = (a, y) => 0.4 * Math.sin(a * 3 + y * 11) + 0.35 * Math.sin(a * 5 - y * 17 + 1.3) + 0.25 * Math.sin(a * 9 + y * 29 + 0.7);
  const pt = (a, y, folga) => { const n = 1 + 0.035 * ru(a, y); return new THREE.Vector3(Math.cos(a) * (tcCasR(y, 1) * n + folga), y, Math.sin(a) * (tcCasR(y, 2) * n + folga) + (y < 0.16 ? 0.05 : 0.02)); };
  if (nv > 1) { const H = 96, V = 52, P = [], C = [], I = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= V; i++) { const a = i / V * Math.PI * 2, tp = topo - (nv < 4 ? 0.13 * (0.5 + 0.5 * Math.sin(a * 2 + 1)) + 0.05 * Math.sin(a * 7) : 0), y = tp * j / H, p = pt(a, y, 0), d1 = Math.abs(fr((y * 9 + a * 1.1)) - 0.5), d2 = Math.abs(fr((y * 11 - a * 1.43)) - 0.5), k = Math.min(1, Math.max(0, (d1 + d2) * 0.9 + 0.25 * ru(a * 2, y * 3))); P.push(p.x, p.y, p.z); const c = esc.clone().lerp(claro, k); if (ru(a + 2, y * 1.7) > 0.62) c.lerp(sujo, 0.45); C.push(c.r, c.g, c.b); }
    for (let j = 0; j < H; j++) for (let i = 0; i < V; i++) { const q = j * (V + 1) + i; I.push(q, q + V + 1, q + 1, q + 1, q + V + 1, q + V + 2); } const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); B.setIndex(I); B.computeVertexNormals(); g.add(new THREE.Mesh(B, M)); }
  /* fios por fora: faixas curtas e cruzadas, em ângulos diferentes, umas mais frouxas */
  const linha = (y0, y1, a0, voltas, folga, r, m) => { const L = []; for (let k = 0; k <= 26; k++) { const t = k / 26, y = y0 + (y1 - y0) * t; L.push(pt(a0 + voltas * Math.PI * 2 * t, Math.max(0.03, y), folga + 0.02 * folga * Math.sin(k * 2.1) + (folga > 0.02 ? 0.02 * Math.sin(k * 0.9 + a0) : 0))); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 52, r, 4, false), m)); };
  if (nv === 1) for (let k = 0; k < 9; k++) { const y0 = 0.35 + 1.0 * fr(k * 0.618); linha(y0, y0 + (k % 2 ? 0.32 : -0.24), k * 2.2, (k % 2 ? 1 : -1) * (0.35 + 0.2 * (k % 3)), 0.035, 0.0045, tons[2 - (k % 3)]); }
  else { const n = [0, 0, 20, 30, 44][nv], tp = topo - (nv === 4 ? 0.22 : 0.12); for (let k = 0; k < n; k++) { const y0 = 0.05 + (tp - 0.1) * fr(k * 0.618), dy = (k % 2 ? 1 : -1) * (0.12 + 0.3 * fr(k * 0.37)); linha(y0, Math.max(0.04, Math.min(tp, y0 + dy)), k * 1.7, (k % 3 ? 1 : -1) * (0.35 + 0.4 * fr(k * 0.71)), k % 9 === 4 ? 0.024 : 0.004, 0.003 + 0.004 * fr(k * 0.29), tons[k % 4]); }
    if (nv < 4) for (let k = 0; k < 5; k++) linha(tp - 0.1, tp + 0.18 + 0.08 * k, k * 1.3, (k % 2 ? 0.6 : -0.5), 0.035, 0.0045, tons[k % 3]); }
  return g;
}
/* a pose do preso. P.tcS = etapa 1 a 5; P.tcK = quadro 0 a 5; P.tcN = nível da seda */
function tcPosePreso(P) { const u = (P.tcK || 0) / 6 * Math.PI * 2, s = Math.sin(u), c = Math.cos(u);
  if (P.tcS === 1) return { tl: 0.06 + 0.07 * s, tw: 0.16 * c, ht: 0.16 + 0.1 * s, hw: 0.45 * c, aA: [2.35 + 0.28 * s, 0.75 + 0.1 * c, 0.45 + 0.2 * s], aB: [1.5 + 0.3 * c, 1.15 + 0.12 * s, 0.5 - 0.25 * s], lA: [0.42 + 0.4 * s, -0.75 - 0.3 * c, 0, -0.1], lB: [-0.05 - 0.4 * s, -0.55 + 0.35 * c, 0, 0.12], sway: 0.05 * s, yaw: 0.1 * c, nowp: 1 };
  const mole = P.tcS === 5, m = mole ? 0 : 1; return { tl: 0.03 * s * m, tw: 0.1 * c * m, ht: mole ? 0.75 : 0.1 + 0.12 * s, hw: 0.35 * c * m, aA: [0.35, 0.05, 1.5], aB: [0.28, 0.06, 1.35], lA: [0.05 + 0.05 * s * m, -0.1, 0, 0.02], lB: [0.02 - 0.05 * s * m, -0.08, 0, -0.02], sway: 0.05 * c * m, yaw: 0.05 * s * m, nowp: 1 }; }
function tcHeroi(e, f, k, nv, now) { const P0 = heroPoseFor(e, now), P = Object.assign({}, P0, { dir: f >= 3 ? 1 : (e.dir | 0) % 8, walk: -1, run: false, act: null, down: false, prone: 0, bed: 0, sit: null, nowp: 1, tch: 0, hold: null, med: 0, block: null, tcS: f, tcK: k, tcN: nv }); if (nv >= 2) { P.mv = 1; P.pk = null; P.pkA = 0; P.cloak = null; } return heroSprite3D(e.cls, e.skin, e.color, P); }

/* ---------- cliente: fios, presos e a tecelã no alto ---------- */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.tcT = {}; G.tcP = {}; G.tcFx = []; G.tcJ = []; G.tcG = {};
  const outro = ctx => !ctx || !ctx.beginPath || (typeof AGUA_ENT !== 'undefined' && ctx.canvas === AGUA_ENT) || (typeof TPL_ENT !== 'undefined' && ctx.canvas === TPL_ENT), M1 = ALT_PX / 2 /* pixels por metro */, fr = v => v - Math.floor(v);
  if (typeof buildPose === 'function') Nae.gancho('buildPose', 'tecela.preso', function (next, cls, P) { if (!P || !P.tcS) return next(cls, P); return Object.assign(next(cls, { dir: P.dir, walk: -1 }), tcPosePreso(P)); }, 46230);
  if (typeof pose3Key === 'function') Nae.gancho('pose3Key', 'tecela.chave', function (next, P) { return next(P) + (P && P.tcS ? '|tc' + P.tcS + ',' + P.tcK + ',' + P.tcN : ''); }, 46231);
  if (typeof applyPose === 'function') Nae.gancho('applyPose', 'tecela.seda', function (next, R, Q, P, ph) { const r = next(R, Q, P, ph), n = P && P.tcS ? P.tcN | 0 : 0; if (R && R._tcCob) { for (const [o, v] of R._tcCob) o.visible = v; R._tcCob = null; }
    if (!n && !(R && R.tcSeda)) return r; if (R.tcSeda) for (const k in R.tcSeda) R.tcSeda[k].visible = false; if (!n) return r; const T = R.tcSeda || (R.tcSeda = {}); if (!T[n]) { T[n] = tcSedaMalha(n); R.root.add(T[n]); } T[n].visible = true;
    const C = []; for (const o of [R.cape, R.robe, R.hem, R.qv, R.shield, R.weapon && R.weapon.obj]) if (o && n >= 2) C.push([o, o.visible]); if (n >= 2) for (const o of [R.LA && R.LA.hp, R.LB && R.LB.hp]) if (o) C.push([o, o.visible]); if (n >= 4 && R.hips) C.push([R.hips, R.hips.visible]);   /* no casulo fechado só se vê a seda */
    else if (n >= 2 && R.chest) for (const o of R.chest.children) { if (o === R.neckJ || (R.A && o === R.A.sh) || (R.B && o === R.B.sh)) continue; if (o.userData.tcAlto == null) { const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); o.userData.tcAlto = Math.max(s.x, s.y, s.z) > 0.8 ? 1 : 0; } if (o.userData.tcAlto) C.push([o, o.visible]); }   /* arma comprida nas costas */
    for (const [o] of C) o.visible = false; R._tcCob = C; return r; }, 46232);
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'tecela.modelo', function (next, type, f, atk, dir, hurt, ak, lost) { return type === 'spider' ? tcSprite(f, atk, dir, ak) : next(type, f, atk, dir, hurt, ak, lost); }, 46233);
  /* mensagens */
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'tecela.progEvent', function (next, m, now) {
    if (m.t === 'tct') { const N = {}; for (const [id, x1, y1, x2, y2] of m.l || []) N[id] = G.tcT[id] || { id, x1, y1, x2, y2, t0: now }; G.tcT = N; return true; }
    if (m.t === 'tctx') { delete G.tcT[m.id]; if (m.w) { G.tcFx.push({ k: m.k, w: m.w, t0: now, s: m.id % 7 }); if (G.tcFx.length > 12) G.tcFx.shift(); } return true; }
    if (m.t === 'tcp') { const a = G.tcP[m.id]; if (!m.f) { if (!m.ms || !a) { delete G.tcP[m.id]; return true; } G.tcP[m.id] = { f: 0, c: m.c || 1, h: m.h || 0.4, ms: m.ms, t0: now, w: a.w, vt: now, nv: a.nv }; return true; }
      if (a && a.f === m.f) { a.vt = now; if (Math.abs((now - a.t0) - m.ms) > 400) a.t0 = now - m.ms; return true; } G.tcP[m.id] = { f: m.f, t0: now - (m.ms || 0), m: m.m, w: m.w || (a && a.w), vt: now, nv: a && a.nv }; return true; }
    if (m.t === 'tcjato') { G.tcJ.push({ x: m.x, y: m.y, tx: m.tx, ty: m.ty, ms: Math.max(80, m.ms), t0: now }); return true; }
    if (m.t === 'tcgruda') { G.tcG[m.id] = now + m.ms; return true; }
    return next(m, now); }, 46234);
  const fio = (ctx, x0, y0, x1, y1, barr, cor, a, lw) => { ctx.strokeStyle = 'rgba(' + cor + ',' + a.toFixed(3) + ')'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + barr, x1, y1); ctx.stroke(); };
  const ALT = [0.34, 0.62, 0.9, 1.2, 1.52, 1.86], q2 = (p, q, r, t) => p * (1 - t) * (1 - t) + 2 * q * t * (1 - t) + r * t * t;
  /* um pedaço (k0 a k1) da teia: linhas com leve barriga, poucos fios cruzados e um brilho que corre com o vento */
  function tcDesTeia(ctx, w, ox, oy, k0, k1, now, luz) {
    const A = iso(w.x1, w.y1), B = iso(w.x2, w.y2), x0 = A.sx + ox, y0 = A.sy + oy, x1 = B.sx + ox, y1 = B.sy + oy, nasce = Math.min(1, (now - w.t0) / 1500), bal = Math.sin(now / 900 + w.id) * 1.3, P = (i, t) => { const h = ALT[i] * M1 * (1 + 0.05 * Math.sin(w.id * 3 + i * 5)), b = 3 + 2.2 * fr(w.id * 0.37 + i * 0.61) + bal * 0.35; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - h - (i % 2 ? 2 : 0) * t + 4 * b * t * (1 - t)]; };
    ctx.save(); ctx.lineCap = 'round'; const a = (0.1 + 0.11 * luz) * nasce;
    for (let i = 0; i < ALT.length; i++) { ctx.strokeStyle = 'rgba(236,240,244,' + (a * (0.75 + 0.5 * fr(i * 0.43 + w.id * 0.21))).toFixed(3) + ')'; ctx.lineWidth = 0.55; ctx.beginPath(); for (let q = 0; q <= 5; q++) { const [x, y] = P(i, k0 + (k1 - k0) * q / 5); q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    for (let c = 0; c < 7; c++) { const t = 0.1 + 0.8 * fr(c * 0.618 + w.id * 0.13), t2 = Math.max(0.03, Math.min(0.97, t + 0.22 * (fr(c * 0.37 + w.id * 0.7) - 0.5))); if (t < k0 || t >= k1) continue; const i = c % 5, p = P(i, t), q = P(Math.min(5, i + 1 + (c % 2)), t2); ctx.strokeStyle = 'rgba(236,240,244,' + (a * 0.8).toFixed(3) + ')'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    for (let i = 0; i < ALT.length; i++) { const t = fr(now / (5200 + i * 900) + i * 0.37 + w.id * 0.19); if (t < k0 || t >= k1) continue; const pisca = Math.pow(0.5 + 0.5 * Math.sin(now / 700 + i * 2.1 + w.id), 2) * luz * nasce; if (pisca < 0.05) continue; const p = P(i, Math.max(0, t - 0.055)), m = P(i, t), q = P(i, Math.min(1, t + 0.055)), g = ctx.createLinearGradient(p[0], p[1], q[0], q[1]); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,253,244,' + (0.75 * pisca).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.stroke(); }   /* o brilho */
    ctx.restore();
  }
  /* uma língua de fogo pequena, com halo */
  function tcChama(ctx, x, y, r, t, a) { if (!(r > 0.3)) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - r * 0.5, 0, x, y - r * 0.5, r * 2.6); g.addColorStop(0, 'rgba(255,140,40,' + (0.42 * a).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,90,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - r * 0.5, r * 2.6, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; const v = Math.sin(t / 60) * r * 0.4; for (const [e, cor] of [[1, '255,112,24'], [0.66, '255,176,52'], [0.36, '255,240,180']]) { const w = r * 0.5 * e, h = r * 2.1 * e; ctx.fillStyle = 'rgba(' + cor + ',' + (0.85 * a).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(x + v * e, y - h); ctx.quadraticCurveTo(x + w * 1.5, y - h * 0.3, x + w * 0.7, y + r * 0.18); ctx.quadraticCurveTo(x, y + r * 0.42, x - w * 0.7, y + r * 0.18); ctx.quadraticCurveTo(x - w * 1.5, y - h * 0.35, x + v * e, y - h); ctx.fill(); } ctx.restore(); }
  function tcDesFx(ctx, F, ox, oy, now) {
    const [X1, Y1, X2, Y2] = F.w, A = iso(X1, Y1), B = iso(X2, Y2), x0 = A.sx + ox, y0 = A.sy + oy, x1 = B.sx + ox, y1 = B.sy + oy, el = now - F.t0; ctx.save(); ctx.lineCap = 'round';
    if (F.k === 'queima') { const T = 1100, k = Math.min(1, el / T); ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 6; i++) { const c = 0.5 + 0.18 * Math.sin(i * 2.4 + F.s), abre = Math.min(1, Math.max(0, k * 1.5 - i * 0.05)) * 0.6, h = ALT[i] * M1, pt = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - h + 14 * t * (1 - t) + 9 * abre * Math.sin(t * Math.PI)]; for (const [a, b, br] of [[0, c - abre, c - abre], [c + abre, 1, c + abre]]) { if (b <= a) continue; const p = pt(a), q = pt(b); ctx.strokeStyle = 'rgba(230,225,215,' + (0.5 * (1 - k)).toFixed(3) + ')'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); const z = pt(br); tcChama(ctx, z[0], z[1], (4.2 + 1.6 * Math.sin(now / 45 + i * 2 + a)) * (1 - k * 0.6), now + i * 130 + a * 90, 1 - k * 0.7); if (Math.random() < 0.12) spawnPart(Math.random() < 0.7 ? 'ember' : 'smoke', z[0] - ox, z[1] - oy); } } if (G.lights) G.lights.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 24, r: 70, c: '255,150,60', a: 0.8 * (1 - k) }); }
    else { const T = 800, k = Math.min(1, el / T), n = F.k === 'pega' ? 3 : 6; for (let i = 0; i < n; i++) { const h = ALT[i * (6 / n)] * M1, c = 0.4 + 0.2 * fr(i * 0.41 + F.s * 0.3), cai = 18 * k * k; for (const [a, b] of [[0, c], [1, c]]) { const px = x0 + (x1 - x0) * a, py = y0 + (y1 - y0) * a - h, l = (b - a) * (1 - k * 0.45), qx = x0 + (x1 - x0) * (a + l), qy = y0 + (y1 - y0) * (a + l) - h + cai + 6 * Math.sin(now / 90 + i) * k; ctx.strokeStyle = 'rgba(240,242,245,' + (0.5 * (1 - k)).toFixed(3) + ')'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + qx) / 2, (py + qy) / 2 + 5 + cai * 0.6, qx, qy); ctx.stroke(); } } }
    ctx.restore();
  }
  function tcDesJato(ctx, J, ox, oy, now) { const A = iso(J.x, J.y), B = iso(J.tx, J.ty), k = Math.min(1, (now - J.t0) / J.ms), v = Math.max(0, (now - J.t0 - J.ms) / 420), x0 = A.sx + ox, y0 = A.sy + oy - 14, x1 = B.sx + ox, y1 = B.sy + oy - 14; ctx.save(); ctx.lineCap = 'round'; const X = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 16 * Math.sin(Math.PI * t) + 12 * v * Math.sin(Math.PI * t)]; const c = Math.max(0, k - 0.75);
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(240,242,244,' + ((0.8 - i * 0.13) * (1 - Math.min(1, v))).toFixed(2) + ')'; ctx.lineWidth = i ? 0.55 : 0.95; ctx.beginPath(); for (let q = 0; q <= 12; q++) { const t = c + (k - c) * q / 12, [x, y] = X(t), d = i ? Math.sin(q * 1.7 + i * 2 + now / 50) * 2.2 * Math.sin(Math.PI * q / 12 + 0.2) : 0; q ? ctx.lineTo(x, y + d) : ctx.moveTo(x, y + d); } ctx.stroke(); }
    if (k < 1) { const [x, y] = X(k); ctx.fillStyle = 'rgba(248,248,246,0.92)'; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.5, Math.atan2(y1 - y0, x1 - x0), 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(244,244,240,0.7)'; ctx.lineWidth = 0.6; for (let i = 0; i < 5; i++) { const a = i * 1.257 + now / 90; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 3.4); ctx.stroke(); } } else { ctx.strokeStyle = 'rgba(244,244,240,' + (0.7 * (1 - Math.min(1, v))).toFixed(2) + ')'; ctx.lineWidth = 0.8; for (let i = 0; i < 8; i++) { const a = i * 0.8, r = 9 + 4 * fr(i * 0.6); ctx.beginPath(); ctx.moveTo(x1, y1 + 10); ctx.lineTo(x1 + Math.cos(a) * r, y1 + 10 + Math.sin(a) * r * 0.5); ctx.stroke(); } } ctx.restore(); }
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'tecela.teias', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || (me.fl || 0)) return; const now = performance.now(); let D = null, toc = 0; const chama = (x, y) => { for (const id in G.players) { const q = G.players[id]; if (q && q.eq && q.eq.secundaria === 'tocha' && Math.hypot((q.rx ?? q.x) - x, (q.ry ?? q.y) - y) < 5) return 1; } return 0; };
      for (const id in G.tcT) { const w = G.tcT[id], cx = (w.x1 + w.x2) / 2, cy = (w.y1 + w.y2) / 2; if (Math.abs(cx - me.x) > 20 || Math.abs(cy - me.y) > 20) continue; D = D || dayInfo(); const luz = Math.max(0.25, 1 - 0.8 * (D.dark || 0)) * 0.9 + (chama(cx, cy) ? 0.8 : 0); for (let k = 0; k < 4; k++) { const m = (k + 0.5) / 4; items.push({ d: w.x1 + (w.x2 - w.x1) * m + w.y1 + (w.y2 - w.y1) * m, k: 0, x: Math.round(cx), y: Math.round(cy), sx: 0, sy: 0, fig: ctx => { if (!outro(ctx)) tcDesTeia(ctx, w, ox, oy, k / 4, (k + 1) / 4, now, Math.min(1.5, luz)); } }); } }
      /* a copa se abre em volta de quem está pendurado, na altura em que ele está */
      for (const id in G.monsters) { const e = G.monsters[id]; if (e.type !== 'spider' || !(e.tcA > 0.28) || !e.visible || e.dieAt || Math.abs(e.rx - me.rx) + Math.abs(e.ry - me.ry) > 16) continue; const p = iso(e.rx, e.ry); items.push({ d: e.rx + e.ry, k: 0, x: Math.round(e.rx), y: Math.round(e.ry), sx: 0, sy: 0, fig: () => { }, furo: [[p.sx + ox, p.sy + oy - e.tcA * ALT_PX]] }); }
      for (const id in G.tcP) { const T = G.tcP[id], e = G.players[id]; if (!e || !(T.h2 > 0)) continue; const p = iso(e.rx, e.ry); items.push({ d: e.rx + e.ry, k: 0, x: Math.round(e.rx), y: Math.round(e.ry), sx: 0, sy: 0, fig: () => { }, furo: [[p.sx + ox, p.sy + oy - (T.h2 + 1) * M1]] }); }
      for (let i = G.tcFx.length - 1; i >= 0; i--) { const F = G.tcFx[i]; if (now - F.t0 > 1150) { G.tcFx.splice(i, 1); continue; } items.push({ d: (F.w[0] + F.w[1] + F.w[2] + F.w[3]) / 2 + 0.3, k: 0, x: Math.round(F.w[0]), y: Math.round(F.w[1]), sx: 0, sy: 0, fig: ctx => { if (!outro(ctx)) tcDesFx(ctx, F, ox, oy, now); } }); }
      for (let i = G.tcJ.length - 1; i >= 0; i--) { const J = G.tcJ[i]; if (now - J.t0 > J.ms + 420) { G.tcJ.splice(i, 1); continue; } items.push({ d: J.tx + J.ty < J.x + J.y ? J.x + J.y - 0.2 : J.tx + J.ty + 0.4, k: 0, x: Math.round(J.tx), y: Math.round(J.ty), sx: 0, sy: 0, fig: ctx => { if (!outro(ctx)) tcDesJato(ctx, J, ox, oy, now); } }); }
    } catch (e) { if (!G.tcErr) { G.tcErr = 1; console.warn('tecela', e); } } }, 46235);
  /* o preso: pendurado, sendo enrolado, em casulo, caindo */
  function tcDesPreso(next, ctx, e, T, sx, sy, now) {
    const el = now - T.t0, f = T.f || T.c, w = T.w; let h, nv = T.nv || 1;
    if (T.f) { h = T.f === 5 ? TECE.presa.alto : tcAltura(T.f, el); nv = T.f === 1 ? 1 : T.f === 2 ? (el < 300 ? 1 : el < 800 ? 2 : el < 1300 ? 3 : 4) : 4; T.nv = nv; } else h = T.h * Math.max(0, 1 - (el / T.ms) * (el / T.ms));
    T.h2 = h; const viv = T.f && T.f !== 5, per = f === 1 ? 620 : 900, k = viv ? Math.floor(now / per * 6) % 6 : 0, s = tcHeroi(e, f, k, nv, now), am = f === 1 ? 1.6 : T.f === 5 ? 1.1 : T.f >= 2 ? 1.4 : 0, px = sx + am * Math.sin(now / (f === 1 ? 210 : 640)), py = sy - h * M1, giro = T.f >= 3 ? 0.035 * Math.sin(now / 640) : 0;
    softDab(ctx, sx, sy, Math.max(8, 17 - h * 1.6), '#000000', Math.max(0.12, 0.3 - h * 0.04)); ctx.save(); ctx.lineCap = 'round';
    const peito = py - 1.32 * M1, topo = py - 2.0 * M1;
    if (T.f && T.f <= 2 && w) { const c = iso(e.rx, e.ry), dx = sx - c.sx, dy = sy - c.sy; for (const [q, X, Y] of [[-1, w[0], w[1]], [1, w[2], w[3]]]) { const A = iso(X, Y), ax = A.sx + dx, ay = A.sy + dy, l = Math.sign(ax - sx) || q; for (const [ha, hb, lb, a] of [[2.5, 1.75, 9, 0.75], [1.9, 1.35, 6, 0.6], [1.25, 1.1, 6, 0.55], [0.8, 0.75, 4, 0.5], [2.9, 1.5, 4, 0.4]]) fio(ctx, ax, ay - ha * M1, px + l * lb * (f === 1 ? 1 : 0.7), py - hb * M1, 1.2 + Math.sin(now / 60 + ha * 9) * (f === 1 ? 0.8 : 0.3), '238,241,244', a * 0.85, ha > 1.6 && ha < 2.6 ? 0.75 : 0.55); } }   /* presos às duas árvores, tensos */
    if (T.f >= 3) { const y1 = sy - 7.4 * M1, g = ctx.createLinearGradient(0, topo, 0, y1); g.addColorStop(0, 'rgba(242,244,246,0.85)'); g.addColorStop(1, 'rgba(242,244,246,0)'); ctx.strokeStyle = g; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(px, topo + 2); ctx.lineTo(sx, y1); ctx.stroke(); }
    ctx.imageSmoothingEnabled = true; if (s) { if (giro) { ctx.translate(px, topo); ctx.rotate(giro); pblit(ctx, s, 0, py - topo); } else pblit(ctx, s, px, py); } ctx.restore();
    if (s && e.hitAt && now - e.hitAt < 110) pblit(ctx, whiteOf(s, 'wtc|' + e.id + '|' + f + '|' + k + '|' + nv), px, py, 0.45); e._spr = null;
  }
  if (typeof drawHeroEntity === 'function') Nae.gancho('drawHeroEntity', 'tecela.preso', function (next, ctx, e, sx, sy, now) { const T = e && G.tcP[e.id];
    if (T && R3.ok && e.visible !== false) { const el = now - T.t0; if ((T.f === 0 && el > T.ms) || (T.f && now - T.vt > (T.f === 5 ? 15000 : 5000))) delete G.tcP[e.id]; else { if (outro(ctx)) return; try { return tcDesPreso(next, ctx, e, T, sx, sy, now); } catch (er) { if (!G.tcErr) { G.tcErr = 1; console.warn('tecela', er); } delete G.tcP[e.id]; } } }
    const r = next(ctx, e, sx, sy, now), g = e && G.tcG[e.id]; if (g) { if (now > g) delete G.tcG[e.id]; else if (!outro(ctx) && !e.downed) { const a = Math.min(1, (g - now) / 500); ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = i / 9 * 6.283 + 0.3, R = 8 + 5 * fr(i * 0.618); fio(ctx, sx + Math.cos(u) * 3, sy - 7 - 5 * fr(i * 0.37), sx + Math.cos(u) * R, sy + Math.sin(u) * R * 0.45, 2, '242,243,240', 0.75 * a, 0.9); } ctx.fillStyle = 'rgba(240,240,236,' + (0.5 * a).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(sx, sy, 8, 3.2, 0, 0, 7); ctx.fill(); ctx.restore(); } } return r; }, 146210);
  /* a tecelã: no fio, desenha pendurada; no chão, passada no ritmo do chão */
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'tecela.fio', function (next, ctx, e, sx, sy, now) {
    if (!e || e.type !== 'spider' || !R3.ok || FALLS['m' + e.id]) return next(ctx, e, sx, sy, now);
    const alvo = e.altT || 0, dt = Math.min(200, now - (e._tcT || now)); if (!outro(ctx)) { if (e.tcA == null) e.tcA = alvo; e._tcV = alvo - (e._tcU ?? alvo) || (now - (e._tcVt || 0) < 350 ? e._tcV : 0) || 0; if (alvo !== e._tcU) e._tcVt = now; e._tcU = alvo; e._tcT = now; e.tcA += (alvo - e.tcA) * (1 - Math.exp(-dt / 90)); if (Math.abs(alvo - e.tcA) < 0.01) e.tcA = alvo; } const A = e.tcA || 0;
    if (A < 0.28 || e.dieAt) { const w = e.walkDist, hp = MON.spider.hp; if (!outro(ctx) && ctx.save) softDab(ctx, sx, sy, 34, '#000000', 0.22); e.walkDist = w * TC_PASSO / 4; TECE._fer = e.hp > 0 && e.hp < hp * 0.35 ? 1 : 0; TECE._dor = e.hitAt && now - e.hitAt < 280 && !e.dieAt ? Math.floor((now - e.hitAt) / 280 * 6) * 2 : null; try { return next(ctx, e, sx, sy, now); } finally { e.walkDist = w; TECE._fer = 0; TECE._dor = null; } }
    if (outro(ctx)) return; let ak = 'tc_fio', per = 1100, V = null; for (const id in G.tcP) if (G.tcP[id].m === e.id) V = G.tcP[id]; if (V && V.f === 3) { ak = 'tc_puxa'; per = 800; } else if (e.gf === 4) { ak = 'tc_enrola'; per = 560; } else if (e.gf === 5) { ak = 'tc_pica'; per = 700; } else if ((e._tcV || 0) > 0) { ak = 'tc_sobe'; per = 420; }
    const q = Math.floor(now / per * 12) % 12, dir = V ? 1 : (e.dir || 0) % 8, s = monSprite3D('spider', -1, q, dir, -1, ak, 0), y = sy - A * ALT_PX, some = A > 4.4 ? Math.max(0, 1 - (A - 4.4) / 0.9) : 1, bx = sx + Math.sin(now / 700 + e.id) * 0.9, y1 = sy - 6 * ALT_PX, ab = y - 1.45 * M1;
    softDab(ctx, sx, sy, Math.max(12, 30 - A * 4), '#000000', Math.max(0.05, 0.26 - A * 0.05) * some); ctx.save(); const g = ctx.createLinearGradient(0, ab, 0, y1); g.addColorStop(0, 'rgba(242,244,246,' + (0.85 * some).toFixed(2) + ')'); g.addColorStop(1, 'rgba(242,244,246,0)'); ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, ab); ctx.lineTo(sx, y1); ctx.stroke(); ctx.restore();
    if (s) { ctx.imageSmoothingEnabled = true; pblit(ctx, s, bx, y, some); if (e.hitAt && now - e.hitAt < 110) pblit(ctx, whiteOf(s, 'wm|spider|' + ak + '|' + q + '|' + dir), bx, y, 0.6 * some); } }, 46236);
  /* a barra de ESPAÇO desce para baixo dos pés: o que importa está acima da cabeça */
  if (typeof drawGripBar === 'function') Nae.gancho('drawGripBar', 'tecela.barra', function (next, ctx, now) { const me = G.me, T = me && G.tcP[me.id ?? G.myId]; if (!T || !T.f) return next(ctx, now); if (T.f === 5) return; ctx.save(); ctx.translate(0, 92); try { return next(ctx, now); } finally { ctx.restore(); } }, 46239);
  /* a morte: tomba de costas e as pernas se fecham */
  if (typeof startFall === 'function') Nae.gancho('startFall', 'tecela.morte', function (next, o) { if (!o || o.type !== 'spider' || o.hero || !R3.ok) return next(o); if (FALLS[o.key]) return FALLS[o.key]; const e = G.monsters[String(o.key).slice(1)]; return FALLS[o.key] = Object.assign({}, o, { t0: performance.now(), force: 1, ox: 0, oy: 0, done: false, staged: true, stand: null, tc: 1, tcH: e && e.tcA > 0.28 ? e.tcA : 0 }); }, 46237);
  if (typeof fallSprite === 'function') Nae.gancho('fallSprite', 'tecela.morte', function (next, f, now) { if (!f || !f.tc) return next(f, now); if (f.done) return f.final; const d = (f.dir | 0) % 8, cai = f.tcH ? Math.sqrt(2 * f.tcH * 2 / 9.8) * 1000 : 0, el = f.fromCorpse ? 1e9 : now - f.t0, k = cai ? Math.min(1, el / cai) : 1; f.oy = -(f.tcH || 0) * ALT_PX * (1 - k * k); const q = Math.min(11, Math.max(0, Math.floor((el - cai * 0.6) / 1150 * 12))), s = tcSprite(-1, q, d, 'tc_morre'); if (q >= 11 && k >= 1) { f.final = s; f.done = true; f.oy = 0; } return s; }, 46238);
}
