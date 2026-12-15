// ============================================================
//  A BAÍA TROPICAL (Prancheta 15/12, item 4; "ok" do dono: a Baía não neva, no inverno chove)
//  Só aparência: as zonas do jogo (vila, mata, regras) não mudam. Dentro da região da Baía:
//   · nada de neve no chão (natSnowCover = 0); o céu troca neve por chuva (js/render.js, tropico());
//   · o capim vira capim de praia amarelado sobre areia, sem mudar com a estação; a terra das ruas vira areia batida clara;
//   · no chão de capim: ipomeia-da-praia rasteira com flor roxa, tufos de capim-de-duna com espiga, conchinhas;
//     a vegetação segue a zonação real da praia (areia nua junto da água, rasteiras, capim de duna, arbustos, coqueiros e mata);
//   · as árvores comuns aparecem como coqueiros e castanholeiras (Terminalia catappa, a amendoeira-da-praia), e os arbustos como
//     uva-da-praia (Coccoloba uvifera). Continuam sendo as mesmas árvores e arbustos no jogo: dá para cortar e colher igual.
// ============================================================
const TROP = { x0: 554, x1: 666, y0: 598, y1: 712, Z: 99, rua: ['#9a8864', '#b29f7a', '#c7b690'] };
let TROPM = null;
function tropMask() { if (TROPM || typeof MAP_W === 'undefined' || MAP_W < 768 || typeof vnoise !== 'function') return TROPM; const M = new Uint8Array(MAP_W * MAP_H); for (let y = TROP.y0 - 7; y <= TROP.y1 + 7; y++) for (let x = TROP.x0 - 7; x <= TROP.x1 + 7; x++) { if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) continue; const d = Math.min(x - TROP.x0, TROP.x1 - x, y - TROP.y0, TROP.y1 - y); if (d > 6 || (d >= -6 && d + (vnoise(x / 7, y / 7, 9101) - 0.5) * 10 > 0)) M[y * MAP_W + x] = 1; } return TROPM = M; }
function tropico(x, y) { const M = tropMask(); if (!M) return false; x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && M[y * MAP_W + x] === 1; }
/* o terreno (js/terrain.js) pergunta por índice: capim, mata e terra da Baía usam o desenho tropical (99; 98 = terra da rua) */
function tropZ(i, g) { const M = TROPM || tropMask(); return !!M && M[i] === 1 && (g === T.GRASS || g === T.DIRT || g === T.FOREST); }

if (typeof Nae !== 'undefined') {
  /* sem neve no chão da Baía */
  if (typeof natSnowCover === 'function') Nae.gancho('natSnowCover', 'tropico.neve', function (next, x, y, s) { return tropico(x, y) ? 0 : next(x, y, s); }, 41300);
  if (typeof ZONEC !== 'undefined') ZONEC[TROP.Z] = ['#7e7c48', '#96925a', '#ada66c'];
  if (typeof ZTINT !== 'undefined') ZTINT[98] = [1.55, 1.78, 2.0];   /* a terra escura das ruas vira areia batida clara */
}

