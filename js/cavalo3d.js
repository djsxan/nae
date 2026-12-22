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
/* malha de anéis: eixo 'z' (anéis [z, y, rx, ry]) ou 'y' (anéis [y, z, rx, rz]); as pontas fecham. Entre dois anéis entram
   'sub' anéis novos por curva Catmull-Rom (a forma fica redonda sem precisar de mais anéis na mão). curva(u, s) desloca o
   centro de cada anel (mechas que entortam). */
function cavCasca(par, aneis, m, eixo, seg, sub, curva) {
  const N = seg || 24, S = sub == null ? 3 : sub, cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  let A = aneis; if (S > 0 && aneis.length > 2) { A = []; const n0 = aneis.length; for (let i = 0; i < n0 - 1; i++) { const p0 = aneis[Math.max(0, i - 1)], p1 = aneis[i], p2 = aneis[i + 1], p3 = aneis[Math.min(n0 - 1, i + 2)]; for (let k = 0; k <= S; k++) { if (k === S && i < n0 - 2) continue; const t = k / S; A.push(p1.map((_, j) => cr(p0[j], p1[j], p2[j], p3[j], t))); } } }
  const n = A.length, P = [], I = [], s0 = A[0][0], s1 = A[n - 1][0];
  for (let a = 0; a < n; a++) { let [s, c, rx, rr] = A[a]; rx = Math.max(rx, 1e-4); rr = Math.max(rr, 1e-4); let dx = 0; if (curva) { const d = curva((s - s0) / ((s1 - s0) || 1), s); c += d[1] || 0; dx = d[0] || 0; } for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2, cx = Math.cos(t) * rx + dx, cs = Math.sin(t) * rr; if (eixo === 'y') P.push(cx, s, c + cs); else P.push(cx, c + cs, s); } }
  const ponta = a => { let [s, c] = A[a]; let dx = 0; if (curva) { const d = curva((s - s0) / ((s1 - s0) || 1), s); c += d[1] || 0; dx = d[0] || 0; } return eixo === 'y' ? [dx, s, c] : [dx, c, s]; };
  const pa = P.length / 3; P.push(...ponta(0)); const pb = P.length / 3; P.push(...ponta(n - 1));
  for (let a = 0; a < n - 1; a++) for (let k = 0; k < N; k++) { const i0 = a * N + k, i1 = a * N + (k + 1) % N, j0 = i0 + N, j1 = i1 + N; if (eixo === 'y') I.push(i0, j0, j1, i0, j1, i1); else I.push(i0, j1, j0, i0, i1, j1); }   /* faces para fora */
  for (let k = 0; k < N; k++) { const a0 = k, a1 = (k + 1) % N, b0 = (n - 1) * N + k, b1 = (n - 1) * N + (k + 1) % N; if (eixo === 'y') I.push(pa, a0, a1, pb, b1, b0); else I.push(pa, a1, a0, pb, b0, b1); }
  const U = []; for (let a = 0; a < n; a++) for (let k = 0; k < N; k++) U.push(k / N, a / Math.max(1, n - 1)); U.push(0, 0, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; }
/* mecha de crina ou de cauda: fita achatada que afina, em três juntas (q.userData.k) que o cavPose dobra com atraso.
   torce: quanto a fita curva para o lado ao longo do comprimento. */
function cavMecha(par, len, w, m, x, y, z, torce, esp) { const E = esp || 0.3; const raiz = cavJunta(par, x, y, z), J = [raiz]; let pai = raiz; const L3 = len / 3, tw = torce || 0;
  for (let k = 0; k < 3; k++) { const a = 1 - k / 3, b = 1 - (k + 1) / 3, wa = w * (0.35 + 0.65 * Math.sqrt(a)), wb = w * (0.35 + 0.65 * Math.sqrt(b)) * (k === 2 ? 0.55 : 1);   /* ponta arredondada, não agulha */
    cavCasca(pai, [[0.012, 0, wa * 0.5, wa * E], [-L3 * 0.5, 0, (wa + wb) * 0.25, (wa + wb) * E * 0.47], [-L3 - 0.008, 0, wb * 0.5, wb * E * 0.93]], m, 'y', 12, 2, u => [tw * (k + u) * (k + u) * 0.01, 0]);
    if (k < 2) { pai = cavJunta(pai, tw * (k + 1) * (k + 1) * 0.01, -L3, 0); J.push(pai); } }
  raiz.userData.k = J; return raiz; }
/* crina em cortina: cobre a crista e o lado direito do pescoço, seguindo a curva dele, e pende embaixo em pontas desiguais.
   Vem em gomos (cada um num grupo com o eixo na crista) que o cavPose levanta com o vento e o galope.
   aneis: os do pescoço [y, z, rx, rz]; baixo: o "para baixo" do mundo no espaço do pescoço; gomos: quantos. */
function cavJuba(par, aneis, m, m2, baixo, gomos, comp, R) { const A = cavDenso(aneis, 3), n = A.length, por = Math.ceil(n / gomos), dl = baixo.clone().normalize();
  for (let g0 = 0; g0 < n - 1; g0 += por - 1) { const g1 = Math.min(n - 1, g0 + por), Q = A.slice(g0, g1 + 1), [s0, c0, , rz0] = Q[0], piv = cavJunta(par, 0, s0, c0 - rz0 * 1.05), P = [], I = [], C = 12;
    for (let i = 0; i < Q.length; i++) { const [y, c, rx, rz] = Q[i], gi = g0 + i, fim = -0.3 - 0.1 * ((gi * 7) % 5) / 4, pend = comp * (0.6 + 0.4 * (((gi * 11) % 7) / 6)); for (let j = 0; j <= C; j++) { let x, yy, z; if (j <= C - 3) { const t = -Math.PI / 2 - 0.14 + (fim + Math.PI / 2 + 0.14) * j / (C - 3), k = 1.07 + 0.03 * Math.sin(j); x = Math.cos(t) * rx * k; yy = y; z = c + Math.sin(t) * rz * k; } else { const t = fim, u = (j - (C - 3)) / 3, x0 = Math.cos(t) * rx * 1.07, z0 = c + Math.sin(t) * rz * 1.07; x = x0 + (dl.x + 0.25) * pend * u; yy = y + dl.y * pend * u; z = z0 + dl.z * pend * u; } P.push(x, yy - s0, z - (c0 - rz0 * 1.05)); } }
    for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < C; j++) { const p = i * (C + 1) + j, q = p + C + 1; I.push(p, p + 1, q, p + 1, q + 1, q); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); const mm = (g0 / (por - 1)) % 2 ? m2 : m; const ms = new THREE.Mesh(geo, mm.side === THREE.DoubleSide ? mm : (mm.side = THREE.DoubleSide, mm)); ms.castShadow = true; piv.add(ms); piv.userData.k = [piv]; piv.userData.juba = 1; R.crina.push(piv); } }
/* aponta a mecha (que nasce para -y) para uma direção do mundo, com o cavalo parado; depois o cavPose balança em volta dela */
const CAV_BAIXO = typeof THREE !== 'undefined' ? new THREE.Vector3(0, -1, 0) : null;
function cavPende(q, dx, dy, dz) { const p = q.parent; p.updateWorldMatrix(true, false); const w = p.getWorldQuaternion(new THREE.Quaternion()).invert(), d = new THREE.Vector3(dx, dy, dz).normalize().applyQuaternion(w); q.quaternion.setFromUnitVectors(CAV_BAIXO, d); q.userData.r0 = null; return q; }
/* ---- cabelo vivo (v1.359): cauda e crina são malhas lisas refeitas a cada pose ----
   A cauda segue uma linha central que sai do sabugo (R.tail dá o ângulo e o abano), cai com a gravidade, vai para trás na
   corrida e balança com o vento; tem sulcos de fios e a ponta desfiada. A crina é uma cortina que acompanha a curva do
   pescoço e pende pelo lado, com a barra levantada pelo vento e pelo galope. Nada guarda estado entre quadros: o mesmo
   instante sempre dá o mesmo desenho, e o quadro guardado vale. */
const CAV_HASH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function cavMalha(par, nv, I, m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); g.setIndex(I); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; ms.frustumCulled = false; par.add(ms); return ms; }
/* ---- cabelo em mechas (v1.359, retoque final) ----
   Cada mecha é uma fita grossa (N lados, achatada) ao longo de uma linha central que o feixe recalcula a cada pose: raiz
   presa no corpo, depois a gravidade, o vento em rajadas, a corrida e o abano dobram a linha, mais nas pontas. Raiz escura e
   ponta clara (cor por vértice), material com brilho. Tudo é conta de seno sobre o tempo: sem estado guardado, então cada
   quadro desenhado sai igual sempre e o desenho guardado vale. Todas as mechas de um feixe são uma malha só. */
