/* ============================================================
   CAVALEIROS-BANDIDOS DAS ESTEPES (v1.419.0) — redesenho dos monstros, Anel 2 (última criatura). Tipo 'estepe'.
   Bandos de 3 em pôneis, só nas Terras do Oeste (BANDO.zonas, js/bandos.js: k 'pelotao', est: 1), a 45 casas ou mais de novato.
   · MONTADO (m.ep.mont = 1). Ciclo m.ep.e: roda (galopa em volta) → passa (passa rente) → foge (abre distância, virado para trás:
     o tiro parto) → folego (o pônei descansa a passo: a janela de quem luta de perto) → roda.
   · FLECHA: 0,9 s puxando a corda virado para o alvo; sai sem adiantar a mira (andar já desvia); escudo bloqueia. Voa em S.virotes
     (js/salteadores.js), que só acerta jogador.
   · LAÇO: só um do bando o leva (m.ep.laco). Gira acima da cabeça 1,5 s, lança num ponto travado. Pegou: p.gar = { k: 'estepe', f }.
     Fases do preso: 1 tomba (0,5 s)   2 arrastado a galope   (4 morto, só no cliente). Morre aos 6,2 s, mesmo de vida cheia.
     SOLTAR: ESPAÇO (1,3 s; mais tarde 2,4 s), dois golpes de lâmina na corda, um aliado que golpeie ou flecheie a corda, ou ferir,
     atordoar ou derrubar o cavaleiro ou o pônei. O caminho é conferido passo a passo para os dois (epRota): nunca parede, água,
     prédio, zona segura ou Herdade. A cavalo: o laço arranca da sela. Novato: largado aos 2,4 s, com 20% da vida, nunca morto.
   · PÔNEI: golpe baixo ou flecha baixa ferem o pônei (vida própria, m.ep.pv); cada ferida pode jogar o cavaleiro no chão, e no zero
     joga sempre. O pônei nunca morre: tropeça, levanta e foge (só desenho, mensagem 'epo').
   · A PÉ (m.ep.mont = 0): arco parado de longe, sabre de perto, 30% mais fraco.
   Fases na linha de estado (m.gp.f): 1 puxa o arco montado  2 gira o laço  3 lançou  4 arrasta  5 cai da sela  6 puxa o arco a pé
   m.bb: bits 21 montado, 22–23 variação (0 a 2), 24 leva o laço, 25–27 rumo do pônei na tela.
   ============================================================ */
const ESTE = {
  poneiVida: 80, altura: 2.6, sela: 1.35 /* abaixo disso (m) a flecha acerta o pônei */, folegoAlvo: 18, casa: 30,
  vel: { galope: 4.6, meio: 3.2, passo: 1.1, foge: 5.0, volta: 3.2, ganha: 8, perde: 11 }, vira: 3.6,
  roda: { r: 5.2, ms: [2800, 4200] }, passa: { lado: 1.35, ms: 2600 }, foge: { ate: 8, ms: 3200 }, folego: { ms: [2200, 2900], susto: 700 },
  arco: { min: 2.4, max: 10, prep: 900, trava: 150, cad: [3000, 4400], bando: 850, v: 17, h: 2.0, erro: 0.025, chao: [2.9, 7], cadChao: [2600, 3800] },
  laco: { min: 2.6, max: 5.4, gira: 1500, trava: 200, voo: 450, alcance: 6, pega: 0.75, volta: 900, cd: [7000, 11000], estreia: [2500, 5500], livre: 5000 },
  presa: { cai: 500, morre: 6200, corda: 2.8, recolhe: 2.2, vel: 4.4, puxao: 0.5, rala: [1500, 2700, 3900], raspa: 0.14, piso: 0.07, dano: 0.06, esc: 8, escA: 4.2, cedo: 2600, toque: 100, corte: 2, corteMs: 600, rep: 1200, trava: 5 },
  nov: { larga: 2400, piso: 0.2, calma: 45000 },
  queda: { ferida: 0.35, forte: 0.3, forteK: 0.2, ms: 1500, dano: 0.05 },
  aPe: { dano: 0.7 },
  ponei: { vel: 5.2, casas: 20 },
  cores: 3,
};
const EP_MONT = 1 << 21, EP_LACO = 1 << 24, epRnd = a => a[0] + Math.random() * (a[1] - a[0]);

/* ---------- servidor: chão ---------- */
/* onde o pônei (ou quem ele arrasta) pode pisar */
function epChao(x, y, r) { const X = Math.round(x), Y = Math.round(y); if (X < 3 || Y < 3 || X > MAP_W - 4 || Y > MAP_H - 4) return false; const i = Y * MAP_W + X, g = WORLD.ground[i];
  return g !== T.WATER && g !== T.SHALLOW && WORLD.bld[i] < 0 && !!REACH[i] && canStand(x, y, 0, r || 0.28) && !inSafe(x, y) && !(typeof hdDentro === 'function' && hdDentro(x, y)); }
function epLivre(x, y, a, L) { const c = Math.cos(a), s = Math.sin(a); for (let d = 0.35; d <= L; d += 0.35) if (!epChao(x + c * d, y + s * d)) return false; return true; }
/* direção do mundo → as 8 da tela (a mesma conta de dirFromVec) */
function epDir8(a) { const dx = Math.cos(a), dy = Math.sin(a); return ((Math.round(Math.atan2(dx - dy, (dx + dy) * 0.5) / (Math.PI / 4)) % 8) + 8) % 8; }

/* ---------- servidor: quem é ---------- */
function epNovo(m, now) { const B = m.bando && S.bandos && S.bandos[m.bando], n = B ? Math.max(0, B.ids.indexOf(m.id)) : m.id, so = !B || B.ids.length < 2;
  return m.ep = { mont: 1, pv: ESTE.poneiVida, cor: n % ESTE.cores, laco: so || n === 1 ? 1 : 0, e: 'livre', t0: now, h: Math.random() * 6.283, v: 0, gira: (B ? B.lider || 0 : m.id) % 2 ? 1 : -1, tiroT: now + 700 + (n % 3) * 1100, lacT: 0, vit: null, x: m.x, y: m.y }; }
function epBits(m) { const k = m.ep; m.bb = ((m.bb || 0) & BD_LIDER) | (k.mont ? EP_MONT : 0) | ((k.cor & 3) << 22) | (k.laco ? EP_LACO : 0) | (epDir8(k.h) << 25); }
function epMont(m) { return !!(m && m.type === 'estepe' && m.ep && m.ep.mont); }
function epQuer(p, now) { return bdVale(p, now) && gpAlvoOk(p, now) && !inSafe(p.x, p.y) && !p.gar; }

/* ---------- servidor: o galope ---------- */
/* anda na direção al (radianos) a v casas/s, virando no máximo ESTE.vira rad/s e desviando do que houver na frente. Devolve quanto andou */
function epAnda(m, al, v, dt) {
  const k = m.ep, dv = v - k.v; k.v += Math.max(-ESTE.vel.perde * dt, Math.min(ESTE.vel.ganha * dt, dv)); const L = Math.max(1.1, k.v * 0.45); let alvo = null, solto = null;
  for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 2.8, -2.8, 3.14]) { const a = al + o; if (epLivre(m.x, m.y, a, L)) { alvo = a; break; } if (solto == null && epLivre(m.x, m.y, a, 0.5)) solto = a; }
  if (alvo == null) alvo = solto; if (alvo == null) { k.v = 0; return 0; }
  const d = angDiff(alvo, k.h), mx = ESTE.vira * dt * (k.v < 1.6 ? 1.6 : 1), h = k.h + Math.max(-mx, Math.min(mx, d));
  let s = k.v * dt * (Math.abs(d) > 1.2 ? 0.6 : 1);
  for (const id in S.monsters) { const o = S.monsters[id]; if (o === m || o.type !== 'estepe' || Math.abs(o.x - m.x) > 1.6 || Math.abs(o.y - m.y) > 1.6) continue; const e = dist(o.x, o.y, m.x, m.y); if (e < 1.3 && Math.cos(Math.atan2(o.y - m.y, o.x - m.x) - h) > 0.4 && m.id > o.id) s *= 0.55; }   /* não atropela o companheiro */
  for (const a of [h, alvo]) { const x = m.x + Math.cos(a) * s, y = m.y + Math.sin(a) * s; if (epChao(x, y) && epChao(m.x + Math.cos(a) * s * 0.5, m.y + Math.sin(a) * s * 0.5)) { k.h = a; bdVira(m, x, y); m.x = x; m.y = y; return s; } }
  k.h += Math.max(-mx * 2, Math.min(mx * 2, d)); k.v *= 0.5; return 0;
}
function epFase(m, e, now, ms) { const k = m.ep; k.e = e; k.t0 = now; k.ate = now + (ms || 0); }

/* ---------- servidor: a flecha ---------- */
function epAtira(m, a, p, now) {
  const C = ESTE.arco, mont = m.ep.mont, g = BOW.g, v = C.v, sx = m.x + Math.cos(a) * 0.5, sy = m.y + Math.sin(a) * 0.5, D = Math.max(1, dist(sx, sy, p.x, p.y)) * 2, h0 = groundH(m.x, m.y) + (mont ? C.h : 1.35), dh = groundH(p.x, p.y) + (p.cav ? 1.6 : 0) + 1.15 - h0;
  const disc = v ** 4 - g * (g * D * D + 2 * dh * v * v), th = disc >= 0 ? Math.atan((v * v - Math.sqrt(disc)) / (g * D)) : 0.05, a2 = a + (Math.random() - 0.5) * 2 * C.erro, d = MON.estepe.dmg;
  const A = { id: _arrowId++, salt: m.id, x: sx, y: sy, h: h0, vx: Math.cos(a2) * v * Math.cos(th) / 2, vy: Math.sin(a2) * v * Math.cos(th) / 2, vz: v * Math.sin(th), t0: now, ox: sx, oy: sy, dano: rint(d[0], d[1]), tipo: 'estepe' };
  (S.virotes = S.virotes || []).push(A); near(sx, sy, { t: 'arrow', id: A.id, x: A.x, y: A.y, h: A.h, vx: A.vx, vy: A.vy, vz: A.vz, g }, VIEW_RADIUS + 10); return A;
}
/* montado: pode começar a puxar? */
function epArma(m, p, d, now) { const k = m.ep, C = ESTE.arco, B = m.bando && S.bandos && S.bandos[m.bando]; if (m.gp || now < k.tiroT || (m.lost || 0) & 6 || d < C.min || d > C.max || p.gar || now < (p.dodgeUntil || 0) || (B && now < (B.epTiro || 0)) || !sightClear(m.x, m.y, p.x, p.y)) return false;
  if (B) B.epTiro = now + C.bando; m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d }; return true; }
function epPuxa(m, p, now, f) { const g = m.gp, C = ESTE.arco, el = now - g.t0; if (!p || g.id !== p.id || p.gar) { m.gp = null; m.ep.tiroT = now + 900; return; } if (el < C.prep - C.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x);
  if (el >= C.prep) { epAtira(m, g.a, p, now); m.gp = null; m.ep.tiroT = now + epRnd(f === 6 ? C.cadChao : C.cad) - C.prep; } }

