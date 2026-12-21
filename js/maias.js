// ============================================================
//  MAIAS (v1.391.0, etapa 7 do equipamento histórico, entrega 1). Resumo do dono de 21/12 (etapa 7, Américas).
//  O período clássico maia, de 250 a 900, no Iucatã e na Guatemala. Abre a terceira visita do Mercador do Mar, a das
//  Américas.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Lavrador em armas (20%): faixa de cabeça, capa curta de algodão, tanga, sandálias e as braçadeiras de couro.
//        A capa: 20% mais leve.
//      Holcan (30%): toucado de holcan, colete de algodão com sal, saiote acolchoado, com as sandálias e as braçadeiras.
//        O colete: flecha e dardo causam 20% menos.
//      Nacom (45%): toucado de jaguar com penas de quetzal, couraça de algodão com pele de jaguar, saiote de jaguar,
//        sandálias altas e punhos de jade. O toucado: +5% de vida. Temperadas: 55%.
//    · Lança de sílex (estocada ×1,8, sangra ×1,25), machado de obsidiana (sangra ×1,5) e a zarabatana: tiro curto e
//      fraco, de duas mãos, com dardos; silenciosa: o primeiro dardo num monstro distraído não mostra de onde veio.
//    · Escudo maia de pele (médio). Focos de Água: concha de spondylus, espelho de pirita e o Machado de raio de Chaac.
//      Veste do ah kin.
//  Terceira visita do Mercador do Mar (Américas). Elite e armas de mão: Forja.
// ============================================================
const MAY = { colete: 0.8, vida: 0.05, cor: { branco: '#ece6d6', brancoE: '#c8bfa8', jade: '#2e8a5a', jadeE: '#17573a', jag: '#d8a23a', jagE: '#2a1c10', quetzal: '#1e9a6a', quetzalE: '#0e5a3e', verm: '#a82a1e', azul: '#3a8ab8', couro: '#8a5a32', couroE: '#4a2e16', silex: '#8a7a68', obs: '#141218' } };
if (typeof POVOS !== 'undefined') POVOS.maias = { n: 'Maias', ic: '🐆' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = '250 a 900', RG = 'Iucatã e Guatemala', le = 'Traço: 20% mais leve.', co = 'Traço: flecha e dardo causam 20% menos.', vi = 'Traço: +5% de vida.';
  povoPecas({ povo: 'maias',
    p: {
      pc_my_faixa: ['cabeca', 'pano', 'Faixa de cabeça maia', '🎗️', 'recruta', ['my1'], 0.2],
      pc_my_capa: ['tronco', 'pano', 'Capa curta de algodão', '🧥', 'recruta', ['my1'], 0.2],
      pc_my_tanga: ['pernas', 'pano', 'Tanga maia', '🩲', 'recruta', ['my1'], 0.2],
      pc_my_sandalias: ['pes', 'couro', 'Sandálias maias', '🩴', 'recruta', ['my1', 'my2'], 0.2],
      pc_my_holcan: ['cabeca', 'pano', 'Toucado de holcan', '🪶', 'soldado', ['my2'], 0.3],
      pc_my_colete: ['tronco', 'pano', 'Colete de algodão com sal', '🦺', 'soldado', ['my2'], 0.3],
      pc_my_saiote: ['pernas', 'pano', 'Saiote acolchoado maia', '🩳', 'soldado', ['my2'], 0.3],
      pc_my_jaguar: ['cabeca', 'couro', 'Toucado de jaguar com penas de quetzal', '🐆', 'elite', ['my3'], 0.45],
      pc_my_couraca: ['tronco', 'couro', 'Couraça de algodão com pele de jaguar', '🐆', 'elite', ['my3'], 0.45],
      pc_my_saiotej: ['pernas', 'couro', 'Saiote de jaguar', '🩳', 'elite', ['my3'], 0.45],
      pc_my_altas: ['pes', 'couro', 'Sandálias maias altas', '🩴', 'elite', ['my3'], 0.45],
      pc_my_punhos: ['maos', 'couro', 'Punhos de jade', '🧤', 'elite', ['my3'], 0.45],
      pc_my_ahkin: ['cabeca', 'pano', 'Toucado de ah kin', '🪶', 'ritual', []],
      pc_my_manto: ['tronco', 'pano', 'Manto de ah kin', '🥻', 'ritual', []] },
    conj: { my1: 'Lavrador em armas', my2: 'Holcan', my3: 'Nacom' },
    temperada: ['pc_my_jaguar', 'pc_my_couraca', 'pc_my_saiotej', 'pc_my_altas', 'pc_my_punhos'],
    genero: { pc_my_couraca: 'temperada', pc_my_altas: 'temperadas', pc_my_punhos: 'temperados' },
    tambem: { pc_bracadeiras: ['Lavrador em armas', 'Holcan'] },
    pesoK: { pc_my_capa: 0.8 },
    traco: { pc_my_capa: le, pc_my_colete: co, pc_my_jaguar: vi, pc_my_jaguar_t: vi },
    rec: {
      pc_my_faixa: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_my_capa: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_my_tanga: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_my_sandalias: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_my_holcan: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_my_colete: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_my_saiote: [{ pano: 3, hide: 1 }, 'artesao', 3, 'st_tailor'],
      pc_my_jaguar: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_my_couraca: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_my_saiotej: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_my_altas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_my_punhos: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_my_ahkin: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_my_manto: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_my_faixa: [E, RG, 'Uma faixa de algodão branco amarrada na testa, com o nó atrás. Nas cidades maias, os lavradores eram chamados à guerra fora da época do plantio.'],
      pc_my_capa: [E, RG, 'Capa curta de algodão tecido em casa, presa no peito. Leve, para quem trabalhava no milharal e lutava nos mesmos dias.'],
      pc_my_tanga: [E, RG, 'O ex, a tanga de algodão: uma faixa longa enrolada na cintura, com as pontas caindo na frente e atrás.'],
      pc_my_sandalias: [E, RG, 'Sola de couro de veado ou de fibra, presa por tiras entre os dedos e em volta do tornozelo.'],
      pc_my_holcan: [E, RG, '“Os bravos”: os holcan eram os guerreiros de ofício das cidades maias, com o pano enrolado na cabeça e as penas de guerra.'],
      pc_my_colete: [E, RG, 'Algodão acolchoado com sal grosso entre as camadas, que endurecia e parava flecha e dardo. Os espanhóis acabaram copiando.'],
      pc_my_saiote: [E, RG, 'Saiote curto do mesmo algodão acolchoado, que protegia as coxas sem pesar na corrida.'],
      pc_my_jaguar: [E, RG, 'A cabeça do jaguar com a boca aberta sobre a testa e as longas penas verdes do quetzal, ave sagrada. Era do nacom, o chefe de guerra, escolhido por alguns anos.'],
      pc_my_couraca: [E, RG, 'O colete acolchoado coberto com a pele do jaguar, o animal da noite e da guerra, que só os grandes podiam vestir.'],
      pc_my_saiotej: [E, RG, 'Saiote de pele de jaguar com uma faixa vermelha na frente, como os reis e os capitães das pinturas de Bonampak.'],
      pc_my_altas: [E, RG, 'Sandálias de nobre, com a proteção alta no calcanhar e tiras enfeitadas de contas.'],
      pc_my_punhos: [E, RG, 'Punhos de contas de jade, a pedra mais preciosa dos maias, mais valiosa que o ouro.'],
      pc_my_ahkin: [E, RG, 'O ah kin, “o do Sol”, era o sacerdote que guardava o calendário e marcava os dias das festas e das guerras.'],
      pc_my_manto: [E, RG, 'Manto longo de algodão branco com a barra azul, a cor da chuva e do deus Chaac.'] } });
  povoArmas({
    lancasilex: { w: { n: 'Lança de sílex', reach: 1.05, dmg: 0.95, spd: 1.0, arc: 0.6, price: 110, icon: '🔱', base: 'spear', stabR: 1.8, bleed: 1.25 }, kg: 2.2, cor: MAY.cor.silex, forja: { ore: 2, log: 2 },
      desc: 'Lança de madeira com a ponta larga de sílex lascado e um tufo de penas. A estocada alcança ×1,8 e o ferimento sangra ×1,25. Uma mão.',
      hist: { povo: 'maias', epoca: E, regiao: RG, frase: 'A arma mais vista nas pinturas maias de batalha, como as de Bonampak.' } },
    machadoobs: { w: { n: 'Machado de obsidiana', reach: 0.9, dmg: 1.05, spd: 1.1, arc: 0.9, price: 110, icon: '🪓', base: 'waraxe', bleed: 1.5 }, kg: 1.4, cor: MAY.cor.obs, forja: { ore: 2, log: 1 },
      desc: 'Cabo de madeira com lâminas de obsidiana, a pedra vulcânica preta. O corte sangra ×1,5. Uma mão.',
      hist: { povo: 'maias', epoca: E, regiao: RG, frase: 'Cabo de madeira com lâminas de pedra vulcânica.' } } });
  if (typeof ARREM !== 'undefined') {
    ARREM.zarabatana = { n: 'Zarabatana', item: 'wp_zarabatana', mun: ['dardo_zb'], reload: 1500, alc: 8, v: 22, dano: { dardo_zb: 0.4 }, anim: 'arr_sopra', solta: 380, semMun: 'A zarabatana precisa de dardos de zarabatana.', acao: 'Sopra um dardo' };
    WEAPONS.zarabatana = { n: 'Zarabatana', reach: 0.8, dmg: 0.3, spd: 0.9, arc: 0.7, two: 1, k: 'wp_zarabatana', price: 80, icon: '🎋', noSev: 1, model: 'zarabatana', arr: 1, base: 'spear' };
    LOOT.wp_zarabatana = { name: 'Zarabatana', price: 80, icon: '🎋', color: '#8a6a3a', wpn: 'zarabatana', desc: 'Tubo longo de madeira para soprar dardos. Duas mãos. Alcance 8, recarga 1,5 s, dano ×0,4. Silenciosa: o primeiro dardo num monstro distraído, de longe, não mostra de onde veio. Gasta dardos de zarabatana. Use para empunhar (ou O troca de arma).' };
    LOOT.dardo_zb = { name: 'Dardos de zarabatana', price: 0.5, icon: '🪡', color: '#c8b48a', desc: 'Espinhos finos com um tufo de algodão atrás. Munição da zarabatana; vendidos em sacos de 20.' };
    if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { wp_zarabatana: 0.8, dardo_zb: 0.005 }); if (typeof WPN_KG !== 'undefined') WPN_KG.zarabatana = 0.8; if (typeof USE !== 'undefined') USE.zarabatana = { name: 'Zarabatana', cat: 'Armas', K: 300, desc: 'Dardos que acertam: mais dano com a zarabatana.' };
    histPoe('wp_zarabatana', { povo: 'maias', epoca: E, regiao: RG, frase: 'Arma de caça maia, que atirava bolinhas de barro em pássaros.' }); histPoe('dardo_zb', { povo: 'maias', epoca: E, regiao: RG, frase: 'Espinhos de palmeira com algodão na ponta, para o sopro empurrar.' }); if (typeof histBases === 'function') histBases(); }
  povoEscudos({ esc_mayapele: { n: 39, kg: 3, tam: 'medio', nome: 'Escudo maia de pele', preco: 80, cor: MAY.cor.jag, desc: 'Escudo flexível de pele de jaguar esticada numa armação de varas, com uma franja de penas embaixo. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'maias', degrau: 'soldado', epoca: E, regiao: RG, frase: 'Os guerreiros das pinturas maias levam escudos moles de pele, que dobravam e se enrolavam para a marcha.' } } });
  povoFocos({
    foco_spondylus: { como: 'wand', el: 'water', nome: 'Concha de spondylus', preco: 10, ic: '🐚', cor: '#d8582a', desc: 'Foco de Mago (no lugar da varinha): uma concha espinhosa, vermelha e laranja, presa num cabo curto. +10% de dano mágico, +10 de mana; elemento Água (+10 de força).',
      hist: { povo: 'maias', degrau: 'recruta', epoca: E, regiao: 'litoral do Pacífico e do Caribe', frase: 'A concha vermelha do spondylus vinha de longe pelo comércio e ia para os túmulos dos reis.' } },
    foco_pirita: { como: 'wand_fine', el: 'water', nome: 'Espelho de pirita', preco: 28, ic: '🪞', cor: '#c8a848', desc: 'Foco de Mago: um disco de ardósia coberto de plaquinhas de pirita encaixadas, que brilham como água. +20% de dano mágico, +20 de mana; elemento Água (+10 de força).',
      hist: { povo: 'maias', degrau: 'soldado', epoca: E, regiao: RG, frase: 'Os espelhos de pirita eram portas para o outro mundo: os sacerdotes olhavam neles para ver o que viria.' } },
    foco_chaac: { como: 'wand_arcane', el: 'water', nome: 'Machado de raio de Chaac', preco: 90, ic: '⚡', cor: '#3a8ab8', desc: 'Foco de Mago: um machado de pedra verde com um raio preso no fio. +30% de dano mágico, +35 de mana; elemento Água (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para a pedra do raio: o Machado de raio de Chaac.',
      hist: { povo: 'maias', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'O deus da chuva batia nas nuvens com seu machado para fazer chover.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_my_faixa: 2, pc_my_capa: 2, pc_my_tanga: 2, pc_my_sandalias: 3, pc_my_holcan: 2, pc_my_colete: 2, pc_my_saiote: 2, pc_my_ahkin: 1, pc_my_manto: 1, esc_mayapele: 1, foco_spondylus: 3, foco_pirita: 2, wp_zarabatana: 2, dardo_zb: 80 },
    smith: { wp_lancasilex: 2, wp_machadoobs: 2, pc_my_jaguar: 1, pc_my_couraca: 1, pc_my_saiotej: 1, pc_my_altas: 1, pc_my_punhos: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  if (typeof S !== 'undefined') {
    /* colete de algodão com sal: flecha e dardo causam 20% menos (o dardo de atlatl não conta) */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'maias.colete', function (next, A, p, q, k, ...r) { const ok = k === 'p' && A && !A.tk && (!A.arr || (ARREM[A.arr] && ARREM[A.arr].dardo)) && bzUsa(q, 'tronco', /^pc_my_colete$/); if (!ok) return next(A, p, q, k, ...r); const v = S._myC; S._myC = q; try { return next(A, p, q, k, ...r); } finally { S._myC = v; } }, 44060);
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'maias.colete', function (next, p, dmg, ...r) { return next(p, p && S._myC === p ? dmg * MAY.colete : dmg, ...r); }, 44061);
    /* zarabatana: o primeiro dardo num monstro distraído, de fora da distância em que ele percebe alguém, não mostra de onde veio; o segundo em 10 s, sim */
    if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'maias.zarabatana', function (next, A, p, q, k, ...r) { if (!A || A.arr !== 'zarabatana' || k === 'p' || k === 'n' || !q || !p) return next(A, p, q, k, ...r); const a0 = q.aggro, t0 = q._zbT || 0, now = now_(); const res = next(A, p, q, k, ...r);
      try { if (!a0 && S.monsters[q.id] && q.hp > 0 && now - t0 > 10000 && dist(p.x, p.y, q.x, q.y) > Math.max(2, (MON[q.type] || {}).aggro || 0)) { q.aggro = null; q._zbT = now; } } catch (e) { } return res; }, 44065);
  }
  /* toucado de jaguar: +5% de vida */
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'maias.toucado', function (next, p, tipo) { const v = next(p, tipo); return tipo === 'vida' && bzUsa(p, 'cabeca', /^pc_my_jaguar/) ? v + MAY.vida : v; }, 44062);
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'maias.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e39')) { L.shield = 'mayapele'; L.shieldC = MAY.cor.jag; } return L; }, 44063);
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'maias.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_my_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_my_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_my_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44064);
  /* o dardo da zarabatana em voo: espinho fino com o tufo de algodão */
  if (typeof G !== 'undefined' && typeof bowEvent === 'function' && typeof drawBowTop === 'function') {
    Nae.gancho('bowEvent', 'maias.voo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'zarabatana') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now }; return true; } return next(m, now); }, 44066);
    Nae.gancho('drawBowTop', 'maias.voo', function (next, ctx, now) { next(ctx, now); const L = Object.values(G.arrPed || {}).filter(a => a.ak === 'zarabatana'); if (!L.length) return; const ox = G.view.ox, oy = G.view.oy, P = (A, t) => { const p = iso(A.x + A.vx * t, A.y + A.vy * t); return [p.sx + ox, p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25]; }; ctx.save(); ctx.lineCap = 'round';
      for (const A of L) { const t = (now - A.t0) / 1000, [x, y] = P(A, t), [x2, y2] = P(A, t + 0.02); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y, x2 - x)); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(4, 0); ctx.stroke(); ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(-3.6, 0, 1.4, 1.1, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.restore(); }, 44067);
  }
}
/* pose da zarabatana: o tubo na boca, as duas mãos à frente, e o sopro */
if (typeof ACTS !== 'undefined') Object.assign(ACTS, {
  arr_sopra: [[0, {}], [0.3, { aA: [1.95, -0.05, 1.05], aB: [2.05, -0.4, 0.62], wp: 1.62, tw: 0.1, ht: -0.05 }], [0.78, { aA: [1.95, -0.05, 1.05], aB: [2.05, -0.4, 0.62], wp: 1.62, tw: 0.1, ht: -0.05, tl: -0.06 }], [0.88, { aA: [1.95, -0.05, 1.05], aB: [2.05, -0.4, 0.62], wp: 1.62, tw: 0.1, ht: -0.05, tl: 0.04 }], [1, {}]] });

