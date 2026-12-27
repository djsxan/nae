// ============================================================
//  VILA DE PALAFITAS (v1.328, 13/12): o desembarque da Baía da Caveira, opção C da página "Desembarque na Baía da Caveira".
//  A passarela, o píer e as bases das lojas nascem em world.js (PALAF, arrPalafitas). Aqui ficam: o desenho das tábuas e das
//  estacas (chamado por terrain.js), o Bom Ganho atracado (só por fora), as três lojas sobre estacas (cordas, iscas e
//  amuletos), a torre de vigia, o portal, as lanternas e os vendedores.
// ============================================================

/* ---------- as tábuas: borda reta, com a água aparecendo embaixo ---------- */
const PALAF_COR = ['#8a6440', '#7d5937', '#956d47', '#735030', '#84603d'];
function palafTabua(g, p, x, y, i) { if (typeof baleTabua === 'function' && x >= BALE.x0 && BALE.tab.has(i)) return baleTabua(g, p, x, y, i);   /* v1.421: o convés da Viúva (js/duarte.js) */
  const P = (dx, dy) => [p.sx + (dx - dy) * 32, p.sy + (dx + dy) * 16], tem = (a, b) => PALAF.tab.has((y + b) * MAP_W + x + a), agua = (a, b) => WORLD.ground[(y + b) * MAP_W + x + a] === T.WATER;
  const poli = (pts, cor) => { g.fillStyle = cor; g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
  const estaca = (dx, dy, alt) => {
    const [sx, sy] = P(dx, dy), gr = g.createLinearGradient(sx - 3, 0, sx + 3, 0); gr.addColorStop(0, '#3a2818'); gr.addColorStop(0.45, '#6e4e30'); gr.addColorStop(1, '#2a1c10');
    g.fillStyle = gr; g.fillRect(sx - 3, sy + 3, 6, alt); { const lg = g.createLinearGradient(0, sy + alt - 13, 0, sy + alt + 3); lg.addColorStop(0, 'rgba(58,92,52,0)'); lg.addColorStop(0.45, 'rgba(52,84,46,0.75)'); lg.addColorStop(1, 'rgba(30,52,34,0.9)'); g.fillStyle = lg; g.fillRect(sx - 3.2, sy + alt - 13, 6.4, 16); }   /* lista 41 (3B): limo subindo pela estaca */ for (let k = 0; k < 7; k++) { const hx = hash2(sx * 7 + k, sy, 331), hy = hash2(sx + k, sy * 3, 332); g.fillStyle = hx > 0.5 ? 'rgba(226,220,204,0.9)' : 'rgba(184,176,158,0.85)'; g.beginPath(); g.arc(sx - 2.4 + hx * 4.8, sy + alt - 9 + hy * 9, 0.75 + hx * 0.55, 0, 7); g.fill(); }   /* cracas */ for (let k = 0; k < 3; k++) { const h = hash2(sx + k * 13, sy, 333); g.strokeStyle = 'rgba(70,110,60,0.8)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(sx - 2 + h * 4, sy + alt - 2); g.quadraticCurveTo(sx - 3 + h * 6, sy + alt + 3, sx - 1 + h * 3, sy + alt + 6); g.stroke(); }   /* algas */
    g.strokeStyle = 'rgba(214,232,232,0.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(sx, sy + 3 + alt, 6.5, 2.6, 0, 0, 7); g.stroke(); };
  const saia = (a, b, mar) => { const q = mar ? 9 : 4; poli([a, b, [b[0], b[1] + q], [a[0], a[1] + q]], '#4a3220'); poli([[a[0], a[1] + q * 0.45], [b[0], b[1] + q * 0.45], [b[0], b[1] + q], [a[0], a[1] + q]], 'rgba(16,9,4,0.45)'); };
  const sul = !tem(0, 1), leste = !tem(1, 0), L = P(-0.5, 0.5), B = P(0.5, 0.5), R = P(0.5, -0.5);
  if (sul && agua(0, 1)) { poli([L, B, [B[0], B[1] + 24], [L[0], L[1] + 24]], 'rgba(5,16,22,0.5)'); if (x % 2 === 0) estaca(-0.4, 0.46, 24); if (leste || !tem(1, 1)) estaca(0.42, 0.44, 24); }
  if (leste && agua(1, 0)) { poli([B, R, [R[0], R[1] + 24], [B[0], B[1] + 24]], 'rgba(5,16,22,0.42)'); if (y % 2 === 0) estaca(0.46, -0.4, 24); }
  if (sul) saia(L, B, agua(0, 1)); if (leste) saia(B, R, agua(1, 0));
  const aoX = WORLD.rdir[i] === 1, N = 5;   /* as tábuas atravessam o caminho */
  for (let k = 0; k < N; k++) {
    const a = -0.5 + k / N, b = a + 1 / N, id = aoX ? x * N + k : y * N + k, ao = aoX ? y : x, v = hash2(id, Math.floor(ao / 3), 871), c = PALAF_COR[Math.floor(v * 5)];
    const q = aoX ? [P(a, -0.5), P(b, -0.5), P(b, 0.5), P(a, 0.5)] : [P(-0.5, a), P(-0.5, b), P(0.5, b), P(0.5, a)];
    poli(q, c); poli(q, v > 0.5 ? `rgba(255,236,200,${((v - 0.5) * 0.16).toFixed(3)})` : `rgba(20,12,4,${((0.5 - v) * 0.3).toFixed(3)})`);
    const z = q[3], m = (t, u) => aoX ? P(a + u / N, t) : P(t, a + u / N), risco = (e, f, cor, l) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(f[0], f[1]); g.stroke(); };
    g.lineCap = 'butt'; risco(q[0], z, 'rgba(24,14,6,0.75)', 0.9); risco([q[0][0], q[0][1] + 1], [z[0], z[1] + 1], 'rgba(255,226,180,0.13)', 0.7);
    const vv = hash2(id, ao, 872); risco(m(-0.4 + vv * 0.3, 0.35), m(0.1 + vv * 0.35, 0.4), 'rgba(30,18,8,0.3)', 0.6);   /* veio da madeira */
    if (ao % 3 === 0) { risco(m(-0.5, 0), m(-0.5, 1), 'rgba(24,14,6,0.6)', 0.8); for (const u of [0.3, 0.7]) { const n = m(-0.42, u); g.fillStyle = '#2a2420'; g.fillRect(n[0] - 0.6, n[1] - 0.6, 1.3, 1.1); } } }   /* emenda e pregos */
  const neve = typeof NAT_EST !== 'undefined' ? NAT_EST.snow || 0 : 0; if (neve > 0) poli([P(-0.5, -0.5), R, B, L], `rgba(230,236,242,${(neve * (0.14 + vnoise(x / 3, y / 3, 881) * 0.2)).toFixed(3)})`);
  g.lineCap = 'round';
}

/* ---------- modelos ---------- */
if (typeof THREE !== 'undefined' && typeof smat === 'function' && typeof NATURE !== 'undefined') {
  const W1 = c => smat('wood', c || '#5a3e26', { bump: 1 }), PL = c => smat('oldplank', c || '#7a5a3a', { bump: 1.2 }), PANO = (c, b) => smat('cloth', c, { bump: b || 0.3, side: THREE.DoubleSide }), LISO = (c, r, m) => smat(null, c, { rough: r == null ? 0.7 : r, metal: m || 0 });
  const cx = (g, w, h, d, x, y, z, m) => { const q = mk(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); return q; };
  const cil = (g, r0, r1, h, x, y, z, m, n) => { const q = mk(new THREE.CylinderGeometry(r0, r1, h, n || 8), m); q.position.set(x, y, z); g.add(q); return q; };
  const bola = (g, r, x, y, z, m) => { const q = mk(new THREE.SphereGeometry(r, 10, 8), m); q.position.set(x, y, z); g.add(q); return q; };
  const liga = (g, a, b, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(q); return q; };

  /* o Bom Ganho: mercante de três mastros, velas recolhidas, popa com as janelas da cabine viradas para o mar (sul) */
  function mBomGanho(v) {
    const g = grp(), casco = smat('oldplank', v ? '#3a2c22' : '#5c3a24', { bump: 1.1, side: THREE.DoubleSide }), alto = smat('oldplank', v ? '#2e3a3e' : '#8a3a28', { bump: 0.9, side: THREE.DoubleSide }), ouro = LISO('#c8a050', 0.45, 0.35), conv = PL('#a07e54'), pau = W1('#6a4a2c'), esc = LISO('#1c1410', 0.9), corda = LISO('#b8a27a', 1), vela = PANO('#e6dcc0', 0.5), luz = LISO('#ffd88a', 0.3);
    const ZN = -6, ZS = 6, N = 30, boca = t => 2.5 * (t < 0.42 ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.42, 2.3))) : 1 - 0.2 * Math.pow((t - 0.42) / 0.58, 2));
    const borda = t => 1.35 + 0.75 * Math.pow(Math.max(0, 0.42 - t) / 0.42, 2) + 0.95 * Math.pow(Math.max(0, t - 0.5) / 0.5, 1.7);
    const faixa = (f0, f1, mat, y0, y1) => { const pos = [], uv = [], ix = [];
      for (const s of [-1, 1]) { const b0 = pos.length / 3; for (let k = 0; k <= N; k++) { const t = k / N, z = ZN + (ZS - ZN) * t, b = boca(t); for (const [f, yy] of [[f0, y0(t)], [f1, y1(t)]]) { pos.push(s * b * f, yy, z); uv.push(t * 5, yy * 0.6); } }
        for (let k = 0; k < N; k++) { const a = b0 + k * 2; if (s > 0) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G3.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G3.setIndex(ix); G3.computeVertexNormals(); g.add(mk(G3, mat)); };
    faixa(0.72, 0.9, casco, () => -0.35, () => 0.3); faixa(0.9, 1, casco, () => 0.3, t => borda(t) - 0.5); faixa(1, 0.97, alto, t => borda(t) - 0.5, t => borda(t));
    for (let k = 0; k < N; k++) { const t0 = k / N, t1 = (k + 1) / N, z0 = ZN + 12 * t0, z1 = ZN + 12 * t1;
      for (const s of [-1, 1]) { liga(g, [s * boca(t0) * 0.97, borda(t0), z0], [s * boca(t1) * 0.97, borda(t1), z1], 0.07, ouro); liga(g, [s * boca(t0), borda(t0) - 0.5, z0], [s * boca(t1), borda(t1) - 0.5, z1], 0.045, pau); }
      const tm = (t0 + t1) / 2, yb = tm > 0.74 ? borda(0.74) + 0.1 : tm < 0.17 ? 1.35 : 0.95; cx(g, boca(tm) * 1.9, 0.08, 12 / N + 0.02, 0, yb, (z0 + z1) / 2, conv); }   /* convés em três alturas */
    cx(g, 4, 0.85, 0.1, 0, 1.35, 2.88, PL('#6a4a30')); cx(g, 0.7, 0.75, 0.06, -0.9, 1.35, 2.8, W1('#3a2616')); cx(g, 0.5, 0.35, 0.06, 0.8, 1.45, 2.8, luz);   /* antepara da cabine */
    for (let k = 0; k < 5; k++) cx(g, 0.7, 0.09, 0.22, 1.35, 1.0 + k * 0.17, 2.35 + k * 0.1, conv);
    /* popa */
    const pw = boca(1) * 2, ph = borda(1); cx(g, pw * 0.98, ph + 0.1, 0.14, 0, ph / 2, 6.02, alto);
    for (const [y, e] of [[ph - 0.95, 1.04], [ph - 0.2, 1.04], [ph + 0.08, 1.06]]) cx(g, pw * e, 0.11, 0.24, 0, y, 6.1, ouro);
    for (const x of [-1.35, -0.68, 0, 0.68, 1.35]) { cx(g, 0.46, 0.5, 0.06, x, ph - 0.58, 6.12, luz); cx(g, 0.05, 0.5, 0.08, x, ph - 0.58, 6.14, esc); cx(g, 0.46, 0.04, 0.08, x, ph - 0.58, 6.14, esc); }
    cx(g, 0.16, ph * 0.75, 0.4, 0, ph * 0.28, 6.25, W1('#3a2818'));   /* leme */
    for (const x of [-1.7, 1.7]) { liga(g, [x, ph, 6], [x, ph + 0.5, 6.15], 0.04, ouro); cil(g, 0.13, 0.1, 0.3, x, ph + 0.62, 6.15, luz, 6); cil(g, 0.03, 0.16, 0.14, x, ph + 0.84, 6.15, ouro, 6); }
    for (const z of [-2.6, -1.2, 0.2, 1.6]) for (const s of [-1, 1]) { const b = boca((z + 6) / 12); cx(g, 0.07, 0.34, 0.42, s * b * 0.985, 0.62, z, esc); cx(g, 0.05, 0.34, 0.1, s * (b + 0.04), 0.86, z, LISO('#b04a2a')); }   /* portinholas */
    /* mastros, vergas com a vela recolhida e enxárcia */
    const mastro = (z, alt, vg) => { const y0 = 0.9, t = (z + 6) / 12, bx = boca(t) * 0.97, by = borda(t), ty = y0 + alt * 0.66; cil(g, 0.07, 0.16, alt, 0, y0 + alt / 2, z, pau, 10); cil(g, 0.42, 0.3, 0.16, 0, ty, z, pau, 10);
      for (const [f, l] of vg) { const y = y0 + alt * f, q = cil(g, 0.06, 0.06, l, 0, y, z + 0.14, pau); q.rotation.z = Math.PI / 2; for (let k = 0; k < 7; k++) { const r = bola(g, 0.17, -l * 0.43 + (k + 0.5) * l * 0.86 / 7, y - 0.17, z + 0.16, vela); r.scale.set(l / 7 / 0.34 * 1.04, 0.85 + (k % 2) * 0.12, 0.8); } }
      for (const s of [-1, 1]) { for (const dz of [-0.5, 0, 0.5]) liga(g, [s * bx, by, z + dz], [s * 0.1, ty, z], 0.018, corda); for (let k = 1; k < 8; k++) { const f = k / 9, x = s * (bx * (1 - f) + 0.1 * f), y = by + (ty - by) * f; liga(g, [x, y, z - 0.5 * (1 - f)], [x, y, z + 0.5 * (1 - f)], 0.013, corda); } } };
    mastro(-3.4, 6.6, [[0.5, 3.4], [0.82, 2.4]]); mastro(0, 7.6, [[0.48, 4], [0.8, 2.8]]); mastro(3.7, 5.6, [[0.62, 2.6]]);
    liga(g, [0, 1.9, -5.5], [0, 2.75, -6.9], 0.08, pau); liga(g, [0, 2.75, -6.9], [0, 5.6, -3.4], 0.016, corda); liga(g, [0, 7.3, -3.4], [0, 8.2, 0], 0.014, corda); liga(g, [0, 8.2, 0], [0, 6.2, 3.7], 0.014, corda);
    /* a bandeira negra da Capitã no mastro grande */
    { const geo = new THREE.PlaneGeometry(1.25, 0.8, 6, 1), a = geo.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin((a.getX(k) + 0.6) * 4) * 0.08); geo.computeVertexNormals(); const b = mk(geo, PANO(v === 2 ? '#5a1440' : '#141210')); b.position.set(0.66, 8.15, 0); g.add(b); }
    const os = LISO('#ece6d6'); if (v === 2) bola(g, 0.17, 0.66, 8.15, 0.07, ouro);   /* v 2 (v1.384): o mercante do Mercador do Mar leva um sol, sem caveira */ else bola(g, 0.15, 0.66, 8.2, 0.07, os); if (v !== 2) for (const r of [0.6, -0.6]) cx(g, 0.56, 0.06, 0.04, 0.66, 7.98, 0.1, os).rotation.z = r;
    /* carga no convés e escotilha */
    for (const [x, z, s] of [[-0.8, -1.5, 0.5], [-0.2, -1.7, 0.42], [0.9, 1.1, 0.5]]) cx(g, s, s, s, x, 1 + s / 2, z, W1('#8a6438')); for (const [x, z] of [[1.2, -1.8], [1.3, -1.3], [-1.3, 1.4]]) cil(g, 0.2, 0.18, 0.5, x, 1.25, z, W1('#6a4426'), 10);
    cx(g, 1.1, 0.1, 1.1, 0, 1.03, 1.6, W1('#4a3220')); for (let k = -2; k <= 2; k++) { cx(g, 1.1, 0.05, 0.05, 0, 1.1, 1.6 + k * 0.2, esc); cx(g, 0.05, 0.05, 1.1, k * 0.2, 1.1, 1.6, esc); }
    if (v) { g.rotation.y = Math.PI / 2; return grp(g); } return g; }

  /* bote a remo: casco de tábuas curvas, três bancos e dois remos */
  function mBotePalaf(v) {
    const b = grp(), N = 16, meia = t => 0.5 * Math.pow(Math.sin(Math.PI * (0.1 + t * 0.82)), 0.75), alt = t => 0.34 + 0.16 * Math.pow(Math.abs(t - 0.5) * 2, 2.4), cor = ['#4a6a7a', '#8a4a34', '#5a6a48'][v % 3], m = smat('oldplank', cor, { bump: 0.9, side: THREE.DoubleSide }), den = smat('oldplank', '#9a7850', { bump: 0.9, side: THREE.DoubleSide }), pau = W1('#6a4a2c');
    const lado = (f0, y0, f1, dy, mat, e) => { const pos = [], uv = [], ix = []; for (const s of [-1, 1]) { const b0 = pos.length / 3; for (let k = 0; k <= N; k++) { const t = k / N, z = -1.35 + 2.7 * t; pos.push(s * meia(t) * f0 * e, y0, z, s * meia(t) * f1 * e, alt(t) + dy, z); uv.push(t * 2, 0, t * 2, 0.3); } for (let k = 0; k < N; k++) { const a = b0 + k * 2; if (s > 0) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); b.add(mk(q, mat)); };
    lado(0.7, -0.1, 1, 0, m, 1); lado(0.7, 0.08, 1, 0, den, 0.94); for (let k = 0; k < N; k++) { const t = (k + 0.5) / N; cx(b, meia(t) * 1.45, 0.03, 2.7 / N + 0.01, 0, 0.09, -1.35 + 2.7 * t, den); for (const s of [-1, 1]) { const a = k / N, c = (k + 1) / N; liga(b, [s * meia(a), alt(a), -1.35 + 2.7 * a], [s * meia(c), alt(c), -1.35 + 2.7 * c], 0.03, pau); } }
    for (const z of [-0.75, 0, 0.7]) cx(b, meia((z + 1.35) / 2.7) * 1.8, 0.05, 0.24, 0, 0.28, z, pau); for (const s of [-1, 1]) { liga(b, [s * 0.22, 0.34, -0.9], [s * 0.3, 0.4, 0.95], 0.025, pau); cx(b, 0.12, 0.03, 0.34, s * 0.31, 0.4, 1.05, pau); } cx(b, 0.3, 0.2, 0.3, 0, 0.22, 0.34, W1('#8a6438'));
    cx(b, 0.08, 0.42, 0.08, 0, 0.36, -1.36, pau); b.rotation.y = [0.5, -0.9, 1.9][v % 3]; b.scale.setScalar(1.15); const g = grp(); g.add(b); return g; }

  /* prancha de embarque */
  function mPrancha() { const g = grp(), c = LISO('#b8a27a', 1), pau = W1('#5a3e26'); cx(g, 1.75, 0.07, 0.7, -0.1, 0.62, 0, PL('#8a6844')).rotation.z = -0.62;
    for (let k = 0; k < 6; k++) { const t = k / 5 - 0.5; cx(g, 0.06, 0.05, 0.7, -0.1 + t * 1.35, 0.67 - t * 0.96, 0, W1('#4a3220')); }
    for (const z of [-0.36, 0.36]) { for (const [x, y] of [[-0.75, 1.1], [0.55, 0.12]]) cil(g, 0.03, 0.03, 0.6, x, y + 0.3, z, pau, 5); liga(g, [-0.75, 1.65, z], [0.55, 0.67, z], 0.018, c); } return g; }

  /* loja sobre estacas: 4 casas de frente por 2 de fundo, aberta para a passarela */
  function mLojaPalaf(v) {
    const g = grp(), par = PL(['#e8b84a', '#5ea79e', '#d88a96'][v]), pau = W1('#4a3220'), tet = smat('thatch', ['#a88a52', '#9a8456', '#8f7a4c'][v], { bump: 1.6 }), corda = LISO('#c8ac78', 1), esc = LISO('#1c1612', 0.9), CORES = ['#3aa89a', '#c84a5a', '#e0b040', '#7a5ac8', '#4a8ad0', '#e8e0d0'];
    cx(g, 3.9, 0.08, 1.95, 0, 0.04, 0, PL('#9a7850')); cx(g, 3.8, 2.3, 0.1, 0, 1.2, -0.88, par); cx(g, 0.1, 2.2, 1.25, -1.85, 1.15, -0.28, par); cx(g, 0.1, 0.85, 1.25, 1.85, 0.45, -0.28, par);
    for (const x of [-1.85, 1.85]) { cil(g, 0.07, 0.08, 2.45, x, 1.2, 0.75, pau, 6); cil(g, 0.07, 0.08, 2.9, x, 1.45, -0.85, pau, 6); liga(g, [x, 2.42, 0.78], [x, 2.95, -0.9], 0.05, pau); }
    const t = cx(g, 4.5, 0.16, 2.4, 0, 2.7, -0.05, tet); t.rotation.x = 0.28;   /* 15/12: o telhado cobre a barraca toda (antes sobrava atrás e a frente ficava descoberta) */ cx(g, 4.0, 0.09, 0.09, 0, 2.42, 0.76, pau);
    for (let k = 0; k < 18; k++) cil(g, 0.02, 0.12, 0.34, -2.12 + k * 0.25, 2.27 + (k % 3) * 0.03, 1.1, tet, 4);
    cx(g, 3.0, 0.08, 0.5, 0.2, 0.88, 0.62, PL('#a8845a')); cx(g, 2.9, 0.8, 0.08, 0.2, 0.45, 0.78, par); for (const y of [1.25, 1.8]) cx(g, 3.4, 0.06, 0.32, 0, y, -0.68, pau);   /* balcão e prateleiras */
    const rolo = (x, y, z, r, d) => { for (let k = 0; k < 3; k++) { const q = mk(new THREE.TorusGeometry(r - k * 0.012, 0.045, 6, 14), corda); if (d) q.rotation.x = Math.PI / 2; q.position.set(x, y + (d ? k * 0.075 : 0), z + (d ? 0 : k * 0.06)); g.add(q); } };
    if (v === 0) {
      for (const [x, r] of [[-1.35, 0.26], [-0.6, 0.2], [0.15, 0.27], [0.85, 0.22], [1.45, 0.2]]) rolo(x, 2.36 - r, 0.74, r); for (const x of [-1.3, -0.7, -0.1, 0.5, 1.1]) rolo(x, 1.33, -0.62, 0.19, 1); for (const x of [-0.9, 0.1, 1.1]) rolo(x, 0.95, 0.6, 0.2, 1);
      for (const x of [-0.9, 0.2, 0.9]) cx(g, 0.26, 0.26, 0.2, x, 1.97, -0.66, W1('#9a7a4a')); }
    if (v === 1) {
      for (let k = 0; k < 9; k++) { const x = -1.5 + k * 0.36, s = 1 - (k % 3) * 0.12, m = LISO(['#9fb4bc', '#c88a6a', '#b8c0a8', '#8fa0b0', '#d0a880'][k % 5], 0.35, 0.25); liga(g, [x, 2.42, 0.78], [x, 2.1, 0.78], 0.01, esc); bola(g, 0.12 * s, x, 1.88, 0.78, m).scale.set(0.6, 1.9, 0.9); cil(g, 0.02, 0.1 * s, 0.16 * s, x, 1.88 - 0.27 * s, 0.78, m, 4); }
      for (const x of [-1.0, -0.3, 0.4, 1.1]) { cil(g, 0.2, 0.16, 0.24, x, 1.03, 0.62, W1('#6a5a40'), 10); for (let k = 0; k < 6; k++) bola(g, 0.06, x + Math.cos(k) * 0.1, 1.16, 0.62 + Math.sin(k) * 0.1, LISO(x < 0 ? '#b06a5a' : '#c8b890', 0.5)); }
      for (let k = 0; k < 6; k++) liga(g, [-1.3 + k * 0.5, 0.95, -0.5], [-1.18 + k * 0.5, 2.35, -0.78], 0.018, W1('#b8925a')); for (const x of [-1.2, 0, 1.2]) cil(g, 0.17, 0.14, 0.26, x, 1.42, -0.64, W1('#6a4a30'), 8); }
    if (v === 2) {
      for (let k = 0; k < 11; k++) { const x = -1.6 + k * 0.32, h = 0.45 + (k % 3) * 0.13; liga(g, [x, 2.42, 0.78], [x, 2.42 - h, 0.78], 0.01, corda); for (let j = 0; j < 3; j++) bola(g, 0.045, x, 2.26 - j * 0.11, 0.78, LISO(CORES[(k + j) % 6], 0.25)); const q = mk(k % 2 ? new THREE.OctahedronGeometry(0.1) : new THREE.TorusGeometry(0.08, 0.025, 6, 12), LISO(CORES[k % 6], 0.2, 0.3)); q.position.set(x, 2.36 - h, 0.78); g.add(q); }
      cx(g, 3.04, 0.03, 0.54, 0.2, 0.94, 0.62, PANO('#5a2a5a')); cx(g, 3.0, 0.4, 0.03, 0.2, 0.74, 0.84, PANO('#6a3468')); bola(g, 0.13, -0.8, 1.08, 0.6, LISO('#ece6d6')); for (const s of [-1, 1]) bola(g, 0.035, -0.8 + s * 0.05, 1.1, 0.72, esc); bola(g, 0.15, 0.4, 1.1, 0.6, LISO('#8ad0d8', 0.08, 0.2));
      for (const x of [-0.3, 1.0, 1.35]) { cil(g, 0.045, 0.05, 0.22, x, 1.06, 0.62, LISO('#e8e0c8'), 8); bola(g, 0.035, x, 1.21, 0.62, LISO('#ffc860', 0.2)); } for (let k = 0; k < 8; k++) cil(g, 0.02, 0.09, 0.2, -1.4 + k * 0.4, 1.38 + (k % 2) * 0.55, -0.62, LISO(CORES[k % 6], 0.35), 7); }
    /* placa pendurada com o desenho do que vende */
    liga(g, [1.85, 2.3, 0.75], [1.85, 2.3, 1.25], 0.03, pau); const pl = grp(), dsc = cil(pl, 0.32, 0.32, 0.06, 0, 0, 0, PL('#b08a58'), 18); dsc.rotation.x = Math.PI / 2;
    if (v === 0) { const q = mk(new THREE.TorusGeometry(0.16, 0.05, 6, 16), LISO('#5a3a1e')); q.position.z = 0.05; pl.add(q); }
    if (v === 1) { const m = LISO('#2f5f7a', 0.6); bola(pl, 0.15, -0.04, 0, 0.05, m).scale.set(1.3, 0.7, 0.3); const r = mk(new THREE.ConeGeometry(0.11, 0.16, 3), m); r.rotation.z = Math.PI / 2; r.scale.z = 0.3; r.position.set(0.2, 0, 0.05); pl.add(r); }
    if (v === 2) { const q = mk(new THREE.OctahedronGeometry(0.18), LISO('#6a2a6a', 0.6)); q.scale.z = 0.35; q.position.z = 0.05; pl.add(q); }
    pl.position.set(1.85, 1.88, 1.12); pl.rotation.y = 0.5; g.add(pl); return g; }

  /* torre de vigia: quatro pernas, plataforma, telhadinho, sino e escada */
  function mVigiaPalaf() {
    const g = grp(), pau = W1('#5a3e26'), H = 3.5; for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) liga(g, [x, 0, z], [x * 0.85, H + 1.75, z * 0.85], 0.075, pau);
    for (const a of [-1, 1]) { liga(g, [a * 0.8, 0.3, 0.8], [-a * 0.74, H - 0.5, 0.75], 0.045, pau); liga(g, [0.8, 0.3, a * 0.8], [0.75, H - 0.5, -a * 0.74], 0.045, pau); } cx(g, 2.0, 0.1, 2.0, 0, H, 0, PL('#8a6844'));
    for (const s of [-1, 1]) { cx(g, 1.9, 0.07, 0.07, 0, H + 0.62, s * 0.92, pau); cx(g, 0.07, 0.07, 1.9, s * 0.92, H + 0.62, 0, pau); for (const k of [-0.46, 0, 0.46]) { cil(g, 0.03, 0.03, 0.6, k, H + 0.32, s * 0.92, pau, 5); cil(g, 0.03, 0.03, 0.6, s * 0.92, H + 0.32, k, pau, 5); } }
    const t = mk(new THREE.ConeGeometry(1.65, 0.95, 4, 1), smat('thatch', '#a88a52', { bump: 1.6 })); t.rotation.y = Math.PI / 4; t.position.y = H + 2.15; g.add(t); bola(g, 0.15, 0, H + 1.45, 0, LISO('#c89a3a', 0.3, 0.6));
    for (const x of [-0.22, 0.22]) liga(g, [x, 0, 1.15], [x, H + 0.1, 0.95], 0.035, pau); for (let k = 1; k < 11; k++) cx(g, 0.46, 0.04, 0.04, 0, k * H / 11, 1.15 - 0.2 * k / 11, pau);
    const f = mk(new THREE.PlaneGeometry(0.7, 0.4), PANO('#a8302a')); f.position.set(0.36, H + 2.95, 0); g.add(f); cil(g, 0.02, 0.025, 0.8, 0, H + 2.8, 0, pau, 5); return g; }

  /* portal na entrada do píer: dois mastros, travessa, caveira, ossos e duas tochas */
  function mPortalPalaf() {
    const g = grp(), pau = W1('#4a3220'), os = LISO('#ece6d6'), esc = LISO('#1a1410', 1), corda = LISO('#c8ac78', 1);
    for (const s of [-1, 1]) { cil(g, 0.1, 0.13, 3.1, s * 1.75, 1.55, 0, pau, 8); const a = mk(new THREE.TorusGeometry(0.13, 0.035, 6, 12), corda); a.rotation.x = Math.PI / 2; a.position.set(s * 1.75, 2.62, 0); g.add(a); liga(g, [s * 1.75, 1.9, 0.1], [s * 1.75, 2.25, 0.35], 0.035, pau); cil(g, 0.01, 0.1, 0.28, s * 1.75, 2.42, 0.37, LISO('#ffb040', 0.2)); }
    cx(g, 4.2, 0.2, 0.16, 0, 2.8, 0, pau).rotation.z = 0.02; bola(g, 0.26, 0, 3.12, 0.05, os); cx(g, 0.28, 0.14, 0.2, 0, 2.9, 0.1, os); for (const s of [-1, 1]) { bola(g, 0.065, s * 0.1, 3.14, 0.27, esc); cil(g, 0.045, 0.045, 1.1, 0, 2.85, -0.04, os, 6).rotation.z = s * 1.05; }
    for (let k = 0; k < 7; k++) { const x = -1.35 + k * 0.45; if (Math.abs(x) < 0.3) continue; const f = mk(new THREE.PlaneGeometry(0.24, 0.42), PANO(k % 2 ? '#8a2a20' : '#1a1614')); f.position.set(x, 2.5, 0.03); g.add(f); } return g; }

  /* poste com lanterna, rede secando e placa de setas */
  function mLanternaPalaf() { const g = grp(), pau = W1('#4a3220'), fe = LISO('#2a2420', 0.6, 0.5); cil(g, 0.06, 0.08, 2.5, 0, 0.75, 0, pau, 7); liga(g, [0, 1.85, 0], [0.42, 1.95, 0], 0.035, pau); cx(g, 0.2, 0.28, 0.2, 0.42, 1.66, 0, LISO('#ffd98a', 0.2)); cil(g, 0.03, 0.16, 0.12, 0.42, 1.86, 0, fe, 4); cx(g, 0.24, 0.04, 0.24, 0.42, 1.51, 0, fe); return g; }
  /* lista 41 (Baía repaginada, 13B): cabeço de amarração no lugar do poste — tronco grosso com capa de ferro, corda enrolada; v0 com lanterna num gancho, v2 com a amarra descendo até o bote */
  function mCabeco(v) { const g = grp(), pau = W1('#4a3220'), fe = LISO('#2a2622', 0.55, 0.6), corda = LISO('#c2a676', 1), limo = smat(null, '#3a5a3a', { rough: 1 });
    cil(g, 0.17, 0.2, 0.78, 0, 0.39, 0, pau, 10); cil(g, 0.21, 0.21, 0.07, 0, 0.8, 0, fe, 10); cil(g, 0.13, 0.17, 0.1, 0, 0.88, 0, fe, 10); cil(g, 0.205, 0.215, 0.12, 0, 0.06, 0, limo, 10);
    for (let k = 0; k < 4; k++) { const q = mk(new THREE.TorusGeometry(0.21, 0.035, 6, 16), corda); q.rotation.x = Math.PI / 2; q.position.y = 0.45 + k * 0.06; g.add(q); }
    for (const a of [0.4, 2.1, 4.0]) { const q = mk(new THREE.SphereGeometry(0.03, 5, 4), LISO('#d8d0c0', 0.9)); q.position.set(Math.cos(a) * 0.19, 0.16 + (a % 1) * 0.12, Math.sin(a) * 0.19); g.add(q); }   /* cracas */
    /* v0: a lanterna no gancho é desenhada à parte, balançando (js/baia1.js) */
    if (v === 2) { const P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push([0.05, 0.6 - t * 1.0 + Math.sin(t * Math.PI) * -0.25, t * 2.6]); } for (let k = 0; k < 8; k++) liga(g, P[k], P[k + 1], 0.028, corda); }
    g.scale.y = 0.62;   /* 15/12: mais baixos (pedido do dono) */
    return g; }
  /* lista 41 (12C): escada de madeira descendo da rua para o calçadão, e o corrimão de corda (um esteio com a corda até o próximo, 1,6 ao sul) */
  function mEscadaPalaf() { const g = grp(), pau = W1('#4a3220'), deg = PL('#9a7850'), corda = LISO('#c2a676', 1);
    for (let k = 0; k < 4; k++) { cx(g, 3.0, 0.1 + (3 - k) * 0.09, 0.42, 0, (0.1 + (3 - k) * 0.09) / 2, -0.6 + k * 0.42, deg); cx(g, 3.0, 0.03, 0.06, 0, 0.1 + (3 - k) * 0.09 + 0.01, -0.81 + k * 0.42, W1('#3a2616')); }
    for (const x of [-1.5, 1.5]) { cil(g, 0.07, 0.08, 1.2, x, 0.6, -0.75, pau, 7); cil(g, 0.07, 0.08, 1.0, x, 0.5, 0.95, pau, 7); bola(g, 0.08, x, 1.22, -0.75, pau); const P = []; for (let k = 0; k <= 6; k++) { const t = k / 6; P.push([x, 1.05 - t * 0.2 - Math.sin(t * Math.PI) * 0.12, -0.75 + t * 1.7]); } for (let k = 0; k < 6; k++) liga(g, P[k], P[k + 1], 0.025, corda); }
    return g; }
  function mCorrPalaf() { const g = grp(), pau = W1('#4a3220'), corda = LISO('#c2a676', 1); cil(g, 0.055, 0.065, 1.0, 0, 0.5, 0, pau, 7); bola(g, 0.065, 0, 1.02, 0, pau); const P = []; for (let k = 0; k <= 6; k++) { const t = k / 6; P.push([0, 0.9 - Math.sin(t * Math.PI) * 0.16, t * 1.6]); } for (let k = 0; k < 6; k++) liga(g, P[k], P[k + 1], 0.022, corda); return g; }
  function mRedePalaf() { const g = grp(), pau = W1('#5a3e26'), c = LISO('#b8a888', 1); for (const x of [-0.95, 0.95]) cil(g, 0.05, 0.06, 1.7, x, 0.85, 0, pau, 6); liga(g, [-1, 1.6, 0], [1, 1.6, 0], 0.035, pau);
    for (let k = 0; k <= 12; k++) { const x = -0.9 + k * 0.15; liga(g, [x, 1.6, 0], [x + 0.05, 0.35 + Math.abs(Math.sin(k)) * 0.15, 0.08], 0.009, c); } for (let k = 0; k < 7; k++) liga(g, [-0.9, 1.45 - k * 0.16, 0.02], [0.92, 1.42 - k * 0.16, 0.04], 0.009, c); for (let k = 0; k < 5; k++) bola(g, 0.06, -0.8 + k * 0.4, 1.58, 0.06, LISO(k % 2 ? '#c8502a' : '#e8d8a0', 0.5)); return g; }
  function mSetasPalaf() { const g = grp(); cil(g, 0.06, 0.07, 2.2, 0, 1.1, 0, W1('#4a3220'), 7);
    for (const [y, a, c] of [[1.95, Math.PI / 2, '#a8302a'], [1.6, Math.PI, '#c8a040'], [1.25, 0, '#3a6a7a']]) { const f = new THREE.Shape(); f.moveTo(-0.1, -0.12); f.lineTo(0.62, -0.12); f.lineTo(0.82, 0); f.lineTo(0.62, 0.12); f.lineTo(-0.1, 0.12); f.lineTo(-0.1, -0.12); const q = mk(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), PL(c)); q.rotation.y = a; q.position.y = y; g.add(q); } return g; }
  Object.assign(NATURE, { bomganho: [mBomGanho, 1], plprancha: [mPrancha, 1], plloja: [mLojaPalaf, 1], plvigia: [mVigiaPalaf, 1], plportal: [mPortalPalaf, 1], pllant: [mLanternaPalaf, 1], plrede: [mRedePalaf, 1], plsetas: [mSetasPalaf, 1], plbote: [mBotePalaf, 1], plcabeco: [mCabeco, 1], plescada: [mEscadaPalaf, 1], plcorr: [mCorrPalaf, 1] });
}

