// ============================================================
//  CASA DE BANHOS DO VAPOR RUBRO (Prancheta 15/12) — a fachada. Respostas do dono: Aburaya FIEL (a casa de banhos de
//  A Viagem de Chihiro), 4 andares + porão. Destoa da Baía de propósito: madeira laqueada de vermelho, reboco claro em cima,
//  telhados de telha cinza-esverdeada sobrepostos com as pontas viradas para cima, varandas vermelhas, lanternas de papel,
//  a placa 湯 (água quente) e a cortina noren na porta, a chaminé da caldeira soltando vapor e a ponte vermelha em arco até o deque.
//  A planta (os andares por dentro) está em js/baia2_int.js. Etapa 1: o prédio; as pessoas e o trabalho vêm depois da aprovação.
// ============================================================
function mAburaya(b, night) { const w = b.w, h = b.h, { H } = bldDims(b), nF = floorsOf(b), fh = H / nF, o = grp(), R = rng(b.x * 31 + b.y);
  const laca = smat(typeof baiaTinta === 'function' ? baiaTinta('#9a4636') : 'wood', '#ffffff', { bump: 0.9 }), lacaE = smat('oldplank', '#5a2c20', { bump: 1.1 }), reboco = smat('plaster', '#e2d6bc', { bump: 0.7 }), telha = smat('kawara', '#5e544a', { bump: 0.9 }), tabua = smat('oldplank', '#6a4a32', { bump: 1.2 }), vidro = smat(null, '#a8ccd2', { rough: 0.08, metal: 0.3, emissive: night ? '#ffc890' : '#000000', ei: night ? 0.7 : 0 }), pedra = smat('stoneblock', '#6a6660', { bump: 1.1 }), shoji = smat('shoji', '#f2e8d2', { bump: 0.2 }), ouro = smat(null, '#c8a24a', { metal: 0.7, rough: 0.35 }), ferro = smat('iron', '#2a2624', { bump: 0.6 }), tijolo = smat('brick', '#7a3a2a', { bump: 1 });
  const box = (m, sx, sy, sz, x, y, z) => { const q = mk(new THREE.BoxGeometry(sx, sy, sz), m); q.position.set(x, y, z); o.add(q); return q; };
  const luzM = () => smat(null, '#ffb070', { emissive: night ? '#ff7a30' : '#000000', ei: night ? 1.5 : 0.1, rough: 0.6 });
  const recuo = [0, 0, 0, 1.2], cx = w / 2, cz = h / 2;   /* o restaurante (2º) ocupa a largura toda, como por dentro */
  /* o embasamento de pedra */
  box(pedra, w + 0.5, 0.36, h + 0.5, cx, 0.18, cz);
  for (let k = 0; k < nF; k++) { const s = recuo[k] || 0, y0 = k * fh + (k ? 0 : 0.36), hh = fh - (k ? 0 : 0.36), W = w - 2 * s, D = h - 2 * s, baixo = k < 2;
    /* o corpo do andar: laca vermelha embaixo, reboco claro em cima */
    if (k === 2) { /* restaurante de vidro: piso, fundo de reboco, teto, e a sala de verdade atrás do vidro transparente */
      box(lacaE, W, 0.12, D, cx, y0 + 0.06, cz); box(reboco, W, hh, 0.12, cx, y0 + hh / 2, cz - D / 2 + 0.06); box(lacaE, W, 0.1, D, cx, y0 + hh - 0.05, cz); box(smat(null, '#ffe0a8', { emissive: '#ffc070', ei: night ? 1.0 : 0.35 }), W - 0.6, 0.02, D - 0.6, cx, y0 + hh - 0.11, cz);
      const vT = new THREE.MeshStandardMaterial({ color: 0xcfeaf0, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, depthWrite: false }); box(vT, W, hh - 0.2, 0.03, cx, y0 + hh / 2, cz + D / 2); for (const sx of [-1, 1]) box(vT, 0.03, hh - 0.2, D - 0.2, cx + sx * W / 2, y0 + hh / 2, cz);
      const gs = grp(); if (typeof abuSushiProps === 'function') abuSushiProps(gs, b, true); gs.position.set(cx - W / 2, y0 + 0.12, cz - D / 2); o.add(gs); }
    else box(k === 0 ? tabua : baixo ? laca : reboco, W, hh, D, cx, y0 + hh / 2, cz);
    /* esteios escuros e as vigas, de fora a fora */
    const nP = Math.max(3, Math.round(W / 1.5)); for (let p = 0; p <= nP; p++) { const x = cx - W / 2 + W * p / nP; box(baixo ? lacaE : laca, 0.14, hh, 0.14, x, y0 + hh / 2, cz + D / 2 + 0.03); box(baixo ? lacaE : laca, 0.14, hh, 0.14, x, y0 + hh / 2, cz - D / 2 - 0.03); }
    const nPz = Math.max(2, Math.round(D / 1.5)); for (let p = 0; p <= nPz; p++) { const z = cz - D / 2 + D * p / nPz; for (const sx of [-1, 1]) box(baixo ? lacaE : laca, 0.14, hh, 0.14, cx + sx * (W / 2 + 0.03), y0 + hh / 2, z); }
    for (const yy of [y0 + 0.08, y0 + hh * 0.55]) { box(lacaE, W + 0.1, 0.1, 0.1, cx, yy, cz + D / 2 + 0.06); for (const sx of [-1, 1]) box(lacaE, 0.1, 0.1, D + 0.1, cx + sx * (W / 2 + 0.06), yy, cz); }
    /* janelas de shoji: fileira na frente e nos lados (menos no térreo da frente, que tem a porta) */
    
    if (k !== 2) for (let p = 0; p < nP; p++) { const x = cx - W / 2 + W * (p + 0.5) / nP; if (k === 0 && Math.abs(x - cx) < 1.6) continue; const jw = W / nP * 0.62, jh = hh * 0.36, jy = y0 + hh * 0.66;
      box(shoji, jw, jh, 0.04, x, jy, cz + D / 2 + 0.05); for (let g = 1; g < 3; g++) box(lacaE, 0.03, jh, 0.05, x - jw / 2 + jw * g / 3, jy, cz + D / 2 + 0.06); box(lacaE, jw, 0.03, 0.05, x, jy, cz + D / 2 + 0.06); }
    for (let p = 0; p < nPz; p++) { const z = cz - D / 2 + D * (p + 0.5) / nPz, jd = D / nPz * 0.6, jh = hh * 0.34, jy = y0 + hh * 0.66; if (k !== 2) for (const sx of [-1, 1]) box(shoji, 0.04, jh, jd, cx + sx * (W / 2 + 0.05), jy, z); }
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
    const L0 = fz + 0.9, L1 = fz + 3.9, A = 0.6;   /* a ponte cruza as duas casas de mar até o deque */ for (let k = 0; k <= 10; k++) { const t = k / 10, z = L0 + (L1 - L0) * t, y = 0.36 + Math.sin(t * Math.PI) * A; box(smat('wood', '#7a5236', { bump: 1 }), 1.7, 0.07, (L1 - L0) / 10 + 0.04, dX, y, z); if (k % 2 === 0) for (const sx of [-1, 1]) box(laca, 0.08, 0.55, 0.08, dX + sx * 0.85, y + 0.28, z); }
    for (const sx of [-1, 1]) for (let k = 0; k < 10; k++) { const t0 = k / 10, t1 = (k + 1) / 10, z0 = L0 + (L1 - L0) * t0, z1 = L0 + (L1 - L0) * t1, y0 = 0.36 + Math.sin(t0 * Math.PI) * A + 0.55, y1 = 0.36 + Math.sin(t1 * Math.PI) * A + 0.55, r = mk(new THREE.BoxGeometry(0.07, 0.07, Math.hypot(z1 - z0, y1 - y0) + 0.02), laca); r.position.set(dX + sx * 0.85, (y0 + y1) / 2, (z0 + z1) / 2); r.rotation.x = -Math.atan2(y1 - y0, z1 - z0); o.add(r); }
    for (const sx of [-1, 1]) { const b2 = mk(new THREE.SphereGeometry(0.07, 8, 6), ouro); b2.position.set(dX + sx * 0.85, 0.36 + 0.62, L0); o.add(b2); } }
  /* a base pirata (pedido do dono: misturar a estética pirata na base) */
  { const crac = smat(null, '#a89f8c', { rough: 0.9 }), limo = smat(null, '#4a6a3a', { rough: 1 }), madeira = smat('wood', '#5a3c24', { bump: 1.1 }), corda = smat(null, '#c2a676', { rough: 1 });
    for (let k = 0; k < 60; k++) { const x = R() * w, q = mk(new THREE.SphereGeometry(0.04 + R() * 0.05, 5, 4), R() < 0.6 ? crac : limo); q.position.set(x, 0.1 + R() * 0.22, h + 0.26); q.scale.z = 0.5; o.add(q); }
    for (const [x, z, t] of [[1.0, h + 0.6, 0], [1.6, h + 0.7, 0], [1.3, h + 0.6, 1], [w - 1.2, h + 0.6, 1], [w - 1.8, h + 0.65, 0], [w - 3.6, h + 0.5, 2]]) { if (t === 0) { const b2 = mk(new THREE.CylinderGeometry(0.26, 0.22, 0.62, 12), madeira); b2.position.set(x, 0.67, z); o.add(b2); for (const yy of [0.5, 0.84]) { const a = mk(new THREE.TorusGeometry(0.255, 0.015, 4, 14), ferro); a.rotation.x = Math.PI / 2; a.position.set(x, yy, z); o.add(a); } } else if (t === 1) box(madeira, 0.55, 0.5, 0.55, x, 0.61, z); else for (let q = 0; q < 4; q++) { const a = mk(new THREE.TorusGeometry(0.28 - q * 0.05, 0.035, 5, 16), corda); a.rotation.x = Math.PI / 2; a.position.set(x, 0.38 + q * 0.03, z); o.add(a); } }
    { const rg = new THREE.PlaneGeometry(2.2, 1.4, 10, 6), P = rg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 3) * 0.06 + Math.sin(P.getY(i) * 4) * 0.04); const rede = mk(rg, smat(null, '#8a7a5a', { rough: 1, wireframe: true })); rede.position.set(w * 0.22, 1.5, h + 0.07); o.add(rede); }
    { const an = grp(), af = ferro; const haste = mk(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), af); haste.position.y = 0.65; an.add(haste); const ar = mk(new THREE.TorusGeometry(0.42, 0.05, 6, 18, Math.PI), af); ar.rotation.z = Math.PI; ar.position.y = 0.2; an.add(ar); const an2 = mk(new THREE.TorusGeometry(0.1, 0.03, 5, 10), af); an2.position.y = 1.36; an.add(an2); an.rotation.z = 0.25; an.position.set(w * 0.78, 0.36, h + 0.35); o.add(an); }
    for (const x of [w * 0.38, w * 0.62]) { const g = mk(new THREE.BoxGeometry(0.2, 0.3, 0.2), ferro); g.position.set(x, 2.2, h + 0.22); o.add(g); const l = mk(new THREE.BoxGeometry(0.14, 0.22, 0.14), luzM()); l.position.set(x, 2.2, h + 0.22); o.add(l); }
    { const H2 = nF * fh, m = mk(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6), madeira); m.position.set(cx + 0.8, H2 + fh * 0.75 + 1.0, cz); o.add(m); const fl2 = mk(new THREE.PlaneGeometry(1.1, 0.7), smat('cloth', '#141210', { side: THREE.DoubleSide })); fl2.position.set(cx + 1.38, H2 + fh * 0.75 + 1.8, cz); o.add(fl2); const cav = mk(new THREE.CircleGeometry(0.16, 12), smat(null, '#ece6d6', { side: THREE.DoubleSide })); cav.position.set(cx + 1.38, H2 + fh * 0.75 + 1.82, cz + 0.01); o.add(cav); } }
  /* as bicas do térreo (pedido do dono): canos de cobre saindo da fachada da frente, com cabeça de carpa dourada, jorrando no mar */
  { const cobre = smat(null, '#b8743a', { metal: 0.7, rough: 0.35 }), agua = new THREE.MeshStandardMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.55, roughness: 0.05, emissive: 0x3a7a8a, emissiveIntensity: 0.35, depthWrite: false }), espuma = smat(null, '#f2f8fa', { rough: 0.6 }), dX0 = (typeof doorCol === 'function' ? doorCol(b) : Math.floor(w / 2)) + 0.5;
    for (const u of [dX0 - 4.6, dX0 - 2.4, dX0 + 2.4, dX0 + 4.6]) { if (u < 0.6 || u > w - 0.6) continue; const y0 = 1.25, z0 = h + 0.02;
      const cano = mk(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 10), cobre); cano.rotation.x = Math.PI / 2; cano.position.set(u, y0, z0 + 0.27); o.add(cano);
      const fl = mk(new THREE.TorusGeometry(0.1, 0.03, 6, 14), cobre); fl.position.set(u, y0, z0 + 0.02); o.add(fl);
      const cab = mk(new THREE.SphereGeometry(0.13, 10, 8), ouro); cab.scale.set(0.9, 0.85, 1.3); cab.position.set(u, y0 + 0.02, z0 + 0.6); o.add(cab); for (const sx of [-1, 1]) { const bar = mk(new THREE.ConeGeometry(0.03, 0.16, 5), ouro); bar.position.set(u + sx * 0.08, y0 - 0.06, z0 + 0.7); bar.rotation.x = 1.2; o.add(bar); } const cr = mk(new THREE.ConeGeometry(0.05, 0.18, 5), ouro); cr.position.set(u, y0 + 0.15, z0 + 0.5); cr.rotation.x = -0.6; o.add(cr);
      const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector3(u, y0 - 0.02 - t * t * (y0 + 0.3), z0 + 0.72 + t * 0.75)); }   /* o arco longo: o deque recuou e há duas casas de mar na frente */ const jato = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.055, 7, false), agua); o.add(jato);
      const sp = mk(new THREE.TorusGeometry(0.2, 0.05, 6, 16), espuma); sp.rotation.x = Math.PI / 2; sp.position.set(u, -0.27, z0 + 1.47); o.add(sp); for (let k = 0; k < 6; k++) { const g2 = mk(new THREE.SphereGeometry(0.035, 5, 4), espuma); const a = k / 6 * 6.28; g2.position.set(u + Math.cos(a) * 0.16, -0.18 + (k % 2) * 0.06, z0 + 1.47 + Math.sin(a) * 0.16); o.add(g2); } } }
  /* a chaminé da caldeira, alta, atrás no canto leste, com cintas de ferro */
  { const x = w - 1.0, z = 0.9, ch = H + 3.2; const c = mk(new THREE.CylinderGeometry(0.42, 0.55, ch, 14), tijolo); c.position.set(x, ch / 2, z); o.add(c); for (let k = 1; k < 6; k++) { const r = mk(new THREE.TorusGeometry(0.5 - k * 0.012, 0.04, 6, 18), ferro); r.rotation.x = Math.PI / 2; r.position.set(x, ch * k / 6, z); o.add(r); } const t = mk(new THREE.CylinderGeometry(0.55, 0.45, 0.25, 14), ferro); t.position.set(x, ch + 0.05, z); o.add(t); }
  return o; }
