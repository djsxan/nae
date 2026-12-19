// ============================================================
//  FRANCOS (v1.367.0, etapa 2 do equipamento histórico, entrega 3). Resumo do dono de 18/12 (etapa 2).
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Leude (20%): capelo de feltro, corselete e perneiras de couro (os de sempre, com visual novo), sapatos de amarrar e
//        braçadeiras de couro. O corselete: o conserto custa a metade.
//      Scara (30%): elmo de calota, loriga de escamas, calças com faixas cruzadas, com os sapatos e as braçadeiras. A loriga:
//        a cavalo, golpe nas pernas causa 30% menos.
//      Paladino (45%): Spangenhelm (o de sempre, com visual novo), brunia, bainbergas, botas de montaria e braçadeiras de ferro.
//        As bainbergas: golpe na perna nunca vai ao pé. Temperadas: 55%.
//    · Armas: espada carolíngia (+10% a cavalo), lança de asas (a estocada segura o alvo por 1 s), scramasax (4 golpes, sangra
//      ×1,5), francisca (gasta o escudo ×3) e angon (crava no escudo, que não defende por 3 s).
//    · Arco de olmo (alcance 16, 0,9 s, ×0,9). Escudo redondo franco (médio). Focos de Luz: cruz peitoral, relicário de bolsa e
//      a Santa Ampola. Veste: capuz de monge e hábito beneditino.
//    · Capuz, calças e sapatos de pano (10%) continuam como roupa comum, com visual novo.
// ============================================================
const FR = { conserto: 0.5, pernas: 0.7, asas: 1000, trava: 3000, cor: { oliva: '#5c6436', olivaE: '#3c4224', ferro: '#676d76', ferroE: '#363a41', ouro: '#b88d34', couro: '#5e3e22', couroE: '#2f1d10', linho: '#b5a67e', linhoE: '#8d7f5c', monge: '#2b2420', monge2: '#3a302a', granada: '#8a1f1c' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const con = 'Traço: o conserto custa a metade.', cav = 'Traço: a cavalo, golpe nas pernas causa 30% menos.', pe = 'Traço: golpe na perna nunca vai ao pé.';
  povoPecas({ povo: 'francos',
    p: {
      pc_fr_capelo: ['cabeca', 'pano', 'Capelo de feltro', '🧢', 'recruta', ['fr1'], 0.2],
      pc_fr_sapatos: ['pes', 'couro', 'Sapatos de amarrar', '👞', 'recruta', ['fr1', 'fr2']],
      pc_fr_calota: ['cabeca', 'ferro', 'Elmo de calota', '⛑', 'soldado', ['fr2'], 0.3],
      pc_fr_loriga: ['tronco', 'ferro', 'Loriga de escamas', '🦺', 'soldado', ['fr2'], 0.3],
      pc_fr_calcas: ['pernas', 'couro', 'Calças com faixas cruzadas', '👖', 'soldado', ['fr2'], 0.3],
      pc_elmo_aberto: ['cabeca', 'ferro', 'Spangenhelm', '⛑', 'elite', ['fr3']],
      pc_fr_brunia: ['tronco', 'ferro', 'Brunia', '🛡️', 'elite', ['fr3']],
      pc_fr_bainbergas: ['pernas', 'ferro', 'Bainbergas', '🦿', 'elite', ['fr3']],
      pc_fr_botas: ['pes', 'couro', 'Botas de montaria', '🥾', 'elite', ['fr3'], 0.45],
      pc_fr_capuz: ['cabeca', 'pano', 'Capuz de monge', '🧎', 'ritual', []],
      pc_fr_habito: ['tronco', 'pano', 'Hábito beneditino', '🥻', 'ritual', []] },
    conj: { fr1: 'Leude', fr2: 'Scara', fr3: 'Paladino' },
    temperada: ['pc_elmo_aberto', 'pc_fr_brunia', 'pc_fr_bainbergas', 'pc_fr_botas'],
    genero: { pc_fr_brunia: 'temperada', pc_fr_bainbergas: 'temperadas', pc_fr_botas: 'temperadas' },
    tambem: { pc_corselete: ['Leude'], pc_perneiras: ['Leude'], pc_bracadeiras: ['Leude', 'Scara'], pc_bracad_ferro: ['Paladino'], pc_bracad_ferro_t: ['Paladino temperado'] },
    traco: { pc_fr_loriga: cav, pc_fr_bainbergas: pe, pc_fr_bainbergas_t: pe },
    rec: {
      pc_fr_capelo: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_fr_sapatos: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_fr_calota: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], pc_fr_loriga: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], pc_fr_calcas: [{ pano: 2, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_elmo_aberto: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_fr_brunia: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_fr_bainbergas: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_fr_botas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_fr_capuz: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_fr_habito: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_fr_capelo: ['séculos V a VIII', 'Gália e Renânia', 'O gorro do leude, o seguidor armado de um senhor franco, pago com terra e presentes.'],
      pc_fr_sapatos: ['séculos V a IX', 'Gália e Renânia', 'Couro dobrado sobre o pé e preso por tiras longas no tornozelo, como nas sepulturas francas do Reno.'],
      pc_fr_calota: ['séculos VIII e IX', 'Império Carolíngio', 'Cúpula de ferro com uma nervura no alto, como nos soldados desenhados no Saltério de Utrecht.'],
      pc_fr_loriga: ['séculos VIII e IX', 'Império Carolíngio', 'Escamas de ferro costuradas em couro, a armadura da scara, a tropa escolhida dos exércitos carolíngios.'],
      pc_fr_calcas: ['séculos VIII e IX', 'Império Carolíngio', 'Einhard conta que Carlos Magno vestia calças de linho e faixas nas pernas, à moda dos francos.'],
      pc_elmo_aberto: ['séculos V a VIII', 'Gália e Germânia', 'Elmo de placas presas numa armação de faixas, muitas vezes douradas. Vários saíram das sepulturas de chefes do Reno.'],
      pc_fr_brunia: ['séculos VIII e IX', 'Império Carolíngio', 'A cota do cavaleiro. As leis do império proibiam vendê-la a estrangeiros, e quem tinha terra bastante era obrigado a ter uma.'],
      pc_fr_bainbergas: ['séculos VIII e IX', 'Império Carolíngio', 'Caneleiras de ferro. A lei dos francos ripuários dava o preço: seis soldos o par, o mesmo que um elmo.'],
      pc_fr_botas: ['séculos VIII e IX', 'Império Carolíngio', 'Botas altas com espora, para quem lutava da sela, agora firme pelo estribo.'],
      pc_fr_capuz: ['séculos VI a IX', 'Europa ocidental', 'A Regra de São Bento dá a cada monge um capuz: felpudo no inverno, gasto e leve no verão.'],
      pc_fr_habito: ['séculos VI a IX', 'Europa ocidental', 'O hábito dos mosteiros que copiaram, letra por letra, boa parte dos livros que sobraram de Roma.'] } });
  /* corselete e perneiras viram peças do recruta: mesmos números (20%), degrau e texto certos */
  for (const k of ['pc_corselete', 'pc_perneiras']) { const a = histLinha(k); histPoe(k, { degrau: 'recruta' }); const b = histLinha(k); if (LOOT[k] && a) LOOT[k].desc = LOOT[k].desc.replace(a, b); } if (LOOT.pc_corselete) LOOT.pc_corselete.desc += ' ' + con;
  povoArmas({
    espadacarol: { w: { n: 'Espada carolíngia', reach: 1.05, dmg: 1.0, spd: 1.05, arc: 1.0, price: 140, icon: '⚔️', base: 'sword', cavK: 1.1 }, kg: 1.5, cor: '#b4b8c0', forja: { ore: 4, log: 1 },
      desc: 'Lâmina longa que afina na ponta, com pomo triangular dourado. Bate 10% mais a cavalo. Uma mão.',
      hist: { povo: 'francos', epoca: 'séculos VIII a X', regiao: 'Império Carolíngio', frase: 'As espadas francas eram tão boas que Carlos Magno proibiu vendê-las aos vikings.' } },
    lancaasas: { w: { n: 'Lança de asas', reach: 1.05, dmg: 0.9, spd: 1.0, arc: 0.6, price: 110, icon: '🔱', stabR: 1.8, base: 'spear', asas: 1 }, kg: 2.5, cor: '#9aa0a8', forja: { ore: 3, log: 2 },
      desc: 'Lança com duas asas de ferro abaixo da ponta. A estocada alcança ×1,8, e as asas seguram o alvo, que não avança por 1 segundo. Uma mão.',
      hist: { povo: 'francos', epoca: 'séculos VIII a X', regiao: 'Império Carolíngio', frase: 'As asas abaixo da ponta impediam que ela entrasse fundo demais e ficasse presa.' } },
    scramasax: { w: { n: 'Scramasax', reach: 0.85, dmg: 0.75, spd: 0.8, arc: 0.85, price: 70, icon: '🗡️', base: 'dagger', chain: 4, bleed: 1.5 }, kg: 0.8, cor: '#a4a9b2', forja: { ore: 2, log: 1 },
      desc: 'Faca longa, grossa, de um gume só. Encadeia 4 golpes, e o corte sangra ×1,5. Uma mão.',
      hist: { povo: 'francos', epoca: 'séculos V a VIII', regiao: 'Gália franca', frase: 'Faca longa de um gume, citada por Gregório de Tours.' } } });
  /* arremesso: francisca e angon */
  if (typeof ARREM !== 'undefined') {
    ARREM.francisca = { n: 'Francisca', item: 'wp_francisca', mun: ['wp_francisca'], reload: 1100, alc: 8, v: 14.5, dano: { wp_francisca: 1.2 }, fica: 1, anim: 'arr_lanca', solta: 310, escudo: 9 };
    ARREM.angon = { n: 'Angon', item: 'wp_angon', mun: ['wp_angon'], reload: 1300, alc: 10, v: 17, dano: { wp_angon: 1.2 }, fica: 1, anim: 'arr_lanca', solta: 330, trava: FR.trava };
    WEAPONS.francisca = { n: 'Francisca', reach: 0.85, dmg: 0.8, spd: 1.0, arc: 0.9, k: 'wp_francisca', price: 30, icon: '🪓', noSev: 1, model: 'francisca', arr: 1, base: 'waraxe' };
    WEAPONS.angon = { n: 'Angon', reach: 1.0, dmg: 0.75, spd: 1.05, arc: 0.6, k: 'wp_angon', price: 30, icon: '🔱', stabR: 1.5, noSev: 1, model: 'angon', arr: 1, base: 'spear' };
    const leva = ' fica no chão por 60 s. Leve até 2. Use para empunhar (ou O troca de arma).';
    LOOT.wp_francisca = { name: 'Francisca', price: 30, icon: '🪓', color: '#8a8f98', wpn: 'francisca', desc: 'Machado curto de arremesso, que voa girando. Alcance 8, recarga 1,1 s. Gasta ×3 o escudo de quem defende. Cada francisca atirada' + leva };
    LOOT.wp_angon = { name: 'Angon', price: 30, icon: '🔱', color: '#9a7a4a', wpn: 'angon', desc: 'Lança de arremesso com haste de ferro comprida e ponta farpada. Alcance 10, recarga 1,3 s. Crava no escudo de quem defende, que não bloqueia nada por 3 segundos. Cada angon atirado' + leva };
    for (const [k, kg, d] of [['francisca', 1, 'Franciscas'], ['angon', 1.5, 'Angons']]) { if (typeof ITEM_KG !== 'undefined') ITEM_KG['wp_' + k] = kg; if (typeof WPN_KG !== 'undefined') WPN_KG[k] = kg; if (typeof USE !== 'undefined') USE[k] = { name: WEAPONS[k].n, cat: 'Armas', K: 300, desc: d + ' que acertam: mais dano com essa arma.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA['wp_' + k] = 2; }
    if (typeof ARR_CHAO !== 'undefined') Object.assign(ARR_CHAO, { francisca: 100004, angon: 100005 });
    histPoe('wp_francisca', { povo: 'francos', epoca: 'séculos V a VII', regiao: 'Gália e Renânia', frase: 'O machado que, segundo uma das explicações, deu nome aos francos: atirado todos de uma vez, abria a linha inimiga antes do choque.' });
    histPoe('wp_angon', { povo: 'francos', epoca: 'séculos V a VII', regiao: 'Gália e Renânia', frase: 'O historiador Agatias conta que a lança cravada pesava tanto que o franco pisava no cabo e arrancava o escudo do inimigo.' }); if (typeof histBases === 'function') histBases(); }
  if (typeof ARCOS !== 'undefined') { ARCOS.olmo = { n: 'Arco de olmo', alc: 16, puxa: 900, dano: 0.9, faz: { need: { log: 2 }, nv: 2 } };
    LOOT.arco_olmo = { name: 'Arco de olmo', price: 60, icon: '🏹', color: '#9a7a4e', kg: 0.8, arco: 'olmo', q: 0, desc: 'Arco curto e leve, de olmo: alcance 16, 0,9 segundo para puxar, dano ×0,9. Só o Arqueiro usa. Clique para pôr na mão ou guardar.' };
    histPoe('arco_olmo', { povo: 'francos', epoca: 'séculos VI a IX', regiao: 'Gália e Renânia', frase: 'Carlos Magno mandou que os seus soldados levassem arco, duas cordas e doze flechas, em vez de um simples bordão.' }); }
  povoEscudos({ esc_franco: { n: 11, kg: 4, tam: 'medio', nome: 'Escudo redondo franco', preco: 80, cor: FR.cor.oliva, desc: 'Redondo, de tábuas cobertas de couro, pintado em braços que giram, com umbo de ferro pontudo. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'francos', degrau: 'recruta', epoca: 'séculos VIII e IX', regiao: 'Império Carolíngio', frase: 'O Saltério de Utrecht mostra dezenas deles, com umbo pontudo e pintura em espiral.' } } });
  povoFocos({
    foco_cruz: { como: 'wand', el: 'holy', nome: 'Cruz peitoral de bronze', preco: 10, ic: '✝️', cor: '#a5793a', desc: 'Foco de Mago (no lugar da varinha): cruz de bronze com granadas, presa numa corrente. +10% de dano mágico, +10 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'francos', degrau: 'recruta', epoca: 'séculos VI a VIII', regiao: 'Gália franca', frase: 'Cruzes de bronze com granadas vermelhas eram usadas no peito e enterradas com os donos.' } },
    foco_relicario: { como: 'wand_fine', el: 'holy', nome: 'Relicário de bolsa', preco: 28, ic: '👝', cor: FR.cor.ouro, desc: 'Foco de Mago: caixinha dourada em forma de bolsa, com a relíquia de um santo. +20% de dano mágico, +20 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'francos', degrau: 'soldado', epoca: 'séculos VII a IX', regiao: 'Gália e Renânia', frase: 'O de Enger, coberto de ouro e pedras, foi, pela tradição, presente de Carlos Magno ao saxão Widukind no batismo.' } },
    foco_ampola: { como: 'wand_arcane', el: 'holy', nome: 'Santa Ampola de Reims', preco: 90, ic: '🕊️', cor: '#e8d8a0', desc: 'Foco de Mago: o frasco do óleo que nunca acaba. +30% de dano mágico, +35 de mana; elemento Luz (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Um suporte de madeira nobre e uma gema clara talhada em frasco: a Santa Ampola.',
      hist: { povo: 'francos', degrau: 'elite', epoca: 'fim do século V', regiao: 'Reims', frase: 'Diz a lenda que uma pomba a trouxe no bico para o batismo de Clóvis. Os reis da França foram ungidos com o óleo dela.', marca: 'Lenda' } } });
  povoLojas({
    st_arms: { pc_fr_capelo: 2, pc_corselete: 2, pc_perneiras: 2, pc_fr_sapatos: 3, pc_fr_calota: 2, pc_fr_loriga: 2, pc_fr_calcas: 2, esc_franco: 2, wp_francisca: 8, wp_angon: 8 },
    smith: { wp_espadacarol: 2, wp_lancaasas: 2, wp_scramasax: 2, pc_elmo_aberto: 2, pc_fr_brunia: 1, pc_fr_bainbergas: 1, pc_fr_botas: 1 },
    st_tailor: { pc_fr_habito: 2, pc_fr_capuz: 2 }, st_arcane: { foco_cruz: 3, foco_relicario: 2 }, gd_archer: { arco_olmo: 2 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  const usa = (p, e, re) => { const E = p && p.eq, k = E && E.v && E[e]; return !!(k && re.test(k) && (p.inv || {})[k] > 0); };
  if (typeof S !== 'undefined') {
    /* corselete: conserto pela metade (na conta do servidor e no preço do botão) */
    if (typeof pc4Msg === 'function') Nae.gancho('pc4Msg', 'francos.conserto', function (next, p, m) { if (!m || m.a !== 'conserta' || m.k !== 'pc_corselete') return next(p, m); const v = PC4.conserto; PC4.conserto = v * FR.conserto; try { return next(p, m); } finally { PC4.conserto = v; } }, 43790);
    /* loriga de escamas: montado, o golpe que vem nas pernas perde 30% (flecha e magia, não) */
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'francos.loriga', function (next, p, dmg, src, d, part, ...r) { return next(p, part === 'legs' && p && p.cav && usa(p, 'tronco', /^pc_fr_loriga$/) ? dmg * FR.pernas : dmg, src, d, part, ...r); }, 43791);
    /* bainbergas: o golpe na perna para na perna (RM_VIT: quem está apanhando, js/roma.js) */
    if (typeof pickPart === 'function') Nae.gancho('pickPart', 'francos.bainbergas', function (next, m) { const part = next(m); try { const t = /^foot([A-Z])$/.exec(part || ''); if (t && RM_VIT && usa(RM_VIT, 'pernas', /^pc_fr_bainbergas/)) return t[1] === 'A' || t[1] === 'L' ? 'legL' : 'legR'; } catch (e) { } return part; }, 43792);
    /* lança de asas: a estocada que acerta segura o alvo por 1 segundo */
    const asas = p => { const A = p && p.atk, W = A && WEAPONS[A.wpn]; return !!(W && W.asas && A.k === 'stab'); };
    if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'francos.asas', function (next, p, m, ...r) { const s = asas(p), x = next(p, m, ...r); if (s && m && S.monsters[m.id]) { const now = now_(); m.fslowUntil = Math.max(m.fslowUntil || 0, now + FR.asas); m.fslowK = 0.02; } return x; }, 43793);
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'francos.asas', function (next, p, q, A, now) { const W = A && WEAPONS[A.wpn], hp = q && q.hp, x = next(p, q, A, now); if (W && W.asas && A.k === 'stab' && q.hp < hp && !q.downed) { q.asasT = now + FR.asas; Net.toOne(q.id, { t: 'frasas', ms: FR.asas }); tell(q, 'As asas da lança seguram você.'); } return x; }, 43794);
    /* angon: se o escudo defendeu, a lança fica cravada e ele não serve por 3 segundos */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'francos.angon', function (next, A, p, q, k, ...r) { const D = A.arr && ARREM[A.arr], v = k === 'p' && D && D.trava && q ? q.shieldHp ?? 100 : null, x = next(A, p, q, k, ...r); if (v != null && (q.shieldHp ?? 100) < v && S.players[q.id]) { q.angonT = now_() + D.trava; q.parry = null; tell(q, 'O angon cravou no seu escudo: por 3 segundos ele não defende.'); } return x; }, 43795);
  }
  if (typeof G !== 'undefined') {
    if (typeof bowEvent === 'function') Nae.gancho('bowEvent', 'francos.asas', function (next, m, now) { if (m.t !== 'frasas') return next(m, now); G.frAsas = performance.now() + (m.ms || FR.asas); return true; }, 43796);
    if (typeof speedMul === 'function') Nae.gancho('speedMul', 'francos.asas', function (next) { const v = next(); return G.frAsas > performance.now() && !G.dodge ? v * 0.05 : v; }, 43796);
    if (typeof heroLook === 'function') Nae.gancho('heroLook', 'francos.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e11')) { L.shield = 'franco'; L.shieldC = FR.cor.oliva; } return L; }, 43796);
  }
}

/* ---------------- ARMAS E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'francos.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['espadacarol', 'lancaasas', 'scramasax', 'francisca', 'angon', 'olmo'].includes(k)) return next(L, S, trimM);
  if (k === 'olmo') { const B = next(Object.assign({}, L, { weapon: 'bow' }), S, trimM); if (B && B.bow) { B.bow.arc.material = mat('#a88654', 'wood'); B.bow.arc.scale.set(1.25, 1, 1); for (const y of [-0.5, -0.25, 0.25, 0.5]) B.obj.add(mesh(cylG(0.024 * S, 0.024 * S, 0.03 * S, 8), mat('#4a3018', 'leather'), 0, y * B.bow.half, (-Math.pow(Math.abs(y), 1.6) * 0.2 + (1 - Math.abs(y)) * 0.03) * S)); } return B; }
  const g = new THREE.Group(), W = { obj: g }, { pc, fer, esc, mad, madE, cou, cil, fio, ferroM } = formaArma(g, S), ou = pc ? pc('ouro', '#94702a') : mat('#94702a', 'gold'), gr = mat(FR.cor.granada, 'gem', { emissive: '#3a0806', emissiveIntensity: 0.5 });
  if (k === 'espadacarol') { const bl = fio([[0.036, -0.03], [0.034, -0.45], [0.025, -0.74], [0.014, -0.83], [0.001, -0.88]], 0.011, fer); bl.rotation.y = Math.PI / 2; g.add(bl); g.add(mesh(boxG(0.022 * S, 0.6 * S, 0.012 * S), esc, 0, -0.34 * S, 0)); g.add(mesh(boxG(0.034 * S, 0.026 * S, 0.16 * S), ou, 0, -0.018 * S, 0)); cil(0.014, 0.016, 0.1, cou, 0, 0.045, 0); for (const y of [0.02, 0.045, 0.07]) cil(0.0175, 0.0175, 0.005, ou, 0, y, 0);
    g.add(mesh(boxG(0.034 * S, 0.02 * S, 0.1 * S), ou, 0, 0.1 * S, 0)); const t = mesh(coneG(0.048 * S, 0.05 * S, 4), ou, 0, 0.134 * S, 0); t.rotation.y = Math.PI / 4; t.scale.set(0.45, 1, 1); g.add(t); for (const s of [-1, 1]) g.add(mesh(sphG(0.009 * S), gr, s * 0.014 * S, 0.122 * S, 0)); return W; }
  if (k === 'scramasax') { ferroM([[-0.016, 0.01], [0.026, 0.01], [0.028, -0.4], [0.004, -0.5], [-0.016, -0.54]], -0.03, 0.013, fer); cil(0.014, 0.017, 0.13, madE, 0, 0.045, 0); for (const y of [-0.015, 0.105]) cil(0.02, 0.02, 0.016, ou, 0, y, 0); for (const y of [0.02, 0.07]) g.add(mesh(sphG(0.0065 * S), ou, 0.015 * S, y * S, 0)); return W; }
  if (k === 'francisca') { const c = new THREE.CatmullRomCurve3([[0, 0.12, 0.015], [0, 0, 0], [0, -0.2, 0.01], [0, -0.42, -0.005]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))); g.add(mesh(new THREE.TubeGeometry(c, 20, 0.017 * S, 7), mad)); ferroM([[-0.032, 0.034], [0.03, 0.04], [0.085, 0.09], [0.15, 0.135], [0.178, 0.07], [0.176, -0.005], [0.15, -0.07], [0.09, -0.025], [0.035, -0.03], [-0.032, -0.03]], -0.4, 0.042, fer); cil(0.024, 0.024, 0.07, esc, 0, -0.4, -0.004); cil(0.021, 0.021, 0.05, cou, 0, 0.06, 0.006); return W; }
  /* lanças: montadas para cima e viradas */
  const an = k === 'angon', y = an ? 0.5 : 1.05; cil(an ? 0.015 : 0.018, an ? 0.017 : 0.019, an ? 1.05 : 1.6, mad, 0, an ? -0.02 : 0.25, 0); cil(0.022, 0.019, 0.14, esc, 0, y + 0.02, 0);
  if (an) { cil(0.008, 0.011, 0.5, esc, 0, y + 0.32, 0, 6); g.add(fio([[0.008, y + 0.55], [0.022, y + 0.58], [0.016, y + 0.64], [0.001, y + 0.7]], 0.008, fer)); for (const s of [-1, 1]) { const f = mesh(coneG(0.007 * S, 0.07 * S, 4), fer, s * 0.018 * S, (y + 0.545) * S, 0); f.rotation.z = Math.PI + s * 0.5; g.add(f); } for (let i = 0; i < 3; i++) cil(0.019, 0.019, 0.02, cou, 0, -0.05 + i * 0.045, 0); }
  else { g.add(fio([[0.016, y + 0.1], [0.038, y + 0.15], [0.042, y + 0.22], [0.03, y + 0.36], [0.001, y + 0.48]], 0.012, fer)); for (const s of [-1, 1]) { const a = mesh(coneG(0.02 * S, 0.12 * S, 4), esc, s * 0.06 * S, (y + 0.045) * S, 0); a.rotation.z = -s * 1.25; a.scale.set(1, 1, 0.45); g.add(a); } for (const q of [-0.03, 0.085]) cil(0.025, 0.025, 0.012, ou, 0, y + q, 0); cil(0.022, 0.022, 0.18, cou, 0, 0, 0); }
  g.rotation.x = Math.PI; W.flip = true; return W;
}, 43742);
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_cruz(g, S) { const b = mat('#a5793a', 'gold', { roughness: 0.4 }), r = mat(FR.cor.granada, 'gem', { emissive: '#5a0c08', emissiveIntensity: 0.6 }), y0 = -0.2; for (const s of [-1, 1]) { const V = [[0, 0.03, 0.045], [s * 0.04, -0.02, 0.05], [s * 0.02, -0.1, 0.05]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 14, 0.004 * S, 5), b)); }
    for (const [a, l] of [[0, 0.1], [Math.PI / 2, 0.075], [Math.PI, 0.125], [-Math.PI / 2, 0.075]]) { const sh = new THREE.Shape(); sh.moveTo(-0.012, 0); sh.lineTo(-0.027, l); sh.lineTo(0.027, l); sh.lineTo(0.012, 0); const q = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }).scale(S, S, S), b); q.position.set(0, y0 * S, 0.046 * S); q.rotation.z = a; q.castShadow = true; g.add(q); for (const z of [0.042, 0.063]) g.add(mesh(sphG(0.009 * S), r, -Math.sin(a) * l * 0.78 * S, (y0 + Math.cos(a) * l * 0.78) * S, z * S)); } for (const z of [0.041, 0.065]) g.add(mesh(sphG(0.014 * S), r, 0, y0 * S, z * S)); },
  foco_relicario(g, S) { const o = mat(FR.cor.ouro, 'gold', { roughness: 0.35 }), e = mat('#6e4e1c', 'gold', { roughness: 0.5 }), cs = ['#8a1f1c', '#2c5a8a', '#3a7a4a'].map(h => mat(h, 'gem', { emissive: h, emissiveIntensity: 0.35 })), sh = new THREE.Shape(); sh.moveTo(-0.085, -0.075); sh.lineTo(0.085, -0.075); sh.lineTo(0.08, 0.02); sh.lineTo(0.045, 0.075); sh.lineTo(-0.045, 0.075); sh.lineTo(-0.08, 0.02); sh.closePath(); const q = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }).scale(S, S, S), o); q.position.set(0, -0.2 * S, 0.02 * S); q.castShadow = true; g.add(q);
    g.add(mesh(new THREE.TorusGeometry(0.06 * S, 0.006 * S, 6, 20, Math.PI), e, 0, -0.125 * S, 0.045 * S)); for (const z of [0.014, 0.077]) { [[0, -0.19], [-0.05, -0.16], [0.05, -0.16], [-0.055, -0.24], [0.055, -0.24], [0, -0.25], [0, -0.145]].forEach(([x, y], i) => { const b = mesh(sphG((i ? 0.011 : 0.017) * S), cs[i % 3], x * S, y * S, z * S); b.scale.z = 0.5; g.add(b); }); } for (const s of [-1, 1]) g.add(mesh(sphG(0.014 * S), e, s * 0.045 * S, -0.118 * S, 0.045 * S)); },
  foco_ampola(g, S) { const v = new THREE.MeshStandardMaterial({ color: new THREE.Color('#f2dfa0').convertSRGBToLinear(), roughness: 0.12, transparent: true, opacity: 0.62, emissive: new THREE.Color('#d8a840').convertSRGBToLinear(), emissiveIntensity: 0.45 }), o = mat(FR.cor.ouro, 'gold', { roughness: 0.3 }), P = [[0.001, -0.32], [0.04, -0.31], [0.056, -0.27], [0.05, -0.22], [0.026, -0.175], [0.016, -0.14], [0.018, -0.115], [0.024, -0.105]].map(q => new THREE.Vector2(q[0] * S, q[1] * S)); g.add(mesh(new THREE.LatheGeometry(P, 22), v, 0, 0, 0.045 * S)); const ol = mesh(sphG(0.036 * S), mat('#e8b030', 'gem', { emissive: '#e09a20', emissiveIntensity: 1 }), 0, -0.27 * S, 0.045 * S); g.add(ol);
    g.add(mesh(cylG(0.024 * S, 0.02 * S, 0.03 * S, 14), o, 0, -0.095 * S, 0.045 * S)); for (const y of [-0.19, -0.3]) g.add(mesh(new THREE.TorusGeometry((y > -0.2 ? 0.037 : 0.05) * S, 0.005 * S, 6, 22).rotateX(Math.PI / 2), o, 0, y * S, 0.045 * S)); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, V = [[0.037, -0.19], [0.061, -0.27], [0.05, -0.3]].map(([r, y]) => new THREE.Vector3(Math.cos(a) * r * S, y * S, (0.045 + Math.sin(a) * r) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 10, 0.0035 * S, 5), o)); }
    /* a pomba, no alto */
    const p = mat('#f4f0e6', 'cloth'), c = mesh(sphG(0.02 * S), p, 0, -0.06 * S, 0.045 * S); c.scale.set(0.8, 0.8, 1.5); g.add(c); g.add(mesh(sphG(0.011 * S), p, 0, -0.046 * S, 0.073 * S)); for (const s of [-1, 1]) { const w = mesh(sphG(0.03 * S), p, s * 0.03 * S, -0.046 * S, 0.04 * S); w.scale.set(1, 0.16, 0.5); w.rotation.z = s * 0.6; g.add(w); } } });

