/* ============================================================
   GRUTA DA MÃE CANDEIA (v1.303.0) — o interior da gruta das rochas da Baía da Caveira (planta aprovada em 10/12).
   · A boca de pedra que já existia vira entrada: quem anda até ela desce por uma rampa de terra com corda. Para sair,
     sobe pela mesma rampa. A gruta é um prédio só de subsolo (como o porão da Herdade): nada muda nas pedras de fora.
   · Dentro: depósito do contrabando logo na entrada (do Sombra e da gente dele), passagem estreita entre duas rochas e
     o refúgio da Candeia: salão com fogueira e caldeirão, altar de ossos, ossuário com nichos e a mesa dos mortos,
     três covas abertas (uma com caixão), poça com goteira, musgo que brilha, catre e baú.
   · A Mãe Candeia mora lá dentro: de dia junto do altar, à noite (22h às 6h) dormindo no catre. Dá para falar com ela
     a qualquer hora.
   ============================================================ */
const GRUTA = { boca: 0.95, noite: [22, 6], dia: [6, 3], nome: 'Gruta da Mãe Candeia' };
function grutaBi() { if (GRUTA.bi == null || (GRUTA.bi >= 0 && (!BUILDINGS[GRUTA.bi] || BUILDINGS[GRUTA.bi].hdSub !== 'gruta'))) GRUTA.bi = typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b && b.hdSub === 'gruta') : -1; return GRUTA.bi; }
function grutaEm(x, y) { const b = BUILDINGS[grutaBi()]; return !!b && x > b.x - 0.5 && x < b.x + b.w - 0.5 && y > b.y - 0.5 && y < b.y + b.h - 0.5; }
function grutaHora() { return GRUTA.hora ? GRUTA.hora() : (typeof ESC !== 'undefined' && ESC.hora ? ESC.hora() : typeof resHour === 'function' ? resHour() : 12); }
function grutaNoite() { const h = grutaHora(); return h >= GRUTA.noite[0] || h < GRUTA.noite[1]; }
/* onde a Candeia fica: de dia junto do altar; à noite deitada no catre */
function grutaPosto(noite) { const bi = grutaBi(), b = BUILDINGS[bi]; if (!b) return null;
  if (noite) { const L = typeof dormSlots === 'function' ? dormSlots(bi, -1) : []; if (L.length) return { x: L[0].x, y: L[0].y, dir: L[0].dir, sono: 1 }; }
  const [x, y] = bLocal(b, GRUTA.dia[0], GRUTA.dia[1]); return { x, y, dir: 2, sono: 0 }; }
function grutaCandeia(n) { if (!n || n.dead || n.downed || typeof OCU === 'undefined' || !OCU.refugio || n.id !== OCU.refugio.id) return; const bi = grutaBi(); if (bi < 0) return; const noite = grutaNoite(), P = grutaPosto(noite); if (!P) return;
  if (n.fb !== bi || (n.fl || 0) !== -1 || n._grN !== noite || dist(n.x, n.y, P.x, P.y) > 0.3) { n.fl = -1; n.fb = bi; n.x = P.x; n.y = P.y; n.postX = P.x; n.postY = P.y; n.dir = P.dir; n.walk = false; n.sleeping = !!P.sono; n._grN = noite; } }