/* ---------- servidor: o preso ---------- */
function epPreso(p) { return !!(p && p.gar && p.gar.k === 'estepe'); }
function epManda(p, f, ms, x) { const g = p.gar || {}; near(p.x, p.y, Object.assign({ t: 'epp', id: p.id, f, ms: Math.round(ms || 0), m: g.m }, x), VIEW_RADIUS + 6); }
function epFere(p, q, piso, m) { const d = Math.min(Math.floor(p.hp - Math.max(1, p.maxHp * piso)), Math.round(p.maxHp * q)); if (!(d > 0)) return; p.hp -= d; p.lastCombat = now_(); near(p.x, p.y, { t: 'hit', k: 'p', id: p.id, x: p.x, y: p.y, dmg: d, d: 0, ax: m ? m.x : p.x, ay: m ? m.y : p.y - 1 }); sendStat(p); }
function epPega(m, p, now) {
  const k = m.ep, C = ESTE.presa, nov = gpPoupa(p) ? 1 : 0; if (p.cav && typeof cvDesmonta === 'function') cvDesmonta(p, '🪢 O laço fechou no seu peito e arrancou você da sela!');
  if (p.drag && typeof stopDrag === 'function') stopDrag(p); if (p.carrying && typeof dropCarried === 'function') dropCarried(p); if (p.lifted) p.lifted = 0;
  p.gar = { k: 'estepe', m: m.id, t0: now, f: 1, ft: now, x: p.x, y: p.y, L: Math.max(C.corda, dist(m.x, m.y, p.x, p.y)), deb: 0, n: 0, nov, cor: 0, corT: 0, tr: 0 };
  Object.assign(p, { z: 0, gripBy: 'm:' + m.id, dragBy: 'm:' + m.id, choked: false, esc: 0, atk: null, atkQ: null, parry: null, drawT: null, casting: null, flame: null, sit: null, medit: null, walking: false, running: false, knockUntil: 0 });
  k.vit = p.id; epFase(m, 'arrasta', now); m.gp = { f: 4, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; k.h = Math.atan2(m.y - p.y, m.x - p.x); k.v = 0.5;
  epManda(p, 1, 0); epFere(p, C.dano, nov ? ESTE.nov.piso : 0.2, m); tell(p, '🪢 O laço fechou! Martele ESPAÇO para escapar, ou ataque com a arma para cortar a corda.'); sendStat(p);
}
/* solta o preso. como: 'solto' (escapou), 'cortou' (a corda), 'ferido' (feriram o cavaleiro ou o pônei), 'cede' (a corda enroscou), 'nov', 'morreu' (o cavaleiro), 'some' */
function epSolta(p, como, now) {
  const g = p.gar; if (!epPreso(p)) return; now = now || now_(); const m = S.monsters[g.m], M = m && m.ep && m.ep.vit === p.id ? m : null;
  p.gar = null; p.gripBy = null; if (p.dragBy === 'm:' + g.m) p.dragBy = null; p.choked = false; p.esc = 0; p.epLivre = now + ESTE.laco.livre; p.lastMv = now;
  if (M) { const k = M.ep; k.vit = null; M.gp = null; k.lacT = now + epRnd(ESTE.laco.cd) + (como === 'cortou' ? 4000 : 0); if (g.nov) { (k.calmo = k.calmo || {})[p.id] = now + ESTE.nov.calma; const B = S.bandos && S.bandos[M.bando]; if (B) for (const id of B.ids) { const o = S.monsters[id]; if (o && o.ep) (o.ep.calmo = o.ep.calmo || {})[p.id] = now + ESTE.nov.calma; } } if (k.mont && como !== 'morreu') epFase(M, 'foge', now, ESTE.foge.ms); }
  near(p.x, p.y, { t: 'epp', id: p.id, f: 0, k: como, m: g.m }, VIEW_RADIUS + 6); if (como === 'some' || p.downed || p.gpMorto) { sendStat(p); return; }
  if (!epChao(p.x, p.y, 0.24)) { let q = null, bd = 1e9; const X = Math.round(p.x), Y = Math.round(p.y); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { if (!epChao(X + i, Y + j)) continue; const d = dist(p.x, p.y, X + i, Y + j); if (d < bd) { bd = d; q = [X + i, Y + j]; } } if (q) { p.x = q[0]; p.y = q[1]; } }
  p.z = 0; p.stunUntil = Math.max(p.stunUntil || 0, now + (como === 'solto' || como === 'cortou' ? 450 : 750)); p.dodgeUntil = Math.max(p.dodgeUntil || 0, now + 600); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); sendStat(p);
  tell(p, como === 'solto' ? '🪢 Você afrouxou o laço e rolou para fora dele!' : como === 'cortou' ? '🔪 A corda se partiu! Você está solto.' : como === 'ferido' ? '🪢 Feriram o cavaleiro e ele largou a corda.' : como === 'nov' ? '🪢 O cavaleiro ri, solta a corda e vai embora.' : como === 'morreu' ? '🪢 A corda afrouxou: o cavaleiro caiu.' : '🪢 A corda enroscou e arrebentou: você está solto.');
}
function epDebate(p) { const g = p.gar, C = ESTE.presa, now = now_(); if (now - (g.deb || 0) < C.toque) return; g.deb = now; p.esc = (p.esc || 0) + (now - g.t0 < C.cedo ? C.esc : C.escA); if (p.esc >= 100) epSolta(p, 'solto', now); else sendStat(p); }
/* tem lâmina na mão? (punho, mão vazia e cajado não cortam) */
function epLamina(p) { return !(typeof punhoDe === 'function' && punhoDe(p)) && !(typeof maoVazia === 'function' && maoVazia(p)) && !(p.cls === 'mage' && wpnKey(p) === WPN_DEF.mage); }
function epCorta(p) { const g = p.gar, C = ESTE.presa, now = now_(); if (now - g.corT < C.corteMs || now - g.t0 < 250) return; if (!epLamina(p)) { if (!g.av) { g.av = 1; tell(p, 'Sem uma lâmina na mão a corda não corta. Martele ESPAÇO!'); } return; } g.corT = now; g.cor++; near(p.x, p.y, { t: 'epc', id: p.id }, VIEW_RADIUS + 4); if (g.cor >= C.corte) epSolta(p, 'cortou', now); }
/* procura o rumo do próximo passo: simula 1,2 s do cavaleiro e do arrastado atrás dele e fica com o primeiro caminho inteiro livre */
function epRota(m, g, v, dt) {
  const k = m.ep, C = ESTE.presa, base = k.h + 0.12 * Math.sin((now_() - g.t0) / 700); let best = null, bn = 0;
  for (const o of [0, 0.3, -0.3, 0.65, -0.65, 1.1, -1.1, 1.7, -1.7, 2.4, -2.4]) { let x = m.x, y = m.y, hx = g.x, hy = g.y, h = k.h, L = g.L, n = 0; const R = {}, al = base + o;
    for (let s = 0; s < 12; s++) { const q = s ? 0.1 : dt, mx = ESTE.vira * q, st = v * q; h += Math.max(-mx, Math.min(mx, angDiff(al, h))); x += Math.cos(h) * st; y += Math.sin(h) * st; if (!epChao(x, y) || !epChao(x - Math.cos(h) * st / 2, y - Math.sin(h) * st / 2)) break;
      L = Math.max(C.corda, L - C.recolhe * q); const d = dist(x, y, hx, hy); if (d > L) { const f = (d - L) / d, nx = hx + (x - hx) * f, ny = hy + (y - hy) * f; if (!epChao(nx, ny, 0.24) || !epChao((nx + hx) / 2, (ny + hy) / 2, 0.24)) break; hx = nx; hy = ny; }
      if (!s) Object.assign(R, { x, y, hx, hy, h, L }); n++; }
    if (n > bn) { best = R; bn = n; } if (n === 12) break; }
  return best;
}
function epArrasta(m, p, now, dt) {
  const g = p.gar, C = ESTE.presa, k = m.ep, el = now - g.t0; m.atk = null; m.wander = null; m.path = null;
  if (g.nov && el >= ESTE.nov.larga) { epSolta(p, 'nov', now); return; }
  if (el < C.cai) { const s = C.puxao * dt / (C.cai / 1000), a = Math.atan2(m.y - g.y, m.x - g.x), x = g.x + Math.cos(a) * s, y = g.y + Math.sin(a) * s; if (epChao(x, y, 0.24)) { g.x = x; g.y = y; } }
  else { if (g.f === 1) { g.f = 2; g.ft = now; epManda(p, 2, 0); } const R = epRota(m, g, Math.min(C.vel, 1.8 + (el - C.cai) / 1000 * 4.5), dt);
    if (!R) { k.h += (g.tr % 2 ? 1 : -1) * ESTE.vira * dt * 2; if (++g.tr >= C.trava) { epSolta(p, 'cede', now); return; } } else { g.tr = 0; bdVira(m, R.x, R.y); m.x = R.x; m.y = R.y; k.h = R.h; k.v = C.vel; g.x = R.hx; g.y = R.hy; g.L = R.L; } }
  p.x = g.x; p.y = g.y; p.lastMv = now; m.gp.a = Math.atan2(p.y - m.y, p.x - m.x);
  if (g.n < C.rala.length && el >= C.rala[g.n]) { g.n++; epFere(p, C.raspa, g.nov ? ESTE.nov.piso : C.piso, m); }
  if (el >= C.morre) { const mi = m.id; epManda(p, 4, 0); p.gar = null; p.gripBy = null; if (p.dragBy === 'm:' + mi) p.dragBy = null; p.esc = 0; k.vit = null; m.gp = null; k.lacT = now + epRnd(ESTE.laco.cd) * 2; if (gpMata(p, m, '🪢 Arrastado a galope pelas pedras até o fim.')) p.epMorto = 1; epFase(m, 'foge', now, ESTE.foge.ms); return; }
  if (now >= (g.rep || 0)) { g.rep = now + C.rep; epManda(p, g.f, now - g.ft); }
}
function epSolto(m, now, como) { const k = m.ep, v = k && k.vit != null ? S.players[k.vit] : null; if (epPreso(v) && v.gar.m === m.id) epSolta(v, como || 'ferido', now); if (k) k.vit = null; }

/* ---------- servidor: o pônei ferido, a queda, o pônei solto ---------- */
/* o pônei corre para longe sozinho: o caminho é traçado aqui, o desenho é do cliente */
function epPonei(m, p, tomba) {
  const k = m.ep, L = [[m.x, m.y]]; let x = m.x, y = m.y, h = p ? Math.atan2(m.y - p.y, m.x - p.x) : k.h, tot = 0; if (Math.abs(angDiff(h, k.h)) < 1.3) h = k.h;
  for (let n = 0; n < 14 && tot < ESTE.ponei.casas; n++) { let ok = 0; for (const o of [0, 0.3, -0.3, 0.7, -0.7, 1.2, -1.2, 1.9, -1.9]) { const a = h + o; if (!epLivre(x, y, a, 1.6) || !epChao(+(x + Math.cos(a) * 1.6).toFixed(1), +(y + Math.sin(a) * 1.6).toFixed(1))) continue; h = a; x += Math.cos(a) * 1.6; y += Math.sin(a) * 1.6; tot += 1.6; L.push([x, y]); ok = 1; break; } if (!ok) break; }
  near(m.x, m.y, { t: 'epo', id: m.id, c: k.cor, h: +k.h.toFixed(2), q: tomba ? 1 : 0, p: L.map(q => [+q[0].toFixed(1), +q[1].toFixed(1)]) }, VIEW_RADIUS + 10); return L;
}
function epCai(m, p, now, tomba) {
  const k = m.ep; if (!k.mont) return; epSolto(m, now, 'ferido'); if (!S.monsters[m.id]) return; epPonei(m, p, tomba); k.mont = 0; m.atk = null; m.path = null; m.flee = m.flee && m.flee.until > now ? m.flee : null; m.gp = { f: 5, t0: now, a: p ? Math.atan2(p.y - m.y, p.x - m.x) : k.h, id: null, d: 0 };
  epFase(m, 'cai', now, ESTE.queda.ms); k.tiroT = now + ESTE.queda.ms + 1200; m.nextAtk = now + ESTE.queda.ms + 300; const d = Math.round(MON.estepe.hp * ESTE.queda.dano); if (m.hp > d + 1) m.hp -= d; epBits(m);
}
function epFerePonei(m, p, dmg, now) { const k = m.ep; k.pv -= dmg; near(m.x, m.y, { t: 'hit', k: 'm', id: m.id, x: m.x, y: m.y, dmg, crit: false, d: 0, by: p ? p.id : 0, ax: p ? p.x : m.x, ay: p ? p.y : m.y, hv: 0, z: 'legs' }); epSolto(m, now, 'ferido');
  if (k.pv <= 0 || Math.random() < ESTE.queda.ferida) epCai(m, p, now, k.pv <= 0); else { if (m.gp && m.gp.f <= 3) { m.gp = null; k.lacT = Math.max(k.lacT, now + 3000); } epFase(m, 'foge', now, ESTE.foge.ms); } }

/* ---------- servidor: o laço ---------- */
function epLaca(m, p, d, now) { const k = m.ep, C = ESTE.laco; if (!k.laco || m.gp || (m.lost || 0) & 6 || now < k.lacT || now < (p.epLivre || 0) || now < (p.epAmea || 0) || d < C.min || d > C.max || (k.calmo && (k.calmo[p.id] || 0) > now) || p.gripBy || p.dragBy || p.riding || p.execTok || now < (p.knockUntil || 0) || !gpLivre(m.x, m.y, p.x, p.y) || !epChao(p.x, p.y, 0.24)) return false;
  p.epAmea = now + C.gira + 2500; m.gp = { f: 2, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d }; epFase(m, 'laca', now); return true; }
