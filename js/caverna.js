/* ============================================================
   CAVERNA DAS COLINAS (v1.312.0) — planta aprovada em 12/12 (lugares altos, último: minas e cavernas).
   · Por fora: um morro de rocha no chão morto ao lado da Necrópole dos Primeiros Reis, com a boca virada para o sul.
     Quem anda até a frente da boca desce. Prédio só de subsolo, como a gruta da Candeia e a Mina de Prata.
   · Por dentro, gruta natural: lago escuro ao norte, pedras pontudas, cogumelos-lume que brilham, um bando de morcegos
     no teto e, num canto, os ossos de um aventureiro com o baú dele.
   · Escuro de verdade, como na mina: sem tocha só se enxerga perto; os cogumelos brilham sozinhos.
   · Cogumelos: F perto deles, com a foice, colhe Cogumelo-lume (o boticário e a bruxa compram). Cada moita dá 2 por dia.
   · Morcegos: quem chega perto espanta a revoada, que passa pela tela (não machuca).
   · Baú do aventureiro: F abre; um pouco de ouro e um item. Cada personagem só abre uma vez.
   ============================================================ */
const CVN = { boca: [70, 243], cogu: 2, morcR: 3.2, bauOuro: [40, 90], bauItens: ['pot_hp', 'map', 'lockpick', 'gem', 'ointment'] };
const CVN_PLANTA = [
  'RRRRRRRRRRRRRR',
  'RRR~~~~~RRggRR',
  'RR~~~~~~~...RR',
  'R~~~~~~~~..s.R',
  'R~~~~~~...b..R',
  'RR~~~.....RR.R',
  'RRg....s..RR.R',
  'Rgg..RR.......',
  'RgoO.RR..s..R<',
  'RRg.......RR..',
  'RRRRRRRRRRRRRR'];
if (typeof LOOT !== 'undefined') LOOT.cogumelo = { name: 'Cogumelo-lume', price: 16, icon: '🍄', color: '#8ad06a', desc: 'Brilha verde no escuro da Caverna das Colinas. O boticário e a bruxa compram para as poções.' };
if (typeof ITEM_KG !== 'undefined') ITEM_KG.cogumelo = 0.1;

/* ---------------- MUNDO: o morro de rocha com a boca ---------------- */
if (typeof TEST3D !== 'undefined' && !TEST3D && MAP_W >= 768) (function cvnTiles() {
  const W = WORLD, inb = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H, idx = (x, y) => y * MAP_W + x, [bx, by] = CVN.boca, cx = bx, cy = by - 3;
  for (let y = cy - 6; y <= cy + 5; y++) for (let x = cx - 7; x <= cx + 7; x++) { if (!inb(x, y)) continue; const e = Math.hypot((x - cx) / 5.2, (y - cy) / 3.6) + (hash2(x, y, 7713) - 0.5) * 0.3; if (e > 1) continue; const i = idx(x, y);
    W.ground[i] = T.CLIFF; W.height[i] = e < 0.45 ? 3 : 2; W.obj[i] = O.NONE; W.river[i] = 0; if (W.rdir) W.rdir[i] = 0; }
  { const i = idx(bx, by); W.ground[i] = T.STONE; W.height[i] = 0; W.obj[i] = O.CAVE; }   /* a boca */
  for (let y = by + 1; y <= by + 3; y++) for (let x = bx - 2; x <= bx + 2; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (W.ground[i] === T.CLIFF) { W.ground[i] = T.DIRT; W.height[i] = 0; } W.obj[i] = O.NONE; }   /* chão livre na frente */
  for (const [dx, dy, o] of [[-2, 1, O.BONES], [2, 2, O.ROCK], [-3, 2, O.TORCH]]) { const i = idx(bx + dx, by + dy); if (inb(bx + dx, by + dy) && W.obj[i] === O.NONE) W.obj[i] = o; }
})();

