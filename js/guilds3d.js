// ============================================================
//  GUILDAS — fachadas e móveis das plantas aprovadas (28/11)
//  · Escola de Magia do Círculo: pedra cinza-azulada gótica, duas torres de ardósia (a maior com o observatório),
//    janelas em arco com vitrais, gárgulas nas quinas, estátuas de dois magos fundadores no portão, bandeirolas roxas e douradas.
//  · Pavilhão dos Arqueiros: madeira escura, telhado de colmo, galhadas de cervo sobre a porta, estandarte verde.
//  · Móveis novos: estátua de mago, pentagrama no chão, altar de elemento, poleiro de coruja, porta-arcos; alvo de palha no campo.
//  Quadro local (como na vila): a porta fica na frente (z = h), x vai de 0 a w.
// ============================================================
const GD_TORRE = ['#b0303a', '#2f62c0', '#c8961e', '#2f8a55'];   /* Escarlate, Safira, Âmbar, Esmeralda */
const GD3 = { stone: '#7c8696', stone2: '#5e6878', slate: '#2e3442', gold: '#d8b048', purple: '#5a2a8a', glass: ['#7a3ac8', '#2a6ad0', '#d8a028', '#c8303a', '#3aa060'] };
if (typeof styleOf === 'function') { const _soG = styleOf; styleOf = function (b) {
  if (b && b.kind === 'school') return { wall: GD3.stone, roof: GD3.slate, tex: 'brick', roofTex: 'slate', trim: GD3.gold };
  if (b && b.kind === 'archery') return { wall: '#4a3020', roof: '#c8a050', tex: 'oldplank', roofTex: 'thatch', trim: '#2a5a2a' };
  return _soG.apply(this, arguments); }; }
/* um mago de pedra com cajado (a ponta acende à noite) */
function gdWizard(g, x, z, h, night, faceZ) { const st = smat(null, '#a7aeb8', { rough: 0.75 }), dk = smat(null, '#6a7280', { rough: 0.9 }), tip = smat(null, '#b8d8ff', { emissive: '#7ab0ff', ei: night ? 2.2 : 0.4 });
  g.add(wbox(0.55, 0.32, 0.55, x, 0.16, z, dk, 1));
  const body = mk(new THREE.ConeGeometry(0.24, h * 0.62, 10).translate(x, 0.32 + h * 0.31, z), st); g.add(body);
  g.add(mk(new THREE.SphereGeometry(0.11, 10, 8).translate(x, 0.32 + h * 0.66, z), st));
  g.add(mk(new THREE.ConeGeometry(0.15, 0.36, 10).translate(x, 0.32 + h * 0.66 + 0.24, z), st));
  g.add(mk(new THREE.ConeGeometry(0.1, 0.22, 8).translate(x, 0.32 + h * 0.52, z + (faceZ || 1) * 0.12), st));   /* barba */
  g.add(mk(new THREE.CylinderGeometry(0.025, 0.025, h * 0.85, 6).translate(x + 0.2, 0.32 + h * 0.42, z), dk));
  g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).translate(x + 0.2, 0.32 + h * 0.85, z), tip)); }
