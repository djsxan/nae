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
  if ((p.psCai || 0) > now_()) return; const g = p.gar, C = PRESA[g.k], now = now_(), m = S.monsters[g.m]; if (!m || !C.vale(p, m)) { psSolta(p); return; }
  if (chute) { if (now < (p.kickT || 0)) return; p.kickT = now + 900; } else { if (now - (g.deb || 0) < C.toque) return; g.deb = now; }
  p.esc = (p.esc || 0) + (chute ? C.chute : C.esc); if (p.esc >= 100) C.solto(p, m, now); else sendStat(p);
}
/* quem pode ser agarrado agora */
function psLivre(p, now) { return gpAlvoOk(p, now) && !p.gar && !p.gripBy && !p.dragBy && !p.cav && !p.riding && now >= (p.dodgeUntil || 0) && now >= (p.psLivre || 0) && !inSafe(p.x, p.y); }
const psFirme = p => !!(p.dev || (typeof buffOn === 'function' && buffOn(p, 'iron'))), psNovo = p => gpPoupa(p);   /* v1.427: ver gpPoupa em js/golpes.js */
/* escudo erguido virado para (x, y) */
const psEscudo = (p, x, y) => !!(hasShield(p) && (p.parry ? Math.abs(angDiff(p.parry.a, Math.atan2(y - p.y, x - p.x))) <= PARRY_ARC : typeof dfEscudo === 'function' && dfEscudo(p, x, y)));
/* dano que nunca passa de um piso de vida; devolve o que tirou */
function psFere(p, raw, m, parte, piso) { const t = Math.floor((p.hp - p.maxHp * (piso || 0)) / 1.35); raw = Math.min(Math.round(raw), t); const no = raw === t && piso >= 0.2; if (raw > 0) damagePlayer(p, raw, m, 0, parte || 'torso', parte || 'torso'); if (no && !p.downed && !p.gpMorto && p.hp > p.maxHp * piso) { p.hp = Math.max(1, Math.round(p.maxHp * piso)); sendStat(p); }   /* v1.422: golpe que bateria no piso do novato deixa exatamente no piso */ return raw > 0 ? raw : 0; }
const PS_NAO = new Set(['mv', 'sit', 'sleep', 'cv', 'floor', 'carry', 'atk', 'skill', 'tskill', 'pskill', 'dodge', 'shoot', 'draw', 'loose', 'grab', 'parry', 'throw', 'lift', 'use', 'jump', 'medit', 'flame']);
if (typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'presa.preso', function (next, from, m) { const p = S.players && S.players[from]; if (m && psTem(p)) { if (m.t === 'struggle' || m.t === 'kick') { try { psDebate(p, m.t === 'kick'); } catch (e) { console.warn('presa', e); } return; } if (PS_NAO.has(m.t)) return; } return next(from, m); }, 46311);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'presa.tique', function (next, ...a) { const r = next(...a); try { for (const id in S.players) { const p = S.players[id]; if (!psTem(p) || (p.psCai || 0) > now_()) continue; /* caindo de uma harpia */ const m = S.monsters[p.gar.m]; if (!m || !(m.hp > 0) || p.downed || p.gpMorto || !PRESA[p.gar.k].vale(p, m)) psSolta(p); } } catch (e) { console.warn('presa', e); } return r; }, 46312);
}

/* ---------- poses ----------
   P: h altura do quadril, x/z desvio, q/gy/gz corpo, w/ty/tz tronco, n/ny pescoço, k/hy/hz cabeça, b boca,
   m = [direita, esquerda]: [alvo, dedos para, palma para, fecha, abre, polegar, polo do cotovelo]; pe = [x, y, z, inclinação, giro]; joelho = polo das pernas */
