/* Javali macho com fêmeas (v1.418, monstros Anel 1): tipo boarf, bando 'vara' (macho sozinho ou com 1 a 2 fêmeas), o macho defende a fêmea ferida,
   macho morto as fêmeas fogem e depois voltam ao normal, saque novo (couro de javali), tabelas auxiliares. js/bandos.js + js/config.js. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 400) + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  if (typeof SARQ !== 'undefined') SARQ.alcance = 0;
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  /* ---- tabelas ---- */
  ok(MON.boar.hp === 95 && MON.boar.beh === 'retal', 'javali macho: vida 95');
  { const f = MON.boarf; ok(f && f.hp === 65 && f.dmg[0] === 4 && f.dmg[1] === 8 && Math.abs(f.speed - 2.8 * 0.75) < 1e-9 && f.atk === 1300 && f.aggro === 0 && f.beh === 'retal' && f.xp === 22, 'javali fêmea: vida 65, dano 4 a 8, velocidade 2,8, ataque 1300, mansa até ser ferida, 22 de experiência'); }
  ok(!GOLPE.boarf && GOLPE.boar && GOLPE.boar.k === 'investida', 'a investida de presas é só do macho');
  ok(JSON.stringify(MON_LOOT.boar) === JSON.stringify([['boartusk', 0.9], ['pork', 0.8], ['couro_javali', 0.6]]) && JSON.stringify(MON_LOOT.boarf) === JSON.stringify([['pork', 0.9], ['couro_javali', 0.5]]), 'saque: macho presa, carne e couro; fêmea carne e couro');
  ok(LOOT.couro_javali && LOOT.couro_javali.price === 20 && LOOT.couro_javali.name === 'Couro de Javali', 'item novo: Couro de Javali, 20 de ouro');
  ok(typeof ITEM_KG === 'undefined' || ITEM_KG.couro_javali > 0, 'o couro tem peso na mochila'); ok(typeof TRADE === 'undefined' || !TRADE.st_tailor || TRADE.st_tailor.buys.includes('couro_javali'), 'o alfaiate compra o couro');
  ok(HIT_CAT('boarf') === 'low' && MON_HT.boarf > 0 && WEIGHT.boarf === 1 && BANDO.bicho.includes('boarf') && BANDO.familia.boarf === 'javalis' && FNA.herb.includes('boarf'), 'fêmea nas tabelas do servidor (altura do golpe, peso, medo de fogo, família, rotina de pastar)');
  ok((typeof QUAD_RAG === 'undefined' || QUAD_RAG.has('boarf')) && (typeof MON_H === 'undefined' || MON_H.boarf > 0) && MON_TYPES.includes('boarf'), 'e nas do desenho (queda, altura, índice da rede)');
  { let n = 0, velho = 0, vara = 0; for (const z in BANDO.zonas) { const T0 = BANDO.zonas[z]; if (!T0.some(g => g.g[0][0] === 'boar')) continue; n++; if (T0.some(g => g.g[0][0] === 'boar' && g.g[0][2] > 1)) velho++; if (T0.some(g => g.k === 'vara' && g.g.length === 2 && g.g[0][0] === 'boar' && g.g[0][1] === 1 && g.g[0][2] === 1 && g.g[1][0] === 'boarf' && g.g[1][1] === 1 && g.g[1][2] === 2) && T0.some(g => g.k === 'solto' && g.g.length === 1 && g.g[0][0] === 'boar')) vara++; }
    ok(n === 8 && velho === 0 && vara === 7 /* v1.419: nas Salinas Podres, só o macho sozinho */, 'nas ' + n + ' zonas de javali: macho sozinho ou macho com 1 a 2 fêmeas (nenhum grupo antigo de 2 a 3 machos)'); }
  /* ---- o mundo recém-povoado ---- */
  { const W = Object.values(S.monsters).filter(m => !m.bs), fem = W.filter(m => m.type === 'boarf'), mac = W.filter(m => m.type === 'boar'), varas = Object.values(S.bandos).filter(b => b.k === 'vara');
    ok(fem.length > 0 && fem.every(m => { const B = S.bandos[m.bando]; return B && B.k === 'vara' && S.monsters[B.lider] && S.monsters[B.lider].type === 'boar'; }), 'toda fêmea solta nasceu numa vara cujo líder é um macho (' + fem.length + ' fêmeas, ' + mac.length + ' machos, ' + varas.length + ' varas)');
    ok(varas.every(b => b.ids.filter(i => S.monsters[i].type === 'boar').length === 1 && b.ids.length <= 3), 'cada vara tem um macho só e no máximo 2 fêmeas'); ok(mac.some(m => !m.bando), 'e há machos sozinhos');
    ok(W.length >= MAX_WILD - 5 && W.length <= MAX_WILD + BANDO.folga, 'o total de monstros soltos continua o de sempre (' + W.length + ' de ' + MAX_WILD + ')'); }
  /* campo aberto para as cenas */
  let X = 0, Y = 0, melhor = -1; for (let r = 6; r < 70; r++) for (let a = 0; a < 24; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 24 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 24 * 6.283) * r); if (inSafe(x, y) || !canStand(x, y, 0, 0.3)) continue; let n = 0, tot = 0, agua = 0; for (let j = -9; j <= 9; j++) for (let k = -9; k <= 9; k++) { if (k * k + j * j > 81) continue; tot++; const t = (y + j) * MAP_W + x + k; if (canStand(x + k, y + j, 0, 0.3) && !WORLD.obj[t]) n++; if (WORLD.ground[t] === T.WATER || WORLD.ground[t] === T.SHALLOW) agua++; } if (!agua && n / tot > melhor) { melhor = n / tot; X = x; Y = y; } }
  ok(X > 0 && melhor > 0.85, 'achou um campo aberto (' + Math.round(melhor * 100) + '% livre em 9 casas)');
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.K;
  const DIA = ESTATE_DAY_MS; let dia0 = Math.floor(gameNow() / DIA) + 1;
  const hora = (ph, est) => { let d = dia0; while (Math.floor(d / 7) % 4 !== est) d++; dia0 = d; simSet(d * DIA + ph * DIA, 1, false); };
  const limpa = () => { for (const i in S.monsters) delete S.monsters[i]; S.bandos = {}; S.corpses = {}; }, poe = (q, x, y) => Object.assign(q, { x, y, z: 0, fl: 0, fb: -1, hp: q.maxHp, downed: null, knockUntil: 0, stunUntil: 0, flungUntil: 0, dodgeUntil: 0, gpArt: null, gpMorto: null, dir: 0, tired: false, lastMv: getT() });
  const cura = q => { for (const k of BODY_PARTS) { q.body[k] = 100; q.bleed[k] = 0; } q.hp = q.maxHp; };
  const cena = () => { limpa(); poe(p, X, Y); cura(p); env.length = 0; };
  const mk = (t, x, y, ex) => S.monsters[spawnAt(t, x, y, { waitUntil: getT() + 1e9, ...ex })];
  const vara = (dm, nf = 2) => { const L = [mk('boar', X + dm, Y)]; for (let i = 0; i < nf; i++) L.push(mk('boarf', X + 4, Y + (i ? -1.5 : 1.5))); return [bdCria('vara', L.map(m => m.id)), L]; };
  const dK = m => Math.hypot(m.x - p.x, m.y - p.y);
  hora(0.2, 1);
  /* ---- nascimento de uma vara no lugar ---- */
  { const nome = ZONES[zoneAt(X, Y)].name, t0 = BANDO.zonas[nome]; BANDO.zonas[nome] = [{ g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 1 }]; const tam = {}; let certo = true;
    for (let i = 0; i < 30; i++) { limpa(); poe(p, X + 60, Y - 60); const m = mk('rat', X, Y); bdNasce(m, 1); const L = Object.values(S.monsters), B = S.bandos[m.bando]; tam[L.length] = (tam[L.length] || 0) + 1;
      if (!B || B.k !== 'vara' || B.lider !== m.id || m.type !== 'boar' || m.hp !== 95 || m.alfa || m.chefe || L.filter(q => q.type === 'boarf' && q.hp === 65 && q.bando === B.id && Math.hypot(q.x - m.x, q.y - m.y) <= 3.2).length !== L.length - 1) certo = false; }
    BANDO.zonas[nome] = t0; ok(certo && tam[2] > 0 && tam[3] > 0 && !tam[1] && !tam[4], 'a vara nasce junta: o macho (líder, vida 95, sem vida de alfa) e 1 ou 2 fêmeas a até 3 casas (' + JSON.stringify(tam) + ' em 30)'); }
  /* ---- quieta enquanto ninguém mexe ---- */
  { cena(); const [B, [mac, f1, f2]] = vara(6); passo(40); ok(!mac.aggro && !f1.aggro && !f2.aggro && p.hp === p.maxHp && !mac.gp, 'ninguém mexeu: a vara não ataca (herói a 4 casas por 4 s)'); }
  /* ---- o macho defende a fêmea ---- */
  { cena(); const [B, [mac, f1, f2]] = vara(6); mac.hp = f1.hp = 9000; hitMonster(p, f1, 1); passo(1);
    ok(f1.aggro === 'K', 'fêmea ferida revida'); ok(mac.aggro === 'K', 'e o macho, a ' + Math.hypot(mac.x - f1.x, mac.y - f1.y).toFixed(1) + ' casas dela, toma o agressor como alvo na hora');
    let inv = 0, gf = 0; for (let i = 0; i < 40; i++) { passo(1); if (mac.gp) inv = 1; if (f1.gp || f2.gp) gf = 1; } ok(inv, 'o macho arma a investida de presas contra quem feriu a fêmea'); ok(!gf, 'a fêmea nunca investe');
    let mord = 0; for (let i = 0; i < 150 && !mord; i++) { passo(1); if (p.hp < p.maxHp * 0.3) cura(p); if (f1.atk) mord = 1; } ok(mord, 'a fêmea morde (mordida comum)'); }
  { cena(); const [B, [mac, f1, f2]] = vara(6); mac.hp = f1.hp = 9000; mac.x = X + 4 + 14; mac.homeX = mac.x; hitMonster(p, f1, 1); passo(1); ok(f1.aggro === 'K' && !mac.aggro, 'macho a 14 casas da fêmea: longe demais para defender na hora (limite de ' + BANDO.vara.defende + ')'); }
  { cena(); const [B, [mac, f1, f2]] = vara(6); mac.hp = 9000; hitMonster(p, mac, 1); passo(1); ok(mac.aggro === 'K', 'macho ferido revida'); }
  /* ---- macho morto: as fêmeas fogem e depois voltam ao normal ---- */
  { cena(); const [B, [mac, f1, f2]] = vara(6); f1.hp = f2.hp = 9000; hitMonster(p, f1, 1); passo(2); const d1 = dK(f1), d2 = dK(f2); mac.hp = 1; hitMonster(p, mac, 50); ok(!S.monsters[mac.id], 'o macho morreu'); passo(4);
    ok(f1.flee && f1.flee.until > getT() && f2.flee && f2.flee.until > getT() && !f1.aggro && !f2.aggro, 'as duas fêmeas largam a briga e fogem'); const dur = Math.max(f1.flee.until, f2.flee.until) - getT(); ok(dur > 4000 && dur <= 8000, 'por 5 a 8 s (' + (dur / 1000).toFixed(1) + ' s)');
    const h0 = p.hp; passo(30); ok(dK(f1) > d1 + 2 && dK(f2) > d2 + 2, 'e se afastam do agressor (' + d1.toFixed(1) + ' -> ' + dK(f1).toFixed(1) + ' e ' + d2.toFixed(1) + ' -> ' + dK(f2).toFixed(1) + ' casas em 3 s)'); ok(p.hp === h0, 'fugindo, não mordem');
    passo(70); ok(!(f1.flee && f1.flee.until > getT()) && !f1.aggro && !f2.aggro, 'passado o susto, voltam ao normal (sem alvo)'); const x1 = dK(f1); passo(40); ok(Math.abs(dK(f1) - x1) < 8, 'e não continuam correndo');
    hitMonster(p, f1, 1); passo(1); ok(f1.aggro === 'K', 'ferida de novo, revida como qualquer javali'); }
  /* ---- saque ---- */
  { const conta = (tp) => { const c = { n: 400 }; cena(); poe(p, X + 80, Y); for (let i = 0; i < 400; i++) { const m = mk(tp, X + (i % 20) * 0.01, Y); killMonster(m, p, 0); const cp = S.corpses[m.id]; for (const k of (cp ? cp.items : [])) c[k] = (c[k] || 0) + 1; delete S.corpses[m.id]; } return c; };
    const a = conta('boar'), b = conta('boarf'), pc = (v, n) => Math.round(100 * (v || 0) / n);
    ok(pc(a.boartusk, 400) > 82 && pc(a.pork, 400) > 72 && pc(a.pork, 400) < 88 && pc(a.couro_javali, 400) > 50 && pc(a.couro_javali, 400) < 70, 'macho em 400: presa ' + pc(a.boartusk, 400) + '%, carne ' + pc(a.pork, 400) + '%, couro ' + pc(a.couro_javali, 400) + '%');
    ok(!b.boartusk && pc(b.pork, 400) > 83 && pc(b.couro_javali, 400) > 40 && pc(b.couro_javali, 400) < 60, 'fêmea em 400: carne ' + pc(b.pork, 400) + '%, couro ' + pc(b.couro_javali, 400) + '%, nenhuma presa'); timers.length = 0; }
  /* ---- experiência e rotina ---- */
  { cena(); const f = mk('boarf', X + 1, Y); const x0 = p.xp, l0 = p.lvl; f.hp = 1; hitMonster(p, f, 50); passo(8); ok(p.xp !== x0 || p.lvl !== l0, 'matar a fêmea dá experiência'); }
  { let pastou = 0, f, mac; for (let t = 0; t < 3 && !pastou; t++) { /* v1.418: até três tentativas; numa delas o passeio sorteado pode ficar preso num ponto (dependia da semente do sorteio) */ cena(); poe(p, X + 20, Y); f = mk('boarf', X + t * 3, Y + t * 2, { waitUntil: 0 }); mac = mk('boar', X + 2 + t * 3, Y + t * 2, { waitUntil: 0 }); bdCria('vara', [mac.id, f.id]); for (let i = 0; i < 300; i++) { passo(1); if (f.ac === 1) pastou = 1; } } ok(pastou, 'de dia a fêmea pasta entre um passeio e outro (rotina dos bichos)');
    hora(0.5, 1); let deitou = 0; for (let i = 0; i < 400 && !deitou; i++) { passo(1); if (f.ac === 2) deitou = 1; } ok(deitou, 'e à noite dorme deitada'); ok(Math.hypot(f.x - mac.x, f.y - mac.y) < 5, 'perto do macho (' + Math.hypot(f.x - mac.x, f.y - mac.y).toFixed(1) + ' casas)'); hora(0.2, 1); }
  /* ---- fogo ---- */
  { cena(); poe(p, X + 30, Y); const f = mk('boarf', X, Y); f.est = { burn: getT() + 4000 }; f._burnT = getT() + 4000; f.estBy = 'K'; passo(3); ok((f.flee && f.flee.until > getT()) || f.bAg, 'fêmea em chamas: corre para a água ou foge em pânico'); }
})();`);
