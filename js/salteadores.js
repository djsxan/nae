/* ============================================================
   SALTEADORES (v1.418.0) — redesenho dos monstros, Anel 1 (terceira criatura).
   Pelotão de 3 a 5 (sorteado em BANDO.zonas, js/bandos.js; o bando leva B.salt = 1): um LÍDER (saltlider), um SALTEADOR DE
   ESCUDO (saltesc), um BESTEIRO (besteiro) e de 0 a 2 salteadores comuns (bandit). Nada de aviso no chão nem texto sobre
   eles: o jogador lê o perigo só pelo corpo.
   · EMBOSCADA: de dia o pelotão sem alvo fica parado e agachado no lugar onde nasceu (stLugar procura a beira de uma
     estrada com árvore, oliveira, moita ou muro ao lado) e só ataca quem chega a SALT.emb.ve casas. À noite rondam.
   · FORMAÇÃO: o de escudo avança primeiro; os comuns e o líder esperam um instante e entram pelos flancos (um de cada
     lado do de escudo); o besteiro fica a 5,5–8 casas.
   · BESTEIRO: levanta a besta e mira 0,8 s (fase 4), dispara um virote com tempo de voo (S.virotes; a mesma mensagem
     'arrow' das flechas, para o desenho). Esquiva, escudo e parede valem como para as flechas. De perto recua; encurralado, faca.
   · GARROTE (golpe mortal): com o herói de frente para outro do pelotão, um salteador comum sai da luta, dá a volta por
     fora correndo (fase 2), para atrás dele com a corda erguida por 1 s (fase 1) e, se o herói não virou, não esquivou
     nem se afastou, passa a corda no pescoço (fase 3): o herói é puxado de costas, não anda nem ataca, perde fôlego e
     morre em 3 s. Solta-se martelando ESPAÇO (a barra do agarrão) ou chutando; aliado ferindo o salteador solta na hora.
     Enquanto dura, os outros do pelotão param de golpear e o besteiro não atira. Não usam contra herói montado nem contra
     novato (nível 1 ou 2, ou com o contrato das ratazanas); o pelotão também não nasce a menos de 45 casas de um novato.
   · CORDA NA ESTRADA: o pelotão que achou estrada deixa dois nos dois lados dela (B.stCorda). Herói montado, a trote ou
     mais, que vai cruzar entre os dois: levantam a corda 0,9 s antes (fase 6, mensagem 'stcorda'); se cruzar ainda
     correndo, o cavalo cai e o cavaleiro voa para a frente. A passo, ou desviando, nada acontece.
   · LÍDER CAÍDO: cada sobrevivente se rende (fase 5: ajoelha, mãos para cima, sem arma; some depois de ~20 s sem ninguém
     por perto) ou foge.
   Fases na linha de estado (m.gp.f, 3 bits; ver gpBits em js/golpes.js):
     1 garrote erguido   2 contorno (sem pose: corre)   3 garrote aplicado   4 mira da besta   5 rendido   6 segurando a corda   7 emboscado
   Números em SALT.
   ============================================================ */
const SALT = {
  tipos: ['bandit', 'saltesc', 'besteiro', 'saltlider'], tique: 300,
  emb: { ve: 6, estrada: [2, 3, 4], busca: 14, tenta: 60, longe: 20, casa: 0.7 },
  form: { espera: 2500, escD: 2.4, longe: 3.4, flanco: 1.25, passo: 0.7, vel: 1.25 },
  best: { alc: 9, cad: 3000, mira: 800, trava: 150, v: 30, d: [5.5, 8], recua: 4.5, faca: 1.7, perto: 2.2, erro: 0.03, h: 1.25, pausa: 450, desiste: 14 },
  lider: { rende: 0.5, fogeMs: [6000, 9000], some: 20000, pertoR: 8, max: 60000, corre: 9000, longe: 22 },
  gar: { cd: [20000, 30000], cdFalha: 8000, primeiro: 3000, ocupado: 2.4, maxD: 7, volta: 6000, raio: 2.6, passo: 0.7, vel: 1.7, tras: 0.85, chega: 0.4, prep: 1000, alcance: 1.3,
    morte: 3000, esc: 8, cada: 100, chute: 50, folego: 110, puxa: 0.35, dist: 0.5, tonto: 1200, folhaR: 2.5 },
  corda: { cd: 15000, prep: 900, ve: 14, dura: 2500, voo: 3.2, alto: 46, dano: [8, 14], pata: [8, 12], posto: 5000, larg: 4, min: 2, depois: 60000 },
};
if (typeof ITEM_KG !== 'undefined') ITEM_KG.anel_sinete = 0.02;   /* o saque do líder (LOOT.anel_sinete, js/config.js); o mercador compra, como tudo */
const stE = t => SALT.tipos.includes(t);
const stCd = a => a[0] + Math.random() * (a[1] - a[0]);
function stB(m) { const B = m && m.bando && S.bandos && S.bandos[m.bando]; return B && B.salt ? B : null; }
function stFrente(p, x, y) { if (typeof dfFrente === 'function') return dfFrente(p, x, y); const [fx, fy] = dirVec(p.dir), dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy) || 1; return (fx * dx + fy * dy) / l >= -0.2; }
function stCob() { return SALT._cob || (SALT._cob = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.BUSH, O.ROCK, O.BOULDER, O.LOWWALL, O.WALL, O.FENCE, O.HAY, O.DEADTREE, O.RUBBLEBIG, O.CART])); }
function stVerde() { return SALT._verde || (SALT._verde = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.BUSH, O.TALLGRASS, O.FERN, O.WHEAT, O.REEDS, O.BERRY, O.COLHIDA])); }

/* ---------- nascimento: a beira da estrada e a corda ---------- */
/* leva o primeiro do pelotão (que acabou de nascer) para perto de uma estrada, de preferência com cobertura ao lado */
function stLugar(m) {
  const E = SALT.emb, RD = WORLD.rdir; if (!RD) return false;
  for (let q = 0; q < E.tenta; q++) {
    const x = Math.round(m.x + (Math.random() * 2 - 1) * E.busca), y = Math.round(m.y + (Math.random() * 2 - 1) * E.busca), i = y * MAP_W + x;
    if (x < 6 || y < 6 || x > MAP_W - 7 || y > MAP_H - 7 || RD[i] || zoneAt(x, y) !== m.zone || !REACH[i] || !monStand(x, y, null)) continue;
    let rua = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { for (const r of E.estrada) { const j = (y + dy * r) * MAP_W + x + dx * r; if (RD[j] && !inSafe(x + dx * r, y + dy * r)) { rua = [x + dx * r, y + dy * r, RD[j]]; break; } } if (rua) break; }
    if (!rua) continue;
    let cob = false; const C = stCob(); for (let b = -1; b <= 1 && !cob; b++) for (let a = -1; a <= 1; a++) if (C.has(WORLD.obj[(y + b) * MAP_W + x + a])) { cob = true; break; }
    if (!cob && q < E.tenta * 0.7) continue;   /* primeiro procura lugar com árvore, moita ou muro; no fim aceita a beira da estrada nua */
    let perto = false; for (const id in S.players) if (dist(x, y, S.players[id].x, S.players[id].y) < E.longe) { perto = true; break; }
    if (perto) continue;
    m.x = x; m.y = y; m.homeX = x; m.homeY = y; m.stRua = rua; return true;
  }
  return false;
}
/* os dois postos da corda: a primeira casa fora da estrada de cada lado */
function stPostos(rx, ry, rd) {
  const RD = WORLD.rdir, C = SALT.corda, px = rd === 2 ? 1 : 0, py = rd === 2 ? 0 : 1;
  for (const k of [0, 1, -1, 2, -2, 3, -3]) { const cx = rx + py * k, cy = ry + px * k, P = []; if (!RD[cy * MAP_W + cx]) continue;   /* se um dos lados está tomado (árvore, pedra), tenta umas casas adiante na mesma estrada */
    for (const s of [1, -1]) { let j = 1; while (j <= C.larg && RD[(cy + py * s * j) * MAP_W + cx + px * s * j]) j++; if (j > C.larg) break;
      const x = cx + px * s * j, y = cy + py * s * j; if (!canStand(x, y, 0, 0.3) || inSafe(x, y)) break; P.push([x, y]); }
    if (P.length === 2) return P; }
  return null;
}
/* o pelotão acabou de nascer: se o líder achou estrada, dois membros vão para os postos da corda */
function stArma(B, postos) {
  const L = S.monsters[B.lider], P = postos || (L && L.stRua ? stPostos(L.stRua[0], L.stRua[1], L.stRua[2]) : null); if (!P) return false;
  const V = bdVivos(B), ord = ['bandit', 'saltesc', 'saltlider'], H = V.filter(m => m.type !== 'besteiro').sort((a, b) => ord.indexOf(a.type) - ord.indexOf(b.type)).slice(0, 2); if (H.length < 2) return false;
  H.forEach((m, i) => { m.stPosto = i; m.x = P[i][0]; m.y = P[i][1]; m.homeX = m.x; m.homeY = m.y; m.path = null; m.wander = null; });
  B.stCorda = { a: P[0], b: P[1], ma: H[0].id, mb: H[1].id }; return true;
}

