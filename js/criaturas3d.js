/* ============================================================
   CRIATURAS ALIADAS EM 3D (v1.299.0) — magia, rodada 2, etapa 2.
   · Elemental Menor: cinco modelos 3D (Fogo, Água, Ar, Terra, Luz), com 8 quadros de movimento, bote de ataque e 8 direções.
     Fotografados pela mesma cena 3D do cenário (scen3) e postos na lista de desenho do mundo, na profundidade certa (passam
     atrás de árvores e casas). Emitem luz da cor do elemento.
   · Morto erguido: o próprio corpo do que se levantou — o monstro abatido (mesmo modelo do monstro) ou o morador (mesmo rosto
     e roupa) —, com a pele acinzentada e esverdeada e um brilho fraco. Sem corpo conhecido, um esqueleto.
   · Nada de texto em cima da criatura: nome, tempo e vida ficam no quadro do dono (invoca.js).
   Dentro de prédios a criatura segue pelo desenho de efeitos (sem a lista de profundidade).
   ============================================================ */
const CR3 = { altura: 0.78, escala: 1.22, quadros: 8, quadroMs: 110 };
function cr3M(hex, kind, extra) { return mat(hex, kind || 'gem', extra || {}); }
function cr3Brilho(hex, forca, extra) { return mat(hex, 'gem', Object.assign({ emissive: hex, emissiveIntensity: forca == null ? 1.4 : forca }, extra || {})); }
function cr3Dodeca(r) { return geo('dod' + r, () => new THREE.DodecahedronGeometry(r, 0)); }
function cr3Octa(r) { return geo('oct' + r, () => new THREE.OctahedronGeometry(r, 0)); }
function cr3Ico(r, d) { return geo('ico' + r + '_' + (d || 0), () => new THREE.IcosahedronGeometry(r, d || 0)); }
/* f = quadro 0..7, bote = 0..1 (ataque) */
function cr3Elemental(el, f, bote) { const g = new THREE.Group(), ph = f / CR3.quadros * Math.PI * 2, H = CR3.altura, corpo = new THREE.Group(); g.add(corpo); corpo.position.z = bote * 0.22; corpo.rotation.x = bote * 0.25;
  if (el === 'fire') {   /* chama em gota: línguas apontando para cima, miolo amarelo à frente, braços de labareda, olhos escuros */
    const verm = cr3M('#d8300c', 'gem', { emissive: '#a01800', emissiveIntensity: 0.55, roughness: 0.6 }), lar = cr3M('#ff7a14', 'gem', { emissive: '#e04a00', emissiveIntensity: 0.6, roughness: 0.6 }), ama = cr3M('#ffc832', 'gem', { emissive: '#f0a000', emissiveIntensity: 0.65, roughness: 0.6 }), olho = cr3M('#2a0c02', 'gem'), brasa = cr3M('#ffe27a', 'gem', { emissive: '#ffb020', emissiveIntensity: 0.9 });
    const bojo = mesh(sphG(0.24), verm, 0, 0.22, 0); bojo.scale.set(1, 0.85, 1); corpo.add(bojo);
    const meio = mesh(sphG(0.2), lar, 0, 0.36, 0.02); meio.scale.set(1, 1.25, 1); corpo.add(meio);
    const lingua = (m, r, h, x, y, z, rz, rx) => { const c = mesh(coneG(r, h, 12), m, x, y + h / 2, z); c.rotation.z = rz || 0; c.rotation.x = rx || 0; corpo.add(c); return c; };
    lingua(lar, 0.17, 0.5 + 0.05 * Math.sin(ph), 0, 0.42, 0, 0.1 * Math.sin(ph), 0);
    lingua(verm, 0.11, 0.36 + 0.05 * Math.sin(ph + 1), -0.13, 0.34, -0.04, 0.38 + 0.08 * Math.sin(ph + 2), 0);
    lingua(verm, 0.11, 0.34 + 0.05 * Math.sin(ph + 3), 0.14, 0.34, -0.04, -0.4 + 0.08 * Math.sin(ph + 1), 0);
    lingua(lar, 0.09, 0.3 + 0.04 * Math.sin(ph + 2), 0.02, 0.4, -0.14, 0, -0.35);
    const mi = mesh(sphG(0.13), ama, 0, 0.33, 0.13); mi.scale.set(1, 1.3, 0.7); corpo.add(mi); lingua(ama, 0.085, 0.3 + 0.04 * Math.sin(ph * 2), 0, 0.4, 0.12, 0.08 * Math.sin(ph + 1), 0.1);
    for (const s of [-1, 1]) { corpo.add(mesh(sphG(0.034), olho, s * 0.065, 0.42, 0.2)); const bj = new THREE.Group(); bj.position.set(s * 0.2, 0.36, 0.02); bj.rotation.z = s * (2.2 + 0.2 * Math.sin(ph + s)); bj.rotation.x = -bote * 1.2; corpo.add(bj); const b = mesh(coneG(0.07, 0.3, 10), lar, 0, 0.15, 0); bj.add(b); bj.add(mesh(sphG(0.035), ama, 0, 0.31, 0)); }
    for (let i = 0; i < 6; i++) { const a2 = ph * 0.6 + i * 1.05, y = 0.5 + ((f / 8 + i / 6) % 1) * 0.6, r2 = 0.2 * (1 - (y - 0.5) / 0.8); corpo.add(mesh(sphG(0.022), brasa, Math.cos(a2) * r2, y, Math.sin(a2) * r2)); }
  } else if (el === 'water') {
    const agua = cr3M('#3a9ad8', 'slime', { transparent: true, opacity: 0.72, roughness: 0.05, metalness: 0.15 }), clara = cr3M('#9ad8f8', 'slime', { transparent: true, opacity: 0.6, roughness: 0.04 }), espuma = cr3M('#eaf8ff', 'gem', { transparent: true, opacity: 0.85 });
    const poca = mesh(cylG(0.32, 0.36, 0.05, 24), agua, 0, 0.025, 0); corpo.add(poca); for (let i = 0; i < 2; i++) { const o = mesh(torG(0.2 + ((f / 8 + i * 0.5) % 1) * 0.18, 0.012), espuma, 0, 0.055, 0); o.rotation.x = Math.PI / 2; corpo.add(o); }
    const col = mesh(cylG(0.13, 0.2, H * 0.5, 18), agua, 0, H * 0.28, 0); corpo.add(col);
    const tor = mesh(sphG(0.2), agua, 0, H * 0.62 + 0.02 * Math.sin(ph), 0); tor.scale.set(1.15, 1, 0.9); corpo.add(tor); corpo.add(mesh(sphG(0.11), clara, 0, H * 0.63, 0.04));
    corpo.add(mesh(sphG(0.13), agua, 0, H * 0.92 + 0.02 * Math.sin(ph + 1), 0));
    for (const s of [-1, 1]) { const bj = new THREE.Group(); bj.position.set(s * 0.2, H * 0.72, 0); bj.rotation.z = s * (0.5 + 0.12 * Math.sin(ph + s * 2)); bj.rotation.x = -bote * 1.2; corpo.add(bj); bj.add(mesh(capG(0.055, 0.2), agua, 0, -0.14, 0)); bj.add(mesh(sphG(0.07), clara, 0, -0.28, 0)); }
    for (let i = 0; i < 5; i++) { const a = ph + i * 1.26; corpo.add(mesh(sphG(0.03), clara, Math.cos(a) * 0.3, H * (0.45 + 0.4 * ((i * 0.37 + f / 8) % 1)), Math.sin(a) * 0.3)); }
    for (const s of [-1, 1]) corpo.add(mesh(sphG(0.022), cr3Brilho('#e8fcff', 2.5), s * 0.05, H * 0.94, 0.11));
  } else if (el === 'wind') {
    const ar = cr3M('#dfeee8', 'gem', { transparent: true, opacity: 0.42, roughness: 0.2 }), ar2 = cr3M('#b8d8d0', 'gem', { transparent: true, opacity: 0.55 }), folha = cr3M('#7a9a4a', 'leather');
    for (let i = 0; i < 7; i++) { const k = i / 6, r = 0.06 + k * 0.24, o = mesh(torG(r, 0.022 + k * 0.01, Math.PI * 1.55), i % 2 ? ar : ar2, Math.sin(ph + i) * 0.03, 0.1 + k * H * 0.95, Math.cos(ph + i) * 0.03); o.rotation.x = Math.PI / 2; o.rotation.z = ph * (1.5 + k) + i; corpo.add(o); }
    corpo.add(mesh(sphG(0.09), cr3M('#f4fffc', 'gem', { transparent: true, opacity: 0.5, emissive: '#cfe8e0', emissiveIntensity: 0.6 }), 0, H * 0.7, 0));
    for (let i = 0; i < 5; i++) { const a = ph * 1.4 + i * 1.26, y = 0.15 + ((i * 0.31 + f / 8) % 1) * H, l = mesh(boxG(0.06, 0.006, 0.035), folha, Math.cos(a) * (0.12 + y * 0.25), y, Math.sin(a) * (0.12 + y * 0.25)); l.rotation.set(a, a * 2, 0.4); corpo.add(l); }
    for (const s of [-1, 1]) corpo.add(mesh(sphG(0.026), cr3Brilho('#e0fff4', 2.6), s * 0.055, H * 0.86, 0.1));
    corpo.rotation.x += bote * 0.2;
  } else if (el === 'earth') {
    const pedra = cr3M('#5c5040', 'wood', { roughness: 0.95, flatShading: true }), escura = cr3M('#3a3228', 'wood', { roughness: 1, flatShading: true }), musgo = cr3M('#5a7a3a', 'fur'), brasa = cr3Brilho('#ffb04a', 1.8);
    const passo = Math.sin(ph) * 0.06;
    for (const s of [-1, 1]) { corpo.add(mesh(cr3Dodeca(0.1), escura, s * 0.11, 0.1 + Math.max(0, s * passo), s * passo)); }
    const tronco = mesh(cr3Dodeca(0.23), pedra, 0, H * 0.48, 0); tronco.scale.set(1.15, 1, 0.9); tronco.rotation.y = 0.4; corpo.add(tronco);
    corpo.add(mesh(cr3Dodeca(0.09), musgo, 0.08, H * 0.66, -0.1)); corpo.add(mesh(cr3Dodeca(0.07), musgo, -0.12, H * 0.62, -0.08));
    corpo.add(mesh(boxG(0.03, 0.18, 0.02), brasa, 0.02, H * 0.5, 0.2)); corpo.add(mesh(boxG(0.1, 0.025, 0.02), brasa, -0.03, H * 0.42, 0.2));
    const cab = mesh(cr3Dodeca(0.11), pedra, 0, H * 0.82, 0.03); cab.rotation.set(0.3, 0.8, 0); corpo.add(cab);
    for (const s of [-1, 1]) corpo.add(mesh(sphG(0.022), brasa, s * 0.045, H * 0.84, 0.13));
    for (const s of [-1, 1]) { const bj = new THREE.Group(); bj.position.set(s * 0.27, H * 0.62, 0); bj.rotation.x = -bote * 1.3 + s * passo * 2; bj.rotation.z = s * 0.25; corpo.add(bj); bj.add(mesh(cr3Dodeca(0.09), escura, 0, -0.1, 0)); bj.add(mesh(cr3Dodeca(0.11), pedra, 0, -0.26, 0.02)); }
    for (let i = 0; i < 4; i++) { const a = ph + i * 1.6; corpo.add(mesh(cr3Dodeca(0.025), escura, Math.cos(a) * 0.32, 0.05 + 0.04 * Math.sin(ph * 2 + i), Math.sin(a) * 0.32)); }
  } else {   /* holy: Luz */
    const luz = cr3M('#f2deA0'.toLowerCase(), 'cloth', { emissive: '#c89a30', emissiveIntensity: 0.28, roughness: 0.75 }), ouro = cr3M('#e8b030', 'gold', { emissive: '#c08a10', emissiveIntensity: 0.45 }), veu = cr3M('#fff6d8', 'cloth', { emissive: '#d8b860', emissiveIntensity: 0.22, roughness: 0.85 }), rosto = cr3M('#ffe8b8', 'skin', { emissive: '#e0a840', emissiveIntensity: 0.3 });
    const flut = 0.06 + 0.03 * Math.sin(ph);
    const manto = mesh(coneG(0.2, H * 0.62, 20), luz, 0, flut + H * 0.31, 0); corpo.add(manto); const faixa = mesh(torG(0.105, 0.022), ouro, 0, flut + H * 0.5, 0); faixa.rotation.x = Math.PI / 2; corpo.add(faixa); const barra = mesh(torG(0.19, 0.02), ouro, 0, flut + 0.03, 0); barra.rotation.x = Math.PI / 2; corpo.add(barra);
    corpo.add(mesh(sphG(0.105), rosto, 0, flut + H * 0.78, 0)); const capuz = mesh(sphG(0.125), veu, 0, flut + H * 0.8, -0.03); capuz.scale.set(1, 1.05, 1); corpo.add(capuz); for (const s of [-1, 1]) corpo.add(mesh(sphG(0.016), cr3M('#7a5a10', 'gem'), s * 0.04, flut + H * 0.79, 0.098));
    const halo = mesh(torG(0.13, 0.014), ouro, 0, flut + H * 0.95, -0.02); halo.rotation.x = Math.PI / 2 - 0.35; corpo.add(halo);
    for (const s of [-1, 1]) { const asa = new THREE.Group(); asa.position.set(s * 0.08, flut + H * 0.62, -0.08); asa.rotation.y = s * (0.5 + 0.25 * Math.sin(ph * 2)); corpo.add(asa); for (let i = 0; i < 4; i++) { const pena = mesh(boxG(0.04, 0.3 - i * 0.05, 0.012), veu, s * (0.08 + i * 0.07), 0.05 - i * 0.03, 0); pena.rotation.z = s * (0.5 + i * 0.25); asa.add(pena); } }
    for (const s of [-1, 1]) { const bj = new THREE.Group(); bj.position.set(s * 0.15, flut + H * 0.66, 0.02); bj.rotation.z = s * 0.4; bj.rotation.x = -bote * 1.3; corpo.add(bj); bj.add(mesh(capG(0.035, 0.2), luz, 0, -0.13, 0)); }
    for (let i = 0; i < 5; i++) { const a = ph + i * 1.26, o = mesh(cr3Octa(0.035), ouro, Math.cos(a) * 0.32, flut + H * (0.3 + 0.12 * i), Math.sin(a) * 0.32); o.rotation.y = ph * 2 + i; corpo.add(o); }
  }
  g.scale.setScalar(CR3.escala); return g; }
