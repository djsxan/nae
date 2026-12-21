/* Inventário, etapa 3 (v1.258): peças de armadura em 5 espaços, kit das guildas, aparência pelas peças (a armadura sai
   da skin), lojas. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
if (process.env.EXTRA) J.run(require('fs').readFileSync(process.env.EXTRA, 'utf8'));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], falas = [], todos = [];
  Net.toOne = (id, m) => { if (m) rec.push(m); }; Net.toAll = m => { if (m) todos.push(m); }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t);
  initNpcs(); estateLoad();
  const orig = k => !/^pc_elmo_(aberto|nasal|fechado)_t$/.test(k) && !/^pc_(casa_|rm_|gr_|eg_|ce_|nd_|fr_|bz_|nm_|cr_|pv_|tg_|sg_|mg_|ml_|kr_|tm_|rj_|ot_|sf_|jp_|mi_|gl_|ku_|ct_|ax_|mn_|et_|bn_|zu_|my_|az_|in_|tp_|mp_|lk_|bracad)/.test(k); ok(Object.keys(PCA.p).filter(orig).length === 23 && PCA.porEsp.cabeca.filter(orig).length === 6 && PCA.porEsp.tronco.filter(orig).length === 6 && PCA.porEsp.pernas.filter(orig).length === 3 && PCA.porEsp.pes.filter(orig).length === 4 && PCA.porEsp.maos.filter(orig).length === 4, '19 formas (23 peças com as de aço) em cabeça, tronco, pernas, pés e mãos');
  ok(LOOT.pc_capuz.price === 20 && LOOT.pc_cota.price === 140 && LOOT.pc_grevas.price === 90 && LOOT.pc_peitoral_aco.price === 320 && LOOT.pc_cota.kg === 4 && LOOT.pc_luvas_couro.kg === 1, 'preço e peso por material; tronco e pernas o dobro');
  const novo = (id, cls, voc) => { const p = { id, name: id, cls, voc, lvl: 2, x: 300, y: 300, inv: {}, gold: 500, hp: 80, maxHp: 100, prof: {}, feats: {}, buffs: {}, pots: { hp: 0, mp: 0, band: 0 }, pk: { sz: 'saco', sk: 'rustico' }, color: '#888', skin: SKINS[cls][0].id, outfit: voc ? null : 'cas' }; S.players[id] = p; return p; };
  /* kits */
  const kn = novo('kn', 'knight', 1); ok(pcaKit(kn) && kn.eq.tronco === 'pc_cota' && kn.eq.cabeca === 'pc_elmo_aberto' && kn.eq.pes === 'pc_grevas' && kn.inv.pc_cota === 1, 'cavaleiro recebe e veste cota de malha, elmo aberto e grevas de ferro');
  ok(!pcaKit(kn) && kn.inv.pc_cota === 1, 'o kit vem uma vez só'); const ar = novo('ar', 'archer', 1); pcaKit(ar); ok(ar.eq.tronco === 'pc_corselete' && ar.eq.pernas === 'pc_perneiras' && ar.eq.maos === 'pc_luvas_couro' && ar.eq.cabeca === 'pc_gorro' && ar.eq.pes === 'pc_botas', 'arqueiro: corselete, perneiras, luvas, gorro e botas de couro');
  const mg = novo('mg', 'mage', 1); pcaKit(mg); ok(mg.eq.tronco === 'pc_manto' && mg.eq.cabeca === 'pc_capuz' && mg.eq.pes === 'pc_sapatos', 'mago: manto, capuz e sapatos'); const pl = novo('pl', 'knight', 0); ok(!pcaKit(pl) && !pl.inv.pc_cota, 'plebeu não recebe kit');
  ok(Object.keys(kn.inv).length === 3 && invCap(kn) === invCap(Object.assign({}, kn, { eq: null })) + 3, 'peça vestida não ocupa a mochila');
  /* pelo olá de verdade: herói novo é plebeu e não recebe kit; quem já tinha vocação recebe */
  { const _st = setTimeout; setTimeout = f => { try { f(); } catch (e) { } return 0; }; try { hostOnClient('n1', { t: 'hello', name: 'Novato', cls: 'knight', skin: '', ver: VERSION }); hostOnClient('n2', { t: 'hello', name: 'Veterana', cls: 'archer', lvl: 6, voc: 1, skin: '', ver: VERSION }); } finally { setTimeout = _st; }
    const a = S.players.n1, b = S.players.n2; ok(a && a.voc === 0 && !a.inv.pc_cota && !(a.eq && a.eq.tronco) && !(a.feats && a.feats.pck), 'herói novo entra como plebeu e não recebe kit de guilda'); ok(b && b.voc === 1 && b.inv.pc_corselete === 1 && b.eq.tronco === 'pc_corselete', 'quem já tinha vocação recebe o kit ao entrar'); }
  /* vestir e tirar */
  const eq = (id, o) => hostOnClient(id, Object.assign({ t: 'eq' }, o)); kn.inv.pc_peitoral = 1; kn.inv.pc_capuz = 1;
  eq('kn', { a: 'poe', s: 'tronco', k: 'pc_peitoral' }); ok(kn.eq.tronco === 'pc_peitoral', 'trocar a peça do tronco'); falas.length = 0; eq('kn', { a: 'poe', s: 'tronco', k: 'pc_capuz' }); ok(kn.eq.tronco === 'pc_peitoral' && falas.length, 'capuz não vai no tronco');
  eq('kn', { a: 'poe', s: 'cabeca', k: 'pc_capuz' }); ok(kn.eq.cabeca === 'pc_capuz', 'qualquer um veste qualquer peça (cavaleiro de capuz)'); eq('kn', { a: 'tira', s: 'pes' }); ok(!kn.eq.pes && kn.inv.pc_grevas === 1, 'tirar devolve à mochila');
  delete kn.inv.pc_peitoral; ivRec(kn); ok(!kn.eq.tronco, 'vendeu a peça: o espaço esvazia');
  pl.inv.pc_gibao = 1; eq('pl', { a: 'poe', s: 'tronco', k: 'pc_gibao' }); ok(pl.eq.tronco === 'pc_gibao', 'plebeu veste peças');
  /* o que os outros veem */
  ok(/^[0-9a-z]{5}$/.test(pcaVis(kn)) && pcaDeCode(pcaVis(kn)).cabeca === 'pc_capuz' && !pcaDeCode(pcaVis(kn)).tronco, 'código do desenho ida e volta'); ok(pinfo(kn).pcs === pcaVis(kn), 'a ficha pública leva as peças');
  ok(pcaVis(pl) === pcaCode(pl.eq) && pcaVis(pl) !== '00000', 'plebeu com peça: as peças aparecem'); delete pl.inv.pc_gibao; ivRec(pl); ok(pcaVis(pl) === '', 'plebeu sem peça: continua com a roupa comum');
  mg.outfit = 'cas'; ok(pcaVis(mg) === '', 'de roupa casual, aparece a casual'); mg.outfit = null; ok(pcaVis(mg) !== '', 'de volta à armadura, aparecem as peças');
  const nu = novo('nu', 'knight', 1); nu.feats.pck = 1; ivRec(nu); ok(pcaVis(nu) === '00000', 'vocação sem peça nenhuma: código da roupa de baixo');
  /* aparência */
  const L0 = heroLook('knight', SKINS.knight[0].id, '#8b2e2e'), L1 = heroLook('knight', SKINS.knight[0].id + '~p00000', '#8b2e2e');
  ok(L0.armor === 'plate' && L1.armor === 'tunic' && L1.head === 'none' && L1.pcaOn === 1, 'sem peças: a armadura da skin sai e fica a roupa de baixo');
  const L2 = heroLook('knight', SKINS.knight[0].id + '~p' + pcaCode({ cabeca: 'pc_elmo_fechado', tronco: 'pc_peitoral_aco', pernas: 'pc_coxotes', pes: 'pc_grevas', maos: 'pc_manoplas' }), '#8b2e2e');
  ok(L2.head === 'none' && L2.pc3.cabeca === 'pc_elmo_fechado' && L2.pc3 && L2.pc3.tronco === 'pc_peitoral_aco' && L2.pc3.maos === 'pc_manoplas' && L2.pc3.pes === 'pc_grevas' && L2.armor === 'tunic',   /* v1.353: quem dá a forma é a peça em 3D (js/pecas3d.js); por baixo fica o forro */
    'placas completas: peitoral, elmo fechado, manoplas e grevas no desenho');
  const L3 = heroLook('mage', SKINS.mage[0].id + '~p' + pcaCode({ tronco: 'pc_manto', cabeca: 'pc_capuz' }), '#3a5a8a'); ok(L3.armor === 'robe' && L3.head === 'hood', 'manto e capuz');
  const L4 = heroLook('archer', SKINS.archer[0].id + '~p' + pcaCode({ tronco: 'pc_corselete', cabeca: 'pc_elmo_nasal' }), '#3a5a8a'); ok(L4.head === 'none' && L4.pc3 && L4.pc3.tronco === 'pc_corselete' && L4.pc3.cabeca === 'pc_elmo_nasal', 'corselete e elmo de nasal');
  ok(JSON.stringify(L1.skin) === JSON.stringify(L0.skin) && JSON.stringify(L1.hair) === JSON.stringify(L0.hair), 'rosto, pele e cabelo continuam os da skin');
  const P = heroPoseFor({ cls: 'knight', skin: SKINS.knight[0].id, dir: 0, stb: 2097152, cas: 'm7a2a3ae8d8b8', pcs: '12000' }, 0); ok(P.pc === '12000' && !P.cas, 'no desenho, as peças valem sobre a roupa casual antiga quando o anfitrião manda o código');
  /* lojas */
  ok(TRADE.st_tailor.sell.pc_capuz > 0 && TRADE.st_tailor.sell.pc_corselete > 0 && !TRADE.st_tailor.sell.pc_cota, 'Alfaiataria vende pano e couro'); ok(TRADE.smith.sell.pc_cota > 0 && TRADE.smith.sell.pc_elmo_fechado > 0 && !TRADE.smith.sell.pc_peitoral_aco && !TRADE.smith.sell.pc_gibao, 'Forja vende malha e ferro; o aço não se compra');
  /* tela */
  G.eq = JSON.parse(JSON.stringify(ar.eq)); G.eq.pes = null; const E = invqEstado(Object.assign({}, ar, { shea: true, stb: 0 })); ok(E.tronco.on && /Corselete/.test(E.tronco.t) && E.pernas.on && /Perneiras/.test(E.pernas.t) && E.pes.vazio && /Descalço/.test(E.pes.t), 'a tela mostra as peças nos cinco espaços');
  ok(ivEscolhas(Object.assign({}, ar, { inv: Object.assign({ pc_botas: 1, pc_capuz: 1 }, ar.inv) }), 'pes').join() === 'pc_botas', 'cada espaço oferece só as peças dele');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
