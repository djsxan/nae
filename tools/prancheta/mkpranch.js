/* Prancheta de Nae (mapa inteiro + ✨ Gerar), 01/12.
   Lê o jogo (tools/carregar-jogo.js) e monta tools/.saida/prancheta/index.html + mapa768.png:
   - a cidade em detalhe no quadro antigo da Prancheta (MAP: 149x112, origem -46,-60 a partir do centro), para as marcações salvas continuarem no lugar;
   - o mapa inteiro de 768x768 como imagem de fundo (1 casa = 1 pixel);
   - regiões, redutos e nomes dos lugares (WDATA) e o ✨ Gerar (gerar.js.html).
   Base: tools/prancheta/base.html (o corpo da página publicada). Uso: node tools/prancheta/mkpranch.js */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const D = __dirname, OUT = path.join(D, '..', '.saida', 'prancheta'); fs.mkdirSync(OUT, { recursive: true });
const { carregarJogo } = require(path.join(D, '..', 'carregar-jogo')); const J = carregarJogo({});
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
const run = code => J.vm.runInContext(code, J.ctx);
/* ---- cidade no quadro da Prancheta ---- */
const MAPD = JSON.parse(run(`(() => { const W = 149, H = 112, OX = -46, OY = -60, rows = [], TR = typeof TREES !== 'undefined' ? TREES : new Set();
  for (let y = 0; y < H; y++) { let s = ''; for (let x = 0; x < W; x++) { const wx = CENTER + OX + x, wy = CENTER + OY + y, i = wy * MAP_W + wx, g = WORLD.ground[i], o = WORLD.obj[i];
    s += g === T.WATER || g === T.SHALLOW ? 'w' : g === T.BRIDGE ? 'b' : o === O.GATE ? 'p' : (o === O.WALL || o === O.TOWER || o === O.PART) ? '#' : TR.has(o) ? 't' : WORLD.rdir[i] ? 'r' : g === T.COBBLE ? 'c' : (g === T.FLOORSTONE || g === T.STONE) ? 'q' : (g === T.DIRT || g === T.DEAD || g === T.SAND) ? 'd' : 'g'; } rows.push(s); }
  const b = []; const ALA = { sul: 'Biblioteca da Herdade', oeste: 'Ala Oeste da Herdade', estab: 'Estábulo da Herdade', deck: 'Deck do Mar da Herdade', maq: 'Casa das Máquinas da Herdade', porao: 'Porão da Herdade' }; BUILDINGS.forEach((q, i) => { if (q.hdSub === 'vago') return; /* 13/12: lotes vagos da Herdade não existem no jogo */ const x = q.x - CENTER - OX, y = q.y - CENTER - OY; /* 02/12: também os prédios fora da cidade (Vila, Porto, Baía da Caveira, fazendas), para selecionar e mover */ const [lw, lh] = bDims(q); const sub = !!q.hdSub; /* 10/12: prédio só de subsolo (gruta da Candeia) não é lote */ b.push({ i, u: sub ? 1 : 0, n: sub ? (q.name || ALA[q.hdSub] || 'Subsolo') + ' (subsolo)' : q.hdAla ? ALA[q.hdAla] || q.name || 'Ala da Herdade' : q.lot ? 'Lote: ' + (q.name || 'a construir') : (q.name || (q.kind === 'house' ? 'Casa' : q.kind)), k: sub ? q.kind : q.lot ? 'lot' : q.kind, x, y, w: q.w, h: q.h, d: q.door || 'S', f: floorsOf(q), lw, lh }); });
  return JSON.stringify({ w: W, h: H, ox: OX, oy: OY, rows, b, wall: { x0: CASTLE.x0 - CENTER - OX, y0: CASTLE.y0 - CENTER - OY, x1: CITY_X1 - CENTER - OX, y1: CASTLE.y1 - CENTER - OY } }); })()`));
