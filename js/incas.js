// ============================================================
//  INCAS (v1.393.0, etapa 7 do equipamento histórico, entrega 3). Resumo do dono de 21/12 (etapa 7, Américas).
//  O Tawantinsuyu, de 1438 a 1533, nos Andes.
//    · Auca runa (20%): llauto, unku de lã, franjas de joelho, ojotas e braçadeiras de couro. O unku: +10% de fôlego.
//    · Soldado do Inca (30%): capacete de cana trançada, unku xadrez acolchoado, protetores de perna acolchoados, com as
//      ojotas e as braçadeiras. O capacete: golpe de maça e clava na cabeça causa 20% menos.
//    · Orejón (45%): capacete com penacho e placa de ouro, unku com peitoral de placa, protetores de perna com franjas,
//      ojotas de nobre e punhos de ouro. O peitoral: pedra de funda e dardo causam 20% menos. Temperadas: 55%.
//    · Champi (fura 30% da armadura, atordoa ×1,5), lança de chonta (estocada ×1,8; gasta 30% menos) e a huaraca: funda de
//      lã trançada (alcance 17; pedra ×0,9, chumbo ×1,1; na cabeça, atordoa 1,5 s).
//    · Escudo inca de madeira e pano (pequeno). Focos de Luz: conopa, quipu e a Vara de ouro de Manco Cápac. Veste do
//      sacerdote do Sol.
//  Visita das Américas do Mercador do Mar. Elite e armas de mão: Forja.
// ============================================================
const INK = { folego: 0.1, cana: 0.8, placa: 0.8, chonta: 0.7, cor: { branco: '#ece6d6', brancoE: '#c8bfa8', preto: '#1e1a1c', verm: '#b0261c', vermE: '#6a140e', ouro: '#d4ac3a', ouroE: '#8a6a1e', la: '#c89a5a', laE: '#7a5a2e', cana: '#c8a860', canaE: '#8a7038', couro: '#7a4a26', couroE: '#3a2414', azul: '#2a4e8a', amarelo: '#e0b030', verde: '#2e7a4a' } };
if (typeof POVOS !== 'undefined') POVOS.incas = { n: 'Incas', ic: '☀️' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = '1438 a 1533', RG = 'Andes', fo = 'Traço: +10% de fôlego.', ca = 'Traço: golpe de maça e clava na cabeça causa 20% menos.', pl = 'Traço: pedra de funda e dardo causam 20% menos.';
  povoPecas({ povo: 'incas',
    p: {
      pc_in_llauto: ['cabeca', 'pano', 'Llauto', '🎗️', 'recruta', ['in1'], 0.2],
      pc_in_unku: ['tronco', 'pano', 'Unku de lã', '👕', 'recruta', ['in1'], 0.2],
      pc_in_franjas: ['pernas', 'pano', 'Franjas de joelho', '🩳', 'recruta', ['in1'], 0.2],
      pc_in_ojotas: ['pes', 'couro', 'Ojotas', '🩴', 'recruta', ['in1', 'in2'], 0.2],
      pc_in_cana: ['cabeca', 'pano', 'Capacete de cana trançada', '⛑️', 'soldado', ['in2'], 0.3],
      pc_in_xadrez: ['tronco', 'pano', 'Unku xadrez acolchoado', '🏁', 'soldado', ['in2'], 0.3],
      pc_in_protetores: ['pernas', 'pano', 'Protetores de perna acolchoados', '🩳', 'soldado', ['in2'], 0.3],
      pc_in_penacho: ['cabeca', 'bronze', 'Capacete com penacho e placa de ouro', '⛑️', 'elite', ['in3'], 0.45],
      pc_in_placa: ['tronco', 'pano', 'Unku com peitoral de placa', '☀️', 'elite', ['in3'], 0.45],
      pc_in_protetoresf: ['pernas', 'pano', 'Protetores de perna com franjas', '🩳', 'elite', ['in3'], 0.45],
      pc_in_ojotasn: ['pes', 'couro', 'Ojotas de nobre', '🩴', 'elite', ['in3'], 0.45],
      pc_in_punhos: ['maos', 'bronze', 'Punhos de ouro', '🧤', 'elite', ['in3']],
      pc_in_faixasol: ['cabeca', 'pano', 'Faixa de sacerdote do Sol', '☀️', 'ritual', []],
      pc_in_tunicasol: ['tronco', 'pano', 'Túnica de sacerdote do Sol', '🥻', 'ritual', []] },
    conj: { in1: 'Auca runa', in2: 'Soldado do Inca', in3: 'Orejón' },
    temperada: ['pc_in_penacho', 'pc_in_placa', 'pc_in_protetoresf', 'pc_in_ojotasn', 'pc_in_punhos'],
    genero: { pc_in_protetoresf: 'temperados', pc_in_ojotasn: 'temperadas', pc_in_punhos: 'temperados' },
    tambem: { pc_bracadeiras: ['Auca runa', 'Soldado do Inca'] },
    traco: { pc_in_unku: fo, pc_in_cana: ca, pc_in_placa: pl, pc_in_placa_t: pl },
    rec: {
      pc_in_llauto: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_in_unku: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_in_franjas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_in_ojotas: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_in_cana: [{ pano: 3, log: 1 }, 'artesao', 3, 'st_tailor'], pc_in_xadrez: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_in_protetores: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_in_penacho: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_in_placa: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_in_protetoresf: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_in_ojotasn: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_in_punhos: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_in_faixasol: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_in_tunicasol: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_in_llauto: [E, RG, 'O llauto, cordão trançado enrolado na cabeça. A cor e o jeito de amarrar mostravam de que povo do império vinha o homem.'],
      pc_in_unku: [E, RG, '“Homem de guerra”: o camponês que servia no exército inca por turnos, na mita, com a túnica de lã do seu povo.'],
      pc_in_franjas: [E, RG, 'Franjas de lã colorida amarradas logo abaixo do joelho, como as que os chasquis e os soldados usavam.'],
      pc_in_ojotas: [E, RG, 'Sandálias de couro de lhama, com a sola grossa para as pedras das estradas do império.'],
      pc_in_cana: [E, RG, 'Capacete redondo de cana e vime trançados, leve e firme contra as pedras da funda e as maças.'],
      pc_in_xadrez: [E, RG, 'As túnicas em xadrez preto e branco eram o uniforme do exército inca. Por baixo, o algodão acolchoado.'],
      pc_in_protetores: [E, RG, 'Faixas de algodão acolchoado enroladas nas canelas e nas coxas.'],
      pc_in_penacho: [E, RG, 'Os espanhóis chamaram assim os nobres incas, pelos grandes brincos de ouro. O capacete levava a placa de ouro na testa e o penacho de penas.'],
      pc_in_placa: [E, RG, 'A túnica do nobre, com o disco de ouro ou de prata no peito, a imagem do Sol, o pai do Inca.'],
      pc_in_protetoresf: [E, RG, 'Os protetores acolchoados com as franjas vermelhas dos nobres.'],
      pc_in_ojotasn: [E, RG, 'Sandálias de nobre, de couro pintado, com tiras de lã fina.'],
      pc_in_punhos: [E, RG, 'Braceletes largos de ouro, presentes do Inca aos capitães que serviam bem.'],
      pc_in_faixasol: [E, RG, 'O sacerdote do Sol, o villac umu, era o segundo homem do império, logo depois do Inca.'],
      pc_in_tunicasol: [E, RG, 'Túnica longa de lã fina, com o sol de ouro bordado no peito.'] } });
  povoArmas({
    champi: { w: { n: 'Champi', reach: 0.9, dmg: 1.1, spd: 1.05, arc: 0.85, price: 130, icon: '⭐', base: 'mace', armPen: 0.3, stunK: 1.5, noSev: 1 }, kg: 2.3, cor: '#8a6a3a', forja: { cobre: 4, estanho: 1, log: 1 },
      desc: 'Maça com a cabeça em estrela, de bronze. Fura 30% da armadura e atordoa ×1,5. Uma mão.',
      hist: { povo: 'incas', epoca: E, regiao: RG, frase: 'Maça com cabeça em estrela, de pedra ou bronze, a arma do soldado inca.' } },
    chonta: { w: { n: 'Lança de chonta', reach: 1.1, dmg: 0.9, spd: 1.0, arc: 0.6, price: 100, icon: '🔱', base: 'spear', stabR: 1.8, gastaK: INK.chonta }, kg: 2, cor: '#3a2a1e', forja: { hardwood: 2, log: 1 },
      desc: 'Lança de madeira de palmeira, tão dura que a ponta é a própria madeira, afiada no fogo. A estocada alcança ×1,8; gasta 30% menos. Uma mão.',
      hist: { povo: 'incas', epoca: E, regiao: RG, frase: 'A chonta é uma palmeira de madeira muito dura.' } } });
  if (typeof ARREM !== 'undefined') {
    ARREM.huaraca = { n: 'Huaraca', item: 'wp_huaraca', mun: ['bala_chumbo', 'pedra_funda'], reload: 1400, alc: 17, v: 23, dano: { pedra_funda: 0.9, bala_chumbo: 1.1 }, anim: 'arr_funda', solta: 900, atordoa: 1500, semMun: 'A huaraca precisa de pedras ou balas de chumbo.', acao: 'Gira a huaraca e lança uma pedra' };
    WEAPONS.huaraca = { n: 'Huaraca', reach: 0.7, dmg: 0.35, spd: 0.9, arc: 0.7, k: 'wp_huaraca', price: 30, icon: '🪢', noSev: 1, model: 'huaraca', arr: 1, base: 'dagger' };
    LOOT.wp_huaraca = { name: 'Huaraca', price: 30, icon: '🪢', color: '#c89a5a', wpn: 'huaraca', desc: 'Funda inca de lã trançada, de cores fortes. Alcance 17, recarga 1,4 s; pedra ×0,9, bala de chumbo ×1,1; na cabeça, atordoa 1,5 s. Atira as mesmas pedras e balas da funda. Use para empunhar (ou O troca de arma).' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.wp_huaraca = 0.2; if (typeof WPN_KG !== 'undefined') WPN_KG.huaraca = 0.2; if (typeof USE !== 'undefined') USE.huaraca = { name: 'Huaraca', cat: 'Armas', K: 300, desc: 'Pedras de huaraca que acertam: mais dano com a huaraca.' };
    histPoe('wp_huaraca', { povo: 'incas', epoca: E, regiao: RG, frase: 'Funda de lã trançada; os pastores dos Andes ainda a usam.' }); if (typeof histBases === 'function') histBases(); }
  povoEscudos({ esc_incapano: { n: 41, kg: 2, tam: 'pequeno', nome: 'Escudo inca de madeira e pano', preco: 45, cor: INK.cor.verm, desc: 'Pequeno e quadrado, de tábuas finas cobertas de pano de lã com o desenho em xadrez e a franja embaixo. Escudo pequeno: 80 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'incas', degrau: 'recruta', epoca: E, regiao: RG, frase: 'Os soldados incas levavam escudos pequenos de madeira forrada de pano, pendurados nas costas na marcha.' } } });
  povoFocos({
    foco_conopa: { como: 'wand', el: 'holy', nome: 'Conopa', preco: 10, ic: '🦙', cor: '#d8d0c0', desc: 'Foco de Mago (no lugar da varinha): uma lhaminha de pedra branca com um furo nas costas para as oferendas. +10% de dano mágico, +10 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'incas', degrau: 'recruta', epoca: E, regiao: RG, frase: 'As conopas guardavam a força da casa e do rebanho; cada família tinha a sua.' } },
    foco_quipu: { como: 'wand_fine', el: 'holy', nome: 'Quipu', preco: 28, ic: '🪢', cor: '#c89a5a', desc: 'Foco de Mago: cordões de lã coloridos com nós, pendurados num cordão grosso. +20% de dano mágico, +20 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'incas', degrau: 'soldado', epoca: E, regiao: RG, frase: 'O quipu guardava números e contas em nós; os quipucamayocs liam o império inteiro nos cordões.' } },
    foco_mancocapac: { como: 'wand_arcane', el: 'holy', nome: 'Vara de ouro de Manco Cápac', preco: 90, ic: '🪄', cor: '#d4ac3a', desc: 'Foco de Mago: uma vara de ouro com o sol na ponta. +30% de dano mágico, +35 de mana; elemento Luz (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para a vara de ouro: a Vara de ouro de Manco Cápac.',
      hist: { povo: 'incas', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'A vara afundou na terra no lugar onde Cusco seria fundada.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_in_llauto: 2, pc_in_unku: 2, pc_in_franjas: 2, pc_in_ojotas: 3, pc_in_cana: 2, pc_in_xadrez: 2, pc_in_protetores: 2, pc_in_faixasol: 1, pc_in_tunicasol: 1, esc_incapano: 1, foco_conopa: 3, foco_quipu: 2, wp_huaraca: 2, pedra_funda: 60, bala_chumbo: 30 },
    smith: { wp_champi: 2, wp_chonta: 2, pc_in_penacho: 1, pc_in_placa: 1, pc_in_protetoresf: 1, pc_in_ojotasn: 1, pc_in_punhos: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'incas.unku', function (next, p, tipo) { const v = next(p, tipo); return tipo === 'folego' && bzUsa(p, 'tronco', /^pc_in_unku$/) ? v + INK.folego : v; }, 44079);
  if (typeof S !== 'undefined') {
    /* lança de chonta: gasta 30% menos (qualquer arma com gastaK) */
    if (typeof wpnWear === 'function') Nae.gancho('wpnWear', 'incas.chonta', function (next, p, k, n) { const W = WEAPONS[k]; return next(p, k, W && W.gastaK ? n * W.gastaK : n); }, 44080);
    /* capacete de cana: golpe de maça e clava na cabeça causa 20% menos */
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'incas.cana', function (next, p, q, A, now) { const v = S._inC; S._inC = A && WEAPONS[A.wpn] && wpnBase(A.wpn) === 'mace' && bzUsa(q, 'cabeca', /^pc_in_cana$/) ? q : null; try { return next(p, q, A, now); } finally { S._inC = v; } }, 44081);
    /* peitoral de placa: pedra de funda e dardo causam 20% menos */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'incas.placa', function (next, A, p, q, k, ...r) { const D = A && A.arr && ARREM[A.arr], ok = k === 'p' && D && (D.dardo || /^(pedra_funda|bala_chumbo)$/.test(A.mun)) && bzUsa(q, 'tronco', /^pc_in_placa/); if (!ok) return next(A, p, q, k, ...r); const v = S._inP; S._inP = q; try { return next(A, p, q, k, ...r); } finally { S._inP = v; } }, 44082);
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'incas.defesa', function (next, p, dmg, src, delay, zone, part, ...r) { let d = dmg; if (p && S._inP === p) d *= INK.placa; if (p && S._inC === p && (zone === 'head' || part === 'head')) d *= INK.cana; return next(p, d, src, delay, zone, part, ...r); }, 44083);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'incas.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e41')) { L.shield = 'incapano'; L.shieldC = INK.cor.verm; } return L; }, 44084);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'incas.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_in_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_in_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_in_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44085);
  /* a pedra da huaraca em voo: a bolinha que o arremesso já desenha para a funda */
  if (typeof G !== 'undefined' && typeof bowEvent === 'function') Nae.gancho('bowEvent', 'incas.voo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'huaraca') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now }; return true; } return next(m, now); }, 44086);
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'incas.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['champi', 'chonta', 'huaraca'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = INK.cor;
  const g = new THREE.Group(), W = { obj: g }, { cil } = formaArma(g, S), md = mat('#6e4a2a', 'wood'), bz = mat('#a07a38', 'gold');
  if (k === 'champi') { /* cabo de madeira e a cabeça em estrela de seis pontas, de bronze */ cil(0.016, 0.018, 0.6, md, 0, -0.06, 0, 10); g.add(mesh(cylG(0.035 * S, 0.035 * S, 0.04 * S, 12), bz, 0, -0.4 * S, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, o = mesh(coneG(0.02 * S, 0.06 * S, 6), bz, Math.cos(a) * 0.045 * S, -0.4 * S, Math.sin(a) * 0.045 * S); o.rotation.set(0, -a, -PI / 2); o.rotation.order = 'YXZ'; o.rotation.set(0, -a, -PI / 2); g.add(o); } for (const y of [0.15, 0.19]) g.add(mesh(new THREE.TorusGeometry(0.019 * S, 0.004 * S, 5, 12).rotateX(PI / 2), mat(C.verm, 'cloth'), 0, y * S, 0)); return W; }
  if (k === 'chonta') { /* tudo de madeira escura de palmeira, com a ponta afiada no fogo */ const ch = mat('#3a2a1e', 'wood'); cil(0.015, 0.017, 1.3, ch, 0, 0.0, 0, 10); { const c = mesh(coneG(0.016 * S, 0.24 * S, 8), mat('#1e1612', 'wood'), 0, -0.77 * S, 0); c.rotation.x = PI; g.add(c); } for (const y of [0.32, 0.36]) g.add(mesh(new THREE.TorusGeometry(0.018 * S, 0.004 * S, 5, 12).rotateX(PI / 2), mat(C.la, 'cloth'), 0, y * S, 0)); return W; }
  /* huaraca: dois cordões de lã trançada e o berço da pedra, de cores fortes */ const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(Math.sin(t * PI) * 0.03 * S, -t * 0.5 * S, 0)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.006 * S, 4, false), mat(C.verm, 'cloth'))); { const b = mesh(sphG(0.042 * S), mat(C.amarelo, 'cloth'), 0, -0.52 * S, 0); b.scale.set(1.3, 0.7, 0.9); g.add(b); } for (let i = 0; i < 4; i++) g.add(mesh(sphG(0.008 * S), mat(i % 2 ? C.azul : C.branco, 'cloth'), Math.sin((i + 1) / 5 * PI) * 0.03 * S, -(i + 1) * 0.1 * S, 0)); return W;
}, 43730);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsin = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'incapano') return _bsin(L, S, accM, trimM);
  /* pequeno e quadrado, de pano em xadrez preto e branco com a faixa vermelha e a franja embaixo */
  const g = new THREE.Group(), C = INK.cor, M = (h, r = 0.9) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), w = 0.34, h = 0.36, z0 = 0.05, n = 4;
  g.add(mesh(boxG(w * S, h * S, 0.02 * S), M('#6a4a2a'), 0, 0.06 * S, z0 * S));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.add(mesh(boxG(w / n * S, (h - 0.08) / n * S, 0.004 * S), M((i + j) % 2 ? C.preto : C.branco), (-w / 2 + (i + 0.5) * w / n) * S, (0.06 + 0.04 - h / 2 + (j + 0.5) * (h - 0.08) / n) * S, (z0 + 0.012) * S));
  g.add(mesh(boxG(w * S, 0.07 * S, 0.006 * S), M(C.verm), 0, (0.06 + h / 2 - 0.035) * S, (z0 + 0.013) * S));
  for (let i = 0; i < 9; i++) g.add(mesh(boxG(0.026 * S, 0.08 * S, 0.006 * S), M(i % 2 ? C.verm : C.amarelo), (-w / 2 + 0.02 + i * (w - 0.04) / 8) * S, (0.06 - h / 2 - 0.04) * S, (z0 + 0.004) * S));
  g.add(mesh(boxG(0.03 * S, 0.24 * S, 0.02 * S), M('#5a3a1e'), 0, 0.06 * S, -0.004 * S)); return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#fffbe8', 'gem', { emissive: '#ffe08a', emissiveIntensity: 1.6 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); };
  Object.assign(FOCO_DES, {
    foco_conopa(g, S) { const z0 = 0.05, PI = Math.PI, pe = mat('#e0d8c8', 'stone'); g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); /* a lhaminha de pedra: corpo, pescoço comprido, cabeça e orelhas */ { const o = mesh(sphG(0.04 * S, 12, 8), pe, 0, -0.12 * S, z0 * S); o.scale.set(1.5, 0.8, 0.8); g.add(o); } { const o = mesh(cylG(0.014 * S, 0.018 * S, 0.07 * S, 8), pe, 0.045 * S, -0.08 * S, z0 * S); o.rotation.z = -0.2; g.add(o); } g.add(mesh(sphG(0.02 * S), pe, 0.052 * S, -0.04 * S, z0 * S)); for (const s of [-1, 1]) g.add(mesh(coneG(0.006 * S, 0.02 * S, 5), pe, (0.048 + s * 0.008) * S, -0.02 * S, z0 * S)); for (const x of [-0.04, 0.03]) g.add(mesh(cylG(0.008 * S, 0.008 * S, 0.04 * S, 6), pe, x * S, -0.16 * S, z0 * S)); g.add(mesh(cylG(0.01 * S, 0.01 * S, 0.004 * S, 8), mat('#6a5a4a', 'stone'), 0, -0.098 * S, z0 * S)); faisca(g, S, [[0.09, -0.2], [-0.08, -0.14]], z0); void PI; },
    foco_quipu(g, S) { const z0 = 0.05, cs = ['#c8402a', '#e0b030', '#2a4e8a', '#ece6d6', '#2e7a4a', '#7a4a26']; g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); /* o cordão grosso atravessado e os cordões com nós pendurados */ { const o = mesh(cylG(0.007 * S, 0.007 * S, 0.16 * S, 8), mat(INK.cor.la, 'cloth'), 0, -0.08 * S, z0 * S); o.rotation.z = Math.PI / 2; g.add(o); } for (let i = 0; i < 8; i++) { const x = -0.07 + i * 0.02, l = 0.12 + (i % 3) * 0.04, m = mat(cs[i % cs.length], 'cloth'); g.add(mesh(cylG(0.0032 * S, 0.0032 * S, l * S, 5), m, x * S, (-0.08 - l / 2) * S, z0 * S)); for (let k = 0; k < 1 + (i % 3); k++) g.add(mesh(sphG(0.0065 * S), m, x * S, (-0.11 - k * 0.035) * S, z0 * S)); } faisca(g, S, [[0.1, -0.25], [-0.1, -0.2]], z0); },
    foco_mancocapac(g, S) { const z0 = 0.05, PI = Math.PI, ou = mat(INK.cor.ouro, 'gold'), lz = mat('#fff4c8', 'gem', { emissive: '#ffd860', emissiveIntensity: 1.4 }); g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.34 * S, 10), ou, 0, -0.1 * S, z0 * S)); /* o sol na ponta: disco com o rosto e os raios */ { const o = mesh(cylG(0.045 * S, 0.045 * S, 0.012 * S, 24), ou, 0, -0.31 * S, z0 * S); o.rotation.x = PI / 2; g.add(o); } g.add(mesh(sphG(0.022 * S), lz, 0, -0.31 * S, (z0 + 0.008) * S)); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, o = mesh(coneG(0.009 * S, 0.04 * S, 5), ou, Math.cos(a) * 0.065 * S, (-0.31 + Math.sin(a) * 0.065) * S, z0 * S); o.rotation.z = a - PI / 2; g.add(o); } faisca(g, S, [[0.1, -0.4], [-0.1, -0.24]], z0); } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = INK.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.couro), ou = t => t ? mt('aco', '#c8ccd4') : mt('ouro', C.ouro), ouE = t => t ? mt('aco', '#6a7080') : mt('ouro', C.ouroE);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);
  const calota = (p, S, m, yB = 0.05) => p(torno([[yB, 0.162], [0.09, 0.162], [0.13, 0.148], [0.17, 0.116], [0.2, 0.064], [0.214, 0]], S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.08]);
  /* túnica reta até os joelhos (o unku), de lã */
  const unku = (R, S, P, m, yB = -0.3) => { const { p } = novo(R.spine, 'tronco'); p(casca(P, S, 0.545, yB, (y, a) => 0.03 + (y < -0.08 ? 0.05 * (-0.08 - y) : 0), { u: 5, v: 6, N: 30, M: 96, pernas: 1, pende: -0.1 }), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.05, 0.064], [0.02, 0.104], [-0.06, 0.11]], S, 24, 3, 1), m); return p; };

  /* ---- cabeça ---- */
  CB.pc_in_llauto = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); for (let k = 0; k < 4; k++) p(torno([[0.1 - k * 0.012, 0.154], [0.094 - k * 0.012, 0.158], [0.088 - k * 0.012, 0.154]], S, 34, 3, 0.4), la(k % 2 ? C.verm : C.amarelo), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); };
  CB.pc_in_cana = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); calota(p, S, mt('liso', C.cana, { roughness: 0.85 }), 0.04); /* o trançado: anéis e varetas */ for (let k = 0; k < 5; k++) p(aro(0.162 - k * 0.012, 0.004, S, 34), mt('liso', C.canaE, { roughness: 0.9 }), 0, (0.05 + k * 0.032) * S, Z0 * S, PI / 2, 0, 0, [1, 1.08, 1]); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; p(tubo(S, [[Math.sin(a) * 0.165, 0.04, Math.cos(a) * 0.165 * 1.08 + Z0], [Math.sin(a) * 0.12, 0.17, Math.cos(a) * 0.12 * 1.08 + Z0], [0, 0.216, Z0]], 0.0035, 8), mt('liso', C.canaE, { roughness: 0.9 })); } p(torno([[0.04, 0.166], [0.055, 0.168]], S, 34, 2, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); };
  /* capacete com penacho e placa de ouro: calota de bronze, a placa na testa e o penacho de penas em cima */
  CB.pc_in_penacho = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); calota(p, S, t ? mt('aco', '#a8aeb8') : mt('bronze', '#a07a38'), 0.04); p(caixa(0.12, 0.08, 0.008, S), ou(t), 0, 0.1 * S, (0.172 + Z0) * S, -0.12); p(bola(0.02, S, 10, 8), ouE(t), 0, 0.1 * S, (0.18 + Z0) * S, 0, 0, 0, [1, 1, 0.4]); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.2; penaL(p, S, [Math.sin(a) * 0.03, 0.2, -0.02], [Math.sin(a) * 0.1, 0.32, -0.04], [Math.sin(a) * 0.15, 0.42, -0.1], 0.024, la(t ? (i % 2 ? '#c8ccd4' : '#8a92a0') : [C.verm, C.amarelo, C.verde][i % 3])); } for (const s of [-1, 1]) p(aro(0.03, 0.008, S, 16), ou(t), s * 0.16 * S, 0.0, (0.0 + Z0) * S, 0, PI / 2, 0); };
  CB.pc_in_penacho_t = (R, L, S, P) => CB.pc_in_penacho(R, L, S, P, 1);
  CB.pc_in_faixasol = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.11, 0.155], [0.08, 0.162], [0.05, 0.156]], S, 34, 3, 0.4), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); /* o sol de ouro na testa, com os raios */ p(bola(0.03, S, 12, 8), mt('ouro', C.ouro), 0, 0.09 * S, (0.172 + Z0) * S, 0, 0, 0, [1, 1, 0.35]); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; p(new THREE.ConeGeometry(0.006 * S, 0.026 * S, 5), mt('ouro', C.ouro), Math.cos(a) * 0.044 * S, (0.09 + Math.sin(a) * 0.044) * S, (0.17 + Z0) * S, 0, 0, a - PI / 2); } };

  /* ---- tronco ---- */
  TR.pc_in_unku = (R, L, S, P) => { const p = unku(R, S, P, la(C.la)), rC = raioC(P, 0.03, 0.1); /* a faixa de desenhos tocapu na cintura */ for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, r = rC(0.06, a) + 0.004; p(caixa(0.024, 0.04, 0.004, S), la([C.verm, C.amarelo, C.preto][i % 3]), Math.cos(a) * r * S, 0.06 * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0); } };
  /* xadrez preto e branco, acolchoado, com o colarinho vermelho em v */
  const xadrez = (R, S, P, yB, cor2) => { const p = unku(R, S, P, la(C.branco), yB), rC = raioC(P, 0.034, 0.1), NY = 8, NA = 16; for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = (i + 0.5) / NA * 2 * PI; if ((i + j) % 2 || Math.abs(Math.cos(a)) > 0.8) continue; const y = 0.42 - (j + 0.5) * (0.42 - yB) / NY, r = rC(y, a) + 0.03 + (y < -0.08 ? 0.05 * (-0.08 - y) : 0) + 0.002; p(caixa(0.06, (0.42 - yB) / NY * 0.98, 0.004, S), la(cor2 || C.preto), Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0); } for (const s of [-1, 1]) p(tubo(S, [[s * 0.1, 0.52, frente(P, 0.1, 0.52, 0.035)], [0, 0.44, frente(P, 0, 0.44, 0.035)]], 0.012, 8), la(C.verm)); return p; };
  TR.pc_in_xadrez = (R, L, S, P) => xadrez(R, S, P, -0.3);
  TR.pc_in_placa = (R, L, S, P, t) => { t = t === 1; const p = xadrez(R, S, P, -0.32, t ? '#4a505c' : C.verm); /* o disco de placa no peito, com o rosto do Sol */ p(bola(0.09, S, 18, 12), ou(t), 0, 0.3 * S, frente(P, 0, 0.3, 0.05) * S, 0, 0, 0, [1, 1, 0.18]); p(aro(0.072, 0.006, S, 30), ouE(t), 0, 0.3 * S, frente(P, 0, 0.3, 0.068) * S); for (const s of [-1, 1]) p(bola(0.01, S, 6, 5), ouE(t), s * 0.025 * S, 0.315 * S, frente(P, 0, 0.3, 0.07) * S); };
  TR.pc_in_placa_t = (R, L, S, P) => TR.pc_in_placa(R, L, S, P, 1);
  TR.pc_in_tunicasol = (R, L, S, P) => { const p = unku(R, S, P, la(C.branco), -0.6); p(bola(0.07, S, 16, 10), mt('ouro', C.ouro), 0, 0.3 * S, frente(P, 0, 0.3, 0.045) * S, 0, 0, 0, [1, 1, 0.18]); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; p(caixa(0.012, 0.04, 0.004, S), mt('ouro', C.ouro), Math.cos(a) * 0.1 * S, (0.3 + Math.sin(a) * 0.1) * S, frente(P, 0, 0.3, 0.05) * S, 0, 0, a - PI / 2); } faixa(p, P, S, 0.04, 0.0, 0.05, la(C.verm)); };

  /* ---- pernas (à mostra, com as franjas e os protetores) ---- */
  const franja = (R, S, y, cs, r0 = 0.072) => { for (const G0 of [R.LA, R.LB]) { const q = novo(G0.kn, 'pernas'); q.p(aro(r0, 0.008, S, 20), la(cs[0]), 0, y * S, 0, PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; q.p(tubo(S, [[Math.cos(a) * r0, y, Math.sin(a) * r0], [Math.cos(a) * (r0 + 0.008), y - 0.06, Math.sin(a) * (r0 + 0.008)]], 0.0045, 3), la(cs[1 + (i % (cs.length - 1))])); } } };
  PN.pc_in_franjas = (R, L, S) => franja(R, S, 0.02, [C.verm, C.amarelo, C.verm, C.verde]);
  const protetor = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.kn, 'pernas'); b.p(torno([[-0.04, 0.078], [-0.14, 0.074], [-0.25, 0.064], [-0.3, 0.062]], S, 22, 3, 2), m); for (const y of [-0.08, -0.16, -0.24]) b.p(aro(y > -0.12 ? 0.079 : y > -0.2 ? 0.073 : 0.066, 0.005, S, 20), e, 0, y * S, 0, PI / 2); } };
  PN.pc_in_protetores = (R, L, S) => { protetor(R, S, la(C.branco), la(C.brancoE)); franja(R, S, 0.02, [C.preto, C.branco, C.preto]); };
  PN.pc_in_protetoresf = (R, L, S, P, t) => { t = t === 1; protetor(R, S, la(t ? '#9aa0aa' : C.branco), la(t ? '#4a505c' : C.verm)); franja(R, S, 0.02, t ? ['#4a505c', '#9aa0aa', '#c8ccd4'] : [C.verm, C.verm, C.amarelo]); };
  PN.pc_in_protetoresf_t = (R, L, S, P) => PN.pc_in_protetoresf(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(caixa(0.086, 0.018, 0.18, S), e, 0, -0.008 * S, 0.045 * S); b.p(aro(0.048, 0.006, S, 14, PI * 1.1), m, 0, 0.018 * S, 0.075 * S, 0, 0, PI * 0.95); b.p(tubo(S, [[0, 0.0, 0.14], [0, 0.035, 0.08], [0, 0.05, 0.0]], 0.005, 6), m); a.p(aro(0.064, 0.0055, S, 16), m, 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_in_ojotas = (R, L, S) => sandalia(R, S, co(C.couro), co(C.couroE));
  PS.pc_in_ojotasn = (R, L, S, P, t) => { t = t === 1; sandalia(R, S, la(t ? '#9aa0aa' : C.verm), co(t ? '#3a3e48' : C.couroE)); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); for (const [y, h] of [[-0.33, C.amarelo], [-0.35, C.verm]]) a.p(aro(0.066, 0.007, S, 20), la(t ? '#c8ccd4' : h), 0, y * S, 0, PI / 2); } };
  PS.pc_in_ojotasn_t = (R, L, S, P) => PS.pc_in_ojotasn(R, L, S, P, 1);

  /* ---- mãos: braceletes largos de ouro ---- */
  MA.pc_in_punhos = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.04, 0.06], [0.08, 0.064], [0.12, 0.068]], S, 24, 2, 1), ou(t)); for (const y of [0.04, 0.12]) g.p(aro(0.062 + y * 0.06, 0.006, S, 22), ouE(t), 0, y * S, 0, PI / 2); } };
  MA.pc_in_punhos_t = (R, L, S, P) => MA.pc_in_punhos(R, L, S, P, 1);
})();
