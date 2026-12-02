/* combate etapa 4 (02/12): armas de verdade para todas as vocações (dano da vocação por cima), troca com O, item no inventário, Hrodgar vende; adaga nova (0,62/0,72/0,75, combo de 4, sangra 1,5x, 3 sequências) */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 2, y) && !inSafe(x, y)) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo aberto (' + X + ',' + Y + ')');
  for (const id in S.monsters) delete S.monsters[id];
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; p.voc = 1; return p; };
  const golpe = (p, k = 'slashL') => { p.atk = null; p.atkQ = null; p.cst = cstMaxOf(p); playerStrike(p, k, 0, getT()); return p.atk; };
  const K = novo('K', 'knight'), A = novo('A', 'archer'), M = novo('M', 'mage');
  /* 1: cada vocação começa com a sua */
  let a = golpe(A); ok(a && a.wpn === 'dagger' && Math.abs(a.wdmg - 0.62) < 1e-6 && a.W === Math.round(STRIKES.slashL.W * 0.75), 'Atirador começa de adaga: dano 0,62, rápida (W ' + (a && a.W) + ')');
  ok(Math.abs(a.reach - STRIKES.slashL.reach * 0.72) < 1e-6, 'adaga curta: alcance x0,72');
  a = golpe(M); ok(a && a.wpn === 'staff' && Math.abs(a.reach - STRIKES.slashL.reach * 1.15) < 1e-6, 'Mago começa de cajado (alcance x1,15)');
  a = golpe(K); ok(a && a.wpn === 'sword', 'Cavaleiro começa de espada');
  /* 2: troca com O entre as que tem */
  K.atk = null; wpnSwap(K); ok(wpnKey(K) === 'halberd', 'O: Cavaleiro passa para a alabarda'); wpnSwap(K); ok(wpnKey(K) === 'sword', 'O de novo: volta para a espada');
  A.atk = null; A.wpn = 'halberd'; ok(wpnKey(A) === 'dagger', 'Atirador sem a alabarda comprada continua de adaga');
  /* 3: comprada no Hrodgar, qualquer vocação usa; o dano da vocação continua */
  ok(TRADE.smith.sell.wp_sword > 0 && TRADE.smith.sell.wp_dagger > 0 && TRADE.smith.sell.wp_halberd > 0 && TRADE.smith.sell.wp_staff > 0, 'a Forja do Hrodgar vende espada, adaga, alabarda e cajado');
  A.inv.wp_sword = 1; useItem(A, 'wp_sword'); a = golpe(A); ok(wpnKey(A) === 'sword' && a.wpn === 'sword' && a.wdmg === 1, 'Atirador usa a espada comprada (usar o item empunha)');
  const _r = Math.random; Math.random = () => 0.5; const dA = roll(A, STRIKES.slashL.mult * MELEE.archer.dmg * a.wdmg).dmg, dK = (K.atk = null, roll(K, STRIKES.slashL.mult * MELEE.knight.dmg * 1).dmg); Math.random = _r;
  ok(MELEE.archer.dmg === 0.7 && MELEE.mage.dmg === 0.6 && MELEE.knight.dmg === 1, 'dano da vocação por cima da arma: Cavaleiro 1, Atirador 0,7, Mago 0,6');
  delete A.inv.wp_sword; ok(wpnKey(A) === 'dagger', 'vendeu a espada: volta para a adaga');
  /* 4: escudo */
  K.wpn = 'sword'; ok(hasShield(K), 'Cavaleiro de espada tem escudo'); K.inv.wp_dagger = 1; K.wpn = 'dagger'; ok(hasShield(K), 'Cavaleiro de adaga também (uma mão)');
  K.inv.wp_staff = 1; K.wpn = 'staff'; ok(!hasShield(K), 'Cavaleiro de cajado: duas mãos, sem escudo'); K.wpn = 'halberd'; ok(!hasShield(K), 'alabarda: sem escudo'); K.wpn = 'sword';
  /* 5: cajado aumenta a magia só na mão */
  { const _r2 = Math.random; Math.random = () => 0.5; const s = roll(M, 1).dmg; M.inv.wp_sword = 1; M.wpn = 'sword'; const w = roll(M, 1).dmg; Math.random = _r2; M.wpn = 'staff'; ok(s > w * 1.4, 'magia +50% só com o cajado na mão (' + s + ' x ' + w + ')'); }
  /* 6: combo de 4 da adaga */
  ok(comboMax(A) === 4 && comboMax(K) === 3, 'adaga encadeia 4, espada 3'); A.sheathed = true; ok(comboMax(A) === 3, 'de punhos, 3'); A.sheathed = false;
  const elo = (p, k) => { let t = 0; while (p.atk && !p.atk.done && t++ < 20) passo(1); const P = p.atk; playerStrike(p, k, 0, getT()); t = 0; while (p.atk === P && t++ < 10) passo(1); return p.atk !== P && p.atk; };
  golpe(A, 'slashL'); elo(A, 'slashL'); elo(A, 'slashL'); const mc = elo(A, 'stab');
  ok(mc && mc.n === 4 && mc.seq === 'Mil Cortes' && Math.abs(mc.bleed - 3) < 1e-6, 'lateral x3 + estocada = Mil Cortes, 4º elo, sangramento x2 (' + (mc && mc.seq) + ', ' + (mc && mc.bleed) + ')');
  passo(15); golpe(A, 'under'); const ar = elo(A, 'slashL'); ok(ar && ar.seq === 'Corte na Artéria' && Math.abs(ar.bleed - 3.75) < 1e-6, 'de baixo + lateral = Corte na Artéria (sangra 2,5x)');
  passo(15); golpe(A, 'stab'); const pd = elo(A, 'stab'); ok(pd && pd.seq === 'Ponta Dupla', 'estocada + estocada = Ponta Dupla');
  passo(15);
  /* 7: sangramento nos monstros (os outros heróis saem da frente: o golpe acerta jogador antes de monstro) */
  for (const q of [K, M]) Object.assign(q, { x: X - 6, y: Y + 6 });
  const g = S.monsters[spawnAt('goblin', X + 0.6, Y)]; Object.assign(g, { aggro: null, atk: null, nextAtk: getT() + 99999, stunUntil: getT() + 99999, hp: 9999, maxHp: 9999 }); const b0 = MON_MELEE.goblin.blk; MON_MELEE.goblin.blk = 0;
  golpe(A, 'stab'); passo(5); const h1 = g.hp; ok(h1 < 9999 && g.bleedT > getT(), 'corte de adaga faz o monstro sangrar');
  passo(25); ok(g.hp < h1, 'o monstro perde vida sangrando (' + h1 + ' -> ' + g.hp + ')'); MON_MELEE.goblin.blk = b0;
  for (const id in S.monsters) delete S.monsters[id];
  /* 8: sangramento nos jogadores (adaga 1,5x) */
  const D = novo('D', 'knight'); Object.assign(D, { x: X + 0.6, y: Y }); const vs = new Set(); for (const k in D.body) D.body[k] = 100; for (const k in D.bleed) D.bleed[k] = 0; for (let i = 0; i < 30; i++) { D.hp = D.maxHp; D.parry = null; D.downed = null; A.atk = null; A.cst = cstMaxOf(A); D.dodgeUntil = 0; pvpHit(A, D, { k: 'slashL', a: 0, W: 300, c: 0, wpn: 'dagger', wdmg: 0.62, bleed: 1.5 }, getT()); for (const k in D.bleed) if (D.bleed[k]) vs.add(D.bleed[k]); }
  ok([...vs].some(x => [0.375, 0.9, 1.5].includes(x)), 'corte de adaga sangra 1,5x mais forte no jogador (' + [...vs].join(' ') + ')');
  /* 9: plebeu continua sem arma */
  const P = novo('P', 'knight'); gdMakePleb(P); ok(!hasShield(P) && !wpnHas(P, 'sword'), 'plebeu não tem arma nem escudo');
  console.log(out.join(String.fromCharCode(10)));
})();`);