/* ---------------- CLIENTE: os móveis da gruta ---------------- */
function grutaRnd(i, j, k) { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }
function grutaPedra(r, seed, rugo) { const g = new THREE.IcosahedronGeometry(r, 1), P = g.attributes.position, v = new THREE.Vector3();   /* pedra irregular: cada vértice sai ou entra conforme a posição (o mesmo ponto sempre vai para o mesmo lugar, sem rachar) */
  for (let q = 0; q < P.count; q++) { v.fromBufferAttribute(P, q); const k = 1 + ((grutaRnd(Math.round(v.x * 50), Math.round(v.y * 50) + seed, Math.round(v.z * 50)) - 0.5) * (rugo || 0.45)); v.multiplyScalar(k); P.setXYZ(q, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; }
const GRUTA_COR = ['#6a6254', '#5e574b', '#736a5a', '#585248', '#675e50'];
const GY = 0.115;   /* o chão do interior é uma laje de 6 cm e os móveis desta gruta saem achatados (≈0,69 na altura, um pouco abaixo): o que é rente ao chão começa em 0,115 para ficar acima da laje, senão some */
function grutaBrilho(c, op) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op == null ? 1 : op, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }); }
function grutaRochaM(k) { return smat('caverna', GRUTA_COR[k % 5], { bump: 1.1 }); }
function grutaChama(g, x, y, z, esc) { const e = esc || 1;   /* chama: três línguas que se afinam para cima, do vermelho ao miolo claro, somando luz */
  for (const [r, hh, c, op, dx, dz] of [[0.16, 0.5, '#ff4a10', 0.55, 0, 0], [0.11, 0.42, '#ff8a20', 0.7, 0.04, 0.02], [0.09, 0.36, '#ff9a28', 0.7, -0.05, -0.02], [0.06, 0.26, '#ffd060', 0.85, 0, 0.01], [0.035, 0.16, '#fff4c0', 0.95, 0, 0]]) {
    const m = mk(new THREE.ConeGeometry(r * e, hh * e, 8, 1, true).translate(x + dx * e, y + hh * e / 2, z + dz * e), grutaBrilho(c, op), false); m.renderOrder = 3; g.add(m); } }
