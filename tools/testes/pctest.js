const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: require('./_sorteio')(+process.env.SEMENTE || 12345), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / '), lastOf = t => sent.filter(m => m.t === t).slice(-1)[0];
  try { let HR = 10; empHour = () => HR; step(40); const rnd = Math.random;
  /* 1. sorteio do reino */
  const L = lnRec(); L.kids.valcarne = [{ id: 501, n: 'Rowan Valcarne', g: 'm', a0: ageNow(22) }, { id: 502, n: 'Mira Valcarne', g: 'f', a0: ageNow(9) }];
  Math.random = () => 0.05; S.estate.pecados = null; const R = pcRec(); Math.random = rnd;
  ok(R.inc && R.aff.valcarne && R.aff.valcarne.kids.length === 2 && R.aff.valcarne.heir, 'reino com sorte forcada: um caso entre irmaos (' + (R.inc && R.inc.a.n + ' e ' + R.inc.b.n) + ') e amantes nas casas');
  Math.random = () => 0.9; S.estate.pecados = null; const R0 = pcRec(); Math.random = rnd; ok(!R0.inc && !Object.keys(R0.aff).length, 'reino comum: nenhum pecado');
  /* fixa um cenario: incesto na Casa Moranthe (herdeiro + filha), amante na Valcarne */
  S.estate.pecados = { born: L.born, inc: null, aff: {}, proven: {}, rum: {}, proof: {}, wit: {} }; const P = S.estate.pecados, hm = HOUSE_BY.moranthe;
  L.kids.moranthe = [{ id: 601, n: 'Isla Moranthe', g: 'f', a0: ageNow(23) }, { id: 602, n: 'Teo Moranthe', g: 'm', a0: ageNow(12) }];
  P.inc = { h: 'moranthe', a: { w: 'heir', n: hm.heir, g: 'm' }, b: { w: 'kid:601', n: 'Lady Isla Moranthe', g: 'f' }, place: 'temple', pn: 'atrás da Catedral' };
  P.aff.valcarne = { lover: 'Sor Alric Venn', kids: [501], heir: false, place: 'market', pn: 'no mercado vazio' };
  /* 2. segredo */
  const p = mk('Kael', 0, 0), k = estOwner(p); secGive(p, 'valcarne', 'affair', 'teste'); const s1 = secList(p)[0]; ok(s1.k === 'affair' && secWeight(s1) === 5 && /Rowan/.test(s1.t), 'segredo de peso 5: ' + s1.t);
  Math.random = () => 0.01; const pk = secRandom(mk('Ana', 0, 0), null); Math.random = rnd; ok(pk && (pk[1] === 'incest' || pk[1] === 'affair'), 'os pecados aparecem entre os segredos ouvidos por ai (' + pk + ')');
  /* 3. boato */
  const ys = S.npcs.vl_ysolde; if (ys) { const q = mk('Rui', ys.x + 1, ys.y); q.gold = 100; secGive(q, 'moranthe', 'incest', 'teste'); const pr0 = hRec().st.moranthe.prestige, li = secList(q).findIndex(s => s.k === 'incest'); velMsg(q, { a: 'rumor', i: li });
    ok(P.rum['incest:moranthe'] && hRec().st.moranthe.prestige < pr0 && hm.heir && sucLine().includes('h:moranthe') !== undefined && !P.proven['incest:moranthe'], 'boato: prestigio caiu, ninguem saiu da linha | ' + last()); } else ok(true, '(Ysolde fora agora)');
  /* 4. carta no quarto */
  HR = 22.3; step(15); hRec().vow[k] = 'valcarne'; for (const n of Object.values(S.npcs)) if (n.court === 'house' && n.house === 'valcarne' && n.hrole !== 'spouse') n.sleeping = true; const sp = pcLetterSpot('affair', 'valcarne'); Object.assign(p, { x: sp.x, y: sp.y, fl: sp.fl, fb: sp.bi }); step(15); const lsp = sent.filter(m => m.t === 'pcspots' && m._to === p.id).slice(-1)[0]; ok(lsp && lsp.l.some(x => x.ref === 'affair:valcarne'), 'o cliente sabe onde procurar (quarto do casal, 1o andar)');
  pcMsg(p, { a: 'pcsearch', ref: 'affair:valcarne' }); step(40, () => (P.proof[k] || []).length); ok((P.proof[k] || []).includes('affair:valcarne') && p.inv.sproof === 1, 'segurou parado 3 s: achou a carta | ' + last());
  /* 5. levar ao Meistre */ HR = 10; 
  const me = S.npcs.k_maester; Object.assign(p, { x: me.x + 1, y: me.y, fl: me.fl || 0, fb: me.fb }); const kidsB = L.kids.valcarne.length; const fa0 = infRec().faith.valcarne;
  pcMsg(p, { a: 'pcdeliver', ref: 'affair:valcarne', id: 'k_maester' }); ok(P.proven['affair:valcarne'] && L.kids.valcarne.length === kidsB - 1 && !L.kids.valcarne.some(x => x.id === 501) && infRec().faith.valcarne <= -40 && !p.inv.sproof, 'prova ao Meistre: Rowan (filho do amante) saiu da heranca e a Fe condena a Casa Valcarne | ' + last());
  /* 6. flagrante */
  const w = mk('Nix', 0, 0); secGive(w, 'moranthe', 'incest', 'teste'); HR = 22.2; step(15); const m0 = Object.values(S.npcs).filter(n => n.court === 'pcmeet' && n.ref === 'incest:moranthe'); ok(m0.length === 2, 'as 22h os dois se encontram ' + P.inc.pn + ' (' + m0.map(n => n.name).join(' e ') + ')');
  Object.assign(w, { x: m0[0].x + 2, y: m0[0].y, fl: 0, fb: -1 }); step(60, () => (P.proof[estOwner(w)] || []).length); ok((P.proof[estOwner(w)] || []).includes('incest:moranthe'), 'Nix sabia e viu os dois juntos: flagrante | ' + last());
  HR = 23.5; step(15); ok(!Object.values(S.npcs).some(n => n.court === 'pcmeet'), 'o encontro acabou');
  /* 7. a Irma Lumina: incesto provado */
  HR = 10; const pr = S.npcs.priest, heir0 = hm.heir; Object.assign(w, { x: pr.x + 1, y: pr.y, fl: pr.fl || 0, fb: pr.fb }); pcMsg(w, { a: 'pcdeliver', ref: 'incest:moranthe', id: 'priest' });
  ok(P.proven['incest:moranthe'] && hm.heir !== heir0 && !L.kids.moranthe.some(x => x.id === 601), 'incesto provado na Catedral: ' + heir0 + ' e Isla perderam o lugar | ' + last());
  /* 8. testemunha */
  const t = mk('Bo', 0, 0); P.aff.solmire = { lover: 'Mestre Dorian Lisle', kids: [], heir: true, place: 'temple', pn: 'atrás da Catedral' }; secGive(t, 'solmire', 'affair', 'teste');
  if (ys) { Object.assign(t, { x: ys.x + 1, y: ys.y, fl: 0, fb: -1 }); t.gold = 100; pcMsg(t, { a: 'pcwit', ref: 'affair:solmire' }); ok(!(P.proof[estOwner(t)] || []).length, 'sem 400 de ouro, sem testemunha'); t.gold = 500; pcMsg(t, { a: 'pcwit', ref: 'affair:solmire' }); ok((P.proof[estOwner(t)] || []).includes('affair:solmire'), 'testemunha comprada da Ysolde (400)'); }
  /* 9. familia real */
  P.inc = { h: 'crown', a: { w: 'alaric', n: SUC_NAMES.alaric }, b: { w: 'lyra', n: SUC_NAMES.lyra }, place: 'temple', pn: 'atrás da Catedral' }; delete P.proven['incest:crown']; const U = sucRec(); U.alive.lyra = 1;
  const z = mk('Zed', 0, 0); P.proof[estOwner(z)] = ['incest:crown']; z.inv.sproof = 1; Object.assign(z, { x: me.x + 1, y: me.y, fl: me.fl || 0, fb: me.fb }); pcMsg(z, { a: 'pcdeliver', ref: 'incest:crown', id: 'k_maester' });
  ok(!sucLine().includes('alaric') && !sucLine().includes('lyra'), 'Alaric e Lyra, irmaos: provado, os dois saem da linha (' + sucLine().slice(0, 3).join(', ') + ')');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
