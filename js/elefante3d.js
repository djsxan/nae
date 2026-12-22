// ============================================================
//  ELEFANTE DE GUERRA: modelo e esqueleto próprios (etapa 8, entrega 5, refeito em 22/12)
//  Medidas em alturas de ombro (o ombro fica em y = 1); o root escala para o tamanho do jogo.
//  Dois tipos:
//   · asiatico (Índia): cabeça com dois domos (relevos da própria malha) e o topo acima do lombo, orelhas menores, lombo arqueado, torre de madeira;
//   · africano (Cartago): um domo só, orelhas enormes, lombo selado (alto no ombro e no quadril), condutor no pescoço.
//  Pernas em coluna; o joelho dobra para a frente (o da frente é o pulso, o de trás é o joelho de verdade).
//  O passo é o andar lateral do elefante (TE, FE, TD, FD), lento e balançado; tromba, orelhas e cauda mexem.
//  A armadura é de placas pequenas em painéis com borda de veludo, como as armaduras indianas de elefante.
// ============================================================
const ELF = {
  /* corpo: anéis [z, lombo, barriga, meia-largura, pera]; pera alarga a seção embaixo (barriga caída e larga) */
  asiatico: { esc: 1.6, pele: '#67625d', placa: '#8a929b', placa2: '#767e88', placaMt: 0.62, presa: 0.3, torre: 1, abre: 0.5, tomba: 0.05,
    corpo: [[-0.68, 0.80, 0.70, 0.05, 0], [-0.66, 0.88, 0.58, 0.16, 0.05], [-0.60, 0.94, 0.48, 0.24, 0.1], [-0.50, 0.99, 0.42, 0.29, 0.15], [-0.36, 1.03, 0.385, 0.325, 0.2], [-0.20, 1.055, 0.37, 0.34, 0.22], [-0.04, 1.06, 0.375, 0.335, 0.2], [0.12, 1.045, 0.39, 0.32, 0.16], [0.26, 1.02, 0.41, 0.30, 0.12], [0.38, 0.99, 0.43, 0.28, 0.08], [0.48, 0.96, 0.47, 0.25, 0.05], [0.56, 0.93, 0.53, 0.2, 0], [0.62, 0.90, 0.60, 0.13, 0], [0.65, 0.86, 0.68, 0.05, 0]],
    cab: [[-0.37, 0.30, 0.06, 0.06], [-0.32, 0.29, 0.10, 0.10], [-0.24, 0.26, 0.15, 0.15], [-0.15, 0.23, 0.19, 0.20], [-0.05, 0.20, 0.215, 0.23], [0.05, 0.17, 0.22, 0.24], [0.13, 0.15, 0.21, 0.225], [0.185, 0.145, 0.18, 0.195], [0.215, 0.14, 0.12, 0.13], [0.225, 0.14, 0.02, 0.02]],
    /* relevos da cabeça, moldados na própria malha: [centro, raio, altura, direção] */
    galo: [[[0.085, 0.19, 0.16], 0.095, 0.06, [0.2, 1, 0.15]], [[-0.085, 0.19, 0.16], 0.095, 0.06, [-0.2, 1, 0.15]], [[0, 0.25, 0.2], 0.05, -0.036, [0, 1, 0]], [[0, 0.06, 0.42], 0.07, -0.014, [0, 0, 1]], [[0.1, -0.26, 0.39], 0.06, 0.04, [0.5, -0.2, 0.85]], [[-0.1, -0.26, 0.39], 0.06, 0.04, [-0.5, -0.2, 0.85]]],
    orelha: [[0, 0.12], [0.08, 0.15], [0.18, 0.13], [0.26, 0.06], [0.28, -0.04], [0.24, -0.13], [0.16, -0.2], [0.1, -0.26], [0.05, -0.22], [0, -0.12]], orelhaY: 0.0 },
  africano: { esc: 1.38, pele: '#5e5650', placa: '#9a7440', placa2: '#82602f', placaMt: 0.55, presa: 0.4, torre: 0, abre: 0.56, tomba: 0.15,
    corpo: [[-0.68, 0.82, 0.72, 0.05, 0], [-0.66, 0.90, 0.60, 0.16, 0.05], [-0.60, 0.95, 0.50, 0.235, 0.1], [-0.50, 0.985, 0.45, 0.28, 0.14], [-0.36, 0.99, 0.42, 0.31, 0.18], [-0.20, 0.975, 0.405, 0.325, 0.2], [-0.04, 0.965, 0.405, 0.32, 0.18], [0.12, 0.975, 0.415, 0.305, 0.15], [0.26, 1.0, 0.43, 0.29, 0.11], [0.38, 1.01, 0.45, 0.275, 0.08], [0.48, 0.99, 0.49, 0.245, 0.05], [0.56, 0.95, 0.55, 0.2, 0], [0.62, 0.91, 0.62, 0.13, 0], [0.65, 0.87, 0.70, 0.05, 0]],
    cab: [[-0.37, 0.31, 0.06, 0.06], [-0.32, 0.30, 0.10, 0.10], [-0.24, 0.27, 0.15, 0.15], [-0.15, 0.24, 0.19, 0.20], [-0.05, 0.21, 0.21, 0.225], [0.04, 0.18, 0.215, 0.23], [0.11, 0.155, 0.2, 0.215], [0.16, 0.14, 0.16, 0.18], [0.19, 0.135, 0.09, 0.1], [0.2, 0.135, 0.02, 0.02]],
    galo: [[[0, 0.16, 0.15], 0.17, 0.045, [0, 1, 0.12]], [[0, 0.02, 0.36], 0.1, 0.014, [0, 0.2, 1]], [[0.1, -0.26, 0.4], 0.06, 0.04, [0.5, -0.2, 0.85]], [[-0.1, -0.26, 0.4], 0.06, 0.04, [-0.5, -0.2, 0.85]]],
    orelha: [[0, 0.2], [0.15, 0.27], [0.32, 0.24], [0.45, 0.1], [0.47, -0.1], [0.4, -0.27], [0.25, -0.38], [0.13, -0.43], [0.05, -0.31], [0, -0.16]], orelhaY: 0.02 } };
