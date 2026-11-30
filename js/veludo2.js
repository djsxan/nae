// ============================================================
//  CASA DE VELUDO (estética chinesa com toque de Xangai, Prancheta 26/11): fachada, varanda da suíte,
//  móveis do térreo e do porão, paredes de madeira e seda pintada, luzes coloridas por ambiente.
//  Escala dos interiores: 1 casa = 2 m; o personagem tem perto de 1 unidade de altura.
// ============================================================
const VL_BC = ['#ff3a3a', '#3ad8a0', '#ffb020', '#9a5aff', '#ff3a8a', '#ff6a2a'];   /* cor de cada reservado (lanterna, luz no chão e almofadas) */
const VL_BCV = ['#5a0a14', '#14402e', '#5a3a0a', '#2e1450', '#4a0a2a', '#5a2410'];
const VL_RUGC = [['#5a0a14', '#1a2a4a'], ['#14303a', '#6a1612'], ['#5a3a0a', '#1a2a4a'], ['#4a0a2a', '#1a2a4a'], ['#2a1450', '#6a1612'], ['#5a0a14', '#14303a']];
const VL3 = {};
VL3.red = () => smat('wood', '#6a1612', { bump: 0.6, rough: 0.5 }); VL3.blk = () => smat('wood', '#1c100c', { bump: 0.5, rough: 0.45 }); VL3.brass = () => smat(null, '#b08a3a', { metal: 0.85, rough: 0.38 });
VL3.gold = () => smat(null, '#d4a94a', { metal: 0.9, rough: 0.28 }); VL3.wood = () => smat('wood', '#3a1c12', { bump: 0.5, rough: 0.5 }); VL3.tile = () => smat('shingle', '#24423a', { bump: 1 });
VL3.vel = c => smat('cloth', c, { bump: 0.5, rough: 0.8 }); VL3.ceram = c => smat(null, c, { rough: 0.35, metal: 0.05 });
VL3.glow = (c, k = 1) => smat(null, c, { emissive: c, ei: 1.6 * k, transparent: true, opacity: 0.94, rough: 0.5 });
/* lanterna de papel com tampas de latão e borla */
VL3.lantern = (o, x, y, z, c, s = 1, k = 1) => { o.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.2, 1).translate(x, y, z), VL3.glow(c, k), false)); for (const d of [1, -1]) o.add(mk(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 0.035 * s, 10).translate(x, y + d * 0.2 * s, z), VL3.brass())); o.add(wbox(0.012, 0.16 * s, 0.012, x, y - 0.3 * s, z, smat(null, '#c82a1a'))); };
VL3.light = (o, c, i, d, x, y, z) => { const p = new THREE.PointLight(typeof c === 'string' ? new THREE.Color(c).getHex() : c, i, d, 1.5); p.position.set(x, y, z); o.add(p); };
/* papel de seda envelhecido pintado com galhos de ameixeira */
let VL_SILK = null; VL3.silk = () => { if (VL_SILK) return VL_SILK; const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(2611);
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#cdb88c'); g.addColorStop(1, '#b49a6c'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { x.fillStyle = 'rgba(80,50,20,' + (R() * 0.06) + ')'; x.fillRect(R() * S, R() * S, 2, 2); }
  x.strokeStyle = 'rgba(200,150,60,0.35)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { const cx = R() * S, cy = R() * S * 0.5; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * 22, cy, 18 + k * 4, Math.PI, 0); x.stroke(); } }
  const branch = (px, py, a, len, w, d) => { const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; x.strokeStyle = '#2a1a10'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo((px + nx) / 2 + (R() - 0.5) * 30, (py + ny) / 2 + (R() - 0.5) * 30, nx, ny); x.stroke();
    if (d > 0) { branch(nx, ny, a + (R() - 0.3) * 0.9, len * 0.72, w * 0.66, d - 1); if (R() < 0.8) branch(nx, ny, a - (R() * 0.9 + 0.2), len * 0.6, w * 0.6, d - 1); }
    if (d < 2) for (let k = 0; k < 3; k++) { const fx = nx + (R() - 0.5) * 26, fy = ny + (R() - 0.5) * 26; x.fillStyle = R() < 0.5 ? '#c8546a' : '#d87a8a'; for (let p = 0; p < 5; p++) { x.beginPath(); x.arc(fx + Math.cos(p * 1.26) * 4, fy + Math.sin(p * 1.26) * 4, 4, 0, 7); x.fill(); } x.fillStyle = '#f4dca0'; x.beginPath(); x.arc(fx, fy, 2, 0, 7); x.fill(); } };
  branch(-10, S * 0.95, -0.7, 120, 14, 4); branch(S + 10, S * 0.55, -2.6, 100, 11, 4); x.fillStyle = '#a8241c'; x.fillRect(S * 0.82, S * 0.08, 22, 28);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return VL_SILK = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
/* tapete chinês: campo, barra com grega dourada, medalhão no centro e leques nos cantos */
const VL_RUGM = {}; VL3.rugMat = (field, border) => { const key = field + border; if (VL_RUGM[key]) return VL_RUGM[key]; const S = 512, gold = '#d4a94a', c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(field.length * 31 + border.charCodeAt(2));
  x.fillStyle = border; x.fillRect(0, 0, S, S); x.fillStyle = gold; x.fillRect(18, 18, S - 36, 6); x.fillRect(18, S - 24, S - 36, 6); x.fillRect(18, 18, 6, S - 36); x.fillRect(S - 24, 18, 6, S - 36);
  x.strokeStyle = gold; x.lineWidth = 4; for (let i = 0; i < 16; i++) { const p = 40 + i * (S - 80) / 16; for (const [a, b] of [[p, 44], [p, S - 60], [44, p], [S - 60, p]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + 14, b); x.lineTo(a + 14, b + 14); x.lineTo(a + 5, b + 14); x.lineTo(a + 5, b + 6); x.stroke(); } }
  x.fillStyle = field; x.fillRect(84, 84, S - 168, S - 168); for (let i = 0; i < 1800; i++) { x.fillStyle = 'rgba(0,0,0,' + R() * 0.08 + ')'; x.fillRect(84 + R() * (S - 168), 84 + R() * (S - 168), 2, 2); }
  x.strokeStyle = gold; x.lineWidth = 6; x.beginPath(); x.arc(S / 2, S / 2, 92, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(S / 2, S / 2, 72, 0, 7); x.stroke(); x.fillStyle = border; x.beginPath(); x.arc(S / 2, S / 2, 52, 0, 7); x.fill();
  x.fillStyle = gold; for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; x.beginPath(); x.ellipse(S / 2 + Math.cos(a) * 30, S / 2 + Math.sin(a) * 30, 14, 7, a, 0, 7); x.fill(); }
  for (const [cx, cy, a] of [[84, 84, 0], [S - 84, 84, Math.PI / 2], [S - 84, S - 84, Math.PI], [84, S - 84, -Math.PI / 2]]) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 60, a, a + Math.PI / 2); x.closePath(); x.fill(); x.fillStyle = field; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 40, a, a + Math.PI / 2); x.closePath(); x.fill(); x.fillStyle = gold; }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return VL_RUGM[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
VL3.rug = (o, x, z, w, d, ci, y = 0.075) => { const [f, b] = VL_RUGC[ci % VL_RUGC.length], m = mk(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), VL3.rugMat(f, b), false); m.receiveShadow = true; o.add(m); };
/* mapa das casas nobres com alfinetes e fios vermelhos (escritório da Dama Ysolde) */
let VL_MAP = null; VL3.mapMat = () => { if (VL_MAP) return VL_MAP; const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#c8b080'; x.fillRect(0, 0, 512, 384); x.strokeStyle = '#5a3a1a'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 376);
  const C = [['#6a1230', 120, 120], ['#2a4a8a', 260, 90], ['#2a6a3a', 400, 130], ['#8a6a1a', 150, 260], ['#4a2a6a', 300, 250], ['#8a2a1a', 420, 290]]; C.forEach(([c0, cx, cy]) => { x.fillStyle = c0; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(cx, cy, 70, 50, cx * 0.01, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = '#c82020'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); });
  x.strokeStyle = '#c82020'; x.lineWidth = 2; x.beginPath(); C.forEach(([, cx, cy], i) => i ? x.lineTo(cx, cy) : x.moveTo(cx, cy)); x.lineTo(C[0][1], C[0][2]); x.moveTo(C[1][1], C[1][2]); x.lineTo(C[4][1], C[4][2]); x.stroke();
  x.fillStyle = '#3a2a1a'; x.font = 'bold 26px Georgia'; x.fillText('AS CASAS DE NAE', 150, 40); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return VL_MAP = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
VL3.smoke = (o, x, y, z, n = 3) => { for (let q = 0; q < n; q++) { const p = mk(new THREE.PlaneGeometry(0.3, 0.8), smat(null, '#e8e0f0', { transparent: true, opacity: 0.07, side: THREE.DoubleSide }), false); p.material.depthWrite = false; p.position.set(x + q * 0.05, y + 0.4 + q * 0.35, z); p.rotation.y = q; o.add(p); } };

// ---------- móveis ----------
const VFURN = {
  /* reservado: sofá de veludo em U com base entalhada, mesa redonda com chá, tapete, lanterna da própria cor e cortina de contas nas pontas */
  vbooth(g, f, C) { const c = VL_BC[(f.c | 0) % 6], cv = VL3.vel(VL_BCV[(f.c | 0) % 6]), wd = VL3.wood(), red = VL3.red(), brass = VL3.brass(), blk = VL3.blk();
    VL3.rug(g, 0, 0, 1.95, 1.95, f.c | 0);
    g.add(wbox(1.8, 0.16, 0.32, 0, 0.08, -0.62, wd, 1)); g.add(wbox(1.72, 0.07, 0.3, 0, 0.2, -0.62, cv, 1)); g.add(wbox(1.8, 0.38, 0.09, 0, 0.38, -0.78, cv, 1)); g.add(wbox(1.86, 0.045, 0.12, 0, 0.59, -0.78, wd));
    for (const s of [-1, 1]) { g.add(wbox(0.32, 0.16, 1.0, s * 0.74, 0.08, 0.06, wd, 1)); g.add(wbox(0.3, 0.07, 0.98, s * 0.74, 0.2, 0.06, cv, 1)); g.add(wbox(0.09, 0.32, 1.06, s * 0.88, 0.35, 0.03, cv, 1)); g.add(wbox(0.11, 0.045, 1.1, s * 0.88, 0.52, 0.03, wd)); g.add(wbox(0.13, 0.13, 0.13, s * 0.88, 0.065, 0.6, red));
      for (let q = 0; q < 5; q++) g.add(wbox(0.008, 1.0, 0.008, s * (0.86 - q * 0.035), 1.05, 0.66, smat(null, q % 2 ? '#d4a94a' : c, { metal: 0.6, rough: 0.3 }))); }
    g.add(mk(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 20).translate(0, 0.38, 0.0), blk)); g.add(mk(new THREE.CylinderGeometry(0.05, 0.11, 0.36, 8).translate(0, 0.18, 0.0), wd));
    g.add(mk(new THREE.SphereGeometry(0.04, 10, 8).translate(0.17, 0.432, -0.17), VL3.ceram('#e8e0d0'))); for (const [dx, dz] of [[0.06, -0.24], [0.23, -0.06], [-0.04, -0.25]]) g.add(mk(new THREE.CylinderGeometry(0.018, 0.013, 0.03, 8).translate(dx, 0.413, dz), VL3.ceram('#e8e0d0')));   /* lista 8: bule e xícaras na borda do fundo, o centro fica livre para as bandejas */
    g.add(mk(new THREE.CylinderGeometry(0.03, 0.034, 0.17, 8).translate(-0.17, 0.48, -0.17), smat(null, '#7a1a2a', { transparent: true, opacity: 0.85, rough: 0.1 })));
    g.add(wbox(1.86, 0.04, 0.04, 0, 1.55, 0.66, brass)); g.add(wbox(0.01, 2.3 - 1.62, 0.01, 0, (2.3 + 1.62) / 2, 0, smat(null, '#2a1a10'))); VL3.lantern(g, 0, 1.45, 0, c, 0.62); VL3.light(g, c, 1.4, 2.4, 0, 1.1, 0.1); },
  /* balcão: prateleiras com espelho entalhado, garrafas, potes de vinho de arroz lacrados, passagem para o barman e balcão de madeira entalhada com tampo de latão e gramofone */
  vbar(g, f, C) { const L = Math.max(f.w, f.h), wd = VL3.wood(), red = VL3.red(), brass = VL3.brass(), ranma = smat('ranma', '#ffffff', { bump: 0.6 });
    g.add(wbox(L - 0.1, 0.92, 0.3, 0, 0.46, -0.82, wd, 1)); g.add(wbox(L, 0.03, 0.34, 0, 0.93, -0.82, brass)); g.add(wbox(L - 0.7, 0.72, 0.03, 0, 1.34, -0.95, smat(null, '#b8b0a4', { metal: 1, rough: 0.12 }), 1));
    g.add(wbox(L - 0.6, 0.06, 0.06, 0, 1.72, -0.94, red)); g.add(wbox(L - 0.6, 0.06, 0.06, 0, 0.97, -0.94, red)); for (const s of [-1, 1]) g.add(wbox(0.07, 0.8, 0.06, s * (L - 0.66) / 2, 1.34, -0.94, red));
    for (let q = 0; q < 2; q++) g.add(wbox(L - 0.7, 0.025, 0.13, 0, 1.13 + q * 0.33, -0.9, wd));
    for (let q = 0; q < 18; q++) g.add(mk(new THREE.CylinderGeometry(0.019, 0.023, 0.11, 8).translate(-(L - 0.9) / 2 + (q % 9) * ((L - 0.9) / 8), 1.2 + (q >= 9 ? 0.33 : 0), -0.9), smat(null, ['#c8a040', '#3a8a5a', '#8a2a1a', '#e8d8b0'][q % 4], { transparent: true, opacity: 0.85, rough: 0.1 })));
    for (let q = 0; q < 4; q++) { const jx = -L / 2 + 0.5 + q * (L - 1) / 3; g.add(mk(new THREE.SphereGeometry(0.13, 12, 10).scale(1, 1.15, 1).translate(jx, 0.15, -0.5), VL3.ceram('#6a3a1c'))); g.add(wbox(0.12, 0.05, 0.12, jx, 0.31, -0.5, smat('cloth', '#b8261c'))); }
    g.add(wbox(L, 0.5, 0.2, 0, 0.25, 0.42, wd, 1)); g.add(wbox(L + 0.08, 0.036, 0.3, 0, 0.52, 0.4, brass)); for (let q = 0; q < 7; q++) g.add(wbox(0.3, 0.3, 0.012, -L / 2 + 0.3 + q * (L - 0.6) / 6, 0.26, 0.525, ranma));
    { const gp = grp(); gp.add(wbox(0.24, 0.1, 0.24, 0, 0.05, 0, smat('wood', '#5a2a14', { rough: 0.3 }))); gp.add(mk(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18).translate(0, 0.105, 0), VL3.blk())); gp.add(wbox(0.02, 0.17, 0.02, 0.08, 0.18, 0.08, brass)); const h = mk(new THREE.CylinderGeometry(0.15, 0.01, 0.32, 18, 1, true), brass); h.material.side = THREE.DoubleSide; h.rotation.z = -1.0; h.position.set(0, 0.35, 0.08); gp.add(h); gp.position.set(L / 2 - 0.25, 0.54, 0.4); gp.rotation.y = -0.4; g.add(gp); }
    for (const s of [-0.28, 0.22]) VL3.lantern(g, s * L, 1.62, 0.0, '#ffb040', 0.6); VL3.light(g, '#ffa040', 1.8, 3.2, 0, 1.3, 0.2); },
  vstool(g) { g.add(mk(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 12).translate(0, 0.33, 0), VL3.vel('#6a0a1a'))); g.add(mk(new THREE.CylinderGeometry(0.02, 0.03, 0.31, 6).translate(0, 0.155, 0), VL3.brass())); g.add(mk(new THREE.TorusGeometry(0.08, 0.008, 4, 12).rotateX(Math.PI / 2).translate(0, 0.1, 0), VL3.brass())); },
  /* estrado da banda atrás do palco, com cortinas de veludo no fundo e os instrumentos: erhu, pipa e tambor */
  vband(g, f, C) { const L = Math.max(f.w, f.h), blk = VL3.blk(), brass = VL3.brass(), red = VL3.red(), vel = VL3.vel('#6a0a1a'), wd = VL3.wood();
    g.add(wbox(L - 0.4, 0.14, 1.75, 0, 0.07, 0.05, blk, 1)); for (const s2 of [-1, 1]) g.add(wbox(L - 0.36, 0.03, 0.04, 0, 0.15, 0.05 + s2 * 0.88, brass)); for (const s2 of [-1, 1]) g.add(wbox(0.04, 0.03, 1.79, s2 * (L - 0.4) / 2, 0.15, 0.05, brass));
    for (let q = 0; q < 14; q++) g.add(mk(new THREE.CylinderGeometry(0.07, 0.09, 2.15, 8).translate(-L / 2 + 0.3 + q * (L - 0.6) / 13, 1.13, -0.86), vel)); g.add(wbox(L - 0.2, 0.18, 0.14, 0, 2.18, -0.86, red)); g.add(wbox(L - 0.2, 0.03, 0.15, 0, 2.08, -0.86, brass));
    const by = 0.15; g.add(mk(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 10).rotateX(Math.PI / 2).translate(-1.0, by + 0.28, 0.32), wd)); g.add(wbox(0.012, 0.42, 0.012, -1.0, by + 0.48, 0.32, wd));
    g.add(mk(new THREE.SphereGeometry(0.12, 12, 10).scale(0.8, 1.15, 0.3).translate(0.08, by + 0.44, 0.22), smat('wood', '#9a6a30', { rough: 0.35 }))); g.add(wbox(0.03, 0.2, 0.02, 0.08, by + 0.64, 0.22, wd));
    g.add(mk(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 18).rotateX(Math.PI / 2.6).translate(1.15, by + 0.46, 0.1), red)); g.add(mk(new THREE.CylinderGeometry(0.21, 0.21, 0.27, 18).rotateX(Math.PI / 2.6).translate(1.15, by + 0.46, 0.1), smat('cloth', '#e8d8b0', { bump: 0.2 }))); for (const s of [-1, 1]) g.add(wbox(0.03, 0.34, 0.03, 1.15 + s * 0.17, by + 0.17, 0.1, wd));
    for (const s of [-1, 0, 1]) g.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 10).translate(s * 1.05, by + 0.09, 0.62), VL3.vel('#3a0a10')));
    VL3.light(g, '#ffa050', 1.2, 3, 0, 1.3, 0.3); },
  /* palco redondo de laca preta e vermelha com aro de latão, lamparinas a óleo, a barra de latão e o facho de luz */
  vstage(g, f, C) { const r = 1.15, blk = VL3.blk(), red = VL3.red(), brass = VL3.brass();
    g.add(mk(new THREE.CylinderGeometry(r, r + 0.04, 0.24, 36).translate(0, 0.12, 0), blk)); g.add(mk(new THREE.CylinderGeometry(r + 0.045, r + 0.045, 0.06, 36, 1, true).translate(0, 0.13, 0), red)); g.add(mk(new THREE.TorusGeometry(r, 0.025, 6, 40).rotateX(Math.PI / 2).translate(0, 0.245, 0), brass));
    g.add(mk(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 24, 1, false, -Math.PI / 2, Math.PI).translate(0, 0.06, r), blk));
    for (let q = 0; q < 14; q++) { const a = q / 14 * Math.PI * 2, lx = Math.cos(a) * (r - 0.08), lz = Math.sin(a) * (r - 0.08); g.add(mk(new THREE.CylinderGeometry(0.035, 0.025, 0.04, 8).translate(lx, 0.27, lz), brass)); g.add(mk(new THREE.ConeGeometry(0.016, 0.05, 6).translate(lx, 0.31, lz), VL3.glow('#ffb040', 1.4), false)); }
    g.add(mk(new THREE.CylinderGeometry(0.022, 0.022, 2.05, 10).translate(0, 0.24 + 1.025, 0), brass)); g.add(mk(new THREE.SphereGeometry(0.05, 10, 8).translate(0, 2.3, 0), brass));
    const cone = mk(new THREE.CylinderGeometry(0.2, r, 2.0, 24, 1, true).translate(0, 1.3, 0), smat(null, '#ff3aa0', { emissive: '#ff3aa0', ei: 0.9, transparent: true, opacity: 0.08, side: THREE.DoubleSide }), false); cone.material.depthWrite = false; g.add(cone);
    VL3.light(g, '#ff2a90', 3.2, 4.5, 0, 2.0, 0.3); },
  vrunner(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(0.95, 0.02, L - 0.1, 0, 0.075, 0, smat('cloth', '#7a1418', { bump: 0.4 }), 1)); g.add(wbox(1.0, 0.022, 0.04, 0, 0.076, -L / 2 + 0.07, VL3.brass())); g.add(wbox(0.06, 0.021, L - 0.1, 0.42, 0.077, 0, VL3.gold())); g.add(wbox(0.06, 0.021, L - 0.1, -0.42, 0.077, 0, VL3.gold())); },
  /* coluna laqueada com base de pedra, anéis de latão e mísula no alto */
  vcol(g) { const red = VL3.red(), brass = VL3.brass(); g.add(mk(new THREE.CylinderGeometry(0.12, 0.13, 2.3, 14).translate(0, 1.15, 0), red)); g.add(mk(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14).translate(0, 0.06, 0), smat('rock', '#5a5248')));
    for (const y of [0.5, 1.9]) g.add(mk(new THREE.CylinderGeometry(0.135, 0.135, 0.04, 14).translate(0, y, 0), brass)); g.add(wbox(0.34, 0.08, 0.34, 0, 2.22, 0, red)); g.add(wbox(0.24, 0.06, 0.24, 0, 2.15, 0, brass)); },
  /* elevador na parede leste: poço com grade de latão, gaiola com porta sanfonada e mostrador do andar */
  vlift(g, f) { const brass = VL3.brass(), blk = VL3.blk(), x0 = -0.6, x1 = 0.6, z0 = -0.7, z1 = 0.7;
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) g.add(wbox(0.08, 2.3, 0.08, px, 1.15, pz, blk));
    for (let q = 1; q < 9; q++) { const zz = z0 + q * (z1 - z0) / 9; if (q > 2 && q < 7) continue; g.add(wbox(0.015, 1.2, 0.015, x0, 0.6, zz, brass)); } for (let q = 1; q < 8; q++) g.add(wbox(0.015, 1.2, 0.015, x0 + q * (x1 - x0) / 8, 0.6, z1, brass));
    for (let q = 1; q < 8; q++) g.add(wbox(0.012, 1.0, 0.012, x0 + q * (x1 - x0) / 8, 1.8, z1, brass)); g.add(wbox(x1 - x0, 0.05, 0.05, 0, 1.25, z1, brass)); g.add(wbox(0.05, 0.05, z1 - z0, x0, 1.25, 0, brass));
    g.add(mk(new THREE.CircleGeometry(0.13, 16, 0, Math.PI).rotateY(-Math.PI / 2).translate(x0 - 0.05, 1.42, 0), brass)); g.add(wbox(0.02, 0.1, 0.012, x0 - 0.06, 1.45, 0.03, blk));
    const cg = grp(); cg.add(wbox(1.0, 0.05, 1.2, 0, 0.05, 0, smat('oldplank', '#5a3820', { bump: 0.7 }), 1)); cg.add(wbox(1.0, 0.05, 1.2, 0, 1.2, 0, brass)); cg.add(mk(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, 0.6, 1.6).translate(0, 1.22, 0), brass));
    for (let q = 0; q < 7; q++) { cg.add(wbox(0.014, 1.12, 0.014, 0.5, 0.62, -0.55 + q * 0.18, brass)); cg.add(wbox(0.014, 1.12, 0.014, -0.45 + q * 0.15, 0.62, 0.6, brass)); }
    for (let q = 0; q < 5; q++) for (const s of [-1, 1]) { const b = wbox(0.012, 1.1, 0.012, 0, 0, 0, brass); b.position.set(-0.5, 0.62, -0.4 + q * 0.2); b.rotation.x = s * 0.35; cg.add(b); }
    cg.add(mk(new THREE.TorusGeometry(0.1, 0.015, 6, 16).translate(0.35, 0.65, -0.4), brass)); g.add(cg); VL3.lantern(g, 0, 1.0, 0, '#ffd060', 0.45); VL3.light(g, '#ffd070', 0.9, 2.2, -0.9, 1.4, 0); },
  vrug(g, f) { VL3.rug(g, 0, 0, f.w - 0.1, f.h - 0.1, f.c | 0); },
  varm(g) { const wd = VL3.wood(), v = VL3.vel('#5a0a14'); g.add(wbox(0.5, 0.2, 0.45, 0, 0.1, 0, wd, 1)); g.add(wbox(0.46, 0.06, 0.42, 0, 0.23, 0.01, v, 1)); g.add(wbox(0.5, 0.36, 0.08, 0, 0.42, -0.2, v, 1)); for (const s of [-1, 1]) g.add(wbox(0.06, 0.16, 0.42, s * 0.23, 0.34, 0, wd)); },
  vplant(g) { g.add(mk(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12).translate(0, 0.14, 0), VL3.ceram('#2a5a4a'))); for (let q = 0; q < 6; q++) g.add(wbox(0.025, 0.9 + q * 0.08, 0.025, -0.05 + (q % 3) * 0.05, 0.6 + q * 0.04, -0.03 + (q >> 1) * 0.03, smat('wood', '#4a7a2a')));
    for (let q = 0; q < 9; q++) { const a = q * 0.8, l = mk(new THREE.SphereGeometry(0.09, 8, 6).scale(1, 0.3, 2.2), smat('cloth', '#3a6a2a')); l.position.set(Math.cos(a) * 0.12, 0.7 + (q % 4) * 0.18, Math.sin(a) * 0.12); l.rotation.y = a; l.rotation.x = 0.5; g.add(l); } },
  /* incensário de bronze de três pés, com brasa e fumaça */
  vding(g) { const b = smat(null, '#5a4a2a', { metal: 0.7, rough: 0.5 }); g.add(mk(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(0, 0.34, 0), b)); for (let q = 0; q < 3; q++) { const a = q * 2.1; g.add(wbox(0.03, 0.2, 0.03, Math.cos(a) * 0.1, 0.12, Math.sin(a) * 0.1, b)); }
    for (const s of [-1, 1]) g.add(mk(new THREE.TorusGeometry(0.05, 0.012, 6, 12).translate(s * 0.16, 0.38, 0), b)); g.add(mk(new THREE.CircleGeometry(0.15, 14).rotateX(-Math.PI / 2).translate(0, 0.345, 0), VL3.glow('#ff6a1a', 0.7), false)); VL3.smoke(g, 0, 0.4, 0); },
  vvase(g) { const c = '#1a3a6a'; g.add(mk(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 1.5, 1).translate(0, 0.3, 0), VL3.ceram(c))); g.add(mk(new THREE.CylinderGeometry(0.08, 0.12, 0.16, 12).translate(0, 0.64, 0), VL3.ceram(c))); g.add(mk(new THREE.TorusGeometry(0.15, 0.015, 6, 16).rotateX(Math.PI / 2).translate(0, 0.35, 0), VL3.ceram('#e8e0d0'))); },
  /* ---- porão ---- */
  vfiles(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.1, 1.2, 0.36, 0, 0.6, -0.3, smat('drawers', '#ffffff', { bump: 0.5 }), 1)); g.add(wbox(L - 0.06, 0.04, 0.4, 0, 1.22, -0.3, VL3.brass()));
    if (f.v === 1) { const m = mk(new THREE.PlaneGeometry(1.6, 1.1), VL3.mapMat()); m.position.set(0, 1.85, -0.46); g.add(m); g.add(wbox(1.7, 1.2, 0.03, 0, 1.85, -0.48, VL3.wood())); } },
  vsafe(g) { const iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); g.add(wbox(0.62, 0.78, 0.56, 0, 0.39, -0.1, iron, 1)); g.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16).rotateX(Math.PI / 2).translate(0, 0.46, 0.19), VL3.brass())); g.add(wbox(0.04, 0.12, 0.02, -0.17, 0.26, 0.19, VL3.brass())); },
  vdesk(g, f) { const L = Math.max(f.w, f.h), wd = VL3.wood(), brass = VL3.brass(); g.add(wbox(L - 0.1, 0.42, 0.85, 0, 0.21, 0, wd, 1)); g.add(wbox(L - 0.04, 0.04, 0.9, 0, 0.44, 0, smat('cloth', '#2a4a2a', { bump: 0.2 })));
    for (let q = 0; q < 6; q++) g.add(wbox(0.18, 0.005, 0.24, -0.5 + q * 0.12, 0.465 + q * 0.002, 0.1 + (q % 2) * 0.1, smat(null, '#e8dcc0')));
    g.add(mk(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 8).translate(0.6, 0.54, -0.2), brass)); g.add(mk(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 14, 1, true, 0, Math.PI).rotateX(Math.PI / 2).translate(0.6, 0.64, -0.2), VL3.glow('#3ac860', 0.8), false)); VL3.light(g, '#60e080', 0.7, 2, 0.6, 0.8, -0.1); },
  vchairhi(g) { const wd = VL3.wood(), v = VL3.vel('#6a0a1a'); g.add(wbox(0.6, 0.25, 0.5, 0, 0.12, 0, wd, 1)); g.add(wbox(0.56, 0.06, 0.46, 0, 0.27, 0, v, 1)); g.add(wbox(0.6, 0.85, 0.1, 0, 0.55, -0.25, v, 1)); g.add(wbox(0.66, 0.06, 0.14, 0, 1.0, -0.25, VL3.brass())); },
  vchair(g) { const wd = VL3.wood(), v = VL3.vel('#3a1a2a'); g.add(wbox(0.4, 0.22, 0.4, 0, 0.11, 0, wd, 1)); g.add(wbox(0.38, 0.06, 0.38, 0, 0.24, 0, v, 1)); g.add(wbox(0.38, 0.3, 0.06, 0, 0.42, -0.18, wd, 1)); },
  vincense(g) { g.add(wbox(0.4, 0.38, 0.4, 0, 0.19, 0, VL3.wood(), 1)); g.add(mk(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 10).translate(0, 0.44, 0), smat(null, '#5a4a2a', { metal: 0.7 }))); VL3.smoke(g, 0, 0.5, 0, 2); },
  /* estante que esconde a passagem para a adega, meio aberta (encostada na borda do lado da parede) */
  vbookdoor(g) { const sh = grp(), wd = VL3.wood(); sh.add(wbox(0.12, 1.3, 1.0, 0, 0.65, 0, wd, 1)); for (let q = 0; q < 4; q++) { sh.add(wbox(0.3, 0.03, 0.95, 0.12, 0.2 + q * 0.33, 0, wd)); for (let k = 0; k < 7; k++) sh.add(wbox(0.18, 0.24, 0.07, 0.12, 0.33 + q * 0.33, -0.4 + k * 0.13, smat('cloth', ['#6a1418', '#2a3a5a', '#3a5a2a', '#6a4a1a'][(q + k) % 4]))); }
    sh.position.set(0.1, 0, -0.42); sh.rotation.y = 0.9; g.add(sh); },
  vjar(g) { g.add(mk(new THREE.SphereGeometry(0.28, 14, 10).scale(1, 1.25, 1).translate(0, 0.38, -0.05), VL3.ceram('#6a3a1c'))); g.add(mk(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12).translate(0, 0.74, -0.05), VL3.ceram('#5a3418'))); g.add(wbox(0.24, 0.05, 0.24, 0, 0.8, -0.05, smat('cloth', '#b8261c'))); },
  vjars(g) { for (const [x, z, s] of [[-0.2, -0.15, 1], [0.18, -0.1, 0.85], [0, 0.2, 0.9]]) g.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.2, 1).translate(x, 0.2 * s, z), VL3.ceram('#7a4a24'))); },
  vbarrels(g, f) { const L = Math.max(f.w, f.h), iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }), wd = VL3.wood(); g.add(wbox(L - 0.1, 1.2, 0.1, 0, 0.6, -0.42, wd));
    for (let r = 0; r < 2; r++) for (let q = 0; q < L; q++) { const bx = -L / 2 + 0.5 + q, by = 0.28 + r * 0.55; g.add(mk(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 14).rotateX(Math.PI / 2).translate(bx, by, -0.08), smat('wood', '#6a4422', { bump: 0.7 }))); for (const s of [-0.2, 0.2]) g.add(mk(new THREE.TorusGeometry(0.265, 0.02, 6, 16).translate(bx, by, -0.08 + s), iron)); } },
  vtable(g, f) { const wd = VL3.wood(); if (f.w > 1 || f.h > 1) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.3, 0.05, 0.8, 0, 0.42, 0, wd, 1)); for (const [x, z] of [[-L / 2 + 0.3, -0.3], [L / 2 - 0.3, -0.3], [-L / 2 + 0.3, 0.3], [L / 2 - 0.3, 0.3]]) g.add(wbox(0.06, 0.4, 0.06, x, 0.2, z, wd));
      for (let q = 0; q < 3; q++) g.add(wbox(0.05, 0.05, 0.05, -0.1 + q * 0.09, 0.47, (q % 2) * 0.08, smat(null, '#e8e0d0'))); for (let q = 0; q < 6; q++) g.add(mk(new THREE.CylinderGeometry(0.04, 0.04, 0.015, 10).translate(0.3, 0.452 + q * 0.016, 0.15), smat(null, '#d4a94a', { metal: 0.8 }))); VL3.lantern(g, 0, 1.35, 0, '#ff8a2a', 0.6); VL3.light(g, '#ff8030', 1.1, 3.2, 0, 1.1, 0); return; }
    g.add(mk(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16).translate(0, 0.42, 0), wd)); g.add(mk(new THREE.CylinderGeometry(0.06, 0.12, 0.4, 8).translate(0, 0.2, 0), wd)); for (let q = 0; q < 3; q++) g.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8).translate(-0.13 + q * 0.13, 0.48, -0.05), smat(null, '#8a2a1a', { transparent: true, opacity: 0.8 })));
    VL3.lantern(g, 0.4, 1.35, 0.2, '#ffb040', 0.6); VL3.light(g, '#ffa040', 1.3, 4, 0.4, 1.1, 0.2); },
  /* porta pesada de madeira com ferragens, na borda do lado da parede */
  vdoor(g) { const wd = smat('wood', '#4a2a16', { bump: 0.8 }), iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); g.add(wbox(0.9, 1.45, 0.08, 0, 0.73, -0.46, wd, 1)); for (const y of [0.3, 0.75, 1.2]) g.add(wbox(0.92, 0.06, 0.09, 0, y, -0.45, iron)); g.add(mk(new THREE.TorusGeometry(0.06, 0.015, 6, 12).translate(0.3, 0.75, -0.41), iron));
    for (const s of [-1, 1]) g.add(wbox(0.08, 1.55, 0.14, s * 0.49, 0.78, -0.46, VL3.wood())); g.add(wbox(1.06, 0.1, 0.14, 0, 1.52, -0.46, VL3.wood())); g.add(wbox(0.16, 0.12, 0.02, 0, 1.18, -0.41, iron)); },
  vstraw(g, f) { g.add(wbox(f.w - 0.2, 0.05, f.h - 0.3, 0, 0.09, 0, smat('thatch', '#c8a860', { bump: 0.8 }), 0.8)); const iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); for (let q = 0; q < 7; q++) g.add(mk(new THREE.TorusGeometry(0.04, 0.012, 5, 8).rotateY(q % 2 ? Math.PI / 2 : 0).translate(f.w / 2 - 0.12, 0.95 - q * 0.08, 0.3), iron)); VL3.light(g, '#8aa0ff', 0.8, 3.5, 0, 1.2, -0.4); },
};
if (typeof furnX === 'function') { Nae.gancho('furnX', 'veludo.furnX-veludo2', function (next, g, f, C) { const B = VFURN[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 7500); }

// ---------- paredes, piso de pedra no vão, céu de lanternas e luzes de cada ambiente ----------
function velvetInterior(o, b, fl, P) { const { w, h, hw, t } = P;
  if (fl === 0) { const wood = VL3.wood(), brass = VL3.brass(), red = VL3.red(), silk = VL3.silk(), ranma = smat('ranma', '#ffffff', { bump: 0.6 });
    const band = (len, put) => { put(len / 2, 0.25, 0.5, wood, 0.05); put(len / 2, 0.52, 0.04, brass, 0.06); put(len / 2, (0.56 + hw - 0.28) / 2, hw - 0.28 - 0.56, silk, 0.03); put(len / 2, hw - 0.14, 0.26, ranma, 0.05); };
    band(w, (c, y, hh, m, d) => o.add(wbox(w, hh, d, c, y, t + d / 2, m, 0.45))); band(h, (c, y, hh, m, d) => o.add(wbox(d, hh, h, t + d / 2, y, c, m, 0.45)));
    for (let q = 0; q <= 5; q++) o.add(wbox(0.16, hw, 0.1, Math.min(Math.max(q * w / 5, 0.25), w - 0.1), hw / 2, t + 0.05, red, 0.6)); for (let q = 1; q <= 4; q++) o.add(wbox(0.1, hw, 0.16, t + 0.05, hw / 2, Math.min(q * h / 4, h - 0.1), red, 0.6));
    o.add(wbox(7.4, 0.012, 8.2, 6.5, 0.066, 7.0, smat('stoneblock', '#7a6a58', { bump: 0.6, rough: 0.8 }), 0.7));   /* lajes de pedra no vão */
    const cols = ['#ff2a1a', '#ff2a1a', '#ffb020', '#3ad8a0', '#ff3a8a', '#9a5aff'];   /* lanternas penduradas no vão, cada uma de uma cor */
    for (let q = 0; q < 9; q++) { const x = 3.4 + (q * 1.93) % 6.2, z = 6.3 + (q * 1.17) % 2.6, len = 0.25 + (q * 0.37) % 0.55; o.add(wbox(0.01, len, 0.01, x, hw - len / 2, z, smat(null, '#2a1a10'))); VL3.lantern(o, x, hw - len - 0.22, z, cols[q % 6], 1.0); }
    for (const [x, z] of [[2.95, 6.5], [10.05, 6.5]]) { o.add(wbox(0.01, hw - 1.62, 0.01, x, (hw + 1.62) / 2, z, brass)); const bm = brass; for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2; o.add(wbox(0.008, 0.3, 0.008, x + Math.cos(a) * 0.11, 1.32 + 0.15, z + Math.sin(a) * 0.11, bm)); } o.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14).translate(x, 1.32, z), bm)); o.add(mk(new THREE.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 1.62, z), bm)); o.add(mk(new THREE.SphereGeometry(0.035, 8, 6).translate(x, 1.44, z), smat(null, '#e8c020'))); }   /* gaiolas de passarinho */
    for (let q = 0; q < 3; q++) { const p = mk(new THREE.PlaneGeometry(3.2, 1.2), smat(null, '#ffd8e8', { transparent: true, opacity: 0.04, side: THREE.DoubleSide }), false); p.material.depthWrite = false; p.position.set(6.1 + q * 0.4, 0.9 + q * 0.45, 6.4 + q * 0.3); p.rotation.y = 0.6 + q * 0.5; o.add(p); }   /* fumaça de incenso */
    VL3.lantern(o, 5.3, 1.35, 10.5, '#ff3a3a', 0.7); VL3.lantern(o, 7.7, 1.35, 10.5, '#ff3a3a', 0.7);
    VL3.light(o, '#ff2a1a', 1.6, 6, 6.5, 1.4, 7.6); VL3.light(o, '#ff3a2a', 1.0, 4, 3.5, 1.3, 3.6); return; }
  if (fl === -1) { const wd = VL3.wood(), brick = smat('brick', '#6a4a3a', { bump: 0.8 }), HH = 0.95;   /* paredes internas cortadas a meia altura, para ver dentro */
    for (const [u0, v0, u1, v1] of VL_CELLAR_WALLS) { const ww = Math.max(0.16, u1 - u0), dd = Math.max(0.16, v1 - v0); o.add(wbox(ww, HH, dd, (u0 + u1) / 2, HH / 2, (v0 + v1) / 2, brick, 0.6)); o.add(wbox(ww + 0.04, 0.06, dd + 0.04, (u0 + u1) / 2, HH + 0.03, (v0 + v1) / 2, wd)); } for (let x = 2.2; x < w; x += 2.2) o.add(wbox(0.18, hw, 0.18, x, hw / 2, t + 0.1, wd)); for (let z = 2.2; z < h; z += 2.2) o.add(wbox(0.18, hw, 0.18, t + 0.1, hw / 2, z, wd));
    VL3.lantern(o, 1.6, 1.3, 4.6, '#ff3a3a', 0.6); VL3.light(o, '#ff4a3a', 1.2, 3.5, 3.0, 1.1, 3.4); VL3.lantern(o, 1.6, 1.3, 8.5, '#ff8a2a', 0.55); VL3.light(o, '#ff8030', 0.9, 3, 1.4, 1.0, 9.2);
    o.add(mk(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8).translate(8.45, 1.2, 9.6), wd)); o.add(mk(new THREE.ConeGeometry(0.07, 0.18, 8).translate(8.45, 1.42, 9.6), VL3.glow('#ffb040', 1.2), false)); VL3.light(o, '#ffa040', 0.7, 2, 8.3, 1.3, 9.6); }
}