/* ---------- garrote ---------- */
function stSolta(p) { if (!p) return; const g = p.gar; p.gar = null; if (g) { p.gripBy = null; if (p.dragBy === 'm:' + g.m) p.dragBy = null; p.choked = false; p.esc = 0; sendStat(p); } }
/* o salteador larga o que estava fazendo (garrote, mira, corda) */
function stLarga(m, now, como) {
  const g = m.gp, B = stB(m); m.gp = null; if (!g) return;
  if (g.f === 3) { const p = S.players[g.id]; if (p && p.gar && p.gar.m === m.id) { stSolta(p); if (!p.downed && !p.gpMorto) tell(p, como === 'ferido' ? '🪢 O salteador foi ferido e largou a corda: você respira.' : como === 'lider' ? '🪢 O líder caiu e o salteador largou a corda.' : '🪢 Você se soltou do garrote!'); }
    m.stunUntil = Math.max(m.stunUntil || 0, now + SALT.gar.tonto); m.nextAtk = Math.max(m.nextAtk || 0, now + SALT.gar.tonto + 300); near(m.x, m.y, { t: 'anim', w: 'm', id: m.id, a: 'hurt', ms: 500 }); }
  if (g.f <= 3 && B && B.garId === m.id) { B.garId = null; B.garT = now + (g.f === 3 ? stCd(SALT.gar.cd) : SALT.gar.cdFalha); }
  m.nextAtk = Math.max(m.nextAtk || 0, now + 500);
}
function stFolhas(p, tx, ty) {
  const V = stVerde(), R = Math.ceil(SALT.gar.folhaR); let best = null, bd = SALT.gar.folhaR + 0.01;
  for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const x = Math.round(tx) + a, y = Math.round(ty) + b; if (!inBounds(x, y) || !V.has(WORLD.obj[y * MAP_W + x])) continue; const dq = Math.hypot(x - tx, y - ty); if (dq < bd) { bd = dq; best = [x, y]; } }
  if (best) near(p.x, p.y, { t: 'stfolha', x: best[0], y: best[1] });
  return !!best;
}
/* o pelotão decide o garrote: o herói de frente para um deles, e um salteador comum livre para dar a volta */
function stGarComeca(B, V, p, now) {
  const G0 = SALT.gar; if (!gpAlvoOk(p, now) || p.cav || p.gar || p.gripBy || p.dragBy || gpPoupa(p) || inSafe(p.x, p.y)) return false;
  const frente = V.filter(q => q.aggro === p.id && !q.stR && now >= (q.stunUntil || 0) && dist(q.x, q.y, p.x, p.y) <= G0.ocupado && stFrente(p, q.x, q.y));
  if (!frente.length) return false;
  let best = null, bd = G0.maxD;
  for (const q of V) { if (q.type !== 'bandit' || q.atk || q.gp || q.stR || q.gripBy || q.carrying || q.carryWant || q.leadP || now < (q.stunUntil || 0) || bdFoge(q, now) || q.returning) continue;
    if (frente.length === 1 && frente[0] === q) continue; const dq = dist(q.x, q.y, p.x, p.y); if (dq < bd) { bd = dq; best = q; } }
  if (!best) return false;
  best.gp = { f: 2, t0: now, a: Math.atan2(p.y - best.y, p.x - best.x), id: p.id, hp0: best.hp, d: 0 }; best.path = null; best.wander = null; B.garId = best.id; return true;
}
function stPrende(m, B, p, now) {
  const g = m.gp; g.f = 3; g.t0 = now; g.hp0 = m.hp; g.a = Math.atan2(p.y - m.y, p.x - m.x); m.atk = null; m.path = null;
  if (p.drag && typeof stopDrag === 'function') stopDrag(p); if (p.carrying && typeof dropCarried === 'function') dropCarried(p);
  p.gar = { m: m.id, t0: now, deb: 0 }; p.gripBy = 'm:' + m.id; p.dragBy = 'm:' + m.id; p.choked = true; p.esc = 0; p.atk = null; p.atkQ = null; p.parry = null; p.drawT = null; p.casting = null; p.sit = null;
  tell(p, '🪢 Uma corda aperta o seu pescoço por trás! Martele ESPAÇO (ou chute) para se soltar.'); sendStat(p);
}
/* o preso se debate (ESPAÇO) ou chuta para trás */
function stDebate(p, chute) {
  const g = p.gar, now = now_(), m = g && S.monsters[g.m], G0 = SALT.gar; if (!m || !m.gp || m.gp.f !== 3 || m.gp.id !== p.id) { stSolta(p); return; }
  if (chute) { if (now < (p.kickT || 0)) return; p.kickT = now + 900; anim('p', p, 'kick', m.x, m.y, { ms: 520 }); }
  else { if (now - (g.deb || 0) < G0.cada) return; g.deb = now; }
  p.esc = (p.esc || 0) + (chute ? G0.chute : G0.esc);
  if (p.esc >= 100) stLarga(m, now, 'solto'); else sendStat(p);
}
function stGarrote(m, B, now, dt) {
  const g = m.gp, G0 = SALT.gar, p = S.players[g.id], d = MON[m.type];
  if (!B || B.caiu) { stLarga(m, now, 'lider'); return false; }
  if (g.f === 3) {
    if (!p || !p.gar || p.gar.m !== m.id || p.downed || p.gpMorto) { stLarga(m, now); return false; }
    if (m.hp < g.hp0) { stLarga(m, now, 'ferido'); return true; }
    const ca = Math.cos(g.a), sa = Math.sin(g.a), bx = m.x - ca * G0.puxa * dt, by = m.y - sa * G0.puxa * dt;
    if (canStand(bx, by, 0, 0.3) && !monsterAtPos(bx, by, m)) { m.x = bx; m.y = by; }   /* puxa para trás, devagar */
    const hx = m.x + ca * G0.dist, hy = m.y + sa * G0.dist; if (canStand(hx, hy, 0, 0.2)) { p.x = hx; p.y = hy; }
    p.dir = dirFromVecS(ca, sa); p.lastMv = now; p.walking = false; p.atk = null; p.parry = null; p.drawT = null;
    p.cst = Math.max(0, (p.cst ?? 0) - G0.folego * dt); p.cstT = now;
    if (now - (g.sT || 0) >= 300) { g.sT = now; sendStat(p); }
    if (now - g.t0 >= G0.morte) { stSolta(p); m.gp = null; B.garId = null; B.garT = now + stCd(G0.cd); m.nextAtk = now + 900; gpMata(p, m, '🪢 O salteador apertou o garrote até o fim.'); }
    return true;
  }
  if (!gpAlvoOk(p, now) || p.cav || p.gar || m.hp < g.hp0) { stLarga(m, now); return false; }
  const dd = dist(m.x, m.y, p.x, p.y), frente = stFrente(p, m.x, m.y);
  m.ac = 0; m.wander = null; m.atk = null;
  if (g.f === 2) {   /* dá a volta por fora, correndo, até as costas do herói */
    if (now - g.t0 > G0.volta) { stLarga(m, now); return false; }
    const [fx, fy] = dirVec(p.dir), tx = p.x - fx * G0.tras, ty = p.y - fy * G0.tras, am = Math.atan2(m.y - p.y, m.x - p.x), da = bdAng(Math.atan2(-fy, -fx) - am), ad = Math.abs(da), step = bdVel(m, d, now) * dt * G0.vel;
    g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (!g.folha && ad < 1.0) { g.folha = 1; stFolhas(p, tx, ty); }
    if (ad < 0.3 && Math.hypot(m.x - tx, m.y - ty) <= G0.chega) { g.f = 1; g.t0 = now; m.path = null; return true; }
    let x = tx, y = ty;
    if (ad >= 0.3) { const ang = am + Math.sign(da) * Math.min(ad, G0.passo), r = ad > 0.9 ? G0.raio : G0.tras + (G0.raio - G0.tras) * ad / 0.9; x = p.x + Math.cos(ang) * r; y = p.y + Math.sin(ang) * r;
      if (!canStand(x, y, 0, 0.3)) { x = p.x + Math.cos(ang) * G0.tras * 1.4; y = p.y + Math.sin(ang) * G0.tras * 1.4; if (!canStand(x, y, 0, 0.3)) { stLarga(m, now); return false; } } }
    else if (!canStand(tx, ty, 0, 0.3)) { stLarga(m, now); return false; }   /* herói de costas para a parede: não há como */
    const l = Math.hypot(x - m.x, y - m.y); if (l <= step || !moveToward(m, x, y, step)) { if (l <= step && canStand(x, y, 0, 0.3) && !monsterAtPos(x, y, m)) { m.x = x; m.y = y; } else chase(m, x, y, step, now); }
    return true;
  }
  /* fase 1: atrás do herói, a corda esticada entre as mãos, erguida */
  g.a = Math.atan2(p.y - m.y, p.x - m.x);
  if (frente || dd > G0.alcance + 0.5) { stLarga(m, now); return false; }   /* o herói virou de frente ou se afastou */
  if (now - g.t0 >= G0.prep) { if (now < (p.dodgeUntil || 0) || dd > G0.alcance) { stLarga(m, now); return false; } stPrende(m, B, p, now); }
  return true;
}