const ELY0 = 0.72, ELZ = 0.9, ELN = [0, 0.86, 0.475];   /* ELZ encurta o tronco: o elefante é quase tão alto quanto comprido */   /* altura da coluna; pivô do pescoço (no modelo) */
const ELG = { parado: { d: 1, s: 0, a: 0, b: 0, r: 0 }, passo: { d: 0.7, s: 0.32, a: 0.07, b: 0.01, r: 0.02 }, trote: { d: 0.56, s: 0.46, a: 0.1, b: 0.018, r: 0.032 }, galope: { d: 0.5, s: 0.52, a: 0.12, b: 0.022, r: 0.036 }, disparada: { d: 0.5, s: 0.52, a: 0.12, b: 0.022, r: 0.036 } };
const ELPE = [[-1, 1, 0.25], [1, 1, 0.75], [-1, 0, 0], [1, 0, 0.5]];   /* FE, FD, TE, TD: lado, frente, fase do andar lateral */

/* junta várias geometrias (cada uma com a sua matriz) numa só, para as centenas de placas da armadura */
function elJunta(L) { const P = [], N = [], I = []; let off = 0; for (const [g0, m] of L) { const g = g0.clone().applyMatrix4(m), p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } const ix = g.index ? g.index.array : [...Array(p.length / 3).keys()]; for (const i of ix) I.push(i + off); off += p.length / 3; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
/* placa orientada pela normal (n) e pelo comprimento (t), afastada da pele */
function elPlaca(L, geo, p, n, t, sobe, incl) { const a = t.clone().normalize(); let b = new THREE.Vector3().crossVectors(a, n).normalize(), nn = new THREE.Vector3().crossVectors(b, a); if (incl) { nn.multiplyScalar(Math.cos(incl)).addScaledVector(b, -Math.sin(incl)).normalize(); b = new THREE.Vector3().crossVectors(a, nn).normalize(); } const m = new THREE.Matrix4().makeBasis(nn, b, a); m.setPosition(p.clone().addScaledVector(nn, sobe || 0.012)); L.push([geo, m]); return { nn, b, a }; }
/* plaquinha de aço: retângulo de cantos redondos, com chanfro e um pouco abaulada; espessura em x, altura em y, largura em z */
function elPlacaGeo(w, h, e, curva) { const r = Math.min(w, h) * 0.22, sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(sh, { depth: e, bevelEnabled: true, bevelThickness: e * 0.45, bevelSize: Math.min(w, h) * 0.07, bevelSegments: 1, curveSegments: 2 }); g.translate(0, 0, -e / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2); p.setZ(i, p.getZ(i) - curva * (x * x + 0.4 * y * y)); }
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0))); g.computeVertexNormals(); return g; }

