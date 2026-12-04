// ============================================================
//  MOCHILAS (02/12, protótipo para aprovação): o inventário vira uma mochila nas costas.
//  5 tamanhos (referências): bolsa de cintura (bolsas de cinto do séc. XIV, Dordrecht) · saco de carregar (pintura de
//  Martebo, Gotland, séc. XIV: saco de linho de dois compartimentos, amarrado com corda) · mochila de couro (aba e
//  fivelas) · mochila de viajante (lona, fundo de couro, saco de dormir afivelado em cima, panela, lanterna, cantil) ·
//  armação de mascate (chapman's pack: armação de madeira com fardo, caixote e ferramentas penduradas).
//  Estilos (skins) mudam materiais e enfeites; qualquer personagem, jogador ou NPC, usa qualquer mochila de qualquer estilo. "f" = quanto está cheia (0 vazia, murcha; 1 estufada, com
//  coisas penduradas e saindo pela boca). buildPack devolve { back, hip } para prender no peito (costas) e na cintura.
// ============================================================
const PACK_SIZES = {
  cinto:    { n: 'Bolsa de cintura', slots: 16 },
  saco:     { n: 'Saco de viagem', slots: 24 },
  couro:    { n: 'Mochila de couro', slots: 36 },
  viajante: { n: 'Mochila de viajante', slots: 48 },
  armacao:  { n: 'Armação de mascate', slots: 64 },
};
const PACK_STYLES = {
  rustico:   { n: 'Rústica',   main: '#9a8566', main2: '#6e5a40', leather: '#6a4428', strap: '#4e3220', metal: '#b08a48', accent: '#8a3a2a', roll: '#7a6a58', rollB: '#4a3c30' },
  brasao:    { n: 'Brasonada', main: '#3a2c24', main2: '#2a201a', leather: '#2e221a', strap: '#1e1610', metal: '#c8ccd4', accent: '#7a1a1c', roll: '#5a1a1c', rollB: '#2a0e0e', badge: 1, studs: 1 },
  mata:      { n: 'Mateira',  main: '#5a6a3a', main2: '#3e4a28', leather: '#6a4a2a', strap: '#4a3220', metal: '#a08a58', accent: '#c8a060', roll: '#6a7a4a', rollB: '#3a4428', leaf: 1 },
  estrela:   { n: 'Estrelada',      main: '#3e2a5a', main2: '#2a1c40', leather: '#4a2c3a', strap: '#2e1a26', metal: '#d4a94a', accent: '#c8b070', roll: '#4a3a6a', rollB: '#2a2040', stars: 1, scroll: 1 },
  mar:       { n: 'Marinheira',    main: '#e2d8c0', main2: '#a8281a', leather: '#5a3a22', strap: '#8a7050', metal: '#c89a40', accent: '#1a1414', roll: '#a8281a', rollB: '#e2d8c0', stripes: 1, rope: 1 },
};
/* caixa macia (superelipsoide): e < 1 deixa mais quadrada com cantos redondos */
function softBoxG(w, h, d, e = 0.4, seg = 22, tp = 0) { return geo(`sbox${w}_${h}_${d}_${e}_${tp}`, () => { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position; const f = v => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < p.count; i++) { const yy = f(p.getY(i)), k = 1 - tp * (yy + 1) / 2, kd = 1 - tp * 1.3 * (yy + 1) / 2; p.setXYZ(i, f(p.getX(i)) * w / 2 * k, yy * h / 2, f(p.getZ(i)) * d / 2 * kd); } g.computeVertexNormals(); return g; }); }
/* saco torneado: perfil (raio, altura) girado */
function sackG(r, h, neck) { return geo(`sack${r}_${h}_${neck}`, () => { const pts = []; const N = 14; for (let i = 0; i <= N; i++) { const t = i / N, y = -h / 2 + t * h; let rr = t < 0.12 ? r * (0.55 + t / 0.12 * 0.4) : t < 0.7 ? r * (0.95 + Math.sin((t - 0.12) / 0.58 * Math.PI) * 0.08) : t < 0.86 ? r * (1 - (t - 0.7) / 0.16 * (1 - neck)) : r * (neck + (t - 0.86) / 0.14 * 0.22); pts.push(new THREE.Vector2(Math.max(0.004, rr), y)); }
  const g = new THREE.LatheGeometry(pts, 20); g.computeVertexNormals(); return g; }); }
