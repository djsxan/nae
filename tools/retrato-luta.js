/* Retrato das lutas (fase de melhorias): cada vocação contra monstros comuns DO MESMO NÍVEL (o nível do monstro sai da
   vida dele: o nível em que 4 golpes médios de cavaleiro o derrubam), fora da cidade, um contra um; e uma luta longa
   (dois goblins) para ver o fôlego de quem só ataca. Personagens criados como jogadores de verdade (hello).
   Cavaleiro: anda até o monstro e dá golpe lateral sempre que alcança e tem fôlego, sem defender (quem só ataca).
   Arqueiro e mago: ataque automático do servidor. Sem poções.
   Mede: golpes que acertaram até matar, duração, resultado, vida perdida (%) e fôlego (menor valor, em % do máximo).
   Só mede. Determinístico (tools/carregar-jogo.js).
   Uso: node tools/retrato-luta.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 50; k++) passo();
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y, null) && monStand(x + 2, y, null) && monStand(x + 2, y + 1, null)) { X = x + 0.5; Y = y + 0.5; } }
  const nivel = t => Math.max(1, Math.round((MON[t].hp / 4 - 7.5) / 2));
  const LUTAS = ${process.env.LUTA ? JSON.stringify(process.env.LUTA.split(';').map(s => s.split(','))) : 'null'} || [['estepe'], ['estepe', 'estepe', 'estepe'], ['swampwitch'], ['kappa'], ['slime'], ['wolf'], ['goblin'], ['bandit'], ['skeleton'], ['deserter'], ['goblin', 'goblin'], ['saltesc'], ['besteiro'], ['saltlider'], ['desesc'], ['bear'], ['spider']];   /* v1.418: os três tipos novos do pelotão de salteadores (o goblin fica como boneco de comparação: não nasce mais) */
  out.push('monstro e nível: ' + ['slime', 'wolf', 'goblin', 'bandit', 'skeleton', 'deserter'].map(t => MON[t].name + ' ' + nivel(t) + ' (vida ' + MON[t].hp + ')').join(' · '));
  out.push('(' + (typeof __TENT !== 'undefined' ? __TENT : 5) + ' lutas por linha; golpes e duração = mediana; vida perdida e fôlego gasto = média; arqueiro: golpes = flechas disparadas)');
  out.push('vocação   nível  contra              | golpes  duração   vitórias     vida perdida   fôlego gasto');
  let n = 0;
  const TENT = +(typeof __TENT !== 'undefined' ? __TENT : 5);
  for (const cls of ['knight', 'archer', 'mage']) for (const L of LUTAS) { const R = [];
   for (let tt = 0; tt < TENT; tt++) {
    const lvl = ${+process.env.NIVEL || 0} || nivel(L[0]), id = 'L' + (++n); try { hostOnClient(id, { t: 'hello', name: 'Teste' + n, cls, lvl, skin: '', ver: VERSION }); } catch (e) { out.push('hello erro ' + e.message); continue; }
    const p = S.players[id]; if (!p) continue; if (${JSON.stringify(process.env.ARMA || '')} && cls === 'knight' && typeof WEAPONS !== 'undefined' && WEAPONS[${JSON.stringify(process.env.ARMA || '')}]) { const W0 = WEAPONS[${JSON.stringify(process.env.ARMA || '')}]; p.inv[W0.k] = 1; p.wpn = ${JSON.stringify(process.env.ARMA || '')}; }   /* ARMA=waraxe etc.: o Cavaleiro luta com essa arma */
    for (const mid in S.monsters) delete S.monsters[mid];
    const ang = tt * 1.3; Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.hp = p.maxHp; p.cst = cstMaxOf(p); p.pots = { hp: 0, mp: 0, band: 0 };
    try { hostOnClient(id, { t: 'auto', on: 1 }); } catch (e) { }
    const ids = L.map((mt, j) => { const mid = S.nextMid++; S.monsters[mid] = { id: mid, type: mt, zone: zoneAt(X | 0, Y | 0), x: X + Math.cos(ang) * 2.2 - Math.sin(ang) * j * 0.9, y: Y + Math.sin(ang) * 2.2 + Math.cos(ang) * j * 0.9, homeX: X + Math.cos(ang) * 2.2, homeY: Y + Math.sin(ang) * 2.2, hp: MON[mt].hp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: id, returning: false, face: -1, path: null, pathT: 0, wander: null, waitUntil: 0 }; return mid; });
    if (L.includes('desesc') && L.length > 1 && typeof bdCria === 'function') { const B = bdCria('pelotao', ids); B.des = 1; B.alvo = id; }   /* LUTA=deserter,desesc,desesc,deserter: pelotão de verdade, com parede de escudos (v1.419) */
    const t0 = getT(), hp0 = p.maxHp, cmax = cstMaxOf(p); let cmin = p.cst, golpes = 0, tiros = 0, nr0 = p.nockReady || 0, res = 'tempo esgotado', last = {}; for (const m of ids) last[m] = S.monsters[m].hp;
    for (let k = 0; k < 2400; k++) {
      const alvo = ids.map(m => S.monsters[m]).filter(m => m && m.hp > 0).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
      if (cls === 'knight' && alvo) { const d = dist(p.x, p.y, alvo.x, alvo.y); if (d > 1.3 && !p.atk) { p.x += (alvo.x - p.x) / d * 0.25; p.y += (alvo.y - p.y) / d * 0.25; p.walking = true; } else p.walking = false;
        if ((!p.atk || (${process.env.COMBO ? 1 : 0} && p.atk.done)) && d <= 1.5 && (p.cst ?? 0) >= STRIKES.slashL.st) { p.dir = dirFromVecS(alvo.x - p.x, alvo.y - p.y); try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', Math.atan2(alvo.y - p.y, alvo.x - p.x), getT()); } catch (e) { } } }
      passo(); cmin = Math.min(cmin, p.cst ?? cmin); if (cls === 'archer' && (p.nockReady || 0) !== nr0) { tiros++; nr0 = p.nockReady; }
      for (const m of ids) { const q = S.monsters[m]; const hp = q ? q.hp : 0; if (hp < last[m]) { golpes++; last[m] = hp; } }
      if (ids.every(m => !S.monsters[m] || S.monsters[m].hp <= 0)) { res = 'venceu'; break; } if (p.downed || p.hp <= 0) { res = 'CAIU'; break; }
      if (alvo && dist(p.x, p.y, alvo.x, alvo.y) > 14) { res = 'monstro fugiu'; break; } }
    const dur = (getT() - t0) / 1000, perdeu = Math.round(100 * (hp0 - Math.max(0, p.hp)) / hp0);
    R.push({ g: cls === 'archer' ? tiros : golpes, dur, res, perdeu: Math.max(0, perdeu), gasto: Math.round(100 - 100 * cmin / cmax) });
    try { hostOnLeave(id, true); } catch (e) { delete S.players[id]; }
   }
    const md = k => { const a = R.map(x => x[k]).sort((x, y) => x - y); return a[a.length >> 1]; }, mean = k => Math.round(R.reduce((a, x) => a + x[k], 0) / R.length);
    out.push((cls.padEnd(8) + String(nivel(L[0])).padStart(4) + '   ' + L.map(t => MON[t].name.split(' ')[0]).join(' + ').padEnd(18)) + ' | ' + String(md('g')).padStart(5) + '  ' + (r1(md('dur')) + ' s').padStart(7) + '   ' + (R.filter(x => x.res === 'venceu').length + '/' + R.length + ' venceu').padEnd(12) + ' ' + (mean('perdeu') + '%').padStart(8) + '        ' + mean('gasto') + '%');
  }
  /* duelo de igual para igual: dois cavaleiros nível 10 que só batem */
  { const A = 'DA', B = 'DB'; for (const id of [A, B]) hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const a = S.players[A], b = S.players[B]; for (const mid in S.monsters) delete S.monsters[mid];
    Object.assign(a, { x: X + 25, y: Y, sheathed: false }); Object.assign(b, { x: X + 26.1, y: Y, sheathed: false });   /* longe do portão: os guardas não se metem */ for (const p of [a, b]) { p.hp = p.maxHp; p.cst = cstMaxOf(p); p.pots = { hp: 0, mp: 0, band: 0 }; }
    const t0 = getT(); let semA = null, semB = null, fim = 'tempo esgotado (60 s)', cminA = a.cst, cminB = b.cst;
    for (let k = 0; k < 600; k++) { for (const [p, q] of [[a, b], [b, a]]) if ((!p.atk || (${process.env.COMBO ? 1 : 0} && p.atk.done)) && !p.downed && (p.cst ?? 0) >= STRIKES.slashL.st) { try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', Math.atan2(q.y - p.y, q.x - p.x), getT()); } catch (e) { } }
      passo(); cminA = Math.min(cminA, a.cst); cminB = Math.min(cminB, b.cst); if (semA == null && a.cst < STRIKES.slashL.st) semA = r1((getT() - t0) / 1000); if (semB == null && b.cst < STRIKES.slashL.st) semB = r1((getT() - t0) / 1000);
      if (a.downed || b.downed || a.hp <= 0 || b.hp <= 0) { fim = (a.downed || a.hp <= 0 ? 'DB' : 'DA') + ' venceu em ' + r1((getT() - t0) / 1000) + ' s'; break; } }
    out.push(''); out.push('duelo de igual para igual (2 cavaleiros nível 10, os dois só batem): ' + fim + ' · vida no fim ' + Math.round(100 * Math.max(0, a.hp) / a.maxHp) + '% x ' + Math.round(100 * Math.max(0, b.hp) / b.maxHp) + '% · ficaram sem fôlego aos ' + (semA ?? 'nunca') + ' s e ' + (semB ?? 'nunca') + ' s');
    for (const id of [A, B]) try { hostOnLeave(id, true); } catch (e) { } }
  out.push('');
  out.push('fôlego: máximo ' + CST_MAX + ' + 5 por nível · recupera ' + CST_REGEN + '/s depois de ' + STAM_DELAY + ' ms sem gastar · golpes: ' + Object.entries(STRIKES).filter(([k]) => k !== 'bite').map(([k, s]) => s.n + ' ' + s.st).join(' · '));
  console.log(out.join(String.fromCharCode(10)));
})();`);
