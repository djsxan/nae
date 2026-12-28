/* ============================================================
   CAPITÃO VARRICK (v1.421.0) — redesenho dos monstros, chefes humanos. Tipo 'deserterchief', chefe da Torre dos Desertores.
   Capitão de verdade, de montante (espada de duas mãos), manto de pele e tabardo com o brasão inteiro (o dos soldados dele está raspado).
   · FASE 1: comanda a PAREDE DE ESCUDOS (js/desertores.js) de trás dela. Ergue o montante: a tropa fecha (fase 1 de m.gp). Aponta à frente:
     os escudos avançam juntos (fase 2). Quem fura a parede luta com ele, ainda devagar.
   · FASE 2, sem a parede (os de escudo mortos) ou com menos de 55% da vida: brada (fase 3) e luta de verdade: anda mais depressa e emenda dois ou três golpes.
   · O CHUTE (fases 4 e 5): dá um passo atrás, firma o pé e ergue o joelho (1,1 s); depois a sola no peito. Voa 6,5 casas, por cima da mureta.
     No alto da Torre dos Desertores (js/fortim.js), por cima do parapeito do sul ou do leste são 9 m de queda: morte, de vida cheia.
     Contra as paredes altas só bate; pela escada, rola e machuca as pernas. Escudo erguido virado para ele: só 2 casas.
     Esquiva, sair de lado ou dar dois passos atrás: chuta o ar e fica aberto 0,9 s.
   · NOVATO (proteção desligada desde a v1.427): não passa do parapeito.   · Nada de aviso no chão nem texto sobre ele: tudo se lê pelo corpo.
   Fases (m.gp.f): 1 manda fechar   2 manda avançar   3 brado   4 firma o pé   5 chuta   6 guarda baixa (fase 2)   7 aberto. Números em VARRICK.
   ============================================================ */