/* devolve true enquanto o laço está em curso */
function epLacando(m, p, now, dt) {
  const k = m.ep, g = m.gp, C = ESTE.laco, el = g ? now - g.t0 : 0, fim = cd => { m.gp = null; k.lacT = now + cd; epFase(m, 'foge', now, ESTE.foge.ms * 0.6); return true; }; if (!g || (g.f !== 2 && g.f !== 3)) return fim(3000);
  const d = p ? dist(m.x, m.y, p.x, p.y) : 99, a = p ? Math.atan2(p.y - m.y, p.x - m.x) : g.a;
  if (g.f === 2) { if (!p || !epQuer(p, now) || g.id !== p.id || d > C.max + 2.2) return fim(2500); if (el < C.gira - C.trava) { g.a = a; g.x = p.x; g.y = p.y; }
    { const th = Math.atan2(m.y - p.y, m.x - p.x) + k.gira * 0.6, r = 4.1, tx = p.x + Math.cos(th) * r, ty = p.y + Math.sin(th) * r; epAnda(m, Math.atan2(ty - m.y, tx - m.x), ESTE.vel.meio, dt); }
    if (el >= C.gira) { const D = Math.min(C.alcance, dist(m.x, m.y, g.x, g.y)), b = Math.atan2(g.y - m.y, g.x - m.x); g.f = 3; g.t0 = now; g.a = b; g.x = m.x + Math.cos(b) * D; g.y = m.y + Math.sin(b) * D; g.ok = 0; near(m.x, m.y, { t: 'epl', id: m.id, x: +g.x.toFixed(2), y: +g.y.toFixed(2), ms: C.voo }, VIEW_RADIUS + 8); } return true; }
  epAnda(m, k.h, 1.6, dt);   /* segura o pônei enquanto o laço voa */
  if (el >= C.voo && !g.ok) { g.ok = 1; let q = null, bd = C.pega; for (const o of Object.values(S.players)) { if (!epQuer(o, now) || o.riding || o.gripBy || now < (o.epLivre || 0)) continue; const e = dist(o.x, o.y, g.x, g.y); if (e < bd) { bd = e; q = o; } }
    if (q && now < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); q = null; } if (q && !(gpLivre(m.x, m.y, q.x, q.y) && epChao(q.x, q.y, 0.24))) q = null; if (q) { epPega(m, q, now); return true; } }
  if (el >= C.voo + C.volta) return fim(epRnd(C.cd)); return true;
}

/* ---------- servidor: montado ---------- */
/* sem alvo: vai a passo de um ponto a outro em volta de casa, e para de vez em quando */
function epPasseia(m, now, dt) { const k = m.ep; if (now < (k.par || 0)) { k.v = 0; return; } if (!k.pas || dist(m.x, m.y, k.pas[0], k.pas[1]) < 0.7 || now > k.pasT) { const n = !!k.pas; k.pas = null; if (n) { k.par = now + 1500 + Math.random() * 4500; return; } for (let q = 0; q < 6; q++) { const a = Math.random() * 6.283, r = 1.5 + Math.random() * 4.5, x = m.homeX + Math.cos(a) * r, y = m.homeY + Math.sin(a) * r; if (zoneAt(x, y) === m.zone && epChao(x, y)) { k.pas = [x, y]; k.pasT = now + 9000; break; } } if (!k.pas) { k.par = now + 1200; return; } } epAnda(m, Math.atan2(k.pas[1] - m.y, k.pas[0] - m.x), ESTE.vel.passo, dt); }
/* devolve true quando cuidou dele neste passo */
function epPensa(m, players, now, dt) {
  if (m.colFera || !(m.hp > 0)) return false; const k = m.ep || epNovo(m, now), D = MON.estepe; dt = Math.min(0.3, dt || 0.1);
  if (k.e !== 'cai' && !k.mont) { epBits(m); return epAPe(m, players, now); }
  if (k.e === 'cai') { epBits(m); m.atk = null; if (now >= k.ate) { m.gp = null; epFase(m, 'pe', now); } return true; }
  if (Math.abs(m.x - k.x) + Math.abs(m.y - k.y) > 0.04) k.h = Math.atan2(m.y - k.y, m.x - k.x);   /* andou pelas regras comuns: o pônei aponta para onde foi */
  const fim = r => { k.x = m.x; k.y = m.y; epBits(m); return r; };
  m.sleep = null; if (m.gripBy) { const q = S.players[m.gripBy]; m.gripBy = null; m.dragBy = null; if (q && q.drag) { try { stopDrag(q, 'Montado, ele escapa das suas mãos.'); } catch (e) { q.drag = null; } } }
  if ((m.lost || 0) & 24) { epCai(m, S.players[m.aggro], now); return fim(true); }   /* sem uma perna não se segura na sela */
  if (k.vit != null) { const v = S.players[k.vit]; if (epPreso(v) && v.gar.m === m.id) { if (now < (m.stunUntil || 0)) epSolto(m, now); else epArrasta(m, v, now, dt); return fim(true); } k.vit = null; }
  const B = m.bando && S.bandos && S.bandos[m.bando]; if (B && now >= (B.epProx || 0)) { B.epProx = now + BANDO.tique; bdTique(B, players, now); }
  if (now < (m.stunUntil || 0)) { m.gp = null; k.v = 0; if (k.e === 'laca') k.lacT = now + 3000; epFase(m, 'roda', now, 1500); return fim(false); }
  if ((m._burnT || 0) > now || (m.est && (m.est.burn || 0) > now)) { m.gp = null; k.e = 'livre'; m.nextAtk = now + 600; return fim(false); }   /* em chamas: corre para a água, como os outros (js/bandos.js) */
  if (m.bFer) { const id = m.bFer; m.bFer = null; if (S.players[id] && now >= (m.socT || 0)) { bdSocorro(m, D, now); m.bPara = 0; } }
  m.atk = null;
  if (bdFoge(m, now)) { m.gp = null; k.e = 'livre'; const q = S.players[m.flee.from] || m.flee, a = isFinite(q.x) ? Math.atan2(m.y - q.y, m.x - q.x) : k.h; epAnda(m, a, ESTE.vel.foge, dt); m.homeX = m.x; m.homeY = m.y; return fim(true); }
  if (m.returning) { m.gp = null; k.e = 'livre'; if (dist(m.x, m.y, m.homeX, m.homeY) <= 2) { m.returning = false; m.aggro = null; } else if (!epAnda(m, Math.atan2(m.homeY - m.y, m.homeX - m.x), ESTE.vel.volta, dt) && ++k.pre > 20) { m.returning = false; m.homeX = m.x; m.homeY = m.y; } return fim(true); }
  k.pre = 0; let p = S.players[m.aggro]; const calmo = q => k.calmo && (k.calmo[q.id] || 0) > now;
  if (m.taunt && m.taunt.until > now && S.players[m.taunt.pid]) p = S.players[m.taunt.pid];
  if (p && (!bdVale(p, now) || p.downed || p.gpMorto || inSafe(p.x, p.y) || calmo(p) || dist(p.x, p.y, m.x, m.y) > ESTE.folegoAlvo || dist(m.x, m.y, m.homeX, m.homeY) > ESTE.casa + 20)) { m.aggro = null; p = null; if (m.gp) m.gp = null; m.returning = true; return fim(true); }
  if (!p) { let bd = 99; for (const q of players) { if (!epQuer(q, now) || calmo(q)) continue; const e = bdVe(m, D, q, now); if (e < bd) { bd = e; p = q; } } if (p) m.aggro = p.id; }
  if (!p) { m.gp = null; k.e = 'livre'; epPasseia(m, now, dt); return fim(true); }
  m.wander = null; m.path = null;
  const d = dist(m.x, m.y, p.x, p.y), a = Math.atan2(p.y - m.y, p.x - m.x), V = ESTE.vel;
  if (k.e === 'livre') { epFase(m, 'roda', now, epRnd(ESTE.roda.ms)); k.lacT = Math.max(k.lacT, now + epRnd(ESTE.laco.estreia)); k.tiroT = Math.max(k.tiroT, now + 500 + k.cor * 700); }
  if (k.e === 'laca') return fim(epLacando(m, p, now, dt));
  if (k.e === 'arrasta') epFase(m, 'foge', now, ESTE.foge.ms);
  if (m.gp && m.gp.f === 1) epPuxa(m, p, now); else if (k.e !== 'passa' && !p.gar) { if (epLaca(m, p, d, now)) return fim(true); epArma(m, p, d, now); }
  if (k.e === 'roda') { if (d > ESTE.roda.r + 4) epAnda(m, a, V.galope, dt); else { const th = Math.atan2(m.y - p.y, m.x - p.x) + k.gira * 0.75, r = ESTE.roda.r; if (epAnda(m, Math.atan2(p.y + Math.sin(th) * r - m.y, p.x + Math.cos(th) * r - m.x), V.galope, dt) < 0.02 && ++k.pr > 3) { k.gira = -k.gira; k.pr = 0; } }
    if (now >= k.ate && !m.gp) { if (p.gar || d > 9) epFase(m, 'roda', now, 1500); else { k.lado = Math.random() < 0.5 ? 1 : -1; epFase(m, 'passa', now, ESTE.passa.ms); } } }
  else if (k.e === 'passa') { const x = p.x - Math.sin(a) * k.lado * ESTE.passa.lado, y = p.y + Math.cos(a) * k.lado * ESTE.passa.lado; epAnda(m, Math.atan2(y - m.y, x - m.x), V.galope, dt); if (d < 1.75 || now >= k.ate) { k.rumo = k.h; epFase(m, 'foge', now, ESTE.foge.ms); } }
  else if (k.e === 'foge') { const fora = Math.atan2(m.y - p.y, m.x - p.x); k.rumo = d < 2.4 && k.rumo != null ? k.rumo : fora; epAnda(m, k.rumo, V.galope, dt); if ((d >= ESTE.foge.ate || now >= k.ate) && !m.gp) { k.sus = 0; k.rumo = null; epFase(m, 'folego', now, epRnd(ESTE.folego.ms)); } }
  else if (k.e === 'folego') { const r = d > 6 ? a : Math.atan2(m.y - p.y, m.x - p.x) + k.gira * 1.5; epAnda(m, r, V.passo, dt); if (d < 2.4) k.sus = k.sus || now; if ((k.sus && now - k.sus > ESTE.folego.susto) || (now >= k.ate && !m.gp)) { k.rumo = null; if (d < 2.4) epFase(m, 'foge', now, ESTE.foge.ms * 0.7); else epFase(m, 'roda', now, epRnd(ESTE.roda.ms)); } }
  else epFase(m, 'roda', now, epRnd(ESTE.roda.ms));
  return fim(true);
}
/* ---------- servidor: a pé (a perseguição e o sabre são os de sempre, monsterThink) ---------- */
function epAPe(m, players, now) {
  const g = m.gp, k = m.ep, C = ESTE.arco, p = S.players[m.aggro]; if (now < (m.stunUntil || 0) || m.gripBy || m.atk || bdFoge(m, now) || m.returning) { m.gp = null; return false; }
  if (!p || !epQuer(p, now) || (k.calmo && (k.calmo[p.id] || 0) > now)) { m.gp = null; if (p && k.calmo && (k.calmo[p.id] || 0) > now) { m.aggro = null; m.returning = true; m.calmUntil = Math.max(m.calmUntil || 0, k.calmo[p.id]); } return false; }
  if (g && g.f === 6) { bdVira(m, p.x, p.y); if (dist(m.x, m.y, p.x, p.y) < 1.6 && now - g.t0 < C.prep - 300) { m.gp = null; k.tiroT = now + 1500; return false; } epPuxa(m, p, now, 6); return true; } m.gp = null;
  const d = dist(m.x, m.y, p.x, p.y); if (now >= k.tiroT && !((m.lost || 0) & 6) && d >= C.chao[0] && d <= C.chao[1] && sightClear(m.x, m.y, p.x, p.y)) { m.gp = { f: 6, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d }; m.path = null; m.wander = null; return true; }
  return false;
}
/* o tique geral: confere cada preso */
function epHost(now) {
  for (const id in S.players) { const p = S.players[id]; if (p.epMorto && !p.gpMorto) { p.epMorto = 0; near(p.x, p.y, { t: 'epp', id: p.id, f: 0 }, 1e9); } if (!epPreso(p)) continue; const g = p.gar, m = S.monsters[g.m];
    if (p.downed || p.gpMorto || dist(p.x, p.y, g.x, g.y) > 0.9 || (p.fl || 0) || (p.z || 0) >= 0.5 || p.carriedBy || p.grabbed || p.tied || p.bound || (p.jailUntil || 0) > now || p.execTok || p.cav) { epSolta(p, 'some', now); continue; }
    if (!m || !(m.hp > 0) || !m.ep || m.ep.vit !== p.id || now - g.t0 > 9000) { epSolta(p, 'cede', now); continue; }
    p.gripBy = 'm:' + g.m; p.dragBy = 'm:' + g.m; p.lastMv = now; p.walking = false; p.atk = null; p.parry = null; p.drawT = null; p.sit = null; }
}
/* golpe ou flecha de outro que cruza a corda */
function epGolpe(p, A, now) { if (!A || !A.reach || A.wpn === 'fist' || (p.fl || 0)) return; for (const id in S.players) { const q = S.players[id]; if (q === p || !epPreso(q)) continue; const m = S.monsters[q.gar.m]; if (!m) continue; for (let s = 0.08; s < 0.95; s += 0.12) if (inArc(p.x, p.y, A.a, q.x + (m.x - q.x) * s, q.y + (m.y - q.y) * s, A.reach, A.arc, 0.15)) { epSolta(q, 'cortou', now); break; } } }
function epFlechas(dt) { if (!S.arrows || !S.arrows.length) return; for (const id in S.players) { const q = S.players[id]; if (!epPreso(q)) continue; const m = S.monsters[q.gar.m]; if (!m) continue; for (const A of S.arrows) { if (A.by === q.id || (A.fl || 0)) continue; const x0 = A.x - A.vx * dt, y0 = A.y - A.vy * dt; let hit = false; for (let s = 0.1; s < 0.95 && !hit; s += 0.1) { const X = q.x + (m.x - q.x) * s, Y = q.y + (m.y - q.y) * s, vx = A.x - x0, vy = A.y - y0, l = vx * vx + vy * vy || 1e-9, u = Math.max(0, Math.min(1, ((X - x0) * vx + (Y - y0) * vy) / l)), h = A.h - groundH(X, Y); if (Math.hypot(X - x0 - vx * u, Y - y0 - vy * u) < 0.3 && h > 0 && h < 2.1) hit = true; } if (hit) { epSolta(q, 'cortou', now_()); break; } } } }
const EP_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'skill', 'tskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use', 'flame', 'jump', 'medit', 'gather', 'gathering', 'kick']);
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('monsterThink', 'estepes.pensa', function (next, m, players, now, dt) { if (m.type !== 'estepe') return next(m, players, now, dt);
    let feito = false; try { feito = epPensa(m, players, now, dt); } catch (e) { try { epSolto(m, now, 'cede'); } catch (er) { } m.gp = null; m.ep = null; feito = true; console.warn('estepes', e); }
    if (feito) return; return next(m, players, now, dt); }, 46280);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'estepes.preso', function (next, from, m) { const p = S.players && S.players[from];
    if (epPreso(p) && m) { if (m.t === 'struggle' || m.t === 'atk') { try { if (m.t === 'atk') epCorta(p); else epDebate(p); } catch (e) { console.warn('estepes', e); } return; } if (EP_NAO.has(m.t)) return; }
    return next(from, m); }, 46281);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'estepes.tique', function (next, ...a) { const r = next(...a); try { epHost(now_()); } catch (e) { console.warn('estepes', e); } return r; }, 46282);
  /* ferido: larga a corda e perde o laço que girava; golpe baixo ou flecha baixa pegam no pônei; pancada forte derruba da sela */
  const depois = (m, p, d) => { if (!m || m.type !== 'estepe' || !m.ep || !S.monsters[m.id]) return; const k = m.ep, now = now_(); epSolto(m, now, 'ferido'); if (!k.mont) return; if (m.gp && (m.gp.f === 2 || (m.gp.f === 3 && !m.gp.ok))) { m.gp = null; k.lacT = now + 3000; epFase(m, 'foge', now, ESTE.foge.ms); } if (d >= MON.estepe.hp * ESTE.queda.forteK && Math.random() < ESTE.queda.forte) epCai(m, p, now); };
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'estepes.ferida', function (next, p, m, mult, delay) { if (!m || m.type !== 'estepe') return next(p, m, mult, delay); const h = m.hp, r = next(p, m, mult, delay); try { depois(m, p, h - m.hp); } catch (e) { console.warn('estepes', e); } return r; }, 46283);
  if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'estepes.ferida', function (next, p, m, dmg, crit, delay, hv) { if (!m || m.type !== 'estepe') return next(p, m, dmg, crit, delay, hv);
    if (epMont(m) && m._hz === 'legs' && p && S.monsters[m.id]) { m._hz = null; try { m.aggro = p.id; m.returning = false; p.lastCombat = now_(); epFerePonei(m, p, dmg, now_()); } catch (e) { console.warn('estepes', e); } return; }
    const r = next(p, m, dmg, crit, delay, hv); try { depois(m, p, dmg); } catch (e) { console.warn('estepes', e); } return r; }, 46284);
  if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'estepes.ponei', function (next, A, p, q, k, part, h, ...r) { if (k === 'm' && epMont(q)) { const baixo = h < ESTE.sela; q._hz = baixo ? 'legs' : null; return next(A, p, q, k, baixo || String(part).startsWith('leg') ? 'torso' : part, h, ...r); } return next(A, p, q, k, part, h, ...r); }, 46285);
  if (typeof knockMon === 'function') Nae.gancho('knockMon', 'estepes.queda', function (next, q, by, now) { if (!q || q.type !== 'estepe' || !q.ep) return next(q, by, now); if (q.ep.mont) { epCai(q, by && by.id ? by : null, now || now_()); return; } if (q.ep.e === 'cai') return; q.gp = null; return next(q, by, now); }, 46286);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'estepes.dano', function (next, p, raw, m, ...r) { if (m && m.type === 'estepe' && p) { if (m.ep && !m.ep.mont) raw = Math.round(raw * ESTE.aPe.dano); if (gpPoupa(p)) { raw = Math.min(raw, Math.floor((p.hp - p.maxHp * ESTE.nov.piso) / 1.35)); if (!(raw > 0)) return; } } return next(p, raw, m, ...r); }, 46287);
  if (typeof killMonster === 'function') Nae.gancho('killMonster', 'estepes.morre', function (next, m, p, delay) { if (m && m.type === 'estepe' && m.ep) { try { epSolto(m, now_(), 'morreu'); for (const id in S.players) { const q = S.players[id]; if (epPreso(q) && q.gar.m === m.id) epSolta(q, 'morreu', now_()); } if (m.ep.mont) { epPonei(m, p, 0); } m.gp = null; } catch (e) { console.warn('estepes', e); } } return next(m, p, delay); }, 46288);
  if (typeof resolvePlayerStrike === 'function') Nae.gancho('resolvePlayerStrike', 'estepes.corte', function (next, p, A, now) { const r = next(p, A, now); try { epGolpe(p, A, now); } catch (e) { console.warn('estepes', e); } return r; }, 46289);
  if (typeof arrowTick === 'function') Nae.gancho('arrowTick', 'estepes.flecha', function (next, now, dt) { const r = next(now, dt); try { epFlechas(dt); } catch (e) { console.warn('estepes', e); } return r; }, 46290);
  if (typeof hostOnLeave === 'function') Nae.gancho('hostOnLeave', 'estepes.saiu', function (next, id, ...r) { try { const p = S.players[id]; if (epPreso(p)) epSolta(p, 'cede', now_()); } catch (e) { console.warn('estepes', e); } return next(id, ...r); }, 46291);
}

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') GOLPE.estepe = { k: 'estepe' };   /* só para as fases irem na linha de estado; quem pensa é epPensa */
if (typeof GP_POSE_T !== 'undefined') GP_POSE_T.estepe = { 1: ['ep_mira', 900, 12, 0], 2: ['ep_gira', 520, 8, 1], 3: ['ep_lanca', 1100, 12, 0], 4: ['ep_puxa', 600, 8, 1], 5: ['ep_cai', 1500, 15, 0], 6: ['ep_mirape', 900, 12, 0] };
const EP_COR = [   /* casaco, orla, cinto, feltro do gorro, pele, calça, bota; pônei: pelagem e manta */
  { cas: '#20354a', orla: '#a98442', cinto: '#7c2a1a', feltro: '#66211a', pele: '#46301d', peleC: '#7c5c3a', calca: '#54483a', bota: '#3a2618', tez: '#9c6f4c', manta: ['#8a2f22', '#d2a94e'] },
  { cas: '#56261a', orla: '#ad9358', cinto: '#28463c', feltro: '#2a363e', pele: '#4e4843', peleC: '#8f877d', calca: '#3e3a36', bota: '#2c1e14', tez: '#8c5f3e', bigode: '#17110d', manta: ['#2f4a5c', '#d8c89a'] },
  { cas: '#3a4428', orla: '#74471f', cinto: '#a06a24', feltro: '#7e5c26', pele: '#241a13', peleC: '#4a3828', calca: '#5e4a36', bota: '#40291a', tez: '#a47852', manta: ['#55603a', '#e0cfa0'] }];
