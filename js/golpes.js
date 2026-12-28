/* ============================================================
   GOLPES ESPECIAIS DE FÍSICA (v1.417.0) — redesenho dos monstros, entrega 1 (Base).
   Cada criatura pode ter um golpe próprio que agarra, arremessa ou arrasta o herói. Não há aviso no chão nem fio de luz:
   o jogador lê o golpe só pelo corpo da criatura (uma preparação longa e própria).
   O golpe corre em fases guardadas em m.gp = { f, t0, a, id, d }:
     1 prepara (parado, de frente para o alvo; o ângulo trava no fim)   2 executa   3 conclui   4 tonto (errou e bateu)
   A fase e o ângulo viajam na linha de estado do monstro (gpBits: 3 bits de fase + 4 de ângulo a partir do bit 12),
   então quem chega no meio do golpe vê a pose certa. O arremesso usa a mensagem 'fling' de sempre, com rag: 1
   (o corpo voa em ragdoll) e h (altura do arco em pixels).
   Primeiro golpe: a INVESTIDA DE PRESAS do javali. Raspa o chão duas vezes e abaixa a cabeça (1 s), corre em linha
   reta, mete as presas entre as pernas e levanta: o herói voa por cima e cai atrás. Pode rasgar a coxa (artéria:
   sangra até a morte se não for estancado). Montado, quem cai é o cavalo. Esquivar de lado no último instante faz
   o javali passar direto; se bater em árvore, rocha ou muro, fica tonto.
   v1.418: o lobo ganhou a derrubada em par e a mordida na garganta (gpLobo); as ratazanas da peste cobrem o caído e o devoram (gpRato, fase 5).
   gpMata(p, m, txt): morte direta, sem passar pelo estado caído (para os golpes que matam de vida cheia).
   Números em GOLPE.
   ============================================================ */
const GOLPE = {
  wolf: { k: 'derrubada', chega: 2.7, aprox: 2400, prep: 900, trava: 200, salto: 300, alcance: 1.35, puxa: 1100, arrasta: 2600, dano: 1.2, cd: [15000, 22000], chance: 0.6, recua: 600, garg: { espera: 4000, prep: 1600, cd: 6000, raio: 1.4 } },   /* v1.418: derrubada em par e mordida na garganta (gpLobo) */
  rat: { k: 'cobre', raio: 1.2, vai: 9, corre: 1.5, espalha: [0.12, 0.42], morde: [550, 850], dano: 1, min: 4, devora: 5000, desce: 1500, recua: 300 },   /* v1.418: o enxame cobre o caído (gpRato) */
  bandit: { k: 'salt' }, saltesc: { k: 'salt' }, besteiro: { k: 'salt' }, saltlider: { k: 'salt' },   /* v1.418: salteadores (js/salteadores.js cuida das fases; aqui só para as poses irem na linha de estado) */
  boar: { k: 'investida', prep: 1000, trava: 250, vel: 8.5, max: 10, dmin: 2.6, dmax: 8.5, cd: [6500, 9500], raio: 0.8, voo: 2.6, alto: 40, ergue: 420, tonto: 2600, dano: 1.6, arteria: 0.3, recua: 700, bate: 0.06 },
};
const GP_TAU = Math.PI * 2;
/* fase e ângulo na linha de estado do monstro (bits 12 a 18) */
function gpBits(m) { const g = m.gp; if (!g) return 0; const a = ((g.a % GP_TAU) + GP_TAU) % GP_TAU; return ((g.f & 7) | ((Math.round(a / GP_TAU * 16) & 15) << 3)) << 12; }
function gpCd(G0) { return G0.cd[0] + Math.random() * (G0.cd[1] - G0.cd[0]); }
function gpFim(m, G0, now) { m.gp = null; m.gpNext = now + gpCd(G0); m.nextAtk = Math.max(m.nextAtk || 0, now + G0.recua); }
/* arremesso com ragdoll na direção (ux, uy), até D casas; para em parede e objeto; devolve o tempo de voo */
function gpArremessa(p, ux, uy, D, extra) {
  if (!p || p.dev) return null; if (p.carrying && typeof dropCarried === 'function') dropCarried(p);
  const now = now_(); let best = [p.x, p.y, p.z || 0];
  for (let s = 0.25; s <= D; s += 0.25) {
    const x = p.x + ux * s, y = p.y + uy * s, t = tileAt(x, y), top = WORLD.ground[t] === T.CLIFF && WORLD.fl1[t] > 0;
    if (top) { if (canStandZ(x, y, 1, 0.22)) best = [x, y, 1]; continue; }
    if (WORLD.ground[t] === T.CLIFF || WORLD.ground[t] === T.WATER) continue;
    if (!canStand(x, y, 0, 0.22)) { if (BLOCKING.has(WORLD.obj[t]) || wallHit(x, y, 0.22)) break; continue; }
    best = [x, y, 0];
  }
  const fz = p.z || 0, [tx, ty, tz] = best, ms = Math.round(650 + Math.hypot(tx - p.x, ty - p.y) * 60);
  near(p.x, p.y, { t: 'fling', id: p.id, fx: p.x, fy: p.y, fz, tx, ty, tz, ms, ...extra });
  p.x = tx; p.y = ty; p.z = tz; p.flungUntil = now + ms + 900; p.lastMv = now; p.sit = null; p.atk = null;
  return ms;
}
/* morte direta: o corpo fica no chão um instante e o herói renasce (ou morre de vez, com a morte permanente ligada) */
/* v1.427 (decisão do dono, 28/12): os golpes mortais matam em qualquer nível. GP_POUPA = 1 devolve a proteção antiga dos níveis 1 e 2.
   O que continua valendo para eles é só onde nasce bicho e quem a invasão procura (bdNovato, js/bandos.js) */
