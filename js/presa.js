/* ============================================================
   PRESA (v1.420.0) — base comum das criaturas do Anel 3 que agarram o herói (ghūl, lobisomem, troll da montanha, harpia).
   Servidor: PRESA[k] = { toque, esc, chute, vale(p, m), solto(p, m, now) }; psPrende prende, psSolta solta, psDebate conta o ESPAÇO e o chute.
     p.gar = { k, m: id do monstro, t0, ... }, como nas outras criaturas; quem está preso só se debate.
   Rede: { t: 'psp', id, k, f, m, ms } — f = fase da vítima (0 = solta). Cliente: G.psP[id] = { k, f, t0, m }.
   Desenho: PRESA_POSE[k](f, q) devolve os ângulos do boneco; PRESA_FIG[k](e, T, el, m) devolve { f, q, dir, dx, dy, sobe, rot, baixo }.
   Poses: psMix, psCh e psAplica (estados completos, passagem entre eles e IK de braços e pernas), usados pelos modelos novos.
   ============================================================ */
const PRESA = {}, PRESA_POSE = {}, PRESA_FIG = {};
const psRnd = a => a[0] + Math.random() * (a[1] - a[0]);
function psTem(p, k) { return !!(p && p.gar && PRESA[p.gar.k] && (!k || p.gar.k === k)); }
function psManda(p, k, f, m, ms) { near(p.x, p.y, { t: 'psp', id: p.id, k, f, m: m ? m.id : null, ms: Math.round(ms || 0) }, VIEW_RADIUS + 6); }
function psPrende(p, m, k, now, f, txt) {
  if (p.drag && typeof stopDrag === 'function') stopDrag(p); if (p.carrying && typeof dropCarried === 'function') dropCarried(p); if (p.lifted) p.lifted = 0;
  p.gar = { k, m: m.id, t0: now, deb: 0 }; p.gripBy = 'm:' + m.id; p.dragBy = 'm:' + m.id; Object.assign(p, { choked: false, esc: 0, atk: null, atkQ: null, parry: null, drawT: null, casting: null, flame: null, sit: null, medit: null, walking: false, running: false });
  psManda(p, k, f || 1, m, 0); if (txt) tell(p, txt); sendStat(p);
}
/* o monstro que segura pode mudar (ghūls se revezam) */
function psTroca(p, m) { p.gar.m = m.id; p.gripBy = 'm:' + m.id; p.dragBy = 'm:' + m.id; }
function psSolta(p) { if (!psTem(p)) return; const g = p.gar; p.gar = null; if (p.gripBy === 'm:' + g.m) p.gripBy = null; if (p.dragBy === 'm:' + g.m) p.dragBy = null; p.choked = false; p.esc = 0; p.lastMv = now_(); psManda(p, g.k, 0); sendStat(p); }
function psDebate(p, chute) {
  const g = p.gar, C = PRESA[g.k], now = now_(), m = S.monsters[g.m]; if (!m || !C.vale(p, m)) { psSolta(p); return; }
  if (chute) { if (now < (p.kickT || 0)) return; p.kickT = now + 900; } else { if (now - (g.deb || 0) < C.toque) return; g.deb = now; }
  p.esc = (p.esc || 0) + (chute ? C.chute : C.esc); if (p.esc >= 100) C.solto(p, m, now); else sendStat(p);
}
/* quem pode ser agarrado agora */
function psLivre(p, now) { return gpAlvoOk(p, now) && !p.gar && !p.gripBy && !p.dragBy && !p.cav && !p.riding && now >= (p.dodgeUntil || 0) && now >= (p.psLivre || 0) && !inSafe(p.x, p.y); }
const psFirme = p => !!(p.dev || (typeof buffOn === 'function' && buffOn(p, 'iron'))), psNovo = p => typeof bdNovato === 'function' && bdNovato(p);
/* escudo erguido virado para (x, y) */
const psEscudo = (p, x, y) => !!(hasShield(p) && (p.parry ? Math.abs(angDiff(p.parry.a, Math.atan2(y - p.y, x - p.x))) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(p, x, y)));
/* dano que nunca passa de um piso de vida; devolve o que tirou */
function psFere(p, raw, m, parte, piso) { const t = Math.floor((p.hp - p.maxHp * (piso || 0)) / 1.35); raw = Math.min(Math.round(raw), t); if (raw > 0) damagePlayer(p, raw, m, 0, parte || 'torso', parte || 'torso'); return raw > 0 ? raw : 0; }
const PS_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'atk', 'skill', 'tskill', 'pskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use', 'jump', 'medit', 'flame']);
if (typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'presa.preso', function (next, from, m) { const p = S.players && S.players[from]; if (m && psTem(p)) { if (m.t === 'struggle' || m.t === 'kick') { try { psDebate(p, m.t === 'kick'); } catch (e) { console.warn('presa', e); } return; } if (PS_NAO.has(m.t)) return; } return next(from, m); }, 46311);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'presa.tique', function (next, ...a) { const r = next(...a); try { for (const id in S.players) { const p = S.players[id]; if (!psTem(p)) continue; const m = S.monsters[p.gar.m]; if (!m || !(m.hp > 0) || p.downed || p.gpMorto || !PRESA[p.gar.k].vale(p, m)) psSolta(p); } } catch (e) { console.warn('presa', e); } return r; }, 46312);
}