/* o capim de praia pintado no chão (o lugar do natGrassTile dentro da Baía) */
function tropCapim(g2, p, i, x, y, gt) { const R = rng(i * 13 + 7), lv = typeof gfx === 'function' ? gfx('grama') : 1, mata = gt === T.FOREST, dentro = (px, py) => Math.abs(px) / 32 + Math.abs(py) / 16 <= 1;
  /* ipomeia-da-praia: rama rasteira em manchas, folha redonda e flor roxa */
  const mi = vnoise(x / 6, y / 6, 9201); if (mi > (mata ? 0.42 : 0.52)) { const nv = 2 + Math.floor((mi - 0.5) * 10) + lv;
    for (let k = 0; k < nv; k++) { let ox = (R() - 0.5) * 50, oy = (R() - 0.5) * 22; if (!dentro(ox, oy)) continue; let bx = p.sx + ox, by = p.sy + oy, a = R() * 6.28; g2.strokeStyle = 'rgba(62,104,40,0.75)'; g2.lineWidth = 0.7; g2.beginPath(); g2.moveTo(bx, by);
      const pts = []; for (let s = 0; s < 5; s++) { a += (R() - 0.5) * 1.2; bx += Math.cos(a) * 3.2; by += Math.sin(a) * 1.5; g2.lineTo(bx, by); pts.push([bx, by]); } g2.stroke();
      for (const [lx, ly] of pts) { dab(g2, lx + (R() - 0.5) * 2, ly + (R() - 0.5), 1.3, 0.85, R() < 0.5 ? '#4f8a34' : '#3f7a2e'); if (R() < 0.28) { dab(g2, lx, ly - 0.6, 1.0, 0.7, '#b860c0'); dab(g2, lx, ly - 0.6, 0.35, 0.25, '#f6e4f4'); } } } }
  /* capim-de-duna em tufos, com espiga clara */
  const nt = (mata ? 3 : 1) + Math.floor(vnoise(x / 4, y / 4, 9202) * [2, 4, 6][lv]);
  for (let k = 0; k < nt; k++) { const ox = (R() - 0.5) * 54, oy = (R() - 0.5) * 24; if (!dentro(ox, oy)) continue; const nb = 6 + Math.floor(R() * 4), hb = 6 + R() * 5, cb = R() < 0.5 ? [176, 168, 100] : [150, 148, 84];
    for (let b = 0; b < nb; b++) { const lean = (b - (nb - 1) / 2) * 0.7 + (R() - 0.5) * 1.2, h = hb * (0.65 + R() * 0.5), bx = p.sx + ox + (R() - 0.5) * 2.4, by = p.sy + oy + (R() - 0.5) * 1.1;
      g2.strokeStyle = `rgba(${cb[0] + (R() - 0.5) * 30 | 0},${cb[1] + (R() - 0.5) * 24 | 0},${cb[2]},${0.6 + R() * 0.3})`; g2.lineWidth = 0.6; g2.beginPath(); g2.moveTo(bx, by); g2.quadraticCurveTo(bx + lean * 0.3, by - h * 0.6, bx + lean, by - h); g2.stroke();
      if (b % 3 === 0) dab(g2, bx + lean, by - h - 1, 0.55, 1.5, '#d2bf86', lean * 0.08); } }
  /* conchinhas e caquinhos de coral na areia */
  if (!mata) for (let k = 0; k < 2 + lv; k++) { const ox = (R() - 0.5) * 50, oy = (R() - 0.5) * 22; if (!dentro(ox, oy) || R() < 0.5) continue; dab(g2, p.sx + ox, p.sy + oy, 0.8, 0.5, R() < 0.6 ? '#efe4cc' : '#e8b8a0'); } }

/* ---- árvores e arbustos tropicais (só o desenho) ---- */
function mCastanhola(v) { v = v | 0; const g = grp(), bark = smat('bark', '#6e655a', { bump: 1.1 }), cor = ['#3f7a34', '#4a8a3a', '#52863a'][v % 3], folha = smat('cloth', cor, { bump: 0.5 }), verm = smat('cloth', '#c87a34', { bump: 0.5 }), R = rng(5311 + v * 97);
  const lean = [0.06, -0.08, 0.03][v % 3], H = 2.0 + (v % 3) * 0.25; const t = mk(new THREE.CylinderGeometry(0.13, 0.2, H, 9), bark); t.position.set(lean * H / 2, H / 2, 0); t.rotation.z = -lean; g.add(t);
  /* a castanholeira cresce em andares: galhos quase horizontais com tufos de folha larga na ponta (algumas folhas ficam vermelhas) */
  for (let n = 0; n < 3; n++) { const y = H * 0.66 + n * 0.82, L = 1.75 - n * 0.45, ng = 5 - n, a0 = R() * 6.28;
    for (let k = 0; k < ng; k++) { const a = a0 + k / ng * 6.28 + (R() - 0.5) * 0.4, ex = Math.cos(a) * L, ez = Math.sin(a) * L, cx = lean * y; const gl = mk(new THREE.CylinderGeometry(0.035, 0.06, L, 5), bark); gl.position.set(cx + ex / 2, y + 0.06, ez / 2); gl.rotation.set(0, -a, Math.PI / 2 - 0.12); g.add(gl);
      for (let q = 0; q < 2; q++) { const f = mk(new THREE.SphereGeometry(0.46 - n * 0.06, 9, 6), R() < 0.07 ? verm : folha); f.scale.set(1.5, 0.2, 1.25); f.position.set(cx + ex * (0.72 + q * 0.3), y + 0.12 + q * 0.05, ez * (0.72 + q * 0.3)); f.rotation.y = R() * 3; g.add(f); } } }
  const topo = mk(new THREE.SphereGeometry(0.4, 9, 6), folha); topo.scale.set(1, 0.45, 1); topo.scale.set(1.2, 0.3, 1.1); topo.position.set(lean * H * 1.5, H * 0.66 + 3 * 0.82 - 0.35, 0); g.add(topo); return g; }