function gdSchool(b, night) { const o = vBase(b), w = b.w, h = b.h, { H, RH } = bldDims(b), dX = vDX(b);
  const st = smat('stoneblock', '#a4acba', { bump: 0.8 }), st2 = smat('stoneblock', '#77818f', { bump: 0.8 }), sl = smat('slate', GD3.slate, { bump: 0.8 }), gold = smat(null, GD3.gold, { metal: 0.7, rough: 0.35 }), wood = smat('wood', '#3a2416', { bump: 1 }), iron = smat(null, '#1e1e24', { metal: 0.6, rough: 0.5 });
  const glass = GD3.glass.map(c => smat(null, c, { emissive: c, ei: night ? 1.4 : 0.25, rough: 0.2, metal: 0.1 }));
  o.add(wbox(w, H, h, w / 2, H / 2, h / 2, st, 1)); o.add(wbox(w + 0.12, 0.5, h + 0.12, w / 2, 0.25, h / 2, st2, 1));   /* corpo e embasamento */
  for (let f = 1; f < 5; f++) o.add(wbox(w + 0.06, 0.1, h + 0.06, w / 2, f * H / 5, h / 2, st2, 1));   /* cornijas entre os andares */
  vGable(o, w, h, H, RH, sl, 0.35, 'x');   /* telhado íngreme de ardósia */
  vDoorF(o, dX, h, 1.0, 1.75, wood, { arch: true, frame: st2 });
  /* v1.281 janelas: vitrais altos (dois andares) no Grande Salão; nos andares de cima, frestas estreitas de vidro âmbar; contrafortes entre os vãos e ameias no alto */
  let gi = 0; const fl = H / 5, amb = smat(null, '#e8c070', { emissive: '#e0a040', ei: night ? 1.5 : 0.2, rough: 0.2 });
  for (let x = 1.6; x < w - 1.2; x += 2.0) { if (Math.abs(x - dX) < 1.3) continue; vWinF(o, x, fl * 0.55, 0, 'F', 0.6, fl * 1.25, st2, glass[gi++ % 5], { arch: true }); }
  for (let z = 1.6; z < h - 1.0; z += 2.0) { vWinF(o, z, fl * 0.55, 0, 'L', 0.6, fl * 1.25, st2, glass[gi++ % 5], { arch: true }); vWinF(o, z, fl * 0.55, 0, 'R', 0.6, fl * 1.25, st2, glass[gi++ % 5], { arch: true }); }
  for (let f = 2; f < 5; f++) { const y = f * fl + fl * 0.4; for (let x = 1.6; x < w - 1.2; x += 2.0) vWinF(o, x, y, 0, 'F', 0.26, fl * 0.42, st2, amb, { arch: true });
    for (let z = 1.6; z < h - 1.0; z += 2.0) { vWinF(o, z, y, 0, 'L', 0.26, fl * 0.42, st2, amb, { arch: true }); vWinF(o, z, y, 0, 'R', 0.26, fl * 0.42, st2, amb, { arch: true }); } }
  for (let x = 0.6; x < w - 0.2; x += 2.0) { if (Math.abs(x - dX) < 1.0) continue; o.add(wbox(0.34, H * 0.78, 0.4, x, H * 0.39, h + 0.18, st2, 1)); o.add(wbox(0.34, 0.3, 0.26, x, H * 0.78 + 0.1, h + 0.1, st2, 1)); }
  for (let z = 0.6; z < h - 0.2; z += 2.0) for (const sx of [-0.18, w + 0.18]) { o.add(wbox(0.4, H * 0.78, 0.34, sx, H * 0.39, z, st2, 1)); }
  for (let x = 0.3; x < w; x += 0.8) for (const z of [-0.02, h + 0.02]) o.add(wbox(0.42, 0.34, 0.18, x, H + 0.17, z, st2, 1));
  for (let z = 0.3; z < h; z += 0.8) for (const x of [-0.02, w + 0.02]) o.add(wbox(0.18, 0.34, 0.42, x, H + 0.17, z, st2, 1));
  /* rosácea sobre a porta */
  { const r = mk(new THREE.CircleGeometry(0.55, 24), glass[0]); r.position.set(dX, fl * 1.55, h + 0.03); o.add(r); o.add(mk(new THREE.TorusGeometry(0.58, 0.07, 6, 24).translate(dX, fl * 1.55, h + 0.04), st2)); }
  /* v1.281 torres: a do Observatório (a mais alta, cúpula de cobre com a luneta saindo pela fresta), a do Corujal (mais fina, janelas abertas e corujas) e quatro torrinhas nos cantos com as bandeiras das Torres */
  { const tx = w - 2.4, tz = 2.6, r = 1.7, tH = H + 4.4, cu = smat(null, '#5aa08a', { metal: 0.55, rough: 0.45 }), cu2 = smat(null, '#3e7a68', { metal: 0.55, rough: 0.5 });
    o.add(mk(new THREE.CylinderGeometry(r, r * 1.05, tH, 20).translate(tx, tH / 2, tz), st)); o.add(mk(new THREE.CylinderGeometry(r + 0.14, r + 0.14, 0.22, 20).translate(tx, tH, tz), st2));
    o.add(mk(new THREE.SphereGeometry(r * 0.98, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(tx, tH + 0.1, tz), cu)); o.add(mk(new THREE.TorusGeometry(r * 0.98, 0.06, 6, 24).rotateX(Math.PI / 2).translate(tx, tH + 0.12, tz), cu2));
    o.add(wbox(0.5, r * 0.9, 0.12, tx, tH + r * 0.55, tz + r * 0.8, smat(null, '#1e2230', { rough: 0.9 })));   /* a fresta da cúpula */
    { const lu = mk(new THREE.CylinderGeometry(0.16, 0.22, 2.2, 10), gold); lu.rotation.x = 0.95; lu.position.set(tx, tH + r * 0.9, tz + r * 0.75); o.add(lu); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; for (const wy of [tH - 1.3, tH - 3.4]) { const wn = mk(new THREE.BoxGeometry(0.3, 0.7, 0.06), glass[k % 5]); wn.position.set(tx + Math.cos(a) * (r + 0.02), wy, tz + Math.sin(a) * (r + 0.02)); wn.rotation.y = Math.PI / 2 - a; o.add(wn); } } }
  { const tx = 2.0, tz = h - 2.0, r = 1.0, tH = H + 3.0, dk = smat(null, '#14161e', { rough: 1 }), ow = smat(null, '#c8c0b0', { rough: 0.9 }), ey = smat(null, '#ffc020', { emissive: '#ffa000', ei: night ? 1.6 : 0.5 });
    o.add(mk(new THREE.CylinderGeometry(r, r * 1.05, tH, 16).translate(tx, tH / 2, tz), st2)); o.add(mk(new THREE.ConeGeometry(r * 1.3, r * 3.0, 16).translate(tx, tH + r * 1.5, tz), sl)); o.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6).translate(tx, tH + r * 3.0 + 0.3, tz), gold));
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, x = tx + Math.cos(a) * (r + 0.02), z = tz + Math.sin(a) * (r + 0.02); const wn = mk(new THREE.BoxGeometry(0.42, 0.62, 0.06), dk); wn.position.set(x, tH - 0.9, z); wn.rotation.y = Math.PI / 2 - a; o.add(wn);
      if (k % 2 === 0) { const ox = tx + Math.cos(a) * (r + 0.12), oz = tz + Math.sin(a) * (r + 0.12); o.add(mk(new THREE.SphereGeometry(0.13, 8, 6).translate(ox, tH - 1.05, oz), ow)); o.add(mk(new THREE.SphereGeometry(0.09, 8, 6).translate(ox, tH - 0.88, oz), ow)); o.add(mk(new THREE.SphereGeometry(0.025, 5, 4).translate(ox + Math.cos(a) * 0.08, tH - 0.87, oz + Math.sin(a) * 0.08), ey)); } } }
  [[0.45, 0.45, 0], [w - 0.45, h - 0.45, 1], [w - 0.45, 0.45, 2], [0.45, h - 0.45, 3]].forEach(([tx, tz, c]) => { if (c === 3) return; const r = 0.5, tH = H + 1.3, fc = smat('cloth', GD_TORRE[c], { bump: 0.3 });
    o.add(mk(new THREE.CylinderGeometry(r, r * 1.04, tH, 12).translate(tx, tH / 2, tz), st2)); o.add(mk(new THREE.ConeGeometry(r * 1.3, r * 2.8, 12).translate(tx, tH + r * 1.4, tz), sl)); o.add(mk(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6).translate(tx, tH + r * 2.8 + 0.45, tz), gold)); o.add(wbox(0.6, 0.34, 0.03, tx + 0.32, tH + r * 2.8 + 0.72, tz, fc)); });
  { const fc = smat('cloth', GD_TORRE[3], { bump: 0.3 }), tx = 2.0, tz = h - 2.0, top = H + 3.0 + 3.0 + 0.6; o.add(wbox(0.6, 0.34, 0.03, tx + 0.32, top, tz, fc)); }   /* a bandeira Esmeralda sobe no Corujal */
  /* gárgulas nas quinas do telhado */
  for (const [gx, gz, s] of [[0.1, 0.1, -1], [w - 0.1, 0.1, 1], [0.1, h - 0.1, -1], [w - 0.1, h - 0.1, 1]]) { const gg = grp(); gg.add(mk(new THREE.BoxGeometry(0.3, 0.22, 0.42), st2)); gg.add(mk(new THREE.SphereGeometry(0.12, 8, 6).translate(0, 0.12, 0.22), st2)); gg.add(mk(new THREE.BoxGeometry(0.5, 0.04, 0.2).translate(0, 0.14, -0.05), st2)); gg.position.set(gx, H + 0.12, gz); gg.rotation.y = s * 0.4; o.add(gg); }
  /* estátuas dos fundadores guardando o portão e bandeirolas */
  gdWizard(o, dX - 1.45, h + 0.55, 1.5, night, 1); gdWizard(o, dX + 1.45, h + 0.55, 1.5, night, 1);
  const pur = smat('cloth', GD3.purple, { bump: 0.3 }); for (const x of [dX - 2.6, dX + 2.6]) if (x > 0.5 && x < w - 0.5) { o.add(wbox(0.55, 1.6, 0.04, x, fl * 2.6, h + 0.06, pur)); o.add(wbox(0.6, 0.06, 0.06, x, fl * 2.6 + 0.82, h + 0.07, gold)); o.add(mk(new THREE.OctahedronGeometry(0.14).translate(x, fl * 2.6 + 0.2, h + 0.1), gold)); }
  if (night) for (const x of [dX - 0.75, dX + 0.75]) o.add(mk(new THREE.SphereGeometry(0.08, 8, 6).translate(x, 1.5, h + 0.2), smat(null, '#ffd08a', { emissive: '#ffb050', ei: 2 })));
  return o; }