function psMix(A, B, t, D) { const f = (a, b) => Array.isArray(a) ? a.map((v, i) => f(v, b[i] ?? 0)) : a + (b - a) * t, o = {}; for (const k in D) o[k] = f(A[k] ?? D[k], B[k] ?? D[k]); return o; }
function psCh(L, t, D) { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, A] = L[i], [b, B] = L[i + 1]; return psMix(A, B, mgSv((t - a) / (b - a)), D); }
const psLin = (a, b, t) => a + (b - a) * t;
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
    try { const F = PRESA_FIG[T.k](e, T, now - T.t0, G.monsters[T.m], now); if (F.some) return; /* dentro da barriga (js/cuelebre.js) */ const s = psHeroi(e, T.k, F, F.dir, now), x = sx + (F.dx || 0), y = sy + (F.dy || 0); ctx.imageSmoothingEnabled = true; if (!F.semSombra) softDab(ctx, x, y, F.sobe > 30 ? 10 : 14, '#000000', 0.28 / (1 + (F.sobe || 0) / 60)); if (F.afunda) { ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 140, 120, 140 + 2); ctx.ellipse(x, y + 1, 26, 6, 0, 0, Math.PI); ctx.clip(); pblit(ctx, s, x, y + F.afunda); ctx.restore(); ctx.save(); ctx.fillStyle = F.agua ? 'rgba(24,62,74,0.85)' : 'rgba(28,32,20,0.85)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 19, 5.5, 0, 0, Math.PI); ctx.ellipse(x, y + 1, 19, 2.2, 0, Math.PI, 0, true); ctx.fill(); ctx.strokeStyle = F.agua ? 'rgba(190,226,228,0.6)' : 'rgba(120,130,96,0.55)'; ctx.lineWidth = 0.8; for (let i = 0; i < 3; i++) { const t = psFr(now / 1300 + i / 3); ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.ellipse(x, y + 1, 17 + 15 * t, 4.6 + 5 * t, 0, 0, 7); ctx.stroke(); } ctx.restore(); } else if (F.rot) { ctx.save(); ctx.translate(x, y - (F.sobe || 0) - 30); ctx.rotate(F.rot); pblit(ctx, s, 0, 30); ctx.restore(); } else pblit(ctx, s, x, y - (F.sobe || 0)); if (F.depois) F.depois(ctx, x, y); e._spr = s; return; } catch (er) { if (!G.psErr) { G.psErr = 1; console.warn('presa', er); } delete G.psP[e.id]; return next(ctx, e, sx, sy, now); } }, 146255);
}
/* pedaço decepado: cabeça, antebraço ou canela do modelo, deitado no chão */
function psPedaco(R, part) { if (R.jaw) R.jaw.rotation.x = 0.35; const src = part === 'head' ? R.head : part === 'armA' ? R.A[0].el : part === 'armB' ? R.A[1].el : part === 'legL' ? R.L[0].kn : R.L[1].kn, cz = R.capuz && R.capuz.visible; if (R.capuz) R.capuz.visible = false; if (R.jaw) R.jaw.visible = true; const c = src.clone(true); c.visible = true; if (R.capuz) R.capuz.visible = cz; c.position.set(0, 0, 0); if (part === 'head') c.rotation.set(-0.5, 0.6, 0.9); else c.rotation.set(0, 0.6, Math.PI / 2); const g = new THREE.Group(); g.add(c); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g), m = bb.getCenter(new THREE.Vector3()); c.position.set(-m.x, -bb.min.y, -m.z); const s = fotoLarga(g, 36, 24, 10); s.ax = 18; s.ay = 19; return s; }
/* ---------- coisas atiradas em arco (pedra do troll, pedras da harpia) ----------
   Servidor: psAtira(k, de, x1, y1, h0, vel) guarda em S.psV e chama PS_CAI[k](v, now) na queda. Cliente: G.psV, desenhado na ordem do mundo. A sombra no chão cresce onde vai cair. */
