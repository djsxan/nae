// ============================================================
//  NATUREZA NOVA (repaginada da natureza, etapa 2: árvores)
//  Ligada para todos desde a v1.265 (aprovada com fotos em 07/12);
//  ?natureza=antiga volta às árvores antigas neste navegador e
//  ?natureza=nova religa. Troca os modelos de árvore comum, pinheiro
//  e coqueiro por versões com forma legível vista de cima: copa em
//  tufos grandes com normais de bolha (topo claro, miolo escuro),
//  cor por vértice (sombra embaixo e por dentro), tom diferente de
//  árvore para árvore, em tons naturais.
// ============================================================
const NAT_NOVA = (() => { try { const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('natureza') : null; if (q === 'antiga') localStorage.setItem('naeNaturezaAntiga', '1'); else if (q === 'nova') localStorage.removeItem('naeNaturezaAntiga'); return localStorage.getItem('naeNaturezaAntiga') !== '1'; } catch (e) { return true; } })();

/* textura de folhagem: um cacho de folhas médias (não 90 folhinhas), quase branco para a cor vir do material e dos vértices */
let _natLeaf = null, _natNeedle = null, _natFrond = null;
function natLeafTex() {
  if (_natLeaf) return _natLeaf;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(911);
  for (let i = 0; i < 26; i++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 92, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d * 0.9;
    const l = 22 + R() * 14, w = l * (0.42 + R() * 0.12), ang = a + Math.PI / 2 + (R() - 0.5) * 1.2, v = 0.72 + R() * 0.28;
    x.save(); x.translate(px, py); x.rotate(ang);
    const g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, `rgb(${Math.round(v * 200)},${Math.round(v * 215)},${Math.round(v * 185)})`); g.addColorStop(0.5, `rgb(${Math.round(v * 250)},${Math.round(v * 255)},${Math.round(v * 235)})`); g.addColorStop(1, `rgb(${Math.round(v * 175)},${Math.round(v * 190)},${Math.round(v * 165)})`);
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -l); x.bezierCurveTo(w, -l * 0.45, w * 0.8, l * 0.5, 0, l); x.bezierCurveTo(-w * 0.8, l * 0.5, -w, -l * 0.45, 0, -l); x.fill();
    x.strokeStyle = 'rgba(40,50,30,0.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -l * 0.9); x.lineTo(0, l * 0.95); x.stroke();
    x.restore();
  }
  _natLeaf = new THREE.CanvasTexture(c); _natLeaf.encoding = THREE.sRGBEncoding; return _natLeaf;
}
/* textura do galho de pinheiro: leque de raminhos com agulhas, borda irregular */
function natNeedleTex() {
  if (_natNeedle) return _natNeedle;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(912); x.lineCap = 'round';
  for (let b = 0; b < 7; b++) {
    const a = -Math.PI / 2 + (b - 3) * 0.26 + (R() - 0.5) * 0.12, L = 150 + R() * 80, x0 = 128, y0 = 250;
    const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
    x.strokeStyle = '#6a5a44'; x.lineWidth = 3; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    for (let i = 0; i < 70; i++) {
      const t = 0.15 + R() * 0.85, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, side = R() < 0.5 ? -1 : 1, nl = (14 + R() * 12) * (1.1 - t * 0.5), na = a + side * (0.9 + R() * 0.4), v = 0.65 + R() * 0.35;
      x.strokeStyle = `rgb(${Math.round(v * 215)},${Math.round(v * 240)},${Math.round(v * 220)})`; x.lineWidth = 2 + R() * 1.5;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(na) * nl, py + Math.sin(na) * nl); x.stroke();
    }
  }
  _natNeedle = new THREE.CanvasTexture(c); _natNeedle.encoding = THREE.sRGBEncoding; return _natNeedle;
}

