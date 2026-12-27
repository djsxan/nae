/* ============================================================
   URSO-PARDO (v1.419.0) — redesenho dos monstros, Anel 2 (primeira criatura).
   Enorme, sozinho e revidador (beh 'retal'; ataca também quem chega colado, js/fauna.js). No inverno hiberna (m.hib,
   js/bandos.js). Nada de aviso no chão nem texto sobre ele: o jogador lê tudo pelo corpo.
   · ABRAÇO (fases 1 e 3): ergue-se nas patas de trás e bufa de patas abertas por 1,2 s; quem ainda estiver na frente e perto
     é agarrado: não anda nem golpeia, e as costelas estalam por 2 s (dano no tronco em parcelas). Solta com ESPAÇO
     martelado (ou chute), ou quando um aliado tira URSO.abr.fere da vida do urso. No fim, morre quem estava com menos de
     35% da vida ao ser agarrado; quem estava melhor é largado no chão, ferido. Recuar, esquivar ou sair pelo lado evita.
   · PATADA (fases 2 e 4): recolhe uma pata por 0,8 s e varre de lado: o herói voa até 3 casas em ragdoll, com dano num braço
     ou no tronco. Escudo reduz o dano, não o voo. Montado: cai do cavalo.
   · CAÍDO DE VEZ (fase 5): fica rondando o corpo; se ninguém o distrai por 4 s, ergue-se, pisa e morde o crânio (1,5 s).
     Aliado ferindo o urso interrompe.
   · ISCA (fase 6): mel ou peixe cru largado no chão a até 6 casas: larga o alvo (menos quem está no abraço) e vai comer por
     8 s. Usar o mel ou o peixe da mochila ao ar livre, com um urso acordado a até 12 casas, larga no chão; sem urso por
     perto o mel continua sendo comida.
   · FOGO (fase 7): tocha ou fogueira o fazem hesitar e recuar um pouco, de tempos em tempos; não foge de vez.
   As feras da arena (m.colFera, Coliseu) lutam só com a mordida de sempre.
   Fases na linha de estado (m.gp.f, 3 bits; ver gpBits em js/golpes.js):
     1 de pé, patas abertas   2 pata recolhida   3 abraço   4 varrendo   5 em cima do caído   6 comendo   7 hesitando
   Números em URSO.
   ============================================================ */
const URSO = {
  abr: { ini: 1.45, prep: 1200, trava: 250, alcance: 1.5, arco: 0.85, dist: 0.4, dura: 2000, cada: 500, dano: 0.42, mata: 0.35, piso: 0.05, esc: 8, toque: 100, chute: 24, fere: 0.1, queda: 1800, cd: [9000, 13000], cdFalha: 5000, recua: 800 },
  pat: { ini: 1.5, prep: 800, trava: 200, varre: 200, volta: 400, alcance: 1.7, arco: 1.0, voo: 3, vooCav: 1.6, alto: 34, dano: 1.25, escudo: 0.4, cd: [4500, 7000], recua: 500 },
  caido: { larga: 9, espera: 4000, chega: 0.8, prep: 1500, bate: 100, fica: 1000, cd: 4000 },
  isca: { ve: 6, usa: 12, come: 8000, chega: 0.9, vai: 10000, dura: 40000, max: 3, fere: 0.05, ignora: 15000, calma: 6000, peixe: /^px_/ },
  fogo: { raio: 3, tocha: 4.5, perto: 2.5, cada: 400, recua: [1300, 2000], volta: [3500, 5500], dist: 4.2, vel: 0.8 },
};
const urRnd = a => a[0] + Math.random() * (a[1] - a[0]);
function urIscaDe(k) { return k === 'mel' ? 'm' : URSO.isca.peixe.test(k) ? 'x' : null; }
if (typeof LOOT !== 'undefined' && typeof INV_TOYS !== 'undefined') for (const k in LOOT) if (urIscaDe(k) && !/urso/.test(LOOT[k].desc)) {
  if (k !== 'mel') INV_TOYS[k] = 1;   /* o peixe cru passa a ser clicável na mochila (só para largar no chão) */
  LOOT[k].desc += k === 'mel' ? ' Com um urso acordado por perto, clicar larga o mel no chão: ele troca qualquer briga por isso.' : ' Com um urso acordado por perto, clicar larga o peixe no chão: ele troca qualquer briga por isso.'; }

