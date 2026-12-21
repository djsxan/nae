// ============================================================
//  ARREMESSO (v1.360.0, entrega 1 do equipamento histórico). A ação e a animação de lançar, para as armas de arremesso
//  da Antiguidade. Nesta entrega o sistema existe e é testado; a venda entra com cada povo: o pilo com Roma, o dardo com a
//  Grécia e a funda com os Celtas.
//    · Pilo (Roma): alcance 10, recarga 1,2 s, dano ×1,3. Crava no escudo: tira 30 pontos dele e deixa o alvo lento por 2 s.
//    · Dardo (Grécia): alcance 12, recarga 0,9 s, dano ×0,9. Correndo, voa 2 casas a mais.
//    · Funda (Celtas): alcance 16, recarga 1,4 s; pedra ×0,7, bala de chumbo ×0,9. Na cabeça, atordoa 1 s. Gira duas vezes
//      acima da cabeça antes de soltar.
//  O dano multiplica o dano base da vocação. Todos usam; o Arqueiro recarrega em 80% do tempo. Pilo e dardo são a própria
//  munição (o item na mão é o que se lança) e ficam no chão por 60 s, onde caem, para recolher.
// ============================================================
const ARREM = {
  pilo: { n: 'Pilo', item: 'wp_pilo', mun: ['wp_pilo'], reload: 1200, alc: 10, v: 17, dano: { wp_pilo: 1.3 }, fica: 1, anim: 'arr_lanca', solta: 330, escudo: 30, lento: 2000 },
  dardo: { n: 'Dardo', item: 'wp_dardo', mun: ['wp_dardo'], reload: 900, alc: 12, v: 18, dano: { wp_dardo: 0.9 }, fica: 1, anim: 'arr_lanca', solta: 300, corre: 2 },
  funda: { n: 'Funda', item: 'wp_funda', mun: ['bala_chumbo', 'pedra_funda'], reload: 1400, alc: 16, v: 22, dano: { pedra_funda: 0.7, bala_chumbo: 0.9 }, anim: 'arr_funda', solta: 900, atordoa: 1000 } };
const ARREMF = { arq: 0.8, chaoMs: 60000 };
Object.assign(WEAPONS, {
  pilo: { n: 'Pilo', reach: 1.0, dmg: 0.75, spd: 1.0, arc: 0.6, k: 'wp_pilo', price: 25, icon: '🔱', stabR: 1.5, noSev: 1, model: 'pilo', arr: 1, base: 'spear' },
  dardo: { n: 'Dardo', reach: 0.9, dmg: 0.6, spd: 0.95, arc: 0.6, k: 'wp_dardo', price: 15, icon: '🔱', stabR: 1.4, noSev: 1, model: 'dardo', arr: 1, base: 'spear' },
  funda: { n: 'Funda', reach: 0.7, dmg: 0.35, spd: 0.9, arc: 0.7, k: 'wp_funda', price: 20, icon: '🪢', noSev: 1, model: 'funda', arr: 1, base: 'dagger' } });
Object.assign(LOOT, {
  wp_pilo: { name: 'Pilo', price: 25, icon: '🔱', color: '#9a7a4a', wpn: 'pilo', desc: 'Dardo pesado dos legionários: haste de madeira e uma longa ponta de ferro. Arremesso: alcance 10, recarga 1,2 s. Crava no escudo de quem defende, tira 30 pontos dele e deixa o alvo lento por 2 s. Cada pilo lançado fica no chão por 60 s. Leve até 3.' },
  wp_dardo: { name: 'Dardo', price: 15, icon: '🔱', color: '#a88a5a', wpn: 'dardo', desc: 'Dardo leve de arremesso. Alcance 12, recarga 0,9 s; correndo, voa 2 casas a mais. Cada dardo lançado fica no chão por 60 s. Leve até 5.' },
  wp_funda: { name: 'Funda', price: 20, icon: '🪢', color: '#8a6a44', wpn: 'funda', desc: 'Tira de couro com duas cordas: gira duas vezes acima da cabeça e solta. Alcance 16, recarga 1,4 s. Atira pedras ou balas de chumbo; na cabeça, atordoa 1 s.' },
  pedra_funda: { name: 'Pedras de funda', price: 0.3, icon: '🪨', color: '#8a8478', desc: 'Pedras redondas do rio, do tamanho de um ovo. Munição da funda.' },
  bala_chumbo: { name: 'Balas de chumbo', price: 0.8, icon: '⚫', color: '#6a6e74', desc: 'Balas de chumbo fundido, às vezes com letras. Munição da funda, mais forte que a pedra.' } });