const tubeG = (pts, r, key) => geo('tube' + key, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), 24, r, 6, false));
/* alças sobre os ombros (vão das costas até a frente do peito) */
function packStraps(G, S, M, metalM, wide) { for (const s of [-1, 1]) { const pts = [[s * 0.085, 0.2, -0.15], [s * 0.1, 0.315, -0.05], [s * 0.105, 0.29, 0.085], [s * 0.095, 0.12, 0.138], [s * 0.1, -0.06, 0.13]].map(p => [p[0] * S, p[1] * S, p[2] * S]);
  const t = new THREE.Mesh(tubeG(pts, (wide ? 0.016 : 0.012) * S, 'strap' + s + S + wide), M); t.scale.set(1, 1, 1); G.add(t); const bk = mesh(boxG(0.03 * S, 0.026 * S, 0.012 * S), metalM, s * 0.096 * S, 0.06 * S, 0.142 * S); G.add(bk); } }
function packRoll(G, S, st, len, r, x, y, z, rot = 0) { const rm = mat(st.roll, 'cloth'), rb = mat(st.rollB, 'cloth'), lm = mat(st.strap, 'leather');
  const R0 = new THREE.Group(); R0.position.set(x * S, y * S, z * S); R0.rotation.y = rot; const c = mesh(cylG(r * S, r * S, len * S, 16), rm); c.rotation.z = Math.PI / 2; R0.add(c);
  for (const sx of [-1, 1]) { const end = mesh(cylG(r * 0.82 * S, r * 0.82 * S, 0.006 * S, 16), rb, sx * (len / 2 + 0.002) * S, 0, 0); end.rotation.z = Math.PI / 2; R0.add(end); const sp = mesh(torG(r * 0.45 * S, 0.006 * S), rm, sx * (len / 2 + 0.004) * S, 0, 0); sp.rotation.y = Math.PI / 2; R0.add(sp);
    const tie = mesh(torG(r * 1.04 * S, 0.008 * S), lm, sx * len * 0.3 * S, 0, 0); tie.rotation.y = Math.PI / 2; R0.add(tie); }
  G.add(R0); return R0; }
function packPot(G, S, x, y, z) { const pm = mat('#3a3634', 'darkmetal'); const p = mesh(cylG(0.055 * S, 0.045 * S, 0.06 * S, 14), pm, x * S, y * S, z * S); G.add(p); const h = mesh(torG(0.05 * S, 0.004 * S, Math.PI), pm, x * S, (y + 0.03) * S, z * S); h.rotation.y = Math.PI / 2; G.add(h); const lid = mesh(cylG(0.057 * S, 0.057 * S, 0.008 * S, 14), pm, x * S, (y + 0.032) * S, z * S); G.add(lid); }
function packLantern(G, S, x, y, z) { const fm = mat('#2e2a26', 'darkmetal'), gm = mat('#ffd890', 'gem', { emissive: '#ffb040', emissiveIntensity: 0.9 });
  const L = new THREE.Group(); L.position.set(x * S, y * S, z * S); L.add(mesh(boxG(0.045 * S, 0.06 * S, 0.045 * S), gm)); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) L.add(mesh(boxG(0.006 * S, 0.07 * S, 0.006 * S), fm, a * 0.024 * S, 0, b * 0.024 * S));
  L.add(mesh(coneG(0.036 * S, 0.03 * S, 4), fm, 0, 0.048 * S, 0)); L.add(mesh(cylG(0.03 * S, 0.03 * S, 0.008 * S, 4), fm, 0, -0.034 * S, 0)); const r = mesh(torG(0.012 * S, 0.003 * S), fm, 0, 0.07 * S, 0); L.add(r); G.add(L); }
