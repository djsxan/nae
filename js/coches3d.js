// ============================================================
//  CARROÇA MILITAR E COCHE: medidas e modelos 3D (v1.330.0, lista 37). O jogo (comprar, dirigir, levar gente) está em js/coches.js.
//  Veículos comprados, com a parelha incluída, separados da carroça da Herdade (js/herdade6.js e js/carroca.js).
//  · O servidor move cada veículo: quem dirige manda só o rumo e o ritmo. Por isso serve igual para jogador, cocheiro e viajante.
//  · Quem vai dentro fica preso ao veículo: não anda, e aparece sentado no lugar dele (no Coche, quem vai dentro não se vê).
//  · Carroça Militar: 6 lugares contando quem dirige, 40 itens, lenta, boa fora da estrada; protege quem vai atrás.
//  · Coche: 4 lugares, 12 itens, rápido na estrada e ruim fora dela.
//  Medidas do desenho: para a frente = +z; a origem é o engate, atrás dos cavalos; a caixa vai para -z.
// ============================================================
const COC = { escala: 1, dirs: 32, passoArt: Math.PI / 16, art: 4, piv: -0.82, perto: 2.9, manda: 100, max: 2, carona: 2.9,
  tipos: {
    mil: { n: 'Carroça Militar', ic: '🛡', preco: 1200, lug: 6, carga: 40, vel: [0, 1.7, 2.9, 3.9], campo: 0.8, raio: 2.3, acc: 1.1, freio: 2.2, protege: 0.5, L: 1.2, comp: 2.3,
      d: 'Tábuas grossas, cintas de ferro e escudos nas laterais. Leva até 6 pessoas, contando quem dirige, e protege quem vai atrás. É lenta, mas anda bem fora da estrada.' },
    coche: { n: 'Coche', ic: '👑', preco: 2500, lug: 4, carga: 12, vel: [0, 2, 3.9, 5.6], campo: 0.5, raio: 2.1, acc: 1.5, freio: 2.8, protege: 0.7, L: 1.1, comp: 2.2,
      d: 'Cabine fechada, laca vinho, frisos dourados, cortinas e lanternas. Leva até 4 pessoas, contando quem dirige. É o mais rápido na estrada e ruim fora dela.' } },
  ritmo: ['parado', 'passeio', 'normal', 'pressa'],
  /* lugares: [x, altura do assento, z, giro, aparece]. O primeiro é o de quem dirige. */
  lug: { mil: [[-0.22, 0.98, -0.34, 0, 1], [0.22, 0.98, -0.34, 0, 1], [-0.33, 0.8, -1.1, Math.PI / 2, 1], [0.33, 0.8, -1.1, -Math.PI / 2, 1], [-0.33, 0.8, -1.72, Math.PI / 2, 1], [0.33, 0.8, -1.72, -Math.PI / 2, 1]],
    coche: [[0, 1.04, -0.3, 0, 1], [-0.2, 0.7, -1.0, 0, 0], [0.2, 0.7, -1.0, 0, 0], [0, 0.7, -1.5, 0, 0]] },
  pel: { mil: ['baio', 'preto'], coche: ['tordilho', 'tordilho'] } };

/* ================= DESENHO ================= */
const cocMat = () => ({ roble: smat('wood', '#a5784a', { bump: 0.5 }), escuro: smat('wood', '#5e4128', { bump: 0.5 }), ferro: smat(null, '#4a4c50', { metal: 0.65, rough: 0.5 }), prego: smat(null, '#8a8c90', { metal: 0.7, rough: 0.4 }), azul: smat('cloth', '#27406e', { bump: 0.3, side: THREE.DoubleSide }), ouroT: smat('cloth', '#c89a3a', { bump: 0.3, side: THREE.DoubleSide }),
  laca: smat(null, '#5e1422', { rough: 0.28, metal: 0.12 }), laca2: smat(null, '#2c0a12', { rough: 0.3, metal: 0.12 }), ouro: smat(null, '#d8a840', { metal: 0.75, rough: 0.32 }), couro: smat('leather', '#3a2018', { bump: 0.5 }), cortina: smat('cloth', '#a8283a', { bump: 0.4, side: THREE.DoubleSide }), vidro: smat(null, '#2a3440', { rough: 0.12, metal: 0.25 }), luz: smat(null, '#ffd88a', { emissive: '#ffb040', ei: 1.6, rough: 0.4 }) });