if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { wp_pilo: 1.5, wp_dardo: 0.5, wp_funda: 0.2, pedra_funda: 0.05, bala_chumbo: 0.04 });
if (typeof WPN_KG !== 'undefined') Object.assign(WPN_KG, { pilo: 1.5, dardo: 0.5, funda: 0.2 });
if (typeof USE !== 'undefined') Object.assign(USE, { pilo: { name: 'Pilo', cat: 'Armas', K: 300, desc: 'Pilos que acertam: mais dano com o pilo.' }, dardo: { name: 'Dardo', cat: 'Armas', K: 300, desc: 'Dardos que acertam: mais dano com o dardo.' }, funda: { name: 'Funda', cat: 'Armas', K: 300, desc: 'Pedras e balas de funda que acertam: mais dano com a funda.' } });
/* a arma de arremesso na mão (sacada), ou null */
const arrNaMao = p => { if (!p || p.sheathed || p.shea || p.downed) return null; const k = p.wpn; return k && ARREM[k] && (p.inv || {})[ARREM[k].item] > 0 ? k : null; };
const arrMun = (p, k) => ARREM[k].mun.find(m => (p.inv || {})[m] > 0) || null;
const arrRec = (p, k) => Math.round(ARREM[k].reload * (p && p.cls === 'archer' && p.voc !== 0 ? ARREMF.arq : 1));

/* ---------- anfitrião ---------- */
function arrAvisa(p, k) { Net.toOne(p.id, { t: 'arr', ev: 'eu', k, falta: Math.max(0, Math.round((p.arrR || {})[k] || 0)), tot: arrRec(p, k) }); }
function arrPede(p, m) { const k = arrNaMao(p), now = now_(); if (!k) return false; const D = ARREM[k];
  if (p.atk || p.carrying || p.lifted || p.grabbed || p.bound || p.bath || p.cav || p.sleep != null || now < (p.stunUntil || 0) || now < (p.knockUntil || 0) || p.arrVai) return false;
  if ((p.arrR || {})[k] > 0) return false; const mun = arrMun(p, k); if (!mun) { if (now > (p._arrSem || 0)) { p._arrSem = now + 4000; tell(p, D.semMun || 'A funda precisa de pedras ou balas de chumbo.'); } return false; }
  let x = +(m || {}).tx, y = +(m || {}).ty; if (!isFinite(x) || !isFinite(y)) { x = p.x + Math.cos(p.fa || 0) * 6; y = p.y + Math.sin(p.fa || 0) * 6; } p.dir = dirFromVecS(x - p.x, y - p.y); p.lastCombat = now; p.parry = null;
  const corre = !!(D.corre && p.running && p.walking); p.arrVai = { k, mun, x, y, corre, ate: now + D.solta }; anim('p', p, D.anim, x, y, { ms: D.solta + 380 });
  (p.arrR = p.arrR || {})[k] = arrRec(p, k) + D.solta; arrAvisa(p, k); return true; }
