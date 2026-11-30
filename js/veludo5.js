// ============================================================
//  CASA VIVA (pedido de 26/11): a Casa de Veludo deixa de ser um quadro parado.
//  · As moças circulam: vão ao balcão, dançam na frente do palco, passam pelas mesas e sentam com os clientes da casa.
//  · Mesmo depois de uma recusa, de 3 a 5 minutos depois outra moça vem até a sua mesa, dança na sua frente e oferece a bebida.
//  · No show, as dançarinas descem do palco de vez em quando para dançar na frente de uma mesa.
//  · A Jade leva bebidas às mesas, a Mirela cumprimenta os reservados, o Long patrulha o salão, o Fei e o Lei rondam
//    as galerias, e o Tao (ou o Long) sai pela porta para fumar.
//  · Com a suíte alugada, o Bai, capanga da suíte, desce e fica de guarda junto ao elevador no térreo.
//  · Duas moças novas na casa: Íris e Yan (agora dá para ter três moças na mesa de verdade).
//  Todos andam por rotas que desviam dos móveis (grade de passos de 25 cm em cada andar da casa).
// ============================================================
const VL5 = { offerCd: [180000, 300000], firstWait: [40000, 80000], nextAfterYes: [60000, 120000], speed: 1.4, capSpeed: 1.2, danceShow: [150000, 260000], danceMs: 20000,
  smoke: [360000, 600000], smokeMs: 36000, jade: [150000, 260000], mirela: [220000, 360000], step: 0.25 };
VEL_STAFF.push(
  { id: 'vl_iris', b: 'velvet', kind: 'vl_comp3', name: 'Íris', at: [4.2, 7.6], dir: 1, menu: 'comp' },
  { id: 'vl_yan', b: 'velvet', kind: 'vl_comp4', name: 'Yan', at: [8.7, 7.6], dir: 5, menu: 'comp' });
const VL5_LINES = { hi: ['Oi, querido! Gostou da música?', 'Olha quem está aqui sozinho…', 'Essa mesa merece companhia.', 'Dança comigo daqui?'], bar: ['Jade, me serve um chá?', 'Hoje a casa está cheia!', 'Ouviu a banda? Que noite.'],
  table: ['Boa noite, senhores.', 'Precisando de alguma coisa?', 'Que mesa animada!'], dance: ['Essa é a minha música!', 'Olha só!', 'Uhu!'], mirela: ['Tudo do seu agrado?', 'Bem-vindos à Casa de Veludo.', 'Qualquer coisa, é só chamar.'],
  jade: ['Mais uma rodada para a mesa.', 'Com licença, a bebida.', 'Saúde, senhores!'], back: ['Fumar lá fora faz bem para a cabeça.', 'Já volto, fiquem de olho.'] };
const vl5Pick = L => L[Math.floor(Math.random() * L.length)], vl5Spot = (L, id) => { const T = (typeof S !== 'undefined' && S.vl5Tgt) || {}, ok = L.filter(P => !Object.keys(T).some(k => k !== id && Math.hypot(T[k][0] - P[0], T[k][1] - P[1]) < 0.8)); const P = vl5Pick(ok.length ? ok : L); if (typeof S !== 'undefined') { S.vl5Tgt = S.vl5Tgt || {}; S.vl5Tgt[id] = P; } return P; }, vl5R = ([a, b]) => a + Math.random() * (b - a);

// ---------------- SERVIDOR ----------------
/* grade de passos de cada andar (móveis e paredes da casa); guardada porque a mobília não muda */
const VL5G = {}, VL5_PASS = new Set(['vrug', 'vrunner', 'vlift', 'lift', 'lifttop', 'vstool', 'stairdown', 'stairup']);
function vl5Grid(fl) { if (VL5G[fl]) return VL5G[fl]; const b = velB('velvet'), bi = vlBi(); if (!b) return null; const st = VL5.step, W = Math.round((b.w - 1) / st) + 1, H = Math.round((b.h - 1) / st) + 1, ok = new Uint8Array(W * H);
  /* os móveis da casa quase não têm colisão para o jogador; para os NPCs andarem com naturalidade, só tapete, banqueta e elevador deixam passar */
  const occ = new Set(); for (const f of interiorLayout(b, fl).F) { if (VL5_PASS.has(f.t)) continue; for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) occ.add((f.i + a) + ',' + (f.j + c)); }
  const furn = (u, v) => { for (const [du, dv] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) if (occ.has(Math.round(u + du) + ',' + Math.round(v + dv))) return true; return false; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const [x, y] = localToWorld(b, i * st, j * st); ok[j * W + i] = canStandFloor(x, y, bi, fl, 0.2) && !furn(i * st, j * st) ? 1 : 0; }
  return (VL5G[fl] = { W, H, ok }); }
function vl5Cell(Gd, u, v) { const st = VL5.step, i0 = Math.round(u / st), j0 = Math.round(v / st); for (let r = 0; r < 10; r++) { let best = -1, bd = 1e9; for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= Gd.W || j >= Gd.H || !Gd.ok[j * Gd.W + i]) continue; const d = (i - u / st) ** 2 + (j - v / st) ** 2; if (d < bd) { bd = d; best = j * Gd.W + i; } } if (best >= 0) return best; } return -1; }
function vl5Los(Gd, a, c) { const ax = a % Gd.W, ay = (a / Gd.W) | 0, cx = c % Gd.W, cy = (c / Gd.W) | 0, n = Math.ceil(Math.hypot(cx - ax, cy - ay) * 2); for (let k = 1; k < n; k++) { const i = Math.round(ax + (cx - ax) * k / n), j = Math.round(ay + (cy - ay) * k / n); if (!Gd.ok[j * Gd.W + i]) return false; } return true; }
/* rota em coordenadas do mundo, do NPC até o ponto (u, v) da casa, no andar fl */
function vl5Path(n, u, v, fl) { const b = velB('velvet'); if (!b) return null; fl = fl == null ? (n.fl || 0) : fl; const Gd = vl5Grid(fl); if (!Gd) return null; const [su, sv] = worldToLocal(b, n.x, n.y), s = vl5Cell(Gd, su, sv), g = vl5Cell(Gd, u, v); if (s < 0 || g < 0) return null;
  const prev = new Int32Array(Gd.W * Gd.H).fill(-1), Q = [s]; prev[s] = s; let found = s === g;
  for (let qi = 0; qi < Q.length && !found; qi++) { const c = Q[qi], ci = c % Gd.W, cj = (c / Gd.W) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= Gd.W || j >= Gd.H) continue; const k = j * Gd.W + i; if (prev[k] >= 0 || !Gd.ok[k]) continue; if (di && dj && (!Gd.ok[cj * Gd.W + i] || !Gd.ok[j * Gd.W + ci])) continue; prev[k] = c; if (k === g) { found = true; break; } Q.push(k); } }
  if (!found) return null; const raw = []; for (let c = g; ; c = prev[c]) { raw.push(c); if (c === s) break; } raw.reverse();
  const keep = [raw[0]]; for (let k = 1; k < raw.length; k++) if (k === raw.length - 1 || !vl5Los(Gd, keep[keep.length - 1], raw[k + 1])) keep.push(raw[k]);
  const st = VL5.step; return keep.slice(1).map(c => localToWorld(b, (c % Gd.W) * st, ((c / Gd.W) | 0) * st)); }
