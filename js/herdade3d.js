// ============================================================
//  HERDADE DA BAÍA (protótipo 03/12): modelos 3D para a página de fotos — casa herdada (ruína e consertada),
//  praia (píer, espreguiçadeira), lavoura (canteiros, poço já existe, composteira, estufa, espantalho),
//  animais (galinha, ovelha, cabra, porco, burro, colmeia, galinheiro), força (moinho de vento, roda de tração)
//  e máquinas básicas (debulhadora, mó, forno, serra d'água) com esteira de roletes e baú.
//  Por enquanto só desenha: nada aqui entra no jogo até a etapa 1 ser aprovada.
// ============================================================
const HD3 = {
  M: () => ({ wood: smat('wood', '#7a5434', { bump: 1 }), dwood: smat('wood', '#4a3220', { bump: 1 }), old: smat('oldplank', '#8a7a62', { bump: 1.2 }), stone: smat('stoneblock', '#a09684', { bump: 1.3 }),
    plaster: smat('plaster', '#e6dcc4', { bump: 0.7 }), thatch: smat('thatch', '#b89a5a', { bump: 1.6 }), shingle: smat('shingle', '#a8523a', { bump: 1 }), iron: smat(null, '#3a3836', { metal: 0.7, rough: 0.45 }),
    soil: smat(null, '#5a3e26', { rough: 1 }), dsoil: smat(null, '#3e2a18', { rough: 1 }), ivy: smat('cloth', '#3a5a2a', { bump: 0.6, side: THREE.DoubleSide }), cloth: smat('cloth', '#d8ccae', { bump: 0.4, side: THREE.DoubleSide }),
    glass: smat(null, '#bfe0e8', { rough: 0.1, metal: 0.1 }), dark: smat(null, '#1e1a16', { rough: 1 }), rope: smat(null, '#b8a070', { rough: 1 }), leather: smat('leather', '#7a4a2a', { bump: 0.6 }) })
};
function hdBox(g, m, w, h, d, x, y, z, rx, ry, rz) { const o = mk(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; g.add(o); return o; }
function hdCyl(g, m, r0, r1, h, x, y, z, seg, rx, rz) { const o = mk(new THREE.CylinderGeometry(r0, r1, h, seg || 10), m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (rz) o.rotation.z = rz; g.add(o); return o; }
function hdBall(g, m, r, x, y, z, sx, sy, sz) { const o = mk(new THREE.SphereGeometry(r, 10, 8), m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); g.add(o); return o; }

/* ---- casa herdada: v0 ruína (telhado furado, parede caída, hera, janelas tapadas), v1 consertada ---- */
function mHdCasa(v) { const g = grp(), M = HD3.M(), W = 3.0, D = 2.2, H = 1.15, ruina = v === 0, R = rng(77);
  hdBox(g, M.stone, W + 0.16, 0.18, D + 0.16, 0, 0.09, 0);
  if (ruina) {   /* paredes de pedra com um canto desabado e pedras no chão */
    hdBox(g, M.stone, W, H, 0.22, 0, 0.18 + H / 2, -D / 2 + 0.11); hdBox(g, M.stone, 0.22, H, D, -W / 2 + 0.11, 0.18 + H / 2, 0);
    hdBox(g, M.stone, 0.22, H * 0.55, D * 0.6, W / 2 - 0.11, 0.18 + H * 0.27, -D * 0.2);
    hdBox(g, M.stone, W * 0.55, H, 0.22, -W * 0.22, 0.18 + H / 2, D / 2 - 0.11); hdBox(g, M.stone, W * 0.18, H * 0.4, 0.22, W * 0.33, 0.18 + H * 0.2, D / 2 - 0.11);
    for (let k = 0; k < 9; k++) hdBox(g, M.stone, 0.18 + R() * 0.12, 0.12, 0.16 + R() * 0.1, W / 2 + 0.1 + R() * 0.5, 0.06 + (k % 3) * 0.05, D * 0.1 + R() * 0.8, 0, R() * 3);
    hdBox(g, M.dark, 0.44, 0.74, 0.05, -0.55, 0.18 + 0.37, D / 2 + 0.01); hdBox(g, M.old, 0.5, 0.06, 0.04, -0.55, 0.5, D / 2 + 0.04, 0, 0, 0.5); hdBox(g, M.old, 0.5, 0.06, 0.04, -0.55, 0.35, D / 2 + 0.04, 0, 0, -0.4);
    /* vigas do telhado à mostra, umas caídas, e sobras de palha */
    for (let k = 0; k < 5; k++) { const x = -W / 2 + 0.3 + k * 0.6; if (k === 3) { hdBox(g, M.dwood, 0.08, 0.08, 1.7, x, 0.55, 0.2, 0.9, 0.3); continue; } for (const s of [-1, 1]) hdBox(g, M.dwood, 0.07, 0.07, 1.45, x, 0.18 + H + 0.38, s * 0.55, s * 0.62); }
    hdBox(g, M.dwood, W + 0.2, 0.09, 0.09, 0, 0.18 + H + 0.78, 0);
    for (const s of [-1, 1]) { const p = hdBox(g, M.thatch, W * 0.42, 0.1, 1.4, -W * 0.28, 0.18 + H + 0.4, s * 0.6, s * 0.62); p.scale.y = 1.3; }
    for (let k = 0; k < 14; k++) { const a = R() * 6.28, h = 0.2 + R() * 0.7; const iv = mk(new THREE.PlaneGeometry(0.3 + R() * 0.3, h), M.ivy); iv.position.set(-W / 2 - 0.01, 0.2 + h / 2 + R() * 0.3, -D / 2 + 0.2 + R() * (D - 0.4)); iv.rotation.y = -Math.PI / 2; g.add(iv);
      const iv2 = mk(new THREE.PlaneGeometry(0.25 + R() * 0.3, h * 0.8), M.ivy); iv2.position.set(-W / 2 + 0.2 + R() * (W * 0.5), 0.2 + h / 2, D / 2 + 0.01); g.add(iv2); if (a > 9) break; }
  } else {   /* reformada: caiada, telhado de palha novo, porta, janelas com postigos verdes, chaminé, alpendre e floreira */
    hdBox(g, M.plaster, W, H, D, 0, 0.18 + H / 2, 0);
    for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) hdBox(g, M.dwood, 0.1, H, 0.1, x, 0.18 + H / 2, z);
    hdBox(g, M.dwood, W + 0.02, 0.08, 0.08, 0, 0.18 + H - 0.04, D / 2 - 0.02);
    const rh = 0.85, sl = Math.hypot(D / 2 + 0.25, rh), ang = Math.atan2(rh, D / 2 + 0.25);
    for (const s of [-1, 1]) { const p = hdBox(g, M.thatch, W + 0.4, 0.16, sl, 0, 0.18 + H + rh / 2, s * (D / 2 + 0.25) / 2, s * ang); p.receiveShadow = true; }
    const gab = new THREE.Shape(); gab.moveTo(-D / 2, 0); gab.lineTo(D / 2, 0); gab.lineTo(0, rh); gab.lineTo(-D / 2, 0); const gw = smat('plaster', '#e6dcc4', { bump: 0.7, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const m = mk(new THREE.ShapeGeometry(gab), gw); m.rotation.y = Math.PI / 2; m.position.set(s * W / 2, 0.18 + H, 0); g.add(m); }
    hdBox(g, M.wood, 0.46, 0.76, 0.06, -0.55, 0.18 + 0.38, D / 2 + 0.02); hdBall(g, M.iron, 0.03, -0.38, 0.55, D / 2 + 0.07);
    const sh = smat('wood', '#3a6a4a', { bump: 0.6 }); for (const x of [0.35, 0.95]) { hdBox(g, smat(null, '#f4d88a', { rough: 0.4 }), 0.32, 0.32, 0.04, x, 0.18 + 0.66, D / 2 + 0.02); for (const s of [-1, 1]) hdBox(g, sh, 0.15, 0.36, 0.03, x + s * 0.25, 0.18 + 0.66, D / 2 + 0.05); hdBox(g, M.wood, 0.42, 0.1, 0.14, x, 0.42, D / 2 + 0.08); for (let k = 0; k < 4; k++) hdBall(g, smat(null, ['#d8443a', '#f0c040', '#e88aa8', '#f4f0e0'][k], { rough: 0.8 }), 0.05, x - 0.15 + k * 0.1, 0.5, D / 2 + 0.1); }
    hdBox(g, M.stone, 0.3, 0.9, 0.3, W / 2 - 0.45, 0.18 + H + 0.5, -0.3);
    for (const x of [-1.2, 0.1]) hdCyl(g, M.dwood, 0.04, 0.04, 0.9, x, 0.18 + 0.45, D / 2 + 0.6);
    hdBox(g, M.shingle, 1.6, 0.05, 0.7, -0.55, 0.18 + 0.95, D / 2 + 0.32, 0.32);
    hdBox(g, M.wood, 0.6, 0.06, 0.22, -1.1, 0.18 + 0.26, D / 2 + 0.3); hdCyl(g, M.dwood, 0.12, 0.12, 0.28, 0.5, 0.14, D / 2 + 0.45);
  }
  return g; }

/* ---- praia: píer de tábuas (3 casas), espreguiçadeira de lona, barquinho a remo ---- */
function mHdPier() { const g0 = grp(), g = grp(), M = HD3.M(); g.rotation.y = Math.PI / 2; g0.add(g); for (let k = 0; k < 9; k++) hdBox(g, k % 4 === 2 ? M.old : M.wood, 0.9, 0.06, 0.3, 0, 0.32, -1.3 + k * 0.32, 0, (k % 3 - 1) * 0.02);
  for (const z of [-1.3, -0.2, 0.9]) for (const x of [-0.42, 0.42]) hdCyl(g, M.dwood, 0.06, 0.07, 0.95, x, 0.0, z, 8);
  for (const x of [-0.42, 0.42]) hdCyl(g, M.dwood, 0.07, 0.07, 0.5, x, 0.55, 1.3, 8); hdCyl(g, M.rope, 0.08, 0.08, 0.1, 0.42, 0.62, 1.3, 10); return g0; }
function mHdEspreg(v) { const g = grp(), M = HD3.M(), pano = smat('stripes', v ? '#2a5a8a' : '#a83a2a', { bump: 0.2, side: THREE.DoubleSide }); g.rotation.y = v ? 0.4 : -0.3;
  for (const x of [-0.25, 0.25]) { hdBox(g, M.wood, 0.05, 0.05, 1.1, x, 0.18, 0, 0); hdBox(g, M.wood, 0.05, 0.6, 0.05, x, 0.4, -0.38, -0.5); }
  const s = mk(new THREE.PlaneGeometry(0.5, 0.75), pano); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.24, 0.15); g.add(s); const b = mk(new THREE.PlaneGeometry(0.5, 0.55), pano); b.rotation.x = -0.55; b.position.set(0, 0.42, -0.42); g.add(b);
  hdCyl(g, M.wood, 0.02, 0.02, 1.6, 0.5, 0.8, -0.2); const sol = mk(new THREE.ConeGeometry(0.6, 0.25, 8, 1, true), smat('stripes', '#e8d8b0', { side: THREE.DoubleSide })); sol.position.set(0.5, 1.55, -0.2); g.add(sol); return grp(g); }

/* ---- lavoura: canteiro (v0 terra arada, v1 broto, v2 trigo maduro, v3 repolho, v4 cenoura, v5 vinha, v6 com praga) ---- */
function mHdCanteiro(v) { const g = grp(), M = HD3.M(), R = rng(300 + v);
  hdBox(g, M.dwood, 0.96, 0.1, 0.06, 0, 0.05, -0.45); hdBox(g, M.dwood, 0.96, 0.1, 0.06, 0, 0.05, 0.45); hdBox(g, M.dwood, 0.06, 0.1, 0.96, -0.45, 0.05, 0); hdBox(g, M.dwood, 0.06, 0.1, 0.96, 0.45, 0.05, 0);
  hdBox(g, v === 0 ? M.soil : M.dsoil, 0.86, 0.08, 0.86, 0, 0.05, 0); for (let r = 0; r < 4; r++) hdBox(g, M.soil, 0.84, 0.05, 0.1, 0, 0.1, -0.32 + r * 0.21);
  const verde = smat(null, '#5a8a34', { rough: 0.9 }), ouro = smat(null, '#d8b450', { rough: 0.9 }), seco = smat(null, '#8a7a3a', { rough: 1 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = -0.32 + c * 0.21 + (R() - 0.5) * 0.04, z = -0.32 + r * 0.21;
    if (v === 1) { for (let k = 0; k < 3; k++) hdBox(g, verde, 0.015, 0.12, 0.04, x + (k - 1) * 0.03, 0.16, z, 0, k, (k - 1) * 0.3); }
    if (v === 2 || v === 6) { const m = v === 6 && (r + c) % 2 ? seco : ouro; for (let k = 0; k < 5; k++) { const h = 0.4 + R() * 0.12; hdBox(g, m, 0.012, h, 0.012, x + (R() - 0.5) * 0.1, 0.1 + h / 2, z + (R() - 0.5) * 0.08, (R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2); hdBall(g, m, 0.025, x + (R() - 0.5) * 0.1, 0.12 + h, z, 0.6, 1.8, 0.6); } }
    if (v === 3) { hdBall(g, smat(null, '#7aa860', { rough: 0.7 }), 0.08, x, 0.17, z, 1, 0.8, 1); for (let k = 0; k < 4; k++) hdBox(g, smat(null, '#5a8a4a', { rough: 0.8, side: THREE.DoubleSide }), 0.12, 0.01, 0.08, x + Math.cos(k * 1.6) * 0.07, 0.15, z + Math.sin(k * 1.6) * 0.07, 0.4, k * 1.6); }
    if (v === 4) { hdCyl(g, smat(null, '#e07a2a', { rough: 0.7 }), 0.025, 0.005, 0.08, x, 0.12, z); for (let k = 0; k < 4; k++) hdBox(g, verde, 0.01, 0.14, 0.01, x + (k - 1.5) * 0.015, 0.2, z, 0, 0, (k - 1.5) * 0.25); }
  }
  if (v === 5) { for (const x of [-0.35, 0.35]) hdCyl(g, M.dwood, 0.025, 0.025, 0.8, x, 0.45, 0); hdBox(g, M.rope, 0.72, 0.01, 0.01, 0, 0.7, 0); hdBox(g, M.rope, 0.72, 0.01, 0.01, 0, 0.5, 0);
    for (let k = 0; k < 7; k++) { const x = -0.3 + k * 0.1; hdBall(g, smat(null, '#4a7a34', { rough: 0.8 }), 0.08, x, 0.62 + (k % 2) * 0.06, 0, 1, 0.7, 0.6); if (k % 2) for (let u = 0; u < 5; u++) hdBall(g, smat(null, '#5a2a5a', { rough: 0.4 }), 0.025, x + (u % 2) * 0.03, 0.5 - u * 0.025, 0.06); } }
  if (v === 6) for (let k = 0; k < 10; k++) hdBall(g, smat(null, '#2a2a20', { rough: 0.6 }), 0.012, -0.3 + R() * 0.6, 0.3 + R() * 0.2, -0.3 + R() * 0.6);
  /* etapa 2: cevada (dourada, espiga curvada), cana (alta, em gomos), batata (moitas com flor branca), linho (fino, flor azul), seco, ervas e vinha sem uva */
  for (let r = 0; r < 4 && v >= 7 && v !== 13; r++) for (let c = 0; c < 4; c++) { const x = -0.32 + c * 0.21 + (R() - 0.5) * 0.04, z = -0.32 + r * 0.21;
    if (v === 7) { const m = smat(null, '#c8a456', { rough: 0.9 }); for (let k = 0; k < 4; k++) { const h = 0.34 + R() * 0.1; hdBox(g, m, 0.012, h, 0.012, x + (R() - 0.5) * 0.1, 0.1 + h / 2, z, 0, 0, (R() - 0.5) * 0.25); hdBox(g, m, 0.02, 0.1, 0.02, x + 0.03, 0.1 + h, z, 0, 0, 0.9); } }
    if (v === 8 && (r + c) % 2 === 0) { const m = smat(null, '#7aa046', { rough: 0.7 }), n = smat(null, '#5a7a30', { rough: 0.8 }); for (let k = 0; k < 2; k++) { const xx = x + (k - 0.5) * 0.06; for (let j = 0; j < 4; j++) hdCyl(g, j % 2 ? m : n, 0.022, 0.022, 0.2, xx, 0.2 + j * 0.2, z, 6); hdBox(g, m, 0.02, 0.01, 0.35, xx, 0.85, z, 0.5, k * 2); } }
    if (v === 9) { hdBall(g, smat(null, '#5a8a3e', { rough: 0.8 }), 0.09, x, 0.18, z, 1.1, 0.8, 1.1); if ((r + c) % 3 === 0) hdBall(g, smat(null, '#f4f0e6', { rough: 0.6 }), 0.025, x, 0.27, z); }
    if (v === 10) { for (let k = 0; k < 4; k++) { const h = 0.3 + R() * 0.12, xx = x + (R() - 0.5) * 0.1; hdBox(g, smat(null, '#6a9a4a', { rough: 0.9 }), 0.008, h, 0.008, xx, 0.1 + h / 2, z); hdBall(g, smat(null, '#6a8ad8', { rough: 0.5 }), 0.02, xx, 0.11 + h, z, 1, 0.5, 1); } }
    if (v === 11) { for (let k = 0; k < 3; k++) { const h = 0.15 + R() * 0.15; hdBox(g, smat(null, '#7a6040', { rough: 1 }), 0.012, h, 0.012, x + (R() - 0.5) * 0.1, 0.1 + h / 2, z, (R() - 0.5) * 0.9, 0, (R() - 0.5) * 0.9); } }
    if (v === 12) { for (let k = 0; k < 5; k++) hdBox(g, smat(null, ['#4a8a4a', '#6aa85a', '#3a7a5a'][k % 3], { rough: 0.8 }), 0.01, 0.12, 0.03, x + (k - 2) * 0.02, 0.16, z + (k % 2) * 0.02, 0, k, (k - 2) * 0.35); }
  }
  if (v === 13) { for (const x of [-0.35, 0.35]) hdCyl(g, M.dwood, 0.025, 0.025, 0.8, x, 0.45, 0); hdBox(g, M.rope, 0.72, 0.01, 0.01, 0, 0.7, 0); hdBox(g, M.rope, 0.72, 0.01, 0.01, 0, 0.5, 0);
    for (let k = 0; k < 7; k++) hdBall(g, smat(null, '#5a8a3a', { rough: 0.8 }), 0.07, -0.3 + k * 0.1, 0.6 + (k % 2) * 0.06, 0, 1, 0.7, 0.6); }
  return g; }
function mHdCompost() { const g = grp(), M = HD3.M(); for (let k = 0; k < 4; k++) { hdBox(g, M.old, 0.9, 0.12, 0.05, 0, 0.1 + k * 0.15, -0.4); hdBox(g, M.old, 0.05, 0.12, 0.85, -0.42, 0.1 + k * 0.15, 0); hdBox(g, M.old, 0.05, 0.12, 0.85, 0.42, 0.1 + k * 0.15, 0); if (k < 2) hdBox(g, M.old, 0.9, 0.12, 0.05, 0, 0.1 + k * 0.15, 0.4); }
  const m = mk(new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), smat(null, '#4a3418', { rough: 1 })); m.scale.y = 0.9; m.position.y = 0.12; g.add(m);
  for (let k = 0; k < 6; k++) hdBox(g, smat(null, '#c8b060', { rough: 1 }), 0.25, 0.01, 0.02, -0.2 + k * 0.08, 0.45 - (k % 3) * 0.05, -0.1 + (k % 2) * 0.15, 0, k);
  hdCyl(g, M.wood, 0.015, 0.015, 0.9, 0.5, 0.45, 0.3, 6, 0, 0.3); hdBox(g, M.iron, 0.14, 0.18, 0.02, 0.62, 0.05, 0.3, 0, 0, 0.3); return g; }
function mHdEstufa() { const g = grp(), M = HD3.M(), W = 2.4, D = 1.6, H = 0.8; hdBox(g, M.stone, W, 0.2, D, 0, 0.1, 0);
  const vid = smat(null, '#cfe8ec', { rough: 0.05, metal: 0.2 }); vid.transparent = true; vid.opacity = 0.35;
  for (const s of [-1, 1]) { hdBox(g, vid, W, H, 0.02, 0, 0.2 + H / 2, s * D / 2); const t = hdBox(g, vid, W, 0.02, D / 2 * 1.25, 0, 0.2 + H + 0.28, s * D / 4, s * 0.6); }
  hdBox(g, vid, 0.02, H, D, -W / 2, 0.2 + H / 2, 0); hdBox(g, vid, 0.02, H, D, W / 2, 0.2 + H / 2, 0);
  const caix = smat('wood', '#e8e4d8', { bump: 0.3 }); for (let k = 0; k <= 6; k++) { const x = -W / 2 + k * W / 6; for (const s of [-1, 1]) { hdBox(g, caix, 0.04, H, 0.04, x, 0.2 + H / 2, s * D / 2); hdBox(g, caix, 0.04, 0.04, D / 2 * 1.25, x, 0.2 + H + 0.28, s * D / 4, s * 0.6); } }
  hdBox(g, caix, W, 0.05, 0.05, 0, 0.2 + H + 0.56, 0); for (const s of [-1, 1]) hdBox(g, caix, W, 0.04, 0.04, 0, 0.2 + H, s * D / 2);
  for (let k = 0; k < 8; k++) { hdCyl(g, smat(null, '#b0603a', { rough: 0.8 }), 0.09, 0.07, 0.14, -0.9 + k * 0.26, 0.3, -0.35); hdBall(g, smat(null, ['#4a8a3a', '#6aa04a', '#3a7a3a'][k % 3], { rough: 0.8 }), 0.12, -0.9 + k * 0.26, 0.46, -0.35); }
  hdBox(g, M.wood, 2.0, 0.06, 0.5, 0, 0.5, 0.3); for (let k = 0; k < 6; k++) hdBall(g, smat(null, k % 2 ? '#d8443a' : '#5a9a3a', { rough: 0.7 }), 0.09, -0.8 + k * 0.32, 0.6, 0.3); return g; }
function mHdEspantalho() { const g = grp(), M = HD3.M(); hdCyl(g, M.dwood, 0.03, 0.03, 1.4, 0, 0.7, 0); hdBox(g, M.dwood, 0.9, 0.04, 0.04, 0, 1.05, 0);
  const cam = smat('cloth', '#8a5a3a', { bump: 0.6 }); hdBox(g, cam, 0.34, 0.42, 0.16, 0, 0.88, 0); hdBox(g, cam, 0.8, 0.1, 0.12, 0, 1.05, 0); hdBall(g, smat('cloth', '#d8c890', { bump: 0.5 }), 0.13, 0, 1.24, 0);
  const ch = mk(new THREE.ConeGeometry(0.22, 0.22, 10), smat('thatch', '#7a6a3a')); ch.position.set(0, 1.42, 0); g.add(ch); hdCyl(g, smat('thatch', '#7a6a3a'), 0.3, 0.3, 0.02, 0, 1.32, 0, 12);
  for (const x of [-0.42, 0.42]) for (let k = 0; k < 4; k++) hdBox(g, smat(null, '#d8c070', { rough: 1 }), 0.01, 0.12, 0.01, x, 1.0, (k - 1.5) * 0.02, 0, 0, (k - 1.5) * 0.3); return g; }

/* ---- animais (parados, para aprovar o visual; a animação vem na etapa 3) ---- */
function hdPernas(g, m, xs, zs, h, r) { for (const x of xs) for (const z of zs) hdCyl(g, m, r || 0.03, r || 0.025, h, x, h / 2, z, 6); }
function mHdGalinha(v) { const g = grp(), cor = smat('cloth', ['#f0ece0', '#a8603a', '#2a2a2a'][v % 3], { bump: 0.3 }), bico = smat(null, '#e8a830', { rough: 0.6 }), crista = smat(null, '#c8242a', { rough: 0.6 });
  hdPernas(g, bico, [0], [-0.03, 0.03], 0.08, 0.008); hdBall(g, cor, 0.1, 0, 0.16, 0, 1.3, 1, 1); hdBall(g, cor, 0.06, 0.1, 0.25, 0); hdBox(g, cor, 0.06, 0.1, 0.08, -0.13, 0.22, 0, 0, 0, 0.6);
  const b = mk(new THREE.ConeGeometry(0.018, 0.05, 6), bico); b.rotation.z = -Math.PI / 2; b.position.set(0.17, 0.25, 0); g.add(b); hdBox(g, crista, 0.06, 0.04, 0.012, 0.1, 0.31, 0); hdBall(g, crista, 0.015, 0.14, 0.21, 0); return grp(g); }
function mHdOvelha(v) { const g = grp(), la = smat('cloth', v ? '#e8e2d2' : '#f4f0e6', { bump: 1.6 }), cara = smat(null, '#2a2420', { rough: 0.8 });
  hdPernas(g, cara, [-0.16, 0.16], [-0.09, 0.09], 0.2, 0.025); hdBall(g, la, 0.24, 0, 0.36, 0, 1.3, 0.85, 0.9); hdBall(g, la, 0.12, 0.22, 0.44, 0, 1, 1, 0.9); hdBox(g, cara, 0.14, 0.1, 0.09, 0.32, 0.42, 0);
  for (const s of [-1, 1]) hdBox(g, cara, 0.03, 0.08, 0.05, 0.28, 0.47, s * 0.08, s * 0.6); return grp(g); }
function mHdCabra(v) { const g = grp(), pelo = smat('cloth', ['#e8e0d0', '#8a6a4a', '#4a3a2e'][v % 3], { bump: 0.7 }), chifre = smat(null, '#9a8a70', { rough: 0.6 }), esc = smat(null, '#2a2420', { rough: 0.8 }), casco = smat(null, '#3a3028', { rough: 0.8 });
  hdPernas(g, pelo, [-0.14, 0.14], [-0.06, 0.06], 0.26, 0.02); for (const x of [-0.14, 0.14]) for (const z of [-0.06, 0.06]) hdCyl(g, casco, 0.022, 0.024, 0.04, x, 0.02, z, 6);
  hdBall(g, pelo, 0.17, 0, 0.38, 0, 1.45, 0.75, 0.68); hdCyl(g, pelo, 0.05, 0.065, 0.2, 0.2, 0.5, 0, 8, 0, -0.7); hdBall(g, pelo, 0.07, 0.29, 0.6, 0, 1.25, 0.85, 0.8); hdBall(g, pelo, 0.04, 0.36, 0.56, 0, 1.2, 0.8, 0.8);
  for (const s of [-1, 1]) { const c = mk(new THREE.TorusGeometry(0.06, 0.014, 5, 8, 2.2), chifre); c.position.set(0.24, 0.66, s * 0.03); c.rotation.set(0, s * 0.25, 1.2); g.add(c); hdBall(g, esc, 0.012, 0.33, 0.63, s * 0.045); hdBox(g, pelo, 0.07, 0.025, 0.035, 0.25, 0.63, s * 0.07, 0, s * 0.5, 0); }
  hdBox(g, pelo, 0.025, 0.07, 0.025, 0.36, 0.49, 0, 0, 0, 0.2); hdBox(g, pelo, 0.05, 0.08, 0.035, -0.25, 0.47, 0, 0, 0, 0.7); return grp(g); }
function mHdPorco(v) { const g = grp(), pele = smat(null, v ? '#c8907a' : '#e8b0a0', { rough: 0.7 }), esc = smat(null, '#2a1a18', { rough: 0.8 });
  hdPernas(g, pele, [-0.16, 0.16], [-0.09, 0.09], 0.14, 0.03); hdBall(g, pele, 0.2, 0, 0.3, 0, 1.45, 0.95, 1); hdBall(g, pele, 0.13, 0.27, 0.32, 0); hdCyl(g, pele, 0.06, 0.06, 0.06, 0.39, 0.3, 0, 10, 0, Math.PI / 2);
  hdBall(g, esc, 0.012, 0.42, 0.31, 0.025); hdBall(g, esc, 0.012, 0.42, 0.31, -0.025); for (const s of [-1, 1]) { hdBox(g, pele, 0.06, 0.07, 0.02, 0.27, 0.43, s * 0.08, s * 0.4, 0, -0.3); hdBall(g, esc, 0.014, 0.35, 0.36, s * 0.06); }
  const r = mk(new THREE.TorusGeometry(0.03, 0.008, 4, 8, 4.5), pele); r.position.set(-0.3, 0.36, 0); g.add(r); return grp(g); }
function mHdBurro() { const g = grp(), pelo = smat('cloth', '#8a8278', { bump: 0.6 }), esc = smat(null, '#3a3430', { rough: 0.8 }), cla = smat(null, '#d8d0c4', { rough: 0.8 });
  hdPernas(g, pelo, [-0.24, 0.24], [-0.1, 0.1], 0.42, 0.03); hdBox(g, pelo, 0.64, 0.28, 0.26, 0, 0.56, 0); hdBox(g, pelo, 0.14, 0.3, 0.14, 0.32, 0.74, 0, 0, 0, -0.5); hdBox(g, pelo, 0.28, 0.14, 0.14, 0.46, 0.88, 0, 0, 0, -0.3);
  hdBox(g, cla, 0.1, 0.1, 0.13, 0.58, 0.85, 0); for (const s of [-1, 1]) { hdBox(g, pelo, 0.04, 0.22, 0.06, 0.38, 1.04, s * 0.05, s * 0.2, 0, 0.2); hdBall(g, esc, 0.015, 0.5, 0.92, s * 0.07); }
  hdBox(g, esc, 0.3, 0.05, 0.02, 0.25, 0.85, 0, 0, 0, -0.6); hdBox(g, pelo, 0.04, 0.24, 0.04, -0.32, 0.5, 0, 0, 0, 0.2); hdBox(g, smat('leather', '#5a3420', { bump: 0.4 }), 0.3, 0.04, 0.3, -0.02, 0.71, 0); return grp(g); }
function mHdColmeia() { const g = grp(), M = HD3.M(); hdBox(g, M.dwood, 0.4, 0.2, 0.4, 0, 0.1, 0);
  const pal = smat('thatch', '#c8a050', { bump: 1.8 }); for (let k = 0; k < 5; k++) hdCyl(g, pal, 0.2 - k * 0.025, 0.22 - k * 0.025, 0.1, 0, 0.25 + k * 0.09, 0, 14);
  const t = mk(new THREE.SphereGeometry(0.1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), pal); t.position.y = 0.66; g.add(t); hdBox(g, M.dark, 0.08, 0.04, 0.02, 0, 0.24, 0.21);
  for (let k = 0; k < 6; k++) hdBall(g, smat(null, '#e8b020', { rough: 0.5 }), 0.012, Math.cos(k) * 0.3, 0.35 + (k % 3) * 0.12, Math.sin(k * 2) * 0.3); return g; }
function mHdGalinheiro() { const g = grp(), M = HD3.M(); for (const x of [-0.5, 0.5]) for (const z of [-0.35, 0.35]) hdCyl(g, M.dwood, 0.04, 0.04, 0.5, x, 0.25, z);
  hdBox(g, M.old, 1.1, 0.5, 0.8, 0, 0.75, 0); for (const s of [-1, 1]) hdBox(g, M.shingle, 1.25, 0.05, 0.55, 0, 1.12, s * 0.22, s * 0.55);
  hdBox(g, M.dark, 0.22, 0.25, 0.02, 0.2, 0.68, 0.41); const r = hdBox(g, M.wood, 0.18, 0.03, 0.7, 0.2, 0.25, 0.7, 0.75); for (let k = 0; k < 4; k++) hdBox(g, M.dwood, 0.18, 0.02, 0.02, 0.2, 0.12 + k * 0.08, 0.95 - k * 0.12);
  hdBox(g, smat(null, '#d8c070', { rough: 1 }), 0.5, 0.05, 0.4, -0.2, 0.03, 0.2); return g; }

/* ---- força: moinho de vento de poste (v = ângulo das pás), roda de tração com o burro ---- */
function mHdMoinho(v) { const g = grp(), M = HD3.M(); hdBox(g, M.stone, 1.0, 0.2, 1.0, 0, 0.1, 0); hdCyl(g, M.dwood, 0.1, 0.12, 1.0, 0, 0.7, 0);
  hdBox(g, M.old, 0.8, 0.9, 0.8, 0, 1.55, 0); for (const s of [-1, 1]) hdBox(g, M.shingle, 0.95, 0.05, 0.58, 0, 2.15, s * 0.22, s * 0.7); hdBox(g, M.dark, 0.2, 0.3, 0.02, 0, 1.3, 0.41);
  const rot = grp(); rot.position.set(0, 1.75, 0.48); rot.rotation.z = (v | 0) * Math.PI / 8; hdCyl(rot, M.iron, 0.06, 0.06, 0.2, 0, 0, 0, 8, Math.PI / 2);
  for (let k = 0; k < 4; k++) { const a = grp(); a.rotation.z = k * Math.PI / 2; hdBox(a, M.dwood, 0.05, 1.3, 0.04, 0, 0.68, 0); const vel = mk(new THREE.PlaneGeometry(0.3, 1.0), M.cloth); vel.position.set(0.18, 0.78, 0.02); a.add(vel); for (let j = 0; j < 4; j++) hdBox(a, M.wood, 0.34, 0.02, 0.02, 0.17, 0.35 + j * 0.28, 0.03); rot.add(a); }
  g.add(rot); hdBox(g, M.dwood, 0.06, 0.06, 1.1, 0, 0.75, -0.75, 0.75); return g; }
function mHdTracao(v) { const g = grp(), M = HD3.M(); hdCyl(g, smat(null, '#5e4a32', { rough: 1 }), 1.15, 1.15, 0.02, 0, 0.01, 0, 24); hdCyl(g, smat(null, '#4e3c28', { rough: 1 }), 1.02, 1.02, 0.025, 0, 0.012, 0, 24);
  hdCyl(g, M.dwood, 0.14, 0.16, 1.1, 0, 0.55, 0); hdCyl(g, M.wood, 0.4, 0.4, 0.12, 0, 0.95, 0, 16); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; hdBox(g, M.dwood, 0.06, 0.1, 0.06, Math.cos(a) * 0.42, 0.95, Math.sin(a) * 0.42); }
  const a = (v | 0) * Math.PI / 6, bra = grp(); bra.rotation.y = a; hdBox(bra, M.dwood, 1.0, 0.07, 0.07, 0.55, 0.75, 0); const b = mHdBurro(); b.rotation.y = -Math.PI / 2; b.position.set(0.95, 0, 0.05); b.scale.setScalar(0.95); bra.add(b); g.add(bra);
  hdBox(g, M.dwood, 0.07, 0.07, 1.4, 0, 0.95, -0.7); hdCyl(g, M.dwood, 0.05, 0.05, 0.95, 0, 0.47, -1.35); return g; }

/* ---- máquinas básicas ---- */
function mHdDebulha(v) { const g = grp(), M = HD3.M(); hdBox(g, M.wood, 1.1, 0.5, 0.8, 0, 0.45, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.35, 0.35]) hdBox(g, M.dwood, 0.08, 0.2, 0.08, x, 0.1, z);
  const fun = mk(new THREE.CylinderGeometry(0.4, 0.12, 0.45, 4, 1, true).rotateY(Math.PI / 4), smat('oldplank', '#8a7a62', { side: THREE.DoubleSide })); fun.position.set(-0.15, 0.98, 0); g.add(fun);
  for (let k = 0; k < 8; k++) hdBox(g, smat(null, '#d8b450', { rough: 1 }), 0.015, 0.3, 0.015, -0.3 + k * 0.06, 1.15, (k % 3 - 1) * 0.1, 0, 0, (k - 4) * 0.12);
  const rot = grp(); rot.position.set(0.35, 0.45, 0.42); rot.rotation.z = (v | 0) * 0.8; hdCyl(rot, M.wood, 0.28, 0.28, 0.06, 0, 0, 0, 14, Math.PI / 2); for (let k = 0; k < 4; k++) hdBox(rot, M.dwood, 0.04, 0.5, 0.03, 0, 0, 0.04, 0, 0, k * Math.PI / 4); g.add(rot);
  hdBox(g, M.old, 0.3, 0.06, 0.4, 0.68, 0.35, -0.1, 0, 0, -0.5); hdBall(g, smat('cloth', '#c8b48a'), 0.16, 0.86, 0.15, -0.1, 1, 1.2, 1); hdBall(g, smat(null, '#d8c070', { rough: 1 }), 0.25, -0.75, 0.12, 0.2, 1.2, 0.5, 1); return g; }