/* solta de verdade, depois do balanço do braço (ou das duas voltas da funda) */
function arrSolta(p) { const V = p.arrVai; p.arrVai = null; if (!V || arrNaMao(p) !== V.k || !(p.inv[V.mun] > 0)) return; const D = ARREM[V.k], now = now_(), g = BOW.g;
  p.inv[V.mun]--; if (!p.inv[V.mun]) delete p.inv[V.mun];
  const alc = D.alc + (V.corre ? D.corre : 0), a = Math.atan2(V.y - p.y, V.x - p.x), Dd = clamp(dist(p.x, p.y, V.x, V.y), 0.5, alc) * 2, h0 = (p.z >= 0.5 ? 3.5 : 0) + 1.5, dh = groundH(V.x, V.y) + (D.explode || D.rente ? 0.1 : 1.0) - h0, v = D.v + (V.corre ? 2 : 0), disc = v ** 4 - g * (g * Dd * Dd + 2 * dh * v * v), th = disc >= 0 ? Math.atan((v * v - Math.sqrt(disc)) / (g * Dd)) : Math.PI / 4;
  const A = { id: _arrowId++, by: p.id, arr: V.k, mun: V.mun, alc, x: p.x + Math.cos(a) * 0.5, y: p.y + Math.sin(a) * 0.5, h: h0, vx: Math.cos(a) * v * Math.cos(th) / 2, vy: Math.sin(a) * v * Math.cos(th) / 2, vz: v * Math.sin(th), t0: now, pow: 1, a, bi0: WORLD.bld[tileAt(p.x, p.y)], fl: p.fl || 0, fb: p.fl ? p.fb : -1, ox: p.x, oy: p.y };
  (S.arrows = S.arrows || []).push(A); near(p.x, p.y, { t: 'arrow', ak: V.k, id: A.id, x: A.x, y: A.y, h: A.h, vx: A.vx, vy: A.vy, vz: A.vz, g }, VIEW_RADIUS + 10);
  p.cst = Math.max(0, (p.cst ?? cstMaxOf(p)) - 18); p.cstT = now; sendStat(p); }
/* pilo e dardo ficam no chão onde caem, por 60 s */
function arrCai(A) { const D = ARREM[A.arr]; if (!D || !D.fica || typeof packsS !== 'function') return; S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN;
  packsS()[id] = { id, sz: 'saco', sk: 'rustico', inv: { [A.mun]: 1 }, x: A.x, y: A.y, z: 0, fl: A.fl || 0, fb: A.fb ?? -1, own: '', ownName: 'ninguém', t: now_(), table: false, priv: false, solta: 1, arr: A.arr, some: now_() + ARREMF.chaoMs };
  if (typeof l33Guarda === 'function') l33Guarda(); }
function arrHit(A, p, q, k, part, h, dx, dy, fa) { const now = now_(), D = ARREM[A.arr], src = p || { id: A.by, x: A.x, y: A.y, cls: 'archer', lvl: 1, buffs: {}, body: null, use: {} }, mult = D.dano[A.mun] || 1;
  const rola = (m2, tg) => { const w0 = src.wpn, me0 = src._melee; src._melee = true; src.wpn = A.arr; try { return roll(src, m2, tg); } finally { src.wpn = w0; src._melee = me0; } };
  const cabeca = part === 'head';
  if (k === 'n') npcDamage(q, rola(mult).dmg, p);
  else if (k === 'p') { if (p) q._hitBy = { k: 'p', id: p.id, t: now }; if (now < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); return; } let esc = 1;
    if (hasShield(q) && (q.parry ? q.parry.z !== 'low' && Math.abs(angDiff(q.parry.a, fa + Math.PI)) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(q, q.x - Math.cos(fa) * 3, q.y - Math.sin(fa) * 3))) { esc = 0.35; shieldWear(q, D.escudo || 3); near(q.x, q.y, { t: 'clang', x: q.x, y: q.y }); if (D.lento) q.slowUntil = Math.max(q.slowUntil || 0, now + D.lento); }
    if (p && inSafe(q.x, q.y)) witnessCrime(p, p.x, p.y); damagePlayer(q, rola(mult * esc).dmg, { x: A.x - Math.cos(fa), y: A.y - Math.sin(fa), name: p ? p.name : '' }, 0, null, part);
    if (cabeca && D.atordoa && esc === 1 && S.players[q.id]) q.stunUntil = Math.max(q.stunUntil || 0, now + D.atordoa); }
  else { if (!S.monsters[q.id]) return; const r = rola(mult, q), M = MON[q.type] || {}; if (cabeca && D.atordoa && !M.big && !M.boss) { q.stunUntil = Math.max(q.stunUntil || 0, now + D.atordoa); q.atk = null; }
    if (p) { if (typeof useGain === 'function') useGain(p, A.arr, 1); hitRolled(p, q, r.dmg, cabeca || r.crit, 0, cabeca ? 1 : 0); } } }
function arrTick(p, now, dt) { if (p.arrVai && now >= p.arrVai.ate) arrSolta(p); if (!p.arrR) return; for (const k in p.arrR) if (p.arrR[k] > 0) { p.arrR[k] -= dt * 1000; if (p.arrR[k] <= 0) { p.arrR[k] = 0; arrAvisa(p, k); } } }

