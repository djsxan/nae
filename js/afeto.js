// ============================================================
//  AFETO, versão 1 (pedido de 26/11) — sempre com consentimento, só entre jogadores (adultos).
//  Roda de emojis → 💞 Afeto: pegar pela mão, abraçar, ficar abraçados, beijo no rosto, na boca e na mão.
//  Cada gesto é um pedido (Aceitar / Recusar / Bloquear); nas configurações dá para desligar os pedidos.
//  Qualquer um dos dois para quando quiser (andar, ou 💔 na roda). Quem pegou pela mão conduz; o outro vai ao lado.
//  Durante abraços e beijos o par é desenhado numa foto só (os dois esqueletos na mesma cena, com IK das mãos).
//  Esqueleto novo para todos os bonecos: clavícula, peito girável (coluna em duas partes) e pescoço que tomba de lado
//  (ficam em zero quando nenhuma pose usa, então nada muda nas poses antigas).
//  Efeitos: Apaixonado (20 min: vida, mana e fôlego voltam um pouco mais rápido); para quem é casado, beijo ou ficar
//  abraçado com outra pessoa vira segredo de infidelidade.
// ============================================================
const AFX = { reach: 2.5, askMs: 20000, cd: 5000, buff: 1200000, combat: 8000,
  gap: { hand: 0.45, hug: 0.42, hold: 0.38, kissF: 0.5, kissM: 0.44, kissH: 0.8 },
  dur: { hug: 6000, kissF: 3500, kissM: 6500, kissH: 4500 },
  n: { hand: 'Pegar pela mão', hug: 'Abraçar', hold: 'Ficar abraçados', kissF: 'Beijo no rosto', kissM: 'Beijo na boca', kissH: 'Beijo na mão' },
  ask: { hand: 'quer pegar na sua mão', hug: 'quer te abraçar', hold: 'quer ficar abraçado com você', kissF: 'quer te dar um beijo no rosto', kissM: 'quer te beijar na boca', kissH: 'quer beijar a sua mão' },
  i: { hand: '🤝', hug: '🤗', hold: '💑', kissF: '😘', kissM: '💋', kissH: '🤚' }, sin: ['kissM', 'hold', 'kissF'] };
const AFF_KS = ['hand', 'hug', 'hold', 'kissF', 'kissM', 'kissH'];
const AFF_SR = [Math.SQRT1_2, -Math.SQRT1_2];   /* direção "direita da tela" no mapa */

// ---------------- SERVIDOR ----------------
function affFree(p) { return p && !p.downed && !p.bound && !p.carriedBy && !p.dragBy && !p.gripBy && !p.surrendered && !p.tied && p.sleep == null && !p.bath && !(p.jailUntil > now_()) && now_() - (p.lastCombat || 0) > AFX.combat; }
function affSend(p) { const A = p.aff; Net.toOne(p.id, A ? { t: 'affst', k: A.k, w: A.w, lead: A.lead, side: A.side, dir: A.dir } : { t: 'affst', k: null }); }
function affEnd(p, msg) { const A = p && p.aff; if (!A) return; const q = S.players[A.w]; p.aff = null; affSend(p); if (q && q.aff && q.aff.w === p.id) { q.aff = null; affSend(q); if (msg) tell(q, msg); } }
function affSpot(a, b, k) { const g = AFX.gap[k], d0 = (b.x - a.x) * AFF_SR[0] + (b.y - a.y) * AFF_SR[1], first = d0 < 0 ? -1 : 1;
  for (const s of [first, -first]) { const x = a.x + AFF_SR[0] * g * s, y = a.y + AFF_SR[1] * g * s; if (canStandZ(x, y, a.z || 0, 0.12, a.fl || 0, a.fb ?? -1)) return { x, y, s }; } return null; }
function affSin(a, b, k) { if (!AFX.sin.includes(k) || typeof mrOf !== 'function' || typeof mr2AddSin !== 'function') return; const day = estDay();
  for (const [p, q] of [[a, b], [b, a]]) { const kp = estOwner(p), kq = estOwner(q), M = mrOf(kp); if (!M || M.partner === kq) continue; p._affSin = p._affSin || {}; if (p._affSin[kq] === day) continue; p._affSin[kq] = day;
    mr2AddSin(kp, 'affection', p.name + ', cônjuge de ' + mr2SpouseN(M) + ', foi visto aos beijos e abraços com ' + q.name + '.', kq); } }
function affStart(a, b, k) { affEnd(a); affEnd(b); const now = now_();
  if (k === 'hand') { const sp = affSpot(a, b, k) || { x: b.x, y: b.y, s: 1 }; a.aff = { k, w: b.id, lead: 1, side: sp.s, t0: now, until: 0 }; b.aff = { k, w: a.id, lead: 0, side: -sp.s, t0: now, until: 0 }; }
  else { const sp = affSpot(a, b, k); if (!sp) { tell(a, 'Não há espaço aqui para isso.'); tell(b, 'Não há espaço aqui para isso.'); return; }
    b.x = sp.x; b.y = sp.y; b.z = a.z || 0; const da = sp.s > 0 ? 2 : 6, db = sp.s > 0 ? 6 : 2; a.dir = da; b.dir = db; b.walking = a.walking = false; b.sit = a.sit = null;
    Net.toOne(b.id, { t: 'tp', x: b.x, y: b.y, z: b.z, fl: b.fl || 0, fb: b.fb ?? -1 });
    const until = AFX.dur[k] ? now + AFX.dur[k] : 0; a.aff = { k, w: b.id, lead: 1, side: sp.s, dir: da, t0: now, until, ax: a.x, ay: a.y }; b.aff = { k, w: a.id, lead: 0, side: -sp.s, dir: db, t0: now, until, ax: b.x, ay: b.y }; }
  affSend(a); affSend(b);
  for (const p of [a, b]) { const had = buffOn(p, 'love'); p.buffs.love = now + AFX.buff; if (!had) tell(p, '💞 Apaixonado (20 min): vida, mana e fôlego voltam um pouco mais rápido.'); sendStat(p); }
  affSin(a, b, k); }
function affMsg(p, m) { const now = now_();
  if (m.a === 'stop') { if (p.aff) { tell(p, 'Você se afasta.'); affEnd(p, p.name + ' se afastou.'); } return; }
  if (m.a === 'ask') { const q = S.players[m.id], k = AFF_KS.includes(m.k) ? m.k : null; if (!k || !q || q === p) return;
    if (dist(p.x, p.y, q.x, q.y) > AFX.reach || (p.fl || 0) !== (q.fl || 0)) { tell(p, 'Chegue mais perto de ' + q.name + '.'); return; }
    if (!affFree(p)) { tell(p, 'Agora não dá.'); return; } if (!affFree(q)) { tell(p, q.name + ' não pode agora.'); return; }
    p._affAsk = p._affAsk || {}; if (now - (p._affAsk[q.id] || 0) < AFX.cd) { tell(p, 'Espere um pouco antes de pedir de novo.'); return; } p._affAsk[q.id] = now;
    q.affReq = { from: p.id, k, t: now }; Net.toOne(q.id, { t: 'affask', id: p.id, name: p.name, k }); tell(p, AFX.i[k] + ' Pedido enviado a ' + q.name + '.'); return; }
  if (m.a === 'ans') { const r = p.affReq; if (!r || r.from !== m.id || now - r.t > AFX.askMs + 3000) return; p.affReq = null; const a = S.players[r.from]; if (!a) return;
    if (!m.ok) { tell(a, m.off ? p.name + ' não está aceitando pedidos de afeto.' : p.name + ' recusou.'); return; }
    if (dist(p.x, p.y, a.x, a.y) > AFX.reach + 0.8 || (p.fl || 0) !== (a.fl || 0) || !affFree(a) || !affFree(p)) { tell(p, 'Não deu: vocês se afastaram.'); tell(a, 'Não deu: vocês se afastaram.'); return; }
    affStart(a, p, r.k); return; } }
/* BASE MORTA: esta versão do affTick NUNCA RODA. O gancho afeto.gestos (8300, afeto2.js) substitui a função inteira e não chama next.
   Fica aqui só porque o registro Nae.gancho precisa de uma base; sai na consolidação do afeto. */
function affTick(now) { for (const p of Object.values(S.players)) { const A = p.aff; if (!A) continue; const q = S.players[A.w];
  if (!q || !q.aff || q.aff.w !== p.id) { p.aff = null; affSend(p); continue; }
  if (!A.lead) continue;
  if (A.until && now > A.until) { affEnd(p); continue; }
  if (!affFree(p) || !affFree(q)) { affEnd(p, 'O gesto foi interrompido.'); tell(p, 'O gesto foi interrompido.'); continue; }
  if (A.k === 'hand' && (dist(p.x, p.y, q.x, q.y) > 2.2 || (p.fl || 0) !== (q.fl || 0))) { tell(p, 'Vocês soltaram as mãos.'); affEnd(p, 'Vocês soltaram as mãos.'); } } }
if (typeof handleMove === 'function') { Nae.gancho('handleMove', 'afeto.handleMove', function (next, p, m) { next(p, m); const A = p && p.aff; if (!A || A.k === 'hand') return;
  const far = Math.hypot(p.x - A.ax, p.y - A.ay); if (far <= 0.3 || now_() - A.t0 < 1500) { p.x = A.ax; p.y = A.ay; p.dir = A.dir; p.walking = false; return; }
  tell(p, 'Você se afasta.'); affEnd(p, p.name + ' se afastou.'); }, 8300); }
/* fila de linhas do jogador: o gesto vai no fim ('k|parceiro|lead|lado') */
function affRow(p) { const A = p.aff; return A ? A.k + '|' + A.w + '|' + (A.lead ? 1 : 0) + '|' + A.side : 0; }
if (typeof BUFF_NAMES !== 'undefined') BUFF_NAMES.love = 'Apaixonado (vida, mana e fôlego voltam um pouco mais rápido)';

// ---------------- ESQUELETO NOVO (todos os bonecos) ----------------
(function () { if (typeof THREE === 'undefined' || typeof buildHumanoid !== 'function') return; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /* clavícula: um grupo entre o peito e o ombro (gira em zero = igual a antes) */
  const _bhA = buildHumanoid; buildHumanoid = function (L, opts) { const R = _bhA(L, opts); if (!R || !R.chest || !R.A || R.A.clav) return R;
    for (const [k, s] of [['A', -1], ['B', 1]]) { const sh = R[k].sh; if (!sh || sh.parent !== R.chest) continue; const cl = new THREE.Group(); cl.position.set(s * 0.07, sh.position.y - 0.01, 0); R.chest.add(cl); sh.position.sub(cl.position); cl.add(sh); R[k].clav = cl; } return R; };
  /* juntas novas: clavícula [sobe, avança], peito, pescoço e cabeça tombada */
  window.rigExtra = (R, X) => { for (const [k, s] of [['A', -1], ['B', 1]]) { const c = X['clav' + k] || [0, 0]; if (R[k].clav) R[k].clav.rotation.set(0, -s * c[1], -s * c[0]); }
    R.chest.rotation.x = X.tlc || 0; R.chest.rotation.y = X.twc || 0; if (R.neckJ) R.neckJ.rotation.set(X.nk || 0, 0, (X.roll || 0) * 0.4); R.head.rotation.z = (X.roll || 0) * 0.6; };
  window.rigReset = R => { for (const k of ['A', 'B']) if (R[k] && R[k].clav) R[k].clav.rotation.set(0, 0, 0); if (R.chest) R.chest.rotation.set(0, 0, 0); if (R.neckJ) R.neckJ.rotation.set(0, 0, 0); };
  const fk = (R, k, p) => { const s = k === 'A' ? -1 : 1; R[k].sh.rotation.set(-p[0], p[2], s * p[1], 'XZY'); R[k].el.rotation.set(-p[3], 0, 0); R[k].sh.updateMatrixWorld(true); return R[k].hand.getWorldPosition(V(0, 0, 0)); };
  /* IK do braço: [levantar, abrir, girar, cotovelo], busca por coordenadas; o cotovelo não dobra ao contrário */
  window.ikArm = (R, k, target, init) => { const p = (init || [0.6, -0.4, 0, 0.8]).slice(), lim = [[-0.6, 2.9], [-1.9, 1.2], [-1.3, 1.3], [0.05, 2.6]];
    const err = q => fk(R, k, q).distanceToSquared(target) + 0.0006 * q[2] * q[2];
    let best = err(p), st = 0.4; for (let it = 0; it < 140 && st > 0.004; it++) { let imp = false; for (let i = 0; i < 4; i++) for (const d of [st, -st]) { const q = p.slice(); q[i] = Math.min(lim[i][1], Math.max(lim[i][0], q[i] + d)); const e = err(q); if (e < best) { best = e; p.splice(0, 4, ...q); imp = true; } } if (!imp) st *= 0.55; }
    fk(R, k, p); return Math.sqrt(best); };
  /* olhar: a cabeça se vira para o ponto */
  window.lookAtP = (R, target, roll) => { const err = q => { R.head.rotation.set(q[0], q[1], (roll || 0) * 0.6, 'XZY'); R.head.updateMatrixWorld(true); const hp = R.head.getWorldPosition(V(0, 0, 0)), f = R.head.localToWorld(V(0, 0, 1)).sub(hp).normalize(); return 1 - f.dot(target.clone().sub(hp).normalize()); };
    let p = [0, 0], best = err(p), st = 0.3; for (let it = 0; it < 80 && st > 0.003; it++) { let imp = false; for (let i = 0; i < 2; i++) for (const d of [st, -st]) { const q = p.slice(); q[i] = Math.max(-0.9, Math.min(0.9, q[i] + d)); const e = err(q); if (e < best) { best = e; p = q; imp = true; } } if (!imp) st *= 0.55; } err(p); };
  /* inclinação automática: tronco e pescoço até a boca chegar ao ponto (alturas diferentes) */
  window.leanTo = (R, target) => { const mouth = () => { R.root.updateMatrixWorld(true); return R.head.localToWorld(V(0, -0.05, 0.1)); };
    const set = q => { R.spine.rotation.x = q[0] * 0.55; R.chest.rotation.x = q[0] * 0.45; if (R.neckJ) R.neckJ.rotation.x = q[1]; };
    const err = q => { set(q); return mouth().distanceToSquared(target) + 0.002 * q[1] * q[1]; };
    let p = [R.spine.rotation.x + R.chest.rotation.x, R.neckJ ? R.neckJ.rotation.x : 0], best = err(p), st = 0.2;
    for (let it = 0; it < 80 && st > 0.003; it++) { let imp = false; for (let i = 0; i < 2; i++) for (const d of [st, -st]) { const q = p.slice(); q[i] = Math.max(i ? -0.3 : -0.2, Math.min(0.6, q[i] + d)); const e = err(q); if (e < best) { best = e; p = q; imp = true; } } if (!imp) st *= 0.55; }
    set(p); return Math.sqrt(best); };
  window.wpt = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V(x, y, z)); };
})();

// ---------------- O PAR NUMA FOTO SÓ ----------------
const GEST2 = {
  hug: { d: 0.14, A: { tl: 0.1, tlc: 0.1, clavA: [0.12, 0.3], clavB: [0.12, 0.3] }, B: { tl: 0.08, tlc: 0.08, clavA: [0.2, 0.25], clavB: [0.2, 0.25], roll: 0.25 },
    hands: (A, B) => ({ A: { A: wpt(B.chest, 0.06, -0.02, -0.17), B: wpt(B.spine, -0.08, 0.02, -0.16) }, B: { A: wpt(A.chest, -0.1, 0.16, -0.12), B: wpt(A.chest, 0.12, 0.14, -0.13) } }), look: (A, B) => ({ B: wpt(A.chest, -0.15, 0.32, 0.05) }) },
  hold: { d: 0.12, A: { tl: 0.12, tlc: 0.12, clavA: [0.1, 0.32], clavB: [0.1, 0.32] }, B: { tl: 0.14, tlc: 0.12, nk: 0.25, clavA: [0.15, 0.3], clavB: [0.15, 0.3], roll: 0.55 },
    hands: (A, B) => ({ A: { A: wpt(B.chest, 0.04, 0.04, -0.17), B: wpt(B.spine, -0.06, -0.02, -0.16) }, B: { A: wpt(A.spine, -0.1, 0.05, -0.16), B: wpt(A.chest, 0.1, 0.02, -0.16) } }), look: () => ({}) },
  kissF: { d: 0.18, A: { tl: 0.16, tlc: 0.14, clavA: [0.05, 0.2], roll: 0.3 }, B: { tl: -0.03, roll: -0.25 }, kiss: 'cheek', hands: (A, B) => ({ A: { A: wpt(B.chest, 0.17, 0.16, 0.02) } }) },
  kissM: { d: 0.15, A: { tl: 0.12, tlc: 0.12, clavA: [0.05, 0.22], clavB: [0.05, 0.25], roll: 0.38 }, B: { tl: 0.1, tlc: 0.1, clavA: [0.25, 0.2], clavB: [0.25, 0.2], roll: -0.38 }, kiss: 'mouth',
    hands: (A, B) => ({ A: { A: wpt(B.head, 0.07, -0.04, 0.03), B: wpt(B.spine, -0.05, 0.02, -0.16) }, B: { A: wpt(A.head, -0.05, -0.16, -0.08), B: wpt(A.chest, 0.12, 0.17, -0.06) } }) },
  kissH: { d: 0.33, A: { tl: 0.38, tlc: 0.32, nk: 0.15, clavA: [0.05, 0.25] }, B: { tl: -0.03, clavA: [0.05, 0.15] }, kiss: 'hand' },
};
const AFF_PAIR = new Map(), AFF_RIG = new Map();
function affPlace(R, dir, x) { const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a)), t = new THREE.Vector3(); R.root.rotation.set(0, yaw, 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true);
  let minY = Infinity; for (const f of [R.LA.ft, R.LB.ft]) { f.getWorldPosition(t); minY = Math.min(minY, t.y); } R.root.position.set(x, -minY + 0.035 * R.root.scale.y, 0); R.root.updateMatrixWorld(true); }
/* esqueleto próprio de cada um no par (não mexe nos esqueletos do cache dos sprites) */
function affRigOf(slot, e, k) { let skin = String(e.skin || 'iron'); const cas = (e.stb & 2097152) && typeof casOk === 'function' && casOk(e.cas);
  if (e.pcs) skin += '~p' + (/^kiss/.test(k) ? '0' + String(e.pcs).slice(1) : e.pcs);   /* inventário, etapa 3: peças; para beijar, o que cobre a cabeça sai */ else if (cas) skin += '~c' + e.cas; else if (typeof helmSkin === 'function' && helmSkin(e.cls, e.skin) && ((e.stb & 4194304) || /^kiss/.test(k))) skin += '~h';   /* para beijar, o capacete sai */
  const lk = slot + '|' + e.cls + ':' + skin + ':' + e.color; let R = AFF_RIG.get(lk);
  if (!R) { const L = heroLook(e.cls, skin, e.color); R = buildHumanoid(L); if (typeof epicHero === 'function') epicHero(R, L, 1, String(e.skin).split('~')[0]); AFF_RIG.set(lk, R); if (AFF_RIG.size > 24) AFF_RIG.delete(AFF_RIG.keys().next().value); }
  return { R, lk }; }
function affPose(R, e) { rigReset(R); const P = { dir: 2, walk: -1, view: 'S', shea: 1, shb: 1, nowp: 1 }; if (typeof applyLost === 'function') applyLost(R, e.lost || 0, e.pro || 0); applyPose(R, buildPose(e.cls, P), P, 0); }
function affBuild(k, eA, eB, flip) { const G2 = GEST2[k], a = affRigOf('A', eA, k), b = affRigOf('B', eB, k), RA = a.R, RB = b.R, f = flip ? -1 : 1, V = (x, y, z) => new THREE.Vector3(x, y, z);
  affPose(RA, eA); affPose(RB, eB); for (const [R, X] of [[RA, G2.A], [RB, G2.B]]) { R.spine.rotation.x = X.tl || 0; rigExtra(R, X); }
  affPlace(RA, flip ? 6 : 2, -G2.d * f); affPlace(RB, flip ? 2 : 6, G2.d * f);
  const mouth = R => { R.root.updateMatrixWorld(true); return R.head.localToWorld(V(0, -0.05, 0.1)); };
  if (G2.kiss === 'cheek') for (let r = 0; r < 3; r++) { const ck = wpt(RB.head, 0.075, -0.02, 0.04); lookAtP(RA, ck, G2.A.roll); leanTo(RA, ck); }
  if (G2.kiss === 'mouth') for (let r = 0; r < 4; r++) { const mA = mouth(RA), mB = mouth(RB), mid = mA.clone().add(mB).multiplyScalar(0.5); lookAtP(RA, mB, G2.A.roll); lookAtP(RB, mA, G2.B.roll); leanTo(RA, mid.clone().add(V(-0.012 * f, 0, 0))); leanTo(RB, mid.clone().add(V(0.012 * f, 0, 0))); }
  if (G2.kiss === 'hand') { ikArm(RB, 'A', wpt(RA.head, 0, -0.05, 0.11), [1.1, -0.2, 0, 0.3]); const bh = RB.A.hand.getWorldPosition(V(0, 0, 0)); ikArm(RA, 'A', bh.add(V(0, -0.03, 0.03)), [1.0, -0.3, 0, 1.0]); }
  else { const T = G2.hands(RA, RB); for (const [w, R] of [['A', RA], ['B', RB]]) for (const arm of ['A', 'B']) if (T[w] && T[w][arm]) ikArm(R, arm, T[w][arm], [1.1, -0.7, 0, 1.4]); }
  if (G2.look) { const Lk = G2.look(RA, RB); if (Lk.A) lookAtP(RA, Lk.A, G2.A.roll); if (Lk.B) lookAtP(RB, Lk.B, G2.B.roll); }
  return [RA, RB]; }
function affPairSprite(k, eA, eB, flip) { const key = k + '|' + (flip ? 1 : 0) + '|' + affRigOf('A', eA, k).lk + '|' + affRigOf('B', eB, k).lk + '|' + (eA.lost || 0) + (eB.lost || 0);
  let s = AFF_PAIR.get(key); if (s) return s; if (!R3.ok) return null;
  const [RA, RB] = affBuild(k, eA, eB, flip), { renderer, scene, cam, W, H } = R3;
  for (const R of [RA, RB]) { for (const A of [R.A, R.B]) if (A && A.slv && typeof hangWorld === 'function') hangWorld(A.slv, R, 0); scene.add(R.root); R.root.updateMatrixWorld(true); }
  renderer.render(scene, cam); scene.remove(RA.root); scene.remove(RB.root);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  s = { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; AFF_PAIR.set(key, s); if (AFF_PAIR.size > 30) AFF_PAIR.delete(AFF_PAIR.keys().next().value); return s; }

// ---------------- CLIENTE ----------------
function affParse(v) { if (!v || typeof v !== 'string') return null; const [k, w, l, s] = v.split('|'); return AFF_KS.includes(k) ? { k, w, lead: l === '1', side: +s || 1 } : null; }
if (typeof applySnapshot === 'function') { Nae.gancho('applySnapshot', 'afeto.applySnapshot', function (next, m, now) { next(m, now); for (const r of m.p || []) { const e = G.players[r[0]]; if (e) e.aff = affParse(r[14]); } }, 8300); }
/* desenho: durante abraços e beijos quem conduz desenha o par inteiro (no meio dos dois); o outro não se desenha */
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'afeto.drawHeroEntity', function (next, ctx, e, sx, sy, now) { const A = e && !e.isNpc && e.aff;
  if (A && A.k !== 'hand' && GEST2[A.k] && R3.ok && !e.downed) {   /* só os gestos em pé desta versão */ const o = G.players[A.w]; if (o && o.visible !== false && o.aff && o.aff.w === e.id) {
    if (!A.lead) { e._spr = null; return; }
    const pa = tileW(e.rx, e.ry, 0), pb = tileW(o.rx, o.ry, 0), flip = A.side < 0, s = affPairSprite(A.k, e, o, flip);
    if (s) { ctx.imageSmoothingEnabled = true; const mx = sx + (pb.x - pa.x) / 2, my = sy + (pb.y - pa.y) / 2; softDab(ctx, mx, my, 16, '#000000', 0.35); pblit(ctx, s, mx, my); e._spr = s; e._sx = mx; e._sy = my; e._drawT = now; if (o.emote) o.emote = null; return; } } }
  return next(ctx, e, sx, sy, now); }, 8300); }