function cavFeixe(R, fios, linha) { const N = 6, I = [], cor = [], base = []; let nv = 0;
  for (const q of fios) { base.push(nv); const M = q.M; for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = nv + i * N + j, b = nv + i * N + (j + 1) % N; I.push(a, a + N, b, b, a + N, b + N); }
    const c0 = new THREE.Color(q.c0).convertSRGBToLinear(), c1 = new THREE.Color(q.c1).convertSRGBToLinear(); for (let i = 0; i <= M; i++) { const c = c0.clone().lerp(c1, Math.pow(i / M, 0.8)); for (let j = 0; j < N; j++) cor.push(c.r, c.g, c.b); } nv += (M + 1) * N; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(I);
  const ms = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.12, envMapIntensity: 1.3 })); ms.castShadow = true; ms.receiveShadow = true; ms.frustumCulled = false; R.root.add(ms);
  const T = new THREE.Vector3(), A = new THREE.Vector3(), H = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), fw = new THREE.Vector3(0, 0, 1);
  R.pernas.push(() => { const P = g.attributes.position.array, E = cavAmb(R);
    fios.forEach((q, k) => { const L = linha(q, E), M = q.M, ref = q.ref || up;
      for (let i = 0; i <= M; i++) { const u = i / M, p = L[i]; T.copy(L[Math.min(M, i + 1)]).sub(L[Math.max(0, i - 1)]).normalize(); A.copy(L.ref || ref).addScaledVector(T, -T.dot(L.ref || ref)); if (A.lengthSq() < 1e-6) A.crossVectors(T, Math.abs(T.y) > 0.9 ? fw : up); A.normalize(); H.crossVectors(T, A);
        let r = q.w * (u < 0.12 ? 0.75 + u * 2 : 1) * Math.pow(1 - u, q.afina || 0.75) + 0.0006; if (q.tranca) r *= 0.72 + 0.38 * Math.abs(Math.sin(u * Math.PI * q.tranca)) + (u > 0.84 ? (u - 0.84) * 4 : 0);
        for (let j = 0; j < N; j++) { const an = j / N * Math.PI * 2, x = Math.cos(an) * r, y = Math.sin(an) * r * (q.e || 0.4); P.set([p.x + A.x * x + H.x * y, p.y + A.y * x + H.y * y, p.z + A.z * x + H.z * y], (base[k] + i * N + j) * 3); } } });
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }); return ms; }
/* o "ambiente" do quadro: tempo, fase, velocidade, susto, rajada e as direções do mundo no espaço do cavalo */
function cavAmb(R) { const [t, ph, vv, sac] = R._cb || [0, 0, 0, 0], q = R.root.getWorldQuaternion(new THREE.Quaternion()).invert();
  return { t, ph, vv, sac, raj: 0.45 + 0.55 * Math.max(0, Math.sin(t * 0.53) * Math.sin(t * 1.37 + 1)), corre: Math.min(1, vv / 6), baixo: new THREE.Vector3(0, -1, 0).applyQuaternion(q), cima: new THREE.Vector3(0, 1, 0).applyQuaternion(q), tras: new THREE.Vector3(0, 0, -1) }; }