function vl5Move(n, pts, i, dt, sp) { if (!pts || i >= pts.length) return i; const [tx, ty] = pts[i], dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy), s = (sp || VL5.speed) * dt; if (d <= s) { n.x = tx; n.y = ty; return i + 1; } n.x += dx / d * s; n.y += dy / d * s; n.dir = dirFromVecS(dx, dy); n.walk = true; n.walking = true; return i; }
/* quem está no roteiro da casa fica onde está (o laço da casa recolocava todos no posto a cada meio segundo) */
function vl5Hold(n, now) { const b = velB('velvet'); S.vlAway = S.vlAway || {}; const A = S.vlAway[n.id]; if (A && !A.vl5 && now < A.until) return false; S.vlAway[n.id] = { at: worldToLocal(b, n.x, n.y), fl: n.fl || 0, sit: 0, dir: n.dir || 0, until: now + 4000, vl5: 1 }; return true; }
function vl5Free(id, now) { const A = S.vlAway && S.vlAway[id]; return !(S.vlTable && S.vlTable[id]) && !(S.vlEsc && S.vlEsc[id]) && !(S.vlOffer && S.vlOffer[id]) && !(A && !A.vl5 && now < A.until) && !(id === 'vl_jade' && S.vlTrayRun); }
function vl5Drop(id, keep) { if (S.vl5) delete S.vl5[id]; if (!keep && S.vlAway && S.vlAway[id] && S.vlAway[id].vl5) delete S.vlAway[id]; const n = S.npcs[id]; if (n) { n.walk = false; n.walking = false; } }
function vl5Face(n, x, y) { n.dir = dirFromVecS(x - n.x, y - n.y); }
function vl5Anim(n, a, ms, txt) { near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a, ms, txt }); }
/* frente de cada reservado (onde quem passa para) e outros pontos do salão */
const VL5_BFRONT = [[2.15, 4.0], [2.15, 6.0], [10.35, 6.0], [10.35, 8.0], [3.0, 8.4], [10.0, 8.4]];
const VL5_SPOTS = { bar: [[0.9, 2.75], [1.9, 2.75], [2.9, 2.75], [3.6, 2.4]], stage: [[4.9, 6.4], [5.9, 6.6], [7.0, 6.6], [8.0, 6.4], [4.6, 4.3], [8.4, 4.3]], open: [[6.5, 8.6], [4.6, 9.4], [8.4, 9.4], [3.6, 2.9], [9.2, 3.3], [4.0, 8.2], [8.9, 8.2]] };
const VL5_PATROL = { 0: [[8.3, 7.7], [8.8, 3.4], [6.5, 2.7], [3.8, 2.9], [3.4, 7.4], [6.5, 8.8]], 1: [[1.5, 8.6], [1.6, 3.6], [6.5, 2.4], [10.6, 4.6], [11.4, 9.2], [6.5, 9.7]], 2: [[11.5, 9.2], [10.6, 4.6], [6.5, 2.4], [1.6, 3.6], [1.5, 8.6], [6.5, 9.7]] };
function vl5BoothPt(c, id) { const B = VL5_BFRONT[c]; if (!B) return VL5_SPOTS.open[0]; const ax = c < 4 ? [0, 1] : [1, 0]; return vl5Spot([B, [B[0] + ax[0] * 0.7, B[1] + ax[1] * 0.7], [B[0] - ax[0] * 0.7, B[1] - ax[1] * 0.7]], id); }
/* mesas com gente agora: reservados com jogador, lorde ou clientes da casa */
function vl5Tables() { const now = Date.now(); if (S._vl5Tab && now - S._vl5Tab.t < 900) return S._vl5Tab.l; const out = [], bi = vlBi(), b = velB('velvet'), inB = n => !(n.fl || 0) && b && n.x >= b.x - 0.5 && n.x < b.x + b.w - 0.5 && n.y >= b.y - 0.5 && n.y < b.y + b.h - 0.5, NN = Object.values(S.npcs).filter(n => !n.dead && inB(n) && (/^vl_g/.test(n.id) || (n.court === 'house' && n.hrole === 'lord'))).map(n => [n, vl4BoothSeat(n)]).filter(q => q[1]); for (let c = 0; c < 6; c++) { let who = null;
    for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) continue; const s = WORLD.seats.find(q => q.bi === bi && q.vb === c && Math.abs(q.x - p.x) < 0.06 && Math.abs(q.y - p.y) < 0.06); if (s) { who = p; break; } }
    const guests = NN.filter(q => /^vl_g/.test(q[0].id) && q[1].vb === c).map(q => q[0]), lord = (NN.find(q => q[0].court === 'house' && q[1].vb === c) || [])[0];
    if (who || guests.length || lord) out.push({ c, who, guests, lord }); } S._vl5Tab = { t: now, l: out }; return out; }
/* ---- oferta à mesa do jogador ---- */
function vl5OfferFor(g, now) { const B = vlBooths(); S.vl5Claim = S.vl5Claim || {};
  for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) { p._vl5Sit = 0; continue; } const s = vl4BoothSeat(p); if (!s || !vl5MyTable(p, s.vb)) { p._vl5Sit = 0; continue; }
    if (!p._vl5Sit) { p._vl5Sit = now; p._vl5Next = Math.max(p._vl5Next || 0, now + vl5R(VL5.firstWait)); }
    if (p.vlOffer || p.aff || p.vlRest || now < (p._vl5Next || 0) || now < (p._af4Next || 0)) continue;
    if (Object.values(S.vlTable || {}).filter(X => X.who === p.id).length >= (typeof AF4 !== 'undefined' ? AF4.girls : 1)) continue;
    if (p.vlDecl && p.vlDecl[g] > now) continue; if (S.vl5Claim[p.id] && S.vl5Claim[p.id] !== g && S.vl5 && S.vl5[S.vl5Claim[p.id]]) continue; const fs = vl4FreeSeat(p, s.vb); if (fs < 0) continue; return { p, c: s.vb, fs }; } return null; }
/* a mesa é do jogador (ou ele foi convidado para ela: a versão da mesa dividida estende esta função) */
function vl5MyTable(p, c) { return typeof vlBoothMine === 'function' ? vlBoothMine(p, c) : vlBooths().own[c] === estOwner(p); }
/* ---- rotina de cada moça ---- */
function vl5GirlNext(n, T, now) { const L = { id: n.id, ph: 'go', t: now };
  const O = vl5OfferFor(n.id, now); if (O) { S.vl5Claim[O.p.id] = n.id; const [u, v] = vl5BoothPt(O.c, n.id); return Object.assign(L, { a: 'offer', pid: O.p.id, c: O.c, pts: vl5Path(n, u, v), i: 0, dur: 5500 }); }
  const tabs = vl5Tables(), r = Math.random(), show = empHour() >= VL_SHOW[0] && empHour() < VL_SHOW[1];
  if (tabs.length && r < 0.32) { const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return Object.assign(L, { a: 'table', c: T0.c, pts: vl5Path(n, u, v), i: 0, dur: 7000 + Math.random() * 5000 }); }
  if (r < (show ? 0.62 : 0.5)) { const P = vl5Spot(VL5_SPOTS.stage, n.id); return Object.assign(L, { a: 'stage', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 14000 + Math.random() * 10000 }); }
  if (r < 0.82) { const P = vl5Spot(VL5_SPOTS.bar, n.id); return Object.assign(L, { a: 'bar', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 15000 + Math.random() * 15000 }); }
  const P = vl5Spot(VL5_SPOTS.open, n.id); return Object.assign(L, { a: 'idle', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 6000 + Math.random() * 8000 }); }
function vl5GirlDo(n, L, now) { const b = velB('velvet');
  if (L.a === 'offer') { const p = S.players[L.pid], s = p && vl4BoothSeat(p); if (!p || !s || !p.sit || p.vlOffer || p.aff) return true; vl5Face(n, p.x, p.y);
    if (!L.danced) { L.danced = 1; empSay(n, vl5Pick(VL5_LINES.hi)); vl5Anim(n, 'dance', 3200); return false; } if (now - L.t0 < L.dur) { if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); } return false; }
    const fs = vl4FreeSeat(p, s.vb); if (fs < 0) return true; const S0 = WORLD.seats[fs]; S.vlOffer = S.vlOffer || {}; S.vlOffer[n.id] = { who: p.id, t: now, seat: fs, at: worldToLocal(b, n.x, n.y), dir: n.dir }; p.vlOffer = n.id;
    S.vl5Off = S.vl5Off || {}; S.vl5Off[n.id] = { who: p.id }; empSay(n, vl4Pick(VL4_LINES.offer)); Net.toOne(p.id, { t: 'vloffer', id: n.id, name: n.name, cost: VL4.drink }); return 'keep'; }
  if (L.a === 'table') { const T0 = vl5Tables().find(x => x.c === L.c); if (!T0) return true; const f = T0.who || T0.lord || T0.guests[0]; if (f) vl5Face(n, f.x, f.y);
    if (!L.said) { L.said = 1; if (Math.random() < 0.5) { empSay(n, vl5Pick(VL5_LINES.dance)); vl5Anim(n, 'dance', 3200); } else empSay(n, vl5Pick(VL5_LINES.table)); }
    if (now - L.t0 >= L.dur) { const c = T0.guests.find(q => !Object.values(S.vlTable || {}).some(X => X.who === q.id) && !(now < (q.vlDecl || 0)) && !q.vlUp); if (c && vlOpen() && Math.random() < 0.55) { const s = vl4BoothSeat(c), fs = s ? vl4FreeSeat(c, s.vb) : -1; if (fs >= 0) { S.vlTable = S.vlTable || {}; S.vlTable[n.id] = { who: c.id, npc: 1, seat: fs, until: now + VL4.drinkMs, next: now + 20000, gi: 0, stage: 0 }; return 'keep'; } } else if (c) c.vlDecl = now + VL4.declMs; return true; } return false; }
  if (L.a === 'stage') { vl5Face(n, ...localToWorld(b, 6.5, 4.2)); if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); if (Math.random() < 0.12) empSay(n, vl5Pick(VL5_LINES.dance)); } return now - L.t0 >= L.dur; }
  if (L.a === 'bar') { vl5Face(n, ...localToWorld(b, n.x < b.x ? 1.5 : 1.8, 0.8)); if (!L.said && Math.random() < 0.3) { L.said = 1; vl5Anim(n, 'talk', 2600, vl5Pick(VL5_LINES.bar)); } return now - L.t0 >= L.dur; }
  return now - L.t0 >= L.dur; }
/* ---- dançarina desce do palco para dançar numa mesa ---- */
function vl5DancerNext(n, T, now) { const tabs = vl5Tables().filter(x => x.who || x.lord || x.guests.length); if (!tabs.length) return null; const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return { id: n.id, a: 'tdance', c: T0.c, ph: 'go', t: now, pts: vl5Path(n, u, v), i: 0, dur: VL5.danceMs, home: T.at }; }
/* ---- Jade leva bebida a uma mesa da casa; Mirela cumprimenta os reservados ---- */
function vl5ServeNext(n, T, now, kind) { const tabs = vl5Tables().filter(x => x.guests.length || x.lord || (kind === 'mirela' && x.who)); if (!tabs.length) return null; const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return { id: n.id, a: kind, c: T0.c, ph: 'go', t: now, pts: vl5Path(n, u, v), i: 0, dur: kind === 'jade' ? 4000 : 6000, home: T.at }; }
/* ---- capangas ---- */
function vl5CapPatrol(n, T, fl, now) { const W = VL5_PATROL[fl]; const L = S.vl5[n.id]; const k = L && L.k != null ? (L.k + 1) % W.length : Math.floor(Math.random() * W.length); return { id: n.id, a: 'patrol', k, ph: 'go', t: now, pts: vl5Path(n, W[k][0], W[k][1], fl), i: 0, dur: 6000 + Math.random() * 7000 }; }
function vl5SmokeNext(n, T, now) { const b = velB('velvet'), dc = doorCol(b) + 0.5, pin = vl5Path(n, dc, b.h - 1.3, 0); if (!pin) return null; const side = Math.random() < 0.5 ? -1 : 1, out = [localToWorld(b, dc, b.h - 0.5), localToWorld(b, dc, b.h + 0.5), localToWorld(b, dc + side * 1.1, b.h + 0.75)];
  return { id: n.id, a: 'smoke', ph: 'go', t: now, pts: pin.concat(out), i: 0, dur: VL5.smokeMs, home: T.at, side }; }
