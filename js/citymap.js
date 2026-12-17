// ============================================================
//  MAPA DA CIDADE: nomes de bairros, ruas e prédios (modo
//  "Nomes", discreto), filtros de ícones e arrastar o mapa.
//  Coordenadas relativas ao centro da cidade (CENTER).
// ============================================================
const CM_DISTRICTS = [
  { n: 'Alto do Banco', x: -22, y: -24 }, { n: 'Rua Nova', x: -22, y: 11 }, { n: 'Centro', x: -3, y: 8 }, { n: 'Bairro do Mercado', x: 0, y: 24 },
  { n: 'Bairro Nobre', x: 22, y: -12 }, { n: 'Bairro da Guarda', x: 25, y: -27 }, { n: 'Castelo de Nae', x: -1, y: -17, big: 1 },
  { n: 'Casas Nobres', x: 44, y: 24 }, { n: 'Largo da Catedral', x: 33, y: 12 }, { n: 'Rua dos Prazeres', x: 56, y: -2 }, { n: 'Vila dos Viajantes', x: -68, y: -20 }, { n: 'Baía da Caveira', x: 223, y: 272 }, { n: 'Liça', x: 77, y: 55 },
];
const CM_STREETS = [
  { n: 'Avenida Real', a: [0.5, 9], b: [0.5, 30] }, { n: 'Rua do Mercado', a: [-30, 5.5], b: [-10, 5.5] }, { n: 'Rua do Mercado', a: [8, 5.5], b: [30, 5.5] },
  { n: 'Rua Nova', a: [-31, 8.5], b: [-10, 8.5] }, { n: 'Avenida das Bétulas', a: [18.5, -20], b: [18.5, -6] }, { n: 'Beco dos Mercadores', a: [19.5, 4], b: [19.5, 30] },
  { n: 'Rua do Templo', a: [-24, -15.5], b: [-14, -15.5] }, { n: 'Rua do Banco', a: [-24, -29], b: [-24, -18] }, { n: 'Rua de Baixo', a: [-23, 19.5], b: [17, 19.5] },
  { n: 'Travessa do Norte', a: [14, -23.5], b: [33, -23.5] }, { n: 'Rua das Termas', a: [34, -20.5], b: [62, -20.5] }, { n: 'Rua da Catedral', a: [34, 18.5], b: [62, 18.5] }, { n: 'Rua do Sul', a: [21, 28.5], b: [48, 28.5] }, { n: 'Rua da Pousada', a: [-19, 29.5], b: [0, 29.5] }, { n: 'Largo do Castelo', a: [-14, -1.5], b: [11, -1.5] },
  { n: 'Rua da Muralha Velha', a: [34.5, -29], b: [34.5, 30] }, { n: 'Avenida das Casas', a: [36, 0.5], b: [63, 0.5] }, { n: 'Rua dos Prazeres', a: [48.5, -29], b: [48.5, -4] },
];
const CM_PLAZAS = [{ n: 'Praça do Mercado', x: 0.5, y: 13 }, { n: 'Praça do Chafariz', x: -8.5, y: -41.5 }, { n: 'Praça das Casas', x: 42, y: 2.5 }];
/* categorias dos ícones (filtros) */
const CM_CATS = [['shops', 'Lojas'], ['services', 'Serviços'], ['power', 'Poder'], ['mine', 'Seus lugares'], ['players', 'Jogadores']];
const CM_ICAT = { bag: 'shops', potion: 'shops', wand: 'shops', needle: 'shops', scroll: 'shops', anvil: 'shops', saw: 'shops', apple: 'shops', bed: 'services', mug: 'services', sun: 'services', coin: 'services', bars: 'services', shield: 'services', drop: 'services', cards: 'services', heart: 'services', crown: 'power', flag: 'power', home: 'mine', key: 'mine' };
function cmSet() { try { return Object.assign({ names: true, hide: {} }, JSON.parse(localStorage.getItem('nae_cmap') || '{}')); } catch (e) { return { names: true, hide: {} }; } }
const CM = cmSet(); function cmSave() { try { localStorage.setItem('nae_cmap', JSON.stringify(CM)); } catch (e) { } }
/* ícones novos e filtro: casarões das casas, clube, termas e Casa de Veludo */
if (typeof mapIconOf === 'function') { const _mio = mapIconOf; mapIconOf = function (b, bi) { let ic = b.seat ? 'flag' : b.kind === 'club' ? 'cards' : b.kind === 'baths' ? 'drop' : b.kind === 'velvet' ? 'heart' : _mio(b, bi); if (ic && CM.hide[CM_ICAT[ic] || 'shops']) return null; return ic; }; }
if (typeof mapIcon === 'function') { const _mic = mapIcon; mapIcon = function (x, ic, px, py, R) { if (ic !== 'flag' && ic !== 'cards' && ic !== 'drop' && ic !== 'heart') return _mic(x, ic, px, py, R);
  x.save(); x.translate(px, py); x.beginPath(); x.arc(0, 0, R + 1.5, 0, 7); x.fillStyle = 'rgba(244,232,200,0.95)'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#4a2e14'; x.stroke();
  const k = R / 6; x.scale(k, k); x.strokeStyle = '#3a2410'; x.fillStyle = '#3a2410'; x.lineWidth = 1.3; x.lineCap = 'round'; x.lineJoin = 'round';
  const L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  if (ic === 'flag') { L(-2.5, 4, -2.5, -4); x.fillStyle = '#8a1a10'; x.beginPath(); x.moveTo(-2.5, -4); x.lineTo(3.5, -2.8); x.lineTo(-2.5, -1); x.fill(); }
  else if (ic === 'cards') { L(-3.5, -2.5, 0, -3.5, 1.5, 3, -2, 4, -3.5, -2.5); L(0.5, -3, 3.5, -2, 2.5, 3.8); }
  else if (ic === 'drop') { x.beginPath(); x.moveTo(0, -4); x.quadraticCurveTo(3.5, 0.5, 2.2, 2.6); x.arc(0, 1.5, 2.6, 0.4, Math.PI - 0.4); x.quadraticCurveTo(-3.5, 0.5, 0, -4); x.stroke(); }
  else { x.fillStyle = '#a8203a'; x.beginPath(); x.moveTo(0, 3.5); x.bezierCurveTo(-4.5, 0, -3, -4, 0, -1.5); x.bezierCurveTo(3, -4, 4.5, 0, 0, 3.5); x.fill(); }
  x.restore(); }; }
