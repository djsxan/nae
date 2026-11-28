const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 22; lnRec(); sucRec().alive.lyra = 0; empHour = () => HR; const rnd = Math.random; const nextMorning = () => { setT(getT() + ESTATE_DAY_MS * 0.55); HR = 6.3; step(12); };
  step(40); const R = trRec(), U = sucRec(), sm = S.npcs.tr_smug; ok(!!sm && sm.fl === 1 && BUILDINGS[sm.fb] && BUILDINGS[sm.fb].kind === 'tavern', 'contrabandista no 2o andar da taverna as 22h (' + (sm && sm.x + ',' + sm.y + ' fl' + sm.fl) + ')');
  const p = mk('Kael', sm.x + 1, sm.y); p.gold = 3000; sent.length = 0; trMsg(p, { a: 'menu' }); const M = sent.find(m => m.t === 'tramenu'); ok(M && M.targets.length >= 6 && M.hire.length === 3, 'menu: ' + M.targets.map(t => t.k).join(', '));
  trMsg(p, { a: 'buy' }); trMsg(p, { a: 'buy' }); trMsg(p, { a: 'buy' }); trMsg(p, { a: 'buy' }); ok(p.inv.poison === 4 && p.gold === 2400, 'comprou 4 frascos de veneno');
  /* assassino contra o lorde Valcarne */
  const oldLord = HOUSE_BY.valcarne.lord, oldHeir = HOUSE_BY.valcarne.heir; trMsg(p, { a: 'hire', target: 'l:valcarne', tier: 2 }); ok(R.pend.some(e => e.k === 'hit') && p.gold === 1400, 'assassino pago (1.000, 70%)');
  HR = 10; step(12); ok(!S.npcs.tr_smug, 'de dia o contrabandista some');
  Math.random = () => 0.1; nextMorning(); Math.random = rnd; ok(HOUSE_BY.valcarne.lord === 'Lorde Kael Valcarne' && (HOUSE_BY.valcarne.heir === 'Sor Edwyn Valcarne' || /Valcarne/.test(HOUSE_BY.valcarne.heir)), oldLord + ' morto pelo assassino; agora ' + HOUSE_BY.valcarne.lord + ', herdeiro ' + HOUSE_BY.valcarne.heir + ' | ' + last());
  HR = 11; step(30); const nl = S.npcs.h_valcarne_0; ok(nl && nl.name === 'Lorde Kael Valcarne' && !nl.dead, 'o novo lorde aparece no casarao');
  /* veneno na taca no Clube */
  const lordD = Object.values(S.npcs).find(n => n.house === 'draemor' && n.hrole === 'lord'), cb = velB('club'); const [cx, cy] = localToWorld(cb, CLUB_SPOTS[0][0], CLUB_SPOTS[0][1]); lordD.x = cx; lordD.y = cy; lordD.fl = 0; lordD.fb = -1;
  for (const n of Object.values(S.npcs)) if (n.kind === 'guard' && dist(n.x, n.y, cx, cy) < 7) n.x += 20; p.x = cx + 1; p.y = cy; p.fl = 0; p.fb = -1; trMsg(p, { a: 'cup', target: 'l:draemor' }); ok(p.inv.poison === 3 && R.pend.some(e => e.k === 'poison' && e.target === 'l:draemor'), 'veneno na taca do lorde Draemor no Clube | ' + last());
  /* veneno na cozinha do castelo, com a cozinheira na adega */
  HR = 18.2; step(40); const cbk = castleB(), cbi = BUILDINGS.indexOf(cbk); ok(trCastleKitchenEmpty(), 'as 18h a Marga desceu a adega');
  const [sx, sy] = localToWorld(cbk, TR_STOVE_C[0], TR_STOVE_C[1] + 0.4); p.x = sx; p.y = sy; p.fl = 1; p.fb = cbi; trMsg(p, { a: 'stove' }); ok(p.inv.poison === 2 && R.pend.some(e => e.k === 'poison' && e.target === 'king'), 'veneno no jantar do rei | ' + last());
  Math.random = () => 0.5; nextMorning(); Math.random = rnd; ok(U.stage === 'death' && U.dead === 'Rei Edric, o Velho' && !p.murderer, 'o rei foi encontrado morto, o veneno nao foi rastreado | ' + last());
  ok(HOUSE_BY.draemor.lord !== 'Lorde Vaelor Draemor', 'o lorde Draemor tambem morreu da taca: agora ' + HOUSE_BY.draemor.lord);
  HR = 7.1; step(5); HR = 9.2; step(5); HR = 18.1; step(5); ok(U.king === 'alaric', 'coroado o Alaric');
  /* lamina: o Alaric morto em combate */
  npcDie(S.npcs.k_king, p); ok(U.stage === 'death' && U.dead === 'Rei Alaric Aurenfell', 'o Rei Alaric morto a espada');
  HR = 7.1; step(5); HR = 9.2; step(5); HR = 18.1; step(5); ok(U.king === 'corwyn' || (U.king === 'lyra' && U.corwynLost), 'coroado o Corwyn (ou a Lyra, se venceu a contestacao): ' + U.king);
  /* trama de uma casa NPC, denunciada */
  HR = 11; const L0 = sucLine(); const hp = L0.find(x => x.startsWith('h:')).slice(2); for (const h of HOUSES) hRec().st[h.id].crown = 10; hRec().st[hp].crown = -30; R.plots = {}; Math.random = () => 0.01; trPlots(); Math.random = rnd; ok(R.plots[hp] && R.plots[hp].target === 'king', 'a ' + HOUSE_BY[hp].n + ' (desleal, 1a casa na linha) trama contra o rei');
  const q = mk('Lia', 0, 0); Math.random = () => 0.1; const pk = secRandom(q); Math.random = rnd; ok(pk && pk[0] === hp && pk[1] === 'plot', 'o segredo da trama aparece: ' + secText(pk[0], pk[1])); secGive(q, pk[0], pk[1], 'teste');
  const hand = S.npcs.k_hand; q.x = hand.x + 1; q.y = hand.y; q.fl = hand.fl || 0; q.fb = hand.fb; sent.length = 0; trMsg(q, { a: 'plots', id: 'k_hand' }); const TP = sent.find(m => m.t === 'traplots'); ok(TP && TP.l.length === 1, 'a Mao do Rei aceita a denuncia');
  const g0 = q.gold || 0; trMsg(q, { a: 'denounce', id: 'k_hand', i: TP.l[0].i }); ok(R.plots[hp].denounced && q.gold === g0 + 200 && cpRec().line[cpRec().line.length - 1] === hp, 'denunciada: +200, a casa foi para o fim da linha | ' + last());
  const kingBefore = U.king; for (const e of R.pend) e.at = getT(); Math.random = () => 0.3; nextMorning(); Math.random = rnd; ok(U.king === kingBefore && U.stage === 'done', 'o atentado nao aconteceu (rei ' + U.king + ' antes ' + kingBefore + ', estagio ' + U.stage + ', planos ' + JSON.stringify(R.plots) + ', pend ' + JSON.stringify(R.pend) + ') | ' + last(2));
  /* o segredo do bastardo (antes, ainda com o Alaric vivo, so testa a legitimidade) */
  const lg0 = sucLegit('alaric'); R.bastard = 1; ok(sucLegit('alaric') === Math.max(0, lg0 - 25), 'boato do bastardo derruba a legitimidade do herdeiro: ' + lg0 + ' -> ' + sucLegit('alaric')); R.bastard = 0;
  /* uma casa chega ao trono */
  trKill('king', 'teste'); HR = 7.1; step(5); HR = 9.2; step(5); const nh = sucLine()[0]; HR = 18.1; step(5); ok(U.king === nh && nh.startsWith('h:'), 'sem Alaric e sem Corwyn, a coroa vai a ' + nh + ': ' + sucKingName());
  const hid = nh.slice(2); step(40); ok(COURT.some(d => d.id === 'k_qn') && COURT.some(d => d.id === 'k_hr') && COURT.find(d => d.id === 'k_king').kind === 'hh_lord_' + hid, 'a familia foi para o castelo (rainha/consorte e herdeiro na corte)');
  ok(!S.npcs['h_' + hid + '_0'] && !S.npcs['h_' + hid + '_1'] && !S.npcs['h_' + hid + '_2'] && !!S.npcs['h_' + hid + '_3'], 'no casarao ficaram so o criado e os guardas');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