function gdArchery(b, night) { const o = vBase(b), w = b.w, h = b.h, { H, RH } = bldDims(b), dX = vDX(b);
  const pl = smat('oldplank', '#4a3020', { bump: 1 }), dk = smat('wood', '#2e1c10', { bump: 1 }), th = smat('thatch', '#c8a050', { bump: 0.9 }), green = smat('cloth', '#2a5a2a', { bump: 0.3 }), bone = smat(null, '#e8dcc0', { rough: 0.8 }), gl = vG(night);
  o.add(wbox(w, H, h, w / 2, H / 2, h / 2, pl, 1)); for (const x of [0.12, w - 0.12]) for (const z of [0.12, h - 0.12]) o.add(wbox(0.24, H + 0.05, 0.24, x, H / 2, z, dk, 1));
  vGable(o, w, h, H, RH, th, 0.55, 'x');   /* colmo com beiral largo */
  o.add(wbox(w, 0.1, 1.1, w / 2, H - 0.1, h + 0.5, th, 1)); for (const x of [0.4, w - 0.4]) o.add(wbox(0.16, H - 0.1, 0.16, x, (H - 0.1) / 2, h + 1.0, dk, 1));   /* varanda aberta para o campo */
  vDoorF(o, dX, h, 0.85, 1.35, dk, {});
  for (const x of [1.2, w - 1.2]) if (Math.abs(x - dX) > 0.9) vWinF(o, x, 1.2, 0, 'F', 0.6, 0.45, dk, gl, {});
  /* galhada de cervo sobre a porta */
  for (const s of [-1, 1]) { const a = mk(new THREE.CylinderGeometry(0.025, 0.035, 0.6, 6).rotateZ(s * 0.6).translate(dX + s * 0.18, 1.85, h + 0.06), bone); o.add(a); for (let k = 0; k < 2; k++) o.add(mk(new THREE.CylinderGeometry(0.018, 0.025, 0.25, 5).rotateZ(-s * 0.4).translate(dX + s * (0.22 + k * 0.1), 1.95 + k * 0.1, h + 0.06), bone)); }
  o.add(mk(new THREE.SphereGeometry(0.1, 8, 6).translate(dX, 1.72, h + 0.08), bone));
  /* estandarte verde com o arco cruzado */
  const sx = w - 0.7; o.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6).translate(sx, 1.3, h + 1.2), dk)); o.add(wbox(0.6, 0.85, 0.03, sx + 0.32, 2.2, h + 1.2, green));
  o.add(mk(new THREE.TorusGeometry(0.2, 0.02, 4, 12, Math.PI).rotateZ(Math.PI / 2).translate(sx + 0.32, 2.2, h + 1.22), bone));
  return o; }
if (typeof mBuilding === 'function') { const _mbG = mBuilding; mBuilding = function (b, night) { if (b && (b.kind === 'school' || b.kind === 'archery')) { try { return b.kind === 'school' ? gdSchool(b, night) : gdArchery(b, night); } catch (e) { console.warn('guilds3d', e); } } return _mbG.apply(this, arguments); }; }

