// ============================================================
//  BAÍA DA CAVEIRA (Prancheta 01/12, aprovada na página "Baía da Caveira"): a pequena Nassau dos piratas no cabo da
//  Ponta das Gaivotas, inspirada na Nassau de 1716 (forte velho em ruína, ilhota protegendo a baía, barracas de lona na praia,
//  tabernas e armazéns na beira d'água). O terreno e os prédios nascem em world.js (arrCaveira e o fim da lista de BUILDINGS);
//  aqui ficam as fachadas, os objetos novos, os moradores, a Feira do Butim, os dados do Olho de Vidro e o Código da Baía
//  (terra sem Coroa: a Guarda não entra, a feira não cobra imposto, briga é livre, a Capitã multa e marca quem exagera,
//  e ninguém encosta em quem ainda está na Travessia).
// ============================================================
const CV = { multa: 50, marcaMs: 20 * 60000, aposta: 10, feira: 0.85 };
const CV_KEEP = ['tv_passe', 'tv_carta'];

/* ---- fachadas: tábuas pintadas e desbotadas, telhado de palha de coqueiro, bandeira negra nas tabernas ---- */
const CAV_STYLE = { wall: '#b8a07a', roof: '#a88a52', tex: 'oldplank', roofTex: 'thatch', trim: '#3a2a1a' };
if (typeof VILA_STYLE !== 'undefined') VILA_STYLE.cav = CAV_STYLE;
function cvFlag(o, x, y, z, hgt) { const ferro = smat('wood', '#3a2a1a', { bump: 0.8 }), pano = smat('cloth', '#141210', { bump: 0.3, side: THREE.DoubleSide }), osso = smat(null, '#ece6d6', { rough: 0.7 });
  const g = new THREE.Group(); g.add(mk(new THREE.CylinderGeometry(0.03, 0.035, hgt, 6).translate(0, hgt / 2, 0), ferro)); g.add(mk(new THREE.PlaneGeometry(0.75, 0.48).translate(0.39, hgt - 0.28, 0), pano));
  g.add(mk(new THREE.SphereGeometry(0.08, 8, 6).translate(0.39, hgt - 0.24, 0.02), osso)); for (const s of [-1, 1]) { const b2 = mk(new THREE.BoxGeometry(0.3, 0.035, 0.02).translate(0, 0, 0), osso); b2.rotation.z = s * 0.7; b2.position.set(0.39, hgt - 0.38, 0.02); g.add(b2); }
  g.position.set(x, y, z); o.add(g); }