/* ---------- as peças no lugar: [modelo, variação, x, y, profundidade, luz?] ---------- */
const PALAF_PECAS = (() => {
  if (typeof PALAF === 'undefined' || typeof MAP_W === 'undefined' || MAP_W < 768) return [];
  const L = [], K = PALAF, w = (x, y) => WORLD.ground[y * MAP_W + x] === T.WATER && WORLD.obj[y * MAP_W + x] !== O.PART, [nx, ny] = K.navio;
  L.push(['bomganho', 0, nx, ny, 613 + 691], ['plprancha', 0, 618.3, 692, 618 + 692 - 0.6]);
  K.lojas.forEach(([, x, y], v) => L.push(['plloja', v, x, y, x - 1.5 + y + 0.9, 2])); L.push(['plvigia', 0, K.torre[0], K.torre[1], 629 + 682]);
  L.push(['plportal', 0, 620, 679.6, 618.3 + 679.6], ['plsetas', 0, 622.4, 683.6, 622.4 + 683.4], ['plrede', 0, 627.5, 683.1, 626.5 + 683.1 - 0.5]);
  /* lista 38: as cordas da beira saíram, a pedido do dono */
  for (const [x, y, v] of [[602.62, 686.38, 0], [607, 686.38, 2], [611, 686.38, 1], [625, 686.38, 2], [629, 686.38, 2], [634.38, 686.38, 0], [618.62, 688, 1], [621.38, 691, 0], [621.38, 695.4, 1], [617.62, 699.38, 0], [624.38, 699.38, 0], [632.62, 680, 0]]   /* 15/12: na beira exata do deque (o tile vai de -0,5 a +0,5) */) L.push(['plcabeco', v, x, y, x + y + 0.3, v === 0 ? 3 : 0]);   /* lista 41: os postes viraram cabeços de amarração (13B) */
  L.push(['plescada', 0, 620, 673.2, 620 + 673.2 + 0.4]); for (let y = 674.4; y < 679.5; y += 1.6) for (const x of [618.55, 621.45]) L.push(['plcorr', 0, x, y, x + y + 0.2]);   /* lista 41 (12C): escada e corrimão de corda do calçadão */
  for (const [v, x, y] of [[0, 625.4, 689.6], [1, 629.2, 688.9], [2, 606.8, 689.4]]) L.push(['plbote', v, x, y, x + y]); L.push(['bomganho', 1, K.vizinho[0], K.vizinho[1], K.vizinho[0] - 6 + K.vizinho[1] + 2]);
  return L; })();
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'palafitas.pecas', function (next, items, ox, oy) {
  next(items, ox, oy); const me = G.me; if (!me || !PALAF_PECAS.length || (me.fl || 0) < 0 || Math.abs(me.rx - 618) > 60 || Math.abs(me.ry - 688) > 60) return;
  const day = typeof dayInfo === 'function' ? dayInfo() : {}, pn = performance.now();
  for (const [mod, v, x, y, d, luz] of PALAF_PECAS) { const s = natureSprite(mod, v); if (!s) continue; const p = iso(x, y), bob = mod === 'plbote' ? Math.sin(pn / 800 + x) * 1.3 : 0;
    items.push({ d, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy + bob, spr: s });
    if (luz && (day.night || day.dusk > 0.3)) G.lights.push(luz === 3 ? { x: p.sx + ox + 10, y: p.sy + oy - 44, r: 54, c: '255,205,120', a: 1, flick: 1 } : luz === 2 ? { x: p.sx + ox - 8, y: p.sy + oy - 34, r: 88, c: '255,190,110', a: 0.9, flick: 1 } : { x: p.sx + ox + 13, y: p.sy + oy - 62, r: 58, c: '255,205,120', a: 1, flick: 1 }); } }, 35901);