let GP_POUPA = 0;
function gpPoupa(p) { return !!(GP_POUPA && typeof bdNovato === 'function' && bdNovato(p)); }
function gpMata(p, m, txt, espera) {
  if (!p || p.dev || p.gpMorto) return false; const now = now_(), ms = espera || 2400;
  try { if (p.cav && typeof cvDesmonta === 'function') cvDesmonta(p, ''); } catch (e) { }
  try { if (p.carrying && typeof dropCarried === 'function') dropCarried(p); if (p.drag && typeof stopDrag === 'function') stopDrag(p); } catch (e) { }
  p.gpMorto = { ate: now + ms }; p.gpArt = null; p.hp = 0; p.atk = null; p.parry = null;
  p.flungUntil = Math.max(p.flungUntil || 0, now + ms + 200); p.knockUntil = Math.max(p.knockUntil || 0, now + ms);
  for (const o of Object.values(S.monsters || {})) { if (o.aggro === p.id) o.aggro = null; if (o.taunt === p.id) o.taunt = null; }
  sendStat(p); near(p.x, p.y, { t: 'gpmorte', id: p.id, ms, ax: m ? m.x : p.x, ay: m ? m.y : p.y }); if (txt) tell(p, txt);
  setTimeout(() => { try { if (S.players[p.id] !== p) return; p.gpMorto = null; p.downed = null; p.knockUntil = 0;
    if (typeof PERMADEATH !== 'undefined' && PERMADEATH && !p.devPowers && typeof permaDeath === 'function') permaDeath(p, txt || 'morto em combate'); else respawnTemple(p); } catch (e) { } }, ms);
  return true;
}
/* linha livre entre o monstro e o alvo (a investida não começa com árvore no meio) */
function gpLivre(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.3); for (let i = 1; i < n; i++) { const k = i / n; if (!canStand(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0, 0.3)) return false; } return true; }
function gpAlvoOk(p, now) { return p && !p.downed && !p.dev && !p.gpMorto && !(p.fl || 0) && nvOk(p) && !p.grabbed && !p.carriedBy && now >= (p.flungUntil || 0); }

/* ---------- investida do javali ---------- */
function gpAcerta(m, G0, p, now) {
  const g = m.gp, d = MON[m.type]; g.f = 3; g.t0 = now;
  if (p.cav && typeof cvDesmonta === 'function') { let hh = null; try { hh = cvRec().h[p.cav]; } catch (e) { } cvDesmonta(p, '🐗 O javali meteu as presas nas patas do seu cavalo!'); if (hh) { try { cvFere(hh, 'FE', rint(14, 22), 'golpe', null); } catch (e) { } } }
  const ms = gpArremessa(p, -Math.cos(g.a), -Math.sin(g.a), G0.voo, { rag: 1, h: G0.alto, por: m.id });   /* voa por cima e cai atrás do javali */
  if (ms == null) return;
  const dano = Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * G0.dano), perna = Math.random() < 0.5 ? 'legL' : 'legR', art = Math.random() < G0.arteria, mid = m.id;
  setTimeout(() => { try { if (S.players[p.id] !== p || p.downed || p.gpMorto) return; const mm = S.monsters[mid] || null;
    damagePlayer(p, dano, mm, 0, 'legs', perna);
    if (art && !p.downed && p.body && p.bleed) { p.body[perna] = Math.min(p.body[perna], 10); p.bleed[perna] = 2; p.gpArt = perna; sendStat(p); Net.toOne(p.id, { t: 'wound', part: perna, st: 3 }); tell(p, '🩸 A presa rasgou a sua coxa e o sangue jorra: estanque já, ou você sangra até morrer.'); }
    if (!p.downed) knockPlayer(p, mm || { x: p.x + Math.cos(g.a), y: p.y + Math.sin(g.a) }, now_()); } catch (e) { } }, ms);
}
function gpBate(m, G0, now) { const g = m.gp; g.f = 4; g.t0 = now; m.stunUntil = now + G0.tonto; m.atk = null; m.nextAtk = now + G0.tonto + 300; m.gpNext = now + G0.tonto + gpCd(G0) * 0.5;
  m.hp = Math.max(1, m.hp - Math.round(MON[m.type].hp * G0.bate)); near(m.x, m.y, { t: 'shake', s: 5 }); near(m.x, m.y, { t: 'gpbate', id: m.id, x: m.x + Math.cos(g.a) * 0.5, y: m.y + Math.sin(g.a) * 0.5 }); }
/* ---------- lobo: derrubada em par e mordida na garganta (v1.418) ----------
   Fases (m.gp.f): 1 os dois se aproximam   2 encolhem as patas (prep)   3 o bote   4 dentes cravados, puxam para lados opostos (herói de costas no chão)
   5 o primeiro arrasta o herói pelo pé (o arrasto de sempre, wolfDragTick)   6 em cima do caído, a mordida na garganta (mata).
   Quem começa é a alcateia (js/bandos.js chama gpParComeca na rodada em que dois entram pelas costas). Esquiva no instante do bote faz o lobo errar;
   só derruba se os DOIS acertarem. Ferir o lobo que segura faz soltar. */
function gpLoboFim(m, G0, now, curto) { const g = m.gp; if (g && g.f === 5) { const q = S.players[g.id]; if (q) { if (q.dragBy === 'w:' + m.id) { q.dragBy = null; q.dragMode = null; } if (!q.downed) { q.gpArr = 0; q.knockUntil = Math.min(q.knockUntil || 0, now + 500); q.stunUntil = Math.min(q.stunUntil || 0, now + 500); sendStat(q); } } m.dragging = null; }
  if (g && g.f === 6) { const q = S.players[g.id]; if (q && q.gpGarg === m.id) q.gpGarg = null; }
  m.gp = null; m.gpNext = now + (curto ? 800 : 1500); m.nextAtk = Math.max(m.nextAtk || 0, now + G0.recua); if (m.bF) { m.bF = 'anel'; m.bRec = now + 800; } }
function gpParComeca(a, b, p, now) { const G0 = GOLPE.wolf; if (!a || !b || a === b || a.gp || b.gp || !gpAlvoOk(p, now) || p.cav) return false;
  for (const [m, o, lado] of [[a, b, 1], [b, a, -1]]) { m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, par: o.id, lado, d: 0, hp0: m.hp }; m.wander = null; m.path = null; m.ac = 0; if (m.bF) m.bF = 'anel'; }
  return true; }