const _natMats = new Map();
function natLeafMat(map, rough) { const k = map.uuid + rough; if (!_natMats.has(k)) _natMats.set(k, new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, vertexColors: true, roughness: rough, metalness: 0, side: THREE.FrontSide })); return _natMats.get(k); }
/* cartões de folha com normal e cor próprias por vértice */
function natCards(cards) {
  const pos = [], nor = [], col = [], uv = [], idx = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  cards.forEach((cd, k) => {
    e.set(cd.rx, cd.ry, cd.rz); q.setFromEuler(e); const s = cd.s / 2;
    for (const [a, b, u, w] of [[-s, -s, 0, 0], [s, -s, 1, 0], [s, s, 1, 1], [-s, s, 0, 1]]) { v.set(a, b, 0).applyQuaternion(q); pos.push(cd.x + v.x, cd.y + v.y, cd.z + v.z); nor.push(cd.nx, cd.ny, cd.nz); { const f = w > 0 ? 1 : (cd.grad || 1); col.push(cd.c.r * f, cd.c.g * f, cd.c.b * f); } uv.push(u, w); }
    const o = k * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 2, o + 1, o, o + 3, o + 2);   /* as duas faces com a mesma normal de bolha: o verso não fica escuro */
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
/* um tufo: cartões na casca de um elipsoide, normal de bolha (lê como massa redonda iluminada), mais escuro embaixo e por dentro.
   o = { cx, cy, cz, rx, ry, n, size, base (THREE.Color linear), tc: centro da árvore {x,z} } */
function natTuft(R, o, out) {
  const tmp = new THREE.Color();
  for (let i = 0; i < o.n; i++) {
    const a = R() * Math.PI * 2, el = Math.acos(1 - R() * 1.85), shell = i < o.n * 0.8 ? 0.82 + R() * 0.22 : 0.35 + R() * 0.4;   /* 80% na casca, 20% enchendo o miolo */
    const sx = Math.sin(el) * Math.cos(a), sy = Math.cos(el), sz = Math.sin(el) * Math.sin(a);
    const x = o.cx + sx * o.rx * shell, y = o.cy + sy * o.ry * shell, z = o.cz + sz * o.rx * shell;
    let nx = sx, ny = sy * 1.15 + 0.25, nz = sz; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const hd = Math.hypot(x - o.tc.x, z - o.tc.z) / (o.reach || 1.2);
    const lum = Math.min(1.1, (0.36 + 0.62 * (sy * 0.5 + 0.5)) * (shell < 0.8 ? 0.6 : 1) * (0.85 + 0.25 * Math.min(1, hd)));
    tmp.copy(o.base).multiplyScalar(lum); tmp.offsetHSL((R() - 0.5) * 0.02, 0, (R() - 0.5) * 0.03);
    out.push({ x, y, z, nx, ny, nz, c: tmp.clone(), grad: 0.7, s: o.size * (0.8 + R() * 0.45), rx: (R() - 0.5) * 1.2 - sy * 0.6, ry: -a + Math.PI / 2 + (R() - 0.5) * 0.8, rz: R() * 6.28 });
  }
}
const NAT_LEAF = { 0: ['#5e7a38', '#677f3c', '#56723a', '#6c8444'], 1: ['#5f8038', '#6a883e', '#587a36', '#71904a'], 2: ['#a8742c', '#b88a34', '#9a5a26', '#c49a42'], 3: ['#4a6638', '#52703c', '#445e34', '#587440'] };
function natBase(R, tint) { const pal = NAT_LEAF[tint] || NAT_LEAF[0], c = new THREE.Color(pal[Math.floor(R() * pal.length)]); c.offsetHSL((R() - 0.5) * 0.025, (R() - 0.5) * 0.08, (R() - 0.5) * 0.05); return c.convertSRGBToLinear(); }

/* árvore comum (copa de campo): tronco que se abre em 3–4 galhos, copa em 4–6 tufos grandes */
function mTreeNat(v, tint) {
  const R = rng(5101 + v * 31 + tint * 7), bark = smat('bark', '#5e4a36', { bump: 2 }), g = grp();
  const top = V3((R() - 0.5) * 0.2, 1.05 + R() * 0.15, (R() - 0.5) * 0.2);
  g.add(limb(V3(0, -0.05, 0), top, 0.16, 0.11, bark, 9));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + R(); g.add(limb(V3(0, 0.16, 0), V3(Math.cos(a) * 0.26, -0.02, Math.sin(a) * 0.26), 0.07, 0.025, bark, 6)); }
  const base = natBase(R, tint), cards = [], tc = { x: top.x, z: top.z };
  const nT = 4 + Math.floor(R() * 3), tufts = [{ cx: top.x, cy: 2.0 + R() * 0.15, cz: top.z, rx: 0.62, ry: 0.5 }];
  for (let k = 0; k < nT; k++) { const a = k / nT * Math.PI * 2 + R() * 0.9, d = 0.48 + R() * 0.22; tufts.push({ cx: top.x + Math.cos(a) * d, cy: 1.5 + R() * 0.45, cz: top.z + Math.sin(a) * d, rx: 0.42 + R() * 0.14, ry: 0.34 + R() * 0.1 }); }
  for (const t of tufts) {
    if (t.cx !== top.x) g.add(limb(V3(top.x, top.y - 0.05, top.z), V3(top.x + (t.cx - top.x) * 0.75, t.cy - 0.2, top.z + (t.cz - top.z) * 0.75), 0.06, 0.03, bark, 6));
    if (NAT_BARE) { natTwigs(g, R, t, bark, top); if (NAT_SECO) natTuft(R, Object.assign({ n: Math.round(t.rx * 26), size: 0.4, base: natCol(R, NAT_SECO_PAL), tc, reach: 1.05 }, t), cards); continue; }   /* v1.272: inverno, galhos nus (ou com folhas secas) */
    natTuft(R, Object.assign({ n: Math.round(t.rx * 150), size: 0.5, base, tc, reach: 1.1 }, t), cards);
    const core = jitter(new THREE.IcosahedronGeometry(1, 1), 0.2, Math.floor(R() * 1e6)).scale(t.rx * 0.7, t.ry * 0.65, t.rx * 0.7).translate(t.cx, t.cy - 0.03, t.cz);
    g.add(mk(core, smat(null, '#' + base.clone().convertLinearToSRGB().multiplyScalar(0.58).getHexString(), { rough: 1 })));
  }
  if (cards.length) { const m = mk(natCards(cards), natLeafMat(natLeafTex(), 0.85)); m.receiveShadow = false; g.add(m); }
  if (tint === 0 && v === 1 && !NAT_BARE) for (let k = 0; k < 12; k++) { const t = tufts[k % tufts.length], a = R() * 6.28; g.add(mk(new THREE.SphereGeometry(0.035, 6, 5).translate(t.cx + Math.cos(a) * t.rx * 0.9, t.cy + (R() - 0.3) * t.ry, t.cz + Math.sin(a) * t.rx * 0.9), smat(null, '#9a2a1e', { rough: 0.4 }))); }
  return g;
}

/* pinheiro: camadas de leque caídas, topo mais claro, pontas escuras, altura variada */
function mPineNat(v) {
  const R = rng(5201 + v * 17), bark = smat('bark', '#4e3a2a', { bump: 2 }), H = 2.7 + R() * 0.9;
  const g = grp(limb(V3(0, -0.05, 0), V3(0, H * 0.42, 0), 0.11, 0.05, bark, 8));
  const base = new THREE.Color(['#3a6034', '#41683a', '#365a32'][v % 3]).offsetHSL((R() - 0.5) * 0.02, 0, (R() - 0.5) * 0.04).convertSRGBToLinear(), tmp = new THREE.Color();
  const layers = 5 + Math.floor(R() * 2), H0 = 0.45, cards = [];
  for (let l = 0; l < layers; l++) {
    const t = l / layers, y = H0 + t * (H - H0 - 0.35), rad = (1 - t) * (0.8 + R() * 0.1) + 0.12, n = Math.round(10 + rad * 26);
    if (t < 0.55) g.add(mk(jitter(new THREE.ConeGeometry(rad * 0.55, 0.3, 9, 1, true), 0.05, 400 + l + v * 9).translate(0, y - 0.08, 0), smat(null, '#' + base.clone().convertLinearToSRGB().multiplyScalar(0.45).getHexString(), { rough: 1 })));
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + R() * 0.35, r0 = rad * (0.25 + R() * 0.15), sz = rad * 0.95 + 0.16, droop = 0.6 + R() * 0.25;
      const cx = Math.cos(a) * (r0 + sz * 0.45), cz = Math.sin(a) * (r0 + sz * 0.45), cy = y + 0.12 - sz * droop * 0.45 + R() * 0.06;
      let nx = Math.cos(a) * 0.6, ny = 1.4, nz = Math.sin(a) * 0.6; const nl = Math.hypot(nx, ny, nz);
      const lum = (0.62 + 0.5 * t) * (0.85 + R() * 0.3);
      tmp.copy(base).multiplyScalar(lum);
      cards.push({ x: cx, y: cy, z: cz, nx: nx / nl, ny: ny / nl, nz: nz / nl, c: tmp.clone(), s: sz, rx: -Math.PI / 2 + droop, ry: -a - Math.PI / 2, rz: 0, grad: 0.28 });
    }
  }
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, hh = H - 0.35 + (k % 3) * 0.12; tmp.copy(base).multiplyScalar(1.05); cards.push({ x: Math.cos(a) * 0.06, y: hh, z: Math.sin(a) * 0.06, nx: Math.cos(a) * 0.5, ny: 1, nz: Math.sin(a) * 0.5, c: tmp.clone(), s: 0.42 - (k % 3) * 0.08, rx: -0.15, ry: -a - Math.PI / 2, rz: 0, grad: 0.5 }); }
  /* pontas escuras: o cartão já escurece na borda pela textura; reforço com um anel mais escuro no fim de cada camada */
  { const m = mk(natCards(cards), natLeafMat(natNeedleTex(), 0.9)); m.receiveShadow = false; g.add(m); }
  return g;
}