/* ---- dados do mapa inteiro ---- */
const RN = { serra: ['Serra do Norte', 3, '#7d7768'], vulcao: ['Pico Cinzento', 4, '#5a4c48'], mata: ['Mata Antiga', 4, '#2c5434'], colinas: ['Colinas da Necrópole', 4, '#8c8566'], pinhal: ['Pinhal do Norte', 2, '#3f6a3e'], sobreiros: ['Bosque dos Sobreiros', 2, '#5c7a3e'], salinas: ['Salinas Podres', 2, '#6e7a5a'], oeste: ['Terras do Oeste', 3, '#6f8a4a'], olival: ['Olivais e Vinhas', 1, '#b2ac62'], trigais: ['Trigais do Norte', 1, '#c8b46a'], pastos: ['Pastos do Oeste', 1, '#9cae64'], hortas: ['Hortas e Pomares', 1, '#a9b85e'] };
const WDATA = JSON.parse(run(`(() => { const R = ARR.regions.map(r => { let cx, cy; if (r.circ) { cx = r.circ[0]; cy = r.circ[1]; } else { cx = r.poly.reduce((a, p) => a + p[0], 0) / r.poly.length; cy = r.poly.reduce((a, p) => a + p[1], 0) / r.poly.length; } return { id: r.id, poly: r.poly || null, circ: r.circ || null, cx, cy }; });
  const bast = BASTIONS.map(B => ({ n: B.name, x: B.x, y: B.y, k: B.kind }));
  const FN = ['Fazenda do Poço Fundo', 'Granja do Corvo', 'Quinta das Macieiras', 'Herdade dos Bois', 'Malhada das Ovelhas', 'Lagar do Olival', 'Adega das Vinhas', 'Sítio da Viúva Tessa'];
  const places = [{ n: 'Nae', x: CENTER + 20, y: CENTER - 4, k: 'city' }, { n: 'Vila dos Viajantes', x: CENTER - 84, y: CENTER, k: 'vila' }];
  ARR.farms.forEach((f, k) => places.push({ n: FN[k] || 'Fazenda', x: f[0], y: f[1], k: 'farm' }));
  if (typeof HARBOR !== 'undefined') places.push({ n: 'Bairro do Porto', x: (HARBOR.x0 + HARBOR.x1) / 2, y: HARBOR.y0 + 18, k: 'vila' });
  if (typeof GAIVOTAS !== 'undefined') { places.push({ n: 'Baía da Caveira', x: 607, y: 650, k: 'vila' }, { n: 'Farol da Falésia', x: GAIVOTAS.farol[0], y: GAIVOTAS.farol[1] - 3, k: 'poi' }, { n: 'Ponte da Guarda', x: GAIVOTAS.bridge[0], y: GAIVOTAS.bridge[1] - 3, k: 'poi' }); }
  if (typeof JU !== 'undefined') places.push({ n: 'Liça', x: JU.x + 13, y: JU.y + 3, k: 'poi' });
  /* 12/12: lugares altos, subsolos e a Herdade */
  places.push({ n: 'Mirante da Serra', x: 356, y: 38, k: 'poi' }, { n: 'Ravina do Rio Claro', x: 395, y: 124, k: 'poi' }, { n: 'Torre do Pinhal', x: 244, y: 146, k: 'poi' }, { n: 'Torre da Ponte', x: 536, y: 436, k: 'poi' }, { n: 'Caverna das Colinas', x: 70, y: 236, k: 'poi' }, { n: 'Herdade da Baía', x: 628, y: 632, k: 'farm' });
  places.push({ n: 'Lago do Espelho', x: ARR.lake.x, y: ARR.lake.y, k: 'river' });
  for (const r of ARR.rivers) { const p = r.pts[Math.floor(r.pts.length / 2)]; places.push({ n: r.name, x: p[0], y: p[1], k: 'river' }); }
  for (let i = 0; i < WORLD.obj.length; i++) if (WORLD.obj[i] === O.LIGHTHOUSE) { const x = i % MAP_W, y = (i / MAP_W) | 0; if (!places.some(p => Math.hypot(p.x - x, p.y - y) < 8)) places.push({ n: 'Farol do Cabo', x, y: y - 3, k: 'poi' }); }
  return JSON.stringify({ C: CENTER, regions: R, bast, places }); })()`));
