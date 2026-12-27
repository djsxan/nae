/* Bandos (v1.417.0, js/bandos.js): nascimento por grupos, alcateia que cerca e entra pelas costas, pelotão com líder,
   pedido de socorro, reação ao fogo e à água, urso que dorme o inverno; no fim, o custo do passo do servidor com e sem. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({}); J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('FAIL aviso ' + a.map(e => e && e.stack || e).join(' ').slice(0, 400) + '\n'), error() { }, info() { }, debug() { } };
J.ctx.__hr = () => Number(process.hrtime.bigint()) / 1e6;
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); const passo = (n = 1) => { for (let q = 0; q < n; q++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { console.log('FAIL timer ' + e.message); } } hostTick(); } };
  if (typeof GOLPE !== 'undefined' && GOLPE.wolf) GOLPE.wolf.chance = 0;   /* a derrubada em par tem teste próprio (lobotest) */
  if (typeof SARQ !== 'undefined') SARQ.alcance = 0;   /* as sentinelas arqueiras não entram na conta */
  passo(30); try { const R = vjRec(); for (const k in R.g) vjTira(R.g[k]); vjNasce = () => null; } catch (e) { }
  /* ---- o mundo recém-povoado: grupos, não indivíduos ---- */
  { const W = Object.values(S.monsters).filter(m => !m.bs), lobos = W.filter(m => m.type === 'wolf'), B = Object.values(S.bandos || {}), alc = B.filter(b => b.k === 'alcateia'), pel = B.filter(b => b.k === 'pelotao' && !/^b:/.test(b.id)), bas = B.filter(b => /^b:/.test(b.id));
    ok(W.length >= MAX_WILD - 5 && W.length <= MAX_WILD + BANDO.folga, 'o total de monstros soltos continua o de sempre (' + W.length + ' de ' + MAX_WILD + ')');
    ok(lobos.length > 0 && lobos.every(m => m.bando && S.bandos[m.bando] && S.bandos[m.bando].k === 'alcateia'), 'todo lobo solto nasceu em alcateia (' + lobos.length + ' lobos, ' + alc.length + ' alcateias)');
    const tam = alc.map(b => b.ids.length), cheias = tam.filter(n => n >= 3 && n <= 5).length; ok(alc.length > 0 && cheias >= alc.length * 0.8 && tam.every(n => n <= 5), 'alcateias de 3 a 5 (' + cheias + ' de ' + alc.length + '; as outras não couberam inteiras)');
    const orf = alc.filter(b => !S.monsters[b.lider]); /* alfa morto nos primeiros segundos do mundo (sentinela, outro bicho): não conta, mas é raro */ ok(orf.length <= 1 && alc.filter(b => !orf.includes(b)).every(b => { const L = S.monsters[b.ids[0]]; return L && L.alfa && L.hp === Math.round(MON.wolf.hp * BANDO.alfaVida) && b.ids.slice(1).every(i => !S.monsters[i].alfa && S.monsters[i].hp === MON.wolf.hp); }), 'cada uma com um alfa só, de vida maior');
    ok(pel.length > 0 && pel.every(b => b.ids.length <= 5 && ['saltlider', 'skeleton', 'deserter', 'estepe' /* v1.419: desertores e cavaleiros das estepes */].includes(S.monsters[b.ids[0]].type) && S.monsters[b.ids[0]].chefe) && !W.some(m => m.type === 'goblin'), 'salteadores e esqueletos em pelotões com líder, nenhum goblin solto (' + pel.length + ')');   /* v1.418: o goblin saiu do mapa; o pelotão de salteadores tem até 5 */
    ok(bas.length > 0 && bas.some(b => b.lider != null && MON[S.monsters[b.lider].type].boss), 'bastiões: os membros formam pelotão e o chefe é o líder (' + bas.length + ')');
    const cont = {}; for (const m of W) cont[m.type] = (cont[m.type] || 0) + 1; console.log('     tipos soltos: ' + Object.entries(cont).map(([k, v]) => k + ' ' + v).join(', ')); }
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
  /* ---- sorteio por zona ---- */
  hora(0.2, 0); { const z = ZONES.findIndex(q => q.name === 'Campos de Nae'); let lobo = 0; for (let i = 0; i < 300; i++) { const g = bdSorteia(z); if (g && g.g[0][0] === 'wolf') lobo++; } ok(lobo === 0, 'Campos de Nae de dia: nenhuma alcateia em 300 sorteios');
    ok(!dayInfoS().night && seasonNow().k === 'spring', 'relógio do teste: dia de primavera'); const cv = (zz) => { let c = 0; for (let i = 0; i < 2000; i++) { const g = bdSorteia(zz); if (g && g.g[0][0] === 'deer') c++; } return c; }; const prim = cv(z);
    hora(0.5, 1); lobo = 0; for (let i = 0; i < 300; i++) { const g = bdSorteia(z); if (g && g.g[0][0] === 'wolf') lobo++; } ok(dayInfoS().night && lobo > 0, 'à noite, sim (' + lobo + ' de 300)');
    const ver = cv(z); ok(prim > ver * 1.15, 'na primavera nascem mais cervos (' + prim + ' x ' + ver + ' em 2000)');
    const zp = ZONES.findIndex(q => q.name === 'Pico Cinzento'); let urso = 0; for (let i = 0; i < 2000; i++) { const g = bdSorteia(zp); if (g && g.g[0][0] === 'bear') urso++; } ok(urso > 10 && urso < 400, 'Pico Cinzento ganhou urso, raro (' + urso + ' de 2000)'); }
  /* ---- nascimento de um grupo no lugar ---- */
  hora(0.2, 2); { cena(false); poe(p, X + 60, Y - 60); const nome = ZONES[zoneAt(X, Y)].name, t0 = BANDO.zonas[nome]; BANDO.zonas[nome] = [{ g: [['wolf', 3, 5]], k: 'alcateia', peso: 1 }];
    const m = mk('rat', X, Y); bdNasce(m, 1); BANDO.zonas[nome] = t0; const L = Object.values(S.monsters), B = S.bandos[m.bando];
    ok(L.length >= 3 && L.length <= 5 && L.every(q => q.type === 'wolf' && q.bando === m.bando) && B && B.k === 'alcateia' && B.ids.length === L.length, 'nasce a alcateia inteira (' + L.length + ' lobos, mesmo bando)');
    ok(m.alfa === 1 && m.hp === 81 && L.filter(q => q.alfa).length === 1 && L.every(q => q === m || q.hp === 60), 'o primeiro é o alfa (81 de vida; os outros, 60)');
    ok(L.every(q => Math.hypot(q.x - m.x, q.y - m.y) <= 3.01) && L.every(q => L.every(o => o === q || Math.hypot(o.x - q.x, o.y - q.y) > 0.6)), 'os outros nascem a até 3 casas, sem se empilhar');
    ok((m.bb >> 19 & 1) === 1 && L.every(q => q === m || !q.bb), 'o alfa vai marcado na linha de estado (bit 19)'); }
  /* ---- alcateia de dia ---- */
  cena(true); let [B, L] = alcateia(4); passo(25);
  ok(!B.alvo && L.every(m => !m.aggro && dK(m) > 5), 'de dia, herói saudável e acompanhado: a alcateia não ataca');
  poe(p2, X + 60, Y + 60); env.length = 0; passo(5);
  ok(B.alvo === 'K' && L.every(m => m.aggro === 'K' && m.bF), 'ficou sozinho: a alcateia o escolhe');
  { const u = env.filter(q => q && q.t === 'anim' && q.a === 'atk_uivo'); ok(u.length === 1 && u[0].id === L[0].id && !u[0].reach && !u[0].W, 'o alfa uiva (um sinal só, sem fio de luz)'); }
  /* o anel */
  B.proxF = getT() + 1e9; { const x0 = L[0].x; passo(3); ok(L[0].x === x0, 'o alfa uiva parado'); } passo(70);
  { const ds = L.map(dK), an = L.map(m => Math.atan2(m.y - p.y, m.x - p.x)).sort((a, b) => a - b); let vao = 0; for (let i = 0; i < an.length; i++) vao = Math.max(vao, i ? an[i] - an[i - 1] : an[0] + 6.2832 - an[an.length - 1]);
    ok(ds.every(d => d >= 3 && d <= 7), 'depois de 7 s todos estão no anel (' + ds.map(d => d.toFixed(1)).join(', ') + ' casas)'); ok(vao < 3.3, 'espalhados em volta (maior vão ' + (vao * 57.3).toFixed(0) + '°)');
    ok(p.hp === p.maxHp, 'e ninguém mordeu ainda'); const r0 = B.rot; passo(10); ok(B.rot !== r0, 'o anel gira devagar'); }
  /* a rodada: finta pela frente, bote pelas costas */
  B.proxF = 0; env.length = 0; passo(3);
  { const fin = L.filter(m => m.bF === 'finta'), at = L.filter(m => m.bF === 'ataca');
    ok(fin.length === 1 && dfFrente(p, fin[0].x, fin[0].y), 'um faz a finta, pela frente do herói'); ok(at.length >= 1 && at.length <= 2 && at.every(m => !dfFrente(p, m.x, m.y)), 'entra(m) ' + at.length + ' pelas costas (no máximo metade do bando)');
    ok(env.filter(q => q && q.t === 'anim' && q.a === 'atk_bote').length === at.length, 'quem vai dar o bote encolhe as patas antes'); B.proxF = getT() + 1e9;
    let perto = 9, mord = 0, pico = 0; for (let i = 0; i < 45; i++) { passo(1); perto = Math.min(perto, dK(fin[0])); pico = Math.max(pico, L.filter(m => m.bF === 'ataca').length); if (at.some(m => m.atk)) mord = 1; }
    ok(perto < 3 && perto > 1.5, 'a finta chega perto e recua sem morder (' + perto.toFixed(1) + ' casas)'); ok(mord === 1, 'os das costas mordem de verdade'); ok(pico <= 2, 'nunca mais da metade mordendo');
    passo(40); ok(L.every(m => m.bF === 'anel' && dK(m) >= 3), 'depois todos voltam ao anel'); }
  /* quem apanha no anel revida */
  { cura(p); const m = L[1]; m.hp = 9000; hitMonster(p, m, 1); passo(1); ok(m.bF === 'ataca', 'lobo ferido no anel parte para cima'); passo(30); }
  /* fogo afasta */
  { cura(p); const t = tileAt(X + 1, Y), o0 = WORLD.obj[t]; WORLD.obj[t] = O.CAMPFIRE; B.proxF = 0; passo(45);
    ok(B.largo === 1 && L.every(m => m.bF === 'anel') && L.every(m => dK(m) >= 5.5), 'fogueira ao lado do herói: o anel abre e ninguém entra (' + L.map(m => dK(m).toFixed(1)).join(', ') + ')'); WORLD.obj[t] = o0; }
  /* à noite, qualquer um */
  hora(0.5, 2); cena(true); [B, L] = alcateia(4); passo(5); ok(dayInfoS().night && !!B.alvo, 'à noite a alcateia ataca mesmo quem está acompanhado');
  /* desistência */
  { poe(p, X + 80, Y + 80); poe(p2, X + 80, Y + 82); passo(60); ok(!B.alvo && L.every(m => !m.aggro && !m.bF), 'o alvo sumiu por 5 s: desistem'); passo(80); ok(L.every(m => Math.hypot(m.x - m.homeX, m.y - m.homeY) < 6), 'e voltam para a toca'); }
  /* alfa morto */
  hora(0.2, 3); { const f0 = BANDO.foge; BANDO.foge = 1; cena(false); [B, L] = alcateia(4); passo(12); ok(B.alvo === 'K', 'no inverno, de dia, atacam qualquer um'); delete S.monsters[L[0].id]; passo(4);
    ok(!B.alvo && L.slice(1).every(m => m.flee && m.flee.until > getT() && !m.aggro), 'alfa morto (sorteio de fuga): o bando foge'); const d0 = L.slice(1).map(dK); passo(20); ok(L.slice(1).every((m, i) => dK(m) > d0[i] + 1), 'correm para longe do herói');
    BANDO.foge = 0; cena(false); [B, L] = alcateia(4); passo(30); delete S.monsters[L[0].id]; B.proxF = 0; passo(4); ok(B.alvo === 'K' && B.largo === 1 && B.lider === L[1].id, 'alfa morto (sem fuga): hesitam com o anel largo'); passo(20); ok(L.slice(1).every(m => m.bF === 'anel'), 'e ninguém entra enquanto hesitam');
    passo(30); ok(B.largo === 0, 'passados 4 s voltam a cercar'); BANDO.foge = f0; }
  /* ---- pelotão ---- */
  hora(0.2, 0); { cena(false); const g = [mk('goblin', X + 5, Y), mk('goblin', X + 12, Y + 1), mk('goblin', X + 13, Y - 1), mk('goblin', X + 30, Y)]; const P = bdCria('pelotao', g.map(m => m.id));
    ok(g[0].chefe === 1 && g[0].hp === 113 && g[1].hp === 90, 'pelotão: o líder tem mais vida (113 x 90)'); passo(4);
    ok(g[0].aggro === 'K' && g[1].aggro === 'K' && g[2].aggro === 'K', 'um viu o herói: os outros a até 10 casas pegam o mesmo alvo'); ok(!g[3].aggro, 'o que está a 25 casas, não');
    const f0 = BANDO.pelFoge; cena(false); const h = []; for (let i = 0; i < 12; i++) h.push(mk('goblin', X + 4 + (i % 4), Y - 1.5 + Math.floor(i / 4) * 1.5)); const Q = bdCria('pelotao', h.map(m => m.id)); passo(4); ok(h.every(m => m.aggro === 'K'), 'doze goblins, todos no herói');
    delete S.monsters[h[0].id]; passo(4); const fug = h.slice(1).filter(m => m.flee && m.flee.until > getT()), fic = h.slice(1).filter(m => !(m.flee && m.flee.until > getT()));
    ok(Q.caiu === 1 && fug.length >= 4 && fug.length <= 10 && fug.every(m => !m.aggro && m.flee.until - getT() > 5000 && m.flee.until - getT() <= 9000), 'líder morto: parte foge por 6 a 9 s (' + fug.length + ' de 11)'); ok(fic.length >= 1 && fic.every(m => m.aggro === 'K'), 'e parte continua lutando (' + fic.length + ')');
    passo(4); ok(h.slice(1).filter(m => m.flee && m.flee.until > getT()).length === fug.length, 'o sorteio é um só (ninguém mais foge depois)'); BANDO.pelFoge = f0; }
  /* ---- socorro ---- */
  { cena(false); const a = mk('goblin', X + 2, Y), b = mk('goblin', X + 7, Y), c = mk('goblin', X + 14, Y), cervo = mk('deer', X + 3, Y + 3), rato = mk('rat', X + 4, Y - 2); a.hp = b.hp = 9000; passo(2); env.length = 0;
    ok(!b.aggro && !c.aggro, 'antes: os vizinhos estão sem alvo'); hitMonster(p, a, 1); passo(1);
    ok(env.filter(q => q && q.t === 'anim' && q.a === 'atk_uivo' && q.id === a.id).length === 1, 'goblin ferido faz o gesto do chamado'); ok(!b.aggro && b.socAl, 'o vizinho ainda não virou (atraso)'); passo(10);
    ok(b.aggro === 'K', 'o goblin a 5 casas atende'); ok(!c.aggro, 'o que está a 12 casas, não'); ok(!rato.aggro && !(cervo.aggro), 'outra família não atende');
    env.length = 0; hitMonster(p, a, 1); passo(2); ok(!env.some(q => q && q.t === 'anim' && q.a === 'atk_uivo'), 'não chama de novo antes de 8 s');
    cena(false); const d1 = mk('deer', X + 2, Y), d2 = mk('deer', X + 5, Y); d1.hp = 9000; hitMonster(p, d1, 1); passo(8); ok(!d2.aggro && !d2.socAl && !env.some(q => q && q.t === 'anim' && q.a === 'atk_uivo'), 'bicho que só foge não chama nem atende'); }
  /* ---- fogo e água ---- */
  { let AX = 0, AY = 0; for (let r = 12; r < 120 && !AX; r += 2) for (let a = 0; a < 48 && !AX; a++) { const x = Math.round(X + Math.cos(a / 48 * 6.283) * r), y = Math.round(Y + Math.sin(a / 48 * 6.283) * r); if (!inBounds(x, y) || inSafe(x, y) || !canStand(x, y, 0, 0.3) || WORLD.obj[y * MAP_W + x]) continue; let ag = 0; for (let j = -8; j <= 8 && !ag; j++) for (let k = -8; k <= 8; k++) { const g = WORLD.ground[(y + j) * MAP_W + x + k]; if ((g === T.WATER || g === T.SHALLOW) && Math.hypot(j, k) >= 4 && Math.hypot(j, k) <= 7) ag = 1; } let colado = 0; for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) { const g = WORLD.ground[(y + j) * MAP_W + x + k]; if (g === T.WATER || g === T.SHALLOW) colado = 1; } if (ag && !colado && bdAgua({ x, y })) { AX = x; AY = y; } }
    ok(AX > 0, 'achou um lugar a 4–7 casas da água'); cena(false); poe(p, AX + 14, AY);
    const m = mk('wolf', AX, AY); m.hp = 9000; estPoe(m, 'burn', 12000); env.length = 0; let n = 0; while (estTem(m, 'burn') && n++ < 80) passo(1);
    ok(!estTem(m, 'burn') && n < 80 && bdNaMargem(m), 'lobo em chamas perto de água corre até a margem e apaga (' + (n / 10).toFixed(1) + ' s)'); ok(estTem(m, 'wet') && env.some(q => q && q.t === 'bdapaga' && q.id === m.id), 'fica molhado e a tela é avisada');
    const e = mk('skeleton', AX, AY); e.hp = 9000; estPoe(e, 'burn', 4000); passo(10); ok(Math.hypot(e.x - AX, e.y - AY) < 0.5, 'esqueleto em chamas não corre para a água');
    cena(false); ok(!bdAgua({ x: X + 3, y: Y }), 'no campo aberto não há água por perto'); const w = mk('wolf', X + 3, Y); w.hp = 9000; w.aggro = 'K'; estPoe(w, 'burn', 5000); passo(15);
    ok(estTem(w, 'burn') && w.flee && dK(w) > 4.5, 'sem água, lobo em chamas foge em pânico (' + dK(w).toFixed(1) + ' casas)');
    cena(false); const s = mk('skeleton', X + 3, Y); s.hp = 9000; s.aggro = 'K'; estPoe(s, 'burn', 5000); passo(15); ok(!(s.flee && s.flee.until > getT()) && dK(s) < 2.2, 'esqueleto em chamas continua em cima do herói (' + dK(s).toFixed(1) + ')');
    cena(false); const gb = mk('goblin', X + 3, Y); gb.hp = 9000; gb.aggro = 'K'; estPoe(gb, 'burn', 5000); passo(15); ok(!(gb.flee && gb.flee.until > getT()) && dK(gb) < 2.2, 'goblin em chamas, sem água, continua lutando'); }
  /* ---- urso no inverno ---- */
  hora(0.2, 3); { cena(false); poe(p, X + 60, Y - 60); const nome = ZONES[zoneAt(X, Y)].name, t0 = BANDO.zonas[nome]; BANDO.zonas[nome] = [{ g: [['bear', 1, 1]], k: 'solto', peso: 1 }]; const u = mk('rat', X + 6, Y); u.waitUntil = 0; bdNasce(u, 1); BANDO.zonas[nome] = t0;
    ok(u.type === 'bear' && u.hib === 1 && !u.bando, 'urso sorteado no inverno nasce dormindo'); poe(p, X, Y); const x0 = u.x; passo(20); ok(u.ac === 2 && u.x === x0 && !u.aggro, 'dorme deitado com o herói a 6 casas');
    poe(p, u.x - 2, u.y); env.length = 0; passo(2); ok(!u.hib && u.aggro === 'K', 'quem chega a 2 casas o acorda furioso'); ok(env.some(q => q && q.t === 'anim' && q.a === 'atk_uivo' && q.id === u.id), 'ele ergue a cabeça e urra');
    hora(0.2, 0); cena(false); const v = mk('bear', X + 6, Y); v.hib = 1; passo(3); ok(!v.hib, 'acabou o inverno: acorda sozinho'); }
  /* ---- chave geral ---- */
  hora(0.5, 0); { BANDO.off = 1; cena(false); [B, L] = alcateia(4); passo(15); ok(!B.alvo && L.every(m => !m.bF && !m.aggro), 'BANDO.off = 1: nada do comportamento novo roda'); BANDO.off = 0; }
  /* ---- desempenho: o mundo cheio e um jogador no mato ---- */
  { limpa(); S.filled = false; S.bslots.forEach(s => { s.mid = null; s.deadAt = 0; }); poe(p, X, Y); poe(p2, X + 3, Y); passo(40); const n = Object.keys(S.monsters).length, nb = Object.keys(S.bandos).length;
    const mede = () => { const t0 = __hr(); for (let i = 0; i < 100; i++) { setT(getT() + 100); hostTick(); } return (__hr() - t0) / 100; };
    mede(); const com = [], sem = []; for (let r = 0; r < 4; r++) { BANDO.off = 0; com.push(mede()); BANDO.off = 1; sem.push(mede()); } BANDO.off = 0; const med = a => Math.min(...a);
    const mons = Object.values(S.monsters), pls = Object.values(S.players), laco = () => { const t0 = __hr(); for (let i = 0; i < 100; i++) { setT(getT() + 100); const now = getT(); monGridBuild(now); for (const m of mons) if (S.monsters[m.id]) monsterThink(m, pls, now, 0.1); } return (__hr() - t0) / 100; };
    laco(); const lc = [], ls = []; for (let r = 0; r < 4; r++) { BANDO.off = 0; lc.push(laco()); BANDO.off = 1; ls.push(laco()); } BANDO.off = 0;
    console.log('     só o laço dos monstros (todos pensando a cada passo): com bandos ' + med(lc).toFixed(2) + ' ms, com BANDO.off ' + med(ls).toFixed(2) + ' ms');
    console.log('     desempenho: ' + n + ' monstros, ' + nb + ' bandos, 2 jogadores. hostTick médio em 100 passos (o melhor de 4): com bandos ' + med(com).toFixed(2) + ' ms, com BANDO.off ' + med(sem).toFixed(2) + ' ms');
    ok(med(com) < med(sem) * 1.35 + 1, 'o passo do servidor não ficou muito mais caro (tolerância larga: a máquina oscila)'); }
})();`);
