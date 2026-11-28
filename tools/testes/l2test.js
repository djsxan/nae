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
  try { let HR = 10; empHour = () => HR; step(40); const H = hRec(), C = crownRec(), nd = () => { const d = estDay(); while (estDay() === d) setT(getT() + 5000); };
  /* 1. extincao: lorde e herdeiro em 3 dias, sem filhos */
  const hid = 'thornvale', h = HOUSE_BY[hid]; lnRec().kids[hid] = []; const heirN = h.heir; mr2FamDead(h, 'heir', 'teste'); ok(!fhIs(hid) && fhRec().noHeir[hid], 'o herdeiro morreu sem filhos: a casa continua, mas sem herdeiro');
  trLordDead(hid, 'teste'); step(15); ok(fhIs(hid) && fhRec().h[hid].why === 'extinct' && !Object.values(S.npcs).some(n => n.court === 'house' && n.house === hid), 'o lorde morreu sem herdeiro: a ' + h.n + ' se extinguiu e a familia sumiu | ' + last());
  ok(!sucLine().includes('h:' + hid) && !mrCandidates(hid).length && !trTargets().some(t => t.k === 'l:' + hid), 'saiu da linha, dos casamentos e das tramas');
  ok(/extinta/.test((housePublic(mk('Ivo', 0, 0)).l.find(x => x.id === hid) || {}).lord || ''), 'a aba Casas mostra a casa extinta');
  const h2 = HOUSE_BY.solmire; lnRec().kids.solmire = [{ id: 99, n: 'Teo', g: 'm', a0: ageNow(10) }]; mr2FamDead(h2, 'heir', 'teste'); trLordDead('solmire', 'teste'); ok(!fhIs('solmire') && fhRec().noHeir.solmire, 'com filho vivo, a Casa Solmire continua: o filho virou herdeiro e depois lorde (agora sem herdeiro)');
  /* 2. exilio */
  const S0 = sgRec(); S0.on = 1; S0.troop = 'draemor'; S0.rebel = 'corwyn'; sgEnd('d', 'captured'); ok(fhIs('draemor') && fhRec().h.draemor.why === 'exiled', 'a Casa Draemor liderou a rebeliao e perdeu: exilio | ' + last());
  /* 3. pedir o casarao ao rei */
  const p = mk('Kael', 0, 0), k = estOwner(p); fhAsk(p, { h: hid }); ok(/Lorde/.test(last()), 'sem titulo de Lorde, nao | ' + last());
  C.title[k] = PH.title; C.favor[crownKey(p)] = 20; fhAsk(p, { h: hid }); ok(/favor da coroa/.test(last()), 'favor da coroa baixo, nao');
  C.favor[crownKey(p)] = 60; fhAsk(p, { h: hid }); ok(/audi/.test(last()), 'so na audiencia');
  S.audCall = { id: p.id, until: now_() + 99999 }; fhAsk(p, { h: hid }); const sb = BUILDINGS.indexOf(hSeatB(hid)), pid = 'm' + sb;
  ok(fhRec().h[hid].to === k && E.r[pid] && E.r[pid].owner === k && PROPS_BY[pid], 'o rei deu o casarao da antiga ' + h.n + ' ao Kael (' + pid + ')');
  ok(phManors(k).some(m => m.pid === pid), 'serve para fundar a casa');
  fhAsk(p, { h: 'draemor' }); ok(/já lhe deu/.test(last()), 'um casarao por jogador');
  /* 4. fundar no casarao dado, tarefas */
  H.favor[k] = { valcarne: 35, moranthe: 30 }; bankLoad().acc[k] = { g: 9000, loan: 0, due: 0, wk: estDay() }; phFound(p, { n: 'Corvo Negro', motto: 'A Noite Tem Asas', ch: 'raven', f1: '#18181c', f2: '#3a2458', m: '#d9dde2', bi: sb });
  const ph = phMine(k); ok(ph, 'fundou a Casa Corvo Negro | ' + last()); step(30);
  const sv = Object.values(S.npcs).find(n => n.court === 'phouse' && n.house === ph.id && n.hrole === 'serv'); p.x = sv.x + 1; p.y = sv.y; p.fl = sv.fl || 0; p.fb = sv.fb;
  const q = mk('Lia', sv.x + 1.5, sv.y), kq = estOwner(q); q.fl = sv.fl || 0; q.fb = sv.fb; houseMsg(q, { a: 'vow', id: sv.id }); ok(H.vow[kq] === ph.id, 'Lia jurou lealdade');
  sent.length = 0; houseMsg(p, { a: 'vtnew', id: sv.id, k: 'hunt', i: 1, n: 0, g: 1, f: 1 }); const T1 = vtList(ph.id)[0]; ok(T1 && T1.mon === 'wolf' && T1.n === 3 && lastOf('phhouse2'), 'tarefa criada: ' + (T1 && vtText(T1)) + ' (50 de ouro e +5 de favor, ouro pago na hora)');
  houseMsg(q, { a: 'vttake', id: sv.id, tid: T1.id }); ok(T1.taker === kq, 'Lia aceitou');
  const g0 = q.gold | 0, f0 = (H.favor[kq] || {})[ph.id] || 0; for (let i = 0; i < 3; i++) killMonster({ type: 'wolf', id: 9000 + i, x: q.x, y: q.y, hp: 0 }, q); ok(!vtList(ph.id).length && (q.gold | 0) - g0 === 50 && ((H.favor[kq] || {})[ph.id] || 0) - f0 === 5, 'tres lobos: tarefa cumprida, +50 de ouro e +5 de favor');
  houseMsg(p, { a: 'vtnew', id: sv.id, k: 'deliver', i: 0, n: 0, g: 1, f: 0 }); const T2 = vtList(ph.id)[0]; houseMsg(q, { a: 'vttake', id: sv.id, tid: T2.id }); q.inv.log = 2; houseMsg(q, { a: 'vtgive', id: sv.id }); ok(vtList(ph.id).length === 1 && /Faltam/.test(last()), 'entregar com itens faltando, nao');
  q.inv.log = 4; houseMsg(q, { a: 'vtgive', id: sv.id }); step(15); ok(!vtList(ph.id).length && q.inv.log === 1 && (p.inv.log | 0) === 3, 'entregou 3 toras; elas foram para o lorde');
  houseMsg(p, { a: 'vtnew', id: sv.id, k: 'guard', i: 0, n: 0, g: 0, f: 1 }); const T3 = vtList(ph.id)[0]; houseMsg(q, { a: 'vttake', id: sv.id, tid: T3.id }); HR = 8.5; step(700, () => !vtList(ph.id).length); ok(!vtList(ph.id).length, 'montou guarda no casarao das 8h as 10h por 60 s: cumprida');
  houseMsg(p, { a: 'vtnew', id: sv.id, k: 'escort', i: 0, n: 0, g: 1, f: 0 }); const T4 = vtList(ph.id)[0]; houseMsg(q, { a: 'vttake', id: sv.id, tid: T4.id }); q.x = p.x + 1; q.y = p.y; step(1000, () => !vtList(ph.id).length); ok(!vtList(ph.id).length, 'acompanhou o lorde por 90 s: cumprida');
  /* 5. herdeiro escolhido */
  const M = { kind: 'npc', who: { id: 'h:valcarne:heir', n: 'Sor Edric Valcarne', kind: 'hh_heir_valcarne' }, since: estDay(), mood: 70, kids: [{ n: 'Ana Valcarne', g: 'f', a0: ageNow(22) }, { n: 'Rui Valcarne', g: 'm', a0: ageNow(25) }], births: 2, home: 'fam' }; mrRec().m[k] = M;
  ok((phHeirNow(ph) || {}).n.startsWith('Rui'), 'sem escolha: o filho mais velho adulto (' + (phHeirNow(ph) || {}).n + ')');
  houseMsg(p, { a: 'heir2', id: sv.id, k: kq }); ok(ph.heir === kq && phHeirNow(ph).k === kq, 'o lorde escolheu a vassala Lia');
  houseMsg(p, { a: 'heir2', id: sv.id, k: 'sp' }); ok(phHeirNow(ph).k === 'sp', 'o lorde escolheu o conjuge');
  houseMsg(p, { a: 'heir2', id: sv.id, k: '' }); ok(phHeirNow(ph).n.startsWith('Rui'), 'voltou a escolha do jogo');
  /* 5b. rei jogador perde a coroa: o filho NPC vira rei e o lorde governa */
  sucApplyKing('h:' + ph.id); step(10); ok(rkIsKing(p), 'Kael e o rei');
  rkEnd('a idade'); const U = sucRec(); ok(U.king === 'h:' + ph.id && rkRec().npcKing && /Rei Rui/.test(sucKingName()) && rkIsKing(p) && ph.owner === k, 'perdeu a coroa: ' + sucKingName() + ' sobe ao trono e Kael governa por ele | ' + last());
  step(20); ok(S.npcs.k_king && S.npcs.k_king.kind === 'mr_young', 'o rei no trono tem a aparencia do filho');
  rkEnd('veneno'); ok(M.kids[1].dead && rkRec().npcKing && rkRec().npcKing.src === 'kid:0' && /Rainha Ana/.test(sucKingName()), 'o rei Rui morreu envenenado: a irma Ana sobe (' + sucKingName() + ')');
  rkEnd('a idade'); ok(M.kids[0].dead && rkRec().npcKing && rkRec().npcKing.src === 'sp', 'Ana morreu: o conjuge sobe (' + sucKingName() + ')');
  rkEnd('um punhal'); ok(M.dead && !rkRec().npcKing, 'sem filho nem conjuge: a coroa segue a regra antiga (' + sucKingName() + ')');
  /* 6. casa parada */
  const A = bankLoad().acc[ph.owner] || (bankLoad().acc[ph.owner] = { g: 0, loan: 0, due: 0, wk: estDay() }); ph.seen = estDay() - 3; const a0 = A.g; phDaily(); ok(A.g === a0, 'lorde sumido: a casa fica parada, sem renda');
  ph.seen = estDay(); phDaily(); ok(A.g > a0, 'lorde por perto: renda de volta');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
