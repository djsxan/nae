/* ============================================================
   LISTA 31 (10/12) — máquinas da Herdade
   · Cada item que passa na esteira tem a sua forma: feixe de trigo, saco de grão, garrafa de vinho, peixe, queijo, couro...
     (antes eram 8 formas para 39 itens: vinho aparecia como saco de farinha).
   · Baú de entrada e de saída mudam com o volume: vazio e fechado, pouco (tampa entreaberta), meio, cheio e transbordando,
     com a forma e a cor do item que mais tem dentro.
   · Esteira só rola quando tem item em cima dela; fonte de força (roda, moinho, tração) só gira quando alguma máquina está
     trabalhando (antes rodava sempre que havia força).
   ============================================================ */
const L31_ITENS = ['wheat', 'grao', 'farinha', 'bread', 'tabua', 'log', 'palha', 'batata', 'batata_assada', 'uva', 'mosto', 'apple', 'suco_maca', 'cana', 'garapa', 'vinho', 'rum', 'herb', 'tonico', 'flaxraw',
  'pano', 'la', 'tecido_la', 'leite', 'manteiga', 'queijo', 'hide', 'couro', 'px_sardinha', 'px_tainha', 'px_robalo', 'px_linguado', 'px_garoupa', 'peixe_defumado', 'pork', 'carne_defumada', 'venison', 'sal', 'bacalhau'];
const L31_OUTRO = 39;   /* caixote para o que não tiver forma própria */
if (typeof HD4_ITEM !== 'undefined') L31_ITENS.forEach((k, i) => { HD4_ITEM[k] = i; });
function l31Idx(k) { const i = typeof HD4_ITEM !== 'undefined' ? HD4_ITEM[k] : undefined; return i == null ? L31_OUTRO : i; }
/* cor principal de cada forma (para o monte dentro do baú) */
const L31_COR = ['#d8b450', '#b89a5a', '#f2ece0', '#c8904a', '#c8a070', '#7a6248', '#d8c070', '#b8905a', '#8a5a2a', '#5a2a5e', '#6a2a4a', '#c8302a', '#d8a040', '#8ab050', '#c8c060', '#6a1a24', '#7a4a1a', '#4a8a3a', '#3aa060',
  '#c8b088', '#ece6d6', '#f4f0e8', '#e2d4b4', '#f6f4ee', '#f0d870', '#e8c050', '#8a5a3a', '#6a3a1e', '#a8b4bc', '#8e9aa2', '#7a8a92', '#b0a088', '#8a6a5a', '#8a5a2e', '#e8a0a0', '#6a2e1e', '#a83a32', '#f0f0ec', '#e0d8c0', '#8a6a44'];

