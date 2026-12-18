// ============================================================
//  CAVALO ARTICULADO (protótipo 03/12): esqueleto próprio com coluna, pescoço em dois segmentos, cabeça, cauda em
//  corrente e quatro pernas com todas as articulações (frente: ombro, cotovelo, joelho, boleto e casco; trás: quadril,
//  soldra, jarrete, boleto e casco). As pernas são posicionadas por IK de dois ossos com a parte de baixo dobrando
//  (joelho e jarrete) na fase de voo do casco. Andaduras: parado, passo (4 tempos), trote (diagonais), meio-galope
//  (3 tempos) e galope (4 tempos com suspensão). Quedas: a perna atingida dobra, o peso desce para aquele canto, os
//  joelhos tocam o chão e o corpo tomba de lado; pescoço, cabeça e cauda seguem com atraso de mola.
//  v1.359: corpo moldado, raças, crina e cauda soltas, tralha (sela, manta, barda) e vida no parado (ver buildHorse).
// ============================================================
const CAV = {
  escala: 0.9,   /* v1.235.1: cernelha ~0,88 do mundo (1,6 m), sela ~1,55 m, cabeça ~2,3 m; o herói tem ~1,1 (1,9 m) */
  pelagens: { baio: { corpo: '#3e2414', crina: '#1a1410', perna: '#1e1712', focinho: '#3a2a20' }, alazao: { corpo: '#8a4220', crina: '#b0602a', perna: '#8a4220', focinho: '#5a3020' },
    preto: { corpo: '#1e1a18', crina: '#0e0c0a', perna: '#1a1614', focinho: '#2a2420' }, tordilho: { corpo: '#a8a49c', crina: '#d8d4cc', perna: '#5a5650', focinho: '#5a5450' },
    palomino: { corpo: '#d8a858', crina: '#f4ecd8', perna: '#d0a050', focinho: '#7a5a3a' }, pampa: { corpo: '#f0ece4', crina: '#2a2420', perna: '#f0ece4', focinho: '#4a3a30', manchas: '#4a2e1e' } },
  /* medidas em unidades do mundo (o herói tem ~1,1 de altura): cernelha 0,98 */
  frente: { ombro: [0.1, 0.66, 0.36], a: 0.2, b: 0.22, c: 0.19, d: 0.1 },   /* úmero, antebraço, canela, quartela+casco */
  tras: { quadril: [0.1, 0.72, -0.4], a: 0.26, b: 0.27, c: 0.2, d: 0.09 },   /* fêmur, gaskin, canela, quartela+casco */
  andaduras: {   /* fase de cada perna (FE, FD, TE, TD), fração no chão, passada (comprimento), altura do voo, sobe-desce do corpo, ciclos por segundo, velocidade (casas/s) */
    parado: { fase: [0, 0, 0, 0], chao: 1, passo: 0, alt: 0, bob: 0, hz: 0.25, vel: 0 },
    passo: { fase: [0.5, 0, 0.75, 0.25], chao: 0.65, passo: 0.34, alt: 0.07, bob: 0.012, hz: 0.95, vel: 1.6 },
    trote: { fase: [0.5, 0, 0, 0.5], chao: 0.45, passo: 0.48, alt: 0.12, bob: 0.035, hz: 1.45, vel: 3.4 },
    galope: { fase: [0.55, 0.42, 0.12, 0], chao: 0.38, passo: 0.62, alt: 0.16, bob: 0.05, hz: 1.7, vel: 5.4 },
    disparada: { fase: [0.62, 0.5, 0.12, 0], chao: 0.28, passo: 0.8, alt: 0.2, bob: 0.06, hz: 2.1, vel: 8.0 } } };

/* ---- modelo ---- */
function cavMat(cor, tipo, o) { return typeof mat === 'function' ? mat(cor, tipo || 'fur', o) : new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8 }); }
function cavSeg(par, len, r0, r1, m, seg) { const g = new THREE.CylinderGeometry(r1, r0, len, seg || 10, 1); g.translate(0, -len / 2, 0); const ms = new THREE.Mesh(g, m); ms.castShadow = true; par.add(ms); return ms; }
function cavJunta(par, x, y, z) { const j = new THREE.Group(); j.position.set(x, y, z); par.add(j); return j; }
function cavBola(par, r, m, x, y, z, sx, sy, sz) { const ms = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); ms.position.set(x || 0, y || 0, z || 0); ms.scale.set(sx || 1, sy || 1, sz || 1); ms.castShadow = true; par.add(ms); return ms; }
function cavCap(par, r, len, m, x, y, z, sx, sy, sz) { const g = THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(r, len, 8, 16) : new THREE.CylinderGeometry(r, r, len + 2 * r, 16); const ms = new THREE.Mesh(g, m); ms.position.set(x || 0, y || 0, z || 0); ms.scale.set(sx || 1, sy || 1, sz || 1); ms.castShadow = true; par.add(ms); return ms; }
/* ---- modelo (v1.359: corpo moldado) ----
   Cada parte é uma "casca": anéis elípticos ao longo de um eixo, ligados numa malha lisa. O tronco vem em três cascas que se
   sobrepõem (garupa na pelve, barril na coluna, peito no peito), para dobrar junto com o galope. Pescoço com crista, cabeça
   com ganacha, chanfro e focinho, orelhas em folha, pernas com músculo em cima e canela fina com tendão, boleto, quartela e
   casco largo com coroa. Crina e cauda em mechas soltas (R.crina, R.mechas) que o cavalPose balança.
   Raças (CAV.racas): mudam altura das pernas, largura, ossatura, cabeça, pescoço e crina. Selas, mantas e bardas: cavTralha. */