/* ponto/direção de uma junta no espaço do cavalo */
function cavNoCav(R, j, x, y, z, out) { return R.root.worldToLocal(j.localToWorld((out || new THREE.Vector3()).set(x, y, z))); }
function cavDirCav(R, j, x, y, z) { const q = R.root.getWorldQuaternion(new THREE.Quaternion()).invert(); return new THREE.Vector3(x, y, z).applyQuaternion(j.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(q).normalize(); }
/* crina por raça: estações ao longo de pesc1/pesc2 (elipse do pescoço), cada uma com mechas que contornam a crista e pendem */
function cavCrinaRaca(R, est, raca, C, cm) { const crina = C.crina, escura = cavTom(crina, 0.66), clara = '#' + new THREE.Color(crina).lerp(new THREE.Color('#f6ead0'), 0.2).getHexString(), lado = -1, fios = [];
  const Bq = CAV.racas[raca] || {}, tipo = Bq.crinaT || (raca === 'guerra' ? 'tranca' : raca === 'corredor' ? 'curta' : raca === 'tiro' ? 'longa' : 'media'), lg = C.longa || Bq.longa ? 2 : 1;   /* etapa 8: as raças novas dizem o tipo de crina (crinaT) */
  est.forEach((e, n) => { const por = tipo === 'tranca' ? (n % 2 ? 0 : 1) : tipo === 'curta' ? 4 : 3;
    for (let m = 0; m < por; m++) { const h = k => CAV_HASH(n * 7 + m * 3 + 1, k), cima = m === por - 1;
      const L = tipo === 'tranca' ? 0.11 + 0.02 * h(1) : tipo === 'curta' ? 0.055 + 0.03 * h(1) : tipo === 'longa' ? 0.2 + 0.12 * h(1) : 0.1 + 0.07 * h(1);
      fios.push({ st: e, M: tipo === 'curta' ? 7 : 11, w: (tipo === 'tranca' ? 0.017 : tipo === 'curta' ? 0.018 : tipo === 'longa' ? 0.03 : 0.025) * (0.85 + 0.3 * h(2)), e: tipo === 'tranca' ? 1 : 0.38, tranca: tipo === 'tranca' ? 7 : 0, afina: tipo === 'tranca' ? 0.25 : 0.75,
        Lf: L * cm * lg, fim: (tipo === 'curta' ? -0.7 : tipo === 'tranca' ? -0.55 : -0.32) - 0.12 * h(3) + (cima ? 0 : 0.1), dy: (h(4) - 0.5) * 0.025, gi: n * 3 + m, c0: cima ? escura : cavTom(crina, 0.55), c1: cima ? clara : crina, peso: tipo === 'curta' ? 0.55 : 1, onda: tipo === 'longa' ? 0.32 : 0, sopra: cima ? 1 : 0.6 }); } });
  /* fios soltos: finos, compridos, escapando para fora */
  for (const n of [1, 3, 5, 7].filter(n => n < est.length)) fios.push({ st: est[n], M: 11, w: 0.0045, e: 1, Lf: (tipo === 'curta' ? 0.09 : 0.2) * cm * lg, fim: -0.25, dy: 0.01, gi: 90 + n, c0: crina, c1: clara, peso: 0.8, onda: 0.5, sopra: 1.6, solto: 1 });
  const v = () => new THREE.Vector3();
  return cavFeixe(R, fios, (q, E) => { const st = q.st, j = st.j, Md = 4, L = [], gi = q.gi, k = 1.1, sx = cavDirCav(R, j, lado, 0, 0);
    for (let i = 0; i <= Md; i++) { const tt = -Math.PI / 2 - 0.12 + (q.fim + Math.PI / 2 + 0.12) * i / Md; L.push(cavNoCav(R, j, lado * Math.cos(tt) * st.rx * k, st.y + q.dy, st.c + Math.sin(tt) * st.rz * k)); }
    const tg = L[Md].clone().sub(L[Md - 1]).normalize(), Mf = q.M - Md, passo = q.Lf / Mf, d = v(), p = L[Md].clone(), sopro = ((Math.sin(E.t * 1.9 - gi * 0.35) * 0.5 + 0.5) * (0.12 + 0.3 * E.raj) + Math.sin(E.t * 6.3 + gi * 1.7) * 0.03 * E.raj) * q.sopra;
    for (let i = 1; i <= Mf; i++) { const u = i / Mf, gg = Math.min(1, 0.35 + 0.8 * u) * q.peso * (1 - 0.55 * E.corre);
      d.copy(tg).multiplyScalar(1 - gg).addScaledVector(E.baixo, gg).addScaledVector(E.tras, 0.05 + E.corre * 1.1 * u).addScaledVector(E.cima, E.corre * 0.35 * u).addScaledVector(sx, sopro * u + q.onda * Math.sin(u * Math.PI * 3 + gi) * 0.35 + (q.solto ? 0.25 : 0) + (E.sac ? Math.sin(E.t * 38 + gi * 0.4) * 0.5 * E.sac * u : 0)).normalize();
      p.addScaledVector(d, passo); L.push(p.clone()); }
    L.ref = cavDirCav(R, j, 0, 1, 0); return L; }); }
/* topete: mechas presas entre as orelhas que deitam na testa e caem sobre os olhos (perfil da cabeça em [z, topo]) */
function cavTopete(R, hd, C, cm, raca) { const crina = C.crina, clara = '#' + new THREE.Color(crina).lerp(new THREE.Color('#f6ead0'), 0.2).getHexString(), PF = [[-0.06, 0.075], [-0.03, 0.095], [0.03, 0.082], [0.09, 0.07], [0.16, 0.058], [0.22, 0.047]], top = z => { for (let i = 0; i < PF.length - 1; i++) if (z <= PF[i + 1][0]) { const t = (z - PF[i][0]) / (PF[i + 1][0] - PF[i][0]); return PF[i][1] + (PF[i + 1][1] - PF[i][1]) * Math.max(0, t); } return PF[PF.length - 1][1]; };
  const Bq = CAV.racas[raca] || {}, tq = Bq.crinaT || raca, Lt = (tq === 'tiro' || tq === 'longa' ? 0.17 : tq === 'corredor' || tq === 'curta' ? 0.11 : 0.14) * Math.min(1.3, cm) * (C.longa || Bq.longa ? 1.4 : 1), fios = [];
  for (const [sx, a, w] of [[-0.026, 1, 0.026], [-0.012, 0, 0.03], [0, 2, 0.028], [0.012, 0, 0.03], [0.026, 1, 0.026], [-0.006, 2, 0.022], [0.014, 3, 0.004], [-0.018, 3, 0.004]]) fios.push({ M: 9, w, e: a === 3 ? 1 : 0.35, sx, a, Lt: Lt * (a === 2 ? 1.15 : a === 1 ? 0.9 : 1) * (a === 3 ? 1.2 : 1), c0: cavTom(crina, 0.7), c1: clara });
  return cavFeixe(R, fios, (q, E) => { const L = [], M = q.M, bal = Math.sin(E.t * 1.6 + q.sx * 90) * (0.004 + 0.006 * E.raj) + E.corre * 0.006;
    for (let i = 0; i <= M; i++) { const u = i / M, z = -0.04 + q.Lt * u, x = q.sx * (1 + u * 1.3) + bal * u * u + (q.a === 3 ? u * u * 0.02 : 0), y = top(z) + 0.008 + 0.012 * Math.sin(u * Math.PI) * (1 - u * 0.5) - (u > 0.7 ? (u - 0.7) * 0.05 : 0); L.push(cavNoCav(R, hd, x, y, z)); }
    L.ref = cavDirCav(R, hd, 1, 0, 0); return L; }); }
/* cauda em cascata: mechas presas em volta do sabugo (R.tail[0..1]) que caem, abrem em leque embaixo e balançam com atraso */
function cavCaudaMechas(R, C, cm) { if (!C.longa && (CAV.racas[R.raca] || {}).longa) C = Object.assign({}, C, { longa: 1 }); const crina = C.crina, clara = '#' + new THREE.Color(crina).lerp(new THREE.Color('#f6ead0'), 0.18).getHexString(), Lb = 0.6 * (C.longa ? 1.3 : 1) * Math.min(1.15, cm), fios = [];
  for (let k = 0; k < 44; k++) { const h = n => CAV_HASH(k * 5 + 11, n), solto = k >= 39; fios.push({ M: 12, j: R.tail[k % 3 === 2 ? 1 : 0], y: -0.01 - 0.09 * h(1), an: h(2) * Math.PI * 2, L: Lb * (0.82 + 0.22 * h(3)) * (solto ? 1.08 : 1), w: solto ? 0.004 : 0.03 + 0.014 * h(4), e: solto ? 1 : 0.55, abre: (0.12 + 0.3 * h(5)) * (solto ? 1.8 : 1), gi: k, c0: cavTom(crina, k % 4 ? 0.75 : 0.6), c1: k % 3 ? clara : crina }); }
  const v = () => new THREE.Vector3();
  return cavFeixe(R, fios, (q, E) => { const T = R.tail, sw = T.reduce((s, x) => s + x.rotation.z, 0), raiz = cavNoCav(R, q.j, Math.cos(q.an) * 0.026, q.y, Math.sin(q.an) * 0.026), d0 = cavDirCav(R, q.j, 0, -1, 0), rad = cavDirCav(R, q.j, Math.cos(q.an), 0, Math.sin(q.an)), lat = new THREE.Vector3(1, 0, 0), L = [raiz.clone()], p = raiz.clone(), d = v(), M = q.M, passo = q.L / M;
    for (let i = 1; i <= M; i++) { const u = i / M, gg = Math.min(1, 0.15 + 1.0 * u) * (1 - 0.6 * E.corre), lag = Math.sin(E.t * 1.7 - u * 2.2 + q.gi * 0.4) * (0.05 + 0.12 * E.raj) * u + Math.sin(E.t * 6.1 - u * 5 + q.gi) * 0.03 * E.raj * u;
      d.copy(d0).multiplyScalar(1 - gg).addScaledVector(E.baixo, gg).addScaledVector(E.tras, E.corre * 1.2 * u + Math.sin(E.ph * Math.PI * 2 - u * 3) * 0.06 * E.corre).addScaledVector(E.cima, E.corre * 0.3 * u).addScaledVector(rad, q.abre * (0.2 + u)).addScaledVector(lat, sw * (0.5 + 0.8 * u) + lag).normalize();
      p.addScaledVector(d, passo); L.push(p.clone()); }
    L.ref = lat; return L; }); }
/* fundir na pele do tronco: perto do corpo, a normal da peça (pescoço, perna) vira a normal do tronco naquele ponto, e volta à
   dela aos poucos ao se afastar. Onde as duas superfícies se cruzam a luz fica igual dos dois lados: some a linha da emenda. */
const CAV_FM = new THREE.Matrix4(), CAV_FV = new THREE.Vector3(), CAV_FN = new THREE.Vector3();
const CAV_F3 = new THREE.Matrix3();
function cavTroncoEm(T, z) { for (let k = 0; k < T.length - 1; k++) if (z >= T[k][0] && z < T[k + 1][0]) return k; return -1; }
function cavFunde(R, g, ate, ms) { const T = R.tronco; if (!T || !R.coluna) return; const p = g.attributes.position.array, n = g.attributes.normal.array, lim = ate || 1.4;
  CAV_FM.copy(R.coluna.matrixWorld).invert().multiply(ms ? ms.matrixWorld : R.root.matrixWorld); CAV_F3.setFromMatrix4(CAV_FM).transpose();
  for (let i = 0; i < p.length; i += 3) { const v = CAV_FV.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(CAV_FM); let a = -1; for (let k = 0; k < T.length - 1; k++) if (v.z >= T[k][0] && v.z < T[k + 1][0]) { a = k; break; } if (a < 0) continue;
    const A = T[a], B = T[a + 1], dz = (B[0] - A[0]) || 1e-3, t = (v.z - A[0]) / dz, c = A[1] + (B[1] - A[1]) * t, rx = A[2] + (B[2] - A[2]) * t, ry = A[3] + (B[3] - A[3]) * t, ey = v.y - c, r = Math.sqrt((v.x / rx) ** 2 + (ey / ry) ** 2);
    if (r >= lim) continue; let w = Math.min(1, (lim - r) / (lim - 1)); w = w * w * (3 - 2 * w);
    CAV_FN.set(v.x / (rx * rx), ey / (ry * ry), -(v.x * v.x * (B[2] - A[2]) / (rx * rx * rx) + ey * (B[1] - A[1]) / (ry * ry) + ey * ey * (B[3] - A[3]) / (ry * ry * ry)) / dz).applyMatrix3(CAV_F3).normalize();
    const x = n[i] + (CAV_FN.x - n[i]) * w, y = n[i + 1] + (CAV_FN.y - n[i + 1]) * w, z = n[i + 2] + (CAV_FN.z - n[i + 2]) * w, l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; }
  g.attributes.normal.needsUpdate = true; }
/* ---- pescoço contínuo (v1.359): uma malha só do fundo do peito até dentro da cabeça, refeita a cada pose ----
   Os dois primeiros anéis ficam presos no peito (não se mexem quando o cavalo baixa a cabeça) e são largos como o tronco
   naquele ponto: os lados e a cernelha do pescoço continuam a superfície do corpo, sem degrau. Os demais seguem pesc1 e
   pesc2, então a curva do pescoço também não tem emenda no meio. Controles: [junta, ao longo, crista, largura, fundura]. */
function cavPescoco(R, ctl, m) { const N = 30, SUB = 4, nk = ctl.length, nr = (nk - 1) * SUB + 1, I = [], cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < nr - 1; i++) for (let k = 0; k < N; k++) { const i0 = i * N + k, i1 = i * N + (k + 1) % N, j0 = i0 + N, j1 = i1 + N; I.push(i0, j0, j1, i0, j1, i1); }
  const pb = nr * N; for (let k = 0; k < N; k++) I.push(pb, (nr - 1) * N + (k + 1) % N, (nr - 1) * N + k);
  const ms = cavMalha(R.root, pb + 1, I, m), U = new Float32Array((pb + 1) * 2); ms.castShadow = false;
  { const so = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); so.geometry.setAttribute('position', ms.geometry.attributes.position); so.geometry.setIndex(I.slice(3 * SUB * N * 6)); so.castShadow = true; so.frustumCulled = false; R.root.add(so); }   /* sombra só a partir do 4º controle */ for (let i = 0; i < nr; i++) for (let k = 0; k < N; k++) U.set([k / N, i / (nr - 1)], (i * N + k) * 2); ms.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  R.root.updateMatrixWorld(true); const v = () => new THREE.Vector3(), C = ctl.map(([j, y, z, rx, rz, fixo, b]) => { const p = new THREE.Vector3(0, y, z), o = { j, p, rx, rz, b: b == null ? 1 : b }; if (fixo) { o.f = fixo; o.pf = fixo.worldToLocal(j.localToWorld(p.clone())); } return o; });   /* b: quanto segue o pescoço (0 = parado no peito) */
  const Q = [], X = [], c0 = [], q = new THREE.Quaternion(), rq = new THREE.Quaternion(); for (let k = 0; k < nk; k++) { Q.push(v()); X.push(v()); }
  for (let i = 0; i < nr; i++) c0.push(v());
  R.pernas.push(() => { const root = R.root; root.getWorldQuaternion(rq).invert();
    for (let k = 0; k < nk; k++) { const c = C[k]; root.worldToLocal(c.j.localToWorld(Q[k].copy(c.p))); X[k].set(1, 0, 0).applyQuaternion(c.j.getWorldQuaternion(q)).applyQuaternion(rq);
      if (c.f && c.b < 1) { const pf = root.worldToLocal(c.f.localToWorld(c.pf.clone())), xf = new THREE.Vector3(1, 0, 0).applyQuaternion(c.f.getWorldQuaternion(q)).applyQuaternion(rq); Q[k].lerp(pf, 1 - c.b); X[k].lerp(xf, 1 - c.b).normalize(); } }
    const R2 = [], pos = ms.geometry.attributes.position.array;
    for (let i = 0; i < nr; i++) { const s = i / SUB, a = Math.min(nk - 2, Math.floor(s)), t = s - a, ix = [Math.max(0, a - 1), a, a + 1, Math.min(nk - 1, a + 2)], P = ix.map(n => Q[n]);
      c0[i].set(cr(P[0].x, P[1].x, P[2].x, P[3].x, t), cr(P[0].y, P[1].y, P[2].y, P[3].y, t), cr(P[0].z, P[1].z, P[2].z, P[3].z, t));
      R2.push([Math.max(1e-3, cr(...ix.map(n => C[n].rx), t)), Math.max(1e-3, cr(...ix.map(n => C[n].rz), t)), X[a].clone().lerp(X[a + 1], t)]); }
    const T = v(), S = v(), D = v();
    for (let i = 0; i < nr; i++) { T.copy(c0[Math.min(nr - 1, i + 1)]).sub(c0[Math.max(0, i - 1)]).normalize(); const [rx, rz, sx] = R2[i]; S.copy(sx).addScaledVector(T, -T.dot(sx)).normalize(); D.crossVectors(S, T).normalize();
      for (let k = 0; k < N; k++) { const an = k / N * Math.PI * 2, cx = Math.cos(an) * rx, cz = Math.sin(an) * rz; pos.set([c0[i].x + S.x * cx + D.x * cz, c0[i].y + S.y * cx + D.y * cz, c0[i].z + S.z * cx + D.z * cz], (i * N + k) * 3); } }
    pos.set([c0[nr - 1].x + T.x * 0.01, c0[nr - 1].y + T.y * 0.01, c0[nr - 1].z + T.z * 0.01], pb * 3);
    ms.geometry.attributes.position.needsUpdate = true; ms.geometry.computeVertexNormals(); cavFunde(R, ms.geometry, 1.9); ms.geometry.computeBoundingSphere(); }); return ms; }