if (typeof CAV !== 'undefined') { Object.assign(CAV.pelagens, { ep0: { corpo: '#7e5c30', crina: '#241810', perna: '#3e2c1c', focinho: '#3a2a20' }, ep1: { corpo: '#6e6a62', crina: '#3a3632', perna: '#4e4842', focinho: '#3c3632' }, ep2: { corpo: '#432212', crina: '#957444', perna: '#4a2a18', focinho: '#3a241a' } });
  CAV.racas.estepe = { n: 'Das estepes', esc: 0.8, perna: 0.84, larg: 1.2, osso: 1.2, cab: 1.16, pesc: 0.9, crina: 0.95, pena: 0.7, crinaT: 'curta' }; }
if (typeof MON_LOOK !== 'undefined' && typeof tone === 'function') MON_LOOK.estepe = epVisual;
function epVisual(c) { const C = EP_COR[c | 0]; return { skin: tone(C.tez), hair: tone('#17110d'), brows: '#17110d', mustache: C.bigode, armor: 'leather', body: tone(C.cas), body2: tone(C.cas), accent: tone(C.cinto), legs: tone(C.calca), boots: tone(C.bota), trim: tone(C.orla), head: 'none', hairStyle: 'short', weapon: 'mongol' }; }
const EP_CORDA = '#c9a66a';

