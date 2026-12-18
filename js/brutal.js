// ============================================================
//  BRUTALIDADE (combate etapa 5, 02/12): decepar 1,5 vez mais; golpe pesado na cabeça que mata decapita; execução com X
//  (alvo caído ou de joelhos, abaixo de 15% da vida) com a animação da arma na mão; tremor nos golpes pesados; sangue
//  normal ou forte (opção). Respostas do dono: execução entre jogadores em todo lugar (na cidade, sentinela vendo é
//  assassinato) e a tecla é o X (sem alvo para executar, o X continua mirando o inimigo mais perto).
// ============================================================
const BRUT = { sevX: 0.035, execR: 1.7, execMs: 1100, kneel: 0.15, shake: 5 };
/* golpe de execução de cada arma (a animação do golpe que já existe, mais lenta) */
const EXEC_ANIM = { dagger: 'atk_stab', spear: 'atk_stab', mace: 'atk_over', staff: 'atk_over', waraxe: 'atk_over', greatsword: 'atk_over', halberd: 'atk_over', sword: 'atk_over' };
const execBase = w => typeof wpnBase === 'function' ? wpnBase(w) : w;   /* v1.361: arma histórica vale pela arma-base */
const execBlade = w => ['sword', 'halberd', 'dagger', 'waraxe', 'greatsword'].includes(execBase(w));

// ---------------- SERVIDOR ----------------
/* quem dá para executar perto e na frente: jogador caído ou de joelhos, morador caído, monstro abaixo de 15% */
function execAlvo(p) { const fa = isFinite(p.fa) ? p.fa : 0, frente = (x, y) => { const d = dist(x, y, p.x, p.y); return d <= BRUT.execR && (d < 0.7 || Math.abs(angDiff(Math.atan2(y - p.y, x - p.x), fa)) < 1.4); }; let best = null, bd = 9;
  for (const q of Object.values(S.players)) { if (q === p || q.dev || (q.fl || 0) !== (p.fl || 0) || q.decap || !(q.downed || q.hp < q.maxHp * BRUT.kneel) || q.duel || (typeof tvOn === 'function' && tvOn(q)) || !frente(q.x, q.y)) continue; const d = dist(q.x, q.y, p.x, p.y); if (d < bd) { bd = d; best = { k: 'p', o: q }; } }
  for (const n of Object.values(S.npcs || {})) { if (n.dead || !n.downed || n.carriedBy || n.onBack || (n.fl || 0) !== (p.fl || 0) || !frente(n.x, n.y)) continue; const d = dist(n.x, n.y, p.x, p.y); if (d < bd) { bd = d; best = { k: 'n', o: n }; } }
  for (const m of Object.values(S.monsters)) { const D = MON[m.type]; if (!D || D.dragon || m.hp <= 0 || m.hp > (m.maxHp || D.hp) * BRUT.kneel || Math.abs((m.z || 0) - (p.z || 0)) > 0.5 || !frente(m.x, m.y)) continue; const d = dist(m.x, m.y, p.x, p.y); if (d < bd) { bd = d; best = { k: 'm', o: m }; } }
  return best; }
function execMsg(p) { const now = now_(); if (!p || p.downed || p.bound || p.lifted || p.carrying || p.atk || now < (p.stunUntil || 0) || now < (p.execT || 0)) return;
  if (p.sheathed || p.duel) { tell(p, 'Para executar, saque a arma (G).'); return; } const A = execAlvo(p); if (!A) { tell(p, 'Ninguém para executar aqui (caído, de joelhos, ou monstro quase morto, na sua frente).'); return; }
  const w = typeof wpnKey === 'function' ? wpnKey(p) : 'sword', o = A.o, a = Math.atan2(o.y - p.y, o.x - p.x); p.execT = now + BRUT.execMs + 400; p.fa = a; p.lastCombat = now;
  anim('p', p, EXEC_ANIM[execBase(w)] || 'atk_over', o.x, o.y, { ms: BRUT.execMs + 300, W: BRUT.execMs - 150, ang: a, reach: 1.6, arc: 0.5 });
  if (A.k === 'p') { tell(o, '⚠ ' + p.name + ' vai executar você!'); if (!o.downed) { o.stunUntil = Math.max(o.stunUntil || 0, now + BRUT.execMs + 200); near(o.x, o.y, { t: 'anim', w: 'p', id: o.id, a: 'hurt', ms: BRUT.execMs }); } }
  setTimeout(() => execFim(p, A, w), BRUT.execMs); }
