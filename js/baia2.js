// ============================================================
//  BAÍA DA CAVEIRA REPAGINADA — etapa 2, a Rua da Baía (lista 41, 15/12). Plantas em js/baia2_int.js.
//  Aqui: a fachada nova (tábuas pintadas em pastel descascado, venezianas, toldo, lanterna, varanda com varal e rede,
//  laje com canhão, torre de vigia da Rubra, puxadinho), os móveis novos (rede de dormir e canhão) e as pontes de corda.
// ============================================================
/* textura de tábuas pintadas com a tinta descascando: a cor vem pronta (não é tingida depois), a madeira aparece nas falhas */
function baiaTinta(hex) { const kind = 'tinta' + hex; if (typeof CTX3 === 'undefined' || CTX3[kind]) return kind;
  /* 15/12 (Prancheta: "texturas de muita baixa qualidade"): refeita. Madeira com veio por baixo; a tinta, com pinceladas, descasca em lascas
     irregulares, compridas no sentido do veio e mais nas bordas das tábuas, com a borda levantada; escorridos de sujeira, sombra entre as
     tábuas, emendas com pregos enferrujados. Tudo com ruído periódico: a textura emenda sem costura ao repetir. */
  const S = 512, rows = 8, rh = S / rows, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = c.height = b.height = S; const x = c.getContext('2d'), y = b.getContext('2d'), R = rng(hashStr(kind));
  const h2 = (i, j, s) => { let n = (i * 374761393 + j * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const pn = (u, v, P, Q, s) => { const i = Math.floor(u), j = Math.floor(v), su = (u - i) * (u - i) * (3 - 2 * (u - i)), sv = (v - j) * (v - j) * (3 - 2 * (v - j)), w = (a, e) => h2(((a % P) + P) % P, ((e % Q) + Q) % Q, s); return (w(i, j) * (1 - su) + w(i + 1, j) * su) * (1 - sv) + (w(i, j + 1) * (1 - su) + w(i + 1, j + 1) * su) * sv; };
  const pc = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)), rb = Array.from({ length: rows }, () => (R() - 0.5) * 0.2), sd = Math.floor(R() * 1000);
  const im = x.createImageData(S, S), bm = y.createImageData(S, S), D = im.data, B = bm.data;
  for (let py = 0; py < S; py++) { const r = (py / rh) | 0, ly = py - r * rh, v = py / S;
    for (let px = 0; px < S; px++) { const u = px / S, o = (py * S + px) * 4;
      const gr = pn(u * 4, v * 160 + r * 0.37, 4, 160, 11 + sd) * 0.7 + pn(u * 16, v * 320, 16, 320, 13 + sd) * 0.3;
      const br = pn(u * 12, v * 64, 12, 64, 23 + sd), m = pn(u * 9, v * 40, 9, 40, 31 + sd) * 0.62 + pn(u * 22, v * 88, 22, 88, 37 + sd) * 0.38 + rb[r] + (ly < 6 || ly > rh - 8 ? 0.11 : 0);
      const peel = m > 0.66, edge = !peel && m > 0.625; let cr, cg, cb, bu;
      if (peel) { cr = 84 + 52 * gr; cg = 58 + 34 * gr; cb = 36 + 20 * gr; bu = 80 + gr * 50; }
      else { const f = (0.9 + 0.17 * br) * (edge ? 1.13 : 1); cr = pc[0] * f; cg = pc[1] * f; cb = pc[2] * f; const gv = (gr - 0.5) * 14; cr += gv; cg += gv; cb += gv; bu = edge ? 215 : 150 + br * 25; }
      const gm = pn(u * 40, v * 3, 40, 3, 53 + sd), sj = 1 - 0.24 * gm * gm * gm; cr *= sj; cg *= sj; cb *= sj * 0.97;
      if (ly > rh - 5) { const k = 0.62 + (rh - ly) * 0.07; cr *= k; cg *= k; cb *= k; bu *= 0.7; }
      if (ly < 2) { cr = 26; cg = 17; cb = 10; bu = 0; }
      D[o] = cr < 0 ? 0 : cr > 255 ? 255 : cr; D[o + 1] = cg < 0 ? 0 : cg > 255 ? 255 : cg; D[o + 2] = cb < 0 ? 0 : cb > 255 ? 255 : cb; D[o + 3] = 255; B[o] = B[o + 1] = B[o + 2] = bu; B[o + 3] = 255; } }
  x.putImageData(im, 0, 0); y.putImageData(bm, 0, 0);
  for (let r = 0; r < rows; r++) { const cut = R() * S;   /* emenda das tábuas com dois pregos e a ferrugem escorrendo */
    x.fillStyle = 'rgba(18,10,4,0.55)'; x.fillRect(cut, r * rh + 2, 1.6, rh - 2); y.fillStyle = '#000'; y.fillRect(cut, r * rh, 2, rh);
    for (const nx of [cut - 6, cut + 7]) for (const ny of [r * rh + 14, r * rh + rh - 16]) { const X = (nx + S) % S; const g = x.createLinearGradient(0, ny, 0, ny + 14); g.addColorStop(0, 'rgba(120,52,22,0.45)'); g.addColorStop(1, 'rgba(120,52,22,0)'); x.fillStyle = g; x.fillRect(X - 1.2, ny, 2.4, 14); x.fillStyle = '#3a2a1e'; x.beginPath(); x.arc(X, ny, 2.1, 0, 7); x.fill(); x.fillStyle = 'rgba(200,170,140,0.35)'; x.beginPath(); x.arc(X - 0.6, ny - 0.6, 0.8, 0, 7); x.fill(); y.fillStyle = '#fff'; y.beginPath(); y.arc(X, ny, 2, 0, 7); y.fill(); } }
  const map = new THREE.CanvasTexture(c), bump = new THREE.CanvasTexture(b); for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } map.encoding = THREE.sRGBEncoding; CTX3[kind] = { map, bump }; return kind; }