/* ---------------- CLIENTE: as formas ---------------- */
function l31Item(v) { const g = grp(), m = (c, o) => smat(o && o.k || null, c, Object.assign({ rough: 0.8 }, o || {})), C = L31_COR[v] || '#a08a6a';
  const saco = (c, k) => { hdBall(g, m(c, { k: 'cloth' }), 0.12, 0, 0.11, 0, 1, 1.15, 0.9); hdCyl(g, m(c, { k: 'cloth' }), 0.035, 0.05, 0.07, 0, 0.25, 0); hdCyl(g, m('#8a6a40'), 0.04, 0.04, 0.015, 0, 0.23, 0); if (k) hdBall(g, m(k), 0.05, 0, 0.29, 0, 1, 0.5, 1); };
  const garrafa = (vidro, liq) => { hdCyl(g, smat(null, vidro, { rough: 0.15, metal: 0.1, transparent: true, opacity: 0.85 }), 0.06, 0.065, 0.22, 0, 0.11, 0, 10); hdCyl(g, smat(null, liq, { rough: 0.2 }), 0.05, 0.055, 0.15, 0, 0.08, 0, 10); hdCyl(g, smat(null, vidro, { rough: 0.15 }), 0.02, 0.05, 0.07, 0, 0.255, 0, 8); hdCyl(g, m('#8a6a44'), 0.022, 0.022, 0.04, 0, 0.3, 0, 6); };
  const jarro = (c, boca) => { hdBall(g, m(c, { rough: 0.6 }), 0.1, 0, 0.11, 0, 1, 1.15, 1); hdCyl(g, m(c), 0.04, 0.06, 0.08, 0, 0.23, 0); hdCyl(g, m(boca), 0.04, 0.04, 0.01, 0, 0.27, 0); };
  const peixe = (L, c, chato) => { hdBall(g, m(c, { rough: 0.35, metal: 0.25 }), L * 0.5, 0, 0.06, 0, 1, chato ? 0.18 : 0.32, chato ? 0.6 : 0.36); const cd = mk(new THREE.ConeGeometry(L * 0.18, L * 0.3, 4), m(c, { rough: 0.4 })); cd.rotation.z = Math.PI / 2; cd.position.set(-L * 0.62, 0.06, 0); g.add(cd); hdBall(g, m('#101010'), 0.012, L * 0.38, 0.08, 0.04); };
  const carne = (c, gordura) => { hdBall(g, m(c, { rough: 0.6 }), 0.12, 0, 0.07, 0, 1.25, 0.55, 0.85); hdBall(g, m(gordura, { rough: 0.6 }), 0.06, 0.1, 0.09, 0.02, 1, 0.6, 1); hdCyl(g, m('#f0e8d8'), 0.018, 0.018, 0.12, -0.17, 0.07, 0, 6, 0, Math.PI / 2); };
  const dobrado = c => { for (let k = 0; k < 3; k++) hdBox(g, m(c, { k: 'cloth' }), 0.3, 0.035, 0.22, 0, 0.02 + k * 0.038, 0, 0, k * 0.08); };
  const feixe = (c, alto, amarra) => { for (let k = 0; k < 9; k++) hdCyl(g, m(c), 0.012, 0.012, alto, (k % 3 - 1) * 0.03, alto / 2, (Math.floor(k / 3) - 1) * 0.03, 4, 0, (k - 4) * 0.05); hdCyl(g, m(amarra || '#8a6a40'), 0.06, 0.06, 0.03, 0, alto * 0.45, 0, 8); };
  switch (v) {
    case 0: feixe('#d8b450', 0.32); for (let k = 0; k < 5; k++) hdBall(g, m('#e0c060'), 0.025, (k - 2) * 0.02, 0.33, (k % 2) * 0.02, 1, 1.8, 1); break;
    case 1: saco('#b89a5a', '#d8c070'); break;
    case 2: saco('#f2ece0'); break;
    case 3: for (let k = 0; k < 2; k++) hdBall(g, m('#c8904a', { rough: 0.7 }), 0.09, -0.08 + k * 0.16, 0.06, 0, 1.3, 0.7, 0.9); break;
    case 4: for (let k = 0; k < 3; k++) hdBox(g, m('#c8a070', { k: 'wood' }), 0.5, 0.035, 0.1, 0, 0.02 + k * 0.038, -0.05 + k * 0.05); break;
    case 5: hdCyl(g, smat('bark', '#7a6248', { bump: 1.2 }), 0.08, 0.08, 0.5, 0, 0.08, 0, 8, 0, Math.PI / 2); for (const x of [-0.25, 0.25]) hdCyl(g, m('#c8a878'), 0.07, 0.07, 0.005, x, 0.08, 0, 10, 0, Math.PI / 2); break;
    case 6: hdBox(g, m('#d8c070', { k: 'thatch' }), 0.34, 0.18, 0.22, 0, 0.09, 0); for (const x of [-0.08, 0.08]) hdBox(g, m('#8a6a40'), 0.015, 0.19, 0.23, x, 0.09, 0); break;
    case 7: case 8: { const c = v === 7 ? '#b8905a' : '#8a5a2a'; for (let k = 0; k < 5; k++) hdBall(g, m(c, { rough: 0.9 }), 0.06, (k % 3 - 1) * 0.08, 0.05 + (k > 2 ? 0.07 : 0), (k % 2) * 0.05 - 0.02, 1.2, 0.85, 1); break; }
    case 9: for (let k = 0; k < 10; k++) hdBall(g, m('#5a2a5e', { rough: 0.3 }), 0.035, (k % 3 - 1) * 0.045, 0.2 - Math.floor(k / 3) * 0.05, (k % 2) * 0.03); hdCyl(g, m('#5a4a2a'), 0.008, 0.008, 0.06, 0, 0.25, 0, 4); hdBall(g, m('#4a7a3a'), 0.05, 0.04, 0.25, 0, 1, 0.2, 0.8); break;
    case 10: jarro('#7a5a4a', '#6a2a4a'); break;
    case 11: for (let k = 0; k < 3; k++) { hdBall(g, m('#c8302a', { rough: 0.4 }), 0.06, (k - 1) * 0.11, 0.06, (k % 2) * 0.04); hdCyl(g, m('#5a4a2a'), 0.006, 0.006, 0.03, (k - 1) * 0.11, 0.13, (k % 2) * 0.04, 4); } break;
    case 12: garrafa('#b8a070', '#d8a040'); break;
    case 13: for (let k = 0; k < 5; k++) { hdCyl(g, m('#8ab050', { rough: 0.6 }), 0.022, 0.022, 0.5, 0, 0.03 + (k % 2) * 0.04, (k - 2) * 0.045, 6, 0, Math.PI / 2); for (const x of [-0.1, 0.1]) hdCyl(g, m('#6a8a3a'), 0.025, 0.025, 0.012, x, 0.03 + (k % 2) * 0.04, (k - 2) * 0.045, 6, 0, Math.PI / 2); } break;
    case 14: jarro('#a88a6a', '#c8c060'); break;
    case 15: garrafa('#2a3a2a', '#6a1a24'); break;
    case 16: garrafa('#5a3a1a', '#7a4a1a'); break;
    case 17: feixe('#4a8a3a', 0.22, '#c8a060'); for (let k = 0; k < 6; k++) hdBall(g, m('#5aa04a'), 0.04, (k % 3 - 1) * 0.04, 0.22, (k % 2) * 0.04 - 0.02, 1.2, 0.5, 1); break;
    case 18: hdCyl(g, smat(null, '#9ad0b0', { rough: 0.1, transparent: true, opacity: 0.8 }), 0.04, 0.05, 0.12, 0, 0.06, 0, 8); hdCyl(g, smat(null, '#3aa060', { emissive: '#1a6a3a', ei: 0.4 }), 0.035, 0.045, 0.08, 0, 0.045, 0, 8); hdCyl(g, m('#8a6a44'), 0.018, 0.018, 0.04, 0, 0.14, 0, 6); break;
    case 19: feixe('#c8b088', 0.36, '#6a4a2a'); break;
    case 20: dobrado('#ece6d6'); break;
    case 21: for (let k = 0; k < 4; k++) hdBall(g, m('#f4f0e8', { k: 'cloth', rough: 1 }), 0.08, (k % 2 - 0.5) * 0.1, 0.07 + (k > 1 ? 0.06 : 0), (k > 1 ? 0 : (k - 0.5) * 0.08)); break;
    case 22: dobrado('#e2d4b4'); hdBox(g, m('#a8483a', { k: 'cloth' }), 0.3, 0.012, 0.03, 0, 0.13, 0.06); break;
    case 23: jarro('#f6f4ee', '#ffffff'); break;
    case 24: hdBox(g, m('#f0d870', { rough: 0.5 }), 0.18, 0.1, 0.12, 0, 0.05, 0); hdBox(g, m('#e8e0cc', { k: 'cloth' }), 0.2, 0.02, 0.14, 0, 0.005, 0); break;
    case 25: hdCyl(g, m('#e8c050', { rough: 0.6 }), 0.13, 0.13, 0.1, 0, 0.05, 0, 16); { const f = mk(new THREE.BoxGeometry(0.1, 0.1, 0.1), m('#f4dc80')); f.position.set(0.12, 0.05, 0); f.rotation.y = 0.78; g.add(f); } break;
    case 26: hdBox(g, m('#8a5a3a', { k: 'cloth' }), 0.36, 0.015, 0.28, 0, 0.01, 0, 0, 0.3); for (const [x, z] of [[-0.18, -0.12], [0.18, -0.12], [-0.18, 0.12], [0.18, 0.12]]) hdBox(g, m('#7a4a2a'), 0.08, 0.016, 0.05, x, 0.012, z, 0, 0.6); break;
    case 27: hdCyl(g, m('#6a3a1e', { rough: 0.5 }), 0.07, 0.07, 0.34, 0, 0.07, 0, 12, 0, Math.PI / 2); hdCyl(g, m('#3a2010'), 0.072, 0.072, 0.03, 0.1, 0.07, 0, 12, 0, Math.PI / 2); break;
    case 28: for (let k = 0; k < 3; k++) { const s = grp(); g.add(s); peixeEm(s, 0.18, '#a8b4bc', false, m); s.position.set(0, k * 0.03, (k - 1) * 0.06); } break;
    case 29: peixe(0.34, '#8e9aa2'); break;
    case 30: peixe(0.4, '#7a8a92'); break;
    case 31: peixe(0.34, '#b0a088', true); break;
    case 32: peixe(0.46, '#8a6a5a'); break;
    case 33: peixe(0.34, '#8a5a2e'); hdCyl(g, m('#6a4a2a'), 0.01, 0.01, 0.14, 0, 0.12, 0, 4); break;
    case 34: carne('#e8a0a0', '#f8e8e0'); break;
    case 35: carne('#6a2e1e', '#a87a5a'); break;
    case 36: carne('#a83a32', '#e8d8c8'); break;
    case 37: saco('#f0f0ec', '#d8d8d4'); break;
    case 38: hdBox(g, m('#e0d8c0', { rough: 0.9 }), 0.34, 0.03, 0.2, 0, 0.02, 0, 0, 0.2); hdBox(g, m('#f4f0e8'), 0.3, 0.035, 0.16, 0, 0.025, 0, 0, 0.2); break;
    default: hdBox(g, smat('wood', '#8a6a44', { bump: 1 }), 0.26, 0.2, 0.22, 0, 0.1, 0); for (const z of [-0.112, 0.112]) hdBox(g, smat('wood', '#5a4028'), 0.27, 0.03, 0.01, 0, 0.1, z);
  }
  return g; }