/* nomes por cima do mapa: bairros na vista da cidade, ruas e prédios de perto. Um nome que cairia em cima de outro, ou de
   um ícone de outro lugar, espera a pessoa aproximar mais (v1.357) */
function cmNames(x, V, size, seen) {
  if (!CM.names) return; const P = (rx, ry) => V.P(CENTER + rx, CENTER + ry), z = V.z, ok = (rx, ry) => G.dev || !seen || seen(CENTER + rx, CENTER + ry), R = z >= 2.5 ? 10 : 7;
  const cheio = (G.mapIcons || []).map(i => [i.px - R, i.py - R, i.px + R, i.py + R]); cheio.push([0, 0, 360, 56]); for (const q of ((G.jr && G.jr.l) || []).map(m => m.pos).concat(G.destino, G.me)) if (q) { const [a, b] = V.P(q.x, q.y); cheio.push([a - 11, b - 24, a + 11, b + 6]); }   /* ícones, botões de zoom, alfinetes e o herói */
  const livre = (px, py, w, h) => { const q = [px - w / 2, py - h / 2, px + w / 2, py + h / 2]; if (q[0] < 12 || q[1] < 12 || q[2] > size - 12 || q[3] > size - 12 || cheio.some(u => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1])) return false; cheio.push(q); return true; };
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const halo = (t, px, py, font, col, hw) => { x.font = font; x.lineWidth = hw; x.strokeStyle = 'rgba(244,232,200,.88)'; x.strokeText(t, px, py); x.fillStyle = col; x.fillText(t, px, py); };
  if (z >= 1.6 && z < 5.2) for (const d of CM_DISTRICTS.slice().sort((a, b) => (b.big || 0) - (a.big || 0))) { if (!ok(d.x, d.y)) continue; const [px, py] = P(d.x, d.y), f = 'italic 700 ' + (d.big ? 18 : 16) + 'px Alegreya, Georgia, serif'; x.font = f; for (const dy of [0, -16, 16, -30, 30]) if (livre(px, py + dy, x.measureText(d.n).width, 16)) { halo(d.n, px, py + dy, f, '#5a1f12', 4.5); break; } }
  if (z >= 3.6) { for (const p of CM_PLAZAS) { if (!ok(p.x, p.y)) continue; const [px, py] = P(p.x, p.y), f = 'italic 600 14px Alegreya, Georgia, serif'; x.font = f; if (livre(px, py, x.measureText(p.n).width, 14)) halo(p.n, px, py, f, '#5a3a1e', 4); }
    for (const s of CM_STREETS) { if (!ok((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2)) continue; const [ax, ay] = P(s.a[0], s.a[1]), [bx, by] = P(s.b[0], s.b[1]); let ang = Math.atan2(by - ay, bx - ax); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI; const f = 'italic 500 14px Alegreya, Georgia, serif', cx = (ax + bx) / 2, cy = (ay + by) / 2; x.font = f; const w = x.measureText(s.n).width; if (w > Math.hypot(bx - ax, by - ay) * 0.95 || !livre(cx, cy, w * 0.75, w * 0.5)) continue; x.save(); x.translate(cx, cy); x.rotate(ang); halo(s.n, 0, 0, f, '#5a3a1e', 3.5); x.restore(); } }
  if (z >= 4.6) BUILDINGS.forEach(b => { if (!b.name || b.kind === 'house' || b.kind === 'stairtower' || b.lot || b.hdSub || (z < 5.2 && CM_DISTRICTS.some(d => d.n === b.name))) return; const cx = b.x + b.w / 2, cy = b.y + b.h / 2; if (!G.dev && seen && !seen(cx, cy)) return; const [px, py] = V.P(cx, cy), f = '600 14px Alegreya, Georgia, serif', [dx, dy] = V.P(...doorTile(b)); x.font = f; const w = x.measureText(b.name).width; for (const [X, Y] of [[dx, dy + 18], [px, py], [dx, dy - 18]]) if (livre(X, Y, w, 13)) { halo(b.name, X, Y, f, '#2a1a0a', 3.5); break; } });
  x.restore(); }