CAV.racas = {
  sela: { n: 'De sela', esc: 0.9, perna: 1, larg: 1, osso: 1, cab: 1, pesc: 1, crina: 1, pena: 0 },
  corredor: { n: 'Corredor', esc: 0.88, perna: 1.1, larg: 0.86, osso: 0.85, cab: 0.92, pesc: 1.1, crina: 0.75, pena: 0 },
  guerra: { n: 'De guerra', esc: 0.95, perna: 1, larg: 1.12, osso: 1.15, cab: 1.02, pesc: 1.02, crina: 1.15, pena: 0.4, arco: 0.12 },
  tiro: { n: 'De tiro', esc: 1.0, perna: 0.94, larg: 1.32, osso: 1.45, cab: 1.15, pesc: 0.92, crina: 1.25, pena: 1, romano: 1 } };
/* malha de anéis: eixo 'z' (anéis [z, y, rx, ry]) ou 'y' (anéis [y, z, rx, rz]); as pontas fecham */
function cavCasca(par, aneis, m, eixo, seg) {
  const N = seg || 18, P = [], I = [], A = aneis, n = A.length;
  for (let a = 0; a < n; a++) { const [s, c, rx, rr] = A[a]; for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2, cx = Math.cos(t) * rx, cs = Math.sin(t) * rr; if (eixo === 'y') P.push(cx, s, c + cs); else P.push(cx, c + cs, s); } }
  const pa = P.length / 3; { const [s, c] = A[0]; eixo === 'y' ? P.push(0, s, c) : P.push(0, c, s); } const pb = P.length / 3; { const [s, c] = A[n - 1]; eixo === 'y' ? P.push(0, s, c) : P.push(0, c, s); }
  for (let a = 0; a < n - 1; a++) for (let k = 0; k < N; k++) { const i0 = a * N + k, i1 = a * N + (k + 1) % N, j0 = i0 + N, j1 = i1 + N; if (eixo === 'y') I.push(i0, j0, j1, i0, j1, i1); else I.push(i0, j1, j0, i0, i1, j1); }   /* faces para fora */
  for (let k = 0; k < N; k++) { const a0 = k, a1 = (k + 1) % N, b0 = (n - 1) * N + k, b1 = (n - 1) * N + (k + 1) % N; if (eixo === 'y') I.push(pa, a0, a1, pb, b1, b0); else I.push(pa, a1, a0, pb, b0, b1); }
  const U = []; for (let a = 0; a < n; a++) for (let k = 0; k < N; k++) U.push(k / N, a / Math.max(1, n - 1)); U.push(0, 0, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; }