/* ---- laço da casa viva ---- */
function vl5Tick(now) { const b = velB('velvet'); if (!b) return; S.vl5 = S.vl5 || {}; S.vl5Claim = S.vl5Claim || {}; const dt = Math.min(0.5, (now - (S.vl5T || now)) / 1000); S.vl5T = now; const decide = now - (S.vl5D || 0) >= 900; if (decide) S.vl5D = now;
  /* quem recebeu a oferta: aceitou (próxima moça em 1 a 2 min) ou recusou/deixou passar (outra vem em 3 a 5 min) */
  for (const g in S.vl5Off || {}) { if (S.vlOffer && S.vlOffer[g]) continue; const p = S.players[S.vl5Off[g].who]; if (p) p._vl5Next = now + vl5R(S.vlTable && S.vlTable[g] && S.vlTable[g].who === p.id ? VL5.nextAfterYes : VL5.offerCd); delete S.vl5Off[g]; if (p && S.vl5Claim[p.id] === g) delete S.vl5Claim[p.id]; }
  for (const T of VEL_STAFF) { if (T.b !== 'velvet') continue; const n = S.npcs[T.id]; let L = S.vl5[T.id];
    if (!n || n.dead || n.downed || n.dragBy) { if (L) vl5Drop(T.id); continue; }
    if (!vl5Free(T.id, now)) { if (L) { delete S.vl5[T.id]; n.walk = false; } continue; }
    const girl = T.menu === 'comp', dancer = T.show && /^vl_d/.test(T.id), cap = T.cap, fl = n.fl || 0;
    if (!L) { if (!decide) continue;
      if (girl && fl === 0) L = vl5GirlNext(n, T, now);
      else if (dancer && !(typeof vlSerpOn === 'function' && vlSerpOn()) && now > (S.vl5DanceT || 0) && !Object.values(S.vl5).some(x => x.a === 'tdance')) { L = vl5DancerNext(n, T, now); S.vl5DanceT = now + (L ? vl5R(VL5.danceShow) : 20000); }
      else if (T.id === 'vl_jade' && now > (S.vl5JadeT || 0)) { L = vl5ServeNext(n, T, now, 'jade'); S.vl5JadeT = now + (L ? vl5R(VL5.jade) : 20000); }
      else if (T.id === 'vl_mirela' && now > (S.vl5MirT || 0) && !Object.values(S.players).some(p => vlInside(p) && dist(p.x, p.y, ...localToWorld(b, T.at[0], T.at[1])) < 2.2)) { L = vl5ServeNext(n, T, now, 'mirela'); S.vl5MirT = now + (L ? vl5R(VL5.mirela) : 20000); }
      else if ((T.id === 'vl_c1' || T.id === 'vl_c2') && fl === 0 && now > (S.vl5SmokeT || 0) && !Object.values(S.vl5).some(x => x.a === 'smoke') && (T.id === 'vl_c1') === !S.vl5SmokeC2) { S.vl5SmokeT = now + vl5R(VL5.smoke); S.vl5SmokeC2 = T.id === 'vl_c1'; L = vl5SmokeNext(n, T, now); }
      else if (T.id === 'vl_c2' || T.id === 'vl_c7' || T.id === 'vl_c8') { if (VL5_PATROL[fl]) L = vl5CapPatrol(n, T, fl, now); }
      if (!L || !L.pts) { if (L && !L.pts) L = null; if (!L) continue; } S.vl5[T.id] = L; }
    if (!vl5Hold(n, now)) { delete S.vl5[T.id]; continue; }
    if (L.ph === 'go') { L.i = vl5Move(n, L.pts, L.i, dt, cap ? VL5.capSpeed : VL5.speed); if (L.i >= L.pts.length) { L.ph = 'do'; L.t0 = now; n.walk = false; n.walking = false; if (L.a === 'smoke') { vl5Face(n, ...localToWorld(b, doorCol(b) + 0.5 + L.side * 3, b.h + 3)); empSmoke(n, VL5.smokeMs); } } continue; }
    if (L.ph === 'back') { L.i = vl5Move(n, L.pts, L.i, dt, cap ? VL5.capSpeed : VL5.speed); if (L.i >= L.pts.length) vl5Drop(T.id, girl); continue; }
    /* no lugar: cada tarefa */
    let done = false;
    if (girl) { const r = vl5GirlDo(n, L, now); if (r === 'keep') { delete S.vl5[T.id]; if (S.vlAway && S.vlAway[T.id] && S.vlAway[T.id].vl5) delete S.vlAway[T.id]; continue; } done = r; }
    else if (L.a === 'tdance') { const T0 = vl5Tables().find(x => x.c === L.c), f = T0 && (T0.who || T0.lord || T0.guests[0]); if (f) vl5Face(n, f.x, f.y); if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); if (!L.said) { L.said = 1; empSay(n, vl5Pick(VL5_LINES.dance)); } } done = !T0 || now - L.t0 >= L.dur; }
    else if (L.a === 'jade' || L.a === 'mirela') { const T0 = vl5Tables().find(x => x.c === L.c), f = T0 && (T0.who || T0.lord || T0.guests[0]); if (f) vl5Face(n, f.x, f.y); if (!L.said) { L.said = 1; empSay(n, vl5Pick(L.a === 'jade' ? VL5_LINES.jade : VL5_LINES.mirela)); vl5Anim(n, L.a === 'jade' ? 'offer' : 'bow', 1200); } done = now - L.t0 >= L.dur; }
    else if (L.a === 'smoke') { done = now - L.t0 >= L.dur + 1500; if (done) { const back = [localToWorld(b, doorCol(b) + 0.5, b.h + 0.5), localToWorld(b, doorCol(b) + 0.5, b.h - 0.5)]; n.x = back[0][0]; n.y = back[0][1]; const rest = vl5Path({ x: back[1][0], y: back[1][1], fl: 0 }, L.home[0], L.home[1], 0) || []; L.ph = 'back'; L.pts = back.concat(rest); L.i = 0; empSmoke(n, 0); continue; } }
    else if (L.a === 'patrol') { if (!L.look && now - L.t0 > 2500) { L.look = 1; n.dir = (n.dir + 2 + Math.floor(Math.random() * 5)) % 8; } done = now - L.t0 >= L.dur; }
    else done = now - L.t0 >= (L.dur || 5000);
    if (done) { if (L.home) { const pts = vl5Path(n, L.home[0], L.home[1], fl); if (pts) { L.ph = 'back'; L.pts = pts; L.i = 0; continue; } } if (L.a === 'patrol') { const NL = vl5CapPatrol(n, T, fl, now); if (NL.pts) { S.vl5[T.id] = NL; continue; } } vl5Drop(T.id, girl); } } }
/* nenhuma moça aparece sozinha na mesa: só quem foi andando até lá oferece (o laço antigo fazia a moça surgir sentada) */
if (typeof vl4Tick === 'function') { Nae.gancho('vl4Tick', 'veludo.vl4Tick-veludo5', function (next, now) { try { const b = velB('velvet'); if (b) for (const T of vl4Girls()) { const n = S.npcs[T.id]; if (n && !n.dead && !n.downed && vl5Free(T.id, now)) vl5Hold(n, now); } } catch (e) { } return next(now); }, 9000); }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.casa-viva', function (next, now) { next(now); if (!S.estate) return; try { vl5Tick(now); } catch (e) { console.warn('veludo5', e); } }, 9000); }
/* com a suíte alugada, o capanga dela desce e fica de guarda junto ao elevador no térreo */
if (typeof vlPost === 'function') { Nae.gancho('vlPost', 'veludo.vlPost-veludo5', function (next, T) { if (T.id === 'vl_c9' && typeof vlSuiteRec === 'function' && typeof S !== 'undefined' && S.estate && (vlSuiteRec().own || (typeof vlSuiteLord === 'function' && vlSuiteLord()))) return { at: [10.3, 4.7], fl: 0, sit: 0, dir: 3 }; return next(T); }, 9000); }
/* recusar a bebida: a próxima moça só vem de 3 a 5 minutos depois */
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.oferta-de-bebida', function (next, p, m) { if (m && m.a === 'drink' && !m.ok) { p._vl5Next = Date.now() + vl5R(VL5.offerCd); } return next(p, m); }, 9000); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  const lady5 = (c1, c2, hair, skin, o) => () => Object.assign(heroLook('mage', 'adept', c1), { armor: 'robe', body: tone(c1), body2: tone(c2), accent: tone('#e2b74e'), trim: tone(c2), head: 'none', hairStyle: 'long', hair: tone(hair), skin: tone(skin), weapon: null, cape: false, capeTone: null, shield: null }, o || {});
  NPC_LOOKS.vl_comp3 = lady5('#1e6a5a', '#f0e6c8', '#0e0c0c', '#e8c8a8', { hairStyle: 'bun', eyes: '#3a6a4a' });     /* Íris: jade e marfim, coque preto */
  NPC_LOOKS.vl_comp4 = lady5('#c8a020', '#3a1a2a', '#6a2a1a', '#9a6a48', { hairStyle: 'tail' });                       /* Yan: ouro e vinho, rabo de cavalo ruivo-escuro */
  if (typeof FEM_KINDS !== 'undefined') { FEM_KINDS.add('vl_comp3'); FEM_KINDS.add('vl_comp4'); } if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_comp3: 'mage', vl_comp4: 'mage' }); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo6.js ===== */
