const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','equipe','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y, cls) => S.players[id] = { id, name: id, cls: cls || 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1, feats: {} };
  simSet(1000 * ESTATE_DAY_MS + ESTATE_DAY_MS * 22 / 24, 1, true);
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'sys' || m.t === 'chat').map(m => m.text).slice(-(n || 1)).join(' / ');
  const lastList = () => (sent.filter(m => m.t === 'eqlist').slice(-1)[0] || {}).l || [];
  try { step(20);
  const p = mk('Kael', CENTER + 4, CENTER + 18), k = estOwner(p); const BK = bankLoad(); BK.acc[k] = { g: 50000, loan: 0, due: 0, wk: estDay() };
  const own = P => { E.r[P.id] = { owner: k, ownerName: p.name, mode: 'own', paid: estDay(), auth: [], chest: {}, dep: 0, since: Date.now(), seen: Date.now(), biz: bizInit(P) }; return E.r[P.id].biz; };
  const hire = (P, ro) => { const B = E.r[P.id].biz; B.cands = staffCands(); bizMsg(p, { pid: P.id, a: 'hire', i: 0, ro }); };
  const F = PROPS.find(x => x.wk === 'wheat'), BF = own(F); hire(F, 'sell'); hire(F, 'coll'); const Sh = PROPS.find(x => x.kind === 'shop' && x.shopType === 'apoth'), BS = own(Sh); hire(Sh, 'stock');
  /* segurança */
  const L = segLoad(); L[k] = L[k] || []; const sr = { id: '9s1', n: 'Bruto', g: 'm', tr: 'valente', xp: 0, w: 10, look: 0, mode: 'home', hp: 160, maxHp: 160, paid: estDay(), warn: 0 }; L[k].push(sr); segSpawn(k, sr, { x: CENTER - 20, y: CENTER - 10, fl: 0, fb: -1 });
  step(40);
  phMsg(p, { t: 'funda', a: 'eqlist' }); const l = lastList();
  ok(l.length === 4, '3.2 a lista tem os 4 funcionários: ' + l.map(x => x.n + ' (' + x.grp + ' · ' + x.ro + ' · ' + x.st + ' · ' + x.where + ')').join('; '));
  ok(l.every(x => x.where && x.pos), '3.2 cada um tem lugar escrito e posição para a seta');
  /* chamar o vendedor da fazenda */
  const sv = BF.staff.find(s => s.ro === 'sell'), n = S.npcs[sv.id]; ok(!!n, '3.2 o vendedor está no prédio (dia)');
  phMsg(p, { t: 'funda', a: 'eqcall', id: sv.id }); ok(n.eqCall && n.eqCall.pid === p.id, '3.2 Chamar: ' + last());
  const t0 = step(3000, () => dist(n.x, n.y, p.x, p.y) < 1.7); ok(dist(n.x, n.y, p.x, p.y) < 1.7, '3.2 o vendedor chegou até o patrão (' + (t0 / 10).toFixed(0) + ' s)');
  step(300); ok(n.eqCall && dist(n.x, n.y, p.x, p.y) < 1.7, '3.2 espera perto do patrão');
  step(320); ok(!n.eqCall, '3.2 depois de 1 minuto volta ao trabalho');
  step(2600, () => WORLD.bld[tileAt(n.x, n.y)] === F.bi); ok(WORLD.bld[tileAt(n.x, n.y)] === F.bi || dist(n.x, n.y, n.postX, n.postY) < 3, '3.2 voltou para o prédio (' + n.x.toFixed(1) + ',' + n.y.toFixed(1) + ' post ' + n.postX + ',' + n.postY + ' walkTo ' + JSON.stringify(n.walkTo) + ')');
  /* coletor chamado */
  const cs = BF.staff.find(s => s.ro === 'coll'), cn = S.npcs[cs.id]; phMsg(p, { t: 'funda', a: 'eqcall', id: cs.id }); step(3000, () => dist(cn.x, cn.y, p.x, p.y) < 1.7); ok(dist(cn.x, cn.y, p.x, p.y) < 1.7, '3.2 o coletor também vem quando chamado');
  /* segurança chamado */
  phMsg(p, { t: 'funda', a: 'eqcall', id: 'seg_9s1' }); ok(sr.mode === 'follow', '3.2 Chamar o segurança: passa a acompanhar (' + last() + ')');
  const sn = S.npcs['seg_9s1']; step(3000, () => sn && dist(sn.x, sn.y, p.x, p.y) < 2.5); ok(sn && dist(sn.x, sn.y, p.x, p.y) < 2.5, '3.2 o segurança chegou');
  /* v1.354: ordens de longe e chamar todos da categoria */
  p.x = CENTER + 4; p.y = CENTER + 18; sn.x = CENTER - 20; sn.y = CENTER - 10; phMsg(p, { t: 'funda', a: 'eqord', id: 'seg_9s1', o: 'post' }); ok(sr.mode === 'post' && dist(sr.post.x, sr.post.y, p.x, p.y) < 0.1, '3.2 Vigiar aqui de longe: o posto é onde o patrão está');
  segOrder(p, k, { id: 'seg_9s1', o: 'home' }); ok(sr.mode === 'post', '3.2 fora da aba a ordem continua pedindo para chegar perto (' + last() + ')');
  phMsg(p, { t: 'funda', a: 'eqord', id: 'seg_9s1', o: 'fire' }); ok((segLoad()[k] || []).length === 1, '3.2 ordem fora da lista não faz nada');
  phMsg(p, { t: 'funda', a: 'eqtodos', c: 'seg' }); ok(sr.mode === 'follow', '3.2 Chamar todos: ' + last());
  const q0 = mk('Estranho', CENTER, CENTER); phMsg(q0, { t: 'funda', a: 'eqord', id: 'seg_9s1', o: 'home' }); ok(sr.mode === 'follow', '3.2 outro jogador não dá ordem aos seus'); delete S.players.Estranho;
  /* estoquista da loja à noite? dispensar */
  const st = BS.staff[0]; phMsg(p, { t: 'funda', a: 'eqfire', id: st.id }); ok(!BS.staff.length, '3.2 Dispensar o estoquista pela aba');
  phMsg(p, { t: 'funda', a: 'eqfire', id: 'seg_9s1' }); ok(!(segLoad()[k] || []).length, '3.2 Dispensar o segurança pela aba');
  phMsg(p, { t: 'funda', a: 'eqlist' }); ok(lastList().length === 2, '3.2 a lista atualiza (' + lastList().length + ')');
  /* outro jogador não mexe */
  const q = mk('Outro', CENTER, CENTER); phMsg(q, { t: 'funda', a: 'eqfire', id: sv.id }); ok(BF.staff.some(s => s.id === sv.id), '3.2 outro jogador não dispensa os seus');
  } catch (e) { out.push('ERRO ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
