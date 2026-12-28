/* ============================================================
   BANDOS (v1.417.0) — redesenho dos monstros, entrega 1 (Base): os SISTEMAS de grupo, com os bichos de hoje.
   · S.bandos[bid] = { id, k: 'alcateia' | 'pelotao' | 'solto', ids: [...], lider, alvo, ... } e m.bando = bid.
     Um tique por bando (bdTique, a cada BANDO.tique ms), puxado pelo primeiro membro que pensar, e só quando há jogador
     a menos de BANDO.perto casas; longe, o bando não pensa nada além do monsterThink de sempre.
   · NASCIMENTO POR GRUPOS: o sorteio antigo (spawnMonster) continua escolhendo o lugar; o gancho troca o indivíduo
     sorteado por um grupo da tabela BANDO.zonas da zona (peso × multiplicadores: dia/noite, estação, chuva) e faz os
     outros membros nascerem a 1–3 casas. O total continua MAX_WILD (um grupo pode passar até BANDO.folga).
   · ALCATEIA (lobos): o alfa (maior, mais vida) uiva e o bando cerca o alvo num anel de 4 a 6 casas que gira devagar.
     A cada 2,5–4 s um faz a finta pela frente e os que estão nas costas do herói (mesmo critério da defesa automática:
     dfFrente) encolhem as patas e entram para morder; no máximo metade morde ao mesmo tempo. De dia só atacam quem
     está sozinho ou fraco; à noite e no inverno, qualquer um. Fogo (tocha acesa, fogueira) abre o anel e ninguém entra.
     Alfa morto: hesitam e metade das vezes o bando foge.
   · PELOTÃO (esqueletos, bastiões, salteadores): quem vê um alvo passa para os outros a até 10 casas. Líder morto: 70% de
     cada membro fugir por 6–9 s. Os SALTEADORES (v1.418, B.salt) têm líder de verdade (tipo saltlider), formação, besteiro,
     garrote, corda na estrada, emboscada e rendição: tudo em js/salteadores.js. O goblin saiu do mapa.
   · SOCORRO: monstro ferido por jogador chama (pose de 0,5 s) e os da mesma família, sem alvo, a até 6 casas, viram
     para o agressor com 0,4–0,9 s de atraso.
   · FOGO E ÁGUA: quem pega fogo corre para a água mais perto (até 10 casas) e se apaga; sem água, bicho foge em
     pânico e gente continua lutando; mortos-vivos, lodos e o dragão não ligam.
   · URSO NO INVERNO: nasce dormindo (m.hib); quem chega perto ou bate o acorda furioso.
   · VARA (v1.418, javalis): o macho anda sozinho ou com 1 a 2 fêmeas (tipo boarf, sem a investida). Quem fere uma fêmea
     ganha o macho como inimigo (até BANDO.vara.defende casas); macho morto, as fêmeas fogem uns segundos.
   · ENXAME (v1.418, ratazanas da peste): 8 a 12, só à noite, nos campos e olivais. Todas com o mesmo alvo: até
     BANDO.enx.morde mordem ao mesmo tempo, as outras correm em volta. Herói derrubado ou caído: sobem nele (gpRato, em
     js/golpes.js) e, com 4 ou mais em cima de quem caiu de vez, devoram em 5 s. Tocha acesa, fogueira ou o alvo dentro
     d'água debandam o enxame. Ao amanhecer fogem de quem está perto e somem (longe de todos, ou na toca depois de 5 a 9 s). A ratazana fora de enxame (a da missão
     Praga nos Celeiros, posta pelo servidor perto de quem tem o contrato) continua mansa: só revida.
   Linha de estado do monstro: bit 19 = alfa (desenhado maior), bit 20 = líder de pelotão (só acerta a vida máxima).
   BANDO.off = 1 desliga tudo. Números em BANDO.
   ============================================================ */