/* roda com raios, no plano do comprimento (eixo em x); fica num grupo para girar andando */
function cocRoda(g, x, z, r, n, aro, raio, cubo, gr) { const R = grp(); R.position.set(x, r, z); const t = mk(new THREE.TorusGeometry(r - gr / 2, gr / 2, 8, 26), aro); t.rotation.y = Math.PI / 2; R.add(t);
  for (let k = 0; k < n; k++) { const b = mk(new THREE.BoxGeometry(0.028, r * 0.92, 0.034), raio), a = k / n * Math.PI * 2; b.position.set(0, Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46); b.rotation.x = a; R.add(b); }
  hdCyl(R, cubo, 0.052, 0.052, 0.12, 0, 0, 0, 12, 0, Math.PI / 2); R.userData.n = n; g.add(R); return R; }
/* lanterna pequena com chama */
function cocLanterna(g, M, x, y, z, metal, k) { k = k || 1; hdBox(g, metal, 0.075 * k, 0.018 * k, 0.075 * k, x, y - 0.055 * k, z); hdBox(g, M.luz, 0.05 * k, 0.085 * k, 0.05 * k, x, y, z); for (const a of [-1, 1]) for (const b of [-1, 1]) hdBox(g, metal, 0.01, 0.1 * k, 0.01, x + a * 0.031 * k, y, z + b * 0.031 * k); const c = mk(new THREE.ConeGeometry(0.058 * k, 0.05 * k, 4), metal); c.position.set(x, y + 0.076 * k, z); c.rotation.y = Math.PI / 4; g.add(c); }