const ABU = { chamine: () => { const b = BUILDINGS.find(q => q.baia && q.baia.aburaya); if (!b) return null; return { b, u: b.w - 1.0, v: 0.9, alt: bldDims(b).H + 3.3 }; } };
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mBuilding === 'function') Nae.gancho('mBuilding', 'aburaya.fachada', function (next, b, night) { if (b && b.baia && b.baia.aburaya) { try { return mAburaya(b, night); } catch (e) { console.warn('aburaya', e); } } return next(b, night); }, 41179);
/* o vapor da chaminé (só do lado de fora, perto) */
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'aburaya.vapor', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || !G.view || (me.fl || 0) !== 0 || Math.random() > 0.3) return; const C = ABU.chamine(); if (!C || Math.abs(me.rx - C.b.x) > 40 || Math.abs(me.ry - C.b.y) > 40) return;
    const [x, y] = localToWorld(C.b, C.u, C.v), q = iso(x, y); spawnPart('smoke', q.sx + (Math.random() - 0.5) * 6, q.sy - C.alt * HV, { color: Math.random() < 0.5 ? '#f2efe8' : '#dcd6cc' });
    if (Math.random() < 0.6) { const dX0 = doorCol(C.b) + 0.5, us = [dX0 - 4.6, dX0 - 2.4, dX0 + 2.4, dX0 + 4.6], u = us[Math.floor(Math.random() * 4)], [sx2, sy2] = localToWorld(C.b, u, C.b.h + 1.47), q2 = iso(sx2, sy2); spawnPart('smoke', q2.sx + (Math.random() - 0.5) * 8, q2.sy - 4, { color: '#f4fbfc' }); } } catch (e) { } }, 35918);