/* a chegada: a câmera abre mostrando o navio e a vila e desliza até perto do herói (mexer no zoom cancela). Chamada por
   js/game.js antes do desenho. v1.414: nunca salta. Antes ela lia o FPS geral, que na largada ainda é o da tela de
   carregamento (0 a 29): achava que o computador era lento e pulava de uma vez para o zoom normal em todo primeiro login.
   Agora mede os próprios quadros; com o computador lento, ou se o jogador já saiu andando, só desliza antes e mais depressa. */
const PLCH = { longe: 0.72, espera: 1.4, dura: 2.8, lento: 0.045 };
function plChegada() { if (G._plZ === 2 || !G.started || !G.me) return; const V = G.trav, pn = performance.now(), carrega = !!document.getElementById('prebake');
  if (G.zoomUser || G.dialog) { G._plZ = 2; return; }
  if (!G._plZ) { if (V && (V.s !== 1 || V.off || (V.sub && V.sub[0]))) { G._plZ = 2; SCALE = G.baseScale; return; } if (!V || Math.hypot(G.me.rx - PALAF.inicio[0], G.me.ry - PALAF.inicio[1]) > 1.5) return;
    if (carrega) { SCALE = Math.max(1.4, G.baseScale * PLCH.longe); return; }   /* já abre afastado, por trás da tela de carregamento */ G._plZ = 1; G._plC = { t: pn, n: 0, soma: 0, u: 0, espera: PLCH.espera }; }
  const C = G._plC, dt = Math.min(0.1, (pn - C.t) / 1000); C.t = pn; C.n++; if (C.n > 3) C.soma += dt; const lento = C.n > 12 && C.soma / (C.n - 3) > PLCH.lento;
  if (C.espera > 0) { C.espera -= dt; if (lento || G.me.walking) C.espera = 0; } else C.u = Math.min(1, C.u + dt / (lento ? PLCH.dura / 2 : PLCH.dura));
  const k = C.u, e = k * k * (3 - 2 * k), longe = Math.max(1.4, G.baseScale * PLCH.longe); SCALE = longe + (G.baseScale - longe) * e; if (k >= 1) G._plZ = 2; }