/* coqueiro: tronco curvo em anéis, folhas com nervura curva e folíolos finos que caem nas pontas */
function mPalmNat(v) {
  v = v | 0; const R = rng(5301 + v * 13), g = grp(), bark = smat('bark', '#7a6450', { bump: 1.6 }), ring = smat('bark', '#5e4a38', { bump: 1.6 });
  const lean = [0.22, -0.16, 0.1, -0.06][v % 4] + (R() - 0.5) * 0.08, segs = 14, hgt = 3.2 + R() * 0.7; let x = 0, y = 0;
  for (let k = 0; k < segs; k++) { const t = k / segs, r = 0.13 - t * 0.045, dy = hgt / segs, dx = lean * (0.2 + t * 1.6) * dy; const c = mk(new THREE.CylinderGeometry(r * 0.9, r, dy * 1.02, 9), k % 2 ? ring : bark); c.position.set(x + dx / 2, y + dy / 2, 0); c.rotation.z = -Math.atan2(dx, dy); g.add(c);
    const rr = mk(new THREE.TorusGeometry(r * 0.98, 0.012, 4, 10), ring); rr.position.set(x + dx, y + dy, 0); rr.rotation.set(Math.PI / 2, 0, -Math.atan2(dx, dy)); g.add(rr); x += dx; y += dy; }
  const crownP = V3(x, y, 0), pos = [], col = [], nor = [], idx = [], c0 = new THREE.Color('#4c6c2c').convertSRGBToLinear(), c1 = new THREE.Color('#3a5626').convertSRGBToLinear(), cc = new THREE.Color();
  let vi = 0;
  const quad = (p0, p1, p2, p3, ca, cb, nrm) => { for (const [p, c] of [[p0, ca], [p1, ca], [p2, cb], [p3, cb]]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); nor.push(nrm.x, nrm.y, nrm.z); } idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3, vi, vi + 2, vi + 1, vi, vi + 3, vi + 2); vi += 4; };
  const nF = 13 + Math.floor(R() * 3);
  for (let f = 0; f < nF; f++) {
    const a = f / nF * Math.PI * 2 + R() * 0.3, L = 1.35 + R() * 0.45, up = 0.2 + R() * 0.3 - (f % 3) * 0.1, dir = V3(Math.cos(a), 0, Math.sin(a)), side = V3(-dir.z, 0, dir.x);
    const spine = []; const N = 16; for (let q = 0; q <= N; q++) { const t = q / N; spine.push(V3(crownP.x + dir.x * t * L, crownP.y + up * t * 1.6 - t * t * (1.55 + R() * 0.1), crownP.z + dir.z * t * L)); }
    const fc = new THREE.Color().copy(c0).lerp(c1, R() * 0.6);
    for (let q = 1; q < N; q++) {
      const t = q / N, p = spine[q], len = 0.48 * Math.sin(Math.min(1, t * 1.15) * Math.PI) + 0.06, w = 0.075 * (1 - t * 0.55);
      for (const s of [-1, 1]) {
        const tip = V3(p.x + side.x * s * len * 0.9 + dir.x * len * 0.35, p.y - len * (0.45 + t * 0.4), p.z + side.z * s * len * 0.9 + dir.z * len * 0.35);
        const b0 = V3(p.x - dir.x * w, p.y, p.z - dir.z * w), b1 = V3(p.x + dir.x * w, p.y, p.z + dir.z * w);
        const t0 = V3(tip.x - dir.x * w * 0.3, tip.y, tip.z - dir.z * w * 0.3), t1 = V3(tip.x + dir.x * w * 0.3, tip.y, tip.z + dir.z * w * 0.3);
        cc.copy(fc).multiplyScalar(0.5 + 0.22 * (1 - t)); const ct = cc.clone().multiplyScalar(0.6);
        quad(b0, b1, t1, t0, cc.clone(), ct, V3(side.x * s * 0.4, 0.9, side.z * s * 0.4).normalize());
      }
    }
    for (let q = 0; q < N; q++) { const p0 = spine[q], p1 = spine[q + 1], w = 0.018; quad(V3(p0.x - side.x * w, p0.y + 0.01, p0.z - side.z * w), V3(p0.x + side.x * w, p0.y + 0.01, p0.z + side.z * w), V3(p1.x + side.x * w, p1.y + 0.01, p1.z + side.z * w), V3(p1.x - side.x * w, p1.y + 0.01, p1.z - side.z * w), new THREE.Color('#6a7a3a').convertSRGBToLinear(), new THREE.Color('#5a6a34').convertSRGBToLinear(), V3(0, 1, 0)); }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); fg.setIndex(idx);
  g.add(mk(fg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: THREE.FrontSide })));
  const coco = smat(null, '#5a4226', { rough: 0.7 }); for (let k = 0; k < 3 + (v % 2); k++) { const a = k * 2.1 + R(); g.add(mk(new THREE.SphereGeometry(0.075, 8, 6).translate(crownP.x + Math.cos(a) * 0.1, crownP.y - 0.1, crownP.z + Math.sin(a) * 0.1), coco)); }
  return g;
}

