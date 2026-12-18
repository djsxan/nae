// ============================================================
//  CELTAS (v1.364.0, entrega 5 do equipamento histórico, última da etapa da Antiguidade). Resumo do dono de 18/12.
//    · Três conjuntos (sem bônus de conjunto; o traço vem da peça do tronco):
//      Guerreiro gaulês (20%): sem elmo, cabelo espetado com cal; túnica xadrez, bracas, sapatos e braçadeiras de couro. A túnica dá +10% de fôlego.
//      Nobre da Gália (30%): elmo de Coolus e cota de malha celta, com as mesmas bracas, sapatos e braçadeiras. A cota faz golpe de
//        lâmina sangrar 30% menos.
//      Senhor do Corvo (45%): elmo do corvo, malha com ombreiras e torque, bracas xadrez, botas e braçadeiras de bronze. A malha dá
//        +5% de vida; o corvo é só visual. Temperadas: 55%.
//    · Armas: espada longa (o lateral pega 3 alvos, a estocada bate ×0,6), lança larga (estocada ×1,8 e sangra ×1,5) e a funda,
//      que estava pronta desde a Base (js/arremesso.js). Pedras e balas de chumbo saem em lotes de 10.
//    · Escudo oval com espinha (médio).
//    · Mago: focos de Terra (vareta de teixo, foice de ouro, ramo de prata) e a veste: manto branco e capuz de druida.
//  O registro usa js/povo.js; o desenho, js/pecas3d.js, js/grecia.js (PC3.pv) e js/egito.js (PC3.pe).
// ============================================================
const CE = { folego: 0.1, vida: 0.05, sangra: 0.7, lote: { lote_pedra: ['pedra_funda', 10], lote_chumbo: ['bala_chumbo', 10] },
  cor: { verde: '#3f5e34', verdeE: '#26391f', ocre: '#b98c3c', ferro: '#6f747c', ferroE: '#3a3e46', bronze: '#a5793a', bronzeE: '#5e431e', ouro: '#d0a03a', couro: '#5a3a20', couroE: '#2c1b0e', linho: '#e6e0d0', cal: '#dccfa6', la: '#8a7446' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const fol = 'Traço: +10% de fôlego.', san = 'Traço: golpe de lâmina no corpo sangra 30% menos.', vid = 'Traço: +5% de vida.';
  povoPecas({ povo: 'celtas',
    p: {
      pc_ce_tunica: ['tronco', 'pano', 'Túnica xadrez', '👕', 'recruta', ['ce1'], 0.2],
      pc_ce_bracas: ['pernas', 'pano', 'Bracas', '👖', 'recruta', ['ce1', 'ce2'], 0.2],
      pc_ce_sapatos: ['pes', 'couro', 'Sapatos celtas de couro', '👞', 'recruta', ['ce1', 'ce2']],
      pc_ce_coolus: ['cabeca', 'bronze', 'Elmo de Coolus', '⛑', 'soldado', ['ce2'], 0.3],
      pc_ce_malha: ['tronco', 'malha', 'Cota de malha celta', '🦺', 'soldado', ['ce2']],
      pc_ce_corvo: ['cabeca', 'ferro', 'Elmo do corvo de Ciumești', '🐦‍⬛', 'elite', ['ce3']],
      pc_ce_torque: ['tronco', 'malha', 'Malha com ombreiras e torque', '🛡️', 'elite', ['ce3'], 0.45],
      pc_ce_bracasx: ['pernas', 'couro', 'Bracas xadrez', '👖', 'elite', ['ce3'], 0.45],
      pc_ce_botas: ['pes', 'couro', 'Botas celtas de couro', '🥾', 'elite', ['ce3'], 0.45],
      pc_ce_capuz: ['cabeca', 'pano', 'Capuz de druida', '🍃', 'ritual', []],
      pc_ce_manto: ['tronco', 'pano', 'Manto branco de druida', '🥻', 'ritual', []] },
    conj: { ce1: 'Guerreiro gaulês', ce2: 'Nobre da Gália', ce3: 'Senhor do Corvo' },
    temperada: ['pc_ce_corvo', 'pc_ce_torque', 'pc_ce_bracasx', 'pc_ce_botas'],
    genero: { pc_ce_torque: 'temperada', pc_ce_bracasx: 'temperadas', pc_ce_botas: 'temperadas' },
    tambem: { pc_bracadeiras: ['Guerreiro gaulês', 'Nobre da Gália'], pc_bracad_bronze: ['Senhor do Corvo'], pc_bracad_bronze_t: ['Senhor do Corvo temperado'] },
    traco: { pc_ce_tunica: fol, pc_ce_malha: san, pc_ce_torque: vid, pc_ce_torque_t: vid },
    rec: {
      pc_ce_tunica: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_ce_bracas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_ce_sapatos: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_ce_coolus: [{ cobre: 3, estanho: 1, log: 1 }, 'ferreiro', 2, 'smith'], pc_ce_malha: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'],
      pc_ce_corvo: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_ce_torque: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_ce_bracasx: [{ pano: 2, hide: 2 }, 'artesao', 4, 'st_tailor'], pc_ce_botas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_ce_capuz: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_ce_manto: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_ce_tunica: ['séculos V a I a.C.', 'Gália', 'Diodoro da Sicília descreve as roupas dos gauleses: túnicas tingidas e bordadas, de quadrados miúdos e muitas cores.'],
      pc_ce_bracas: ['séculos V a.C. a I d.C.', 'Gália e Britânia', 'Calças de lã largas, que os romanos achavam coisa de bárbaro. Dois séculos depois, as legiões do norte usavam iguais.'],
      pc_ce_sapatos: ['séculos V a I a.C.', 'Hallstatt e Gália', 'Uma só peça de couro dobrada e amarrada no peito do pé. As minas de sal de Hallstatt guardaram vários.'],
      pc_ce_coolus: ['séculos III a I a.C.', 'Gália', 'Uma tigela de bronze com aba na nuca, achada em Coolus, no Marne. Os legionários de César usaram o mesmo modelo.'],
      pc_ce_malha: ['séculos III a I a.C.', 'Europa central', 'Varrão atribui a malha de ferro aos gauleses; Roma a adotou. A dobra nos ombros segura o golpe de cima.'],
      pc_ce_corvo: ['século III a.C.', 'Ciumești, Romênia', 'Elmo de ferro com uma ave de bronze de asas articuladas, que batiam quando o dono galopava.'],
      pc_ce_torque: ['séculos III a I a.C.', 'Gália e Britânia', 'O torque de ouro torcido marcava o nobre e o guerreiro de fama. Políbio conta que alguns lutavam só com ele.'],
      pc_ce_bracasx: ['séculos III a I a.C.', 'Gália', 'Bracas de lã em xadrez verde e ocre, aqui com couro por dentro para quem monta e luta.'],
      pc_ce_botas: ['séculos III a I a.C.', 'Gália', 'Botas de cano médio de couro grosso, presas com tiras, para o barro e a sela.'],
      pc_ce_capuz: ['século I a.C.', 'Gália e Britânia', 'O capuz claro com folhas de carvalho, a árvore que os druidas tinham por sagrada.'],
      pc_ce_manto: ['século I d.C.', 'Gália', 'Plínio conta que o druida, vestido de branco, subia no carvalho para cortar o visco.'] } });
  povoArmas({
    longacelta: { w: { n: 'Espada longa celta', reach: 1.1, dmg: 1.05, spd: 1.15, arc: 1.1, price: 130, icon: '⚔️', base: 'sword', lat3: 1, stabK: 0.6 / 0.8 }, kg: 1.7, cor: '#b0b4bc', forja: { ore: 4, log: 1 },
      desc: 'Lâmina comprida de ponta redonda, feita para cortar em arco. O golpe lateral pega até 3 alvos; a estocada bate só ×0,6. Uma mão.',
      hist: { povo: 'celtas', epoca: 'séculos III a I a.C.', regiao: 'Gália', frase: 'Políbio zombou dela: boa só de corte. Mas quem levava o primeiro corte já não contava a história.' } },
    lancalarga: { w: { n: 'Lança larga celta', reach: 1.0, dmg: 1.0, spd: 1.05, arc: 0.6, price: 120, icon: '🔱', stabR: 1.8, bleed: 1.5, base: 'spear' }, kg: 2.5, cor: '#9aa0a8', forja: { ore: 3, log: 2 },
      desc: 'Ponta de ferro larga como uma folha. A estocada alcança ×1,8 e a ferida sangra ×1,5. Uma mão.',
      hist: { povo: 'celtas', epoca: 'séculos V a I a.C.', regiao: 'Gália e Britânia', frase: 'Diodoro diz que as pontas dos gauleses eram maiores que as espadas dos outros, e algumas, onduladas para rasgar ao sair.' } } });
  povoEscudos({ esc_celta: { n: 9, kg: 4, tam: 'medio', nome: 'Escudo oval com espinha', preco: 80, cor: CE.cor.verde, desc: 'Oval e alto, de madeira coberta de couro, com uma espinha no meio e umbo de ferro. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'celtas', degrau: 'recruta', epoca: 'séculos IV a I a.C.', regiao: 'Gália e Britânia', frase: 'O escudo de Battersea, achado no Tâmisa, é a versão de festa deste: bronze inteiro com vidro vermelho.' } } });
  povoFocos({
    foco_teixo: { como: 'wand', el: 'earth', nome: 'Vareta de teixo com ogham', preco: 10, ic: '🌲', cor: '#8a5a34', desc: 'Foco de Mago (no lugar da varinha): teixo com letras ogham talhadas no canto. +10% de dano mágico, +10 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'celtas', degrau: 'recruta', epoca: 'séculos IV a VII d.C.', regiao: 'Irlanda', frase: 'O ogham se lê de baixo para cima, em riscos na quina da pedra ou da madeira. Adaptado: as varetas só aparecem nas histórias.' } },
    foco_foice: { como: 'wand_fine', el: 'earth', nome: 'Foice de ouro do druida', preco: 28, ic: '🌙', cor: CE.cor.ouro, desc: 'Foco de Mago: a foice que colhia o visco. +20% de dano mágico, +20 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'celtas', degrau: 'soldado', epoca: 'século I d.C.', regiao: 'Gália', frase: 'No sexto dia da lua, o druida cortava o visco com ela, e outros o aparavam num pano branco antes que tocasse o chão.' } },
    foco_manannan: { como: 'wand_arcane', el: 'earth', nome: 'Ramo de prata de Manannan', preco: 90, ic: '🍎', cor: '#c8ced8', desc: 'Foco de Mago: ramo de prata com três maçãs de ouro, do senhor do mar. +30% de dano mágico, +35 de mana; elemento Terra (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Um ramo de madeira nobre prateada e uma gema partida em três maçãs: o Ramo de Manannan.',
      hist: { povo: 'celtas', degrau: 'elite', epoca: 'ciclo mitológico irlandês', regiao: 'Irlanda', frase: 'Sacudido, as três maçãs tocavam uma música que fazia dormir os feridos e esquecer a tristeza.', marca: 'Lenda' } } });
  /* munição da funda: vendida em lotes de 10, que se abrem na hora. Solta não tem preço: ninguém a compra de volta */
  Object.assign(LOOT, { lote_pedra: { name: 'Saco com 10 pedras de funda', price: 3, icon: '🪨', color: '#8a8478', desc: 'Dez pedras redondas do rio. Ao comprar, vão soltas para a mochila.' }, lote_chumbo: { name: 'Saco com 10 balas de chumbo', price: 8, icon: '⚫', color: '#6a6e74', desc: 'Dez balas de chumbo fundido. Ao comprar, vão soltas para a mochila.' } });
  LOOT.pedra_funda.price = 0; LOOT.bala_chumbo.price = 0; if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { lote_pedra: 0.5, lote_chumbo: 0.4 });
  histPoe('wp_funda', { povo: 'celtas', degrau: 'recruta', epoca: 'séculos V a I a.C.', regiao: 'Gália e Britânia', frase: 'Em Maiden Castle, um forte celta da Britânia, acharam mais de vinte mil pedras de funda empilhadas, prontas para o cerco.' });
  povoLojas({
    st_arms: { pc_ce_tunica: 2, pc_ce_bracas: 3, pc_ce_sapatos: 3, pc_ce_coolus: 2, pc_ce_malha: 2, esc_celta: 2, wp_funda: 3, lote_pedra: 10 },
    smith: { wp_longacelta: 2, wp_lancalarga: 2, pc_ce_corvo: 1, pc_ce_torque: 1, pc_ce_bracasx: 1, pc_ce_botas: 1 },
    st_tailor: { pc_ce_manto: 2, pc_ce_capuz: 2 }, st_arcane: { foco_teixo: 3, foco_foice: 2 } });
  if (typeof CV_NPCS !== 'undefined') { const z = CV_NPCS.find(q => q.id === 'cv_ze'); if (z && z.stock) z.stock.push('lote_chumbo'); }
  if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.cv_ze) NPC_DIALOG.cv_ze.opts.splice(-1, 0, [LOOT.lote_chumbo.icon + ' ' + LOOT.lote_chumbo.name + ' — 8 ouro', { a: 'cvbuy', item: 'lote_chumbo' }]);
}

/* ---------------- REGRAS ---------------- */
/* o guerreiro gaulês luta sem elmo: o conjunto fecha com a cabeça vazia */
if (typeof histConjunto === 'function') { const _hcC = histConjunto; histConjunto = function (eq) { if (eq && !eq.cabeca && eq.tronco === 'pc_ce_tunica' && eq.pernas === 'pc_ce_bracas' && eq.pes === 'pc_ce_sapatos' && eq.maos === 'pc_bracadeiras') return 'Guerreiro gaulês'; return _hcC(eq); }; }
if (typeof Nae !== 'undefined') {
  const trN = p => { const E = p && (p.eq && p.eq.v ? p.eq : typeof G !== 'undefined' && p === G.me ? (typeof ivEu === 'function' && ivEu()) || G.eq : null), k = E && E.tronco; return k && (p.inv || {})[k] > 0 ? k : ''; };
  /* fôlego e vida entram pela mesma conta dos anéis e amuletos */
  if (typeof pc4Joia === 'function') Nae.gancho('pc4Joia', 'celtas.traco', function (next, p, tipo) { let v = next(p, tipo); if (tipo === 'folego' || tipo === 'vida') { const k = trN(p); if (tipo === 'folego' && k === 'pc_ce_tunica') v += CE.folego; else if (tipo === 'vida' && (k === 'pc_ce_torque' || k === 'pc_ce_torque_t')) v += CE.vida; } return v; }, 43700);
  if (typeof S !== 'undefined') {
    /* a malha corta o sangramento dos golpes de lâmina: jogadores com arma de corte, moradores armados e monstros que usam lâmina */
    const laminaM = {}, monLamina = t => { if (laminaM[t] == null) { let w = ''; try { w = MON_LOOK[t] ? MON_LOOK[t]().weapon || '' : ''; } catch (e) { } laminaM[t] = /sword|dagger|axe|halberd|sabre|cutlass|spear|lanca/.test(w); } return laminaM[t]; };
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'celtas.malha', function (next, p, q, A, now) { const v = q._lamina; q._lamina = A && typeof execBlade === 'function' && (execBlade(A.wpn) || wpnBase(A.wpn) === 'spear') ? 1 : 0; try { return next(p, q, A, now); } finally { q._lamina = v; } }, 43701);
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'celtas.malha', function (next, p, dmg, src, ...r) { if (!p || p._lamina || !src || !(src.kind || (src.type && !(src.atk && src.atk.k === 'bite') && monLamina(src.type)))) return next(p, dmg, src, ...r); p._lamina = 1; try { return next(p, dmg, src, ...r); } finally { p._lamina = 0; } }, 43702);
    if (typeof woundPart === 'function') Nae.gancho('woundPart', 'celtas.malha', function (next, p, part, dmg) { const a = (p.bleed && p.bleed[part]) || 0, r = next(p, part, dmg); if (p._lamina && p.bleed && p.bleed[part] > a && trN(p) === 'pc_ce_malha') p.bleed[part] = Math.max(a, p.bleed[part] * CE.sangra); return r; }, 43703);
    /* espada longa: o lateral alcança até três */
    if (typeof resolvePlayerStrike0 === 'function') Nae.gancho('resolvePlayerStrike0', 'celtas.arco', function (next, p, A, now) { const W = A && WEAPONS[A.wpn]; if (W && W.lat3 && (A.k === 'slashL' || A.k === 'slashR')) A.mx = Math.max(A.mx || 0, 3); return next(p, A, now); }, 43704);
    /* abre os lotes de munição assim que chegam à mochila */
    if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'celtas.lotes', function (next, from, m) { const r = next(from, m); const p = S.players && S.players[from]; if (p && p.inv && (p.inv.lote_pedra || p.inv.lote_chumbo)) { for (const k in CE.lote) if (p.inv[k] > 0) { const [it, n] = CE.lote[k]; p.inv[it] = (p.inv[it] || 0) + n * p.inv[k]; delete p.inv[k]; } sendStat(p); } return r; }, 43705);
  }
}

/* ---------------- DESENHO ---------------- */
/* armas na mão: para -Y, com o fio para -Z */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'celtas.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'longacelta' && k !== 'lancalarga') return next(L, S, trimM);
  const pc = typeof window !== 'undefined' && window.PC3 && PC3.mt, g = new THREE.Group(), W = { obj: g }, fer = pc ? pc('ferro', '#a4abb6') : mat('#a4abb6', 'metal'), br = pc ? pc('bronze', CE.cor.bronze) : mat(CE.cor.bronze, 'gold'), mad = mat('#6e4a2a', 'wood'), cou = mat('#4a2e18', 'leather');
  const lam = (pts, prof, m) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x * S, y * S) : sh.moveTo(x * S, y * S)); const ge = new THREE.ExtrudeGeometry(sh, { depth: prof * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.translate(0, 0, -prof / 2 * S); const o = new THREE.Mesh(ge, m); o.castShadow = true; return o; }, dobra = m1 => m1.concat(m1.slice().reverse().map(([x, y]) => [-x, y]));
  if (k === 'lancalarga') { g.add(mesh(cylG(0.018 * S, 0.018 * S, 1.65 * S, 8), mad, 0, 0.25 * S, 0)); g.add(mesh(cylG(0.026 * S, 0.02 * S, 0.12 * S, 8), fer, 0, 1.1 * S, 0)); g.add(mesh(cylG(0.023 * S, 0.023 * S, 0.2 * S, 8), cou, 0, 0, 0));
    g.add(lam(dobra([[0.014, 1.13], [0.05, 1.17], [0.084, 1.24], [0.09, 1.3], [0.07, 1.39], [0.036, 1.49], [0.004, 1.57]]), 0.008, fer)); g.add(mesh(boxG(0.014 * S, 0.36 * S, 0.024 * S), fer, 0, 1.31 * S, 0)); g.rotation.x = Math.PI; W.flip = true; return W; }
  const bl = lam(dobra([[0.03, -0.03], [0.031, -0.4], [0.028, -0.76], [0.02, -0.84], [0.006, -0.87]]), 0.008, fer); bl.rotation.y = Math.PI / 2; g.add(bl); g.add(mesh(boxG(0.015 * S, 0.66 * S, 0.014 * S), mat('#6a707a', 'darkmetal'), 0, -0.38 * S, 0));
  /* punho em forma de gente: pernas abertas na guarda, braços erguidos e a cabeça no pomo */
  g.add(mesh(cylG(0.016 * S, 0.018 * S, 0.1 * S, 10), br, 0, 0.045 * S, 0)); for (const s of [-1, 1]) { const a = mesh(cylG(0.011 * S, 0.014 * S, 0.075 * S, 8), br, 0, -0.018 * S, s * 0.034 * S); a.rotation.x = -s * 1.05; g.add(a); const b = mesh(cylG(0.01 * S, 0.012 * S, 0.07 * S, 8), br, 0, 0.112 * S, s * 0.03 * S); b.rotation.x = s * 0.9; g.add(b); g.add(mesh(sphG(0.014 * S), br, 0, 0.138 * S, s * 0.058 * S)); } g.add(mesh(sphG(0.023 * S), br, 0, 0.128 * S, 0));
  return W; }, 43706);