/* ---------- os vendedores e o vigia ---------- */
const PALAF_NPCS = [
  { id: 'pl_corda', name: 'Anastácio Nó-Cego, o Cordoeiro', kind: 'pl_corda', at: [603.5, 685.1], stock: ['rope', 'vara'] },
  { id: 'pl_isca', name: 'Filó das Iscas', kind: 'pl_isca', at: [613.9, 685.1], stock: ['isca', 'vara', 'sardinha'] },
  { id: 'pl_amul', name: 'Vó Concha, a dos Amuletos', kind: 'pl_amul', at: [623.4, 683.1], stock: ['am_vida', 'am_folego', 'am_mana'] },
  { id: 'pl_vigia', name: 'Cosme Luneta, o Vigia do Píer', kind: 'pl_vigia', at: [630.6, 683.3] }];
if (typeof CV_TALK !== 'undefined') Object.assign(CV_TALK, {
  pl_corda: ['Nó que eu dou, nem eu desato.', 'Corda boa segura navio, rede e prisioneiro. Nessa ordem.', 'O Bom Ganho está amarrado com corda minha. Não vai a lugar nenhum.'],
  pl_isca: ['Peixe da Baía só morde isca fresca. Com a minha, a espera é curta.', 'Jogue a linha daqui mesmo, do píer. A garoupa gosta da sombra das estacas.', 'Não cheire. Use.'],
  pl_amul: ['O mar leva quem não tem nada no pescoço.', 'Urso para o corpo, cervo para o fôlego, coruja para a cabeça. Escolha o que lhe falta.', 'Você veio no porão do Bom Ganho, não foi? Então já tem sorte. Só falta o amuleto.'],
  pl_vigia: ['Acabou de chegar? O Oren está no píer, perto da prancha do Bom Ganho. Fale com ele primeiro.', 'A carenagem é logo ali, no fim da passarela. A Rua da Baía é passando o portal da caveira.', 'Nenhuma vela da Coroa hoje. Nem ontem.'] });