function vCav(b, night) { const o = vBase(b), w = b.w, h = b.h, { H, RH } = bldDims(b), dX = vDX(b), hs = vHash(b), vk = b.vk;
  const tons = ['#b8a07a', '#8fa898', '#c89870', '#98a8b8', '#c8b890'], tab = smat('oldplank', tons[(hs + (b.v || 0)) % tons.length], { bump: 1.2 }), escuro = smat('oldplank', '#5a4430', { bump: 1.2 });
  const palha = smat('thatch', '#a88a52', { bump: 1 }), wood = smat('wood', '#4a3020', { bump: 1 }), pedra = smat('stoneblock', '#8a8070', { bump: 1.1 }), gl = vG(night), lona = smat('cloth', '#d8ccae', { bump: 0.4, side: THREE.DoubleSide });
  if (vk === 'encalhado') {   /* um navio mercante deitado na areia, adernado, com a porta aberta no costado e a bandeira negra no toco do mastro */
    const hull = smat('wood', '#3a2a1e', { bump: 0.9 }), rim = smat('wood', '#a8823a', { bump: 0.5 }), deck = smat('oldplank', '#7a5a3a', { bump: 1 }), g = new THREE.Group();
    poHull(g, w + 0.4, h * 0.8, H * 0.7, hull, rim); g.add(mk(new THREE.BoxGeometry(w * 0.62, 0.06, h * 0.5).translate(0, H * 0.66, 0), deck));
    g.add(mk(new THREE.BoxGeometry(2.0, 0.9, h * 0.5).translate(-w * 0.3, H * 0.66 + 0.45, 0), escuro)); g.add(mk(new THREE.BoxGeometry(2.2, 0.08, h * 0.56).translate(-w * 0.3, H * 0.66 + 0.92, 0), rim)); for (const z of [-1, 1]) for (let k = 0; k < 3; k++) g.add(mk(new THREE.BoxGeometry(0.22, 0.18, 0.04).translate(-w * 0.3 - 0.6 + k * 0.6, H * 0.66 + 0.5, z * h * 0.25 + z * 0.02), gl));   /* castelo de popa com a cabine da Capitã */
    g.add(mk(new THREE.CylinderGeometry(0.1, 0.12, 2.2, 8).translate(w * 0.1, H * 0.66 + 1.1, 0), wood)); const m2 = mk(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), wood); m2.rotation.z = 1.2; m2.position.set(w * 0.32, H * 0.62, h * 0.32); g.add(m2);   /* mastro quebrado, o outro caído */
    const vela = mk(new THREE.PlaneGeometry(1.8, h * 0.55), lona); vela.rotation.x = -Math.PI / 2 + 0.3; vela.position.set(w * 0.16, H * 0.66 + 1.7, 0); g.add(vela);   /* vela velha esticada de toldo */
    g.rotation.x = -0.12; g.position.set(w / 2, 0.02, h / 2); o.add(g);
    o.add(wbox(1.0, 1.25, 0.08, dX, 0.65, h - 0.18, smat(null, '#120c08', { rough: 1 }))); const rampa = mk(new THREE.BoxGeometry(0.9, 0.06, 1.3), deck); rampa.rotation.x = 0.35; rampa.position.set(dX, 0.22, h + 0.35); o.add(rampa);
    for (const sx of [-0.8, 0.8]) o.add(mk(new THREE.SphereGeometry(0.07, 8, 6).translate(dX + sx, 1.25, h - 0.05), smat(null, '#ffc070', { emissive: '#ffa040', ei: night ? 2.2 : 0.3 })));
    for (const [x, z] of [[0.4, h + 0.4], [w - 0.5, h + 0.5], [1.2, h + 0.6]]) o.add(mk(new THREE.CylinderGeometry(0.17, 0.15, 0.4, 10).translate(x, 0.2, z), smat('wood', '#7a5030', { bump: 1 })));
    cvFlag(o, w / 2 + w * 0.1, H * 0.66 + 2.1, h / 2 - 0.25, 0.9); return o; }
  const base = 0.35; o.add(wbox(w + 0.05, base, h + 0.05, w / 2, base / 2, h / 2, pedra, 1));
  const parede = vk === 'barril' || vk === 'dados' || vk === 'armazem' ? escuro : tab; o.add(wbox(w, H - base, h, w / 2, base + (H - base) / 2, h / 2, parede, 1));
  for (let y = base + 0.3; y < H - 0.1; y += 0.32) o.add(wbox(w + 0.03, 0.03, h + 0.03, w / 2, y, h / 2, smat(null, '#2a2016', { rough: 1 }), 1));   /* frisos das tábuas sobrepostas */
  if (vk === 'armazem') { o.add(wbox(2.0, H * 0.75, 0.06, dX, H * 0.38, h + 0.03, smat(null, '#140e0a', { rough: 1 }))); for (const sx of [-1, 1]) o.add(wbox(0.14, H * 0.8, 0.1, dX + sx * 1.05, H * 0.4, h + 0.06, wood));
    o.add(wbox(2.3, 0.14, 0.12, dX, H * 0.8, h + 0.06, wood)); vGable(o, w, h, H, RH, palha, 0.35, 'x');
    for (const [x, z] of [[0.5, h + 0.45], [w - 0.5, h + 0.45]]) o.add(wbox(0.5, 0.45, 0.5, x, 0.22, z, smat('wood', '#8a6a3a', { bump: 1 }))); return o; }
  vDoorF(o, dX, h, vk ? 0.9 : 0.72, vk ? 1.3 : 1.15, wood, { frame: wood });
  for (let x = 0.6; x < w - 0.3; x += 1.2) if (Math.abs(x - dX) > 0.8) vWinF(o, x, H * 0.55, 0, 'F', 0.45, 0.5, wood, gl, { shut: smat('wood', ['#2f6a6a', '#8a3a2a', '#c8a040'][hs % 3], { bump: 0.5 }) });
  for (let z = 0.9; z < h - 0.4; z += 1.5) { vWinF(o, z, H * 0.55, 0, 'L', 0.42, 0.48, wood, gl); vWinF(o, z, H * 0.55, 0, 'R', 0.42, 0.48, wood, gl); }
  vHip(o, w, h, H, RH, palha, 0.42);
  if (vk === 'caldeirao') {   /* toldo de lona sobre a porta, o panelão no fogo do lado de fora */
    const t = mk(new THREE.PlaneGeometry(w * 0.8, 1.4), lona); t.rotation.x = -Math.PI / 2 + 0.35; t.position.set(w / 2, H * 0.78, h + 0.6); o.add(t); for (const sx of [0.2, w - 0.2]) o.add(wbox(0.08, H * 0.7, 0.08, sx, H * 0.35, h + 1.2, wood));
    o.add(mk(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(w - 1.0, 0.55, h + 0.8), smat(null, '#1c1a18', { metal: 0.5, rough: 0.5 })));
    o.add(mk(new THREE.SphereGeometry(0.12, 8, 6).translate(w - 1.0, 0.16, h + 0.8), smat(null, '#ff8030', { emissive: '#ff6010', ei: 2 }))); }
  if (vk === 'barril' || vk === 'dados') {   /* tabuleta e lampiões; o Olho de Vidro tem um olho pintado */
    const sg = new THREE.Group(); sg.add(mk(new THREE.BoxGeometry(0.7, 0.05, 0.05).translate(0.35, 0, 0), wood)); sg.add(mk(new THREE.BoxGeometry(0.55, 0.42, 0.04).translate(0.45, -0.25, 0), smat('wood', '#6a4a2a', { bump: 0.6 })));
    if (vk === 'dados') { sg.add(mk(new THREE.SphereGeometry(0.11, 10, 8).translate(0.45, -0.25, 0.03), smat(null, '#f4f0e4'))); sg.add(mk(new THREE.SphereGeometry(0.05, 8, 6).translate(0.45, -0.25, 0.12), smat(null, '#2a6ac8', { emissive: '#0a2050', ei: 0.5 }))); }
    else sg.add(mk(new THREE.CylinderGeometry(0.1, 0.09, 0.22, 10).rotateZ(Math.PI / 2).translate(0.45, -0.25, 0.04), smat('wood', '#8a5a2a')));
    sg.position.set(dX + 0.55, H * 0.75, h + 0.03); o.add(sg);
    for (const sx of [-0.8, 0.8]) o.add(mk(new THREE.SphereGeometry(0.07, 8, 6).translate(dX + sx, H * 0.62, h + 0.12), smat(null, '#ffc070', { emissive: '#ffa040', ei: night ? 2 : 0.3 })));
    cvFlag(o, w - 0.4, H + RH * 0.4, 0.4, 1.4); }
  if (vk === 'capita') {   /* varanda na frente com colunas, bandeira grande e um canhão apontado para a baía */
    o.add(wbox(w + 0.2, 0.1, 1.3, w / 2, H * 0.62, h + 0.65, palha)); for (let x = 0.3; x <= w - 0.2; x += (w - 0.6) / 4) o.add(wbox(0.12, H * 0.62, 0.12, x, H * 0.31, h + 1.2, wood));
    o.add(wbox(w, 0.06, 1.3, w / 2, 0.38, h + 0.65, smat('oldplank', '#6a4a30', { bump: 1 }))); cvFlag(o, 0.6, H + RH * 0.5, 0.6, 2.2);
    const cn = new THREE.Group(); cn.add(mk(new THREE.BoxGeometry(0.5, 0.25, 0.4).translate(0, 0.2, 0), wood)); cn.add(mk(new THREE.CylinderGeometry(0.09, 0.12, 0.9, 10).rotateX(Math.PI / 2).translate(0, 0.42, 0.25), smat(null, '#2a2624', { metal: 0.6, rough: 0.5 }))); cn.position.set(w - 0.8, 0.4, h + 0.8); o.add(cn); }
  if (!vk) { o.add(wbox(1.1, 0.7, 0.02, w - 0.9, 1.0, h + 0.05, smat('cloth', '#8a7a5a', { bump: 0.6 }))); if (hs % 3 === 0) o.add(mk(new THREE.CylinderGeometry(0.17, 0.15, 0.4, 10).translate(0.4, 0.2, h + 0.35), smat('wood', '#7a5030', { bump: 1 }))); }   /* rede e barril na porta */
  return o; }