/* ---------------- ARMAS, ESCUDO E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'maias.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['lancasilex', 'machadoobs', 'zarabatana'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = MAY.cor;
  const g = new THREE.Group(), W = { obj: g }, { cil, fio } = formaArma(g, S), md = mat('#6e4a2a', 'wood'), pena = h => mat(h, 'cloth'), pedra = (h, r) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, metalness: 0.05, side: THREE.DoubleSide });
  if (k === 'zarabatana') { /* tubo comprido de madeira, com o bocal de osso e as amarras */ cil(0.019, 0.019, 1.4, mat('#8a6a3a', 'wood'), 0, -0.52, 0, 10); cil(0.024, 0.022, 0.06, mat('#e8e0c8', 'bone'), 0, 0.2, 0, 10); for (const y of [-0.05, -0.45, -0.85, -1.18]) cil(0.022, 0.022, 0.025, mat('#4a2e16', 'leather'), 0, y, 0, 10); cil(0.0075, 0.0075, 0.02, mat('#0c0a08', 'cloth'), 0, -1.222, 0, 8); return W; }
  if (k === 'lancasilex') { /* haste, a ponta larga de sílex lascado, a amarra e o tufo de penas */ cil(0.016, 0.018, 1.25, md, 0, 0.1, 0, 10); const bl = fio([[0.012, -0.5], [0.05, -0.56], [0.054, -0.62], [0.04, -0.7], [0.018, -0.77], [0.001, -0.81]], 0.012, pedra(C.silex, 0.55)); g.add(bl); for (let i = 0; i < 4; i++) cil(0.02, 0.02, 0.014, mat('#c8b48a', 'leather'), 0, -0.47 + i * 0.016, 0, 10);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, o = mesh(boxG(0.016 * S, 0.1 * S, 0.004 * S), pena(i % 2 ? C.quetzal : C.verm), Math.cos(a) * 0.022 * S, -0.39 * S, Math.sin(a) * 0.022 * S); o.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(o); } return W; }
  /* machado de obsidiana: cabo de madeira com a cabeça grossa e três lâminas pretas encaixadas, viradas para a frente */
  cil(0.018, 0.02, 0.62, md, 0, -0.05, 0, 10); cil(0.03, 0.028, 0.16, mat('#5a3a1e', 'wood'), 0, -0.4, 0, 10); const ob = pedra(C.obs, 0.12); for (const [y, l] of [[-0.34, 0.13], [-0.4, 0.17], [-0.46, 0.13]]) { const sh = new THREE.Shape(); sh.moveTo(0, -0.026); sh.lineTo(l, -0.016); sh.lineTo(l + 0.03, 0); sh.lineTo(l, 0.016); sh.lineTo(0, 0.026); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); ge.translate(0, 0, -0.004); ge.scale(S, S, S); const o = new THREE.Mesh(ge, ob); o.position.set(0, y * S, -0.02 * S); o.rotation.y = PI / 2; o.castShadow = true; g.add(o); }
  for (const y of [-0.31, -0.49]) cil(0.032, 0.032, 0.012, mat('#c8b48a', 'leather'), 0, y, 0, 10); return W;
}, 43732);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsmy = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'mayapele') return _bsmy(L, S, accM, trimM);
  /* escudo mole: a pele de jaguar esticada em curva numa armação de varas, com a franja de penas embaixo */
  const g = new THREE.Group(), PI = Math.PI, C = MAY.cor, M = (h, r = 0.85) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: r, side: THREE.DoubleSide }), N = 9, w = 0.42, h = 0.62, R0 = 0.5, z0 = 0.05, ang = w / R0;
  for (let i = 0; i < N; i++) { const a = -ang / 2 + (i + 0.5) / N * ang, o = mesh(boxG((w / N + 0.004) * S, h * S, 0.012 * S), M(C.jag), Math.sin(a) * R0 * S, 0.04 * S, (z0 + Math.cos(a) * R0 - R0) * S); o.rotation.y = a; o.castShadow = true; g.add(o); }
  for (let i = 0; i < 26; i++) { const h1 = Math.abs(Math.sin(i * 12.9898 + 2.3) * 43758.5453) % 1, h2 = Math.abs(Math.sin(i * 78.233 + 0.7) * 24634.6345) % 1, a = (h1 - 0.5) * ang * 0.9, y = (h2 - 0.5) * h * 0.92 + 0.04, o = mesh(sphG(1, 8, 6), M(C.jagE), Math.sin(a) * (R0 + 0.008) * S, y * S, (z0 + Math.cos(a) * (R0 + 0.008) - R0) * S); o.scale.set((0.016 + (i % 3) * 0.004) * S, (0.013 + (i % 2) * 0.004) * S, 0.004 * S); o.rotation.y = a; g.add(o); }
  for (const y of [0.04 + h / 2, 0.04 - h / 2]) { const o = mesh(new THREE.TorusGeometry(R0 * S, 0.01 * S, 6, 24, ang), M('#5a3a1e'), 0, y * S, (z0 - R0) * S); o.rotation.set(PI / 2, 0, PI / 2 - ang / 2); g.add(o); }
  for (let i = 0; i < 8; i++) { const a = -ang / 2 + (i + 0.5) / 8 * ang, o = mesh(boxG(0.045 * S, 0.17 * S, 0.006 * S), M(i % 2 ? C.quetzal : C.verm), Math.sin(a) * (R0 + 0.004) * S, (0.04 - h / 2 - 0.08) * S, (z0 + Math.cos(a) * (R0 + 0.004) - R0) * S); o.rotation.set(0.12, a, 0); g.add(o); }
  g.add(mesh(cylG(0.01 * S, 0.01 * S, 0.66 * S, 6), M('#5a3a1e'), 0, 0.04 * S, -0.01 * S)); return g; }; }
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#e8f8ff', 'gem', { emissive: '#5ab8f0', emissiveIntensity: 1.4 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); };
  Object.assign(FOCO_DES, {
    foco_spondylus(g, S) { const z0 = 0.05, PI = Math.PI, v = mat('#d8582a', 'gem'), e = mat('#f0a868', 'bone'); g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); /* a concha espinhosa, vermelha por fora e clara na boca */ { const s = mesh(sphG(0.05 * S, 14, 10), v, 0, -0.13 * S, z0 * S); s.scale.set(1, 1.15, 0.6); g.add(s); } { const s = mesh(sphG(0.034 * S, 12, 8), e, 0, -0.14 * S, (z0 + 0.024) * S); s.scale.set(1, 1.1, 0.3); g.add(s); } for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, o = mesh(coneG(0.006 * S, 0.035 * S, 5), v, Math.cos(a) * 0.05 * S, (-0.13 + Math.sin(a) * 0.058) * S, z0 * S); o.rotation.z = a - PI / 2; g.add(o); } faisca(g, S, [[0.09, -0.22], [-0.08, -0.16]], z0); },
    foco_pirita(g, S) { const z0 = 0.05, PI = Math.PI; g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.12 * S, 9), mat('#4a2e18', 'wood'), 0, -0.01 * S, z0 * S)); /* disco de ardósia e as plaquinhas de pirita encaixadas */ { const o = mesh(cylG(0.075 * S, 0.075 * S, 0.012 * S, 24), mat('#3a3a40', 'stone'), 0, -0.15 * S, z0 * S); o.rotation.x = PI / 2; g.add(o); } const pi = mat('#d8b850', 'gold'); for (let r = 0; r < 3; r++) { const n = r ? r * 6 : 1; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + r * 0.3, o = mesh(cylG(0.012 * S, 0.012 * S, 0.006 * S, 6), pi, Math.cos(a) * r * 0.024 * S, (-0.15 + Math.sin(a) * r * 0.024) * S, (z0 + 0.008) * S); o.rotation.x = PI / 2; g.add(o); } } g.add(mesh(new THREE.TorusGeometry(0.075 * S, 0.006 * S, 6, 28), mat('#8a6a3a', 'wood'), 0, -0.15 * S, z0 * S)); faisca(g, S, [[0.1, -0.24], [-0.1, -0.08]], z0); },
    foco_chaac(g, S) { const z0 = 0.05, PI = Math.PI, ve = mat('#3a7a6a', 'gem', { emissive: '#1a4a5a', emissiveIntensity: 0.5 }), lz = mat('#f0fbff', 'gem', { emissive: '#7ad0ff', emissiveIntensity: 1.8 }); g.add(mesh(cylG(0.013 * S, 0.015 * S, 0.3 * S, 9), mat('#4a2e18', 'wood'), 0, -0.07 * S, z0 * S)); /* a cabeça de pedra verde, atravessada no cabo, e o raio saindo do fio */ { const o = mesh(boxG(0.17 * S, 0.06 * S, 0.035 * S), ve, -0.04 * S, -0.2 * S, z0 * S); g.add(o); const c = mesh(coneG(0.03 * S, 0.06 * S, 4), ve, -0.15 * S, -0.2 * S, z0 * S); c.rotation.z = PI / 2; g.add(c); }
      const V = []; for (let i = 0; i <= 7; i++) V.push(new THREE.Vector3((-0.17 - i * 0.02) * S, (-0.2 - (i % 2 ? 0.03 : -0.02) - i * 0.022) * S, (z0 + 0.01) * S)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, false, 'catmullrom', 0), 24, 0.0045 * S, 5), lz)); faisca(g, S, [[0.08, -0.3], [-0.2, -0.38]], z0); } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = MAY.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h || C.couro), jd = t => t ? mt('aco', '#c8ccd4') : mt('liso', C.jade, { roughness: 0.32 }), jdE = t => t ? mt('aco', '#6a7080') : mt('liso', C.jadeE, { roughness: 0.4 });
  const jag = t => co(t ? '#9aa0aa' : C.jag), jagE = t => co(t ? '#3a3e48' : C.jagE);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  /* manchas de jaguar espalhadas (sem fileira): posição por sorteio fixo */
  const sorte = (i, a, b) => Math.abs(Math.sin(i * a + b) * 43758.5453) % 1;
  /* pena larga e chata (em bloco, que aparece pequena): ao longo de uma curva, com largura w */
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);

  /* ---- cabeça ---- */
  CB.pc_my_faixa = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.153], [0.08, 0.159], [0.06, 0.155]], S, 34, 3, 0.4), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); /* o nó atrás com as duas pontas, e a conta de jade na testa */ p(bola(0.02, S, 8, 6), la(C.branco), 0, 0.08 * S, (-0.17 + Z0) * S); for (const s of [-1, 1]) grade(p, S, 3, 2, (u, v) => [s * (0.008 + v * 0.022 + u * 0.01), 0.075 - u * 0.08, -0.175 - u * 0.02], la(C.branco), 1, 1); p(bola(0.014, S, 8, 6), jd(), 0, 0.082 * S, (0.166 + Z0) * S, 0, 0, 0, [1, 1, 0.6]); };
  CB.pc_my_holcan = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); /* pano enrolado em volta da cabeça, com a faixa vermelha e as três penas de guerra em pé atrás */ p(torno([[0.05, 0.158], [0.09, 0.168], [0.13, 0.162], [0.16, 0.14], [0.18, 0.09], [0.19, 0]], S, 34, 4, 2), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); p(torno([[0.075, 0.168], [0.095, 0.17], [0.115, 0.166]], S, 34, 3, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.035; penaL(p, S, [x, 0.15, -0.12], [x * 1.4, 0.3, -0.15], [x * 2, 0.42, -0.2], 0.026, la(i === 1 ? C.verm : C.quetzal)); } p(bola(0.016, S, 8, 6), jd(), 0, 0.095 * S, (0.172 + Z0) * S, 0, 0, 0, [1, 1, 0.6]); };
  /* toucado de jaguar: a cabeça do bicho com a boca aberta na testa, as orelhas, e as penas longas do quetzal caindo para trás */
  CB.pc_my_jaguar = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0), m = jag(t), e = jagE(t); const PF = [[0.05, 0.158], [0.09, 0.158], [0.13, 0.144], [0.17, 0.112], [0.2, 0.06], [0.212, 0]], rr = y => { for (let j = 1; j < PF.length; j++) if (y <= PF[j][0]) { const [a0, b0] = PF[j - 1], [a1, b1] = PF[j]; return b0 + (b1 - b0) * (y - a0) / (a1 - a0); } return 0; }; p(torno(PF, S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.08]);
    for (let i = 0; i < 26; i++) { const a = sorte(i, 12.9898, 4.1) * 2 * PI, y = 0.07 + sorte(i, 78.233, 1.7) * 0.11, q = rr(y) + 0.002; if (Math.cos(a) > 0.8 && y < 0.13) continue; p(bola(0.011 + (i % 3) * 0.002, S, 6, 5), e, Math.sin(a) * q * S, y * S, (Math.cos(a) * q * 1.08 + Z0) * S, 0, a, 0, [1, 0.8, 0.35]); }
    /* focinho e a mandíbula de cima, com os dentes, por cima da testa */ p(bola(0.06, S, 12, 8), m, 0, 0.17 * S, (0.14 + Z0) * S, 0, 0, 0, [1.2, 0.7, 1]); p(bola(0.022, S, 8, 6), mt('liso', '#2a1a14', { roughness: 0.5 }), 0, 0.185 * S, (0.21 + Z0) * S, 0, 0, 0, [1.2, 0.8, 0.7]); for (const s of [-1, 1]) { p(new THREE.ConeGeometry(0.008 * S, 0.03 * S, 5), mt('liso', '#ece6d6', { roughness: 0.4 }), s * 0.04 * S, 0.128 * S, (0.19 + Z0) * S, PI); p(bola(0.03, S, 8, 6), m, s * 0.1 * S, 0.21 * S, (0.02 + Z0) * S, 0, 0, 0, [1, 1, 0.5]); p(bola(0.012, S, 6, 5), e, s * 0.1 * S, 0.215 * S, (0.034 + Z0) * S); }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.03, l = 0.5 - Math.abs(i - 2) * 0.06; penaL(p, S, [x, 0.2, -0.04], [x * 1.6, 0.48, -0.12], [x * 2.6, 0.2 + l * 0.6, -0.2 - l * 0.6], 0.03, la(t ? (i % 2 ? '#b4bac6' : '#8a92a0') : (i % 2 ? C.quetzal : C.quetzalE))); } p(bola(0.018, S, 8, 6), jd(t), 0, 0.075 * S, (0.172 + Z0) * S, 0, 0, 0, [1, 1, 0.6]); };
  CB.pc_my_jaguar_t = (R, L, S, P) => CB.pc_my_jaguar(R, L, S, P, 1);
  /* ah kin: toucado alto de pano branco, com a faixa azul e o leque de penas na frente */
  CB.pc_my_ahkin = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.04, 0.157], [0.1, 0.162], [0.18, 0.15], [0.28, 0.136], [0.3, 0.1], [0.305, 0]], S, 34, 5, 2), la(C.branco), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); p(torno([[0.09, 0.165], [0.12, 0.166], [0.15, 0.158]], S, 34, 3, 0.4), la(C.azul), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]);
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32; penaL(p, S, [Math.sin(a) * 0.04, 0.26, 0.12], [Math.sin(a) * 0.12, 0.38, 0.13], [Math.sin(a) * 0.2, 0.46, 0.08], 0.028, la(i % 2 ? C.azul : C.quetzal)); } p(bola(0.024, S, 8, 6), jd(), 0, 0.125 * S, (0.172 + Z0) * S, 0, 0, 0, [1, 1, 0.6]); };

  /* ---- tronco (peito nu por baixo) ---- */
  const borda = (p, S, rC, y, m, r = 0.006) => { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, q = rC(y, a) + 0.003; V.push([Math.cos(a) * q, y, -0.004 + Math.sin(a) * q]); } p(tubo(S, V, r, 60), m); };
  TR.pc_my_capa = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.branco), rC = raioC(P, 0.03, 0.03); p(casca(P, S, 0.54, 0.3, (y, a) => 0.03 + 0.01 * Math.max(0, 0.42 - y), { N: 16, M: 96, u: 4, v: 3 }), m); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.066], [0.02, 0.105], [-0.07, 0.112]], S, 24, 3, 1), m); } borda(p, S, raioC(P, 0.042, 0.042), 0.3, la(C.verm)); /* o nó no peito */ p(bola(0.022, S, 8, 6), m, 0, 0.47 * S, frente(P, 0, 0.47, 0.04) * S); void rC; };
  const acolch = (p, P, S, m, e, y0, y1) => { p(casca(P, S, y0, y1, 0.034, { N: 16, M: 90, u: 5, v: 4 }), m); const rC = raioC(P, 0.036, 0.036); for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; p(tubo(S, Array.from({ length: 7 }, (_, j) => { const y = y0 - 0.03 - j / 6 * (y0 - y1 - 0.05), r = rC(y, a) + 0.001; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }), 0.0035, 10), e); } return rC; };
  TR.pc_my_colete = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la('#e2d8bc'), e = la(C.brancoE); const rC = acolch(p, P, S, m, e, 0.52, -0.02); for (const y of [0.36, 0.2]) borda(p, S, rC, y, e, 0.004); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.04, 0.07], [0.02, 0.108], [-0.06, 0.116]], S, 24, 3, 1), m); } faixa(p, P, S, 0.02, -0.03, 0.04, la(C.verm)); };
  TR.pc_my_couraca = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'tronco'), m = jag(t), e = jagE(t); const rC = acolch(p, P, S, m, co(t ? '#6a7080' : '#b07a2a'), 0.53, -0.02);
    for (let i = 0; i < 50; i++) { const a = sorte(i, 12.9898, 4.1) * 2 * PI, y = 0.48 - sorte(i, 78.233, 1.7) * 0.44, r = rC(y, a) + 0.003; p(bola(0.011 + (i % 3) * 0.002, S, 6, 5), e, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); }
    for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.04, 0.072], [0.02, 0.11], [-0.07, 0.118]], S, 24, 3, 1), m); } faixa(p, P, S, 0.02, -0.03, 0.044, la(t ? '#6a7080' : C.verm)); /* o peitoral de jade no meio do peito */ p(bola(0.03, S, 10, 8), jd(t), 0, 0.36 * S, frente(P, 0, 0.36, 0.05) * S, 0, 0, 0, [1, 1.2, 0.45]); p(torno([[0.53, 0.105], [0.51, 0.118]], S, 30, 3, 0.4), jd(t), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.94]); };
  TR.pc_my_couraca_t = (R, L, S, P) => TR.pc_my_couraca(R, L, S, P, 1);
  TR.pc_my_manto = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = la(C.branco); p(casca(P, S, 0.545, -0.6, (y, a) => 0.03 + (y < -0.1 ? 0.085 * (-0.1 - y) : 0), { u: 5, v: 6, N: 40, M: 96, pernas: 1, pende: -0.12 }), m); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.05, 0.058], [0.034, 0.098], [-0.05, 0.104], [-0.2, 0.104]], S, 26, 4, 2), m); q.p(aro(0.106, 0.008, S, 24), la(C.azul), 0, -0.19 * S, 0, PI / 2); }
    p(torno([[0.56, 0.09], [0.53, 0.118], [0.5, 0.14]], S, 34, 3, 0.6), jd(), 0, 0, -0.004 * S, 0, 0, 0, [1, 1, 0.92]); faixa(p, P, S, 0.03, -0.02, 0.05, la(C.azul)); };

  /* ---- pernas (as pernas ficam à mostra) ---- */
  const saiote = (R, S, P, m, yB, k = 0.11) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.02, yB, (y, a) => 0.03 + k * (-0.02 - y), { u: 5, v: 3, N: 14, M: 90, pernas: 1, pende: -0.12 }), m); return p; };
  /* tanga: a faixa na cintura e as duas abas caindo na frente e atrás */
  PN.pc_my_tanga = (R, L, S, P) => { const { p } = novo(R.spine, 'pernas'), m = la(C.branco), rC = raioC(P, 0.03, 0.03); faixa(p, P, S, 0.01, -0.04, 0.025, m); for (const c of [PI / 2, -PI / 2]) { grade(p, S, 6, 2, (u, v) => { const x = (v - 0.5) * 0.11 * (1 - u * 0.2), y = -0.03 - u * 0.3, r = rC(Math.max(-0.12, y), c) + 0.01 + Math.max(0, -0.12 - y) * 0.15; return [x, y, -0.004 + Math.sin(c) * r]; }, m, 1, 1); grade(p, S, 1, 2, (u, v) => { const x = (v - 0.5) * 0.09, y = -0.3 - u * 0.03, r = rC(-0.12, c) + 0.01 + 0.18 * 0.15 + 0.002; return [x, y, -0.004 + Math.sin(c) * r]; }, la(C.verm), 1, 1); } };
  PN.pc_my_saiote = (R, L, S, P) => { const p = saiote(R, S, P, la('#e2d8bc'), -0.24), rC = raioC(P, 0.034, 0.11); for (const y of [-0.08, -0.15]) borda(p, S, rC, y, la(C.brancoE), 0.004); borda(p, S, rC, -0.235, la(C.verm), 0.007); faixa(p, P, S, 0.01, -0.04, 0.03, la(C.verm)); };
  PN.pc_my_saiotej = (R, L, S, P, t) => { t = t === 1; const p = saiote(R, S, P, jag(t), -0.29, 0.1), rC = raioC(P, 0.034, 0.1), e = jagE(t); for (let i = 0; i < 30; i++) { const a = sorte(i, 12.9898, 9.3) * 2 * PI, y = -0.05 - sorte(i, 78.233, 3.1) * 0.22, r = rC(y, a) + 0.002; p(bola(0.011 + (i % 3) * 0.002, S, 6, 5), e, Math.cos(a) * r * S, y * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0, [1, 0.8, 0.35]); }
    /* a faixa vermelha na frente, com a ponta de jade */ grade(p, S, 6, 2, (u, v) => { const x = (v - 0.5) * 0.08, y = -0.03 - u * 0.36; return [x, y, rC(Math.max(-0.29, y), PI / 2) + 0.008 - Math.max(0, -0.29 - y) * 0.2]; }, la(t ? '#6a7080' : C.verm), 1, 1); p(bola(0.016, S, 8, 6), jd(t), 0, -0.4 * S, (rC(-0.29, PI / 2) - 0.012) * S, 0, 0, 0, [1, 1.2, 0.6]); faixa(p, P, S, 0.01, -0.04, 0.03, la(t ? '#6a7080' : C.verm)); };
  PN.pc_my_saiotej_t = (R, L, S, P) => PN.pc_my_saiotej(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(caixa(0.086, 0.014, 0.18, S), e, 0, -0.008 * S, 0.045 * S); b.p(aro(0.048, 0.006, S, 14, PI * 1.1), m, 0, 0.018 * S, 0.075 * S, 0, 0, PI * 0.95); b.p(tubo(S, [[0, 0.0, 0.14], [0, 0.035, 0.08], [0, 0.05, 0.0]], 0.005, 6), m); a.p(aro(0.064, 0.0055, S, 16), m, 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_my_sandalias = (R, L, S) => sandalia(R, S, co(C.couro), co(C.couroE));
  PS.pc_my_altas = (R, L, S, P, t) => { t = t === 1; const m = co(t ? '#3a3e48' : '#6a4224'); sandalia(R, S, m, co(C.couroE)); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); /* a proteção alta atrás do calcanhar e a tornozeleira de contas */ b.p(caixa(0.08, 0.09, 0.014, S), m, 0, 0.04 * S, -0.045 * S); a.p(torno([[-0.33, 0.07], [-0.38, 0.066]], S, 22, 2, 1), m); for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const an = (i + k * 0.5) / 14 * 2 * PI; a.p(bola(0.0085, S, 6, 5), k ? jd(t) : la(t ? '#c8ccd4' : C.verm), Math.cos(an) * 0.072 * S, (-0.335 - k * 0.022) * S, Math.sin(an) * 0.072 * S); } } };
  PS.pc_my_altas_t = (R, L, S, P) => PS.pc_my_altas(R, L, S, P, 1);

  /* ---- mãos: punhos de contas de jade ---- */
  MA.pc_my_punhos = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.058], [0.12, 0.066]], S, 20, 2, 1), co(t ? '#3a3e48' : C.couroE)); for (let k = 0; k < 5; k++) for (let i = 0; i < 12; i++) { const an = (i + (k % 2) * 0.5) / 12 * 2 * PI; g.p(bola(0.0095, S, 6, 5), k % 2 ? jdE(t) : jd(t), Math.cos(an) * (0.064 + k * 0.0015) * S, (0.04 + k * 0.02) * S, Math.sin(an) * (0.064 + k * 0.0015) * S); } } };
  MA.pc_my_punhos_t = (R, L, S, P) => MA.pc_my_punhos(R, L, S, P, 1);
})();
