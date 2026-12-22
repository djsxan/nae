// ============================================================
//  ELEFANTE DE GUERRA: modelo e esqueleto próprios (etapa 8, entrega 5, refeito em 22/12)
//  Medidas em alturas de ombro (o ombro fica em y = 1); o root escala para o tamanho do jogo.
//  Dois tipos:
//   · asiatico (Índia): cabeça com dois domos e o topo acima do lombo, orelhas menores, lombo arqueado, torre de madeira;
//   · africano (Cartago): um domo só, orelhas enormes, lombo selado (alto no ombro e no quadril), condutor no pescoço.
//  Pernas em coluna; o joelho dobra para a frente (o da frente é o pulso, o de trás é o joelho de verdade).
//  O passo é o andar lateral do elefante (TE, FE, TD, FD), lento e balançado; tromba, orelhas e cauda mexem.
//  A armadura é de placas pequenas em painéis com borda de veludo, como as armaduras indianas de elefante.
// ============================================================
const ELF = {
  asiatico: { esc: 1.6, pele: '#67625d', placa: '#9aa1aa', placaMt: 0.45, presa: 0.3, torre: 1,
    corpo: [[-0.67, 0.80, 0.62, 0.06], [-0.63, 0.86, 0.52, 0.17], [-0.56, 0.91, 0.48, 0.22], [-0.45, 0.95, 0.46, 0.245], [-0.3, 0.985, 0.45, 0.26], [-0.15, 1.0, 0.44, 0.265], [0.0, 1.01, 0.44, 0.265], [0.15, 1.0, 0.45, 0.26], [0.3, 0.98, 0.49, 0.25], [0.42, 0.95, 0.52, 0.235], [0.52, 0.92, 0.56, 0.21], [0.6, 0.88, 0.6, 0.165], [0.66, 0.84, 0.66, 0.09]],
    orelha: [[0, 0.12], [0.08, 0.15], [0.18, 0.13], [0.26, 0.06], [0.28, -0.04], [0.24, -0.13], [0.16, -0.2], [0.1, -0.26], [0.05, -0.22], [0, -0.12]], orelhaY: 0.0 },
  africano: { esc: 1.38, pele: '#5e5650', placa: '#9a7440', placaMt: 0.4, presa: 0.4, torre: 0,
    corpo: [[-0.67, 0.84, 0.64, 0.055], [-0.63, 0.9, 0.53, 0.16], [-0.56, 0.95, 0.49, 0.2], [-0.45, 0.97, 0.48, 0.22], [-0.3, 0.965, 0.47, 0.235], [-0.15, 0.95, 0.46, 0.24], [0.0, 0.945, 0.46, 0.24], [0.15, 0.955, 0.47, 0.235], [0.3, 0.98, 0.5, 0.23], [0.42, 0.985, 0.53, 0.215], [0.52, 0.96, 0.57, 0.19], [0.6, 0.91, 0.61, 0.15], [0.66, 0.86, 0.67, 0.08]],
    orelha: [[0, 0.2], [0.15, 0.27], [0.32, 0.24], [0.45, 0.1], [0.47, -0.1], [0.4, -0.27], [0.25, -0.38], [0.13, -0.43], [0.05, -0.31], [0, -0.16]], orelhaY: 0.07 } };
const ELY0 = 0.72, ELN = [0, 0.88, 0.5];   /* altura da coluna; pivô do pescoço (no modelo) */
const ELG = { parado: { d: 1, s: 0, a: 0, b: 0, r: 0 }, passo: { d: 0.7, s: 0.32, a: 0.07, b: 0.01, r: 0.02 }, trote: { d: 0.56, s: 0.46, a: 0.1, b: 0.018, r: 0.032 }, galope: { d: 0.5, s: 0.52, a: 0.12, b: 0.022, r: 0.036 }, disparada: { d: 0.5, s: 0.52, a: 0.12, b: 0.022, r: 0.036 } };
const ELPE = [[-1, 1, 0.25], [1, 1, 0.75], [-1, 0, 0], [1, 0, 0.5]];   /* FE, FD, TE, TD: lado, frente, fase do andar lateral */

