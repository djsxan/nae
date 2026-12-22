// ============================================================
//  COLISEU DE NAE (Prancheta 22/12) — 41 × 37 casas (o dobro da área do primeiro desenho), oval, porta do público ao sul.
//  Referência: o Anfiteatro Flávio (Roma, 80 d.C.), com toques de Nae (bandeiras das cinco casas, brasão do rei).
//  Fachada: três ordens sobrepostas (toscana, jônica, coríntia) com meias-colunas de base, fuste com êntase e capitel, entablamento
//  de três faixas com friso e cornija com dentículos; arcos com arquivolta e pedra de fecho; números romanos nas entradas do térreo
//  (as quatro entradas dos eixos não têm número, como em Roma); grades de ferro; parapeitos e estátuas nos arcos de cima;
//  ático com pilastras coríntias, janelas e escudos de bronze alternados, consolas e mastros do toldo com flâmulas.
//  Atrás dos arcos: o corredor (ambulatório) com abóbada em cada andar e um segundo anel de arcos. Toldo (velarium) com cordas até
//  o anel do centro, recolhido sobre a entrada sul. Pórticos nas entradas norte (do rei, com brasão) e sul (com a inscrição).
//  Pedra com desgaste (base mais escura e com musgo, manchas de chuva, blocos de tons diferentes) pintado nos vértices.
//  As peças iguais de todos os arcos são juntadas numa malha só por material (colJunta), para poucas chamadas de desenho.
//  Medidas em casas (1 unidade = 1 casa); a origem é o canto noroeste do lote, x para leste e z para o sul.
// ============================================================
const COL3 = { a: 19.6, b: 17.6, vaos: 48, ordem: 3.4, atico: 2.0, esp: 0.95, base: 0.35, amb: 2.3, esp2: 0.7, ent: 0.62, pilar: 0.8, ped: 0.55,
  arena: [9.0, 6.2], podio: 1.5, degraus: 16, topoCavea: 8.6, uv: 0.14,
  cor: { trav: '#ddd0b0', corredor: '#a89878', marmore: '#efe9dd', areia: '#d9c08a', tabua: '#6a4a2a', toldo: ['#b8402a', '#ece2c8'], bronze: '#7d6a46', ferro: '#34302b', ouro: '#d4a843', sombra: '#231c14', corda: '#7a6646', rei: ['#7a1a1a', '#d4a843'] } };