// ============================================================
//  FESTA NA SUÍTE (pedido de 26/11): até 3 moças da mesa sobem com você para a suíte e a noite continua lá em cima.
//  · No menu da moça (F), com moças na mesa e a suíte sua: "Festa na suíte". Preço por moça: 1 = 60, 2 = 150, 3 = 270
//    (a suíte já inclui uma companhia, então desconta 60).
//  · Elas levam você até o elevador e sobem junto; na sala da suíte abre o painel da festa:
//    🍾 rodada de bebidas (a Xiu traz a bandeja, todos brindam), 🎶 música e dança (elas dançam em volta de você),
//    🛁 banheira de cobre (agora bem maior: todos dentro d'água, com carinho se revezando) e 🌙 cama (uma deita abraçada
//    com você e as outras deitam ao lado). Ao levantar da cama, o descanso; elas voltam para o salão.
// ============================================================
const VL6 = { price: [60, 150, 270], round: 40, danceMs: 45000, rot: 22000, layMs: 20000, partyMs: 1800000, waitMs: 120000 };
if (typeof AF2 !== 'undefined') { AF2.vtub = [11, 7]; AF2.vtubR = 1.9; }   /* banheira nova, 3 x 3 casas */
const VL6_LIFT = [[10.1, 3.7], [9.5, 3.9], [9.7, 3.2]], VL6_SALA = [[2.35, 4.7], [2.4, 6.0], [2.35, 7.3]], VL6_TUBP = [10.45, 7.4], VL6_TUBG = [[11.55, 6.65], [11.55, 7.55], [10.75, 6.55]], VL6_BEDG = [[5.35, 0.3], [6.65, 0.3], [6.0, 1.2]];
const VL6_LINES = { up: ['Vem, querido, a festa é lá em cima.', 'Ninguém nos incomoda na suíte.'], round: ['Saúde!', 'À nossa noite!', 'Mais uma!'], dance: ['Aumenta essa música!', 'Dança comigo!', 'Olha como eu giro!'], tub: ['A água está uma delícia.', 'Chega mais perto.', 'Hum, que quentinha.'], bed: ['Agora vem descansar com a gente.', 'Que noite…'] };
const vl6Pick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
const vl6Girls = p => Object.keys(S.vlTable || {}).filter(g => { const T = S.vlTable[g]; return T && !T.npc && T.who === p.id; });
function vl6Cost(n) { return Math.max(0, VL6.price[Math.min(3, n) - 1] - VL_COMPANY); }
const vl6Who = id => S.vlParty && Object.keys(S.vlParty).find(k => S.vlParty[k].girls.includes(id));   /* o afeto confere com quem a moça está */
function vl6Pos(n, u, v, fl, dir, sit) { S.vlAway = S.vlAway || {}; S.vlAway[n.id] = { at: [u, v], fl, sit: sit ? 1 : 0, dir: dir || 0, until: Date.now() + 5000, vl6: 1, who: vl6Who(n.id) }; }
function vl6Hold(n, now) { const b = velB('velvet'); S.vlAway = S.vlAway || {}; S.vlAway[n.id] = { at: worldToLocal(b, n.x, n.y), fl: n.fl || 0, sit: 0, dir: n.dir || 0, until: now + 5000, vl6: 1, who: vl6Who(n.id) }; }
function vl6Bath(e, on, w) { near(e.x, e.y, { t: 'vl6bath', id: e.id, w, on: on ? 1 : 0 }); e._vl6b = on ? 1 : 0; }
function vl6Ui(p, P) { Net.toOne(p.id, { t: 'vl6ui', on: P && P.stage !== 'walk' && P.stage !== 'up' ? 1 : 0, stage: P ? P.stage : '', round: VL6.round, n: P ? P.girls.length : 0 }); }
/* pode fazer a festa? (sentado no seu reservado, com moças na mesa e a suíte sua) */
function vl6Can(p) { const s = typeof vl4BoothSeat === 'function' && p.sit ? vl4BoothSeat(p) : null; if (!s || vlBooths().own[s.vb] !== estOwner(p)) return null; const L = vl6Girls(p); if (!L.length) return null; return { n: L.length, cost: vl6Cost(L.length), suite: vlSuiteOwn(p) }; }
function vl6Start(p) { const now = Date.now(), C = vl6Can(p); if (!C) { tell(p, 'A festa começa no seu reservado, com as moças na mesa.'); return; }
  if (!C.suite) { tell(p, 'A festa particular é na suíte: alugue a suíte com a Mirela (' + VL_SUITE.price + ' de ouro) e chame as moças.'); return; }
  if ((p.gold || 0) < C.cost) { tell(p, 'Com ' + C.n + (C.n > 1 ? ' moças' : ' moça') + ', a festa custa ' + C.cost + ' de ouro (a suíte já inclui uma companhia).'); return; }
  p.gold -= C.cost; sendStat(p); const L = vl6Girls(p); for (const g of L) { if (typeof vl4EndTable === 'function') vl4EndTable(g); }
  if (p.aff && typeof affEnd === 'function') affEnd(p); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); }
  p.vlVisit = { k: 'suite', until: now + VL6.partyMs }; S.vlParty = S.vlParty || {};
  const P = S.vlParty[p.id] = { girls: L, stage: 'walk', t: now, mv: {} };
  L.forEach((g, k) => { const n = S.npcs[g]; if (!n) return; n.sitting = 0; vl6Hold(n, now); P.mv[g] = { pts: vl5Path(n, VL6_LIFT[k][0], VL6_LIFT[k][1], 0), i: 0 }; });
  const n0 = S.npcs[L[0]]; if (n0) empSay(n0, vl6Pick(VL6_LINES.up));
  tell(p, 'Festa na suíte com ' + L.map(g => S.npcs[g] ? S.npcs[g].name : g).join(', ') + ' (' + C.cost + ' de ouro). Siga as moças até o elevador, na parede leste.'); }
function vl6End(pid, why) { const P = S.vlParty && S.vlParty[pid]; if (!P) return; const p = S.players[pid], now = Date.now();
  for (const g of P.girls) { const n = S.npcs[g]; if (!n) continue; if (n._vl6b) vl6Bath(n, 0, 'n'); n.sleeping = false; n.aff = null; if (S.vlAway && S.vlAway[g] && S.vlAway[g].vl6) S.vlAway[g].until = now + 45000; }   /* ficam um pouco e depois voltam ao salão */
  if (p) { if (p._vl6b) vl6Bath(p, 0, 'p'); if (p.aff && typeof affEnd === 'function') affEnd(p); vl6Ui(p, null); if (why) tell(p, why); }
  delete S.vlParty[pid]; }
/* gestos de carinho se revezando entre as moças */
function vl6Rot(p, P, keys, now) { if (now < (P.next || 0) || !affFree(p)) return; const g = P.girls[(P.k = ((P.k || 0) + 1) % P.girls.length)], n = S.npcs[g]; if (!n) return; affStart(p, n, keys[Math.floor(Math.random() * keys.length)]);
  if (p.aff && p.aff.w === g) { if (!p.aff.until) p.aff.until = now + 9000; if (n.aff) n.aff.until = p.aff.until; P.next = p.aff.until + 6000; } else P.next = now + 5000; }