/* o Spangenhelm novo é inteiro: some o elmo genérico por baixo dele; e a cor das pernas */
if (typeof Nae !== 'undefined' && typeof pcaLook === 'function') Nae.gancho('pcaLook', 'francos.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (P) { if (/^pc_elmo_aberto/.test(P.cabeca || '')) { R.head = 'none'; R.helmHand = null; } if (/^pc_fr_(calcas|bainbergas)/.test(P.pernas || '')) R.legs = T(P.pernas === 'pc_fr_calcas' ? FR.cor.linhoE : FR.cor.oliva); } } catch (e) { } return R; }, 43797);

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pv = P3 && P3.pv, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!pv || !pe || !pc || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, mt, casca, torno, caixa, bola, aro, novo, raio, semEnfeite, semAba } = P3, { suave } = pv, { capa, frente, faixa, escamas, tabela } = pe, { longas, tunicaL, calca } = pc, PI = Math.PI, C = FR.cor;
  const ferro = t => t ? mt('aco', '#b4bac6') : mt('ferro', C.ferro), ferroE = t => t ? mt('aco', '#6a7080') : mt('ferro', C.ferroE), ouro = () => mt('ouro', C.ouro), couro = () => mt('couro', C.couro), couroE = () => mt('couro', C.couroE), la = h => mt('pano', h, { roughness: 1 }), gran = () => mt('liso', C.granada, { roughness: 0.3 });
  const rr = (perf, y) => { for (let i = 0; i < perf.length - 1; i++) { const [a, b] = perf[i], [c, d] = perf[i + 1]; if (y <= a && y >= c) return b + (d - b) * (a - y) / (a - c); } return perf[perf.length - 1][1]; };
  /* nervura da cúpula no ângulo a, de y0 até o alto */
  const nerv = (p, S, perf, m, r, a, y0) => { const V = []; for (let i = 0; i <= 14; i++) { const y = perf[0][0] + (y0 - perf[0][0]) * i / 14, q = rr(perf, y) + 0.002; V.push(new THREE.Vector3(Math.sin(a) * q * S, y * S, (Math.cos(a) * q * 1.07 - 0.006) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 26, r * S, 6), m); };
  const aroT = (p, S, m, y, r, h) => p(torno([[y + h / 2, r], [y, r + 0.006], [y - h / 2, r]], S, 40, 4, 0.4), m, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]);

  /* ---- cabeça ---- */
  CB.pc_fr_capelo = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = la(C.oliva), perf = [[0.214, 0.004], [0.208, 0.03], [0.188, 0.07], [0.15, 0.112], [0.1, 0.14], [0.05, 0.15], [0, 0.152]]; p(capa(perf, () => 0.044, S, { M: 60, N: 24, abre: (f, y) => y > 0.14 ? 0.006 * Math.cos(f) : 0 })[0], m); p(torno([[0.032, 0.153], [0.05, 0.166], [0.075, 0.16], [0.084, 0.148]], S, 36, 5, 0.5), la(C.olivaE), 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); p(bola(0.016, S, 10, 8), la(C.olivaE), 0, 0.214 * S, 0); };
  CB.pc_fr_calota = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(), e = ferroE(), b = mt('bronze', '#8a6430'), perf = [[0.2, 0.002], [0.193, 0.04], [0.172, 0.083], [0.134, 0.12], [0.09, 0.143], [0.058, 0.152], [0.04, 0.164], [0.02, 0.186]], fim = f => 0.044 - 0.03 * suave(Math.abs(f), 0.9, 2.2); p(capa(perf, fim, S, { M: 80, N: 32 })[0], m);
    /* nervura alta, da testa à nuca */
    const V = []; for (let i = 0; i <= 26; i++) { const t = -1.22 + i / 26 * 2.44; V.push(new THREE.Vector3(0, (0.046 + Math.cos(t) * 0.16) * S, (Math.sin(t) * 0.168 - 0.006) * S)); } const c = p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 40, 0.011 * S, 6), e); c.scale.x = 0.6; aroT(p, S, b, 0.066, 0.153, 0.026); for (const s of [-1, 1]) { p(bola(0.012, S, 8, 6), b, s * 0.152 * S, 0.066 * S, 0); } };
  /* Spangenhelm: quatro faixas douradas, placas de ferro, protetores de bochecha e malha na nuca */
  const sp0 = CB.pc_elmo_aberto, na0 = CB.pc_elmo_nasal;
  if (na0) CB.pc_elmo_nasal = (...a) => { const n = CB.pc_elmo_aberto; CB.pc_elmo_aberto = sp0; try { return na0(...a); } finally { CB.pc_elmo_aberto = n; } };   /* o elmo de nasal (normando) continua com a base antiga */
  CB.pc_elmo_aberto = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(t), o = t ? ferroE(t) : ouro(), perf = [[0.248, 0.002], [0.236, 0.022], [0.206, 0.058], [0.164, 0.098], [0.12, 0.13], [0.08, 0.148], [0.044, 0.155], [0.03, 0.156]]; p(capa(perf, () => 0.04, S, { M: 80, N: 32 })[0], m);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; for (const d of [-0.11, 0, 0.11]) nerv(p, S, perf, o, d ? 0.0045 : 0.0085, a + d, 0.07); } p(torno([[0.034, 0.157], [0.04, 0.162], [0.07, 0.16], [0.076, 0.155]], S, 44, 5, 0.5), o, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; p(bola(0.006, S, 6, 5), i % 4 ? ferroE(t) : gran(), Math.sin(a) * 0.164 * S, 0.055 * S, (Math.cos(a) * 0.1755 - 0.006) * S, 0, 0, 0, i % 4 ? [1, 1, 1] : [1.5, 1.5, 1]); }
    p(torno([[0.246, 0.026], [0.262, 0.014], [0.276, 0.019], [0.288, 0]], S, 16, 1, 0.5), o, 0, 0, -0.006 * S); for (const s of [-1, 1]) { p(new THREE.CylinderGeometry(0.15 * S, 0.128 * S, 0.135 * S, 14, 1, true, s * PI / 2 - 0.34 - s * 0.16, 0.68), m, 0, -0.03 * S, -0.004 * S, 0, 0, 0, [1, 1, 1.06]); p(bola(0.0085, S, 8, 6), o, s * 0.138 * S, -0.055 * S, 0.04 * S); }
    p(torno([[0.04, 0.15], [-0.04, 0.154], [-0.12, 0.166], [-0.165, 0.178]], S, 34, 5, 2.4, PI * 0.96, PI * 0.52), t ? mt('malha', '#a8b0be') : mt('malha', '#757b85'), 0, 0, -0.008 * S, 0, 0, 0, [1, 1, 1.07]); };
  CB.pc_elmo_aberto_t = (R, L, S, P) => CB.pc_elmo_aberto(R, L, S, P, 1);
  const capuzLargo = (R, S, m, b) => { const { p } = novo(R.head, 'cabeca'), perf = [[0.196, 0], [0.19, 0.044], [0.17, 0.09], [0.134, 0.13], [0.084, 0.156], [0.02, 0.168], [-0.06, 0.172], [-0.14, 0.17], [-0.24, 0.176]], fim = f => { const a = Math.abs(f); return a < 0.74 ? 0.088 : a < 1.1 ? 0.088 - suave(a, 0.74, 1.1) * 0.27 : -0.182 - 0.03 * suave(a, 1.6, 2.8); }; p(capa(perf, fim, S, { M: 90, N: 40, abre: (f, y) => (Math.abs(f) < 1.1 && y > 0.02 ? 0.024 * Math.cos(f * 1.4) : 0) + (Math.abs(f) > 2.5 && y > 0.08 ? 0.03 * (Math.abs(f) - 2.5) : 0) })[0], m); const V = []; for (let i = 0; i <= 40; i++) { const f = -1.12 + i / 40 * 2.24, y = fim(f), q = (y > 0 ? rr(perf, y) + 0.024 * Math.cos(f * 1.4) : 0.171) + 0.003; V.push(new THREE.Vector3(Math.sin(f) * q * S, y * S, (Math.cos(f) * q * 1.07 - 0.006) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 60, 0.009 * S, 6), b); };
  const murca = (R, S, P, m, b, onde) => { const { p } = novo(R.spine, onde); p(casca(P, S, 0.556, 0.36, y => 0.03 + 0.055 * (0.556 - y) / 0.196, { u: 6, v: 2, N: 10, M: 80, pende: 0.5 }), m); p(casca(P, S, 0.378, 0.356, 0.089, { N: 2, M: 80, u: 8, v: 0.3 }), b); };
  CB.pc_fr_capuz = (R, L, S, P) => { semEnfeite(R, S); semAba(R, S); capuzLargo(R, S, la(C.monge), la('#1c1714')); murca(R, S, P, la(C.monge), la('#1c1714'), 'cabeca'); };

  /* ---- tronco ---- */
  const cinto = (p, P, S, f, m, fv) => { faixa(p, P, S, -0.03, -0.08, f, m); p(aro(0.024, 0.0065, S, 18), fv, 0, -0.055 * S, frente(P, 0, -0.055, f + 0.003) * S); };
  /* corselete: couro fervido sobre túnica de lã, com medalhão e tiras na saia */
  const co0 = TR.pc_corselete; TR.pc_corselete = (R, L, S, P) => { const m = la(C.oliva); tunicaL(R, S, P, m, -0.34); longas(R, S, m, 0.07); co0(R, L, S, P); const { p } = novo(R.spine, 'tronco'), z = frente(P, 0, 0.3, 0.03); p(new THREE.CylinderGeometry(0.045 * S, 0.045 * S, 0.01 * S, 26), mt('bronze', '#8a6430'), 0, 0.31 * S, z * S, PI / 2 - 0.1); p(aro(0.03, 0.005, S, 22), couroE(), 0, 0.31 * S, (z + 0.007) * S, -0.1); p(bola(0.012, S, 10, 8), gran(), 0, 0.31 * S, (z + 0.008) * S, 0, 0, 0, [1, 1, 0.6]); };
  /* mangas curtas em três fileiras de escamas */
  const mangaEsc = (R, S, m, n) => { for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(escamas(y => y > 0.02 ? 0.07 : 0.092 + 0.02 * Math.max(0, -0.1 - y), S, 0.035, 0.035 - n * 0.045, n, 13, { z: 0 }), m); };
  /* escamas do ombro à barra: abaixo do quadril, cada fileira cai da mais larga acima, sem afundar entre as pernas */
  const cotaEsc = (P, S, yB, n, nEsc) => { const base = tabela(P, yB - 0.04, 0.53, 1, (y, a) => 0.026 + (y < -0.1 ? 0.085 * (-0.1 - y) : 0)), cai = (y, a) => { let r = base(y, a); if (y < -0.12) for (let q = -0.12; q > y; q -= 0.06) r = Math.max(r, base(q, a) + 0.06 * (q - y)); return r; }; return escamas(cai, S, 0.505, yB, n, nEsc); };
  TR.pc_fr_loriga = (R, L, S, P) => { const pano = la(C.linho), p = tunicaL(R, S, P, pano, -0.4); longas(R, S, pano, 0.068); const m = ferro(); p(cotaEsc(P, S, -0.31, 15, 26), m); p(casca(P, S, 0.55, 0.465, 0.034, { u: 6, v: 1, N: 4, M: 72 }), couro()); for (const s of [-1, 1]) p(bola(0.014, S, 8, 6), ferroE(), s * 0.07 * S, 0.49 * S, frente(P, 0.07, 0.49, 0.038) * S); mangaEsc(R, S, m, 3); cinto(p, P, S, 0.042, couroE(), mt('bronze', '#8a6430')); };
  TR.pc_fr_brunia = (R, L, S, P, t) => { const pano = la(C.oliva), p = tunicaL(R, S, P, pano, -0.5); longas(R, S, pano, 0.07); const m = ferro(t), o = t ? ferroE(t) : ouro(); p(cotaEsc(P, S, -0.42, 17, 22), m); p(casca(P, S, 0.552, 0.462, 0.036, { u: 6, v: 1, N: 4, M: 72 }), o); mangaEsc(R, S, m, 4); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[-0.145, 0.1], [-0.16, 0.107], [-0.175, 0.101]], S, 26, 3, 0.3), o); cinto(p, P, S, 0.046, couroE(), o); p(new THREE.CylinderGeometry(0.04 * S, 0.04 * S, 0.012 * S, 4), o, 0, -0.055 * S, frente(P, 0, -0.055, 0.05) * S, PI / 2, PI / 4); p(bola(0.014, S, 10, 8), gran(), 0, -0.055 * S, frente(P, 0, -0.055, 0.058) * S, 0, 0, 0, [1, 1, 0.6]);
    /* manto curto, dos ombros ao quadril, preso no ombro direito */
    const mk = la(C.olivaE); p(casca(P, S, 0.545, -0.08, (y, a) => 0.05 + 0.05 * Math.max(0, 0.45 - y) + 0.009 * Math.sin(a * 9) * Math.max(0, 0.45 - y), { u: 4, v: 5, N: 24, M: 84, corta: (y, a) => Math.sin(a) > -0.12 - (0.5 - y) * 0.2 }), mk); const V = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = -0.13 + u * 0.26, y = 0.5 - 0.035 * Math.sin(u * PI); V.push(new THREE.Vector3(x * S, y * S, frente(P, Math.min(0.1, Math.abs(x)), y, 0.05) * (1 - 0.55 * Math.pow(Math.abs(x) / 0.13, 3)) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 24, 0.016 * S, 6), mk); const zb = frente(P, 0.08, 0.487, 0.066); p(new THREE.CylinderGeometry(0.03 * S, 0.03 * S, 0.012 * S, 20), ouro(), -0.075 * S, 0.487 * S, zb * S, PI / 2); p(bola(0.012, S, 10, 8), gran(), -0.075 * S, 0.487 * S, (zb + 0.007) * S, 0, 0, 0, [1, 1, 0.6]); };
  TR.pc_fr_brunia_t = (R, L, S, P) => TR.pc_fr_brunia(R, L, S, P, 1);
  TR.pc_fr_habito = (R, L, S, P) => { const m = la(C.monge), p = tunicaL(R, S, P, m, -0.7); longas(R, S, m, 0.094); for (const A of [R.A, R.B]) novo(A.el, 'tronco').p(torno([[0.02, 0.092], [-0.06, 0.1], [-0.15, 0.112]], S, 24, 3, 1.5), m);
    /* escapulário: a tira larga na frente e nas costas */
    const e = la(C.monge2), rf = tabela(P, -0.7, 0.5, 1, (y, a) => 0.028 + (y < -0.1 ? 0.07 * (-0.1 - y) : 0)); for (const tr of [1, -1]) { const N = 30, K = 8, pos = [], uv = [], ix = []; let ant = 0; for (let i = 0; i <= N; i++) { const y = 0.5 - i / N * 1.08; ant = Math.max(y < -0.1 ? ant : 0, rf(y, tr * PI / 2)); for (let j = 0; j <= K; j++) { const x = -0.1 + j / K * 0.2; pos.push(x * S, y * S, tr * (ant - x * x * 1.6) * S); uv.push(j / K * 1.5, i / N * 6); if (i < N && j < K) { const q = i * (K + 1) + j; if (tr > 0) ix.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2); else ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } } p(pv.malhaG(pos, uv, ix), e); }
    const corda = la('#b9a577'), z = frente(P, 0, -0.06, 0.044); faixa(p, P, S, -0.045, -0.07, 0.036, corda); for (const [x, l] of [[0.03, 0.3], [0.055, 0.36]]) { p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, -0.06, z], [x + 0.01, -0.06 - l * 0.5, z + 0.025], [x, -0.06 - l, z + 0.045]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))), 16, 0.0085 * S, 6), corda); for (const u of [0.55, 0.75, 1]) p(bola(0.0145, S, 8, 6), corda, (x + 0.004) * S, (-0.06 - l * u) * S, (z + 0.028 + 0.017 * u) * S); } };

  /* ---- pernas ---- */
  /* calça com faixas que se cruzam do tornozelo ao joelho */
  const cruzadas = (R, S, P, m, m2, fx) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.03, -0.17, 0.012, { N: 8, u: 5, v: 1, pernas: 1 }), m); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[0.0, 0.088], [-0.08, 0.101], [-0.2, 0.101], [-0.32, 0.094], [-0.43, 0.088]], S, 24, 3, 3), m); const rc = y => 0.088 - 0.032 * Math.max(0, Math.min(1, (-0.04 - y) / 0.33)); b.p(torno([[0.04, 0.083], [0.0, 0.091], [-0.05, 0.089], [-0.2, 0.074], [-0.37, 0.056]], S, 24, 3, 3), m2); for (const s of [-1, 1]) { const V = []; for (let i = 0; i <= 60; i++) { const u = i / 60, y = -0.03 - u * 0.33, an = PI / 2 + s * (u * PI * 4.5 + 0.0), r = rc(y) + 0.0045; V.push(new THREE.Vector3(Math.cos(an) * r * S, y * S, Math.sin(an) * r * S)); } b.p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 110, 0.0075 * S, 5), fx); } b.p(aro(0.092, 0.0085, S, 24), fx, 0, -0.03 * S, 0, PI / 2); } };
  PN.pc_fr_calcas = (R, L, S, P) => cruzadas(R, S, P, la(C.oliva), la(C.linho), couro());
  PN.pc_perneiras = (R, L, S, P) => cruzadas(R, S, P, mt('couro', '#4a2f1a'), mt('couro', '#6a4526'), couroE());
  PN.pc_calcas = (R, L, S, P) => { cruzadas(R, S, P, la('#75694a'), la('#8a7d5b'), la('#5a5036')); };
  PN.pc_fr_bainbergas = (R, L, S, P, t) => { cruzadas(R, S, P, la(C.oliva), couro(), couroE()); const m = ferro(t), o = t ? ferroE(t) : ouro(); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.kn, 'pernas'), arc = PI * 1.12, st = -arc / 2; b.p(torno([[-0.035, 0.1], [-0.12, 0.101], [-0.24, 0.09], [-0.34, 0.073]], S, 26, 2, 2, arc, st), m); for (const [y, r] of [[-0.04, 0.103], [-0.335, 0.077]]) b.p(torno([[y + 0.01, r], [y, r + 0.005], [y - 0.01, r]], S, 26, 3, 0.2, arc, st), o); const V = [[-0.045, 0.104], [-0.13, 0.105], [-0.24, 0.094], [-0.33, 0.077]].map(([y, r]) => new THREE.Vector3(0, y * S, r * S)); b.p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 16, 0.0065 * S, 6), o); b.p(new THREE.SphereGeometry(0.094 * S, 18, 10, 0, 2 * PI, 0, PI * 0.5), m, 0, 0, 0.044 * S, PI / 2, 0, 0, [0.72, 0.5, 0.72]); for (const y of [-0.1, -0.25]) b.p(aro(y > -0.2 ? 0.1 : 0.088, 0.006, S, 24), couroE(), 0, y * S, 0, PI / 2); } };
  PN.pc_fr_bainbergas_t = (R, L, S, P) => PN.pc_fr_bainbergas(R, L, S, P, 1);

  /* ---- pés ---- */
  PS.pc_fr_sapatos = (R, L, S) => { calca(R, S, mt('couro', '#5a3a1e'), couroE(), [[-0.34, 0.06], [-0.39, 0.055], [-0.43, 0.057]]); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); for (let k = 0; k < 4; k++) { b.p(caixa(0.07, 0.006, 0.009, S), couroE(), 0, (0.058 - k * 0.004) * S, (0.035 + k * 0.024) * S, 0.2, k % 2 ? 0.5 : -0.5); } for (const [y, r] of [[-0.35, 0.063], [-0.375, 0.06]]) a.p(aro(r, 0.005, S, 20), couroE(), 0, y * S, 0, PI / 2, y === -0.35 ? 0.16 : -0.16); } };
  PS.pc_sapatos = (R, L, S) => { calca(R, S, la('#6b5a40'), couroE(), [[-0.36, 0.058], [-0.4, 0.054], [-0.43, 0.056]]); for (const G0 of [R.LA, R.LB]) { novo(G0.ft, 'pes').p(aro(0.047, 0.0055, S, 14, PI), couroE(), 0, 0.026 * S, 0.06 * S, -0.15); novo(G0.kn, 'pes').p(aro(0.059, 0.005, S, 20), couroE(), 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_fr_botas = (R, L, S, P, t) => { calca(R, S, mt('couro', t ? '#33241a' : '#402817'), couroE(), [[-0.1, 0.099], [-0.17, 0.094], [-0.3, 0.075], [-0.38, 0.061], [-0.43, 0.059]]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'), f = ferro(t); a.p(torno([[-0.085, 0.1], [-0.1, 0.107], [-0.14, 0.104], [-0.15, 0.097]], S, 26, 3, 0.5), mt('couro', '#6a4526')); b.p(aro(0.056, 0.006, S, 20, PI), f, 0, 0.05 * S, -0.012 * S, PI / 2, 0, PI); b.p(new THREE.CylinderGeometry(0.005 * S, 0.007 * S, 0.05 * S, 6), f, 0, 0.05 * S, -0.09 * S, PI / 2); b.p(new THREE.ConeGeometry(0.009 * S, 0.028 * S, 6), f, 0, 0.05 * S, -0.125 * S, -PI / 2); if (t) b.p(bola(0.06, S, 16, 8), f, 0, 0.026 * S, 0.112 * S, 0, 0, 0, [0.9, 0.6, 0.85]); } };
  PS.pc_fr_botas_t = (R, L, S, P) => PS.pc_fr_botas(R, L, S, P, 1);
  /* capuz de pano: ganha a murça sobre os ombros, da mesma cor */
  const cp0 = CB.pc_capuz; CB.pc_capuz = (R, L, S, P) => { if (cp0) cp0(R, L, S, P); if (P && L.pc3 && L.pc3.tronco !== 'pc_manto') murca(R, S, P, la((L.headTone && L.headTone.hex) || '#5a4a3a'), la('#3a2e22'), 'cabeca'); };
})();
