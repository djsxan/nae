// ============================================================
//  EGITO (v1.363.0, entrega 4 do equipamento histórico, etapa da Antiguidade). Resumo do dono de 18/12.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Medjai (20%): toucado listrado, túnica, chendite, sandálias de papiro, braçadeiras de couro. 20% mais leves, gastam 20% mais rápido.
//      Infante do Faraó (30%): gorro acolchoado, corselete de linho, chendite com faixa de couro, sandálias e braçadeiras de couro.
//        15% mais leves, gastam 20% mais rápido.
//      Auriga do Faraó (45%): elmo de bronze, cota e saiote de escamas, sandálias reforçadas, braçadeiras de bronze. A cota cobre
//        as pernas (golpe na perna usa a proteção do tronco); cota e saiote pesam 10% a mais. Temperadas: 55%.
//    · Armas: khopesh (o golpe de baixo puxa o escudo e deixa o alvo aberto por 1 s), lança de bronze (estocada ×1,8) e
//      machado de bronze (decepa ×2, gasta o escudo ×3).
//    · Escudo de couro de boi (médio).
//    · Mago: focos de Luz (varinha de marfim, cetro uas, Livro de Thoth) e a veste: pele de leopardo e trança de Hórus.
//  O registro usa js/povo.js; o desenho das peças, js/pecas3d.js (window.PC3) e as ferramentas de js/grecia.js (PC3.pv).
// ============================================================
const EG = { aberto: 1000, cor: { linho: '#ece4cf', linhoE: '#cfc3a4', azul: '#1f4f8f', turq: '#2f8f8a', ouro: '#d0a03a', bronze: '#a8783a', bronzeE: '#5e431e', couro: '#7a4e2a', couroE: '#3a2413', papiro: '#c9b06a', marfim: '#e6dcc0' } };
const EG_COTA = k => k === 'pc_eg_cota' || k === 'pc_eg_cota_t';
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const leve = 'Traço: 20% mais leve, mas gasta 20% mais rápido.', leve2 = 'Traço: 15% mais leve, mas gasta 20% mais rápido.', cota = 'Traço: desce sobre as pernas, e golpe na perna usa a proteção dela; pesa 10% a mais.', esc = 'Traço: pesa 10% a mais.';
  const R1 = ['pc_eg_toucado', 'pc_eg_tunica', 'pc_eg_chendite', 'pc_eg_papiro'], R2 = ['pc_eg_gorro', 'pc_eg_corselete', 'pc_eg_chenditec', 'pc_eg_sandalias'], de = (L, v) => Object.fromEntries(L.map(k => [k, v]));
  povoPecas({ povo: 'egito',
    p: {
      pc_eg_toucado: ['cabeca', 'pano', 'Toucado de linho', '👳', 'recruta', ['eg1'], 0.2],
      pc_eg_tunica: ['tronco', 'pano', 'Túnica de linho', '👕', 'recruta', ['eg1'], 0.2],
      pc_eg_chendite: ['pernas', 'pano', 'Chendite', '🩳', 'recruta', ['eg1'], 0.2],
      pc_eg_papiro: ['pes', 'pano', 'Sandálias de papiro', '🩴', 'recruta', ['eg1'], 0.2],
      pc_eg_gorro: ['cabeca', 'pano', 'Gorro acolchoado', '🧢', 'soldado', ['eg2'], 0.3],
      pc_eg_corselete: ['tronco', 'pano', 'Corselete de linho', '🦺', 'soldado', ['eg2'], 0.3],
      pc_eg_chenditec: ['pernas', 'pano', 'Chendite com faixa de couro', '🩳', 'soldado', ['eg2'], 0.3],
      pc_eg_sandalias: ['pes', 'couro', 'Sandálias de couro', '🩴', 'soldado', ['eg2'], 0.3],
      pc_eg_elmo: ['cabeca', 'bronze', 'Elmo de bronze do auriga', '⛑', 'elite', ['eg3']],
      pc_eg_cota: ['tronco', 'bronze', 'Cota de escamas de bronze', '🛡️', 'elite', ['eg3']],
      pc_eg_saiote: ['pernas', 'bronze', 'Saiote de escamas', '🎽', 'elite', ['eg3']],
      pc_eg_reforcadas: ['pes', 'couro', 'Sandálias reforçadas', '🩴', 'elite', ['eg3'], 0.45],
      pc_eg_trancah: ['cabeca', 'pano', 'Trança de Hórus', '👑', 'ritual', []],
      pc_eg_leopardo: ['tronco', 'pano', 'Pele de leopardo do sacerdote', '🐆', 'ritual', []] },
    conj: { eg1: 'Medjai', eg2: 'Infante do Faraó', eg3: 'Auriga do Faraó' },
    temperada: ['pc_eg_elmo', 'pc_eg_cota', 'pc_eg_saiote', 'pc_eg_reforcadas'],
    genero: { pc_eg_cota: 'temperada', pc_eg_reforcadas: 'temperadas' },
    pesoK: Object.assign({ pc_eg_cota: 1.1, pc_eg_cota_t: 1.1, pc_eg_saiote: 1.1, pc_eg_saiote_t: 1.1 }, de(R1, 0.8), de(R2, 0.85)),
    tambem: { pc_bracadeiras: ['Medjai', 'Infante do Faraó'], pc_bracad_bronze: ['Auriga do Faraó'], pc_bracad_bronze_t: ['Auriga do Faraó temperado'] },
    traco: Object.assign({ pc_eg_cota: cota, pc_eg_cota_t: cota, pc_eg_saiote: esc, pc_eg_saiote_t: esc }, de(R1, leve), de(R2, leve2)),
    rec: {
      pc_eg_toucado: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_eg_tunica: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_eg_chendite: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_eg_papiro: [{ pano: 2 }, 'artesao', 2, 'st_tailor'],
      pc_eg_gorro: [{ pano: 3 }, 'artesao', 3, 'st_tailor'], pc_eg_corselete: [{ pano: 3 }, 'artesao', 3, 'st_tailor'], pc_eg_chenditec: [{ pano: 2, hide: 1 }, 'artesao', 3, 'st_tailor'], pc_eg_sandalias: [{ hide: 3 }, 'artesao', 3, 'st_tailor'],
      pc_eg_elmo: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_eg_cota: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_eg_saiote: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_eg_reforcadas: [{ hide: 4, cobre: 1 }, 'artesao', 4, 'st_tailor'],
      pc_eg_trancah: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_eg_leopardo: [{ pano: 1, hide: 1 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_eg_toucado: ['séculos XXVII a I a.C.', 'Egito', 'Pano de linho listrado dobrado sobre a cabeça contra o sol. O dos faraós, o nemes, era a versão real.'],
      pc_eg_tunica: ['séculos XVI a XI a.C.', 'Egito', 'Linho branco costurado só dos lados, leve o bastante para lutar no calor do Nilo.'],
      pc_eg_chendite: ['séculos XXVII a I a.C.', 'Egito', 'Saiote pregueado preso por um cinto, com a ponta caindo na frente: é o que vestem as estátuas dos reis.'],
      pc_eg_papiro: ['séculos XVI a I a.C.', 'Egito', 'Trançadas de papiro e folha de palmeira. Muitas foram achadas inteiras, conservadas pela areia seca.'],
      pc_eg_gorro: ['séculos XVI a XI a.C.', 'Egito', 'Linho grosso e acolchoado que protegia a cabeça da maioria dos soldados, que não tinham elmo.'],
      pc_eg_corselete: ['séculos XVI a VI a.C.', 'Egito', 'Muitas camadas de linho coladas. Heródoto conta de um, presente do faraó Amásis, com cada fio feito de 360 outros.'],
      pc_eg_chenditec: ['séculos XVI a XI a.C.', 'Egito', 'O saiote da infantaria, com uma aba de couro na frente para proteger o ventre.'],
      pc_eg_sandalias: ['séculos XVI a XI a.C.', 'Egito', 'Tutancâmon tinha sandálias com os inimigos do Egito pintados na sola, para pisar neles a cada passo.'],
      pc_eg_elmo: ['séculos XV a XII a.C.', 'Egito', 'Elmo alto e redondo dos que lutavam de pé no carro de guerra. O arsenal pintado na tumba de Ramsés III tem uma fileira deles.'],
      pc_eg_cota: ['séculos XV a XII a.C.', 'Egito e Síria', 'Centenas de escamas de bronze costuradas sobre couro. Depois de vencer em Megido, Tutmés III levou mais de duzentas como butim.'],
      pc_eg_saiote: ['séculos XV a XII a.C.', 'Egito e Síria', 'As mesmas escamas até os joelhos: no carro, o auriga segurava as rédeas e não podia levar escudo.'],
      pc_eg_reforcadas: ['séculos XV a XII a.C.', 'Egito', 'Sandálias de sola grossa e tiras largas, aqui reforçadas com escamas de bronze no peito do pé.'],
      pc_eg_trancah: ['séculos XXV a I a.C.', 'Egito', 'A trança de um lado só, como a do menino Hórus, usada pelo sacerdote que fazia os ritos do rei morto.'],
      pc_eg_leopardo: ['séculos XXVII a I a.C.', 'Egito', 'A veste do sacerdote sem. Na tumba de Tutancâmon, é com ela que Ay abre a boca da múmia.'] } });
  for (const k of R1.concat(R2)) PV.gasta[k] = 0.2;
  povoArmas({
    khopesh: { w: { n: 'Khopesh', reach: 0.95, dmg: 1.0, spd: 1.05, arc: 0.9, price: 120, icon: '🌙', base: 'sword', puxa: 1 }, kg: 2, cor: EG.cor.bronze, forja: { cobre: 3, estanho: 1, log: 1 },
      desc: 'A espada em gancho dos faraós. O golpe de baixo engancha o escudo: o alvo fica aberto por 1 segundo, sem poder aparar nem esquivar. Uma mão.',
      hist: { povo: 'egito', epoca: 'séculos XVI a XII a.C.', regiao: 'Egito e Canaã', frase: 'Corta por fora da curva e puxa por dentro. Tutancâmon foi enterrado com duas, uma delas do tamanho de uma criança.' } },
    lancabr: { w: { n: 'Lança de bronze', reach: 1.0, dmg: 0.9, spd: 1.0, arc: 0.6, price: 100, icon: '🔱', stabR: 1.8, base: 'spear' }, kg: 2, cor: EG.cor.bronze, forja: { cobre: 2, estanho: 1, log: 2 },
      desc: 'A lança da infantaria egípcia, com ponta larga de bronze. A estocada alcança ×1,8. Uma mão.',
      hist: { povo: 'egito', epoca: 'séculos XX a XI a.C.', regiao: 'Egito', frase: 'A arma comum da infantaria, que marchava em filas com a lança numa mão e o escudo de couro na outra.' } },
    machadobr: { w: { n: 'Machado de bronze', reach: 0.95, dmg: 1.1, spd: 1.2, arc: 0.9, price: 130, icon: '🪓', base: 'waraxe', sevK: 2, shK: 3 }, kg: 2, cor: EG.cor.bronze, forja: { cobre: 3, estanho: 1, hardwood: 1 },
      desc: 'Lâmina de bronze amarrada ao cabo com tiras de couro. Decepa ×2 e gasta o escudo do outro ×3. Uma mão.',
      hist: { povo: 'egito', epoca: 'séculos XX a XI a.C.', regiao: 'Egito', frase: 'O mais famoso é de ouro e cedro: o faraó Amósis o pôs na tumba da mãe, a rainha Ahhotep, que comandou a guerra contra os hicsos.' } } });
  povoEscudos({ esc_boi: { n: 8, kg: 4, tam: 'medio', nome: 'Escudo de couro de boi', preco: 80, cor: '#b98a5a', desc: 'Reto embaixo e redondo em cima, de madeira coberta de couro de boi com o pelo. Escudo médio: 100 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'egito', degrau: 'soldado', epoca: 'séculos XXI a XI a.C.', regiao: 'Egito', frase: 'Na tumba de Mesehti, quarenta soldadinhos de madeira marcham com escudos assim, cada um com as manchas de um boi diferente.' } } });
  povoFocos({
    foco_marfim: { como: 'wand', el: 'holy', nome: 'Varinha de marfim', preco: 10, ic: '🦛', cor: EG.cor.marfim, desc: 'Foco de Mago (no lugar da varinha): marfim de hipopótamo gravado com feras protetoras. +10% de dano mágico, +10 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'egito', degrau: 'recruta', epoca: 'séculos XXI a XVII a.C.', regiao: 'Egito', frase: 'Com ela se riscava na areia um círculo em volta da cama, para guardar as mães e os recém-nascidos.' } },
    foco_uas: { como: 'wand_fine', el: 'holy', nome: 'Cetro uas', preco: 28, ic: '𓌀', cor: EG.cor.turq, desc: 'Foco de Mago: o bastão dos deuses, com cabeça de animal e pé em forquilha. +20% de dano mágico, +20 de mana; elemento Luz (+10 de força).',
      hist: { povo: 'egito', degrau: 'soldado', epoca: 'séculos XXX a.C. a I d.C.', regiao: 'Egito', frase: 'Sinal de poder na mão dos deuses. Um de faiança azul, de mais de dois metros, foi feito para o faraó Amenófis II.' } },
    foco_thoth: { como: 'wand_arcane', el: 'holy', nome: 'Livro de Thoth', preco: 90, ic: '📜', cor: EG.cor.ouro, desc: 'Foco de Mago: o rolo escrito pelo deus da sabedoria. +30% de dano mágico, +35 de mana; elemento Luz (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Dois rolos de madeira nobre e uma gema dourada no lacre: o Livro de Thoth.',
      hist: { povo: 'egito', degrau: 'elite', epoca: 'Conto de Setna, século III a.C.', regiao: 'Mênfis', frase: 'Quem o lia entendia a fala dos animais e via os deuses. O príncipe Setna o roubou de uma tumba e se arrependeu.', marca: 'Lenda' } } });
  povoLojas({
    st_arms: { pc_eg_toucado: 2, pc_eg_tunica: 2, pc_eg_chendite: 2, pc_eg_papiro: 2, pc_eg_gorro: 2, pc_eg_corselete: 2, pc_eg_chenditec: 2, pc_eg_sandalias: 2, esc_boi: 2 },
    smith: { wp_khopesh: 2, wp_lancabr: 2, wp_machadobr: 2, pc_eg_elmo: 1, pc_eg_cota: 1, pc_eg_saiote: 1, pc_eg_reforcadas: 1 },
    st_tailor: { pc_eg_leopardo: 2, pc_eg_trancah: 2 }, st_arcane: { foco_marfim: 3, foco_uas: 2 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined') {
  /* a cota de escamas desce sobre as pernas: golpe na perna usa a melhor entre a cota e a peça das pernas */
  if (typeof pc4Peca === 'function') Nae.gancho('pc4Peca', 'egito.cota', function (next, p, part) { const k = next(p, part); if (part !== 'legL' && part !== 'legR') return k; const t = p && p.eq && p.eq.v && p.eq.tronco; if (!EG_COTA(t) || pc4Dur(p, t) <= 0) return k;
    const pr = q => { if (!q) return 0; const d = pc4Dur(p, q), v = PCA.prot[q] != null ? PCA.prot[q] : PCA.mat[PCA.p[q][1]].prot; return d <= 0 ? 0 : d < 25 ? v / 2 : v; }; return pr(k) >= pr(t) ? k : t; }, 43690);
  /* khopesh: o golpe de baixo engancha o escudo; por 1 s o alvo não apara, não bloqueia e não esquiva */
  if (typeof dfPode === 'function') Nae.gancho('dfPode', 'egito.aberto', function (next, q, x, y, now) { return !(q && now < (q._escAb || 0)) && next(q, x, y, now); }, 43691);
  if (typeof blockEval === 'function') Nae.gancho('blockEval', 'egito.aberto', function (next, def, k, ax, ay, aa, now, W) { return def && now < (def._escAb || 0) ? null : next(def, k, ax, ay, aa, now, W); }, 43692);
  if (typeof dfRola === 'function') Nae.gancho('dfRola', 'egito.esquiva', function (next, q, ...r) { const v = next(q, ...r); if (q) q._dfRes = v; return v; }, 43693);
  if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'egito.puxa', function (next, p, q, A, now) { const W = A && WEAPONS[A.wpn], pode = W && W.puxa && A.k === 'under' && hasShield(q) && now >= (q.dodgeUntil || 0); if (pode) q._dfRes = null; const r = next(p, q, A, now);
    if (pode && q._dfRes !== 'esq' && q._dfRes !== 'contra' && !q.downed && !(q.duel && q.duel !== p.duel)) { q._escAb = now + EG.aberto; q.parry = null; near(q.x, q.y, { t: 'clang', x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }); tell(p, '🌙 O khopesh puxou o escudo: 1 segundo de guarda aberta.'); tell(q, '🌙 Engancharam seu escudo! Você fica sem defesa por 1 segundo.'); } return r; }, 43694);
  if (typeof resolvePlayerStrike0 === 'function') Nae.gancho('resolvePlayerStrike0', 'egito.puxa', function (next, p, A, now) { const r = next(p, A, now); try { const W = A && WEAPONS[A.wpn]; if (W && W.puxa && A.k === 'under' && A.hit) for (const h of A.hit) { if (h[0] !== 'm') continue; const q = S.monsters[h.slice(1)], M = q && MON_MELEE[q.type]; if (M && M.blk) q.guardBreak = Math.max(q.guardBreak || 0, now + EG.aberto); } } catch (e) { } return r; }, 43695);
}

/* ---------------- DESENHO ---------------- */
/* armas na mão: para -Y; o fio vira para -Z, como o do machado */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'egito.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'khopesh' && k !== 'lancabr' && k !== 'machadobr') return next(L, S, trimM);
  const g = new THREE.Group(), W = { obj: g }, br = typeof window !== 'undefined' && window.PC3 && PC3.mt ? PC3.mt('bronze', EG.cor.bronze) : mat('#8c5a22', 'gold', { roughness: 0.5 }), brE = mat(EG.cor.bronzeE, 'gold', { roughness: 0.5 }), mad = mat('#7a5230', 'wood'), esc = mat('#2c1c12', 'wood'), cou = mat('#5a3a20', 'leather'), ouro = mat(EG.cor.ouro, 'gold');
  const lam = (pts, prof, m) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x * S, y * S) : sh.moveTo(x * S, y * S)); const ge = new THREE.ExtrudeGeometry(sh, { depth: prof * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.translate(0, 0, -prof / 2 * S); const o = new THREE.Mesh(ge, m); o.castShadow = true; return o; };
  if (k === 'lancabr') { g.add(mesh(cylG(0.016 * S, 0.016 * S, 1.75 * S, 8), mad, 0, 0.25 * S, 0)); g.add(mesh(cylG(0.026 * S, 0.02 * S, 0.12 * S, 8), br, 0, 1.15 * S, 0)); g.add(mesh(cylG(0.023 * S, 0.023 * S, 0.06 * S, 8), cou, 0, 1.07 * S, 0));
    const m1 = [[0.016, 1.18], [0.05, 1.23], [0.058, 1.29], [0.045, 1.38], [0.024, 1.47]]; g.add(lam(m1.concat([[0, 1.54]], m1.slice().reverse().map(([x, y]) => [-x, y])), 0.008, br)); g.add(mesh(boxG(0.012 * S, 0.3 * S, 0.02 * S), br, 0, 1.31 * S, 0)); g.add(mesh(cylG(0.02 * S, 0.02 * S, 0.2 * S, 8), cou, 0, 0, 0));
    g.rotation.x = Math.PI; W.flip = true; return W; }
  if (k === 'machadobr') { const c = new THREE.CatmullRomCurve3([[0, 0.16, 0.012], [0, 0.05, 0], [0, -0.2, 0], [0, -0.45, 0], [0, -0.68, 0.004]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))); g.add(mesh(new THREE.TubeGeometry(c, 24, 0.019 * S, 8), mad));
    const bl = lam([[-0.012, -0.47], [0.05, -0.485], [0.1, -0.475], [0.165, -0.425], [0.2, -0.47], [0.212, -0.545], [0.2, -0.62], [0.165, -0.665], [0.1, -0.615], [0.05, -0.605], [-0.012, -0.62]], 0.012, br); bl.rotation.y = Math.PI / 2; g.add(bl);
    for (const y of [-0.48, -0.5, -0.59, -0.61]) { const t = mesh(torG(0.023 * S, 0.007 * S), cou, 0, y * S, 0); t.rotation.x = Math.PI / 2; g.add(t); } g.add(mesh(cylG(0.022 * S, 0.022 * S, 0.16 * S, 8), cou, 0, 0, 0)); g.add(mesh(sphG(0.026 * S), mad, 0, 0.165 * S, 0.012 * S)); return W; }
  /* khopesh: cabo, haste reta, a foice para fora e o bico em gancho */
  const eixo = new THREE.CatmullRomCurve3([[0, -0.02], [0, -0.1], [-0.008, -0.2], [0.012, -0.27], [0.062, -0.35], [0.088, -0.45], [0.066, -0.55], [0.012, -0.61], [-0.03, -0.615]].map(([x, y]) => new THREE.Vector3(x, y, 0))), larg = t => t < 0.3 ? 0.017 : t < 0.5 ? 0.017 + (t - 0.3) / 0.2 * 0.021 : t < 0.8 ? 0.038 : 0.038 * (1 - (t - 0.8) / 0.2 * 0.85), A = [], B = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30, c = eixo.getPoint(t), d = eixo.getTangent(t), w = larg(t); A.push([c.x - d.y * w, c.y + d.x * w]); B.push([c.x + d.y * w, c.y - d.x * w]); }
  const bl = lam(A.concat(B.reverse()), 0.012, br); bl.rotation.y = Math.PI / 2; g.add(bl);
  g.add(mesh(cylG(0.017 * S, 0.019 * S, 0.13 * S, 10), esc, 0, 0.045 * S, 0)); g.add(mesh(cylG(0.021 * S, 0.021 * S, 0.02 * S, 10), ouro, 0, -0.022 * S, 0)); g.add(mesh(cylG(0.02 * S, 0.02 * S, 0.012 * S, 10), ouro, 0, 0.045 * S, 0)); g.add(mesh(cylG(0.03 * S, 0.02 * S, 0.03 * S, 10), ouro, 0, 0.122 * S, 0)); void brE;
  return W; }, 43696);

/* escudo: couro de boi malhado, reto embaixo e redondo em cima */
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bse = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'boi') return _bse(L, S, accM, trimM);
  const g = new THREE.Group(), w = 0.215, b = -0.4, o = 0.08, cy = 0, fit = (k, n = 26) => { const sh = new THREE.Shape(), W = w * k, y0 = b + w * (1 - k), yo = o; sh.moveTo(-W * S, y0 * S); sh.lineTo(W * S, y0 * S); sh.lineTo(W * 1.06 * S, yo * S); for (let i = 1; i <= n; i++) { const a = Math.PI * i / n; sh.lineTo(Math.cos(a) * W * 1.06 * S, (yo + Math.sin(a) * W * 1.05) * S); } sh.closePath(); return sh; };
  const curva = ge => { const p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - Math.pow(p.getX(i) / S, 2) * 0.55 * S); ge.computeVertexNormals(); return ge; };
  /* o couro em faixas, para acompanhar a curva */
  const face = (cont, z, m) => { const N = 14, M = 26, pos = [], idx = []; for (let i = 0; i <= M; i++) { const t = i / M, y = cont.y0 + (cont.y1 - cont.y0) * t, [a, c] = cont.lim(y); for (let j = 0; j <= N; j++) { const x = a + (c - a) * j / N; pos.push(x * S, (y + cy) * S, (z - x * x * 0.55) * S); } } for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const q = i * (N + 1) + j; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); const q = new THREE.Mesh(ge, m); q.castShadow = true; g.add(q); };
  const M = h => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: 0.95, envMapIntensity: 0.3, side: THREE.DoubleSide });
  const corpo = k => { const W = w * k, y0 = b + w * (1 - k), r = W * 1.05; return { y0, y1: o + r - 0.0005, lim: y => { const X = y <= o ? W * (1 + 0.06 * (y - y0) / (o - y0)) : W * 1.06 * Math.sqrt(Math.max(0, 1 - Math.pow((y - o) / r, 2))); return [-X, X]; } }; };
  g.add(mesh(curva(new THREE.ExtrudeGeometry(fit(1), { depth: 0.016 * S, bevelEnabled: true, bevelThickness: 0.005 * S, bevelSize: 0.006 * S, bevelSegments: 1 })), mat('#4a2e18', 'leather'), 0, 0, 0)); face(corpo(0.93), 0.0245, M('#e6d8bc'));
  /* manchas do pelo */
  const C = corpo(0.93), mancha = (x0, y0, rx, ry, f, h) => face({ y0: y0 - ry, y1: y0 + ry, lim: y => { const u = Math.sqrt(Math.max(0, 1 - Math.pow((y - y0) / ry, 2))), q = 0.022 * Math.sin(y * 34 + f), [a, c] = C.lim(y); return [Math.max(a, Math.min(c, x0 - rx * u + q)), Math.min(c, Math.max(a, x0 + rx * u + q))]; } }, 0.0262, M(h));
  mancha(-0.13, 0.13, 0.12, 0.13, 0, '#6e3a1c'); mancha(0.12, -0.06, 0.12, 0.12, 2, '#6e3a1c'); mancha(-0.1, -0.27, 0.11, 0.09, 4, '#6e3a1c'); mancha(0.1, 0.2, 0.055, 0.05, 1, '#8a5128'); mancha(0.13, -0.32, 0.06, 0.045, 3, '#8a5128');
  g.add(mesh(sphG(0.032 * S), mat(EG.cor.bronze, 'gold', { roughness: 0.4 }), 0, 0.03 * S, 0.026 * S)); return g; }; }
