// ============================================================
//  CARROÇA ARTICULADA (lista 33, v1.321.0)
//  · O conjunto tem rumo próprio: segue o caminho andado, nunca o olhar do personagem (antes o mouse girava a carroça).
//  · Duas partes: os cavalos com os varais (ou a lança da parelha) e a caixa, presa atrás por um engate. Na curva os cavalos
//    viram primeiro e a caixa vem por dentro, até cerca de 45 graus de dobra.
//  · 32 direções no mundo (antes 8, nenhuma alinhada com as estradas) e a dobra em passos de 11 graus.
//  · Curva com raio: quanto mais rápido, mais aberta; numa curva fechada ela mesma reduz. Em estrada, com a direção mais ou
//    menos certa, os cavalos acertam o rumo pela estrada.
//  · Parelha lado a lado, uma de cada lado da lança. Estacionada, fica no rumo em que parou, com os cavalos no lugar.
// ============================================================
const CAR = { dirs: 32, art: 4, passo: Math.PI / 16, par: 0.36, piv: -0.82, z: -1.5, L: 0.74, raio: 1.8, giroMin: 0.9, dobraMax: Math.PI / 4, estr: { da: [0, 0.1, -0.1, 0.22, -0.22, 0.36, -0.36, 0.5, -0.5], ate: 4.4, mescla: 0.75 } };
const carNorm = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/* ângulo no mundo de uma das 8 direções dos bonecos */
const carAng8 = d => { const th = (d | 0) * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th); return Math.atan2(sy - sx / 2, sy + sx / 2); };

/* ================= SERVIDOR ================= */
/* onde ficam os cavalos em volta da carroça parada na casa ci, no rumo a */
function carLugar(ci, a, k, n) { const cx = ci % MAP_W, cy = Math.floor(ci / MAP_W), ux = Math.cos(a), uy = Math.sin(a), lado = n > 1 ? (k ? 1 : -1) * CAR.par : 0; return { x: cx - ux * CAR.z - uy * lado, y: cy - uy * CAR.z + ux * lado }; }
/* rumo de quem estaciona: o do caminho; se a frente estiver tapada, tenta os outros */
function carRumoLivre(ci, a) { for (const da of [0, 0.39, -0.39, 0.79, -0.79, 1.57, -1.57, 2.36, -2.36, Math.PI]) { const q = carLugar(ci, a + da, 0, 1); if (typeof c26Livre !== 'function' || c26Livre(q.x, q.y)) return carNorm(a + da); } return a; }
if (typeof c26Poe === 'function' && typeof S !== 'undefined') {
  c26Poe = function (H) { const E = c26E(), cr = hd6Carroca(H); if (!cr || E.puxa) return; const L = c26Atrelados(); if (!L.length) return; if (E.ang == null) E.ang = carRumoLivre(cr.i, 0);
    L.forEach((h, k) => { const r = cvRt(h), q = carLugar(cr.i, E.ang, k, L.length); r.x = h.x = q.x; r.y = h.y = q.y; r.a = E.ang; r.dir = dirFromVecS(Math.cos(E.ang), Math.sin(E.ang)); r.n = 0; r.alvo = null; r.foge = null; r.susto = 0; h.pasta = 0; }); };
  /* a vaga é a casa em que a carroça já está, atrás dos cavalos; se não couber, a mais perto */
  const _vg = c26Vaga; c26Vaga = function (p) { const r = p && p.cav && S.cvR[p.cav]; if (r && r.a != null && cvPuxa(p)) { const x = Math.round(p.x + Math.cos(r.a) * CAR.z), y = Math.round(p.y + Math.sin(r.a) * CAR.z); if (c26Livre(x, y)) return y * MAP_W + x; } return _vg.apply(this, arguments); };
  const _es = c26Estaciona; c26Estaciona = function (p, H) { const E = c26E(), r = p && p.cav && S.cvR[p.cav], a = r && r.a != null ? r.a : null, era = E.puxa, res = _es.apply(this, arguments); if (era && !E.puxa) { const cr = hd6Carroca(H); if (cr) E.ang = carRumoLivre(cr.i, a != null ? a : E.ang || 0); hdApply(); c26Poe(H); hd6Sync(); } return res; };
  /* quem conduz fica entre os cavalos, no meio da parelha */
  const _so = c26Sobe; c26Sobe = function (p, h) { const H = hdRec(), E = c26E(), cr = H && hd6Carroca(H), r = cvRt(h); if (cr && E.ang != null) { const q = carLugar(cr.i, E.ang, 0, 1); if (c26Livre(q.x, q.y)) { r.x = q.x; r.y = q.y; } r.a = E.ang; } return _so.apply(this, arguments); };
  /* rumo do caminho de quem monta, no servidor */
  if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'carroca.rumo', function (next, from, m) { const p = S.players && S.players[from]; if (p && p.cav && m && m.t === 'mv' && m.w) { const r = S.cvR[p.cav], dx = +m.x - p.x, dy = +m.y - p.y, d = Math.hypot(dx, dy); if (r && d > 0.03 && d < 3) r.a = isFinite(m.ca) ? +m.ca : Math.atan2(dy, dx); } return next(from, m); }, 42020);
}

