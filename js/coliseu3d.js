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
const COL3 = { a: 30.1, b: 27.1, cx: 31, cz: 28, lw: 62, lh: 56, vaos: 72, q: 18,   /* v1.405: 62 × 56 casas (1,5 vez); q = vãos por quadrante: vão 0 = sul, q = oeste, 2q = norte, 3q = leste */
  ordem: 3.4, atico: 2.0, esp: 0.95, base: 0.35, amb: 2.3, esp2: 0.7, ent: 0.62, pilar: 0.8, ped: 0.55,
  arena: [18.58, 15.58], uv: 0.14, lifts: [-10.2, -5.1, 0, 5.1, 10.2], alcapoes: [], hipo: { xe: 17, zc: 0.9, zb: 3.2 },   /* hipogeu: vãos de 1,7 de −xe a +xe; elevadores em lifts */
  vom1: [9, 15, 21, 27, 45, 51, 57, 63, 69], casas: [[33, 0], [39, 1], [30, 2], [42, 3], [3, 4]], casaF: 3, casaY: 2.35, casaW: 3.0,   /* casas: [vão, índice em HOUSES]; o camarote ocupa as fileiras casaF.. do anel de baixo e o terraço, com o piso em casaY */
  vom2: [6, 12, 24, 30, 42, 48, 60, 66], esc: [[4, 22, 40, 58], [13, 31, 49, 67], [10, 28, 46, 64]],   /* vomitórios dos anéis de baixo e de cima; escadas dos corredores (do andar f para f+1) */
  cav: { p3: 0.6, fila: 0.46, sobe: 0.4, p2: 0.6, n: 6, terr: 1.15, bal: 0.175, yPod: 1.6 },
  cor: { trav: '#ddd0b0', corredor: '#a89878', marmore: '#efe9dd', areia: '#d9c08a', tabua: '#6a4a2a', toldo: ['#b8402a', '#ece2c8'], bronze: '#7d6a46', ferro: '#34302b', ouro: '#d4a843', sombra: '#231c14', corda: '#7a6646', rei: ['#7a1a1a', '#d4a843'] } };

COL3.alcapoes = [].concat(...[-2.2, 2.2].map(z => COL3.lifts.map(x => [x, z])));   /* um alçapão em cima de cada elevador do hipogeu */
/* juntador: cada peça entra já na posição do mundo; no fim vira uma malha por material (com cor por vértice e UV pelo mundo) */
function colJunta(classif) {
  const B = new Map(), PB = new Map(), branco = [1, 1, 1]; let forcada = null;   /* forcada: peça inteira (camarote, portão) */
  const prep = (geo, M, op) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (M) g.applyMatrix4(M); if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count, p = g.attributes.position;
    if (op && op.uv) wuv(g, op.uv); else if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    const c = new Float32Array(n * 3), f = op && op.cor; for (let i = 0; i < n; i++) { const k = f ? (typeof f === 'function' ? f(p.getX(i), p.getY(i), p.getZ(i)) : f) : branco; c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const une = L => { let n = 0; for (const g of L) n += g.attributes.position.count; const out = new THREE.BufferGeometry();
    for (const [nm, sz] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * sz); let o = 0; for (const g of L) { a.set(g.attributes[nm].array, o); o += g.attributes[nm].array.length; } out.setAttribute(nm, new THREE.BufferAttribute(a, sz)); } return out; };
  const parte = (mat, g) => { const P = g.attributes.position.array, nT = P.length / 9, keys = new Map();   /* cada triângulo vai para a peça do seu centro */
    for (let i = 0; i < nT; i++) { const o9 = i * 9, k = forcada || classif((P[o9] + P[o9 + 3] + P[o9 + 6]) / 3, (P[o9 + 1] + P[o9 + 4] + P[o9 + 7]) / 3, (P[o9 + 2] + P[o9 + 5] + P[o9 + 8]) / 3); let L = keys.get(k); if (!L) keys.set(k, L = []); L.push(i); }
    for (const [k, L] of keys) { const sub = new THREE.BufferGeometry(); for (const [nm, sz] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = g.attributes[nm].array, st = 3 * sz, out = new Float32Array(L.length * st); for (let j = 0; j < L.length; j++) out.set(a.subarray(L[j] * st, (L[j] + 1) * st), j * st); sub.setAttribute(nm, new THREE.BufferAttribute(out, sz)); }
      let bm = PB.get(k); if (!bm) PB.set(k, bm = new Map()); if (!bm.has(mat)) bm.set(mat, []); bm.get(mat).push(sub); } };
  return { prep, une, forca(k) { forcada = k; }, add(mat, geo, M, op) { const g = prep(geo, M, op); if (classif) { parte(mat, g); return; } if (!B.has(mat)) B.set(mat, []); B.get(mat).push(g); },
    addG(mats, geo, M, op) { const g0 = geo.index ? geo.toNonIndexed() : geo, gs = g0.groups.length ? g0.groups : [{ start: 0, count: g0.attributes.position.count, materialIndex: 0 }];   /* tampa e lados com materiais diferentes */
      for (const gr of gs) { const sub = new THREE.BufferGeometry(); for (const nm of ['position', 'normal', 'uv']) { const a = g0.attributes[nm]; if (a) sub.setAttribute(nm, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)); } this.add(mats[gr.materialIndex] || mats[0], sub, M, op); } },
    monta(o, sombra = true) { if (classif) { const out = new Map(); for (const [k, bm] of PB) { const g = grp(); for (const [m, L] of bm) { const geo = une(L); geo.computeBoundingSphere(); g.add(mk(geo, m, sombra && !m.transparent)); } out.set(k, g); } PB.clear(); return out; } let tris = 0; for (const [m, L] of B) { const g = une(L); g.computeBoundingSphere(); tris += g.attributes.position.count / 3; o.add(mk(g, m, sombra && !m.transparent)); } B.clear(); return tris; } };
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
/* altura do chão da arquibancada em cada d (distância para dentro a partir da face interna do segundo anel de arcos) */
function colPerfil(d) { const C = COL3, V = C.cav, yTop = C.base + 2 * C.ordem, dB = V.p3 + V.n * V.fila, dC = dB + V.p2, dD = dC + V.n * V.fila, yP2 = yTop - 0.4 - V.n * V.sobe;
  if (d < V.p3) return yTop; if (d < dB) return yTop - 0.4 - Math.floor((d - V.p3) / V.fila) * V.sobe; if (d < dC) return yP2;
  if (d < dD) return yP2 - (Math.floor((d - dC) / V.fila) + 1) * V.sobe; if (d < dD + V.terr + V.bal) return V.yPod; return 0.05; }