if (typeof VILA_3D !== 'undefined') VILA_3D.cav = vCav;

/* ---- objetos novos: coqueiro, barraca de lona, casco na carenagem, poste da caveira e canhão ---- */
function mPalm(v) { v = v | 0; const g = grp(), bark = smat('bark', '#7a6248', { bump: 1.2 }), leaf = smat('cloth', ['#3a7a3a', '#4a8a3a', '#2f6a34'][v % 3], { bump: 0.4, side: THREE.DoubleSide }), coco = smat(null, '#5a4022', { rough: 0.8 });
  const lean = [0.18, -0.14, 0.08][v % 3], segs = 9, hgt = 3.4 + (v % 3) * 0.4; let x = 0, y = 0;
  for (let k = 0; k < segs; k++) { const t = k / segs, r = 0.13 - t * 0.04, dy = hgt / segs, dx = lean * (0.3 + t * 1.4) * dy; const c = mk(new THREE.CylinderGeometry(r * 0.92, r, dy * 1.04, 8), bark); c.position.set(x + dx / 2, y + dy / 2, 0); c.rotation.z = -Math.atan2(dx, dy); g.add(c); x += dx; y += dy; }
  const rib = smat('wood', '#6a7a3a', { bump: 0.4 }), leaf2 = smat('cloth', ['#2f6a2c', '#3a7a30', '#2a5e2a'][v % 3], { bump: 0.4, side: THREE.DoubleSide });
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + v * 0.7, L = 1.5 + ((k * 7) % 4) * 0.18, up = k % 3 === 0 ? 0.35 : k % 3 === 1 ? 0.05 : -0.25, f = new THREE.Group(), n = 9;   /* cada folha: nervura curva e folíolos dos dois lados, caindo nas pontas */
    for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n, y0 = up * t0 * 2 - Math.pow(t0, 2) * 1.3, y1 = up * t1 * 2 - Math.pow(t1, 2) * 1.3, sx = (t1 - t0) * L, sy = y1 - y0, sl = Math.hypot(sx, sy);
      const sg = mk(new THREE.CylinderGeometry(0.012, 0.018, sl, 4), rib); sg.position.set((t0 + t1) / 2 * L, (y0 + y1) / 2, 0); sg.rotation.z = Math.atan2(sy, sx) - Math.PI / 2; f.add(sg);
      const lw = 0.42 * (1 - t0 * 0.6); for (const s of [-1, 1]) { const lf = mk(new THREE.PlaneGeometry(sl * 1.25, lw), q % 2 ? leaf : leaf2); lf.position.set((t0 + t1) / 2 * L, (y0 + y1) / 2 - lw * 0.28, s * lw * 0.45); lf.rotation.set(s * 1.0, 0, Math.atan2(sy, sx)); f.add(lf); } }
    f.rotation.y = a; f.position.set(x, y, 0); g.add(f); }
  for (let k = 0; k < 3; k++) g.add(mk(new THREE.SphereGeometry(0.09, 8, 6).translate(x + Math.cos(k * 2.1) * 0.12, y - 0.12, Math.sin(k * 2.1) * 0.12), coco)); return g; }
function mLona(v) { v = v | 0; const g = grp(), wood = smat('wood', '#5a4026', { bump: 1 }), pano = smat('cloth', ['#d8ccae', '#c8b48a', '#b8a890', '#c8a890'][v % 4], { bump: 0.5, side: THREE.DoubleSide });
  for (const z of [-0.5, 0.5]) { g.add(mk(new THREE.CylinderGeometry(0.03, 0.035, 1.3, 6).translate(-0.45, 0.65, z), wood)); }
  const t = mk(new THREE.PlaneGeometry(1.25, 1.2), pano); t.rotation.y = Math.PI / 2; t.rotation.z = 0; const tp = new THREE.Group(); tp.add(t); tp.rotation.z = -0.85; tp.position.set(-0.05, 0.85, 0); g.add(tp);
  g.add(mk(new THREE.BoxGeometry(0.9, 0.04, 0.8).translate(0, 0.02, 0), smat('cloth', '#6a5a44', { bump: 0.6 }))); g.add(mk(new THREE.BoxGeometry(0.3, 0.25, 0.3).translate(-0.25, 0.13, -0.25), smat('wood', '#8a6a3a', { bump: 1 })));
  g.rotation.y = (v % 4) * Math.PI / 2 + 0.3; return g; }