function gpDerruba(a, b, p, G0, now) {
  const d = MON[a.type], dano = Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * G0.dano), perna = Math.random() < 0.5 ? 'legL' : 'legR', braco = Math.random() < 0.5 ? 'armA' : 'armB';
  damagePlayer(p, dano, a, 0, 'legs', perna); if (!p.downed && !p.gpMorto) damagePlayer(p, Math.round(dano * 0.8), b, 0, 'arms', braco);
  if (p.downed || p.gpMorto || p.dev || (typeof buffOn === 'function' && buffOn(p, 'iron'))) { gpLoboFim(a, G0, now); gpLoboFim(b, G0, now); return; }   /* já caiu de vez (o arrasto de sempre assume) ou não pode ser derrubado */
  const ms = G0.puxa + G0.arrasta + 300; p.knockUntil = now + ms; p.stunUntil = now + ms; p.parry = null; p.atk = null; p.sit = null; if (p.carrying && typeof dropCarried === 'function') dropCarried(p);
  near(p.x, p.y, { t: 'knock', k: 'p', id: p.id, ax: (a.x + b.x) / 2, ay: (a.y + b.y) / 2, ms }); sendStat(p); tell(p, '🐺 Dois lobos cravaram os dentes na sua perna e no seu braço e o derrubaram: a alcateia o arrasta. Só um aliado ferindo o lobo o solta.');
  for (const m of [a, b]) { m.gp.f = 4; m.gp.t0 = now; m.gp.hp0 = m.hp; m.gp.a = Math.atan2(p.y - m.y, p.x - m.x); m.atk = null; } }
