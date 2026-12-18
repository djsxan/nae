/* Equipamento histórico, entrega 1 (base, v1.360.0): veios de cobre e estanho no mapa (estanho só longe), coleta com picareta,
   o Hrodgar vende os dois, bronze como material, escudos em 3 tamanhos (desgaste proporcional), proteção própria da peça,
   nomes históricos com os mesmos números, textos corrigidos, conjunto pelo nome, linha de povo na descrição. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad();
  /* 1. veios */
  ok(VEIOS_N.cobre >= 40 && VEIOS_N.estanho >= 8, 'veios no mapa: ' + VEIOS_N.cobre + ' de cobre, ' + VEIOS_N.estanho + ' de estanho');
  let longe = true, perto = 0; for (let i = 0; i < WORLD.obj.length; i++) { const o = WORLD.obj[i]; if (o !== O.VEIO_ESTANHO && o !== O.VEIO_COBRE) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), d = Math.hypot(x - CENTER, y - CENTER); if (o === O.VEIO_ESTANHO && d <= VEIO.estanho.longe) longe = false; if (d < 45) perto++; }
  ok(longe && !perto, 'estanho só longe da cidade, e nenhum veio dentro dela');
  ok(gatherOf(O.VEIO_COBRE).item === 'cobre' && gatherOf(O.VEIO_ESTANHO).item === 'estanho' && gatherOf(O.VEIO_COBRE).tool === 'pickaxe', 'veios se quebram com picareta e dão cobre e estanho');
  ok(BLOCKING.has(O.VEIO_COBRE) && BLOCKING.has(O.VEIO_ESTANHO), 'veio é sólido como a rocha');
  ok(TRADE.smith.sell.cobre > 0 && TRADE.smith.sell.estanho > 0 && LOOT.cobre.price === 4 && LOOT.estanho.price === 12, 'o Hrodgar vende cobre (4) e estanho (12)');
  ok(PCA.mat.bronze && PCA.mat.bronze.prot === PCA.mat.ferro.prot && Math.abs(PCA.mat.bronze.kg - PCA.mat.ferro.kg * 1.1) < 1e-9, 'bronze protege como o ferro e pesa 10% a mais');
  /* 2. escudos */
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B;
  B.inv.esc_broquel = 1; B.eq = B.eq || {}; B.eq.secundaria = 'esc_broquel'; B.sheathed = false; B.shieldHp = 100; shieldWear(B, 8); const pq = 100 - B.shieldHp;
  B.inv.esc_ferro = 1; B.eq.secundaria = 'esc_ferro'; B.shieldHp = 100; shieldWear(B, 8); const gr = 100 - B.shieldHp;
  ok(Math.abs(pq - 10) < 0.01 && Math.abs(gr - 100 * 8 / 140) < 0.01, 'escudo pequeno (80) gasta 10% num golpe de 8; o grande (140) gasta ' + gr.toFixed(1) + '%');
  ok(/pequeno: 80 pontos/.test(LOOT.esc_broquel.desc) && /grande: 140 pontos/.test(LOOT.esc_ferro.desc), 'a descrição diz o tamanho e os pontos');
  /* 3. nomes, números e textos */
  ok(LOOT.wp_waraxe.name === 'Machado dinamarquês' && WEAPONS.waraxe.n === 'Machado dinamarquês' && WEAPONS.waraxe.dmg === 1.12, 'machado vira Machado dinamarquês com os mesmos números');
  ok(LOOT.wp_sword.name === 'Espada de armar' && LOOT.wp_dagger.name === 'Misericórdia' && PCA.p.pc_elmo_aberto[2] === 'Spangenhelm' && LOOT.pc_elmo_aberto.name === 'Spangenhelm', 'espada, adaga e elmo aberto com nome histórico');
  ok(/bate 12% mais/.test(LOOT.wp_waraxe.desc) && /bate 15% mais/.test(LOOT.wp_greatsword.desc), 'machado e espadão dizem 12% e 15%');
  ok(CLASSES.knight.passive.name !== 'Pele de Aço' && !/30% menos dano/.test(CLASSES.knight.passive.desc), 'o Cavaleiro não cita mais a Pele de Aço');
  ok(LOOT.wp_spear.icon !== '🏹', 'o ícone da lança não é mais um arco');
  ok(/Normandos/.test(LOOT.pc_cota.desc) && /Real/.test(LOOT.pc_cota.desc) && /século XI/.test(LOOT.pc_cota.desc), 'a descrição leva povo, época e a marca Real');
  /* 4. conjunto e proteção própria */
  ok(histConjunto({ cabeca: 'pc_elmo_fechado_aco', tronco: 'pc_peitoral_aco', pernas: null, pes: 'pc_grevas_aco', maos: 'pc_manoplas_aco' }) === null, 'sem as 5 peças, não há conjunto');
  HIST.t1 = HIST.t2 = HIST.t3 = HIST.t4 = HIST.t5 = { conjunto: 'Teste' }; ok(histConjunto({ cabeca: 't1', tronco: 't2', pernas: 't3', pes: 't4', maos: 't5' }) === 'Teste', 'as 5 peças do mesmo conjunto dão o nome');
  B.peca = B.peca || {}; const k = pc4Peca(B, 'tronco'); PCA.prot[k] = PCA.mat[PCA.p[k][1]].prot * 0.5; const P1 = pcaProt(B, 'tronco'); delete PCA.prot[k]; const P0 = pcaProt(B, 'tronco');
  ok(P0 === 0 || Math.abs(P1 - P0 * 0.5) < 1e-9, 'proteção própria da peça substitui a do material (' + P0 + ' → ' + P1 + ')');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
