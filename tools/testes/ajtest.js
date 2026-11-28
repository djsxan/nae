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
  const mk = (id, x, y, cls) => S.players[id] = { id, name: id, cls: cls || 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 20; empHour = () => HR; step(40); const rnd = Math.random;
  /* 2.1 cassino: 30% e o triplo */
  const p = mk('Kael', 0, 0), k = estOwner(p), R = velRec(); R.pass[k] = estDay(); const hugo = S.npcs.cl_hugo; let wins = 0, gold0;
  if (hugo) { for (let i = 0; i < 400; i++) { R.bets[k] = [estDay(), 0]; R.pass[k] = estDay(); Object.assign(p, { x: hugo.x + 1, y: hugo.y, fl: hugo.fl || 0, fb: hugo.fb, gold: 100, vlBet: 0 }); velMsg(p, { a: 'bet', amt: CLUB_BETS[0] }); step(28); if (p.gold > 100) wins++; }
    ok(wins > 90 && wins < 150, '2.1 vitorias em 400 apostas: ' + wins + ' (~30%)');
    R.bets[k] = [estDay(), 0]; R.pass[k] = estDay(); Object.assign(p, { gold: 100, vlBet: 0 }); Math.random = () => 0.1; velMsg(p, { a: 'bet', amt: CLUB_BETS[0] }); Math.random = rnd; step(28); ok(p.gold === 100 + CLUB_BETS[0] * 2, '2.1 vitoria paga o triplo: aposta ' + CLUB_BETS[0] + ', recebe ' + (CLUB_BETS[0] * 3) + ' | ' + last()); } else ok(true, '(Clube fechado agora)');
  /* 2.3 meditação */
  ok(/Math.min\\(6, grp\\) \\* 0.25/.test(String(mageTick) + fs0), '2.3 teto do grupo em 6 magos extras (+150%)');
  /* 2.5 doméstica: poções */
  const q = mk('Lia', CENTER, CENTER + 6), kq = estOwner(q); const cat = shopCatalog(q); ok(cat.some(s => s.items.some(it => /^pot_/.test(it[0]))), '2.5 o catalogo das compras tem pocoes e bandagens (' + cat.flatMap(s => s.items.filter(it => /^pot_/.test(it[0])).map(it => it[1])).slice(0, 4).join(', ') + ')');
  const r0 = { n: 'Miko', inv: { pot_hp: 2, pot_band: 1, bread: 1 } }; empPotsGive(kq, r0, q); ok(q.pots.hp === 2 && q.pots.band === 1 && r0.inv.bread === 1 && !r0.inv.pot_hp, '2.5 pocoes vao direto para o cinto; o pao vai para o bau');
  const r1 = { n: 'Miko', inv: { pot_mp: 3 } }; empPotsGive(kq, r1, null); empPotsOwed(kq, r1, q); ok(q.pots.mp === 3, '2.5 compradas com o patrao fora: entregues quando ele volta');
  /* 2.6 horta */
  const P = PROPS.find(x => x.wk === 'farm'), [dx, dy] = bizDoorOut(P); let hi = -1; for (let rr = 2; rr < 12 && hi < 0; rr++) for (let a = 0; a < 6.28 && hi < 0; a += 0.3) { const x = Math.round(dx + Math.cos(a) * rr), y = Math.round(dy + Math.sin(a) * rr), i = y * MAP_W + x; if (WORLD.bld[i] < 0 && WORLD.obj[i] === O.NONE && walkableTile(x + 1, y, 0)) { setObj(i, O.HERB); hi = i; } }
  const t = collFind({ id: 'colX' }, P, 'sickle'); ok(t && t.i === hi, '2.6 o colhedor da horta vai primeiro na erva perto do predio');
  const nn = { id: 'colX', ci: hi, load: {}, carry: 0 }; collHit(nn, P); ok(WORLD.obj[hi] === O.NONE && ((nn.load || {}).herb || 0) > 0, '2.6 colheu a erva (' + JSON.stringify(nn.load) + ')');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code.replace('fs0', JSON.stringify(fs.readFileSync('js/server.js', 'utf8').match(/Math\.min\(6, grp\) \* 0\.25/) ? 'Math.min(6, grp) * 0.25' : '')), ctx);