/* de mãos dadas: o braço de dentro estendido para o lado do outro */
if (typeof heroPoseFor === 'function') { Nae.gancho('heroPoseFor', 'afeto.heroPoseFor', function (next, e, now) { const P = next(e, now), A = e && !e.isNpc && e.aff;
  if (A && A.k === 'hand' && !P.sit && !P.act) { const o = G.players[A.w] || (G.npcs && G.npcs[A.w]); if (o) { const d = (e.dir || 0) * Math.PI / 4, sxv = Math.sin(d), syv = Math.cos(d), fx = syv + sxv / 2, fy = syv - sxv / 2, rx = -fy, ry = fx;
    P.hand = ((o.rx - e.rx) * rx + (o.ry - e.ry) * ry) > 0 ? 'A' : 'B'; } } return P; }, 8300); }
if (typeof buildPose === 'function') { Nae.gancho('buildPose', 'afeto.buildPose', function (next, cls, P) { const Q = next(cls, P); if (P && P.hand) { Q[P.hand === 'A' ? 'aA' : 'aB'] = [0.22, 0.42, 0.25]; } return Q; }, 8300); }
if (typeof pose3Key === 'function') { Nae.gancho('pose3Key', 'afeto.pose3Key', function (next, P) { return next(P) + (P && P.hand ? '|hd' + P.hand : ''); }, 8300); }
/* quem foi pego pela mão vai ao lado de quem conduz; andar por conta própria solta */
if (typeof updateLocal === 'function') { Nae.gancho('updateLocal', 'afeto.updateLocal', function (next, now, dt) { const me = G.me, A = G.aff; if (!me || !A || A.k !== 'hand' || A.lead) return next(now, dt);
  if (typeof myInput === 'function' && (myInput() || G.path)) { G.aff = null; Net.send({ t: 'aff', a: 'stop' }); return next(now, dt); }
  next(now, dt); const L = G.players[A.w] || (G.npcs && G.npcs[A.w]); if (!L || L.rx == null) return; const g = AFX.gap.hand, tx = L.rx - AFF_SR[0] * g * A.side, ty = L.ry - AFF_SR[1] * g * A.side, k = Math.min(1, dt * 7), nx = me.x + (tx - me.x) * k, ny = me.y + (ty - me.y) * k;
  const ok = L.isNpc || typeof freeAt !== 'function' || freeAt(nx, ny, me.z), mv = Math.hypot(nx - me.x, ny - me.y); if (ok) { me.x = me.rx = nx; me.y = me.ry = ny; } me.dir = L.dir || 0; me.walking = mv > 0.004;
  if (now - (me._affSent || 0) > 110 && (mv > 0.002 || me.walking !== me._affW)) { me._affSent = now; me._affW = me.walking; Net.send({ t: 'mv', x: Math.round(me.x * 100) / 100, y: Math.round(me.y * 100) / 100, z: Math.round((me.z || 0) * 100) / 100, d: me.dir, w: me.walking ? 1 : 0 }, true); } }, 8300); }
/* mensagens */
function affBlocked(name) { return (SET.affBlock || []).includes(String(name || '').trim().toLowerCase()); }
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'afeto.progEvent', function (next, m, now) {
  if (m.t === 'affst') { G.aff = m.k ? m : null; if (m.k && m.dir != null && G.me) { G.me.dir = m.dir; G.path = null; G.pathGoal = null; } return true; }
  if (m.t === 'affask') { if (SET.aff === 'off' || affBlocked(m.name)) { Net.send({ t: 'aff', a: 'ans', id: m.id, ok: 0, off: 1 }); return true; } affAskBox(m); return true; }
  return next(m, now); }, 8300); }
/* caixas: escolher o gesto, responder um pedido */
function affCloseBox() { const b = document.getElementById('aff-box'); if (b) b.remove(); }
function affNear() { const me = G.me, out = []; if (!me) return out; for (const id in G.players) { const q = G.players[id]; if (id === G.myId || q.isNpc || !q.visible || q.downed || q.rx == null) continue; if ((q.fl || 0) !== (me.fl || 0)) continue; const d = Math.hypot(q.rx - me.x, q.ry - me.y); if (d <= AFX.reach) out.push([d, q]); } return out.sort((a, b) => a[0] - b[0]).map(x => x[1]); }
function affPick() { affCloseBox(); const L = affNear(); if (!L.length) { showToast('Ninguém perto para um gesto de afeto.'); return; } let who = L[0];
  const d = document.createElement('div'); d.id = 'aff-box'; d.className = 'aff-box';
  const draw = () => { d.innerHTML = '<div class="aff-h">💞 Afeto</div>' + (L.length > 1 ? '<div class="aff-who">' + L.slice(0, 5).map(q => '<button type="button" data-w="' + q.id + '" class="' + (q === who ? 'on' : '') + '">' + escAff(q.name) + '</button>').join('') + '</div>' : '<div class="aff-one">com ' + escAff(who.name) + '</div>') +
    '<div class="aff-gs">' + AFF_KS.map(k => '<button type="button" data-k="' + k + '"><span>' + AFX.i[k] + '</span>' + AFX.n[k] + '</button>').join('') + '</div><div class="aff-ft">A outra pessoa precisa aceitar. Para parar, ande ou use 💔 na roda.</div><button type="button" class="aff-x">Fechar</button>';
    d.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { who = L.find(q => String(q.id) === b.dataset.w) || who; draw(); });
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { Net.send({ t: 'aff', a: 'ask', id: who.id, k: b.dataset.k }); affCloseBox(); });
    d.querySelector('.aff-x').onclick = affCloseBox; };
  draw(); document.body.appendChild(d); }
function affAskBox(m) { affCloseBox(); const d = document.createElement('div'); d.id = 'aff-box'; d.className = 'aff-box ask';
  d.innerHTML = '<div class="aff-h">' + AFX.i[m.k] + ' ' + escAff(m.name) + ' ' + AFX.ask[m.k] + '.</div><div class="aff-row"><button type="button" data-a="yes" class="ok">Aceitar</button><button type="button" data-a="no">Recusar</button><button type="button" data-a="block" class="bl">Bloquear</button></div><div class="aff-ft">Bloquear recusa todos os pedidos dessa pessoa (dá para desfazer nas configurações).</div>';
  let done = false; const ans = (ok, off) => { if (done) return; done = true; Net.send({ t: 'aff', a: 'ans', id: m.id, ok: ok ? 1 : 0, off: off ? 1 : 0 }); affCloseBox(); };
  d.querySelector('[data-a="yes"]').onclick = () => ans(1); d.querySelector('[data-a="no"]').onclick = () => ans(0);
  d.querySelector('[data-a="block"]').onclick = () => { const n = String(m.name || '').trim().toLowerCase(); SET.affBlock = (SET.affBlock || []).filter(x => x !== n).concat([n]); if (typeof saveSettings === 'function') saveSettings(); affSetUI(); ans(0, 1); showToast(m.name + ' foi bloqueado: os pedidos dessa pessoa serão recusados.'); };
  document.body.appendChild(d); setTimeout(() => ans(0), AFX.askMs); }
function escAff(s) { return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
/* roda de emojis: 💞 Afeto (ou 💔 parar) */
if (typeof EW_INNER !== 'undefined' && typeof emoteList === 'function') { EW_INNER.push('aff'); Nae.gancho('emoteList', 'afeto.emoteList', function (next) { const L = next().slice(); if (G.me && !G.me.bathing) L.push(G.aff ? { k: 'aff', n: 'Parar o gesto', i: '💔' } : { k: 'aff', n: 'Afeto', i: '💞' }); return L; }, 8300);
  Nae.gancho('closeEmoteWheel', 'afeto.closeEmoteWheel', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && it.k === 'aff') { G.wheel = null; $('emote-wheel').classList.add('hidden'); document.querySelectorAll('#emote-wheel .ew-opt').forEach(o => o.classList.remove('on')); if (G.aff) { Net.send({ t: 'aff', a: 'stop' }); G.aff = null; } else affPick(); return; } } return next(fire); }, 8300); }
/* configurações: receber pedidos de afeto, bloqueados */
function affSetUI() { const box = document.getElementById('pz-aff'); if (!box) return; box.querySelectorAll('button[data-af]').forEach(b => b.classList.toggle('on', (SET.aff === 'off' ? 'off' : 'on') === b.dataset.af));
  const n = (SET.affBlock || []).length, bl = document.getElementById('pz-affbl'); if (bl) { bl.textContent = n ? 'Desbloquear todos (' + n + ')' : 'Ninguém bloqueado'; bl.disabled = !n; } }
if (typeof document !== 'undefined') setTimeout(() => { const anchor = document.getElementById('pz-blood'); if (!anchor || document.getElementById('pz-aff')) return;
  const sec = document.createElement('div'); sec.className = 'pz-sec'; sec.textContent = 'Pedidos de afeto (abraço, beijo, mãos dadas)';
  const row = document.createElement('div'); row.className = 'pz-row'; row.id = 'pz-aff'; row.innerHTML = '<button data-af="on">Receber</button><button data-af="off">Desligados</button><button id="pz-affbl" type="button"></button>';
  anchor.after(sec, row); row.querySelectorAll('button[data-af]').forEach(b => b.onclick = () => { SET.aff = b.dataset.af; if (typeof saveSettings === 'function') saveSettings(); affSetUI(); showToast(SET.aff === 'off' ? 'Pedidos de afeto desligados: todos serão recusados.' : 'Pedidos de afeto ligados.'); });
  document.getElementById('pz-affbl').onclick = () => { SET.affBlock = []; if (typeof saveSettings === 'function') saveSettings(); affSetUI(); showToast('Ninguém mais está bloqueado.'); }; affSetUI(); }, 0);
if (typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = '.aff-box{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:60;min-width:260px;max-width:min(92vw,380px);background:rgba(28,16,14,.94);border:1px solid rgba(220,140,160,.55);border-radius:12px;padding:12px 14px;color:#f3e4d0;font:14px/1.4 Georgia,serif;box-shadow:0 8px 30px rgba(0,0,0,.5)}.aff-h{font-size:15px;font-weight:600;margin-bottom:8px;text-align:center}.aff-one{text-align:center;opacity:.8;margin:-4px 0 8px}.aff-who,.aff-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px}.aff-gs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.aff-box button{padding:7px 10px;border-radius:8px;border:1px solid rgba(220,140,160,.45);background:rgba(60,26,34,.6);color:inherit;font:inherit;cursor:pointer}.aff-box button:hover,.aff-box button.on{background:rgba(140,50,80,.7)}.aff-gs button{display:flex;gap:6px;align-items:center;text-align:left}.aff-gs span{font-size:17px}.aff-row .ok{background:rgba(60,110,60,.7)}.aff-row .bl{opacity:.8}.aff-ft{font-size:12px;opacity:.7;margin-top:8px;text-align:center}.aff-x{display:block;margin:8px auto 0}'; document.head.appendChild(st); }

// ############################################################
// ### antes js/afeto2.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  AFETO, versão 2 (respostas de 26/11): sentados, na água e na cama; cônjuge NPC e companhias da Casa de Veludo.
//  Sentados: os dois em lugares vizinhos, ou quem está sentado chama quem está em pé (senta no lugar livre ao lado).
//  Água: os dois no mesmo ofurô ou piscina (abraçados, beijo); na beira, cabeça no ombro. Banheira de cobre da suíte
//  da Casa de Veludo: com a companhia ou com outro jogador. Cama: qualquer cama, os dois juntinhos (abraçados, beijo).
//  Cônjuge NPC aparece na lista do Afeto e aceita conforme o humor (gesto aceito: humor +4, uma vez por dia).
//  A companhia paga fica no quarto (ou na suíte) durante toda a visita e aceita os gestos.
// ============================================================
const AF2 = { lap: [0.45, 0.1, 1.57, 0, 0], lapT: [0.5, 0.12, -0.04, 0, 0.66, 1, 1, 1], wLift: 9, seatR: 1.3, bedR: 2.6, vtub: [12, 7], vtubR: 1.6,
  K: { sShoulder: ['seat', 'Cabeça no ombro', 'quer encostar a cabeça no seu ombro', '😌'], sHug: ['seat', 'Abraçados', 'quer ficar abraçado com você', '💑'], sKiss: ['seat', 'Beijo', 'quer te beijar', '💋', 6500], sHand: ['seat', 'De mãos dadas', 'quer segurar a sua mão', '🤝'], sBelly: ['seat', 'Carinho na barriga', 'quer fazer carinho na sua barriga', '🤲'], wBelly: ['water', 'Carinho na barriga', 'quer fazer carinho na sua barriga na água', '🤲'], bBelly: ['bed', 'Carinho na barriga', 'quer fazer carinho na sua barriga', '🤲'], sLap: ['seat', 'Chamar para o colo', 'quer que você sente no colo dele', '😊'], sLapK: ['seat', 'Beijo no colo', 'quer que você sente no colo dele para um beijo', '💋', 6500], sLean: ['seat', 'Encostar no ombro dela', 'quer encostar a cabeça no seu ombro', '😌'], sKissF2: ['seat', 'Beijo no rosto', 'quer te dar um beijo no rosto', '😘', 4000],
    wHug: ['water', 'Abraçados na água', 'quer ficar abraçado com você na água', '💑'], wKiss: ['water', 'Beijo na água', 'quer te beijar', '💋', 6500], wEdge: ['edge', 'Cabeça no ombro', 'quer encostar a cabeça no seu ombro', '😌'],
    bHold: ['bed', 'Deitados abraçados', 'quer deitar abraçado com você', '💑'], bKiss: ['bed', 'Beijo', 'quer te beijar', '💋', 6500] } };
for (const k in AF2.K) { const [c, n, a, i, d] = AF2.K[k]; AFX.n[k] = n; AFX.ask[k] = a; AFX.i[k] = i; if (d) AFX.dur[k] = d; if (!AFF_KS.includes(k)) AFF_KS.push(k); }
AFX.sin.push('sKiss', 'wKiss', 'bKiss', 'bHold', 'sHug', 'wHug');
const AFF_CTX = { stand: ['hand', 'hug', 'hold', 'kissF', 'kissM', 'kissH'], seat: ['sHand', 'sShoulder', 'sHug', 'sKiss', 'sBelly', 'sLap', 'sLapK'], water: ['wHug', 'wKiss', 'wBelly'], edge: ['wEdge'], bed: ['bHold', 'bKiss', 'bBelly'], vtub: ['wHug', 'wKiss', 'wBelly', 'hug', 'hold', 'kissF', 'kissM', 'kissH'] };
const AFF_V2 = k => !!AF2.K[k];
/* contexto do gesto: pelo tipo e pelo estado de quem pede */
function affKCtx(k, p) { const c = AF2.K[k] ? AF2.K[k][0] : 'stand'; return c === 'water' && !affB(p) ? 'vtub' : c; }
/* banheira de cobre da suíte da Casa de Veludo (3º andar) */
function affVtub(p) { if (typeof velB !== 'function' || typeof localToWorld !== 'function') return null; const b = velB('velvet'); if (!b || (p.fl || 0) !== 3) return null; const bi = BUILDINGS.indexOf(b), fb = p.fb != null && p.fb >= 0 ? p.fb : bi; if (fb !== bi) return null;
  const [x, y] = localToWorld(b, AF2.vtub[0], AF2.vtub[1]), px = p.rx != null ? p.rx : p.x, py = p.ry != null ? p.ry : p.y; return Math.hypot(px - x, py - y) <= AF2.vtubR ? { x, y } : null; }