/* ================= CLIENTE ================= */
/* pontos de estrada à frente num rumo: quanto mais longe e mais no meio, melhor */
function carEstrada(x, y, a) { let s = 0, n = 0; const ux = Math.cos(a), uy = Math.sin(a); for (let d = 0.8; d <= CAR.estr.ate; d += 0.45) { n += 2; const px = x + ux * d, py = y + uy * d; if (!cavEstradaEm(px, py)) { s -= 0.5; continue; } s++; if (cavEstradaEm(px - uy * 0.75, py + ux * 0.75)) s += 0.5; if (cavEstradaEm(px + uy * 0.75, py - ux * 0.75)) s += 0.5; } return s / n; }
function carRumo(x, y, a) { if (typeof cavEstradaEm !== 'function' || !cavEstradaEm(x, y)) return a; let best = a, bs = -1; for (const da of CAR.estr.da) { const s = carEstrada(x, y, a + da) - Math.abs(da) * 0.18; if (s > bs) { bs = s; best = a + da; } } return bs < 0.45 ? a : a + carNorm(best - a) * CAR.estr.mescla; }
/* giro de quem conduz: devolve o rumo novo, sem girar no lugar */
function carGiro(C, v, me, dt) { const a0 = C.vDir ? Math.atan2(C.vDir[1], C.vDir[0]) : Math.atan2(v[1], v[0]), alvo = carRumo(me.x, me.y, Math.atan2(v[1], v[0])), d = carNorm(alvo - a0), mx = Math.max(CAR.giroMin, (C.vAt || 0) / CAR.raio) * dt, a = a0 + Math.max(-mx, Math.min(mx, d)); C.curva = Math.abs(d); C.vDir = [Math.cos(a), Math.sin(a)]; }
/* curva fechada: reduz sozinha (passo na meia-volta, trote na esquina) */
const carTopo = (C, top) => !C.curva ? top : C.curva > 1.4 ? Math.min(top, 1.6) : C.curva > 0.7 ? Math.min(top, 2.6) : top;
/* o estado do conjunto de quem conduz: a = rumo dos cavalos, b = rumo da caixa */
function carEstado(id, e, c) { G.carW = G.carW || {}; let W = G.carW[id]; const x = e.rx ?? e.x, y = e.ry ?? e.y, C = G.cav, eu = e === G.me; const now = performance.now();
  if (!W || Math.hypot(x - W.x, y - W.y) > 3 || now - W.t > 1500) { const a = eu && C.vDir && C.vAt > 0.1 ? Math.atan2(C.vDir[1], C.vDir[0]) : G.hdCarga && G.hdCarga.an != null ? G.hdCarga.an : carAng8(c.dir); W = G.carW[id] = { x, y, mx: x, my: y, a, b: a, t: now, ult: W && W.ult }; if (eu && !(C.vAt > 0.1)) C.vDir = [Math.cos(a), Math.sin(a)]; }
  const dt = Math.min(0.1, (now - W.t) / 1000); W.t = now;
  if (eu && C.vDir) W.a = Math.atan2(C.vDir[1], C.vDir[0]); else { const dx = x - W.mx, dy = y - W.my; if (dx * dx + dy * dy > 0.0064) { W.av = Math.atan2(dy, dx); W.mx = x; W.my = y; } if (W.av != null) W.a = carNorm(W.a + carNorm(W.av - W.a) * Math.min(1, dt * 9)); }
  const px = x + Math.cos(W.a) * CAR.piv, py = y + Math.sin(W.a) * CAR.piv; if (W.cx == null) { W.cx = px - Math.cos(W.b) * CAR.L; W.cy = py - Math.sin(W.b) * CAR.L; }
  const dob = Math.max(-CAR.dobraMax, Math.min(CAR.dobraMax, carNorm(Math.atan2(py - W.cy, px - W.cx) - W.a))); W.b = carNorm(W.a + dob); W.cx = px - Math.cos(W.b) * CAR.L; W.cy = py - Math.sin(W.b) * CAR.L; W.x = x; W.y = y; return W; }
