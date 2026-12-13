// ============================================================
//  DEFESA AUTOMÁTICA (lista 34, 13/12): ninguém segura mais botão para aparar. A perícia Defesa (USE.parry, 0 a 100) faz o
//  herói se defender sozinho de quem está à frente dele:
//   · todo golpe vindo da frente machuca menos (até 25% a menos no 100);
//   · chance de APARAR (segura o golpe e gasta fôlego; com escudo é bem maior), de ESQUIVAR (o golpe passa no vazio) e de
//     CONTRA-ATACAR (apara no tempo, desequilibra e devolve um golpe na hora).
//  Pelas costas, caído, atordoado, sem fôlego ou sobrecarregado não há defesa. Preparando um golpe, as chances caem à metade.
//  A esquiva de sempre (C) continua sendo do jogador. O aparar manual segue no servidor (p.parry), sem tecla por enquanto.
//  DEFA.on = 0 desliga tudo (testes que medem golpe por golpe).
// ============================================================
const DEFA = { on: 1, menos: 0.25, costas: -0.2, atacando: 0.5, pesado: 0.3,
  esq: [0.04, 0.16], contra: [0.03, 0.14], apara: { escudo: [0.16, 0.42], arma: [0.08, 0.26], punho: [0.04, 0.14] },   /* [perícia 0, perícia 100] */
  longe: [0.3, 0.65],   /* escudo contra flecha e magia: mais fácil que contra lâmina (equilíbrio medido em tools/retrato-pvp.js) */
  voc: { knight: 1, archer: 0.25, mage: 0.2 },   /* defender-se com arma é ofício do Cavaleiro; de mãos nuas, todos iguais */
  kamae: 0.06, talento: 0.02, custo: { esq: 10, contra: 8, escudo: 6, arma: 12, punho: 12 }, tonto: 450, dano: 0.7, pose: 420 };
const dfNivel = q => useLvl(q, 'parry') / 100, dfEntre = (f, L) => f[0] + (f[1] - f[0]) * L;
/* de frente para (x, y)? usa a direção em que o herói olha na tela */
function dfFrente(q, x, y) { const a = (q.dir | 0) * Math.PI / 4, sx = Math.sin(a), sy = Math.cos(a), fx = (sx + 2 * sy) / 2, fy = (2 * sy - sx) / 2, dx = x - q.x, dy = y - q.y, L = Math.hypot(fx, fy) * Math.hypot(dx, dy); return !L || (fx * dx + fy * dy) / L >= DEFA.costas; }
function dfPode(q, x, y, now) { return !!(DEFA.on && q && !q.dev && !q.downed && !q.parry && now >= (q.stunUntil || 0) && now >= (q.knockUntil || 0) && q.sleep == null && !q.sit && !q.bound && !q.casting && !q.flame && !q.drawT && !q.carrying && !q.lifted && !q.gripBy && !q.dragBy && !q.carriedBy && !q.bath && !q.medit && !q.cav && !q.riding && isFinite(x) && isFinite(y) && dfFrente(q, x, y)); }
const dfComo = q => hasShield(q) ? 'escudo' : q.sheathed || q.duel ? 'punho' : 'arma';
function dfChances(q) { const L = dfNivel(q), como = dfComo(q), kam = como === 'punho' && hasMove(q, 'kamae'), carga = typeof loadBand === 'function' ? loadBand(q) : 0, v = como === 'punho' ? 1 : DEFA.voc[q.cls] ?? 1;
  return { como, menos: DEFA.menos * L, esq: carga >= 2 ? 0 : dfEntre(DEFA.esq, L) * v, contra: dfEntre(DEFA.contra, L) * v + treeEff(q, 'parry') / 60 * DEFA.talento + (kam ? DEFA.kamae : 0), apara: dfEntre(DEFA.apara[kam ? 'arma' : como], L) * v }; }
/* sorteia a defesa de um golpe: null, 'esq', 'contra' ou 'apara' */
function dfRola(q, x, y, now, pesado) { if (!dfPode(q, x, y, now)) return null; const C = dfChances(q), m = q.atk && !q.atk.done ? DEFA.atacando : 1, f = q.cst ?? cstMaxOf(q); let r = Math.random();
  if ((r -= C.esq * m) < 0) return f >= DEFA.custo.esq ? 'esq' : null; if ((r -= C.contra * m) < 0) return f >= DEFA.custo.contra ? 'contra' : null;
  if ((r -= C.apara * m * (pesado && C.como !== 'escudo' ? DEFA.pesado : 1)) < 0) return f >= DEFA.custo[C.como] ? 'apara' : null; return null; }