// ---------------- SERVIDOR ----------------
/* banho do ofurô (p.bath) ou das piscinas das Termas (p.thSit) */
const affB = p => p.bath || (p.thSit ? { bi: 'th', mode: p.thSit.mode } : null);
const affNpc = id => typeof S !== 'undefined' && !S.players[id] && S.npcs && S.npcs[id] ? S.npcs[id] : null;
const affPart = id => (typeof S !== 'undefined' && (S.players[id] || (S.npcs && S.npcs[id]))) || null;
/* NPCs que aceitam: o próprio cônjuge e a companhia paga da visita */
function affNpcKind(p, n) { if (!n || n.dead || n.downed) return null; if (n.court === 'spouse' && n.mrKey && typeof estOwner === 'function' && n.mrKey === estOwner(p)) return 'spouse';
  const A = S.vlAway && S.vlAway[n.id]; if (A && Date.now() < A.until && A.who === p.id && typeof vlVisitOk === 'function' && vlVisitOk(p)) return 'comp';
  const Tb = S.vlTable && S.vlTable[n.id]; if (Tb && Tb.who === p.id) return 'comp';   /* a moça que está com você na mesa */
  return null; }
{ const W = function (p) { return !!p && !p.downed && !p.bound && !p.carriedBy && !p.dragBy && !p.gripBy && !p.surrendered && !p.tied && !(p.jailUntil > now_()) && now_() - (p.lastCombat || 0) > AFX.combat; }; Nae.gancho('affFree', 'afeto.affFree-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }
/* o que cada um precisa estar fazendo para o gesto */
function affCan(p, c) { if (c === 'seat') return !!p.sit; if (c === 'water') return !!affB(p) && affB(p).mode !== 'edge'; if (c === 'edge') return !!affB(p) && affB(p).mode === 'edge'; if (c === 'bed') return p.sleep != null; if (c === 'vtub') return !affB(p) && p.sleep == null && !!affVtub(p); return !affB(p) && p.sleep == null; }
function affCanQ(p, q, c, npc) { const d = dist(p.x, p.y, q.x, q.y); if ((p.fl || 0) !== (q.fl || 0)) return false;
  if (npc) return ['stand', 'seat', 'bed', 'vtub'].includes(c) && d <= AFX.reach + (c === 'bed' ? 0.3 : 0);
  if (c === 'seat') return q.sit ? d <= AF2.seatR : (q.sleep == null && !affB(q) && d <= AFX.reach);
  if (c === 'water' || c === 'edge') return !!affB(q) && !!affB(p) && affB(q).bi === affB(p).bi && (affB(q).mode === 'edge') === (c === 'edge') && d <= 2.6;
  if (c === 'bed') return (q.sleep == null || q.sleep === p.sleep) && !affB(q) && d <= AF2.bedR;   /* de pé ao lado, ou já deitado na mesma cama */
  if (c === 'vtub') return !affB(q) && q.sleep == null && d <= AFX.reach;
  return !affB(q) && q.sleep == null && d <= AFX.reach; }
/* lugar livre vizinho do assento de quem pede */
function affFreeSeat(p) { let best = -1, bd = 1e9; (WORLD.seats || []).forEach((s, i) => { if ((s.fl || 0) !== (p.fl || 0)) return; const d = dist(s.x, s.y, p.x, p.y); if (d < 0.3 || d > AF2.seatR || d >= bd) return;
  if (Object.values(S.players).some(o => o !== p && dist(o.x, o.y, s.x, s.y) < 0.25)) return; if (Object.values(S.npcs || {}).some(n => !n.dead && dist(n.x, n.y, s.x, s.y) < 0.25)) return; bd = d; best = i; }); return best; }
function affSendX(p, x) { const A = p.aff; Net.toOne(p.id, A ? Object.assign({ t: 'affst', k: A.k, w: A.w, lead: A.lead, side: A.side, dir: A.dir, ctx: A.ctx || 'stand' }, x || {}) : { t: 'affst', k: null }); }
{ const W = function (p) { if (p && S.players[p.id]) affSendX(p); }; Nae.gancho('affSend', 'afeto.affSend-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }
{ const W = function (p, msg) { const A = p && p.aff; if (!A) return; const q = affPart(A.w); p.aff = null; affSend(p); if (!q) return;
  if (affNpc(A.w)) { q.aff = null; return; } if (q.aff && q.aff.w === p.id) { q.aff = null; affSend(q); if (msg) tell(q, msg); } }; Nae.gancho('affEnd', 'afeto.affEnd-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }
Nae.gancho('affStart', 'afeto.affStart-afeto2', function (next, a, b, k) { const npc = !!affNpc(b.id), c = affKCtx(k, a);
  if (!npc && c === 'stand') return next(a, b, k);
  affEnd(a); affEnd(b); const now = now_(), until = AFX.dur[k] ? now + AFX.dur[k] : 0, x = {};
  let side = 1;
  if (c === 'stand') { if (k === 'hand') { tell(a, 'De mãos dadas, só com outro jogador por enquanto.'); return; } const sp = affSpot(b, a, k); if (!sp) { tell(a, 'Não há espaço aqui para isso.'); return; }
    a.x = sp.x; a.y = sp.y; a.z = b.z || 0; side = -sp.s; a.dir = side > 0 ? 2 : 6; b.dir = side > 0 ? 6 : 2; a.sit = null; a.walking = false; Net.toOne(a.id, { t: 'tp', x: a.x, y: a.y, z: a.z, fl: a.fl || 0, fb: a.fb ?? -1 }); }
  if (c === 'seat' && (npc || !b.sit) && !(npc && dist(a.x, a.y, b.x, b.y) <= AF2.seatR + 0.05 && (WORLD.seats || []).some(s => Math.hypot(s.x - b.x, s.y - b.y) < 0.06))) { const si = affFreeSeat(a); if (si < 0) { tell(a, 'Não há lugar livre ao seu lado.'); if (!npc) tell(b, 'Não há lugar livre ao lado.'); return; } const s = WORLD.seats[si];
    b.x = s.x; b.y = s.y; b.dir = s.dir; if (npc) b._affSit = s.low ? 'g' : 'c'; else { b.sit = s.low ? 'g' : 'c'; b.walking = false; x.seat = si; } }
  if (c === 'bed') { const B = BEDS[a.sleep]; if (!B) return; b.x = B.x; b.y = B.y; b.dir = a.dir; if (!npc) { b.sleep = a.sleep; b.sit = null; b.walking = false; x.bed = a.sleep; } }
  if (c === 'vtub') { const T = affVtub(a); if (!T) return; a.x = T.x - AFF_SR[0] * 0.22; a.y = T.y - AFF_SR[1] * 0.22; b.x = T.x + AFF_SR[0] * 0.22; b.y = T.y + AFF_SR[1] * 0.22; a.dir = 2; b.dir = 6; a.sit = null;
    Net.toOne(a.id, { t: 'tp', x: a.x, y: a.y, z: 0, fl: a.fl || 0, fb: a.fb ?? -1 }); if (!npc) { b.sit = null; Net.toOne(b.id, { t: 'tp', x: b.x, y: b.y, z: 0, fl: b.fl || 0, fb: b.fb ?? -1 }); } }
  a.aff = { k, w: b.id, lead: 1, side, dir: a.dir, ctx: c, t0: now, until, ax: a.x, ay: a.y };
  b.aff = { k, w: a.id, lead: 0, side: -side, dir: b.dir, ctx: c, t0: now, until, ax: b.x, ay: b.y, npc: npc ? 1 : 0, fl: b.fl, fb: b.fb };
  affSendX(a); if (!npc) affSendX(b, x);
  for (const p of npc ? [a] : [a, b]) { const had = buffOn(p, 'love'); p.buffs.love = now + AFX.buff; if (!had) tell(p, '💞 Apaixonado (20 min): vida, mana e fôlego voltam um pouco mais rápido.'); sendStat(p); }
  if (!npc) affSin(a, b, k); }, 8400);
/* o NPC fica no lugar do gesto (as rotinas dele não puxam de volta) */
function affPin() { for (const p of Object.values(S.players)) { const A = p.aff; if (!A) continue; const n = affNpc(A.w); if (!n || !n.aff || n.aff.walk) continue; n.x = n.aff.ax; n.y = n.aff.ay; n.dir = n.aff.dir; if (n.aff.fl != null) n.fl = n.aff.fl; if (n.aff.fb != null) n.fb = n.aff.fb; n.walking = false; n.path = null; } }
/* o NPC responde ao pedido */
function affNpcAsk(p, n, k) { const kind = affNpcKind(p, n); if (!kind) { tell(p, n.name + ' não aceita esse tipo de gesto.'); return; }
  if (kind === 'spouse') { const M = mrOf(n.mrKey), mood = M ? (M.mood ?? MR.mood0) : 50, ch = mood >= 55 ? 1 : mood >= 30 ? 0.5 : 0.1;
    if (Math.random() >= ch) { const L = mood >= 30 ? ['Agora não, meu bem.', 'Hoje não, estou cansado.', 'Mais tarde, talvez.'] : ['Nem pense nisso.', 'Depois do que você fez? Não.', 'Me deixe em paz hoje.']; empSay(n, L[Math.floor(Math.random() * L.length)]); tell(p, n.name + ' recusou.'); return; }
    if (M && M.affD !== estDay()) { M.affD = estDay(); M.mood = Math.min(100, mood + 4); estateSave(); } empSay(n, ['Vem cá.', 'Senti a sua falta.', 'Com você, sempre.'][Math.floor(Math.random() * 3)]); }
  else empSay(n, ['Venha, querido.', 'Assim está melhor.', 'Fique mais um pouco.'][Math.floor(Math.random() * 3)]);
  affStart(p, n, k); }
Nae.gancho('affMsg', 'afeto.affMsg-afeto2', function (next, p, m) { const now = now_();
  if (m.a === 'near') { const l = []; for (const n of Object.values(S.npcs || {})) if (affNpcKind(p, n) && dist(n.x, n.y, p.x, p.y) <= AFX.reach + 0.3 && (n.fl || 0) === (p.fl || 0)) l.push({ id: n.id, name: n.name }); let hint = ''; if (!l.length && typeof VEL_STAFF !== 'undefined' && VEL_STAFF.some(T => T.menu === 'comp' && S.npcs[T.id] && dist(S.npcs[T.id].x, S.npcs[T.id].y, p.x, p.y) <= AFX.reach + 0.5 && (S.npcs[T.id].fl || 0) === (p.fl || 0))) hint = 'As moças da casa só aceitam gestos de afeto durante a companhia paga: fale com ela e escolha a companhia; ela sobe com você para o quarto (ou a suíte) e fica 15 min.'; Net.toOne(p.id, { t: 'affnear', l, hint }); return; }
  if (m.a === 'ask') { const k = AFF_KS.includes(m.k) ? m.k : null, n = affNpc(m.id), q = n || S.players[m.id]; if (!k || !q || q === p) return; const c = affKCtx(k, p);
    if (!n && c === 'stand' && !affB(p) && p.sleep == null && !affB(q) && q.sleep == null) return next(p, m);
    if (!affFree(p)) { tell(p, 'Agora não dá.'); return; } if (!affCan(p, c)) { tell(p, { seat: 'Sente-se primeiro.', water: 'Entre na água primeiro.', edge: 'Sente-se na beira primeiro.', bed: 'Deite-se primeiro.', vtub: 'Chegue perto da banheira.', stand: 'Levante-se primeiro.' }[c]); return; }
    if (!n && !affFree(q)) { tell(p, q.name + ' não pode agora.'); return; }
    if (!affCanQ(p, q, c, !!n)) { tell(p, n && (c === 'water' || c === 'edge') ? n.name + ' não está na água.' : 'Chegue mais perto de ' + q.name + '.'); return; }
    p._affAsk = p._affAsk || {}; if (now - (p._affAsk[q.id] || 0) < AFX.cd) { tell(p, 'Espere um pouco antes de pedir de novo.'); return; } p._affAsk[q.id] = now;
    if (n) { affNpcAsk(p, n, k); return; }
    q.affReq = { from: p.id, k, t: now }; Net.toOne(q.id, { t: 'affask', id: p.id, name: p.name, k }); tell(p, AFX.i[k] + ' Pedido enviado a ' + q.name + '.'); return; }
  if (m.a === 'ans') { const r = p.affReq; if (!r || r.from !== m.id || now - r.t > AFX.askMs + 3000) { if (m.ok) tell(p, 'Esse pedido já expirou.'); return; }   /* clareza (28/11) */ const a = S.players[r.from]; if (!a) { p.affReq = null; return; } const c = affKCtx(r.k, a);
    if (c === 'stand' && !affB(a) && a.sleep == null) return next(p, m);
    p.affReq = null; if (!m.ok) { tell(a, m.off ? p.name + ' não está aceitando pedidos de afeto.' : p.name + ' recusou.'); return; }
    if (!affFree(a) || !affFree(p) || !affCan(a, c) || !affCanQ(a, p, c, false)) { tell(p, 'Não deu: algo mudou.'); tell(a, 'Não deu: algo mudou.'); return; }
    affStart(a, p, r.k); return; }
  return next(p, m); }, 8400);
Nae.gancho('affTick', 'afeto.gestos', function (next, now) { for (const p of Object.values(S.players)) { const A = p.aff; if (!A) continue; const n = affNpc(A.w), q = n || S.players[A.w];
  if (!q || (!n && (!q.aff || q.aff.w !== p.id)) || (n && !n.aff)) { p.aff = null; affSend(p); continue; }
  if (!A.lead) continue;
  if (A.until && now > A.until) { affEnd(p); continue; }
  if (!affFree(p) || (!n && !affFree(q)) || (n && !affNpcKind(p, n))) { affEnd(p, 'O gesto foi interrompido.'); tell(p, 'O gesto foi interrompido.'); continue; }
  const c = A.ctx || 'stand';
  if (c === 'seat' && (!p.sit || (!n && !q.sit))) { affEnd(p); continue; }
  if ((c === 'water' || c === 'edge') && (!affB(p) || !affB(q))) { affEnd(p); continue; }
  if (c === 'bed' && (p.sleep == null || (!n && q.sleep !== p.sleep))) { affEnd(p, (n ? '' : p.name + ' se levantou.') || null); continue; }
  if (A.k === 'hand' && (dist(p.x, p.y, q.x, q.y) > 2.2 || (p.fl || 0) !== (q.fl || 0))) { tell(p, 'Vocês soltaram as mãos.'); affEnd(p, 'Vocês soltaram as mãos.'); } }
  affPin(); }, 8300);   /* substitui a versão do afeto.js: não chama next (como antes) */
/* a companhia paga fica no quarto (ou na suíte) a visita inteira, com quem pagou */
if (typeof VL_ROOM !== 'undefined') VL_ROOM.girlAway = VL_ROOM.visit;
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'afeto.companhia', function (next, p, m) { const before = p.vlVisit ? p.vlVisit.until : 0; const r = next(p, m);
  try { if (m && m.a === 'company' && p.vlVisit && p.vlVisit.until !== before && S.vlAway) { const T = S.vlAway[m.id]; if (T) { T.who = p.id; T.until = p.vlVisit.until; } } } catch (e) { } return r; }, 8400); }

// ---------------- CLIENTE ----------------
/* contexto de quem está na tela */
function affCtxC() { const me = G.me; if (!me) return 'stand'; if (me.sleep) return 'bed'; if (me.bathing) return me.bathing.mode === 'edge' ? 'edge' : 'water'; if (me.sit) return 'seat'; if (affVtub(me)) return 'vtub'; return 'stand'; }
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'afeto.progEvent-afeto2', function (next, m, now) {
  if (m.t === 'affnear') { if (G._affPick) { clearTimeout(G._affPick); G._affPick = 0; G._affHint = m.hint || ''; affPick2(m.l || []); } return true; }
  if (m.t === 'affst' && m.k && !m.lead && G.me) { const me = G.me;
    if (m.seat != null && !me.sit && typeof sitDown === 'function') { G.path = null; sitDown(m.seat); }
    if (m.bed != null && !me.sleep && BEDS[m.bed]) { const b = BEDS[m.bed]; if (me.sit && typeof standUp === 'function') standUp(); me.sleep = { bed: m.bed, ox: me.x, oy: me.y }; me.x = me.rx = b.x; me.y = me.ry = b.y; me.dir = typeof dirFromVec === 'function' ? dirFromVec(b.dx, b.dy, 0) : me.dir; me.sleepB = 1; G.path = null; G.pathGoal = null; me.walking = false; } }
  return next(m, now); }, 8400); }
/* a escolha: pede ao servidor os NPCs que aceitam (cônjuge, companhia) e mostra os gestos do lugar */
{ const W = function () { affCloseBox(); if (G._affPick) clearTimeout(G._affPick); G._affPick = setTimeout(() => { G._affPick = 0; affPick2([]); }, 1500); Net.send({ t: 'aff', a: 'near' }); }; Nae.gancho('affPick', 'afeto.affPick-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }   /* espera ANTES de perguntar: no anfitrião a resposta chega na hora */
function affPick2(npcs) { affCloseBox(); const c = affCtxC(), ks = AFF_CTX[c] || AFF_CTX.stand, me = G.me;
  const L = affNear().filter(q => c !== 'seat' || true).concat(npcs.map(n => Object.assign({}, G.npcs[n.id] || {}, { id: n.id, name: n.name, npc: 1 })));
  if (!L.length) { showToast(G._affHint || (c === 'water' || c === 'edge' ? 'Ninguém na água com você.' : 'Ninguém perto para um gesto de afeto.')); G._affHint = ''; return; } let who = L[0];
  const d = document.createElement('div'); d.id = 'aff-box'; d.className = 'aff-box'; const where = { seat: ' · sentados', water: ' · na água', edge: ' · na beira', bed: ' · na cama', vtub: ' · na banheira' }[c] || '';
  const draw = () => { const ksW = who.npc && (c === 'water' || c === 'edge') ? [] : ks.filter(k => !(who.npc && k === 'hand'));
    d.innerHTML = '<div class="aff-h">💞 Afeto' + where + '</div>' + (L.length > 1 ? '<div class="aff-who">' + L.slice(0, 6).map(q => '<button type="button" data-w="' + q.id + '" class="' + (q === who ? 'on' : '') + '">' + escAff(q.name) + '</button>').join('') + '</div>' : '<div class="aff-one">com ' + escAff(who.name) + '</div>') +
      '<div class="aff-gs">' + ksW.map(k => '<button type="button" data-k="' + k + '"><span>' + AFX.i[k] + '</span>' + AFX.n[k] + '</button>').join('') + '</div><div class="aff-ft">' + (who.npc ? 'O NPC responde na hora.' : 'A outra pessoa precisa aceitar.') + ' Para parar, levante-se, ande ou use 💔 na roda.</div><button type="button" class="aff-x">Fechar</button>';
    d.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { who = L.find(q => String(q.id) === b.dataset.w) || who; draw(); });
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { Net.send({ t: 'aff', a: 'ask', id: who.id, k: b.dataset.k }); affCloseBox(); });
    d.querySelector('.aff-x').onclick = affCloseBox; };
  draw(); document.body.appendChild(d); }
/* a roda também no banho */
if (typeof emoteList === 'function') { Nae.gancho('emoteList', 'afeto.emoteList-afeto2', function (next) { const L = next(); if (G.me && G.me.bathing && !L.some(x => x.k === 'aff')) return L.concat([G.aff ? { k: 'aff', n: 'Parar o gesto', i: '💔' } : { k: 'aff', n: 'Afeto', i: '💞' }]); return L; }, 8400); }
/* NPCs do gesto não se desenham sozinhos (quem conduz desenha o par) */
if (typeof applySnapshot === 'function') { Nae.gancho('applySnapshot', 'afeto.applySnapshot-afeto2', function (next, m, now) { next(m, now); const H = new Set(); for (const id in G.players) { const e = G.players[id], A = e.aff; if (A && A.lead && G.npcs[A.w]) H.add(A.w); } G._affHide = H; }, 8400); }
/* esqueletos do par: jogadores e NPCs; roupa de banho para água e cama */
const affPartC = id => (G.players && G.players[id]) || (G.npcs && G.npcs[id]) || null;
const AFF_BATH = { knight: '#2a3a5a', archer: '#3a6a3a', mage: '#5a2a6a' };
function affLook(e, k, bath) { let L;
  if (e.isNpc) { const kind = e.kind; L = typeof npcLookOf === 'function' && NPC_LOOKS[kind] ? npcLookOf(kind, e.id) : NPC_LOOKS[kind] ? NPC_LOOKS[kind]() : heroLook('knight', 'iron', '#888888'); L = Object.assign({}, L, { weapon: null, shield: null, quiver: false }); }
  else { let skin = String(e.skin || 'iron'); const cas = (e.stb & 2097152) && typeof casOk === 'function' && casOk(e.cas); if (e.pcs && !bath) skin += '~p' + (/iss/.test(k) ? '0' + String(e.pcs).slice(1) : e.pcs); else if (cas && !bath) skin += '~c' + e.cas; else if (!bath && typeof helmSkin === 'function' && helmSkin(e.cls, e.skin) && ((e.stb & 4194304) || /iss/.test(k))) skin += '~h'; L = heroLook(e.cls, skin, e.color); }
  if (bath) Object.assign(L, { hair: L.hair || tone('#4a3424'), armor: 'bare', body: L.skin, body2: L.skin, legs: L.skin, boots: L.skin, head: 'none', cape: false, weapon: null, shield: null, pauldron: null, quiver: false, extra: null, pattern: null, trunks: (typeof BATH_TRUNKS !== 'undefined' && BATH_TRUNKS[e.cls]) || AFF_BATH[e.cls] || '#8a2a4a', kimonoC: null, helmHand: null, furisode: false, braids: L.braids });
  return L; }
{ const W = function (slot, e, k, bath) { const L = affLook(e, k, bath), lk = slot + '|' + (e.isNpc ? 'n:' + e.kind + '#' + e.id : e.cls + ':' + e.skin + ':' + e.color + ':' + ((e.stb & 2097152) ? e.cas : '') + ((e.stb & 4194304) || /iss/.test(k) ? 'h' : '')) + (bath ? ':bath' : '');
  let R = AFF_RIG.get(lk); if (!R) { R = buildHumanoid(L, e.isNpc && typeof NPC_SCALE !== 'undefined' && NPC_SCALE[e.kind] ? { scale: NPC_SCALE[e.kind] } : undefined); if (!e.isNpc && !bath && typeof epicHero === 'function') epicHero(R, L, 1, String(e.skin).split('~')[0]);
    if (e.isNpc && L.braids) R.root.scale.set(1.28, 1, 1.22); else if (e.isNpc && L.hS) R.root.scale.set(L.wS, L.hS, L.wS); R._fem = !!L.fem; AFF_RIG.set(lk, R); if (AFF_RIG.size > 30) AFF_RIG.delete(AFF_RIG.keys().next().value); } return { R, lk }; }; Nae.gancho('affRigOf', 'afeto.affRigOf-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }
const affCls = e => e.isNpc ? ((typeof NPC_CLS !== 'undefined' && NPC_CLS[e.kind]) || 'knight') : e.cls;
{ const W = function (R, e, P) { rigReset(R); const PP = Object.assign({ dir: 2, walk: -1, view: 'S', shea: 1, shb: 1, nowp: 1 }, P || {}); if (!e.isNpc && typeof applyLost === 'function') applyLost(R, e.lost || 0, e.pro || 0); const Q = buildPose(affCls(e), PP);
  if (P && P.tub) Object.assign(Q, { tl: 0, ht: 0, hw: 0, tw: 0, sway: 0, yaw: 0, lA: [2.2, -2.1], lB: [2.15, -2.05] });
  if (P && P.edge) Object.assign(Q, { tl: -0.05, ht: 0.05, hw: 0, tw: 0, aA: [-0.25, 0.35, 0.2], aB: [-0.25, 0.35, 0.2], lA: [1.45, -1.25], lB: [1.35, -1.05], sway: 0, yaw: 0 });
  applyPose(R, Q, PP, 0); return PP; }; Nae.gancho('affPose', 'afeto.affPose-afeto2', function (next, ...a) { return W.apply(this, a); }, 8400); }
/* metros do modelo a partir de uma diferença no mapa (pela câmera dos sprites) */
let _affW2M = null;
function affW2M(dx, dy) { if (!_affW2M) { const pr = v => { const t = v.clone().project(R3.cam); return [(t.x + 1) / 2 * FRAME_W, (1 - t.y) / 2 * FRAME_H]; }, o = pr(new THREE.Vector3(0, 0, 0)), u = pr(new THREE.Vector3(1, 0, 0)), w = pr(new THREE.Vector3(0, 0, 1));
    _affW2M = { a: u[0] - o[0], b: w[0] - o[0], c: u[1] - o[1], d: w[1] - o[1] }; }
  const M = _affW2M, sx = (dx - dy) * HTW, sy = (dx + dy) * HTH, det = M.a * M.d - M.b * M.c; return { x: (sx * M.d - M.b * sy) / det, z: (M.a * sy - M.c * sx) / det }; }
const affYaw = dir => { const a = dir * Math.PI / 4; return Math.atan2(0.5 * Math.sin(a), Math.cos(a)); };
function affPut(R, dir, x, z, ground) { const t = new THREE.Vector3(); R.root.quaternion.identity(); R.root.rotation.set(0, affYaw(dir), 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true);
  let minY = Infinity; for (const f of [R.LA.ft, R.LB.ft]) { f.getWorldPosition(t); minY = Math.min(minY, t.y); } if (ground) { R.hips.getWorldPosition(t); minY = Math.min(minY, t.y - 0.13); } R.root.position.set(x, -minY + 0.035 * R.root.scale.y, z); R.root.updateMatrixWorld(true); }
function affLie(R, yaw, roll, hx, hz) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, roll, 0)));
  R.root.quaternion.copy(q); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true); const t = R.hips.getWorldPosition(new THREE.Vector3()); R.root.position.set(hx - t.x, 0.3 - t.y, hz - t.z); R.root.updateMatrixWorld(true); }
/* dobra coluna (frente e lado), peito e pescoço até um ponto da cabeça chegar ao alvo */
function affBend(R, pt, target, lim) { const set = q => { R.spine.rotation.x = q[0] * 0.55; R.chest.rotation.x = q[0] * 0.45; R.spine.rotation.z = q[1]; R.chest.rotation.y = q[2]; if (R.neckJ) { R.neckJ.rotation.x = q[3]; R.neckJ.rotation.z = q[4]; } };
  const L = lim || [[-0.3, 0.7], [-0.45, 0.45], [-0.9, 0.9], [-0.35, 0.6], [-0.5, 0.5]], err = () => { R.root.updateMatrixWorld(true); return pt(R).distanceToSquared(target); };
  let p = [R.spine.rotation.x + R.chest.rotation.x, R.spine.rotation.z, R.chest.rotation.y, R.neckJ ? R.neckJ.rotation.x : 0, R.neckJ ? R.neckJ.rotation.z : 0], best = (set(p), err()), st = 0.25;
  for (let it = 0; it < 90 && st > 0.003; it++) { let imp = false; for (let i = 0; i < 5; i++) for (const d of [st, -st]) { const q = p.slice(); q[i] = Math.max(L[i][0], Math.min(L[i][1], q[i] + d)); set(q); const e = err(); if (e < best) { best = e; p = q; imp = true; } } if (!imp) st *= 0.55; } set(p); }
const affMouth = R => { R.root.updateMatrixWorld(true); return R.head.localToWorld(new THREE.Vector3(0, -0.05, 0.1)); };
const affWP = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(new THREE.Vector3(x, y, z)); };
const affNear2 = (R, a, b, P) => a.getWorldPosition(new THREE.Vector3()).distanceTo(P) < b.getWorldPosition(new THREE.Vector3()).distanceTo(P);
function affLap(RA, RB, k, fr) { const V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0));
  const hipsA = W(RA.hips), knA = W(RA.LA.kn).add(W(RA.LB.kn)).multiplyScalar(0.5), seat = hipsA.clone().lerp(knA, AF2.lap[0]); seat.y = Math.max(W(RA.LA.hp).y, W(RA.LB.hp).y) + AF2.lap[1];
  const yA = RA.root.rotation.y, fwd = s => { RB.root.rotation.set(0, yA + s * AF2.lap[2], 0); RB.root.updateMatrixWorld(true); return affWP(RB.hips, 0, 0, 1).sub(W(RB.hips)); }, prof = AF2.lapT[5] !== 0, score = s => { const f = fwd(s); return prof ? Math.abs(f.x) * 2 + f.z : f.z; }, sg0 = score(1) >= score(-1) ? 1 : -1, sg = AF2.lapT[3] ? -sg0 : sg0;   /* de perfil para a câmera: as pernas atravessam o colo para o lado */
  RB.root.rotation.set(0, yA + sg * AF2.lap[2], 0); RB.root.position.set(0, 0, 0); RB.root.updateMatrixWorld(true); const hb = W(RB.hips), rtA = affWP(RA.hips, 1, 0, 0).sub(hipsA).normalize().multiplyScalar(AF2.lap[3] * (AF2.lap[4] ? -sg : sg)); RB.root.position.set(seat.x - hb.x + rtA.x, seat.y - hb.y, seat.z - hb.z + rtA.z); RB.root.updateMatrixWorld(true);
  RB.LA.hp.rotation.set(-1.45, 0, AF2.lapT[7] ? 0.06 : 0); RB.LB.hp.rotation.set(-1.35, 0, AF2.lapT[7] ? -0.06 : 0); RB.LA.kn.rotation.x = 1.35; RB.LB.kn.rotation.x = AF2.lapT[7] ? 1.45 : 1.25;   /* joelhos juntos; com lapT[7] os tornozelos se cruzam */   /* coxas para a frente dela, joelhos dobrados: as pernas caem para o lado dele */
  const T2 = AF2.lapT; RB.spine.rotation.set(T2[2], sg * T2[0] * 0.4, -sg * T2[1]); RB.chest.rotation.set(0, sg * T2[0] * 0.6, 0);   /* o tronco gira NA DIREÇÃO dele (lombar 40%, peito 60%), quase sem tombar de lado; inclina um pouco para trás, no braço dele */
  const hA = W(RA.head), nape = affWP(RA.neckJ || RA.head, 0, 0.02, -0.06), nearB = affNear2(RB, RB.A.sh, RB.B.sh, hA) ? 'A' : 'B', farB = nearB === 'A' ? 'B' : 'A', nearA = affNear2(RA, RA.A.sh, RA.B.sh, W(RB.spine)) ? 'A' : 'B', farA = nearA === 'A' ? 'B' : 'A';
  if (k === 'sLapK') { for (let r = 0; r < 4; r++) { const mid = affMouth(RA).add(affMouth(RB)).multiplyScalar(0.5); lookAtP(RA, affMouth(RB), 0.25); lookAtP(RB, affMouth(RA), -0.3); affBend(RA, affMouth, mid, [[-0.05, 0.35], [-0.25, 0.25], [-0.5, 0.5], [-0.15, 0.35], [-0.35, 0.35]]); affBend(RB, affMouth, mid, [[-0.1, 0.3], [-0.3, 0.3], [-0.8, 0.8], [-0.2, 0.35], [-0.4, 0.4]]); } }
  else { const keep = [RB.spine.rotation.x, RB.spine.rotation.z, RB.chest.rotation.y], clN = (affNear2(RA, RA.A.sh, RA.B.sh, W(RB.head)) ? RA.A.clav : RA.B.clav) || RA.chest, tgt = AF2.lapT[6] ? affWP(clN, 0, 0.1, 0.03) : W(RA.chest).lerp(hA, AF2.lapT[4]).add(V(0, 0.02, 0)); affBend(RB, R => R.head.localToWorld(V(0, 0, 0.07)), tgt, [[keep[0] - 0.05, keep[0] + 0.15], [keep[1] - 0.08, keep[1] + 0.08], [keep[2] - 0.2, keep[2] + 0.2], [-0.15, 0.3], [-0.35, 0.35]]); lookAtP(RB, hA, sg * 0.15); if (AF2.lapT[6]) lookAtP(RA, W(RB.head), -sg * 0.15); }
  ikArm(RB, nearB, nape, [1.6, -0.9, 0.4, 1.6]); if (!(typeof affLapArm === 'function' && affLapArm(RA, RB, farB, fr || 0, k))) ikArm(RB, farB, affWP(RA.chest, 0, 0.12, 0.15), [0.9, -0.3, 0, 1.4]);
  ikArm(RA, nearA, affWP(RB.spine, 0, 0.12, -0.14), [0.8, -0.8, 0.2, 1.4]); ikArm(RA, farA, W(RB.LA.kn).add(W(RB.LB.kn)).multiplyScalar(0.5).add(V(0, 0.05, 0)), [0.5, -0.2, 0, 0.9]); }
