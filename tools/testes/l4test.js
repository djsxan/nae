const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','dormir','equipe','passagem','vendaloot'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); if (typeof arrowTick === 'function') arrowTick(getT(), 0.1); if (typeof flameTick === 'function') flameTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y, cls) => S.players[id] = { id, name: id, cls: cls || 'knight', x, y, z: 0, dir: 0, lvl: 30, xp: 0, hp: 600, maxHp: 600, mp: 500, maxMp: 500, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: false, fl: 0, fb: -1, feats: {} };
  const atH = h => simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * (((h - 12 + 24) % 24) / 24), 1, true);
  atH(14); initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { step(20);
  /* item 2: flecha dentro da taverna acerta o Brom */
  const tb = BUILDINGS.findIndex(b => b.kind === 'tavern'), brom = S.npcs.innkeeper, a = mk('Arq', brom.x - 3, brom.y, 'archer'); a.x = brom.x; a.y = brom.y + 3; if (WORLD.bld[tileAt(a.x, a.y)] !== tb) { a.x = brom.x + 2.5; a.y = brom.y; }
  ok(WORLD.bld[tileAt(a.x, a.y)] === tb && WORLD.bld[tileAt(brom.x, brom.y)] === tb, '2: arqueiro e Brom dentro da taverna');
  const hp0 = brom.hp; brom.hp = brom.maxHp = 300; const ang = Math.atan2(brom.y - a.y, brom.x - a.x); a.drawT = now_() - 3000; a.fa = ang; bowLoose(a, { a: ang, tx: brom.x, ty: brom.y });
  out.push('DBG flechas ' + (S.arrows || []).length + ' ' + JSON.stringify((S.arrows || [])[0] || null).slice(0, 220)); step(30, () => brom.hp < 300 || !(S.arrows || []).length); out.push('DBG fim ' + JSON.stringify(sent.filter(m => m.t === 'astick' || m.t === 'arrowend').slice(-2)).slice(0, 300)); ok(brom.hp < 300, '2: a flecha acertou o Brom dentro da taverna (vida 300 -> ' + brom.hp + ')');
  /* item 2: jato de Chamas do mago queima um morador */
  const v = S.npcs.merchant, mg = mk('Mago', v.x - 2, v.y, 'mage'); mg.x = v.x - 2; mg.y = v.y; v.hp = v.maxHp = 300; mg.flame = { t0: now_(), tick: now_() - 200, hit: now_() - 1000, fx: 0, a: 0, last: now_() }; mg.flame.a = Math.atan2(v.y - mg.y, v.x - mg.x);
  for (let k = 0; k < 8; k++) { mg.flame.last = now_(); step(2); } ok(v.hp < 300, '2: as Chamas do mago queimaram o Borin (300 -> ' + Math.round(v.hp) + ')');
  /* item 7: Mão de Luz levanta um morador caído e cura ferido */
  v.downed = { until: now_() + 60000 }; v.hp = 0; ok(npcAllyOf(mg, v), '7: morador conta como aliado'); const r1 = npcHeal(mg, v, 0.3, true); ok(r1 === 'up' && !v.downed && v.hp > 0, '7: levantou na hora (' + v.hp + ' de vida)');
  v.hp = 50; npcHeal(mg, v, 0.2, false); ok(v.hp > 50, '7: cura um ferido (' + v.hp + ')'); v.fight = { id: mg.id, until: now_() + 9999 }; ok(!npcAllyOf(mg, v), '7: quem briga com o mago não é aliado'); v.fight = null;
  /* item 4: Vesper no 2º andar com 2 capangas */
  atH(22); step(30); if (typeof trSmug === 'function') trSmug(); out.push('DBG vesper h=' + empHour() + ' gone=' + (typeof rgVesperGone === 'function' ? rgVesperGone() : '?') + ' tab=' + JSON.stringify(trSmugTable())); const vs = S.npcs.tr_smug; ok(vs && vs.fl === 1 && vs.fb === tb, '4: Vesper no 2º andar da taverna (fl ' + (vs && vs.fl) + ')');
  ok(S.npcs.tr_thug1 && S.npcs.tr_thug2 && S.npcs.tr_thug1.fl === 1, '4: dois capangas ao lado (' + [S.npcs.tr_thug1, S.npcs.tr_thug2].map(g => g && g.name).join('; ') + ')');
  const at = mk('Brigao', vs.x + 1, vs.y, 'knight'); at.fl = 1; at.fb = tb; npcDamage(vs, 5, at); ok(S.npcs.tr_thug1.fight && S.npcs.tr_thug1.fight.id === at.id && S.npcs.tr_thug2.fight, '4: bater no Vesper chama os capangas');
  /* item 6: guarda chama o criado; juramento com o criado */
  atH(14); if (typeof hSpawnAll === 'function') hSpawnAll(); step(10); const h0 = HOUSES[0], g = S.npcs['h_' + h0.id + '_4'], sv = S.npcs['h_' + h0.id + '_3'], vj = mk('Vassalo', g.x + 0.5, g.y, 'knight');
  houseMsg(vj, { a: 'callserv', id: g.id }); ok(sv.callDoor > now_(), '6: o guarda chamou o criado (' + last() + ')');
  out.push('DBG6 sv ' + sv.x.toFixed(1) + ',' + sv.y.toFixed(1) + ' fl' + (sv.fl || 0) + ' alvo ' + JSON.stringify(hPost(HROLES[3], sv)) + ' guarda ' + g.x.toFixed(1) + ',' + g.y.toFixed(1)); const T6 = hPost(HROLES[3], sv); for (let k = 0; k < 5000 && !(dist(sv.x, sv.y, T6.x, T6.y) < 0.8 && !(sv.fl || 0)); k++) { step(1); housesTick(getT(), 0.1); } out.push('DBG6 depois ' + sv.x.toFixed(1) + ',' + sv.y.toFixed(1) + ' fl' + (sv.fl || 0)); ok(dist(sv.x, sv.y, T6.x, T6.y) < 0.8 && !(sv.fl || 0), '6: o criado veio até a porta');
  vj.x = sv.x + 0.5; vj.y = sv.y; houseMsg(vj, { a: 'vow', id: sv.id }); ok(hRec().vow[estOwner(vj)] === h0.id, '6: juramento feito com o criado (' + last() + ')');
  /* item 1: passagem secreta */
  const P = psSpots(), w = mk('Ladino', P.out[0], P.out[1]); ok(!!P, '1: passagem achada: fora ' + P.out + ' dentro ' + P.ins); ok(psGo(w) && WORLD.bld[tileAt(w.x, w.y)] === P.bi, '1: entrou no castelo pela pedra solta'); ok(psGo(w) && dist(w.x, w.y, P.out[0], P.out[1]) < 0.1, '1: saiu pela passagem');
  /* item 12: doméstica vende o loot, segurança leva ao banco */
  const o = mk('Patrao', CENTER, CENTER + 10), k = estOwner(o), HP = PROPS.find(x => x.kind === 'house' && !x.apt && !x.manor && !(x.tenants || []).length);
  E.r[HP.id] = { owner: k, ownerName: o.name, mode: 'own', paid: estDay(), auth: [], chest: { gem: 2, herb: 3, bread: 2 }, dep: 0, since: Date.now(), seen: Date.now() };
  E.emp = E.emp || {}; E.emp[k] = { id: '91x1', n: 'Miko', g: 'f', tr: 'leal', xp: 0, w: 0, look: 'v_maiko', home: HP.id, mode: 'home', inv: { herb: 1 }, paid: estDay(), warn: 0, messy: false }; empSpawn(k, E.emp[k], true);
  const L = segLoad(); L[k] = [{ id: '91s1', n: 'Bruto', g: 'm', tr: 'valente', xp: 0, w: 0, look: 0, mode: 'home', hp: 160, maxHp: 160, paid: estDay(), warn: 0 }]; segSpawn(k, L[k][0], { x: o.x + 1, y: o.y, fl: 0, fb: -1 });
  empMsg(o, { a: 'sellcat' }); const cat = (sent.filter(m => m.t === 'empsell').slice(-1)[0] || {}).l || []; ok(cat.length >= 1, '12: lista para vender: ' + cat.map(x => x[1] + ' x' + x[2] + ' (' + x[3] + ' cada, ' + x[4] + ')').join('; '));
  const pick = cat.slice(0, 2).map(x => [x[0], x[2]]); empMsg(o, { a: 'order', o: 'sellloot', list: pick }); ok(E.emp[k].mode === 'sell', '12: saiu para vender (' + last() + ')');
  const B0 = (bankLoad().acc[k] || {}).g || 0; step(9000, () => E.emp[k].mode !== 'sell'); ok(E.emp[k].mode === 'home', '12: voltou para casa');
  const sg = L[k][0]; ok(sg.mode === 'bank' && sg.carry > 0, '12: entregou ao segurança, que leva ao banco (' + (sg.carry || 0) + ' de ouro) | ' + last());
  step(9000, () => sg.mode !== 'bank'); ok(((bankLoad().acc[k] || {}).g || 0) > B0, '12: o ouro chegou ao banco (' + B0 + ' -> ' + ((bankLoad().acc[k] || {}).g || 0) + ')');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