/* ---- Carroça Militar ---- */
function mCocMil(carga) { const g = grp(), M = cocMat(), rodas = [], z0 = -0.12, z1 = -2.14, zc = (z0 + z1) / 2, L = z0 - z1, W = 0.94, yC = 0.6;
  /* chassi: longarinas, eixos e cabeçote do engate */
  for (const x of [-0.26, 0.26]) hdBox(g, M.escuro, 0.09, 0.1, L, x, yC - 0.11, zc); for (const z of [-0.5, -1.72]) hdBox(g, M.escuro, W + 0.2, 0.08, 0.1, 0, z === -0.5 ? 0.33 : 0.4, z); hdBox(g, M.ferro, 0.2, 0.06, 0.36, 0, yC - 0.1, 0.06);
  for (let k = 0; k < 9; k++) hdBox(g, M.roble, W, 0.05, L / 9 - 0.008, 0, yC - 0.035, z0 - (k + 0.5) * L / 9);   /* assoalho de tábuas */
  /* paredes: três tábuas, montantes e cintas de ferro com cravos; a de trás é a porta */
  for (const s of [-1, 1]) { const x = s * W / 2; for (let k = 0; k < 3; k++) hdBox(g, M.roble, 0.055, 0.15, L - 0.42, x, yC + 0.07 + k * 0.157, zc - 0.2); hdBox(g, M.ferro, 0.075, 0.035, L - 0.4, x, yC + 0.485, zc - 0.2);
    for (const z of [-0.56, -1.07, -1.58, -2.1]) { hdBox(g, M.ferro, 0.075, 0.5, 0.06, x, yC + 0.22, z); for (const y of [0.05, 0.22, 0.39]) hdBall(g, M.prego, 0.016, x + s * 0.042, yC + y, z); }
    /* dois escudos por lado: azul da Coroa com barra dourada, e o contrário */
    for (const [z, a, b] of [[-0.82, M.azul, M.ouroT], [-1.84, M.ouroT, M.azul]]) cocEscudo(g, s * (W / 2 + 0.055), yC + 0.25, z, s, a, b, M); }
  for (let k = 0; k < 3; k++) hdBox(g, M.roble, W - 0.06, 0.14, 0.05, 0, yC + 0.07 + k * 0.15, z1 + 0.03); hdBox(g, M.ferro, W - 0.04, 0.035, 0.07, 0, yC + 0.44, z1 + 0.03); for (const x of [-0.22, 0.22]) hdBox(g, M.ferro, 0.05, 0.46, 0.065, x, yC + 0.2, z1 + 0.025);
  /* bancos de dentro, ao longo das paredes */
  for (const s of [-1, 1]) { hdBox(g, M.escuro, 0.22, 0.04, 1.4, s * 0.33, yC + 0.17, -1.42); for (const z of [-0.8, -1.42, -2.02]) hdBox(g, M.escuro, 0.18, 0.15, 0.05, s * 0.33, yC + 0.07, z); }
  /* boleia: banco alto, encosto, apoio dos pés e para-peito de ferro */
  hdBox(g, M.escuro, W - 0.04, 0.36, 0.3, 0, yC + 0.15, -0.4); hdBox(g, M.roble, W, 0.05, 0.34, 0, 0.955, -0.38); hdBox(g, M.roble, W, 0.2, 0.04, 0, 1.08, -0.55); hdBox(g, M.roble, W - 0.08, 0.04, 0.3, 0, yC + 0.0, 0.0, 0.25); hdBox(g, M.roble, W - 0.08, 0.3, 0.045, 0, yC + 0.13, 0.15, 0.22); hdBox(g, M.ferro, W - 0.06, 0.03, 0.06, 0, yC + 0.28, 0.185, 0.22);
  for (const s of [-1, 1]) { hdBox(g, M.ferro, 0.025, 0.42, 0.025, s * 0.47, 0.8, 0.02); hdBox(g, M.ferro, 0.09, 0.02, 0.02, s * 0.5, 1.02, 0.02); cocLanterna(g, M, s * 0.53, 0.93, 0.02, M.ferro, 1.1); }
  /* estandarte no canto de trás */
  hdCyl(g, M.escuro, 0.018, 0.022, 1.5, -W / 2 + 0.03, yC + 0.75, z1 + 0.05, 8); hdBall(g, M.ouro, 0.035, -W / 2 + 0.03, yC + 1.52, z1 + 0.05, 1, 1.3, 1); const B = mk(new THREE.PlaneGeometry(0.36, 0.5, 6, 1), M.azul), P = B.geometry.attributes.position; for (let k = 0; k < P.count; k++) { const u = (P.getX(k) + 0.18) / 0.36; P.setZ(k, Math.sin(u * 5) * 0.035 * u); if (P.getY(k) < 0) P.setY(k, P.getY(k) + (Math.abs(u - 0.5) < 0.1 ? 0.1 : 0)); } B.geometry.computeVertexNormals(); B.rotation.y = Math.PI / 2; B.position.set(-W / 2 + 0.03, yC + 1.2, z1 - 0.15); g.add(B);
  const f = mk(new THREE.PlaneGeometry(0.1, 0.44), M.ouroT); f.rotation.y = Math.PI / 2; for (const s of [-1, 1]) { const q = f.clone(); q.position.set(-W / 2 + 0.03 + s * 0.012, yC + 1.22, z1 - 0.1); g.add(q); }
  for (const s of [-1, 1]) { rodas.push(cocRoda(g, s * 0.6, -0.5, 0.31, 8, M.ferro, M.escuro, M.ferro, 0.07)); rodas.push(cocRoda(g, s * 0.6, -1.72, 0.39, 8, M.ferro, M.escuro, M.ferro, 0.075)); }
  if (carga) { const H = HD3.M(); hdBox(g, H.wood, 0.26, 0.22, 0.26, 0, yC + 0.11, -1.0); hdBall(g, smat('cloth', '#c8b48a'), 0.13, 0.01, yC + 0.11, -1.4, 1, 1.1, 1); if (carga > 1) { hdCyl(g, H.wood, 0.12, 0.12, 0.26, 0, yC + 0.13, -1.78, 12); hdBox(g, H.wood, 0.2, 0.16, 0.2, 0.01, yC + 0.3, -1.02, 0, 0.4); } }
  g.userData.rodas = rodas; return g; }
