/* Golpes especiais de física (v1.417.0), o primeiro: a investida de presas do javali. Preparação parada de 1 s, corrida em linha
   reta, o herói voa por cima e cai atrás, ferida na perna, artéria que mata se não for estancada, esquiva que faz o javali passar
   direto, batida na árvore que o deixa tonto, fase na linha de estado, morte direta (gpMata). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 300) + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  let X = 0, Y = 0; for (let r = 6; r < 60 && !X; r++) for (let a = 0; a < 24 && !X; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 24 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 24 * 6.283) * r); let b = true; for (let k = -6; k <= 12 && b; k++) for (let j = -1; j <= 1; j++) if (!canStand(x + k, y + j, 0, 0.3) || WORLD.obj[(y + j) * MAP_W + x + k]) b = false; if (b) { X = x; Y = y; } }
  ok(X > 0, 'achou um campo limpo');
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.K;
  const limpa = () => { for (const i in S.monsters) delete S.monsters[i]; }, pe = () => Object.assign(p, { x: X, y: Y, z: 0, fl: 0, fb: -1, hp: p.maxHp, downed: null, knockUntil: 0, stunUntil: 0, flungUntil: 0, dodgeUntil: 0, gpArt: null, gpMorto: null, lastMv: getT() }), cura = () => { for (const k of BODY_PARTS) { p.body[k] = 100; p.bleed[k] = 0; } };
  const mk = d => { limpa(); pe(); cura(); env.length = 0; const i = spawnAt('boar', X + d, Y, { waitUntil: getT() + 1e9 }); const m = S.monsters[i]; m.hp = m.maxHp = 9000; return m; };
  const fase = m => (gpBits(m) >> 12) & 7;
  /* sem alvo, nada */
  let m = mk(6); passo(15); ok(!m.gp, 'javali sem alvo não investe');
  /* perto demais: mordida comum */
  m = mk(1.2); m.aggro = 'K'; passo(4); ok(!m.gp, 'a menos de 2,6 casas ele morde, não investe');
  /* a investida inteira */
  m = mk(6); m.aggro = 'K'; passo(1); ok(m.gp && m.gp.f === 1 && fase(m) === 1, 'com o alvo a 6 casas, começa a preparar (fase 1 na linha de estado)');
  { const x0 = m.x; passo(8); ok(m.gp && m.gp.f === 1 && m.x === x0 && !m.atk, 'a preparação dura 1 s e ele não sai do lugar'); ok(!env.some(q => q && (q.t === 'tele' || (q.t === 'anim' && q.reach))), 'nenhum aviso no chão nem fio de luz'); }
  { const ang = (gpBits(m) >> 15) & 15; ok(ang === 8, 'o ângulo vai na linha de estado (de frente para o herói: ' + ang + ')'); }
  passo(2); ok(m.gp && m.gp.f === 2, 'depois corre'); { let n = 0; while (m.gp && m.gp.f === 2 && n++ < 30) passo(1); }
  { const f = env.find(q => q && q.t === 'fling' && q.id === 'K'); ok(!!f && f.rag === 1 && f.h > 20, 'acertou: o herói é arremessado em ragdoll'); ok(m.gp && m.gp.f === 3, 'o javali ergue a cabeça (fase 3)'); ok(p.x > X + 2 && Math.abs(p.y - Y) < 0.6, 'o herói cai atrás do javali (' + (p.x - X).toFixed(1) + ' casas)'); ok(p.flungUntil > getT(), 'e não anda durante o voo');
    const h0 = p.hp; passo(Math.ceil(f.ms / 100) + 1); ok(p.hp < h0 && p.hp > 0, 'na queda leva o dano (' + (h0 - p.hp) + ' de ' + p.maxHp + ')'); ok(p.body.legL < 100 || p.body.legR < 100, 'a ferida é numa perna'); ok(p.knockUntil > getT(), 'e fica derrubado'); ok(env.some(q => q && q.t === 'knock' && q.id === 'K'), 'aviso de derrubada para a tela'); }
  passo(6); ok(!m.gp && m.gpNext > getT() + 4000, 'acabou: a próxima investida espera a recarga');
  /* esquiva no último instante */
  m = mk(6); m.aggro = 'K'; passo(11); p.dodgeUntil = getT() + 3000; { let n = 0; while (m.gp && m.gp.f === 2 && n++ < 40) passo(1); }
  ok(!env.some(q => q && q.t === 'fling') && m.x < X - 0.5, 'esquivou: o javali passa direto');
  /* bate na árvore e fica tonto */
  m = mk(6); m.aggro = 'K'; { const t = tileAt(X - 3, Y), o0 = WORLD.obj[t]; WORLD.obj[t] = O.TREE; passo(11); p.dodgeUntil = getT() + 3000; let n = 0; while (m.gp && m.gp.f === 2 && n++ < 40) passo(1);
    ok(m.gp && m.gp.f === 4 && m.stunUntil > getT() + 2000, 'bateu na árvore: tonto por mais de 2 s'); ok(m.hp < 9000, 'e se machuca'); ok(env.some(q => q && q.t === 'gpbate'), 'poeira e lascas na tela'); ok(fase(m) === 4, 'fase 4 na linha de estado');
    passo(30); ok(!m.gp, 'passado o tempo, volta ao normal'); WORLD.obj[t] = o0; }
  /* atordoado no meio da preparação: o golpe morre */
  m = mk(6); m.aggro = 'K'; passo(4); m.stunUntil = getT() + 800; passo(1); ok(!m.gp, 'atordoado na preparação, desiste');
  /* artéria */
  { const a0 = GOLPE.boar.arteria; GOLPE.boar.arteria = 1; m = mk(6); m.aggro = 'K'; passo(11); let n = 0; while (m.gp && m.gp.f === 2 && n++ < 30) passo(1); passo(12); GOLPE.boar.arteria = a0;
    ok(p.gpArt && p.bleed[p.gpArt] === 2 && p.body[p.gpArt] <= 10, 'artéria rompida: a perna sangra no máximo'); const pr = p.gpArt; p.bleed[pr] = 0; passo(2); ok(!p.gpArt, 'estancou: passa o perigo');
    p.gpArt = pr; p.bleed[pr] = 2; limpa(); p.hp = 1; goDown(p, null); env.length = 0; passo(2); ok(p.gpMorto && env.some(q => q && q.t === 'gpmorte' && q.id === 'K'), 'caiu sangrando da artéria: morre direto');
    const h1 = p.hp; damagePlayer(p, 50, null, 0); ok(p.hp === h1, 'morrendo, não leva mais dano'); passo(25); ok(!p.gpMorto && !p.downed && p.hp > 0 && Math.hypot(p.x - X, p.y - Y) > 20, 'depois renasce na cidade'); }
  /* morte direta de vida cheia */
  pe(); cura(); env.length = 0; ok(gpMata(p, null, 'teste') === true && p.hp === 0 && !p.downed, 'gpMata: mata de vida cheia sem passar pelo caído'); ok(gpMata(p, null, 'de novo') === false, 'não mata duas vezes'); passo(30); ok(p.hp > 0 && !p.gpMorto, 'e renasce');
})();`);