/* quem faz o carinho: a mulher do par (senão, quem chegou) */
function affFem(RA, RB) { return RB._fem && !RA._fem ? RB : RA._fem && !RB._fem ? RA : RB; }
/* carinho na barriga: a mão de F na barriga de M, num círculo lento (4 quadros) */
function affCaress(F, M, fr) { const V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0)), h = W(M.hips), c = W(M.chest), fwd = affWP(M.hips, 0, 0, 1).sub(h).normalize(), rt = affWP(M.hips, 1, 0, 0).sub(h).normalize();
  const a = (fr % 4) * Math.PI / 2, bp = h.clone().lerp(c, 0.42).add(fwd.multiplyScalar(0.15)).add(rt.multiplyScalar(0.035 * Math.cos(a))).add(V(0, 0.025 * Math.sin(a), 0));
  const arm = affNear2(F, F.A.sh, F.B.sh, bp) ? 'A' : 'B'; ikArm(F, arm, bp, [0.9, -0.5, 0, 1.2]); }
/* cabeça de RA no ombro de RB; RB passa o braço de perto pelos ombros de RA */
function affShoulder(RA, RB) { const hA = RA.head.getWorldPosition(new THREE.Vector3()), nearB = affNear2(RB, RB.A.sh, RB.B.sh, hA) ? 'A' : 'B', cl = RB[nearB].clav || RB.chest, pB = cl.getWorldPosition(new THREE.Vector3()), sideA = affNear2(RA, RA.A.sh, RA.B.sh, pB) ? -1 : 1;
  affBend(RA, R => R.head.localToWorld(new THREE.Vector3(sideA * 0.09, 0.02, 0)), affWP(cl, 0, 0.08, 0), [[-0.05, 0.2], [-0.22, 0.22], [-0.25, 0.25], [-0.1, 0.3], [-0.6, 0.6]]); RA.head.rotation.z = sideA * -0.3;
  const farA = affNear2(RA, RA.A.sh, RA.B.sh, pB) ? 'B' : 'A'; ikArm(RB, nearB, affWP(RA[farA].clav || RA.chest, 0, 0.06, -0.04), [1.4, -1.0, 0.3, 1.2]); }
function affBuild2(k, e, o, A) { const c = A.ctx || 'stand', bath = c === 'water' || c === 'edge' || c === 'vtub' || c === 'bed', a = affRigOf('A', e, k, bath), b = affRigOf('B', o, k, bath), RA = a.R, RB = b.R, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rel = affW2M((o.rx ?? o.x) - (e.rx ?? e.x), (o.ry ?? o.y) - (e.ry ?? e.y)), dA = e.dir | 0, dB = o.dir | 0; { const L0 = Math.hypot(rel.x, rel.z); if (c === 'seat' && L0 > 0.44) { rel.x *= 0.44 / L0; rel.z *= 0.44 / L0; } }   /* no banco, chegam ombro a ombro */
  if (/Lap/.test(k) && typeof affLapCtx === 'function') { affLapCtx(k, c, e, o, RA, RB, dA, rel, A); return [RA, RB, a.lk, b.lk]; }
  const kiss = () => { for (let r = 0; r < 4; r++) { const mA = affMouth(RA), mB = affMouth(RB), mid = mA.clone().add(mB).multiplyScalar(0.5); lookAtP(RA, mB, 0.35); lookAtP(RB, mA, -0.35); affBend(RA, affMouth, mid); affBend(RB, affMouth, mid); } };
  if (c === 'seat') { const sitOf = x => x.isNpc ? 'c' : x === G.me ? (G.me.sit && G.me.sit.chair === 0 ? 'g' : 'c') : ((x.flags & 1024) ? 'c' : 'g');
    affPose(RA, e, { sit: sitOf(e), dir: dA }); affPose(RB, o, { sit: sitOf(o), dir: dB }); affPut(RA, dA, 0, 0); affPut(RB, dB, rel.x, rel.z);
    if (k === 'sShoulder') affShoulder(RA, RB);
    else if (k === 'sLean') { affShoulder(RB, RA); affCaress(RB, RA, A.fr || 0); }   /* encostada no ombro, a mão na barriga dele */   /* quem chega encosta a cabeça no ombro de quem conduz */
    else if (k === 'sKissF2') { const hB = RB.head.getWorldPosition(V(0, 0, 0)), sA = affNear2(RA, RA.A.sh, RA.B.sh, hB) ? -1 : 1, ck = () => affWP(RA.head, sA * 0.075, -0.02, 0.04); for (let r = 0; r < 3; r++) { lookAtP(RB, ck(), -0.3); affBend(RB, affMouth, ck()); } ikArm(RB, affNear2(RB, RB.A.sh, RB.B.sh, hB) ? 'A' : 'B', affWP(RA.chest, -sA * 0.02, 0.15, 0.1).lerp(RA.head.getWorldPosition(V(0, 0, 0)), 0.1), [1.0, -0.6, 0, 1.2]); }
    else if (k === 'sLap' || k === 'sLapK') affLap(RA, RB, k);
    else if (k === 'sHand') { const W = j => j.getWorldPosition(V(0, 0, 0)), hA = W(RA.hips), hB = W(RB.hips), mid = hA.clone().lerp(hB, 0.5), fw = affWP(RA.hips, 0, 0, 1).sub(hA).normalize(); mid.y += 0.12; mid.add(fw.multiplyScalar(0.16));   /* sentados lado a lado, as mãos juntas entre os dois */
      ikArm(RA, affNear2(RA, RA.A.sh, RA.B.sh, hB) ? 'A' : 'B', mid.clone().lerp(hA, 0.06), [0.6, -0.3, 0, 0.9]); ikArm(RB, affNear2(RB, RB.A.sh, RB.B.sh, hA) ? 'A' : 'B', mid.clone().lerp(hB, 0.06), [0.6, -0.3, 0, 0.9]); RB.head.rotation.y = 0; lookAtP(RB, W(RA.head), -0.15); }
    else if (k === 'sBelly') { const F = affFem(RA, RB), M = F === RA ? RB : RA; affShoulder(F, M); affCaress(F, M, A.fr || 0); }
    else if (k === 'sHug') { for (const [R, P] of [[RA, RB], [RB, RA]]) { const me = R.hips.getWorldPosition(V(0, 0, 0)), to = P.hips.getWorldPosition(V(0, 0, 0)).sub(me), f = affWP(R.hips, 0, 0, 1).sub(me); let ang = Math.atan2(to.x, to.z) - Math.atan2(f.x, f.z); while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI; const tw = Math.max(-0.8, Math.min(0.8, ang * 0.7)); R.chest.rotation.y = tw; R.spine.rotation.y = tw * 0.5; rigExtra(R, { clavA: [0.12, 0.3], clavB: [0.12, 0.3], tlc: 0.1, twc: tw }); R.spine.rotation.y = tw * 0.5; }
      RB.head.rotation.z = 0.3; for (const [R, P] of [[RA, RB], [RB, RA]]) { const ph = P.chest.getWorldPosition(V(0, 0, 0)), near = affNear2(R, R.A.sh, R.B.sh, ph) ? 'A' : 'B', far = near === 'A' ? 'B' : 'A'; ikArm(R, near, affWP(P.chest, 0, 0.1, -0.17), [1.2, -0.8, 0.2, 1.4]); ikArm(R, far, affWP(P.spine, 0, 0.08, 0.16), [1.0, -0.7, 0, 1.3]); } }
    else { kiss(); const near = affNear2(RA, RA.A.sh, RA.B.sh, RB.head.getWorldPosition(V(0, 0, 0))) ? 'A' : 'B'; ikArm(RA, near, affWP(RB.head, 0, -0.05, 0.02).lerp(RB.chest.getWorldPosition(V(0, 0, 0)), 0.15), [1.3, -0.8, 0, 1.4]); } }
  else if ((c === 'water' || c === 'vtub') && typeof affPoolWall === 'function' && (k === 'wHug' || k === 'wKiss' || k === 'wBelly')) { affPoolWall(RA, RB, k, A, e, o, dA); }   /* encostados na parede da piscina */
  else if (c === 'water' || c === 'vtub') { const tub = c === 'water', LW = [[-0.1, 0.5], [-0.12, 0.12], [-0.25, 0.25], [-0.2, 0.35], [-0.35, 0.35]];
    affPose(RA, e, { sit: tub ? 'g' : undefined, tub, dir: 2 }); affPose(RB, o, { sit: tub ? 'g' : undefined, tub, dir: 6 }); affPut(RA, 2, -0.24, 0, tub); affPut(RB, 6, 0.24, 0, tub);   /* sentados retos, joelhos dobrados (as pernas não se cruzam) */
    if (k === 'wHug' || k === 'wBelly') { rigExtra(RA, { tlc: 0.08, clavA: [0.12, 0.3], clavB: [0.12, 0.3] }); rigExtra(RB, { tlc: 0.08, clavA: [0.15, 0.3], clavB: [0.15, 0.3] }); RA.spine.rotation.x = 0.1; RB.spine.rotation.x = 0.12;
      const cl = RA.B.clav || RA.chest; affBend(RB, R => R.head.localToWorld(V(-0.07, 0.0, 0.05)), affWP(cl, 0.02, 0.12, 0.02), [[-0.1, 0.4], [-0.1, 0.1], [-0.25, 0.25], [-0.15, 0.25], [-0.18, 0.18]]); RB.head.rotation.z = 0.12;
      ikArm(RA, 'A', affWP(RB.chest, 0.06, 0, -0.17)); ikArm(RA, 'B', affWP(RB.spine, -0.08, 0.04, -0.16)); ikArm(RB, 'A', affWP(RA.chest, -0.1, 0.14, -0.13)); ikArm(RB, 'B', affWP(RA.chest, 0.12, 0.12, -0.13)); if (k === 'wBelly') { const F = affFem(RA, RB); affCaress(F, F === RA ? RB : RA, A.fr || 0); } }
    else { rigExtra(RA, { clavA: [0.05, 0.22], clavB: [0.05, 0.25], roll: 0.3 }); rigExtra(RB, { clavA: [0.2, 0.2], clavB: [0.2, 0.2], roll: -0.3 });
      for (let r = 0; r < 3; r++) { const mid = affMouth(RA).add(affMouth(RB)).multiplyScalar(0.5); affBend(RA, affMouth, mid, LW); affBend(RB, affMouth, mid, LW); }
      ikArm(RA, 'A', affWP(RB.head, 0.07, -0.05, 0.02)); ikArm(RA, 'B', affWP(RB.spine, -0.05, 0.02, -0.16)); ikArm(RB, 'A', affWP(RA.chest, -0.06, 0.16, -0.14)); ikArm(RB, 'B', affWP(RA.chest, 0.12, 0.15, -0.06)); }
    if (rel.x < 0) for (const R of [RA, RB]) { R.root.position.x = -R.root.position.x; R.root.rotation.y = -R.root.rotation.y; R.root.updateMatrixWorld(true); } }
  else if (c === 'edge') { const y = affYaw(dA), right = V(Math.cos(y), 0, -Math.sin(y)), s = (rel.x * right.x + rel.z * right.z) < 0 ? -1 : 1; affPose(RA, e, { sit: 'c', edge: 1, dir: dA }); affPose(RB, o, { sit: 'c', edge: 1, dir: dA });
    affPut(RA, dA, 0, 0); affPut(RB, dA, right.x * 0.4 * s, right.z * 0.4 * s); affShoulder(RB, RA); }
  else if (c === 'bed') { const yaw = affYaw(dA), right = V(Math.cos(yaw), 0, -Math.sin(yaw)); affPose(RA, e, { down: true, bed: 1, dir: dA }); affPose(RB, o, { down: true, bed: 1, dir: dA });
    const pa = right.clone().multiplyScalar(-0.15), pb = right.clone().multiplyScalar(0.15), face = (R, roll, hp, other) => { affLie(R, yaw, roll, hp.x, hp.z); const f = affWP(R.head, 0, 0, 1).sub(R.head.getWorldPosition(V(0, 0, 0))); return f.x * (other.x - hp.x) + f.z * (other.z - hp.z); };
    const rollTo = (R, hp, other) => face(R, 1.3, hp, other) > face(R, -1.3, hp, other) ? 1.3 : -1.3;
    if (k === 'bHold' || k === 'bBelly') { affLie(RA, yaw, 0, pa.x, pa.z); const r = rollTo(RB, pb, pa); affLie(RB, yaw, r, pb.x, pb.z);
      affBend(RB, R => R.head.localToWorld(V(0, 0, 0)), affWP(RA.B.clav || RA.chest, 0.05, 0.1, 0.06), [[-0.3, 0.5], [-0.45, 0.45], [-0.4, 0.4], [-0.3, 0.5], [-0.5, 0.5]]);
      affCaress(RB, RA, A.fr || 0); RB.LA.kn.rotation.x = 0.5; }   /* deitada de lado, a mão na barriga dele */
    else { const ra = rollTo(RA, pa, pb), rb = rollTo(RB, pb, pa); affLie(RA, yaw, ra, pa.x, pa.z); affLie(RB, yaw, rb, pb.x, pb.z);
      for (let r = 0; r < 4; r++) { const mA = affMouth(RA), mB = affMouth(RB), mid = mA.clone().add(mB).multiplyScalar(0.5); affBend(RA, affMouth, mid); affBend(RB, affMouth, mid); lookAtP(RA, mB, 0.2); lookAtP(RB, mA, -0.2); }
      for (const R of [RA, RB]) { R.LA.kn.rotation.x = 0.45; R.LB.kn.rotation.x = 0.2; } }
    let minY = Infinity; for (const R of [RA, RB]) { R.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(R.root); minY = Math.min(minY, bb.min.y); } for (const R of [RA, RB]) { R.root.position.y += 0.01 - minY; R.root.updateMatrixWorld(true); } }
  return [RA, RB, a.lk, b.lk]; }
const AFF_PAIR2 = new Map(), AFF_CARESS = ['sBelly', 'wBelly', 'bBelly', 'bHold', 'sLean'];
function affPairSprite2(e, o, A) { const rel = [Math.round(((o.rx ?? o.x) - (e.rx ?? e.x)) * 20), Math.round(((o.ry ?? o.y) - (e.ry ?? e.y)) * 20)], c = A.ctx || 'stand', bath = c !== 'seat';
  const fr = A._lapfr != null ? A._lapfr : AFF_CARESS.includes(A.k) ? Math.floor(performance.now() / 650) % 4 : 0; A = Object.assign({}, A, { fr }); const key = A.k + '|' + fr + '|' + c + '|' + (e.dir | 0) + (o.dir | 0) + '|' + (c === 'seat' || c === 'edge' || c === 'water' || c === 'vtub' ? rel.join(',') : '') + '|' + affRigOf('A', e, A.k, bath).lk + '|' + affRigOf('B', o, A.k, bath).lk;
  let s = AFF_PAIR2.get(key); if (s) return s; if (!R3.ok) return null; const [RA, RB] = affBuild2(A.k, e, o, A), { renderer, scene, cam, W, H } = R3;
  for (const R of [RA, RB]) { for (const X of [R.A, R.B]) if (X && X.slv && typeof hangWorld === 'function') hangWorld(X.slv, R, 0); scene.add(R.root); R.root.updateMatrixWorld(true); }
  renderer.render(scene, cam); scene.remove(RA.root); scene.remove(RB.root);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
  s = { c: cv, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; AFF_PAIR2.set(key, s); if (AFF_PAIR2.size > 60) AFF_PAIR2.delete(AFF_PAIR2.keys().next().value); return s; }
/* corte da água: por baixo transparente, por cima inteiro */
function affWaterBlit(ctx, s, x0, y0, wy, a) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, wy, s.w + 4, s.h); ctx.clip(); ctx.globalAlpha = a; ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, y0 - 4, s.w + 4, wy - y0 + 4); ctx.clip(); ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore(); ctx.restore(); }
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'afeto.drawHeroEntity-afeto2', function (next, ctx, e, sx, sy, now) {
  if (e && e.isNpc && G._affHide && G._affHide.has(e.id)) { e._spr = null; return; }
  const A = e && !e.isNpc && e.aff; if (!A || !R3.ok || e.downed) return next(ctx, e, sx, sy, now); const o = affPartC(A.w); if (!o) return next(ctx, e, sx, sy, now);
  if (!o.isNpc && !(o.aff && o.aff.w === e.id)) return next(ctx, e, sx, sy, now);
  const c = affKCtxC(A, e, o);
  if (c === 'stand' && A.k !== 'hand' && o.isNpc) { if (!A.lead) return; const pa = tileW(e.rx, e.ry, 0), pb = tileW(o.rx, o.ry, 0), s = affPairSprite(A.k, e, o, A.side < 0); if (s) { ctx.imageSmoothingEnabled = true; const mx = sx + (pb.x - pa.x) / 2, my = sy + (pb.y - pa.y) / 2; softDab(ctx, mx, my, 16, '#000000', 0.35); pblit(ctx, s, mx, my); e._spr = s; e._sx = mx; e._sy = my; e._drawT = now; return; } }
  if (c === 'seat' || c === 'bed' || c === 'vtub') { if (!A.lead) { e._spr = null; return; } const s = affPairSprite2(e, o, Object.assign({}, A, { ctx: c })); if (!s) return next(ctx, e, sx, sy, now); ctx.imageSmoothingEnabled = true;
    if (c === 'bed') pblit(ctx, s, sx, sy - 11); else if (c === 'vtub') affWaterBlit(ctx, s, sx - s.ax, sy - s.ay + 0.22 * HV, sy - 0.3 * HV, 0.35); else pblit(ctx, s, sx, sy);
    e._spr = s; e._sx = sx; e._sy = sy; e._drawT = now; return; }
  return next(ctx, e, sx, sy, now); }, 8400); }
/* o contexto do gesto no cliente: pelo tipo e pelo estado de quem conduz */
function affKCtxC(A, e) { const c = AF2.K[A.k] ? AF2.K[A.k][0] : 'stand'; if (c === 'water') return e.bathing ? 'water' : 'vtub'; return c; }
if (typeof drawBath === 'function') { Nae.gancho('drawBath', 'afeto.drawBath-afeto2', function (next, ctx, e, sx, sy, now) { const A = e && e.aff, o = A && affPartC(A.w);
  if (A && o && R3.ok && AF2.K[A.k] && (AF2.K[A.k][0] === 'water' || AF2.K[A.k][0] === 'edge') && o.bathing) { if (!A.lead) return; const c = AF2.K[A.k][0], s = affPairSprite2(e, o, Object.assign({}, A, { ctx: c })); if (s) {
    if (c === 'edge') { const wy = sy - Math.max(0.04, 0.22 - 0.28 * (1 - tubLvC(e.fb))) * HV; affWaterBlit(ctx, s, sx - s.ax, sy - s.ay - 0.3 * HV, wy, 0.4); }
    else { const lift = (typeof BATH_POSES !== 'undefined' && BATH_POSES.A && BATH_POSES.A.lift) || 0, wy = sy - tubH(e.fb) * HV; affWaterBlit(ctx, s, sx - s.ax, sy - s.ay + 0.25 * HV - lift - AF2.wLift, wy, 0.32); }
    e._spr = s; return; } }
  return next(ctx, e, sx, sy, now); }, 8400); }

// ############################################################
// ### antes js/afeto3.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  AFETO DOS NPCS E TESTEMUNHAS (pedido de 26/11)
//  Casais NPC demonstram afeto de vez em quando: os lordes e as damas das casas, e os casais do povo (quem trabalha
//  na mesma loja: vendedor e vendedora, artesão e artesã). O humor do casamento pesa (casal em crise quase não troca
//  carinho; quem tem amante dá menos carinho em casa). O cônjuge NPC do jogador toma a iniciativa sozinho.
//  Amantes secretos: em algumas noites um nobre encontra um amante (jardim do casarão, Termas, Casa de Veludo ou um
//  beco); quem vê ganha um segredo da casa dele (tem um amante).
//  Infidelidade do jogador casado só vira segredo se um NPC VIR. Criminosos chantageiam, gente de casa rival leva ao
//  lorde, a Ysolde e o Mestre Corvin compram, os outros espalham na fofoca (que pode chegar ao cônjuge).
//  A testemunha pode ser subornada ou ameaçada; às vezes vende o segredo à Ysolde. O jogador só percebe que foi visto
//  quando a testemunha está perto (até 4 casas).
// ============================================================
const AF3 = { every: 20000, chance: 0.18, dur: [12000, 18000], near: 4.5, trystP: 0.5, witR: 9, noticeR: 4, bribe: 40, threat: 0.5, crimDelay: [60000, 120000], rivalDelay: [120000, 300000], sellDelay: [180000, 400000], sellP: 0.3, revealP: 0.15, spouseCd: [240000, 360000], askR: 2.2 };
const AF3_STAND = ['hug', 'hold', 'kissF', 'kissM', 'hand'], AF3_SEAT = ['sShoulder', 'sHug', 'sKiss', 'sLean'];
const AF3_SEEN = ['Ora, ora…', 'Hum… eu vi isso.', 'Que coisa…', 'Olha só quem está aqui.'];
const af3R = (a, b) => a + Math.random() * (b - a);