/* mecha de crina ou de cauda: fita afinando, presa pela raiz */
function cavMecha(par, len, w, m, x, y, z) { const j = cavJunta(par, x, y, z); cavCasca(j, [[0, 0, w * 0.55, w * 0.25], [-len * 0.35, 0, w * 0.5, w * 0.22], [-len * 0.75, 0, w * 0.32, w * 0.15], [-len, 0, w * 0.06, w * 0.04]], m, 'y', 6); return j; }
function buildHorse(pel, raca) {
  const sp = String(pel).split(':'); pel = sp[0]; raca = raca || sp[1] || 'sela';
  const B = CAV.racas[raca] || CAV.racas.sela, C = CAV.pelagens[pel] || CAV.pelagens.baio, corpo = cavMat(C.corpo, 'fur'), crina = cavMat(C.crina, 'fur'), perna = cavMat(C.perna, 'fur'), casco = cavMat('#2a2420', 'leather'), coroa = cavMat(C.perna === C.corpo ? '#3a3028' : C.perna, 'fur'), foc = cavMat(C.focinho, 'skin'), olho = cavMat('#0c0806', 'gem'), brilho = new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), narina = cavMat('#140c08', 'skin');
  const W = B.larg, O = B.osso, dy = (B.perna - 1) * 0.72, h0 = 0.7 + dy;
  const R = { root: new THREE.Group(), pel, raca, legs: [], tail: [], crina: [], mechas: [], h0, dy }, root = R.root;
  /* tronco em três cascas; anéis em coordenadas do mundo (z, topo-base) convertidas para cada junta */
  const pelve = cavJunta(root, 0, h0, -0.3); R.pelve = pelve; const coluna = cavJunta(pelve, 0, 0, 0.28); R.coluna = coluna; const peito = cavJunta(coluna, 0, 0, 0.3); R.peito = peito;
  const T = [[-0.61, 0.74, 0.03, 0.03], [-0.585, 0.735, 0.11, 0.13], [-0.53, 0.725, 0.17, 0.19], [-0.45, 0.715, 0.2, 0.215], [-0.36, 0.705, 0.205, 0.222], [-0.24, 0.695, 0.2, 0.214], [-0.12, 0.685, 0.195, 0.205], [0, 0.675, 0.2, 0.205], [0.12, 0.68, 0.2, 0.215], [0.22, 0.695, 0.19, 0.235], [0.31, 0.7, 0.17, 0.225], [0.39, 0.675, 0.135, 0.19], [0.45, 0.645, 0.09, 0.13], [0.49, 0.63, 0.03, 0.04]];
  R.tronco = T.map(([z, y, rx, ry]) => [z + 0.02, y - 0.7, rx * W, ry * (0.94 + 0.06 * O)]); const parte = (j, z0, a, b) => cavCasca(j, T.filter(q => q[0] >= a && q[0] <= b).map(([z, y, rx, ry]) => [z - z0, y - 0.7, rx * W, ry * (0.94 + 0.06 * O)]), corpo, 'z', 22);
  parte(coluna, -0.02, -1, 1);   /* uma peça só, presa na coluna: no galope a pelve e o peito mal inclinam */
  /* músculos: espáduas e coxas por cima do tronco */
  for (const sx of [-1, 1]) { cavBola(peito, 0.1, corpo, sx * 0.105 * W, -0.06, 0.03, 0.62, 1.35, 1.05).rotation.x = -0.35; cavBola(pelve, 0.13, corpo, sx * 0.112 * W, -0.04, -0.17, 0.62, 1.15, 1.0).rotation.x = 0.25; }
  if (C.manchas) { const mm = cavMat(C.manchas, 'fur'), A = R.tronco = T.map(([z, y, rx, ry]) => [z + 0.02, y - 0.7, rx * W, ry * (0.94 + 0.06 * O)]); for (const [z, an, r, e] of [[-0.3, 0.5, 0.11, 1.3], [-0.42, 1.25, 0.08, 1], [0.08, 2.2, 0.12, 0.9], [0.28, 0.35, 0.08, 1.2], [-0.12, 2.75, 0.09, 1.1], [0.12, 0.9, 0.06, 1]]) { const q = A.reduce((m, x) => Math.abs(x[0] - z) < Math.abs(m[0] - z) ? x : m), px = Math.cos(an) * q[2], py = q[1] + Math.sin(an) * q[3], bl = cavBola(coluna, r, mm, px * 0.985, py * 0.985 + q[1] * 0.015, z - 0.02, 1, e, 1.25); bl.lookAt(new THREE.Vector3(px * 3, q[1] + Math.sin(an) * q[3] * 3, z - 0.02).applyMatrix4(coluna.matrixWorld)); bl.scale.set(1, e, 0.18); } }   /* malhas do pampa: manchas grudadas no pelo */
  /* pescoço: crista atrás (lado -z da junta), mais grosso na base; a raça de guerra arqueia */
  const pesc1 = cavJunta(peito, 0, 0.1, 0.08); R.pesc1 = pesc1; pesc1.rotation.x = 0.7; const L1 = 0.3 * B.pesc, L2 = 0.24 * B.pesc, ar = B.arco || 0;
  cavCasca(pesc1, [[-0.16, -0.03, 0.15 * W, 0.2], [-0.06, -0.02, 0.145 * W, 0.2], [0.05, -0.01, 0.13 * W, 0.18], [0.15, -0.004 - ar * 0.1, 0.112 * W, 0.155], [0.24, -0.004 - ar * 0.12, 0.098 * W, 0.135], [L1 + 0.03, 0, 0.086 * W, 0.12]], corpo, 'y', 18);
  const pesc2 = cavJunta(pesc1, 0, L1, 0); R.pesc2 = pesc2; pesc2.rotation.x = 0.15;
  cavCasca(pesc2, [[-0.05, 0, 0.088 * W, 0.122], [0.08, -0.005 - ar * 0.06, 0.078 * W, 0.108], [0.17, -0.008, 0.07 * W, 0.097], [L2 + 0.03, 0.005, 0.066 * W, 0.092]], corpo, 'y', 18);
  /* cabeça: anéis ao longo de +z (para o focinho); a de tiro tem o perfil romano (chanfro abaulado) */
  const cab = cavJunta(pesc2, 0, L2 - 0.02, 0); R.cab = cab; cab.rotation.x = 0.5; const K = B.cab, rom = B.romano ? 0.012 : 0;
  const hd = cavJunta(cab, 0, 0, 0); hd.scale.setScalar(K);
  cavCasca(hd, [[-0.06, 0.025, 0.04, 0.05], [-0.03, 0.01, 0.068, 0.085], [0.03, -0.005, 0.07, 0.085], [0.09, 0.0 + rom, 0.058, 0.068], [0.16, 0.002 + rom, 0.048, 0.054], [0.22, -0.004, 0.043, 0.048], [0.27, -0.016, 0.047, 0.052], [0.305, -0.024, 0.036, 0.04], [0.322, -0.03, 0.015, 0.018]], corpo, 'z', 18);
  for (const s of [-1, 1]) { cavBola(hd, 0.05, corpo, s * 0.032, -0.045, 0.03, 0.55, 0.9, 1.15); cavBola(hd, 0.032, foc, s * 0.022, -0.028, 0.285, 0.75, 0.9, 1);   /* ganacha e focinho */
    cavBola(hd, 0.011, narina, s * 0.03, -0.02, 0.3, 0.6, 1, 1.2); cavBola(hd, 0.022, corpo, s * 0.05, 0.045, 0.045, 0.8, 0.55, 1.1);   /* narina e arcada do olho */
    cavBola(hd, 0.016, olho, s * 0.058, 0.033, 0.05, 0.7, 1, 1.1); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 4), brilho); bb.position.set(s * 0.069, 0.04, 0.056); hd.add(bb);
    const or = cavJunta(hd, s * 0.036, 0.075, -0.035); cavCasca(or, [[0, 0, 0.018, 0.012], [0.035, 0.004, 0.02, 0.012], [0.065, 0.006, 0.012, 0.008], [0.085, 0.004, 0.002, 0.002]], corpo, 'y', 8); or.rotation.set(-0.35, 0, -s * 0.22); R['orelha' + (s < 0 ? 'E' : 'D')] = or; }
  cavBola(hd, 0.02, foc, 0, -0.045, 0.27, 1.2, 0.7, 1.1);   /* lábio */
  /* crina: mechas da nuca à cernelha caindo para a direita; topete na testa */
  /* a crista (uma faixa grossa por cima) e as mechas que caem dela para o lado direito */
  cavCasca(pesc1, [[-0.04, -0.205, 0.022, 0.025], [0.08, -0.188, 0.034, 0.035], [0.2, -0.155 + ar * 0.08, 0.032, 0.032], [L1 + 0.02, -0.122, 0.028, 0.028]], crina, 'y', 8); cavCasca(pesc2, [[-0.03, -0.12, 0.028, 0.028], [L2, -0.09, 0.024, 0.024], [L2 + 0.05, -0.07, 0.01, 0.01]], crina, 'y', 8);
  const nm = Math.round(10 * B.crina), cr = (j, y, r, k) => { const L = (0.12 + (k % 3) * 0.03) * B.crina, w = 0.065 * Math.min(1.3, B.crina); const q = cavMecha(j, L, w, crina, 0.018, y, -r * 0.95); q.rotation.set(0.1, 0, -0.42 - (k % 2) * 0.12); R.crina.push(q); };
  for (let k = 0; k < nm; k++) cr(pesc1, 0.02 + k * (L1 / nm), 0.17 - k * 0.006 - ar * 0.05, k); for (let k = 0; k < 6; k++) cr(pesc2, 0.01 + k * (L2 / 6), 0.105 - k * 0.003, k + 1);
  for (const sx of [-0.012, 0.012]) { const q = cavMecha(hd, 0.08 * B.crina, 0.035, crina, sx, 0.08, 0.0); q.rotation.set(-1.25, 0, sx * 6); R.crina.push(q); }
  if (C.longa) for (let k = 0; k < 8; k++) { const j = k < 5 ? pesc1 : pesc2, y = k < 5 ? 0.03 + k * 0.06 : 0.02 + (k - 5) * 0.07; const q = cavMecha(j, 0.2, 0.04, crina, -0.015, y, k < 5 ? -0.17 : -0.1); q.rotation.set(0.1, 0, 0.45); R.crina.push(q); }
  /* chifre do unicórnio */
  if (C.chifre) { const ch = new THREE.Group(), alt = 0.36, rb = 0.028, mc = cavMat(C.chifre, 'gem'), mf = cavMat(C.friso, 'metal'); ch.position.set(0, 0.065, 0.04); ch.rotation.x = -0.85; hd.add(ch);
    const co = new THREE.Mesh(new THREE.ConeGeometry(rb, alt, 12), mc); co.position.y = alt / 2; co.castShadow = true; ch.add(co);
    for (let k = 0; k < 44; k++) { const u = k / 44, t = u * Math.PI * 2 * 6, r = rb * (1 - u) + 0.0015, b = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * (1 - u * 0.65), 6, 5), mf); b.position.set(Math.cos(t) * r, u * alt, Math.sin(t) * r); ch.add(b); } }
  /* cauda: sabugo curto (R.tail, a corrente que as poses movem) e um feixe de mechas presas nele */
  let pai = cavJunta(pelve, 0, 0.11, -0.3); pai.rotation.x = 0.6; for (let k = 0; k < 4; k++) { R.tail.push(pai); if (k < 2) cavCasca(pai, [[0.01, 0, 0.035 - k * 0.008, 0.032 - k * 0.008], [-0.11, 0, 0.03 - k * 0.008, 0.028 - k * 0.008]], k ? crina : corpo, 'y', 10); pai = cavJunta(pai, 0, -0.1, 0); pai.rotation.x = 0.1; }
  const nc = C.longa ? 18 : 14; for (let k = 0; k < nc; k++) { const a = k / nc * Math.PI * 2, base = R.tail[k % 2], L = (0.34 + (k % 5) * 0.045) * (C.longa ? 1.3 : 1) * Math.min(1.15, B.crina); const q = cavMecha(base, L, 0.085, crina, Math.cos(a) * 0.016, -0.05 - (k % 3) * 0.02, Math.sin(a) * 0.016); q.rotation.set(Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12); R.mechas.push(q); }
  /* pernas: músculo em cima, canela fina com tendão atrás, boleto, quartela, coroa e casco; a de tiro tem penacho no boleto */
  const perna4 = (lado, f) => { const D0 = f ? CAV.frente : CAV.tras, D = { a: D0.a * B.perna, b: D0.b * B.perna, c: D0.c * B.perna, d: D0.d }, b0 = f ? D0.ombro : D0.quadril, o = [b0[0] * W, b0[1] + dy, b0[2]];
    const j0 = cavJunta(root, lado * o[0], o[1], o[2]), mU = f ? [0.085, 0.07, 0.05] : [0.11, 0.09, 0.06];
    cavCasca(j0, [[0.04, 0, mU[0] * W, mU[0] * 1.15], [-D.a * 0.5, 0.005, mU[1] * W, mU[1] * 1.1], [-D.a - 0.01, 0, mU[2] * O, mU[2] * O]], corpo, 'y', 14);
    const j1 = cavJunta(j0, 0, -D.a, 0); cavCasca(j1, [[0.02, 0, 0.055 * O, 0.06 * O], [-D.b * 0.35, f ? 0.004 : -0.006, 0.05 * O, 0.058 * O], [-D.b * 0.8, 0, 0.032 * O, 0.036 * O], [-D.b - 0.01, 0, 0.03 * O, 0.034 * O]], f ? corpo : corpo, 'y', 12);
    cavBola(j1, f ? 0.04 * O : 0.046 * O, corpo, 0, 0, 0, 0.9, 1.1, 1);
    const j2 = cavJunta(j1, 0, -D.b, 0);  cavCasca(j2, [[0.03, 0, 0.03 * O, 0.034 * O], [0, 0, 0.03 * O, 0.034 * O], [-D.c * 0.5, -0.006, 0.022 * O, 0.031 * O], [-D.c, -0.004, 0.024 * O, 0.03 * O]], perna, 'y', 10);
    const j3 = cavJunta(j2, 0, -D.c, 0);  cavCasca(j3, [[0.02, -0.002, 0.027 * O, 0.03 * O], [-0.005, -0.006, 0.03 * O, 0.034 * O], [-D.d * 0.7, 0.004, 0.026 * O, 0.028 * O], [-D.d + 0.004, 0.008, 0.031 * O, 0.033 * O]], perna, 'y', 10);
    const hc = cavCasca(j3, [[-D.d + 0.006, 0.01, 0.032 * O, 0.034 * O], [-D.d - 0.02, 0.014, 0.037 * O, 0.04 * O], [-D.d - 0.044, 0.02, 0.043 * O, 0.047 * O], [-D.d - 0.046, 0.02, 0.04 * O, 0.044 * O]], casco, 'y', 14);
    cavCasca(j3, [[-D.d + 0.012, 0.008, 0.034 * O, 0.036 * O], [-D.d + 0.0, 0.01, 0.035 * O, 0.037 * O]], coroa, 'y', 12);
    if (B.pena) for (let k = 0; k < 7; k++) { const a = Math.PI * (0.55 + k / 6 * 0.9), q = cavMecha(j3, 0.07 + 0.04 * B.pena, 0.06, crina, Math.cos(a) * 0.026 * O, 0.0, Math.sin(a) * 0.028 * O); q.rotation.set(-Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22); }   /* penacho caído sobre o casco */
    return { f, lado, j: [j0, j1, j2, j3], D, base: o }; };
  R.legs = [perna4(-1, 1), perna4(1, 1), perna4(-1, 0), perna4(1, 0)];
  root.scale.setScalar(B.esc); R.esc = B.esc; return R; }