/* ---------- servidor ---------- */
function urPreso(p) { return !!(p && p.gar && p.gar.k === 'urso'); }
function urSolta(p) { if (!urPreso(p)) return; const id = p.gar.m; p.gar = null; p.gripBy = null; if (p.dragBy === 'm:' + id) p.dragBy = null; p.choked = false; p.esc = 0; sendStat(p); }
/* o urso abre as patas: como = 'solto' (o preso se debateu), 'ferido' (um aliado), ou nada */
function urLarga(m, now, como) {
  const g = m.gp, A = URSO.abr; m.gp = null; if (!g || g.f !== 3) return; m.uAb = now + urRnd(A.cd); m.nextAtk = Math.max(m.nextAtk || 0, now + A.recua);
  const p = S.players[g.id]; if (!urPreso(p) || p.gar.m !== m.id) return; urSolta(p);
  if (p.downed || p.gpMorto) return;
  if (como === 'solto') { tell(p, '🐻 Você se desvencilhou do abraço do urso!'); m.stunUntil = Math.max(m.stunUntil || 0, now + 500); } else if (como === 'ferido') tell(p, '🐻 Feriram o urso e ele abriu as patas: você está solto.'); else tell(p, '🐻 O urso soltou você.');
}
function urPrende(m, p, now) {
  const g = m.gp; g.f = 3; g.t0 = now; g.id = p.id; g.hp0 = m.hp; g.n = 0; g.frac = p.hp / Math.max(1, p.maxHp); g.a = Math.atan2(p.y - m.y, p.x - m.x); m.atk = null; m.path = null;
  if (p.drag && typeof stopDrag === 'function') stopDrag(p); if (p.carrying && typeof dropCarried === 'function') dropCarried(p);
  p.gar = { k: 'urso', m: m.id, t0: now, deb: 0 }; p.gripBy = 'm:' + m.id; p.dragBy = 'm:' + m.id; p.choked = false; p.esc = 0; p.atk = null; p.atkQ = null; p.parry = null; p.drawT = null; p.casting = null; p.sit = null; p.walking = false; p.running = false;
  tell(p, '🐻 O urso fechou as patas em volta de você! Martele ESPAÇO para se soltar.'); sendStat(p);
}
function urDebate(p, chute) {
  const g = p.gar, now = now_(), m = S.monsters[g.m], A = URSO.abr; if (!m || !m.gp || m.gp.f !== 3 || m.gp.id !== p.id) { urSolta(p); return; }
  if (chute) { if (now < (p.kickT || 0)) return; p.kickT = now + 900; } else { if (now - (g.deb || 0) < A.toque) return; g.deb = now; }
  p.esc = (p.esc || 0) + (chute ? A.chute : A.esc); if (p.esc >= 100) urLarga(m, now, 'solto'); else sendStat(p);
}
function urAbraca(m, now, dt) {
  const g = m.gp, A = URSO.abr, p = S.players[g.id]; m.atk = null; m.wander = null; m.ac = 0;
  if (!urPreso(p) || p.gar.m !== m.id || p.downed || p.gpMorto) { urLarga(m, now); return; }
  if (g.hp0 - m.hp >= MON[m.type].hp * A.fere) { urLarga(m, now, 'ferido'); return; }
  const ca = Math.cos(g.a), sa = Math.sin(g.a), x = m.x + ca * A.dist, y = m.y + sa * A.dist; if (canStand(x, y, 0, 0.2)) { p.x = x; p.y = y; }
  p.dir = dirFromVecS(-ca, -sa); p.lastMv = now; p.walking = false; p.atk = null; p.parry = null; p.drawT = null;
  const n = Math.min(4, Math.floor((now - g.t0) / A.cada));
  if (n > g.n) { g.n = n; const d = MON[m.type], teto = Math.floor((p.hp - p.maxHp * A.piso) / 1.35), raw = Math.min(teto, Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * A.dano));   /* o aperto fere, mas não derruba antes da hora */
    if (raw > 0) damagePlayer(p, raw, m, 0, 'torso', 'torso'); if (n === 2 && S.players[p.id] === p && !p.downed) tell(p, '🦴 As suas costelas estalam.'); if (m.gp !== g || p.downed || p.gpMorto) { if (m.gp === g) urLarga(m, now); return; } }
  if (now - g.t0 < A.dura) return;
  m.gp = null; m.uAb = now + urRnd(A.cd); m.nextAtk = Math.max(m.nextAtk || 0, now + A.recua); urSolta(p);
  if (g.frac < A.mata) { gpMata(p, m, '🐻 O urso apertou até não sobrar uma costela inteira.'); return; }
  if (!p.dev && !(typeof buffOn === 'function' && buffOn(p, 'iron'))) { p.knockUntil = now + A.queda; p.stunUntil = now + A.queda; near(p.x, p.y, { t: 'knock', k: 'p', id: p.id, ax: m.x, ay: m.y, ms: A.queda }); }
  sendStat(p); tell(p, '🐻 O urso larga você no chão, com as costelas moídas.');
}
/* a patada: todos no arco da frente voam de lado */
function urVarre(m, now) {
  const g = m.gp, C = URSO.pat, d = MON[m.type]; let pegou = 0;
  for (const p of Object.values(S.players)) {
    if (p.dev || p.gpMorto || p.downed || (p.fl || 0) || (p.z || 0) >= 0.5 || p.carriedBy || p.riding || now < (p.flungUntil || 0)) continue;
    const dd = dist(m.x, m.y, p.x, p.y); if (dd > C.alcance || (dd > 0.35 && Math.abs(bdAng(Math.atan2(p.y - m.y, p.x - m.x) - g.a)) > C.arco)) continue;
    if (now < (p.dodgeUntil || 0)) { near(p.x, p.y, { t: 'whiff', id: p.id }); continue; }
    pegou = 1; let k = 1;
    if (hasShield(p) && (p.parry ? Math.abs(angDiff(p.parry.a, Math.atan2(m.y - p.y, m.x - p.x))) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(p, m.x, m.y))) { k = C.escudo; shieldWear(p, 9); near(p.x, p.y, { t: 'clang', x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 }); }
    const mont = !!p.cav; if (mont && typeof cvDesmonta === 'function') cvDesmonta(p, '🐻 A patada do urso arrancou você da sela!');
    const dano = Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * C.dano * k), parte = ['armA', 'armB', 'torso'][Math.floor(Math.random() * 3)], b = g.a - 0.95, mid = m.id;
    const firme = typeof buffOn === 'function' && buffOn(p, 'iron'), ms = firme ? null : gpArremessa(p, Math.cos(b), Math.sin(b), mont ? C.vooCav : C.voo, { rag: 1, h: C.alto, por: m.id });
    if (ms == null) { damagePlayer(p, dano, m, 0, null, parte); continue; }
    if (k < 1) tell(p, '🐻 O escudo segurou as garras, mas a patada jogou você longe.');
    setTimeout(() => { try { if (S.players[p.id] !== p || p.downed || p.gpMorto) return; const mm = S.monsters[mid] || null; damagePlayer(p, dano, mm, 0, null, parte); if (!p.downed) knockPlayer(p, mm || { x: p.x - Math.cos(b), y: p.y - Math.sin(b) }, now_()); } catch (e) { } }, ms);
  }
  if (pegou) near(m.x, m.y, { t: 'shake', s: 5 });
}
/* mel ou peixe no chão, livre, a até ve casas */
function urAcha(m, now) { const C = S.tgChao; if (!C) return null; let best = null, bd = URSO.isca.ve;
  for (const id in C) { const c = C[id]; if ((c.k !== 'm' && c.k !== 'x') || c.ate - now < 300) continue; const o = c.de != null && c.de !== m.id && S.monsters[c.de]; if (o && o.uCom && o.uCom.id === c.id) continue; const dd = dist(m.x, m.y, c.x, c.y); if (dd <= bd) { bd = dd; best = c; } } return best; }