function mHdMo(v) { const g = grp(), M = HD3.M(), pd = smat('rock', '#b0aaa0', { bump: 1.5 }); hdCyl(g, M.stone, 0.6, 0.65, 0.4, 0, 0.2, 0, 16); hdCyl(g, pd, 0.5, 0.5, 0.12, 0, 0.46, 0, 18);
  const rot = grp(); rot.position.y = 0.6; rot.rotation.y = (v | 0) * 0.7; hdCyl(rot, pd, 0.48, 0.48, 0.16, 0, 0, 0, 18); hdBox(rot, M.dwood, 0.08, 0.08, 1.3, 0, 0.12, 0); hdCyl(rot, M.iron, 0.05, 0.05, 0.6, 0, 0.3, 0, 8); g.add(rot);
  hdBox(g, M.wood, 0.3, 0.2, 0.25, 0.7, 0.1, 0); hdBall(g, smat('cloth', '#efe8d8'), 0.16, 0.72, 0.3, 0.3, 1, 1.15, 1); hdBox(g, smat(null, '#f4f0e6', { rough: 1 }), 0.2, 0.02, 0.15, 0.66, 0.4, -0.01); return g; }
function mHdForno(v) { const g = grp(), M = HD3.M(), tj = smat('brick', '#a8603e', { bump: 1.2 }); hdBox(g, M.stone, 1.2, 0.4, 1.0, 0, 0.2, 0);
  const cup = mk(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tj); cup.scale.set(1.1, 0.9, 0.95); cup.position.y = 0.4; g.add(cup);
  hdBox(g, M.dark, 0.32, 0.26, 0.06, 0, 0.55, 0.47); hdBox(g, smat(null, '#ff8a2a', { rough: 1, metal: 0 }), 0.24, 0.12, 0.02, 0, 0.47, 0.49); hdCyl(g, tj, 0.08, 0.1, 0.4, 0.25, 1.0, -0.1, 8);
  if (v) for (let k = 0; k < 3; k++) hdBall(g, smat(null, '#c8c4c0', { rough: 1 }), 0.1 + k * 0.05, 0.25 + k * 0.05, 1.3 + k * 0.22, -0.1); for (let k = 0; k < 6; k++) hdCyl(g, M.wood, 0.05, 0.05, 0.5, -0.75, 0.06 + (k % 2) * 0.1, -0.2 + Math.floor(k / 2) * 0.12, 6, Math.PI / 2);
  hdBox(g, M.wood, 0.5, 0.06, 0.3, 0.75, 0.55, 0.2); for (let k = 0; k < 3; k++) hdBall(g, smat(null, '#c8904a', { rough: 0.7 }), 0.08, 0.6 + k * 0.15, 0.62, 0.2, 1.2, 0.7, 0.9); return g; }