function packSkin(G, S, x, y, z, col) { const w = mesh(sphG(0.05 * S), mat(col || '#7a5434', 'leather'), x * S, y * S, z * S); w.scale.set(0.75, 1.2, 0.55); G.add(w); const n = mesh(cylG(0.012 * S, 0.016 * S, 0.03 * S, 8), mat('#c8b890', 'wood'), x * S, (y + 0.065) * S, z * S); G.add(n); }
function packStitch(G, S, w, x, y, z, col) { for (let k = 0; k < Math.round(w / 0.022); k++) G.add(mesh(boxG(0.009 * S, 0.0025 * S, 0.003 * S), mat(col, 'cloth'), (x - w / 2 + 0.011 + k * 0.022) * S, y * S, z * S)); }
function packBadge(G, S, st, x, y, z) { const b = mesh(boxG(0.07 * S, 0.08 * S, 0.008 * S), mat(st.accent, 'cloth'), x * S, y * S, z * S); G.add(b); const t = mesh(coneG(0.035 * S, 0.035 * S, 3), mat(st.accent, 'cloth'), x * S, (y - 0.055) * S, z * S); t.rotation.z = Math.PI; G.add(t);
  const em = mesh(boxG(0.022 * S, 0.022 * S, 0.006 * S), mat(st.metal, 'gold'), x * S, (y - 0.01) * S, (z - 0.006) * S); em.rotation.z = Math.PI / 4; G.add(em); }