// ---------- fachada: 4 andares laqueados, beirais curvos de telha verde, varandas de treliça, lanternas, letreiro vertical, portão com leões e a varanda da suíte ----------
VL3.eave = (o, x0, z0, w, d, y, over, rise, m, tipM) => { const r = Math.SQRT2 / 2, g = new THREE.CylinderGeometry(1, 1.45, 1, 4, 1, true).rotateY(Math.PI / 4), e = mk(g, m); e.scale.set((w + over) / (2 * r) / 1.45, rise, (d + over) / (2 * r) / 1.45); e.position.set(x0 + w / 2, y + rise / 2, z0 + d / 2); e.material.side = THREE.DoubleSide; o.add(e);
  for (const [cx, cz] of [[x0 - over / 2, z0 - over / 2], [x0 + w + over / 2, z0 - over / 2], [x0 - over / 2, z0 + d + over / 2], [x0 + w + over / 2, z0 + d + over / 2]]) { const tp = mk(new THREE.ConeGeometry(0.12, 0.6, 6), tipM); tp.position.set(cx, y + 0.18, cz); tp.rotation.z = (cx > x0 + w / 2 ? -1 : 1) * 0.9; tp.rotation.x = (cz > z0 + d / 2 ? 1 : -1) * 0.9; o.add(tp); } };