function gpLobo(m, G0, now, dt) {
  const g = m.gp, d = MON[m.type];
  if (!g) {   /* mordida na garganta de quem já caiu de vez */
    if (!m.bando || m.atk || m.dragging || now < (m.stunUntil || 0) || now < (m.gpNext || 0) || (m.flee && m.flee.until > now)) return false;
    const p = m.aggro && S.players[m.aggro]; if (!p || !p.downed || p.gpMorto || p.dev || p.carriedBy || p.tied) return false;
    p.downed.gpT0 = p.downed.gpT0 || now; if (now - p.downed.gpT0 < G0.garg.espera) return false;
    const o = p.gpGarg != null && S.monsters[p.gpGarg]; if (o && o !== m && o.gp && o.gp.f === 6) return false;
    const dg = Math.hypot(p.x - m.x, p.y - m.y);
    if (dg > G0.garg.raio) {   /* v1.418: um lobo do anel (um só) vai até o caído, mesmo que outro o esteja arrastando */
      const v = p.gpVai != null && S.monsters[p.gpVai]; if (v && v !== m && v.hp > 0 && v.aggro === p.id && now < (p.gpVaiT || 0) && Math.hypot(p.x - v.x, p.y - v.y) <= dg + 0.3 /* v1.420: o mais perto toma a vez; o de trás ficava barrado pela alcateia e ninguém chegava */) return false;
      if (dg > 9) return false; p.gpVai = m.id; p.gpVaiT = now + 1500; m.wander = null;
      if (dg < 2.2) { const v = Math.min(dg - 1, (d.speed || 2.8) * 1.5 * (dt || 0.1)), nx = m.x + (p.x - m.x) / dg * v, ny = m.y + (p.y - m.y) / dg * v; if (canStand(nx, ny)) { m.x = nx; m.y = ny; return true; } }   /* os outros do anel não deixavam o último passo acontecer: a alcateia ficava parada em volta do caído */
      chase(m, p.x, p.y, (d.speed || 2.8) * 1.5 * (dt || 0.1), now); return true; }
    m.gp = { f: 6, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, hp0: m.hp, d: 0 }; p.gpGarg = m.id; if (typeof p.dragBy === 'string' && p.dragBy.slice(0, 2) === 'w:') { const ar = S.monsters[p.dragBy.slice(2)]; if (ar && ar !== m) ar.dragging = null; p.dragBy = null; p.dragMode = null; }   /* quem arrastava larga: o corpo para */ m.wander = null; m.path = null; return true;
  }
  const p = S.players[g.id], par = g.par != null ? S.monsters[g.par] : null, parOk = par && par.hp > 0 && par.gp && par.gp.par === m.id;
  if (now < (m.stunUntil || 0) || (m.flee && m.flee.until > now)) { gpLoboFim(m, G0, now); return false; }
  if (g.f === 6) { if (!p || !p.downed || p.gpMorto || p.carriedBy || m.hp < g.hp0 || Math.hypot(p.x - m.x, p.y - m.y) > G0.garg.raio + 0.5) { gpLoboFim(m, G0, now); m.gpNext = now + G0.garg.cd; return false; }
    g.a = Math.atan2(p.y - m.y, p.x - m.x); m.atk = null;
    if (now - g.t0 >= G0.garg.prep) { gpLoboFim(m, G0, now); gpMata(p, m, '🐺 A alcateia fechou os dentes na sua garganta.'); } return true; }
  if (g.f === 5) { if (!p || p.gpMorto || m.dragging !== g.id || m.hp < g.hp0) { gpLoboFim(m, G0, now); return false; }
    if (!p.downed) { p.knockUntil = Math.max(p.knockUntil || 0, now + 300); p.stunUntil = Math.max(p.stunUntil || 0, now + 300); } g.a = Math.atan2(p.y - m.y, p.x - m.x); return false; }   /* o arrasto em si é o de sempre (wolfDragTick) */
  if (g.f === 4) { if (!p || p.gpMorto || p.carriedBy) { gpLoboFim(m, G0, now); return true; }
    if (m.hp < g.hp0) { if (g.lado === 1 && !p.downed) { p.knockUntil = Math.min(p.knockUntil, now + 500); p.stunUntil = Math.min(p.stunUntil, now + 500); sendStat(p); if (parOk) gpLoboFim(par, G0, now); } gpLoboFim(m, G0, now); return true; }   /* ferido, larga */
    g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (now - g.t0 >= G0.puxa) { if (g.lado !== 1) { if (!parOk) { if (!p.downed) { p.knockUntil = Math.min(p.knockUntil, now + 500); p.stunUntil = Math.min(p.stunUntil, now + 500); sendStat(p); } } gpLoboFim(m, G0, now); return true; }
      g.f = 5; g.t0 = now; g.hp0 = m.hp; m.dragging = p.id; m.dragUntil = now + G0.arrasta; m.dragA = null; p.dragBy = 'w:' + m.id; p.dragMode = 'foot'; p.gpArr = now + G0.arrasta + 200; }
    return true; }
  /* fases 1 a 3: os dois precisam continuar no golpe */
  const Bd = m.bando && S.bandos && S.bandos[m.bando], fogo = g.f <= 2 && Bd && Bd.largo;   /* tocha ou fogueira: desistem antes do bote */
  if (!gpAlvoOk(p, now) || p.cav || !parOk || fogo) { if (g.f === 3 && g.res != null) { } else { if (parOk) gpLoboFim(par, G0, now, 1); gpLoboFim(m, G0, now, 1); return false; } }
  const dd = Math.hypot(p.x - m.x, p.y - m.y);
  if (g.f === 1) { if (now - g.t0 > G0.aprox) { gpLoboFim(par, G0, now, 1); gpLoboFim(m, G0, now, 1); return false; }
    g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (dd > G0.chega) chase(m, p.x, p.y, (d.speed || 2.8) * 1.6 * (dt || 0.1), now); else { g.pronto = 1; if (par.gp.pronto) { for (const q of [m, par]) { q.gp.f = 2; q.gp.t0 = now; q.path = null; } } }
    return true; }
  if (g.f === 2) { if (now - g.t0 < G0.prep - G0.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (now - g.t0 >= G0.prep) { const l = dd || 1, k = Math.max(0, dd - 0.6) / l; g.f = 3; g.t0 = now; g.sx = m.x; g.sy = m.y; g.tx = m.x + (p.x - m.x) * k; g.ty = m.y + (p.y - m.y) * k; g.res = null; }
    return true; }
  if (g.f === 3) { const k = Math.min(1, (now - g.t0) / G0.salto), nx = g.sx + (g.tx - g.sx) * k, ny = g.sy + (g.ty - g.sy) * k;
    if (g.res == null) { if (canStand(nx, ny, 0, 0.25)) { m.x = nx; m.y = ny; } if (k >= 1) g.res = gpAlvoOk(p, now) && !p.cav && now >= (p.dodgeUntil || 0) && Math.hypot(p.x - m.x, p.y - m.y) <= G0.alcance ? 1 : 0; }
    if (g.res == null) return true;
    if (parOk && par.gp.f === 3 && par.gp.res == null && now - g.t0 < G0.salto + 250) return true;   /* espera o outro pousar */
    const dois = g.res === 1 && parOk && par.gp.f === 3 && par.gp.res === 1;
    if (dois) { const a = g.lado === 1 ? m : par, b = g.lado === 1 ? par : m; gpDerruba(a, b, p, G0, now); return true; }
    for (const q of parOk ? [m, par] : [m]) { const acertou = q.gp && q.gp.res === 1; gpLoboFim(q, G0, now, 1); if (acertou) q.nextAtk = now; }   /* só um acertou: vale a mordida comum; os dois erraram: voltam ao anel */
    return false; }
  gpLoboFim(m, G0, now); return false;
}
/* ---------- ratazanas da peste: cobrir o caído (v1.418) ----------
   Só o enxame (bando 'enxame', js/bandos.js). Com o alvo derrubado (knockUntil) ou caído de vez (downed), as que estão a até G0.vai casas
   correm para ele e, a G0.raio, sobem no corpo (fase 5: cada uma num lugar em cima dele, roendo). Em quem só foi derrubado, mordem mais rápido.
   Em quem caiu de vez: com G0.min ou mais em cima corre o tempo G0.devora; chegou ao fim, devoram (gpMata). Ferida, a ratazana pula fora e
   leva G0.desce para voltar; com menos de G0.min o tempo zera. Fogo e água espantam todas (bdSusto). */
function gpRatoDesce(m, G0, now, ms) { const g = m.gp; m.gp = null; m.gpNext = now + (ms || 0); m.nextAtk = Math.max(m.nextAtk || 0, now + G0.recua); if (!g || g.f !== 5 || g.px == null) return;
  const s = g.s | 0, a = (s % 12) * GP_TAU / 12 + 0.4; for (const r of s < 12 ? [1.25, 1.9, 2.6] : [1.9, 2.6]) { const x = g.px + Math.cos(a) * r, y = g.py + Math.sin(a) * r; let livre = canStand(x, y, 0, 0.3) && !monsterAtPos(x, y, m) /* nem em cima de outra que já estava em volta */; if (livre) for (const id in S.players) { const o = S.players[id]; if (!o.downed && Math.abs(o.x - x) < 0.8 && Math.abs(o.y - y) < 0.8) { livre = false; break; } }   /* nem em cima de quem está de pé (ficaria presa nele) */ if (livre) { m.x = x; m.y = y; m.path = null; break; } } }   /* pula para fora, cada uma para o seu lado (o lugar em cima do corpo vira um ângulo da roda): em cima elas ficam empilhadas, e empilhadas não conseguiriam andar */
function gpRatoSai(m, now, ms) { if (m.gp) gpRatoDesce(m, GOLPE.rat, now, ms || 0); }
function gpRato(m, G0, now, dt) {
  const g = m.gp, B = typeof bdEnx === 'function' ? bdEnx(m) : null;
  if (!B) { if (g) m.gp = null; return false; }
  const p = S.players[g ? g.id : B.alvo], queima = (m._burnT || 0) > now || (m.est && ((m.est.burn || 0) > now || (m.est.wet || 0) > now));
  if (!bdCaido(p, now) || queima || now < (m.stunUntil || 0) || m.gripBy || (m.flee && m.flee.until > now)) { if (g) gpRatoDesce(m, G0, now, 400); return false; }
  if (!g) {
    if (now < (m.gpNext || 0) || m.atk || (m.aggro && m.aggro !== p.id && S.players[m.aggro])) return false;   /* espantada há pouco, ou brigando com quem veio acudir */
    const dd = Math.hypot(p.x - m.x, p.y - m.y); if (dd > G0.vai) return false;
    m.ac = 0; m.wander = null;
    if (dd > G0.raio) { chase(m, p.x, p.y, bdVel(m, MON[m.type], now) * (dt || 0.1) * G0.corre, now); return true; }
    let usados = 0; for (const id of B.ids) { const o = S.monsters[id]; if (o && o.gp && o.gp.f === 5 && o.gp.id === p.id) usados |= 1 << o.gp.s; }
    let s = 0; while (s < 15 && (usados >> s) & 1) s++;
    m.gp = { f: 5, t0: now, a: 0, id: p.id, hp0: m.hp, s, d: 0, prox: now + G0.morde[0] * Math.random() }; m.path = null; if (m.bF) m.bF = 'roda';
  }
  const q = m.gp;
  q.px = p.x; q.py = p.y;   /* onde está o corpo (para pular fora dele depois, mesmo que o herói renasça longe) */
  if (m.hp < q.hp0) { gpRatoDesce(m, G0, now, G0.desce); return false; }   /* ferida: pula fora */
  const as = -Math.PI / 4 + 0.25 + ((q.s * 0.618 + 0.3) % 1) * (Math.PI - 0.5), rs = G0.espalha[0] + (G0.espalha[1] - G0.espalha[0]) * ((q.s * 0.382 + 0.15) % 1), tx = p.x + Math.cos(as) * rs, ty = p.y + Math.sin(as) * rs;   /* sempre do lado da câmera (x + y maior que o do herói): são desenhadas depois do corpo; o cliente as sobe para cima dele (gpCliRato) */
  m.x += (tx - m.x) * 0.4; m.y += (ty - m.y) * 0.4; q.a = q.s * 2.39996 + 0.6; m.atk = null;   /* cada uma no seu lugar em cima do corpo, virada para um lado */
  if (p.gpMorto) return true;   /* já o devoraram: continuam em cima até o corpo sumir */
  if (now >= (B.cobProx || 0)) { B.cobProx = now + 250;
    if (bdSusto(p)) { bdEspanta(B, bdVivos(B), p, now); return false; }
    if (p.downed) { let n = 0; for (const id of B.ids) { const o = S.monsters[id]; if (o && o.hp > 0 && o.gp && o.gp.f === 5 && o.gp.id === p.id) n++; }
      if (n < G0.min) B.cobT = 0;
      else { if (!B.cobT || B.cobId !== p.id) { B.cobT = now; B.cobId = p.id; if (!p.downed.ratAviso) { p.downed.ratAviso = 1; tell(p, '🐀 As ratazanas sobem em você e começam a roer: se ninguém as espantar, vão devorá-lo.'); } }
        if (now - B.cobT >= G0.devora) { B.cobT = 0; gpMata(p, m, '🐀 As ratazanas o cobriram e o devoraram.'); return true; } } } }
  if (!p.downed && now >= q.prox) { const d = MON[m.type]; q.prox = now + G0.morde[0] + Math.random() * (G0.morde[1] - G0.morde[0]); damagePlayer(p, Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * G0.dano), m, 0); }   /* só derrubado: mordem mais rápido */
  return true;
}
/* devolve true quando o golpe especial tomou conta do monstro neste passo */
function gpPensa(m, now, dt) {
  const G0 = GOLPE[m.type]; if (!G0 || !(m.hp > 0)) return false;
  if (G0.k === 'derrubada') return gpLobo(m, G0, now, dt);
  if (G0.k === 'cobre') return gpRato(m, G0, now, dt);
  if (G0.k === 'salt' || G0.k === 'trasgo' || G0.k === 'urso' || G0.k === 'desert' || G0.k === 'tecela' || G0.k === 'kappa' || G0.k === 'meiga' || G0.k === 'estepe' || G0.k === 'draugr' || G0.k === 'ghul' || G0.k === 'trollm' || G0.k === 'fatuo' || G0.k === 'lobis' || G0.k === 'harpia' || G0.k === 'varrick' || G0.k === 'duarte' || G0.k === 'dula' || G0.k === 'cuele' || G0.k === 'joro' || G0.k === 'reitroll' || G0.k === 'oni' || G0.fora) return false;   /* js/salteadores.js, js/trasgo.js, js/urso.js, js/desertores.js, js/tecela.js, js/kappa.js, js/meiga.js e js/estepes.js cuidam das fases */
  const g = m.gp;
  if (g && g.f === 4) { if (now >= (m.stunUntil || 0)) m.gp = null; return false; }   /* tonto: o atordoamento comum segura o bicho */
  if (g && now < (m.stunUntil || 0)) { m.gp = null; m.gpNext = now + 3000; return false; }   /* atordoado no meio (chute, magia): o golpe morre */
  if (!g) {
    if (m.atk || now < (m.stunUntil || 0) || now < (m.gpNext || 0) || m.gripBy || m.dragging || m.returning || (m.flee && m.flee.until > now) || m.sleep) return false;
    const p = m.aggro && S.players[m.aggro]; if (!gpAlvoOk(p, now)) return false;
    const dd = Math.hypot(p.x - m.x, p.y - m.y); if (dd < G0.dmin || dd > G0.dmax || !gpLivre(m.x, m.y, p.x, p.y)) return false;
    m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; m.wander = null; m.ac = 0; return true;
  }
  if (g.f === 1) { const p = S.players[g.id]; if (!gpAlvoOk(p, now)) { gpFim(m, G0, now); return true; }
    if (now - g.t0 < G0.prep - G0.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x);   /* acompanha o alvo; nos últimos instantes o rumo trava */
    if (now - g.t0 >= G0.prep) { g.f = 2; g.t0 = now; g.d = 0; } return true; }
  if (g.f === 2) { let falta = G0.vel * Math.min(0.25, dt || 0.1); const ux = Math.cos(g.a), uy = Math.sin(g.a);
    while (falta > 1e-6) { const s = Math.min(0.15, falta); falta -= s; const nx = m.x + ux * s, ny = m.y + uy * s;
      for (const id in S.players) { const p = S.players[id]; if (!gpAlvoOk(p, now) || Math.hypot(p.x - nx, p.y - ny) > G0.raio) continue;
        if (now < (p.dodgeUntil || 0)) continue;   /* esquivou no último instante: o javali passa direto */
        m.x = nx; m.y = ny; gpAcerta(m, G0, p, now); return true; }
      if (!canStand(nx, ny, 0, 0.3)) { const gr = WORLD.ground[tileAt(nx, ny)]; if (gr === T.WATER || gr === T.CLIFF) gpFim(m, G0, now); else gpBate(m, G0, now); return true; }
      m.x = nx; m.y = ny; g.d += s; if (g.d >= G0.max) { gpFim(m, G0, now); return true; } }
    return true; }
  if (g.f === 3) { if (now - g.t0 >= G0.ergue) gpFim(m, G0, now); return true; }
  m.gp = null; return false;
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('monsterThink', 'golpes.fisica', function (next, m, players, now, dt) { let feito = false; try { feito = gpPensa(m, now, dt); } catch (e) { m.gp = null; console.warn('golpes', e); } if (feito) return; return next(m, players, now, dt); }, 46170);
  /* quem está morrendo de um golpe mortal não leva mais nada */
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'golpes.morto', function (next, p, ...r) { if (p && p.gpMorto) return; return next(p, ...r); }, 46170);
  /* artéria rompida: estancou, passa; caiu sangrando, morre */
  if (typeof bodyTick === 'function') Nae.gancho('bodyTick', 'golpes.arteria', function (next, p, now, dt) { const r = next(p, now, dt);
    try { if (p && p.gpArt) { if (!p.bleed || !((p.bleed[p.gpArt] || 0) >= 1.5)) p.gpArt = null; else if (p.downed) gpMata(p, null, '🩸 Você sangrou até a morte pela coxa rasgada.', 1800); } } catch (e) { } return r; }, 46170);
}