/* tubo que se refaz a cada pose: pontos de controle e raios; anéis por Catmull-Rom */
function elTubo(par, m, raios, ref, kz) { const N = 16, SUB = 4, nk = raios.length, nr = (nk - 1) * SUB + 1, I = [], U = [], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nr * N * 3), 3));
  for (let i = 0; i < nr; i++) for (let j = 0; j < N; j++) U.push((1 - Math.abs(2 * j / N - 1)) * 1.5, i / (nr - 1) * nk * 0.45); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));   /* uv espelhado: sem emenda */
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; I.push(a, b, a + N, b, b + N, a + N); } g.setIndex(I); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; ms.frustumCulled = false; par.add(ms);
  const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t), F = ref || new THREE.Vector3(0, 0, 1), T = new THREE.Vector3(), S = new THREE.Vector3(), D = new THREE.Vector3(), q = new THREE.Vector3();
  ms.userData.poe = (P, R2) => { const r = R2 || raios, pos = g.attributes.position.array; for (let i = 0; i < nr; i++) { const s = i / SUB, a = Math.min(nk - 2, Math.floor(s)), t = s - a, i0 = Math.max(0, a - 1), i3 = Math.min(nk - 1, a + 2), p = [P[i0], P[a], P[a + 1], P[i3]];
      q.set(cr(p[0].x, p[1].x, p[2].x, p[3].x, t), cr(p[0].y, p[1].y, p[2].y, p[3].y, t), cr(p[0].z, p[1].z, p[2].z, p[3].z, t)); const rr = Math.max(0.0005, cr(r[i0], r[a], r[a + 1], r[i3], t)), rz = rr * (kz ? cr(kz[i0], kz[a], kz[a + 1], kz[i3], t) : 1);
      T.set(cr(p[0].x, p[1].x, p[2].x, p[3].x, t + 0.05) - q.x, cr(p[0].y, p[1].y, p[2].y, p[3].y, t + 0.05) - q.y, cr(p[0].z, p[1].z, p[2].z, p[3].z, t + 0.05) - q.z); if (T.lengthSq() < 1e-12) T.copy(P[a + 1]).sub(P[a]); T.normalize(); S.crossVectors(F, T).normalize(); if (S.lengthSq() < 0.5) S.set(1, 0, 0); D.crossVectors(T, S).normalize();
      for (let j = 0; j < N; j++) { const an = j / N * Math.PI * 2, cx = Math.cos(an) * rr, cz = Math.sin(an) * rz; pos[(i * N + j) * 3] = q.x + S.x * cx + D.x * cz; pos[(i * N + j) * 3 + 1] = q.y + S.y * cx + D.y * cz; pos[(i * N + j) * 3 + 2] = q.z + S.z * cx + D.z * cz; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  return ms; }
/* seção do corpo: oval que alarga embaixo (pera); a = 0 é o lado direito, pi/2 o lombo */
function elSec(r, a) { const yc = (r[1] + r[2]) / 2, ry = (r[1] - r[2]) / 2, c = Math.cos(a), sn = Math.sin(a); return [r[3] * Math.sign(c) * Math.pow(Math.abs(c), 0.9) * (1 - (r[4] || 0) * sn), yc + ry * sn]; }
/* casca do corpo pelos anéis (já densos), fechada nas pontas */
function elCasca(par, A, m) { const N = 44, n = A.length, P = [], U = [], I = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < N; k++) { const [x, y] = elSec(A[i], k / N * Math.PI * 2); P.push(x, y, A[i][0]); U.push(i / (n - 1) * 3.2, (1 - Math.abs(2 * k / N - 1)) * 3); }   /* rugas de cima a baixo nos flancos */
  const pa = P.length / 3; P.push(0, (A[0][1] + A[0][2]) / 2, A[0][0]); U.push(0, 0); const pb = pa + 1; P.push(0, (A[n - 1][1] + A[n - 1][2]) / 2, A[n - 1][0]); U.push(0, 1);
  for (let a = 0; a < n - 1; a++) for (let k = 0; k < N; k++) { const i0 = a * N + k, i1 = a * N + (k + 1) % N, j0 = i0 + N, j1 = i1 + N; I.push(i0, j1, j0, i0, i1, j1); }
  for (let k = 0; k < N; k++) { const a0 = k, a1 = (k + 1) % N, b0 = (n - 1) * N + k, b1 = (n - 1) * N + (k + 1) % N; I.push(pa, a1, a0, pb, b0, b1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; }
/* relevo da pele: rugas finas em volta do corpo e das pernas, e rachaduras cruzadas (uma textura só, feita uma vez) */
function elPeleTex() { if (elPeleTex.t !== undefined) return elPeleTex.t; let t = null; try { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (x) { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 256, 256); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 620; i++) { const cruz = i % 5 < 2, y = rnd() * 256, x0 = rnd() * 300 - 40, len = cruz ? 12 + rnd() * 50 : 18 + rnd() * 70; x.strokeStyle = 'rgba(0,0,0,' + (0.1 + rnd() * 0.3).toFixed(2) + ')'; x.lineWidth = 0.6 + rnd() * 1.5; x.beginPath();
        if (cruz) { x.moveTo(x0, y); x.quadraticCurveTo(x0 + (rnd() - 0.5) * 8, y + len / 2, x0 + (rnd() - 0.5) * 8, y + len); } else { x.moveTo(x0, y); x.bezierCurveTo(x0 + len * 0.3, y + (rnd() - 0.5) * 9, x0 + len * 0.6, y + (rnd() - 0.5) * 9, x0 + len, y + (rnd() - 0.5) * 6); } x.stroke(); }
      t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; } } catch (e) { t = null; } return elPeleTex.t = t; }

function elBuild(pel, raca) { const B = CAV.racas[raca] || {}, E = ELF[B.tipo] || ELF.asiatico, V = (x, y, z) => new THREE.Vector3(x, y, z), M = (c, r, mt, o) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r == null ? 0.85 : r, metalness: mt || 0 }, o || {})),
    C = (typeof CAV !== 'undefined' && CAV.pelagens[pel]) || {}, pele = (() => { const m = (typeof cavMat === 'function' ? cavMat(C.corpo || E.pele, 'leather') : M(E.pele)).clone(), tx = elPeleTex(); if (tx) { m.bumpMap = tx; m.bumpScale = 0.008; } m.roughness = 0.95; m.metalness = 0; return m; })(), peleD = (() => { const m = pele.clone(); m.side = THREE.DoubleSide; return m; })(), escura = M(C.focinho || '#3e3a36', 0.9),
    marfim = M('#ebe0c4', 0.45), placa = M(E.placa, 0.42, E.placaMt), latao = M('#c09a48', 0.38, 0.7), veludo = M('#7a1420', 0.9), madeira = M('#6a4424', 0.8), ouro = M('#d0a848', 0.35, 0.8), olhoM = M('#0c0806', 0.3), placa2 = M(E.placa2 || E.placa, 0.4, E.placaMt), placaD = (() => { const m = placa.clone(); m.side = THREE.DoubleSide; return m; })(), lataoD = (() => { const m = latao.clone(); m.side = THREE.DoubleSide; return m; })(), unha = M('#9d937f', 0.7), peleF = pele, escuraP = M(C.focinho || '#4a4440', 0.95);
  const nu = !!B.selvagem;   /* selvagem: sem armadura, torre nem manta */
  const R = { root: new THREE.Group(), pel, raca, nu, elef: B.tipo || 'asiatico', legs: [], tail: [], crina: [], mechas: [], cabelo: [], pernas: [], h0: ELY0, dy: 0, esc: E.esc, _E: E }, root = R.root;
  const col = new THREE.Group(); col.position.set(0, ELY0, 0); root.add(col); R.coluna = R.pelve = R.peito = col; R._col0 = ELY0;
  /* corpo: anéis densos na coluna; R.tronco guarda [z, centro, largura, altura] para o resto do jogo */
  const AN = cavDenso(E.corpo.map(r => [r[0] * ELZ, r[1] - ELY0, r[2] - ELY0, r[3], r[4]]), 4); R._an = AN; R.tronco = AN.map(r => [r[0], (r[1] + r[2]) / 2, r[3], (r[1] - r[2]) / 2]);
  elCasca(col, AN, pele);
  const anel = z => { for (let i = 0; i < AN.length - 1; i++) if (z <= AN[i + 1][0]) { const t = Math.max(0, Math.min(1, (z - AN[i][0]) / (AN[i + 1][0] - AN[i][0]))); return AN[i].map((v, k) => v + (AN[i + 1][k] - v) * t); } return AN[AN.length - 1]; },
    sec = (z, a, k) => { const rr = anel(z), yc = (rr[1] + rr[2]) / 2, fp = b => { const [x, y] = elSec(rr, b); return V(x * k, yc + (y - yc) * k, z); }, p = fp(a), d = fp(a + 0.01).sub(fp(a - 0.01)); return [p, V(d.y, -d.x, 0).normalize(), rr[3], (rr[1] - rr[2]) / 2]; },
    ponto = (z, a, sx, k) => sec(z, sx > 0 ? a : Math.PI - a, k);
  /* pescoço curto e cabeça: pesc1 → pesc2 → cab → hd (como no cavalo, para o resto do jogo achar as juntas) */
  const p1 = new THREE.Group(); p1.position.set(0, ELN[1] - ELY0, ELN[2]); col.add(p1); const p2 = new THREE.Group(); p1.add(p2); const cab = new THREE.Group(); p2.add(cab); const hd = new THREE.Group(); cab.add(hd); R.pesc1 = p1; R.pesc2 = p2; R.cab = cab; R.hd = hd;
  { const nk = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), pele); nk.scale.set(0.9, 1.02, 0.95); nk.position.set(0, -0.07, -0.04); p1.add(nk); const pp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), pele); pp.scale.set(0.95, 0.9, 1.1); pp.position.set(0, -0.26, 0.02); p1.add(pp); }   /* nuca grossa e a papada entre a cabeça e o peito: a cabeça sai do corpo sem emenda */
  const H = E.cab, anH = y => { for (let i = 0; i < H.length - 1; i++) if (y <= H[i + 1][0]) { const t = Math.max(0, (y - H[i][0]) / (H[i + 1][0] - H[i][0])); return H[i].map((v, k) => v + (H[i + 1][k] - v) * t); } return H[H.length - 1]; };
  /* a cabeça é uma malha só: os domos, o sulco entre eles e as bainhas das presas são relevos dela, não peças coladas */
  const GL = (E.galo || []).map(([c, rr, a, d]) => [V(...c), rr * rr, V(...d).normalize().multiplyScalar(a)]), desl = p => { const q = p.clone(); for (const [c, r2, d] of GL) { const w = Math.exp(-p.distanceToSquared(c) / r2); if (w > 0.002) q.addScaledVector(d, w); } return q; };
  { const cm = cavCasca(hd, H, pele, 'y', 44, 5), gp = cm.geometry.attributes.position, tv = V(0, 0, 0); for (let i = 0; i < gp.count; i++) { const q = desl(tv.fromBufferAttribute(gp, i)); gp.setXYZ(i, q.x, q.y, q.z); } gp.needsUpdate = true; cm.geometry.computeVertexNormals(); }
  const OLT = 1.0, OLY = -0.03; { const [, zc, w, d] = anH(OLY); R._olho = { x: w * Math.sin(OLT), y: OLY, z: zc + d * Math.cos(OLT) }; }
  for (const sx of [-1, 1]) { const o = R._olho, ol = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), escura); ol.scale.set(0.3, 0.7, 1.05); ol.position.set(sx * o.x * 0.985, o.y, o.z); hd.add(ol); const ob = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), olhoM); ob.position.set(sx * o.x * 0.995, o.y - 0.002, o.z + 0.004); hd.add(ob);
    const pa = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), pele); pa.scale.set(0.35, 0.4, 1.2); pa.position.set(sx * o.x * 0.975, o.y + 0.026, o.z); hd.add(pa);    /* pálpebra e sobrancelha */ }
  { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), pele); lb.scale.set(1.1, 0.6, 1.3); lb.position.set(0, -0.385, 0.3); lb.rotation.x = 0.35; hd.add(lb); }   /* lábio de baixo, pontudo */
  /* presas: curvam para a frente e para cima */
  for (const sx of [-1, 1]) { const Lp = E.presa, b = V(sx * 0.105, -0.27, 0.39), pts = [b, b.clone().add(V(sx * 0.02, -0.07, 0.1).multiplyScalar(Lp / 0.3)), b.clone().add(V(sx * 0.04, -0.1, 0.2).multiplyScalar(Lp / 0.3)), b.clone().add(V(sx * 0.05, -0.07, 0.3).multiplyScalar(Lp / 0.3))];
    const tb = elTubo(hd, marfim, [0.032, 0.028, 0.02, 0.007], V(1, 0, 0)); tb.userData.poe(pts); const pt = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), marfim); pt.position.copy(pts[3]); hd.add(pt); }
  /* orelhas: pivô na borda da frente; espessura com borda redonda, concha, borda ondulada, dobra em cima (Índia),
     veias por fora e manchas claras na borda (despigmentação do elefante asiático); abanam */
  const peleV = M(C.focinho || '#4a4440', 0.9), mancha = M('#a88c80', 0.9);
  for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.222, -0.02 + E.orelhaY, 0.1); hd.add(piv); const O = E.orelha, cvO = new THREE.CatmullRomCurve3(O.map(([u, v]) => new THREE.Vector3(u, v, 0)), true), CP = cvO.getPoints(64).slice(0, -1), sh = new THREE.Shape(CP.map(p => new THREE.Vector2(Math.max(0, p.x), p.y)));
    const vT = Math.max(...O.map(o => o[1])), vB = Math.min(...O.map(o => o[1])), uM = Math.max(...O.map(o => o[0])), asi = R.elef === 'asiatico',
      dobra = (u, v) => asi && v > vT - 0.06 ? Math.pow((v - (vT - 0.06)) / 0.06, 2) : 0,
      cx = (u, v) => 0.015 * u + 0.05 * u * u + 0.007 * Math.sin(v * 38 + u * 9) * Math.min(1, u / uM * 1.4) + 0.035 * dobra(u, v),   /* concha, ondas na borda e a dobra de cima */
      noPiv = (u, v, w) => new THREE.Vector3(sx * (cx(u, v) + w), v - 0.012 * dobra(u, v), -u);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.005, bevelSegments: 2, curveSegments: 6 }), ep = eg.attributes.position;
    for (let n = 0; n < ep.count; n++) { const P = noPiv(ep.getX(n), ep.getY(n), ep.getZ(n) - 0.004); ep.setXYZ(n, P.x, P.y, P.z); } eg.computeVertexNormals(); if (sx < 0) { const ix = eg.index; if (!ix) { const a = eg.attributes.position.array; for (let k = 0; k < a.length; k += 9) for (let c = 0; c < 3; c++) { const t = a[k + 3 + c]; a[k + 3 + c] = a[k + 6 + c]; a[k + 6 + c] = t; } } eg.computeVertexNormals(); }
    const o = new THREE.Mesh(eg, peleD); o.castShadow = true; o.receiveShadow = true; piv.add(o);
    const fora = 0.009;   /* veias: saem da raiz e se abrem para a borda, por fora */
    for (const [ue, ve] of [[uM * 0.85, vT * 0.55], [uM * 0.95, (vT + vB) * 0.15], [uM * 0.75, vB * 0.55], [uM * 0.45, vB * 0.85]]) { const pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5, u = 0.02 + (ue - 0.02) * t, v = (vT + vB) * 0.2 + (ve - (vT + vB) * 0.2) * t + 0.015 * Math.sin(t * 7 + ue * 20); pts.push(noPiv(u, v, fora)); } const vn = elTubo(piv, peleV, [0.0032, 0.0028, 0.0024, 0.002, 0.0015, 0.001], new THREE.Vector3(1, 0, 0)); vn.userData.poe(pts); }
    if (asi) for (let k = 0; k < 9; k++) { const t = k / 9, P0 = CP[Math.floor((0.45 + 0.4 * t) * CP.length) % CP.length], u = P0.x * 0.88, v = P0.y * 0.88 + 0.01 * Math.sin(k * 3.1), m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.008 * ((k * 37) % 5) / 5, 8, 6), mancha); m.scale.set(0.18, 1, 1); m.position.copy(noPiv(u, v, fora * 0.7)); piv.add(m); }   /* manchas claras perto da borda */
    const raiz = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), pele); const hR = vT - vB; raiz.scale.set(0.022, hR * 0.42, 0.03); raiz.position.set(sx * 0.004, (vT + vB) / 2 + 0.01, -0.012); piv.add(raiz); R[sx < 0 ? 'orelhaE' : 'orelhaD'] = piv; }
  /* tromba: cadeia calculada a cada pose; rugas e placas acompanham */
  const NT = 12, rT = [...Array(NT + 1).keys()].map(k => 0.122 - 0.082 * Math.pow(k / NT, 0.8)), tromba = elTubo(hd, pele, [0.1].concat(rT), V(1, 0, 0)), ponta = new THREE.Mesh(new THREE.SphereGeometry(rT[NT], 10, 8), pele); hd.add(ponta);
  const rugas = []; for (let k = 1; k < NT; k += 1) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 4, 18), escura); hd.add(rg); rugas.push([k, rg]); }
  const tPl = []; for (let k = 0; k < (nu ? 0 : 7); k++) { const gp = new THREE.Group(), fx = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.052, 16, 1, true, -1.15, 2.3), placaD), bo = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.009, 16, 1, true, -1.15, 2.3), lataoD); bo.position.y = -0.024; gp.add(fx, bo); for (const u of [-0.7, 0, 0.7]) { const rb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), latao); rb.position.set(Math.sin(u) * 1.03, 0.014, Math.cos(u) * 1.03); rb.scale.set(1, 1, 1); gp.add(rb); } hd.add(gp); tPl.push(gp); }   /* faixas de aço da tromba, com borda e rebites de latão */
  R._tromba = { NT, L: 0.049, base: V(0, -0.2, 0.345), rT, tromba, ponta, rugas, tPl };
  /* cauda: corda com tufo */
  { for (let k = 0; k < 4; k++) R.tail.push(new THREE.Group()); const rz = AN[4], tubo = elTubo(col, pele, [0.045, 0.036, 0.027, 0.021, 0.016, 0.012]), tufo = new THREE.Group(); col.add(tufo);
    const tf = M('#2a2624', 0.95); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.1, 4), tf); c.position.set(Math.cos(a) * 0.009, -0.045, Math.sin(a) * 0.009); c.rotation.set(Math.PI + Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22); tufo.add(c); }
    R._cauda = { tubo, tufo, raiz: V(0, rz[1] - 0.05, rz[0] - 0.012) }; }
  /* pernas: âncora na coluna, joelho calculado, pé redondo sempre reto no chão */
  for (const [lado, f] of ELPE) { const anc = V(lado * (f ? 0.165 : 0.18), (f ? 0.70 : 0.72) - ELY0, f ? 0.345 : -0.385), L1 = f ? 0.35 : 0.36, L2 = f ? 0.28 : 0.295, pe0 = V(lado * 0.19, 0.1, f ? 0.35 : -0.39);
    const rP = f ? [0.05, 0.098, 0.118, 0.122, 0.116, 0.126, 0.14] : [0.06, 0.122, 0.134, 0.124, 0.113, 0.12, 0.134], kzP = f ? [1.4, 1.5, 1.25, 1.08, 1, 1, 1.04] : [1.5, 1.8, 1.45, 1.15, 1, 1, 1.04], rPe = rP[6];
    const tubo = elTubo(root, peleF, rP, null, kzP);
    const pe = new THREE.Group(); root.add(pe); const pd = new THREE.Mesh(new THREE.CylinderGeometry(rPe * 0.985, rPe * 0.94, 0.012, 24), escura); pd.scale.z = 1.04; pd.position.y = 0.006;   /* sola: o pé é o fim do tubo da perna */ pd.castShadow = true; pd.receiveShadow = true; pe.add(pd);
    for (const [y, kk, inc, a0] of [[0.05, 0.985, 0.05, 0.3], [0.078, 0.94, -0.07, 2.1], [0.105, 0.9, 0.04, 4.0]]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(rPe * kk, 0.0022, 4, 26, Math.PI * 1.3), escuraP); rg.rotation.set(Math.PI / 2 + inc, 0, a0); rg.position.y = y; pe.add(rg); }   /* dobras de pele no tornozelo */
    const nu2 = f ? 5 : 4; for (let k = 0; k < nu2; k++) { const a = (k - (nu2 - 1) / 2) * 0.36, u = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), unha); u.scale.set(1, 1.15, 0.4); u.position.set(Math.sin(a) * rPe * 0.97, 0.004, Math.cos(a) * rPe * 1.0); u.rotation.y = a; pe.add(u); }   /* unhas em meia-lua na borda */
    const j = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()]; R.legs.push({ f, lado, j, D: { a: L1, b: L2, c: 0, d: 0.1 }, base: [anc.x, anc.y + ELY0, anc.z], anc, L1, L2, pe0, tubo, pe, kz: kzP, alvo: pe0.clone(), ergue: 0 }); }
  R.pernas.push(() => elPernas(R));
  /* armadura de placas, como as indianas: plaquinhas abauladas em escama, rebite de latão em cada uma, painéis separados por
     faixas de veludo com bordas de latão, veludo com franja embaixo; testeira com moldura, aros nos olhos e penacho */
  if (!nu) { const LA = [], LB = [], LR = [], LL = [], LV = [], gP = elPlacaGeo(0.046, 0.056, 0.006, 0.004), gH = elPlacaGeo(0.04, 0.046, 0.005, 0.003), gRb = new THREE.SphereGeometry(0.0055, 6, 4), gL = new THREE.BoxGeometry(0.012, 0.05, 0.006), gV = new THREE.BoxGeometry(0.012, 0.046, 0.034), gVh = new THREE.BoxGeometry(0.012, 0.04, 0.05), gLh = new THREE.BoxGeometry(0.014, 0.008, 0.05), hs = (i, j) => ((i * 73856093) ^ (j * 19349663)) >>> 0;
    const a0 = E.torre ? 1.02 : 1.2, a1 = E.torre ? -0.5 : 0.05, zMax = E.torre ? 0.2 : 0.06;
    let col = 0; for (let z = -0.54; z <= zMax; z += 0.047, col++) { const rA = anel(z), rx = rA[3], ry = (rA[1] - rA[2]) / 2; if (rx < 0.1) continue; const costura = col % 7 === 3; for (const sx of [-1, 1]) { let a = a0, lin = 0;
        while (a > a1) { const [p, n] = ponto(z, a, sx, 1.03), arco = Math.hypot(rx * Math.sin(a), ry * Math.cos(a)) || 0.1, sobe = 0.006 + lin * 0.0012;
          if (costura) { elPlaca(LV, gV, p, n, V(0, 0, 1), sobe + 0.002); for (const dz of [-0.019, 0.019]) elPlaca(LL, gL, p.clone().add(V(0, 0, dz)), n, V(0, 0, 1), sobe + 0.004); }   /* faixa de veludo entre painéis, com bordas de latão */
          else { const o = elPlaca(hs(col, lin) % 3 ? LA : LB, gP, p, n, V(0, 0, 1), sobe, 0.16); const rp = p.clone().addScaledVector(o.nn, sobe + 0.005).addScaledVector(o.b, 0.019); LR.push([gRb, new THREE.Matrix4().makeTranslation(rp.x, rp.y, rp.z)]); }
          a -= 0.043 / arco; lin++; }
        const [pb, nb] = ponto(z, a1 - 0.02, sx, 1.05); elPlaca(LV, gVh, pb, nb, V(0, 0, 1), 0.012); elPlaca(LL, gLh, pb.clone().add(V(0, 0.02, 0)), nb, V(0, 0, 1), 0.016);   /* barra de veludo embaixo, com friso de latão */
        const [pt, nt] = ponto(z, a0 + 0.04, sx, 1.04); elPlaca(LV, gVh, pt, nt, V(0, 0, 1), 0.01); elPlaca(LL, gLh, pt.clone().add(V(0, -0.02, 0)), nt, V(0, 0, 1), 0.014); } }   /* e em cima */
    const corpoA = new THREE.Group(); col; R.coluna.add(corpoA); for (const [Ls, m] of [[LA, placa], [LB, placa2], [LR, latao], [LL, latao], [LV, veludo]]) if (Ls.length) { const ms = new THREE.Mesh(elJunta(Ls), m); ms.castShadow = true; ms.receiveShadow = true; corpoA.add(ms); }
    /* franja: borlas douradas e vermelhas alternadas */
    for (let z = -0.52; z <= zMax - 0.02; z += 0.035) for (const sx of [-1, 1]) { const [p] = ponto(z, a1 - 0.09, sx, 1.06), k = Math.round(z / 0.035) % 2, c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.008, 0.045, 5), k ? ouro : veludo); c.position.copy(p).add(V(0, -0.018, 0)); R.coluna.add(c); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), ouro); bl.position.copy(p).add(V(0, -0.044, 0)); R.coluna.add(bl); }
    /* testeira: plaquinhas em escama na testa e no rosto, olhos de fora com aro de latão, moldura e penacho */
    const HA = [], HB = [], HR = [], HL = [], TH = 1.08, yT = H[H.length - 3][0] - 0.01;
    let li = 0; for (let y = yT; y >= -0.17; y -= 0.038, li++) { const [, zc, w, d] = anH(y); let cj = 0; for (let th = -TH; th <= TH + 1e-6; th += 0.04 / Math.max(0.08, w), cj++) { const x = w * 1.03 * Math.sin(th); if (Math.abs(th) > 0.74 && y > OLY - 0.06 && y < OLY + 0.065) continue; const p = desl(V(x, y, zc + d * 1.03 * Math.cos(th))), n = desl(V(x, y, zc + d * 1.03 * Math.cos(th)).add(V(Math.sin(th) / w, 0, Math.cos(th) / d).normalize().multiplyScalar(0.02))).sub(p).normalize(), tg = V(Math.cos(th) * w, 0, -Math.sin(th) * d).normalize();
        const borda = Math.abs(th) > TH - 0.04 / Math.max(0.08, w) || y > yT - 0.02; const o = elPlaca(borda ? HL : (hs(li, cj) % 3 ? HA : HB), borda ? gLh : gH, p, n, tg, 0.004 + li * 0.0008, borda ? 0 : 0.14); if (!borda) { const rp = p.clone().addScaledVector(o.nn, 0.009).addScaledVector(o.b, 0.016); HR.push([gRb, new THREE.Matrix4().makeTranslation(rp.x, rp.y, rp.z)]); } } }
    const cabA = new THREE.Group(); hd.add(cabA); for (const [Ls, m] of [[HA, placa], [HB, placa2], [HR, latao], [HL, latao]]) if (Ls.length) { const ms = new THREE.Mesh(elJunta(Ls), m); ms.castShadow = true; cabA.add(ms); }
    for (const sx of [-1, 1]) { const ar = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 18), latao); ar.scale.setScalar(1.2); ar.position.set(sx * R._olho.x * 1.04, OLY, R._olho.z + 0.004); ar.rotation.y = sx * 1.15; cabA.add(ar); }   /* aros nos olhos */
    { const [, zc0, , d] = anH(yT), tp = desl(V(0, yT + 0.035, zc0 + d * 0.75)), y0 = tp.y + 0.015, zc = tp.z - d * 0.75, bs = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), latao); bs.position.set(0, y0, zc + d * 0.75); cabA.add(bs); const es = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.07, 8), latao); es.position.set(0, y0 + 0.045, zc + d * 0.75); cabA.add(es); const pl = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), veludo); pl.position.set(0, y0 + 0.11, zc + d * 0.7); pl.rotation.x = -0.25; cabA.add(pl); } }   /* penacho no alto da testa */
  /* manta: pano que assenta no lombo e cai pelos lados, com barra dourada */
  const manta = (z0, z1, aF, k) => { const NA = 18, NZ = 8, P = [], I = [], a0 = aF, a1 = Math.PI - aF; for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NA; j++) { const [p] = sec(z0 + (z1 - z0) * i / NZ, a0 + (a1 - a0) * j / NA, k); P.push(p.x, p.y, p.z); }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; I.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const vd = veludo.clone(); vd.side = THREE.DoubleSide; const ms = new THREE.Mesh(g, vd); ms.castShadow = true; col.add(ms);
    const LB = [], gB = new THREE.BoxGeometry(0.012, 0.022, (z1 - z0) / NZ * 1.05); for (let i = 0; i < NZ; i++) for (const sx of [-1, 1]) { const [p, n] = ponto(z0 + (z1 - z0) * (i + 0.5) / NZ, aF, sx, k); elPlaca(LB, gB, p, n, V(0, 0, 1), 0.004); } const bm = new THREE.Mesh(elJunta(LB), ouro); col.add(bm); };
  /* torre indiana sobre a manta, ou o assento do condutor no pescoço (Cartago) */
  const topo = (() => { let m = -1; for (const r of R.tronco) if (Math.abs(r[0]) < 0.1) m = Math.max(m, r[1] + r[3]); return m; })();
  if (nu) { const [, yc, , ry] = R.tronco.reduce((u, v) => Math.abs(v[0] - 0.31) < Math.abs(u[0] - 0.31) ? v : u); R._assento = { y: yc + ry + 0.012, z: 0.31 }; }   /* em pelo, no pescoço */
  else if (E.torre) { const T = new THREE.Group(); T.position.set(0, topo + 0.03, -0.02); col.add(T);
    manta(-0.3, 0.26, 0.72, 1.075); const pano = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.5), veludo); pano.position.y = -0.03; T.add(pano);   /* manta e almofada (gaddi) */
    const piso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.48), madeira); piso.position.y = 0.025; T.add(piso);
    for (const [x, z] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), madeira); p.position.set(x, 0.19, z); T.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), ouro); b.position.set(x, 0.35, z); T.add(b); }
    for (const [w, d, x, z] of [[0.42, 0.016, 0, -0.22], [0.42, 0.016, 0, 0.22], [0.016, 0.46, -0.2, 0], [0.016, 0.46, 0.2, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.13, d), madeira); r.position.set(x, 0.11, z); T.add(r); const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.022, d + 0.004), ouro); fr.position.set(x, 0.18, z); T.add(fr);
      const n = Math.round(Math.max(w, d) / 0.07); for (let k = 0; k < n; k++) { if (k % 2) continue; const u = -0.5 + (k + 0.5) / n, me = new THREE.Mesh(new THREE.BoxGeometry(w > d ? Math.max(w, d) / n : w + 0.004, 0.045, w > d ? d + 0.004 : Math.max(w, d) / n), madeira); me.position.set(x + (w > d ? u * w : 0), 0.21, z + (w > d ? 0 : u * d)); T.add(me); } }   /* paredes com ameias e friso dourado */
    R._torre = T; R._assento = { y: T.position.y + 0.05, z: T.position.z }; }
  else { const [, yc, rx, ry] = R.tronco.reduce((u, v) => Math.abs(v[0] - 0.31) < Math.abs(u[0] - 0.31) ? v : u), S = new THREE.Group(); S.position.set(0, yc + ry + 0.012, 0.31); col.add(S);
    manta(0.2, 0.4, 0.75, 1.05); void rx;
    R._assento = { y: S.position.y + 0.012, z: 0.31 }; }   /* manta do condutor no pescoço */
  R._abre = E.abre; R._tomba = E.tomba;   /* tomba: a orelha pende um pouco para fora embaixo, por cima do ombro */ root.scale.setScalar(E.esc); R._ar = 0; elPose(R, 'parado', 0); return R; }