const BANDO = {
  off: typeof BANDO_OFF !== 'undefined' && BANDO_OFF ? 1 : 0 /* chave geral (testes: JOGO_GLOBAIS='{"BANDO_OFF":1}') */, perto: 30, tique: 300, longe: 1200, varre: 20000, folga: 5,
  alfaVida: 1.35, alfaEscala: 1.18, liderVida: 1.25, nasceR: [1.2, 3],
  /* alcateia */
  anel: [4, 6], anelFogo: [7, 8], gira: 0.22, passo: 0.7, velAnel: 1.0, velLonge: 1.5, corre: 1.9,
  finta: [2500, 4000], fintaD: 2.2, fintaMs: 1500, bote: 400, mordeMax: 3200, revida: 2500, recua: 900,
  so: 8, uivo: 700, perde: 5000, semMotivo: 3000, calma: 6000, hesita: 4000, foge: 0.5, fogeMs: [6000, 9000], fogeCalma: 15000,
  fogoR: 3, fogoDesiste: 20000,
  /* pelotão */
  pelR: 10, pelFoge: 0.7, pelFogeMs: [6000, 9000],
  /* socorro */
  socR: 6, socCd: 8000, socAtraso: [400, 900], socMs: 500,
  /* fogo e água */
  aguaR: [2, 4, 6, 8, 10], aguaCada: 1000, aguaVel: 1.35, molha: 6000, panico: 1200,
  /* urso no inverno */
  toca: 3, furia: 10000, furiaVel: 1.3,
  /* vara de javalis (v1.418) */
  vara: { defende: 10, foge: [5000, 8000] },
  /* enxame de ratazanas (v1.418) */
  enx: { tam: [8, 12], morde: 3, volta: [1100, 2100], vira: [4000, 7000], entraMs: 3500, rodaR: [1.9, 2.8], rodaVel: 1.25, perde: 5000, calma: 5000, prov: 4000,
    espanta: [4000, 6500], fogoR: 3, tochaR: 2.5, some: 22, toca: [5000, 9000], cada: 3000, zonas: ['Campos de Nae', 'Olivais e Vinhas'],
    noite: { cada: 15000, chance: 0.5, perto: 80, porJogador: 1, total: 6, dist: [28, 55], longe: 28, extra: 40, novato: 45 },   /* à noite o servidor põe enxames perto de quem joga (o sorteio comum só repõe quem morreu) */
    missao: { min: 5, raio: 60, grupo: [3, 4], dist: [14, 40], distMax: 120, longe: 12 } },   /* ratazanas soltas para quem tem o contrato Praga nos Celeiros */
  familia: { goblin: 'orcs', orc: 'orcs', kooni: 'orcs', orcshaman: 'orcs', orcchief: 'orcs', troll: 'trolls', bandit: 'foras', saltesc: 'foras', besteiro: 'foras', saltlider: 'foras', deserter: 'foras', desesc: 'foras', deserterchief: 'foras', smugglercap: 'foras', marujo: 'foras', estepe: 'foras',
    skeleton: 'mortos', cryptlord: 'mortos', wolf: 'lobos', boar: 'javalis', boarf: 'javalis', rat: 'ratos', bear: 'ursos', slime: 'lodos', elderslime: 'lodos', spider: 'aranhas', spiderqueen: 'aranhas', kappa: 'kappas', swampwitch: 'meigas', draugr: 'mortos', ghul: 'ghuls', trollm: 'trolls', trollpedra: 'trolls', lobis: 'lobisomens', harpia: 'harpias', kishi: 'kishis', impundulu: 'impundulus', mapinguari: 'mapinguaris', curupira: 'curupiras', rakshasa: 'rakshasas', jiangshi: 'jiangshis', taoista: 'jiangshis', vetala: 'vetalas', nian: 'nians' },
  pelotao: ['goblin', 'orc', 'kooni', 'orcshaman', 'orcchief', 'bandit', 'saltesc', 'besteiro', 'saltlider', 'deserter', 'desesc', 'deserterchief', 'smugglercap', 'marujo', 'skeleton', 'cryptlord'],   /* tipos de bastião que formam pelotão */
  bicho: ['rat', 'deer', 'boar', 'boarf', 'wolf', 'spider', 'toad', 'rabbit', 'bear', 'spiderqueen', 'leao', 'tigre'],   /* sem água por perto, fogem em pânico enquanto queimam */
  semMedo: ['skeleton', 'draugr', 'cryptlord', 'dragon', 'slime', 'elderslime', 'wisp', 'kappa'],   /* não reagem ao fogo */
  /* grupos por zona. g: [[tipo, mín, máx], ...] (o primeiro é o líder); peso × multiplicadores opcionais:
     dia, noite, primavera, verao, outono, inverno, chuva. Os pesos seguem as listas antigas de cada zona (indivíduos ÷ tamanho médio). */
  zonas: {
    'Campos de Nae': [
      { g: [['rat', 8, 12]], k: 'enxame', peso: 0.1, dia: 0 }, { g: [['deer', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 },
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 },
      { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 },
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.14, dia: 0, inverno: 1.5 },
      { g: [['saltlider', 1, 1], ['saltesc', 1, 1], ['besteiro', 1, 1], ['bandit', 0, 2]], k: 'pelotao', salt: 1, peso: 0.07, noite: 2.5 }],   /* v1.418: pelotão de salteadores (líder, escudo, besteiro e 0 a 2 comuns); mais deles à noite */
    'Pinhal do Norte': [
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.5, noite: 1.3, inverno: 1.5 }, { g: [['spider', 1, 1]], k: 'solto', peso: 0.5 },
      { g: [['deer', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 }, { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 },
      { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.33, primavera: 1.6 }, { g: [['bear', 1, 1]], k: 'solto', peso: 1 }, { g: [['kappa', 1, 1]], k: 'solto', peso: 0.4, chuva: 1.7 }, { g: [['kappa', 2, 2]], k: 'solto', peso: 0.08, chuva: 1.7 } /* só na beira do rio */,
      { g: [['deserter', 1, 1], ['desesc', 2, 2], ['deserter', 1, 2]], k: 'pelotao', des: 1, peso: 0.12 }],   /* v1.419: desertores (js/desertores.js): um lanceiro líder, dois de escudo e mais 1 ou 2 lanceiros */
    'Salinas Podres': [
      { g: [['kappa', 1, 1]], k: 'solto', peso: 1.1, chuva: 1.7 }, { g: [['kappa', 2, 2]], k: 'solto', peso: 0.25, chuva: 1.7 },   /* v1.419: kappas nas lagoas (js/kappa.js), no lugar de sapos e lodos; um pouco de caça em terra */
      { g: [['swampwitch', 1, 1], ['kappa', 1, 2]], k: 'solto', peso: 0.22, chuva: 1.4 },   /* v1.419: a meiga (js/meiga.js), sempre perto da toca de um kappa e com um ou dois deles */
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.5 }, { g: [['deer', 2, 4]], k: 'solto', peso: 0.25, primavera: 1.6 }, { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.12, noite: 1.3, inverno: 1.5 }, { g: [['wisp', 1, 1]], k: 'solto', peso: 0.45, dia: 0 }],   /* v1.420: fogo-fátuo (js/fatuo.js), só à noite */
    'Colinas da Necrópole': [
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.25, noite: 1.3, inverno: 1.5 },
      { g: [['draugr', 1, 1]], k: 'solto', peso: 0.4, noite: 1.5 }, { g: [['draugr', 2, 2]], k: 'solto', peso: 0.16, noite: 1.5 },   { g: [['ghul', 4, 5]], k: 'solto', gh: 1, peso: 0.05 },   /* v1.420: ghūls (js/ghul.js) na beira das estradas; e o draugr (js/draugr.js) no lugar dos esqueletos; de dia dorme em covas rasas */
      { g: [['deer', 2, 4]], k: 'solto', peso: 0.2, primavera: 1.6 }, { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.15, primavera: 1.6 }],
    'Terras do Oeste': [
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 },
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.25, noite: 1.3, inverno: 1.5 }, { g: [['saltlider', 1, 1], ['saltesc', 1, 1], ['besteiro', 1, 1], ['bandit', 0, 2]], k: 'pelotao', salt: 1, peso: 0.3, noite: 1.6 },   /* v1.418: no lugar dos goblins, que saíram do mapa */
      { g: [['estepe', 3, 3]], k: 'pelotao', est: 1, peso: 0.14, noite: 0.6 },   /* v1.419: cavaleiros das estepes (js/estepes.js), só nesta zona; pouco mais comuns que os desertores, e menos à noite (é gente de campo aberto) */
      { g: [['deserter', 1, 1], ['desesc', 2, 2], ['deserter', 1, 2]], k: 'pelotao', des: 1, peso: 0.12 }],
    'Pico Cinzento': [   /* v1.419: a tecelã é rara aqui (eram 5 em cada 6 bichos, quando ela fugia); veados e coelhos ocupam o lugar */
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.25, noite: 1.3, inverno: 1.5 }, { g: [['spider', 1, 1]], k: 'solto', peso: 0.12 }, { g: [['bear', 1, 1]], k: 'solto', peso: 0.1 }, { g: [['ghul', 4, 5]], k: 'solto', gh: 1, peso: 0.12 }, { g: [['trollm', 1, 1]], k: 'solto', peso: 0.16, dia: 0.5, noite: 1.4 }, { g: [['harpia', 2, 3]], k: 'solto', peso: 0.16, noite: 0.4 },   /* v1.420; de dia o troll só nasce com chuva ou neblina */
     
      { g: [['deer', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 }, { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.33, primavera: 1.6 }],
    'Olivais e Vinhas': [
      { g: [['rat', 8, 12]], k: 'enxame', peso: 0.1, dia: 0 }, { g: [['deer', 2, 4]], k: 'solto', peso: 0.33, primavera: 1.6 },
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 },
      { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 },
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.12, dia: 0, inverno: 1.5 },
      { g: [['saltlider', 1, 1], ['saltesc', 1, 1], ['besteiro', 1, 1], ['bandit', 0, 2]], k: 'pelotao', salt: 1, peso: 0.07, noite: 2.5 }],
    'Bosque dos Sobreiros': [
      { g: [['kappa', 1, 1]], k: 'solto', peso: 0.4, chuva: 1.7 }, { g: [['kappa', 2, 2]], k: 'solto', peso: 0.08, chuva: 1.7 },   /* v1.419: só na beira dos rios */
      { g: [['boar', 1, 1]], k: 'solto', peso: 1.2 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.32 }, { g: [['deer', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 },
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.25, noite: 1.3, inverno: 1.5 }, { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.33, primavera: 1.6 },
      { g: [['deserter', 1, 1], ['desesc', 2, 2], ['deserter', 1, 2]], k: 'pelotao', des: 1, peso: 0.12 }],
    'Serra do Norte': [
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.5, noite: 1.3, inverno: 1.5 },
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 }],
    'Mata Antiga': [
      { g: [['wolf', 3, 5]], k: 'alcateia', peso: 0.25, noite: 1.3, inverno: 1.5 }, { g: [['spider', 1, 1]], k: 'solto', peso: 0.35 },
      { g: [['boar', 1, 1]], k: 'solto', peso: 0.6 }, { g: [['boar', 1, 1], ['boarf', 1, 2]], k: 'vara', peso: 0.16 }, { g: [['deer', 2, 4]], k: 'solto', peso: 0.67, primavera: 1.6 },
      { g: [['rabbit', 2, 4]], k: 'solto', peso: 0.33, primavera: 1.6 }, { g: [['bear', 1, 1]], k: 'solto', peso: 1 }],
  },
};
const BD_TAU = Math.PI * 2, BD_EST = { spring: 'primavera', summer: 'verao', autumn: 'outono', winter: 'inverno' }, BD_ALFA = 1 << 19, BD_LIDER = 1 << 20;
const bdRnd = a => a[0] + Math.random() * (a[1] - a[0]);
const bdAng = a => { a %= BD_TAU; if (a > Math.PI) a -= BD_TAU; if (a < -Math.PI) a += BD_TAU; return a; };
function bdNoite() { try { return !!dayInfoS().night; } catch (e) { return false; } }
function bdEstacao() { try { return seasonNow().k; } catch (e) { return 'summer'; } }
function bdChuva() { try { return weatherS().rain > 0.3; } catch (e) { return false; } }
function bdVivos(B) { const V = []; for (const id of B.ids) { const m = S.monsters[id]; if (m && m.hp > 0 && m.bando === B.id) V.push(m); } if (V.length !== B.ids.length) B.ids = V.map(m => m.id); return V; }
function bdFoge(m, now) { return !!(m.flee && m.flee.until > now); }
function bdVel(m, d, now) { return d.speed * (now < m.slowUntil ? 0.5 : 1) * (now < (m.fslowUntil || 0) ? m.fslowK || 0.5 : 1) * ((m.lost || 0) & 24 ? 0.4 : 1); }
function bdVira(m, x, y) { const s = (x - m.x) - (y - m.y); if (Math.abs(s) > 0.05) m.face = s > 0 ? 1 : -1; }
/* jogador que um bando pode ter como alvo (o mesmo filtro do monsterThink, mais o invisível da Ilusão) */
function bdVale(p, now) { return !!(p && !p.dev && !p.devHidden && !p.gpMorto && nvOk(p) && !(p.fl || 0) && !(p.buffs && ((p.buffs.smoke || 0) > now || (p.buffs.iluInv || 0) > now))); }
function bdVe(m, d, p, now, k, semCalma) { if (!(d.aggro > 0) || (!semCalma && (m.calmUntil || 0) > now) || inSafe(p.x, p.y) || inMist(p, m)) return 99;
  const dd = dist(m.x, m.y, p.x, p.y); return dd <= d.aggro * (k || 1) * (p.crouch ? 0.5 * (1 - (typeof treeEff === 'function' ? treeEff(p, 'stealth') : 0)) : 1) * (p._notaK || 1) ? dd : 99; }