/* varais (um cavalo) ou lança com balancim e canga (dois), presos aos cavalos */
function carVarais(g, par) { const M = HD3.M(), y = HD6C.boleia.vy * HD6C.escala, z0 = CAR.piv, z1 = 0.3, bar = (w, h, d, x, yy, z) => hdBox(g, M.dwood, w, h, d, x, yy, z);
  if (par) { bar(0.055, 0.055, z1 + 0.1 - z0, 0, y - 0.06, (z1 + 0.1 + z0) / 2); bar(CAR.par * 2 + 0.2, 0.05, 0.06, 0, y - 0.06, z0 + 0.1); bar(CAR.par * 2 + 0.12, 0.05, 0.06, 0, y, z1); }
  else { for (const x of [-0.25, 0.25]) bar(0.05, 0.05, z1 - z0, x, y, (z1 + z0) / 2); bar(0.56, 0.05, 0.06, 0, y, z0 + 0.03); } }
function carSprite(pel, rider, anim, fr, ia, ib, cheia, pas, pel2) { if (typeof scen3 !== 'function' || typeof mHd6Carroca !== 'function') return null; const E = rider ? cavRiderRig(rider) : null; if (rider && !E) return null; const PS = (pas || []).slice(0, 3).map(([pe, l]) => [cavRiderRig(pe, 'c' + l), l]).filter(q => q[0]), sl = (G.hdPuxa && G.hdPuxa.s) || (G.hdCarga && G.hdCarga.s) || 0;
  return scen3('cva|' + pel + '|' + (E ? E.lk : '-') + '|' + anim + '|' + fr + '|' + ia + '|' + ib + '|' + cheia + '|' + sl + '|' + PS.map(q => q[0].lk + '@' + q[1]).join(',') + '|' + (pel2 || ''), () => { const R = cavRig(pel), A = CAV.andaduras[anim], g = new THREE.Group(), cx = new THREE.Group(), t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1), Q = HD6C.boleia, zc = CAR.z - CAR.piv; let boca2 = null;
    if (pel2) { const R2 = cavRig(pel2); cavSemRider(R2); if (R2.root.parent) R2.root.parent.remove(R2.root);   /* preso à cena anterior, a boca saía no lugar errado */ R2.root.rotation.set(0, 0, 0); R2.root.position.set(0, 0, 0); cavPose(R2, anim, anim === 'parado' ? t + 0.4 : t + 0.5 / (A.hz || 1)); cavArreio(R2); R2.root.updateMatrixWorld(true); boca2 = new THREE.Vector3(-0.03, -0.03, 0.2); R2.cab.localToWorld(boca2); boca2.x += CAR.par; const h2 = R2.root.clone(true); cavSemRider(R2); h2.position.x = CAR.par; g.add(h2); }
    cavSemRider(R); R.root.rotation.set(0, 0, 0); R.root.position.set(pel2 ? -CAR.par : 0, 0, 0); cavPose(R, anim, t); g.add(R.root); cavArreio(R); carVarais(g, !!pel2);
    const cg = mHd6Carroca(6000 + (cheia ? 1 : 0) + sl * 1e5); if (cg.userData.rodas && anim !== 'parado') { const FR = CV_FR[anim] || 8, voltas = Math.max(1, Math.min((CAVJ.anim.indexOf(anim) || 1), Math.floor(FR / 2) - 1)); for (const rg of cg.userData.rodas) rg.rotation.z = -(fr / FR) * voltas * Math.PI / 4; } cg.rotation.y = -Math.PI / 2; cg.position.z = zc; cx.add(cg);
    hdBox(cx, HD3.M().dwood, 0.07, 0.06, 0.34, 0, Q.vy * HD6C.escala - 0.08, -0.14);   /* engate: da frente da caixa até os varais */
    const k = CV_K; if (E) { cavCocheiroPose(E); E.R.root.scale.setScalar(k); E.R.root.rotation.set(0, 0, 0); E.R.root.position.set(PS.length ? CVP.banco : 0, (Q.banco + 0.05) * HD6C.escala - E.hipY * k, zc + 0.26 * HD6C.escala); cx.add(E.R.root); }
    for (const [E2, l] of PS) { cavCocheiroPose(E2); if (l >= 1) cavSentadoCaixa(E2); E2.R.root.scale.setScalar(k); E2.R.root.rotation.set(0, l >= 1 ? Math.PI : 0, 0); const s = CVP.lugar[l] || CVP.lugar[0]; E2.R.root.position.set(s[0], s[1] * HD6C.escala - E2.hipY * k, zc + s[2] * HD6C.escala); cx.add(E2.R.root); }
    cx.position.z = CAR.piv; cx.rotation.y = -ib * CAR.passo; g.add(cx); g.updateMatrixWorld(true);
    if (E) for (const H of [E.R.A.hand, E.R.B.hand]) if (H) { const m = new THREE.Vector3(); H.getWorldPosition(m); const dir = cx.worldToLocal(m.clone()).x > 0, b = boca2 && dir ? boca2 : R.cab.localToWorld(new THREE.Vector3(boca2 ? 0.03 : dir ? 0.04 : -0.04, -0.03, 0.2)); cavRedea(g, m, b); }   /* rédeas: cada mão na boca do seu cavalo (ou nos dois lados do freio) */
    g.rotation.y = Math.PI / 2 - ia * 2 * Math.PI / CAR.dirs; const out = new THREE.Group(); out.add(g); return out; }); }