/* pernas: dois ossos por perna, joelho para a frente; pé sempre reto */
function elPernas(R) { const col = R.coluna; col.updateMatrix(); const A = new THREE.Vector3(), d = new THREE.Vector3(), pp = new THREE.Vector3(), K = new THREE.Vector3(), F = new THREE.Vector3(0, 0, 1);
  for (const L of R.legs) { A.copy(L.anc).applyMatrix4(col.matrix); const T = L.alvo; d.copy(T).sub(A); let dist = d.length(); const mx = (L.L1 + L.L2) * 0.995; if (dist > mx) { d.setLength(mx); dist = mx; } d.normalize();
    const ca = Math.max(-1, Math.min(1, (L.L1 * L.L1 + dist * dist - L.L2 * L.L2) / (2 * L.L1 * dist))), sa = Math.sqrt(1 - ca * ca); pp.copy(F).addScaledVector(d, -F.dot(d)).normalize();
    K.copy(A).addScaledVector(d, L.L1 * ca).addScaledVector(pp, L.L1 * sa); const T2 = A.clone().addScaledVector(d, dist);
    K.lerp(A.clone().lerp(T2, L.L1 / (L.L1 + L.L2)), 0.55);   /* a perna do elefante é uma coluna: o joelho quase não sai da linha */
    L.tubo.userData.poe([A.clone().add(new THREE.Vector3(-Math.sign(A.x) * 0.05, 0.15, L.f ? 0 : 0.03)), A.clone(), A.clone().lerp(K, 0.5), K.clone(), K.clone().lerp(T2, 0.5), T2.clone(), new THREE.Vector3(T2.x, T2.y - 0.085, T2.z + 0.004)]);
    L.pe.position.set(T2.x, T2.y - 0.1, T2.z); L.pe.rotation.set(-0.3 * L.ergue, 0, 0); } }