/* ---- tralha: sela (com estribos, cilha e peitoral), cabeçada e rédeas, manta nas cores da casa, barda ----
   o: { sela: 'simples'|'fina'|'guerra', manta: [c1, c2], barda: [c1, c2], ferro: '#cor' }. Fica em R._tralha (o retrato vê). */
/* capa sobre o tronco: só a parte de cima do anel (de a0 a a1, em radianos; 0 é o lado direito, PI/2 o lombo), afastada k */
function cavCapa(par, aneis, k, a0, a1, m, N) { N = N || 16; const P = [], U = [], I = [], n = aneis.length;
  for (let i = 0; i < n; i++) { const [z, y, rx, ry, desce] = aneis[i]; for (let j = 0; j <= N; j++) { const t = a0 + (a1 - a0) * j / N, bx = Math.cos(t) * rx * k, by = y + Math.sin(t) * ry * k; const e = (j === 0 || j === N) && desce ? desce : 0; P.push(bx * (1 + e * 0.25), by - e, z); U.push(j / N, i / (n - 1)); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + N + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); m.side = THREE.DoubleSide; const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; }
/* barra que cai reta dos dois lados (manta e barda): do fim da capa até 'alt' abaixo */
function cavSaia(par, aneis, k, ang, alt, m) { for (const lado of [ang, Math.PI - ang]) { const P = [], I = [], n = aneis.length; for (let i = 0; i < n; i++) { const [z, y, rx, ry] = aneis[i], x = Math.cos(lado) * rx * k, yy = y + Math.sin(lado) * ry * k, h = typeof alt === 'function' ? alt(z) : alt; P.push(x, yy, z, x * 1.08, yy - h, z); } for (let i = 0; i < n - 1; i++) { const p = i * 2; I.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; const ms = new THREE.Mesh(g, mm); ms.castShadow = true; par.add(ms); } }
/* ---- tralha: sela (estribos, cilha e peitoral), cabeçada e rédeas, manta nas cores da casa, barda ----
   o: { sela: 'simples'|'fina'|'guerra', manta: [c1, c2], barda: [c1, c2], casa: 'valcarne' (emblema na barda) }. Fica em R._tralha. */
function cavTralha(R, o) { o = o || {}; const T = new THREE.Group(), m = (c, r, mt) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.75 : r, metalness: mt || 0 }), couro = m(o.sela === 'fina' ? '#5a3214' : o.sela === 'guerra' ? '#2a1a10' : '#3e2614', 0.6), escuro = m('#1e140c', 0.7), metal = m('#c8a050', 0.35, 0.75), aco = m('#9aa2aa', 0.3, 0.85);
  const C = R.coluna, TR = R.tronco, faixa = (a, b) => TR.filter(q => q[0] >= a && q[0] <= b);
  if (o.barda) { const [c1, c2] = o.barda, pano = m(c1, 0.85), orla = m(c2, 0.5, 0.35), A = faixa(-0.55, 0.45), alt = z => 0.33 - Math.max(0, z - 0.25) * 0.5;
    cavCapa(C, A, 1.06, -0.5, Math.PI + 0.5, pano, 22); cavSaia(C, A, 1.06, -0.5, alt, pano); cavSaia(C, A.map(([z, y, rx, ry]) => [z, y - alt(z) + 0.035, rx * 1.15, ry]), 1.06, -0.5, 0.04, orla);
    cavCapa(C, faixa(-0.55, 0.45), 1.075, Math.PI / 2 - 0.09, Math.PI / 2 + 0.09, orla, 4);   /* friso no lombo */
    if (typeof emblema3D === 'function' && o.casa && HERALDS[o.casa]) for (const sx of [-1, 1]) { const e = emblema3D(HERALDS[o.casa], 0.12); if (!e) break; e.position.set(sx * 0.255 * (CAV.racas[R.raca] || CAV.racas.sela).larg, -0.07, -0.02); e.rotation.y = sx * Math.PI / 2; C.add(e); }
    const hd = R.cab.children[0]; if (hd) { cavCasca(hd, [[-0.02, 0.06, 0.055, 0.03], [0.1, 0.056, 0.05, 0.03], [0.2, 0.044, 0.038, 0.026], [0.25, 0.034, 0.02, 0.015]], aco, 'z', 12); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.07, 6), aco); sp.position.set(0, 0.1, 0.05); sp.rotation.x = -0.6; hd.add(sp); }   /* testeira com espigão */
    for (let k = 0; k < 6; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.035), aco); pl.position.set(0, -0.08 + k * 0.065, -0.2 + k * 0.012); pl.rotation.x = 0.1; R.pesc1.add(pl); } }   /* lamelas na crista */
  if (o.manta) { const [c1, c2] = o.manta, A = faixa(-0.28, 0.25); cavCapa(C, A, 1.035, -0.2, Math.PI + 0.2, m(c1, 0.85), 18); cavSaia(C, A, 1.035, -0.2, 0.15, m(c1, 0.85)); cavSaia(C, A.map(([z, y, rx, ry]) => [z, y - 0.13, rx * 1.12, ry]), 1.035, -0.2, 0.03, m(c2, 0.5, 0.3)); }
  if (o.sela) { const g = o.sela === 'guerra', A = faixa(-0.16, 0.14); cavCapa(C, A, 1.08, Math.PI / 2 - 0.75, Math.PI / 2 + 0.75, couro, 12);   /* assento */
    const top = A.map(([z, y, rx, ry]) => y + ry * 1.08), arco = (z, y, r, alt, inc) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 16, Math.PI), couro); q.scale.set(1, alt / r, 1); q.position.set(0, y, z); q.rotation.x = inc; q.castShadow = true; T.add(q); };   /* patilha atrás e cabeça na frente: arcos de couro */
    arco(-0.15, top[0] - 0.02, 0.1, g ? 0.12 : 0.06, -0.25); arco(0.13, top[top.length - 1] - 0.02, 0.07, g ? 0.1 : 0.06, 0.2); const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.05, 8), couro); ch.position.set(0, top[top.length - 1] + (g ? 0.1 : 0.06), 0.13); T.add(ch);
    const rx = A[2][2]; for (const sx of [-1, 1]) { const ab = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.17, 0.2), couro); ab.position.set(sx * (rx + 0.02), 0.08, 0.0); ab.rotation.z = sx * 0.1; T.add(ab); const tir = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.26, 0.02), escuro); tir.position.set(sx * (rx + 0.03), -0.02, 0.03); T.add(tir); const es = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 5, 10), metal); es.position.set(sx * (rx + 0.032), -0.16, 0.03); es.rotation.y = Math.PI / 2; T.add(es); }
    if (!o.barda) { const ci = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.011, 5, 24), escuro); ci.position.set(0, -0.01, 0.12); ci.scale.set(rx / 0.2 * 0.99, 1.05, 1); T.add(ci); const pt = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 5, 20, Math.PI), escuro); pt.rotation.set(Math.PI / 2 + 0.35, 0, 0); pt.position.set(0, -0.02, 0.15); R.peito.add(pt); const me = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), metal); me.position.set(0, -0.06, 0.19); R.peito.add(me); } }
  /* cabeçada, freio e rédeas */
  if (o.sela || o.barda) { const hd = R.cab.children[0]; if (hd) { for (const [z, r] of [[0.235, 0.05], [0.0, 0.075]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 4, 18), escuro); t.position.set(0, -0.005, z); hd.add(t); } for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.24), escuro); f.position.set(sx * 0.052, 0.025, 0.11); f.rotation.x = -0.08; hd.add(f); const ar = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 4, 10), metal); ar.position.set(sx * 0.046, -0.035, 0.27); ar.rotation.y = Math.PI / 2; hd.add(ar); } } R._redeas = 1; }
  C.add(T); R._tralha = T; return R; }

