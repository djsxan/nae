const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y, cls) => S.players[id] = { id, name: id, cls: cls || 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * 22 / 24, 1, true);
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / ');
  try { step(20); ok(resHour() > 9 && resHour() < 11, 'hora do teste: ' + resHour().toFixed(1));
  const p = mk('Kael', CENTER, CENTER), k = estOwner(p);
  const own = P => { E.r[P.id] = { owner: k, ownerName: p.name, mode: 'own', paid: estDay(), auth: [], chest: {}, dep: 0, since: Date.now(), seen: Date.now(), biz: bizInit(P) }; return E.r[P.id].biz; };
  const hire = (P, ro) => { const B = E.r[P.id].biz; B.cands = staffCands(); bizMsg(p, { pid: P.id, a: 'hire', i: 0, ro }); };
  /* 3.1 fazenda de trigo (extrai): 1 vendedor, 2 fabricando, 3 coletando */
  const C = PROPS.find(x => x.wk === 'wheat'), BC = own(C);
  for (let i = 0; i < 4; i++) hire(C, 'coll'); ok(BC.staff.filter(s => s.ro === 'coll').length === 3, '3.1 fazenda: 3 coletando, o 4o recusado (' + last() + ')');
  for (let i = 0; i < 3; i++) hire(C, 'make'); for (let i = 0; i < 2; i++) hire(C, 'sell'); hire(C, 'stock');
  ok(BC.staff.length === 6 && BC.staff.filter(s => s.ro === 'make').length === 2 && BC.staff.filter(s => s.ro === 'sell').length === 1, '3.1 fazenda: 6 no total (2 fabricando, 1 vendedor, 3 coletando)');
  /* 3.1 oficinas que transformam: sem coletores */
  for (const wk of ['bakery', 'forge', 'tavern', 'carp', 'alch', 'mill']) { const T = PROPS.find(x => x.wk === wk), BT = own(T); hire(T, 'coll'); hire(T, 'make'); hire(T, 'make'); hire(T, 'make'); hire(T, 'sell');
    ok(BT.staff.length === 3 && !BT.staff.some(s => s.ro === 'coll'), '3.1 ' + T.name + ': 1 vendedor + 2 fabricando, sem coletor'); }
  const CB = PROPS.find(x => x.wk === 'carp'), BCB = E.r[CB.id].biz, mul = staffMul(BCB, ['make']), mk0 = BCB.staff.filter(s => s.ro === 'make'), exp = 1 + 0.4 * 2 + 0.15 * mk0.filter(q => q.tr === 'fast').length + 0.1 * mk0.filter(q => q.tr === 'nice').length; ok(Math.abs(mul - exp) < 1e-9, '3.1 produção da carpintaria conta só quem fabrica: x' + mul.toFixed(2));
  /* 3.1 loja: 1 vendedor + 2 no estoque */
  const Sh = PROPS.find(x => x.kind === 'shop' && x.shopType === 'apoth'), BS = own(Sh), cap0 = shopCap(BS);
  hire(Sh, 'sell'); hire(Sh, 'sell'); hire(Sh, 'stock'); hire(Sh, 'stock'); hire(Sh, 'stock'); hire(Sh, 'coll');
  ok(BS.staff.length === 3 && BS.staff.filter(s => s.ro === 'stock').length === 2, '3.1 loja: 1 vendedor + 2 no estoque, sem coletores');
  ok(shopCap(BS) === cap0 + 80, '3.1 estoquistas: +40 de espaço cada (' + cap0 + ' -> ' + shopCap(BS) + ')');
  /* migração dos antigos */
  const Sh2 = PROPS.find(x => x.kind === 'shop' && x.shopType === 'tailor'), B2 = own(Sh2); B2.staff = staffCands().map((c, i) => ({ ...c, id: 'old' + i })); staffNorm(Sh2, B2);
  ok(B2.staff.map(s => s.ro).join(',') === 'sell,stock,stock', '3.1 loja antiga com 3: vira vendedor + 2 no estoque');
  const Fa = PROPS.find(x => x.wk === 'farm'), B3 = own(Fa); B3.staff = staffCands().slice(0, 2).map((c, i) => ({ ...c, id: 'oldf' + i })); staffNorm(Fa, B3);
  ok(B3.staff.every(s => s.ro === 'coll'), '3.1 horta antiga: os 2 contratados continuam coletando');
  /* coletores da fazenda ceifam e trazem trigo */
  step(40); const cols = Object.values(S.npcs).filter(n => n.collector === C.id); ok(cols.length === 4, '3.1 fazenda: o coletor da casa + 3 contratados saem (' + cols.map(n => n.name).join('; ') + ')');
  const ins = Object.values(S.npcs).filter(n => n.bizWorker === C.id); ok(ins.length === 3, '3.1 vendedor e os 2 que fabricam ficam no prédio (' + ins.map(n => n.name.split(', ')[1]).join(', ') + ')');
  ok(!Object.values(S.npcs).some(n => n.collector && ['bakery', 'forge', 'tavern', 'carp', 'alch', 'mill'].includes((PROPS_BY[n.collector] || {}).wk)), '3.1 nenhuma oficina que transforma manda coletor');
  const w0 = BC.store.wheat || 0; step(1500, () => (BC.store.wheat || 0) > w0); ok((BC.store.wheat || 0) > w0, '3.1 o trigo chegou ao depósito da fazenda: ' + (BC.store.wheat || 0));
  /* horta: quem fabrica rende +25% no que chega */
  const B3m = B3; B3m.staff.push({ ...staffCands()[0], id: 'mkf', ro: 'make' }); const nf = { id: 'tst', name: 'Teste, colhedor', collector: Fa.id, cmode: 'farm', cst: 'back', load: { herb: 8 }, carry: 8, x: bizDoorOut(Fa)[0], y: bizDoorOut(Fa)[1] }; const h0 = B3m.store.herb || 0; collectorTick(nf, now_(), 0.1); ok((B3m.store.herb || 0) - h0 === Math.round(10 * bizRitmo(Fa)),   /* 8 x 1,25 = 10, vezes o ritmo da horta de jogador (economia 29/11) */ '3.1 horta com 1 fabricando: 8 ervas viram ' + ((B3m.store.herb || 0) - h0));
  /* vendedor de oficina: excedente a 110% */
  ok(/1\\.1 : SELL_K/.test(String(bizHour)), '3.1 vendedor vende o excedente a 110% (em vez de 85%)');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