/* ---------- etapa 3: samambaia nova (a antiga, de cartões com dois lados, virava rabisco escuro no chão) ---------- */
function mFernNat(v) {
  v = v | 0; const R = rng(5701 + v * 17), g = grp(), pos = [], col = [], nor = [], idx = [], cc = new THREE.Color();
  const base = new THREE.Color(({ autumn: ['#a87a30', '#8a7e34', '#b08434'], winter: ['#7a5a34', '#86643a', '#6e5030'], spring: ['#58843a', '#608c3e', '#527c36'] }[natEst()] || ['#41692b', '#476f2e', '#3d6330'])[v % 3]).convertSRGBToLinear();   /* v1.437: a samambaia amarela e seca de verdade (antes era um filtro cinza) */
  let vi = 0;
  const quad = (p0, p1, p2, p3, ca, cb, nrm) => { for (const [p, c] of [[p0, ca], [p1, ca], [p2, cb], [p3, cb]]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); nor.push(nrm.x, nrm.y, nrm.z); } idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3, vi, vi + 2, vi + 1, vi, vi + 3, vi + 2); vi += 4; };
  const nF = 9 + Math.floor(R() * 4);
  for (let f = 0; f < nF; f++) {
    const a = f / nF * Math.PI * 2 + R() * 0.5, L = 0.3 + R() * 0.16, rise = 0.2 + R() * 0.1, dir = V3(Math.cos(a), 0, Math.sin(a)), side = V3(-dir.z, 0, dir.x), N = 12, sp = [];
    for (let q = 0; q <= N; q++) { const t = q / N; sp.push(V3(dir.x * t * L, rise * Math.sin(t * Math.PI * 0.75) - t * t * 0.12, dir.z * t * L)); }
    const fc = new THREE.Color().copy(base).multiplyScalar(0.85 + R() * 0.3);
    for (let q = 1; q < N; q++) {
      const t = q / N, p = sp[q], len = 0.1 * Math.sin(Math.min(1, t * 1.1) * Math.PI) + 0.018, w = 0.016 * (1 - t * 0.5);
      for (const sd of [-1, 1]) {
        const tip = V3(p.x + side.x * sd * len + dir.x * len * 0.45, p.y - len * 0.35, p.z + side.z * sd * len + dir.z * len * 0.45);
        const b0 = V3(p.x - dir.x * w, p.y, p.z - dir.z * w), b1 = V3(p.x + dir.x * w, p.y, p.z + dir.z * w);
        const t0 = V3(tip.x - dir.x * w * 0.25, tip.y, tip.z - dir.z * w * 0.25), t1 = V3(tip.x + dir.x * w * 0.25, tip.y, tip.z + dir.z * w * 0.25);
        cc.copy(fc).multiplyScalar(0.5 + 0.35 * t); const ct = cc.clone().multiplyScalar(1.08);
        quad(b0, b1, t1, t0, cc.clone(), ct, V3(side.x * sd * 0.55, 0.8, side.z * sd * 0.55).normalize());
      }
    }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); fg.setIndex(idx);
  const m = mk(fg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.FrontSide })); m.receiveShadow = false; g.add(m);
  return g;
}

/* arbusto e arbusto de frutas no estilo das copas novas (o antigo era granulado e escuro) */
function natBushTufts(R) { const t = [{ cx: 0, cy: 0.3, cz: 0, rx: 0.34, ry: 0.27 }]; const n = 3 + Math.floor(R() * 2); for (let k = 0; k < n; k++) { const a = k / n * 6.28 + R() * 0.8, d = 0.2 + R() * 0.08; t.push({ cx: Math.cos(a) * d, cy: 0.2 + R() * 0.06, cz: Math.sin(a) * d, rx: 0.25 + R() * 0.05, ry: 0.19 + R() * 0.04 }); } return t; }
function mBushNat(v) {
  v = v | 0; const R = rng(5801 + v * 19), g = grp(), base = natBase(R, v === 1 ? 3 : 1).multiplyScalar(0.95);
  natCrown(g, R, natBushTufts(R), base, { tc: { x: 0, z: 0 }, dens: 260, size: 0.17, reach: 1.0 });
  if (v === 2 && !NAT_BARE) for (let k = 0; k < 14; k++) { const a = R() * 6.28; g.add(mk(new THREE.SphereGeometry(0.03, 6, 5).translate(Math.cos(a) * 0.33, 0.18 + R() * 0.25, Math.sin(a) * 0.33), smat(null, '#6a1a3a', { rough: 0.35 }))); }
  return g;
}
function mBerryNat(v) {
  v = v | 0; const R = rng(5901 + v * 7), g = grp(), base = natBase(R, 1).multiplyScalar(0.9);
  natCrown(g, R, natBushTufts(R), base, { tc: { x: 0, z: 0 }, dens: 260, size: 0.17, reach: 1.0 });
  const berry = smat(null, v ? '#2a2a7a' : '#b81828', { rough: 0.3 });
  if (!NAT_BARE) for (let k = 0; k < 24; k++) { const a = R() * 6.28, el = R() * 1.1; g.add(mk(new THREE.SphereGeometry(0.028, 7, 5).translate(Math.cos(a) * 0.36 * Math.cos(el - 0.3), 0.16 + Math.sin(el) * 0.24, Math.sin(a) * 0.36 * Math.cos(el - 0.3)), berry)); }
  return g;
}

