// ============================================================
//  NÓRDICOS (v1.366.0, etapa 2 do equipamento histórico, entrega 2). Resumo do dono de 18/12 (etapa 2).
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Bóndi (20%): gorro, botas e luvas de couro (as de sempre, com visual novo), túnica de lã e calças com faixas. A túnica
//        gasta 20% mais devagar.
//      Drengr (30%): elmo cônico, brynja curta, calças com faixas de couro, botas e braçadeiras de couro. A brynja faz a
//        esquiva ir 10% mais longe.
//      Huscarl (45%): elmo de Gjermundbu, brynja longa, calças de couro reforçado, botas reforçadas, braçadeiras de ferro. Com o
//        elmo, golpe na cabeça nunca é crítico. Temperadas: 55%.
//    · Armas: espada viking (gasta 50% menos), machado barbudo (o golpe de cima gasta o escudo ×2), lança viking (estocada ×1,8,
//      sangra ×1,25) e a lança de arremesso (atravessa escudo pequeno; leva até 3). O Machado dinamarquês e o Cajado de völva
//      ganham visual novo, com os mesmos números.
//    · Arco de teixo: o primeiro arco que se compra e se fabrica (js/arcos.js). Entra nas qualidades.
//    · Escudo redondo de tília (médio). Focos de Água: runas de osso, bastão rúnico e Gjallarhorn. Veste: capuz de cordeiro
//      negro e manto azul da völva.
//  Sem chifres nos elmos: são invenção do século XIX.
// ============================================================
const ND = { gasta: 0.2, esquiva: 1.1, espada: 0.5, cor: { la: '#cdbd98', laE: '#a08e6a', verm: '#8c3a2c', azul: '#46637a', ferro: '#646a73', ferroE: '#33373d', couro: '#5c3c22', couroE: '#2e1c10', bronze: '#a5793a', ouro: '#c9a045', pele: '#7d6448', osso: '#e2d8bc', cordeiro: '#1d191b' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const dev = 'Traço: gasta 20% mais devagar.', esq = 'Traço: a esquiva vai 10% mais longe.', cab = 'Traço: golpe na cabeça nunca é crítico.';
  povoPecas({ povo: 'nordicos',
    p: {
      pc_nd_tunica: ['tronco', 'pano', 'Túnica de lã nórdica', '👕', 'recruta', ['nd1'], 0.2],
      pc_nd_calcas: ['pernas', 'pano', 'Calças com faixas', '👖', 'recruta', ['nd1'], 0.2],
      pc_nd_conico: ['cabeca', 'ferro', 'Elmo cônico de ferro', '⛑', 'soldado', ['nd2'], 0.3],
      pc_nd_brynja: ['tronco', 'malha', 'Brynja curta', '🦺', 'soldado', ['nd2']],
      pc_nd_calcasc: ['pernas', 'couro', 'Calças com faixas de couro', '👖', 'soldado', ['nd2'], 0.3],
      pc_nd_gjermundbu: ['cabeca', 'ferro', 'Elmo de Gjermundbu', '🥽', 'elite', ['nd3']],
      pc_nd_brynjal: ['tronco', 'malha', 'Brynja longa', '🛡️', 'elite', ['nd3'], 0.45],
      pc_nd_calcasr: ['pernas', 'couro', 'Calças de couro reforçado', '👖', 'elite', ['nd3'], 0.45],
      pc_nd_botasr: ['pes', 'couro', 'Botas reforçadas', '🥾', 'elite', ['nd3'], 0.45],
      pc_bracad_ferro: ['maos', 'ferro', 'Braçadeiras de ferro', '🧤', 'elite', ['nd3']],
      pc_nd_capuz: ['cabeca', 'pano', 'Capuz de cordeiro negro', '🐑', 'ritual', []],
      pc_nd_manto: ['tronco', 'pano', 'Manto azul da völva', '🥻', 'ritual', []] },
    conj: { nd1: 'Bóndi', nd2: 'Drengr', nd3: 'Huscarl' }, comum: ['pc_bracad_ferro'],
    temperada: ['pc_nd_gjermundbu', 'pc_nd_brynjal', 'pc_nd_calcasr', 'pc_nd_botasr', 'pc_bracad_ferro'],
    genero: { pc_nd_brynjal: 'temperada', pc_nd_calcasr: 'temperadas', pc_nd_botasr: 'temperadas', pc_bracad_ferro: 'temperadas' },
    tambem: { pc_gorro: ['Bóndi'], pc_luvas_couro: ['Bóndi'], pc_botas: ['Bóndi', 'Drengr'], pc_bracadeiras: ['Drengr'] },
    traco: { pc_nd_tunica: dev, pc_nd_brynja: esq, pc_nd_gjermundbu: cab, pc_nd_gjermundbu_t: cab },
    rec: {
      pc_nd_tunica: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_nd_calcas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'],
      pc_nd_conico: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], pc_nd_brynja: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], pc_nd_calcasc: [{ pano: 1, hide: 2 }, 'artesao', 3, 'st_tailor'],
      pc_nd_gjermundbu: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_nd_brynjal: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_nd_calcasr: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_nd_botasr: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_bracad_ferro: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_nd_capuz: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_nd_manto: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_nd_tunica: ['séculos VIII a XI', 'Escandinávia', 'A roupa do bóndi, o homem livre e fazendeiro, que pegava em armas quando o chefe chamava. Retalhos de túnicas assim saíram da lama do porto de Hedeby.'],
      pc_nd_calcas: ['séculos VIII a XI', 'Escandinávia', 'Faixas de lã enroladas do tornozelo ao joelho, para o frio, o mato e a lama.'],
      pc_nd_conico: ['séculos IX a XI', 'Escandinávia', 'Nas pedras e nos entalhes da época, os guerreiros usam elmos cônicos. Nenhum deles tem chifre.'],
      pc_nd_brynja: ['séculos IX a XI', 'Escandinávia', 'A malha curta do drengr, o jovem guerreiro das expedições; a palavra aparece em pedras rúnicas. Custava caro, e poucos tinham uma.'],
      pc_nd_calcasc: ['séculos IX a XI', 'Escandinávia', 'As mesmas faixas, agora de couro por cima da lã, para quem desce do barco lutando.'],
      pc_nd_gjermundbu: ['século X', 'Gjermundbu, Noruega', 'O único elmo viking quase inteiro já encontrado: cúpula de ferro com uma guarda em forma de óculos.'],
      pc_nd_brynjal: ['século XI', 'Escandinávia e Inglaterra', 'A cota dos huscarlos, a guarda pessoal dos reis. A Tapeçaria de Bayeux mostra os de Haroldo com malha até os joelhos.'],
      pc_nd_calcasr: ['séculos VII a XI', 'Escandinávia', 'Couro grosso com placas no joelho, inspirado nas tiras de ferro achadas nas sepulturas de Valsgärde, na Suécia.'],
      pc_nd_botasr: ['séculos VII a XI', 'Escandinávia', 'Botas de cano alto com tiras de ferro presas ao couro, no modelo das sepulturas de Valsgärde.'],
      pc_bracad_ferro: ['séculos VII a XI', 'Europa do norte', 'Tiras de ferro sobre couro, do pulso ao meio do braço: seguram o corte que escapa do escudo.'],
      pc_nd_capuz: ['século XIII (a saga)', 'Groenlândia', 'A Saga de Eiríkr, o Vermelho, descreve a vidente Thorbjörg: capuz de cordeiro negro, forrado de pele branca de gato.'],
      pc_nd_manto: ['século XIII (a saga)', 'Groenlândia', 'Na mesma saga, a völva chega com um manto azul, enfeitado de pedras até a barra.'] } });
  povoArmas({
    espadaviking: { w: { n: 'Espada viking', reach: 1.0, dmg: 1.0, spd: 1.0, arc: 1.0, price: 140, icon: '⚔️', base: 'sword', dura: ND.espada }, kg: 1.4, cor: '#b4b8c0', forja: { ore: 4, log: 1 },
      desc: 'Lâmina larga com um sulco no meio e pomo em lóbulos. O aço de cadinho gasta 50% menos que o das outras. Uma mão.',
      hist: { povo: 'nordicos', epoca: 'séculos IX a XI', regiao: 'Escandinávia', frase: 'As melhores tinham a marca +VLFBERH+T, de aço raro na Europa da época.' } },
    barbudo: { w: { n: 'Machado barbudo', reach: 0.9, dmg: 1.05, spd: 1.1, arc: 0.9, price: 110, icon: '🪓', base: 'waraxe', barba: 2 }, kg: 1.2, cor: '#8a8f98', forja: { ore: 2, hardwood: 1 },
      desc: 'Machado leve, de lâmina que desce como uma barba e prende a borda do escudo: o golpe de cima gasta o escudo do outro ×2. Uma mão.',
      hist: { povo: 'nordicos', epoca: 'séculos VIII a XI', regiao: 'Escandinávia', frase: 'A lâmina se alonga para baixo, como uma barba, e serve de gancho.' } },
    lancaviking: { w: { n: 'Lança viking', reach: 1.05, dmg: 0.95, spd: 1.0, arc: 0.6, price: 110, icon: '🔱', stabR: 1.8, bleed: 1.25, base: 'spear' }, kg: 2.2, cor: '#9aa0a8', forja: { ore: 2, log: 2 },
      desc: 'Haste de freixo com ponta larga e longa. A estocada alcança ×1,8 e a ferida sangra ×1,25. Uma mão.',
      hist: { povo: 'nordicos', epoca: 'séculos VIII a XI', regiao: 'Escandinávia', frase: 'A arma mais comum dos vikings, de ponta larga e longa.' } } });
  /* lança de arremesso: o sistema é o de js/arremesso.js */
  if (typeof ARREM !== 'undefined') { ARREM.hasta = { n: 'Lança de arremesso', item: 'wp_hasta', mun: ['wp_hasta'], reload: 1000, alc: 11, v: 17.5, dano: { wp_hasta: 1.1 }, fica: 1, anim: 'arr_lanca', solta: 310, fura: 'pequeno' };
    WEAPONS.hasta = { n: 'Lança de arremesso', reach: 1.0, dmg: 0.7, spd: 1.0, arc: 0.6, k: 'wp_hasta', price: 20, icon: '🔱', stabR: 1.5, noSev: 1, model: 'hasta', arr: 1, base: 'spear' };
    LOOT.wp_hasta = { name: 'Lança de arremesso', price: 20, icon: '🔱', color: '#a08458', wpn: 'hasta', desc: 'Lança curta e leve dos nórdicos. Arremesso: alcance 11, recarga 1 s. Atravessa escudo pequeno, que não defende dela. Cada lança atirada fica no chão por 60 s. Leve até 3. Use para empunhar (ou O troca de arma).' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.wp_hasta = 1.2; if (typeof WPN_KG !== 'undefined') WPN_KG.hasta = 1.2; if (typeof USE !== 'undefined') USE.hasta = { name: 'Lança de arremesso', cat: 'Armas', K: 300, desc: 'Lanças de arremesso que acertam: mais dano com elas.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA.wp_hasta = 3; if (typeof ARR_CHAO !== 'undefined') ARR_CHAO.hasta = 100003;
    histPoe('wp_hasta', { povo: 'nordicos', epoca: 'séculos VIII a XI', regiao: 'Escandinávia', frase: 'Nas sagas, a batalha começa com uma lança atirada por cima do inimigo, para dá-lo a Odin.' }); if (typeof histBases === 'function') histBases(); }
  /* arco de teixo e as suas qualidades */
  if (typeof ARCOS !== 'undefined') { ARCOS.teixo = { n: 'Arco de teixo', alc: 18, puxa: 1000, dano: 1, faz: { need: { hardwood: 1, log: 1 }, nv: 3 } };
    LOOT.arco_teixo = { name: 'Arco de teixo', price: 120, icon: '🏹', color: '#8a4f2c', kg: 1, arco: 'teixo', q: 0, desc: 'Arco de uma só peça de teixo, alto e firme: alcance 18, um segundo para puxar, dano ×1. Só o Arqueiro usa. Clique para pôr na mão ou guardar.' };
    histPoe('arco_teixo', { povo: 'nordicos', epoca: 'séculos IX e X', regiao: 'Hedeby', frase: 'O arco inteiro achado no porto de Hedeby é de teixo e mede quase dois metros.' }); }
  povoEscudos({ esc_tilia: { n: 10, kg: 4, tam: 'medio', nome: 'Escudo redondo de tília', preco: 80, cor: ND.cor.verm, desc: 'Redondo e grande, de tábuas de tília pintadas, com borda de couro e umbo de ferro. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'nordicos', degrau: 'recruta', epoca: 'séculos VIII a XI', regiao: 'Escandinávia', frase: 'O barco de Gokstad levava 64 deles na borda, pintados de amarelo e de preto, um sim, um não.' } } });
  povoFocos({
    foco_runas: { como: 'wand', el: 'water', nome: 'Runas de osso', preco: 10, ic: 'ᚱ', cor: ND.cor.osso, desc: 'Foco de Mago (no lugar da varinha): plaquinhas de osso com runas, presas num cordão. +10% de dano mágico, +10 de mana; elemento Água (+10 de força).',
      hist: { povo: 'nordicos', degrau: 'recruta', epoca: 'séculos I a XI', regiao: 'Germânia e Escandinávia', frase: 'Tácito já contava que os germanos liam a sorte em lascas marcadas, jogadas sobre um pano branco.' } },
    foco_bastaor: { como: 'wand_fine', el: 'water', nome: 'Bastão rúnico', preco: 28, ic: '🪵', cor: '#7a4a2c', desc: 'Foco de Mago: bastão de quatro faces com um encantamento gravado em runas. +20% de dano mágico, +20 de mana; elemento Água (+10 de força).',
      hist: { povo: 'nordicos', degrau: 'soldado', epoca: 'c. 1300', regiao: 'Ribe, Dinamarca', frase: 'O bastão achado em Ribe traz uma reza em runas contra a febre.' } },
    foco_gjallar: { como: 'wand_arcane', el: 'water', nome: 'Gjallarhorn', preco: 90, ic: '📯', cor: ND.cor.ouro, desc: 'Foco de Mago: a trombeta de Heimdall. +30% de dano mágico, +35 de mana; elemento Água (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Madeira nobre curvada em chifre e uma gema no bocal: a Gjallarhorn.',
      hist: { povo: 'nordicos', degrau: 'elite', epoca: 'mitologia nórdica', regiao: 'Ásgard', frase: 'Heimdall vai soprá-la no começo do Ragnarök, e o som será ouvido em todos os mundos.', marca: 'Lenda' } } });
  povoLojas({
    st_arms: { pc_nd_tunica: 2, pc_nd_calcas: 2, pc_gorro: 2, pc_botas: 2, pc_luvas_couro: 2, pc_nd_conico: 2, pc_nd_brynja: 2, pc_nd_calcasc: 2, esc_tilia: 2, wp_hasta: 12 },
    smith: { wp_espadaviking: 2, wp_barbudo: 2, wp_lancaviking: 2, pc_nd_gjermundbu: 1, pc_nd_brynjal: 1, pc_nd_calcasr: 1, pc_nd_botasr: 1, pc_bracad_ferro: 1 },
    st_tailor: { pc_nd_manto: 2, pc_nd_capuz: 2 }, st_arcane: { foco_runas: 3, foco_bastaor: 2 }, gd_archer: { arco_teixo: 2 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  const veste = (p, e) => { const E = p && (p.eq && p.eq.v ? p.eq : typeof G !== 'undefined' && p === G.me ? (typeof ivEu === 'function' && ivEu()) || G.eq : null), k = E && E[e]; return k && (p.inv || {})[k] > 0 ? k : ''; };
  if (typeof S !== 'undefined') {
    /* a túnica de lã: um golpe em cada cinco não gasta */
    if (typeof pc4Gasta === 'function') Nae.gancho('pc4Gasta', 'nordicos.tunica', function (next, p, part) { if (pc4Peca(p, part) === 'pc_nd_tunica' && Math.random() < ND.gasta) return; return next(p, part); }, 43770);
    /* elmo de Gjermundbu: o golpe na cabeça sai sem crítico (arma, flecha e arremesso) */
    const gj = q => /^pc_nd_gjermundbu/.test(veste(q, 'cabeca')), sem = fn => { const v = S._semCrit; S._semCrit = 1; try { return fn(); } finally { S._semCrit = v; } };
    if (typeof roll === 'function') Nae.gancho('roll', 'nordicos.elmo', function (next, ...a) { let r = next(...a); if (S._semCrit && r && r.crit) { for (let i = 0; i < 12 && r.crit; i++) r = next(...a); if (r.crit) r = Object.assign({}, r, { crit: false }); } return r; }, 43771);
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'nordicos.elmo', function (next, p, q, A, now) { return A && STRIKES[A.k] && STRIKES[A.k].zone === 'head' && gj(q) ? sem(() => next(p, q, A, now)) : next(p, q, A, now); }, 43772);
    /* e a lança de arremesso passa direto pelo escudo pequeno */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'nordicos.acerto', function (next, A, p, q, k, part, ...r) { const D = A.arr && ARREM[A.arr], fura = k === 'p' && D && D.fura && q && escuDe(q) && ESC_DE[escuDe(q)] === D.fura, hp = fura ? q.shieldHp ?? 100 : 0, vai = () => next(A, p, q, k, part, ...r); if (fura) q.shieldHp = 0; try { return k === 'p' && part === 'head' && gj(q) ? sem(vai) : vai(); } finally { if (fura) q.shieldHp = hp; } }, 43773);
    /* espada viking gasta metade; machado barbudo: de cima, o escudo do outro sofre o dobro */
    if (typeof wpnWear === 'function') Nae.gancho('wpnWear', 'nordicos.espada', function (next, p, k, n) { const W = WEAPONS[k]; return next(p, k, W && W.dura ? n * W.dura : n); }, 43774);
    if (typeof playerStrike === 'function') Nae.gancho('playerStrike', 'nordicos.barba', function (next, p, k, ...r) { const x = next(p, k, ...r), A = p && p.atk, W = A && WEAPONS[A.wpn]; if (W && W.barba && A.k === 'over' && !A._barba) { A._barba = 1; A.shK = (A.shK || 1) * W.barba; } return x; }, 43775);
  }
  /* cliente: a esquiva com a brynja curta */
  if (typeof G !== 'undefined' && typeof speedMul === 'function') Nae.gancho('speedMul', 'nordicos.esquiva', function (next) { try { if (G.dodge && !G.dodge._nd) { G.dodge._nd = 1; if (veste(G.me, 'tronco') === 'pc_nd_brynja') G.dodge.dist = (G.dodge.dist || DODGE.dist) * ND.esquiva; } } catch (e) { } return next(); }, 43776);
  if (typeof WEAPONS !== 'undefined') { if (WEAPONS.waraxe) WEAPONS.waraxe.model = 'dinamarques'; if (WEAPONS.staff) WEAPONS.staff.model = 'volva'; }
  /* o Mago de peças soltas segura o cajado de völva; NPCs e trajes continuam com o deles */
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'nordicos.cajado', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const t = String(skinId || '').split('~'); if (cls === 'mage' && L.weapon === 'staff' && t.some(x => /^p[0-9a-z]{5}/.test(x))) L.weapon = 'volva'; if (t.includes('e10')) { L.shield = 'tilia'; L.shieldC = ND.cor.verm; } } catch (e) { } return L; }, 43777);
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
/* armas na mão: para -Y, com o fio para -Z. A ordem fica abaixo da cor de qualidade (43761), que pinta por cima */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'nordicos.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['espadaviking', 'barbudo', 'lancaviking', 'hasta', 'dinamarques', 'volva', 'teixo'].includes(k)) return next(L, S, trimM);
  const pc = typeof window !== 'undefined' && window.PC3 && PC3.mt, g = new THREE.Group(), W = { obj: g }, fer = pc ? pc('ferro', '#848b96') : mat('#848b96', 'metal'), esc = pc ? pc('ferro', '#4a4f57') : mat('#4a4f57', 'metal'), br = pc ? pc('bronze', ND.cor.bronze) : mat(ND.cor.bronze, 'gold'), mad = mat('#6e4a2a', 'wood'), madE = mat('#4a2f1a', 'wood'), cou = mat('#4a2e18', 'leather');
  const cil = (r1, r2, h, m, x, y, z, n = 8) => { const o = mesh(cylG(r1 * S, r2 * S, h * S, n), m, x * S, y * S, z * S); g.add(o); return o; };
  /* lâmina em losango, para o ferro pegar luz e sombra */
  const fio = (pts, d, m) => { const pos = [], q = (a, b, c) => pos.push(...a, ...b, ...c), V = (x, y, z) => [x * S, y * S, z * S]; for (let i = 0; i + 1 < pts.length; i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [w0, y0] = pts[i], [w1, y1] = pts[i + 1], a = V(sx * w0, y0, 0), b = V(sx * w1, y1, 0), c = V(0, y0, sz * Math.min(d, w0 * 0.6)), e = V(0, y1, sz * Math.min(d, w1 * 0.6)); if (sx * sz * (y1 > y0 ? 1 : -1) > 0) { q(a, b, c); q(b, e, c); } else { q(a, c, b); q(b, c, e); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2).map((_, i) => pos[(i >> 1) * 3 + (i % 2)] / S * 2), 2)); ge.computeVertexNormals(); const o = new THREE.Mesh(ge, m); o.castShadow = true; return o; };
  /* ferro de machado: contorno em (para a frente, altura), grosso no olho e fino no fio */
  const ferroM = (pts, y0, esp, m) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const ge = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 10 }), P = ge.attributes.position, mx = Math.max(...pts.map(q => q[0])); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i) - 0.5, e = esp * (1 - 0.93 * Math.pow(Math.max(0, x) / mx, 0.8)); P.setXYZ(i, z * e * S, (y + y0) * S, -x * S); } ge.computeVertexNormals(); const M2 = m.clone(); M2.side = THREE.DoubleSide; const o = new THREE.Mesh(ge, M2); o.castShadow = true; g.add(o); return o; };
  if (k === 'espadaviking') { const bl = fio([[0.037, -0.03], [0.036, -0.4], [0.03, -0.68], [0.02, -0.76], [0.001, -0.81]], 0.011, fer); bl.rotation.y = Math.PI / 2; g.add(bl); g.add(mesh(boxG(0.024 * S, 0.56 * S, 0.014 * S), esc, 0, -0.32 * S, 0));
    const gd = mesh(boxG(0.034 * S, 0.028 * S, 0.14 * S), br, 0, -0.018 * S, 0); g.add(gd); cil(0.015, 0.016, 0.09, cou, 0, 0.042, 0); g.add(mesh(boxG(0.032 * S, 0.022 * S, 0.1 * S), br, 0, 0.096 * S, 0)); for (const [z, r] of [[-0.03, 0.02], [0, 0.028], [0.03, 0.02]]) { const b = mesh(sphG(r * S), br, 0, 0.114 * S, z * S); b.scale.set(0.62, 1, 1); g.add(b); } return W; }
  if (k === 'lancaviking' || k === 'hasta') { const jav = k === 'hasta', y = jav ? 0.62 : 1.06; cil(jav ? 0.012 : 0.017, jav ? 0.014 : 0.019, jav ? 1.1 : 1.6, mad, 0, jav ? 0.08 : 0.26, 0); cil(0.023, jav ? 0.015 : 0.02, 0.13, fer, 0, y, 0);
    g.add(fio(jav ? [[0.012, y + 0.05], [0.03, y + 0.1], [0.03, y + 0.16], [0.001, y + 0.3]] : [[0.016, y + 0.05], [0.05, y + 0.1], [0.056, y + 0.17], [0.044, y + 0.31], [0.022, y + 0.43], [0.001, y + 0.5]], jav ? 0.008 : 0.012, fer)); for (let i = 0; i < 3; i++) cil(0.0245, 0.0245, 0.008, br, 0, y - 0.04 + i * 0.03, 0); if (jav) for (let i = 0; i < 3; i++) cil(0.016, 0.016, 0.02, cou, 0, -0.04 + i * 0.04, 0); else cil(0.022, 0.022, 0.18, cou, 0, 0, 0); g.rotation.x = Math.PI; W.flip = true; return W; }
  if (k === 'barbudo') { cil(0.016, 0.019, 0.78, mad, 0, -0.2, 0); cil(0.021, 0.021, 0.12, cou, 0, 0.02, 0); ferroM([[-0.03, 0.035], [0.03, 0.03], [0.09, 0.05], [0.15, 0.085], [0.165, 0.03], [0.162, -0.06], [0.14, -0.15], [0.105, -0.155], [0.085, -0.08], [0.05, -0.035], [-0.03, -0.035]], -0.52, 0.042, fer); cil(0.024, 0.024, 0.085, esc, 0, -0.52, 0); return W; }
  if (k === 'dinamarques') { cil(0.016, 0.02, 1.02, madE, 0, -0.28, 0); cil(0.022, 0.022, 0.16, cou, 0, 0.02, 0); ferroM([[-0.035, 0.035], [0.035, 0.026], [0.09, 0.055], [0.15, 0.115], [0.195, 0.16], [0.222, 0.09], [0.23, 0.0], [0.222, -0.09], [0.195, -0.16], [0.15, -0.115], [0.09, -0.055], [0.035, -0.026], [-0.035, -0.035]], -0.7, 0.044, fer); cil(0.026, 0.026, 0.085, esc, 0, -0.7, 0); for (const y of [-0.655, -0.745]) cil(0.028, 0.028, 0.012, br, 0, y, 0); return W; }
  if (k === 'volva') { const orb = L.orb || '#7fb2ff', om = mat(orb, 'gem', { emissive: orb, emissiveIntensity: 1.2 }); cil(0.018, 0.023, 1.5, esc, 0, -0.22, 0); for (const y of [0.46, 0.1, -0.12, -0.6, -0.86]) cil(0.03, 0.03, 0.022, br, 0, y, 0, 12);
    /* a cesta de varetas de ferro, com a pedra dentro */
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, V = [0, 0.25, 0.5, 0.75, 1].map(t => new THREE.Vector3(Math.cos(a + t * 0.9) * (0.018 + 0.05 * Math.sin(t * Math.PI)) * S, (-0.98 - t * 0.24) * S, Math.sin(a + t * 0.9) * (0.018 + 0.05 * Math.sin(t * Math.PI)) * S)); const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 14, 0.0075 * S, 5), br); o.castShadow = true; g.add(o); } g.add(mesh(sphG(0.034 * S), om, 0, -1.1 * S, 0)); cil(0.026, 0.012, 0.05, br, 0, -1.245, 0); { const tp = new THREE.Object3D(); tp.position.set(0, -1.12 * S, 0); g.add(tp); W.tip = tp; } W.flip = false; return W; }
  /* arco de teixo: o arco de sempre, com o cerne escuro e o alburno claro, pontas de chifre */
  const B = next(Object.assign({}, L, { weapon: 'bow' }), S, trimM); if (B && B.bow) { B.bow.arc.material = mat('#9a5a2e', 'wood'); const c = B.bow.arc.clone(); c.material = mat('#e0c48c', 'wood'); c.scale.set(0.62, 1, 1); c.position.z -= 0.009 * S; B.obj.add(c); for (const s of [-1, 1]) { const o = mesh(coneG(0.018 * S, 0.07 * S, 7), mat('#e8dfc8', 'cloth'), 0, s * B.bow.half * 1.02, -0.2 * S); o.rotation.x = s > 0 ? -0.55 : Math.PI + 0.55; B.obj.add(o); } } return B;
}, 43741);