function execFim(p, A, w) { if (!S.players[p.id] || p.downed) return; const o = A.o, who = { x: p.x, y: p.y, name: p.name }; if (dist(o.x, o.y, p.x, p.y) > BRUT.execR + 0.5) { tell(p, 'O alvo saiu do alcance.'); return; } const blade = execBlade(w), now = now_();
  near(o.x, o.y, { t: 'blood', x: o.x, y: o.y, n: 22 }); near(o.x, o.y, { t: 'shake', s: 9 }, 10);
  if (A.k === 'p') { const q = o; if (!S.players[q.id] || q.decap || !(q.downed || q.hp < q.maxHp * BRUT.kneel)) return;
    if (typeof witnessCrime === 'function' && !(typeof cvIn === 'function' && cvIn(q.x, q.y))) witnessCrime(p, p.x, p.y, 'murder');
    if (!q.downed) { if (blade) severPlayer(q, 'head', who); else { damagePlayer(q, q.hp + 999, who, 0, 'head'); } }
    if (q.downed) { if (blade && !((q.lost || 0) & LOST.head)) { q.lost = (q.lost || 0) | LOST.head; near(q.x, q.y, { t: 'sever', k: 'p', id: q.id, part: 'head', x: q.x, y: q.y, ax: p.x, ay: p.y }); } q.decap = true; q.downed.until = Math.min(q.downed.until || Infinity, now + 1200); }
    sys(p.name + ' executou ' + q.name + (blade ? ', de um golpe só.' : ', esmagando o crânio.')); sendStat(q); return; }
  if (A.k === 'n') { const n = o; if (n.dead || !n.downed) return; if (typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'murder'); npcDamage(n, 9999, p); if (!n.dead) npcDamage(n, 9999, p); tell(p, 'Você executou ' + (n.name || 'o morador').split(',')[0] + '.'); return; }
  const m = o; if (!S.monsters[m.id] || m.hp <= 0) return; if (blade && typeof MON_LOOK !== 'undefined' && MON_LOOK[m.type] && !MON[m.type].big) { m.lost = (m.lost || 0) | LOST.head; near(m.x, m.y, { t: 'sever', k: 'm', id: m.id, part: 'head', x: m.x, y: m.y, ax: p.x, ay: p.y }); }
  p._melee = true; try { hitRolled(p, m, m.hp + 9999, true, 0, 1); } finally { p._melee = false; } }

/* ---------- etapa 6: NPCs no sistema direcional ----------
   Sentinelas, seguranças e moradores bravos golpeiam como os monstros armados: escolhem o golpe (de cima, lateral, estocada,
   de baixo), preparam à vista (dá para ler e defender), a defesa perfeita do jogador os desequilibra e abre o contra-ataque,
   e levar um golpe durante a preparação interrompe. A sentinela e o segurança batem como soldados; o morador, bem menos. */