/* corpo principal de uma mochila de caixa macia, com aba, fivelas, costuras e enfeites do estilo */
function packBody(G, S, st, w, h, d, f, opt = {}) { const dd = d * (0.42 + 0.58 * f), hh = h * (0.84 + 0.16 * f), tp = Math.round((1 - f) * 0.3 * 10) / 10, z = -0.13 - dd / 2 - 0.005, y = opt.y || 0.02, mainM = mat(st.main, opt.canvas ? 'cloth' : 'leather'), lM = mat(st.leather, 'leather'), sM = mat(st.strap, 'leather'), mM = mat(st.metal, st.metal === '#c8ccd4' ? 'metal' : 'gold');
  const body = mesh(softBoxG(w * S, hh * S, dd * S, f > 0.6 ? 0.42 : 0.34, 22, tp), mainM, 0, y * S, z * S); G.add(body);
  if (st.stripes) for (let k = -2; k <= 2; k += 2) { const sb = mesh(boxG(w * 1.002 * S, hh * 0.09 * S, dd * 1.01 * S), mat(st.main2, 'cloth'), 0, (y + k * hh * 0.11) * S, z * S); G.add(sb); }
  const bot = mesh(softBoxG(w * 1.03 * S, hh * 0.22 * S, dd * 1.04 * S, 0.3), lM, 0, (y - hh * 0.4) * S, z * S); G.add(bot);
  const back = z - dd / 2;   /* face de trás (a que se vê) */
  const flapH = hh * 0.46, flap = mesh(softBoxG(w * 1.04 * S, flapH * S, 0.03 * S, 0.3), lM, 0, (y + hh / 2 - flapH / 2 + 0.01) * S, (back - 0.004 - (1 - f) * 0.01) * S); flap.rotation.x = -0.08 - (1 - f) * 0.12; G.add(flap);
  const top = mesh(softBoxG(w * 1.04 * S, 0.035 * S, dd * 1.05 * S, 0.3), lM, 0, (y + hh / 2) * S, z * S); G.add(top);
  for (const s of [-1, 1]) { const sx = s * w * 0.26; const vs = mesh(boxG(0.026 * S, hh * 0.72 * S, 0.008 * S), sM, sx * S, (y + hh * 0.06) * S, (back - 0.024) * S); vs.rotation.x = -0.04; G.add(vs); const bk = mesh(boxG(0.034 * S, 0.03 * S, 0.01 * S), mM, sx * S, (y + hh * 0.5 - flapH - 0.005) * S, (back - 0.03) * S); G.add(bk);
    const hole = mesh(boxG(0.016 * S, 0.012 * S, 0.004 * S), mat('#141010', 'leather'), sx * S, (y + hh * 0.5 - flapH - 0.005) * S, (back - 0.036) * S); G.add(hole); }
  packStitch(G, S, w * 0.9, 0, y + hh / 2 - flapH + 0.012, back - 0.026, '#e8dcc0');
  if (opt.pocket) { const pk = mesh(softBoxG(w * 0.56 * S, hh * 0.3 * S, 0.05 * (0.6 + 0.4 * f) * S, 0.35), mainM, 0, (y - hh * 0.18) * S, (back - 0.02) * S); G.add(pk); const pf = mesh(softBoxG(w * 0.58 * S, hh * 0.12 * S, 0.02 * S, 0.3), lM, 0, (y - hh * 0.05) * S, (back - 0.045) * S); G.add(pf); G.add(mesh(boxG(0.03 * S, 0.026 * S, 0.008 * S), mM, 0, (y - hh * 0.09) * S, (back - 0.058) * S)); }
  if (opt.side) for (const s of [-1, 1]) { const sp = mesh(softBoxG(0.05 * (0.6 + 0.4 * f) * S, hh * 0.38 * S, dd * 0.6 * S, 0.35), mainM, s * (w / 2 + 0.018) * S, (y - hh * 0.12) * S, z * S); G.add(sp); }
  if (st.studs) for (let k = 0; k < 6; k++) G.add(mesh(sphG(0.008 * S), mM, (-w * 0.42 + k * w * 0.168) * S, (y - hh * 0.36) * S, (back - 0.012) * S));
  if (st.badge) packBadge(G, S, st, 0, y + hh * 0.3, back - 0.04);
  if (st.stars) for (const [sx, sy] of [[-0.06, 0.12], [0.05, 0.16], [0.0, 0.07], [0.08, 0.05]]) { const sr = mesh(boxG(0.014 * S, 0.014 * S, 0.004 * S), mat(st.accent, 'gold'), sx * w * 5 * S, (y + sy * hh * 2.2 - 0.04) * S, (back - 0.038) * S); sr.rotation.z = Math.PI / 4; G.add(sr); }
  if (st.leaf) { const lf = mesh(sphG(0.03 * S), mat(st.accent, 'leather'), 0, (y + hh * 0.3) * S, (back - 0.036) * S); lf.scale.set(0.55, 1.2, 0.2); lf.rotation.z = 0.5; G.add(lf); }
  if (st.rope) { const rp = mesh(torG(Math.max(w, dd) * 0.52 * S, 0.008 * S), mat('#b89a68', 'cloth'), 0, (y - hh * 0.1) * S, z * S); rp.rotation.x = Math.PI / 2; rp.scale.set(w / Math.max(w, dd), dd / Math.max(w, dd), 1); G.add(rp); }
  /* cheia: coisas saindo pela boca (pão, pergaminho, cabo de ferramenta) */
  if (f > 0.85) { G.add(mesh(capG(0.026 * S, 0.06 * S), mat('#c8904a', 'cloth'), -w * 0.22 * S, (y + hh / 2 + 0.03) * S, (z + 0.01) * S)); const tool = mesh(cylG(0.009 * S, 0.009 * S, 0.16 * S, 6), mat('#8a6a44', 'wood'), w * 0.24 * S, (y + hh / 2 + 0.05) * S, z * S); tool.rotation.z = -0.25; G.add(tool);
    if (st.scroll) { const sc = mesh(cylG(0.016 * S, 0.016 * S, 0.13 * S, 10), mat('#e8dcb8', 'cloth'), 0.02 * S, (y + hh / 2 + 0.05) * S, (z - 0.02) * S); sc.rotation.z = 0.35; G.add(sc); } }
  return { z, back, hh, dd, y }; }