function urCome(m, now, dt) {
  const I = URSO.isca, U = m.uCom, c = tgChao()[U.id], d = MON[m.type]; m.wander = null; m.ac = 0; m.returning = false;
  const sai = () => { if (c && c.de === m.id) c.de = null; m.uCom = null; m.gp = null; m.path = null; };
  if (!c) { sai(); return false; }
  if (U.hp0 - m.hp >= d.hp * I.fere) { sai(); m.uNao = now + I.ignora; return false; }   /* feriram o urso enquanto comia: larga o petisco e revida (hitRolled já pôs o alvo) */
  m.aggro = null; m.taunt = null; m.socAl = null;
  const dd = dist(m.x, m.y, c.x, c.y);
  if (U.t0 == null) {
    if (now - U.t > I.vai) { sai(); m.uNao = now + I.ignora; return false; }
    if (dd > I.chega) { if (m.gp) m.gp = null; const x0 = m.x, y0 = m.y, st = bdVel(m, d, now) * dt; let x = c.x, y = c.y; if ((U.lado || 0) > now) { const a = Math.atan2(c.y - m.y, c.x - m.x) + U.s * 1.25; x = m.x + Math.cos(a); y = m.y + Math.sin(a); } chase(m, x, y, st, now); if (Math.hypot(m.x - x0, m.y - y0) < st * 0.3 && (U.pr = (U.pr || 0) + 1) > 2) { U.pr = 0; U.s = U.s > 0 ? -1 : 1; U.lado = now + 600; } return true; }   /* alguém no caminho: contorna */
    U.t0 = now; c.ate = Math.max(c.ate, now + I.come + 500); m.gp = { f: 6, t0: now, a: Math.atan2(c.y - m.y, c.x - m.x), id: null, d: 0 }; m.path = null; return true; }
  if (now - U.t0 >= I.come) { tgChaoTira(c); sai(); m.calmUntil = Math.max(m.calmUntil || 0, now + I.calma); if (m.fna) m.fna.fome = now + 240000; m.waitUntil = now + 1500; }
  return true;
}
/* quem caiu de vez na frente dele */
function urCaido(m, players, now, dt) {
  const C = URSO.caido, p = S.players[m.uCai], g = m.gp && m.gp.f === 5 ? m.gp : null, d = MON[m.type];
  if (g && g.fim) { if (now >= g.fim) { m.gp = null; m.uCai = null; } return true; }
  if (!p || !p.downed || p.gpMorto || p.dev || p.carriedBy || p.tied || (p.fl || 0) || dist(m.x, m.y, p.x, p.y) > C.larga) { if (g) m.gp = null; m.uCai = null; return false; }
  const o = m.aggro && m.aggro !== p.id ? S.players[m.aggro] : null;
  if (g) {
    if (m.hp < g.hp0) { m.gp = null; m.uCaiT = now + C.cd; m.nextAtk = Math.max(m.nextAtk || 0, now + 500); return false; }   /* um aliado feriu: interrompe */
    g.a = Math.atan2(p.y - m.y, p.x - m.x); m.wander = null; m.ac = 0;
    if (now - g.t0 >= C.prep + C.bate) { near(m.x, m.y, { t: 'shake', s: 7 }); gpMata(p, m, '🐻 O urso pisou no seu peito e fechou os dentes no seu crânio.'); g.fim = now + C.fica; }
    return true; }
  if (o && bdVale(o, now) && !o.downed) { m.uCaiT = Math.max(m.uCaiT || 0, now); return false; }   /* distraído com outro */
  m.aggro = null; m.returning = false; m.wander = null; m.ac = 0; m.path = m.path || null;
  if (dist(m.x, m.y, p.x, p.y) > C.chega) { chase(m, p.x, p.y, bdVel(m, d, now) * dt * 0.6, now); if (dist(m.x, m.y, p.x, p.y) > C.chega + 0.5) return true; }
  else { bdVira(m, p.x, p.y); m.ac = 1; }   /* fareja o corpo */
  if (now - (m.uCaiT || 0) >= C.espera) { m.ac = 0; m.gp = { f: 5, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, hp0: m.hp, d: 0 }; m.path = null; }
  return true;
}
function urFogo(m, p, now, dt) {
  const F = URSO.fogo, d = MON[m.type];
  if (now >= (m.uFgT || 0)) { m.uFgT = now + F.cada; const dd = dist(m.x, m.y, p.x, p.y); let f = (typeof pc5Tocha === 'function' && pc5Tocha(p) && dd <= F.tocha) || (dd <= F.tocha && nearFire(p, F.raio));
    if (!f && typeof pc5Tocha === 'function') for (const id in S.players) { const q = S.players[id]; if (q !== p && dist(q.x, q.y, m.x, m.y) <= F.perto && pc5Tocha(q)) { f = true; break; } }
    if (f && now >= (m.uFog || 0)) { m.uRec = now + urRnd(F.recua); m.uFog = m.uRec + urRnd(F.volta); } }
  if (now >= (m.uRec || 0)) { if (m.gp && m.gp.f === 7) m.gp = null; return false; }
  const a = Math.atan2(p.y - m.y, p.x - m.x); if (!m.gp || m.gp.f !== 7) m.gp = { f: 7, t0: now, a, id: p.id, d: 0 }; else m.gp.a = a; m.wander = null; m.ac = 0; m.path = null;
  if (dist(m.x, m.y, p.x, p.y) < F.dist) { const s = bdVel(m, d, now) * dt * F.vel, nx = m.x - Math.cos(a) * s, ny = m.y - Math.sin(a) * s; if (canStand(nx, ny, 0, 0.3) && !monsterAtPos(nx, ny, m)) { m.x = nx; m.y = ny; } }
  return true;
}
/* devolve true quando cuidou do urso neste passo */
function urPensa(m, players, now, dt) {
  if (m.type !== 'bear' || !(m.hp > 0) || m.colFera || m.hib) return false;
  const tonto = now < (m.stunUntil || 0) || m.gripBy || (m.flee && m.flee.until > now);
  if (m.gp && m.gp.f === 3) { if (tonto) { urLarga(m, now, 'ferido'); return false; } urAbraca(m, now, dt); return true; }
  if (tonto) { if (m.gp && !m.gp.fim) { if (m.gp.f === 1) m.uAb = now + URSO.abr.cdFalha; m.gp = null; } if (m.uCom) { const c = tgChao()[m.uCom.id]; if (c) c.de = null; m.uCom = null; } return false; }
  if (m.atk) return false;
  if (m.uCom) { if (urCome(m, now, dt)) return true; }
  else if (now >= (m.uNao || 0) && !(m.gp && (m.gp.f === 4 || m.gp.fim)) && now >= (m.uOlha || 0)) { m.uOlha = now + 200; const c = urAcha(m, now); if (c) { c.de = m.id; m.uCom = { id: c.id, t: now, t0: null, hp0: m.hp }; m.gp = null; m.path = null; m.uCai = null; return urCome(m, now, dt); } }
  { const q = m.aggro && S.players[m.aggro]; if (q && q.downed && !m.uCai) { m.uCai = q.id; m.uCaiT = now; } }   /* derrubou alguém de vez */
  if (m.uCai || (m.gp && m.gp.f === 5)) { if (urCaido(m, players, now, dt)) return true; }
  const g = m.gp, A = URSO.abr, C = URSO.pat, p = S.players[g && g.id != null ? g.id : m.aggro];
  if (g && g.f === 1) { m.wander = null; m.ac = 0; const t = now - g.t0;
    if (p && !p.downed && t < A.prep - A.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (t < A.prep) return true;
    let alvo = null, bd = A.alcance; for (const q of players) { if (!gpAlvoOk(q, now) || q.cav || q.riding || q.gar || q.gripBy || q.dragBy || now < (q.dodgeUntil || 0)) continue; const dq = dist(m.x, m.y, q.x, q.y); if (dq <= bd && (dq < 0.35 || Math.abs(bdAng(Math.atan2(q.y - m.y, q.x - m.x) - g.a)) <= A.arco)) { bd = dq; alvo = q; } }
    if (alvo) urPrende(m, alvo, now); else { m.gp = null; m.uAb = now + A.cdFalha; m.nextAtk = now + A.recua; m.uPara = now + A.recua * 0.6; if (p) near(p.x, p.y, { t: 'whiff', id: p.id }); }
    return true; }
  if (g && g.f === 2) { m.wander = null; m.ac = 0; const t = now - g.t0; if (p && !p.downed && t < C.prep - C.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x); if (t >= C.prep) { g.f = 4; g.t0 = now; g.ok = 0; } return true; }
  if (g && g.f === 4) { m.wander = null; if (!g.ok && now - g.t0 >= C.varre * 0.5) { g.ok = 1; urVarre(m, now); } if (now - g.t0 >= C.varre + C.volta) { m.gp = null; m.uPa = now + urRnd(C.cd); m.nextAtk = Math.max(m.nextAtk || 0, now + C.recua); } return true; }
  if (now < (m.uPara || 0)) { m.wander = null; return true; }   /* errou o abraço: cai de quatro e demora a se refazer */
  if (!p || !m.aggro || m.returning || p.downed) { if (m.gp) m.gp = null; return false; }
  if (urFogo(m, p, now, dt)) return true;
  if (m.gp) m.gp = null;
  if (!gpAlvoOk(p, now) || inSafe(p.x, p.y) || now < (m.nextAtk || 0)) return false;
  const dd = dist(m.x, m.y, p.x, p.y); if (dd > C.ini) return false;
  const ab = now >= (m.uAb || 0) && dd <= A.ini && !p.cav && !p.riding && !p.gar && !p.gripBy && !p.dragBy, pa = now >= (m.uPa || 0) && !p.riding;
  if (!ab && !pa) return false;
  m.gp = { f: ab && (!pa || Math.random() < 0.5) ? 1 : 2, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; m.wander = null; m.path = null; m.ac = 0; return true;
}
/* o mel ou o peixe sai da mochila para o chão; devolve true quando cuidou do item */
function urUsa(p, k, now) {
  const I = URSO.isca, t = urIscaDe(k); if (!t || !(p.inv && p.inv[k] > 0) || p.downed) return false;
  const rua = !(p.fl || 0) && (p.z || 0) < 0.5 && !(WORLD.bld[tileAt(p.x, p.y)] >= 0); let perto = false;
  if (rua) for (const id in S.monsters) { const m = S.monsters[id]; if (m.type === 'bear' && m.hp > 0 && !m.hib && !m.colFera && dist(m.x, m.y, p.x, p.y) <= I.usa) { perto = true; break; } }
  if (t === 'm' && (p.autoEatT || 0) - now > 3900) return false;   /* a fome comendo sozinha (survivalTick) não larga o mel */
  if (!perto) { if (t === 'm') return false; tell(p, '🐟 Peixe cru não se come: asse no fogão, venda, ou guarde para largar no chão quando houver um urso acordado por perto.'); return true; }
  if (now < (p.useT || 0)) return true; p.useT = now + 600;
  const a = isFinite(p.fa) ? p.fa : 0; let x = p.x + Math.cos(a) * 0.6, y = p.y + Math.sin(a) * 0.6; if (!canStand(x, y, 0, 0.15)) { x = p.x; y = p.y; }
  if (--p.inv[k] <= 0) { delete p.inv[k]; if (Array.isArray(p.poc)) p.poc = p.poc.filter(q => q !== k); }
  const C = tgChao(), meus = Object.values(C).filter(c => (c.k === 'm' || c.k === 'x') && c.por === p.id).sort((q, r) => q.ate - r.ate); while (meus.length >= I.max) tgChaoTira(meus.shift());
  S.tgN = (S.tgN || 0) + 1; const c = C['u' + S.tgN] = { id: 'u' + S.tgN, k: t, x, y, ate: now + I.dura, por: p.id, fx: p.x, fy: p.y, w: k };
  anim('p', p, 'kneelput', x, y, { ms: 700 }); tgChaoManda(c, I.dura, 1);
  tell(p, t === 'm' ? '🍯 Você larga o mel aberto no chão. O cheiro doce se espalha: é coisa que urso não ignora.' : '🐟 Você larga ' + LOOT[k].name + ' no chão. É coisa que urso não ignora.'); sendStat(p); return true;
}
function urHost(now) { for (const id in S.players) { const p = S.players[id]; if (!urPreso(p)) continue; const m = S.monsters[p.gar.m]; if (!m || !(m.hp > 0) || !m.gp || m.gp.f !== 3 || m.gp.id !== p.id) { urSolta(p); if (!p.downed && !p.gpMorto) tell(p, '🐻 As patas do urso afrouxaram: você está solto.'); } } }
const UR_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'atk', 'skill', 'tskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use']);
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('monsterThink', 'urso.pensa', function (next, m, players, now, dt) {
    let feito = false; try { feito = urPensa(m, players, now, dt); } catch (e) { m.gp = null; m.uCom = null; m.uCai = null; console.warn('urso', e); }
    if (feito) return; return next(m, players, now, dt); }, 46200);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'urso.preso', function (next, from, m) { const p = S.players && S.players[from];
    if (urPreso(p) && m) { if (m.t === 'struggle' || m.t === 'kick') { try { urDebate(p, m.t === 'kick'); } catch (e) { console.warn('urso', e); } return; } if (UR_NAO.has(m.t)) return; }
    return next(from, m); }, 46201);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'urso.tique', function (next, ...a) { const r = next(...a); try { urHost(now_()); } catch (e) { console.warn('urso', e); } return r; }, 46202);
  if (typeof useItem === 'function') Nae.gancho('useItem', 'urso.isca', function (next, p, k) { try { if (p && urIscaDe(k) && urUsa(p, k, now_())) return; } catch (e) { console.warn('urso', e); } return next(p, k); }, 146200);
}

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') GOLPE.bear = { k: 'urso' };   /* só para as fases irem na linha de estado; quem pensa é urPensa */
if (typeof GP_POSE_T !== 'undefined') GP_POSE_T.bear = { 1: ['ur_ergue', 1200, 12, 0], 2: ['ur_pata', 800, 12, 0], 3: ['ur_abraca', 700, 12, 1], 4: ['ur_varre', 600, 12, 0], 5: ['ur_pisa', 1900, 12, 0], 6: ['ur_come', 900, 12, 1], 7: ['ur_hesita', 1300, 12, 1] };