const NPC_MELEE = { guard: { s: ['over', 'slashL', 'slashR', 'stab', 'slashR'], W: 1.25, dmg: [9, 15], every: 1400 }, seg: { s: ['over', 'slashL', 'slashR', 'stab'], W: 1.2, dmg: [8, 14], every: 1450 }, morador: { s: ['slashL', 'slashR', 'over'], W: 1.45, dmg: [4, 8], every: 1700 } };
const npcMeleeOf = n => n.kind === 'guard' ? NPC_MELEE.guard : n.seg ? NPC_MELEE.seg : NPC_MELEE.morador;
/* começa um golpe do NPC contra o jogador q; devolve true se começou */
function npcStrike(n, q, now) { const D = npcMeleeOf(n), k = D.s[Math.floor(Math.random() * D.s.length)], B = STRIKES[k], W = Math.round(B.W * D.W), a = Math.atan2(q.y - n.y, q.x - n.x), t0 = now;
  n.nextAtk = now + D.every + Math.round(Math.random() * 300); n.face = a; n.natk = { k, t0, W, a };
  near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'atk_' + k, ms: W + B.R + 300, W, tx: q.x, ty: q.y, ang: a, reach: B.reach, arc: B.arc });
  setTimeout(() => { const A = n.natk; if (!A || A.t0 !== t0) return; n.natk = null; if (n.dead || n.downed || (n.hurtT || 0) > t0) return;   /* levou golpe na preparação: interrompido */
    if (!S.players[q.id] || q.downed || dist(n.x, n.y, q.x, q.y) > B.reach * 1.1 + 0.3) { near(n.x, n.y, { t: 'swoosh', id: n.id, w: 'n' }); return; }
    const t = now_(); if (t < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); return; }
    if (typeof dfDefende === 'function' && dfDefende(q, { k: 'n', o: n, A: { k } }, t)) return;   /* defesa automática */
    const BK = typeof blockEval === 'function' ? blockEval(q, k, n.x, n.y, a, t, W) : null;
    if (BK && BK.okZ) { if (BK.perfect) { n.nextAtk = t + 1600; n.stunUntil = t + 900; q.ripUntil = t + RIPOSTE_MS; q.cst = Math.min(cstMaxOf(q), q.cst + 5); near(q.x, q.y, { t: 'clang', x: (n.x + q.x) / 2, y: (n.y + q.y) / 2, perfect: 1 }); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'hurt', ms: 900 }); sendStat(q); return; }
      if (BK.shield) shieldWear(q, 3); q.cst -= BK.shield ? 8 : 16; near(q.x, q.y, { t: 'clang', x: (n.x + q.x) / 2, y: (n.y + q.y) / 2 }); if (q.cst <= 0) guardBreak(q, t); sendStat(q); return; }
    damagePlayer(q, Math.round(rint(D.dmg[0], D.dmg[1]) * B.mult), { x: n.x, y: n.y, name: n.name, id: n.id, npc: 1 }, 0, B.zone);
    if (B.trip && !q.downed && Math.random() < B.trip * 0.6) knockPlayer(q, { x: n.x, y: n.y }, t);
    if (q.atk && !q.atk.done) { q.atk = null; near(q.x, q.y, { t: 'anim', w: 'p', id: q.id, a: 'hurt' }); } }, W);
  return true; }

// ---------------- CLIENTE ----------------
/* o X executa quando há alguém para executar perto; senão mira o inimigo mais perto (como antes) */
function execPerto() { const me = G && G.me; if (!me) return false; const r = BRUT.execR + 0.2, perto = e => e && Math.hypot((e.rx ?? e.x) - me.x, (e.ry ?? e.y) - me.y) <= r && (e.fl || 0) === (me.fl || 0);
  for (const id in G.players) { const e = G.players[id]; if (e !== me && perto(e) && (e.downed || (e.hp != null && e.hp / (e.maxHp || 100) < BRUT.kneel))) return true; }
  for (const id in G.npcs) { const e = G.npcs[id]; if (perto(e) && e.npDown && !e.npDead) return true; }
  for (const id in G.monsters) { const e = G.monsters[id]; if (!e.dieAt && perto(e) && MON[e.type] && e.hp > 0 && e.hp <= (e.maxHp || MON[e.type].hp) * BRUT.kneel) return true; }
  return false; }
/* sangue forte (opção): mais manchas, respingos maiores e manchas que ficam 3 vezes mais */
const bloodK = () => typeof SET !== 'undefined' && SET.blood === '2' ? 2 : 1;
