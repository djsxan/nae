const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','dormir','equipe','passagem','vendaloot','rebeliao','portal'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); } };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try { step(10); const P0 = portalSpot(), tb = BUILDINGS.findIndex(b => b.kind === 'tavern');
  ok(!!P0 && WORLD.bld[P0.y * MAP_W + P0.x] < 0 && dist(P0.x, P0.y, ...doorOutPt(tb)) < 8, 'portal na feira em frente à taverna: ' + JSON.stringify(P0));
  hostOnClient('novo1', { t: 'hello', name: 'Novato', cls: 'knight', ver: VERSION, uid: 'abc12345' }); const a = S.players.novo1;
  const Fr = ptFront(P0); ok(a && dist(a.x, a.y, Fr.x, Fr.y) < 0.2 && dist(Fr.x, Fr.y, P0.x, P0.y) > 0.9, 'jogador sem casa para em frente ao portal (' + (a && a.x.toFixed(1) + ',' + a.y.toFixed(1)) + ')');
  step(20); ok(sent.some(m => m.t === 'portal' && m.id === 'novo1'), 'o anel de faíscas é avisado a quem está perto');
  /* com casa: acorda na cama */
  const HP = PROPS.find(x => x.kind === 'house' && !x.apt && !x.manor && !(tenantsOf(x) || []).length), kk = 'dono|knight#dono1234'; E.r[HP.id] = { owner: kk, ownerName: 'Dono', mode: 'own', paid: estDay(), auth: [], chest: {}, since: Date.now(), seen: Date.now() };
  hostOnClient('dono1', { t: 'hello', name: 'Dono', cls: 'knight', ver: VERSION, uid: 'dono1234' }); const b = S.players.dono1, bed = BEDS.find(x => x.bi === HP.bi);
  ok(b && bed && dist(b.x, b.y, bed.x, bed.y) < 0.3, 'jogador com casa nasce na cama de ' + HP.name + ' (' + (b && b.x.toFixed(1) + ',' + b.y.toFixed(1)) + ')');
  step(20); ok(sent.some(m => m.t === 'wakebed' && m._to === 'dono1'), 'o cliente recebe o aviso para acordar na cama');
  /* queda rápida: volta onde estava */
  hostOnClient('vol1', { t: 'hello', name: 'Volta', cls: 'knight', ver: VERSION, uid: 'volt1234', px: CENTER + 20, py: CENTER + 22, pfl: 0 }); const c = S.players.vol1;
  ok(c && Math.abs(c.x - (CENTER + 20)) < 1 && Math.abs(c.y - (CENTER + 22)) < 1, 'reconexão volta para onde estava (' + (c && c.x.toFixed(1) + ',' + c.y.toFixed(1)) + ')');
  E.r[HP.id].owner = 'volta|knight#volt1234'; hostOnClient('vol2', { t: 'hello', name: 'Volta2', cls: 'knight', ver: VERSION, uid: 'volt9999', px: CENTER + 21, py: CENTER + 22 }); ok(S.players.vol2 && dist(S.players.vol2.x, S.players.vol2.y, CENTER + 21, CENTER + 22) < 1, 'reconexão de dono de casa também volta para onde estava');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