function buildPack(sz, sk, f = 0.5, S = 1) {
  const st = PACK_STYLES[sk] || PACK_STYLES.rustico, back = new THREE.Group(), hip = new THREE.Group(); f = Math.max(0, Math.min(1, f));
  const sM = mat(st.strap, 'leather'), mM = mat(st.metal, st.metal === '#c8ccd4' ? 'metal' : 'gold');
  if (sz === 'cinto') {   /* bolsa de cintura: no quadril, atrás à direita, presa no cinto */
    const bM = mat(st.leather, 'leather'), d = 0.05 + 0.03 * f; const P = new THREE.Group(); P.position.set(0.16 * S, -0.1 * S, -0.06 * S); P.rotation.y = -0.9;
    P.add(mesh(softBoxG(0.11 * S, (0.1 + 0.02 * f) * S, d * S, 0.4), mat(st.main2 === '#a8281a' ? st.leather : st.main, 'leather')));
    const fl = mesh(softBoxG(0.118 * S, 0.06 * S, 0.016 * S, 0.3), bM, 0, 0.03 * S, (d / 2 + 0.004) * S); fl.rotation.x = 0.1; P.add(fl); P.add(mesh(sphG(0.01 * S), mM, 0, 0.005 * S, (d / 2 + 0.014) * S));
    P.add(mesh(boxG(0.03 * S, 0.05 * S, 0.012 * S), sM, 0, 0.065 * S, -0.01 * S));
    if (f > 0.6) { const kn = mesh(cylG(0.008 * S, 0.006 * S, 0.11 * S, 6), mat('#5a4030', 'wood'), 0.065 * S, -0.01 * S, 0); kn.rotation.z = 0.2; P.add(kn); }
    if (st.badge) packBadge(P, S, st, 0, -0.005, d / 2 + 0.02);
    hip.add(P); return { back, hip, n: PACK_SIZES[sz].n };
  }
  if (sz === 'saco') {   /* saco de linho amarrado com corda (Martebo) */
    const r = 0.15 * (0.68 + 0.32 * f), h = 0.44 * (0.86 + 0.14 * f), z = -0.13 - r * 0.62; const cM = mat(st.main, 'cloth');
    const sk2 = mesh(sackG(r * S, h * S, 0.34), cM, 0, 0.04 * S, z * S); sk2.scale.set(1.08, 1, 0.62 + 0.18 * f); sk2.rotation.x = 0.06; G0(back, sk2);
    const neckY = 0.04 + h * 0.36, rope = mat(st.rope ? '#b89a68' : '#a89070', 'cloth');
    const cin = mesh(torG(r * 0.36 * S, 0.01 * S), rope, 0, neckY * S, z * S); cin.rotation.x = Math.PI / 2; back.add(cin);
    for (const s of [-1, 1]) { const end = mesh(cylG(0.006 * S, 0.006 * S, 0.1 * S, 6), rope, s * 0.025 * S, (neckY - 0.05) * S, (z - r * 0.5) * S); end.rotation.z = s * 0.25; back.add(end); back.add(mesh(sphG(0.011 * S), rope, s * 0.037 * S, (neckY - 0.1) * S, (z - r * 0.52) * S)); }
    const patch = mesh(boxG(0.07 * S, 0.06 * S, 0.004 * S), mat(st.main2, 'cloth'), -0.04 * S, -0.02 * S, (z - r * 0.64 - 0.004) * S); patch.rotation.z = 0.12; back.add(patch); packStitch(back, S, 0.07, -0.04, 0.012, z - r * 0.64 - 0.008, '#3a2a1a');
    if (st.stripes) for (const yy of [-0.06, 0.04]) { const sb = mesh(torG(r * 1.02 * S, 0.012 * S), mat(st.main2, 'cloth'), 0, (0.04 + yy) * S, z * S); sb.rotation.x = Math.PI / 2; sb.scale.set(1.08, 0.66 + 0.16 * f, 1); back.add(sb); }
    if (st.badge) packBadge(back, S, st, 0.03, 0.06, z - r * 0.66);
    for (const s of [-1, 1]) { const pts = [[s * 0.06, neckY - 0.02, z + 0.02], [s * 0.1, 0.3, -0.06], [s * 0.105, 0.29, 0.085], [s * 0.095, 0.12, 0.138], [s * 0.09, -0.1, 0.11], [s * 0.08, -0.12, z + 0.05]].map(p => [p[0] * S, p[1] * S, p[2] * S]); back.add(new THREE.Mesh(tubeG(pts, 0.008 * S, 'rope' + s + S + f), rope)); }
    return { back, hip, n: PACK_SIZES[sz].n };
  }
  if (sz === 'couro') { const B = packBody(back, S, st, 0.34, 0.4, 0.19, f, { pocket: 1, y: 0.03 }); packStraps(back, S, sM, mM);
    if (f > 0.25) packRoll(back, S, st, 0.38, 0.05, 0, B.y - B.hh / 2 - 0.035, B.z, 0);
    if (f > 0.6) packSkin(back, S, -0.175, -0.02, B.z, st.leather);
    return { back, hip, n: PACK_SIZES[sz].n }; }
  if (sz === 'viajante') { const B = packBody(back, S, st, 0.38, 0.5, 0.22, f, { pocket: 1, side: 1, canvas: 1, y: 0.02 }); packStraps(back, S, sM, mM, 1);
    packRoll(back, S, st, 0.5, 0.066 + 0.012 * f, 0, B.y + B.hh / 2 + 0.065, B.z + 0.01, 0);
    if (f > 0.35) packSkin(back, S, -0.235, -0.04, B.z + 0.02, st.leather);
    if (f > 0.55) packPot(back, S, 0.24, -0.12, B.z);
    if (f > 0.7) packLantern(back, S, -0.245, 0.14, B.z - 0.02);
    if (f > 0.4) { const cup = mesh(cylG(0.022 * S, 0.018 * S, 0.035 * S, 10), mat('#8a8c92', 'metal'), 0.23 * S, 0.1 * S, B.z * S); back.add(cup); }
    return { back, hip, n: PACK_SIZES[sz].n }; }
  /* armação de mascate: armação de madeira acima da cabeça, fardo amarrado, caixote embaixo, ferramentas penduradas */
  const wM = mat('#7a5a3a', 'wood'), z = -0.24, rope = mat(st.rope ? '#b89a68' : '#a8946c', 'cloth');
  for (const s of [-1, 1]) { const pole = mesh(cylG(0.016 * S, 0.018 * S, 0.86 * S, 8), wM, s * 0.17 * S, 0.12 * S, z * S); back.add(pole); back.add(mesh(sphG(0.022 * S), wM, s * 0.17 * S, 0.555 * S, z * S)); }
  for (const yy of [-0.26, 0.0, 0.3, 0.5]) { const bar = mesh(cylG(0.012 * S, 0.012 * S, 0.36 * S, 8), wM, 0, yy * S, z * S); bar.rotation.z = Math.PI / 2; back.add(bar); }
  for (const s of [-1, 1]) { const arm = mesh(cylG(0.012 * S, 0.012 * S, 0.12 * S, 8), wM, s * 0.17 * S, -0.26 * S, (z + 0.06) * S); arm.rotation.x = Math.PI / 2; back.add(arm); }
  const crate = new THREE.Group(); crate.position.set(0, -0.15 * S, (z - 0.09) * S); const cw = mat('#9a7a52', 'wood'), cd = mat('#6a4e30', 'wood'); crate.add(mesh(boxG(0.32 * S, 0.17 * S, 0.17 * S), cw)); for (const yy of [-0.06, 0, 0.06]) crate.add(mesh(boxG(0.325 * S, 0.006 * S, 0.175 * S), cd, 0, yy * S, 0)); for (const s of [-1, 1]) crate.add(mesh(boxG(0.012 * S, 0.175 * S, 0.178 * S), cd, s * 0.155 * S, 0, 0)); back.add(crate);
  const bh = 0.2 + 0.14 * f, bd = 0.12 + 0.1 * f, bundle = mesh(softBoxG(0.34 * S, bh * S, bd * S, 0.5), mat(st.main, 'cloth'), 0, (0.0 + bh / 2 + 0.0) * S, (z - 0.03 - bd / 2) * S); back.add(bundle);
  if (st.stripes) for (const yy of [0.25, 0.75]) back.add(mesh(boxG(0.345 * S, bh * 0.12 * S, bd * 1.02 * S), mat(st.main2, 'cloth'), 0, bh * yy * S, (z - 0.03 - bd / 2) * S));
  { const bz = z - 0.03 - bd / 2; for (const xx of [-0.09, 0.09]) { back.add(mesh(boxG(0.016 * S, bh * 1.02 * S, 0.006 * S), rope, xx * S, bh / 2 * S, (bz - bd / 2 - 0.002) * S)); back.add(mesh(boxG(0.016 * S, 0.006 * S, bd * 1.02 * S), rope, xx * S, (bh + 0.002) * S, bz * S)); }
    back.add(mesh(boxG(0.345 * S, 0.016 * S, 0.006 * S), rope, 0, bh * 0.5 * S, (bz - bd / 2 - 0.003) * S)); for (const s of [-1, 1]) back.add(mesh(boxG(0.006 * S, 0.016 * S, bd * 1.02 * S), rope, s * 0.172 * S, bh * 0.5 * S, bz * S)); }
  if (st.badge) packBadge(back, S, st, 0, bh * 0.6, z - 0.04 - bd);
  if (st.stars || st.leaf) { const tag = mesh(boxG(0.05 * S, 0.05 * S, 0.004 * S), mat(st.accent, 'gold'), 0, bh * 0.55 * S, (z - 0.035 - bd) * S); tag.rotation.z = Math.PI / 4; back.add(tag); }
  packRoll(back, S, st, 0.44, 0.065, 0, bh + 0.06, z - 0.06, 0);
  if (f > 0.3) packPot(back, S, 0.235, 0.18, z - 0.04);
  if (f > 0.5) packLantern(back, S, -0.235, 0.34, z - 0.02);
  if (f > 0.45) packSkin(back, S, -0.235, 0.05, z - 0.03, st.leather);
  if (f > 0.7) { const ax = new THREE.Group(); ax.position.set(0.235 * S, -0.08 * S, (z - 0.02) * S); ax.add(mesh(cylG(0.009 * S, 0.009 * S, 0.22 * S, 6), wM)); ax.add(mesh(boxG(0.06 * S, 0.035 * S, 0.012 * S), mat('#8a8c92', 'metal'), 0.025 * S, 0.1 * S, 0)); ax.rotation.z = 0.12; back.add(ax); }
  if (f > 0.85) for (let k = 0; k < 3; k++) { const sc = mesh(cylG(0.014 * S, 0.014 * S, 0.12 * S, 8), mat(k % 2 ? '#e8dcb8' : '#c8a878', 'cloth'), (-0.08 + k * 0.08) * S, (bh + 0.12) * S, (z - 0.11) * S); sc.rotation.z = 0.4 - k * 0.4; back.add(sc); }
  packStraps(back, S, sM, mM, 1);
  return { back, hip, n: PACK_SIZES.armacao.n };
}
function G0(g, m) { g.add(m); return m; }