// ---------------- SERVIDOR ----------------
try { SEC_W.love = 5; SEC_KN.love = 'tem um amante'; } catch (e) { }
try { MEM_DELTA.affair = -6; MEM_TXT.affair = 'foi visto aos beijos com outra pessoa'; } catch (e) { }
const af3Hash = (d, k) => { const x = Math.sin(d * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
/* pares NPC com NPC (desenhados pelos clientes; ficam presos no lugar) */
function af3Pairs() { return S.affNP || (S.affNP = {}); }
function af3InPair(id) { const P = af3Pairs(); if (P[id]) return true; for (const a in P) if (P[a].b === id) return true; return false; }
function af3Free(n) { return n && !n.dead && !n.downed && !n.sleeping && !n.fight && !n.aff && !n.dragBy && !af3InPair(n.id) && !(S.vlTable && S.vlTable[n.id]) && !(S.vlEsc && S.vlEsc[n.id]); }
function af3Start(a, b, k, ms, place) { const now = now_(), P = af3Pairs(), seat = AF3_SEAT.includes(k);
  if (!seat && k !== 'hand') { const sp = typeof affSpot === 'function' ? affSpot(a, b, k) : null; if (!sp && !place) return false; if (sp) { b.x = sp.x; b.y = sp.y; a.dir = sp.s > 0 ? 2 : 6; b.dir = sp.s > 0 ? 6 : 2; } }
  if (k === 'hand') { const g = AFX.gap.hand; b.x = a.x + AFF_SR[0] * g; b.y = a.y + AFF_SR[1] * g; b.dir = a.dir; }
  b.fl = a.fl; b.fb = a.fb; P[a.id] = { b: b.id, k, ctx: seat ? 'seat' : 'stand', until: now + (AFX.dur[k] || ms || af3R(AF3.dur[0], AF3.dur[1])), ax: a.x, ay: a.y, bx: b.x, by: b.y, ad: a.dir, bd: b.dir }; return true; }
function af3NN() { const now = now_(), l = [], P = af3Pairs(); for (const a in P) { const X = P[a]; if (now > X.until || !S.npcs[a] || !S.npcs[X.b]) { delete P[a]; continue; } l.push([a, X.b, X.k, X.ctx]); } return l; }
if (typeof vl4NN === 'function') { Nae.gancho('vl4NN', 'afeto.vl4NN-afeto3', function (next) { return next().concat(af3NN()); }, 8700); }
if (typeof affPin === 'function') { Nae.gancho('affPin', 'afeto.affPin-afeto3', function (next) { next(); const P = S.affNP; if (!P) return; for (const a in P) { const X = P[a], A = S.npcs[a], B = S.npcs[X.b]; if (!A || !B) continue; A.x = X.ax; A.y = X.ay; A.dir = X.ad; B.x = X.bx; B.y = X.by; B.dir = X.bd; A.walking = B.walking = false; A.path = B.path = null; } }, 8700); }
/* os casais */
function af3Couples() { const out = []; for (let i = 0; i < HOUSES.length; i++) { const h = HOUSES[i]; if (h.player || (typeof hRec === 'function' && hRec().st[h.id] && hRec().st[h.id].extinct)) continue; const a = S.npcs['h_' + h.id + '_0'], b = S.npcs['h_' + h.id + '_1']; if (a && b) out.push({ a, b, hid: h.id, mood: af3Hash(estDay(), i + 1) }); }
  const byShop = {}; for (const n of Object.values(S.npcs)) if (n.bizWorker) (byShop[n.bizWorker] = byShop[n.bizWorker] || []).push(n);
  for (const pid in byShop) { const L = byShop[pid]; const role = n => (n.name.split(',')[1] || '').trim(), f = L.find(n => /^(vendedora|artesã)$/.test(role(n))), m = L.find(n => /^(vendedor|artesão)$/.test(role(n))); if (f && m) out.push({ a: m, b: f, shop: pid, mood: 0.4 + 0.6 * af3Hash(estDay(), pid.length * 7 + pid.charCodeAt(0)) }); }
  /* quem trabalha no mesmo prédio: um homem e uma mulher (pelo 'o'/'a' do nome: 'o Taverneiro', 'a Ajudante') */
  const gen = n => { const m = /, (o|a) /.exec(n.name || ''); return m ? (m[1] === 'a' ? 'f' : 'm') : null; }, byB = {};
  for (const n of Object.values(S.npcs)) { if (n.transient || n.court || /candidat/.test(n.name || '') || !gen(n)) continue; const bi = n.bi != null ? n.bi : WORLD.bld[tileAt(n.x, n.y)]; if (bi == null || bi < 0) continue; (byB[bi] = byB[bi] || []).push(n); }
  for (const bi in byB) { const M = byB[bi].filter(n => gen(n) === 'm'), F = byB[bi].filter(n => gen(n) === 'f'); for (let i = 0; i < Math.min(M.length, F.length); i++) out.push({ a: M[i], b: F[i], work: +bi, mood: 0.4 + 0.6 * af3Hash(estDay(), +bi * 3 + i) }); }
  return out; }
function af3CoupleTick(now) { const T = S.af3T; for (const C of af3Couples()) { const { a, b } = C; if (!af3Free(a) || !af3Free(b) || (a.fl || 0) !== (b.fl || 0) || dist(a.x, a.y, b.x, b.y) > AF3.near) continue; if (a.walkTo || b.walkTo || a.goingHome || b.goingHome) continue;
  let mood = C.mood; if (T && T.active && (T.noble === a.id || T.noble === b.id)) mood *= 0.5; if (mood < 0.25) continue; if (Math.random() > AF3.chance * mood) continue;
  const seat = a.sitting && b.sitting && dist(a.x, a.y, b.x, b.y) <= 1.3, k = seat ? AF3_SEAT[Math.floor(Math.random() * AF3_SEAT.length)] : AF3_STAND[Math.floor(Math.random() * AF3_STAND.length)]; af3Start(a, b, k); } }
/* o cônjuge NPC do jogador toma a iniciativa (faz direto; andar desfaz) */
function af3SpouseTick(now) { if (typeof mrOf !== 'function') return; for (const p of Object.values(S.players)) { const key = estOwner(p), M = mrOf(key); if (!M || M.kind !== 'npc') continue; if (now < (p._af3Sp || 0) || p.aff || p.sleep != null || p.bath || p.thSit || !affFree(p)) continue;
  const n = Object.values(S.npcs).find(q => q.court === 'spouse' && q.mrKey === key); if (!n || !af3Free(n) || (n.fl || 0) !== (p.fl || 0) || dist(n.x, n.y, p.x, p.y) > 2.5) continue; const mood = M.mood ?? MR.mood0; p._af3Sp = now + af3R(AF3.spouseCd[0], AF3.spouseCd[1]); if (mood < 60) continue;
  const k = p.sit ? 'sLean' : ['hug', 'kissF', 'kissM', 'hold'][Math.floor(Math.random() * 4)]; affStart(p, n, k); if (p.aff && p.aff.w === n.id) { if (!p.aff.until) { p.aff.until = now + 12000; if (n.aff) n.aff.until = p.aff.until; } empSay(n, ['Vem cá, meu bem.', 'Senti a sua falta.', 'Fica um pouco comigo.'][Math.floor(Math.random() * 3)]); tell(p, '💞 ' + n.name + ' ' + { hug: 'te abraça', kissF: 'te dá um beijo no rosto', kissM: 'te beija', hold: 'fica abraçado com você', sLean: 'encosta a cabeça no seu ombro' }[k] + '. Andar desfaz.'); } } }
/* amantes secretos */
function af3FreeNear(x, y, r0, r1, outside, fl) { for (let k = 0; k < 60; k++) { const a = Math.random() * Math.PI * 2, r = af3R(r0, r1), tx = x + Math.cos(a) * r, ty = y + Math.sin(a) * r; if (outside && WORLD.bld[tileAt(tx, ty)] >= 0) continue; if (canStandZ(tx, ty, 0, 0.3, fl || 0, -1)) return [tx, ty]; } return null; }
function af3Place(kind, hid) { const now = now_();
  if (kind === 'garden') { const b = hSeatB(hid); if (b) { const P = af3FreeNear(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) / 2 + 1, Math.max(b.w, b.h) / 2 + 3, true); if (P) return { x: P[0], y: P[1], fl: 0, fb: -1, n: 'no jardim do casarão' }; } }
  if (kind === 'termas' && typeof thermaeBi === 'function') { const bi = thermaeBi(), b = BUILDINGS[bi]; if (b) { const [x, y] = localToWorld(b, 3.5, 13.2); return { x, y, fl: 0, fb: -1, n: 'nas Termas' }; } }
  if (kind === 'veludo' && typeof velB === 'function') { const b = velB('velvet'); if (b) { const [x, y] = localToWorld(b, VL_RSPOT[3].p[0], VL_RSPOT[3].p[1]); return { x, y, fl: 1, fb: BUILDINGS.indexOf(b), n: 'num quarto da Casa de Veludo' }; } }
  if (kind === 'beco' && typeof velB === 'function') { const b = velB('velvet'); if (b) { const P = af3FreeNear(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 3, b.w / 2 + 6, true); if (P) return { x: P[0], y: P[1], fl: 0, fb: -1, n: 'num beco perto da Rua dos Prazeres' }; } }
  return null; }
function af3TrystTick(now) { const h = empHour(), d = estDay(); let T = S.af3T; const night = h >= 22 || h < 1;
  if (!T || T.d !== d) { if (T && T.active) af3TrystEnd(T); if (h >= 12 && h < 22) { T = S.af3T = { d }; if (af3Hash(d, 77) < AF3.trystP) { const HS = HOUSES.filter(x => !x.player && !(hRec().st[x.id] && hRec().st[x.id].extinct)), hh = HS[Math.floor(af3Hash(d, 78) * HS.length)]; if (hh) { const role = Math.floor(af3Hash(d, 79) * 3); T.hid = hh.id; T.noble = 'h_' + hh.id + '_' + role; T.place = ['garden', 'termas', 'veludo', 'beco'][Math.floor(af3Hash(d, 80) * 4)]; } } } return; }
  if (!T.noble) return; const n = S.npcs[T.noble];
  if (night && !T.active && !T.done && n && !n.dead && !n.downed) { const P = af3Place(T.place, T.hid) || af3Place('beco', T.hid); if (!P) return; const id = 'af3_lover', L = { id, kind: ['v_segm', 'dealer', 'butler'][Math.floor(af3Hash(d, 81) * 3)], name: 'Um desconhecido', transient: true, court: 'praz', x: P.x + 0.4, y: P.y, z: 0, fl: P.fl, fb: P.fb, hp: 120, maxHp: 120, downed: null, dead: false, dir: 0 }; S.npcs[id] = L; Net.toAll({ t: 'vspawn', v: visPublic(L) });
    n.x = P.x; n.y = P.y; n.fl = P.fl; n.fb = P.fb; T.active = 1; T.pl = P; T.seen = {}; T.next = 0; }
  if (T.active) { const L = S.npcs.af3_lover; if (!night || !n || n.dead || n.downed || !L) { af3TrystEnd(T); return; }
    if (now >= (T.next || 0) && !af3InPair(n.id)) { n.x = T.pl.x; n.y = T.pl.y; n.fl = T.pl.fl; n.fb = T.pl.fb; af3Start(n, L, ['hug', 'kissM', 'hold', 'kissM'][Math.floor(Math.random() * 4)], 18000, 1); T.next = now + 21000; }
    for (const p of Object.values(S.players)) { if (T.seen[p.id] || (p.fl || 0) !== (T.pl.fl || 0) || dist(p.x, p.y, n.x, n.y) > 6) continue; const sameB = WORLD.bld[tileAt(p.x, p.y)] === WORLD.bld[tileAt(n.x, n.y)] && WORLD.bld[tileAt(n.x, n.y)] >= 0; if (!sameB && !sightClear(p.x, p.y, n.x, n.y)) continue;
      T.seen[p.id] = 1; if (typeof secGive === 'function') secGive(p, T.hid, 'love', 'você viu ' + T.pl.n); tell(p, '👀 Você viu ' + n.name + ' aos beijos com um desconhecido ' + T.pl.n + '. Um segredo da ' + (HOUSE_BY[T.hid] || {}).n + ': tem um amante. A Dama Ysolde e o Mestre Corvin compram segredos.'); } } }
function af3TrystEnd(T) { T.active = 0; T.done = 1; const L = S.npcs.af3_lover; if (L) { const P = af3Pairs(); for (const a in P) if (a === L.id || P[a].b === L.id) delete P[a]; visGone(L); } }
/* testemunhas da infidelidade do jogador */
function af3Wit() { return S.af3W || (S.af3W = []); }
function af3WType(n, M) { if (n.id === 'vl_ysolde' || n.id === 'k_whisper' || /^vl_c\d/.test(n.id)) return 'broker'; if (/thief|bandit|thug|cutpurse|smuggl|spy/.test(String(n.kind)) || /^(mt_|pz_spy)/.test(n.id) || n.crim) return 'crim';
  const sh = typeof mr2SpHid === 'function' ? mr2SpHid(M) : null; if (n.house && sh && n.house !== sh && n.house !== 'crown') return 'rival'; return 'gossip'; }
{ const W = function (a, b, k) { if (!AFX.sin.includes(k) || typeof mrOf !== 'function' || typeof mr2AddSin !== 'function') return; const day = estDay(), now = now_();
  for (const [p, q] of [[a, b], [b, a]]) { if (!S.players[p.id]) continue; const kp = estOwner(p), M = mrOf(kp), kq = S.players[q.id] ? estOwner(q) : 'npc:' + q.id; if (!M || M.partner === kq || (M.kind === 'npc' && q.court === 'spouse' && q.mrKey === kp)) continue;
    p._affSin = p._affSin || {}; if (p._affSin[kq] === day) continue;
    const bi = WORLD.bld[tileAt(p.x, p.y)], W = Object.values(S.npcs).filter(n => n !== q && !n.dead && !n.downed && !n.sleeping && n.id !== 'af3_lover' && (n.fl || 0) === (p.fl || 0) && dist(n.x, n.y, p.x, p.y) <= AF3.witR && ((bi >= 0 && WORLD.bld[tileAt(n.x, n.y)] === bi) || sightClear(n.x, n.y, p.x, p.y))).sort((x, y) => dist(x.x, x.y, p.x, p.y) - dist(y.x, y.y, p.x, p.y)).slice(0, 3);
    if (!W.length) continue; p._affSin[kq] = day;
    const s = mr2AddSin(kp, 'affection', p.name + ', cônjuge de ' + mr2SpouseN(M) + ', foi visto aos beijos e abraços com ' + q.name + '.', null);
    for (const n of W) { const type = af3WType(n, M), d = { crim: AF3.crimDelay, rival: AF3.rivalDelay, broker: AF3.sellDelay, gossip: AF3.sellDelay }[type], noticed = dist(n.x, n.y, p.x, p.y) <= AF3.noticeR;
      af3Wit().push({ o: kp, sin: s.id, pid: p.id, n: n.id, nn: n.name, type, t: now, due: now + af3R(d[0], d[1]), state: 'pend', noticed, sell: type === 'gossip' && Math.random() < AF3.sellP });
      empSay(n, AF3_SEEN[Math.floor(Math.random() * AF3_SEEN.length)]); if (type === 'gossip' && typeof memAdd === 'function') memAdd(n, p, 'affair');
      if (noticed) tell(p, '👀 ' + n.name.split(',')[0] + ' viu vocês. Dá para ir atrás e subornar ou ameaçar.'); } } }; Nae.gancho('affSin', 'afeto.affSin-afeto3', function (next, ...a) { return W.apply(this, a); }, 8700); }
function af3Reveal(w, how) { const s = mr2SinOf(w.o, w.sin); for (const x of af3Wit()) if (x.o === w.o && x.sin === w.sin) x.state = 'done'; if (s && !s.rev) mr2Reveal(w.o, s, how); }
function af3WitTick(now) { const L = af3Wit(), d = estDay();
  for (const w of L) { if (w.state !== 'pend') continue; const n = S.npcs[w.n], s = mr2SinOf(w.o, w.sin); if (!s || s.rev) { w.state = 'done'; continue; } const p = Object.values(S.players).find(q => estOwner(q) === w.o);
    if (p && n && !w.noticed && (p.fl || 0) === (n.fl || 0) && dist(p.x, p.y, n.x, n.y) <= AF3.noticeR && Math.random() < 0.3) { w.noticed = 1; tell(p, '👀 Você percebe que ' + w.nn.split(',')[0] + ' te olha de um jeito… sabe o que viu.'); }
    if (p && n && w.noticed && (p.fl || 0) === (n.fl || 0) && dist(p.x, p.y, n.x, n.y) <= AF3.askR && now > (w.askT || 0)) { w.askT = now + 60000; Net.toOne(p.id, { t: 'afwit', n: w.n, name: w.nn }); }
    if (now < w.due) continue;
    if (w.type === 'crim') { if (!p) continue; const amt = 80 + Math.floor(Math.random() * 60); p.mr2Bm = { npc: w.n, o: w.o, id: w.sin, amt, until: now + 60000 }; w.state = 'bm'; Net.toOne(p.id, { t: 'mr2bm', name: w.nn, t2: s.t, amt, src: 'p' }); continue; }
    if (w.type === 'rival') { const hid = n && n.house; if (hid && !s.hk.includes(hid)) s.hk.push(hid); w.state = 'done'; if (Math.random() < 0.4) af3Reveal(w, 'gente da ' + ((HOUSE_BY[hid] || {}).n || 'outra casa') + ' contou'); else if (p) tell(p, '⚠ Gente da ' + ((HOUSE_BY[hid] || {}).n || 'outra casa') + ' sabe o que você fez.'); continue; }
    if (w.type === 'broker' || w.sell) { (S.ysSins = S.ysSins || []).push({ o: w.o, id: w.sin }); w.state = 'done'; continue; }
    w.state = 'gos'; w.gd = d; }
  /* a fofoca corre: uma vez por dia, uma chance de chegar ao cônjuge */
  for (const w of L) { if (w.state !== 'gos' || w.gd === d) continue; w.gd = d; const others = L.filter(x => x.o === w.o && x.sin === w.sin && x.state === 'gos').length; if (Math.random() < AF3.revealP + 0.05 * others) af3Reveal(w, 'a fofoca da taverna chegou'); }
  S.af3W = L.filter(w => w.state !== 'done' || now - w.t < 3600000); }
/* chantagem de testemunha criminosa */
if (typeof mr2BmAnswer === 'function') { Nae.gancho('mr2BmAnswer', 'afeto.mr2BmAnswer-afeto3', function (next, q, m) { const B = q.mr2Bm; if (!B || !B.npc) return next(q, m); q.mr2Bm = null; const w = af3Wit().find(x => x.n === B.npc && x.o === B.o && x.sin === B.id);
  if (now_() <= B.until && m.pay && debit(estOwner(q), q, B.amt)) { sendStat(q); tell(q, 'Você pagou ' + B.amt + ' de ouro e ' + (w ? w.nn.split(',')[0] : 'a testemunha') + ' vai ficar calado.'); if (w) w.state = 'done'; estateSave(); return; }
  if (w) af3Reveal(w, (w.nn || 'a testemunha').split(',')[0] + ' contou'); estateSave(); }, 8700); }
/* comprar segredo da Ysolde: às vezes vem um pecado de jogador junto */
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'afeto.compra-na-ysolde', function (next, p, m) { const g0 = p.gold; const r = next(p, m);
  try { if (m && m.a === 'buy' && p.gold < g0 && S.ysSins && S.ysSins.length && Math.random() < 0.5) { const k = estOwner(p), i = S.ysSins.findIndex(x => x.o !== k && !mr2Known(k).some(y => y.o === x.o && y.id === x.id)); if (i >= 0) { const x = S.ysSins.splice(i, 1)[0], s = mr2SinOf(x.o, x.id); if (s && !s.rev) { mr2Known(k).push({ o: x.o, id: x.id }); mr2SendKnown(k); tell(p, 'A Ysolde, baixinho: “E mais esta, de graça: ' + s.t + '”'); } } } } catch (e) { } return r; }, 8700); }
/* subornar ou ameaçar a testemunha */
function af3WitMsg(p, m) { const w = af3Wit().find(x => x.n === m.n && x.o === estOwner(p) && (x.state === 'pend' || x.state === 'gos')), n = S.npcs[m.n]; if (!w || !n || naeLonge(p, dist(p.x, p.y, n.x, n.y) > 3, n)) return;
  if (m.opt === 'bribe') { const c = AF3.bribe + 50; if (!debit(estOwner(p), p, c)) { tell(p, 'O silêncio custa ' + c + ' de ouro.'); return; } sendStat(p); w.state = 'done'; empSay(n, 'Eu não vi nada.'); tell(p, 'Você pagou ' + c + ' de ouro. ' + w.nn.split(',')[0] + ' esqueceu o que viu.'); return; }
  if (m.opt === 'threat') { if (Math.random() < AF3.threat + Math.min(0.3, (p.lvl || 1) * 0.01)) { w.state = 'done'; empSay(n, 'T-tudo bem! Eu não vi nada!'); tell(p, w.nn.split(',')[0] + ' ficou com medo e vai calar a boca.'); } else { empSay(n, 'Ah, é assim? Pois todo mundo vai saber!'); af3Reveal(w, w.nn.split(',')[0] + ' contou, depois da ameaça'); } } }
if (typeof affMsg === 'function') { Nae.gancho('affMsg', 'afeto.affMsg-afeto3', function (next, p, m) { if (m && m.a === 'wit') return af3WitMsg(p, m); return next(p, m); }, 8700); }
if (typeof affTick === 'function') { Nae.gancho('affTick', 'afeto.casais-npc', function (next, now) { next(now); if (now - (S.af3Tk || 0) < 2000) return; S.af3Tk = now; try { af3TrystTick(now); af3WitTick(now); if (now - (S.af3Ck || 0) >= AF3.every) { S.af3Ck = now; af3CoupleTick(now); af3SpouseTick(now); } } catch (e) { console.warn('afeto3', e); } }, 8600); }

// ---------------- CLIENTE ----------------
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'afeto.progEvent-afeto3', function (next, m, now) {
  if (m.t === 'afwit') { const old = document.getElementById('af-wit'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'af-wit'; d.className = 'aff-box ask';
    d.innerHTML = '<div class="aff-h">👀 ' + escAff(m.name.split(',')[0]) + ' viu você com outra pessoa.</div><div class="aff-row"><button type="button" class="ok" data-o="bribe">Subornar (' + (AF3.bribe + 50) + ')</button><button type="button" data-o="threat">Ameaçar</button><button type="button" data-o="">Deixar</button></div><div class="aff-ft">Ameaçar pode dar errado: a testemunha conta tudo na hora.</div>';
    d.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o) Net.send({ t: 'aff', a: 'wit', n: m.n, opt: b.dataset.o }); d.remove(); }); document.body.appendChild(d); setTimeout(() => d.remove(), 20000); return true; }
  return next(m, now); }, 8700); }
/* NPC com NPC em pé: quem conduz desenha o par no meio dos dois */
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'afeto.drawHeroEntity-afeto3', function (next, ctx, e, sx, sy, now) { const A = e && e.isNpc && G._affNN && G._affNN[e.id];
  if (A && A.ctx === 'stand' && A.k !== 'hand' && R3.ok) { if (!A.lead) { e._spr = null; return; } const o = G.npcs[A.w]; if (o && o.rx != null) { const pa = tileW(e.rx, e.ry, 0), pb = tileW(o.rx, o.ry, 0), s = affPairSprite(A.k, e, o, pb.x < pa.x); if (s) { ctx.imageSmoothingEnabled = true; const mx = sx + (pb.x - pa.x) / 2, my = sy + (pb.y - pa.y) / 2; softDab(ctx, mx, my, 16, '#000000', 0.35); pblit(ctx, s, mx, my); e._spr = s; e._sx = mx; e._sy = my; e._drawT = now; return; } } }
  return next(ctx, e, sx, sy, now); }, 8700); }

// ############################################################
// ### antes js/afeto4.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  AFETO, lista 7 (pedido de 26/11)
//  · Colo em todos os lugares (sentados, cama com ele recostado, dentro d'água, na beira) e quem senta: no 💞 Afeto,
//    "Sentar no seu colo" e "Chamar para o meu colo" (com e sem beijo).
//  · Atração: o Apaixonado fica mais forte com o cônjuge, com a intimidade (gestos trocados ao longo dos dias), com o
//    cônjuge NPC de bom humor e com nobres de casas que gostam de você.
//  · Conversas na cama: o cônjuge NPC conta notícias e segredos da casa; a moça da Casa de Veludo conta segredos dos
//    clientes; dois jogadores conversam e descansam melhor.
//  · Casa de Veludo: no colo ela ergue a taça, se anima com a música ou mexe no cabelo dele; até 3 moças na mesa; bandeja
//    de garrafas trazida pela Jade (150, 15 min: elas bebem em copos, ficam e atraem mais; às vezes levantam e dançam).
// ============================================================
const AF4 = { str: [0.1, 0.55, 2.7, 0.3], wrap: [-1.1, 1.0, 2.3, 0], lookR: 1.8, lookMax: 0.6, lookSign: 1, wallDir: 1, wallHips: 0.3, wallHugStand: 0, tray: 150, trayMs: 900000, girls: 3, nextGirl: [60000, 120000], nextGirlTray: [20000, 40000], danceMs: 12000, talkMs: 45000, bedRest: 180000 };
const AF4_LAP = { Lap: ['Chamar para o meu colo', 'quer que você sente no colo', '😊'], LapK: ['Beijo no meu colo', 'quer que você sente no colo para um beijo', '💋', 6500], LapMe: ['Sentar no seu colo', 'quer sentar no seu colo', '😊'], LapMeK: ['Beijo no seu colo', 'quer sentar no seu colo para um beijo', '💋', 6500] };
for (const [pre, ctx] of [['s', 'seat'], ['w', 'water'], ['e', 'edge'], ['b', 'bed']]) for (const suf in AF4_LAP) { const k = pre + suf, [n, a, i, d] = AF4_LAP[suf]; AF2.K[k] = [ctx, n, a, i, d]; AFX.n[k] = n; AFX.ask[k] = a; AFX.i[k] = i; if (d) AFX.dur[k] = d; if (!AFF_KS.includes(k)) AFF_KS.push(k); const L = AFF_CTX[ctx]; if (L && !L.includes(k)) L.push(k); }
AFX.sin.push('sLapK', 'sLapMeK', 'wLapK', 'wLapMeK', 'eLapK', 'eLapMeK', 'bLapK', 'bLapMeK', 'sLap', 'sLapMe', 'bLap', 'bLapMe');

// ---------------- SERVIDOR ----------------
/* atração: força do Apaixonado e intimidade com cada pessoa */
function af4Key(q) { return S.players[q.id] ? 'p:' + estOwner(q) : 'n:' + q.id; }
function af4Strength(p, q) { let m = 1; const key = estOwner(p), M = typeof mrOf === 'function' ? mrOf(key) : null;
  if (M && ((M.partner && S.players[q.id] && M.partner === estOwner(q)) || (M.kind === 'npc' && q.court === 'spouse' && q.mrKey === key))) { m += 0.5; if (M.kind === 'npc' && (M.mood ?? 70) >= 70) m += 0.25; }
  const I = (p.feats = p.feats || {}).intim || (p.feats.intim = {}), n = I[af4Key(q)] || 0; m += Math.min(0.5, n * 0.05);
  if (q.house && typeof hRec === 'function') { const F = (hRec().favor[key] || {})[q.house] || 0; if (F >= 30) m += 0.25; }
  return Math.min(2.5, m); }