function mHdSerra(v) { const g = grp(), M = HD3.M(); for (const x of [-0.6, 0.6]) hdBox(g, M.dwood, 0.12, 1.3, 0.12, x, 0.65, 0); hdBox(g, M.dwood, 1.4, 0.12, 0.12, 0, 1.3, 0);
  hdBox(g, M.wood, 1.6, 0.1, 0.5, 0, 0.45, 0.35); for (const x of [-0.7, 0.7]) hdBox(g, M.dwood, 0.08, 0.4, 0.08, x, 0.2, 0.35);
  const sy = 0.75 + Math.sin((v | 0) * Math.PI / 2) * 0.15, q = grp(); q.position.y = sy; hdBox(q, M.wood, 1.1, 0.08, 0.06, 0, 0.35, 0.35); hdBox(q, M.wood, 1.1, 0.08, 0.06, 0, -0.35, 0.35); hdBox(q, smat(null, '#c8ccd0', { metal: 0.8, rough: 0.3 }), 0.02, 0.7, 0.12, 0, 0, 0.35); g.add(q);
  hdCyl(g, smat('bark', '#7a6248', { bump: 1.2 }), 0.18, 0.18, 1.4, -0.2, 0.68, 0.35, 12, 0, Math.PI / 2); hdBox(g, M.wood, 0.6, 0.04, 0.3, 0.9, 0.08, -0.4); hdBox(g, M.wood, 0.6, 0.04, 0.3, 0.9, 0.13, -0.4);
  hdBox(g, M.dwood, 0.06, 0.06, 0.9, 0.6, 0.75, -0.4, 0.4); return g; }
