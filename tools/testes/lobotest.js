/* Lobo-cinzento (v1.418, monstros entrega 2): derrubada em par (dois lobos, perna e braço, herói de costas, arrasto pelo pé) e mordida na garganta do caído. js/golpes.js (gpLobo) + js/bandos.js. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 400) + '\n'), error() { }, info() { }, debug() { } };
J.ctx.__hr = () => Number(process.hrtime.bigint()) / 1e6;
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  if (typeof SARQ !== 'undefined') SARQ.alcance = 0;   /* as sentinelas arqueiras não entram na conta */
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  /* campo aberto para as cenas */
  let X = 0, Y = 0, melhor = -1; for (let r = 6; r < 70; r++) for (let a = 0; a < 24; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 24 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 24 * 6.283) * r); if (inSafe(x, y) || !canStand(x, y, 0, 0.3)) continue; let n = 0, tot = 0, agua = 0; for (let j = -9; j <= 9; j++) for (let k = -9; k <= 9; k++) { if (k * k + j * j > 81) continue; tot++; const t = (y + j) * MAP_W + x + k; if (canStand(x + k, y + j, 0, 0.3) && !WORLD.obj[t]) n++; if (WORLD.ground[t] === T.WATER || WORLD.ground[t] === T.SHALLOW) agua++; } if (!agua && n / tot > melhor) { melhor = n / tot; X = x; Y = y; } }
  ok(X > 0 && melhor > 0.85, 'achou um campo aberto (' + Math.round(melhor * 100) + '% livre em 9 casas)');
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); hostOnClient('K2', { t: 'hello', name: 'K2', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.K, p2 = S.players.K2;
  const DIA = ESTATE_DAY_MS; let dia0 = Math.floor(gameNow() / DIA) + 1;
  const hora = (ph, est) => { let d = dia0; while (Math.floor(d / 7) % 4 !== est) d++; dia0 = d; simSet(d * DIA + ph * DIA, 1, false); };   /* ph 0,2 = dia; 0,5 = noite; est 0 primavera ... 3 inverno */
  const limpa = () => { for (const i in S.monsters) delete S.monsters[i]; S.bandos = {}; }, poe = (q, x, y) => Object.assign(q, { x, y, z: 0, fl: 0, fb: -1, hp: q.maxHp, downed: null, knockUntil: 0, stunUntil: 0, flungUntil: 0, dodgeUntil: 0, gpArt: null, gpMorto: null, dir: 0, tired: false, lastMv: getT() });
  const cura = q => { for (const k of BODY_PARTS) { q.body[k] = 100; q.bleed[k] = 0; } q.hp = q.maxHp; };
  const cena = (junto) => { limpa(); poe(p, X, Y); cura(p); poe(p2, junto ? X - 1.5 : X + 60, junto ? Y + 0.5 : Y + 60); cura(p2); env.length = 0; };
  const mk = (t, x, y, ex) => S.monsters[spawnAt(t, x, y, { waitUntil: getT() + 1e9, ...ex })];
  const alcateia = (n = 4) => { const L = []; for (let i = 0; i < n; i++) L.push(mk('wolf', X + 6 + (i ? 0.9 : 0) + (i > 2 ? 0.9 : 0), Y + [0, 0.9, -0.9, 0, 1.6][i])); return [bdCria('alcateia', L.map(m => m.id)), L]; };
  const dK = m => Math.hypot(m.x - p.x, m.y - p.y);
  const par = () => { cena(false); hora(0.2, 1); const a = mk('wolf', X + 2.2, Y + 0.8), b = mk('wolf', X - 2.2, Y + 0.9), c = mk('wolf', X + 5, Y), d2 = mk('wolf', X, Y - 5); const B = bdCria('alcateia', [c.id, a.id, b.id, d2.id]); for (const m of [a, b, c, d2]) { m.waitUntil = 0; m.aggro = p.id; } B.alvo = p.id; B.uivo = 0; B.proxF = getT() + 1e9; B.n = 4; return [a, b, B, c]; };
  /* ---- a derrubada completa ---- */
  { const [a, b, B] = par(); ok(gpParComeca(a, b, p, getT()) && a.gp.f === 1 && b.gp.f === 1 && a.gp.par === b.id, 'dois lobos combinam a derrubada');
    passo(2); ok(a.gp && a.gp.f === 2 && b.gp.f === 2, 'perto o bastante, os dois encolhem as patas ao mesmo tempo'); const fl = [a, b].map(m => (gpBits(m) >> 12) & 7); ok(fl[0] === 2 && fl[1] === 2, 'a fase vai na linha de estado (pose de bote)');
    const xa = a.x, ya = a.y, hp0 = p.hp; passo(6); ok(a.gp && a.gp.f === 2 && Math.hypot(a.x - xa, a.y - ya) < 0.05 && p.hp === hp0, 'a preparação dura 0,9 s, parados e sem dano');
    passo(3); ok(a.gp && a.gp.f === 3, 'o bote'); passo(5);
    ok(a.gp && a.gp.f === 4 && b.gp && b.gp.f === 4, 'os dois acertaram: dentes cravados (' + (a.gp ? a.gp.f : '-') + ', ' + (b.gp ? b.gp.f : '-') + ')'); ok(p.hp < hp0 && getT() < p.knockUntil && !p.downed, 'o herói leva as duas mordidas e cai de costas, vivo (' + hp0 + ' -> ' + p.hp + ')');
    ok(BODY_PARTS.some(k => /^leg/.test(k) && p.body[k] < 100) && BODY_PARTS.some(k => /^arm/.test(k) && p.body[k] < 100), 'uma perna e um braço feridos'); ok(env.some(m => m && m.t === 'knock' && m.id === p.id && m.ms > 3000), 'os clientes recebem a queda longa');
    passo(12); ok(a.gp && a.gp.f === 5 && a.dragging === p.id && p.dragBy === 'w:' + a.id && !b.gp, 'depois de 1,1 s o segundo larga e o primeiro arrasta pelo pé'); const x0 = p.x, y0 = p.y; passo(15); const andou = Math.hypot(p.x - x0, p.y - y0);
    ok(andou > 1.2 && getT() < p.knockUntil, 'arrastado ' + andou.toFixed(1) + ' casas em 1,5 s, ainda no chão'); passo(14); ok(!a.gp && !a.dragging && !p.dragBy, 'o arrasto acaba sozinho em 2,6 s'); passo(8); ok(getT() >= p.knockUntil, 'e o herói se levanta'); }
  /* ---- esquiva ---- */
  { const [a, b] = par(); gpParComeca(a, b, p, getT()); passo(11); const hp0 = p.hp; p.dodgeUntil = getT() + 700; passo(6); ok(!a.gp && !b.gp && p.hp === hp0 && getT() >= (p.knockUntil || 0), 'esquivou no instante do bote: os dois erram'); }
  /* ---- só um acerta ---- */
  { const [a, b] = par(); gpParComeca(a, b, p, getT()); passo(11); b.stunUntil = getT() + 2000; passo(6); ok(!a.gp && !b.gp && getT() >= (p.knockUntil || 0), 'um dos dois atordoado antes do bote: não há derrubada'); }
  /* ---- aliado solta ---- */
  { const [a, b] = par(); gpParComeca(a, b, p, getT()); passo(16); ok(a.gp && a.gp.f === 4, 'derrubado de novo'); a.hp -= 5; passo(2); ok(!a.gp && !b.gp && p.knockUntil - getT() <= 500, 'ferir o lobo que segura a perna solta o herói'); }
  { const [a, b] = par(); gpParComeca(a, b, p, getT()); passo(30); ok(a.gp && a.gp.f === 5, 'arrastando'); a.hp -= 5; passo(2); ok(!a.gp && !a.dragging && !p.dragBy && p.knockUntil - getT() <= 500, 'ferir o lobo que arrasta também solta'); }
  /* ---- montado não é derrubado em par ---- */
  { const [a, b] = par(); p.cav = 'x'; ok(!gpParComeca(a, b, p, getT()) && !a.gp, 'montado: a alcateia não tenta a derrubada'); p.cav = null; }
  /* ---- a alcateia decide sozinha ---- */
  { cena(false); hora(0.2, 1); const [B, Ls] = alcateia(5); for (const m of Ls) m.waitUntil = 0; const ch = GOLPE.wolf.chance; GOLPE.wolf.chance = 1; let viu = 0, caiu = 0; for (let i = 0; i < 600 && !caiu; i++) { passo(1); if (p.hp < p.maxHp * 0.5) p.hp = p.maxHp; if (Ls.some(m => m.gp && m.gp.f === 2)) viu = 1; if (Ls.some(m => m.gp && m.gp.f === 4)) caiu = 1; } GOLPE.wolf.chance = ch;
    ok(viu, 'no cerco, dois lobos das costas preparam a derrubada por conta própria'); ok(caiu, 'e derrubam o herói parado'); ok(B.derrT > getT(), 'a alcateia espera de 15 a 22 s para tentar de novo'); }
  /* ---- garganta ---- */
  { const [a, b, B, c] = par(); B.proxF = getT() + 1e9; a.x = p.x + 0.9; a.y = p.y; goDown(p, a); ok(p.downed, 'herói caído de vez'); const passo0 = passo; /* v1.418: o arrasto do caído é sorteado (50% por mordida) e, com ele, a alcateia não chega à garganta; esta cena mede só a garganta, então o arrasto é desfeito a cada passo (antes dependia da semente do sorteio) */ const passoG = n => { for (let i = 0; i < n; i++) { passo0(1); for (const m of [a, b, c]) if (m.dragging) { m.dragging = null; if (p.dragBy === 'w:' + m.id) { p.dragBy = null; p.dragMode = null; } } } }; passoG(20); ok(![a, b, c].some(m => m.gp && m.gp.f === 6), 'nos primeiros 4 s ninguém vai à garganta'); let q = null; for (let i = 0; i < 60 && !q; i++) { passoG(1); q = Object.values(S.monsters).find(m => m.gp && m.gp.f === 6) || null; }
    ok(q && p.gpGarg === q.id, 'depois disso um lobo para em cima dele'); if (q) { passoG(8); ok(q.gp && q.gp.f === 6 && !p.gpMorto, 'a preparação é de 1,6 s'); q.hp -= 3; passoG(2); ok(!q.gp && !p.gpMorto && p.downed, 'um aliado ferindo o lobo interrompe'); }
    q = null; for (let i = 0; i < 120 && !p.gpMorto; i++) passoG(1); ok(p.gpMorto, 'sem ajuda, a mordida na garganta mata'); passoG(40); ok(!p.gpMorto && !p.downed && p.hp > 0, 'e o herói renasce'); }
  /* ---- garganta com outro lobo arrastando: um do anel vai até o caído ---- */
  { const [a, b, B, c] = par(); a.x = p.x + 0.9; a.y = p.y; goDown(p, a); a.dragging = p.id; a.dragUntil = getT() + 60000; p.dragBy = 'w:' + a.id; p.dragMode = 'foot'; b.x = p.x - 4; b.y = p.y + 3; c.x = p.x + 5; c.y = p.y - 3;
    let q = null; for (let i = 0; i < 140 && !q; i++) { passo(1); q = Object.values(S.monsters).find(m => m.gp && m.gp.f === 6) || null; } ok(q && q !== a, 'com um lobo arrastando o caído, outro sai do anel e vai à garganta'); for (let i = 0; i < 60 && !p.gpMorto; i++) passo(1); ok(p.gpMorto, 'e mata'); passo(40); }
  /* ---- saque: presa e pele do alfa ---- */
  { cena(false); const pega = alfa => { const c = {}; for (let i = 0; i < 200; i++) { const m = mk('wolf', X + 30, Y); if (alfa) m.alfa = 1; killMonster(m, p, 0); for (const k of S.corpses[m.id].items) c[k] = (c[k] || 0) + 1; delete S.corpses[m.id]; } return c; }; const a = pega(1), n = pega(0);
    ok(a.pele_alfa === 200 && !a.pelt, 'o alfa deixa sempre a pele dele, no lugar da comum'); ok(!n.pele_alfa && n.pelt > 170 && n.presa_lobo > 50 && n.presa_lobo < 110, 'os outros deixam a pele comum e, às vezes, uma presa (' + n.pelt + ', ' + n.presa_lobo + ' em 200)'); ok(LOOT.presa_lobo.price === 14 && LOOT.pele_alfa.price === 70, 'preços aprovados'); }
})();`);