const PS_CAI = {}, PS_PEDRA = { pedra: { r: 9.5, alto: 46, pancada: 7 }, pedrinha: { r: 4, alto: 6, pancada: 2 } };
function psAtira(k, de, x1, y1, h0, vel, ex) { const d = dist(de.x, de.y, x1, y1), ms = Math.max(420, d / vel * 1000), v = Object.assign({ k, m: de.id, x0: de.x, y0: de.y, x1, y1, at: now_() + ms }, ex || {}); (S.psV || (S.psV = [])).push(v); near(x1, y1, { t: 'psv', k, a: [de.x, de.y, x1, y1].map(q => Math.round(q * 100) / 100), h: h0, ms: Math.round(ms) }, VIEW_RADIUS + 8); return v; }
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof hostTick === 'function') Nae.gancho('hostTick', 'presa.voos', function (next, ...a) { const r = next(...a); if (S.psV && S.psV.length) { const now = now_(), V = S.psV.filter(v => now >= v.at); if (V.length) { S.psV = S.psV.filter(v => now < v.at); for (const v of V) { try { near(v.x1, v.y1, { t: 'shake', s: PS_PEDRA[v.k].pancada }); PS_CAI[v.k](v, now); } catch (e) { console.warn('presa.voo', e); } } } } return r; }, 46316);
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  G.psV = [];
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'presa.voos', function (next, m, now) { if (m.t !== 'psv') return next(m, now); G.psV.push({ k: m.k, a: m.a, h: m.h, ms: m.ms, t0: now, s: Math.random() * 9 }); if (G.psV.length > 24) G.psV.shift(); return true; }, 46317);
  function psPedra(ctx, x, y, r, gira, s, esc) { ctx.save(); ctx.translate(x, y); ctx.rotate(gira); const P = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (0.82 + 0.3 * psFr(Math.sin(i * 7.3 + s) * 43.7)); P.push([Math.cos(a) * q, Math.sin(a) * q * 0.86]); } const faz = (c, k, dx, dy) => { ctx.fillStyle = c; ctx.beginPath(); for (const [a, b] of P) ctx.lineTo(a * k + dx, b * k + dy); ctx.closePath(); ctx.fill(); }; const L = 1 - (esc || 0); faz(`rgb(${58 * L | 0},${55 * L | 0},${50 * L | 0})`, 1, 0, 0); ctx.rotate(-gira); ctx.save(); ctx.rotate(gira); faz(`rgb(${96 * L | 0},${91 * L | 0},${82 * L | 0})`, 0.8, -r * 0.1 * Math.cos(gira) - r * 0.14 * Math.sin(gira), -r * 0.14 * Math.cos(gira) + r * 0.1 * Math.sin(gira)); faz(`rgb(${126 * L | 0},${120 * L | 0},${108 * L | 0})`, 0.45, -r * 0.2 * Math.cos(gira) - r * 0.28 * Math.sin(gira), -r * 0.28 * Math.cos(gira) + r * 0.2 * Math.sin(gira)); ctx.restore(); ctx.restore(); }
  function psDesVoo(ctx, F, ox, oy, now) { const C = PS_PEDRA[F.k]; if (C.des) return C.des(ctx, F, ox, oy, now); const el = now - F.t0, p = Math.min(1, el / F.ms), A = iso(F.a[0], F.a[1]), B = iso(F.a[2], F.a[3]), x = A.sx + ox + (B.sx - A.sx) * p, y = A.sy + oy + (B.sy - A.sy) * p, X = B.sx + ox, Y = B.sy + oy, D = dayInfo(), esc = 0.62 * (D.dark || 0);
    if (el < F.ms) { const h = F.h * (1 - p) + C.alto * 4 * p * (1 - p) + 3; softDab(ctx, X, Y, C.r * (0.7 + 1.1 * p), '#000000', 0.1 + 0.3 * p); softDab(ctx, x, y, C.r, '#000000', 0.2); psPedra(ctx, x, y - h - C.r * 0.6, C.r, now / 130 + F.s, F.s, esc); return; }
    const q = (el - F.ms) / 900; if (q >= 1) return; ctx.save(); for (let i = 0; i < 16; i++) { const a = i * 2.4 + F.s, v = 0.4 + 0.9 * psFr(i * 0.618 + F.s), r = C.r * (0.12 + 0.24 * psFr(i * 0.37)), yy = -C.r * 9 * psFr(i * 0.77 + F.s) * q * (1 - q); psPedraSolta(ctx, X + Math.cos(a) * C.r * 4.6 * v * q, Y + Math.sin(a) * C.r * 2.1 * v * q + yy, r, i + q * 7, q > 0.7 ? (1 - q) / 0.3 : 1, esc); } ctx.restore(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + F.s; softDab(ctx, X + Math.cos(a) * C.r * 2.2 * q, Y + Math.sin(a) * C.r * q - 4 * q, C.r * (0.7 + 1.5 * q), '#8a7c64', 0.24 * (1 - q)); } }
  function psPedraSolta(ctx, X, Y, r, w, al, esc) { const L = (1 - esc) * (0.8 + 0.4 * psFr(w * 3.1)); ctx.globalAlpha = al; ctx.fillStyle = `rgb(${84 * L | 0},${79 * L | 0},${70 * L | 0})`; ctx.beginPath(); for (let k = 0; k < 5; k++) ctx.lineTo(X + Math.cos(w + k * 1.257) * r * (k % 2 ? 1 : 0.75), Y + Math.sin(w + k * 1.257) * r * 0.85); ctx.fill(); ctx.globalAlpha = 1; }
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'presa.voos', function (next, items, ox, oy) { next(items, ox, oy); if (!G.psV.length || !G.me || (G.me.fl || 0)) return; const now = performance.now(); for (let i = G.psV.length - 1; i >= 0; i--) { const F = G.psV[i], el = now - F.t0; if (el > F.ms + 900) { G.psV.splice(i, 1); continue; } const p = Math.min(1, el / F.ms), x = F.a[0] + (F.a[2] - F.a[0]) * p, y = F.a[1] + (F.a[3] - F.a[1]) * p; items.push({ d: x + y + 0.6, k: 0, x: Math.round(x), y: Math.round(y), sx: 0, sy: 0, fig: ctx => { if (!psOutro(ctx)) psDesVoo(ctx, F, ox, oy, now); } }); } }, 46318);
}
/* onde um ponto do modelo cai no quadro, em unidades de arte, contando do pé */
function psPonto(v) { const q = v.clone().project(R3.cam); return [(q.x * 0.5 + 0.5) * FRAME_W - FRAME_W / 2, (-q.y * 0.5 + 0.5) * FRAME_H - FOOT_Y]; }
/* mão de dedos e garras: { g, D, pg, pj } na escala k */
function psMao(s, k, co, pele, unha, o = {}) { const g = new THREE.Group(), D = [], gl = o.garra ?? 0.6, lf = P => new THREE.Mesh(kpLoft(P, { s: 12, n: 4, livre: 1, liso: 1, cor: co }), pele); g.add(lf([[0, 0.02, 0, 0.03, 0.024], [0, -0.03, 0, 0.04, 0.022], [0, -0.075, 0.002, 0.045, 0.021], [0, -0.095, 0.002, 0.03, 0.012]]));
  const ded = (l, r) => { const a = new THREE.Group(); a.add(lf([[0, 0.01, 0, r * 1.15, r * 1.1], [0, -l * 0.25, 0, r * 0.9, r * 0.9], [0, -l * 0.5, 0, r * 1.18, r * 1.12]])); const j = joint(a, 0, -l * 0.5, 0); j.add(lf([[0, 0.004, 0, r * 1.1, r], [0, -l * 0.28, 0, r * 0.82, r * 0.82], [0, -l * 0.48, 0, r * 0.55, r * 0.55]])); const u = mesh(coneG(r * 0.85, l * gl, 7), unha, 0, -l * (0.4 + gl / 2), -r * 0.25); u.rotation.x = Math.PI - 0.18; j.add(u); return [a, j]; }, e = o.gordo || 1;
  [[-0.031, -0.082, 0.1], [-0.011, -0.088, 0.116], [0.01, -0.087, 0.11], [0.03, -0.08, 0.09]].forEach(([x, y, l]) => { const [a, j] = ded(l, 0.0098 * e); a.position.set(-s * x, y, 0.002); g.add(a); D.push([a, j, 0, -s * x]); }); const [pg, pj] = ded(0.082, 0.0115 * e); pg.position.set(-s * 0.031, -0.026, 0.006); g.add(pg); g.scale.setScalar(k); return { g, D, pg, pj }; }
