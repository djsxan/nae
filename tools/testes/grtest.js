/* Grécia (v1.362.0, entrega 3 do equipamento histórico): preços e proteções do degrau, conjuntos, temperadas, receitas,
   dory (estocada firme atrás do escudo), xiphos, kopis, botas que aceleram o passo, escudos, focos de Ar e lojas. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { };
  initNpcs(); estateLoad();
  const el = ['pc_gr_corintio', 'pc_gr_couraca', 'pc_gr_pterugesc', 'pc_gr_cnemidesa', 'pc_bracad_bronze'], soma = L => L.reduce((s, k) => s + LOOT[k].price, 0), ef = k => PCA.prot[k] != null ? PCA.prot[k] : PCA.mat[PCA.p[k][1]].prot;
  ok(soma(el) === 630 && soma(el.map(k => k + '_t')) === 1120, 'elite 630, temperada 1.120 (' + soma(el) + ', ' + soma(el.map(k => k + '_t')) + ')');
  ok(ef('pc_gr_pilos') === 0.2 && ef('pc_gr_botas') === 0.2 && ef('pc_gr_linotorax') === 0.3 && ef('pc_gr_cnemides') === 0.3 && ef('pc_gr_couraca') === 0.45 && ef('pc_gr_pterugesc') === 0.45, 'proteção: recruta 20%, soldado 30%, elite 45%');
  ok(ef('pc_gr_corintio') === 0.55 && ef('pc_gr_corintio_t') === 0.6 && ef('pc_gr_couraca_t') === 0.55 && ef('pc_gr_himacio') === 0.1, 'coríntio 55% (temperado 60%), couraça temperada 55%, veste ritual 10%');
  ok(LOOT.pc_gr_corintio.kg === 2.75 && LOOT.pc_gr_couraca.kg === 5.5 && LOOT.pc_gr_linotorax.kg === 4, 'bronze pesa 10% a mais');
  ok(PCA.esp.every(e => PCA.porEsp[e].length <= 1295), 'cada espaço cabe no código (' + PCA.esp.map(e => PCA.porEsp[e].length).join(', ') + ')');
  ok(pcaDeCode(pcaCode({ cabeca: 'pc_gr_corintio_t', maos: 'pc_bracad_bronze_t' })).maos === 'pc_bracad_bronze_t', 'o código da ficha vai e volta');
  const cj = (...a) => histConjunto(Object.fromEntries(PCA.esp.map((e, i) => [e, a[i]]))), ord = PCA.esp.join();
  ok(ord === 'cabeca,tronco,pernas,pes,maos', 'ordem dos espaços ' + ord);
  ok(cj('pc_gr_pilos', 'pc_gr_exomide', 'pc_gr_perneiras', 'pc_gr_botas', 'pc_bracadeiras') === 'Peltasta' && cj('pc_gr_pilosb', 'pc_gr_linotorax', 'pc_gr_pteruges', 'pc_gr_cnemides', 'pc_bracadeiras') === 'Hoplita' && cj(...el) === 'Estratego' && cj(...el.map(k => k + '_t')) === 'Estratego temperado', 'conjuntos: Peltasta, Hoplita, Estratego e o temperado');
  ok(cj('pc_rm_lobo', 'pc_rm_tunica', 'pc_rm_faixas', 'pc_rm_caligas', 'pc_bracadeiras') === 'Recruta de Roma', 'as braçadeiras comuns continuam valendo para Roma');
  const R = k => pc4Receita(k); ok(R('pc_gr_linotorax').need.pano === 6 && R('pc_gr_linotorax').onde === 'st_tailor' && R('pc_gr_pilosb').need.cobre === 3 && R('pc_gr_couraca').need.cobre === 10 && R('pc_gr_couraca').nv === 3 && R('pc_gr_couraca_t').need.gem === 2 && R('pc_rm_segmentata').need.ore === 12, 'receitas: linotórax 6 panos, bronze com cobre e estanho, temperada com gema; Roma intacta');
  /* armas */
  ok(['dory', 'xiphos', 'kopis'].every(k => WEAPONS[k] && FORJA[k] && USE[k]) && wpnBase('dory') === 'spear' && wpnBase('kopis') === 'waraxe' && execBlade('kopis') && execBlade('xiphos') && !execBlade('dory'), 'dory é lança, xiphos e kopis cortam como lâmina');
  hostOnClient('B', { t: 'hello', name: 'Bias', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const B = S.players.B; B.eq = Object.assign(B.eq || {}, { v: 1 }); Object.assign(B.inv, { wp_dory: 1, wp_xiphos: 1, wp_kopis: 1, esc_aspis: 1 });
  B.sheathed = false; hostOnClient('B', { t: 'wpn', k: 'xiphos' }); B.sheathed = false; ok(B.wpn === 'xiphos' && comboMax(B) === 4, 'xiphos encadeia 4 golpes');
  { const r0 = Math.random; Math.random = () => 0.5; const d = (w, k) => { hostOnClient('B', { t: 'wpn', k: w }); B.wpn = w; B.atk = { k, wpn: w }; const v = roll(B, 20).dmg; B.atk = null; return v; }; const o = d('kopis', 'over'), l = d('kopis', 'slashL'); Math.random = r0; ok(Math.abs(o / l - 1.6 / 1.4) < 0.03, 'kopis: golpe de cima ×1,6 (' + (o / l * 1.4).toFixed(2) + ')'); }
  /* estocada firme */
  B.eq.secundaria = 'esc_aspis'; B.wpn = 'dory'; B.sheathed = false; B.cst = 400; B.use = B.use || {}; { const r0 = Math.random; let viu = []; const _p = dfPode; dfPode = () => true; const conta = (w, k) => { let n = 0; for (let i = 0; i < 4000; i++) { B.atk = { k, wpn: w, done: false }; if (dfRola(B, B.x + 1, B.y, now_(), false) === 'apara') n++; } const ficou = !!B.atk; B.atk = null; return ficou ? n : -1; }; const f = conta('dory', 'stab'), n1 = conta('dory', 'over'), n2 = conta('spear', 'stab'); dfPode = _p; void viu; void r0;
    ok(hasShield(B) && f > n1 * 1.5 && f > n2 * 1.5, 'dory: estocando, o escudo defende por inteiro (' + f + ' contra ' + n1 + ' no golpe de cima e ' + n2 + ' com a lança comum)'); }
  ok(ESC_DE.esc_pelta === 'pequeno' && ESC_DE.esc_aspis === 'grande' && pinfo(B).escu === 7, 'pelta pequena, áspis grande, e a ficha leva o número do escudo');
  /* botas */
  if (typeof speedMul === 'function' && typeof G !== 'undefined') { const me0 = G.me, eq0 = G.eq; G.me = { inv: { pc_gr_botas: 1 }, buffs: {} }; let a = 0, b = 0; try { G.eq = { v: 1 }; a = speedMul(); G.eq = { v: 1, pes: 'pc_gr_botas' }; b = speedMul(); } catch (e) { b = -1; } G.me = me0; G.eq = eq0; ok(Math.abs(b / a - 1.05) < 1e-6, 'botas trácias: passo 5% mais rápido (' + (b / a).toFixed(3) + ')'); }
  /* focos */
  hostOnClient('M', { t: 'hello', name: 'Medeia', cls: 'mage', lvl: 10, skin: '', ver: VERSION }); const M = S.players.M; M.inv = { wand: 1, foco_louro: 1 };
  M.inv.foco_caduceu = 1; ok(wandOf(M) === 'foco_caduceu' && varEl(M) === 'wind' && pinfo(M).fco === 5, 'o caduceu passa a varinha comum, dá Ar e aparece na mão'); M.inv.foco_sibilinos = 1; ok(wandOf(M) === 'foco_sibilinos' && varEl(M) === 'fire' && pinfo(M).fco === 3, 'Livros Sibilinos continuam acima, de Fogo'); M.inv = { foco_circe: 1 }; ok(WANDS.foco_circe.dmg === WANDS.wand_arcane.dmg && pinfo(M).fco === 6, 'bastão de Circe repete a varinha arcana');
  /* lojas e fichas */
  const T = TRADE; ok(T.st_arms.sell.pc_gr_linotorax && T.st_arms.sell.wp_dardo && T.st_arms.sell.esc_aspis && !T.st_arms.sell.pc_gr_couraca && T.smith.sell.wp_dory && T.smith.sell.pc_gr_corintio && !T.smith.sell.pc_gr_corintio_t && T.st_tailor.sell.pc_gr_himacio && T.st_arcane.sell.foco_caduceu && !T.st_arcane.sell.foco_circe && CARVE.foco_circe, 'cada coisa na sua loja; temperada e Circe só fabricadas');
  ok(/Grécia/.test(LOOT.pc_gr_couraca.desc) && HIST.foco_circe.marca === 'Lenda' && HIST.wp_dardo.povo === 'grecia' && HIST.wp_dory.povo === 'grecia' && typeof HAB !== 'undefined' && HAB.grupos[0][2].includes('kopis'), 'fichas históricas e aba Habilidades');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
