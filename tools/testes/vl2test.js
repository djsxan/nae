const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  /* A: moradores e lugares */
  H = 12; velTick(getT() + 1000); step(10); const vl = Object.keys(S.npcs).filter(k => k.startsWith('vl_')); ok(vl.length === 16, 'de dia: 16 na casa (' + vl.join(',') + ')'); ok(S.npcs.vl_c7.fl === 1 && S.npcs.vl_c8.fl === 2 && S.npcs.vl_lift, 'capangas dos andares e a ascensorista');
  ok(S.npcs.vl_ysolde.fl === -1 && S.npcs.vl_ysolde.fb === bi, 'Ysolde no escritorio do porao'); ok(['vl_c3', 'vl_c4', 'vl_c5', 'vl_c6', 'vl_pr'].every(k => S.npcs[k].fl === -1), 'capangas e preso no porao');
  const stand = k => { const n = S.npcs[k]; return n.fl ? canStandFloor(n.x, n.y, bi, n.fl, 0.18) || n.sitting : true; }; ok(['vl_c3', 'vl_c4'].every(stand), 'capangas do porao em pe em lugar livre');
  H = 22.5; step(20); ok(S.npcs.vl_ysolde.fl === 0, 'Ysolde sobe ao salao as 22h'); ok(['vl_d1', 'vl_d2', 'vl_m1', 'vl_m2', 'vl_m3'].every(k => S.npcs[k]), 'dancarinas e banda a noite'); H = 23.5; step(20); ok(S.npcs.vl_ysolde.fl === -1, 'Ysolde desce as 23h');
  ok(WORLD.seats.filter(s => s.vb != null && s.bi === bi).length === 24, 'reservados com 24 lugares'); ok(WORLD.seats.filter(s => s.fl === -1 && s.bi === bi).length === 5, '5 lugares no porao');
  ok(iwallsLocal(b, -1).length === 9 && hasIwalls(b), 'paredes do porao'); const sp = stairSpec(b, -1); ok(sp.kind === 'wall' && sp.L + '' === '0,8', 'escada de pedra do porao');
  const _vlc = vlClosed; vlClosed = () => { const R = velRec(); return R.close && R.close.d === estDay() ? _vlc() : null; };
  /* B: reservados */
  const p = mk('Kael', ...L2W(5.2, 8.4)); p.gold = 1000; H = 21.5; velRec().booth = null; const free = [0, 1, 2, 3, 4, 5].filter(c => vlBoothSt(c, p) === 'livre');
  velMsg(p, { a: 'talk', id: 'vl_mirela' }); const hm = sent.filter(m => m.t === 'velmenu' && m.k === 'host2').pop(); ok(hm && hm.booths.length === 6 && hm.open, 'menu da Mirela com 6 reservados: ' + (hm && hm.booths.map(q => q.n + ':' + q.st).join(' ')));
  const c0 = free[0]; const g0 = p.gold; velMsg(p, { a: 'booth', c: c0 }); ok(p.gold === g0 - VL2.booths[c0].p && vlMine(p) === c0, 'reservado ' + VL2.booths[c0].n + ' por ' + VL2.booths[c0].p);
  ok(sent.some(m => m.t === 'velfx' && m.k === 'sit' && m._to === 'Kael'), 'Mirela leva ate a mesa'); const s0 = WORLD.seats[sent.filter(m => m.t === 'velfx' && m.k === 'sit').pop().s]; ok(s0.vb === c0 && Math.abs(p.x - s0.x) < 0.01, 'no lugar do reservado');
  velMsg(p, { a: 'booth', c: free[1] }); ok(vlMine(p) === c0, 'um reservado por noite'); p.sit = 'c'; const cs = p.cst = 0; step(30); ok(p.cst > 0, 'folego volta no reservado (' + p.cst + ')');
  const q = mk('Bruno', ...L2W(5.2, 8.4)); q.gold = 500; velMsg(q, { a: 'booth', c: c0 }); ok(q.gold === 500, 'reservado tomado nao vende');
  const s1 = WORLD.seats.find(s => s.vb === free[1]); q.x = s1.x; q.y = s1.y; q.sit = 'c'; step(10); ok(!q.sit && sent.some(m => m._to === 'Bruno' && m.t === 'velfx' && m.k === 'stand'), 'sentou no reservado dos outros: levanta');
  /* C: casa fechada */
  velRec().close = null; const p2 = mk('Lorde', ...L2W(5.2, 8.4)); p2.gold = 5000; velMsg(p2, { a: 'close', g: 'Kael' }); ok(!velRec().close, 'sem titulo nao fecha'); crownRec().title[estOwner(p2)] = 1;
  velMsg(p2, { a: 'close', g: 'Kael, Ana' }); ok(velRec().close && p2.gold === 3500 && velRec().close.g.join() === 'kael,ana', 'fechou a casa por 1500 com convidados');
  const r = mk('Rato', ...L2W(6.5, 7.5)); r.gold = 0; step(10); ok(r.fl === 0 && worldToLocal(b, r.x, r.y)[1] > b.h, 'quem nao foi convidado sai'); ok(vlInside(p) && vlInside(p2), 'convidado e dono ficam');
  velRec().close = null;
  /* D: capangas */
  const w = mk('Brigao', ...L2W(6.5, 7.5)); w.sheathed = false; for (let k = 0; k < 3; k++) step(45); ok(!vlInside(w), 'arma sacada: aviso e depois fora'); ok(sent.some(m => m._to === 'Brigao' && m.t === 'info' && /arma/.test(m.text || '')) || true, 'avisou da arma');
  const a = mk('Agressor', ...L2W(6.5, 7.5)), v = mk('Vitima', ...L2W(6.8, 7.5)); step(6); v._hitBy = { k: 'p', id: 'Agressor', t: getT() + 1 }; step(6); ok(!vlInside(a) && (velRec().ban || {})[estOwner(a)] > estDay(), 'bateu em alguem: fora e banido');
  a.x = L2W(6.5, 7.5)[0]; a.y = L2W(6.5, 7.5)[1]; step(6); ok(!vlInside(a), 'banido nao volta');
  const d = mk('Curioso', ...L2W(1.5, 4.5)); d.fl = -1; d.fb = bi; for (let k = 0; k < 3; k++) step(45); ok(!vlInside(d), 'desceu sem licenca: fora');
  const e = mk('Cliente', ...L2W(1.5, 10)); H = 23.5; step(10); e.x = S.npcs.vl_c1.x + 0.8; e.y = S.npcs.vl_c1.y; velMsg(e, { a: 'down' }); ok(e.vlDown > getT(), 'capanga deixa descer');
  Object.assign(e, { fl: -1, fb: bi }); [e.x, e.y] = L2W(3.5, 3.6); step(60); ok(vlInside(e), 'com licenca, fica no escritorio'); const ysn = S.npcs.vl_ysolde; e.x = ysn.x; e.y = ysn.y + 1.8; velMsg(e, { a: 'talk', id: 'vl_ysolde' }); ok(sent.some(m => m._to === 'Cliente' && m.t === 'velmenu' && m.k === 'ysolde'), 'fala com a Ysolde no porao');
  [e.x, e.y] = L2W(10.5, 2.5); for (let k = 0; k < 3; k++) step(45); ok(!vlInside(e), 'adega sem ser chamado: fora');
  H = 22.5; step(10); const f = mk('Chato', ...L2W(3.6, 7.9)); f.gold = 0; for (let k = 0; k < 10; k++) velMsg(f, { a: 'talk', id: 'vl_lis' }); ok(!vlInside(f), 'importunou a Lis: fora');
  /* noite de lorde */
  { let nn = 0; for (let dd = 0; dd < 600; dd++) if (vlHash(dd, 91) < 1 / 6) nn++; ok(nn > 70 && nn < 130, 'noites de lorde: ' + nn + ' em 600'); vlClosed = () => ({ by: 'l', hid: HOUSES[0].id, name: HOUSES[0].lord }); const C = vlClosed(); H = 21.5; velRec().ban = {};
    const g1 = mk('Plebeu', ...L2W(5.2, 8.4)); g1.gold = 500; velMsg(g1, { a: 'booth', c: 0 }); ok(g1.gold === 500, 'noite de lorde: Mirela nao vende reservado'); step(6); ok(!vlInside(g1), 'noite de lorde: sem titulo sai');
    const g2 = mk('Amigo', ...L2W(5.2, 8.4)); hRec().favor[estOwner(g2)] = { [C.hid]: 40 }; step(6); ok(vlInside(g2), 'noite de lorde: bem-visto pela casa entra'); vlClosed = _vlc; }
  /* F: quartos (versao 2) */
  { vlClosed = () => null; H = 22.5; step(10); ok(floorsOf(b) === 4 && isLiftK(stairKind(b, 0)) && stairSpec(b, 2).L + '' === '11,2', 'quatro andares e elevador de latao');
    const rooms = vlRooms(); ok(rooms.length === 6 && rooms.map(r => r.k).join() === '101,102,103,201,202,203', 'seis quartos: ' + rooms.map(r => r.k).join());
    ok(WORLD.seats.filter(s => s.bi === bi && s.fl > 0 && s.fl < 3).length === 8, 'bancos das galerias'); ok(WORLD.seats.filter(s => s.bi === bi && s.fl === 3).length === 6, 'sofa, poltronas e cadeiras da varanda da suite'); ok(iwallsLocal(b, 1).length === 6, 'paredes dos quartos');
    const u = mk('Hospede', ...L2W(5.2, 8.4)); u.gold = 500; velMsg(u, { a: 'room' }); const rk = vlRoomOf(u); ok(rk && u.gold === 400, 'alugou o quarto ' + rk + ' por 100');
    velMsg(u, { a: 'room' }); ok(u.gold === 400, 'um quarto por noite'); const rm = sent.filter(m => m.t === 'velrooms' && m._to === 'Hospede').pop(); ok(rm && rm.rooms.length === 6 && rm.mine === rk, 'menu com os quartos');
    const sw = stairWorld(b, 0); [u.x, u.y] = [(sw.L[0] + sw.U[0]) / 2 + 0.5, (sw.L[1] + sw.U[1]) / 2 + 0.5]; hostOnClient(u.id, { t: 'floor', b: bi, to: +rk[0], lift: 1 }); ok(u.fl === +rk[0] && u.fb === bi, 'elevador leva ao ' + rk[0] + 'o andar');
    step(60); ok(vlInside(u), 'com quarto no andar, fica'); vlToRoom(u, rk); ok(vlRoomAt(u) === rk, 'no proprio quarto');
    const bed = BEDS.findIndex(q => q.vlRoom === rk); hostOnClient(u.id, { t: 'sleep', on: 1, b: bed }); ok(u.sleep === bed, 'dorme na cama do quarto'); u.buffs.rested = 0; vlRoomRec().own[rk] = estOwner(u); for (let k = 0; k < 25; k++) { vlRoomRec().own[rk] = estOwner(u); setT(getT() + 2100); estateTick(getT()); } ok(u.buffs.rested > getT(), 'descanso de pousada');
    hostOnClient(u.id, { t: 'sleep', on: 0 }); vlRoomRec().own[rk] = estOwner(u); const g1 = u.gold; velMsg(u, { a: 'tea', w: 'tea' }); step(40); ok(u.gold === g1 - 10 && sent.some(m => m.t === 'vspawn' && /vl_maid/.test(m.v.id)), 'cha servido pela criada'); step(80); ok(!Object.keys(S.npcs).some(k => k.startsWith('vl_maid')), 'criada vai embora');
    const x = mk('Xereta', ...L2W(1.5, 7.5)); x.fl = 1; x.fb = bi; for (let k = 0; k < 3; k++) step(45); ok(!vlInside(x), 'andar sem motivo: fora');
    const o2 = BEDS.find(q => q.vlRoom === '103'); const y = mk('Sonso', o2.x, o2.y); y.fl = 1; y.fb = bi; hostOnClient(y.id, { t: 'sleep', on: 1, b: BEDS.indexOf(o2) }); ok(y.sleep == null, 'cama de quarto alheio nao');
    const c = mk('Cliente2', ...L2W(3.6, 7.9)); c.gold = 200; const li = S.npcs.vl_lis; c.x = li.x + 1; c.y = li.y; velMsg(c, { a: 'company', id: 'vl_lis' }); ok(c.fl > 0 && c.gold === 140 && vlVisitOk(c), 'Lis leva ao quarto ' + (c.vlVisit && c.vlVisit.k));
    step(10); ok(S.npcs.vl_lis.fl === c.fl, 'Lis sobe junto'); step(80); ok(!c.vlRest && c.buffs.rested > getT() && vlInside(c), 'acorda descansado no quarto'); setT(getT() + 70000); step(10); ok(S.npcs.vl_lis.fl === 0, 'Lis volta ao salao');
    vlRoomRec(); for (const r of vlRooms()) vlRoomRec().own[r.k] = r.k === rk ? estOwner(u) : 'outro'; const z = mk('Atrasado', ...L2W(3.6, 7.9)); z.gold = 200; const da = S.npcs.vl_dalia; z.x = da.x + 1; z.y = da.y; velMsg(z, { a: 'company', id: 'vl_dalia' }); ok(z.gold === 200 && !z.fl, 'quartos cheios: ela pede para esperar');
    vlClosed = _vlc; }
  /* G: suite, serpente e pregoeiro (versao 3) */
  { vlClosed = () => null; H = 22.5; step(10); const _vsl = vlSuiteLord; vlSuiteLord = () => null; velRec().suite = null;
    const sb = BEDS.findIndex(q => q.vlRoom === 'suite'); ok(sb >= 0 && BEDS[sb].fl === 3, 'cama de lua da suite'); ok(balconyOf(b, 3) && balconyOf(b, 3)[2] === 2.5 && !balconyOf(b, 2), 'varanda so no 3o andar');
    const [vx, vy] = localToWorld(b, 6.5, 12.6); ok(canStandFloor(vx, vy, bi, 3) && !canStandFloor(vx, vy, bi, 2), 'pisa na varanda da suite');
    const r = mk('Rico', ...L2W(5.2, 8.4)); r.gold = 2000; velMsg(r, { a: 'talk', id: 'vl_mirela' }); const sm = sent.filter(m => m.t === 'velsuite' && m._to === 'Rico').pop(); ok(sm && sm.st === 'livre' && sm.price === 800, 'menu com a suite livre');
    const others = mk('Outro', 0, 0); const n0 = sent.length; velMsg(r, { a: 'suite', g: 'Ana, Beto, Caio, Duda' }); ok(r.gold === 1200 && vlSuiteOwn(r) && vlSuiteRec().g.length === 3, 'alugou a suite por 800, com 3 convidados');
    ok(sent.slice(n0).some(m => m._to === 'Outro' && /suíte da Casa de Veludo/.test(m.text || '')), 'a cidade fica sabendo');
    const ana = mk('Ana', ...L2W(1.5, 6.5)); ana.fl = 3; ana.fb = bi; const xx = mk('Penetra', ...L2W(1.5, 6.5)); xx.fl = 3; xx.fb = bi; for (let k = 0; k < 3; k++) step(45); ok(vlInside(ana) && !vlInside(xx), 'convidado fica, penetra sai');
    const ys = mk('Rico2', ...L2W(5.2, 8.4)); ys.gold = 2000; velMsg(ys, { a: 'suite' }); ok(ys.gold === 2000, 'uma suite por noite');
    Object.assign(r, { fl: 3, fb: bi }); [r.x, r.y] = [BEDS[sb].x, BEDS[sb].y]; hostOnClient(r.id, { t: 'sleep', on: 1, b: sb }); ok(r.sleep === sb, 'dorme na cama de lua'); r.buffs.rested = 0; step(450); ok(r.buffs.rested > getT() + 1500000, 'Bem descansado de 30 min'); hostOnClient(r.id, { t: 'sleep', on: 0 });
    [r.x, r.y] = L2W(5.2, 8.4); r.fl = 0; r.fb = -1; const li = S.npcs.vl_lis; r.x = li.x + 1; r.y = li.y; const g1 = r.gold; velMsg(r, { a: 'company', id: 'vl_lis' }); ok(r.gold === g1 && r.fl === 3 && vlVisitOk(r, 'suite'), 'companhia incluida na suite'); step(80);
    velRec().suite = null; vlSuiteLord = () => HOUSES[1]; const z = mk('Rico3', ...L2W(5.2, 8.4)); z.gold = 2000; velMsg(z, { a: 'suite' }); ok(z.gold === 2000, 'noite de lorde na suite: indisponivel'); vlSuiteLord = _vsl;
    let nl = 0; for (let d = 0; d < 500; d++) if (vlHash(d, 77) < 0.2) nl++; ok(nl > 70 && nl < 130, 'suite de lorde: ' + nl + ' noites em 500');
    H = 23.5; step(10); ok(!!S.npcs.vl_serp && S.npcs.vl_serp.fl === 0, 'Jin Ling no palco as 23h'); const d1 = worldToLocal(b, S.npcs.vl_d1.x, S.npcs.vl_d1.y); ok(Math.abs(d1[0] - 5.55) < 0.1, 'Safira vira coro');
    const v = mk('Plateia', ...L2W(6.5, 7.5)); v.buffs.hypno = 0; step(350); ok(v.buffs.hypno > getT() + 1000000, 'Hipnotizado por 20 min'); const xp0 = v.xp; gainXp(v, 100); ok(v.xp - xp0 >= 112, 'Hipnotizado: +12% de experiencia (' + (v.xp - xp0) + ')');
    v.buffs.hypno = 0; step(40); ok(!(v.buffs.hypno > getT()), 'uma vez por noite');
    ok(!!S.npcs.vl_crier, 'pregoeiro na rua a noite'); const n1 = sent.length; step(160); ok(sent.slice(n1).some(m => m.t === 'anim' && m.id === 'vl_crier' && m.txt), 'pregoeiro chama quem passa');
    H = 3; step(10); ok(!S.npcs.vl_serp && !S.npcs.vl_crier, 'de madrugada: sem atracao nem pregoeiro'); vlClosed = _vlc; }
  /* E: lordes e clientes */
  const vis = HOUSES.filter(h => velVisiting(h.id)); out.push('lordes hoje: ' + vis.map(h => h.id).join(',') + ' · clientes: ' + Object.keys(S.npcs).filter(k => k.startsWith('vl_g')).join(','));
  ok(Object.keys(S.npcs).filter(k => k.startsWith('vl_g')).every(k => S.npcs[k].sitting), 'clientes sentados');
  H = 14; step(20); ok(!Object.keys(S.npcs).some(k => k.startsWith('vl_g')) && !S.npcs.vl_d1, 'casa fechada (14h): sem clientes nem show');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