/* fotografa o modelo todo em pedra */
function psPetrea(f) { const M = psPetrea.m || (psPetrea.m = new THREE.MeshStandardMaterial({ color: kpCor('#4d4a43'), roughness: 0.96, flatShading: true, side: THREE.DoubleSide })), a = R3.scene.overrideMaterial; R3.scene.overrideMaterial = M; try { return f(); } finally { R3.scene.overrideMaterial = a; } }
/* ---------- criaturas que só existem em certas horas ----------
   O sorteio comum só repõe quem morreu, e as vagas estão quase sempre cheias: sem isto os bichos da noite mal apareceriam.
   PS_NOITE = [{ tipo, zonas, quando(), cada (chance a cada volta), perto (não põe outro a menos de N casas), dist, total }] */
const PS_NOITE = [], PS_NOITE_MS = 15000;
function psNoite(now) {
  if (now < (S.psNT || 0)) return; S.psNT = now + PS_NOITE_MS; const J = Object.values(S.players).filter(p => !p.downed && !p.dev && !p.devHidden && !(p.fl || 0) && !inSafe(p.x, p.y) && !(typeof bdNovato === 'function' && bdNovato(p))); if (!J.length) return;
  for (const C of PS_NOITE) { if (!C.quando()) continue; const V = Object.values(S.monsters).filter(m => m.type === C.tipo && !m.bs); let n = V.length; for (const p of J) { if (n >= C.total) break; if (!C.zonas.includes((ZONES[zoneAt(p.x, p.y)] || {}).name) || Math.random() > C.cada || V.some(m => dist(m.x, m.y, p.x, p.y) < C.perto)) continue;
    for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, r = psRnd(C.dist), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, i = Math.round(y) * MAP_W + Math.round(x); if (x < 6 || y < 6 || x > MAP_W - 7 || y > MAP_H - 7 || !C.zonas.includes((ZONES[zoneAt(x, y)] || {}).name) || !REACH[i] || !monStand(x, y, null) || inSafe(x, y) || J.some(q => dist(q.x, q.y, x, y) < C.dist[0] - 4)) continue; const m = S.monsters[spawnAt(C.tipo, x, y)]; m.psN = 1; V.push(m); n++; break; } } }
}
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof hostTick === 'function') Nae.gancho('hostTick', 'presa.noite', function (next, ...a) { const r = next(...a); try { psNoite(now_()); } catch (e) { console.warn('presa.noite', e); } return r; }, 46319);
