// ============================================================
//  COLISEU DE NAE (protótipo da fachada, Prancheta 22/12) — 41 × 37 casas (o dobro da área do primeiro desenho, pedido do dono 22/12), oval, porta do público ao sul.
//  Referência: o Anfiteatro Flávio (Roma, 80 d.C.): três ordens de arcos (toscana, jônica e coríntia) com meias-colunas,
//  um ático fechado com janelinhas e pilastras, e os mastros do toldo (velarium) no alto. Travertino claro.
//  Por dentro: o anel do corredor (ambulatório), a arquibancada em degraus descendo até o pódio de mármore e a arena de
//  areia com os seis alçapões. Sem teto: quem está dentro vê o céu.
//  Medidas em casas (1 unidade = 1 casa); a origem é o canto noroeste do lote, x para leste e z para o sul.
// ============================================================
const COL3 = { a: 20.2, b: 18.1, vaos: 48, ordem: 3.4, atico: 2.0, esp: 0.95, arena: [11.4, 8.6], podio: 1.5, degraus: 16, topoCavea: 10.0, miolo: 1.5,
  cor: { trav: '#d9cba8', travE: '#b8a880', trav2: '#cfbf98', marmore: '#ece6da', areia: '#d9c08a', tabua: '#6a4a2a', toldo: ['#b8402a', '#e8dcc0'], bronze: '#8a6a3a', sombra: '#2a2218' } };