/* ---------- modelo ---------- */
/* fita colada na frente de um corpo elíptico: pts [x, y], meia largura w, elipse (rx, rz) por altura */
function epFita(par, pts, w, m, el, fora) { const P = [], I = [], n = pts.length, at = (x, y) => { const [rx, rz] = el(y), u = Math.max(-0.97, Math.min(0.97, x / rx)); return new THREE.Vector3(u * rx, y, rz * Math.sqrt(1 - u * u) + (fora || 0.006)); };
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = at(pts[i][0] - dy / l * w, pts[i][1] + dx / l * w), r = at(pts[i][0] + dy / l * w, pts[i][1] - dx / l * w); P.push(q.x, q.y, q.z, r.x, r.y, r.z); if (i < n - 1) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; const o = new THREE.Mesh(g, mm); par.add(o); return o; }
function epTubo(par, pts, r, m, n, fecha) { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p)), !!fecha), n || 24, r, 7, !!fecha), m); o.castShadow = true; par.add(o); return o; }
function epEnfeita(R, c) {
  const C = EP_COR[c], pano = mat(C.cas, 'cloth'), panoE = mat(cavTom(C.cas, 0.72), 'cloth'), orla = mat(C.orla, 'cloth'), cinto = mat(C.cinto, 'cloth'), feltro = mat(C.feltro, 'cloth'), couro = mat('#4a2e1a', 'leather'), couroE = mat('#2e1c10', 'leather'), latao = mat('#b8923e', 'metal', { roughness: 0.42 }), aco = mat('#b9bec6', 'metal'), calca = mat(C.calca, 'cloth'), bota = mat(C.bota, 'leather'), corda = mat(EP_CORDA, 'cloth'), osso = mat('#d8c9a4', 'bone');
  const pelo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), pE = tcCor(C.pele), pC = tcCor(C.peleC), felpa = (par, c0, r, n, o) => { const L = []; tcPelo(L, c0, r, n, u => pE.clone().lerp(pC, Math.max(0, Math.min(1, 0.35 + u.y * 0.5))), Object.assign({ h: 0.05, w: 0.016, erica: 0.55 }, o)); const q = tcFunde(L, pelo); q.castShadow = true; par.add(q); return q; };
  const ch = R.chest, sp = R.spine, hd = R.head, hp = R.hips;
  /* casaco comprido: tronco, gola alta, a aba que cruza do pescoço para o lado direito e desce, com orla larga */
  const Tr = [[-0.36, 0, 0.19, 0.15], [-0.24, 0, 0.182, 0.142], [-0.1, 0, 0.196, 0.152], [0.05, 0, 0.214, 0.158], [0.15, 0, 0.212, 0.15], [0.205, 0, 0.165, 0.125], [0.245, 0, 0.09, 0.09]], el = y => { for (let i = 0; i < Tr.length - 1; i++) if (y <= Tr[i + 1][0]) { const t = Math.max(0, (y - Tr[i][0]) / (Tr[i + 1][0] - Tr[i][0])); return [Tr[i][2] + (Tr[i + 1][2] - Tr[i][2]) * t, Tr[i][3] + (Tr[i + 1][3] - Tr[i][3]) * t]; } return [0.09, 0.09]; };
  cavCasca(ch, Tr, pano, 'y', 26, 3); cavCasca(ch, [[0.215, 0, 0.088, 0.088], [0.238, -0.002, 0.08, 0.078], [0.256, -0.004, 0.075, 0.072]], orla, 'y', 18, 1);
  epFita(ch, [[0.045, 0.225], [0.02, 0.19], [-0.03, 0.135], [-0.085, 0.085], [-0.13, 0.04], [-0.148, -0.03], [-0.148, -0.14], [-0.15, -0.25], [-0.155, -0.35]], 0.021, orla, el, 0.008); epFita(ch, [[0.02, 0.215], [-0.05, 0.14], [-0.105, 0.09], [-0.152, 0.045]], 0.007, cinto, el, 0.013);
  for (const [x, y] of [[-0.03, 0.137], [-0.13, 0.03], [-0.149, -0.12]]) { const [rx, rz] = el(y); ch.add(mesh(sphG(0.011), latao, x, y, rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + 0.014)); }
  if (c !== 1) { felpa(ch, [0, 0.235, -0.01], [0.125, 0.045, 0.115], 150, { h: 0.055, fora: u => u.z > 0.72 }); }   /* gola de pele (aberta na frente) */
  /* faixa na cintura, com placas e as pontas caídas */
  cavCasca(sp, [[-0.125, 0, 0.206, 0.166], [-0.105, 0, 0.226, 0.184], [-0.06, 0, 0.228, 0.186], [-0.015, 0, 0.222, 0.18], [0.005, 0, 0.198, 0.158]], cinto, 'y', 26, 2); cavCasca(sp, [[-0.078, 0, 0.234, 0.192], [-0.046, 0, 0.234, 0.192]], couroE, 'y', 26, 0);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.06 + 0.11 * i), q = mesh(boxG(0.026, 0.026, 0.008), latao, Math.cos(a) * 0.236, -0.062, Math.sin(a) * 0.194); q.lookAt(new THREE.Vector3(Math.cos(a) * 2, -0.062, Math.sin(a) * 2.4)); sp.add(q); }
  for (const s of [0, 1]) { const q = mesh(boxG(0.034, 0.2 - s * 0.04, 0.008), cinto, 0.05 + s * 0.03, -0.2, 0.2 + s * 0.005); q.rotation.set(-0.1, 0, 0.1 + s * 0.12); sp.add(q); }
  /* saia do casaco: em pé, uma peça só; montado, um pano em cada coxa e um atrás */
  const sa = new THREE.Group(); hp.add(sa); R.epSaia = sa; cavCasca(sa, [[-0.44, 0, 0.262, 0.225], [-0.3, 0, 0.242, 0.2], [-0.12, 0, 0.215, 0.172], [0.0, 0, 0.198, 0.158]], pano, 'y', 28, 3); cavCasca(sa, [[-0.452, 0, 0.268, 0.231], [-0.42, 0, 0.264, 0.227], [-0.405, 0, 0.259, 0.222]], orla, 'y', 28, 0); epFita(sa, [[-0.15, -0.02], [-0.158, -0.2], [-0.165, -0.43]], 0.018, orla, y => { const t = -y / 0.44; return [0.2 + 0.062 * t, 0.16 + 0.065 * t]; }, 0.008);
  const cx = []; for (const G0 of [R.LA, R.LB]) { const g = new THREE.Group(); G0.hp.add(g); cx.push(g); cavCasca(g, [[-0.4, -0.01, 0.13, 0.135], [-0.28, -0.005, 0.135, 0.14], [-0.12, 0, 0.13, 0.142], [0.05, 0, 0.105, 0.125]], pano, 'y', 20, 3); cavCasca(g, [[-0.412, -0.01, 0.136, 0.141], [-0.375, -0.01, 0.136, 0.141]], orla, 'y', 20, 0); } { const g = new THREE.Group(); hp.add(g); cx.push(g); cavCasca(g, [[-0.2, -0.15, 0.2, 0.05], [-0.1, -0.12, 0.19, 0.06], [0.03, -0.06, 0.175, 0.09]], pano, 'y', 18, 3); } R.epCoxa = cx;
  /* mangas largas com punho virado; calça larga presa na bota; bota de cano alto e ponta erguida */
  for (const K of [R.A, R.B]) { cavCasca(K.sh, [[-0.3, 0, 0.068, 0.07], [-0.18, 0, 0.075, 0.078], [-0.05, 0, 0.082, 0.086], [0.03, 0, 0.07, 0.076], [0.065, 0, 0.03, 0.035]], pano, 'y', 16, 3); cavCasca(K.el, [[-0.25, 0, 0.064, 0.066], [-0.14, 0, 0.066, 0.069], [0.0, 0, 0.069, 0.071], [0.04, 0, 0.05, 0.05]], pano, 'y', 16, 3); cavCasca(K.el, [[-0.262, 0, 0.07, 0.072], [-0.225, 0, 0.073, 0.075], [-0.2, 0, 0.069, 0.071]], orla, 'y', 16, 1); }
  for (const K of [R.LA, R.LB]) { cavCasca(K.hp, [[-0.44, 0, 0.088, 0.092], [-0.25, 0, 0.102, 0.106], [-0.05, 0, 0.1, 0.108], [0.04, 0, 0.07, 0.08]], calca, 'y', 16, 3); cavCasca(K.kn, [[-0.25, 0, 0.07, 0.074], [-0.17, 0, 0.09, 0.094], [-0.06, 0, 0.09, 0.094], [0.04, 0, 0.08, 0.084]], calca, 'y', 16, 3);
    cavCasca(K.kn, [[-0.42, 0, 0.056, 0.064], [-0.34, 0, 0.066, 0.07], [-0.22, 0, 0.079, 0.082], [-0.19, 0, 0.082, 0.086]], bota, 'y', 16, 3); cavCasca(K.kn, [[-0.215, 0, 0.084, 0.088], [-0.188, 0, 0.086, 0.09]], orla, 'y', 16, 0); cavCasca(K.ft, [[-0.07, 0.03, 0.05, 0.034], [0.0, 0.032, 0.054, 0.04], [0.09, 0.03, 0.053, 0.034], [0.16, 0.038, 0.036, 0.026], [0.2, 0.062, 0.014, 0.014], [0.212, 0.085, 0.004, 0.005]], bota, 'z', 14, 3); }
  /* gorro: copa de feltro com bico e pingente, aba de pele virada para cima, abas compridas nas orelhas e na nuca */
  const go = new THREE.Group(); go.position.set(0, 0.052, -0.01); go.rotation.x = -0.13; hd.add(go);
  cavCasca(go, [[0.02, 0, 0.122, 0.128], [0.07, 0, 0.12, 0.126], [0.13, 0, 0.1, 0.104], [0.18, 0, 0.062, 0.064], [0.215, 0, 0.03, 0.03], [0.245, 0, 0.012, 0.012]], feltro, 'y', 20, 3); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; epTubo(go, [[Math.cos(a) * 0.121, 0.07, Math.sin(a) * 0.127], [Math.cos(a) * 0.102, 0.132, Math.sin(a) * 0.106], [Math.cos(a) * 0.033, 0.215, Math.sin(a) * 0.033]], 0.0045, orla, 12); }
  go.add(mesh(sphG(0.017), latao, 0, 0.255, 0)); for (let i = 0; i < 5; i++) { const q = mesh(capG(0.0055, 0.1), cinto, (i - 2) * 0.006, 0.205, -0.045 - 0.006 * (i % 2)); q.rotation.x = 0.75; q.rotation.z = (i - 2) * 0.1; go.add(q); }
  cavCasca(go, [[-0.004, 0, 0.122, 0.13], [0.012, 0, 0.141, 0.149], [0.05, 0, 0.15, 0.158], [0.078, 0, 0.141, 0.149], [0.09, 0, 0.124, 0.131]], mat(C.pele, 'fur'), 'y', 24, 3); felpa(go, [0, 0.044, 0], [0.147, 0.058, 0.155], 330, { h: 0.045, w: 0.017, fora: u => u.y > 0.78 || u.y < (u.z > 0.35 ? -0.35 : -0.78) });
  for (const s of [-1, 1]) { const ab = new THREE.Group(); ab.position.set(s * 0.108, 0.0, -0.012); ab.rotation.z = s * 0.1; go.add(ab); const q = cavCasca(ab, [[-0.2, 0, 0.012, 0.028], [-0.16, 0, 0.022, 0.05], [-0.08, 0, 0.026, 0.062], [0.02, 0, 0.026, 0.066]], mat(C.pele, 'fur'), 'y', 14, 3); felpa(ab, [0, -0.09, 0], [0.026, 0.11, 0.058], 120, { h: 0.042, w: 0.016, semente: 3 + s }); epTubo(ab, [[0, -0.2, 0], [s * 0.004, -0.25, 0.012], [-s * 0.004, -0.3, 0.008]], 0.004, cinto, 10); ab.add(mesh(sphG(0.009), osso, -s * 0.004, -0.305, 0.008)); }
  { const nu = new THREE.Group(); nu.position.set(0, 0.0, -0.118); go.add(nu); cavCasca(nu, [[-0.17, -0.004, 0.06, 0.02], [-0.1, 0, 0.085, 0.024], [0.02, 0.01, 0.1, 0.024]], mat(C.pele, 'fur'), 'y', 16, 3); felpa(nu, [0, -0.08, 0], [0.085, 0.1, 0.024], 110, { h: 0.045 }); }
  /* aljava na cintura, do lado direito, com as flechas; estojo do arco e bainha do sabre do lado esquerdo */
  const al = new THREE.Group(); al.position.set(-0.225, -0.1, -0.03); al.rotation.set(0.42, 0, -0.1); sp.add(al); cavCasca(al, [[-0.36, 0, 0.034, 0.042], [-0.2, 0, 0.042, 0.055], [0.02, 0, 0.05, 0.068], [0.05, 0, 0.052, 0.07]], couro, 'y', 16, 2); for (const y of [-0.33, -0.15, 0.03]) cavCasca(al, [[y - 0.012, 0, 0.052 - (0.05 - y) * 0.03, 0.071 - (0.05 - y) * 0.06], [y + 0.012, 0, 0.053 - (0.05 - y) * 0.03, 0.072 - (0.05 - y) * 0.06]], orla, 'y', 16, 0);
  for (let i = 0; i < 8; i++) { const x = ((i % 3) - 1) * 0.024, z = (Math.floor(i / 3) - 1) * 0.036, h = 0.13 + 0.03 * ((i * 7) % 4) / 3; al.add(mesh(cylG(0.0045, 0.0045, 0.2, 5), osso, x, h - 0.03, z)); for (const a of [0, 2.1, 4.2]) { const f = mesh(boxG(0.018, 0.062, 0.003), mat(i % 3 ? '#e9e2d2' : C.cinto, 'cloth'), x + Math.cos(a) * 0.01, h + 0.025, z + Math.sin(a) * 0.01); f.rotation.y = -a; al.add(f); } }
  const es = new THREE.Group(); es.position.set(0.235, -0.13, -0.07); es.rotation.set(0.62, 0, 0.1); sp.add(es); cavCasca(es, [[-0.42, 0.03, 0.012, 0.035], [-0.3, 0.02, 0.02, 0.055], [-0.1, 0, 0.026, 0.085], [0.06, 0, 0.026, 0.078]], couro, 'y', 16, 3); cavCasca(es, [[0.035, 0, 0.029, 0.081], [0.065, 0, 0.029, 0.082]], orla, 'y', 16, 0); for (const y of [-0.05, -0.18]) { const q = mesh(torG(0.026, 0.005), latao, 0.026, y, 0.005); q.rotation.y = Math.PI / 2; es.add(q); }
  const ar = new THREE.Group(); es.add(ar); R.epArcoG = ar; epTubo(ar, [[0, 0.02, 0.02], [0, 0.14, 0.055], [0, 0.26, 0.03], [0, 0.34, -0.03], [0, 0.38, -0.035]], 0.014, mat('#4a2e1a', 'wood'), 26); epTubo(ar, [[0, 0.33, -0.026], [0, 0.4, -0.036], [0, 0.44, -0.01]], 0.016, osso, 10);   /* o arco guardado */
  const ba = new THREE.Group(); ba.position.set(0.215, -0.1, 0.06); ba.rotation.set(0.95, 0, 0.06); sp.add(ba); { const o = epTubo(ba, [[0, 0.02, 0], [0, -0.2, 0.012], [0, -0.42, 0.05], [0, -0.62, 0.115]], 0.02, couroE, 24); o.scale.set(0.7, 1, 1); } for (const y of [0.0, -0.22]) ba.add(mesh(cylG(0.024, 0.024, 0.02, 10), latao, 0, y, y ? 0.013 : 0)); const cb = new THREE.Group(); ba.add(cb); R.epCabo = cb; cb.add(mesh(cylG(0.015, 0.017, 0.12, 8), couro, 0, 0.09, 0)); cb.add(mesh(sphG(0.022), latao, 0, 0.158, 0.005)); cb.add(mesh(boxG(0.022, 0.014, 0.12), latao, 0, 0.03, 0));
  epFita(ch, [[0.13, 0.175], [0.05, 0.06], [-0.04, -0.08], [-0.13, -0.24]], 0.013, couroE, el, 0.02);   /* correia da aljava */
  /* o sabre na mão (a pé) e o laço enrolado no quadril */
  { const W = typeof buildWeapon === 'function' ? buildWeapon({ weapon: 'sabremg' }, 1, latao) : null; R.epSabre = W ? W.obj : new THREE.Group(); R.A.hand.add(R.epSabre); R.epSabre.visible = false; }
  { const g = new THREE.Group(); g.position.set(-0.2, -0.17, -0.15); g.rotation.set(0.15, -0.9, 0); sp.add(g); R.epRolo = g; for (let i = 0; i < 5; i++) { const q = mesh(new THREE.TorusGeometry(0.105 + 0.006 * (i % 3), 0.0125, 7, 30), corda, 0.004 * (i % 2), -0.004 * i, (i - 2) * 0.019); q.scale.set(0.86, 1.18, 1); q.rotation.z = i * 0.3; g.add(q); } g.add(mesh(cylG(0.035, 0.035, 0.03, 10), couroE, 0, 0.115, 0)); epTubo(g, [[0.02, -0.12, 0.02], [0.03, -0.19, 0.03], [0.01, -0.25, 0.02]], 0.011, corda, 10); const q = mesh(torG(0.016, 0.006), osso, 0.01, -0.262, 0.02); g.add(q); }
}
function epRig(c) { const K = 'epr' + c; let R = _rigs.get(K); if (R) return R; R = buildHumanoid(epVisual(c), { scale: 1 }); epEnfeita(R, c); R.root.traverse(o => { if (o.geometry) { o.geometry.__keep = true; o.castShadow = true; } }); R.root.updateMatrixWorld(true); const v = new THREE.Vector3(); R.LA.hp.getWorldPosition(v); R.epE = { R, lk: 'ep' + c, cls: 'archer', hipY: v.y }; _rigs.set(K, R); return R; }
const EP_CAV = {};
/* o pônei: atarracado, peludo na barriga, no peito e no queixo, crina curta, sela alta e manta */
function epPoneiRig(c) { let R = EP_CAV[c]; if (R) return R; const C = EP_COR[c], P = CAV.pelagens['ep' + c]; R = EP_CAV[c] = buildHorse('ep' + c + ':estepe'); const ja = new Set(); R.root.traverse(o => { if (o.material) ja.add(o.material); }); cavTralha(R, { sela: 'guerra', manta: C.manta, mantaTipo: 'losango' }); R.root.traverse(o => { const q = o.material; if (!q || ja.has(q) || !q.color) return; ja.add(q); if (q.map) q.color.setScalar(0.62); else q.color.convertSRGBToLinear(); });   /* o couro da tralha vem lavado: escurece */
  const M = [mat(cavTom(P.corpo, 0.62), 'fur'), mat(cavTom(P.corpo, 0.82), 'fur'), mat(P.corpo, 'fur')], W = 1.2; urPelo(R.coluna, [0, 0.0, -0.1], [0.2 * W, 0.215, 0.44], 260, M, { h: 0.1, w: 0.04, baixo: 0.42, rumo: [0, -1, -0.45], fora: u => u.y > -0.28, erica: 0.25 }); urPelo(R.peito, [0, -0.05, 0.02], [0.17 * W, 0.17, 0.16], 120, M, { h: 0.1, w: 0.04, baixo: 0.4, rumo: [0, -1, 0.1], fora: u => u.z < 0.15 || u.y > 0.35, erica: 0.25, semente: 2 });
  { const G = R.tronco.filter(q => q[0] < -0.3), a = G.reduce((u, v) => v[2] > u[2] ? v : u); urPelo(R.coluna, [0, a[1], a[0] + 0.02], [a[2] * 0.985, a[3] * 0.985, 0.25], 300, M, { h: 0.075, w: 0.034, baixo: 0.42, rumo: [0, -0.75, -0.7], fora: u => u.z > 0.55, erica: 0.1, semente: 6 }); }
  { const hd = R.cab.children[0]; urPelo(hd, [0, -0.045, 0.06], [0.045, 0.045, 0.12], 60, M, { h: 0.06, w: 0.025, baixo: 0.42, rumo: [0, -1, -0.3], fora: u => u.y > -0.25, erica: 0.3, semente: 4 }); const v = mat(C.cinto, 'cloth'); for (let i = 0; i < 7; i++) { const q = new THREE.Mesh(coneG(0.011, 0.11, 6), v); q.position.set((i - 3) * 0.008, -0.13 - 0.004 * Math.abs(i - 3), 0.06); q.rotation.x = Math.PI; q.rotation.z = (i - 3) * 0.06; hd.add(q); } hd.add(mesh(sphG(0.016), mat('#b8923e', 'metal'), 0, -0.075, 0.06)); }   /* pelo do queixo e a borla da cabeçada */
  R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); return R; }

