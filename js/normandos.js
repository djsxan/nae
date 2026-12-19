// ============================================================
//  NORMANDOS (v1.369.0, etapa 3 do equipamento histórico, entrega 1). Resumo do dono de 19/12 (etapa 3).
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Peão normando (20%): capuz de couro, gibão de couro, calças de lã justas, sapatos de cano curto e braçadeiras de couro.
//        O gibão: +5% de fôlego.
//      Soldado de Hastings (30%): elmo cônico de couro fervido, cota e coxotes de malha (os de sempre, com visual novo), com os
//        sapatos e as braçadeiras. O elmo: 30% mais leve.
//      Cavaleiro normando (45%): elmo de nasal (o de sempre, com visual novo), loriga de Bayeux, calças e sapatos de malha e
//        braçadeiras de ferro. A loriga: +10% de dano com lança a cavalo. Temperadas: 55%.
//    · Bastão de Odo (maça: atordoa ×2,5 e não faz sangrar). Escudo pipa (grande). Espada de armar e Lança de cavaleiro com
//      visual novo e os mesmos números.
//    · Focos de Água: ampola de Mont-Saint-Michel, báculo de abade e as Profecias de Merlin. Veste: mitra e casula de bispo.
// ============================================================
const NM = { folego: 0.05, lanca: 1.1, cor: { terra: '#8a3f26', terraE: '#5c2818', verde: '#2c4432', verdeE: '#1b2c20', ocre: '#a97a30', ferro: '#676d76', ferroE: '#363a41', couro: '#5f3e22', couroE: '#2f1d10', linho: '#b9ab8a' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const fol = 'Traço: +5% de fôlego.', lev = 'Traço: 30% mais leve.', lan = 'Traço: +10% de dano com lança a cavalo.';
  povoPecas({ povo: 'normandos',
    p: {
      pc_nm_capuz: ['cabeca', 'couro', 'Capuz de couro', '🧢', 'recruta', ['nm1']],
      pc_nm_gibao: ['tronco', 'couro', 'Gibão de couro', '🧥', 'recruta', ['nm1']],
      pc_nm_calcas: ['pernas', 'pano', 'Calças de lã justas', '👖', 'recruta', ['nm1'], 0.2],
      pc_nm_sapatos: ['pes', 'couro', 'Sapatos de cano curto', '👞', 'recruta', ['nm1', 'nm2']],
      pc_nm_fervido: ['cabeca', 'couro', 'Elmo cônico de couro fervido', '⛑', 'soldado', ['nm2'], 0.3],
      pc_cota: ['tronco', 'malha', 'Cota de Malha', '🦺', 'soldado', ['nm2']],
      pc_coxotes: ['pernas', 'malha', 'Coxotes de Malha', '👖', 'soldado', ['nm2']],
      pc_elmo_nasal: ['cabeca', 'ferro', 'Elmo de Nasal', '⛑', 'elite', ['nm3']],
      pc_nm_loriga: ['tronco', 'malha', 'Loriga de Bayeux', '🦺', 'elite', ['nm3'], 0.45],
      pc_nm_malhas: ['pernas', 'malha', 'Calças de malha', '🦿', 'elite', ['nm3'], 0.45],
      pc_nm_pemalha: ['pes', 'malha', 'Sapatos de malha', '🥾', 'elite', ['nm3'], 0.45],
      pc_nm_mitra: ['cabeca', 'pano', 'Mitra de bispo', '⛪', 'ritual', []],
      pc_nm_casula: ['tronco', 'pano', 'Casula de bispo', '🥻', 'ritual', []] },
    conj: { nm1: 'Peão normando', nm2: 'Soldado de Hastings', nm3: 'Cavaleiro normando' },
    temperada: ['pc_elmo_nasal', 'pc_nm_loriga', 'pc_nm_malhas', 'pc_nm_pemalha'],
    genero: { pc_nm_loriga: 'temperada', pc_nm_malhas: 'temperadas', pc_nm_pemalha: 'temperados' }, pesoK: { pc_nm_fervido: 0.7 },
    tambem: { pc_bracadeiras: ['Peão normando', 'Soldado de Hastings'], pc_bracad_ferro: ['Cavaleiro normando'], pc_bracad_ferro_t: ['Cavaleiro normando temperado'] },
    traco: { pc_nm_gibao: fol, pc_nm_fervido: lev, pc_nm_loriga: lan, pc_nm_loriga_t: lan },
    rec: {
      pc_nm_capuz: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_nm_gibao: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_nm_calcas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_nm_sapatos: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_nm_fervido: [{ hide: 3 }, 'artesao', 3, 'st_tailor'],
      pc_nm_loriga: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_nm_malhas: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_nm_pemalha: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_nm_mitra: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_nm_casula: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_nm_capuz: ['séculos XI e XII', 'Normandia e Inglaterra', 'O capuz do peão, o infante comum que seguia o senhor normando à guerra.'],
      pc_nm_gibao: ['séculos XI e XII', 'Normandia e Inglaterra', 'Couro grosso, amarrado na frente: protegia pouco, mas não cansava quem marchava o dia inteiro.'],
      pc_nm_calcas: ['séculos XI e XII', 'Normandia', 'Meias de lã compridas, presas por cordões no cinto, como as dos homens da Tapeçaria de Bayeux.'],
      pc_nm_sapatos: ['séculos XI e XII', 'Normandia e Inglaterra', 'Sapatos de couro virado do avesso para costurar, com o cano curto dobrado no tornozelo.'],
      pc_nm_fervido: ['século XI', 'Normandia', 'Couro endurecido em água quente, na forma do elmo dos cavaleiros, para quem não podia pagar um de ferro.'],
      pc_cota: ['século XI', 'Normandia', 'A cota da infantaria que conquistou a Inglaterra em 1066: milhares de argolas, fechadas uma a uma.'],
      pc_coxotes: ['século XI', 'Normandia', 'Malha nas coxas e faixas de lã da canela para baixo. Guilherme, o Conquistador, aparece com as pernas cobertas de malha.'],
      pc_elmo_nasal: ['séculos X a XII', 'Normandia', 'Elmo cônico com uma barra sobre o nariz. Em Hastings, Guilherme ergueu o seu para provar aos homens que estava vivo.'],
      pc_nm_loriga: ['séculos XI e XII', 'Normandia, Inglaterra e Sicília', 'A cota longa dos cavaleiros da Tapeçaria de Bayeux, fendida para a sela, com o quadrado debruado no peito.'],
      pc_nm_malhas: ['séculos XI a XIII', 'Europa ocidental', 'Malha da cintura ao tornozelo, presa ao cinto e amarrada abaixo do joelho. Os cruzados também a usaram.'],
      pc_nm_pemalha: ['séculos XII e XIII', 'Europa ocidental', 'Malha sobre o pé, com sola de couro, para firmar o estribo.'],
      pc_nm_mitra: ['séculos XI e XII', 'Normandia', 'No começo a mitra era baixa, de linho branco, com duas pontas e duas fitas caindo nas costas.'],
      pc_nm_casula: ['séculos XI e XII', 'Normandia', 'A veste da missa, em forma de sino, como a do bispo Odo de Bayeux, irmão de Guilherme.'] } });
  povoArmas({
    bastaoodo: { w: { n: 'Bastão de Odo', reach: 0.85, dmg: 1.0, spd: 0.95, arc: 0.85, price: 90, icon: '🪵', base: 'mace', stunK: 2.5, noSev: 1, seco: 1 }, kg: 1.8, cor: '#7a5632', forja: { log: 2, hardwood: 1 },
      desc: 'Bastão de madeira cheio de nós, mais grosso na ponta. Atordoa ×2,5, mas não decepa nem faz sangrar. Uma mão.',
      hist: { povo: 'normandos', epoca: '1066', regiao: 'Inglaterra', frase: 'Na Tapeçaria de Bayeux, o bispo Odo luta com um bastão, e não com espada.' } } });
  povoEscudos({ esc_pipa: { n: 15, kg: 7, tam: 'grande', nome: 'Escudo pipa normando', preco: 120, cor: NM.cor.terra, desc: 'Redondo em cima e comprido até a canela, curvo, pintado com braços que giram. Escudo grande: 140 pontos; erguido, deixa 5% mais lento. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'normandos', degrau: 'soldado', epoca: 'séculos XI e XII', regiao: 'Normandia, Inglaterra e Sicília', frase: 'A cavalo, protegia a perna esquerda inteira; a pé, fechava a parede de escudos. Muitos traziam dragões e cruzes pintadas.' } } });
  povoFocos({
    foco_ampolasm: { como: 'wand', el: 'water', nome: 'Ampola de Mont-Saint-Michel', preco: 10, ic: '🏺', cor: '#8f979f', desc: 'Foco de Mago (no lugar da varinha): frasquinho de chumbo com a água do santuário. +10% de dano mágico, +10 de mana; elemento Água (+10 de força).',
      hist: { povo: 'normandos', degrau: 'recruta', epoca: 'séculos XII e XIII', regiao: 'Normandia', frase: 'O peregrino esperava a maré baixar, subia a ilha e voltava com a ampola pendurada no pescoço.' } },
    foco_baculo: { como: 'wand_fine', el: 'water', nome: 'Báculo de abade', preco: 28, ic: '🪄', cor: NM.cor.ocre, desc: 'Foco de Mago: a ponta enrolada do cajado do abade, de marfim e bronze. +20% de dano mágico, +20 de mana; elemento Água (+10 de força).',
      hist: { povo: 'normandos', degrau: 'soldado', epoca: 'séculos XI e XII', regiao: 'Normandia e Inglaterra', frase: 'O cajado de pastor de quem governava um mosteiro, com a volta terminada em folha ou em cabeça de serpente.' } },
    foco_merlin: { como: 'wand_arcane', el: 'water', nome: 'Profecias de Merlin', preco: 90, ic: '📘', cor: '#3a5a8a', desc: 'Foco de Mago: o livro das visões de Merlin. +30% de dano mágico, +35 de mana; elemento Água (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Capas de madeira nobre e uma gema azul no meio: as Profecias de Merlin.',
      hist: { povo: 'normandos', degrau: 'elite', epoca: 'cerca de 1135', regiao: 'Inglaterra e Gales', frase: 'Escritas por Geoffrey de Monmouth: à beira de um lago, Merlin explica ao rei a luta do dragão vermelho com o branco.', marca: 'Lenda' } } });
  povoLojas({
    st_arms: { pc_nm_capuz: 2, pc_nm_gibao: 2, pc_nm_calcas: 2, pc_nm_sapatos: 3, pc_nm_fervido: 2, pc_cota: 2, pc_coxotes: 2, esc_pipa: 2 },
    smith: { wp_bastaoodo: 2, pc_elmo_nasal: 2, pc_nm_loriga: 1, pc_nm_malhas: 1, pc_nm_pemalha: 1 },
    st_tailor: { pc_nm_casula: 2, pc_nm_mitra: 2 }, st_arcane: { foco_ampolasm: 3, foco_baculo: 2 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  /* gibão de couro: +5% de fôlego */
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'normandos.gibao', function (next, p, tipo) { const v = next(p, tipo); return tipo === 'folego' && bzUsa(p, 'tronco', /^pc_nm_gibao$/) ? v + NM.folego : v; }, 43820);
  if (typeof S !== 'undefined') {
    /* loriga de Bayeux: a cavalo, qualquer lança bate 10% mais */
    if (typeof roll === 'function') Nae.gancho('roll', 'normandos.loriga', function (next, p, mult, ...r) { const A = p && p.atk; return next(p, A && p.cav && wpnBase(A.wpn || wpnKey(p)) === 'spear' && bzUsa(p, 'tronco', /^pc_nm_loriga/) ? (mult == null ? 1 : mult) * NM.lanca : mult, ...r); }, 43821);
    /* bastão de Odo: a pancada não abre corte */
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'normandos.bastao', function (next, p, q, A, now) { const W = A && WEAPONS[A.wpn]; if (!(W && W.seco)) return next(p, q, A, now); const v = S._nmSeco; S._nmSeco = q; try { return next(p, q, A, now); } finally { S._nmSeco = v; } }, 43822);
    if (typeof woundPart === 'function') Nae.gancho('woundPart', 'normandos.bastao', function (next, p, part, dmg) { if (S._nmSeco !== p) return next(p, part, dmg); const a = (p.bleed && p.bleed[part]) || 0, r = next(p, part, dmg); if (p.bleed && p.bleed[part] > a) p.bleed[part] = a; return r; }, 43823);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'normandos.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e15')) { L.shield = 'pipa'; L.shieldC = NM.cor.terra; } L.heroi = 1; return L; }, 43824);
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'normandos.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['sword', 'spear', 'bastaoodo'].includes(k)) return next(L, S, trimM);
  const g = new THREE.Group(), W = { obj: g }, { fer, esc, mad, cou, cil, fio } = formaArma(g, S);
  if (k === 'bastaoodo') {
    g.add(mesh(new THREE.LatheGeometry([[0.001, -0.665], [0.04, -0.66], [0.056, -0.62], [0.054, -0.52], [0.044, -0.4], [0.034, -0.25], [0.026, -0.08], [0.021, 0.05], [0.023, 0.12], [0.029, 0.145], [0.001, 0.155]].map(q => new THREE.Vector2(q[0] * S, q[1] * S)), 12), mad, 0, 0, 0));
    for (let i = 0; i < 13; i++) { const y = -0.63 + i * 0.037, a = i * 2.4, r = 0.054 - Math.max(0, y + 0.52) * 0.075, q = mesh(sphG(0.019 * S), mad, Math.cos(a) * r * S, y * S, Math.sin(a) * r * S); q.scale.set(1, 0.8, 1); g.add(q); }
    cil(0.027, 0.026, 0.13, cou, 0, 0.02, 0); return W; }
  if (k === 'sword') {   /* espada de armar: lâmina larga com canaleta, guarda reta comprida e pomo em castanha */
    const bl = fio([[0.037, -0.03], [0.034, -0.4], [0.027, -0.72], [0.016, -0.84], [0.001, -0.9]], 0.011, fer); bl.rotation.y = Math.PI / 2; g.add(bl); g.add(mesh(boxG(0.021 * S, 0.6 * S, 0.012 * S), esc, 0, -0.34 * S, 0)); g.add(mesh(boxG(0.026 * S, 0.024 * S, 0.23 * S), esc, 0, -0.016 * S, 0)); cil(0.014, 0.016, 0.105, cou, 0, 0.05, 0);
    const po = mesh(sphG(0.04 * S), esc, 0, 0.118 * S, 0); po.scale.set(0.5, 0.62, 1); g.add(po); return W; }
  /* lança de cavaleiro: haste comprida, ponta em folha e, na mão dos heróis, a flâmula de duas pontas */
  cil(0.018, 0.02, 1.72, mad, 0, 0.28, 0); cil(0.022, 0.019, 0.12, esc, 0, 1.16, 0); g.add(fio([[0.016, 1.2], [0.034, 1.25], [0.037, 1.31], [0.026, 1.42], [0.001, 1.53]], 0.011, fer)); cil(0.022, 0.022, 0.18, cou, 0, 0, 0);
  if (L.heroi) { const sh = new THREE.Shape(), pt = [[0, 0], [0.2, -0.015], [0.34, 0.03], [0.22, -0.068], [0.34, -0.165], [0.2, -0.125], [0, -0.14]]; pt.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const pano = (h, dz, kx) => { const ge = new THREE.ShapeGeometry(sh), P = ge.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setXYZ(i, (dz + 0.018 * Math.sin(x * 16)) * S, (1.07 + y * (kx < 1 ? 0.45 : 1) - (kx < 1 ? 0.038 : 0)) * S, (0.018 + x * kx) * S); } ge.computeVertexNormals(); const o = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 1, envMapIntensity: 0.3, side: THREE.DoubleSide })); o.castShadow = true; g.add(o); }; pano(NM.cor.terra, 0, 1); pano(NM.cor.ocre, 0.003, 0.7); pano(NM.cor.ocre, -0.003, 0.7); for (const y of [1.06, 0.94]) cil(0.021, 0.021, 0.012, cou, 0, y, 0); }
  g.rotation.x = Math.PI; W.flip = true; return W;
}, 43744);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsn = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'pipa') return _bsn(L, S, accM, trimM);
  const g = new THREE.Group(), PI2 = Math.PI * 2, A = 0.275, T = 0.27, B = 0.8, cy = 0.1, M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.8, envMapIntensity: 0.3, side: THREE.DoubleSide });
  const P = (a, k) => { const s = Math.sin(a), c = Math.cos(a); return [c * A * k * (s < 0 ? 1 - 0.9 * Math.pow(-s, 2.6) : 1), (s > 0 ? s * T : s * B) * k]; }, zs = x => 0.04 - x * x * 0.95;
  const face = (k0, k1, z, m) => { const N = 64, K = 8, pos = [], ix = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const [x, y] = P(j / N * PI2, k0 + (k1 - k0) * i / K); pos.push(x * S, (cy + y) * S, (zs(x) + z) * S); if (i < K && j < N) { const q = i * (N + 1) + j; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(ix); ge.computeVertexNormals(); const o = new THREE.Mesh(ge, m); o.castShadow = true; g.add(o); };
  face(0, 1, -0.014, M('#4a2f1c')); face(0, 0.88, 0, M('#b89a62')); face(0.88, 1, 0.001, M(NM.cor.verde));
  /* a pintura: quatro braços que giram em volta do umbo e uma onda que desce até a ponta */
  const bra = M(NM.cor.terra), ve = M(NM.cor.verde), tira = (L, m) => { const pos = [], ix = []; L.forEach(([x0, y0, x1, y1], j) => { for (const [x, y] of [[x0, y0], [x1, y1]]) pos.push(x * S, (cy + y) * S, (zs(x) + 0.004) * S); if (j < L.length - 1) { const q = j * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }); const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(ix); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, m)); };
  for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2 + 0.2, L4 = []; for (let j = 0; j <= 18; j++) { const t = j / 18, r = 0.07 + t * 0.15, a = a0 + t * 1.05, w = 0.36 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) + 0.02; L4.push([Math.cos(a - w) * r, Math.sin(a - w) * r, Math.cos(a + w) * r, Math.sin(a + w) * r]); } tira(L4, i % 2 ? ve : bra); }
  { const L4 = []; for (let j = 0; j <= 30; j++) { const t = j / 30, y = -0.26 - t * 0.4, x = 0.05 * Math.sin(t * 9) * (1 - t * 0.75), w = 0.034 * (1 - t * 0.7); L4.push([x - w, y, x + w, y]); } tira(L4, bra); }
  const V = []; for (let i = 0; i < 64; i++) { const [x, y] = P(i / 64 * PI2, 1); V.push(new THREE.Vector3(x * S, (cy + y) * S, (zs(x) - 0.005) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 110, 0.011 * S, 6, true), mat('#4a2c18', 'leather')));
  const fe = window.PC3 && PC3.mt ? PC3.mt('ferro', '#6f7680') : mat('#6f7680', 'metal'), um = mesh(sphG(1), fe, 0, cy * S, 0.04 * S); um.scale.set(0.055 * S, 0.055 * S, 0.05 * S); g.add(um); g.add(mesh(new THREE.CylinderGeometry(0.078 * S, 0.078 * S, 0.007 * S, 24).rotateX(Math.PI / 2), fe, 0, cy * S, 0.045 * S)); for (let i = 0; i < 12; i++) { const [x, y] = P(i / 12 * PI2 + 0.2, 0.94); g.add(mesh(sphG(0.009 * S), fe, x * S, (cy + y) * S, (zs(x) + 0.004) * S)); } return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_ampolasm(g, S) { const c = new THREE.MeshStandardMaterial({ color: new THREE.Color('#7c858e').convertSRGBToLinear(), metalness: 0.5, roughness: 0.55, envMapIntensity: 0.5 }), z0 = 0.045, y0 = -0.2, ag = mat('#4a9ad8', 'gem', { emissive: '#2a78c0', emissiveIntensity: 0.9 }); for (const s of [-1, 1]) g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.03, z0], [s * 0.05, -0.03, z0], [s * 0.045, y0 + 0.06, z0]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))), 14, 0.004 * S, 5), mat('#6a4526', 'leather')));
    const co = mesh(sphG(0.085 * S), c, 0, y0 * S, z0 * S); co.scale.set(0.95, 1, 0.45); g.add(co); g.add(mesh(cylG(0.032 * S, 0.026 * S, 0.06 * S, 12), c, 0, (y0 + 0.1) * S, z0 * S)); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.025 * S, 0.007 * S, 6, 14), c, s * 0.05 * S, (y0 + 0.075) * S, z0 * S)); for (const l of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.057 * S, 0.005 * S, 6, 24), c, 0, y0 * S, (z0 + l * 0.029) * S); g.add(b); g.add(mesh(boxG(0.012 * S, 0.075 * S, 0.008 * S), ag, 0, y0 * S, (z0 + l * 0.039) * S)); g.add(mesh(boxG(0.05 * S, 0.012 * S, 0.008 * S), ag, 0, (y0 + 0.014) * S, (z0 + l * 0.039) * S)); } g.add(mesh(sphG(0.02 * S), ag, 0, (y0 + 0.132) * S, z0 * S)); },
  foco_baculo(g, S) { const m = mat('#d8c8a0', 'cloth', { roughness: 0.5 }), b = mat(NM.cor.ocre, 'gold', { roughness: 0.42 }), z0 = 0.045, V = [[0, 0.3], [0, 0.1], [0, -0.16]]; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * Math.PI * 2.75, r = 0.082 * (1 - t * 0.72); V.push([-0.082 + Math.cos(a) * r, -0.2 - Math.sin(a) * r]); }
    g.add(mesh(cylG(0.015 * S, 0.016 * S, 0.5 * S, 8), mat('#5a3a20', 'wood'), 0, 0.1 * S, z0 * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V.slice(2).map(q => new THREE.Vector3(q[0] * S, q[1] * S, z0 * S))), 70, 0.0155 * S, 8), m)); g.add(mesh(sphG(0.031 * S), b, 0, -0.145 * S, z0 * S)); for (const y of [-0.105, -0.183, 0.34]) g.add(mesh(cylG(0.021 * S, 0.021 * S, 0.014 * S, 12), b, 0, y * S, z0 * S)); g.add(mesh(sphG(0.026 * S), mat('#4a9ad8', 'gem', { emissive: '#2a78c0', emissiveIntensity: 1 }), -0.082 * S, -0.2 * S, z0 * S)); for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.5, q = mesh(sphG(0.011 * S), b, (-0.082 + Math.cos(a) * 0.099) * S, (-0.2 - Math.sin(a) * 0.099) * S, z0 * S); g.add(q); } },
  foco_merlin(g, S) { const c = mat('#1f3a5e', 'leather'), pg = mat('#e0d4b4', 'cloth'), o = mat('#b98f35', 'gold', { roughness: 0.4 }), y0 = -0.19, z0 = 0.045, G = (ge, m, x, y, z) => { const q = mesh(ge, m, x * S, (y0 + y) * S, (z0 + z) * S); g.add(q); return q; }, ag = mat('#58b0f0', 'gem', { emissive: '#2a88e0', emissiveIntensity: 1.2 }), vm = mat('#a8301c', 'gem', { emissive: '#7a1408', emissiveIntensity: 0.7 }), br = mat('#f0ece0', 'cloth');
    G(boxG(0.175 * S, 0.225 * S, 0.044 * S), pg, 0.006, 0, 0); for (const l of [-1, 1]) G(boxG(0.195 * S, 0.245 * S, 0.012 * S), c, 0, 0, l * 0.028); G(boxG(0.014 * S, 0.245 * S, 0.068 * S), c, -0.097, 0, 0);
    /* dois dragões enrolados em volta da gema: o vermelho e o branco */
    for (const l of [-1, 1]) { G(sphG(0.02 * S), ag, 0, 0, l * 0.037); for (const s of [-1, 1]) { const V = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * Math.PI * 1.25 + (s > 0 ? 0 : Math.PI), r = 0.036 + t * 0.03; V.push(new THREE.Vector3(Math.cos(a) * r * S, (y0 + Math.sin(a) * r * 1.15) * S, (z0 + l * 0.037) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 26, 0.0075 * S, 6), s > 0 ? vm : br)); const f = V[16]; g.add(mesh(sphG(0.0125 * S), s > 0 ? vm : br, f.x, f.y, f.z)); } for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const q = G(boxG(0.034 * S, 0.034 * S, 0.006 * S), o, sx * 0.082, sy * 0.106, l * 0.0345); q.rotation.z = 0; } } G(boxG(0.03 * S, 0.02 * S, 0.074 * S), o, 0.092, 0.05, 0); G(boxG(0.03 * S, 0.02 * S, 0.074 * S), o, 0.092, -0.05, 0); } });