/* ---- o restaurante de sushi (2º andar; pedido do dono): paredes de vidro no fundo e no lado oeste, a esteira que sai da cozinha
   e dá a volta na mesa do meio com os pratinhos, e o aquário grande no lado leste ---- */
function abuSushi(o, b) { const w = b.w, h = b.h, fh = bldDims(b).H / floorsOf(b), R = rng(b.x * 17 + 3);
  /* tira as paredes do fundo e do oeste (as que a câmera vê por dentro) e põe vidro do chão ao teto */
  for (const m of o.children.slice()) { if (!m.isMesh || !m.geometry) continue; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z, sy = bb.max.y - bb.min.y;
    if (sy > 1.2 && ((bb.max.z < 0.45 && sx > 1.2) || (bb.max.x < 0.45 && sz > 1.2))) o.remove(m); }
  const vidro = new THREE.MeshStandardMaterial({ color: 0xb8dce4, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, depthWrite: false }), quadro = smat('wood', '#3a2418', { bump: 0.8 }), hh = Math.max(2.4, fh - 0.25);
  const bx = (m, a, c, d, x, y, z) => { const q = mk(new THREE.BoxGeometry(a, c, d), m); q.position.set(x, y, z); o.add(q); return q; };
  bx(vidro, w, hh - 0.3, 0.04, w / 2, 0.3 + (hh - 0.3) / 2, 0.06); bx(vidro, 0.04, hh - 0.3, h, 0.06, 0.3 + (hh - 0.3) / 2, h / 2);
  bx(quadro, w, 0.3, 0.12, w / 2, 0.15, 0.06); bx(quadro, 0.12, 0.3, h, 0.06, 0.15, h / 2); bx(quadro, w, 0.1, 0.12, w / 2, hh, 0.06); bx(quadro, 0.12, 0.1, h, 0.06, hh, h / 2);
  for (let x = 0; x <= w + 0.01; x += 1.5) bx(quadro, 0.08, hh, 0.1, x, hh / 2, 0.06); for (let z = 0; z <= h + 0.01; z += 1.5) bx(quadro, 0.1, hh, 0.08, 0.06, hh / 2, z);
  abuSushiProps(o, b, false); }
