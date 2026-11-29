/* Retrato do plebeu (trilha dos 30 minutos, 29/11): um personagem novo de nível 1, sem vocação, só com os punhos,
   contra ratazanas fora da cidade. Cada luta: anda até a ratazana e dá soco (golpe lateral desarmado) sempre que alcança
   e tem fôlego, sem defender. Depois, a missão inteira "Praga nos Celeiros" (8 ratazanas em seguida, sem curar entre
   uma e outra). Mede: golpes até matar, duração, resultado, vida perdida (%) e fôlego gasto. Meta: vencer perdendo 15 a 25%.
   Só mede. Determinístico (tools/carregar-jogo.js).   Uso: node tools/retrato-plebeu.js   (TENT=10) */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__TENT = +(process.env.TENT || 10); J.ctx.__MON = process.env.MON || 'rat';
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 50; k++) passo();
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y, null) && monStand(x + 2, y, null) && monStand(x + 2, y + 1, null)) { X = x + 0.5; Y = y + 0.5; } }
  const MT = __MON, D = MON[MT];
  const novo = (id) => { hostOnClient(id, { t: 'hello', name: 'Plebeu' + id, cls: 'knight', skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: true, lastCombat: 0 }); p.hp = p.maxHp; p.cst = cstMaxOf(p); p.pots = { hp: 0, mp: 0, band: 0 }; return p; };
  const luta = (p, ang) => { for (const mid in S.monsters) delete S.monsters[mid]; const mid = S.nextMid++;
    S.monsters[mid] = { id: mid, type: MT, zone: zoneAt(X | 0, Y | 0), x: p.x + Math.cos(ang) * 2.2, y: p.y + Math.sin(ang) * 2.2, homeX: p.x + Math.cos(ang) * 2.2, homeY: p.y + Math.sin(ang) * 2.2, hp: D.hp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: 1, path: null, pathT: 0, wander: null, waitUntil: 0 };
    const hp0 = p.hp, cmax = cstMaxOf(p); let cmin = p.cst, golpes = 0, last = D.hp, res = 'tempo esgotado (90 s)'; const t0 = getT();
    for (let k = 0; k < 900; k++) { const m = S.monsters[mid]; if (!m || m.hp <= 0) { res = 'venceu'; break; }
      const d = dist(p.x, p.y, m.x, m.y); if (d > 1.1 && !p.atk) { const sp = 0.26; p.x += (m.x - p.x) / d * sp; p.y += (m.y - p.y) / d * sp; p.walking = true; } else p.walking = false;
      if (!p.atk && d <= 1.3 && (p.cst ?? 0) >= STRIKES.slashL.st * FIST.st) { p.dir = dirFromVecS(m.x - p.x, m.y - p.y); try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', Math.atan2(m.y - p.y, m.x - p.x), getT()); } catch (e) { } }
      passo(); cmin = Math.min(cmin, p.cst ?? cmin); const q = S.monsters[mid]; if (q && q.hp < last) { golpes++; last = q.hp; }
      if (p.downed || p.hp <= 0) { res = 'CAIU'; break; } if (q && dist(p.x, p.y, q.x, q.y) > 16) { res = 'fugiu'; break; } }
    return { golpes, dur: (getT() - t0) / 1000, res, perdeu: Math.max(0, Math.round(100 * (hp0 - Math.max(0, p.hp)) / p.maxHp)), gasto: Math.round(100 - 100 * cmin / cmax) }; };
  { const p = novo('Z0'); out.push('plebeu nível ' + p.lvl + ': vida ' + p.maxHp + ', fôlego ' + cstMaxOf(p) + ', vocação ' + p.voc + ', punhos (dano ' + FIST.dmg + ') · ' + D.name + ': vida ' + D.hp + ', dano ' + D.dmg.join('–') + ' (x' + MON_DMG_K + ' contra jogador), ataque a cada ' + D.atk + ' ms, comportamento ' + D.beh); try { hostOnLeave('Z0', true); } catch (e) { } }
  const R = []; for (let t = 0; t < __TENT; t++) { const id = 'P' + t, p = novo(id); R.push(luta(p, t * 1.3)); try { hostOnLeave(id, true); } catch (e) { } }
  const md = k => { const a = R.map(x => x[k]).sort((x, y) => x - y); return a[a.length >> 1]; }, mean = k => Math.round(R.reduce((a, x) => a + x[k], 0) / R.length);
  out.push('  cada luta: ' + R.map(x => x.res + ' ' + x.perdeu + '% ' + r1(x.dur) + 's ' + x.golpes + 'g').join(' · ')); out.push('uma luta (' + __TENT + ' tentativas): golpes ' + md('golpes') + ' · duração ' + r1(md('dur')) + ' s · ' + R.filter(x => x.res === 'venceu').length + '/' + R.length + ' venceu · vida perdida média ' + mean('perdeu') + '% (de ' + Math.min(...R.map(x => x.perdeu)) + ' a ' + Math.max(...R.map(x => x.perdeu)) + '%) · fôlego gasto ' + mean('gasto') + '%' + (R.some(x => x.res !== 'venceu') ? ' · ' + R.filter(x => x.res !== 'venceu').map(x => x.res).join(', ') : ''));
  /* a missão: 8 seguidas, sem curar (a vida e o fôlego voltam sozinhos só pelo tempo entre uma e outra: 3 s andando) */
  { const p = novo('M'); let tot = 0, caiu = -1, vmin = 100; for (let i = 0; i < 8; i++) { const r = luta(p, i * 0.9); tot += r.dur; if (r.res !== 'venceu') { caiu = i + 1; break; } vmin = Math.min(vmin, Math.round(100 * p.hp / p.maxHp)); for (let k = 0; k < 200; k++) passo(); tot += 20; }
    out.push('missão (8 seguidas, 20 s procurando a próxima, sem poção nem comida): ' + (caiu > 0 ? 'CAIU na ' + caiu + 'ª' : 'completa') + ' · tempo de luta e caminhada ' + Math.round(tot) + ' s · menor vida ' + vmin + '%'); try { hostOnLeave('M', true); } catch (e) { } }
  console.log(out.join(String.fromCharCode(10)));
})();`);
