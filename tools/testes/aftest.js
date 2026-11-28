const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','roupas','afeto','afeto2','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const last = id => (sent.filter(m => m._to === id && m.t === 'err').slice(-1)[0] || {}).text || '';
  let ax = 0, ay = 0; for (let y = 100; y < 160 && !ax; y++) for (let x = 100; x < 160; x++) if ([[0,0],[1,0],[-1,0],[.5,-.5],[-.5,.5],[2,0]].every(([dx,dy]) => canStandZ(x+dx, y+dy, 0, 0.18, 0, -1))) { ax = x; ay = y; break; }
  const a = mk('Kael', ax, ay), b = mk('Mira', ax + 1, ay); b.cls = 'archer'; b.skin = 'scout~f';
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hug' }); ok(b.affReq && b.affReq.k === 'hug' && sent.some(m => m._to === 'Mira' && m.t === 'affask' && m.name === 'Kael'), 'pedido chega ao outro');
  hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 0 }); ok(!a.aff && /recusou/.test(last('Kael')), 'recusar avisa e nao comeca: ' + last('Kael'));
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hug' }); ok(/Espere/.test(last('Kael')), 'pedir de novo logo em seguida: espera');
  step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hug' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 0, off: 1 }); ok(/não está aceitando/.test(last('Kael')), 'pedidos desligados: ' + last('Kael'));
  step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hug' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 });
  ok(a.aff && b.aff && a.aff.lead && !b.aff.lead && a.aff.w === 'Mira', 'aceitar comeca o abraco');
  ok(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - AFX.gap.hug) < 0.01 && sent.some(m => m._to === 'Mira' && m.t === 'tp'), 'quem aceita vai para o lado de quem pediu');
  ok((a.dir === 2 && b.dir === 6) || (a.dir === 6 && b.dir === 2), 'um de frente para o outro (perfil)');
  ok(buffOn(a, 'love') && buffOn(b, 'love'), 'os dois ficam Apaixonados');
  ok(affRow(a).startsWith('hug|Mira|1|') && affRow(b).startsWith('hug|Kael|0|'), 'gesto vai na linha do jogador');
  step(70); ok(!a.aff && !b.aff, 'abraco termina sozinho depois de uns segundos');
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hold' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); step(100); ok(a.aff && a.aff.k === 'hold', 'ficar abracados nao acaba sozinho');
  handleMove(b, { x: b.x + 0.1, y: b.y, z: 0, d: 0, w: 1 }); ok(b.aff && Math.hypot(b.x - b.aff.ax, b.y - b.aff.ay) < 0.001, 'tremidinha nao solta (fica no lugar)');
  b.lastMv = getT() - 400; handleMove(b, { x: b.x + 0.6, y: b.y, z: 0, d: 0, w: 1 }); ok(!a.aff && !b.aff && /afastou/.test(last('Kael')), 'andar solta o abraco: ' + last('Kael'));
  step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hand' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(a.aff && a.aff.k === 'hand' && a.aff.lead, 'de maos dadas, Kael conduz');
  b.x = a.x + 3; step(3); ok(!a.aff && !b.aff, 'longe demais: soltam as maos');
  b.x = a.x + 1; step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissM' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(a.aff && a.aff.k === 'kissM', 'beijo na boca');
  hostOnClient('Mira', { t: 'aff', a: 'stop' }); ok(!a.aff && !b.aff, 'qualquer um para quando quiser');
  b.x = a.x + 5; step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissF' }); ok(/perto/.test(last('Kael')) && !b.affReq || b.affReq.t < getT() - 1000, 'longe: pede para chegar perto');
  b.x = a.x + 1; b.downed = true; step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissF' }); ok(/não pode/.test(last('Kael')), 'caido nao pode'); b.downed = false;
  /* casado: beijo vira segredo */
  const M = mrRec().m; M[estOwner(a)] = { kind: 'player', partner: 'zara', t: 1 }; step(60);
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissM' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 });
  const sins = mr2Sins(estOwner(a)); ok(sins.some(s => s.k === 'affection'), 'casado beijando outra pessoa: segredo de infidelidade');
  ok(mr2Known(estOwner(b)).some(r => r.o === estOwner(a)), 'quem beijou sabe do segredo');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