/* esteira de roletes (1 casa) com o que estiver passando: v0 vazia, v1 trigo, v2 farinha, v3 pão, v4 tábuas */
function mHdEsteira(v) { const g = grp(), M = HD3.M(); for (const z of [-0.3, 0.3]) hdBox(g, M.dwood, 1.0, 0.1, 0.05, 0, 0.32, z); for (const x of [-0.4, 0.4]) for (const z of [-0.3, 0.3]) hdBox(g, M.dwood, 0.05, 0.3, 0.05, x, 0.15, z);
  for (let k = 0; k < 7; k++) { const rx = -0.42 + k * 0.14 + ((v | 0) % 4) * 0.035; if (rx > 0.45) continue; hdCyl(g, smat(null, k % 2 ? '#9a8a70' : '#7c6e58', { rough: 0.5 }), 0.04, 0.04, 0.56, rx, 0.34, 0, 8, Math.PI / 2); }   /* v1.278: os roletes andam (4 quadros) quando há carga */
  if (v === 1) hdBall(g, smat(null, '#d8b450', { rough: 1 }), 0.14, 0, 0.45, 0, 1.4, 0.6, 1); if (v === 2) hdBall(g, smat('cloth', '#efe8d8'), 0.14, 0, 0.5, 0, 1, 1.2, 1);
  if (v === 3) for (let k = 0; k < 2; k++) hdBall(g, smat(null, '#c8904a', { rough: 0.7 }), 0.1, -0.12 + k * 0.24, 0.45, 0, 1.3, 0.7, 0.9); if (v === 4) for (let k = 0; k < 3; k++) hdBox(g, M.wood, 0.7, 0.04, 0.12, 0, 0.42 + k * 0.045, -0.12 + k * 0.12);
  return g; }