/* escudo oval alto, com a espinha de madeira e o umbo de ferro em faixa */
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsc = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'celta') return _bsc(L, S, accM, trimM);
  const g = new THREE.Group(), A = 0.225, B = 0.42, cy = -0.05, zs = x => 0.03 - x * x * 0.6, M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.9, envMapIntensity: 0.3, side: THREE.DoubleSide });
  const face = (k0, k1, z, m) => { const N = 44, K = 8, pos = [], idx = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const a = j / N * 2 * Math.PI, k = k0 + (k1 - k0) * i / K, x = Math.cos(a) * A * k, y = Math.sin(a) * B * k; pos.push(x * S, (cy + y) * S, (zs(x) + z) * S); if (i < K && j < N) { const q = i * (N + 1) + j; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); const o = new THREE.Mesh(ge, m); o.castShadow = true; g.add(o); };
  face(0, 1, -0.012, M('#5a3a20')); face(0, 0.84, 0, M(CE.cor.verde)); face(0.84, 1, 0.001, M(CE.cor.ocre));
  { const V = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, x = Math.cos(a) * A; V.push(new THREE.Vector3(x * S, (cy + Math.sin(a) * B) * S, (zs(x) - 0.005) * S)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 80, 0.011 * S, 6, true), mat(CE.cor.bronzeE, 'gold', { roughness: 0.5 }))); }
  /* dois pares de espirais ocres, uma em cima e outra embaixo */
  for (const sy of [-1, 1]) for (const sx of [-1, 1]) { const V = []; for (let i = 0; i <= 26; i++) { const t = i / 26, r = 0.05 * (1 - t * 0.8), a = (sy > 0 ? -1 : 1) * Math.PI / 2 + sx * t * 9, x = sx * 0.078 + Math.cos(a) * r, y = sy * 0.2 + Math.sin(a) * r; V.push(new THREE.Vector3(x * S, (cy + y) * S, (zs(x) + 0.005) * S)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 40, 0.0065 * S, 5), M(CE.cor.ocre))); }
  const mad = mat('#8a6238', 'wood'), fe = window.PC3 && PC3.mt ? PC3.mt('ferro', '#8a9099') : mat('#8a9099', 'metal', { side: THREE.DoubleSide }), es = mesh(sphG(1), mad, 0, cy * S, 0.036 * S); es.scale.set(0.024 * S, 0.37 * S, 0.026 * S); g.add(es); const um = mesh(sphG(1), fe, 0, cy * S, 0.036 * S); um.scale.set(0.052 * S, 0.1 * S, 0.044 * S); g.add(um);
  { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.4 * S, 0.4 * S, 0.1 * S, 14, 1, true, -0.3, 0.6), fe); o.position.set(0, cy * S, (0.034 - 0.4 + 0.006) * S); g.add(o); }
  return g; }; }