function cvnBi() { if (CVN.bi == null || (CVN.bi >= 0 && (!BUILDINGS[CVN.bi] || BUILDINGS[CVN.bi].hdSub !== 'caverna'))) CVN.bi = typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b && b.hdSub === 'caverna') : -1; return CVN.bi; }
function cvnDentro() { const me = typeof G !== 'undefined' ? G.me : null; return !!me && (me.fl || 0) === -1 && me.fb === cvnBi() && cvnBi() >= 0; }
/* a planta: R rocha, ~ lago, g cogumelos, s pedra pontuda, b morcegos (teto), o ossos, O baú, < boca */
function cvnPlanta(b, F, put, w, h) {
  for (const f of F) if (f.t === 'ladder') f.t = 'grampa';
  const M = CVN_PLANTA, at = (i, j) => (M[j] || '')[i] || 'R';
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (at(i, j) === 'R') put('grocha', i, j, { c: j === h - 1 ? 0 : (i === 0 || j === 0 || j === 1) ? 2 : 1 });   /* a rocha toda primeiro (ver mina.js) */
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = at(i, j);
    if (c === '~') put('cagua', i, j, { c: (at(i, j + 1) !== '~' ? 1 : 0) | (at(i + 1, j) !== '~' ? 2 : 0) | (at(i - 1, j) !== '~' ? 4 : 0) });
    else if (c === 'g') put('ccogu', i, j, { block: false, c: (i * 7 + j * 3) % 3 });
    else if (c === 's') put('cpedra', i, j, { c: (i + j) % 3 });
    else if (c === 'b') put('cmorcego', i, j, { block: false });
    else if (c === 'o') put('cossos', i, j, { block: false });
    else if (c === 'O') put('cbau', i, j); }
  return { F, npc: null }; }