function mBaia(b, night) { const C = b.baia || {}, w = b.w, h = b.h, { H } = bldDims(b), o = grp(), nF = floorsOf(b), fh = H / nF, LJ = C.laje != null, F1 = LJ ? 1 : nF, HW = fh * F1, R = rng(b.x * 13 + b.y * 7);
  const cor = BAIA2_COR[(C.cor || 0) % 5], cor2 = BAIA2_COR[(C.cor2 != null ? C.cor2 : (C.cor || 0) + 2) % 5], tinta = smat(baiaTinta(cor), '#ffffff', { bump: 0.9 }), tinta2 = smat(baiaTinta(cor2), '#ffffff', { bump: 0.9 });
  const pau = smat('wood', '#4a3220', { bump: 1 }), pauC = smat('oldplank', '#8a6644', { bump: 1.1 }), pedra = smat('stoneblock', '#8a8276', { bump: 1.3 }), ferro = smat(null, '#1e1a16', { metal: 0.7, rough: 0.45 }), corda = smat(null, '#c2a676', { rough: 1 });
  const vidro = smat(null, night ? '#ffcc78' : '#2a3a44', { emissive: night ? '#ffb050' : '#000000', ei: night ? 1.2 : 0, rough: 0.3 }), telha = smat('shingle', ['#a8583a', '#8a4a3a', '#9a6a4a', '#7a5a4a'][Math.floor(R() * 4)], { bump: 1.4 });
  const veneziana = smat('oldplank', ['#3a6a6a', '#8a3a2a', '#3a4a7a', '#5a7a3a', '#7a5a2a'][((C.cor || 0) + 3) % 5], { bump: 1 }), dX = doorCol(b) + 0.5;
  const box = (W, Hh, D, x, y, z, m, s) => { const q = wbox(W, Hh, D, x, y, z, m, s || 1); o.add(q); return q; };
  const liga = (a, c, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.add(q); return q; };
  const cil = (r0, r1, hh, x, y, z, m, n) => { const q = mk(new THREE.CylinderGeometry(r0, r1, hh, n || 8), m); q.position.set(x, y, z); o.add(q); return q; };
  /* base de pedra com limo */
  box(w + 0.2, 0.32, h + 0.2, w / 2, 0.16, h / 2, pedra, 0.8); box(w + 0.22, 0.06, h + 0.22, w / 2, 0.06, h / 2, smat(null, '#4a5a3a', { rough: 1 }));
  /* paredes de cada andar: térreo numa cor, o de cima noutra e um pouco para fora (sacada da casa) */
  for (let f = 0; f < F1; f++) { const y0 = 0.32 + f * fh - (f ? 0.32 : 0), hh = fh - (f ? 0 : 0.32), sob = f ? 0.18 : 0, m = f ? tinta2 : tinta;
    box(w + sob * 2, hh, h + sob * 2, w / 2, y0 + hh / 2, h / 2, m, 0.55);
    box(w + sob * 2 + 0.14, 0.14, h + sob * 2 + 0.14, w / 2, y0 + hh - 0.07, h / 2, pau);   /* viga do andar */
    for (const [x, z] of [[-sob, -sob], [w + sob, -sob], [-sob, h + sob], [w + sob, h + sob]]) box(0.16, hh, 0.16, x, y0 + hh / 2, z, pau);   /* esteios dos cantos */
    /* janelas com venezianas abertas na frente e no lado oeste */
    const jan = (x, z, rot) => { const g = grp(); const fr = mk(new THREE.BoxGeometry(0.66, 0.78, 0.06), pau); g.add(fr); const vd = mk(new THREE.BoxGeometry(0.54, 0.66, 0.02), vidro); vd.position.z = 0.03; g.add(vd); for (const s of [-1, 1]) { const v = mk(new THREE.BoxGeometry(0.3, 0.74, 0.04), veneziana); v.position.set(s * 0.5, 0, 0.1); v.rotation.y = s * 0.5; g.add(v); for (let k = 0; k < 5; k++) { const r2 = mk(new THREE.BoxGeometry(0.28, 0.02, 0.05), pau); r2.position.set(s * 0.5, -0.28 + k * 0.14, 0.12); r2.rotation.y = s * 0.5; g.add(r2); } } const pr = mk(new THREE.BoxGeometry(0.8, 0.06, 0.18), pau); pr.position.set(0, -0.42, 0.08); g.add(pr); g.position.set(x, y0 + hh * 0.55, z); g.rotation.y = rot; o.add(g); };
    for (let x = 0.9; x < w - 0.5; x += 1.6) { if (!f && Math.abs(x - dX) < 0.9) continue; jan(x, h + sob + 0.04, 0); }
    for (let z = 1.0; z < h - 0.5; z += 1.8) jan(-sob - 0.04, z, -Math.PI / 2); }
  /* porta, toldo listrado e lanterna */
  { const pz = h + 0.04; box(0.95, 1.7, 0.08, dX, 0.32 + 0.85, pz, smat('oldplank', '#4a2e1a', { bump: 1.2 })); for (const y of [0.7, 1.5]) box(0.9, 0.06, 0.1, dX, 0.32 + y, pz + 0.02, ferro); box(1.15, 0.1, 0.12, dX, 0.32 + 1.75, pz, pau);
    const lona = smat('stripes', '#ffffff', { bump: 0.2, side: THREE.DoubleSide }), t = mk(new THREE.PlaneGeometry(1.7, 0.9), lona); t.position.set(dX, 0.32 + 2.05, pz + 0.42); t.rotation.x = -1.05; o.add(t); for (const s of [-1, 1]) liga([dX + s * 0.82, 0.32 + 2.25, pz], [dX + s * 0.82, 0.32 + 1.85, pz + 0.82], 0.025, pau);
    for (let k = 0; k < 7; k++) { const q = mk(new THREE.ConeGeometry(0.07, 0.16, 3), lona); q.position.set(dX - 0.75 + k * 0.25, 0.32 + 1.78, pz + 0.84); q.rotation.x = Math.PI; o.add(q); }
    liga([dX + 0.75, 0.32 + 1.7, pz + 0.02], [dX + 0.75, 0.32 + 1.7, pz + 0.3], 0.025, ferro); box(0.16, 0.22, 0.16, dX + 0.75, 0.32 + 1.52, pz + 0.3, smat(null, '#ffd98a', { emissive: night ? '#ffb040' : '#000000', ei: night ? 1.5 : 0.15, rough: 0.3 })); }
  /* varanda do andar de cima: piso em balanço, guarda-corpo, varal com roupa, rede e duas cadeiras */
  if (C.varanda && !LJ && nF > 1) { const y1 = 0.32 + fh - 0.32 + 0.04, z0 = h + 0.18, dp = 0.95; box(w + 0.36, 0.1, dp, w / 2, y1, z0 + dp / 2, pauC); for (let x = 0.2; x <= w + 0.01; x += 1) liga([x, y1 - 0.9, z0 + dp - 0.05], [x, y1, z0 + dp - 0.05], 0.05, pau);   /* mãos-francesas */
    for (let x = -0.1; x <= w + 0.1; x += 0.25) box(0.04, 0.8, 0.04, x, y1 + 0.42, z0 + dp - 0.04, pau); box(w + 0.36, 0.06, 0.08, w / 2, y1 + 0.84, z0 + dp - 0.04, pau);
    liga([0.1, y1 + 1.5, z0 + dp - 0.04], [w - 0.1, y1 + 1.55, z0 + dp - 0.04], 0.012, corda); const roupa = ['#e8e0d0', '#c84a3a', '#3a6aa8', '#e0c060', '#f2ece0', '#5a8a4a'];
    for (let k = 0; k < Math.floor(w * 1.4); k++) { const x = 0.4 + k * (w - 0.8) / Math.max(1, Math.floor(w * 1.4) - 1), hh = 0.3 + R() * 0.35, q = mk(new THREE.PlaneGeometry(0.3 + R() * 0.2, hh), smat('cloth', roupa[k % 6], { bump: 0.3, side: THREE.DoubleSide })); q.position.set(x, y1 + 1.5 - hh / 2, z0 + dp - 0.04); q.rotation.y = (R() - 0.5) * 0.4; o.add(q); }
    { const rd = smat('cloth', '#d8c08a', { bump: 0.4, side: THREE.DoubleSide }), P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push([0.3 + t * 1.6, y1 + 0.75 - Math.sin(t * Math.PI) * 0.35, z0 + 0.35]); } for (let k = 0; k < 8; k++) { const q = liga(P[k], P[k + 1], 0.13, rd); q.scale.set(1.6, 1, 0.25); } }   /* rede de dormir */
    for (const x of [w - 1.4, w - 0.8]) { box(0.36, 0.04, 0.36, x, y1 + 0.42, z0 + 0.45, pauC); box(0.36, 0.42, 0.04, x, y1 + 0.62, z0 + 0.28, pauC); for (const [a, c2] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) box(0.04, 0.4, 0.04, x + a, y1 + 0.22, z0 + 0.45 + c2, pau); } }
  /* telhado: duas águas de telha velha; na laje, piso plano com parapeito, canhão, vigia e bandeira */
  if (LJ) { const yL = 0.32 + HW - 0.32; box(w + 0.3, 0.16, h + 0.3, w / 2, yL + 0.08, h / 2, smat('stoneblock', '#9a9286', { bump: 1 }), 0.8);
    for (const [x0, z0, x1, z1] of [[0, 0, w, 0], [0, h, w, h], [0, 0, 0, h], [w, 0, w, h]]) { const L = Math.hypot(x1 - x0, z1 - z0), hz = Math.abs(z1 - z0) > 0.01; for (let k = 0.3; k < L; k += 0.6) box(hz ? 0.22 : 0.4, 0.55, hz ? 0.4 : 0.22, hz ? x0 : k, yL + 0.43, hz ? k : z0, pedra, 0.6); }   /* ameias */
    { const p = new THREE.Group(); for (const s of [-1, 1]) { const rd = mk(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), pau); rd.rotation.z = Math.PI / 2; rd.position.set(s * 0.22, 0.2, 0); p.add(rd); } const cn = mk(new THREE.CylinderGeometry(0.1, 0.14, 1.2, 10), ferro); cn.rotation.x = Math.PI / 2 - 0.12; cn.position.set(0, 0.38, 0.2); p.add(cn); p.position.set(w * 0.35, yL + 0.16, h - 0.5); o.add(p); }
    cil(0.04, 0.05, 2.2, w - 0.4, yL + 1.25, 0.4, pau, 6); { const fg = mk(new THREE.PlaneGeometry(0.8, 0.5), smat('cloth', '#141210', { side: THREE.DoubleSide })); fg.position.set(w - 0.4 + 0.42, yL + 2.1, 0.4); o.add(fg); } }
  else { const y0 = 0.32 + HW - 0.32, RH = 1.05, ov = 0.45, half = h / 2 + ov, sl = Math.atan2(RH, half), L = Math.hypot(half, RH);
    for (const sg of [-1, 1]) { const pl = mk(new THREE.BoxGeometry(w + 0.9, 0.09, L).translate(0, 0, sg * L / 2), telha); pl.rotation.x = sg * sl; pl.position.set(w / 2, y0 + RH, h / 2); o.add(pl); }
    box(w + 1, 0.16, 0.2, w / 2, y0 + RH + 0.04, h / 2, smat('shingle', '#6a3a2a', { bump: 1.2 }));
    for (const x of [-0.45, w + 0.45]) { const tri = new THREE.Shape(); tri.moveTo(-h / 2, 0); tri.lineTo(h / 2, 0); tri.lineTo(0, RH); tri.closePath(); const tg = new THREE.ShapeGeometry(tri).rotateY(Math.PI / 2); tg.translate(x < 0 ? 0 : w, y0, h / 2); o.add(mk(tg, x < 0 ? tinta2 : tinta2)); }
    { const ch = R() < 0.6; if (ch) { box(0.5, 1.1, 0.5, w * 0.75, y0 + RH + 0.2, h * 0.3, pedra, 0.6); box(0.6, 0.1, 0.6, w * 0.75, y0 + RH + 0.78, h * 0.3, pedra); } }   /* chaminé (a fumaça sai em js/baia2.js) */
    if (C.torre) { const tx = w - 1.1, tz = 1.1, th = 2.6; box(1.8, th, 1.8, tx, y0 + th / 2, tz, tinta, 0.6); box(2.3, 0.12, 2.3, tx, y0 + th + 0.06, tz, pauC); for (const [a, c2] of [[-1.05, -1.05], [1.05, -1.05], [-1.05, 1.05], [1.05, 1.05]]) cil(0.05, 0.05, 0.9, tx + a, y0 + th + 0.5, tz + c2, pau, 6); box(2.2, 0.06, 0.06, tx, y0 + th + 0.9, tz - 1.05, pau); box(2.2, 0.06, 0.06, tx, y0 + th + 0.9, tz + 1.05, pau); box(0.06, 0.06, 2.2, tx - 1.05, y0 + th + 0.9, tz, pau); box(0.06, 0.06, 2.2, tx + 1.05, y0 + th + 0.9, tz, pau);
      const tl = mk(new THREE.ConeGeometry(1.75, 0.9, 4), telha); tl.rotation.y = Math.PI / 4; tl.position.set(tx, y0 + th + 1.55, tz); o.add(tl); { const lu = mk(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 10), smat(null, '#b8903a', { metal: 0.8, rough: 0.3 })); lu.rotation.z = 1.2; lu.rotation.y = -0.6; lu.position.set(tx + 0.5, y0 + th + 0.75, tz + 0.7); o.add(lu); }
      cil(0.03, 0.04, 1.4, tx, y0 + th + 2.6, tz, pau, 6); { const fg = mk(new THREE.PlaneGeometry(0.9, 0.55), smat('cloth', '#8a1a14', { side: THREE.DoubleSide })); fg.position.set(tx + 0.47, y0 + th + 3.0, tz); o.add(fg); } } }
  /* puxadinho no lado leste: alpendre de palha em esteios, com caixotes, barris e uma rede de pesca pendurada */
  { const px = w + 0.85, H2 = 1.9, th = smat('thatch', '#a88a52', { bump: 1.6 }); for (const z of [0.4, h - 0.4]) cil(0.06, 0.07, H2, px + 0.55, 0.32 + H2 / 2, z, pau, 6); const tt = mk(new THREE.BoxGeometry(1.6, 0.12, h + 0.3), th); tt.rotation.z = -0.32; tt.position.set(px + 0.1, 0.32 + H2 + 0.18, h / 2); o.add(tt);
    for (const [x, z, s] of [[px - 0.1, 0.8, 0.5], [px + 0.25, 1.4, 0.42], [px - 0.05, 1.35, 0.36]]) box(s, s, s, x, 0.32 + s / 2, z, pauC); for (const z of [h - 1.0, h - 0.5]) { cil(0.22, 0.2, 0.6, px + 0.1, 0.32 + 0.3, z, smat('wood', '#6a4428', { bump: 1 }), 12); for (const y of [0.12, 0.48]) cil(0.225, 0.225, 0.05, px + 0.1, 0.32 + y, z, ferro, 12); }
    for (let k = 0; k <= 8; k++) liga([px + 0.62, 0.32 + H2 - 0.1, 0.6 + k * (h - 1.2) / 8], [px + 0.66, 0.32 + 0.5 + Math.abs(Math.sin(k)) * 0.2, 0.6 + k * (h - 1.2) / 8 + 0.06], 0.008, corda); }
  return o; }

