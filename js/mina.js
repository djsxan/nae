/* ============================================================
   MINA DE PRATA POR DENTRO (v1.311.0) — planta aprovada em 12/12 (lugares altos, último: minas e cavernas).
   · A boca de pedra da Mina de Prata Abandonada (452,110) vira entrada: quem anda até a frente dela desce pela rampa.
     É um prédio só de subsolo, como a gruta da Mãe Candeia: nada muda na rocha de fora.
   · Dentro: rampa com lanterna, galeria com trilhos e escoras, vagonete, veios de minério (laranja) e de cristal (azul,
     brilham no escuro), canto do capataz (mesa com mapa, baú, barril), a câmara que desabou onde as aranhas fizeram ninho
     (entulho, casulos, teias) e o poço que encheu de água.
   · Escuro de verdade: sem tocha só se enxerga perto (a luz de sempre em volta do personagem); com a tocha na mão
     secundária, vê-se a galeria. O cristal brilha sozinho.
   · Minerar: F perto de um veio, com picareta, e o personagem golpeia como numa pedra. O veio de minério dá Minério
     (às vezes Gema Bruta); o de cristal dá Gema Bruta. Cada veio esgota no dia (4 de minério, 2 de cristal) e volta
     no dia seguinte do jogo.
   · As aranhas e a rainha continuam do lado de fora, na boca (monstros só existem no térreo).
   ============================================================ */
const MINA = { veio: [4, 2], raroMinerio: 0.08, prata: 0.3 /* v1.420: parte do minério dos veios é de prata (js/lobis.js) */, perto: 1.7 };
const MINA_PLANTA = [
  'RRRRRRRRRRRRRRRR',
  'RRvv.tRRRRkxxkRR',
  'Rv....E...t.xxRR',
  'R..==========.cR',
  'R..=..RRRR..=..R',
  'RMM...RRRR..=~~R',
  'RMM...RRRR..=~~R',
  'RRR.========V~~R',
  'RRv.=.ERRRR...vR',
  'Rc..=..RRRRR...<',
  'Rt..=V..........',
  'RRRRRRRRRRRRRRRR'];
function minaBi() { if (MINA.bi == null || (MINA.bi >= 0 && (!BUILDINGS[MINA.bi] || BUILDINGS[MINA.bi].hdSub !== 'mina'))) MINA.bi = typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b && b.hdSub === 'mina') : -1; return MINA.bi; }
function minaDentro() { const me = typeof G !== 'undefined' ? G.me : null; return !!me && (me.fl || 0) === -1 && me.fb === minaBi() && minaBi() >= 0; }
/* a planta: R rocha, v veio de minério, c veio de cristal, x entulho, k casulo, t teia, E escora, = trilho, V vagonete, ~ poço, M capataz, < rampa */
function minaPlanta(b, F, put, w, h) {
  for (const f of F) if (f.t === 'ladder') f.t = 'grampa';   /* a escada do porão vira a rampa de terra com corda e lanterna */
  const M = MINA_PLANTA, at = (i, j) => (M[j] || '')[i] || 'R', trilho = c => c === '=' || c === 'V';
  const liga = (i, j) => (trilho(at(i, j - 1)) ? 1 : 0) | (trilho(at(i + 1, j)) ? 2 : 0) | (trilho(at(i, j + 1)) ? 4 : 0) | (trilho(at(i - 1, j)) ? 8 : 0);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (at(i, j) === 'R') put('grocha', i, j, { c: j === h - 1 ? 0 : (i === 0 || j === 0 || j === 1) ? 2 : 1 });   /* a rocha toda primeiro: o jogo tira o móvel que isolaria um pedaço de chão, e a rocha ainda não posta contava como chão */
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = at(i, j);
    if (c === 'R') continue;
    else if (c === 'v' || c === 'c') put('mveio', i, j, { c: c === 'c' ? 1 : 0 });
    else if (c === 'x') put('mentulho', i, j);
    else if (c === 'k') put('mcasulo', i, j);
    else if (c === 't') put('mteia', i, j, { block: false, c: (i + j) % 2 });
    else if (c === 'E') put('mescora', i, j, { v: at(i - 1, j) === 'R' || at(i + 1, j) === 'R' ? 1 : 0 });
    else if (c === '=') put('mtrilho', i, j, { block: false, c: liga(i, j) });
    else if (c === 'V') put('mvagao', i, j, { c: liga(i, j) }); }
  put('mcapataz', 1, 5, { w: 2 }); put('chest', 1, 6); put('barrel', 2, 6);   /* canto do capataz */
  put('gpoca', 13, 5, { w: 2, h: 3 });   /* o poço que encheu de água */
  return { F, npc: null }; }