VL3.vsign = (txt, night) => { const c = document.createElement('canvas'); c.width = 160; c.height = 1280; const x = c.getContext('2d'); x.fillStyle = '#5a0a0e'; x.fillRect(0, 0, 160, 1280); x.strokeStyle = '#d4a94a'; x.lineWidth = 10; x.strokeRect(8, 8, 144, 1264); x.font = 'bold 92px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffd27a'; x.shadowBlur = 22; x.fillStyle = '#ffd98a';
  const L = txt.split(''); L.forEach((ch, i) => x.fillText(ch, 80, 70 + i * (1140 / (L.length - 1 || 1)))); const t = new THREE.CanvasTexture(c); return mk(new THREE.PlaneGeometry(0.75, 6.0), new THREE.MeshStandardMaterial({ map: t, emissive: new THREE.Color('#ffc870'), emissiveMap: t, emissiveIntensity: night ? 1.8 : 0.5, roughness: 0.6, side: THREE.DoubleSide })); };
VL3.lion = (o, x, z) => { const st = smat('rock', '#9a9488', { bump: 1 }), g = grp(); g.add(wbox(0.7, 0.5, 0.7, 0, 0.25, 0, st, 1)); g.add(wbox(0.42, 0.42, 0.6, 0, 0.71, 0, st, 1)); g.add(mk(new THREE.SphereGeometry(0.26, 12, 10).translate(0, 1.12, 0.12), st)); g.add(mk(new THREE.TorusGeometry(0.24, 0.09, 8, 14).translate(0, 1.1, 0.06), st)); g.add(mk(new THREE.SphereGeometry(0.11, 10, 8).translate(0.12, 0.98, 0.3), st)); g.position.set(x, 0, z); o.add(g); };
VL3.flantern = (o, x, y, z, c, night, s) => { const gm = smat(null, c, { emissive: c, ei: night ? 2.2 : 0.6, transparent: true, opacity: 0.94, rough: 0.5 }); o.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.25, 1).translate(x, y, z), gm)); o.add(mk(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.04, 10).translate(x, y + 0.21 * s, z), VL3.gold())); o.add(mk(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.04, 10).translate(x, y - 0.21 * s, z), VL3.gold())); o.add(wbox(0.012, 0.18 * s, 0.012, x, y - 0.33 * s, z, smat(null, '#c82a1a'))); };
function mVelvetCN(b, night) { const w = b.w, h = b.h, o = grp(), dX = doorCol(b) + 0.5, FH = 2.05, red = smat('wood', '#7a1814', { bump: 0.6, rough: 0.35 }), blk = smat('wood', '#1a0e0c', { bump: 0.5, rough: 0.3 }), gold = VL3.gold(), tile = VL3.tile(), lat = NB.glow(night, '#7a3a1a', '#ffb060'), L = VL3.flantern;
  o.add(wbox(w + 0.5, 0.35, h + 0.5, w / 2, 0.17, h / 2, smat('rock', '#5a5450', { bump: 1 }), 1));
  for (let k = 0; k < 4; k++) { const ins = k * 0.3, x0 = ins, z0 = ins, ww = w - 2 * ins, dd = h - 2 * ins, y = 0.35 + k * FH;
    NB.shell({ add: m => { m.position.y += y; o.add(m); } }, ww, dd, FH, k ? red : blk); o.children.slice(-4).forEach(m => { m.position.x += x0; m.position.z += z0; });
    for (let u = 0.6; u < ww; u += 1.3) o.add(wbox(0.16, FH, 0.16, x0 + u, y + FH / 2, z0 + dd + 0.02, blk, 1)); for (let u = 0.6; u < dd; u += 1.3) o.add(wbox(0.16, FH, 0.16, x0 + ww + 0.02, y + FH / 2, z0 + u, blk, 1));
    for (let u = 1.25; u < ww - 0.4; u += 1.3) { if (!k && Math.abs(x0 + u - dX) < 1.4) continue; o.add(mk(new THREE.PlaneGeometry(0.8, 1.0).translate(x0 + u, y + 1.05, z0 + dd + 0.04), lat)); for (let q = -2; q <= 2; q++) { o.add(wbox(0.02, 1.0, 0.02, x0 + u + q * 0.16, y + 1.05, z0 + dd + 0.06, blk)); o.add(wbox(0.8, 0.02, 0.02, x0 + u, y + 1.05 + q * 0.2, z0 + dd + 0.06, blk)); } }
    for (let u = 1.25; u < dd - 0.4; u += 1.3) { o.add(mk(new THREE.PlaneGeometry(0.8, 1.0).rotateY(Math.PI / 2).translate(x0 + ww + 0.04, y + 1.05, z0 + u), lat)); for (let q = -2; q <= 2; q++) { o.add(wbox(0.02, 1.0, 0.02, x0 + ww + 0.06, y + 1.05, z0 + u + q * 0.16, blk)); o.add(wbox(0.02, 0.02, 0.8, x0 + ww + 0.06, y + 1.05 + q * 0.2, z0 + u, blk)); } }
    if (k) { o.add(wbox(ww + 0.9, 0.1, 0.55, x0 + ww / 2, y + 0.05, z0 + dd + 0.3, blk, 1)); o.add(wbox(0.55, 0.1, dd + 0.4, x0 + ww + 0.3, y + 0.05, z0 + dd / 2, blk, 1));
      for (let u = 0; u <= ww + 0.4; u += 0.25) o.add(wbox(0.03, 0.5, 0.03, x0 - 0.2 + u, y + 0.35, z0 + dd + 0.55, red)); o.add(wbox(ww + 0.9, 0.06, 0.06, x0 + ww / 2, y + 0.62, z0 + dd + 0.55, gold, 1));
      for (let u = 0; u <= dd; u += 0.25) o.add(wbox(0.03, 0.5, 0.03, x0 + ww + 0.55, y + 0.35, z0 + u, red)); o.add(wbox(0.06, 0.06, dd + 0.4, x0 + ww + 0.55, y + 0.62, z0 + dd / 2, gold, 1)); }
    VL3.eave(o, x0, z0, ww, dd, y + FH - 0.05, 1.3, 0.45, tile, gold);
    for (let u = 0.7; u < ww + 0.5; u += 1.05) L(o, x0 + u - 0.2, y + FH - 0.35, z0 + dd + 0.75, k % 2 ? '#ff3a2a' : '#ff5a1a', night, 0.8);
    for (let u = 0.7; u < dd + 0.5; u += 1.05) L(o, x0 + ww + 0.75, y + FH - 0.35, z0 + u - 0.2, k === 2 ? '#3ad8a0' : '#ff3a2a', night, 0.8); }
  const yT = 0.35 + 4 * FH, iT = 0.9; NB.hip(o, w - 2 * iT, h - 2 * iT, yT, 1.6, tile, 0.6); o.children[o.children.length - 1].position.x = w / 2; o.children[o.children.length - 1].position.z = h / 2;
  o.add(mk(new THREE.SphereGeometry(0.22, 12, 10).translate(w / 2, yT + 1.75, h / 2), gold)); o.add(mk(new THREE.ConeGeometry(0.1, 0.6, 8).translate(w / 2, yT + 2.1, h / 2), gold));
  { const s = VL3.vsign('CASADEVELUDO', night); s.position.set(w + 0.45, 4.6, h + 0.45); s.rotation.y = Math.PI / 4; o.add(s); o.add(wbox(0.08, 6.3, 0.08, w + 0.05, 4.6, h + 0.05, gold)); }
  const pz = h + 1.1; for (const s of [-1, 1]) o.add(wbox(0.28, 2.6, 0.28, dX + s * 1.05, 1.65, pz, red, 1)); o.add(wbox(2.7, 0.3, 0.4, dX, 2.95, pz, blk, 1)); VL3.eave(o, dX - 1.3, h + 0.3, 2.6, 1.0, 3.05, 0.6, 0.3, tile, gold);
  o.add(wbox(1.5, 2.3, 0.1, dX, 1.5, h + 0.04, smat('wood', '#8a1a14', { rough: 0.3 }), 1)); for (let r = 0; r < 5; r++) for (let q = -2; q <= 2; q++) o.add(mk(new THREE.SphereGeometry(0.025, 6, 5).translate(dX + q * 0.14 + (q > 0 ? 0.08 : q < 0 ? -0.08 : 0), 0.7 + r * 0.38, h + 0.1), gold));
  VL3.lion(o, dX - 1.8, h + 1.2); VL3.lion(o, dX + 1.8, h + 1.2); L(o, dX - 1.05, 2.5, pz + 0.25, '#ff2a1a', night, 1.3); L(o, dX + 1.05, 2.5, pz + 0.25, '#ff2a1a', night, 1.3);
  /* varanda da suíte master no 4º pavimento, por cima do pórtico: piso de tábua sobre mísulas, balaustrada, postes com lanterna, cadeiras, plantas e a porta de treliça acesa */
  { const y = 0.35 + 3 * FH + 0.5, z0 = h - 0.9, z1 = h + 1.6, x0 = dX - 2, x1 = dX + 2, plank = smat('oldplank', '#5a3820', { bump: 0.7 });
    o.add(wbox(x1 - x0, 0.14, z1 - z0, dX, y, (z0 + z1) / 2, plank, 1)); o.add(wbox(x1 - x0 + 0.1, 0.1, z1 - z0 + 0.05, dX, y - 0.11, (z0 + z1) / 2, red, 1));
    for (let q = 0; q < 4; q++) { const m = wbox(0.14, 0.14, 1.6, 0, 0, 0, red); m.position.set(x0 + 0.35 + q * 1.1, y - 0.55, h + 0.4); m.rotation.x = 0.55; o.add(m); }
    for (const [a0, b0, a1, b1] of [[x0, z1, x1, z1], [x0, z0 + 0.6, x0, z1], [x1, z0 + 0.6, x1, z1]]) { const len = Math.hypot(a1 - a0, b1 - b0), n = Math.round(len / 0.22); for (let q = 0; q <= n; q++) o.add(wbox(0.035, 0.55, 0.035, a0 + (a1 - a0) * q / n, y + 0.35, b0 + (b1 - b0) * q / n, red)); o.add(wbox(Math.abs(a1 - a0) + 0.07, 0.06, Math.abs(b1 - b0) + 0.07, (a0 + a1) / 2, y + 0.65, (b0 + b1) / 2, gold, 1)); }
    for (const px of [x0, x1]) { o.add(wbox(0.12, 1.4, 0.12, px, y + 0.7, z1, red)); L(o, px, y + 1.55, z1, '#ff2a1a', night, 1.0); }
    for (const s of [-1, 1]) { o.add(wbox(0.5, 0.25, 0.5, dX + s * 0.75, y + 0.2, h + 0.6, VL3.wood(), 1)); o.add(wbox(0.1, 0.4, 0.5, dX + s * 1.0, y + 0.45, h + 0.6, VL3.wood(), 1)); }
    o.add(mk(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16).translate(dX, y + 0.38, h + 0.6), blk)); for (const px of [x0 + 0.4, x1 - 0.4]) { const pg = grp(); VFURN.vplant(pg); pg.position.set(px, y + 0.07, z1 - 0.4); o.add(pg); }
    o.add(mk(new THREE.PlaneGeometry(1.8, 1.4).translate(dX, y + 0.8, z0 + 0.02), lat)); for (let q = -4; q <= 4; q++) o.add(wbox(0.025, 1.4, 0.03, dX + q * 0.2, y + 0.8, z0 + 0.05, blk)); }
  return o; }