function vl6Tick(now) { if (!S.vlParty) return; const b = velB('velvet'), bi = vlBi(); if (!b) return; const dt = Math.min(0.5, (now - (S.vl6T || now)) / 1000); S.vl6T = now;
  for (const pid in S.vlParty) { const P = S.vlParty[pid], p = S.players[pid]; if (!p || p.downed) { vl6End(pid); continue; } if (now - P.t > VL6.partyMs) { vl6End(pid, 'A noite acabou; as moças descem para o salão.'); continue; }
    const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean); if (!G0.length) { vl6End(pid); continue; }
    if (P.stage === 'walk') { let all = true; for (const n of G0) { const M = P.mv[n.id]; if (M && M.pts) { M.i = vl5Move(n, M.pts, M.i, dt); if (M.i < M.pts.length) all = false; else { n.walk = false; vl5Face(n, p.x, p.y); } } vl6Hold(n, now); }
      const [ex, ey] = localToWorld(b, 10, 3); if ((p.fl || 0) !== 0 || !vlInside(p)) { if (now - P.t > VL6.waitMs) vl6End(pid, 'As moças cansaram de esperar e voltaram ao salão.'); continue; }
      if (all && dist(p.x, p.y, ex, ey) < 2.2) { p.fl = 3; p.fb = bi; p.x = ex; p.y = ey; p.sit = null; Net.toOne(p.id, { t: 'tp', x: ex, y: ey, z: 0, fl: 3, fb: bi }); const Lf = S.npcs.vl_lift; if (Lf) empSay(Lf, 'Suíte, terceiro andar.');
        G0.forEach((n, k) => { const [u, v] = VL6_LIFT[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.fl = 3; n.fb = bi; vl6Hold(n, now); P.mv[n.id] = { pts: vl5Path(n, VL6_SALA[k][0], VL6_SALA[k][1], 3), i: 0 }; }); P.stage = 'up'; P.t1 = now; }
      else if (now - P.t > VL6.waitMs) vl6End(pid, 'As moças cansaram de esperar e voltaram ao salão.'); continue; }
    if ((p.fl || 0) !== 3 || p.fb !== bi) { vl6End(pid, 'Você deixou a suíte; as moças descem para o salão.'); continue; }
    if (P.stage === 'up') { let all = true; for (const n of G0) { const M = P.mv[n.id]; if (M && M.pts) { M.i = vl5Move(n, M.pts, M.i, dt); if (M.i < M.pts.length) all = false; else n.walk = false; } vl6Hold(n, now); }
      if (all || now - P.t1 > 15000) { P.stage = 'party'; P.t2 = now; G0.forEach((n, k) => { const [u, v] = VL6_SALA[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.walk = false; vl6Pos(n, u, v, 3, 2); });
        tell(p, 'Na sala da suíte, o painel da festa: bebidas, música e dança, a banheira de cobre e a cama.'); vl6Ui(p, P); } continue; }
    if (P.stage === 'party') { G0.forEach((n, k) => { const [u, v] = VL6_SALA[k]; vl6Pos(n, u, v, 3, n.dir); if (!(n.aff && n.aff.w === p.id)) vl5Face(n, p.x, p.y); });
      if (P.dance > now) { if (now - (P.da || 0) > 3000) { P.da = now; for (const n of G0) if (!(n.aff && n.aff.w === p.id)) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'dance', ms: 3200 }); if (Math.random() < 0.3) empSay(G0[Math.floor(Math.random() * G0.length)], vl6Pick(VL6_LINES.dance)); } }
      else if (G0.some(n => dist(n.x, n.y, p.x, p.y) < 1.4)) vl6Rot(p, P, ['hug', 'kissF', 'hold'], now);
      continue; }
    if (P.stage === 'tub') { const [cx, cy] = localToWorld(b, AF2.vtub[0], AF2.vtub[1]); if (dist(p.x, p.y, cx, cy) > AF2.vtubR + 0.2) { vl6ToParty(p, P, G0, now); tell(p, 'Você saiu da banheira.'); continue; }
      G0.forEach((n, k) => { if (n.aff && n.aff.w === p.id) { vl6Hold(n, now); return; } const [u, v] = VL6_TUBG[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; vl6Pos(n, u, v, 3, 6); vl5Face(n, p.x, p.y); if (!n._vl6b) vl6Bath(n, 1, 'n'); });
      if (!p.aff && !p._vl6b) vl6Bath(p, 1, 'p'); vl6Rot(p, P, ['wHug', 'wKiss', 'wBelly'], now); if (now - (P.say || 0) > 30000) { P.say = now; empSay(G0[Math.floor(Math.random() * G0.length)], vl6Pick(VL6_LINES.tub)); } continue; }
    if (P.stage === 'bed') { const B = BEDS[P.bed], lead = G0[0]; if (!B) { vl6End(pid); continue; }
      G0.forEach((n, k) => { if (k === 0) return; const [u, v] = VL6_BEDG[k - 1]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.sleeping = true; n.walk = false; vl6Pos(n, u, v, 3, B.dir || 0); });
      vl6Hold(lead, now);
      if (p.sleep === P.bed) { if (!P.lay) P.lay = now; const want = (Math.floor((now - P.lay) / 25000) % 3 === 2) ? 'bKiss' : 'bHold'; if (!p.aff || (p.aff.k !== want && !(p.aff.k === 'bKiss' && p.aff.until > now))) affStart(p, lead, want); }
      else if (P.lay) { const ok = now - P.lay >= VL6.layMs; if (ok) { p.vlRest = { until: now, who: G0.map(n => n.name).join(', ') }; } vl6End(pid, ok ? 'A festa termina; descansado, você levanta. As moças descem para o salão.' : 'Você levantou cedo; as moças descem para o salão.'); }
      else if (now - P.t3 > 60000) vl6End(pid, 'Você não deitou; as moças descem para o salão.'); continue; } } }
function vl6ToParty(p, P, G0, now) { if (p._vl6b) vl6Bath(p, 0, 'p'); for (const n of G0) { if (n._vl6b) vl6Bath(n, 0, 'n'); n.sleeping = false; } if (p.aff && typeof affEnd === 'function') affEnd(p); P.stage = 'party'; P.next = now + 8000; vl6Ui(p, P); }
/* botões da festa */
function vl6Msg(p, k) { const P = S.vlParty && S.vlParty[p.id], now = Date.now(), b = velB('velvet'), bi = vlBi(); if (!P || P.stage === 'walk' || P.stage === 'up') return; const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean);
  if (k === 'end') { vl6End(p.id, 'Você encerra a festa; as moças descem para o salão.'); return; }
  if (k === 'round') { if (now < (P.roundT || 0)) { tell(p, 'A Xiu ainda está trazendo a última rodada.'); return; } if ((p.gold || 0) < VL6.round) { tell(p, 'Uma rodada custa ' + VL6.round + ' de ouro.'); return; } p.gold -= VL6.round; P.roundT = now + 12000;
    const id = 'vl_maidS', [mx, my] = localToWorld(b, 2.3, 6.6); if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: 3, fb: bi, hp: 100, maxHp: 100, downed: null, dead: false, dir: 5 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, 'Uma rodada da adega da Dama. Com licença.'); for (const g of G0) { if (!g.dead) { near(g.x, g.y, { t: 'anim', w: 'n', id: g.id, a: 'cheer', ms: 1400 }); } } if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.round));
      if (S.players[p.id]) { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 40000; p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 240000); tell(p, 'Brinde na suíte: sede, fôlego e o calor do vinho.'); sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); sendStat(p); return; }
  if (k === 'dance') { if (P.stage !== 'party') vl6ToParty(p, P, G0, now); P.dance = now + VL6.danceMs; P.da = 0; if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.dance)); tell(p, 'A vitrola toca e as moças dançam em volta de você.'); return; }
  if (k === 'tub') { if (P.stage === 'tub') { vl6ToParty(p, P, G0, now); return; } if (p.aff && typeof affEnd === 'function') affEnd(p); const [x, y] = localToWorld(b, VL6_TUBP[0], VL6_TUBP[1]); p.x = x; p.y = y; p.sit = null; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 3, fb: bi }); P.stage = 'tub'; P.next = now + 6000; P.dance = 0;
    G0.forEach((n, k2) => { const [u, v] = VL6_TUBG[k2]; const [gx, gy] = localToWorld(b, u, v); n.x = gx; n.y = gy; n.sleeping = false; vl6Pos(n, u, v, 3, 6); vl6Bath(n, 1, 'n'); }); vl6Bath(p, 1, 'p'); if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.tub)); tell(p, 'Todos na banheira de cobre. Andar para fora dela sai do banho.'); vl6Ui(p, P); return; }
  if (k === 'bed') { const bed = BEDS.findIndex(q => q.vlRoom === 'suite'); if (bed < 0) return; vl6ToParty(p, P, G0, now); P.stage = 'bed'; P.bed = bed; P.t3 = now; P.lay = 0; const lead = G0[0];
    const B = BEDS[bed]; p.x = B.x; p.y = B.y + 0.6; p.sit = null; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 3, fb: bi }); if (lead) { lead.x = B.x + 0.3; lead.y = B.y; vl6Hold(lead, now); empSay(lead, vl6Pick(VL6_LINES.bed)); } setTimeout(() => { if (S.players[p.id]) Net.toOne(p.id, { t: 'vlbed', b: bed }); }, 400); vl6Ui(p, P); return; } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.gestos-das-mocas', function (next, now) { next(now); if (!S.estate) return; try { vl6Tick(now); } catch (e) { console.warn('veludo6', e); } }, 9010); }
/* o laço das moças não mexe em quem está na festa */
if (typeof vl5Free === 'function') { Nae.gancho('vl5Free', 'veludo.vl5Free-veludo5', function (next, id, now) { if (S.vlParty && Object.values(S.vlParty).some(P => P.girls.includes(id))) return false; return next(id, now); }, 9000); }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.companhia-suite', function (next, p, T, n) { next(p, T, n); if (T && T.menu === 'comp') { const C = vl6Can(p); if (C) Net.toOne(p.id, { t: 'vl6can', n: C.n, cost: C.cost, suite: C.suite ? 1 : 0, price: VL_SUITE.price }); } }, 8800); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.festa', function (next, p, m) { if (m && m.a === 'party') { vl6Start(p); return; } if (m && m.a === 'p6') { vl6Msg(p, String(m.k || '')); return; } return next(p, m); }, 9010); }