if (typeof heroLook === 'function' && typeof Nae !== 'undefined') Nae.gancho('heroLook', 'egito.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { if (String(skinId || '').split('~').includes('e8')) { L.shield = 'boi'; L.shieldC = '#b98a5a'; } } catch (e) { } return L; }, 43697);

/* focos na mão livre */
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') Object.assign(FOCO_DES, {
  foco_marfim(g, S) { const m = mat('#e6dcc0', 'bone'), e = mat('#6a5232', 'bone'), n = 22, sh = new THREE.Shape(), P = (t, r) => { const a = -0.95 + t * 1.9; return [(Math.cos(a) * r - 0.2) * S, (-0.16 + Math.sin(a) * r) * S]; }, w = t => 0.03 * (0.75 + 0.35 * Math.sin(t * Math.PI));
    for (let i = 0; i <= n; i++) { const q = P(i / n, 0.22 + w(i / n)); i ? sh.lineTo(...q) : sh.moveTo(...q); } for (let i = n; i >= 0; i--) sh.lineTo(...P(i / n, 0.22 - w(i / n))); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.01 * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.translate(0, 0, 0.035 * S); g.add(mesh(ge, m));
    for (let k = 1; k < 8; k++) { const t = k / 8, [x, y] = P(t, 0.22), o = mesh(boxG(0.034 * S, 0.006 * S, 0.004 * S), e, x, y, 0.05 * S); o.rotation.z = -0.95 + t * 1.9 + (k % 2 ? 0.5 : -0.5); g.add(o); } },
  foco_uas(g, S) { const t = mat('#2f8f8a', 'gem', { roughness: 0.4 }), o = mat(EG.cor.ouro, 'gold'); g.add(mesh(cylG(0.011 * S, 0.011 * S, 0.86 * S, 8), t, 0, -0.05 * S, 0.04 * S)); for (const s of [-1, 1]) { const f = mesh(cylG(0.006 * S, 0.009 * S, 0.1 * S, 6), o, s * 0.022 * S, 0.42 * S, 0.04 * S); f.rotation.z = -s * 0.45; g.add(f); }
    for (const y of [-0.4, -0.02, 0.36]) g.add(mesh(cylG(0.015 * S, 0.015 * S, 0.022 * S, 8), o, 0, y * S, 0.04 * S));
    const V = q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([0, -0.47, 0.04]), V([0, -0.52, 0.045]), V([0, -0.535, 0.085]), V([0, -0.505, 0.145])]), 12, 0.016 * S, 7), t)); for (const s of [-1, 1]) { const e = mesh(coneG(0.011 * S, 0.075 * S, 5), t, s * 0.016 * S, -0.575 * S, 0.035 * S); e.rotation.x = Math.PI + 0.35; g.add(e); } g.add(mesh(sphG(0.016 * S), o, 0, -0.5 * S, 0.15 * S)); },
  foco_thoth(g, S) { const m = mat('#4a2c16', 'wood'), o = mat(EG.cor.ouro, 'gold'), pa = mat('#dcc48c', 'cloth'), x0 = 0.105; for (const s of [-1, 1]) { g.add(mesh(cylG(0.026 * S, 0.026 * S, 0.27 * S, 12), pa, s * x0 * S, -0.16 * S, 0.06 * S)); g.add(mesh(cylG(0.012 * S, 0.012 * S, 0.34 * S, 8), m, s * x0 * S, -0.16 * S, 0.06 * S)); for (const y of [0.01, -0.33]) g.add(mesh(sphG(0.019 * S), o, s * x0 * S, y * S, 0.06 * S)); }
    g.add(mesh(boxG(0.2 * S, 0.25 * S, 0.004 * S), pa, 0, -0.16 * S, 0.075 * S)); const tinta = mat('#2a1c12', 'cloth'), verm = mat('#9a2a18', 'cloth'), luz = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffd870').convertSRGBToLinear(), emissive: new THREE.Color('#ffb020').convertSRGBToLinear(), emissiveIntensity: 1.3, roughness: 0.4 });
    for (let c = 0; c < 5; c++) for (let l = 0; l < 6; l++) { const u = (c * 7 + l * 5) % 4; g.add(mesh(boxG((0.008 + u * 0.004) * S, (0.02 - u * 0.004) * S, 0.003 * S), (c + l) % 5 === 0 ? verm : tinta, (-0.068 + c * 0.034) * S, (-0.06 - l * 0.036) * S, 0.079 * S)); }
    const olho = mesh(torG(0.026 * S, 0.006 * S, 6, 20), luz, 0, -0.16 * S, 0.086 * S); olho.scale.set(1.5, 0.8, 1); g.add(olho); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.012 * S, 10, 8), luz)).children.slice(-1)[0].position.set(0, -0.16 * S, 0.086 * S); } });