function mCareen() { const g = grp(), b = grp(), hull = smat('wood', '#3a2a1e', { bump: 0.9 }), rim = smat('wood', '#b8903a', { bump: 0.5 }), wood = smat('wood', '#6a4a2a', { bump: 1 }), alga = smat(null, '#3a5a34', { rough: 1 });
  poHull(b, 5.2, 1.6, 0.8, hull, rim); b.add(mk(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8).translate(0.6, 1.9, 0), wood)); b.add(mk(new THREE.BoxGeometry(4.6, 0.12, 1.25).translate(0, 0.06, 0), alga));
  b.rotation.x = 1.15; b.position.set(0, 0.85, -0.3); g.add(b);   /* casco virado de lado para raspar a quilha */
  for (const x of [-1.8, 0, 1.8]) { const s = mk(new THREE.CylinderGeometry(0.06, 0.07, 1.6, 6), wood); s.rotation.x = 0.5; s.position.set(x, 0.7, 0.75); g.add(s); }
  const corda = smat(null, '#c8b48a', { rough: 1 }); for (const x of [-1.5, 1.5]) { const c = mk(new THREE.CylinderGeometry(0.015, 0.015, 2.2, 4), corda); c.rotation.x = -0.7; c.position.set(x, 1.0, -1.1); g.add(c); }
  g.add(mk(new THREE.BoxGeometry(2.4, 0.05, 0.3).translate(0, 0.35, 1.1), wood)); g.add(mk(new THREE.CylinderGeometry(0.16, 0.14, 0.38, 10).translate(2.4, 0.19, 0.9), smat('wood', '#7a5030', { bump: 1 }))); return g; }
function mSkullPole() { const g = grp(), wood = smat('wood', '#5a4026', { bump: 1 }), osso = smat(null, '#ece6d6', { rough: 0.7 }), esc = smat(null, '#1a1410', { rough: 1 }), pano = smat('cloth', '#6a1a14', { bump: 0.4, side: THREE.DoubleSide });
  g.add(mk(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 6).translate(0, 1.0, 0), wood)); g.add(mk(new THREE.BoxGeometry(0.7, 0.05, 0.05).translate(0, 1.7, 0), wood));
  g.add(mk(new THREE.SphereGeometry(0.15, 10, 8).translate(0, 2.12, 0), osso)); g.add(mk(new THREE.BoxGeometry(0.16, 0.08, 0.12).translate(0, 1.98, 0.04), osso));
  for (const s of [-1, 1]) g.add(mk(new THREE.SphereGeometry(0.035, 6, 4).translate(s * 0.055, 2.13, 0.13), esc));
  const tr = mk(new THREE.PlaneGeometry(0.22, 0.5), pano); tr.position.set(0.3, 1.45, 0.02); tr.rotation.z = 0.08; g.add(tr); return g; }
function mCannon(v) { const g = grp(), wood = smat('wood', '#4a3020', { bump: 1 }), ferro = smat(null, '#2a2624', { metal: 0.6, rough: 0.5 });
  g.add(mk(new THREE.BoxGeometry(0.6, 0.28, 0.45).translate(0, 0.24, 0), wood)); for (const z of [-0.26, 0.26]) for (const x of [-0.2, 0.2]) g.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10).rotateX(Math.PI / 2).translate(x, 0.12, z), wood));
  g.add(mk(new THREE.CylinderGeometry(0.09, 0.13, 1.1, 12).rotateZ(Math.PI / 2).translate(0.25, 0.48, 0), ferro)); g.add(mk(new THREE.SphereGeometry(0.13, 10, 8).translate(-0.3, 0.48, 0), ferro));
  for (let k = 0; k < 3; k++) g.add(mk(new THREE.SphereGeometry(0.07, 8, 6).translate(-0.5 + k * 0.15, 0.07, 0.4), ferro));
  g.rotation.y = [Math.PI * 0.75, Math.PI * 0.5, Math.PI][v % 3]; return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { palm: [mPalm, 1.2], lona: [mLona, 1.25], careen: [mCareen, 1.25], skullpole: [mSkullPole, 1.0], cannon: [mCannon, 1.1] });
if (typeof objSprite === 'function' && typeof O !== 'undefined' && O.PALM) { const _osCV = objSprite; objSprite = function (o, x, y) {
  if (o >= O.PALM && o <= O.CANNON) { const v = x != null ? Math.floor(hash2(x, y, 17) * 3) : 0;
    const s = o === O.PALM ? natureSprite('palm', v) : o === O.LONA ? natureSprite('lona', x != null ? Math.floor(hash2(x, y, 23) * 4) : 0) : o === O.CAREEN ? natureSprite('careen', 0) : o === O.SKULLPOLE ? natureSprite('skullpole', 0) : natureSprite('cannon', v);
    return s || _osCV(o === O.PALM ? O.TREE : o === O.LONA ? O.TENT : O.BARREL, x, y); }
  return _osCV.apply(this, arguments); }; }
if (typeof CASTS !== 'undefined' && typeof O !== 'undefined' && O.PALM) for (const o of [O.PALM, O.LONA, O.CAREEN, O.SKULLPOLE, O.CANNON]) CASTS.add(o);
if (typeof SWAY !== 'undefined' && typeof O !== 'undefined' && O.PALM) SWAY[O.PALM] = 0.03;

