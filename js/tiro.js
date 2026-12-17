// ============================================================
//  BESTA E CANHÃO DE MÃO (lista 42, 17/12). Duas armas de tiro que qualquer vocação empunha, as duas de duas mãos.
//   Besta: já fica armada; aperta, atira na hora, reto e rápido. Depois, 3,5 s armando a corda (pé no estribo).
//   Canhão de mão: aperta, o pavio queima 0,7 s e só então dispara; curto, muito forte, empurra e derruba. 7 s para carregar.
//  Cada tiro gasta um virote, ou uma carga (pólvora e bala). Números em TIRO.
// ============================================================
const TIRO = {
  besta:  { n: 'Besta', mun: 'virote', munN: 'virote', reload: 3500, pavio: 0, alc: 20, v: 34, anda: 0.55 },
  canhao: { n: 'Canhão de mão', mun: 'carga', munN: 'carga de pólvora', reload: 7000, pavio: 700, alc: 9, v: 46, anda: 0.4 } };
Object.assign(WEAPONS, {
  besta: { n: 'Besta', reach: 0.8, dmg: 0.45, spd: 1.25, arc: 0.7, two: 1, k: 'wp_besta', price: 260, icon: '🏹', noSev: 1, model: 'besta', tiro: 1 },
  canhao: { n: 'Canhão de mão', reach: 0.85, dmg: 0.6, spd: 1.4, arc: 0.7, two: 1, k: 'wp_canhao', price: 480, icon: '💥', noSev: 1, model: 'canhao', tiro: 1 } });
WPN_CODE.push('besta', 'canhao');
/* ---------- desenho na mão: o cano (ou o trilho) aponta para -Y, como as outras armas; +Z é o lado de cima ---------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined') Nae.gancho('buildWeapon', 'tiro.modelo', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'besta' && k !== 'canhao') return next(L, S, trimM);
  const g = new THREE.Group(), add = (m, rx, ry, rz) => { m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; }, B = (w, h, d, m, x, y, z, ...r) => add(mesh(boxG(w * S, h * S, d * S), m, x * S, y * S, z * S), ...r), C = (a, b, h, m, x, y, z, n, ...r) => add(mesh(cylG(a * S, b * S, h * S, n || 12), m, x * S, y * S, z * S), ...r);
  const nog = mat('#6b4423', 'wood'), esc = mat('#3e2614', 'wood'), aco = mat('#b9bfc8', 'metal'), fer = mat('#43454b', 'darkmetal'), lat = mat('#b08a3e', 'gold'), cor = mat('#d9cfb0', 'cloth'), W = { obj: g };
  if (k === 'besta') {
    B(0.05, 0.62, 0.055, nog, 0, -0.2, 0); B(0.056, 0.16, 0.075, nog, 0, 0.16, -0.012, 0.12); B(0.06, 0.03, 0.085, fer, 0, 0.25, -0.02);   /* coronha e soleira */
    B(0.02, 0.5, 0.012, lat, 0, -0.24, 0.031);   /* trilho do virote */
    C(0.022, 0.022, 0.06, fer, 0, -0.06, 0.03, 10, 0, 0, Math.PI / 2); B(0.008, 0.15, 0.014, fer, 0, 0.02, -0.05, -0.35);   /* noz e gatilho */
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 7 - 1; pts.push(new THREE.Vector3(t * 0.33 * S, (-0.5 + Math.pow(Math.abs(t), 1.7) * 0.15) * S, 0.012 * S)); }
    g.add(new THREE.Mesh(geo('bestaarco' + S, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.017 * S, 7, false)), aco));
    for (const s of [-1, 1]) { B(0.02, 0.04, 0.03, fer, s * 0.33, -0.35, 0.012); const a = new THREE.Vector3(s * 0.325 * S, -0.35 * S, 0.03 * S), b = new THREE.Vector3(0, -0.075 * S, 0.036 * S), m = mesh(cylG(0.0045 * S, 0.0045 * S, a.distanceTo(b), 5), cor, 0, 0, 0); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); }   /* corda puxada até a noz */
    B(0.075, 0.07, 0.05, esc, 0, -0.49, 0.005); add(mesh(torG(0.045 * S, 0.008 * S), fer, 0, -0.565 * S, 0.005 * S));   /* amarra do arco e estribo */
    C(0.009, 0.009, 0.36, mat('#c8a468', 'wood'), 0, -0.28, 0.044, 6); add(mesh(coneG(0.016 * S, 0.06 * S, 6), aco, 0, -0.49 * S, 0.044 * S), Math.PI); for (const s of [-1, 1]) B(0.022, 0.07, 0.003, mat('#a8382a', 'cloth'), s * 0.012, -0.12, 0.05, 0, s * 0.6);   /* virote */
  } else {
    const br = mat('#8a6a34', 'gold', { roughness: 0.5 });
    C(0.024, 0.027, 0.62, nog, 0, 0.14, 0, 10); B(0.06, 0.07, 0.06, esc, 0, 0.44, 0);   /* cabo longo, apoiado no ombro */
    C(0.052, 0.06, 0.4, br, 0, -0.34, 0.0, 16); C(0.064, 0.064, 0.035, br, 0, -0.16, 0, 16); C(0.061, 0.061, 0.022, br, 0, -0.33, 0, 16); C(0.07, 0.06, 0.05, br, 0, -0.545, 0, 16);   /* cano de bronze com anéis e boca larga */
    C(0.038, 0.038, 0.012, mat('#0c0a08', 'cloth'), 0, -0.573, 0, 14);   /* alma do cano */
    for (const y of [-0.1, -0.21]) C(0.066, 0.066, 0.02, fer, 0, y, 0, 14);   /* cintas de ferro no cabo */
    B(0.03, 0.03, 0.016, fer, 0, -0.19, 0.062); C(0.005, 0.005, 0.07, mat('#cdbb90', 'cloth'), 0, -0.175, 0.095, 5, 0.5); const br2 = mesh(sphG(0.011 * S), mat('#ff8a3a', 'gem', { emissive: '#ff5a14', emissiveIntensity: 1.6 }), 0, -0.16 * S, 0.128 * S); g.add(br2); W.brasa = br2;   /* ouvido e pavio aceso */
    B(0.035, 0.09, 0.05, fer, 0, -0.43, -0.07, 0.2);   /* gancho que segura o coice */
  }
  return W; }, 42352);
