/* Trasgo (v1.418, monstros Anel 1): nasce só à noite e raro, proteção de novato, aproximação pelas costas e furto (com as exclusões), evitar
   virando, afastando ou esquivando, fuga para o bando mais perto, matar e recuperar item + gorro, desistência e devolução ao amanhecer (o item
   nunca se perde), tornozelo, mordida na mão com a arma no chão, grãos, sumiço ao amanhecer. js/trasgo.js + js/config.js. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 400) + '\n'), error() { }, info() { }, debug() { } };
if (J.loadErr.length) process.stdout.write('FAIL carga ' + J.loadErr.join(' | ') + '\n');
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = [], ditos = []; Net.toOne = (id, m) => { env.push(m); if (m && m.t === 'err') ditos.push(id + ': ' + m.text); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1, cada) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } if (cada) cada(q); hostTick(); } };
  if (typeof SARQ !== 'undefined') SARQ.alcance = 0;
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  const TG = TRASGO, d0 = MON.trasgo;
  /* ---- tabelas ---- */
  { ok(d0 && d0.name === 'Trasgo' && d0.hp === 45 && d0.dmg[0] === 3 && d0.dmg[1] === 3 && d0.dmg[0] * MON_DMG_K === 12 && Math.abs(d0.speed / 0.75 - 3.4) < 1e-9 && d0.aggro === 0 && d0.ve === 8 && TG.ve === 8, 'Trasgo: vida 45, mordida 3 (x4 = 12), velocidade 3,4, percebe a 8 casas, não escolhe alvo pelo ciclo comum');
    ok(JSON.stringify(MON_LOOT.trasgo) === '[["gorro_trasgo",1]]' && LOOT.gorro_trasgo && LOOT.gorro_trasgo.price === 45 && /[Gg]orro/.test(LOOT.gorro_trasgo.name) && ITEM_KG.gorro_trasgo > 0 && d0.gold[0] === 0 && d0.gold[1] === 0, 'saque: gorro vermelho sempre (45 de ouro, com peso), sem ouro');
    ok(WEIGHT.trasgo === 1 && WEIGHT_C.trasgo === 1 && MON_HT.trasgo > 0.8 && MON_HT.trasgo < 1.3 && MON_H.trasgo > 40 && MON_H.trasgo < 70 && HIT_CAT('trasgo') === 'low' && PAINT_AS.trasgo && MON_TYPES.includes('trasgo') && GOLPE.trasgo && GP_POSE_T.trasgo && Object.keys(GP_POSE_T.trasgo).length === 7 && !MON_LOOK.trasgo, 'está nas tabelas auxiliares (peso, alturas, zona de acerto, poses das 7 fases); modelo próprio, fora do molde humanoide');
    let z = 0; for (const k in BANDO.zonas) for (const g of BANDO.zonas[k]) if (g.g.some(a => a[0] === 'trasgo')) z++; ok(z === 0 && !ZONES.some(q => q.mons.includes('trasgo')), 'não entra no sorteio comum das zonas (só o gerador da noite)');
    const vf = d0.speed * TG.fuga.vel; ok(vf > PLAYER_SPEED && vf < PLAYER_SPEED * RUN_MUL, 'fugindo com o item (' + vf.toFixed(2) + ' casas/s) é mais rápido que o herói andando (' + PLAYER_SPEED + ') e mais lento que correndo (' + (PLAYER_SPEED * RUN_MUL).toFixed(2) + ')');
    ok(TG.furto.prep === 800 && TG.torn.prep === 500 && TG.torn.cai === 1200 && TG.torn.cd[0] === 6000 && TG.torn.cd[1] === 8000 && TG.mord.cd[0] === 6000 && TG.mord.cd[1] === 8000 && TG.grao.conta === 6000 && TG.grao.dura === 30000 && TG.grao.ve === 3 && TG.fuga.bando === 40 && TG.fuga.para === 6 && TG.fuga.desiste === 25 && TG.fuga.desisteMs === 20000 && TG.nasce.total === 3 && TG.nasce.porJogador === 1, 'números: furto 0,8 s; tornozelo 0,5 s e queda 1,2 s; recargas 6 a 8 s; grãos 6 s (punhado 30 s, a 3 casas); bando a 40, para a 6; desiste a 25 casas por 20 s; 3 no mundo, 1 por jogador'); }
  hostOnClient('K', { t: 'hello', name: 'K', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); hostOnClient('K2', { t: 'hello', name: 'K2', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players.K, p2 = S.players.K2;
  const DIA = ESTATE_DAY_MS; let dia0 = Math.floor(gameNow() / DIA) + 1;
  const hora = (ph, est) => { let d = dia0; while (Math.floor(d / 7) % 4 !== est) d++; dia0 = d; simSet(d * DIA + ph * DIA, 1, false); };   /* ph 0,2 = dia; 0,5 = noite */
  /* campo aberto nos Campos de Nae ou nos Olivais */
  const ZS = ['Campos de Nae', 'Olivais e Vinhas']; let X = 0, Y = 0, melhor = -1;
  for (let r = 6; r < 120; r++) for (let a = 0; a < 32; a++) { const x = Math.round(CENTER + Math.cos(a / 32 * 6.283) * (60 + r)), y = Math.round(CENTER + Math.sin(a / 32 * 6.283) * (60 + r)); if (x < 50 || y < 50 || x > MAP_W - 50 || y > MAP_H - 50 || inSafe(x, y) || !canStand(x, y, 0, 0.3) || !ZS.includes(ZONES[zoneAt(x, y)].name)) continue; let n = 0, tot = 0, ruim = 0;
    for (let j = -14; j <= 14; j++) for (let k = -14; k <= 14; k++) { if (k * k + j * j > 196) continue; tot++; const t = (y + j) * MAP_W + x + k; if (canStand(x + k, y + j, 0, 0.3) && !WORLD.obj[t] && ZS.includes(ZONES[zoneAt(x + k, y + j)].name)) n++; if (WORLD.ground[t] === T.WATER || WORLD.ground[t] === T.SHALLOW || WORLD.rdir[t]) ruim++; } if (!ruim && n / tot > melhor) { melhor = n / tot; X = x; Y = y; } }
  ok(X > 0 && melhor > 0.8, 'achou um campo aberto em ' + ZONES[zoneAt(X, Y)].name + ' (' + Math.round(melhor * 100) + '% livre em 14 casas)');
  const INV0 = JSON.stringify(p.inv);
  const limpa = () => { for (const i in S.monsters) delete S.monsters[i]; S.bandos = {}; S.corpses = {}; S.virotes = []; S.tgChao = {}; S.tgCd = {}; if (S.estate) S.estate.tgDeve = []; for (const q of [p, p2]) { if (q.tgArma) tgArmaVolta(q); if (q.feats) delete q.feats.mao0; for (const k in q.inv) if (/^voc_/.test(k)) delete q.inv[k]; } };
  const poe = (q, x, y) => Object.assign(q, { x, y, z: 0, fl: 0, fb: -1, hp: q.maxHp, downed: null, knockUntil: 0, stunUntil: 0, flungUntil: 0, dodgeUntil: 0, gpArt: null, gpMorto: null, dir: 0, tired: false, lastMv: getT(), carriedBy: null, gripBy: null, dragBy: null, bound: null, tied: null, choked: false, cav: null, atk: null, parry: null, cst: cstMaxOf(q), kickT: 0, walking: false, running: false, lvl: 10, useT: 0, sheathed: true });
  const cura = q => { for (const k of BODY_PARTS) { q.body[k] = 100; q.bleed[k] = 0; } q.hp = q.maxHp; q.arrows = []; };
  const cena = (ph) => { limpa(); hora(ph == null ? 0.5 : ph, 1); poe(p, X, Y); cura(p); poe(p2, X + 90, Y + 90); cura(p2); p.inv = JSON.parse(INV0); p2.inv = JSON.parse(INV0); p.poc = []; p.quests = {}; env.length = 0; ditos.length = 0; S.ratoT = getT() + 1e9; S.tgNasT = getT() + 1e9; S.nextSpawn = getT() + 1e9; };
  const mk = (t, x, y, ex) => S.monsters[spawnAt(t, x, y, { waitUntil: getT() + 1e9, ...ex })];
  const tg = (dx, dy, ex) => { const m = mk('trasgo', X + dx, Y + dy); m.tg = Object.assign({ st: 'ronda', hp0: m.hp, cd: 0, tornCd: 0, mordCd: 0 }, ex); return m; };
  const dK = (m, q) => Math.hypot(m.x - (q || p).x, m.y - (q || p).y), fase = m => (gpBits(m) >> 12) & 7, vivo = m => S.monsters[m.id] === m && m.hp > 0;
  const olha = (q, x, y) => { q.dir = dirFromVecS(x - q.x, y - q.y); };
  const disse = (re, quem) => ditos.some(t => re.test(t) && (!quem || t.startsWith(quem + ':')));
  const trasgos = () => Object.values(S.monsters).filter(m => m.type === 'trasgo');
  const semSorteio = f => { const s0 = spawnMonster; spawnMonster = () => false; try { f(); } finally { spawnMonster = s0; } };
  /* ---- nascimento ---- */
  semSorteio(() => {
    cena(0.2); S.tgNasT = 0; const ch0 = TG.nasce.chance; TG.nasce.chance = 1; passo(40, () => { S.tgNasT = 0; }); ok(!dayInfoS().night && trasgos().length === 0, 'de dia não nasce nenhum (40 tentativas com chance 100%)');
    cena(0.5); poe(p2, X + 6, Y + 3); passo(60, () => { S.tgNasT = 0; }); let L = trasgos();
    ok(dayInfoS().night && L.length === 1, 'à noite, dois heróis juntos: nasce 1 só perto deles (' + L.length + ')');
    ok(L.every(m => ZS.includes(ZONES[zoneAt(m.x, m.y)].name) && dK(m) >= 15 && dK(m, p2) >= 15 && dK(m) <= 70), 'nasce nos Campos ou nos Olivais, longe da vista (a ' + (L[0] ? dK(L[0]).toFixed(0) : '-') + ' casas), e sozinho (sem bando: ' + (L[0] ? !L[0].bando : '-') + ')');
    cena(0.5); const P3 = []; for (let i = 0; i < 4; i++) { hostOnClient('N' + i, { t: 'hello', name: 'N' + i, cls: 'knight', lvl: 10, skin: '', ver: VERSION }); P3.push(S.players['N' + i]); }
    /* seis heróis espalhados: o teto do mundo é 3 */
    const esp = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]; let achou = 0; { const cand = []; for (let y = 60; y < MAP_H - 60 && cand.length < 6; y += 7) for (let x = 60; x < MAP_W - 60 && cand.length < 6; x += 7) { if (!ZS.includes(ZONES[zoneAt(x, y)].name) || !canStand(x, y, 0, 0.3) || inSafe(x, y)) continue; if (cand.every(c => Math.hypot(c[0] - x, c[1] - y) > 150)) cand.push([x, y]); } cand.forEach((c, i) => { esp[i] = c; achou++; }); }
    const todos = [p, p2, ...P3]; todos.forEach((q, i) => poe(q, esp[i % achou][0] + (i >= achou ? 3 : 0), esp[i % achou][1]));
    passo(120, () => { S.tgNasT = 0; }); L = trasgos();
    ok(achou >= 4 && L.length === 3, 'heróis em ' + achou + ' lugares distantes: no máximo 3 trasgos no mundo (' + L.length + ')');
    let certo = true; for (const q of todos) if (L.filter(m => dK(m, q) < TG.nasce.perto).length > 1) certo = false; ok(certo, 'nunca mais de 1 perto de cada herói');
    for (const q of P3) { delete S.players[q.id]; }
    /* novato */
    cena(0.5); p.lvl = 2; passo(60, () => { S.tgNasT = 0; p.lvl = 2; }); ok(trasgos().every(m => dK(m) > TG.nasce.perto) && trasgos().every(m => m.tg.isca !== p.id), 'herói de nível 2: não nasce trasgo para ele (o outro herói, a 127 casas, tem o dele: ' + trasgos().length + ')');
    cena(0.5); p.quests = { q_rat: 0 }; passo(60, () => { S.tgNasT = 0; }); ok(trasgos().every(m => dK(m) > TG.nasce.perto) && trasgos().every(m => m.tg.isca !== p.id), 'herói com o contrato das ratazanas (novato): também não');
    cena(0.5); p.lvl = 1; poe(p2, X + 30, Y); passo(80, () => { S.tgNasT = 0; p.lvl = 1; }); L = trasgos(); ok(L.length <= 1 && L.every(m => dK(m) >= TG.nasce.novato), 'veterano a 30 casas de um novato: o trasgo dele nunca nasce a menos de 45 casas do novato (' + L.map(m => dK(m).toFixed(0)).join(',') + ')');
    TG.nasce.chance = ch0; ok(TG.nasce.chance > 0 && TG.nasce.chance <= 0.5 && TG.nasce.cada >= 15000 && TG.nasce.descanso >= 60000, 'raro: uma tentativa a cada ' + TG.nasce.cada / 1000 + ' s com ' + TG.nasce.chance * 100 + '% de chance, e ' + TG.nasce.descanso / 1000 + ' s de sossego para quem acabou de lidar com um');
    /* novato não é alvo de furto nem de tornozelo */
    cena(); p.lvl = 2; p.inv.pelt = 3; const m = tg(4, 0); passo(60, () => { p.lvl = 2; }); ok(m.tg.st === 'ronda' && p.inv.pelt === 3, 'trasgo a 4 casas de um novato com a mochila cheia: não se aproxima nem furta');
    p.walking = true; p.running = true; poe(m, X + 1.2, Y + 0.6); p.walking = true; p.running = true; passo(15, () => { p.lvl = 2; p.walking = true; p.running = true; }); ok(m.tg.st === 'ronda' && !(p.knockUntil > getT()), 'novato correndo ao lado dele: não agarra o tornozelo');
  });
  /* ---- o que ele pode levar ---- */
  { cena(); ok(!tgPode('covekey') && !tgPode('tv_passe') && !tgPode('tv_carta') && !tgPode('hd_carta') && !tgPode('wp_sword') && !tgPode('pk_saco_rustico') && !tgPode('voc_sword') && !tgPode('pc_cota') && !tgPode('axe') && !tgPode('lockpick') === false && !tgPode('wheat') && !tgPode('gorro_trasgo') && !tgPode('dragonscale') && !tgPode('wand') && !tgPode('bproof'), 'nunca leva: chaves, passes, cartas, troféus de chefe, armas, armaduras, ferramentas, mochilas dobradas, a arma da guilda, varinha, trigo');
    ok(tgPode('pelt') && tgPode('gem') && tgPode('bread') && tgPode('an_vigor') && tgPode('rope'), 'leva coisas comuns: pele, gema, pão, anel solto, corda');
    p.inv = JSON.parse(INV0); ok(tgItens(p).length === 0, 'herói só com o que veste (armadura equipada): nada para furtar');
    p.inv.an_vigor = 1; ivRec(p).anel1 = 'an_vigor'; ok(tgItens(p).length === 0, 'anel no dedo (equipado): não conta'); ivRec(p).anel1 = null;
    p.inv = Object.assign(JSON.parse(INV0), { pelt: 2, bread: 1 }); p.poc = ['pelt']; ok(JSON.stringify(tgItens(p).map(q => q.k)) === '["bread"]', 'o que está nos bolsos não conta (só a mochila)'); p.poc = [];
    const pk0 = p.pk; p.pk = null; ok(tgItens(p).length === 0, 'herói sem mochila nas costas: nada para furtar'); p.pk = pk0;
    const g0 = p.gold; p.inv = Object.assign(JSON.parse(INV0), { covekey: 1, tv_passe: 1, wp_sword: 1, axe: 1, wheat: 5, pk_saco_rustico: 1, gem: 1, pelt: 1, rattail: 4, bread: 1, an_guarda: 1 }); const caro = Object.keys(LOOT).find(k => tgPode(k) && LOOT[k].price > 300 && !LOOT[k].anel && !LOOT[k].amuleto); p.inv[caro] = 1;
    const n = {}; for (let i = 0; i < 400; i++) { const it = tgEscolhe(p); n[it.k] = (n[it.k] || 0) + 1; }
    ok(Object.keys(n).every(k => ['gem', 'pelt', 'rattail', 'bread', 'an_guarda', caro].includes(k)), '400 escolhas numa mochila misturada: só sai o que pode (' + JSON.stringify(n) + ')');
    ok(n.pelt > n.rattail * 1.5 && n.gem > n.rattail * 1.5 && n.pelt > n[caro] * 2 && n.an_guarda > n[caro] * 2, 'prefere o valor médio (pele ' + LOOT.pelt.price + ', gema ' + LOOT.gem.price + ', anel ' + LOOT.an_guarda.price + ') ao barato (rabo de rato ' + LOOT.rattail.price + ') e ao caro (' + LOOT[caro].name + ', ' + LOOT[caro].price + ')'); }
  /* ---- aproximação pelas costas e furto ---- */
  let roubado = null;
  { cena(); p.inv.pelt = 2; p.inv.gem = 1; olha(p, X + 5, Y); const g0 = p.gold, m = tg(6, 0.5); let f1 = 0, f2 = 0, tF = 0, costas = true, minD = 99, velMax = 0, lx = m.x, ly = m.y;
    for (let i = 0; i < 300 && !m.tg.item; i++) { passo(1); const f = fase(m); if (f === 1) { f1++; velMax = Math.max(velMax, Math.hypot(m.x - lx, m.y - ly) * 10); } if (f === 2) { f2++; if (!tF) tF = i; if (dfFrente(p, m.x, m.y)) costas = false; } lx = m.x; ly = m.y; minD = Math.min(minD, dK(m)); }
    ok(f1 > 10 && tF > 0, 'herói parado de frente para ele, a 6 casas: o trasgo dá a volta esgueirando (fase 1 por ' + (f1 / 10).toFixed(1) + ' s)');
    ok(velMax < d0.speed * 1.0 && velMax > 0.5, 'esgueira devagar (até ' + velMax.toFixed(2) + ' casas/s; correndo com o item faz ' + (d0.speed * TG.fuga.vel).toFixed(2) + ')');
    ok(f2 >= 7 && f2 <= 10 && costas, 'chega às costas e fica ' + (f2 / 10).toFixed(1) + ' s com a mão na mochila (fase 2), sempre atrás do herói');
    const it = m.tg.item; roubado = it && it.k; ok(it && ['pelt', 'gem'].includes(it.k) && (p.inv.pelt || 0) + (p.inv.gem || 0) === 2 && p.gold === g0, 'leva UM item da mochila (' + roubado + '); o ouro fica (' + p.gold + ')');
    ok(disse(/🧢 Um trasgo meteu a mão na sua mochila e levou /, 'K'), 'aviso no chat: ' + (ditos.find(t => /trasgo/.test(t)) || '-'));
    ok(fase(m) === 3 && m.tg.st === 'foge' && S.estate.tgDeve.length === 1 && S.estate.tgDeve[0].own === estOwner(p) && S.estate.tgDeve[0].k === roubado && S.estate.tgDeve[0].m === m.id, 'sai correndo com o item (fase 3) e o furto fica anotado no mundo salvo (S.estate.tgDeve)'); }
  /* herói lutando com outro / andando / correndo */
  { cena(); p.inv.pelt = 2; olha(p, X + 5, Y); const m = tg(-4, 0.3); let foi = false; for (let i = 0; i < 120 && !foi; i++) { passo(1); p.atk = null; p.lastCombat = getT(); if (m.tg.item) foi = true; } ok(foi, 'herói de costas para ele, ocupado: furta direto');
    cena(); p.inv.pelt = 2; const m2 = tg(-3, 0); p.walking = true; let foi2 = false; for (let i = 0; i < 200 && !foi2; i++) { p.x += PLAYER_SPEED * 0.1 * 0.55; p.walking = true; p.running = false; p.dir = dirFromVecS(1, 0); passo(1); if (m2.tg.item) foi2 = true; } ok(foi2, 'herói andando devagar: o trasgo alcança por trás e furta');
    cena(); p.inv.pelt = 2; const m3 = tg(-3, 0, { tornCd: getT() + 1e9 }); let foi3 = false, f2 = 0; for (let i = 0; i < 100; i++) { p.x += PLAYER_SPEED * RUN_MUL * 0.1; p.walking = true; p.running = true; p.dir = dirFromVecS(1, 0); passo(1); if (fase(m3) === 2) f2++; if (m3.tg.item) foi3 = true; } ok(!foi3 && !f2 && p.inv.pelt === 2, 'herói correndo: não consegue furtar (nem começa)'); }
  /* ---- evitar ---- */
  { const ate2 = (m) => { for (let i = 0; i < 200 && fase(m) !== 2; i++) passo(1); return fase(m) === 2; };
    cena(); p.inv.pelt = 2; olha(p, X + 5, Y); let m = tg(-4, 0.2); ok(ate2(m), 'cena: mão na mochila'); passo(3); olha(p, m.x, m.y); passo(2);
    ok(!m.tg.item && p.inv.pelt === 2 && m.tg.st === 'escapa' && fase(m) === 0 && S.estate.tgDeve.length === 0, 'o herói se vira no meio dos 0,8 s: não leva nada e foge'); const d1 = dK(m); passo(15); ok(dK(m) > d1 + 2, 'foge de mãos vazias (' + d1.toFixed(1) + ' → ' + dK(m).toFixed(1) + ' casas)');
    cena(); p.inv.pelt = 2; olha(p, X + 5, Y); m = tg(-4, 0.2); ate2(m); passo(3); poe(p, X + 3, Y); olha(p, X + 8, Y); passo(2); ok(!m.tg.item && p.inv.pelt === 2 && m.tg.st === 'escapa', 'o herói se afasta 3 casas no meio: não leva nada');
    cena(); p.inv.pelt = 2; olha(p, X + 5, Y); m = tg(-4, 0.2); ate2(m); passo(3); p.dodgeUntil = getT() + 500; passo(2); ok(!m.tg.item && p.inv.pelt === 2, 'esquiva no meio: não leva nada');
    cena(); p.inv.pelt = 2; olha(p, X + 5, Y); m = tg(-4, 0.2); ate2(m); passo(3); hitRolled(p, m, 5, false, 0); const tinha = !m.tg.item; passo(1); ok(tinha && !m.tg.item && p.inv.pelt === 2 && (m.tg.st === 'morde' || m.tg.st === 'escapa'), 'ferido com a mão na mochila: larga o furto (' + m.tg.st + ')');
    passo(200); ok(m.tg.st !== 'furta' && (m.tg.cd > getT() - 20000), 'depois de falhar espera uns segundos antes de tentar de novo'); }
  /* ---- fuga para o bando mais perto ---- */
  const furta = (m) => { p.inv.pelt = (p.inv.pelt || 0) + 1; const T = m.tg; return tgLeva(m, T, p, { k: 'pelt', de: 'mochila' }, getT()); };
  const segue = (m, dist0) => { const dd = dK(m) || 1; if (dd > dist0) { const k = (dd - dist0) / dd; p.x += (m.x - p.x) * k; p.y += (m.y - p.y) * k; } };
  { cena(); const m = tg(0.8, 0); const lobos = []; for (let i = 0; i < 3; i++) lobos.push(mk('wolf', X + 2 + i, Y - 22)); const BA = bdCria('alcateia', lobos.map(q => q.id)); BA.calma = getT() + 1e9;
    const st = [mk('saltlider', X, Y + 31), mk('saltesc', X + 1, Y + 32), mk('besteiro', X - 1, Y + 32)], BS = bdCria('pelotao', st.map(q => q.id)); BS.salt = 1;
    ok(furta(m) && fase(m) === 3, 'cena: trasgo com o item, alcateia a 22 casas ao norte, salteadores a 31 ao sul');
    const b = tgBando(m); ok(b && b.id === BA.id, 'escolhe o bando mais perto (a alcateia)');
    let v = 0, n = 0, chegou = 0; const x0 = m.x, y0 = m.y; for (let i = 0; i < 200 && !chegou; i++) { const lx = m.x, ly = m.y; passo(1); if (dK(m, lobos[0]) > 8.5) segue(m, 5.5); BA.calma = getT() + 1e9; for (const q of lobos) { q.aggro = null; q.waitUntil = getT() + 1e9; } if (fase(m) === 3) { v += Math.hypot(m.x - lx, m.y - ly) * 10; n++; } if (fase(m) === 4 && dK(m, lobos[0]) < 8) chegou = i; }
    ok(chegou > 0 && m.y < y0 - 12, 'corre para o norte, na direção dos lobos (andou ' + (y0 - m.y).toFixed(0) + ' casas); o herói para a ' + dK(m).toFixed(1) + ' casas');
    ok(Math.abs(v / n - d0.speed * TG.fuga.vel) < 0.45, 'velocidade média correndo com o item: ' + (v / n).toFixed(2) + ' casas/s');
    const dl = dK(m, lobos[0]); ok(dl >= 4.5 && dl <= 7.6 && fase(m) === 4, 'para a ~6 casas do bando (' + dl.toFixed(1) + ') e fica rindo (fase 4)');
    /* o herói dá a volta: o trasgo mantém o bando no meio */
    for (let i = 0; i < 120; i++) { passo(1); BA.calma = getT() + 1e9; for (const q of lobos) { q.aggro = null; q.waitUntil = getT() + 1e9; } segue(m, 3.2); }
    const L0 = lobos[0], ang = Math.abs(bdAng(Math.atan2(m.y - L0.y, m.x - L0.x) - Math.atan2(p.y - L0.y, p.x - L0.x)));
    ok(dK(m, L0) >= 4 && dK(m, L0) <= 8.5, 'perseguido de perto, continua em volta do bando (a ' + dK(m, L0).toFixed(1) + ' casas dele)');
    ok(vivo(m) && m.tg.item, 'e continua com o item'); }
  { cena(); const m = tg(0.8, 0); const st = [mk('saltlider', X + 25, Y), mk('saltesc', X + 26, Y + 1), mk('besteiro', X + 26, Y - 1)], BS = bdCria('pelotao', st.map(q => q.id)); BS.salt = 1; furta(m);
    let chegou = 0; for (let i = 0; i < 200 && !chegou; i++) { passo(1); if (dK(m, st[0]) > 8.5) segue(m, 5.5); for (const q of st) { q.aggro = null; q.calmUntil = getT() + 5000; } BS.alvo = null; if (fase(m) === 4 && dK(m, st[0]) < 8) chegou = i; }
    ok(chegou > 0 && dK(m, st[0]) >= 4.5 && dK(m, st[0]) <= 7.6, 'sem lobos por perto, corre para o pelotão de salteadores e para a ~6 casas (' + dK(m, st[0]).toFixed(1) + ')'); }
  { cena(); const m = tg(0.8, 0); furta(m); ok(!tgBando(m), 'cena: nenhum bando a 40 casas'); passo(60); const d1 = dK(m);
    ok(d1 >= TG.fuga.espera - 0.5 && d1 < TG.fuga.espera + 4 && fase(m) === 4, 'sem bando: foge para longe e, com o herói parado, espera rindo a ' + d1.toFixed(1) + ' casas');
    let pegou = 99; for (let i = 0; i < 150; i++) { passo(1); segue(m, 6); pegou = Math.min(pegou, dK(m)); } ok(fase(m) === 3 || fase(m) === 4, 'o herói vai atrás: ele foge de novo (fase ' + fase(m) + ')'); }
  /* ---- matar: item + gorro ---- */
  { cena(); const m = tg(0.9, 0); furta(m); const n0 = p.inv.pelt || 0; killMonster(m, p, 0); passo(6);
    ok((p.inv.pelt || 0) === n0 + 1 && p.inv.gorro_trasgo === 1, 'matou o trasgo: recupera o item furtado e ganha o gorro vermelho');
    ok(S.estate.tgDeve.length === 0, 'a anotação do furto é quitada');
    cena(); const m2 = tg(0.9, 0); furta(m2); poe(p2, m2.x + 1, m2.y); poe(p, X + 40, Y); const a0 = p2.inv.pelt || 0; killMonster(m2, p2, 0); passo(6);
    ok((p2.inv.pelt || 0) === a0 + 1 && p2.inv.gorro_trasgo === 1 && S.estate.tgDeve.length === 0, 'outro herói matou: ele fica com o item e o gorro (quitado)');
    /* corpo que some com o item dentro */
    cena(); const m3 = tg(0.9, 0); furta(m3); const b0 = p.inv.pelt || 0; poe(p, X + 40, Y); poe(p2, X - 40, Y); killMonster(m3, p2, 0); passo(6);
    ok(S.corpses[m3.id] && S.corpses[m3.id].items.includes('pelt') && S.corpses[m3.id].items.includes('gorro_trasgo') && S.estate.tgDeve.length === 1 && S.estate.tgDeve[0].c === m3.id, 'ninguém saqueou: o item e o gorro ficam no corpo, e o furto continua anotado');
    delete S.corpses[m3.id]; passo(15); ok((p.inv.pelt || 0) === b0 && S.estate.tgDeve.length === 1, 'o corpo sumiu de noite: o item espera o amanhecer');
    hora(0.2, 1); passo(15); ok((p.inv.pelt || 0) === b0 + 1 && S.estate.tgDeve.length === 0 && disse(/🧢 Você acha .* largado no caminho/, 'K'), 'amanheceu: o item volta ao dono (' + (ditos.find(t => /largado/.test(t)) || '-') + ')'); }
  /* ---- desistência e devolução ao amanhecer ---- */
  { cena(); const m = tg(0.9, 0); furta(m); const n0 = p.inv.pelt || 0; poe(p, X + 32, Y); passo(150); ok(vivo(m) && m.tg.item, 'herói a 32 casas por 15 s: o trasgo ainda espera');
    passo(70); ok(!S.monsters[m.id] && !S.corpses[m.id], 'mais de 20 s longe: o trasgo some com o item (sem corpo)');
    ok(S.estate.tgDeve.length === 1 && S.estate.tgDeve[0].m == null && (p.inv.pelt || 0) === n0, 'o furto continua anotado; de noite, nada volta'); passo(100); ok((p.inv.pelt || 0) === n0 && !disse(/largado no caminho/), 'continua de noite: nenhum aviso');
    /* o dono sai e volta */
    delete S.players[p.id]; hora(0.2, 1); passo(30); ok(S.estate.tgDeve.length === 1, 'amanheceu com o dono fora do jogo: o item fica guardado no mundo');
    S.players[p.id] = p; passo(15); ok((p.inv.pelt || 0) === n0 + 1 && S.estate.tgDeve.length === 0 && disse(/🧢 Você acha Pele .*largado no caminho: o trasgo cansou da brincadeira/, 'K'), 'o dono volta de dia: o item está na mochila, com o aviso');
    /* mochila cheia: saquinho aos pés */
    cena(); const m2 = tg(0.9, 0); furta(m2); p.inv = JSON.parse(INV0); for (const k of Object.keys(LOOT)) { if (Object.keys(p.inv).length >= invCap(p)) break; if (k !== 'pelt' && !LOOT[k].pack && !/^voc_/.test(k)) p.inv[k] = 1; }
    ok(!p.inv.pelt && Object.keys(p.inv).length >= invCap(p), 'cena: mochila cheia (' + Object.keys(p.inv).length + ' de ' + invCap(p) + ')'); poe(p, X + 32, Y); passo(220); hora(0.2, 1); passo(15);
    const sq = Object.values(S.packs || {}).find(P => P.solta && P.inv.pelt === 1 && Math.hypot(P.x - p.x, P.y - p.y) < 1.5);
    ok(!p.inv.pelt && !!sq && S.estate.tgDeve.length === 0 && disse(/saquinho aos seus pés/, 'K'), 'mochila cheia ao amanhecer: o item fica num saquinho aos pés do dono'); if (sq) delete S.packs[sq.id];
    /* mundo recarregado com o furto anotado */
    cena(); const m3 = tg(0.9, 0); furta(m3); const c0 = p.inv.pelt || 0; delete S.monsters[m3.id]; S.tgE = null; passo(15); ok(S.estate.tgDeve.length === 1 && S.estate.tgDeve[0].m == null, 'mundo recarregado (o trasgo não existe mais): o furto vira pendência');
    hora(0.2, 1); passo(15); ok((p.inv.pelt || 0) === c0 + 1 && S.estate.tgDeve.length === 0, 'e o item volta ao amanhecer'); }
  /* ---- tornozelo ---- */
  { const corre = (m, n, vy) => { let f5 = 0; for (let i = 0; i < n; i++) { if (!(p.knockUntil > getT())) { p.x += PLAYER_SPEED * RUN_MUL * 0.1; p.y += vy || 0; p.walking = true; p.running = true; p.dir = dirFromVecS(1, 0); } passo(1); if (fase(m) === 5) f5++; } return f5; };
    cena(); let m = tg(4, 1.2, { cd: getT() + 1e9 }); env.length = 0; const hp0 = p.hp; let tPrep = -1, caiu = 0; for (let i = 0; i < 40 && !caiu; i++) { if (!(p.knockUntil > getT())) { p.x += PLAYER_SPEED * RUN_MUL * 0.1; p.walking = true; p.running = true; p.dir = dirFromVecS(1, 0); } passo(1); if (fase(m) === 5 && tPrep < 0) tPrep = i; if (p.knockUntil > getT()) caiu = i; }
    ok(tPrep >= 0 && caiu > 0 && caiu - tPrep >= 6 && caiu - tPrep <= 9, 'herói passa correndo a 1,2 casa: o trasgo encolhe (fase 5) e ' + ((caiu - tPrep) / 10).toFixed(1) + ' s depois o herói cai');
    const kn = env.find(e => e && e.t === 'knock' && e.id === p.id); ok(kn && kn.ms === 1200 && Math.abs((p.knockUntil - getT()) - 1200) <= 100 && p.hp === hp0, 'queda de 1,2 s, sem dano (não mortal)');
    ok(kn && kn.ax < p.x - 0.5, 'o empurrão vem de trás: cai para a frente, de cara'); ok(disse(/🧢 Um trasgo agarrou o seu tornozelo/, 'K'), 'aviso no chat');
    let noChao = 0; for (let i = 0; i < 20; i++) { passo(1); if (fase(m) === 5) noChao++; } ok(noChao >= 8 && noChao <= 10, 'depois do mergulho fica ' + (noChao / 10).toFixed(1) + ' s estirado no chão');
    const cdT = m.tg.tornCd - getT(); ok(cdT > 3000 && cdT <= 8000, 'recarga de 6 a 8 s (faltam ' + (cdT / 1000).toFixed(1) + ' s)');
    poe(p, m.x - 3, m.y + 0.8); p.knockUntil = 0; const de = corre(m, 12); ok(de === 0 && !(p.knockUntil > getT()), 'na recarga, quem passa correndo não cai');
    cena(); m = tg(4, 1.2, { cd: getT() + 1e9 }); let f5 = 0; for (let i = 0; i < 40; i++) { p.x += PLAYER_SPEED * RUN_MUL * 0.1; p.walking = true; p.running = true; p.dir = dirFromVecS(1, 0); if (fase(m) === 5) p.dodgeUntil = getT() + 400; passo(1); if (fase(m) === 5) f5++; }
    ok(f5 > 0 && !(p.knockUntil > getT()) && !disse(/tornozelo/), 'esquiva no instante do mergulho: o trasgo passa direto');
    cena(); m = tg(4, 1.2, { cd: getT() + 1e9 }); f5 = 0; for (let i = 0; i < 40; i++) { p.x += PLAYER_SPEED * 0.1; p.walking = true; p.running = false; p.dir = dirFromVecS(1, 0); passo(1); if (fase(m) === 5) f5++; } ok(f5 === 0, 'herói andando (sem correr): não usa o tornozelo');
    cena(); m = tg(4, 1.2, { cd: getT() + 1e9 }); p.cav = 'x'; f5 = 0; for (let i = 0; i < 30; i++) { p.x += PLAYER_SPEED * RUN_MUL * 0.1; p.walking = true; p.running = true; p.cav = 'x'; passo(1); if (fase(m) === 5) f5++; } p.cav = null; ok(f5 === 0, 'herói montado: não usa o tornozelo');
    /* fugindo com o item também derruba quem o persegue correndo */
    cena(); m = tg(0.9, 0); furta(m); let caiu2 = false; for (let i = 0; i < 120 && !caiu2; i++) { if (!(p.knockUntil > getT())) { const dd = dK(m) || 1, s = Math.min(dd - 0.9, PLAYER_SPEED * RUN_MUL * 0.1); if (s > 0) { p.x += (m.x - p.x) / dd * s; p.y += (m.y - p.y) / dd * s; } p.walking = true; p.running = true; p.dir = dirFromVecS(m.x - p.x, m.y - p.y); } passo(1); if (p.knockUntil > getT()) caiu2 = true; }
    ok(caiu2 && m.tg.item, 'o herói que corre atrás do ladrão leva o tornozelo, e o trasgo segue com o item'); }
  /* ---- mordida na mão ---- */
  { cena(); let m = tg(1.1, 0, { cd: getT() + 1e9 }); p.sheathed = false; const w0 = wpnKey(p), hp0 = p.hp; env.length = 0; hitRolled(p, m, 5, false, 0); passo(1);
    ok(m.tg.st === 'morde' && fase(m) === 6, 'herói colado fere o trasgo: ele encolhe para morder (fase 6)'); passo(2); ok(p.hp === hp0, 'ainda encolhendo (0,35 s)'); passo(3);
    const dano = hp0 - p.hp; ok(dano > 0 && dano <= 12 && p.body.handA < 100, 'morde a mão da arma: dano ' + dano + ' (12 antes da armadura), mão ferida (' + Math.round(p.body.handA) + '%)');
    const A = p.tgArma, c = A && S.tgChao[A.id], dc = c ? Math.hypot(c.x - p.x, c.y - p.y) : 0;
    ok(A && c && c.k === 'a' && dc >= 0.95 && dc <= 2.05 && maoVazia(p) && p.sheathed, 'a arma voa para o chão a ' + dc.toFixed(1) + ' casa(s); o herói fica de mãos livres');
    ok(env.some(e => e && e.t === 'tgchao' && e.k === 'a' && e.ms > 0 && e.fx != null) && disse(/🧢 O trasgo mordeu a sua mão e .* voou longe/, 'K'), 'o cliente recebe a arma voando e o aviso: ' + (ditos.find(t => /mordeu/.test(t)) || '-'));
    ditos.length = 0; wpnSwap(p, w0); ok(maoVazia(p) && disse(/caída no chão/, 'K'), 'tentar empunhar pela mochila não vale: é preciso ir até ela'); sheatheToggle(p); ok(p.sheathed && maoVazia(p), 'nem sacar (G)');
    useItem(p, 'voc_sword'); ok(maoVazia(p), 'nem clicar na arma da guilda na mochila');
    passo(8); ok(fase(m) === 0 && m.tg.st === 'escapa', 'depois da mordida o trasgo foge'); const cdM = m.tg.mordCd - getT(); ok(cdM > 3000 && cdM <= 8000, 'recarga da mordida de 6 a 8 s (faltam ' + (cdM / 1000).toFixed(1) + ' s)');
    poe(p, c.x + 0.3, c.y); p.sheathed = true; passo(2); ok(!p.tgArma && !maoVazia(p) && wpnKey(p) === w0 && !p.sheathed && !S.tgChao[A.id] && !p.inv.voc_sword && disse(/🧢 Você pegou .* do chão/, 'K'), 'o herói anda até a arma e a pega de volta, já na mão (' + w0 + ')');
    /* 45 s sem buscar */
    cena(); m = tg(1.1, 0, { cd: getT() + 1e9 }); p.sheathed = false; hitRolled(p, m, 5, false, 0); passo(7); ok(p.tgArma && maoVazia(p), 'cena: desarmado de novo'); poe(p, X + 20, Y + 20); passo(460); ok(!p.tgArma && !maoVazia(p) && wpnKey(p) === w0 && disse(/🧢 Você recupera /, 'K'), 'sem buscar por 45 s: a arma volta sozinha (nunca se perde)');
    /* esquiva */
    cena(); m = tg(1.1, 0, { cd: getT() + 1e9 }); p.sheathed = false; const h1 = p.hp; hitRolled(p, m, 5, false, 0); passo(2); p.dodgeUntil = getT() + 500; passo(5); ok(p.hp === h1 && !p.tgArma && !maoVazia(p), 'esquiva no salto: a mordida erra');
    /* arma guardada: só o dano */
    cena(); m = tg(1.1, 0, { cd: getT() + 1e9 }); p.sheathed = true; const h2 = p.hp; hitRolled(p, m, 5, false, 0); passo(7); ok(p.hp < h2 && !p.tgArma && !maoVazia(p), 'herói com a arma guardada: leva a mordida, mas não há arma para voar');
    /* na recarga, ferido, só foge */
    hitRolled(p, m, 5, false, 0); passo(2); ok(m.tg.st === 'escapa' && fase(m) === 0, 'ferido de novo durante a recarga: só foge');
    /* ferido de longe (flecha): foge, não morde */
    cena(); m = tg(5, 0, { cd: getT() + 1e9 }); hitRolled(p, m, 5, false, 0); passo(2); ok(m.tg.st === 'escapa', 'ferido de longe: foge sem morder');
    /* morre com 45 de vida */
    cena(); m = tg(1.1, 0, { cd: getT() + 1e9 }); hitRolled(p, m, 44, false, 0); ok(vivo(m), '44 de dano: vivo'); hitRolled(p, m, 1, false, 0); passo(5); ok(!S.monsters[m.id] && p.inv.gorro_trasgo === 1, '45 de dano: morto, e o gorro vai para a mochila de quem matou'); }
  /* ---- grãos ---- */
  { cena(); p.inv.wheat = 5; env.length = 0; useItem(p, 'wheat'); const C = Object.values(S.tgChao);
    ok(p.inv.wheat === 4 && C.length === 1 && C[0].k === 'g' && Math.hypot(C[0].x - p.x, C[0].y - p.y) < 1 && Math.abs(C[0].ate - getT() - 30000) < 200 && disse(/🌾 Você derrama um punhado de trigo no chão/, 'K') && env.some(e => e && e.t === 'tgchao' && e.k === 'g'), 'usar o trigo derrama um punhado aos pés (dura 30 s), gasta 1 e avisa o cliente');
    passo(8); useItem(p, 'wheat'); passo(8); useItem(p, 'wheat'); passo(8); useItem(p, 'wheat'); ok(Object.values(S.tgChao).length === 3 && p.inv.wheat === 1, 'no máximo 3 punhados por herói (o mais velho some)');
    ok(typeof INV_TOYS !== 'undefined' && INV_TOYS.wheat && /punhado/.test(LOOT.wheat.desc), 'o trigo é clicável na mochila e a descrição conta para que serve');
    cena(); p.inv.wheat = 2; const m = tg(6, 0, { cd: getT() + 1e9 }); poe(p, X + 4.2, Y + 0.3); p.fa = 0; useItem(p, 'wheat'); const g = Object.values(S.tgChao)[0]; poe(p, X - 3, Y); let t7 = 0, f7 = 0, andou = 0; const x0 = m.x;
    for (let i = 0; i < 40 && !t7; i++) { passo(1); if (fase(m) === 7) t7 = i; } ok(t7 > 0 && Math.hypot(m.x - g.x, m.y - g.y) <= 0.75 && Math.abs(m.x - x0) > 0.5, 'trasgo a ' + Math.hypot(x0 - g.x, Y - g.y).toFixed(1) + ' casas do punhado: vai até ele e agacha para contar (fase 7)');
    const hpA = m.hp; passo(10); hitRolled(p2, m, 5, false, 0); poe(p, m.x + 1.2, m.y); const mx0 = m.x, my0 = m.y; for (let i = 0; i < 44; i++) { passo(1); if (fase(m) === 7) f7++; }
    ok(f7 === 44 && Math.hypot(m.x - mx0, m.y - my0) < 0.05 && m.hp === hpA - 5 && !p.knockUntil, 'contando, não foge nem reage: ferido e com o herói colado, continua no lugar');
    passo(8); ok(fase(m) !== 7 && !S.tgChao[g.id] && m.tg.st !== 'conta', 'conta por 6 s; depois o punhado some (' + ((t7 ? 10 + 44 + 8 : 0) / 10).toFixed(1) + ' s de pose medidos)');
    passo(30); ok(fase(m) !== 7, 'sem punhado novo, não para de novo');
    /* longe demais */
    cena(); p.inv.wheat = 2; const m2 = tg(8, 0, { cd: getT() + 1e9 }); poe(p, X + 3.2, Y); p.fa = 0; useItem(p, 'wheat'); poe(p, X - 20, Y); passo(30); ok(fase(m2) !== 7 && m2.tg.st === 'ronda', 'punhado a mais de 3 casas: não liga');
    /* fugindo com o item */
    cena(); p.inv.wheat = 2; const m3 = tg(0.9, 0); furta(m3); passo(3); const a = Math.atan2(m3.y - p.y, m3.x - p.x); const px = p.x, py = p.y; poe(p, m3.x + Math.cos(a) * 3, m3.y + Math.sin(a) * 3 - 0.6); p.fa = 0; useItem(p, 'wheat'); poe(p, px, py); let c7 = 0; for (let i = 0; i < 60; i++) { passo(1); segue(m3, 5); if (fase(m3) === 7) c7++; }
    ok(c7 >= 40 && m3.tg.item, 'o ladrão em fuga passa por um punhado: para e conta, com o item (' + (c7 / 10).toFixed(1) + ' s)');
    const n0 = p.inv.pelt || 0; poe(p, m3.x + 1, m3.y); hitRolled(p, m3, 45, false, 0); passo(6); ok(!S.monsters[m3.id] && (p.inv.pelt || 0) === n0 + 1 && p.inv.gorro_trasgo === 1, 'e dá tempo de matá-lo e recuperar o item'); }
  /* ---- amanhecer ---- */
  { cena(); const m = tg(5, 0, { cd: getT() + 1e9 }); passo(5); hora(0.2, 1); const d1 = dK(m); passo(15); ok(!dayInfoS().night && (!S.monsters[m.id] || dK(m) > d1 + 2), 'amanheceu: foge de quem está perto'); passo(90); ok(!S.monsters[m.id] && !S.corpses[m.id], 'e some em menos de 10 s (sem corpo)');
    cena(); const m2 = tg(0.9, 0); furta(m2); const n0 = p.inv.pelt || 0; passo(20); hora(0.2, 1); passo(110);
    ok(!S.monsters[m2.id] && (p.inv.pelt || 0) === n0 + 1 && S.estate.tgDeve.length === 0 && disse(/largado no caminho/, 'K'), 'amanheceu com o item: o trasgo some e o item volta ao dono na hora');
    cena(0.2); const m3 = tg(30, 0); passo(3); ok(!S.monsters[m3.id], 'de dia, longe de todos: some no primeiro passo'); }
  /* ---- ronda perto das casas ---- */
  { cena(); let com = 0, tot = 0, perto = 0; const C = tgCasaSet(); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, x = Math.round(X + Math.cos(a) * 30), y = Math.round(Y + Math.sin(a) * 30); if (!tgLugar(x, y, 15, 0)) continue; const m = tgCria(x, y); tot++; if (m.tg.casa) { com++; let ok2 = false; for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) { const t = (Math.round(m.y) + j) * MAP_W + Math.round(m.x) + k; if (WORLD.bld[t] >= 0 || C.has(WORLD.obj[t])) ok2 = true; } if (ok2) perto++; } }
    ok(tot > 5 && perto === com, tot + ' trasgos criados em volta: ' + com + ' acharam casa, celeiro, feno, carroça ou poço por perto e nasceram ao lado (os outros vagam)');
    const m = trasgos()[0]; poe(p, X + 200, Y); const x0 = m.x, y0 = m.y; m.waitUntil = 0; let erro = ''; try { passo(150); } catch (e) { erro = e.message; } ok(!erro && vivo(m) && Math.hypot(m.x - x0, m.y - y0) < 9 && fase(m) === 0, 'sem herói por perto, ronda devagar em volta do lugar onde nasceu (andou ' + Math.hypot(m.x - x0, m.y - y0).toFixed(1) + ' casas em 15 s)'); }
  /* ---- alforje do herói montado ---- */
  { cena(); const L = cvRec(); let h = null; try { const id = 'tgt' + getT(); h = L.h[id] = { id, dono: estOwner(p), nome: 'Teste', est: 'solto', x: X, y: Y, alf: 'alforje_p', alfInv: { gem: 2 } }; p.cav = id; } catch (e) { }
    if (h) { p.inv.pelt = 3; ok(JSON.stringify(tgItens(p)) === '[{"k":"gem","de":"alforje"}]', 'herói montado com alforje: o alvo é o alforje'); const m = tg(-0.5, 0); const r = tgLeva(m, m.tg, p, tgEscolhe(p), getT());
      ok(r && h.alfInv.gem === 1 && p.inv.pelt === 3 && disse(/meteu a mão no seu alforje e levou Gema/i, 'K'), 'leva do alforje, não da mochila: ' + (ditos.find(t => /alforje/.test(t)) || '-')); p.cav = null; delete L.h[h.id]; } else ok(false, 'não consegui montar a cena do alforje'); }
  /* ---- ciclo inteiro pelo relógio: nasce à noite, furta, some de dia, devolve ---- */
  semSorteio(() => { cena(0.5); p.inv.pelt = 4; p.inv.bread = 2; olha(p, X + 5, Y); const ch0 = TG.nasce.chance; TG.nasce.chance = 1; S.tgNasT = 0; let nasceu = 0, furtou = 0, tot0 = p.inv.pelt + p.inv.bread;
    for (let i = 0; i < 3000 && !furtou; i++) { passo(1); if (!nasceu && trasgos().length) nasceu = i; if (S.estate.tgDeve.length) furtou = i; }
    TG.nasce.chance = ch0; ok(nasceu > 0 && furtou > nasceu, 'ciclo real: nasce à noite (passo ' + nasceu + '), acha o herói parado e furta (passo ' + furtou + ')');
    hora(0.2, 1); passo(130); ok(trasgos().length === 0 && (p.inv.pelt || 0) + (p.inv.bread || 0) === tot0 && S.estate.tgDeve.length === 0, 'amanhece: ele some e a mochila volta a ter tudo'); });
  cena(); console.log('fim');
})()`);