if (typeof LOOT !== 'undefined') LOOT.isca = { name: 'Isca Fresca', price: 3, icon: '🪱', color: '#b86a5a', desc: 'Com uma isca na mochila, a pescaria demora quase a metade e o peixe não escapa. Gasta uma por vez.' };
/* a isca: cada pescaria gasta uma, espera 45% menos e o peixe não escapa */
if (typeof hdPesca === 'function' && typeof S !== 'undefined') { const _pePL = hdPesca; hdPesca = function (p) { const antes = p.hdPesca, r = _pePL.apply(this, arguments), F = p.hdPesca;
  if (F && F !== antes && p.inv && p.inv.isca > 0) { p.inv.isca--; if (p.inv.isca <= 0) delete p.inv.isca; const ms = Math.round((F.fim - now_()) * 0.55); F.fim = now_() + ms; F.isca = 1; near(p.x, p.y, { t: 'hdfish', id: p.id, x: F.ax + 0.5, y: F.ay + 0.5, ms }); sendStat(p); } return r; }; }
if (typeof hdPescaTick === 'function' && typeof S !== 'undefined') { const _ptPL = hdPescaTick; hdPescaTick = function (p, now) { const F = p.hdPesca; if (!F || !F.isca || now < F.fim) return _ptPL.apply(this, arguments);
  const mr = Math.random; let n = 0; Math.random = () => n++ ? mr() : 0.15 + mr() * 0.85; try { return _ptPL.apply(this, arguments); } finally { Math.random = mr; } }; }   /* só o primeiro sorteio é o da fuga */
