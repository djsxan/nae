// ============================================================
//  TERMAS 3 (30/11): revisão das Termas de Aurora.
//  · Piscinas: sai "sentar no banco" (são fundas); boiar em todas; nadar sozinho na quente e na do pátio (volta suave pela
//    borda, o próprio cliente move o herói); mergulhar; sentar na beira continua.
//  · NPCs na água: nobres e banhistas do povo se espalham pelas três piscinas e alternam ficar de pé, sentar na beira,
//    boiar, nadar e mergulhar. Os banhistas do povo (até 4, das 9h às 20h) entram pelo vestiário, ficam um tempo e vão embora.
//  · Clientes de roupa de banho no prédio inteiro, não só dentro da água.
// ============================================================
const TH3 = { slotMin: 40000, slotMax: 80000, diveMs: 6500, swimV: 0.75, visMax: 4, visH: [9, 20], visStay: [180000, 360000], walkV: 1.6 };
const th3Pool = k => THERMAE.pools.find(q => q.k === k);
function th3Loop(q) { const e = q.k === 'hot' ? 0.75 : 0.6, a = q.u0 + e, b = q.u1 - e, c = q.v0 + e, d = q.v1 - e; return { a, b, c, d, L: 2 * ((b - a) + (d - c)) }; }
function th3LoopAt(q, s) { const R = th3Loop(q); s = ((s % R.L) + R.L) % R.L; const W = R.b - R.a, H = R.d - R.c;   /* volta pela borda, no sentido horário: [u, v, du, dv] */
  if (s < W) return [R.a + s, R.c, 1, 0]; s -= W; if (s < H) return [R.b, R.c + s, 0, 1]; s -= H; if (s < W) return [R.b - s, R.d, -1, 0]; s -= W; return [R.a, R.d - s, 0, -1]; }
const th3H = s => String(s).split('').reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

// ---------------- SERVIDOR ----------------
/* o que cada NPC faz na água: uma piscina por dia e uma atividade que troca a cada 40–80 s */
function th3Pick(q) { const L = q.k === 'cold' ? ['stand', 'edge', 'float', 'dive', 'stand'] : ['stand', 'edge', 'float', 'swim', 'dive', 'float', 'swim', 'edge']; return L[Math.floor(Math.random() * L.length)]; }
function th3State(n) { const R = S.th3 || (S.th3 = {}), now = now_(); let st = R[n.id];
  if (!st || st.day !== estDay()) { const ks = ['hot', 'sky', 'cold'], pref = n.th3Pool || ks[th3H(n.id + ':' + estDay()) % 3]; st = R[n.id] = { day: estDay(), pool: pref, mode: 'stand', t0: now, until: now + 12000 + Math.random() * 15000, spot: Math.random(), s: 0, arr: false }; th3Free(n, st); }
  if (now >= st.until) { const q = th3Pool(st.pool); st.mode = th3Pick(q); st.t0 = now; st.until = now + (st.mode === 'dive' ? TH3.diveMs : TH3.slotMin + Math.random() * (TH3.slotMax - TH3.slotMin)); st.s = Math.random() * th3Loop(q).L; st.arr = false; th3Free(n, st); }
  return st; }