/* ---- perna contínua (v1.359): uma malha só do ombro (ou da anca) até a coroa do casco, refeita a cada pose pelas juntas ----
   Pontos de controle: dentro do corpo, cada junta e o meio de cada osso, cada um com largura e profundidade; entre eles a
   curva é Catmull-Rom, então músculo, joelho, canela e boleto viram uma forma só. A cor desce do pelo do corpo para a da
   canela aos poucos (cor por vértice). O casco continua peça própria, preso no boleto. */
function cavPerna(R, L, f, W, O, corpo, perna) { const KR = (CAV.racas[R.raca] || {}).pernaK, N = 18, SUB = 5, K = KR ? (f ? KR[0] : KR[1]) : f
    ? [[-1, 0.04 * W, 0.06], [0, 0.06 * W, 0.088], [0.5, 0.065 * W, 0.08], [1, 0.056 * O, 0.064 * O], [1.45, 0.048 * O, 0.056 * O], [1.85, 0.031 * O, 0.036 * O], [2, 0.031 * O, 0.037 * O], [2.5, 0.022 * O, 0.031 * O], [3, 0.03 * O, 0.034 * O], [3.55, 0.026 * O, 0.028 * O], [4, 0.032 * O, 0.034 * O]]
    : [[-1, 0.06 * W, 0.11], [0, 0.1 * W, 0.14], [0.5, 0.09 * W, 0.12], [1, 0.07 * O, 0.085 * O], [1.45, 0.06 * O, 0.075 * O], [1.85, 0.038 * O, 0.05 * O], [2, 0.034 * O, 0.05 * O], [2.5, 0.023 * O, 0.032 * O], [3, 0.03 * O, 0.034 * O], [3.55, 0.026 * O, 0.028 * O], [4, 0.032 * O, 0.034 * O]];
  const nk = K.length, nr = (nk - 1) * SUB + 1, I = [], c1 = new THREE.Color(corpo).convertSRGBToLinear(), c2 = new THREE.Color(perna).convertSRGBToLinear();
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; I.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(), nv = nr * N; g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); const C = new Float32Array(nv * 3);
  for (let i = 0; i < nr; i++) { const s0 = i / SUB, a0 = Math.min(nk - 2, Math.floor(s0)), u = K[a0][0] + (K[a0 + 1][0] - K[a0][0]) * (s0 - a0), k = Math.max(0, Math.min(1, (u - 1.75) / 0.45)), c = c1.clone().lerp(c2, k); for (let j = 0; j < N; j++) C.set([c.r, c.g, c.b], (i * N + j) * 3); }   /* do pelo do corpo para a cor da canela, logo acima do joelho */
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const ms = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); ms.castShadow = true; ms.receiveShadow = true; ms.frustumCulled = false; R.root.add(ms);
  const J = L.j, v = () => new THREE.Vector3(), P0 = [v(), v(), v(), v(), v(), v()], T = v(), S = v(), D = v(), F = new THREE.Vector3(0, 0, 1), cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  R.pernas.push(() => { const root = R.root; for (let k = 0; k < 4; k++) root.worldToLocal(J[k].getWorldPosition(P0[k + 1])); root.worldToLocal(J[3].localToWorld(P0[5].set(0, -L.D.d + 0.006, 0.01)));
    P0[0].copy(P0[1]).addScaledVector(P0[1].clone().sub(P0[2]).normalize(), 0.12);   /* começa dentro do corpo */
    const at = u => { const s = Math.max(-1, Math.min(4, u)) + 1, i = Math.min(4, Math.floor(s)), t = s - i; return P0[i].clone().lerp(P0[i + 1], t); };   /* posição ao longo dos ossos (u: -1 dentro do corpo, 0 ombro, 1, 2, 3 juntas, 4 coroa) */
    const ctrl = K.map(q => at(q[0])), pos = g.attributes.position.array;
    if (f) ctrl.forEach((c, i) => { const u = K[i][0]; if (u < 0.8) c.x -= Math.sign(c.x) * 0.032 * W * Math.min(1, (0.8 - u) / 0.8); });   /* o alto da perna da frente entra no corpo: no ombro não fica metade para fora */
    for (let i = 0; i < nr; i++) { const s = i / SUB, a = Math.min(nk - 2, Math.floor(s)), t = s - a, p = [ctrl[Math.max(0, a - 1)], ctrl[a], ctrl[a + 1], ctrl[Math.min(nk - 1, a + 2)]], q = new THREE.Vector3(cr(p[0].x, p[1].x, p[2].x, p[3].x, t), cr(p[0].y, p[1].y, p[2].y, p[3].y, t), cr(p[0].z, p[1].z, p[2].z, p[3].z, t)), rx = cr(K[Math.max(0, a - 1)][1], K[a][1], K[a + 1][1], K[Math.min(nk - 1, a + 2)][1], t), rz = cr(K[Math.max(0, a - 1)][2], K[a][2], K[a + 1][2], K[Math.min(nk - 1, a + 2)][2], t);
      T.copy(ctrl[a + 1]).sub(ctrl[a]).normalize(); S.crossVectors(F, T).normalize(); if (S.lengthSq() < 0.5) S.set(1, 0, 0); D.crossVectors(T, S).normalize();
      for (let j = 0; j < N; j++) { const an = j / N * Math.PI * 2, cx = Math.cos(an) * rx, cz = Math.sin(an) * rz; pos.set([q.x + S.x * cx + D.x * cz, q.y + S.y * cx + D.y * cz, q.z + S.z * cx + D.z * cz], (i * N + j) * 3); } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); cavFunde(R, g, 1.55); g.computeBoundingSphere(); }); }
/* cabeças que não são de cavalo: perfil (z, y, rx, ry), focinho encurtado (fz), orelhas */
const CAV_CAB = {
  camelo: { fz: 1.02, dy: 0.018, ox: 0.045, oz: -0.04, orx: -0.5, orz: 0.75, perfil: [[-0.06, 0.02, 0.034, 0.042], [-0.03, 0.012, 0.056, 0.066], [0.03, 0.004, 0.056, 0.062], [0.1, -0.008, 0.044, 0.05], [0.17, -0.016, 0.038, 0.044], [0.23, -0.026, 0.041, 0.05], [0.28, -0.042, 0.042, 0.048], [0.31, -0.054, 0.028, 0.032], [0.325, -0.06, 0.01, 0.012]], orelha: [[0, 0, 0.012, 0.007], [0.018, 0.002, 0.013, 0.007], [0.032, 0.002, 0.007, 0.004], [0.04, 0, 0.001, 0.001]] },
  elefante: { fz: 0.75, dy: 0.0, ox: 0.04, oz: -0.05, orx: -0.3, orz: 0.3, olho: [0.083, 0.03, 0.075], perfil: [[-0.1, 0.035, 0.03, 0.03], [-0.085, 0.035, 0.07, 0.075], [-0.05, 0.035, 0.095, 0.1], [0.0, 0.03, 0.104, 0.108], [0.05, 0.02, 0.1, 0.104], [0.1, 0.006, 0.088, 0.09], [0.15, -0.008, 0.074, 0.074], [0.19, -0.016, 0.064, 0.062], [0.22, -0.02, 0.058, 0.055], [0.235, -0.02, 0.045, 0.042]], orelha: [[0, 0, 0.004, 0.004], [0.01, 0, 0.001, 0.001]] },
  lhama: { fz: 0.76, dy: 0.012, ox: 0.032, oz: -0.03, orx: -0.12, orz: 0.12, perfil: [[-0.06, 0.03, 0.04, 0.05], [-0.025, 0.016, 0.062, 0.072], [0.035, 0.002, 0.058, 0.064], [0.1, -0.01, 0.044, 0.048], [0.16, -0.02, 0.036, 0.04], [0.205, -0.028, 0.033, 0.035], [0.232, -0.034, 0.02, 0.022], [0.243, -0.036, 0.007, 0.008]], orelha: [[0, 0, 0.015, 0.009], [0.035, 0.004, 0.02, 0.011], [0.075, 0.008, 0.017, 0.009], [0.105, 0.004, 0.008, 0.005], [0.118, -0.002, 0.001, 0.001]] } };