/* ---------- nascimento por grupos ---------- */
function bdCria(k, ids, bid) {
  S.bandos = S.bandos || {}; const id = bid || 'g' + (S.bandoN = (S.bandoN || 0) + 1), B = S.bandos[id] = { id, k, ids: ids.slice(), lider: ids[0], alvo: null, prox: 0 };
  for (const i of ids) { const m = S.monsters[i]; if (m) m.bando = id; }
  const L = S.monsters[ids[0]];
  if (L && k === 'alcateia') { L.alfa = 1; L.bb = BD_ALFA; L.hp = Math.round(MON[L.type].hp * BANDO.alfaVida); B.temAlfa = 1; }
  if (L && k === 'pelotao' && !bid) { L.chefe = 1; if (!MON[L.type].lider) { L.bb = BD_LIDER; L.hp = Math.round(MON[L.type].hp * BANDO.liderVida); } }   /* v1.418: o líder dos salteadores é um tipo próprio (lider: 1), com a vida dele; os outros pelotões continuam com o primeiro 25% mais forte */
  return B;
}
function bdSorteia(z) {
  const T = BANDO.zonas[(ZONES[z] || {}).name]; if (!T) return null;
  const noite = bdNoite(), est = BD_EST[bdEstacao()], chuva = bdChuva(), W = []; let tot = 0, cab = 0;
  for (const g of T) { let w = g.peso * (noite ? (g.noite ?? 1) : (g.dia ?? 1)) * (g[est] ?? 1) * (chuva ? (g.chuva ?? 1) : 1); if (!(w > 0)) w = 0; W.push(w); tot += w; let n = 0; for (const q of g.g) n += (q[1] + q[2]) / 2; cab += w * n; }
  if (!(tot > 0)) return null; BANDO._E = cab / tot;   /* cabeças por sorteio nesta zona, agora */ let r = Math.random() * tot;
  for (let i = 0; i < T.length; i++) if ((r -= W[i]) <= 0 && W[i] > 0) return T[i];
  return T[W.findIndex(w => w > 0)];
}
/* casa livre a 1–3 casas do primeiro, com o mesmo critério do sorteio antigo */
function bdVaga(m, ids) {
  for (let q = 0; q < 12; q++) { const a = Math.random() * BD_TAU, r = bdRnd(BANDO.nasceR), x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r, rx = Math.round(x), ry = Math.round(y);
    if (rx < 2 || ry < 2 || rx > MAP_W - 3 || ry > MAP_H - 3 || zoneAt(x, y) !== m.zone || !REACH[ry * MAP_W + rx] || !monStand(x, y, null)) continue;
    let ok = true; for (const i of ids) { const o = S.monsters[i]; if (o && dist(o.x, o.y, x, y) < 0.75) { ok = false; break; } }
    if (ok) for (const id in S.players) if (dist(x, y, S.players[id].x, S.players[id].y) < 11) { ok = false; break; }
    if (ok) return [x, y]; }
  return null;
}
/* m acabou de nascer pelo sorteio antigo: vira o primeiro de um grupo da tabela da zona */
function bdNasce(m, certo) {
  const G0 = bdSorteia(m.zone); if (!G0) { if (m.type === 'rat') { delete S.monsters[m.id]; return false; } return true; }   /* v1.418: ratazana não nasce mais pelo sorteio comum (só o enxame da tabela, à noite) */
  if (!certo && BANDO._E > 1 && Math.random() > 1 / BANDO._E) { delete S.monsters[m.id]; return false; }
  if ((G0.k === 'enxame' || G0.salt || G0.des || G0.est || G0.gh) && !certo) { for (const id in S.players) if (bdNovato(S.players[id]) && dist(m.x, m.y, S.players[id].x, S.players[id].y) < BANDO.enx.noite.novato) { delete S.monsters[m.id]; return false; } }   /* longe de quem ainda faz a primeira missão */   /* um grupo vale várias cabeças: sorteia menos vezes, para cada zona continuar com a população de antes */
  const tipos = []; for (const [t, a, b] of G0.g) { if (!MON[t]) continue; for (let n = rint(a, b); n > 0; n--) tipos.push(t); }
  if (!tipos.length) return true;
  m.type = tipos[0]; m.hp = MON[m.type].hp;
  if (m.type === 'spider' && typeof tcLugar === 'function' && !tcLugar(m, 14) && !certo) { delete S.monsters[m.id]; return false; }   /* v1.419: a tecelã só mora onde há árvores juntas (js/tecela.js) */
  if (m.type === 'kappa' && (typeof kpLugar !== 'function' || !kpLugar(m, certo ? 60 : 14))) { delete S.monsters[m.id]; return false; }   /* v1.419: o kappa só mora na beira da água doce (js/kappa.js) */
  if (m.type === 'swampwitch' && (typeof mgLugar !== 'function' || !mgLugar(m, certo ? 60 : 16))) { delete S.monsters[m.id]; return false; }   /* v1.419 */
  if (m.type === 'trollm' && !tmEscuro()) { delete S.monsters[m.id]; return false; }   /* v1.420 (js/trollm.js) */
  if (G0.salt && typeof stLugar === 'function') stLugar(m);   /* v1.418: os salteadores procuram a beira de uma estrada, com árvore ou muro por perto (js/salteadores.js) */
  const ids = [m.id]; let vagas = MAX_WILD + BANDO.folga - wildCount();
  for (let i = 1; i < tipos.length && vagas > 0; i++) { const v = bdVaga(m, ids); if (!v) continue; ids.push(spawnAt(tipos[i], v[0], v[1])); vagas--; }
  if (m.type === 'bear' && bdEstacao() === 'winter') m.hib = 1;   /* dorme o inverno; quem chega perto o acorda furioso */
  if (G0.k !== 'solto' || ids.length > 1) { const B = bdCria(G0.k, ids); if (G0.des) B.des = 1; if (G0.est) B.est = 1; if (G0.gh && typeof ghArma === 'function') ghArma(B); if (G0.salt) { B.salt = 1; if (typeof stArma === 'function') stArma(B); } }
  return true;
}
/* bastião: orcs, bandidos, desertores e esqueletos formam um pelotão cujo líder é o chefe, enquanto vivo */
function bdBastiao(m) {
  if (!m || !m.bs || !BANDO.pelotao.includes(m.type)) return;
  S.bandos = S.bandos || {}; const bid = 'b:' + m.bs + (m.bs === 'fort' && !m.tr ? ':baixo' : ''); let B = S.bandos[bid];   /* v1.428: na Torre dos Desertores, o alto e o acampamento são dois bandos */
  if (!B) { B = bdCria('pelotao', [m.id], bid); B.lider = null; if (m.tr) B.tr = 1; } else { B.ids.push(m.id); m.bando = bid; }
  if (MON[m.type].boss) { B.lider = m.id; B.caiu = 0; }
}

