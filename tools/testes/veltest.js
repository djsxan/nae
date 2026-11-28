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
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  velTick(getT() + 1000); const ids = Object.keys(S.npcs).filter(k => /^(cl_|vl_)/.test(k)); ok(ids.length === 7, 'funcionarios de dia: ' + ids.join(','));
  const pos = id => { const n = S.npcs[id], b = velB(id.startsWith('cl_') ? 'club' : 'velvet'); return worldToLocal(b, n.x, n.y).map(v => +v.toFixed(1)).join(',') + ' stand ' + canStand(n.x, n.y, 0, 0.2); }; out.push(ids.map(i => i + ' ' + pos(i)).join(' | '));
  const an = S.npcs.cl_anselmo, hu = S.npcs.cl_hugo, p = mk('Kael', an.x + 1, an.y); p.gold = 20; const msgs2 = () => sent.filter(m => m.t === 'err').map(m => m.text).slice(-1)[0];
  velMsg(p, { a: 'talk', id: 'cl_anselmo' }); ok(sent.some(m => m.t === 'velmenu' && m.k === 'club' && !m.pass), 'menu do clube, sem passe');
  velMsg(p, { a: 'pay' }); ok(!clubPass(p), 'sem ouro nao vira socio'); p.gold = 1000; velMsg(p, { a: 'pay' }); ok(clubPass(p) && p.gold === 970, 'socio por 30');
  p.x = hu.x + 1; p.y = hu.y; velMsg(p, { a: 'talk', id: 'cl_hugo' }); ok(sent.some(m => m.t === 'velmenu' && m.k === 'bet' && m.left === 12), 'menu de aposta');
  let w = 0, l = 0, g0 = p.gold; for (let i = 0; i < 12; i++) { const before = p.gold; velMsg(p, { a: 'bet', amt: 50 }); ok(p.gold === before - 50 || i > 0, 'aposta sai da bolsa'); step(30); if (p.gold === before + 100) w++; else if (p.gold === before - 50) l++; else out.push('FAIL saldo estranho ' + before + ' -> ' + p.gold); }
  ok(w + l === 12, '12 apostas: ' + w + ' ganhas, ' + l + ' perdidas, saldo ' + (p.gold - g0)); const b4 = p.gold; velMsg(p, { a: 'bet', amt: 50 }); step(30); ok(p.gold === b4, 'limite diario de 12');
  velMsg(p, { a: 'bet', amt: 77 }); ok(p.gold === b4, 'valor invalido recusado');
  /* lorde no clube */
  H = 19.5; const day = estDay(), vis = HOUSES.filter(h => clubVisiting(h.id)); ok(vis.length >= 2, 'casas no clube hoje: ' + vis.map(h => h.id)); step(400); const lordsIn = velNoblesIn('club'); ok(lordsIn.length >= 1, 'lordes chegaram: ' + lordsIn.length + ' de ' + vis.length);
  velRec().bets = {}; const _cv = clubVisiting; let sec0 = secList(p).length, tries = 0; Math.random = (r => () => r())(Math.random); while (secList(p).length === sec0 && tries++ < 80) { velRec().bets = {}; velRec().pass[estOwner(p)] = estDay(); clubVisiting = h => h === lordsIn[0].house; velMsg(p, { a: 'bet', amt: 20, vs: lordsIn[0].house }); step(30); out.push('  try ' + tries + ' gold ' + p.gold + ' bet ' + p.vlBet + ' dist ' + dist(p.x, p.y, hu.x, hu.y).toFixed(1) + ' :: ' + msgs2() + ' :: ' + JSON.stringify(sent.filter(m => m.t === 'anim' && m.txt).slice(-1)[0] || 0)); } ok(secList(p).length === sec0 + 1, 'ganhou de um lorde em ' + tries + ' tentativas: ' + (secList(p)[0] || {}).t);
  clubVisiting = _cv; velMsg(p, { a: 'bet', amt: 20, vs: 'nada' }); ok(true, 'lorde ausente nao quebra');
  /* Casa de Veludo */
  H = 21.5; step(20); ok(!!S.npcs.vl_d1 && !!S.npcs.vl_d2, 'dancarinas no palco a noite'); const vv = HOUSES.filter(h => velVisiting(h.id)); step(900); ok(velNoblesIn('velvet').length === vv.length, 'lordes na Casa: ' + velNoblesIn('velvet').length + ' de ' + vv.length + ' (' + vv.map(h => h.id) + ')');
  const ys = S.npcs.vl_ysolde, ja = S.npcs.vl_jade, li = S.npcs.vl_lis; p.x = ja.x + 1; p.y = ja.y; p.gold = 500; p.water = 50; velMsg(p, { a: 'wine' }); ok(p.gold === 485 && p.water === 70, 'taca 15');
  ok(velIn(p, 'velvet'), 'dentro da casa'); p.buffs.cheer = 0; step(230); ok(p.buffs.cheer > getT(), 'show: animado'); const x0 = p.xp; 
  p.x = li.x + 1; p.y = li.y; p.hp = 100; p.cst = 10; velMsg(p, { a: 'company', id: 'vl_lis' }); ok(p.gold === 425 && p.vlRest && sent.some(m => m.t === 'velfx' && m.k === 'fade'), 'companhia 60, tela escurece'); velMsg(p, { a: 'wine' }); step(70); ok(!p.vlRest && p.buffs.rested > getT() && p.hp === 190, 'descansado, vida ' + p.hp);
  p.x = ys.x; p.y = ys.y + 2; const s1 = secList(p).length; velMsg(p, { a: 'buy' }); ok(secList(p).length === s1 + 1 && p.gold === 345, 'comprou segredo: ' + secList(p)[0].t); velMsg(p, { a: 'sell', i: 0 }); ok(secList(p).length === s1 && p.gold === 385, 'vendeu por 40');
  velMsg(p, { a: 'talk', id: 'vl_ysolde' }); ok(sent.filter(m => m.t === 'velmenu' && m.k === 'ysolde').length >= 1, 'menu Ysolde');
  H = 3; step(20); ok(!S.npcs.vl_d1, 'dancarinas saem'); ok(!velNoblePost({ hrole: 'lord', house: 'valcarne' }), 'lordes voltam');
  for (const h of HOUSES) for (const k of ['visit', 'bet', 'gold', 'power', 'crown', 'rel', 'plan']) if (!secText(h.id, k)) out.push('FAIL texto ' + h.id + k);
  console.log(out.join(String.fromCharCode(10))); console.log(msgs2());
})();`;
vm.runInContext(code, ctx);