function mHdBarco() { const g = grp(), cas = smat('wood', '#3a5a6a', { bump: 0.8 }), borda = smat('wood', '#e8e0cc', { bump: 0.5 }), M = HD3.M();
  const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * 0.38 + 0.02, (t - 0.5) * 1.5)); }
  const casco = mk(new THREE.LatheGeometry(pts, 16, Math.PI, Math.PI), smat('wood', '#3a5a6a', { bump: 0.8, side: THREE.DoubleSide })); casco.rotation.set(Math.PI / 2, 0, 0); casco.scale.set(1, 1, 0.55); casco.position.y = 0.22; g.add(casco);
  const bd = mk(new THREE.TorusGeometry(0.4, 0.025, 4, 20), borda); bd.rotation.x = Math.PI / 2; bd.scale.set(0.98, 1.85, 1); bd.position.y = 0.22; g.add(bd);
  for (const z of [-0.3, 0.25]) hdBox(g, M.wood, 0.7, 0.04, 0.14, 0, 0.16, z); for (const s of [-1, 1]) { hdBox(g, M.wood, 0.04, 0.03, 1.1, s * 0.3, 0.26, 0.1, 0, s * 0.35, s * 0.15); hdBox(g, M.wood, 0.1, 0.01, 0.22, s * 0.48, 0.21, 0.55, 0, s * 0.35); }
  hdCyl(g, M.rope, 0.012, 0.012, 0.6, 0, 0.25, -0.95, 4, 1.3); g.position.y = -0.08; return grp(g); }