if (typeof mNoble === 'function') { Nae.gancho('mNoble', 'veludo.mNoble-veludo2', function (next, b, night) { return b.deco === 'velvet' ? mVelvetCN(b, night) : next(b, night); }, 7500); }
/* à noite, as lanternas da fachada e o letreiro iluminam a rua */
if (typeof luzMapDraw === 'function') { Nae.gancho('luzMapDraw', 'veludo.luzMapDraw-veludo2', function (next, ctx, vw, vh, day, now) { try { const b = typeof velB === 'function' ? velB('velvet') : null; if (b && day.dark > 0.2 && G.view && Math.abs(G.me.x - b.x) < 40 && Math.abs(G.me.y - b.y) < 40) { const ox = G.view.ox, oy = G.view.oy, dX = b.x + doorCol(b) + 0.5, fy = b.y + b.h, ex = b.x + b.w, L = (x, y, z, rt, c) => { const p = iso(x - 0.5, y - 0.5); G.lights.push({ x: p.sx + ox, y: p.sy + oy - z, rt, c, a: 0.85, flick: 1 }); };
  L(dX, fy + 1.4, 60, 3.5, '255,60,40'); L(ex + 0.6, fy + 0.6, 150, 3.8, '255,200,110'); L(dX, fy + 0.8, 290, 3.0, '255,70,40'); for (let x = b.x + 1; x < ex; x += 2.2) L(x, fy + 0.8, 70, 2.0, '255,70,40'); for (let y = b.y + 1; y < fy; y += 2.2) L(ex + 0.8, y, 70, 2.0, y % 3 ? '255,70,40' : '60,220,160'); } } catch (e) { } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 7500); }

// ---------- andares dos quartos (1º e 2º): poço do vão, cama de dossel, biombo, chá, bancos, paredes de seda e cortinas ----------
const VL_FLC = { 1: ['#5a0a14', '#9a5aff', '#c8a040'], 2: ['#14402e', '#3ad8a0', '#c8a040'], 3: ['#5a3a0a', '#ffb020', '#c8a040'] };   /* cor do veludo, da luz e dos véus em cada andar */
let VL_PIT = null; VL3.pitMat = () => { if (VL_PIT) return VL_PIT; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 150); g.addColorStop(0, '#4a0c2a'); g.addColorStop(0.45, '#1e0612'); g.addColorStop(1, '#050203'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(255,90,170,0.22)'; x.beginPath(); x.ellipse(128, 118, 46, 34, 0, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return VL_PIT = new THREE.MeshBasicMaterial({ map: t }); };
VL3.rail = (g, x0, z0, x1, z1) => { const red = VL3.red(), brass = VL3.brass(), len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 0.75)), hz = Math.abs(z1 - z0) > Math.abs(x1 - x0);
  for (let q = 0; q <= n; q++) g.add(wbox(0.06, 0.52, 0.06, x0 + (x1 - x0) * q / n, 0.32, z0 + (z1 - z0) * q / n, red));
  g.add(wbox(hz ? 0.07 : len + 0.06, 0.04, hz ? len + 0.06 : 0.07, (x0 + x1) / 2, 0.6, (z0 + z1) / 2, brass)); g.add(wbox(hz ? 0.03 : len, 0.03, hz ? len : 0.03, (x0 + x1) / 2, 0.14, (z0 + z1) / 2, red));
  for (let q = 0; q < n; q++) for (let r = 0; r < 3; r++) { const t0 = (q + 0.5) / n, l = len / n - 0.1; g.add(wbox(hz ? 0.015 : l * (r === 1 ? 0.4 : 0.9), 0.015, hz ? l * (r === 1 ? 0.4 : 0.9) : 0.015, x0 + (x1 - x0) * t0, 0.24 + r * 0.12, z0 + (z1 - z0) * t0, red)); } };
Object.assign(VFURN, {
  /* o vão visto de cima: poço escuro com o brilho do palco lá embaixo, beirada de madeira e balaustrada de treliça em volta */
  vvoid(g, f) { const W = f.w, D = f.h; if (typeof vlHoleRing !== 'function') g.add(mk(new THREE.PlaneGeometry(W - 0.16, D - 0.16).rotateX(-Math.PI / 2).translate(0, 0.075, 0), VL3.pitMat(), false));   /* com o vão aberto (scene3d), o térreo aparece lá embaixo no lugar do poço */
    for (const [x, z, ww, dd] of [[0, -D / 2 + 0.06, W, 0.12], [0, D / 2 - 0.06, W, 0.12], [-W / 2 + 0.06, 0, 0.12, D], [W / 2 - 0.06, 0, 0.12, D]]) g.add(wbox(ww, 0.1, dd, x, 0.07, z, VL3.red()));
    VL3.rail(g, -W / 2 + 0.06, -D / 2 + 0.06, W / 2 - 0.06, -D / 2 + 0.06); VL3.rail(g, -W / 2 + 0.06, D / 2 - 0.06, W / 2 - 0.06, D / 2 - 0.06); VL3.rail(g, -W / 2 + 0.06, -D / 2 + 0.06, -W / 2 + 0.06, D / 2 - 0.06); VL3.rail(g, W / 2 - 0.06, -D / 2 + 0.06, W / 2 - 0.06, D / 2 - 0.06);
    VL3.light(g, '#ff3aa0', 1.6, 4.5, 0, -0.4, 0); },
  /* cama com dossel laqueado, véus da cor do andar, colchão de veludo e almofadas */
  vbed(g, f) { const [vc, , veil] = VL_FLC[f.c] || VL_FLC[1], wd = VL3.wood(), red = VL3.red(), gold = VL3.gold();
    g.add(wbox(1.55, 0.24, 1.8, 0, 0.12, -0.05, wd, 1)); g.add(wbox(1.48, 0.1, 1.74, 0, 0.29, -0.05, VL3.vel(vc), 1)); g.add(wbox(1.5, 0.03, 0.9, 0, 0.35, 0.35, VL3.vel(vc)));
    for (const s of [-0.38, 0.38]) g.add(wbox(0.55, 0.1, 0.28, s, 0.4, -0.72, VL3.vel('#e8d8c0'), 1));
    /* dossel aberto: sem armação no alto (quem deita não fica "por cima" do dossel); colunas com remate, painel da cabeceira e véus baixos nos lados */
    for (const [dx, dz, hh] of [[-0.75, -0.92, 1.25], [0.75, -0.92, 1.25], [-0.75, 0.82, 0.62], [0.75, 0.82, 0.62]]) { g.add(wbox(0.06, hh, 0.06, dx, hh / 2, dz, red)); g.add(mk(new THREE.SphereGeometry(0.045, 10, 8).translate(dx, hh + 0.03, dz), gold)); }
    g.add(wbox(1.6, 0.1, 0.08, 0, 1.28, -0.92, red)); g.add(wbox(1.62, 0.025, 0.1, 0, 1.345, -0.92, gold));
    g.add(wbox(1.5, 0.95, 0.04, 0, 0.72, -0.95, smat('ranma', '#ffffff', { bump: 0.5 })));
    for (const s of [-1, 1]) g.add(wbox(0.03, 0.5, 0.7, s * 0.77, 0.62, -0.5, smat('cloth', veil, { transparent: true, opacity: 0.4 }))); },
  vtea(g, f) { const wd = VL3.wood(); g.add(mk(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16).translate(0, 0.34, 0), VL3.blk())); g.add(mk(new THREE.CylinderGeometry(0.04, 0.08, 0.32, 8).translate(0, 0.16, 0), wd));
    g.add(mk(new THREE.SphereGeometry(0.05, 10, 8).translate(0.05, 0.4, 0), VL3.ceram('#e8e0d0'))); for (const [dx, dz] of [[-0.1, 0.08], [0.12, -0.08]]) g.add(mk(new THREE.CylinderGeometry(0.02, 0.015, 0.03, 8).translate(dx, 0.37, dz), VL3.ceram('#e8e0d0')));
    VL3.lantern(g, -0.1, 0.48, -0.1, (VL_FLC[f.c] || VL_FLC[1])[1], 0.35); },
  vscreen(g) { const red = VL3.red(), silk = VL3.silk(); for (let p = 0; p < 3; p++) { const pg = grp(); pg.add(wbox(0.32, 0.95, 0.03, 0, 0.5, 0, silk)); pg.add(wbox(0.36, 0.04, 0.04, 0, 0.99, 0, red)); pg.add(wbox(0.36, 0.04, 0.04, 0, 0.04, 0, red)); for (const s of [-1, 1]) pg.add(wbox(0.03, 0.99, 0.04, s * 0.17, 0.5, 0, red)); pg.position.set(-0.3 + p * 0.3, 0, -0.25 + (p % 2) * 0.1); pg.rotation.y = p % 2 ? 0.45 : -0.45; g.add(pg); } },
  vbench(g, f) { const L = Math.max(f.w, f.h), wd = VL3.wood(); g.add(wbox(L - 0.3, 0.2, 0.42, 0, 0.1, -0.2, wd, 1)); g.add(wbox(L - 0.34, 0.06, 0.4, 0, 0.23, -0.2, VL3.vel('#5a0a14'), 1)); g.add(wbox(L - 0.3, 0.3, 0.07, 0, 0.4, -0.38, wd, 1)); },
});
function velvetUpper(o, b, fl, P) { const { w, h, hw, t } = P, wood = VL3.wood(), brass = VL3.brass(), red = VL3.red(), silk = VL3.silk(), ranma = smat('ranma', '#ffffff', { bump: 0.6 }), [vc, lc] = VL_FLC[fl] || VL_FLC[1];
  const band = (len, put) => { put(len / 2, 0.25, 0.5, wood, 0.05); put(len / 2, 0.52, 0.04, brass, 0.06); put(len / 2, (0.56 + hw - 0.28) / 2, hw - 0.28 - 0.56, silk, 0.03); put(len / 2, hw - 0.14, 0.26, ranma, 0.05); };
  band(w, (c, y, hh, m, d) => o.add(wbox(w, hh, d, c, y, t + d / 2, m, 0.45))); band(h, (c, y, hh, m, d) => o.add(wbox(d, hh, h, t + d / 2, y, c, m, 0.45)));
  const HH = 1.45; for (const [u0, v0, u1, v1] of fl < 3 ? VL_UPPER_WALLS : []) { const ww = Math.max(0.12, u1 - u0), dd = Math.max(0.12, v1 - v0), cx = (u0 + u1) / 2, cz = (v0 + v1) / 2; o.add(wbox(ww, HH, dd, cx, HH / 2, cz, wood, 0.6)); o.add(wbox(ww + 0.03, 0.06, dd + 0.03, cx, HH + 0.03, cz, brass));
    if (ww > 0.9) o.add(wbox(ww - 0.2, HH - 0.55, 0.13, cx, 0.35 + (HH - 0.55) / 2, cz, silk, 0.45)); else if (dd > 0.9) o.add(wbox(0.13, HH - 0.55, dd - 0.2, cx, 0.35 + (HH - 0.55) / 2, cz, silk, 0.45)); }
  if (fl < 3) for (const [u0, u1] of [[1, 3], [5, 8], [9, 11]]) { const cx = (u0 + u1) / 2, L = u1 - u0; o.add(wbox(L + 0.1, 0.16, 0.12, cx, HH - 0.02, 2, red)); o.add(wbox(L - 0.1, 0.22, 0.04, cx, HH - 0.22, 2.04, ranma));   /* entrada do quarto: friso entalhado e cortinas de veludo presas dos lados */
    for (const s of [-1, 1]) o.add(mk(new THREE.CylinderGeometry(0.07, 0.15, HH - 0.25, 8).translate(cx + s * (L / 2 - 0.16), (HH - 0.25) / 2 + 0.03, 2.08), VL3.vel(vc))); }
  for (const [x, z] of [[3, 3], [10, 3], [3, 9], [10, 9], [3, 6], [10, 6]]) { o.add(mk(new THREE.CylinderGeometry(0.12, 0.13, hw, 14).translate(x, hw / 2, z), red)); o.add(mk(new THREE.CylinderGeometry(0.145, 0.145, 0.04, 14).translate(x, hw - 0.4, z), brass)); }
  const cols = ['#ff2a1a', '#ffb020', '#3ad8a0', '#ff3a8a', '#9a5aff'];   /* lanternas penduradas no vão */
  for (let q = 0; q < 7; q++) { const x = 4.0 + (q * 1.93) % 5.2, z = 4.0 + (q * 1.37) % 4.2, len = 0.3 + (q * 0.41) % 1.0; o.add(wbox(0.01, len, 0.01, x, hw - len / 2, z, smat(null, '#2a1a10'))); VL3.lantern(o, x, hw - len - 0.22, z, cols[q % 5], 1.0); }
  for (const x of [2, 6.5, 11]) VL3.light(o, lc, 1.3, 3.2, x, 1.1, 1.1); VL3.light(o, '#3ad8a0', 0.9, 3.5, 1.5, 1.2, 7); VL3.light(o, '#ffb050', 0.8, 3.5, 11.5, 1.2, 7.5);
  VL3.lantern(o, 1.5, hw - 0.5, 5.5, '#3ad8a0', 0.55); VL3.lantern(o, 1.5, hw - 0.5, 9, '#3ad8a0', 0.55); VL3.lantern(o, 11.5, hw - 0.5, 8.5, '#ffb040', 0.55); }
{ Nae.gancho('velvetInterior', 'veludo.velvetInterior-veludo2', function (next, o, b, fl, P) { if (fl > 0) return velvetUpper(o, b, fl, P); return next(o, b, fl, P); }, 7500); }

