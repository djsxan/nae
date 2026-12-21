// ============================================================
//  ASTECAS (v1.392.0, etapa 7 do equipamento histórico, entrega 2). Resumo do dono de 21/12 (etapa 7, Américas).
//  O império mexica, de 1428 a 1521, no vale do México. Quatro conjuntos: duas elites, como o Templário e o Hospitalário.
//    · Macehual (20%): faixa de cabeça, ichcahuipilli curto, maxtlatl, cactli e braçadeiras de couro. O ichcahuipilli: gasta
//      20% mais devagar.
//    · Cuextecatl (30%): chapéu cônico huasteca, traje huasteca sobre ichcahuipilli, pernas do traje, com o cactli e as
//      braçadeiras. O traje: +10% de dano com macuahuitl.
//    · Guerreiro-jaguar (45%): elmo de jaguar, traje de jaguar, pernas do traje, cactli de capitão e punhos de couro e ouro.
//      O traje: +10% de dano em alvo atordoado ou caído.
//    · Guerreiro-águia (45%): elmo de águia, traje de águia, pernas do traje, cactli de capitão e punhos. O traje: correndo,
//      o primeiro golpe causa +15%. Temperadas: 55%.
//    · Macuahuitl (sangra ×1,5, estocada ×0,5), tepoztopilli (duas mãos; o golpe lateral sangra ×1,5), cuauhololli (atordoa
//      ×2) e o atlatl: propulsor que lança dardos de atlatl (alcance 14, dano ×1,3, fura 20% da armadura).
//    · Chimalli (médio). Dois estandartes de costas (só aparência, no lugar da capa). Focos de Fogo: incensário de copal,
//      broca do Fogo Novo e o Xiuhcoatl. Veste do sacerdote.
//  Visita das Américas do Mercador do Mar. Elite e armas de mão: Forja.
// ============================================================
const AZT = { gasta: 0.2, macua: 1.1, jaguar: 1.1, aguia: 1.15, fura: 0.2, cor: { branco: '#ece6d6', brancoE: '#c8bfa8', turq: '#2aa89a', turqE: '#16685e', verm: '#b8281e', vermE: '#6a140e', jag: '#d8a23a', jagE: '#2a1c10', aguia: '#6a4a2a', aguiaC: '#e8e0cc', bico: '#e0b030', ouro: '#d0a83a', ouroE: '#8a6a1e', couro: '#7a4a26', couroE: '#3a2414', quetzal: '#1e9a6a', obs: '#141218' } };
if (typeof POVOS !== 'undefined') POVOS.astecas = { n: 'Astecas', ic: '🦅' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = '1428 a 1521', RG = 'vale do México', gs = 'Traço: gasta 20% mais devagar.', mc = 'Traço: +10% de dano com macuahuitl.', jg = 'Traço: +10% de dano em alvo atordoado ou caído.', ag = 'Traço: correndo, o primeiro golpe causa +15%.';
  povoPecas({ povo: 'astecas',
    p: {
      pc_az_faixa: ['cabeca', 'pano', 'Faixa de cabeça asteca', '🎗️', 'recruta', ['az1'], 0.2],
      pc_az_ichca: ['tronco', 'pano', 'Ichcahuipilli curto', '🦺', 'recruta', ['az1'], 0.2],
      pc_az_maxtlatl: ['pernas', 'pano', 'Maxtlatl', '🩲', 'recruta', ['az1'], 0.2],
      pc_az_cactli: ['pes', 'couro', 'Cactli', '🩴', 'recruta', ['az1', 'az2'], 0.2],
      pc_az_conico: ['cabeca', 'pano', 'Chapéu cônico huasteca', '🎓', 'soldado', ['az2'], 0.3],
      pc_az_huasteca: ['tronco', 'pano', 'Traje huasteca sobre ichcahuipilli', '🥋', 'soldado', ['az2'], 0.3],
      pc_az_huastecap: ['pernas', 'pano', 'Pernas do traje huasteca', '👖', 'soldado', ['az2'], 0.3],
      pc_az_elmoj: ['cabeca', 'couro', 'Elmo de jaguar', '🐆', 'elite', ['az3'], 0.45],
      pc_az_trajej: ['tronco', 'couro', 'Traje de jaguar sobre ichcahuipilli', '🐆', 'elite', ['az3'], 0.45],
      pc_az_pernasj: ['pernas', 'couro', 'Pernas do traje de jaguar', '👖', 'elite', ['az3'], 0.45],
      pc_az_elmoa: ['cabeca', 'couro', 'Elmo de águia', '🦅', 'elite', ['az4'], 0.45],
      pc_az_trajea: ['tronco', 'couro', 'Traje de águia sobre ichcahuipilli', '🦅', 'elite', ['az4'], 0.45],
      pc_az_pernasa: ['pernas', 'couro', 'Pernas do traje de águia', '👖', 'elite', ['az4'], 0.45],
      pc_az_cactlic: ['pes', 'couro', 'Cactli de capitão', '🩴', 'elite', ['az3', 'az4'], 0.45],
      pc_az_punhos: ['maos', 'couro', 'Punhos de couro e ouro', '🧤', 'elite', ['az3', 'az4'], 0.45],
      pc_az_sacerdote: ['cabeca', 'pano', 'Toucado de sacerdote asteca', '🪶', 'ritual', []],
      pc_az_xicolli: ['tronco', 'pano', 'Xicolli', '🥻', 'ritual', []] },
    conj: { az1: 'Macehual', az2: 'Cuextecatl', az3: 'Guerreiro-jaguar', az4: 'Guerreiro-águia' },
    temperada: ['pc_az_elmoj', 'pc_az_trajej', 'pc_az_pernasj', 'pc_az_elmoa', 'pc_az_trajea', 'pc_az_pernasa', 'pc_az_cactlic', 'pc_az_punhos'],
    genero: { pc_az_pernasj: 'temperadas', pc_az_pernasa: 'temperadas', pc_az_punhos: 'temperados' },
    tambem: { pc_bracadeiras: ['Macehual', 'Cuextecatl'] },
    traco: { pc_az_ichca: gs, pc_az_huasteca: mc, pc_az_trajej: jg, pc_az_trajej_t: jg, pc_az_trajea: ag, pc_az_trajea_t: ag },
    rec: {
      pc_az_faixa: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_az_ichca: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_az_maxtlatl: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_az_cactli: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_az_conico: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_az_huasteca: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_az_huastecap: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_az_elmoj: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_trajej: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_pernasj: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_elmoa: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_trajea: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_pernasa: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_cactlic: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_az_punhos: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_az_sacerdote: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_az_xicolli: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_az_faixa: [E, RG, 'Faixa vermelha amarrada na testa. O macehual, o homem comum, treinava para a guerra desde jovem na casa dos moços do seu bairro.'],
      pc_az_ichca: [E, RG, 'O ichcahuipilli: colete de algodão acolchoado, da grossura de dois dedos, que parava flecha e dardo. Os espanhóis largaram as armaduras de ferro e vestiram estes.'],
      pc_az_maxtlatl: [E, RG, 'A tanga asteca: uma faixa longa de algodão enrolada na cintura, com as pontas bordadas caindo na frente e atrás.'],
      pc_az_cactli: [E, RG, 'Sandálias de fibra de agave ou de couro, com tiras no tornozelo.'],
      pc_az_conico: [E, RG, 'O chapéu alto e pontudo dos huastecas, povo do golfo que os mexicas venceram e cujo traje viraram prêmio de guerra.'],
      pc_az_huasteca: [E, RG, 'Traje dado a quem capturava dois inimigos, com o chapéu cônico dos huastecas. Cobria o corpo inteiro, por cima do ichcahuipilli.'],
      pc_az_huastecap: [E, RG, 'As pernas do traje huasteca, do mesmo pano do corpo, até os tornozelos.'],
      pc_az_elmoj: [E, RG, 'A cabeça do jaguar, com o rosto do guerreiro aparecendo na boca aberta do bicho.'],
      pc_az_trajej: [E, RG, 'Ordem de guerreiros que vestiam a pele do jaguar, ganha ao capturar quatro inimigos.'],
      pc_az_pernasj: [E, RG, 'As pernas do traje de jaguar, inteiras, com as manchas até os pés.'],
      pc_az_elmoa: [E, RG, 'O elmo em forma de cabeça de águia, com o bico aberto em volta do rosto.'],
      pc_az_trajea: [E, RG, 'Ordem de guerreiros do Sol, com elmo em forma de bico de águia e o traje coberto de penas.'],
      pc_az_pernasa: [E, RG, 'As pernas do traje de águia, de penas marrons e brancas.'],
      pc_az_cactlic: [E, RG, 'Sandálias de capitão, de couro, com a proteção alta no calcanhar e os enfeites de ouro.'],
      pc_az_punhos: [E, RG, 'Punhos de couro com faixas de ouro, dados pelo imperador aos guerreiros das ordens.'],
      pc_az_sacerdote: [E, RG, 'Os sacerdotes astecas usavam o cabelo comprido e um toucado de papel de amate e penas brancas.'],
      pc_az_xicolli: [E, RG, 'O xicolli: casaco curto sem mangas, com franja, que só os sacerdotes e os nobres podiam usar.'] } });
  povoArmas({
    macuahuitl: { w: { n: 'Macuahuitl', reach: 1.0, dmg: 1.1, spd: 1.05, arc: 1.0, price: 150, icon: '🗡️', base: 'sword', bleed: 1.5, stabK: 0.5 }, kg: 1.8, cor: AZT.cor.obs, forja: { ore: 2, log: 2 },
      desc: 'Uma pá de madeira com fios de obsidiana nas duas bordas. O corte sangra ×1,5; a estocada bate só ×0,5. Uma mão.',
      hist: { povo: 'astecas', epoca: E, regiao: RG, frase: 'Uma pá de madeira com fios de obsidiana, mais afiados que o aço.' } },
    tepoztopilli: { w: { n: 'Tepoztopilli', reach: 1.5, dmg: 0.9, spd: 1.2, arc: 0.9, two: 1, price: 170, icon: '🔱', base: 'halberd', latSangra: 1.5 }, kg: 3, cor: AZT.cor.obs, forja: { ore: 3, log: 2 },
      desc: 'Lança de cabeça larga com fios de obsidiana dos dois lados, para cortar e estocar. O golpe lateral sangra ×1,5. Duas mãos.',
      hist: { povo: 'astecas', epoca: E, regiao: RG, frase: 'Lança de ponta larga com fios de obsidiana, para cortar e estocar.' } },
    cuauhololli: { w: { n: 'Cuauhololli', reach: 0.85, dmg: 1.05, spd: 1.0, arc: 0.85, price: 100, icon: '🏏', base: 'mace', stunK: 2, noSev: 1 }, kg: 2, cor: '#5a3a1e', forja: { hardwood: 2 },
      desc: 'Maça de madeira com a cabeça em bola. Atordoa duas vezes mais que as outras armas. Uma mão.',
      hist: { povo: 'astecas', epoca: E, regiao: RG, frase: 'Maça de madeira com cabeça em bola.' } } });
  if (typeof ARREM !== 'undefined') {
    ARREM.atlatl = { n: 'Atlatl', item: 'wp_atlatl', mun: ['dardo_atl'], reload: 1300, alc: 14, v: 21, dano: { dardo_atl: 1.3 }, anim: 'arr_lanca', solta: 330, fura: AZT.fura, semMun: 'O atlatl precisa de dardos de atlatl.', acao: 'Lança um dardo com o atlatl' };
    WEAPONS.atlatl = { n: 'Atlatl', reach: 0.75, dmg: 0.4, spd: 0.9, arc: 0.7, k: 'wp_atlatl', price: 60, icon: '🪃', noSev: 1, model: 'atlatl', arr: 1, base: 'dagger' };
    LOOT.wp_atlatl = { name: 'Atlatl', price: 60, icon: '🪃', color: '#8a6a3a', wpn: 'atlatl', desc: 'Propulsor de madeira: uma tábua com um gancho na ponta, que alonga o braço e lança o dardo com mais força. Alcance 14, recarga 1,3 s, dano ×1,3; o dardo fura 20% da armadura. Gasta dardos de atlatl (leve até 4). Use para empunhar (ou O troca de arma).' };
    LOOT.dardo_atl = { name: 'Dardos de atlatl', price: 20, icon: '🔱', color: '#a88a5a', desc: 'Dardos compridos com penas atrás e ponta de obsidiana. Munição do atlatl; não contam como dardo de mão. Leve até 4.' };
    if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { wp_atlatl: 0.4, dardo_atl: 0.3 }); if (typeof WPN_KG !== 'undefined') WPN_KG.atlatl = 0.4; if (typeof USE !== 'undefined') USE.atlatl = { name: 'Atlatl', cat: 'Armas', K: 300, desc: 'Dardos de atlatl que acertam: mais dano com o atlatl.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA.dardo_atl = 4;
    histPoe('wp_atlatl', { povo: 'astecas', epoca: E, regiao: RG, frase: 'Propulsor que alonga o braço e lança o dardo com mais força.' }); histPoe('dardo_atl', { povo: 'astecas', epoca: E, regiao: RG, frase: 'O dardo do atlatl, o tlacochtli, tinha a ponta de obsidiana e penas para voar reto.' }); if (typeof histBases === 'function') histBases(); }
  povoEscudos({ esc_chimalli: { n: 40, kg: 3, tam: 'medio', nome: 'Chimalli', preco: 80, cor: AZT.cor.verm, desc: 'Redondo, de varas trançadas cobertas de couro e pintadas, com a franja de penas embaixo. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'astecas', degrau: 'soldado', epoca: E, regiao: RG, frase: 'Os chimalli dos guerreiros mostravam o desenho da ordem e do bairro; os de penas eram presentes de luxo.' } } });
  /* estandartes de costas: no lugar da capa, só aparência; qualquer um compra */
  if (typeof CLOAKS !== 'undefined') { for (const [n, k, nome, tone, preco, est, desc, frase] of [[36, 'est_quetzal', 'Estandarte de penas de quetzal', AZT.cor.quetzal, 120, 'az_quetzal', 'um leque redondo de penas verdes de quetzal no alto de um mastro curto', 'Os capitães astecas levavam nas costas armações de penas, que mostravam de longe onde estava cada um na batalha.'], [37, 'est_pamitl', 'Estandarte de bandeira (pamitl)', AZT.cor.verm, 80, 'az_pamitl', 'uma bandeirinha de pano vermelho e branco presa num mastro curto', 'O pamitl era a bandeira das costas: pano pintado numa vara, para o grupo achar o seu chefe.']]) {
    CLOAKS[n] = { k, n: nome, tone, price: preco, est }; if (typeof CLOAK_BY_ITEM !== 'undefined') CLOAK_BY_ITEM[k] = n; LOOT[k] = { name: nome, price: preco, icon: '🚩', color: tone, kg: 1.5, desc: 'Estandarte de costas asteca: ' + desc + '. Vai nas costas, no lugar da capa, e é só aparência. Clique para levar ou tirar.' }; if (typeof ITEM_KG !== 'undefined') ITEM_KG[k] = 1.5; histPoe(k, { povo: 'astecas', epoca: E, regiao: RG, frase }); } }
  povoFocos({
    foco_copal: { como: 'wand', el: 'fire', nome: 'Incensário de copal', preco: 10, ic: '🏺', cor: '#c8784a', desc: 'Foco de Mago (no lugar da varinha): concha de barro com cabo comprido, com brasa e resina de copal queimando. +10% de dano mágico, +10 de mana; elemento Fogo (+10 de força).',
      hist: { povo: 'astecas', degrau: 'recruta', epoca: E, regiao: RG, frase: 'O copal, resina de árvore, queimava em todas as festas; a fumaça branca levava as preces aos deuses.' } },
    foco_broca: { como: 'wand_fine', el: 'fire', nome: 'Broca do Fogo Novo', preco: 28, ic: '🔥', cor: '#8a5a2a', desc: 'Foco de Mago: a vareta e a tábua de fazer fogo, com a brasa acesa no furo. +20% de dano mágico, +20 de mana; elemento Fogo (+10 de força).',
      hist: { povo: 'astecas', degrau: 'soldado', epoca: E, regiao: RG, frase: 'A cada 52 anos, todos os fogos se apagavam e um sacerdote acendia o Fogo Novo, de onde a cidade inteira voltava a acender os seus.' } },
    foco_xiuhcoatl: { como: 'wand_arcane', el: 'fire', nome: 'Xiuhcoatl', preco: 90, ic: '🐍', cor: '#2aa89a', desc: 'Foco de Mago: a serpente de fogo, de turquesa, com a cauda em chamas. +30% de dano mágico, +35 de mana; elemento Fogo (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para a serpente de turquesa: o Xiuhcoatl.',
      hist: { povo: 'astecas', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'A serpente de fogo, arma do deus Huitzilopochtli.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_az_faixa: 2, pc_az_ichca: 2, pc_az_maxtlatl: 2, pc_az_cactli: 3, pc_az_conico: 2, pc_az_huasteca: 2, pc_az_huastecap: 2, pc_az_sacerdote: 1, pc_az_xicolli: 1, esc_chimalli: 1, foco_copal: 3, foco_broca: 2, est_quetzal: 1, est_pamitl: 2, wp_atlatl: 2, dardo_atl: 24 },
    smith: { wp_macuahuitl: 2, wp_tepoztopilli: 2, wp_cuauhololli: 2, pc_az_elmoj: 1, pc_az_trajej: 1, pc_az_pernasj: 1, pc_az_elmoa: 1, pc_az_trajea: 1, pc_az_pernasa: 1, pc_az_cactlic: 1, pc_az_punhos: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  if (typeof S !== 'undefined') {
    /* ichcahuipilli curto: gasta 20% mais devagar */
    if (typeof pc4Gasta === 'function') Nae.gancho('pc4Gasta', 'astecas.ichca', function (next, p, part) { if (pc4Peca(p, part) === 'pc_az_ichca' && Math.random() < AZT.gasta) return; return next(p, part); }, 44068);
    /* traje huasteca: +10% com macuahuitl. Traje de águia: correndo, o primeiro golpe +15% (vale de novo depois de parar de correr) */
    if (typeof playerStrike === 'function') Nae.gancho('playerStrike', 'astecas.golpe', function (next, p, k, ...r) { const a0 = p && p.atk, x = next(p, k, ...r), A = p && p.atk; if (!A || A === a0) return x; try { if (A.wpn === 'macuahuitl' && bzUsa(p, 'tronco', /^pc_az_huasteca$/)) A.wdmg *= AZT.macua; if (p.running && !p._azAg && bzUsa(p, 'tronco', /^pc_az_trajea/)) { A.wdmg *= AZT.aguia; p._azAg = 1; } } catch (e) { } return x; }, 44069);
    if (typeof bowTick === 'function') Nae.gancho('bowTick', 'astecas.corrida', function (next, p, now, dt) { if (p && !p.running) p._azAg = 0; return next(p, now, dt); }, 44070);
    /* traje de jaguar: +10% em alvo atordoado ou caído (jogador ou monstro) */
    const azCaido = (q, now) => !!q && (q.downed || now < (q.stunUntil || 0) || now < (q.knockUntil || 0));
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'astecas.jaguar', function (next, p, q, A, now) { const v = S._azJ; S._azJ = p && azCaido(q, now) && bzUsa(p, 'tronco', /^pc_az_trajej/) ? p : null; try { return next(p, q, A, now); } finally { S._azJ = v; } }, 44071);
    if (typeof roll === 'function') Nae.gancho('roll', 'astecas.jaguar', function (next, p, mult, tgt, ...r) { let m = mult; try { const now = now_(); if (p && (S._azJ === p || (tgt && S.monsters && S.monsters[tgt.id] === tgt && azCaido(tgt, now) && bzUsa(p, 'tronco', /^pc_az_trajej/)))) m = (m == null ? 1 : m) * AZT.jaguar; } catch (e) { } return next(p, m, tgt, ...r); }, 44072);
    /* o dardo do atlatl fura 20% da armadura */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'astecas.atlatl', function (next, A, p, q, k, ...r) { if (!A || A.arr !== 'atlatl' || k !== 'p' || !q) return next(A, p, q, k, ...r); const v = q._armPen; q._armPen = AZT.fura; try { return next(A, p, q, k, ...r); } finally { q._armPen = v || 0; } }, 44073);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'astecas.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e40')) { L.shield = 'chimalli'; L.shieldC = AZT.cor.verm; } return L; }, 44074);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'astecas.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_az_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_az_/.test(P.pernas || '')) R.legs = R.skin; { const tr = { pc_az_huastecap: AZT.cor.verm, pc_az_pernasj: AZT.cor.jag, pc_az_pernasa: AZT.cor.aguia, pc_az_pernasj_t: '#9aa0aa', pc_az_pernasa_t: '#8a92a0' }[P.pernas]; if (tr && typeof tone === 'function') R.trunks = tone(tr); } if (/^pc_az_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44075);
  /* o dardo do atlatl em voo: haste comprida, ponta preta e as penas atrás */
  if (typeof G !== 'undefined' && typeof bowEvent === 'function' && typeof drawBowTop === 'function') {
    Nae.gancho('bowEvent', 'astecas.voo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'atlatl') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now }; return true; } return next(m, now); }, 44076);
    Nae.gancho('drawBowTop', 'astecas.voo', function (next, ctx, now) { next(ctx, now); const L = Object.values(G.arrPed || {}).filter(a => a.ak === 'atlatl'); if (!L.length) return; const ox = G.view.ox, oy = G.view.oy, P = (A, t) => { const p = iso(A.x + A.vx * t, A.y + A.vy * t); return [p.sx + ox, p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25]; }; ctx.save(); ctx.lineCap = 'round';
      for (const A of L) { const t = (now - A.t0) / 1000, [x, y] = P(A, t), [x2, y2] = P(A, t + 0.02); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y, x2 - x)); ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.fillStyle = '#1a1820'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(5, -1.2); ctx.lineTo(5, 1.2); ctx.fill(); ctx.fillStyle = '#c8402a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6.5, 0); ctx.lineTo(-10, s * 2); ctx.lineTo(-9, 0); ctx.fill(); } ctx.restore(); } ctx.restore(); }, 44077);
  }
}

/* ---------------- ARMAS, ESCUDO, ESTANDARTES E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'astecas.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['macuahuitl', 'tepoztopilli', 'cuauhololli', 'atlatl'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = AZT.cor;
  const g = new THREE.Group(), W = { obj: g }, { cil } = formaArma(g, S), md = mat('#6e4a2a', 'wood'), ob = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.obs).convertSRGBToLinear(), roughness: 0.12, metalness: 0.05 });
  /* dentes de obsidiana nas duas bordas de uma lâmina de madeira, de y0 a y1, meia-largura w */
  const dentes = (y0, y1, w, n) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / n; for (const s of [-1, 1]) { const o = mesh(boxG(0.03 * S, 0.034 * S, 0.006 * S), ob, s * (w + 0.008) * S, y * S, 0); o.rotation.z = PI / 4; g.add(o); } } };
  if (k === 'macuahuitl') { cil(0.018, 0.02, 0.22, md, 0, 0.06, 0, 10); g.add(mesh(boxG(0.09 * S, 0.66 * S, 0.02 * S), md, 0, -0.38 * S, 0)); dentes(-0.1, -0.68, 0.045, 9); g.add(mesh(cylG(0.02 * S, 0.02 * S, 0.02 * S, 10), mat('#c8b48a', 'leather'), 0, 0.17 * S, 0)); return W; }
  if (k === 'tepoztopilli') { cil(0.017, 0.019, 1.5, md, 0, 0.05, 0, 10); g.add(mesh(boxG(0.075 * S, 0.34 * S, 0.018 * S), md, 0, -0.86 * S, 0)); { const c = mesh(coneG(0.0375 * S, 0.08 * S, 4), md, 0, -1.07 * S, 0); c.rotation.x = PI; c.scale.z = 0.25; g.add(c); } dentes(-0.72, -1.02, 0.037, 6); return W; }
  if (k === 'cuauhololli') { cil(0.016, 0.018, 0.55, md, 0, -0.08, 0, 10); g.add(mesh(sphG(0.065 * S), mat('#4a2e16', 'wood'), 0, -0.4 * S, 0)); for (const y of [0.1, 0.13]) g.add(mesh(new THREE.TorusGeometry(0.018 * S, 0.004 * S, 5, 12).rotateX(PI / 2), mat(C.verm, 'cloth'), 0, y * S, 0)); return W; }
  /* atlatl: tábua estreita com o gancho na ponta e as duas alças para os dedos, e o dardo encaixado */
  g.add(mesh(boxG(0.035 * S, 0.55 * S, 0.014 * S), md, 0, -0.22 * S, 0)); g.add(mesh(boxG(0.014 * S, 0.03 * S, 0.03 * S), mat('#4a2e16', 'wood'), 0, -0.48 * S, 0.02 * S)); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.016 * S, 0.004 * S, 5, 12), mat('#c8b48a', 'shell'), s * 0.03 * S, 0.0, 0.004 * S)); return W;
}, 43731);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsaz = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'chimalli') return _bsaz(L, S, accM, trimM);
  /* redondo, vermelho com o anel branco e os desenhos de turquesa, e a franja de penas embaixo */
  const g = new THREE.Group(), PI = Math.PI, C = AZT.cor, M = (h, r = 0.8) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), R0 = 0.26, z0 = 0.05;
  { const o = mesh(cylG(R0 * S, R0 * S, 0.02 * S, 36), M(C.verm), 0, 0.06 * S, z0 * S); o.rotation.x = PI / 2; o.castShadow = true; g.add(o); }
  { const o = mesh(new THREE.TorusGeometry(0.18 * S, 0.022 * S, 6, 36), M(C.branco), 0, 0.06 * S, (z0 + 0.012) * S); g.add(o); } { const o = mesh(cylG(0.09 * S, 0.09 * S, 0.006 * S, 30), M(C.turq), 0, 0.06 * S, (z0 + 0.013) * S); o.rotation.x = PI / 2; g.add(o); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, o = mesh(boxG(0.04 * S, 0.018 * S, 0.006 * S), M(C.ouro, 0.5), Math.cos(a) * 0.13 * S, (0.06 + Math.sin(a) * 0.13) * S, (z0 + 0.014) * S); o.rotation.z = a; g.add(o); }
  { const o = mesh(new THREE.TorusGeometry(R0 * S, 0.012 * S, 6, 40), M(C.ouroE, 0.5), 0, 0.06 * S, z0 * S); g.add(o); }
  for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.16, o = mesh(boxG(0.04 * S, 0.16 * S, 0.006 * S), M(i % 2 ? C.quetzal : C.turq), Math.cos(a) * R0 * S, (0.06 + Math.sin(a) * R0 - 0.07) * S, (z0 - 0.004) * S); o.rotation.z = a + PI / 2; g.add(o); }
  g.add(mesh(boxG(0.03 * S, 0.3 * S, 0.02 * S), M('#5a3a1e'), 0, 0.06 * S, -0.004 * S)); return g; }; }