if (typeof THREE !== 'undefined' && typeof Nae !== 'undefined' && typeof mBuilding === 'function') Nae.gancho('mBuilding', 'baia2.fachada', function (next, b, night) { if (b && b.baia && typeof mBaia === 'function') { try { return mBaia(b, night); } catch (e) { console.warn('baia2', e); } } return next(b, night); }, 41170);

/* móveis novos: rede de dormir (brede) e canhão (bcanhao) */
if (typeof VFURN !== 'undefined' && typeof THREE !== 'undefined') Object.assign(VFURN, {
  brede(g, f) { const pau = smat('wood', '#4a3220', { bump: 1 }), rd = smat('cloth', ['#d8c08a', '#c8603a', '#5a8aa8'][(f.i + f.j) % 3], { bump: 0.4, side: THREE.DoubleSide }), liga = (a, c, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 6), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g.add(q); return q; };
    for (const x of [-0.45, 0.45]) liga([x, 0, 0], [x, 1.1, 0], 0.04, pau); const P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push([-0.42 + t * 0.84, 0.85 - Math.sin(t * Math.PI) * 0.4, 0]); } for (let k = 0; k < 8; k++) { const q = liga(P[k], P[k + 1], 0.14, rd); q.scale.set(1.8, 1, 0.25); } },
  bcanhao(g) { const pau = smat('wood', '#5a3a22', { bump: 1 }), fe = smat(null, '#1e1a16', { metal: 0.75, rough: 0.4 }); for (const s of [-1, 1]) { const r = mk(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 12), pau); r.rotation.z = Math.PI / 2; r.position.set(s * 0.22, 0.2, 0); g.add(r); }
    const base = mk(new THREE.BoxGeometry(0.4, 0.14, 0.7), pau); base.position.y = 0.22; g.add(base); const cn = mk(new THREE.CylinderGeometry(0.09, 0.13, 1.15, 12), fe); cn.rotation.x = Math.PI / 2 - 0.1; cn.position.set(0, 0.4, 0.15); g.add(cn); const bc = mk(new THREE.TorusGeometry(0.1, 0.025, 6, 12), fe); bc.position.set(0, 0.45, 0.72); g.add(bc);
    for (const [x, z] of [[0.35, -0.3], [0.45, -0.15], [0.4, -0.45]]) { const bl = mk(new THREE.SphereGeometry(0.08, 8, 6), fe); bl.position.set(x, 0.08, z); g.add(bl); } } });