function abuSushiProps(o, b, ext) { const w = b.w, h = b.h, fh = bldDims(b).H / floorsOf(b), R = rng(b.x * 17 + 3), hh = Math.max(2.4, fh - 0.25), quadro = smat('wood', '#3a2418', { bump: 0.8 });
  const bx = (m, a, c, d, x, y, z) => { const q = mk(new THREE.BoxGeometry(a, c, d), m); q.position.set(x, y, z); o.add(q); return q; };
  if (ext) { /* por fora não há os móveis da planta: banquinhos e a cozinha em versão simples */ const ban = smat(null, '#a8322a', { rough: 0.5 }), pe = smat(null, '#3a2a20', { rough: 0.6 }); for (const [u, v] of [[6, 1], [7, 1], [8, 1], [9, 1], [6, 4], [7, 4], [8, 4], [9, 4], [4, 2], [4, 3], [11, 2], [11, 3]]) { bx(ban, 0.3, 0.06, 0.3, u + 0.5, 0.55, v + 0.5); bx(pe, 0.06, 0.52, 0.06, u + 0.5, 0.26, v + 0.5); }
    bx(smat('wood', '#6a4a30', { bump: 0.6 }), 3, 0.95, 0.8, 3.5, 0.475, 1.5); bx(smat(null, '#8a8a8a', { metal: 0.6, rough: 0.4 }), 1.2, 1.0, 0.8, 2.6, 0.5, 0.45); }
  /* a mesa do meio e a esteira em volta (u 5,2–9,8 · v 1,6–3,4), mais o trecho que vem da cozinha */
  const u0 = 5.2, u1 = 9.8, v0 = 1.6, v1 = 3.4, ym = 0.78, mesa = smat('wood', '#8a5a34', { bump: 0.6 }), esteira = smat(null, '#3a3836', { rough: 0.6, metal: 0.3 }), aco = smat(null, '#b8b4ac', { metal: 0.8, rough: 0.3 });
  bx(mesa, u1 - u0 - 0.9, 0.08, v1 - v0 - 0.9, (u0 + u1) / 2, ym + 0.04, (v0 + v1) / 2); bx(mesa, u1 - u0 + 0.5, ym - 0.05, v1 - v0 + 0.5, (u0 + u1) / 2, (ym - 0.05) / 2, (v0 + v1) / 2);
  const caminho = []; { const P = abuEstPer(); for (let d = 0; d < P; d += 0.25) caminho.push(abuEstPos(d)); }   /* 16/12: esteira de cantos curvos (pedido do dono) */
  for (const [u, v] of [[u0, v0], [u1, v1]]) { }
  { const P = abuEstPer(), n = Math.ceil(P / 0.12); for (let k = 0; k < n; k++) { const [ua, va] = abuEstPos(k * P / n), [ub, vb] = abuEstPos((k + 1) * P / n), L2 = Math.hypot(ub - ua, vb - va), q = mk(new THREE.BoxGeometry(L2 + 0.02, 0.06, 0.36), esteira); q.position.set((ua + ub) / 2, ym, (va + vb) / 2); q.rotation.y = -Math.atan2(vb - va, ub - ua); o.add(q);
      for (const off of [-0.2, 0.2]) { const nx = -(vb - va) / L2 * off, nz = (ub - ua) / L2 * off, r = mk(new THREE.BoxGeometry(L2 + 0.02, 0.05, 0.04), aco); r.position.set((ua + ub) / 2 + nx, ym + 0.04, (va + vb) / 2 + nz); r.rotation.y = -Math.atan2(vb - va, ub - ua); o.add(r); } } }
  bx(esteira, u0 + ABU_EST.r - 4.9, 0.06, 0.36, (4.9 + u0 + ABU_EST.r) / 2, ym, v0);   /* o trecho da cozinha até a volta */
  /* (os trilhos de aço acompanham a curva, acima) */
  /* os pratinhos com o sushi, de cores pelo preço */
  const cores = ['#e8e2d6', '#c8302a', '#2a5a9a', '#c8a24a', '#3a7a4a'], arroz = smat(null, '#f4f0e6', { rough: 0.8 }), peixe = [smat(null, '#f08a5a', { rough: 0.5 }), smat(null, '#c83a3a', { rough: 0.5 }), smat(null, '#f2d89a', { rough: 0.5 }), smat(null, '#2a2a2a', { rough: 0.7 })];
  for (let k = 0; ext && k < caminho.length; k += 2) {   /* por dentro os pratinhos andam (js/aburaya2.js); parados só na vista de fora */ if (R() < 0.25) continue; const [u, v] = caminho[k], p = mk(new THREE.CylinderGeometry(0.14, 0.11, 0.03, 12), smat(null, cores[Math.floor(R() * cores.length)], { rough: 0.4 })); p.position.set(u, ym + 0.05, v); o.add(p);
    for (const d of [-0.05, 0.05]) { const a = mk(new THREE.BoxGeometry(0.08, 0.04, 0.05), arroz); a.position.set(u + d, ym + 0.085, v); o.add(a); const f = mk(new THREE.BoxGeometry(0.09, 0.02, 0.055), peixe[Math.floor(R() * 4)]); f.position.set(u + d, ym + 0.115, v); o.add(f); } }
  /* detalhes: vigas no teto, lanternas vermelhas sobre a esteira, a cortina noren da cozinha com as plaquinhas do cardápio,
     a vitrine de peixe e o atum inteiro na tábua do sushiman, molho de soja e chá na mesa */
  { const viga = smat('wood', '#3a2418', { bump: 1 }), papel = smat(null, '#c8302a', { emissive: '#ff5a30', ei: 0.6, rough: 0.7 }), fio = smat(null, '#2a2420', { rough: 1 }), indigo = smat('cloth', '#2a4470', { bump: 0.3, side: THREE.DoubleSide }), placa = smat('wood', '#c8a878', { bump: 0.4 }), tinta = smat(null, '#2a1a12', { rough: 1 });
    /* sem vigas (cortavam a vista) */
    for (const u of [6, 7.5, 9]) { const l = mk(new THREE.CylinderGeometry(0.17, 0.17, 0.36, 12), papel); l.position.set(u, hh - 0.75, (v0 + v1) / 2); o.add(l); for (const yy of [-0.19, 0.19]) bx(viga, 0.3, 0.03, 0.3, u, hh - 0.75 + yy, (v0 + v1) / 2); bx(fio, 0.015, 0.5, 0.015, u, hh - 0.32, (v0 + v1) / 2); }
    for (let k = 0; k < 4; k++) { const n = mk(new THREE.PlaneGeometry(0.68, 0.7), indigo); n.position.set(2.4 + k * 0.72, hh - 0.5, 1.02); o.add(n); }
    bx(viga, 3.2, 0.12, 0.12, 3.5, hh - 0.12, 1.0); for (let k = 0; k < 7; k++) { const pl = bx(placa, 0.3, 0.42, 0.03, 2.1 + k * 0.45, hh - 0.95 - (k % 2) * 0.05, 0.98); for (let q = 0; q < 3; q++) bx(tinta, 0.04, 0.22, 0.005, 2.06 + k * 0.45 + q * 0.06, hh - 0.95 - (k % 2) * 0.05, 0.998); }
    { const vit = new THREE.MeshStandardMaterial({ color: 0xdff4f8, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }); bx(vit, 2.2, 0.32, 0.42, 3.5, 1.12, 1.55); const cor = ['#f08a5a', '#c83a3a', '#f2d89a', '#e8e2d6']; for (let k = 0; k < 8; k++) bx(smat(null, cor[k % 4], { rough: 0.4 }), 0.22, 0.06, 0.16, 2.6 + k * 0.25, 1.0, 1.55); }
    { const tab = bx(smat('wood', '#c8a070', { bump: 0.5 }), 1.4, 0.06, 0.5, 3.4, 0.98, 0.55); const atum = mk(new THREE.SphereGeometry(0.2, 12, 8), smat(null, '#5a6a7a', { rough: 0.4, metal: 0.2 })); atum.scale.set(3.2, 1, 1.1); atum.position.set(3.3, 1.2, 0.55); o.add(atum); const rb = mk(new THREE.ConeGeometry(0.16, 0.3, 4), smat(null, '#4a5a6a', { rough: 0.4 })); rb.rotation.z = Math.PI / 2; rb.position.set(3.95, 1.2, 0.55); o.add(rb); const fa = bx(smat(null, '#d8dcde', { metal: 0.9, rough: 0.2 }), 0.45, 0.01, 0.05, 2.6, 1.02, 0.7); fa.rotation.y = 0.4; }
    for (let u = u0 + 0.6; u < u1 - 0.4; u += 0.9) { const sh = mk(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 8), smat(null, '#2a1a12', { rough: 0.3 })); sh.position.set(u, ym + 0.14, (v0 + v1) / 2 - 0.15); o.add(sh); const ch = mk(new THREE.CylinderGeometry(0.045, 0.04, 0.07, 10), smat(null, '#5a7a4a', { rough: 0.5 })); ch.position.set(u + 0.3, ym + 0.12, (v0 + v1) / 2 + 0.15); o.add(ch); } }
  /* o aquário grande no lado leste: armário de madeira, vidro, água azul, areia, pedras, algas, peixes e bolhas */
  { const a0 = 12.3, a1 = 14.7, z0 = 0.9, z1 = 4.7, yb = 0.5, ya = 2.3, A = a1 - a0, Z = z1 - z0, Y = ya - yb, ax = (a0 + a1) / 2, az = (z0 + z1) / 2;
    bx(quadro, A + 0.1, yb, Z + 0.1, ax, yb / 2, az); bx(quadro, A + 0.1, 0.14, Z + 0.1, ax, ya + 0.07, az);
    const agua = new THREE.MeshStandardMaterial({ color: 0x3a8ab8, transparent: true, opacity: 0.32, roughness: 0.1, emissive: 0x0a3a5a, emissiveIntensity: 0.4, depthWrite: false }); bx(agua, A - 0.06, Y - 0.12, Z - 0.06, ax, yb + (Y - 0.12) / 2, az);
    bx(new THREE.MeshStandardMaterial({ color: 0xd8f0f4, transparent: true, opacity: 0.12, roughness: 0.02, depthWrite: false }), A, Y, Z, ax, yb + Y / 2, az);
    bx(smat(null, '#d8c49a', { rough: 1 }), A - 0.08, 0.1, Z - 0.08, ax, yb + 0.05, az);
    for (let k = 0; k < 6; k++) { const q = mk(new THREE.DodecahedronGeometry(0.1 + R() * 0.12), smat('rock', '#6a6660', { bump: 1 })); q.position.set(a0 + 0.2 + R() * (A - 0.4), yb + 0.14, z0 + 0.2 + R() * (Z - 0.4)); o.add(q); }
    for (let k = 0; k < 10; k++) { const hgt = 0.5 + R() * 0.9, q = mk(new THREE.CylinderGeometry(0.015, 0.03, hgt, 4), smat(null, R() < 0.5 ? '#3a8a4a' : '#5aa04a', { rough: 0.8 })); q.position.set(a0 + 0.2 + R() * (A - 0.4), yb + 0.1 + hgt / 2, z0 + 0.2 + R() * (Z - 0.4)); q.rotation.z = (R() - 0.5) * 0.3; o.add(q); }
    for (let k = 0; k < 14; k++) { const c = ['#f08a2a', '#f2d24a', '#3a8ad8', '#e84a6a', '#ececec'][k % 5], g = grp(), corpo = mk(new THREE.SphereGeometry(0.07, 8, 6), smat(null, c, { rough: 0.4 })); corpo.scale.set(1.6, 1, 0.6); g.add(corpo); const rabo = mk(new THREE.ConeGeometry(0.05, 0.08, 4), smat(null, c, { rough: 0.4 })); rabo.rotation.z = Math.PI / 2; rabo.position.x = -0.13; g.add(rabo); g.position.set(a0 + 0.3 + R() * (A - 0.6), yb + 0.4 + R() * (Y - 0.7), z0 + 0.3 + R() * (Z - 0.6)); g.rotation.y = R() * 6.28; o.add(g); }
    for (let k = 0; k < 12; k++) { const q = mk(new THREE.SphereGeometry(0.02 + R() * 0.02, 5, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); q.position.set(a0 + 0.4 + (k % 3) * 0.6, yb + 0.3 + R() * (Y - 0.5), z0 + 0.5 + R() * (Z - 1)); o.add(q); }
    bx(smat(null, '#e8f4ff', { emissive: '#9ad0ff', ei: 1.2 }), A - 0.3, 0.04, 0.12, ax, ya - 0.02, az); } }
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mInterior === 'function') Nae.gancho('mInterior', 'aburaya.sushi', function (next, b, fl, ...r) { const o = next(b, fl, ...r); try { if (b && b.baia && b.baia.aburaya && fl === 2) abuSushi(o, b); } catch (e) { console.warn('aburaya sushi', e); } return o; }, 41177);