/* ---------------- CLIENTE: os desenhos ---------------- */
const CVN_M = {
  /* água do lago: lâmina escura e parada, com pedrinhas na margem (c: lados que são margem: 1 sul, 2 leste, 4 oeste) */
  cagua(g, f) { const agua = smat(null, '#0e2630', { rough: 0.05, metal: 0.55, emissive: '#06222a', ei: 0.4 });
    g.add(mk(new THREE.PlaneGeometry(1.16, 1.16).rotateX(-Math.PI / 2).translate(0, GY + 0.01 + ((f.i + f.j) % 2) * 0.002, 0), agua));   /* passa um pouco da casa: as vizinhas se sobrepõem e o lago fica inteiro, sem linhas */
    for (const [b, dx, dz] of [[1, 0, 0.46], [2, 0.46, 0], [4, -0.46, 0]]) if ((f.c || 0) & b) for (let k = 0; k < 4; k++) { const t = (k - 1.5) * 0.25, s = mk(grutaPedra(0.07 + grutaRnd(f.i, f.j, k + b) * 0.05, f.i * 5 + k + b, 0.5), grutaRochaM(k + f.j)); s.scale.set(1, 0.55, 1); s.position.set(dx || t, GY + 0.03, dz || t); g.add(s); }
    if ((f.i + f.j) % 4 === 0) for (let k = 0; k < 2; k++) g.add(mk(new THREE.RingGeometry(0.05 + k * 0.07, 0.06 + k * 0.07, 18).rotateX(-Math.PI / 2).translate(0.1, GY + 0.014, -0.1), grutaBrilho('#7ab8c8', 0.4 - k * 0.15), false)); },
  /* cogumelos-lume: moita de chapéus verdes que brilham */
  ccogu(g, f) { const cor = ['#8ae070', '#6ad8b0', '#b0e870'][f.c | 0], R = k => grutaRnd(f.i, f.j, k), pe = smat(null, '#d8d4c0', { rough: 0.7 }), chapeu = grutaBrilho(cor, 0.9);
    for (let k = 0; k < 7; k++) { const x = (R(k) - 0.5) * 0.6, z = (R(k + 9) - 0.5) * 0.6, hh = 0.06 + R(k + 20) * 0.14, r = 0.04 + R(k + 30) * 0.06;
      g.add(mk(new THREE.CylinderGeometry(r * 0.25, r * 0.3, hh, 6).translate(x, GY + hh / 2, z), pe)); g.add(mk(new THREE.SphereGeometry(r, 10, 6, 0, 6.28, 0, Math.PI / 2).scale(1, 0.6, 1).translate(x, GY + hh, z), chapeu, false)); }
    VL3.light(g, cor, 0.6, 2.0, 0, 0.3, 0); },
  /* pedra pontuda: estalagmites que sobem do chão */
  cpedra(g, f) { for (let k = 0; k < 3; k++) { const hh = 0.5 + grutaRnd(f.i, f.j, k) * (k ? 0.5 : 1.1), r = 0.12 + (k ? 0.04 : 0.1); const m = mk(new THREE.ConeGeometry(r, hh, 7).translate(0, hh / 2, 0), grutaRochaM(k + (f.c | 0))); m.position.set(k ? (k - 1.5) * 0.4 : 0, GY, k ? 0.2 : -0.05); g.add(m); }
    const b0 = mk(grutaPedra(0.24, f.i + f.j, 0.4), grutaRochaM(f.c | 0)); b0.scale.set(1.3, 0.5, 1.2); b0.position.set(0, GY + 0.08, 0); g.add(b0); },
  /* morcegos: um cacho de bichinhos pretos pendurados no teto, de cabeça para baixo */
  cmorcego(g, f) { const pelo = smat(null, '#1a1614', { rough: 0.9 }), asa = smat(null, '#2a2220', { rough: 0.8 });
    g.add(mk(new THREE.ConeGeometry(0.4, 0.5, 7).rotateX(Math.PI).translate(0, 2.25, 0), grutaRochaM(2)));
    for (let k = 0; k < 6; k++) { const x = (grutaRnd(f.i, k, 1) - 0.5) * 0.7, z = (grutaRnd(k, f.j, 2) - 0.5) * 0.6, y = 1.75 + grutaRnd(k, k, 3) * 0.2;
      g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.6, 1).translate(x, y, z), pelo)); g.add(wbox(0.16, 0.1, 0.01, x, y + 0.02, z, asa)); g.add(mk(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 3).translate(x, y + 0.24, z), pelo)); } },
  /* ossos do aventureiro: esqueleto sentado contra a rocha, espada enferrujada e capa rasgada */
  cossos(g, f) { const osso = smat(null, '#e0d8c0', { rough: 0.7 }), fe = smat(null, '#6a5040', { metal: 0.5, rough: 0.7 }), capa = smat('cloth', '#4a2a22', { bump: 0.8 });
    g.add(mk(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 0.95, 1.1).translate(-0.1, GY + 0.5, -0.25), osso));
    for (let k = 0; k < 5; k++) g.add(mk(new THREE.TorusGeometry(0.1 - k * 0.008, 0.012, 4, 10, Math.PI).rotateY(Math.PI / 2).translate(-0.1, GY + 0.38 - k * 0.05, -0.22), osso));
    for (const s of [-1, 1]) g.add(mk(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5).rotateX(Math.PI / 2 - 0.2).translate(-0.1 + s * 0.08, GY + 0.06, 0.0), osso));
    g.add(wbox(0.5, 0.02, 0.4, 0.05, GY + 0.02, -0.1, capa).rotateY(0.3));
    const esp = grp(); esp.add(wbox(0.05, 0.02, 0.7, 0, 0, 0, fe)); esp.add(wbox(0.2, 0.03, 0.03, 0, 0.01, -0.33, fe)); esp.position.set(0.25, GY + 0.03, 0.1); esp.rotation.y = 0.6; g.add(esp); },
  /* baú do aventureiro: de madeira escura com ferragens, meio enterrado */
  cbau(g, f) { const wd = smat('oldplank', '#4a3020', { bump: 1.2 }), fe = smat(null, '#3a3230', { metal: 0.7, rough: 0.5 });
    g.add(wbox(0.7, 0.4, 0.46, 0, GY + 0.2, 0, wd)); g.add(mk(new THREE.CylinderGeometry(0.23, 0.23, 0.7, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, GY + 0.4, 0), wd));
    for (const s of [-0.25, 0.25]) g.add(wbox(0.04, 0.42, 0.48, s, GY + 0.22, 0, fe)); g.add(wbox(0.1, 0.12, 0.03, 0, GY + 0.36, 0.24, smat(null, '#a88a3a', { metal: 0.8, rough: 0.35 })));
    for (let k = 0; k < 6; k++) { const p = mk(grutaPedra(0.08, k + 70, 0.5), smat('terra', '#4a3a2a', { bump: 1.5 })); p.position.set((k - 2.5) * 0.15, GY + 0.03, 0.3); g.add(p); } }
};
if (typeof Nae !== 'undefined' && typeof furnX === 'function') Nae.gancho('furnX', 'caverna.moveis', function (next, g, f, C) { const B = CVN_M[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 7612);
if (typeof Nae !== 'undefined' && typeof intMat === 'function') Nae.gancho('intMat', 'caverna.material', function (next, b, fl, k) { if (b && b.hdSub === 'caverna') return k === 'floor' ? smat('terra', '#3e3a34', { bump: 1.6 }) : k === 'wall' ? smat('caverna', '#3a3832', { bump: 1.2 }) : next(b, fl, k); return next(b, fl, k); }, 7612);

/* ---------------- CLIENTE: escuro, luzes e a revoada ---------------- */
function cvnLuzes() { const bi = cvnBi(), b = BUILDINGS[bi], V = G.view; if (!b || !V) return []; const out = [], dz = (bldDims(b).H / floorsOf(b)) * HV; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } if (!L) return out;
  for (const f of L.F) { if (f.t !== 'ccogu' && f.t !== 'grampa') continue; const [x, y] = localToWorld(b, f.i + 0.5, f.j + 0.5), p = iso(x, y), cg = f.t === 'ccogu';
    out.push({ x: p.sx + V.ox, y: p.sy + V.oy - (cg ? 10 : 30) + dz, r: cg ? 40 : 66, rt: cg ? 1.5 : 2.2, c: cg ? '130,220,120' : '255,200,120', a: cg ? 0.7 : 0.55, flick: cg ? 0 : 1 }); }
  const h = typeof grutaHora === 'function' ? grutaHora() : 12; if (h >= 6 && h < 19) { const s = stairWorld(b, -1), p = iso(s.L[0], s.L[1]); out.push({ x: p.sx + V.ox, y: p.sy + V.oy - 30 + dz, r: 80, rt: 2.6, c: '190,205,225', a: 0.45 }); }
  return out; }
/* revoada: morcegos que saem do teto e cruzam a tela quando alguém chega perto */
function cvnMorcTick(now) { if (!cvnDentro()) { G.cvnMorc = null; G.cvnMorcOk = 0; return; } const b = BUILDINGS[cvnBi()], me = G.me; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } const f = L && L.F.find(q => q.t === 'cmorcego'); if (!f) return;
  const [x, y] = localToWorld(b, f.i + 0.5, f.j + 0.5), d = Math.hypot(me.x - x, me.y - y);
  if (d < CVN.morcR && !G.cvnMorcOk) { G.cvnMorcOk = 1; const R = (k) => grutaRnd(Math.floor(now), k, 5); G.cvnMorc = { t0: now, B: Array.from({ length: 16 }, (_, k) => ({ y0: 0.15 + R(k) * 0.5, dy: (R(k + 20) - 0.5) * 0.4, v: 0.55 + R(k + 40) * 0.5, s: 0.7 + R(k + 60) * 0.7, ph: R(k + 80) * 6, x0: -0.1 - R(k + 99) * 0.35 })) }; }
  if (d > CVN.morcR + 3) G.cvnMorcOk = 0; }