/* peixe dentro de um subgrupo (para as sardinhas empilhadas) */
function peixeEm(g, L, c, chato, m) { hdBall(g, m(c, { rough: 0.35, metal: 0.25 }), L * 0.5, 0, 0.05, 0, 1, chato ? 0.18 : 0.32, chato ? 0.6 : 0.36); const cd = mk(new THREE.ConeGeometry(L * 0.18, L * 0.3, 4), m(c)); cd.rotation.z = Math.PI / 2; cd.position.set(-L * 0.62, 0.05, 0); g.add(cd); }
/* baú: v = principal*10000 + nível*1000 + giro*10 (múltiplos de 40 não mexem no giro, que é (v/10)&3) */
function l31Nivel(n) { return n <= 0 ? 0 : n < 10 ? 1 : n < 40 ? 2 : n < 100 ? 3 : 4; }
function l31Bau(saida) { return v => { v = v | 0; const rot = Math.floor(v / 10) & 3, nv = Math.floor(v / 1000) % 10, pr = Math.floor(v / 10000), g = grp(), M = HD3.M(), C = L31_COR[pr] || '#a08a6a';
  hdBox(g, M.wood, 0.7, 0.4, 0.5, 0, 0.2, 0); for (const x of [-0.25, 0.25]) hdBox(g, M.iron, 0.05, 0.42, 0.52, x, 0.21, 0);
  const tampa = grp(), t = mk(new THREE.CylinderGeometry(0.25, 0.25, 0.7, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), M.wood); t.position.set(0, 0, -0.25); tampa.add(t); for (const x of [-0.25, 0.25]) { const f = mk(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), M.iron); f.position.set(x, 0, -0.25); tampa.add(f); }
  tampa.position.set(0, 0.4, 0.25); tampa.rotation.x = [0, 0.35, 1.5, 1.85, 1.95][nv];   /* dobradiça do lado de trás (longe da câmera): a tampa abre para trás e o que tem dentro aparece */ g.add(tampa);
  if (!nv) hdBox(g, smat(null, '#d8b040', { metal: 0.8, rough: 0.3 }), 0.08, 0.1, 0.02, 0, 0.36, 0.26);
  if (nv >= 1) { const alt = [0, 0.32, 0.4, 0.46, 0.52][nv], monte = mk(new THREE.SphereGeometry(0.3, 12, 8, 0, 6.28, 0, Math.PI / 2), smat(pr === 21 ? 'cloth' : null, C, { rough: 0.85 })); monte.scale.set(1.05, nv >= 3 ? 0.5 : 0.22, 0.7); monte.position.y = alt; g.add(monte);
    const pecas = [0, 1, 3, 4, 6][nv]; for (let k = 0; k < pecas; k++) { const it = l31Item(pr); it.scale.setScalar(0.75); it.position.set(-0.2 + (k % 3) * 0.2, alt + (nv >= 3 ? 0.1 : 0.02) + Math.floor(k / 3) * 0.08, -0.08 + (k % 2) * 0.12); it.rotation.y = k * 1.3; g.add(it); }
    if (nv >= 4) for (let k = 0; k < 3; k++) { const it = l31Item(pr); it.scale.setScalar(0.8); it.position.set(-0.3 + k * 0.3, 0, 0.4 + (k % 2) * 0.08); it.rotation.y = k * 0.9; g.add(it); } }   /* transbordando: um pouco caído na frente */
  const s = mk(new THREE.ConeGeometry(0.1, 0.18, 3), smat(null, saida ? '#d84a3a' : '#4aa84a', { rough: 0.5 })); s.rotation.z = -Math.PI / 2; s.position.set(0.45, 0.25, 0); g.add(s);
  g.rotation.y = -rot * Math.PI / 2; return grp(g); }; }