if (typeof hostOnClient === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('hostOnClient', 'arremesso.msgs', function (next, from, m) { const p = m && S.players && S.players[from]; if (p && m.t === 'arr') { try { arrPede(p, m); } catch (e) { console.warn('arremesso', e); } return; } return next(from, m); }, 42360);
  Nae.gancho('bowTick', 'arremesso.recarga', function (next, p, now, dt) { const r = next(p, now, dt); try { arrTick(p, now, dt); } catch (e) { console.warn('arremesso', e); } return r; }, 42360);
  Nae.gancho('arrowHit', 'arremesso.dano', function (next, A, ...r) { return A.arr ? arrHit(A, ...r) : next(A, ...r); }, 42360);
  Nae.gancho('arrowTick', 'arremesso.chao', function (next, now, dt) { const antes = (S.arrows || []).filter(A => A.arr); const r = next(now, dt);
    try { const L = S.arrows || []; for (const A of L.slice()) if (A.arr && dist(A.x, A.y, A.ox, A.oy) > A.alc) { S.arrows = S.arrows.filter(z => z !== A); near(A.x, A.y, { t: 'arrowend', id: A.id }, VIEW_RADIUS + 10); }
      const ficou = new Set(S.arrows || []); for (const A of antes) if (!ficou.has(A)) arrCai(A);
      if (typeof packsS === 'function' && now - (S._arrLimpa || 0) > 2000) { S._arrLimpa = now; const P = packsS(), n0 = now_(); let mud = 0; for (const id in P) if (P[id].arr && P[id].some < n0) { delete P[id]; mud = 1; } if (mud && typeof l33Guarda === 'function') l33Guarda(); } } catch (e) { console.warn('arremesso', e); } return r; }, 42360);
  Nae.gancho('bowDraw', 'arremesso.semArco', function (next, p, on) { if (on && arrNaMao(p)) return; return next(p, on); }, 42360);
}

/* ---------- desenho na mão (para -Y, como as outras armas; +Z é o lado de cima) ---------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'arremesso.modelo', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'pilo' && k !== 'dardo' && k !== 'funda') return next(L, S, trimM);
  const g = new THREE.Group(), C = (a, b, h, m, x, y, z, n) => { const o = mesh(cylG(a * S, b * S, h * S, n || 8), m, x * S, y * S, z * S); g.add(o); return o; }, W = { obj: g };
  const mad = mat('#8a6a3e', 'wood'), fer = mat('#5a5c62', 'darkmetal'), aco = mat('#b9bfc8', 'metal'), cou = mat('#5e4226', 'leather');
  if (k === 'pilo') { C(0.017, 0.017, 1.05, mad, 0, 0.12, 0); C(0.03, 0.03, 0.09, mad, 0, -0.38, 0); C(0.007, 0.007, 0.62, fer, 0, -0.73, 0, 6); g.add(mesh(coneG(0.016 * S, 0.06 * S, 4), aco, 0, -1.07 * S, 0)).rotation.x = Math.PI; }
  else if (k === 'dardo') { C(0.012, 0.012, 0.95, mad, 0, -0.05, 0); g.add(mesh(coneG(0.02 * S, 0.11 * S, 4), aco, 0, -0.58 * S, 0)).rotation.x = Math.PI; for (let i = 0; i < 3; i++) C(0.014, 0.014, 0.03, cou, 0, 0.1 - i * 0.045, 0); }
  else { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(Math.sin(t * Math.PI) * 0.03 * S, -t * 0.5 * S, 0)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.005 * S, 4, false), mat('#c8b48a', 'cloth')));
    const bo = mesh(sphG(0.04 * S), cou, 0, -0.52 * S, 0); bo.scale.set(1.3, 0.7, 0.9); g.add(bo); }
  return W; }, 42361);
/* ---------- no chão: o pilo e o dardo ficam fincados (código próprio no lugar do da mochila) ---------- */
const ARR_CHAO = { pilo: 100001, dardo: 100002 }, ARR_PONTA = { pilo: -1.02, dardo: -0.56, hasta: -0.9, francisca: -0.44, angon: -1.05 };   /* ponta: onde a arma toca o chão */
if (typeof packRows === 'function' && typeof Nae !== 'undefined') Nae.gancho('packRows', 'arremesso.chao', function (next, r) { return next(r).map(c => { const P = packsS()[c[0]]; if (P && P.arr && ARR_CHAO[P.arr]) c[5] = ARR_CHAO[P.arr]; return c; }); }, 42362);
if (typeof packSprite === 'function' && typeof Nae !== 'undefined') Nae.gancho('packSprite', 'arremesso.chao', function (next, code) { const qual = code > 100000 && Object.keys(ARR_CHAO).find(k => ARR_CHAO[k] === code); if (!qual) return next(code); let s = _packSp.get(code); if (s) return s; if (typeof R3 === 'undefined' || !R3.ok) return null;
  const { renderer, scene, cam, W, H } = R3, root = new THREE.Group(), arma = new THREE.Group(); arma.add(buildWeapon({ weapon: qual }, 1, '#8a6a3e').obj); root.add(arma);   /* num grupo à parte: a lança já vem virada (a ponta ficava para cima) */
  arma.rotation.set(0.35, 0, 0.6); root.updateMatrixWorld(true); const pt = new THREE.Vector3(0, ARR_PONTA[qual] ?? -0.56, 0).applyMatrix4(arma.matrixWorld); arma.position.set(-pt.x, -pt.y, -pt.z); root.updateMatrixWorld(true);
  scene.add(root); renderer.render(scene, cam); scene.remove(root);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0); s = { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; _packSp.set(code, s); return s; }, 42363);