/* ---------- poses ---------- */
Object.assign(ACTS, {
  bmira: [[0, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12 }], [1, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12 }]],
  btiro: [[0, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12 }], [0.18, { aA: [0.92, -0.12, 0.9], aB: [1.4, -0.42, 0.5], wp: 1.74, tw: 0.24, tl: -0.08, ht: 0.08 }], [1, { aA: [1.02, -0.12, 0.62], aB: [1.34, -0.42, 0.28], wp: 1.57, tw: 0.2, tl: 0.02, ht: 0.12 }]],
  bcarga: [[0, {}], [0.15, { aA: [0.55, -0.2, 0.35], aB: [0.55, -0.2, 0.35], wp: 0.05, tl: 0.55, ht: 0.35, kn: -0.35, lA: [0.5, -0.5] }], [0.5, { aA: [0.35, -0.2, 1.1], aB: [0.35, -0.2, 1.1], wp: 0.05, tl: 0.2, ht: 0.3, kn: -0.15, lA: [0.45, -0.45] }], [0.75, { aA: [0.9, 0.05, 0.8], aB: [1.1, -0.35, 0.9], wp: 1.2, tl: 0.12, ht: 0.35 }], [1, {}]],
  cmira: [[0, { aA: [0.75, -0.1, 1.0], aB: [1.2, -0.45, 0.35], wp: 1.57, tw: 0.25, tl: 0.06, ht: 0.12, lA: [0.3, -0.25], lB: [-0.3, -0.12] }], [1, { aA: [0.75, -0.1, 1.0], aB: [1.2, -0.45, 0.35], wp: 1.57, tw: 0.25, tl: 0.06, ht: 0.12, lA: [0.3, -0.25], lB: [-0.3, -0.12] }]],
  ctiro: [[0, { aA: [0.75, -0.1, 1.0], aB: [1.2, -0.45, 0.35], wp: 1.57, tw: 0.25, tl: 0.06, lA: [0.3, -0.25], lB: [-0.3, -0.12] }], [0.16, { aA: [0.6, -0.1, 1.7], aB: [1.5, -0.4, 0.8], wp: 2.15, tw: 0.35, tl: -0.3, ht: -0.1, lA: [0.45, -0.2], lB: [-0.45, -0.3] }], [0.6, { aA: [0.7, -0.1, 1.2], aB: [1.3, -0.42, 0.5], wp: 1.75, tw: 0.28, tl: -0.08, lA: [0.3, -0.25], lB: [-0.3, -0.15] }], [1, {}]],
  ccarga: [[0, {}], [0.2, { aA: [0.4, 0.05, 1.2], aB: [0.9, -0.35, 1.5], wp: 2.95, tl: 0.15, ht: 0.35 }], [0.45, { aA: [0.4, 0.05, 1.2], aB: [1.7, -0.3, 1.2], wp: 2.95, tl: 0.1, ht: 0.2 }], [0.6, { aA: [0.4, 0.05, 1.2], aB: [1.2, -0.35, 1.4], wp: 2.95, tl: 0.15, ht: 0.3 }], [0.75, { aA: [0.4, 0.05, 1.2], aB: [1.75, -0.3, 1.1], wp: 2.95, tl: 0.1, ht: 0.2 }], [1, {}]] });