function mColiseu(b, night) {
  const o = grp(), w = b ? b.w : 41, h = b ? b.h : 37, cx = w / 2, cz = h / 2, C = COL3, cor = C.cor, PI = Math.PI;
  const trav = smat('stoneblock', cor.trav, { bump: 0.9 }), travE = smat('stoneblock', cor.travE, { bump: 1.0 }), trav2 = smat('stoneblock', cor.trav2, { bump: 0.7 }), marmore = smat('thmarble', cor.marmore, { bump: 0.3, rough: 0.5 }),
    areia = smat(null, cor.areia, { rough: 1 }), tabua = smat('oldplank', cor.tabua, { bump: 1.1 }), bronze = smat(null, cor.bronze, { metal: 0.6, rough: 0.4 }), escuro = smat(null, cor.sombra, { rough: 1 }), assento = smat('stoneblock', '#e6dcc2', { bump: 0.4 }), espelho = smat('stoneblock', '#8f7f5e', { bump: 0.9 }), pano = [smat('cloth', cor.toldo[0], { bump: 0.3, side: THREE.DoubleSide }), smat('cloth', cor.toldo[1], { bump: 0.3, side: THREE.DoubleSide })];
  const uvs = (g, f) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * f, u.getY(i) * f); u.needsUpdate = true; return g; };
  const add = (g, m, x, y, z, ry) => { const q = mk(g, m); q.position.set(x, y, z); if (ry) q.rotation.y = ry; o.add(q); return q; };
  /* anel elíptico sólido (degrau, piso, pódio): extrusão de uma elipse com furo */
  const anel = (a0, b0, a1, b1, y0, hh, m) => { const s = new THREE.Shape(); s.absellipse(0, 0, a0, b0, 0, 2 * PI, false, 0); const f = new THREE.Path(); f.absellipse(0, 0, a1, b1, 0, 2 * PI, true, 0); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: hh, bevelEnabled: false, curveSegments: 72 }); uvs(g, 0.45); g.rotateX(-PI / 2); return add(g, m, cx, y0, cz); };
  const disco = (a0, b0, y0, m) => { const s = new THREE.Shape(); s.absellipse(0, 0, a0, b0, 0, 2 * PI, false, 0); const g = new THREE.ShapeGeometry(s, 72); uvs(g, 0.3); g.rotateX(-PI / 2); return add(g, m, cx, y0, cz); };
  /* um vão da fachada: parede de uma ordem com o arco vazado (extrusão de um retângulo com furo em arco) */
  const n = C.vaos, per = 2 * PI * Math.sqrt((C.a * C.a + C.b * C.b) / 2), bw = per / n * 1.035, pw = 0.62, ow = bw - pw, oh = C.ordem, mola = oh * 0.5;
  const vaoGeo = (() => { const s = new THREE.Shape(); s.moveTo(-bw / 2, 0); s.lineTo(bw / 2, 0); s.lineTo(bw / 2, oh); s.lineTo(-bw / 2, oh); s.lineTo(-bw / 2, 0);
    const f = new THREE.Path(); f.moveTo(-ow / 2, 0.02); f.lineTo(ow / 2, 0.02); f.lineTo(ow / 2, mola); f.absarc(0, mola, ow / 2, 0, PI, false); f.lineTo(-ow / 2, 0.02); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: C.esp, bevelEnabled: false, curveSegments: 10 }); uvs(g, 0.5); g.translate(0, 0, -C.esp / 2); return g; })();
  const aticoGeo = (() => { const s = new THREE.Shape(); s.moveTo(-bw / 2, 0); s.lineTo(bw / 2, 0); s.lineTo(bw / 2, C.atico); s.lineTo(-bw / 2, C.atico); s.lineTo(-bw / 2, 0); const f = new THREE.Path(); f.moveTo(-0.22, 0.5); f.lineTo(0.22, 0.5); f.lineTo(0.22, 0.95); f.lineTo(-0.22, 0.95); f.lineTo(-0.22, 0.5); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: C.esp, bevelEnabled: false }); uvs(g, 0.5); g.translate(0, 0, -C.esp / 2); return g; })();
  const aticoLiso = new THREE.BoxGeometry(bw, C.atico, C.esp); aticoLiso.translate(0, C.atico / 2, 0);
  const cornija = new THREE.BoxGeometry(bw * 1.01, 0.2, C.esp + 0.24), base = new THREE.BoxGeometry(bw * 1.01, 0.32, C.esp + 0.36), coluna = [0.11, 0.1, 0.09].map((r, k) => new THREE.CylinderGeometry(r, r * 1.08, oh - 0.42, 10, 1, false, 0, PI)), capitel = new THREE.BoxGeometry(0.34, 0.14, 0.16), pilastra = new THREE.BoxGeometry(0.22, C.atico - 0.3, 0.06), mastro = new THREE.CylinderGeometry(0.05, 0.06, 2.0, 6), consola = new THREE.BoxGeometry(0.2, 0.16, 0.26), fundo = new THREE.BoxGeometry(ow * 0.98, oh * 0.9, 0.05);
  const topoFach = 0.3 + 3 * oh + C.atico;
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * 2 * PI, px = cx + Math.cos(t) * C.a, pz = cz + Math.sin(t) * C.b, nx = Math.cos(t) / C.a, nz = Math.sin(t) / C.b, ry = Math.atan2(nx, nz), g = grp(); g.position.set(px, 0, pz); g.rotation.y = ry; o.add(g);
    const p = (geo, m, x, y, z, rx) => { const q = mk(geo, m); q.position.set(x, y, z); if (rx) q.rotation.y = rx; g.add(q); return q; };
    const porta = Math.abs(Math.sin(t) - 1) < 0.02 || Math.abs(Math.sin(t) + 1) < 0.02 || Math.abs(Math.cos(t) - 1) < 0.015 || Math.abs(Math.cos(t) + 1) < 0.015;
    p(base, travE, 0, 0.16, 0);
    for (let r = 0; r < 3; r++) { const y0 = 0.3 + r * oh; p(vaoGeo, r ? trav : travE, 0, y0, 0); p(cornija, trav2, 0, y0 + oh, 0.0);
      p(fundo, escuro, 0, y0 + oh * 0.45, -C.esp * 0.2);   /* o escuro do corredor atrás do arco (nas portas, o túnel) */
      for (const sx of [-1, 1]) { const c = p(coluna[r], r ? trav : travE, sx * bw / 2, y0 + (oh - 0.42) / 2 + 0.12, C.esp / 2, 0); c.rotation.y = PI / 2 * 0 - PI / 2; p(capitel, trav2, sx * bw / 2, y0 + oh - 0.22, C.esp / 2 + 0.04); } }
    const ya = 0.3 + 3 * oh; p(k % 2 ? aticoGeo : aticoLiso, trav, 0, ya, 0); p(cornija, trav2, 0, ya + C.atico, 0); for (const sx of [-1, 1]) p(pilastra, trav2, sx * bw / 2, ya + C.atico / 2, C.esp / 2 + 0.02);
    if (k % 2 === 0) { p(consola, trav2, 0, ya + 0.35, C.esp / 2 + 0.1); p(mastro, bronze, 0, topoFach + 0.95, C.esp / 2 + 0.12); }
    if (porta && Math.abs(Math.sin(t) - 1) < 0.02) { /* a entrada do público (sul): placa de bronze no fecho do arco */ p(new THREE.BoxGeometry(0.7, 0.3, 0.06), bronze, 0, 0.3 + oh - 0.2, C.esp / 2 + 0.04); } }
  /* o toldo (velarium): faixas listradas presas nos mastros, cobrindo só a borda da arquibancada */
  for (let k = 0; k < n; k += 2) { const t0 = (k + 0.5) / n * 2 * PI, t1 = (k + 2.5) / n * 2 * PI, P = (t, ra, y) => new THREE.Vector3(cx + Math.cos(t) * C.a * ra, y, cz + Math.sin(t) * C.b * ra); if (Math.abs(Math.sin((t0 + t1) / 2) - 1) < 0.2) continue;   /* sobre a porta sul fica aberto */
    const g = new THREE.BufferGeometry(), A = P(t0, 1, topoFach + 1.7), B = P(t1, 1, topoFach + 1.7), C2 = P(t1, 0.7, topoFach - 0.2), D = P(t0, 0.7, topoFach - 0.2); g.setFromPoints([A, B, C2, A, C2, D]); g.computeVertexNormals(); const q = new THREE.Mesh(g, pano[(k / 2) % 2]); q.castShadow = true; o.add(q); }
  /* por dentro: piso do ambulatório, o topo da arquibancada, os degraus e o pódio */
  const ai = C.a - C.esp / 2 - 0.05, bi = C.b - C.esp / 2 - 0.05, [ra, rb] = C.arena;
  anel(ai, bi, ai - C.miolo, bi - C.miolo, 0.0, topoFach - C.atico - 0.25, marmore);   /* o miolo dos corredores, por trás da fachada */
  const nd = C.degraus, a0 = ai - C.miolo, b0 = bi - C.miolo, a1 = ra + 0.35, b1 = rb + 0.35;
  for (let i = 0; i < nd; i++) { const f = i / nd, f2 = (i + 1) / nd, hh = C.topoCavea - (C.topoCavea - C.podio - 0.2) * f; anel(a0 + (a1 - a0) * f, b0 + (b1 - b0) * f, a0 + (a1 - a0) * f2 - 0.02, b0 + (b1 - b0) * f2 - 0.02, 0, hh, i >= nd - 3 ? [marmore, smat('thmarble', '#c9c1b2', { bump: 0.3 })] : [assento, espelho]); }
  anel(ra + 0.35, rb + 0.35, ra, rb, 0, C.podio, marmore); anel(ra + 0.45, rb + 0.45, ra - 0.05, rb - 0.05, C.podio, 0.12, trav2);
  disco(ra, rb, 0.04, areia);
  for (const [dx, dz] of [[-6.4, -2.8], [6.4, -2.8], [-6.4, 2.8], [6.4, 2.8], [0, -5], [0, 5]]) add(new THREE.BoxGeometry(1.3, 0.04, 1.3), tabua, cx + dx, 0.07, cz + dz);   /* os alçapões */
  for (const [dx, dz, ry] of [[ra + 0.1, 0, PI / 2], [-ra - 0.1, 0, PI / 2], [0, -rb - 0.1, 0], [0, rb + 0.1, 0]]) add(new THREE.BoxGeometry(2.0, C.podio * 0.85, 0.3), escuro, cx + dx, C.podio * 0.43, cz + dz, ry);   /* as portas da arena no pódio */
  /* o camarote do rei (norte) */
  { const z = cz - rb - 2.2, y = C.podio + 1.7; add(new THREE.BoxGeometry(4.8, 0.3, 2.2), marmore, cx, y, z); for (const sx of [-2.1, 2.1]) add(new THREE.CylinderGeometry(0.13, 0.13, 2.1, 8), marmore, cx + sx, y + 1.15, z + 0.85); add(new THREE.BoxGeometry(5.0, 0.18, 2.5), pano[0], cx, y + 2.25, z); }
  return o; }
