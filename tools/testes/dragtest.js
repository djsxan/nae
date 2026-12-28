/* Dragão na escala dos monstros (v1.417.0): mordida, cauda, sopro e pouso multiplicados por MON_DMG_K,
   esquiva manual em todos e defesa automática na mordida e na cauda. As rotinas do dragão são chamadas direto, sem esperar a IA. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 300) + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  /* o tempo anda só nos temporizadores (sem hostTick): a IA do dragão não entra no meio */
  const tempo = ms => { for (let q = 0; q < ms / 50; q++) { setT(getT() + 50); let n = 1; while (n) { n = 0; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; n++; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } } } };
  let X = 0, Y = 0; for (let r = 6; r < 60 && !X; r++) for (let a = 0; a < 24 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 24 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 24 * 6.283) * r); let b = true; for (let k = -6; k <= 12 && b; k++) for (let j = -1; j <= 1; j++) if (inSafe(x + k, y + j) || !canStand(x + k, y + j, 0, 0.3) || WORLD.obj[(y + j) * MAP_W + x + k] ) b = false; if (b) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo limpo (' + X + ', ' + Y + ')');
  ok(MON_DMG_K === 4, 'escala dos monstros: x' + MON_DMG_K);
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 30, skin: '', ver: VERSION }); const p = S.players.K;
  /* o dano bruto pedido ao damagePlayer (antes de armadura e partes do corpo) */
  const brutos = [], dp0 = damagePlayer; damagePlayer = function (q, raw, m) { if (q === p && m && m.type === 'dragon') brutos.push(raw); return dp0.apply(this, arguments); };
  const limpa = () => { for (const i in S.monsters) delete S.monsters[i]; timers.length = 0; }, cura = () => { for (const k of BODY_PARTS) { p.body[k] = 100; p.bleed[k] = 0; } };
  const pe = (dx = 0) => Object.assign(p, { x: X + dx, y: Y, z: 0, fl: 0, fb: -1, hp: p.maxHp, downed: null, knockUntil: 0, stunUntil: 0, flungUntil: 0, dodgeUntil: 0, burnUntil: 0, grabbed: null, parry: null, atk: null, lastMv: getT() });
  /* dragão acordado no chão, a 3 casas a leste do herói; ang = para onde ele olha */
  const mk = ang => { limpa(); pe(); cura(); env.length = 0; brutos.length = 0; const i = spawnAt('dragon', X + 3, Y, { waitUntil: getT() + 1e9 }); const m = S.monsters[i]; Object.assign(m, { hp: 9000, sleep: false, mode: 'ground', groundSince: getT(), nextRoar: getT() + 1e9, cdBreath: getT() + 1e9, cdTail: 0, nextAtk: 0, busyUntil: 0, airHp: [], ang, alt: 0, z: 0, aggro: 'K', dkT: getT() + 1e9, dkG: getT() + 1e9, dkR: getT() + 1e9, patrolAt: getT() + 1e9 }); return m; };
  const D = MON.dragon.dmg, defa0 = DEFA.on, rola0 = dfRola;
  DEFA.on = false;

  /* ---------- mordida ---------- */
  let m = mk(Math.PI); dragonThink(m, [p], getT(), 0.1); tempo(500);
  ok(brutos.length === 1 && brutos[0] >= D[0] * MON_DMG_K && brutos[0] <= D[1] * MON_DMG_K, 'mordida: dano bruto ' + brutos[0] + ' (entre ' + D[0] * MON_DMG_K + ' e ' + D[1] * MON_DMG_K + ', era ' + D[0] + ' a ' + D[1] + ')');
  ok(p.hp < p.maxHp && p.hp > 0, 'tira vida mas não mata de vida cheia um Cavaleiro de nível 30 (' + Math.round(p.maxHp - p.hp) + ' de ' + p.maxHp + ')');
  m = mk(Math.PI); dragonThink(m, [p], getT(), 0.1); p.dodgeUntil = getT() + 2000; tempo(500);
  ok(brutos.length === 0 && p.hp === p.maxHp, 'mordida: quem esquiva não é atingido'); ok(env.some(q => q && q.t === 'whiff' && q.id === 'K'), 'e a tela mostra a esquiva');
  DEFA.on = true; dfRola = () => 'apara'; m = mk(Math.PI); { const f0 = p.cst = cstMaxOf(p); dragonThink(m, [p], getT(), 0.1); tempo(500);
    ok(brutos.length === 0 && p.hp === p.maxHp, 'mordida: a defesa automática apara'); ok(p.cst < f0 && env.some(q => q && q.t === 'clang'), 'aparar gasta fôlego e faz o tinido'); }
  dfRola = () => null; m = mk(Math.PI); dragonThink(m, [p], getT(), 0.1); tempo(500); ok(brutos.length === 1, 'mordida: sem sorte na defesa, o golpe entra');
  dfRola = rola0; DEFA.on = false;

  /* ---------- cauda (herói atrás do dragão) ---------- */
  m = mk(0); dragonThink(m, [p], getT(), 0.1); tempo(1200);
  ok(brutos.length === 1 && brutos[0] >= 24 * MON_DMG_K && brutos[0] <= 38 * MON_DMG_K, 'cauda: dano bruto ' + brutos[0] + ' (entre ' + 24 * MON_DMG_K + ' e ' + 38 * MON_DMG_K + ', era 24 a 38)');
  ok(env.some(q => q && q.t === 'fling' && q.id === 'K') && p.hp > 0, 'cauda: arremessa e não mata de vida cheia');
  m = mk(0); dragonThink(m, [p], getT(), 0.1); p.dodgeUntil = getT() + 2000; tempo(1200);
  ok(brutos.length === 0 && p.hp === p.maxHp && !env.some(q => q && q.t === 'fling'), 'cauda: quem esquiva não é atingido nem arremessado');
  DEFA.on = true; dfRola = () => 'apara'; m = mk(0); dragonThink(m, [p], getT(), 0.1); tempo(1200);
  ok(brutos.length === 0 && !env.some(q => q && q.t === 'fling'), 'cauda: a defesa automática apara'); dfRola = rola0; DEFA.on = false;

  /* ---------- sopro ---------- */
  m = mk(Math.PI); pe(-3); dragonBreath(m, Math.PI, false); tempo(2450);
  ok(brutos.length >= 1 && brutos.length <= 2 && brutos.every(v => v >= 12 * MON_DMG_K && v <= 18 * MON_DMG_K), 'sopro: ' + brutos.length + ' acerto(s) de ' + brutos.join(', ') + ' num alvo parado (cada um entre ' + 12 * MON_DMG_K + ' e ' + 18 * MON_DMG_K + ', era 12 a 18)');
  ok(p.burnUntil > getT() && p.hp > 0, 'sopro: põe fogo e não mata de vida cheia (' + Math.round(p.maxHp - p.hp) + ' de ' + p.maxHp + ')');
  m = mk(Math.PI); pe(-3); dragonBreath(m, Math.PI, false); p.dodgeUntil = getT() + 5000; tempo(2300);
  ok(brutos.length === 0 && !p.burnUntil, 'sopro: quem esquiva não queima'); ok(env.filter(q => q && q.t === 'whiff' && q.id === 'K').length === 1, 'e a esquiva aparece uma vez só');

  /* ---------- pouso ---------- */
  m = mk(Math.PI); m.mode = 'land'; m.landAt = { x: m.x, y: m.y }; dragonThink(m, [p], getT(), 0.1);
  ok(m.mode === 'ground' && brutos.length === 1 && brutos[0] >= 18 * MON_DMG_K && brutos[0] <= 28 * MON_DMG_K, 'pouso: dano bruto ' + brutos[0] + ' (entre ' + 18 * MON_DMG_K + ' e ' + 28 * MON_DMG_K + ', era 18 a 28)'); ok(env.some(q => q && q.t === 'fling' && q.id === 'K'), 'pouso: joga para trás');
  m = mk(Math.PI); m.mode = 'land'; m.landAt = { x: m.x, y: m.y }; p.dodgeUntil = getT() + 2000; dragonThink(m, [p], getT(), 0.1);
  ok(m.mode === 'ground' && brutos.length === 0 && !(p.knockUntil > getT()), 'pouso: quem esquiva não é atingido nem derrubado');

  /* ---------- o dragão bate mais forte que um orc ---------- */
  ok(D[0] * MON_DMG_K > MON.orc.dmg[1] * MON_DMG_K, 'a mordida mais fraca (' + D[0] * MON_DMG_K + ') passa do golpe mais forte do orc (' + MON.orc.dmg[1] * MON_DMG_K + ')');
  DEFA.on = defa0; damagePlayer = dp0;
})();`);