/* tromba: ângulo de cada gomo a partir da vertical; side = balanço de lado */
function elTromba(R, a0, curva, lado, ponta) { const Tb = R._tromba, P = [Tb.base.clone()], dir = new THREE.Vector3(); let th = a0;
  for (let k = 0; k < Tb.NT; k++) { th += curva[k] || 0; const sx = lado * Math.sin(k / Tb.NT * Math.PI * 0.9); dir.set(sx * 0.35, -Math.cos(th), Math.sin(th)).normalize(); P.push(P[k].clone().addScaledVector(dir, Tb.L)); }
  Tb.tromba.userData.poe([new THREE.Vector3(0, Tb.base.y + 0.13, Tb.base.z - 0.1)].concat(P)); Tb.ponta.position.copy(P[Tb.NT]);   /* o primeiro ponto fica dentro da testa: a tromba nasce do rosto */
  for (const [k, rg] of Tb.rugas) { const t = P[k + 1].clone().sub(P[k - 1]).normalize(); rg.position.copy(P[k]); rg.scale.setScalar(Tb.rT[k] * 1.005); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), t); }
  Tb.tPl.forEach((pl, k) => { const t = P[k + 1].clone().sub(P[k]).normalize(), fr = new THREE.Vector3(0, t.z, -t.y).normalize(); if (fr.z < 0) fr.negate(); const s = new THREE.Vector3().crossVectors(t, fr).normalize(); pl.position.copy(P[k]).lerp(P[k + 1], 0.5); pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(s, t, fr)); const rr = Tb.rT[k] * 1.1; pl.scale.set(rr, 1, rr); pl.children.slice(2).forEach(c => c.scale.set(1 / rr * 0.006 / 0.05 * 1, 0.006 / 0.05, 1 / rr * 0.006 / 0.05)); });
  void ponta; }