/* ---- o banho grande (1º andar; pedido do dono: desenvolver a estética): como nos banhos públicos japoneses, um mural do monte nevado
   com ondas no fundo, lambri de madeira escura, a bacia de pedra com a bica de bambu, lanternas de pedra (tōrō), caminho de pedras,
   lanternas de papel penduradas e vigas no teto ---- */
function abuMural() { if (ABU.mural) return ABU.mural; const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d');
  const ceu = g.createLinearGradient(0, 0, 0, 384); ceu.addColorStop(0, '#9cc8e0'); ceu.addColorStop(0.65, '#f2e6c8'); ceu.addColorStop(1, '#f2e6c8'); g.fillStyle = ceu; g.fillRect(0, 0, 1024, 384);
  g.fillStyle = '#d8502a'; g.beginPath(); g.arc(820, 90, 38, 0, 7); g.fill();
  for (const [x, y, r] of [[160, 70, 40], [210, 60, 52], [260, 74, 36], [600, 50, 30], [640, 44, 40]]) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.55, 0, 0, 7); g.fill(); }
  g.fillStyle = '#3a5a8a'; g.beginPath(); g.moveTo(250, 330); g.lineTo(470, 100); g.lineTo(540, 100); g.lineTo(780, 330); g.closePath(); g.fill();
  g.fillStyle = '#f6f4ee'; g.beginPath(); g.moveTo(420, 152); g.lineTo(470, 100); g.lineTo(540, 100); g.lineTo(592, 152); for (let k = 0; k <= 6; k++) g.lineTo(592 - k * 28.6, 152 + (k % 2 ? 22 : 0)); g.closePath(); g.fill();
  g.fillStyle = '#2a4a7a'; g.fillRect(0, 300, 1024, 84);
  for (let k = 0; k < 9; k++) { const x = k * 125 - 20; g.fillStyle = '#2a5a9a'; g.beginPath(); g.moveTo(x, 384); g.quadraticCurveTo(x + 30, 250, x + 110, 268); g.quadraticCurveTo(x + 70, 280, x + 80, 320); g.quadraticCurveTo(x + 95, 300, x + 125, 384); g.fill();
    g.strokeStyle = '#f2f4f0'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 18, 330); g.quadraticCurveTo(x + 40, 262, x + 108, 268); g.stroke(); for (let q = 0; q < 5; q++) { g.fillStyle = '#f2f4f0'; g.beginPath(); g.arc(x + 70 + q * 9, 262 + (q % 2) * 4, 4, 0, 7); g.fill(); } }
  g.strokeStyle = '#3a2418'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 370);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return ABU.mural = t; }