/* ---- chapéus de pirata: tricórnio e bandana (por cima do cabelo) ---- */
function cvHat(head, L, S) { const tone2 = h => (h && h.getHexString ? '#' + h.getHexString() : h) || '#1a1614', hm = smat('cloth', typeof L.pirTone === 'string' ? L.pirTone : '#1a1614', { bump: 0.3 });
  if (L.pirHat === 'tricorn') { const g = new THREE.Group(); g.add(mk(new THREE.CylinderGeometry(0.115 * S, 0.12 * S, 0.1 * S, 16).translate(0, 0.05 * S, 0), hm)); g.add(mk(new THREE.CylinderGeometry(0.18 * S, 0.18 * S, 0.012 * S, 20), hm));
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, f = mk(new THREE.BoxGeometry(0.24 * S, 0.075 * S, 0.012 * S), hm); f.position.set(Math.sin(a) * 0.15 * S, 0.035 * S, Math.cos(a) * 0.15 * S); f.rotation.y = a; f.rotation.x = -0.35; g.add(f); }
    const tr = mk(new THREE.TorusGeometry(0.118 * S, 0.006 * S, 4, 20), smat(null, L.pirTrim || '#c8a040', { metal: 0.5, rough: 0.4 })); tr.rotation.x = Math.PI / 2; tr.position.y = 0.012 * S; g.add(tr);
    if (L.pirPlume) { const pl = mk(new THREE.CapsuleGeometry(0.018 * S, 0.16 * S, 3, 6), smat('cloth', L.pirPlume)); pl.rotation.z = 1.0; pl.position.set(-0.1 * S, 0.1 * S, -0.03 * S); g.add(pl); }
    g.position.set(0, 0.105 * S, -0.005 * S); g.rotation.x = -0.08; head.add(g); return; }
  if (L.pirHat === 'bandana') { const c = mk(new THREE.SphereGeometry(0.132 * S, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hm); c.position.y = 0.012 * S; c.scale.set(1.03, 1, 1.08); head.add(c);
    for (const s of [-1, 1]) { const t = mk(new THREE.BoxGeometry(0.035 * S, 0.11 * S, 0.012 * S), hm); t.position.set(s * 0.025 * S, -0.02 * S, -0.14 * S); t.rotation.z = s * 0.35; t.rotation.x = 0.3; head.add(t); }
    head.add(mk(new THREE.SphereGeometry(0.025 * S, 8, 6).translate(0, 0.04 * S, -0.135 * S), hm)); } }
if (typeof buildHead === 'function') { const _bhCV = buildHead; buildHead = function (head, L, S) { const r = _bhCV.apply(this, arguments); if (L && L.pirHat) { try { cvHat(head, L, S); } catch (e) { } } return r; }; }

/* ---- itens ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  tv_colher: { name: 'Colher de Prata do Bom Ganho', price: 15, icon: '🥄', color: '#d8dce4', desc: 'Achada no porão do navio capturado. Vale umas moedas na Feira do Butim.' },
  tv_passe: { name: 'Passe da Caveira', price: 0, icon: '☠️', color: '#e8e2d2', desc: 'Moeda furada com a caveira da Capitã Rubra, num cordão. Na Baía da Caveira, quem tem um é da casa: entra, sai e volta.' },
  tv_carta: { name: 'Carta Lacrada da Capitã', price: 0, icon: '✉️', color: '#c8a870', desc: 'Lacre vermelho com uma caveira. "Para o Corvin, em Nae. Em mãos." Não abra.' } });

/* ---- moradores ---- */
const CV_NPCS = [
  { id: 'cv_rubra', name: 'Capitã Rubra Dente-de-Ouro', kind: 'cv_rubra', vk: 'encalhado' },
  { id: 'cv_tonho', name: 'Tonho Barril, o Taverneiro', kind: 'cv_tonho', vk: 'barril', stock: ['grog', 'caldeirada', 'sardinha'] },
  { id: 'cv_olho', name: 'Bento Olho-de-Vidro', kind: 'cv_olho', vk: 'dados' },
  { id: 'cv_dario', name: 'Dário Mão-Leve, o Feirante', kind: 'cv_dario', at: [605.5, 643.5] },
  { id: 'cv_sombra', name: 'Sombra, o Contrabandista', kind: 'cv_sombra', at: [568.5, 646.5] },
  { id: 'cv_ze', name: 'Zé Bigorna, o Ferramenteiro', kind: 'cv_ze', vk: 'ferramentas', stock: ['axe', 'pickaxe', 'sickle', 'enxada', 'regador', 'vara', 'martelo', 'escova'] },   /* lista 22 */
  { id: 'cv_juca', name: 'Juca Caolho', kind: 'cv_p1', route: [[582, 665], [591, 665], [596, 670], [608, 673], [622, 670], [634, 664], [622, 670], [608, 673], [596, 670], [591, 665]] },
  { id: 'cv_gancho', name: 'Gancho Ferreira', kind: 'cv_p2', route: [[606, 685], [614, 685], [624, 685], [633, 685], [633, 678]] },
  { id: 'cv_mara', name: 'Mara Sal', kind: 'cv_p3', route: [[606, 645], [607, 656], [607, 668], [611, 672]] },
  { id: 'cv_tico', name: 'Tico Vela-Rota', kind: 'cv_p4', route: [[586, 664.5], [582.8, 663.5], [582.5, 658], [581, 656], [582.5, 658], [582.8, 663.5]] },
  { id: 'cv_barto', name: 'Bartô Cicatriz', kind: 'cv_p5', route: [[630, 667], [634, 667], [629, 671]] },
  { id: 'cv_nina', name: 'Nina Pólvora', kind: 'cv_p6', route: [[620, 676], [620, 686], [620, 697.5], [620, 686]] } ];