/* o elmo de nasal novo é inteiro: some o elmo genérico por baixo dele; e a cor das pernas */
if (typeof Nae !== 'undefined' && typeof pcaLook === 'function') Nae.gancho('pcaLook', 'normandos.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (P) { if (/^pc_elmo_nasal/.test(P.cabeca || '')) { R.head = 'none'; R.helmHand = null; } if (/^pc_nm_|^pc_coxotes$/.test(P.pernas || '')) R.legs = T(/malhas/.test(P.pernas) ? '#4a4e55' : NM.cor.verde); } } catch (e) { } return R; }, 43825);

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pv = P3 && P3.pv, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!pv || !pe || !pc || !pc.tubos || !pc.murca || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { suave, malhaG } = pv, { capa, frente, faixa, tabela } = pe, { longas, tunicaL, calca, tubos, capuzLargo, murca } = pc, PI = Math.PI, C = NM.cor, V3 = (S, q) => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S), tubo = (S, L, r, n = 24, fecha) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(q => V3(S, q)), !!fecha), n, r * S, 6, !!fecha);
  const ferro = t => t ? mt('aco', '#b4bac6') : mt('ferro', C.ferro), ferroE = t => t ? mt('aco', '#6a7080') : mt('ferro', C.ferroE), malha = t => t ? mt('malha', '#a8b0be') : mt('malha', '#757b85'), ouro = t => t ? mt('aco', '#7a8090') : mt('ouro', C.ocre), couro = () => mt('couro', C.couro), couroE = () => mt('couro', C.couroE), la = h => mt('pano', h, { roughness: 1 }), terra = () => la(C.terra), verde = () => la(C.verde), ocre = () => la(C.ocre);
  const rr = (perf, y) => { for (let i = 0; i < perf.length - 1; i++) { const [a, b] = perf[i], [c, d] = perf[i + 1]; if (y <= a && y >= c) return b + (d - b) * (a - y) / (a - c); } return perf[perf.length - 1][1]; };
  const nerv = (p, S, perf, m, r, a, y0) => { const V = []; for (let i = 0; i <= 14; i++) { const y = perf[0][0] + (y0 - perf[0][0]) * i / 14, q = rr(perf, y) + 0.002; V.push([Math.sin(a) * q, y, Math.cos(a) * q * 1.07 - 0.006]); } p(tubo(S, V, r, 26), m); };
  const testa = (p, S, m, r, y0, y1) => p(torno([[y0, r], [y0 + 0.006, r + 0.007], [y1 - 0.006, r + 0.005], [y1, r - 0.003]], S, 44, 5, 0.5), m, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]);
  const cinto = (p, P, S, f, m, fv) => { faixa(p, P, S, -0.03, -0.075, f, m); p(aro(0.024, 0.0065, S, 18), fv, 0, -0.053 * S, frente(P, 0, -0.053, f + 0.003) * S); p(tubo(S, [[0.02, -0.055, frente(P, 0.02, -0.055, f + 0.006)], [0.035, -0.13, frente(P, 0.03, -0.055, f + 0.02)], [0.03, -0.2, frente(P, 0.03, -0.055, f + 0.034)]], 0.011, 12), m); };
  /* coifa de malha: da testa aos ombros, com a abertura redonda do rosto */
  const coifa = (p, S, m, bd) => { const N = 24, M = 84, pos = [], uv = [], ix = [], a0 = y => { const t = (y + 0.005) / 0.093; return t > 0 ? 0.8 : t < -1 ? 0 : 0.8 * Math.sqrt(1 - t * t); }, raioC = y => y > -0.1 ? 0.153 + (0.05 - y) * 0.06 : 0.162 + Math.pow((-0.1 - y) / 0.15, 1.3) * 0.085, B = [[], []]; for (let i = 0; i <= N; i++) { const y = 0.058 - i / N * 0.31, z = a0(y); for (let j = 0; j <= M; j++) { const a = z + j / M * (2 * PI - 2 * z), r = raioC(y) + (y < -0.12 ? 0.006 * Math.sin(a * 10) * (-0.12 - y) / 0.14 : 0), q = [Math.sin(a) * r, y, Math.cos(a) * r * 1.06 - 0.006]; pos.push(q[0] * S, q[1] * S, q[2] * S); uv.push(a / (2 * PI) * 9, i / N * 4); if (z > 0.03 && (j === 0 || j === M)) B[j ? 1 : 0].push(q); if (i < N && j < M) { const w = i * (M + 1) + j; ix.push(w, w + M + 1, w + 1, w + 1, w + M + 1, w + M + 2); } } } p(malhaG(pos, uv, ix), m); p(tubo(S, B[0].concat([[0, -0.0985, raioC(-0.098) * 1.06 - 0.006]], B[1].reverse()), 0.007, 50), bd); };

  /* a mesma malha com argolas menores, para pernas e pés */
  const MF = {}, malhaF = t => MF[t ? 1 : 0] || (MF[t ? 1 : 0] = (() => { const m = malha(t).clone(); for (const k of ['map', 'bumpMap']) if (m[k]) { m[k] = m[k].clone(); m[k].repeat.set(2, 2.4); m[k].needsUpdate = true; } return m; })());

  /* ---- cabeça ---- */
  CB.pc_nm_capuz = (R, L, S, P) => { semEnfeite(R, S); semAba(R, S); capuzLargo(R, S, couro(), couroE()); murca(R, S, P, couro(), couroE(), 'cabeca'); };
  const CONE = [[0.272, 0.002], [0.25, 0.02], [0.206, 0.058], [0.16, 0.096], [0.115, 0.129], [0.076, 0.149], [0.046, 0.157]];
  CB.pc_nm_fervido = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = mt('couro', '#6b4626'), e = couroE(), perf = CONE.map(([y, r]) => [y > 0.2 ? y - 0.02 : y, r]); p(capa(perf, () => 0.044, S, { M: 80, N: 30 })[0], m); for (let i = 0; i < 4; i++) { nerv(p, S, perf, e, 0.0065, i * PI / 2, 0.078); } testa(p, S, e, 0.157, 0.04, 0.084); for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * 2 * PI; p(bola(0.0055, S, 6, 5), mt('bronze', '#8a6430'), Math.sin(a) * 0.164 * S, 0.062 * S, (Math.cos(a) * 0.1755 - 0.006) * S); } p(bola(0.014, S, 10, 8), e, 0, 0.25 * S, -0.006 * S);
    /* tiras do queixo */
    for (const s of [-1, 1]) p(tubo(S, [[s * 0.148, 0.05, 0.03], [s * 0.127, -0.035, 0.05], [s * 0.072, -0.108, 0.088], [0, -0.13, 0.106]], 0.008, 20), e); };
  const nasalNovo = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(t), e = ferroE(t), o = t ? ferroE(t) : mt('bronze', '#8a6430'); p(capa(CONE, () => 0.044, S, { M: 84, N: 34 })[0], m); for (let i = 0; i < 4; i++) nerv(p, S, CONE, e, 0.008, i * PI / 2, 0.078); testa(p, S, o, 0.158, 0.038, 0.08);
    /* nasal: barra que alarga para baixo */
    const N = 8, pos = [], uv = [], ix = []; for (let i = 0; i <= N; i++) { const u = i / N, y = 0.075 - u * 0.135, w = 0.0145 + 0.011 * Math.pow(u, 1.6), z = 0.17 + 0.006 * u; for (const [x, d] of [[-w, -0.004], [-w * 0.35, 0.007], [w * 0.35, 0.007], [w, -0.004]]) { pos.push(x * S, y * S, (z + d) * S); uv.push(x * 8, u); } if (i < N) for (let j = 0; j < 3; j++) { const q = i * 4 + j; ix.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } } p(malhaG(pos, uv, ix), e); p(caixa(0.052, 0.01, 0.012, S), e, 0, -0.061 * S, 0.176 * S);
    coifa(p, S, malha(t), t ? ferroE(t) : couroE()); };
  CB.pc_elmo_nasal = (R, L, S, P) => nasalNovo(R, L, S, P); CB.pc_elmo_nasal_t = (R, L, S, P) => nasalNovo(R, L, S, P, 1);
  /* mitra: baixa, de linho, duas pontas e galões de ouro, com as fitas atrás */
  CB.pc_nm_mitra = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = la('#d8cdb0'), o = ouro(), v = terra(), N = 14, M = 72, pos = [], uv = [], ix = [], B = [], alto = a => 0.135 + 0.15 * Math.pow(Math.abs(Math.cos(a)), 1.5), r0 = (y, a) => { const u = Math.max(0, y - 0.06); return 0.153 + 0.01 * Math.min(1, u * 8) - u * 0.12; }; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, y = 0.04 + (alto(a) - 0.04) * i / N, r = r0(y, a), q = [Math.sin(a) * r, y, Math.cos(a) * r * 1.06 - 0.006]; pos.push(q[0] * S, q[1] * S, q[2] * S); uv.push(j / M * 5, y * 8); if (i === N && j < M) B.push(q); if (i < N && j < M) { const w = i * (M + 1) + j; ix.push(w, w + 1, w + M + 1, w + 1, w + M + 2, w + M + 1); } } p(malhaG(pos, uv, ix), m); p(tubo(S, B, 0.007, 120, 1), o); p(new THREE.CircleGeometry(0.148 * S, 30), m, 0, 0.137 * S, -0.006 * S, -PI / 2); p(new THREE.ConeGeometry(0.147 * S, 0.05 * S, 28), m, 0, 0.16 * S, -0.006 * S);
    testa(p, S, v, 0.154, 0.036, 0.078); for (const y of [0.036, 0.078]) p(aro(0.161, 0.0045, S, 44), o, 0, y * S, -0.006 * S, PI / 2, 0, 0, [1, 1.07, 1]); for (const s of [1, -1]) { p(tubo(S, [[0, 0.08, s * 0.176 - 0.006], [0, 0.17, s * 0.169 - 0.006], [0, 0.27, s * 0.149 - 0.006]], 0.0085, 14), o); p(bola(0.016, S, 10, 8), mt('liso', '#2a5a8a', { roughness: 0.3 }), 0, 0.15 * S, (s * 0.174 - 0.006) * S, 0, 0, 0, [1, 1, 0.5]); }
    for (const s of [-1, 1]) { const f = p(caixa(0.042, 0.26, 0.006, S), m, s * 0.04 * S, -0.08 * S, -0.185 * S, 0.1); void f; p(caixa(0.046, 0.03, 0.008, S), v, s * 0.04 * S, -0.195 * S, -0.197 * S, 0.1); } };

  /* ---- tronco ---- */
  const barraS = (p, P, S, f, k, y0, y1, mm, N = 40) => p(casca(P, S, -0.05, y1, (y, a) => f + (y < -0.1 ? k * (-0.1 - y) + 0.005 * Math.sin(a * 11) * Math.min(1, (-0.1 - y) / 0.2) : 0), { N, pernas: 1, pende: -0.12, corta: y => y > y0 }), mm);
  TR.pc_nm_gibao = (R, L, S, P) => { const pano = verde(), p = tunicaL(R, S, P, pano, -0.44), m = couro(), e = couroE(); longas(R, S, pano, 0.068); p(casca(P, S, 0.54, -0.2, (y, a) => 0.024 + (y < -0.1 ? 0.06 * (-0.1 - y) : 0), { u: 3, v: 3, N: 30, M: 84, pernas: 1, pende: -0.1 }), m); p(casca(P, S, -0.19, -0.206, (y, a) => 0.031, { N: 2, M: 84, pernas: 1 }), e); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.034, 0.068], [0.014, 0.088], [-0.05, 0.09], [-0.1, 0.092]], S, 24, 2, 1), m); q.p(aro(0.0925, 0.006, S, 26), e, 0, -0.1 * S, 0, PI / 2); }
    /* a frente amarrada: dois filetes e cordões em X */
    const z = y => frente(P, 0.016, y, 0.027); for (const s of [-1, 1]) p(tubo(S, [0.34, 0.26, 0.18, 0.1, 0.02].map(y => [s * 0.02, y, z(y)]), 0.0065, 26), e); for (let i = 0; i < 5; i++) { const y = 0.32 - i * 0.062; for (const s of [-1, 1]) p(tubo(S, [[-s * 0.022, y + 0.02, z(y) + 0.006], [0, y, z(y) + 0.011], [s * 0.022, y - 0.02, z(y) + 0.006]], 0.0035, 8), la(C.linho)); } p(torno([[0.52, 0.096], [0.552, 0.088]], S, 26, 3, 0.4), e, 0, 0, -0.006 * S); barraS(p, P, S, 0.025, 0.072, -0.41, -0.442, ocre()); for (const A of [R.A, R.B]) novo(A.el, 'tronco').p(torno([[-0.1, 0.063], [-0.135, 0.062]], S, 20, 2, 0.4), ocre()); cinto(p, P, S, 0.033, e, mt('bronze', '#8a6430')); };
  /* manga de malha até perto do cotovelo, com a borda */
  const mangaM = (R, S, m, b, y1, r) => { for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.034, 0.068], [0.014, 0.09], [-0.06, 0.093], [y1, r]], S, 24, 3.4, 3), m); if (b) q.p(torno([[y1 + 0.014, r + 0.001], [y1, r + 0.006], [y1 - 0.012, r + 0.001]], S, 26, 3, 0.2), b); } };
  const saiaM = (P, S, yB, f, k, corta) => casca(P, S, 0.548, yB, (y, a) => f + 0.006 * suave(y, 0.42, 0.5) + 0.014 * suave(-y, 0.1, 0.2) + (y < -0.1 ? k * (-0.1 - y) + 0.005 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 7, v: 11, N: 44, M: 96, pernas: 1, pende: -0.12, corta });
  const cota0 = TR.pc_cota; TR.pc_cota = (R, L, S, P, casa) => { if (casa) return cota0(R, L, S, P, casa); const pano = terra(), p = tunicaL(R, S, P, pano, -0.47); longas(R, S, pano, 0.068); const m = malha(); p(saiaM(P, S, -0.3, 0.023, 0.085), m); mangaM(R, S, m, null, -0.17, 0.092); p(torno([[0.53, 0.094], [0.556, 0.085]], S, 26, 4, 0.4), m, 0, 0, -0.006 * S); barraS(p, P, S, 0.025, 0.072, -0.44, -0.472, ocre()); cinto(p, P, S, 0.034, couroE(), ferroE()); };
  /* a lorica hamata dos romanos continua por cima da cota de antes */
  const hm0 = TR.pc_rm_hamata; if (hm0) TR.pc_rm_hamata = (...a) => { const n = TR.pc_cota; TR.pc_cota = cota0; try { return hm0(...a); } finally { TR.pc_cota = n; } };
  /* loriga: até o joelho, fendida na frente e atrás, com o quadrado do peito */
  TR.pc_nm_loriga = (R, L, S, P, t) => { const pano = terra(), o = t ? ouro(t) : ocre(), p = tunicaL(R, S, P, pano, -0.6); longas(R, S, pano, 0.07); const m = malha(t), fenda = (y, a) => y < -0.2 && Math.abs(Math.cos(a)) < 0.06 + Math.max(0, -0.2 - y) * 0.22; p(saiaM(P, S, -0.52, 0.024, 0.09, fenda), m); mangaM(R, S, m, o, -0.23, 0.1); p(torno([[0.53, 0.096], [0.556, 0.086]], S, 26, 4, 0.4), m, 0, 0, -0.006 * S);
    /* barra debruada, acompanhando a fenda */
    p(casca(P, S, -0.05, -0.524, (y, a) => 0.027 + 0.014 * suave(-y, 0.1, 0.2) + (y < -0.1 ? 0.09 * (-0.1 - y) + 0.005 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { N: 46, M: 96, pernas: 1, pende: -0.12, corta: (y, a) => y > -0.497 || fenda(y, a) }), o);
    const z = (x, y) => frente(P, Math.abs(x), y, 0.029), x1 = 0.088, yA = 0.41, yB = 0.235, L4 = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; return [x, y, z(x, y)]; }); for (const [a, b] of [[[-x1, yA], [x1, yA]], [[-x1, yB], [x1, yB]], [[-x1, yA], [-x1, yB]], [[x1, yA], [x1, yB]]]) p(tubo(S, L4(a, b), 0.0105, 20), o); cinto(p, P, S, 0.036, couroE(), t ? ferro(t) : mt('bronze', '#8a6430'));
    /* o boldrié da espada, do ombro direito ao quadril */
    p(tubo(S, [[-0.13, 0.5], [-0.075, 0.45], [0.02, 0.13], [0.12, -0.03]].map(([x, y]) => [x, y, frente(P, Math.abs(x), y, 0.037)]), 0.012, 26), couroE()); };
  TR.pc_nm_loriga_t = (R, L, S, P) => TR.pc_nm_loriga(R, L, S, P, 1);
  /* casula em sino sobre a alva branca, com o galão em Y */
  TR.pc_nm_casula = (R, L, S, P) => { const al = la('#cfc4a6'), m = terra(), o = ocre(), p = tunicaL(R, S, P, al, -0.74); longas(R, S, al, 0.086); for (const A of [R.A, R.B]) { const q = novo(A.el, 'tronco'); q.p(torno([[0.02, 0.084], [-0.06, 0.088], [-0.14, 0.092]], S, 24, 3, 1.5), al); q.p(torno([[-0.11, 0.0925], [-0.14, 0.0955]], S, 24, 4, 0.4), o); } barraS(p, P, S, 0.026, 0.072, -0.69, -0.742, o, 52);
    const fC = (y, a) => 0.03 + 0.072 * suave(0.5 - y, 0, 0.45) * (0.35 + 0.65 * Math.pow(Math.abs(Math.cos(a)), 1.5)) + (y < -0.1 ? 0.055 * (-0.1 - y) : 0) + 0.007 * Math.sin(a * 10) * suave(0.3 - y, 0, 0.5), yb = -0.47; p(casca(P, S, 0.552, yb, fC, { N: 46, M: 96, u: 5, v: 7, pernas: 1, pende: 0.3 }), m); p(casca(P, S, 0.552, yb - 0.002, (y, a) => fC(y, a) + 0.004, { N: 46, M: 96, u: 5, v: 7, pernas: 1, pende: 0.3, corta: y => y > yb + 0.042 }), o);
    /* capa de ombros da própria casula, por cima dos braços */
    for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.05, 0.05], [0.032, 0.09], [-0.06, 0.112], [-0.17, 0.13], [-0.25, 0.144]], S, 26, 3, 2), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[-0.228, 0.1425], [-0.255, 0.147]], S, 26, 3, 0.3), o);
    const ta = tabela(P, -0.5, 0.552, 1, (y, a) => fC(y, a) + 0.004), N = 34; for (const tr of [1, -1]) { let ant = 0; const V = []; for (let i = 0; i <= N; i++) { const y = 0.3 - i / N * 0.765; ant = Math.max(ant, ta(y, tr * PI / 2)); V.push([y, ant]); } for (const [w, mm, d] of [[0.03, o, 0.004]]) { const pos = [], uv = [], ix = []; V.forEach(([y, r], i) => { for (let j = 0; j <= 2; j++) { pos.push((j - 1) * w * S, y * S, tr * (r + d) * S); uv.push(j / 2, i / N * 6); if (i < N && j < 2) { const q = i * 3 + j; if (tr > 0) ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); else ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } } }); p(malhaG(pos, uv, ix), mm); } for (const s of [-1, 1]) p(tubo(S, [[0, 0.29], [s * 0.04, 0.36], [s * 0.085, 0.45], [s * 0.105, 0.5]].map(([x, y]) => [x, y, frente(P, Math.abs(x), y, 0.036, tr < 0)]), 0.0175, 18), o); } p(torno([[0.52, 0.1], [0.56, 0.092]], S, 26, 2, 0.4), o, 0, 0, -0.006 * S); };

  /* ---- pernas ---- */
  PN.pc_nm_calcas = (R, L, S, P) => { tubos(R, S, P, verde(), -0.002); for (const G0 of [R.LA, R.LB]) novo(G0.kn, 'pernas').p(aro(0.088, 0.007, S, 24), ocre(), 0, -0.05 * S, 0, PI / 2); };
  /* coxotes: malha até o joelho e, da canela para baixo, faixas de lã */
  PN.pc_coxotes = (R, L, S, P) => { tubos(R, S, P, verde(), -0.002); const m = malha(); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[-0.01, 0.1], [-0.08, 0.109], [-0.2, 0.109], [-0.32, 0.101], [-0.43, 0.096]], S, 24, 4, 6), m); b.p(torno([[0.045, 0.09], [0, 0.099], [-0.06, 0.097]], S, 24, 4, 1.4), m); b.p(torno([[-0.05, 0.098], [-0.062, 0.102], [-0.076, 0.097]], S, 24, 3, 0.3), couroE()); for (let i = 0; i < 8; i++) { const y = -0.1 - i * 0.034, r = 0.088 - (-y - 0.1) * 0.105; b.p(torno([[y + 0.017, r + 0.001], [y, r + 0.005], [y - 0.019, r + 0.0035]], S, 22, 3, 0.4), la(i % 2 ? C.verde : '#3d5a44')); } } };
  PN.pc_nm_malhas = (R, L, S, P, t) => { tubos(R, S, P, malhaF(t), 0.005); const o = t ? ouro(t) : ocre(); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.kn, 'pernas'); b.p(torno([[-0.055, 0.096], [-0.066, 0.099], [-0.08, 0.095]], S, 24, 3, 0.3), t ? ferroE(t) : couroE()); b.p(bola(0.012, S, 8, 6), o, 0, -0.067 * S, 0.1 * S); } };
  PN.pc_nm_malhas_t = (R, L, S, P) => PN.pc_nm_malhas(R, L, S, P, 1);

  Object.assign(pc, { coifa, saiaM, mangaM, barraS, malhaF, testa, nerv, cinto, tubo });   /* usados também pelos Cruzados */

  /* ---- pés ---- */
  PS.pc_nm_sapatos = (R, L, S) => { calca(R, S, mt('couro', '#6a4628'), couroE(), [[-0.32, 0.066], [-0.37, 0.061], [-0.43, 0.058]]); for (const G0 of [R.LA, R.LB]) { novo(G0.kn, 'pes').p(torno([[-0.3, 0.066], [-0.315, 0.074], [-0.345, 0.073], [-0.355, 0.067]], S, 22, 3, 0.5), couro()); novo(G0.ft, 'pes').p(aro(0.05, 0.0055, S, 14, PI), couroE(), 0, 0.024 * S, 0.05 * S, -0.15); } };
  PS.pc_nm_pemalha = (R, L, S, P, t) => { calca(R, S, malhaF(t), couroE(), [[-0.26, 0.079], [-0.34, 0.069], [-0.4, 0.062], [-0.43, 0.061]]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'), f = ferro(t); a.p(aro(0.066, 0.006, S, 22), couroE(), 0, -0.375 * S, 0, PI / 2); b.p(aro(0.056, 0.006, S, 20, PI), f, 0, 0.05 * S, -0.012 * S, PI / 2, 0, PI); b.p(new THREE.ConeGeometry(0.011 * S, 0.055 * S, 6), f, 0, 0.05 * S, -0.095 * S, -PI / 2); } };
  PS.pc_nm_pemalha_t = (R, L, S, P) => PS.pc_nm_pemalha(R, L, S, P, 1);
})();