function mHdBau() { const g = grp(), M = HD3.M(); hdBox(g, M.wood, 0.7, 0.4, 0.5, 0, 0.2, 0); const t = mk(new THREE.CylinderGeometry(0.25, 0.25, 0.7, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), M.wood); t.position.y = 0.4; g.add(t);
  for (const x of [-0.25, 0.25]) hdBox(g, M.iron, 0.05, 0.42, 0.52, x, 0.21, 0); hdBox(g, smat(null, '#d8b040', { metal: 0.8, rough: 0.3 }), 0.08, 0.1, 0.02, 0, 0.36, 0.26); return g; }

function mHdCurral() { const g = grp(), M = HD3.M(); for (const x of [-1.1, 1.1]) for (const z of [-0.6, 0.2]) hdCyl(g, M.dwood, 0.05, 0.05, 1.0, x, 0.5, z);
  hdBox(g, M.old, 2.3, 0.7, 0.06, 0, 0.45, -0.62); for (const x of [-1.12, 1.12]) hdBox(g, M.old, 0.06, 0.7, 0.85, x, 0.45, -0.2);
  for (const s of [-1, 1]) hdBox(g, M.thatch, 2.5, 0.08, 0.62, 0, 1.08 + (s < 0 ? 0.12 : -0.05), -0.2 + s * 0.27, s * 0.35);
  hdBox(g, M.wood, 1.0, 0.22, 0.3, -0.3, 0.14, 0.55); hdBox(g, smat(null, '#d8c070', { rough: 1 }), 0.92, 0.06, 0.24, -0.3, 0.26, 0.55);
  for (let k = 0; k < 6; k++) { hdCyl(g, M.dwood, 0.03, 0.03, 0.45, -1.1 + k * 0.44, 0.22, 0.95); } hdBox(g, M.wood, 2.3, 0.04, 0.04, 0, 0.36, 0.95); hdBox(g, M.wood, 2.3, 0.04, 0.04, 0, 0.18, 0.95);
  hdBox(g, smat(null, '#c8b060', { rough: 1 }), 1.2, 0.05, 0.6, 0.4, 0.03, -0.25); return g; }