/* ---------- pedido de socorro ---------- */
function bdFamilia(t) { return BANDO.familia[t] || t; }
function bdSocorro(m, d, now) {
  const p = S.players[m.aggro]; if (!p || d.beh === 'flee' || d.dragon) return;
  if (m.type === 'spider' || m.type === 'kappa' || m.type === 'swampwitch' || m.type === 'ghul' || m.type === 'trollpedra' || m.type === 'wisp' || m.type === 'lobis' || m.type === 'harpia' || m.type === 'kishi' || m.type === 'impundulu' || m.type === 'mapinguari' || m.type === 'curupira' || m.type === 'rakshasa' || m.type === 'jiangshi' || m.type === 'taoista' || m.type === 'vetala' || m.type === 'nian' || m.type === 'smugglercap') return;   /* v1.419: a tecelã é solitária; o kappa resolve as coisas dentro d'água; a meiga chama por conta própria (js/meiga.js) */
  if (m.type === 'rat' && !m.bando) return;   /* v1.418: a ratazana solta (a da missão do começo) briga sozinha: não chama nem acode */
  m.socT = now + BANDO.socCd;
  if (!m.atk && !m.gp && !bdFoge(m, now) && now >= (m.stunUntil || 0)) { anim('m', m, 'atk_uivo', p.x, p.y, { ms: BANDO.socMs }); m.bPara = now + BANDO.socMs - 50; }   /* o chamado: cabeça para o alto (bicho) ou arma erguida (gente) */
  const Gd = S.mgrid; if (!Gd) return; const R = BANDO.socR, fam = bdFamilia(m.type);
  for (let cx = Math.floor((m.x - R) / 2); cx <= Math.floor((m.x + R) / 2); cx++) for (let cy = Math.floor((m.y - R) / 2); cy <= Math.floor((m.y + R) / 2); cy++) { const L = Gd.get(cx * 4096 + cy); if (!L) continue;
    for (const q of L) { if (q === m || q.aggro || q.socAl || !(q.hp > 0) || q.sleep || q.hib || q.gripBy || bdFoge(q, now)) continue; const dq = MON[q.type]; if (!dq || dq.beh === 'flee' || dq.dragon || (q.type === 'rat' && !q.bando)) continue;
      if (q.type !== m.type && bdFamilia(q.type) !== fam && !(m.bs && q.bs === m.bs) && !(m.bando && q.bando === m.bando)) continue;
      if (dist(q.x, q.y, m.x, m.y) > R || S.monsters[q.id] !== q) continue;
      q.socAl = { id: p.id, t: now + bdRnd(BANDO.socAtraso) }; } }
}

/* ---------- fogo e água ---------- */
function bdMolhado(g) { return g === T.WATER || g === T.SHALLOW; }
function bdNaMargem(m) { const x = Math.round(m.x), y = Math.round(m.y); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (inBounds(nx, ny) && bdMolhado(WORLD.ground[ny * MAP_W + nx])) return true; } return false; }
/* água mais perto: anéis de 8 amostras (no máximo 40 casas olhadas); devolve a casa de terra firme na beira */
function bdAgua(m) {
  for (let k = 0; k < BANDO.aguaR.length; k++) { const r = BANDO.aguaR[k];
    for (let i = 0; i < 8; i++) { const a = (i + (k % 2) * 0.5) / 8 * BD_TAU, x = Math.round(m.x + Math.cos(a) * r), y = Math.round(m.y + Math.sin(a) * r);
      if (!inBounds(x, y) || !bdMolhado(WORLD.ground[y * MAP_W + x])) continue;
      for (let s = 0; s <= r; s += 0.5) { const bx = x - Math.cos(a) * s, by = y - Math.sin(a) * s; if (canStand(bx, by, 0, 0.3)) return [bx, by]; }
      return [x, y]; } }
  return null;
}
/* devolve true quando a corrida para a água tomou conta do monstro neste passo */
function bdFogo(m, d, players, now, dt) {
  if (BANDO.semMedo.includes(m.type) || d.dragon || now < (m.stunUntil || 0) || m.gripBy || m.dragging || m.carrying) return false;
  if (now >= (m.bAgT || 0)) { m.bAgT = now + BANDO.aguaCada; m.bAg = bdNaMargem(m) ? [m.x, m.y] : bdAgua(m); }
  if (m.bAg) {
    if (bdNaMargem(m)) { estTira(m, 'burn'); if (typeof estPoe === 'function') estPoe(m, 'wet', BANDO.molha); m.bAg = null; m.bAgT = 0; m.path = null; near(m.x, m.y, { t: 'bdapaga', id: m.id }); return true; }
    m.ac = 0; m.wander = null; chase(m, m.bAg[0], m.bAg[1], bdVel(m, d, now) * dt * BANDO.aguaVel, now); return true;
  }
  if (BANDO.bicho.includes(m.type) && !bdFoge(m, now)) {   /* sem água: pânico enquanto queima */
    const pid = m.aggro && S.players[m.aggro] ? m.aggro : m.estBy && S.players[m.estBy] ? m.estBy : null;
    if (pid) m.flee = { from: pid, until: now + BANDO.panico }; else { const a = Math.random() * BD_TAU; m.flee = { x: m.x + Math.cos(a) * 2, y: m.y + Math.sin(a) * 2, until: now + BANDO.panico }; } }
  return false;
}

/* ---------- pelotão ---------- */
function bdPelotao(B, V, players, now) {
  const L = B.lider != null ? S.monsters[B.lider] : null;
  if (L && L.hp > 0) { B.lx = L.x; B.ly = L.y; }
  else if (B.lider != null && !B.caiu) {   /* o líder caiu: a maioria perde a coragem */
    B.caiu = 1;
    if (B.salt && typeof stLiderCaiu === 'function') { stLiderCaiu(B, V, now); return; }   /* v1.418: salteadores se rendem ou fogem (js/salteadores.js) */
    for (const m of V) { if (Math.random() >= (typeof dsE === 'function' && dsE(m.type) ? DESERT.lider.foge : BANDO.pelFoge)) continue;   /* v1.419: desertor é soldado: só uns 30% correm */ const pid = m.aggro && S.players[m.aggro] ? m.aggro : B.alvo && S.players[B.alvo] ? B.alvo : null, until = now + bdRnd(BANDO.pelFogeMs);
      m.flee = pid ? { from: pid, until } : { x: B.lx ?? m.x, y: B.ly ?? m.y, until }; m.aggro = null; m.taunt = null; m.socAl = null; m.calmUntil = Math.max(m.calmUntil || 0, until); m.wander = null; }
    return;
  }
  /* alvo comum: quem já tem alvo, ou quem enxerga alguém, passa para os outros a até pelR casas */
  let fonte = null, pid = null;
  for (const m of V) if (m.aggro && bdVale(S.players[m.aggro], now) && !bdFoge(m, now)) { fonte = m; pid = m.aggro; break; }
  if (!fonte) for (const m of V) { if (m.returning || bdFoge(m, now) || m.sleep) continue; const d = MON[m.type];
    for (const p of players) if (bdVale(p, now) && !p.downed && bdVe(m, d, p, now) < 99) { fonte = m; pid = p.id; break; }
    if (fonte) break; }
  if (!fonte) { B.alvo = null; return; }
  B.alvo = pid;
  for (const m of V) if (!m.aggro && !m.returning && !m.sleep && !bdFoge(m, now) && !((m.calmUntil || 0) > now) && dist(m.x, m.y, fonte.x, fonte.y) <= BANDO.pelR) { m.aggro = pid; m.lostAt = 0; }
}