/* pose: andar lateral, balanço do corpo, cabeça, orelhas, tromba, cauda */
function elPose(R, nome, t, opt) { opt = opt || {}; const A = (CAV.andaduras || {})[nome] || { hz: 0.25, vel: 0 }, Gp = ELG[nome] || ELG.passo, anda = !!A.vel, ph = ((t * (A.hz || 0.25)) % 1 + 1) % 1, W = Math.PI * 2, up = opt.ergue || 0;
  const bob = anda ? -Gp.b * Math.cos(W * ph * 2) : 0.004 * Math.sin(t * 0.8), roll = anda ? Gp.r * Math.sin(W * ph) : 0.012 * Math.sin(t * 0.45);
  R.coluna.position.set(0, R._col0 + bob + 0.05 * up, 0); R.coluna.rotation.set(-0.12 * up, 0, roll);
  for (let i = 0; i < 4; i++) { const L = R.legs[i], fz = ELPE[i][2]; let dz = 0, lift = 0, sw = 0; if (anda) { const p = (ph + fz) % 1; if (p < Gp.d) dz = Gp.s * (0.5 - p / Gp.d); else { const u = (p - Gp.d) / (1 - Gp.d); dz = Gp.s * (-0.5 + u); lift = Gp.a * Math.sin(Math.PI * u); sw = Math.sin(Math.PI * u); } }
    else if (i === 0 && up) { lift = 0.22 * up; dz = 0.1 * up; sw = up; }
    L.alvo.set(L.pe0.x, L.pe0.y + lift, L.pe0.z + dz); L.ergue = sw; }
  elPernas(R);
  /* cabeça: sobe e desce com o passo; parada, olha um pouco em volta */
  R.pesc1.rotation.set((anda ? 0.035 * Math.sin(W * ph * 2) : 0.02 * Math.sin(t * 0.6)) - 0.18 * up, anda ? 0.04 * Math.sin(W * ph) : 0.06 * Math.sin(t * 0.3), 0); R.pesc2.rotation.set(0, 0, 0); R.cab.rotation.set(0, 0, 0);
  /* orelhas: abanam devagar parada; no trote abrem */
  const ab = anda ? (nome === 'passo' ? 0.05 : 0.22) + 0.05 * (1 + Math.sin(W * ph * 2)) : 0.02 + 0.16 * Math.max(0, Math.sin(t * 1.7)) * Math.max(0, Math.sin(t * 0.37)), ab2 = ab + 0.7 * up;
  const ELOR = R._abre; const tb = R._tomba || 0; if (R.orelhaE) R.orelhaE.rotation.set(0, ELOR + ab2, -tb); if (R.orelhaD) R.orelhaD.rotation.set(0, -(ELOR + ab2 + (anda ? 0 : 0.05 * Math.max(0, Math.sin(t * 2.1)))), tb);   /* nunca fecha menos que a abertura de repouso: não encosta no ombro nem na pata */
  /* tromba: pendurada com a ponta enrolada; balança no passo; erguida quando barre */
  const cv = [], NT = R._tromba.NT; for (let k = 0; k < NT; k++) cv.push(up ? 0.05 + 0.28 * up : (k > NT - 4 ? 0.22 : 0.004));
  const a0 = up ? 0.3 + 0.9 * up : 0.08 + (anda ? 0.1 * Math.sin(W * ph - 0.6) : 0.06 * Math.sin(t * 0.9)), lado = anda ? 0.16 * Math.sin(W * ph - 1.2) : 0.1 * Math.sin(t * 0.55);
  elTromba(R, a0, cv, lado * (1 - up));
  /* cauda: balança */
  { const Cd = R._cauda, P = [Cd.raiz.clone().add(new THREE.Vector3(0, 0.05, 0.09))], p = Cd.raiz.clone(); P.push(p.clone()); let lat = 0; for (let k = 0; k < 4; k++) { const an = 0.5 * Math.exp(-k * 0.9) + (anda ? 0.05 : 0), sw = (anda ? 0.2 * Math.sin(W * ph - k * 0.7) : 0.28 * Math.sin(t * 1.3 - k * 0.6) * Math.max(0, Math.sin(t * 0.4))) * (k + 1) / 4; lat = sw; p.add(new THREE.Vector3(Math.sin(sw) * 0.115, -Math.cos(an) * 0.115, -Math.sin(an) * 0.115)); P.push(p.clone()); }
    Cd.tubo.userData.poe(P); Cd.tufo.position.copy(p); Cd.tufo.rotation.set(0, 0, lat); }
  R.root.updateMatrixWorld(true); return R; }