const hdVira = f => v => { v = v | 0; const g = f(v % 10); g.rotation.y = -Math.floor(v / 10) * Math.PI / 4; return grp(g); };
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { hdcurral: [mHdCurral, 1.0], hdgalv: [hdVira(mHdGalinha), 1.0], hdovelhav: [hdVira(mHdOvelha), 1.0], hdcabrav: [hdVira(mHdCabra), 1.0], hdporcov: [hdVira(mHdPorco), 1.0] });
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { hdcasa: [mHdCasa, 1.0], hdpier: [mHdPier, 1.0], hdespreg: [mHdEspreg, 1.0], hdcant: [mHdCanteiro, 1.0], hdcompost: [mHdCompost, 1.0], hdestufa: [mHdEstufa, 1.0],
  hdespant: [mHdEspantalho, 1.0], hdgal: [mHdGalinha, 1.0], hdovelha: [mHdOvelha, 1.0], hdcabra: [mHdCabra, 1.0], hdporco: [mHdPorco, 1.0], hdburro: [mHdBurro, 1.0], hdcolmeia: [mHdColmeia, 1.0], hdgalinheiro: [mHdGalinheiro, 1.0],
  hdmoinho: [mHdMoinho, 1.0], hdtracao: [mHdTracao, 1.0], hddebulha: [mHdDebulha, 1.0], hdmo: [mHdMo, 1.0], hdforno: [mHdForno, 1.0], hdserra: [mHdSerra, 1.0], hdesteira: [mHdEsteira, 1.0], hdbau: [mHdBau, 1.0], hdbarco: [mHdBarco, 1.0] });
/* protótipo: um único tipo de objeto (O.HDPROTO) e um mapa casa → [modelo, variante] montado pela página de fotos */
if (typeof O !== 'undefined' && O.HDPROTO == null) O.HDPROTO = 83;
const HD_FOTO = {};
if (typeof objSprite === 'function' && typeof O !== 'undefined') { const _osHD = objSprite; objSprite = function (o, x, y) { if (o === O.HDPROTO) { const q = HD_FOTO[y * MAP_W + x]; return q ? natureSprite(q[0], q[1]) : null; } return _osHD.apply(this, arguments); }; }
if (typeof CASTS !== 'undefined' && typeof O !== 'undefined') CASTS.add(O.HDPROTO);

/* ---- v1.242 (lista 21): galinheiro grande, chiqueiro com cercadinho e lama, portão da cerca e da muralha ---- */
function mHdGalinheiro2(v) { if (!v) return mHdGalinheiro(); const g = grp(), M = HD3.M();   /* galinheiro grande: dois corpos, telhado comprido, rampa e poleiro de fora */
  for (const x of [-0.95, -0.2, 0.55, 0.95]) for (const z of [-0.4, 0.4]) hdCyl(g, M.dwood, 0.045, 0.045, 0.55, x, 0.27, z);
  hdBox(g, M.old, 2.05, 0.6, 0.9, 0, 0.85, 0); for (const s of [-1, 1]) hdBox(g, M.shingle, 2.25, 0.05, 0.62, 0, 1.28, s * 0.25, s * 0.55); hdBox(g, M.dwood, 2.25, 0.05, 0.06, 0, 1.44, 0);
  for (const x of [-0.6, 0.15]) hdBox(g, M.dark, 0.24, 0.27, 0.02, x, 0.78, 0.46); hdBox(g, M.wood, 0.2, 0.03, 0.8, -0.6, 0.3, 0.8, 0.75); for (let k = 0; k < 4; k++) hdBox(g, M.dwood, 0.2, 0.02, 0.02, -0.6, 0.14 + k * 0.09, 1.08 - k * 0.13);
  for (const x of [0.7, 1.05]) hdCyl(g, M.dwood, 0.03, 0.03, 0.5, x, 0.25, 0.75); hdBox(g, M.wood, 0.5, 0.03, 0.03, 0.87, 0.5, 0.75); hdBox(g, M.wood, 0.5, 0.03, 0.03, 0.87, 0.34, 0.75);
  hdBox(g, M.thatch, 0.5, 0.04, 0.3, 0.87, 0.06, 0.4); return g; }
function mHdChiqueiro() { const g = grp(), M = HD3.M(), lama = smat(null, '#4e3c28', { rough: 1 }), lama2 = smat(null, '#3e2e1e', { rough: 0.6 });
  hdBox(g, lama, 2.7, 0.03, 1.75, 0, 0.02, 0.1); for (const [x, z, r] of [[-0.5, 0.45, 0.42], [0.45, 0.6, 0.32], [0.1, 0.15, 0.26]]) { const p = hdCyl(g, lama2, r, r, 0.02, x, 0.04, z, 14); p.scale.set(1.3, 1, 0.8); }   /* o chão de lama, com poças */
  for (const x of [-1.25, -0.3]) for (const z of [-0.75, -0.2]) hdCyl(g, M.dwood, 0.05, 0.05, 0.85, x, 0.42, z); hdBox(g, M.old, 1.0, 0.55, 0.05, -0.77, 0.38, -0.77); hdBox(g, M.old, 0.05, 0.55, 0.55, -1.27, 0.38, -0.47);
  for (const s of [-1, 1]) hdBox(g, M.thatch, 1.2, 0.07, 0.42, -0.77, 0.9 + (s < 0 ? 0.08 : -0.04), -0.47 + s * 0.18, s * 0.32);   /* a casinha coberta de palha */
  const mour = [[-1.35, 0.95], [-0.45, 0.95], [0.45, 0.95], [1.35, 0.95], [1.35, 0.1], [1.35, -0.75], [0.5, -0.75], [-1.35, 0.1]]; for (const [x, z] of mour) hdCyl(g, M.dwood, 0.045, 0.045, 0.55, x, 0.27, z);
  for (const y of [0.22, 0.42]) { hdBox(g, M.wood, 2.7, 0.04, 0.04, 0, y, 0.95); hdBox(g, M.wood, 0.04, 0.04, 1.7, 1.35, y, 0.1); hdBox(g, M.wood, 0.85, 0.04, 0.04, 0.92, y, -0.75); hdBox(g, M.wood, 0.04, 0.04, 0.85, -1.35, y, 0.52); }   /* cercadinho baixo */
  hdBox(g, M.old, 0.7, 0.14, 0.24, 0.6, 0.1, -0.45); hdBox(g, smat(null, '#8a7a4a', { rough: 1 }), 0.6, 0.03, 0.16, 0.6, 0.17, -0.45); return g; }   /* o cocho */
/* portão: v = aberto (1) + 2 × ao longo de y + 4 × de pedra; ocupa três casas */
function mHdPortao(v) { const g = grp(), M = HD3.M(), aberto = v & 1, aoY = v & 2, pedra = v & 4, c = grp();
  for (const s of [-1, 1]) { if (pedra) { hdBox(c, M.stone, 0.42, 1.25, 0.42, s * 1.5, 0.62, 0); hdBox(c, M.stone, 0.52, 0.1, 0.52, s * 1.5, 1.3, 0); } else { hdCyl(c, M.dwood, 0.09, 0.1, 1.2, s * 1.5, 0.6, 0, 8); hdBall(c, M.dwood, 0.1, s * 1.5, 1.22, 0); }
    const f = grp(); for (const y of [0.25, 0.55, 0.85]) hdBox(f, M.wood, 1.32, 0.07, 0.05, -s * 0.7, y, 0); for (const x of [0.08, 0.7, 1.3]) hdBox(f, M.dwood, 0.06, 0.78, 0.06, -s * x, 0.55, 0); hdBox(f, M.dwood, 1.5, 0.05, 0.04, -s * 0.7, 0.55, 0.03, 0, 0, s * 0.42);
    f.position.set(s * 1.42, 0, 0); f.rotation.y = aberto ? s * 1.35 : 0; c.add(f); }
  if (pedra) hdBox(c, M.dwood, 3.4, 0.12, 0.12, 0, 1.42, 0); c.rotation.y = aoY ? Math.PI / 2 : 0; g.add(c); return g; }