// ---------------- CLIENTE ----------------
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo5', function (next, m, now) {
  if (m.t === 'vl6can') { const d = $('tequip'); if (d && d.classList.contains('vel-panel')) { let box = d.querySelector('.vel-party'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-party';
      box.innerHTML = '<div class="vel-sub">Festa na suíte</div><div class="est-cost">Leve as ' + m.n + (m.n > 1 ? ' moças' : ' moça') + ' da mesa para a suíte: bebidas, música e dança, a banheira de cobre e a cama. Por moça: 60, 150 ou 270 (a suíte já inclui uma companhia).' + (m.suite ? '' : ' <b>Precisa da suíte</b> (' + m.price + ' de ouro, com a Mirela).') + '</div><div class="tq-btns"><button class="est-btn" data-pt' + (m.suite ? '' : ' disabled') + '>🌙 Festa na suíte<small>' + m.cost + ' de ouro</small></button></div>';
      d.appendChild(box); velBtn(d, '[data-pt]', () => ({ a: 'party' })); } return true; }
  if (m.t === 'vl6ui') { let d = document.getElementById('vl6-ui'); if (!m.on) { if (d) d.remove(); return true; } if (!d) { d = document.createElement('div'); d.id = 'vl6-ui'; d.className = 'aff-box'; document.body.appendChild(d); }
    const inTub = m.stage === 'tub', inBed = m.stage === 'bed';
    d.innerHTML = '<div class="aff-h">🌙 Festa na suíte</div><div class="aff-row"><button type="button" data-k="round">🍾 Rodada (' + m.round + ')</button><button type="button" data-k="dance">🎶 Música e dança</button></div><div class="aff-row"><button type="button" data-k="tub">' + (inTub ? '🛁 Sair da banheira' : '🛁 Banheira') + '</button><button type="button" data-k="bed"' + (inBed ? ' disabled' : '') + '>🌙 Para a cama</button><button type="button" data-k="end">Encerrar</button></div><div class="aff-ft">' + (inBed ? 'Deitados juntos; levante quando quiser.' : inTub ? 'Na banheira de cobre. Andar para fora sai do banho.' : 'Na sala da suíte. O 💞 Afeto também funciona com elas.') + '</div>';
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => Net.send({ t: 'vel', a: 'p6', k: b.dataset.k })); return true; }
  if (m.t === 'vl6bath') { const e = m.w === 'n' ? G.npcs[m.id] : G.players[m.id]; if (e) e.vl6Bath = m.on ? { t0: now, mode: 'seat' } : null; return true; }
  return next(m, now); }, 9000); }
/* banho na banheira de cobre da suíte: o corpo aparece dentro d'água (fora dos gestos de casal, que já se desenham assim) */
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'veludo.drawHeroEntity-veludo5', function (next, ctx, e, sx, sy, now) {
  if (e && e.vl6Bath && !e._vl6In && typeof drawBath === 'function' && R3.ok) { const inPair = (e.aff && e.aff.w) || (G._affNN && G._affNN[e.id]) || Object.values(G.players).some(q => q.aff && q.aff.w === e.id);
    if (!inPair) { const old = e.bathing; e._vl6In = 1; e.bathing = e.vl6Bath; G._thb = 1; try { drawBath(ctx, e, sx, sy, now); } finally { G._thb = 0; e.bathing = old; e._vl6In = 0; } return; } }
  return next(ctx, e, sx, sy, now); }, 9000); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo7.js ===== */
// ============================================================
//  MESA DIVIDIDA, LORDES E MERCADORES (pedido de 26/11)
//  · Mesinhas abertas perto do palco (sem reserva): os reservados nas paredes ficam mais exclusivos.
//  · Mesa dividida: o dono do reservado convida outro jogador (👥 Mesa) ou o jogador pede à Mirela para sentar com
//    alguém; quem é convidado aceita ou recusa. O convidado senta, recebe as moças, paga as próprias bebidas, pede
//    bandeja e, se o dono der a festa na suíte, é chamado para subir junto.
//  · Lordes e mercadores ricos de outras mesas: convide para a sua mesa. O lorde aceita conforme o seu favor com a casa
//    dele (rival quase sempre recusa). Cada bebida (30) dá favor; depois da segunda ele pode soltar um segredo, mas quanto
//    mais você arranca, mais chance de ele perceber: ofendido, perde favor, levanta e o boato corre a cidade.
//    O mercador (20 por bebida) pode pagar uma comissão em ouro ou contar como andam os cofres de uma casa.
// ============================================================
const VL7 = { lordDrink: 30, mercDrink: 20, favor: 3, drunk: 6, gift: [60, 150], askMs: 30000, declMs: 600000 };
const VL7_MERC = [['Mestre Orlan, da guilda dos tecelões', 'tecelões'], ['Dona Severa, armadora do porto', 'armadores'], ['Mestre Bartolo, mercador de especiarias', 'especiarias'], ['Senhor Quill, cambista da Rua do Ouro', 'cambistas'], ['Dona Isaura, comerciante de sedas', 'sedas'], ['Mestre Hoban, mercador de vinhos', 'vinhos']];
const VL7_L = { lordYes: ['Por que não? Uma taça não ofende ninguém.', 'Aceito. Mas quem paga é você.', 'Vamos ver se a conversa vale o vinho.'], lordNo: ['Não me sento com qualquer um.', 'Esta noite não.', 'Eu sei de que lado você está. Não, obrigado.'],
  mercYes: ['Negócios e vinho combinam.', 'Com prazer, com prazer!'], mercNo: ['Estou fechando um acordo aqui. Outra hora.'], cheers: ['À sua saúde!', 'Bom vinho, este.', 'Hum, você sabe receber.'], angry: ['Você acha que eu não percebo o que está fazendo?', 'Chega. Conheço esse tipo de pergunta.', 'Boa noite. E cuidado com a língua.'] };
const vl7Pick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
/* a mesa é minha: sou o dono ou fui aceito nela esta noite */
function vlBoothMine(p, c) { const B = vlBooths(); if (B.own[c] === estOwner(p)) return true; const Gs = B.guests && B.guests[c]; return !!(B.own[c] && Gs && Gs.includes(estOwner(p))); }
function vl7Guests(c) { const B = vlBooths(); B.guests = B.guests || {}; return B.guests[c] || (B.guests[c] = []); }
function vl7OwnerP(c) { const k = vlBooths().own[c]; return k ? Object.values(S.players).find(q => estOwner(q) === k) : null; }
function vl7SeatAt(p, c) { const fs = vl4FreeSeat(p, c) >= 0 ? vl4FreeSeat(p, c) : (() => { for (let k = 0; k < 4; k++) { const i = vlSeatOf(c, k); if (i >= 0 && !Object.values(S.players).some(o => dist(o.x, o.y, WORLD.seats[i].x, WORLD.seats[i].y) < 0.25)) return i; } return -1; })(); return fs; }
function vl7Sit(q, si) { const s = WORLD.seats[si]; if (!s) return; q.x = s.x; q.y = s.y; q.fl = 0; q.fb = -1; q.walking = false; Net.toOne(q.id, { t: 'tp', x: s.x, y: s.y, z: 0, fl: 0, fb: -1 }); Net.toOne(q.id, { t: 'velfx', k: 'sit', s: si }); }
/* convite (dono → jogador) e pedido (jogador → dono, pela Mirela) */
function vl7Ask(to, from, c, kind) { S.vl7Ask = S.vl7Ask || {}; S.vl7Ask[to.id] = { from: from.id, c, kind, t: Date.now() }; const Q = VL2.booths[c];
  Net.toOne(to.id, { t: 'vl7ask', kind, name: from.name, booth: Q ? Q.n : '', ms: VL7.askMs }); tell(from, kind === 'req' ? 'A Mirela leva o seu pedido a ' + to.name + '.' : 'Você convida ' + to.name + ' para o reservado ' + (Q ? Q.n : '') + '.'); }
function vl7Answer(p, ok) { const A = S.vl7Ask && S.vl7Ask[p.id]; if (!A) return; delete S.vl7Ask[p.id]; if (Date.now() - A.t > VL7.askMs) return; const o = S.players[A.from]; if (!o) return;
  if (A.kind === 'party') { if (!ok) { tell(o, p.name + ' não vai subir.'); return; } const S0 = vlSuiteRec(), nm = String(p.name || '').trim().toLowerCase(); if (!S0.g.includes(nm)) S0.g.push(nm); const P = S.vlParty && S.vlParty[o.id]; if (P) { P.guests = P.guests || []; if (!P.guests.includes(p.id)) P.guests.push(p.id); } tell(p, 'Você vai à festa na suíte de ' + o.name + '. Vá junto até o elevador.'); tell(o, p.name + ' sobe com vocês.'); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); } return; }
  const guest = A.kind === 'inv' ? p : o, host = A.kind === 'inv' ? o : p; if (!ok) { tell(A.kind === 'inv' ? o : o, (A.kind === 'inv' ? p.name + ' recusou o convite.' : p.name + ' preferiu não dividir a mesa.')); return; }
  if (vlBooths().own[A.c] !== estOwner(host)) return; const Gs = vl7Guests(A.c), gk = estOwner(guest); if (!Gs.includes(gk)) Gs.push(gk); if (typeof estateSave === 'function') estateSave();
  const si = vl7SeatAt(host, A.c); if (si >= 0) vl7Sit(guest, si); const Q = VL2.booths[A.c]; tell(guest, 'Você senta no reservado ' + (Q ? Q.n : '') + ' com ' + host.name + '. As moças vêm à mesa, e as bebidas que você aceitar saem do seu bolso.'); tell(host, guest.name + ' senta com você.'); }
