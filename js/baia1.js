// ============================================================
//  BAÍA DA CAVEIRA REPAGINADA — etapa 1: palafitas e deque (lista 41, 15/12; respostas na memória lista41)
//  Coisas que se mexem, feitas como em js/palafitas.js: cada uma tem algumas poses prontas (desenhos 3D guardados) e a pose
//  muda com o tempo — barato para o jogo. Aqui: gaivotas voando em roda e pousadas, bandeiras pretas tremulando, lanternas
//  balançando nos cabeços, o guindaste do cais virando a rede de caixas e a espuma das ondas batendo nas estacas.
// ============================================================
const BAIA1 = {
  bandeiras: [[603.6, 684.4], [633.6, 684.4], [624.2, 698.6], [620, 679.3]],
  lanternas: [[603, 686.6], [634, 686.6], [621.6, 691], [618, 699.6], [624, 699.6], [632.4, 680], [604.6, 680]],   /* os cabeços v0 de js/palafitas.js */
  guindaste: [622.9, 697.4],
  voo: [[615, 688, 7.5, 0], [626, 690, 5.5, 2.1], [610, 683, 6.5, 4.0], [620, 694, 9, 1.2]],   /* centro, raio, fase */
  pousadas: [[611, 686.6], [618.4, 688], [621.6, 695.4]],
  espuma: [] };