function cvnMorcDraw(ctx, now) { const M = G.cvnMorc; if (!M) return; const t = (now - M.t0) / 1000; if (t > 3.2) { G.cvnMorc = null; return; } const cw = ctx.canvas.width, ch = ctx.canvas.height;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0c0a0a';
  for (const q of M.B) { const x = (q.x0 + t * q.v) * cw, y = (q.y0 + q.dy * t + Math.sin(t * 3 + q.ph) * 0.02) * ch, s = q.s * Math.min(cw, ch) / 90, a = Math.sin(t * 22 + q.ph);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - s * 0.8, y - s * (0.2 + a * 0.6), x - s * 1.6, y + s * 0.1 - a * s * 0.5); ctx.quadraticCurveTo(x - s * 0.7, y + s * 0.1, x, y + s * 0.3);
    ctx.quadraticCurveTo(x + s * 0.7, y + s * 0.1, x + s * 1.6, y + s * 0.1 - a * s * 0.5); ctx.quadraticCurveTo(x + s * 0.8, y - s * (0.2 + a * 0.6), x, y); ctx.fill(); }
  ctx.restore(); }
if (typeof Nae !== 'undefined') Nae.depois(() => {
  if (typeof vlDayFix === 'function') Nae.gancho('vlDayFix', 'caverna.escura', function (next, day) { const d = next(day); try { if (d && cvnDentro()) return Object.assign({}, d, { dark: Math.max(0.97, d.dark || 0), night: true, breu: 1 }); } catch (e) { } return d; }, 7632);
  if (typeof luzMapDraw === 'function') Nae.gancho('luzMapDraw', 'caverna.luzes', function (next, ctx, vw, vh, day, now) { try { if (cvnDentro()) G.lights = (G.lights || []).filter(l => !l.room && !l._int).concat(cvnLuzes()); } catch (e) { } return next(ctx, vw, vh, day, now); }, 7632);
  if (typeof luzInside === 'function') Nae.gancho('luzInside', 'caverna.semluz', function (next, b, ox, oy, day) { if (b && b.hdSub === 'caverna') { const n = G.lights ? G.lights.length : 0, r = next(b, ox, oy, day); if (G.lights) for (let k = n; k < G.lights.length; k++) G.lights[k]._int = 1; return r; } return next(b, ox, oy, day); }, 7632);
  if (typeof drawJobsOverlay === 'function') Nae.gancho('drawJobsOverlay', 'caverna.revoada', function (next, ctx, now) { const r = next(ctx, now); try { cvnMorcTick(now); cvnMorcDraw(ctx, now); } catch (e) { } return r; }, 100);
});