/* ---------- alcateia ---------- */
function bdFraco(B, p, now) {   /* a regra de sempre do lobo: caído ou de joelhos, sempre; cansado ou ferido, 50% (sorteio renovado a cada 8 s) */
  if (p.downed || p.hp < p.maxHp * KNEEL_HP) return true;
  if (p.hp < p.maxHp * 0.6 || p.tired) { B.prey = B.prey || {}; let r = B.prey[p.id]; if (!r || now > r.t) r = B.prey[p.id] = { ok: Math.random() < 0.5, t: now + 8000 }; return r.ok; }
  return false;
}
function bdSozinho(p, players, now) { for (const q of players) if (q !== p && bdVale(q, now) && !q.downed && dist(q.x, q.y, p.x, p.y) < BANDO.so) return false; return true; }
/* reparte os lugares do anel pela posição de cada um em volta do alvo (ninguém cruza por dentro) */
function bdVagas(B, V, p) {
  let cx = 0, cy = 0; for (const m of V) { cx += m.x; cy += m.y; } const n = V.length, a0 = Math.atan2(cy / n - p.y, cx / n - p.x);
  const o = V.map(m => [bdAng(Math.atan2(m.y - p.y, m.x - p.x) - a0), m]).sort((a, b) => a[0] - b[0]);
  o.forEach(([, m], i) => { m.bSlot = i; }); B.n = n; B.rot = a0 - (n - 1) / 2 * BD_TAU / n;
}
function bdSolta(B, V, now, volta) {
  const pid = B.alvo; B.alvo = null; B.prov = 0; B.perdeT = 0; B.semMot = 0; B.fogoT = 0; B.largo = 0; B.calma = now + BANDO.calma;
  for (const m of V) { m.bF = null; if (m.aggro === pid) { m.aggro = null; m.lostAt = 0; } if (volta && !m.atk && !bdFoge(m, now)) { m.returning = true; m.path = null; } }
}
function bdAlcateia(B, V, players, now) {
  let L = S.monsters[B.lider];
  if (!(L && L.hp > 0)) {
    if (B.temAlfa && !B.semAlfa) {   /* o alfa caiu: hesitam e, metade das vezes, fogem */
      B.semAlfa = 1; B.hesita = now + BANDO.hesita;
      if (Math.random() < BANDO.foge) { const pid = B.alvo && S.players[B.alvo] ? B.alvo : null; bdSolta(B, V, now, false); B.calma = now + BANDO.fogeCalma;
        for (const m of V) { const until = now + bdRnd(BANDO.fogeMs); m.flee = pid ? { from: pid, until } : { x: B.lx ?? m.x, y: B.ly ?? m.y, until }; m.aggro = null; m.socAl = null; m.wander = null; } }
    }
    L = V[0]; B.lider = L.id;
  }
  B.lx = L.x; B.ly = L.y;
  const ousado = bdNoite() || bdEstacao() === 'winter';
  if (!B.alvo) {
    if (now < (B.calma || 0)) return;
    let p = null, prov = 0;
    for (const m of V) if (m.aggro && bdVale(S.players[m.aggro], now) && !bdFoge(m, now)) { p = S.players[m.aggro]; prov = 1; break; }   /* mexeram com um: o bando todo responde */
    if (!p && !L.returning && !bdFoge(L, now)) { const st = L.fna && L.fna.st;
      if (st !== 'caca' && st !== 'come') { const d = MON[L.type]; let best = 99;
        for (const q of players) { if (!bdVale(q, now) || q.carriedBy) continue; const dd = bdVe(L, d, q, now, st === 'dorme' ? 0.5 : 1); if (dd >= best) continue;
          if (!ousado && !bdFraco(B, q, now) && !bdSozinho(q, players, now)) continue; best = dd; p = q; } } }
    if (!p) return;
    B.alvo = p.id; B.prov = prov; B.perdeT = 0; B.semMot = 0; B.fogoT = 0; B.semC = 0; B.sent = Math.random() < 0.5 ? 1 : -1; B.uivo = now + BANDO.uivo; B.proxF = B.uivo + bdRnd(BANDO.finta) * 0.6;
    bdVagas(B, V, p);
    for (const m of V) { if (bdFoge(m, now)) continue; m.aggro = p.id; m.returning = false; m.lostAt = 0; m.bF = 'anel'; m.bRec = 0; m.wander = null; m.path = null; if (m.fna) m.fna.st = 'anda'; }
    if (!L.atk && !L.gp) anim('m', L, 'atk_uivo', p.x, p.y, { ms: BANDO.uivo });   /* o uivo curto do alfa: o sinal de que escolheram alguém */
    return;
  }
  const p = S.players[B.alvo];
  let ok = bdVale(p, now) && !p.carriedBy && !inSafe(p.x, p.y);
  if (ok) { let ve = false; for (const m of V) { const dq = dist(m.x, m.y, p.x, p.y); if (dq <= 16 && !inMist(p, m) && (dq < 4 || sightClear(m.x, m.y, p.x, p.y))) { ve = true; break; } }
    if (ve) B.perdeT = 0; else { B.perdeT = B.perdeT || now; if (now - B.perdeT >= BANDO.perde) ok = false; } }
  if (ok && !B.prov && !ousado && !p.downed) { if (bdFraco(B, p, now) || bdSozinho(p, players, now)) B.semMot = 0; else { B.semMot = B.semMot || now; if (now - B.semMot >= BANDO.semMotivo) ok = false; } }   /* de dia, chegou companhia: recuam */
  const fogo = ok && ((typeof pc5Tocha === 'function' && !!pc5Tocha(p)) || nearFire(p, BANDO.fogoR));
  if (fogo) { B.fogoT = B.fogoT || now; if (now - B.fogoT >= BANDO.fogoDesiste) ok = false; } else B.fogoT = 0;
  if (!ok) { bdSolta(B, V, now, true); return; }
  if (V.length !== B.n) bdVagas(B, V, p); else B.rot += B.sent * BANDO.gira * BANDO.tique / 1000;
  B.largo = fogo || now < (B.hesita || 0) ? 1 : 0;
  let nAt = 0; const livres = [];
  for (const m of V) { if (bdFoge(m, now)) continue; m.aggro = p.id; m.returning = false; if (!m.bF) { m.bF = 'anel'; m.bRec = 0; }
    if (B.largo && m.bF !== 'anel' && !m.atk) { m.bF = 'anel'; m.bRec = now + BANDO.recua; }
    if (m.bF === 'ataca') nAt++; else if (m.bF === 'anel' && now >= (m.stunUntil || 0) && !m.gripBy && !m.dragging && dist(m.x, m.y, p.x, p.y) <= BANDO.anel[1] + 3) livres.push(m); }
  if (B.largo || p.downed || now < B.uivo || now < B.proxF || !livres.length) return;
  /* a rodada: um finge pela frente, os das costas entram */
  B.proxF = now + bdRnd(BANDO.finta);
  const a = (p.dir | 0) * Math.PI / 4, sx = Math.sin(a), sy = Math.cos(a), fx = (sx + 2 * sy) / 2, fy = (2 * sy - sx) / 2, fl = Math.hypot(fx, fy) || 1;   /* a frente do herói, como em dfFrente (js/defesa.js) */
  const frente = m => { const dx = m.x - p.x, dy = m.y - p.y; return (fx * dx + fy * dy) / (fl * (Math.hypot(dx, dy) || 1)); };
  const costas = m => typeof dfFrente === 'function' ? !dfFrente(p, m.x, m.y) : frente(m) < -0.2;
  livres.sort((x, y) => frente(y) - frente(x));
  const max = Math.max(1, Math.floor(V.length / 2)) - nAt; let entra;
  if (V.length === 1) entra = livres;   /* sobrou um: sem finta, ele mesmo morde */
  else { const fin = livres[0]; fin.bF = 'finta'; fin.bAte = now + BANDO.fintaMs; fin.path = null;
    const resto = livres.slice(1).reverse(); entra = resto.filter(costas);
    if (entra.length) B.semC = 0; else if ((B.semC = (B.semC || 0) + 1) >= 2) entra = resto; }   /* ninguém consegue as costas (herói encostado na parede): entram pelos lados */
  if (entra.length >= 2 && typeof gpParComeca === 'function' && now >= (B.derrT || 0) && !p.cav && Math.random() < GOLPE.wolf.chance && gpParComeca(entra[0], entra[1], p, now)) { B.derrT = now + GOLPE.wolf.cd[0] + Math.random() * (GOLPE.wolf.cd[1] - GOLPE.wolf.cd[0]); return; }   /* v1.418: derrubada em par (js/golpes.js) */
  for (const m of entra.slice(0, Math.max(0, max))) { m.bF = 'ataca'; m.bEsp = now + BANDO.bote; m.bAte = now + BANDO.bote + BANDO.mordeMax; m.bMordeu = 0; m.path = null;
    if (!m.atk) anim('m', m, 'atk_bote', p.x, p.y, { ms: BANDO.bote }); }   /* encolhe as patas de trás antes do bote */
}
/* o passo de um membro da alcateia com alvo; devolve true quando cuidou do movimento */
function bdMembro(m, B, d, now, dt) {
  const p = S.players[B.alvo]; if (!p || p.downed || m.dragging || m.carrying || m.carryWant || m.leadP || m.gripBy || now < (m.stunUntil || 0) || bdFoge(m, now) || m.returning) return false;
  const step = bdVel(m, d, now) * dt, dd = dist(m.x, m.y, p.x, p.y), reach = d.big ? 1.7 : 1.3; m.ac = 0; m.wander = null;
  if (m.bF === 'ataca') {
    if (now < m.bEsp) { bdVira(m, p.x, p.y); return true; }
    if ((m.bMordeu && !m.atk) || now > m.bAte) { m.bF = 'anel'; m.bRec = now + BANDO.recua; m.path = null; }
    else if (dd > reach + 0.2) { chase(m, p.x, p.y, step * BANDO.corre, now); return true; }
    else return false;   /* chegou: a mordida é a de sempre (monsterThink) */
  }
  if (m.bF === 'finta') {
    if (now > m.bAte || dd <= BANDO.fintaD) { m.bF = 'anel'; m.bRec = now + BANDO.recua; m.path = null; }
    else { chase(m, p.x, p.y, step * BANDO.corre, now); return true; }
  }
  if (m.id === B.lider && now < B.uivo) { bdVira(m, p.x, p.y); return true; }   /* o alfa uiva parado */
  const n = B.n || 1, i = m.bSlot || 0, R = B.largo ? BANDO.anelFogo : BANDO.anel, r = R[0] + (R[1] - R[0]) * ((i * 0.37 + 0.2) % 1);
  let ang = B.rot + i * BD_TAU / n; const am = Math.atan2(m.y - p.y, m.x - p.x), da = bdAng(ang - am);
  if (Math.abs(da) > BANDO.passo && dd > 1) ang = am + Math.sign(da) * BANDO.passo;   /* dá a volta por fora, nunca corta pelo meio */
  let x = p.x + Math.cos(ang) * r, y = p.y + Math.sin(ang) * r;
  if (!canStand(x, y, 0, 0.3)) { x = p.x + Math.cos(ang) * (r - 1.5); y = p.y + Math.sin(ang) * (r - 1.5); if (!canStand(x, y, 0, 0.3)) { bdVira(m, p.x, p.y); return true; } }
  const ds = dist(m.x, m.y, x, y);
  if (ds > 0.3) chase(m, x, y, step * (now < (m.bRec || 0) ? BANDO.corre : ds > 2.5 ? BANDO.velLonge : BANDO.velAnel), now);
  if (ds < 1.2) bdVira(m, p.x, p.y);
  return true;
}