/* ---------- besteiro ---------- */
function stAtira(m, a, p, now) {
  const C = SALT.best, g = BOW.g, v = C.v, sx = m.x + Math.cos(a) * 0.5, sy = m.y + Math.sin(a) * 0.5, D = Math.max(1, dist(sx, sy, p.x, p.y)) * 2;
  const aimH = (p.z >= 0.5 ? 3.5 : p.cav ? 1.6 : 0) + (p.downed ? 0.3 : 1.15), h0 = groundH(m.x, m.y) + C.h, dh = groundH(p.x, p.y) + aimH - h0, disc = v ** 4 - g * (g * D * D + 2 * dh * v * v), th = disc >= 0 ? Math.atan((v * v - Math.sqrt(disc)) / (g * D)) : 0.05;
  const a2 = a + (Math.random() - 0.5) * 2 * C.erro, d = MON[m.type];
  const A = { id: _arrowId++, salt: m.id, x: sx, y: sy, h: h0, vx: Math.cos(a2) * v * Math.cos(th) / 2, vy: Math.sin(a2) * v * Math.cos(th) / 2, vz: v * Math.sin(th), t0: now, ox: sx, oy: sy, dano: rint(d.virote[0], d.virote[1]), tipo: m.type };
  (S.virotes = S.virotes || []).push(A);
  near(sx, sy, { t: 'arrow', tk: 'besta', id: A.id, x: A.x, y: A.y, h: A.h, vx: A.vx, vy: A.vy, vz: A.vz, g }, VIEW_RADIUS + 10);
  return A;
}
function stViroteAcerta(A, q, part, h, dx, dy, fa, now) {
  if (now < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); return; }   /* esquivou */
  let k = 1;
  if (hasShield(q) && (q.parry ? q.parry.z !== 'low' && Math.abs(angDiff(q.parry.a, fa + Math.PI)) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(q, q.x - Math.cos(fa) * 3, q.y - Math.sin(fa) * 3))) { shieldWear(q, 3); near(q.x, q.y, { t: 'clang', x: q.x + Math.cos(fa + Math.PI) * 0.4, y: q.y + Math.sin(fa + Math.PI) * 0.4 }); k = 0.35; }   /* o escudo segura 65%, como nas flechas */
  const m = S.monsters[A.salt], src = m || { x: A.x - Math.cos(fa), y: A.y - Math.sin(fa), id: A.salt, type: A.tipo };
  damagePlayer(q, Math.round(A.dano * MON_DMG_K * k * (part.startsWith('leg') ? 0.75 : part.startsWith('arm') ? 0.85 : 1)), src, 0, null, part);
  if (S.players[q.id]) { (q.arrows = q.arrows || []).push({ part, t: now }); if (q.arrows.length > 14) q.arrows.shift(); if (q.bleed && part !== 'head' && k === 1) q.bleed[part] = Math.max(q.bleed[part] || 0, 0.6); sendStat(q); }
  near(q.x, q.y, { t: 'stick', k: 'p', id: q.id, part, h, lx: dx, ly: dy, a: fa }, VIEW_RADIUS + 10);
}
/* o voo dos virotes: como o das flechas (arrowTick), mas só acertam jogadores (não param nos outros salteadores) */
function stVirotes(now, dt) {
  const L = S.virotes; if (!L || !L.length) return; const SUB = 0.025, steps = Math.ceil(dt / SUB), R = SALT.best.alc + 4;
  for (const A of L.slice()) { let fim = false;
    for (let s = 0; s < steps && !fim; s++) {
      A.x += A.vx * SUB; A.y += A.vy * SUB; A.vz -= BOW.g * SUB; A.h += A.vz * SUB; const fa = Math.atan2(A.vy, A.vx);
      if (!inBounds(Math.round(A.x), Math.round(A.y)) || now - A.t0 > 4000 || Math.hypot(A.x - A.ox, A.y - A.oy) > R) { fim = true; break; }
      for (const q of Object.values(S.players)) { if (q.dev || q.gpMorto || (q.fl || 0)) continue; const dx = A.x - q.x, dy = A.y - q.y; if (dx * dx + dy * dy > 0.32 * 0.32) continue;
        const base = q.z >= 0.5 ? 3.5 : q.cav ? 1.6 : 0, H = q.downed ? 0.45 : 1.8, rel = (A.h - groundH(q.x, q.y) - base) / H; if (rel < 0 || rel > 1.05) continue;
        stViroteAcerta(A, q, q.downed ? 'torso' : arrowPart(rel, (-dx * Math.sin(fa) + dy * Math.cos(fa)) / 0.32), A.h - base, dx, dy, fa, now); fim = true; break; }
      if (fim) break;
      const t = tileAt(A.x, A.y), o = WORLD.obj[t], gh = groundH(A.x, A.y);
      if ((WORLD.bld[t] >= 0 && A.h < gh + 5.5) || (BLOCKING.has(o) && A.h < gh + OBST_H(o)) || A.h <= gh) {
        near(A.x, A.y, { t: 'astick', id: A.id, x: A.x, y: A.y, h: Math.max(gh + 0.05, Math.min(A.h, gh + 3)), a: fa, pitch: Math.atan2(A.vz, Math.hypot(A.vx, A.vy) * 2), ms: 30000 }, VIEW_RADIUS + 10); fim = true; }
    }
    if (fim) { S.virotes = S.virotes.filter(z => z !== A); near(A.x, A.y, { t: 'arrowend', id: A.id }, VIEW_RADIUS + 10); } }
}
/* devolve true (cuidei do passo), false (golpe comum: a faca) ou null (segue as regras do pelotão) */
function stBesteiro(m, d, B, now, dt) {
  const C = SALT.best, g = m.gp && m.gp.f === 4 ? m.gp : null, p = m.aggro ? S.players[m.aggro] : null;
  if (m.returning || !p || !bdVale(p, now) || p.downed || inSafe(p.x, p.y)) { if (g) m.gp = null; return null; }
  const dd = dist(m.x, m.y, p.x, p.y); if (dd > C.desiste) { if (g) m.gp = null; return null; }
  if (g) {   /* besta erguida, mirando: acompanha o alvo e trava o rumo no fim */
    if (p.gar) { m.gp = null; return true; }
    if (now - g.t0 < C.mira - C.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (now - g.t0 >= C.mira) { m.gp = null; stAtira(m, g.a, p, now); m.stTiro = now + C.cad - C.mira /* um virote a cada 3 s, contando a mira */; m.stPausa = now + C.pausa; anim('m', m, 'atk_stiro', p.x, p.y, { ms: C.pausa + 150 }); }
    return true;
  }
  if (now < (m.stPausa || 0)) return true;
  if (dd <= C.faca) return false;   /* colado: a faca */
  m.ac = 0; m.wander = null; const step = bdVel(m, d, now) * dt, ve = dd <= C.alc && sightClear(m.x, m.y, p.x, p.y);
  if (p.gar) { bdVira(m, p.x, p.y); return true; }   /* não atira em quem está no garrote */
  if (ve && now >= (m.stTiro || 0) && dd >= C.perto) { m.gp = { f: 4, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; m.path = null; return true; }
  if (dd < C.recua) { const ax = (m.x - p.x) / (dd || 1), ay = (m.y - p.y) / (dd || 1); if (moveToward(m, m.x + ax * 2, m.y + ay * 2, step)) return true; return dd <= C.perto ? false : true; }   /* de perto recua; encurralado, a faca */
  if (dd > C.d[1] || !ve) { chase(m, p.x, p.y, step, now); return true; }
  bdVira(m, p.x, p.y); return true;   /* na distância certa, armando a besta */
}

/* ---------- formação ---------- */
function stFormacao(m, d, B, now, dt) {
  const p = S.players[m.aggro]; if (!p || p.downed || m.returning || m.aggro !== B.alvo) return false;
  const dd = dist(m.x, m.y, p.x, p.y);
  if (p.gar) { m.nextAtk = Math.max(m.nextAtk || 0, now + 600); bdVira(m, p.x, p.y); m.wander = null; return true; }   /* os outros assistem ao garrote */
  if (m.stPosto != null && B.stCorda && p.cav && now >= (B.cordaT || 0) && now - (B.stAlT || 0) < SALT.corda.posto && dd > 1.6) { bdVira(m, p.x, p.y); m.wander = null; m.gp = { f: 7, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), d: 0 }; return true; }   /* os da corda esperam o cavaleiro no posto */
  if (m.gp) m.gp = null;
  if (m.type === 'saltesc' || m.type === 'besteiro' || B.caiu) return false;   /* o de escudo vai direto */
  let esc = null; for (const id of B.ids) { const q = S.monsters[id]; if (q && q.hp > 0 && q.type === 'saltesc' && !q.stR && !bdFoge(q, now)) { esc = q; break; } }
  if (!esc) return false;
  const F = SALT.form, de = dist(esc.x, esc.y, p.x, p.y), espera = de > F.escD && now - (B.stAlT || 0) < F.espera;
  if (m.stLado == null) m.stLado = m.id % 2 ? 1 : -1;
  if (!espera && dd <= 1.55) return false;   /* chegou: o golpe comum */
  const am = Math.atan2(m.y - p.y, m.x - p.x), da = bdAng(Math.atan2(esc.y - p.y, esc.x - p.x) + m.stLado * F.flanco - am), ad = Math.abs(da);
  if (!espera && (ad <= 0.5 || dd <= 1.8)) return false;
  const ang = am + Math.sign(da) * Math.min(ad, F.passo), r = espera ? Math.max(F.longe, dd - 1) : Math.max(1.2, dd - 0.8), x = p.x + Math.cos(ang) * r, y = p.y + Math.sin(ang) * r;
  if (!canStand(x, y, 0, 0.3)) return false;
  m.ac = 0; m.wander = null; if (Math.hypot(x - m.x, y - m.y) > 0.25) chase(m, x, y, bdVel(m, d, now) * dt * F.vel, now); else bdVira(m, p.x, p.y);
  m.nextAtk = Math.max(m.nextAtk || 0, now + 300); return true;
}

/* ---------- emboscada ---------- */
function stEmboscado(m, B, players, now, dt) {
  if (m.returning) { if (m.gp) m.gp = null; return false; }
  const E = SALT.emb, al = B.alvo && S.players[B.alvo];
  if (al && bdVale(al, now) && !al.downed && !(m.calmUntil > now + 1000)) { m.aggro = al.id; m.lostAt = 0; m.calmUntil = 0; if (m.gp) m.gp = null; return false; }   /* um do pelotão já viu alguém */
  let perto = 99, quem = null; for (const p of players) { if (!bdVale(p, now) || p.downed || inSafe(p.x, p.y)) continue; const dq = dist(m.x, m.y, p.x, p.y) / (p.crouch ? 0.5 : 1) / (p._notaK || 1); if (dq < perto) { perto = dq; quem = p; } }
  if (bdNoite() && m.stPosto == null) { if (m.gp) m.gp = null; if (perto > MON[m.type].aggro) return false; }   /* à noite rondam (o passeio de sempre) e enxergam o que cada um enxerga */
  else if (perto > E.ve) m.calmUntil = Math.max(m.calmUntil || 0, now + 350);
  if (quem && perto <= (bdNoite() && m.stPosto == null ? MON[m.type].aggro : E.ve) && !(m.calmUntil > now + 1000) && !inMist(quem, m)) { m.aggro = quem.id; m.lostAt = 0; m.calmUntil = 0; if (m.gp) m.gp = null; return false; }
  if (bdNoite() && m.stPosto == null) return false;
  /* de dia: parado e agachado no seu lugar */
  m.ac = 0; m.wander = null;
  if (dist(m.x, m.y, m.homeX, m.homeY) > E.casa) { if (m.gp) m.gp = null; chase(m, m.homeX, m.homeY, bdVel(m, MON[m.type], now) * dt * 0.7, now); return true; }
  if (!m.gp || m.gp.f !== 7) { const K = B.stCorda, L = S.monsters[B.lider], r = (L && L.stRua) || null, tx = K ? (K.a[0] + K.b[0]) / 2 : r ? r[0] : m.x + 1, ty = K ? (K.a[1] + K.b[1]) / 2 : r ? r[1] : m.y + 1;
    m.gp = { f: 7, t0: now, a: Math.atan2(ty - m.y, tx - m.x), d: 0 }; }
  return true;
}

/* ---------- corda na estrada ---------- */
function stSeguraOk(m, posto, now) { return !!(m && m.hp > 0 && !m.stR && !m.atk && now >= (m.stunUntil || 0) && !bdFoge(m, now) && !m.gripBy && Math.hypot(m.x - posto[0], m.y - posto[1]) < 0.9); }
/* tempo (s) até o ponto x,y com velocidade vx,vy cruzar o segmento a-b; null se não cruza */
function stTempoAte(x, y, vx, vy, a, b) {
  const ex = b[0] - a[0], ey = b[1] - a[1], den = vx * ey - vy * ex; if (Math.abs(den) < 1e-6) return null;
  const t = ((a[0] - x) * ey - (a[1] - y) * ex) / den, s = ((a[0] - x) * vy - (a[1] - y) * vx) / den;
  return t > 0 && s >= 0.06 && s <= 0.94 ? t : null;
}
function stEstica(B, now) {
  const K = B.stCorda, C = SALT.corda, A = S.monsters[K.ma], Bm = S.monsters[K.mb]; B.corda = { t0: now, ate: now + C.dura };
  A.gp = { f: 6, t0: now, a: Math.atan2(Bm.y - A.y, Bm.x - A.x), d: 0 }; Bm.gp = { f: 6, t0: now, a: Math.atan2(A.y - Bm.y, A.x - Bm.x), d: 0 }; A.path = null; Bm.path = null;
  near((A.x + Bm.x) / 2, (A.y + Bm.y) / 2, { t: 'stcorda', id: B.id, ma: A.id, mb: Bm.id, ax: A.x, ay: A.y, bx: Bm.x, by: Bm.y, ms: C.dura }, VIEW_RADIUS + 10);
}
function stCordaFim(B, now, espera) {
  const K = B.stCorda; if (!B.corda) return; B.corda = null; B.cordaT = now + (espera || SALT.corda.cd);
  if (K) { for (const id of [K.ma, K.mb]) { const m = S.monsters[id]; if (m && m.gp && m.gp.f === 6) m.gp = null; } near((K.a[0] + K.b[0]) / 2, (K.a[1] + K.b[1]) / 2, { t: 'stcorda', id: B.id, ms: 0 }, VIEW_RADIUS + 10); }
}
function stDerruba(B, p, ux, uy, now) {
  const C = SALT.corda; let h = null; try { h = cvRec().h[p.cav]; } catch (e) { }
  if (typeof cvDesmonta === 'function') cvDesmonta(p, '🪢 Uma corda esticada na estrada derrubou o seu cavalo!');
  if (h) { try { cvFere(h, 'FE', rint(C.pata[0], C.pata[1]), 'golpe', null); const r = cvRt(h); if (!r.st || r.st === 'ok') cvCai(h, 'FE', false); } catch (e) { } }
  const ms = gpArremessa(p, ux, uy, C.voo, { rag: 1, h: C.alto });
  const dano = rint(C.dano[0], C.dano[1]);
  if (ms != null) setTimeout(() => { try { if (S.players[p.id] !== p || p.downed || p.gpMorto) return; damagePlayer(p, dano, null, 0); if (!p.downed) knockPlayer(p, { x: p.x - ux, y: p.y - uy }, now_()); } catch (e) { } }, ms);
  stCordaFim(B, now, C.depois);
  B.alvo = p.id; for (const m of bdVivos(B)) if (!m.stR && !bdFoge(m, now)) { m.aggro = p.id; m.returning = false; m.lostAt = 0; m.calmUntil = 0; }
}
function stCordas(players, now, dt) {
  const C = SALT.corda;
  for (const p of players) { const x0 = p._stX, y0 = p._stY; p._stX = p.x; p._stY = p.y; if (!p.cav || x0 == null || p.dev || !S.bandos) continue;
    const vx = (p.x - x0) / dt, vy = (p.y - y0) / dt, sp = Math.hypot(vx, vy); if (sp < 0.4 || sp > 16) continue;   /* parado, ou teletransporte */
    const r = S.cvR && S.cvR[p.cav], n = r ? r.n | 0 : 0;
    for (const id in S.bandos) { const B = S.bandos[id], K = B.stCorda; if (!K || !B.salt || B.caiu || Math.abs(K.a[0] - p.x) > C.ve || Math.abs(K.a[1] - p.y) > C.ve) continue;
      if (!stSeguraOk(S.monsters[K.ma], K.a, now) || !stSeguraOk(S.monsters[K.mb], K.b, now)) { if (B.corda) stCordaFim(B, now); continue; }
      if (B.corda) { if (n >= C.min) { const t = stTempoAte(x0, y0, vx, vy, K.a, K.b); if (t != null && t <= dt + 1e-6) stDerruba(B, p, vx / sp, vy / sp, now); } continue; }   /* esticada: cruzou correndo? */
      if (now < (B.cordaT || 0) || n < C.min) continue;
      const t = stTempoAte(p.x, p.y, vx, vy, K.a, K.b); if (t != null && t <= C.prep / 1000) stEstica(B, now); } }
}

/* ---------- líder caído: rendição ou fuga ---------- */
function stLiderCaiu(B, V, now) {
  const C = SALT.lider, q = B.alvo && S.players[B.alvo] ? S.players[B.alvo] : null; if (B.corda) stCordaFim(B, now);
  for (const m of V) { if (m.gp) stLarga(m, now, 'lider'); m.gp = null;
    m.aggro = null; m.taunt = null; m.socAl = null; m.wander = null; m.atk = null; m.path = null; m.stPosto = null; m.carryWant = null;
    if (Math.random() < C.rende) { m.stR = { t0: now, a: q ? Math.atan2(q.y - m.y, q.x - m.x) : Math.PI / 4 }; m.gp = { f: 5, t0: now, a: m.stR.a, d: 0 }; m.calmUntil = now + C.max + 5000; m.stunUntil = 0; }
    else { const until = now + stCd(C.fogeMs); m.flee = q ? { from: q.id, until } : { x: B.lx ?? m.x, y: B.ly ?? m.y, until }; m.calmUntil = Math.max(m.calmUntil || 0, until); } }
  B.alvo = null; B.garId = null;
}
function stPertoDe(m, players) { let bd = 1e9, q = null; for (const p of players) { if (p.dev || (p.fl || 0)) continue; const dq = dist(m.x, m.y, p.x, p.y); if (dq < bd) { bd = dq; q = p; } } return [bd, q]; }
function stRendido(m, players, now) {
  const R = m.stR, C = SALT.lider; m.aggro = null; m.taunt = null; m.socAl = null; m.atk = null; m.wander = null; m.bFer = null; m.ac = 0; m.calmUntil = Math.max(m.calmUntil || 0, now + 5000);
  if (!m.gp || m.gp.f !== 5) m.gp = { f: 5, t0: R.t0, a: R.a, d: 0 };
  const [perto] = stPertoDe(m, players);
  if ((now - R.t0 >= C.some && perto > C.pertoR) || now - R.t0 >= C.max) { m.stR = null; m.gp = null; m.stSome = now + C.corre; }   /* ninguém por perto: levanta e some no mato */
  return true;
}
function stSome(m, players, now) {
  const C = SALT.lider, [perto, q] = stPertoDe(m, players);
  if (!q || perto > C.longe || now >= m.stSome) { delete S.monsters[m.id]; near(m.x, m.y, { t: 'mdie', id: m.id, d: 0 }); return true; }
  m.aggro = null; m.calmUntil = now + 3000; m.flee = { from: q.id, until: now + 1500 }; return false;
}

/* ---------- o passo de cada salteador ---------- */
function stTique(B, players, now) {
  const V = bdVivos(B); if (!V.length) return;
  if (B.alvo !== B.stAl) { B.stAl = B.alvo; B.stAlT = now; if (B.alvo) B.garT = Math.max(B.garT || 0, now + SALT.gar.primeiro); }
  if (B.garId != null) { const q = S.monsters[B.garId]; if (!q || !(q.hp > 0) || !q.gp || q.gp.f > 3) { B.garId = null; B.garT = Math.max(B.garT || 0, now + SALT.gar.cdFalha); } }
  const p = B.alvo ? S.players[B.alvo] : null;
  if (p && B.garId == null && !B.caiu && now >= (B.garT || 0)) stGarComeca(B, V, p, now);
  if (B.corda && now >= B.corda.ate) stCordaFim(B, now);
}
/* devolve true quando cuidou do salteador neste passo */
function stPensa(m, players, now, dt) {
  if (!stE(m.type) || !(m.hp > 0)) return false;
  if (m.stSome) return stSome(m, players, now);
  if (m.stR) return stRendido(m, players, now);
  if (now < (m.stunUntil || 0) || m.gripBy || m.dragging || m.carrying || m.carryWant || m.leadP || bdFoge(m, now)) { if (m.gp) stLarga(m, now, 'tonto'); return false; }
  const B = stB(m), d = MON[m.type];
  if (B && now >= (B.stProx || 0)) { B.stProx = now + SALT.tique; stTique(B, players, now); }
  if (m.gp && m.gp.f <= 3) return stGarrote(m, B, now, dt);
  if (m.atk) return false;
  if (B && B.corda && B.stCorda && (B.stCorda.ma === m.id || B.stCorda.mb === m.id)) { m.wander = null; return true; }   /* segurando a corda esticada */
  if (m.type === 'besteiro') { const r = stBesteiro(m, d, B, now, dt); if (r != null) return r; }
  if (!B) { if (m.gp) m.gp = null; return false; }
  if (!m.aggro || !S.players[m.aggro]) return stEmboscado(m, B, players, now, dt);
  return stFormacao(m, d, B, now, dt);
}
function stHost(now) {
  const dt = Math.min(0.25, Math.max(0.02, (now - (S.stT || now - 100)) / 1000)); S.stT = now; const players = Object.values(S.players || {});
  stVirotes(now, dt);
  for (const p of players) if (p.gar && !p.gar.k /* v1.419: o abraço do urso (js/urso.js) usa a mesma ficha, com k */) { const m = S.monsters[p.gar.m]; if (!m || !(m.hp > 0) || !m.gp || m.gp.f !== 3 || m.gp.id !== p.id) { stSolta(p); if (!p.downed && !p.gpMorto) tell(p, '🪢 A corda afrouxou: você respira.'); } }
  stCordas(players, now, dt);
}
const ST_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'atk', 'skill', 'tskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use']);   /* no garrote não anda, não golpeia, não bebe nada */
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  /* por fora dos bandos (46168) e dos golpes (46170): a emboscada, a formação e o garrote decidem antes */
  Nae.gancho('monsterThink', 'salteadores.pensa', function (next, m, players, now, dt) {
    let feito = false; try { feito = stPensa(m, players, now, dt); } catch (e) { m.gp = null; m.stR = null; console.warn('salteadores', e); }
    if (feito) return; return next(m, players, now, dt); }, 46179);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'salteadores.preso', function (next, from, m) { const p = S.players && S.players[from];
    if (p && p.gar && m) { try { if (m.t === 'struggle') { stDebate(p, 0); return; } if (m.t === 'kick') { stDebate(p, 1); return; } } catch (e) { console.warn('salteadores', e); } if (ST_NAO.has(m.t)) return; }
    return next(from, m); }, 46180);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'salteadores.tique', function (next, ...a) { const r = next(...a); try { stHost(now_()); } catch (e) { console.warn('salteadores', e); } return r; }, 46181);
  /* o besteiro que deixa virotes deixa de 3 a 6 */
  if (typeof killMonster === 'function') Nae.gancho('killMonster', 'salteadores.saque', function (next, m, p, delay) { const r = next(m, p, delay);
    try { const c = m && m.type === 'besteiro' && S.corpses && S.corpses[m.id]; if (c && c.items && c.items.includes('virote')) for (let n = rint(2, 5); n > 0; n--) c.items.push('virote'); } catch (e) { } return r; }, 46182);
}