function cocEscudo(g, x, y, z, s, fundo, barra, M) { const S = new THREE.Shape(); S.moveTo(-0.15, 0.17); S.quadraticCurveTo(0, 0.21, 0.15, 0.17); S.lineTo(0.15, -0.01); S.quadraticCurveTo(0.13, -0.16, 0, -0.23); S.quadraticCurveTo(-0.13, -0.16, -0.15, -0.01); S.closePath();
  const q = grp(); const aro = mk(new THREE.ExtrudeGeometry(S, { depth: 0.03, bevelEnabled: false }), M.ferro); q.add(aro); const p = mk(new THREE.ExtrudeGeometry(S, { depth: 0.02, bevelEnabled: false }), fundo); p.scale.set(0.86, 0.87, 1); p.position.z = 0.02; q.add(p); hdBox(q, barra, 0.055, 0.31, 0.012, 0, -0.01, 0.046); hdBox(q, barra, 0.24, 0.055, 0.012, 0, 0.045, 0.047); hdBall(q, M.prego, 0.035, 0, 0.045, 0.05, 1, 1, 0.6); q.rotation.y = s * Math.PI / 2; q.position.set(x - s * 0.03, y, z); g.add(q); }

/* ---- Coche ---- */
function mCocCoche(carga) { const g = grp(), M = cocMat(), rodas = [], W = 0.82, zF = -0.66, zT = -1.86, zc = (zF + zT) / 2, L = zF - zT, yB = 0.46;
  /* berço: longarina curva, eixos e molas douradas */
  hdBox(g, M.laca2, 0.1, 0.08, 2.0, 0, 0.36, -1.0); hdBox(g, M.ouro, 0.2, 0.05, 0.3, 0, 0.4, 0.04); hdBox(g, M.laca2, W + 0.22, 0.06, 0.08, 0, 0.28, -0.36); hdBox(g, M.laca2, W + 0.22, 0.07, 0.09, 0, 0.42, -1.88);
  for (const s of [-1, 1]) for (const [z, d] of [[-0.5, 1], [-1.96, -1]]) { const t = mk(new THREE.TorusGeometry(0.17, 0.022, 6, 16, Math.PI * 1.15), M.ouro); t.rotation.y = Math.PI / 2; t.rotation.z = d > 0 ? Math.PI * 0.1 : Math.PI * 0.75; t.position.set(s * 0.33, 0.5, z); g.add(t); }
  /* cabine: a saia é curva por baixo, a parte de cima é reta */
  const S = new THREE.Shape(), a = L / 2; S.moveTo(-a * 0.72, 0); S.lineTo(a * 0.72, 0); S.quadraticCurveTo(a * 1.02, 0.08, a * 1.0, 0.42); S.lineTo(a * 1.0, 0.9); S.lineTo(-a * 1.0, 0.9); S.lineTo(-a * 1.0, 0.42); S.quadraticCurveTo(-a * 1.02, 0.08, -a * 0.72, 0);
  const cab = mk(new THREE.ExtrudeGeometry(S, { depth: W, bevelEnabled: false }), M.laca); cab.rotation.y = Math.PI / 2; cab.position.set(-W / 2, yB, zc); g.add(cab);
  /* frisos dourados, porta com brasão, janelas com vidro escuro e cortinas */
  for (const s of [-1, 1]) { const x = s * (W / 2 + 0.008); for (const y of [0.4, 0.88]) hdBox(g, M.ouro, 0.024, 0.028, L, x, yB + y, zc); for (const z of [zF - 0.015, zT + 0.015]) hdBox(g, M.ouro, 0.03, 0.5, 0.03, x, yB + 0.64, z);
    for (const z of [zc + 0.23, zc - 0.23]) hdBox(g, M.ouro, 0.022, 0.8, 0.02, x, yB + 0.48, z); hdBox(g, M.ouro, 0.022, 0.02, 0.46, x, yB + 0.09, zc);
    for (const [z, w] of [[zc, 0.36], [zc + 0.42, 0.24], [zc - 0.42, 0.24]]) { hdBox(g, M.ouro, 0.02, 0.37, w + 0.04, x, yB + 0.645, z); hdBox(g, M.vidro, 0.024, 0.32, w, x + s * 0.002, yB + 0.645, z); for (const q of [-1, 1]) { const c = hdBox(g, M.cortina, 0.028, 0.31, w * 0.3, x + s * 0.003, yB + 0.645, z + q * w * 0.35); c.rotation.x = q * 0.1; } hdBox(g, M.cortina, 0.03, 0.06, w, x + s * 0.004, yB + 0.79, z); }
    const d = mk(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20), M.ouro); d.rotation.z = Math.PI / 2; d.position.set(x + s * 0.008, yB + 0.25, zc); g.add(d); const d2 = mk(new THREE.CylinderGeometry(0.078, 0.078, 0.024, 20), M.laca2); d2.rotation.z = Math.PI / 2; d2.position.set(x + s * 0.01, yB + 0.25, zc); g.add(d2); cocCoroa(g, M.ouro, x + s * 0.024, yB + 0.245, zc, s);
    hdBall(g, M.ouro, 0.02, x + s * 0.02, yB + 0.42, zc - 0.17); hdBox(g, M.ouro, 0.13, 0.022, 0.22, s * (W / 2 + 0.03), 0.34, zc); for (const q of [-0.07, 0.07]) hdBox(g, M.ouro, 0.018, 0.16, 0.018, s * (W / 2 - 0.02), 0.42, zc + q);   /* maçaneta e estribo, preso à cabine */
    cocLanterna(g, M, s * (W / 2 + 0.07), yB + 0.72, zF + 0.03, M.ouro, 1.25); cocLanterna(g, M, s * (W / 2 + 0.07), yB + 0.72, zT - 0.03, M.ouro, 1.05); }
  /* frente e fundo: janela da frente e painel de trás */
  for (const [z, s] of [[zF, 1], [zT, -1]]) { hdBox(g, M.ouro, 0.5, 0.35, 0.016, 0, yB + 0.645, z + s * 0.004); hdBox(g, M.vidro, 0.46, 0.31, 0.02, 0, yB + 0.645, z + s * 0.006); for (const q of [-1, 1]) hdBox(g, M.cortina, 0.14, 0.3, 0.024, q * 0.155, yB + 0.645, z + s * 0.008); hdBox(g, M.ouro, W, 0.028, 0.024, 0, yB + 0.4, z + s * 0.006); }
  /* teto: beiral dourado, cúpula baixa, coroas nos cantos e uma maior no meio */
  hdBox(g, M.laca2, W + 0.08, 0.036, L + 0.08, 0, yB + 0.92, zc); for (const s of [-1, 1]) { hdBox(g, M.ouro, 0.04, 0.05, L + 0.14, s * (W / 2 + 0.05), yB + 0.92, zc); hdBox(g, M.ouro, W + 0.14, 0.05, 0.04, 0, yB + 0.92, zc + s * (L / 2 + 0.05)); } const cup = mk(new THREE.SphereGeometry(0.5, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.laca2); cup.scale.set(W * 1.02, 0.34, L * 1.02); cup.position.set(0, yB + 0.935, zc); g.add(cup);
  for (const x of [-1, 1]) for (const z of [zF + 0.02, zT - 0.02]) { hdCyl(g, M.ouro, 0.012, 0.026, 0.07, x * (W / 2 + 0.02), yB + 0.975, z, 8); hdBall(g, M.ouro, 0.028, x * (W / 2 + 0.02), yB + 1.03, z, 1, 1.25, 1); }
  { const c = grp(); for (let k = 0; k < 8; k++) { const b = k / 8 * Math.PI * 2, p = mk(new THREE.ConeGeometry(0.022, 0.08, 5), M.ouro); p.position.set(Math.cos(b) * 0.075, 0.07, Math.sin(b) * 0.075); c.add(p); } const ar = mk(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), M.ouro); ar.position.y = 0.02; c.add(ar); hdBall(c, M.cortina, 0.06, 0, 0.05, 0, 1, 0.9, 1); c.position.set(0, yB + 1.115, zc); g.add(c); }
  /* boleia alta com pano de gala, apoio dos pés e tablado do lacaio */
  hdBox(g, M.laca2, 0.5, 0.42, 0.3, 0, 0.72, -0.36); hdBox(g, M.couro, 0.56, 0.08, 0.34, 0, 0.98, -0.34); hdBox(g, M.cortina, 0.6, 0.24, 0.36, 0, 0.83, -0.34); for (const s of [-1, 1]) hdBox(g, M.ouroT, 0.012, 0.03, 0.36, s * 0.302, 0.725, -0.34); hdBox(g, M.ouroT, 0.6, 0.03, 0.012, 0, 0.725, -0.156); hdBox(g, M.laca, 0.56, 0.035, 0.3, 0, 0.5, 0.0, 0.3); hdBox(g, M.laca, 0.56, 0.2, 0.035, 0, 0.62, 0.14, 0.35); hdBox(g, M.ouro, 0.58, 0.024, 0.045, 0, 0.72, 0.176, 0.35);
  hdBox(g, M.laca2, 0.6, 0.04, 0.22, 0, 0.5, -2.02); hdBox(g, M.ouro, 0.62, 0.022, 0.02, 0, 0.5, -2.13);
  if (carga) { hdBox(g, M.couro, 0.46, 0.2, 0.18, 0, 0.62, -2.02); for (const x of [-0.13, 0.13]) hdBox(g, M.ouro, 0.025, 0.205, 0.185, x, 0.62, -2.02); }   /* baú de viagem */
  for (const s of [-1, 1]) { rodas.push(cocRoda(g, s * 0.53, -0.36, 0.27, 10, M.ouro, M.laca, M.ouro, 0.05)); rodas.push(cocRoda(g, s * 0.53, -1.88, 0.42, 12, M.ouro, M.laca, M.ouro, 0.055)); }
  g.userData.rodas = rodas; return g; }