if (typeof NATURE !== 'undefined' && typeof mHd4Bau === 'function') Object.assign(NATURE, { hditem: [l31Item, 1.0], hdm_entrada: [l31Bau(false), 0.9], hdm_saida: [l31Bau(true), 0.9] });

/* ---------------- esteira: só rola com item em cima ---------------- */
function l31EsteiraTemItem(x, y) { const L = G.hdBelt; if (!L || performance.now() - (G.hdBeltT || 0) > 3000) return false; if (G._l31BT !== G.hdBeltT) { G._l31BT = G.hdBeltT; G._l31BS = new Set(L.map(e => Math.round(e[0] / 20) + ',' + Math.round(e[1] / 20))); } return G._l31BS.has(x + ',' + y); }

/* ============================================================
   Trabalhadores da Herdade: ordens direto com eles (F), como a doméstica. O quadro da Herdade fica só para contratar.
   Modos: trab (faz as tarefas marcadas), segue (vai atrás do dono), aqui (fica parado onde está), folga (descansa na porta).
   ============================================================ */
const L31_MODOS = { trab: ['🧑‍🌾', 'Trabalhar', 'faz as tarefas marcadas'], segue: ['🚶', 'Venha comigo', 'segue você'], aqui: ['✋', 'Fique aqui', 'espera parado onde está'], folga: ['☕', 'Folga', 'descansa na porta da casa'] };
/* ---- servidor ---- */
/* um lugar de pisar logo ao lado da pessoa (na rua ou dentro do prédio, no mesmo andar) */
function l31Perto(p) { const fl = p.fl || 0, pode = (x, y) => fl ? (typeof canStandFloor === 'function' && canStandFloor(x, y, p.fb, fl, 0.25)) : (canStand(x, y, 0, 0.25) && (bldAt(x, y) >= 0) === (bldAt(p.x, p.y) >= 0));
  for (const [dx, dy] of [[0.9, 0.6], [-0.9, 0.6], [0.9, -0.6], [-0.9, -0.6], [0, 1], [0, -1], [1.2, 0], [-1.2, 0]]) if (pode(p.x + dx, p.y + dy)) return [p.x + dx, p.y + dy]; return [p.x, p.y]; }
