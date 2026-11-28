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
  SIMCLK.real = getT(); SIMCLK.base = getT(); SIMCLK.rate = 1; SIMCLK.paused = true; H = 8.6;
  const tb = templeBi(), seat = WORLD.seats.find(s => s.bi === tb); ok(tb >= 0 && seat, 'a Catedral tem bancos');
  const p = mk('Fiel', seat.x, seat.y); p.fl = 0; const rf = () => ((p.feats && p.feats.rg) || {}).fe || 0;
  massSermon(); ok(rf() === 4, 'assistir a missa: +4 de Fe (' + rf() + ')'); massSermon(); ok(rf() === 4, 'uma vez por dia');
  H = 15; hostOnClient('Fiel', { t: 'sit', on: 1, s: WORLD.seats.indexOf(seat) }); ok(p.sit, 'senta no banco');
  for (let q = 0; q < 6; q++) { setT(getT() + 61000); feTick(getT()); } ok(Math.abs(rf() - 6.5) < 0.01, 'rezar: +0,5 por minuto (' + rf() + ')');
  for (let q = 0; q < 10; q++) { setT(getT() + 61000); feTick(getT()); } ok(Math.abs(rf() - 7) < 0.01, 'no maximo +3 por dia rezando (' + rf() + ')');
  ok(REP_G.fe, 'Fe aparece entre as reputacoes');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