const carIdx = a => ((Math.round(a / (2 * Math.PI / CAR.dirs)) % CAR.dirs) + CAR.dirs) % CAR.dirs;
/* chamado pelo desenho dos cavalos (cavItems) quando o cavaleiro conduz a carroça; sem foto pronta, fica a última */
function carDesenha(id, e, c, anim, fr, pas, pel2) { const W = carEstado(id, e, c), ia = carIdx(W.a), ib = Math.max(-CAR.art, Math.min(CAR.art, Math.round(carNorm(W.b - W.a) / CAR.passo))), ch = G.hdPuxa && G.hdPuxa.n ? 1 : 0; const s = carSprite(c.pel, e, anim, fr, ia, ib, ch, pas, pel2) || (W.ia === ia ? W.ult : null) || carSprite(c.pel, e, anim, 0, ia, 0, ch, pas, pel2) || W.ult; if (s) { W.ult = s; W.ia = ia; } return s; }
/* estacionada com cavalos: o mesmo conjunto, sem cocheiro */
function carParada(items, ox, oy) { const K = G.hdCarga; if (!K || !(K.ci >= 0) || (G.hdPuxa && G.hdPuxa.id) || !(K.cav || []).length) return false; const L = K.cav.map(id => G.cvs[id]).filter(Boolean); if (!L.length || L.some(c => c.st || c.rider)) return false;
  const a = K.an || 0, fr = Math.floor(performance.now() / 500) % CV_FR.parado, ia = carIdx(a), ch = K.n ? 1 : 0, s = carSprite(L[0].pel, null, 'parado', fr, ia, 0, ch, [], L[1] && L[1].pel) || carSprite(L[0].pel, null, 'parado', 0, ia, 0, ch, [], L[1] && L[1].pel) || G.carPult; if (!s) return false; G.carPult = s;
  const q = carLugar(K.ci, ia * 2 * Math.PI / CAR.dirs, 0, 1), p = iso(q.x, q.y); items.push({ d: Math.max(q.x + q.y, K.ci % MAP_W + Math.floor(K.ci / MAP_W)) - 0.2, k: 0, o: O.HDPROTO, x: Math.round(q.x), y: Math.round(q.y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); return true; }
