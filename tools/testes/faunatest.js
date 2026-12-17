/* Fauna viva (v1.313.0): coelho e urso novos; cervo foge de gente (agachado chega mais perto); à noite a manada dorme
   deitada junta; com sede vão beber na água; lobo com fome caça coelho de verdade e fica comendo; urso ataca quem
   chega colado; o bit de rotina vai na linha do monstro. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  try {
  ok(MON.rabbit && MON.bear && MON.rabbit.beh === 'flee' && MON.bear.beh === 'retal', 'coelho e urso existem');
  ok(ZONES.some(z => z.mons.includes('rabbit')) && ZONES.some(z => z.mons.includes('bear')), 'coelho e urso nascem nas zonas');
  ok(['pele_coelho', 'carne_coelho', 'pele_urso', 'garra_urso', 'carne_urso'].every(k => LOOT[k]), 'itens novos existem');
  ok(FOOD.carne_coelho > 0 && FOOD.carne_urso > 0 && TRADE.innkeeper.buys.includes('carne_urso'), 'carnes novas são comida e o taverneiro compra');
  /* lugar de teste: chão livre com água perto, numa zona de bichos */
  let P0 = null;
  for (let y = 20; y < MAP_H - 20 && !P0; y += 3) for (let x = 20; x < MAP_W - 20 && !P0; x += 3) { const z = zoneAt(x, y); if (![1, 2, 8, 9, 11].includes(z) || !canStand(x, y, 0, 0.3) || bldAt(x, y) >= 0) continue; let livre = true; for (let a = -6; a <= 6 && livre; a++) for (let c = -6; c <= 6; c++) if (!canStand(x + a, y + c, 0, 0.3)) { livre = false; break; } if (!livre) continue; let ag = false; for (let a = -12; a <= 12 && !ag; a++) for (let c = -12; c <= 12; c++) { const g = WORLD.ground[(y + c) * MAP_W + x + a]; if (g === T.WATER || g === T.SHALLOW) { ag = true; break; } } if (ag) P0 = [x, y]; }
  ok(!!P0, 'achou um campo com água perto (' + P0 + ')');
  const [x0, y0] = P0; S.monsters = {};
  hostOnClient('fa', { t: 'hello', name: 'fa', cls: 'archer', lvl: 10, skin: '', ver: VERSION }); const p = S.players.fa; Object.assign(p, { x: x0 + 30, y: y0, z: 0, fl: 0, cst: 400, food: 100 });
  const PL = () => Object.values(S.players); let now = 1e9; const roda = (ms, f) => { for (let t = 0; t < ms; t += 100) { now += 100; for (const m of Object.values(S.monsters)) monsterThink(m, PL(), now, 0.1); if (f && f()) return true; } return false; };
  fnaFase = () => 'dia';
  /* medo */
  const dId = spawnAt('deer', x0, y0, {}), dr = S.monsters[dId]; dr.fna = { st: 'anda', sede: now + 1e9, fome: 0 };
  p.x = x0 + 4; p.y = y0; p.crouch = true; roda(300); ok(!(dr.flee && dr.flee.until > now), 'agachado a 4 casas o cervo não percebe');
  p.crouch = false; roda(200); ok(dr.flee && dr.flee.until > now && dr.flee.from === p.id, 'em pé a 4 casas o cervo foge');
  roda(2000); ok(dist(dr.x, dr.y, p.x, p.y) > 5, 'o cervo correu para longe (' + dist(dr.x, dr.y, p.x, p.y).toFixed(1) + ')');
  /* pastar */
  p.x = x0 + 30; dr.flee = null; dr.x = x0; dr.y = y0; let pastou = roda(20000, () => dr.ac === 1); ok(pastou, 'parado entre um passeio e outro o cervo pasta (cabeça baixa)');
  /* sede */
  dr.fna = { st: 'anda', sede: 0, fome: 0 }; const A = fnaAgua(dr); ok(!!A, 'o cervo sabe onde fica a água');
  const bebeu = roda(30000, () => dr.fna && dr.fna.st === 'bebe' && dr.ac === 1); ok(bebeu, 'com sede vai até a água e bebe (' + dist(dr.x, dr.y, A[0], A[1]).toFixed(1) + ' da beira)');
  /* noite: manada junta e deitada */
  const d2 = S.monsters[spawnAt('deer', x0 + 3, y0 + 2, {})]; dr.x = x0 - 2; dr.y = y0; dr.homeX = x0 - 2; dr.homeY = y0; dr.fna = null; d2.fna = null;
  fnaFase = () => 'noite'; const dormiu = roda(30000, () => dr.ac === 2 && d2.ac === 2); ok(dormiu, 'à noite os dois cervos deitam para dormir');
  ok(dist(dr.x, dr.y, d2.x, d2.y) < 3.5, 'dormem juntos, em bando (' + dist(dr.x, dr.y, d2.x, d2.y).toFixed(1) + ')');
  p.x = dr.x + 3; p.y = dr.y; roda(200); ok(dr.flee && dr.flee.until > now, 'quem chega perto acorda a manada');
  /* caçada */
  fnaFase = () => 'dia'; S.monsters = {}; p.x = x0 + 30; p.y = y0;
  const w = S.monsters[spawnAt('wolf', x0, y0, {})], rb = S.monsters[spawnAt('rabbit', x0 + 6, y0, {})]; w.fna = { st: 'anda', sede: 1e15, fome: 0 }; rb.fna = { st: 'anda', sede: 1e15, fome: 0 };
  roda(300); ok(w.fna.st === 'caca' && w.fna.alvo === rb.id, 'o lobo com fome escolhe o coelho');
  ok(rb.flee && rb.flee.x != null, 'o coelho foge do lobo');
  const pegou = roda(25000, () => !S.monsters[rb.id]); ok(pegou, 'o lobo alcança e mata o coelho');
  const co = S.corpses && S.corpses[rb.id]; ok(co && co.type === 'rabbit' && co.presa === 'wolf', 'o corpo do coelho fica no chão para esfolar');
  ok(w.fna.st === 'come', 'o lobo fica comendo a carcaça'); roda(300); ok(w.ac === 1, 'comendo de cabeça baixa');
  roda(12000); ok(w.fna.st === 'anda', 'depois de comer volta a andar');
  /* lobos dormem no pino do dia */
  fnaFase = () => 'pino'; w.fna.fome = now + 1e9; const wd = roda(45000, () => w.ac === 2); ok(wd, 'no meio do dia o lobo dorme (' + w.fna.st + ' ' + dist(w.x, w.y, w.homeX, w.homeY).toFixed(1) + ')');
  /* urso */
  fnaFase = () => 'dia'; S.monsters = {}; const u = S.monsters[spawnAt('bear', x0, y0, {})]; u.fna = { st: 'anda', sede: 1e15, fome: now + 1e9 };
  p.x = x0 + 5; p.y = y0; roda(300); ok(!u.aggro, 'o urso deixa em paz quem está a 5 casas');
  p.x = x0 + 1.8; roda(200); ok(u.aggro === p.id, 'o urso ataca quem chega colado');
  /* bit de rotina na linha do monstro */
  ok(/\\(m\\.ac \\|\\| 0\\) << 10/.test(String((Nae.G.hostTick && Nae.G.hostTick.base) || hostTick)), 'a rotina (pastar/deitar) vai para os clientes');
  delete S.players.fa;
  } catch (er) { ok(false, 'erro: ' + (er && er.stack || er)); }
  console.log(out.join('\\n'));
})();`);