/* ---------- pontes de corda andáveis entre os andares de cima (resposta do dono: andáveis, como a passarela das Torres) ---------- */
/* [prédio A, ponto do vão em A (u, v locais), prédio B, lado de B que a ponte encontra] — A tem o vão na parede; B é laje ou também tem vão */
const BAIA2_PDEF = [['Taberna do Barril Furado', [2.5, 4], 'Armazém do Butim', 'n'], ['Caldeirão da Benta', [2.5, 0], 'Ferramentaria do Zé Bigorna', 's'], ['Armazém do Rum', [0, 2], 'Ferramentaria do Zé Bigorna', 'e']];
function baia2Pontes() { if (BAIA2_PONTES.length || typeof BUILDINGS === 'undefined') return BAIA2_PONTES; const ix = n => BUILDINGS.findIndex(b => b.name === n && b.baia);
  for (const [na, [u, v], nb, lado] of BAIA2_PDEF) { const ia = ix(na), ib = ix(nb); if (ia < 0 || ib < 0) continue; const A = BUILDINGS[ia], B = BUILDINGS[ib], [ax, ay] = localToWorld(A, u, v);
    const bx = lado === 'e' ? B.x + B.w - 0.5 : lado === 'w' ? B.x - 0.5 : ax, by = lado === 'n' ? B.y - 0.5 : lado === 's' ? B.y + B.h - 0.5 : ay, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
    const hA = bldDims(A).H / floorsOf(A), hB = bldDims(B).H / floorsOf(B);
    BAIA2_PONTES.push({ ia, ib, a: [ax, ay], b: [bx, by], d: [dx, dy], L, hA, hB, chegaA: [ax - dx * 0.8, ay - dy * 0.8], chegaB: [bx + dx * 0.8, by + dy * 0.8] }); }
  return BAIA2_PONTES; }
if (typeof Nae !== 'undefined' && typeof handleMove === 'function' && typeof S !== 'undefined') Nae.gancho('handleMove', 'baia2.ponte', function (next, p, m) { const r = next(p, m); try { if (!p || (p.fl || 0) !== 1 || p.fb == null || p.fb < 0) return r; if (now_() - (p.baPonteT || 0) < 900) return r;
    for (const P of baia2Pontes()) { const ladoA = p.fb === P.ia, ladoB = p.fb === P.ib; if (!ladoA && !ladoB) continue; const [gx, gy] = ladoA ? P.a : P.b; if (Math.hypot(p.x - gx, p.y - gy) > 0.5) continue;
      const nb = ladoA ? P.ib : P.ia, [x, y] = ladoA ? P.chegaB : P.chegaA; if (typeof canStandFloor === 'function' && !canStandFloor(x, y, nb, 1)) continue; p.baPonteT = now_(); Object.assign(p, { x, y, fb: nb, fl: 1, lastMv: now_() }); Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 1, fb: nb });
      if (now_() - (p.baPonteMsg || 0) > 60000) { p.baPonteMsg = now_(); tell(p, 'Você atravessa a ponte de corda, balançando sobre a rua, até ' + (BUILDINGS[nb].name.startsWith('Armazém') ? 'o ' : 'a ') + BUILDINGS[nb].name + '.'); } break; } } catch (e) { } return r; }, 41180);
/* o desenho: tábuas sobre duas cordas, cordas de mão, esteios nas pontas; v = índice da ponte */
if (typeof THREE !== 'undefined' && typeof NATURE !== 'undefined') { NATURE.bponte = [function (v) { const P = baia2Pontes()[v], g = grp(); if (!P) return g; const pau = smat('wood', '#4a3220', { bump: 1 }), tab = smat('oldplank', '#9a7850', { bump: 1.2 }), corda = smat(null, '#c2a676', { rough: 1 });
    const liga = (a, c, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g.add(q); return q; };
    const L = P.L, n = Math.max(6, Math.round(L * 4)), yA = P.hA + 0.36, yB = P.hB + 0.36 + 0.16, Y = t => yA + (yB - yA) * t - Math.sin(t * Math.PI) * 0.28, W = 0.55, pts = s => { const out = []; for (let k = 0; k <= 10; k++) { const t = k / 10; out.push([t * L, Y(t) + s, 0]); } return out; };
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, q = mk(new THREE.BoxGeometry(L / n * 0.8, 0.05, W * 2 * (0.95 + (k % 3) * 0.03)), tab); q.position.set(t * L, Y(t), 0); q.rotation.z = Math.atan2(Y(t + 0.01) - Y(t - 0.01), L * 0.02); g.add(q); }
    for (const s of [-1, 1]) { for (const [h0, r] of [[-0.03, 0.03], [0.8, 0.025]]) { const Q = pts(h0); for (let k = 0; k < 10; k++) liga([Q[k][0], Q[k][1], s * W], [Q[k + 1][0], Q[k + 1][1], s * W], r, corda); } for (let k = 1; k < 10; k++) { const t = k / 10; liga([t * L, Y(t), s * W], [t * L, Y(t) + 0.8, s * W], 0.012, corda); }
      for (const [t, y] of [[0, yA], [1, yB]]) liga([t * L, y - 0.6, s * (W + 0.05)], [t * L, y + 1.0, s * (W + 0.05)], 0.06, pau); }
    g.rotation.y = -Math.atan2(P.d[1], P.d[0]); return g; }, 1]; }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'baia2.pontes', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || (me.fl || 0) < 0 || Math.abs(me.rx - 605) > 60 || Math.abs(me.ry - 662) > 60 || typeof natureSprite !== 'function') return;
    baia2Pontes().forEach((P, v) => { const s = natureSprite('bponte', v); if (!s) return; const [x, y] = P.a, p = iso(x, y); items.push({ d: (P.a[0] + P.b[0]) / 2 + (P.a[1] + P.b[1]) / 2 + 0.6, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); }); } catch (e) { } }, 35911);