const CV_TALK = {
  cv_rubra: ['Na Caveira manda quem é mais forte. Hoje sou eu. Amanhã, quem sabe.', 'A Coroa quer a minha cabeça. Que venha buscar: a barra é estreita e os canhões do forte ainda cospem.', 'Butim dividido em partes iguais, o capitão leva duas. É o Código.', 'Quem bate em quem não reage paga multa. Quem insiste, a tripulação ensina.'],
  cv_ze: ['Ferramenta boa é a que dura. As minhas duram mais que o dono.', 'Machado, picareta, foice: tudo forjado aqui, sem passar pela Coroa.', 'A Herdade da costa? O velho Bartolomeu comprava enxada comigo.'],
  cv_tonho: ['Rum de verdade, não essa água colorida de Nae.', 'Aqui não tem imposto, tem conta. E conta se paga.', 'Briga, pode. Quebrar o barril, não.'],
  cv_olho: ['Os dados não mentem. Quem mente é o jogador.', 'Perdi o olho numa aposta. Ganhei o vidro na outra.', 'Dez moedas. Maior número leva tudo. Empate, ninguém perde.'],
  cv_dario: ['Compro de tudo e não pergunto de onde veio.', 'Sem imposto da Coroa: aqui o preço é o preço.', 'Gazua? Tenho. Para abrir o seu próprio baú, claro.'],
  cv_sombra: ['Essa gruta não existe. Você não me viu.', 'Tem coisa que entra na Caveira sem passar pela Capitã. Tem coisa que sai sem passar pela Alfândega de Nae.', 'Volte quando tiver ouro de verdade. Aí a gente conversa sobre o que tem lá dentro.'],
  cv_p: ['Arr. Olha por onde anda, marujo.', 'O mar dá, o mar toma. Hoje deu rum.', 'Já viu o forte velho? Os canhões ainda funcionam. Uns dois.', 'A Guarda de Nae não passa do poste da caveira. Nunca passou.', 'Ouvi dizer que a Capitã enterrou ouro na ilhota. Ouvi dizer muita coisa.', 'Carenagem é o pior trabalho do mundo. Raspar craca e lodo o dia inteiro.'] };
if (typeof NPCS !== 'undefined' && typeof BUILDINGS !== 'undefined' && typeof MAP_W !== 'undefined' && MAP_W >= 768) for (const d of CV_NPCS) { if (NPCS.some(q => q.id === d.id)) continue;
  let x, y; if (d.vk) { const b = BUILDINGS.find(q => q.vk === d.vk && q.cult === 'cav'); if (!b) continue; const L = interiorLayout(b, 0).npc; if (L) [x, y] = bLocal(b, L.i, L.j); else { x = b.x + b.w / 2; y = b.y + b.h / 2; } } else if (d.at) [x, y] = d.at; else [x, y] = d.route[0];
  const def = Object.assign({ id: d.id, name: d.name, kind: d.kind, x, y }, d.route ? { route: d.route.map(p => p.slice()) } : {}); NPCS.push(def);
  if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }

/* ---- servidor: o Código da Baía ---- */
const cvMarked = p => !!(p && p.feats && p.feats.cvMark > Date.now());
function cvPunish(p, q) { const now = Date.now(); p.feats = p.feats || {}; const fine = Math.min(CV.multa, Math.floor(p.gold || 0)); p.gold = (p.gold || 0) - fine; p.feats.cvMarks = (p.feats.cvMarks || 0) + 1;
  const marca = p.feats.cvMarks >= 2; if (marca) p.feats.cvMark = now + CV.marcaMs;
  tell(p, '☠ A Capitã Rubra viu: bater em quem não reagiu custa ' + fine + ' de ouro.' + (marca ? ' Você está MARCADO na Caveira por 20 minutos: a feira, a taberna e os dados não te atendem.' : ' Da próxima vez, você fica marcado.'));
  const r = S.npcs && S.npcs.cv_rubra; if (r) near(r.x, r.y, { t: 'npc', n: 'cv_rubra', text: p.name + ' bateu em quem não reagiu. Multa!' }); sendStat(p); }
if (typeof pvpHit === 'function' && typeof S !== 'undefined') { const _phCV = pvpHit; pvpHit = function (p, q, A, now) {
  if (q && typeof tvOn === 'function' && tvOn(q) && !(p.duel && p.duel === q.duel)) { if (now - (p._cvNoT || 0) > 3000) { p._cvNoT = now; tell(p, cvIn(q.x, q.y) ? 'Recém-chegado é sagrado na Caveira: ninguém encosta em quem está na Travessia.' : 'Esse aí acabou de desembarcar: deixe em paz até chegar a Nae.'); } return; }
  if (!q || !(cvIn(q.x, q.y) || cvIn(p.x, p.y))) return _phCV.apply(this, arguments);
  p._cvAgg = p._cvAgg || {}; q._cvAgg = q._cvAgg || {}; p._cvAgg[q.id] = now; const fought = (q._cvAgg[p.id] || 0) > now - 60000, was = !!(q.downed || q.dead || q.hp <= 0);
  const r = _phCV.apply(this, arguments);
  try { if (!was && (q.downed || q.dead || q.hp <= 0) && !fought && !(p.duel && p.duel === q.duel)) cvPunish(p, q); } catch (e) { } return r; }; }