if (typeof CV_NPCS !== 'undefined' && typeof NPCS !== 'undefined' && PALAF_PECAS.length) for (const d of PALAF_NPCS) { if (NPCS.some(q => q.id === d.id)) continue; CV_NPCS.push(d);
  const def = { id: d.id, name: d.name, kind: d.kind, x: d.at[0], y: d.at[1] }; NPCS.push(def); if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  const look = (cls, sk, c1, c2, x) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, x);
  Object.assign(NPC_LOOKS, {
    pl_corda: look('knight', 'iron', '#6a5a3a', '#c8ac78', { armor: 'leather', hair: tone('#8a8078'), beard: tone('#a8a098'), skin: tone('#a87a58'), head: 'none', pirHat: 'bandana', pirTone: '#3a5a4a' }),
    pl_isca: look('archer', 'scout~f', '#3a6a7a', '#e8dcc0', { armor: 'vest', hairStyle: 'braid', hair: tone('#8a3a1a'), skin: tone('#d8a880'), head: 'none', pirHat: 'bandana', pirTone: '#c8a040' }),
    pl_amul: look('mage', 'adept~f', '#5a2a5a', '#c8a040', { armor: 'robe', hairStyle: 'long', hair: tone('#dcdcdc'), skin: tone('#8a6048'), head: 'hood', headTone: tone('#3a1a3a') }),
    pl_vigia: look('archer', 'scout', '#2a3a4a', '#a8302a', { armor: 'vest', hair: tone('#2a1a10'), beard: tone('#2a1a10'), skin: tone('#b88a68'), head: 'none', pirHat: 'tricorn', pirTone: '#1e2a34' }) });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { pl_corda: 'knight', pl_isca: 'archer', pl_amul: 'mage', pl_vigia: 'archer' }); if (typeof FEM_KINDS !== 'undefined') for (const k of ['pl_isca', 'pl_amul']) FEM_KINDS.add(k); }
if (typeof NPC_DIALOG !== 'undefined') {
  const talk = ['Conversar', { a: 'cvtalk' }], buy = k => LOOT[k] ? [LOOT[k].icon + ' ' + LOOT[k].name + ' — ' + LOOT[k].price + ' ouro', { a: 'cvbuy', item: k }] : null;
  const fala = { pl_corda: 'Corda, cabo e cordel! O que vai amarrar hoje?', pl_isca: 'Isca fresquinha! Pescou, pagou.', pl_amul: 'Chegue perto, filho do mar. Deixe eu ver o que lhe falta.', pl_vigia: 'Eu vejo a barra inteira daqui. E vi você chegar.' };
  for (const d of PALAF_NPCS) NPC_DIALOG[d.kind] = { greet: fala[d.kind], opts: (d.stock || []).map(buy).filter(Boolean).concat([talk]) }; }