/* ---------- poses: braço para trás e lança; a funda gira duas vezes acima da cabeça ---------- */
if (typeof ACTS !== 'undefined') Object.assign(ACTS, {
  arr_lanca: [[0, {}], [0.3, { aA: [2.5, -0.35, 1.25], aB: [1.3, 0.2, 0.3], wp: 1.75, tw: -0.5, tl: -0.15, ht: 0.05 }], [0.46, { aA: [2.0, -0.15, 0.2], aB: [0.9, 0.2, 0.3], wp: 1.6, tw: 0.35, tl: 0.2, ht: 0.12 }], [0.66, { aA: [1.25, -0.1, 0.15], aB: [0.6, 0.2, 0.3], wp: 1.3, tw: 0.4, tl: 0.28 }], [1, {}]],
  arr_funda: [[0, {}], [0.08, { aA: [2.85, -0.12, 0.35], wp: 3.20, tw: -0.15 }], [0.2, { aA: [2.85, -0.12, 0.35], wp: 4.77, tw: -0.15 }], [0.32, { aA: [2.85, -0.12, 0.35], wp: 6.34, tw: -0.15 }], [0.44, { aA: [2.85, -0.12, 0.35], wp: 7.91, tw: -0.15 }], [0.56, { aA: [2.85, -0.12, 0.35], wp: 9.48, tw: -0.15 }], [0.66, { aA: [2.85, -0.12, 0.35], wp: 11.05, tw: -0.15, tl: -0.1 }], [0.72, { aA: [1.85, -0.1, 0.1], wp: 14.17, tw: 0.35, tl: 0.18 }], [0.86, { aA: [1.15, -0.1, 0.1], wp: 13.77, tl: 0.22 }], [1, {}]] });