/* ---------- vara de javalis (v1.418): o macho defende as fêmeas; macho morto, elas fogem ---------- */
function bdVara(B, V, now) {
  const L = S.monsters[B.lider];
  if (L && L.hp > 0 && L.type === 'boar') { B.lx = L.x; B.ly = L.y; if (L.aggro) B.lAl = L.aggro; return; }
  if (B.caiu) return; B.caiu = 1;
  for (const m of V) { if (m.type !== 'boarf') continue; const pid = m.aggro && S.players[m.aggro] ? m.aggro : B.lAl && S.players[B.lAl] ? B.lAl : null, until = now + bdRnd(BANDO.vara.foge);
    m.flee = pid ? { from: pid, until } : { x: B.lx ?? m.x, y: B.ly ?? m.y, until }; m.aggro = null; m.taunt = null; m.socAl = null; m.wander = null; if (m.fna) m.fna.st = 'anda'; }
}
function bdVaraFerida(m, B, pid, now) {
  if (m.type !== 'boarf') return; const L = S.monsters[B.lider], q = S.players[pid];
  if (!L || L === m || !(L.hp > 0) || L.type !== 'boar' || !q || bdFoge(L, now) || L.gripBy || dist(L.x, L.y, m.x, m.y) > BANDO.vara.defende) return;
  if (L.aggro !== pid) { L.aggro = pid; L.returning = false; L.lostAt = 0; L.wander = null; L.socAl = null; if (L.fna) L.fna.st = 'anda'; }
}