function l31DomInfo(p, w) { const n = S.npcs[hd12Nid(w)]; Net.toOne(p.id, { t: 'l31dom', w: { id: w.id, nid: hd12Nid(w), n: w.n, g: w.g, w: w.w, rapido: w.rapido | 0, t: w.t || {}, modo: w.modo || 'trab', feitos: w.feitos | 0, ult: w.ult || '', deve: w.warn ? 1 : 0 }, dono: hdDono(p, hdRec()) ? 1 : 0 }); }
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'lista31.dom', function (next, p, m, H) { const a = m && m.a; if (a !== 'domver' && a !== 'dommodo' && a !== 'domtarefa' && a !== 'domdispensa') return next(p, m, H);
  const D = typeof hd12Rec === 'function' ? hd12Rec() : null, w = D && D.l.find(q => q.id === (m.id | 0)); if (!w || !hdMembro(p, H)) return next(p, m, H);
  if (a === 'domver') { l31DomInfo(p, w); return true; }
  if (a === 'dommodo') { const k = String(m.k || ''); if (!L31_MODOS[k]) return true; w.modo = k; const n = S.npcs[hd12Nid(w)]; if (n) { n.goal = null; n.task = null; n.hdJob = null; empSay(n, { trab: 'Volto ao trabalho.', segue: 'Vou com você.', aqui: 'Fico esperando aqui.', folga: 'Obrigad' + (w.g === 'f' ? 'a' : 'o') + '! Vou descansar um pouco.' }[k]); if (k === 'aqui') { n.postX = n.x; n.postY = n.y; } } hdSalva(); l31DomInfo(p, w); return true; }
  if (!m.quadro) {   /* pedido vindo do painel do trabalhador: responde no painel, sem abrir o quadro da Herdade */
    if (a === 'domtarefa') { const t = String(m.k || ''); if (!HD12.tarefas[t]) return true; w.t = w.t || {}; if (m.on) w.t[t] = 1; else delete w.t[t]; hdSalva(); l31DomInfo(p, w); return true; }
    if (a === 'domdispensa') { if (!hdDono(p, H)) { tell(p, 'Só o dono dispensa.'); return true; } hd12Sai(w, w.n + ' foi dispensad' + (w.g === 'f' ? 'a' : 'o') + ' da Herdade.'); Net.toOne(p.id, { t: 'l31dom', fim: 1 }); return true; } }
  return next(p, m, H); }, 400);
