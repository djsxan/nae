/* combate etapa 3 (01/12): estocada correndo = avanço (2,5 casas, recarga 4 s), escudo de frente segura metade da magia, Investida 6 s */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); let livre = REACH[y * MAP_W + x] && !inSafe(x, y); for (let s = 0; s <= 6 && livre; s++) livre = canStand(x + s * 0.5, y, 0, 0.25); if (livre) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo aberto (' + X + ',' + Y + ')');
  for (const id in S.monsters) delete S.monsters[id];
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; return p; };
  const A = novo('A', 'knight'); const zera = () => { A.atk = null; A.atkQ = null; A.cst = cstMaxOf(A); Object.assign(A, { x: X, y: Y }); passo(1); };
  /* 1: avanço */
  zera(); A.running = true; A.walking = true; playerStrike(A, 'stab', 0, getT());
  ok(Math.abs(A.x - X - DASH.d) < 0.01 && A.atk && A.atk.k === 'stab', 'estocada correndo avança 2,5 casas (' + (A.x - X).toFixed(2) + ')');
  passo(12); zera(); A.running = true; A.walking = true; playerStrike(A, 'stab', 0, getT());
  ok(A.x === X && A.atk, 'na recarga (4 s), a estocada correndo é uma estocada comum');
  passo(30); zera(); A.running = true; A.walking = true; playerStrike(A, 'stab', 0, getT()); ok(A.x > X + 1, 'depois da recarga, avança de novo');
  passo(45); zera(); A.running = false; A.walking = true; playerStrike(A, 'stab', 0, getT()); ok(A.x === X, 'andando sem correr não avança');
  zera(); A.running = true; A.walking = true; A.sheathed = true; A.sheT = 0; playerStrike(A, 'stab', 0, getT()); ok(A.x === X, 'de punhos não avança'); A.sheathed = false; A.running = false;
  /* avanço acerta quem estava longe */
  passo(45); zera(); const g = S.monsters[spawnAt('goblin', X + 3.2, Y)]; Object.assign(g, { aggro: null, atk: null, nextAtk: getT() + 99999, stunUntil: getT() + 99999, hp: 9999, maxHp: 9999 }); const b0 = MON_MELEE.goblin.blk; MON_MELEE.goblin.blk = 0;
  A.running = true; A.walking = true; playerStrike(A, 'stab', 0, getT()); A.running = false; passo(8); MON_MELEE.goblin.blk = b0;
  ok(g.hp < 9999, 'o avanço leva a estocada a quem estava a 3,2 casas'); for (const id in S.monsters) delete S.monsters[id];
  /* 2: escudo contra magia */
  zera(); const Mg = novo('Mg', 'mage'); Object.assign(Mg, { x: X + 3, y: Y });
  A.parry = { t0: getT() - 2000, a: 0 }; const c0 = A.cst; ok(mShield(A, Mg, 6) === MSHIELD && A.cst < c0, 'escudo virado para o mago: metade da magia, gasta fôlego');
  A.parry = { t0: getT() - 2000, a: Math.PI }; ok(mShield(A, Mg, 6) === 1, 'escudo virado para o outro lado: dano cheio');
  A.parry = null; ok(mShield(A, Mg, 6) === 1, 'sem escudo erguido: dano cheio');
  A.parry = { t0: getT() - 2000, a: 0 }; A.cst = 2; ok(mShield(A, Mg, 6) === 1, 'sem fôlego, o escudo não segura a magia');
  A.cst = cstMaxOf(A); A.wpn = 'halberd'; ok(mShield(A, Mg, 6) === 1, 'alabarda não tem escudo'); A.wpn = 'sword';
  /* Chamas de verdade: com e sem escudo */
  const dmgCom = (() => { const _r = Math.random; Math.random = () => 0.5; const h0 = A.hp = A.maxHp; A.parry = { t0: getT() - 2000, a: 0 }; A.cst = cstMaxOf(A); const d1 = Math.round(roll(Mg, 0.5 * PVP_FLAME_K).dmg * mShield(A, Mg, 1.5)); A.parry = null; const d0 = Math.round(roll(Mg, 0.5 * PVP_FLAME_K).dmg * mShield(A, Mg, 1.5)); Math.random = _r; return [d1, d0]; })();
  ok(dmgCom[0] < dmgCom[1], 'Chamas no escudo erguido ferem menos (' + dmgCom[0] + ' x ' + dmgCom[1] + ')');
  /* 3: Investida */
  const ch = TREE.knight ? JSON.stringify(TREE).match(/"id":"charge"[^}]*"cd":(\\d+)/) : null; ok(ch && +ch[1] === 6000, 'Investida com recarga de 6 s (' + (ch && ch[1]) + ')');
  console.log(out.join(String.fromCharCode(10)));
})();`);