/* barra: Nomes, filtros e arrastar */
(function cmControls() {
  const cv = document.getElementById('wm-canvas'); if (!cv) return; const bar = cv.parentNode.querySelector('.wm-zoom'); if (!bar) return;
  const nb = document.createElement('button'); nb.textContent = 'Nomes'; nb.className = 'wm-names' + (CM.names ? ' on' : ''); nb.onclick = () => { CM.names = !CM.names; nb.classList.toggle('on', CM.names); cmSave(); drawWorldMap(); };
  const fw = document.createElement('span'); fw.className = 'wm-filt'; fw.innerHTML = CM_CATS.map(([k, n]) => '<label><input type="checkbox" data-k="' + k + '"' + (CM.hide[k] ? '' : ' checked') + '> ' + n + '</label>').join('');
  fw.querySelectorAll('input').forEach(i => i.onchange = () => { CM.hide[i.dataset.k] = !i.checked; cmSave(); drawWorldMap(); });
  const hint = bar.querySelector('span'); bar.insertBefore(nb, hint); bar.insertBefore(fw, hint); if (hint) hint.textContent = 'Roda do mouse aproxima · arraste para andar · passe o mouse nos ícones';
  bar.querySelectorAll('button[data-z]').forEach(b => b.addEventListener('click', () => { G.mapPan = null; drawWorldMap(); }));
  let D = null; cv.addEventListener('pointerdown', e => { if (e.button !== 0) return; D = { x: e.clientX, y: e.clientY, p: (G.mapPan || [0, 0]).slice(), moved: false }; });
  window.addEventListener('pointermove', e => { if (!D || !G.mapOpen) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; if (!D.moved && Math.hypot(dx, dy) < 5) return; D.moved = true; const r = cv.getBoundingClientRect(), V = wmView(r.width), a = V.inv(r.width / 2, r.height / 2), b = V.inv(r.width / 2 - dx, r.height / 2 - dy); G.mapPan = [D.p[0] + b[0] - a[0], D.p[1] + b[1] - a[1]]; D.p = G.mapPan.slice(); D.x = e.clientX; D.y = e.clientY; drawWorldMap(); });
  window.addEventListener('pointerup', () => { if (D && D.moved) G.mapDragAt = performance.now(); D = null; });
})();