/* ---------- poses ----------
   P: h altura do quadril, x/z desvio, q/gy/gz corpo, w/ty/tz tronco, n/ny pescoço, k/hy/hz cabeça, b boca,
   m = [direita, esquerda]: [alvo, dedos para, palma para, fecha, abre, polegar, polo do cotovelo]; pe = [x, y, z, inclinação, giro]; joelho = polo das pernas */
function psMix(A, B, t, D) { const f = (a, b) => Array.isArray(a) ? a.map((v, i) => f(v, b[i] ?? 0)) : a + (b - a) * t, o = {}; for (const k in D) o[k] = f(A[k] ?? D[k], B[k] ?? D[k]); return o; }
function psCh(L, t, D) { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, A] = L[i], [b, B] = L[i + 1]; return psMix(A, B, mgSv((t - a) / (b - a)), D); }
const psPor = (P, o) => Object.assign({}, P, o);
/* R.cb = [braço, antebraço], R.cp = [coxa, canela] */
function psAplica(R, P, lost) {
  const { root, body, tor, nk, head, jaw, A, L } = R, V = (x, y, z) => new THREE.Vector3(x, y, z); lost = lost || 0;
  body.position.set(P.x, P.h, P.z); body.rotation.set(P.q, P.gy, P.gz); tor.rotation.set(P.w, P.ty, P.tz); nk.rotation.set(P.n, P.ny, 0); head.rotation.set(P.k, P.hy, P.hz); if (jaw) jaw.rotation.x = P.b; head.visible = !(lost & 1); root.updateMatrixWorld(true);
  L.forEach((p, i) => { const q = P.pe[i], J = P.joelho; mgIK(p.hp, p.kn, R.cp[0], R.cp[1], V(q[0] + P.x, q[1], q[2]), V(p.s * J[0], J[1], J[2])); const pq = p.an.parent.getWorldQuaternion(new THREE.Quaternion()); p.an.quaternion.copy(pq.invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(q[3], p.s * (P.gp || 0.2) + (q[4] || 0), 0, 'YXZ')))); p.an.updateMatrixWorld(true); p.kn.visible = !(lost & (i ? 16 : 8)); });
  A.forEach((a, i) => { const m = P.m[i]; mgIK(a.sh, a.el, R.cb[0], R.cb[1], V(...m[0]), V(...m[6])); mgPalma(a, m[1], m[2]); mgDedos(a, m[3], m[4] * 0.42, m[5]); a.el.visible = !(lost & (i ? 4 : 2)); });
}
/* saiote ou túnica que segue pernas (R.saia + R.cam/R.pn, como o draugr) */
function psSaia(R, P, solto) { const V = (x, y, z) => new THREE.Vector3(x, y, z), sa = R.saia; sa.position.copy(R.body.position); sa.rotation.set(Math.abs(P.q) > 0.25 ? P.q : P.q * 0.3, P.gy, P.gz * 0.4); sa.updateMatrixWorld(true); const is = new THREE.Matrix4().copy(sa.matrixWorld).invert(), pes = []; if (!solto) for (const p of R.L) { const a = p.an.getWorldPosition(V(0, 0, 0)).applyMatrix4(is), k = p.kn.getWorldPosition(V(0, 0, 0)).applyMatrix4(is); if (Math.hypot(k.x, k.z) > 0.1) pes.push([k.x, k.z, v => mgSv(v * 1.5)]); if (a.y > -0.7 && Math.hypot(a.x, a.z) > 0.12) pes.push([a.x * 0.8, a.z * 0.8, v => mgSv(v * 1.2 - 0.1) * 0.7]); } R.cam.forEach((c, i) => R.pn[i].refaz(mgSaia(c, { pes, h: solto || P.h < 0.4 ? 2 : P.h, sx: 0, sz: solto ? 0 : -0.02, cai: 0 }))); }
/* encosta no chão: pés, e o corpo quando deitado; o = peças a mais */
function psChao(R, deit, extra) { R.root.updateMatrixWorld(true); const bb = new THREE.Box3(); for (const p of R.L) if (p.kn.visible) bb.expandByObject(p.an, true); if (deit) bb.expandByObject(R.tor, true); if (extra) for (const o of extra) bb.expandByObject(o, true); R.root.position.y += -bb.min.y + 0.005; }
/* monta (uma vez) e devolve o modelo */
function psRig(k, faz) { let R = _rigs.get('crt:' + k); if (!R || R.ps !== k) { R = faz(); R.ps = k; R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); _rigs.set('crt:' + k, R); } return R; }
const psOutro = ctx => !ctx || !ctx.beginPath || (typeof AGUA_ENT !== 'undefined' && ctx.canvas === AGUA_ENT) || (typeof TPL_ENT !== 'undefined' && ctx.canvas === TPL_ENT), psFr = v => v - Math.floor(v);

