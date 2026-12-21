// ============================================================
//  TUPIS (v1.394.0, etapa 7 do equipamento histórico, entrega 4). Resumo do dono de 21/12 (etapa 7, Américas).
//  Os tupinambás do século XVI, na costa do Brasil. Lutavam quase sem armadura: a proteção por degrau é regra do jogo.
//    · Guerreiro tupinambá (20%): cocar de penas curto, pintura de jenipapo com colar, jarreteiras de algodão, tornozeleiras
//      de sementes e braçadeiras de penas. A pintura: 20% mais difícil de ser notado por monstros.
//    · Guerreiro de muitos nomes (30%): cocar de penas de arara, colar de conchas e dentes, jarreteiras com penas, com as
//      tornozeleiras e as braçadeiras. O colar: ao derrotar um inimigo, +10% de dano por 10 s.
//    · Morubixaba (45%): cocar grande, colares com enduape, jarreteiras, tornozeleiras de chocalho e braçadeiras de penas. O
//      cocar: +5% de vida e +5% de fôlego. Temperadas: 55%.
//    · Tacape (duas mãos; atordoa ×2; não decepa) e o arco tupi (alcance 19, puxa 1,1 s, dano ×1,05; a flecha atravessa
//      e fere um 2º alvo em linha, com metade do dano).
//    · Escudo de couro de anta (médio). Focos de Ar: flauta de osso, maracá e o Cajado de Sumé. Veste do pajé, com o manto
//      de penas de guará, que é sagrado para os tupinambás de hoje.
//  Visita das Américas do Mercador do Mar. Elite e tacape: Forja. Arco: Guilda dos Arqueiros.
// ============================================================
const TUP = { nota: 0.8, colar: 1.1, colarMs: 10000, vida: 0.05, folego: 0.05, cor: { verm: '#c8361e', vermE: '#7a1a10', preto: '#1a1418', amarelo: '#f0c020', azul: '#1e6ac8', verde: '#2a8a3a', branco: '#ece6d6', guara: '#e0402e', guaraE: '#a8261a', anta: '#6a4a32', antaE: '#3a2a1e', semente: '#5a3a22', concha: '#f0e8d8' } };
if (typeof POVOS !== 'undefined') POVOS.tupis = { n: 'Tupis', ic: '🪶' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = 'século XVI', RG = 'costa do Brasil', pi = 'Traço: 20% mais difícil de ser notado por monstros.', cl = 'Traço: ao derrotar um inimigo, +10% de dano por 10 s.', cg = 'Traço: +5% de vida e +5% de fôlego.';
  povoPecas({ povo: 'tupis',
    p: {
      pc_tp_cocarc: ['cabeca', 'pano', 'Cocar de penas curto', '🪶', 'recruta', ['tp1'], 0.2],
      pc_tp_pintura: ['tronco', 'pano', 'Pintura de jenipapo com colar', '🖌️', 'recruta', ['tp1'], 0.2],
      pc_tp_jarret: ['pernas', 'pano', 'Jarreteiras de algodão', '🎗️', 'recruta', ['tp1'], 0.2],
      pc_tp_sementes: ['pes', 'pano', 'Tornozeleiras de sementes', '🦶', 'recruta', ['tp1', 'tp2'], 0.2],
      pc_tp_bracpenas: ['maos', 'pano', 'Braçadeiras de penas', '🪶', 'recruta', ['tp1', 'tp2'], 0.2],
      pc_tp_arara: ['cabeca', 'pano', 'Cocar de penas de arara', '🦜', 'soldado', ['tp2'], 0.3],
      pc_tp_colar: ['tronco', 'pano', 'Colar de conchas e dentes', '🦷', 'soldado', ['tp2'], 0.3],
      pc_tp_jarretp: ['pernas', 'pano', 'Jarreteiras com penas', '🎗️', 'soldado', ['tp2'], 0.3],
      pc_tp_cocarg: ['cabeca', 'couro', 'Cocar grande de morubixaba', '🪶', 'elite', ['tp3'], 0.45],
      pc_tp_colares: ['tronco', 'couro', 'Colares de morubixaba com enduape', '🪶', 'elite', ['tp3'], 0.45],
      pc_tp_jarretm: ['pernas', 'couro', 'Jarreteiras de morubixaba', '🎗️', 'elite', ['tp3'], 0.45],
      pc_tp_chocalho: ['pes', 'couro', 'Tornozeleiras de chocalho', '🦶', 'elite', ['tp3'], 0.45],
      pc_tp_bracmor: ['maos', 'couro', 'Braçadeiras de penas de morubixaba', '🪶', 'elite', ['tp3'], 0.45],
      pc_tp_paje: ['cabeca', 'pano', 'Cocar de pajé', '🪶', 'ritual', []],
      pc_tp_guara: ['tronco', 'pano', 'Manto de penas de guará', '🪶', 'ritual', []] },
    conj: { tp1: 'Guerreiro tupinambá', tp2: 'Guerreiro de muitos nomes', tp3: 'Morubixaba' },
    temperada: ['pc_tp_cocarg', 'pc_tp_colares', 'pc_tp_jarretm', 'pc_tp_chocalho', 'pc_tp_bracmor'],
    genero: { pc_tp_colares: 'temperados', pc_tp_jarretm: 'temperadas', pc_tp_chocalho: 'temperadas', pc_tp_bracmor: 'temperadas' },
    traco: { pc_tp_pintura: pi, pc_tp_colar: cl, pc_tp_cocarg: cg, pc_tp_cocarg_t: cg },
    rec: {
      pc_tp_cocarc: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_tp_pintura: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_tp_jarret: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_tp_sementes: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_tp_bracpenas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'],
      pc_tp_arara: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_tp_colar: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_tp_jarretp: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_tp_cocarg: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_tp_colares: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_tp_jarretm: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_tp_chocalho: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_tp_bracmor: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_tp_paje: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_tp_guara: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_tp_cocarc: [E, RG, 'Hans Staden, preso entre eles em 1554, descreveu suas armas e pinturas: penas vermelhas e amarelas presas num cordão de algodão.'],
      pc_tp_pintura: [E, RG, 'O suco do jenipapo pinta a pele de preto-azulado por duas semanas; o urucum, de vermelho. Os desenhos mudavam com a ocasião.'],
      pc_tp_jarret: [E, RG, 'Faixas de algodão tecido amarradas logo abaixo dos joelhos, apertadas desde a infância.'],
      pc_tp_sementes: [E, RG, 'Fieiras de sementes secas no tornozelo, que chocalhavam na dança e na marcha.'],
      pc_tp_bracpenas: [E, RG, 'Tufos de penas amarrados no braço com fio de algodão.'],
      pc_tp_arara: [E, RG, 'As penas da arara, vermelhas, azuis e amarelas, vinham das aves criadas na aldeia, depenadas e soltas de novo.'],
      pc_tp_colar: [E, RG, 'O guerreiro tupinambá ganhava um nome novo a cada inimigo vencido. O colar de dentes e conchas guardava a conta.'],
      pc_tp_jarretp: [E, RG, 'As jarreteiras de algodão com penas presas nelas, para a guerra e as festas.'],
      pc_tp_cocarg: [E, RG, 'O chefe de uma aldeia tupi, que liderava pelo exemplo e pela palavra, levava o cocar mais alto e mais aberto.'],
      pc_tp_colares: [E, RG, 'Fios e mais fios de contas brancas de concha, e o enduape: a roda de penas de ema presa na cintura, atrás.'],
      pc_tp_jarretm: [E, RG, 'As jarreteiras largas do chefe, com penas vermelhas e amarelas.'],
      pc_tp_chocalho: [E, RG, 'Chocalhos de cascas de fruta seca no tornozelo, que marcavam o passo da dança.'],
      pc_tp_bracmor: [E, RG, 'Braçadeiras largas de penas, presente das mulheres da aldeia ao chefe.'],
      pc_tp_paje: [E, RG, 'O pajé curava, aconselhava e falava com os espíritos; o cocar dele era de penas longas.'],
      pc_tp_guara: [E, RG, 'O manto de penas vermelhas do guará era usado em rituais pelos tupinambás. Poucos sobraram, quase todos em museus da Europa; os tupinambás de hoje lutam para trazê-los de volta, e em 2024 um deles voltou ao Brasil. É uma peça sagrada.'] } });
  povoArmas({
    tacape: { w: { n: 'Tacape', reach: 1.05, dmg: 1.15, spd: 1.3, arc: 1.2, two: 1, price: 180, icon: '🏏', base: 'greatsword', stunK: 2, noSev: 1 }, kg: 3, cor: '#4a2a1a', forja: { hardwood: 3, log: 1 },
      desc: 'A ibirapema: clava longa de madeira dura, com a cabeça larga e achatada e o cabo enfeitado de penas. Atordoa duas vezes mais e não decepa. Duas mãos.',
      hist: { povo: 'tupis', epoca: E, regiao: RG, frase: 'A ibirapema, clava longa de madeira dura dos tupinambás.' } } });
  if (typeof ARCOS !== 'undefined') { ARCOS.tupi = { n: 'Arco tupi', alc: 19, puxa: 1100, dano: 1.05, atravessa: 0.5, faz: (ARCOS.teixo && ARCOS.teixo.faz) || { need: { hardwood: 1, log: 1 }, nv: 3 } };
    LOOT.arco_tupi = { name: 'Arco tupi', price: 180, icon: '🏹', color: '#3a2216', kg: 1.1, arco: 'tupi', q: 0, desc: 'Arco da altura de um homem, de madeira escura. Alcance 19, puxa em 1,1 s, dano ×1,05. A flecha atravessa o primeiro alvo e fere um segundo, em linha, com metade do dano. Só o Arqueiro usa. Clique para pôr na mão ou guardar.' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.arco_tupi = 1.1;
    histPoe('arco_tupi', { povo: 'tupis', epoca: E, regiao: RG, frase: 'Arco da altura de um homem, que os cronistas diziam atravessar um escudo.' }); }
  povoEscudos({ esc_anta: { n: 42, kg: 3, tam: 'medio', nome: 'Escudo de couro de anta', preco: 80, cor: TUP.cor.anta, desc: 'Redondo, do couro grosso da anta, seco ao sol, com a borda de cipó. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'tupis', degrau: 'soldado', epoca: E, regiao: RG, frase: 'Os tupinambás faziam escudos do couro da anta, tão grosso que parava as flechas.' } } });
  povoFocos({
    foco_flauta: { como: 'wand', el: 'wind', nome: 'Flauta de osso', preco: 10, ic: '🦴', cor: '#e8e0c8', desc: 'Foco de Mago (no lugar da varinha): uma flauta curta de osso, com os furos e uma pena na ponta. +10% de dano mágico, +10 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'tupis', degrau: 'recruta', epoca: E, regiao: RG, frase: 'As flautas de osso tocavam nas festas e na guerra; os cronistas contam que eram feitas dos ossos dos inimigos.' } },
    foco_maraca: { como: 'wand_fine', el: 'wind', nome: 'Maracá', preco: 28, ic: '🪇', cor: '#c8361e', desc: 'Foco de Mago: o chocalho de cabaça com sementes, cabo de madeira e penas no alto. +20% de dano mágico, +20 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'tupis', degrau: 'soldado', epoca: E, regiao: RG, frase: 'O maracá era a voz dos espíritos na mão do pajé; o som dele abria as cerimônias.' } },
    foco_sume: { como: 'wand_arcane', el: 'wind', nome: 'Cajado de Sumé', preco: 90, ic: '🪄', cor: '#e8d8a8', desc: 'Foco de Mago: um cajado claro e liso, com o vento preso em volta. +30% de dano mágico, +35 de mana; elemento Ar (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para o cajado do herói: o Cajado de Sumé.',
      hist: { povo: 'tupis', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'O herói que ensinou os tupis a plantar e depois partiu sobre o mar.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_tp_cocarc: 2, pc_tp_pintura: 2, pc_tp_jarret: 2, pc_tp_sementes: 3, pc_tp_bracpenas: 3, pc_tp_arara: 2, pc_tp_colar: 2, pc_tp_jarretp: 2, pc_tp_paje: 1, pc_tp_guara: 1, esc_anta: 1, foco_flauta: 3, foco_maraca: 2 },
    smith: { wp_tacape: 2, pc_tp_cocarg: 1, pc_tp_colares: 1, pc_tp_jarretm: 1, pc_tp_chocalho: 1, pc_tp_bracmor: 1 }, gd_archer: { arco_tupi: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  /* cocar grande: +5% de vida e +5% de fôlego */
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'tupis.cocar', function (next, p, tipo) { const v = next(p, tipo); return (tipo === 'vida' || tipo === 'folego') && bzUsa(p, 'cabeca', /^pc_tp_cocarg/) ? v + (tipo === 'vida' ? TUP.vida : TUP.folego) : v; }, 44087);
  if (typeof S !== 'undefined') {
    /* pintura de jenipapo: os monstros percebem de 20% mais perto (p._notaK entra na conta da percepção) */
    if (typeof bowTick === 'function') Nae.gancho('bowTick', 'tupis.pintura', function (next, p, now, dt) { if (p) p._notaK = bzUsa(p, 'tronco', /^pc_tp_pintura$/) ? TUP.nota : 1; return next(p, now, dt); }, 44088);
    /* colar de conchas e dentes: derrubar um inimigo dá +10% de dano por 10 s */
    const conta = p => { if (p && bzUsa(p, 'tronco', /^pc_tp_colar$/)) p._tpCol = now_() + TUP.colarMs; };
    if (typeof killMonster === 'function') Nae.gancho('killMonster', 'tupis.colar', function (next, m, p, ...r) { const x = next(m, p, ...r); try { conta(p); } catch (e) { } return x; }, 44089);
    if (typeof goDown === 'function') Nae.gancho('goDown', 'tupis.colar', function (next, p, m) { const h = p && p._hitBy, x = next(p, m); try { if (h && h.k === 'p' && now_() - h.t < 3000) conta(S.players[h.id]); } catch (e) { } return x; }, 44090);
    if (typeof roll === 'function') Nae.gancho('roll', 'tupis.colar', function (next, p, mult, ...r) { return next(p, p && p._tpCol > now_() && bzUsa(p, 'tronco', /^pc_tp_colar$/) ? (mult == null ? 1 : mult) * TUP.colar : mult, ...r); }, 44091);
    /* arco tupi: a flecha atravessa o primeiro alvo e segue, com metade do dano, para um segundo */
    if (typeof bowLoose === 'function') Nae.gancho('bowLoose', 'tupis.arco', function (next, p, m) { const id0 = _arrowId, r = next(p, m); try { if (_arrowId > id0 && typeof arcoDe === 'function' && arcoDe(p) === ARCOS.tupi) { const A = (S.arrows || []).find(q => q.id === id0); if (A && !A.tk && !A.arr) A.tupi = 1; } } catch (e) { } return r; }, 44092);
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'tupis.atravessa', function (next, A, p, q, k, ...r) { const res = next(A, p, q, k, ...r); try { if (A && A.tupi === 1 && q) { S.arrows = S.arrows || []; const sp = Math.hypot(A.vx, A.vy) || 1, ux = A.vx / sp, uy = A.vy / sp, rad = k === 'm' ? Math.max(0.3, Math.min(1.6, (MON[q.type] || {}).rad || 0.35)) : 0.32, d = rad + 0.35, B = Object.assign({}, A, { id: _arrowId++, tupi: 2, x: q.x + ux * d, y: q.y + uy * d, arcoK: (A.arcoK || 1) * ARCOS.tupi.atravessa, pow: A.pow }); delete B.hitou; delete B._k;
      S.arrows.push(B); near(B.x, B.y, { t: 'arrow', id: B.id, x: B.x, y: B.y, h: B.h, vx: B.vx, vy: B.vy, vz: B.vz, g: BOW.g, ft: B.ft }, VIEW_RADIUS + 10); } } catch (e) { console.warn('tupis', e); } return res; }, 44093);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'tupis.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e42')) { L.shield = 'anta'; L.shieldC = TUP.cor.anta; } return L; }, 44094);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'tupis.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_tp_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_tp_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_tp_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44095);
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'tupis.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'tacape' && k !== 'tupi') return next(L, S, trimM); const PI = Math.PI, C = TUP.cor;
  if (k === 'tupi') { /* o arco da altura de um homem, escuro, com as amarras de algodão */ const B = next(Object.assign({}, L, { weapon: 'bow' }), S, trimM); if (B && B.bow && B.bow.arc) { B.bow.arc.material = mat('#2e1a10', 'wood'); B.bow.half *= 1.45; for (const o of B.obj.children) if (o.geometry && (o === B.bow.arc || /Cone/.test(o.geometry.type))) { o.scale.y *= 1.45; o.position.y *= 1.45; } } return B; }
  /* tacape: cabo comprido e a cabeça larga, achatada e arredondada, com a borda afiada; penas e algodão no cabo */
  const g = new THREE.Group(), W = { obj: g }, { cil } = formaArma(g, S), md = mat('#4a2a1a', 'wood');
  cil(0.02, 0.022, 1.0, md, 0, 0.05, 0, 10); { const sh = new THREE.Shape(); sh.moveTo(-0.03, 0); sh.quadraticCurveTo(-0.1, -0.12, -0.08, -0.26); sh.quadraticCurveTo(0, -0.34, 0.08, -0.26); sh.quadraticCurveTo(0.1, -0.12, 0.03, 0); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }); ge.translate(0, 0, -0.015); ge.scale(S, S, S); const o = new THREE.Mesh(ge, md); o.position.y = -0.42 * S; o.castShadow = true; g.add(o); }
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.TorusGeometry(0.023 * S, 0.004 * S, 5, 12).rotateX(PI / 2), mat(C.branco, 'cloth'), 0, (0.34 + i * 0.012) * S, 0)); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, o = mesh(boxG(0.014 * S, 0.09 * S, 0.004 * S), mat([C.verm, C.amarelo, C.azul][i % 3], 'cloth'), Math.cos(a) * 0.026 * S, 0.29 * S, Math.sin(a) * 0.026 * S); o.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); g.add(o); } return W;
}, 43729);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bstp = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'anta') return _bstp(L, S, accM, trimM);
  /* redondo, de couro grosso de anta, com a borda de cipó e o desenho pintado de urucum e jenipapo */
  const g = new THREE.Group(), PI = Math.PI, C = TUP.cor, M = (h, r = 0.85) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), R0 = 0.25, z0 = 0.05;
  { const o = mesh(cylG(R0 * S, R0 * S, 0.025 * S, 36), M(C.anta), 0, 0.06 * S, z0 * S); o.rotation.x = PI / 2; o.castShadow = true; g.add(o); } { const o = mesh(sphG(1, 24, 12), M(C.anta), 0, 0.06 * S, (z0 + 0.01) * S); o.scale.set(R0 * 0.92 * S, R0 * 0.92 * S, 0.035 * S); g.add(o); }
  { const o = mesh(new THREE.TorusGeometry(R0 * S, 0.016 * S, 6, 40), M('#8a6a3a'), 0, 0.06 * S, z0 * S); g.add(o); }
  for (const [r, h] of [[0.17, C.verm], [0.1, C.preto]]) { const o = mesh(new THREE.TorusGeometry(r * S, 0.012 * S, 6, 32), M(h), 0, 0.06 * S, (z0 + 0.03 - r * 0.25) * S); g.add(o); } g.add(mesh(sphG(0.03 * S), M(C.preto), 0, 0.06 * S, (z0 + 0.04) * S));
  g.add(mesh(boxG(0.03 * S, 0.3 * S, 0.02 * S), M('#5a3a1e'), 0, 0.06 * S, -0.004 * S)); return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#f4fbff', 'gem', { emissive: '#b8e8ff', emissiveIntensity: 1.4 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); }, C = TUP.cor;
  Object.assign(FOCO_DES, {
    foco_flauta(g, S) { const z0 = 0.05, os = mat('#e8e0c8', 'bone'); g.add(mesh(cylG(0.013 * S, 0.014 * S, 0.26 * S, 10), os, 0, -0.08 * S, z0 * S)); for (let i = 0; i < 4; i++) g.add(mesh(sphG(0.005 * S), mat('#2a1e14', 'cloth'), 0, (-0.04 - i * 0.04) * S, (z0 + 0.012) * S)); { const o = mesh(boxG(0.016 * S, 0.08 * S, 0.004 * S), mat(C.verm, 'cloth'), 0.01 * S, -0.25 * S, z0 * S); o.rotation.z = 0.3; g.add(o); } faisca(g, S, [[0.08, -0.2], [-0.07, -0.12]], z0); },
    foco_maraca(g, S) { const z0 = 0.05, PI = Math.PI; g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.14 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); { const o = mesh(sphG(0.055 * S, 16, 12), mat('#b88a4a', 'wood'), 0, -0.15 * S, z0 * S); o.scale.set(1, 1.2, 1); g.add(o); } for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; g.add(mesh(sphG(0.006 * S), mat('#2a1a10', 'cloth'), Math.cos(a) * 0.055 * S, -0.15 * S, (z0 + Math.sin(a) * 0.055) * S)); } for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.35, o = mesh(boxG(0.016 * S, 0.09 * S, 0.004 * S), mat([C.verm, C.amarelo, C.azul][i % 3], 'cloth'), Math.sin(a) * 0.04 * S, -0.25 * S, z0 * S); o.rotation.z = a + PI; g.add(o); } faisca(g, S, [[0.09, -0.22], [-0.09, -0.1]], z0); },
    foco_sume(g, S) { const z0 = 0.05, PI = Math.PI, lz = mat('#f0fbff', 'gem', { emissive: '#a8e0ff', emissiveIntensity: 1.6 }); g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.38 * S, 10), mat('#e8d8a8', 'wood'), 0, -0.12 * S, z0 * S)); /* o vento preso em volta: três fitas em espiral, brilhando */ for (let k = 0; k < 3; k++) { const V = []; for (let i = 0; i <= 16; i++) { const a = k * 2.1 + i * 0.7; V.push(new THREE.Vector3(Math.cos(a) * 0.05 * S, (-0.06 - i * 0.017) * S, (z0 + Math.sin(a) * 0.05) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 40, 0.0032 * S, 4), lz)); } g.add(mesh(sphG(0.022 * S), lz, 0, -0.33 * S, z0 * S)); faisca(g, S, [[0.1, -0.35], [-0.1, -0.2]], z0); void PI; } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = TUP.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);
  const tp = t => h => t ? la(['#c8ccd4', '#8a92a0', '#5a6070'][[C.verm, C.amarelo, C.azul, C.verde, C.branco, C.preto].indexOf(h) % 3] || '#8a92a0') : la(h);
  /* coroa de penas em volta da cabeça: n penas, comprimento l, abertura (0 em pé, 1 bem aberta), atrás (só a metade de trás) */
  const coroa = (p, S, n, l, ab, cores, w = 0.024, y0 = 0.12, atras = 0) => { for (let i = 0; i < n; i++) { const a = atras ? PI * 0.15 + i / (n - 1) * PI * 0.7 + PI : i / n * 2 * PI, x = Math.sin(a), z = Math.cos(a), r0 = 0.16; penaL(p, S, [x * r0, y0, z * r0 * 1.06], [x * (r0 + l * 0.3 * ab), y0 + l * 0.6, z * (r0 + l * 0.3 * ab) * 1.06], [x * (r0 + l * 0.75 * ab), y0 + l, z * (r0 + l * 0.75 * ab) * 1.06], w, cores[i % cores.length]); } };
  const fio = (p, S, y, r, m) => p(torno([[y + 0.012, r], [y, r + 0.006], [y - 0.012, r]], S, 34, 3, 0.4), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]);

  /* ---- cabeça ---- */
  CB.pc_tp_cocarc = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); fio(p, S, 0.11, 0.153, la(C.branco)); coroa(p, S, 14, 0.1, 0.4, [la(C.verm), la(C.amarelo)], 0.02, 0.11); };
  CB.pc_tp_arara = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); fio(p, S, 0.11, 0.153, la(C.amarelo)); coroa(p, S, 16, 0.18, 0.5, [la(C.verm), la(C.azul), la(C.amarelo), la(C.verm)], 0.024, 0.11); };
  /* cocar grande do chefe: a coroa alta e bem aberta, de penas longas vermelhas e amarelas, com as azuis por fora */
  CB.pc_tp_cocarg = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), cc = tp(t); fio(p, S, 0.11, 0.153, cc(C.preto)); coroa(p, S, 22, 0.3, 0.9, [cc(C.verm), cc(C.amarelo), cc(C.verm), cc(C.azul)], 0.026, 0.11); coroa(p, S, 14, 0.14, 0.5, [cc(C.amarelo)], 0.02, 0.12); };
  CB.pc_tp_cocarg_t = (R, L, S, P) => CB.pc_tp_cocarg(R, L, S, P, 1);
  /* pajé: penas longas brancas e vermelhas, mais em pé */
  CB.pc_tp_paje = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); fio(p, S, 0.11, 0.153, la(C.verm)); coroa(p, S, 18, 0.32, 0.35, [la(C.branco), la(C.verm)], 0.022, 0.11); };

  /* ---- tronco (a pele do herói com a pintura por cima) ---- */
  const pinta = (p, P, S, ys, m, r = 0.005) => { const rC = raioC(P, 0.002, 0.002); for (const y of ys) { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, q = rC(y, a) + 0.0015; V.push([Math.cos(a) * q, y + Math.sin(a * 3) * 0.012, -0.004 + Math.sin(a) * q]); } p(tubo(S, V, r, 60), m); } };
  const pintaBraco = (R, S, m) => { for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); for (const y of [-0.08, -0.14, -0.2]) q.p(aro(0.072, 0.0045, S, 20), m, 0, y * S, 0, PI / 2); } };
  const contas = (p, S, y, r, n, m, rz = 0.006) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; p(bola(rz, S, 5, 4), m, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r * 0.94) * S); } };
  TR.pc_tp_pintura = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'); pinta(p, P, S, [0.4, 0.34, 0.28, 0.16, 0.1], mt('liso', C.preto, { roughness: 0.6 }), 0.0055); pinta(p, P, S, [0.22], mt('liso', C.verm, { roughness: 0.6 }), 0.008); pintaBraco(R, S, mt('liso', C.preto, { roughness: 0.6 })); contas(p, S, 0.5, 0.118, 22, la(C.branco), 0.0075); };
  TR.pc_tp_colar = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'); pinta(p, P, S, [0.36, 0.26, 0.12], mt('liso', C.preto, { roughness: 0.6 }), 0.0055); pinta(p, P, S, [0.31], mt('liso', C.verm, { roughness: 0.6 }), 0.008); pintaBraco(R, S, mt('liso', C.verm, { roughness: 0.6 })); contas(p, S, 0.505, 0.12, 26, la(C.concha), 0.009); /* os dentes pendurados na frente */ for (let i = 0; i < 9; i++) { const a = PI / 2 + (i - 4) * 0.17, x = Math.cos(a) * 0.13, z = -0.004 + Math.sin(a) * 0.13 * 0.94; p(new THREE.ConeGeometry(0.008 * S, 0.035 * S, 5), mt('liso', '#f4ecd8', { roughness: 0.4 }), x * S, 0.48 * S, (z + 0.012) * S, PI); } };
  /* colares do chefe: fios e fios de contas brancas, e o enduape, a roda de penas na cintura, atrás */
  TR.pc_tp_colares = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), cc = tp(t); pinta(p, P, S, [0.34, 0.12], mt('liso', C.preto, { roughness: 0.6 }), 0.0055); pintaBraco(R, S, mt('liso', C.verm, { roughness: 0.6 })); for (let k = 0; k < 4; k++) contas(p, S, 0.51 - k * 0.02, 0.118 + k * 0.012, 24 + k * 3, t ? la('#c8ccd4') : la(C.concha), 0.0085); faixa(p, P, S, 0.03, -0.01, 0.02, cc(C.preto));
    const rC = raioC(P, 0.03, 0.03), z0 = -0.004 - rC(0.0, -PI / 2) - 0.03; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, l = 0.2; p(caixa(0.034, l, 0.006, S), cc([C.verm, C.amarelo, C.preto][i % 3]), Math.sin(a) * l * 0.55 * S, (0.0 + Math.cos(a) * l * 0.55) * S, z0 * S, 0, 0, -a); } p(bola(0.045, S, 12, 8), cc(C.preto), 0, 0.0, (z0 - 0.004) * S, 0, 0, 0, [1, 1, 0.4]); };
  TR.pc_tp_colares_t = (R, L, S, P) => TR.pc_tp_colares(R, L, S, P, 1);
  /* o manto de penas de guará, vermelho, dos ombros aos joelhos, com o capuz de penas */
  TR.pc_tp_guara = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.guara), e = la(C.guaraE), rC = raioC(P, 0.04, 0.1); p(casca(P, S, 0.56, -0.48, (y, a) => 0.035 + (y < -0.05 ? 0.07 * (-0.05 - y) : 0), { u: 5, v: 6, N: 40, M: 96, pernas: 1, pende: -0.1 }), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.05, 0.068], [0.02, 0.108], [-0.08, 0.116], [-0.2, 0.11]], S, 24, 3, 1), m);
    for (let k = 0; k < 11; k++) { const y = 0.48 - k * 0.09; for (let i = 0; i < 22; i++) { const a = (i + (k % 2) * 0.5) / 22 * 2 * PI; if (y < 0 && Math.abs(Math.cos(a)) > 0.7) continue; const r = rC(y, a) + 0.035 + (y < -0.05 ? 0.07 * (-0.05 - y) : 0) + 0.004; p(bola(0.02, S, 6, 4), k % 2 ? e : m, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0.5, [1, 1.5, 0.3]); } } };

  /* ---- pernas: jarreteiras abaixo dos joelhos (as pernas ficam à mostra) ---- */
  const jarret = (R, S, m, larg = 0.04, penas) => { for (const G0 of [R.LA, R.LB]) { const q = novo(G0.kn, 'pernas'); q.p(torno([[-0.02, 0.07], [-0.02 - larg, 0.067]], S, 22, 2, 1), m); if (penas) for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; q.p(caixa(0.016, 0.07, 0.004, S), penas[i % penas.length], Math.cos(a) * 0.074 * S, (-0.06 - larg) * S, Math.sin(a) * 0.074 * S, 0.2, -a + PI / 2, 0); } } };
  PN.pc_tp_jarret = (R, L, S) => jarret(R, S, la(C.branco));
  PN.pc_tp_jarretp = (R, L, S) => jarret(R, S, la(C.branco), 0.04, [la(C.verm), la(C.amarelo)]);
  PN.pc_tp_jarretm = (R, L, S, P, t) => { t = t === 1; const cc = tp(t); jarret(R, S, cc(C.verm), 0.07, [cc(C.verm), cc(C.amarelo), cc(C.azul)]); };
  PN.pc_tp_jarretm_t = (R, L, S, P) => PN.pc_tp_jarretm(R, L, S, P, 1);

  /* ---- pés: sementes e chocalhos no tornozelo ---- */
  const tornoz = (R, S, n, r, m, rz) => { for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const an = (i + k * 0.5) / n * 2 * PI; a.p(bola(rz, S, 6, 5), m, Math.cos(an) * r * S, (-0.36 + k * 0.02) * S, Math.sin(an) * r * S, 0, 0, 0, [1, 1.3, 1]); } } };
  PS.pc_tp_sementes = (R, L, S) => tornoz(R, S, 14, 0.064, mt('liso', C.semente, { roughness: 0.5 }), 0.008);
  PS.pc_tp_chocalho = (R, L, S, P, t) => { t = t === 1; tornoz(R, S, 10, 0.07, t ? mt('aco', '#a8aeb8') : mt('liso', '#b88a4a', { roughness: 0.55 }), 0.014); };
  PS.pc_tp_chocalho_t = (R, L, S, P) => PS.pc_tp_chocalho(R, L, S, P, 1);

  /* ---- mãos: tufos de penas amarrados no braço ---- */
  const bracP = (R, S, n, l, cs, m) => { for (const A of [R.A, R.B]) { const q = novo(A.el, 'maos'); q.p(aro(0.064, 0.007, S, 20), m, 0, -0.02 * S, 0, PI / 2); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; q.p(caixa(0.016, l, 0.004, S), cs[i % cs.length], Math.cos(a) * 0.068 * S, (-0.02 - l / 2) * S, Math.sin(a) * 0.068 * S, 0.15, -a + PI / 2, 0); } } };
  MA.pc_tp_bracpenas = (R, L, S) => bracP(R, S, 8, 0.06, [la(C.verm), la(C.amarelo)], la(C.branco));
  MA.pc_tp_bracmor = (R, L, S, P, t) => { t = t === 1; const cc = tp(t); bracP(R, S, 12, 0.09, [cc(C.verm), cc(C.amarelo), cc(C.azul)], cc(C.preto)); };
  MA.pc_tp_bracmor_t = (R, L, S, P) => MA.pc_tp_bracmor(R, L, S, P, 1);
})();