/* ---------- enxame de ratazanas da peste (v1.418) ---------- */
function bdEnx(m) { const B = m && m.bando && S.bandos && S.bandos[m.bando]; return B && B.k === 'enxame' ? B : null; }
function bdNovato(p) { return !!(p && !p.dev && ((p.lvl || 1) <= 2 || (p.quests && p.quests.q_rat != null))); }
function bdCaido(p, now) { return !!(p && !p.dev && !p.carriedBy && (p.z || 0) < 0.5 && !(p.fl || 0) && (p.downed || now < (p.knockUntil || 0))); }
/* o que espanta as ratazanas: tocha acesa na mão do alvo ou de alguém colado nele, fogueira perto, ou o alvo dentro d'água */
function bdSusto(p) {
  const E = BANDO.enx; if (!p) return false;
  if (bdMolhado(WORLD.ground[tileAt(p.x, p.y)]) && !(p.z > 0)) return true;
  if (nearFire(p, E.fogoR)) return true;
  if (typeof pc5Tocha !== 'function') return false; if (pc5Tocha(p)) return true;
  for (const id in S.players) { const q = S.players[id]; if (q !== p && Math.abs(q.x - p.x) < E.tochaR && Math.abs(q.y - p.y) < E.tochaR && pc5Tocha(q) && dist(q.x, q.y, p.x, p.y) < E.tochaR) return true; }
  return false;
}
function bdEspanta(B, V, p, now) {
  for (const m of V) { m.flee = { from: p.id, until: now + bdRnd(BANDO.enx.espanta) }; m.aggro = null; m.bF = null; m.eProv = null; m.socAl = null; m.wander = null; m.path = null; gpRatoSai(m, now, 1000); }
  B.alvo = null; B.cobT = 0; B.calma = now + BANDO.enx.espanta[1] + 1500;
}
/* amanheceu: fogem de quem está perto e somem longe de todos */
function bdAmanhece(B, V, players, now) {
  B.alvo = null; B.cobT = 0;
  for (const m of V) { let perto = null, pd = 1e9; for (const p of players) { const dd = dist(m.x, m.y, p.x, p.y); if (dd < pd) { pd = dd; perto = p; } }
    m.eSome = m.eSome || now + bdRnd(BANDO.enx.toca);
    if (pd > BANDO.enx.some || now >= m.eSome) { delete S.monsters[m.id]; near(m.x, m.y, { t: 'mdie', id: m.id, d: 0 }); continue; }   /* longe de todos, ou depois de correr uns segundos (some na toca: o cliente a desenha afundando) */
    gpRatoSai(m, now); m.bF = null; m.aggro = null; m.eProv = null; m.socAl = null; m.wander = null; m.flee = { from: perto.id, until: now + 2500 }; }
}
function bdEnxSolta(B, V, p, now) {
  B.alvo = null; B.perdeT = 0; B.cobT = 0; B.calma = now + BANDO.enx.calma;
  for (const m of V) { m.bF = null; if (p && m.aggro === p.id) { m.aggro = null; m.lostAt = 0; } if (m.gp && !(p && p.gpMorto)) gpRatoSai(m, now); if (!m.gp && !m.atk && !m.aggro && !bdFoge(m, now)) { m.returning = true; m.path = null; } }
}
function bdEnxame(B, V, players, now) {
  const E = BANDO.enx;
  if (!bdNoite()) { bdAmanhece(B, V, players, now); return; }
  let p = B.alvo ? S.players[B.alvo] : null;
  if (!p) {
    B.alvo = null; if (now < (B.calma || 0)) return;
    for (const m of V) { const q = m.aggro && S.players[m.aggro]; if (q && !bdFoge(m, now) && bdVale(q, now) && !q.carriedBy && !bdSusto(q)) { p = q; break; } }   /* mexeram com uma: o enxame todo responde */
    if (!p) { let best = 99; for (const q of players) { if (!bdVale(q, now) || q.carriedBy || inSafe(q.x, q.y)) continue; let dq = 99;
        for (const m of V) { if (bdFoge(m, now) || m.returning) continue; const dd = bdVe(m, MON[m.type], q, now, 1, 1); if (dd < dq) dq = dd; }
        if (dq < best && !bdSusto(q)) { best = dq; p = q; } } }
    if (!p) return;
    B.alvo = p.id; B.perdeT = 0; B.cobT = 0;
    for (const m of V) { if (bdFoge(m, now)) continue; m.bF = 'roda'; m.bRec = now + Math.random() * 500; m.returning = false; m.wander = null; m.path = null; }
  }
  let ok = bdVale(p, now) && !p.carriedBy && !inSafe(p.x, p.y);
  if (ok) { let ve = false; for (const m of V) { const dq = dist(m.x, m.y, p.x, p.y); if (dq <= 16 && !inMist(p, m) && (dq < 4 || sightClear(m.x, m.y, p.x, p.y))) { ve = true; break; } }
    if (ve) B.perdeT = 0; else { B.perdeT = B.perdeT || now; if (now - B.perdeT >= E.perde) ok = false; } }
  if (!ok) { bdEnxSolta(B, V, p, now); return; }
  if (bdSusto(p)) { bdEspanta(B, V, p, now); return; }
  if (!B.sent || now >= (B.viraT || 0) || B.travou > 3) { B.sent = B.sent && (B.travou > 3 || Math.random() < 0.6) ? -B.sent : B.sent || (Math.random() < 0.5 ? 1 : -1); B.viraT = now + bdRnd(E.vira); B.travou = 0; }   /* a roda troca de lado de tempos em tempos */
  const caido = bdCaido(p, now); let nAt = 0; const livres = [];
  for (const m of V) { if (bdFoge(m, now)) continue;
    const pr = m.eProv && m.eProv.ate > now ? S.players[m.eProv.id] : null; if (pr && bdVale(pr, now) && !pr.downed) { m.aggro = pr.id; m.returning = false; continue; }   /* ferida por outro: essa se vira contra ele */
    m.eProv = null; m.returning = false; if (!caido) { m.aggro = p.id; m.lostAt = 0; } if (!m.bF) { m.bF = 'roda'; m.bRec = 0; }
    if (m.bF === 'ataca') nAt++; else if (now >= (m.bRec || 0) && !m.gp && now >= (m.stunUntil || 0) && !m.gripBy) livres.push(m); }
  if (caido) return;   /* derrubado ou caído: sobem nele (gpRato) */
  livres.sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y));
  for (const m of livres) { if (nAt >= E.morde) break; m.bF = 'ataca'; m.bAte = now + E.entraMs; m.bMordeu = 0; m.path = null; nAt++; }
}
/* o passo de uma ratazana do enxame com alvo; devolve true quando cuidou do movimento */
function bdRato(m, B, d, now, dt) {
  const p = S.players[B.alvo]; if (!p || now < (m.stunUntil || 0) || bdFoge(m, now) || m.gripBy || m.returning) return false;
  const E = BANDO.enx, caido = bdCaido(p, now), outro = m.aggro && m.aggro !== B.alvo && S.players[m.aggro];
  if (outro && (caido || (m.eProv && m.eProv.ate > now))) return false;   /* briga com quem a feriu (ou com quem veio acudir o caído) */
  m.ac = 0; m.wander = null;
  if (m.bF === 'ataca' && !caido) {
    if ((m.bMordeu && !m.atk) || now > m.bAte) { m.bF = 'roda'; m.bRec = now + bdRnd(E.volta); m.path = null; }
    else return false;   /* corre e morde: a mordida é a de sempre (monsterThink) */
  }
  /* corre em volta do alvo */
  const sent = B.sent || 1, r = E.rodaR[0] + (E.rodaR[1] - E.rodaR[0]) * ((m.id * 0.37) % 1) - (caido ? 0.5 : 0);   /* o enxame todo gira para o mesmo lado (ninguém bate de frente); o lado troca de tempos em tempos (bdEnxame) */
  const ang = Math.atan2(m.y - p.y, m.x - p.x) + sent * (dist(m.x, m.y, p.x, p.y) < r - 0.5 ? 0.15 : 0.8) /* colada no alvo: primeiro abre para fora, depois gira */, x = p.x + Math.cos(ang) * r, y = p.y + Math.sin(ang) * r;
  if (!canStand(x, y, 0, 0.3)) { B.travou = (B.travou || 0) + 1; bdVira(m, p.x, p.y); return true; }   /* parede ou água no caminho: o enxame vira para o outro lado (bdEnxame) */
  chase(m, x, y, bdVel(m, d, now) * dt * E.rodaVel, now);
  return true;
}
/* casa onde uma ratazana pode nascer: zona do Anel 1, alcançável, livre e longe de todo jogador */
function bdRatoLugar(x, y, longe, novatoR) {
  if (x < 2 || y < 2 || x > MAP_W - 3 || y > MAP_H - 3) return false; const z = ZONES[zoneAt(x, y)];
  if (!z || !BANDO.enx.zonas.includes(z.name) || !REACH[y * MAP_W + x] || !monStand(x, y, null)) return false;
  for (const id in S.players) { const q = S.players[id], dd = dist(x, y, q.x, q.y); if (dd < longe || (novatoR && dd < novatoR && bdNovato(q))) return false; }
  return true;
}
function bdGrupoRato(x, y, n) { const ids = [spawnAt('rat', x, y)], m0 = S.monsters[ids[0]]; for (let i = 1; i < n; i++) { const v = bdVaga(m0, ids); if (v) ids.push(spawnAt('rat', v[0], v[1])); } return ids; }
/* a cada BANDO.enx.cada: enxames da noite perto de quem joga, sumiço ao amanhecer, ratazanas soltas da missão */
function bdRatos(players, now) {
  const E = BANDO.enx, N = E.noite, M = E.missao, noite = bdNoite(); S.ratoT = now + E.cada;
  const enx = []; for (const id in S.bandos || {}) { const B = S.bandos[id]; if (B.k !== 'enxame') continue; const V = bdVivos(B); if (!V.length) continue; if (!noite) bdAmanhece(B, V, players, now); else enx.push(V[0]); }
  if (noite && now >= (S.ratoN || 0)) { S.ratoN = now + N.cada;
    if (enx.length < N.total && wildCount() < MAX_WILD + N.extra) for (const p of players) { if (p.dev || p.devHidden || (p.fl || 0) || bdNovato(p) || Math.random() > N.chance) continue;
      let n = 0; for (const L of enx) if (dist(L.x, L.y, p.x, p.y) < N.perto) n++; if (n >= N.porJogador) continue;
      for (let q = 0; q < 16; q++) { const a = Math.random() * BD_TAU, r = bdRnd(N.dist), x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r); if (!bdRatoLugar(x, y, N.longe, N.novato)) continue;
        const ids = bdGrupoRato(x, y, rint(E.tam[0], E.tam[1])); bdCria('enxame', ids); enx.push(S.monsters[ids[0]]); break; }
      if (enx.length >= N.total) break; } }
  for (const p of players) { if (!p.quests || p.quests.q_rat == null || p.dev) continue;   /* contrato Praga nos Celeiros: sempre há ratazanas soltas (mansas) nos campos perto de quem o tem, de dia e de noite */
    let n = 0; for (const id in S.monsters) { const m = S.monsters[id]; if (m.type === 'rat' && m.hp > 0 && !m.bando && Math.abs(m.x - p.x) < M.raio && Math.abs(m.y - p.y) < M.raio) n++; } if (n >= M.min) continue;
    for (let q = 0; q < 40; q++) { const a = Math.random() * BD_TAU, r = q < 16 ? bdRnd(M.dist) : M.dist[1] + Math.random() * (M.distMax - M.dist[1]), x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r); if (!bdRatoLugar(x, y, M.longe)) continue;
      bdGrupoRato(x, y, rint(M.grupo[0], M.grupo[1])); break; } }
}