function abuBanho(o, b) { const w = b.w, h = b.h, fh = bldDims(b).H / floorsOf(b), hh = Math.max(2.4, fh - 0.25), R = rng(b.x * 13 + 5);
  const bx = (m, a, c, d, x, y, z) => { const q = mk(new THREE.BoxGeometry(a, c, d), m); q.position.set(x, y, z); o.add(q); return q; };
  const madeira = smat('wood', '#3a2418', { bump: 0.9 }), pedra = smat('stoneblock', '#8a867c', { bump: 1 }), bambu = smat(null, '#7a9a4a', { rough: 0.6 }), agua = new THREE.MeshStandardMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.6, roughness: 0.05, depthWrite: false });
  /* lambri de madeira escura no fundo e no lado oeste, e o mural sobre ele */
  bx(madeira, w - 0.4, 1.0, 0.06, w / 2 + 0.2, 0.5, 0.25); bx(madeira, 0.06, 1.0, h - 0.4, 0.25, 0.5, h / 2 + 0.2); for (let x = 0.5; x < w; x += 0.6) bx(madeira, 0.04, 1.0, 0.03, x, 0.5, 0.29);
  bx(madeira, w - 0.4, 0.08, 0.1, w / 2 + 0.2, 1.04, 0.28);
  { const m = mk(new THREE.PlaneGeometry(10.5, Math.min(2.2, hh - 1.4)), new THREE.MeshStandardMaterial({ map: abuMural(), roughness: 0.85 })); m.position.set(7.6, 1.15 + Math.min(2.2, hh - 1.4) / 2, 0.24); o.add(m); }
  /* a bica de bambu caindo na bacia de pedra do meio */
  { const p = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), bambu); p.rotation.x = 1.15; p.position.set(7.5, 1.25, 0.55); o.add(p); for (const z of [0.4, 0.62]) { const n = mk(new THREE.TorusGeometry(0.052, 0.012, 4, 10), smat(null, '#5a7a3a', { rough: 0.7 })); n.position.set(7.5, 1.25 + (0.55 - z) * 0.5, z); n.rotation.x = 1.15 + Math.PI / 2; o.add(n); }
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(new THREE.Vector3(7.5, 1.08 - t * t * 0.42, 0.88 + t * 0.12)); } o.add(mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.025, 6, false), agua)); }
  /* lanternas de pedra dos dois lados da bacia */
  for (const x of [5.6, 9.4]) { bx(pedra, 0.36, 0.1, 0.36, x, 0.05, 0.6); const c = mk(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 8), pedra); c.position.set(x, 0.35, 0.6); o.add(c); bx(pedra, 0.32, 0.06, 0.32, x, 0.62, 0.6); bx(smat(null, '#ffe2a8', { emissive: '#ffb060', ei: 1.2 }), 0.2, 0.18, 0.2, x, 0.74, 0.6); const tp = mk(new THREE.ConeGeometry(0.28, 0.2, 4), pedra); tp.rotation.y = Math.PI / 4; tp.position.set(x, 0.93, 0.6); o.add(tp); const bt = mk(new THREE.SphereGeometry(0.05, 6, 5), pedra); bt.position.set(x, 1.06, 0.6); o.add(bt); }
  /* caminho de pedras da entrada até a bacia, e seixos */
  for (let z = 1.6; z < h - 0.3; z += 0.55) { const s = mk(new THREE.CylinderGeometry(0.2 + R() * 0.06, 0.22, 0.04, 9), pedra); s.position.set(7.5 + (R() - 0.5) * 0.25, 0.02, z); s.rotation.y = R() * 3; o.add(s); }
  for (let k = 0; k < 40; k++) { const s = mk(new THREE.SphereGeometry(0.03 + R() * 0.03, 5, 4), smat(null, ['#e8e2d6', '#a8a49a', '#6a6660'][k % 3], { rough: 0.8 })); s.scale.y = 0.5; s.position.set(6.6 + R() * 1.8, 0.02, 1.3 + R() * (h - 1.6)); o.add(s); }
  /* vigas no teto e lanternas de papel claras penduradas */
  /* sem vigas: a sala aparece aberta por cima e elas cortavam a vista */
  for (const [x, z] of [[4, 2.5], [7.5, 3], [11, 2.5], [5.5, 5], [9.5, 5]]) { const l = mk(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 12), smat(null, '#f2e6c8', { emissive: '#ffd08a', ei: 0.7, rough: 0.7 })); l.position.set(x, hh - 0.8, z); o.add(l); for (const yy of [-0.2, 0.2]) bx(madeira, 0.3, 0.03, 0.3, x, hh - 0.8 + yy, z); bx(madeira, 0.015, 0.55, 0.015, x, hh - 0.33, z); } }
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mInterior === 'function') Nae.gancho('mInterior', 'aburaya.banho', function (next, b, fl, ...r) { const o = next(b, fl, ...r); try { if (b && b.baia && b.baia.aburaya && fl === 1) abuBanho(o, b); } catch (e) { console.warn('aburaya banho', e); } return o; }, 41178);