/* v1.249 deque do mar: ofurô oval de madeira (tradicional, de aduelas com aros de ferro), lounge circular rebaixado e a fogueira do centro */
function mHdOfuro() { const g = grp(), M = HD3.M(), hin = smat('oldplank', '#c89a5e', { bump: 1, side: THREE.DoubleSide }), topo = smat('wood', '#a87a44', { bump: 0.8 }), agua = smat(null, '#4f93a6', { rough: 0.12, metal: 0.15, transparent: true, opacity: 0.86 }), fe = smat(null, '#3a3632', { metal: 0.8, rough: 0.4 }), oz = -0.5, EX = 1.5, EZ = 0.95;
  const el = (o, y) => { o.scale.set(EX, 1, EZ); o.position.set(0, y, oz); g.add(o); return o; };
  el(mk(new THREE.CylinderGeometry(1, 0.93, 0.82, 32, 1, true), hin), 0.45); el(mk(new THREE.CylinderGeometry(0.93, 0.93, 0.05, 32), topo), 0.06); el(mk(new THREE.CylinderGeometry(0.97, 0.97, 0.03, 32), agua), 0.7);
  for (const y of [0.2, 0.62]) { const t = mk(new THREE.TorusGeometry(0.985, 0.028, 6, 36), fe); t.rotation.x = Math.PI / 2; t.scale.set(EX, EZ, 1); t.position.set(0, y, oz); g.add(t); }
  { const t = mk(new THREE.TorusGeometry(1.0, 0.05, 6, 36), topo); t.rotation.x = Math.PI / 2; t.scale.set(EX, EZ, 1); t.position.set(0, 0.86, oz); g.add(t); }
  hdBox(g, M.wood, 0.9, 0.22, 0.34, 0, 0.11, oz + 1.2); hdBox(g, M.wood, 0.9, 0.44, 0.3, 0, 0.22, oz + 0.98);   /* degraus */
  hdCyl(g, M.old, 0.14, 0.11, 0.24, 1.75, 0.12, oz + 0.7, 10); hdBox(g, M.wood, 0.5, 0.05, 0.3, -1.75, 0.3, oz + 0.6); for (const x of [-1.95, -1.55]) hdBox(g, M.dwood, 0.05, 0.3, 0.26, x, 0.15, oz + 0.6);   /* balde e banquinho */
  const vap = smat(null, '#ffffff', { transparent: true, opacity: 0.16, rough: 1 }); for (const [x, y, z, r] of [[-0.5, 1.0, -0.1, 0.22], [0.3, 1.2, 0.1, 0.28], [0.7, 0.95, -0.2, 0.18], [-0.1, 1.45, 0, 0.2]]) hdBall(g, vap, r, x, y, oz + z);
  return g; }
function mHdLounge() { const g = grp(), M = HD3.M(), cx = 3, cz = 3, DS = { side: THREE.DoubleSide }, tab = smat('oldplank', '#b08458', Object.assign({ bump: 1 }, DS)), esc = smat('wood', '#5a3c24', Object.assign({ bump: 1 }, DS)), ped = smat('stoneblock', '#8a8478', { bump: 1.2 }), R0 = 2.3, R1 = 1.72, Hh = 0.36;
  const disco = (r0, r1, y, mat) => { const o = mk(new THREE.RingGeometry(r0, r1, 40), mat); o.rotation.x = -Math.PI / 2; o.position.set(cx, y, cz); g.add(o); return o; }, tubo = (r, hh, y, mat) => { const o = mk(new THREE.CylinderGeometry(r, r, hh, 40, 1, true), mat); o.position.set(cx, y, cz); g.add(o); return o; };
  disco(R1, R0, Hh, tab); tubo(R0, Hh, Hh / 2, esc); tubo(R1, Hh, Hh / 2, esc);   /* o anel de tábuas levantado: dentro dele o chão fica mais baixo */
  { const o = mk(new THREE.CircleGeometry(R1, 40), ped); o.rotation.x = -Math.PI / 2; o.position.set(cx, 0.025, cz); g.add(o); }
  disco(1.18, 1.68, 0.2, tab); tubo(1.18, 0.2, 0.1, esc);   /* banco em anel */
  const cores = ['#a8442e', '#c8a24a', '#3e6a5a', '#a8442e', '#d8c8a0', '#3e6a5a', '#c8a24a', '#a8442e']; for (let k = 0; k < 8; k++) { if (k === 2) continue; const a = k / 8 * Math.PI * 2 + 0.2, o = hdBox(g, smat('cloth', cores[k], { bump: 0.6 }), 0.5, 0.1, 0.4, cx + Math.cos(a) * 1.43, 0.26, cz + Math.sin(a) * 1.43); o.rotation.y = -a + Math.PI / 2; }
  for (const sg of [-1, 1]) hdBox(g, M.wood, 0.5, 0.18, 0.34, cx + Math.cos(0.985 + sg * 0.0) * (R0 + 0.12), 0.09, cz + Math.sin(0.985) * (R0 + 0.12) + sg * 0.0);   /* degrau de entrada */
  hdCyl(g, M.dwood, 0.06, 0.07, 1.7, 0, 0.85, 0, 8); hdBox(g, M.dwood, 0.4, 0.05, 0.05, 0.17, 1.66, 0); hdBox(g, smat(null, '#ffe2a8', { emissive: '#ffcc80', ei: 0.9, rough: 0.3 }), 0.18, 0.24, 0.18, 0.34, 1.48, 0); hdBox(g, M.iron, 0.22, 0.03, 0.22, 0.34, 1.62, 0);   /* lampião no canto */
  return g; }
function mHdFogo() { const g = grp(), M = HD3.M(), ped = smat('stoneblock', '#77716a', { bump: 1.3 }), br = smat(null, '#ff7a20', { emissive: '#ff5a10', ei: 1.1, rough: 0.6 }), am = smat(null, '#ffd060', { emissive: '#ffb030', ei: 1.2, rough: 0.6 });
  { const t = mk(new THREE.TorusGeometry(0.42, 0.12, 8, 20), ped); t.rotation.x = Math.PI / 2; t.position.set(0, 0.12, 0); g.add(t); } hdCyl(g, smat(null, '#2a2420', { rough: 1 }), 0.36, 0.36, 0.06, 0, 0.05, 0, 16);
  for (const [a, l] of [[0.3, 0.6], [1.5, 0.55], [2.6, 0.6]]) { const o = hdCyl(g, M.dwood, 0.05, 0.05, l, 0, 0.14, 0, 6); o.rotation.z = Math.PI / 2; o.rotation.y = a; }
  for (const [x, z, r, hh, mt] of [[0, 0, 0.2, 0.62, br], [0.1, 0.06, 0.13, 0.46, am], [-0.1, -0.05, 0.12, 0.4, am], [0.02, -0.1, 0.09, 0.3, br]]) { const o = mk(new THREE.ConeGeometry(r, hh, 8), mt); o.position.set(x, 0.16 + hh / 2, z); g.add(o); }
  return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { hdofuro: [mHdOfuro, 1.0], hdlounge: [mHdLounge, 1.0], hdfogo: [mHdFogo, 1.0], hdnada: [() => grp(), 1.0] });
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { hdgalinheiro: [mHdGalinheiro2, 1.0], hdchiqueiro: [mHdChiqueiro, 1.0], hdportao: [mHdPortao, 1.0] });