function mUvaPraia(v) { v = v | 0; const g = grp(), folha = smat('cloth', ['#5a8a3a', '#4e7e34', '#66903e'][v % 3], { bump: 0.6 }), uva = smat(null, '#6a2e5a', { rough: 0.5 }), R = rng(7121 + v * 53);
  /* uva-da-praia: moita baixa de folhas grandes e redondas, com cachos roxos */
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + R() * 0.5, r = k ? 0.35 + R() * 0.2 : 0, s = 0.32 + R() * 0.16, f = mk(new THREE.SphereGeometry(s, 9, 7), folha); f.scale.y = 0.7; f.position.set(Math.cos(a) * r, s * 0.65 + (k ? 0 : 0.18), Math.sin(a) * r); g.add(f);
    if (R() < 0.5) for (let q = 0; q < 5; q++) { const u = mk(new THREE.SphereGeometry(0.04, 5, 4), uva); u.position.set(Math.cos(a) * (r + s * 0.8), s * 0.4 - q * 0.05, Math.sin(a) * (r + s * 0.8) + (q % 2) * 0.04); g.add(u); } }
  return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { castanhola: [mCastanhola, 1.15], uvapraia: [mUvaPraia, 0.82] });
if (typeof objSprite === 'function' && typeof O !== 'undefined') { const _osTR = objSprite; objSprite = function (o, x, y) {
  if (x != null && (o === O.TREE || o === O.OAK || o === O.BIRCH || o === O.PINE || o === O.BUSH) && tropico(x, y)) { const v = Math.floor(hash2(x, y, 17) * 3);
    const s = o === O.BUSH ? natureSprite('uvapraia', v) : hash2(x, y, 29) < 0.6 ? natureSprite('palm', v) : natureSprite('castanhola', v); if (s) return s; }
  return _osTR.apply(this, arguments); }; }

/* ---- as ruas (Prancheta 15/12): sulcos de roda na areia batida, palanque e cocho para os cavalos, marcos caiados na beira ---- */
function tropSulco(g2, p, x, y, dir) { const a = iso(x, y), bx = iso(x + 1, y), by = iso(x, y + 1), U = dir === 1 ? [bx.sx - a.sx, bx.sy - a.sy] : [by.sx - a.sx, by.sy - a.sy], V = dir === 1 ? [by.sx - a.sx, by.sy - a.sy] : [bx.sx - a.sx, bx.sy - a.sy];
  for (const s of [-0.2, 0.2]) { const cx = p.sx + V[0] * s, cy = p.sy + V[1] * s; g2.lineCap = 'round'; g2.strokeStyle = 'rgba(72,54,32,0.13)'; g2.lineWidth = 2.0; g2.beginPath(); g2.moveTo(cx - U[0] * 0.56, cy - U[1] * 0.56); g2.lineTo(cx + U[0] * 0.56, cy + U[1] * 0.56); g2.stroke();
 } g2.lineCap = 'butt'; }