/* ---------- espécies novas (etapa 2, segunda parte) ---------- */
const NAT_SP = {
  flor: ['#c98e9c', '#d6a2ae', '#c29aa2'],
  bordo: ['#94462e', '#a0522f', '#86402c', '#a8603a'],
  castanha: ['#6a8a3a', '#74923e', '#628236', '#7e9a48'],
  cipreste: ['#344e30', '#3a5634', '#30482c'],
  velho: ['#56703a', '#5e783e', '#4e6836']
};
function natCol(R, pal) { const c = new THREE.Color(pal[Math.floor(R() * pal.length)]); c.offsetHSL((R() - 0.5) * 0.02, (R() - 0.5) * 0.06, (R() - 0.5) * 0.05); return c.convertSRGBToLinear(); }
function natCrown(g, R, tufts, base, opt) {
  if (NAT_BARE && !opt.ever) { const bk = smat('bark', '#4a3e34', { bump: 1.5 }), cs = []; for (const t of tufts) { natTwigs(g, R, t, bk, opt.tc); if (NAT_SECO) natTuft(R, Object.assign({ n: Math.round(t.rx * (opt.dens || 150) * 0.18), size: (opt.size || 0.5) * 0.8, tc: opt.tc, reach: opt.reach || 1.1 }, t, { base: natCol(R, NAT_SECO_PAL) }), cs); }
    if (cs.length) { const m = mk(natCards(cs), natLeafMat(natLeafTex(), 0.85)); m.receiveShadow = false; g.add(m); } return; }   /* v1.272: inverno, só os galhos (cipreste fica verde) */
  const cards = [], tc = opt.tc;
  for (const t of tufts) {
    natTuft(R, Object.assign({ n: Math.round(t.rx * (opt.dens || 150)), size: opt.size || 0.5, tc, reach: opt.reach || 1.1 }, t, { base: t.base || base }), cards);
    if (!opt.noCore) { const core = jitter(new THREE.IcosahedronGeometry(1, 1), 0.2, Math.floor(R() * 1e6)).scale(t.rx * 0.7, t.ry * 0.65, t.rx * 0.7).translate(t.cx, t.cy - 0.03, t.cz); g.add(mk(core, smat(null, '#' + (t.base || base).clone().convertLinearToSRGB().multiplyScalar(0.5).getHexString(), { rough: 1 }), false)); }
  }
  const m = mk(natCards(cards), natLeafMat(natLeafTex(), 0.85)); m.receiveShadow = false; g.add(m);
}
/* árvore florida: copa baixa e larga, rosa-claro com um pouco de verde, pétalas no chão */
function mFlorNat(v) {
  const R = rng(6101 + v * 29), bark = smat('bark', '#4e3e34', { bump: 2 }), g = grp();
  const top = V3((R() - 0.5) * 0.3, 0.9 + R() * 0.1, (R() - 0.5) * 0.3);
  g.add(limb(V3(0, -0.05, 0), V3(top.x * 0.5, 0.5, top.z * 0.5), 0.13, 0.1, bark, 8)); g.add(limb(V3(top.x * 0.5, 0.5, top.z * 0.5), top, 0.1, 0.07, bark, 7));
  const base = natCol(R, NAT_SP.flor).multiplyScalar(0.92), green = natCol(R, NAT_LEAF[1]), tufts = [{ cx: top.x, cy: 1.65, cz: top.z, rx: 0.6, ry: 0.4 }];
  const nT = 5 + Math.floor(R() * 2); for (let k = 0; k < nT; k++) { const a = k / nT * 6.28 + R() * 0.8, d = 0.55 + R() * 0.25; tufts.push({ cx: top.x + Math.cos(a) * d, cy: 1.25 + R() * 0.35, cz: top.z + Math.sin(a) * d, rx: 0.42 + R() * 0.12, ry: 0.28 + R() * 0.08, base: k % 3 === 2 ? green : null }); g.add(limb(top, V3(top.x + Math.cos(a) * d * 0.8, 1.15 + R() * 0.2, top.z + Math.sin(a) * d * 0.8), 0.06, 0.025, bark, 6)); }
  natCrown(g, R, tufts, base, { tc: top, dens: 160 });
  const pet = []; if (!NAT_BARE) for (let k = 0; k < 22; k++) { const a = R() * 6.28, d = 0.25 + R() * 0.75, c = base.clone().multiplyScalar(0.75 + R() * 0.15); pet.push({ x: Math.cos(a) * d, y: 0.01, z: Math.sin(a) * d, nx: 0, ny: 1, nz: 0, c, s: 0.12 + R() * 0.08, rx: -Math.PI / 2, ry: 0, rz: R() * 6.28 }); }
  { const m = mk(natCards(pet), natLeafMat(natLeafTex(), 0.9), false); m.receiveShadow = false; g.add(m); }
  return g;
}
/* bordo: copa em camadas horizontais, folhagem vermelho-ferrugem, tronco escuro que se abre cedo */
function mBordoNat(v) {
  const R = rng(6201 + v * 23), bark = smat('bark', '#3e3430', { bump: 2 }), g = grp(), base = natCol(R, NAT_SP.bordo), tufts = [], top = V3(0, 0.75, 0);
  g.add(limb(V3(0, -0.05, 0), top, 0.12, 0.09, bark, 8));
  const lv = [[1.05, 0.95, 6], [1.55, 0.7, 5], [2.0, 0.42, 3]];
  lv.forEach(([y, r, n], li) => { for (let k = 0; k < n; k++) { const a = k / n * 6.28 + R() * 0.9 + li, d = r * (0.6 + R() * 0.3); tufts.push({ cx: Math.cos(a) * d, cy: y + (R() - 0.5) * 0.12, cz: Math.sin(a) * d, rx: 0.38 + R() * 0.1, ry: 0.2 + R() * 0.05 }); if (li < 2) g.add(limb(top, V3(Math.cos(a) * d * 0.8, y - 0.1, Math.sin(a) * d * 0.8), 0.05, 0.02, bark, 6)); } });
  natCrown(g, R, tufts, base, { tc: { x: 0, z: 0 }, dens: 170, size: 0.42 });
  return g;
}
/* carvalho velho: tronco grosso e torto com musgo, copa baixa e muito larga, cipós pendurados */
function mVelhoNat(v) {
  const R = rng(6301 + v * 19), bark = smat('bark', '#4a4232', { bump: 2.4 }), moss = smat('bark', '#4a5a36', { bump: 1.6 }), g = grp(), base = natCol(R, NAT_SP.velho);
  const p0 = V3(0, -0.05, 0), p1 = V3(0.12 * (R() - 0.5), 0.45, 0.1), p2 = V3((R() - 0.5) * 0.3, 1.05, (R() - 0.5) * 0.2);
  g.add(limb(p0, p1, 0.3, 0.24, bark, 10)); g.add(limb(p1, p2, 0.24, 0.17, bark, 9));
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + R(); g.add(limb(V3(0, 0.1, 0), V3(Math.cos(a) * 0.45, -0.04, Math.sin(a) * 0.45), 0.12, 0.04, bark, 6)); }
  const tufts = [{ cx: p2.x, cy: 2.0, cz: p2.z, rx: 0.7, ry: 0.4 }], nT = 6 + Math.floor(R() * 2), ends = [];
  for (let k = 0; k < nT; k++) { const a = k / nT * 6.28 + R() * 0.6, d = 0.85 + R() * 0.35, e = V3(p2.x + Math.cos(a) * d, 1.5 + R() * 0.35, p2.z + Math.sin(a) * d); ends.push(e); tufts.push({ cx: e.x, cy: e.y + 0.1, cz: e.z, rx: 0.48 + R() * 0.14, ry: 0.3 + R() * 0.08 }); const mid = V3((p2.x + e.x) / 2, e.y - 0.25 + R() * 0.1, (p2.z + e.z) / 2); g.add(limb(p2, mid, 0.11, 0.07, k % 2 ? moss : bark, 7)); g.add(limb(mid, e, 0.07, 0.035, bark, 6)); }
  natCrown(g, R, tufts, base, { tc: p2, dens: 140, reach: 1.5 });
  const vine = smat(null, '#3e5a2c', { rough: 1 }), vc = []; for (const e of ends) for (let q = 0; q < 1 + (R() < 0.4 ? 1 : 0); q++) { const x = e.x + (R() - 0.5) * 0.4, z = e.z + (R() - 0.5) * 0.4, L = 0.5 + R() * 0.6, y0 = e.y - 0.05; g.add(mk(new THREE.CylinderGeometry(0.007, 0.004, L, 4).translate(x, y0 - L / 2, z), vine, false)); for (let j = 0; j < 6; j++) vc.push({ x: x + (R() - 0.5) * 0.05, y: y0 - L * (j + 0.5) / 6, z, nx: 0, ny: 0.3, nz: 1, c: base.clone().multiplyScalar(0.6), s: 0.12, rx: 0, ry: R() * 6.28, rz: R() * 6.28 }); }
  { const m = mk(natCards(vc), natLeafMat(natLeafTex(), 0.9), false); m.receiveShadow = false; g.add(m); }
  return g;
}
/* cipreste: coluna estreita e alta em chama, verde-escuro, ponta fina */
function mCiprNat(v) {
  const R = rng(6401 + v * 17), bark = smat('bark', '#4a3a2c', { bump: 1.6 }), g = grp(), base = natCol(R, NAT_SP.cipreste), H = 3.6 + R() * 0.9;
  g.add(limb(V3(0, -0.05, 0), V3(0, 0.5, 0), 0.08, 0.06, bark, 7));
  const tufts = [], n = 7; for (let k = 0; k < n; k++) { const t = k / (n - 1), y = 0.6 + t * (H - 0.9), r = 0.4 * Math.sin(Math.PI * (0.18 + t * 0.82)) * (1 - t * 0.35) + 0.06; tufts.push({ cx: (R() - 0.5) * 0.06, cy: y, cz: (R() - 0.5) * 0.06, rx: r, ry: 0.32 }); }
  natCrown(g, R, tufts, base, { tc: { x: 0, z: 0 }, dens: 260, size: 0.32, reach: 0.4, ever: true });
  return g;
}
/* castanheiro: tronco reto e grosso, copa alta, larga e redonda, verde-amarelado */
function mCastNat(v) {
  const R = rng(6501 + v * 13), bark = smat('bark', '#56463a', { bump: 2.2 }), g = grp(), base = natCol(R, NAT_SP.castanha), top = V3((R() - 0.5) * 0.15, 1.25, (R() - 0.5) * 0.15);
  g.add(limb(V3(0, -0.05, 0), top, 0.2, 0.14, bark, 9));
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + R(); g.add(limb(V3(0, 0.12, 0), V3(Math.cos(a) * 0.32, -0.03, Math.sin(a) * 0.32), 0.09, 0.03, bark, 6)); }
  const tufts = [{ cx: top.x, cy: 2.55, cz: top.z, rx: 0.7, ry: 0.5 }], nT = 6;
  for (let k = 0; k < nT; k++) { const a = k / nT * 6.28 + R() * 0.7, d = 0.6 + R() * 0.2, hy = 1.85 + R() * 0.45; tufts.push({ cx: top.x + Math.cos(a) * d, cy: hy, cz: top.z + Math.sin(a) * d, rx: 0.5 + R() * 0.12, ry: 0.4 + R() * 0.08 }); g.add(limb(top, V3(top.x + Math.cos(a) * d * 0.75, hy - 0.2, top.z + Math.sin(a) * d * 0.75), 0.08, 0.04, bark, 6)); }
  natCrown(g, R, tufts, base, { tc: top, dens: 150, size: 0.52 });
  if (v === 1 && !NAT_BARE) { const ou = smat(null, '#9aa04a', { rough: 0.8 }); for (let k = 0; k < 14; k++) { const t = tufts[1 + k % nT], a = R() * 6.28; g.add(mk(new THREE.IcosahedronGeometry(0.05, 0).translate(t.cx + Math.cos(a) * t.rx * 0.9, t.cy - t.ry * 0.3, t.cz + Math.sin(a) * t.rx * 0.9), ou, false)); } }
  return g;
}