if (typeof THREE !== 'undefined' && typeof smat === 'function' && typeof NATURE !== 'undefined') {
  const LISO = (c, r, m) => smat(null, c, { rough: r == null ? 0.7 : r, metal: m || 0 }), PANO = c => smat('cloth', c, { bump: 0.3, side: THREE.DoubleSide }), PAU = c => smat('wood', c || '#4a3220', { bump: 1 });
  const cil = (g, r0, r1, h, x, y, z, m, n) => { const q = mk(new THREE.CylinderGeometry(r0, r1, h, n || 8), m); q.position.set(x, y, z); g.add(q); return q; };
  const cx = (g, w, h, d, x, y, z, m) => { const q = mk(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); return q; };
  const liga = (g, a, b, r, m) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), q = mk(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g.add(q); return q; };
  /* gaivota: v 0..3 = asas (voando); v 4 = pousada */
  function mGaivota(v) { const g = grp(), br = smat(null, '#ffffff', { rough: 0.8, emissive: '#c8ccd0', ei: 0.35 }), cin = smat(null, '#e4e8ec', { rough: 0.8, emissive: '#a8b0b8', ei: 0.25 }), bico = LISO('#e0a030', 0.5), S = 0.55;
    const c = mk(new THREE.SphereGeometry(0.16 * S, 10, 8), br); c.scale.set(1, 0.8, 2.2); g.add(c); const h = mk(new THREE.SphereGeometry(0.1 * S, 8, 6), br); h.position.set(0, 0.06 * S, -0.32 * S); g.add(h);
    const b = mk(new THREE.ConeGeometry(0.03 * S, 0.12 * S, 5), bico); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.05 * S, -0.44 * S); g.add(b); const r = mk(new THREE.ConeGeometry(0.08 * S, 0.22 * S, 4), cin); r.rotation.x = Math.PI / 2; r.position.set(0, 0.02 * S, 0.38 * S); g.add(r);
    const ang = v >= 4 ? -1.35 : [0.55, 0.15, -0.3, 0.15][v];
    for (const s of [-1, 1]) { const w = new THREE.Group(), p1 = mk(new THREE.BoxGeometry(0.42 * S, 0.02 * S, 0.2 * S), cin); p1.position.x = s * 0.21 * S; w.add(p1); const p2 = mk(new THREE.BoxGeometry(0.16 * S, 0.018 * S, 0.12 * S), LISO('#2a2a2a', 0.8)); p2.position.x = s * 0.66 * S; const p3 = mk(new THREE.BoxGeometry(0.26 * S, 0.02 * S, 0.17 * S), br); p3.position.x = s * 0.5 * S; w.add(p3); w.add(p2); w.rotation.z = s * ang; w.position.y = 0.03 * S; if (v >= 4) { w.rotation.z = s * -1.45; w.position.x = s * 0.1 * S; } g.add(w); }
    if (v >= 4) { for (const s of [-1, 1]) cil(g, 0.01 * S, 0.01 * S, 0.16 * S, s * 0.05 * S, -0.16 * S, 0, bico, 4); g.position.y = 0.09 * S; }
    return g; }
  /* bandeira pirata no mastro: v 0..3 = fase da onda */
  function mBandeira(v) { const g = grp(); cil(g, 0.045, 0.06, 3.4, 0, 1.7, 0, PAU('#3a2616'), 7); cil(g, 0.07, 0.07, 0.08, 0, 3.42, 0, LISO('#c8a050', 0.4, 0.5), 8);
    const W = 1.3, H = 0.8, geo = new THREE.PlaneGeometry(W, H, 12, 4), P = geo.attributes.position, fase = v * Math.PI / 2; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + W / 2, u = x / W; P.setZ(i, Math.sin(u * 5.5 - fase) * 0.13 * u); P.setY(i, P.getY(i) - u * u * 0.08); } geo.computeVertexNormals();
    const f = mk(geo, PANO('#141210')); f.position.set(W / 2 + 0.05, 3.0, 0); g.add(f);
    const cav = mk(new THREE.CircleGeometry(0.13, 14), smat(null, '#ece6d6', { rough: 0.9, side: THREE.DoubleSide })); cav.position.set(W * 0.5, 3.04, Math.sin(0.5 * 5.5 - fase) * 0.065 + 0.012); g.add(cav);
    for (const s of [-1, 1]) { const o = mk(new THREE.BoxGeometry(0.42, 0.05, 0.01), smat(null, '#ece6d6', { side: THREE.DoubleSide })); o.rotation.z = s * 0.7; o.position.set(W * 0.5, 2.83, Math.sin(0.5 * 5.5 - fase) * 0.065 + 0.01); g.add(o); }
    return g; }
  /* lanterna no gancho do cabeço: v 0..4 = inclinação (balanço) */
  function mLantBal(v) { const g = grp(), pau = PAU('#4a3220'), fe = LISO('#2a2420', 0.6, 0.5); liga(g, [0, 0.85, 0], [0, 1.75, 0], 0.035, pau); liga(g, [0, 1.72, 0], [0.32, 1.78, 0], 0.03, pau);
    const L = new THREE.Group(); liga(L, [0, 0, 0], [0, -0.12, 0], 0.008, fe); cx(L, 0.18, 0.24, 0.18, 0, -0.26, 0, LISO('#ffd98a', 0.2)); cil(L, 0.02, 0.14, 0.1, 0, -0.09, 0, fe, 4); cx(L, 0.2, 0.035, 0.2, 0, -0.39, 0, fe); L.position.set(0.32, 1.76, 0); L.rotation.z = (v - 2) * 0.12; L.rotation.x = (v - 2) * 0.06; g.add(L); return g; }
  /* guindaste do cais: mastro, lança girando (v 0..5) com a rede cheia de caixas */
  function mGuindaste(v) { const g = grp(), pau = PAU('#4a3220'), corda = LISO('#c2a676', 1), cx0 = PAU('#8a6a44');
    cil(g, 0.13, 0.17, 3.6, 0, 1.8, 0, pau, 8); for (const a of [0, 2.1, 4.2]) liga(g, [Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75], [0, 1.4, 0], 0.05, pau);
    const lan = new THREE.Group(); liga(lan, [0, 0, 0], [2.6, 0.35, 0], 0.06, pau); liga(lan, [0, 0.9, 0], [2.55, 0.4, 0], 0.02, corda); liga(lan, [-0.5, -0.2, 0], [0, 0, 0], 0.06, pau); cx(lan, 0.35, 0.35, 0.35, -0.6, -0.35, 0, LISO('#6a6660', 0.9));
    liga(lan, [2.55, 0.35, 0], [2.55, -1.35, 0], 0.015, corda); const rede = new THREE.Group(); for (const [x, y, z] of [[-0.14, 0, -0.12], [0.14, 0, 0.1], [0, 0.26, 0]]) cx(rede, 0.26, 0.24, 0.26, x, y, z, cx0); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; liga(rede, [Math.cos(a) * 0.3, -0.14, Math.sin(a) * 0.3], [0, 0.5, 0], 0.007, corda); } rede.position.set(2.55, -1.85, 0); rede.rotation.y = v * 0.3; lan.add(rede);
    lan.position.y = 3.2; lan.rotation.y = -0.9 + v * 0.32; g.add(lan); cil(g, 0.2, 0.2, 0.25, 0, 3.15, 0, LISO('#3a3632', 0.6, 0.5), 10); return g; }
  Object.assign(NATURE, { bgaivota: [mGaivota, 1], bbandeira: [mBandeira, 1], blant: [mLantBal, 1], bguindaste: [mGuindaste, 1] });
}