/* ---------- poses a cavalo. A = { k: mira | gira | lanca | puxa | uivo, f, tw } ---------- */
function epPoe(R, anim, t, A) {
  const k = A && A.k, tiro = k === 'mira', P = tiro ? { dir: 0, walk: -1, act: { k: 'bowdraw', f: [2, 6, 10][A.f | 0] } } : { dir: 0, walk: -1 }, Q = buildPose('archer', P), corre = anim === 'galope' || anim === 'disparada', set = (o, x, y, z) => o.rotation.set(x, y, z, 'XZY'); let tr = 0, cab = 0, lean = 0.06 + (corre ? 0.2 : 0), pesc = 0;
  if (!tiro) { Q.pull = 0; Q.tw = 0; Q.aA = [0.62, 0.22, 0.95]; Q.aB = [0.6, 0.12, 1.05]; if (corre) { const s = Math.sin(t * 1.7 * Math.PI * 2); Q.aA = [0.7 + 0.1 * s, 0.32, 0.8]; Q.aB = [0.75 + 0.12 * s, 0.1, 0.85]; } }
  const tw = A ? A.tw || 0 : 0, lim = (v, m) => Math.max(-m, Math.min(m, v)), u = A ? (A.f || 0) / 8 * Math.PI * 2 : 0;
  if (k === 'gira') { Q.aA = [2.78 + 0.2 * Math.cos(u), 0.3 + 0.24 * Math.sin(u), 0.3]; tr = lim(tw, 0.8); cab = lim(tw - tr, 1.1); lean = 0.02; }
  else if (k === 'lanca') { const s = Math.min(1, (A.f || 0) / 4), z = s * s * (3 - 2 * s); Q.aA = [2.95 - 1.45 * z, 0.3 - 0.2 * z, 0.35 * (1 - z)]; tr = lim(tw, 1.8); cab = lim(tw - tr, 1); lean = 0.05 + 0.3 * z; }
  else if (k === 'puxa') { Q.aA = [1.15 + 0.06 * Math.sin(u), 0.75, 0.12]; tr = -1.25; cab = -0.75 + 0.1 * Math.sin(u); lean = corre ? 0.26 : 0.1; }
  else if (k === 'uivo') { Q.aA = [2.9, 0.25, 0.1]; lean = -0.12; pesc = -0.2; }
  if (tiro) { const q = Q.tw || 0, a = tw + q, b = a > 0 ? a - Math.PI * 2 : a + Math.PI * 2, tt = Math.abs(b) < Math.abs(a) ? b : a, t1 = lim(tt, 2.6); tr = t1 - q; cab = lim(tt - q - t1, 1.15); }
  if (R.weapon) R.weapon.obj.visible = true; applyPose(R, Q, P, 0); const laco = k === 'gira' || k === 'lanca' || k === 'puxa'; if (R.weapon) R.weapon.obj.visible = !laco; R.epArcoG.visible = laco; R.epSabre.visible = false; R.epCabo.visible = true; R.epSaia.visible = false; for (const g of R.epCoxa) g.visible = true;
  if (tiro) { set(R.spine, lean * 0.3, tr + (Q.tw || 0), 0); set(R.head, -lean * 0.3, cab, 0); } else { set(R.spine, lean, tr, 0); set(R.head, -lean * 0.7 + pesc, cab, 0); }
  const sobe = anim === 'trote' ? Math.abs(Math.sin(t * Math.PI * 2 * 1.45)) * 0.06 : corre ? 0.05 + 0.04 * Math.sin(t * 1.7 * Math.PI * 2) : 0;
  for (const [L, s] of [[R.LA, -1], [R.LB, 1]]) { set(L.hp, -CVR.coxa - 0.25 + sobe, 0, s * CVR.abre); L.kn.rotation.x = CVR.joelho + 0.35 - sobe * 0.5; L.ft.rotation.x = CVR.coxa - CVR.joelho - 0.1 + CVR.pe; }   /* estribo curto: joelhos altos */
  return sobe * 0.4;
}
const EP_MAO = {};   /* onde ficou a mão da corda em cada desenho, para a corda começar nela */
/* cavaleiro montado. A: null ou { k, f, fd (para onde olha, 0 a 7) } */
function epSpriteCav(c, laco, anim, fr, dir, A, lost) {
  if (typeof scen3 !== 'function' || !S3.ok) return null; const ch = 'ep|' + c + '|' + (laco ? 1 : 0) + '|' + anim + '|' + fr + '|' + dir + '|' + (A ? A.k + A.f + '.' + (A.fd ?? '') : '') + '|' + (lost | 0);
  const s = scen3(ch, () => { const H = epPoneiRig(c), R = epRig(c), t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (CAV.andaduras[anim].hz || 1), g = new THREE.Group(); let tw = 0; if (A && A.fd != null) { tw = cavAngDir(A.fd) - cavAngDir(dir); while (tw > Math.PI) tw -= Math.PI * 2; while (tw <= -Math.PI) tw += Math.PI * 2; }
    H.root.rotation.set(0, 0, 0); H.root.position.set(0, 0, 0); cavPose(H, anim, t); g.add(H.root); if (H.epQ && H.epQ !== R.root && H.epQ.parent) H.epQ.parent.remove(H.epQ); H.epQ = R.root; const sobe = epPoe(R, anim, t, A ? { k: A.k, f: A.f, tw } : null); R.epRolo.visible = !!laco && !(A && /gira|lanca|puxa/.test(A.k)); if (typeof applyLost === 'function') applyLost(R, lost || 0); cavRiderPoe(H, R.epE, sobe); g.rotation.y = cavAngDir(dir); const out = new THREE.Group(); out.add(g); out.updateMatrixWorld(true);
    const m = R.A.hand.getWorldPosition(new THREE.Vector3()); EP_MAO[ch] = [(m.x - m.z) * 32, (m.x + m.z) * 16 - m.y * HV];
    if (A && A.k === 'gira') { const u = A.f / 8 * Math.PI * 2, K = CV_K, r = 0.62 * K, cx = m.x + Math.cos(u) * 0.16 * K, cz = m.z + Math.sin(u) * 0.16 * K, cy = m.y + 0.42 * K, L = [], cor = mat(EP_CORDA, 'cloth'); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; L.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + 0.17 * K * Math.cos(a - u) + 0.03 * K * Math.sin(a * 3 + u), cz + Math.sin(a) * r)); }
      epTubo(out, L, 0.024 * K, cor, 60, true); const n = L[Math.round(((u + Math.PI) % (Math.PI * 2)) / (Math.PI * 2) * 18) % 18]; epTubo(out, [m, new THREE.Vector3((m.x + n.x) / 2, (m.y + n.y) / 2 - 0.03 * K, (m.z + n.z) / 2), n], 0.024 * K, cor, 12); const no = new THREE.Mesh(new THREE.SphereGeometry(0.04 * K, 8, 6), cor); no.position.copy(n); out.add(no); }
    return out; });
  if (s) s.epK = ch; return s; }
/* pônei sozinho: solto, ou tropeçando (q de 0 a 1) */
function epSpritePonei(c, anim, fr, dir, tomba) { if (typeof scen3 !== 'function' || !S3.ok) return null; return scen3('epo|' + c + '|' + (tomba ? 'q' : anim) + '|' + fr + '|' + dir, () => { const H = epPoneiRig(c), g = new THREE.Group(), R = _rigs.get('epr' + c); if (R && R.root.parent) R.root.parent.remove(R.root); H.root.rotation.set(0, 0, 0); H.root.position.set(0, 0, 0); if (tomba) { cavPose(H, 'galope', 0.3); cavQueda(H, 1.0 * fr / 10, { perna: 0, vel: 3 }); } else cavPose(H, anim, anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (CAV.andaduras[anim].hz || 1)); g.add(H.root); g.rotation.y = cavAngDir(dir); const o = new THREE.Group(); o.add(g); return o; }); }

