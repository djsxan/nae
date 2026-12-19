/* Roma (v1.361.0, entrega 2 do equipamento histórico): 3 conjuntos com preços e proteções do degrau, versões temperadas,
   traços (recruta mais barato, hamata segura o golpe no braço, segmentata 50% e desgasta mais), receitas, gládio e spatha,
   escudos em tamanhos, focos do Mago (ordem e elemento Fogo), lojas e conjunto pelo nome. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad();
  /* 1. peças */
  const elite = ['pc_rm_galico', 'pc_rm_segmentata', 'pc_rm_cingulo', 'pc_rm_grevas', 'pc_rm_manica'], soma = L => L.reduce((s, k) => s + LOOT[k].price, 0);
  ok(soma(elite) === 630, 'conjunto de elite completo custa 630 (' + soma(elite) + ')');
  ok(soma(elite.map(k => k + '_t')) === 1120, 'temperado completo custa 1.120 (' + soma(elite.map(k => k + '_t')) + ')');
  ok(LOOT.pc_rm_tunica.price === 72 && LOOT.pc_rm_lobo.price === 36 && LOOT.pc_bracadeiras.price === 45, 'recruta romano 20% mais barato (túnica 72, capuz 36); as braçadeiras, comuns, não');
  ok(LOOT.pc_rm_grevas.kg === 2.75 && LOOT.pc_rm_montefortino.kg === 2.2, 'bronze pesa 10% a mais');
  const ef = k => PCA.prot[k] != null ? PCA.prot[k] : PCA.mat[PCA.p[k][1]].prot; ok(ef('pc_rm_tunica') === 0.2 && ef('pc_rm_montefortino') === 0.3 && ef('pc_rm_segmentata') === 0.5 && ef('pc_rm_segmentata_t') === 0.6 && ef('pc_rm_galico_t') === 0.55 && ef('pc_rm_galico') === 0.45 && ef('pc_rm_toga') === 0.1, 'proteção do degrau: túnica 20%, Montefortino 30%, segmentata 50% (temperada 60%), gálico temperado 55%');
  ok(Object.keys(PCA.p).filter(k => /^pc_(rm_|bracadeiras)/.test(k)).length === 20 && PCA.esp.every(e => PCA.porEsp[e].length <= 1295), '20 peças novas, e cada espaço ainda cabe no código');
  ok(pcaDeCode(pcaCode({ tronco: 'pc_rm_segmentata_t', cabeca: 'pc_rm_galico', pes: 'pc_rm_grevas' })).tronco === 'pc_rm_segmentata_t', 'o código da peça na ficha vai e volta');
  /* 2. conjuntos */
  ok(histConjunto({ cabeca: 'pc_rm_montefortino', tronco: 'pc_rm_hamata', pernas: 'pc_rm_saiote', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' }) === 'Legionário da República', 'as 5 peças dão Legionário da República');
  ok(histConjunto({ cabeca: 'pc_rm_lobo', tronco: 'pc_rm_tunica', pernas: 'pc_rm_faixas', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' }) === 'Recruta de Roma', 'cáligas e braçadeiras servem aos dois conjuntos');
  ok(histConjunto({ cabeca: 'pc_rm_galico', tronco: 'pc_rm_hamata', pernas: 'pc_rm_saiote', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' }) === null, 'misturado não é conjunto');
  /* 3. traços */
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const B = S.players.B; B.eq = Object.assign(B.eq || {}, { v: 1 });
  B.inv.pc_rm_hamata = 1; B.eq.tronco = 'pc_rm_hamata'; RM_VIT = B; let maos = 0; for (let i = 0; i < 400; i++) { const pt = pickPart({}); if (/^hand/.test(pt)) maos++; } RM_VIT = null; let maos0 = 0; for (let i = 0; i < 400; i++) if (/^hand/.test(pickPart({}))) maos0++;
  ok(maos === 0 && maos0 > 5, 'com a lorica hamata o golpe no braço não escapa para a mão (' + maos + ' x ' + maos0 + ' sem ela)');
  const _r = Math.random; B.inv.pc_rm_segmentata = 1; B.eq.tronco = 'pc_rm_segmentata'; B.eq.d = {}; Math.random = () => 0.1; pc4Gasta(B, 'chest'); const dS = pc4Dur(B, 'pc_rm_segmentata'); Math.random = () => 0.9; B.eq.d = {}; pc4Gasta(B, 'chest'); const dS2 = pc4Dur(B, 'pc_rm_segmentata'); Math.random = _r;
  ok(dS === 98 && dS2 === 99, 'a segmentata desgasta 30% mais rápido (às vezes 2 pontos por golpe)');
  ok(Math.abs(pcaProt(B, 'chest') - 0.5) < 1e-9, 'vestida, a segmentata protege 50%');
  /* 4. receitas */
  const R1 = pc4Receita('pc_rm_segmentata'), R2 = pc4Receita('pc_rm_montefortino'), R3 = pc4Receita('pc_rm_segmentata_t'), R4 = pc4Receita('pc_rm_tunica');
  ok(R1.need.ore === 12 && R1.nv === 3 && R2.need.cobre === 3 && R2.need.estanho === 1 && R3.need.ore === 18 && R3.need.gem === 2 && R3.nv === 5 && R4.need.pano === 4 && R4.onde === 'st_tailor', 'receitas: segmentata 12 minérios, Montefortino cobre e estanho, temperada com gema (Ferreiro 5), túnica na Alfaiataria');
  /* 5. armas */
  ok(WEAPONS.gladio && WEAPONS.spatha && wpnBase('gladio') === 'sword' && COMBO_SEQ.gladio === COMBO_SEQ.sword && FORJA.gladio && FORJA.spatha, 'gládio e spatha: golpes da espada, forjam-se na bigorna');
  B.inv.wp_gladio = 1; hostOnClient('B', { t: 'wpn', k: 'gladio' }); ok(B.wpn === 'gladio', 'empunha o gládio');
  { const _r = Math.random; Math.random = () => 0.5; const d = k => { B.atk = { k }; const v = roll(B, 1).dmg; return v; }; const st = d('stab'), ov = d('over'); B.atk = null; B.inv.wp_spatha = 1; hostOnClient('B', { t: 'wpn', k: 'spatha' }); B.atk = { k: 'over' }; const pe = roll(B, 10).dmg; B.cav = 'x'; const ca = roll(B, 10).dmg; B.cav = null; B.atk = null; Math.random = _r;
    ok(st > ov * 1.2, 'gládio: a estocada bate mais (' + st + ' x ' + ov + ' no golpe de cima)'); ok(ca > pe, 'spatha: bate mais a cavalo (' + pe + ' → ' + ca + ')'); }
  ok(execBlade('gladio') && execBlade('spatha') && !execBlade('pilo') && !execBlade('fist'), 'gládio e spatha cortam como lâmina (decepam no golpe carregado); o pilo não');
  ok(typeof HAB === 'undefined' || ['gladio', 'spatha', 'pilo'].every(k => HAB.grupos[0][2].includes(k)), 'as armas novas aparecem na aba Habilidades');
  /* 6. escudos e focos */
  ok(ESC_DE.esc_parma === 'pequeno' && ESC_DE.esc_oval === 'grande' && ESC_DE.esc_scutum === 'grande' && ESC_IT.esc_scutum.n === 5, 'parma pequena; oval e retangular grandes');
  hostOnClient('M', { t: 'hello', name: 'Maga', cls: 'mage', lvl: 10, skin: '', ver: VERSION }); const M = S.players.M; M.inv.wand = 1; M.inv.foco_tabua = 1;
  ok(wandOf(M) === 'foco_tabua', 'com varinha entalhada e tábua de maldição, o Mago usa a tábua (mais forte)'); ok(varEl(M) === 'fire', 'o foco romano dá o elemento Fogo');
  M.inv.wand_arcane = 1; ok(wandOf(M) === 'wand_arcane', 'a varinha arcana continua acima'); ok(pinfo(M).fco === 0, 'só foco aparece na mão'); delete M.inv.wand_arcane; ok(pinfo(M).fco === 2, 'a tábua vai na ficha para aparecer na mão');
  /* 7. lojas */
  ok(TRADE.st_arms.sell.pc_rm_hamata && TRADE.st_arms.sell.esc_scutum && TRADE.st_arms.sell.wp_pilo && !TRADE.st_arms.sell.pc_rm_segmentata, 'Armaria: recruta, soldado, escudos e pilos; elite não');
  ok(TRADE.smith.sell.wp_gladio && TRADE.smith.sell.pc_rm_segmentata && !TRADE.smith.sell.pc_rm_segmentata_t, 'Forja: gládio, spatha e elite; temperada só fabricada');
  ok(TRADE.st_tailor.sell.pc_rm_toga && TRADE.st_arcane.sell.foco_tabua && !TRADE.st_arcane.sell.foco_sibilinos && CARVE.foco_sibilinos, 'toga na Alfaiataria, focos na Arcanos, Livros Sibilinos só entalhados');
  ok(/Roma/.test(LOOT.pc_rm_segmentata.desc) && HIST.foco_sibilinos.marca === 'Lenda' && HIST.wp_gladio.povo === 'roma', 'fichas históricas: povo Roma, Livros Sibilinos são Lenda');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