/* ---------------- cogumelos (foice) e o baú ---------------- */
function cvnPerto(t, x, y, fb, r) { const bi = cvnBi(), b = BUILDINGS[bi]; if (!b || fb !== bi) return null; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } if (!L) return null; let best = null, bd = r || 1.7;
  for (const f of L.F) { if (f.t !== t) continue; const [vx, vy] = localToWorld(b, f.i + 0.5, f.j + 0.5), d = Math.hypot(vx - x, vy - y); if (d < bd) { bd = d; best = { f, x: vx, y: vy }; } } return best; }
function cvnF() { const me = G.me; if (!cvnDentro() || me.downed) return false;
  if (cvnPerto('cbau', me.x, me.y, me.fb)) { Net.send({ t: 'caverna', a: 'bau' }); return true; }
  const V = cvnPerto('ccogu', me.x, me.y, me.fb, 1.4); if (!V) return false;
  if (G.cvnColhe) { G.cvnColhe = null; return true; }
  if (!((me.inv || {}).sickle > 0)) { if (typeof toast === 'function') toast('Precisa de foice para colher os cogumelos (Empório)'); return true; }
  me.dir = dirFromVec(V.x - me.x, V.y - me.y, me.dir); G.cvnColhe = { x: me.x, y: me.y, vx: V.x, vy: V.y, t0: performance.now(), animT: 0, n: 0, i: Math.round(V.y) * MAP_W + Math.round(V.x) }; return true; }
function cvnTick(now) { const g = G.cvnColhe, me = G.me; if (!g || !me) return;
  if (me.walking || me.downed || !cvnDentro() || Math.hypot(me.x - g.x, me.y - g.y) > 0.3) { G.cvnColhe = null; return; }
  G.faceLock = { x: g.vx, y: g.vy, until: now + 400 };
  if (now > g.animT) { g.animT = now + 760; Net.send({ t: 'gathering', tool: 'sickle', i: g.i }); }
  if (now - g.t0 >= COLETA.ms) { Net.send({ t: 'caverna', a: 'colhe' }); g.t0 = now; if (++g.n >= 6) G.cvnColhe = null; } }