function buildHorse(pel, raca) {
  const sp = String(pel).split(':'); pel = sp[0]; raca = raca || sp[1] || 'sela';
  const B = CAV.racas[raca] || CAV.racas.sela, C = CAV.pelagens[pel] || CAV.pelagens.baio, corpo = cavMat(C.corpo, B.pele || 'fur'), crina = cavMat(C.crina, 'hair'), crina2 = cavMat(cavTom(C.crina, 0.78), 'hair'), perna = cavMat(C.perna, 'fur'), casco = cavMat('#2a2420', 'leather'), coroa = cavMat(C.perna === C.corpo ? '#3a3028' : C.perna, 'fur'), foc = cavMat(C.focinho, 'skin'), olho = cavMat('#0c0806', 'gem'), brilho = new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), narina = cavMat('#140c08', 'skin');
  const W = B.larg, O = B.osso, dy = (B.perna - 1) * 0.72, h0 = 0.7 + dy;
  const R = { root: new THREE.Group(), pel, raca, legs: [], tail: [], crina: [], mechas: [], cabelo: [], pernas: [], h0, dy }, root = R.root;
  /* tronco: uma casca só presa na coluna (no galope a pelve e o peito mal inclinam); anéis em [z, y, largura, altura] do mundo.
     A garupa desce funda atrás (nádega e coxa) para a perna de trás nascer dentro do corpo, sem degrau. */
  const pelve = cavJunta(root, 0, h0, -0.3); R.pelve = pelve; const coluna = cavJunta(pelve, 0, 0, 0.28); R.coluna = coluna; const peito = cavJunta(coluna, 0, 0, 0.3); R.peito = peito;
  const T = B.troncoT || [[-0.62, 0.75, 0.02, 0.02], [-0.6, 0.745, 0.1, 0.12], [-0.56, 0.725, 0.16, 0.2], [-0.5, 0.7, 0.195, 0.24], [-0.42, 0.695, 0.21, 0.245], [-0.33, 0.7, 0.21, 0.232], [-0.22, 0.695, 0.2, 0.215], [-0.1, 0.685, 0.196, 0.207], [0.02, 0.678, 0.2, 0.208], [0.13, 0.682, 0.2, 0.217], [0.22, 0.695, 0.19, 0.236], [0.31, 0.698, 0.172, 0.228], [0.39, 0.675, 0.14, 0.195], [0.45, 0.648, 0.095, 0.135], [0.49, 0.632, 0.035, 0.045]];
  const TT = T.map(([z, y, rx, ry]) => [z + 0.02, y - 0.7, rx * W, ry * (0.94 + 0.06 * O)]); R.tronco = cavDenso(TT, 4);   /* as capas da tralha seguem a mesma curva, com anéis mais juntos */
  cavCasca(coluna, TT, corpo, 'z', 40, 3);
  /* músculos: espádua e a massa da coxa, achatados e grudados no tronco */
  for (const sx of [-1, 1]) { const b = cavBola(peito, 0.1, corpo, sx * 0.112 * W, -0.06, 0.03, 0.5, 1.35, 1.05); b.rotation.x = -0.35; root.updateMatrixWorld(true); cavFunde(R, b.geometry, 1.25, b); }
  if (C.manchas) { const mm = cavMat(C.manchas, 'fur'), A = TT; for (const [z, an, r, e] of [[-0.3, 0.5, 0.11, 1.3], [-0.42, 1.25, 0.08, 1], [0.08, 2.2, 0.12, 0.9], [0.28, 0.35, 0.08, 1.2], [-0.12, 2.75, 0.09, 1.1], [0.12, 0.9, 0.06, 1]]) { const q = A.reduce((m, x) => Math.abs(x[0] - z) < Math.abs(m[0] - z) ? x : m), px = Math.cos(an) * q[2], py = q[1] + Math.sin(an) * q[3], bl = cavBola(coluna, r, mm, px * 0.99, py * 0.99 + q[1] * 0.01, z - 0.02, 1, e, 1.25); bl.lookAt(new THREE.Vector3(px * 3, q[1] + Math.sin(an) * q[3] * 3, z - 0.02).applyMatrix4(coluna.matrixWorld)); bl.scale.set(1, e, 0.12); } }   /* malhas do pampa */
  /* pescoço: crista atrás (lado -z da junta), mais grosso na base; a raça de guerra arqueia */
  const pesc1 = cavJunta(peito, 0, 0.1, 0.08); R.pesc1 = pesc1; pesc1.rotation.x = 0.7; const L1 = 0.3 * B.pesc, L2 = 0.24 * B.pesc, ar = B.arco || 0;
  const pesc2 = cavJunta(pesc1, 0, L1, 0); R.pesc2 = pesc2; pesc2.rotation.x = 0.15;
  cavPescoco(R, [[pesc1, -0.27, -0.03, 0.168 * W, 0.18, peito, 0], [pesc1, -0.16, -0.025, 0.16 * W, 0.2, peito, 0.3], [pesc1, -0.05, -0.02, 0.146 * W, 0.2, peito, 0.7], [pesc1, L1 * 0.2, -0.01, 0.13 * W, 0.18], [pesc1, L1 * 0.52, -0.004 - ar * 0.1, 0.112 * W, 0.155],   /* ao longo de pesc1/pesc2 em fração do comprimento: na raça de pescoço curto os pontos não se amontoam */
    [pesc2, 0.0, -0.002 - ar * 0.1, 0.09 * W, 0.126], [pesc2, L2 * 0.38, -0.005 - ar * 0.06, 0.078 * W, 0.108], [pesc2, L2 * 0.75, -0.008, 0.07 * W, 0.097], [pesc2, L2 + 0.03, 0.005, 0.066 * W, 0.092]], corpo);
  /* cabeça: anéis ao longo de +z (para o focinho); a de tiro tem o perfil romano */
  const cab = cavJunta(pesc2, 0, L2 - 0.02, 0); R.cab = cab; cab.rotation.x = 0.5; const K = B.cab, rom = B.romano ? 0.012 : 0;
  const hd = cavJunta(cab, 0, 0, 0); hd.scale.setScalar(K);
  const CT = CAV_CAB[B.cabT] || null, FZ = CT ? CT.fz : 1;   /* v1.401: camelo e lhama têm cabeça e orelhas próprias */
  if (CT) cavCasca(hd, CT.perfil, corpo, 'z', 26, 3); else cavCasca(hd, [[-0.06, 0.025, 0.04, 0.05], [-0.03, 0.01, 0.068, 0.085], [0.03, -0.005, 0.07, 0.085], [0.09, 0.0 + rom, 0.058, 0.068], [0.16, 0.002 + rom, 0.048, 0.054], [0.22, -0.004, 0.043, 0.048], [0.27, -0.016, 0.047, 0.052], [0.305, -0.024, 0.036, 0.04], [0.322, -0.03, 0.015, 0.018]], corpo, 'z', 26, 3);
  for (const s of [-1, 1]) { cavBola(hd, 0.05, corpo, s * 0.032, -0.045, 0.03, 0.55, 0.9, 1.15); cavBola(hd, 0.032, foc, s * 0.022, -0.028 - (CT ? CT.dy : 0), 0.285 * FZ, 0.75, 0.9, 1);
    cavBola(hd, 0.011, narina, s * 0.03, -0.02 - (CT ? CT.dy : 0), 0.3 * FZ, 0.6, 1, 1.2); cavBola(hd, 0.022, corpo, s * 0.05, 0.045, 0.045, 0.8, 0.55, 1.1);
    const OL = CT && CT.olho || [0.058, 0.033, 0.05]; cavBola(hd, 0.016, olho, s * OL[0], OL[1], OL[2], 0.7, 1, 1.1); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 4), brilho); bb.position.set(s * (OL[0] + 0.011), OL[1] + 0.007, OL[2] + 0.006); hd.add(bb);
    const or = cavJunta(hd, s * (CT ? CT.ox : 0.036), 0.075, CT ? CT.oz : -0.035); cavCasca(or, CT ? CT.orelha : [[0, 0, 0.018, 0.012], [0.035, 0.004, 0.02, 0.012], [0.065, 0.006, 0.012, 0.008], [0.085, 0.004, 0.002, 0.002]], corpo, 'y', 12, 2); or.rotation.set(CT ? CT.orx : -0.35, 0, -s * (CT ? CT.orz : 0.22)); R['orelha' + (s < 0 ? 'E' : 'D')] = or; }
  cavBola(hd, 0.02, foc, 0, -0.045 - (CT ? CT.dy : 0), 0.27 * FZ, 1.2, 0.7, 1.1);
  /* crina: crista grossa e duas camadas de mechas que caem para a direita, as de baixo mais escuras; topete na testa */
  if (!B.semCrina) cavCasca(pesc1, [[-0.11, -0.212, 0.004, 0.004], [-0.07, -0.207, 0.017, 0.019], [0.0, -0.2, 0.026, 0.028], [0.08, -0.19, 0.036, 0.036], [0.2, -0.158 + ar * 0.08, 0.034, 0.033], [L1 + 0.02, -0.124, 0.03, 0.029]], crina, 'y', 10, 3); if (!B.semCrina) cavCasca(pesc2, [[-0.03, -0.122, 0.03, 0.029], [L2, -0.092, 0.026, 0.025], [L2 + 0.05, -0.072, 0.01, 0.01]], crina, 'y', 10, 3);
  root.updateMatrixWorld(true); const cm = B.crina;
  { const NE = [], sec = (j, A) => { for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1]; for (let k = 0; k < 3; k++) { const t = k / 3; NE.push({ j, y: a[0] + (b[0] - a[0]) * t, c: a[1] + (b[1] - a[1]) * t, rx: a[2] + (b[2] - a[2]) * t, rz: a[3] + (b[3] - a[3]) * t }); } } };
    sec(pesc1, [[-0.06, -0.02, 0.145 * W, 0.2], [L1 * 0.2, -0.01, 0.13 * W, 0.18], [L1 * 0.52, -0.004 - ar * 0.1, 0.112 * W, 0.155], [L1, -0.002 - ar * 0.1, 0.09 * W, 0.126]]);
    sec(pesc2, [[0, -0.002 - ar * 0.1, 0.09 * W, 0.126], [L2 * 0.38, -0.005 - ar * 0.06, 0.078 * W, 0.108], [L2 * 0.75, -0.008, 0.07 * W, 0.097], [L2 + 0.01, 0.005, 0.066 * W, 0.092]]);
    if (!B.semCrina) { cavCrinaRaca(R, NE, raca, C, cm); cavTopete(R, hd, C, cm, raca); } }
  if (C.chifre) { const ch = new THREE.Group(), alt = 0.36, rb = 0.028, mc = cavMat(C.chifre, 'gem'), mf = cavMat(C.friso, 'metal'); ch.position.set(0, 0.065, 0.04); ch.rotation.x = -0.85; hd.add(ch);
    const co = new THREE.Mesh(new THREE.ConeGeometry(rb, alt, 16), mc); co.position.y = alt / 2; co.castShadow = true; ch.add(co);
    for (let k = 0; k < 44; k++) { const u = k / 44, t = u * Math.PI * 2 * 6, r = rb * (1 - u) + 0.0015, b = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * (1 - u * 0.65), 6, 5), mf); b.position.set(Math.cos(t) * r, u * alt, Math.sin(t) * r); ch.add(b); } }
  /* cauda: sabugo (R.tail, a corrente que as poses movem) e um feixe cheio, em duas camadas, que cai e abre embaixo */
  let pai = cavJunta(pelve, 0, 0.1, -0.31); pai.rotation.x = 0.6; for (let k = 0; k < 4; k++) { R.tail.push(pai); if (k < 2 && B.caudaT !== 'corda') cavCasca(pai, [[0.02, 0, 0.038 - k * 0.008, 0.034 - k * 0.008], [-0.05, 0, 0.036 - k * 0.008, 0.032 - k * 0.008], [-0.11, 0, 0.032 - k * 0.008, 0.029 - k * 0.008]], k ? crina : corpo, 'y', 14, 2); pai = cavJunta(pai, 0, -0.1, 0); pai.rotation.x = 0.1; }
  if (B.caudaT === 'corda') { R.tail.forEach((j, k) => cavCasca(j, [[0.02, 0, 0.026 - k * 0.004, 0.026 - k * 0.004], [-0.105, 0, 0.022 - k * 0.004, 0.022 - k * 0.004]], corpo, 'y', 12, 1)); const ta = R.tail[3], tf = cavMat(cavTom(C.crina, 0.6), 'hair'); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.09, 5), tf); c.position.set(Math.cos(a) * 0.008, -0.12, Math.sin(a) * 0.008); c.rotation.set(Math.PI + Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25); ta.add(c); } }   /* cauda de corda com tufo na ponta (elefante) */
  else cavCaudaMechas(R, C, cm);
  /* pernas: músculo em cima (preso fundo no corpo), canela fina com tendão, boleto, quartela, coroa e casco */
  const perna4 = (lado, f) => { const D0 = f ? CAV.frente : CAV.tras, D = { a: D0.a * B.perna, b: D0.b * B.perna, c: D0.c * B.perna * (B.quartela || 1), d: D0.d }, b0 = f ? D0.ombro : D0.quadril, o = [b0[0] * W, b0[1] + dy, b0[2]];
    const j0 = cavJunta(root, lado * o[0], o[1], o[2]), j1 = cavJunta(j0, 0, -D.a, 0), j2 = cavJunta(j1, 0, -D.b, 0), j3 = cavJunta(j2, 0, -D.c, 0), L = { f, lado, j: [j0, j1, j2, j3], D, base: o };
    cavPerna(R, L, f, W, O, C.corpo, C.perna);
    if (B.pata === 'redonda') { const pe = new THREE.Group(); pe.position.set(0, -D.d - 0.046, 0.012); j3.add(pe); const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.128, 0.15, 22), corpo); pd.position.y = 0.075; pd.castShadow = true; pe.add(pd); const sola = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.126, 0.012, 22), cavMat('#4a4642', 'leather')); sola.position.y = 0.006; pe.add(sola);
      const un = cavMat('#c8bea8', 'skin'); for (let k = -1; k <= 1; k++) { const a = k * 0.45, u = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), un); u.scale.set(1, 0.75, 0.5); u.position.set(Math.sin(a) * 0.124, 0.022, Math.cos(a) * 0.124); u.rotation.y = a; pe.add(u); }
      const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(); R.pernas.push(() => { pe.quaternion.identity(); j3.getWorldQuaternion(q1).invert(); R.root.getWorldQuaternion(q2); pe.quaternion.copy(q1.multiply(q2)); });   /* o pé fica sempre de pé no chão, seja qual for o ângulo da junta */
    } else {   /* pé redondo de elefante, com cinco unhas */
    cavCasca(j3, [[-D.d + 0.006, 0.01, 0.032 * O, 0.034 * O], [-D.d - 0.02, 0.014, 0.037 * O, 0.04 * O], [-D.d - 0.044, 0.02, 0.043 * O, 0.047 * O], [-D.d - 0.046, 0.02, 0.04 * O, 0.044 * O]], casco, 'y', 18, 1);
    cavCasca(j3, [[-D.d + 0.012, 0.008, 0.034 * O, 0.036 * O], [-D.d + 0.0, 0.01, 0.035 * O, 0.037 * O]], coroa, 'y', 16, 0); }
    if (B.pena) { const pn = 0.6 + 0.4 * B.pena; cavCasca(j3, [[0.03, 0.0, 0.03 * O, 0.034 * O], [-0.01, -0.006, 0.042 * O * pn, 0.05 * O * pn], [-D.d * 0.6, -0.002, 0.05 * O * pn, 0.057 * O * pn], [-D.d - 0.03, 0.008, 0.058 * O * pn, 0.064 * O * pn], [-D.d - 0.036, 0.01, 0.05 * O, 0.056 * O]], crina2, 'y', 20, 2); }   /* penacho (não balança: fica no casco) */
    return L; };
  R.legs = [perna4(-1, 1), perna4(1, 1), perna4(-1, 0), perna4(1, 0)];
  root.scale.setScalar(B.esc); R.esc = B.esc; return R; }