WDATA.regions.forEach(r => { const m = RN[r.id] || [r.id, 0, '#888']; Object.assign(r, { n: m[0], st: m[1], c: m[2] }); });
const BST = { camp: 3, crypt: 4, fort: 2, pools: 2, mine: 3, cove: 3, dragon: 5, cave: 4 }; WDATA.bast.forEach(b => { b.st = BST[b.k] || 0; delete b.k; });
/* ---- imagem do mapa inteiro ---- */
const N = 768, pix = Buffer.alloc((N * 3 + 1) * N);
const PAL = JSON.parse(run(`JSON.stringify({ g: [T.GRASS], f: [T.FOREST], w: [T.WATER, T.SHALLOW], s: [T.SAND], st: [T.STONE], d: [T.DIRT], b: [T.BRIDGE], c: [T.COBBLE], sw: [T.SWAMP], dead: [T.DEAD], cl: [T.CLIFF], fs: [T.FLOORSTONE] })`));
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const GC = {}; for (const [k, c] of Object.entries({ g: '#8fa66a', f: '#6f8f52', w: '#6f9cb8', s: '#d9c99a', st: '#8a8478', d: '#a99068', b: '#9c7a52', c: '#b8ab92', sw: '#5f6e4c', dead: '#c2ad6a', cl: '#7d7768', fs: '#cfc4ad' })) for (const g of PAL[k]) GC[g] = hex(c);
const TILE = JSON.parse(run(`(() => { const N = MAP_W, o = new Array(N * N), TR = typeof TREES !== 'undefined' ? TREES : new Set(); for (let i = 0; i < N * N; i++) { const ob = WORLD.obj[i]; o[i] = WORLD.bld[i] >= 0 ? 'B' : (ob === O.WALL || ob === O.TOWER || ob === O.PART || ob === O.LOWWALL) ? 'W' : TR.has(ob) || ob === O.OLIVE ? 'T' : ob === O.WHEAT ? 'H' : WORLD.rdir[i] && WORLD.ground[i] !== T.BRIDGE ? 'R' : ob === O.FARMHOUSE || ob === O.LIGHTHOUSE ? 'B' : (ob === O.BOAT || ob === O.SHIP) ? 'S' : ''; } return JSON.stringify({ o: o.join(','), g: Array.from(WORLD.ground).join(',') }); })()`));
const TO = TILE.o.split(','), TG = TILE.g.split(',').map(Number), OC = { B: hex('#dcc9a2'), W: hex('#5e574c'), T: hex('#4f6e3c'), H: hex('#d8c070'), R: hex('#a39477'), S: hex('#5a3a22') };
for (let y = 0; y < N; y++) { pix[y * (N * 3 + 1)] = 0; for (let x = 0; x < N; x++) { const i = y * N + x, c = OC[TO[i]] || GC[TG[i]] || [136, 136, 136], p = y * (N * 3 + 1) + 1 + x * 3; pix[p] = c[0]; pix[p + 1] = c[1]; pix[p + 2] = c[2]; } }
const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const L = Buffer.alloc(4); L.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), C = Buffer.alloc(4); C.writeUInt32BE(crc(td)); return Buffer.concat([L, td, C]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
fs.writeFileSync(path.join(OUT, 'mapa768.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(pix, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
/* ---- página ---- */
let page = fs.readFileSync(path.join(D, 'base.html'), 'utf8').replace(/\r\n/g, '\n');
const rep = (re, b) => { const n = (page.match(re) || []).length; if (n !== 1) throw new Error('base.html: ' + n + 'x ' + re); page = page.replace(re, () => b); };
rep(/const MAP = \{.*\};\n/, 'const MAP = ' + JSON.stringify(MAPD) + ';\n');
rep(/ctx\.fillStyle = COL\.w; ctx\.fillRect\(0, 0, W, H\);/, 'ctx.fillStyle = COL.w; ctx.fillRect(0, 0, W, H); if (window.preDraw) preDraw();');
rep(/<p class="small"><b>Mapa atualizado em 28\/11<\/b>.*?<\/p>/, '<p class="small"><b>Mapa atualizado em ' + new Date().toLocaleDateString('pt-BR').slice(0, 5) + '</b>: o mapa inteiro de 768 × 768 (🗺 mostra tudo, ⤢ volta à cidade). Aproxime para ver a cidade casa por casa. <b>✨ Gerar</b>: marque uma área (retângulo, laço, pincel ou clicar num prédio/lugar) e peça estética, natureza, prédios ou estradas.</p>');
rep(/const ns = Math\.max\(2\.5, Math\.min\(48, view\.s \* k\)\);/, 'const ns = Math.max(0.5, Math.min(48, view.s * k));');
page += '\n' + fs.readFileSync(path.join(D, 'gerar.js.html'), 'utf8').replace('__WDATA__', JSON.stringify(WDATA));
/* 11/12: editor de interiores dentro da Prancheta (mkied.js); o botão do prédio abre a planta de verdade */
const strRep = (a, b) => { const n = page.split(a).length - 1; if (n !== 1) throw new Error('base.html: ' + n + 'x ' + a.slice(0, 60)); page = page.split(a).join(b); };
strRep(`<div class="row"><button id="pInt">Planta do interior' + (ins ? ' ✓' : '') + '</button>`, `<div class="row"><button id="pIed" class="pri" title="Abre a planta do prédio, andar por andar: móveis, paredes, moradores, piso e escadas">🛋 Editar interior</button>' + (ins ? '<button id="pInt">Etiquetas antigas ✓</button>' : '') + '`);
strRep(`$('pInt').onclick = () => { let it = S.items.find(i => i.t === 'interior' && i.bi === b.i)`, `$('pIed').onclick = () => iedAbre(b.i, b.n); if ($('pInt')) $('pInt').onclick = () => { let it = S.items.find(i => i.t === 'interior' && i.bi === b.i)`);
page = page.split("window.addEventListener('keydown', e => { if (").join("window.addEventListener('keydown', e => { if (window.IED_ON) return; if (");
page += '\n' + require('./mkied')(OUT);
fs.writeFileSync(path.join(OUT, 'index.html'), page);
console.log('ok: ' + (page.length / 1024).toFixed(0) + ' KB de página, mapa768.png ' + (fs.statSync(path.join(OUT, 'mapa768.png')).size / 1024).toFixed(0) + ' KB, ' + MAPD.b.length + ' prédios na cidade, ' + WDATA.regions.length + ' regiões, ' + WDATA.places.length + ' lugares');