if (typeof Nae !== 'undefined') Nae.depois(() => {
  if (typeof hdF === 'function') Nae.gancho('hdF', 'caverna.f', function (next) { try { if (cvnF()) return true; } catch (e) { } return next(); }, 566);
  if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'caverna.tick', function (next, now) { const r = next(now); try { cvnTick(now); } catch (e) { } return r; }, 101);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'caverna.msgs', function (next, from, m) {
    if (m && m.t === 'caverna') { const p = S.players && S.players[from]; try { if (p && m.a === 'colhe') cvnColhe(p); if (p && m.a === 'bau') cvnBau(p); } catch (e) { } return; }
    return next(from, m);
  }, 39612);
  if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'caverna.para', function (next, m) { if (m && m.t === 'gstop') G.cvnColhe = null; return next(m); }, 101);
  if (typeof TRADE !== 'undefined') for (const k of ['st_apoth', 'st_witch']) { const s = TRADE[k]; if (s && s.buys && !s.buys.includes('cogumelo')) s.buys.push('cogumelo'); }
});
/* servidor: colher cogumelo (a moita dá 2 por dia) e abrir o baú (uma vez por personagem) */
function cvnColhe(p) { const now = now_(), stop = t => { if (t) tell(p, t); Net.toOne(p.id, { t: 'gstop' }); };
  if (!p || p.downed || p.bound || (p.fl || 0) !== -1) return stop(); const V = cvnPerto('ccogu', p.x, p.y, p.fb, 1.6); if (!V) return stop();
  if (now < (p.gatherT || 0) - 150) return; p.taskT = now;
  if (!((p.inv || {}).sickle > 0)) return stop('Você precisa de foice (Empório do Borin).');
  const k = V.f.i + ',' + V.f.j, dia = typeof minaDia === 'function' ? minaDia() : 0; S.cavCogu = S.cavCogu || {}; let R = S.cavCogu[k]; if (!R || R.d !== dia) R = S.cavCogu[k] = { d: dia, n: 0 };
  if (R.n >= CVN.cogu) return stop('Esta moita já foi colhida hoje. Amanhã nascem mais.');
  if (!p.inv.cogumelo && Object.keys(p.inv).length >= invCapOf(p)) return stop('Sua mochila está cheia.');
  if ((p.cst ?? 0) < COLETA.cst) return stop('Cansado demais: descanse um pouco antes de continuar.');
  p.cst -= COLETA.cst; p.cstT = now + COLETA.ms - 600; p.gatherT = now + COLETA.ms;
  if (Math.random() > 0.6) { sendStat(p); return; }
  R.n++; p.inv.cogumelo = (p.inv.cogumelo || 0) + 1; tell(p, '🍄 Cogumelo-lume (' + (CVN.cogu - R.n) + ' ainda nesta moita hoje)'); sendStat(p); if (R.n >= CVN.cogu) stop(); }
function cvnBau(p) { if (!p || p.downed || (p.fl || 0) !== -1 || !cvnPerto('cbau', p.x, p.y, p.fb, 1.9)) return false;
  p.feats = p.feats || {}; if (p.feats.cvnBau) { tell(p, 'O baú do aventureiro está vazio: você já levou o que havia.'); return false; }
  if (Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return false; }
  const ouro = CVN.bauOuro[0] + Math.floor(Math.random() * (CVN.bauOuro[1] - CVN.bauOuro[0] + 1)), it = CVN.bauItens[Math.floor(Math.random() * CVN.bauItens.length)];
  p.feats.cvnBau = 1; p.gold = (p.gold || 0) + ouro; p.inv[it] = (p.inv[it] || 0) + 1;
  tell(p, '📦 No baú do aventureiro: ' + ouro + ' de ouro e ' + ((LOOT[it] && LOOT[it].name) || it) + '. Um bilhete diz: "Se achou isto, eu não voltei. Fique com tudo."'); sendStat(p); return true; }