/* ---- mercadores ricos nas mesinhas ---- */
function vl7OpenSeats() { const b = velB('velvet'), bi = vlBi(); if (!b) return []; return WORLD.seats.map((s, i) => [s, i]).filter(([s]) => s.bi === bi && s.vb == null && !(s.fl || 0) && (() => { const [u, v] = worldToLocal(b, s.x, s.y); return v > 6.4 && v < 8.1 && u > 2.5 && u < 10.1; })()).map(q => q[1]); }
function vl7MercTonight() { const d = estDay(), n = 2 + (vlHash(d, 61) < 0.5 ? 1 : 0), out = []; for (let k = 0; k < n; k++) out.push((Math.floor(vlHash(d, 62 + k) * VL7_MERC.length) + k * 2) % VL7_MERC.length); return [...new Set(out)]; }
function vl7MercTick(now) { const b = velB('velvet'); if (!b) return; const want = {}; S.vl7At = S.vl7At || {};
  if (vlOpen() && !vlClosed()) { const seats = vl7OpenSeats(); vl7MercTonight().forEach((mi, k) => { const id = 'vl_mc' + mi, si = seats[k]; if (si == null) return; want[id] = 1; const A = S.vl7At[id], s = WORLD.seats[A ? A.seat : si]; if (!s) return;
      let n = S.npcs[id]; if (!n) { n = { id, kind: 'vl_merc' + (mi % 3), name: VL7_MERC[mi][0], transient: true, court: 'praz', merc: VL7_MERC[mi][1], x: s.x, y: s.y, z: 0, fl: 0, fb: -1, hp: 150, maxHp: 150, downed: null, dead: false, dir: s.dir, sitting: 1 }; S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
      if (!n.dead && !n.downed && (Math.abs(n.x - s.x) > 0.05 || Math.abs(n.y - s.y) > 0.05)) { n.x = s.x; n.y = s.y; n.dir = s.dir; n.sitting = 1; } }); }
  for (const id in S.npcs) if (/^vl_mc/.test(id) && !want[id]) { delete S.vl7At[id]; visGone(S.npcs[id]); } }
/* ---- lorde convidado senta à sua mesa ---- */
if (typeof velNoblePost === 'function') { Nae.gancho('velNoblePost', 'veludo.velNoblePost-veludo5', function (next, n) { const A = S.vl7At && S.vl7At[n.id]; if (A) { const s = WORLD.seats[A.seat]; if (s) return { x: s.x, y: s.y, fl: 0, out: 1 }; } return next(n); }, 9000); }
/* quem está nas outras mesas (lordes nos reservados, mercadores nas mesinhas) e os jogadores da casa */
function vl7Cands(p) { const s = vl4BoothSeat(p), c = s ? s.vb : null, out = { players: [], npcs: [], mine: [] }; S.vl7At = S.vl7At || {};
  for (const q of Object.values(S.players)) { if (q === p || !vlInside(q) || (q.fl || 0)) continue; const qs = q.sit && vl4BoothSeat(q); if (qs && qs.vb === c) continue; out.players.push({ id: q.id, name: q.name }); }
  for (const n of Object.values(S.npcs)) { if (n.dead || n.downed || (n.fl || 0) || !vlInside(n)) continue; const lord = n.court === 'house' && n.hrole === 'lord', merc = /^vl_mc/.test(n.id); if (!lord && !merc) continue; const A = S.vl7At[n.id];
    if (A && A.pid === p.id) out.mine.push({ id: n.id, name: n.name, cost: lord ? VL7.lordDrink : VL7.mercDrink, drinks: A.drinks }); else if (!A) out.npcs.push({ id: n.id, name: n.name, lord: lord ? 1 : 0 }); }
  return out; }
function vl7InviteNpc(p, id) { const n = S.npcs[id], s = vl4BoothSeat(p), now = Date.now(); if (!n || !s || !vlBoothMine(p, s.vb)) return; S.vl7At = S.vl7At || {}; S.vl7Decl = S.vl7Decl || {}; if (S.vl7At[id]) return;
  if (now < (S.vl7Decl[id + ':' + p.id] || 0)) { tell(p, n.name + ' já recusou esta noite.'); return; }
  const lord = n.court === 'house' && n.hrole === 'lord'; let ch = 0.75;
  if (lord) { const F = ((hRec().favor[estOwner(p)] || {})[n.house]) || 0, vow = typeof infVow === 'function' ? infVow(p) : null, st = hRec().st[n.house], rel = vow && st && st.rel ? (st.rel[vow] || 0) : 0; ch = Math.max(0.08, Math.min(0.92, 0.3 + F / 120)); if (vow && vow !== n.house && rel < -25) ch *= 0.3; }
  if (Math.random() >= ch) { S.vl7Decl[id + ':' + p.id] = now + VL7.declMs; empSay(n, vl7Pick(lord ? VL7_L.lordNo : VL7_L.mercNo)); tell(p, n.name + ' recusa o convite.'); return; }
  const si = vl7SeatAt(p, s.vb); if (si < 0) { tell(p, 'Não há lugar livre no seu reservado.'); return; } S.vl7At[id] = { pid: p.id, c: s.vb, seat: si, drinks: 0, sus: 0, lord: lord ? 1 : 0, t: now };
  if (!lord) { const q = WORLD.seats[si]; n.x = q.x; n.y = q.y; n.dir = q.dir; n.sitting = 1; }
  empSay(n, vl7Pick(lord ? VL7_L.lordYes : VL7_L.mercYes)); tell(p, n.name + ' aceita e senta à sua mesa. Pague bebidas pelo botão 👥 Mesa: ' + (lord ? 'cada uma (' + VL7.lordDrink + ') dá favor com a casa dele, e depois da segunda ele pode soltar um segredo. Cuidado: quanto mais você arranca, mais ele desconfia.' : 'cada uma custa ' + VL7.mercDrink + '; mercador contente às vezes paga uma comissão ou conta como andam os cofres de uma casa.')); }
function vl7Leave(id, say) { const A = S.vl7At && S.vl7At[id], n = S.npcs[id]; if (!A) return; delete S.vl7At[id]; if (n && say) empSay(n, say); if (n && /^vl_mc/.test(id)) n.x += 0.001; }
function vl7Drink(p, id) { const A = S.vl7At && S.vl7At[id], n = S.npcs[id], now = Date.now(); if (!A || A.pid !== p.id || !n) return; const cost = A.lord ? VL7.lordDrink : VL7.mercDrink; if ((p.gold || 0) < cost) { tell(p, 'A bebida custa ' + cost + ' de ouro.'); return; } if (now < (A.next || 0)) { tell(p, n.name + ' ainda está com o copo cheio.'); return; }
  p.gold -= cost; A.drinks++; A.next = now + 8000; sendStat(p); empSay(n, vl7Pick(VL7_L.cheers)); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'cheer', ms: 1400 });
  if (A.lord) { const hid = n.house, H = HOUSE_BY[hid]; hFavor(p, hid, VL7.favor, 'bebida com ' + n.name);
    if (A.drinks >= 2) { const L = secList(p), left = ['plan', 'gold', 'power', 'crown', 'rel'].filter(k => !L.some(s => s.h === hid && s.k === k));
      if (A.sus > 0 && Math.random() < 0.12 * A.sus + 0.04 * (A.drinks - 2)) { hFavor(p, hid, -12, n.name + ' percebeu que você arrancava segredos'); vl7Leave(id, vl7Pick(VL7_L.angry)); if (typeof repAdd === 'function') repAdd(p, 'nobres', -2, 'tentou arrancar segredos de um lorde na Casa de Veludo');
        for (const q of Object.values(S.players)) if (q.id !== p.id) tell(q, 'Corre na cidade: ' + p.name + ' tentou arrancar segredos de ' + n.name + ' na Casa de Veludo.'); return; }
      if (left.length && Math.random() < 0.22 + 0.12 * (A.drinks - 2)) { A.sus++; secGive(p, hid, left[Math.floor(Math.random() * left.length)], 'com o vinho, ' + n.name + ' falou demais'); } }
    if (A.drinks >= VL7.drunk) vl7Leave(id, 'Bebi demais… boa noite.'); return; }
  if (A.drinks >= 2 && !A.gift && Math.random() < 0.45) { A.gift = 1; if (Math.random() < 0.35) { const h = HOUSES[Math.floor(Math.random() * HOUSES.length)]; secGive(p, h.id, 'gold', 'o mercador conta como andam os cofres'); } else { const g = Math.round(VL7.gift[0] + Math.random() * (VL7.gift[1] - VL7.gift[0])); p.gold += g; sendStat(p); tell(p, n.name + ' gostou da conversa e paga uma comissão por um negócio que você indicou: ' + g + ' de ouro.'); } }
  else if (A.drinks >= 3 && Math.random() < 0.08) vl7Leave(id, vl7Pick(VL7_L.angry));
  if (A.drinks >= VL7.drunk) vl7Leave(id, 'Chega por hoje. Boa noite!'); }