/* ---------------- CLIENTE: os móveis da mina ---------------- */
const MINA_M = {
  /* trilho: dormentes de madeira e dois trilhos de ferro, do meio da casa até cada lado ligado (c: 1 norte, 2 leste, 4 sul, 8 oeste) */
  mtrilho(g, f) { const wd = smat('oldplank', '#4a3422', { bump: 1.2 }), fe = smat(null, '#4a4440', { metal: 0.75, rough: 0.45 }), c = f.c || 10;
    const lados = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter(([b]) => c & b);
    for (const [, dx, dz] of lados) { const hz = dx !== 0;
      for (let k = 0; k < 2; k++) { const t = 0.12 + k * 0.25; g.add(wbox(hz ? 0.08 : 0.62, 0.035, hz ? 0.62 : 0.08, dx * t, GY + 0.018, dz * t, wd)); }
      for (const s of [-0.2, 0.2]) g.add(wbox(hz ? 0.52 : 0.035, 0.04, hz ? 0.035 : 0.52, dx * 0.25 + (hz ? 0 : s), GY + 0.055, dz * 0.25 + (hz ? s : 0), fe)); }
    g.add(wbox(0.62, 0.035, 0.08, 0, GY + 0.018, 0, wd)); },
  /* vagonete: caixa de tábuas com cantoneiras de ferro, quatro rodas e minério por cima, em cima do trilho */
  mvagao(g, f) { MINA_M.mtrilho(g, f); const wd = smat('oldplank', '#6a4a2c', { bump: 1.1 }), fe = smat(null, '#3a3634', { metal: 0.8, rough: 0.4 }), hz = !((f.c || 0) & 5) || ((f.c || 0) & 10);
    const L = 0.66, W = 0.46, gg = grp(); gg.rotation.y = hz ? 0 : Math.PI / 2; g.add(gg);
    gg.add(wbox(L, 0.36, W, 0, GY + 0.36, 0, wd)); gg.add(wbox(L - 0.08, 0.02, W - 0.08, 0, GY + 0.54, 0, smat(null, '#1a1612')));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { gg.add(wbox(0.04, 0.38, 0.04, sx * (L / 2 - 0.01), GY + 0.36, sz * (W / 2 - 0.01), fe)); gg.add(mk(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12).rotateX(Math.PI / 2).translate(sx * 0.2, GY + 0.12, sz * 0.21), fe)); }
    for (let k = 0; k < 7; k++) { const p = mk(grutaPedra(0.07 + grutaRnd(f.i, k, 2) * 0.05, k + f.i, 0.6), smat('caverna', k % 3 ? '#6a625a' : '#a8743a', { bump: 1.3 })); p.position.set((grutaRnd(k, f.j, 3) - 0.5) * 0.42, GY + 0.58, (grutaRnd(f.j, k, 4) - 0.5) * 0.26); gg.add(p); } },
  /* escora: dois esteios e uma viga por cima, segurando o teto; v = 1 encostada numa parede (gira) */
  mescora(g, f) { const wd = smat('bark', '#5a3a22', { bump: 1.3 }), wd2 = smat('oldplank', '#6a4a2c', { bump: 1.1 });
    for (const s of [-0.38, 0.38]) g.add(mk(new THREE.CylinderGeometry(0.07, 0.085, 1.7, 7).translate(s, GY + 0.85, 0), wd));
    g.add(wbox(1.0, 0.14, 0.18, 0, GY + 1.72, 0, wd2)); for (const s of [-1, 1]) g.add(wbox(0.3, 0.07, 0.07, s * 0.24, GY + 1.55, 0, wd2).rotateZ(s * 0.7)); },
  /* veio: rocha com faixas de metal (c 0, laranja e prata) ou cristais azuis que brilham (c 1) */
  mveio(g, f) { const r = mk(grutaPedra(0.48, f.i * 17 + f.j, 0.4), grutaRochaM(f.i + f.j)); r.scale.set(1.15, 1.9, 1.0); r.position.set(0, GY + 0.75, -0.05); g.add(r);
    if (!f.c) { for (let k = 0; k < 9; k++) { const a = grutaRnd(f.i, k, 1) * 3 - 1.5, y = 0.3 + grutaRnd(k, f.j, 2) * 1.1, m = mk(grutaPedra(0.06 + grutaRnd(k, 3, f.i) * 0.05, k, 0.7), smat(null, k % 3 ? '#c07a2a' : '#c8ccd2', { metal: 0.85, rough: 0.35 })); m.position.set(Math.sin(a) * 0.5, GY + y, Math.cos(a) * 0.42); g.add(m); }
      for (let k = 0; k < 3; k++) { const p = mk(grutaPedra(0.09, k + 40, 0.6), smat('caverna', '#8a6a44', { bump: 1.4 })); p.position.set((k - 1) * 0.25, GY + 0.05, 0.42); g.add(p); } }
    else { const cr = grutaBrilho('#6ae0f0', 0.85), mio = grutaBrilho('#d8fcff', 0.9);
      for (let k = 0; k < 7; k++) { const a = (k / 7) * 3 - 1.5, hh = 0.25 + grutaRnd(k, f.i, 5) * 0.3, y = 0.3 + grutaRnd(f.j, k, 6) * 0.9, m = mk(new THREE.ConeGeometry(0.06, hh, 6).translate(0, hh / 2, 0), cr, false); m.position.set(Math.sin(a) * 0.5, GY + y, Math.cos(a) * 0.44); m.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); g.add(m); if (k % 2) { const n = mk(new THREE.ConeGeometry(0.025, hh * 0.7, 5).translate(0, hh * 0.35, 0), mio, false); n.position.copy(m.position); n.rotation.copy(m.rotation); g.add(n); } }
      VL3.light(g, '#5ad8f0', 1.1, 2.6, 0, 0.9, 0.4); } },
  /* entulho: pedras caídas do teto e uma viga quebrada */
  mentulho(g, f) { for (let k = 0; k < 5; k++) { const p = mk(grutaPedra(0.16 + grutaRnd(f.i, k, 7) * 0.16, f.i * 9 + k, 0.55), grutaRochaM(k + f.j)); p.position.set((grutaRnd(k, f.i, 8) - 0.5) * 0.6, GY + 0.12 + k * 0.08, (grutaRnd(f.j, k, 9) - 0.5) * 0.6); g.add(p); }
    if ((f.i + f.j) % 2) { const v = wbox(0.12, 0.12, 1.0, 0, GY + 0.35, 0, smat('bark', '#4a3020', { bump: 1.3 })); v.rotation.set(0.5, 0.6, 0.3); g.add(v); } },
  /* casulo: o ninho das aranhas, embrulhos de seda pendurados e ovos no chão */
  mcasulo(g, f) { const seda = smat('cloth', '#e8e4d8', { bump: 0.6 }), ovo = smat(null, '#d8d4b8', { rough: 0.5 });
    MINA_M.mentulho(g, f);
    for (let k = 0; k < 2; k++) { const c = mk(new THREE.CapsuleGeometry(0.16, 0.42, 6, 10), seda); c.position.set((k - 0.5) * 0.42, GY + 0.75 + k * 0.15, -0.1); c.rotation.z = (k - 0.5) * 0.3; g.add(c); g.add(mk(new THREE.CylinderGeometry(0.006, 0.006, 0.9, 3).translate((k - 0.5) * 0.42, GY + 1.5, -0.1), seda)); }
    for (let k = 0; k < 6; k++) g.add(mk(new THREE.SphereGeometry(0.07, 8, 6).scale(1, 1.2, 1).translate((grutaRnd(k, f.i, 11) - 0.5) * 0.5, GY + 0.08, 0.25 + (grutaRnd(f.j, k, 12) - 0.5) * 0.2), ovo)); },
  /* teia: fios de seda num canto (radiais e espiral); c = 1 do outro lado */
  mteia(g, f) { const fio = new THREE.MeshBasicMaterial({ color: '#e8e8e0', transparent: true, opacity: 0.55, depthWrite: false }), s = f.c ? -1 : 1, cx = s * 0.42, cy = GY + 1.25, R = 0.55;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + k / 6 * Math.PI * 0.5 * (s < 0 ? -1 : 1) + (s < 0 ? Math.PI : 0), m = mk(new THREE.CylinderGeometry(0.004, 0.004, R, 3).rotateZ(Math.PI / 2).translate(R / 2, 0, 0), fio, false); m.rotation.z = a + Math.PI; m.position.set(cx, cy, -0.42); g.add(m); }
    for (let k = 1; k <= 4; k++) { const m = mk(new THREE.TorusGeometry(R * k / 4.6, 0.003, 3, 14, Math.PI / 2), fio, false); m.position.set(cx, cy, -0.42); m.rotation.z = s > 0 ? Math.PI : -Math.PI / 2; g.add(m); } },
  /* canto do capataz: mesa de tábuas com o mapa das galerias, lampião apagado, picareta encostada e um banquinho */
  mcapataz(g, f) { const L = f.w || 2, wd = smat('oldplank', '#6a4a2c', { bump: 1.1 }), fe = smat(null, '#3a3634', { metal: 0.7, rough: 0.5 });
    g.add(wbox(L * 0.82, 0.06, 0.7, 0, 0.74, 0, wd)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(wbox(0.06, 0.72, 0.06, sx * L * 0.36, 0.37, sz * 0.28, wd));
    g.add(wbox(0.7, 0.005, 0.5, -0.15, 0.775, 0, smat(null, '#d8c8a0', { rough: 0.9 }))); for (let k = 0; k < 4; k++) g.add(wbox(0.5 - k * 0.08, 0.004, 0.012, -0.15, 0.779, -0.15 + k * 0.1, smat(null, '#6a4a2a')));
    g.add(mk(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 8).translate(L * 0.3, 0.88, -0.12), fe)); g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).translate(L * 0.3, 0.88, -0.12), smat(null, '#c8b890', { rough: 0.2, metal: 0.2 })));
    const pk = grp(); pk.add(wbox(0.035, 0.9, 0.035, 0, 0.45, 0, smat('wood', '#6a4a2a'))); pk.add(mk(new THREE.TorusGeometry(0.2, 0.025, 4, 10, Math.PI * 0.7).rotateZ(Math.PI * 0.15).translate(0, 0.86, 0), fe)); pk.position.set(L * 0.42, 0, 0.4); pk.rotation.z = 0.25; g.add(pk); }
};
if (typeof Nae !== 'undefined' && typeof furnX === 'function') Nae.gancho('furnX', 'mina.moveis', function (next, g, f, C) { const B = MINA_M[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 7610);
/* chão de cascalho escuro e paredes de rocha */
if (typeof Nae !== 'undefined' && typeof intMat === 'function') Nae.gancho('intMat', 'mina.material', function (next, b, fl, k) { if (b && b.hdSub === 'mina') return k === 'floor' ? smat('terra', '#4a4238', { bump: 1.6 }) : k === 'wall' ? smat('caverna', '#3e3a34', { bump: 1.2 }) : next(b, fl, k); return next(b, fl, k); }, 7610);

/* ---------------- CLIENTE: o escuro da mina ----------------
   Sem o dia lá embaixo. Ficam só: a claridade da boca durante o dia, a lanterna da rampa, os veios de cristal e a luz
   de quem carrega tocha (pecas5.js). A luz fraca de sempre em volta do personagem continua (≈2 casas). */
const MINA_LUZ = { mveio1: [1.8, '90,215,240', 40, 0, 0.75], grampa: [2.2, '255,200,120', 30, 1, 0.55] };
function minaLuzes() { const bi = minaBi(), b = BUILDINGS[bi], V = G.view; if (!b || !V) return []; const out = [], dz = (bldDims(b).H / floorsOf(b)) * HV; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } if (!L) return out;
  for (const f of L.F) { const S0 = MINA_LUZ[f.t === 'mveio' ? (f.c ? 'mveio1' : '') : f.t]; if (!S0) continue; const [x, y] = localToWorld(b, f.i + (f.w || 1) / 2, f.j + (f.h || 1) / 2), p = iso(x, y);
    out.push({ x: p.sx + V.ox, y: p.sy + V.oy - S0[2] + dz, r: S0[0] * 30, rt: S0[0], c: S0[1], a: S0[4], flick: S0[3] }); }
  const h = typeof grutaHora === 'function' ? grutaHora() : 12; if (h >= 6 && h < 19) { const s = stairWorld(b, -1), p = iso(s.L[0], s.L[1]); out.push({ x: p.sx + V.ox, y: p.sy + V.oy - 30 + dz, r: 80, rt: 2.6, c: '190,205,225', a: 0.45 }); }
  return out; }
if (typeof Nae !== 'undefined') Nae.depois(() => {
  if (typeof vlDayFix === 'function') Nae.gancho('vlDayFix', 'mina.escura', function (next, day) { const d = next(day); try { if (d && minaDentro()) return Object.assign({}, d, { dark: Math.max(0.97, d.dark || 0), night: true, breu: 1 }); } catch (e) { } return d; }, 7630);
  if (typeof luzMapDraw === 'function') Nae.gancho('luzMapDraw', 'mina.luzes', function (next, ctx, vw, vh, day, now) { try { if (minaDentro()) G.lights = (G.lights || []).filter(l => !l.room && !l._int).concat(minaLuzes()); } catch (e) { } return next(ctx, vw, vh, day, now); }, 7630);   /* fica a tocha de quem tem; sai a luz do cômodo */
  if (typeof luzInside === 'function') Nae.gancho('luzInside', 'mina.semluz', function (next, b, ox, oy, day) { if (b && b.hdSub === 'mina') { const n = G.lights ? G.lights.length : 0, r = next(b, ox, oy, day); if (G.lights) for (let k = n; k < G.lights.length; k++) G.lights[k]._int = 1; return r; } return next(b, ox, oy, day); }, 7630);   /* marca as luzes que o cômodo acende (velas da mesa e baú não iluminam a mina) */
});

/* ---------------- CLIENTE: minerar com F ---------------- */
function minaVeioPerto(x, y, fb) { const bi = minaBi(), b = BUILDINGS[bi]; if (!b || fb !== bi) return null; let L = null; try { L = interiorLayout(b, -1); } catch (e) { } if (!L) return null; let best = null, bd = MINA.perto;
  for (const f of L.F) { if (f.t !== 'mveio') continue; const [vx, vy] = localToWorld(b, f.i + 0.5, f.j + 0.5), d = Math.hypot(vx - x, vy - y); if (d < bd) { bd = d; best = { f, x: vx, y: vy }; } } return best; }
function minaF() { const me = G.me; if (!minaDentro() || me.downed) return false; const V = minaVeioPerto(me.x, me.y, me.fb); if (!V) return false;
  if (G.minaCava) { G.minaCava = null; return true; }
  if (!((me.inv || {}).pickaxe > 0)) { if (typeof toast === 'function') toast('Precisa de picareta para tirar minério do veio (Empório)'); return true; }
  me.dir = dirFromVec(V.x - me.x, V.y - me.y, me.dir); G.minaCava = { x: me.x, y: me.y, vx: V.x, vy: V.y, t0: performance.now(), animT: 0, n: 0, i: Math.round(V.y) * MAP_W + Math.round(V.x) }; return true; }
function minaTick(now) { const g = G.minaCava, me = G.me; if (!g || !me) return;
  if (me.walking || me.downed || !minaDentro() || Math.hypot(me.x - g.x, me.y - g.y) > 0.3) { G.minaCava = null; return; }
  G.faceLock = { x: g.vx, y: g.vy, until: now + 400 };
  if (now > g.animT) { g.animT = now + 760; Net.send({ t: 'gathering', tool: 'pickaxe', i: g.i }); }
  if (now - g.t0 >= COLETA.ms) { Net.send({ t: 'mina', a: 'cava' }); g.t0 = now; if (++g.n >= 12) G.minaCava = null; } }
if (typeof Nae !== 'undefined') Nae.depois(() => {
  if (typeof hdF === 'function') Nae.gancho('hdF', 'mina.cava', function (next) { try { if (minaF()) return true; } catch (e) { } return next(); }, 565);
  if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'mina.tick', function (next, now) { const r = next(now); try { minaTick(now); } catch (e) { } return r; }, 100);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'mina.msgs', function (next, from, m) {
    if (m && m.t === 'mina') { const p = S.players && S.players[from]; try { if (p && m.a === 'cava') minaCava(p); } catch (e) { } return; }
    return next(from, m);
  }, 39610);
  if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'mina.para', function (next, m) { if (m && m.t === 'gstop') G.minaCava = null; return next(m); }, 100);
});
/* servidor: um golpe no veio; o veio esgota no dia */
function minaDia() { try { return Math.floor(gameNow() / ESTATE_DAY_MS); } catch (e) { return Math.floor(Date.now() / 86400000); } }
function minaCava(p) { const now = now_(), stop = t => { if (t) tell(p, t); Net.toOne(p.id, { t: 'gstop' }); };
  if (!p || p.downed || p.bound || (p.fl || 0) !== -1) return stop(); const V = minaVeioPerto(p.x, p.y, p.fb); if (!V) return stop();
  if (now < (p.gatherT || 0) - 150) return; p.taskT = now;
  if (!((p.inv || {}).pickaxe > 0)) return stop('Você precisa de picareta (Empório do Borin).');
  const k = V.f.i + ',' + V.f.j, dia = minaDia(); S.minaVeio = S.minaVeio || {}; let R = S.minaVeio[k]; if (!R || R.d !== dia) R = S.minaVeio[k] = { d: dia, n: 0 };
  if (R.n >= MINA.veio[V.f.c ? 1 : 0]) return stop(V.f.c ? 'O cristal deste veio já foi tirado hoje. Amanhã aparece mais.' : 'Este veio já foi raspado hoje. Amanhã dá para tirar mais.');
  const item = V.f.c || Math.random() < MINA.raroMinerio ? 'gem' : Math.random() < MINA.prata ? 'prata' : 'ore';
  if (!p.inv[item] && Object.keys(p.inv).length >= invCapOf(p)) return stop('Sua mochila está cheia.');
  if ((p.cst ?? 0) < COLETA.cst) return stop('Cansado demais: descanse um pouco antes de continuar.');
  p.cst -= COLETA.cst; p.cstT = now + COLETA.ms - 600; p.food = Math.max(0, (p.food ?? 100) - COLETA.fome); p.gatherT = now + COLETA.ms;
  if (Math.random() > (COLETA.rende.pickaxe ?? 0.22) * 1.6) { sendStat(p); return; }   /* o veio rende mais que pedra solta */
  R.n++; p.inv[item] = (p.inv[item] || 0) + 1; if (typeof profGain === 'function') profGain(p, 'minerador', 1);
  tell(p, item === 'gem' ? '◈ Gema Bruta! (' + (MINA.veio[V.f.c ? 1 : 0] - R.n) + ' ainda neste veio hoje)' : (item === 'prata' ? '🥈 Minério de Prata (' : '🪨 Minério (') + (MINA.veio[0] - R.n) + ' ainda neste veio hoje)');
  sendStat(p); if (R.n >= MINA.veio[V.f.c ? 1 : 0]) stop(); }
