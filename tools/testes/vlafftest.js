const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','afeto','afeto2','termas2','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  vlClosed = () => null; H = 22; velTick(getT() + 1000); step(10);
  const c = mk('Cliente', ...L2W(3.6, 7.9)); c.gold = 500; const li = S.npcs.vl_lis; c.x = li.x + 1; c.y = li.y;
  hostOnClient('Cliente', { t: 'vel', a: 'company', id: 'vl_lis' }); ok(vlVisitOk(c), 'companhia paga: visita ' + JSON.stringify(c.vlVisit) + ' fl ' + c.fl);
  const A = S.vlAway && S.vlAway.vl_lis; ok(A && A.who === 'Cliente', 'vlAway guarda quem pagou: ' + JSON.stringify(A));
  for (let q = 0; q < 8; q++) { step(10); out.push('pos ' + q + ' ' + [c.x.toFixed(2), c.y.toFixed(2), c.fl, c.fb, !!c.vlRest].join(' ')); } out.push('msgs ' + sent.filter(m => m._to === 'Cliente' && (m.t === 'err' || m.t === 'tp' || m.t === 'velsay' || m.t === 'chat')).map(m => m.t + ':' + (m.text || (m.x + ',' + m.y + ' fl' + m.fl))).join(' | ')); const n = S.npcs.vl_lis; out.push('info cliente ' + [c.x.toFixed(2), c.y.toFixed(2), c.fl, c.fb].join(' ') + ' | lis ' + [n.x.toFixed(2), n.y.toFixed(2), n.fl, n.fb].join(' ') + ' dist ' + Math.hypot(c.x - n.x, c.y - n.y).toFixed(2) + ' rest ' + !!c.vlRest);
  ok(affNpcKind(c, n) === 'comp', 'Lis aceita (affNpcKind ' + affNpcKind(c, n) + ')');
  sent.length = 0; hostOnClient('Cliente', { t: 'aff', a: 'near' }); const nr = sent.find(m => m.t === 'affnear'); ok(nr && nr.l.some(x => x.id === 'vl_lis'), 'Lis na lista: ' + JSON.stringify(nr));
  hostOnClient('Cliente', { t: 'aff', a: 'ask', id: 'vl_lis', k: 'hug' }); ok(c.aff && c.aff.w === 'vl_lis', 'abraco com a Lis: ' + (sent.filter(m => m._to === 'Cliente' && m.t === 'err').slice(-1)[0] || {}).text);
  step(30); ok(n.aff && Math.hypot(n.x - n.aff.ax, n.y - n.aff.ay) < 0.01, 'Lis fica no lugar');
  setT(getT() + 300000); step(10); ok(S.npcs.vl_lis.fl === c.fl, 'Lis ainda no quarto depois de 5 min');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
