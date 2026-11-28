const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','roupas','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const p = mk('Kael', 120, 120); p.cls = 'knight'; p.skin = 'iron'; p.cas = 'm7a2a3ae8d8b8';
  hostOnClient('Kael', { t: 'outfit', a: 'helm' }); ok(p.helmOff === true, 'tira o capacete');
  hostOnClient('Kael', { t: 'outfit', a: 'helm' }); ok(p.helmOff === false, 'poe o capacete');
  const q = mk('Mira', 121, 120); q.cls = 'mage'; q.skin = 'adept~f'; hostOnClient('Mira', { t: 'outfit', a: 'helm' }); ok(!q.helmOff, 'maga sem capacete para tirar');
  p.lastCombat = getT(); hostOnClient('Kael', { t: 'outfit', a: 'wear' }); ok(!p.outfit, 'em luta nao troca de roupa');
  p.lastCombat = 0; p.helmOff = true; hostOnClient('Kael', { t: 'outfit', a: 'wear' }); ok(p.outfit === 'cas' && !p.helmOff, 'veste a roupa casual');
  hostOnClient('Kael', { t: 'outfit', a: 'set', cas: 'k2a3a5ac8a040' }); ok(p.cas === 'k2a3a5ac8a040' && sent.some(m => m.t === 'pinfo' && m.p.cas === 'k2a3a5ac8a040'), 'escolhe kimono e avisa os outros');
  hostOnClient('Kael', { t: 'outfit', a: 'set', cas: 'zzz' }); ok(p.cas === 'k2a3a5ac8a040', 'cor invalida recusada');
  const hp0 = p.hp = p.maxHp = 1000; damagePlayer(p, 100, null); const dCas = hp0 - p.hp; p.hp = 1000; p.lastCombat = 0; hostOnClient('Kael', { t: 'outfit', a: 'wear' }); ok(!p.outfit, 'volta a roupa de vocacao'); damagePlayer(p, 100, null); const dVoc = 1000 - p.hp;
  ok(dCas > dVoc, 'casual sem armadura: dano ' + dCas + ' contra ' + dVoc);
  const sm = { t: 's' }; ok(pinfo(p).cas === 'k2a3a5ac8a040', 'pinfo leva a roupa');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