/* escolhe o lugar mais longe dos outros banhistas da mesma piscina (para ninguém ficar um em cima do outro) */
function th3Free(n, st) { let best = Math.random(), bd = -1; for (let k = 0; k < 8; k++) { const sp = Math.random(); st.spot = sp; const [u, v] = th3Spot(n, st); let md = 9; for (const id in S.th3) { const o = S.th3[id]; if (id === n.id || o.pool !== st.pool || o.mode === 'swim' || !S.npcs[id] || o.u == null) continue; md = Math.min(md, Math.hypot(o.u - u, o.v - v)); } if (md > bd) { bd = md; best = sp; } if (md > 1.6) break; } st.spot = best; const [u, v] = th3Spot(n, st); st.u = u; st.v = v; }
/* onde ficar (em casas locais do prédio) para a atividade atual */
function th3Spot(n, st) { const q = th3Pool(st.pool), now = now_();
  if (st.mode === 'swim') return th3LoopAt(q, st.s + (st.arr ? (now - st.arrT) / 1000 * TH3.swimV : 0));
  if (st.mode === 'edge') { const side = Math.floor(st.spot * 4), t = (th3H(n.id) % 100) / 100, i = 0.18; const u = q.u0 + 0.5 + t * (q.u1 - q.u0 - 1), v = q.v0 + 0.5 + t * (q.v1 - q.v0 - 1);
    return side === 0 ? [u, q.v0 + i, 0, 1] : side === 1 ? [u, q.v1 - i, 0, -1] : side === 2 ? [q.u0 + i, v, 1, 0] : [q.u1 - i, v, -1, 0]; }   /* de costas para a borda, olhando a água */
  const h = th3H(n.id), W = q.u1 - q.u0 - 1.2, H = q.v1 - q.v0 - 1.2;
  return [q.u0 + 0.6 + ((h % 97) / 97 * 0.55 + st.spot * 0.45) * W, q.v0 + 0.6 + (((h >> 8) % 89) / 89 * 0.55 + (1 - st.spot) * 0.45) * H, 0, 0]; }
/* nobres: o posto da casa (thermae) passa a ser o lugar da atividade, em qualquer das três piscinas */
if (typeof thNoblePost === 'function' && typeof S !== 'undefined') Nae.gancho('thNoblePost', 'termas3.posto', function (next, n) { const P = next(n); if (!P) return P;
  try { const b = BUILDINGS[thermaeBi()], st = th3State(n), [u, v] = th3Spot(n, st), [x, y] = localToWorld(b, u, v); return Object.assign({}, P, { x, y }); } catch (e) { return P; } }, 8550);
/* banhistas do povo */
const TH3_NAMES = { m: ['Caio', 'Tibério', 'Otávio', 'Lúcio', 'Marcos', 'Fábio', 'Sérgio', 'Rufino'], f: ['Lívia', 'Júlia', 'Cornélia', 'Aurélia', 'Flávia', 'Valéria', 'Cláudia', 'Otávia'] };
function th3VisSpawn(now) { const b = BUILDINGS[thermaeBi()]; if (!b) return; const n0 = Object.values(S.npcs).filter(n => n.th3v).length; if (n0 >= TH3.visMax) return;
  const fem = Math.random() < 0.5, k = 1 + Math.floor(Math.random() * 3), nm = TH3_NAMES[fem ? 'f' : 'm'][Math.floor(Math.random() * 8)], id = 'thv' + (S.th3N = (S.th3N || 0) + 1), [x, y] = localToWorld(b, THERMAE.keeper[0] - 1.5, THERMAE.keeper[1] - 1.2);
  const n = { id, kind: 'thv_' + (fem ? 'f' : 'm') + k, name: nm + ', banhista', transient: true, court: 'praz', th3v: 1, x, y, z: 0, fl: 0, fb: -1, hp: 200, maxHp: 200, downed: null, dead: false, dir: 0, th3Pool: ['hot', 'sky', 'cold', 'sky', 'hot'][Math.floor(Math.random() * 5)], th3Until: now + TH3.visStay[0] + Math.random() * (TH3.visStay[1] - TH3.visStay[0]), th3Ph: 'in' };
  S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); const st = th3State(n), [u, v] = th3Spot(n, st); th3Go(n, u, v); }
function th3Go(n, u1, v1) { const b = BUILDINGS[thermaeBi()], [u0, v0] = worldToLocal(b, n.x, n.y), Q = typeof thermaePoolAt === 'function' && thermaePoolAt(n.x, n.y);
  n.th3Go = { pts: (Q ? [[u1, v1]] : thRoute(u0, v0, u1, v1)).map(([u, v]) => localToWorld(b, u, v)), i: 0 }; }
