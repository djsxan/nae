/* Último arquivo da carga: roda o que ficou guardado com Nae.depois (ver js/ganchos.js). */
if (typeof Nae !== 'undefined' && Nae.fimDaCarga) Nae.fimDaCarga();
/* v1.415: NPC de loja que nascia em cima de um móvel (o lugar foi calculado antes de a planta do prédio ficar pronta: Borin ficava em pé na prateleira) vai para o lugar que a planta reserva para ele. */
if (typeof NPCS !== 'undefined' && typeof BUILDINGS !== 'undefined' && typeof interiorLayout === 'function') for (const n of NPCS) { try {
  if (n.x == null || n.x !== Math.round(n.x) || n.y !== Math.round(n.y)) continue; const b = BUILDINGS.find(q => q && !q.lot && n.x >= q.x && n.x < q.x + q.w && n.y >= q.y && n.y < q.y + q.h); if (!b) continue;
  const L = interiorLayout(b, 0), [A, D] = bDims(b); if (!L || !L.npc) continue; let ti = -1, tj = -1; for (let j = 0; j < D && ti < 0; j++) for (let i = 0; i < A; i++) { const [x, y] = bLocal(b, i, j); if (x === n.x && y === n.y) { ti = i; tj = j; break; } } if (ti < 0) continue;
  const em = (i, j) => L.F.some(f => f.block && i >= f.i && i < f.i + (f.w || 1) && j >= f.j && j < f.j + (f.h || 1)); if (em(ti, tj) && !em(L.npc.i, L.npc.j)) { const [x, y] = bLocal(b, L.npc.i, L.npc.j); n.x = x; n.y = y; } } catch (e) { } }
/* v1.415: as trilhas dos arredores ficaram contínuas; nenhuma árvore fica encostada nelas fora dos muros (sempre dá para passar com a carroça). */
if (typeof WORLD !== 'undefined' && WORLD.rdir && typeof arrWallDist === 'function' && typeof O !== 'undefined') { try { const A = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.PALM]);
  for (let i = 0; i < MAP_W * MAP_H; i++) { if (!WORLD.rdir[i]) continue; const x = i % MAP_W, y = (i / MAP_W) | 0; if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1 || arrWallDist(x, y) <= 0) continue; for (const d of [1, -1, MAP_W, -MAP_W]) if (A.has(WORLD.obj[i + d])) WORLD.obj[i + d] = O.NONE; } } catch (e) { } }