/* junta várias geometrias (cada uma com a sua matriz) numa só, para as centenas de placas da armadura */
function elJunta(L) { const P = [], N = [], I = []; let off = 0; for (const [g0, m] of L) { const g = g0.clone().applyMatrix4(m), p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } const ix = g.index ? g.index.array : [...Array(p.length / 3).keys()]; for (const i of ix) I.push(i + off); off += p.length / 3; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
/* placa orientada pela normal (n) e pelo comprimento (t), afastada da pele */
function elPlaca(L, geo, p, n, t, sobe) { const a = t.clone().normalize(), b = new THREE.Vector3().crossVectors(a, n).normalize(), nn = new THREE.Vector3().crossVectors(b, a); const m = new THREE.Matrix4().makeBasis(nn, b, a); m.setPosition(p.clone().addScaledVector(nn, sobe || 0.012)); L.push([geo, m]); }

/* tubo que se refaz a cada pose: pontos de controle e raios; anéis por Catmull-Rom */
function elTubo(par, m, raios, ref) { const N = 16, SUB = 4, nk = raios.length, nr = (nk - 1) * SUB + 1, I = [], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nr * N * 3), 3));
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; I.push(a, a + N, b, b, a + N, b + N); } g.setIndex(I); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; ms.frustumCulled = false; par.add(ms);
  const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t), F = ref || new THREE.Vector3(0, 0, 1), T = new THREE.Vector3(), S = new THREE.Vector3(), D = new THREE.Vector3(), q = new THREE.Vector3();
  ms.userData.poe = (P, R2) => { const r = R2 || raios, pos = g.attributes.position.array; for (let i = 0; i < nr; i++) { const s = i / SUB, a = Math.min(nk - 2, Math.floor(s)), t = s - a, i0 = Math.max(0, a - 1), i3 = Math.min(nk - 1, a + 2), p = [P[i0], P[a], P[a + 1], P[i3]];
      q.set(cr(p[0].x, p[1].x, p[2].x, p[3].x, t), cr(p[0].y, p[1].y, p[2].y, p[3].y, t), cr(p[0].z, p[1].z, p[2].z, p[3].z, t)); const rr = cr(r[i0], r[a], r[a + 1], r[i3], t);
      T.copy(P[a + 1]).sub(P[a]).normalize(); S.crossVectors(F, T).normalize(); if (S.lengthSq() < 0.5) S.set(1, 0, 0); D.crossVectors(T, S).normalize();
      for (let j = 0; j < N; j++) { const an = j / N * Math.PI * 2, cx = Math.cos(an) * rr, cz = Math.sin(an) * rr; pos[(i * N + j) * 3] = q.x + S.x * cx + D.x * cz; pos[(i * N + j) * 3 + 1] = q.y + S.y * cx + D.y * cz; pos[(i * N + j) * 3 + 2] = q.z + S.z * cx + D.z * cz; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  return ms; }

function elBuild(pel, raca) { const B = CAV.racas[raca] || {}, E = ELF[B.tipo] || ELF.asiatico, V = (x, y, z) => new THREE.Vector3(x, y, z), M = (c, r, mt, o) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r == null ? 0.85 : r, metalness: mt || 0 }, o || {})),
    C = (typeof CAV !== 'undefined' && CAV.pelagens[pel]) || {}, pele = typeof cavMat === 'function' ? cavMat(C.corpo || E.pele, 'leather') : M(E.pele), peleD = (() => { const m = pele.clone(); m.side = THREE.DoubleSide; return m; })(), escura = M(C.focinho || '#3e3a36', 0.9),
    marfim = M('#ebe0c4', 0.45), placa = M(E.placa, 0.42, E.placaMt), latao = M('#c09a48', 0.38, 0.7), veludo = M('#7a1420', 0.9), madeira = M('#6a4424', 0.8), ouro = M('#d0a848', 0.35, 0.8), olhoM = M('#0c0806', 0.3);
  const R = { root: new THREE.Group(), pel, raca, elef: B.tipo || 'asiatico', legs: [], tail: [], crina: [], mechas: [], cabelo: [], pernas: [], h0: ELY0, dy: 0, esc: E.esc, _E: E }, root = R.root;
  const col = new THREE.Group(); col.position.set(0, ELY0, 0); root.add(col); R.coluna = R.pelve = R.peito = col; R._col0 = ELY0;
  /* corpo: anéis [z, topo, barriga, meia-largura] → [z, centro, largura, altura] na coluna */
  const TR = E.corpo.map(([z, top, bot, w]) => [z, (top + bot) / 2 - ELY0, w, (top - bot) / 2]); R.tronco = typeof cavDenso === 'function' ? cavDenso(TR, 4) : TR;
  cavCasca(col, TR, pele, 'z', 40, 3);
  for (const sx of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), pele); o.scale.set(0.5, 1.2, 0.9); o.position.set(sx * 0.15, 0.06 - 0.14, 0.38); col.add(o); const c = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), pele); c.scale.set(0.5, 1.3, 0.95); c.position.set(sx * 0.15, 0.08 - 0.16, -0.43); col.add(c); }   /* espádua e coxa por baixo da pele */
  /* pescoço curto e cabeça: pesc1 → pesc2 → cab → hd (como no cavalo, para o resto do jogo achar as juntas) */
  const p1 = new THREE.Group(); p1.position.set(0, ELN[1] - ELY0, ELN[2]); col.add(p1); const p2 = new THREE.Group(); p1.add(p2); const cab = new THREE.Group(); p2.add(cab); const hd = new THREE.Group(); cab.add(hd); R.pesc1 = p1; R.pesc2 = p2; R.cab = cab; R.hd = hd;
  { const nk = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), pele); nk.scale.set(0.85, 1, 0.8); nk.position.set(0, -0.06, -0.06); p1.add(nk); }   /* nuca grossa: a cabeça encosta no corpo */
  const H = [[-0.32, 0.31, 0.075, 0.07], [-0.28, 0.29, 0.1, 0.09], [-0.21, 0.26, 0.14, 0.13], [-0.13, 0.23, 0.18, 0.17], [-0.04, 0.21, 0.2, 0.2], [0.05, 0.2, 0.2, 0.21], [0.12, 0.19, 0.18, 0.19], [0.17, 0.18, 0.12, 0.13], [0.19, 0.18, 0.02, 0.02]];
  cavCasca(hd, H, pele, 'y', 28, 3);
  if (R.elef === 'asiatico') for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), pele); d.scale.set(1, 0.75, 1.1); d.position.set(sx * 0.07, 0.15, 0.22); hd.add(d); }   /* dois domos */
  else { const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), pele); d.scale.set(1.15, 0.55, 1.12); d.position.set(0, 0.13, 0.21); hd.add(d); }   /* um domo só */
  for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), pele); c.position.set(sx * 0.12, -0.16, 0.3); hd.add(c);
    const ol = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), escura); ol.scale.set(0.5, 0.8, 1.1); ol.position.set(sx * 0.152, -0.02, 0.33); hd.add(ol); const ob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), olhoM); ob.position.set(sx * 0.162, -0.02, 0.335); hd.add(ob); }   /* bochechas e olhos pequenos */
  { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), pele); lb.scale.set(1.2, 0.55, 1); lb.position.set(0, -0.33, 0.32); hd.add(lb); }   /* lábio de baixo */
  /* presas: curvam para a frente e para cima */
  for (const sx of [-1, 1]) { const Lp = E.presa, b = V(sx * 0.075, -0.27, 0.33), pts = [b, b.clone().add(V(sx * 0.02, -0.07, 0.1).multiplyScalar(Lp / 0.3)), b.clone().add(V(sx * 0.04, -0.1, 0.2).multiplyScalar(Lp / 0.3)), b.clone().add(V(sx * 0.05, -0.07, 0.3).multiplyScalar(Lp / 0.3))];
    const tb = elTubo(hd, marfim, [0.03, 0.026, 0.018, 0.006], V(1, 0, 0)); tb.userData.poe(pts); }
  /* orelhas: pivô na borda da frente, achatadas, um pouco para fora; abanam */
  for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.17, -0.02 + E.orelhaY, 0.14); hd.add(piv); const O = E.orelha, cvO = new THREE.CatmullRomCurve3(O.map(([u, v]) => new THREE.Vector3(u, v, 0)), true), sh = new THREE.Shape(cvO.getPoints(48).slice(0, -1).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)));
    const eg = new THREE.ShapeGeometry(sh, 12), ep = eg.attributes.position; for (let n = 0; n < ep.count; n++) { const u = ep.getX(n), v = ep.getY(n); ep.setXYZ(n, sx * (0.015 * u + 0.05 * u * u), v, -u); } eg.computeVertexNormals();
    const o = new THREE.Mesh(eg, peleD); o.castShadow = true; piv.add(o); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, (O[0][1] - O[O.length - 1][1]), 8), pele); bd.position.set(0, (O[0][1] + O[O.length - 1][1]) / 2, 0); piv.add(bd); R[sx < 0 ? 'orelhaE' : 'orelhaD'] = piv; }
  /* tromba: cadeia calculada a cada pose; rugas e placas acompanham */
  const NT = 12, rT = [...Array(NT + 1).keys()].map(k => 0.085 - 0.05 * k / NT), tromba = elTubo(hd, pele, rT, V(1, 0, 0)), ponta = new THREE.Mesh(new THREE.SphereGeometry(rT[NT], 10, 8), pele); hd.add(ponta);
  const rugas = []; for (let k = 1; k < NT; k += 1) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 4, 18), escura); hd.add(rg); rugas.push([k, rg]); }
  const tPl = []; for (let k = 0; k < 6; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.11 - k * 0.007, 0.06, 0.012), placa); hd.add(pl); tPl.push(pl); }
  R._tromba = { NT, L: 0.046, base: V(0, -0.29, 0.33), rT, tromba, ponta, rugas, tPl };
  /* cauda: corda com tufo */
  { let pai = new THREE.Group(); pai.position.set(0, 0.14, -0.65); pai.rotation.x = 0.35; col.add(pai); for (let k = 0; k < 4; k++) { R.tail.push(pai); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02 - k * 0.003, 0.023 - k * 0.003, 0.1, 8), pele); c.position.y = -0.05; pai.add(c); const j = new THREE.Mesh(new THREE.SphereGeometry(0.02 - k * 0.003, 8, 6), pele); pai.add(j); const nx = new THREE.Group(); nx.position.y = -0.1; nx.rotation.x = 0.05; pai.add(nx); pai = nx; }
    const tf = M('#2a2624', 0.95); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.08, 4), tf); c.position.set(Math.cos(a) * 0.008, -0.03, Math.sin(a) * 0.008); c.rotation.set(Math.PI + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); pai.add(c); } }
  /* pernas: âncora na coluna, joelho calculado, pé redondo sempre reto no chão */
  for (const [lado, f] of ELPE) { const anc = V(lado * 0.15, (f ? 0.78 : 0.8) - ELY0, f ? 0.38 : -0.42), L1 = f ? 0.46 : 0.4, L2 = f ? 0.25 : 0.33, pe0 = V(lado * 0.17, 0.1, f ? 0.4 : -0.44);
    const tubo = elTubo(root, pele, f ? [0.15, 0.14, 0.12, 0.098, 0.096, 0.11] : [0.17, 0.16, 0.135, 0.106, 0.096, 0.11]);
    const pe = new THREE.Group(); root.add(pe); const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.114, 0.1, 22), pele); pd.position.y = 0.05; pd.castShadow = true; pe.add(pd); const so = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.12, 0.01, 22), escura); so.position.y = 0.005; pe.add(so);
    for (let k = -1.5; k <= 1.5; k++) { const a = k * 0.36, u = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), marfim); u.scale.set(1, 0.7, 0.5); u.position.set(Math.sin(a) * 0.118, 0.022, Math.cos(a) * 0.118); u.rotation.y = a; pe.add(u); }   /* quatro unhas */
    const j = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()]; R.legs.push({ f, lado, j, D: { a: L1, b: L2, c: 0, d: 0.1 }, base: [anc.x, anc.y + ELY0, anc.z], anc, L1, L2, pe0, tubo, pe, alvo: pe0.clone(), ergue: 0 }); }
  R.pernas.push(() => elPernas(R));
  /* armadura de placas: painéis dos lados, peito, testa e tromba; veludo com franja embaixo */
  { const L = [], LL = [], LV = [], g = new THREE.BoxGeometry(0.012, 0.05, 0.048), gL = new THREE.BoxGeometry(0.014, 0.014, 0.05), gV = new THREE.BoxGeometry(0.016, 0.04, 0.056), anel = z => { const T = R.tronco; for (let i = 0; i < T.length - 1; i++) if (z <= T[i + 1][0]) { const t = (z - T[i][0]) / (T[i + 1][0] - T[i][0]); return T[i].map((v, k) => v + (T[i + 1][k] - v) * t); } return T[T.length - 1]; };
    const a0 = E.torre ? 1.0 : 1.2, a1 = E.torre ? -0.5 : 0.05;
    for (let z = -0.54; z <= (E.torre ? 0.62 : 0.4); z += 0.05) { const [, yc, rx, ry] = anel(z); if (rx < 0.1) continue; for (const sx of [-1, 1]) { let a = a0, linha = 0; while (a > a1) { const ex = rx * 1.035, ey = ry * 1.035, p = V(sx * ex * Math.cos(a), yc + ey * Math.sin(a), z), n = V(sx * Math.cos(a) / ex, Math.sin(a) / ey, 0).normalize(), t = V(0, 0, 1);
          const arco = Math.hypot(ex * Math.sin(a), ey * Math.cos(a)) || 0.1; elPlaca(linha % 5 === 4 ? LL : L, linha % 5 === 4 ? gL : g, p, n, t, 0.01 + (linha % 2) * 0.004); a -= 0.052 / arco; linha++; }
        const p = V(sx * rx * 1.05 * Math.cos(a1), yc + ry * 1.05 * Math.sin(a1), z), n = V(sx * Math.cos(a1) / rx, Math.sin(a1) / ry, 0).normalize(); elPlaca(LV, gV, p, n, V(0, 0, 1), 0.012); } }   /* barra de veludo no fim do painel */
    /* testa e rosto: placas na frente da cabeça, com os olhos de fora */
    const nCorpo = L.length, anH = y => { for (let i = 0; i < H.length - 1; i++) if (y <= H[i + 1][0]) { const t = (y - H[i][0]) / (H[i + 1][0] - H[i][0]); return H[i].map((v, k) => v + (H[i + 1][k] - v) * t); } return H[H.length - 1]; };
    for (let y = -0.25; y <= 0.15; y += 0.05) { const [, zc, w, d] = anH(y); for (let th = -1.15; th <= 1.15; th += 0.052 / Math.max(0.08, w)) { const x = w * 1.04 * Math.sin(th); if (Math.abs(x) > 0.1 && y > -0.08 && y < 0.05) continue; const p = V(x, y, zc + d * 1.04 * Math.cos(th)), n = V(Math.sin(th) / w, 0, Math.cos(th) / d).normalize(); elPlaca(L, g, p, n, V(0, 1, 0).cross(n).cross(n).negate(), 0.005); } }
    const corpoA = new THREE.Group(), cabA = new THREE.Group(); col.add(corpoA); hd.add(cabA);
    const mc = new THREE.Mesh(elJunta(L.slice(0, nCorpo)), placa), mh = new THREE.Mesh(elJunta(L.slice(nCorpo)), placa), plm = new THREE.Mesh(elJunta(LL), latao), pv = new THREE.Mesh(elJunta(LV), veludo); corpoA.add(mc, plm, pv); cabA.add(mh); for (const m of [mc, mh, plm, pv]) { m.castShadow = true; m.receiveShadow = true; }
    /* franja dourada embaixo dos painéis */
    for (let z = -0.5; z <= (E.torre ? 0.58 : 0.38); z += 0.06) { const [, yc, rx, ry] = anel(z); if (rx < 0.1) continue; for (const sx of [-1, 1]) { const fj = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.012), ouro); fj.position.set(sx * rx * 1.05 * Math.cos(a1 - 0.07), yc + ry * 1.05 * Math.sin(a1 - 0.07) - 0.02, z); col.add(fj); } } }
  /* torre indiana sobre a manta, ou o assento do condutor no pescoço (Cartago) */
  const topo = (() => { let m = -1; for (const r of R.tronco) if (Math.abs(r[0]) < 0.1) m = Math.max(m, r[1] + r[3]); return m; })();
  if (E.torre) { const T = new THREE.Group(); T.position.set(0, topo + 0.03, -0.02); col.add(T);
    const pano = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.6), veludo); pano.position.y = -0.01; T.add(pano); for (const sx of [-1, 1]) { const ld = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.26, 0.6), veludo); ld.position.set(sx * 0.285, -0.13, 0); ld.rotation.z = sx * 0.22; T.add(ld); const bo = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.03, 0.62), ouro); bo.position.set(sx * 0.315, -0.26, 0); bo.rotation.z = sx * 0.22; T.add(bo); }   /* manta (gaddi) */
    const piso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.48), madeira); piso.position.y = 0.025; T.add(piso);
    for (const [x, z] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), madeira); p.position.set(x, 0.19, z); T.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), ouro); b.position.set(x, 0.35, z); T.add(b); }
    for (const [w, d, x, z] of [[0.42, 0.016, 0, -0.22], [0.42, 0.016, 0, 0.22], [0.016, 0.46, -0.2, 0], [0.016, 0.46, 0.2, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.13, d), madeira); r.position.set(x, 0.11, z); T.add(r); const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.022, d + 0.004), ouro); fr.position.set(x, 0.18, z); T.add(fr);
      const n = Math.round(Math.max(w, d) / 0.07); for (let k = 0; k < n; k++) { if (k % 2) continue; const u = -0.5 + (k + 0.5) / n, me = new THREE.Mesh(new THREE.BoxGeometry(w > d ? Math.max(w, d) / n : w + 0.004, 0.045, w > d ? d + 0.004 : Math.max(w, d) / n), madeira); me.position.set(x + (w > d ? u * w : 0), 0.21, z + (w > d ? 0 : u * d)); T.add(me); } }   /* paredes com ameias e friso dourado */
    R._torre = T; R._assento = { y: T.position.y + 0.05, z: T.position.z }; }
  else { const [, yc, rx, ry] = R.tronco.reduce((u, v) => Math.abs(v[0] - 0.36) < Math.abs(u[0] - 0.36) ? v : u), S = new THREE.Group(); S.position.set(0, yc + ry + 0.012, 0.36); col.add(S);
    const tp = new THREE.Mesh(new THREE.BoxGeometry(rx * 1.3, 0.025, 0.28), veludo); S.add(tp); for (const sx of [-1, 1]) { const ld = new THREE.Mesh(new THREE.BoxGeometry(0.014, ry * 0.8, 0.28), veludo); ld.position.set(sx * rx * 0.72, -ry * 0.38, 0); ld.rotation.z = sx * 0.35; S.add(ld); const bo = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.025, 0.29), ouro); bo.position.set(sx * rx * 0.86, -ry * 0.76, 0); bo.rotation.z = sx * 0.35; S.add(bo); }
    R._assento = { y: S.position.y + 0.012, z: 0.36 }; }   /* manta do condutor no pescoço */
  root.scale.setScalar(E.esc); R._ar = 0; elPose(R, 'parado', 0); return R; }