/* ================= CLIENTE ================= */
if (typeof ACTS !== 'undefined') Object.assign(ACTS, {
  atk_stiro: ACTS.btiro || ACTS.shoot,
  st_mira: [[0, {}], [0.45, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12, lA: [0.28, -0.2], lB: [-0.3, -0.12] }], [1, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12, lA: [0.28, -0.2], lB: [-0.3, -0.12] }]],   /* levanta a besta ao ombro e mira */
  st_garrote: [[0, { aA: [0.9, 0.2, 1.1], aB: [0.9, 0.2, 1.1], kn: -0.5, tl: 0.25 }], [0.4, { aA: [1.9, 0.34, 0.7], aB: [1.9, 0.34, 0.7], kn: -0.4, tl: 0.05, ht: 0.1 }], [1, { aA: [2.25, 0.36, 0.6], aB: [2.25, 0.36, 0.6], kn: -0.3, tl: -0.1, ht: 0.15, lA: [0.35, -0.3], lB: [-0.25, -0.15] }]],   /* a corda esticada entre as mãos, erguida acima da cabeça */
  st_aperta: [[0, { aA: [1.15, 0.3, 1.75], aB: [1.15, 0.3, 1.75], tl: -0.34, kn: -0.5, ht: 0.25, lA: [0.5, -0.45], lB: [-0.35, -0.3] }], [0.5, { aA: [1.05, 0.36, 1.95], aB: [1.05, 0.36, 1.95], tl: -0.42, kn: -0.58, ht: 0.3, lA: [0.55, -0.5], lB: [-0.4, -0.35] }], [1, { aA: [1.15, 0.3, 1.75], aB: [1.15, 0.3, 1.75], tl: -0.34, kn: -0.5, ht: 0.25, lA: [0.5, -0.45], lB: [-0.35, -0.3] }]],   /* puxando para trás com o corpo todo */
  st_rende: [[0, { aA: [1.4, 0.5, 0.9], aB: [1.4, 0.5, 0.9], kn: -0.5, tl: 0.15 }], [0.5, { aA: [2.75, 0.35, 0.7], aB: [2.75, 0.35, 0.7], lA: [1.45, -2.75], lB: [1.45, -2.75], drop: 8, ht: 0.3, tl: 0.1 }], [1, { aA: [2.8, 0.38, 0.75], aB: [2.8, 0.38, 0.75], lA: [1.45, -2.75], lB: [1.45, -2.75], drop: 8, ht: 0.34, tl: 0.12 }]],   /* de joelhos, mãos para cima, cabeça baixa */
  st_corda: [[0, { aA: [0.7, 0.1, 0.9], aB: [0.7, 0.1, 0.9], kn: -1.1, tl: 0.4, ht: -0.2 }], [0.3, { aA: [0.95, 0.1, 0.7], aB: [0.95, 0.1, 0.7], kn: -1.0, tl: -0.2, ht: 0.1, lA: [0.55, -0.4], lB: [-0.2, -0.3] }], [1, { aA: [1.0, 0.1, 0.65], aB: [1.0, 0.1, 0.65], kn: -1.0, tl: -0.3, ht: 0.12, lA: [0.6, -0.4], lB: [-0.2, -0.3] }]],   /* agachado, as duas mãos na corda, o corpo jogado para trás */
  st_espreita: [[0, { lA: [1.5, -1.55], lB: [-0.25, -1.8], tl: 0.42, ht: -0.38, tw: 0.12, aA: [0.35, 0.1, 0.9], aB: [1.05, 0.15, 0.5] }], [0.5, { lA: [1.5, -1.55], lB: [-0.25, -1.8], tl: 0.47, ht: -0.42, tw: 0.16, aA: [0.35, 0.1, 0.9], aB: [1.0, 0.15, 0.55] }], [1, { lA: [1.5, -1.55], lB: [-0.25, -1.8], tl: 0.42, ht: -0.38, tw: 0.12, aA: [0.35, 0.1, 0.9], aB: [1.05, 0.15, 0.5] }]],   /* emboscado: um joelho no chão, o corpo dobrado para a frente, a mão livre apoiada na coxa */
});
if (typeof GP_POSE_T !== 'undefined') { const P = { 1: ['st_garrote', 1000, 12, 0], 3: ['st_aperta', 700, 12, 1], 4: ['st_mira', 800, 12, 0], 5: ['st_rende', 900, 12, 0], 6: ['st_corda', 900, 12, 0], 7: ['st_espreita', 2400, 12, 1] }; for (const t of SALT.tipos) GP_POSE_T[t] = P; }
if (typeof MON_LOOK !== 'undefined' && typeof tone === 'function') {
  /* quatro silhuetas e cores que se leem de longe: capuz verde e lenço (comum), escudo redondo e elmo de couro, capuz e capa azul-acinzentados com besta e aljava, chapéu preto de pena com pele de lobo e capa vermelha (líder, mais alto) */
  MON_LOOK.bandit = () => ({ skin: tone('#c8a080'), hair: tone('#3a2a1a'), armor: 'leather', body: tone('#5a4630'), body2: tone('#2e2416'), accent: tone('#7a2a20'), legs: tone('#3a3428'), boots: tone('#2a1d12'), trim: tone('#6a5a3a'), head: 'hood', headTone: tone('#3e4c2c'), weapon: 'rustsword', capeTone: tone('#3e4c2c') });
  MON_LOOK.saltesc = () => ({ skin: tone('#b98f6e'), hair: tone('#2a2018'), beard: tone('#2a2018'), armor: 'cloth', body: tone('#7c5e30'), body2: tone('#4a3420'), accent: tone('#8a2a1e'), legs: tone('#4a3c2a'), boots: tone('#2a1d12'), trim: tone('#7a6a4a'), head: 'none', bald: 1, weapon: 'rustsword', shield: 'tabua', capeTone: tone('#4a3420') });
  MON_LOOK.besteiro = () => ({ skin: tone('#c9a584'), hair: tone('#5a4a34'), armor: 'leather', body: tone('#3f5560'), body2: tone('#26323a'), accent: tone('#2a3a44'), legs: tone('#3a3a36'), boots: tone('#2a1d12'), trim: tone('#8a8a7a'), head: 'hood', headTone: tone('#34485a'), weapon: 'besta', quiver: 1, capeTone: tone('#34485a') });
  MON_LOOK.saltlider = () => ({ skin: tone('#b88a68'), hair: tone('#1a1410'), hairStyle: 'long', beard: tone('#1a1410'), eyepatch: -1, scar: 1, armor: 'leather', body: tone('#3a2a22'), body2: tone('#1e1612'), accent: tone('#7a1a14'), legs: tone('#2a2420'), boots: tone('#1a120c'), trim: tone('#b08a3a'), head: 'none', weapon: 'falchion', cape: 1, capeTone: tone('#3e0f0d') });
}
/* enfeites de cada um (chamado uma vez por tipo, quando o esqueleto é montado em monSprite3D) */
function stEnfeita(type, R, S) {
  if (!stE(type) || typeof THREE === 'undefined') return; S = S || 1;
  const H = R.head, ch = R.chest, couro = mat('#6a4a2a', 'leather'), couroE = mat('#3a2818', 'leather'), ferro = mat('#5a5c62', 'darkmetal'), corda = mat('#b8965a', 'cloth'), mad = mat('#6b4a2b', 'wood');
  const rolo = (p, x, y, z) => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const t = mesh(torG(0.055 * S, 0.012 * S), corda, 0, k * 0.014 * S, 0); t.rotation.x = Math.PI / 2; g.add(t); } g.position.set(x * S, y * S, z * S); g.rotation.z = 1.35; p.add(g); return g; };
  const troca = arr => { const o = R.weapon && R.weapon.obj; if (!o) return; while (o.children.length) o.remove(o.children[0]); for (const q of arr) o.add(q); };
  if (type === 'bandit') {
    const len = mat('#5e1e18', 'cloth'); const mk = mesh(sphG(0.104 * S), len, 0, -0.05 * S, 0.024 * S); mk.scale.set(1.02, 0.7, 1.0); H.add(mk); const dob = mesh(boxG(0.15 * S, 0.014 * S, 0.02 * S), mat('#48150f', 'cloth'), 0, -0.004 * S, 0.112 * S); H.add(dob);   /* lenço no rosto, do nariz para baixo */
    const no = mesh(sphG(0.026 * S), len, 0.07 * S, -0.05 * S, -0.075 * S); H.add(no); const pt = mesh(boxG(0.03 * S, 0.09 * S, 0.012 * S), len, 0.085 * S, -0.1 * S, -0.085 * S); pt.rotation.z = 0.3; H.add(pt);
    const bic = mesh(coneG(0.05 * S, 0.14 * S, 8), mat('#3e4c2c', 'cloth'), 0, 0.1 * S, -0.1 * S); bic.rotation.x = -1.9; H.add(bic);   /* a ponta do capuz caída para trás */
    R.stRolo = rolo(R.spine, -0.17, -0.1, 0.02);   /* o rolo de corda no cinto: é ele quem usa o garrote */
    const tira = mesh(boxG(0.05 * S, 0.5 * S, 0.015 * S), couroE, 0, 0.04 * S, 0.128 * S); tira.rotation.z = 0.62; ch.add(tira);
    troca([mesh(cylG(0.02 * S, 0.024 * S, 0.16 * S, 8), couroE, 0, 0.04 * S, 0), mesh(cylG(0.05 * S, 0.026 * S, 0.5 * S, 9), mad, 0, -0.29 * S, 0), mesh(cylG(0.054 * S, 0.054 * S, 0.035 * S, 9), ferro, 0, -0.44 * S, 0), mesh(cylG(0.048 * S, 0.048 * S, 0.03 * S, 9), ferro, 0, -0.33 * S, 0), mesh(sphG(0.05 * S), mad, 0, -0.54 * S, 0),
      ...[0, 1, 2, 3, 4].map(k => { const c = mesh(coneG(0.012 * S, 0.04 * S, 5), ferro, Math.cos(k * 1.26) * 0.055 * S, -0.44 * S - (k % 2) * 0.05 * S, Math.sin(k * 1.26) * 0.055 * S); c.rotation.z = -Math.cos(k * 1.26) * 1.57; c.rotation.x = Math.sin(k * 1.26) * 1.57; return c; })]);   /* porrete com cintas de ferro e cravos */
    /* a corda do garrote: um cilindro esticado entre as duas mãos, só nas poses do garrote (stPoseExtra) */
    const cg = mesh(cylG(0.011 * S, 0.011 * S, 1, 6), corda, 0, 0, 0); cg.visible = false; R.root.add(cg); R.stCordaM = cg;
  } else if (type === 'saltesc') {
    const cas = mesh(sphG(0.118 * S), couro, 0, 0.03 * S, -0.004 * S); cas.geometry = geo('stelmo' + S, () => new THREE.SphereGeometry(0.118 * S, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)); H.add(cas);   /* elmo de couro fervido */
    const aro = mesh(torG(0.117 * S, 0.012 * S), ferro, 0, 0.015 * S, -0.004 * S); aro.rotation.x = Math.PI / 2; H.add(aro);
    const cruz = mesh(torG(0.118 * S, 0.01 * S, Math.PI), ferro, 0, 0.03 * S, -0.004 * S); cruz.rotation.y = Math.PI / 2; H.add(cruz);
    H.add(mesh(boxG(0.022 * S, 0.1 * S, 0.014 * S), ferro, 0, -0.02 * S, 0.112 * S));   /* nasal */
    for (const s of [-1, 1]) { const ab = mesh(boxG(0.012 * S, 0.1 * S, 0.07 * S), couro, s * 0.112 * S, -0.045 * S, 0.0); ab.rotation.z = s * 0.12; H.add(ab); }   /* abas das orelhas */
    for (let k = 0; k < 4; k++) ch.add(mesh(boxG(0.36 * S, 0.008 * S, 0.012 * S), couroE, 0, (0.16 - k * 0.1) * S, 0.128 * S));   /* gibão acolchoado: costuras */
    for (const x of [-0.09, 0, 0.09]) ch.add(mesh(boxG(0.008 * S, 0.38 * S, 0.012 * S), couroE, x * S, 0.01 * S, 0.129 * S));
    for (const s of [-1, 1]) { const om = mesh(sphG(0.085 * S), couro, s * 0.01 * S, 0.01 * S, 0); om.scale.set(1.15, 0.7, 1.05); (s < 0 ? R.A : R.B).sh.add(om); }
    const aco = mat('#aab0b8', 'metal'); troca([mesh(cylG(0.017 * S, 0.019 * S, 0.14 * S, 8), couroE, 0, 0.05 * S, 0), mesh(sphG(0.026 * S), ferro, 0, 0.13 * S, 0), mesh(boxG(0.15 * S, 0.026 * S, 0.036 * S), ferro, 0, -0.03 * S, 0), mesh(boxG(0.062 * S, 0.44 * S, 0.012 * S), aco, 0, -0.26 * S, 0), (() => { const t = mesh(coneG(0.044 * S, 0.1 * S, 4), aco, 0, -0.53 * S, 0); t.rotation.x = Math.PI; t.scale.set(1, 1, 0.25); return t; })()]);   /* espada curta e larga */
  } else if (type === 'besteiro') {
    const az = mat('#34485a', 'cloth', { side: THREE.DoubleSide }), az2 = mat('#2a3a48', 'cloth', { side: THREE.DoubleSide });
    const bic = mesh(coneG(0.05 * S, 0.26 * S, 8), az, 0, 0.07 * S, -0.16 * S); bic.rotation.x = -2.2; H.add(bic);   /* capuz de bico comprido */
    const mz = new THREE.Mesh(geo('stmoz' + S, () => new THREE.CylinderGeometry(0.12 * S, 0.25 * S, 0.27 * S, 14, 1, true)), az); mz.position.set(0, 0.135 * S, -0.01 * S); mz.scale.set(1.16, 1, 0.8); ch.add(mz);   /* capa curta: cobre os ombros até o meio do peito */
    const br = mesh(torG(0.25 * S, 0.012 * S), az2, 0, 0.0, -0.01 * S); br.rotation.x = Math.PI / 2; br.scale.set(1.16, 0.8, 1); ch.add(br);
    ch.add(mesh(sphG(0.022 * S), mat('#b0a070', 'gold'), 0, 0.25 * S, 0.12 * S));   /* fecho */
    const bolsa = mesh(boxG(0.09 * S, 0.1 * S, 0.05 * S), couro, 0.17 * S, -0.12 * S, 0.04 * S); R.spine.add(bolsa); R.spine.add(mesh(boxG(0.09 * S, 0.03 * S, 0.055 * S), couroE, 0.17 * S, -0.075 * S, 0.04 * S));
    const fc = mesh(boxG(0.02 * S, 0.16 * S, 0.012 * S), ferro, -0.17 * S, -0.16 * S, 0.03 * S); R.spine.add(fc); R.spine.add(mesh(cylG(0.012 * S, 0.014 * S, 0.07 * S, 6), couroE, -0.17 * S, -0.06 * S, 0.03 * S));   /* a faca no cinto */
  } else {
    const pr = mat('#16120e', 'cloth', { side: THREE.DoubleSide }), pele = mat('#6e6a62', 'fur'), peleE = mat('#4a4640', 'fur'), peleC = mat('#a09a8e', 'fur'), ouro = mat('#b08a3a', 'gold'), verm = mat('#a01e16', 'cloth');
    const aba = mesh(cylG(0.2 * S, 0.21 * S, 0.014 * S, 20), pr, 0, 0.085 * S, 0); aba.rotation.x = -0.1; aba.rotation.z = 0.08; H.add(aba);   /* chapéu preto de aba larga */
    const copa = mesh(cylG(0.085 * S, 0.105 * S, 0.11 * S, 14), pr, 0, 0.14 * S, -0.005 * S); copa.rotation.x = -0.1; H.add(copa); const fita = mesh(cylG(0.107 * S, 0.108 * S, 0.025 * S, 14), verm, 0, 0.1 * S, -0.003 * S); fita.rotation.x = -0.1; H.add(fita);
    for (let k = 0; k < 5; k++) { const pn = mesh(sphG(0.026 * S), verm, 0.1 * S + k * 0.012 * S, 0.13 * S + k * 0.035 * S, -0.03 * S - k * 0.03 * S); pn.scale.set(0.5, 1.5, 1.1); pn.rotation.x = -0.6; H.add(pn); }   /* a pena vermelha */
    for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 3.6, t = mesh(sphG(0.085 * S), k % 2 ? pele : peleE, Math.sin(a) * 0.23 * S, 0.19 * S + Math.abs(Math.cos(a)) * 0.02 * S, -Math.cos(a) * 0.13 * S + 0.03 * S); t.scale.set(1.15, 0.75, 1.1); ch.add(t); }   /* pele de lobo nos ombros */
    for (let k = 0; k < 6; k++) { const t = mesh(sphG(0.05 * S), peleE, (k - 2.5) * 0.08 * S, 0.12 * S, -0.165 * S); t.scale.set(1, 1.3, 0.6); ch.add(t); }   /* a barra da pele nas costas */
    const cab = new THREE.Group(); cab.position.set(-0.25 * S, 0.19 * S, 0.07 * S); cab.rotation.set(0.5, -0.5, 0.2); ch.add(cab);   /* a cabeça do lobo caída sobre o ombro */
    { const c = mesh(sphG(0.075 * S), pele, 0, 0, 0); c.scale.set(0.95, 0.8, 1.1); cab.add(c); const f = mesh(cylG(0.022 * S, 0.045 * S, 0.11 * S, 8), peleC, 0, -0.015 * S, 0.095 * S); f.rotation.x = Math.PI / 2; cab.add(f); cab.add(mesh(sphG(0.016 * S), mat('#141210', 'leather'), 0, -0.012 * S, 0.152 * S));
      for (const s of [-1, 1]) { const o = mesh(coneG(0.026 * S, 0.07 * S, 4), peleE, s * 0.045 * S, 0.065 * S, -0.02 * S); cab.add(o); } }
    for (const s of [-1, 1]) { const pt = mesh(capG(0.022 * S, 0.16 * S), pele, s * 0.14 * S, 0.06 * S, 0.125 * S); pt.rotation.z = s * 0.35; ch.add(pt); }   /* as patas atadas no peito */
    ch.add(mesh(sphG(0.024 * S), ouro, 0, 0.1 * S, 0.14 * S));
    const faixa = mesh(cylG(0.172 * S, 0.172 * S, 0.08 * S), verm, 0, -0.06 * S, 0); faixa.scale.set(1.07, 1, 0.8); R.spine.add(faixa); const pta = mesh(boxG(0.07 * S, 0.3 * S, 0.014 * S), verm, -0.12 * S, -0.22 * S, 0.11 * S); pta.rotation.z = -0.12; R.spine.add(pta);   /* faixa vermelha na cintura */
    for (const b of [R.LA, R.LB]) { const cn = mesh(cylG(0.085 * S, 0.07 * S, 0.1 * S, 10), mat('#1a120c', 'leather'), 0, -0.02 * S, 0); b.kn.add(cn); }   /* botas de cano dobrado */
    R.B.hand.add(mesh(torG(0.02 * S, 0.008 * S), ouro, 0, -0.02 * S, 0.03 * S));   /* o anel de sinete roubado */
  }
}
/* o que muda com a pose: a corda do garrote entre as mãos; rendido, sem arma nem escudo */
function stPoseExtra(type, R, ak) {
  if (!stE(type) || typeof THREE === 'undefined') return;
  const gar = ak === 'st_garrote' || ak === 'st_aperta', sem = gar || ak === 'st_rende' || ak === 'st_corda';
  if (sem && R.weapon && R.weapon.obj) R.weapon.obj.visible = false; else if (R.weapon && R.weapon.obj && !R._stSemArma) R.weapon.obj.visible = true;
  if (R.shield && ak === 'st_rende') R.shield.visible = false;
  if (R.stRolo) R.stRolo.visible = !gar;
  const cg = R.stCordaM; if (!cg) return; cg.visible = gar; if (!gar) return;
  R.root.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3(); R.A.hand.getWorldPosition(a); R.B.hand.getWorldPosition(b); R.root.worldToLocal(a); R.root.worldToLocal(b);
  const dv = b.clone().sub(a), len = dv.length() || 0.01; cg.position.copy(a).add(b).multiplyScalar(0.5); cg.scale.set(1, len, 1); cg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize());
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.stCordas = {};
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'salteadores.progEvent', function (next, m, now) {
    if (m.t === 'stcorda') { if (m.ms > 0) G.stCordas[m.id] = { ...m, t0: now, ate: now + m.ms }; else if (G.stCordas[m.id]) G.stCordas[m.id].ate = Math.min(G.stCordas[m.id].ate, now + 250); return true; }
    if (m.t === 'stfolha') { try { const p = iso(m.x, m.y); for (let k = 0; k < 14; k++) spawnPart('leaf', p.sx + (Math.random() - 0.5) * 26, p.sy - 14 - Math.random() * 40, { color: ['#6a9a42', '#4e7a30', '#8ab04a'][k % 3] }); } catch (e) { } return true; }   /* as folhas se mexem atrás do herói */
    return next(m, now); }, 46183);
  /* a corda esticada na estrada: desenhada junto com o primeiro dos dois que a seguram, da mão de um à mão do outro */
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'salteadores.corda', function (next, ctx, e, sx, sy, now) {
    const r = next(ctx, e, sx, sy, now);
    try { for (const id in G.stCordas) { const K = G.stCordas[id]; if (now > K.ate) { delete G.stCordas[id]; continue; } if (K.ma !== e.id || !ctx || !ctx.beginPath) continue;
        const a = iso(K.ax, K.ay), b = iso(K.bx, K.by), ox = sx - iso(e.rx, e.ry).sx, oy = sy - iso(e.rx, e.ry).sy, k = Math.min(1, (now - K.t0) / 260), cai = Math.max(0, 1 - (K.ate - now) / 250);
        const h = 4 + 15 * k * (1 - cai), x0 = a.sx + ox, y0 = a.sy + oy - h, x1 = b.sx + ox, y1 = b.sy + oy - h, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 2 + 10 * (1 - k) + 12 * cai;
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(40,28,14,0.85)'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        ctx.strokeStyle = '#c8a870'; ctx.lineWidth = 1.7; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); ctx.restore(); } } catch (err) { }
    return r; }, 46184);
}