// ---------- no jogo (02/12): código, prender no boneco, poses de tirar/pôr, mochila no chão ----------
const PACK_SZ_K = Object.keys(PACK_SIZES), PACK_SK_K = Object.keys(PACK_STYLES);
/* código de 1 número: 0 = sem mochila; 1 + tamanho + estilo*8 + cheia(0..4)*64 */
const packCode = (sz, sk, fb) => { const a = PACK_SZ_K.indexOf(sz), b = Math.max(0, PACK_SK_K.indexOf(sk)); return a < 0 ? 0 : 1 + a + b * 8 + Math.max(0, Math.min(4, fb | 0)) * 64; };
const packDecode = c => { c = (c | 0) - 1; if (c < 0) return null; return { sz: PACK_SZ_K[c & 7] || 'saco', sk: PACK_SK_K[(c >> 3) & 7] || 'rustico', fb: (c >> 6) & 7, f: [0.1, 0.3, 0.5, 0.75, 1][(c >> 6) & 7] || 0.1 }; };
const PACK_BIG = { couro: 1, viajante: 1, armacao: 1 };
const _packG = typeof lruMap === 'function' ? lruMap(new Map(), 80) : new Map();
function packGroups(code) { let G = _packG.get(code); if (!G) { const d = packDecode(code); if (!d) return null; G = buildPack(d.sz, d.sk, d.f, 1); G.d = d; _packG.set(code, G); } return G; }
/* prende na hora da foto e solta depois (o boneco é compartilhado entre quem tem e quem não tem mochila) */
function packAttach(R, code, P) { const G = packGroups(code); if (!G || !R || !R.chest) return null; G.back.position.set(0, 0, 0); G.back.rotation.set(0, 0, 0); R.chest.add(G.back); R.spine.add(G.hip);
  const big = PACK_BIG[G.d.sz]; G._cape = R.cape ? R.cape.visible : null; if (R.cape && big) R.cape.visible = false; if (R.qv && big) { R.qv.position.set(0.13, -0.42, 0.02); R.qv.rotation.set(0, 0, 0.5); }
  if (P && P.pkA) packPoseR(G, P.pkA); return G; }