function cavDenso(aneis, S) { const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t), A = [], n0 = aneis.length; for (let i = 0; i < n0 - 1; i++) { const p0 = aneis[Math.max(0, i - 1)], p1 = aneis[i], p2 = aneis[i + 1], p3 = aneis[Math.min(n0 - 1, i + 2)]; for (let k = 0; k < S; k++) A.push(p1.map((_, j) => cr(p0[j], p1[j], p2[j], p3[j], k / S))); } A.push(aneis[n0 - 1].slice()); return A; }
function cavTom(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

/* ---- tralha ----
   capa sobre o tronco: só a parte de cima do anel (de a0 a a1, em radianos; 0 é o lado direito, PI/2 o lombo), afastada k */
function cavCapa(par, aneis, k, a0, a1, m, N, rep) { N = N || 16; const P = [], U = [], I = [], n = aneis.length, len = aneis[n - 1][0] - aneis[0][0];
  for (let i = 0; i < n; i++) { const [z, y, rx, ry] = aneis[i]; for (let j = 0; j <= N; j++) { const t = a0 + (a1 - a0) * j / N; P.push(Math.cos(t) * rx * k, y + Math.sin(t) * ry * k, z); U.push((j / N) * (rep ? rep[0] : 1), ((z - aneis[0][0]) / (len || 1)) * (rep ? rep[1] : 1)); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + N + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); m.side = THREE.DoubleSide; const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; }
/* barra que cai dos dois lados (manta e barda), do fim da capa até 'alt' abaixo, abrindo um pouco; dentes: a borda de baixo
   recortada em pontas, na cor da orla. Devolve, para cada lado, onde fica o meio da barra (para o emblema). */
function cavSaia(par, aneis, k, ang, alt, m, orla, dentes) { const meio = [];
  for (const lado of [ang, Math.PI - ang]) { const P = [], U = [], I = [], n = aneis.length, base = [], len = aneis[n - 1][0] - aneis[0][0]; for (let i = 0; i < n; i++) { const [z, y, rx, ry] = aneis[i], x = Math.cos(lado) * rx * k, yy = y + Math.sin(lado) * ry * k, h = typeof alt === 'function' ? alt(z) : alt; P.push(x, yy, z, x * 1.08, yy - h, z); U.push((z - aneis[0][0]) / (len || 1) * 4, 0, (z - aneis[0][0]) / (len || 1) * 4, h / 0.1); base.push([x * 1.08, yy - h, z]); if (Math.abs(z + 0.02) < len / (n - 1) * 0.6 && !meio[lado === ang ? 0 : 1]) meio[lado === ang ? 0 : 1] = [x * 1.04, yy - h * 0.48, z]; }
    for (let i = 0; i < n - 1; i++) { const p = i * 2; I.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; const ms = new THREE.Mesh(g, mm); ms.castShadow = true; par.add(ms);
    if (orla) { const Q = [], J = []; for (let i = 0; i < base.length - 1; i++) { const a = base[i], b = base[i + 1], dd = dentes || 0.035; for (let s2 = 0; s2 < 2; s2++) { const u0 = s2 / 2, u1 = (s2 + 1) / 2, um = (u0 + u1) / 2, L = (t, q) => a[q] + (b[q] - a[q]) * t, o = Q.length / 3; Q.push(L(u0, 0) * 1.002, L(u0, 1) + 0.022, L(u0, 2), L(u1, 0) * 1.002, L(u1, 1) + 0.022, L(u1, 2), L(um, 0) * 1.01, L(um, 1) - dd, L(um, 2), L(u0, 0) * 1.002, L(u0, 1), L(u0, 2), L(u1, 0) * 1.002, L(u1, 1), L(u1, 2)); J.push(o, o + 1, o + 2, o, o + 3, o + 1, o + 3, o + 4, o + 1); } }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g2.setIndex(J); g2.computeVertexNormals(); const om = orla.clone(); om.side = THREE.DoubleSide; const o2 = new THREE.Mesh(g2, om); o2.castShadow = true; par.add(o2); } }
  return meio; }
/* pano com padrão: losangos em dois tons da cor da casa, fio da cor do metal nas linhas e um forro bordado na borda */
/* mão pintada (couro lakota e cavalo das planícies) */
function cavMao(x, cx, cy, k, cor) { x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = cor; x.beginPath(); x.ellipse(0, 10, 22, 24, 0, 0, 7); x.fill(); for (const [a, l] of [[-0.5, 30], [-0.17, 38], [0.12, 40], [0.4, 34]]) { x.save(); x.rotate(a); x.fillRect(-5, -l - 4, 10, l); x.beginPath(); x.arc(0, -l - 4, 5, 0, 7); x.fill(); x.restore(); } x.save(); x.rotate(-1.25); x.fillRect(-5, -28, 10, 22); x.restore(); x.restore(); }
function cavPano(c1, c2, tipo) { const k = 'pano' + c1 + c2 + tipo; CAV._pano = CAV._pano || {}; if (CAV._pano[k]) return CAV._pano[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'), esc = cavTom(c1, 0.72);
  x.fillStyle = c1; x.fillRect(0, 0, 256, 256); if (tipo === 'losango') { x.fillStyle = esc; for (const [a, b] of [[0, 0], [128, 128], [256, 0], [0, 256], [256, 256]]) { x.beginPath(); x.moveTo(a, b - 128); x.lineTo(a + 128, b); x.lineTo(a, b + 128); x.lineTo(a - 128, b); x.closePath(); x.fill(); } x.strokeStyle = c2; x.globalAlpha = 0.55; x.lineWidth = 3; for (let i = -256; i <= 512; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); } x.globalAlpha = 1; x.fillStyle = c2; for (const [a, b] of [[128, 0], [0, 128], [256, 128], [128, 256]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } }
  else if (tipo === 'pintado') { x.strokeStyle = c2; x.fillStyle = c2; x.lineWidth = 9; x.beginPath(); x.arc(64, 70, 34, 0, 7); x.stroke(); x.beginPath(); x.arc(64, 70, 9, 0, 7); x.fill(); cavMao(x, 180, 170, 1.1, c2); x.fillStyle = cavTom(c2, 0.6); for (let i = 0; i < 6; i++) x.fillRect(150 + i * 14, 40, 7, 40); x.fillRect(20, 200, 90, 8); x.fillRect(20, 220, 90, 8); }   /* couro pintado lakota: círculo, mão e riscos de feitos */
  else if (tipo === 'penas') { x.fillStyle = c1; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const px = i * 44 + (r % 2) * 22 - 10, py = r * 64; x.fillStyle = '#f4efe2'; x.beginPath(); x.ellipse(px + 22, py + 32, 13, 30, 0, 0, 7); x.fill(); x.fillStyle = c2; x.beginPath(); x.ellipse(px + 22, py + 52, 12, 13, 0, 0, 7); x.fill(); x.fillStyle = '#8a7a5a'; x.fillRect(px + 21, py + 2, 2, 58); } }   /* penas de águia, brancas de ponta escura */
  else if (tipo === 'cruz') { x.fillStyle = c2; x.fillRect(104, 40, 48, 176); x.fillRect(40, 104, 176, 48); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(150, 40, 2, 176); x.fillRect(40, 150, 176, 2); }   /* cruz das ordens (Cruzados) */
  else if (tipo === 'quadro') { x.fillStyle = c2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64); }   /* quadriculado (Europa da pólvora) */
  else if (tipo === 'escama') { const esc2 = cavTom(c1, 0.7); for (let r = 0; r < 12; r++) for (let i = -1; i < 13; i++) { const px = i * 22 + (r % 2) * 11, py = r * 22; x.fillStyle = (i + r) % 3 ? c1 : esc2; x.beginPath(); x.arc(px + 11, py + 4, 11, 0, Math.PI); x.fill(); x.fillStyle = c2; x.fillRect(px + 10, py + 2, 2, 2); } }   /* escamas (catafracto) */
  else if (tipo === 'acolch') { const clara = '#' + new THREE.Color(c1).lerp(new THREE.Color('#ffffff'), 0.12).getHexString(); for (let i = 0; i < 256; i += 32) { const gr = x.createLinearGradient(i, 0, i + 32, 0); gr.addColorStop(0, esc); gr.addColorStop(0.5, clara); gr.addColorStop(1, esc); x.fillStyle = gr; x.fillRect(i, 0, 32, 256); }   /* gomos acolchoados em pé */
    x.fillStyle = c2; x.globalAlpha = 0.7; for (let i = 0; i <= 256; i += 32) for (let y = 4; y < 256; y += 12) x.fillRect(i - 1, y, 2, 6); for (let y = 0; y < 256; y += 64) for (let i = 0; i < 256; i += 6) x.fillRect(i, y, 3, 2); x.globalAlpha = 1; }   /* costura */
  else if (tipo === 'lamela') { const cs = [c1, cavTom(c1, 0.86), cavTom(c1, 1.12)]; x.fillStyle = '#1c120a'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { const px = i * 32 + (r % 2) * 16, py = r * 32; x.fillStyle = cs[(i * 7 + r * 3 + 9) % 3]; x.beginPath(); x.moveTo(px + 2, py + 1); x.lineTo(px + 30, py + 1); x.lineTo(px + 30, py + 24); x.quadraticCurveTo(px + 16, py + 32, px + 2, py + 24); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(px + 4, py + 3, 24, 3); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(px + 28, py + 3, 2, 20); x.fillStyle = c2; x.fillRect(px + 13, py + 8, 6, 4); x.fillRect(px + 13, py + 18, 6, 4); } }   /* plaquinhas presas por cordões (a cor da casa nos cordões) */
  else { x.fillStyle = esc; for (let y = 0; y < 256; y += 32) x.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 3500; i++) { x.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.06) + ')'; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 1); }   /* trama do tecido */
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return CAV._pano[k] = t; }
/* o: { sela: 'simples'|'fina'|'guerra'|'sem', manta: [c1, c2], barda: [c1, c2], grau: 'acolch'|'couro'|'malha'|'placas', casa: 'valcarne' (emblema na barda) }.
   Etapa 8: a barda em 4 degraus — acolchoada (pano em gomos, capuz de pano), couro ou lamelar (plaquinhas com cordões,
   testeira e crineira de couro), malha (a de antes: caparazão sobre a malha, testeira e crineira de aço) e placas
   (peitoral e garupa de aço sobre o pano, testeira com abas). A sela sem estribo tem quatro cornos e não tem estribos.
   Fica em R._tralha. */