/* ---- o porão da caldeira (mais cheio, pedido do dono): montes de carvão e os canos de cobre saindo da caldeira pelas paredes ---- */
function abuPorao(o, b) { const w = b.w, h = b.h, R = rng(b.x * 7 + 11), carv = smat(null, '#1a1816', { rough: 0.9 }), cobre = smat(null, '#b8743a', { metal: 0.7, rough: 0.35 }), pa = smat('wood', '#5a3c24', { bump: 1 });
  for (const [cx, cz, r] of [[5.0, 2.4, 0.7], [8.6, 1.6, 0.55], [3.2, 3.0, 0.5]]) { const m = mk(new THREE.SphereGeometry(r, 12, 6, 0, 6.29, 0, 1.4), carv); m.scale.y = 0.55; m.position.set(cx, 0, cz); o.add(m); for (let k = 0; k < 14; k++) { const q = mk(new THREE.DodecahedronGeometry(0.06 + R() * 0.05), carv); const a = R() * 6.28, d = r * (0.7 + R() * 0.5); q.position.set(cx + Math.cos(a) * d, 0.04, cz + Math.sin(a) * d); o.add(q); } }
  { const p = mk(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), pa); p.position.set(5.9, 0.6, 2.9); p.rotation.z = 0.5; o.add(p); const lam = mk(new THREE.BoxGeometry(0.28, 0.03, 0.34), smat('iron', '#3a3634', { bump: 0.6 })); lam.position.set(5.35, 0.04, 2.95); lam.rotation.z = 0.2; o.add(lam); }
  const liga = (a, c, r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 8), cobre); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.add(q); };
  liga([7.0, 1.6, 0.6], [7.0, 2.6, 0.35], 0.09); liga([7.0, 2.6, 0.35], [13.6, 2.6, 0.35], 0.08); liga([7.0, 2.6, 0.35], [0.6, 2.6, 0.35], 0.08); liga([0.35, 2.6, 0.6], [0.35, 2.6, h - 0.6], 0.07);
  for (const x of [3.5, 10.5]) { const v = mk(new THREE.TorusGeometry(0.12, 0.025, 5, 12), smat(null, '#c8302a', { metal: 0.5 })); v.position.set(x, 2.6, 0.5); o.add(v); }
  for (const x of [2, 5, 9, 12]) { const g = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12), smat(null, '#e8dcc0', { rough: 0.4 })); g.rotation.x = Math.PI / 2; g.position.set(x, 2.35, 0.48); o.add(g); } }
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mInterior === 'function') Nae.gancho('mInterior', 'aburaya.porao', function (next, b, fl, ...r) { const o = next(b, fl, ...r); try { if (b && b.baia && b.baia.aburaya && fl === -1) abuPorao(o, b); } catch (e) { console.warn('aburaya porao', e); } return o; }, 41174);

/* ---- o andar da dona (pedido do dono): saguão de madeira nobre com sofás, mesinhas e abajures; a porta maciça; e o aposento dela
   com carpete vermelho detalhado (barra dourada, medalhão no centro, arabescos) ---- */
function abuCarpete() { if (ABU.carpete) return ABU.carpete; const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#7a1418'; g.fillRect(0, 0, 1024, 640); for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,0,4' : '170,40,40'},0.12)`; g.fillRect(Math.random() * 1024, Math.random() * 640, 2, 2); }
  const borda = (m, cor, lw) => { g.strokeStyle = cor; g.lineWidth = lw; g.strokeRect(m, m, 1024 - 2 * m, 640 - 2 * m); };
  borda(14, '#c8a24a', 10); borda(34, '#2a0a0c', 8); borda(58, '#c8a24a', 4);
  for (let x = 70; x < 960; x += 34) { g.fillStyle = '#c8a24a'; g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 10, 40); g.lineTo(x + 20, 46); g.lineTo(x + 10, 52); g.fill(); g.beginPath(); g.moveTo(x, 594); g.lineTo(x + 10, 588); g.lineTo(x + 20, 594); g.lineTo(x + 10, 600); g.fill(); }
  g.save(); g.translate(512, 320); for (const [r, cor] of [[190, '#c8a24a'], [178, '#4a0a10'], [150, '#a8282a'], [118, '#c8a24a'], [104, '#2a0a0c'], [70, '#d8b860'], [40, '#7a1418']]) { g.fillStyle = cor; g.beginPath(); g.ellipse(0, 0, r * 1.5, r, 0, 0, 7); g.fill(); }
  for (let k = 0; k < 16; k++) { g.save(); g.rotate(k / 16 * 6.283); g.fillStyle = '#c8a24a'; g.beginPath(); g.ellipse(130, 0, 26, 9, 0, 0, 7); g.fill(); g.restore(); } g.restore();
  for (const [x, y] of [[150, 130], [874, 130], [150, 510], [874, 510]]) { g.strokeStyle = '#c8a24a'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y, 18 + k * 16, 0, 7); g.stroke(); } g.fillStyle = '#d8b860'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,162,74,0.55)'; g.lineWidth = 3; for (let k = 0; k < 8; k++) { const y = 120 + k * 58; g.beginPath(); g.moveTo(240, y); for (let x = 240; x <= 784; x += 24) g.quadraticCurveTo(x + 12, y + (((x / 24) | 0) % 2 ? 10 : -10), x + 24, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return ABU.carpete = t; }