/* pernas: dois ossos por perna, joelho para a frente; pé sempre reto */
function elPernas(R) { const col = R.coluna; col.updateMatrix(); const A = new THREE.Vector3(), d = new THREE.Vector3(), pp = new THREE.Vector3(), K = new THREE.Vector3(), F = new THREE.Vector3(0, 0, 1);
  for (const L of R.legs) { A.copy(L.anc).applyMatrix4(col.matrix); const T = L.alvo; d.copy(T).sub(A); let dist = d.length(); const mx = (L.L1 + L.L2) * 0.995; if (dist > mx) { d.setLength(mx); dist = mx; } d.normalize();
    const ca = Math.max(-1, Math.min(1, (L.L1 * L.L1 + dist * dist - L.L2 * L.L2) / (2 * L.L1 * dist))), sa = Math.sqrt(1 - ca * ca); pp.copy(F).addScaledVector(d, -F.dot(d)).normalize();
    K.copy(A).addScaledVector(d, L.L1 * ca).addScaledVector(pp, L.L1 * sa); const T2 = A.clone().addScaledVector(d, dist);
    L.tubo.userData.poe([A.clone().add(new THREE.Vector3(0, 0.14, 0)), A.clone(), A.clone().lerp(K, 0.5), K.clone(), K.clone().lerp(T2, 0.5), T2.clone()]);
    L.pe.position.set(T2.x, T2.y - 0.1, T2.z); L.pe.rotation.set(-0.35 * L.ergue, 0, 0); } }