/* os dois estandartes de costas (o desenho das casas fica em js/estandartes.js) */
if (typeof buildHumanoid === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildHumanoid', 'astecas.estandartes', function (next, L, opts) { const R = next(L, opts); try { const id = L && L.estand; if ((id === 'az_quetzal' || id === 'az_pamitl') && R && R.chest) { const S = (opts && opts.scale) || 1, g = new THREE.Group(), PI = Math.PI, C = AZT.cor, M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.9, side: THREE.DoubleSide }), add = (ge, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(ge, m); o.position.set(x * S, y * S, z * S); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.013 * S, 0.016 * S, 0.95 * S, 8), mat('#5a3d24', 'wood'), 0, 0.475, 0); add(new THREE.CylinderGeometry(0.03 * S, 0.026 * S, 0.12 * S, 10), mat('#4a2e1a', 'leather'), 0, 0.05, 0); const T = new THREE.Group(); T.position.y = 0.92 * S; g.add(T); let onda = null;
  if (id === 'az_quetzal') { /* o leque redondo de penas verdes, com o miolo de ouro */ for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, o = new THREE.Mesh(new THREE.BoxGeometry(0.06 * S, 0.3 * S, 0.006 * S), M(i % 2 ? C.quetzal : '#127a52')); o.position.set(Math.cos(a) * 0.14 * S, Math.sin(a) * 0.14 * S + 0.12 * S, 0); o.rotation.z = a - PI / 2; T.add(o); } { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * S, 0.07 * S, 0.02 * S, 24), mat(C.ouro, 'gold')); o.rotation.x = PI / 2; o.position.y = 0.12 * S; o.position.z = 0.006 * S; T.add(o); } { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * S, 0.035 * S, 0.022 * S, 18), M(C.verm)); o.rotation.x = PI / 2; o.position.y = 0.12 * S; o.position.z = 0.012 * S; T.add(o); } }
  else { /* a bandeirinha: pano vermelho com a faixa branca e a franja, presa ao mastro */ const P = new THREE.Group(); P.position.set(0.0, -0.02 * S, 0); T.add(P); const pn = new THREE.Mesh(new THREE.PlaneGeometry(0.3 * S, 0.2 * S, 6, 2), M(C.verm)); pn.position.x = 0.16 * S; P.add(pn); const b = new THREE.Mesh(new THREE.PlaneGeometry(0.3 * S, 0.05 * S), M(C.branco)); b.position.set(0.16 * S, 0, 0.002 * S); P.add(b); for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.02 * S, 0.06 * S, 0.004 * S), M(i % 2 ? C.branco : C.turq)); f.position.set((0.03 + i * 0.043) * S, -0.13 * S, 0); P.add(f); } onda = (f, anda) => { P.rotation.y = Math.sin(f) * (anda ? 0.35 : 0.08); }; }
  g.position.set(0, -0.2 * S, -0.185 * S); g.rotation.x = -0.1; R.chest.add(g); R.estG = g; R.estS = S; R.estA = { gira: T, eixo: 'z', k: 0.12, onda }; } } catch (e) { console.warn('estandarte asteca', e); } return R; }, 44078);
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#fff0c8', 'gem', { emissive: '#ff8a2a', emissiveIntensity: 1.6 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); };
  Object.assign(FOCO_DES, {
    foco_copal(g, S) { const z0 = 0.05, PI = Math.PI, ba = mat('#c8784a', 'cloth'); g.add(mesh(cylG(0.012 * S, 0.015 * S, 0.24 * S, 9), ba, 0, -0.04 * S, z0 * S)); /* a concha de barro furada e a brasa com a fumaça branca */ { const o = mesh(sphG(0.055 * S, 14, 10, 0, 2 * PI, PI / 2, PI / 2), ba, 0, -0.18 * S, z0 * S); o.rotation.x = PI; g.add(o); } g.add(mesh(sphG(0.03 * S), mat('#ffb050', 'gem', { emissive: '#ff6a1a', emissiveIntensity: 1.5 }), 0, -0.17 * S, z0 * S)); for (let i = 0; i < 4; i++) g.add(mesh(sphG((0.02 + i * 0.006) * S), mat('#f0ece4', 'cloth', { transparent: true, opacity: 0.55 - i * 0.1 }), Math.sin(i * 1.7) * 0.02 * S, (-0.25 - i * 0.04) * S, z0 * S)); faisca(g, S, [[0.08, -0.2], [-0.07, -0.26]], z0); },
    foco_broca(g, S) { const z0 = 0.05; g.add(mesh(cylG(0.008 * S, 0.009 * S, 0.34 * S, 8), mat('#8a6a3e', 'wood'), 0, -0.07 * S, z0 * S)); /* a tábua atravessada embaixo, com o furo em brasa */ g.add(mesh(boxG(0.16 * S, 0.03 * S, 0.05 * S), mat('#6a4a2a', 'wood'), 0, -0.25 * S, z0 * S)); g.add(mesh(sphG(0.016 * S), mat('#ffd080', 'gem', { emissive: '#ff5a10', emissiveIntensity: 1.8 }), 0, -0.235 * S, (z0 + 0.02) * S)); for (const y of [0.04, 0.08]) g.add(mesh(new THREE.TorusGeometry(0.011 * S, 0.003 * S, 5, 12).rotateX(Math.PI / 2), mat(AZT.cor.verm, 'cloth'), 0, y * S, z0 * S)); faisca(g, S, [[0.06, -0.28], [-0.05, -0.3], [0.02, -0.33]], z0); },
    foco_xiuhcoatl(g, S) { const z0 = 0.05, tq = mat(AZT.cor.turq, 'gem', { emissive: '#0e5a52', emissiveIntensity: 0.5 }), fo = mat('#ffd060', 'gem', { emissive: '#ff6a10', emissiveIntensity: 1.8 }); g.add(mesh(cylG(0.013 * S, 0.015 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); /* o corpo em zigue-zague, a cabeça com o focinho virado e a cauda de fogo */ const V = []; for (let i = 0; i <= 10; i++) V.push(new THREE.Vector3(Math.sin(i * 1.3) * 0.04 * S, (-0.08 - i * 0.03) * S, z0 * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 30, 0.014 * S, 7), tq)); { const h = mesh(sphG(0.026 * S, 10, 8), tq, V[10].x, V[10].y - 0.012 * S, z0 * S); h.scale.set(1, 1.3, 0.9); g.add(h); const n = mesh(coneG(0.012 * S, 0.04 * S, 6), tq, V[10].x + 0.02 * S, V[10].y - 0.035 * S, z0 * S); n.rotation.z = 2.4; g.add(n); }
      for (let i = 0; i < 4; i++) { const c = mesh(coneG((0.014 - i * 0.002) * S, (0.05 - i * 0.006) * S, 6), fo, (-0.01 + i * 0.012) * S, (-0.07 + i * 0.012) * S, z0 * S); c.rotation.z = 0.4 - i * 0.3; g.add(c); } faisca(g, S, [[0.07, -0.25], [-0.07, -0.32]], z0); } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = AZT.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.couro), ou = t => t ? mt('aco', '#c8ccd4') : mt('ouro', C.ouro), ouE = t => t ? mt('aco', '#6a7080') : mt('ouro', C.ouroE);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  const sorte = (i, a, b) => Math.abs(Math.sin(i * a + b) * 43758.5453) % 1;
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);
  const borda = (p, S, rC, y, m, r = 0.006) => { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, q = rC(y, a) + 0.003; V.push([Math.cos(a) * q, y, -0.004 + Math.sin(a) * q]); } p(tubo(S, V, r, 60), m); };
  /* calota justa que deixa o rosto livre (perfil y, raio), e a função do raio em cada altura */
  const PF = [[0.05, 0.16], [0.09, 0.16], [0.13, 0.146], [0.17, 0.114], [0.2, 0.062], [0.213, 0]], rr = y => { for (let j = 1; j < PF.length; j++) if (y <= PF[j][0]) { const [a0, b0] = PF[j - 1], [a1, b1] = PF[j]; return b0 + (b1 - b0) * (y - a0) / (a1 - a0); } return 0; };

  /* ---- cabeça ---- */
  CB.pc_az_faixa = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.153], [0.08, 0.159], [0.06, 0.155]], S, 34, 3, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); p(bola(0.022, S, 8, 6), la(C.verm), 0, 0.08 * S, (-0.172 + Z0) * S); for (const s of [-1, 1]) grade(p, S, 3, 2, (u, v) => [s * (0.008 + v * 0.022 + u * 0.01), 0.075 - u * 0.08, -0.176 - u * 0.02], la(C.branco), 1, 1); };
  /* chapéu alto e pontudo, de listras */
  CB.pc_az_conico = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.06, 0.158], [0.1, 0.162], [0.2, 0.12], [0.32, 0.07], [0.44, 0.022], [0.47, 0]], S, 34, 6, 2), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (const [y, r] of [[0.15, 0.144], [0.25, 0.104], [0.35, 0.062]]) p(aro(r + 0.002, 0.009, S, 34), la(C.branco), 0, y * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]); p(aro(0.163, 0.007, S, 34), la(C.turq), 0, 0.075 * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]); };
  /* elmo de jaguar: a cabeça do bicho por cima, o rosto do guerreiro na boca aberta, com as presas em cima e embaixo */
  CB.pc_az_elmoj = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), m = co(t ? '#9aa0aa' : C.jag), e = co(t ? '#3a3e48' : C.jagE), de = mt('liso', '#ece6d6', { roughness: 0.4 }); p(torno(PF, S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1.04, 1, 1.1]);
    for (let i = 0; i < 28; i++) { const a = sorte(i, 12.9898, 6.1) * 2 * PI, y = 0.07 + sorte(i, 78.233, 2.7) * 0.12, q = rr(y) + 0.003; if (Math.cos(a) > 0.8 && y < 0.13) continue; p(bola(0.012 + (i % 3) * 0.002, S, 6, 5), e, Math.sin(a) * q * 1.04 * S, y * S, (Math.cos(a) * q * 1.1 + Z0) * S, 0, a, 0, [1, 0.8, 0.35]); }
    p(bola(0.07, S, 12, 8), m, 0, 0.2 * S, (0.12 + Z0) * S, 0, 0, 0, [1.3, 0.6, 1.1]); p(bola(0.025, S, 8, 6), mt('liso', '#2a1a14', { roughness: 0.5 }), 0, 0.21 * S, (0.2 + Z0) * S, 0, 0, 0, [1.2, 0.8, 0.7]); for (const s of [-1, 1]) { p(bola(0.03, S, 8, 6), m, s * 0.11 * S, 0.24 * S, (0.0 + Z0) * S, 0, 0, 0, [1, 1, 0.5]); p(new THREE.ConeGeometry(0.01 * S, 0.04 * S, 5), de, s * 0.05 * S, 0.15 * S, (0.19 + Z0) * S, PI); /* a mandíbula de baixo, dos lados do rosto, com a presa para cima */ p(caixa(0.03, 0.15, 0.06, S), m, s * 0.15 * S, 0.0, (0.07 + Z0) * S, 0, 0, s * 0.08); p(new THREE.ConeGeometry(0.009 * S, 0.035 * S, 5), de, s * 0.13 * S, -0.05 * S, (0.12 + Z0) * S); } };
  CB.pc_az_elmoj_t = (R, L, S, P) => CB.pc_az_elmoj(R, L, S, P, 1);
  /* elmo de águia: penas marrons e brancas, o bico de cima amarelo sobre a testa e o de baixo sob o queixo, e o penacho atrás */
  CB.pc_az_elmoa = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), m = co(t ? '#8a92a0' : C.aguia), cl = co(t ? '#c8ccd4' : C.aguiaC), bi = mt('liso', t ? '#b4bac6' : C.bico, { roughness: 0.45 }); p(torno(PF, S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1.04, 1, 1.1]);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const a = (i + k * 0.5) / 18 * 2 * PI, y = 0.08 + k * 0.045, q = rr(y) + 0.004; if (Math.cos(a) > 0.75 && y < 0.15) continue; p(bola(0.016, S, 6, 4), k % 2 ? cl : m, Math.sin(a) * q * 1.04 * S, y * S, (Math.cos(a) * q * 1.1 + Z0) * S, -0.6, a, 0, [1, 1.5, 0.35]); }
    p(new THREE.ConeGeometry(0.055 * S, 0.17 * S, 8), bi, 0, 0.15 * S, (0.2 + Z0) * S, PI / 2 + 0.35); p(bola(0.02, S, 8, 6), mt('liso', '#1a1410', { roughness: 0.3 }), 0.06 * S, 0.22 * S, (0.14 + Z0) * S); p(bola(0.02, S, 8, 6), mt('liso', '#1a1410', { roughness: 0.3 }), -0.06 * S, 0.22 * S, (0.14 + Z0) * S);
    for (const s of [-1, 1]) p(caixa(0.025, 0.12, 0.05, S), bi, s * 0.15 * S, -0.01 * S, (0.08 + Z0) * S, 0, 0, s * 0.08); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.03; penaL(p, S, [x, 0.17, -0.12], [x * 1.4, 0.32, -0.2], [x * 2, 0.4, -0.34], 0.026, la(t ? (i % 2 ? '#c8ccd4' : '#8a92a0') : (i % 2 ? C.aguiaC : C.aguia))); } };
  CB.pc_az_elmoa_t = (R, L, S, P) => CB.pc_az_elmoa(R, L, S, P, 1);
  /* sacerdote: o cabelo comprido e o toucado de papel branco com o leque de penas */
  CB.pc_az_sacerdote = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), ca = mt('liso', '#141012', { roughness: 0.9 }); p(torno([[0.04, 0.157], [0.12, 0.155], [0.17, 0.125], [0.2, 0.066], [0.21, 0]], S, 34, 4, 3), ca, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); grade(p, S, 6, 4, (u, v) => { const a = 0.5 + v * (PI - 1.0); return [Math.cos(a) * 0.165, 0.06 - u * 0.36, -Math.sin(a) * 0.165 * 1.06 - u * 0.02]; }, ca, 1, 1);
    p(torno([[0.1, 0.163], [0.13, 0.164], [0.16, 0.152]], S, 34, 3, 0.4), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.26; penaL(p, S, [Math.sin(a) * 0.08, 0.16, 0.06], [Math.sin(a) * 0.14, 0.3, 0.03], [Math.sin(a) * 0.2, 0.4, -0.04], 0.026, la(i % 2 ? C.verm : C.branco)); } };

  /* ---- tronco ---- */
  const acolch = (p, P, S, m, e, y0, y1) => { p(casca(P, S, y0, y1, 0.036, { N: 16, M: 90, u: 5, v: 4 }), m); const rC = raioC(P, 0.038, 0.038); for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; p(tubo(S, Array.from({ length: 7 }, (_, j) => { const y = y0 - 0.03 - j / 6 * (y0 - y1 - 0.05), r = rC(y, a) + 0.001; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }), 0.0035, 10), e); } return rC; };
  /* mangas compridas do traje, até o punho */
  const mangas = (R, S, m, r = 0.074) => { for (const A of [R.A, R.B]) { novo(A.sh, 'tronco').p(torno([[0.04, 0.066], [0.012, 0.084], [-0.06, 0.086], [-0.16, r], [-0.3, r - 0.006]], S, 22, 3, 2), m); novo(A.el, 'tronco').p(torno([[0.03, r - 0.006], [-0.06, 0.064], [-0.17, 0.058]], S, 20, 3, 1), m); } return R; };
  const manchas = (R, S, P, p, e, n, y0, y1, ext) => { const rC = raioC(P, 0.04, 0.04); for (let i = 0; i < n; i++) { const a = sorte(i, 12.9898, 4.1) * 2 * PI, y = y0 - sorte(i, 78.233, 1.7) * (y0 - y1), r = rC(y, a) + 0.004; p(bola(0.012 + (i % 3) * 0.002, S, 6, 5), e, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); } if (ext) for (const A of [R.A, R.B]) for (const [b, ys, rr0] of [[A.sh, [-0.08, -0.15, -0.22], 0.088], [A.el, [-0.03, -0.1], 0.07]]) { const q = novo(b, 'tronco'); for (const y of ys) for (let j = 0; j < 4; j++) { const a = j / 4 * 2 * PI + y * 9; q.p(bola(0.012, S, 6, 5), e, Math.cos(a) * rr0 * S, y * S, Math.sin(a) * rr0 * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); } } };
  TR.pc_az_ichca = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la('#eae2cc'), e = la(C.brancoE); const rC = acolch(p, P, S, m, e, 0.52, -0.03); for (const y of [0.36, 0.2]) borda(p, S, rC, y, e, 0.004); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.04, 0.07], [0.02, 0.108], [-0.05, 0.114]], S, 24, 3, 1), m); } faixa(p, P, S, 0.02, -0.03, 0.044, la(C.verm)); };
  TR.pc_az_huasteca = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.verm), e = la(C.vermE); acolch(p, P, S, m, e, 0.53, -0.05); mangas(R, S, m); /* o meio-sol branco no peito e a gola de turquesa */ p(bola(0.07, S, 14, 10), la(C.branco), 0, 0.3 * S, frente(P, 0, 0.3, 0.05) * S, 0, 0, 0, [1, 0.6, 0.25]); p(torno([[0.53, 0.105], [0.51, 0.12]], S, 30, 3, 0.4), la(C.turq), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.94]); faixa(p, P, S, 0.02, -0.03, 0.05, la(C.branco)); };
  TR.pc_az_trajej = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), m = co(t ? '#9aa0aa' : C.jag), e = co(t ? '#3a3e48' : C.jagE); acolch(p, P, S, m, co(t ? '#6a7080' : '#b07a2a'), 0.53, -0.05); mangas(R, S, m); manchas(R, S, P, p, e, 56, 0.5, -0.03, 1); faixa(p, P, S, 0.02, -0.03, 0.05, la(t ? '#6a7080' : C.verm)); };
  TR.pc_az_trajej_t = (R, L, S, P) => TR.pc_az_trajej(R, L, S, P, 1);
  TR.pc_az_trajea = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), m = co(t ? '#8a92a0' : C.aguia), cl = co(t ? '#c8ccd4' : C.aguiaC); acolch(p, P, S, m, co(t ? '#5a6070' : '#4a3018'), 0.53, -0.05); mangas(R, S, m); /* fileiras de penas em escamas, marrons e brancas */ const rC = raioC(P, 0.045, 0.045); for (let k = 0; k < 9; k++) { const y = 0.48 - k * 0.055; for (let i = 0; i < 20; i++) { const a = (i + (k % 2) * 0.5) / 20 * 2 * PI, r = rC(y, a) + 0.005; p(bola(0.019, S, 6, 4), k % 3 === 2 ? cl : m, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0.5, [1, 1.4, 0.3]); } } for (const A of [R.A, R.B]) for (let k = 0; k < 3; k++) { const q = novo(A.sh, 'tronco'); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; q.p(bola(0.018, S, 6, 4), k === 1 ? cl : m, Math.cos(a) * 0.088 * S, (-0.06 - k * 0.07) * S, Math.sin(a) * 0.088 * S, 0, PI / 2 - a, 0.5, [1, 1.4, 0.3]); } } faixa(p, P, S, 0.02, -0.03, 0.05, la(t ? '#6a7080' : C.verm)); };
  TR.pc_az_trajea_t = (R, L, S, P) => TR.pc_az_trajea(R, L, S, P, 1);
  /* xicolli: casaco curto sem mangas, de turquesa e branco, com a franja */
  TR.pc_az_xicolli = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.turq), rC = raioC(P, 0.03, 0.04); p(casca(P, S, 0.54, 0.02, 0.03, { N: 16, M: 96, u: 4, v: 4 }), m); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.066], [0.02, 0.105], [-0.05, 0.11]], S, 24, 3, 1), m); } borda(p, S, rC, 0.3, la(C.branco), 0.012); for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, r = rC(0.02, a) + 0.004; p(tubo(S, [[Math.cos(a) * r, 0.025, -0.004 + Math.sin(a) * r], [Math.cos(a) * r * 1.02, -0.05, -0.004 + Math.sin(a) * r * 1.02]], 0.004, 3), la(i % 2 ? C.branco : C.verm)); } faixa(p, P, S, 0.04, -0.01, 0.05, la(C.branco)); };

  /* ---- pernas ---- */
  PN.pc_az_maxtlatl = (R, L, S, P) => { const { p } = novo(R.spine, 'pernas'), m = la(C.branco), rC = raioC(P, 0.03, 0.03); faixa(p, P, S, 0.01, -0.04, 0.025, m); for (const c of [PI / 2, -PI / 2]) { grade(p, S, 6, 2, (u, v) => { const x = (v - 0.5) * 0.11 * (1 - u * 0.2), y = -0.03 - u * 0.3, r = rC(Math.max(-0.12, y), c) + 0.01 + Math.max(0, -0.12 - y) * 0.15; return [x, y, -0.004 + Math.sin(c) * r]; }, m, 1, 1); for (const [k, h] of [[0, C.verm], [1, C.turq]]) grade(p, S, 1, 2, (u, v) => { const x = (v - 0.5) * 0.09, y = -0.27 - k * 0.03 - u * 0.025, r = rC(-0.12, c) + 0.01 + (0.15 + k * 0.03) * 0.15 + 0.002; return [x, y, -0.004 + Math.sin(c) * r]; }, la(h), 1, 1); } };
  /* pernas do traje: do quadril ao tornozelo, do pano do corpo */
  const pernas = (R, S, m, y1 = -0.4) => { { const P = R._P3 || null; void P; } const q = novo(R.spine, 'pernas'); q.p(torno([[0.02, 0.134], [-0.05, 0.142], [-0.12, 0.134], [-0.18, 0.112], [-0.23, 0.07], [-0.25, 0.02]], S, 26, 4, 2), m, 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.82]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[0.06, 0.104], [-0.1, 0.104], [-0.25, 0.103], [-0.43, 0.096], [-0.49, 0.092]], S, 22, 3, 3), m); b.p(torno([[0.1, 0.093], [0.05, 0.092], [0.0, 0.089], [-0.08, 0.078], [-0.2, 0.063], [y1 + 0.03, 0.056], [y1, 0.054]], S, 22, 3, 3), m); } };
  const manchasP = (R, S, e, n) => { for (const [k, G0] of [[0, R.LA], [1, R.LB]]) for (const [bo, y0, y1, r0] of [[G0.hp, -0.05, -0.45, 0.105], [G0.kn, 0.0, -0.32, 0.08]]) { const q = novo(bo, 'pernas'); for (let i = 0; i < n; i++) { const a = sorte(i + k * 40, 12.9898, 3.3) * 2 * PI, y = y0 - sorte(i + k * 40, 78.233, 5.1) * (y0 - y1), r = r0 - (bo === G0.kn ? (y0 - y) * 0.08 : 0) + 0.003; q.p(bola(0.011 + (i % 3) * 0.002, S, 6, 5), e, Math.cos(a) * r * S, y * S, Math.sin(a) * r * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); } } };
  PN.pc_az_huastecap = (R, L, S) => { pernas(R, S, la(C.verm)); for (const G0 of [R.LA, R.LB]) novo(G0.kn, 'pernas').p(aro(0.057, 0.007, S, 20), la(C.branco), 0, -0.38 * S, 0, PI / 2); };
  PN.pc_az_pernasj = (R, L, S, P, t) => { t = t === 1; pernas(R, S, co(t ? '#9aa0aa' : C.jag)); manchasP(R, S, co(t ? '#3a3e48' : C.jagE), 12); };
  PN.pc_az_pernasj_t = (R, L, S, P) => PN.pc_az_pernasj(R, L, S, P, 1);
  PN.pc_az_pernasa = (R, L, S, P, t) => { t = t === 1; const m = co(t ? '#8a92a0' : C.aguia), cl = co(t ? '#c8ccd4' : C.aguiaC); pernas(R, S, m); for (const G0 of [R.LA, R.LB]) for (const [bo, ys, r0] of [[G0.hp, [-0.1, -0.2, -0.3, -0.4], 0.108], [G0.kn, [-0.02, -0.12, -0.22], 0.09]]) { const q = novo(bo, 'pernas'); ys.forEach((y, k) => { for (let i = 0; i < 10; i++) { const a = (i + (k % 2) * 0.5) / 10 * 2 * PI; q.p(bola(0.018, S, 6, 4), k % 2 ? cl : m, Math.cos(a) * (r0 - k * 0.006) * S, y * S, Math.sin(a) * (r0 - k * 0.006) * S, 0, PI / 2 - a, 0.5, [1, 1.4, 0.3]); } }); } };
  PN.pc_az_pernasa_t = (R, L, S, P) => PN.pc_az_pernasa(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(caixa(0.086, 0.014, 0.18, S), e, 0, -0.008 * S, 0.045 * S); b.p(aro(0.048, 0.006, S, 14, PI * 1.1), m, 0, 0.018 * S, 0.075 * S, 0, 0, PI * 0.95); b.p(tubo(S, [[0, 0.0, 0.14], [0, 0.035, 0.08], [0, 0.05, 0.0]], 0.005, 6), m); a.p(aro(0.064, 0.0055, S, 16), m, 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_az_cactli = (R, L, S) => sandalia(R, S, co('#c8a868'), co(C.couroE));
  PS.pc_az_cactlic = (R, L, S, P, t) => { t = t === 1; const m = co(t ? '#3a3e48' : C.couro); sandalia(R, S, m, co(C.couroE)); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); b.p(caixa(0.08, 0.09, 0.014, S), m, 0, 0.04 * S, -0.045 * S); a.p(torno([[-0.3, 0.072], [-0.38, 0.066]], S, 22, 2, 1), m); for (const y of [-0.3, -0.375]) a.p(aro(y > -0.34 ? 0.074 : 0.068, 0.006, S, 22), ou(t), 0, y * S, 0, PI / 2); } };
  PS.pc_az_cactlic_t = (R, L, S, P) => PS.pc_az_cactlic(R, L, S, P, 1);

  /* ---- mãos: punhos de couro com faixas de ouro ---- */
  MA.pc_az_punhos = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.058], [0.1, 0.064], [0.15, 0.07]], S, 22, 3, 1.5), co(t ? '#3a3e48' : C.couroE)); for (const y of [0.045, 0.09, 0.135]) g.p(aro(0.063 + y * 0.06, 0.007, S, 22), y === 0.09 ? ouE(t) : ou(t), 0, y * S, 0, PI / 2); } };
  MA.pc_az_punhos_t = (R, L, S, P) => MA.pc_az_punhos(R, L, S, P, 1);
})();
