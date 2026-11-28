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
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / '), lastOf = t => sent.filter(m => m.t === t).slice(-1)[0];
  try { let HR = 10; empHour = () => HR; step(40); const C = crownRec(), bi = castleBi(), b = castleB();
  const at = (p, fl, u, v) => { const [x, y] = localToWorld(b, u, v); Object.assign(p, { x, y, fl, fb: fl ? bi : -1 }); };
  const near = (p, id) => { const n = S.npcs[id]; Object.assign(p, { x: n.x + 0.8, y: n.y, fl: n.fl || 0, fb: n.fb }); return n; };
  /* 1. zonas */
  const p = mk('Kael', 0, 0), k = crownKey(p); C.title[k] = 3; at(p, 0, 10, 10); ok(rgCastleAllowed(p), 'terreo aberto de dia');
  at(p, 2, 10, 10); ok(!rgCastleAllowed(p), 'Lorde sem cargo nem convite nao sobe ao 2o andar');
  HR = 22; at(p, 0, 10, 10); ok(!rgCastleAllowed(p), 'a noite nem o terreo'); HR = 10;
  /* 2. convite */
  C.favor[k] = 20; near(p, 'k_hand'); kcMsg(p, { a: 'cminv' }); ok(kcRec().inv[k] !== estDay(), 'favor 20: sem convite');
  C.favor[k] = 40; near(p, 'k_hand'); kcMsg(p, { a: 'cminv' }); at(p, 2, 10, 10); const ok2 = rgCastleAllowed(p); at(p, 4, 6, 3); ok(ok2 && !rgCastleAllowed(p), 'convite da Mao: sobe ao 2o, mas nao aos aposentos reais (4o)');
  /* 3. o rei no trono em dois turnos */
  C.bad = 0; C.hp = 90; const kp = () => { const d = COURT.find(x => x.id === 'k_king'); return courtPost(d, now_()); };
  const r10 = kp(); HR = 13; const r13 = kp(); HR = 15; const r15 = kp(); HR = 18; const r18 = kp(); HR = 10;
  ok(r10[1] === 'throne' && r13[0] === 2 && r15[1] === 'throne' && r18[1] !== 'throne', 'rei: trono as 10h, conselho as 13h, trono as 15h, aposentos as 18h');
  HR = 10; const a10 = audienceOpen(); HR = 13; const a13 = audienceOpen(); HR = 15; const a15 = audienceOpen(); HR = 18; const a18 = audienceOpen(); HR = 10; ok(a10 && !a13 && a15 && !a18, 'fila do arauto nos dois turnos (9-12 e 14-17)');
  /* 4. trabalho: escriba */
  const q = mk('Lia', 0, 0), kq = crownKey(q); near(q, 'k_maester'); kcMsg(q, { a: 'cmhire', j: 'scribe' }); ok(kcJob(q) && kcJob(q).j === 'scribe', 'contrato de escriba com o Meistre | ' + last());
  at(q, 2, 10, 10); const s2 = rgCastleAllowed(q); at(q, 4, 6, 3); ok(s2 && !rgCastleAllowed(q), 'escriba: entra no conselho, nao nos aposentos');
  near(q, 'k_maester'); kcMsg(q, { a: 'cmshift' }); at(q, 2, 10, 10); ok(q.kcShift, 'turno comecou'); const g0 = q.gold; const rnd = Math.random; Math.random = () => 0.05; const s0 = secList(q).length; step(800, () => !q.kcShift); Math.random = rnd;
  ok(!q.kcShift && q.gold - g0 === 35 && secList(q).length === s0 + 1, 'turno cumprido: +35 de ouro e um segredo ouvido nas atas | ' + last());
  near(q, 'k_maester'); kcMsg(q, { a: 'cmshift' }); at(q, 0, 10, 10); q.x += 60; q.fl = 0; q.fb = -1; step(15); ok(!q.kcShift && sent.slice(-8).some(m => /perdido/.test(m.text || '')), 'saiu do posto: perdeu o turno');   /* um aviso de nascimento pode chegar logo depois */
  /* 5. servical e o veneno */
  const sv = mk('Rui', 0, 0); near(sv, 'k_cook'); kcMsg(sv, { a: 'cmhire', j: 'serv' }); at(sv, 1, 3, 3); ok(kcJob(sv).j === 'serv' && rgCastleAllowed(sv) && trSeenCup(sv) === false, 'servical: entra na cozinha e ninguem estranha a mao perto da taca');
  /* 6. calabouco */
  const r = mk('Bran', 0, 0); r.crimes = ['atentado contra a realeza']; jailPlayer(r, 60000); ok(r.kjail, 'crime contra a coroa: calabouco do castelo');
  const n2 = mk('Nob', 0, 0); C.title[crownKey(n2)] = 1; n2.crimes = ['agressão']; jailPlayer(n2, 60000); ok(n2.kjail, 'preso nobre (Escudeiro): calabouco');
  const pl = mk('Zé', 0, 0); pl.crimes = ['agressão']; jailPlayer(pl, 60000); ok(!pl.kjail, 'o resto vai para a cadeia da cidade');
  /* 7. tortura */
  const t = mk('Grim', 0, 0); near(t, 'k_jailer'); kcMsg(t, { a: 'cmhire', j: 'torturer' }); const pr = kcPrisAdd('spy', 'valcarne', 'Edrin, espião da Casa Valcarne'); step(15); ok(kcJob(t).j === 'torturer' && S.npcs['kp_' + pr.id] && S.npcs['kp_' + pr.id].fl === -1, 'preso NPC no calabouco: ' + pr.n);
  near(t, 'k_torturer'); ok(t.fl === -2 && rgCastleAllowed(t), 'torturador desce a sala de tortura');
  Math.random = () => 0.1; const sT = secList(t).length; kcMsg(t, { a: 'cmtorture', id: 'n' + pr.id }); ok(secList(t).length === sT + 1 && lastOf('cmfade'), 'sessao 1: tela escurece e o espiao falou | ' + last());
  t.kcTortT = 0; kcMsg(t, { a: 'cmtorture', id: 'n' + pr.id }); t.kcTortT = 0; kcMsg(t, { a: 'cmtorture', id: 'n' + pr.id }); Math.random = rnd; step(15); ok(!kcRec().pris.some(x => x.id === pr.id) && !S.npcs['kp_' + pr.id], 'na 3a sessao o preso morreu | ' + last(2));
  secList(r).push({ h: 'moranthe', k: 'plan', d: estDay(), t: 'O plano da Casa Moranthe: x' }); Math.random = () => 0.1; t.kcTortT = 0; kcMsg(t, { a: 'cmtorture', id: 'p' + r.id }); Math.random = rnd; const limbs = BODY_PARTS.filter(x => /arm|leg|braco|perna|hand|foot/i.test(x));
  ok(secList(t).some(s => s.h === 'moranthe' && s.k === 'plan') && limbs.length && limbs.every(x => r.body[x] === 75), 'jogador torturado: segredo arrancado e membros feridos (' + limbs.join(', ') + ')');
  t.kcTortT = 0; kcMsg(t, { a: 'cmtorture', id: 'p' + r.id }); Math.random = () => 0.1; t.kcTortT = 0; kcMsg(t, { a: 'cmtorture', id: 'p' + r.id }); Math.random = rnd; ok(r.hp === 1, 'na 3a sessao o jogador desmaiou (sem morrer)');
  const x0 = mk('Ana', 0, 0); near(x0, 'k_torturer'); kcMsg(x0, { a: 'cmtorture', id: 'p' + r.id }); ok(r.kjS === 0, 'sem o oficio, ninguem tortura');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