const GRUTA_M = {
  /* rocha: dois ou três blocos que passam da borda da casa e se juntam com as vizinhas, formando a parede da gruta */
  grocha(g, f) { const H = [[0.28, 0.45], [0.9, 1.25], [1.6, 2.3]][f.c | 0], n = (f.c | 0) === 0 ? 2 : 3;
    for (let k = 0; k < n; k++) { const r0 = grutaRnd(f.i, f.j, k), hh = H[0] + (H[1] - H[0]) * grutaRnd(f.j, f.i, k + 7), rr = 0.42 + r0 * 0.22;
      const s = mk(grutaPedra(rr, f.i * 31 + f.j * 7 + k, 0.5), grutaRochaM(Math.floor(grutaRnd(f.i, f.j, k + 3) * 5))); s.scale.set(1.15, Math.max(0.5, hh / (rr * 2)), 1.15); s.position.set((grutaRnd(f.i, f.j, k + 11) - 0.5) * 0.5, hh / 2 - 0.02, (grutaRnd(f.i, f.j, k + 13) - 0.5) * 0.5); s.rotation.y = r0 * 6.28; g.add(s); }
    if ((f.c | 0) >= 1 && grutaRnd(f.i, f.j, 21) < 0.3) { const mo = mk(grutaPedra(0.16, f.i + f.j, 0.6), smat('cloth', '#3a5230', { bump: 1.4 })); mo.scale.set(1.5, 0.22, 1.2); mo.position.set(0.05, 0.1, 0.36); g.add(mo); } },
  /* nicho do ossuário: duas rochas altas dos lados e uma por cima abrem um vão escuro; na prateleira de pedra, crânio, ossos e vela */
  gnicho(g, f) { const esc = smat(null, '#0c0a08', { rough: 1 }), osso = smat(null, '#e4dcc4', { rough: 0.7 }), cera = smat(null, '#2a2420', { rough: 0.8 });
    for (const s of [-1, 1]) { const p = mk(grutaPedra(0.4, f.i * 5 + s, 0.4), grutaRochaM(f.i + s + 2)); p.scale.set(0.75, 2.6, 1.0); p.position.set(s * 0.42, 1.0, -0.12); g.add(p); }
    const tp = mk(grutaPedra(0.45, f.i * 7, 0.4), grutaRochaM(f.i)); tp.scale.set(1.3, 0.9, 1.0); tp.position.set(0, 1.75, -0.1); g.add(tp);
    const fundo = mk(grutaPedra(0.45, f.i * 3 + 1, 0.3), grutaRochaM(f.i + 1)); fundo.scale.set(1.2, 2.4, 0.6); fundo.position.set(0, 1.0, -0.42); g.add(fundo);
    g.add(wbox(0.56, 0.6, 0.04, 0, 0.98, 0.0, esc));
    g.add(wbox(0.62, 0.07, 0.34, 0, 0.66, 0.12, smat('caverna', '#7a7262', { bump: 0.8 })));
    g.add(mk(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 0.92, 1.12).translate(-0.06, 0.79, 0.16), osso)); g.add(wbox(0.09, 0.045, 0.08, -0.06, 0.715, 0.21, osso)); for (const s of [-1, 1]) g.add(mk(new THREE.SphereGeometry(0.024, 6, 5).translate(-0.06 + s * 0.036, 0.8, 0.26), esc));
    if (f.c % 3 === 0) for (let k = 0; k < 3; k++) g.add(mk(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 5).rotateZ(1.5).rotateY(k * 0.5).translate(0.06, 0.715 + k * 0.03, 0.12), osso));
    else g.add(mk(new THREE.SphereGeometry(0.075, 10, 8).scale(1, 0.9, 1.1).translate(0.14, 0.76, 0.06), osso));
    if (f.c % 2) { g.add(mk(new THREE.CylinderGeometry(0.022, 0.026, 0.1, 6).translate(0.2, 0.75, 0.2), cera)); grutaChama(g, 0.2, 0.8, 0.2, 0.18); VL3.light(g, '#ffa040', 0.45, 1.8, 0.2, 0.95, 0.4); } },
  /* mesa dos mortos: laje de pedra sobre duas rochas, um corpo coberto pelo lençol, velas nos cantos */
  gmesa(g, f) { const L = f.w || 2, pd = smat('stoneblock', '#8a8274', { bump: 1.2 }), pano = smat('cloth', '#d8d0bc', { bump: 0.8 }), cera = smat(null, '#2a2420');
    for (const s of [-1, 1]) { const p = mk(grutaPedra(0.24, s + 5, 0.3), grutaRochaM(s + 3)); p.scale.set(1, 1.2, 1.3); p.position.set(s * L * 0.3, 0.28, 0); g.add(p); }
    g.add(wbox(L * 0.82, 0.1, 0.72, 0, 0.6, 0, pd)); g.add(mk(new THREE.CapsuleGeometry(0.17, L * 0.5, 6, 10).rotateZ(Math.PI / 2).scale(1, 0.62, 1).translate(0, 0.74, 0), pano)); g.add(mk(new THREE.SphereGeometry(0.15, 10, 8).scale(1, 0.75, 1).translate(-L * 0.36, 0.76, 0), pano));
    for (const [x, z] of [[-L * 0.38, 0.3], [L * 0.38, -0.3]]) { g.add(mk(new THREE.CylinderGeometry(0.03, 0.035, 0.16, 6).translate(x, 0.73, z), cera)); grutaChama(g, x, 0.81, z, 0.2); } VL3.light(g, '#ffa040', 0.5, 2.2, 0, 1.0, 0.2); },
  /* altar de ossos: pedras empilhadas, crânios em fila, ossos cruzados e velas pretas */
  galtar(g, f) { const L = f.w || 2, osso = smat(null, '#e4dcc4', { rough: 0.7 }), esc = smat(null, '#120e0a'), cera = smat(null, '#141210');
    const b0 = mk(grutaPedra(0.5, 3, 0.25), grutaRochaM(3)); b0.scale.set(L * 0.95, 0.85, 0.75); b0.position.set(0, 0.36, -0.05); g.add(b0); g.add(wbox(L * 0.8, 0.08, 0.5, 0, 0.74, 0, smat('stoneblock', '#6a6254', { bump: 1 })));
    for (let k = 0; k < 3; k++) { const x = (k - 1) * L * 0.24; g.add(mk(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 0.95, 1.1).translate(x, 0.88, -0.08), osso)); for (const s of [-1, 1]) g.add(mk(new THREE.SphereGeometry(0.025, 6, 5).translate(x + s * 0.035, 0.89, 0.02), esc)); }
    for (const s of [-1, 1]) g.add(mk(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5).rotateZ(Math.PI / 2).rotateY(s * 0.5).translate(0, 0.8, 0.14), osso));
    for (const [x, hh] of [[-L * 0.38, 0.3], [-L * 0.3, 0.2], [L * 0.32, 0.26], [L * 0.4, 0.16]]) { g.add(mk(new THREE.CylinderGeometry(0.03, 0.035, hh, 6).translate(x, 0.78 + hh / 2, 0.08), cera)); grutaChama(g, x, 0.78 + hh, 0.08, 0.2); }
    VL3.light(g, '#ff9a40', 0.9, 2.8, 0, 1.3, 0.4); },
  /* cova aberta: borda de terra revolvida em volta de um buraco escuro, monte de terra e a pá; c = 1 tem um caixão aberto dentro */
  gcova(g, f) { const L = f.w || 2, terra = smat('terra', '#5a4632', { bump: 1.8 }), esc = smat(null, '#070504', { rough: 1 }), parede = smat('terra', '#2a2018', { bump: 1.2 }), wd = smat('oldplank', '#5a3e26', { bump: 1 });
    const cw = L * 0.7, cd = 0.5;
    g.add(wbox(cw, 0.01, cd, 0, GY + 0.005, 0, esc));
    for (const s of [-1, 1]) { g.add(wbox(cw, 0.12, 0.02, 0, GY + 0.06, s * cd / 2, parede)); g.add(wbox(0.02, 0.12, cd, s * cw / 2, GY + 0.06, 0, parede)); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, rx = cw / 2 + 0.1, rz = cd / 2 + 0.1, m = mk(grutaPedra(0.13 + grutaRnd(f.j, k, 4) * 0.05, f.j * 13 + k, 0.5), terra); m.scale.set(1.3, 0.55, 1.1); m.position.set(Math.max(-rx, Math.min(rx, Math.cos(a) * rx * 1.25)), GY + 0.05, Math.max(-rz, Math.min(rz, Math.sin(a) * rz * 1.4))); g.add(m); }
    const mt = mk(grutaPedra(0.34, f.j, 0.3), terra); mt.scale.set(1.4, 0.6, 0.9); mt.position.set(L * 0.3, GY + 0.1, -0.5); g.add(mt);
    const pa = grp(); pa.add(wbox(0.035, 0.8, 0.035, 0, 0.4, 0, smat('wood', '#6a4a2a'))); pa.add(wbox(0.16, 0.2, 0.02, 0, 0.02, 0, smat(null, '#5a5a5e', { metal: 0.7, rough: 0.5 }))); pa.position.set(L * 0.3, 0.42, -0.5); pa.rotation.z = -0.25; g.add(pa);
    if (f.c) { g.add(wbox(cw * 0.86, 0.1, cd * 0.7, 0, GY + 0.06, 0, wd)); g.add(wbox(cw * 0.78, 0.02, cd * 0.56, 0, GY + 0.105, 0, esc)); const tp = wbox(cw * 0.86, 0.035, cd * 0.72, 0, 0, 0, wd); tp.position.set(-0.04, GY + 0.2, cd * 0.62); tp.rotation.x = -1.0; g.add(tp);
      g.add(mk(new THREE.SphereGeometry(0.08, 10, 8).scale(1, 0.92, 1.1).translate(L * 0.3, GY + 0.3, -0.42), smat(null, '#e4dcc4', { rough: 0.7 }))); g.add(mk(new THREE.CylinderGeometry(0.022, 0.026, 0.1, 6).translate(L * 0.3, GY + 0.43, -0.44), smat(null, '#2a2420'))); grutaChama(g, L * 0.3, GY + 0.48, -0.44, 0.2); VL3.light(g, '#ffa040', 0.5, 2.0, L * 0.3, 0.7, -0.3); }   /* caveira com vela no monte de terra da cova do caixão */ },
  /* fogueira: roda de pedras, lenha, brasas, chamas que brilham, tripé com caldeirão */
  gfogo(g, f) { const wd = smat('bark', '#3a2618', { bump: 1.2 }), fe = smat(null, '#262422', { metal: 0.7, rough: 0.5 });
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, s = mk(grutaPedra(0.085, k, 0.5), grutaRochaM(k)); s.position.set(Math.cos(a) * 0.32, GY + 0.04, Math.sin(a) * 0.32); g.add(s); }
    g.add(mk(new THREE.CircleGeometry(0.27, 16).rotateX(-Math.PI / 2).translate(0, GY + 0.006, 0), smat(null, '#1a1410', { rough: 1 })));
    for (let k = 0; k < 4; k++) g.add(mk(new THREE.CylinderGeometry(0.035, 0.04, 0.46, 6).rotateZ(Math.PI / 2).rotateY(k * 0.8).translate(0, GY + 0.05, 0), wd));
    for (let k = 0; k < 14; k++) { const a = grutaRnd(k, 1, 2) * 6.28, r = grutaRnd(k, 2, 3) * 0.2; g.add(mk(new THREE.SphereGeometry(0.02 + grutaRnd(k, 3, 4) * 0.02, 5, 4).translate(Math.cos(a) * r, GY + 0.03, Math.sin(a) * r), grutaBrilho(k % 3 ? '#ff5010' : '#ffa030', 0.9), false)); }
    grutaChama(g, 0, GY + 0.06, 0, 1);
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28, l = mk(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 5).translate(0, 0.5, 0), fe); l.position.set(Math.cos(a) * 0.36, GY, Math.sin(a) * 0.36); l.rotation.set(Math.sin(a) * 0.33, 0, -Math.cos(a) * 0.33); g.add(l); }
    g.add(mk(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4).translate(0, 0.86, 0), fe));
    g.add(mk(new THREE.SphereGeometry(0.17, 12, 10, 0, 6.28, Math.PI * 0.35, Math.PI * 0.65).translate(0, 0.72, 0), fe)); g.add(mk(new THREE.CircleGeometry(0.15, 12).rotateX(-Math.PI / 2).translate(0, 0.76, 0), grutaBrilho('#5aa030', 0.8)));
    VL3.light(g, '#ff7a28', 2.8, 6.5, 0, 0.55, 0); },
  /* esteira de palha com uma manta dobrada por cima */
  gesteira(g, f) { g.add(wbox(0.6, 0.07, 0.86, 0, GY + 0.035, 0, smat('thatch', '#a88a50', { bump: 0.9 }), 0.8)); g.add(wbox(0.5, 0.05, 0.3, 0.02, GY + 0.09, 0.22, smat('cloth', ['#6a4a3a', '#4a5a4a', '#5a4a5e'][(f.i + f.j) % 3], { bump: 0.8 }))); },
  /* poça: água escura com borda de pedras, estalagmites, goteira e musgo brilhando em volta */
  gpoca(g, f) { const L = f.w || 3, agua = smat(null, '#163a42', { rough: 0.04, metal: 0.5, emissive: '#0e4448', ei: 0.55 });
    g.add(mk(new THREE.CircleGeometry(0.5, 28).scale(L * 0.8, 0.78, 1).rotateX(-Math.PI / 2).translate(0, GY + 0.012, 0), agua)); g.add(mk(new THREE.CircleGeometry(0.4, 28).scale(L * 0.8, 0.7, 1).rotateX(-Math.PI / 2).translate(-0.05, GY + 0.014, -0.03), grutaBrilho('#2a7a80', 0.18), false));
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28, s = mk(grutaPedra(0.08 + grutaRnd(k, 3, 1) * 0.06, k + 9, 0.5), grutaRochaM(k)); s.scale.set(1, 0.6, 1); s.position.set(Math.cos(a) * L * 0.42, GY + 0.03, Math.sin(a) * 0.42); g.add(s); }
    for (const [x, z, hh] of [[-L * 0.42, -0.3, 0.55], [L * 0.38, -0.32, 0.4], [L * 0.18, -0.44, 0.3]]) { const m = mk(new THREE.ConeGeometry(0.075, hh, 7).translate(x, GY + hh / 2, z), grutaRochaM(3)); g.add(m); }
    for (let k = 0; k < 3; k++) g.add(mk(new THREE.RingGeometry(0.04 + k * 0.05, 0.05 + k * 0.05, 20).rotateX(-Math.PI / 2).translate(0.1, GY + 0.016, 0.02), grutaBrilho('#9ae0e8', 0.7 - k * 0.18), false));
    for (const [x, z] of [[-L * 0.3, 0.38], [L * 0.32, 0.34], [0, -0.42]]) GRUTA_M.gmusgo(g, { i: Math.round(x * 10), j: Math.round(z * 10), c: 0, px: x, pz: z, sem: 1 });
    VL3.light(g, '#4ac0c0', 0.7, 2.8, 0, 0.5, 0); },
  /* musgo que brilha: placas verde-azuladas rente ao chão e cogumelinhos de chapéu claro */
  gmusgo(g, f) { const c = ['#4ae0a8', '#5ac8f0', '#8ae890'][f.c | 0], ox = f.px || 0, oz = f.pz || 0, R = k => grutaRnd(f.i, f.j, k);
    for (let k = 0; k < 4; k++) { const r = 0.09 + R(k) * 0.08; g.add(mk(new THREE.CircleGeometry(r, 10).rotateX(-Math.PI / 2).translate(ox + (R(k + 4) - 0.5) * 0.5, GY + 0.004 + k * 0.001, oz + (R(k + 8) - 0.5) * 0.5), smat(null, '#24402e', { rough: 1 }))); g.add(mk(new THREE.CircleGeometry(r * 0.7, 10).rotateX(-Math.PI / 2).translate(ox + (R(k + 4) - 0.5) * 0.5, GY + 0.009 + k * 0.001, oz + (R(k + 8) - 0.5) * 0.5), grutaBrilho(c, 0.28), false)); }
    for (let k = 0; k < 6; k++) { const x = ox + (R(k + 20) - 0.5) * 0.45, z = oz + (R(k + 30) - 0.5) * 0.45, hh = 0.04 + R(k + 40) * 0.06; g.add(mk(new THREE.CylinderGeometry(0.008, 0.01, hh, 5).translate(x, GY + hh / 2, z), smat(null, '#d8e8d0'))); g.add(mk(new THREE.SphereGeometry(0.025 + R(k + 50) * 0.015, 8, 5, 0, 6.28, 0, Math.PI / 2).scale(1, 0.6, 1).translate(x, GY + hh, z), grutaBrilho(c, 0.95), false)); }
    if (!f.sem) VL3.light(g, c, 0.5, 2.0, ox, 0.35, oz); },
  /* rampa de terra subindo para a boca, com estacas, corda e lanterna */
  grampa(g, f) { const terra = smat('terra', '#7a6448', { bump: 1.5 }), wd = smat('wood', '#5a3e24'), corda = smat(null, '#b8a070', { rough: 0.9 });
    const r = mk(new THREE.BoxGeometry(1.0, 0.1, 0.9), terra); r.position.set(0.1, 0.22, 0); r.rotation.z = 0.42; g.add(r); g.add(wbox(0.5, 0.2, 0.9, 0.35, 0.1, 0, terra));
    for (const z of [-0.42, 0.42]) { for (const x of [-0.35, 0.45]) g.add(wbox(0.05, 0.75, 0.05, x, 0.37 + (x > 0 ? 0.25 : 0), z, wd)); const c = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 5).rotateZ(Math.PI / 2 - 0.42).translate(0.05, 0.82, z), corda); g.add(c); }
    g.add(wbox(0.05, 1.2, 0.05, -0.38, 0.6, 0.42, wd)); g.add(wbox(0.25, 0.04, 0.04, -0.28, 1.18, 0.42, wd)); g.add(wbox(0.1, 0.14, 0.1, -0.18, 1.06, 0.42, smat(null, '#ffd890', { emissive: '#ffb050', ei: 1.8 }))); VL3.light(g, '#ffc070', 1.0, 3.0, -0.18, 1.06, 0.42); },
  /* redes de pesca amontoadas e boias de cortiça */
  gredes(g, f) { g.add(mk(new THREE.SphereGeometry(0.32, 10, 6, 0, 6.28, 0, Math.PI / 2).scale(1.2, 0.5, 1).translate(0, GY, 0), smat('cloth', '#6a6a52', { bump: 1.2 }))); for (let k = 0; k < 3; k++) g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).translate(-0.2 + k * 0.2, GY + 0.15, 0.2), smat(null, '#c8a060'))); }
};
if (typeof Nae !== 'undefined' && typeof furnX === 'function') Nae.gancho('furnX', 'gruta.moveis', function (next, g, f, C) { const B = GRUTA_M[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 7600);
/* chão de terra batida e paredes de rocha */
if (typeof Nae !== 'undefined' && typeof intMat === 'function') Nae.gancho('intMat', 'gruta.material', function (next, b, fl, k) { if (b && b.hdSub === 'gruta') return k === 'floor' ? smat('terra', '#5a4a38', { bump: 1.5 }) : k === 'wall' ? smat('caverna', '#4a443a', { bump: 1.2 }) : next(b, fl, k); return next(b, fl, k); }, 7600);
/* ---------------- CLIENTE: luz da gruta ----------------
   Debaixo da terra não há dia: a gruta é sempre escura, e quem ilumina é a fogueira, as velas do altar, da mesa e dos nichos,
   a lanterna da rampa (com a claridade da boca durante o dia), a poça e o musgo. */
function grutaDentro() { const me = G.me; return !!me && (me.fl || 0) === -1 && me.fb === grutaBi() && grutaBi() >= 0; }
const GRUTA_LUZ = { gfogo: [5.2, '255,130,50', 10, 1, 1], galtar: [3.0, '255,160,80', 22, 1, 0.9], gmesa: [2.2, '255,170,90', 20, 1, 0.75], gnicho: [1.5, '255,170,90', 24, 1, 0.6], grampa: [3.0, '255,200,120', 30, 1, 0.8], gpoca: [2.6, '80,200,200', 4, 0, 0.6], gmusgo: [1.7, '100,225,175', 4, 0, 0.5], gcova: [1.8, '255,170,90', 26, 1, 0.6] };
function grutaLuzes() { const bi = grutaBi(), b = BUILDINGS[bi], V = G.view; if (!b || !V) return []; const out = [], dz = (bldDims(b).H / floorsOf(b)) * HV; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } if (!L) return out;
  for (const f of L.F) { const S0 = GRUTA_LUZ[f.t]; if (!S0 || (f.t === 'gnicho' && !(f.c % 2)) || (f.t === 'gcova' && !f.c)) continue; const [x, y] = localToWorld(b, f.i + (f.w || 1) / 2, f.j + (f.h || 1) / 2), p = iso(x, y);
    out.push({ x: p.sx + V.ox, y: p.sy + V.oy - S0[2] + dz, r: S0[0] * 30, rt: S0[0], c: S0[1], a: S0[4], flick: S0[3] }); }
  const h = grutaHora(); if (h >= 6 && h < 19) { const s = stairWorld(b, -1), p = iso(s.L[0], s.L[1]); out.push({ x: p.sx + V.ox, y: p.sy + V.oy - 30 + dz, r: 100, rt: 3.4, c: '190,205,225', a: 0.55 }); }   /* claridade do dia entrando pela boca */
  return out; }
Nae.depois(() => {
  if (typeof vlDayFix === 'function') Nae.gancho('vlDayFix', 'gruta.escura', function (next, day) { const d = next(day); try { if (d && grutaDentro() && d.dark < 0.72) return Object.assign({}, d, { dark: 0.72, night: true }); } catch (e) { } return d; }, 7600);
  if (typeof luzMapDraw === 'function') Nae.gancho('luzMapDraw', 'gruta.luzes', function (next, ctx, vw, vh, day, now) { try { if (grutaDentro()) G.lights = (G.lights || []).filter(l => l.tch).concat(grutaLuzes()); } catch (e) { }   /* v1.312: a luz da tocha de quem está na gruta fica */ return next(ctx, vw, vh, day, now); }, 7620);
});