/* o passo de quem não está trabalhando */
if (typeof empNpcTick === 'function') { const _en31 = empNpcTick; empNpcTick = function (n, now, dt) { if (n.hdDom != null) { try { const D = hd12Rec(), w = D && D.l.find(q => q.id === n.hdDom); if (w && w.modo && w.modo !== 'trab' && l31DomPasso(n, w, now, dt)) return; } catch (e) { console.warn('lista31', e); } } return _en31.apply(this, arguments); }; }
function l31DomPasso(n, w, now, dt) { const spd = HD12.velo * (w.rapido ? 1.3 : 1);
  if (w.modo === 'segue') { const q = hd12Dono(); if (!q || q.downed || (q.fl || 0) !== (n.fl || 0)) { n.walk = false; return true; }
    const d = dist(n.x, n.y, q.x, q.y); if (d > 18) { const sp = l31Perto(q); n.x = sp[0]; n.y = sp[1]; n.walk = false; return true; }   /* ficou longe demais (cavalo, carroça): chega logo atrás */
    if (d > 1.8) { npcWalk(n, q.x - 0.7, q.y + 0.6, Math.max(spd, d > 5 ? 2.2 : 1.6), dt); } else n.walk = false; return true; }
  const x = w.modo === 'folga' ? HD.porta[0] + 0.5 + ((w.id % 3) - 1) * 0.9 : n.postX, y = w.modo === 'folga' ? HD.porta[1] + 1.6 : n.postY;
  if (dist(n.x, n.y, x, y) > 0.6) npcWalk(n, x, y, spd, dt); else n.walk = false; return true; }
