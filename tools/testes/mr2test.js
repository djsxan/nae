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
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 3000, maxHp: 3000, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / '), lastOf = t => sent.filter(m => m.t === t).slice(-1)[0];
  try { let HR = 14; empHour = () => HR; step(40); const rnd = Math.random, H = hRec(), R = mrRec();
  const T = BUILDINGS[templeBi()], tx = T.x + Math.floor(T.w / 2), ty = T.y + Math.floor(T.h / 2), inT = (p, dx) => { p.x = tx + (dx || 0); p.y = ty; p.fl = 0; p.fb = -1; };
  const bank = k => (bankLoad().acc[k] || { g: 0 }).g;
  const startC = pl => { const pr = S.npcs.priest, o = [pl.x, pl.y, pl.fl, pl.fb]; Object.assign(pl, { x: pr.x + 1, y: pr.y, fl: 0, fb: -1 }); mrMsg(pl, { t: 'casar', a: 'start' }); };
  const engage = (p, hid) => { const k = estOwner(p), c = mrCandidates(hid).find(x => x.tier === 'heir') || mrCandidates(hid)[0]; R.taken[c.id] = k; R.eng[k] = { kind: 'npc', who: c, dote: 1500, day: estDay(), tries: 0 }; return c; };
  const fam = (hid, role) => Object.values(S.npcs).find(n => n.court === 'house' && n.house === hid && n.hrole === role && !n.dead);
  /* 1. convidados chegando e revelar diante de todos */
  const a = mk('Kael', 0, 0), ka = estOwner(a), q = mk('Corvo', 0, 0); engage(a, 'valcarne'); HR = 17.2; startC(a); inT(a); inT(q, 1); secList(q).push({ h: 'valcarne', k: 'visit', d: estDay(), t: 'Lorde Valcarne frequenta a Casa de Veludo.' }); sent.length = 0; step(30);
  ok(!(fam('valcarne', 'lord') && WORLD.bld[tileAt(fam('valcarne', 'lord').x, fam('valcarne', 'lord').y)] === templeBi()), 'nos primeiros segundos o lorde ainda nao chegou');
  step(300); const lord = fam('valcarne', 'lord'), wg = Object.values(S.npcs).filter(n => n.court === 'wedding' && n.house === 'valcarne');
  ok(lord && WORLD.bld[tileAt(lord.x, lord.y)] === templeBi() && lord.sitting && wg.length === 2, 'convidados chegaram: lorde sentado no banco e ' + wg.length + ' guardas da casa');
  HR = 18.4; step(20); ok(R.eng[ka] && !mrOf(ka) && R.eng[ka].st, 'passou das 18h e a cerimonia continua; votos ainda esperam (2 min)');
  const rv = sent.find(m => m.t === 'mr2rev'); ok(rv && rv.l.length === 1, 'Corvo recebe a opcao Revelar diante de todos: ' + (rv && rv.l[0].t));
  const b0 = bank(ka); mrMsg(q, { t: 'casar', a: 'k2rev', key: ka, src: 'h', i: 0 }); ok(!R.eng[ka] && bank(ka) - b0 === 750 && !secList(q).length, 'revelado: casamento cancelado, metade do dote (750) volta | ' + last());
  step(10); ok(!Object.values(S.npcs).some(n => n.court === 'wedding') && !lord.sitting, 'os guardas foram embora e o lorde levantou');
  /* 2. massacre */
  HR = 17.2; const b = mk('Bran', 0, 0), kb = estOwner(b); const hid2 = HOUSES.filter(h => h.id !== 'valcarne' && !h.player)[0].id; engage(b, hid2); startC(b); inT(b); step(300); const l2 = fam(hid2, 'lord'), old = HOUSE_BY[hid2].lord;
  ok(l2 && WORLD.bld[tileAt(l2.x, l2.y)] === templeBi(), 'familia da ' + HOUSE_BY[hid2].n + ' na Catedral');
  b.x = l2.x + 0.8; b.y = l2.y; npcDamage(l2, 400, b); npcDamage(l2, 10, b); step(3);
  ok(l2.dead && HOUSE_BY[hid2].lord !== old && b.murderer && mr2Hostile(kb, hid2) && !R.eng[kb] && mr2GrudgeOf(hid2, 'p:' + kb), 'massacre: ' + old + ' morreu, ' + HOUSE_BY[hid2].lord + ' lidera; Bran procurado, casa inimiga com rancor de sangue');
  step(5);
  /* 3. sem rancor, nada; com rancor, capangas; casamento completo */
  const c = mk('Lia', 0, 0), kc = estOwner(c), hid3 = HOUSES.filter(h => h.id !== 'valcarne' && h.id !== hid2 && !h.player)[0].id, riv = HOUSES.filter(h => h.id !== hid3 && h.id !== hid2 && !h.player)[0].id;
  hRec().st[riv].rel[hid3] = -90; engage(c, hid3); startC(c); inT(c); step(600); Math.random = () => 0.01; step(6); Math.random = rnd; ok(!Object.values(S.npcs).some(n => n.court === 'mr2thug'), 'relacao ruim sem rancor: ninguem ataca');
  delete R.eng[kc]; for (const t in R.taken) if (R.taken[t] === kc) delete R.taken[t]; step(5);
  trKill('l:' + riv, 'uma trama da ' + HOUSE_BY[hid3].n); ok(mr2GrudgeOf(riv, hid3), 'trama da ' + HOUSE_BY[hid3].n + ' matou o lorde da ' + HOUSE_BY[riv].n + ': ' + (mr2GrudgeOf(riv, hid3) || {}).why);
  engage(c, hid3); startC(c); inT(c); step(860); Math.random = () => 0.05; step(100); Math.random = rnd;
  const th = Object.values(S.npcs).filter(n => n.court === 'mr2thug' && n.wedHid === hid3); ok(th.length >= 1 && sent.some(m => m.t === 'chat' && /invadiram a Catedral/.test(m.text)), 'com rancor de sangue: a ' + HOUSE_BY[riv].n + ' mandou ' + th.length + ' capangas | ' + last(2));
  for (const t of th) { npcDamage(t, 999, c); } ok(!Object.values(S.npcs).some(n => n.court === 'mr2thug' && n.wedHid === hid3 && !n.dead) && !c.murderer, 'capangas derrubados, sem crime');
  inT(c); const tv = step(1500, () => mrOf(kc)); ok(mrOf(kc), 'votos depois de 2 minutos (' + ((tv + 700) / 10).toFixed(0) + ' s): Lia casou | ' + last());
  /* 3b. casamento entre jogadores: revelar cancela */
  HR = 17.2; const u = mk('Ivo', 0, 0), w2 = mk('Una', 0, 0), sp = mk('Sid', 0, 0); mrMsg(u, { t: 'casar', a: 'askp', to: 'Una' }); u.x = w2.x = 10; mrMsg(w2, { t: 'casar', a: 'answer', yes: 1 });
  const ku = estOwner(u); if (R.eng[ku]) { R.eng[ku].day = estDay(); R.eng[estOwner(w2)].day = estDay(); } const sn = mr2AddSin(ku, 'velvet', 'Ivo procurou companhia na Casa de Veludo.', estOwner(sp)); startC(u); inT(u); inT(w2, 0.5); inT(sp, 1); sent.length = 0; step(10);
  const rv2 = sent.find(m => m.t === 'mr2rev' && m.pl); ok(rv2, 'casamento entre jogadores: Sid pode revelar o segredo do Ivo');
  if (rv2) { mrMsg(sp, { t: 'casar', a: 'k2rev', key: rv2.key, src: 'p', id: sn.id, o: ku }); } ok(!R.eng[ku] && !R.eng[estOwner(w2)], 'revelado: o casamento de Ivo e Una foi cancelado | ' + last());
  /* 4. infidelidade e chantagem */
  HR = 13; step(20); const M = mrOf(kc); M.mood = 80; c.vlRest = { until: getT() + 6000, who: 'Lis' }; step(6); c.vlRest = null; const sins = mr2Sins(kc); ok(sins.length === 1, 'companhia na Casa de Veludo vira segredo: ' + (sins[0] || {}).t);
  const x = mk('Nix', 0, 0), kx = estOwner(x); HR = 22; const bed1 = BEDS.findIndex(B => BEDS.filter(o => o.bi === B.bi).length >= 2), bed2 = BEDS.findIndex((B, i) => i !== bed1 && B.bi === BEDS[bed1].bi); c.x = BEDS[bed1].x; c.y = BEDS[bed1].y; c.sleep = bed1; x.x = BEDS[bed2].x; x.y = BEDS[bed2].y; x.sleep = bed2; step(6); c.sleep = null; x.sleep = null;
  ok(sins.length === 2 && mr2Known(kx).length === 1, 'noite com Nix: segredo novo, e Nix sabe | ' + (sins[1] || {}).t);
  x.x = c.x + 1; x.y = c.y; sent.length = 0; mrMsg(x, { t: 'casar', a: 'k2bm', to: c.id, id: (sins[1] || {}).id, amt: 300 }); ok(lastOf('mr2bm') && c.mr2Bm, 'Nix chantageia Lia (300 ou conta ao conjuge)');
  const m0 = M.mood; mrMsg(c, { t: 'casar', a: 'k2bmans', pay: 0 }); ok(sins[1] && sins[1].rev && M.mood === m0 - 50, 'Lia recusou: o conjuge soube, humor ' + m0 + ' -> ' + M.mood + ' | ' + last());
  /* 5. sequestro: esconderijo, prazo e resgate */
  HR = 13; c.x = 0; c.y = 0; mr2Kidnap(kc, riv, 'teste'); step(3); ok(M.kid && !S.npcs[mrSpouseId(kc)] && lastOf('mr2note'), 'sequestro: o conjuge sumiu e chegou o bilhete');
  const hp0 = mr2Hide(), hx = hp0[0], hy = hp0[1]; c.x = hx + 6; c.y = hy; step(5); const kt = Object.values(S.npcs).filter(n => n.court === 'mr2thug' && n.kidOf === kc); ok(kt.length === 4 && S.npcs['mr2cap_' + mrSpouseId(kc)], 'esconderijo a oeste da muralha (' + Math.round(hx) + ',' + Math.round(hy) + '): 4 sequestradores e o refem');
  for (const t of kt) npcDamage(t, 999, c); c.x = hx + 1; c.y = hy; step(5); ok(!M.kid && M.follow, 'resgate: refem libertado e acompanha | ' + last());
  mr2Kidnap(kc, riv, 'teste'); const d0 = estDay(); while (estDay() <= d0 + MR2.kidDays) setT(getT() + 5000); step(5); ok(!M.kid && M.mood <= 10 && M.hurt, 'prazo vencido: volta ferido e furioso (' + M.mood + ')');
  HR = 23; M.hurt = 0; step(8); const vs = S.npcs.tr_smug; if (vs) { mr2Kidnap(kc, kx, null); c.x = vs.x + 1; c.y = vs.y; c.fl = vs.fl || 0; c.gold = 600; const kb0 = bank(kx); mrMsg(c, { t: 'casar', a: 'k2vs', op: 'ransom' }); ok(!M.kid && bank(kx) - kb0 === 400, 'resgate pago ao Vesper; quem contratou recebeu 400 | ' + last()); } else ok(true, '(Vesper fora da viela agora)');
  /* 5b. sequestro de herdeiro de casa */
  const hk0 = HOUSES.filter(h => !h.player && h.id !== hid3 && !R.taken['h:' + h.id + ':heir'] && !(typeof fhRec === 'function' && fhRec().noHeir[h.id]))[0], hx2 = HOUSES.filter(h => !h.player && h.id !== hk0.id)[0]; for (const x of Object.keys(mr2Rec().grudge || {})) delete mr2Rec().grudge[x]; mr2Grudge(hx2.id, hk0.id, 'teste');
  const heirN = HOUSE_BY[hk0.id].heir; Math.random = () => 0.01; mr2HeirKidDaily(); Math.random = rnd; step(5); ok(mr2HK()[hk0.id] && !fam(hk0.id, 'heir'), 'a ' + hx2.n + ' sequestrou ' + heirN + ' (herdeiro da ' + hk0.n + ') | ' + last());
  const g0 = c.gold || 0, f0 = (hRec().favor[kc] || {})[hk0.id] || 0; c.x = mr2Hide()[0] + 8; c.y = mr2Hide()[1]; c.fl = 0; step(5); const ht = Object.values(S.npcs).filter(n => n.court === 'mr2thug' && n.kidOf === 'h:' + hk0.id); ok(ht.length === 4 && S.npcs['mr2hcap_' + hk0.id], 'no esconderijo: 4 capangas e o herdeiro amarrado');
  for (const t of ht) npcDamage(t, 999, c); const cp = S.npcs['mr2hcap_' + hk0.id]; c.x = cp.x + 1; c.y = cp.y; step(5); ok(!mr2HK()[hk0.id] && (c.gold || 0) - g0 === MR2.heirReward && ((hRec().favor[kc] || {})[hk0.id] || 0) - f0 === MR2.heirFavor, 'resgatado: +200 de ouro e +30 de favor | ' + last());
  step(20); ok(fam(hk0.id, 'heir'), 'o herdeiro voltou para casa');
  /* 6. traicao */
  M.mood = 5; M.hurt = 0; Math.random = () => 0.1; mr2Daily(); Math.random = rnd; ok(M.affair, 'humor no chao: o conjuge arrumou um amante');
  mr2AffairLearn(kc, M, 'teste'); ok(secList(c).some(s => s.k === 'spaff' && secWeight(s) === 4), 'o caso vira segredo da casa do conjuge, peso 4');
  HR = 13; step(30); const sp2 = S.npcs[mrSpouseId(kc)]; c.x = sp2.x + 1; c.y = sp2.y; c.fl = sp2.fl || 0; mrMsg(c, { t: 'casar', a: 'k2conf' }); ok(!M.affair && M.mood >= 40, 'confrontado: o caso acabou');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