const VARRICK = {
  ordem: { fecha: 900, avanca: 750, cdFecha: 9000, cdAvanca: [6500, 9000], raio: 14, perto: 2.6 }, atras: 2.5, larga: 1.9,
  furia: { vida: 0.55, ms: 1100, vel: 1.28 },
  chute: { d: 1.75, prep: 1100, trava: 200, passo: 0.55, fecha: 0.75, ms: 420, alcance: 1.7, mira: 0.62, D: 6.5, escudo: 2, alto: 44, dano: [30, 55], queda: [45, 80], cd: [9000, 13000], cd1: [15000, 20000], aberto: 900, chao: 1500 },
  lento: 1.25, alc: 2.25, golpes: { vcima: { k: 'over', W: 700, R: 160, C: 480, arc: 0.4 }, vesq: { k: 'slashL', W: 560, R: 190, C: 400, arc: 1.25 }, vdir: { k: 'slashR', W: 560, R: 190, C: 400, arc: 1.25 }, vponta: { k: 'stab', W: 480, R: 140, C: 420, arc: 0.24 } },
  seq: [['vesq', 'vdir'], ['vdir', 'vesq', 'vcima'], ['vponta', 'vcima'], ['vcima'], ['vesq', 'vponta']], emenda: 0.72,
};
/* ---------- servidor ---------- */
function vkB(m) { return (m.bando && S.bandos && S.bandos[m.bando]) || null; }
function vkTropa(B, tipo) { return B ? B.ids.map(i => S.monsters[i]).filter(q => q && q.hp > 0 && (!tipo || q.type === tipo)) : []; }
/* por onde passa o corpo chutado: por cima de mureta, entulho e caixote; para em parede e árvore; as estacas matam */
const VK_BAIXO = () => VARRICK._b || (VARRICK._b = new Set([O.LOWWALL, O.RUBBLEBIG, O.RUBBLE, O.CRATE, O.BARREL, O.CAMPFIRE, O.WEAPONRACK, O.DUMMY, O.FENCE]));
function vkTrilho(p, ux, uy, D, semEstaca) {
  if (typeof ftEm === 'function' && (p.z || 0) >= 0.05 && ftEm(p.x, p.y)) return ftTrilho(p, ux, uy, D, semEstaca);   /* v1.428: lá do alto (js/fortim.js) */
  const r = { x: p.x, y: p.y, z: 0, muro: 0, estaca: 0, bate: 0 }; let passou = 0;
  for (let s = 0.25; s <= D; s += 0.25) { const x = p.x + ux * s, y = p.y + uy * s, i = tileAt(x, y), o = WORLD.obj[i];
    if (WORLD.ground[i] === T.CLIFF || WORLD.ground[i] === T.WATER || WORLD.bld[i] >= 0) { r.bate = WORLD.ground[i] === T.WATER ? 0 : 1; break; }
    if (o === O.SPIKES && !semEstaca) { r.x = Math.round(x); r.y = Math.round(y); r.muro = passou; r.estaca = 1; return r; }
    if (VK_BAIXO().has(o) || o === O.SPIKES) { if (o === O.LOWWALL || o === O.RUBBLEBIG) passou = 1; continue; }
    if (!canStand(x, y, 0, 0.22)) { if (BLOCKING.has(o)) { r.bate = 1; break; } continue; }
    r.x = x; r.y = y; r.muro = passou; }
  return r;
}
function vkVoa(p, m, a, D, txt) {   /* devolve o tempo de voo */
  const C = VARRICK.chute, ux = Math.cos(a), uy = Math.sin(a), R = vkTrilho(p, ux, uy, D, psNovo(p)), now = now_(), l = dist(R.x, R.y, p.x, p.y), ms = Math.round(620 + l * 62 + (R.caiu ? FORTIM_R.queda : 0)), mid = m.id, pid = p.id;
  if (p.carrying && typeof dropCarried === 'function') dropCarried(p); if (p.drag && typeof stopDrag === 'function') stopDrag(p);
  near(p.x, p.y, { t: 'fling', id: p.id, fx: p.x, fy: p.y, fz: p.z || 0, tx: R.x, ty: R.y, tz: R.z || 0, kb: R.caiu ? +R.kb.toFixed(2) : 0, ms, rag: 1, h: D > 3 ? C.alto : 12, por: m.id }); near(p.x, p.y, { t: 'shake', s: 6 });
  Object.assign(p, { x: R.x, y: R.y, z: R.z || 0, flungUntil: now + ms + 900, lastMv: now, sit: null, atk: null, atkQ: null, parry: null, drawT: null, casting: null }); p.knockUntil = Math.max(p.knockUntil || 0, now + ms + C.chao); p.stunUntil = Math.max(p.stunUntil || 0, now + ms + C.chao);
  if (txt) tell(p, txt);
  setTimeout(() => { try { const q = S.players[pid]; if (q !== p || q.downed || q.gpMorto) return; const mm = S.monsters[mid] || m; near(q.x, q.y, { t: 'shake', s: 5 });
    if (R.caiu) { ftMorre(q, mm, '🏰 O chute de Varrick jogou você por cima do parapeito. São nove metros até o chão.'); return; }
    if (R.estaca) { gpMata(q, mm, '🪵 O chute de Varrick jogou você por cima da muralha, direto nas estacas.', 2800); return; }
    if (R.muro) { tmFere(q, psRnd(C.queda), mm, Math.random() < 0.5 ? 'legL' : 'legR'); if (!q.downed && !q.gpMorto) tell(q, ftEm(q.x, q.y) ? '🧱 Você rolou escada abaixo.' : '🧱 Você caiu do lado de fora.'); } else if (R.bate) tmFere(q, psRnd(C.queda) * 0.7, mm, 'torso');
    if (!q.downed && !q.gpMorto) { near(q.x, q.y, { t: 'knock', k: 'p', id: q.id, ax: q.x - ux, ay: q.y - uy, ms: Math.max(300, q.knockUntil - now_()) }); sendStat(q); } } catch (e) { console.warn('varrick', e); } }, ms);
  return R;
}
function vkChuta(m, now) {
  const C = VARRICK.chute, g = m.gp; let al = null, bd = C.alcance;
  for (const q of Object.values(S.players)) { const d = dist(q.x, q.y, m.x, m.y); if (d <= bd && nvOk(q) && !q.dev && !q.downed && !q.gpMorto && !(q.fl || 0) && Math.abs(angDiff(g.a, Math.atan2(q.y - m.y, q.x - m.x))) < C.mira) { bd = d; al = q; } }
  if (!al) return false; if (now < (al.dodgeUntil || 0)) { near(al.x, al.y, { t: 'whiff', id: al.id }); return false; }
  if (al.cav) { try { cvDesmonta(al, '🥾 Varrick chuta o peito do seu cavalo e você cai da sela!'); } catch (e) { } return true; }
  if (al.gar || al.gripBy || al.dragBy || al.carriedBy || inSafe(al.x, al.y)) return false; if (psFirme(al)) { tmFere(al, psRnd(C.dano), m, 'torso'); return true; }
  const esc = psEscudo(al, m.x, m.y); if (esc) { shieldWear(al, 16); near(al.x, al.y, { t: 'clang', x: (al.x + m.x) / 2, y: (al.y + m.y) / 2 }); } tmFere(al, psRnd(C.dano) * (esc ? 0.3 : 1), m, 'torso'); if (al.downed || al.gpMorto) return true;
  vkVoa(al, m, g.a, esc ? C.escudo : C.D, esc ? '🛡 A sola de Varrick bate no seu escudo e joga você para trás.' : '🥾 A sola de Varrick acerta o seu peito em cheio!'); return true;
}
function vkFase2(m, B) { return m.vk2 || m.hp <= MON.deserterchief.hp * VARRICK.furia.vida || vkTropa(B, 'desesc').length < 2; }
function vkGolpe(m, p, now, nome, k) { const T = VARRICK.golpes[nome], q = k || 1; dsGolpe(m, p, now, { k: T.k, W: Math.round(T.W * q), R: T.R, C: Math.round(T.C * q), arc: T.arc }, nome, VARRICK.alc + (nome === 'vponta' ? 0.35 : 0)); }
function vkPensa(m, players, now, dt) {
  if (m.type !== 'deserterchief' || !(m.hp > 0)) return false; const d = MON.deserterchief, C = VARRICK.chute, W = VARRICK.ordem; let g = m.gp;
  if (now < (m.stunUntil || 0) || m.gripBy || m.returning || (m._burnT || 0) > now) { m.gp = null; m.vkS = null; return false; }
  const B = vkB(m), p = m.aggro && S.players[m.aggro];
  if (g && (g.f <= 5 || g.f === 7)) {
    m.wander = null; m.path = null; m.atk = null; m.ac = 0; const t = now - g.t0, q = S.players[g.id];
    if (g.f === 1) { if (q) g.a = Math.atan2(q.y - m.y, q.x - m.x); if (t >= W.fecha) { m.gp = null; m.vkF = now + W.cdFecha; if (B && q) { B.dsNao = 0; B.alvo = q.id; for (const o of vkTropa(B)) if (o !== m && !o.gripBy && dist(o.x, o.y, m.x, m.y) <= W.raio && (dsE(o.type) || !o.aggro)) { o.aggro = q.id; o.calmUntil = 0; o.flee = null; o.returning = false; } } } return true; }
    if (g.f === 2) { if (t >= W.avanca * 0.6 && !g.foi) { g.foi = 1; if (B) B.dsEmp = now; } if (t >= W.avanca) { m.gp = null; m.vkA = now + psRnd(W.cdAvanca); } return true; }
    if (g.f === 3) { if (t >= VARRICK.furia.ms) { m.gp = null; m.nextAtk = now + 150; m.vkC = Math.min(m.vkC || 0, now + 2500); } return true; }
    if (g.f === 4) { if (t < C.prep - C.trava && q) g.a = Math.atan2(q.y - m.y, q.x - m.x); const s = Math.min(1, t / 380) * C.passo - (g.p || 0); if (s > 0) { const x = m.x - Math.cos(g.a) * s, y = m.y - Math.sin(g.a) * s; if (canStand(x, y, 0, 0.3)) { m.x = x; m.y = y; } g.p = (g.p || 0) + s; }
      if (t < C.prep) return true; g.f = 5; g.t0 = now; g.p = 0; return true; }
    if (g.f === 5) { if (!g.foi) { const s = C.fecha * 0.5, x = m.x + Math.cos(g.a) * s, y = m.y + Math.sin(g.a) * s, a = players.some(o => dist(o.x, o.y, x, y) < 0.55); if (!a && canStand(x, y, 0, 0.3)) { m.x = x; m.y = y; } if (t >= 100) { g.foi = 1; g.ok = vkChuta(m, now) ? 1 : 0; m.vkC = now + psRnd(m.vk2 ? C.cd : C.cd1); } }
      if (t >= C.ms) { if (g.ok) m.gp = null; else m.gp = { f: 7, t0: now, a: g.a, id: g.id }; m.nextAtk = now + (g.ok ? 500 : C.aberto); } return true; }
    if (t >= C.aberto) m.gp = null; return true; }
  if (!p || p.downed || p.gpMorto || !bdVale(p, now)) { m.gp = null; m.vkS = null; if (!m.aggro && m.hp >= d.hp) m.vk2 = 0; return false; }
  if (!m.vk2 && vkFase2(m, B)) { m.vk2 = 1; m.vkS = null; m.atk = null; m.gp = { f: 3, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id }; for (const q of players) if (dist(q.x, q.y, m.x, m.y) < 14) tell(q, '🗡️ Varrick: “Se quer bem feito... faço eu mesmo!”'); return true; }
  if (m.atk) return false; const dd = dist(p.x, p.y, m.x, m.y), a = Math.atan2(p.y - m.y, p.x - m.x), ve = sightClear(m.x, m.y, p.x, p.y), chao = now < (p.knockUntil || 0) || now < (p.flungUntil || 0) || psTem(p);
  /* o chute: nas duas fases, só em quem está de pé e colado */
  if (dd <= C.d && now >= (m.vkC || 0) && !chao && gpAlvoOk(p, now) && !inSafe(p.x, p.y)) { m.vkS = null; m.gp = { f: 4, t0: now, a, id: p.id }; return true; }
  if (!m.vk2) {   /* comanda de trás da parede */
    const P = B && B.dsP; if (P && P.id === p.id) {
      if (now >= (m.vkA || 0) && dist(P.x, P.y, p.x, p.y) <= W.perto && P.erro < DESERT.parede.solto && !B.dsE && !chao) { m.gp = { f: 2, t0: now, a, id: p.id }; return true; }
      if (dd > VARRICK.larga) { const x = P.x - Math.cos(P.a) * VARRICK.atras, y = P.y - Math.sin(P.a) * VARRICK.atras, l = dist(x, y, m.x, m.y); m.wander = null; m.ac = 0; if (l > 0.35) { if (!moveToward(m, x, y, Math.min(l, bdVel(m, d, now) * dt)) && l > 2) chase(m, x, y, bdVel(m, d, now) * dt, now); } else bdVira(m, p.x, p.y); if (!m.gp) m.gp = { f: 6, t0: now, a, id: p.id }; m.gp.a = a; return true; } }
    else if (now >= (m.vkF || 0) && dd > VARRICK.larga && dd < 12 && ve) { m.gp = { f: 1, t0: now, a, id: p.id }; return true; } }
  if (dd > 4 || !ve) { m.gp = null; m.vkS = null; return false; }   /* longe: a perseguição de sempre */
  m.wander = null; m.ac = 0; m.lostAt = 0; m.path = null; if (!m.gp || m.gp.f !== 6) m.gp = { f: 6, t0: now, a, id: p.id }; m.gp.a = a;
  if (dd <= VARRICK.alc - 0.15 && now >= (m.nextAtk || 0) && !chao) { const F = m.vk2; if (!m.vkS || !m.vkS.length) { const L = VARRICK.seq[Math.floor(Math.random() * VARRICK.seq.length)]; m.vkS = F ? L.slice() : [L[0]]; m.vkN = 0; } const n = m.vkS.shift(); vkGolpe(m, p, now, n, F ? (m.vkN++ ? VARRICK.emenda : 1) : VARRICK.lento); if (m.vkS.length) m.nextAtk = now + m.atk.W + m.atk.R + m.atk.C * 0.55; else m.vkS = null; return true; }
  const alvo = VARRICK.alc - 0.55, step = bdVel(m, d, now) * dt * (m.vk2 ? VARRICK.furia.vel : 0.8); if (chao) { if (dd < 1.8) dsAnda(m, m.x - Math.cos(a), m.y - Math.sin(a), step * 0.5); } else if (dd > alvo + 0.1) { if (!moveToward(m, p.x, p.y, Math.min(step, dd - alvo))) dsAnda(m, p.x, p.y, Math.min(step, dd - alvo)); }
  return true;
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined')
  Nae.gancho('monsterThink', 'varrick.pensa', function (next, m, players, now, dt) { if (m.type !== 'deserterchief') return next(m, players, now, dt); let feito = false; try { feito = vkPensa(m, players, now, dt); } catch (e) { m.gp = null; console.warn('varrick', e); } if (feito) return; return next(m, players, now, dt); }, 46380);

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') GOLPE.deserterchief = { k: 'varrick' };
if (typeof GP_POSE_T !== 'undefined') GP_POSE_T.deserterchief = { 1: ['vk_ordem', 900, 12, 0], 2: ['vk_aponta', 750, 12, 0], 3: ['vk_brado', 1100, 14, 0], 4: ['vk_firma', 1100, 14, 0], 5: ['vk_chuta', 420, 10, 0], 6: ['vk_guarda', 1500, 12, 1], 7: ['vk_aberto', 900, 10, 0] };
if (typeof MON_LOOK !== 'undefined' && typeof tone === 'function') { MON_SCALE.deserterchief = 1.17; MON_LOOK.deserterchief = () => ({ skin: tone('#b98f70'), hair: tone('#6e6a66'), beard: tone('#77726c'), armor: 'plate', pattern: 'scales', body: tone('#54575e'), body2: tone('#2a1a10'), accent: tone('#2e2824'), legs: tone('#38322e'), boots: tone('#1e140c'), trim: tone('#8a6c34'), head: 'none', weapon: null, cape: 1, capeTone: tone('#4c1a16') }); }
/* tabardo do capitão: as mesmas duas cores dos soldados, com a torre bordada a ouro, inteira */
function vkTela() { return VARRICK._t || (VARRICK._t = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d'); let s = 41; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.fillStyle = '#9c7a28'; x.fillRect(0, 0, 128, 384); x.fillStyle = '#2b2522'; x.fillRect(128, 0, 128, 384); x.save(); x.translate(128, 128); x.scale(1.05, 1.05); for (const [c1, k] of [['#1a1410', 1.1], ['#d8b054', 1]]) { x.save(); x.scale(k, k); x.fillStyle = c1; x.beginPath(); for (const [a, b] of [[-34, 60], [-26, -34], [-38, -34], [-38, -62], [-22, -62], [-22, -50], [-8, -50], [-8, -62], [8, -62], [8, -50], [22, -50], [22, -62], [38, -62], [38, -34], [26, -34], [34, 60]]) x.lineTo(a, b); x.closePath(); x.fill(); x.restore(); } x.fillStyle = '#241c16'; x.beginPath(); x.arc(0, 34, 11, Math.PI, 0); x.lineTo(11, 60); x.lineTo(-11, 60); x.fill(); x.fillRect(-4, -22, 8, 22); x.restore();
    x.fillStyle = '#c8a24a'; x.fillRect(0, 0, 256, 7); x.fillRect(0, 366, 256, 6); for (let i = 0; i < 40; i++) { const px = R() * 256, py = 120 + R() * 264, r = 8 + R() * 30, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(36,22,12,' + (0.1 + R() * 0.2) + ')'); g.addColorStop(1, 'rgba(36,22,12,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(16,10,8,0.8)'; x.lineWidth = 3; const px = 20 + R() * 200, py = 200 + R() * 150; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 14 + R() * 26, py + 20 + R() * 30); x.stroke(); } const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })()); }
function vkEnfeita(R, S) {
  const H = R.head, ch = R.chest, sp = R.spine, aco = mat('#8b9098', 'metal', { roughness: 0.36 }), acoE = mat('#3e4147', 'darkmetal'), ouro = mat('#a8843a', 'metal', { roughness: 0.45 }), couro = mat('#4a3220', 'leather'), couroE = mat('#24180f', 'leather'), malha = mat('#4c4f56', 'darkmetal', { roughness: 0.6 }), cab = mat('#6e6a66', 'hair'), cabC = mat('#8c8780', 'hair');
  const add = (p, o, sx, sy, sz, rx, ry, rz) => { if (sx != null) o.scale.set(sx, sy, sz); if (rx != null) o.rotation.set(rx, ry || 0, rz || 0); p.add(o); return o; }, cil = (n, r1, r2, h, a0, al) => geo('vk' + n + S, () => new THREE.CylinderGeometry(r1 * S, r2 * S, h * S, 22, 1, true, a0, al)), G = i => psFr(Math.sin(i * 12.99 + 4) * 437.5);
  const pano = new THREE.MeshStandardMaterial({ map: vkTela(), roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
  { const f = new THREE.Mesh(cil('tabf', 0.18, 0.192, 0.52, -1.0, 2.0), pano); add(ch, f, 1.24, 1, 0.88); f.position.y = -0.03 * S; const b = new THREE.Mesh(cil('tabb', 0.18, 0.192, 0.52, Math.PI - 1.0, 2.0), mat('#332a22', 'cloth', { side: THREE.DoubleSide })); add(ch, b, 1.24, 1, 0.88); b.position.y = -0.03 * S;
    for (const z of [1, -1]) for (let i = 0; i < 5; i++) { const u = (i - 2) / 2.5, h = (0.42 + G(i + z) * 0.08) * S, t = mesh(boxG(0.076 * S, h, 0.012 * S), mat(u < 0 ? '#8a6c24' : '#2b2522', 'cloth', { side: THREE.DoubleSide }), u * 0.185 * S, -0.09 * S - h / 2, z * (0.172 - u * u * 0.03) * S); t.rotation.set(-z * 0.12, 0, u * 0.1); sp.add(t); } }
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, h = 0.2 * S, t = mesh(boxG(0.12 * S, h, 0.022 * S), malha, Math.sin(a) * 0.172 * S, -0.17 * S, Math.cos(a) * 0.132 * S); t.rotation.y = a; sp.add(t); }
  { add(sp, mesh(cylG(0.2 * S, 0.2 * S, 0.075 * S), couroE, 0, -0.055 * S, 0), 1.08, 1, 0.86); const f = mesh(cylG(0.05 * S, 0.05 * S, 0.02 * S, 12), ouro, 0, -0.055 * S, 0.178 * S); f.rotation.x = Math.PI / 2; sp.add(f); const bl = mesh(boxG(0.1 * S, 0.11 * S, 0.06 * S), couro, -0.18 * S, -0.14 * S, 0.05 * S); bl.rotation.y = -0.6; sp.add(bl); }
  /* ombreiras de lâminas: a esquerda, a da frente na guarda, é maior */
  [[R.A, 0.94], [R.B, 1.22]].forEach(([K, k]) => { for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(geo('vkomb' + i + S + k, () => new THREE.SphereGeometry((0.108 - i * 0.007) * S * k, 16, 8, 0, 6.283, 0, 1.35)), i % 2 ? acoE : aco); m.material.side = THREE.DoubleSide; add(K.sh, m, 1.05, 0.8, 1.1); m.position.y = (0.022 - i * 0.045) * S; } const f = mesh(torG(0.1 * S * k, 0.007 * S), ouro, 0, -0.112 * S, 0); f.rotation.x = Math.PI / 2; K.sh.add(f);
    add(K.sh, mesh(cylG(0.066 * S, 0.072 * S, 0.17 * S, 12), malha, 0, -0.16 * S, 0)); add(K.el, mesh(sphG(0.066 * S), aco, 0, 0, 0), 1, 1, 1.1); add(K.el, mesh(coneG(0.03 * S, 0.06 * S, 6), acoE, 0, 0, -0.075 * S), null, null, null, -Math.PI / 2); K.el.add(mesh(cylG(0.063 * S, 0.05 * S, 0.17 * S, 12), aco, 0, -0.13 * S, 0)); { const r = mesh(torG(0.06 * S, 0.008 * S), ouro, 0, -0.055 * S, 0); r.rotation.x = Math.PI / 2; K.el.add(r); } add(K.hand, mesh(sphG(0.056 * S), acoE, 0, -0.01 * S, 0)); add(K.hand, mesh(cylG(0.07 * S, 0.055 * S, 0.06 * S, 12), aco, 0, 0.055 * S, 0)); });
  for (const L of [R.LA, R.LB]) { add(L.kn, mesh(sphG(0.08 * S), aco, 0, 0, 0.035 * S), 1, 1.15, 0.75); add(L.kn, mesh(coneG(0.026 * S, 0.05 * S, 6), ouro, 0, 0, 0.105 * S), null, null, null, Math.PI / 2); const g = mesh(capG(0.066 * S, 0.24 * S), aco, 0, -0.2 * S, 0.028 * S); add(L.kn, g, 0.95, 1, 0.75); for (const y of [-0.12, -0.27]) { const t = mesh(torG(0.074 * S, 0.009 * S), couroE, 0, y * S, 0.004 * S); t.rotation.x = Math.PI / 2; L.kn.add(t); } add(L.ft || L.kn, mesh(sphG(0.062 * S), acoE, 0, 0.0, 0.055 * S), 0.95, 0.55, 1.7); }
  /* gola de aço e manto de pele de lobo nos ombros */
  { const g = new THREE.Mesh(cil('gola', 0.098, 0.17, 0.13, 0, 6.2832), mat('#767b83', 'metal', { roughness: 0.4, side: THREE.DoubleSide })); g.position.set(0, 0.27 * S, 0); g.scale.set(1.08, 1, 0.92); ch.add(g); const t = mesh(torG(0.1 * S, 0.008 * S), ouro, 0, 0.333 * S, 0); t.rotation.x = Math.PI / 2; ch.add(t); }
  { const P = [mat('#3a332d', 'hair'), mat('#5b5148', 'hair'), mat('#837769', 'hair')]; for (let i = 0; i < 150; i++) { const a = -2.35 + 4.7 * (i % 30) / 29 + (G(i) - 0.5) * 0.12 + Math.PI, fila = Math.floor(i / 30), r = 0.13 + fila * 0.028, y = 0.292 - fila * 0.034, l = (0.075 + G(i + 60) * 0.045) * S, c = mesh(coneG((0.019 + G(i + 9) * 0.008) * S, l, 5), P[(fila + (i % 3 === 0 ? 1 : 0)) % 3], Math.sin(a) * r * 1.28 * S, y * S, Math.cos(a) * r * 0.98 * S); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * 0.75, -0.95 - G(i + 3) * 0.4, Math.cos(a) * 0.7).normalize()); ch.add(c); } for (const s of [-1, 1]) { const f = mesh(cylG(0.028 * S, 0.028 * S, 0.018 * S, 12), ouro, s * 0.1 * S, 0.235 * S, 0.158 * S); f.rotation.x = Math.PI / 2; ch.add(f); } for (let k = 0; k < 6; k++) ch.add(mesh(sphG(0.0105 * S), ouro, (-0.08 + k * 0.032) * S, (0.226 - Math.sin((k + 0.5) / 6 * Math.PI) * 0.028) * S, 0.17 * S)); }
  /* cabeça descoberta: cabelo grisalho para trás, aro de ferro, cicatriz no olho e barba em trança */
  for (let i = 0; i < 46; i++) { const u = i / 45, a = Math.PI + (G(i) - 0.5) * 3.3, y = 0.07 - G(i + 7) * 0.09, l = (0.12 + G(i + 2) * 0.09) * S, c = mesh(coneG(0.02 * S, l, 5), u < 0.6 ? cab : cabC, Math.sin(a) * 0.1 * S, y * S, Math.cos(a) * 0.1 * S - 0.01 * S); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * 0.35, -1, Math.cos(a) * 0.32).normalize()); c.position.y -= l * 0.25; H.add(c); }
  { const t = mesh(torG(0.119 * S, 0.0085 * S), acoE, 0, 0.055 * S, -0.004 * S); t.rotation.x = Math.PI / 2 + 0.12; H.add(t); add(H, mesh(sphG(0.014 * S), mat('#7a1a14', 'metal'), 0, 0.044 * S, 0.116 * S), 1, 1, 0.6); const z = mesh(boxG(0.006 * S, 0.085 * S, 0.006 * S), mat('#7e4238', 'cloth'), 0.046 * S, 0.012 * S, 0.105 * S); z.rotation.z = 0.22; H.add(z); }
  for (const [x, y, z, r, sy] of [[0, -0.105, 0.078, 0.052, 1.25], [-0.045, -0.078, 0.07, 0.04, 1.1], [0.045, -0.078, 0.07, 0.04, 1.1], [-0.075, -0.035, 0.05, 0.028, 1.5], [0.075, -0.035, 0.05, 0.028, 1.5], [0, -0.16, 0.088, 0.034, 1.1], [0, -0.2, 0.094, 0.029, 1.1], [0, -0.238, 0.096, 0.024, 1.2]]) add(H, mesh(sphG(r * S), y < -0.15 ? cabC : cab, x * S, y * S, z * S), 1, sy, 0.82); add(H, mesh(cylG(0.026 * S, 0.026 * S, 0.02 * S, 10), ouro, 0, -0.262 * S, 0.096 * S)); for (const s of [-1, 1]) add(H, mesh(capG(0.014 * S, 0.055 * S), cabC, s * 0.028 * S, -0.038 * S, 0.107 * S), null, null, null, 0, 0, Math.PI / 2 + s * 0.55);
  /* o montante: 1,65 m, de pé no eixo Y, com o pomo em y = 0 (mesma convenção da lança: dsLanca) */
  const faz = () => { const L = new THREE.Group(), q = (g, m, x, y, z) => { const o = mesh(g, m, x * S, y * S, z * S); L.add(o); return o; }; q(sphG(0.034 * S), ouro, 0, 0.02, 0).scale.set(1, 1.1, 0.7); q(cylG(0.0175 * S, 0.0205 * S, 0.36 * S, 9), couroE, 0, 0.21, 0); for (let k = 0; k < 9; k++) { const t = q(torG(0.02 * S, 0.0035 * S), couro, 0, 0.06 + k * 0.037, 0); t.rotation.x = Math.PI / 2 + 0.3; } q(torG(0.021 * S, 0.006 * S), ouro, 0, 0.225, 0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const b = q(cylG(0.012 * S, 0.0165 * S, 0.17 * S, 8), acoE, s * 0.085, 0.405, 0); b.rotation.z = -s * (Math.PI / 2 - 0.16); q(sphG(0.019 * S), ouro, s * 0.172, 0.42, 0); const gc = q(coneG(0.018 * S, 0.075 * S, 5), aco, s * 0.045, 0.6, 0); gc.rotation.z = -s * 1.1; gc.scale.set(1, 1, 0.5); } q(boxG(0.05 * S, 0.05 * S, 0.034 * S), acoE, 0, 0.4, 0); q(boxG(0.034 * S, 0.17 * S, 0.02 * S), couroE, 0, 0.5, 0);
    q(boxG(0.068 * S, 0.98 * S, 0.011 * S), aco, 0, 1.08, 0); q(boxG(0.018 * S, 0.86 * S, 0.0165 * S), acoE, 0, 1.0, 0); const p = q(coneG(0.048 * S, 0.15 * S, 4), aco, 0, 1.645, 0); p.scale.set(1, 1, 0.17); p.rotation.y = 0; return L; };
  const L = faz(); ch.add(L); R.dsL = L; const L2 = faz(); L2.position.y = 0.2 * S; L2.rotation.x = Math.PI; L2.visible = false; R.A.hand.add(L2); R.dsL2 = L2; R.vk = 1;
}
const VK_G = { g: [-0.16, 1.02, 0.17], d: [0.1, 0.62, 0.78], b: 0.1, h: 0.23, tl: 0.13, tw: -0.28, ht: 0.05, lA: [0.34, -0.42], lB: [-0.42, -0.3] };
const VK_P = {
  parado: [[0, { g: [-0.27, 1.15, 0.2], d: [-0.08, 0.6, -0.8], b: 0.14, h: 0, tl: -0.03, tw: 0, ht: 0.02, lA: [0.05, -0.05], lB: [-0.05, -0.04] }]],
  anda: [[0, { g: [-0.27, 1.17, 0.2], d: [-0.08, 0.6, -0.8], b: 0.14, h: 0, tl: 0.07, tw: 0, ht: 0.03 }]],
  vk_guarda: [[0, VK_G], [0.5, { ...VK_G, g: [-0.16, 1.0, 0.18], tl: 0.16, lA: [0.35, -0.47], lB: [-0.43, -0.35] }], [1, VK_G]],
  vk_ordem: [[0, { g: [-0.25, 1.2, 0.2], d: [-0.1, 0.7, -0.6], b: 0.14, h: 0, tl: 0.05, tw: 0, ht: 0.05, lA: [0.1, -0.1], lB: [-0.1, -0.1] }], [0.35, { g: [-0.3, 2.0, 0.08], d: [0.02, 1, 0.02], b: 0.14, h: 0, tl: -0.17, tw: 0.12, ht: -0.12, lA: [0.3, -0.12], lB: [-0.34, -0.1] }], [0.8, { g: [-0.3, 2.03, 0.08], d: [0.02, 1, 0.05], b: 0.14, h: 0, tl: -0.2, tw: 0.12, ht: -0.16, lA: [0.3, -0.12], lB: [-0.34, -0.1] }], [1, VK_G]],
  vk_aponta: [[0, { g: [-0.3, 1.95, 0.0], d: [0, 0.9, -0.4], b: 0.14, h: 0, tl: -0.15, tw: -0.25, ht: 0, lA: [0.3, -0.12], lB: [-0.3, -0.1] }], [0.32, { g: [-0.2, 1.52, 0.52], d: [0.03, 0.02, 1], b: 0.14, h: 0, tl: 0.26, tw: 0.3, ht: -0.1, lA: [0.55, -0.35], lB: [-0.65, -0.3] }], [1, { g: [-0.2, 1.5, 0.52], d: [0.03, 0.0, 1], b: 0.14, h: 0, tl: 0.24, tw: 0.3, ht: -0.1, lA: [0.55, -0.35], lB: [-0.65, -0.3] }]],
  vk_brado: [[0, VK_G], [0.25, { g: [-0.3, 1.0, 0.0], d: [-0.6, -0.2, 0.7], b: 0.14, h: 0, tl: 0.35, tw: 0, ht: 0.3, lA: [0.3, -0.5], lB: [-0.3, -0.5], k: [0.25, 1.05, 0.25] }], [0.5, { g: [-0.66, 1.4, 0.05], d: [-0.75, 0.55, 0.3], b: 0.14, h: 0, tl: -0.32, tw: 0, ht: -0.42, lA: [0.3, -0.12], lB: [-0.35, -0.1], k: [0.7, 1.35, 0.05] }], [0.85, { g: [-0.68, 1.43, 0.03], d: [-0.75, 0.6, 0.28], b: 0.14, h: 0, tl: -0.35, tw: 0, ht: -0.45, lA: [0.3, -0.12], lB: [-0.35, -0.1], k: [0.72, 1.38, 0.03] }], [1, { g: [-0.3, 1.1, 0.15], d: [0, 0.6, 0.6], b: 0.14, h: 0, tl: 0.1, tw: -0.2, ht: 0, lA: [0.3, -0.3], lB: [-0.35, -0.3], k: [0.3, 1.0, 0.3] }]],
  /* passo atrás, pé firme (esquerdo, atrás, joelho dobrado), montante afastado para o lado e o joelho direito subindo ao peito */
  vk_firma: [[0, VK_G], [0.3, { g: [-0.42, 1.08, -0.06], d: [-0.72, 0.3, -0.5], b: 0.14, h: 0, tl: 0.02, tw: -0.3, ht: 0.05, lA: [0.35, -0.1], lB: [-0.5, -0.45], k: [0.3, 1.15, 0.32] }], [0.55, { g: [-0.5, 1.12, -0.12], d: [-0.8, 0.32, -0.45], b: 0.14, h: 0, tl: -0.12, tw: -0.25, ht: 0.12, lA: [0.35, -0.2], lB: [-0.42, -0.62], k: [0.42, 1.2, 0.3] }], [0.82, { g: [-0.56, 1.16, -0.14], d: [-0.85, 0.35, -0.4], b: 0.14, h: 0, tl: -0.3, tw: -0.15, ht: 0.28, lA: [1.75, -1.95], lB: [-0.24, -0.5], k: [0.5, 1.25, 0.24] }], [1, { g: [-0.57, 1.17, -0.15], d: [-0.85, 0.36, -0.4], b: 0.14, h: 0, tl: -0.34, tw: -0.15, ht: 0.3, lA: [1.85, -2.1], lB: [-0.24, -0.54], k: [0.52, 1.26, 0.22] }]],
  vk_chuta: [[0, { g: [-0.57, 1.17, -0.15], d: [-0.85, 0.36, -0.4], b: 0.14, h: 0, tl: -0.34, tw: -0.15, ht: 0.3, lA: [1.85, -2.1], lB: [-0.24, -0.54], k: [0.52, 1.26, 0.22] }], [0.24, { g: [-0.62, 1.2, -0.25], d: [-0.8, 0.3, -0.55], b: 0.14, h: 0, tl: -0.62, tw: 0.1, ht: 0.5, lA: [1.62, -0.04], lB: [-0.1, -0.12], k: [0.55, 1.2, -0.1] }], [0.6, { g: [-0.62, 1.2, -0.25], d: [-0.8, 0.3, -0.55], b: 0.14, h: 0, tl: -0.6, tw: 0.1, ht: 0.48, lA: [1.58, -0.06], lB: [-0.1, -0.14], k: [0.55, 1.2, -0.1] }], [1, { ...VK_G, lA: [0.5, -0.4], lB: [-0.2, -0.2] }]],
  vk_aberto: [[0, { g: [-0.5, 1.05, 0.2], d: [-0.6, -0.3, 0.7], b: 0.14, h: 0, tl: 0.3, tw: 0.4, ht: 0.1, lA: [0.75, -0.45], lB: [-0.6, -0.5], k: [0.5, 1.3, 0.1] }], [0.55, { g: [-0.46, 0.92, 0.3], d: [-0.4, -0.55, 0.7], b: 0.14, h: 0, tl: 0.5, tw: 0.3, ht: 0.15, lA: [0.7, -0.7], lB: [-0.65, -0.75], k: [0.42, 1.0, 0.35] }], [1, { ...VK_G, k: [0.0, 1.1, 0.3] }]],
  atk_vcima: [[0, VK_G], [0.3, { g: [-0.12, 1.92, -0.1], d: [0.05, 0.35, -0.93], b: 0.1, h: 0.22, tl: -0.25, tw: -0.12, ht: 0.05, lA: [0.4, -0.3], lB: [-0.35, -0.15] }], [0.46, { g: [-0.14, 1.96, -0.14], d: [0.05, 0.25, -0.96], b: 0.1, h: 0.22, tl: -0.32, tw: -0.12, ht: 0.05, lA: [0.42, -0.3], lB: [-0.4, -0.12] }], [0.58, { g: [-0.05, 1.05, 0.5], d: [0.02, -0.42, 0.9], b: 0.1, h: 0.2, tl: 0.55, tw: 0.08, ht: -0.15, lA: [0.75, -0.6], lB: [-0.8, -0.45] }], [0.74, { g: [-0.05, 0.98, 0.48], d: [0.02, -0.5, 0.86], b: 0.1, h: 0.2, tl: 0.6, tw: 0.08, ht: -0.15, lA: [0.75, -0.65], lB: [-0.8, -0.5] }], [1, VK_G]],
  atk_vesq: [[0, VK_G], [0.42, { g: [0.24, 1.32, 0.12], d: [0.86, 0.28, -0.45], b: 0.1, h: 0.2, tl: 0.02, tw: 0.75, ht: 0.05, lA: [0.35, -0.35], lB: [-0.4, -0.3] }], [0.53, { g: [0.02, 1.2, 0.5], d: [0.25, 0.0, 0.97], b: 0.1, h: 0.2, tl: 0.25, tw: 0.1, ht: 0, lA: [0.5, -0.5], lB: [-0.55, -0.45] }], [0.64, { g: [-0.34, 1.1, 0.34], d: [-0.93, -0.1, 0.3], b: 0.1, h: 0.2, tl: 0.26, tw: -0.65, ht: 0, lA: [0.5, -0.5], lB: [-0.55, -0.45] }], [0.8, { g: [-0.38, 1.1, 0.24], d: [-0.95, 0.0, -0.05], b: 0.1, h: 0.2, tl: 0.2, tw: -0.72, ht: 0, lA: [0.45, -0.45], lB: [-0.5, -0.4] }], [1, VK_G]],
  atk_vdir: [[0, VK_G], [0.42, { g: [-0.38, 1.3, 0.02], d: [-0.8, 0.3, -0.5], b: 0.1, h: 0.2, tl: 0.02, tw: -0.8, ht: 0.05, lA: [0.35, -0.35], lB: [-0.4, -0.3] }], [0.53, { g: [-0.08, 1.2, 0.5], d: [-0.25, 0.0, 0.97], b: 0.1, h: 0.2, tl: 0.25, tw: -0.05, ht: 0, lA: [0.5, -0.5], lB: [-0.55, -0.45] }], [0.64, { g: [0.2, 1.1, 0.42], d: [0.93, -0.1, 0.3], b: 0.1, h: 0.2, tl: 0.26, tw: 0.6, ht: 0, lA: [0.5, -0.5], lB: [-0.55, -0.45] }], [0.8, { g: [0.26, 1.12, 0.34], d: [0.95, 0.05, -0.1], b: 0.1, h: 0.2, tl: 0.2, tw: 0.7, ht: 0, lA: [0.45, -0.45], lB: [-0.5, -0.4] }], [1, VK_G]],
  atk_vponta: [[0, VK_G], [0.42, { g: [-0.3, 1.22, -0.18], d: [0.14, 0.02, 0.99], b: 0.1, h: 0.22, tl: -0.1, tw: -0.75, ht: 0.05, lA: [0.45, -0.55], lB: [-0.25, -0.2] }], [0.55, { g: [-0.06, 1.28, 0.55], d: [0.03, 0.0, 1], b: 0.1, h: 0.18, tl: 0.42, tw: 0.2, ht: -0.12, lA: [0.85, -0.4], lB: [-0.8, -0.3] }], [0.72, { g: [-0.06, 1.28, 0.53], d: [0.03, 0.0, 1], b: 0.1, h: 0.18, tl: 0.4, tw: 0.2, ht: -0.12, lA: [0.85, -0.4], lB: [-0.8, -0.3] }], [1, VK_G]],
  parry: [[0, { g: [-0.3, 1.5, 0.36], d: [0.9, 0.35, 0.1], b: 0.1, h: 0.24, tl: -0.06, tw: 0, ht: 0.08, lA: [0.35, -0.35], lB: [-0.35, -0.3] }]],
}; VK_P.atk_uivo = VK_P.vk_ordem;
const VK_PASSO = new Set(['vk_guarda']);
function vkPose(R, S, f, atk, ak, hurt, lost) {
  const nome = ak && VK_P[ak] ? ak : null, anda = f >= 0, ph = f / 8 * Math.PI * 2, P = { dir: 0, walk: hurt >= 0 || (nome && !VK_PASSO.has(ak)) ? -1 : anda ? Math.round(f * 1.5) % 12 : -1, act: hurt >= 0 ? { k: 'hurt', f: hurt } : ak && !nome ? { k: ak, f: Math.max(0, atk) } : null };
  const Q = buildPose('knight', P), N = nome === 'vk_firma' || nome === 'vk_brado' ? 13 : nome === 'vk_chuta' || nome === 'vk_aberto' ? 9 : 11, K = dsChave(VK_P[nome || (P.act ? 'parado' : anda ? 'anda' : 'parado')], Math.min(1, Math.max(0, atk) / N));
  if (!P.act) { for (const n of ['tl', 'tw', 'ht']) Q[n] = K[n]; if (K.lA && !(anda && VK_PASSO.has(ak))) { Q.lA = K.lA; Q.lB = K.lB; } else if (anda && VK_PASSO.has(ak)) { const s = Math.sin(ph), c = Math.cos(ph); Q.lA = [0.12 + 0.42 * s, -0.4 - 0.5 * Math.max(0, c)]; Q.lB = [-0.12 - 0.42 * s, -0.35 - 0.5 * Math.max(0, -c)]; } }
  applyPose(R, Q, P, anda ? ph : 0); if (typeof applyLost === 'function') applyLost(R, lost || 0); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); R.root.quaternion.identity(); R.root.updateMatrixWorld(true);
  const dy = Math.min(R.LA.ft.getWorldPosition(new THREE.Vector3()).y, R.LB.ft.getWorldPosition(new THREE.Vector3()).y) / S, sobe = v => [v[0], v[1] + dy, v[2]], L = R.dsL; R.dsL2.visible = false; L.visible = !((lost | 0) & 2); if (!L.visible) return;
  if (!P.act) { let g = K.g; if (anda) g = [g[0], g[1] + 0.012 * Math.sin(ph * 2), g[2]]; dsLanca(R, sobe(g), K.d, K.b, (lost | 0) & 4 ? 0 : K.h > 0.05 ? K.h : 0, S); if (K.k && !((lost | 0) & 4)) dsMao(R.B, new THREE.Vector3(...sobe(K.k)).multiplyScalar(S), new THREE.Vector3(0.8, -0.6, -0.4)); }
  else { const g = R.A.hand.getWorldPosition(new THREE.Vector3()), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.3, -0.5, 0.8).normalize()); dsPoe(L, g.add(new THREE.Vector3(0, -0.14 * S, 0).applyQuaternion(q)), q); }
}
function vkRig() { const k = 'mon:deserterchief'; let R = _rigs.get(k); if (R && R.vk) return R; const S = MON_SCALE.deserterchief; R = buildHumanoid(lookFor(k, MON_LOOK.deserterchief), { scale: S }); vkEnfeita(R, S); _rigs.set(k, R); return R; }
function vkSprite(f, atk, dir, hurt, ak, lost) {
  if (hurt >= 0) { f = -1; atk = -1; ak = null; } if (VK_PASSO.has(ak)) atk = f >= 0 ? 0 : Math.floor(atk / 3) * 3; else if (ak) f = -1; if (!ak) atk = -1;
  return cache3('m3|deserterchief|' + f + '|' + atk + '|' + dir + '|' + hurt + '|' + (ak || '') + '|' + lost, () => {
    const R = vkRig(), S = MON_SCALE.deserterchief; vkPose(R, S, f, atk, ak, hurt, lost); const a = dir * Math.PI / 4; R.root.rotation.set(0, Math.atan2(0.5 * Math.sin(a), Math.cos(a)), 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true);
    let y = Infinity; for (const L of [R.LA, R.LB]) { y = Math.min(y, L.ft.getWorldPosition(tmpV).y, L.kn.getWorldPosition(tmpV).y - 0.05); } R.root.position.y = -y + 0.035; return ak || hurt >= 0 ? fotoLarga(R.root, 132, 104, 26) : fotoLarga(R.root, 92, 92, 20);
  }, 'm|deserterchief' + dir);
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'varrick.modelo', function (next, type, f, atk, dir, hurt = -1, ak = null, lost = 0) { return type === 'deserterchief' ? vkSprite(f, atk, dir, hurt, ak, lost) : next(type, f, atk, dir, hurt, ak, lost); }, 46381);
  if (typeof startFall === 'function') Nae.gancho('startFall', 'varrick.queda', function (next, o) { if (o && o.type === 'deserterchief' && !o.hero) { try { const R = vkRig(); vkPose(R, MON_SCALE.deserterchief, -1, -1, null, -1, 0); R.dsL.visible = false; R.dsL2.visible = true; } catch (e) { } } return next(o); }, 46382);
}
