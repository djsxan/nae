/* ============================================================
   NIAN (v1.432.0) — monstros, segunda leva (Lenda da China). Tipo 'nian', chefe da invasão do Ano-Novo (js/invasao.js, tipo 'nian').
   Desce do Pico Cinzento na noite do primeiro dia de cada 30 (niAno) e vai ao Portão Norte. Se ninguém estiver por perto, espera a noite seguinte.
   No caminho come o trigo dos campos e abocanha viajantes e guardas (fase 5). As lanternas vermelhas da estrada o seguram: ele as derruba uma a uma.
   · CHIFRADA: raspa o chão e abaixa os chifres (fase 1, 1,2 s), corre em linha reta (fase 2) e levanta (fase 3): a pessoa passa por cima
     dos muros e morre na queda, mesmo de vida cheia. Esquivar de lado o deixa passar; se bater em árvore, pedra ou muro, fica tonto (fase 4).
   · MEDO (Lenda): VERMELHO (capa ou estandarte) o faz recuar (fase 6), e ele nunca investe contra quem o veste. BARULHO: a bomba de trovão ou um
     tiro o encolhem no chão (fase 7), e ali todo golpe entra uma vez e meia; o TAMBOR faz o mesmo aos poucos, a batidas seguidas.
   Números em NIAN.
   ============================================================ */
const NIAN = {
  ano: 30, h: [18, 22], portao: 'small',
  chifre: { d: [2.6, 9.5], prep: 1200, trava: 250, vel: 9, max: 12, raio: 1.05, ergue: 700, cd: [6500, 9500], furia: 0.6, voo: [4, 10], ms: 1350, tonto: 2800, firme: 0.6, cav: 4 },
  boca: { ve: 10, d: 1.5, dura: 2000, cd: 7000 }, trigo: { ve: 22, dura: 1700, max: 6, raio: 1.6, volta: 2, celeiro: 0.25 },
  lant: { n: 4, d0: 8, passo: 2.6, dura: 1500 },
  medo: { ve: 4.5, foge: 1700, cada: [5200, 7500], vel: 3.2 }, barulho: { cobre: 3600, livre: 9000, dano: 1.5, raio: 11 }, tambor: { raio: 10, janela: 7000, recua: 5, cobre: 10, bate: 450 },
};
if (typeof MON !== 'undefined') { MON.nian = { name: 'Nian', hp: 1200, dmg: [20, 37], xp: 900, gold: [60, 120], speed: 2.5, atk: 1700, aggro: 11, big: true, rad: 0.8, inteiro: 1, guarda: 0.22 }; if (typeof MON_TYPES !== 'undefined' && !MON_TYPES.includes('nian')) MON_TYPES.push('nian'); }
if (typeof MON_MELEE !== 'undefined') MON_MELEE.nian = { s: ['slashL', 'slashR', 'over'], blk: 0, W: 1.8 };
if (typeof LOOT !== 'undefined') LOOT.tambor_ano = { name: 'Tambor de Ano-Novo', price: 30, icon: '🥁', color: '#a83020', desc: 'Tambor de couro pintado de vermelho. Clique para bater. O Nian não suporta barulho: batidas seguidas o fazem recuar e depois se encolher no chão.' };
if (typeof INV_TOYS !== 'undefined') INV_TOYS.tambor_ano = 1;
if (typeof TRADE !== 'undefined' && TRADE.merchant && TRADE.merchant.sell) TRADE.merchant.sell.tambor_ano = 4;   /* o Empório do Borin vende */