/* onde cada espécie nasce (aprovado 07/12): troca só o desenho da árvore comum, sorteado pela posição, por região */
function natEspecie(z, x, y) {
  if (!NAT_NOVA || typeof Z === 'undefined') return null;
  const h = hash2(x, y, 6611);
  if (z === Z.FIELDS) return h < 0.15 ? 'flor' : h < 0.25 ? 'cast' : null;
  if (z === Z.OLD) return h < 0.12 ? 'bordo' : null;
  if (z === Z.OLIVE) return h < 0.25 ? 'cipr' : null;
  if (z === Z.CORK) return h < 0.2 ? 'cast' : null;
  if (z === Z.FOREST) return h < 0.08 ? 'bordo' : null;
  return null;
}
/* v1.267: nos Olivais, cerca de 1 em 5 oliveiras vira cipreste (só o desenho; o biscate da colheita pula essas) */
function natCipreste(x, y) { return NAT_NOVA && typeof Z !== 'undefined' && WORLD.zone[y * MAP_W + x] === Z.OLIVE && hash2(x, y, 6612) < 0.2; }

/* ---- v1.272 (natureza, etapa 6): folhagem e chão por estação. Primavera verde-clara e florida, verão como sempre, outono
   dourado (cada árvore um tom, alguns bordos vermelhos), inverno misto: a maioria das árvores de folha larga fica nua e
   algumas guardam folhas secas marrons (pinheiro e cipreste ficam verdes); o chão fica todo coberto de neve e quem anda
   deixa pegadas. A troca é gradual: nos 2 últimos dias de cada estação (4 passos) as cores vão mudando, as árvores vão
   perdendo as folhas e a neve chega ou derrete. window.estOff volta ao jeito antigo (filtro de cor);
   window.natEstForce = 'autumn' etc. fixa a estação e window.natTrForce (0–1) fixa a passagem (fotos). ---- */