function packDetach(R, G) { if (!G) return; if (G.back.parent) G.back.parent.remove(G.back); if (G.hip.parent) G.hip.parent.remove(G.hip); if (R.cape && G._cape != null) R.cape.visible = G._cape; if (R.qv) { R.qv.position.set(0, 0, 0); R.qv.rotation.set(0, 0, 0); } }
/* tirar (k 'off') e pôr ('on', o mesmo ao contrário): quatro quadros — solta a fivela, tira de um ombro, passa para a frente, inclina e pousa */
const PACK_KF = [
  { aA: null, aB: null, tw: 0, tl: null, pk: [0, 0, 0, 0, 0, 0] },
  { aA: [0.9, -0.55, 1.9], aB: null, tw: 0, ht: 0.25, pk: [0, 0, 0, 0, 0, 0] },
  { aA: [0.4, 0.5, 1.2], aB: [-0.7, 0.25, 0.5], tw: 0.35, pk: [0.06, 0, 0, 0, -0.45, -0.15] },
  { aA: [0.3, 0.32, 0.2], aB: [0.25, 0.1, 0.5], tw: -0.15, pk: [-0.3, -0.36, 0.2, 0, -Math.PI / 2, 0] },
  { aA: [0.55, 0.12, 0.15], aB: [0.35, 0.12, 0.4], tw: 0, tl: 0.62, ht: -0.2, lA: [0.28, 0.35], lB: [0.12, 0.3], pk: [-0.3, -0.62, 0.36, 0, -Math.PI / 2, 0] } ];