/* camas do andar de cima, no FIM da lista de camas (os índices das outras não mudam: mundos salvos) */
if (typeof BEDS !== 'undefined' && typeof BUILDINGS !== 'undefined' && !BEDS.some(q => q.baiaDe)) {
BUILDINGS.forEach((b, bi) => { if (!b.baia || !b.intE || b.laje != null || floorsOf(b) < 2) return;   /* lista 41: camas do andar de cima da Rua da Baía (quartos da Taberna, a casa da Benta, os aposentos da Rubra) */
    for (const f of interiorLayout(b, 1).F) if (f.t === 'bed' || f.t === 'platbed') { const fw = f.w || 1, fh = f.h || 2, cx = f.i + fw / 2, [x0, y0] = localToWorld(b, cx, f.j + 0.3), [x1, y1] = localToWorld(b, cx, f.j + fh - 0.3); BEDS.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, dx: x1 - x0, dy: y1 - y0, bi, fl: 1, t: f.t, w: fw, h: fh, baiaQ: b.name === 'Taberna do Barril Furado' ? Math.floor(f.i / 2) : -1, baiaDe: b.name }); } });
}
/* ---------- quartos da Taberna do Barril Furado: alugar por dia com o Tonho (resposta do dono: como a Pousada) ---------- */
const BAIA2Q = { preco: 4, n: 3, taberna: 'Taberna do Barril Furado' };
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.cv_tonho) NPC_DIALOG.cv_tonho.opts.splice(NPC_DIALOG.cv_tonho.opts.length - 1, 0, ['🛏 Alugar um quarto lá em cima — ' + BAIA2Q.preco + ' ouro por dia', { a: 'bfquarto' }]);
function baia2QRec() { S.estate = S.estate || {}; return S.estate.bfq || (S.estate.bfq = {}); }
function baia2QDe(p) { const Q = baia2QRec(), k = typeof estOwner === 'function' ? estOwner(p) : p.name, d = typeof estDay === 'function' ? estDay() : 0; for (const r in Q) if (Q[r] && Q[r].who === k && Q[r].until > d) return +r; return -1; }
function baia2QLivre(r) { const Q = baia2QRec()[r], d = typeof estDay === 'function' ? estDay() : 0; return !Q || !(Q.until > d); }
function baia2QSala(b, x, y) { const [u, v] = worldToLocal(b, x, y); return v < 2.6 && u >= 0 && u < 6 ? Math.floor(u / 2) : -1; }
if (typeof Nae !== 'undefined' && typeof npcAction === 'function' && typeof S !== 'undefined') Nae.gancho('npcAction', 'baia2.quarto', function (next, p, m) { if (!p || !m || m.a !== 'bfquarto') return next(p, m);
  const diz = t => { const n = S.npcs && S.npcs.cv_tonho; if (n) Net.toOne(p.id, { t: 'npc', n: 'cv_tonho', text: t }); else tell(p, t); }, ja = baia2QDe(p), d = typeof estDay === 'function' ? estDay() : 0;
  if (ja >= 0) { diz('Teu quarto é o ' + (ja + 1) + ', lá em cima, por mais ' + Math.max(1, baia2QRec()[ja].until - d) + ' dia. A escada fica no canto da frente.'); return; }
  let r = -1; for (let k = 0; k < BAIA2Q.n; k++) if (baia2QLivre(k)) { r = k; break; } if (r < 0) { diz('Cheio. Volta amanhã, ou dorme no chão do Encalhado, que é de graça.'); return; }
  if ((p.gold || 0) < BAIA2Q.preco) { diz('Quarto custa ' + BAIA2Q.preco + ' de ouro. Fiado aqui só se for a Capitã.'); return; }
  p.gold -= BAIA2Q.preco; baia2QRec()[r] = { who: estOwner(p), nome: p.name, until: d + 1 }; if (typeof estateSave === 'function') estateSave(); sendStat(p);
  diz('Quarto ' + (r + 1) + ', lá em cima, até amanhã. A cama é tua e a porta também: ninguém entra sem você. Escada no canto da frente.'); }, 41190);
/* só quem alugou entra no quarto e dorme na cama dele; as camas da Benta e da Rubra são delas */
if (typeof Nae !== 'undefined' && typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'baia2.cama', function (next, from, m) { const p = S.players[from];
  if (p && m && m.t === 'sleep' && m.on && typeof BEDS !== 'undefined') { const B = BEDS[m.b | 0]; if (B && B.baiaDe) { if (B.baiaQ < 0) { tell(p, B.baiaDe === 'Caldeirão da Benta' ? 'Essa cama é da Benta. Ela não ia gostar.' : 'Essa cama é da Capitã. Ninguém deita ali e vive para contar.'); return; } if (baia2QDe(p) !== B.baiaQ) { tell(p, baia2QLivre(B.baiaQ) ? 'Esse quarto é de aluguel: fale com o Tonho, lá embaixo (' + BAIA2Q.preco + ' ouro por dia).' : 'Esse quarto está alugado para outra pessoa.'); return; } } }
  return next(from, m); }, 41195);
if (typeof Nae !== 'undefined' && typeof handleMove === 'function' && typeof S !== 'undefined') Nae.gancho('handleMove', 'baia2.trinco', function (next, p, m) { const x0 = p && p.x, y0 = p && p.y, r = next(p, m); try { if (!p || (p.fl || 0) !== 1 || p.fb == null || p.fb < 0) return r; const b = BUILDINGS[p.fb]; if (!b || b.name !== BAIA2Q.taberna) return r;
    const k = baia2QSala(b, p.x, p.y); if (k < 0 || baia2QLivre(k) || baia2QDe(p) === k) return r; if (baia2QSala(b, x0, y0) === k) return r;
    p.x = x0; p.y = y0; Net.toOne(p.id, { t: 'tp', x: x0, y: y0, z: 0, fl: 1, fb: p.fb }); if (now_() - (p.bfqMsg || 0) > 8000) { p.bfqMsg = now_(); tell(p, 'Trancado: esse quarto está alugado.'); } } catch (e) { } return r; }, 41196);

/* ---------- a rua cheia (respostas 6 e 7): mastros, cordas com bandeirolas e lanternas atravessando a rua, toldos de lona, pilhas de
   caixotes, barris e redes, papagaios, fumaça nas chaminés e fogueiras na orla de noite (9C). Nada disso ocupa lugar no chão. ---------- */
const BAIA2_RUA = {
  mastros: [[600.5, 672.4], [614.5, 673.0], [623.0, 670.6], [631.5, 667.4], [589.0, 668.6]],
  /* [x0, y0, altura0, x1, y1, altura1] — da fachada ao mastro, e de mastro a mastro */
  cordas: [[588.8, 662.6, 2.4, 589.0, 668.6, 3.0], [600.5, 667.6, 2.3, 600.5, 672.4, 3.0], [614.5, 667.6, 2.2, 614.5, 673.0, 3.0], [623.0, 660.6, 2.4, 623.0, 670.6, 3.0], [631.5, 662.6, 2.4, 631.5, 667.4, 3.0],
    [589.0, 668.6, 3.0, 600.5, 672.4, 3.0], [600.5, 672.4, 3.0, 614.5, 673.0, 3.0], [614.5, 673.0, 3.0, 623.0, 670.6, 3.0], [623.0, 670.6, 3.0, 631.5, 667.4, 3.0]],
  /* toldos: [x, y da fachada, comprimento para a rua, largura, cor] */
  toldos: [[602.2, 667.6, 2.4, 1.8, 0], [629.6, 662.6, 2.4, 2.0, 1], [584.9, 662.6, 2.0, 1.6, 2], [616.4, 667.6, 2.2, 1.6, 3], [625.0, 660.6, 2.6, 1.8, 2]],
  pilhas: [[597.8, 667.2, 0], [604.0, 667.9, 1], [610.8, 667.6, 2], [619.2, 661.2, 3], [627.6, 662.1, 0], [583.2, 663.0, 1], [591.4, 666.2, 2], [606.6, 671.6, 3], [619.6, 671.4, 1]],
  papagaios: [[586.5, 663.5, 0, 82], [623.6, 661.3, 1, 82], [600.5, 672.4, 2, 104], [631.5, 667.4, 0, 104], [583.6, 648.6, 1, 92]],
  fogueiras: [[593.5, 672.8], [601.5, 678.2], [627.5, 672.6]] };
