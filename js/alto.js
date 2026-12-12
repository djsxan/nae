/* Lugares altos (lista 31, etapa 8A, planta aprovada em 11/12): chão alto onde se anda, como a mesa do Covil do Dragão
   (ground CLIFF + height 5 + fl1 1 = andar 1, z 1), com subida por rampa longa (WORLD.stairN: n degraus numa trilha que
   faz curvas; stairH em world.js usa esse n). Sem câmera afastando nos mirantes (dono, 11/12).
   v1.308.0 — Mirante da Serra: platô na serra a oeste da cachoeira do Rio Claro, trilha em zigue-zague subindo a encosta,
   bancos, marco de pedra, braseiro de vigia e mureta na borda.
   v1.309.0 — Falésia e Farol: a ponta do cabo das Gaivotas sobe numa falésia com o farol no alto e trilha desde a vila;
   luneta nos dois mirantes (F: olha em volta e marca no mapa o que avistou); a lanterna do farol gira de noite.
   v1.310.0 — Torres de vigia: duas torres de madeira (pinhal e Ponte da Guarda) com escada, sino (F toca: todos por perto
   ouvem) e braseiro no alto. */
const ALTO = {
  mirante: {
    nome: 'Mirante da Serra', topo: [354, 39], rx: 6.5, ry: 3.6,
    /* a trilha, de baixo para cima (cada trecho anda numa direção só) */
    trilha: [[352, 64], [352, 60], [362, 60], [362, 55], [348, 55], [348, 50], [362, 50], [362, 45], [354, 45], [354, 43]],
    largura: 2, luneta: [357, 37]
  },
  falesia: {
    nome: 'Falésia do Farol', topo: [640.5, 651], rx: 4.4, ry: 5.6, farol: [642, 651], luneta: [640, 647],
    trilha: [[622, 649], [635, 649]],   /* sobe reto pela trilha do farol, que vem da vila */
    largura: 2
  },
  ravina: {
    nome: 'Ravina do Rio Claro', oeste: [385.5, 127, 3.8, 8], leste: [398.5, 127, 3.8, 8], ponte: [389, 395, 127],
    trilhas: [[[385, 146], [385, 136]], [[398, 146], [398, 136]]], largura: 2
  },
  torres: [   /* v1.310: torres de vigia de madeira (3x3 casas no alto), escada de degraus até em cima, sino e braseiro */
    { nome: 'Torre do Pinhal', c: [244, 150], escada: [[244, 159], [244, 152]], clareira: 7 },
    { nome: 'Torre da Ponte', c: [529, 441], escada: [[538, 441], [531, 441]] } ],
  sinoMs: 20000, sinoR: 80,   /* o sino toca de novo depois desse tempo e se ouve até essa distância (casas) */
  queda: { agua: 0.06, chao: 0.15 },   /* quem cai do alto perde essa parte da vida (na água machuca menos) */
  lunetaR: 110   /* casas que a luneta descobre no mapa */
};
if (!TEST3D && MAP_W >= 768) (function altoTiles() {
  const W = WORLD, idx = (x, y) => y * MAP_W + x, inb = (x, y) => x > 1 && y > 1 && x < MAP_W - 2 && y < MAP_H - 2;
  if (!W.stairN) W.stairN = new Uint8Array(MAP_W * MAP_H);
  /* casas da trilha em ordem, com a direção em que sobem (1 leste, 2 oeste, 3 sul, 4 norte; igual a stairH) */
  function passos(pts) {
    const out = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = Math.sign(bx - ax), dy = Math.sign(by - ay), d = dx > 0 ? 1 : dx < 0 ? 2 : dy > 0 ? 3 : 4;
      for (let x = ax, y = ay; x !== bx || y !== by; x += dx, y += dy) out.push([x, y, d, dx, dy]);
    }
    const [lx, ly] = pts[pts.length - 1], q = out[out.length - 1]; out.push([lx, ly, q[2], q[3], q[4]]);
    return out;
  }
  function mesa(cx, cy, rx, ry, seed, agua) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      if (!inb(x, y)) continue; const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash2(x, y, seed) - 0.5) * 0.25; if (e > 1) continue;
      const i = idx(x, y); if (agua && (W.ground[i] === T.WATER || W.ground[i] === T.SHALLOW || W.river[i])) continue; W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; W.stair[i] = 0; W.river[i] = 0;
    }
  }
  function trilha(pts, larg) {
    const P = passos(pts), N = P.length, feito = new Uint8Array(MAP_W * MAP_H);
    P.forEach(([x, y, d, dx, dy], k) => {
      for (let w = 0; w < larg; w++) {   /* a largura vai para a direita de quem sobe */
        const X = x + (dy ? (dy < 0 ? w : -w) : 0), Y = y + (dx ? (dx > 0 ? w : -w) : 0); if (!inb(X, Y)) continue; const i = idx(X, Y); if (feito[i]) continue; feito[i] = 1;
        W.ground[i] = T.FLOORSTONE; W.height[i] = 0; W.obj[i] = O.STAIRS; W.stair[i] = d; W.stairK[i] = k; W.stairN[i] = N; W.fl1[i] = 3; W.rdir[i] = 0; W.river[i] = 0;
      }
    });
    /* pé da trilha: limpa o mato para achar a entrada */
    const [x0, y0] = pts[0];
    for (let y = y0; y <= y0 + 7; y++) for (let x = x0 - 4; x <= x0 + 5; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (W.ground[i] !== T.CLIFF && !W.stair[i]) { W.obj[i] = O.NONE; W.ground[i] = T.DIRT; } }
    return P;
  }
  /* o topo encosta no fim da trilha (duas casas à frente, na largura da trilha) */
  function encosta(fim, larg) { const [, , , dx, dy] = fim; for (let w = -1; w <= larg; w++) for (const f of [1, 2]) { const x = fim[0] + dx * f + (dy ? (dy < 0 ? w : -w) : 0), y = fim[1] + dy * f + (dx ? (dx > 0 ? w : -w) : 0), i = idx(x, y); if (!inb(x, y) || W.stair[i]) continue; W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; } }
  /* ---- Mirante da Serra ---- */
  const M = ALTO.mirante, [tx, ty] = M.topo;
  mesa(tx, ty, M.rx, M.ry, 1401);
  const P = trilha(M.trilha, M.largura), fim = P[P.length - 1];
  encosta(fim, M.largura);
  /* em volta da trilha, a encosta acompanha a subida: a rocha do lado fica na altura do trecho (um degrau acima na 2ª casa),
     senão a trilha parece afundada numa vala */
  const CH = [0, 40, 68, 96, 124, 176], alt = k => k / P.length * CH[5], perto2 = new Map();
  P.forEach(([x, y], k) => { for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) { const X = x + ox, Y = y + oy, i = idx(X, Y); if (!inb(X, Y) || W.stair[i] || W.fl1[i]) continue;
    const d = Math.max(Math.abs(ox), Math.abs(oy)), a = alt(k) + (d === 2 ? 30 : 0), o = perto2.get(i); if (o == null || a < o) perto2.set(i, a); } });
  for (const [i, a] of perto2) { let h = 0; for (let q = 1; q <= 4; q++) if (CH[q] <= a + 8) h = q;
    if (h) { W.ground[i] = T.CLIFF; W.height[i] = h; W.obj[i] = O.NONE; } else { W.ground[i] = T.DIRT; W.height[i] = 0; if (W.obj[i] !== O.NONE && W.obj[i] !== O.TREE && W.obj[i] !== O.PINE) W.obj[i] = O.NONE; } }
  /* no alto: mureta na borda (deixando a chegada da trilha), bancos virados para o sul, marco de pedra e braseiro de vigia */
  const top = (x, y) => { const i = idx(x, y); return W.ground[i] === T.CLIFF && W.fl1[i] === 1; };
  for (let y = Math.floor(ty - M.ry - 1); y <= ty + M.ry + 1; y++) for (let x = Math.floor(tx - M.rx - 1); x <= tx + M.rx + 1; x++) {
    if (!top(x, y)) continue; const borda = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !top(x + a, y + b) && !W.stair[idx(x + a, y + b)]);
    const perto = Math.abs(x - fim[0]) <= M.largura + 1 && y >= fim[1] - 2; if (borda && !perto && y >= ty) W.obj[idx(x, y)] = O.LOWWALL;
  }
  const put = (x, y, o) => { if (top(x, y) && W.obj[idx(x, y)] === O.NONE) W.obj[idx(x, y)] = o; };
  put(tx - 3, ty + 1, O.BENCH); put(tx + 3, ty + 1, O.BENCH); put(tx - 4, ty - 1, O.BOULDER); put(tx + 4, ty - 1, O.BRAZIER);
  put(M.luneta[0], M.luneta[1], O.LUNETA);
  /* ---- Falésia e Farol (v1.309) ---- */
  { const F = ALTO.falesia, [fx, fy] = F.topo; mesa(fx, fy, F.rx, F.ry, 1402);
    const PF = trilha(F.trilha, F.largura), ff = PF[PF.length - 1]; encosta(ff, F.largura);
    /* em volta da trilha, a rocha acompanha a subida (a 1ª casa na altura do trecho) */
    const CH = [0, 40, 68, 96, 124, 176];
    PF.forEach(([x, y], k) => { for (let oy = -1; oy <= F.largura; oy++) for (let ox = -1; ox <= 1; ox++) { const X = x + ox, Y = y + oy, i = idx(X, Y); if (!inb(X, Y) || W.stair[i] || W.fl1[i] || W.ground[i] === T.WATER) continue;
      const a = k / PF.length * CH[5]; let h = 0; for (let q = 1; q <= 4; q++) if (CH[q] <= a + 8) h = q; if (h) { W.ground[i] = T.CLIFF; W.height[i] = h; W.obj[i] = O.NONE; } } });
    const topF = (x, y) => { const i = idx(x, y); return W.ground[i] === T.CLIFF && W.fl1[i] === 1; };
    for (let y = Math.floor(fy - F.ry - 1); y <= fy + F.ry + 1; y++) for (let x = Math.floor(fx - F.rx - 1); x <= fx + F.rx + 1; x++) {
      if (!topF(x, y)) continue; const borda = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !topF(x + a, y + b) && !W.stair[idx(x + a, y + b)]); const chegada = Math.abs(y - ff[1]) <= F.largura && x <= ff[0] + 3;
      if (borda && !chegada) W.obj[idx(x, y)] = O.LOWWALL; }
    W.obj[idx(F.farol[0], F.farol[1])] = O.LIGHTHOUSE; W.obj[idx(F.luneta[0], F.luneta[1])] = O.LUNETA;
    const b = [fx - 1, fy + 3]; if (topF(b[0], b[1]) && !W.obj[idx(b[0], b[1])]) W.obj[idx(b[0], b[1])] = O.BENCH; }

  /* ---- Ravina do Rio Claro (v1.309): dois paredões dos lados do rio, ponte suspensa no alto, trilha de cada lado ---- */
  { const R = ALTO.ravina; if (!W.ponte) W.ponte = new Uint8Array(MAP_W * MAP_H);
    for (const [cx, cy, rx, ry] of [R.oeste, R.leste]) mesa(cx, cy, rx, ry, 1403, true);
    for (const t of R.trilhas) { const PT = trilha(t, R.largura), ft = PT[PT.length - 1]; encosta(ft, R.largura);
      const CH = [0, 40, 68, 96, 124, 176]; PT.forEach(([x, y], k) => { for (let ox = -1; ox <= R.largura; ox++) { const X = x + ox, i = idx(X, y); if (!inb(X, y) || W.stair[i] || W.fl1[i] || W.ground[i] === T.WATER) continue; const a = k / PT.length * CH[5]; let h = 0; for (let q = 1; q <= 4; q++) if (CH[q] <= a + 8) h = q; if (h) { W.ground[i] = T.CLIFF; W.height[i] = h; W.obj[i] = O.NONE; } } }); }
    const [px0, px1, py] = R.ponte;
    for (const y of [py, py + 1]) for (let x = px0; x <= px1; x++) { const i = idx(x, y); if (W.ground[i] === T.CLIFF && W.fl1[i] === 1) continue; W.fl1[i] = 2; W.ponte[i] = 1; W.obj[i] = O.NONE; }
    for (const x of [px0 - 1, px1 + 1]) for (const y of [py, py + 1]) { const i = idx(x, y); if (!(W.ground[i] === T.CLIFF && W.fl1[i] === 1)) { W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; W.river[i] = 0; } } }
  /* ---- Torres de vigia (v1.310) ---- */
  { if (!W.vigia) W.vigia = new Uint8Array(MAP_W * MAP_H);
    for (const Tw of ALTO.torres) { const [cx, cy] = Tw.c;
      const CR = Tw.clareira || 4; for (let y = cy - CR; y <= cy + CR + 4; y++) for (let x = cx - CR; x <= cx + CR; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if ((CR > 4 && Math.hypot(x - cx, y - cy) > CR + 0.5 && !(Math.abs(x - cx) <= 2 && y > cy)) || (CR <= 4 && y > cy + 4)) continue; /* clareira redonda; a mais larga também abre a faixa da escada até o pé */ if (W.ground[i] !== T.WATER && !W.rdir[i] && W.obj[i] !== O.NONE && W.bld[i] < 0) W.obj[i] = O.NONE; }   /* clareira */
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) { const i = idx(x, y); W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; W.rdir[i] = 0; }
      const PT = trilha(Tw.escada, 1), ft = PT[PT.length - 1]; for (const f of [1, 2]) { const x = ft[0] + ft[3] * f, y = ft[1] + ft[4] * f, i = idx(x, y); if (!(W.ground[i] === T.CLIFF && W.fl1[i] === 1)) { W.ground[i] = T.CLIFF; W.height[i] = 5; W.fl1[i] = 1; W.obj[i] = O.NONE; } }
      const alto = (x, y) => W.ground[idx(x, y)] === T.CLIFF && W.fl1[idx(x, y)] === 1;
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) { if (!alto(x, y)) continue; let v = 0;
        [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].forEach(([bit, a, b]) => { const j = idx(x + a, y + b); if (!alto(x + a, y + b) && !W.stair[j]) v |= bit; }); W.vigia[idx(x, y)] = v || 16; }
      W.obj[idx(cx - 1, cy - 1)] = O.SINO; W.obj[idx(cx + 1, cy - 1)] = O.BRAZIER; } }
  /* ---- quedas: borda sem mureta de um lugar alto, com rio ou chão logo abaixo ---- */
  { if (!W.queda) W.queda = new Uint8Array(MAP_W * MAP_H); const tops = [];
    const area = (cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (inb(x, y) && W.ground[idx(x, y)] === T.CLIFF && W.fl1[idx(x, y)] === 1) tops.push([x, y]); };
    area(ALTO.mirante.topo[0], ALTO.mirante.topo[1], 9); area(ALTO.falesia.topo[0], ALTO.falesia.topo[1], 8); area(ALTO.ravina.oeste[0], ALTO.ravina.oeste[1], 10); area(ALTO.ravina.leste[0], ALTO.ravina.leste[1], 10);
    for (const [x, y] of tops) { if (W.obj[idx(x, y)] === O.LOWWALL) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx(x + a, y + b), g = W.ground[j];
      if (W.fl1[j] || W.stair[j] || W.ponte[j]) continue; if (g === T.WATER || g === T.SHALLOW) W.queda[j] = 1; else if (g !== T.CLIFF && !BLOCKING.has(W.obj[j]) && W.bld[j] < 0) W.queda[j] = 2; } } }

})();
/* ---- luneta (v1.309): F perto dela olha em volta; o mapa passa a mostrar tudo o que se avista (raio ALTO.lunetaR) ---- */
function altoPerto(o) {
  const me = typeof G !== 'undefined' && G.me; if (!me || me.downed || (me.fl || 0) || (me.z || 0) < 0.5) return null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = Math.round(me.x) + dx, y = Math.round(me.y) + dy; if (inBounds(x, y) && WORLD.obj[y * MAP_W + x] === o && Math.hypot(x - me.x, y - me.y) <= 1.8) return [x, y]; }
  return null;
}
/* servidor: o sino toca; quem está por perto ouve (e sabe de onde) */
function altoSino(p) {
  if (!p || p.downed || !((p.z || 0) >= 0.5)) return false; let sino = null;
  for (let dy = -2; dy <= 2 && !sino; dy++) for (let dx = -2; dx <= 2 && !sino; dx++) { const x = Math.round(p.x) + dx, y = Math.round(p.y) + dy; if (inBounds(x, y) && WORLD.obj[y * MAP_W + x] === O.SINO && Math.hypot(x - p.x, y - p.y) <= 1.8) sino = [x, y]; }
  if (!sino) return false; const k = sino[1] * MAP_W + sino[0], now = now_(); S.altoSino = S.altoSino || {}; if (now - (S.altoSino[k] || 0) < ALTO.sinoMs) { tell(p, 'O sino ainda está balançando.'); return false; } S.altoSino[k] = now;
  const T0 = ALTO.torres.find(t => Math.abs(t.c[0] - sino[0]) <= 2 && Math.abs(t.c[1] - sino[1]) <= 2), nome = T0 ? T0.nome : 'torre de vigia'; let n = 0;
  for (const id in S.players) { const q = S.players[id]; if (!q || Math.hypot(q.x - sino[0], q.y - sino[1]) > ALTO.sinoR) continue; n++; tell(q, q === p ? '🔔 Você toca o sino da ' + nome + '. Todos por perto ouvem.' : '🔔 O sino da ' + nome + ' está tocando: alguém avisa de perigo.'); }
  return n;
}
function altoLunetaPerto() {
  const me = typeof G !== 'undefined' && G.me; if (!me || me.downed || (me.fl || 0) || (me.z || 0) < 0.5) return null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = Math.round(me.x) + dx, y = Math.round(me.y) + dy; if (!inBounds(x, y) || WORLD.obj[y * MAP_W + x] !== O.LUNETA) continue; if (Math.hypot(x - me.x, y - me.y) <= 1.8) return [x, y]; }
  return null;
}
function altoLunetaOlha([lx, ly]) {
  if (!G.fog || G.fogKeyName !== fogKey()) { G.fogKeyName = fogKey(); loadFog(); }
  const R = ALTO.lunetaR; let novas = 0;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R || !inBounds(lx + dx, ly + dy)) continue; const i = (ly + dy) * MAP_W + lx + dx; if (!G.fog[i]) { G.fog[i] = 1; novas++; } }
  if (novas) { G.fogDirty = true; G.fogT = performance.now(); try { saveFog(); } catch (e) { } }
  const onde = Object.values(ALTO).find(v => v && v.luneta && v.luneta[0] === lx && v.luneta[1] === ly), nome = onde ? onde.nome : 'mirante';
  if (typeof showToast === 'function') showToast('🔭 ' + (novas ? 'Você olha pela luneta do ' + nome + ' e marca no mapa tudo o que avista (M).' : 'Pela luneta do ' + nome + ' você já tinha visto tudo isto.'));
  if (G.me) G.me.dir = typeof dirFromVec === 'function' ? dirFromVec(0, 1, G.me.dir) : G.me.dir;
  return true;
}
if (typeof Nae !== 'undefined') Nae.depois(() => { if (typeof hdF === 'function') Nae.gancho('hdF', 'alto.luneta', function (next) { try { const L = altoLunetaPerto(); if (L) return altoLunetaOlha(L); if (altoPerto(O.SINO)) { Net.send({ t: 'alto', a: 'sino' }); return true; } } catch (e) { } return next(); }, 560); });   /* hdF nasce em herdade.js, que carrega depois */
/* ---- ponte suspensa: balança de leve, e mais quando tem alguém em cima ---- */
function altoBalanco(x, y) {
  const now = performance.now(); let gente = false;
  for (const id in (G.players || {})) { const e = G.players[id]; if (e && Math.abs((e.rx ?? e.x) - x) < 3 && Math.abs((e.ry ?? e.y) - y) < 1.5 && (e.z || 0) >= 0.5) { gente = true; break; } }
  return Math.sin(now / (gente ? 260 : 900) + x * 0.9) * (gente ? 3 : 0.8);
}
/* ---- queda: andar para fora da borda (sem mureta) de um lugar alto ---- */
if (typeof Nae !== 'undefined') Nae.depois(() => {
  if (typeof freeAt === 'function') Nae.gancho('freeAt', 'alto.queda', function (next, x, y, z) {
    const r = next(x, y, z); if (r || !(z >= 0.5) || !WORLD.queda || !G.me || (G.me.fl || 0) || G.me.downed) return r;
    const t = tileAt(x, y), q = WORLD.queda[t], aqui = tileAt(G.me.x, G.me.y); if (!q || !(WORLD.ground[aqui] === T.CLIFF && WORLD.fl1[aqui] === 1)) return r;
    const now = performance.now(); if (now - (G.altoQuedaT || 0) < 1500) return r; G.altoQuedaT = now;
    Net.send({ t: 'alto', a: 'pula', x: Math.round(x), y: Math.round(y) }); return r;
  }, 100);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'alto.msgs', function (next, from, m) {
    if (m && m.t === 'alto') { const p = S.players && S.players[from]; try { if (p && m.a === 'pula') altoPula(p, m.x | 0, m.y | 0); if (p && m.a === 'sino') altoSino(p); } catch (e) { } return; }
    return next(from, m);
  }, 39600);
});
/* servidor: confere a borda e faz a pessoa cair (no rio machuca menos) */
function altoPula(p, x, y) {
  if (!p || p.downed || (p.fl || 0) || !((p.z || 0) >= 0.5) || !inBounds(x, y)) return false;
  const t = y * MAP_W + x, q = WORLD.queda && WORLD.queda[t], aqui = tileAt(p.x, p.y); if (!q || !(WORLD.ground[aqui] === T.CLIFF && WORLD.fl1[aqui] === 1) || Math.hypot(x - p.x, y - p.y) > 1.6) return false;
  const ms = 650; near(p.x, p.y, { t: 'fling', id: p.id, fx: p.x, fy: p.y, fz: p.z, tx: x, ty: y, tz: 0, ms });
  p.x = x; p.y = y; p.z = 0; p.flungUntil = now_() + ms + 600; p.lastMv = now_(); p.sit = null;
  Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 });
  const dano = Math.max(1, Math.round(p.maxHp * (q === 1 ? ALTO.queda.agua : ALTO.queda.chao)));
  setTimeout(() => { try { if (S.players[p.id] && !p.downed) { damagePlayer(p, dano, null, 0); tell(p, q === 1 ? 'Você cai no rio lá de cima. A água amortece, mas dói.' : 'Você despenca lá de cima e bate no chão.'); } } catch (e) { } }, ms);
  return true;
}
