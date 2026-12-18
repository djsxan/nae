// ============================================================
//  GRÉCIA (v1.362.0, entrega 3 do equipamento histórico, etapa da Antiguidade). Resumo do dono de 18/12.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Peltasta (20%): pilos de feltro, exômide, perneiras de couro, botas trácias, braçadeiras de couro. As botas: passo 5% mais rápido.
//      Hoplita (30%): pilos de bronze, linotórax, ptéruges de linho, cnêmides de bronze, braçadeiras de couro.
//      Estratego (45%): elmo coríntio, couraça anatômica de bronze, ptéruges de couro, cnêmides anatômicas, braçadeiras de bronze.
//        O coríntio protege 55% (a visão menor do resumo foi cancelada pelo dono em 18/12). Temperadas: 55%, o coríntio 60%.
//    · Armas: dory (estocada ×1,8 de alcance, sem baixar o escudo), xiphos (4 elos, sangra ×1,25), kopis (golpe de cima
//      ×1,6, decepa ×1,5) e o dardo (js/arremesso.js).
//    · Escudos: pelta (pequeno) e áspis (grande).
//    · Mago: focos de Ar (ramo de louro de Delfos, caduceu do arauto, bastão de Circe) e a veste: himácio e coroa de louro.
//  O registro usa js/povo.js; o desenho das peças, js/pecas3d.js (window.PC3).
// ============================================================
const GR = { cor: { bronze: '#a5793a', bronzeE: '#5e431e', crina: '#9c1f18', linho: '#dccfae', linhoC: '#ece2ca', couro: '#6a4426', couroE: '#38220f', ocre: '#c2a06a', louro: '#5f7a34', ouro: '#c9a045' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  povoPecas({ povo: 'grecia',
    p: {
      pc_gr_pilos: ['cabeca', 'pano', 'Pilos de feltro', '🎩', 'recruta', ['gr1'], 0.2],
      pc_gr_exomide: ['tronco', 'pano', 'Exômide', '👕', 'recruta', ['gr1'], 0.2],
      pc_gr_perneiras: ['pernas', 'couro', 'Perneiras de couro cru', '🦵', 'recruta', ['gr1']],
      pc_gr_botas: ['pes', 'couro', 'Botas trácias', '🥾', 'recruta', ['gr1']],
      pc_gr_pilosb: ['cabeca', 'bronze', 'Pilos de bronze', '⛑', 'soldado', ['gr2'], 0.3],
      pc_gr_linotorax: ['tronco', 'pano', 'Linotórax', '🦺', 'soldado', ['gr2'], 0.3],
      pc_gr_pteruges: ['pernas', 'pano', 'Ptéruges de linho', '🎽', 'soldado', ['gr2'], 0.3],
      pc_gr_cnemides: ['pes', 'bronze', 'Cnêmides de bronze', '🦿', 'soldado', ['gr2'], 0.3],
      pc_gr_corintio: ['cabeca', 'bronze', 'Elmo coríntio', '⛑', 'elite', ['gr3'], 0.55],
      pc_gr_couraca: ['tronco', 'bronze', 'Couraça anatômica', '🛡️', 'elite', ['gr3']],
      pc_gr_pterugesc: ['pernas', 'couro', 'Ptéruges de couro', '🎽', 'elite', ['gr3'], 0.45],
      pc_gr_cnemidesa: ['pes', 'bronze', 'Cnêmides anatômicas', '🦿', 'elite', ['gr3']],
      pc_bracad_bronze: ['maos', 'bronze', 'Braçadeiras de bronze', '🧤', 'elite', ['gr3']],
      pc_gr_louro: ['cabeca', 'pano', 'Coroa de louro', '🌿', 'ritual', []],
      pc_gr_himacio: ['tronco', 'pano', 'Himácio', '🥻', 'ritual', []] },
    conj: { gr1: 'Peltasta', gr2: 'Hoplita', gr3: 'Estratego' },
    temperada: ['pc_gr_corintio', 'pc_gr_couraca', 'pc_gr_pterugesc', 'pc_gr_cnemidesa', 'pc_bracad_bronze'],
    genero: { pc_gr_couraca: 'temperada', pc_gr_pterugesc: 'temperadas', pc_gr_cnemidesa: 'temperadas', pc_bracad_bronze: 'temperadas' },
    protT: { pc_gr_corintio_t: 0.6 }, comum: ['pc_bracad_bronze'], tambem: { pc_bracadeiras: ['Peltasta', 'Hoplita'] },
    traco: { pc_gr_botas: 'Traço: leves, o passo fica 5% mais rápido.', pc_gr_corintio: 'Traço: cobre o rosto inteiro e protege 55%.', pc_gr_corintio_t: 'Traço: cobre o rosto inteiro e protege 60%.' },
    rec: {
      pc_gr_pilos: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_gr_exomide: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_gr_perneiras: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_gr_botas: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_gr_pilosb: [{ cobre: 3, estanho: 1, log: 1 }, 'ferreiro', 2, 'smith'], pc_gr_linotorax: [{ pano: 3 }, 'artesao', 3, 'st_tailor'], pc_gr_pteruges: [{ pano: 3 }, 'artesao', 3, 'st_tailor'], pc_gr_cnemides: [{ cobre: 3, estanho: 1, log: 1 }, 'ferreiro', 2, 'smith'],
      pc_gr_corintio: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gr_couraca: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gr_pterugesc: [{ hide: 4, cobre: 1 }, 'artesao', 4, 'st_tailor'],
      pc_gr_cnemidesa: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_bracad_bronze: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_gr_louro: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_gr_himacio: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_gr_pilos: ['séculos VI a III a.C.', 'Grécia', 'O chapéu cônico de feltro dos viajantes, marinheiros e artesãos; nos vasos, é o chapéu de Odisseu.'],
      pc_gr_exomide: ['séculos V a III a.C.', 'Grécia', 'Túnica curta presa só no ombro esquerdo, que deixa livre o braço da arma.'],
      pc_gr_perneiras: ['séculos V e IV a.C.', 'Trácia e Grécia', 'Couro amarrado nas pernas por caçadores e soldados leves das montanhas.'],
      pc_gr_botas: ['séculos V e IV a.C.', 'Trácia', 'As embades, botas macias de aba dobrada que os peltastas trouxeram do norte.'],
      pc_gr_pilosb: ['séculos V e IV a.C.', 'Lacônia e Beócia', 'O chapéu cônico copiado em bronze, barato e de visão livre: o elmo dos espartanos na guerra do Peloponeso.'],
      pc_gr_linotorax: ['séculos VI a III a.C.', 'Grécia e Macedônia', 'Couraça feita de camadas de linho, com abas presas sobre os ombros. No mosaico de Pompeia, Alexandre veste uma parecida.'],
      pc_gr_pteruges: ['séculos VI a III a.C.', 'Grécia', 'As “penas”: fileiras de tiras que cobriam o quadril sem prender o passo.'],
      pc_gr_cnemides: ['séculos VII a IV a.C.', 'Grécia', 'Caneleiras de bronze que se prendiam na perna pela própria mola do metal, sem correias.'],
      pc_gr_corintio: ['séculos VIII a V a.C.', 'Corinto', 'Batido numa só chapa de bronze, cobria o rosto todo. Fora da luta era empurrado para o alto da cabeça.'],
      pc_gr_couraca: ['séculos VI a III a.C.', 'Grécia e Magna Grécia', 'Duas placas de bronze moldadas como o corpo de um atleta, usadas por oficiais e por quem podia pagar.'],
      pc_gr_pterugesc: ['séculos V a III a.C.', 'Grécia e Macedônia', 'Tiras de couro com pontas de metal, usadas por baixo da couraça de bronze.'],
      pc_gr_cnemidesa: ['séculos VI a IV a.C.', 'Grécia', 'Cnêmides altas, com os músculos da perna desenhados no bronze, feitas sob medida.'],
      pc_bracad_bronze: ['Antiguidade', 'Mediterrâneo e Europa', 'Chapas de bronze curvadas sobre o antebraço, presas com correias por dentro.'],
      pc_gr_louro: ['desde o século VI a.C.', 'Delfos', 'A coroa dos vencedores dos Jogos Píticos, trançada com o loureiro de Apolo.'],
      pc_gr_himacio: ['séculos VI a I a.C.', 'Grécia', 'O manto de lã retangular dos cidadãos e dos filósofos, passado por baixo do braço direito.'] } });
  PV.passo.pc_gr_botas = 1.05;
  povoArmas({
    dory: { w: { n: 'Dory', reach: 1.15, dmg: 0.9, spd: 1.0, arc: 0.6, price: 110, icon: '🔱', stabR: 1.8, base: 'spear', firme: 1 }, kg: 2.5, cor: '#a5793a', forja: { ore: 2, log: 2 },
      desc: 'A lança longa do hoplita, com ponta de folha e ponteira de bronze atrás. A estocada alcança ×1,8 e sai por trás do escudo: enquanto você estoca, o escudo continua defendendo por inteiro. Uma mão.',
      hist: { povo: 'grecia', epoca: 'séculos VII a IV a.C.', regiao: 'Grécia', frase: 'Dois metros e meio de freixo com uma ponteira de bronze, a “mata-lagartos”, que servia de segunda ponta se a lança quebrasse.' } },
    xiphos: { w: { n: 'Xiphos', reach: 0.82, dmg: 0.8, spd: 0.85, arc: 0.9, chain: 4, bleed: 1.25, price: 90, icon: '🗡️', base: 'dagger' }, kg: 1, forja: { ore: 2, log: 1 },
      desc: 'Espada curta com lâmina em forma de folha. Encadeia 4 golpes, como a adaga, e o corte sangra ×1,25. Uma mão.',
      hist: { povo: 'grecia', epoca: 'séculos VIII a III a.C.', regiao: 'Grécia', frase: 'A espada de reserva do hoplita. Perguntaram a um espartano por que a dele era tão curta: “para chegar mais perto do inimigo”.' } },
    kopis: { w: { n: 'Kopis', reach: 0.95, dmg: 1.1, spd: 1.15, arc: 0.9, price: 130, icon: '⚔️', base: 'waraxe', sevK: 1.5, overK: 1.6 / 1.4 }, kg: 1.5, forja: { ore: 4, log: 1 },
      desc: 'Lâmina curva e pesada na ponta, que corta como um machado: o golpe de cima bate ×1,6 (nas outras armas, ×1,4) e decepa ×1,5. Uma mão.',
      hist: { povo: 'grecia', epoca: 'séculos VI a II a.C.', regiao: 'Grécia e Macedônia', frase: 'Xenofonte recomendava a kopis aos cavaleiros: de cima do cavalo, o talho vale mais que a estocada.' } } });
  histPoe('wp_dardo', { povo: 'grecia', epoca: 'séculos VI a III a.C.', regiao: 'Grécia e Trácia', frase: 'O akontion, lançado com uma tira de couro enrolada na haste, que o fazia girar e voar mais longe.' });
  povoEscudos({
    esc_pelta: { n: 6, kg: 2, tam: 'pequeno', nome: 'Pelta', preco: 45, cor: GR.cor.couro, desc: 'Escudo leve em forma de meia-lua, de vime coberto de couro. Escudo pequeno: 80 pontos. Com arma de uma mão sacada, bloqueia golpes.',
      hist: { povo: 'grecia', degrau: 'recruta', epoca: 'séculos VI a IV a.C.', regiao: 'Trácia', frase: 'O escudo que deu nome aos peltastas, e que os vasos gregos põem no braço das amazonas.' } },
    esc_aspis: { n: 7, kg: 7, tam: 'grande', nome: 'Áspis', preco: 120, cor: GR.cor.bronze, desc: 'O escudo redondo e fundo do hoplita, de madeira coberta por uma folha de bronze. Escudo grande: 140 pontos; erguido, deixa 5% mais lento.',
      hist: { povo: 'grecia', degrau: 'soldado', epoca: 'séculos VII a IV a.C.', regiao: 'Grécia', frase: 'Cobria o dono e metade do companheiro à esquerda: era o escudo que fazia a falange.' } } });
  povoFocos({
    foco_louro: { como: 'wand', el: 'wind', nome: 'Ramo de louro de Delfos', preco: 10, ic: '🌿', cor: GR.cor.louro, desc: 'Foco de Mago (no lugar da varinha): o ramo que a Pítia sacudia antes de falar. +10% de dano mágico, +10 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'grecia', degrau: 'recruta', epoca: 'séculos VIII a.C. a IV d.C.', regiao: 'Delfos', frase: 'A Pítia segurava um ramo de louro ao dar os oráculos de Apolo.' } },
    foco_caduceu: { como: 'wand_fine', el: 'wind', nome: 'Caduceu do arauto', preco: 28, ic: '⚕️', cor: GR.cor.ouro, desc: 'Foco de Mago: o bastão de duas serpentes que protegia os arautos. +20% de dano mágico, +20 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'grecia', degrau: 'soldado', epoca: 'séculos VI a I a.C.', regiao: 'Grécia e Sicília', frase: 'Quem levava o kerykeion não podia ser atacado. Vários foram achados, de bronze, com o nome da cidade gravado.' } },
    foco_circe: { como: 'wand_arcane', el: 'wind', nome: 'Bastão de Circe', preco: 90, ic: '🔮', cor: '#5a7a5a', desc: 'Foco de Mago: o bastão da feiticeira de Eeia. +30% de dano mágico, +35 de mana; elemento Ar (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Madeira nobre torcida e uma gema verde na ponta: o Bastão de Circe.',
      hist: { povo: 'grecia', degrau: 'elite', epoca: 'Odisseia, século VIII a.C.', regiao: 'Ilha de Eeia', frase: 'Com um toque do bastão, Circe transformou em porcos os companheiros de Odisseu.', marca: 'Lenda' } } });
  povoLojas({
    st_arms: { pc_gr_pilos: 2, pc_gr_exomide: 2, pc_gr_perneiras: 2, pc_gr_botas: 2, pc_gr_pilosb: 2, pc_gr_linotorax: 2, pc_gr_pteruges: 2, pc_gr_cnemides: 2, esc_pelta: 2, esc_aspis: 1, wp_dardo: 15 },
    smith: { wp_dory: 2, wp_xiphos: 2, wp_kopis: 2, pc_gr_corintio: 1, pc_gr_couraca: 1, pc_gr_pterugesc: 1, pc_gr_cnemidesa: 1, pc_bracad_bronze: 1 },
    st_tailor: { pc_gr_himacio: 2, pc_gr_louro: 2 }, st_arcane: { foco_louro: 3, foco_caduceu: 2 } });
}

/* ---------------- DESENHO ---------------- */
/* armas na mão: para -Y; o fio da kopis vira para -Z, como o do machado */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'grecia.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'dory' && k !== 'xiphos' && k !== 'kopis') return next(L, S, trimM);
  const g = new THREE.Group(), W = { obj: g }, aco = mat('#c4c8d0', 'metal'), br = mat(GR.cor.bronze, 'gold', { roughness: 0.42 }), mad = mat('#7a5230', 'wood'), osso = mat('#d8ccb0', 'bone'), cou = mat('#3a2414', 'leather');
  const lam = (pts, prof, m) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x * S, y * S) : sh.moveTo(x * S, y * S)); const ge = new THREE.ExtrudeGeometry(sh, { depth: prof * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.translate(0, 0, -prof / 2 * S); const o = new THREE.Mesh(ge, m); o.castShadow = true; return o; };
  if (k === 'dory') {   /* como a lança do jogo: montada para cima e virada (flip) */
    g.add(mesh(cylG(0.017 * S, 0.017 * S, 2.0 * S, 8), mad, 0, 0.28 * S, 0)); g.add(mesh(cylG(0.026 * S, 0.022 * S, 0.09 * S, 8), br, 0, 1.28 * S, 0));
    const meia1 = [[0.014, 1.3], [0.03, 1.33], [0.046, 1.39], [0.04, 1.46], [0.022, 1.54]]; g.add(lam(meia1.concat([[0, 1.62]], meia1.slice().reverse().map(([x, y]) => [-x, y])), 0.008, aco));
    const sau = mesh(coneG(0.024 * S, 0.16 * S, 6), br, 0, -0.8 * S, 0); sau.rotation.x = Math.PI; g.add(sau); g.add(mesh(cylG(0.024 * S, 0.024 * S, 0.04 * S, 8), br, 0, -0.71 * S, 0)); g.add(mesh(cylG(0.021 * S, 0.021 * S, 0.2 * S, 8), cou, 0, 0, 0));
    g.rotation.x = Math.PI; W.flip = true; return W; }
  if (k === 'xiphos') { const e = [[0.026, -0.04], [0.021, -0.12], [0.026, -0.22], [0.037, -0.33], [0.034, -0.4], [0.018, -0.46]]; g.add(lam(e.concat([[0, -0.5]], e.slice().reverse().map(([x, y]) => [-x, y])), 0.008, aco)); g.add(mesh(boxG(0.008 * S, 0.36 * S, 0.018 * S), aco, 0, -0.22 * S, 0));
    g.add(mesh(boxG(0.13 * S, 0.024 * S, 0.036 * S), br, 0, -0.025 * S, 0)); g.add(mesh(cylG(0.016 * S, 0.018 * S, 0.11 * S, 10), osso, 0, 0.045 * S, 0)); const po = mesh(sphG(0.024 * S), br, 0, 0.112 * S, 0); po.scale.set(1.25, 0.7, 1); g.add(po); return W; }
  /* kopis: dorso quase reto, fio côncavo perto do cabo e barriga pesada na ponta */
  const fio = [[0.018, -0.03], [0.012, -0.12], [0.014, -0.22], [0.036, -0.34], [0.066, -0.44], [0.07, -0.52], [0.046, -0.6], [0.002, -0.66]], dorso = [[-0.026, -0.58], [-0.034, -0.46], [-0.04, -0.32], [-0.036, -0.18], [-0.024, -0.03]], bl = lam(fio.concat(dorso), 0.01, aco); bl.rotation.y = Math.PI / 2; g.add(bl);
  g.add(mesh(boxG(0.03 * S, 0.03 * S, 0.075 * S), br, 0, -0.02 * S, 0)); g.add(mesh(cylG(0.016 * S, 0.018 * S, 0.11 * S, 10), osso, 0, 0.045 * S, 0));
  const c = new THREE.CatmullRomCurve3([[0, 0.1, 0.012], [0, 0.125, -0.02], [0, 0.1, -0.052], [0, 0.04, -0.058], [0, -0.015, -0.04]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))); g.add(mesh(new THREE.TubeGeometry(c, 14, 0.009 * S, 6), br));
  return W; }, 43680);