/* com saia curta as pernas são de pele */
if (typeof Nae !== 'undefined' && typeof pcaLook === 'function') Nae.gancho('pcaLook', 'egito.pele', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (P && L.skin && (/^pc_eg_/.test(P.pernas || '') || (P.tronco === 'pc_eg_leopardo' && !P.pernas))) R.legs = L.skin; } catch (e) { } return R; }, 43698);

/* peças 3D */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pv = P3 && P3.pv; if (!pv || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, raio, semEnfeite, semAba } = P3, { gs, malhaG, fita, manga, borda, pele, suave } = pv, PI = Math.PI, C = EG.cor, zc = -0.004; void MA;
  const bronze = t => t ? mt('aco', '#b4bac6') : mt('bronze', C.bronze), bronzeE = t => t ? mt('aco', '#6a7080') : mt('bronze', C.bronzeE), linho = () => mt('pano', C.linho, { roughness: 0.95 }), linhoE = () => mt('pano', C.linhoE, { roughness: 0.95 }), azul = () => mt('pano', C.azul, { roughness: 0.8 }), ouro = () => mt('ouro', C.ouro);

  /* escamas: fileiras sobrepostas, cada uma com a barra de baixo em meias-luas; rf(y, ângulo) dá o raio */
  const escamas = (rf, S, y0, y1, n, nEsc, o = {}) => { const K = 6, M = nEsc * K, pos = [], uv = [], idx = [], h = (y0 - y1) / n, z0 = o.z != null ? o.z : zc; let v0 = 0;
    for (let f = 0; f < n; f++) { const yT = y0 - f * h + h * 0.25, yB = y0 - (f + 1) * h - h * 0.12, des = f % 2 ? 0.5 : 0; for (let i = 0; i <= 3; i++) for (let j = 0; j <= M; j++) { const a = (j / K + des) / nEsc * 2 * PI, u = (j % K) / K * 2 - 1, fim = yB + h * 0.62 * (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.96))), y = yT + (fim - yT) * i / 3, r = rf(y, a) + 0.002 + i / 3 * 0.011 + 0.004 * (1 - u * u) * (i / 3); pos.push(r * Math.cos(a) * S, y * S, (z0 + r * Math.sin(a)) * S); uv.push(j / K * 0.5, f * 0.3 + i / 3 * 0.3); }
      for (let i = 0; i < 3; i++) for (let j = 0; j < M; j++) { if (o.corta) { const a = ((j + 0.5) / K + des) / nEsc * 2 * PI; if (o.corta(y0 - (f + 0.5) * h, a)) continue; } const q = v0 + i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } v0 = pos.length / 3; }
    return malhaG(pos, uv, idx); };
  /* raio do corpo lido de uma tabela, para as formas com muitos pontos */
  const tabela = (P, yB, yT, pernas, off) => { const RK = window.ROUPAK, M = 96, K = 36, T = []; for (let k = 0; k <= K; k++) T.push(RK.polarMax(RK.bodyPts(P, yB + (yT - yB) * k / K, !!pernas), zc, M)); return (y, a) => { const t = Math.max(0, Math.min(K - 0.001, (y - yB) / (yT - yB) * K)), k = Math.floor(t), u = t - k, x = ((a / (2 * PI) * M) % M + M) % M, j = Math.floor(x), w = x - j, L = q => (T[q][j] || 0.1) * (1 - w) + (T[q][(j + 1) % M] || 0.1) * w; return L(k) * (1 - u) + L(k + 1) * u + off(y, a); }; };

  /* braços, pernas e pés nus: usa o próprio corpo, com a cor da pele (as pernas mudam de cor na ficha, mais abaixo) */
  const braco = R => R.A.el.children.find(o => o.isMesh && !o.userData.peca), bracosNus = R => { const b = braco(R); if (b) for (const A of [R.A, R.B]) for (const o of A.sh.children) if (o.isMesh && !o.userData.peca) o.material = o.geometry.attributes.color ? b.material : b.userData.mat0 || b.material; };
  /* ponto da frente (ou de trás) do corpo em x e y, com folga */
  const frente = (P, x, y, f, tras) => { let z = 0.12; for (let k = 0; k < 4; k++) { const r = raio(P, y, Math.atan2(tras ? -z : z, x)); z = Math.sqrt(Math.max(0.0016, r * r - x * x)); } return (tras ? -1 : 1) * (z + f); };

  /* ---- cabeça ---- */
  /* capa da cabeça: cúpula que desce até fim(f), f = 0 na frente; faixa(i) separa as listras em dois materiais */
  const capa = (perf, fim, S, o = {}) => { const M = o.M || 84, N = o.N || 40, yT = perf[0][0], pos = [], uv = [], ix = [[], []], rr = y => { for (let i = 0; i < perf.length - 1; i++) { const [a, b] = perf[i], [c, d] = perf[i + 1]; if (y <= a && y >= c) return b + (d - b) * (a - y) / (a - c); } return perf[perf.length - 1][1]; };
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const f = -PI + j / M * 2 * PI, y = yT + (fim(f) - yT) * Math.pow(i / N, 0.8), r = rr(y) + (o.abre ? o.abre(f, y) : 0); pos.push(r * Math.sin(f) * S, y * S, (r * Math.cos(f) * 1.07 - 0.006) * S); uv.push(j / M * (o.u || 5), i / N * (o.v || 4)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; ix[o.faixa ? o.faixa(i, j) : 0].push(a, c, b, b, c, d); }
    return ix.filter(q => q.length).map(q => malhaG(pos, uv, q)); };
  const testa = (p, S, m, y, r = 0.155, t = 0.009) => p(aro(r, t, S, 44), m, 0, y * S, -0.006 * S, PI / 2, 0, 0, [1, 1.07, 1.5]);
  const CRANIO = [[0.172, 0], [0.168, 0.035], [0.152, 0.076], [0.122, 0.112], [0.08, 0.138], [0.03, 0.152], [-0.04, 0.154], [-0.12, 0.15], [-0.2, 0.15]];
  CB.pc_eg_toucado = (R, L, S, P) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = linho(), z = azul();
    const fim = f => { const a = Math.abs(f); return a < 0.8 ? 0.062 : a < 1.25 ? 0.062 - suave(a, 0.8, 1.25) * 0.242 : -0.18 - 0.03 * suave(a, 1.9, 2.8); }, abre = (f, y) => { const a = Math.abs(f), l = gs(a, 1.45, 0.55); return y < 0.06 ? l * 0.062 * suave(-y, -0.06, 0.1) + (a > 2 ? 0.02 * suave(-y, 0, 0.15) : 0) : 0; };
    const g = capa(CRANIO, fim, S, { abre, N: 48, faixa: i => i % 4 === 3 ? 1 : 0 }); p(g[0], m); p(g[1], z); testa(p, S, ouro(), 0.066);
    /* as duas abas que caem sobre o peito, acompanhando o corpo */
    for (const s of [-1, 1]) { const N2 = 30, K = 6, pos = [], uv = [], ix = [[], []]; for (let i = 0; i <= N2; i++) { const t = i / N2, y = -0.05 - t * 0.33, cx = s * (0.128 - 0.04 * suave(t, 0.1, 0.8)), w = 0.047 - 0.01 * t, zc2 = 0.052 + 0.062 * suave(t, 0, 0.35), zp = Math.max(zc2, t > 0.3 ? frente(P, cx, Math.min(0.5, 0.71 + y), 0.05) : 0); for (let j = 0; j <= K; j++) { const u = j / K * 2 - 1; pos.push((cx + u * w) * S, y * S, (zp - u * u * 0.012 - Math.max(0, s * u) * 0.014 * t) * S); uv.push(j / K, t * 3); } }
      for (let i = 0; i < N2; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + 1, c = a + K + 1; ix[i % 4 === 3 ? 1 : 0].push(a, c, b, b, c, c + 1); } p(malhaG(pos, uv, ix[0]), m); p(malhaG(pos, uv, ix[1]), z); }
    p(torno([[-0.36, 0.018], [-0.34, 0.03], [-0.2, 0.036], [-0.14, 0.05]], S, 12, 1, 2), m, 0, 0, -0.16 * S, 0.06); p(aro(0.037, 0.006, S, 14), z, 0, -0.205 * S, -0.165 * S, PI / 2); };
  CB.pc_eg_gorro = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = mt('acolchoado', '#ddd2b6', { roughness: 0.95 }), e = azul();
    const fim = f => { const a = Math.abs(f); return a < 0.75 ? 0.06 : a < 1.2 ? 0.06 - suave(a, 0.75, 1.2) * 0.14 : -0.08 - 0.05 * suave(a, 1.6, 2.6); }, perf = CRANIO.map(([y, r]) => [y * 1.04, r + 0.006]);
    const g = capa(perf, fim, S, { u: 6, v: 1, abre: f => 0.004 * Math.abs(Math.sin(f * 12)) }); p(g[0], m); testa(p, S, e, 0.064, 0.16, 0.01); p(bola(0.016, S, 10, 8), e, 0, 0.18 * S, -0.006 * S);
    for (const s of [-1, 1]) p(fita([[s * 0.15, -0.07, 0.03], [s * 0.13, -0.12, 0.07], [s * 0.07, -0.155, 0.11], [0, -0.165, 0.12]], 0.018, S), linhoE()); };
  CB.pc_eg_elmo = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = bronze(t), e = bronzeE(t), z = azul();
    const perf = [[0.262, 0], [0.256, 0.022], [0.236, 0.052], [0.2, 0.084], [0.15, 0.116], [0.095, 0.14], [0.04, 0.154], [-0.04, 0.157], [-0.2, 0.158]], fim = f => { const a = Math.abs(f); return a < 0.72 ? 0.055 : a < 1.15 ? 0.055 - suave(a, 0.72, 1.15) * 0.15 : -0.095 - 0.045 * suave(a, 1.5, 2.6); };
    const abre = (f, y) => y < 0 && Math.abs(f) > 1.9 ? -y * 0.3 : 0; p(capa(perf, fim, S, { abre, M: 96 })[0], m);
    /* barra do elmo: segue a linha de baixo */
    { const V = []; for (let i = 0; i < 64; i++) { const f = -PI + i / 64 * 2 * PI, y = fim(f), r = 0.158 + abre(f, y); V.push(new THREE.Vector3(r * Math.sin(f) * S, y * S, (r * Math.cos(f) * 1.07 - 0.006) * S)); } p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 110, 0.007 * S, 6, true), e); }
    p(torno([[0.0, 0.1575], [0.012, 0.16], [0.03, 0.1585]].map(([y, r]) => [y + 0.075, r - 0.006]), S, 36, 4, 0.4), t ? e : ouro(), 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.07]); p(bola(0.014, S, 10, 8), t ? e : ouro(), 0, 0.266 * S, -0.006 * S);
    /* duas fitas que caem do alto, como nos elmos pintados na tumba de Ramsés III */
    for (const s of [-1, 1]) { p(fita([[s * 0.008, 0.268, -0.01], [s * 0.028, 0.25, -0.09], [s * 0.042, 0.15, -0.162], [s * 0.05, 0, -0.205], [s * 0.056, -0.15, -0.235], [s * 0.064, -0.27, -0.25]], 0.036, S), s < 0 ? z : mt('pano', '#9a2f1c')); p(bola(0.016, S, 8, 6), ouro(), s * 0.064 * S, -0.277 * S, -0.25 * S, 0, 0, 0, [1, 1.3, 0.8]); } };
  CB.pc_eg_elmo_t = (R, L, S, P) => CB.pc_eg_elmo(R, L, S, P, 1);
  CB.pc_eg_trancah = (R, L, S) => { const { p } = novo(R.head, 'cabeca'), o = ouro(), h = mt('liso', '#1c1410', { roughness: 0.55 }); semAba(R, S); p(torno([[-0.012, 0.121], [0, 0.124], [0.012, 0.121]], S, 40, 4, 0.4), o, 0, 0.074 * S, -0.004 * S, 0.06, 0, 0, [1, 1, 1.16]);
    for (let k = 0; k < 10; k++) { const t = k / 9, y = 0.065 - k * 0.031; for (const d of [-1, 1]) p(bola(0.024 - t * 0.006, S, 8, 6), h, (0.124 + 0.02 * Math.sin(t * PI) - t * 0.004 + d * 0.007) * S, (y + (d > 0 ? 0.015 : 0)) * S, (0.02 + t * 0.03 + d * 0.009) * S, 0, 0, d * 0.5, [0.9, 1.15, 0.9]); } p(aro(0.022, 0.007, S, 14), o, 0.12 * S, -0.235 * S, 0.05 * S, PI / 2); p(bola(0.02, S, 8, 6), h, 0.12 * S, -0.262 * S, 0.052 * S, 0, 0, 0, [0.8, 1.4, 0.8]);
    for (const s of [-1, 0, 1]) { const f = p(new THREE.ConeGeometry(0.014 * S, 0.055 * S, 6), s ? mt('liso', C.turq) : o, s * 0.02 * S, 0.1 * S, 0.142 * S, -0.1, 0, -s * 0.5); void f; } };

  /* ---- tronco ---- */
  const tunica = (R, S, P, m, yB, curta) => { const { p } = novo(R.spine, 'tronco'); p(casca(P, S, 0.546, yB, (y, a) => 0.013 + (y < -0.1 ? 0.06 * (-0.1 - y) + 0.005 * Math.sin(a * 14) * Math.min(1, (-0.1 - y) / 0.2) : 0.002 * Math.sin(a * 7 + y * 18)), { u: 5, v: 6, N: 36, pernas: 1, pende: -0.12 }), m); p(torno([[0.53, 0.08], [0.552, 0.074]], S, 24, 3, 0.6), m, 0, 0, -0.006 * S); for (const A of [R.A, R.B]) manga(A, S, m, 0.084, 0.084, curta || -0.15); bracosNus(R); return p; };
  /* colar largo de contas, o usekh */
  const colar = (p, P, S, f, n = 4) => { const cs = [C.ouro, C.azul, C.turq, C.ouro, '#9a2f1c', C.azul], rf = tabela(P, 0.3, 0.546, 0, () => f), M = 72, K = n * 4, pos = [], uv = [], ix = []; for (let k = 0; k < n; k++) ix.push([]);
    /* em cada direção o colar sai do pescoço, passa pelo ombro e desce pelo peito; na frente ele é mais comprido */
    for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, sn = Math.sin(a), D = [[0.07, 0.566]]; const rt = rf(0.535, a); for (let q = 1; q <= 5; q++) { const t = q / 5, r = 0.07 + (rt - 0.07) * t; D.push([r, 0.566 - 0.028 * t * t + 0.004]); } for (let y = 0.525; y > 0.31; y -= 0.015) D.push([rf(y, a), y]);
      const tot = (0.066 + 0.023 * n) * (sn > 0 ? 0.86 + 0.34 * sn : 0.86 - 0.12 * sn); for (let i = 0; i <= K; i++) { let l = tot * i / K, q = 0; while (q < D.length - 2) { const d = Math.hypot(D[q + 1][0] - D[q][0], D[q + 1][1] - D[q][1]); if (l <= d) break; l -= d; q++; } const d = Math.hypot(D[q + 1][0] - D[q][0], D[q + 1][1] - D[q][1]) || 1, u = Math.min(1, l / d), r = D[q][0] + (D[q + 1][0] - D[q][0]) * u, y = D[q][1] + (D[q + 1][1] - D[q][1]) * u; pos.push(r * Math.cos(a) * S, y * S, (zc + r * sn) * S); uv.push(j / M * 14, i / 4 * 0.4); } }
    for (let j = 0; j < M; j++) for (let i = 0; i < K; i++) { const a = j * (K + 1) + i, b = a + 1, c = a + K + 1; ix[i >> 2].push(a, c, b, b, c, c + 1); } for (let k = 0; k < n; k++) p(malhaG(pos, uv, ix[k]), cs[k] === C.ouro ? ouro() : mt('liso', cs[k], { roughness: 0.45 })); };
  const faixa = (p, P, S, y0, y1, f, m) => p(casca(P, S, y0, y1, f, { N: 2, u: 8, v: 0.4 }), m);
  TR.pc_eg_tunica = (R, L, S, P) => { const p = tunica(R, S, P, linho(), -0.34); colar(p, P, S, 0.02, 2); faixa(p, P, S, -0.005, -0.06, 0.021, azul()); faixa(p, P, S, -0.026, -0.038, 0.025, ouro()); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[-0.135, 0.0855], [-0.152, 0.0865]], S, 22, 3, 0.2), azul()); };
  TR.pc_eg_corselete = (R, L, S, P) => { const p = tunica(R, S, P, linhoE(), -0.3), m = mt('pano', '#f0e9d6', { roughness: 0.85 }), n = 8, fo = (y, a) => 0.028 + 0.005 * Math.max(0, Math.sin(a));
    for (let k = n - 1; k >= 0; k--) { const y0 = 0.385 - k * 0.056; p(casca(P, S, y0, y0 - 0.066, (y, a) => fo(y, a) + 0.011 * (y0 - y) / 0.066, { N: 3, u: 5, v: 0.6 }), m); p(casca(P, S, y0 - 0.059, y0 - 0.0665, (y, a) => fo(y, a) + 0.0125, { N: 1, u: 8, v: 0.1 }), k % 2 ? azul() : linhoE()); }
    /* tiras largas cruzadas sobre os ombros */
    for (const s of [-1, 1]) { const pt = (x, y, f, tr) => [s * x, y, frente(P, x, y, f, tr)]; p(fita([pt(0.08, 0.345, 0.05, 1), pt(0.088, 0.42, 0.038, 1), pt(0.095, 0.49, 0.03, 1), [s * 0.098, 0.552, -0.03], [s * 0.098, 0.555, 0.03], pt(0.095, 0.49, 0.034), pt(0.088, 0.42, 0.042), pt(0.078, 0.345, 0.052)], 0.062, S, 40), m); p(bola(0.011, S, 8, 6), ouro(), s * 0.079 * S, 0.362 * S, (frente(P, 0.079, 0.362, 0.054)) * S); }
    colar(p, P, S, 0.03, 2); faixa(p, P, S, -0.04, -0.095, 0.052, mt('couro', C.couro)); };
  TR.pc_eg_cota = (R, L, S, P, t) => { const p = tunica(R, S, P, linho(), -0.36, -0.2), m = bronze(t), rf = tabela(P, -0.14, 0.52, 0, (y, a) => 0.022 + 0.006 * Math.max(0, Math.sin(a)) + (y < -0.05 ? (-0.05 - y) * 0.35 : 0));
    p(escamas(rf, S, 0.515, -0.13, 14, 26), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(escamas(y => y > 0.02 ? 0.07 : 0.092 + 0.02 * Math.max(0, -0.1 - y), S, 0.035, -0.19, 5, 13, { z: 0 }), m);
    colar(p, P, S, 0.044, 5); faixa(p, P, S, 0.0, -0.05, 0.046, t ? bronzeE(t) : mt('couro', '#5a2a1c')); faixa(p, P, S, -0.02, -0.032, 0.05, ouro()); };
  TR.pc_eg_cota_t = (R, L, S, P) => TR.pc_eg_cota(R, L, S, P, 1);
  /* pele de leopardo: manchas em roseta pintadas numa textura */
  let LEO = null; const leopardo = () => { if (LEO) return LEO; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); let q = 11; const r = () => (q = q * 16807 % 2147483647) / 2147483647; x.fillStyle = '#cf9a4e'; x.fillRect(0, 0, N, N); for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,70,20,.16)' : 'rgba(255,225,160,.16)'; x.fillRect(r() * N, r() * N, 1, 4); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const a = (i + (j % 2) * 0.5) * 42.67 + 10 + r() * 10, b = j * 42.67 + 12 + r() * 10; for (const dx of [0, -N]) for (const dy of [0, -N]) { x.fillStyle = 'rgba(150,90,30,.55)'; x.beginPath(); x.arc(a + dx, b + dy, 9, 0, 7); x.fill(); x.strokeStyle = '#2a180c'; x.lineWidth = 5.5; for (let k = 0; k < 3; k++) { const s = k * 2.1 + i; x.beginPath(); x.arc(a + dx, b + dy, 11, s, s + 1.35); x.stroke(); } } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if ('encoding' in t && THREE.sRGBEncoding != null) t.encoding = THREE.sRGBEncoding; return (LEO = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, envMapIntensity: 0.3, side: THREE.DoubleSide })); };
  TR.pc_eg_leopardo = (R, L, S, P) => { const p = tunica(R, S, P, linho(), -0.58, -0.17), m = leopardo(), o = ouro(), linha = a => 0.3 - 1.5 * Math.cos(a) * 0.17, barra = a => -0.3 - 0.1 * Math.max(0, Math.sin(a * 2 + 0.6)) - 0.05 * Math.cos(a * 3), rf = tabela(P, -0.5, 0.545, 1, (y, a) => 0.028 + 0.016 * suave(y, 0.38, 0.5) + 0.004 * Math.sin(a * 5 + y * 10)), cai = (y, a) => { let r = rf(y, a); if (y < -0.1) for (const q of [-0.1, -0.16, -0.22, -0.28, -0.34]) if (q > y) r = Math.max(r, rf(q, a) + 0.09 * (q - y)); return r; };
    { const M = 120, N = 60, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, y0 = Math.min(0.54, linha(a)), y = y0 + (barra(a) - y0) * i / N, r = cai(y, a); pos.push(r * Math.cos(a) * S, y * S, (zc + r * Math.sin(a)) * S); uv.push(j / M * 3, (0.54 - y) * 3.4); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } p(malhaG(pos, uv, idx), m); } colar(p, P, S, 0.034, 4); faixa(p, P, S, -0.01, -0.05, 0.036, o);
    /* a cabeça e as patas da pele pendem na frente */
    const z = raio(P, 0.1) + 0.05, cab = p(bola(0.052, S, 14, 10), m, 0.03 * S, 0.1 * S, z * S, 0, 0, 0, [0.95, 1.15, 0.5]); void cab; p(bola(0.026, S, 10, 8), mt('liso', '#e8d2a0'), 0.03 * S, 0.062 * S, (z + 0.018) * S, 0, 0, 0, [1.1, 0.8, 0.6]); p(bola(0.009, S, 8, 6), mt('liso', '#1c100a'), 0.03 * S, 0.073 * S, (z + 0.034) * S);
    for (const s of [-1, 1]) { p(bola(0.016, S, 8, 6), m, (0.03 + s * 0.042) * S, 0.152 * S, (z - 0.002) * S, 0, 0, 0, [1, 1, 0.4]); p(bola(0.0065, S, 8, 6), mt('liso', '#1c100a'), (0.03 + s * 0.02) * S, 0.108 * S, (z + 0.024) * S); p(fita([[s * 0.13, 0.02, z * 0.72], [s * 0.15, -0.1, z * 0.9], [s * 0.145, -0.24, z * 1.02]], 0.045, S), m); } };

  /* ---- pernas ---- */
  const chendite = (R, L, S, P, couro) => { const { p } = novo(R.spine, 'pernas'), m = linho(), n = 34, saia = (y, a) => 0.026 + 0.13 * Math.max(0, -0.08 - y) + 0.0045 * Math.sin(a * n) * Math.min(1, (-0.06 - y) / 0.06);
    p(casca(P, S, -0.045, -0.375, saia, { u: 5, v: 3, N: 22, M: 204, pernas: 1, pende: -0.1 }), m); p(casca(P, S, -0.362, -0.378, (y, a) => saia(y, a) + 0.003, { N: 1, M: 204, pernas: 1 }), azul());
    const z = y => { let r = 0; for (let q = Math.min(-0.045, y + 0.36); q > y - 0.0001; q -= 0.02) for (const a of [PI / 2, PI / 2 - 0.35, PI / 2 + 0.35]) r = Math.max(r, raio(P, q, a, 1) * (a === PI / 2 ? 1 : 0.96) + 0.13 * Math.max(0, -0.08 - q)); return r + 0.04; };
    if (couro) { const c = mt('couro', C.couro), e = mt('couro', C.couroE); p(casca(P, S, -0.035, -0.1, 0.034, { N: 2, u: 8, v: 0.5 }), c); p(casca(P, S, -0.062, -0.073, 0.039, { N: 1, u: 8, v: 0.2 }), ouro());
      const sh = new THREE.Shape(); sh.moveTo(-0.05 * S, 0); sh.lineTo(0.05 * S, 0); sh.quadraticCurveTo(0.085 * S, -0.16 * S, 0.06 * S, -0.27 * S); sh.lineTo(0, -0.32 * S); sh.lineTo(-0.06 * S, -0.27 * S); sh.quadraticCurveTo(-0.085 * S, -0.16 * S, -0.05 * S, 0); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.008 * S, bevelEnabled: true, bevelThickness: 0.003 * S, bevelSize: 0.004 * S, bevelSegments: 1 }), inc = -Math.atan2(z(-0.39) - z(-0.09), 0.3); p(ge, c, 0, -0.085 * S, (z(-0.09) + 0.006) * S, inc); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) p(bola(0.008, S, 8, 6), ouro(), s * (0.035 + k * 0.006) * S, (-0.13 - k * 0.055) * S, (z(-0.13 - k * 0.055) + 0.02) * S); p(caixa(0.006, 0.26, 0.006, S), e, 0, -0.22 * S, (z(-0.22) + 0.02) * S, inc); }
    else { faixa(p, P, S, -0.035, -0.08, 0.032, azul()); p(casca(P, S, -0.052, -0.062, 0.036, { N: 1, u: 8, v: 0.2 }), ouro());
      /* a ponta da frente, que abre para baixo, com a listra azul e ouro */
      const N = 10, tira = (w0, w1, x, f, mm) => { const pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, y = -0.07 - t * 0.325, w = w0 + (w1 - w0) * t; for (const s of [-1, 1]) { pos.push((x + s * w / 2) * S, y * S, (z(y) + f) * S); uv.push(s > 0 ? 1 : 0, t * 3); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } p(malhaG(pos, uv, idx), mm); }; tira(0.07, 0.16, 0, 0.005, m); tira(0.034, 0.05, 0, 0.011, azul()); tira(0.01, 0.014, 0, 0.0155, ouro()); } };
  PN.pc_eg_chendite = (R, L, S, P) => chendite(R, L, S, P, 0);
  PN.pc_eg_chenditec = (R, L, S, P) => chendite(R, L, S, P, 1);
  PN.pc_eg_saiote = (R, L, S, P, t) => { const { p } = novo(R.spine, 'pernas'), m = bronze(t), rf = tabela(P, -0.5, -0.04, 1, y => 0.03 + 0.13 * Math.max(0, -0.08 - y)), base = rf, mx = []; for (let k = 0; k <= 24; k++) { const y = -0.04 - k * 0.02; mx.push(y); }
    /* a saia nunca volta para dentro: usa o raio maior das alturas de cima */
    const cai = (y, a) => { let r = base(y, a); if (y < -0.12) for (const q of [-0.12, -0.18, -0.24, -0.3, -0.36]) if (q > y) r = Math.max(r, base(q, a) + 0.06 * (q - y)); return r; }; p(casca(P, S, -0.05, -0.46, (y, a) => 0.018 + 0.12 * Math.max(0, -0.08 - y), { N: 14, pernas: 1, pende: -0.1 }), linhoE()); p(escamas(cai, S, -0.05, -0.47, 9, 28), m); };
  PN.pc_eg_saiote_t = (R, L, S, P) => PN.pc_eg_saiote(R, L, S, P, 1);

  /* ---- pés ---- */
  const peNu = (R) => { const b = braco(R), m = b && (b.userData.mat0 || b.material); if (m) for (const G0 of [R.LA, R.LB]) { const f = G0.ft.children.find(o => o.isMesh && !o.userData.peca); if (!f) continue; const bota = f.material; f.material = m; for (const o of G0.kn.children) if (o.isMesh && !o.userData.peca && (o.userData.mat0 || o.material) === bota) o.visible = false; } };
  const sandalia = (R, L, S, sola, tira, o = {}) => { peNu(R, L, S); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), sh = new THREE.Shape(), c = [[0.034, -0.062], [0.036, 0], [0.05, 0.08], [0.048, 0.13], [0.026, 0.166], [0, 0.176]]; c.forEach(([x, z], i) => i ? sh.lineTo(x * S, z * S) : sh.moveTo(x * S, z * S)); c.slice().reverse().forEach(([x, z]) => sh.lineTo(-x * S, z * S)); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: (o.alt || 0.014) * S, bevelEnabled: true, bevelThickness: 0.003 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.rotateX(PI / 2); b.p(ge, sola, 0, -0.014 * S, 0);
      const V = q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S), tubo = L2 => b.p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L2.map(V)), 16, (o.t || 0.006) * S, 6), tira); for (const s of [-1, 1]) tubo([[s * 0.046, -0.014, -0.005], [s * 0.042, 0.03, 0.02], [s * 0.016, 0.044, 0.072], [0, 0.018, 0.135]]); b.p(aro(0.043, o.t || 0.006, S, 20), tira, 0, 0.045 * S, -0.004 * S, PI / 2 - 0.12); } };
  PS.pc_eg_papiro = (R, L, S) => sandalia(R, L, S, mt('pano', C.papiro), mt('pano', '#8a8a44'));
  PS.pc_eg_sandalias = (R, L, S) => { const c = mt('couro', C.couro); sandalia(R, L, S, mt('couro', C.couroE), c, { t: 0.008, alt: 0.018 }); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); for (let k = 0; k < 3; k++) a.p(aro(0.047 - k * 0.002, 0.005, S, 20), c, 0, (-0.27 - k * 0.045) * S, 0.002 * S, PI / 2 + (k % 2 ? 0.16 : -0.16)); } };
  PS.pc_eg_reforcadas = (R, L, S, P, t) => { const c = mt('couro', t ? '#4a3524' : C.couro), m = bronze(t); sandalia(R, L, S, mt('couro', C.couroE), c, { t: 0.009, alt: 0.024 }); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); a.p(torno([[-0.15, 0.071], [-0.24, 0.062], [-0.32, 0.053], [-0.4, 0.049], [-0.43, 0.052]], S, 24, 2, 3), c); for (const y of [-0.17, -0.29, -0.41]) a.p(aro(y > -0.2 ? 0.0705 : y > -0.3 ? 0.058 : 0.052, 0.0055, S, 22), t ? bronzeE(t) : ouro(), 0, y * S, 0, PI / 2);
      for (let k = 0; k < 4; k++) b.p(new THREE.SphereGeometry(0.05 * S, 14, 8, 0, 2 * PI, 0, PI * 0.5), m, 0, (0.034 - k * 0.009) * S, (0.02 + k * 0.034) * S, 0.5, 0, 0, [0.98 - k * 0.04, 0.45, 0.62]); } };
  PS.pc_eg_reforcadas_t = (R, L, S, P) => PS.pc_eg_reforcadas(R, L, S, P, 1);
  P3.pe = { capa, escamas, tabela, colar, frente, braco, bracosNus, tunica, testa, faixa, CRANIO };   /* v1.364: as mesmas ferramentas para os Celtas */
})();