/* foto maior que o quadro de sempre (patas erguidas, lança comprida): junta pedaços do mesmo quadro, sem trocar o tamanho do buffer.
   larg = largura; alto = acima dos pés; baixo = abaixo dos pés (unidades de arte) */
function fotoLarga(root, larg, alto, baixo) {
  const { renderer, scene, cam, W, H } = R3, k = W / FRAME_W, cw = Math.round(larg * k), ch = Math.round((alto + baixo) * k), c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d');
  const s0 = [cam.left, cam.right, cam.top, cam.bottom], nx = Math.ceil(cw / W), ny = Math.ceil(ch / H), x0 = Math.round((larg / 2 - FRAME_W / 2) * k), y0 = Math.round((alto - FOOT_Y) * k);   /* onde o quadro de sempre cai na foto grande */
  scene.add(root); root.updateMatrixWorld(true);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const px = i * W, py = j * H, dx = (px - x0) / k / U, dy = (py - y0) / k / U; cam.left = s0[0] + dx; cam.right = s0[1] + dx; cam.top = s0[2] - dy; cam.bottom = s0[3] - dy; cam.updateProjectionMatrix(); renderer.render(scene, cam); x.drawImage(renderer.domElement, px, py); }
  scene.remove(root); [cam.left, cam.right, cam.top, cam.bottom] = s0; cam.updateProjectionMatrix();
  return { c, w: cw / k, h: ch / k, ax: larg / 2, ay: alto, painted: true, hd: true };
}
/* junta muitas peças pequenas da mesma cor numa malha só */
function urFunde(L, m) { let n = 0; const G0 = L.map(([g, M, Nc]) => { const q = (g.index ? g.toNonIndexed() : g.clone()); q.applyMatrix4(M); if (Nc) { const A = q.attributes.normal.array; for (let k = 0; k < A.length; k += 3) { const x = A[k] * 0.22 + Nc.x, y = A[k + 1] * 0.22 + Nc.y, z = A[k + 2] * 0.22 + Nc.z, l = Math.hypot(x, y, z) || 1; A[k] = x / l; A[k + 1] = y / l; A[k + 2] = z / l; } } /* a luz segue o corpo, não cada mecha: o pelo fica macio */ n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let i = 0;
  for (const g of G0) { P.set(g.attributes.position.array, i); N.set(g.attributes.normal.array, i); i += g.attributes.position.array.length; } const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return new THREE.Mesh(B, m); }
/* mechas de pelo deitadas para trás sobre um elipsoide: c = centro, r = raios, cor pela altura (as pontas claras em cima) */
function urPelo(pai, c, r, n, M, o = {}) {
  const L = M.map(() => []), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), rx = (o.semente || 1) * 12.9898; let s = rx; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  n = Math.round(n * 1.7); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * (1.55 + (o.baixo || 0)), a = i * 2.39996 + (o.semente || 0), k = Math.sqrt(Math.max(0, 1 - y * y)), u = new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k); if (o.fora && o.fora(u)) continue;
    const N = new THREE.Vector3(u.x / r[0], u.y / r[1], u.z / r[2]).normalize(), fl = new THREE.Vector3(...(o.rumo || [0, -0.5, -1])).normalize(), T = fl.addScaledVector(N, -fl.dot(N)); if (T.lengthSq() < 0.02) T.set(0, -1, 0); T.normalize(); const lado = new THREE.Vector3().crossVectors(N, T); T.addScaledVector(lado, (rnd() - 0.5) * 0.42).addScaledVector(N, (o.erica || 0.13) * 0.7).normalize();
    const h = (o.h || 0.18) * (1.05 + rnd() * 0.65), w = (o.w || 0.05) * (0.6 + rnd() * 0.35), g = coneG(0.05, 0.17, 5); q.setFromUnitVectors(up, T);
    const P = new THREE.Vector3(c[0] + u.x * r[0], c[1] + u.y * r[1], c[2] + u.z * r[2]).addScaledVector(T, h * 0.3), t = u.y + (rnd() - 0.5) * 0.7; L[t > 0.45 ? 2 : t > -0.15 ? 1 : 0].push([g, new THREE.Matrix4().compose(P, q, new THREE.Vector3(w / 0.05, h / 0.17, w / 0.05 * 0.8)), N]); }
  L.forEach((l, i) => { if (l.length) pai.add(urFunde(l, M[i])); });
}
const UR_K = 1.15 /* enorme */, UR_H = 0.76;   /* altura do centro do corpo, de quatro */
function urRig() {
  const pelo = mat('#382e23', 'fur'), esc = mat('#28211a', 'fur'), medio = mat('#42372a', 'fur'), claro = mat('#554836', 'fur'), foc = mat('#827157', 'fur'), focE = mat('#5e503d', 'fur'), nariz = mat('#0f0c0b', 'leather', { roughness: 0.35 }), dente = mat('#efe6cc', 'bone'), boca = mat('#5e1b1b', 'skin'), lingua = mat('#a04a4a', 'skin'), garra = mat('#d6c8a4', 'bone'), olho = mat('#150d08', 'gem'), brilho = mat('#f4e6c0', 'gem', { emissive: '#c09040', emissiveIntensity: 0.9 }), ponta = mat('#78684f', 'fur'), M = [pelo, medio, claro], M2 = [medio, claro, ponta];   /* pontas claras só no alto do dorso */
  const add = (p, o, sx, sy, sz, rx, ry, rz) => { if (sx != null) o.scale.set(sx, sy, sz); if (rx != null) o.rotation.set(rx, ry || 0, rz || 0); p.add(o); return o; };
  const root = new THREE.Group(), body = joint(root, 0, UR_H, 0), R = { root, body, legs: [], knee: [], ank: [], ears: [], urso: 1, type: 'bear', by0: UR_H };
  /* tronco: peito fundo, barril, garupa larga e a corcova de músculo entre os ombros */
  add(body, mesh(sphG(0.4), pelo, 0, 0.0, 0.34), 0.92, 1.0, 1.05); add(body, mesh(sphG(0.4), pelo, 0, -0.02, -0.08), 0.98, 0.98, 1.3); add(body, mesh(sphG(0.39), pelo, 0, 0.0, -0.46), 1.02, 0.98, 0.95);
  add(body, mesh(sphG(0.3), pelo, 0, 0.27, 0.36), 0.92, 0.85, 1.15); add(body, mesh(sphG(0.3), esc, 0, -0.17, -0.05), 0.98, 0.62, 1.9);
  urPelo(body, [0, 0.0, 0.34], [0.37, 0.4, 0.42], 175, M, { semente: 3, baixo: 0.42 }); urPelo(body, [0, -0.02, -0.08], [0.395, 0.39, 0.52], 280, M, { semente: 7, baixo: 0.42 }); urPelo(body, [0, 0.0, -0.46], [0.4, 0.38, 0.37], 200, M, { semente: 11, baixo: 0.42, rumo: [0, -0.9, -0.7] });
  urPelo(body, [0, 0.27, 0.36], [0.28, 0.26, 0.35], 130, M2, { semente: 5, h: 0.19, erica: 0.22 });
  add(body, mesh(sphG(0.075), pelo, 0, 0.12, -0.84), 0.9, 1, 1.0); 
  /* pescoço grosso e cabeça larga, levada baixa */
  const nk = joint(body, 0, 0.1, 0.62); R.nk = nk; const pc = mesh(capG(0.235, 0.16), pelo, 0, 0.0, 0.05); pc.rotation.x = Math.PI / 2 - 0.05; pc.scale.set(0.98, 1, 1.05); nk.add(pc);
  urPelo(nk, [0, 0.0, 0.05], [0.235, 0.245, 0.3], 110, M, { semente: 9, h: 0.17 });
  const hd = joint(nk, 0, 0.02, 0.33); R.head = hd;
  add(hd, mesh(sphG(0.19), pelo, 0, 0.02, 0.0), 1.06, 0.95, 1.05); for (const s of [-1, 1]) add(hd, mesh(sphG(0.11), medio, s * 0.125, -0.045, 0.02), 0.85, 1.0, 1.05);   /* bochechas cheias */
  add(hd, mesh(sphG(0.12), medio, 0, 0.095, 0.075), 1.15, 0.55, 1.1); urPelo(hd, [0, 0.02, -0.02], [0.19, 0.18, 0.17], 60, [pelo, medio, medio], { semente: 4, h: 0.09, w: 0.035, fora: u => u.z > 0.25 });
  const f1 = mesh(cylG(0.066, 0.108, 0.2, 14), foc, 0, -0.015, 0.215); f1.rotation.x = Math.PI / 2 + 0.06; f1.scale.set(1, 1, 0.82); hd.add(f1); add(hd, mesh(sphG(0.067), foc, 0, -0.02, 0.31), 1, 0.82, 0.75); add(hd, mesh(boxG(0.07, 0.02, 0.17), focE, 0, 0.056, 0.2), 1, 1, 1, 0.18);
  add(hd, mesh(sphG(0.042), nariz, 0, 0.012, 0.355), 1.2, 0.85, 0.75);
  for (const s of [-1, 1]) { hd.add(mesh(sphG(0.021), olho, s * 0.082, 0.055, 0.155)); hd.add(mesh(sphG(0.0075), brilho, s * 0.079, 0.064, 0.173)); add(hd, mesh(sphG(0.03), esc, s * 0.085, 0.083, 0.14), 1.3, 0.5, 0.9, 0, 0, s * 0.35);
    const e = joint(hd, s * 0.145, 0.15, -0.045); add(e, mesh(sphG(0.062), pelo, 0, 0.02, 0), 1, 1.05, 0.55); add(e, mesh(sphG(0.038), focE, 0, 0.018, 0.022), 1, 1.05, 0.45); R.ears.push(e);
    const cn = mesh(coneG(0.017, 0.075, 7), dente, s * 0.045, -0.092, 0.285); cn.rotation.x = Math.PI; hd.add(cn); for (let k = 0; k < 3; k++) { const d = mesh(coneG(0.009, 0.026, 5), dente, s * (0.052 + k * 0.006), -0.078, 0.245 - k * 0.032); d.rotation.x = Math.PI; hd.add(d); } }
  for (const s of [-1, 0, 1]) { const d = mesh(boxG(0.012, 0.022, 0.008), dente, s * 0.015, -0.078, 0.325); hd.add(d); }
  add(hd, mesh(boxG(0.09, 0.012, 0.19), boca, 0, -0.07, 0.215));
  const jw = joint(hd, 0, -0.075, 0.06); R.jaw = jw; add(jw, mesh(capG(0.045, 0.14), foc, 0, -0.022, 0.135), 1.1, 1, 0.62, Math.PI / 2); add(jw, mesh(sphG(0.075), pelo, 0, -0.03, 0.02), 1.1, 0.7, 1); jw.add(mesh(boxG(0.075, 0.008, 0.17), boca, 0, 0.006, 0.13)); add(jw, mesh(sphG(0.032), lingua, 0, 0.014, 0.15), 0.8, 0.3, 2.0);
  for (const s of [-1, 1]) { jw.add(mesh(coneG(0.015, 0.065, 7), dente, s * 0.038, 0.034, 0.2)); for (let k = 0; k < 2; k++) jw.add(mesh(coneG(0.008, 0.022, 5), dente, s * 0.04, 0.018, 0.155 - k * 0.032)); }
  /* patas de dois segmentos, planta larga e cinco garras compridas */
  for (const [x, z, fr] of [[-0.24, 0.4, 1], [0.24, 0.4, 1], [-0.23, -0.5, 0], [0.23, -0.5, 0]]) {
    const s = Math.sign(x), j = joint(body, x, -0.06, z); j.add(mesh(capG(fr ? 0.135 : 0.15, 0.18), pelo, 0, -0.17, 0)); add(j, mesh(sphG(fr ? 0.19 : 0.24), pelo, s * -0.02, 0.0, fr ? 0.0 : 0.03), 0.8, 1.15, 1.05);
    urPelo(j, [s * -0.01, -0.05, 0.01], [fr ? 0.16 : 0.195, fr ? 0.26 : 0.3, fr ? 0.2 : 0.24], 80, [esc, pelo, medio], { semente: x * 10 + z, h: 0.13, w: 0.045, rumo: [0, -1, -0.35] });
    const k = joint(j, 0, -0.35, 0); k.add(mesh(capG(fr ? 0.108 : 0.1, 0.17), esc, 0, -0.13, 0)); urPelo(k, [0, -0.1, 0], [0.11, 0.17, 0.11], 40, [esc, esc, pelo], { semente: z * 3 + x, h: 0.1, w: 0.04, rumo: [0, -1, -0.3], baixo: 0.2 });
    const a = joint(k, 0, -0.31, 0.0); add(a, mesh(sphG(0.115), esc, 0, 0.0, 0.05), 1.05, 0.58, fr ? 1.25 : 1.5); for (let g = 0; g < 5; g++) { const u = (g - 2) / 2, dz = (fr ? 0.165 : 0.2) - Math.abs(u) * 0.03; add(a, mesh(sphG(0.036), esc, u * 0.082, -0.012, dz), 1, 0.85, 1.15);
      const c = mesh(coneG(0.0125, fr ? 0.13 : 0.085, 6), garra, u * 0.088, -0.022, dz + (fr ? 0.085 : 0.06)); c.rotation.x = Math.PI / 2 + 0.38; c.rotation.z = -u * 0.12; a.add(c); }
    R.legs.push(j); R.knee.push(k); R.ank.push(a);
  }
  return R;
}
/* f: quadro do andar (0–7; -1 parado); atk: quadro da pose (0–11; a mordida comum usa 0–7); ak: nome da pose */
function urPose(R, f, atk, ak) {
  const { body, nk, head, jaw, ears, legs: L, knee: K, ank: A } = R, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, lim = v => Math.max(0, Math.min(1, v)), sv = v => { v = lim(v); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  for (const j of [body, nk, head, jaw, ...ears, ...L, ...K, ...A]) j.rotation.set(0, 0, 0); body.position.set(0, UR_H, 0); R.lift = 0;
  const orelha = v => ears.forEach(o => { o.rotation.x = v; });
  const perna = (i, coxa, joelho, abre) => { L[i].rotation.set(coxa, 0, (i % 2 ? 1 : -1) * (abre || 0)); K[i].rotation.x = joelho; A[i].rotation.x = -(body.rotation.x + coxa + joelho); };   /* a planta fica rente ao chão */
  const braco = (i, x, abre, cot, pulso, giro) => { const s = i % 2 ? 1 : -1; L[i].rotation.set(x, s * (giro || 0), s * abre); K[i].rotation.x = cot; A[i].rotation.x = pulso; };
  const quatro = () => { perna(0, 0.12, -0.16); perna(1, 0.12, -0.16); perna(2, -0.22, 0.46); perna(3, -0.22, 0.46); };
  /* de pé nas patas de trás: th = quanto o corpo se ergue (rad); dobra = joelhos; zt = onde fica o quadril */
  const dePe = (th, dobra, zt, solto) => { const y = -0.06, z = -0.5; zt = solto ? zt || 0 : mix(-0.5, zt || 0, sv(th / 0.8));   /* quase de quatro, o quadril fica onde estava: o corpo não pula para a frente ao começar */ body.rotation.x = -th; body.position.set(0, 0.8, (zt || 0) - (-y * sin(th) + z * cos(th))); for (const i of [2, 3]) perna(i, th - dobra, dobra * 1.9, 0.2); };
  const t = Math.max(0, atk) / 11, ph = Math.max(0, atk) / 12 * TAU;
  if (ak === 'ur_ergue') {   /* sobe em 0,45 s, abre as patas, bufa e balança até o bote */
    const k = sv(t / 0.36), b = sin(Math.max(0, t - 0.36) * 16) * (t > 0.36 ? 1 : 0), v = sv((t - 0.3) / 0.25); dePe(1.34 * k, 0.2 + 0.25 * (1 - k), -0.1 * k); body.rotation.z = 0.05 * b;
    for (const i of [0, 1]) braco(i, mix(0.1, -0.75, k) + 0.07 * b * (i ? 1 : -1), mix(0, 1.0, v), mix(0.2, -0.55, k), mix(0, 0.35, k));
    nk.rotation.x = 0.85 * k - 0.05 * v; head.rotation.x = 0.62 * k - 0.05 * v; head.rotation.z = 0.12 * b; jaw.rotation.x = 0.25 * k + 0.45 * v + 0.06 * b; orelha(-0.9 * v); }
  else if (ak === 'ur_abraca') {   /* patas fechadas, o focinho por cima do ombro da presa, sacode e aperta */
    const s = sin(ph), s2 = sin(ph * 2); dePe(1.2 + 0.03 * s2, 0.3 + 0.05 * s2, -0.12); body.rotation.z = 0.09 * s; body.rotation.y = 0.08 * s;
    for (const i of [0, 1]) braco(i, 0.0 + 0.05 * s2, -0.12, -0.55 - 0.08 * s2, 0.7, -0.75);
    nk.rotation.x = 0.95; nk.rotation.y = 0.35; head.rotation.set(0.35 + 0.1 * s2, 0.1, 0.2 * s); jaw.rotation.x = 0.3 + 0.12 * s2; orelha(-1.0); }
  else if (ak === 'ur_pata') {   /* o peso vai para trás e para o lado, a pata direita sobe e recolhe bem aberta */
    const k = sv(t / 0.6), tr = t > 0.6 ? sin((t - 0.6) * 40) * 0.03 : 0; dePe(0.85 * k, 0.3 + 0.12 * k, -0.38 * k); body.rotation.y = -0.5 * k; body.rotation.z = -0.1 * k;
    braco(0, mix(0.1, -1.0, k) + tr, 1.2 * k, mix(-0.1, -0.7, k), 0.55 * k); braco(1, mix(0.12, 0.35, k), 0.12 * k, -0.2, 0.25 * k);
    nk.rotation.x = 0.6 * k; nk.rotation.y = 0.45 * k; head.rotation.x = 0.35 * k; head.rotation.z = -0.12 * k; jaw.rotation.x = 0.5 * k; orelha(-1.0 * k); }
  else if (ak === 'ur_varre') {   /* a pata cruza a frente num tapa largo e o corpo vai junto */
    const v = sv(t / 0.34), w = sv((t - 0.55) / 0.45), k = v * (1 - w); dePe(mix(0.85, 0.3, v) * (1 - w), 0.38, -0.38 * (1 - v)); body.position.z += 0.12 * k; body.rotation.y = mix(-0.5, 0.62, v) * (1 - w); body.rotation.z = mix(-0.1, 0.12, v) * (1 - w);
    braco(0, mix(-1.0, -1.05, v) * (1 - w) + 0.1 * w, mix(1.2, -0.75, v) * (1 - w), mix(-0.7, -0.15, v) * (1 - w), mix(0.55, -0.2, v) * (1 - w)); braco(1, mix(0.35, 0.3, v) * (1 - w), 0.12, -0.2, 0);
    nk.rotation.x = 0.3 * (1 - w); nk.rotation.y = mix(0.45, -0.3, v) * (1 - w); head.rotation.x = 0.15; jaw.rotation.x = 0.65 * (1 - w); orelha(-1.0 * (1 - w)); }
  else if (ak === 'ur_pisa') {   /* ergue as duas patas da frente juntas bem alto (até 1,4 s) e desaba com o peso todo, o focinho atrás */
    if (atk <= 8) { const k = sv(atk / 5), b = atk > 5 ? sin(atk * 2.4) * 0.03 : 0; dePe(1.28 * k, 0.22 + 0.2 * (1 - k), -0.25 * k); for (const i of [0, 1]) braco(i, mix(0.1, -1.05, k) + b, 0.12 * k, mix(-0.1, -0.7, k), 0.9 * k); nk.rotation.x = 0.85 * k; head.rotation.x = 0.55 * k; jaw.rotation.x = 0.55 * k; orelha(-1.0 * k); }
    else { const k = atk === 9 ? 0.55 : 1; dePe(mix(0.75, -0.14, k), 0.42, 0.0, 1); body.position.z += 0.1 * k; for (const i of [0, 1]) braco(i, mix(-0.7, -0.32, k), 0.06, mix(-0.3, 0.3, k), mix(0.3, 0.14, k)); nk.rotation.x = mix(0.6, 0.95, k); head.rotation.x = mix(0.4, 0.55, k); head.rotation.z = atk === 11 ? 0.28 : 0; jaw.rotation.x = atk === 9 ? 0.75 : 0.25; orelha(-1.0); } }
  else if (ak === 'ur_come' || ak === 'pasta') {   /* peito baixo, o focinho no chão, mastigando */
    const s = ak === 'pasta' ? 0 : sin(ph), s2 = ak === 'pasta' ? 0 : sin(ph * 3); body.rotation.x = 0.17; perna(0, -0.42, 0.75, 0.12); perna(1, -0.42, 0.75, 0.12); perna(2, -0.3, 0.42); perna(3, -0.3, 0.42);
    nk.rotation.x = 0.78 + 0.05 * s; head.rotation.set(0.25 + 0.06 * s2, 0.1 * s, 0.14 * s); jaw.rotation.x = 0.14 + 0.16 * Math.max(0, s2); orelha(0.1 * s); }
  else if (ak === 'ur_hesita') {   /* cabeça baixa balançando, orelhas deitadas, o peso para trás, uma pata tateia */
    const s = sin(ph), a = f >= 0 ? sin(ph * 2) : 0; body.position.z = -0.1; body.rotation.x = 0.06; body.rotation.y = 0.07 * s; perna(0, -0.3 - 0.35 * Math.max(0, s) + 0.3 * a, 0.2 + 0.5 * Math.max(0, s), 0.06); perna(1, -0.25 - 0.3 * a, 0.2 + 0.4 * Math.max(0, -a), 0.06); perna(2, -0.55 - 0.3 * a, 0.95, 0.06); perna(3, -0.55 + 0.3 * a, 0.95, 0.06);
    nk.rotation.set(0.42, 0.4 * s, 0); head.rotation.set(-0.12, 0.2 * s, 0.2 * s); jaw.rotation.x = 0.35 + 0.15 * sin(ph * 2); orelha(-1.25); }
  else if (ak === 'atk_uivo') { const k = sin(Math.min(1, t * 2.4) * Math.PI / 2) * (1 - lim((t - 0.82) / 0.18)); body.rotation.x = -0.16 * k; quatro(); nk.rotation.x = -0.35 * k; head.rotation.set(-0.3 * k, 0, 0.12 * sin(t * 22) * k); jaw.rotation.x = 0.8 * k; orelha(-0.9 * k); }   /* o urro */
  else if (ak === 'atk_bote') { quatro(); body.position.z = -0.08; nk.rotation.x = 0.3; orelha(-1); }
  else if (ak === 'deita') { for (const i of [0, 1]) braco(i, -1.32, -0.12, -0.12, 0.1); for (const i of [2, 3]) { braco(i, -1.25, 0.42, 2.25, -0.95); } body.rotation.x = 0.05; nk.rotation.set(0.32, 0.3, 0); head.rotation.set(-0.12, 0.25, 0.1); orelha(0.15); }   /* dormindo: a barriga no chão, o queixo nas patas */
  else if (atk >= 0) {   /* a mordida comum (0–7): avança a cabeça de boca aberta e fecha */
    const q = Math.min(1, atk / 7), v = sin(q * Math.PI); body.rotation.x = -0.1 * v; body.position.z = 0.14 * v; quatro(); perna(0, 0.12 - 0.95 * v, -0.16 + 0.6 * v, 0.08); nk.rotation.x = -0.05 * v; head.rotation.set(0.12 * v, 0, 0.25 * v * (q > 0.5 ? 1 : 0)); jaw.rotation.x = q < 0.55 ? 0.95 * v : 0.2 * v; orelha(-0.95 * v); }
  else if (f >= 0) {   /* andar de urso: a pata de trás e a da frente do mesmo lado quase juntas, o corpo rola, a cabeça balança baixa */
    const p0 = f / 8 * TAU, of = [0.9, 0.9 + Math.PI, 0, Math.PI]; body.rotation.z = 0.06 * sin(p0 + 0.6); body.rotation.y = 0.05 * sin(p0); body.position.y = UR_H + 0.015 * cos(p0 * 2);
    for (let i = 0; i < 4; i++) { const a = p0 + of[i], fr = i < 2; perna(i, (fr ? 0.05 : -0.2) - 0.42 * sin(a), (fr ? -0.05 : 0.42) + (fr ? 0.75 : 0.5) * Math.max(0, cos(a)), 0); A[i].rotation.x += 0.5 * Math.max(0, cos(a)); }
    nk.rotation.set(0.2 + 0.05 * sin(p0 * 2), -0.08 * sin(p0), 0); head.rotation.set(-0.06, 0, -0.07 * sin(p0 + 0.6)); }
  else { quatro(); nk.rotation.x = 0.14; head.rotation.x = -0.04; jaw.rotation.x = 0.04; }
}
function urSprite(f, atk, dir, ak) {
  if (ak === 'getup') { ak = null; atk = -1; f = -1; }
  if (ak === 'pasta' || ak === 'deita') { f = -1; atk = -1; } else if (ak === 'ur_hesita') f = f >= 0 ? 0 : -1; else if (atk >= 0) f = -1;
  return cache3('m3|bear|' + f + '|' + atk + '|' + dir + '|' + (ak || ''), () => {
    let R = _rigs.get('crt:bear'); if (!R || !R.urso) { R = urRig(); _rigs.set('crt:bear', R); }
    R.root.scale.setScalar(UR_K); urPose(R, f, atk, ak); const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a)); R.root.rotation.set(0, yaw, 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true);
    const bb = new THREE.Box3(); for (const p of R.ank) bb.expandByObject(p, true); if (ak === 'deita') bb.expandByObject(R.body, true); R.root.position.y = -bb.min.y + 0.01;   /* apoia as patas no chão */
    return /^ur_(ergue|abraca|pisa|pata)$/.test(ak || '') ? fotoLarga(R.root, ak === 'ur_pisa' ? 126 : 96, 94, 20) : fotoLarga(R.root, ak === 'ur_varre' ? 126 : 90, 64, 20);   /* de pé: quadro alto; de quatro: quadro largo (duas passadas de desenho cada) */
  }, 'm|bear' + dir);
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof buildCreature === 'function') Nae.gancho('buildCreature', 'urso.modelo', function (next, type) { return type === 'bear' ? urRig() : next(type); }, 46203);
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'urso.modelo', function (next, type, f, atk, dir, hurt, ak, lost) { return type === 'bear' ? urSprite(f, atk, dir, ak) : next(type, f, atk, dir, hurt, ak, lost); }, 46204);
  /* tomba em ragdoll a partir da pose de quatro */
  if (typeof startFall === 'function') Nae.gancho('startFall', 'urso.queda', function (next, o) { if (o && o.type === 'bear' && !o.hero) { try { const R = _rigs.get('crt:bear'); if (R && R.urso) { urPose(R, -1, -1, null); for (let i = 0; i < 4; i++) { R.knee[i].rotation.x = 0.1; R.ank[i].rotation.x = 0; } R.jaw.rotation.x = 0.35; } } catch (e) { } } return next(o); }, 46205);
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'urso.sombra', function (next, ctx, e, sx, sy, now) { if (e && e.type === 'bear' && R3.ok && !e.dieAt && !FALLS['m' + e.id] && ctx && ctx.save) softDab(ctx, sx, sy, 30, '#000000', 0.26); return next(ctx, e, sx, sy, now); }, 46206);
  /* o mel derramado e o peixe, no chão */
  const urDes = (ctx, x, y, c, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (c.k === 'm') { ctx.fillStyle = 'rgba(40,20,0,0.35)'; ctx.beginPath(); ctx.ellipse(1, 1, 9, 4, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(-1, -1, 1, 0, 0, 9); g.addColorStop(0, '#ffd45a'); g.addColorStop(1, '#c47a10'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(1.5, 0.6, 8, 3.4, 0.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, 2.4, 3, 1.4, 0, 0, 7); ctx.fill();   /* poça */
      ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.ellipse(-4, -2.4, 5, 3.6, -0.25, 0, 7); ctx.fill(); ctx.fillStyle = '#9c6436'; ctx.beginPath(); ctx.ellipse(-4.6, -3.4, 3.8, 2, -0.25, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.ellipse(0.4, -1.8, 1.5, 2.6, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#e8a018'; ctx.beginPath(); ctx.ellipse(0.8, -1, 1, 1.7, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,230,0.8)'; ctx.beginPath(); ctx.ellipse(3.4, 0, 1.6, 0.5, 0, 0, 7); ctx.fill(); }   /* o pote tombado */
    else { ctx.rotate(-0.35); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0.5, 1.6, 8, 2, 0, 0, 7); ctx.fill(); const cor = (LOOT[c.w] && LOOT[c.w].color) || '#9ab0c0'; ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(-1, 0, 7, 2.6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(9.5, -2.8); ctx.lineTo(8.6, 0); ctx.lineTo(9.5, 2.6); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-1.5, 0.9, 5.4, 1.1, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(30,40,50,0.5)'; ctx.beginPath(); ctx.ellipse(-1, -1.3, 5, 0.8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#101010'; ctx.beginPath(); ctx.arc(-6, -0.5, 0.65, 0, 7); ctx.fill(); }
    ctx.restore(); };
  if (typeof drawHerdade === 'function') Nae.gancho('drawHerdade', 'urso.isca', function (next, ctx, P, now) { const r = next(ctx, P, now);
    try { for (const id in G.tgChao || {}) { const c = G.tgChao[id]; if ((c.k !== 'm' && c.k !== 'x') || now > c.ate || now - c.t0 < c.voo) continue; const [x, y] = P(c.x, c.y, 0); ctx.globalAlpha = Math.min(1, (c.ate - now) / 1200); urDes(ctx, x, y, c, 1.1); ctx.globalAlpha = 1; } } catch (e) { } return r; }, 46207);
  if (typeof drawParticles === 'function') Nae.gancho('drawParticles', 'urso.isca', function (next, ctx, ox, oy, now, dt) { const r = next(ctx, ox, oy, now, dt);
    try { for (const id in G.tgChao || {}) { const c = G.tgChao[id]; if ((c.k !== 'm' && c.k !== 'x') || !c.voo || now - c.t0 >= c.voo) continue; const k = (now - c.t0) / c.voo, a = iso(c.fx, c.fy), b = iso(c.x, c.y); urDes(ctx, a.sx + (b.sx - a.sx) * k + ox, a.sy + (b.sy - a.sy) * k + oy - 24 * (1 - k) - 8 * Math.sin(Math.PI * k), c, 1.1); } } catch (e) { } return r; }, 46208);
}