/* ---- IK de uma perna no plano do cavalo (y para cima, z para a frente) ----
   ângulo de osso: 0 aponta para baixo; positivo leva a ponta para trás. A parte de baixo (antebraço ou gaskin, canela e
   quartela) vira um osso só, com a forma dada pela dobra do joelho (frente) ou do jarrete (trás). */
function cavIK(L, ty, tz, dobra) { const D = L.D, f = L.f, a = D.a;
  const rc = f ? dobra * 1.7 : -0.62 - dobra * 0.75, rd = f ? -0.42 + dobra * 0.25 : -0.45 + dobra * 0.35, r0 = f ? 0 : 0.62;   /* canela e quartela relativas; r0 = gaskin já inclinado */
  let y = 0, z = 0, ang = r0; for (const [len, da] of [[D.b, 0], [D.c, rc], [D.d, rd]]) { ang += da; y -= len * Math.cos(ang); z -= len * Math.sin(ang); }
  const b = Math.hypot(y, z), psi = Math.atan2(-z, -y);   /* a parte de baixo como um osso: comprimento e ângulo próprio */
  const d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, Math.hypot(ty, tz))), beta = Math.atan2(-tz, -ty);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const t0 = f ? beta + A : beta - A, ey = -a * Math.cos(t0), ez = -a * Math.sin(t0), te = Math.atan2(-(tz - ez), -(ty - ey)), t1 = te - psi + r0;
  L.j[0].rotation.x = t0; L.j[1].rotation.x = t1 - t0; L.j[2].rotation.x = rc; L.j[3].rotation.x = rd; }