if (typeof heroLook === 'function' && typeof Nae !== 'undefined') Nae.gancho('heroLook', 'celtas.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { if (String(skinId || '').split('~').includes('e9')) { L.shield = 'celta'; L.shieldC = CE.cor.verde; } } catch (e) { } return L; }, 43707);

/* focos na mão livre */
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_teixo(g, S) { const m = mat('#8a4f2c', 'wood'), c = mat('#e2c08a', 'wood'); g.add(mesh(cylG(0.013 * S, 0.018 * S, 0.5 * S, 5), m, 0, -0.14 * S, 0.04 * S)); for (const [y, n, a] of [[0.05, 3, 0], [-0.03, 1, 0.6], [-0.1, 4, 0], [-0.2, 2, -0.6], [-0.28, 5, 0]]) for (let i = 0; i < n; i++) { const t = mesh(boxG(0.042 * S, 0.006 * S, 0.006 * S), c, 0, (y - i * 0.013) * S, 0.057 * S); t.rotation.z = a; g.add(t); } g.add(mesh(cylG(0.02 * S, 0.02 * S, 0.05 * S, 8), mat(CE.cor.verde, 'cloth'), 0, 0.02 * S, 0.04 * S)); },
  foco_foice(g, S) { const o = mat(CE.cor.ouro, 'gold', { roughness: 0.35 }), n = 24, w = t => 0.026 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) + 0.002, P = (t, r) => { const a = Math.PI * (0.5 + t * 1.15); return [Math.cos(a) * r + 0.02, -0.28 + Math.sin(a) * r]; }, sh = new THREE.Shape();
    for (let i = 0; i <= n; i++) { const q = P(i / n, 0.135 + w(i / n)); i ? sh.lineTo(q[0] * S, q[1] * S) : sh.moveTo(q[0] * S, q[1] * S); } for (let i = n; i >= 0; i--) { const q = P(i / n, 0.135 - w(i / n)); sh.lineTo(q[0] * S, q[1] * S); } sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.008 * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.003 * S, bevelSegments: 1 }); ge.translate(0, 0, 0.036 * S); g.add(mesh(ge, o));
    g.add(mesh(cylG(0.014 * S, 0.016 * S, 0.19 * S, 8), mat('#5a3a20', 'wood'), 0.02 * S, -0.05 * S, 0.04 * S)); g.add(mesh(cylG(0.02 * S, 0.02 * S, 0.02 * S, 8), o, 0.02 * S, -0.14 * S, 0.04 * S)); },
  foco_manannan(g, S) { const p = mat('#cfd5df', 'metal', { roughness: 0.35 }), o = mat('#e0aa3a', 'gold', { roughness: 0.3 }), V = q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S), T = (L, r) => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(V)), 16, r * S, 6), p)); T([[0, 0.1, 0.04], [0.006, -0.1, 0.04], [-0.01, -0.28, 0.045], [0.015, -0.46, 0.05]], 0.011);
    for (const [y, s, l] of [[-0.14, 1, 0.12], [-0.24, -1, 0.12], [-0.34, 1, 0.1]]) { T([[0, y, 0.043], [s * l * 0.5, y - 0.05, 0.055], [s * l, y - 0.06, 0.06]], 0.007); g.add(mesh(sphG(0.032 * S), o, s * l * S, (y - 0.095) * S, 0.06 * S)); for (const d of [-1, 1]) { const f = mesh(sphG(0.024 * S), p, (s * l * 0.5 + d * 0.02) * S, (y - 0.03 + d * 0.014) * S, 0.058 * S); f.scale.set(1.3, 0.5, 0.25); f.rotation.z = s * d * 0.7; g.add(f); } } } });