/* ---------- a pé ---------- */
const epMix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + ((b[i] || 0) - v) * k) : a + (b - a) * k, epSua = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const EP_SOLTO = { tl: 0.1, tw: 0.1, ht: 0.15, hw: 0.3, aA: [0.5, 1.15, 0.5], aB: [1.9, 0.9, 0.6], lA: [0.35, -0.55, 0, -0.12], lB: [-0.1, -0.3, 0, 0.2] };
/* q de 0 a 1. cai: voa da sela, bate de lado, rola e se levanta; mcai: a mesma queda e fica; morre: os joelhos cedem e ele tomba */
function epPoseChao(k, q) { const Q = Object.assign(buildPose('knight', { dir: 0, walk: -1 }), { nowp: 0 }), ar = { tl: -0.25, tw: 0.35, ht: -0.35, hw: -0.3, aA: [2.2, 0.9, 0.4], aB: [1.4, 1.2, 0.5], lA: [0.9, -0.9, 0, -0.3], lB: [0.3, -0.5, 0, 0.35] }; let alt = 0, rol = 0, inc = 0;
  const poe = (a, b, u) => { for (const n in EP_SOLTO) Q[n] = epMix(a[n], b[n], u); };
  if (k === 'morre') { const joe = { tl: 0.35, tw: -0.1, ht: 0.35, hw: 0, aA: [0.3, 0.25, 0.3], aB: [0.25, 0.3, 0.3], lA: [0.55, -1.75, 0, -0.1], lB: [0.35, -1.6, 0, 0.12] }, pe = { tl: 0.05, tw: 0.1, ht: -0.1, hw: 0, aA: [0.5, 0.3, 0.6], aB: [0.6, 0.35, 0.8], lA: [0.05, -0.1, 0, 0], lB: [-0.05, -0.1, 0, 0] }; if (q < 0.4) poe(pe, joe, epSua(q, 0, 0.4)); else poe(joe, EP_SOLTO, epSua(q, 0.4, 0.85)); rol = 1.5 * epSua(q, 0.38, 0.82); return { Q, alt, rol, inc }; }
  const F = k === 'cai' ? 0.3 : 0.42; alt = 1.0 * (1 - Math.pow(Math.min(1, q / F), 2)); rol = 1.5 * epSua(q, 0.0, F * 1.05); poe(ar, EP_SOLTO, epSua(q, F * 0.7, F * 1.5)); if (q > F && q < F + 0.18) alt = 0.09 * Math.sin((q - F) / 0.18 * Math.PI);
  if (k === 'cai' && q > 0.56) { const joe = { tl: 0.6, tw: 0.2, ht: -0.15, hw: 0, aA: [0.75, 0.3, 0.2], aB: [1.15, 0.15, 0.9], lA: [1.45, -1.75, 0, 0], lB: [0.05, -1.5, 0, 0] }, pe = { tl: 0.12, tw: 0, ht: 0, hw: 0, aA: [0.35, 0.3, 0.75], aB: [0.35, 0.3, 0.8], lA: [0.25, -0.25, 0, 0], lB: [-0.2, -0.25, 0, 0] }; const a = epSua(q, 0.56, 0.78); if (q < 0.8) poe(EP_SOLTO, joe, a); else poe(joe, pe, epSua(q, 0.8, 1)); rol = 1.5 * (1 - a); }
  return { Q, alt, rol, inc }; }
function epSpritePe(c, laco, f, atk, dir, hurt, ak, lost) {
  const chao = /^ep_(cai|mcai|morre)$/.test(ak || ''), mira = ak === 'ep_mirape'; if (!chao && !mira) { if (hurt >= 0) { f = -1; atk = -1; ak = null; } else if (atk >= 0) f = -1; } else { f = -1; hurt = -1; }
  return cache3('m3|estepe|' + c + '|' + (laco ? 1 : 0) + '|' + f + '|' + atk + '|' + dir + '|' + hurt + '|' + (ak || '') + '|' + (lost | 0), () => {
    const R = epRig(c); if (R.root.parent) R.root.parent.remove(R.root); R.root.scale.setScalar(1); R.root.position.set(0, 0, 0); R.root.rotation.set(0, 0, 0); let Q, alt = 0, rol = 0, P;
    if (chao) { const q = epPoseChao(ak.slice(3), Math.max(0, atk) / (ak === 'ep_cai' ? 14 : 11)); Q = q.Q; alt = q.alt; rol = q.rol; P = { dir: 0, walk: -1 }; }
    else if (mira) { P = { dir: 0, walk: -1, act: { k: 'bowdraw', f: Math.min(10, Math.max(0, atk)) } }; Q = buildPose('archer', P); Q.lA = [-0.28, -0.12, 0, -0.1]; Q.lB = [0.32, -0.25, 0, 0.12]; }
    else { P = { dir: 0, walk: hurt >= 0 ? -1 : f >= 0 ? Math.round(f * 1.5) % 12 : -1, act: hurt >= 0 ? { k: 'hurt', f: hurt } : ak ? { k: ak, f: Math.max(0, atk) } : atk >= 0 ? { k: 'swing', f: Math.min(11, Math.round(atk * 1.5)) } : null }; Q = buildPose('knight', P); if (!P.act) { Q.aA = [0.3 + (f >= 0 ? 0.25 * Math.sin(f / 8 * Math.PI * 2) : 0), 0.28, 0.85]; Q.wp = 1.75; } }
    if (R.weapon) R.weapon.obj.visible = true; applyPose(R, Q, P, f >= 0 ? f / 8 * Math.PI * 2 : 0); const sab = !mira && ak !== 'ep_mcai'; if (R.weapon) R.weapon.obj.visible = mira || (ak === 'ep_mcai' && atk < 4); R.epArcoG.visible = !mira && ak !== 'ep_mcai'; R.epSabre.visible = sab && !(ak === 'ep_cai' && atk < 9); R.epCabo.visible = !R.epSabre.visible; if (sab) R.epSabre.rotation.x = -((chao ? 1.2 : Q.wp || 0) - (Q.aA[0] + Q.aA[2])); R.epRolo.visible = !!laco; R.epSaia.visible = true; [Q.lA, Q.lB].forEach((l, i) => { R.epCoxa[i].visible = Math.abs(l[0]) > 0.2; }); R.epCoxa[2].visible = false; if (typeof applyLost === 'function') applyLost(R, lost || 0);
    const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a)), g = new THREE.Group(); g.add(R.root); R.root.rotation.set(0, 0, rol); g.rotation.y = yaw; g.updateMatrixWorld(true); let y = Infinity; const v = new THREE.Vector3(), T1 = [[R.LA.ft, 0.035], [R.LB.ft, 0.035], [R.LA.kn, 0.08], [R.LB.kn, 0.08]]; if (rol) T1.push([R.A.hand, 0.05], [R.B.hand, 0.05], [R.A.el, 0.06], [R.B.el, 0.06], [R.A.sh, 0.09], [R.B.sh, 0.09], [R.head, 0.13], [R.LA.hp, 0.13], [R.LB.hp, 0.13]); for (const [o, r] of T1) y = Math.min(y, o.getWorldPosition(v).y - r); g.position.y = -y + alt; if (rol) { R.hips.getWorldPosition(v); g.position.x = -v.x * Math.min(1, rol); g.position.z = -v.z * Math.min(1, rol); }
    const s = fotoLarga(g, 104, 84, 34); g.remove(R.root); return s; }, 'm|estepe' + c + dir, null); }

