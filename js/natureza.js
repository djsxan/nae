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
    natTuft(R, Object.assign({ n: Math.round(t.rx * 150), size: 0.5, base, tc, reach: 1.1 }, t), cards);
    const core = jitter(new THREE.IcosahedronGeometry(1, 1), 0.2, Math.floor(R() * 1e6)).scale(t.rx * 0.7, t.ry * 0.65, t.rx * 0.7).translate(t.cx, t.cy - 0.03, t.cz);
    g.add(mk(core, smat(null, '#' + base.clone().convertLinearToSRGB().multiplyScalar(0.58).getHexString(), { rough: 1 })));
  }
  { const m = mk(natCards(cards), natLeafMat(natLeafTex(), 0.85)); m.receiveShadow = false; g.add(m); }
  if (tint === 0 && v === 1) for (let k = 0; k < 12; k++) { const t = tufts[k % tufts.length], a = R() * 6.28; g.add(mk(new THREE.SphereGeometry(0.035, 6, 5).translate(t.cx + Math.cos(a) * t.rx * 0.9, t.cy + (R() - 0.3) * t.ry, t.cz + Math.sin(a) * t.rx * 0.9), smat(null, '#9a2a1e', { rough: 0.4 }))); }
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

if (NAT_NOVA && typeof S3 !== 'undefined' && S3.ok) {
  mTree = mTreeNat; mPine = mPineNat; if (typeof NATURE !== 'undefined' && NATURE.palm) NATURE.palm = [mPalmNat, NATURE.palm[1]];
  if (typeof SC3 !== 'undefined') { for (const k of [...SC3.keys()]) if (/^(tr|pi)\||palm/.test(k)) SC3.delete(k); }
}
