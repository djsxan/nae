// ============================================================
//  LAKOTAS (v1.396.0, etapa 7 do equipamento histórico, entrega 6, a última). Resumo do dono de 21/12 (etapa 7, Américas).
//  Os lakotas a cavalo do século XIX, nas planícies da América do Norte. Ficam fora da escada de eras, como os Zulus, e
//  entram sem armas de fogo; a Enciclopédia mostra a época real.
//    · Jovem guerreiro lakota (20%): pena de águia, colar de garras, perneiras de camurça, mocassins e braçadeiras de couro.
//      Os mocassins: correndo, 5% mais rápido.
//    · Akicita (30%): roach de pelo de porco-espinho, peitoral de ossos, perneiras com franjas, com os mocassins e as
//      braçadeiras. O peitoral: 20% menos dano de flecha.
//    · Portador da camisa (45%): cocar de penas de águia (sagrado), camisa de guerra, perneiras com contas, mocassins com
//      contas e punhos com contas. A camisa: a cavalo, +10% de dano com arco. Temperadas: 55%.
//    · Clava de pedra (+15% a cavalo), lança lakota (estocada ×1,8; +10% a cavalo) e o arco lakota (alcance 15, puxa
//      0,85 s, dano ×0,9; firme a cavalo; galopando, a flecha causa +10%).
//    · Escudo de couro de bisão (médio). Focos de Ar: chocalho de cascos, apito de osso de águia e a Pena do Wakinyan.
//      Veste de pele de bisão.
//  Visita das Américas do Mercador do Mar. Elite e armas de mão: Forja. Arco: Guilda dos Arqueiros.
// ============================================================
const LKT = { corre: 1.05, flecha: 0.8, camisa: 1.1, galope: 1.1, cor: { camurca: '#c8a878', camurcaE: '#8a6a46', verm: '#b0261c', branco: '#ece6d6', preto: '#1e1a1c', azul: '#2a5aa8', amarelo: '#e0b030', verde: '#2e7a4a', bisao: '#5a3e2a', bisaoE: '#2e1e14', osso: '#e8dcc0', pena: '#f0ece0', penaE: '#2a2420' } };
if (typeof POVOS !== 'undefined') POVOS.lakotas = { n: 'Lakotas', ic: '🦅' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = 'século XIX', RG = 'planícies da América do Norte', cr = 'Traço: correndo, 5% mais rápido.', os = 'Traço: 20% menos dano de flecha.', cm = 'Traço: a cavalo, +10% de dano com arco.';
  povoPecas({ povo: 'lakotas',
    p: {
      pc_lk_pena: ['cabeca', 'couro', 'Pena de águia', '🪶', 'recruta', ['lk1'], 0.2],
      pc_lk_garras: ['tronco', 'couro', 'Colar de garras', '🐻', 'recruta', ['lk1'], 0.2],
      pc_lk_perneiras: ['pernas', 'couro', 'Perneiras de camurça', '👖', 'recruta', ['lk1'], 0.2],
      pc_lk_mocassins: ['pes', 'couro', 'Mocassins', '🥿', 'recruta', ['lk1', 'lk2'], 0.2],
      pc_lk_roach: ['cabeca', 'couro', 'Roach de pelo de porco-espinho', '🪶', 'soldado', ['lk2'], 0.3],
      pc_lk_ossos: ['tronco', 'couro', 'Peitoral de ossos', '🦴', 'soldado', ['lk2'], 0.3],
      pc_lk_perneirasf: ['pernas', 'couro', 'Perneiras com franjas', '👖', 'soldado', ['lk2'], 0.3],
      pc_lk_cocar: ['cabeca', 'couro', 'Cocar de penas de águia', '🪶', 'elite', ['lk3'], 0.45],
      pc_lk_camisa: ['tronco', 'couro', 'Camisa de guerra', '👕', 'elite', ['lk3'], 0.45],
      pc_lk_perneirasc: ['pernas', 'couro', 'Perneiras com contas', '👖', 'elite', ['lk3'], 0.45],
      pc_lk_mocassinsc: ['pes', 'couro', 'Mocassins com contas', '🥿', 'elite', ['lk3'], 0.45],
      pc_lk_punhos: ['maos', 'couro', 'Punhos com contas', '🧤', 'elite', ['lk3'], 0.45],
      pc_lk_faixabisao: ['cabeca', 'pano', 'Faixa de pele de bisão', '🎗️', 'ritual', []],
      pc_lk_mantobisao: ['tronco', 'pano', 'Manto de bisão pintado', '🦬', 'ritual', []] },
    conj: { lk1: 'Jovem guerreiro lakota', lk2: 'Akicita', lk3: 'Portador da camisa' },
    temperada: ['pc_lk_cocar', 'pc_lk_camisa', 'pc_lk_perneirasc', 'pc_lk_mocassinsc', 'pc_lk_punhos'],
    genero: { pc_lk_camisa: 'temperada', pc_lk_perneirasc: 'temperadas', pc_lk_mocassinsc: 'temperados', pc_lk_punhos: 'temperados' },
    tambem: { pc_bracadeiras: ['Jovem guerreiro lakota', 'Akicita'] },
    traco: { pc_lk_mocassins: cr, pc_lk_ossos: os, pc_lk_camisa: cm, pc_lk_camisa_t: cm },
    rec: {
      pc_lk_pena: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_lk_garras: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_lk_perneiras: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_lk_mocassins: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_lk_roach: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_lk_ossos: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_lk_perneirasf: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'],
      pc_lk_cocar: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_lk_camisa: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_lk_perneirasc: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_lk_mocassinsc: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_lk_punhos: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_lk_faixabisao: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_lk_mantobisao: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_lk_pena: [E, RG, 'Um jovem ganhava sua primeira pena de águia por um ato de coragem, presa na trança atrás da cabeça.'],
      pc_lk_garras: [E, RG, 'Garras de urso-pardo enfiadas num colar de couro com contas, sinal de quem enfrentou o urso.'],
      pc_lk_perneiras: [E, RG, 'Perneiras de camurça de cervo, presas no cinto, uma em cada perna.'],
      pc_lk_mocassins: [E, RG, 'Mocassins de sola de couro cru e cano de camurça, leves para correr na pradaria.'],
      pc_lk_roach: [E, RG, 'O roach: uma crista de pelo de porco-espinho e de cauda de cervo, tingida de vermelho, presa no alto da cabeça.'],
      pc_lk_ossos: [E, RG, 'Sociedades de guerreiros que guardavam o acampamento e a caçada. O peitoral de ossos tubulares é do fim do século XIX, quando as contas de osso chegaram pelo comércio.'],
      pc_lk_perneirasf: [E, RG, 'As perneiras com as franjas compridas dos lados, que balançavam a cavalo.'],
      pc_lk_cocar: [E, RG, 'Os poucos líderes escolhidos para cuidar do povo; cada pena do cocar era conquistada por um ato de coragem. O cocar de penas de águia é sagrado para os lakotas de hoje: não é fantasia nem enfeite, e só quem o ganhou pode usá-lo.'],
      pc_lk_camisa: [E, RG, 'A camisa de guerra, de camurça pintada, com franjas de cabelo e faixas de contas. Só os portadores da camisa, escolhidos pelo conselho, podiam vesti-la.'],
      pc_lk_perneirasc: [E, RG, 'Perneiras com as faixas largas de contas de vidro bordadas.'],
      pc_lk_mocassinsc: [E, RG, 'Mocassins bordados com contas por cima, em desenhos geométricos.'],
      pc_lk_punhos: [E, RG, 'Punhos de couro bordados de contas, para os braços que seguram o arco.'],
      pc_lk_faixabisao: [E, RG, 'Uma faixa de pele de bisão na cabeça, do homem santo, o wičháša wakȟáŋ.'],
      pc_lk_mantobisao: [E, RG, 'O manto de pele de bisão com a pintura de dentro: os anos e os feitos contados em desenhos.'] } });
  povoArmas({
    clavalk: { w: { n: 'Clava de pedra lakota', reach: 0.85, dmg: 1.0, spd: 0.9, arc: 0.85, price: 90, icon: '🪨', base: 'mace', cavK: 1.15, noSev: 1 }, kg: 1.5, cor: '#6a6460', forja: { ore: 1, hardwood: 1 },
      desc: 'Pedra presa a um cabo flexível com couro cru. A cavalo, causa 15% a mais. Uma mão.',
      hist: { povo: 'lakotas', epoca: E, regiao: RG, frase: 'Pedra presa a um cabo flexível com couro cru.' } },
    lancalk: { w: { n: 'Lança lakota', reach: 1.05, dmg: 0.95, spd: 1.0, arc: 0.6, price: 110, icon: '🔱', base: 'spear', stabR: 1.8, cavK: 1.1 }, kg: 2, cor: '#8a6a3e', forja: { ore: 2, log: 2 },
      desc: 'Lança de cavaleiro, enfeitada com penas e tiras de pele. A estocada alcança ×1,8; a cavalo, causa 10% a mais. Uma mão.',
      hist: { povo: 'lakotas', epoca: E, regiao: RG, frase: 'Lança de cavaleiro, enfeitada com penas.' } } });
  if (typeof ARCOS !== 'undefined') { ARCOS.lakota = { n: 'Arco lakota', alc: 15, puxa: 850, dano: 0.9, firme: 1, galope: LKT.galope, faz: (ARCOS.olmo && ARCOS.olmo.faz) || { need: { log: 2 }, nv: 2 } };
    LOOT.arco_lakota = { name: 'Arco lakota', price: 160, icon: '🏹', color: '#6a4a2a', kg: 0.8, arco: 'lakota', q: 0, desc: 'Arco curto, feito para atirar de cima do cavalo. Alcance 15, puxa em 0,85 s, dano ×0,9. Firme a cavalo; galopando, a flecha causa +10%. Só o Arqueiro usa. Clique para pôr na mão ou guardar.' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.arco_lakota = 0.8;
    histPoe('arco_lakota', { povo: 'lakotas', epoca: E, regiao: RG, frase: 'Arco curto, feito para atirar de cima do cavalo.' }); }
  povoEscudos({ esc_bisao: { n: 43, kg: 3, tam: 'medio', nome: 'Escudo de couro de bisão', preco: 80, cor: LKT.cor.camurca, desc: 'Redondo, do couro do pescoço do bisão, encolhido no fogo até ficar duro, com a capa pintada e as penas penduradas. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'lakotas', degrau: 'soldado', epoca: E, regiao: RG, frase: 'A força do escudo vinha do desenho pintado nele, que o dono via em sonho.' } } });
  povoFocos({
    foco_cascos: { como: 'wand', el: 'wind', nome: 'Chocalho de cascos', preco: 10, ic: '🪇', cor: '#8a6a46', desc: 'Foco de Mago (no lugar da varinha): cascos pequenos de cervo pendurados num bastão, que batem uns nos outros. +10% de dano mágico, +10 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'lakotas', degrau: 'recruta', epoca: E, regiao: RG, frase: 'Os chocalhos de cascos marcavam o ritmo das danças e dos cantos.' } },
    foco_apito: { como: 'wand_fine', el: 'wind', nome: 'Apito de osso de águia', preco: 28, ic: '🦴', cor: '#e8dcc0', desc: 'Foco de Mago: o apito feito do osso da asa da águia, com uma pena e contas. +20% de dano mágico, +20 de mana; elemento Ar (+10 de força).',
      hist: { povo: 'lakotas', degrau: 'soldado', epoca: E, regiao: RG, frase: 'O apito de osso de águia é soprado na Dança do Sol, uma das cerimônias mais sagradas dos lakotas.' } },
    foco_wakinyan: { como: 'wand_arcane', el: 'wind', nome: 'Pena do Wakinyan', preco: 90, ic: '⚡', cor: '#2a5aa8', desc: 'Foco de Mago: uma pena azul-escura com o raio correndo por ela. +30% de dano mágico, +35 de mana; elemento Ar (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para a pena do trovão: a Pena do Wakinyan.',
      hist: { povo: 'lakotas', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'O Pássaro-Trovão, que traz as tempestades com o bater das asas.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_lk_pena: 2, pc_lk_garras: 2, pc_lk_perneiras: 2, pc_lk_mocassins: 3, pc_lk_roach: 2, pc_lk_ossos: 2, pc_lk_perneirasf: 2, pc_lk_faixabisao: 1, pc_lk_mantobisao: 1, esc_bisao: 1, foco_cascos: 3, foco_apito: 2 },
    smith: { wp_clavalk: 2, wp_lancalk: 2, pc_lk_cocar: 1, pc_lk_camisa: 1, pc_lk_perneirasc: 1, pc_lk_mocassinsc: 1, pc_lk_punhos: 1 }, gd_archer: { arco_lakota: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  /* mocassins: correndo, 5% mais rápido */
  if (typeof speedMul === 'function' && typeof G !== 'undefined') Nae.gancho('speedMul', 'lakotas.corre', function (next) { const v = next(); try { const me = G.me; if (me && me.running && bzUsa(me, 'pes', /^pc_lk_mocassins$/)) return v * LKT.corre; } catch (e) { } return v; }, 44106);
  if (typeof S !== 'undefined') {
    /* peitoral de ossos: 20% menos dano de flecha (só flecha: dardo, pedra e bala, não) */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'lakotas.ossos', function (next, A, p, q, k, ...r) { if (k !== 'p' || !A || A.arr || A.tk || !bzUsa(q, 'tronco', /^pc_lk_ossos$/)) return next(A, p, q, k, ...r); const v = S._lkO; S._lkO = q; try { return next(A, p, q, k, ...r); } finally { S._lkO = v; } }, 44107);
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'lakotas.ossos', function (next, p, dmg, ...r) { return next(p, p && S._lkO === p ? dmg * LKT.flecha : dmg, ...r); }, 44108);
    /* camisa de guerra: a cavalo, +10% com arco. Arco lakota: galopando, +10% */
    if (typeof bowLoose === 'function') Nae.gancho('bowLoose', 'lakotas.arco', function (next, p, m) { const id0 = _arrowId, r = next(p, m); try { if (_arrowId > id0 && p) { const A = (S.arrows || []).find(q => q.id === id0); if (A && !A.tk && !A.arr) { if (p.cav && bzUsa(p, 'tronco', /^pc_lk_camisa/)) A.arcoK = (A.arcoK || 1) * LKT.camisa; if (lktGalopa(p) && typeof arcoDe === 'function' && arcoDe(p) === ARCOS.lakota) A.arcoK = (A.arcoK || 1) * ARCOS.lakota.galope; } } } catch (e) { } return r; }, 44109);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'lakotas.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e43')) { L.shield = 'bisao'; L.shieldC = LKT.cor.camurca; } return L; }, 44110);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'lakotas.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_lk_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_lk_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_lk_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44111);
}
/* galopando: montado, com o cavalo no galope ou na disparada (marcha 3 ou 4) */
function lktGalopa(p) { try { return !!(p && p.cav && S.cvR && S.cvR[p.cav] && (S.cvR[p.cav].n | 0) >= 3); } catch (e) { return false; } }

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'lakotas.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['clavalk', 'lancalk', 'lakota'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = LKT.cor;
  if (k === 'lakota') { /* arco curto, com o couro e as franjas na empunhadura */ const B = next(Object.assign({}, L, { weapon: 'bow' }), S, trimM); if (B && B.bow && B.bow.arc) { B.bow.arc.material = mat('#6a4a2a', 'wood'); B.bow.half *= 0.85; for (const o of B.obj.children) if (o.geometry && (o === B.bow.arc || /Cone/.test(o.geometry.type))) { o.scale.y *= 0.85; o.position.y *= 0.85; } B.obj.add(mesh(cylG(0.022 * S, 0.022 * S, 0.1 * S, 8), mat(C.verm, 'leather'), 0, 0, 0)); } return B; }
  const g = new THREE.Group(), W = { obj: g }, { cil, fio } = formaArma(g, S), md = mat('#8a6a3e', 'wood'), cou = mat(C.camurca, 'leather');
  if (k === 'clavalk') { /* cabo coberto de couro, a pedra oval amarrada na ponta e as franjas */ cil(0.016, 0.018, 0.5, cou, 0, -0.06, 0, 10); { const o = mesh(sphG(0.05 * S, 14, 10), mat('#7a746c', 'stone'), 0, -0.36 * S, 0); o.scale.set(0.9, 1.4, 0.9); g.add(o); } for (const y of [-0.3, -0.42]) g.add(mesh(new THREE.TorusGeometry(0.03 * S, 0.006 * S, 5, 12).rotateX(PI / 2), mat(C.camurcaE, 'leather'), 0, y * S, 0)); for (let i = 0; i < 5; i++) { const o = mesh(boxG(0.006 * S, 0.1 * S, 0.003 * S), cou, (i - 2) * 0.008 * S, 0.24 * S, 0.016 * S); g.add(o); } return W; }
  /* lança lakota: haste, ponta de ferro, as penas e a tira de pele pendurada */ cil(0.015, 0.017, 1.3, md, 0, 0.0, 0, 10); g.add(fio([[0.01, -0.64], [0.026, -0.7], [0.022, -0.78], [0.001, -0.84]], 0.009, mat('#8a9098', 'metal'))); for (let i = 0; i < 3; i++) { const o = mesh(boxG(0.02 * S, 0.1 * S, 0.004 * S), mat(i % 2 ? C.penaE : C.pena, 'cloth'), 0.02 * S, (-0.5 + i * 0.12) * S, 0); o.rotation.z = -0.4; g.add(o); } g.add(mesh(boxG(0.03 * S, 0.24 * S, 0.006 * S), mat(C.verm, 'cloth'), -0.02 * S, -0.4 * S, 0)); return W;
}, 43727);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bslk = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'bisao') return _bslk(L, S, accM, trimM);
  /* redondo, a capa de camurça pintada (o sol e o raio) e as penas penduradas embaixo */
  const g = new THREE.Group(), PI = Math.PI, C = LKT.cor, M = (h, r = 0.85) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), R0 = 0.24, z0 = 0.05;
  { const o = mesh(cylG(R0 * S, R0 * S, 0.03 * S, 36), M(C.camurca), 0, 0.06 * S, z0 * S); o.rotation.x = PI / 2; o.castShadow = true; g.add(o); }
  { const o = mesh(new THREE.TorusGeometry(R0 * S, 0.012 * S, 6, 40), M(C.camurcaE), 0, 0.06 * S, z0 * S); g.add(o); }
  { const o = mesh(cylG(0.07 * S, 0.07 * S, 0.004 * S, 24), M(C.verm), 0, 0.12 * S, (z0 + 0.017) * S); o.rotation.x = PI / 2; g.add(o); } for (const [x, y, a] of [[-0.06, 0.02, 0.6], [0.0, -0.02, -0.6], [0.06, -0.06, 0.6]]) { const o = mesh(boxG(0.07 * S, 0.018 * S, 0.004 * S), M(C.azul), x * S, (0.06 + y - 0.02) * S, (z0 + 0.018) * S); o.rotation.z = a; g.add(o); }
  for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * 0.35, x = Math.cos(a) * R0, y = 0.06 + Math.sin(a) * R0; g.add(mesh(cylG(0.002 * S, 0.002 * S, 0.06 * S, 4), M(C.camurcaE), x * S, (y - 0.03) * S, (z0 + 0.016) * S)); const o = mesh(boxG(0.024 * S, 0.12 * S, 0.004 * S), M(i % 2 ? C.penaE : C.pena), x * S, (y - 0.11) * S, (z0 + 0.016) * S); g.add(o); }
  g.add(mesh(boxG(0.03 * S, 0.3 * S, 0.02 * S), M('#5a3a1e'), 0, 0.06 * S, -0.004 * S)); return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#f4fbff', 'gem', { emissive: '#b8e8ff', emissiveIntensity: 1.4 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); }, C = LKT.cor;
  Object.assign(FOCO_DES, {
    foco_cascos(g, S) { const z0 = 0.05, PI = Math.PI; g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.24 * S, 9), mat(C.camurca, 'leather'), 0, -0.05 * S, z0 * S)); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, o = mesh(coneG(0.012 * S, 0.03 * S, 6), mat('#3a2a1e', 'bone'), Math.cos(a) * 0.025 * S, (-0.19 - (i % 3) * 0.02) * S, (z0 + Math.sin(a) * 0.025) * S); o.rotation.x = PI; g.add(o); } faisca(g, S, [[0.08, -0.24], [-0.08, -0.14]], z0); },
    foco_apito(g, S) { const z0 = 0.05; g.add(mesh(cylG(0.01 * S, 0.011 * S, 0.24 * S, 9), mat(C.osso, 'bone'), 0, -0.08 * S, z0 * S)); for (let i = 0; i < 6; i++) g.add(mesh(sphG(0.007 * S), mat(i % 2 ? C.azul : C.branco, 'cloth'), 0, (-0.02 - i * 0.015) * S, (z0 + 0.012) * S)); { const o = mesh(boxG(0.02 * S, 0.1 * S, 0.004 * S), mat(C.pena, 'cloth'), 0.02 * S, -0.24 * S, z0 * S); o.rotation.z = 0.25; g.add(o); } faisca(g, S, [[0.08, -0.26], [-0.08, -0.12]], z0); },
    foco_wakinyan(g, S) { const z0 = 0.05, az = mat('#2a5aa8', 'gem', { emissive: '#14306a', emissiveIntensity: 0.6 }), lz = mat('#f0fbff', 'gem', { emissive: '#8ad0ff', emissiveIntensity: 1.8 }); g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); { const o = mesh(boxG(0.05 * S, 0.3 * S, 0.006 * S), az, 0, -0.22 * S, z0 * S); g.add(o); } g.add(mesh(cylG(0.004 * S, 0.004 * S, 0.3 * S, 5), mat('#e8e0d0', 'bone'), 0, -0.22 * S, (z0 + 0.004) * S)); const V = []; for (let i = 0; i <= 6; i++) V.push(new THREE.Vector3(((i % 2) ? 0.016 : -0.016) * S, (-0.1 - i * 0.04) * S, (z0 + 0.01) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, false, 'catmullrom', 0), 18, 0.004 * S, 4), lz)); faisca(g, S, [[0.08, -0.36], [-0.08, -0.26]], z0); } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = LKT.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.camurca);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);
  /* pena de águia: branca com a ponta escura */
  const penaA = (p, S, P0, P1, P2, w, t) => { penaL(p, S, P0, P1, P2, w, la(t ? '#c8ccd4' : C.pena)); const q = u => [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]); penaL(p, S, q(0.72), q(0.86), q(1.0), w * 0.9, la(t ? '#5a6070' : C.penaE)); };
  const contas = (p, S, ys, r, n, cores, rz = 0.006, z0 = -0.004) => { ys.forEach((y, k) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; p(bola(rz, S, 5, 4), la(cores[(i + k) % cores.length]), Math.cos(a) * r * S, y * S, (z0 + Math.sin(a) * r) * S); } }); };

  /* ---- cabeça ---- */
  /* a pena presa na trança, atrás da cabeça, caída de lado */
  CB.pc_lk_pena = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(bola(0.02, S, 8, 6), co(C.camurcaE), 0.0, 0.1 * S, (-0.17 + Z0) * S); penaA(p, S, [0.0, 0.1, -0.17], [0.05, 0.22, -0.2], [0.1, 0.32, -0.22], 0.022, 0); };
  /* roach: a crista vermelha e branca de pelo, do alto da testa até a nuca */
  CB.pc_lk_roach = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); for (let i = 0; i < 16; i++) { const u = i / 15, a = -0.2 + u * 1.8, y = 0.2 * Math.cos(a) + 0.02, z = 0.2 * Math.sin(a) * -1 + 0.06; for (const s of [-1, 1]) p(tubo(S, [[s * 0.006, y, z], [s * 0.02, y + 0.06, z - 0.01], [s * 0.035, y + 0.1, z - 0.03]], 0.0045, 6), la(i % 3 ? C.verm : C.branco)); } penaA(p, S, [0, 0.2, 0.0], [0, 0.3, 0.0], [0, 0.4, -0.02], 0.02, 0); };
  /* o cocar de penas de águia: a coroa de penas abertas e a cauda comprida pelas costas */
  CB.pc_lk_cocar = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.155], [0.075, 0.162], [0.05, 0.158]], S, 34, 3, 0.4), la(t ? '#8a92a0' : C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); contas(p, S, [0.075], 0.163, 30, t ? ['#c8ccd4', '#5a6070'] : [C.branco, C.azul, C.amarelo], 0.006, Z0);
    for (let i = 0; i < 15; i++) { const a = -1.4 + i / 14 * 2.8, x = Math.sin(a), z = Math.cos(a) * -1; penaA(p, S, [x * 0.15, 0.13, z * 0.15 + 0.03], [x * 0.24, 0.3, z * 0.24 - 0.02], [x * 0.3, 0.38, z * 0.3 - 0.08], 0.022, t); }
    for (let i = 0; i < 9; i++) penaA(p, S, [0, 0.05 - i * 0.09, -0.2 - i * 0.01], [0.04, 0.0 - i * 0.09, -0.26 - i * 0.012], [0.08, -0.04 - i * 0.09, -0.27 - i * 0.012], 0.02, t);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p(bola(0.008, S, 5, 4), la(t ? '#c8ccd4' : C.branco), s * 0.17 * S, (0.05 - k * 0.03) * S, (0.02 + Z0) * S); };
  CB.pc_lk_cocar_t = (R, L, S, P) => CB.pc_lk_cocar(R, L, S, P, 1);
  CB.pc_lk_faixabisao = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.11, 0.158], [0.08, 0.166], [0.05, 0.16]], S, 34, 3, 0.8), co(C.bisao), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (const s of [-1, 1]) { p(new THREE.ConeGeometry(0.016 * S, 0.07 * S, 7), mt('liso', '#2a2420', { roughness: 0.4 }), s * 0.15 * S, 0.14 * S, (0.02 + Z0) * S, 0, 0, -s * 0.6); } };

  /* ---- tronco ---- */
  TR.pc_lk_garras = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'); p(torno([[0.52, 0.112], [0.5, 0.126]], S, 30, 3, 0.4), co(C.camurcaE), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.94]); for (let i = 0; i < 11; i++) { const a = PI / 2 + (i - 5) * 0.2, x = Math.cos(a) * 0.13, z = -0.004 + Math.sin(a) * 0.13 * 0.94; p(new THREE.ConeGeometry(0.01 * S, 0.05 * S, 5), mt('liso', '#2a2018', { roughness: 0.5 }), x * S, 0.47 * S, (z + 0.01) * S, PI - 0.25); p(bola(0.007, S, 5, 4), la(i % 2 ? C.azul : C.branco), x * S, 0.5 * S, (z + 0.004) * S); } };
  /* peitoral de ossos: fileiras de ossos tubulares na horizontal, presos por tiras, com as contas */
  TR.pc_lk_ossos = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), b = mt('liso', C.osso, { roughness: 0.6 }); for (let j = 0; j < 12; j++) { const y = 0.46 - j * 0.03; for (const s of [-1, 1]) { const x = s * 0.065, z = frente(P, Math.abs(x), y, 0.03); const o = p(new THREE.CylinderGeometry(0.009 * S, 0.009 * S, 0.1 * S, 6), b, x * S, y * S, z * S, 0, 0, PI / 2); void o; } p(bola(0.006, S, 5, 4), la(j % 2 ? C.verm : C.azul), 0, y * S, frente(P, 0, y, 0.035) * S); } for (const s of [-1, 1]) p(tubo(S, [[s * 0.12, 0.47, frente(P, 0.12, 0.47, 0.03)], [s * 0.12, 0.13, frente(P, 0.12, 0.13, 0.03)]], 0.004, 6), co(C.camurcaE)); p(torno([[0.52, 0.112], [0.5, 0.126]], S, 30, 3, 0.4), co(C.camurcaE), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.94]); };
  /* camisa de guerra: camurça com mangas, as faixas de contas nos ombros e nas mangas, e as franjas */
  TR.pc_lk_camisa = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), m = co(t ? '#9aa0aa' : C.camurca), rC = raioC(P, 0.03, 0.06); p(casca(P, S, 0.545, -0.12, (y, a) => 0.03 + (y < 0.02 ? 0.04 * (0.02 - y) : 0), { u: 5, v: 4, N: 24, M: 96, pernas: 1, pende: -0.08 }), m); for (const A of [R.A, R.B]) { novo(A.sh, 'tronco').p(torno([[0.05, 0.066], [0.02, 0.1], [-0.08, 0.098], [-0.22, 0.09], [-0.3, 0.084]], S, 24, 3, 2), m); const q = novo(A.sh, 'tronco'); for (let i = 0; i < 10; i++) q.p(tubo(S, [[0, -0.08 - i * 0.022, -0.09], [0, -0.09 - i * 0.022, -0.12]], 0.004, 3), co(t ? '#5a6070' : C.camurcaE)); q.p(aro(0.1, 0.012, S, 22), la(t ? '#c8ccd4' : C.azul), 0, -0.04 * S, 0, PI / 2); }
    for (const c of [1, -1]) { const pt = (u, v) => { const a = c * PI / 2 + c * (0.8 - u * 1.6), y = 0.5 - (v - 0.5) * 0.06, r = rC(y, a) + 0.004; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }; void pt; } contas(p, S, [0.49, 0.47], 0.12, 34, t ? ['#c8ccd4', '#5a6070'] : [C.azul, C.branco, C.verm, C.amarelo], 0.0065); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, r = rC(-0.12, a) + 0.03 + 0.04 * 0.14; p(tubo(S, [[Math.cos(a) * r, -0.115, -0.004 + Math.sin(a) * r], [Math.cos(a) * r * 1.02, -0.19, -0.004 + Math.sin(a) * r * 1.02]], 0.0035, 3), co(t ? '#5a6070' : C.camurcaE)); } };
  TR.pc_lk_camisa_t = (R, L, S, P) => TR.pc_lk_camisa(R, L, S, P, 1);
  /* manto de bisão: a pele com o pelo por fora e a pintura por dentro, sobre os ombros */
  TR.pc_lk_mantobisao = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), rC = raioC(P, 0.05, 0.12); p(casca(P, S, 0.56, -0.5, (y, a) => 0.05 + (y < 0.1 ? 0.07 * (0.1 - y) : 0), { u: 5, v: 6, N: 40, M: 96, pernas: 1, pende: -0.1 }), co(C.bisao)); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.06, 0.08], [0.02, 0.13], [-0.1, 0.14], [-0.2, 0.14]], S, 24, 3, 1), co(C.bisaoE)); for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * 0.25, y = 0.25 - (i % 2) * 0.12, r = rC(y, a) + 0.05 + 0.002; p(caixa(0.04, 0.04, 0.004, S), la([C.verm, C.amarelo, C.preto][i % 3]), Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0.785); } };

  /* ---- pernas: perneiras de camurça, uma em cada perna ---- */
  const perneira = (R, S, m, P, tg) => { if (P) { const { p } = novo(R.spine, 'pernas'), rC = raioC(P, 0.03, 0.03); faixa(p, P, S, 0.01, -0.035, 0.022, co(C.camurcaE)); for (const c of [PI / 2, -PI / 2]) grade(p, S, 6, 2, (u, v) => { const x = (v - 0.5) * 0.13 * (1 - u * 0.15), y = -0.02 - u * 0.36, r = rC(Math.max(-0.12, y), c) + 0.012 + Math.max(0, -0.12 - y) * 0.18; return [x, y, -0.004 + Math.sin(c) * r]; }, tg || m, 1, 1); } for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[0.0, 0.1], [-0.15, 0.1], [-0.3, 0.098], [-0.45, 0.094]], S, 20, 3, 2), m); b.p(torno([[0.06, 0.092], [-0.08, 0.08], [-0.22, 0.066], [-0.36, 0.058]], S, 20, 3, 2), m); } };
  const franjas = (R, S, m, n = 12) => { for (const G0 of [R.LA, R.LB]) for (const [bo, y0, y1, r0] of [[G0.hp, -0.02, -0.45, 0.1], [G0.kn, 0.04, -0.34, 0.08]]) { const q = novo(bo, 'pernas'); for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1), r = r0 - (bo === G0.kn ? (y0 - y) * 0.08 : 0); q.p(tubo(S, [[r, y, 0], [r + 0.04, y - 0.02, 0]], 0.004, 3), m); } } };
  PN.pc_lk_perneiras = (R, L, S, P) => { perneira(R, S, co(C.camurca), P, la(C.verm)); };
  PN.pc_lk_perneirasf = (R, L, S, P) => { perneira(R, S, co(C.camurca), P, la(C.azul)); franjas(R, S, co(C.camurcaE)); };
  PN.pc_lk_perneirasc = (R, L, S, P, t) => { t = t === 1; perneira(R, S, co(t ? '#9aa0aa' : C.camurca), P, la(t ? '#5a6070' : C.verm)); franjas(R, S, co(t ? '#5a6070' : C.camurcaE), 8); for (const G0 of [R.LA, R.LB]) { const q = novo(G0.hp, 'pernas'); for (let k = 0; k < 18; k++) q.p(bola(0.007, S, 5, 4), la(t ? '#c8ccd4' : [C.azul, C.branco, C.verm][k % 3]), 0.101 * S, (-0.04 - k * 0.022) * S, 0.0); } };
  PN.pc_lk_perneirasc_t = (R, L, S, P) => PN.pc_lk_perneirasc(R, L, S, P, 1);

  /* ---- pés: mocassins ---- */
  const mocassim = (R, S, m, sola) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(bola(0.056, S, 18, 12), m, 0, 0.024 * S, 0.066 * S, 0, 0, 0, [0.98, 0.72, 1.8]); b.p(bola(0.054, S, 16, 12), m, 0, 0.036 * S, -0.01 * S, 0, 0, 0, [1, 1, 1.05]); b.p(caixa(0.09, 0.012, 0.2, S), sola, 0, -0.004 * S, 0.04 * S); a.p(torno([[-0.32, 0.062], [-0.4, 0.06]], S, 20, 2, 1), m); } };
  PS.pc_lk_mocassins = (R, L, S) => mocassim(R, S, co(C.camurca), co(C.camurcaE));
  PS.pc_lk_mocassinsc = (R, L, S, P, t) => { t = t === 1; mocassim(R, S, co(t ? '#9aa0aa' : C.camurca), co(C.camurcaE)); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'); for (let i = 0; i < 12; i++) b.p(bola(0.008, S, 5, 4), la(t ? '#c8ccd4' : [C.azul, C.branco, C.verm][i % 3]), ((i % 3) - 1) * 0.018 * S, 0.06 * S, (0.02 + Math.floor(i / 3) * 0.03) * S); } };
  PS.pc_lk_mocassinsc_t = (R, L, S, P) => PS.pc_lk_mocassinsc(R, L, S, P, 1);

  /* ---- mãos: punhos de couro bordados de contas ---- */
  MA.pc_lk_punhos = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.06], [0.1, 0.066], [0.15, 0.072]], S, 22, 3, 1.5), co(t ? '#9aa0aa' : C.camurca)); for (let k = 0; k < 4; k++) for (let i = 0; i < 14; i++) { const an = i / 14 * 2 * PI; g.p(bola(0.0065, S, 5, 4), la(t ? '#c8ccd4' : [C.azul, C.branco, C.verm, C.amarelo][(i + k) % 4]), Math.cos(an) * (0.066 + k * 0.002) * S, (0.05 + k * 0.024) * S, Math.sin(an) * (0.066 + k * 0.002) * S); } } };
  MA.pc_lk_punhos_t = (R, L, S, P) => MA.pc_lk_punhos(R, L, S, P, 1);
})();