/* entrar e sair da terra sem Coroa */
if (typeof affTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('affTick', 'caveira.divisa', function (next, now) { next(now); if (now - (S.cvT || 0) < 1200) return; S.cvT = now;
  for (const p of Object.values(S.players)) { const inn = !!cvIn(p.x, p.y) && !(p.fl > 0 && p.fb >= 0 && !(BUILDINGS[p.fb] && BUILDINGS[p.fb].gaiv)); if (inn === !!p._cvIn) continue; p._cvIn = inn;
    if (p._cvIn0) tell(p, inn ? '☠ Baía da Caveira: terra sem Coroa. A Guarda de Nae não entra, briga é livre, mas a Capitã multa quem exagera.' : 'Você deixou a Baía da Caveira. Daqui em diante vale a lei da Coroa.'); p._cvIn0 = 1; } }, 9330);
/* o Empório de Nae não leva o passe nem a carta junto com o resto */
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naKeep = npcAction; npcAction = function (p, m) { if (m && m.a === 'sell' && p && p.inv) { const keep = {}; for (const k of CV_KEEP) if (p.inv[k]) { keep[k] = p.inv[k]; delete p.inv[k]; } try { return _naKeep.apply(this, arguments); } finally { Object.assign(p.inv, keep); } } return _naKeep.apply(this, arguments); }; }
/* ---- servidor: feira, taberna, dados e conversa ---- */
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naCV = npcAction; npcAction = function (p, m) { const d = m && CV_NPCS.find(q => q.id === m.n); if (!d || !/^cv/.test(m.a || '')) return _naCV.apply(this, arguments);
  const sn = S.npcs && S.npcs[d.id]; if (!sn || sn.dead || sn.downed) return _naCV.apply(this, arguments); if (dist(p.x, p.y, sn.x, sn.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; }
  const say = text => Net.toOne(p.id, { t: 'npc', n: d.id, text }), recusa = () => { say(['Você está marcado, marujo. Volte quando a Capitã esquecer.', 'Com gente marcada eu não negocio.'][Math.floor(Math.random() * 2)]); };
  const paga = amt => { if (!canPay(p, amt)) { say('Custa ' + amt + ' de ouro. Volte quando tiver.'); return false; } return !!debit(estOwner(p), p, amt); };   /* sem imposto: nada vai para o tesouro da Coroa */
  if (m.a === 'cvtalk') { const L = CV_TALK[d.id] || CV_TALK.cv_p; say(L[Math.floor(Math.random() * L.length)]); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'talk', txt: '💬', ms: 1 }); return; }
  if (m.a === 'cvcodigo' && d.id === 'cv_rubra') { say('O Código da Baía: a Guarda de Nae não passa do poste da caveira. Procurado aqui dorme em paz. A feira não paga imposto a rei nenhum. Briga é livre, mas quem bate em quem não reage paga multa, e quem insiste fica marcado. E recém-chegado é sagrado.'); return; }
  if (m.a === 'cvbuy' && d.stock) { if (cvMarked(p)) return recusa(); const k = String(m.item || ''); if (!d.stock.includes(k) || !LOOT[k]) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { say('Sua mochila está cheia.'); return; }
    if (!paga(LOOT[k].price)) return; p.inv[k] = (p.inv[k] || 0) + 1; sendStat(p); say(LOOT[k].icon + ' ' + LOOT[k].name + '. ' + ['Desce redondo.', 'Sem imposto, com gosto.', 'Paga e some, marujo.'][Math.floor(Math.random() * 3)]); return; }
  if (d.id === 'cv_dario') {
    if (cvMarked(p)) return recusa();
    if (m.a === 'cvsell') { let total = 0, n2 = 0; for (const k of Object.keys(p.inv)) { const it = LOOT[k]; if (!it || !(it.price > 0) || CV_KEEP.includes(k) || k === 'tv_adaga' || it.tool || (typeof FOOD !== 'undefined' && FOOD[k])) continue; total += Math.max(1, Math.floor(it.price * CV.feira)) * p.inv[k]; n2 += p.inv[k]; p._cvColher = 1; delete p.inv[k]; }
      if (!n2) { say('Isso aí eu não compro. Traga butim de verdade.'); return; } p.gold = (p.gold || 0) + total; sendStat(p); say('Fechado: ' + n2 + (n2 > 1 ? ' coisas' : ' coisa') + ' por ' + total + ' de ouro, sem imposto e sem perguntas.'); return; }
    if (m.a === 'cvodre') { if (p.hasSkin) { say('Você já tem um odre. Encha na água (F).'); return; } if (!paga(ITEMS.water.price)) return; p.hasSkin = true; p.pots.water = 5; sendStat(p); say('Um odre de couro, cheio. Água doce é mais rara que ouro no mar.'); return; }
    if (m.a === 'cvpot') { const k = m.item === 'lockpick' ? 'lockpick' : 'rope'; if (!LOOT[k]) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { say('Sua mochila está cheia.'); return; } if (!paga(LOOT[k].price)) return; p.inv[k] = (p.inv[k] || 0) + 1; sendStat(p); say(k === 'lockpick' ? 'Uma gazua. Não diga onde comprou.' : 'Corda de cânhamo, das boas.'); return; } }
  if (d.id === 'cv_olho' && m.a === 'cvdado') { if (cvMarked(p)) return recusa(); const now = Date.now(); if (now < (p._cvDado || 0)) { say('Calma! Deixa os dados esfriarem.'); return; } if (!paga(CV.aposta)) return; p._cvDado = now + 2500;
    const r6 = () => 1 + Math.floor(Math.random() * 6), a = r6() + r6(), b2 = r6() + r6(); let txt = 'Você tirou ' + a + ', eu tirei ' + b2 + '. ';
    if (a > b2) { p.gold = (p.gold || 0) + CV.aposta * 2; txt += 'Maldição! Leve as ' + CV.aposta * 2 + ' moedas.'; } else if (a === b2) { p.gold = (p.gold || 0) + CV.aposta; txt += 'Empate: a sua aposta volta.'; } else txt += 'A casa agradece.';
    sendStat(p); say('🎲 ' + txt); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'talk', txt: '🎲', ms: 1 }); return; }
  return _naCV.apply(this, arguments); }; }