/* juntador: cada peça entra já na posição do mundo; no fim vira uma malha por material (com cor por vértice e UV pelo mundo) */
function colJunta() {
  const B = new Map(), branco = [1, 1, 1];
  const prep = (geo, M, op) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (M) g.applyMatrix4(M); if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count, p = g.attributes.position;
    if (op && op.uv) wuv(g, op.uv); else if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    const c = new Float32Array(n * 3), f = op && op.cor; for (let i = 0; i < n; i++) { const k = f ? (typeof f === 'function' ? f(p.getX(i), p.getY(i), p.getZ(i)) : f) : branco; c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const une = L => { let n = 0; for (const g of L) n += g.attributes.position.count; const out = new THREE.BufferGeometry();
    for (const [nm, sz] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * sz); let o = 0; for (const g of L) { a.set(g.attributes[nm].array, o); o += g.attributes[nm].array.length; } out.setAttribute(nm, new THREE.BufferAttribute(a, sz)); } return out; };
  return { prep, une, add(mat, geo, M, op) { if (!B.has(mat)) B.set(mat, []); B.get(mat).push(prep(geo, M, op)); },
    monta(o, sombra = true) { let tris = 0; for (const [m, L] of B) { const g = une(L); g.computeBoundingSphere(); tris += g.attributes.position.count / 3; o.add(mk(g, m, sombra && !m.transparent)); } B.clear(); return tris; } };
}
/* números romanos e a inscrição, numa textura só (8 × 6 casas de número em cima, a inscrição embaixo) */
let _colTex = null;
function colTex() {
  if (_colTex) return _colTex;
  const c = document.createElement('canvas'); c.width = 2048; c.height = 640; const x = c.getContext('2d'), R = rng(2212);
  x.fillStyle = '#d6c9a6'; x.fillRect(0, 0, 2048, 640); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '60,48,30' : '255,250,235'},${0.05 + R() * 0.08})`; x.fillRect(R() * 2048, R() * 640, 1 + R() * 2, 1 + R() * 2); }
  const romano = n => { let s = ''; for (const [v, t] of [[40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += t; n -= v; } return s; };
  const grava = (t, cx, cy, px) => { x.font = `bold ${px}px "Times New Roman", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,248,230,0.55)'; x.fillText(t, cx + 1.5, cy + 2); x.fillStyle = '#3e321f'; x.fillText(t, cx, cy); };
  for (let i = 1; i <= 48; i++) { const col = (i - 1) % 8, row = Math.floor((i - 1) / 8); grava(romano(i), col * 256 + 128, row * 64 + 34, 46); }
  x.strokeStyle = 'rgba(62,50,31,0.6)'; x.lineWidth = 6; x.strokeRect(14, 398, 2020, 228); grava('COLISEV · DE · NAE', 1024, 470, 112); grava('PARA A GLÓRIA DA COROA E O POVO DE NAE', 1024, 575, 54);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return _colTex = t;
}
function mColiseu(b, night) {
  const o = grp(), w = b ? b.w : 41, h = b ? b.h : 37, cx = w / 2, cz = h / 2, C = COL3, cor = C.cor, PI = Math.PI, n = C.vaos, oh = C.ordem, J = colJunta();
  const lin = hex => { const q = new THREE.Color(hex).convertSRGBToLinear(); return [q.r, q.g, q.b]; };
  /* materiais */
  const trav = smat('stoneblock', cor.trav, { bump: 0.45, vc: true }), corr = smat('stoneblock', cor.corredor, { bump: 0.6, vc: true, side: THREE.DoubleSide }), marmore = smat('thmarble', cor.marmore, { bump: 0.3, rough: 0.5, vc: true }),
    bronze = smat(null, cor.bronze, { metal: 0.7, rough: 0.45, vc: true }), ferro = smat(null, cor.ferro, { metal: 0.6, rough: 0.55 }), ouro = smat(null, cor.ouro, { metal: 0.85, rough: 0.3 }), escuro = smat(null, cor.sombra, { rough: 1 }),
    pano = smat('cloth', '#ffffff', { bump: 0.3, side: THREE.DoubleSide, vc: true }), madeira = smat('oldplank', '#8a6a44', { bump: 0.8 }),
    letras = new THREE.MeshStandardMaterial({ map: colTex(), roughness: 0.85 }),
    areia = smat(null, cor.areia, { rough: 1 }), tabua = smat('oldplank', cor.tabua, { bump: 1.1 }), assento = smat('stoneblock', '#e6dcc2', { bump: 0.4 }), espelho = smat('stoneblock', '#8f7f5e', { bump: 0.9 });
  /* desgaste da pedra: ruído suave ao longo da fachada e da altura; base escura com musgo; manchas de chuva embaixo das cornijas */
  const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const rv = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (hs(xi, yi) * (1 - u) + hs(xi + 1, yi) * u) * (1 - v) + (hs(xi, yi + 1) * (1 - u) + hs(xi + 1, yi + 1) * u) * v; };
  const pedra = (x, y, z) => { const s = Math.atan2((z - cz) / C.b, (x - cx) / C.a) * 18.6, fy = ((y - C.base) % oh + oh) % oh / oh;
    let v = 0.84 + 0.16 * rv(s * 0.6, y * 0.5) + 0.07 * (rv(s * 2.9, y * 2.1) - 0.5) + 0.05 * (hs(Math.floor(s * 2.6), Math.floor(y * 2.7)) - 0.5);
    v -= Math.max(0, rv(s * 1.9, 7.7) - 0.52) * 0.5 * (1 - fy) * (y > 1 ? 1 : 0);   /* escorrido de chuva */
    if (y < 1.4) v *= 0.7 + 0.3 * (y / 1.4);
    const musgo = y < 0.9 && rv(s * 1.3, 3.1) > 0.45 ? (0.9 - y) * 0.5 : 0; return [v * (1 - musgo * 0.25), v * (0.985 - musgo * 0.05), v * (0.95 - musgo * 0.4)]; };
  const dentro = (x, y, z) => { const k = pedra(x, y, z); return [k[0] * 0.55, k[1] * 0.53, k[2] * 0.5]; };
  const brz = (x, y, z) => { const g = rv(x * 3 + z * 3, y * 4); return g > 0.55 ? [0.75, 1.05, 0.9] : [1, 1, 1]; };   /* pátina verde no bronze */
  /* divisão da elipse em vãos de mesmo comprimento; o vão 0 fica no meio do sul (12 = oeste, 24 = norte, 36 = leste) */
  const T = (() => { const N = 4096, L = new Float64Array(N + 1); let px = C.a, pz = 0; for (let i = 1; i <= N; i++) { const t = i / N * 2 * PI, x = Math.cos(t) * C.a, z = Math.sin(t) * C.b; L[i] = L[i - 1] + Math.hypot(x - px, z - pz); px = x; pz = z; }
    const tot = L[N], tDe = s => { s = ((s % tot) + tot) % tot; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return (lo + (s - L[lo]) / (L[hi] - L[lo])) / N * 2 * PI; };
    const R = []; for (let k = 0; k <= n; k++) { R.push(tDe(L[N / 4] + (k - 0.5) * tot / n)); if (k) while (R[k] < R[k - 1]) R[k] += 2 * PI; } return R; })();
  const quadro = (k, da) => { const A = C.a - da, Bb = C.b - da, t0 = T[k], t1 = T[k + 1], x0 = cx + Math.cos(t0) * A, z0 = cz + Math.sin(t0) * Bb, x1 = cx + Math.cos(t1) * A, z1 = cz + Math.sin(t1) * Bb;
    let dx = x1 - x0, dz = z1 - z0; const ww = Math.hypot(dx, dz); dx /= ww; dz /= ww; let nx = -dz, nz = dx; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    if (nx * (mx - cx) + nz * (mz - cz) < 0) { dx = -dx; dz = -dz; nx = -nx; nz = -nz; }
    return { M: new THREE.Matrix4().makeBasis(new THREE.Vector3(dx, 0, dz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(mx, 0, mz), w: ww, mx, mz, nx, nz, tc: (t0 + t1) / 2 }; };
  const Y = new THREE.Vector3(0, 1, 0), em = (q, x, y, z, ry, sx, sy, sz) => q.M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y, ry || 0), new THREE.Vector3(sx || 1, sy || sx || 1, sz || sx || 1)));
  const caixa = (q, mat, sx, sy, sz, x, y, z, op) => J.add(mat, new THREE.BoxGeometry(sx, sy, sz), em(q, x, y, z), op);
  const P = { uv: C.uv, cor: pedra }, PD = { uv: C.uv, cor: dentro };
  /* parede de um andar com o arco vazado */
  const paredeArco = (ww, hh, ow, ys, esp, janela) => { const s = new THREE.Shape(); s.moveTo(-ww / 2 - 0.012, 0); s.lineTo(ww / 2 + 0.012, 0); s.lineTo(ww / 2 + 0.012, hh); s.lineTo(-ww / 2 - 0.012, hh); s.lineTo(-ww / 2 - 0.012, 0);
    if (ow) { const f = new THREE.Path(); f.moveTo(-ow / 2, 0.02); f.lineTo(ow / 2, 0.02); f.lineTo(ow / 2, ys); f.absarc(0, ys, ow / 2, 0, PI, false); f.lineTo(-ow / 2, 0.02); s.holes.push(f); }
    if (janela) { const [jw, j0, j1] = janela, f = new THREE.Path(); f.moveTo(-jw / 2, j0); f.lineTo(jw / 2, j0); f.lineTo(jw / 2, j1); f.lineTo(-jw / 2, j1); f.lineTo(-jw / 2, j0); s.holes.push(f); }
    const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -esp / 2); return g; };
  const arquivolta = (ri, ro, dep) => { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, PI, false); s.lineTo(-ri, 0); s.absarc(0, 0, ri, PI, 0, true); s.lineTo(ro, 0); return new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: false, curveSegments: 16 }); };
  /* meias-colunas das três ordens (base ática, fuste com êntase, capitel toscano / jônico com volutas / coríntio com folhas de acanto) */
  const V2 = (r, y) => new THREE.Vector2(r, y);
  const coluna = (hh, ord, inteira) => { const c = [0.22, 0.22, 0.4][ord], L = [], ph = inteira ? [0, 2 * PI] : [-PI / 2, PI];
    const pf = [[0.205, 0], [0.205, 0.05], [0.19, 0.07], [0.2, 0.1], [0.194, 0.13], [0.172, 0.15], [0.17, 0.2], [0.176, (hh - c) * 0.36], [0.152, hh - c - 0.05], [0.165, hh - c - 0.04], [0.165, hh - c - 0.01], [0.15, hh - c]];
    if (ord === 0) pf.push([0.152, hh - c + 0.06], [0.2, hh - 0.1], [0.215, hh - 0.08]); else if (ord === 1) pf.push([0.17, hh - c + 0.08], [0.185, hh - 0.1], [0.17, hh - 0.08]); else pf.push([0.155, hh - c + 0.1], [0.185, hh - 0.14], [0.225, hh - 0.08]);
    L.push(J.prep(new THREE.LatheGeometry(pf.map(([r, y]) => V2(r, y)), 12, ph[0], ph[1])));
    const ab = new THREE.BoxGeometry(ord === 1 ? 0.44 : 0.5, 0.08, inteira ? 0.5 : 0.52); ab.translate(0, hh - 0.04, inteira ? 0 : 0); L.push(J.prep(ab));
    const pl = new THREE.BoxGeometry(0.46, 0.07, inteira ? 0.46 : 0.48); pl.translate(0, 0.035, 0); L.push(J.prep(pl));
    if (ord === 1) for (const sx of [-1, 1]) { const v = new THREE.TorusGeometry(0.055, 0.022, 6, 12); v.translate(sx * 0.19, hh - 0.15, 0.13); L.push(J.prep(v)); const e = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8); e.rotateZ(PI / 2); e.translate(0, hh - 0.12, 0.13); L.push(J.prep(e)); }
    if (ord === 2) for (const [yy, rr, nn] of [[hh - c + 0.13, 0.16, 7], [hh - c + 0.25, 0.18, 7]]) for (let i = 0; i < nn; i++) { const a = (inteira ? -PI : -PI / 2 * 0.92) + (i + 0.5) / nn * (inteira ? 2 * PI : PI * 0.92); const f = new THREE.ConeGeometry(0.05, 0.17, 4); f.rotateX(0.45); f.rotateY(a); f.translate(Math.sin(a) * rr, yy, Math.cos(a) * rr); L.push(J.prep(f)); }
    return J.une(L); };
  const hCol = [oh - C.ent, oh - C.ent - C.ped, oh - C.ent - C.ped], colG = [0, 1, 2].map(r => coluna(hCol[r], r, false));
  /* estátua (guerreiro com lança e escudo) sobre o parapeito dos arcos de cima */
  const estatua = (() => { const L = [], put = (g, x, y, z, rx, rz) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L.push(J.prep(g)); };
    put(new THREE.BoxGeometry(0.42, 0.16, 0.32), 0, 0.08, 0);
    put(new THREE.LatheGeometry([[0.001, 0], [0.17, 0], [0.19, 0.12], [0.15, 0.55], [0.13, 0.85], [0.16, 0.97], [0.001, 1.0]].map(([r, y]) => V2(r, y)), 12), 0, 0.16, 0);
    put(new THREE.CylinderGeometry(0.045, 0.05, 0.12, 8), 0, 1.2, 0); put(new THREE.SphereGeometry(0.088, 12, 9), 0, 1.3, 0.01); put(new THREE.CylinderGeometry(0.095, 0.09, 0.05, 12), 0, 1.38, 0);   /* pescoço, cabeça, elmo */
    put(new THREE.ConeGeometry(0.03, 0.12, 6), 0, 1.45, -0.02); put(new THREE.CylinderGeometry(0.17, 0.15, 0.08, 12), 0, 1.13, 0);
    put(new THREE.CylinderGeometry(0.035, 0.04, 0.5, 6), 0.2, 1.33, 0.02, 0, -0.35); put(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 5), 0.28, 1.05, 0.04); put(new THREE.ConeGeometry(0.03, 0.12, 4), 0.28, 1.86, 0.04);
    put(new THREE.CylinderGeometry(0.035, 0.04, 0.45, 6), -0.19, 0.93, 0.02, 0, 0.12); put(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14), -0.25, 0.86, 0.08, PI / 2);
    return J.une(L); })();
  /* entablamento: arquitrave de três faixas, friso, cornija com dentículos (só na frente) */
  const entabl = (q, y, ww, mat, op, dent) => { const fr = C.esp / 2; for (const [dy, hh, pr] of [[0, 0.07, 0.03], [0.07, 0.08, 0.05], [0.15, 0.09, 0.07], [0.24, 0.18, 0.02], [0.42, 0.04, 0.06], [0.46, 0.04, 0.1], [0.5, 0.08, 0.2], [0.58, 0.04, 0.24]]) caixa(q, mat, ww + 0.06, hh, 0.3 + pr, 0, y + dy + hh / 2, fr - 0.15 + pr / 2, op);
    if (dent) for (let x = -ww / 2 + 0.06; x < ww / 2; x += 0.13) caixa(q, mat, 0.06, 0.04, 0.06, x, y + 0.48, fr + 0.13, op); };
  const topoO = C.base + 3 * oh, topoF = topoO + C.atico, eixos = [0, 12, 24, 36], ehEixo = k => eixos.includes(k);
  const casas = typeof HOUSES !== 'undefined' ? HOUSES : [{ c1: '#1b2a3a', c2: '#d9dde2' }, { c1: '#5a1712', c2: '#e8b44a' }, { c1: '#33295a', c2: '#c9c2e8' }, { c1: '#21492f', c2: '#e4dcc0' }, { c1: '#4a3a22', c2: '#e8a33c' }];
  const pontaMastro = [];
  let numero = 0;
  for (let k = 0; k < n; k++) {
    const q = quadro(k, 0), ww = q.w, ow = ww - C.pilar, eixo = ehEixo(k), num = eixo ? 0 : ++numero;
    /* degraus da base, embaixo da fachada */
    caixa(q, trav, ww + 0.08, 0.2, C.esp + 0.9, 0, 0.1, 0.1, P); caixa(q, trav, ww + 0.06, 0.18, C.esp + 0.45, 0, 0.27, 0.05, P);
    for (let r = 0; r < 3; r++) {
      const y0 = C.base + r * oh, ys = oh - C.ent - 0.18 - ow / 2;   /* nascença do arco: o fecho fica logo abaixo do entablamento */
      J.add(trav, paredeArco(ww, oh, ow, ys, C.esp), em(q, 0, y0, 0), P);
      J.add(trav, arquivolta(ow / 2, ow / 2 + 0.13, 0.05), em(q, 0, y0 + ys, C.esp / 2), P);
      caixa(q, trav, 0.2, 0.3, 0.12, 0, y0 + ys + ow / 2 + 0.08, C.esp / 2 + 0.03, P);   /* pedra de fecho */
      for (const sx of [-1, 1]) caixa(q, trav, 0.2, 0.09, 0.07, sx * (ow / 2 + 0.1), y0 + ys - 0.02, C.esp / 2 + 0.03, P);   /* impostas */
      /* meia-coluna na divisa esquerda do vão (a da direita é do vão vizinho); nas ordens de cima, sobre pedestal */
      if (r) { caixa(q, trav, 0.5, C.ped, 0.5, -ww / 2, y0 + C.ped / 2, C.esp / 2, P); caixa(q, trav, 0.56, 0.06, 0.56, -ww / 2, y0 + C.ped - 0.03, C.esp / 2, P); caixa(q, trav, 0.56, 0.08, 0.56, -ww / 2, y0 + 0.04, C.esp / 2, P); }
      J.add(trav, colG[r], em(q, -ww / 2, y0 + (r ? C.ped : 0), C.esp / 2), P);
      entabl(q, y0 + oh - C.ent, ww, trav, P, r === 2);
      if (r === 0) {
        if (num) { /* número romano no friso */ const g = new THREE.PlaneGeometry(0.95, 0.17), uv = g.attributes.uv, col = (num - 1) % 8, row = Math.floor((num - 1) / 8); for (let i = 0; i < uv.count; i++) uv.setXY(i, (col + uv.getX(i)) / 8, 1 - (row + 1 - uv.getY(i)) * 64 / 640); J.add(letras, g, em(q, 0, y0 + oh - C.ent + 0.33, C.esp / 2 + 0.045)); }
        if (!eixo) { /* grade de ferro (cancela) até a nascença do arco, com pontas de lança */ for (let x = -ow / 2 + 0.1; x <= ow / 2 - 0.09; x += 0.15) { J.add(ferro, new THREE.CylinderGeometry(0.016, 0.016, ys - 0.05, 5), em(q, x, y0 + (ys - 0.05) / 2, 0.08)); J.add(ferro, new THREE.ConeGeometry(0.03, 0.1, 4), em(q, x, y0 + ys, 0.08)); }
          for (const yy of [0.35, ys * 0.55, ys - 0.12]) caixa(q, ferro, ow - 0.04, 0.035, 0.03, 0, y0 + yy, 0.08); }
      } else { /* parapeito e estátua */ caixa(q, trav, ow + 0.02, C.ped, 0.32, 0, y0 + C.ped / 2, 0.05, P); caixa(q, trav, ow + 0.08, 0.06, 0.4, 0, y0 + C.ped + 0.03, 0.05, P);
        J.add((k + r) % 2 ? bronze : marmore, estatua, em(q, 0, y0 + C.ped + 0.06, 0.05, 0, 0.95), (k + r) % 2 ? { uv: 1, cor: brz } : { uv: 1 }); }
      /* o corredor por trás: chão, abóbada abatida e o segundo anel de arcos */
      const qi = quadro(k, C.esp / 2 + C.amb + C.esp2 / 2), ow2 = qi.w - 0.85, ys2 = oh - 0.95 - ow2 / 2;
      J.add(corr, paredeArco(qi.w, oh, ow2, ys2, C.esp2), em(qi, 0, y0, 0), PD);
      if (r < 2 || true) { const alto = r === 2; J.add(escuro, new THREE.BoxGeometry(ow2, alto ? 1.0 : ys2 + ow2 * 0.4, 0.05), em(qi, 0, y0 + (alto ? 0.5 : (ys2 + ow2 * 0.4) / 2), -C.esp2 / 2 - 0.03)); }
      { const U = 4, Vn = 8, pos = [], a0 = new THREE.Vector3(-ww / 2, 0, -C.esp / 2).applyMatrix4(q.M), a1 = new THREE.Vector3(ww / 2, 0, -C.esp / 2).applyMatrix4(q.M), b0 = new THREE.Vector3(-qi.w / 2, 0, C.esp2 / 2).applyMatrix4(qi.M), b1 = new THREE.Vector3(qi.w / 2, 0, C.esp2 / 2).applyMatrix4(qi.M);
        const yb = y0 + oh - 0.75, sobe = 0.5, ponto = (u, v, chao) => { const A = a0.clone().lerp(a1, u), Bq = b0.clone().lerp(b1, u), f = chao ? v : (1 - Math.cos(PI * v)) / 2, p = A.lerp(Bq, f); p.y = chao ? y0 + 0.001 : yb + sobe * Math.sin(PI * v); return p; };
        for (const chao of [false, true]) for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const p00 = ponto(i / U, j / Vn, chao), p10 = ponto((i + 1) / U, j / Vn, chao), p01 = ponto(i / U, (j + 1) / Vn, chao), p11 = ponto((i + 1) / U, (j + 1) / Vn, chao); pos.push(p00, p10, p11, p00, p11, p01); }
        const g = new THREE.BufferGeometry().setFromPoints(pos); g.computeVertexNormals(); J.add(corr, g, null, PD);
        /* as paredes de cima da abóbada até o piso de cima (tímpanos) */
        J.add(corr, new THREE.BoxGeometry(ww, 0.75, 0.06), em(q, 0, y0 + oh - 0.375, -C.esp / 2 - 0.03), PD); }
    }
    /* ático: parede com janela (vãos ímpares) ou escudo de bronze (pares), pilastras coríntias, consolas e o mastro do toldo */
    J.add(trav, paredeArco(ww, C.atico, 0, 0, C.esp, k % 2 ? [0.44, 0.62, 1.12] : null), em(q, 0, topoO, 0), P);
    caixa(q, trav, ww + 0.06, 0.14, 0.42, 0, topoO + 0.07, C.esp / 2 - 0.1, P);
    caixa(q, trav, 0.34, C.atico - 0.5, 0.08, -ww / 2, topoO + 0.14 + (C.atico - 0.5) / 2, C.esp / 2 + 0.04, P); caixa(q, trav, 0.44, 0.17, 0.13, -ww / 2, topoO + C.atico - 0.44, C.esp / 2 + 0.06, P); caixa(q, trav, 0.42, 0.09, 0.12, -ww / 2, topoO + 0.19, C.esp / 2 + 0.05, P);
    if (k % 2) { J.add(escuro, new THREE.BoxGeometry(0.44, 0.5, 0.05), em(q, 0, topoO + 0.87, -C.esp / 2 + 0.1)); caixa(q, trav, 0.56, 0.06, 0.12, 0, topoO + 0.6, C.esp / 2 + 0.05, P); }
    else { const g = new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24); g.rotateX(PI / 2); J.add(bronze, g, em(q, 0, topoO + 0.9, C.esp / 2 + 0.03), { uv: 1, cor: brz }); const rb = new THREE.TorusGeometry(0.33, 0.03, 6, 24); J.add(bronze, rb, em(q, 0, topoO + 0.9, C.esp / 2 + 0.05), { uv: 1, cor: brz }); J.add(bronze, new THREE.SphereGeometry(0.08, 10, 8), em(q, 0, topoO + 0.9, C.esp / 2 + 0.07), { uv: 1, cor: brz }); }
    for (const x of [-ww * 0.3, 0, ww * 0.3]) caixa(q, trav, 0.15, 0.2, 0.2, x, topoO + C.atico - 0.62, C.esp / 2 + 0.1, P);
    for (const [dy, hh, pr] of [[C.atico - 0.24, 0.06, 0.08], [C.atico - 0.18, 0.12, 0.22], [C.atico - 0.06, 0.06, 0.26]]) caixa(q, trav, ww + 0.06, hh, 0.3 + pr, 0, topoO + dy + hh / 2, C.esp / 2 - 0.15 + pr / 2, P);
    J.add(madeira, new THREE.CylinderGeometry(0.045, 0.06, 2.8, 7), em(q, 0, topoO + C.atico - 0.62 + 1.4, C.esp / 2 + 0.1));
    const topo = new THREE.Vector3(0, topoF + 2.15, C.esp / 2 + 0.1).applyMatrix4(q.M); pontaMastro[k] = topo;
    { /* flâmula de duas cores na ponta do mastro (as cinco casas e o rei) */ const cs = k % 6 === 5 ? cor.rei : [casas[k % 6 % 5].c1, casas[k % 6 % 5].c2], g = new THREE.BufferGeometry(), y1 = topoF + 2.12;
      const pts = [[0.04, y1, 0], [0.04, y1 - 0.2, 0], [0.42, y1 - 0.12, 0.06], [0.04, y1 - 0.2, 0], [0.04, y1 - 0.4, 0], [0.42, y1 - 0.12, 0.06], [0.42, y1 - 0.12, 0.06], [0.8, y1 - 0.22, -0.02], [0.42, y1 - 0.24, 0.05]];
      g.setFromPoints(pts.map(([x, yy, z]) => new THREE.Vector3(x, yy, C.esp / 2 + 0.1 + z))); g.computeVertexNormals(); const c1 = lin(cs[0]), c2 = lin(cs[1]);
      J.add(pano, g, q.M, { cor: (x, yy) => yy > topoF + 2.12 - 0.19 ? c1 : c2 }); }
  }
  /* toldo: cordas dos mastros até o anel do centro; velas listradas com barriga entre as cordas; recolhido (enrolado) sobre o sul */
  { const yo = topoF + 1.95, yi = topoF - 0.7, yr = topoF - 0.95, fo = 0.985, fi = 0.7, fr = 0.47, Pt = (t, f, y) => new THREE.Vector3(cx + Math.cos(t) * C.a * f, y, cz + Math.sin(t) * C.b * f);
    const tc = k => (T[k] + T[k + 1]) / 2, aberto = t => Math.cos(t - PI / 2) > Math.cos(0.8), linhas = [], c0 = lin(cor.toldo[0]), c1 = lin(cor.toldo[1]), veu = new THREE.Group(); veu.userData.teto = true;
    for (let k = 0; k < n; k++) { const t = tc(k), A = pontaMastro[k], B = Pt(t, fo, yo), Ci = Pt(t, fi, yi), D = Pt(t, fr, yr); linhas.push(A, B, B, Ci, Ci, D); const t2 = tc((k + 1) % n) + (k + 1 === n ? 2 * PI : 0); linhas.push(D, Pt(t2, fr, yr));
      if (aberto(t) && aberto(t2)) { const g = new THREE.CylinderGeometry(0.09, 0.09, B.distanceTo(Pt(t, 0.84, yo - 0.7)), 7); g.rotateZ(PI / 2); const m = new THREE.Matrix4().lookAt(B, Pt(t, 0.84, yo - 0.7), Y), e = B.clone().add(Pt(t, 0.84, yo - 0.7)).multiplyScalar(0.5); m.setPosition(e); g.rotateY(PI / 2); J.add(pano, g, m, { cor: c1 }); continue; }
      const U = 5, Vn = 7, pos = [], pp = (u, v) => { const tt = t + (t2 - t) * u, p = Pt(tt, fo + (fi - fo) * v, yo + (yi - yo) * v); p.y -= 0.32 * Math.sin(PI * u) * (0.35 + 0.65 * Math.sin(PI * v)) + 0.15 * Math.sin(PI * v); return p; };
      for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const a = pp(i / U, j / Vn), b2 = pp((i + 1) / U, j / Vn), c = pp((i + 1) / U, (j + 1) / Vn), d = pp(i / U, (j + 1) / Vn); pos.push(a, b2, c, a, c, d); }
      const g = new THREE.BufferGeometry().setFromPoints(pos); g.computeVertexNormals(); J.add(pano, g, null, { uv: 0.5, cor: k % 2 ? c1 : c0 }); }
    const lg = new THREE.BufferGeometry().setFromPoints(linhas); o.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: cor.corda }))); }
  /* pórticos das entradas: norte (do rei: brasão com coroa, bandeiras) e sul (inscrição) */
  for (const k of [0, 24]) { const q = quadro(k, 0), y0 = C.base, zf = C.esp / 2, hh = oh - C.ent, col = coluna(hh, 0, true);
    for (const sx of [-1, 1]) { caixa(q, trav, 0.5, 0.12, 0.5, sx * 0.95, y0 + 0.06, zf + 1.3, P); J.add(trav, col, em(q, sx * 0.95, y0 + 0.12, zf + 1.3, 0, 1, (hh - 0.12) / hh, 1), P); }
    for (const [dy, hh2, pr] of [[0, 0.24, 0], [0.24, 0.18, 0.03], [0.42, 0.1, 0.08], [0.52, 0.1, 0.14]]) caixa(q, trav, 2.6 + pr * 2, hh2, 1.55 + pr, 0, y0 + hh + dy + hh2 / 2, zf + 0.775 + pr / 2, P);
    { const s = new THREE.Shape(); s.moveTo(-1.45, 0); s.lineTo(1.45, 0); s.lineTo(0, 0.72); s.lineTo(-1.45, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1.72, bevelEnabled: false }); J.add(trav, g, em(q, 0, y0 + hh + 0.62, zf - 0.05), P);
      const s2 = new THREE.Shape(); s2.moveTo(-1.25, 0); s2.lineTo(1.25, 0); s2.lineTo(0, 0.6); s2.lineTo(-1.25, 0); J.add(trav, new THREE.ExtrudeGeometry(s2, { depth: 0.05, bevelEnabled: false }), em(q, 0, y0 + hh + 0.66, zf + 1.68), { uv: C.uv, cor: (x, y, z) => pedra(x, y, z).map(v => v * 0.85) }); }
    caixa(q, trav, 3.0, 0.12, 0.6, 0, y0 + 0.06, zf + 1.6, P); caixa(q, trav, 3.2, 0.08, 0.8, 0, y0 - 0.06, zf + 1.75, P);   /* degraus do pórtico */
    if (k === 0) { const g = new THREE.PlaneGeometry(2.3, 0.24), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * 256 / 640); J.add(letras, g, em(q, 0, y0 + hh + 0.13, zf + 1.555)); }
    else { const d = new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24); d.rotateX(PI / 2); J.add(ouro, d, em(q, 0, y0 + hh + 0.92, zf + 1.74)); const cr = new THREE.CylinderGeometry(0.17, 0.15, 0.1, 16, 1, true); J.add(ouro, cr, em(q, 0, y0 + hh + 1.2, zf + 1.72));
      for (let i = 0; i < 5; i++) J.add(ouro, new THREE.ConeGeometry(0.03, 0.1, 5), em(q, -0.12 + i * 0.06, y0 + hh + 1.29, zf + 1.78));
      for (const sx of [-1, 1]) { /* as bandeiras do rei, penduradas do ático até o segundo andar, dos dois lados da entrada */ const g = new THREE.PlaneGeometry(1.1, 3.2, 3, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i); if (yy < -1.55 && Math.abs(x) < 0.2) p.setY(i, yy - 0.35); p.setZ(i, 0.04 * Math.sin(yy * 3 + sx)); }
        g.computeVertexNormals(); const r1 = lin(cor.rei[0]), r2 = lin(cor.rei[1]); J.add(pano, g, em(q, sx * 1.75, topoO - 1.6, zf + 0.33), { cor: (x, yy, z) => r1 }); J.add(ouro, new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).rotateZ(PI / 2), em(q, sx * 1.75, topoO + 0.02, zf + 0.33)); } } }
  /* bandeiras das cinco casas nos lados leste e oeste (penduradas sobre o terceiro andar) */
  [4, 8, 16, 20, 28, 32, 40, 44, 12, 36].forEach((k, i) => { const q = quadro(k, 0), cs = casas[i % 5], g = new THREE.PlaneGeometry(1.05, 2.7, 3, 7), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), yy = p.getY(j); if (yy < -1.3 && Math.abs(x) < 0.2) p.setY(j, yy - 0.3); p.setZ(j, 0.035 * Math.sin(yy * 3 + i)); }
    g.computeVertexNormals(); const a1 = lin(cs.c1), a2 = lin(cs.c2); J.add(pano, g, em(q, 0, topoO - 1.35, C.esp / 2 + 0.3), { cor: (x, yy, z) => { const l = new THREE.Vector3(x, yy, z).applyMatrix4(q.M.clone().invert()); return Math.abs(l.x) < 0.17 ? a2 : a1; } });
    J.add(bronze, new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6).rotateZ(PI / 2), em(q, 0, topoO + 0.02, C.esp / 2 + 0.3)); });
  /* por dentro (provisório até a etapa do interior): arquibancada, pódio, arena com alçapões e o camarote do rei */
  const add = (g, m, x, y, z, ry) => { const qq = mk(g, m); qq.position.set(x, y, z); if (ry) qq.rotation.y = ry; o.add(qq); return qq; };
  const uvs = (g, f) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * f, u.getY(i) * f); u.needsUpdate = true; return g; };
  const anel = (a0, b0, a1, b1, y0, hh, m) => { const s = new THREE.Shape(); s.absellipse(0, 0, a0, b0, 0, 2 * PI, false, 0); const f = new THREE.Path(); f.absellipse(0, 0, a1, b1, 0, 2 * PI, true, 0); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: hh, bevelEnabled: false, curveSegments: 96 }); uvs(g, 0.45); g.rotateX(-PI / 2); return add(g, m, cx, y0, cz); };
  const disco = (a0, b0, y0, m) => { const s = new THREE.Shape(); s.absellipse(0, 0, a0, b0, 0, 2 * PI, false, 0); const g = new THREE.ShapeGeometry(s, 96); uvs(g, 0.3); g.rotateX(-PI / 2); return add(g, m, cx, y0, cz); };
  const ai = C.a - C.esp / 2 - C.amb - C.esp2, bi = C.b - C.esp / 2 - C.amb - C.esp2, [ra, rb] = C.arena, nd = C.degraus, a1 = ra + 0.35, b1 = rb + 0.35;
  anel(C.a - C.esp / 2 + 0.02, C.b - C.esp / 2 + 0.02, ai + 0.02, bi + 0.02, 0, C.base, smat('stoneblock', cor.corredor, { bump: 0.6 }));   /* chão do corredor térreo */
  for (let i = 0; i < nd; i++) { const f = i / nd, f2 = (i + 1) / nd, hh = C.topoCavea - (C.topoCavea - C.podio - 0.2) * f; anel(ai + (a1 - ai) * f, bi + (b1 - bi) * f, ai + (a1 - ai) * f2 - 0.02, bi + (b1 - bi) * f2 - 0.02, 0, hh, i >= nd - 3 ? [smat('thmarble', cor.marmore, { bump: 0.3 }), smat('thmarble', '#c9c1b2', { bump: 0.3 })] : [assento, espelho]); }
  anel(ra + 0.35, rb + 0.35, ra, rb, 0, C.podio, smat('thmarble', cor.marmore, { bump: 0.3 })); anel(ra + 0.45, rb + 0.45, ra - 0.05, rb - 0.05, C.podio, 0.12, smat('stoneblock', cor.trav, { bump: 0.6 }));
  disco(ra, rb, 0.04, areia);
  for (const [dx, dz] of [[-5, -2.2], [5, -2.2], [-5, 2.2], [5, 2.2], [0, -3.8], [0, 3.8]]) add(new THREE.BoxGeometry(1.2, 0.04, 1.2), tabua, cx + dx, 0.07, cz + dz);
  for (const [dx, dz, ry] of [[ra + 0.1, 0, PI / 2], [-ra - 0.1, 0, PI / 2], [0, -rb - 0.1, 0], [0, rb + 0.1, 0]]) add(new THREE.BoxGeometry(2.0, C.podio * 0.85, 0.3), escuro, cx + dx, C.podio * 0.43, cz + dz, ry);
  { const z = cz - rb - 2.0, y = C.podio + 1.7, mr = smat('thmarble', cor.marmore, { bump: 0.3 }); add(new THREE.BoxGeometry(4.8, 0.3, 2.2), mr, cx, y, z); for (const sx of [-2.1, 2.1]) add(new THREE.CylinderGeometry(0.13, 0.13, 2.1, 10), mr, cx + sx, y + 1.15, z + 0.85); add(new THREE.BoxGeometry(5.0, 0.18, 2.5), smat('cloth', cor.rei[0], { bump: 0.3 }), cx, y + 2.25, z); }
  o.userData.tris = J.monta(o);
  return o; }