/* escudos: pelta em meia-lua e áspis redondo, fundo, com o lambda vermelho */
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsg = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'pelta' && L.shield !== 'aspis') return _bsg(L, S, accM, trimM);
  const g = new THREE.Group(), br = mat(GR.cor.bronze, 'gold', { roughness: 0.4 }), cy = -0.05 * S, PI = Math.PI;
  if (L.shield === 'pelta') {
    const lua = (k, abre) => { const r = 0.25 * S * k, sh = new THREE.Shape(), n = 40, pt = []; for (let i = 0; i <= n; i++) { const a = PI * (0.5 + abre) + (2 * PI - 2 * PI * abre) * i / n; pt.push([Math.cos(a) * r, Math.sin(a) * r]); } const [x0, y0] = pt[0], m = 14; pt.forEach(([x, q], i) => i ? sh.lineTo(x, q) : sh.moveTo(x, q)); for (let i = 1; i < m; i++) { const t = i / m, x = -x0 + 2 * x0 * t; sh.lineTo(x, y0 - Math.sin(t * PI) * r * 0.5); } sh.closePath(); return sh; };
    const ge = new THREE.ExtrudeGeometry(lua(1, 0.2), { depth: 0.014 * S, bevelEnabled: true, bevelThickness: 0.006 * S, bevelSize: 0.008 * S, bevelSegments: 2 }); ge.translate(0, cy, 0.01 * S); g.add(mesh(ge, mat('#8a5a34', 'leather')));
    const g2 = new THREE.ExtrudeGeometry(lua(0.84, 0.22), { depth: 0.004 * S, bevelEnabled: false }); g2.translate(0, cy - 0.012 * S, 0.031 * S); g.add(mesh(g2, mat(GR.cor.linho, 'leather')));
    g.add(mesh(sphG(0.034 * S), br, 0, cy - 0.11 * S, 0.034 * S)); return g; }
  const perf = [[0, 0.085], [0.12, 0.082], [0.22, 0.066], [0.285, 0.035], [0.305, 0.008], [0.35, 0.004], [0.356, -0.008], [0.34, -0.014]].map(([r, z]) => new THREE.Vector2(r * S, z * S)), bo = mesh(new THREE.LatheGeometry(perf, 44), mat(GR.cor.bronze, 'gold', { roughness: 0.4, side: THREE.DoubleSide }), 0, cy, 0); bo.rotation.x = PI / 2; g.add(bo);
  g.add(mesh(torG(0.306 * S, 0.006 * S, 6, 40), mat(GR.cor.bronzeE, 'gold'), 0, cy, 0.01 * S));
  /* Λ, pintado sobre a curva */
  const z = r => r < 0.12 ? 0.085 - r * 0.025 : r < 0.22 ? 0.082 - (r - 0.12) * 0.16 : 0.066 - (r - 0.22) * 0.48, tinta = new THREE.MeshStandardMaterial({ color: new THREE.Color('#7a120c').convertSRGBToLinear(), roughness: 0.95, envMapIntensity: 0.3, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const N = 10, pos = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, x = s * (0.006 + t * 0.17), y = 0.2 - t * 0.38; for (const d of [-0.032, 0.032]) { const X = x + d * 0.92, Y = y + s * d * 0.4; pos.push(X * S, cy + Y * S, (z(Math.hypot(X, Y)) + 0.006) * S); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, tinta)); }
  return g; }; }
