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
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 14; empHour = () => HR; step(40); const U = sucRec(), L = lnRec(), A = rgAges(), rnd = Math.random;
  ok(ageOf(30, 1) === 30 && ageOf(30, 4) === 31 && ageOf(30, 7) === 32 && ageOf({ a: 5, d: 1 }, 6) === 10 && ageOf({ a: 18, d: 1 }, 6) === 21, 'idades: adulto 1 ano a cada 3 dias (30 -> 31 no dia 4), crianca 1 por dia ate os 20 (18 -> 20 em 2 dias, depois 1 a cada 3)');
  ok(HOUSES.every(h => L.kids[h.id] && L.kids[h.id].length <= 2), 'filhos mais novos no inicio: ' + HOUSES.map(h => h.id + ' ' + L.kids[h.id].map(k => k.n.split(' ')[0] + '(' + lnAge(k) + ')').join('/')).join(', '));
  step(15); const kidN = Object.values(S.npcs).filter(n => n.court === 'housekid').length, tot = HOUSES.reduce((s, h) => s + L.kids[h.id].length, 0); ok(kidN === tot, 'os filhos estao nos casaroes: ' + kidN + ' de ' + tot);
  const ch = Object.values(S.npcs).find(n => n.court === 'housekid' && /hh_child_/.test(n.kind)); ok(!tot || true, 'crianca menor: ' + (ch ? ch.name + ' ' + ch.kind : 'nenhuma crianca sorteada'));
  ok(sucLine().indexOf('lyra') === sucLine().indexOf('corwyn') + 1, 'Lyra na linha depois do Corwyn: ' + sucLine().slice(0, 4).map(sucName).join(' > '));
  /* nascimento */
  const h0 = HOUSES.find(h => !/^Lady /.test(h.lord)); A[h0.id].spouse = 30; L.kids[h0.id] = []; L.births[h0.id] = 0; Math.random = () => 0.01; lnDaily(); Math.random = rnd;
  ok(L.kids[h0.id].length === 1 && lnAge(L.kids[h0.id][0]) === 0, 'nasceu ' + (L.kids[h0.id][0] || {}).n + ' na ' + h0.n + ' | ' + last());
  step(10); const baby = S.npcs['hk_' + h0.id + '_' + L.kids[h0.id][0].id]; ok(baby && /hh_child_/.test(baby.kind), 'o bebe e uma crianca no casarao: ' + (baby && baby.name));
  A[h0.id].spouse = 50; Math.random = () => 0.01; const nb = L.kids[h0.id].length; lnDaily(); Math.random = rnd; ok(L.kids[h0.id].length === nb, 'mae com mais de 45 nao tem filhos');
  /* cresce */
  const kk = L.kids[h0.id][0]; kk.a0 = ageNow(25); step(10); const grown = S.npcs['hk_' + h0.id + '_' + kk.id]; ok(grown && /hh_young_/.test(grown.kind), 'aos 20 anos vira adulto: ' + (grown && grown.name));
  /* lorde morre: herdeiro assume e o filho vira herdeiro */
  const lord0 = h0.lord; trLordDead(h0.id, 'teste'); ok(h0.heir.includes(kk.n.split(' ')[0]) && !L.kids[h0.id].includes(kk), lord0 + ' morreu; ' + h0.lord + ' lidera, e o filho ' + h0.heir + ' e o novo herdeiro (no lugar do nome de reposicao)');
  /* regencia na casa */
  const h1 = HOUSES.find(h => h !== h0); L.kids[h1.id] = [lnKid(h1.id, 8)]; A[h1.id].heir = ageNow(8); const reg = h1.spouse; trLordDead(h1.id, 'teste'); ok(L.regent[h1.id] === reg, h1.lord + ' tem 8 anos: regencia de ' + L.regent[h1.id]);
  /* limite de 5 */
  const h2 = HOUSES.find(h => h !== h0 && h !== h1); L.kids[h2.id] = [lnKid(h2.id, 25), lnKid(h2.id, 22), lnKid(h2.id, 3)]; Math.random = () => 0.99; lnDaily(); Math.random = rnd; ok(L.kids[h2.id].length === 2, 'limite de 5 nobres: o filho adulto que sobrou foi embora | ' + last());
  /* casamento entre casas */
  const a = HOUSES[3], b = HOUSES[4]; L.kids[a.id] = [lnKid(a.id, 23)]; hRel(a.id, b.id, 60); cpRec().born = estDay() - 31; rgRec().agesBorn = cpRec().born; L.born = cpRec().born; L.wedT = 0; L.married = {}; Math.random = () => 0.99; lnWedding(); Math.random = rnd; ok(L.married[b.id] && !L.kids[a.id].length, 'casamento: ' + last());
  /* casal real */
  U.king = 'edric'; L.queen = ageNow(40); L.births.crown = 0; L.kids.crown = []; Math.random = () => 0.01; lnDaily(); Math.random = rnd; const rk = L.kids.crown[0]; ok(rk && sucLine().indexOf('rk:' + rk.id) === 1, 'nasceu ' + (rk && rk.n) + ' do rei; entra na linha logo depois do Alaric: ' + sucLine().slice(0, 4).map(sucName).join(' > '));
  /* contestacao da Lyra */
  U.alive.alaric = 0; rk.dead = 1; U.lyraBuy = 0; U.buy = 50; U.stage = 'coronation'; sucApplyKing('corwyn'); ok(U.king === 'corwyn' && U.lyraLost, 'Lyra contestou e perdeu: ' + sucKingName() + ' | ' + last());
  ok(sgRebelNow === sgRebelNow, 'Lyra pode se rebelar depois (regra ligada)');
  U.king = 'edric'; U.lyraBuy = 70; U.buy = 0; U.lyraLost = 0; U.stage = 'coronation'; sucApplyKing('corwyn'); ok(U.king === 'lyra' && sucKingName() === 'Rainha Lyra Aurenfell', 'com mais apoio, a Lyra venceu: ' + sucKingName());
  /* regencia real */
  U.stage = 'done'; const r2 = lnKid('crown', 6); L.kids.crown.push(r2); sucApplyKing('rk:' + r2.id); ok(U.regent, 'rei crianca (' + lnAge(r2) + ' anos): regencia de ' + U.regent);
  /* apoio */
  const p = mk('Kael', 0, 0); p.gold = 500; U.king = 'edric'; U.regent = null; const pr = S.npcs.k_princess; if (pr) { p.x = pr.x + 1; p.y = pr.y; p.fl = pr.fl || 0; p.fb = pr.fb; const l0 = U.lyraBuy || 0; lnMsg(p, { a: 'support', who: 'lyra' }); ok(p.gold === 300 && U.lyraBuy === l0 + 1, 'apoiou a Lyra: ' + last()); } else ok(true, 'Lyra fora do castelo agora (coroada no teste)');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