/* tromba: ângulo de cada gomo a partir da vertical; side = balanço de lado */
function elTromba(R, a0, curva, lado, ponta) { const Tb = R._tromba, P = [Tb.base.clone()], dir = new THREE.Vector3(); let th = a0;
  for (let k = 0; k < Tb.NT; k++) { th += curva[k] || 0; const sx = lado * Math.sin(k / Tb.NT * Math.PI * 0.9); dir.set(sx * 0.35, -Math.cos(th), Math.sin(th)).normalize(); P.push(P[k].clone().addScaledVector(dir, Tb.L)); }
  Tb.tromba.userData.poe(P); Tb.ponta.position.copy(P[Tb.NT]);
  for (const [k, rg] of Tb.rugas) { const t = P[k + 1].clone().sub(P[k - 1]).normalize(); rg.position.copy(P[k]); rg.scale.setScalar(Tb.rT[k] * 1.005); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), t); }
  Tb.tPl.forEach((pl, k) => { const t = P[k + 1].clone().sub(P[k]).normalize(), fr = new THREE.Vector3(0, t.z, -t.y).normalize(); if (fr.z < 0) fr.negate(); const s = new THREE.Vector3().crossVectors(t, fr).normalize(); pl.position.copy(P[k]).lerp(P[k + 1], 0.5).addScaledVector(fr, Tb.rT[k] * 0.92); pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(s, t, new THREE.Vector3().crossVectors(s, t))); pl.visible = k < 5; });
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
  const ab = anda ? (nome === 'passo' ? 0.12 : 0.35) + 0.1 * Math.sin(W * ph * 2) : 0.1 + 0.18 * Math.max(0, Math.sin(t * 1.7)) * Math.max(0, Math.sin(t * 0.37)), ab2 = ab + 0.7 * up;
  if (R.orelhaE) R.orelhaE.rotation.set(0, (0.12 + ab2), 0); if (R.orelhaD) R.orelhaD.rotation.set(0, -(0.12 + ab2 + (anda ? 0 : 0.05 * Math.sin(t * 2.1))), 0);
  /* tromba: pendurada com a ponta enrolada; balança no passo; erguida quando barre */
  const cv = [], NT = R._tromba.NT; for (let k = 0; k < NT; k++) cv.push(up ? 0.05 + 0.28 * up : (k > NT - 4 ? 0.22 : 0.004));
  const a0 = up ? 0.3 + 0.9 * up : 0.08 + (anda ? 0.1 * Math.sin(W * ph - 0.6) : 0.06 * Math.sin(t * 0.9)), lado = anda ? 0.16 * Math.sin(W * ph - 1.2) : 0.1 * Math.sin(t * 0.55);
  elTromba(R, a0, cv, lado * (1 - up));
  /* cauda: balança */
  for (let k = 0; k < R.tail.length; k++) { R.tail[k].rotation.z = (anda ? 0.18 * Math.sin(W * ph - k * 0.7) : 0.25 * Math.sin(t * 1.3 - k * 0.6) * Math.max(0, Math.sin(t * 0.4))) * (k ? 1 : 0.5); }
  R.root.updateMatrixWorld(true); return R; }