/* ---- móveis novos ---- */
const GFURN = {
  wstatue(g) { gdWizard(g, 0, 0, 1.25, false, 1); },
  pentag(g, f) { const c = smat(null, '#7ad0ff', { emissive: '#4ab0ff', ei: 1.4, transparent: true, opacity: 0.85 }); const r = mk(new THREE.RingGeometry(0.34, 0.4, 24).rotateX(-Math.PI / 2).translate(0, 0.085, 0), c); g.add(r);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + ((f.i + f.j) % 2) * 0.3, a2 = a + Math.PI * 4 / 5, p = new THREE.Vector3(Math.cos(a) * 0.36, 0.087, Math.sin(a) * 0.36), q = new THREE.Vector3(Math.cos(a2) * 0.36, 0.087, Math.sin(a2) * 0.36), L = p.distanceTo(q); const ln = mk(new THREE.BoxGeometry(L, 0.006, 0.025), c); ln.position.copy(p.clone().add(q).multiplyScalar(0.5)); ln.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); g.add(ln); } },
  elemaltar(g, f) { const C = ['#ff5a2a', '#e8f4ff', '#5ab040', '#ffd860', '#3a8aff'][(f.i * 3 + f.j * 5) % 5], st = smat('brick', '#8a92a0', { bump: 0.5 }); g.add(wbox(0.42, 0.55, 0.42, 0, 0.275, 0, st, 1)); g.add(wbox(0.5, 0.06, 0.5, 0, 0.58, 0, st, 1));
    g.add(mk(new THREE.OctahedronGeometry(0.13).translate(0, 0.78, 0), smat(null, C, { emissive: C, ei: 1.6, rough: 0.2 }))); },
  owlperch(g, f) { const wd = smat('wood', '#5a3a20', { bump: 1 }), fe = smat(null, ['#7a5a3a', '#c8c0b0', '#3a3028'][(f.i + f.j) % 3], { rough: 0.9 }), ey = smat(null, '#ffc020', { emissive: '#ffa000', ei: 0.6 });
    g.add(mk(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6).translate(0, 0.45, 0), wd)); g.add(wbox(0.4, 0.04, 0.05, 0, 0.9, 0, wd));
    g.add(mk(new THREE.SphereGeometry(0.11, 10, 8).translate(0.08, 1.02, 0), fe)); g.add(mk(new THREE.SphereGeometry(0.08, 10, 8).translate(0.08, 1.16, 0.02), fe));
    for (const s of [-1, 1]) g.add(mk(new THREE.SphereGeometry(0.022, 6, 5).translate(0.08 + s * 0.035, 1.17, 0.09), ey)); },
  /* ---- v1.281: móveis da Escola repaginada (quadro local: x ao longo da fachada, z para a porta; a porta da Escola fica a leste) ---- */
  ttable(g, f) { const wd = smat('wood', '#5a3a22', { bump: 1 }), cl = smat('cloth', GD_TORRE[f.c | 0], { bump: 0.3 }), gd = smat(null, GD3.gold, { metal: 0.7, rough: 0.35 }), wh = smat(null, '#efe6d2', { rough: 0.6 });
    g.add(wbox(0.62, 0.06, 1.0, 0, 0.5, 0, wd)); for (const sx of [-0.24, 0.24]) g.add(wbox(0.06, 0.48, 0.14, sx, 0.24, (f.j % 2 ? 0.3 : -0.3), wd)); g.add(wbox(0.3, 0.012, 1.0, 0, 0.536, 0, cl));
    for (const [x, z] of [[-0.2, -0.28], [0.2, 0.22]]) g.add(mk(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 10).translate(x, 0.54, z), wh));
    if ((f.i + f.j) % 2 === 0) { g.add(mk(new THREE.CylinderGeometry(0.035, 0.05, 0.03, 8).translate(0, 0.555, 0), gd)); g.add(mk(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6).translate(0, 0.65, 0), wh)); g.add(mk(new THREE.SphereGeometry(0.025, 6, 5).translate(0, 0.75, 0), smat(null, '#ffd890', { emissive: '#ffb040', ei: 2 }))); }
    else g.add(mk(new THREE.CylinderGeometry(0.03, 0.022, 0.09, 8).translate(0.2, 0.585, -0.3), gd)); },
  bookcase(g, f) { const dk = smat('wood', '#4a3020', { bump: 1 }), bk = ['#7a2a2a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a', '#2a5a5a'];
    g.add(wbox(0.5, 1.5, 0.96, 0, 0.75, 0, dk)); for (const sx of [-1, 1]) for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) g.add(wbox(0.05, 0.25, 0.12, sx * 0.25, 0.2 + r * 0.35, -0.36 + k * 0.145, smat(null, bk[(k * 2 + r * 3 + f.i + f.j) % 6], { rough: 0.8 }))); g.add(wbox(0.56, 0.06, 1.0, 0, 1.53, 0, dk)); },
  starmap(g, f) { const cl = smat(null, '#1a2450', { rough: 0.7 }), gd = smat(null, '#ffe08a', { emissive: '#ffc040', ei: 1.0 }); g.add(wbox(1.0, 0.16, 1.0, 0, 0.08, 0, cl)); const n = (f.i * 7 + f.j * 11) % 5;
    for (let k = 0; k < 4; k++) { const a = (k * 2.4 + n) % 6.28, r = 0.15 + ((k * 3 + n) % 4) * 0.08; g.add(mk(new THREE.SphereGeometry(0.022 + (k % 2) * 0.012, 6, 5).translate(Math.cos(a) * r, 0.165, Math.sin(a) * r), gd)); }
    if (n === 0) g.add(mk(new THREE.RingGeometry(0.3, 0.32, 20).rotateX(-Math.PI / 2).translate(0, 0.166, 0), gd)); },
  tbench(g) { const wd = smat('wood', '#5a3a22', { bump: 1 }); g.add(wbox(0.3, 0.05, 1.0, 0, 0.3, 0, wd)); for (const sz of [-0.36, 0.36]) g.add(wbox(0.24, 0.28, 0.06, 0, 0.14, sz, wd)); },   /* banco comprido sem encosto, ao longo da mesa */
  fcandles(g, f) { const wax = smat(null, '#f4ecd8', { rough: 0.6 }), fl = smat(null, '#ffe0a0', { emissive: '#ffb040', ei: 2.4 }); const h0 = ((f.i * 7 + f.j * 13) % 5) * 0.05;
    for (const [x, z, y] of [[-0.3, -0.2, 1.5], [0.25, -0.3, 1.72], [0, 0.1, 1.6], [0.32, 0.3, 1.46], [-0.28, 0.34, 1.78]]) { g.add(mk(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6).translate(x, y + h0, z), wax)); g.add(mk(new THREE.SphereGeometry(0.03, 6, 5).translate(x, y + h0 + 0.11, z), fl)); } },
  hourglass(g, f) { const C = GD_TORRE[f.c | 0], st = smat('brick', '#8a92a0', { bump: 0.5 }), gd = smat(null, GD3.gold, { metal: 0.7, rough: 0.35 }), gl = smat(null, '#d8ecf4', { transparent: true, opacity: 0.45, rough: 0.1 }), gem = smat(null, C, { emissive: C, ei: 1.1, rough: 0.25 });
    g.add(wbox(0.5, 0.3, 0.5, 0, 0.15, 0, st, 1)); for (const y of [0.33, 1.27]) g.add(mk(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12).translate(0, y, 0), gd)); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; g.add(mk(new THREE.CylinderGeometry(0.014, 0.014, 0.92, 5).translate(Math.cos(a) * 0.18, 0.8, Math.sin(a) * 0.18), gd)); }
    g.add(mk(new THREE.ConeGeometry(0.15, 0.44, 12).rotateX(Math.PI).translate(0, 1.03, 0), gl)); g.add(mk(new THREE.ConeGeometry(0.15, 0.44, 12).translate(0, 0.57, 0), gl));
    g.add(mk(new THREE.ConeGeometry(0.11, 0.3, 10).translate(0, 0.5, 0), gem)); g.add(mk(new THREE.ConeGeometry(0.07, 0.16, 10).rotateX(Math.PI).translate(0, 0.9, 0), gem)); },
  lousa(g) { const fr = smat('wood', '#4a2e1a', { bump: 1 }), bd = smat(null, '#24342c', { rough: 0.95 }), ch = smat(null, '#e8e8e0', { rough: 1 });
    g.add(wbox(0.96, 0.66, 0.04, 0, 1.0, -0.46, fr)); g.add(wbox(0.86, 0.56, 0.02, 0, 1.0, -0.435, bd)); for (const [x, y, w2] of [[-0.2, 1.14, 0.3], [0.1, 1.04, 0.4], [-0.1, 0.94, 0.5], [0.15, 0.84, 0.25]]) g.add(wbox(w2, 0.02, 0.006, x, y, -0.42, ch)); },
  magetgt(g) { const wd = smat('wood', '#5a3a20', { bump: 1 }), st = smat('thatch', '#d8b868', { bump: 0.8 }), ru = smat(null, '#7ad0ff', { emissive: '#4ab0ff', ei: 1.2 });
    g.add(mk(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 6).translate(0, 0.65, 0), wd)); g.add(wbox(0.7, 0.06, 0.06, 0, 1.0, 0, wd)); g.add(mk(new THREE.CylinderGeometry(0.2, 0.16, 0.6, 10).translate(0, 0.8, 0), st)); g.add(mk(new THREE.SphereGeometry(0.14, 10, 8).translate(0, 1.24, 0), st));
    g.add(mk(new THREE.TorusGeometry(0.1, 0.018, 5, 14).translate(0, 0.85, 0.2), ru)); g.add(wbox(0.4, 0.08, 0.4, 0, 0.04, 0, wd)); },
  duelrun(g, f) { const cl = smat('cloth', '#3a1f5e', { bump: 0.3 }), gd = smat(null, GD3.gold, { metal: 0.6, rough: 0.4 }), ru = smat(null, '#b48ae6', { emissive: '#8a5ad0', ei: 0.9 });
    g.add(wbox(1.0, 0.16, 1.0, 0, 0.08, 0, cl)); g.add(wbox(0.03, 0.012, 1.0, 0, 0.166, 0, gd)); for (const sz of [-0.47, 0.47]) g.add(wbox(1.0, 0.014, 0.05, 0, 0.167, sz, gd)); if ((f.i + f.j) % 2 === 0) g.add(mk(new THREE.RingGeometry(0.16, 0.2, 5).rotateX(-Math.PI / 2).translate(0.2, 0.17, 0), ru)); else g.add(mk(new THREE.RingGeometry(0.12, 0.16, 16).rotateX(-Math.PI / 2).translate(-0.2, 0.17, 0), ru)); },
  placar(g) { const fr = smat(null, GD3.gold, { metal: 0.7, rough: 0.35 }), bd = smat(null, '#241a2e', { rough: 0.9 });
    g.add(wbox(0.04, 0.8, 0.96, -0.46, 1.0, 0, fr)); g.add(wbox(0.02, 0.7, 0.86, -0.435, 1.0, 0, bd)); GD_TORRE.forEach((C, k) => g.add(wbox(0.012, 0.16 + ((k * 3) % 4) * 0.1, 0.12, -0.42, 0.72 + (0.16 + ((k * 3) % 4) * 0.1) / 2, -0.3 + k * 0.2, smat(null, C, { emissive: C, ei: 0.7 })))); },
  chainshelf(g, f) { const dk = smat('wood', '#2a1c16', { bump: 1 }), fe = smat(null, '#3a3632', { metal: 0.8, rough: 0.45 }), bk = ['#5a1a1a', '#1a2a4a', '#2a3a1a', '#4a2a4a'];
    g.add(wbox(0.9, 1.5, 0.4, 0, 0.75, 0, dk)); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) g.add(wbox(0.1, 0.24, 0.06, -0.33 + k * 0.13, 0.2 + r * 0.36, 0.2, smat(null, bk[(k + r + f.i) % 4], { rough: 0.8 })));
    for (const s2 of [-1, 1]) { const c = mk(new THREE.BoxGeometry(1.3, 0.03, 0.03), fe); c.position.set(0, 0.75, 0.25); c.rotation.z = s2 * 0.9; g.add(c); } g.add(mk(new THREE.BoxGeometry(0.12, 0.14, 0.05).translate(0, 0.75, 0.27), fe)); },
  lectern(g) { const wd = smat('wood', '#3a2416', { bump: 1 }), pg = smat(null, '#f0e6c8', { emissive: '#b48ae6', ei: 0.5, rough: 0.7 });
    g.add(wbox(0.36, 0.06, 0.36, 0, 0.03, 0, wd)); g.add(mk(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 8).translate(0, 0.5, 0), wd)); const t = mk(new THREE.BoxGeometry(0.5, 0.04, 0.36), wd); t.position.set(0, 0.98, 0); t.rotation.x = 0.35; g.add(t); const p = mk(new THREE.BoxGeometry(0.42, 0.03, 0.28), pg); p.position.set(0, 1.01, 0.01); p.rotation.x = 0.35; g.add(p); },
  canopy(g, f) { const C = GD_TORRE[f.c | 0], wd = smat('wood', '#4a2e1a', { bump: 1 }), cl = smat('cloth', C, { bump: 0.3 }), wh = smat('cloth', '#efe6d2', { bump: 0.3 });
    g.add(wbox(0.8, 0.26, 1.0, 0, 0.13, 0, wd)); g.add(wbox(0.74, 0.1, 0.94, 0, 0.3, 0, wh)); g.add(wbox(0.74, 0.04, 0.6, 0, 0.36, 0.16, cl)); g.add(wbox(0.5, 0.08, 0.2, 0, 0.38, -0.34, wh));
    for (const sx of [-0.38, 0.38]) for (const sz of [-0.48, 0.48]) g.add(wbox(0.05, 1.45, 0.05, sx, 0.725, sz, wd)); g.add(wbox(0.86, 0.05, 1.06, 0, 1.46, 0, cl)); for (const sx of [-0.41, 0.41]) g.add(wbox(0.02, 0.3, 1.02, sx, 1.3, 0, cl)); g.add(wbox(0.8, 0.9, 0.02, 0, 0.98, -0.5, cl)); },
  bowrack(g) { const wd = smat('wood', '#5a3a20', { bump: 1 }), bw = smat('wood', '#8a5a2a', { bump: 0.6 }); g.add(wbox(0.8, 0.06, 0.12, 0, 0.35, -0.38, wd)); g.add(wbox(0.8, 0.06, 0.12, 0, 1.15, -0.38, wd)); for (const s of [-1, 1]) g.add(wbox(0.06, 1.3, 0.1, s * 0.38, 0.65, -0.4, wd));
    for (let k = 0; k < 3; k++) g.add(mk(new THREE.TorusGeometry(0.42, 0.018, 4, 16, Math.PI * 0.85).rotateZ(Math.PI / 2 + 0.23).translate(-0.24 + k * 0.24, 0.75, -0.32), bw)); }
};
if (typeof furnX === 'function') { Nae.gancho('furnX', 'guilds3d.furnX', function (next, g, f, C) { const B = GFURN[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 11200); }
/* alvo de palha no tripé, com flechas cravadas */
function mArchTarget() { const g = grp(), wd = smat('wood', '#5a3a20', { bump: 1 }), st = smat('thatch', '#d8b868', { bump: 0.8 }), red = smat(null, '#c8302a'), wh = smat(null, '#f0e8d8'), gd = smat(null, '#e8b830');
  for (const [x, z, r] of [[-0.25, 0.1, 0.2], [0.25, 0.1, -0.2], [0, -0.2, 0]]) { const l = mk(new THREE.CylinderGeometry(0.025, 0.03, 1.2, 6).translate(0, 0.6, 0), wd); l.position.set(x, 0, z); l.rotation.z = r; l.rotation.x = z > 0 ? -0.15 : 0.25; g.add(l); }
  g.add(mk(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 20).rotateX(Math.PI / 2).translate(0, 0.9, 0.05), st));
  for (const [r, m] of [[0.34, wh], [0.26, red], [0.17, wh], [0.09, gd]]) g.add(mk(new THREE.CircleGeometry(r, 20).translate(0, 0.9, 0.135), m));
  for (const [x, y] of [[0.06, 0.95], [-0.12, 0.82], [0.15, 0.78]]) g.add(mk(new THREE.CylinderGeometry(0.008, 0.008, 0.32, 4).rotateX(Math.PI / 2 - 0.2).translate(x, y, 0.28), wd));
  return g; }
if (typeof NATURE !== 'undefined') NATURE.archtarget = [mArchTarget, 1.0];

/* muralha grossa (28/11): as casas de dentro (wdir 9) são o chão do caminho de ronda, sem ameias nem sapata */
if (typeof mWall === 'function') { const _mwG = mWall; mWall = function (v, low, ivy, od, ends) { if (od === 9 && !low) { const o = grp(), H = WALL_H, capM = smat('stoneblock', '#b0a998', { bump: 1 }); o.add(gwall(1, H - 0.08, 1, 0, (H - 0.08) / 2, 0, 'brick', '#a29c90', H, v, 1, 1.4)); o.add(wbox(1, 0.08, 1, 0, H - 0.04, 0, capM, 1)); return o; } return _mwG.apply(this, arguments); }; }

/* vila romana (lista 16): casas de reboco ocre em fileira, telhados de telha baixos e contínuos, pórtico de colunas para o pátio */
function gdRoman(b, night) { const o = vBase(b), w = b.w, h = b.h, { H, RH } = bldDims(b), dX = vDX(b);
  const ocre = smat('plaster', '#e2c08a', { bump: 0.4 }), ver = smat(null, '#9a3a2a', { rough: 0.8 }), telha = smat('slate', '#b4532e', { bump: 0.7 }), col = smat(null, '#efe8da', { rough: 0.6 }), wood = smat('wood', '#5a3420', { bump: 1 }), gl = vG(night);
  o.add(wbox(w, H, h, w / 2, H / 2, h / 2, ocre, 1)); o.add(wbox(w + 0.02, 0.45, h + 0.02, w / 2, 0.225, h / 2, ver, 1));
  vGable(o, w, h, H, RH, telha, 0.25, 'x');   /* a cumeeira corre ao longo da fileira: as casas vizinhas formam um telhado só */
  vDoorF(o, dX, h, 0.8, 1.35, wood, {});
  for (let x = 0.7; x < w - 0.4; x += 1.4) if (Math.abs(x - dX) > 1.4) { vWinF(o, x, 1.25, 0, 'F', 0.4, 0.42, wood, gl, {}); }
  for (const s of [-1, 1]) { const x = dX + s * 0.95; o.add(mk(new THREE.CylinderGeometry(0.09, 0.1, H * 0.82, 10).translate(x, H * 0.41, h + 0.55), col)); o.add(wbox(0.26, 0.08, 0.26, x, H * 0.84, h + 0.55, col)); o.add(wbox(0.26, 0.08, 0.26, x, 0.04, h + 0.55, col)); }
  { const r = wbox(2.6, 0.08, 0.8, dX, H * 0.86 + 0.1, h + 0.42, telha, 1); r.rotation.x = 0.22; o.add(r); }   /* telhadinho do pórtico */
  return o; }
if (typeof VILA_3D !== 'undefined') VILA_3D.rom = gdRoman;
if (typeof VILA_STYLE !== 'undefined') VILA_STYLE.rom = { wall: '#e2c08a', roof: '#b4532e', tex: 'plaster', roofTex: 'slate', trim: '#9a3a2a' };
/* Ronco do Dragão no lote grande (lista 16): a fachada comprida ganha empena saliente sobre a porta (com a janela redonda grande), águas-furtadas e chaminé de pedra */
if (typeof mBuilding === 'function') { const _mbT = mBuilding; mBuilding = function (b, night) { const o = _mbT.apply(this, arguments);
  try { if (b && b.kind === 'tavern' && b.w >= 11) { const w = b.w, h = b.h, { H, RH } = bldDims(b), dX = doorCol(b) + 0.5, roofM = smat('slate', '#4a3a30', { bump: 0.9 }), plank = smat('oldplank', '#6e4a2e', { bump: 1.2 }), wood = smat('wood', '#3a2618', { bump: 1.2 }), stone = smat('stoneblock', '#8a8274', { bump: 1.6 });
      const gw = 4.6, gd = 2.6, gRH = RH * 0.85, sub = grp(); vGable(sub, gw, gd, 0, gRH, roofM, 0.22, 'z'); sub.position.set(dX - gw / 2, H, h - gd + 0.45); o.add(sub);
      const tri = new THREE.Shape(); tri.moveTo(-gw / 2, 0); tri.lineTo(gw / 2, 0); tri.lineTo(0, gRH); tri.closePath(); o.add(mk(new THREE.ShapeGeometry(tri).translate(dX, H, h + 0.46), plank));
      o.add(wbox(gw + 0.1, 0.12, 0.12, dX, H, h + 0.47, wood, 1)); const rw = roundWin(Math.min(0.62, gRH * 0.38), night, true); rw.position.set(dX, H + gRH * 0.4, h + 0.5); o.add(rw);
      for (const x of [1.7, w - 1.7]) { if (Math.abs(x - dX) < gw / 2 + 0.8) continue; const z = h - 1.0, base = H + RH * (1.0 / (h / 2)) - 0.1, dm = grp(); dm.add(wbox(1.0, 0.8, 0.9, 0.5, 0.4, 0.45, plank, 1)); vGable(dm, 1.0, 0.9, 0.8, 0.5, roofM, 0.12, 'z'); const r2 = roundWin(0.24, night, false); r2.position.set(0.5, 0.42, 0.92); dm.add(r2); dm.position.set(x - 0.5, base, z - 0.45); o.add(dm); }
      o.add(wbox(0.7, RH + 1.4, 0.7, w - 0.9, H + (RH + 1.4) / 2 - 0.2, h * 0.32, stone, 1)); o.add(wbox(0.86, 0.14, 0.86, w - 0.9, H + RH + 1.2, h * 0.32, stone, 1));
      if (night) o.add(mk(new THREE.SphereGeometry(0.12, 8, 6).translate(w - 0.9, H + RH + 1.4, h * 0.32), smat(null, '#ff9040', { emissive: '#ff6a20', ei: 1.4 }))); } } catch (e) { console.warn('taverna', e); }
  return o; }; }
/* ---- Quartel da Guarda e Cadeia de Nae (Prancheta 30/11): um prédio só, de dois blocos encostados, com cara de fortaleza.
   Pedra escura com base em talude, topo plano com ameias, seteiras, cunhais de pedra clara; o Quartel mais alto, com a torre de vigia e o estandarte;
   a Cadeia mais baixa, com janelas gradeadas e porta reforçada de ferro ---- */
function gdFort(b, night) { const o = vBase(b), w = b.w, h = b.h, { H } = bldDims(b), dX = vDX(b), jail = b.kind === 'jail';
  const st = smat('stoneblock', '#6e6a62', { bump: 1.3 }), st2 = smat('stoneblock', '#8e887c', { bump: 1.1 }), base = smat('stoneblock', '#4c4842', { bump: 1.5 }), lead = smat(null, '#3a3a3e', { rough: 0.7 }), iron = smat(null, '#1e1c1c', { metal: 0.6, rough: 0.5 }), wood = smat('wood', '#3a2618', { bump: 1 }), slit = smat(null, '#141210', { rough: 1 }), red = smat('cloth', '#8a2a24', { bump: 0.3 }), gold = smat(null, '#c8a040', { metal: 0.7, rough: 0.35 }), gl = vG(night);
  o.add(wbox(w, H, h, w / 2, H / 2, h / 2, st, 1)); o.add(wbox(w + 0.22, 0.7, h + 0.22, w / 2, 0.35, h / 2, base, 1)); o.add(wbox(w + 0.08, 0.12, h + 0.08, w / 2, H * 0.55, h / 2, st2, 1));   /* talude e cordão */
  for (const x of [0.15, w - 0.15]) for (const z of [0.15, h - 0.15]) o.add(wbox(0.34, H + 0.1, 0.34, x, (H + 0.1) / 2, z, st2, 1));   /* cunhais */
  o.add(wbox(w, 0.08, h, w / 2, H + 0.02, h / 2, lead, 1)); o.add(wbox(w + 0.12, 0.22, h + 0.12, w / 2, H + 0.11, h / 2, st2, 1));   /* topo plano e parapeito */
  const merl = (x, z) => o.add(wbox(0.3, 0.32, 0.3, x, H + 0.38, z, st, 1)); for (let x = 0.2; x <= w - 0.15; x += 0.62) { merl(x, 0.06); merl(x, h - 0.06); } for (let z = 0.8; z <= h - 0.6; z += 0.62) { merl(0.06, z); merl(w - 0.06, z); }   /* ameias */
  for (let x = 0.7; x < w - 0.4; x += 1.2) if (Math.abs(x - dX) > 0.9) { if (jail) vWinF(o, x, H * 0.62, 0, 'F', 0.34, 0.4, st2, gl, { bars: iron }); else o.add(wbox(0.1, 0.55, 0.04, x, H * 0.7, h + 0.02, slit)); }
  for (let z = 0.9; z < h - 0.5; z += 1.3) for (const sd of ['L', 'R']) { if (jail) vWinF(o, z, H * 0.62, 0, sd, 0.3, 0.36, st2, gl, { bars: iron }); else { const x = sd === 'L' ? -0.02 : w + 0.02; o.add(wbox(0.04, 0.55, 0.1, x, H * 0.7, z, slit)); } }   /* seteiras e grades */
  vDoorF(o, dX, h, jail ? 0.8 : 1.0, jail ? 1.2 : 1.45, wood, { arch: !jail, frame: st2 }); for (const y of [0.35, 0.75, 1.1]) o.add(wbox(jail ? 0.82 : 1.0, 0.05, 0.03, dX, y, h + 0.07, iron));   /* porta com ferragens */
  if (jail) { for (let k = -2; k <= 2; k++) o.add(wbox(0.04, 1.2, 0.04, dX + k * 0.17, 0.6, h + 0.1, iron)); }   /* grade de ferro na frente da porta da cadeia */
  else { const bn = new THREE.Group(); bn.add(mk(new THREE.BoxGeometry(0.75, 1.1, 0.03).translate(0, -0.55, 0), red)); bn.add(mk(new THREE.BoxGeometry(0.85, 0.05, 0.05), gold)); bn.add(mk(new THREE.BoxGeometry(0.22, 0.32, 0.04).translate(0, -0.5, 0.01), gold)); bn.position.set(dX, H * 0.98, h + 0.06); o.add(bn);   /* estandarte da Guarda sobre a porta */
    const tx = 1.0, tz = 1.0, TH = H + 2.0; o.add(wbox(1.7, TH, 1.7, tx, TH / 2, tz, st, 1)); o.add(wbox(1.84, 0.2, 1.84, tx, TH + 0.1, tz, st2, 1)); for (const [ax, az] of [[-0.7, -0.7], [0, -0.7], [0.7, -0.7], [-0.7, 0.7], [0, 0.7], [0.7, 0.7], [-0.7, 0], [0.7, 0]]) o.add(wbox(0.3, 0.32, 0.3, tx + ax, TH + 0.36, tz + az, st, 1));   /* torre de vigia */
    for (const y of [H + 0.6, H + 1.4]) o.add(wbox(0.1, 0.45, 0.04, tx, y, tz + 0.87, slit)); const fl = new THREE.Group(); fl.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6).translate(0, 0.7, 0), iron)); fl.add(mk(new THREE.BoxGeometry(0.7, 0.42, 0.02).translate(0.36, 1.15, 0), red)); fl.position.set(tx, TH + 0.2, tz); o.add(fl);
    for (const sx of [-1, 1]) o.add(mk(new THREE.SphereGeometry(0.07, 8, 6).translate(dX + sx * 0.75, H * 0.6, h + 0.12), smat(null, '#ffc070', { emissive: '#ffa040', ei: night ? 2 : 0.3 }))); }   /* lampiões da entrada */
  return o; }
if (typeof mBuilding === 'function') { const _mbF = mBuilding; mBuilding = function (b, night) { if (b && (b.kind === 'barracks' || b.kind === 'jail') && typeof vBase === 'function') { try { return gdFort(b, night); } catch (e) { console.warn('fortaleza', e); } } return _mbF.apply(this, arguments); }; }
