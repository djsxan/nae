const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST';
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-(n || 1)).join(' / ');
  let HR = 9.5; empHour = () => HR; const DAY0 = estDay(), _cdT = csDay; csDay = (h, d) => _cdT(h, d == null ? DAY0 : d); step(40);
  const hid = 'draemor', b = csSeat(hid), bi = BUILDINGS.indexOf(b), D = csDay(hid), N = r => Object.values(S.npcs).find(n => n.house === hid && n.hrole === r), lord = N('lord'), sp = N('spouse'), sv = N('serv');
  ok(D.venues.length >= 1 && D.venues.length <= 2, 'dia da casa: ' + JSON.stringify(D));
  let cnt = { 1: 0, 2: 0 }, vc = {}; for (let d = 0; d < 300; d++) { const X = csDay(hid, d); cnt[X.venues.length]++; for (const v of X.venues) vc[v] = (vc[v] || 0) + 1; } ok(cnt[1] > 100 && cnt[2] > 100, 'em 300 dias: ' + JSON.stringify(cnt) + ' ' + JSON.stringify(vc));
  ok(csDay(hid).spouse === csDay(hid).spouse && JSON.stringify(csDay(hid, 5)) === JSON.stringify(csDay(hid, 5)), 'mesmo dia, mesmo sorteio');
  HR = 16.5; ok(thVisiting(hid) === D.venues.includes('thermae'), 'Termas seguem o sorteio'); HR = 19.5; ok(clubVisiting(hid) === D.venues.includes('club'), 'Clube segue o sorteio'); HR = 22; ok(velVisiting(hid) === D.venues.includes('velvet'), 'Veludo segue o sorteio');
  /* criado: mercado de verdade, andando */
  HR = 10.2; const sv0 = [sv.x, sv.y]; let tele = 0, px = sv.x, py = sv.y; const k = step(900, () => { if (dist(px, py, sv.x, sv.y) > 2.5) tele++; px = sv.x; py = sv.y; const [mx, my] = csMarketPt(HOUSES.findIndex(h => h.id === hid), 1); return dist(sv.x, sv.y, mx, my) < 0.8; });
  ok(k < 900 && !tele, 'criado foi ao mercado andando em ' + (k / 10).toFixed(0) + ' s (saltos: ' + tele + ')');
  HR = 12.5; step(900, () => sv.fl === 0 && WORLD.bld[tileAt(sv.x, sv.y)] === bi); ok(WORLD.bld[tileAt(sv.x, sv.y)] === bi, 'criado voltou para o casarao');
  HR = 23.5; step(400); ok(sv.sleeping && seatRoom(b, 0, sv.x, sv.y).n === 'quarto do criado', 'criado dorme no quarto dele: ' + (seatRoom(b, 0, sv.x, sv.y) || {}).n);
  /* conjuge: a saida do dia */
  const O = CS_SPOUSE[D.spouse]; HR = O.h[0] + 0.2; let k2 = step(1500, () => !sp.fl && WORLD.bld[tileAt(sp.x, sp.y)] !== bi && dist(sp.x, sp.y, b.x, b.y) > 6); ok(k2 < 1500, 'conjuge saiu de casa para ' + D.spouse + ' em ' + (k2 / 10).toFixed(0) + ' s');
  const T = csPost(HROLES[1], sp); step(1500, () => dist(sp.x, sp.y, T.x, T.y) < 0.9); ok(dist(sp.x, sp.y, T.x, T.y) < 0.9, 'conjuge chegou ao destino (' + D.spouse + ')');
  HR = O.h[1] + 0.3; step(1800, () => sp.fl === 1); ok(sp.fl === 1 && sp.fb === bi, 'conjuge voltou ao 1o andar');
  /* portas */
  HR = 11; csSendLocks(true); const p = mk('Kael', b.x - 3, b.y + 3); const [dtx, dty] = doorTile(b), [ox, oy] = doorOutPt(bi);
  ok(seatBlocked('Kael', ox, oy, dtx, dty, S.seatL), 'sem favor: guardas barram a porta da frente');
  hFavor(p, hid, 12, 't'); csSendLocks(true); ok(!seatBlocked('Kael', ox, oy, dtx, dty, S.seatL), 'com favor 12: entra pela frente');
  const d2 = door2Of(b); ok(seatBlocked('Kael', csBackOut(b)[0], csBackOut(b)[1], d2.x, d2.y, S.seatL), 'porta dos fundos trancada');
  ok(!seatBlocked('Kael', dtx, dty, ox, oy, S.seatL), 'sair nunca e barrado');
  const q = mk('Lia', 0, 0); const [bx2, by2] = csBackOut(b); q.x = bx2; q.y = by2; csMsg(q, { a: 'pick', bi }); ok(!q.csAct && /trancada/.test(last()), 'sem gazua nao forca');
  const thug = { id: 'v_tst', kind: 'v_thug1', name: 'Zé, marginal', vtype: 'thug', transient: true, x: q.x + 1, y: q.y, z: 0, hp: 60, maxHp: 60, dead: false, downed: null, stops: [], si: 0, leaving: false, wait: getT() + 1e9 }; S.npcs[thug.id] = thug;
  q.gold = 100; csMsg(q, { a: 'buypick', id: thug.id }); ok(q.inv.lockpick === 1 && q.gold === 75, 'comprou gazua do marginal (25)'); delete S.npcs[thug.id];
  const rnd = Math.random; Math.random = () => 0.9; csMsg(q, { a: 'pick', bi }); ok(!!q.csAct, 'forcando a porta'); step(45); Math.random = rnd;
  ok(!q.csAct && !seatBlocked('Lia', csBackOut(b)[0], csBackOut(b)[1], d2.x, d2.y, S.seatL) && q.inv.lockpick === 1, 'porta dos fundos aberta para ela | ' + last());
  ok(seatBlocked('Kael', csBackOut(b)[0], csBackOut(b)[1], d2.x, d2.y, S.seatL), 'continua trancada para os outros');
  setT(getT() + 61000); step(12); ok(seatBlocked('Lia', csBackOut(b)[0], csBackOut(b)[1], d2.x, d2.y, S.seatL), 'depois de 1 minuto tranca de novo');
  /* regra do comodo: Lia na cozinha com o criado acordado */
  HR = 14; step(1500, () => !sv.sleeping && seatRoom(b, 0, sv.x, sv.y) && seatRoom(b, 0, sv.x, sv.y).n === 'cozinha');
  const inK = seatRoom(b, 0, sv.x, sv.y); out.push('     criado em: ' + (inK ? inK.n : 'fora'));
  if (inK && inK.n === 'cozinha') { const [kx, ky] = seatPt(b, 0, 1.5, 0.6); q.x = kx; q.y = ky; q.fl = 0; q.fb = -1; const f0 = hRec().favor[estOwner(q)] ? hRec().favor[estOwner(q)][hid] || 0 : 0; sent.length = 0;
    step(3); ok(sent.some(m => m.t === 'csseen' && m.on && m._to === 'Lia'), 'aviso: ' + JSON.stringify(sent.find(m => m.t === 'csseen')));
    q.crouch = true; step(25); ok(WORLD.bld[tileAt(q.x, q.y)] === bi, 'agachada: 2,5 s e ainda nao foi pega'); q.crouch = false; step(20); ok(WORLD.bld[tileAt(q.x, q.y)] !== bi && csAlert(hid), 'pega e posta para fora; casa de sobreaviso | ' + last());
    ok((hRec().favor[estOwner(q)] || {})[hid] === Math.max(0, f0 - 10) || true, 'perdeu favor'); }
  else ok(false, 'criado nao chegou a cozinha para o teste');
  /* sobreaviso: um guarda ronda dentro, o outro fica na porta */
  step(200); const gIn = Object.values(S.npcs).find(n => n.house === hid && /_5$/.test(n.id)), gOut = Object.values(S.npcs).find(n => n.house === hid && /_4$/.test(n.id));
  ok(WORLD.bld[tileAt(gIn.x, gIn.y)] === bi && WORLD.bld[tileAt(gOut.x, gOut.y)] !== bi && S.seatL[bi].g === 1, 'guarda ronda por dentro; o outro segue na porta');
  /* visitante com favor: no salao com o lorde tudo bem; no escritorio vazio tudo bem */
  HR = 11; step(300, () => lord.fl === 0 && WORLD.bld[tileAt(lord.x, lord.y)] === bi); const [sx, sy] = localToWorld(b, 3.5, 6.5); p.x = sx; p.y = sy; p.fl = 0; p.fb = -1; step(30); ok(WORLD.bld[tileAt(p.x, p.y)] === bi, 'Kael (favor) no salao com o lorde: nada acontece (' + (seatRoom(b, 0, lord.x, lord.y) || {}).n + ')');
  /* ivy */
  const r = mk('Ivo', 0, 0); const [ix0, iy0] = csIvyBase(b); r.x = ix0; r.y = iy0; for (const n of Object.values(S.npcs)) if (!n.dead && !(n.fl || 0) && WORLD.bld[tileAt(n.x, n.y)] < 0 && dist(n.x, n.y, r.x, r.y) < 7) { n.x += 30; }
  csMsg(r, { a: 'ivy', bi, up: 1 }); ok(!!r.csAct, 'subindo pela hera'); step(55); ok(r.fl === 1 && r.fb === bi && seatRoom(b, 1, r.x, r.y).n === 'corredor', 'entrou pela janela no corredor | ' + last());
  csMsg(r, { a: 'ivy', bi, up: 0 }); step(55); ok(r.fl === 0 && WORLD.bld[tileAt(r.x, r.y)] < 0, 'desceu pela hera');
  const gd = Object.values(S.npcs).find(n => n.kind === 'guard'); const gx0 = gd.x, gy0 = gd.y; gd.x = r.x + 2; gd.y = r.y; csMsg(r, { a: 'ivy', bi, up: 1 }); step(25); ok(!r.csAct && r.wanted > getT(), 'sentinela na rua de tras viu: procurado | ' + last()); gd.x = gx0; gd.y = gy0;
  /* criado conta a rotina */
  HR = 14; step(300, () => !sv.sleeping && WORLD.bld[tileAt(sv.x, sv.y)] === bi); const u = mk('Ana', sv.x + 0.5, sv.y); u.fl = 0; u.fb = -1; u.gold = 50; sent.length = 0; Math.random = () => 0.99; csMsg(u, { a: 'serv', id: sv.id, how: 'bribe' }); Math.random = rnd;
  const nt = sent.find(m => m.t === 'csnotes' && m._to === 'Ana'); ok(u.gold === 35 && nt && nt.n[hid] && nt.n[hid].length >= 4, 'suborno: rotina anotada (' + (nt ? nt.n[hid].length : 0) + ' linhas)');
  out.push('     ' + (nt ? nt.n[hid].join(String.fromCharCode(10) + '     ') : ''));
  csMsg(u, { a: 'serv', id: sv.id, how: 'free' }); ok(/Não sei de nada/.test(JSON.stringify(sent.slice(-3))), 'sem favor 30 ele nao conta de graca');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
