/* Arqueiros da Muralha (v1.349.0): um por torre, atiram só para fora e até 15 casas, não ferem gente, o bicho cai com corpo
   e sem experiência; monstro que morre sangrando de flecha sem atirador também deixa corpo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } near = (x, y, m) => { env.push(m); };
  initNpcs(); estateLoad(); const L = sarqPos(); let torres = 0; for (let i = 0; i < MAP_W * MAP_H; i++) if (WORLD.obj[i] === O.TOWER && WORLD.tvar[i] >= 6 && WORLD.tvar[i] <= 8) torres++;
  ok(L.length === torres && L.every(a => WORLD.obj[a.y * MAP_W + a.x] === O.WALL), 'um arqueiro por torre, em cima do muro (' + L.length + ' de ' + torres + ')');
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 30; k++) passo();
  hostOnClient('P', { t: 'hello', name: 'Vigia', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.P, A = L.find(a => a.lado === 'E'); Object.assign(p, { x: A.x - 6, y: A.y, fl: 0, z: 0 });
  for (const id in S.monsters) delete S.monsters[id]; const xp0 = p.xp, hp0 = p.hp, mk = (t, x, y) => spawnAt(t, x, y, { waitUntil: getT() + 1e9 });
  const b = mk('bandit', A.x + 8, A.y + 1), w = mk('wolf', A.x + 11, A.y - 2), longe = mk('bandit', A.x + 25, A.y), dentro = mk('bandit', A.x - 3, A.y + 2); let tiros = 0, mortes = new Set();
  for (let k = 0; k < 900; k++) { env.length = 0; passo(); for (const m of env) { if (m.t === 'sarq') tiros++; if (m.t === 'mdie') mortes.add(m.id); } }
  ok(tiros > 5, 'atiraram (' + tiros + ' tiros em 90 s)'); ok(!S.monsters[b] && !S.monsters[w], 'o bandido e o lobo perto do muro caíram');
  ok(mortes.has(b) && mortes.has(w) && S.corpses[b] && S.corpses[w], 'a tela é avisada e o corpo fica no chão');
  ok(S.monsters[longe] && S.monsters[longe].hp === MON.bandit.hp, 'quem está a 25 casas não é alvo'); ok(S.monsters[dentro] && S.monsters[dentro].hp === MON.bandit.hp, 'quem está dentro da cidade não é alvo');
  ok(p.hp >= hp0 && p.xp === xp0, 'o jogador não se fere nem ganha experiência');
  const h1 = p.hp; arrowHit({ sa: 1, by: 'SA0', pow: 0.9, x: p.x, y: p.y }, null, p, 'p', 'torso', 1, 0, 0, 0); ok(p.hp === h1, 'a flecha do muro não fere jogador no caminho');
  const s = mk('bandit', 300, 300); Object.assign(S.monsters[s], { hp: 1, arrows: 2, arrowBy: 'SAIU' }); env.length = 0; for (let k = 0; k < 15; k++) passo(); ok(!S.monsters[s] && S.corpses[s], 'sangrou de flecha de quem já saiu do jogo: cai com corpo');
})()`);
