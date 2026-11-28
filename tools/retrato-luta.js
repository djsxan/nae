/* Retrato das lutas (fase de melhorias, 28/11): para cada vocação e nível, um personagem criado como um jogador de
   verdade (mensagem hello) liga o ataque automático do servidor e enfrenta um monstro sozinho, fora da cidade.
   Mede: quanto tempo a luta dura, quem vence, quanta vida o jogador perde e o fôlego (mínimo e gasto).
   Só mede; não muda nenhum número. Determinístico (tools/carregar-jogo.js).
   Uso: node tools/retrato-luta.js     (NIVEIS=1,10,25  MONS=goblin,skeleton,bandit,orc) */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__NIV = (process.env.NIVEIS || '1,10,25').split(',').map(Number); J.ctx.__MONS = (process.env.MONS || 'goblin,skeleton,bandit,orc').split(',');
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 50; k++) passo();
  /* um lugar aberto fora da muralha leste, longe dos guardas */
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y, null) && monStand(x + 2, y, null)) { X = x + 0.5; Y = y + 0.5; } }
  out.push('lugar da luta: ' + X + ',' + Y + ' (zona ' + (ZONES[zoneAt(X | 0, Y | 0)] || {}).name + ')');
  out.push('cavaleiro: golpe lateral sempre que alcança e tem fôlego, sem defender · arqueiro e mago: ataque automático do servidor');
  out.push('vocação  nível monstro      | duração   resultado   vida perdida   fôlego mín/máx   golpes');
  let n = 0;
  for (const cls of ['knight', 'archer', 'mage']) for (const lvl of __NIV) for (const mt of __MONS) {
    const id = 'L' + (++n); try { hostOnClient(id, { t: 'hello', name: 'Teste' + n, cls, lvl, skin: '', ver: VERSION }); } catch (e) { out.push('hello erro ' + e.message); continue; }
    const p = S.players[id]; if (!p) { out.push('sem jogador ' + cls); continue; }
    for (const mid in S.monsters) delete S.monsters[mid];
    Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.hp = p.maxHp; p.cst = cstMaxOf(p); p.pots = { hp: 0, mp: 0, band: 0 };
    try { hostOnClient(id, { t: 'auto', on: 1 }); } catch (e) { }
    const mid = S.nextMid++; S.monsters[mid] = { id: mid, type: mt, zone: zoneAt(X | 0, Y | 0), x: X + 2.2, y: Y, homeX: X + 2.2, homeY: Y, hp: MON[mt].hp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: id, returning: false, face: -1, path: null, pathT: 0, wander: null, waitUntil: 0 };
    const t0 = getT(), hp0 = p.hp, cmax = p.cst; let cmin = p.cst, golpes = 0, res = 'tempo esgotado', lastHp = MON[mt].hp;
    for (let k = 0; k < 1800; k++) { { const m = S.monsters[mid]; if (cls === 'knight' && m) { const d = dist(p.x, p.y, m.x, m.y); if (d > 1.3 && !p.atk) { p.x += (m.x - p.x) / d * 0.25; p.y += (m.y - p.y) / d * 0.25; p.walking = true; } else p.walking = false; }   /* anda até o monstro (2,5 casas/s) */
      if (cls === 'knight' && m && !p.atk && dist(p.x, p.y, m.x, m.y) <= 1.5 && (p.cst ?? 0) >= STRIKES.slashL.st) { p.dir = dirFromVecS(m.x - p.x, m.y - p.y); try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', Math.atan2(m.y - p.y, m.x - p.x), getT()); } catch (e) { } } }   /* cavaleiro: golpe lateral sempre que dá (sem defesa), como um jogador mediano */
      passo(); const m = S.monsters[mid]; cmin = Math.min(cmin, p.cst ?? cmin);
      if (m && m.hp < lastHp) { golpes++; lastHp = m.hp; }
      if (!m || m.hp <= 0) { res = 'venceu'; break; } if (p.downed || p.hp <= 0) { res = 'CAIU'; break; }
      if (dist(p.x, p.y, m.x, m.y) > 14) { res = 'monstro fugiu'; break; } }
    const dur = (getT() - t0) / 1000;
    out.push((cls.padEnd(8) + String(lvl).padStart(3) + '   ' + mt.padEnd(10)) + ' | ' + (r1(dur) + ' s').padStart(7) + '   ' + res.padEnd(11) + ' ' + (Math.round(hp0 - Math.max(0, p.hp)) + '/' + p.maxHp).padStart(9) + '      ' + (Math.round(cmin) + '/' + Math.round(cmax)).padStart(9) + '        ' + golpes);
    try { hostOnLeave(id, true); } catch (e) { delete S.players[id]; }
  }
  /* fôlego: custos e recuperação (constantes do jogo) */
  out.push('');
  out.push('fôlego: máximo ' + CST_MAX + ' + 5 por nível · recupera ' + CST_REGEN + '/s parado (depois de ' + STAM_DELAY + ' ms) · correr gasta ' + STAM_DRAIN + '/s (desarmado 50%)');
  out.push('golpes: ' + Object.entries(STRIKES).filter(([k]) => k !== 'bite').map(([k, s]) => s.n + ' ' + s.st).join(' · ') + ' · finta ' + FEINT_COST + ' · esquiva ' + (typeof DODGE !== 'undefined' ? DODGE.cost : '?') + ' · chute ' + (typeof KICK !== 'undefined' ? KICK.cost : '?') + ' · deslizar ' + (typeof SLIDE_COST !== 'undefined' ? SLIDE_COST : '?'));
  console.log(out.join(String.fromCharCode(10)));
})();`);