/* cor das pernas por baixo das bracas e cabelo com cal de quem veste a túnica xadrez sem elmo */
if (typeof Nae !== 'undefined' && typeof pcaLook === 'function') Nae.gancho('pcaLook', 'celtas.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (P) { if (/^pc_ce_bracas/.test(P.pernas || '')) R.legs = T(P.pernas === 'pc_ce_bracas' ? CE.cor.la : CE.cor.verde); if (P.tronco === 'pc_ce_tunica' && !P.cabeca) { R.hair = T(CE.cor.cal); if (!R.hairStyle || R.hairStyle === 'bald') R.hairStyle = 'short'; } } } catch (e) { } return R; }, 43708);

/* peças 3D */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pv = P3 && P3.pv, pe = P3 && P3.pe; if (!pv || !pe || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, mt, casca, torno, bola, aro, novo, ombreira, semEnfeite, semAba } = P3, { malhaG, fita, suave } = pv, { capa, frente, faixa } = pe, PI = Math.PI, C = CE.cor, zc = -0.004;
  const ferro = t => t ? mt('aco', '#b4bac6') : mt('ferro', C.ferro), ferroE = t => t ? mt('aco', '#6a7080') : mt('ferro', C.ferroE), ouro = () => mt('ouro', C.ouro), bronze = () => mt('bronze', C.bronze), bronzeE = () => mt('bronze', C.bronzeE), malha = t => t ? mt('malha', '#a8b0be') : mt('malha', '#7c828c'), couro = () => mt('couro', C.couro), couroE = () => mt('couro', C.couroE), linho = () => mt('pano', C.linho, { roughness: 0.95 });
  /* pano xadrez verde e ocre, com um fio escuro e outro claro */
  let XD = null; const xadrez = () => { if (XD) return XD; const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = C.ocre; x.fillRect(0, 0, N, N); x.fillStyle = 'rgba(52,84,42,.78)'; x.fillRect(0, 0, N / 2, N); x.fillRect(0, 0, N, N / 2); x.fillStyle = 'rgba(30,20,12,.6)'; for (const a of [30, 94]) { x.fillRect(a, 0, 5, N); x.fillRect(0, a, N, 5); } x.fillStyle = 'rgba(240,224,180,.55)'; x.fillRect(62, 0, 3, N); x.fillRect(0, 62, N, 3); for (let i = 0; i < N; i += 2) { x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(0, i, N, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if ('encoding' in t && THREE.sRGBEncoding != null) t.encoding = THREE.sRGBEncoding; return (XD = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, envMapIntensity: 0.3, side: THREE.DoubleSide })); };
  const longas = (R, S, m, r = 0.074) => { for (const A of [R.A, R.B]) { novo(A.sh, 'tronco').p(torno([[0.03, 0.06], [0.012, 0.08], [-0.06, 0.082], [-0.16, r], [-0.3, r - 0.008]], S, 22, 3, 2), m); novo(A.el, 'tronco').p(torno([[0.03, r - 0.01], [-0.06, 0.06], [-0.14, 0.056]], S, 20, 3, 1), m); } };
  const tunicaL = (R, S, P, m, yB) => { const { p } = novo(R.spine, 'tronco'); p(casca(P, S, 0.546, yB, (y, a) => 0.013 + (y < -0.1 ? 0.07 * (-0.1 - y) + 0.005 * Math.sin(a * 11) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 5, v: 6, N: 34, pernas: 1, pende: -0.12 }), m); p(torno([[0.53, 0.08], [0.556, 0.074]], S, 24, 2, 0.4), m, 0, 0, -0.006 * S); return p; };

  /* ---- cabeça ---- */
  const ABERTO = (cara, orelha, nuca, boch) => f => { const a = Math.abs(f); return a < 0.66 ? cara : a < 0.78 ? cara + (boch - cara) * suave(a, 0.66, 0.78) : a < 1.16 ? boch + 0.03 * suave(a, 0.95, 1.16) : a < 1.36 ? boch + 0.03 + (orelha - boch - 0.03) * suave(a, 1.16, 1.36) : a < 1.62 ? orelha : orelha + (nuca - orelha) * suave(a, 1.62, 2.0); };
  const barra = (p, S, perf, fim, m, r) => { const V = [], rr = y => { for (let i = 0; i < perf.length - 1; i++) { const [a, b] = perf[i], [c, d] = perf[i + 1]; if (y <= a && y >= c) return b + (d - b) * (a - y) / (a - c); } return perf[perf.length - 1][1]; }; for (let i = 0; i < 90; i++) { const f = -PI + i / 90 * 2 * PI, y = fim(f), q = rr(y); V.push(new THREE.Vector3(q * Math.sin(f) * S, y * S, (q * Math.cos(f) * 1.07 - 0.006) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 160, r * S, 6, true), m); };
  const nucal = (p, S, m, y, r0, r1) => { const N = 26, K = 4, pos = [], uv = [], ix = []; for (let j = 0; j <= N; j++) { const t = j / N * 2 - 1, f = PI + t * 1.12, k = Math.sqrt(Math.max(0, 1 - t * t)); for (let i = 0; i <= K; i++) { const r = r0 + (r1 - r0) * k * i / K; pos.push(r * Math.sin(f) * S, (y - 0.018 * i / K * k) * S, (r * Math.cos(f) * 1.07 - 0.006) * S); uv.push(j / N * 2, i / K * 0.4); if (i < K && j < N) { const q = j * (K + 1) + i; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } } p(malhaG(pos, uv, ix), m); };
  CB.pc_ce_coolus = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = bronze(), e = bronzeE(), perf = [[0.188, 0], [0.183, 0.04], [0.164, 0.084], [0.128, 0.122], [0.08, 0.144], [0.03, 0.153], [-0.05, 0.152], [-0.2, 0.146]], fim = ABERTO(0.056, 0.02, -0.045, -0.105);
    p(capa(perf, fim, S, { M: 120, N: 40 })[0], m); barra(p, S, perf, fim, e, 0.005); nucal(p, S, m, -0.042, 0.152, 0.225); p(aro(0.152, 0.007, S, 40), e, 0, 0.06 * S, -0.006 * S, PI / 2, 0, 0, [1, 1.07, 1]); p(torno([[0, 0.018], [0.016, 0.012], [0.03, 0.02], [0.042, 0.012], [0.048, 0]], S, 14, 1, 1), e, 0, 0.182 * S, -0.006 * S); };
  /* corvo de bronze de asas abertas, no alto do elmo */
  const corvo = (p, S, y0) => { const b = mt('bronze', '#8a6230'), e = mt('bronze', '#4e3618'), Y = y0 + 0.07; p(torno([[0, 0.034], [0.012, 0.022], [0.04, 0.014]], S, 14, 1, 1), e, 0, y0 * S, 0); p(bola(0.045, S, 16, 12), b, 0, Y * S, 0, 0.35, 0, 0, [0.8, 0.85, 1.9]); p(bola(0.03, S, 14, 10), b, 0, (Y + 0.042) * S, 0.085 * S, 0, 0, 0, [0.9, 0.95, 1.1]); p(new THREE.ConeGeometry(0.014 * S, 0.06 * S, 8), e, 0, (Y + 0.036) * S, 0.14 * S, PI / 2 + 0.15); for (const s of [-1, 1]) p(bola(0.006, S, 8, 6), mt('liso', '#9a2f1c', { roughness: 0.3 }), s * 0.022 * S, (Y + 0.052) * S, 0.1 * S);
    for (const s of [-1, 1]) { const N = 22, K = 8, pos = [], uv = [], ix = [], cor0 = t => 0.062 - 0.075 * t * t, sobe = t => 0.115 * Math.sin(t * PI * 0.62); for (let i = 0; i <= N; i++) { const t = i / N, xx = 0.02 + t * 0.25, cau = -0.075 - 0.05 * Math.sin(t * PI * 0.8) + 0.02 * t - 0.018 * Math.abs(Math.sin(t * PI * 5)); for (let j = 0; j <= K; j++) { const u = j / K, z = cor0(t) + (Math.min(cor0(t) - 0.008, cau) - cor0(t)) * u; pos.push(s * xx * S, (Y + 0.01 + sobe(t) + 0.014 * Math.sin(u * PI) - 0.03 * u) * S, z * S); uv.push(t * 1.2, u * 0.6); if (i < N && j < K) { const q = i * (K + 1) + j; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } } p(malhaG(pos, uv, ix), b);
      p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(t => new THREE.Vector3(s * (0.02 + t * 0.25) * S, (Y + 0.01 + sobe(t)) * S, cor0(t) * S))), 20, 0.008 * S, 6), e); }
    for (const a of [-0.28, 0, 0.28]) p(bola(0.05, S, 12, 8), a ? e : b, Math.sin(a) * 0.05 * S, (Y - 0.012) * S, (-0.1 - Math.cos(a) * 0.02) * S, -0.16, -a, 0, [0.42, 0.16, 1.15]); };
  CB.pc_ce_corvo = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = ferro(t), e = t ? ferroE(t) : bronze(), perf = [[0.204, 0], [0.198, 0.036], [0.178, 0.078], [0.14, 0.116], [0.09, 0.142], [0.035, 0.154], [-0.05, 0.154], [-0.2, 0.148]], fim = ABERTO(0.056, 0.016, -0.06, -0.12); p(capa(perf, fim, S, { M: 120, N: 42 })[0], m); barra(p, S, perf, fim, e, 0.006); nucal(p, S, m, -0.056, 0.153, 0.212); p(torno([[-0.014, 0.152], [0, 0.159], [0.014, 0.153]], S, 40, 4, 0.4), e, 0, 0.068 * S, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); for (const s of [-1, 1]) p(bola(0.015, S, 10, 8), mt('liso', '#9a2f1c', { roughness: 0.35 }), s * 0.136 * S, -0.055 * S, 0.088 * S, 0, 0, 0, [0.7, 1, 1]); corvo(p, S, 0.196); };
  CB.pc_ce_corvo_t = (R, L, S, P) => CB.pc_ce_corvo(R, L, S, P, 1);
  CB.pc_ce_capuz = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = linho(), vs = ['#5c7a34', '#7a9444', '#466028'].map(h => mt('liso', h, { roughness: 0.75 })), perf = [[0.18, 0], [0.174, 0.04], [0.156, 0.082], [0.122, 0.12], [0.076, 0.146], [0.02, 0.16], [-0.06, 0.164], [-0.14, 0.158], [-0.26, 0.15]];
    const fim = f => { const a = Math.abs(f); return a < 0.7 ? 0.07 : a < 1.2 ? 0.07 - suave(a, 0.7, 1.2) * 0.24 : -0.17 - 0.05 * suave(a, 1.6, 2.8); }, abre = (f, y) => Math.abs(f) > 0.6 && y < -0.02 ? (-0.02 - y) * 0.18 : 0; p(capa(perf, fim, S, { abre, M: 90 })[0], m);
    const G = bola(0.026, S, 8, 6); for (let i = 0; i < 26; i++) { const f = i / 26 * 2 * PI, k = i % 3; p(G, vs[k], Math.sin(f) * 0.16 * S, (0.072 + (k - 1) * 0.012) * S, (Math.cos(f) * 0.171 - 0.006) * S, 0.35 * (k - 1), f, i % 2 ? 0.7 : -0.7, [1.35, 0.62, 0.34]); } for (let i = 0; i < 6; i++) { const f = -0.75 + i * 0.3; p(bola(0.0095, S, 8, 6), mt('liso', '#e8e6cc', { roughness: 0.4 }), Math.sin(f) * 0.168 * S, 0.056 * S, (Math.cos(f) * 0.18 - 0.006) * S); } };

  /* ---- tronco ---- */
  /* cabelo com cal: mechas duras penteadas para trás */
  const cal = (R, S) => { const { p } = novo(R.head, 'tronco'), m = mt('pano', C.cal, { roughness: 1 }), G = new THREE.ConeGeometry(0.024 * S, 0.115 * S, 6); G.translate(0, 0.045 * S, 0); const cima = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const a = -1.15 + j / 6 * 2.3, b = i * 0.34 - 0.65, d = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), -Math.sin(b)), o = p(G, m, d.x * 0.1 * S, (0.03 + d.y * 0.1) * S, (d.z * 0.115 - 0.006) * S); o.quaternion.setFromUnitVectors(cima, new THREE.Vector3(d.x * 0.75, d.y * 0.8 + 0.25, d.z - 0.7).normalize()); o.scale.y = 0.85 + ((i * 7 + j * 5) % 5) * 0.09; } };
  TR.pc_ce_tunica = (R, L, S, P) => { const p = tunicaL(R, S, P, xadrez(), -0.36); longas(R, S, xadrez()); p(casca(P, S, -0.345, -0.365, (y, a) => 0.018 + 0.07 * (-0.1 - y) + 0.005 * Math.sin(a * 11), { N: 1, pernas: 1 }), mt('pano', C.verdeE)); faixa(p, P, S, -0.03, -0.085, 0.022, couro()); p(aro(0.026, 0.007, S, 18), bronze(), 0, -0.057 * S, frente(P, 0, -0.057, 0.024) * S); p(aro(0.085, 0.009, S, 30), bronze(), 0, 0.556 * S, -0.004 * S, PI / 2); if (!(L.pc3 && L.pc3.cabeca)) cal(R, S); };
  /* cota: malha solta com a segunda camada nos ombros, presa no peito */
  const cotaC = (R, S, P, t, rica) => { const pano = rica ? xadrez() : mt('pano', C.verde, { roughness: 0.95 }), p = tunicaL(R, S, P, pano, rica ? -0.42 : -0.4); longas(R, S, pano, 0.07); const m = malha(t); p(casca(P, S, 0.546, -0.33, (y, a) => 0.023 + (y < -0.1 ? 0.085 * (-0.1 - y) + 0.005 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 7, v: 9, N: 36, pernas: 1, pende: -0.12 }), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.034, 0.066], [0.014, 0.09], [-0.06, 0.092], [-0.17, 0.088]], S, 24, 3.4, 2), m);
    p(casca(P, S, 0.548, 0.36, y => 0.036 + 0.008 * (0.55 - y) / 0.19, { u: 7, v: 2, N: 10, M: 96, corta: (y, a) => Math.abs(Math.cos(a)) > 0.9 && y < 0.45 }), m); return p; };
  TR.pc_ce_malha = (R, L, S, P) => { const p = cotaC(R, S, P, 0, 0); p(new THREE.CylinderGeometry(0.009 * S, 0.009 * S, 0.15 * S, 8), bronze(), 0, 0.4 * S, frente(P, 0, 0.4, 0.05) * S, 0, 0, PI / 2); for (const s of [-1, 1]) p(bola(0.016, S, 10, 8), bronze(), s * 0.078 * S, 0.4 * S, frente(P, 0.078, 0.4, 0.05) * S); faixa(p, P, S, -0.03, -0.085, 0.033, couroE()); p(aro(0.026, 0.007, S, 18), bronze(), 0, -0.057 * S, frente(P, 0, -0.057, 0.036) * S); };
  /* torque de ouro torcido, aberto na frente, com duas bolas */
  const torque = (p, S) => { const o = ouro(); for (const fs of [0, PI]) { const Q = []; for (let i = 0; i <= 40; i++) { const a = PI / 2 + 0.3 + i / 40 * (2 * PI - 0.6), s = Math.sin(a), r = 0.096 + 0.008 * Math.cos(a * 11 + fs); Q.push(new THREE.Vector3(Math.cos(a) * r * S, (0.556 - (s > 0 ? 0.022 : 0.006) * s + 0.008 * Math.sin(a * 11 + fs)) * S, (s * r * 1.05 - 0.004) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 120, 0.0095 * S, 6), o); } for (const s of [-1, 1]) p(bola(0.022, S, 14, 10), o, s * 0.032 * S, 0.533 * S, 0.095 * S); };
  TR.pc_ce_torque = (R, L, S, P, t) => { const p = cotaC(R, S, P, t, 1); for (const l of [-1, 1]) ombreira(R, S, l, { m: ferro(t), n: 3, r: 0.11, fio: t ? ferroE(t) : ouro() }); torque(p, S); faixa(p, P, S, -0.025, -0.09, 0.034, couroE()); faixa(p, P, S, -0.025, -0.034, 0.038, ouro()); faixa(p, P, S, -0.081, -0.09, 0.038, ouro()); const z = frente(P, 0, -0.057, 0.038); p(new THREE.CylinderGeometry(0.044 * S, 0.044 * S, 0.012 * S, 24), ouro(), 0, -0.057 * S, z * S, PI / 2); p(bola(0.018, S, 12, 8), mt('liso', '#9a2f1c', { roughness: 0.35 }), 0, -0.057 * S, (z + 0.008) * S, 0, 0, 0, [1, 1, 0.6]);
    for (const s of [-1, 1]) p(aro(0.024, 0.006, S, 18), ouro(), s * 0.085 * S, 0.4 * S, frente(P, 0.085, 0.4, 0.052) * S, 0, s * 0.5); };
  TR.pc_ce_torque_t = (R, L, S, P) => TR.pc_ce_torque(R, L, S, P, 1);
  TR.pc_ce_manto = (R, L, S, P) => { const p = tunicaL(R, S, P, linho(), -0.66); longas(R, S, linho(), 0.082); const v = mt('pano', C.verde), corda = mt('pano', '#b08d4a');
    /* manto aberto na frente: cai dos ombros até a barra */
    const aber = y => 0.34 + Math.max(0, 0.42 - y) * 0.3, rf = pe.tabela(P, -0.6, 0.545, 1, (y, a) => 0.032 + (y < 0.3 ? 0.04 * (0.3 - y) : 0) + 0.006 * Math.sin(a * 8) * suave(-y, -0.4, 0.2)), N = 46, M = 110, pos = [], uv = [], ix = [], eu = [[], []]; let pr = null; for (let i = 0; i <= N; i++) { const y = 0.545 - i / N * 1.1, b = aber(y), cur = []; for (let j = 0; j <= M; j++) { const a = PI / 2 + b + j / M * (2 * PI - 2 * b); let r = rf(y, a); if (pr && y < -0.1) r = Math.max(r, pr[j]); cur.push(r); const V = [r * Math.cos(a) * S, y * S, (zc + r * Math.sin(a)) * S]; pos.push(...V); uv.push(j / M * 5, i / N * 5); if (!j) eu[0].push(new THREE.Vector3(...V)); if (j === M) eu[1].push(new THREE.Vector3(...V)); if (i < N && j < M) { const q = i * (M + 1) + j; ix.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } pr = cur; } p(malhaG(pos, uv, ix), mt('pano', '#f2eee2', { roughness: 0.95 })); for (const V of eu) p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 60, 0.011 * S, 6), v);
    faixa(p, P, S, -0.04, -0.07, 0.024, corda); p(new THREE.TorusGeometry(0.036 * S, 0.009 * S, 6, 22, PI * 1.35), ouro(), 0, 0.468 * S, frente(P, 0, 0.47, 0.05) * S, 0, 0, PI * 0.83); const z = frente(P, 0.04, -0.055, 0.03); p(fita([[0.04, -0.06, z], [0.05, -0.2, z + 0.03], [0.045, -0.34, z + 0.05]], 0.022, S), corda); };

  /* ---- pernas ---- */
  const bracas = (R, S, P, m, tira) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.03, -0.17, 0.012, { N: 8, u: 5, v: 1, pernas: 1 }), m); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[0.0, 0.088], [-0.08, 0.1], [-0.2, 0.101], [-0.32, 0.094], [-0.43, 0.088]], S, 24, 3, 3), m); b.p(torno([[0.04, 0.08], [0.0, 0.089], [-0.1, 0.09], [-0.22, 0.083], [-0.31, 0.07], [-0.36, 0.055]], S, 24, 3, 2.6), m); b.p(aro(0.06, 0.007, S, 20), tira, 0, -0.345 * S, 0, PI / 2); } };
  PN.pc_ce_bracas = (R, L, S, P) => bracas(R, S, P, mt('pano', C.la, { roughness: 1 }), couro());
  PN.pc_ce_bracasx = (R, L, S, P, t) => { bracas(R, S, P, xadrez(), t ? ferroE(t) : ouro()); for (const G0 of [R.LA, R.LB]) novo(G0.kn, 'pernas').p(new THREE.SphereGeometry(0.094 * S, 18, 10, 0, 2 * PI, 0, PI * 0.5), t ? ferro(t) : couro(), 0, 0, 0.012 * S, PI / 2 - 0.1, 0, 0, [0.8, 1, 0.85]); };
  PN.pc_ce_bracasx_t = (R, L, S, P) => PN.pc_ce_bracasx(R, L, S, P, 1);

  /* ---- pés ---- */
  const calca = (R, S, m, sola, cano) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'), f = G0.ft.children.find(o => o.isMesh && !o.userData.peca); if (f) { const bota = f.material; f.visible = false; for (const o of G0.kn.children) if (o.isMesh && !o.userData.peca && (o.userData.mat0 || o.material) === bota) o.visible = false; } b.p(bola(0.056, S, 20, 14), m, 0, 0.022 * S, 0.066 * S, 0, 0, 0, [0.96, 0.7, 1.75]); b.p(bola(0.053, S, 16, 12), m, 0, 0.036 * S, -0.01 * S, 0, 0, 0, [1, 1, 1.05]); b.p(bola(0.058, S, 18, 8), sola, 0, -0.008 * S, 0.056 * S, 0, 0, 0, [0.95, 0.22, 1.9]); a.p(torno(cano, S, 20, 2, 1.5), m); } };
  PS.pc_ce_sapatos = (R, L, S) => { calca(R, S, mt('couro', '#6a4424'), couroE(), [[-0.35, 0.057], [-0.39, 0.054], [-0.43, 0.056]]); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'); for (let k = 0; k < 3; k++) b.p(aro(0.044, 0.005, S, 14, PI), couroE(), 0, (0.026 - k * 0.004) * S, (0.05 + k * 0.032) * S, -0.15); } };
  PS.pc_ce_botas = (R, L, S, P, t) => { calca(R, S, mt('couro', t ? '#3e2c1e' : '#4a2e18'), couroE(), [[-0.16, 0.094], [-0.2, 0.09], [-0.3, 0.074], [-0.38, 0.06], [-0.43, 0.058]]); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); a.p(torno([[-0.15, 0.093], [-0.16, 0.099], [-0.185, 0.095]], S, 24, 3, 0.3), t ? ferro(t) : mt('pano', C.ocre)); for (const [y, r] of [[-0.25, 0.083], [-0.33, 0.07], [-0.39, 0.061]]) a.p(aro(r, 0.0065, S, 22), t ? ferroE(t) : couro(), 0, y * S, 0, PI / 2, y === -0.33 ? 0.14 : -0.1); } };
  PS.pc_ce_botas_t = (R, L, S, P) => PS.pc_ce_botas(R, L, S, P, 1);
})();
