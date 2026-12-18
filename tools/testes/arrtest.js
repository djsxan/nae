/* Arremesso (v1.360.0, base do equipamento histórico): pilo, dardo e funda, balanço antes de soltar, recarga, alcance, munição da funda, o pilo no chão por 60 s, escudo e atordoar. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 300) + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  passo(30); let X = 0, Y = 0; for (let r = 6; r < 60 && !X; r++) for (let a = 0; a < 24 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 24 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 24 * 6.283) * r); let b = true; for (let k = -2; k <= 14 && b; k++) for (let j = -1; j <= 1; j++) if (!monStand(x + k, y + j, null) || WORLD.obj[(y + j) * MAP_W + x + k]) b = false; if (b) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo limpo'); const novo = (id, cls, dx = 0) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X + dx, y: Y, z: 0, fl: 0, fb: -1, sheathed: false }); return p; }, limpa = () => { for (const i in S.monsters) delete S.monsters[i]; }, mk = (t, d) => { const i = spawnAt(t, X + d, Y, { waitUntil: getT() + 1e9 }); S.monsters[i].hp = S.monsters[i].maxHp = 9000; return S.monsters[i]; };
  const p = novo('K', 'knight'), lanca = (q, d) => hostOnClient(q.id, { t: 'arr', tx: X + d, ty: Y }); limpa();
  ok(WEAPONS.pilo && WEAPONS.dardo && WEAPONS.funda && LOOT.wp_pilo && LOOT.bala_chumbo && wpnBase('pilo') === 'spear' && wpnBase('funda') === 'dagger' && wpnBase('sword') === 'sword', 'pilo, dardo e funda existem e viajam como lança e adaga');
  p.inv.wp_pilo = 3; hostOnClient('K', { t: 'wpn', k: 'pilo' }); ok(p.wpn === 'pilo', 'empunha o pilo');
  let m = mk('bandit', 7); const h0 = m.hp; p.cst = cstMaxOf(p); lanca(p, 7); ok(p.arrVai && p.inv.wp_pilo === 3, 'arremessa: primeiro o braço vai para trás (o pilo ainda na mão)');
  passo(4); ok(p.inv.wp_pilo === 2 && S.arrows.some(A => A.arr === 'pilo'), 'depois de 0,3 s o pilo sai e gasta um'); lanca(p, 7); passo(5); ok(p.inv.wp_pilo === 2, 'logo depois, sem a recarga, não lança de novo');
  passo(20); ok(m.hp < h0, 'o pilo acerta o bandido a 7 casas (' + h0 + ' → ' + m.hp + ')');
  ok(Object.values(packsS()).some(P => P.arr === 'pilo' && P.inv.wp_pilo === 1), 'o pilo fica no chão para recolher');
  limpa(); m = mk('bandit', 7); lanca(p, 7); passo(10); ok(p.inv.wp_pilo === 1, 'depois da recarga lança de novo');
  passo(20); setT(getT() + 61000); passo(25); ok(!Object.values(packsS()).some(P => P.arr === 'pilo'), 'depois de 60 s o pilo some do chão');
  limpa(); m = mk('bandit', 14); passo(20); lanca(p, 14); passo(30); ok(m.hp === 9000, 'a 14 casas o pilo não chega');
  /* funda: munição e atordoar */
  limpa(); p.inv.wp_funda = 1; hostOnClient('K', { t: 'wpn', k: 'funda' }); passo(10); ok(p.wpn === 'funda', 'empunha a funda');
  m = mk('bandit', 12); lanca(p, 12); passo(15); ok(!p.arrVai && m.hp === 9000, 'sem pedra nem chumbo, a funda não atira');
  p.inv.pedra_funda = 5; p.inv.bala_chumbo = 2; lanca(p, 12); ok(p.arrVai && p.arrVai.mun === 'bala_chumbo', 'a funda usa primeiro o chumbo');
  passo(10); ok(p.inv.bala_chumbo === 1 && !p.arrVai, 'a funda gira 0,9 s antes de soltar');
  /* contra jogador: o pilo crava no escudo */
  limpa(); const q = novo('A', 'knight', 5); q.shieldHp = 100; q.hp = q.maxHp; q.parry = { a: Math.PI, z: 'mid', t: getT() }; const sh0 = q.shieldHp;
  arrHit({ arr: 'pilo', mun: 'wp_pilo', by: 'K', x: X + 4, y: Y }, p, q, 'p', 'chest', 1.2, 0, 0, 0); ok(sh0 - q.shieldHp >= 29 && q.slowUntil > getT(), 'o pilo crava no escudo: tira 30 pontos e deixa lento (' + (sh0 - q.shieldHp).toFixed(0) + ')');
  q.parry = null; q.stunUntil = 0; arrHit({ arr: 'funda', mun: 'pedra_funda', by: 'K', x: X + 4, y: Y }, p, q, 'p', 'head', 1.6, 0, 0, 0); ok(q.stunUntil > getT(), 'pedra de funda na cabeça atordoa');
  ok(USE.pilo && USE.dardo && USE.funda, 'pilo, dardo e funda têm perícia própria');
})()`);
