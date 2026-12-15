// ============================================================
//  BAÍA DA CAVEIRA REPAGINADA — etapa 3, O Encalhado (lista 41, 15/12; respostas 10A e 11C)
//  Por fora: um galeão tombado de lado na areia (o casco do Bom Ganho, deitado), com areia amontoada, cracas, o mastro
//  partido, velas rasgadas, o rombo no casco virado para a praia e a rampa de tábuas na entrada (norte).
//  Por dentro (planta em js/baia2_int.js): o salão no convés coberto, a cabine da Capitã na popa e o porão de carga embaixo;
//  aqui ficam as cavernas (costelas) do casco, as vigias, as vigas do teto com lanternas e as janelas da popa.
// ============================================================
function mGaleao(b, night) { const w = b.w, h = b.h, o = grp(), areia = smat('terra', '#d8c49a', { bump: 0.8 }), pau = smat('wood', '#3a2616', { bump: 1 }), tab = smat('oldplank', '#5a3e26', { bump: 1.2, side: THREE.DoubleSide }), corda = smat(null, '#b89a68', { rough: 1 }), vela = smat('cloth', '#d8ccb0', { bump: 0.5, side: THREE.DoubleSide });
  const liga = (a, c, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 6), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.add(q); return q; };
  /* o casco (refeito 15/12, pedido do dono com referências reais): navio jogado de PROA na praia, como os que a tripulação encalha de propósito
     (o colier de Hartlepool, o Bamburgh Castle). Proa enterrada na areia apontando para a terra, popa na água rasa, quilha apoiada e um
     adernamento pequeno para o lado mais fundo (o mar). Os mastros quebraram: só sobram tocos, a verga caída e a vela rasgada. */
  const crac = smat(null, '#d8d0c0', { rough: 0.9 }), limo = smat(null, '#4a6a3a', { rough: 1 }), R = rng(b.x * 7 + b.y);
  const N = typeof NATURE !== 'undefined' && NATURE.bomganho; if (N) { const s0 = N[0](1), s = s0.children[0] || s0, piv = new THREE.Group(), tilt = new THREE.Group();
    for (const c of s.children.slice()) if (c.position && c.position.y > 2.9) c.visible = false;   /* o aparelho de cima caiu: some acima dos tocos */
    const bocaG = z => { const t = (z + 6) / 12; return 2.5 * (t < 0.42 ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.42, 2.3))) : 1 - 0.2 * Math.pow((t - 0.42) / 0.58, 2)); };
    const toco = (z, alt) => { const t = new THREE.Group(), c = mk(new THREE.CylinderGeometry(0.13, 0.16, alt, 10), pau); c.position.y = 0.9 + alt / 2; t.add(c);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, l = 0.25 + R() * 0.45, q = mk(new THREE.ConeGeometry(0.05, l, 4), pau); q.position.set(Math.cos(a) * 0.08, 0.9 + alt + l / 2 - 0.05, Math.sin(a) * 0.08); q.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5); t.add(q); }
      t.position.z = z; s.add(t); return 0.9 + alt; };
    const yM = toco(0, 3.6); toco(-3.4, 1.7); const yZ = toco(3.7, 2.6);
    { const f = mk(new THREE.PlaneGeometry(1.1, 0.7), smat('cloth', '#141210', { side: THREE.DoubleSide })); f.position.set(0.6, yM - 0.3, 0); s.add(f); const c = mk(new THREE.CircleGeometry(0.14, 12), smat(null, '#c8302a', { side: THREE.DoubleSide })); c.position.set(0.6, yM - 0.28, 0.01); s.add(c); const m = mk(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 4), pau); m.position.set(0.06, yM - 0.3, 0); s.add(m); }
    { const vg = new THREE.PlaneGeometry(2.2, 1.6, 8, 4), P = vg.attributes.position; for (let i = 0; i < P.count; i++) { P.setZ(i, Math.sin(P.getX(i) * 2.4) * 0.14); if (P.getY(i) < -0.4 && i % 3 === 0) P.setY(i, P.getY(i) + 0.35); } vg.computeVertexNormals(); const v = mk(vg, vela); v.position.set(0, yZ - 0.95, 3.85); s.add(v);
      const vga = mk(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), pau); vga.rotation.z = Math.PI / 2 - 0.35; vga.position.set(0, yZ - 0.2, 3.85); s.add(vga); }
    /* cracas e limo na faixa de baixo do casco, dos dois lados */
    for (let k = 0; k < 90; k++) { const z = -5 + R() * 10.5, sd = R() < 0.5 ? -1 : 1, y = -0.3 + R() * 0.75, q = mk(new THREE.SphereGeometry(0.04 + R() * 0.05, 5, 4), R() < 0.65 ? crac : limo); q.position.set(sd * (bocaG(z) * (0.78 + (y + 0.35) * 0.3) + 0.02), y, z); q.scale.x = 0.5; s.add(q); }
    /* o rombo no costado de terra, perto da proa (bateu nas pedras ao encalhar), com tábuas partidas para fora */
    { const z0 = -2.4, x0 = bocaG(z0) * 0.93, bur = mk(new THREE.CircleGeometry(0.55, 14), smat(null, '#0e0a06', { rough: 1, side: THREE.DoubleSide })); bur.scale.set(1.6, 0.85, 1); bur.rotation.y = Math.PI / 2; bur.position.set(x0 + 0.03, 0.35, z0); s.add(bur);
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, l = 0.3 + R() * 0.35, q = mk(new THREE.BoxGeometry(0.04, l, 0.12), tab); q.position.set(x0 + 0.12, 0.35 + Math.sin(a) * 0.5, z0 + Math.cos(a) * 0.85); q.rotation.x = a; q.rotation.z = -0.6; s.add(q); } }
    s.rotation.y = 0; s0.scale.setScalar(0.86); tilt.add(s0); const lado = (typeof window !== 'undefined' && window.GAL_VAR || 'B') === 'B'; tilt.rotation.order = 'YXZ'; tilt.rotation.x = lado ? 0.02 : 0.07; tilt.rotation.z = lado ? -0.24 : 0.2; tilt.position.y = lado ? -0.32 : -0.42;   /* proa 4° para cima, 12° para o mar */
    piv.add(tilt); piv.rotation.y = lado ? Math.PI / 2 : -2.27; piv.position.set(w * 0.5, 0, h * 0.5); o.add(piv); }
  /* a areia: a proa entrou num banco de areia que se amontoou na frente e dos lados; atrás, na popa, areia molhada e escura */
  { const molh = smat('terra', '#a8946c', { bump: 0.6 }); const banco = (x, z, sx, sz, sy, rot, m) => { const q = mk(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), m || areia); q.scale.set(sx, sy, sz); q.rotation.y = rot; q.position.set(x, -0.05, z); o.add(q); };
    banco(w * 0.86, h * 0.95, 2.0, 1.3, 0.55, -0.7); banco(w * 0.72, h * 1.0, 1.4, 0.9, 0.35, -0.7); banco(w * 0.95, h * 0.62, 1.1, 0.9, 0.3, -0.7);
    banco(w * 0.6, h * 0.78, 2.6, 0.7, 0.28, -0.7); banco(w * 0.72, h * 0.35, 2.4, 0.6, 0.22, -0.7); banco(w * 0.3, h * 0.12, 2.2, 1.1, 0.07, -0.7, molh); }
  /* mastro partido caído na areia, com a vela rasgada presa e cordas soltas */
  { const m = mk(new THREE.CylinderGeometry(0.12, 0.16, 5.5, 10), pau); m.rotation.z = Math.PI / 2 - 0.12; m.rotation.y = 0.35; m.position.set(w + 1.1, 0.25, h * 0.15); o.add(m); const vg = new THREE.PlaneGeometry(2.4, 1.6, 8, 4), P = vg.attributes.position; for (let i = 0; i < P.count; i++) { P.setZ(i, Math.sin(P.getX(i) * 2.2) * 0.12 + Math.cos(P.getY(i) * 3) * 0.08); if (P.getY(i) < -0.5 && (i % 3 === 0)) P.setY(i, P.getY(i) + 0.3); } vg.computeVertexNormals(); const v2 = mk(vg, vela); v2.rotation.x = -1.3; v2.position.set(w + 0.6, 0.12, h * 0.15 + 0.9); o.add(v2);
    for (let k = 0; k < 4; k++) liga([w * 0.62 + k * 0.4, 1.7 - k * 0.1, h * 0.6], [w + 0.4 + k * 0.4, 0.05, h * 0.15 + k * 0.5], 0.012, corda); }
  /* a vela rasgada pendurada no mastro de pé, como um toldo sobre a entrada */
  { const vg = new THREE.PlaneGeometry(3.2, 1.4, 10, 3), P = vg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 1.6) * 0.18); vg.computeVertexNormals(); const v2 = mk(vg, vela); v2.position.set(w * 0.45, 2.4, h + 0.6); v2.rotation.x = -0.9; o.add(v2); for (const s of [-1, 1]) liga([w * 0.45 + s * 1.55, 2.1, h + 1.15], [w * 0.45 + s * 1.7, 0, h + 1.6], 0.04, pau); }
  /* rampa de tábuas até a abertura do casco (a porta, ao norte) e lanternas */
  { const dX = doorCol(b) + 0.5; for (let k = 0; k < 6; k++) { const q = mk(new THREE.BoxGeometry(1.2, 0.07, 0.3), tab); q.position.set(dX, 0.08 + k * 0.1, h + 1.4 - k * 0.28); q.rotation.x = 0.32; o.add(q); } for (const s of [-1, 1]) { liga([dX + s * 0.65, 0, h + 1.4], [dX + s * 0.65, 1.2, h + 1.4], 0.05, pau); liga([dX + s * 0.65, 1.1, h + 1.4], [dX + s * 0.65, 1.35, h - 0.1], 0.02, corda); }
    for (const s of [-1, 1]) { const l = mk(new THREE.BoxGeometry(0.18, 0.24, 0.18), smat(null, '#ffd98a', { emissive: night ? '#ffb040' : '#000000', ei: night ? 1.6 : 0.15, rough: 0.3 })); l.position.set(dX + s * 0.65, 1.32, h + 1.4); o.add(l); } }
  return o; }