if (typeof THREE !== 'undefined' && typeof NATURE !== 'undefined') {
  const PAU = () => smat('wood', '#4a3220', { bump: 1 }), CORDA = () => smat(null, '#c2a676', { rough: 1 }), LISO = (c, e) => smat(null, c, { rough: 0.6, emissive: e || '#000000', ei: e ? 0.6 : 0, side: THREE.DoubleSide });
  const ligaG = (g, a, c, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g.add(q); return q; };
  const CORES = ['#c8302a', '#e8c040', '#2a6aa8', '#f2ece0', '#3a8a4a', '#141210'];
  NATURE.bmastro = [function () { const g = grp(), p = PAU(); const m = mk(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), p); m.position.y = 1.7; g.add(m); for (const a of [0, 2.1, 4.2]) ligaG(g, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [0, 0.7, 0], 0.03, p); const c = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8), smat(null, '#2a2420', { metal: 0.6 })); c.position.y = 3.05; g.add(c); return g; }, 1];
  /* corda com bandeirolas; a origem é o primeiro ponto (no chão), o desenho sobe até as alturas */
  NATURE.bcorda = [function (v) { const C = BAIA2_RUA.cordas[v], g = grp(); if (!C) return g; const [x0, y0, h0, x1, y1, h1] = C, dx = x1 - x0, dz = y1 - y0, L = Math.hypot(dx, dz), corda = CORDA(), P = t => [t * dx, h0 + (h1 - h0) * t - Math.sin(t * Math.PI) * 0.45, t * dz], N = Math.max(6, Math.round(L * 2.2));
    for (let k = 0; k < 12; k++) ligaG(g, P(k / 12), P((k + 1) / 12), 0.014, corda);
    for (let k = 1; k < N; k++) { const t = k / N, [x, y, z] = P(t), tri = new THREE.Shape(); tri.moveTo(-0.13, 0); tri.lineTo(0.13, 0); tri.lineTo(0, -0.32); tri.closePath(); const q = mk(new THREE.ShapeGeometry(tri), smat('cloth', CORES[(k + v) % 6], { bump: 0.2, side: THREE.DoubleSide })); q.position.set(x, y - 0.01, z); q.rotation.y = -Math.atan2(dz, dx); g.add(q); }
    return g; }, 1];
  /* toldo de lona listrada da fachada até duas varas na rua */
  NATURE.btoldo = [function (v) { const T = BAIA2_RUA.toldos[v], g = grp(); if (!T) return g; const [, , L, W, c] = T, lona = smat('stripes', '#ffffff', { bump: 0.2, side: THREE.DoubleSide }), p = PAU(); const pl = mk(new THREE.PlaneGeometry(W, L * 1.04), c % 2 ? smat('cloth', ['#c8a040', '#3a7a8a', '#a8402a', '#5a8a4a'][c], { bump: 0.3, side: THREE.DoubleSide }) : lona); pl.rotation.x = -Math.PI / 2 + 0.22; pl.position.set(0, 2.25 - 0.22 * L / 2, L / 2); g.add(pl);
    for (const s of [-1, 1]) { ligaG(g, [s * W / 2, 0, L], [s * W / 2, 2.0, L], 0.035, p); ligaG(g, [s * W / 2, 2.0, L], [s * W / 2 * 1.2, 0, L + 0.6], 0.008, CORDA()); } for (let k = 0; k < 6; k++) { const q = mk(new THREE.ConeGeometry(0.08, 0.16, 3), lona); q.position.set(-W / 2 + (k + 0.5) * W / 6, 1.93, L + 0.02); q.rotation.x = Math.PI; g.add(q); } return g; }, 1];
  /* pilha: caixotes, barris, rede e corda enrolada (v 0..3) */
  NATURE.bpilha = [function (v) { const g = grp(), mad = smat('oldplank', '#8a6644', { bump: 1.2 }), bar = smat('wood', '#6a4428', { bump: 1 }), fe = smat(null, '#2a2420', { metal: 0.6 }), corda = CORDA(), R = rng(v * 97 + 5);
    const cx = (s, x, y, z, r) => { const q = mk(new THREE.BoxGeometry(s, s, s), mad); q.position.set(x, y + s / 2, z); q.rotation.y = r; g.add(q); for (const e of [-1, 1]) { const t = mk(new THREE.BoxGeometry(s * 1.01, 0.04, s * 1.01), smat('wood', '#3a2616')); t.position.set(x, y + s / 2 + e * s * 0.42, z); t.rotation.y = r; g.add(t); } };
    const ba = (x, z, de) => { const q = mk(new THREE.CylinderGeometry(0.24, 0.21, 0.62, 12), bar); if (de) { q.rotation.z = Math.PI / 2; q.position.set(x, 0.24, z); } else q.position.set(x, 0.31, z); g.add(q); for (const y of [-0.2, 0.2]) { const a = mk(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 12), fe); if (de) { a.rotation.z = Math.PI / 2; a.position.set(x + y, 0.24, z); } else a.position.set(x, 0.31 + y, z); g.add(a); } };
    if (v === 0) { cx(0.55, 0, 0, 0, 0.2); cx(0.45, 0.5, 0, 0.1, -0.3); cx(0.4, 0.15, 0.55, 0.05, 0.5); ba(-0.55, 0.35); }
    if (v === 1) { ba(0, 0); ba(0.5, 0.1); ba(0.25, -0.4, 1); cx(0.4, -0.5, 0, -0.2, 0.3); }
    if (v === 2) { cx(0.5, 0, 0, 0, 0); for (let k = 0; k < 3; k++) { const q = mk(new THREE.TorusGeometry(0.2 - k * 0.01, 0.045, 6, 14), corda); q.rotation.x = Math.PI / 2; q.position.set(0.55, 0.05 + k * 0.08, 0.2); g.add(q); } const r2 = mk(new THREE.SphereGeometry(0.38, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), smat('cloth', '#b8a888', { bump: 0.6, side: THREE.DoubleSide })); r2.scale.set(1.1, 0.5, 0.9); r2.position.set(-0.45, 0, 0.15); g.add(r2); for (let k = 0; k < 5; k++) { const b2 = mk(new THREE.SphereGeometry(0.05, 6, 5), smat(null, k % 2 ? '#c8502a' : '#e8d8a0')); b2.position.set(-0.45 + Math.cos(k) * 0.3, 0.16, 0.15 + Math.sin(k) * 0.25); g.add(b2); } }
    if (v === 3) { ba(0, 0); cx(0.45, 0.45, 0, -0.1, 0.1); const sc = mk(new THREE.SphereGeometry(0.26, 10, 8), smat('cloth', '#b8a070', { bump: 0.8 })); sc.scale.set(1, 0.8, 0.9); sc.position.set(-0.4, 0.2, 0.25); g.add(sc); }
    return g; }, 1];
  /* papagaio: v = cor*2 + pose (0 olhando, 1 de cabeça baixa) */
  NATURE.bpapagaio = [function (v) { const g = grp(), c = [['#d02a20', '#2a5ad0', '#f0c030'], ['#2a9a3a', '#e0c030', '#2a5ad0'], ['#2a6ad0', '#f0c030', '#2a9a3a']][Math.floor(v / 2) % 3], pose = v % 2, S = 0.6, M = h => smat(null, h, { rough: 0.6 });
    const cp = mk(new THREE.SphereGeometry(0.11 * S, 10, 8), M(c[0])); cp.scale.set(0.85, 1.4, 0.9); cp.position.y = 0.16 * S; g.add(cp); const ca = mk(new THREE.SphereGeometry(0.08 * S, 10, 8), M(c[0])); ca.position.set(0, (0.33 - pose * 0.06) * S, (0.04 + pose * 0.05) * S); g.add(ca);
    const bi = mk(new THREE.ConeGeometry(0.035 * S, 0.08 * S, 6), M('#2a2420')); bi.rotation.x = Math.PI / 2 + 0.5; bi.position.set(0, (0.31 - pose * 0.06) * S, (0.11 + pose * 0.05) * S); g.add(bi); for (const s of [-1, 1]) { const a = mk(new THREE.SphereGeometry(0.075 * S, 8, 6), M(c[1])); a.scale.set(0.4, 1.3, 1); a.position.set(s * 0.09 * S, 0.15 * S, -0.02 * S); g.add(a); }
    const r = mk(new THREE.BoxGeometry(0.06 * S, 0.3 * S, 0.02 * S), M(c[2])); r.position.set(0, -0.06 * S, -0.06 * S); r.rotation.x = 0.35; g.add(r); return g; }, 1];
  NATURE.bfogueira = [function () { const g = grp(), pe = smat('stoneblock', '#6a6660', { bump: 1.2 }), le = smat('wood', '#3a2414', { bump: 1 }); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, q = mk(new THREE.DodecahedronGeometry(0.14), pe); q.position.set(Math.cos(a) * 0.5, 0.08, Math.sin(a) * 0.5); g.add(q); }
    for (let k = 0; k < 5; k++) ligaG(g, [Math.cos(k * 1.3) * 0.35, 0.05, Math.sin(k * 1.3) * 0.35], [0, 0.5, 0], 0.05, le); const br = mk(new THREE.SphereGeometry(0.22, 10, 6), smat(null, '#ff8a30', { emissive: '#ff6a10', ei: 1.4 })); br.scale.y = 0.4; br.position.y = 0.1; g.add(br); return g; }, 1]; }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'baia2.rua', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || (me.fl || 0) < 0 || Math.abs(me.rx - 608) > 55 || Math.abs(me.ry - 664) > 50 || typeof natureSprite !== 'function') return;
    const t = performance.now(), day = typeof dayInfo === 'function' ? dayInfo() : {}, noite = day.night || day.dusk > 0.3, R = BAIA2_RUA, push = (mod, v, x, y, d, dy) => { const s = natureSprite(mod, v); if (!s) return null; const p = iso(x, y); items.push({ d, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy + (dy || 0), spr: s }); return p; };
    for (const [x, y] of R.mastros) push('bmastro', 0, x, y, x + y + 0.1);
    R.cordas.forEach((C, v) => { const p = push('bcorda', v, C[0], C[1], Math.max(C[0] + C[1], C[3] + C[4]) + 0.4); if (p && noite) for (const t2 of [0.33, 0.66]) { const q = iso(C[0] + (C[3] - C[0]) * t2, C[1] + (C[4] - C[1]) * t2); G.lights.push({ x: q.sx + ox, y: q.sy + oy - 64, r: 46, c: '255,200,110', a: 0.85, flick: 1 }); } });
    R.toldos.forEach((T, v) => push('btoldo', v, T[0], T[1], T[0] + T[1] + T[2] * 0.5 + 0.3));
    R.pilhas.forEach(([x, y, v]) => push('bpilha', v, x, y, x + y + 0.2));
    R.papagaios.forEach(([x, y, c, alt], k) => push('bpapagaio', c * 2 + (Math.floor(t / (900 + k * 170)) % 3 === 0 ? 1 : 0), x, y, x + y + 0.8, -alt));
    for (const [x, y] of R.fogueiras) { const p = push('bfogueira', 0, x, y, x + y + 0.1); if (!p) continue; if (noite) { G.lights.push({ x: p.sx + ox, y: p.sy + oy - 10, r: 110, c: '255,150,60', a: 1, flick: 1 }); if (G.view && Math.random() < 0.35) spawnPart('ember', p.sx + (Math.random() - 0.5) * 10, p.sy - 8, { vy: -0.05 - Math.random() * 0.05, life: 900 }); } }
    /* fumaça das chaminés */
    if (G.view && Math.random() < 0.12) for (const b of BUILDINGS) { if (!b.baia || b.baia.aburaya || b.laje != null || Math.random() > 0.3) continue; const [lu, lv] = [b.w * 0.75, b.h * 0.3], [x, y] = typeof localToWorld === 'function' ? localToWorld(b, lu, lv) : [b.x, b.y], q = iso(x, y), H = bldDims(b).H * HV; spawnPart('smoke', q.sx + (Math.random() - 0.5) * 4, q.sy - H - 30, { color: '#d8d4cc' }); }
  } catch (e) { } }, 35914);

