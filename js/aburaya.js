// ============================================================
//  CASA DE BANHOS DO VAPOR RUBRO (Prancheta 15/12) — a fachada. Respostas do dono: Aburaya FIEL (a casa de banhos de
//  A Viagem de Chihiro), 4 andares + porão. Destoa da Baía de propósito: madeira laqueada de vermelho, reboco claro em cima,
//  telhados de telha cinza-esverdeada sobrepostos com as pontas viradas para cima, varandas vermelhas, lanternas de papel,
//  a placa 湯 (água quente) e a cortina noren na porta, a chaminé da caldeira soltando vapor e a ponte vermelha em arco até o deque.
//  A planta (os andares por dentro) está em js/baia2_int.js. Etapa 1: o prédio; as pessoas e o trabalho vêm depois da aprovação.
// ============================================================
function mAburaya(b, night) { const w = b.w, h = b.h, { H } = bldDims(b), nF = floorsOf(b), fh = H / nF, o = grp(), R = rng(b.x * 31 + b.y);
  const laca = smat('wood', '#9a2a20', { bump: 0.5 }), lacaE = smat('wood', '#6e1a14', { bump: 0.6 }), reboco = smat('plaster', '#ece3cf', { bump: 0.5 }), telha = smat('kawara', '#4a5852', { bump: 0.9 }), pedra = smat('stoneblock', '#6a6660', { bump: 1.1 }), shoji = smat('shoji', '#f2e8d2', { bump: 0.2 }), ouro = smat(null, '#c8a24a', { metal: 0.7, rough: 0.35 }), ferro = smat('iron', '#2a2624', { bump: 0.6 }), tijolo = smat('brick', '#7a3a2a', { bump: 1 });
  const box = (m, sx, sy, sz, x, y, z) => { const q = mk(new THREE.BoxGeometry(sx, sy, sz), m); q.position.set(x, y, z); o.add(q); return q; };
  const luzM = () => smat(null, '#ffb070', { emissive: night ? '#ff7a30' : '#000000', ei: night ? 1.5 : 0.1, rough: 0.6 });
  const recuo = [0, 0, 0.6, 1.5], cx = w / 2, cz = h / 2;
  /* o embasamento de pedra */
  box(pedra, w + 0.5, 0.36, h + 0.5, cx, 0.18, cz);
  for (let k = 0; k < nF; k++) { const s = recuo[k] || 0, y0 = k * fh + (k ? 0 : 0.36), hh = fh - (k ? 0 : 0.36), W = w - 2 * s, D = h - 2 * s, baixo = k < 2;
    /* o corpo do andar: laca vermelha embaixo, reboco claro em cima */
    box(baixo ? laca : reboco, W, hh, D, cx, y0 + hh / 2, cz);
    /* esteios escuros e as vigas, de fora a fora */
    const nP = Math.max(3, Math.round(W / 1.5)); for (let p = 0; p <= nP; p++) { const x = cx - W / 2 + W * p / nP; box(baixo ? lacaE : laca, 0.14, hh, 0.14, x, y0 + hh / 2, cz + D / 2 + 0.03); box(baixo ? lacaE : laca, 0.14, hh, 0.14, x, y0 + hh / 2, cz - D / 2 - 0.03); }
    const nPz = Math.max(2, Math.round(D / 1.5)); for (let p = 0; p <= nPz; p++) { const z = cz - D / 2 + D * p / nPz; for (const sx of [-1, 1]) box(baixo ? lacaE : laca, 0.14, hh, 0.14, cx + sx * (W / 2 + 0.03), y0 + hh / 2, z); }
    for (const yy of [y0 + 0.08, y0 + hh * 0.55]) { box(lacaE, W + 0.1, 0.1, 0.1, cx, yy, cz + D / 2 + 0.06); for (const sx of [-1, 1]) box(lacaE, 0.1, 0.1, D + 0.1, cx + sx * (W / 2 + 0.06), yy, cz); }
    /* janelas de shoji: fileira na frente e nos lados (menos no térreo da frente, que tem a porta) */
    for (let p = 0; p < nP; p++) { const x = cx - W / 2 + W * (p + 0.5) / nP; if (k === 0 && Math.abs(x - cx) < 1.6) continue; const jw = W / nP * 0.62, jh = hh * 0.36, jy = y0 + hh * 0.66;
      box(shoji, jw, jh, 0.04, x, jy, cz + D / 2 + 0.05); for (let g = 1; g < 3; g++) box(lacaE, 0.03, jh, 0.05, x - jw / 2 + jw * g / 3, jy, cz + D / 2 + 0.06); box(lacaE, jw, 0.03, 0.05, x, jy, cz + D / 2 + 0.06); }
    for (let p = 0; p < nPz; p++) { const z = cz - D / 2 + D * (p + 0.5) / nPz, jd = D / nPz * 0.6, jh = hh * 0.34, jy = y0 + hh * 0.66; for (const sx of [-1, 1]) box(shoji, 0.04, jh, jd, cx + sx * (W / 2 + 0.05), jy, z); }
    /* o beiral de telha entre os andares (e o telhado no alto): saia inclinada com as pontas viradas para cima */
    const topo = k === nF - 1, sN = topo ? s : recuo[k + 1] || 0, Wb = W + (topo ? 1.3 : 1.6), Db = D + (topo ? 1.3 : 1.6), Wt = topo ? W * 0.2 : w - 2 * sN, Dt = topo ? 0.3 : h - 2 * sN, ey = y0 + hh, eh = topo ? fh * 0.75 : 0.55;
    const saia = mk(new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * 1.0, eh, 4, 1, true), telha); saia.rotation.y = Math.PI / 4; saia.updateMatrix(); saia.geometry.applyMatrix4(saia.matrix); saia.rotation.y = 0;
    { const P = saia.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const yv = P.getY(i), sup = yv > 0; P.setX(i, Math.sign(P.getX(i)) * (sup ? Wt : Wb) / 2); P.setZ(i, Math.sign(P.getZ(i)) * (sup ? Dt : Db) / 2); } P.needsUpdate = true; saia.geometry.computeVertexNormals(); }
    saia.position.set(cx, ey + eh / 2, cz); o.add(saia); saia.material.side = THREE.DoubleSide;
    box(lacaE, Wb + 0.05, 0.08, 0.08, cx, ey + 0.02, cz + Db / 2); box(lacaE, Wb + 0.05, 0.08, 0.08, cx, ey + 0.02, cz - Db / 2); for (const sx of [-1, 1]) box(lacaE, 0.08, 0.08, Db, cx + sx * Wb / 2, ey + 0.02, cz);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = mk(new THREE.ConeGeometry(0.1, 0.55, 6), telha); c.position.set(cx + sx * (Wb / 2 + 0.05), ey + 0.18, cz + sz * (Db / 2 + 0.05)); c.rotation.set(sz * 0.9, 0, -sx * 0.9); o.add(c); }   /* pontas viradas */
    if (topo) { box(telha, Wt + 0.4, 0.2, 0.36, cx, ey + eh + 0.08, cz); for (const sx of [-1, 1]) { const f = mk(new THREE.ConeGeometry(0.12, 0.6, 6), ouro); f.position.set(cx + sx * (Wt / 2 + 0.2), ey + eh + 0.45, cz); f.rotation.z = -sx * 0.5; o.add(f); } const bo = mk(new THREE.SphereGeometry(0.16, 10, 8), ouro); bo.position.set(cx, ey + eh + 0.4, cz); o.add(bo); }
    /* lanternas de papel vermelhas penduradas no beiral da frente */
    if (!topo) for (let p = 0; p < nP; p += 2) { const x = cx - W / 2 + W * (p + 0.5) / nP, L = mk(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 10), smat(null, '#c8302a', { emissive: night ? '#ff4020' : '#000000', ei: night ? 1.2 : 0.05, rough: 0.7 })); L.scale.set(1, 1, 1); L.position.set(x, ey - 0.3, cz + D / 2 + 0.55); o.add(L); box(ferro, 0.02, 0.18, 0.02, x, ey - 0.05, cz + D / 2 + 0.55); for (const yy of [-0.17, 0.17]) box(lacaE, 0.3, 0.03, 0.3, x, ey - 0.3 + yy, cz + D / 2 + 0.55); }
    /* varandas vermelhas no 1º e no 2º andar, na frente */
    if (k === 1 || k === 2) { const vy = y0 + 0.05, vz = cz + D / 2 + 0.45; box(lacaE, W, 0.08, 0.9, cx, vy, vz); for (let p = 0; p <= nP * 2; p++) { const x = cx - W / 2 + W * p / (nP * 2); box(laca, 0.06, 0.55, 0.06, x, vy + 0.3, vz + 0.42); } box(laca, W, 0.07, 0.08, cx, vy + 0.58, vz + 0.42); box(laca, W, 0.04, 0.04, cx, vy + 0.3, vz + 0.42); } }
  /* a entrada: pórtico com dois pilares vermelhos, telhadinho, a placa 湯 e a cortina noren */
  { const dX = (typeof doorCol === 'function' ? doorCol(b) : Math.floor(w / 2)) + 0.5, fz = h + 0.1; for (const sx of [-1, 1]) box(laca, 0.18, 2.3, 0.18, dX + sx * 0.95, 1.15, fz + 0.5); box(telha, 2.6, 0.12, 1.3, dX, 2.4, fz + 0.45); box(lacaE, 2.4, 0.16, 0.16, dX, 2.22, fz + 0.95);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#2a1a12'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#c8a24a'; g.lineWidth = 6; g.strokeRect(6, 6, 116, 116); g.fillStyle = '#f2e6c8'; g.font = 'bold 84px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('湯', 64, 70);
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; const pl = mk(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 })); pl.position.set(dX, 2.75, fz + 0.02); o.add(pl);
    for (let k = 0; k < 3; k++) { const n = mk(new THREE.PlaneGeometry(0.56, 0.95), smat('cloth', k === 1 ? '#3a5a8a' : '#2a4470', { bump: 0.3, side: THREE.DoubleSide })); n.position.set(dX - 0.6 + k * 0.6, 1.72, fz + 0.9); o.add(n); }
    /* a ponte vermelha em arco sobre a água, da porta até o deque */
    const L0 = fz + 0.9, L1 = fz + 2.8, A = 0.45; for (let k = 0; k <= 10; k++) { const t = k / 10, z = L0 + (L1 - L0) * t, y = 0.36 + Math.sin(t * Math.PI) * A; box(smat('wood', '#7a5236', { bump: 1 }), 1.7, 0.07, (L1 - L0) / 10 + 0.04, dX, y, z); if (k % 2 === 0) for (const sx of [-1, 1]) box(laca, 0.08, 0.55, 0.08, dX + sx * 0.85, y + 0.28, z); }
    for (const sx of [-1, 1]) for (let k = 0; k < 10; k++) { const t0 = k / 10, t1 = (k + 1) / 10, z0 = L0 + (L1 - L0) * t0, z1 = L0 + (L1 - L0) * t1, y0 = 0.36 + Math.sin(t0 * Math.PI) * A + 0.55, y1 = 0.36 + Math.sin(t1 * Math.PI) * A + 0.55, r = mk(new THREE.BoxGeometry(0.07, 0.07, Math.hypot(z1 - z0, y1 - y0) + 0.02), laca); r.position.set(dX + sx * 0.85, (y0 + y1) / 2, (z0 + z1) / 2); r.rotation.x = -Math.atan2(y1 - y0, z1 - z0); o.add(r); }
    for (const sx of [-1, 1]) { const b2 = mk(new THREE.SphereGeometry(0.07, 8, 6), ouro); b2.position.set(dX + sx * 0.85, 0.36 + 0.62, L0); o.add(b2); } }
  /* a chaminé da caldeira, alta, atrás no canto leste, com cintas de ferro */
  { const x = w - 1.0, z = 0.9, ch = H + 3.2; const c = mk(new THREE.CylinderGeometry(0.42, 0.55, ch, 14), tijolo); c.position.set(x, ch / 2, z); o.add(c); for (let k = 1; k < 6; k++) { const r = mk(new THREE.TorusGeometry(0.5 - k * 0.012, 0.04, 6, 18), ferro); r.rotation.x = Math.PI / 2; r.position.set(x, ch * k / 6, z); o.add(r); } const t = mk(new THREE.CylinderGeometry(0.55, 0.45, 0.25, 14), ferro); t.position.set(x, ch + 0.05, z); o.add(t); }
  return o; }
const ABU = { chamine: () => { const b = BUILDINGS.find(q => q.baia && q.baia.aburaya); if (!b) return null; return { b, u: b.w - 1.0, v: 0.9, alt: bldDims(b).H + 3.3 }; } };
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mBuilding === 'function') Nae.gancho('mBuilding', 'aburaya.fachada', function (next, b, night) { if (b && b.baia && b.baia.aburaya) { try { return mAburaya(b, night); } catch (e) { console.warn('aburaya', e); } } return next(b, night); }, 41179);
/* o vapor da chaminé (só do lado de fora, perto) */
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'aburaya.vapor', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || !G.view || (me.fl || 0) !== 0 || Math.random() > 0.3) return; const C = ABU.chamine(); if (!C || Math.abs(me.rx - C.b.x) > 40 || Math.abs(me.ry - C.b.y) > 40) return;
    const [x, y] = localToWorld(C.b, C.u, C.v), q = iso(x, y); spawnPart('smoke', q.sx + (Math.random() - 0.5) * 6, q.sy - C.alt * HV, { color: Math.random() < 0.5 ? '#f2efe8' : '#dcd6cc' }); } catch (e) { } }, 35918);