if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'baia1.vida', function (next, items, ox, oy) {
  next(items, ox, oy); const me = G.me; if (!me || (me.fl || 0) < 0 || typeof natureSprite !== 'function' || Math.abs(me.rx - 618) > 60 || Math.abs(me.ry - 688) > 60) return;
  const t = performance.now(), vento = typeof wind === 'function' ? wind(618, 688, t) : 0, push = (mod, v, x, y, d, dy) => { const s = natureSprite(mod, v); if (!s) return; const p = iso(x, y); items.push({ d, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy + (dy || 0), spr: s }); };
  for (const [x, y] of BAIA1.bandeiras) push('bbandeira', Math.floor(t / 170 + x) % 4, x, y, x + y + 0.2);
  for (const [x, y] of BAIA1.lanternas) { const f = Math.sin(t / 900 + x * 1.3) + vento * 0.8; push('blant', Math.max(0, Math.min(4, Math.round(2 + f * 1.6))), x, y, x + y + 0.32); }
  { const [x, y] = BAIA1.guindaste, ida = (t / 2600) % 10; push('bguindaste', Math.round(ida < 5 ? ida : 10 - ida), x, y, x + y + 0.5); }
  for (const [x, y] of BAIA1.pousadas) if (Math.floor(t / 45000 + x) % 3) push('bgaivota', 4, x, y, x + y + 0.35, -15);   /* pousam e levantam de tempos em tempos */
  for (const [cx0, cy0, r, f] of BAIA1.voo) { const a = t / 5200 + f, x = cx0 + Math.cos(a) * r, y = cy0 + Math.sin(a) * r * 0.6, v = Math.floor(t / 110 + f * 7) % 4, alto = 96 + Math.sin(t / 1300 + f) * 14; push('bgaivota', v, x, y, 99990 + f, -alto); }
}, 35909);

/* espuma das ondas nas estacas: anéis que abrem e somem, desenhados na água em volta das tábuas da beira */
if (typeof G !== 'undefined' && typeof Nae !== 'undefined' && typeof drawPplTarget === 'function') Nae.gancho('drawPplTarget', 'baia1.espuma', function (next, ctx, now) { try { baia1Espuma(ctx, now); } catch (e) { } return next(ctx, now); }, 41160);
function baia1Espuma(ctx, now) { const me = G.me; if (!me || (me.fl || 0) || !G.view || typeof PALAF === 'undefined' || Math.abs(me.rx - 618) > 40 || Math.abs(me.ry - 688) > 40) return;
  if (!BAIA1.espuma.length) for (const i of PALAF.tab) { const x = i % MAP_W, y = Math.floor(i / MAP_W); if (WORLD.ground[(y + 1) * MAP_W + x] === T.WATER && (x % 2 === 0)) BAIA1.espuma.push([x - 0.4, y + 0.46]); if (WORLD.ground[y * MAP_W + x + 1] === T.WATER && y % 2 === 0) BAIA1.espuma.push([x + 0.46, y - 0.4]); }
  ctx.save(); for (const [x, y] of BAIA1.espuma) { const p = iso(x, y), sx = p.sx + G.view.ox, sy = p.sy + G.view.oy + 27, ph = ((now / 1900 + hash2(Math.round(x * 3), Math.round(y * 3), 77)) % 1);
    ctx.strokeStyle = 'rgba(232,244,244,' + (0.55 * (1 - ph)).toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(sx, sy, 5 + ph * 9, 2 + ph * 3.6, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); }