/* ---- pose de uma andadura no instante t (segundos) ---- */
function cavPose(R, nome, t, opt) { opt = opt || {}; const A = CAV.andaduras[nome] || CAV.andaduras.parado, ph = (t * A.hz) % 1;
  const bob = Math.sin(ph * Math.PI * 4) * A.bob, pitch = nome === 'galope' || nome === 'disparada' ? Math.sin(ph * Math.PI * 2) * 0.06 : Math.sin(ph * Math.PI * 4) * 0.012;
  R.root.position.set(0, 0, 0); R.root.rotation.set(0, 0, 0);
  const H0 = R.h0 || 0.7; R.pelve.position.y = H0 + bob; R.pelve.rotation.x = pitch; R.coluna.rotation.x = -pitch * 0.5; R.peito.rotation.x = -pitch * 0.4;
  /* pernas */
  for (let k = 0; k < 4; k++) { const L = R.legs[k], p = (ph + A.fase[k]) % 1, chao = p < A.chao, D = L.D, o = L.base;
    const alturaBase = -(o[1]) - (k < 2 ? 0 : 0) + (k < 2 ? 0 : 0); let z, y, dobra;
    if (A.passo === 0) { z = (k < 2 ? 0.02 : -0.02); y = -o[1] + 0.0; dobra = 0; }
    else if (chao) { const u = p / A.chao; z = A.passo * (0.5 - u); y = -o[1]; dobra = 0; }
    else { const u = (p - A.chao) / (1 - A.chao); z = A.passo * (-0.5 + u); y = -o[1] + Math.sin(u * Math.PI) * A.alt; dobra = Math.sin(u * Math.PI) * (k < 2 ? 1.5 : 1.1) * Math.min(1, A.alt / 0.1); }
    y -= (R.pelve.position.y - 0.68) * 0; L.j[0].position.y = o[1] + bob * (k < 2 ? 0.8 : 1);
    cavIK(L, y - bob * (k < 2 ? 0.8 : 1), z + (k < 2 ? 0.0 : 0.0), dobra); }
  /* pescoço e cabeça: no passo e no galope a cabeça balança */
  const nod = nome === 'passo' ? Math.sin(ph * Math.PI * 4) * 0.08 : nome === 'galope' || nome === 'disparada' ? Math.sin(ph * Math.PI * 2 + 1) * 0.16 : nome === 'trote' ? 0.02 : Math.sin(t * 1.3) * 0.03;
  R.pesc1.rotation.x = 0.7 + nod + (nome === 'disparada' ? 0.35 : nome === 'galope' ? 0.15 : 0); R.pesc2.rotation.x = 0.15 + nod * 0.5; R.cab.rotation.x = 0.5 - nod * 0.6 - (nome === 'disparada' ? 0.25 : 0);
  if (opt.orelhas !== false) { const e = Math.sin(t * 0.9) * 0.15; R.orelhaE.rotation.x = -0.3 + e; R.orelhaD.rotation.x = -0.3 - e; }
  /* cauda: mola atrasada no galope, balanço leve parado */
  const ab = nome === 'parado' ? 0.4 : nome === 'passo' ? 0.5 : 0.6 + A.vel * 0.05; R.tail[0].rotation.x = ab + Math.sin(ph * Math.PI * 2 + 2) * 0.05; for (let k = 1; k < R.tail.length; k++) { R.tail[k].rotation.x = -0.18 + Math.sin(ph * Math.PI * 2 + 2 - k * 0.6) * (0.04 + A.vel * 0.01); R.tail[k].rotation.z = Math.sin(t * 2 + k) * 0.05; }
  /* respiração parado */
  if (nome === 'parado') { const br = 1 + Math.sin(t * 2.2) * 0.012; R.coluna.scale.set(br, br, 1); } else R.coluna.scale.set(1, 1, 1);
  /* parado, num ciclo de 8 s: abana a cauda, baixa a cabeça e levanta, mexe uma orelha, sacode a crina */
  let sac = 0; if (nome === 'parado' && opt.vivo !== false) { const c = t % 8, ab = cavFase(c, 0.2, 0.5) * (1 - cavFase(c, 1.8, 2.3)), cb = cavFase(c, 2.6, 3.4) * (1 - cavFase(c, 4.4, 5.2)), orl = cavFase(c, 5.2, 5.4) * (1 - cavFase(c, 5.8, 6.1)); sac = cavFase(c, 6.2, 6.4) * (1 - cavFase(c, 6.9, 7.3));
    for (let k = 0; k < R.tail.length; k++) R.tail[k].rotation.z = Math.sin(c * 9 - k * 0.8) * 0.32 * ab * (k ? 1 : 0.6); R.pesc1.rotation.x += 0.42 * cb; R.pesc2.rotation.x += 0.25 * cb; R.cab.rotation.x += 0.15 * cb;
    if (R.orelhaD) R.orelhaD.rotation.x = -0.3 + 0.75 * orl; R.pesc1.rotation.z = Math.sin(c * 38) * 0.05 * sac; R.pesc2.rotation.z = Math.sin(c * 38 + 1) * 0.08 * sac; }
  /* crina e mechas da cauda: soltas, com atraso; balançam mais quanto mais rápido */
  const vv = A.vel || 0, vento = Math.sin(t * 1.7) * 0.06;
  for (let k = 0; k < (R.crina || []).length; k++) { const q = R.crina[k], r0 = q.userData.r0 || (q.userData.r0 = [q.rotation.x, q.rotation.z]); q.rotation.x = r0[0] - vv * 0.05 + Math.sin(ph * Math.PI * 2 * (vv ? 2 : 0.3) - k * 0.5) * (0.06 + vv * 0.015) + vento * 0.5; q.rotation.z = r0[1] + Math.sin(t * 38 + k) * 0.25 * sac + vento; }
  for (let k = 0; k < (R.mechas || []).length; k++) { const q = R.mechas[k], r0 = q.userData.r0 || (q.userData.r0 = [q.rotation.x, q.rotation.z]); q.rotation.x = r0[0] + Math.sin(ph * Math.PI * 2 - k * 0.7) * (0.04 + vv * 0.02) - vv * 0.02; q.rotation.z = r0[1] + Math.sin(t * 2.3 + k) * 0.03; }
}