if (typeof heroLook === 'function' && typeof Nae !== 'undefined') Nae.gancho('heroLook', 'grecia.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const t = String(skinId || '').split('~').find(x => /^e[67]$/.test(x)); if (t) { L.shield = t === 'e6' ? 'pelta' : 'aspis'; L.shieldC = GR.cor.bronze; } } catch (e) { } return L; }, 43681);

/* focos na mão livre */
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_louro(g, S) { const v = mat('#5f7a34', 'cloth'), v2 = mat('#7d9648', 'cloth'); g.add(mesh(cylG(0.006 * S, 0.01 * S, 0.36 * S, 6), mat('#5a3e22', 'wood'), 0, -0.14 * S, 0.04 * S));
    for (let k = 0; k < 11; k++) { const s = k % 2 ? 1 : -1, f = mesh(sphG(0.03 * S), k % 3 ? v : v2, s * 0.03 * S, (-0.1 - k * 0.021) * S, 0.04 * S); f.scale.set(0.45, 1.3, 0.22); f.rotation.z = s * 0.75; f.rotation.y = k * 0.5; g.add(f); } const t = mesh(sphG(0.03 * S), v2, 0, -0.345 * S, 0.04 * S); t.scale.set(0.45, 1.3, 0.22); g.add(t); },
  foco_caduceu(g, S) { const o = mat(GR.cor.ouro, 'gold'); g.add(mesh(cylG(0.009 * S, 0.009 * S, 0.44 * S, 8), o, 0, -0.14 * S, 0.04 * S));
    for (const s of [-1, 1]) { const c = []; for (let i = 0; i <= 18; i++) { const t = i / 18; c.push(new THREE.Vector3(s * Math.sin(t * Math.PI * 2.5) * 0.04 * (0.55 + t * 0.75) * S, (-0.15 - t * 0.2) * S, (0.04 + Math.cos(t * Math.PI * 2.5) * 0.012 * s) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 36, 0.0075 * S, 5), o)); const a = mesh(sphG(0.05 * S), mat('#e8dcb8', 'bone'), s * 0.055 * S, -0.335 * S, 0.04 * S); a.scale.set(1.15, 0.42, 0.18); a.rotation.z = -s * 0.45; g.add(a); } g.add(mesh(sphG(0.02 * S), o, 0, -0.37 * S, 0.04 * S)); },
  foco_circe(g, S) { const m = mat('#3e2c1c', 'wood'), V = q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S), c = []; for (let i = 0; i <= 12; i++) { const t = i / 12; c.push(V([Math.sin(t * 9) * 0.012, 0.1 - t * 0.48, 0.04 + Math.cos(t * 9) * 0.012])); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 30, 0.012 * S, 6), m));
    for (const s of [-1, 0, 1]) { const x = Math.sin(s * 2.1), z = Math.cos(s * 2.1); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([0, -0.36, 0.04]), V([x * 0.045, -0.4, 0.04 + z * 0.045]), V([x * 0.02, -0.46, 0.04 + z * 0.02])]), 10, 0.007 * S, 5), m)); }
    const gema = new THREE.Mesh(new THREE.IcosahedronGeometry(0.032 * S, 0), new THREE.MeshStandardMaterial({ color: new THREE.Color('#4fd08a').convertSRGBToLinear(), emissive: new THREE.Color('#1f9a5a').convertSRGBToLinear(), emissiveIntensity: 1.1, roughness: 0.2 })); gema.position.set(0, -0.425 * S, 0.04 * S); g.add(gema); } });