if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.epP = {}; G.epLac = {}; G.epPon = []; G.epV = {};
  const outro = ctx => !ctx || !ctx.beginPath || (typeof AGUA_ENT !== 'undefined' && ctx.canvas === AGUA_ENT) || (typeof TPL_ENT !== 'undefined' && ctx.canvas === TPL_ENT), CY = Math.cos(Math.PI / 6) * U, varia = (id, fl) => { const V = G.epV[id] || (G.epV[id] = { c: (id | 0) % 3, l: 0, mt: 0 }); if (fl != null) { V.c = Math.min(2, (fl >> 22) & 3); V.l = fl & EP_LACO ? 1 : 0; V.mt = fl & EP_MONT ? 1 : 0; } return V; };
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'estepes.modelo', function (next, type, f, atk, dir, hurt = -1, ak = null, lost = 0) { if (type !== 'estepe') return next(type, f, atk, dir, hurt, ak, lost); if (!_rigs.get('mon:estepe')) { const Q = buildHumanoid(epVisual(0), { scale: 1 }); epEnfeita(Q, 0); for (const g of Q.epCoxa) g.visible = false; if (Q.weapon) Q.weapon.obj.visible = false; Q.epRolo.visible = false; _rigs.set('mon:estepe', Q); }   /* boneco para quem arrasta ou derruba o corpo */
    const V = G._epV || { c: 0, l: 0 }; return epSpritePe(V.c, V.l, f, atk, dir, hurt, ak, lost); }, 46292);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'estepes.progEvent', function (next, m, now) {
    if (m.t === 'epp') { const a = G.epP[m.id]; if (!m.f) { delete G.epP[m.id]; const L = G.epLac[m.m]; if (L) L.fim = now; return true; } if (a && a.f === m.f) { a.vt = now; if (Math.abs(now - a.t0 - m.ms) > 400) a.t0 = now - m.ms; return true; } G.epP[m.id] = { f: m.f, t0: now - (m.ms || 0), m: m.m, vt: now, tr: a ? a.tr : [], d: a ? a.d : null }; delete G.epLac[m.m]; return true; }
    if (m.t === 'epl') { G.epLac[m.id] = { x: m.x, y: m.y, ms: m.ms, t0: now }; return true; }
    if (m.t === 'epo') { const L = m.p || []; if (L.length < 2) return true; const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + dist(L[i][0], L[i][1], L[i - 1][0], L[i - 1][1])); G.epPon.push({ c: Math.min(2, m.c | 0), p: L, D, q: m.q, h: m.h, t0: now }); if (G.epPon.length > 8) G.epPon.shift(); return true; }
    if (m.t === 'epc') { const e = G.players[m.id] || (G.me && G.me.id === m.id ? G.me : null), T = G.epP[m.id]; if (T) T.cor = now; if (e && typeof spawnPart === 'function') { const p = iso(e.rx, e.ry); for (let i = 0; i < 5; i++) spawnPart('dust', p.sx + (Math.random() - 0.5) * 12, p.sy - 8); } return true; }
    return next(m, now); }, 46293);
  /* ---------- a corda ---------- */
  const corda = (ctx, x0, y0, x1, y1, bar, lw) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bar; ctx.lineCap = 'round'; for (const [c, w, d] of [['rgba(44,28,12,0.9)', lw + 1.1, 0], [EP_CORDA, lw, 0], ['rgba(255,240,205,0.6)', lw * 0.45, 1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(d ? [2.2, 2.4] : []); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); } ctx.setLineDash([]); };
  const argola = (ctx, x, y, rx, ry, lw) => { for (const [c, w] of [['rgba(44,28,12,0.9)', lw + 1.1], [EP_CORDA, lw]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); ctx.stroke(); } };
  const mao = e => { const p = iso(e.rx, e.ry), M = e._epMao; return M ? [p.sx + M[0], p.sy + M[1]] : [p.sx, p.sy - 44]; };
  /* ---------- montado ---------- */
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'estepes.montado', function (next, ctx, e, sx, sy, now) {
    if (!e || e.type !== 'estepe' || !R3.ok || FALLS['m' + e.id]) return next(ctx, e, sx, sy, now); const V = varia(e.id, e.dieAt ? null : e.flags || 0); if (e.dieAt) return;
    if (!V.mt) { if (outro(ctx)) return next(ctx, e, sx, sy, now); G._epV = V; e._epS = null; try { return next(ctx, e, sx, sy, now); } finally { G._epV = null; } }
    if (outro(ctx)) return; const dir = ((e.flags || 0) >> 25) & 7, gf = e.gf | 0, tP = now - (e.gfT0 || now), olha = e.srvDir != null ? e.srvDir : null;
    /* a andadura sai da velocidade medida na tela */
    const Q = e._epQ || (e._epQ = { x: e.rx, y: e.ry, t: now, v: 0, ph: 0, tt: now }); if (now - Q.t > 90) { const v = Math.hypot(e.rx - Q.x, e.ry - Q.y) / ((now - Q.t) / 1000); if (v < 12) Q.v += (v - Q.v) * 0.45; Q.x = e.rx; Q.y = e.ry; Q.t = now; }
    const anim = Q.v > 2.9 ? 'galope' : Q.v > 1.7 ? 'trote' : Q.v > 0.25 ? 'passo' : 'parado', dt = Math.min(0.1, (now - Q.tt) / 1000); Q.tt = now; Q.ph += dt * (anim === 'parado' ? 0.25 : (CAV.andaduras[anim].hz || 1) * Math.max(0.75, Math.min(1.3, Q.v / (CAV.andaduras[anim].vel || 1) + 0.1))); let fr = Math.floor(Q.ph * CV_FR[anim]) % CV_FR[anim], A = null;
    if (gf === 1) { A = { k: 'mira', f: tP < 200 ? 0 : tP < 430 ? 1 : 2, fd: olha }; if (anim !== 'parado') fr = fr & ~1; } else if (gf === 2) A = { k: 'gira', f: Math.floor(tP / 65) % 8, fd: olha }; else if (gf === 3) A = { k: 'lanca', f: Math.min(4, Math.floor(tP / 60)), fd: olha }; else if (gf === 4) A = { k: 'puxa', f: (fr & 3) * 2 }; else if (e.anim && e.anim.a === 'atk_uivo' && now - e.anim.t0 < 600) A = { k: 'uivo', f: 0 };
    if (gf === 2 && anim !== 'parado') fr = A.f; if (anim === 'parado' && A) fr = 0;
    const solta = gf === 0 && Q.gf === 1 ? now : Q.sol; Q.sol = solta; if (gf) Q.fd = olha; Q.gf = gf; if (!A && Q.sol && now - Q.sol < 260 && Q.fd != null) A = { k: 'mira', f: 0, fd: Q.fd };   /* a flecha saiu: o braço ainda volta */
    const s = epSpriteCav(V.c, V.l, anim, fr, dir, A, e.lost || 0) || (Q.s && Q.sd === dir ? Q.s : null) || epSpriteCav(V.c, V.l, 'galope', 0, dir, null, 0) || Q.s; if (!s) return; Q.s = s; Q.sd = dir; e._epMao = EP_MAO[s.epK]; const kb = knockOf(e, now); sx += kb.x; sy += kb.y; ctx.imageSmoothingEnabled = true;
    { const a = dir * Math.PI / 4, x = Math.sin(a) * 13, y = Math.cos(a) * 6.5; softDab(ctx, sx + x, sy + y, 19, '#000000', 0.26); softDab(ctx, sx, sy, 22, '#000000', 0.3); softDab(ctx, sx - x, sy - y, 19, '#000000', 0.26); }
    const ch = typeof charOf === 'function' ? charOf(e.id, now) : 0; if (ch > 0.02) { ctx.save(); ctx.filter = charFilter(ch); } pblit(ctx, s, sx, sy); if (ch > 0.02) ctx.restore(); if (e.hitAt && now - e.hitAt < 110) pblit(ctx, whiteOf(s, 'w' + s.epK), sx, sy, 0.6);
    if (anim === 'galope' && Math.random() < 0.3 && typeof spawnPart === 'function') spawnPart('dust', sx - G.view.ox - Math.sin(dir * Math.PI / 4) * 16 + (Math.random() - 0.5) * 12, sy - G.view.oy - Math.cos(dir * Math.PI / 4) * 8);
    if (e.flags & 2) for (let k = 0; k < 3; k++) { const a = now / 180 + k * 2.1; dab(ctx, sx + Math.cos(a) * 12, sy - 88 + Math.sin(a) * 4, 2, 2, '#f0d040'); } }, 46294);
  /* ---------- quem foi laçado ---------- */
  function epDesPreso(ctx, e, T, sx, sy, now) {
    const el = now - T.t0, r = G.monsters[T.m], p0 = iso(e.rx, e.ry); if (T.f < 3 && r) T.d = dirFromVec(r.rx - e.rx, r.ry - e.ry, T.d ?? e.dir ?? 0); const d = T.d ?? 0; ctx.save(); ctx.imageSmoothingEnabled = true; let s;
    { const L = T.tr, u = L[L.length - 1]; if (T.f === 2 && (!u || Math.hypot(u[0] - e.rx, u[1] - e.ry) > 0.25)) { L.push([e.rx, e.ry, now]); if (L.length > 34) L.shift(); } if (L.length > 1) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 1; i < L.length; i++) { const a = Math.max(0, 1 - (now - L[i][2]) / 4500) * 0.32; if (!(a > 0.01)) continue; const q0 = iso(L[i - 1][0], L[i - 1][1]), q1 = iso(L[i][0], L[i][1]); ctx.strokeStyle = 'rgba(58,40,22,' + a.toFixed(2) + ')'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(sx + q0.sx - p0.sx, sy + q0.sy - p0.sy); ctx.lineTo(sx + q1.sx - p0.sx, sy + q1.sy - p0.sy); ctx.stroke(); } } }   /* o sulco na terra */
    if (T.f === 1) { if (el < 230) { s = kpHeroi(e, 1, 0, d, 0, '', now); softDab(ctx, sx, sy, 15, '#000000', 0.3); const k = el / 230; ctx.translate(sx, sy); ctx.rotate((d >= 1 && d <= 3 ? 1 : d >= 5 ? -1 : 0) * 0.6 * k * k); pblit(ctx, s, 0, 0); } else { const k = Math.min(1, (el - 230) / 120); s = kpHeroi(e, 2, 0, d, 0, '', now); softDab(ctx, sx, sy, 17, '#000000', 0.3); pblit(ctx, s, sx, sy - 5 * (1 - k)); if (!T.po && k >= 1) { T.po = 1; for (let i = 0; i < 7; i++) spawnPart('dust', sx - G.view.ox + (Math.random() - 0.5) * 26, sy - G.view.oy - 2); } } }
    else if (T.f === 2) { const k = Math.floor(now / 100) % 6, tr = 1.1 * Math.sin(now / 43) + 0.7 * Math.sin(now / 71); s = kpHeroi(e, 2, k, d, 0, '', now); softDab(ctx, sx, sy, 17, '#000000', 0.32); pblit(ctx, s, sx, sy - Math.max(0, tr)); if (Math.random() < 0.55) spawnPart('dust', sx - G.view.ox + (Math.random() - 0.5) * 24, sy - G.view.oy + 2); }
    else { s = kpHeroi(e, 4, 0, d, 0, '', now); softDab(ctx, sx, sy, 17, '#000000', 0.32); pblit(ctx, s, sx, sy); }
    ctx.restore(); if (s && e.hitAt && now - e.hitAt < 110 && T.f === 2) pblit(ctx, whiteOf(s, 'weph|' + e.id + Math.floor(e.hitAt)), sx, sy, 0.4); e._spr = null; }
  if (typeof drawHeroEntity === 'function') Nae.gancho('drawHeroEntity', 'estepes.preso', function (next, ctx, e, sx, sy, now) { const T = e && G.epP[e.id]; if (T && R3.ok && e.visible !== false && typeof kpHeroi === 'function') { if (now - T.vt > (T.f === 4 ? 9000 : 5000)) delete G.epP[e.id]; else { if (outro(ctx)) return; try { return epDesPreso(ctx, e, T, sx, sy, now); } catch (er) { if (!G.epErr) { G.epErr = 1; console.warn('estepes', er); } delete G.epP[e.id]; } } } return next(ctx, e, sx, sy, now); }, 146240);
  /* cordas, laço no ar e pôneis soltos */
  const naTela = (items, d, x, y, fn) => items.push({ d, k: 0, x: Math.round(x), y: Math.round(y), sx: 0, sy: 0, fig: ctx => { if (outro(ctx)) return; ctx.save(); try { fn(ctx); } finally { ctx.restore(); } } });
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'estepes.corda', function (next, items, ox, oy) { next(items, ox, oy); const now = performance.now();
    for (const id in G.epP) { const T = G.epP[id], e = G.me && String(G.me.id ?? G.myId) === String(id) ? G.me : G.players[id], r = G.monsters[T.m]; if (T.f > 2 || !e || !r || r.dieAt || e.rx == null) continue; naTela(items, Math.max(e.rx + e.ry, r.rx + r.ry) + 0.06, e.rx, e.ry, ctx => { const h = mao(r), p = iso(e.rx, e.ry), el = now - T.t0, em = T.f === 1 ? Math.max(0, 1 - el / 260) : 0, dx = Math.sin((T.d || 0) * Math.PI / 4), dy = Math.cos((T.d || 0) * Math.PI / 4) * 0.5, px = p.sx + ox + dx * 4.5 * (1 - em), py = p.sy + oy + (dy * 7.2 - 12.2) * (1 - em) - 28 * em /* o peito, no desenho do herói deitado */, ry = 4.5 - 0.9 * Math.abs(dx), gx = Math.atan2(dy, dx) * (1 - em), tr = T.f === 2 ? 0.6 * Math.sin(now / 24) : 0; ctx.save(); ctx.translate(px, py); ctx.rotate(gx); if (em > 0.02) argola(ctx, 0, 0, 1.6 + 5.6 * em, ry - 0.4 * em, 1.4); else for (const [cr, w] of [['rgba(44,28,12,0.9)', 2.9], [EP_CORDA, 1.8]]) { ctx.strokeStyle = cr; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, 1.6, ry, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); } ctx.restore(); corda(ctx, h[0] + ox, h[1] + oy, px + 1.6 * dx, py + 1.6 * dy, 3 + 10 * em + tr, 1.5); if (T.cor && now - T.cor < 160) { ctx.fillStyle = 'rgba(255,246,214,0.9)'; const c = [px + (h[0] + ox - px) * 0.25, py + (h[1] + oy - py) * 0.25]; for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(a) * 6, c[1] + Math.sin(a) * 6); ctx.lineTo(c[0] + Math.cos(a + 0.5) * 1.2, c[1] + Math.sin(a + 0.5) * 1.2); ctx.lineTo(c[0] + Math.cos(a - 0.5) * 1.2, c[1] + Math.sin(a - 0.5) * 1.2); ctx.fill(); } } }); }
    for (const id in G.epLac) { const L = G.epLac[id], r = G.monsters[id], el = now - L.t0, volta = 560; if (!r || r.dieAt || el > L.ms + 120 + volta || !((r.gf | 0) === 3 || el < L.ms)) { delete G.epLac[id]; continue; } naTela(items, Math.max(L.x + L.y, r.rx + r.ry) + 0.05, L.x, L.y, ctx => { const h = mao(r), a = iso(L.x, L.y), k = Math.min(1, el / L.ms), v = Math.max(0, Math.min(1, (el - L.ms - 120) / volta)), q = k < 1 ? k : 1 - v, x = h[0] + (a.sx - h[0]) * q + ox, y = h[1] + (a.sy - h[1]) * q - (k < 1 ? 20 * Math.sin(k * Math.PI) : 0) + oy, ab = k < 1 ? 0.45 + 0.55 * Math.min(1, k * 1.6) : 1 - 0.7 * v; argola(ctx, x, y, 17 * ab, (k < 1 ? 7 + 3 * Math.cos(k * 5) : 8) * ab, 1.5); corda(ctx, h[0] + ox, h[1] + oy, x, y - 4 * ab, k < 1 ? 12 * (1 - k) + 4 : 10 * (1 - v), 1.5); }); }
    for (let i = G.epPon.length - 1; i >= 0; i--) { const P = G.epPon[i], el = now - P.t0, tomba = P.q ? 1150 : 0, tot = P.D[P.D.length - 1], t = Math.max(0, el - tomba) / 1000, dd = ESTE.ponei.vel * (t - 0.35 * (1 - Math.exp(-t / 0.35))); if (dd >= tot) { G.epPon.splice(i, 1); continue; } let n = 0; while (n < P.D.length - 2 && P.D[n + 1] < dd) n++; const k = (dd - P.D[n]) / ((P.D[n + 1] - P.D[n]) || 1), a = P.p[n], b = P.p[n + 1], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, dir = el < tomba ? epDir8(P.h) : epDir8(Math.atan2(b[1] - a[1], b[0] - a[0])), al = Math.min(1, (tot - dd) / 3);
      const s = el < tomba ? epSpritePonei(P.c, '', el < 650 ? Math.floor(el / 650 * 7) : Math.max(0, 7 - Math.floor((el - 650) / 500 * 7)), dir, 1) : epSpritePonei(P.c, 'galope', Math.floor(el / 1000 * 1.7 * 8) % 8, dir), S1 = s || P.s; if (s) P.s = s; if (!S1) continue; const q = iso(x, y); naTela(items, x + y, x, y, ctx => { softDab(ctx, q.sx + ox, q.sy + oy, 25, '#000000', 0.32 * al); ctx.imageSmoothingEnabled = true; pblit(ctx, S1, q.sx + ox, q.sy + oy, al); }); if (el > tomba && Math.random() < 0.25 && typeof spawnPart === 'function') spawnPart('dust', q.sx + (Math.random() - 0.5) * 16, q.sy); } }, 46295);
  if (typeof drawStuck === 'function') Nae.gancho('drawStuck', 'estepes.flechas', function (next, ctx, e, sx, sy, now, ld) { const T = e && e.cls && e.id != null && G.epP[e.id]; return next(ctx, e, sx, sy, now, T && ld == null && (T.f > 1 || now - T.t0 > 230) ? T.d ?? 0 : ld); }, 46299);   /* arrastado, as flechas espetadas acompanham o corpo deitado */
  if (typeof drawGripBar === 'function') Nae.gancho('drawGripBar', 'estepes.barra', function (next, ctx, now) { const me = G.me, T = me && G.epP[me.id ?? G.myId]; if (T && T.f === 4) return; return next(ctx, now); }, 46296);
  /* a morte: montado, cai da sela e fica; a pé, os joelhos cedem */
  if (typeof startFall === 'function') Nae.gancho('startFall', 'estepes.morte', function (next, o) { if (!o || o.type !== 'estepe' || o.hero || !R3.ok) return next(o); if (FALLS[o.key]) return FALLS[o.key]; const V = varia(String(o.key).replace(/^k?m/, '')); return FALLS[o.key] = Object.assign({}, o, { t0: performance.now(), force: 1, ox: 0, oy: 0, done: false, staged: true, stand: null, ep: { c: V.c, l: V.l, mt: V.mt } }); }, 46297);
  if (typeof fallSprite === 'function') Nae.gancho('fallSprite', 'estepes.morte', function (next, f, now) { if (!f || !f.ep) return next(f, now); if (f.done) return f.final; const el = f.fromCorpse ? 1e9 : now - f.t0, q = Math.min(11, Math.floor(el / 900 * 12)), s = epSpritePe(f.ep.c, f.ep.l, -1, q, (f.dir | 0) % 8, -1, f.ep.mt ? 'ep_mcai' : 'ep_morre', f.lost || 0); if (q >= 11) { f.final = s; f.done = true; } return s; }, 46298);
}