if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.psP = {};
  if (typeof buildPose === 'function') Nae.gancho('buildPose', 'presa.preso', function (next, cls, P) { if (!P || !P.psK || !PRESA_POSE[P.psK]) return next(cls, P); return Object.assign(next(cls, { dir: P.dir, walk: -1 }), PRESA_POSE[P.psK](P.psF, P.psQ)); }, 46313);
  if (typeof pose3Key === 'function') Nae.gancho('pose3Key', 'presa.chave', function (next, P) { return next(P) + (P && P.psK ? '|ps' + P.psK + P.psF + ',' + P.psQ : ''); }, 46314);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'presa.progEvent', function (next, m, now) { if (m.t !== 'psp') return next(m, now); if (!m.f) delete G.psP[m.id]; else { G.psP[m.id] = { k: m.k, f: m.f, t0: now - m.ms, m: m.m }; if (m.id === G.myId) { G.dodge = null; G.slide = null; G.shake = Math.max(G.shake || 0, 6); } } return true; }, 46315);
  function psHeroi(e, k, F, dir, now) { const P = Object.assign({}, heroPoseFor(e, now), { dir, walk: -1, run: false, act: null, sit: null, tch: 0, hold: null, med: 0, block: null, down: !!F.deit, prone: F.deit === 2 ? 1 : 0, bed: 0, nowp: 1, psK: k, psF: F.f, psQ: F.q }); if (R3.budget <= 0) R3.budget = 1; return heroSprite3D(e.cls, e.skin, e.color, P); }
  if (typeof drawHeroEntity === 'function') Nae.gancho('drawHeroEntity', 'presa.vitima', function (next, ctx, e, sx, sy, now) { const T = e && !e.isNpc && G.psP[e.id]; if (!T || !R3.ok || !PRESA_FIG[T.k]) return next(ctx, e, sx, sy, now); if (now - T.t0 > 15000 || e.downed || FALLS['kp' + e.id]) { delete G.psP[e.id]; return next(ctx, e, sx, sy, now); } if (psOutro(ctx) || e.visible === false) return next(ctx, e, sx, sy, now);
    try { const F = PRESA_FIG[T.k](e, T, now - T.t0, G.monsters[T.m], now), s = psHeroi(e, T.k, F, F.dir, now), x = sx + (F.dx || 0), y = sy + (F.dy || 0); ctx.imageSmoothingEnabled = true; softDab(ctx, x, y, F.sobe > 30 ? 10 : 14, '#000000', 0.28 / (1 + (F.sobe || 0) / 60)); if (F.rot) { ctx.save(); ctx.translate(x, y - (F.sobe || 0) - 30); ctx.rotate(F.rot); pblit(ctx, s, 0, 30); ctx.restore(); } else pblit(ctx, s, x, y - (F.sobe || 0)); if (F.depois) F.depois(ctx, x, y); e._spr = s; return; } catch (er) { if (!G.psErr) { G.psErr = 1; console.warn('presa', er); } delete G.psP[e.id]; return next(ctx, e, sx, sy, now); } }, 146255);
}
/* pedaço decepado: cabeça, antebraço ou canela do modelo, deitado no chão */
function psPedaco(R, part) { if (R.jaw) R.jaw.rotation.x = 0.35; const src = part === 'head' ? R.head : part === 'armA' ? R.A[0].el : part === 'armB' ? R.A[1].el : part === 'legL' ? R.L[0].kn : R.L[1].kn, cz = R.capuz && R.capuz.visible; if (R.capuz) R.capuz.visible = false; if (R.jaw) R.jaw.visible = true; const c = src.clone(true); c.visible = true; if (R.capuz) R.capuz.visible = cz; c.position.set(0, 0, 0); if (part === 'head') c.rotation.set(-0.5, 0.6, 0.9); else c.rotation.set(0, 0.6, Math.PI / 2); const g = new THREE.Group(); g.add(c); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g), m = bb.getCenter(new THREE.Vector3()); c.position.set(-m.x, -bb.min.y, -m.z); const s = fotoLarga(g, 36, 24, 10); s.ax = 18; s.ay = 19; return s; }