function cavTralha(R, o) { o = o || {}; const T = new THREE.Group(), m = (c, r, mt, mp) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.75 : r, metalness: mt || 0, map: mp || null }), couro = m(o.sela === 'fina' ? '#5a3214' : o.sela === 'guerra' ? '#2a1a10' : o.sela === 'sem' ? '#7a5430' : '#3e2614', 0.55), escuro = m('#1e140c', 0.7), metal = m('#c8a050', 0.32, 0.8), aco = m('#a8b0b8', 0.28, 0.85), W = (CAV.racas[R.raca] || CAV.racas.sela).larg;
  const C = R.coluna, TR = R.tronco, faixa = (a, b) => TR.filter(q => q[0] >= a && q[0] <= b), tacha = (par, x, y, z, r) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r || 0.008, 8, 6), metal); q.position.set(x, y, z); par.add(q); };
  const grau = o.barda ? (o.grau || 'malha') : null, couroB = m('#5a3a1e', 0.6, 0.05);
  if (o.barda) { const [c1, c2] = o.barda, pano = grau === 'couro' ? m('#ffffff', 0.55, 0.08, cavPano(c1, c2, o.bardaTipo || 'lamela')) : m('#ffffff', 0.85, 0, cavPano(c1, c2, o.bardaTipo || (grau === 'acolch' ? 'acolch' : 'losango'))), orla = grau === 'acolch' ? m(c2, 0.8, 0) : grau === 'couro' ? couroB : m(c2, 0.45, 0.4), A = faixa(-0.57, 0.47), dA = grau === 'acolch' ? 0.05 : grau === 'couro' ? -0.03 : grau === 'placas' ? -0.06 : 0, alt = z => 0.33 + dA - Math.max(0, z - 0.25) * 0.5;
    cavCapa(C, A, grau === 'acolch' ? 1.075 : 1.06, -0.5, Math.PI + 0.5, pano, 26, o.bardaTipo === 'pintado' ? [1, 1.3] : [3, 4]); const meio = cavSaia(C, A, grau === 'acolch' ? 1.075 : 1.06, -0.5, alt, pano, orla, grau === 'acolch' ? 0.02 : 0.045);
    if (grau === 'placas') { const junta = m('#5e646c', 0.35, 0.85); for (const [a, b] of [[-0.57, -0.22], [0.24, 0.47]]) { const F2 = faixa(a, b); cavCapa(C, F2, 1.1, -0.3, Math.PI + 0.3, aco, 18); cavSaia(C, F2, 1.1, -0.3, 0.12, aco, metal, 0.015);
        for (let k = 1; k < F2.length - 1; k += 2) { const [z, y, rx, ry] = F2[k], j = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 5, 24, Math.PI + 0.6), junta); j.scale.set(rx * 1.115, ry * 1.115, 1); j.position.set(0, y, z); j.rotation.z = -0.3; C.add(j); }   /* juntas entre as lâminas de aço */
        for (const z of [a + 0.04, b - 0.04]) { const q = F2.reduce((u, v) => Math.abs(v[0] - z) < Math.abs(u[0] - z) ? v : u); for (const t of [0.6, Math.PI / 2, Math.PI - 0.6]) tacha(C, Math.cos(t) * q[2] * 1.12, q[1] + Math.sin(t) * q[3] * 1.12, q[0], 0.012); } } }   /* peitoral e garupa de aço em lâminas, com rebites de latão */
    cavCapa(C, A, 1.075, Math.PI / 2 - 0.07, Math.PI / 2 + 0.07, orla, 4);   /* friso no lombo */
    for (const lado of [-0.5, Math.PI + 0.5]) cavCapa(C, A.map(q => q), 1.072, lado - (lado < 1 ? 0 : 0.06), lado + (lado < 1 ? 0.06 : 0), orla, 2);   /* friso onde a capa vira barra */
    if (typeof emblema3D === 'function' && o.casa && HERALDS[o.casa]) meio.forEach((p, i) => { if (!p) return; const e = emblema3D(HERALDS[o.casa], 0.11); if (!e) return; const sx = i ? -1 : 1; e.position.set(p[0] + sx * 0.02, p[1] - 0.02, p[2] - 0.14); e.rotation.set(0, sx * Math.PI / 2, -sx * 0.06); C.add(e); });
    const mt = grau === 'acolch' ? pano : grau === 'couro' ? couroB : aco, hd = R.cab.children[0]; if (hd) { cavCasca(hd, [[-0.03, 0.06, 0.056, 0.032], [0.1, 0.057, 0.051, 0.031], [0.2, 0.045, 0.039, 0.027], [0.25, 0.034, 0.02, 0.015]], mt, 'z', 20, 2); if (grau !== 'acolch') for (const sx of [-1, 1]) cavCasca(hd, [[0.02, 0.03, 0.012, 0.03], [0.07, 0.03, 0.012, 0.03]], mt, 'z', 10, 0).position.x = sx * 0.06; if (grau === 'malha' || grau === 'placas') { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.011, grau === 'placas' ? 0.1 : 0.07, 10), aco); sp.position.set(0, 0.1, 0.05); sp.rotation.x = -0.6; hd.add(sp); } if (grau === 'placas') for (const sx of [-1, 1]) { const ab = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.07, 0.13), aco); ab.position.set(sx * 0.062, -0.005, 0.1); ab.rotation.y = sx * 0.12; hd.add(ab); } }   /* testeira: de pano, de couro ou de aço (com abas nas placas) e espigão */
    if (grau !== 'acolch') { const N = 7; for (let k = 0; k < N; k++) { const y = -0.1 + k * 0.058, rz = 0.2 - k * 0.012, rx = (0.152 - k * 0.008) * W; const pl = new THREE.Mesh(new THREE.TorusGeometry(1, grau === 'placas' ? 0.016 : 0.012, 6, 20, Math.PI * 0.9), grau === 'couro' ? couroB : aco); pl.scale.set(rx, rz * 0.55, 1); pl.rotation.set(Math.PI / 2, 0, Math.PI * 1.05); pl.position.set(0, y, -rz * 0.42); pl.castShadow = true; R.pesc1.add(pl); } }   /* crineira: lamelas que abraçam a crista */ }
  if (o.manta) { const [c1, c2] = o.manta, A = faixa(-0.28, 0.25), mt = m('#ffffff', 0.85, 0, cavPano(c1, c2, o.mantaTipo || 'listra')); cavCapa(C, A, 1.035, -0.2, Math.PI + 0.2, mt, 20, o.mantaTipo === 'penas' ? [1, 1] : [2, 2]); cavSaia(C, A, 1.035, -0.2, 0.15, mt, m(c2, 0.45, 0.35), 0.03); }
  if (o.sela) { const g = o.sela === 'guerra', A = faixa(-0.16, 0.14); cavCapa(C, A, 1.08, Math.PI / 2 - 0.75, Math.PI / 2 + 0.75, couro, 14);   /* assento */
    cavCapa(C, A, 1.088, Math.PI / 2 - 0.72, Math.PI / 2 - 0.68, escuro, 1); cavCapa(C, A, 1.088, Math.PI / 2 + 0.68, Math.PI / 2 + 0.72, escuro, 1);   /* costura das bordas */
    const top = A.map(([z, y, rx, ry]) => y + ry * 1.08), arco = (z, y, r, alt, inc) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 10, 20, Math.PI), couro); q.scale.set(1, alt / r, 1); q.position.set(0, y, z); q.rotation.x = inc; q.castShadow = true; T.add(q); for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6; tacha(T, Math.cos(a) * r, y + Math.sin(a) * alt * Math.cos(inc), z + 0.022 - Math.sin(a) * alt * Math.sin(inc), 0.007); } };
    if (o.sela !== 'sem') { arco(-0.15, top[0] - 0.02, 0.1, g ? 0.12 : 0.06, -0.25); arco(0.13, top[top.length - 1] - 0.02, 0.07, g ? 0.1 : 0.06, 0.2); const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.05, 10), couro); ch.position.set(0, top[top.length - 1] + (g ? 0.1 : 0.06), 0.13); T.add(ch); tacha(T, 0, top[top.length - 1] + (g ? 0.128 : 0.088), 0.13, 0.014); }
    else for (const [zi, sz, inc] of [[0, -1, -0.5], [A.length - 1, 1, 0.55]]) for (const sx of [-1, 1]) { const q = A[zi], cn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.09, 8), couro); cn.position.set(sx * q[2] * 0.62, top[zi] + 0.02, q[0] + sz * 0.01); cn.rotation.set(sz * inc, 0, -sx * 0.45); cn.castShadow = true; T.add(cn); tacha(T, sx * q[2] * 0.62 + sx * 0.02, top[zi] + 0.065, q[0] + sz * 0.025, 0.012); }   /* sela de quatro cornos (sem estribo) */
    const rx = A[2][2]; for (const sx of [-1, 1]) { const ab = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.17, 0.2), couro); ab.position.set(sx * (rx + 0.02), 0.08, 0.0); ab.rotation.z = sx * 0.1; T.add(ab); tacha(T, sx * (rx + 0.028), 0.15, -0.08); tacha(T, sx * (rx + 0.028), 0.15, 0.08); if (o.sela !== 'sem') { const tir = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.26, 0.02), escuro); tir.position.set(sx * (rx + 0.03), -0.02, 0.03); T.add(tir); const es = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), metal); es.position.set(sx * (rx + 0.032), -0.16, 0.03); es.rotation.y = Math.PI / 2; T.add(es); } }
    if (!o.barda) { const ci = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.011, 6, 30), escuro); ci.position.set(0, -0.01, 0.12); ci.scale.set(rx / 0.2 * 0.99, 1.05, 1); T.add(ci); const pt = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 6, 24, Math.PI), escuro); pt.rotation.set(Math.PI / 2 + 0.35, 0, 0); pt.position.set(0, -0.02, 0.15); R.peito.add(pt); const me = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), metal); me.position.set(0, -0.06, 0.19); R.peito.add(me); } }
  /* cabeçada, freio e rédeas */
  if (o.sela || o.barda) { const hd = R.cab.children[0]; if (hd) { for (const [z, r] of [[0.235, 0.05], [0.0, 0.075]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 5, 22), escuro); t.position.set(0, -0.005, z); hd.add(t); } for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.24), escuro); f.position.set(sx * 0.052, 0.025, 0.11); f.rotation.x = -0.08; hd.add(f); const ar = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 5, 12), metal); ar.position.set(sx * 0.046, -0.035, 0.27); ar.rotation.y = Math.PI / 2; hd.add(ar); tacha(hd, sx * 0.055, 0.03, 0.0, 0.009); } } R._redeas = 1; }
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
  cavCabelo(R, t, ph, A.vel || 0, sac, nome); cavPernas(R);
}