/* aplica a defesa; at = { k: 'm' | 'p' | 'n', o, A }. Devolve true se o golpe não chegou. */
function dfDefende(q, at, now, big) { const o = at.o, A = at.A || {}, res = dfRola(q, o.x, o.y, now, (A.c || 0) >= HEAVY || big); if (!res) return false; const como = dfComo(q), mx = (q.x + o.x) / 2, my = (q.y + o.y) / 2;
  q.cstT = now; q.lastCombat = now;
  if (res === 'esq') { q.cst -= DEFA.custo.esq; useGain(q, 'parry', 1.5); near(q.x, q.y, { t: 'whiff', id: q.id }); sendStat(q); return true; }
  q._dfV = now + DEFA.pose; if (como === 'escudo') shieldWear(q, (big || (A.c || 0) >= HEAVY ? 8 : 3) * (A.shK || 1));
  if (at.k === 'p' && o.atk === A) { A.nochain = 1; A.C += COMBO.brk; }   /* golpe defendido quebra a cadeia de quem atacou */
  if (res === 'apara') { q.cst -= DEFA.custo[como]; useGain(q, 'parry', 1); near(q.x, q.y, { t: 'clang', x: mx, y: my }); sendStat(q); return true; }
  /* contra-ataque: desequilibra e devolve na hora */
  q.cst -= DEFA.custo.contra; useGain(q, 'parry', 3); q.ripUntil = now + RIPOSTE_MS; near(q.x, q.y, { t: 'clang', x: mx, y: my, perfect: 1, id: at.k === 'm' ? o.id : undefined }); const ang = Math.atan2(o.y - q.y, o.x - q.x);
  near(q.x, q.y, { t: 'anim', w: 'p', id: q.id, a: como === 'punho' ? 'punch' : 'atk_slashR', tx: o.x, ty: o.y, ms: 420, W: 90, ang });
  const W = como === 'punho' ? FIST : WEAPONS[wpnKey(q)] || FIST, M = MELEE[q.cls] || MELEE.knight;
  if (at.k === 'm') { o.stunUntil = Math.max(o.stunUntil || 0, now + DEFA.tonto); o.nextAtk = Math.max(o.nextAtk || 0, now + DEFA.tonto + 100); q._melee = true; try { hitRolled(q, o, Math.max(1, Math.round(roll(q, DEFA.dano * M.dmg * W.dmg).dmg)), false, 0, 0); } finally { q._melee = false; } }
  else if (at.k === 'p') { o.stunUntil = Math.max(o.stunUntil || 0, now + DEFA.tonto); near(o.x, o.y, { t: 'anim', w: 'p', id: o.id, a: 'hurt', ms: DEFA.tonto }); const d = Math.round(roll(q, DEFA.dano * M.dmg * W.dmg * (como === 'punho' ? PVP_FIST_K : PVP_MELEE_K)).dmg); damagePlayer(o, como === 'punho' || q.duel ? Math.min(d, Math.max(0, Math.floor(o.hp) - 1)) : d, { x: q.x, y: q.y, name: q.name }, 90, 'torso'); if (S.players[o.id]) sendStat(o); }
  else { o.nextAtk = now + 1200; o.stunUntil = now + 700; near(o.x, o.y, { t: 'anim', w: 'n', id: o.id, a: 'hurt', ms: 700 }); }   /* em morador e guarda só desequilibra: ferir continua sendo escolha do jogador */
  sendStat(q); return true; }
/* escudo contra flecha e magia: um sorteio vale por meio segundo (chama e jato acertam várias vezes) */
function dfEscudo(q, x, y) { const now = now_(); if (!hasShield(q) || !dfPode(q, x, y, now)) return false; const E = q._dfE; if (E && now - E.t < 500) return E.ok; const ok = Math.random() < dfEntre(DEFA.longe, dfNivel(q)); q._dfE = { t: now, ok }; if (ok) { q._dfV = now + DEFA.pose; useGain(q, 'parry', 1); } return ok; }

if (typeof Nae !== 'undefined' && typeof damagePlayer === 'function' && typeof S !== 'undefined') Nae.gancho('damagePlayer', 'defesa.menos', function (next, q, raw, m, ...r) {
  try { if (DEFA.on && q && raw > 1 && m && isFinite(m.x) && !q.downed && dfPode(q, m.x, m.y, now_())) { raw = Math.max(1, raw * (1 - DEFA.menos * dfNivel(q))); useGain(q, 'parry', 0.25); } } catch (e) { } return next(q, Math.round(raw), m, ...r); }, 43450);