/* direção 0..7 (mesma regra de dirFromVecS) a partir do movimento */
function cr3Dir(dx, dy) { const sx = dx - dy, sy = (dx + dy) * 0.5; return ((Math.round(Math.atan2(sx, sy) / (Math.PI / 4)) % 8) + 8) % 8; }
function cr3SpriteElem(el, f, bote, dir) { return scen3('cr3|' + el + '|' + f + '|' + bote + '|' + dir, () => { const g = cr3Elemental(el, f, bote / 3), a = dir * Math.PI / 4; g.rotation.y = Math.atan2(Math.cos(a) + Math.sin(a) / 2, Math.cos(a) - Math.sin(a) / 2);   /* tela -> mundo (inverso de dirFromVecS); frente do modelo em +Z */ const w = new THREE.Group(); w.add(g); return w; }); }
/* morto erguido: o corpo de origem, tingido */
const CR3_TINTA = new WeakMap();
function cr3Tinge(s) { if (!s || !s.c) return s; let t = CR3_TINTA.get(s); if (t) return t; const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const x = c.getContext('2d'); x.filter = 'grayscale(0.5) sepia(0.3) hue-rotate(50deg) saturate(0.85) brightness(0.58) contrast(1.35)'; x.drawImage(s.c, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(60,110,50,0.12)'; x.fillRect(0, 0, c.width, c.height); t = Object.assign({}, s, { c }); CR3_TINTA.set(s, t); return t; }
function cr3SpriteMorto(s, f, atk, dir) { const co = s.co || { mt: 'skeleton' }; let sp = null;
  try { if (co.mt && typeof monSprite3D === 'function' && MON[co.mt]) sp = monSprite3D(co.mt, f, atk, dir); else if (co.nk && typeof npcSprite3D === 'function' && NPC_LOOKS[co.nk]) sp = npcSprite3D(co.nk, { dir, walk: f >= 0 ? Math.round(f * 1.5) : -1, nid: co.nid }); } catch (e) { sp = null; }
  if (!sp && typeof monSprite3D === 'function') sp = monSprite3D('skeleton', f, atk, dir); return sp ? cr3Tinge(sp) : null; }
/* quadro, bote e direção de uma criatura agora */
function cr3Estado(s, t) { const dx = (s.tx ?? s.x) - (s._px ?? s.x), dy = (s.ty ?? s.y) - (s._py ?? s.y); if (Math.hypot(dx, dy) > 0.01) { s._dir = cr3Dir(dx, dy); s._anda = t; } s._px = s.tx ?? s.x; s._py = s.ty ?? s.y;
  const bote = s.golpe && t - s.golpe < 330 ? Math.max(0, 3 - Math.floor((t - s.golpe) / 110)) : 0, anda = s._anda && t - s._anda < 300; return { f: Math.floor(t / CR3.quadroMs) % CR3.quadros, bote, dir: s._dir || 0, anda }; }
function cr3Sprite(s, t) { const E = cr3Estado(s, t); if (s.k === 'morto') return cr3SpriteMorto(s, E.anda ? E.f : -1, E.bote ? 6 - E.bote * 2 : -1, E.dir); return cr3SpriteElem(INV.el[s.el] ? s.el : 'fire', E.f, E.bote, E.dir); }
function cr3Luz(s, sx, sy) { if (!G.lights) return; const E = INV.el[s.el]; if (s.k === 'morto') { G.lights.push({ x: sx, y: sy - 30, r: 34, c: '120,200,110', a: 0.35 }); return; } const c = { fire: '255,150,60', water: '120,200,255', wind: '210,240,230', earth: '255,170,80', holy: '255,236,170' }[s.el] || '220,200,255'; G.lights.push({ x: sx, y: sy - 28, r: s.el === 'fire' || s.el === 'holy' ? 80 : 48, c, a: s.el === 'fire' || s.el === 'holy' ? 0.85 : 0.5 }); }
/* entra na lista de desenho do mundo, como os cavalos; no térreo de um prédio aberto, junto das pessoas */
function cr3Items(items, ox, oy) { const L = G.servos; if (!L || !G.me || typeof iso !== 'function' || typeof scen3 !== 'function') return; const t = performance.now();
  for (const id in L) { const s = L[id]; if ((s.fl || 0) !== 0 || (G.me.fl || 0) !== 0 || t - (s.visto || 0) > 1500) continue; const sb = typeof bldAt === 'function' ? bldAt(s.x, s.y) : -1, dentro = sb >= 0; if (dentro && sb !== bldAt(G.me.rx, G.me.ry)) continue;   /* térreo do mesmo prédio: entra na ordem com as pessoas (inside) */
    const sp = cr3Sprite(s, t); if (!sp) continue; const p = iso(s.x, s.y), sx = p.sx + ox, sy = p.sy + oy - (s.k === 'morto' ? 0 : 4); s._d3 = t; cr3Luz(s, sx, sy);
    items.push({ d: s.x + s.y - 0.02, k: 0, o: typeof O !== 'undefined' ? O.HDPROTO : 0, x: Math.round(s.x), y: Math.round(s.y), sx, sy, spr: sp, inside: dentro }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'criaturas3d.desenho', function (next, items, ox, oy) { next(items, ox, oy); try { cr3Items(items, ox, oy); } catch (e) { } }, 40300);