function packKF(A) { const t = Math.max(0, Math.min(0.999, A.k === 'on' ? 1 - A.t : A.t)) * 4, i = Math.floor(t), u = t - i; return { a: PACK_KF[i], b: PACK_KF[i + 1], u }; }
const _lerp = (x, y, u) => x + (y - x) * u, _lv = (x, y, u) => x && y ? x.map((v, k) => _lerp(v, y[k], u)) : (y || x);
function packPoseQ(Q, A) { if (!A) return; const { a, b, u } = packKF(A); const pick = (k, base) => { const x = a[k] != null ? a[k] : base, y = b[k] != null ? b[k] : base; return Array.isArray(base) ? _lv(x, y, u) : _lerp(x, y, u); };
  Q.aA = pick('aA', Q.aA); Q.aB = pick('aB', Q.aB); Q.tw = pick('tw', Q.tw || 0); Q.tl = pick('tl', Q.tl || 0); Q.ht = pick('ht', Q.ht || 0); Q.lA = pick('lA', Q.lA); Q.lB = pick('lB', Q.lB); }
function packPoseR(G, A) { const { a, b, u } = packKF(A), p = _lv(a.pk, b.pk, u); G.back.position.set(p[0], p[1], p[2]); G.back.rotation.set(p[3], p[4], p[5]); }
/* mochila no chão (ou na mesa): figura própria, com a câmera e a luz do jogo */
const _packSp = typeof lruMap === 'function' ? lruMap(new Map(), 60) : new Map();
function packSprite(code) { let s = _packSp.get(code); if (s) return s; if (typeof R3 === 'undefined' || !R3.ok) return null; const G = packGroups(code); if (!G) return null;
  const { renderer, scene, cam, W, H } = R3, root = new THREE.Group(); G.back.position.set(0, 0, 0); G.back.rotation.set(0, 0.5, 0); root.add(G.back); root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(G.back); G.back.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y + 0.01, -(bb.min.z + bb.max.z) / 2); root.updateMatrixWorld(true);
  scene.add(root); renderer.render(scene, cam); scene.remove(root); root.remove(G.back); G.back.rotation.set(0, 0, 0); G.back.position.set(0, 0, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0); s = { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; _packSp.set(code, s); return s; }
