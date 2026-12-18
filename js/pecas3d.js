// ============================================================
//  PEÇAS EM 3D (17/12): cada peça de armadura tem forma própria, e não só outra cor.
//   pano: caimento e bordado · couro: costuras, tiras e fivelas · malha: anéis de verdade, com barra solta ·
//   ferro: chapas rebitadas e marteladas · aço: polido, com caneluras e fios de ouro.
//  As formas abraçam o corpo do herói (contorno de js/visual_novo.js, window.ROUPAK) e levam a marca
//  userData.peca = espaço ('cabeca', 'tronco', 'pernas', 'pes', 'maos'): o inventário usa a marca para acender e
//  clicar na própria peça. Entra depois de pcaAcaba (js/pecas.js), que só dava luva, nasal e greva simples.
// ============================================================
(function () {
  if (typeof THREE === 'undefined' || typeof buildHumanoid !== 'function' || typeof PCA === 'undefined' || typeof Nae === 'undefined') return;
  const PI = Math.PI, TX = {}, MT = new Map();

  /* ---------- texturas: relevo e mancha de cada material ---------- */
  function tex(k) {
    if (TX[k]) return TX[k];
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
    let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, g = v => { v = Math.max(0, Math.min(255, v | 0)); return 'rgb(' + v + ',' + v + ',' + v + ')'; };
    x.fillStyle = g(150); x.fillRect(0, 0, N, N);
    if (k === 'pano') {
      for (let i = 0; i < N; i += 4) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(i, 0, 1, N); x.fillRect(0, i, N, 1); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(i + 2, 0, 1, N); x.fillRect(0, i + 2, N, 1); }
    } else if (k === 'acolchoado') {
      for (let i = 0; i < 4; i++) { const gr = x.createLinearGradient(i * 64, 0, i * 64 + 64, 0); gr.addColorStop(0, g(40)); gr.addColorStop(0.2, g(170)); gr.addColorStop(0.5, g(235)); gr.addColorStop(0.8, g(170)); gr.addColorStop(1, g(40)); x.fillStyle = gr; x.fillRect(i * 64, 0, 64, N); }
      for (let i = 0; i < 4; i++) for (let y = 8; y < N; y += 16) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(i * 64 - 1, y, 3, 7); }
    } else if (k === 'couro') {
      for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.1)'; x.beginPath(); x.ellipse(r() * N, r() * N, 1 + r() * 4, 1 + r() * 2.4, r() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1; x.beginPath(); let a = r() * N, b = r() * N; x.moveTo(a, b); for (let j = 0; j < 5; j++) x.lineTo(a += (r() - 0.5) * 40, b += (r() - 0.5) * 40); x.stroke(); }
    } else if (k === 'malha') {
      x.fillStyle = g(26); x.fillRect(0, 0, N, N); const D = 32;
      for (let j = -1; j <= N / 16; j++) for (let i = -1; i <= N / D; i++) { const cx = i * D + (j % 2 ? D / 2 : 0) + D / 2, cy = j * 16 + 8;
        x.lineWidth = 7; x.strokeStyle = g(95); x.beginPath(); x.arc(cx, cy + 2, 12, 0, 7); x.stroke(); x.lineWidth = 4; x.strokeStyle = g(215); x.beginPath(); x.arc(cx, cy, 12, 0, 7); x.stroke(); x.lineWidth = 2; x.strokeStyle = g(255); x.beginPath(); x.arc(cx, cy - 1, 12, PI * 1.1, PI * 1.7); x.stroke(); }
    } else if (k === 'ferro') {
      for (let i = 0; i < 170; i++) { const a = r() * N, b = r() * N, R = 8 + r() * 18, gr = x.createRadialGradient(a, b, 0, a, b, R); gr.addColorStop(0, 'rgba(0,0,0,.2)'); gr.addColorStop(0.75, 'rgba(255,255,255,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(a, b, R, 0, 7); x.fill(); }
    } else if (k === 'bronze') {   /* v1.360: bronze martelado, marcas finas e um pouco de pátina */
      for (let i = 0; i < 320; i++) { const a = r() * N, b = r() * N, R = 4 + r() * 9, gr = x.createRadialGradient(a, b, 0, a, b, R); gr.addColorStop(0, 'rgba(0,0,0,.16)'); gr.addColorStop(0.7, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(a, b, R, 0, 7); x.fill(); }
      for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 2 + r() * 3; x.beginPath(); let a = r() * N, b = 0; x.moveTo(a, b); for (let j = 0; j < 8; j++) x.lineTo(a += (r() - 0.5) * 18, b += N / 8); x.stroke(); }
    } else if (k === 'aco') {
      for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.06 + ')'; x.fillRect(0, r() * N, N, 1); }
      x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const a = i * 64 + 32; x.beginPath(); for (let y = 0; y <= N; y += 4) { const u = a + Math.sin(y / N * PI * 4) * 11; y ? x.lineTo(u, y) : x.moveTo(u, y); } x.stroke(); for (let y = 16; y < N; y += 32) { x.beginPath(); x.arc(a + Math.sin(y / N * PI * 4) * 11 + (y % 64 ? 8 : -8), y, 5, 0, 5); x.stroke(); } }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (TX[k] = t);
  }
  const cor = h => new THREE.Color(h).convertSRGBToLinear();
  const BASE = { pano: [0, 0.95, 0.3], acolchoado: [0, 0.92, 1.1], couro: [0.02, 0.7, 0.4], malha: [0.8, 0.5, 0.9], ferro: [0.82, 0.48, 0.35], aco: [0.95, 0.24, 0.2], bronze: [0.85, 0.46, 0.34], ouro: [1, 0.26, 0], liso: [0, 0.8, 0] };
  function mt(k, hex, o = {}) {
    { const tr = globalThis.PC3_TROCA && globalThis.PC3_TROCA[k]; if (tr) { k = tr[0]; hex = tr[1]; } }   /* só para fotos de amostra de material (tools/arte/pecas-foto.js) */
    const key = k + hex + JSON.stringify(o); if (MT.has(key)) return MT.get(key);
    const B = BASE[k] || BASE.liso, T = k === 'ouro' || k === 'liso' ? null : tex(k);
    const m = new THREE.MeshStandardMaterial(Object.assign({ color: cor(hex), metalness: B[0], roughness: B[1], side: THREE.DoubleSide }, T ? { bumpMap: T, bumpScale: B[2] * 0.01 } : {}, k === 'malha' ? { map: T } : {}, { envMapIntensity: B[0] > 0.5 ? 0.55 : 0.4 }, o));
    MT.set(key, m); return m;
  }

  /* ---------- formas ---------- */
  /* casca em volta do tronco: de yT a yB (coordenada da coluna); off(y, ângulo) é a folga; corta(y, ângulo) deixa aberto */
  function casca(P, S, yT, yB, off, o = {}) {
    const RK = window.ROUPAK, M = o.M || 72, NR = o.N || 26, zc = -0.004, pos = [], uv = [], idx = [], fo = typeof off === 'function' ? off : () => off; let prev = null;
    for (let i = 0; i <= NR; i++) { const y = yT + (yB - yT) * i / NR, r = RK.polarMax(RK.bodyPts(P, y, !!o.pernas), zc, M), cur = [];
      for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI; let rr = (r[j % M] || 0.1) + fo(y, a); if (o.pende != null && prev && y < o.pende) rr = Math.max(rr, prev[j]); cur.push(rr); pos.push(rr * Math.cos(a) * S, y * S, (zc + rr * Math.sin(a)) * S); uv.push(j / M * (o.u || 6), i / NR * (o.v || 4)); }
      prev = cur; }
    for (let i = 0; i < NR; i++) for (let j = 0; j < M; j++) { if (o.corta && o.corta(yT + (yB - yT) * (i + 0.5) / NR, (j + 0.5) / M * 2 * PI)) continue; const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i <= NR; i++) { const a = i * (M + 1), b = a + M, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  /* torno: pts = [[altura, raio], ...] */
  const torno = (pts, S, seg = 22, u = 3, v = 2, arco, ini) => { const L = pts.slice().sort((a, b) => a[0] - b[0]).map(p => new THREE.Vector2(p[1] * S, p[0] * S)), g = new THREE.LatheGeometry(L, seg, ini || 0, arco || 2 * PI), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) * u, t.getY(i) * v); return g; };
  const caixa = (w, h, d, S) => new THREE.BoxGeometry(w * S, h * S, d * S), bola = (r, S, a = 14, b = 10) => new THREE.SphereGeometry(r * S, a, b), meia = (r, S) => new THREE.SphereGeometry(r * S, 18, 10, 0, 2 * PI, 0, PI * 0.5), aro = (r, t, S, seg = 28, arc) => new THREE.TorusGeometry(r * S, t * S, 6, seg, arc || 2 * PI);
  function novo(pai, espaco) {
    const g = new THREE.Group(); g.userData.peca = espaco; g.name = 'pc3'; pai.add(g);
    const p = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (s) o.scale.set(s[0], s[1], s[2]); o.userData.peca = espaco; g.add(o); return o; };
    return { g, p };
  }
  const rebites = (p, S, m, n, r, y, a0 = 0, a1 = 2 * PI, t = 0.007, zs = 1) => { const G = bola(t, S, 6, 5), volta = a1 - a0 > 6.2; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (volta ? n : Math.max(1, n - 1)); p(G, m, Math.cos(a) * r * S, y * S, Math.sin(a) * r * zs * S); } };
  const fivela = (p, S, x, y, z, ry = 0, k = 1) => { const m = mt('ouro', '#b08a3e'); p(aro(0.017 * k, 0.004 * k, S, 4), m, x * S, y * S, z * S, 0, ry, PI / 4); p(caixa(0.004, 0.026 * k, 0.004, S), m, x * S, y * S, (z + 0.002) * S, 0, ry, 0); };
  /* raio do corpo na altura y, na direção a */
  const raio = (P, y, a = PI / 2, pernas) => { const RK = window.ROUPAK, r = RK.polarMax(RK.bodyPts(P, y, !!pernas), -0.004, 96); return r[((Math.round(a / (2 * PI) * 96) % 96) + 96) % 96]; };
  const OURO = '#d4a94a', TIRA = '#2a190d';

  /* ---------- tronco ---------- */
  /* ombreira de lâminas sobrepostas, do ombro para o braço */
  function ombreira(R, S, lado, o) {
    const A = lado < 0 ? R.A : R.B, { p } = novo(A.sh, 'tronco'), n = o.n || 3;
    for (let k = 0; k < n; k++) { const r = (o.r || 0.098) - k * 0.006, rz = -lado * (0.22 + k * 0.1), y = 0.012 - k * 0.034;
      p(new THREE.SphereGeometry(r * S, 22, 10, 0, 2 * PI, 0, PI * 0.46), o.m, lado * (0.004 + k * 0.004) * S, y * S, 0, 0, 0, rz, [1.04, 0.92, 1.06]);
      if (o.fio) p(new THREE.TorusGeometry(r * 0.99 * S, 0.0045 * S, 6, 34).rotateX(PI / 2), o.fio, lado * (0.004 + k * 0.004) * S, (y + 0.011) * S, 0, 0, 0, rz, [1.04, 1, 1.06]); }
    if (o.reb) for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45; p(bola(0.0065, S, 6, 5), o.reb, lado * Math.cos(a) * 0.1 * S, 0.028 * S, Math.sin(a) * 0.1 * S); }
    if (o.crista) p(aro(0.072, 0.012, S, 20, PI * 0.9), o.m, 0, 0.06 * S, 0, 0, PI / 2, 0.15);
  }
  function mangas(R, S, m, r0, r1, yFim, nf) { for (const A of [R.A, R.B]) { const { p } = novo(A.sh, 'tronco'); p(torno([[0.03, r0 * 0.72], [0.012, r0 * 0.98], [-0.05, r0], [-0.16, (r0 + r1) / 2], [yFim, r1]], S, 24, nf || 4, 3), m); } }
  const CARGA = { valcarne: 'wolf', draemor: 'wyvern', moranthe: 'owl', thornvale: 'boar', solmire: 'eclipse' };
  const TR = {
    pc_gibao(R, L, S, P) {
      const { p } = novo(R.spine, 'tronco'), m = mt('acolchoado', '#8a7650'), b = mt('pano', '#4e3a22');
      p(casca(P, S, 0.546, -0.24, (y, a) => 0.016 + 0.01 * Math.max(0, -y) + 0.004 * Math.abs(Math.sin(a * 13)), { u: 5, v: 4, pende: -0.06 }), m);
      p(torno([[0.535, 0.078], [0.575, 0.08]], S, 24, 4, 1), b, 0, 0, -0.006 * S);
      for (let k = 0; k < 6; k++) { const y = 0.4 - k * 0.085, z = raio(P, y); p(caixa(0.046, 0.012, 0.008, S), b, 0, y * S, (z + 0.022) * S); p(bola(0.0075, S, 8, 6), mt('ouro', '#a88a4a'), 0.026 * S, y * S, (z + 0.024) * S); }
      mangas(R, S, m, 0.084, 0.072, -0.27); p(casca(P, S, -0.215, -0.245, 0.028, { N: 2 }), b);
    },
    pc_manto(R, L, S, P) {   /* romeira sobre os ombros, estola bordada, gola alta e o broche */
      const { p } = novo(R.spine, 'tronco'), c = (L.accent && L.accent.hex) || '#3a3a5a', m = mt('pano', c), esc = mt('pano', '#1e1a24'), ou = mt('ouro', OURO), RK = window.ROUPAK;
      p(casca(P, S, 0.53, 0.28, (y, a) => { const t = (0.53 - y) / 0.25; return 0.022 + 0.085 * Math.pow(t, 1.1) * (0.5 + 0.5 * Math.abs(Math.cos(a))) + 0.005 * Math.sin(a * 11) * t; }, { u: 5, v: 2, pende: 0.5 }), esc);
      const saia = y => y < 0 ? 0.12 + 0.11 * Math.min(1, -y / 0.8) : 0;
      for (const s of [-1, 1]) { p(RK.panelG(P, 0.47, -0.6, () => 0.024, 0.036, S, (x, y) => saia(y)), mt('pano', '#d8c48a'), s * 0.05 * S);
        for (let k = 0; k < 7; k++) { const y = 0.36 - k * 0.15, z = Math.max(raio(P, Math.max(-0.28, y)), saia(y)); p(caixa(0.02, 0.02, 0.004, S), ou, s * 0.05 * S, y * S, (z + 0.039) * S, 0, 0, PI / 4); } }
      p(torno([[0.5, 0.082], [0.55, 0.096], [0.585, 0.1]], S, 24, 4, 1, PI * 1.5, PI * 0.25), m, 0, 0, -0.006 * S);
      const z = raio(P, 0.44); p(bola(0.016, S), mt('liso', '#7fc6ff', { emissive: cor('#3a8ad8'), emissiveIntensity: 0.8, roughness: 0.1 }), 0, 0.44 * S, (z + 0.04) * S); p(aro(0.019, 0.005, S), ou, 0, 0.44 * S, (z + 0.036) * S);
    },
    pc_corselete(R, L, S, P) {
      const { p } = novo(R.spine, 'tronco'), m = mt('couro', '#4a2e18'), e = mt('couro', '#26170c'), f = mt('ferro', '#8a8e96'), zc = -0.004;
      p(casca(P, S, 0.475, -0.1, (y, a) => 0.014 + 0.006 * Math.max(0, Math.sin(a)) * (y > 0.1 ? 1 : 0.4), { u: 3, v: 2.4, corta: (y, a) => y > 0.39 && Math.abs(Math.cos(a)) > 0.86 }), m);
      for (const y of [0.29, 0.16, 0.03]) { p(casca(P, S, y + 0.017, y - 0.017, 0.021, { N: 2, u: 8, v: 0.3 }), e); fivela(p, S, 0.058, y, raio(P, y, PI / 2 - 0.35) * 0.94 + 0.018, 0.25);
        for (const s of [-1, 1]) { const a = PI / 2 - s * 0.75, q = raio(P, y, a) + 0.022; p(bola(0.0065, S, 6, 5), f, Math.cos(a) * q * S, y * S, (zc + Math.sin(a) * q) * S); } }
      for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) { const y = 0.4 - k * 0.026; p(caixa(0.003, 0.014, 0.003, S), mt('liso', '#d8c8a0'), s * 0.013 * S, y * S, (raio(P, y) + 0.021) * S, 0, 0, s * 0.5); } p(caixa(0.05, 0.012, 0.16, S), e, s * 0.125 * S, 0.487 * S, 0, 0, 0, -s * 0.2); }
      for (let k = 0; k < 15; k++) { const a = k / 15 * 2 * PI, q = raio(P, -0.12, a) + 0.026; p(caixa(0.05, 0.15, 0.009, S), k % 2 ? m : e, Math.cos(a) * q * S, -0.195 * S, (zc + Math.sin(a) * q) * S, 0, PI / 2 - a, 0); p(bola(0.0075, S, 6, 5), f, Math.cos(a) * (q + 0.007) * S, -0.25 * S, (zc + Math.sin(a) * (q + 0.007)) * S); }   /* saiote de tiras com tachas */
      for (const l of [-1, 1]) ombreira(R, S, l, { m, n: 2, r: 0.09, reb: f });
    },
    pc_cota(R, L, S, P, casa) {
      const { p } = novo(R.spine, 'tronco'), m = mt('malha', '#7c828c'), b = mt('couro', TIRA);
      p(casca(P, S, 0.546, -0.36, (y, a) => 0.013 + (y < -0.1 ? 0.05 * (-0.1 - y) + 0.006 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 7, v: 9, N: 34, pernas: 1, pende: -0.12 }), m);
      mangas(R, S, m, 0.082, 0.076, -0.24, 3.4); p(torno([[0.53, 0.08], [0.56, 0.072]], S, 24, 3, 0.6), m, 0, 0, -0.006 * S);
      if (!casa) { p(casca(P, S, -0.035, -0.08, 0.024, { N: 2, u: 8, v: 0.4 }), b); fivela(p, S, 0, -0.057, raio(P, -0.057) + 0.026, 0, 1.5); return; }
      /* sobreveste da casa: tabardo nas cores, com o emblema no peito */
      const h = PCA.casa[casa], RK = window.ROUPAK, tc = mt('pano', h.c1), bd = mt('pano', h.c2);
      p(RK.panelG(P, 0.475, -0.42, y => 0.135 + (y < -0.05 ? 0.08 * (-0.05 - y) : 0), 0.024, S), tc); p(casca(P, S, 0.475, -0.42, (y, a) => 0.02 + (y < -0.05 ? 0.1 * (-0.05 - y) : 0), { N: 24, u: 4, v: 6, pernas: 1, pende: -0.12, corta: (y, a) => Math.sin(a) > -0.5 }), tc);
      try { const em = new THREE.MeshStandardMaterial({ map: heraldTex('shield', { house: h.n, field: h.c1, field2: h.c1, metal: h.c2, charge: CARGA[h.id] }), transparent: true, alphaTest: 0.4, roughness: 0.85 }); p(new THREE.PlaneGeometry(0.2 * S, 0.25 * S), em, 0, 0.24 * S, (raio(P, 0.3) + 0.036) * S); } catch (er) { }
      for (const s of [-1, 1]) p(caixa(0.3, 0.018, 0.004, S), bd, 0, (s > 0 ? -0.4 : -0.372) * S, (raio(P, -0.36, PI / 2, 1) + 0.052) * S);
      p(casca(P, S, -0.035, -0.075, 0.032, { N: 2, u: 8, v: 0.4 }), b); fivela(p, S, 0, -0.055, raio(P, -0.055) + 0.036, 0, 1.5);
    },
    pc_peitoral(R, L, S, P, casa, aco) {   /* couraça com quilha, gola, escarcelas, ombreiras de lâminas, braçais e cotoveleiras */
      const { p } = novo(R.spine, 'tronco'), m = aco ? mt('aco', '#a9b0bc') : mt('ferro', '#6c727c'), f = aco ? mt('ouro', OURO) : mt('ferro', '#383b42'), reb = aco ? f : mt('ferro', '#b4b8c0'), ombro = (y, a) => y > 0.4 && Math.abs(Math.cos(a)) > 0.93;
      p(casca(P, S, 0.465, -0.045, (y, a) => { const fr = Math.max(0, Math.sin(a)), q = Math.exp(-Math.pow((a - PI / 2) / 0.13, 2)), v = Math.max(0, 1 - Math.abs(y - 0.22) / 0.28); return 0.02 + 0.014 * fr * v + q * (aco ? 0.018 : 0.011) * (y > -0.02 ? 1 : 0) + (aco && fr > 0.25 ? 0.0032 * Math.cos((a - PI / 2) * 26) * v : 0); }, { u: 2.4, v: 2, M: 96, N: 30, corta: ombro }), m);
      p(casca(P, S, 0.466, 0.448, 0.03, { N: 2, corta: ombro }), f); p(casca(P, S, -0.03, -0.058, 0.03, { N: 2 }), f);
      for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI, q = raio(P, -0.044, a) + 0.032; p(bola(0.0065, S, 6, 5), reb, Math.cos(a) * q * S, -0.044 * S, (-0.004 + Math.sin(a) * q) * S); }
      p(casca(P, S, 0.546, 0.425, y => 0.026 + 0.012 * Math.max(0, (0.5 - y) / 0.075), { N: 12, u: 2.4, v: 1 }), m); p(torno([[0.53, 0.09], [0.56, 0.082], [0.585, 0.086]], S, 28, 2, 0.5), m, 0, 0, -0.006 * S); p(aro(0.087, 0.006, S, 34), f, 0, 0.585 * S, -0.006 * S, PI / 2);
      for (let k = 0; k < 3; k++) { const y0 = -0.055 - k * 0.042; p(casca(P, S, y0, y0 - 0.05, y => 0.031 + k * 0.009 + (y0 - y) * 0.16, { N: 3, u: 3, v: 0.4, pernas: k > 1 }), m); }
      for (const s of [-1, 1]) { p(new THREE.CylinderGeometry(0.094 * S, 0.104 * S, 0.17 * S, 18, 1, true, -0.85, 1.7), m, s * 0.1 * S, -0.275 * S, 0.026 * S, -0.06, s * 0.16, 0); p(new THREE.TorusGeometry(0.104 * S, 0.005 * S, 6, 18, 1.7).rotateX(PI / 2).rotateY(-PI / 2 + 0.85), f, s * 0.1 * S, -0.36 * S, 0.031 * S, 0, s * 0.16, 0);
        p(caixa(0.04, 0.012, 0.17, S), mt('couro', TIRA), s * 0.118 * S, 0.489 * S, 0, 0, 0, -s * 0.22); fivela(p, S, s * 0.1, 0.43, Math.sin(PI / 2 - 0.62) * raio(P, 0.43, PI / 2 - s * 0.62) + 0.034, 0, 0.9);
        ombreira(R, S, s, { m, n: aco ? 4 : 3, r: aco ? 0.112 : 0.102, fio: aco ? f : null, reb: aco ? null : reb, crista: aco }); }
      if (aco) { const z = raio(P, 0.33) + 0.048; p(new THREE.CylinderGeometry(0.024 * S, 0.024 * S, 0.008 * S, 24), f, 0, 0.33 * S, z * S, PI / 2); for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; p(new THREE.ConeGeometry(0.005 * S, 0.026 * S, 4), f, Math.cos(a) * 0.035 * S, (0.33 + Math.sin(a) * 0.035) * S, z * S, 0, 0, a - PI / 2); } }
      for (const A of [R.A, R.B]) { novo(A.sh, 'tronco').p(torno([[-0.09, 0.07], [-0.23, 0.062]], S, 20, 2, 1), m); const c = novo(A.el, 'tronco'); c.p(bola(0.066, S, 16, 12), m, 0, 0, 0, 0, 0, 0, [1, 0.9, 1.05]); c.p(new THREE.ConeGeometry(0.05 * S, 0.04 * S, 14), m, 0, 0, -0.06 * S, -PI / 2); c.p(torno([[-0.05, 0.063], [-0.13, 0.06], [-0.2, 0.05]], S, 20, 2, 1), m); c.p(aro(0.051, 0.004, S, 22), f, 0, -0.2 * S, 0, PI / 2); }
    },
    pc_peitoral_aco(R, L, S, P) { TR.pc_peitoral(R, L, S, P, null, 1); }
  };

  /* ---------- cabeça: acabamento por cima do elmo, do gorro e do capuz do visual novo ---------- */
  /* penacho de crina, do alto do elmo até a nuca */
  function crina(p, S, hex) { const m = mt('pano', hex, { roughness: 0.7 }); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.006, k = 1 - Math.abs(i - 4) * 0.05, c = new THREE.CatmullRomCurve3([[x * 0.4, 0.215, 0.03], [x, 0.285 * k, -0.03], [x * 1.5, 0.25 * k, -0.12], [x * 1.9, 0.12, -0.175], [x * 2, -0.04, -0.185]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))); p(new THREE.TubeGeometry(c, 16, 0.0085 * S, 5), m); } p(new THREE.CylinderGeometry(0.014 * S, 0.02 * S, 0.035 * S, 12), mt('ouro', OURO), 0, 0.215 * S, 0.03 * S, 0.3); }
  /* some com o enfeite antigo do elmo e do gorro (penacho de cápsula, pena e aba) */
  function semEnfeite(R, S) { R.head.traverse(o => { const g = o.geometry, q = g && g.parameters; if (!q) return; if (g.type === 'CapsuleGeometry' && (Math.abs(q.radius - 0.03 * S) < 1e-4 || Math.abs(q.radius - 0.01 * S) < 1e-4) && o.position.y > 0.12 * S) o.visible = false; }); }
  const semAba = (R, S) => R.head.traverse(o => { const g = o.geometry, q = g && g.parameters; if (q && g.type === 'CylinderGeometry' && q.height < 0.02 * S && q.radiusTop > 0.14 * S) o.visible = false; });
  const CB = {
    pc_gorro(R, L, S) {
      semEnfeite(R, S); semAba(R, S);
      const { p } = novo(R.head, 'cabeca'), e = mt('couro', '#3c2614'), m = mt('couro', '#4a2e18');
      p(torno([[0.04, 0.133], [0.078, 0.134]], S, 28, 4, 0.5), e, 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 1.08]);
      for (const s of [-1, 1]) { p(caixa(0.012, 0.13, 0.07, S), m, s * 0.121 * S, -0.015 * S, 0, 0, 0, s * 0.08); p(caixa(0.008, 0.1, 0.012, S), e, s * 0.108 * S, -0.11 * S, 0.02 * S, 0.3, 0, s * 0.35); }
      rebites(p, S, mt('ouro', '#a8843a'), 12, 0.137, 0.059, 0, 2 * PI, 0.005, 1.08);
    },
    pc_elmo_aberto(R, L, S) {
      const { p } = novo(R.head, 'cabeca'), m = mt('ferro', '#70767f'), e = mt('ferro', '#383b42');
      p(torno([[0.045, 0.139], [0.083, 0.137]], S, 32, 4, 0.5), e, 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 1.08]); rebites(p, S, mt('ferro', '#c0c4cc'), 14, 0.142, 0.064, 0, 2 * PI, 0.0062, 1.08);
      p(aro(0.138, 0.0085, S, 28, PI), e, 0, 0.066 * S, -0.004 * S, 0, PI / 2, 0);
      for (const s of [-1, 1]) p(new THREE.CylinderGeometry(0.135 * S, 0.118 * S, 0.14 * S, 12, 1, true, s * PI / 2 - 0.45, 0.9), m, 0, -0.025 * S, -0.004 * S, 0, 0, 0, [1, 1, 1.06]);
    },
    pc_elmo_nasal(R, L, S) {
      CB.pc_elmo_aberto(R, L, S); const { p } = novo(R.head, 'cabeca'), m = mt('ferro', '#7a8089');
      p(new THREE.ConeGeometry(0.06 * S, 0.1 * S, 20), m, 0, 0.225 * S, -0.004 * S); p(caixa(0.026, 0.15, 0.011, S), m, 0, 0.01 * S, 0.146 * S, -0.04); p(caixa(0.036, 0.02, 0.013, S), m, 0, -0.06 * S, 0.149 * S);
      p(torno([[0.05, 0.14], [-0.06, 0.142], [-0.16, 0.168], [-0.2, 0.19]], S, 30, 5, 5, PI * 1.36, PI * 0.32), mt('malha', '#7c828c'), 0, 0, -0.008 * S);   /* cortina de malha da nuca ao queixo */
    },
    pc_elmo_fechado(R, L, S) {
      semEnfeite(R, S);
      const { p } = novo(R.head, 'cabeca'), l = mt('ouro', '#a8863c'), r = mt('ferro', '#c4c8d0'), furo = mt('liso', '#0c0a08');
      p(caixa(0.014, 0.24, 0.008, S), l, 0, 0, 0.137 * S); p(caixa(0.17, 0.012, 0.008, S), l, 0, 0.038 * S, 0.13 * S); p(caixa(0.17, 0.012, 0.008, S), l, 0, 0, 0.132 * S);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) p(bola(0.005, S, 6, 5), furo, s * (0.028 + i * 0.018) * S, (-0.035 - j * 0.02) * S, (0.133 - i * 0.004) * S);
      rebites(p, S, r, 18, 0.136, 0.105, 0, 2 * PI, 0.006, 1.02); rebites(p, S, r, 18, 0.136, -0.125, 0, 2 * PI, 0.006, 1.02);
    },
    pc_elmo_fechado_aco(R, L, S) {   /* viseira em bico, crista, asas de ouro e penacho */
      semEnfeite(R, S);
      const { p } = novo(R.head, 'cabeca'), m = mt('aco', '#a9b0bc'), o = mt('ouro', OURO);
      { const v = new THREE.ConeGeometry(0.168 * S, 0.15 * S, 4, 1, true).rotateY(PI / 4).rotateX(PI / 2); p(v, m, 0, -0.05 * S, 0.158 * S, 0, 0, 0, [1.04, 0.72, 1]); p(caixa(0.17, 0.012, 0.012, S), mt('liso', '#0a0806'), 0, 0.047 * S, 0.139 * S); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p(bola(0.0048, S, 6, 5), mt('liso', '#0a0806'), s * (0.028 + k * 0.014) * S, (-0.06 - k * 0.003) * S, (0.2 - k * 0.0128) * S); } p(aro(0.142, 0.007, S, 36), o, 0, 0.098 * S, 0, PI / 2); p(aro(0.14, 0.007, S, 36), o, 0, -0.13 * S, 0, PI / 2); p(aro(0.134, 0.011, S, 30, PI), o, 0, 0.09 * S, -0.002 * S, 0, PI / 2, 0); crina(p, S, (L.accent && L.accent.hex) || '#8b2e2e');
      for (const s of [-1, 1]) { p(new THREE.CylinderGeometry(0.024 * S, 0.024 * S, 0.014 * S, 18), o, s * 0.137 * S, 0.03 * S, 0, 0, 0, PI / 2); for (let k = 0; k < 4; k++) p(new THREE.ConeGeometry(0.015 * S, (0.17 - k * 0.026) * S, 5), o, s * 0.146 * S, (0.105 - k * 0.03) * S, (-0.05 - k * 0.018) * S, -0.45 - k * 0.3, 0, -s * 0.1, [0.4, 1, 1]); }
    },
    pc_capuz(R, L, S) { const { p } = novo(R.head, 'cabeca'), o = mt('ouro', '#b8944a'); p(bola(0.013, S, 12, 10), o, 0, -0.165 * S, 0.12 * S); p(aro(0.017, 0.003, S), o, 0, -0.165 * S, 0.12 * S); }
  };

  /* ---------- pernas ---------- */
  const PN = {
    pc_calcas(R, L, S) { const m = mt('pano', '#574c36'), e = mt('pano', '#3e3524'); for (const G0 of [R.LA, R.LB]) { novo(G0.hp, 'pernas').p(torno([[0, 0.1], [-0.08, 0.103], [-0.2, 0.098], [-0.32, 0.089], [-0.43, 0.086]], S, 20, 4, 5), m); const b = novo(G0.kn, 'pernas'); b.p(torno([[0.02, 0.087], [-0.06, 0.085], [-0.16, 0.082], [-0.2, 0.066]], S, 20, 4, 3), m); b.p(torno([[0.035, 0.0905], [-0.05, 0.0905]], S, 12, 2, 2, 1.5, -0.75), e); } },
    pc_perneiras(R, L, S) { const m = mt('couro', '#412917'), e = mt('couro', '#23150b'), fio = mt('liso', '#cdbb90');
      for (const G0 of [R.LA, R.LB]) { const s = G0 === R.LA ? -1 : 1, a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[-0.02, 0.101], [-0.15, 0.099], [-0.3, 0.089], [-0.42, 0.083]], S, 20, 2, 2.4), m); for (let k = 0; k < 6; k++) a.p(caixa(0.004, 0.02, 0.03, S), fio, s * (0.101 - k * 0.002) * S, (-0.1 - k * 0.048) * S, 0, k % 2 ? 0.7 : -0.7); a.p(torno([[-0.19, 0.102], [-0.215, 0.101]], S, 20, 3, 0.3), e); fivela(a.p, S, s * 0.06, -0.2, 0.085, s * 0.6);
        b.p(torno([[0.06, 0.078], [0, 0.087], [-0.06, 0.076]], S, 16, 2, 1, 2.6, -1.3), e); b.p(torno([[0.02, 0.079], [-0.1, 0.079], [-0.2, 0.066]], S, 18, 2, 2), m); } },
    pc_coxotes(R, L, S) { const m = mt('malha', '#7c828c'), f = mt('ferro', '#70767f'), c = mt('couro', TIRA), r = mt('ferro', '#c4c8d0');
      for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[-0.01, 0.104], [-0.15, 0.102], [-0.3, 0.092], [-0.42, 0.088]], S, 22, 4, 6), m); a.p(torno([[-0.1, 0.112], [-0.2, 0.111], [-0.33, 0.098]], S, 14, 2, 2, 1.9, -0.95), f); a.p(torno([[-0.15, 0.114], [-0.175, 0.114]], S, 20, 3, 0.3), c);
        b.p(meia(0.084, S), f, 0, 0, 0.016 * S, PI / 2, 0, 0, [0.95, 0.8, 1]); b.p(torno([[0.02, 0.085], [-0.1, 0.083], [-0.19, 0.072]], S, 20, 4, 3), m); rebites(b.p, S, r, 5, 0.083, 0, 0.5, PI - 0.5, 0.0055, 1.05); } }
  };

  /* ---------- pés ---------- */
  const bota = (G0, S, cano, sola) => { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); a.p(torno([[-0.14, 0.079], [-0.22, 0.075], [-0.33, 0.066], [-0.41, 0.066]], S, 20, 2, 2), cano); b.p(bola(0.06, S, 18, 12), cano, 0, 0.026 * S, 0.085 * S, 0, 0, 0, [0.98, 0.72, 1.6]); b.p(bola(0.056, S, 16, 12), cano, 0, 0.04 * S, -0.012 * S, 0, 0, 0, [1, 1, 1.05]); b.p(caixa(0.088, 0.016, 0.2, S), sola, 0, -0.012 * S, 0.055 * S); return { a, b }; };
  const PS = {
    pc_sapatos(R, L, S) { const m = mt('pano', '#4e3e2c'), e = mt('couro', '#33241a'); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'); b.p(bola(0.056, S, 18, 12), m, 0, 0.022 * S, 0.085 * S, 0, 0, 0, [0.96, 0.62, 1.6]); b.p(bola(0.05, S), m, 0, 0.03 * S, -0.012 * S, 0, 0, 0, [1, 0.8, 1.05]); b.p(caixa(0.082, 0.012, 0.19, S), e, 0, -0.014 * S, 0.055 * S); b.p(caixa(0.09, 0.012, 0.018, S), e, 0, 0.06 * S, 0.06 * S, 0.3); } },
    pc_botas(R, L, S) { const m = mt('couro', '#36220f'), e = mt('couro', '#1e1209'); for (const G0 of [R.LA, R.LB]) { const s = G0 === R.LA ? -1 : 1, { a, b } = bota(G0, S, m, e); a.p(torno([[-0.12, 0.092], [-0.15, 0.094], [-0.19, 0.084]], S, 20, 3, 0.8), mt('couro', '#54371c')); for (const y of [-0.25, -0.33]) { a.p(torno([[y, 0.077], [y - 0.02, 0.076]], S, 18, 3, 0.3), e); fivela(a.p, S, s * 0.055, y - 0.01, 0.053, s * 0.8, 0.9); } b.p(caixa(0.11, 0.016, 0.05, S), e, 0, 0.05 * S, 0.05 * S, 0.25); } },
    pc_grevas(R, L, S, P, aco) {   /* caneleira com quilha, joelheira e sapato de lâminas */
      const m = aco ? mt('aco', '#a9b0bc') : mt('ferro', '#6c727c'), f = aco ? mt('ouro', OURO) : mt('ferro', '#383b42'), c = mt('couro', TIRA);
      for (const G0 of [R.LA, R.LB]) { const { a, b } = bota(G0, S, c, mt('couro', '#20140c')); a.p(torno([[0, 0.08], [-0.1, 0.09], [-0.2, 0.085], [-0.34, 0.072], [-0.4, 0.076]], S, 22, 2, 2, 3.7, -1.85), m); a.p(caixa(0.008, 0.36, 0.012, S), aco ? f : m, 0, -0.2 * S, 0.084 * S, -0.035); for (const y of [-0.14, -0.3]) a.p(torno([[y, 0.089], [y - 0.018, 0.087]], S, 18, 3, 0.3), c);
        a.p(meia(0.088, S), m, 0, 0.004 * S, 0.018 * S, PI / 2, 0, 0, [0.98, 0.86, 1.06]);
        if (aco) { a.p(aro(0.086, 0.005, S), f, 0, 0.004 * S, 0.02 * S, 0, 0, 0, [0.98, 1.06, 1]); for (const s of [-1, 1]) a.p(new THREE.ConeGeometry(0.034 * S, 0.06 * S, 3), m, s * 0.094 * S, 0, 0, 0, 0, -s * PI / 2, [1, 1, 0.3]); } else rebites(a.p, S, mt('ferro', '#c4c8d0'), 5, 0.086, 0, 0.5, PI - 0.5, 0.0055, 1.1);
        for (let k = 0; k < 4; k++) b.p(meia(0.066 - k * 0.003, S), m, 0, 0.012 * S, (0.02 + k * 0.042) * S, 0.34, 0, 0, [1, 0.86 - k * 0.07, 0.62]); if (aco) b.p(new THREE.ConeGeometry(0.036 * S, 0.07 * S, 4), m, 0, 0.016 * S, 0.205 * S, PI / 2, PI / 4, 0, [1, 1, 0.55]); }
    },
    pc_grevas_aco(R, L, S, P) { PS.pc_grevas(R, L, S, P, 1); }
  };

  /* ---------- mãos ---------- */
  let R0 = {}; const dentro = (o, pai) => { while (o) { if (o === pai) return true; o = o.parent; } return false; };   /* os dedos do corpo tomam o material da luva; a arma na mão não */
  const luva = (A, S, m, punho) => { A.hand.traverse(o => { if (o.isMesh && o.name !== 'arma' && !o.userData.peca && o.material && o.material.metalness < 0.3 && !(R0.weapon && dentro(o, R0.weapon.obj))) { o.material = m; o.userData.peca = 'maos'; } }); const g = novo(A.hand, 'maos'); g.p(bola(0.053, S, 16, 12), m, 0, -0.01 * S, 0, 0, 0, 0, [0.92, 1.18, 0.82]); if (punho) g.p(torno(punho, S, 20, 3, 1), m); return g; };
  const MA = {
    pc_luvas(R, L, S) { for (const A of [R.A, R.B]) luva(A, S, mt('pano', '#94845f'), [[0.02, 0.05], [0.1, 0.054]]).p(aro(0.055, 0.006, S, 20), mt('pano', '#8a7a58'), 0, 0.1 * S, 0, PI / 2); },
    pc_luvas_couro(R, L, S) { const e = mt('couro', '#33200f'); for (const A of [R.A, R.B]) { const g = luva(A, S, mt('couro', '#452b17'), [[0.015, 0.05], [0.07, 0.056], [0.14, 0.074]]); g.p(torno([[0.032, 0.056], [0.05, 0.057]], S, 18, 3, 0.3), e); fivela(g.p, S, 0, 0.041, 0.058, 0, 0.8); g.p(aro(0.074, 0.004, S, 22), e, 0, 0.14 * S, 0, PI / 2); } },
    pc_manoplas(R, L, S, P, aco) { const m = aco ? mt('aco', '#a9b0bc') : mt('ferro', '#6c727c'), f = aco ? mt('ouro', OURO) : mt('ferro', '#383b42');
      for (const A of [R.A, R.B]) { const g = luva(A, S, mt('couro', '#33200f')); g.p(torno([[0.012, 0.054], [0.05, 0.056], [0.1, 0.066], [0.16, 0.084]], S, 24, 2, 1.4), m); g.p(aro(0.084, aco ? 0.006 : 0.004, S, 26), f, 0, 0.16 * S, 0, PI / 2); for (let k = 0; k < 4; k++) g.p(meia(0.06 - k * 0.0035, S), m, 0, (0.006 - k * 0.021) * S, 0.006 * S, PI / 2 - 0.1, 0, 0, [0.94, 0.95, 0.44]);
        if (aco) for (let k = 0; k < 3; k++) g.p(new THREE.ConeGeometry(0.006 * S, 0.022 * S, 5), f, (k - 1) * 0.022 * S, -0.028 * S, 0.06 * S, PI / 2); else rebites(g.p, S, mt('ferro', '#c4c8d0'), 8, 0.073, 0.125, 0, 2 * PI, 0.005); } },
    pc_manoplas_aco(R, L, S, P) { MA.pc_manoplas(R, L, S, P, 1); }
  };
  const PC3 = window.PC3 = { on: true, TR, CB, PN, PS, MA, mt, tex, casca, torno, caixa, bola, meia, aro, novo, rebites, fivela, raio, ombreira, mangas, luva, bota, crina, semEnfeite, semAba, OURO, TIRA };   /* v1.361: as ferramentas de forma, para os povos (js/roma.js e os seguintes) */

  /* a ficha guarda quais peças são; por baixo fica só o forro, porque quem dá a forma agora é a peça */
  Nae.gancho('pcaLook', 'pecas3d.ficha', function (next, L, code, sobre) {
    const R = next(L, code, sobre); if (!PC3.on || !R) return R; const P = pcaDeCode(code), T = typeof tone === 'function' ? tone : h => h; R.pc3 = P;
    if (P.tronco && P.tronco !== 'pc_manto') { R.armor = 'tunic'; R.pattern = null; R.pauldron = null; R.body = T(P.tronco === 'pc_gibao' ? '#a8946c' : P.tronco === 'pc_corselete' ? '#b8a880' : '#7a6a50'); R.body2 = T('#3e2c1c'); }
    const mat3 = k => k && PCA.p[k] && PCA.p[k][1], duro = k => k === 'ferro' || k === 'aco'; if (duro(mat3(P.pes))) R.boots = T('#24160c'); if (mat3(P.pernas) === 'malha') R.legs = T('#3c3f46');
    if (duro(mat3(P.cabeca))) R.headTone = T(mat3(P.cabeca) === 'aco' ? '#a3aab6' : '#70767f');
    R.greave = null; R.nasal = 0; if (P.maos) R.gloveC = null; return R; }, 42353);
  Nae.gancho('buildHumanoid', 'pecas3d.veste', function (next, L, opts) {
    const R = next(L, opts); if (!PC3.on || !L || !L.pc3 || !R || !R._body || !window.ROUPAK) return R; const S = (opts && opts.scale) || 1, P = R._body, Q = L.pc3;
    const faz = (T, k) => { if (!k) return; const casa = /^pc_casa_/.test(k), f = casa ? T.pc_cota : T[k]; if (f) try { f(R, L, S, P, casa ? k : undefined); } catch (e) { console.warn('peca3d', k, e); } };
    if (Q.tronco && Q.tronco !== 'pc_manto' && R._saiote) for (const m of R._saiote) if (m && m.parent) m.parent.remove(m);   /* com armadura, o saiote da skin sai */
    faz(TR, Q.tronco); faz(CB, Q.cabeca); faz(PN, Q.pernas); faz(PS, Q.pes); R0 = R; faz(MA, Q.maos); R0 = {}; return R; }, 42353);
  /* sentado, a barra do manto não acompanha o joelho e ficava solta no ar: some até levantar */
  if (typeof applyPose === 'function') Nae.gancho('applyPose', 'pecas3d.barra', function (next, R, Q, P, ph) { const r = next(R, Q, P, ph); if (R && R.hem && R._robeSp) R.hem.visible = !(P && (P.sit || P.ride)); return r; }, 42353);
})();
