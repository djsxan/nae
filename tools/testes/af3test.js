const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math: require('./_sorteio')(+process.env.SEMENTE || 12345), performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','veludo2','afeto','afeto2','termas2','veludo4','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca','afeto3','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST'; const msgs = () => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-2).join(' / ');
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); let H = 12; empHour = () => H;
  const initT = getT(); empHour = () => H; const b = velB('velvet'), bi = BUILDINGS.indexOf(b), L2W = (u, v) => localToWorld(b, u, v);
  vlClosed = () => null; SIMCLK.real = getT(); SIMCLK.base = getT(); SIMCLK.rate = 1; SIMCLK.paused = true; H = 15;
  const last = id => (sent.filter(m => m._to === id && m.t === 'err').slice(-1)[0] || {}).text || '';
  for (let q = 0; q < 6; q++) { housesTick(getT() + q * 1000); step(5); }
  const h0 = HOUSES.find(h => !h.player && S.npcs['h_' + h.id + '_0'] && S.npcs['h_' + h.id + '_1']); ok(h0, 'casais nobres existem: ' + (h0 && h0.id));
  const A = S.npcs['h_' + h0.id + '_0'], B = S.npcs['h_' + h0.id + '_1']; B.x = A.x + 1; B.y = A.y; B.fl = A.fl; B.fb = A.fb; A.sitting = B.sitting = false;
  ok(af3Couples().some(c => c.a === A && c.b === B), 'lorde e dama sao um casal');
  { const W = af3Couples().filter(c => c.work != null); ok(W.some(c => /Brom/.test(c.a.name) && /Lina/.test(c.b.name)), 'casais de quem trabalha junto: ' + W.map(c => c.a.name.split(',')[0] + ' e ' + c.b.name.split(',')[0]).join('; ')); }
  const R0 = Math.random; Math.random = () => 0.001; af3CoupleTick(getT()); Math.random = R0; ok(af3Pairs()[A.id] && af3Pairs()[A.id].b === B.id, 'o casal troca carinho: ' + (af3Pairs()[A.id] || {}).k);
  ok(vl4NN().some(x => x[0] === A.id && x[1] === B.id), 'o par vai para os clientes');
  const bx = af3Pairs()[A.id].bx; B.x += 3; affPin(); ok(Math.abs(B.x - bx) < 0.01, 'os dois ficam no lugar durante o carinho');
  /* conjuge NPC com iniciativa */
  const p = mk('Kael', 0, 0); let ox = 0, oy = 0; for (let y = 100; y < 160 && !ox; y++) for (let x = 100; x < 160; x++) if ([[0,0],[1,0],[-1,0],[.5,-.5],[-.5,.5],[2,0]].every(([dx,dy]) => canStandZ(x+dx, y+dy, 0, 0.18, 0, -1))) { ox = x; oy = y; break; } p.x = ox; p.y = oy;
  const key = estOwner(p); mrRec().m[key] = { kind: 'npc', who: { id: 'h:' + h0.id + ':heir', n: 'Lady Tess', kind: 'hh_heir_' + h0.id }, mood: 85, t: 1 };
  const sp = S.npcs.sp1 = { id: 'sp1', kind: 'hh_heir_' + h0.id, name: 'Lady Tess', court: 'spouse', mrKey: key, x: ox + 1, y: oy, z: 0, fl: 0, fb: -1, hp: 250, maxHp: 250, dead: false, dir: 0 };
  af3SpouseTick(getT()); ok(p.aff && p.aff.w === 'sp1', 'o conjuge NPC toma a iniciativa: ' + last('Kael')); affEnd(p);
  /* testemunhas */
  const q = mk('Mira', ox + 1, oy); q.cls = 'archer'; delete S.npcs.sp1;
  for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, ox, oy) < 12) n.x += 40;
  hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissM' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 });
  ok(p.aff && !mr2Sins(key).some(s => s.k === 'affection'), 'sem testemunha: nenhum segredo'); affEnd(p); p._affSin = {};
  const w1 = S.npcs.w1 = { id: 'w1', kind: 'townsman', name: 'Tomé, o padeiro', x: ox + 2.5, y: oy + 1, z: 0, fl: 0, fb: -1, hp: 60, maxHp: 60, dead: false, dir: 0 };
  const w2 = S.npcs.w2 = { id: 'w2', kind: 'thief', name: 'Rato, o ladrão', x: ox + 6, y: oy, z: 0, fl: 0, fb: -1, hp: 60, maxHp: 60, dead: false, dir: 0 };
  step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'kissM' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 });
  const sin = mr2Sins(key).find(s => s.k === 'affection'); ok(sin, 'com testemunhas: vira segredo'); ok(af3Wit().filter(w => w.sin === sin.id).length === 2, 'duas testemunhas registradas');
  ok(af3Wit().find(w => w.n === 'w2').type === 'crim' && af3Wit().find(w => w.n === 'w1').type === 'gossip', 'o ladrao e criminoso, o padeiro fofoca');
  ok(/viu vocês/.test(sent.filter(m => m._to === 'Kael' && m.t === 'err').map(m => m.text).join(' ')), 'perto, o jogador percebe que foi visto');
  /* subornar o padeiro */
  p.gold = 500; affEnd(p); w1.x = p.x + 1; af3WitMsg(p, { n: 'w1', opt: 'bribe' }); ok(af3Wit().find(w => w.n === 'w1').state === 'done' && p.gold === 410, 'subornar cala a testemunha (90)');
  /* chantagem do ladrao */
  const ww = af3Wit().find(w => w.n === 'w2'); ww.due = 0; af3WitTick(getT()); ok(p.mr2Bm && p.mr2Bm.npc === 'w2' && sent.some(m => m._to === 'Kael' && m.t === 'mr2bm'), 'o ladrao chantageia: ' + (p.mr2Bm && p.mr2Bm.amt));
  const g1 = p.gold, amt = p.mr2Bm.amt; mr2BmAnswer(p, { pay: 1 }); ok(ww.state === 'done' && !sin.rev, 'pagar a chantagem: fica calado');
  /* ameaca que da errado */
  q.x = ox + 1; p._affSin = {}; const w3 = S.npcs.w3 = { id: 'w3', kind: 'townsman', name: 'Dona Inês', x: ox + 2, y: oy + 1, z: 0, fl: 0, fb: -1, hp: 60, maxHp: 60, dead: false, dir: 0 }; delete S.npcs.w1; delete S.npcs.w2;
  hostOnClient('Kael', { t: 'aff', a: 'stop' }); step(60); hostOnClient('Kael', { t: 'aff', a: 'ask', id: 'Mira', k: 'hold' }); hostOnClient('Mira', { t: 'aff', a: 'ans', id: 'Kael', ok: 1 });
  const sin2 = mr2Sins(key).filter(s => s.k === 'affection').slice(-1)[0]; Math.random = () => 0.99; af3WitMsg(p, { n: 'w3', opt: 'threat' }); Math.random = R0; ok(sin2 && sin2.rev, 'ameaca que da errado: ela conta tudo');
  /* amante secreto */
  H = 23; S.af3T = { d: estDay(), hid: h0.id, noble: A.id, place: 'garden' }; delete af3Pairs()[A.id]; af3TrystTick(getT()); ok(S.af3T.active && S.npcs.af3_lover, 'o nobre encontra o amante a noite: ' + (S.af3T.pl && S.af3T.pl.n));
  const v = mk('Olheiro', S.af3T.pl.x + 0.9, S.af3T.pl.y + 0.3); v.fl = 0; af3TrystTick(getT() + 100); ok(secList(v).some(s => s.h === h0.id && s.k === 'love'), 'quem ve ganha o segredo: tem um amante');
  H = 2; af3TrystTick(getT() + 200); ok(!S.npcs.af3_lover, 'de madrugada o amante vai embora');
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