if (typeof chaoDet === 'function' && typeof Nae !== 'undefined') Nae.gancho('chaoDet', 'tropico.sulcos', function (next, g2, p, i, x, y, gt, z) { next(g2, p, i, x, y, gt, z); try { if (gt === T.DIRT && WORLD.rdir[i] && tropZ(i, gt) && hash2(x, y, 77) < 0.55) tropSulco(g2, p, x, y, WORLD.rdir[i]); } catch (e) { } }, 41304);
const TROP_RUA = { lista: null };
function tropRuaLista() { if (TROP_RUA.lista) return TROP_RUA.lista; const L = []; try { if (typeof BUILDINGS === 'undefined' || typeof CAVEIRA === 'undefined') return L;
    const livre = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), i = yi * MAP_W + xi; return inBounds(xi, yi) && WORLD.bld[i] < 0 && WORLD.ground[i] !== T.WATER && WORLD.ground[i] !== T.SHALLOW && !BLOCKING.has(WORLD.obj[i]); };
    for (const nome of ['Taberna', 'Armazém do Rum']) { const b = BUILDINGS.find(q => q.baia && q.name.includes(nome)); if (!b) continue; const [dx, dy] = doorTile(b); if (livre(dx + 2.4, dy + 1.7)) L.push(['tpalanque', 0, dx + 2.4, dy + 1.7]); if (livre(dx - 1.5, dy + 1.7)) L.push(['tcocho', 0, dx - 1.5, dy + 1.7]);   /* doorTile é a última casa de dentro: +1,7 já é a calçada */ }
    const P = CAVEIRA.rua; for (let k = 0; k < P.length - 1; k++) { const [ax, ay] = P[k], [bx, by] = P[k + 1], n = Math.floor(Math.hypot(bx - ax, by - ay) / 7), ux = (bx - ax) / Math.hypot(bx - ax, by - ay), uy = (by - ay) / Math.hypot(bx - ax, by - ay);
      for (let j = 1; j <= n; j++) for (const s of [-1, 1]) { const x = ax + (bx - ax) * j / (n + 1) - uy * 2.5 * s + 0.5, y = ay + (by - ay) * j / (n + 1) + ux * 2.5 * s + 0.5; if (livre(x, y) && !L.some(q => Math.hypot(q[2] - x, q[3] - y) < 1.6)) L.push(['tmarco', (j + k) % 2, x, y]); } } } catch (e) { }
  return TROP_RUA.lista = L; }
if (typeof THREE !== 'undefined' && typeof NATURE !== 'undefined') {
  const pau = () => smat('wood', '#5a3c24', { bump: 1.1 }), ferro = () => smat(null, '#2a2624', { metal: 0.6, rough: 0.5 });
  NATURE.tpalanque = [function () { const g = grp(), p = pau(); for (const x of [-0.8, 0.8]) { const q = mk(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 7), p); q.position.set(x, 0.5, 0); g.add(q); } const t = mk(new THREE.BoxGeometry(1.9, 0.09, 0.09), p); t.position.y = 0.92; g.add(t);
    for (const x of [-0.4, 0.4]) { const a = mk(new THREE.TorusGeometry(0.07, 0.014, 5, 12), ferro()); a.position.set(x, 0.84, 0.06); g.add(a); } const c = mk(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4), smat(null, '#b89a68', { rough: 1 })); c.position.set(0.4, 0.62, 0.08); c.rotation.z = 0.3; g.add(c); g.rotation.y = 0.785; return g; }, 1.1];
  NATURE.tcocho = [function () { const g = grp(), p = pau(); const b = mk(new THREE.BoxGeometry(1.2, 0.34, 0.5), p); b.position.y = 0.3; g.add(b); const a = mk(new THREE.BoxGeometry(1.08, 0.02, 0.38), smat(null, '#3a6a72', { rough: 0.15, metal: 0.1 })); a.position.y = 0.45; g.add(a);
    for (const x of [-0.5, 0.5]) { const q = mk(new THREE.BoxGeometry(0.1, 0.16, 0.5), p); q.position.set(x, 0.08, 0); g.add(q); } g.rotation.y = 0.785; return g; }, 1.1];
  NATURE.tmarco = [function (v) { const g = grp(), cal = smat(null, v ? '#ebe5d6' : '#ddd6c4', { rough: 0.95 }), m = mk(new THREE.CylinderGeometry(0.11, 0.14, 0.32, 8), cal); m.position.y = 0.16; g.add(m); const t = mk(new THREE.SphereGeometry(0.11, 8, 5, 0, 6.29, 0, 1.6), cal); t.position.y = 0.32; g.add(t); const sj = mk(new THREE.CylinderGeometry(0.142, 0.142, 0.07, 8), smat(null, '#8a7a5a', { rough: 1 })); sj.position.y = 0.035; g.add(sj); return g; }, 1.0];
}
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'tropico.rua', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me; if (!me || (me.fl || 0) !== 0 || !tropico(me.rx, me.ry)) return;
    for (const [mod, v, x, y] of tropRuaLista()) { if (Math.abs(x - me.rx) > 30 || Math.abs(y - me.ry) > 30) continue; const s = natureSprite(mod, v); if (!s) continue; const p = iso(x, y); items.push({ d: x + y, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); } } catch (e) { } }, 35917);