/* escudo redondo de tábuas pintadas, com umbo de ferro e borda de couro costurada */
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsn = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'tilia') return _bsn(L, S, accM, trimM);
  const g = new THREE.Group(), R0 = 0.37, cy = -0.03, M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.88, envMapIntensity: 0.3, side: THREE.DoubleSide }), fe = window.PC3 && PC3.mt ? PC3.mt('ferro', '#7c838d') : mat('#7c838d', 'metal'), zr = r => 0.032 - r * r * 0.12;
  const setor = (a0, a1, r0, r1, z, m) => { const N = 14, K = 5, pos = [], ix = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const r = r0 + (r1 - r0) * i / K, a = a0 + (a1 - a0) * j / N; pos.push(Math.cos(a) * r * S, (cy + Math.sin(a) * r) * S, (zr(r) + z) * S); if (i < K && j < N) { const q = i * (N + 1) + j; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(ix); ge.computeVertexNormals(); const o = new THREE.Mesh(ge, m); o.castShadow = true; g.add(o); };
  const vm = M(ND.cor.verm), la = M('#d9caa2'); for (let i = 0; i < 8; i++) setor(i * Math.PI / 4, (i + 1) * Math.PI / 4, 0, R0, 0, i % 2 ? vm : la); setor(0, Math.PI * 2, 0, R0, -0.014, M('#6a4628'));
  /* juntas das tábuas */
  const jt = M('#3a2716'); for (const x of [-0.24, -0.12, 0, 0.12, 0.24]) { const h = Math.sqrt(R0 * R0 - x * x) * 1.96; g.add(mesh(boxG(0.005 * S, h * S, 0.004 * S), jt, x * S, cy * S, (zr(Math.abs(x) * 0.8 + 0.1) + 0.0015) * S)); }
  const V = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; V.push(new THREE.Vector3(Math.cos(a) * R0 * S, (cy + Math.sin(a) * R0) * S, zr(R0) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 90, 0.012 * S, 6, true), mat('#4a3018', 'leather')));
  const um = mesh(sphG(1), fe, 0, cy * S, 0.034 * S); um.scale.set(0.078 * S, 0.078 * S, 0.058 * S); g.add(um); g.add(mesh(new THREE.CylinderGeometry(0.104 * S, 0.104 * S, 0.008 * S, 28).rotateX(Math.PI / 2), fe, 0, cy * S, 0.036 * S)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; g.add(mesh(sphG(0.0085 * S), fe, Math.cos(a) * 0.092 * S, (cy + Math.sin(a) * 0.092) * S, 0.042 * S)); }
  return g; }; }

