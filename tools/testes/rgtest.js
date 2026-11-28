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
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / '), lastOf = t => sent.filter(m => m.t === t).slice(-1)[0];
  try { let HR = 14; empHour = () => HR; step(40); const U = sucRec(), C = crownRec(), H = hRec();
  /* 53 rainha */
  ok(S.npcs.k_queen && S.npcs.k_queen.name === 'Rainha Isolda Aurenfell', 'a Rainha Isolda esta no castelo: ' + (S.npcs.k_queen && S.npcs.k_queen.name));
  ok(['leal', 'ambicioso'].includes(rgCorwyn()), 'temperamento do Corwyn sorteado: ' + rgCorwyn());
  /* 58 idades */
  const A = rgAges(); ok(HOUSES.every(h => A[h.id] && A[h.id].lord >= 38 && A[h.id].lord <= 55 && A[h.id].heir >= 18 && A[h.id].heir <= 28), 'idades sorteadas: ' + HOUSES.map(h => h.id + ' ' + A[h.id].lord + '/' + A[h.id].spouse + '/' + A[h.id].heir).join(', '));
  const pp = mk('Kael', CENTER + 30, CENTER + 30); sent.length = 0; houseMsg(pp, { a: 'list' }); const HL = lastOf('houses'); ok(HL && HL.l.some(h => / anos/.test(h.lord)), 'aba Casas mostra a idade: ' + (HL && HL.l[0].lord));
  const h0 = HOUSES[0]; A[h0.id].lord = 70; const rd0 = sucRealmDay(); rgDaily(); ok(!Object.keys(rgRec().sick).length || rd0 >= 20, 'antes do dia 20 do reino ninguem adoece (dia ' + rd0 + ')');
  cpRec().born = estDay() - 25; rgRec().agesBorn = cpRec().born; const lord0 = h0.lord; const rnd = Math.random; Math.random = () => 0.01; rgDaily(); Math.random = rnd; ok(rgRec().sick[h0.id + ':lord'], 'dia 26, ' + lord0 + ' (' + rgAge(A[h0.id].lord) + ') adoeceu | ' + last());
  rgRec().sick[h0.id + ':lord'] = estDay(); rgDaily(); ok(h0.lord !== lord0, 'morreu; o herdeiro assumiu: ' + h0.lord + ' (' + rgAge(A[h0.id].lord) + ' anos)');
  const h1 = HOUSES[1], sp = h1.spouse; rgRec().sick[h1.id + ':spouse'] = estDay(); rgDaily(); step(10); ok(rgRec().widow[h1.id] && !Object.values(S.npcs).some(n => n.house === h1.id && n.hrole === 'spouse'), sp + ' morreu; ' + h1.lord + ' viuvo');
  /* 54 titulo de Lorde */
  courtTick = (f => function (n) { const r = f(n); crownRec().bad = 0; crownRec().hp = 100; return r; })(courtTick); C.bad = 0; C.hp = 100; const k = crownKey(pp), kg = S.npcs.k_king; pp.x = kg.x + 1; pp.y = kg.y; pp.fl = kg.fl || 0; pp.fb = kg.fb; C.title[k] = 2; C.favor[k] = 300; pp.gold = 6000; S.audCall = { id: pp.id, until: now_() + 99999 }; HR = 9;
  sent.length = 0; courtMsg(pp, { a: 'title', id: 'k_king' }); ok(C.title[k] === 2 && /Nobreza/.test(last()), 'sem reputacao 50 com a Nobreza, nao | ' + last());
  pp.feats.rg = { nobres: 55 }; Math.random = () => 0.9; S.audCall = { id: pp.id, until: now_() + 99999 }; courtMsg(pp, { a: 'title', id: 'k_king' }); Math.random = rnd; ok(C.title[k] === 2 && rgRec().lordNo[k] && pp.gold === 6000, 'o rei recusou (40%): espera 5 dias | ' + last());
  S.audCall = { id: pp.id, until: now_() + 99999 }; courtMsg(pp, { a: 'title', id: 'k_king' }); ok(C.title[k] === 2 && /recusou/.test(last()), 'pedir de novo antes de 5 dias, nao');
  rgRec().lordNo[k] = 0; Math.random = () => 0.1; S.audCall = { id: pp.id, until: now_() + 99999 }; courtMsg(pp, { a: 'title', id: 'k_king' }); Math.random = rnd; ok(C.title[k] === 3 && pp.gold === 1000, 'aceitou: Lorde, 5.000 de ouro | ' + last());
  const q2 = mk('Lia', 0, 0); q2.feats.rg = { nobres: 0 }; hFavor(q2, 'valcarne', 8, 'tarefa cumprida'); ok(q2.feats.rg.nobres === 3, 'tarefa de uma casa: +3 com a Nobreza');
  /* 56 rotina */
  HR = 13; step(40); const kk = S.npcs.k_king; ok(kk && (kk.fl || 0) === 2, 'das 12h as 14h o rei esta no conselho (andar ' + (kk && kk.fl) + ')');
  ok(['k_hand', 'k_coin', 'k_cmd', 'k_maester'].every(id => S.npcs[id] && (S.npcs[id].fl || 0) === 2), 'Mao, Moeda, Comandante e Meistre no conselho');
  HR = 20; step(40); ok((S.npcs.k_king.fl || 0) === 1 && (S.npcs.k_queen.fl || 0) === 1, 'as 20h, jantar no andar 1 (rei e rainha)');
  HR = 23; step(40); ok((S.npcs.k_king.fl || 0) === 4, 'as 23h o rei dorme no andar 4');
  /* 57 invasao */
  const cb = castleB(), cbi = castleBi(), v = mk('Rui', 0, 0); HR = 14; const [gx, gy] = localToWorld(cb, 9.5, 12); v.x = gx; v.y = gy; v.fl = 0; v.fb = -1; step(30); ok(!(v.wanted > now_()), 'de dia, o salao do trono e aberto');
  const g2 = S.npcs.k_maester; v.fl = 2; v.fb = cbi; v.x = g2.x + 1; v.y = g2.y; sent.length = 0; HR = 15; step(40); ok(v.wanted > now_() && (v.fl || 0) === 0, 'sem titulo no andar 2: visto 2 s, posto para fora e procurado | ' + last());
  /* 51 prova */
  trRec().bastardOut = 1; const [lx, ly] = rgLetterSpot(); const w = mk('Nina', lx, ly); w.fl = 4; w.fb = cbi; w.dev = true; rgMsg(w, { a: 'search' }); step(35); ok(w.inv.bproof === 1, 'revirou a gaveta do aposento real e achou as cartas | ' + last());
  const ms = S.npcs.k_maester; w.fl = ms.fl || 0; w.fb = ms.fb; w.x = ms.x + 1; w.y = ms.y; U.alive.alaric = 1; rgMsg(w, { a: 'deliver', id: 'k_maester' }); ok(U.bastardProven && !sucLine().includes('alaric') && infRec().faith.aurenfell <= -40, 'prova entregue: Alaric fora da linha, Fe condena | linha ' + sucLine().slice(0, 3).join(','));
  /* 52 Vesper */
  HR = 22; step(20); const vs = S.npcs.tr_smug; const z = mk('Zeca', vs.x + 1, vs.y); z.gold = 2000; rgMsg(z, { a: 'prot' }); ok(rgRec().prot[estOwner(z)].on && tatKnown(z, 'under'), 'pagou protecao: os gatunos nao roubam (' + rgRec().prot[estOwner(z)].cost + '/dia)');
  rgMsg(z, { a: 'merc', n: 1 }); rgMsg(z, { a: 'merc', n: 1 }); ok(rgRec().merc[estOwner(z)] === 2 && z.gold === 2000 - rgRec().prot[estOwner(z)].cost - 400, 'alugou 2 capangas (400)');
  const cap = Object.values(S.npcs).find(n => n.kind === 'captain'); z.x = cap.x + 1; z.y = cap.y; rgMsg(z, { a: 'denounce' }); step(10); ok(rgVesperGone() && !S.npcs.tr_smug, 'a Guarda fez a batida: Vesper sumiu | ' + last());
  /* 59 */
  ok(/cinco/.test(fs0), 'limite de seguranças: cinco');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
ctx.fs0 = fs.readFileSync('js/staff.js', 'utf8').includes('No máximo cinco seguranças') ? 'cinco' : 'dois';
vm.runInContext(code, ctx);
