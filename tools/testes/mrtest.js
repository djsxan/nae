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
  try { let HR = 14; empHour = () => HR; step(40); const rnd = Math.random, hid = 'valcarne', H = hRec();
  const lord = Object.values(S.npcs).find(n => n.court === 'house' && n.house === hid && n.hrole === 'lord'); const p = mk('Kael', lord.x + 1, lord.y); p.fl = lord.fl || 0; p.fb = lord.fb; const k = estOwner(p);
  sent.length = 0; mrMsg(p, { a: 'cands', h: hid }); const C = lastOf('mrcands'); ok(C && C.list.some(c => c.id === 'h:valcarne:heir'), 'candidatos da Casa Valcarne: ' + (C && C.list.map(c => c.n + ' (' + c.dote + ')').join(', ')));
  p.gold = 3000; mrMsg(p, { a: 'propose', c: 'h:valcarne:heir', dote: 1500 }); ok(!mrRec().eng[k] && /favor 40/.test(last()), 'sem favor 40, o lorde nao considera | ' + last());
  H.favor[k] = { valcarne: 45 }; Math.random = () => 0.9; mrMsg(p, { a: 'propose', c: 'h:valcarne:heir', dote: 1500 }); Math.random = rnd; ok(!mrRec().eng[k] && p.gold === 3000 - 1500 + 1350, 'recusado (50%): o dote volta com 10% de perda | ' + last());
  mrMsg(p, { a: 'propose', c: 'h:valcarne:heir', dote: 1500 }); ok(/amanh/.test(last()), 'pedir de novo no mesmo dia, nao');
  mrRec().no = {}; Math.random = () => 0.55; mrMsg(p, { a: 'propose', c: 'h:valcarne:heir', dote: 2000 }); Math.random = rnd; ok(mrRec().eng[k] && mrRec().eng[k].who.n === HOUSE_BY.valcarne.heir, 'com dote maior (60%), aceitou: noivado com ' + (mrRec().eng[k] || { who: {} }).who.n);
  /* falta na cerimonia */
  const startC = pl => { const pr = S.npcs.priest, o = [pl.x, pl.y, pl.fl, pl.fb]; Object.assign(pl, { x: pr.x + 1, y: pr.y, fl: 0, fb: -1 }); mrMsg(pl, { t: 'casar', a: 'start' }); }; ok(mrRec().eng[k] && mrRec().eng[k].until === estDay() + MR.limit && !mrRec().eng[k].st, 'noivo: prazo de ' + MR.limit + ' dias, cerimonia so quando pedir');
  /* cerimonia */
  const d1 = estDay(); while (estDay() === d1) setT(getT() + 5000); HR = 17.2; const T = BUILDINGS[templeBi()], [tx, ty] = [T.x + Math.floor(T.w / 2), T.y + Math.floor(T.h / 2)]; startC(p); p.x = tx; p.y = ty; p.fl = 0; p.fb = -1; sent.length = 0; step(1500, () => mrOf(k));
  const M = mrOf(k); ok(M && H.vow[k] === 'valcarne' && (H.favor[k].valcarne >= 85), 'casou na Catedral; entrou na Casa Valcarne com favor alto (' + H.favor[k].valcarne + ')');
  ok(lastOf('mrmenu') && lastOf('mrmenu').homes.some(h => h.id === 'fam'), 'escolher onde morar: ' + (lastOf('mrmenu') || { homes: [] }).homes.map(h => h.n).join(', '));
  HR = 13; step(20); const sp = S.npcs[mrSpouseId(k)]; ok(sp && !Object.values(S.npcs).some(n => n.court === 'house' && n.house === hid && n.hrole === 'heir'), 'o conjuge vive com o jogador (NPC proprio) e saiu do posto de herdeiro: ' + (sp && sp.name));
  /* moradia propria */
  const pid = Object.keys(PROPS_BY).find(x => PROPS_BY[x].kind === 'house' && !PROPS_BY[x].apt && !PROPS_BY[x].manor); E.r[pid] = { owner: k, ownerName: 'Kael', mode: 'own', paid: estDay(), auth: [] };
  mrMsg(p, { a: 'home', home: 'p:' + pid }); ok(M.home === 'p:' + pid, 'mudou o conjuge para a casa do jogador: ' + PROPS_BY[pid].name);
  HR = 13; step(80); const sp2 = S.npcs[mrSpouseId(k)], hb = PROPS_BY[pid].bi; ok(sp2 && WORLD.bld[tileAt(sp2.x, sp2.y)] === hb, 'o conjuge foi para a casa nova');
  /* acompanhar e presente */
  p.x = sp2.x + 1; p.y = sp2.y; p.gold = 100; mrMsg(p, { a: 'follow' }); p.x += 6; step(30); ok(dist(sp2.x, sp2.y, p.x, p.y) < 3, 'acompanha o jogador');
  const m0 = M.mood; mrMsg(p, { a: 'gift' }); ok(M.mood === Math.min(100, m0 + 10) && p.gold === 70, 'presente: humor ' + m0 + ' -> ' + M.mood);
  mrMsg(p, { a: 'follow' });
  /* noite juntos e filho */
  HR = 22; const bed = BEDS.findIndex(b => b.bi === hb); step(80); p.x = BEDS[bed].x; p.y = BEDS[bed].y; p.sleep = bed; Math.random = () => 0.1; sent.length = 0; step(10); Math.random = rnd; ok(M.preg && lastOf('mrfade'), 'noite juntos: tela escurece e ela engravidou (nasce em 5 dias)');
  p.sleep = null; M.preg = estDay(); mrBirths(); ok(M.kids.length === 1, 'nasceu ' + (M.kids[0] || {}).n + ' | ' + last());
  /* realeza */
  const q = mk('Lia', 0, 0); const kq = estOwner(q); crownRec().favor[kq] = 50; q.gold = 4000; const pr = presider() || S.npcs.k_king; q.x = pr.x + 1; q.y = pr.y; q.fl = pr.fl || 0; q.fb = pr.fb; mrMsg(q, { a: 'propose', c: 'r:lyra', dote: 3000 }); ok(!mrRec().eng[kq] && /audi/.test(last()), 'familia real so na audiencia');
  S.audCall = { id: q.id, until: now_() + 99999 }; Math.random = () => 0.1; mrMsg(q, { a: 'propose', c: 'r:lyra', dote: 3000 }); Math.random = rnd; ok(mrRec().eng[kq] && mrRec().eng[kq].who.id === 'r:lyra', 'na audiencia, o rei aceitou: noiva da Princesa Lyra');
  /* entre jogadores */
  const a = mk('Ana', 10, 10), b = mk('Beto', 10.5, 10); mrMsg(a, { a: 'askp', to: 'Beto' }); mrMsg(b, { a: 'answer', yes: 1 }); ok(mrRec().eng[estOwner(a)] && mrRec().eng[estOwner(b)], 'jogadores noivos');
  const d2 = estDay(); while (estDay() === d2) setT(getT() + 5000); startC(a); a.x = tx; a.y = ty; b.x = tx + 0.5; b.y = ty; step(1500, () => mrOf(estOwner(a))); ok(mrOf(estOwner(a)) && mrOf(estOwner(b)) && mrOf(estOwner(a)).partner === estOwner(b), 'Ana e Beto se casaram | ' + last());
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