/* focos na mão livre */
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_runas(g, S) { const o = mat(ND.cor.osso, 'cloth'), r = mat('#8c2a1c', 'cloth'), c = mat('#5a3a22', 'leather'), V = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; V.push(new THREE.Vector3(Math.sin(a) * 0.055 * S, (-0.13 + Math.cos(a) * 0.14) * S, 0.045 * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 40, 0.0045 * S, 5, true), c));
    [[-0.052, -0.1, 0.3], [0.054, -0.14, -0.35], [-0.04, -0.22, 0.55], [0.036, -0.25, -0.5], [-0.002, -0.3, 0.05]].forEach(([x, y, a], i) => { const q = new THREE.Group(); q.position.set(x * S, y * S, 0.052 * S); q.rotation.z = a; q.add(mesh(boxG(0.044 * S, 0.068 * S, 0.012 * S), o)); for (const z of [-1, 1]) { q.add(mesh(boxG(0.006 * S, 0.05 * S, 0.002 * S), r, -0.005 * S, 0, z * 0.007 * S)); const t = mesh(boxG(0.005 * S, 0.026 * S, 0.002 * S), r, 0.005 * S, (i % 2 ? 0.01 : -0.006) * S, z * 0.007 * S); t.rotation.z = i % 3 - 1 || 0.8; q.add(t); } g.add(q); }); },
  foco_bastaor(g, S) { const m = mat('#7a4a2c', 'wood'), r = mat('#c23a22', 'cloth'); const b = mesh(boxG(0.03 * S, 0.56 * S, 0.03 * S), m, 0, -0.13 * S, 0.042 * S); g.add(b); for (let i = 0; i < 9; i++) { const y = (0.1 - i * 0.052) * S; for (const [x, z, ry] of [[0, 0.0585, 0], [0.0165, 0.042, Math.PI / 2]]) { const q = new THREE.Group(); q.position.set(x * S, y, z * S); q.rotation.y = ry; q.add(mesh(boxG(0.0045 * S, 0.034 * S, 0.002 * S), r)); const t = mesh(boxG(0.0045 * S, 0.02 * S, 0.002 * S), r, 0.005 * S, (i % 2 ? 0.008 : -0.004) * S, 0); t.rotation.z = [0.8, -0.8, 0.5][i % 3]; q.add(t); g.add(q); } } for (const y of [0.15, -0.41]) g.add(mesh(cylG(0.022 * S, 0.022 * S, 0.022 * S, 10), mat(ND.cor.bronze, 'gold', { roughness: 0.4 }), 0, y * S, 0.042 * S)); },
  foco_gjallar(g, S) { const m = mat('#e4d6b0', 'cloth', { roughness: 0.45 }), o = mat(ND.cor.ouro, 'gold', { roughness: 0.3 }), N = 22, P = t => { const a = -0.5 + t * 2.3; return new THREE.Vector3(0.02 * S, (-0.02 - Math.sin(a) * 0.21) * S, (0.09 + Math.cos(a) * 0.2 - 0.13) * S); }, r = t => 0.01 + 0.047 * Math.pow(t, 1.25);
    const K = 14, pos = [], ix = []; for (let i = 0; i <= N; i++) { const t = i / N, c = P(t), d = P(Math.min(1, t + 0.01)).sub(P(Math.max(0, t - 0.01))).normalize(), u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3().crossVectors(d, u); for (let j = 0; j <= K; j++) { const a = j / K * Math.PI * 2, q = c.clone().addScaledVector(u, Math.cos(a) * r(t) * S).addScaledVector(v, Math.sin(a) * r(t) * S); pos.push(q.x, q.y, q.z); if (i < N && j < K) { const w = i * (K + 1) + j; ix.push(w, w + K + 1, w + 1, w + 1, w + K + 1, w + K + 2); } } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(ix); ge.computeVertexNormals(); const M2 = m.clone(); M2.side = THREE.DoubleSide; g.add(mesh(ge, M2));
    for (const t of [0.02, 0.36, 0.68, 0.99]) { const q = mesh(new THREE.TorusGeometry((r(t) + 0.004) * S, 0.007 * S, 8, 20), o), d = P(Math.min(1, t + 0.01)).sub(P(Math.max(0, t - 0.01))).normalize(); q.position.copy(P(t)); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); g.add(q); } g.add(mesh(sphG(0.014 * S), mat('#5ac8f0', 'gem', { emissive: '#2a8ac0', emissiveIntensity: 0.9 }), P(0).x, P(0).y, P(0).z)); } });