// ---------- suíte master (3º andar): cama de lua, guarda-roupa, penteadeira, divã, sofá, gramofone, banheira de cobre, lavatório, aparadores e a varanda ----------
Object.assign(VFURN, {
  vmoonbed(g) { const wd = VL3.wood(), red = VL3.red(), gold = VL3.gold(), ranma = smat('ranma', '#ffffff', { bump: 0.5 }), sg = smat('cloth', '#7a5a1a', { bump: 0.4 });
    g.add(wbox(2.2, 0.24, 1.6, 0, 0.12, -0.1, wd, 1)); g.add(wbox(2.1, 0.03, 1.5, 0, 0.25, -0.1, gold)); g.add(wbox(2.0, 0.12, 1.4, 0, 0.32, -0.1, sg, 1)); for (const s of [-0.5, 0.5]) g.add(wbox(0.5, 0.1, 0.25, s * 1.4, 0.43, -0.6, VL3.vel('#8a1418'), 1));
    for (const [dx, dz] of [[-1.05, -0.85], [1.05, -0.85], [-1.05, 0.65], [1.05, 0.65]]) g.add(wbox(0.08, 1.25, 0.08, dx, 0.86, dz, red));
    for (const z of [-0.85, 0.65]) { g.add(wbox(2.2, 0.12, 0.08, 0, 1.5, z, red)); g.add(wbox(2.22, 0.03, 0.1, 0, 1.57, z, gold)); } for (const x of [-1.05, 1.05]) { g.add(wbox(0.08, 0.12, 1.5, x, 1.5, -0.1, red)); g.add(wbox(0.1, 0.03, 1.52, x, 1.57, -0.1, gold)); }
    g.add(mk(new THREE.TorusGeometry(0.62, 0.07, 8, 32, Math.PI).translate(0, 0.86, 0.68), red)); for (const s of [-1, 1]) g.add(wbox(0.38, 1.25, 0.05, s * 0.86, 0.86, 0.68, ranma)); g.add(wbox(2.1, 0.24, 0.05, 0, 1.36, 0.68, ranma)); g.add(wbox(2.1, 1.0, 0.05, 0, 0.75, -0.9, ranma));
    for (const s of [-1, 1]) g.add(wbox(0.03, 1.1, 1.4, s * 1.08, 0.86, -0.1, smat('cloth', '#c8a040', { transparent: true, opacity: 0.45 }))); VL3.light(g, '#ffa040', 1.6, 4, 0, 1.0, 0.8); },
  vnight(g) { g.add(wbox(0.42, 0.4, 0.36, 0, 0.2, -0.25, VL3.wood(), 1)); VL3.lantern(g, 0, 0.56, -0.25, '#ffb040', 0.45); },
  vwardrobe(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.1, 1.25, 0.45, 0, 0.63, -0.25, smat('drawers', '#ffffff', { bump: 0.4 }), 1)); g.add(wbox(L - 0.06, 0.05, 0.49, 0, 1.27, -0.25, VL3.brass())); },
  vvanity(g) { g.add(wbox(0.8, 0.4, 0.38, 0, 0.2, -0.28, VL3.wood(), 1)); g.add(mk(new THREE.CircleGeometry(0.3, 24).translate(0, 0.85, -0.45), smat(null, '#c8c0b4', { metal: 1, rough: 0.1 }))); g.add(mk(new THREE.TorusGeometry(0.3, 0.03, 6, 24).translate(0, 0.85, -0.44), VL3.gold()));
    g.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 12).translate(0, 0.12, 0.2), VL3.vel('#8a1418'))); g.add(mk(new THREE.SphereGeometry(0.06, 10, 8).scale(1, 1.4, 1).translate(-0.25, 0.48, -0.28), VL3.ceram('#e8e0d0'))); },
  vdivan(g, f) { const L = Math.max(f.w, f.h), v = VL3.vel('#8a1418'); g.add(wbox(L - 0.3, 0.2, 0.45, 0, 0.1, -0.1, VL3.wood(), 1)); g.add(wbox(L - 0.34, 0.06, 0.42, 0, 0.23, -0.1, v, 1)); g.add(wbox(0.12, 0.35, 0.45, L / 2 - 0.2, 0.4, -0.1, v, 1)); },
  vsofa(g, f) { const L = Math.max(f.w, f.h), v = VL3.vel('#14402e'); g.add(wbox(L - 0.3, 0.2, 0.45, 0, 0.1, -0.2, VL3.wood(), 1)); g.add(wbox(L - 0.34, 0.06, 0.42, 0, 0.23, -0.2, v, 1)); g.add(wbox(L - 0.3, 0.35, 0.1, 0, 0.4, -0.4, v, 1)); for (const s of [-1, 1]) g.add(wbox(0.1, 0.25, 0.45, s * (L / 2 - 0.2), 0.35, -0.2, v, 1)); },
  vgramo(g) { g.add(wbox(0.45, 0.45, 0.5, 0, 0.22, -0.2, VL3.wood(), 1)); const gp = grp(); gp.add(wbox(0.24, 0.1, 0.24, 0, 0.05, 0, smat('wood', '#5a2a14', { rough: 0.3 }))); gp.add(mk(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18).translate(0, 0.105, 0), VL3.blk())); const h = mk(new THREE.CylinderGeometry(0.15, 0.01, 0.32, 18, 1, true), VL3.brass()); h.material.side = THREE.DoubleSide; h.rotation.z = -1.0; h.position.set(0, 0.35, 0.08); gp.add(h); gp.position.set(0, 0.45, -0.2); g.add(gp);
    const bc = grp(), b = VL3.brass(); for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2; bc.add(wbox(0.008, 0.3, 0.008, Math.cos(a) * 0.11, 0.15, Math.sin(a) * 0.11, b)); } bc.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14), b)); bc.add(mk(new THREE.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.3, 0), b)); bc.add(mk(new THREE.SphereGeometry(0.035, 8, 6).translate(0, 0.12, 0), smat(null, '#e8c020'))); bc.position.set(0.3, 1.45, 0.2); g.add(bc); g.add(wbox(0.01, 0.8, 0.01, 0.3, 2.2, 0.2, b)); },
  vtub(g) { const cu = smat(null, '#b8643a', { metal: 0.9, rough: 0.3 }), tb = mk(new THREE.CylinderGeometry(0.42, 0.36, 0.42, 32, 1, true).scale(3.0, 1, 2.45), cu); tb.material.side = THREE.DoubleSide; tb.position.set(0, 0.27, 0); g.add(tb);   /* banheira grande: cabem quatro */
    g.add(mk(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 32).scale(3.0, 1, 2.45).translate(0, 0.38, 0), smat(null, '#7ab8c8', { transparent: true, opacity: 0.7, rough: 0.05 }))); g.add(mk(new THREE.TorusGeometry(0.42, 0.03, 6, 40).rotateX(Math.PI / 2).scale(3.0, 1, 2.45).translate(0, 0.48, 0), cu));
    for (const [dx, dz] of [[-0.95, -0.6], [0.95, -0.6], [-0.95, 0.6], [0.95, 0.6], [0, -0.95], [0, 0.95]]) g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).translate(dx, 0.06, dz), VL3.gold())); VL3.rug(g, 0, 0, 2.9, 2.9, 2); VL3.lantern(g, 0, 1.35, 0, '#ffb040', 0.65); VL3.light(g, '#ffb050', 1.2, 4, 0, 1.1, 0); },
  vwash(g) { g.add(wbox(0.5, 0.5, 0.35, 0, 0.25, -0.25, VL3.wood(), 1)); g.add(mk(new THREE.CylinderGeometry(0.15, 0.1, 0.08, 16).translate(0, 0.54, -0.25), VL3.ceram('#e8e0d0'))); },
  vside(g) { g.add(wbox(0.9, 0.45, 0.35, 0, 0.22, 0.25, VL3.wood(), 1)); g.add(mk(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 1.5, 1).translate(0, 0.6, 0.25), VL3.ceram('#7a1418'))); },
});
/* a suíte por dentro: sem divisórias; porta de treliça no meio da parede sul e a varanda de 2,5 casas para a rua */
function velvetSuite(o, b, P) { const { w, h, hw } = P, red = VL3.red(), gold = VL3.gold(), blk = VL3.blk(), brass = VL3.brass(), plank = smat('oldplank', '#5a3820', { bump: 0.7 });
  const x0 = 4.5, x1 = 8.5, z0 = h, z1 = h + 2.5; o.add(wbox(x1 - x0, 0.1, z1 - z0, 6.5, 0.0, (z0 + z1) / 2, plank, 0.8)); o.add(wbox(x1 - x0 + 0.1, 0.08, z1 - z0 + 0.05, 6.5, -0.09, (z0 + z1) / 2, red, 0.8));
  VL3.rail(o, x0, z1, x1, z1); VL3.rail(o, x0, z0 + 0.1, x0, z1); VL3.rail(o, x1, z0 + 0.1, x1, z1);
  for (const px of [x0, x1]) { o.add(wbox(0.1, 1.2, 0.1, px, 0.6, z1, red)); VL3.lantern(o, px, 1.4, z1, '#ff2a1a', 0.8); }
  for (const s of [-1, 1]) { const cx = 6.5 + s * 0.65; o.add(wbox(0.42, 0.2, 0.42, cx, 0.1, z0 + 1.3, VL3.wood(), 1)); o.add(wbox(0.4, 0.06, 0.4, cx, 0.23, z0 + 1.3, VL3.vel('#8a1418'), 1)); o.add(wbox(0.08, 0.32, 0.42, cx + s * 0.19, 0.4, z0 + 1.3, VL3.wood(), 1)); }
  o.add(mk(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16).translate(6.5, 0.32, z0 + 1.3), blk)); o.add(mk(new THREE.CylinderGeometry(0.04, 0.07, 0.3, 8).translate(6.5, 0.16, z0 + 1.3), VL3.wood()));
  for (const px of [x0 + 0.35, x1 - 0.35]) { const pg = grp(); VFURN.vplant(pg); pg.position.set(px, 0, z1 - 0.35); o.add(pg); }
  for (const s of [-1, 1]) { o.add(wbox(0.12, 1.5, 0.14, 6.5 + s * 1.0, 0.75, z0, red)); const d = wbox(0.85, 1.3, 0.05, 0, 0, 0, smat('cloth', '#d8c8a0', { transparent: true, opacity: 0.6 })); d.position.set(6.5 + s * 1.2, 0.68, z0 + 0.35); d.rotation.y = -s * 1.2; o.add(d); }
  o.add(wbox(2.2, 0.2, 0.16, 6.5, 1.5, z0, smat('ranma', '#ffffff', { bump: 0.5 }))); VL3.light(o, '#ff4a2a', 1.4, 3.5, 6.5, 1.0, z0 + 1.4);
  VL3.rug(o, 2.0, 1.6, 3.2, 2.0, 0); VL3.lantern(o, 3.5, hw - 0.6, 1.2, '#ff3a3a', 0.6); VL3.lantern(o, 9.5, hw - 0.6, 1.2, '#ff3a3a', 0.6); VL3.light(o, '#3ad8a0', 0.9, 3, 1.4, 1.0, 6.4); }
{ Nae.gancho('velvetUpper', 'veludo.velvetUpper-veludo2', function (next, o, b, fl, P) { next(o, b, fl, P); if (fl === 3) velvetSuite(o, b, P); }, 7500); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo2.js (antes vinha o veludo3d.js); juntados sem mudar nada ===== */
// ============================================================
//  CASA DE VELUDO (2): a casa nova (Prancheta 26/11, estética chinesa com toque de Xangai)
//  Moradores nos lugares novos (térreo e porão), a banda no estrado e os capangas da Dama Ysolde.
//  Reservados pagos: a Mirela leva até a mesa (frente do palco 80, fundo 40, com garrafa de vinho doce).
//  Casa fechada: um lorde aluga a casa algumas noites (só entra quem tem título ou favor com a casa dele);
//  quem tem título pode pagar para fechar uma noite para os amigos.
//  Capangas: leais só à Ysolde e às meninas. Arma sacada, briga, importunar as meninas ou entrar onde não
//  pode: aviso e depois posto para fora; quem bate em alguém é banido da casa por alguns dias.
//  A Dama fica no escritório do porão e sobe ao salão uma hora por noite; fora disso, só descendo com o capanga.
// ============================================================
const VL2 = { booths: [{ n: 'Vermelho', p: 80 }, { n: 'Jade', p: 80 }, { n: 'Âmbar', p: 80 }, { n: 'Violeta', p: 40 }, { n: 'Rosa', p: 40 }, { n: 'Laranja', p: 40 }], close: 1500, ban: 3, ysUp: [22, 23], fav: 30, guests: 8 };
const VL_BSEAT = [[0.45, 3.6], [0.45, 5.6], [12.55, 5.6], [12.55, 7.6], [2.6, 10.55], [9.6, 10.55]];
for (let i = 0; i < VL_SPOTS.length; i++) VL_SPOTS[i] = VL_BSEAT[i];   /* os lordes sentam nos reservados */
{ for (let i = VEL_STAFF.length - 1; i >= 0; i--) if (VEL_STAFF[i].b === 'velvet') VEL_STAFF.splice(i, 1);
  VEL_STAFF.push(
    { id: 'vl_ysolde', b: 'velvet', kind: 'ysolde', name: 'Dama Ysolde Verane', at: [3.5, 1.5], fl: -1, sit: 1, dir: 7, menu: 'ysolde' },
    { id: 'vl_mirela', b: 'velvet', kind: 'vl_host', name: 'Mirela, a Anfitriã', at: [5.2, 9.3], dir: 3, menu: 'host' },
    { id: 'vl_jade', b: 'velvet', kind: 'vl_barmaid', name: 'Jade, do Balcão', at: [2.0, 0.8], dir: 7, menu: 'bar' },
    { id: 'vl_lis', b: 'velvet', kind: 'vl_comp1', name: 'Lis', at: [3.6, 7.4], dir: 1, menu: 'comp' },
    { id: 'vl_dalia', b: 'velvet', kind: 'vl_comp2', name: 'Dália', at: [9.4, 7.2], dir: 5, menu: 'comp' },
    { id: 'vl_d1', b: 'velvet', kind: 'vl_dancer1', name: 'Safira, dançarina', at: [6.5, 4.35], z: 0.054, dir: 7, show: 1 },
    { id: 'vl_d2', b: 'velvet', kind: 'vl_dancer2', name: 'Âmbar, dançarina', at: [5.85, 4.9], z: 0.054, dir: 7, show: 1 },
    { id: 'vl_m1', b: 'velvet', kind: 'vl_mus1', name: 'Wen, do erhu', at: [5.45, 1.25], z: 0.032, sit: 1, dir: 7, show: 1 },
    { id: 'vl_m2', b: 'velvet', kind: 'vl_mus2', name: 'Mei, da pipa', at: [6.55, 1.05], z: 0.032, sit: 1, dir: 7, show: 1 },
    { id: 'vl_m3', b: 'velvet', kind: 'vl_mus3', name: 'Bao, do tambor', at: [7.65, 0.55], z: 0.032, dir: 7, show: 1 },
    { id: 'vl_c1', b: 'velvet', kind: 'vl_cap', name: 'Tao, capanga da escada', at: [1.5, 9.45], dir: 1, menu: 'cap', cap: 1 },
    { id: 'vl_c2', b: 'velvet', kind: 'vl_cap', name: 'Long, capanga do salão', at: [8.3, 7.7], dir: 5, cap: 1 },
    { id: 'vl_c3', b: 'velvet', kind: 'vl_cap', name: 'Shen, capanga da cela', at: [8.4, 8.3], fl: -1, dir: 1, cap: 1 },
    { id: 'vl_c4', b: 'velvet', kind: 'vl_cap', name: 'Hu, capanga do escritório', at: [3.5, 6.65], fl: -1, dir: 7, cap: 1 },
    { id: 'vl_c5', b: 'velvet', kind: 'vl_cap', name: 'Kang, capanga de folga', at: [3.7, 8.5], fl: -1, sit: 1, dir: 1, cap: 1 },
    { id: 'vl_c6', b: 'velvet', kind: 'vl_cap', name: 'Zhu, capanga de folga', at: [6.3, 8.5], fl: -1, sit: 1, dir: 5, cap: 1 },
    { id: 'vl_pr', b: 'velvet', kind: 'k_prisoner', name: 'Devedor da casa (preso)', at: [11.6, 9.9], fl: -1, sit: 1, dir: 3 }); }
const vlYsUp = () => { const h = empHour(); return h >= VL2.ysUp[0] && h < VL2.ysUp[1]; };
const vlOpen = () => { const h = empHour(); if (VL_HOURS[1] - VL_HOURS[0] >= 24) return true; return VL_OPEN[0] < VL_OPEN[1] ? h >= VL_OPEN[0] && h < VL_OPEN[1] : h >= VL_OPEN[0] || h < VL_OPEN[1]; };   /* a casa abre às 18h e vai até o meio-dia */
const vlHash = (d, s) => { let x = (d * 374761393 + s * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
function vlPost(T) { if (T.id === 'vl_ysolde' && vlYsUp()) return { at: [4.6, 2.6], fl: 0, sit: 0, dir: 7 }; return T; }

// ---------------- SERVIDOR ----------------
function vlBi() { const b = velB('velvet'); return b ? BUILDINGS.indexOf(b) : -1; }
function vlInside(p) { const b = velB('velvet'); if (!b) return false; const fl = p.fl || 0; if (fl !== 0 && !(fl === -1 && p.fb === vlBi())) return false; return p.x >= b.x - 0.5 && p.x < b.x + b.w - 0.5 && p.y >= b.y - 0.5 && p.y < b.y + b.h - 0.5; }
{ const W = function () { const h = empHour(), show = h >= VL_SHOW[0] && h < VL_SHOW[1];
  for (const T of VEL_STAFF) { if (T.serp || T.crier) continue; const b = velB(T.b); if (!b) continue; const bi = BUILDINGS.indexOf(b), n = S.npcs[T.id], on = !T.show || show, P = vlPost(T), fl = P.fl || 0, [x, y] = localToWorld(b, P.at[0], P.at[1]);
    if (on && !n) { const v = { id: T.id, kind: T.kind, name: T.name, transient: true, court: 'praz', x, y, z: 0, fl, fb: fl ? bi : -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: P.dir || 0, sitting: P.sit ? 1 : 0, vlCap: T.cap ? 1 : 0 }; S.npcs[v.id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    else if (on && n && !n.downed && !n.dead && !n.dragBy && ((n.fl || 0) !== fl || Math.abs(n.x - x) > 0.05 || Math.abs(n.y - y) > 0.05)) { n.x = x; n.y = y; n.fl = fl; n.fb = fl ? bi : -1; n.sitting = P.sit ? 1 : 0; }
    else if (!on && n) visGone(n); }
  vlGuestsSpawn(); return show; }; Nae.gancho('velSpawn', 'veludo.velSpawn-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
{ const W = function (p, id) { const n = S.npcs[id]; if (!n || n.downed || n.dead) return null; if ((p.fl || 0) !== (n.fl || 0) || ((n.fl || 0) && p.fb !== n.fb)) return null; return dist(p.x, p.y, n.x, n.y) <= 4 ? n : null; }; Nae.gancho('velStaffNear', 'veludo.velStaffNear-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
/* ---- reservados ---- */
function vlBooths() { const R = velRec(), d = estDay(); if (!R.booth || R.booth.d !== d) R.booth = { d, own: {} }; return R.booth; }
function vlLordBooth() { const m = {}; HOUSES.forEach((h, k) => { if (velVisiting(h.id)) m[k % VL_SPOTS.length] = h.id; }); return m; }
function vlGuestBooths() { const d = estDay(), B = vlBooths(), L = vlLordBooth(), out = []; for (let c = 0; c < 6; c++) if (!B.own[c] && !L[c] && vlHash(d, 40 + c) < 0.3) out.push(c); return out; }
function vlBoothSt(c, p) { const B = vlBooths(), L = vlLordBooth(); if (B.own[c]) return p && B.own[c] === estOwner(p) ? 'seu' : 'ocupado'; if (L[c]) return 'lorde'; if (vlGuestBooths().includes(c)) return 'ocupado'; return 'livre'; }
function vlMine(p) { const B = vlBooths(), k = estOwner(p); for (const c in B.own) if (B.own[c] === k) return +c; return null; }
function vlSeatOf(c, k) { const bi = vlBi(); let n = 0; for (let i = 0; i < WORLD.seats.length; i++) { const s = WORLD.seats[i]; if (s.bi === bi && s.vb === c && !(s.fl || 0)) { if (n === k) return i; n++; } } return -1; }
/* clientes nos reservados ocupados (só nas horas da casa) */
const VL_GKINDS = ['dealer', 'butler', 'v_segm', 'dealer'];
function vlGuestsSpawn() { const want = {}; if (vlOpen()) for (const c of vlGuestBooths()) for (const k of [0, 2]) { const si = vlSeatOf(c, k); if (si < 0) continue; const s = WORLD.seats[si], id = 'vl_g' + c + k; want[id] = 1;
    if (!S.npcs[id]) { const v = { id, kind: VL_GKINDS[(c + k + estDay()) % VL_GKINDS.length], name: 'Cliente da casa', transient: true, court: 'praz', x: s.x, y: s.y, z: 0, fl: 0, fb: -1, hp: 150, maxHp: 150, downed: null, dead: false, dir: s.dir, sitting: 1 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); } }
  for (const id in S.npcs) if (id.startsWith('vl_g') && !want[id]) visGone(S.npcs[id]); }
/* ---- casa fechada ---- */
function vlClosed() { const R = velRec(), d = estDay(); if (R.close && R.close.d === d) return { by: 'p', key: R.close.k, name: R.close.n, guests: R.close.g || [] };
  if (vlHash(d, 91) < 1 / 6) { const h = HOUSES[Math.floor(vlHash(d, 92) * HOUSES.length)]; if (h && (!hRec().st[h.id] || !hRec().st[h.id].extinct)) return { by: 'l', hid: h.id, name: h.lord }; } return null; }
function vlAllowed(p, C) { if (!C || p.dev) return true; if (C.by === 'p') return estOwner(p) === C.key || C.guests.includes(String(p.name || '').trim().toLowerCase());
  const fav = ((hRec().favor || {})[estOwner(p)] || {})[C.hid] || 0; return velFree(p) || fav >= VL2.fav; }
/* ---- capangas ---- */
function vlCapNear(p) { let best = null, bd = 1e9; for (const T of VEL_STAFF) { if (!T.cap) continue; const n = S.npcs[T.id]; if (!n || n.downed || n.dead) continue; const d = dist(p.x, p.y, n.x, n.y) + ((n.fl || 0) === (p.fl || 0) ? 0 : 50); if (d < bd) { bd = d; best = n; } } return best; }
function vlSay(p, txt) { const n = vlCapNear(p); if (n && (n.fl || 0) === (p.fl || 0)) empSay(n, txt); tell(p, (n ? n.name.split(',')[0] : 'O capanga') + ': “' + txt + '”'); }
function vlEject(p, txt, ban) { const b = velB('velvet'); if (!b) return; const [x, y] = localToWorld(b, doorCol(b) + 0.5, b.h + 0.9); vlSay(p, txt); p.sit = null; p.walking = false; if (p.atk) p.atk = null; p.x = x; p.y = y; p.fl = 0; p.fb = -1; p.vlDown = 0; p.vlW = null;
  Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 }); if (ban) { velRec().ban = velRec().ban || {}; velRec().ban[estOwner(p)] = estDay() + VL2.ban; tell(p, 'Você foi banido da Casa de Veludo por ' + VL2.ban + ' dias.'); } if (typeof estateSave === 'function') estateSave(); }
function vlWarn(p, k, now, lines, txtOut) { const W = p.vlW && p.vlW.k === k && now - p.vlW.t < 20000 ? p.vlW : (p.vlW = { k, n: 0, t: now, next: 0 }); if (now < W.next) return; W.t = now;
  if (W.n >= lines.length) { vlEject(p, txtOut); return; } vlSay(p, lines[W.n]); W.n++; W.next = now + 4000; }
function vlZone(p) { const b = velB('velvet'), [u, v] = worldToLocal(b, p.x, p.y); if (u < 7 && v < 6) return 'office'; if (v >= 6 && u < 9) return 'guard'; return 'off'; }
const VL_LINES = { weapon: ['Guarde essa arma. Aqui dentro ninguém anda armado.', 'Último aviso: guarde a arma ou sai pela porta.'], down: ['Ei! Ninguém desce sem ser chamado.', 'Volte para o salão. Agora.'], off: ['Aí você não pode ficar. Volte.', 'Estou mandando: fora daí.'], girls: ['Deixe a moça em paz.', 'Mais uma e você sai pela porta.'] };
function vlGuard(now) { const b = velB('velvet'); if (!b) return; const R = velRec(), d = estDay(), C = vlOpen() ? vlClosed() : null, hitT = S.vlHitT || 0; S.vlHitT = now;
  /* quem bate em alguém dentro da casa é posto para fora e banido */
  const hurt = []; for (const q of Object.values(S.players)) if (vlInside(q)) hurt.push(q); for (const n of Object.values(S.npcs)) if (n.id.startsWith('vl_') && !n.dead) hurt.push(n);
  for (const q of hurt) { const H = q._hitBy; if (H && H.k === 'p' && H.t > hitT) { const a = S.players[H.id]; if (a && !a.dev && vlInside(a)) vlEject(a, 'Aqui ninguém levanta a mão para ninguém. Fora, e não volte.', 1); } }
  for (const p of Object.values(S.players)) { if (!vlInside(p) || p.downed || p.dev) { if (p.vlW && !vlInside(p)) p.vlW = null; continue; }
    if (R.ban && R.ban[estOwner(p)] > d) { vlEject(p, 'Você não é bem-vindo nesta casa. Ordem da Dama.'); continue; }
    if (C && !vlAllowed(p, C)) { vlEject(p, C.by === 'l' ? 'Esta noite a casa é d' + (C.name.startsWith('Lady') || C.name.startsWith('Dama') ? 'a ' : 'o ') + C.name + '. Só entra convidado.' : 'Esta noite a casa está fechada para os convidados de ' + C.name + '.'); continue; }
    if (!p.sheathed && !p.sheT) { vlWarn(p, 'weapon', now, VL_LINES.weapon, 'Avisei. Lá fora você brinca com a sua arma.'); continue; }
    if ((p.fl || 0) === -1) { const z = vlZone(p); if (!(now < (p.vlDown || 0)) && z !== 'guard') { vlWarn(p, 'down', now, VL_LINES.down, 'Quem desce sem ser chamado sai pela porta da frente.'); continue; }
      if (z === 'off') { vlWarn(p, 'off', now, VL_LINES.off, 'Curioso demais. Fora.'); continue; }
      if (!(now < (p.vlDown || 0)) && z === 'guard' && dist(p.x, p.y, ...localToWorld(b, 0.5, 7.5)) > 2.2) { vlWarn(p, 'down', now, VL_LINES.down, 'Quem desce sem ser chamado sai pela porta da frente.'); continue; } }
    if (p.vlW && p.vlW.k !== 'girls' && now - p.vlW.t > 6000) p.vlW = null; } }
/* ---- reservado: garrafa, sentar e levantar quem sentou no reservado dos outros ---- */
function vlBoothTick(now) { const bi = vlBi(), B = vlBooths(); for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) continue; const s = WORLD.seats.find(q => q.bi === bi && q.vb != null && Math.abs(q.x - p.x) < 0.05 && Math.abs(q.y - p.y) < 0.05); if (!s) continue;
    if ((typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))) { if (now - (p.vlBT || 0) > 2000) { p.vlBT = now; p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 6); } continue; }
    if (now - (p.vlSitW || 0) < 6000) continue; p.vlSitW = now; const m = S.npcs.vl_mirela; if (m) empSay(m, 'Esse reservado é pago, querido. Fale comigo na entrada.'); tell(p, 'Mirela: “Os reservados são pagos. Fale comigo na entrada.”'); p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.seguranca-e-reservado', function (next, now) { const run = S.estate && now - (S.velT || 0) >= 500; next(now); if (!run) return; try { vlGuard(now); vlBoothTick(now); } catch (e) { console.warn('veludo2', e); } }, 7500); }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.anfitria-capanga', function (next, p, T, n) {
  if (T.menu === 'host') { const R = velRec(), k = estOwner(p), C = vlClosed(), B = VL2.booths.map((q, c) => ({ c, n: q.n, p: q.p, st: vlBoothSt(c, p) }));
    Net.toOne(p.id, { t: 'velmenu', k: 'host2', show: VL_SHOW, on: empHour() >= VL_SHOW[0] && empHour() < VL_SHOW[1], open: vlOpen(), hours: VL_HOURS, wine: VL_WINE, comp: VL_COMPANY, seen: R.show[k] === estDay(), booths: B, full: B.every(x => x.st !== 'livre' && x.st !== 'seu'), mine: vlMine(p), closed: C ? { by: C.by, name: C.name, mine: C.by === 'p' && C.key === k, guests: C.by === 'p' && C.key === k ? C.guests : undefined } : null, canClose: velFree(p) && !C, closeCost: VL2.close, gold: p.gold | 0, ys: vlYsUp(), ysH: VL2.ysUp }); return; }
  if (T.menu === 'cap') { Net.toOne(p.id, { t: 'velmenu', k: 'cap', name: T.name, up: vlYsUp(), ok: Date.now() < (p.vlDown || 0), ysH: VL2.ysUp }); return; }
  return next(p, T, n); }, 7300); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.reservado-e-seguranca', function (next, p, m) { const now = Date.now(), R = velRec(), k = estOwner(p); if (p.downed || p.vlRest) return;
  if (m.a === 'booth') { const n = velStaffNear(p, 'vl_mirela'), c = m.c | 0, Q = VL2.booths[c]; if (!n || !Q) return; if (!vlOpen()) { empSay(n, 'Os reservados abrem às ' + VL_OPEN[0] + 'h, querido.'); return; }
    { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, C.by === 'l' ? 'Esta noite a casa é de ' + C.name + ', querido. Só para convidados.' : 'Esta noite a casa está fechada para os convidados de ' + C.name + '.'); return; } }
    if (vlMine(p) != null) { empSay(n, 'O reservado ' + VL2.booths[vlMine(p)].n + ' já é seu esta noite.'); return; } if (vlBoothSt(c, p) !== 'livre') { empSay(n, 'Esse já está tomado esta noite.'); return; }
    if ((p.gold || 0) < Q.p) { empSay(n, 'O reservado ' + Q.n + ' custa ' + Q.p + ' de ouro, com a garrafa.'); return; }
    p.gold -= Q.p; vlBooths().own[c] = k; p.water = Math.min(100, (p.water ?? 100) + 30); p.cst = Math.min(cstMaxOf(p), (p.cst ?? 0) + 60); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, now) + 60000; p.buffs.warm = Math.max(p.buffs.warm || 0, now + 300000);
    if (typeof estateSave === 'function') estateSave(); empSay(n, 'Por aqui, por favor. O reservado ' + Q.n + ' é seu esta noite, com a garrafa da casa.');
    const si = vlSeatOf(c, 0); if (si >= 0) { const s = WORLD.seats[si]; p.x = s.x; p.y = s.y; p.fl = 0; p.fb = -1; p.walking = false; Net.toOne(p.id, { t: 'tp', x: s.x, y: s.y, z: 0, fl: 0, fb: -1 }); Net.toOne(p.id, { t: 'velfx', k: 'sit', s: si }); }
    tell(p, 'Mirela leva você ao reservado ' + Q.n + ' (' + Q.p + ' de ouro). Na mesa, uma garrafa de vinho doce: mata a sede, aquece e devolve fôlego; sentado no seu reservado, o fôlego volta mais rápido.'); sendStat(p); return; }
  if (m.a === 'close') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; if (!velFree(p)) { empSay(n, 'Fechar a casa é só para quem tem título, querido.'); return; } if (vlClosed()) { empSay(n, 'Esta noite a casa já está fechada.'); return; }
    if ((p.gold || 0) < VL2.close) { empSay(n, 'Fechar a casa por uma noite custa ' + VL2.close + ' de ouro.'); return; }
    const g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL2.guests); p.gold -= VL2.close; R.close = { d: estDay(), k, n: p.name, g };
    if (typeof estateSave === 'function') estateSave(); empSay(n, 'Está feito. Esta noite a Casa de Veludo é sua e dos seus convidados.'); tell(p, 'Você fechou a Casa de Veludo esta noite (' + VL2.close + ' de ouro). Entram só você' + (g.length ? ' e: ' + g.join(', ') : '') + '.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'guests') { const n = velStaffNear(p, 'vl_mirela'); if (!n || !R.close || R.close.d !== estDay() || R.close.k !== k) return; R.close.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL2.guests); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Anotado. Os capangas já sabem quem entra.'); return; }
  if (m.a === 'down') { const n = velStaffNear(p, 'vl_c1'); if (!n) return; if (vlYsUp()) { empSay(n, 'A Dama está no salão agora. Procure por ela perto do balcão.'); return; }
    p.vlDown = now + 600000; empSay(n, 'Vou avisar a Dama. Pode descer, e não se perca pelo caminho.'); tell(p, 'O capanga deixa você descer ao escritório da Dama Ysolde (pela escada do canto sudoeste) pelos próximos 10 minutos. Só o escritório.'); return; }
  if ((m.a === 'company' || m.a === 'talk') && /^vl_(lis|dalia)$/.test(m.id || '')) { const L = (p.vlGirl || []).filter(t => now - t < 60000); L.push(now); p.vlGirl = L;
    if (m.a === 'company' && (p.gold || 0) < VL_COMPANY) L.push(now); if (L.length >= 9) { vlEject(p, 'A moça já disse o que tinha para dizer. Fora.'); p.vlGirl = []; return; } if (L.length >= 6) vlSay(p, VL_LINES.girls[L.length >= 7 ? 1 : 0]); }
  return next(p, m); }, 7500); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_cap = () => Object.assign(heroLook('archer', 'scout', '#14141a'), { armor: 'vest', body: tone('#14141a'), body2: tone('#5a0a14'), accent: tone('#b08a3a'), trim: tone('#b08a3a'), legs: tone('#14141a'), boots: tone('#0e0e10'), head: 'none', hair: tone('#121212'), hairStyle: 'short', beard: null, weapon: null, quiver: false, shield: null, cape: false, capeTone: null, wS: 1.08 });
  NPC_LOOKS.vl_mus1 = () => Object.assign(heroLook('mage', 'adept', '#1a2a5a'), { armor: 'robe', body: tone('#1a2a5a'), body2: tone('#c8a040'), accent: tone('#c8a040'), trim: tone('#c8a040'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: tone('#1a1414'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_mus2 = () => Object.assign(heroLook('mage', 'adept', '#1e5a4a'), { armor: 'robe', body: tone('#1e5a4a'), body2: tone('#e8d0a0'), accent: tone('#e2b74e'), trim: tone('#e8d0a0'), head: 'none', hair: tone('#121010'), hairStyle: 'bun', skin: tone('#e8c4a4'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_mus3 = () => Object.assign(heroLook('archer', 'scout', '#7a1a14'), { armor: 'vest', body: tone('#7a1a14'), body2: tone('#e8d0a0'), accent: tone('#c8a040'), legs: tone('#1a1414'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: null, weapon: null, quiver: false, shield: null });
  if (typeof FEM_KINDS !== 'undefined') FEM_KINDS.add('vl_mus2');
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_cap: 'archer', vl_mus1: 'mage', vl_mus2: 'mage', vl_mus3: 'archer' }); }
{ const W = function () { const me = G.me; if (!me || me.downed) return null; const mf = me.fl || 0; let best = null, bd = 2.4;
  for (const T of VEL_STAFF) { if (!T.menu) continue; const e = G.npcs[T.id]; if (!e || e.dead || e.npDead || e.npDown) continue; if ((e.fl || 0) !== mf || (mf && e.fb !== me.fb)) continue; const d = Math.hypot(e.rx - me.x, e.ry - me.y); if (d < bd) { bd = d; best = T; } } return best; }; Nae.gancho('velNear', 'veludo.velNear-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
{ const W = function () { const T = velNear(); if (!T) return null; return 'F: ' + ({ club: 'falar com o Anselmo (sócios)', bet: 'apostar nos dados', ysolde: 'falar com a Dama Ysolde (segredos)', host: 'falar com a Mirela (reservados)', bar: 'pedir uma taça', comp: 'falar com ' + T.name, cap: 'falar com o capanga (ver a Dama)' }[T.menu]); }; Nae.gancho('velHint', 'veludo.velHint-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
/* altura e direção de quem fica parado (palco, estrado da banda, reservados) */
if (typeof G !== 'undefined') setInterval(() => { if (!G.npcs) return; for (const T of VEL_STAFF) { if (T.b !== 'velvet') continue; const e = G.npcs[T.id]; if (!e) continue; if (T.z) e.z = T.z; if (T.dir != null && !e.npWalk) e.dir = T.id === 'vl_ysolde' && (e.fl || 0) === 0 ? 7 : T.dir; } }, 400);
VL_YSOLDE_Z = 0;
function vlHostMenu(m) { const st = { livre: 'livre', seu: '<b>seu</b>', ocupado: 'ocupado', lorde: 'de um lorde' };
  const rows = m.booths.map(q => '<button class="est-btn" data-bo="' + q.c + '"' + (q.st !== 'livre' || !m.open || m.mine != null ? ' disabled' : '') + '><span style="color:' + VL_BC[q.c] + '">●</span> ' + q.n + ' (' + (q.c < 3 ? 'frente do palco' : 'fundo') + ')<small>' + q.p + ' de ouro · ' + st[q.st] + '</small></button>').join('');
  const cl = m.closed ? (m.closed.by === 'l' ? '<div class="est-cost"><b>Esta noite a casa é de ' + m.closed.name + '.</b> Só entra quem tem título ou é bem-visto pela casa dele.</div>' : '<div class="est-cost"><b>Esta noite a casa está fechada para os convidados de ' + m.closed.name + '.</b></div>') : '';
  const own = m.closed && m.closed.mine ? '<div class="vel-sub">Seus convidados (nomes separados por vírgula)</div><input id="vl-g" class="vel-in" maxlength="160" value="' + (m.closed.guests || []).join(', ').replace(/"/g, '') + '"><div class="tq-btns"><button class="est-btn" data-gs>Atualizar a lista</button></div>' : '';
  const close = m.canClose ? '<div class="vel-sub">Fechar a casa esta noite</div><div class="est-cost">Com título, a casa pode ser sua por uma noite: só entram você e os convidados.</div><input id="vl-g" class="vel-in" maxlength="160" placeholder="Convidados: nomes separados por vírgula"><div class="tq-btns"><button class="est-btn" data-cl>Fechar a casa<small>' + m.closeCost + ' de ouro</small></button></div>' : '';
  const d = velPanel('Casa de Veludo', '<div class="est-cost">“Seja bem-vindo. Aqui dentro o mundo lá fora não entra.”<br><br>A casa recebe das ' + VL_OPEN[0] + 'h ao meio-dia (fecha das 12h às 18h; os lordes chegam às ' + m.hours[0] + 'h e alguns varam a madrugada). <b>Show</b> das dançarinas das ' + m.show[0] + 'h à meia-noite' + (m.on ? ' (agora)' : '') + ': quem assiste ' + VL_SHOW_SECS + ' s sai <b>Animado</b>' + (m.seen ? ' (você já viu hoje)' : '') + '. A Dama Ysolde sobe ao salão das ' + m.ysH[0] + 'h às ' + m.ysH[1] + 'h' + (m.ys ? ' (está aqui agora)' : '') + '; nos outros horários, fale com o capanga da escada. Taça no balcão: ' + m.wine + ' de ouro; companhia: ' + m.comp + '.</div>' + cl +
    '<div class="vel-sub">Reservados' + (m.full ? ' (casa cheia)' : '') + (m.open ? '' : ' (abrem às ' + VL_OPEN[0] + 'h)') + '</div><div class="tq-btns vel-booths">' + rows + '</div>' + own + close);
  velBtn(d, '[data-bo]', b => ({ a: 'booth', c: +b.dataset.bo })); velBtn(d, '[data-cl]', () => ({ a: 'close', g: ($('vl-g') || {}).value || '' })); velBtn(d, '[data-gs]', () => ({ a: 'guests', g: ($('vl-g') || {}).value || '' })); }
function vlCapMenu(m) { const d = velPanel(m.name, '<div class="est-cost">“A Dama não recebe qualquer um.”<br><br>' + (m.up ? 'A Dama Ysolde está no salão agora (das ' + m.ysH[0] + 'h às ' + m.ysH[1] + 'h).' : m.ok ? 'Você já tem licença para descer ao escritório.' : 'O escritório da Dama fica no porão. O capanga pode avisá-la e deixar você descer (só o escritório, por 10 minutos).') + '</div>' + (m.up || m.ok ? '' : '<div class="tq-btns"><button class="est-btn" data-dn>Pedir para ver a Dama</button></div>')); velBtn(d, '[data-dn]', { a: 'down' }); }
if (typeof velShowMenu === 'function') { Nae.gancho('velShowMenu', 'veludo.velShowMenu-veludo2', function (next, m) { if (m.k === 'host2') return vlHostMenu(m); if (m.k === 'cap') return vlCapMenu(m); return next(m); }, 7500); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2', function (next, m, now) {
  if (m.t === 'velfx' && m.k === 'sit') { setTimeout(() => { if (typeof sitDown === 'function' && WORLD.seats[m.s]) sitDown(m.s); }, 250); return true; }
  if (m.t === 'velfx' && m.k === 'stand') { if (typeof standUp === 'function' && G.me && G.me.sit) standUp(); return true; }
  return next(m, now); }, 7500); }

// ============================================================
//  CASA DE VELUDO (versão 2): os quartos do 1º e do 2º andar e o elevador
//  Sobe-se pelo elevador de latão (a ascensorista leva ao andar). A subida é livre, mas quem é pego num andar
//  sem motivo (sem quarto ali, sem companhia) arruma problema com o capanga do andar.
//  Quarto por noite (100, com a Mirela): cama para dormir (descanso de pousada) e chá ou vinho servidos pela criada.
//  Companhia: Lis ou Dália sobem com o cliente e entram num quarto livre; com os 6 ocupados, ela pede para esperar.
// ============================================================
const VL_ROOM = { price: 100, tea: 10, wine: 15, visit: 900000, girlAway: 60000 };
const VL_RSPOT = { 1: { p: [2.5, 1.5], g: [2.5, 0.55], u: [0, 4] }, 2: { p: [6.5, 1.5], g: [7.5, 0.55], u: [4, 9] }, 3: { p: [9.5, 1.5], g: [10.5, 1.5], u: [9, 13] } };   /* onde o cliente e a moça ficam em cada quarto (1 a 3, da esquerda para a direita) */
VEL_STAFF.push(
  { id: 'vl_lift', b: 'velvet', kind: 'vl_liftg', name: 'Lan, a ascensorista', at: [9.6, 2.5], dir: 1 },
  { id: 'vl_c7', b: 'velvet', kind: 'vl_cap', name: 'Fei, capanga do 1º andar', at: [1.5, 8.6], fl: 1, dir: 1, cap: 1 },
  { id: 'vl_c8', b: 'velvet', kind: 'vl_cap', name: 'Lei, capanga do 2º andar', at: [11.5, 9.2], fl: 2, dir: 5, cap: 1 });
{ Nae.gancho('vlPost', 'veludo.vlPost-veludo2', function (next, T) { const A = typeof S !== 'undefined' && S.vlAway && S.vlAway[T.id]; if (A && Date.now() < A.until) return A; return next(T); }, 7500); }

// ---------------- SERVIDOR ----------------
function vlRooms() { const bi = vlBi(), out = []; BEDS.forEach((b, i) => { if (b.vlRoom && b.vlRoom !== 'suite' && b.bi === bi) out.push({ k: b.vlRoom, fl: b.fl, n: +b.vlRoom % 100, bed: i }); }); return out; }
function vlRoomRec() { const R = velRec(), d = estDay(); if (!R.rooms || R.rooms.d !== d) R.rooms = { d, own: {} }; return R.rooms; }
function vlRoomOf(p) { const O = vlRoomRec().own, k = estOwner(p); for (const r in O) if (O[r] === k) return r; return null; }
function vlRoomFree(k) { return !vlRoomRec().own[k] && !(S.vlUse && Date.now() < (S.vlUse[k] || 0)); }
function vlRoomAt(p) { const fl = p.fl || 0; if (fl < 1 || p.fb !== vlBi()) return null; const b = velB('velvet'), [u, v] = worldToLocal(b, p.x, p.y); if (v > 2) return null; for (const n of [1, 2, 3]) { const R = VL_RSPOT[n].u; if (u >= R[0] && u < R[1]) return String(fl * 100 + n); } return null; }
function vlVisitOk(p, k) { return !!p.vlVisit && Date.now() < p.vlVisit.until && (k == null || p.vlVisit.k === k); }
function vlBedOk(p, bed) { return !!p.dev || bed.vlRoom === vlRoomOf(p) || vlVisitOk(p, bed.vlRoom); }
function vlBedRest(p) { const b = BEDS[p.sleep]; return !!b && !!b.vlRoom && vlBedOk(p, b); }
function vlToRoom(p, k) { const b = velB('velvet'), bi = vlBi(), fl = +k[0], S0 = VL_RSPOT[+k % 100], [x, y] = localToWorld(b, S0.p[0], S0.p[1]); p.x = x; p.y = y; p.fl = fl; p.fb = bi; p.sit = null; p.walking = false; if (p.atk) p.atk = null; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl, fb: bi }); }
/* andares de cima: quem não tem motivo arruma problema com o capanga do andar */
const VL_LINES2 = { up: ['Ei, você. Este andar é só para quem tem quarto aqui.', 'Desça agora, ou eu desço você.'], room: ['Esse quarto não é seu.', 'Fora do quarto alheio. Já.'] };
function vlUpGuard(p, now) { const fl = p.fl || 0; if (fl < 1 || p.dev) return false; const b = velB('velvet'), mine = vlRoomOf(p), vis = vlVisitOk(p) ? p.vlVisit.k : null, here = vlRoomAt(p);
  if (here && here !== mine && here !== vis) { vlWarn(p, 'room', now, VL_LINES2.room, 'Quem entra no quarto dos outros sai pela porta da frente.'); return true; }
  const reason = (mine && +mine[0] === fl) || (vis && +vis[0] === fl); if (reason) return false;
  const [ax, ay] = localToWorld(b, 10.5, 3.5); if (dist(p.x, p.y, ax, ay) < 1.6) return false;   /* saindo do elevador: ainda dá para voltar */
  vlWarn(p, 'up', now, VL_LINES2.up, 'Curioso demais. Lá fora você passeia.'); return true; }
{ Nae.gancho('vlGuard', 'veludo.vlGuard-veludo2', function (next, now) { next(now); for (const p of Object.values(S.players)) if (vlInside2(p) && !p.downed) vlUpGuard(p, now); }, 7500); }
function vlInside2(p) { const b = velB('velvet'); return !!b && (p.fl || 0) > 0 && p.fb === vlBi() && p.x >= b.x - 0.5 && p.x < b.x + b.w - 0.5 && p.y >= b.y - 0.5 && p.y < b.y + b.h - 0.5; }
{ Nae.gancho('vlInside', 'veludo.vlInside-veludo2', function (next, p) { return next(p) || vlInside2(p); }, 7500); }
/* a moça volta ao salão depois de um tempo */
function vlAwayTick(now) { if (!S.vlAway) return; for (const id in S.vlAway) if (now >= S.vlAway[id].until) delete S.vlAway[id]; }
{ Nae.gancho('velTick', 'veludo.mocas-voltam', function (next, now) { next(now); try { vlAwayTick(now); } catch (e) { } }, 7510); }
{ Nae.gancho('velMenu', 'veludo.quartos', function (next, p, T, n) { if (T.menu !== 'host') return next(p, T, n); next(p, T, n);
  const mine = vlRoomOf(p); Net.toOne(p.id, { t: 'velrooms', price: VL_ROOM.price, mine, rooms: vlRooms().map(r => ({ k: r.k, fl: r.fl, st: r.k === mine ? 'seu' : vlRoomFree(r.k) ? 'livre' : 'ocupado' })) }); }, 7310); }
{ Nae.gancho('velMsg', 'veludo.quartos', function (next, p, m) { const now = Date.now(); if (p.downed || p.vlRest) return;
  if (m.a === 'room') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, 'Esta noite a casa é de ' + C.name + '. Só para convidados.'); return; } }
    if (vlRoomOf(p)) { empSay(n, 'O quarto ' + vlRoomOf(p) + ' já é seu até o meio-dia.'); return; } const r = vlRooms().find(q => (m.k ? q.k === m.k : true) && vlRoomFree(q.k)); if (!r) { empSay(n, 'Os quartos estão todos ocupados esta noite.'); return; }
    if ((p.gold || 0) < VL_ROOM.price) { empSay(n, 'O quarto custa ' + VL_ROOM.price + ' de ouro por noite.'); return; }
    p.gold -= VL_ROOM.price; vlRoomRec().own[r.k] = estOwner(p); if (typeof estateSave === 'function') estateSave(); empSay(n, 'O quarto ' + r.k + ' é seu até o meio-dia. A Lan leva você no elevador; peça chá ou vinho na mesinha do quarto.');
    tell(p, 'Quarto ' + r.k + ' (' + r.fl + 'º andar) alugado por ' + VL_ROOM.price + ' de ouro, até o meio-dia. Suba pelo elevador de latão, na parede leste. Dormir na cama dá Bem descansado, como na pousada.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'company') { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (!n) return;
    const L = (p.vlGirl || []).filter(t => now - t < 60000); if (L.length >= 9) return next(p, m);
    if ((p.gold || 0) < VL_COMPANY) return next(p, m);
    const own = vlRoomOf(p), r = own ? vlRooms().find(q => q.k === own) : vlRooms().find(q => vlRoomFree(q.k)); if (!r) { empSay(n, 'Os quartos estão todos ocupados. Espere um pouco comigo, querido.'); return; }
    p.gold -= VL_COMPANY; S.vlUse = S.vlUse || {}; S.vlUse[r.k] = now + 90000; p.vlVisit = { k: r.k, until: now + VL_ROOM.visit };
    const b = velB('velvet'), S0 = VL_RSPOT[r.n]; S.vlAway = S.vlAway || {}; S.vlAway[T.id] = { at: S0.g, fl: r.fl, sit: 0, dir: 7, until: now + VL_ROOM.girlAway };
    { const [gx, gy] = localToWorld(b, S0.g[0], S0.g[1]); n.x = gx; n.y = gy; n.fl = r.fl; n.fb = vlBi(); n.sitting = 0; }
    vlToRoom(p, r.k); p.vlRest = { until: now + 6000, who: T.name }; empSay(n, 'Venha. O quarto ' + r.k + ' está livre, lá em cima ninguém nos incomoda.');
    Net.toOne(p.id, { t: 'velfx', k: 'fade', who: T.name, ms: 6000 }); sendStat(p); return; }
  if (m.a === 'talk' && m.id === 'vl_tea') { const k = vlRoomAt(p); if (!k || (k !== vlRoomOf(p) && !vlVisitOk(p, k))) { tell(p, 'Só quem está no próprio quarto pode pedir à criada.'); return; } Net.toOne(p.id, { t: 'velmenu', k: 'tea', room: k, tea: VL_ROOM.tea, wine: VL_ROOM.wine }); return; }
  if (m.a === 'tea') { const k = vlRoomAt(p), w = m.w === 'wine' ? 'wine' : 'tea', cost = VL_ROOM[w]; if (!k || (k !== vlRoomOf(p) && !vlVisitOk(p, k)) || p.vlTeaT > now) return; if ((p.gold || 0) < cost) { tell(p, 'A bandeja custa ' + cost + ' de ouro.'); return; }
    p.gold -= cost; p.vlTeaT = now + 9000; const b = velB('velvet'), S0 = VL_RSPOT[+k % 100], [mx, my] = localToWorld(b, S0.p[0] + 0.6, 2.6), id = 'vl_maid' + k;
    if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: +k[0], fb: vlBi(), hp: 100, maxHp: 100, downed: null, dead: false, dir: 3 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, w === 'tea' ? 'Chá de jasmim, bem quente. Com licença.' : 'Vinho de arroz da adega da Dama. Com licença.'); if (S.players[p.id]) { if (w === 'tea') { p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 60); p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.1)); p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, 'A criada serve o chá de jasmim: fôlego e um pouco de vida de volta, e o corpo aquecido.'); }
      else { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 30000; p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, 'A criada serve o vinho de arroz: mata a sede, devolve fôlego e sobe um pouco à cabeça.'); } sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); tell(p, 'Você toca a sineta. A criada já sobe com a bandeja (' + cost + ' de ouro).'); sendStat(p); return; }
  return next(p, m); }, 7510); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_liftg = () => Object.assign(heroLook('mage', 'adept', '#8a1418'), { armor: 'robe', body: tone('#8a1418'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), trim: tone('#d4a94a'), head: 'none', hair: tone('#121010'), hairStyle: 'bun', skin: tone('#e8c4a4'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_maid = () => Object.assign(heroLook('mage', 'adept', '#1a1a1e'), { armor: 'robe', body: tone('#1a1a1e'), body2: tone('#f0ece4'), accent: tone('#f0ece4'), trim: tone('#f0ece4'), head: 'none', hair: tone('#1a1414'), hairStyle: 'braid', skin: tone('#d8a880'), weapon: null, cape: false, capeTone: null, shield: null });
  if (typeof FEM_KINDS !== 'undefined') { FEM_KINDS.add('vl_liftg'); FEM_KINDS.add('vl_maid'); } if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_liftg: 'mage', vl_maid: 'mage' }); }
{ Nae.gancho('velNear', 'veludo.velNear-veludo2-2', function (next) { const T = next(); if (T) return T; const me = G.me; if (!me || me.downed || !(me.fl > 0)) return null; const b = BUILDINGS[me.fb]; if (!b || b.deco !== 'velvet') return null;
  for (const f of interiorLayout(b, me.fl).F) if (f.t === 'vtea') { const [x, y] = localToWorld(b, f.i + 0.5, f.j + 0.5); if (Math.hypot(x - me.x, y - me.y) < 1.4) return { id: 'vl_tea', menu: 'tea', name: 'a sineta' }; } return null; }, 7510); }
{ Nae.gancho('velHint', 'veludo.velHint-veludo2-2', function (next) { const T = velNear(); if (T && T.menu === 'tea') return 'F: tocar a sineta (chá ou vinho)'; return next(); }, 7510); }
if (typeof liftFloorName === 'function') { Nae.gancho('liftFloorName', 'veludo.liftFloorName-veludo2', function (next, b, f) { if (b.deco === 'velvet') return f === 0 ? 'Térreo — salão, palco e saída' : f + 'º andar — quartos ' + (f * 100 + 1) + ' a ' + (f * 100 + 3); return next(b, f); }, 7500); }
function vlTeaMenu(m) { const d = velPanel('Quarto ' + m.room, '<div class="est-cost">Uma sineta de latão na mesinha chama a criada.</div><div class="tq-btns"><button class="est-btn" data-tw="tea">Chá de jasmim<small>' + m.tea + ' de ouro · fôlego, um pouco de vida, aquece</small></button><button class="est-btn" data-tw="wine">Vinho de arroz<small>' + m.wine + ' de ouro · mata a sede, fôlego, sobe à cabeça</small></button></div>'); velBtn(d, '[data-tw]', b => ({ a: 'tea', w: b.dataset.tw })); }
function vlRoomsBox(m) { const d = $('tequip'); if (!d || !d.classList.contains('vel-panel')) return; let box = d.querySelector('.vel-rooms'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-rooms';
  const st = { livre: 'livre', seu: '<b>seu</b>', ocupado: 'ocupado' };
  box.innerHTML = '<div class="vel-sub">Quartos (até o meio-dia)</div><div class="est-cost">Cama para dormir (Bem descansado, como na pousada) e chá ou vinho servidos no quarto. Suba pelo elevador. As companhias também usam os quartos.</div><div class="tq-btns vel-booths">' + m.rooms.map(r => '<button class="est-btn" data-rm="' + r.k + '"' + (r.st !== 'livre' || m.mine ? ' disabled' : '') + '>Quarto ' + r.k + ' (' + r.fl + 'º andar)<small>' + m.price + ' de ouro · ' + st[r.st] + '</small></button>').join('') + '</div>';
  d.appendChild(box); velBtn(d, '[data-rm]', b => ({ a: 'room', k: b.dataset.rm })); }
if (typeof velShowMenu === 'function') { Nae.gancho('velShowMenu', 'veludo.velShowMenu-veludo2-2', function (next, m) { if (m.k === 'tea') return vlTeaMenu(m); return next(m); }, 7510); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2-2', function (next, m, now) { if (m.t === 'velrooms') { vlRoomsBox(m); return true; } return next(m, now); }, 7510); }

// ============================================================
//  CASA DE VELUDO (versão 3): a suíte master, o número da serpente e o pregoeiro
//  Suíte (3º andar inteiro, 800 por noite com a Mirela): cama de lua (Bem descansado de 30 min), companhia inclusa,
//  prestígio com a nobreza e a cidade inteira fica sabendo; até 3 convidados; varanda para a rua. Algumas noites é de um lorde.
//  Número da serpente (23h à meia-noite): a Jin Ling dança com a píton, Safira e Âmbar viram coro, luz verde no palco;
//  quem assiste 15 s sai Hipnotizado (+12% de experiência e mais sorte por 20 min), uma vez por noite.
//  Pregoeiro (19h à meia-noite) na rua, em frente ao portão: chama quem passa e anuncia a noite.
// ============================================================
const VL_SUITE = { price: 800, guests: 3, rest: 1800000, rep: 3, spotP: [6.5, 2.5], spotG: [7.6, 2.5] }, VL_SERP = [23, 24], VL_SERP_SECS = 15;
VEL_STAFF.push(
  { id: 'vl_c9', b: 'velvet', kind: 'vl_cap', name: 'Bai, capanga da suíte', at: [10.5, 9.5], fl: 3, dir: 5, cap: 1 },
  { id: 'vl_serp', b: 'velvet', kind: 'vl_serpd', name: 'Jin Ling, a Dança da Serpente', at: [6.5, 4.4], z: 0.054, dir: 7, serp: 1 },
  { id: 'vl_crier', b: 'velvet', kind: 'vl_crier', name: 'Wu, o pregoeiro', at: [4.4, 11.9], dir: 7, crier: 1 });
const vlSerpOn = () => { const h = empHour(); return h >= VL_SERP[0] && h < VL_SERP[1]; };
const vlCrierOn = () => { const h = empHour(); return h >= 19 && h < 24; };
{ Nae.gancho('vlPost', 'veludo.vlPost-veludo2-2', function (next, T) { if (vlSerpOn() && (T.id === 'vl_d1' || T.id === 'vl_d2')) return { at: T.id === 'vl_d1' ? [5.55, 4.0] : [7.45, 4.0], fl: 0, sit: 0, dir: 7 }; return next(T); }, 7510); }   /* no número da serpente as duas viram coro */
/* staff que só aparece em certas horas (a atração à meia-noite, o pregoeiro à noite) */
{ Nae.gancho('velSpawn', 'veludo.velSpawn-veludo2-2', function (next) { const show = next(); const b = velB('velvet'); if (!b) return show; const bi = vlBi();
  for (const T of VEL_STAFF) { if (!T.serp && !T.crier) continue; const on = T.serp ? vlSerpOn() : vlCrierOn(), n = S.npcs[T.id];
    if (!on && n) visGone(n); else if (on && !n) { const [x, y] = localToWorld(b, T.at[0], T.at[1]), v = { id: T.id, kind: T.kind, name: T.name, transient: true, court: 'praz', x, y, z: 0, fl: 0, fb: -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: T.dir || 0 }; S.npcs[v.id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); } }
  return show; }, 7510); }

// ---------------- SERVIDOR ----------------
function vlSuiteLord() { const d = estDay(); if (vlHash(d, 77) >= 0.2) return null; const h = HOUSES[Math.floor(vlHash(d, 78) * HOUSES.length)]; return h && (!hRec().st[h.id] || !hRec().st[h.id].extinct) ? h : null; }
function vlSuiteRec() { const R = velRec(), d = estDay(); if (!R.suite || R.suite.d !== d) R.suite = { d, own: null, n: '', g: [] }; return R.suite; }
const vlSuiteOwn = p => vlSuiteRec().own === estOwner(p);
const vlSuiteGuest = p => vlSuiteRec().own && vlSuiteRec().g.includes(String(p.name || '').trim().toLowerCase());
{ Nae.gancho('vlBedOk', 'veludo.vlBedOk-veludo2', function (next, p, bed) { if (bed.vlRoom === 'suite') return !!p.dev || vlSuiteOwn(p) || vlVisitOk(p, 'suite'); return next(p, bed); }, 7500); }
{ Nae.gancho('vlRoomAt', 'veludo.vlRoomAt-veludo2', function (next, p) { if ((p.fl || 0) >= 3) return null; return next(p); }, 7500); }
/* 3º andar: só o hóspede, os convidados dele e quem sobe com a companhia */
{ Nae.gancho('vlUpGuard', 'veludo.vlUpGuard-veludo2', function (next, p, now) { if ((p.fl || 0) !== 3) return next(p, now); if (p.dev || vlSuiteOwn(p) || vlSuiteGuest(p) || vlVisitOk(p, 'suite')) return false;
  const b = velB('velvet'), [ax, ay] = localToWorld(b, 10.5, 3.5); if (dist(p.x, p.y, ax, ay) < 1.6) return false; vlWarn(p, 'up', now, ['A suíte tem dono esta noite. Volte para o elevador.', 'Última vez: desça.'], 'Penetra na suíte sai pela porta da frente.'); return true; }, 7500); }
/* número da serpente e descanso da suíte */
function vlSerpTick(now) { const R = velRec(), day = estDay(), on = vlSerpOn(); R.hypno = R.hypno || {};
  if (on && now - (S.vlSerpA || 0) > 3000) { S.vlSerpA = now; const n = S.npcs.vl_serp; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'dance', ms: 3200 }); }
  for (const p of Object.values(S.players)) {
    if (on && velIn(p, 'velvet') && !p.vlRest && R.hypno[estOwner(p)] !== day) { p.vlSerp = (p.vlSerp || 0) + 0.5; if (p.vlSerp >= VL_SERP_SECS) { p.vlSerp = 0; R.hypno[estOwner(p)] = day; p.buffs.hypno = now + 1200000; tell(p, 'A Jin Ling e a píton dançam como uma coisa só. Você sai Hipnotizado por 20 minutos (+12% de experiência e um pouco mais de sorte).'); sendStat(p); } }
    else if (!on || !velIn(p, 'velvet')) p.vlSerp = 0;
    if (p.sleep != null && BEDS[p.sleep] && BEDS[p.sleep].vlRoom === 'suite' && vlBedOk(p, BEDS[p.sleep])) { p.vlSuiteZ = (p.vlSuiteZ || 0) + 0.5; if (p.vlSuiteZ >= 20 && !(p.buffs.rested > now + VL_SUITE.rest - 120000)) { p.buffs.rested = now + VL_SUITE.rest; tell(p, 'Você dorme na cama de lua da suíte: Bem descansado por 30 minutos.'); sendStat(p); } } else p.vlSuiteZ = 0; } }