/* ---- cabelo: cada mecha tem três juntas; a raiz segue o balanço do corpo, as de baixo vêm atrasadas (parece mola) e o vento
   sopra em rajadas, mais forte nas pontas. Na corrida as mechas vão para trás; parado, a gravidade puxa a cauda para baixo.
   É só conta de seno: nada de simulação guardando estado, então cada quadro sai igual sempre e o desenho guardado vale. */
function cavCabelo(R, t, ph, vv, sac, nome) { const raj = 0.45 + 0.55 * Math.max(0, Math.sin(t * 0.53) * Math.sin(t * 1.37 + 1)), vento = 0.07 + 0.11 * raj, freq = vv ? 2 : 0.35;
  const mexe = (L, crina) => { for (let k = 0; k < L.length; k++) { const q = L[k], r0 = q.userData.r0 || (q.userData.r0 = [q.rotation.x, q.rotation.z, q.rotation.y]), J = q.userData.k || [q], fase = ph * Math.PI * 2 * freq - k * 0.55;
      const ju = q.userData.juba ? 0.25 : 1; q.rotation.x = r0[0] + ((crina ? -vv * 0.045 : -vv * 0.03) + Math.sin(fase) * (0.04 + vv * 0.012)) * ju; q.rotation.z = r0[1] + (Math.sin(t * 1.9 + k * 0.35) * vento * 0.4 + (sac ? Math.sin(t * 38 + k * 0.4) * 0.3 * sac : 0)) * ju + (q.userData.juba ? -vv * 0.03 : 0);   /* os gomos da crina mexem juntos, sem abrir frestas */
      for (let j = 1; j < J.length; j++) { const atr = fase - j * 0.9, cai = crina ? 0 : -0.22 * (1 - Math.min(1, vv / 5));   /* a cauda cai; a crina já pende */
        J[j].rotation.x = cai + Math.sin(atr) * (0.07 + vv * 0.03) * j - (crina ? vv * 0.04 : vv * 0.05) * j; J[j].rotation.z = Math.sin(t * 2.6 + k * 1.3 + j) * vento * 0.55 * j + Math.sin(t * 7.3 + k * 2.1) * 0.03 * raj * j; } } };
  R._cb = [t, ph, vv, sac]; mexe(R.crina || [], 1); mexe(R.mechas || [], 0); for (const fn of R.cabelo || []) fn(t, ph, vv, sac); }
function cavPernas(R) { if (!R.pernas || !R.pernas.length) return; R.root.updateMatrixWorld(true); for (const fn of R.pernas) fn(); }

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
  R.tail[0].rotation.x = 0.8 - 0.3 * p4 + Math.sin(t * 7) * 0.2 * (1 - p4); for (let k = 1; k < R.tail.length; k++) { R.tail[k].rotation.x = -0.1 + Math.sin(t * 7 - k) * 0.15 * (1 - p4); R.tail[k].rotation.z = 0; } cavCabelo(R, t, 0, 0, 0, 'queda'); cavPernas(R); }
function cavEmpina(R, t) { const up = cavFase(t, 0, 0.5) * (1 - cavFase(t, 1.3, 1.9)), pata = Math.sin(t * 9) * up;
  cavPose(R, 'parado', t, {}); R.root.rotation.set(-0.85 * up, 0, 0); R.root.position.set(0, 0.42 * Math.sin(0.85 * up) * CAV.escala, -0.42 * (1 - Math.cos(0.85 * up)) * CAV.escala);
  for (const k of [0, 1]) { const L = R.legs[k]; cavIK(L, -L.base[1] + 0.25 * up + 0.05 * pata * (k ? 1 : -1), 0.12 * up, 1.6 * up); }
  { const th = -0.85 * up, c = Math.cos(th), s = Math.sin(th), E = CAV.escala, py = R.root.position.y / E, pz = R.root.position.z / E;   /* casco de trás no chão, embaixo do quadril: desfaz a inclinação do corpo */
    for (const k of [2, 3]) { const L = R.legs[k], oy = L.base[1], oz = L.base[2], bz = oy * s + oz * c + pz, wy = 0 - py, wz = bz + 0.04 - pz, ly = wy * c + wz * s, lz = -wy * s + wz * c; cavIK(L, ly - oy, lz - oz, 0.15 * up); } }
  R.pesc1.rotation.x = 0.7 - 0.5 * up; R.cab.rotation.x = 0.5 - 0.2 * up + 0.1 * pata; R.tail[0].rotation.x = 0.4 + 0.6 * up; cavCabelo(R, t, 0, 2, 0, 'empina'); cavPernas(R); }
