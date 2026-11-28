const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); housesTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST';
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  let HR = 10; empHour = () => HR; step(30);
  const lord = Object.values(S.npcs).find(n => n.house === 'draemor' && n.hrole === 'lord'); ok(!!lord, 'lorde Draemor existe');
  const p = mk('Kael', lord.x + 1, lord.y); p.fl = lord.fl || 0; p.fb = lord.fb; p.gold = 100;
  secGive(p, 'draemor', 'visit', 'teste'); secGive(p, 'draemor', 'gold', 'teste'); secGive(p, 'valcarne', 'rel', 'teste'); const L = secList(p);
  ok(secWeight(L.find(s => s.k === 'visit')) === 5 && secWeight(L.find(s => s.k === 'gold')) === 2, 'pesos');
  ok(Math.abs(bmAccept(5, 0.25) - 0.9225) < 1e-6 && bmAccept(2, 1) === 0.27 && bmReact(1, false) === 0.75 && Math.abs(bmReact(0.25, true) - 0.1925) < 1e-6, 'chances: aceita ' + bmAccept(5, 0.25) + ' / ' + bmAccept(2, 1) + ' reage ' + bmReact(0.25, true) + ' / ' + bmReact(1, false));
  sent.length = 0; velMsg(p, { a: 'bmopen', id: lord.id }); const M = sent.find(m => m.t === 'secmenu'); ok(M && M.list.length === 2 && M.list.every(s => L[s.i].h === 'draemor'), 'menu so com segredos da casa: ' + (M && M.list.map(s => s.kn + ' teto ' + s.gold + '/' + s.favor).join('; ')));
  /* aceita: ouro */
  const rnd = Math.random; let seq = []; Math.random = () => seq.length ? seq.shift() : 0.99;
  const iv = L.findIndex(s => s.k === 'visit'), f0 = (hRec().favor[estOwner(p)] || {}).draemor || 0, g0 = hRec().st.draemor.gold;
  seq = [0.1, 0.99]; velMsg(p, { a: 'bm', id: lord.id, i: iv, what: 'gold', f: 1 }); ok(p.gold === 100 + 150 && L[iv].bm && hRec().st.draemor.gold === g0 - 3, 'aceitou: +150 de ouro (metade do teto 300), cofre da casa ' + g0 + ' -> ' + hRec().st.draemor.gold + ' | ' + last());
  velMsg(p, { a: 'bm', id: lord.id, i: iv, what: 'gold', f: 0 }); ok(p.gold === 250, 'mesmo segredo nao serve duas vezes');
  /* recusa + capangas */
  const ig = L.findIndex(s => s.k === 'gold'); seq = [0.99, 0.0, 0.5, 0.1]; velMsg(p, { a: 'bm', id: lord.id, i: ig, what: 'favor', f: 3 }); const f1 = (hRec().favor[estOwner(p)] || {}).draemor || 0;
  ok(p.gold === 250 && secPend().length === 1 && secPend()[0].type === 'thugs' && secPend()[0].n === secThugN('draemor') && secPend()[0].kill, 'recusou, favor ' + f0 + ' -> ' + f1 + ', capangas a caminho | ' + last());
  const m0 = Object.keys(S.monsters).length; step(1300, () => !secPend().length); ok(secPend().length === 1, 'capangas esperam o jogador sair do predio (fb ' + p.fb + ', fl ' + p.fl + ')');
  secPend()[0].at = getT(); p.x = CENTER + 0.5; p.y = CENTER + 12; p.fl = 0; p.fb = -1; Math.random = rnd; step(400, () => !secPend().length); Math.random = () => seq.length ? seq.shift() : 0.99; const hired = Object.values(S.monsters).filter(q => q.hired === 'draemor'); ok(hired.length === secThugN('draemor') && hired.every(q => dist(q.x, q.y, p.x, p.y) < 9), 'na rua: ' + hired.length + ' capangas perto | ' + last());
  /* denuncia */
  secGive(p, 'draemor', 'plan', 'teste'); const ip = L.findIndex(s => s.k === 'plan'); p.x = lord.x + 1; p.y = lord.y; p.fl = lord.fl || 0; p.fb = lord.fb; seq = [0.99, 0.0, 0.5, 0.5]; velMsg(p, { a: 'bm', id: lord.id, i: ip, what: 'gold', f: 2 }); ok(secPend().length === 1 && secPend()[0].type === 'guard', 'denuncia agendada');
  p.x = CENTER + 0.5; p.y = CENTER + 12; p.fl = 0; p.fb = -1; step(1300, () => !secPend().length); ok(/multa de/.test(last(3)), 'denuncia por extorsao com segredo leve: multa | ' + last());
  /* boato */
  const ys = S.npcs.vl_ysolde; ok(!!ys, 'Ysolde existe'); p.x = ys.x + 1; p.y = ys.y; p.fl = 0; const iw = L.findIndex(s => s.h === 'valcarne'), pop0 = infPop('valcarne'), pr0 = hRec().st.valcarne.prestige, n0 = L.length; p.gold = 30;
  velMsg(p, { a: 'rumor', i: iw }); ok(L.length === n0 && p.gold === 30, 'sem ouro nao espalha'); p.gold = 100; velMsg(p, { a: 'rumor', i: iw });
  ok(L.length === n0 - 1 && p.gold === 60 && infPop('valcarne') < pop0 && hRec().st.valcarne.prestige === pr0 - 5, 'boato: apoio ' + pop0 + ' -> ' + infPop('valcarne') + ', prestigio ' + pr0 + ' -> ' + hRec().st.valcarne.prestige + ' | ' + last());
  const ib = L.findIndex(s => s.bm && s.h === 'draemor'), fb0 = (hRec().favor[estOwner(p)] || {}).draemor || 0; hFavor(p, 'draemor', 30, 't'); const fb1 = hRec().favor[estOwner(p)].draemor; velMsg(p, { a: 'rumor', i: ib }); ok(hRec().favor[estOwner(p)].draemor === fb1 - 15, 'espalhar depois de receber: casa perde 15 de favor');
  /* as mensagens antigas continuam */
  sent.length = 0; velMsg(p, { a: 'talk', id: 'vl_ysolde' }); ok(sent.some(m => m.t === 'velmenu' && m.k === 'ysolde'), 'menu da Ysolde continua abrindo');
  Math.random = rnd; console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
