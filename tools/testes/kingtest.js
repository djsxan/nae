const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','afeto','afeto2','termas2','veludo4','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','afeto3','fe'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  for (let q = 0; q < 4; q++) { housesTick(getT() + q * 1000); step(3); } const p = mk('Leal', 120, 120);
  let P = housePublic(p), S0 = infSuccessor(); ok(P.au.lord === 'Rei Edric, o Velho' && P.au.throne && /Edric/.test(S0.king) && /Alaric/.test(S0.heir), 'com Edric: ' + P.au.lord + ' / herdeiro ' + S0.heir);
  sucApplyKing('alaric'); P = housePublic(p); S0 = infSuccessor(); ok(P.au.lord === 'Rei Alaric Aurenfell' && /Alaric/.test(S0.king) && /Corwyn/.test(S0.heir), 'com Alaric: ' + P.au.lord + ' / herdeiro ' + S0.heir + ' / ' + S0.rel);
  sucApplyKing('h:valcarne'); P = housePublic(p); S0 = infSuccessor(); ok(!P.au.throne && /Alaric|Corwyn/.test(P.au.lord) && /Valcarne/.test(S0.king), 'trono com os Valcarne: cartao Aurenfell = ' + P.au.lord + ' / rei ' + S0.king + ' / casa ' + S0.hn);
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