/* afrescos da parede do pódio: oito cenas de Nae em painéis vermelho-pompeia e ocre, com faixas e grega */
let _colFresco = null;
function colFresco() {
  if (_colFresco) return _colFresco;
  const PW = 384, H = 256, c = document.createElement('canvas'); c.width = PW * 8; c.height = H; const x = c.getContext('2d'), R = rng(4031);
  const fundo = ['#8e2a1c', '#b4842f', '#8e2a1c', '#2a221c', '#8e2a1c', '#b4842f', '#8e2a1c', '#2a221c'], tinta = ['#f0e2c0', '#2a1a10', '#f0e2c0', '#e8c070', '#f0e2c0', '#2a1a10', '#f0e2c0', '#e8c070'];
  const L = (a, b2, c2, d, w) => { x.lineWidth = w || 3; x.beginPath(); x.moveTo(a, b2); x.lineTo(c2, d); x.stroke(); };
  const pessoa = (px, py, s, dir, arma) => { x.beginPath(); x.arc(px, py - 52 * s, 7 * s, 0, 7); x.fill(); x.beginPath(); x.moveTo(px - 9 * s, py - 44 * s); x.lineTo(px + 9 * s, py - 44 * s); x.lineTo(px + 6 * s, py - 16 * s); x.lineTo(px - 6 * s, py - 16 * s); x.fill();
    L(px - 4 * s, py - 16 * s, px - 9 * s * dir, py, 4 * s); L(px + 4 * s, py - 16 * s, px + 7 * s * dir, py, 4 * s);
    if (arma === 'lanca') { L(px + 8 * s * dir, py - 40 * s, px + 30 * s * dir, py - 70 * s, 2.5 * s); x.beginPath(); x.arc(px - 6 * s * dir, py - 32 * s, 9 * s, 0, 7); x.fill(); }
    else if (arma === 'espada') { L(px + 8 * s * dir, py - 38 * s, px + 26 * s * dir, py - 54 * s, 3 * s); x.beginPath(); x.ellipse(px - 7 * s * dir, py - 30 * s, 6 * s, 11 * s, 0, 0, 7); x.fill(); }
    else if (arma === 'rede') { L(px + 8 * s * dir, py - 40 * s, px + 24 * s * dir, py - 75 * s, 2 * s); L(px + 18 * s * dir, py - 75 * s, px + 30 * s * dir, py - 75 * s, 2 * s); }
    else if (arma === 'joelho') { x.clearRect(0, 0, 0, 0); }
    else if (arma === 'coroa') { x.fillRect(px - 7 * s, py - 64 * s, 14 * s, 4 * s); for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(px + i * 5 * s - 2 * s, py - 64 * s); x.lineTo(px + i * 5 * s, py - 70 * s); x.lineTo(px + i * 5 * s + 2 * s, py - 64 * s); x.fill(); } L(px + 9 * s, py - 40 * s, px + 12 * s, py - 70 * s, 2 * s); } };
  const cavalo = (px, py, s, dir) => { x.beginPath(); x.ellipse(px, py - 30 * s, 26 * s, 11 * s, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(px + 20 * s * dir, py - 36 * s); x.lineTo(px + 34 * s * dir, py - 56 * s); x.lineTo(px + 42 * s * dir, py - 50 * s); x.lineTo(px + 26 * s * dir, py - 30 * s); x.fill(); for (const lx of [-18, -10, 12, 20]) L(px + lx * s, py - 22 * s, px + (lx + 3 * dir) * s, py, 3.5 * s); L(px - 25 * s * dir, py - 32 * s, px - 36 * s * dir, py - 18 * s, 3 * s); };
  const leao = (px, py, s, dir) => { x.beginPath(); x.ellipse(px, py - 22 * s, 24 * s, 9 * s, 0, 0, 7); x.fill(); x.beginPath(); x.arc(px + 22 * s * dir, py - 30 * s, 12 * s, 0, 7); x.fill(); for (const lx of [-16, -8, 10, 18]) L(px + lx * s, py - 16 * s, px + (lx + 4 * dir) * s, py, 4 * s); L(px - 22 * s * dir, py - 24 * s, px - 36 * s * dir, py - 36 * s, 2.5 * s); };
  const elefante = (px, py, s, dir) => { x.beginPath(); x.ellipse(px, py - 34 * s, 30 * s, 20 * s, 0, 0, 7); x.fill(); x.beginPath(); x.arc(px + 30 * s * dir, py - 42 * s, 13 * s, 0, 7); x.fill(); L(px + 40 * s * dir, py - 38 * s, px + 46 * s * dir, py - 8 * s, 6 * s); for (const lx of [-20, -8, 10, 22]) L(px + lx * s, py - 20 * s, px + lx * s, py, 8 * s); x.fillRect(px - 14 * s, py - 72 * s, 28 * s, 18 * s); for (let i = 0; i < 3; i++) x.fillRect(px - 14 * s + i * 11 * s, py - 78 * s, 6 * s, 6 * s); };
  const dragao = (px, py, s, dir) => { x.beginPath(); x.ellipse(px, py - 40 * s, 34 * s, 12 * s, -0.2 * dir, 0, 7); x.fill(); x.beginPath(); x.moveTo(px - 6 * s, py - 48 * s); x.lineTo(px - 30 * s * dir, py - 110 * s); x.lineTo(px + 14 * s * dir, py - 52 * s); x.fill(); x.beginPath(); x.moveTo(px + 30 * s * dir, py - 46 * s); x.lineTo(px + 52 * s * dir, py - 66 * s); x.lineTo(px + 58 * s * dir, py - 56 * s); x.lineTo(px + 34 * s * dir, py - 38 * s); x.fill();
    x.beginPath(); x.moveTo(px - 30 * s * dir, py - 40 * s); x.quadraticCurveTo(px - 60 * s * dir, py - 20 * s, px - 80 * s * dir, py - 44 * s); x.lineWidth = 5 * s; x.stroke(); for (const lx of [-14, 14]) L(px + lx * s, py - 32 * s, px + (lx + 4) * s, py - 6 * s, 5 * s);
    x.save(); x.fillStyle = '#e8a030'; x.beginPath(); x.moveTo(px + 58 * s * dir, py - 58 * s); x.lineTo(px + 100 * s * dir, py - 50 * s); x.lineTo(px + 96 * s * dir, py - 70 * s); x.fill(); x.restore(); };
  const torre = (px, py, s) => { x.fillRect(px - 18 * s, py - 120 * s, 36 * s, 120 * s); for (let i = 0; i < 4; i++) x.fillRect(px - 18 * s + i * 10 * s, py - 128 * s, 6 * s, 8 * s); x.save(); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(px - 5 * s, py - 90 * s, 10 * s, 14 * s); x.restore(); };
  const cenas = [
    () => { for (let i = 0; i < 4; i++) pessoa(70 + i * 34, 220, 1, 1, 'lanca'); for (let i = 0; i < 3; i++) pessoa(250 + i * 36, 220, 1, -1, 'espada'); },   /* a batalha do vale */
    () => { dragao(150, 200, 1.05, 1); pessoa(290, 222, 1, -1, 'lanca'); pessoa(330, 222, 1, -1, 'espada'); },   /* o dragão de Draemor */
    () => { leao(110, 220, 1.2, 1); pessoa(250, 222, 1.1, -1, 'lanca'); pessoa(300, 222, 1, -1, 'espada'); },   /* a caça ao leão */
    () => { elefante(140, 222, 1.1, 1); pessoa(290, 222, 1, -1, 'lanca'); pessoa(330, 222, 1, -1, 'lanca'); },   /* os elefantes de guerra */
    () => { pessoa(150, 222, 1.25, 1, 'rede'); pessoa(235, 222, 1.25, -1, 'espada'); },   /* gladiadores */
    () => { torre(90, 225, 1.15); for (let i = 0; i < 4; i++) pessoa(170 + i * 45, 222, 1, -1, i % 2 ? 'espada' : 'lanca'); L(130, 225, 175, 120, 4); L(145, 225, 190, 120, 4); },   /* o cerco */
    () => { cavalo(110, 222, 1, 1); pessoa(104, 196, 0.8, 1, 'lanca'); cavalo(280, 222, 1, -1); pessoa(286, 196, 0.8, -1, 'lanca'); },   /* a justa */
    () => { pessoa(192, 226, 1.3, 1, 'coroa'); for (const [px, d] of [[90, 1], [130, 1], [255, -1], [295, -1]]) { x.save(); x.translate(px, 226); x.scale(1, 0.72); x.translate(-px, -226); pessoa(px, 226, 0.95, d, 'espada'); x.restore(); } }   /* a coroação */
  ];
  for (let p = 0; p < 8; p++) { x.save(); x.translate(p * PW, 0); x.fillStyle = fundo[p]; x.fillRect(0, 0, PW, H);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,240,210'},${0.03 + R() * 0.06})`; x.fillRect(R() * PW, R() * H, 1 + R() * 3, 1 + R() * 3); }
    x.fillStyle = '#16100c'; x.fillRect(0, 0, PW, 22); x.fillRect(0, H - 14, PW, 14); x.fillRect(0, 0, 8, H); x.fillRect(PW - 8, 0, 8, H);
    x.strokeStyle = '#e8d8b0'; x.lineWidth = 2; for (let k = 0; k < PW; k += 22) { x.beginPath(); x.moveTo(k + 3, 18); x.lineTo(k + 3, 5); x.lineTo(k + 17, 5); x.lineTo(k + 17, 14); x.lineTo(k + 10, 14); x.lineTo(k + 10, 10); x.stroke(); }
    x.strokeStyle = '#d8c690'; x.strokeRect(14, 28, PW - 28, H - 48);
    x.fillStyle = tinta[p]; x.strokeStyle = tinta[p]; x.save(); x.beginPath(); x.rect(15, 29, PW - 30, H - 50); x.clip(); cenas[p](); x.restore();
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(230,215,190,${0.1 + R() * 0.25})`; x.beginPath(); x.arc(R() * PW, R() * H, 1 + R() * 4, 0, 7); x.fill(); }   /* reboco descascado */
    x.restore(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return _colFresco = t;
}
/* rede de proteção (losangos) e a placa dos portões */
let _colRede = null, _colPlaca = null;
function colRede() { if (_colRede) return _colRede; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = 'rgba(200,188,160,1)'; x.lineWidth = 2.2; for (let k = -64; k < 128; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 64, 64); x.stroke(); x.beginPath(); x.moveTo(k, 64); x.lineTo(k + 64, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return _colRede = t; }
function colPlaca() { if (_colPlaca) return _colPlaca; const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, 2048, 256);
  x.font = 'bold 84px "Times New Roman", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, y] of [['PORTA · TRIVNFAL', 64], ['PORTA · DOS · MORTOS', 192]]) { x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillText(t, 1026, y + 3); x.fillStyle = '#5a4026'; x.fillText(t, 1024, y); }
  x.strokeStyle = '#8a7650'; x.lineWidth = 6; x.strokeRect(10, 10, 2028, 108); x.strokeRect(10, 138, 2028, 108);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return _colPlaca = t; }
/* ---------- geometria comum ao modelo e ao jogo (colisão, níveis, peças) ---------- */
let _colT = null, _colG = null;
function colVaosT() { if (_colT) return _colT; const C = COL3, n = C.vaos, PI = Math.PI, N = 4096, L = new Float64Array(N + 1); let px = C.a, pz = 0;
  for (let i = 1; i <= N; i++) { const t = i / N * 2 * PI, x = Math.cos(t) * C.a, z = Math.sin(t) * C.b; L[i] = L[i - 1] + Math.hypot(x - px, z - pz); px = x; pz = z; }
  const tot = L[N], tDe = s => { s = ((s % tot) + tot) % tot; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return (lo + (s - L[lo]) / (L[hi] - L[lo])) / N * 2 * PI; };
  const R = []; for (let k = 0; k <= n; k++) { R.push(tDe(L[N / 4] + (k - 0.5) * tot / n)); if (k) while (R[k] < R[k - 1]) R[k] += 2 * PI; } return _colT = R; }
function colGeo() { if (_colG) return _colG; const C = COL3, V = C.cav, ai = C.a - C.esp / 2 - C.amb - C.esp2, bi = C.b - C.esp / 2 - C.amb - C.esp2, dA = V.p3, dB = dA + V.n * V.fila, dC = dB + V.p2, dD = dC + V.n * V.fila, dE = dD + V.terr, dF = dE + V.bal;
  return _colG = { ai, bi, dA, dB, dC, dD, dE, dF, dFach: -(C.esp + C.amb + C.esp2), dFachI: -(C.amb + C.esp2), dAnel2: -C.esp2 }; }
/* d: distância para dentro a partir da face interna do 2º anel de arcos (negativo = corredores e fachada); X, Z em coordenadas do lote */
function colDL(X, Z) { const G = colGeo(), dx = X - COL3.cx, dz = Z - COL3.cz, q = Math.sqrt((dx / G.ai) ** 2 + (dz / G.bi) ** 2); if (q < 0.25) return 99; let d = (1 - q) * (G.ai + G.bi) / 2;
  for (let i = 0; i < 8; i++) { const A = G.ai - d, B = G.bi - d; if (A < 0.4 || B < 0.4) return 99; const f = (dx / A) ** 2 + (dz / B) ** 2 - 1, fp = 2 * dx * dx / (A * A * A) + 2 * dz * dz / (B * B * B); if (fp < 1e-9) break; const nd = d - f / fp; if (Math.abs(nd - d) < 1e-4) return nd; d = nd; } return d; }
function colTL(X, Z, d) { const G = colGeo(); return Math.atan2((Z - COL3.cz) / Math.max(0.4, G.bi - d), (X - COL3.cx) / Math.max(0.4, G.ai - d)); }
function colVao(t) { const T = colVaosT(), P2 = 2 * Math.PI; let u = t; while (u < T[0]) u += P2; while (u >= T[0] + P2) u -= P2; let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= u) lo = m; else hi = m; } return lo; }
/* em que peça (foto) cada triângulo vai: camada (fachada em 4 alturas, corredores em 3, galeria, passeio, fileiras, pódio) e setor */
const COL_SETORES = 24;
function colPecaDe(X, Y, Z) { const G = colGeo(), C = COL3, V = C.cav, d = colDL(X, Z); if (d > G.dF + 0.4) return 'A';
  const s = Math.floor(colVao(colTL(X, Z, Math.min(d, G.dF))) / (C.vaos / COL_SETORES)), hb = Y < C.base + C.ordem ? 0 : Y < C.base + 2 * C.ordem ? 1 : Y < C.base + 3 * C.ordem - 0.05 ? 2 : 3; let L;
  if (d < G.dFachI) L = 'F' + hb; else if (d < 0) L = hb === 3 ? 'G' : 'C' + hb; else if (d < G.dA) L = 'W'; else if (d < G.dB) L = 'S' + Math.min(V.n - 1, Math.floor((d - G.dA) / V.fila)); else if (d < G.dC) L = 'P';
  else if (d < G.dD) L = 'I' + Math.min(V.n - 1, Math.floor((d - G.dC) / V.fila)); else if (d < G.dE) L = 'T'; else L = 'D';
  return L + '.' + s; }
function colPecaToldo(X, Y, Z) { return 'V.' + Math.floor(colVao(colTL(X, Z, 0)) / (COL3.vaos / COL_SETORES)); }
function mColiseu(b, night, pecas) {
  const o = grp(), w = b ? b.w : COL3.lw, h = b ? b.h : COL3.lh, cx = w / 2, cz = h / 2, C = COL3, cor = C.cor, PI = Math.PI, n = C.vaos, oh = C.ordem, J = colJunta(pecas ? colPecaDe : null);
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
  const T = colVaosT();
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
  const topoO = C.base + 3 * oh, topoF = topoO + C.atico, eixos = [0, C.q, 2 * C.q, 3 * C.q], ehEixo = k => eixos.includes(k);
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
      const qi = quadro(k, C.esp / 2 + C.amb + C.esp2 / 2), ow2 = qi.w - (r === 0 && eixos.includes(k) ? 0.3 : 0.85), ys2 = oh - 0.95 - ow2 / 2;
      J.add(corr, paredeArco(qi.w, oh, ow2, ys2, C.esp2), em(qi, 0, y0, 0), PD);
      if (r < 2) { const alto = false; J.add(escuro, new THREE.BoxGeometry(ow2, alto ? 1.0 : ys2 + ow2 * 0.4, 0.05), em(qi, 0, y0 + (alto ? 0.5 : (ys2 + ow2 * 0.4) / 2), -C.esp2 / 2 - 0.03)); }
      { const U = 4, Vn = 8, pos = [], a0 = new THREE.Vector3(-ww / 2, 0, -C.esp / 2).applyMatrix4(q.M), a1 = new THREE.Vector3(ww / 2, 0, -C.esp / 2).applyMatrix4(q.M), b0 = new THREE.Vector3(-qi.w / 2, 0, C.esp2 / 2).applyMatrix4(qi.M), b1 = new THREE.Vector3(qi.w / 2, 0, C.esp2 / 2).applyMatrix4(qi.M);
        const yb = y0 + oh - 0.75, sobe = 0.5, ponto = (u, v, chao) => { const A = a0.clone().lerp(a1, u), Bq = b0.clone().lerp(b1, u), f = chao ? v : (1 - Math.cos(PI * v)) / 2, p = A.lerp(Bq, f); p.y = chao ? y0 + 0.001 : yb + sobe * Math.sin(PI * v); return p; };
        for (const chao of [false, true]) if (!(chao ? r > 0 && C.esc[r - 1].includes(k) : C.esc[r] && C.esc[r].includes(k))) for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const p00 = ponto(i / U, j / Vn, chao), p10 = ponto((i + 1) / U, j / Vn, chao), p01 = ponto(i / U, (j + 1) / Vn, chao), p11 = ponto((i + 1) / U, (j + 1) / Vn, chao); pos.push(p00, p10, p11, p00, p11, p01); }
        const g = new THREE.BufferGeometry().setFromPoints(pos); g.computeVertexNormals(); J.add(corr, g, null, PD);
        /* as paredes de cima da abóbada até o piso de cima (tímpanos) */
        J.add(corr, new THREE.BoxGeometry(ww, 0.75, 0.06), em(q, 0, y0 + oh - 0.375, -C.esp / 2 - 0.03), PD);
        if (C.esc[r] && C.esc[r].includes(k)) { const da = C.esp / 2 + C.amb / 2, NS = 12; for (let i = 0; i < NS; i++) { const t = T[k] + (i + 0.5) / NS * (T[k + 1] - T[k]), tx = -Math.sin(t) * (C.a - da), tz = Math.cos(t) * (C.b - da), hh = (i + 1) * oh / NS, len = Math.hypot(tx, tz) * (T[k + 1] - T[k]) / NS + 0.03;   /* escada do corredor: sobe ao longo do vão até o andar de cima */
          J.add(corr, new THREE.BoxGeometry(len, hh, C.amb * 0.62), new THREE.Matrix4().makeRotationY(Math.atan2(-tz, tx)).setPosition(cx + Math.cos(t) * (C.a - da), y0 + hh / 2, cz + Math.sin(t) * (C.b - da)), PD); } } }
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
    const tc = k => (T[k] + T[k + 1]) / 2, aberto = t => Math.cos(t - PI / 2) > Math.cos(0.8), linhas = [], c0 = lin(cor.toldo[0]), c1 = lin(cor.toldo[1]), veu = new THREE.Group(), JV = colJunta(pecas ? colPecaToldo : null), cordaM = smat(null, cor.corda, { rough: 1 }); veu.userData.teto = true; veu.name = 'toldo';
    for (let k = 0; k < n; k++) { const t = tc(k), A = pontaMastro[k], B = Pt(t, fo, yo), Ci = Pt(t, fi, yi), D = Pt(t, fr, yr); linhas.push(A, B, B, Ci, Ci, D); const t2 = tc((k + 1) % n) + (k + 1 === n ? 2 * PI : 0); linhas.push(D, Pt(t2, fr, yr));
      if (aberto(t) && aberto(t2)) { const g = new THREE.CylinderGeometry(0.09, 0.09, B.distanceTo(Pt(t, 0.84, yo - 0.7)), 7); g.rotateZ(PI / 2); const m = new THREE.Matrix4().lookAt(B, Pt(t, 0.84, yo - 0.7), Y), e = B.clone().add(Pt(t, 0.84, yo - 0.7)).multiplyScalar(0.5); m.setPosition(e); g.rotateY(PI / 2); JV.add(pano, g, m, { cor: c1 }); continue; }
      const U = 5, Vn = 7, pos = [], pp = (u, v) => { const tt = t + (t2 - t) * u, p = Pt(tt, fo + (fi - fo) * v, yo + (yi - yo) * v); p.y -= 0.32 * Math.sin(PI * u) * (0.35 + 0.65 * Math.sin(PI * v)) + 0.15 * Math.sin(PI * v); return p; };
      for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const a = pp(i / U, j / Vn), b2 = pp((i + 1) / U, j / Vn), c = pp((i + 1) / U, (j + 1) / Vn), d = pp(i / U, (j + 1) / Vn); pos.push(a, b2, c, a, c, d); }
      const g = new THREE.BufferGeometry().setFromPoints(pos); g.computeVertexNormals(); JV.add(pano, g, null, { uv: 0.5, cor: k % 2 ? c1 : c0 }); }
    for (let i = 0; i + 1 < linhas.length; i += 2) { const A0 = linhas[i], B0 = linhas[i + 1], len = A0.distanceTo(B0); if (len < 0.01) continue; const g = new THREE.CylinderGeometry(0.022, 0.022, len, 4); g.rotateX(PI / 2); JV.add(cordaM, g, new THREE.Matrix4().lookAt(A0, B0, Y).setPosition((A0.x + B0.x) / 2, (A0.y + B0.y) / 2, (A0.z + B0.z) / 2)); }
    if (pecas) o.userData.toldo = JV.monta(null); else { JV.monta(veu); o.add(veu); } }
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
  /* ===================== POR DENTRO (etapa 2) =====================
     Perfil da arquibancada medido a partir da face interna do segundo anel de arcos (d = 0 lá, cresce para a arena):
     passeio do alto (no nível do corredor do 3º andar) → 5 fileiras do anel de cima → passeio do meio (praecinctio) → 5 fileiras do
     anel de baixo → terraço do pódio (bancos dos nobres) → balaustrada → parede do pódio com afrescos → canaleta → arena.
     colPerfil(d) dá a altura do chão em cada d (o jogo usa na etapa 3 para subir quem anda e senta nos degraus). */
  const ai = C.a - C.esp / 2 - C.amb - C.esp2, bi = C.b - C.esp / 2 - C.amb - C.esp2, V = C.cav, yTop = C.base + 2 * oh;
  const dA = V.p3, dB = dA + V.n * V.fila, dC = dB + V.p2, dD = dC + V.n * V.fila, dE = dD + V.terr, dF = dE + V.bal, yP2 = colPerfil(dB + 0.01), yPod = V.yPod;
  const tcen = k => (T[k] + T[k + 1]) / 2, tb = (T[1] + T[2]) / 2 - 0.05;
  const faixas = (gaps, d) => { const cuts = gaps.map(([k, wd]) => { let tc = tcen(k); while (tc < tb) tc += 2 * PI; while (tc >= tb + 2 * PI) tc -= 2 * PI; const hh = wd / 2 / (ai - d + bi - d) * 2; return [tc - hh, tc + hh]; }).sort((a, b2) => a[0] - b2[0]);
    const out = []; let s = tb; for (const [a, b2] of cuts) { if (a > s) out.push([s, a]); s = Math.max(s, b2); } if (s < tb + 2 * PI) out.push([s, tb + 2 * PI]); return out; };
  const corte = (k, wd, d) => { let tc = tcen(k); const hh = wd / 2 / (ai - d + bi - d) * 2; return [tc - hh, tc + hh]; };
  const setor = (d0, d1, t0, t1, y0, y1, mats, op) => { const nS = Math.max(2, Math.ceil((t1 - t0) / (2 * PI) * 200)), s = new THREE.Shape();
    for (let i = 0; i <= nS; i++) { const t = t0 + (t1 - t0) * i / nS; s[i ? 'lineTo' : 'moveTo'](Math.cos(t) * (ai - d0), -Math.sin(t) * (bi - d0)); }
    for (let i = nS; i >= 0; i--) { const t = t0 + (t1 - t0) * i / nS; s.lineTo(Math.cos(t) * (ai - d1), -Math.sin(t) * (bi - d1)); }
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.005, y1 - y0), bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(cx, y0, cz);
    if (Array.isArray(mats)) J.addG(mats, g, null, op); else J.add(mats, g, null, op); };
  const qIn = (t, d) => { const A = ai - d, Bb = bi - d, x = cx + Math.cos(t) * A, z = cz + Math.sin(t) * Bb; let nx = -Math.cos(t) * Bb, nz = -Math.sin(t) * A; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
    return { M: new THREE.Matrix4().makeBasis(new THREE.Vector3(nz, 0, -nx), Y, new THREE.Vector3(nx, 0, nz)).setPosition(x, 0, z), x, z }; };
  const pedraIn = (x, y, z) => { const k = pedra(x, y + 3, z); return k; }, PI2 = { uv: 0.28, cor: pedraIn }, PM = { uv: 0.3, cor: (x, y, z) => { const v = 0.93 + 0.07 * rv(x * 0.8 + z * 0.3, y * 0.7); return [v, v, v * 0.98]; } };
  const areiaV = smat(null, cor.areia, { rough: 1, vc: true }), rede = new THREE.MeshStandardMaterial({ map: colRede(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), afresco = new THREE.MeshStandardMaterial({ map: colFresco(), roughness: 0.8 }),
    letras2 = new THREE.MeshStandardMaterial({ map: colPlaca(), roughness: 0.6 }), pinhoD = smat('oldplank', '#9a7650', { bump: 0.7, side: THREE.DoubleSide });
  const assentoV = smat('stoneblock', '#e4d9bd', { bump: 0.35, vc: true }), espelhoV = smat('stoneblock', '#9a8a68', { bump: 0.7, vc: true }), marmoreV = smat('thmarble', '#f2ede3', { bump: 0.25, rough: 0.45, vc: true }), marmore2 = smat('thmarble', '#d8d0c0', { bump: 0.25, vc: true }),
    degrauV = smat('stoneblock', '#efe6cf', { bump: 0.3, vc: true }), carmim = smat('cloth', cor.rei[0], { bump: 0.3, side: THREE.DoubleSide }), azul = smat('cloth', '#26365e', { bump: 0.3, side: THREE.DoubleSide }), marfim = smat(null, '#efe4c8', { rough: 0.35 }),
    telha = smat('kawara', '#b4643c', { bump: 0.8 }), pinho = smat('oldplank', '#9a7650', { bump: 0.7 }), fogo = smat(null, '#ffb040', { emissive: '#ff8a20', ei: 2.4 });
  /* vãos: vomitórios do anel de baixo (12), do anel de cima (8), portões leste e oeste, camarote do rei (norte) e do magistrado (sul) */
  const VOM1 = C.vom1, VOM2 = C.vom2, PORT = [C.q, 3 * C.q], WV = 1.0, WP = 2.5, WREI = 5.0, WMAG = 3.8, WCASA = C.casaW, gCASA = C.casas.map(c => [c[0], WCASA]);
  const gapsII = j => j >= 2 ? VOM2.map(k => [k, WV]) : [];
  const gapsI = j => [...(j >= 2 ? VOM1.map(k => [k, WV]) : []), ...PORT.map(k => [k, WP]), [2 * C.q, WREI], [0, WMAG], ...(j >= C.casaF ? gCASA : [])];
  const gapsT = [...PORT.map(k => [k, WP]), [2 * C.q, WREI], [0, WMAG], ...gCASA];
  /* passeio do alto e passeio do meio; nos portões leste e oeste o túnel passa por baixo (a pedra começa em 3,55) */
  const gPORT = PORT.map(k => [k, WP]), YT = 3.55;
  for (const [t0, t1] of faixas(gPORT, dA / 2)) setor(0, dA, t0, t1, 0, yTop, [degrauV, espelhoV], PI2);
  for (const [t0, t1] of faixas(gPORT, (dB + dC) / 2)) { setor(dB, dC, t0, t1, 0, yP2, [degrauV, espelhoV], PI2); setor(dC - 0.06, dC, t0, t1, yP2 - 0.08, yP2 + 0.03, marmoreV, PM); }
  for (const k of PORT) { const [a, b2] = corte(k, WP, dA / 2); setor(0, dA, a, b2, YT, yTop, [degrauV, espelhoV], PI2); const [a2, b3] = corte(k, WP, (dB + dC) / 2); setor(dB, dC, a2, b3, YT, yP2, [degrauV, espelhoV], PI2); setor(dC - 0.06, dC, a2, b3, yP2 - 0.08, yP2 + 0.03, marmoreV, PM); }
  /* fileiras: assento claro, frente escura, beirada de mármore; escadinhas radiais nas divisas ímpares; parapeito dos dois lados de cada vão */
  const fila = (z0, j, gaps, yRow, pontes) => { const d0 = z0 + j * V.fila, d1 = d0 + V.fila, dm = (d0 + d1) / 2;
    for (const [k, wd] of pontes || []) { const [a, b2] = corte(k, wd, dm); setor(d0, d1, a, b2, YT, yRow, [assentoV, espelhoV], PI2); setor(d1 - 0.06, d1, a, b2, yRow - 0.09, yRow + 0.025, marmoreV, PM); }
    for (const [t0, t1] of faixas([...gaps, ...(pontes || [])], dm)) { setor(d0, d1, t0, t1, 0, yRow, [assentoV, espelhoV], PI2); setor(d1 - 0.06, d1, t0, t1, yRow - 0.09, yRow + 0.025, marmoreV, PM); }
    for (const [k, wd] of gaps) { const [a, b2] = corte(k, wd, dm), e = 0.14 / (ai - dm); setor(d0, d1, a - e, a, 0, yRow + 0.32, marmore2, PM); setor(d0, d1, b2, b2 + e, 0, yRow + 0.32, marmore2, PM); }
    for (let k = 1; k < n; k += 2) { if (gaps.some(([g, wd]) => Math.abs(tcen(g) - T[k]) < (wd / 2 + 0.5) / (ai - dm))) continue; const e = 0.2 / (ai - dm); setor(d0, dm, T[k] - e, T[k] + e, yRow, yRow + V.sobe / 2, degrauV, PM); } };
  for (let j = 0; j < V.n; j++) { fila(dA, j, gapsII(j), yTop - 0.4 - j * V.sobe, gPORT); fila(dC, j, gapsI(j), yP2 - (j + 1) * V.sobe); }
  /* chão dos vãos dos vomitórios e as portas (escuras, com batentes e verga de mármore) na frente da fileira de cima do vão */
  const porta = (t, d, y0, hh, wd) => { const q = qIn(t, d); J.add(escuro, new THREE.BoxGeometry(wd, hh, 0.04), em(q, 0, y0 + hh / 2, 0.02)); caixa(q, marmoreV, wd + 0.3, 0.16, 0.14, 0, y0 + hh + 0.08, 0.06, PM); for (const sx of [-1, 1]) caixa(q, marmoreV, 0.14, hh, 0.1, sx * (wd / 2 + 0.07), y0 + hh / 2, 0.05, PM); };
  for (const k of VOM1) { const [a, b2] = corte(k, WV, dC + 3 * V.fila); setor(dC + 2 * V.fila, dD, a, b2, 0, yPod, [degrauV, espelhoV], PI2); porta(tcen(k), dC + 2 * V.fila, yPod, 1.1, 0.7); }
  for (const k of VOM2) { const [a, b2] = corte(k, WV, dA + 3 * V.fila); setor(dA + 2 * V.fila, dB, a, b2, 0, yP2, [degrauV, espelhoV], PI2); porta(tcen(k), dA + 2 * V.fila, yP2, 1.1, 0.7); }
  /* terraço do pódio com os bancos dos nobres, balaustrada de mármore e a parede do pódio */
  for (const [t0, t1] of faixas(gapsT, dD + 0.5)) { setor(dD, dE, t0, t1, 0, yPod, [marmoreV, marmore2], PM); setor(dE, dF, t0, t1, 0, yPod + 0.55, [marmoreV, marmore2], PM); setor(dE - 0.03, dF + 0.03, t0, t1, yPod + 0.55, yPod + 0.62, marmoreV, PM);
    const dm = dD + 0.55, passo = 0.95 / (ai - dm); for (let t = t0 + passo / 2; t < t1 - passo / 3; t += passo) { const q = qIn(t, dm); caixa(q, marmoreV, 0.72, 0.36, 0.4, 0, yPod + 0.18, 0, PM); caixa(q, marmoreV, 0.72, 0.34, 0.07, 0, yPod + 0.52, -0.2, PM); caixa(q, carmim, 0.6, 0.04, 0.32, 0, yPod + 0.38, 0.01); }
    /* rede de proteção: mastros de bronze, rede e rolos de marfim por cima (as feras não sobem) */
    const dr = dF - 0.06, pp = 1.4 / (ai - dr); let ant = null; for (let t = t0 + pp / 3; t < t1; t += pp) { const q = qIn(t, dr), p = new THREE.Vector3(0, 0, 0).applyMatrix4(q.M); J.add(bronze, new THREE.CylinderGeometry(0.035, 0.045, 1.1, 7), em(q, 0, yPod + 1.15, 0), { uv: 1, cor: brz });
      if (ant) { const mid = p.clone().add(ant).multiplyScalar(0.5), len = p.distanceTo(ant), m = new THREE.Matrix4().lookAt(ant, p, Y).setPosition(mid.x, yPod + 1.62, mid.z); J.add(marfim, new THREE.CylinderGeometry(0.06, 0.06, len, 10).rotateX(PI / 2), m);
        const net = new THREE.PlaneGeometry(len, 0.95); net.rotateY(PI / 2); const m2 = new THREE.Matrix4().lookAt(ant, p, Y).setPosition(mid.x, yPod + 1.1, mid.z); J.add(rede, net, m2, { uv: 2.2 }); } ant = p; } }
  /* afrescos das batalhas de Nae na parede do pódio (faixa pintada entre a canaleta e o terraço) */
  for (const [t0, t1] of faixas([...PORT.map(k => [k, WP]), [2 * C.q, 1.9], [0, 1.9]], dF)) { const N = Math.ceil((t1 - t0) / (2 * PI) * 260), pos = [], uv = [], dd = dF + 0.012;
    for (let i = 0; i < N; i++) { const ta = t0 + (t1 - t0) * i / N, tb2 = t0 + (t1 - t0) * (i + 1) / N, P0 = [cx + Math.cos(ta) * (ai - dd), cz + Math.sin(ta) * (bi - dd)], P1 = [cx + Math.cos(tb2) * (ai - dd), cz + Math.sin(tb2) * (bi - dd)], u0 = (ta - tb) / (2 * PI) * 3, u1 = (tb2 - tb) / (2 * PI) * 3, y0 = 0.12, y1 = yPod - 0.06;
      pos.push(P0[0], y0, P0[1], P1[0], y0, P1[1], P1[0], y1, P1[1], P0[0], y0, P0[1], P1[0], y1, P1[1], P0[0], y1, P0[1]); uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); J.add(afresco, g); }
  /* canaleta de água (euripus) com grelhas, e a arena de areia com marcas de rastelo, manchas e os alçapões com argolas */
  for (const [t0, t1] of faixas([], dF)) { setor(dF, dF + 0.32, t0, t1, -0.06, 0.02, escuro); for (let t = t0; t < t1; t += 1.6 / (ai - dF)) { const q = qIn(t, dF + 0.16); caixa(q, ferro, 0.5, 0.02, 0.28, 0, 0.03, 0); } }
  { const A = ai - dF - 0.32, Bb = bi - dF - 0.32, NR = 14, NT = 128, pos = [], col = []; const pt = (i, j) => { const r = i / NR, t = j / NT * 2 * PI; return [cx + Math.cos(t) * A * r, 0.05, cz + Math.sin(t) * Bb * r]; };
    const cA = (x, z) => { const v = 0.9 + 0.12 * rv(x * 0.5, z * 0.5) + 0.05 * Math.sin((z - cz) * 9) * (rv(x * 0.2, z * 0.2) > 0.5 ? 1 : 0) - (rv(x * 1.3 + 7, z * 1.3) > 0.82 ? 0.12 : 0); return [v, v * 0.97, v * 0.9]; };
    for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) { const a = pt(i, j), b2 = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); for (const p of [a, c, b2, a, d, c]) { pos.push(...p); col.push(...cA(p[0], p[2])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); J.add(areiaV, g, null, { uv: 0.6, cor: (x, y, z) => cA(x, z) }); }
  for (const [dx, dz] of C.alcapoes) { const M = new THREE.Matrix4().makeTranslation(cx + dx, 0, cz + dz); J.add(tabua, new THREE.BoxGeometry(1.2, 0.05, 1.2), M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.07, 0)));
    for (const [sx, sz, lx, lz] of [[0, -0.62, 1.3, 0.06], [0, 0.62, 1.3, 0.06], [-0.62, 0, 0.06, 1.3], [0.62, 0, 0.06, 1.3]]) J.add(ferro, new THREE.BoxGeometry(lx, 0.07, lz), M.clone().multiply(new THREE.Matrix4().makeTranslation(sx, 0.075, sz)));
    J.add(ferro, new THREE.TorusGeometry(0.09, 0.018, 6, 12).rotateX(PI / 2), M.clone().multiply(new THREE.Matrix4().makeTranslation(0.35, 0.1, 0))); }
  /* portões leste (Triunfal) e oeste (dos Mortos): túnel por baixo do anel de baixo, ponte por cima, portal em arco com portas de madeira e ferro e o nome */
  for (const k of PORT) { const [a, b2] = corte(k, WP, (dC + dF) / 2), e = 0.3 / (ai - dD); setor(dC, dF, a - e, a, 0, 3.9, [assentoV, espelhoV], PI2); setor(dC, dF, b2, b2 + e, 0, 3.9, [assentoV, espelhoV], PI2); setor(dC, dF, a, b2, 3.55, 3.9, [degrauV, espelhoV], PI2); setor(dF - 0.15, dF, a - e, b2 + e, 3.9, 4.45, marmoreV, PM);
    setor(-0.05, dF, a, b2, -0.02, 0.05, smat('stoneblock', '#7c6e54', { bump: 0.6 }));
    J.forca('Q.' + k); const q = qIn(tcen(k), dF); J.add(marmoreV, paredeArco(3.3, 3.9, 2.3, 2.3, 0.36), em(q, 0, 0, 0.12), PM); J.add(marmoreV, arquivolta(1.15, 1.33, 0.06), em(q, 0, 2.3, 0.3), PM); caixa(q, marmoreV, 0.24, 0.36, 0.12, 0, 3.55, 0.33, PM);
    for (const sx of [-1, 1]) { J.add(madeira, new THREE.BoxGeometry(1.12, 2.25, 0.09), em(q, sx * 0.57, 1.15, 0.04)); for (const yy of [0.35, 1.15, 1.95]) caixa(q, ferro, 1.1, 0.07, 0.03, sx * 0.57, yy, 0.1); J.add(ferro, new THREE.TorusGeometry(0.1, 0.02, 6, 12), em(q, sx * 0.18, 1.1, 0.11)); }
    { const g = new THREE.PlaneGeometry(2.2, 0.3), uv = g.attributes.uv, row = k === 3 * C.q ? 0 : 1; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), (row === 0 ? 0.5 : 0) + uv.getY(i) * 0.5); J.add(letras2, g, em(q, 0, 3.48, 0.31)); } J.forca(null); }
  /* camarotes: do rei ao norte (vão 24) e do magistrado ao sul (vão 0), com portinha da arena embaixo */
  for (const [k, wd, rei] of [[2 * C.q, WREI, true], [0, WMAG, false]]) { J.forca('R.' + k); const [a, b2] = corte(k, wd, (dC + dF) / 2), yp = 2.65, q = qIn(tcen(k), (dC + dF) / 2 + 0.2), half = wd / 2 - 0.2, fundo = (dF - dC) / 2 + 0.2;
    setor(dC, dF, a, b2, 0, yp - 0.3, [marmore2, marmore2], PM); caixa(q, marmoreV, wd - 0.2, 0.3, dF - dC + 0.5, 0, yp - 0.15, 0.25, PM);
    caixa(q, rei ? carmim : azul, wd - 0.8, 0.02, dF - dC - 0.4, 0, yp + 0.01, 0.1);
    for (const sx of [-1, 1]) caixa(q, marmoreV, 0.14, 0.62, dF - dC, sx * (half + 0.03), yp + 0.31, 0.25, PM);
    caixa(q, marmoreV, wd - 0.3, 0.62, 0.14, 0, yp + 0.31, fundo + 0.15, PM); caixa(q, rei ? ouro : bronze, wd - 0.25, 0.05, 0.2, 0, yp + 0.64, fundo + 0.15, rei ? undefined : { uv: 1, cor: brz });
    const hc = 2.5, cc = coluna(hc, 2, true); for (const sx of [-1, 1]) for (const zz of [fundo - 0.05, -fundo + 0.45]) J.add(marmoreV, cc, em(q, sx * (half - 0.12), yp, zz), PM);
    const yr = yp + hc; caixa(q, marmoreV, wd, 0.36, dF - dC + 0.6, 0, yr + 0.18, 0.25, PM); caixa(q, marmoreV, wd + 0.1, 0.1, dF - dC + 0.75, 0, yr + 0.41, 0.28, PM);
    { const s = new THREE.Shape(); s.moveTo(-wd / 2, 0); s.lineTo(wd / 2, 0); s.lineTo(0, 0.75); s.lineTo(-wd / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: dF - dC + 0.55, bevelEnabled: false }); J.add(marmoreV, g, em(q, 0, yr + 0.46, -(dF - dC) / 2), PM);
      const tl = new THREE.PlaneGeometry(wd / 2 * 1.16, dF - dC + 0.6); for (const sx of [-1, 1]) { const m = em(q, sx * wd / 4, yr + 0.46 + 0.4, 0.25); m.multiply(new THREE.Matrix4().makeRotationZ(sx * -Math.atan2(0.75, wd / 2))); m.multiply(new THREE.Matrix4().makeRotationX(-PI / 2)); J.add(telha, tl, m); } }
    caixa(q, rei ? carmim : azul, wd - 0.4, 0.03, dF - dC, 0, yr - 0.03, 0.25);   /* dossel */
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(0.7, hc - 0.4, 2, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getY(i) * 4 + sx)); g.computeVertexNormals(); J.add(rei ? carmim : azul, g, em(q, sx * (half - 0.5), yp + hc / 2 + 0.15, fundo + 0.05)); }
    if (rei) { caixa(q, ouro, 0.8, 0.5, 0.6, 0, yp + 0.25, -0.35); caixa(q, ouro, 0.8, 1.2, 0.12, 0, yp + 0.95, -0.66); caixa(q, carmim, 0.66, 0.08, 0.5, 0, yp + 0.54, -0.33); caixa(q, carmim, 0.62, 0.8, 0.04, 0, yp + 0.95, -0.59);
      J.add(ouro, new THREE.CylinderGeometry(0.2, 0.17, 0.14, 14, 1, true), em(q, 0, yp + 1.65, -0.66)); for (let i = 0; i < 5; i++) J.add(ouro, new THREE.ConeGeometry(0.035, 0.12, 5), em(q, -0.14 + i * 0.07, yp + 1.78, -0.6));
      for (const sx of [-1, 1]) { caixa(q, bronze, 0.5, 0.4, 0.45, sx * 1.15, yp + 0.2, -0.2, { uv: 1, cor: brz }); caixa(q, bronze, 0.5, 0.7, 0.08, sx * 1.15, yp + 0.6, -0.42, { uv: 1, cor: brz }); }
      const d0 = new THREE.CylinderGeometry(0.32, 0.32, 0.06, 24); d0.rotateX(PI / 2); J.add(ouro, d0, em(q, 0, yr + 0.85, fundo + 0.33)); }
    else { caixa(q, madeira, 1.2, 0.08, 0.6, 0, yp + 0.6, -0.2); for (const sx of [-1, 1]) { caixa(q, bronze, 0.45, 0.4, 0.42, sx * 0.85, yp + 0.2, -0.3, { uv: 1, cor: brz }); caixa(q, bronze, 0.45, 0.6, 0.07, sx * 0.85, yp + 0.55, -0.5, { uv: 1, cor: brz }); } }
    const qd = qIn(tcen(k), dF); J.add(escuro, new THREE.BoxGeometry(1.6, 1.35, 0.05), em(qd, 0, 0.73, 0.02)); caixa(qd, marmoreV, 2.0, 0.2, 0.18, 0, 1.5, 0.08, PM); for (const sx of [-1, 1]) caixa(qd, marmoreV, 0.2, 1.4, 0.16, sx * 0.9, 0.7, 0.07, PM); for (let x = -0.7; x <= 0.71; x += 0.14) J.add(ferro, new THREE.CylinderGeometry(0.015, 0.015, 1.32, 5), em(qd, x, 0.72, 0.06)); J.forca(null); }
  /* braseiros no terraço (acesos à noite) */
  /* camarotes das cinco casas nobres (v1.405): no pódio e nas três fileiras de baixo, dois de cada lado do camarote do rei e um ao
     lado do magistrado. Mais baixos e mais simples que o real: sem frontão nem telhado, com toldo, cortinas, tapete e estandarte
     nas cores da casa e o brasão (disco) na cor do metal dela. Só o do rei fica no eixo norte, com dossel carmim e o disco de ouro. */
  { const HS = typeof HOUSES !== 'undefined' ? HOUSES : [], ypC = C.casaY, dH = dC + C.casaF * V.fila, hcC = 1.9;
    C.casas.forEach(([k, hi]) => { const H = HS[hi] || { c1: '#444444', c2: '#cccccc' }, pano = smat('cloth', H.c1, { bump: 0.4 }), metal = smat(null, H.c2, { metal: 0.55, rough: 0.45 }); J.forca('R.' + k);
      const wd = WCASA, [a, b2] = corte(k, wd, (dH + dF) / 2), q = qIn(tcen(k), (dH + dF) / 2 + 0.1), half = wd / 2 - 0.15, prof = dF - dH, fundo = prof / 2;
      setor(dH, dF, a, b2, 0, ypC - 0.3, [marmore2, marmore2], PM); caixa(q, marmoreV, wd - 0.1, 0.3, prof + 0.3, 0, ypC - 0.15, 0.1, PM);
      caixa(q, pano, wd - 0.7, 0.02, prof - 0.5, 0, ypC + 0.01, 0);   /* tapete */
      caixa(q, marmoreV, wd - 0.2, 0.55, 0.12, 0, ypC + 0.275, fundo - 0.02, PM); caixa(q, metal, wd - 0.2, 0.04, 0.16, 0, ypC + 0.57, fundo - 0.02);   /* parapeito da frente com o friso de metal */
      for (const sx of [-1, 1]) caixa(q, marmoreV, 0.12, 0.55, prof * 0.45, sx * (half + 0.02), ypC + 0.275, fundo - prof * 0.225, PM);   /* muretas laterais só na metade da frente: entra-se pelos lados, da fileira */
      const cc = coluna(hcC, 2, true); for (const sx of [-1, 1]) for (const zz of [fundo - 0.1, -fundo + 0.1]) J.add(marmoreV, cc, em(q, sx * (half - 0.1), ypC, zz), PM);
      const yr = ypC + hcC; J.forca('V.c' + k);   /* a cobertura é peça à parte, do tipo do toldo: some para quem está dentro, e os nobres aparecem */
      caixa(q, marmoreV, wd, 0.2, prof + 0.25, 0, yr + 0.1, 0, PM); caixa(q, metal, wd + 0.06, 0.05, prof + 0.32, 0, yr + 0.22, 0);
      { const g = new THREE.BoxGeometry(wd - 0.1, 0.04, prof + 0.6); g.rotateX(0.16); J.add(pano, g, em(q, 0, yr + 0.42, 0.1)); }   /* toldo de pano, caído para a arena */ J.forca('R.' + k);
      for (const sx of [-1, 1]) caixa(q, pano, 0.5, hcC - 0.3, 0.05, sx * (half - 0.38), ypC + hcC / 2 + 0.1, fundo - 0.06);   /* cortinas */
      /* estandarte pendurado na parede do pódio, com o brasão */
      caixa(q, pano, 0.95, 1.3, 0.04, 0, ypC - 0.78, fundo + 0.2); caixa(q, metal, 1.05, 0.05, 0.06, 0, ypC - 0.12, fundo + 0.2);
      J.forca('V.c' + k);
      { const d1 = new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20); d1.rotateX(PI / 2); J.add(metal, d1, em(q, 0, yr + 0.5, fundo + 0.2)); } J.forca('R.' + k);
      { const d0 = new THREE.CylinderGeometry(0.27, 0.27, 0.05, 20); d0.rotateX(PI / 2); J.add(metal, d0, em(q, 0, ypC - 0.7, fundo + 0.24)); }
      /* a cadeira do lorde no meio e uma de cada lado */
      for (const [sx, alto] of [[0, 0.75], [-0.95, 0.55], [0.95, 0.55]]) { caixa(q, pinho, 0.5, 0.4, 0.45, sx, ypC + 0.2, -0.35); caixa(q, pinho, 0.5, alto, 0.08, sx, ypC + 0.4 + alto / 2, -0.58); caixa(q, pano, 0.42, 0.05, 0.38, sx, ypC + 0.42, -0.33); }
      J.forca(null); }); }
  for (let k = 3; k < n; k += 6) { if (PORT.some(p => Math.abs(p - k) < 2) || Math.abs(k - 2 * C.q) < 4 || C.casas.some(c => c[0] === k) || k < 2 || k > n - 2) continue; const q = qIn(tcen(k), dE - 0.3);
    for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI; J.add(bronze, new THREE.CylinderGeometry(0.02, 0.02, 0.72, 5).rotateZ(0.18 * (i ? 1 : 1)), em(q, Math.cos(a) * 0.13, yPod + 0.36, Math.sin(a) * 0.13, -a), { uv: 1, cor: brz }); }
    J.add(bronze, new THREE.LatheGeometry([V2(0.04, 0), V2(0.2, 0.06), V2(0.25, 0.2), V2(0.22, 0.22)], 14), em(q, 0, yPod + 0.7, 0), { uv: 1, cor: brz }); J.add(escuro, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), em(q, 0, yPod + 0.88, 0));
    if (night) J.add(fogo, new THREE.ConeGeometry(0.16, 0.42, 9), em(q, 0, yPod + 1.1, 0)); }
  /* galeria do alto: colunata coríntia sobre o segundo anel, telhado de telhas, e os bancos de madeira do povo no terraço do 3º andar */
  for (let k = 0; k < n; k++) { const q2 = quadro(k, C.esp / 2 + C.amb + C.esp2 / 2), q1 = quadro(k, 0), yb = topoO;
    { const pos = [], a0 = new THREE.Vector3(-q1.w / 2, 0, -C.esp / 2).applyMatrix4(q1.M), a1 = new THREE.Vector3(q1.w / 2, 0, -C.esp / 2).applyMatrix4(q1.M), b0 = new THREE.Vector3(-q2.w / 2, 0, -C.esp2 / 2).applyMatrix4(q2.M), b1 = new THREE.Vector3(q2.w / 2, 0, -C.esp2 / 2).applyMatrix4(q2.M);
      const P = (u, v, y) => { const p = a0.clone().lerp(a1, u).lerp(b0.clone().lerp(b1, u), v); p.y = y; return p; }; if (!C.esc[2].includes(k)) for (const [v0, v1, y] of [[0, 1, yb + 0.02]]) pos.push(P(0, v0, y), P(1, v0, y), P(1, v1, y), P(0, v0, y), P(1, v1, y), P(0, v1, y));
      if (!C.esc[2].includes(k)) for (let s = 0; s < 3; s++) { const v0 = s / 4, v1 = (s + 1) / 4, y = yb + 0.3 * (3 - s); pos.push(P(0, v0, y), P(1, v0, y), P(1, v1, y), P(0, v0, y), P(1, v1, y), P(0, v1, y), P(0, v1, y), P(1, v1, y), P(1, v1, y - 0.3), P(0, v1, y), P(1, v1, y - 0.3), P(0, v1, y - 0.3)); }
      const g = new THREE.BufferGeometry().setFromPoints(pos); g.computeVertexNormals(); J.add(pinhoD, g, null, { uv: 0.5 });
      const r0 = P(0, 0, yb + C.atico - 0.05), r1 = P(1, 0, yb + C.atico - 0.05), r2 = P(1, 1.08, yb + 1.85), r3 = P(0, 1.08, yb + 1.85) }
    J.add(marmoreV, coluna(1.75, 2, true), em(q2, -q2.w / 2, yb, -C.esp2 / 2 + 0.12), PM); caixa(q2, marmoreV, q2.w + 0.04, 0.18, 0.34, 0, yb + 1.78, -C.esp2 / 2 + 0.12, PM); }
  if (pecas) return { pecas: J.monta(null), toldo: o.userData.toldo };
  o.userData.tris = J.monta(o);
  return o; }
/* o hipogeu (subsolo da arena): corredor central de leste a oeste com rampas até os portões, seis elevadores com cabrestante embaixo dos
   alçapões, jaulas das feras ao norte, celas dos gladiadores e a sala das armadilhas ao sul, e o corredor curvo de serviço por trás.
   Sem teto (o jogo mostra o andar em corte). Mesma origem do Coliseu: canto noroeste do lote. */
function mColiseuSub(b, pecas) {
  const o = grp(), w = b ? b.w : COL3.lw, h = b ? b.h : COL3.lh, cx = w / 2, cz = h / 2, C = COL3, PI = Math.PI, J = colJunta(pecas ? (X, Yy, Z) => Yy < -3.3 && Yy > -3.45 ? 'HF' : 'H.' + Math.floor((X - COL3.cx) + (Z - COL3.cz)) : null), Y = new THREE.Vector3(0, 1, 0);
  const pedra = smat('stoneblock', '#a49478', { bump: 0.7, vc: true }), chao = smat('stoneblock', '#7c6e58', { bump: 0.5, vc: true }), madeira = smat('oldplank', '#7a5a3a', { bump: 0.9 }), ferro = smat(null, C.cor.ferro, { metal: 0.6, rough: 0.55 }),
    palha = smat(null, '#b8964a', { rough: 1, vc: true }), corda = smat(null, '#8a7450', { rough: 1 }), escuro = smat(null, C.cor.sombra, { rough: 1 }), bronze = smat(null, C.cor.bronze, { metal: 0.7, rough: 0.45 }), fogo = smat(null, '#ffb040', { emissive: '#ff8a20', ei: 2.4 }), pano = smat('cloth', '#7a6a50', { bump: 0.4 });
  const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, sujo = (x, y, z) => { const v = 0.7 + 0.3 * hs(Math.floor(x * 2), Math.floor(z * 2 + y)) - (y < -2.9 ? 0.15 : 0); return [v, v * 0.97, v * 0.92]; };
  const P = { uv: 0.16, cor: sujo }, Y0 = -3.4, HH = 3.4, A = C.arena[0] - 0.2, B = C.arena[1] - 0.2;
  const M = (x, y, z, ry) => new THREE.Matrix4().compose(new THREE.Vector3(cx + x, y, cz + z), new THREE.Quaternion().setFromAxisAngle(Y, ry || 0), new THREE.Vector3(1, 1, 1));
  const cx3 = (mat, sx, sy, sz, x, y, z, ry, op) => J.add(mat, new THREE.BoxGeometry(sx, sy, sz), M(x, y, z, ry), op);
  /* chão e a parede curva de fora */
  { const s = new THREE.Shape(); s.absellipse(0, 0, A + 0.4, B + 0.4, 0, 2 * PI, false, 0); const g = new THREE.ShapeGeometry(s, 96); g.rotateX(-PI / 2); g.translate(cx, Y0, cz); J.add(chao, g, null, P);
    const s2 = new THREE.Shape(); s2.absellipse(0, 0, A + 0.4, B + 0.4, 0, 2 * PI, false, 0); const f = new THREE.Path(); f.absellipse(0, 0, A, B, 0, 2 * PI, true, 0); s2.holes.push(f); const g2 = new THREE.ExtrudeGeometry(s2, { depth: HH, bevelEnabled: false, curveSegments: 96 }); g2.rotateX(-PI / 2); g2.translate(cx, Y0, cz); J.add(pedra, g2, null, P); }
  /* paredes com arcos de um vão (1,7 de largura) virado para o corredor central */
  const vao = (larg, alt, ow, ys, esp) => { const s = new THREE.Shape(); s.moveTo(-larg / 2, 0); s.lineTo(larg / 2, 0); s.lineTo(larg / 2, alt); s.lineTo(-larg / 2, alt); s.lineTo(-larg / 2, 0); const f = new THREE.Path(); f.moveTo(-ow / 2, 0.02); f.lineTo(ow / 2, 0.02); f.lineTo(ow / 2, ys); f.absarc(0, ys, ow / 2, 0, PI, false); f.lineTo(-ow / 2, 0.02); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -esp / 2); return g; };
  const XE = C.hipo.xe, BAYS = [], LIFT = C.lifts, zc = C.hipo.zc, zb = C.hipo.zb, ehLift = x => LIFT.some(l => Math.abs(l - x) < 0.01); for (let x = -XE; x <= XE + 0.01; x += 1.7) BAYS.push(Math.round(x * 100) / 100);
  for (const sz of [-1, 1]) {
    for (const x of BAYS) { const lift = ehLift(x); J.add(pedra, vao(1.7, HH, lift ? 1.3 : 0.95, lift ? 2.2 : 1.5, 0.3), M(x, Y0, sz * zc, sz > 0 ? 0 : PI), P); }
    for (let i = 0; i <= BAYS.length; i++) { const x = -(XE + 0.85) + i * 1.7; cx3(pedra, 0.25, HH, zb - zc, x, Y0 + HH / 2, sz * (zc + zb) / 2, 0, P); }
    { let x0 = -(XE + 1); for (const lx of [...LIFT, 99]) { const x1 = Math.min(XE + 1, lx - 0.45); if (x1 > x0) cx3(pedra, x1 - x0, HH, 0.3, (x0 + x1) / 2, Y0 + HH / 2, sz * zb, 0, P); x0 = lx + 0.45; } }   /* parede de trás com a porta de cada elevador */
    for (const x of BAYS) { if (ehLift(x)) continue; const zm = sz * (zc + zb) / 2;
      if (sz < 0) { /* jaula: grades na boca do arco, palha, cocho e argola com corrente */ for (let k = -0.4; k <= 0.41; k += 0.115) J.add(ferro, new THREE.CylinderGeometry(0.02, 0.02, 1.95, 5), M(x + k, Y0 + 0.98, sz * zc + sz * 0.2)); cx3(ferro, 1.0, 0.05, 0.05, x, Y0 + 1.9, sz * zc + sz * 0.2);
        cx3(palha, 1.4, 0.04, 2.4, x, Y0 + 0.02, zm, 0, { cor: sujo }); cx3(madeira, 0.9, 0.22, 0.3, x, Y0 + 0.11, sz * (zb - 0.35)); J.add(ferro, new THREE.TorusGeometry(0.08, 0.02, 6, 10), M(x + 0.4, Y0 + 1.0, sz * (zb - 0.17))); }
      else if (x < XE - 3.8) { /* cela de gladiador: porta de tábuas, catre, balde, escudo e lança na parede */ cx3(madeira, 0.9, 1.45, 0.07, x, Y0 + 0.75, sz * zc + 0.2); for (const yy of [0.3, 1.2]) cx3(ferro, 0.9, 0.05, 0.03, x, Y0 + yy, sz * zc + 0.25);
        cx3(madeira, 0.55, 0.3, 1.5, x - 0.35, Y0 + 0.15, zm + 0.3); cx3(pano, 0.5, 0.06, 1.3, x - 0.35, Y0 + 0.33, zm + 0.35); J.add(madeira, new THREE.CylinderGeometry(0.12, 0.1, 0.25, 10), M(x + 0.45, Y0 + 0.13, zm + 0.8));
        const e = new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16); e.rotateX(PI / 2); J.add(bronze, e, M(x + 0.2, Y0 + 1.4, sz * (zb - 0.18))); J.add(madeira, new THREE.CylinderGeometry(0.02, 0.02, 1.8, 5), M(x + 0.55, Y0 + 1.2, sz * (zb - 0.2), 0)); }
    }
    /* sala das armadilhas (sul, nos dois últimos vãos): engrenagens, carretéis de corda, contrapesos e alavancas */
    if (sz > 0) { for (const [x, r] of [[XE - 3.4, 0.55], [XE, 0.45]]) { const g = new THREE.CylinderGeometry(r, r, 0.12, 24); g.rotateX(PI / 2); J.add(madeira, g, M(x, Y0 + 1.3, zc + 1.2)); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; cx3(madeira, 0.1, 0.14, 0.12, x + Math.cos(a) * (r + 0.05), Y0 + 1.3 + Math.sin(a) * (r + 0.05), zc + 1.2, 0); }
        const ax = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8); ax.rotateX(PI / 2); J.add(ferro, ax, M(x, Y0 + 1.3, zc + 1.5)); const car = new THREE.CylinderGeometry(0.2, 0.2, 0.5, 14); car.rotateX(PI / 2); J.add(corda, car, M(x, Y0 + 1.3, zc + 1.85));
        cx3(pedra, 0.4, 0.4, 0.4, x + 0.5, Y0 + 0.5, zc + 1.95); J.add(corda, new THREE.CylinderGeometry(0.015, 0.015, 0.85, 4), M(x + 0.5, Y0 + 1.12, zc + 1.95)); const al = new THREE.BoxGeometry(0.06, 1.0, 0.06); al.rotateZ(0.4); J.add(madeira, al, M(x - 0.5, Y0 + 0.5, zc + 0.7)); } }
    /* elevadores: quatro postes, viga em cima, plataforma com grade no meio da subida, cordas, e o cabrestante no corredor de trás */
    for (const x of LIFT) { const z = sz * 2.2; for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cx3(madeira, 0.11, HH, 0.11, x + dx, Y0 + HH / 2, z + dz);
      for (const dz of [-0.6, 0.6]) cx3(madeira, 1.35, 0.12, 0.12, x, -0.1, z + dz); cx3(madeira, 1.1, 0.08, 1.1, x, Y0 + 1.6, z); for (const dz of [-0.52, 0.52]) cx3(madeira, 1.1, 0.4, 0.04, x, Y0 + 1.84, z + dz);
      for (const dx of [-0.4, 0.4]) J.add(corda, new THREE.CylinderGeometry(0.015, 0.015, 1.7, 4), M(x + dx, Y0 + 2.5, z));
      const zcap = sz * (zb + 0.75); J.add(madeira, new THREE.CylinderGeometry(0.24, 0.28, 1.0, 12), M(x, Y0 + 0.5, zcap)); for (const r of [0, PI / 2]) cx3(madeira, 1.4, 0.07, 0.07, x, Y0 + 0.85, zcap, r); J.add(corda, new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4).rotateX(PI / 2 - 0.5 * sz), M(x, Y0 + 1.3, sz * (zb + 0.1))); }
  }
  /* corredor central: chão de lajes, rampas de leste e oeste até os portões (por baixo da arquibancada), tochas nas paredes */
  cx3(chao, 2 * XE + 1.8, 0.03, 1.8, 0, Y0 + 0.015, 0, 0, P);
  for (const sx of [-1, 1]) { const L = 4.2, g = new THREE.BoxGeometry(L, 0.25, 1.8); g.rotateZ(sx * Math.atan2(HH, L)); J.add(chao, g, M(sx * (XE + 0.85 + L / 2 - 0.2), Y0 + HH / 2 - 0.1, 0), P); for (const sz of [-1, 1]) cx3(pedra, L + 0.6, HH + 0.2, 0.3, sx * (XE + 0.85 + L / 2), Y0 + HH / 2, sz * 1.05, 0, P); }
  for (const x of BAYS.filter((q, i) => i % 2 === 1 && !ehLift(q))) for (const sz of [-1, 1]) { const z = sz * (zc - 0.2); J.add(madeira, new THREE.CylinderGeometry(0.03, 0.04, 0.35, 6), M(x, Y0 + 2.2, z)); J.add(fogo, new THREE.ConeGeometry(0.07, 0.2, 7), M(x, Y0 + 2.48, z)); }
  /* rampas norte e sul: do segundo anel de arcos (por baixo dos camarotes) até o corredor curvo do subsolo */
  for (const sz of [-1, 1]) { const z0 = B - 0.4, z1 = C.b - C.esp / 2 - C.amb - C.esp2 + C.esp2, L0 = z1 - z0, g = new THREE.BoxGeometry(1.1, 0.2, Math.hypot(L0, 3.75)); g.rotateX(-sz * Math.atan2(3.75, L0)); J.add(chao, g, M(0, (Y0 + C.base) / 2 - 0.1, sz * (z0 + z1) / 2), P);
    for (const sx of [-1, 1]) cx3(pedra, 0.25, HH + 0.6, L0, sx * 0.68, Y0 + (HH + 0.6) / 2, sz * (z0 + z1) / 2, 0, P); }
  if (pecas) return J.monta(null);
  J.monta(o, true); return o;
}