/* ---------- cliente ---------- */
const GP_POSE = { 1: ['atk_raspa', 1000, 12, 0], 2: ['atk_investe', 360, 8, 1], 3: ['atk_ergue', 420, 8, 0], 4: ['atk_tonto', 1300, 12, 1] };   /* fase: [pose, duração, quadros, repete] */
/* lê a fase e o ângulo que vieram na linha de estado */
function gpCliLe(e, flags, now) { const gf = (flags >> 12) & 7; if (gf !== (e.gf || 0)) { e.gf = gf; e.gfT0 = now; }
  if (gf && typeof dirFromVec === 'function') { const a = ((flags >> 15) & 15) / 16 * GP_TAU; e.srvDir = dirFromVec(Math.cos(a), Math.sin(a), e.dir || 0); if (gf !== 2) e.dir = e.srvDir; } else if (e.srvDir != null && !gf) e.srvDir = null; }
const GP_POSE_T = { rat: { 5: ['atk_roe', 620, 12, 1] } /* v1.418: roendo em cima do caído (a pose é ratoPose, em js/render3d.js) */, wolf: { 2: ['atk_bote', 900, 12, 0], 3: ['atk_salto', 300, 8, 0], 4: ['atk_puxa', 620, 12, 1], 5: ['atk_puxa', 620, 12, 1], 6: ['atk_garganta', 700, 12, 1] } };   /* v1.418: fases próprias por criatura */
function gpCliPose(e, now) { const P = (GP_POSE_T[e.type] || GP_POSE)[e.gf]; if (!P || !GOLPE[e.type]) return null; const t = (now - (e.gfT0 || now)) / P[1]; return [P[0], P[3] ? Math.floor(t * P[2]) % P[2] : Math.min(P[2] - 1, Math.max(0, Math.floor(t * P[2])))]; }
/* poses da criatura para cada fase. Chamado sempre (ak nulo zera o que as poses mexem a mais). Devolve true se posou. */
function gpPoseCriatura(type, C, ak, atk) {
  if (!C || !C.legs) return false; const K = C.knee || [];
  C.body.rotation.z = 0; C.body.position.x = 0; if (C.head) { C.head.rotation.z = 0; C.head.rotation.y = 0; } for (const j of C.legs) j.rotation.z = 0; for (const j of K) j.rotation.x = 0; if (C.tail && K.length) C.tail.rotation.x = 0;
  if (C.nk) C.nk.rotation.x = 0; if (C.jaw) C.jaw.rotation.x = atk >= 0 && !ak ? 0.75 * Math.sin(Math.min(1, atk / 7) * Math.PI) : 0; if (C.ears) for (const o of C.ears) o.rotation.x = atk >= 0 && !ak ? -0.9 : 0;   /* v1.418: lobo novo (mordida comum: boca aberta, orelhas para trás) */
  if (!ak) return false;
  if (C.jaw && gpPoseLobo(C, ak, atk)) return true;
  if (ak === 'atk_uivo' || ak === 'atk_bote') {   /* js/bandos.js: o uivo curto (chamado de socorro, alfa que escolheu o alvo) e o encolher das patas antes do bote; valem para qualquer criatura com cabeça */
    const H = C.head, L = C.legs; if (!H) return false; const by = C.by0 != null ? C.by0 : C.body.position.y, t = Math.max(0, atk) / 11, kn = (i, v) => { if (K[i]) K[i].rotation.x = v; }, pata = (i, v) => { if (L[i]) L[i].rotation.x = v; };
    if (ak === 'atk_uivo') { const k = Math.sin(Math.min(1, t * 3) * Math.PI / 2) * (1 - Math.max(0, (t - 0.8) / 0.2));   /* cabeça para o alto, o peito sobe um pouco, as patas de trás cedem */
      H.rotation.x = -1.0 * k; if (C.neck) C.neck.rotation.x = -0.45 * k; if (C.nk) C.nk.rotation.x = -0.5 * k; if (C.jaw) C.jaw.rotation.x = 0.4 * k; if (C.ears) for (const o of C.ears) o.rotation.x = -0.8 * k; if (C.tail && C.jaw) C.tail.rotation.x = 0.55 * k; C.body.rotation.x = -0.18 * k; C.body.position.z = -0.03 * k; C.body.position.y = by;
      if (L.length === 4) { pata(0, 0.1 * k); pata(1, 0.1 * k); pata(2, -0.22 * k); pata(3, -0.22 * k); kn(2, 0.4 * k); kn(3, 0.4 * k); } }
    else { const k = Math.sin(Math.min(1, t * 2.2) * Math.PI / 2);   /* senta nas patas de trás, cabeça baixa, pronto para saltar */
      if (C.nk) C.nk.rotation.x = 0.3 * k; if (C.ears) for (const o of C.ears) o.rotation.x = -1.15 * k; if (C.tail && C.jaw) C.tail.rotation.x = -0.25 * k;
      H.rotation.x = 0.38 * k; C.body.rotation.x = -0.17 * k; C.body.position.z = -0.09 * k; C.body.position.y = by - 0.05 * k;
      if (L.length === 4) { pata(0, -0.28 * k); pata(1, -0.28 * k); pata(2, -0.55 * k); pata(3, -0.55 * k); kn(2, 1.1 * k); kn(3, 1.1 * k); } }
    return true; }
  if (!GOLPE[type] || !/^atk_(raspa|investe|ergue|tonto)$/.test(ak)) return false;
  const L = C.legs, by = C.by0 != null ? C.by0 : C.body.position.y, H = C.head, kn = (i, v) => { if (K[i]) K[i].rotation.x = v; }, lerp = (x, y, t) => x + (y - x) * t;
  if (ak === 'atk_raspa') { const t = atk / 11, fim = Math.max(0, Math.min(1, (t - 0.74) / 0.26)), c = (t / 0.74 * 2) % 1;   /* raspa o chão duas vezes com a pata, a cabeça desce, e no fim senta nas patas de trás, pronto para arrancar */
    if (t < 0.74) { if (c < 0.45) { L[0].rotation.x = lerp(0.3, -0.9, c / 0.45); kn(0, 1.25 * Math.sin(Math.PI * c / 0.45)); } else { L[0].rotation.x = lerp(-0.9, 0.3, (c - 0.45) / 0.55); kn(0, 0); } L[1].rotation.x = 0.06; }
    else { L[0].rotation.x = L[1].rotation.x = -0.3 * fim; }
    L[2].rotation.x = L[3].rotation.x = -0.1 * t - 0.5 * fim; kn(2, 0.2 * t + 1.0 * fim); kn(3, 0.2 * t + 1.0 * fim);
    C.body.rotation.x = 0.05 + 0.13 * Math.min(1, t / 0.74) - 0.2 * fim; C.body.position.z = -0.03 * t - 0.1 * fim; C.body.position.y = by - 0.015 * t - 0.05 * fim;
    if (H) { H.rotation.x = 0.15 + 0.62 * Math.min(1, t / 0.6) + (t < 0.74 && c < 0.45 ? 0.14 * Math.sin(Math.PI * c / 0.45) : 0) + 0.12 * fim; H.rotation.z = t < 0.74 ? 0.14 * Math.sin(t / 0.74 * Math.PI * 4) : 0; }
    if (C.tail && K.length) C.tail.rotation.x = -1.5 * Math.min(1, t * 2); }
  else if (ak === 'atk_investe') { const ph = atk / 8 * GP_TAU, pat = (i, o) => { const a = Math.sin(ph + o); L[i].rotation.x = -0.15 - 0.95 * a; kn(i, 1.1 * Math.max(0, Math.cos(ph + o))); };   /* galope: as da frente quase juntas, as de trás quase juntas */
    pat(0, 0); pat(1, 0.4); pat(2, 2.4); pat(3, 2.8);
    C.body.rotation.x = 0.12 + 0.1 * Math.sin(ph + 1.1); C.body.position.y = by + 0.05 * Math.sin(ph + 0.4) - 0.02; C.body.position.z = 0.06;
    if (H) H.rotation.x = 0.62 - 0.1 * Math.sin(ph + 1.1); if (C.tail && K.length) C.tail.rotation.x = -1.7; }
  else if (ak === 'atk_ergue') { const t = atk / 7, up = Math.sin(Math.min(1, t * 1.8) * Math.PI / 2), volta = Math.max(0, (t - 0.72) / 0.28), k = up * (1 - 0.5 * volta);   /* a cabeça chicoteia para cima, a frente do corpo sobe e as patas da frente saem do chão */
    if (H) H.rotation.x = 0.62 - 1.75 * k; C.body.rotation.x = 0.14 - 0.54 * k; C.body.position.y = by + 0.02 * k; C.body.position.z = 0.06 + 0.04 * k;
    L[0].rotation.x = -0.95 * k; L[1].rotation.x = -0.75 * k; kn(0, 1.3 * k); kn(1, 1.1 * k);
    L[2].rotation.x = L[3].rotation.x = -0.3 * k; kn(2, 1.4 * k); kn(3, 1.4 * k); if (C.tail && K.length) C.tail.rotation.x = -1.7; }
  else { const ph = atk / 12 * GP_TAU;   /* tonto: patas abertas, a cabeça pesa e balança, o corpo oscila */
    if (H) { H.rotation.x = 0.55 + 0.12 * Math.sin(ph * 2); H.rotation.z = 0.42 * Math.sin(ph); H.rotation.y = 0.18 * Math.sin(ph + 1.2); }
    C.body.rotation.z = 0.1 * Math.sin(ph + 0.8); C.body.rotation.x = 0.07; C.body.position.x = 0.03 * Math.sin(ph); C.body.position.y = by - 0.05; C.body.position.z = -0.05;
    L.forEach((j, i) => { j.rotation.z = (i % 2 ? -1 : 1) * 0.3; j.rotation.x = (i < 2 ? -0.22 : 0.2) + 0.05 * Math.sin(ph + i); kn(i, 0.18 + 0.08 * Math.sin(ph + i * 1.7)); }); }
  return true;
}
/* v1.418: poses próprias do lobo (derrubada em par e mordida na garganta). Devolve true se posou. */
function gpPoseLobo(C, ak, atk) {
  if (!/^atk_(salto|puxa|garganta|espreita)$/.test(ak)) return false;
  const L = C.legs, K = C.knee, H = C.head, by = C.by0 != null ? C.by0 : C.body.position.y, orelha = v => { for (const o of C.ears) o.rotation.x = v; };
  if (ak === 'atk_salto') { const t = Math.max(0, atk) / 7, ar = Math.sin(Math.PI * Math.min(1, t));   /* o bote: corpo esticado no ar, patas da frente à frente, boca aberta */
    L[0].rotation.x = L[1].rotation.x = -1.15; K[0].rotation.x = K[1].rotation.x = 0.35; L[2].rotation.x = L[3].rotation.x = 1.0 - 0.5 * t; K[2].rotation.x = K[3].rotation.x = 0.25;
    C.body.rotation.x = -0.3 + 0.35 * t; C.body.position.y = by + 0.2 * ar; C.body.position.z = 0.1 * t; C.nk.rotation.x = 0.1; H.rotation.x = -0.25 + 0.35 * t; C.jaw.rotation.x = 0.8; orelha(-1.1); C.tail.rotation.x = 0.7; }
  else if (ak === 'atk_puxa') { const ph = atk / 12 * GP_TAU, s = Math.sin(ph * 2);   /* dentes cravados, puxando para trás: traseira baixa, patas da frente fincadas, a cabeça sacode */
    L[0].rotation.x = L[1].rotation.x = -0.6; K[0].rotation.x = K[1].rotation.x = 0.12; L[2].rotation.x = L[3].rotation.x = -0.55; K[2].rotation.x = K[3].rotation.x = 1.15;
    C.body.rotation.x = -0.12; C.body.position.y = by - 0.11; C.body.position.z = -0.07 + 0.05 * Math.sin(ph); C.nk.rotation.x = 0.4; H.rotation.x = 0.42; H.rotation.z = 0.4 * s; H.rotation.y = 0.3 * s; C.jaw.rotation.x = 0.3; orelha(-1.15); C.tail.rotation.x = 0.35; }
  else if (ak === 'atk_garganta') { const ph = atk / 12 * GP_TAU, s = Math.sin(ph * 2);   /* em cima do caído: patas da frente abertas, a cabeça desce e sacode */
    L[0].rotation.z = 0.28; L[1].rotation.z = -0.28; L[0].rotation.x = L[1].rotation.x = -0.25; K[0].rotation.x = K[1].rotation.x = 0.3; L[2].rotation.x = L[3].rotation.x = 0.15;
    C.body.rotation.x = 0.2; C.body.position.y = by - 0.05; C.nk.rotation.x = 0.75; H.rotation.x = 0.7; H.rotation.z = 0.45 * s; H.rotation.y = 0.25 * s; C.jaw.rotation.x = 0.35 + 0.1 * s; orelha(-1.0); C.tail.rotation.x = 0.5; }
  else { const ph = atk / 12 * GP_TAU;   /* espreita: cabeça baixa na linha do dorso, orelhas deitadas, cauda baixa */
    C.nk.rotation.x = 0.55; H.rotation.x = -0.2 + 0.04 * Math.sin(ph); C.body.position.y = by - 0.04; C.body.rotation.x = 0.04; orelha(-1.1); C.tail.rotation.x = -0.3; C.jaw.rotation.x = 0.12; L.forEach((j, i) => { K[i].rotation.x = 0.25; j.rotation.x = -0.12; }); }
  return true;
}
/* v1.418: ratazana roendo em cima do caído: o servidor a põe colada no herói, do lado da câmera; aqui ela sobe para cima do corpo deitado (que o ragdoll pode ter levado um pouco para o lado) */
function gpCliRato(e, sx, sy) { let F = null, bd = 1.1; for (const id in G.players) { const q = G.players[id], d = Math.hypot(q.rx - e.rx, q.ry - e.ry); if (d < bd) { bd = d; F = FALLS['p' + id] || FALLS['kp' + id] || null; } }
  const a = iso(0, 0), b = iso(0.28, 0.28); return [sx + (F ? F.ox || 0 : 0), sy + (F ? F.oy || 0 : 0) - (b.sy - a.sy)]; }