if (typeof affStart === 'function') { Nae.gancho('affStart', 'afeto.affStart-afeto4', function (next, a, b, k) { next(a, b, k); if (!a.aff || a.aff.w !== b.id) return; const now = now_();
  for (const [p, q] of [[a, b], [b, a]]) { if (!S.players[p.id]) continue; const I = (p.feats = p.feats || {}).intim || (p.feats.intim = {}), kk = af4Key(q); I[kk] = Math.min(99, (I[kk] || 0) + 1);
    const m = af4Strength(p, q); if (!(p.loveM >= m && buffOn(p, 'love'))) { p.loveM = m; if (m >= 1.5) tell(p, '💞 Apaixonado ' + (m >= 2 ? 'de verdade' : 'forte') + ' (×' + m.toFixed(2) + '): a atração entre vocês deixa o bônus maior.'); } } }, 8900); }
/* conversas na cama */
function af4BedTick(now) { for (const p of Object.values(S.players)) { const A = p.aff; if (!A || A.ctx !== 'bed' || p.sleep == null) { p._af4Bed = 0; continue; } if (!p._af4Bed) { p._af4Bed = now; continue; } if (now - p._af4Bed < AF4.talkMs) continue; p._af4Bed = now;
  const q = S.players[A.w] || S.npcs[A.w]; if (!q) continue; const key = estOwner(p), M = typeof mrOf === 'function' ? mrOf(key) : null;
  if (!S.players[q.id] && q.court === 'spouse' && M && M.kind === 'npc') { const hid = mr2SpHid(M), H = typeof hRec === 'function' ? hRec() : null, news = H && H.news ? H.news.find(x => typeof x === 'string' ? x.includes((HOUSE_BY[hid] || {}).n || '##') : (x.t || '').includes((HOUSE_BY[hid] || {}).n || '##')) || H.news[0] : null, nt = news ? (typeof news === 'string' ? news : news.t) : null;
    if (nt) tell(p, '💬 ' + q.name + ', baixinho: “' + nt + '”'); if (hid && hid !== 'crown' && Math.random() < 0.25 && typeof secGive === 'function') { const k = ['plan', 'gold', 'power', 'rel'][Math.floor(Math.random() * 4)]; secGive(p, hid, k, q.name + ' contou na cama'); tell(p, '🤫 ' + q.name + ' te contou um segredo da própria casa (' + (SEC_KN[k] || k) + ').'); } continue; }
  if (!S.players[q.id] && /^vl_/.test(q.id)) { p._af4VlSec = p._af4VlSec || {}; const vk = (p.vlVisit && p.vlVisit.until) || 0; if (p._af4VlSec[q.id] === vk) { tell(p, '💬 ' + q.name + ' ri baixinho e conta das manias dos clientes, sem dizer nomes.'); continue; } p._af4VlSec[q.id] = vk;
    if (typeof secRandom === 'function' && Math.random() < 0.6) { const vis = HOUSES.filter(h => typeof velVisiting === 'function' && velVisiting(h.id)), pick = secRandom(p, vis.length ? [vis[0].id, 'visit'] : null); if (pick) { secGive(p, pick[0], pick[1], q.name + ' contou no travesseiro'); tell(p, '🤫 ' + q.name + ', no travesseiro, conta um segredo de um cliente da casa.'); continue; } }
    tell(p, '💬 ' + q.name + ' fala da noite e dos lordes que passaram por aqui, mas guarda os nomes para si.'); continue; }
  if (S.players[q.id]) { near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'talk', txt: '💬', ms: 2600 }); p.buffs.rested = Math.max(p.buffs.rested || 0, now) + AF4.bedRest / 3; if (p.buffs.rested > now + AF4.bedRest * 5) p.buffs.rested = now + AF4.bedRest * 5; tell(p, '💬 Vocês conversam baixinho na cama: Bem descansado por mais tempo.'); sendStat(p); } } }
/* Casa de Veludo: até 3 moças, bandeja da Jade, dança e "mais uma rodada" */
function af4Tray(p) { return S.vlTray && S.vlTray[p.id] && now_() < S.vlTray[p.id].until ? S.vlTray[p.id] : null; }
function af4Girls(p) { return Object.keys(S.vlTable || {}).filter(g => S.vlTable[g].who === p.id); }
function af4VlTick(now) { if (!S.vlTable) return; const b = typeof velB === 'function' && velB('velvet'); if (!b) return;
  for (const g in S.vlTable) { const T = S.vlTable[g], n = S.npcs[g], p = S.players[T.who]; if (!n || !p) continue; const tr = af4Tray(p);
    if (tr) T.until = Math.max(T.until, tr.until);   /* com a bandeja ninguém pede bebida */
    if (p.aff && p.aff.w === g && /Lap/.test(p.aff.k) && now > (T.rodada || 0)) { T.rodada = now + 20000 + Math.random() * 15000; if (Math.random() < 0.45) empSay(n, ['Mais uma rodada!', 'Saúde, querido!', 'Ai, essa música!', 'Garçom! Mais vinho!'][Math.floor(Math.random() * 4)]); }
    if (!(p.aff && p.aff.w === g)) { if (tr && !T.dance && now > (T.danceT || 0) && Math.random() < 0.12) { T.dance = now + AF4.danceMs; T.danceT = now + 40000; empSay(n, ['Vem dançar comigo!', 'Essa é a minha música!', 'Olha só!'][Math.floor(Math.random() * 3)]); }
      if (T.dance && now < T.dance) { if (now > (T.danceA || 0)) { T.danceA = now + 3000; near(n.x, n.y, { t: 'anim', w: 'n', id: g, a: 'dance', ms: 3200 }); } } else T.dance = 0;
      if (tr && !T.dance && now > (T.sipT || 0)) { T.sipT = now + 22000 + Math.random() * 15000; near(n.x, n.y, { t: 'anim', w: 'n', id: g, a: 'cheer', ms: 1400 }); if (Math.random() < 0.4) near(n.x, n.y, { t: 'anim', w: 'n', id: g, a: 'talk', txt: '🍷 Saúde!', ms: 1500 }); } } }
  /* a Jade leva a bandeja */
  const R = S.vlTrayRun, j = S.npcs.vl_jade; if (R && j) { const p = S.players[R.who]; if (!p) { S.vlTrayRun = null; } else { const dt = Math.min(0.5, (now - (R.t || now)) / 1000); R.t = now; R.i = vl4Move(j, R.pts, R.i, dt);
    if (R.i >= R.pts.length) { if (!R.back) { S.vlTray = S.vlTray || {}; S.vlTray[p.id] = { until: now + AF4.trayMs, at: [j.x, j.y] }; near(j.x, j.y, { t: 'pzfx', k: 'tray', x: R.at[0], y: R.at[1], ms: AF4.trayMs }); near(j.x, j.y, { t: 'skt', id: 'vl_jade', on: 0 }); empSay(j, 'Uma bandeja para a mesa! Bebam devagar, meninas.'); tell(p, '🍾 A bandeja chegou: 15 minutos de bebida na mesa. As moças ficam, bebem e atraem mais companhia.'); R.back = 1; R.pts = R.pts.slice().reverse(); R.i = 0; }
      else { S.vlTrayRun = null; j.walking = false; } } } } }
/* a Jade anda pelo roteiro (a casa não a puxa de volta para o balcão) */
if (typeof vlPost === 'function') { Nae.gancho('vlPost', 'afeto.vlPost-afeto4', function (next, T) { if (typeof S !== 'undefined' && S.npcs) { const n = S.npcs[T.id];
  if (T.id === 'vl_jade' && S.vlTrayRun && n) return { at: vl4Loc(n.x, n.y), fl: 0, sit: 0, dir: n.dir || 0 };
  const Tb = S.vlTable && S.vlTable[T.id]; if (Tb && Tb.dance && Date.now() < Tb.dance && Tb.seat != null && WORLD.seats[Tb.seat]) { const s = WORLD.seats[Tb.seat], [u, v] = vl4Loc(s.x, s.y), cu = 6.5, cv = 6; const du = cu - u, dv = cv - v, d = Math.hypot(du, dv) || 1; return { at: [u + du / d * 0.9, v + dv / d * 0.9], fl: 0, sit: 0, dir: s.dir }; } }
  return next(T); }, 8900); }
/* mais de uma moça: a próxima vem depois de um tempo (mais rápido com a bandeja) — o limite fica no laço de ofertas (veludo4.js) */
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'afeto.bebida-e-bandeja', function (next, p, m) { const now = Date.now();
  if (m && m.a === 'drink' && m.ok) { const before = af4Girls(p).length; const r = next(p, m); const after = af4Girls(p).length; if (after > before) { const tr = af4Tray(p), W = tr ? AF4.nextGirlTray : AF4.nextGirl; p._af4Next = now + W[0] + Math.random() * (W[1] - W[0]); } return r; }
  if (m && m.a === 'tray') { const s = typeof vl4BoothSeat === 'function' ? vl4BoothSeat(p) : null; if (!s || !p.sit || !(typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))) { tell(p, 'Peça a bandeja sentado no seu reservado.'); return; } if (af4Tray(p) || S.vlTrayRun) { tell(p, 'A bandeja já está a caminho (ou na mesa).'); return; }
    const j = S.npcs.vl_jade; if (!j) { tell(p, 'A Jade não está no balcão agora.'); return; } if (!debit(estOwner(p), p, AF4.tray)) { tell(p, 'A bandeja custa ' + AF4.tray + ' de ouro.'); return; } sendStat(p);
    const b = velB('velvet'), [su, sv] = vl4Loc(s.x, s.y), tu = su + (6.5 - su) * 0.18, tv = sv + (6 - sv) * 0.18, [ax, ay] = localToWorld(b, tu, tv), [ju, jv] = vl4Loc(j.x, j.y);
    S.vlTrayRun = { who: p.id, at: [ax, ay], pts: [localToWorld(b, ju, Math.max(jv, 2.2)), localToWorld(b, 6.5, Math.max(jv, 2.2)), localToWorld(b, 6.5, tv), [ax, ay]], i: 0, t: now }; near(j.x, j.y, { t: 'skt', id: 'vl_jade', on: 1, k: 'velvet' }); empSay(j, 'Uma bandeja saindo para o reservado!'); tell(p, '🍾 Você pediu uma bandeja com várias garrafas (' + AF4.tray + '). A Jade já vem trazendo.'); p._af4Next = 0; return; }
  return next(p, m); }, 8900); }
/* o reservado avisa o cliente (para mostrar o botão da bandeja) */
function af4BoothTick() { for (const p of Object.values(S.players)) { const s = p.sit && typeof vl4BoothSeat === 'function' ? vl4BoothSeat(p) : null, on = !!(s && (typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))); if (on !== !!p._af4Booth) { p._af4Booth = on; Net.toOne(p.id, { t: 'vlbooth', on: on ? 1 : 0, tray: AF4.tray }); } } }
if (typeof affTick === 'function') { Nae.gancho('affTick', 'afeto.cama-e-mesas', function (next, now) { next(now); if (now - (S.af4T || 0) < 1000) return; S.af4T = now; try { af4BedTick(now); af4VlTick(now); af4BoothTick(); } catch (e) { console.warn('afeto4', e); } }, 8800); }

// ---------------- CLIENTE ----------------
/* colo em cada lugar: base de quem fica embaixo e quem senta */
function affLapCtx(k, c, e, o, RA, RB, dA, rel, A) { const me = /LapMe/.test(k), kiss = /K$/.test(k), lk = kiss ? 'sLapK' : 'sLap', base = me ? RB : RA, rider = me ? RA : RB, eb = me ? o : e, er = me ? e : o, V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (c === 'seat') { affPose(base, eb, { sit: 'c', dir: dA }); affPose(rider, er, { sit: 'c', dir: dA }); affPut(base, dA, 0, 0); }
  else if (c === 'water') { affPose(base, eb, { sit: 'g', tub: 1, dir: 2 }); affPose(rider, er, { sit: 'g', tub: 1, dir: 2 }); affPut(base, 2, 0, 0, true); }
  else if (c === 'edge') { affPose(base, eb, { sit: 'c', edge: 1, dir: dA }); affPose(rider, er, { sit: 'c', edge: 1, dir: dA }); affPut(base, dA, 0, 0); }
  else { affPose(base, eb, { sit: 'g', dir: dA }); affPose(rider, er, { sit: 'c', dir: dA }); const y = affYaw(dA), f = V(Math.sin(y), 0, Math.cos(y)); affPut(base, dA, -f.x * 0.32, -f.z * 0.32, true); base.spine.rotation.x = -0.12; affStraddle(base, rider, kiss); return; }   /* na cama: ele recostado na cabeceira, ela por cima, de frente */
  affLap(base, rider, lk, A && A.fr || 0); }
/* cavaleira: de frente para ele, sentada sobre o quadril/coxas, um joelho de cada lado; no beijo se inclina para ele */
function affStraddle(base, rider, kiss) { const V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0)), yb = base.root.rotation.y;
  const hb = W(base.hips), kn = W(base.LA.kn).add(W(base.LB.kn)).multiplyScalar(0.5), seat = hb.clone().lerp(kn, 0.3); seat.y = Math.max(W(base.LA.hp).y, W(base.LB.hp).y) + 0.12;
  rider.root.rotation.set(0, yb + Math.PI, 0); rider.root.position.set(0, 0, 0); rider.root.updateMatrixWorld(true); const hr = W(rider.hips); rider.root.position.set(seat.x - hr.x, seat.y - hr.y, seat.z - hr.z); rider.root.updateMatrixWorld(true);
  for (const [L, s] of [[rider.LA, -1], [rider.LB, 1]]) { L.hp.rotation.set(AF4.str[0], s * AF4.str[3], s * AF4.str[1]); L.kn.rotation.x = AF4.str[2]; if (L.ft) L.ft.rotation.x = 0.5; }   /* coxas abertas para os lados dele, joelhos dobrados, canelas para trás apoiadas na cama */
  rider.spine.rotation.set(kiss ? 0.25 : 0.05, 0, 0); rider.chest.rotation.set(kiss ? 0.2 : 0.02, 0, 0);
  const ha = W(base.head); if (kiss) { for (let r = 0; r < 4; r++) { const mid = affMouth(base).add(affMouth(rider)).multiplyScalar(0.5); lookAtP(base, affMouth(rider), 0.2); lookAtP(rider, affMouth(base), -0.25); affBend(base, affMouth, mid, [[-0.2, 0.3], [-0.2, 0.2], [-0.3, 0.3], [-0.15, 0.35], [-0.3, 0.3]]); affBend(rider, affMouth, mid, [[0, 0.6], [-0.15, 0.15], [-0.3, 0.3], [-0.2, 0.4], [-0.35, 0.35]]); } }
  else lookAtP(rider, ha, 0.15);
  for (const arm of ['A', 'B']) ikArm(rider, arm, affWP(base[arm === 'A' ? 'B' : 'A'].clav || base.chest, 0, 0.1, -0.05), [1.5, -0.6, 0.2, 1.3]);   /* braços no pescoço/ombros dele */
  ikArm(base, 'A', affWP(rider.spine, 0.1, 0.05, -0.13), [0.9, -0.6, 0, 1.3]); ikArm(base, 'B', affWP(rider.spine, -0.1, 0.05, -0.13), [0.9, -0.6, 0, 1.3]); }   /* ele segura a cintura dela */
/* piscina: ele de costas na parede de dentro, braços apoiados na borda; ela de frente, flutuando, braços no pescoço e pernas na cintura dele */
function affPoolWall(RA, RB, k, A, e, o, dA) { const V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0)), dir = AF4.wallDir;
  affPose(RA, e, { dir }); affPose(RB, o, { dir }); affPut(RA, dir, 0, 0); const ya = RA.root.rotation.y, fw = V(Math.sin(ya), 0, Math.cos(ya)), rt = V(Math.cos(ya), 0, -Math.sin(ya));
  /* braços dele na borda, atrás dos ombros */
  for (const [arm, s] of [['A', -1], ['B', 1]]) { const sh = W(RA[arm].sh); ikArm(RA, arm, sh.clone().add(fw.clone().multiplyScalar(-0.28)).add(rt.clone().multiplyScalar(s * 0.12)).add(V(0, 0.02, 0)), [-0.4, -1.0, 0, 1.6]); }
  if (k === 'wBelly' || k === 'wHug' && AF4.wallHugStand) { /* abraço: ela em pé, colada */ RB.root.rotation.set(0, ya + Math.PI, 0); RB.root.position.set(0, 0, 0); RB.root.updateMatrixWorld(true); const f0 = W(RA.hips).add(fw.clone().multiplyScalar(0.24)), h0 = W(RB.hips); RB.root.position.set(f0.x - h0.x, f0.y - h0.y - 0.02, f0.z - h0.z); RB.root.updateMatrixWorld(true); }
  else { /* pernas na cintura */ RB.root.rotation.set(0, ya + Math.PI, 0); RB.root.position.set(0, 0, 0); RB.root.updateMatrixWorld(true); const f0 = W(RA.hips).add(fw.clone().multiplyScalar(0.2)).add(V(0, 0.1, 0)), h0 = W(RB.hips); RB.root.position.set(f0.x - h0.x, f0.y - h0.y, f0.z - h0.z); RB.root.updateMatrixWorld(true);
    for (const [L, s] of [[RB.LA, -1], [RB.LB, 1]]) { L.hp.rotation.set(AF4.wrap[0], s * AF4.wrap[3], s * AF4.wrap[1]); L.kn.rotation.x = AF4.wrap[2]; } }
  if (k === 'wKiss') { for (let r = 0; r < 4; r++) { const mid = affMouth(RA).add(affMouth(RB)).multiplyScalar(0.5); lookAtP(RA, affMouth(RB), 0.3); lookAtP(RB, affMouth(RA), -0.3); affBend(RA, affMouth, mid, [[-0.2, 0.25], [-0.15, 0.15], [-0.3, 0.3], [-0.2, 0.35], [-0.3, 0.3]]); affBend(RB, affMouth, mid, [[-0.1, 0.4], [-0.15, 0.15], [-0.3, 0.3], [-0.2, 0.4], [-0.35, 0.35]]); } }
  else { const cl = RA.B.clav || RA.chest; affBend(RB, R => R.head.localToWorld(V(-0.06, 0, 0.05)), affWP(cl, 0, 0.12, 0.03), [[-0.1, 0.35], [-0.15, 0.15], [-0.3, 0.3], [-0.15, 0.25], [-0.2, 0.2]]); lookAtP(RA, W(RB.head), 0.15); }
  for (const arm of ['A', 'B']) ikArm(RB, arm, affWP(RA[arm === 'A' ? 'B' : 'A'].clav || RA.chest, 0, 0.1, -0.06), [1.5, -0.6, 0.2, 1.3]);   /* braços no pescoço dele */
  if (k === 'wBelly') affCaress(RB, RA, A && A.fr || 0);
  /* a água fica no peito: os dois descem até o quadril dele ficar na altura de quem está sentado no fundo */
  const drop = W(RA.hips).y - AF4.wallHips; for (const R of [RA, RB]) { R.root.position.y -= drop; R.root.updateMatrixWorld(true); } }
/* braço dela no colo: erguer a taça, animada com a música, mexer no cabelo dele */
function affLapArm(RA, RB, arm, fr, k) { if (k !== 'sLap' || !(fr >= 4)) { if (RB._cup) RB._cup.visible = false; return false; } const v = Math.floor(fr / 4) % 4, f = fr % 4, W = j => j.getWorldPosition(new THREE.Vector3()), V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (!RB._cup) { const g = new THREE.Group(), gl = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 }), wine = new THREE.MeshStandardMaterial({ color: 0x7a1424, roughness: 0.3 }); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.06, 10), gl); bowl.position.y = 0.06; g.add(bowl); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.035, 10), wine); w.position.y = 0.05; g.add(w); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), gl); st.position.y = 0.015; g.add(st); RB[arm].hand.add(g); RB._cup = g; RB._cupArm = arm; }
  if (RB._cupArm !== arm) { RB[arm].hand.add(RB._cup); RB._cupArm = arm; } RB._cup.visible = v === 1;
  const hb = W(RB.head), ha = W(RA.head);
  if (v === 1) { ikArm(RB, arm, hb.clone().add(V(0, 0.16 + 0.03 * Math.sin(f * Math.PI / 2), 0)).add(affWP(RB.chest, 0, 0, 0.12).sub(W(RB.chest)).multiplyScalar(1.4)), [2.2, -0.3, 0, 0.6]); return true; }   /* ergue a taça: "mais uma rodada!" */
  if (v === 2) { const sw = [0, 0.08, 0, -0.08][f]; ikArm(RB, arm, hb.clone().add(V(0, 0.08, 0)).add(affWP(RB.chest, 0.18 + sw, 0, 0.1).sub(W(RB.chest))), [1.8, 0.4, 0, 0.9]); return true; }   /* animada, balançando com a música */
  if (v === 3) { ikArm(RB, arm, ha.clone().lerp(hb, 0.25).add(V(0, 0.07 + 0.015 * f, 0)), [1.4, -0.6, 0, 1.4]); return true; }   /* mexe no cabelo dele */
  return false; }
/* quadros do colo (para o braço dela se mexer) */
if (typeof AFF_CARESS !== 'undefined') { Nae.gancho('affPairSprite2', 'afeto.affPairSprite2-afeto4', function (next, e, o, A) { if (A && A.k === 'sLap' && o && o.isNpc) { const t = performance.now(), fr = (Math.floor(t / 7000) % 4) * 4 + Math.floor(t / 600) % 4; A = Object.assign({}, A, { _lapfr: fr }); }   /* a moça no colo: de vez em quando o braço se mexe */
  return next(e, o, A); }, 8900); }
/* o botão da bandeja, sentado no seu reservado */
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'afeto.progEvent-afeto4', function (next, m, now) {
  if (m.t === 'vlbooth') { let b = document.getElementById('vl-tray'); if (!m.on) { if (b) b.remove(); return true; } if (!b) { b = document.createElement('button'); b.id = 'vl-tray'; b.className = 'vl-tray'; b.textContent = '🍾 Pedir uma bandeja (' + m.tray + ')'; b.onclick = () => Net.send({ t: 'vel', a: 'tray' }); document.body.appendChild(b); } return true; }
  return next(m, now); }, 8900); }
if (typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = '.vl-tray{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:55;padding:8px 14px;border-radius:10px;border:1px solid rgba(220,140,160,.6);background:rgba(40,14,20,.9);color:#f3e4d0;font:14px Georgia,serif;cursor:pointer}.vl-tray:hover{background:rgba(110,30,50,.95)}'; document.head.appendChild(st); }

/* sentados giram o tronco e a cabeça para quem está perto (menos cara de boneco) */
function af4LookTw(e) { const d = (e.dir || 0) * Math.PI / 4, sx = Math.sin(d), sy = Math.cos(d), fx = sy + sx / 2, fy = sy - sx / 2; let best = null, bd = AF4.lookR;
  for (const L of [G.players, G.npcs]) for (const id in L) { const o = L[id]; if (o === e || !o || o.rx == null || o.visible === false || (o.fl || 0) !== (e.fl || 0)) continue; const dd = Math.hypot(o.rx - e.rx, o.ry - e.ry); if (dd < 0.2 || dd > bd) continue; bd = dd; best = o; }
  if (!best) return 0; const dx = best.rx - e.rx, dy = best.ry - e.ry, ang = Math.atan2(fx * dy - fy * dx, fx * dx + fy * dy); if (Math.abs(ang) > 2.4) return 0; return Math.round(Math.max(-AF4.lookMax, Math.min(AF4.lookMax, ang * 0.5)) / 0.15) * 0.15; }