/* pregoeiro: chama quem passa, com o que acontece na casa esta noite */
function vlCrierLine() { const h = empHour(), C = vlClosed(), B = [0, 1, 2, 3, 4, 5].filter(c => vlBoothSt(c, null) === 'livre').length, L = vlSuiteLord(), su = vlSuiteRec().own;
  const o = ['Casa de Veludo! Vinho doce, música e as moças mais bonitas de Nae!', 'Entre, senhor, entre! Aqui dentro o mundo lá fora não entra!'];
  if (C) o.push(C.by === 'l' ? 'Esta noite a casa é d' + (/^(Lady|Dama)/.test(C.name) ? 'a ' : 'o ') + C.name + '! Só para convidados!' : 'Casa fechada esta noite: festa particular de ' + C.name + '!');
  else { if (h < VL_SHOW[0]) o.push('Às ' + VL_SHOW[0] + 'h as dançarinas sobem ao palco!'); else o.push('As dançarinas já estão no palco! Venha ver!'); o.push('À meia-noite, a Dança da Serpente! Uma vez por noite, e ninguém esquece!'); o.push(B ? 'Ainda temos ' + B + (B > 1 ? ' reservados livres' : ' reservado livre') + ', com garrafa da casa!' : 'Casa cheia esta noite! Mas sempre cabe mais um no balcão!'); o.push(L ? 'A suíte esta noite é d' + (/^(Lady|Dama)/.test(L.lord) ? 'a ' : 'o ') + L.lord + '!' : su ? 'A suíte já tem hóspede esta noite. Quem será?' : 'A suíte com varanda está livre! Para quem pode!'); }
  return o[Math.floor(Math.random() * o.length)]; }