/* queda: tomba para o lado da perna ferida, apoiado nos pés desse lado */
function elQueda(R, t, opt) { opt = opt || {}; elPose(R, 'parado', 0); const lado = (opt.perna | 0) % 2 ? 1 : -1, p0 = Math.min(1, Math.max(0, t / 1.5)), p = p0 * p0 * (3 - 2 * p0), th = -lado * 1.3 * p, px = lado * 0.22 * R.esc;
  R.root.rotation.set(0, R.root.rotation.y, th); R.root.position.x += px - px * Math.cos(th); R.root.position.y += -px * Math.sin(th) - 0.02 * p;
  if (R.orelhaE) R.orelhaE.rotation.y = 0.05; if (R.orelhaD) R.orelhaD.rotation.y = -0.05; elTromba(R, 0.5 * p, Array(R._tromba.NT).fill(0.06 * p), 0); R.root.updateMatrixWorld(true); return R; }

/* o elefante entra no lugar do cavalo em todas as funções que montam e animam o bicho */
if (typeof Nae !== 'undefined' && typeof buildHorse === 'function') {
  Nae.gancho('buildHorse', 'elefante.modelo', function (next, pel, raca) { const sp = String(pel).split(':'), rc = raca || sp[1]; if (rc && typeof CAV !== 'undefined' && CAV.racas[rc] && CAV.racas[rc].elefante) return elBuild(sp[0], rc); return next(pel, raca); }, 44136);
  if (typeof cavPose === 'function') Nae.gancho('cavPose', 'elefante.pose', function (next, R, nome, t, opt) { if (R && R.elef) return elPose(R, nome, t, opt); return next(R, nome, t, opt); }, 44137);
  if (typeof cavQueda === 'function') Nae.gancho('cavQueda', 'elefante.queda', function (next, R, t, opt) { if (R && R.elef) return elQueda(R, t, opt); return next(R, t, opt); }, 44137);
  if (typeof cavEmpina === 'function') Nae.gancho('cavEmpina', 'elefante.barre', function (next, R, t) { if (R && R.elef) { const up = (typeof cavFase === 'function' ? cavFase(t, 0, 0.5) * (1 - cavFase(t, 1.3, 1.9)) : 0); return elPose(R, 'parado', t, { ergue: up }); } return next(R, t); }, 44137); }
/* o cavaleiro senta na torre (Índia) ou no pescoço (Cartago) */
if (typeof Nae !== 'undefined' && typeof cavRiderPoe === 'function') Nae.gancho('cavRiderPoe', 'elefante.assento', function (next, R, E, ...a) { const v = next(R, E, ...a); try { if (R && R._assento && E && E.R && E.R.root) { E.R.root.position.y += R._assento.y - CVR.sela; E.R.root.position.z = R._assento.z; } } catch (e) {} return v; }, 44138);
