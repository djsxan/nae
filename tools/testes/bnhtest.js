/* Banho no deque (v1.280.0): o ofurô oval do Deque do Mar da Herdade vira banho de verdade — entrar, sentar no banco,
   boiar (só sozinho), levantar com F ou andando, bônus depois de 15 s, e o ciclo das Termas não levanta quem está lá. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [], perto = [];
  Net.toOne = (id, m) => { env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); const _near = near; near = (x, y, m) => { perto.push(m); };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  hostOnClient('C', { t: 'hello', name: 'Socia', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const C = S.players.C;
  Object.assign(B.inv, { log: 900, ore: 900, rope: 20 }); B.gold = 9000; Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5, fl: 0, fb: -1 });
  const c = bnhC(); ok(!bnhEm(c[0], c[1]), 'sem o Deck de pé não há ofurô');
  Object.assign(B, { x: c[0], y: c[1] }); msgs.length = 0; prazMsg(B, { a: 'hdsit' }); ok(!B.thSit && msgs.some(t => /Entre no ofurô/.test(t)), 'sem o ofurô, o pedido de sentar é recusado');
  Object.assign(B, { x: HD.porta[0] + 0.5, y: HD.porta[1] + 1.5 }); hdMsg(B, { a: 'ala', k: 'deck' }); ok(H.alas.deck === 1 && bnhEm(c[0], c[1]) && !bnhEm(c[0] + 1.6, c[1]) && !bnhEm(c[0], c[1] + 1), 'com o Deck, a água do ofurô é o oval em volta do centro');
  ok(WORLD.obj[HD_DQ.ofuro[1] * MAP_W + HD_DQ.ofuro[0]] !== O.NONE && canStand(c[0], c[1], 0) && canStand(c[0] + 0.9, c[1], 0), 'entra-se no ofurô andando');
  /* sentar */
  Object.assign(B, { x: c[0] + 0.3, y: c[1] + 0.1, fl: 0, sheathed: false }); perto.length = 0; prazMsg(B, { a: 'hdsit' });
  ok(B.thSit && B.thSit.hd && B.thSit.mode === 'seat' && B.sit === 'g' && bnhEm(B.x, B.y) && perto.some(m => m.t === 'bath' && m.on === 1 && m.mode === 'seat' && m.id === 'B'), 'sentou no banco, dentro da água, e todos veem');
  ok(Math.abs(Math.hypot((B.x - c[0]) / BNH.as, (B.y - c[1]) / BNH.bs) - 1) < 0.01, 'o banco fica junto da borda');
  prazTick(now_() + 5000); S.pzT = 0; prazTick(now_() + 9000); ok(B.thSit && B.sit === 'g', 'o ciclo das Termas não levanta quem está no ofurô da Herdade');
  ok(typeof affB !== 'function' || (affB(B) && affB(B).mode === 'seat'), 'os gestos de afeto na água enxergam o banho');
  /* bônus */
  B.buffs = {}; B.cst = 1; msgs.length = 0; for (let k = 0; k < BNH.secs + 1; k++) { S.bnhT = 0; bnhTick(Date.now()); }
  ok(B.buffs.rested > now_() && B.buffs.warm > now_() && B.cst === cstMaxOf(B) && msgs.some(t => /Banho tomado no ofurô/.test(t)), '15 s de molho: descansado, aquecido e fôlego cheio');
  /* boiar: só sozinho */
  Object.assign(C, { x: c[0] - 0.4, y: c[1], fl: 0 }); msgs.length = 0; prazMsg(C, { a: 'hdfloat' }); ok(!C.thSit && msgs.some(t => /só com você/.test(t)), 'boiar pede o ofurô vazio');
  prazMsg(C, { a: 'hdsit' }); ok(C.thSit && C.thSit.hd && dist(B.x, B.y, C.x, C.y) > 0.5, 'duas pessoas sentam juntas no ofurô');
  /* levantar: F */
  perto.length = 0; prazMsg(C, { a: 'stand' }); ok(!C.thSit && !C.sit && perto.some(m => m.t === 'bath' && m.on === 0 && m.id === 'C'), 'F de novo levanta');
  /* levantar: andando */
  B.sit = null; S.bnhT = 0; perto.length = 0; bnhTick(Date.now()); ok(!B.thSit && perto.some(m => m.t === 'bath' && m.on === 0 && m.id === 'B'), 'andar também levanta');
  prazMsg(B, { a: 'hdfloat' }); ok(B.thSit && B.thSit.mode === 'float' && Math.hypot(B.x - c[0], B.y - c[1]) < 0.01, 'sozinho, boia no meio');
  Object.assign(B, { x: c[0] + 3, y: c[1] }); S.bnhT = 0; bnhTick(Date.now()); ok(!B.thSit, 'saiu da água: o banho acaba');
  /* as Termas continuam iguais */
  { const tb = BUILDINGS[thermaeBi()], q = THERMAE.pools.find(z => z.k === 'sky') || THERMAE.pools[0], [x, y] = localToWorld(tb, (q.u0 + q.u1) / 2, (q.v0 + q.v1) / 2); Object.assign(B, { x, y, fl: 0 }); pzRec().pass[estOwner(B)] = estDay(); prazMsg(B, { a: 'float' }); const s1 = !!(B.thSit && !B.thSit.hd); B.sit = null; S.pzT = 0; prazTick(now_() + 20000); ok(s1 && !B.thSit, 'nas Termas, boiar e levantar seguem como antes'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