function th3Move(n, dt) { const G0 = n.th3Go; if (!G0) return true; const [tx, ty] = G0.pts[G0.i], d = dist(n.x, n.y, tx, ty), st = TH3.walkV * dt * (thermaePoolAt(n.x, n.y) ? 0.6 : 1);
  if (d <= st + 0.02) { n.x = tx; n.y = ty; if (++G0.i >= G0.pts.length) { n.th3Go = null; n.walk = false; return true; } } else { n.x += (tx - n.x) / d * st; n.y += (ty - n.y) / d * st; n.dir = dirFromVecS(tx - n.x, ty - n.y); n.walk = true; } return false; }
/* tique: banhistas andando, nadando e saindo; nobres nadando; quem está em que atividade vai para os jogadores do prédio */
function th3Tick(now) { const bi = thermaeBi(), b = BUILDINGS[bi]; if (!b) return; const dt = Math.min(0.5, (now - (S.th3T || now)) / 1000); S.th3T = now; const h = empHour();
  if (h >= TH3.visH[0] && h < TH3.visH[1] && now >= (S.th3Next || 0)) { S.th3Next = now + 20000 + Math.random() * 25000; if (Math.random() < 0.7) th3VisSpawn(now); }
  const L = [];
  for (const n of Object.values(S.npcs)) { if (n.dead || n.downed) continue; const vis = !!n.th3v, nob = !vis && n.court === 'house' && typeof thVisiting === 'function' && (n.hrole === 'lord' || n.hrole === 'heir') && thVisiting(n.house);
    if (!vis && !nob) continue;
    if (vis) { if (n.th3Ph === 'out') { if (th3Move(n, dt)) visGone(n); continue; }
      if (now >= n.th3Until || h >= TH3.visH[1] + 1) { n.th3Ph = 'out'; n.th3Go = null; th3Go(n, THERMAE.keeper[0] - 1.5, THERMAE.keeper[1] - 1.2); continue; } }
    if (!thermaePoolAt(n.x, n.y) && !(vis && n.th3Go)) { if (vis && !n.th3Go) { const st = th3State(n), [u, v] = th3Spot(n, st); th3Go(n, u, v); } continue; }
    const st = th3State(n), [u, v, du, dv] = th3Spot(n, st), [px, py] = localToWorld(b, u, v);
    if (vis && n.th3Go) { if (!th3Move(n, dt)) { L.push([n.id, 'stand', 0]); continue; } }
    if (!st.arr) { if (dist(n.x, n.y, px, py) < 0.4) { st.arr = true; st.arrT = now; } else { if (vis) th3Go(n, u, v); L.push([n.id, 'stand', 0]); continue; } }
    if (st.mode === 'swim') { n.x = px; n.y = py; n.dir = dirFromVecS(du, dv); n.walk = false; }
    else if (st.mode === 'edge' && (du || dv)) n.dir = dirFromVecS(du, dv);
    L.push([n.id, st.mode, Math.round(now - st.t0)]); }
  if (now - (S.th3Snd || 0) > 1000) { S.th3Snd = now; for (const p of Object.values(S.players)) if (!(p.fl || 0) && WORLD.bld[tileAt(p.x, p.y)] === bi) Net.toOne(p.id, { t: 'thn', L }); } }