/* ---------- tela ---------- */
if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof Nae !== 'undefined') {
  G.arr = {}; G.arrPed = {};
  const falta = k => { const R = G.arr[k]; return R && R.falta ? Math.max(0, R.falta - (performance.now() - R.t)) : 0; };
  function arrAlvo() { const me = G.me, A = typeof barAlvo === 'function' ? barAlvo() : null; if (G.mouseS && typeof screenToWorld === 'function') G.mouseW = screenToWorld(G.mouseS[0], G.mouseS[1]); const w = A || G.mouseW || { x: me.x + Math.cos(me.fa || 0) * 5, y: me.y + Math.sin(me.fa || 0) * 5 }; return { tx: +w.x.toFixed(2), ty: +w.y.toFixed(2) }; }
  function arrMotivo() { const me = G.me, k = arrNaMao(me); if (!k) return ''; if (!arrMun(me, k)) return ARREM[k].semMun || 'A funda precisa de pedras ou balas de chumbo.'; if (falta(k) > 0) return 'Recarregando.'; return ''; }
  function arrAperta() { const me = G.me, k = arrNaMao(me); if (!k) return false; const mo = arrMotivo(); if (mo) { if (mo !== 'Recarregando.' && typeof showToast === 'function') showToast(mo); return false; } const w = arrAlvo(); me.fa = Math.atan2(w.ty - me.y, w.tx - me.x); G.faceLock = { x: w.tx, y: w.ty, until: performance.now() + ARREM[k].solta + 400 }; Net.send({ t: 'arr', ...w }); return true; }
  globalThis.arrAperta = arrAperta;
  if (typeof barAcoes === 'function') Nae.gancho('barAcoes', 'arremesso.barra', function (next, b) { const me = G.me, k = b === 1 && arrNaMao(me); if (!k) return next(b); const D = ARREM[k], tec = c => barTecla(c), n = D.mun.reduce((s, m) => s + ((me.inv || {})[m] || 0), 0);
    return [{ n: 'Arremessar', i: WEAPONS[k].icon, d: (D.acao || 'Lança ' + (k === 'funda' ? 'uma pedra' : 'o ' + D.n.toLowerCase())) + ' no alvo ou no mouse (alcance ' + D.alc + '). Restam ' + n + '.', on: () => arrAperta() },
      Object.assign({ n: 'Estocada', i: '🔱', d: 'Golpe de perto com o que está na mão.' }, barGolpe('stab')), Object.assign({ n: 'Esquiva', i: '💨', d: 'Sai do caminho (também no C).' }, tec('c')), Object.assign({ n: 'Trocar', i: '⇄', d: 'Passa para a próxima arma que você tem (também no O).' }, tec('o')), BAR_AUTO()]; }, 42360);
  if (typeof barMotivo === 'function') Nae.gancho('barMotivo', 'arremesso.motivo', function (next, a, b) { if (a && a.n === 'Arremessar' && b === 1 && arrNaMao(G.me)) { const m = arrMotivo(); return m === 'Recarregando.' ? '' : m; } return next(a, b); }, 42360);
  Nae.gancho('bowEvent', 'arremesso.eventos', function (next, m, now) {
    if (m.t === 'arrow' && (m.ak === 'funda' || m.ak === 'francisca')) { G.arrPed[m.id] = { ...m, t0: now }; return true; } if ((m.t === 'arrowend' || m.t === 'astick') && G.arrPed[m.id]) { delete G.arrPed[m.id]; return true; }
    if (m.t !== 'arr') return next(m, now); if (m.ev === 'eu') { const pn = performance.now(); G.arr[m.k] = { falta: m.falta, tot: m.tot, t: pn }; if (typeof barCd !== 'undefined') { barCd['1Arremessar'] = pn + m.falta; barCdT['1Arremessar'] = m.tot; } } return true; }, 42360);
  Nae.gancho('drawBowTop', 'arremesso.pedra', function (next, ctx, now) { next(ctx, now); const ox = G.view.ox, oy = G.view.oy; ctx.save(); ctx.fillStyle = '#4a4640';
    for (const id in G.arrPed) { const A = G.arrPed[id], t = (now - A.t0) / 1000; if (t > 2) { delete G.arrPed[id]; continue; } const p = iso(A.x + A.vx * t, A.y + A.vy * t), y = p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25; if (A.ak === 'francisca') { ctx.save(); ctx.translate(p.sx + ox, y); ctx.rotate(t * 17 * (A.vx - A.vy < 0 ? -1 : 1)); ctx.strokeStyle = '#6e4a2a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(0, -8); ctx.stroke(); ctx.fillStyle = '#a9afb8'; ctx.beginPath(); ctx.moveTo(-1, -9); ctx.quadraticCurveTo(6, -13, 9, -12); ctx.quadraticCurveTo(10, -6, 7, -2); ctx.quadraticCurveTo(4, -6, -1, -5); ctx.fill(); ctx.restore(); ctx.fillStyle = '#4a4640'; continue; } ctx.beginPath(); ctx.arc(p.sx + ox, y, 2.2, 0, 6.283); ctx.fill(); }
    ctx.restore(); }, 42360);
}
