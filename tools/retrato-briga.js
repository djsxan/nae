/* Briga de punho entre dois jogadores (29/11, antes de congelar para a sessão): dois personagens fora da cidade, de mãos
   nuas, trocando socos sempre que alcançam e têm fôlego (sem defender, sem esquivar: o pior caso para o fôlego pesar).
   Mede: quem cai e em quanto tempo, quantos socos cada um deu, quantas vezes ficou SEM FÔLEGO e o fôlego mínimo.
   Também mede quem sabe parar para respirar (só soca com fôlego acima de 60%). Determinístico (tools/carregar-jogo.js).
   Uso: node tools/retrato-briga.js   (LVL=1 nível dos dois · TENT=6 · FST=0.5 custo do soco, como FIST.st) */
const { carregarJogo } = require('./carregar-jogo');
if (process.env.FST) process.env.JOGO_GLOBAIS = JSON.stringify(Object.assign(JSON.parse(process.env.JOGO_GLOBAIS || '{}'), { __FST: +process.env.FST }));
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__TENT = +(process.env.TENT || 6); J.ctx.__LVL = +(process.env.LVL || 1);
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10;
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 50; k++) passo();
  for (const mid in S.monsters) delete S.monsters[mid];
  let X = 0, Y = 0; for (let r = 6; r < 40 && !X; r++) for (let a = 0; a < 16 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && !inSafe(x, y) && monStand(x, y, null) && monStand(x + 1, y, null)) { X = x + 0.5; Y = y + 0.5; } }
  const novo = (id, dx) => { hostOnClient(id, { t: 'hello', name: 'Brig' + id, cls: 'knight', skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x: X + dx, y: Y, z: 0, fl: 0, fb: -1, lastCombat: 0, lvl: __LVL }); if (!p.sheathed) sheatheToggle(p, true, true); p.sheathed = true; try { recalcStats && recalcStats(p); } catch (e) { } p.hp = p.maxHp; p.cst = cstMaxOf(p); p.pots = { hp: 0, mp: 0, band: 0 }; return p; };
  const briga = (paciente, t) => { const a = novo('A' + t, 0), b = novo('B' + t, 0.9), L = [a, b], st = new Map(L.map(p => [p, { socos: 0, sem: 0, cmin: 1, cmaxV: cstMaxOf(p) }]));
    const toldOrig = tell; tell = (p, s) => { if (/Sem fôlego/.test(s) && st.has(p)) st.get(p).sem++; };
    let res = 'tempo esgotado (3 min)', k = 0;
    for (; k < 1800; k++) { for (const [p, q] of [[a, b], [b, a]]) { if (p.downed) continue; const d = dist(p.x, p.y, q.x, q.y);
        if (d > 1.0 && !p.atk) { p.x += (q.x - p.x) / d * 0.2; p.y += (q.y - p.y) / d * 0.2; }
        const S0 = st.get(p), min = (paciente && p === a) ? 0.6 * S0.cmaxV : 0;
        if (!p.atk && d <= 1.2 && now_() >= (p.stunUntil || 0) && now_() >= (p.knockUntil || 0) && (p.cst ?? 0) >= min) { const c0 = p.cst; p.dir = dirFromVecS(q.x - p.x, q.y - p.y); playerStrike(p, (k + (p === a ? 0 : 1)) % 2 ? 'slashL' : 'slashR', Math.atan2(q.y - p.y, q.x - p.x), getT()); if (p.atk && p.cst < c0) S0.socos++; } }
      passo(); for (const p of L) { const S0 = st.get(p); S0.cmin = Math.min(S0.cmin, (p.cst ?? 0) / S0.cmaxV); }
      if (a.downed || a.hp <= 0 || b.downed || b.hp <= 0) { res = (a.downed || a.hp <= 0 ? 'A' : 'B') + ' caiu'; break; } }
    tell = toldOrig; const r = { res, dur: k / 10, A: st.get(a), B: st.get(b), hpA: Math.round(100 * Math.max(0, a.hp) / a.maxHp), hpB: Math.round(100 * Math.max(0, b.hp) / b.maxHp) };
    for (const p of L) try { hostOnLeave(p.id, true); } catch (e) { } return r; };
  { const p = novo('Z', 0); out.push('nível ' + __LVL + ': vida ' + p.maxHp + ', fôlego ' + cstMaxOf(p) + ' (volta ' + CST_REGEN + '/s fora da luta) · soco lateral custa ' + Math.round(STRIKES.slashL.st * FIST.st) + ' (FIST.st ' + FIST.st + '), dano x' + FIST.dmg); try { hostOnLeave('Z', true); } catch (e) { } }
  for (const pac of [false, true]) { const R = []; for (let t = 0; t < __TENT; t++) R.push(briga(pac, t + (pac ? 50 : 0)));
    out.push((pac ? 'A respira (só soca acima de 60%), B soca sem parar:' : 'os dois socam sem parar:'));
    for (const r of R) out.push('  ' + r.res + ' em ' + r1(r.dur) + ' s · socos A ' + r.A.socos + ' / B ' + r.B.socos + ' · sem fôlego A ' + r.A.sem + ' / B ' + r.B.sem + ' · fôlego mínimo A ' + Math.round(100 * r.A.cmin) + '% / B ' + Math.round(100 * r.B.cmin) + '% · vida final A ' + r.hpA + '% / B ' + r.hpB + '%');
    const fim = R.filter(r => /caiu/.test(r.res)); out.push('  → terminou ' + fim.length + '/' + R.length + (fim.length ? ' · duração média ' + r1(fim.reduce((s, r) => s + r.dur, 0) / fim.length) + ' s' : '') + (pac ? ' · A venceu ' + R.filter(r => r.res === 'B caiu').length + '/' + R.length : '')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