/* ---------- mais gente na rua (8C): seis piratas novos com o jeito de cada um, e a briga de bar que rola para a rua ---------- */
const BAIA2_PIR = [
  { id: 'cv_zeca', name: 'Zeca Três-Dedos', kind: 'cv_p2', route: [[585.2, 664.2], [588.4, 664.6], [586.6, 665.2]], papo: 'bebe' },
  { id: 'cv_cotinha', name: 'Cotinha Rouxinol', kind: 'cv_p3', route: [[597.5, 669.4], [605, 671], [612, 671.4], [605, 671]], papo: 'canta' },
  { id: 'cv_dado1', name: 'Lico Sete-Vidas', kind: 'cv_p4', at: [632.6, 664.6], papo: 'dados' },
  { id: 'cv_dado2', name: 'Ruivo Calafate', kind: 'cv_p5', at: [633.6, 665.4], papo: 'dados' },
  { id: 'cv_bruto', name: 'Bruto Malaquias', kind: 'cv_p1', at: [586.6, 661.2], briga: 1 },
  { id: 'cv_rolha', name: 'Quincas Rolha', kind: 'cv_p6', at: [588.0, 661.4], briga: 1 } ];
const BAIA2_FALA = { bebe: ['Mais um grog, Tonho! Na conta da Capitã!', 'Hic. O mar balança. Ou sou eu?', 'Bebo ao Bom Ganho e aos tolos que o deixaram escapar!'],
  canta: ['♪ Quinze homens no baú do morto… ♪', '♪ Yo-ho, yo-ho, e uma garrafa de rum! ♪', '♪ Içar velas, rapazes, que o vento é nosso… ♪', '♪ Ela tinha um dente de ouro e um coração de pedra… ♪'],
  dados: ['Sete! Paga, Ruivo!', 'Os dados estão viciados, eu juro.', 'Mais uma rodada. A última. Juro.'],
  briga: ['Repete isso lá fora!', 'Ninguém me chama de rato de porão!', 'Segura meu grog!', 'Vem! Vem que eu te ensino!'],
  torcida: ['Bate! Bate!', 'Três de ouro no Bruto!', 'Derruba ele, Quincas!', 'Ôôô! Essa doeu!', 'Briga! Briga na rua!'],
  fim: ['Tá bom, tá bom… quem paga a próxima?', 'Isso não acabou, Rolha.', 'Hic… somos amigos de novo?'] };