let NAT_BARE = false, NAT_SECO = false, NAT_EST_K = null;
const NAT_EST = { k: 'summer', nk: 'autumn', tr: 0, snow: 0, bare: 0 };
const NAT_EST_BASE = { L: JSON.parse(JSON.stringify(NAT_LEAF)), S: JSON.parse(JSON.stringify(NAT_SP)) };
const NAT_SECO_PAL = ['#6a4a2a', '#76522e', '#5e4226', '#7e5a34', '#6e4c2c'];
const NAT_EST_PAL = {
  spring: { L: { 0: ['#6e9040', '#78983f', '#668a3c', '#80a04a'], 1: ['#709442', '#7c9e46', '#688c3e', '#86a850'], 3: ['#587a3c', '#62823f', '#527438', '#6a8c44'] }, S: { castanha: ['#7c9e44', '#88a84c', '#749642'], velho: ['#68863f', '#708e44', '#607e3c'] } },
  autumn: { L: { 0: ['#c8962e', '#d4a436', '#b8862a', '#c09a3a'], 1: ['#c8902e', '#d09a34', '#b87a2a', '#c4a040'], 2: ['#b8742a', '#c4862e', '#a8662a', '#c8962e'], 3: ['#9a8a34', '#b08e30', '#8a8238', '#c09a36'] },
    S: { bordo: ['#b8482a', '#c4582c', '#a83c24', '#c86a2e'], castanha: ['#c09a34', '#b08a2e', '#d0a83c'], velho: ['#a07c30', '#ac8834', '#8e7434'], flor: ['#b08a40', '#a87e3a', '#c09a4a'] } }
};
const NAT_EST_NEXT = { spring: 'summer', summer: 'autumn', autumn: 'winter', winter: 'spring' };
function natEst() { if (window.estOff || !NAT_NOVA) return 'summer'; return window.natEstForce || (typeof seasonNow === 'function' ? seasonNow().k : 'summer'); }
function natEstTr() { if (window.estOff || !NAT_NOVA) return 0; if (window.natEstForce) return +window.natTrForce || 0;
  if (typeof gameNow !== 'function' || typeof ESTATE_DAY_MS === 'undefined') return 0; const d = (gameNow() / ESTATE_DAY_MS) % 7; return Math.floor(clamp((d - 5) / 2, 0, 0.999) * 4) / 4; }
/* paleta de uma estação (o inverno usa a da primavera: só aparece nas árvores que já brotaram no fim dele) */
function natEstPal(k, part, key) { const P = NAT_EST_PAL[k === 'winter' ? 'spring' : k] || {}; return ((P[part] || {})[key] || NAT_EST_BASE[part][key]); }
function natMixHex(a, b, f) { if (f <= 0) return a; const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, f).getHexString(); }
function natSnowAmt() { return NAT_EST.snow; }
function natSeasonCheck() { const k = natEst(), tr = natEstTr(), key = k + '|' + tr; if (key === NAT_EST_K) return; NAT_EST_K = key;
  const nk = NAT_EST_NEXT[k]; Object.assign(NAT_EST, { k, nk, tr, snow: k === 'winter' ? 1 - tr : k === 'autumn' ? tr * 0.8 : 0, bare: k === 'winter' ? 1 - tr : k === 'autumn' ? tr : 0 });
  const mixP = (part, key) => { const a = natEstPal(k, part, key), b = nk === 'winter' ? NAT_SECO_PAL : natEstPal(nk, part, key); return a.map((c, i) => natMixHex(c, b[i % b.length], tr)); };   /* no fim do outono as folhas vão secando */
  for (const t in NAT_EST_BASE.L) NAT_LEAF[t] = mixP('L', t); for (const s in NAT_EST_BASE.S) NAT_SP[s] = s === 'cipreste' ? NAT_EST_BASE.S[s].slice() : mixP('S', s);   /* v1.437: o cipreste não seca no outono */
  if (typeof SC3 !== 'undefined') for (const sk of [...SC3.keys()]) if (/^tr\||^bu\||^nt\|(flor|bordo|velho|cipr|cast|birch|willow|oak|berry|fern|n2v?_\w+)\||^gr\|/.test(sk)) { const s0 = SC3.get(sk); if (s0 && NAT_STALE.size < 300) NAT_STALE.set(sk, s0); SC3.delete(sk); if (s0 && typeof S3 !== 'undefined') { const ar = s0.c.width * s0.c.height; if (S3.pin && S3.pin.has(sk)) { S3.pin.delete(sk); S3.pinPx = Math.max(0, (S3.pinPx || 0) - ar); } else S3.px = Math.max(0, (S3.px || 0) - ar); } }   /* a conta da memória de imagens tem que descer junto */ }
/* enquanto a árvore da estação nova não fica pronta, continua aparecendo a da estação anterior (nada de piscar o desenho pintado) */
const NAT_STALE = new Map();
if (typeof scen3 === 'function') { const _s3 = scen3; scen3 = function (key, make) { const r = _s3(key, make); if (NAT_STALE.size) { if (r) NAT_STALE.delete(key); else if (r == null && NAT_STALE.has(key) && !SC3.has(key)) return NAT_STALE.get(key); } return r; }; }
/* cada modelo (espécie, variante, tom) decide se está com folha, nu ou com folha seca (inverno misto: ~1 em 3 guarda folhas secas) */
function natHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10007) / 10007; }
function natTreeMode(kind, v, tint) { if (NAT_EST.bare <= 0) return 'leaf'; const id = kind + '|' + v + '|' + (tint || 0); if (natHash(id) >= NAT_EST.bare) return 'leaf';
  return kind !== 'birch' && kind !== 'willow' && natHash('seco|' + id) < 0.34 ? 'seco' : 'bare'; }
/* galhos finos de uma copa sem folhas */
function natTwigs(g, R, t, bark, tc) { const c0 = V3(tc ? t.cx * 0.6 + tc.x * 0.4 : t.cx, t.cy - t.ry * 0.5, tc ? t.cz * 0.6 + tc.z * 0.4 : t.cz), n = 6 + Math.floor(R() * 3);
  for (let k = 0; k < n; k++) { const a = R() * 6.28, e = V3(t.cx + Math.cos(a) * t.rx * (0.6 + R() * 0.5), t.cy + (R() - 0.2) * t.ry * 1.1, t.cz + Math.sin(a) * t.rx * (0.6 + R() * 0.5)); g.add(limb(c0, e, 0.013, 0.004, bark, 4));
    const m = V3((c0.x + e.x) / 2, (c0.y + e.y) / 2, (c0.z + e.z) / 2), b = R() * 6.28; g.add(limb(m, V3(m.x + Math.cos(b) * t.rx * 0.35, m.y + t.ry * (0.2 + R() * 0.4), m.z + Math.sin(b) * t.rx * 0.35), 0.006, 0.002, bark, 3)); } }
