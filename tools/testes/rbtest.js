const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: require('./_sorteio')(+process.env.SEMENTE || 12345), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','dormir','equipe','passagem','vendaloot','rebeliao','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); housesTick(getT(), 0.1); if (typeof courtTick === 'function') courtTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 30, xp: 0, hp: 600, maxHp: 600, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { let HR = 14; empHour = () => HR; step(40); const H = hRec(), C = crownRec();
  const bi = BUILDINGS.findIndex((b, i) => b.kind === 'manor' && !b.seat && PROPS_BY['m' + i]); const b = BUILDINGS[bi], [dx, dy] = doorTile(b);
  const p = mk('Kael', dx + 0.5, dy + 3.5), k = estOwner(p); C.title[k] = 3; E.r['m' + bi] = { owner: k, ownerName: 'Kael', mode: 'own', paid: estDay(), auth: [] }; H.favor[k] = { valcarne: 45, moranthe: 30 }; bankLoad().acc[k] = { g: 9000, loan: 0, due: 0, wk: estDay() };
  phFound(p, { n: 'Corvo Negro', motto: 'A Noite Tem Asas', ch: 'raven', f1: '#18181c', f2: '#3a2458', m: '#d9dde2' }); const h = phRec().l[0]; ok(!!h, 'casa fundada: ' + (h && h.n));
  H.st[h.id].power = 40; if (typeof phNpcs === 'function') phNpcs(); step(20);
  const sv = Object.values(S.npcs).find(n => (n.court === 'house' || n.court === 'phouse') && n.house === h.id && n.hrole === 'serv'); ok(!!sv, 'criado da sede existe');
  const v = mk('Vassalo', CENTER, CENTER + 6), kv = estOwner(v); H.vow[kv] = h.id;
  /* longe do criado: recusa */
  rbMarch(p); ok(!S.rbM, 'longe do criado não marcha (' + last() + ')');
  Object.assign(p, { x: sv.x + 0.6, y: sv.y, fl: sv.fl || 0, fb: sv.fl ? sv.fb : -1 }); const P0 = rbPower(k, h.id); ok(P0.pow >= 40 && P0.allies.includes(HOUSE_BY.valcarne.n), 'força ' + P0.pow + ' (homens 40 + casa amiga: ' + P0.allies.join(', ') + ')');
  rbMarch(p); ok(!!S.rbM && S.rbM.ids.length >= 4, 'marcha começou com ' + (S.rbM ? S.rbM.ids.length : 0) + ' soldados | ' + last());
  ok(sent.some(m => m.t === 'info' && m._to === v.id && /marcha contra o rei/.test(m.text || '')) || sent.some(m => (m.text || '').includes('A sua casa')), 'o vassalo foi chamado');
  const m0 = S.npcs[S.rbM.ids[0]], d0 = dist(m0.x, m0.y, sgGate()[0], sgGate()[1]); step(200); const m1 = S.npcs[(S.rbM || { ids: [] }).ids[0]]; ok(!!S.rbM && m1 && dist(m1.x, m1.y, sgGate()[0], sgGate()[1]) < d0 - 1, 'os soldados andam para o castelo e esperam o líder (' + d0.toFixed(1) + ' -> ' + (m1 ? dist(m1.x, m1.y, sgGate()[0], sgGate()[1]).toFixed(1) : '-') + ')');
  /* leva o líder ao castelo e deixa a marcha chegar */
  { const _se0 = sgEnd; sgEnd = function (w, how) { out.push('DBG sgEnd ' + w + ' ' + how + ' p.downed=' + !!p.downed + ' hp=' + p.hp + ' t=' + getT()); return _se0(w, how); }; } const _ss0 = sgStart; sgStart = function (R) { out.push('DBG sgStart t=' + getT() + ' p.downed=' + !!p.downed); return _ss0(R); };
  const [gx, gy] = sgGate(); Object.assign(p, { x: gx, y: gy + 2, fl: 0, fb: -1 }); step(3000, () => sgRec().on); const S0 = sgRec();
  out.push('DBG on=' + S0.on + ' plead=' + S0.plead + ' rbM=' + !!S.rbM + ' msgs: ' + sent.filter(m => m.t === 'sys').map(m => m.text).slice(-4).join(' / ')); ok(S0.on && S0.plead === k && S0.rebel === 'h:' + h.id, 'o cerco começou com o jogador como líder (' + S0.rebel + ')'); ok(!S.npcs.sg_lead, 'sem general NPC');
  ok(S0.sides[k] === 'r' && S0.sides[kv] === 'r', 'líder e vassalo do lado rebelde'); ok(sgSoldiers('r').length >= 4, sgSoldiers('r').length + ' soldados rebeldes contra ' + sgSoldiers('d').length + ' da coroa');
  step(300); ok(sgRec().on && !p.condemned, 'o cerco continua com o líder de pé (30 s depois)');
  /* o líder cai: guilhotina */
  p.downed = { until: now_() + 60000 }; step(10); ok(!sgRec().on, 'líder caído encerra a rebelião | ' + last(2)); ok(p.murderer && (p.condemned || p.dragBy), 'o líder vai para a guilhotina (condenado ' + !!p.condemned + ', levado ' + !!p.dragBy + ')');
  ok(H.st[h.id].power <= 5, 'a casa perdeu a força (' + H.st[h.id].power + ')');
  /* segunda rebelião: o líder captura o rei, que vai para a guilhotina */
  Object.assign(p, { downed: null, dragBy: null, condemned: false, murderer: false, crimes: [], wanted: 0, hp: 600, cell: null, jailUntil: 0, kjail: null, bound: null }); if (typeof condemn === 'function') condemn(p, false);
  for (const n of Object.values(S.npcs)) if (n.lead && n.lead.id === p.id) n.lead = null;
  H.st[h.id].power = 60; Object.assign(p, { x: sv.x + 0.6, y: sv.y, fl: sv.fl || 0, fb: sv.fl ? sv.fb : -1 }); rbMarch(p); Object.assign(p, { x: gx, y: gy + 2, fl: 0, fb: -1 }); step(3000, () => sgRec().on);
  ok(sgRec().on, 'segundo cerco começou | ' + last());
  if (!S.npcs.k_king && typeof courtSpawn === 'function') { courtSpawn(COURT.find(d => d.id === 'k_king')); if (typeof sgKingJoin === 'function') sgKingJoin(); }
  const K = S.npcs.k_king; out.push('DBG rei ' + !!K + ' hp ' + (K && K.hp) + ' sgKing ' + (K && K.sgKing)); let hits = 0; while (sgRec().on && K && hits < 60) { npcDamage(K, 40, p); hits++; step(1); } step(5); const U2 = sucRec();
  ok(!sgRec().on && U2.king === 'h:' + h.id, 'o rei se rendeu e o jogador foi coroado (' + U2.king + ', ' + hits + ' golpes) | ' + last(2));
  out.push('DBG STAGE ' + STAGE.x + ',' + STAGE.y + ' prisoner ' + JSON.stringify(sgRec().prisoner)); step(60); out.push('DBG exec ' + !!S.npcs.k_exec + ' old ' + !!S.npcs.k_oldking + ' msgs ' + sent.filter(m => /cadafalso|sino/.test(m.text || '')).map(m => m.text).slice(-2).join(' / ')); ok(!!S.npcs.k_exec && !S.npcs.k_oldking, 'o rei deposto foi levado ao cadafalso (não ao calabouço)');
  step(400); ok(sent.some(m => /A lâmina caiu: Rei Edric/.test(m.text || '')), 'a lâmina caiu sobre o rei Edric');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
