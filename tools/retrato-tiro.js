/* Cópia de retrato-pvp.js para a besta e o canhão de mão (v1.352): archerB e archerC lutam só com a arma de tiro, recuando; knightB e
   knightC atiram uma vez na chegada e trocam para a espada. Uso: node tools/retrato-tiro.js (NIVEL=10 N=20 SO=archerB-knight) */
/* Retrato de duelos entre jogadores do mesmo nível (fase de melhorias): arqueiro x cavaleiro (com e sem escudo),
   arqueiro x mago e cavaleiro x mago, 10 duelos por par, trocando o lado e quem age primeiro. Meta: nenhuma vocação
   vence mais de 60% contra outra.
   Bots: arqueiro recuando quando alguém chega a 3 casas (1,8 casa/s, mais devagar que quem persegue) e mago andando até o alcance do jato, os dois com o ataque automático em pessoas (alvo fixo); cavaleiro avança (com escudo: escudo
   erguido na direção do adversário enquanto se aproxima) e golpeia de lado sempre que alcança e tem fôlego.
   Começam a 6 casas um do outro, fora da cidade. Sem poções. Só mede. Determinístico (tools/carregar-jogo.js).
   Uso: node tools/retrato-pvp.js     (NIVEL=10 N=10)   SO=knight-mage,knightNS-mage só esses pares */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo({ defesa: 1 });   /* 13/12: aparar é automático; MANUAL=1 mede o jeito antigo (escudo erguido na chegada), PERICIA=n dá a perícia Defesa a todos */
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__NIVEL = +(process.env.NIVEL || 10); J.ctx.__N = +(process.env.N || 10);
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 50; k++) passo();
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && monStand(x, y, null) && monStand(x + 6, y, null) && monStand(x + 3, y, null)) { X = x + 0.5; Y = y + 0.5; } }
  const NOME = { knight: 'Cavaleiro', archer: 'Arqueiro', mage: 'Mago', archerB: 'Arq. com besta', archerC: 'Arq. com canhão', knightB: 'Cav. besta+espada', knightC: 'Cav. canhão+espada' };
  const PARES = ['archerB', 'archerC', 'knightB', 'knightC'].flatMap(a => ['knight', 'archer', 'mage'].map(b => [a, b])), ARM = c => c.endsWith('B') ? 'besta' : c.endsWith('C') ? 'canhao' : null, base = c => c.replace(/[BC]$/, '');
  let n = 0;
  out.push('nível ' + __NIVEL + ', ' + __N + ' duelos por par (metade com cada um começando à esquerda e agindo primeiro)');
  out.push('par                                   | vitórias            | duração média | vida que sobra ao vencedor');
  for (const [ca, cb] of PARES.filter(z => !${JSON.stringify(process.env.SO || '')} || ${JSON.stringify(process.env.SO || '')}.split(',').includes(z.join('-')))) { const W = { [ca]: 0, [cb]: 0, emp: 0 }, D = [], V = [];
    for (let t = 0; t < __N; t++) {
      const ordem = t % 2 ? [cb, ca] : [ca, cb], P = {};
      for (const c of ordem) { const id = 'P' + (++n); hostOnClient(id, { t: 'hello', name: NOME[c], cls: base(c), lvl: __NIVEL, skin: '', ver: VERSION }); P[c] = S.players[id]; }
      for (const mid in S.monsters) delete S.monsters[mid];
      const [A, B] = ordem.map(c => P[c]); Object.assign(A, { x: X, y: Y }); Object.assign(B, { x: X + 6, y: Y });
      for (const c of ordem) { const p = P[c], q = P[c === ca ? cb : ca]; Object.assign(p, { z: 0, fl: 0, fb: -1, sheathed: false, lastCombat: 0 }); p.hp = p.maxHp; p.cst = cstMaxOf(p); p.mp = p.maxMp; p.pots = { hp: 0, mp: 0, band: 0 };
        p.use = p.use || {}; p.use.parry = -USE.parry.K * Math.log(1 - Math.min(0.99, ${+(process.env.PERICIA || 0)} / 100)); if (${process.env.MANUAL ? 1 : 0}) DEFA.on = 0;
        if (ARM(c)) { const w = ARM(c); p.inv['wp_' + w] = 1; p.inv[TIRO[w].mun] = 30; p.wpn = w; p.tiroR = {}; p.pavio = null; }
        if (${JSON.stringify(process.env.ARMA || '')} && c.startsWith('knight') && typeof WEAPONS !== 'undefined' && WEAPONS[${JSON.stringify(process.env.ARMA || '')}]) { p.inv[WEAPONS[${JSON.stringify(process.env.ARMA || '')}].k] = 1; p.wpn = ${JSON.stringify(process.env.ARMA || '')}; }   /* ARMA=waraxe etc. */
        if (!c.startsWith('knight') && !ARM(c)) { p.pTgt = { k: 'p', id: q.id }; try { hostOnClient(p.id, { t: 'auto', on: 1 }); } catch (e) { } p.pplAuto = 1; p.autoAtk = 1; } }
      const t0 = getT(); let fim = null;
      for (let k = 0; k < 900 && !fim; k++) {
        for (const c of ordem) { const w = ARM(c); if (!w) continue; const p = P[c], q = P[c === ca ? cb : ca]; if (p.downed || p.hp <= 0 || !tiroNaMao(p)) continue; const d = dist(p.x, p.y, q.x, q.y); if (d < TIRO[w].alc - 0.5 && !p.pavio && !((p.tiroR[w] || 0) > 0)) tiroPede(p, { tx: q.x, ty: q.y }); if (p.pavio) tiroMira(p, { tx: q.x, ty: q.y }); else if (c === 'knight' + c.slice(-1) && (p.tiroR[w] || 0) > 0) wpnSwap(p, 'sword'); }
        for (const c of ordem) { if (!c.startsWith('knight') || tiroNaMao(P[c])) continue; const p = P[c], q = P[c === ca ? cb : ca]; if (p.downed || p.hp <= 0) continue; const d = dist(p.x, p.y, q.x, q.y), a = Math.atan2(q.y - p.y, q.x - p.x);
          if (${process.env.COMBO ? 1 : 0} && d > 1.9 && d < 3.4 && !p.atk && getT() >= (p.dashT || 0) && (p.cst ?? 0) >= STRIKES.stab.st) { p.running = true; p.walking = true; p.parry = null; try { playerStrike(p, 'stab', a, getT()); } catch (e) { } p.running = false; }
          else if (d > 1.3) { if (!p.atk) { p.x += (q.x - p.x) / d * 0.25; p.y += (q.y - p.y) / d * 0.25; p.walking = true; p.dir = dirFromVecS(q.x - p.x, q.y - p.y); } if (${process.env.MANUAL ? 1 : 0} && c === 'knight' && hasShield(p) && !p.atk) p.parry = p.parry && p.parry.a === a ? p.parry : { t0: getT() - 2000, a, z: 'mid' }; }
          else { p.walking = false; p.parry = null; if ((!p.atk || (${process.env.COMBO ? 1 : 0} && p.atk.done)) && (p.cst ?? 0) >= STRIKES.slashL.st) { try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', a, getT()); } catch (e) { } } } }
        for (const c of ordem) { if (c !== 'mage') continue; const p = P[c], q = P[c === ca ? cb : ca]; if (p.downed) continue; const R = flameStats(p).R - 0.4, d = dist(p.x, p.y, q.x, q.y); if (d > R) { p.x += (q.x - p.x) / d * 0.25; p.y += (q.y - p.y) / d * 0.25; p.walking = true; } else p.walking = false; }   /* o mago anda até o alcance do jato */
        for (const c of ordem) { if (base(c) !== 'archer') continue; if (P[c].pavio) continue; const p = P[c], q = P[c === ca ? cb : ca]; if (p.downed) continue; const d = dist(p.x, p.y, q.x, q.y); if (d < 3) { const nx = p.x - (q.x - p.x) / d * 0.18, ny = p.y - (q.y - p.y) / d * 0.18; if (monStand(Math.floor(nx), Math.floor(ny), null)) { p.x = nx; p.y = ny; } } }   /* o arqueiro recua (mais devagar que quem persegue) */
        passo();
        for (const c of [ca, cb]) { const p = P[c]; if (p.downed || p.hp <= 0) { fim = c === ca ? cb : ca; break; } } }
      const dur = (getT() - t0) / 1000; if (fim) { W[fim]++; D.push(dur); V.push(Math.round(100 * Math.max(0, P[fim].hp) / P[fim].maxHp)); } else W.emp++;
      for (const c of ordem) try { hostOnLeave(P[c].id, true); } catch (e) { delete S.players[P[c].id]; } }
    const pct = c => Math.round(100 * W[c] / __N);
    out.push((NOME[ca] + ' x ' + NOME[cb]).padEnd(38) + '| ' + (NOME[ca].split(' ')[0] + ' ' + pct(ca) + '% · ' + NOME[cb].split(' ')[0] + ' ' + pct(cb) + '%' + (W.emp ? ' · empate ' + W.emp : '')).padEnd(20) + '| ' + (D.length ? r1(D.reduce((a, b) => a + b, 0) / D.length) + ' s' : '-').padStart(8) + '      | ' + (V.length ? Math.round(V.reduce((a, b) => a + b, 0) / V.length) + '%' : '-') + ((pct(ca) > 60 || pct(cb) > 60) ? '   << acima de 60%' : ''));
  }
  console.log(out.join(String.fromCharCode(10)));
})();`);