const BAIA2B = { cada: 330000, dura: 30000, palco: [587.2, 665.6], raio: 26, dano: [3, 6] };
if (typeof NPCS !== 'undefined' && typeof MAP_W !== 'undefined' && MAP_W >= 768) for (const d of BAIA2_PIR) { if (NPCS.some(q => q.id === d.id)) continue; const [x, y] = d.at || d.route[0], def = Object.assign({ id: d.id, name: d.name, kind: d.kind, x, y }, d.route ? { route: d.route.map(p => p.slice()) } : {}); NPCS.push(def);
  if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }
if (typeof NPC_DIALOG !== 'undefined') for (const d of BAIA2_PIR) if (!NPC_DIALOG[d.id] && NPC_DIALOG.cv_juca) NPC_DIALOG[d.id] = NPC_DIALOG.cv_juca;
function baia2Diz(n, t) { if (typeof empSay === 'function') empSay(n, t); }
function baia2Briga(now) { const B = S.bBriga || (S.bBriga = { t: now + 60000 }), a = S.npcs.cv_bruto, b = S.npcs.cv_rolha; if (!a || !b) return; const [px, py] = BAIA2B.palco;
  const perto = Object.values(S.players).some(q => !q.dev && !(q.fl || 0) && Math.hypot(q.x - px, q.y - py) < BAIA2B.raio);
  if (!B.on) { if (now < B.t || !perto || a.dead || b.dead || a.downed || b.downed) return; Object.assign(B, { on: 1, t0: now, nx: 0, ko: 0 }); for (const n of [a, b]) { n.assist = true; n.brigaBar = 1; } baia2Diz(a, BAIA2_FALA.briga[Math.floor(Math.random() * 4)]);
    for (const q of Object.values(S.players)) if (!q.dev && Math.hypot(q.x - px, q.y - py) < BAIA2B.raio) tell(q, '🍺 Gritaria no Barril Furado: uma briga de bar acaba de rolar para a rua!'); return; }
  const fim = now - B.t0 > BAIA2B.dura || a.dead || b.dead;
  if (fim) { for (const n of [a, b]) { n.assist = false; n.brigaBar = 0; n.fight = null; n.goHome = true; } baia2Diz(b, BAIA2_FALA.fim[Math.floor(Math.random() * 3)]); B.on = 0; B.t = now + BAIA2B.cada * (0.7 + Math.random() * 0.6); for (const id of ['cv_zeca', 'cv_cotinha']) { const n = S.npcs[id]; if (n) n.torce = 0; } return; }
  /* os dois vão para a rua e trocam socos; de vez em quando um cai e levanta */
  const dt = 0.1; for (const [n, o, s] of [[a, b, -1], [b, a, 1]]) { if (n.fight) continue; const tx = px + s * 0.55, ty = py; if (Math.hypot(n.x - tx, n.y - ty) > 0.15) { npcWalk(n, tx, ty, 1.8, dt); continue; } n.dir = dirFromVecS(o.x - n.x, o.y - n.y); }
  if (Math.hypot(a.x - b.x, a.y - b.y) < 1.4 && now > (B.nx || 0) && !(S.brKO && ((S.brKO[a.id] || {}).until > now || (S.brKO[b.id] || {}).until > now))) { B.nx = now + 650 + Math.random() * 700; const [n, o] = Math.random() < 0.5 ? [a, b] : [b, a]; if (n.fight) return;
    near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'punch', ms: 520, tx: o.x, ty: o.y }); setTimeout(() => { try { near(o.x, o.y, { t: 'anim', w: 'n', id: o.id, a: 'hurt', ms: 300 }); if (Math.random() < 0.14 && typeof brgKoNpc === 'function') brgKoNpc(o, n, now_()); } catch (e) { } }, 260);
    if (Math.random() < 0.18) baia2Diz(n, BAIA2_FALA.briga[Math.floor(Math.random() * BAIA2_FALA.briga.length)]); }
  /* a torcida chega perto e grita */
  for (const id of ['cv_zeca', 'cv_cotinha', 'cv_juca', 'cv_tico']) { const n = S.npcs[id]; if (!n || n.dead || n.downed) continue; if (Math.hypot(n.x - px, n.y - py) < 7 && Math.random() < 0.006) baia2Diz(n, BAIA2_FALA.torcida[Math.floor(Math.random() * BAIA2_FALA.torcida.length)]); } }
if (typeof Nae !== 'undefined' && typeof vjTick === 'function' && typeof S !== 'undefined') Nae.gancho('vjTick', 'baia2.rua', function (next, ...a) { const r = next(...a); try { if (!S.npcs) return r; const now = now_(); if (now - (S._b2T || 0) < 100) return r; S._b2T = now; baia2Briga(now);
    if (now - (S._b2F || 0) > 9000) { S._b2F = now; for (const d of BAIA2_PIR) { if (!d.papo) continue; const n = S.npcs[d.id]; if (!n || n.dead || n.downed || n.brigaBar || Math.random() > 0.35) continue; if (!Object.values(S.players).some(q => Math.hypot(q.x - n.x, q.y - n.y) < 14)) continue; const L = BAIA2_FALA[d.papo]; baia2Diz(n, L[Math.floor(Math.random() * L.length)]); } } } catch (e) { } return r; }, 41210);
/* entrar na briga: quem soca um brigão vira o alvo dele; ele revida no soco (fraco, sem matar) e para quando você está mal */
if (typeof Nae !== 'undefined' && typeof npcDamage === 'function' && typeof S !== 'undefined') Nae.gancho('npcDamage', 'baia2.briga', function (next, n, dmg, p) { if (!n || !n.brigaBar || !p || !p.id || !S.players[p.id]) return next(n, dmg, p);
  const sec = p.sheathed === false && !(p.voc === 0 && !(typeof plArm === 'function' && plArm(p))); if (sec) { /* arma sacada numa briga de punhos: vira crime, como nos empurrões */ if (typeof witnessCrime === 'function') try { witnessCrime(p, p.x, p.y, 'brawl'); } catch (e) { } }
  const d = Math.min(dmg, Math.max(0, n.hp - Math.ceil((n.maxHp || 60) * 0.15))); if (d <= 0) { if (typeof brgKoNpc === 'function') brgKoNpc(n, p, now_()); baia2Diz(n, 'Chega! Chega! Você venceu!'); return; }
  n.fight = { id: p.id, until: now_() + 15000 }; n.bfists = 1; if (!p._b2Msg || now_() - p._b2Msg > 60000) { p._b2Msg = now_(); tell(p, '🍺 Você entrou na briga de bar! É no soco: ninguém morre, mas dente quebrado conta história.' + (sec ? ' Arma sacada numa briga de punhos é crime.' : '')); }
  return next(n, d, p); }, 41211);
if (typeof Nae !== 'undefined' && typeof npcStrike === 'function' && typeof S !== 'undefined') Nae.gancho('npcStrike', 'baia2.soco', function (next, n, q, now) { if (!n || !n.bfists || !n.brigaBar) return next(n, q, now);
  n.nextAtk = now + 900 + Math.random() * 500; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'punch', ms: 520, tx: q.x, ty: q.y }); if (q.hp <= (q.maxHp || 100) * 0.3) { n.fight = null; baia2Diz(n, 'Hah! Volta quando aprender a apanhar.'); return; }
  const dmg = BAIA2B.dano[0] + Math.floor(Math.random() * (BAIA2B.dano[1] - BAIA2B.dano[0] + 1)); setTimeout(() => { try { if (q.hp > dmg) damagePlayer(q, dmg, { x: n.x, y: n.y, name: n.name }, 0, 'cabeca'); } catch (e) { } }, 260); }, 41212);