function abuDona(o, b) { const w = b.w, h = b.h, madeira = smat('wood', '#2a1610', { bump: 1.1 }), ouro = smat(null, '#c8a24a', { metal: 0.75, rough: 0.3 }), ferro = smat('iron', '#2a2624', { bump: 0.6 });
  const bx = (m, a, c, d, x, y, z) => { const q = mk(new THREE.BoxGeometry(a, c, d), m); q.position.set(x, y, z); o.add(q); return q; };
  /* o carpete vermelho no aposento (u 5,6–15) */
  { const cp = mk(new THREE.PlaneGeometry(w - 5.9, h - 0.4), new THREE.MeshStandardMaterial({ map: abuCarpete(), roughness: 0.95 })); cp.rotation.x = -Math.PI / 2; cp.position.set((5.7 + w - 0.2) / 2, 0.09, h / 2); o.add(cp); }
  /* a porta maciça no vão da parede (u 5,5 · v 2,6–3,4): batente pesado, folha grossa entalhada, aberta para dentro, cravos dourados e argola */
  { const u = 5.5, z0 = 2.55, z1 = 3.45, H = 2.25; bx(madeira, 0.34, H + 0.3, 0.16, u, (H + 0.3) / 2, z0 - 0.06); bx(madeira, 0.34, H + 0.3, 0.16, u, (H + 0.3) / 2, z1 + 0.06); bx(madeira, 0.4, 0.3, z1 - z0 + 0.44, u, H + 0.15, (z0 + z1) / 2); bx(ouro, 0.42, 0.05, z1 - z0 + 0.46, u, H + 0.02, (z0 + z1) / 2);
    const fo = new THREE.Group(); fo.position.set(u + 0.06, 0, z0); fo.rotation.y = -1.25; o.add(fo); const q = mk(new THREE.BoxGeometry(0.12, H - 0.05, z1 - z0), madeira); q.position.set(0, H / 2, (z1 - z0) / 2); fo.add(q);
    for (const [yy, zz] of [[0.5, 0.25], [0.5, 0.65], [1.2, 0.25], [1.2, 0.65], [1.9, 0.25], [1.9, 0.65]]) { const p = mk(new THREE.BoxGeometry(0.03, 0.42, 0.28), smat('wood', '#3a2016', { bump: 1.3 })); p.position.set(0.075, yy, zz); fo.add(p); }
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const c = mk(new THREE.SphereGeometry(0.022, 6, 5), ouro); c.position.set(0.08, 0.3 + k * 0.55, 0.12 + j * 0.33); fo.add(c); }
    const ar = mk(new THREE.TorusGeometry(0.07, 0.015, 6, 14), ferro); ar.rotation.y = Math.PI / 2; ar.position.set(0.09, 1.05, z1 - z0 - 0.12); fo.add(ar); }
  /* abajures nas mesinhas do saguão (cúpula de tecido, base de latão, luz quente) */
  for (const [x, z] of [[4.5, 0.5], [4.5, 5.5], [2.5, 3.5]]) { const base = mk(new THREE.CylinderGeometry(0.03, 0.07, 0.36, 8), ouro); base.position.set(x, 0.78, z); o.add(base); const cup = mk(new THREE.CylinderGeometry(0.11, 0.19, 0.22, 12, 1, true), smat('cloth', '#e8d2a8', { emissive: '#ffcf80', ei: 0.8, side: THREE.DoubleSide })); cup.position.set(x, 1.04, z); o.add(cup); } }
if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mInterior === 'function') Nae.gancho('mInterior', 'aburaya.dona', function (next, b, fl, ...r) { const o = next(b, fl, ...r); try { if (b && b.baia && b.baia.aburaya && fl === 3) abuDona(o, b); } catch (e) { console.warn('aburaya dona', e); } return o; }, 41173);

/* a esteira do sushi: retângulo de cantos arredondados (u 5,2–9,8 · v 1,6–3,4, raio 0,55); d = distância ao longo do caminho */
const ABU_EST = { u0: 5.2, u1: 9.8, v0: 1.6, v1: 3.4, r: 0.55 };
function abuEstPer() { const E = ABU_EST; return 2 * (E.u1 - E.u0 - 2 * E.r) + 2 * (E.v1 - E.v0 - 2 * E.r) + 2 * Math.PI * E.r; }
function abuEstPos(d) { const E = ABU_EST, r = E.r, a = E.u1 - E.u0 - 2 * r, b2 = E.v1 - E.v0 - 2 * r, q = Math.PI * r / 2, P = abuEstPer(); d = ((d % P) + P) % P;
  const arco = (cu, cv, a0, t) => [cu + Math.cos(a0 + t / r) * r, cv + Math.sin(a0 + t / r) * r];
  if (d < a) return [E.u0 + r + d, E.v0]; d -= a; if (d < q) return arco(E.u1 - r, E.v0 + r, -Math.PI / 2, d); d -= q;
  if (d < b2) return [E.u1, E.v0 + r + d]; d -= b2; if (d < q) return arco(E.u1 - r, E.v1 - r, 0, d); d -= q;
  if (d < a) return [E.u1 - r - d, E.v1]; d -= a; if (d < q) return arco(E.u0 + r, E.v1 - r, Math.PI / 2, d); d -= q;
  if (d < b2) return [E.u0, E.v1 - r - d]; d -= b2; return arco(E.u0 + r, E.v0 + r, Math.PI, d); }