if (typeof heroPoseFor === 'function') { Nae.gancho('heroPoseFor', 'afeto.heroPoseFor-afeto4', function (next, e, now) { const P = next(e, now); if (e && P.sit && !P.act && !e.aff && e.rx != null && typeof G !== 'undefined') { const t = af4LookTw(e); if (t) P.lkT = t * AF4.lookSign; } return P; }, 8900); }
if (typeof buildPose === 'function') { Nae.gancho('buildPose', 'afeto.buildPose-afeto4', function (next, cls, P) { const Q = next(cls, P); if (P && P.lkT) { Q.tw = (Q.tw || 0) + P.lkT; Q.hw = (Q.hw || 0) + P.lkT * 1.3; } return Q; }, 8900); }
if (typeof pose3Key === 'function') { Nae.gancho('pose3Key', 'afeto.pose3Key-afeto4', function (next, P) { return next(P) + (P && P.lkT ? '|lk' + P.lkT.toFixed(2) : ''); }, 8900); }

// ############################################################
// ### antes js/afeto5.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
/* Lista 9: poses novas de afeto (geradas do protótipo nae-ferramentas/scratchpad/proto_poses.js) e a cama a quatro no jogo */
/* PROTÓTIPO das poses de afeto da lista 9 (só no roteiro de fotos). Usa as juntas e a IK do js/afeto.js e as ferramentas do js/afeto2.js
   (affPose, affLie, affBend, ikArm, lookAtP, rigExtra). Cada cena recebe o herói H e as moças G e devolve os bonecos para fotografar. */
(function () {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0)), WP = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V(x, y, z)); };
  const near = (R, P) => W(R.A.sh).distanceTo(P) < W(R.B.sh).distanceTo(P) ? 'A' : 'B';
  const mouth = R => { R.root.updateMatrixWorld(true); return R.head.localToWorld(V(0, -0.05, 0.1)); };
  const lie = (R, e, yaw, roll, x, z) => { affPose(R, e, { down: true, bed: 1, dir: 2 }); affLie(R, yaw, roll, x, z); };
  const faceTo = (R, e, yaw, x, z, tx, tz) => { let best = 1.3, bv = -9; for (const r of [1.3, -1.3]) { lie(R, e, yaw, r, x, z); const hp = W(R.head), f = WP(R.head, 0, 0, 1).sub(hp); const v = f.x * (tx - x) + f.z * (tz - z); if (v > bv) { bv = v; best = r; } } lie(R, e, yaw, best, x, z); return best; };
  const leg = (R, side, hip, knee, abd) => { const L = side === 'A' ? R.LA : R.LB; L.hp.rotation.x = -hip; L.kn.rotation.x = knee; if (abd != null) L.hp.rotation.z = abd; };
  const topLeg = (R, P) => W(R.LA.hp).distanceTo(P) < W(R.LB.hp).distanceTo(P) ? 'A' : 'B';
  const lowArm = R => W(R.A.sh).y < W(R.B.sh).y ? 'A' : 'B', highArm = R => lowArm(R) === 'A' ? 'B' : 'A';
  const tuck = R => ikArm(R, lowArm(R), WP(R.head, 0, -0.1, 0.16), [1.7, -0.2, 0, 2.1]);   /* braço de baixo dobrado na frente do rosto, como travesseiro */
  const side = (R, P, hip = 0.7, knee = 1.0) => { const tl = topLeg(R, P); leg(R, tl, hip, knee); leg(R, tl === 'A' ? 'B' : 'A', 0.25, 0.45); };
  const LB = [[-0.25, 0.6], [-0.45, 0.45], [-0.6, 0.6], [-0.3, 0.6], [-0.5, 0.5]];
  const headTo = (R, pt, lim) => affBend(R, Rr => Rr.head.localToWorld(V(0, 0.02, 0)), pt, lim || LB);
  const kiss = (A, B, n = 4) => { for (let r = 0; r < n; r++) { const mA = mouth(A), mB = mouth(B), mid = mA.clone().add(mB).multiplyScalar(0.5), dA = mA.clone().sub(mB).normalize().multiplyScalar(0.02); lookAtP(A, mB, 0.5); lookAtP(B, mA, -0.5); affBend(A, mouth, mid.clone().add(dA), LB); affBend(B, mouth, mid.clone().sub(dA), LB); } };   /* rostos não se atravessam: as bocas param a 2 cm do meio, cabeças tombadas para lados opostos */
  const stand = (R, e, yaw, x, z, P) => { affPose(R, e, Object.assign({ dir: 2 }, P || {})); R.root.rotation.set(0, yaw, 0); R.root.position.set(x, 0, z); R.root.updateMatrixWorld(true); };
  /* de bruços aos pés da cama, de través, queixo nas mãos, uma perna para o alto (o usuário gostou desta) */
  const footProne = (R, e, x, z, look) => { affPose(R, e, { down: true, bed: 1, dir: 2 }); affLie(R, Math.PI / 2, Math.PI, x, z); affBend(R, Rr => Rr.head.localToWorld(V(0, 0, 0)), WP(R.chest, 0, 0.42, 0.12), [[-0.7, 0.1], [-0.2, 0.2], [-0.2, 0.2], [-0.6, 0.1], [-0.3, 0.3]]);
    ikArm(R, 'A', WP(R.head, -0.05, -0.12, 0.08), [2.0, -0.3, 0, 2.2]); ikArm(R, 'B', WP(R.head, 0.05, -0.12, 0.08), [2.0, -0.3, 0, 2.2]); leg(R, 'A', 0.0, 1.7); leg(R, 'B', 0.05, 0.9); if (look) lookAtP(R, look, 0); };
  const L = window.POSES = {};

  /* ===================== CAMA A QUATRO ===================== */
  L.bed4a = (H, G) => { const [A, B, C] = G;   /* aconchego: cabeça no ombro, cabeça no peito, e a de trás em conchinha com ela */
    lie(H.R, H.e, 0, 0, 0, 0); H.R.LA.kn.rotation.x = 0.12; H.R.LB.kn.rotation.x = 0.25;
    faceTo(A.R, A.e, 0, -0.42, 0.06, 0, 0.06); headTo(A.R, WP(H.R.A.clav || H.R.chest, 0, 0.09, 0.05)); tuck(A.R); ikArm(A.R, highArm(A.R), WP(H.R.chest, 0.03, 0, 0.15), [1.2, -0.3, 0, 1.0]); side(A.R, W(H.R.hips)); lookAtP(A.R, W(H.R.head), 0);
    faceTo(C.R, C.e, 0, 0.4, 0.2, 0, 0.2); headTo(C.R, WP(H.R.chest, 0.1, 0.02, 0.15)); tuck(C.R); ikArm(C.R, highArm(C.R), WP(H.R.chest, -0.12, -0.04, 0.15), [1.2, -0.3, 0, 1.0]); side(C.R, W(H.R.hips), 0.6, 0.9); lookAtP(C.R, W(H.R.head), 0);
    faceTo(B.R, B.e, 0, 0.78, 0.24, 0, 0.24); headTo(B.R, WP(C.R.head, 0, -0.02, -0.12)); tuck(B.R); ikArm(B.R, highArm(B.R), WP(C.R.chest, 0, 0, 0.16), [1.3, -0.2, 0, 0.8]); side(B.R, W(C.R.hips), 0.65, 1.0);
    ikArm(H.R, 'A', WP(A.R.spine, 0, 0.1, -0.14), [0.6, -1.2, 0, 1.0]); ikArm(H.R, 'B', WP(C.R.spine, 0, 0.12, -0.12), [0.6, -1.2, 0, 1.0]); lookAtP(H.R, W(C.R.head), 0);
    return [H.R, A.R, B.R, C.R]; };
  L.bed4b = (H, G) => { const [A, B, C] = G;   /* ele de lado beija A; C em conchinha atrás dele; B em conchinha atrás de C, a mão no cabelo dela */
    faceTo(H.R, H.e, 0, 0.02, 0.02, -1, 0.02); side(H.R, V(-1, 0.3, 0), 0.45, 0.7);
    faceTo(A.R, A.e, 0, -0.34, 0.0, 0.5, 0.0); side(A.R, W(H.R.hips), 0.55, 0.8); kiss(H.R, A.R); tuck(A.R); ikArm(A.R, highArm(A.R), WP(H.R.head, 0, -0.04, -0.08), [1.4, -0.5, 0, 1.3]); ikArm(H.R, highArm(H.R), WP(A.R.spine, 0, 0.06, -0.14), [1.0, -0.6, 0, 1.0]); tuck(H.R);
    faceTo(C.R, C.e, 0, 0.36, 0.05, -1, 0.05); headTo(C.R, WP(H.R.chest, 0, 0.1, -0.16)); ikArm(C.R, highArm(C.R), WP(H.R.spine, 0, 0.0, 0.14), [1.2, -0.3, 0, 0.6]); tuck(C.R); leg(C.R, 'A', 0.5, 0.8); leg(C.R, 'B', 0.5, 0.8);
    faceTo(B.R, B.e, 0, 0.7, 0.1, -1, 0.1); headTo(B.R, WP(C.R.head, 0, 0.0, -0.13)); ikArm(B.R, highArm(B.R), WP(C.R.head, 0, 0.08, -0.04), [1.6, -0.3, 0, 1.3]); tuck(B.R); leg(B.R, 'A', 0.5, 0.8); leg(B.R, 'B', 0.5, 0.8);
    return [H.R, A.R, B.R, C.R]; };
  L.bed4c = (H, G) => { const [A, B, C] = G;   /* A e C se beijam por cima dele; B de bruços aos pés, queixo nas mãos, perna para o alto, olhando */
    lie(H.R, H.e, 0, 0, 0, 0); H.R.LA.kn.rotation.x = 0.2;
    faceTo(A.R, A.e, 0, -0.36, 0.1, 0, 0.1); faceTo(C.R, C.e, 0, 0.36, 0.1, 0, 0.1); side(A.R, W(H.R.hips), 0.6, 0.9); side(C.R, W(H.R.hips), 0.6, 0.9);
    kiss(A.R, C.R, 5); ikArm(A.R, highArm(A.R), WP(C.R.head, 0, -0.04, -0.06), [1.5, -0.4, 0, 1.2]); ikArm(C.R, highArm(C.R), WP(H.R.chest, 0.02, 0.0, 0.15), [1.2, -0.3, 0, 1.0]); tuck(A.R); tuck(C.R);
    ikArm(H.R, 'A', WP(A.R.spine, 0, 0.1, -0.14), [0.6, -1.2, 0, 1.0]); ikArm(H.R, 'B', WP(C.R.spine, 0, 0.1, -0.14), [0.6, -1.2, 0, 1.0]); lookAtP(H.R, mouth(A.R).add(mouth(C.R)).multiplyScalar(0.5), 0);
    footProne(B.R, B.e, 0.05, 1.05, W(H.R.head)); return [H.R, A.R, B.R, C.R]; };
  L.bed4d = (H, G) => { const [A, B, C] = G;   /* ele com A (deitados de frente, beijo); ao lado, C e B abraçadas trocando carinho entre elas */
    faceTo(H.R, H.e, 0, -0.2, 0, -1, 0); faceTo(A.R, A.e, 0, -0.54, 0, 1, 0); kiss(H.R, A.R); tuck(H.R); tuck(A.R); side(H.R, W(A.R.hips), 0.5, 0.8); side(A.R, W(H.R.hips), 0.6, 0.9);
    ikArm(H.R, highArm(H.R), WP(A.R.spine, 0, 0.08, -0.14), [1.0, -0.6, 0, 1.0]); ikArm(A.R, highArm(A.R), WP(H.R.head, 0, -0.03, -0.08), [1.4, -0.5, 0, 1.3]);
    faceTo(C.R, C.e, 0, 0.36, 0.08, 1, 0.08); faceTo(B.R, B.e, 0, 0.72, 0.08, -1, 0.08); for (let r = 0; r < 2; r++) { headTo(C.R, WP(B.R.head, 0, -0.04, 0.09)); headTo(B.R, WP(C.R.head, 0, 0.0, 0.1)); }
    ikArm(C.R, highArm(C.R), WP(B.R.head, 0, 0.08, -0.03), [1.6, -0.3, 0, 1.3]); ikArm(B.R, highArm(B.R), WP(C.R.spine, 0, 0.1, -0.13), [1.0, -0.5, 0, 1.0]); tuck(C.R); tuck(B.R); side(C.R, W(B.R.hips), 0.5, 0.9); side(B.R, W(C.R.hips), 0.4, 0.7);
    return [H.R, A.R, B.R, C.R]; };

  /* ===================== DUAS DEITADAS ===================== */
  L.p2hug = (H, G) => { const [A, B] = G; faceTo(A.R, A.e, 0, -0.2, 0, 1, 0); faceTo(B.R, B.e, 0, 0.2, 0, -1, 0);
    for (let r = 0; r < 2; r++) { headTo(A.R, WP(B.R.head, 0, 0.0, 0.1)); headTo(B.R, WP(A.R.head, 0, -0.06, 0.08)); }
    ikArm(A.R, highArm(A.R), WP(B.R.spine, 0, 0.12, -0.14), [1.1, -0.5, 0, 1.0]); ikArm(B.R, highArm(B.R), WP(A.R.chest, 0, 0.05, -0.15), [1.1, -0.5, 0, 1.0]); tuck(A.R); tuck(B.R);
    leg(A.R, topLeg(A.R, W(B.R.hips)), 0.5, 0.9); leg(B.R, topLeg(B.R, W(A.R.hips)), 0.35, 0.6); return [A.R, B.R]; };
  L.p2kiss = (H, G) => { const [A, B] = G; faceTo(A.R, A.e, 0, -0.17, 0, 1, 0); faceTo(B.R, B.e, 0, 0.17, 0, -1, 0); kiss(A.R, B.R);
    ikArm(A.R, highArm(A.R), WP(B.R.head, 0, -0.05, -0.05), [1.5, -0.4, 0, 1.3]); ikArm(B.R, highArm(B.R), WP(A.R.spine, 0, 0.1, -0.12), [1.0, -0.5, 0, 1.0]); tuck(A.R); tuck(B.R); side(A.R, W(B.R.hips), 0.4, 0.7); side(B.R, W(A.R.hips), 0.4, 0.7); return [A.R, B.R]; };
  L.p2spoon = (H, G) => { const [A, B] = G; faceTo(B.R, B.e, 0, -0.05, 0, -1, 0); faceTo(A.R, A.e, 0, 0.27, 0.03, -1, 0.03);
    affBend(A.R, mouth, WP(B.R[highArm(B.R)].clav || B.R.chest, 0, 0.05, -0.02), LB); ikArm(A.R, highArm(A.R), WP(B.R.spine, 0, 0.05, 0.15), [1.2, -0.3, 0, 0.6]); tuck(A.R); tuck(B.R);
    for (const R of [A.R, B.R]) { leg(R, 'A', 0.55, 0.9); leg(R, 'B', 0.55, 0.9); } lookAtP(B.R, W(A.R.head), 0); return [A.R, B.R]; };
  L.p2chest = (H, G) => { const [A, B] = G; lie(A.R, A.e, 0, 0, -0.1, 0); faceTo(B.R, B.e, 0, 0.26, 0.18, -1, 0.18);
    headTo(B.R, WP(A.R.chest, 0.06, 0.04, 0.14)); ikArm(B.R, highArm(B.R), WP(A.R.chest, -0.1, -0.05, 0.14), [1.1, -0.3, 0, 1.0]); tuck(B.R); side(B.R, W(A.R.hips), 0.65, 1.0);
    ikArm(A.R, near(A.R, W(B.R.head)), WP(B.R.head, 0, 0.1, -0.02), [1.5, -0.8, 0, 1.4]); lookAtP(A.R, W(B.R.head), 0); A.R.LA.kn.rotation.x = 0.3; return [A.R, B.R]; };

  /* ===================== EM PÉ ===================== */
  L.sBack = (H, G) => { const [A] = G; stand(A.R, A.e, 0, 0, 0); stand(H.R, H.e, 0, 0, -0.22);
    rigExtra(H.R, { clavA: [0.1, 0.3], clavB: [0.1, 0.3] }); affBend(H.R, R => R.head.localToWorld(V(0, -0.08, 0.06)), WP(A.R.A.clav || A.R.chest, 0, 0.09, 0), [[-0.1, 0.5], [-0.3, 0.3], [-0.3, 0.3], [-0.1, 0.5], [-0.4, 0.4]]);
    ikArm(H.R, 'A', WP(A.R.spine, -0.02, 0.0, 0.15), [0.8, -0.3, 0, 1.2]); ikArm(H.R, 'B', WP(A.R.spine, 0.04, 0.06, 0.15), [0.8, -0.3, 0, 1.2]); ikArm(A.R, 'A', WP(H.R.A.hand, 0, 0.02, 0.03), [0.4, -0.2, 0, 1.2]); ikArm(A.R, 'B', WP(A.R.head, 0.02, -0.04, -0.12), [2.4, -0.4, 0, 2.0]);
    lookAtP(A.R, W(H.R.head), 0.3); A.R.head.rotation.z = -0.25; return [H.R, A.R]; };
  L.sForehead = (H, G) => { const [A] = G; stand(H.R, H.e, Math.PI / 2, -0.21, 0); stand(A.R, A.e, -Math.PI / 2, 0.21, 0);
    for (let r = 0; r < 3; r++) { const fa = WP(H.R.head, 0, 0.06, 0.1), fb = WP(A.R.head, 0, 0.06, 0.1), mid = fa.clone().add(fb).multiplyScalar(0.5); affBend(H.R, R => R.head.localToWorld(V(0, 0.06, 0.1)), mid, LB); affBend(A.R, R => R.head.localToWorld(V(0, 0.06, 0.1)), mid, LB); }
    ikArm(A.R, 'A', WP(H.R.head, -0.09, -0.04, 0.02), [1.4, -0.3, 0, 1.4]); ikArm(A.R, 'B', WP(H.R.head, 0.09, -0.04, 0.02), [1.4, -0.3, 0, 1.4]); ikArm(H.R, 'A', WP(A.R.spine, 0, 0.12, -0.14), [0.8, -0.6, 0, 1.0]); ikArm(H.R, 'B', WP(A.R.spine, 0.1, 0.04, -0.12), [0.8, -0.6, 0, 1.0]); return [H.R, A.R]; };
  L.sDance = (H, G) => { const [A] = G; stand(H.R, H.e, Math.PI / 2, -0.23, 0); stand(A.R, A.e, -Math.PI / 2, 0.23, 0);
    const mid = W(H.R.chest).add(W(A.R.chest)).multiplyScalar(0.5).add(V(0, 0.22, 0.22)); ikArm(H.R, 'B', mid.clone().add(V(-0.02, 0, 0)), [1.2, -0.4, 0, 1.0]); ikArm(A.R, 'A', mid.clone().add(V(0.02, 0, 0)), [1.2, -0.4, 0, 1.0]);
    ikArm(H.R, 'A', WP(A.R.spine, 0, 0.06, -0.15), [0.6, -0.6, 0, 1.2]); ikArm(A.R, 'B', WP(H.R.B.clav || H.R.chest, 0, 0.06, 0), [1.2, -0.6, 0, 1.1]); headTo(A.R, WP(H.R.chest, 0, 0.18, 0.14), [[-0.05, 0.25], [-0.2, 0.2], [-0.3, 0.3], [-0.1, 0.3], [-0.5, 0.5]]); lookAtP(H.R, W(A.R.head), 0); return [H.R, A.R]; };
  L.sHandKiss = (H, G) => { const [A] = G; stand(H.R, H.e, Math.PI / 2, -0.4, 0); stand(A.R, A.e, -Math.PI / 2, 0.3, 0);
    const hand = W(A.R.chest).add(V(-0.3, -0.15, 0.06)); ikArm(A.R, 'A', hand, [1.0, -0.2, 0, 0.3]); const hp = W(A.R.A.hand); affBend(H.R, mouth, hp.clone().add(V(-0.02, 0.03, 0)), [[0, 0.8], [-0.2, 0.2], [-0.3, 0.3], [-0.1, 0.6], [-0.3, 0.3]]); ikArm(H.R, 'B', hp.clone().add(V(-0.02, -0.04, 0)), [1.0, -0.2, 0, 0.6]); ikArm(H.R, 'A', WP(H.R.spine, -0.05, 0.0, -0.12), [0.2, -0.3, 0, 1.6]);
    lookAtP(A.R, W(H.R.head), 0.2); A.R.head.rotation.z = 0.2; return [H.R, A.R]; };
  L.s3group = (H, G) => { const [A, B, C] = G;   /* ele abraça A por trás; ao lado, B e C dançam juntas */
    const R1 = L.sBack(H, [A]); stand(B.R, B.e, Math.PI / 2, 0.75, 0.1); stand(C.R, C.e, -Math.PI / 2, 1.2, 0.1);
    const mid = W(B.R.chest).add(W(C.R.chest)).multiplyScalar(0.5).add(V(0, 0.22, 0.22)); ikArm(B.R, 'B', mid.clone().add(V(-0.02, 0, 0)), [1.2, -0.4, 0, 1.0]); ikArm(C.R, 'A', mid.clone().add(V(0.02, 0, 0)), [1.2, -0.4, 0, 1.0]);
    ikArm(B.R, 'A', WP(C.R.spine, 0, 0.06, -0.15), [0.6, -0.6, 0, 1.2]); ikArm(C.R, 'B', WP(B.R.B.clav || B.R.chest, 0, 0.06, 0), [1.2, -0.6, 0, 1.1]); kiss(B.R, C.R, 3); return R1.concat([B.R, C.R]); };

  /* ===================== SENTADOS (sofá) ===================== */
  L.tLap = (H, G) => { const [A] = G; stand(H.R, H.e, 0, 0, 0, { sit: 'c' }); const lap = W(H.R.LA.hp).add(W(H.R.LB.hp)).multiplyScalar(0.5).add(V(0, 0.12, 0.12));
    affPose(A.R, A.e, { down: true, bed: 1, dir: 2 }); affLie(A.R, Math.PI / 2, -0.1, 0.85, 0.1); A.R.root.position.y += lap.y - 0.42; A.R.root.updateMatrixWorld(true); headTo(A.R, lap, [[-0.4, 0.4], [-0.4, 0.4], [-0.3, 0.3], [-0.3, 0.4], [-0.4, 0.4]]); leg(A.R, 'A', 0.6, 1.2); leg(A.R, 'B', 0.3, 0.6);
    ikArm(H.R, 'A', WP(A.R.head, 0, 0.1, 0.0), [1.0, -0.4, 0, 1.4]); ikArm(H.R, 'B', WP(A.R.chest, 0, 0.0, 0.14), [0.9, -0.3, 0, 1.2]); lookAtP(H.R, W(A.R.head), 0); lookAtP(A.R, W(H.R.head), 0); return [H.R, A.R]; };
  L.tWhisper = (H, G) => { const [A] = G; stand(H.R, H.e, 0, -0.24, 0, { sit: 'c' }); stand(A.R, A.e, 0, 0.24, 0, { sit: 'c' });
    const ear = WP(H.R.head, 0.1, 0.0, 0); affBend(A.R, mouth, ear.clone().add(V(0.03, 0, 0.02)), [[-0.1, 0.5], [-0.5, 0.5], [-0.8, 0.8], [-0.2, 0.4], [-0.5, 0.5]]); ikArm(A.R, 'A', ear.clone().add(V(0.02, -0.01, 0.07)), [1.6, -0.4, 0, 2.0]); ikArm(A.R, 'B', WP(H.R.LB.kn, 0, 0.06, 0), [0.6, -0.2, 0, 0.6]);
    lookAtP(H.R, W(A.R.head), 0); H.R.head.rotation.z = -0.15; return [H.R, A.R]; };

  /* ===================== BANHEIRA DE COBRE ===================== */
  L.wBetween = (H, G) => { const [A] = G; stand(H.R, H.e, 0, 0, -0.18, { sit: 'g', tub: true }); stand(A.R, A.e, 0, 0, 0.02, { sit: 'g', tub: true }); leg(A.R, 'A', 1.45, 1.4, 0.05); leg(A.R, 'B', 1.4, 1.35, -0.05);   /* quadril dela encostado nele, pernas esticadas para a frente */
    leg(H.R, 'A', 1.0, 0.9, 0.35); leg(H.R, 'B', 1.0, 0.9, -0.35); A.R.spine.rotation.x = -0.32; { A.R.root.updateMatrixWorld(true); H.R.root.updateMatrixWorld(true); const dy = W(H.R.hips).y - W(A.R.hips).y - 0.03; A.R.root.position.y += dy; A.R.root.updateMatrixWorld(true); }   /* sentada no fundo, na altura dele */ headTo(A.R, WP(H.R.B.clav || H.R.chest, 0.02, 0.1, 0.05), [[-0.5, 0.1], [-0.3, 0.3], [-0.3, 0.3], [-0.4, 0.2], [-0.4, 0.4]]); A.R.head.rotation.z = 0.25;
    ikArm(H.R, 'A', WP(A.R.spine, -0.06, 0.08, 0.15), [0.8, -0.3, 0, 1.2]); ikArm(H.R, 'B', WP(A.R.spine, 0.06, 0.14, 0.15), [0.8, -0.3, 0, 1.2]); ikArm(A.R, 'A', WP(H.R.A.hand, 0, 0.03, 0.02), [0.6, -0.2, 0, 0.8]); affBend(H.R, mouth, WP(A.R.head, 0.05, 0.02, -0.02), [[-0.1, 0.5], [-0.3, 0.3], [-0.4, 0.4], [-0.1, 0.4], [-0.4, 0.4]]); return [H.R, A.R]; };
  L.wThree = (H, G) => { const [A, B, C] = G; stand(H.R, H.e, 0, 0, -0.3, { sit: 'g', tub: true }); stand(A.R, A.e, 0.7, -0.42, -0.12, { sit: 'g', tub: true }); stand(C.R, C.e, -0.7, 0.42, -0.12, { sit: 'g', tub: true }); stand(B.R, B.e, Math.PI, 0, 0.55, { sit: 'g', tub: true });
    headTo(A.R, WP(H.R.A.clav || H.R.chest, 0, 0.09, 0.03), [[-0.1, 0.4], [-0.45, 0.45], [-0.4, 0.4], [-0.2, 0.4], [-0.5, 0.5]]); headTo(C.R, WP(H.R.B.clav || H.R.chest, 0, 0.09, 0.03), [[-0.1, 0.4], [-0.45, 0.45], [-0.4, 0.4], [-0.2, 0.4], [-0.5, 0.5]]);
    ikArm(H.R, 'A', WP(A.R.chest, 0, 0.12, -0.15), [1.2, -1.0, 0, 1.0]); ikArm(H.R, 'B', WP(C.R.chest, 0, 0.12, -0.15), [1.2, -1.0, 0, 1.0]); ikArm(A.R, near(A.R, W(H.R.chest)), WP(H.R.chest, -0.05, -0.02, 0.15), [1.0, -0.3, 0, 1.0]); ikArm(C.R, near(C.R, W(H.R.chest)), WP(H.R.chest, 0.05, -0.08, 0.15), [1.0, -0.3, 0, 1.0]);
    ikArm(B.R, 'A', WP(B.R.head, -0.05, 0.12, 0.25), [2.0, -0.2, 0, 0.6]); lookAtP(B.R, W(H.R.head), 0); lookAtP(H.R, W(B.R.head), 0); return [H.R, A.R, B.R, C.R]; };
  L.wPair = (H, G) => { const [A, B, C] = G;   /* ele beija A na água; B e C abraçadas do outro lado da banheira */
    stand(H.R, H.e, Math.PI / 2, -0.45, 0, { sit: 'g', tub: true }); stand(A.R, A.e, -Math.PI / 2, -0.05, 0, { sit: 'g', tub: true }); kiss(H.R, A.R, 3); ikArm(H.R, 'B', WP(A.R.spine, 0, 0.1, -0.14), [1.0, -0.6, 0, 1.0]); ikArm(A.R, 'A', WP(H.R.head, 0, -0.04, -0.08), [1.4, -0.5, 0, 1.3]);
    stand(B.R, B.e, Math.PI / 2, 0.45, 0.35, { sit: 'g', tub: true }); stand(C.R, C.e, -Math.PI / 2, 0.85, 0.35, { sit: 'g', tub: true }); headTo(C.R, WP(B.R.B.clav || B.R.chest, 0, 0.09, 0.03), [[-0.1, 0.4], [-0.45, 0.45], [-0.4, 0.4], [-0.2, 0.4], [-0.5, 0.5]]); ikArm(B.R, 'B', WP(C.R.spine, 0, 0.12, -0.14), [1.0, -0.6, 0, 1.0]); ikArm(C.R, 'A', WP(B.R.head, 0, 0.08, -0.03), [1.6, -0.3, 0, 1.3]);
    return [H.R, A.R, B.R, C.R]; };
})();