/* cor das pernas por baixo das calças */
if (typeof Nae !== 'undefined' && typeof pcaLook === 'function') Nae.gancho('pcaLook', 'nordicos.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (P && /^pc_nd_calcas/.test(P.pernas || '')) R.legs = T(P.pernas === 'pc_nd_calcas' ? ND.cor.laE : ND.cor.couro); } catch (e) { } return R; }, 43778);

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pv = P3 && P3.pv, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!pv || !pe || !pc || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, luva, semEnfeite, semAba } = P3, { suave } = pv, { capa, frente, faixa } = pe, { longas, tunicaL, calca, mantoAberto } = pc, PI = Math.PI, C = ND.cor;
  const ferro = t => t ? mt('aco', '#b4bac6') : mt('ferro', C.ferro), ferroE = t => t ? mt('aco', '#6a7080') : mt('ferro', C.ferroE), malha = t => t ? mt('malha', '#a8b0be') : mt('malha', '#757b85'), bronze = () => mt('bronze', C.bronze), couro = () => mt('couro', C.couro), couroE = () => mt('couro', C.couroE), la = h => mt('pano', h, { roughness: 1 });
  /* pele curta: anel com gomos desencontrados */
  const pelo = (p, S, r, y, h, hex, n = 16, ez = 1.06) => { const m = la(hex), m2 = la(hex === C.pele ? '#5f4a34' : hex); p(torno([[y + h / 2, r - 0.004], [y + h / 4, r + 0.011], [y - h / 4, r + 0.012], [y - h / 2, r - 0.003]], S, 28, 4, 0.5), m, 0, 0, -0.005 * S, 0, 0, 0, [1, 1, ez]); const G0 = bola(0.02, S, 7, 5); for (let i = 0; i < n; i++) { const a = (i + (i % 2) * 0.3) / n * 2 * PI; p(G0, i % 3 ? m : m2, Math.cos(a) * (r + 0.007) * S, (y + (i % 2 ? 0.006 : -0.006)) * S, (Math.sin(a) * (r + 0.007) * ez - 0.005) * S, 0, -a, 0, [0.6, 0.95, 0.95]); } };

  /* ---- cabeça ---- */
  CB.pc_gorro = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = couro(), e = couroE(), perf = [[0.196, 0], [0.19, 0.04], [0.168, 0.086], [0.128, 0.122], [0.08, 0.142], [0.03, 0.15], [0, 0.15]]; p(capa(perf, () => 0.045, S, { M: 60, N: 22 })[0], m);
    for (const a of [0, PI / 2]) { const V = []; for (let i = 0; i <= 20; i++) { const t = -1.28 + i / 20 * 2.56; V.push(new THREE.Vector3(Math.cos(a) * Math.sin(t) * 0.154 * S, (0.05 + Math.cos(t) * 0.15) * S, (Math.sin(a) * Math.sin(t) * 0.164 - 0.006) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 30, 0.0048 * S, 5), e); } pelo(p, S, 0.143, 0.052, 0.05, C.pele, 22, 1.07); };
  /* cúpula de ferro em gomos, com aro na testa e nervuras */
  const nervuras = (p, S, perf, m, r, angs, y0) => { for (const a of angs) { const V = []; for (const [y, q] of perf) if (y >= y0) V.push(new THREE.Vector3(Math.sin(a) * (q + 0.002) * S, y * S, (Math.cos(a) * (q + 0.002) * 1.07 - 0.006) * S)); if (V.length > 2) p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 24, r * S, 6), m); } };
  CB.pc_nd_conico = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(), e = ferroE(), perf = [[0.268, 0.002], [0.25, 0.018], [0.215, 0.05], [0.17, 0.088], [0.125, 0.12], [0.085, 0.14], [0.05, 0.149], [0.03, 0.151]]; p(capa(perf, () => 0.04, S, { M: 80, N: 30 })[0], m); nervuras(p, S, perf, e, 0.006, [0, PI / 2, PI, -PI / 2], 0.05); p(torno([[0.034, 0.152], [0.05, 0.157], [0.074, 0.15]], S, 40, 4, 0.4), e, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]);
    p(caixa(0.026, 0.115, 0.011, S), e, 0, -0.008 * S, 0.163 * S, 0.06); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + 0.2; p(bola(0.006, S, 6, 5), m, Math.sin(a) * 0.158 * S, 0.053 * S, (Math.cos(a) * 0.168 - 0.006) * S); } p(bola(0.011, S, 8, 6), e, 0, 0.268 * S, -0.006 * S); };
  CB.pc_nd_gjermundbu = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(t), e = t ? mt('aco', '#7a8090') : ferroE(), perf = [[0.222, 0.002], [0.215, 0.034], [0.19, 0.078], [0.15, 0.116], [0.1, 0.142], [0.06, 0.152], [0.04, 0.154]]; p(capa(perf, () => 0.046, S, { M: 80, N: 30 })[0], m); nervuras(p, S, perf, e, 0.0075, [0, PI / 2, PI, -PI / 2], 0.05); p(torno([[0.036, 0.155], [0.054, 0.161], [0.078, 0.154]], S, 40, 4, 0.4), e, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); p(new THREE.ConeGeometry(0.011 * S, 0.05 * S, 8), e, 0, 0.243 * S, -0.006 * S); for (const a of [PI / 4, 3 * PI / 4, -PI / 4, -3 * PI / 4]) p(bola(0.0075, S, 6, 5), e, Math.sin(a) * 0.126 * S, 0.142 * S, (Math.cos(a) * 0.134 - 0.006) * S);
    /* a guarda em óculos: dois aros, a sobrancelha e o nariz */
    for (const s of [-1, 1]) { p(aro(0.043, 0.0115, S, 30), m, s * 0.05 * S, 0.006 * S, 0.142 * S, 0, s * 0.34, 0, [1.06, 0.86, 1]); p(aro(0.043, 0.005, S, 30), e, s * 0.051 * S, 0.006 * S, 0.153 * S, 0, s * 0.34, 0, [1.06, 0.86, 1]); } p(caixa(0.022, 0.11, 0.014, S), m, 0, -0.002 * S, 0.158 * S, 0.05); p(caixa(0.034, 0.02, 0.014, S), e, 0, -0.052 * S, 0.155 * S);
    /* malha na nuca, das orelhas para trás */
    const cota = new THREE.CylinderGeometry(0.152 * S, 0.19 * S, 0.2 * S, 40, 4, true, PI * 0.42, PI * 1.16); p(cota, malha(t), 0, -0.062 * S, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); };
  CB.pc_nd_gjermundbu_t = (R, L, S, P) => CB.pc_nd_gjermundbu(R, L, S, P, 1);
  CB.pc_nd_capuz = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = la(C.cordeiro), perf = [[0.188, 0], [0.182, 0.042], [0.162, 0.086], [0.126, 0.124], [0.078, 0.15], [0.02, 0.163], [-0.06, 0.168], [-0.14, 0.166], [-0.24, 0.172]], fim = f => { const a = Math.abs(f); return a < 0.72 ? 0.074 : a < 1.2 ? 0.074 - suave(a, 0.72, 1.2) * 0.25 : -0.176 - 0.04 * suave(a, 1.6, 2.8); }; p(capa(perf, fim, S, { M: 90, abre: (f, y) => 0.004 * Math.sin(f * 19) * Math.sin(y * 70) + (Math.abs(f) > 0.6 && y < -0.02 ? (-0.02 - y) * 0.16 : 0) })[0], m); const G0 = bola(0.019, S, 7, 5), br = la('#ece6d8'); for (let i = 0; i < 30; i++) { const f = -1.2 + i / 29 * 2.4, y = fim(f), r = y > 0 ? 0.146 : 0.168; p(G0, br, Math.sin(f) * r * S, y * S, (Math.cos(f) * r * 1.08 - 0.004) * S, 0, 0, 0, [0.8, 0.8, 0.7]); } };

  /* ---- tronco ---- */
  const cinto = (p, P, S, f, m, fv) => { faixa(p, P, S, -0.03, -0.08, f, m); p(aro(0.024, 0.0065, S, 18), fv, 0, -0.055 * S, frente(P, 0, -0.055, f + 0.003) * S); };
  TR.pc_nd_tunica = (R, L, S, P) => { const m = la(C.la), b = la(C.verm), p = tunicaL(R, S, P, m, -0.4); longas(R, S, m); p(casca(P, S, -0.36, -0.402, (y, a) => 0.018 + 0.07 * (-0.1 - y) + 0.005 * Math.sin(a * 11), { N: 2, pernas: 1, pende: -0.12 }), b); p(torno([[0.514, 0.094], [0.535, 0.085], [0.56, 0.08]], S, 26, 2, 0.4), b, 0, 0, -0.006 * S); p(caixa(0.05, 0.16, 0.006, S), b, 0, 0.44 * S, frente(P, 0, 0.44, 0.018) * S, -0.1); for (let k = 0; k < 3; k++) p(bola(0.008, S, 8, 6), bronze(), 0, (0.49 - k * 0.045) * S, frente(P, 0, 0.49 - k * 0.045, 0.024) * S); for (const A of [R.A, R.B]) novo(A.el, 'tronco').p(torno([[-0.1, 0.062], [-0.14, 0.061]], S, 20, 2, 0.4), b);
    cinto(p, P, S, 0.022, couro(), bronze()); p(caixa(0.075, 0.07, 0.035, S), couroE(), -0.11 * S, -0.115 * S, frente(P, 0.11, -0.1, 0.028) * S, 0, -0.5); };
  /* a brynja: malha por cima da túnica de cor */
  const brynja = (R, S, P, t, o) => { const pano = la(o.pano), p = tunicaL(R, S, P, pano, o.barra - 0.085); longas(R, S, pano, 0.07); const m = malha(t); p(casca(P, S, 0.548, o.barra, (y, a) => 0.023 + (y < -0.1 ? 0.085 * (-0.1 - y) + 0.005 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 7, v: 9, N: 38, pernas: 1, pende: -0.12 }), m); for (const A of [R.A, R.B]) { novo(A.sh, 'tronco').p(torno([[0.034, 0.068], [0.014, 0.09], [-0.06, 0.092], [-0.17, 0.088]].concat(o.longa ? [[-0.3, 0.08]] : []), S, 24, 3.4, 2), m); if (o.longa) novo(A.el, 'tronco').p(torno([[0.02, 0.076], [-0.05, 0.074]], S, 22, 3.4, 1), m); } p(torno([[0.53, 0.092], [0.556, 0.084]], S, 26, 4, 0.4), m, 0, 0, -0.006 * S); return p; };
  TR.pc_nd_brynja = (R, L, S, P) => { const p = brynja(R, S, P, 0, { pano: C.azul, barra: -0.2 }); cinto(p, P, S, 0.034, couroE(), bronze()); p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.13, 0.5], [0.06, 0.34], [-0.03, 0.14], [-0.12, -0.03]].map(([x, y]) => new THREE.Vector3(x * S, y * S, frente(P, x, y, 0.036) * S))), 24, 0.013 * S, 5), couro()); };
  TR.pc_nd_brynjal = (R, L, S, P, t) => { const p = brynja(R, S, P, t, { pano: C.verm, barra: -0.4, longa: 1 }); cinto(p, P, S, 0.036, couroE(), t ? ferro(t) : bronze());
    /* gola de pele curta nos ombros, presa por um broche redondo */
    const m = la(C.pele), m2 = la('#5f4a34'); p(casca(P, S, 0.556, 0.41, y => 0.04 + 0.028 * (0.556 - y) / 0.146, { u: 6, v: 2, N: 8, M: 72 }), m); const G0 = bola(0.034, S, 8, 6); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, x = Math.cos(a), z = Math.sin(a), tr = z < 0; const zf = frente(P, Math.abs(x) * 0.15, 0.42, 0.05, tr); p(G0, i % 2 ? m : m2, x * 0.175 * S, (0.418 + (i % 2) * 0.016 + Math.abs(x) * 0.012) * S, (Math.abs(x) > 0.9 ? z * 0.1 : zf * Math.min(1, Math.abs(z) * 1.25)) * S, 0, -a, 0, [0.7, 0.62, 0.95]); } const z = frente(P, 0, 0.44, 0.07); p(new THREE.CylinderGeometry(0.033 * S, 0.033 * S, 0.014 * S, 22), mt('ouro', C.ouro), 0, 0.452 * S, z * S, PI / 2); p(bola(0.013, S, 10, 8), mt('liso', C.verm, { roughness: 0.35 }), 0, 0.452 * S, (z + 0.008) * S, 0, 0, 0, [1, 1, 0.6]); };
  TR.pc_nd_brynjal_t = (R, L, S, P) => TR.pc_nd_brynjal(R, L, S, P, 1);
  TR.pc_nd_manto = (R, L, S, P) => { const pr = mt('prata', '#cfd5df', { roughness: 0.3 }), { p, eu } = mantoAberto(R, S, P, { tunica: la('#8f8670'), manto: la('#2c4a78'), borda: la('#1c2f50'), corda: couro(), broche: 0 }); /* as pedras até a barra */ for (const V of eu) for (let i = 3; i < V.length; i += 5) p(bola(0.0125, S, 8, 6), i % 2 ? pr : mt('liso', '#7ac0e0', { roughness: 0.2 }), V[i].x, V[i].y, V[i].z + 0.008 * S); for (const s of [-1, 1]) { const z = frente(P, 0.09, 0.44, 0.05); p(bola(0.026, S, 12, 8), bronze(), s * 0.09 * S, 0.44 * S, z * S, 0, 0, 0, [0.8, 1.15, 0.5]); } for (let i = 0; i < 9; i++) { const x = -0.08 + i * 0.02, y = 0.425 - 0.05 * (1 - Math.pow(x / 0.08, 2)); p(bola(0.0095, S, 7, 6), mt('liso', ['#5aa0c8', '#d8b048', '#b84030'][i % 3], { roughness: 0.2 }), x * S, y * S, frente(P, x, y, 0.045) * S); } };

  /* ---- pernas: calça folgada e faixas enroladas do joelho ao tornozelo ---- */
  const calcas = (R, S, P, m, fx, fx2) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.03, -0.17, 0.012, { N: 8, u: 5, v: 1, pernas: 1 }), m); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'), s = G0 === R.LA ? -1 : 1; a.p(torno([[0.0, 0.088], [-0.08, 0.101], [-0.2, 0.103], [-0.32, 0.097], [-0.43, 0.09]], S, 24, 3, 3), m); b.p(torno([[0.04, 0.084], [0.0, 0.094], [-0.06, 0.092]], S, 24, 3, 1), m); for (let i = 0; i < 9; i++) { const y = -0.055 - i * 0.036, r = 0.0905 - i * 0.0042; b.p(torno([[0.021, r - 0.003], [0.015, r + 0.002], [-0.015, r + 0.001], [-0.021, r - 0.005]], S, 22, 2, 0.4), i % 2 && fx2 ? fx2 : fx, 0, y * S, 0, 0.1, 0, s * 0.13); } } };
  PN.pc_nd_calcas = (R, L, S, P) => calcas(R, S, P, la(C.laE), la('#8d7f63'), la('#776a50'));
  PN.pc_nd_calcasc = (R, L, S, P) => calcas(R, S, P, la('#4d5a63'), couro(), couroE());
  PN.pc_nd_calcasr = (R, L, S, P, t) => { calcas(R, S, P, couro(), couroE(), la(C.verm)); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.kn, 'pernas'), a = novo(G0.hp, 'pernas'); b.p(new THREE.SphereGeometry(0.094 * S, 18, 10, 0, 2 * PI, 0, PI * 0.5), ferro(t), 0, -0.015 * S, 0.06 * S, PI / 2, 0, 0, [0.72, 0.5, 0.82]); a.p(torno([[-0.17, 0.106], [-0.2, 0.107], [-0.23, 0.104]], S, 24, 3, 0.4), couroE()); for (const x of [-0.04, 0, 0.04]) a.p(caixa(0.018, 0.15, 0.007, S), ferro(t), x * S, -0.32 * S, (0.1 - Math.abs(x) * 0.22) * S, -0.04, x * 5); } };
  PN.pc_nd_calcasr_t = (R, L, S, P) => PN.pc_nd_calcasr(R, L, S, P, 1);

  /* ---- pés ---- */
  PS.pc_botas = (R, L, S) => { calca(R, S, mt('couro', '#573719'), couroE(), [[-0.2, 0.087], [-0.24, 0.081], [-0.32, 0.068], [-0.39, 0.059], [-0.43, 0.058]]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), s = G0 === R.LA ? -1 : 1; pelo(a.p, S, 0.083, -0.205, 0.04, C.pele, 14, 1); for (const y of [-0.29, -0.36]) a.p(aro(y === -0.29 ? 0.075 : 0.064, 0.006, S, 20), couroE(), 0, y * S, 0, PI / 2, 0.12 * s); a.p(bola(0.009, S, 8, 6), mt('liso', C.osso), s * 0.062 * S, -0.33 * S, 0.04 * S); } };
  PS.pc_nd_botasr = (R, L, S, P, t) => { calca(R, S, mt('couro', t ? '#3a281a' : '#452b17'), couroE(), [[-0.13, 0.097], [-0.18, 0.093], [-0.3, 0.075], [-0.38, 0.061], [-0.43, 0.059]]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) { const o = a.p(caixa(0.02, 0.23, 0.008, S), ferro(t), Math.sin(x) * 0.087 * S, -0.265 * S, Math.cos(x) * 0.087 * S); o.rotation.set(0.13 * Math.cos(x), x, 0); } for (const [y, r] of [[-0.17, 0.101], [-0.27, 0.089], [-0.365, 0.073]]) a.p(aro(r, 0.0075, S, 24), couroE(), 0, y * S, 0, PI / 2); b.p(bola(0.06, S, 16, 8), ferro(t), 0, 0.026 * S, 0.112 * S, 0, 0, 0, [0.9, 0.6, 0.85]); } };
  PS.pc_nd_botasr_t = (R, L, S, P) => PS.pc_nd_botasr(R, L, S, P, 1);

  /* ---- mãos ---- */
  MA.pc_luvas_couro = (R, L, S) => { for (const A of [R.A, R.B]) { const g = luva(A, S, mt('couro', '#573719'), [[0.015, 0.05], [0.07, 0.057], [0.13, 0.067]]); g.p(aro(0.0585, 0.005, S, 20), couroE(), 0, 0.066 * S, 0, PI / 2); pelo(g.p, S, 0.063, 0.135, 0.038, C.pele, 12, 1); } };
  MA.pc_bracad_ferro = (R, L, S, P, t) => { const m = ferro(t), e = ferroE(t), c = couroE(); for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.053], [0.1, 0.061], [0.18, 0.072]], S, 22, 2, 2), c); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, o = g.p(caixa(0.026, 0.145, 0.007, S), m, Math.cos(a) * 0.067 * S, 0.108 * S, Math.sin(a) * 0.067 * S); o.rotation.set(0, PI / 2 - a, 0); } for (const y of [0.042, 0.176]) g.p(aro(y < 0.1 ? 0.061 : 0.077, 0.006, S, 22), e, 0, y * S, 0, PI / 2); } };
  MA.pc_bracad_ferro_t = (R, L, S, P) => MA.pc_bracad_ferro(R, L, S, P, 1);
})();