function vlCrierTick(now) { const n = S.npcs.vl_crier; if (!n || now - (S.vlCrierT || 0) < 14000) return; S.vlCrierT = now; empSay(n, vlCrierLine()); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: '', ms: 1 }); }
{ Nae.gancho('velTick', 'veludo.serpente-e-pregoeiro', function (next, now) { const run = S.estate && now - (S.velT || 0) >= 500; next(now); if (!run) return; try { vlSerpTick(now); vlCrierTick(now); } catch (e) { console.warn('veludo3', e); } }, 7520); }
/* menu da Mirela: a suíte junto dos quartos */
{ Nae.gancho('velMenu', 'veludo.suite', function (next, p, T, n) { next(p, T, n); if (T.menu !== 'host') return; const S0 = vlSuiteRec(), L = vlSuiteLord(), mine = vlSuiteOwn(p);
  Net.toOne(p.id, { t: 'velsuite', price: VL_SUITE.price, st: mine ? 'seu' : L ? 'lorde' : S0.own ? 'ocupado' : 'livre', lord: L ? L.lord : null, guests: mine ? S0.g : undefined, max: VL_SUITE.guests }); }, 7320); }
{ Nae.gancho('velMsg', 'veludo.suite', function (next, p, m) { const now = Date.now(); if (p.downed || p.vlRest) return;
  if (m.a === 'suite') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, 'Esta noite a casa é de ' + C.name + '. Só para convidados.'); return; } }
    const S0 = vlSuiteRec(), L = vlSuiteLord(); if (L) { empSay(n, 'Esta noite a suíte é d' + (/^(Lady|Dama)/.test(L.lord) ? 'a ' : 'o ') + L.lord + '.'); return; } if (S0.own) { empSay(n, S0.own === estOwner(p) ? 'A suíte já é sua, querido.' : 'A suíte já tem hóspede esta noite.'); return; }
    if ((p.gold || 0) < VL_SUITE.price) { empSay(n, 'A suíte custa ' + VL_SUITE.price + ' de ouro por noite. Com companhia, varanda e o melhor da casa.'); return; }
    p.gold -= VL_SUITE.price; S0.own = estOwner(p); S0.n = p.name; S0.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL_SUITE.guests); if (typeof estateSave === 'function') estateSave();
    empSay(n, 'A suíte é sua até o meio-dia. A Lan leva você ao 3º andar. Quando quiser companhia, é só chamar uma das meninas: está incluída.');
    tell(p, 'Suíte master alugada por ' + VL_SUITE.price + ' de ouro, até o meio-dia: 3º andar inteiro, cama de lua (Bem descansado de 30 min), banheira, sala, varanda para a rua e companhia incluída.' + (S0.g.length ? ' Convidados: ' + S0.g.join(', ') + '.' : ''));
    if (typeof repAdd === 'function') { repAdd(p, 'nobres', VL_SUITE.rep, 'alugou a suíte da Casa de Veludo'); }
    for (const q of Object.values(S.players)) if (q.id !== p.id) tell(q, 'Corre na cidade: ' + p.name + ' alugou a suíte da Casa de Veludo esta noite. Gente de muito ouro.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'sguests') { const n = velStaffNear(p, 'vl_mirela'), S0 = vlSuiteRec(); if (!n || S0.own !== estOwner(p)) return; S0.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL_SUITE.guests); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Anotado. O Bai deixa subir os seus convidados.'); return; }
  if (m.a === 'company' && vlSuiteOwn(p)) { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (!n) return; const b = velB('velvet');
    p.vlVisit = { k: 'suite', until: now + VL_ROOM.visit }; S.vlAway = S.vlAway || {}; S.vlAway[T.id] = { at: VL_SUITE.spotG, fl: 3, sit: 0, dir: 7, until: now + VL_ROOM.girlAway };
    { const [gx, gy] = localToWorld(b, VL_SUITE.spotG[0], VL_SUITE.spotG[1]); n.x = gx; n.y = gy; n.fl = 3; n.fb = vlBi(); n.sitting = 0; }
    const [x, y] = localToWorld(b, VL_SUITE.spotP[0], VL_SUITE.spotP[1]); p.x = x; p.y = y; p.fl = 3; p.fb = vlBi(); p.sit = null; p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 3, fb: vlBi() });
    p.vlRest = { until: now + 6000, who: T.name }; empSay(n, 'A suíte? Que honra. Venha, querido.'); Net.toOne(p.id, { t: 'velfx', k: 'fade', who: T.name, ms: 6000 }); tell(p, 'A companhia está incluída na suíte.'); return; }
  if (m.a === 'talk' && m.id === 'vl_tea' && (p.fl || 0) === 3) { if (!vlSuiteOwn(p) && !vlSuiteGuest(p) && !vlVisitOk(p, 'suite')) return; Net.toOne(p.id, { t: 'velmenu', k: 'tea', room: 'suíte', tea: VL_ROOM.tea, wine: VL_ROOM.wine }); return; }
  if (m.a === 'tea' && (p.fl || 0) === 3) { const w = m.w === 'wine' ? 'wine' : 'tea', cost = VL_ROOM[w]; if ((!vlSuiteOwn(p) && !vlSuiteGuest(p) && !vlVisitOk(p, 'suite')) || p.vlTeaT > now) return; if ((p.gold || 0) < cost) { tell(p, 'A bandeja custa ' + cost + ' de ouro.'); return; }
    p.gold -= cost; p.vlTeaT = now + 9000; const b = velB('velvet'), [mx, my] = localToWorld(b, 2.3, 6.6), id = 'vl_maidS';
    if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: 3, fb: vlBi(), hp: 100, maxHp: 100, downed: null, dead: false, dir: 5 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, 'Para a suíte, o melhor da adega. Com licença.'); if (S.players[p.id]) { if (w === 'tea') { p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 60); p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.1)); } else { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 30000; } p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, w === 'tea' ? 'A criada serve o chá de jasmim na sala da suíte.' : 'A criada serve o vinho de arroz na sala da suíte.'); sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); tell(p, 'Você toca a sineta. A criada já sobe com a bandeja (' + cost + ' de ouro).'); sendStat(p); return; }
  return next(p, m); }, 7520); }