if (typeof drawMonsterEntity === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('drawMonsterEntity', 'golpes.rato', function (next, ctx, e, sx, sy, now) {
  if (e && e.type === 'rat') { if (e.gf === 5) { try { const q = gpCliRato(e, sx, sy); sx = q[0]; sy = q[1]; } catch (err) { } }
    if (G.lights && e.visible && !e.dieAt && !FALLS['m' + e.id] && e.hp > 0) G.lights.push({ x: sx, y: sy - 7, r: 6, c: '255,80,50', a: 0.55 }); }   /* um brilho fraco e avermelhado em cada ratazana: no escuro da noite dá para ver o enxame (os olhos) */
  return next(ctx, e, sx, sy, now); }, 46178);
/* o herói arremessado voa em ragdoll: começa a queda no instante do golpe e o desenho a ergue no arco */
function gpCliVoo(e, m) { if (typeof startFall !== 'function' || typeof R3 === 'undefined' || !R3.ok || !e.fling) return; const key = 'fl' + e.id; delete FALLS[key];
  const F = startFall({ key, hero: { cls: e.cls, skin: e.skin, color: e.color }, cls: e.cls || 'knight', x: e.rx, y: e.ry, dir: e.dir || 0, ix: m.tx - m.fx, iy: m.ty - m.fy, force: 1.3, lost: e.lost || 0, pro: e.pro || 0, stand: e._spr });
  if (F) { e.fling.rag = 1; e.fling.h = m.h || 95; } }
/* desenha o voo; devolve true se desenhou */
function gpCliDesenhaVoo(ctx, e, sx, sy, now) { const f = e.fling, F = f && f.rag && FALLS['fl' + e.id]; if (!F) return false;
  const k = Math.min(1, (now - f.t0) / f.ms), s = fallSprite(F, now); if (!s) return false; ctx.imageSmoothingEnabled = true;
  if (k < 1) { const arco = Math.sin(Math.PI * k), lift = arco * f.h; softDab(ctx, sx, sy, 16 * (1 - arco * 0.55), '#000000', 0.3 * (1 - arco * 0.4));
    ctx.save(); ctx.translate(sx, sy - lift - 26); ctx.rotate(f.spin * k * GP_TAU); pblit(ctx, s, F.ox || 0, 26 + (F.oy || 0)); ctx.restore(); return true; }
  softDab(ctx, sx + (F.ox || 0), sy + (F.oy || 0), 16, '#000000', 0.3); pblit(ctx, typeof woundOf === 'function' && F.done ? woundOf(s, Math.max(1, woundLevel(e))) : s, sx + (F.ox || 0), sy + (F.oy || 0)); return true; }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'golpes.progEvent', function (next, m, now) {
  if (m.t === 'gpmorte') { const e = G.players[m.id]; if (e) { e.knockUntil = now + m.ms + 650; e.lastHit = [e.rx - m.ax, e.ry - m.ay]; const key = 'kp' + m.id, voo = FALLS['fl' + m.id];
      if (voo) FALLS[key] = voo; else if (!FALLS[key] && typeof startFall === 'function') startFall({ key, hero: { cls: e.cls, skin: e.skin, color: e.color }, cls: e.cls || 'knight', x: e.rx, y: e.ry, dir: e.dir || 0, ix: e.lastHit[0], iy: e.lastHit[1], force: 1.1, lost: e.lost || 0, pro: e.pro || 0, stand: e._spr });
      if (m.id === G.myId) { G.knockUntil = now + m.ms; G.path = null; G.pathGoal = null; G.shake = Math.max(G.shake, 9); if (typeof flashDamage === 'function') flashDamage(); } } return true; }
  if (m.t === 'gpbate') { try { const p = iso(m.x, m.y); for (let k = 0; k < 10; k++) spawnPart('dust', p.sx + (Math.random() - 0.5) * 18, p.sy - 4 - Math.random() * 12); for (let k = 0; k < 8; k++) spawnPart('chip', p.sx + (Math.random() - 0.5) * 10, p.sy - 8 - Math.random() * 12, { color: ['#8a5a2a', '#c89858', '#6a665e'][k % 3] }); } catch (e) { } return true; }
  return next(m, now); }, 46170);