/* o casco por dentro: cavernas curvas nas paredes altas, vigias, vigas no teto com lanternas; janelas da popa na cabine */
function baia3Casco(o, b, fl) { const [w, h] = bDims(b), hw = 2.3, pau = smat('wood', '#3a2616', { bump: 1 }), tab = smat('oldplank', '#5a3e26', { bump: 1.1 }), ouro = smat(null, '#c8a050', { metal: 0.8, rough: 0.35 }), vidro = smat(null, '#9ab8c0', { rough: 0.2, emissive: '#405860', ei: 0.4 }), fe = smat(null, '#2a2420', { metal: 0.6 });
  const altas = { S: ['back', 'left'], N: ['front', 'right'], E: ['back', 'right'], W: ['front', 'left'] }[b.realDoor || 'S'] || ['front', 'right'];   /* as paredes que a câmera vê por dentro (as outras ficam baixas) */
  const costela = (x, z, nx, nz) => { const g = new THREE.Group(); for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6, c = t => [Math.sin(t * Math.PI * 0.5) * 0.45, t * hw], [a0, y0] = c(t0), [a1, y1] = c(t1), A = new THREE.Vector3(nx * (0.45 - a0), y0, nz * (0.45 - a0)), B = new THREE.Vector3(nx * (0.45 - a1), y1, nz * (0.45 - a1)), d = B.clone().sub(A), q = mk(new THREE.BoxGeometry(0.14, d.length(), 0.14), pau); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(q); } g.position.set(x, 0, z); o.add(g); };
  for (const lado of altas) { const alongX = lado === 'front' || lado === 'back', z0 = lado === 'front' ? h - 0.1 : lado === 'back' ? 0.1 : 0, x0 = lado === 'right' ? w - 0.1 : lado === 'left' ? 0.1 : 0, nx = lado === 'right' ? -1 : lado === 'left' ? 1 : 0, nz = lado === 'front' ? -1 : lado === 'back' ? 1 : 0, L = alongX ? w : h;
    for (let k = 0.6; k < L - 0.3; k += 1.1) costela(alongX ? k : x0 + nx * 0.45, alongX ? z0 + nz * 0.45 : k, -nx, -nz);
    if (fl >= 0) for (let k = 1.4; k < L - 0.8; k += 2.2) { const r = mk(new THREE.TorusGeometry(0.2, 0.05, 8, 18), ouro), v = mk(new THREE.CircleGeometry(0.18, 16), vidro), px = alongX ? k : x0 + nx * 0.02, pz = alongX ? z0 + nz * 0.02 : k; for (const q of [r, v]) { q.position.set(px, 1.45, pz); q.rotation.y = alongX ? 0 : Math.PI / 2; o.add(q); } } }
  /* vigas do teto atravessando, com lanternas penduradas */
  for (let x = 1.2; x < w - 0.5; x += 2.0) { const q = mk(new THREE.BoxGeometry(0.16, 0.18, h), pau); q.position.set(x, hw + 0.05, h / 2); o.add(q); const l = mk(new THREE.BoxGeometry(0.16, 0.22, 0.16), smat(null, '#ffd98a', { emissive: '#ffb040', ei: 1.1, rough: 0.3 })); l.position.set(x, hw - 0.5, h / 2); o.add(l); const c = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 4), fe); c.position.set(x, hw - 0.2, h / 2); o.add(c); const p = new THREE.PointLight(0xffb060, 0.5, 3.2); p.position.set(x, hw - 0.6, h / 2); o.add(p); }
  /* janelas da popa na parede alta da cabine (salão: só no térreo) */
  if (fl === 0) { const lado = altas.includes('right') ? 'right' : 'left', x = lado === 'right' ? w - 0.06 : 0.06; for (const z of [h * 0.25, h * 0.5, h * 0.75]) { const fr = mk(new THREE.BoxGeometry(0.08, 1.1, 0.7), ouro), v = mk(new THREE.BoxGeometry(0.04, 0.95, 0.56), vidro); fr.position.set(x, 1.35, z); v.position.set(x, 1.35, z); o.add(fr); o.add(v); for (const y of [1.1, 1.35, 1.6]) { const r = mk(new THREE.BoxGeometry(0.06, 0.03, 0.58), ouro); r.position.set(x, y, z); o.add(r); } } }
  /* porão: o fundo do casco sobe pelas beiradas */
  if (fl < 0) for (const z of [0.25, h - 0.25]) { const q = mk(new THREE.BoxGeometry(w, 0.08, 0.7), tab); q.position.set(w / 2, 0.22, z); q.rotation.x = z < h / 2 ? 0.5 : -0.5; o.add(q); } }

if (typeof Nae !== 'undefined' && typeof THREE !== 'undefined') {
  if (typeof mBuilding === 'function') Nae.gancho('mBuilding', 'baia3.galeao', function (next, b, night) { if (b && b.baia && b.baia.encalhado) { try { return mGaleao(b, night); } catch (e) { console.warn('baia3', e); } } return next(b, night); }, 41175);
  if (typeof mInterior === 'function') Nae.gancho('mInterior', 'baia3.casco', function (next, b, fl, ...r) { const o = next(b, fl, ...r); try { if (b && b.baia && b.baia.encalhado) baia3Casco(o, b, fl || 0); } catch (e) { console.warn('baia3 casco', e); } return o; }, 41176);
}