/* peças 3D */
(function () { const P3 = typeof window !== 'undefined' && window.PC3; if (!P3 || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, raio, semEnfeite, semAba, TIRA } = P3, PI = Math.PI, C = GR.cor, zc = -0.004;
  const bronze = t => t ? mt('aco', '#b4bac6') : mt('bronze', C.bronze), bronzeE = t => t ? mt('aco', '#6a7080') : mt('bronze', C.bronzeE), pele = L => mt('liso', (L.skin && L.skin.hex) || '#d8a888', { roughness: 0.75 });
  const gs = (x, c, w) => Math.exp(-((x - c) / w) * ((x - c) / w));
  const malhaG = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  /* fita: tira larga que segue uma curva */
  const fita = (pts, w, S, n = 22) => { const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))), pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); pos.push(p.x - w / 2 * S, p.y, p.z, p.x + w / 2 * S, p.y, p.z); uv.push(0, i / n * 3, 1, i / n * 3); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } return malhaG(pos, uv, idx); };
  /* casca com a borda de cima em curva: topo(ângulo) desce nas axilas sem degraus (raios lidos de uma tabela) */
  const couracaG = (P, S, topo, yB, off, o = {}) => { const RK = window.ROUPAK, M = o.M || 96, N = o.N || 40, K = 30, yM = 0.5, T = []; for (let k = 0; k <= K; k++) T.push(RK.polarMax(RK.bodyPts(P, yB + (yM - yB) * k / K, false), zc, M)); const raioT = (y, j) => { const t = Math.max(0, Math.min(K - 0.001, (y - yB) / (yM - yB) * K)), k = Math.floor(t), u = t - k; return (T[k][j % M] || 0.1) * (1 - u) + (T[k + 1][j % M] || 0.1) * u; };
    const pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (j % M) / M * 2 * PI, yt = topo(a), y = yt + (yB - yt) * i / N, r = raioT(y, j) + off(y, a); pos.push(r * Math.cos(a) * S, y * S, (zc + r * Math.sin(a)) * S); uv.push(j / M * (o.u || 3), i / N * (o.v || 3)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } const g = malhaG(pos, uv, idx), n = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; };
  const suave = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, cava = (alto, baixo) => a => alto - (alto - baixo) * suave(Math.abs(Math.cos(a)), 0.58, 0.9);
  const manga = (A, S, m, r0, r1, y1) => novo(A.sh, 'tronco').p(torno([[0.03, r0 * 0.72], [0.012, r0 * 0.98], [-0.05, r0], [-0.14, (r0 + r1) / 2], [y1, r1]], S, 24, 3, 2), m);
  /* quíton: a túnica por baixo de tudo */
  const quiton = (R, S, P, hex, yB) => { const { p } = novo(R.spine, 'tronco'), m = mt('pano', hex, { roughness: 0.95 }); p(casca(P, S, 0.546, yB, (y, a) => 0.013 + (y < -0.1 ? 0.06 * (-0.1 - y) + 0.007 * Math.sin(a * 11) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 5, v: 6, N: 32, pernas: 1, pende: -0.12 }), m);
    p(torno([[0.53, 0.08], [0.555, 0.074]], S, 24, 3, 0.6), m, 0, 0, -0.006 * S); manga(R.A, S, m, 0.083, 0.08, -0.16); manga(R.B, S, m, 0.083, 0.08, -0.16); return p; };
  const pernasNuas = (R, L, S) => { const m = pele(L); for (const G0 of [R.LA, R.LB]) { novo(G0.hp, 'pernas').p(torno([[0.02, 0.1], [-0.08, 0.113], [-0.2, 0.109], [-0.32, 0.092], [-0.43, 0.08]], S, 20, 1, 1), m); novo(G0.kn, 'pernas').p(torno([[0.03, 0.079], [-0.05, 0.078], [-0.14, 0.076], [-0.24, 0.066], [-0.36, 0.052]], S, 20, 1, 1), m); } };

  /* ---- cabeça ---- */
  const conico = [[0.0, 0.15], [0.05, 0.146], [0.1, 0.13], [0.16, 0.098], [0.21, 0.062], [0.25, 0.028], [0.262, 0]];
  CB.pc_gr_pilos = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = mt('pano', '#9c8a6a', { roughness: 1 }), e = mt('pano', '#7a6a4e', { roughness: 1 }); p(torno(conico, S, 30, 4, 3), m, 0, 0.02 * S, -0.006 * S, 0, 0, 0, [1, 0.94, 1.06]); p(torno([[0.0, 0.156], [0.025, 0.16], [0.045, 0.153]], S, 30, 6, 0.6), e, 0, 0.015 * S, -0.006 * S, 0, 0, 0, [1, 1, 1.06]); };
  CB.pc_gr_pilosb = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = bronze(), e = bronzeE(); p(torno(conico, S, 34, 4, 3), m, 0, 0.012 * S, -0.006 * S, 0, 0, 0, [1, 1.06, 1.06]); p(torno([[-0.012, 0.166], [0.006, 0.158], [0.03, 0.15]], S, 34, 6, 0.4), m, 0, 0.01 * S, -0.006 * S, 0, 0, 0, [1, 1, 1.06]); p(aro(0.151, 0.006, S, 34), e, 0, 0.046 * S, -0.006 * S, PI / 2, 0, 0, [1, 1.06, 1]); p(bola(0.012, S, 10, 8), m, 0, 0.29 * S, -0.006 * S); };
  /* crista alta de crina, da testa à nuca (contorno no plano do perfil: x = frente, y = cima) */
  const crista = (p, S, hex, t) => { const v = mt('pano', '#86160f', { roughness: 0.9 }), a0 = 0.3, a1 = PI * 1.02, n = 28, sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = 0.255 + 0.03 * Math.sin(a); if (i) sh.lineTo(Math.cos(a) * r * S, Math.sin(a) * r * S); else sh.moveTo(Math.cos(a) * r * S, Math.sin(a) * r * S); }
    sh.lineTo(-0.25 * S, -0.14 * S); sh.lineTo(-0.215 * S, -0.21 * S); sh.lineTo(-0.185 * S, -0.1 * S); for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * 0.172 * S, Math.sin(a) * 0.172 * S); } sh.closePath();
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.03 * S, bevelEnabled: true, bevelThickness: 0.006 * S, bevelSize: 0.006 * S, bevelSegments: 2 }); ge.translate(0, 0, -0.015 * S); ge.rotateY(-PI / 2); p(ge, v, 0, 0.03 * S, -0.008 * S);
    p(new THREE.TorusGeometry(0.168 * S, 0.009 * S, 6, 30, a1 - a0).rotateZ(a0).rotateY(-PI / 2), bronzeE(t), 0, 0.03 * S, -0.008 * S, 0, 0, 0, [1.9, 1, 1]); };
  CB.pc_gr_corintio = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), M = 144, N = 52, pos = [], uv = [], idx = [];
    const perf = [[0.2, 0], [0.196, 0.035], [0.18, 0.076], [0.15, 0.11], [0.11, 0.135], [0.06, 0.149], [0.0, 0.153], [-0.06, 0.15], [-0.12, 0.146], [-0.2, 0.15]], rr = y => { for (let i = 0; i < perf.length - 1; i++) { const [a, b] = perf[i], [c, d] = perf[i + 1]; if (y <= a && y >= c) return b + (d - b) * (a - y) / (a - c); } return y > 0 ? 0 : 0.15; };
    const fim = f => { const a = Math.abs(f); return a < 0.95 ? -0.165 + 0.03 * gs(a, 0, 0.2) : a < 1.55 ? -0.165 + (a - 0.95) / 0.6 * 0.07 : -0.095 - Math.min(1, (a - 1.55) / 0.7) * 0.045; };
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const f = -PI + j / M * 2 * PI, y = 0.2 + (fim(f) - 0.2) * Math.pow(i / N, 0.85), q = gs(f, 0, 0.09) * (y < 0.07 && y > -0.05 ? 0.012 : 0), nuca = Math.abs(f) > 1.9 && y < -0.06 ? (-0.06 - y) * 0.5 : 0, r = rr(y) + q + nuca; pos.push(r * Math.sin(f) * S, y * S, (r * Math.cos(f) * 1.07 - 0.006) * S); uv.push(j / M * 5, i / N * 4); }
    /* os olhos em amêndoa, o protetor do nariz e a fenda até o queixo */
    const fora = (f, y) => { const a = Math.abs(f), o = (a - 0.36) / 0.25, v = (y - 0.03 - 0.02 * (a - 0.2)) / 0.027; if (o * o + v * v < 1) return true; return a < 0.15 - 0.4 * Math.max(0, -0.1 - y) && y < 0.018 && !(a < 0.078 && y > -0.052); };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1, f = -PI + (j + 0.5) / M * 2 * PI, y = (pos[a * 3 + 1] + pos[d * 3 + 1]) / 2 / S; if (fora(f, y)) continue; idx.push(a, c, b, b, c, d); }
    p(malhaG(pos, uv, idx), bronze(t));
    for (const s of [-1, 1]) p(new THREE.TorusGeometry(0.048 * S, 0.0055 * S, 6, 16, PI * 0.8), bronzeE(t), s * 0.056 * S, 0.04 * S, 0.147 * S, 0, s * 0.36, PI * 0.1);
    crista(p, S, C.crina, t); };
  CB.pc_gr_corintio_t = (R, L, S, P) => CB.pc_gr_corintio(R, L, S, P, 1);
  CB.pc_gr_louro = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), a = mt('liso', '#5f7a34', { roughness: 0.6 }), b = mt('liso', '#7d9648', { roughness: 0.6 }), G = bola(0.03, S, 8, 6); p(aro(0.148, 0.006, S, 34), mt('couro', '#5a4426'), 0, 0.085 * S, -0.004 * S, PI / 2, 0, 0, [1, 1.06, 1]);
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const f = s * (0.16 + k * 0.265), up = k % 2 ? 1 : -1, o = p(G, k % 3 ? a : b, Math.sin(f) * 0.154 * S, (0.087 + up * 0.016) * S, (Math.cos(f) * 0.163 - 0.004) * S, 0, 0, 0, [0.42, 1.25, 0.25]); o.rotation.order = 'YXZ'; o.rotation.set(0, f, s * (PI / 2 - 0.2 - up * 0.45)); } };

  /* ---- tronco ---- */
  const borda = (P, S, linha, yMax, folga, r, yMin) => { const L0 = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, y = Math.min(yMax, linha(a)), q = raio(P, Math.max(y, yMin), a) + folga; L0.push(new THREE.Vector3(Math.cos(a) * q * S, y * S, (zc + Math.sin(a) * q) * S)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L0, true), 80, r * S, 6, true); };
  TR.pc_gr_exomide = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = mt('pano', C.ocre, { roughness: 0.95 }), e = mt('pano', '#7a2a1c'), pl = pele(L), linha = a => 0.42 + 1.35 * Math.cos(a) * 0.17;
    p(casca(P, S, 0.53, 0.06, 0.006, { N: 20, u: 1, v: 1 }), pl); manga(R.A, S, pl, 0.079, 0.066, -0.27); manga(R.B, S, pl, 0.074, 0.064, -0.27); manga(R.B, S, m, 0.088, 0.086, -0.12); p(torno([[0.51, 0.082], [0.555, 0.07]], S, 20, 1, 1), pl, 0, 0, -0.006 * S);
    p(casca(P, S, 0.535, -0.36, (y, a) => 0.018 + (y < -0.1 ? 0.06 * (-0.1 - y) + 0.007 * Math.sin(a * 11) * Math.min(1, (-0.1 - y) / 0.2) : 0.006 + 0.003 * Math.sin(a * 9 + y * 22)), { u: 5, v: 6, N: 48, M: 96, pernas: 1, pende: -0.12, corta: (y, a) => y > linha(a) }), m); p(borda(P, S, linha, 0.525, 0.026, 0.009, 0), e);
    p(casca(P, S, -0.33, -0.362, (y, a) => 0.036 + 0.007 * Math.sin(a * 11), { N: 1, u: 6, v: 0.2, pernas: 1 }), e); p(casca(P, S, -0.03, -0.06, 0.026, { N: 2, u: 8, v: 0.3 }), mt('couro', C.couroE)); };
  TR.pc_gr_linotorax = (R, L, S, P) => { const p = quiton(R, S, P, C.crina, -0.3), m = mt('pano', C.linhoC, { roughness: 0.85 }), v = mt('pano', C.crina), f = mt('bronze', C.bronze), off = (y, a) => 0.032 + 0.006 * Math.max(0, Math.sin(a));
    p(couracaG(P, S, cava(0.462, 0.36), -0.07, off, { u: 3, v: 3, N: 26 }), m); for (const [y0, y1] of [[0.275, 0.25], [-0.035, -0.07]]) p(casca(P, S, y0, y1, (y, a) => off(y, a) + 0.004, { N: 1, u: 8, v: 0.3 }), v);
    for (const s of [-1, 1]) { const zA = (y, x, k) => { let z = 0; for (const d of [-0.045, 0, 0.045]) { const X = s * (x + d); for (let i = 0; i < 40; i++) { const a = i / 39 * PI, q = raio(P, y, k * a < 0 ? 2 * PI - a : a) + 0.034; if (Math.abs(q * Math.cos(a) - X) < 0.012) z = Math.max(z, q * Math.sin(a)); } } return k * (z + 0.008); }, F = [[s * 0.08, 0.29, zA(0.29, 0.08, -1)], [s * 0.088, 0.36, zA(0.36, 0.088, -1)], [s * 0.094, 0.44, zA(0.44, 0.094, -1)], [s * 0.1, 0.515, -0.062], [s * 0.102, 0.532, 0], [s * 0.1, 0.515, 0.06], [s * 0.092, 0.44, zA(0.44, 0.092, 1)], [s * 0.08, 0.36, zA(0.36, 0.08, 1)], [s * 0.07, 0.29, zA(0.29, 0.07, 1)]], rf = F[8][2]; p(fita(F, 0.085, S), m); for (const d of [-0.038, 0.038]) p(fita(F.map(q => [q[0] + d, q[1] + 0.003, q[2] + (q[2] > 0 ? 0.003 : -0.003)]), 0.01, S), v); p(bola(0.011, S, 10, 8), f, s * 0.07 * S, 0.31 * S, (rf + 0.006) * S); } };
  TR.pc_gr_couraca = (R, L, S, P, t) => { const p = quiton(R, S, P, C.crina, -0.3), m = bronze(t), e = bronzeE(t);
    /* o corpo do atleta no bronze: peito, costelas, abdome em gomos, umbigo, omoplatas e a linha das costas */
    const corpo = (y, a) => { let o = 0.026; if (Math.sin(a) > 0) { const D = Math.abs(a - PI / 2); o += 0.026 * gs(y, 0.345, 0.07) * gs(D, 0.46, 0.34); o -= 0.011 * gs(D, 0, 0.07) * (y > 0 ? 1 : 0.4); for (const yy of [0.21, 0.135, 0.06]) o += 0.012 * gs(y, yy, 0.03) * gs(D, 0.2, 0.14); o += 0.01 * gs(y, 0.2, 0.09) * gs(D, 0.85, 0.16) * (0.6 + 0.4 * Math.cos(y * 110)); o += 0.012 * gs(y, 0.01, 0.04) * gs(D, 0.55, 0.25); o -= 0.01 * gs(y, 0.012, 0.014) * gs(D, 0, 0.07); }
      else { const B = Math.abs(a - 1.5 * PI); o += 0.016 * gs(y, 0.34, 0.08) * gs(B, 0.5, 0.28); o -= 0.01 * gs(B, 0, 0.08); o += 0.008 * gs(y, 0.06, 0.08) * gs(B, 0.25, 0.16); } return Math.max(0.025, o + 0.006) + (y < -0.02 ? (-0.02 - y) * 0.55 : 0); };
    p(couracaG(P, S, cava(0.478, 0.37), -0.085, corpo, { u: 3, v: 3, M: 120, N: 56 }), m); p(casca(P, S, -0.076, -0.092, 0.064, { N: 1, u: 6, v: 0.2 }), e); p(torno([[0.455, 0.108], [0.5, 0.092], [0.515, 0.095]], S, 30, 2, 0.5), m, 0, 0, -0.006 * S); p(aro(0.095, 0.005, S, 30), e, 0, 0.515 * S, -0.006 * S, PI / 2);
    for (const s of [-1, 1]) { const rf = raio(P, 0.4) + 0.028, rt = raio(P, 0.4, 1.5 * PI) + 0.03; p(fita([[s * 0.12, 0.4, -rt * 0.9], [s * 0.125, 0.492, -rt * 0.55], [s * 0.126, 0.528, 0], [s * 0.122, 0.497, rf * 0.55], [s * 0.112, 0.41, rf * 0.92]], 0.07, S), m); for (const k of [-1, 1]) p(bola(0.0095, S, 8, 6), e, s * 0.115 * S, 0.425 * S, k * (rf * 0.9 + 0.006) * S);
      const q = novo((s < 0 ? R.A : R.B).sh, 'tronco').p; for (let k = 0; k < 7; k++) { const a = -0.2 + k * 0.58; q(caixa(0.036, 0.085, 0.007, S), mt('couro', k % 2 ? C.couro : '#7d5430'), s * Math.cos(a) * 0.09 * S, -0.085 * S, Math.sin(a) * 0.09 * S, 0, s * (PI / 2 - a), 0); } } };
  TR.pc_gr_couraca_t = (R, L, S, P) => TR.pc_gr_couraca(R, L, S, P, 1);
  TR.pc_gr_himacio = (R, L, S, P) => { const p = quiton(R, S, P, '#e6dcc4', -0.6), m = mt('pano', '#f0e8d6', { roughness: 0.95 }), b = mt('pano', '#b08a3e', { roughness: 0.8 }), linha = a => 0.27 + 1.75 * Math.cos(a) * 0.17, saia = (y, a) => 0.034 + (y < -0.1 ? 0.085 * (-0.1 - y) : 0) + 0.008 * Math.sin(a * 6 + y * 16);
    p(casca(P, S, 0.54, -0.56, saia, { u: 5, v: 7, N: 54, M: 96, pernas: 1, pende: -0.12, corta: (y, a) => y > linha(a) }), m); p(casca(P, S, -0.525, -0.562, (y, a) => saia(y, a) + 0.004, { N: 1, u: 6, v: 0.2, pernas: 1 }), b); p(borda(P, S, linha, 0.52, 0.04, 0.024, -0.2), m);
    const q = novo(R.B.sh, 'tronco').p; q(torno([[0.035, 0.07], [0.01, 0.1], [-0.1, 0.108], [-0.22, 0.112], [-0.3, 0.118]], S, 26, 3, 2), m); q(torno([[-0.28, 0.1175], [-0.3, 0.12]], S, 26, 3, 0.2), b); };

  /* ---- pernas ---- */
  PN.pc_gr_perneiras = (R, L, S) => { const m = mt('couro', '#7a5430'), e = mt('couro', C.couroE); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[-0.1, 0.1], [-0.28, 0.092], [-0.43, 0.087]], S, 20, 2, 3), m); b.p(torno([[0.03, 0.087], [-0.08, 0.085], [-0.2, 0.076], [-0.34, 0.06]], S, 20, 2, 3), m);
    for (let k = 0; k < 4; k++) b.p(aro(0.087 - k * 0.0045, 0.0045, S, 18), e, 0, (-0.04 - k * 0.07) * S, 0, PI / 2 + (k % 2 ? 0.2 : -0.2), 0, 0); for (let k = 0; k < 2; k++) a.p(aro(0.094 - k * 0.003, 0.0045, S, 18), e, 0, (-0.3 - k * 0.07) * S, 0, PI / 2 + 0.15, 0, 0); } };
  const pteruges = (R, L, S, P, m, f, ponta) => { pernasNuas(R, L, S); const { p } = novo(R.spine, 'pernas'); for (const [n, fase, y, h, d] of [[18, 0.5, -0.215, 0.24, 0.026], [18, 0, -0.165, 0.17, 0.038]]) for (let k = 0; k < n; k++) { const a = (k + fase) / n * 2 * PI, q = Math.max(...[-0.1, -0.16, -0.22, -0.28, -0.33].filter(w => w > y - h / 2).map(w => raio(P, w, a, 1) + 0.013 + 0.06 * Math.max(0, -0.1 - w))) + d; p(caixa(0.052, h, 0.008, S), m, Math.cos(a) * q * S, y * S, (zc + Math.sin(a) * q) * S, 0, PI / 2 - a, 0); p(caixa(0.05, 0.024, 0.011, S), f, Math.cos(a) * (q + 0.001) * S, (y - h / 2 + (ponta ? 0.014 : 0.004)) * S, (zc + Math.sin(a) * (q + 0.001)) * S, 0, PI / 2 - a, 0); }
    p(casca(P, S, -0.045, -0.09, 0.05, { N: 2, u: 8, v: 0.4 }), mt('couro', TIRA)); };
  PN.pc_gr_pteruges = (R, L, S, P) => pteruges(R, L, S, P, mt('pano', C.linhoC, { roughness: 0.9 }), mt('pano', C.crina), 0);
  PN.pc_gr_pterugesc = (R, L, S, P, t) => pteruges(R, L, S, P, mt('couro', t ? '#4a3524' : '#7d5430'), bronze(t), 1);
  PN.pc_gr_pterugesc_t = (R, L, S, P) => PN.pc_gr_pterugesc(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S) => { const m = mt('couro', C.couro), e = mt('couro', '#2a1a0c'); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'); b.p(caixa(0.09, 0.018, 0.21, S), e, 0, -0.012 * S, 0.055 * S); for (const k of [0, 2, 4]) b.p(aro(0.05 - k * 0.002, 0.0065, S, 14, PI * 1.1), m, 0, (0.015 + k * 0.006) * S, (0.02 + k * 0.033) * S, 0, 0, PI * 0.95); b.p(aro(0.056, 0.007, S, 16), m, 0, 0.055 * S, -0.01 * S, PI / 2, 0, 0); } };
  PS.pc_gr_botas = (R, L, S) => { const m = mt('couro', '#8a5f38'), e = mt('couro', C.couroE), d = mt('pano', C.ocre), f = mt('pano', '#7a2a1c'); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(bola(0.062, S, 18, 12), m, 0, 0.012 * S, 0.05 * S, 0, 0, 0, [0.86, 0.74, 1.95]); b.p(caixa(0.094, 0.016, 0.22, S), e, 0, -0.026 * S, 0.052 * S); a.p(torno([[-0.14, 0.096], [-0.22, 0.086], [-0.32, 0.068], [-0.4, 0.066], [-0.45, 0.064]], S, 22, 2, 3), m);
    a.p(torno([[-0.13, 0.098], [-0.15, 0.106], [-0.2, 0.102]], S, 22, 3, 0.6), d); for (let k = 0; k < 7; k++) { const g = (k + 0.5) / 7 * 2 * PI, o = a.p(new THREE.ConeGeometry(0.03 * S, 0.08 * S, 4), k % 2 ? d : f, Math.cos(g) * 0.1 * S, -0.22 * S, Math.sin(g) * 0.1 * S, 0, 0, 0, [1, 1, 0.25]); o.rotation.order = 'YXZ'; o.rotation.set(PI, PI / 2 - g, 0); }
    for (let k = 0; k < 4; k++) a.p(caixa(0.05, 0.006, 0.006, S), e, 0, (-0.28 - k * 0.035) * S, (0.074 - k * 0.0015) * S, 0, 0, k % 2 ? 0.35 : -0.35); } };
  /* cnêmide: chapa que abraça a canela, aberta atrás; a anatômica cobre o joelho e desenha os músculos */
  const cnemide = (R, S, m, e, alta) => { sandalia(R, S); const M = 30, N = 22, ab = 2.5, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, y = (alta ? 0.075 : 0.02) - t * (alta ? 0.46 : 0.4); for (let j = 0; j <= M; j++) { const f = (j / M - 0.5) * 2 * ab, A = Math.abs(f); let r = 0.083 + 0.008 * gs(y, -0.14, 0.1) - 0.018 * Math.max(0, Math.min(1, (-0.18 - y) / 0.18)); r += 0.007 * gs(A, 0, 0.12) * (y < -0.02 ? 1 : 0);
      if (alta) { r += 0.012 * gs(y, 0.01, 0.045) * gs(A, 0, 0.75); r -= 0.006 * gs(y, -0.055, 0.016) * gs(A, 0, 0.9); r += 0.009 * gs(y, -0.15, 0.07) * gs(A, 0.95, 0.35); r -= 0.004 * gs(A, 0.45, 0.1) * (y < -0.07 ? 1 : 0); } pos.push(r * Math.sin(f) * S, y * S, (r * Math.cos(f) + 0.003) * S); uv.push(j / M * 2, t * 3); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } const g = malhaG(pos, uv, idx);
    for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); a.p(g, m); a.p(aro(0.084 + (alta ? 0.004 : 0), 0.005, S, 24, ab * 2), e, 0, (alta ? 0.07 : 0.015) * S, 0.003 * S, PI / 2, 0, PI / 2 - ab); a.p(aro(0.068, 0.005, S, 24, ab * 2), e, 0, -0.375 * S, 0.003 * S, PI / 2, 0, PI / 2 - ab); } };
  PS.pc_gr_cnemides = (R, L, S) => cnemide(R, S, bronze(), bronzeE(), 0);
  PS.pc_gr_cnemidesa = (R, L, S, P, t) => cnemide(R, S, bronze(t), bronzeE(t), 1);
  PS.pc_gr_cnemidesa_t = (R, L, S, P) => PS.pc_gr_cnemidesa(R, L, S, P, 1);

  /* ---- mãos ---- */
  MA.pc_bracad_bronze = (R, L, S, P, t) => { const m = bronze(t), e = bronzeE(t), c = mt('couro', C.couroE); for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.052], [0.05, 0.057], [0.12, 0.065], [0.19, 0.075]], S, 22, 2, 2), m); g.p(aro(0.0535, 0.0055, S, 20), e, 0, 0.034 * S, 0, PI / 2); g.p(aro(0.075, 0.0055, S, 20), e, 0, 0.188 * S, 0, PI / 2); for (const y of [0.085, 0.14]) g.p(aro(0.063 + (y - 0.085) * 0.12, 0.003, S, 20), c, 0, y * S, 0, PI / 2); } };
  MA.pc_bracad_bronze_t = (R, L, S, P) => MA.pc_bracad_bronze(R, L, S, P, 1);
  P3.pv = { gs, malhaG, fita, couracaG, suave, cava, manga, quiton, pernasNuas, borda, bronze, bronzeE, pele };   /* v1.363: as mesmas ferramentas para os povos seguintes */
})();