function cocCoroa(g, m, x, y, z, s) { hdBox(g, m, 0.01, 0.03, 0.09, x, y - 0.015, z); for (const k of [-1, 0, 1]) { const c = mk(new THREE.ConeGeometry(0.016, k ? 0.045 : 0.06, 4), m); c.position.set(x, y + (k ? 0.02 : 0.028), z + k * 0.034); g.add(c); } }
const COC_MOD = { mil: mCocMil, coche: mCocCoche };

/* o conjunto inteiro: parelha, lança, caixa, quem dirige, passageiros à vista e rédeas */
function cocSprite(tp, pel, cond, pas, anim, fr, ia, ib, cheia) { if (typeof scen3 !== 'function' || typeof cavRig !== 'function' || !COC_MOD[tp]) return null; const E = cond ? cavRiderRig(cond, 'kb') : null; if (cond && !E) return null; const LG = COC.lug[tp], PS = (pas || []).filter(([, l]) => LG[l] && LG[l][4]).map(([e, l]) => [cavRiderRig(e, 'k' + l), l]).filter(q => q[0]);
  return scen3('coc|' + tp + '|' + pel.join('+') + '|' + (E ? E.lk : '-') + '|' + anim + '|' + fr + '|' + ia + '|' + ib + '|' + cheia + '|' + PS.map(q => q[0].lk + '@' + q[1]).join(','), () => {
    const EM = anim === 'empina', A = CAV.andaduras[EM ? 'parado' : anim], t = anim === 'parado' || EM ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1), g = new THREE.Group(), cx = new THREE.Group(), bocas = [], M = cocMat();
    [pel[0], pel[1]].forEach((pl, k) => { const R = cavRig(pl), x = (k ? 1 : -1) * CAR.par; cavSemRider(R); if (R.root.parent) R.root.parent.remove(R.root); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavPose(R, EM ? 'parado' : anim, EM ? 0 : t + (k ? (anim === 'parado' ? 0.4 : 0.5 / (A.hz || 1)) : 0)); if (EM) cavEmpina(R, Math.max(0, CVV.empinaMs / 1000 * fr / (CV_EFR - 1) - (k ? 0.12 : 0)));   /* o de fora empina um tiquinho depois */
      cavArreio(R); R.root.updateMatrixWorld(true); const b = new THREE.Vector3(k ? -0.03 : 0.03, -0.03, 0.2); R.cab.localToWorld(b); b.x += x; bocas.push(b);
      const h = R.root.clone(true); cavSemRider(R); h.position.x = x; g.add(h); });
    /* lança no meio, balancim e canga */
    const mv = tp === 'coche' ? M.laca2 : M.escuro, me2 = tp === 'coche' ? M.ouro : M.ferro, y = 0.52, lg = new THREE.Group(); hdBox(lg, mv, 0.055, 0.055, 0.4 - COC.piv, 0, y, (0.4 + COC.piv) / 2); hdBox(g, mv, CAR.par * 2 + 0.2, 0.05, 0.06, 0, y, COC.piv + 0.1); hdBox(lg, mv, CAR.par * 2 + 0.12, 0.05, 0.06, 0, y + 0.05, 0.3); for (const s of [-1, 1]) hdBall(lg, me2, 0.035, s * (CAR.par + 0.08), y + 0.05, 0.3); hdBall(lg, me2, 0.045, 0, y, 0.42);
    { const P = new THREE.Group(); P.position.set(0, y, COC.piv); lg.position.set(0, -y, -COC.piv); P.add(lg); g.add(P);   /* lança, canga e ponteira giram no engate do coche: na empinada sobem até o peito dos cavalos */
      if (EM && typeof cavFase === 'function') { const te = CVV.empinaMs / 1000 * fr / (CV_EFR - 1) - 0.06, up = cavFase(te, 0, 0.5) * (1 - cavFase(te, 1.3, 1.9)), th = -0.85 * up, yc = (y + 0.05) * Math.cos(th) - 0.3 * Math.sin(th) + 0.42 * Math.sin(0.85 * up) * CAV.escala; P.rotation.x = -Math.atan2((yc - (y + 0.05)) * 1.9, 0.3 - COC.piv);   /* 1,9: a canga acompanha o peito, que sobe mais que o ponto da canga em repouso (pedido do dono) */ } }
    const cg = COC_MOD[tp](cheia); if (anim !== 'parado' && !EM) for (const r of cg.userData.rodas) r.rotation.x = (fr / CV_FR[anim]) * Math.PI * 2 / r.userData.n * Math.max(1, Math.min(CAVJ.anim.indexOf(anim), 3)); cx.add(cg);
    const k = CV_K, poe = (E2, l) => { const s = LG[l]; cavCocheiroPose(E2); if (l >= 1) cavSentadoCaixa(E2); E2.R.root.scale.setScalar(k); E2.R.root.rotation.set(0, s[3], 0); E2.R.root.position.set(s[0], s[1] - E2.hipY * k, s[2]); cx.add(E2.R.root); };
    if (E) poe(E, 0); for (const [E2, l] of PS) poe(E2, l);
    cx.position.z = COC.piv; cx.rotation.y = -ib * COC.passoArt; g.add(cx); g.updateMatrixWorld(true);
    if (E) for (const H of [E.R.A.hand, E.R.B.hand]) if (H) { const m = new THREE.Vector3(); H.getWorldPosition(m); cavRedea(g, m, cx.worldToLocal(m.clone()).x > 0 ? bocas[1] : bocas[0]); }
    g.rotation.y = Math.PI / 2 - ia * 2 * Math.PI / COC.dirs; const out = new THREE.Group(); out.add(g); return out; }); }
