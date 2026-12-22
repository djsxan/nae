/* combate etapa 4, parte 2 (02/12): machado de guerra, maça, lança e espadão */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);   /* sem viajantes: a patrulha da estrada batia no lutador do teste (muralha norte nova) */
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } } };
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y) && monStand(x + 3, y) && !inSafe(x, y)) { X = x; Y = y; } }
  for (const id in S.monsters) delete S.monsters[id];
  const novo = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; p.voc = 1; return p; };
  const arma = (p, w) => { p.inv[WEAPONS[w].k] = 1; p.wpn = w; return wpnKey(p) === w; };
  const golpe = (p, k = 'slashL', c = 0) => { p.atk = null; p.atkQ = null; p.cst = cstMaxOf(p); p.ripUntil = 0; playerStrike(p, k, 0, getT(), c); return p.atk; };
  const mon = (dx, dy) => { const m = S.monsters[spawnAt('goblin', X + dx, Y + dy)]; Object.assign(m, { aggro: null, atk: null, nextAtk: getT() + 99999, stunUntil: 0, hp: 99999, maxHp: 99999 }); return m; };
  const limpa = () => { for (const id in S.monsters) delete S.monsters[id]; };
  const K = novo('K', 'knight'); MON_MELEE.goblin.blk = 0;   /* o goblin não bloqueia no teste */
  /* 1: as quatro na forja e em qualquer vocação */
  ok(['waraxe', 'mace', 'spear', 'greatsword'].every(w => WEAPONS[w] && LOOT['wp_' + w] && TRADE.smith.sell['wp_' + w] > 0), 'machado, maça, lança e espadão à venda na Forja do Hrodgar');
  const M = novo('M', 'mage'); ok(arma(M, 'greatsword') && golpe(M).wpn === 'greatsword', 'o Mago empunha o espadão comprado'); delete S.players.M;
  ok(['waraxe', 'mace', 'spear', 'greatsword'].every(w => WPN_CODE.indexOf(w) > 0 && WPN_CODE.indexOf(w) < 16), 'cada arma tem código para quem vê');
  /* 2: números */
  arma(K, 'waraxe'); let a = golpe(K); ok(Math.abs(a.wdmg - 1.12) < 1e-6 && a.W > Math.round(STRIKES.slashL.W * 1.1), 'machado: dano 1,12, mais lento (W ' + a.W + ')');
  ok(hasShield(K), 'machado é de uma mão: escudo continua');
  arma(K, 'greatsword'); a = golpe(K); ok(Math.abs(a.wdmg - 1.15) < 1e-6 && Math.abs(a.arc - STRIKES.slashL.arc * 1.2) < 1e-6 && !hasShield(K), 'espadão: dano 1,15, arco 1,2, duas mãos (sem escudo)');
  arma(K, 'spear'); a = golpe(K, 'stab'); ok(Math.abs(a.reach - STRIKES.stab.reach * 1.8) < 1e-6, 'lança: estocada com alcance 1,8x (' + a.reach.toFixed(2) + ')'); a = golpe(K, 'slashL'); ok(Math.abs(a.reach - STRIKES.slashL.reach) < 1e-6 && a.arc < STRIKES.slashL.arc, 'lança: os outros golpes estreitos e sem alcance extra');
  /* lança acerta longe */
  limpa(); passo(10); const g = mon(3.4, 0); golpe(K, 'stab'); passo(8); ok(g.hp < 99999, 'a estocada da lança acerta a 3,4 casas (goblin a ' + (g.x - K.x).toFixed(2) + ')'); limpa();
  /* 3: maça fura armadura, atordoa e não decepa */
  const D = novo('D', 'knight'); Object.assign(D, { x: X + 1.0, y: Y }); D.parry = null;
  const dano = (pen) => { D.hp = D.maxHp; for (const k in D.body) D.body[k] = 100; D._armPen = pen; const h0 = D.hp; damagePlayer(D, 30, { x: X, y: Y, name: 'K' }, 0, null, 'torso');   /* v1.259: a parte exata (o tronco, coberto pela cota do kit); com a zona, parte dos golpes pegava a mão, sem peça */ D._armPen = 0; return h0 - D.hp; };
  const d0 = dano(0), d1 = dano(0.3); Object.assign(D, { x: X - 20, y: Y + 20 });   /* sai da frente durante os golpes nos monstros */ ok(d1 > d0, 'maça fura 30% da armadura do Cavaleiro (' + d0 + ' -> ' + d1 + ')');
  arma(K, 'mace'); let sev = 0, stun = 0; for (let i = 0; i < 40; i++) { limpa(); const m = mon(1.0, 0); golpe(K, 'over'); passo(8); if (m.lost) sev++; if (m.stunUntil > getT() - 1000) stun++; }
  arma(K, 'sword'); let stunE = 0; for (let i = 0; i < 40; i++) { limpa(); const m = mon(1.0, 0); golpe(K, 'over'); passo(8); if (m.stunUntil > getT() - 1000) stunE++; }
  ok(sev === 0, 'maça não decepa (' + sev + ' em 40)'); ok(stun > stunE, 'maça atordoa mais que a espada (' + stun + ' x ' + stunE + ' em 40)');
  /* 4: machado decepa mais e gasta o escudo */
  const sevCnt = w => { arma(K, w); let n = 0; for (let i = 0; i < 400; i++) { limpa(); const m = mon(1.0, 0); K.atk = null; K.cst = 400; playerStrike(K, 'slashL', 0, getT()); const A = K.atk; A.done = true; A.pass = 1; resolvePlayerStrike(K, A, getT()); if (m.lost) n++; } K.atk = null; return n; };
  const sA = sevCnt('waraxe'), sS = sevCnt('sword'); ok(sA > sS, 'machado decepa mais que a espada (' + sA + ' x ' + sS + ' em 400)');
  limpa(); Object.assign(D, { x: X + 1.0, y: Y, downed: null }); D.hp = D.maxHp; D.parry = { t0: getT() - 2000, a: Math.PI }; D.shieldHp = 100; D.cst = cstMaxOf(D); arma(K, 'waraxe'); golpe(K, 'slashL'); passo(8); const wA = 100 - D.shieldHp;
  D.parry = { t0: getT() - 2000, a: Math.PI }; D.shieldHp = 100; D.cst = cstMaxOf(D); passo(10); arma(K, 'sword'); golpe(K, 'slashL'); passo(8); const wS = 100 - D.shieldHp;
  ok(wA >= wS * 3 && wS > 0, 'machado gasta o escudo 3x (' + wA + ' x ' + wS + ')'); delete S.players.D;
  /* 5: uma sequência de cada */
  const elo = (p, k) => { let t = 0; while (p.atk && !p.atk.done && t++ < 20) passo(1); const P = p.atk; playerStrike(p, k, 0, getT()); t = 0; while (p.atk === P && t++ < 10) passo(1); return p.atk !== P && p.atk; };
  limpa(); passo(20); arma(K, 'waraxe'); golpe(K, 'over'); let s = elo(K, 'over'); ok(s && s.seq === 'Racha-Escudo' && s.shK === 6, 'machado: de cima x2 = Racha-Escudo (escudo x6)');
  passo(20); arma(K, 'mace'); golpe(K, 'over'); s = elo(K, 'over'); ok(s && s.seq === 'Martelo Duplo' && s.stun, 'maça: de cima x2 = Martelo Duplo (sempre atordoa)');
  passo(20); arma(K, 'spear'); golpe(K, 'under'); s = elo(K, 'slashL'); ok(s && s.seq === 'Varredura' && s.knock && s.mx === 3, 'lança: de baixo + lateral = Varredura (derruba, pega até 3)');
  passo(20); arma(K, 'greatsword'); golpe(K, 'slashL'); s = elo(K, 'slashL'); ok(s && s.seq === 'Arco de Aço' && s.mx === 3, 'espadão: lateral x2 = Arco de Aço');
  passo(20); arma(K, 'halberd'); golpe(K, 'under'); s = elo(K, 'over'); ok(s && s.seq === 'Gancho e Golpe' && s.knock, 'alabarda: de baixo + de cima = Gancho e Golpe');
  passo(20); K.inv.wp_staff = 1; K.wpn = 'staff'; golpe(K, 'slashL'); s = elo(K, 'over'); ok(s && s.seq === 'Pancada na Nuca' && s.stun, 'cajado: lateral + de cima = Pancada na Nuca (atordoa)');
  ok(Object.keys(WEAPONS).every(w => WEAPONS[w].tiro || (COMBO_SEQ[w] || []).length >= 2), 'toda arma de perto tem pelo menos 2 sequências com nome');
  /* 6: peso */
  ok(itemKg('wp_greatsword') === 3.5 && itemKg('wp_waraxe') === 2, 'peso das armas novas');
  { let err = null; for (let k = 0; k < 5; k++) { setT(getT() + 100); try { hostTick(); } catch (e) { err = e.message; } } ok(!err, 'ciclo do anfitrião com as armas novas (' + err + ')'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