function bdTique(B, players, now) {
  const V = bdVivos(B); if (!V.length) { delete S.bandos[B.id]; return; }
  if (B.k === 'alcateia') bdAlcateia(B, V, players, now); else if (B.k === 'pelotao') bdPelotao(B, V, players, now); else if (B.k === 'enxame') bdEnxame(B, V, players, now); else if (B.k === 'vara') bdVara(B, V, now);
}
function bdVarre(now) { S.bandoT = now + BANDO.varre; for (const id in S.bandos || {}) if (!bdVivos(S.bandos[id]).length) delete S.bandos[id]; }
/* devolve true quando o bando (ou o fogo, ou o sono) tomou conta do monstro neste passo */
function bdPensa(m, players, now, dt) {
  if (now >= (S.bandoT || 0)) bdVarre(now);
  const d = MON[m.type]; if (!d || d.dragon || m.colFera || !(m.hp > 0)) return false;   /* dragão e feras da arena ficam de fora */
  if (m.type === 'rat') m.calmUntil = Math.max(m.calmUntil || 0, now + 2000);   /* v1.418: ratazana não escolhe alvo sozinha; quem escolhe é o enxame (bdEnxame). A solta só revida */
  /* ferido por um jogador: pede socorro; quem estava no anel revida */
  if (m.bFer) { const pid = m.bFer; m.bFer = null; if (m.aggro === pid && S.players[pid]) { if (now >= (m.socT || 0)) bdSocorro(m, d, now); if (m.bF === 'anel') { m.bF = 'ataca'; m.bEsp = 0; m.bAte = now + BANDO.revida; m.bMordeu = 0; }
      const Bf = m.bando && S.bandos && S.bandos[m.bando]; if (Bf && Bf.k === 'vara') bdVaraFerida(m, Bf, pid, now);   /* v1.418: o macho defende a fêmea */
      else if (Bf && Bf.k === 'enxame') { if (pid !== Bf.alvo) m.eProv = { id: pid, ate: now + BANDO.enx.prov }; else if (m.bF === 'roda') { m.bF = 'ataca'; m.bAte = now + BANDO.enx.entraMs; m.bMordeu = 0; } } } }
  if (m.socAl && now >= m.socAl.t) { const q = S.players[m.socAl.id]; m.socAl = null; if (!m.aggro && !m.hib && !bdFoge(m, now) && bdVale(q, now) && !q.downed) { m.aggro = q.id; m.returning = false; m.lostAt = 0; m.wander = null; if (m.fna) m.fna.st = 'anda'; } }
  if (m.atk) return false;
  if (m.hib) {   /* urso dormindo o inverno */
    let ac = m.aggro ? S.players[m.aggro] : null;
    if (!ac) { if (bdEstacao() !== 'winter') { m.hib = 0; return false; } for (const p of players) if (bdVale(p, now) && !p.downed && dist(p.x, p.y, m.x, m.y) < BANDO.toca * (p.crouch ? 0.5 : 1)) { ac = p; break; } }
    if (!ac) { m.ac = 2; m.wander = null; return true; }
    m.hib = 0; m.ac = 0; m.aggro = ac.id; m.returning = false; m.furia = now + BANDO.furia; m.nextAtk = Math.max(m.nextAtk || 0, now + 600); m.bPara = now + 550; anim('m', m, 'atk_uivo', ac.x, ac.y, { ms: 600 }); return true;
  }
  if ((m._burnT || 0) > now || (m.est && (m.est.burn || 0) > now)) { if (bdFogo(m, d, players, now, dt)) return true; }
  if (now < (m.bPara || 0)) return true;   /* parado na pose do chamado */
  if (m.furia) { if (now > m.furia || !m.aggro) m.furia = 0; else { const p = S.players[m.aggro]; if (p && !p.downed && now >= (m.stunUntil || 0) && !m.gripBy && !bdFoge(m, now) && !m.returning && dist(m.x, m.y, p.x, p.y) > (d.big ? 1.7 : 1.3) + 0.2) { chase(m, p.x, p.y, bdVel(m, d, now) * dt * BANDO.furiaVel, now); m.ac = 0; m.wander = null; return true; } } }
  const B = m.bando && S.bandos && S.bandos[m.bando]; if (!B || B.k === 'solto') return false;
  if (now >= (B.prox || 0)) { let perto = false; for (const p of players) if (Math.abs(p.x - m.x) < BANDO.perto && Math.abs(p.y - m.y) < BANDO.perto) { perto = true; break; }
    B.prox = now + (perto || B.alvo ? BANDO.tique : BANDO.longe); if (perto || B.alvo) bdTique(B, players, now); }
  if (B.k === 'alcateia' && B.alvo && m.bF) return bdMembro(m, B, d, now, dt);
  if (B.k === 'enxame' && B.alvo && m.bF) return bdRato(m, B, d, now, dt);
  return false;
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  /* por dentro do golpe especial (46170), por fora da rotina dos bichos (39530) */
  Nae.gancho('monsterThink', 'bandos.pensa', function (next, m, players, now, dt) {
    if (BANDO.off) return next(m, players, now, dt);
    let feito = false; try { feito = bdPensa(m, players, now, dt); } catch (e) { m.bF = null; m.bando = null; console.warn('bandos', e); }
    if (feito) return;
    const r = next(m, players, now, dt);
    if (m.bF === 'ataca' && m.atk) m.bMordeu = 1;
    return r; }, 46168);
  /* o ponto único do dano de jogador em monstro: marca quem feriu (o pedido de socorro sai no próximo passo do monstro) */
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'bandos.ferido', function (next, p, m, mult, delay) { if (!BANDO.off && m && p && S.players[p.id] === p) m.bFer = p.id; return next(p, m, mult, delay); }, 46176);
  if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'bandos.ferido', function (next, p, m, dmg, crit, delay, hv) { if (!BANDO.off && m && p && S.players[p.id] === p) m.bFer = p.id; return next(p, m, dmg, crit, delay, hv); }, 46177);
  if (typeof spawnMonster === 'function') Nae.gancho('spawnMonster', 'bandos.nasce', function (next) {
    const n0 = S.nextMid, r = next(); if (BANDO.off || !r) return r;
    try { const m = S.monsters[n0]; if (m && S.nextMid === n0 + 1 && !m.bs) return bdNasce(m); } catch (e) { console.warn('bandos', e); } return r; }, 46171);
  /* v1.418: enxames da noite, sumiço ao amanhecer e ratazanas soltas da missão (a cada BANDO.enx.cada) */
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'bandos.ratos', function (next, ...a) { const r = next(...a); try { const now = now_(); if (!BANDO.off && now >= (S.ratoT || 0)) bdRatos(Object.values(S.players), now); } catch (e) { S.ratoT = now_() + 10000; console.warn('bandos', e); } return r; }, 46178);
  if (typeof spawnAt === 'function') Nae.gancho('spawnAt', 'bandos.bastiao', function (next, type, x, y, extra) {
    const id = next(type, x, y, extra); if (BANDO.off || !extra || !extra.bs) return id;
    try { bdBastiao(S.monsters[id]); } catch (e) { console.warn('bandos', e); } return id; }, 46172);
}

/* ---------- cliente ---------- */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  /* o alfa é desenhado maior; alfa e líder de pelotão têm mais vida que o tipo (acerta a vida máxima de quem olha) */
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'bandos.alfa', function (next, ctx, e, sx, sy, now) {
    const f = (e && e.flags) || 0; if (!(f & (BD_ALFA | BD_LIDER)) || !MON[e.type]) return next(ctx, e, sx, sy, now);
    const mh = Math.round(MON[e.type].hp * (f & BD_ALFA ? BANDO.alfaVida : BANDO.liderVida)); if (e.maxHp !== mh) e.maxHp = mh;
    if (!(f & BD_ALFA) || !ctx || !ctx.save) return next(ctx, e, sx, sy, now);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(BANDO.alfaEscala, BANDO.alfaEscala); ctx.translate(-sx, -sy); BANDO._alfa = 1;   /* v1.418: o alfa tem modelo próprio (mais escuro, colar maior) */
    try { return next(ctx, e, sx, sy, now); } finally { BANDO._alfa = 0; ctx.restore(); } }, 46173);
  /* gente não uiva: o chamado de socorro é a arma erguida (pose 'warcry' que já existe) */
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'bandos.chamado', function (next, type, f, atk, dir, hurt, ak, lost) {
    if (ak === 'atk_uivo' && typeof MON_LOOK !== 'undefined' && MON_LOOK[type]) ak = 'warcry';
    if (BANDO._alfa && type === 'wolf') type = 'wolf_alfa';
    return next(type, f, atk, dir, hurt, ak, lost); }, 46174);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'bandos.progEvent', function (next, m, now) {
    if (m.t === 'bdapaga') { const e = G.monsters && G.monsters[m.id]; if (e) e.burnUntil = 0; return true; }
    return next(m, now); }, 46175);
}