/* ---- quedas e empinar ----
   perna: 0 FE, 1 FD, 2 TE, 3 TD; t em segundos desde a flecha; vel: a andadura em que vinha.
   1) a perna atingida dobra (0 a 0,25 s) e o corpo afunda para aquele canto; 2) frente: os joelhos da frente vão ao chão e o
   focinho desce; trás: a garupa senta; 3) o resto dobra e o corpo tomba para o lado da perna ferida; 4) deitado, pernas soltas.
   O embalo empurra o corpo para a frente enquanto cai. Pescoço, cabeça e cauda seguem com atraso. */
const cavEase = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), cavFase = (t, a, b) => cavEase((t - a) / (b - a));
function cavQueda(R, t, opt) { opt = opt || {}; const perna = opt.perna | 0, frente = perna < 2, lado = R.legs[perna].lado, vel = opt.vel || 5.4, Ae = CAV.andaduras[opt.de || 'galope'];
  const p1 = cavFase(t, 0, 0.25), p2 = cavFase(t, 0.15, 0.7), p3 = cavFase(t, 0.55, 1.45), p4 = cavFase(t, 1.25, 1.9);
  /* embalo: desliza para a frente e perde velocidade */
  const desliza = vel * 0.07 * (1 - Math.exp(-t * 2.2));
  /* altura do corpo: ajoelha (frente) ou senta (trás), depois deita */
  const kneel = 0.7 - 0.32 * p2 - 0.1 * p3, pitch = frente ? 0.42 * p2 * (1 - p3) : -0.5 * p2 * (1 - p3), roll = lado * (Math.PI / 2 * 0.92) * p3;
  R.pelve.position.y = (frente ? 0.7 - 0.04 * p1 - 0.18 * p3 : kneel) + (R.dy || 0); R.pelve.rotation.x = pitch; R.coluna.rotation.x = frente ? 0.08 * p2 : -0.05 * p2; R.peito.rotation.x = frente ? 0.1 * p2 : 0.06 * p2;
  R.pelve.rotation.z = lado * 0.12 * p1 * (1 - p3);
  const hb = 0.55 * (1 - 0.35 * p2);   /* altura do centro do corpo antes de tombar */
  R.root.rotation.set(0, 0, roll); R.root.position.set(lado * -hb * Math.sin(roll) * CAV.escala * 0.9, (0.22 - hb * Math.cos(roll)) * CAV.escala * p3, desliza);
  /* pernas: a ferida dobra primeiro; na frente, os joelhos vão ao chão; atrás, os jarretes */
  for (let k = 0; k < 4; k++) { const L = R.legs[k], o = L.base, f = L.f; L.j[0].position.y = o[1] - (frente ? (f ? 0.32 * p2 : 0.04 * p1) : (f ? 0.02 * p2 : 0.3 * p2)) - 0.12 * p3;
    const ferida = k === perna, dob = Math.max(ferida ? p1 * 1.6 : 0, (frente ? (f ? 1.5 * p2 : 1.1 * p3) : (f ? 0.6 * p3 : 1.3 * p2))) * (1 - 0.65 * p4);
    let ty = -o[1] + (ferida ? 0.12 * p1 : 0) + (f ? (frente ? 0.3 * p2 : 0.05) : (frente ? 0.05 : 0.28 * p2)) + 0.1 * p3, tz = (f ? 0.05 : -0.05) + (f ? -0.08 : 0.12) * p2 + (ferida ? -0.06 * p1 : 0);
    ty += 0.12 * p4 * (f ? 1 : 0.8); tz += (f ? 0.18 : -0.2) * p4;   /* deitado: pernas soltas, meio esticadas */
    cavIK(L, ty, tz, dob); }
  /* pescoço e cabeça: atraso de mola, depois deitam */
  const mola = Math.sin(t * 9) * Math.exp(-t * 3) * 0.25;
  R.pesc1.rotation.x = 0.7 + (frente ? -0.35 * p2 : 0.25 * p2) + mola + 0.55 * p4; R.pesc2.rotation.x = 0.15 + mola * 0.6 + 0.2 * p4; R.cab.rotation.x = 0.5 - 0.3 * p2 + 0.3 * p4;
  R.orelhaE.rotation.x = -0.3 + 0.9 * p2; R.orelhaD.rotation.x = -0.3 + 0.9 * p2;   /* orelhas para trás */
  R.tail[0].rotation.x = 0.8 - 0.3 * p4 + Math.sin(t * 7) * 0.2 * (1 - p4); for (let k = 1; k < R.tail.length; k++) { R.tail[k].rotation.x = -0.1 + Math.sin(t * 7 - k) * 0.15 * (1 - p4); R.tail[k].rotation.z = 0; } }
