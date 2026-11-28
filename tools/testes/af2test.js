const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','roupas','afeto','afeto2','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const last = id => (sent.filter(m => m._to === id && m.t === 'err').slice(-1)[0] || {}).text || '';
  /* dois assentos vizinhos */
  let si = -1, sj = -1; WORLD.seats.forEach((s, i) => { if (si >= 0 || (s.fl || 0)) return; const j = WORLD.seats.findIndex((t, k) => k !== i && !(t.fl || 0) && Math.hypot(t.x - s.x, t.y - s.y) > 0.4 && Math.hypot(t.x - s.x, t.y - s.y) < 1.2); if (j >= 0) { si = i; sj = j; } });
  const S1 = WORLD.seats[si], a = mk('Kael', S1.x + 0.5, S1.y), b = mk('Mira', S1.x + 1, S1.y + 0.3); b.cls = 'archer';
  hostOnClient('Kael', { t: 'sit', on: 1, s: si }); ok(a.sit, 'Kael sentou');
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'sHug' }); ok(b.affReq && b.affReq.k === 'sHug', 'pedido sentado chega a quem esta em pe');
  hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); const st = sent.filter(m => m._to === 'Mira' && m.t === 'affst').slice(-1)[0] || {};
  ok(a.aff && a.aff.ctx === 'seat' && b.sit && st.seat != null && Math.hypot(b.x - a.x, b.y - a.y) < 1.31, 'quem aceita senta no lugar ao lado (assento ' + st.seat + ')');
  ok(affRow(a).startsWith('sHug|Mira|1'), 'linha do jogador leva o gesto sentado');
  hostOnClient('Mira', { t: 'sit', on: 0 }); step(3); ok(!a.aff && !b.aff, 'levantar desfaz o gesto sentado');
  hostOnClient('Kael', { t: 'sit', on: 0 }); step(60);
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'sKiss' }); ok(/Sente-se/.test(last('Kael')), 'em pe nao pede beijo sentado: ' + last('Kael'));
  /* cama */
  const bk = BEDS.findIndex(B => !(B.fl || 0) && !B.apt && !B.vlRoom && !(BUILDINGS[B.bi] && BUILDINGS[B.bi].kind === 'hotel')); const BB = BEDS[bk]; a.x = BB.x + 0.5; a.y = BB.y; b.x = BB.x + 1; b.y = BB.y + 0.5; step(60);
  hostOnClient('Kael', { t: 'sleep', on: 1, b: bk }); ok(a.sleep === bk, 'Kael deitou');
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'bHold' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); const sb = sent.filter(m => m._to === 'Mira' && m.t === 'affst').slice(-1)[0] || {};
  ok(a.aff && a.aff.ctx === 'bed' && b.sleep === bk && sb.bed === bk, 'Mira deita junto na mesma cama');
  hostOnClient('Mira', { t: 'sleep', on: 0 }); step(3); ok(!a.aff && !b.aff, 'levantar da cama desfaz');
  hostOnClient('Kael', { t: 'sleep', on: 0 }); step(60);
  /* agua */
  a.bath = { bi: 7, mode: 'seat' }; b.bath = { bi: 7, mode: 'seat' }; b.x = a.x + 0.8; b.y = a.y;
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'wKiss' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(a.aff && a.aff.ctx === 'water', 'beijo na agua');
  hostOnClient('Kael', { t: 'aff', a: 'stop' }); step(60); a.bath = { bi: 7, mode: 'seat' }; b.bath = { bi: 7, mode: 'edge' };
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'wHug' }); ok(!b.affReq || b.affReq.k !== 'wHug' || /perto/.test(last('Kael')), 'na beira x dentro: nao combina');
  step(60); a.bath = { bi: 7, mode: 'edge' }; b.bath = { bi: 7, mode: 'edge' }; hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'wEdge' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 }); ok(a.aff && a.aff.k === 'wEdge', 'cabeca no ombro na beira');
  b.bath = null; step(3); ok(!a.aff, 'sair da agua desfaz'); a.bath = null; step(60);
  /* conjuge NPC */
  const key = estOwner(a); mrRec().m[key] = { kind: 'npc', who: { id: 'h:x:heir', n: 'Lady Tess', kind: 'hh_heir_valmont' }, mood: 80, t: 1 };
  const n = S.npcs.sp1 = { id: 'sp1', kind: 'hh_heir_valmont', name: 'Lady Tess', court: 'spouse', mrKey: key, x: a.x + 1, y: a.y, z: 0, fl: 0, fb: -1, hp: 250, maxHp: 250, dead: false, dir: 0 };
  sent.length = 0; hostOnClient('Kael', { t: 'aff', a: 'near' }); const nr = sent.find(m => m.t === 'affnear'); ok(nr && nr.l.some(x => x.id === 'sp1'), 'conjuge aparece na lista');
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'sp1', k: 'kissM' }); ok(a.aff && a.aff.w === 'sp1' && n.aff, 'conjuge de bom humor aceita o beijo');
  ok(mrRec().m[key].mood === 84 && mrRec().m[key].affD === estDay(), 'humor sobe 4 (uma vez por dia)');
  const nx = n.x; n.x += 3; step(2); ok(Math.abs(n.x - nx) < 0.01, 'o NPC fica no lugar durante o gesto');
  step(80); ok(!a.aff && !n.aff, 'o beijo acaba');
  mrRec().m[key].mood = 10; const R0 = Math.random; Math.random = () => 0.99; step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'sp1', k: 'hug' }); Math.random = R0; ok(!a.aff && /recusou/.test(last('Kael')), 'mal-humorado recusa');
  const n2 = S.npcs.zz = { id: 'zz', kind: 'hh_heir_valmont', name: 'Estranho', x: a.x + 1, y: a.y, z: 0, fl: 0, fb: -1, hp: 250, maxHp: 250, dead: false, dir: 0 }; step(60);
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'zz', k: 'hug' }); ok(!a.aff && /não aceita/.test(last('Kael')), 'NPC qualquer nao aceita');
  /* companhia paga */
  { let ox = 0, oy = 0; for (let y = 100; y < 160 && !ox; y++) for (let x = 100; x < 160; x++) if ([[0,0],[1,0],[-1,0],[.5,-.5],[-.5,.5],[2,0]].every(([dx,dy]) => canStandZ(x+dx, y+dy, 0, 0.18, 0, -1))) { ox = x; oy = y; break; } a.x = ox; a.y = oy; n2.x = ox + 1; n2.y = oy; }
  S.vlAway = { zz: { who: 'Kael', until: Date.now() + 600000, at: [0, 0], fl: 0 } }; a.vlVisit = { k: '101', until: Date.now() + 600000 }; step(60);
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'zz', k: 'hold' }); ok(a.aff && a.aff.w === 'zz', 'a companhia da visita aceita: ' + last('Kael') + ' ' + JSON.stringify(S.vlAway && S.vlAway.zz) + ' ' + (typeof vlVisitOk === 'function' && vlVisitOk(a)));
  ok(VL_ROOM.girlAway === VL_ROOM.visit, 'companhia fica a visita inteira');
  delete mrRec().m[key];
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