if (typeof prazTick === 'function' && typeof S !== 'undefined') Nae.gancho('prazTick', 'termas3.tique', function (next, now) { next(now); try { if (S.estate && thermaeBi() >= 0) th3Tick(now); } catch (e) { console.warn('termas3', e); } }, 8550);
/* jogador: boiar em qualquer piscina, nadar (quente e pátio), mergulhar; o banco saiu */
if (typeof thAct === 'function' && typeof S !== 'undefined') Nae.gancho('thAct', 'termas3.acoes', function (next, p, m) {
  const a = m && m.a; if (!['float', 'swim', 'dive', 'sit'].includes(a)) return next(p, m);
  const P = (p.fl || 0) === 0 && !p.downed ? thermaePoolAt(p.x, p.y) : null; if (!P) return; if (!thPass(p)) { tell(p, 'Pague a entrada com a Lívia primeiro.'); return; }
  if (a === 'sit') { tell(p, 'As piscinas são fundas e não têm banco: boie, nade ou sente na beira.'); return; }
  if (a === 'swim' && P.k === 'cold') { tell(p, 'O tanque frio é pequeno para nadar. Boie, mergulhe ou fique debaixo da cascata.'); return; }
  const mode = a, now = now_(); p.thSit = { mode, until: a === 'dive' ? now + TH3.diveMs : 0 }; p.sit = 'g'; p.walking = false; if (p.atk) p.atk = null;
  near(p.x, p.y, { t: 'bath', id: p.id, on: 1, x: p.x, y: p.y, mode, dir: p.dir });
  if (a === 'swim') tell(p, 'Você nada devagar pela borda da piscina. Ande (ou F) para parar.'); if (a === 'float') tell(p, 'Você boia de costas. 20 s deixam você Bem descansado.'); }, 8550);
/* o mergulho acaba sozinho; boiar descansa em qualquer piscina */
if (typeof prazTick === 'function' && typeof S !== 'undefined') Nae.gancho('prazTick', 'termas3.jogador', function (next, now) { next(now);
  for (const p of Object.values(S.players)) { const T = p.thSit; if (!T) continue; if (T.mode === 'dive' && now >= T.until) { if (typeof thStand === 'function') thStand(p); continue; }
    if (T.mode === 'float' && p.thw && p.thw.k !== 'sky') { const W = p.thw; if (now - (W.fl3T || 0) >= 1000) { W.fl3T = now; if ((W.fl3 = (W.fl3 || 0) + 1) === 20) { p.buffs.rested = Math.max(p.buffs.rested || 0, now + 300000); tell(p, 'Você boiou sem pressa: Bem descansado por 5 minutos.'); } } } } }, 8540);

