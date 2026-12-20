// ============================================================
//  KUSH (v1.384.0, etapa 6 do equipamento histórico, entrega 2). Resumo do dono de 20/12 (etapa 6).
//  A Núbia da 25ª dinastia, c. 750 a 650 a.C.: os reis de Kush que governaram o Egito.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Arqueiro de Ta-Seti (20%): faixa de cabeça com pena, faixas cruzadas de couro, saiote de couro, sandálias e a
//        braçadeira de arqueiro. A braçadeira: a flecha voa 1 casa mais longe.
//      Lanceiro de Napata (30%): gorro justo, corselete de couro, saiote com faixa, sandálias e braçadeiras de couro.
//        O corselete: 20% mais leve.
//      Guarda do Faraó Negro (45%): coroa-capacete do duplo ureu, cota de escamas, saiote de escamas, sandálias
//        reforçadas e braçadeiras de bronze. A cota: +10% de dano com arco. Temperadas: 55%.
//    · Clava de ébano (atordoa ×2) e arco de Kush (alcance 19; a 1ª flecha depois de 2 s parado causa +15%).
//    · Escudo de couro de boi kushita (médio). Focos de Fogo: amuleto do carneiro de Amon, cetro de Amon de Napata e a
//      Mesa do Sol. Veste do sacerdote de Amon.
//  A pele à mostra é a do próprio herói. Recruta, soldado, escudo, veste e focos: Mercador do Mar (js/mar.js), na visita
//  do Nilo e do Mar Vermelho. Elite e clava: Forja. Arco: Guilda dos Arqueiros.
// ============================================================
const KSH = { alcance: 1, arco: 1.1, parado: 2000, paradoK: 1.15, cor: { ouro: '#c09a3c', ouroE: '#7a5a1c', couro: '#6a3e1e', couroE: '#2e1a0c', verm: '#9a2a1a', branco: '#e6dfcc', brancoE: '#b4aa90', leoA: '#c89a44', leoE: '#2a1c10', ebano: '#1c1512', azul: '#2a5a8a' } };
if (typeof POVOS !== 'undefined') POVOS.kush = { n: 'Kush', ic: '🏹' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = 'c. 750 a 650 a.C.', RG = 'Núbia', al = 'Traço: a flecha voa 1 casa mais longe.', lv = 'Traço: 20% mais leve que as outras da mesma classe.', ar = 'Traço: +10% de dano com arco.';
  povoPecas({ povo: 'kush',
    p: {
      pc_ku_pena: ['cabeca', 'pano', 'Faixa de cabeça com pena', '🪶', 'recruta', ['ku1'], 0.2],
      pc_ku_faixas: ['tronco', 'couro', 'Faixas cruzadas de couro', '🎗️', 'recruta', ['ku1'], 0.2],
      pc_ku_saiote: ['pernas', 'couro', 'Saiote de couro núbio', '🩳', 'recruta', ['ku1'], 0.2],
      pc_ku_sandalias: ['pes', 'couro', 'Sandálias núbias', '🩴', 'recruta', ['ku1', 'ku2'], 0.2],
      pc_ku_bracadeira: ['maos', 'couro', 'Braçadeira de arqueiro', '🧤', 'recruta', ['ku1'], 0.2],
      pc_ku_gorro: ['cabeca', 'couro', 'Gorro justo kushita', '🧢', 'soldado', ['ku2'], 0.3],
      pc_ku_corselete: ['tronco', 'couro', 'Corselete de couro kushita', '🦺', 'soldado', ['ku2'], 0.3],
      pc_ku_saiotef: ['pernas', 'pano', 'Saiote kushita com faixa', '🩳', 'soldado', ['ku2'], 0.3],
      pc_ku_coroa: ['cabeca', 'bronze', 'Coroa-capacete do duplo ureu', '👑', 'elite', ['ku3']],
      pc_ku_cota: ['tronco', 'bronze', 'Cota de escamas kushita', '🛡️', 'elite', ['ku3']],
      pc_ku_saiotee: ['pernas', 'bronze', 'Saiote de escamas kushita', '🦿', 'elite', ['ku3']],
      pc_ku_sandaliasr: ['pes', 'couro', 'Sandálias kushitas reforçadas', '🩴', 'elite', ['ku3'], 0.45],
      pc_ku_sacerdote: ['cabeca', 'pano', 'Gorro de sacerdote de Amon', '🎩', 'ritual', []],
      pc_ku_manto: ['tronco', 'pano', 'Manto de sacerdote de Napata', '🐆', 'ritual', []] },
    conj: { ku1: 'Arqueiro de Ta-Seti', ku2: 'Lanceiro de Napata', ku3: 'Guarda do Faraó Negro' },
    temperada: ['pc_ku_coroa', 'pc_ku_cota', 'pc_ku_saiotee', 'pc_ku_sandaliasr'],
    genero: { pc_ku_coroa: 'temperada', pc_ku_cota: 'temperada', pc_ku_sandaliasr: 'temperadas' },
    tambem: { pc_bracadeiras: ['Lanceiro de Napata'], pc_bracad_bronze: ['Guarda do Faraó Negro'], pc_bracad_bronze_t: ['Guarda do Faraó Negro temperado'] },
    pesoK: { pc_ku_corselete: 0.8 },
    traco: { pc_ku_bracadeira: al, pc_ku_corselete: lv, pc_ku_cota: ar, pc_ku_cota_t: ar },
    rec: {
      pc_ku_pena: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_ku_faixas: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_ku_saiote: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_ku_sandalias: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_ku_bracadeira: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_ku_gorro: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_ku_corselete: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_ku_saiotef: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_ku_coroa: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_ku_cota: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_ku_saiotee: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_ku_sandaliasr: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_ku_sacerdote: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_ku_manto: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_ku_pena: [E, RG, 'Os egípcios desenhavam os arqueiros núbios assim: uma faixa na testa e uma pena de avestruz espetada nela.'],
      pc_ku_faixas: [E, RG, 'Duas tiras de couro cruzadas no peito, que seguravam a aljava e deixavam os braços livres para o arco.'],
      pc_ku_saiote: [E, RG, 'Saiote curto de couro cortado em rede, leve e fresco, achado em túmulos de soldados núbios.'],
      pc_ku_sandalias: [E, RG, 'Sola de couro e duas tiras: o bastante para a areia quente e as pedras do Nilo.'],
      pc_ku_bracadeira: [E, RG, 'Protege o pulso da chicotada da corda. Os arqueiros núbios usavam também um anel de pedra no polegar.'],
      pc_ku_gorro: [E, RG, 'Gorro justo de couro, colado à cabeça como o dos reis de Kush, preso por uma faixa.'],
      pc_ku_corselete: [E, RG, 'Couro grosso em tiras largas, com alças nos ombros. As peças são reconstituição: restam poucas imagens dos soldados de Kush.'],
      pc_ku_saiotef: [E, RG, 'Linho branco com uma faixa vermelha comprida caindo na frente, como nos relevos de Napata.'],
      pc_ku_coroa: [E, 'Núbia e Egito', 'Os reis de Kush governaram o Egito como a 25ª dinastia. A coroa justa levava duas cobras, uma por reino.'],
      pc_ku_cota: [E, 'Núbia e Egito', 'Escamas de bronze costuradas em couro, com o colar largo de ouro por cima, à moda egípcia.'],
      pc_ku_saiotee: [E, 'Núbia e Egito', 'O saiote da guarda: três fileiras de escamas de bronze sob um cinto dourado.'],
      pc_ku_sandaliasr: [E, RG, 'Sandálias com a canela enfaixada em couro e rebites de bronze.'],
      pc_ku_sacerdote: [E, 'Napata', 'Os sacerdotes de Amon raspavam a cabeça. O gorro branco justo a cobria nos ritos.'],
      pc_ku_manto: [E, 'Napata', 'Linho branco com uma pele de leopardo atravessada no ombro: a marca do sacerdote de Amon, aos pés do Jebel Barkal.'] } });
  povoArmas({
    clava: { w: { n: 'Clava de ébano', reach: 0.85, dmg: 1.0, spd: 0.95, arc: 0.85, price: 80, icon: '🏏', base: 'mace', stunK: 2, noSev: 1 }, kg: 1.5, cor: '#2a1e18', forja: { hardwood: 2, log: 1 },
      desc: 'Clava de madeira dura e escura, com a cabeça grossa e anéis de ouro no cabo. Atordoa duas vezes mais que as outras armas. Uma mão.',
      hist: { povo: 'kush', epoca: E, regiao: RG, frase: 'Clava de madeira dura da Núbia, mostrada nas mãos dos guerreiros de Kush.' } } });
  if (typeof ARCOS !== 'undefined') { ARCOS.kush = { n: 'Arco de Kush', alc: 19, puxa: 1000, dano: 1, parado: 1, faz: { need: { hardwood: 1, log: 1 }, nv: 3 } };
    LOOT.arco_kush = { name: 'Arco de Kush', price: 160, icon: '🏹', color: '#3a2616', kg: 0.9, arco: 'kush', q: 0, desc: 'Arco longo e simples, da altura do arqueiro. Alcance 19, puxa em 1 segundo. Mira firme: a primeira flecha depois de 2 segundos parado causa 15% a mais. Só o Arqueiro usa. Clique para pôr na mão ou guardar.' };
    histPoe('arco_kush', { povo: 'kush', epoca: 'de 2500 a.C. ao século IV', regiao: RG, frase: 'Arco longo simples, da altura do arqueiro; os núbios serviram como arqueiros por milênios.' }); }
  povoEscudos({ esc_kush: { n: 31, kg: 4, tam: 'medio', nome: 'Escudo de couro de boi kushita', preco: 80, cor: '#b89a6a', desc: 'Oval, de couro de boi esticado com o pelo malhado para fora, com a borda costurada. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'kush', degrau: 'soldado', epoca: E, regiao: RG, frase: 'Couro de boi cru esticado numa armação de madeira: leve, e duro o bastante para parar flecha.' } } });
  povoFocos({
    foco_carneiro: { como: 'wand', el: 'fire', nome: 'Amuleto do carneiro de Amon', preco: 10, ic: '🐏', cor: KSH.cor.ouro, desc: 'Foco de Mago (no lugar da varinha): cabeça de carneiro de ouro, com os chifres enrolados, num cordão. +10% de dano mágico, +10 de mana; elemento Fogo (+10 de força).',
      hist: { povo: 'kush', degrau: 'recruta', epoca: E, regiao: RG, frase: 'Em Kush, o deus Amon tinha cabeça de carneiro. Os reis usavam a cabecinha de ouro no pescoço e nas orelhas.' } },
    foco_cetroamon: { como: 'wand_fine', el: 'fire', nome: 'Cetro de Amon de Napata', preco: 28, ic: '🦯', cor: KSH.cor.ouro, desc: 'Foco de Mago: cetro curto de ouro, com a cabeça do carneiro coroada pelo disco do Sol. +20% de dano mágico, +20 de mana; elemento Fogo (+10 de força).',
      hist: { povo: 'kush', degrau: 'soldado', epoca: E, regiao: 'Napata', frase: 'No templo do Jebel Barkal, o oráculo de Amon escolhia o rei: o cetro do deus apontava o herdeiro.' } },
    foco_mesasol: { como: 'wand_arcane', el: 'fire', nome: 'Mesa do Sol', preco: 90, ic: '☀️', cor: '#f0c040', desc: 'Foco de Mago: uma mesinha de ouro com o disco do Sol aceso em cima. +30% de dano mágico, +35 de mana; elemento Fogo (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Um pé de madeira nobre com uma gema, para o disco de ouro: a Mesa do Sol.',
      hist: { povo: 'kush', degrau: 'elite', epoca: 'contado no século V a.C.', regiao: 'Núbia', frase: 'Heródoto conta que, entre os etíopes, uma mesa num prado se enchia de carne sozinha toda noite. Diziam que era a terra que a dava.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_ku_pena: 2, pc_ku_faixas: 2, pc_ku_saiote: 2, pc_ku_sandalias: 3, pc_ku_bracadeira: 2, pc_ku_gorro: 2, pc_ku_corselete: 2, pc_ku_saiotef: 2, pc_ku_sacerdote: 1, pc_ku_manto: 1, esc_kush: 2, foco_carneiro: 3, foco_cetroamon: 2 },
    smith: { wp_clava: 2, pc_ku_coroa: 1, pc_ku_cota: 1, pc_ku_saiotee: 1, pc_ku_sandaliasr: 1 }, gd_archer: { arco_kush: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  if (typeof S !== 'undefined' && typeof bowLoose === 'function') {
    /* braçadeira de arqueiro: 1 casa a mais de alcance (por dentro do arco escolhido, que já pôs o alcance dele) */
    Nae.gancho('bowLoose', 'kush.alcance', function (next, p, m) { if (!p || !bzUsa(p, 'maos', /^pc_ku_bracadeira$/)) return next(p, m); const r0 = BOW.maxRange; BOW.maxRange = r0 + KSH.alcance; try { return next(p, m); } finally { BOW.maxRange = r0; } }, 43730);
    /* cota de escamas: +10% com arco. Arco de Kush: a 1ª flecha depois de 2 s parado causa +15% */
    Nae.gancho('bowLoose', 'kush.flecha', function (next, p, m) { const id0 = _arrowId, now = now_(), arq = p && typeof flArq === 'function' && flArq(p), firme = arq && arcoDe(p).parado && now - (p._kuMv || 0) >= KSH.parado, r = next(p, m); if (arq && _arrowId > id0) { const A = (S.arrows || []).find(q => q.id === id0); if (A) { if (bzUsa(p, 'tronco', /^pc_ku_cota/)) A.arcoK = (A.arcoK || 1) * KSH.arco; if (firme) { A.arcoK = (A.arcoK || 1) * KSH.paradoK; p._kuMv = now; sfx(p.x, p.y, 'Mira firme!', '#e8d8a0', 0); } } } return r; }, 44014);
    if (typeof handleMove === 'function') Nae.gancho('handleMove', 'kush.parado', function (next, p, m) { const x = p && p.x, y = p && p.y, r = next(p, m); if (p && (Math.abs(p.x - x) > 0.01 || Math.abs(p.y - y) > 0.01)) p._kuMv = now_(); return r; }, 44015);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'kush.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e31')) { L.shield = 'kush'; L.shieldC = '#b89a6a'; } return L; }, 44016);
  /* pele à mostra: braços e pernas nus com qualquer tronco de Kush (menos o manto), e as pernas com os saiotes */
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'kush.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (!P) return R; if (/^pc_ku_(faixas|corselete|cota)/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.skin; R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_ku_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_ku_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44017);
}

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'kush.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'clava' && k !== 'kush') return next(L, S, trimM); const C = KSH.cor;
  if (k === 'kush') { /* arco longo simples, escuro, mais alto que os outros */ const B = next(Object.assign({}, L, { weapon: 'bow' }), S, trimM); if (B && B.bow && B.bow.arc) { B.bow.arc.material = mat('#3a2616', 'wood'); B.bow.half *= 1.3; for (const o of B.obj.children) if (o.geometry && (o === B.bow.arc || /Cone/.test(o.geometry.type))) { o.scale.y *= 1.3; o.position.y *= 1.3; } } return B; }
  const g = new THREE.Group(), W = { obj: g }, { cil } = formaArma(g, S), eb = mat(C.ebano, 'wood'), ou = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.ouro).convertSRGBToLinear(), metalness: 0.5, roughness: 0.45, envMapIntensity: 0.5 });
  /* cabo fino que engrossa até a cabeça em gota, com três anéis de ouro e o pomo */
  cil(0.016, 0.019, 0.2, eb, 0, 0.06, 0, 10); cil(0.03, 0.017, 0.36, eb, 0, -0.2, 0, 12); { const o = mesh(sphG(1), eb, 0, -0.43 * S, 0); o.scale.set(0.052 * S, 0.085 * S, 0.052 * S); g.add(o); } for (const y of [-0.03, -0.3, -0.36]) cil(0.0215 + (y < -0.1 ? 0.008 : 0), 0.0215 + (y < -0.1 ? 0.008 : 0), 0.012, ou, 0, y, 0, 12); { const o = mesh(sphG(0.022 * S), ou, 0, 0.165 * S, 0); g.add(o); } return W;
}, 43739);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsku = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'kush') return _bsku(L, S, accM, trimM);
  /* oval de couro de boi malhado, levemente abaulado, com a borda costurada e a alça de madeira aparecendo no meio */
  const g = new THREE.Group(), M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.85 }), a = 0.235, b = 0.33, c = M('#d8c8a4'), e = M('#5a3a22'), pt = (x, y, sx, sy, m, rz) => { const o = mesh(sphG(1), m, x * S, y * S, (0.062 + 0.04 * (1 - (x * x) / (a * a) - (y * y) / (b * b))) * S); o.scale.set(sx * S, sy * S, 0.012 * S); o.rotation.z = rz || 0; g.add(o); };
  { const o = mesh(sphG(1, 28, 18), c, 0, 0, 0.06 * S); o.scale.set(a * S, b * S, 0.05 * S); g.add(o); } { const o = mesh(new THREE.TorusGeometry(1, 0.045, 6, 44), e, 0, 0, 0.06 * S); o.scale.set(a * S, b * S, 0.22 * S); g.add(o); }
  for (const [x, y, sx, sy, rz] of [[-0.09, 0.15, 0.07, 0.1, 0.4], [0.08, 0.05, 0.085, 0.07, -0.3], [-0.06, -0.14, 0.09, 0.075, 0.2], [0.1, -0.2, 0.05, 0.06, 0], [0.04, 0.23, 0.05, 0.04, 0.6], [-0.14, -0.02, 0.04, 0.06, 0]]) pt(x, y, sx, sy, e, rz);
  for (const y of [-0.06, 0.06]) g.add(mesh(boxG(0.07 * S, 0.014 * S, 0.012 * S), M('#3a2414'), 0, y * S, 0.108 * S)); return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const carneiro = (g, S, x, y, z, k, o, pr) => { /* cabeça de carneiro: focinho, dois chifres enrolados e os olhos */ const c = mesh(sphG(1), o, x * S, y * S, z * S); c.scale.set(0.034 * k * S, 0.04 * k * S, 0.036 * k * S); g.add(c); const f = mesh(sphG(1), o, x * S, (y - 0.036 * k) * S, (z + 0.012 * k) * S); f.scale.set(0.02 * k * S, 0.03 * k * S, 0.024 * k * S); g.add(f); for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.024 * k * S, 0.0085 * k * S, 6, 16, Math.PI * 1.6), o, (x + s * 0.04 * k) * S, (y + 0.004 * k) * S, z * S); h.rotation.set(0, s * 0.5, s > 0 ? 2.2 : 0.95); g.add(h); g.add(mesh(sphG(0.0048 * k * S), pr, (x + s * 0.016 * k) * S, (y - 0.004 * k) * S, (z + 0.033 * k) * S)); } };
  Object.assign(FOCO_DES, {
    foco_carneiro(g, S) { const y0 = -0.2, z0 = 0.05, o = mat(KSH.cor.ouro, 'gold', { roughness: 0.36 }), pr = mat('#1a120c', 'cloth'), lz = mat('#fff0d0', 'gem', { emissive: '#ffb040', emissiveIntensity: 1.3 }); g.add(mesh(cylG(0.0125 * S, 0.014 * S, 0.09 * S, 9), mat('#4a2e18', 'wood'), 0, (y0 + 0.16) * S, z0 * S)); g.add(mesh(cylG(0.003 * S, 0.003 * S, 0.11 * S, 4), mat(KSH.cor.verm, 'cloth'), 0, (y0 + 0.07) * S, z0 * S)); carneiro(g, S, 0, y0, z0, 1.25, o, pr); for (const [x, y] of [[0.09, -0.3], [-0.09, -0.12]]) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); },
    foco_cetroamon(g, S) { const z0 = 0.05, o = mat(KSH.cor.ouro, 'gold', { roughness: 0.34 }), pr = mat('#1a120c', 'cloth'), sol = mat('#ffd060', 'gem', { emissive: '#ff9a20', emissiveIntensity: 1.2 }), lz = mat('#fff0d0', 'gem', { emissive: '#ffb040', emissiveIntensity: 1.3 }); g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.34 * S, 9), o, 0, -0.06 * S, z0 * S)); for (const y of [0.08, -0.02, -0.12, -0.2]) g.add(mesh(cylG(0.016 * S, 0.016 * S, 0.012 * S, 10), mat(KSH.cor.azul, 'gem'), 0, y * S, z0 * S)); carneiro(g, S, 0, -0.27, z0, 1.1, o, pr); const d = mesh(cylG(0.034 * S, 0.034 * S, 0.008 * S, 20), sol, 0, -0.345 * S, z0 * S); d.rotation.x = Math.PI / 2; g.add(d); for (const [x, y] of [[0.1, -0.2], [-0.1, -0.33], [0.07, -0.4]]) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); },
    foco_mesasol(g, S) { const y0 = -0.19, z0 = 0.05, o = mat(KSH.cor.ouro, 'gold', { roughness: 0.3 }), sol = mat('#fff0b0', 'gem', { emissive: '#ffa820', emissiveIntensity: 1.8 }), lz = mat('#fff0d0', 'gem', { emissive: '#ffb040', emissiveIntensity: 1.5 }); g.add(mesh(cylG(0.0125 * S, 0.0145 * S, 0.11 * S, 9), mat('#3a2416', 'wood'), 0, (y0 + 0.15) * S, z0 * S)); /* tampo redondo de ouro, três pés e o disco do Sol de pé em cima, com os raios */ g.add(mesh(cylG(0.1 * S, 0.1 * S, 0.014 * S, 28), o, 0, (y0 + 0.02) * S, z0 * S)); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; g.add(mesh(cylG(0.009 * S, 0.006 * S, 0.075 * S, 6), o, Math.cos(a) * 0.075 * S, (y0 + 0.062) * S, (z0 + Math.sin(a) * 0.075) * S)); } const d = mesh(cylG(0.062 * S, 0.062 * S, 0.012 * S, 28), sol, 0, (y0 - 0.075) * S, z0 * S); d.rotation.x = Math.PI / 2; g.add(d); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = mesh(coneG(0.008 * S, 0.04 * S, 4), o, Math.cos(a) * 0.088 * S, (y0 - 0.075 + Math.sin(a) * 0.088) * S, z0 * S); r.rotation.z = a - Math.PI / 2; g.add(r); } for (let i = 0; i < 6; i++) { const a = i * 1.05; g.add(mesh(sphG((0.0045 + (i % 3) * 0.0014) * S), lz, Math.cos(a) * 0.14 * S, (y0 - 0.075 + Math.sin(a) * 0.13) * S, (z0 + 0.02) * S)); } } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || !pc.pregos || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade, pregos } = pc, PI = Math.PI, C = KSH.cor;
  const ou = t => t ? mt('aco', '#c8ccd4') : mt('ouro', C.ouro), ouE = t => t ? mt('aco', '#6a7080') : mt('ouro', C.ouroE), bz = t => t ? mt('aco', '#b4bac6') : mt('bronze', '#a07a38'), la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.couro), Z0 = -0.006;
  const calota = (p, S, m, r = 0.152, yB = 0.0) => p(torno([[yB, r], [0.07, r - 0.002], [0.13, r - 0.022], [0.175, r - 0.062], [0.2, 0.035], [0.205, 0]], S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]);
  /* a cabeça sem elmo é menor que a cúpula dos elmos: as peças justas encolhem e descem um pouco */
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84, DY = -0.012 * S, DZ = 0.014 * S; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y + DY, z + DZ, ...r) }; };
  /* ---- cabeça ---- */
  CB.pc_ku_pena = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const H = cab(R, S), p = H.p; S = H.S; p(torno([[0.1, 0.153], [0.085, 0.157], [0.07, 0.154]], S, 34, 3, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (const y of [0.1, 0.07]) p(aro(0.156, 0.0035, S, 34), ou(), 0, y * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]);
    /* a pena de avestruz, espetada atrás da orelha e caindo para trás */ grade(p, S, 6, 4, (u, v) => { const w = 0.03 * Math.sin(Math.min(1, u * 1.4) * PI) + 0.004, c = (v - 0.5) * 2; return [0.135 + u * 0.03 + c * w * 0.3, 0.09 + u * 0.24 - u * u * 0.06, -0.07 - u * u * 0.12 + c * w]; }, la('#ece6d6'), 1, 1); p(tubo(S, [[0.135, 0.085, -0.07], [0.15, 0.2, -0.085], [0.165, 0.3, -0.16]], 0.0045, 10), la('#b8ae96')); };
  CB.pc_ku_gorro = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const H = cab(R, S), p = H.p; S = H.S; calota(p, S, co('#7a4a26'), 0.152, 0.045); p(torno([[0.075, 0.156], [0.058, 0.16], [0.04, 0.156]], S, 34, 3, 0.4), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); /* as duas pontas da faixa caem na nuca */ for (const s of [-1, 1]) grade(p, S, 3, 2, (u, v) => [s * (0.02 + v * 0.028 + u * 0.02), 0.05 - u * 0.2, -0.166 - u * 0.03], la(C.branco), 1, 1); };
  /* coroa-capacete: calota justa de ouro com a faixa, as duas cobras na testa e as fitas atrás */
  CB.pc_ku_coroa = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const H = cab(R, S), p = H.p, m = ou(t), e = ouE(t); S = H.S; calota(p, S, m, 0.153, 0.03); p(torno([[0.08, 0.157], [0.06, 0.162], [0.04, 0.157]], S, 34, 3, 0.4), e, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; p(bola(0.0065, S, 6, 5), m, Math.sin(a) * 0.163 * S, 0.06 * S, (Math.cos(a) * 0.163 * 1.06 + Z0) * S); }
    for (const s of [-1, 1]) { p(tubo(S, [[s * 0.022, 0.05, 0.166], [s * 0.026, 0.1, 0.178], [s * 0.022, 0.15, 0.172], [s * 0.02, 0.185, 0.19]], 0.0095, 14), m); p(bola(0.016, S, 9, 7), m, s * 0.02 * S, 0.19 * S, 0.196 * S, 0, 0, 0, [1.2, 0.8, 1]); p(bola(0.004, S, 5, 4), mt('liso', '#b02a1a', { roughness: 0.3 }), s * 0.02 * S, 0.192 * S, 0.212 * S); p(tubo(S, [[s * 0.03, 0.07, 0.163], [s * 0.07, 0.11, 0.142], [s * 0.1, 0.15, 0.1], [s * 0.1, 0.18, 0.02]], 0.006, 14), m); }
    for (const s of [-1, 1]) grade(p, S, 4, 2, (u, v) => [s * (0.025 + v * 0.03), 0.04 - u * 0.26, -0.168 - u * 0.035 - Math.sin(u * PI) * 0.01], la(t ? '#aab0bc' : C.verm), 1, 1); };
  CB.pc_ku_coroa_t = (R, L, S, P) => CB.pc_ku_coroa(R, L, S, P, 1);
  CB.pc_ku_sacerdote = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const H = cab(R, S), p = H.p; S = H.S; calota(p, S, la(C.branco), 0.151, 0.04); p(aro(0.155, 0.005, S, 34), ou(), 0, 0.045 * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]); };

  /* ---- tronco ---- */
  const tiras = (p, P, S, m, r, y0 = 0.5, y1 = 0.06) => { const rC = raioC(P, 0.014, 0.014); for (const s of [-1, 1]) { const V = []; for (let j = 0; j <= 30; j++) { const k = j / 30, a = PI / 2 + s * (0.75 - k * 2 * PI * 0.5 - 0.75 * 0), y = y0 + (y1 - y0) * k, aa = PI / 2 + s * (1.0 - k * 2.0) + (k > 0.5 ? 0 : 0), rr = rC(y, aa); V.push([Math.cos(aa) * rr, y, -0.004 + Math.sin(aa) * rr]); void a; } p(tubo(S, V, r, 44), m); const W = []; for (let j = 0; j <= 30; j++) { const k = j / 30, y = y0 + (y1 - y0) * k, aa = -PI / 2 + s * (1.0 - k * 2.0), rr = rC(y, aa); W.push([Math.cos(aa) * rr, y, -0.004 + Math.sin(aa) * rr]); } p(tubo(S, W, r, 44), m); } };
  const cinto = (p, P, S, m, o, f = 0.03) => { faixa(p, P, S, 0.03, -0.035, f, m); p(caixa(0.055, 0.05, 0.012, S), o, 0, -0.003 * S, frente(P, 0, -0.003, f + 0.008) * S); };
  TR.pc_ku_faixas = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'); tiras(p, P, S, co(C.couro), 0.0155); cinto(p, P, S, co(C.couroE), ou()); p(bola(0.022, S, 10, 8), ou(), 0, 0.285 * S, frente(P, 0, 0.285, 0.02) * S, 0, 0, 0, [1, 1, 0.4]); /* colar de contas */ p(torno([[0.535, 0.1], [0.52, 0.112], [0.505, 0.108]], S, 30, 3, 0.4), la(C.azul), 0, 0, -0.004 * S); };
  TR.pc_ku_corselete = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = co('#7a4a26'), e = co(C.couroE), rC = raioC(P, 0.022, 0.022); p(casca(P, S, 0.43, 0.0, 0.02, { N: 14, M: 90, u: 5, v: 4 }), m); /* tiras largas na horizontal, alças nos ombros e rebites de bronze */ for (const y of [0.34, 0.24, 0.14, 0.05]) { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, r = rC(y, a) + 0.002; V.push([Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]); } p(tubo(S, V, 0.0062, 60), e); }
    for (const s of [-1, 1]) { const V = [[s * 0.085, 0.42, frente(P, 0.085, 0.42, 0.024)], [s * 0.1, 0.5, 0.06], [s * 0.105, 0.545, -0.01], [s * 0.1, 0.5, -0.09], [s * 0.085, 0.42, -0.004 - (raioC(P, 0.024, 0.024)(0.42, -PI / 2))]]; p(tubo(S, V, 0.021, 20), m, 0, 0, 0, 0, 0, 0, [1, 1, 1]); } pregos(p, rC, S, bz(), [0.29, 0.19, 0.095], 14, 0.0085); cinto(p, P, S, e, ou(), 0.032); p(torno([[0.535, 0.1], [0.52, 0.112], [0.505, 0.108]], S, 30, 3, 0.4), ou(), 0, 0, -0.004 * S); };
  const cota = (R, S, P, t) => { const { p } = novo(R.spine, 'tronco'), m = co(t ? '#3a3e48' : '#4a2e1a'), b = bz(t), o = ou(t), rC = raioC(P, 0.026, 0.026), ys = []; p(casca(P, S, 0.5, 0.0, 0.02, { N: 16, M: 90, u: 5, v: 4 }), m); for (let y = 0.4; y > 0.03; y -= 0.036) ys.push(y); /* escamas: fileiras de bolinhas achatadas, desencontradas */ pregos(p, rC, S, b, ys, 22, 0.0135);
    /* colar largo de ouro com três faixas, e as mangas curtas de escamas */ p(torno([[0.56, 0.085], [0.53, 0.112], [0.49, 0.145], [0.455, 0.168]], S, 36, 4, 1), o, 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.92]); for (const [y, r, h] of [[0.525, 0.12, C.azul], [0.49, 0.149, C.verm]]) p(aro(r, 0.0065, S, 36), la(t ? '#8a92a0' : h), 0, y * S, -0.004 * S, PI / 2, 0, 0, [1, 0.92, 1]);
    for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.04, 0.06], [0.02, 0.094], [-0.04, 0.1], [-0.11, 0.098]], S, 24, 4, 1.5), m); pregos((ge, mm) => q.p(ge, mm), () => 0.101, S, b, [-0.02, -0.06, -0.095], 10, 0.012); q.p(aro(0.1, 0.006, S, 22), o, 0, -0.112 * S, 0, PI / 2); } cinto(p, P, S, o, ouE(t), 0.034); };
  TR.pc_ku_cota = (R, L, S, P) => cota(R, S, P, 0); TR.pc_ku_cota_t = (R, L, S, P) => cota(R, S, P, 1);
  /* manto branco comprido, com a pele de leopardo atravessada do ombro esquerdo à cintura */
  TR.pc_ku_manto = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.branco), rC = raioC(P, 0.03, 0.085), rL = raioC(P, 0.036, 0.09); p(casca(P, S, 0.545, -0.62, (y, a) => 0.028 + (y < -0.1 ? 0.085 * (-0.1 - y) + 0.004 * Math.sin(a * 12) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 5, v: 6, N: 44, M: 110, pernas: 1, pende: -0.12 }), m); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.058], [0.034, 0.096], [-0.05, 0.104], [-0.2, 0.106]], S, 26, 4, 2), m); q.p(aro(0.107, 0.005, S, 24), ou(), 0, -0.2 * S, 0, PI / 2); }
    for (const c of [PI / 2, -PI / 2]) { const pt = (u, v) => { const s = c > 0 ? 1 : -1, a = c + s * (0.95 - u * 1.9) + (v - 0.5) * 0.5, y = 0.5 - u * 0.5 - (v - 0.5) * 0.06, r = rL(y, a); return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }; grade(p, S, 12, 3, pt, la(C.leoA), 1, 1); for (let i = 0; i < 16; i++) { const q = pt(0.06 + (i % 8) * 0.12, 0.25 + ((i * 7) % 3) * 0.25); p(bola(0.011, S, 6, 5), la(C.leoE), q[0] * 1.012 * S, q[1] * S, q[2] * 1.012 * S, 0, 0, 0, [1, 0.8, 1]); } } void rC; cinto(p, P, S, la(C.verm), ou(), 0.04); p(torno([[0.56, 0.09], [0.53, 0.112], [0.5, 0.135]], S, 34, 3, 0.6), ou(), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.92]); };

  /* ---- pernas: saiotes curtos (a pele das pernas é a do herói) ---- */
  const saiote = (R, S, P, m, yB, k = 0.11) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.02, yB, (y, a) => 0.03 + k * (-0.02 - y), { u: 5, v: 3, N: 14, M: 90, pernas: 1, pende: -0.12 }), m); return p; };
  PN.pc_ku_saiote = (R, L, S, P) => { const p = saiote(R, S, P, co(C.couro), -0.27), rC = raioC(P, 0.034, 0.12), e = co(C.couroE); /* couro cortado em rede: losangos riscados e a franja */ for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const a0 = i / 12 * 2 * PI; p(tubo(S, Array.from({ length: 9 }, (_, j) => { const u = j / 8, y = -0.04 - u * 0.22, a = a0 + s * u * 0.7, r = rC(y, a) + 0.001; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }), 0.003, 14), e); } for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, r = rC(-0.27, a); p(tubo(S, [[Math.cos(a) * r, -0.265, -0.004 + Math.sin(a) * r], [Math.cos(a) * r * 1.02, -0.31, -0.004 + Math.sin(a) * r * 1.02]], 0.0045, 3), e); } };
  PN.pc_ku_saiotef = (R, L, S, P) => { const p = saiote(R, S, P, la(C.branco), -0.33, 0.1), v = la(C.verm), rC = raioC(P, 0.034, 0.11); { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, r = rC(-0.325, a) + 0.002; V.push([Math.cos(a) * r, -0.325, -0.004 + Math.sin(a) * r]); } p(tubo(S, V, 0.006, 60), la(C.brancoE)); } /* a faixa vermelha comprida na frente, com a ponta dourada */ grade(p, S, 6, 2, (u, v2) => { const x = (v2 - 0.5) * 0.085, y = -0.03 - u * 0.4; return [x, y, rC(Math.max(-0.33, y), PI / 2) + 0.008 - Math.max(0, -0.33 - y) * 0.2]; }, v, 1, 1); p(caixa(0.09, 0.022, 0.008, S), ou(), 0, -0.425 * S, (rC(-0.33, PI / 2) - 0.006) * S); };
  PN.pc_ku_saiotee = (R, L, S, P, t) => { t = t === 1; const p = saiote(R, S, P, co(t ? '#3a3e48' : '#4a2e1a'), -0.31, 0.1), rC = raioC(P, 0.038, 0.11); pregos(p, rC, S, bz(t), [-0.07, -0.115, -0.16, -0.205, -0.25, -0.29], 24, 0.0145); { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, r = rC(-0.31, a) + 0.002; V.push([Math.cos(a) * r, -0.31, -0.004 + Math.sin(a) * r]); } p(tubo(S, V, 0.0075, 60), ou(t)); } };
  PN.pc_ku_saiotee_t = (R, L, S, P) => PN.pc_ku_saiotee(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(caixa(0.086, 0.014, 0.18, S), e, 0, -0.008 * S, 0.045 * S); b.p(aro(0.048, 0.006, S, 14, PI * 1.1), m, 0, 0.018 * S, 0.075 * S, 0, 0, PI * 0.95); b.p(tubo(S, [[0, 0.0, 0.14], [0, 0.035, 0.08], [0, 0.05, 0.0]], 0.005, 6), m); a.p(aro(0.064, 0.0055, S, 16), m, 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_ku_sandalias = (R, L, S) => sandalia(R, S, co('#7a4a26'), co(C.couroE));
  PS.pc_ku_sandaliasr = (R, L, S, P, t) => { t = t === 1; sandalia(R, S, co(t ? '#3a3e48' : '#5a3418'), co(C.couroE)); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), m = co(t ? '#3a3e48' : '#5a3418'); a.p(torno([[-0.08, 0.086], [-0.2, 0.082], [-0.33, 0.07]], S, 22, 3, 2), m); for (const y of [-0.085, -0.33]) a.p(aro(y < -0.2 ? 0.071 : 0.087, 0.0055, S, 20), ou(t), 0, y * S, 0, PI / 2); for (let i = 0; i < 4; i++) a.p(bola(0.009, S, 6, 5), bz(t), 0, (-0.12 - i * 0.055) * S, (0.086 - i * 0.004) * S); } };
  PS.pc_ku_sandaliasr_t = (R, L, S, P) => PS.pc_ku_sandaliasr(R, L, S, P, 1);

  /* ---- mãos: a braçadeira do braço do arco e o anel do polegar da outra mão ---- */
  MA.pc_ku_bracadeira = (R, L, S) => { const g = novo(R.B.hand, 'maos'), m = co('#7a4a26'), e = co(C.couroE); g.p(torno([[0.035, 0.056], [0.1, 0.064], [0.19, 0.075]], S, 18, 3, 1.5), m); for (const y of [0.05, 0.1, 0.15]) g.p(aro(0.062 + (y - 0.05) * 0.1, 0.0045, S, 16), e, 0, y * S, 0, PI / 2); const h = novo(R.A.hand, 'maos'); h.p(aro(0.058, 0.0055, S, 16), ou(), 0, 0.045 * S, 0, PI / 2); };
})();