/* ============================================================
   CAMA A QUATRO NO JOGO (lista 9): na suíte, com as três moças da festa, deitar na cama de lua mostra os quatro juntos
   num quadro só (as cenas do catálogo), revezando a cada 25 s: aconchego → você com uma e elas entre si → beijo e conchinha
   → elas se beijam. Cada cena tem 4 quadros com respiração e pequenos movimentos (cabeça, braços, joelhos, quadril).
   ============================================================ */
const AF5 = { scenes: ['bed4a', 'bed4d', 'bed4b', 'bed4c'], rot: 25000, frames: 4, frMs: 700, zShift: -0.25 };
/* ---------------- SERVIDOR ---------------- */
function af5Send(p, P, on) { const B = BEDS[P.bed]; if (!B) return; near(B.x, B.y, { t: 'vlgrp', pid: p.id, bed: P.bed, ids: on ? P.girls.slice(0, 3) : [], sc: on ? AF5.scenes[P.gs % AF5.scenes.length] : '', on: on ? 1 : 0 }); }
if (typeof vl8Bed === 'function' && typeof S !== 'undefined') {
  Nae.gancho('vl8Bed', 'afeto.vl8Bed-afeto5', function (next, p, P, G0, now) {
    if (G0.length < 3) { if (P.grp) { P.grp = 0; af5Send(p, P, 0); } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }
    const b = velB('velvet'), B = BEDS[P.bed]; if (!B) { vl6End(p.id); return; }
    if (p.sleep !== P.bed) { if (P.grp) { P.grp = 0; af5Send(p, P, 0); } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }   /* levantou: a lógica de antes cuida do descanso */
    const pos = () => G0.forEach((n, k) => { const [u, v] = VL6_BEDG[Math.min(k, VL6_BEDG.length - 1)], [x, y] = localToWorld(b, u, v); if (n.aff && n.aff.w === p.id) { vl6Hold(n, now); return; } n.x = x; n.y = y; n.sleeping = false; n.walk = false; vl6Pos(n, u, v, 3, B.dir || 0); });
    if (P.grp && p.aff) { P.grp = 0; af5Send(p, P, 0); P.userAff = 1; }   /* escolheu um gesto na roda: a cena de grupo pausa */
    if (P.userAff) { if (p.aff) { pos(); return; } P.userAff = 0; }   /* acabou o gesto: volta a cena */
    if (!P.grp && p.aff && typeof affEnd === 'function') affEnd(p);
    if (!P.grp) { P.grp = 1; P.gs = 0; P.gT = now; af5Send(p, P, 1); empSay(G0[0], vl6Pick(VL6_LINES.bed)); }
    else if (now - P.gT > AF5.rot) { P.gT = now; P.gs = (P.gs + 1) % AF5.scenes.length; af5Send(p, P, 1); if (Math.random() < 0.5) empSay(G0[Math.floor(Math.random() * 3)], vl6Pick(VL6_LINES.bed)); }
    else if (now - (P.gSend || 0) > 5000) { P.gSend = now; af5Send(p, P, 1); }   /* quem chega depois também vê */
    G0.forEach((n, k) => { const [u, v] = VL6_BEDG[Math.min(k, VL6_BEDG.length - 1)], [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.sleeping = false; n.walk = false; vl6Pos(n, u, v, 3, B.dir || 0); }); }, 9500);
}
if (typeof vl6End === 'function' && typeof S !== 'undefined') { Nae.gancho('vl6End', 'afeto.vl6End-afeto5', function (next, pid) { const P = S.vlParty && S.vlParty[pid], p = S.players[pid]; if (P && P.grp && p) { P.grp = 0; af5Send(p, P, 0); } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9500); }
/* ---------------- CLIENTE ---------------- */
const AF5_SPR = new Map();
function af5Wiggle(R, ph, s) { const a = Math.sin(ph + s), c = Math.cos(ph + s * 1.7); R.chest.rotation.x += 0.03 * a; R.spine.rotation.z += 0.015 * c; if (R.neckJ) R.neckJ.rotation.z += 0.04 * c; R.head.rotation.y += 0.05 * a;
  R.LA.kn.rotation.x += 0.05 * c; R.LB.kn.rotation.x += 0.04 * a; R.hips.rotation.z += 0.012 * a; for (const k of ['A', 'B']) if (R[k] && R[k].el) R[k].el.rotation.x += 0.05 * c; }
function af5Rig(e, slot) { const L = affLook(e, 'bHold', true); L.ling = null; const k = 'af5|' + slot + '|' + (e.isNpc ? e.kind + '#' + e.id : e.cls + ':' + e.skin + ':' + e.color); let R = AF5_SPR.get(k); if (!R) { R = buildHumanoid(L); R._fem = !!L.fem; AF5_SPR.set(k, R); } return R; }
function af5Sprite(G0) { const fr = Math.floor(performance.now() / AF5.frMs) % AF5.frames, key = G0.sc + '|' + fr + '|' + G0.pid + '|' + G0.ids.join(','); let s = AF5_SPR.get('s|' + key); if (s) return s; if (!R3.ok || (R3.budget != null && R3.budget <= 0 && G0.last)) return G0.last || null;
  const pe = G.players[G0.pid]; if (!pe || !POSES[G0.sc]) return null; const H = { e: pe, R: af5Rig(pe, 'H') }, girls = G0.ids.map((id, i) => { const n = G.npcs[id]; const e = { isNpc: true, kind: n ? n.kind : 'vl_comp1', id }; return { e, R: af5Rig(e, 'G' + i) }; }); if (girls.length < 3) return null;
  for (const R of [H.R].concat(girls.map(g => g.R))) rigReset(R);
  const Rs = POSES[G0.sc](H, girls), ph = fr / AF5.frames * Math.PI * 2; Rs.forEach((R, i) => af5Wiggle(R, ph, i * 1.3));
  let minY = Infinity; for (const R of Rs) { R.root.position.z += AF5.zShift; R.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(R.root); minY = Math.min(minY, bb.min.y); }
  const { renderer, scene, cam, W, H: Hh } = R3; for (const R of Rs) { R.root.position.y += 0.01 - minY; R.root.updateMatrixWorld(true); scene.add(R.root); } renderer.render(scene, cam); for (const R of Rs) scene.remove(R.root);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; cv.getContext('2d').drawImage(renderer.domElement, 0, 0); if (R3.budget != null) R3.budget--;
  s = { c: cv, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; AF5_SPR.set('s|' + key, s); G0.last = s;
  for (const k of [...AF5_SPR.keys()]) if (k.startsWith('s|') && AF5_SPR.size > 90) AF5_SPR.delete(k); return s; }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'afeto.progEvent-afeto5', function (next, m, now) { if (m.t === 'vlgrp') { G.vlGrp = G.vlGrp || {}; const K = m.pid + (m.water ? '|w' : ''); if (m.on) { const o = G.vlGrp[K]; G.vlGrp[K] = Object.assign(o && o.sc === m.sc ? o : {}, m); } else delete G.vlGrp[K]; return true; } return next(m, now); }, 9500); }
if (typeof drawHeroEntity === 'function' && typeof G !== 'undefined') { Nae.gancho('drawHeroEntity', 'afeto.drawHeroEntity-afeto5', function (next, ctx, e, sx, sy, now) {
  const GR = G.vlGrp; if (GR && e) { if (e.isNpc) { for (const k in GR) if (GR[k].ids.includes(e.id)) { e._spr = null; return; } }
    else if (GR[e.id]) { const G0 = GR[e.id], B = BEDS[G0.bed]; const s = B && af5Sprite(G0); if (s) { const pa = tileW(e.rx, e.ry, 0), pb = tileW(B.x, B.y, 0); ctx.imageSmoothingEnabled = true; const x = sx + (pb.x - pa.x), y = sy + (pb.y - pa.y) - 11; pblit(ctx, s, x, y); e._spr = s; e._sx = x; e._sy = y; e._drawT = now; return; } } }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9500); }

/* ---------- movimentos leves em TODOS os gestos de afeto (pedido 28/11): 4 quadros com respiração, cabeça, braços, joelhos e quadril ---------- */
if (typeof affPairSprite === 'function' && typeof affBuild === 'function' && typeof G !== 'undefined') {
  { const W = function (k, eA, eB, flip) { const fr = Math.floor(performance.now() / 650) % 4, key = k + '|' + fr + '|' + (flip ? 1 : 0) + '|' + affRigOf('A', eA, k).lk + '|' + affRigOf('B', eB, k).lk + '|' + (eA.lost || 0) + (eB.lost || 0);
    let s = AFF_PAIR.get(key); if (s) return s; if (!R3.ok) return null;
    const [RA, RB] = affBuild(k, eA, eB, flip), { renderer, scene, cam, W, H } = R3, ph = fr / 4 * Math.PI * 2; af5Wiggle(RA, ph, 0.3); af5Wiggle(RB, ph, 1.9);
    for (const R of [RA, RB]) { for (const A of [R.A, R.B]) if (A && A.slv && typeof hangWorld === 'function') hangWorld(A.slv, R, 0); scene.add(R.root); R.root.updateMatrixWorld(true); }
    renderer.render(scene, cam); scene.remove(RA.root); scene.remove(RB.root);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    s = { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; AFF_PAIR.set(key, s); if (AFF_PAIR.size > 120) AFF_PAIR.delete(AFF_PAIR.keys().next().value); return s; }; Nae.gancho('affPairSprite', 'afeto.affPairSprite-afeto5', function (next, ...a) { return W.apply(this, a); }, 9500); }
}
if (typeof affPairSprite2 === 'function' && typeof affBuild2 === 'function' && typeof G !== 'undefined') {
  { const W = function (e, o, A) { const rel = [Math.round(((o.rx ?? o.x) - (e.rx ?? e.x)) * 20), Math.round(((o.ry ?? o.y) - (e.ry ?? e.y)) * 20)], c = A.ctx || 'stand', bath = c !== 'seat';
    const fr = A._lapfr != null ? A._lapfr : Math.floor(performance.now() / 650) % 4; A = Object.assign({}, A, { fr }); const key = A.k + '|' + fr + '|' + c + '|' + (e.dir | 0) + (o.dir | 0) + '|' + (c === 'seat' || c === 'edge' || c === 'water' || c === 'vtub' ? rel.join(',') : '') + '|' + affRigOf('A', e, A.k, bath).lk + '|' + affRigOf('B', o, A.k, bath).lk;
    let s = AFF_PAIR2.get(key); if (s) return s; if (!R3.ok) return null; const [RA, RB] = affBuild2(A.k, e, o, A), { renderer, scene, cam, W, H } = R3;
    if (!AFF_CARESS.includes(A.k)) { const ph = fr / 4 * Math.PI * 2; af5Wiggle(RA, ph, 0.3); af5Wiggle(RB, ph, 1.9); }   /* o carinho já tem o seu próprio movimento de mão */
    for (const R of [RA, RB]) { for (const X of [R.A, R.B]) if (X && X.slv && typeof hangWorld === 'function') hangWorld(X.slv, R, 0); scene.add(R.root); R.root.updateMatrixWorld(true); }
    renderer.render(scene, cam); scene.remove(RA.root); scene.remove(RB.root);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
    s = { c: cv, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; AFF_PAIR2.set(key, s); if (AFF_PAIR2.size > 160) AFF_PAIR2.delete(AFF_PAIR2.keys().next().value); return s; }; Nae.gancho('affPairSprite2', 'afeto.affPairSprite2-afeto5', function (next, ...a) { return W.apply(this, a); }, 9500); }
}

/* ---------- gestos novos do catálogo na roda 💞 (com jogador ou NPC): em pé, sentados e na água ---------- */
const AF5_NEW = {
  sBackH: ['stand', 'sBack', 'Abraço por trás', 'quer te abraçar por trás', '🫂'],
  sFore: ['stand', 'sForehead', 'Testa com testa', 'quer encostar a testa na sua', '😌'],
  sDance: ['stand', 'sDance', 'Dança lenta', 'quer dançar com você', '💃'],
  sHandK: ['stand', 'sHandKiss', 'Beijo na mão', 'quer beijar a sua mão', '🤚'],
  tLapH: ['seat', 'tLap', 'Cabeça no colo', 'quer deitar a cabeça no seu colo', '😴'],
  tWhis: ['seat', 'tWhisper', 'Sussurro', 'quer sussurrar no seu ouvido', '🤫'],
  wBetw: ['water', 'wBetween', 'Entre as pernas', 'quer sentar entre as suas pernas na água', '🛁'] };
if (typeof AFX !== 'undefined' && AFX.gap) Object.assign(AFX.gap, { sBackH: 0.3, sFore: 0.42, sDance: 0.46, sHandK: 0.7 });   /* distância entre os dois em pé (o servidor usa para posicionar) */
if (typeof AF2 !== 'undefined' && typeof AFX !== 'undefined') for (const k in AF5_NEW) { const [c, sc, n, a, i] = AF5_NEW[k]; AF2.K[k] = [c, n, a, i, 12000]; AFX.n[k] = n; AFX.ask[k] = a; AFX.i[k] = i; AFX.dur[k] = 12000; if (!AFF_KS.includes(k)) AFF_KS.push(k); if (AFF_CTX[c] && !AFF_CTX[c].includes(k)) AFF_CTX[c].push(k); }
/* quem faz o papel "dele" na cena do catálogo: o homem do par (senão, quem conduz) */
function af5Roles(RA, RB, eA, eB) { const aF = !!RA._fem, bF = !!RB._fem; return !aF && bF ? [{ e: eA, R: RA }, { e: eB, R: RB }] : aF && !bF ? [{ e: eB, R: RB }, { e: eA, R: RA }] : [{ e: eA, R: RA }, { e: eB, R: RB }]; }
if (typeof affBuild === 'function' && typeof G !== 'undefined') { Nae.gancho('affBuild', 'afeto.affBuild-afeto5', function (next, k, eA, eB, flip) { const N = AF5_NEW[k]; if (!N || N[0] !== 'stand') return next.apply(this, Array.prototype.slice.call(arguments, 1));
  const a = affRigOf('A', eA, k), b = affRigOf('B', eB, k); rigReset(a.R); rigReset(b.R); const [H, X] = af5Roles(a.R, b.R, eA, eB); POSES[N[1]](H, [X]); return [a.R, b.R]; }, 9500); }
if (typeof affBuild2 === 'function' && typeof G !== 'undefined') { Nae.gancho('affBuild2', 'afeto.affBuild2-afeto5', function (next, k, e, o, A) { const N = AF5_NEW[k]; if (!N || N[0] === 'stand') return next.apply(this, Array.prototype.slice.call(arguments, 1));
  const bath = (A.ctx || N[0]) !== 'seat', a = affRigOf('A', e, k, bath), b = affRigOf('B', o, k, bath); rigReset(a.R); rigReset(b.R); const [H, X] = af5Roles(a.R, b.R, e, o); POSES[N[1]](H, [X]);
  { const bb = new THREE.Box3(); for (const R of [a.R, b.R]) { R.root.updateMatrixWorld(true); bb.union(new THREE.Box3().setFromObject(R.root)); } const cx = (bb.min.x + bb.max.x) / 2; for (const R of [a.R, b.R]) { R.root.position.x -= cx; if (bath) R.root.position.y -= bb.min.y; R.root.updateMatrixWorld(true); } }   /* centraliza no quadro (a moça deitada no sofá não sai pela borda) */
  return [a.R, b.R, a.lk, b.lk]; }, 9500); }
/* na festa da suíte: as moças usam os gestos novos com você e entre elas */
if (typeof vl6Rot === 'function' && typeof S !== 'undefined') { Nae.gancho('vl6Rot', 'afeto.vl6Rot-afeto5', function (next, p, P, keys, now) { const extra = keys.includes('hug') ? ['sDance', 'sFore', 'sBackH', 'sHandK'] : keys.includes('sShoulder') ? ['tLapH', 'tWhis'] : keys.includes('wHug') ? ['wBetw'] : []; return next.call(this, p, P, keys.concat(extra), now); }, 9500); }
if (typeof af3Start === 'function' && typeof S !== 'undefined') { Nae.gancho('af3Start', 'afeto.af3Start-afeto5', function (next, a, b, k, ms, place) { if (S.vlParty && (k === 'hug' || k === 'kissF') && Object.values(S.vlParty).some(P => P.girls.includes(a.id)) && Math.random() < 0.5) k = Math.random() < 0.5 ? 'sDance' : 'sFore'; return next.call(this, a, b, k, ms, place); }, 9500); }

/* ---------- banheira de cobre com as três: cena de grupo como a da cama ("as três na banheira" e "você com uma, elas entre si") ---------- */
const AF5_TUB = ['wThree', 'wPair'];
if (typeof vl6Tick === 'function' && typeof S !== 'undefined') { Nae.gancho('vl6Tick', 'afeto.vl6Tick-afeto5', function (next, now) { next(now);
  try { for (const pid in S.vlParty || {}) { const P = S.vlParty[pid], p = S.players[pid]; if (!p) continue; const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean);
    if (P.stage !== 'tub' || G0.length < 3) { if (P.tgrp) { P.tgrp = 0; af5SendTub(p, P, 0); } continue; }
    if (p.aff && P.tgrp && P.tgrp !== 'start') { P.tgrp = 0; af5SendTub(p, P, 0); P.tUser = now + 20000; continue; }   /* gesto escolhido na roda: pausa */
    if (!P.tgrp && now < (P.tUser || 0)) continue; if (!P.tgrp) { if (p.aff && typeof affEnd === 'function') affEnd(p); P.tgrp = 1; P.tgs = 0; P.tgT = now; af5SendTub(p, P, 1); }
    else if (now - P.tgT > AF5.rot) { P.tgT = now; P.tgs = (P.tgs + 1) % AF5_TUB.length; af5SendTub(p, P, 1); } else if (now - (P.tgSend || 0) > 5000) { P.tgSend = now; af5SendTub(p, P, 1); }
    P.next = now + 60000; } } catch (e) { console.warn('banheira a quatro', e); } }, 9500); }   /* enquanto a cena vale, o revezamento antigo de gestos fica parado */
function af5SendTub(p, P, on) { const b = velB('velvet'), [x, y] = localToWorld(b, AF2.vtub[0], AF2.vtub[1]); near(x, y, { t: 'vlgrp', pid: p.id, bed: -1, x, y, water: 1, ids: on ? P.girls.slice(0, 3) : [], sc: on ? AF5_TUB[(P.tgs || 0) % AF5_TUB.length] : '', on: on ? 1 : 0 }); }   /* a cena da banheira tem a sua própria mensagem (não apaga a da cama) */
if (typeof drawHeroEntity === 'function' && typeof G !== 'undefined') { Nae.gancho('drawHeroEntity', 'afeto.drawHeroEntity-afeto5-2', function (next, ctx, e, sx, sy, now) { const GR = G.vlGrp, G0 = GR && e && !e.isNpc && GR[e.id + '|w'];
  if (G0 && G0.water && G0.x != null) { const s = af5Sprite(G0); if (s) { const pa = tileW(e.rx, e.ry, 0), pb = tileW(G0.x, G0.y, 0), x = sx + (pb.x - pa.x), y = sy + (pb.y - pa.y); ctx.imageSmoothingEnabled = true; affWaterBlit(ctx, s, x - s.ax, y - s.ay + 0.22 * HV, y - 0.3 * HV, 0.35); e._spr = s; e._sx = x; e._sy = y; e._drawT = now; return; } }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9510); }

/* gesto na água ou na cama: sem a roupa da casa por cima do traje de banho */
if (typeof affLook === 'function' && typeof G !== 'undefined') { Nae.gancho('affLook', 'afeto.affLook-afeto5', function (next, e, k, bath) { const L = next.apply(this, Array.prototype.slice.call(arguments, 1)); if (bath && L) L.ling = null; return L; }, 9500); }