/* convidado deixa a mesa: levantou ou saiu da casa (o lorde/mercador volta ao lugar dele) */
function vl7Tick(now) { if (!S.estate) return; vl7MercTick(now); S.vl7At = S.vl7At || {};
  for (const id in S.vl7At) { const A = S.vl7At[id], p = S.players[A.pid], s = p && p.sit ? vl4BoothSeat(p) : null; if (!p || !s || s.vb !== A.c || !vlOpen()) vl7Leave(id, 'Bem, volto para a minha mesa.'); }
  /* botão 👥 Mesa para quem está sentado num reservado seu (dono ou convidado) */
  for (const p of Object.values(S.players)) { const s = p.sit && typeof vl4BoothSeat === 'function' ? vl4BoothSeat(p) : null, on = !!(s && vlBoothMine(p, s.vb)), own = !!(s && vlBooths().own[s.vb] === estOwner(p)); const key = on ? (own ? 2 : 1) : 0; if (key !== (p._vl7Seat | 0)) { p._vl7Seat = key; Net.toOne(p.id, { t: 'vl7seat', on: key ? 1 : 0, own: own ? 1 : 0 }); } } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.mesa-dividida', function (next, now) { next(now); if (!S.estate || now - (S.vl7T || 0) < 900) return; S.vl7T = now; try { vl7Tick(now); vl7PartyGuests(now); } catch (e) { console.warn('veludo7', e); } }, 9020); }
/* festa na suíte: os convidados da mesa são chamados e sobem junto */
function vl7PartyGuests(now) { for (const pid in S.vlParty || {}) { const P = S.vlParty[pid], o = S.players[pid]; if (!o) continue;
    if (!P.gAsk) { P.gAsk = 1; const B = vlBooths(); let c = null; for (const k in B.own) if (B.own[k] === estOwner(o)) c = +k; if (c == null) continue; for (const gk of vl7Guests(c)) { const q = Object.values(S.players).find(x => estOwner(x) === gk); if (q && q.id !== o.id && vlInside(q)) vl7Ask(q, o, c, 'party'); } }
    if (P.stage === 'up' && !P.gTp) { P.gTp = 1; const b = velB('velvet'), bi = vlBi(), [ex, ey] = localToWorld(b, 10, 3); for (const qid of P.guests || []) { const q = S.players[qid]; if (!q || (q.fl || 0) !== 0 || dist(q.x, q.y, ex, ey) > 3.2) continue; const [x, y] = localToWorld(b, 10.6, 3.4); q.fl = 3; q.fb = bi; q.x = x; q.y = y; q.sit = null; Net.toOne(q.id, { t: 'tp', x, y, z: 0, fl: 3, fb: bi }); tell(q, 'Você sobe com eles para a suíte.'); } } } }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.mesas-de-outros', function (next, p, T, n) { next(p, T, n); if (T && T.menu === 'host') { const B = vlBooths(), L = []; for (const c in B.own) { const o = vl7OwnerP(+c); if (o && o.id !== p.id && !vlBoothMine(p, +c)) L.push({ c: +c, n: VL2.booths[c].n, who: o.name }); } if (L.length) Net.toOne(p.id, { t: 'vl7booths', l: L }); } }, 8810); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.mesa-dividida', function (next, p, m) { const now = Date.now();
  if (m && m.a === 'vl7c') { if (p.sit && vl4BoothSeat(p) && vlBoothMine(p, vl4BoothSeat(p).vb)) Net.toOne(p.id, Object.assign({ t: 'vl7cands' }, vl7Cands(p))); return; }
  if (m && m.a === 'vl7p') { const q = S.players[m.id], s = p.sit ? vl4BoothSeat(p) : null; if (!q || !s || vlBooths().own[s.vb] !== estOwner(p) || !vlInside(q)) { tell(p, 'Só o dono do reservado convida jogadores.'); return; } vl7Ask(q, p, s.vb, 'inv'); return; }
  if (m && m.a === 'vl7n') { vl7InviteNpc(p, String(m.id || '')); return; }
  if (m && m.a === 'vl7d') { vl7Drink(p, String(m.id || '')); return; }
  if (m && m.a === 'vl7ans') { vl7Answer(p, !!m.ok); return; }
  if (m && m.a === 'vl7req') { const n = velStaffNear(p, 'vl_mirela'), o = vl7OwnerP(m.c | 0); if (!n || !o) return; empSay(n, 'Vou perguntar, querido. Um momento.'); vl7Ask(o, p, m.c | 0, 'req'); return; }
  /* bandeja pedida pelo convidado: vale como se a mesa fosse dele */
  if (m && m.a === 'tray') { const s = p.sit && vl4BoothSeat(p); if (s && vlBoothMine(p, s.vb) && vlBooths().own[s.vb] !== estOwner(p)) { const B = vlBooths(), o = B.own[s.vb]; B.own[s.vb] = estOwner(p); try { return next(p, m); } finally { B.own[s.vb] = o; } } }
  return next(p, m); }, 9020); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  const merc = (c1, c2, hair, skin, o) => () => Object.assign(heroLook('mage', 'adept', c1), { armor: 'robe', body: tone(c1), body2: tone(c2), accent: tone('#d4a94a'), trim: tone('#d4a94a'), head: 'none', hairStyle: 'short', hair: tone(hair), skin: tone(skin), weapon: null, cape: false, capeTone: null, shield: null }, o || {});
  NPC_LOOKS.vl_merc0 = merc('#3a2a5a', '#e8d8a8', '#5a4a3a', '#d8a880', { beard: tone('#5a4a3a') }); NPC_LOOKS.vl_merc1 = merc('#1e4a3a', '#f0e0b0', '#2a1a12', '#b8845a'); NPC_LOOKS.vl_merc2 = merc('#6a3a12', '#e8c890', '#b8b0a0', '#e0b890', { beard: tone('#b8b0a0') });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_merc0: 'mage', vl_merc1: 'mage', vl_merc2: 'mage' }); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo5-2', function (next, m, now) {
  if (m.t === 'vl7seat') { let b = document.getElementById('vl7-btn'); if (!m.on) { if (b) b.remove(); const p = document.getElementById('vl7-panel'); if (p) p.remove(); return true; } if (!b) { b = document.createElement('button'); b.id = 'vl7-btn'; b.className = 'vl-tray vl7-btn'; b.textContent = '👥 Mesa'; b.style.bottom = '166px'; b.onclick = () => Net.send({ t: 'vel', a: 'vl7c' }); document.body.appendChild(b); } return true; }
  if (m.t === 'vl7cands') { let d = document.getElementById('vl7-panel'); if (d) d.remove(); d = document.createElement('div'); d.id = 'vl7-panel'; d.className = 'aff-box';
    const row = (lab, a, id, small) => '<button type="button" data-a="' + a + '" data-id="' + id + '">' + lab + (small ? '<small> ' + small + '</small>' : '') + '</button>';
    d.innerHTML = '<div class="aff-h">👥 Sua mesa</div>' + (m.mine.length ? '<div class="aff-ft">À sua mesa:</div><div class="aff-row">' + m.mine.map(q => row('🍷 Bebida para ' + escAff(q.name.split(',')[0]), 'vl7d', q.id, '(' + q.cost + ')')).join('') + '</div>' : '') +
      (m.npcs.length ? '<div class="aff-ft">Nas outras mesas:</div><div class="aff-row">' + m.npcs.map(q => row((q.lord ? '👑 ' : '💰 ') + 'Convidar ' + escAff(q.name.split(',')[0]), 'vl7n', q.id)).join('') + '</div>' : '') +
      (m.players.length ? '<div class="aff-ft">Jogadores na casa:</div><div class="aff-row">' + m.players.map(q => row('Convidar ' + escAff(q.name), 'vl7p', q.id)).join('') + '</div>' : '') +
      (!m.mine.length && !m.npcs.length && !m.players.length ? '<div class="aff-ft">Ninguém para convidar agora.</div>' : '') + '<div class="aff-row"><button type="button" data-x>Fechar</button></div>';
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'vel', a: b.dataset.a, id: b.dataset.id }); if (b.dataset.a !== 'vl7d') d.remove(); else setTimeout(() => Net.send({ t: 'vel', a: 'vl7c' }), 400); }); d.querySelector('[data-x]').onclick = () => d.remove(); document.body.appendChild(d); return true; }
  if (m.t === 'vl7ask') { const old = document.getElementById('vl7-ask'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'vl7-ask'; d.className = 'aff-box ask';
    const txt = m.kind === 'inv' ? escAff(m.name) + ' convida você para o reservado ' + escAff(m.booth) + '.' : m.kind === 'req' ? escAff(m.name) + ' pede para sentar no seu reservado ' + escAff(m.booth) + '.' : escAff(m.name) + ' chama você para a festa na suíte.';
    d.innerHTML = '<div class="aff-h">👥 ' + txt + '</div><div class="aff-row"><button type="button" class="ok" data-a="1">Aceitar</button><button type="button" data-a="0">Recusar</button></div>';
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'vel', a: 'vl7ans', ok: +b.dataset.a }); d.remove(); }); document.body.appendChild(d); setTimeout(() => d.remove(), m.ms || 30000); return true; }
  if (m.t === 'vl7booths') { const d = $('tequip'); if (d && d.classList.contains('vel-panel')) { let box = d.querySelector('.vel-share'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-share';
      box.innerHTML = '<div class="vel-sub">Dividir uma mesa</div><div class="est-cost">A Mirela pergunta ao dono se você pode sentar com ele.</div><div class="tq-btns">' + m.l.map(q => '<button class="est-btn" data-rq="' + q.c + '">Sentar com ' + escAff(q.who) + '<small>reservado ' + escAff(q.n) + '</small></button>').join('') + '</div>';
      d.appendChild(box); velBtn(d, '[data-rq]', b => ({ a: 'vl7req', c: +b.dataset.rq })); } return true; }
  return next(m, now); }, 9010); }
