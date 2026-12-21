// ============================================================
//  ZULUS (v1.390.0, etapa 6 do equipamento histórico, entrega 8, a última). Resumo do dono de 20/12 (etapa 6).
//  O reino zulu de 1816 a 1879, de Shaka a Cetshwayo. Fica fora da escada de eras (é do século XIX, depois da pólvora) e
//  entra sem armas de fogo; a Enciclopédia mostra a época real.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Jovem guerreiro (20%): faixa de pele, colar de caudas de boi, saiote de peles, tornozeleiras e braçadeiras de cauda
//        de boi. As tornozeleiras: corre 5% mais rápido.
//      Guerreiro do anel (30%): anel de cabeça, peitoral de peles, saiote com caudas, com as tornozeleiras e as braçadeiras.
//        O peitoral: o fôlego volta 10% mais rápido.
//      Induna (45%): cocar de penas de grou, manto curto de leopardo, saiote de caudas de gineta, tornozeleiras com contas
//        e braçadeiras de latão. O manto: +5% de vida e +5% de fôlego. Temperadas: 55%.
//    · Iklwa (estocada com alcance normal, mas dano ×1,2), iwisa (atordoa ×2) e isijula (correndo, voa 2 casas a mais).
//    · Isihlangu (escudo grande). Focos de Terra: ossos de adivinhação, bastão de sangoma e o Chifre do Inkanyamba.
//      Veste da sangoma.
//  Segunda visita do Mercador do Mar (Sahel e sul). Elite e armas de mão: Forja.
// ============================================================
const ZUL = { corre: 1.05, folego: 1.1, vida: 0.05, folegoM: 0.05, cor: { preto: '#1e1a18', branco: '#ece6d8', boi: '#d8d0c0', boiE: '#3a2e26', pele: '#8a6a44', peleE: '#4a3420', leo: '#d4a24a', leoE: '#2a1c10', latao: '#c49a3c', lataoE: '#6e5418', verm: '#a8261c', azul: '#2a4e8a', verde: '#2e6a3a', grou: '#6a7480' } };
if (typeof POVOS !== 'undefined') POVOS.zulus = { n: 'Zulus', ic: '🛡️' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = '1816 a 1879', RG = 'Reino Zulu, sul da África', cr = 'Traço: corre 5% mais rápido.', fo = 'Traço: o fôlego volta 10% mais rápido.', ma = 'Traço: +5% de vida e +5% de fôlego.';
  povoPecas({ povo: 'zulus',
    p: {
      pc_zu_faixa: ['cabeca', 'couro', 'Faixa de pele', '🎗️', 'recruta', ['zu1'], 0.2],
      pc_zu_colar: ['tronco', 'couro', 'Colar de caudas de boi', '🐂', 'recruta', ['zu1'], 0.2],
      pc_zu_saiote: ['pernas', 'couro', 'Saiote de peles', '🩳', 'recruta', ['zu1'], 0.2],
      pc_zu_tornoz: ['pes', 'couro', 'Tornozeleiras de cauda de boi', '🦶', 'recruta', ['zu1', 'zu2'], 0.2],
      pc_zu_bracboi: ['maos', 'couro', 'Braçadeiras de cauda de boi', '🧤', 'recruta', ['zu1', 'zu2'], 0.2],
      pc_zu_anel: ['cabeca', 'couro', 'Anel de cabeça', '⭕', 'soldado', ['zu2'], 0.3],
      pc_zu_peitoral: ['tronco', 'couro', 'Peitoral de peles', '🦺', 'soldado', ['zu2'], 0.3],
      pc_zu_saiotec: ['pernas', 'couro', 'Saiote de peles com caudas', '🩳', 'soldado', ['zu2'], 0.3],
      pc_zu_cocar: ['cabeca', 'couro', 'Cocar de penas de grou', '🪶', 'elite', ['zu3'], 0.45],
      pc_zu_manto: ['tronco', 'couro', 'Manto curto de leopardo', '🐆', 'elite', ['zu3'], 0.45],
      pc_zu_saioteg: ['pernas', 'couro', 'Saiote de caudas de gineta', '🩳', 'elite', ['zu3'], 0.45],
      pc_zu_tornozc: ['pes', 'couro', 'Tornozeleiras com contas', '🦶', 'elite', ['zu3'], 0.45],
      pc_zu_braclatao: ['maos', 'bronze', 'Braçadeiras de latão zulus', '🧤', 'elite', ['zu3']],
      pc_zu_cocars: ['cabeca', 'pano', 'Cocar de sangoma', '🪶', 'ritual', []],
      pc_zu_mantos: ['tronco', 'pano', 'Manto de sangoma com contas', '📿', 'ritual', []] },
    conj: { zu1: 'Jovem guerreiro zulu', zu2: 'Guerreiro do anel', zu3: 'Induna' },
    temperada: ['pc_zu_cocar', 'pc_zu_manto', 'pc_zu_saioteg', 'pc_zu_tornozc', 'pc_zu_braclatao'],
    genero: { pc_zu_tornozc: 'temperadas', pc_zu_braclatao: 'temperadas' },
    traco: { pc_zu_tornoz: cr, pc_zu_peitoral: fo, pc_zu_manto: ma, pc_zu_manto_t: ma },
    rec: {
      pc_zu_faixa: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_zu_colar: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_zu_saiote: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_zu_tornoz: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_zu_bracboi: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_zu_anel: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_zu_peitoral: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_zu_saiotec: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'],
      pc_zu_cocar: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_zu_manto: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_zu_saioteg: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_zu_tornozc: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_zu_braclatao: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_zu_cocars: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_zu_mantos: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_zu_faixa: [E, RG, 'Uma faixa de pele em volta da testa, a primeira peça do uniforme do regimento.'],
      pc_zu_colar: [E, RG, 'Caudas de boi presas num colar, caindo sobre o peito e as costas. Os regimentos zulus serviam por idade, os amabutho.'],
      pc_zu_saiote: [E, RG, 'Tiras de pele de civeta e de macaco penduradas no cinto, na frente e atrás.'],
      pc_zu_tornoz: [E, RG, 'Caudas de boi amarradas logo abaixo do joelho e no tornozelo. Os guerreiros corriam dezenas de quilômetros por dia.'],
      pc_zu_bracboi: [E, RG, 'As mesmas caudas de boi no antebraço, brancas e fofas, que balançavam na dança e na carga.'],
      pc_zu_anel: [E, RG, 'O isicoco, anel de fibra e cera preso ao cabelo, mostrava que o guerreiro tinha permissão do rei para casar.'],
      pc_zu_peitoral: [E, RG, 'Pele curtida cobrindo o peito e os ombros, presa por tiras.'],
      pc_zu_saiotec: [E, RG, 'O saiote de peles com mais caudas de boi penduradas na cintura.'],
      pc_zu_cocar: [E, RG, 'Penas de grou-azul e de avestruz, só para os oficiais e os veteranos.'],
      pc_zu_manto: [E, RG, 'A pele de leopardo era do rei e dos grandes chefes, os induna, que comandavam os regimentos.'],
      pc_zu_saioteg: [E, RG, 'Caudas de gineta e de civeta enroladas, em camadas grossas, da cintura ao joelho.'],
      pc_zu_tornozc: [E, RG, 'Caudas de boi com fileiras de contas de vidro, que os comerciantes trocavam por gado.'],
      pc_zu_braclatao: [E, RG, 'Os braceletes de latão, o ingxotha, eram dados pelo rei como medalha de bravura.'],
      pc_zu_cocars: [E, RG, 'A sangoma, curandeira e adivinha, usava o cabelo em tranças com contas e uma bexiga de cabra presa na cabeça.'],
      pc_zu_mantos: [E, RG, 'Pano vermelho e branco com fios de contas cruzados no peito. As cores e os desenhos das contas tinham significado.'] } });
  povoArmas({
    iklwa: { w: { n: 'Iklwa', reach: 0.85, dmg: 1.05, spd: 0.85, arc: 0.6, price: 100, icon: '🗡️', base: 'spear', stabK: 1.2 }, kg: 1.2, cor: '#b0b4bc', forja: { ore: 2, log: 1 },
      desc: 'Lança curta de estocar, de cabo curto e lâmina larga. A estocada não alcança mais que a de uma espada, mas bate ×1,2. Uma mão.',
      hist: { povo: 'zulus', epoca: '1816 a 1879', regiao: RG, frase: 'Lança curta de estocar, de lâmina larga, ligada ao rei Shaka.' } },
    iwisa: { w: { n: 'Iwisa', reach: 0.85, dmg: 0.95, spd: 0.9, arc: 0.85, price: 70, icon: '🏏', base: 'mace', stunK: 2, noSev: 1 }, kg: 1.0, cor: '#5a3a1e', forja: { hardwood: 2 },
      desc: 'Bastão de madeira dura com a cabeça redonda. Atordoa duas vezes mais que as outras armas. Uma mão.',
      hist: { povo: 'zulus', epoca: 'séculos XVIII e XIX', regiao: RG, frase: 'Bastão de cabeça redonda, de madeira dura.' } } });
  if (typeof ARREM !== 'undefined') {
    ARREM.isijula = { n: 'Isijula', item: 'wp_isijula', mun: ['wp_isijula'], reload: 1000, alc: 10, v: 18, dano: { wp_isijula: 1.1 }, fica: 1, anim: 'arr_lanca', solta: 300, corre: 2, dardo: 1 };
    WEAPONS.isijula = { n: 'Isijula', reach: 0.8, dmg: 0.6, spd: 0.85, arc: 0.6, k: 'wp_isijula', price: 20, icon: '🪃', noSev: 1, model: 'isijula', arr: 1, base: 'spear' };
    LOOT.wp_isijula = { name: 'Isijula', price: 20, icon: '🪃', color: '#8a6236', wpn: 'isijula', desc: 'Lança leve de arremesso, de cabo longo e ponta estreita. Alcance 10, recarga 1 s, dano ×1,1; correndo, voa 2 casas a mais. Cada lança lançada fica no chão por 60 s. Leve até 2.' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.wp_isijula = 0.9; if (typeof WPN_KG !== 'undefined') WPN_KG.isijula = 0.9; if (typeof USE !== 'undefined') USE.isijula = { name: 'Isijula', cat: 'Armas', K: 400, desc: 'Isijulas que acertam: mais dano com elas.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA.wp_isijula = 2; if (typeof ARR_CHAO !== 'undefined') ARR_CHAO.isijula = 100010; if (typeof ARR_PONTA !== 'undefined') ARR_PONTA.isijula = -0.6;
    histPoe('wp_isijula', { povo: 'zulus', epoca: '1816 a 1879', regiao: RG, frase: 'Lança leve de arremesso.' }); if (typeof histBases === 'function') histBases(); }
  povoEscudos({ esc_isihlangu: { n: 38, kg: 7, tam: 'grande', nome: 'Isihlangu', preco: 120, cor: ZUL.cor.boi, desc: 'Oval e alto, de couro de boi malhado em preto e branco, com a vara de madeira atrás e a cauda no alto. Escudo grande: 140 pontos; erguido, deixa 5% mais lento. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'zulus', degrau: 'elite', epoca: '1816 a 1879', regiao: RG, frase: 'A cor do couro mostrava o regimento: os casados levavam escudos brancos; os jovens, escuros.' } } });
  povoFocos({
    foco_ossos: { como: 'wand', el: 'earth', nome: 'Ossos de adivinhação', preco: 10, ic: '🦴', cor: '#e8e0c8', desc: 'Foco de Mago (no lugar da varinha): ossinhos, conchas e sementes num saquinho de couro, que a sangoma joga para ler a sorte. +10% de dano mágico, +10 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'zulus', degrau: 'recruta', epoca: 'até hoje', regiao: RG, frase: 'Os ossos, os izinhlolo, caem no chão e a sangoma lê o recado dos ancestrais pela posição de cada um.' } },
    foco_bastaos: { como: 'wand_fine', el: 'earth', nome: 'Bastão de sangoma', preco: 28, ic: '🪄', cor: '#5a3a1e', desc: 'Foco de Mago: bastão de madeira escura com o espanador de cauda de gnu na ponta. +20% de dano mágico, +20 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'zulus', degrau: 'soldado', epoca: 'até hoje', regiao: RG, frase: 'O espanador de cauda, o ishoba, afasta o mal e acompanha a sangoma na dança que chama os ancestrais.' } },
    foco_inkanyamba: { como: 'wand_arcane', el: 'earth', nome: 'Chifre do Inkanyamba', preco: 90, ic: '🐍', cor: '#3a6a8a', desc: 'Foco de Mago: um chifre curvo, azul-escuro, que dizem ter caído da cabeça da serpente das cachoeiras. +30% de dano mágico, +35 de mana; elemento Terra (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para o chifre: o Chifre do Inkanyamba.',
      hist: { povo: 'zulus', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'O Inkanyamba é a grande serpente das cachoeiras, que traz as tempestades quando sai à procura da companheira.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_zu_faixa: 2, pc_zu_colar: 2, pc_zu_saiote: 2, pc_zu_tornoz: 3, pc_zu_bracboi: 3, pc_zu_anel: 2, pc_zu_peitoral: 2, pc_zu_saiotec: 2, pc_zu_cocars: 1, pc_zu_mantos: 1, esc_isihlangu: 1, foco_ossos: 3, foco_bastaos: 2, wp_isijula: 10 },
    smith: { wp_iklwa: 2, wp_iwisa: 2, pc_zu_cocar: 1, pc_zu_manto: 1, pc_zu_saioteg: 1, pc_zu_tornozc: 1, pc_zu_braclatao: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  /* tornozeleiras de cauda de boi: correndo, 5% mais rápido */
  if (typeof speedMul === 'function' && typeof G !== 'undefined') Nae.gancho('speedMul', 'zulus.corre', function (next) { const v = next(); try { const me = G.me; if (me && me.running && bzUsa(me, 'pes', /^pc_zu_tornoz$/)) return v * ZUL.corre; } catch (e) { } return v; }, 44053);
  /* peitoral: o fôlego volta 10% mais rápido. Manto de leopardo: +5% de vida e +5% de fôlego */
  if (typeof survFactor === 'function' && typeof S !== 'undefined') Nae.gancho('survFactor', 'zulus.peitoral', function (next, p) { const f = next(p); try { return bzUsa(p, 'tronco', /^pc_zu_peitoral$/) ? f * ZUL.folego : f; } catch (e) { return f; } }, 44054);
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'zulus.manto', function (next, p, tipo) { const v = next(p, tipo); return (tipo === 'vida' || tipo === 'folego') && bzUsa(p, 'tronco', /^pc_zu_manto/) ? v + (tipo === 'vida' ? ZUL.vida : ZUL.folegoM) : v; }, 44055);
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'zulus.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e38')) { L.shield = 'isihlangu'; L.shieldC = ZUL.cor.boi; } return L; }, 44056);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'zulus.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_zu_(colar|peitoral|manto)/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_zu_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_zu_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44057);
  /* a isijula em voo: haste longa e fina, ponta estreita e a amarra de couro */
  if (typeof G !== 'undefined' && typeof bowEvent === 'function' && typeof drawBowTop === 'function') {
    Nae.gancho('bowEvent', 'zulus.voo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'isijula') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now }; return true; } return next(m, now); }, 44058);
    Nae.gancho('drawBowTop', 'zulus.voo', function (next, ctx, now) { next(ctx, now); const L = Object.values(G.arrPed || {}).filter(a => a.ak === 'isijula'); if (!L.length) return; const ox = G.view.ox, oy = G.view.oy, P = (A, t) => { const p = iso(A.x + A.vx * t, A.y + A.vy * t); return [p.sx + ox, p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25]; }; ctx.save(); ctx.lineCap = 'round';
      for (const A of L) { const t = (now - A.t0) / 1000, [x, y] = P(A, t), [x2, y2] = P(A, t + 0.02); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y, x2 - x)); ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.fillStyle = '#c4cad4'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(11, -2.2); ctx.lineTo(9, 0); ctx.lineTo(11, 2.2); ctx.fill(); ctx.restore(); } ctx.restore(); }, 44059);
  }
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'zulus.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['iklwa', 'iwisa', 'isijula'].includes(k)) return next(L, S, trimM); const PI = Math.PI;
  if (k === 'isijula') { const B = next(Object.assign({}, L, { weapon: 'dardo' }), S, trimM); if (B && B.obj) B.obj.add(mesh(new THREE.TorusGeometry(0.017 * S, 0.006 * S, 5, 12).rotateX(PI / 2), mat('#3a2416', 'leather'), 0, 0.04 * S, 0)); return B; }
  const g = new THREE.Group(), W = { obj: g }, { fer, cil, ferroM } = formaArma(g, S), md = mat('#5a3a1e', 'wood');
  if (k === 'iwisa') { /* cabo reto e a cabeça redonda e pesada */ cil(0.014, 0.016, 0.5, md, 0, -0.1, 0, 10); { const o = mesh(sphG(0.055 * S), mat('#4a2e16', 'wood'), 0, -0.38 * S, 0); g.add(o); } for (const y of [0.05, 0.08]) g.add(mesh(new THREE.TorusGeometry(0.016 * S, 0.004 * S, 5, 12).rotateX(PI / 2), mat(ZUL.cor.latao, 'metal'), 0, y * S, 0)); return W; }
  /* iklwa: cabo curto e a lâmina larga e comprida, com a amarra de tendão no encaixe */
  cil(0.016, 0.018, 0.5, md, 0, 0.12, 0, 10); const N = 14, a = [], b = []; for (let i = 0; i <= N; i++) { const u = i / N, w = 0.04 * Math.pow(Math.sin(Math.min(1, u * 1.1 + 0.05) * PI), 0.7) + 0.001; a.push([w, -0.08 - u * 0.4]); b.unshift([-w, -0.08 - u * 0.4]); } ferroM(a.concat(b), -0.08, 0.011, fer); cil(0.02, 0.016, 0.1, fer, 0, -0.04, 0, 8); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.TorusGeometry(0.019 * S, 0.0045 * S, 5, 12).rotateX(PI / 2), mat('#c8b48a', 'leather'), 0, (0.0 + i * 0.016) * S, 0)); return W;
}, 43733);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bszu = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'isihlangu') return _bszu(L, S, accM, trimM);
  /* oval e alto, de couro malhado, com as duas fileiras de tiras cruzando o meio, a vara atrás que passa da borda e a cauda no alto */
  const g = new THREE.Group(), PI = Math.PI, C = ZUL.cor, M = (h, r = 0.85) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), a = 0.23, b = 0.5, z = (x, y) => 0.04 + 0.06 * Math.max(0, 1 - (x * x) / (a * a) - (y * y) / (b * b)); { const o = mesh(sphG(1, 28, 20), M(C.branco), 0, 0, 0.04 * S); o.scale.set(a * S, b * S, 0.06 * S); o.castShadow = true; g.add(o); }
  for (const [x, y, sx, sy, rz] of [[-0.1, 0.28, 0.09, 0.12, 0.3], [0.08, 0.12, 0.1, 0.08, -0.4], [-0.07, -0.08, 0.08, 0.11, 0.1], [0.1, -0.26, 0.08, 0.1, 0.5], [-0.12, -0.34, 0.06, 0.06, 0], [0.04, 0.38, 0.06, 0.05, 0]]) { const o = mesh(sphG(1), M(C.preto), x * S, y * S, (z(x, y) + 0.046) * S); o.scale.set(sx * S, sy * S, 0.012 * S); o.rotation.z = rz; g.add(o); }
  for (let k = 0; k < 9; k++) { const y = -0.36 + k * 0.09; for (const s of [-1, 1]) g.add(mesh(boxG(0.03 * S, 0.06 * S, 0.008 * S), M(k % 2 ? C.preto : '#a8946c'), s * 0.022 * S, y * S, (z(s * 0.022, y) + 0.05) * S, 0, 0, s * 0.3)); }
  g.add(mesh(cylG(0.012 * S, 0.012 * S, 1.22 * S, 6), M('#5a3a1e'), 0, 0.02 * S, -0.01 * S)); { const P = []; for (let i = 0; i <= 8; i++) P.push(new THREE.Vector3(Math.sin(i * 0.8) * 0.01 * S, (0.63 + i * 0.012) * S, (-0.01 - i * 0.008) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 12, 0.016 * S, 6), M('#2a201a'))); } { const o = mesh(new THREE.TorusGeometry(1, 0.03, 6, 48), M(C.boiE), 0, 0, 0.042 * S); o.scale.set(a * S, b * S, 0.2 * S); g.add(o); } return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#f0ffe0', 'gem', { emissive: '#a8d860', emissiveIntensity: 1.4 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); };
  Object.assign(FOCO_DES, {
    foco_ossos(g, S) { const y0 = -0.2, z0 = 0.05, os = mat('#e8e0c8', 'bone'), co = mat(ZUL.cor.pele, 'leather'); g.add(mesh(cylG(0.0125 * S, 0.014 * S, 0.08 * S, 9), mat('#4a2e18', 'wood'), 0, (y0 + 0.17) * S, z0 * S)); /* o saquinho aberto de cabeça para baixo e os ossos, conchas e sementes caindo */ { const s = mesh(sphG(0.04 * S), co, 0, (y0 + 0.08) * S, z0 * S); s.scale.set(1, 1.2, 1); g.add(s); } g.add(mesh(new THREE.TorusGeometry(0.02 * S, 0.004 * S, 5, 12), mat(ZUL.cor.verm, 'cloth'), 0, (y0 + 0.125) * S, z0 * S)); for (let i = 0; i < 7; i++) { const a = i * 0.9, x = Math.cos(a) * 0.04, y = y0 - 0.01 - i * 0.022, o = mesh(i % 3 === 1 ? sphG(0.011 * S) : cylG(0.006 * S, 0.008 * S, 0.035 * S, 6), i % 3 === 1 ? mat('#f0e8d8', 'bone') : os, x * S, y * S, (z0 + Math.sin(a) * 0.02) * S); o.rotation.z = a; g.add(o); } faisca(g, S, [[0.09, -0.32], [-0.09, -0.24]], z0); },
    foco_bastaos(g, S) { const z0 = 0.05, md = mat('#3a2416', 'wood'), pr = mat('#1e1a18', 'cloth'); g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.3 * S, 8), md, 0, -0.06 * S, z0 * S)); for (const y of [0.0, -0.06, -0.12]) g.add(mesh(new THREE.TorusGeometry(0.013 * S, 0.0035 * S, 5, 12).rotateX(Math.PI / 2), mat(ZUL.cor.verm, 'cloth'), 0, y * S, z0 * S)); /* o espanador de cauda caindo da ponta */ for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, l = 0.14 + (i % 3) * 0.02, P = [[0, -0.21], [Math.cos(a) * 0.02, -0.25], [Math.cos(a) * 0.04, -0.21 - l]].map(([x, y], j) => new THREE.Vector3(x * S, y * S, (z0 + Math.sin(a) * 0.02 * j) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 6, 0.004 * S, 4), pr)); } faisca(g, S, [[0.1, -0.3], [-0.1, -0.38]], z0); },
    foco_inkanyamba(g, S) { const z0 = 0.05, PI = Math.PI, az = mat('#2a5a7a', 'gem', { emissive: '#1a4a6a', emissiveIntensity: 0.6 }), lz = mat('#e8f8ff', 'gem', { emissive: '#6ac8ff', emissiveIntensity: 1.6 }); g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.1 * S, 9), mat('#3a2416', 'wood'), 0, -0.02 * S, z0 * S)); /* o chifre em espiral, que afina e curva, com escamas e um brilho de raio */ for (let i = 0; i < 26; i++) { const t = i / 25, a = t * PI * 1.4, r = 0.028 * (1 - t * 0.85), x = Math.sin(a) * 0.06 * t, y = -0.08 - t * 0.3, z = z0 + (1 - Math.cos(a)) * 0.03 * t; g.add(mesh(cylG(r * S, r * 0.95 * S, 0.016 * S, 8), i % 3 ? az : mat('#163a52', 'gem'), x * S, y * S, z * S)); } for (let k = 0; k < 2; k++) { const V = []; for (let i = 0; i <= 8; i++) V.push(new THREE.Vector3(((k ? 1 : -1) * (0.04 + i * 0.008) + Math.sin(i * 2.5) * 0.015) * S, (-0.15 - i * 0.03) * S, (z0 + 0.02) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 16, 0.0028 * S, 4), lz)); } faisca(g, S, [[0.1, -0.42], [-0.1, -0.36]], z0); } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = ZUL.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.pele), lt = t => t ? mt('aco', '#d0d6e0') : mt('ouro', C.latao), ltE = t => t ? mt('aco', '#6a7080') : mt('ouro', C.lataoE), boi = () => la(C.boi), boiE = () => la('#b0a690');
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  /* cauda de boi: tufo branco e fofo, em gotas empilhadas */
  const cauda = (p, S, x, y, z, l, m, m2) => { for (let i = 0; i < 4; i++) { const t = i / 3, r = 0.022 * (1 - t * 0.35); p(bola(r, S, 7, 5), i % 2 ? m2 : m, x * S, (y - t * l) * S, z * S, 0, 0, 0, [1, 1.4, 1]); } };
  /* caudas em volta de um osso (perna ou braço), na altura y */
  const anelCaudas = (q, S, y, r, n, l, m, m2) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; cauda(q.p, S, Math.cos(a) * r, y, Math.sin(a) * r, l, m, m2); } };

  /* ---- cabeça ---- */
  CB.pc_zu_faixa = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.152], [0.08, 0.158], [0.06, 0.154]], S, 34, 3, 0.4), co(C.leo), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; p(bola(0.0085, S, 6, 5), co(C.leoE), Math.sin(a) * 0.159 * S, (0.08 + (i % 2) * 0.008) * S, (Math.cos(a) * 0.159 * 1.06 + Z0) * S); } };
  CB.pc_zu_anel = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); /* cabelo raspado em volta e o anel preto e brilhante no alto */ p(torno([[0.04, 0.152], [0.12, 0.148], [0.17, 0.12], [0.2, 0.06], [0.205, 0]], S, 34, 4, 3), mt('liso', (L.hair && L.hair.hex) || '#1e1612', { roughness: 0.95 }), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); p(aro(0.085, 0.016, S, 30), mt('liso', '#141012', { roughness: 0.2 }), 0, 0.19 * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]); };
  CB.pc_zu_cocar = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.154], [0.08, 0.16], [0.05, 0.156]], S, 34, 3, 0.4), co(t ? '#8a92a0' : C.leo), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (const s of [-1, 1]) cauda(p, S, s * 0.16, 0.06, -0.02, 0.1, boi(), boiE()); /* penas de grou-azul em pé atrás, e a de avestruz na frente */ for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.18, x = Math.sin(a) * 0.12, z = -0.06 - Math.cos(a) * 0.06; p(tubo(S, [[x, 0.12, z], [x * 1.2, 0.3, z - 0.02], [x * 1.4, 0.46, z - 0.06]], 0.011, 10), la(t ? '#b4bac6' : C.grou)); } p(tubo(S, [[0, 0.14, 0.1], [0.02, 0.28, 0.06], [0.05, 0.36, -0.02]], 0.018, 10), la(C.branco)); };
  CB.pc_zu_cocar_t = (R, L, S, P) => CB.pc_zu_cocar(R, L, S, P, 1);
  /* sangoma: tranças com contas caindo dos lados e a bexiga de cabra presa no alto */
  CB.pc_zu_cocars = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), cab2 = mt('liso', '#5a2a1a', { roughness: 0.9 }); p(torno([[0.04, 0.156], [0.12, 0.154], [0.17, 0.124], [0.2, 0.065], [0.21, 0]], S, 34, 4, 3), cab2, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (let i = 0; i < 18; i++) { const a = PI / 2 + 0.35 + i / 17 * (PI - 0.7); for (let k = 0; k < 6; k++) p(bola(0.0095, S, 6, 5), k % 3 === 0 ? la(['#d8261c', '#ece6d8', '#2a4e8a'][i % 3]) : cab2, Math.sin(a) * 0.16 * S, (0.06 - k * 0.03) * S, (Math.cos(a) * 0.16 * 1.06 + Z0) * S); } p(bola(0.035, S, 12, 9), mt('liso', '#e8d8a8', { roughness: 0.35 }), 0.04 * S, 0.23 * S, -0.02 * S, 0, 0, 0, [1, 0.8, 0.9]); p(torno([[0.09, 0.158], [0.075, 0.162], [0.06, 0.158]], S, 34, 3, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); };

  /* ---- tronco (peito nu) ---- */
  TR.pc_zu_colar = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), rC = raioC(P, 0.03, 0.03); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, r = rC(0.48, a) + 0.01; cauda(p, S, Math.cos(a) * r, 0.47, -0.004 + Math.sin(a) * r, 0.14, boi(), boiE()); } p(torno([[0.53, 0.105], [0.5, 0.122]], S, 30, 3, 0.4), co(C.peleE), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.94]); faixa(p, P, S, 0.02, -0.02, 0.02, co(C.peleE)); };
  TR.pc_zu_peitoral = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = co(), rC = raioC(P, 0.024, 0.024); p(casca(P, S, 0.53, 0.2, 0.02, { N: 14, M: 90, u: 4, v: 3 }), m); for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, r = rC(0.2, a) + 0.002; p(tubo(S, [[Math.cos(a) * r, 0.205, -0.004 + Math.sin(a) * r], [Math.cos(a) * r * 1.03, 0.16, -0.004 + Math.sin(a) * r * 1.03]], 0.005, 3), co(C.peleE)); } for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, r = rC(0.5, a) + 0.012; cauda(p, S, Math.cos(a) * r, 0.5, -0.004 + Math.sin(a) * r, 0.1, boi(), boiE()); } for (const s of [-1, 1]) p(tubo(S, [[s * 0.09, 0.2, frente(P, 0.09, 0.2, 0.02)], [s * 0.12, 0.05, frente(P, 0.12, 0.05, 0.016)], [s * 0.13, 0.0, -0.004]], 0.006, 10), co(C.peleE)); faixa(p, P, S, 0.02, -0.02, 0.022, co(C.peleE)); };
  /* manto curto de leopardo nos ombros, com as caudas por cima */
  TR.pc_zu_manto = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), m = co(t ? '#9aa0aa' : C.leo), rC = raioC(P, 0.03, 0.03); p(casca(P, S, 0.56, 0.14, (y, a) => 0.03 + 0.02 * Math.max(0, 0.4 - y), { N: 16, M: 96, u: 4, v: 3 }), m); for (let i = 0; i < 60; i++) { const h1 = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1, h2 = Math.abs(Math.sin(i * 78.233 + 1.7) * 24634.6345) % 1, a = h1 * 2 * PI, y = 0.52 - h2 * 0.36, r = rC(y, a) + 0.03 + 0.02 * Math.max(0, 0.4 - y) + 0.002; p(bola(0.0105 + (i % 3) * 0.002, S, 6, 5), co(t ? '#3a3e48' : C.leoE), Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); } for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.066], [0.02, 0.105], [-0.06, 0.112]], S, 24, 3, 1), m); } for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, r = rC(0.5, a) + 0.04; cauda(p, S, Math.cos(a) * r, 0.5, -0.004 + Math.sin(a) * r, 0.09, boi(), boiE()); } faixa(p, P, S, 0.02, -0.02, 0.022, co(C.peleE)); };
  TR.pc_zu_manto_t = (R, L, S, P) => TR.pc_zu_manto(R, L, S, P, 1);
  TR.pc_zu_mantos = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), rC = raioC(P, 0.03, 0.09); p(casca(P, S, 0.545, -0.6, (y, a) => 0.03 + (y < -0.1 ? 0.085 * (-0.1 - y) : 0), { u: 5, v: 6, N: 40, M: 96, pernas: 1, pende: -0.12 }), la(C.verm)); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.058], [0.034, 0.098], [-0.05, 0.104], [-0.2, 0.104]], S, 26, 4, 2), la(C.verm)); } /* faixa branca e os fios de contas cruzados no peito */ for (const c of [1, -1]) { const pt = (u, v) => { const a = c * PI / 2 + c * (0.9 - u * 1.8), y = -0.6 + u * 1.12 + (v - 0.5) * 0.12, r = rC(Math.min(0.53, y), a) + 0.006; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }; grade(p, S, 18, 2, pt, la(C.branco), 1, 1); } for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const u = i / 19, x = s * (0.12 - u * 0.24), y = 0.5 - u * 0.44; p(bola(0.0105, S, 6, 5), la(['#ece6d8', '#2a4e8a', '#2e6a3a', '#d8b030'][i % 4]), x * S, y * S, frente(P, Math.abs(x), y, 0.045) * S); } faixa(p, P, S, 0.03, -0.02, 0.05, la(C.branco)); };

  /* ---- pernas: saiotes de peles e caudas (as pernas ficam à mostra) ---- */
  const tiras = (R, S, P, n, l, cor, cor2, y0 = -0.02, frente2 = 1) => { const { p } = novo(R.spine, 'pernas'), rC = raioC(P, 0.034, 0.03); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, r = rC(y0, a) + 0.004; if (!frente2 && Math.abs(Math.cos(a)) > 0.75) continue; p(tubo(S, [[Math.cos(a) * r, y0, -0.004 + Math.sin(a) * r], [Math.cos(a) * (r + 0.02), y0 - l * 0.5, -0.004 + Math.sin(a) * (r + 0.02)], [Math.cos(a) * (r + 0.03), y0 - l, -0.004 + Math.sin(a) * (r + 0.03)]], 0.014, 6), i % 2 ? cor : cor2); } faixa(p, P, S, y0 + 0.02, y0 - 0.015, 0.02, co(C.peleE)); return p; };
  PN.pc_zu_saiote = (R, L, S, P) => { tiras(R, S, P, 22, 0.24, co('#8a6a44'), co('#5a4428')); };
  PN.pc_zu_saiotec = (R, L, S, P) => { const p = tiras(R, S, P, 22, 0.26, co('#8a6a44'), co('#5a4428')), rC = raioC(P, 0.05, 0.03); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + 0.3, r = rC(-0.03, a) + 0.03; cauda(p, S, Math.cos(a) * r, -0.04, -0.004 + Math.sin(a) * r, 0.14, boi(), boiE()); } };
  PN.pc_zu_saioteg = (R, L, S, P, t) => { t = t === 1; const p = tiras(R, S, P, 30, 0.32, co(t ? '#7a8290' : '#6a5038'), co(t ? '#4a505c' : '#3a2a1c')); /* as caudas de gineta em anéis: listras claras e escuras */ const rC = raioC(P, 0.06, 0.03); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = rC(-0.06, a) + 0.03; for (let k = 0; k < 5; k++) p(bola(0.016, S, 7, 5), k % 2 ? co(t ? '#c8ccd4' : '#d8c8a8') : co(t ? '#3a3e48' : '#2a1e14'), Math.cos(a) * (r + k * 0.006) * S, (-0.05 - k * 0.045) * S, (-0.004 + Math.sin(a) * (r + k * 0.006)) * S, 0, 0, 0, [1, 1.4, 1]); } };
  PN.pc_zu_saioteg_t = (R, L, S, P) => PN.pc_zu_saioteg(R, L, S, P, 1);

  /* ---- pés e mãos: caudas de boi abaixo do joelho, no tornozelo e no antebraço ---- */
  PS.pc_zu_tornoz = (R, L, S) => { for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); anelCaudas(a, S, -0.02, 0.07, 9, 0.08, boi(), boiE()); anelCaudas(a, S, -0.32, 0.062, 8, 0.07, boi(), boiE()); } };
  PS.pc_zu_tornozc = (R, L, S, P, t) => { t = t === 1; PS.pc_zu_tornoz(R, L, S); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); for (let k = 0; k < 3; k++) for (let i = 0; i < 14; i++) { const an = (i + (k % 2) * 0.5) / 14 * 2 * PI; a.p(bola(0.0075, S, 5, 4), la(t ? '#c8ccd4' : ['#d8261c', '#2a4e8a', '#ece6d8'][k]), Math.cos(an) * 0.066 * S, (-0.2 - k * 0.018) * S, Math.sin(an) * 0.066 * S); } } };
  PS.pc_zu_tornozc_t = (R, L, S, P) => PS.pc_zu_tornozc(R, L, S, P, 1);
  MA.pc_zu_bracboi = (R, L, S) => { for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); anelCaudas(g, S, 0.18, 0.07, 8, 0.07, boi(), boiE()); g.p(aro(0.064, 0.0065, S, 18), co(C.peleE), 0, 0.17 * S, 0, PI / 2); } };
  MA.pc_zu_braclatao = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.04, 0.056], [0.1, 0.062], [0.16, 0.07], [0.2, 0.076]], S, 24, 2, 2), lt(t)); for (let k = 0; k < 7; k++) g.p(aro(0.058 + k * 0.003, 0.0055, S, 22), ltE(t), 0, (0.045 + k * 0.026) * S, 0, PI / 2); anelCaudas(g, S, 0.23, 0.074, 7, 0.06, boi(), boiE()); } };
  MA.pc_zu_braclatao_t = (R, L, S, P) => MA.pc_zu_braclatao(R, L, S, P, 1);
})();