/* ---- cliente: aparência e diálogos ---- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  const look = (cls, sk, c1, c2, o) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(o.trim || c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, o.x || {});
  Object.assign(NPC_LOOKS, {
    cv_rubra: look('archer', 'scout~f', '#8a1e1a', '#1a1414', { trim: '#c8a040', x: { armor: 'vest', hairStyle: 'long', hair: tone('#6a1a10'), skin: tone('#c89870'), head: 'none', pirHat: 'tricorn', pirTone: '#1a1210', pirPlume: '#e8e0d0', weapon: 'sword' } }),
    cv_tonho: look('knight', 'iron', '#5a3a22', '#e8dcc0', { x: { armor: 'leather', hair: tone('#1a1010'), beard: tone('#2a1a10'), skin: tone('#a87a58'), head: 'none', pirHat: 'bandana', pirTone: '#8a2a20' } }),
    cv_olho: look('archer', 'scout', '#2a2a3a', '#c8a040', { x: { armor: 'vest', hair: tone('#5a5a5a'), beard: tone('#6a6a6a'), skin: tone('#d8a880'), head: 'none', pirHat: 'tricorn', pirTone: '#2a2420' } }),
    cv_dario: look('archer', 'scout', '#6a4a2a', '#2f6a6a', { x: { armor: 'vest', hair: tone('#2a1a10'), skin: tone('#b88a68'), head: 'none', pirHat: 'bandana', pirTone: '#2f6a6a' } }),
    cv_ze: look('knight', 'iron', '#4a3a2a', '#8a6a3a', { x: { armor: 'leather', hair: tone('#5a5048'), beard: tone('#6a6058'), skin: tone('#b08060'), head: 'none', pirHat: 'bandana', pirTone: '#3a3a3e' } }),
    cv_sombra: look('archer', 'scout', '#1a1a1e', '#3a3a3e', { x: { armor: 'vest', hair: tone('#0e0e10'), skin: tone('#9a7058'), head: 'hood', headTone: tone('#1a1a1e') } }),
    cv_p1: look('knight', 'iron', '#e8dcc0', '#3a2a1a', { x: { armor: 'leather', hair: tone('#3a2416'), beard: tone('#3a2416'), skin: tone('#c89870'), head: 'none', pirHat: 'bandana', pirTone: '#a8302a', weapon: 'sword' } }),
    cv_p2: look('knight', 'iron', '#3a3a4a', '#a8823a', { x: { armor: 'leather', hair: tone('#1a1010'), beard: tone('#1a1010'), skin: tone('#8a6048'), head: 'none', pirHat: 'tricorn', pirTone: '#1a1614' } }),
    cv_p3: look('archer', 'scout~f', '#e8dcc0', '#8a2a20', { x: { armor: 'vest', hairStyle: 'tail', hair: tone('#2a1a10'), skin: tone('#b88a68'), head: 'none', pirHat: 'bandana', pirTone: '#2a4a8a' } }),
    cv_p4: look('archer', 'scout', '#5a6a4a', '#e8dcc0', { x: { armor: 'vest', hair: tone('#8a5a2a'), skin: tone('#e0b896'), head: 'none', pirHat: 'bandana', pirTone: '#c8a040' } }),
    cv_p5: look('knight', 'iron', '#4a2a1a', '#e8dcc0', { x: { armor: 'leather', hair: tone('#0e0a08'), beard: tone('#1a1410'), skin: tone('#7a5038'), head: 'none', pirHat: 'tricorn', pirTone: '#3a2010', weapon: 'sword' } }),
    cv_p6: look('archer', 'scout~f', '#2a2a2a', '#c84a2a', { x: { armor: 'vest', hairStyle: 'braid', hair: tone('#1a1010'), skin: tone('#c89870'), head: 'none', pirHat: 'bandana', pirTone: '#1a1a1a' } }) });
  if (typeof NPC_CLS !== 'undefined') for (const d of CV_NPCS) NPC_CLS[d.kind] = /tonho|p1|p2|p5/.test(d.kind) ? 'knight' : 'archer';
  if (typeof FEM_KINDS !== 'undefined') for (const k of ['cv_rubra', 'cv_p3', 'cv_p6']) FEM_KINDS.add(k); }
if (typeof NPC_DIALOG !== 'undefined') {
  const talk = ['Conversar', { a: 'cvtalk' }], buy = k => [(LOOT[k] ? LOOT[k].icon + ' ' + LOOT[k].name + ' — ' + LOOT[k].price + ' ouro' : k), { a: 'cvbuy', item: k }];
  const piratas = { greet: 'Arr?', opts: [talk] };
  Object.assign(NPC_DIALOG, {
    cv_rubra: { greet: 'Hm. Mais um que o mar trouxe. Fale, e seja breve.', opts: [['📜 O Código da Baía', { a: 'cvcodigo' }], talk] },
    cv_tonho: { greet: 'Barril Furado! Senta, bebe, paga. Nessa ordem.', opts: [buy('grog'), buy('caldeirada'), buy('sardinha'), talk] },
    cv_olho: { greet: 'Sente-se. Os dados estão com fome.', opts: [['🎲 Apostar ' + CV.aposta + ' de ouro nos dados', { a: 'cvdado' }], talk] },
    cv_dario: { greet: 'Feira do Butim! Compro e vendo, sem imposto e sem perguntas.', opts: [['💰 Vender o butim (menos comida e ferramentas)', { a: 'cvsell' }], ['💧 Odre de água — ' + (typeof ITEMS !== 'undefined' && ITEMS.water ? ITEMS.water.price : 12) + ' ouro', { a: 'cvodre' }], ['🪢 Corda — ' + (LOOT.rope ? LOOT.rope.price : '?') + ' ouro', { a: 'cvpot', item: 'rope' }], ['🗝 Gazua — ' + (LOOT.lockpick ? LOOT.lockpick.price : '?') + ' ouro', { a: 'cvpot', item: 'lockpick' }], talk] },
    cv_sombra: { greet: '...Psst. Você não devia estar aqui.', opts: [talk] },
    cv_ze: { greet: 'Ferramentaria do Zé Bigorna! O que vai ser, marujo?', opts: [buy('axe'), buy('pickaxe'), buy('sickle'), buy('enxada'), buy('regador'), buy('vara'), buy('martelo'), buy('escova'), talk] } });
  for (const k of ['cv_p1', 'cv_p2', 'cv_p3', 'cv_p4', 'cv_p5', 'cv_p6']) NPC_DIALOG[k] = piratas; }