/* ---- cliente: F no trabalhador abre as ordens ---- */
if (typeof document !== 'undefined' && typeof Nae !== 'undefined' && typeof openDialog === 'function') Nae.gancho('openDialog', 'lista31.trabalhador', function (next, id) { if (/^hddom/.test(String(id))) { Net.send({ t: 'hd', a: 'domver', id: +String(id).slice(5) }); return; } return next(id); }, 7700);
function l31DomPainel(m) { let d = document.getElementById('l31dom'); if (m.fim) { if (d) d.remove(); return; } const w = m.w, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), ela = w.g === 'f' ? 'ela' : 'ele';
  if (d) d.remove(); d = document.createElement('div'); d.id = 'l31dom'; d.className = 'gpanel vel-panel';
  let h = '<div class="gp-head"><span>🧑‍🌾 ' + esc(w.n) + '</span><button class="gp-x" data-x>✕</button></div><div style="padding:8px 14px">';
  h += '<div class="gp-note">' + w.w + ' de ouro por dia' + (w.rapido ? ' · rápid' + (w.g === 'f' ? 'a' : 'o') : '') + (w.deve ? ' · <span style="color:#ff9a7a">salário atrasado</span>' : '') + (w.ult ? ' · por último: ' + esc(w.ult) + ' (' + w.feitos + ' tarefas)' : '') + '</div>';
  h += '<div style="margin-top:8px"><b>Agora</b></div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:5px">' + Object.entries(L31_MODOS).map(([k, M]) => '<button class="gp-btn sm" data-md="' + k + '" title="' + esc(M[2]) + '" style="' + (w.modo === k ? 'background:#5a8a4a;color:#fff;border-color:#7ab06a' : '') + '">' + M[0] + ' ' + M[1] + '</button>').join('') + '</div>';
  h += '<div style="margin-top:10px"><b>Tarefas</b> <small style="opacity:.75">(das 6h às 21h, com o que há no baú da casa)</small></div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:5px">' + Object.entries(HD12.tarefas).map(([k, T]) => '<button class="gp-btn sm" data-tf="' + k + '|' + (w.t[k] ? 0 : 1) + '" title="' + esc(T[2]) + '" style="' + (w.t[k] ? 'background:#5a8a4a;color:#fff;border-color:#7ab06a' : 'opacity:.8') + '">' + T[0] + ' ' + T[1] + (w.t[k] ? ' ✓' : '') + '</button>').join('') + '</div>';
  h += '<div class="gp-note" style="margin-top:6px">' + Object.values(HD12.tarefas).map(T => T[0] + ' <b>' + T[1] + '</b>: ' + T[2]).join(' · ') + '.</div>';
  if (m.dono) h += '<div style="margin-top:10px;text-align:right"><button class="gp-btn sm ghost" data-dd>Dispensar ' + esc(w.n) + '</button></div>';
  d.innerHTML = h + '</div>'; document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.remove();
  d.querySelectorAll('[data-md]').forEach(b => b.onclick = () => Net.send({ t: 'hd', a: 'dommodo', id: w.id, k: b.dataset.md }));
  d.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { const [k, on] = b.dataset.tf.split('|'); Net.send({ t: 'hd', a: 'domtarefa', id: w.id, k, on: +on }); });
  const dd = d.querySelector('[data-dd]'); if (dd) dd.onclick = () => { if (dd.dataset.ok) Net.send({ t: 'hd', a: 'domdispensa', id: w.id }); else { dd.dataset.ok = 1; dd.textContent = 'Tem certeza? Clique de novo'; } }; }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'lista31.progEvent', function (next, m, now) { if (m.t === 'l31dom') { try { l31DomPainel(m); } catch (e) { console.warn('lista31', e); } return true; } return next(m, now); }, 7700);

/* ============================================================
   Estradas: quando o chão de estrada some por alguns passos (portão, largo de pedra, emenda de trilha, ponte curta),
   o passeio a pé e o automático do cavalo/carroça olham até 7 casas à frente e atravessam o vão até onde a estrada
   continua, em vez de parar e pedir para seguir na mão.
   ============================================================ */
const L31_SALTO = { raio: 7, cone: 1.25 };
function l31Salto(me, v, ehEstrada, livre) { const a0 = Math.atan2(v[1], v[0]), cx = Math.round(me.x), cy = Math.round(me.y); let best = null, bs = 1e9;
  for (let dy = -L31_SALTO.raio; dy <= L31_SALTO.raio; dy++) for (let dx = -L31_SALTO.raio; dx <= L31_SALTO.raio; dx++) { const x = cx + dx, y = cy + dy, ox = x - me.x, oy = y - me.y, d = Math.hypot(ox, oy); if (d < 1.5 || d > L31_SALTO.raio) continue;
    let da = Math.atan2(oy, ox) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) > L31_SALTO.cone) continue;
    if (!ehEstrada(x, y)) continue; const ux = ox / d, uy = oy / d; if (!ehEstrada(x + Math.round(ux * 1.5), y + Math.round(uy * 1.5)) && !ehEstrada(x + Math.round(v[0] * 1.5), y + Math.round(v[1] * 1.5))) continue;   /* a estrada tem que continuar depois dali */
    let ok = true; for (let s = 0.5; s < d; s += 0.5) if (!livre(me.x + ux * s, me.y + uy * s)) { ok = false; break; } if (!ok) continue;
    const sc = d + Math.abs(da) * 3.5; if (sc < bs) { bs = sc; best = [ux, uy]; } }
  return best; }
