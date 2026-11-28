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
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / '), lastOf = t => sent.filter(m => m.t === t).slice(-1)[0];
  try { let HR = 10; empHour = () => HR; step(40); const bi = CITY_LOTS[0], b = BUILDINGS[bi], S0 = LOT_STASH[bi];
  const inside = () => { let n = 0; for (let y = b.y + 1; y < b.y + b.h - 1; y++) for (let x = b.x + 1; x < b.x + b.w - 1; x++) if (WORLD.bld[y * MAP_W + x] === bi) n++; return n; };
  ok(b.lot && S0 && !PROPS_BY[S0.props[0] && S0.props[0].id] && inside() === 0, 'comeca como lote cercado; o casarao guardado (' + (S0 && S0.props[0] && S0.props[0].id) + ') fica fora da venda');
  ok(!BEDS.some(B => B.bi === bi) && !WORLD.seats.some(s => s.bi === bi), 'moveis do casarao fora das listas enquanto e lote (guardados: ' + Object.entries(S0.lists).map(([k, v]) => k + ' ' + v.length).join(', ') + ')');
  const [dx, dy] = doorTile(b), p = mk('Kael', dx, dy), k = estOwner(p); p.gold = 4000; ltMsg(p, { a: 'lotbuild', style: 'tijolo' }); ok(ltRec().st === 'free' && /Lorde/.test(last()), 'sem titulo de Lorde, nada | ' + last()); crownRec().title[k] = PH.title;
  p.gold = 1000; ltMsg(p, { a: 'lotbuild', style: 'tijolo' }); ok(ltRec().st === 'free' && /3000/.test(last()), 'sem 3.000 de ouro, nada | ' + last());
  p.gold = 4000; sent.length = 0; ltMsg(p, { a: 'lotbuild', style: 'tijolo' }); ok(ltRec().st === 'build' && p.gold === 1000 && lastOf('lote'), 'obra encomendada (tijolo): 3.000 pagos e os clientes avisados');
  step(15); const logs = () => { let n = 0, sc = 0; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const o = WORLD.obj[y * MAP_W + x]; if (o === O.LOG || o === O.CRATE) n++; if (o === O.SCAFFOLD) sc++; } return [n, sc]; };
  ok(logs()[0] >= 2 && logs()[1] === 0, 'estagio 1: material no canteiro, sem andaimes ainda');
  ok(['lt_w0', 'lt_w1', 'lt_w2'].every(id => S.npcs[id]), 'operarios trabalhando de dia');
  HR = 21; step(15); ok(!S.npcs.lt_w0, 'a noite os operarios vao embora'); HR = 10;
  ltMsg(mk('Ana', dx, dy), { a: 'lotbuild', style: 'pedra' }); ok(/andamento/.test(last()), 'outro jogador nao encomenda junto | ' + last());
  const d0 = estDay(); while (estDay() === d0) setT(getT() + 5000); step(15); ok(logs()[1] === 2, 'dia 2: andaimes subindo (' + logs()[1] + ')');
  const d1 = estDay(); while (estDay() === d1) setT(getT() + 5000); step(15); ok(logs()[1] === 4, 'dia 3: mais andaimes (' + logs()[1] + ')');
  const d2 = estDay(); while (estDay() === d2) setT(getT() + 5000); sent.length = 0; step(15);
  const pid = S0.props[0].id; ok(ltRec().st === 'done' && !b.lot && b.kind === 'manor' && b.mstyle === 'tijolo' && inside() > 0, 'pronto: o casarao de tijolo apareceu (' + b.name + ', ' + inside() + ' tiles)');
  ok(PROPS_BY[pid] && E.r[pid] && E.r[pid].owner === k && PROPS_BY[pid].name === b.name, 'o imovel ' + pid + ' e do Kael');
  ok(Object.entries(S0.lists).every(([nm, v]) => v.every(e => (nm === 'seats' ? WORLD.seats : this[nm] || eval(nm)).includes(e))), 'os moveis voltaram para as listas');
  ok(!S.npcs.lt_w0 && sent.some(m => m.t === 'chat' && /ficou pronto/.test(m.text)), 'operarios foram embora e a cidade soube | ' + last());
  ok(typeof phManors === 'function' && phManors(k).some(m => m.pid === pid), 'o casarao serve para fundar uma casa');
  /* o anfitriao recarrega: o estado salvo reconstroi o casarao */
  const st = JSON.parse(JSON.stringify(ltRec())); lotSite(bi, null); Object.assign(b, { lot: 1, kind: 'lot' }); b._site = null; for (const P of S0.props) { PROPS.splice(PROPS.indexOf(P), 1); delete PROPS_BY[P.id]; } S.ltInit = 0; step(15); ok(!b.lot && b.mstyle === 'tijolo' && PROPS_BY[pid], 'ao recarregar, o casarao volta pronto');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