/* bétula, salgueiro e carvalho (modelos antigos): ficam nus no inverno (o carvalho pode guardar folhas secas) e mudam de cor nas outras estações */
if (typeof NATURE !== 'undefined' && typeof crown === 'function') { let natOld = 0; const _cr = crown, _lc = leafCards;
  crown = function (R, cx, cy, cz, rx, ry, n, size, leafM, core) { if (!natOld) return _cr.apply(this, arguments);
    if (NAT_BARE) { const g = grp(); natTwigs(g, R, { cx, cy, cz, rx, ry }, natOld === 2 ? smat(null, '#d8d2c4', { rough: 0.7 }) : smat('bark', '#4a3e34', { bump: 1.5 }), null);
      if (NAT_SECO) g.add(_cr(R, cx, cy, cz, rx * 0.85, ry * 0.85, Math.max(4, Math.round(n * 0.18)), size, smat(null, NAT_SECO_PAL[Math.floor(R() * NAT_SECO_PAL.length)], { leafMap: leafTex(), rough: 0.85 }), null)); return g; }
    if (natOld !== 3 && (NAT_EST.k !== 'summer' || NAT_EST.tr > 0)) { const pal = NAT_LEAF[natOld === 2 ? 1 : 0] || NAT_LEAF[0]; return _cr(R, cx, cy, cz, rx, ry, n, size, smat(null, pal[Math.floor(R() * pal.length)], { leafMap: leafTex(), rough: 0.85, side: leafM && leafM.side }), core); }
    return _cr.apply(this, arguments); };
  leafCards = function () { return natOld && NAT_BARE ? new THREE.BufferGeometry() : _lc.apply(this, arguments); };
  for (const [k, w] of [['birch', 2], ['willow', 3], ['oak', 1]]) if (NATURE[k]) { const f = NATURE[k][0]; NATURE[k] = [function () { natOld = w; try { return f.apply(this, arguments); } finally { natOld = 0; } }, NATURE[k][1]]; } }
/* pegadas na neve: heróis, NPCs e bichos deixam marcas que somem em 2 minutos */
const NAT_SNOWF = { [T.GRASS]: 1, [T.FOREST]: 1, [T.DIRT]: 0.95, [T.DEAD]: 1, [T.SWAMP]: 0.8, [T.SAND]: 0.6, [T.STONE]: 0.75, [T.COBBLE]: 0.5, [T.BRIDGE]: 0.6, [T.CLIFF]: 0.85 };
function natSnowCover(x, y, s) { const m = vnoise(x / 6, y / 6, 7321) * 0.7 + vnoise(x / 2, y / 2, 7322) * 0.3; return clamp((m - (1 - s)) * 5 + 0.5, 0, 1); }
function natSnowAt(x, y) { const s = NAT_EST.snow; if (s <= 0) return 0; const xi = Math.round(x), yi = Math.round(y); if (!inBounds(xi, yi)) return 0; const i = yi * MAP_W + xi;
  if (WORLD.bld && WORLD.bld[i] >= 0 || typeof PALAF !== 'undefined' && PALAF.tab.has(i)) return 0;   /* nas tábuas das palafitas não fica pegada */ return natSnowCover(x, y, s) * (NAT_SNOWF[WORLD.ground[i]] || 0); }
const NAT_PEG = [], NAT_PEG_L = new Map();
function natPegTick(now) { if (NAT_EST.snow <= 0) { NAT_PEG.length = 0; NAT_PEG_L.clear(); return; }
  const one = (id, e, big) => { if (!e || e.visible === false || e.dead || (e.z || 0) > 0.05) return; const x = e.rx ?? e.x, y = e.ry ?? e.y; if (x == null) return; const L = NAT_PEG_L.get(id);
    if (!L) { NAT_PEG_L.set(id, { x, y, s: 0 }); return; } const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy); if (d > 3) { L.x = x; L.y = y; return; } if (d < (big ? 0.42 : 0.3)) return;
    if (natSnowAt(x, y) > 0.45) NAT_PEG.push({ x, y, dx: dx / d, dy: dy / d, s: L.s, t: now, big }); L.x = x; L.y = y; L.s ^= 1; };
  for (const id in G.players) one('p' + id, G.players[id], 0); for (const id in (G.npcs || {})) one('n' + id, G.npcs[id], 0); for (const id in (G.monsters || {})) one('m' + id, G.monsters[id], 1);
  while (NAT_PEG.length > 900 || (NAT_PEG.length && now - NAT_PEG[0].t > 120000)) NAT_PEG.shift(); if (NAT_PEG_L.size > 600) NAT_PEG_L.clear(); }
function natPegDraw(ctx, ox, oy, now) { if (!NAT_NOVA || window.estOff) return; natPegTick(now); if (!NAT_PEG.length) return;
  for (const p of NAT_PEG) { const a = 1 - (now - p.t) / 120000; if (a <= 0) continue; const q = iso(p.x, p.y), sd = (p.s ? 1 : -1) * (p.big ? 4 : 2.8);
    ctx.save(); ctx.translate(q.sx + ox, q.sy + oy); ctx.scale(1, 0.5); ctx.rotate(Math.atan2(p.dx + p.dy, p.dx - p.dy));
    ctx.fillStyle = `rgba(78,92,124,${(0.78 * a).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(0, sd, p.big ? 4.4 : 5.4, p.big ? 3.4 : 2.7, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${(0.35 * a).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(0.6, sd + 1.8, p.big ? 3.2 : 4, 0.8, 0, 0, 6.283); ctx.fill(); ctx.restore(); } }

if (NAT_NOVA && typeof S3 !== 'undefined' && S3.ok) {
  mTree = mTreeNat; mPine = mPineNat; mBush = mBushNat; if (typeof NATURE !== 'undefined' && NATURE.palm) NATURE.palm = [mPalmNat, NATURE.palm[1]];
  if (typeof NATURE !== 'undefined') Object.assign(NATURE, { flor: [mFlorNat, 2.15], bordo: [mBordoNat, 2.15], velho: [mVelhoNat, 2.15], cipr: [mCiprNat, 2.15], cast: [mCastNat, 2.15], fern: [mFernNat, 1.15], berry: [mBerryNat, 1.05] });
  if (typeof SC3 !== 'undefined') { for (const k of [...SC3.keys()]) if (/^(tr|pi)\||palm|^nt\|(fern|berry)\||^bu\|/.test(k)) SC3.delete(k); }
  { const natEstWrap = (f, kind) => function (v, tint) { const m = natTreeMode(kind, v, tint); NAT_BARE = m !== 'leaf'; NAT_SECO = m === 'seco'; try { return f.apply(this, arguments); } finally { NAT_BARE = NAT_SECO = false; } };   /* v1.272: cada modelo pega o modo da estação */
    mTree = natEstWrap(mTree, 'tr'); mBush = natEstWrap(mBush, 'bu'); if (typeof NATURE !== 'undefined') for (const k of ['flor', 'bordo', 'velho', 'cipr', 'cast', 'berry', 'birch', 'willow', 'oak']) if (NATURE[k]) NATURE[k] = [natEstWrap(NATURE[k][0], k), NATURE[k][1]]; }
}