/* queda: tomba para o lado da perna ferida, apoiado nos pés desse lado */
function elQueda(R, t, opt) { opt = opt || {}; elPose(R, 'parado', 0); const lado = (opt.perna | 0) % 2 ? 1 : -1, p0 = Math.min(1, Math.max(0, t / 1.5)), p = p0 * p0 * (3 - 2 * p0), th = -lado * 1.3 * p, px = lado * 0.22 * R.esc;
  R.root.rotation.set(0, R.root.rotation.y, th); R.root.position.x += px - px * Math.cos(th); R.root.position.y += -px * Math.sin(th) - 0.02 * p;
  if (R.orelhaE) R.orelhaE.rotation.y = R._abre; if (R.orelhaD) R.orelhaD.rotation.y = -R._abre; elTromba(R, 0.5 * p, Array(R._tromba.NT).fill(0.06 * p), 0); R.root.updateMatrixWorld(true); return R; }

/* o elefante entra no lugar do cavalo em todas as funções que montam e animam o bicho */
if (typeof Nae !== 'undefined' && typeof buildHorse === 'function') {
  Nae.gancho('buildHorse', 'elefante.modelo', function (next, pel, raca) { const sp = String(pel).split(':'), rc = raca || sp[1]; if (rc && typeof CAV !== 'undefined' && CAV.racas[rc] && CAV.racas[rc].elefante) return elBuild(sp[0], rc); return next(pel, raca); }, 44136);
  if (typeof cavPose === 'function') Nae.gancho('cavPose', 'elefante.pose', function (next, R, nome, t, opt) { if (R && R.elef) return elPose(R, nome, t, opt); return next(R, nome, t, opt); }, 44137);
  if (typeof cavQueda === 'function') Nae.gancho('cavQueda', 'elefante.queda', function (next, R, t, opt) { if (R && R.elef) return elQueda(R, t, opt); return next(R, t, opt); }, 44137);
  if (typeof cavEmpina === 'function') Nae.gancho('cavEmpina', 'elefante.barre', function (next, R, t) { if (R && R.elef) { const up = (typeof cavFase === 'function' ? cavFase(t, 0, 0.5) * (1 - cavFase(t, 1.3, 1.9)) : 0); return elPose(R, 'parado', t, { ergue: up }); } return next(R, t); }, 44137); }
/* o cavaleiro senta na torre (Índia) ou no pescoço (Cartago) */
if (typeof Nae !== 'undefined' && typeof cavRiderPoe === 'function') Nae.gancho('cavRiderPoe', 'elefante.assento', function (next, R, E, ...a) { const v = next(R, E, ...a); try { if (R && R._assento && E && E.R && E.R.root) { E.R.root.position.y += R._assento.y - CVR.sela; E.R.root.position.z = R._assento.z; } } catch (e) {} return v; }, 44138);