// ---------------- CLIENTE ----------------
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  /* quem está fazendo o quê na água (NPCs) */
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'termas3.npcs', function (next, m, now) { if (m.t !== 'thn') return next(m, now);
    const seen = new Set(), pn = performance.now();
    for (const [id, mode, age] of m.L || []) { const e = G.npcs[id]; if (!e) continue; seen.add(id); if (mode === 'stand') { e.th3B = null; continue; }
      if (!e.th3B || e.th3B.mode !== mode) e.th3B = { mode, t0: pn - (age || 0) }; }
    for (const id in G.npcs) { const e = G.npcs[id]; if (e && e.th3B && !seen.has(id)) e.th3B = null; } return true; }, 8550);
  /* desenho do NPC na água: boiar, nadar, sentar na beira e mergulhar usam o mesmo desenho dos jogadores */
  if (typeof thWadeNpc === 'function') Nae.gancho('thWadeNpc', 'termas3.npc-agua', function (next, ctx, e, sx, sy, now) {
    if (!e.th3B || typeof drawBath !== 'function' || typeof R3 === 'undefined' || !R3.ok) return next(ctx, e, sx, sy, now);
    const old = e.bathing; e.bathing = e.th3B; G._thb = 1; G._th3npc = 1; try { drawBath(ctx, e, sx, sy + 0.31 * HV, now); } finally { G._thb = 0; G._th3npc = 0; e.bathing = old; } }, 8550);
  /* nadando: o corpo de bruços, braçadas alternadas, esteira de espuma atrás */
  function th3DrawSwim(ctx, e, sx, sy, now) { const f = Math.floor(now / 230) % 4, s = batherSprite3D(e, 'A', 'A', f, false, -1, 'swim'), wy = sy - tubH(e.fb) * HV, x0 = sx - s.ax, y0 = wy - s.ay + 9 + Math.sin(now / 420) * 0.6;
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, wy + 3, s.w + 4, s.h); ctx.clip(); ctx.globalAlpha = 0.35; ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 2, y0 - 2, s.w + 4, wy + 3 - y0 + 2); ctx.clip(); ctx.drawImage(s.c, x0, y0, s.w, s.h); ctx.restore();
    const V = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][(e.dir | 0) % 8], bx = -(V[0] - V[1]) * 6, by = -(V[0] + V[1]) * 3;   /* esteira para trás, na tela */
    ctx.lineWidth = 0.45; for (let q = 0; q < 3; q++) { const ph = (now / 900 + q / 3) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - ph)).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(sx + bx * ph * 2, wy + 4 + by * ph * 2, 6 + ph * 10, 2.2 + ph * 3, 0, 0, 7); ctx.stroke(); }
    ctx.restore(); }
  if (typeof drawBath === 'function') Nae.gancho('drawBath', 'termas3.nadar', function (next, ctx, e, sx, sy, now) { if (e && e.bathing && e.bathing.mode === 'swim' && R3.ok) { th3DrawSwim(ctx, e, sx, sy, now); return; } return next(ctx, e, sx, sy, now); }, 8550);
  /* mergulho sob comando: a sequência do ofurô (enche o peito, afunda, solta bolhas, emerge) contada a partir do início */
  if (typeof bathState === 'function') { const _bs3 = bathState; bathState = function (e, now) { const B = e && e.bathing; if (!B || B.mode !== 'dive') return _bs3(e, now);
    const d = Math.max(0, now - B.t0), ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), st4 = (a, b) => Math.min(4, Math.max(0, Math.floor((d - a) / (b - a) * 4))), lf = k => ((BATH_POSES[k] || BATH_POSES.A).lift || 0);
    let pa = 'A', pb = 'A', t = 0, sink = 0, phase = '', closed = false;
    if (d < 700) { pb = 'I'; t = st4(0, 700); } else if (d < 1300) { pa = 'I'; pb = 'C'; t = st4(700, 1300); sink = 6 * ease((d - 700) / 600); closed = true; }
    else if (d < 2300) { pa = pb = 'C'; sink = 6 + 26 * ease((d - 1300) / 1000); closed = true; phase = d > 1700 ? 'sub' : ''; } else if (d < 3900) { pa = pb = 'C'; sink = 32; closed = true; phase = 'under'; }
    else if (d < 4700) { pa = 'C'; pb = 'W'; t = st4(3900, 4700); sink = 32 * (1 - ease((d - 3900) / 700)); closed = true; phase = d > 4300 ? 'up' : 'rise'; } else if (d < 6000) { pa = pb = 'W'; closed = true; phase = 'drip'; } else { pa = 'W'; pb = 'A'; t = st4(6000, 6500); }
    if (t === 4) { pa = pb; t = 0; } return { pa, pb, t, closed, sink, phase, lift: lf(pa) + (lf(pb) - lf(pa)) * t / 4 }; }; }
  /* nadar sozinho: o cliente leva o herói pela volta da piscina e manda a posição; andar (ou F) para */
  if (typeof updateLocal === 'function') Nae.gancho('updateLocal', 'termas3.nado', function (next, now, dt) { const r = next(now, dt);
    try { const me = G.me; if (!me || !me.bathing || me.bathing.mode !== 'swim') { G._th3sw = null; return r; } const b = BUILDINGS[thermaeBi()], q = thermaePoolAt(me.x, me.y); if (!b || !q) return r;
      if (!G._th3sw || G._th3sw.k !== q.k) { const [u, v] = worldToLocal(b, me.x, me.y), R = th3Loop(q); let best = 0, bd = 1e9; for (let s = 0; s < R.L; s += 0.1) { const [lu, lv] = th3LoopAt(q, s), dd = (lu - u) ** 2 + (lv - v) ** 2; if (dd < bd) { bd = dd; best = s; } } G._th3sw = { k: q.k, s: best, t: now, sent: 0 }; }
      const W = G._th3sw, d = Math.min(0.1, (now - W.t) / 1000); W.t = now; W.s += d * TH3.swimV; const [u, v, du, dv] = th3LoopAt(q, W.s), [x, y] = localToWorld(b, u, v), [x2, y2] = localToWorld(b, u + du, v + dv);
      me.x = me.rx = x; me.y = me.ry = y; me.dir = dirFromVec(x2 - x, y2 - y, me.dir);
      if (now - W.sent > 150) { W.sent = now; Net.send({ t: 'mv', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, z: 0, d: me.dir, w: 0 }, true); } } catch (e) { }
    return r; }, 8550);
  /* menu da piscina: na beira, boiar, nadar, mergulhar, vinho (sem o banco) */
  if (typeof prazPoolMenu === 'function') prazPoolMenu = function () { const me = G.me, q = thermaePoolAt(me.x, me.y); if (!q) return;
    if (me.bathing) { const D = me.bdrink; if (D && D.wine && D.left > 0) { prazPanel('Na água', 'A garrafa e a taça estão na beira, ao seu lado.', [['cup', D.hand ? 'Devolver a taça' : 'Pegar a taça', D.hand ? 'deixa na bandeja' : 'com ela na mão, 🍻 bebe um gole'], ['stand', 'Levantar', 'ficar de pé na água']]); return; } Net.send({ t: 'praz', a: 'stand' }); return; }
    const nm = { hot: 'Piscina quente', sky: 'Piscina do pátio', cold: 'Tanque frio' }[q.k], btns = [['edge', 'Sentar na beira', 'na borda mais perto, com as pernas na água; é ali que o vinho chega'], ['float', 'Boiar', 'de costas, sem pressa; 20 s deixam você descansado']];
    if (q.k !== 'cold') btns.push(['swim', 'Nadar', 'voltas devagar pela borda, sozinho; ande para parar']); btns.push(['dive', 'Mergulhar', 'prende o ar, afunda e volta']); { const D = me.bdrink; if (D && D.wine && D.left > 0) btns.unshift(['cup', D.hand ? 'Devolver a taça' : 'Pegar a taça', D.hand ? 'deixa na bandeja' : 'com ela na mão, 🍻 na roda dá um gole']); else btns.push(['wine', 'Pedir vinho e frutas', TH_WINE + ' de ouro; o Nico traz a bandeja até a beira']); }
    prazPanel(nm, q.k === 'cold' ? 'Fique de pé debaixo da cascata por 6 s para soltar o corpo.' : 'Andar ou apertar F de novo faz você parar. Na água, a roda de emojis tem brinde (bebe um gole), cachimbo e o 💞 Afeto.', btns); };
  /* banhistas do povo: roupa de banho sempre (são clientes das Termas) */
  if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
    const BASE = { m: ['v_peasm', 'v_noblem', 'v_house3'], f: ['v_peasf', 'v_noblef', 'v_house4'] }, TR = { m: ['#2a3a5a', '#7a2a1c', '#2f5a3a'], f: ['#8a2a4a', '#2a5a7a', '#c8a040'] };
    for (const s of ['m', 'f']) for (let k = 1; k <= 3; k++) { const kind = 'thv_' + s + k; NPC_LOOKS[kind] = () => { const b0 = NPC_LOOKS[BASE[s][k - 1]], L = b0 ? b0() : heroLook('knight', 'iron', '#c89878'), sk = L.skin || '#c89878';
      return Object.assign({}, L, { armor: 'bare', body: sk, body2: sk, legs: sk, boots: sk, head: 'none', cape: false, capeTone: null, weapon: null, shield: null, pauldron: null, quiver: false, extra: null, pattern: null, trunks: TR[s][k - 1], barefoot: true }); };
      if (typeof NPC_CLS !== 'undefined') NPC_CLS[kind] = s === 'f' ? 'archer' : 'knight'; } }
}