// ---------------- CLIENTE ----------------
if (typeof BUFF_NAMES !== 'undefined') BUFF_NAMES.hypno = 'Hipnotizado (+12% de experiência, mais sorte)';
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_serpd = () => Object.assign(heroLook('mage', 'adept', '#1e5a32'), { armor: 'robe', body: tone('#1e5a32'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), trim: tone('#e2c060'), head: 'none', hair: tone('#0e0c0c'), hairStyle: 'long', skin: tone('#e0b890'), weapon: null, cape: false, capeTone: null, shield: null, barefoot: true });
  NPC_LOOKS.vl_crier = () => Object.assign(heroLook('archer', 'scout', '#8a1418'), { armor: 'vest', body: tone('#8a1418'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), legs: tone('#1a1414'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: tone('#1a1414'), weapon: null, quiver: false, shield: null });
  if (typeof FEM_KINDS !== 'undefined') FEM_KINDS.add('vl_serpd'); if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_serpd: 'mage', vl_crier: 'archer' }); }
/* a píton nos ombros da Jin Ling: um corpo de escamas verde e ouro que ondula em volta dela */
function vlDrawSerpent(ctx) { if (!G.npcs || !G.view) return; const e = G.npcs.vl_serp; if (!e || (G.me && (G.me.fl || 0) !== 0)) return; const p = iso(e.rx, e.ry), sx = p.sx + G.view.ox, sy = p.sy + G.view.oy - (e.z || 0) * FLOOR_PX - 26, t = performance.now() / 600;
  const pts = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 2.4 + t * 0.4, r = 7 + Math.sin(k * 0.5 + t) * 1.5; pts.push([sx + Math.cos(a) * r * 1.3, sy - 3 + Math.sin(a) * r * 0.45 + k * 0.35 + Math.sin(k * 0.7 + t * 2) * 1.2]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1e4a20'; ctx.lineWidth = 5.5; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
  ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.setLineDash([2, 3]); ctx.strokeStyle = '#d4b04a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
  const h = pts[pts.length - 1], hh = pts[pts.length - 2], ang = Math.atan2(h[1] - hh[1], h[0] - hh[0]); ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.fillStyle = '#2a5a2a'; ctx.beginPath(); ctx.ellipse(2, 0, 4.2, 2.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.arc(3.2, -1.2, 0.7, 0, 7); ctx.fill(); ctx.strokeStyle = '#c82020'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(8.5, 0.6); ctx.stroke(); ctx.restore(); }
/* luz verde no palco durante o número */
if (typeof luzMapDraw === 'function') { Nae.gancho('luzMapDraw', 'veludo.luzMapDraw-veludo2-2', function (next, ctx, vw, vh, day, now) { try { const e = G.npcs && G.npcs.vl_serp; if (e && G.view && G.me && !(G.me.fl || 0)) { const p = iso(e.rx, e.ry); G.lights.push({ x: p.sx + G.view.ox, y: p.sy + G.view.oy - 40, r: 90, rt: 3.5, c: '80,255,140', a: 0.85, flick: 0 }); } } catch (er) { } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 7510); }
function vlSuiteBox(m) { const d = $('tequip'); if (!d || !d.classList.contains('vel-panel')) return; let box = d.querySelector('.vel-suite'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-suite';
  const st = { livre: 'livre', seu: '<b>sua esta noite</b>', ocupado: 'já tem hóspede', lorde: 'de ' + (m.lord || 'um lorde') + ' esta noite' };
  box.innerHTML = '<div class="vel-sub">Suíte master (3º andar)</div><div class="est-cost">O andar inteiro: cama de lua (Bem descansado de 30 min), banheira de cobre, sala de estar, varanda para a rua e <b>companhia incluída</b>. Até ' + m.max + ' convidados. A cidade inteira fica sabendo. Agora: ' + st[m.st] + '.</div>' +
    (m.st === 'livre' ? '<input id="vl-sg" class="vel-in" maxlength="120" placeholder="Convidados (até ' + m.max + '): nomes separados por vírgula"><div class="tq-btns"><button class="est-btn" data-su>Alugar a suíte<small>' + m.price + ' de ouro, até o meio-dia</small></button></div>' : m.st === 'seu' ? '<input id="vl-sg" class="vel-in" maxlength="120" value="' + (m.guests || []).join(', ').replace(/"/g, '') + '"><div class="tq-btns"><button class="est-btn" data-sg>Atualizar convidados</button></div>' : '');
  d.appendChild(box); velBtn(d, '[data-su]', () => ({ a: 'suite', g: ($('vl-sg') || {}).value || '' })); velBtn(d, '[data-sg]', () => ({ a: 'sguests', g: ($('vl-sg') || {}).value || '' })); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2-3', function (next, m, now) { if (m.t === 'velsuite') { vlSuiteBox(m); return true; } return next(m, now); }, 7520); }
{ Nae.gancho('velNear', 'veludo.velNear-veludo2-3', function (next) { const T = next(); if (T) return T; const me = G.me; if (!me || me.downed || (me.fl || 0) !== 3) return null; const b = BUILDINGS[me.fb]; if (!b || b.deco !== 'velvet') return null; const [x, y] = localToWorld(b, 1.5, 6.5); return Math.hypot(x - me.x, y - me.y) < 1.4 ? { id: 'vl_tea', menu: 'tea', name: 'a sineta' } : null; }, 7520); }
if (typeof liftFloorName === 'function') { Nae.gancho('liftFloorName', 'veludo.liftFloorName-veludo2-2', function (next, b, f) { if (b.deco === 'velvet' && f === 3) return '3º andar — Suíte master'; return next(b, f); }, 7510); }