/* ---------- servidor ---------- */
/* a capa ou o estandarte nas costas é vermelho? (a cor manda, não o nome) */
function niCorVerm(h) { const n = parseInt(String(h || '').slice(1), 16); if (!isFinite(n)) return false; const r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, M = Math.max(r, g, b), m = Math.min(r, g, b); return r === M && M > 70 && (M - m) / (M || 1) > 0.6 && Math.abs(g - b) < 0.22 * M; }
const niVerm = p => !!(p && p.cloak && typeof CLOAKS !== 'undefined' && CLOAKS[p.cloak] && niCorVerm(CLOAKS[p.cloak].tone));
function niHora() { return calHora(); }
const niRec = () => { const E = S.estate; if (!E) return null; if (!E.nian || !isFinite(E.nian.ano)) E.nian = { ano: Math.floor(calDia().cd / NIAN.ano), av: 0, trigo: [] }; return E.nian; };
/* a agenda: devolve true enquanto o Ano-Novo está por acontecer (as outras invasões esperam) */
function niAno(now) {
  const R = niRec(); if (!R) return false; const cd = calDia().cd, ano = Math.floor(cd / NIAN.ano); if (R.trigo && R.trigo.length && cd >= R.volta) { for (const i of R.trigo) if (WORLD.obj[i] === O.NONE) setObj(i, O.WHEAT); R.trigo = []; estateSave(); }
  if (ano <= R.ano) return false; const gente = ivaGente().some(p => !bdNovato(p) && Math.hypot(p.x - CENTER, p.y - CENTER) < INVA.longe); if (!gente) return false; const h = niHora();
  if (R.av !== cd && h < NIAN.h[1]) { R.av = cd; estateSave(); sys('🏮 Hoje é noite de Ano-Novo. Penduram lanternas vermelhas no Portão Norte: ao anoitecer, o Nian desce das montanhas. Dizem que ele teme o vermelho e o barulho.'); }
  if (h < NIAN.h[0] || h >= NIAN.h[1]) return true; let cerco = false; try { cerco = !!sgRec().on; } catch (e) { } if (cerco || (S.vj && S.vj.emb)) return true;
  if (ivaComeca('nian', NIAN.portao, now)) { R.ano = ano; estateSave(); } return true;
}
const niLant = () => { const I = S.inv; if (!I || I.tipo !== 'nian') return 0; if (I.lant == null) I.lant = NIAN.lant.n; return I.lant; };
/* o caminho comum desiste a 400 casas de busca, pouco para atravessar um pinhal: aqui a busca é maior e dura mais */
function niVai(m, x, y, v, dt, now) { m.wander = null; m.path = null; if (clearLine(m.x, m.y, x, y)) { m.niP = null; moveToward(m, x, y, v * dt); return; } if (!m.niP || !m.niP.length || now > (m.niPT || 0)) { if (now < (m.niPN || 0)) return; m.niPN = now + 600; m.niP = tilePath(m.x, m.y, x, y, 3000); m.niPT = now + 4000; } if (m.niP && m.niP.length) { const [wx, wy] = m.niP[0]; moveToward(m, wx, wy, v * dt); if (dist(m.x, m.y, wx, wy) < 0.3) m.niP.shift(); } }
function niCd(m) { return psRnd(NIAN.chifre.cd) * (m.hp < MON.nian.hp / 2 ? NIAN.chifre.furia : 1); }
/* a queda: escolhe onde a pessoa cai, do mais longe para o mais perto; muros não seguram */
function niCai(p, a) { const [d0, d1] = NIAN.chifre.voo, L = []; for (let d = d1; d >= d0; d -= 0.5) for (const o of [0, 0.12, -0.12, 0.26, -0.26]) { const x = p.x + Math.cos(a + o) * d, y = p.y + Math.sin(a + o) * d; if (inBounds(Math.floor(x), Math.floor(y)) && WORLD.bld[tileAt(x, y)] < 0 && WORLD.ground[tileAt(x, y)] !== T.WATER && canStand(x, y, 0, 0.3)) return [x, y]; } return null; }
function niJoga(m, p, a, now) {
  const C = NIAN.chifre, mid = m.id; near(m.x, m.y, { t: 'shake', s: 7 }); if (p.carrying && typeof dropCarried === 'function') dropCarried(p); if (p.drag && typeof stopDrag === 'function') stopDrag(p);
  if (p.cav) { try { cvDesmonta(p, '🐂 A chifrada levanta o cavalo, e você sai voando da sela!'); } catch (e) { } psFere(p, psRnd(MON.nian.dmg) * MON_DMG_K * C.firme, m, 'torso', 0.05); if (!p.downed && !p.gpMorto) gpArremessa(p, Math.cos(a), Math.sin(a), C.cav, { rag: 1, h: 60, por: mid }); return; }
  if (psFirme(p)) { psFere(p, psRnd(MON.nian.dmg) * MON_DMG_K, m, 'torso', 0.05); if (!p.downed && !p.gpMorto) gpArremessa(p, Math.cos(a), Math.sin(a), C.cav, { rag: 1, h: 60, por: mid }); return; }
  const q = niCai(p, a) || [p.x, p.y], fx = p.x, fy = p.y; near(fx, fy, { t: 'fling', id: p.id, fx, fy, fz: p.z || 0, tx: q[0], ty: q[1], tz: 0, ms: C.ms, rag: 1, h: 150, por: mid }); p.x = q[0]; p.y = q[1]; p.z = 0; p.flungUntil = now + C.ms + 900; p.lastMv = now; p.sit = null; p.atk = null;
  tell(p, '🐂 Os chifres entram por baixo e o mundo vira. Você vê o muro passar lá embaixo.'); setTimeout(() => { try { if (S.players[p.id] === p && !p.downed && !p.gpMorto) { near(p.x, p.y, { t: 'shake', s: 6 }); gpMata(p, S.monsters[mid] || m, '🐂 O Nian jogou você por cima dos muros, e o chão veio depressa.', 1800); } } catch (e) { } }, C.ms);
}
function niRecua(m, x, y, now) { m.gp = { f: 6, t0: now, a: Math.atan2(y - m.y, x - m.x), id: null }; m.atk = null; m.path = null; m.niV = now + NIAN.medo.foge + psRnd(NIAN.medo.cada); }
function niCobre(m, x, y, now) { if (now < (m.niBL || 0) || (m.gp && m.gp.f === 7)) return false; m.gp = { f: 7, t0: now, a: Math.atan2(y - m.y, x - m.x), id: null }; m.atk = null; m.path = null; m.niBL = now + NIAN.barulho.cobre + NIAN.barulho.livre; m.niC = Math.max(m.niC || 0, now + NIAN.barulho.cobre + 2500); for (const p of Object.values(S.players)) if (dist(p.x, p.y, m.x, m.y) < 16) tell(p, '💥 O estrondo dobra o Nian: ele se encolhe e tapa as orelhas. É agora!'); return true; }
/* tiro, bomba de trovão: qualquer estrondo do jogo passa por tiroEstrondo */
function niEstrondo(x, y, now, R) { for (const m of Object.values(S.monsters)) if (m.type === 'nian' && m.hp > 0 && dist(m.x, m.y, x, y) <= Math.max(NIAN.barulho.raio, R || 0) && !niCobre(m, x, y, now) && !(m.gp && m.gp.f === 7) && !(m.gp && m.gp.f === 3)) niRecua(m, x, y, now); }
function niTambor(p, now) {
  if (now < (p.useT || 0)) return; p.useT = now + NIAN.tambor.bate; if (now - (p.niTb || 0) > 900) near(p.x, p.y, { t: 'nitamb', id: p.id, ms: 1300 }); else near(p.x, p.y, { t: 'nitamb', id: p.id, ms: 1300, c: 1 }); p.niTb = now; let ouviu = 0;
  for (const m of Object.values(S.monsters)) { if (m.type !== 'nian' || !(m.hp > 0) || dist(m.x, m.y, p.x, p.y) > NIAN.tambor.raio) continue; ouviu = 1; const L = m.niT = (m.niT || []).filter(t => now - t < NIAN.tambor.janela); L.push(now); if (L.length >= NIAN.tambor.cobre && niCobre(m, p.x, p.y, now)) m.niT = []; else if (L.length === NIAN.tambor.recua && !(m.gp && (m.gp.f === 7 || m.gp.f === 3))) { niRecua(m, p.x, p.y, now); tell(p, '🥁 O Nian recua do tambor. Não pare de bater!'); } }
  if (!ouviu && now > (p.niTd || 0)) { p.niTd = now + 20000; tell(p, '🥁 O tambor ecoa pela noite.'); }
}
/* come o trigo em volta */
function niCome(m, x, y) { const R = niRec(), r = NIAN.trigo.raio, L = []; for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { if (!inBounds(i, j) || Math.hypot(i + 0.5 - x, j + 0.5 - y) > r + 0.3) continue; const k = j * MAP_W + i; if (WORLD.obj[k] === O.WHEAT) { setObj(k, O.NONE); L.push(k); } } if (R && L.length) { R.trigo = (R.trigo || []).concat(L); R.volta = calDia().cd + NIAN.trigo.volta; estateSave(); } return L.length; }
function niAchaTrigo(m) { const r = NIAN.trigo.ve; let b = null, bd = r; for (let j = Math.floor(m.y - r); j <= m.y + r; j++) for (let i = Math.floor(m.x - r); i <= m.x + r; i++) if (inBounds(i, j) && WORLD.obj[j * MAP_W + i] === O.WHEAT) { const d = Math.hypot(i + 0.5 - m.x, j + 0.5 - m.y); if (d < bd) { bd = d; b = [i + 0.5, j + 0.5]; } } return b; }
/* sem ninguém para enfrentar: abocanha, come, derruba as lanternas, segue para o portão */
function niMarcha(m, now, dt) {
  const I = S.inv, v = MON.nian.speed; m.homeX = m.x; m.homeY = m.y; m.returning = false; if (!I || I.tipo !== 'nian' || I.f !== 2) return false;
  let n = null, nd = NIAN.boca.ve; if (now >= (m.niN || 0)) for (const i of I.gs.concat(I.vs)) { const o = S.npcs[i]; if (!o || o.dead) continue; const d = dist(o.x, o.y, m.x, m.y) + (o.downed ? 2 : 0); if (d < nd) { nd = d; n = o; } }
  if (n) { if (dist(n.x, n.y, m.x, m.y) > NIAN.boca.d) niVai(m, n.x, n.y, v * 1.25, dt, now); else { m.gp = { f: 5, t0: now, a: Math.atan2(n.y - m.y, n.x - m.x), id: null, n: n.id }; m.path = null; if (!n.downed) { n.hp = 0; n.fight = null; n.flee = null; n.monT = null; n.downed = { until: now + 60000 }; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'hurt', ms: 300 }); } } return true; }
  if ((m.niTr || 0) < NIAN.trigo.max) { if (now >= (m.niTa || 0)) { m.niTa = now + 1500; m.niTx = niAchaTrigo(m); } const q = m.niTx; if (q) { if (dist(q[0], q[1], m.x, m.y) > 1.2) { if (now > (m.niTd || (m.niTd = now + 14000))) { m.niTr = 99; return true; } niVai(m, q[0], q[1], v, dt, now); } else { m.niTr = (m.niTr || 0) + 1; m.niTd = 0; m.niTx = null; m.niTa = 0; m.gp = { f: 5, t0: now, a: Math.atan2(q[1] - m.y, q[0] - m.x) || 0, id: null, tr: q }; m.path = null; } return true; } }
  const d = (m.x - I.g.x) * I.g.ux + (m.y - I.g.y) * I.g.uy, L = NIAN.lant, k = niLant(); if (k > 0 && d <= L.d0 + (k - 1) * L.passo + 1.6) { const a = Math.atan2(-I.g.uy, -I.g.ux); if (!m.niL) { m.niL = now; m.path = null; m.nextAtk = now + L.dura + 300; anim('m', m, k % 2 ? 'atk_slashL' : 'atk_slashR', m.x + Math.cos(a), m.y + Math.sin(a), { ms: 1100 }); } if (now - m.niL >= L.dura) { m.niL = 0; I.lant = k - 1; Net.toAll({ t: 'nilant', n: I.lant }); near(m.x, m.y, { t: 'shake', s: 3 }); } return true; }
  if (d <= INVA.porta + 1.5) { m.path = null; return true; } const [x, y] = ivaPonto(I, Math.max(INVA.porta, d - 5), 0); niVai(m, x, y, v * 0.8, dt, now); return true;
}
function niPensa(m, players, now, dt) {
  if (m.type !== 'nian' || !(m.hp > 0)) return false; const N = NIAN, C = N.chifre; let g = m.gp; if (m.gripBy) { m.gp = null; return false; }
  const some = S.inv && S.inv.f === 3 && m.inv; if (some) { if (g && g.f !== 3) m.gp = null; return false; }
  if (g && g.f === 7) { m.atk = null; m.path = null; m.wander = null; if (now - g.t0 >= N.barulho.cobre) { m.gp = null; m.nextAtk = now + 700; } return true; }
  if (g && g.f === 6) { m.atk = null; m.path = null; m.wander = null; const s = N.medo.vel * dt; for (const o of [0, 0.6, -0.6, 1.2, -1.2]) { const x = m.x - Math.cos(g.a + o) * s, y = m.y - Math.sin(g.a + o) * s; if (monStand(x, y, m)) { m.x = x; m.y = y; break; } } if (now - g.t0 >= N.medo.foge) { m.gp = null; m.nextAtk = now + 500; } return true; }
  /* o vermelho: quem o veste, de frente e perto, faz o bicho recuar */
  if (now >= (m.niV || 0) && (!g || g.f === 1 || g.f === 2)) for (const p of players) if (niVerm(p) && !p.downed && !(p.fl || 0) && dist(p.x, p.y, m.x, m.y) < N.medo.ve) { niRecua(m, p.x, p.y, now); if (now > (p.niVa || 0)) { p.niVa = now + 30000; tell(p, '🧣 O Nian vê o vermelho nas suas costas e recua, bufando.'); } return true; }
  if (g && g.f === 1) { m.atk = null; m.wander = null; m.path = null; const p = S.players[g.id], t = now - g.t0; if (p && t < C.prep - C.trava) g.a = Math.atan2(p.y - m.y, p.x - m.x); if (t >= C.prep) m.gp = { f: 2, t0: now, a: g.a, id: g.id, d: 0 }; return true; }
  if (g && g.f === 2) {
    m.atk = null; m.wander = null; m.path = null; let falta = C.vel * dt; const cx = Math.cos(g.a), cy = Math.sin(g.a); while (falta > 0) { const s = Math.min(0.3, falta), x = m.x + cx * s, y = m.y + cy * s; falta -= s;
      if (!monStand(x, y, m) || inSafe(x, y)) { m.gp = { f: 4, t0: now, a: g.a, id: null }; near(m.x, m.y, { t: 'shake', s: 6 }); return true; } m.x = x; m.y = y; g.d += s;
      for (const i of m.inv && S.inv ? S.inv.gs : []) { const n = S.npcs[i]; if (n && !n.dead && !n.downed && dist(n.x, n.y, x, y) < 1) vjDano(n, 120, null); }
      for (const q of players) { if (dist(q.x, q.y, x + cx * 0.5, y + cy * 0.5) > C.raio || q.dev || q.downed || q.gpMorto || (q.fl || 0) || now < (q.flungUntil || 0) || inSafe(q.x, q.y)) continue; if (now < (q.dodgeUntil || 0)) { if (g.w !== q.id) { g.w = q.id; near(q.x, q.y, { t: 'whiff', id: q.id }); } continue; }
        if (niVerm(q)) { niRecua(m, q.x, q.y, now); tell(q, '🧣 A um passo de você, o Nian vê o vermelho e crava as patas.'); return true; } m.gp = { f: 3, t0: now, a: g.a, id: q.id }; niJoga(m, q, g.a, now); return true; } }
    if (g.d >= C.max) { m.gp = null; m.niC = now + niCd(m); m.nextAtk = now + 700; } return true; }
  if (g && g.f === 3) { m.atk = null; m.path = null; if (now - g.t0 >= C.ergue) { m.gp = null; m.niC = now + niCd(m); m.nextAtk = now + 900; } return true; }
  if (g && g.f === 4) { m.atk = null; m.path = null; m.wander = null; if (now - g.t0 >= C.tonto) { m.gp = null; m.niC = now + niCd(m); m.nextAtk = now + 500; } return true; }
  if (g && g.f === 5) { m.atk = null; m.path = null; m.wander = null; const t = now - g.t0, n = g.n && S.npcs[g.n]; if (n) { n.x += (m.x + Math.cos(g.a) * 1.35 - n.x) * 0.5; n.y += (m.y + Math.sin(g.a) * 1.35 - n.y) * 0.5; } if (t >= (g.n ? N.boca.dura : N.trigo.dura)) { if (g.tr) niCome(m, g.tr[0], g.tr[1]); if (n) { near(n.x, n.y, { t: 'nicome', x: +n.x.toFixed(2), y: +n.y.toFixed(2) }); sys('🐂 O Nian abocanhou ' + n.name + '.'); visGone(n); if (S.inv) for (const k of ['gs', 'vs']) S.inv[k] = S.inv[k].filter(i => i !== g.n); m.niN = now + N.boca.cd; m.hp = Math.min(MON.nian.hp, m.hp + 30); } m.gp = null; } return true; }
  if (g) m.gp = null; if (now < (m.stunUntil || 0) || m.atk) return false; const p = S.players[m.aggro];
  if (!p || p.downed || p.gpMorto || (p.fl || 0) || inSafe(p.x, p.y) || dist(p.x, p.y, m.x, m.y) > 20) { let q = null, bd = MON.nian.aggro; for (const o of players) { if (!bdVale(o, now) || o.downed || o.gpMorto || (o.fl || 0) || inSafe(o.x, o.y) || (m.inv && bdNovato(o))) continue; const d = dist(o.x, o.y, m.x, m.y) / (o.crouch ? 0.6 : 1); if (d < bd) { bd = d; q = o; } } m.aggro = q ? q.id : null; if (!q) return niMarcha(m, now, dt); m.niL = 0; return false; }
  if (now >= (m.niC || 0) && gpAlvoOk(p, now) && !niVerm(p)) { const d = dist(p.x, p.y, m.x, m.y); if (d >= C.d[0] && d <= C.d[1] && (typeof losOk !== 'function' || losOk(m.x, m.y, p.x, p.y))) { m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id }; m.path = null; m.wander = null; return true; }
    if (d < C.d[0] && now >= (m.niR || 0)) { m.niR = now + 9000; if (Math.random() < 0.6) { m.gp = { f: 1, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id }; m.path = null; return true; } } }
  return false;
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('monsterThink', 'nian.pensa', function (next, m, players, now, dt) { if (m.type !== 'nian') return next(m, players, now, dt); let feito = false; try { feito = niPensa(m, players, now, Math.min(0.3, dt || 0.1)); } catch (e) { m.gp = null; feito = true; console.warn('nian', e); } if (feito) return; return next(m, players, now, dt); }, 146286);
  if (typeof tiroEstrondo === 'function') Nae.gancho('tiroEstrondo', 'nian.barulho', function (next, p, now, R) { const L = Object.values(S.monsters).filter(m => m.type === 'nian').map(m => [m, m.aggro, m.flee, m.atk]), r = next(p, now, R); for (const [m, a, f, k] of L) { m.flee = f; m.aggro = a; m.atk = k; } try { if (L.length && !(p.fl || 0)) niEstrondo(p.x, p.y, now, R); } catch (e) { console.warn('nian', e); } return r; }, 46557);
  if (typeof useItem === 'function') Nae.gancho('useItem', 'nian.tambor', function (next, p, k) { if (k !== 'tambor_ano' || !p || !(p.inv.tambor_ano > 0)) return next(p, k); if (!p.downed && !p.gpMorto) niTambor(p, now_()); }, 46558);
  const k15 = m => m && m.type === 'nian' && m.gp && m.gp.f === 7 ? NIAN.barulho.dano : 1;
  if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'nian.encolhido', function (next, p, m, dmg, ...a) { return next(p, m, Math.round(dmg * k15(m)), ...a); }, 46559);
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'nian.encolhido', function (next, p, m, mult, delay) { return next(p, m, mult * k15(m), delay); }, 46560);
  if (typeof ivaFim === 'function') Nae.gancho('ivaFim', 'nian.colheita', function (next, I, como, now) { const r = next(I, como, now); if (I.tipo === 'nian' && como === 'derrota') try { const C = celRec(); if (C) { const q = Math.floor((C.wheat || 0) * NIAN.trigo.celeiro); C.wheat = Math.max(0, (C.wheat || 0) - q); if (q > 0) sys('🌾 O celeiro da cidade perdeu ' + q + ' sacas de trigo.'); estateSave(); } } catch (e) { } return r; }, 46561);
}
