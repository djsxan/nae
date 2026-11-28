const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','dormir'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); if (f && f()) return k; } return n; };
  const atH = h => simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * (((h - 12 + 24) % 24) / 24), 1, true);
  atH(10); initNpcs(); estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try { step(20);
  const P = dormPlan(), ids = Object.keys(P), keys = ids.map(id => { const s = dormSlotOf(id); return s ? s.bi + '|' + s.fl + '|' + s.x.toFixed(2) + ',' + s.y.toFixed(2) : 'SEM'; });
  ok(ids.length === 46, '3.5 a planta cobre ' + ids.length + ' NPCs fixos (mais os 3 mensageiros nas casas = 49)');
  ok(!keys.includes('SEM'), '3.5 todos têm cama: ' + ids.filter((id, i) => keys[i] === 'SEM').join(','));
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i); ok(!dup.length, '3.5 ninguém divide a mesma cama ' + dup.slice(0, 3).join(' '));
  ok(S.npcs.courier4 && S.npcs.courier4.home === 27 && S.npcs.courier5.home === 30 && S.npcs.courier6.home === 26, '3.5 mensageiros novos moram nas Casas 9, 10 e 8');
  const post = id => [S.npcs[id].x, S.npcs[id].y], p0 = { merchant: post('merchant'), banker: post('banker'), priest: post('priest'), guard1: post('guard1') };
  atH(23); step(3000, () => ['merchant', 'banker', 'priest', 'noble1', 'jailer', 'guard1', 'captain', 'st_witch', 'hotelkeeper', 'supplier', 'cand3', 'st_dojo'].every(id => S.npcs[id].sleeping));
  for (const id of ['merchant', 'banker', 'priest', 'noble1', 'jailer', 'guard1', 'captain', 'st_witch', 'hotelkeeper', 'supplier', 'cand3', 'st_dojo']) { const n = S.npcs[id], s = dormSlotOf(id); ok(n.sleeping && (n.fl || 0) === s.fl && dist(n.x, n.y, s.x, s.y) < 0.3 && (!s.fl || n.fb === s.bi), '3.5 23h: ' + n.name.split(',')[0] + ' dormindo em ' + (PROPS.find(q => q.bi === s.bi) || BUILDINGS[s.bi]).name + (s.fl ? ' (' + s.fl + 'º andar)' : '') + ' [' + (n.dormSt || '-') + ' fl' + (n.fl || 0) + ']'); }
  ok(!S.npcs.guard7.sleeping, '3.5 23h: a segunda turma da guarda (Sentinela Tibério) ainda de ronda');
  atH(3); step(1800, () => S.npcs.guard7.sleeping && !S.npcs.guard1.sleeping); ok(S.npcs.guard7.sleeping && !S.npcs.guard1.sleeping, '3.5 3h: as turmas trocaram (Tibério dorme, Aldric de ronda)');
  atH(7); step(2400, () => ['merchant', 'banker', 'priest'].every(id => !S.npcs[id].dormSt));
  for (const id of ['merchant', 'banker', 'priest']) { const n = S.npcs[id]; ok(!n.sleeping && !n.dormSt && !(n.fl || 0) && dist(n.x, n.y, p0[id][0], p0[id][1]) < 0.3, '3.5 7h: ' + n.name.split(',')[0] + ' de volta ao posto'); }
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