function cavEmpina(R, t) { const up = cavFase(t, 0, 0.5) * (1 - cavFase(t, 1.3, 1.9)), pata = Math.sin(t * 9) * up;
  cavPose(R, 'parado', t, {}); R.root.rotation.set(-0.85 * up, 0, 0); R.root.position.set(0, 0.42 * Math.sin(0.85 * up) * CAV.escala, -0.42 * (1 - Math.cos(0.85 * up)) * CAV.escala);
  for (const k of [0, 1]) { const L = R.legs[k]; cavIK(L, -L.base[1] + 0.25 * up + 0.05 * pata * (k ? 1 : -1), 0.12 * up, 1.6 * up); }
  { const th = -0.85 * up, c = Math.cos(th), s = Math.sin(th), E = CAV.escala, py = R.root.position.y / E, pz = R.root.position.z / E;   /* casco de trás no chão, embaixo do quadril: desfaz a inclinação do corpo */
    for (const k of [2, 3]) { const L = R.legs[k], oy = L.base[1], oz = L.base[2], bz = oy * s + oz * c + pz, wy = 0 - py, wz = bz + 0.04 - pz, ly = wy * c + wz * s, lz = -wy * s + wz * c; cavIK(L, ly - oy, lz - oz, 0.15 * up); } }
  R.pesc1.rotation.x = 0.7 - 0.5 * up; R.cab.rotation.x = 0.5 - 0.2 * up + 0.1 * pata; R.tail[0].rotation.x = 0.4 + 0.6 * up; }
