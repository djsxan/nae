/* Egito (v1.363.0, entrega 4 do equipamento histórico): preços, pesos e proteções, conjuntos, temperadas, receitas, desgaste 20% mais
   rápido, cota que cobre as pernas, khopesh que abre a guarda, lança, machado, escudo médio, focos de Luz e lojas. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo({ defesa: true });
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error: (...a) => process.stdout.write('FAIL erro ' + a.join(' ') + '\n'), info() { }, debug() { } };
{ const e = J.loadErr.filter(x => !/MutationObserver/.test(x)); if (e.length) console.log('FAIL carga ' + e.join(' | ')); }
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { };
  initNpcs(); estateLoad();
  const r1 = ['pc_eg_toucado', 'pc_eg_tunica', 'pc_eg_chendite', 'pc_eg_papiro', 'pc_bracadeiras'], r2 = ['pc_eg_gorro', 'pc_eg_corselete', 'pc_eg_chenditec', 'pc_eg_sandalias', 'pc_bracadeiras'], el = ['pc_eg_elmo', 'pc_eg_cota', 'pc_eg_saiote', 'pc_eg_reforcadas', 'pc_bracad_bronze'];
  const soma = L => L.reduce((s, k) => s + LOOT[k].price, 0), ef = k => PCA.prot[k] != null ? PCA.prot[k] : PCA.mat[PCA.p[k][1]].prot;
  ok(soma(el) === 630 && soma(el.map(k => k + '_t')) === 1120, 'elite 630, temperada 1.120 (' + soma(el) + ', ' + soma(el.map(k => k + '_t')) + ')');
  ok(r1.slice(0, 4).every(k => ef(k) === 0.2) && r2.slice(0, 4).every(k => ef(k) === 0.3) && el.every(k => ef(k) === 0.45) && el.every(k => ef(k + '_t') === 0.55) && ef('pc_eg_leopardo') === 0.1, 'proteção: 20%, 30%, 45%, 55% e veste 10%');
  ok(LOOT.pc_eg_toucado.kg === 0.8 && LOOT.pc_eg_tunica.kg === 1.6 && LOOT.pc_eg_gorro.kg === 1.7 && LOOT.pc_eg_corselete.kg === 3.4 && LOOT.pc_eg_elmo.kg === 2.75 && LOOT.pc_eg_cota.kg === 6.05, 'linho 20% e 15% mais leve; cota 10% mais pesada que a couraça');
  ok(PCA.esp.every(e => PCA.porEsp[e].length <= 1295), 'cada espaço cabe no código (' + PCA.esp.map(e => PCA.porEsp[e].length).join(', ') + ')');
  ok(pcaDeCode(pcaCode({ cabeca: 'pc_eg_elmo_t', tronco: 'pc_eg_leopardo' })).tronco === 'pc_eg_leopardo', 'o código da ficha vai e volta');
  const cj = L => histConjunto(Object.fromEntries(PCA.esp.map((e, i) => [e, L[i]])));
  ok(cj(r1) === 'Medjai' && cj(r2) === 'Infante do Faraó' && cj(el) === 'Auriga do Faraó' && cj(el.map(k => k + '_t')) === 'Auriga do Faraó temperado', 'conjuntos: ' + [cj(r1), cj(r2), cj(el), cj(el.map(k => k + '_t'))].join(', '));
  ok(cj(['pc_gr_corintio', 'pc_gr_couraca', 'pc_gr_pterugesc', 'pc_gr_cnemidesa', 'pc_bracad_bronze']) === 'Estratego' && cj(['pc_gr_pilosb', 'pc_gr_linotorax', 'pc_gr_pteruges', 'pc_gr_cnemides', 'pc_bracadeiras']) === 'Hoplita', 'a Grécia não mudou');
  const R = k => pc4Receita(k); ok(R('pc_eg_corselete').need.pano === 6 && R('pc_eg_cota').need.cobre === 10 && R('pc_eg_cota').onde === 'smith' && R('pc_eg_cota_t').need.gem === 2 && R('pc_eg_chenditec').need.hide === 2, 'receitas: corselete 6 panos, cota 10 cobres, temperada com gema');
  /* desgaste */
  hostOnClient('B', { t: 'hello', name: 'Bek', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const B = S.players.B; B.eq = Object.assign(B.eq || {}, { v: 1 }); for (const k of r1.concat(r2, el, ['pc_gr_exomide', 'pc_gr_pterugesc', 'wp_khopesh', 'wp_machadobr', 'wp_lancabr', 'esc_boi'])) B.inv[k] = 1;
  { const gasta = k => { let n = 0; B.eq.tronco = k; for (let i = 0; i < 4000; i++) { B.eq.d = { [k]: 100 }; pc4Gasta(B, 'torso'); n += 100 - B.eq.d[k]; } return n / 4000; }; const a = gasta('pc_eg_tunica'), b = gasta('pc_gr_exomide'); ok(Math.abs(a / b - 1.2) < 0.04, 'linho do Egito gasta 20% mais rápido (×' + (a / b).toFixed(2) + ')'); B.eq.d = {}; }
  /* cota sobre as pernas */
  B.outfit = null; B.eq.tronco = 'pc_eg_cota'; B.eq.pernas = null; ok(pc4Peca(B, 'legL') === 'pc_eg_cota' && Math.abs(pcaProt(B, 'legL') - 0.45) < 1e-9 && pc4Peca(B, 'footL') !== 'pc_eg_cota', 'cota de escamas: golpe na perna usa a proteção do tronco (' + pcaProt(B, 'legL') + ')');
  B.eq.pernas = 'pc_eg_chendite'; ok(pc4Peca(B, 'legR') === 'pc_eg_cota', 'a cota vale mais que o chendite'); B.eq.pernas = 'pc_gr_pterugesc'; ok(pc4Peca(B, 'legR') === 'pc_gr_pterugesc', 'peça igual na perna continua a dela'); B.eq.d = { pc_eg_cota: 0 }; B.eq.pernas = 'pc_eg_chendite'; ok(pc4Peca(B, 'legR') === 'pc_eg_chendite', 'cota quebrada não cobre'); B.eq.d = {}; B.eq.tronco = 'pc_gr_exomide'; ok(pc4Peca(B, 'legR') === 'pc_eg_chendite', 'sem a cota, cada um na sua parte');
  /* armas */
  ok(['khopesh', 'lancabr', 'machadobr'].every(k => WEAPONS[k] && FORJA[k] && USE[k] && HAB.grupos[0][2].includes(k)) && wpnBase('khopesh') === 'sword' && execBlade('khopesh') && execBlade('machadobr') && !execBlade('lancabr') && WEAPONS.machadobr.shK === 3 && WEAPONS.machadobr.sevK === 2 && WEAPONS.lancabr.stabR === 1.8, 'khopesh é espada, lança é lança, machado decepa ×2 e gasta escudo ×3');
  /* khopesh puxa o escudo */
  hostOnClient('C', { t: 'hello', name: 'Caio', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const C = S.players.C; B.x = C.x = 614; B.y = 645; C.y = 646; C.eq = Object.assign(C.eq || {}, { v: 1, secundaria: 'esc_boi' }); C.inv.esc_boi = 1; C.inv.wp_sword = 1; C.wpn = 'sword'; C.sheathed = false; C.cst = 300; C.hp = C.maxHp = 9999; C.dir = 4; B.sheathed = false; const now = now_();
  ok(hasShield(C) && escTam(C).pts === 100, 'escudo de couro de boi: médio, 100 pontos');
  const _pe = dfPode; let aberto = 0, antes = 0; for (let d = 0; d < 8; d++) { C.dir = d; if (dfPode(C, B.x, B.y, now)) { antes = 1; break; } }
  const golpe = (w, k) => { C._escAb = 0; C.dodgeUntil = 0; C.downed = false; C.hp = 9999; C.stunUntil = 0; C.knockUntil = 0; C.cst = 300; B.wpn = w; B.atk = { k, wpn: w, a: Math.PI / 2, c: 0, C: 0, W: 300, wdmg: 1 }; let n = 0; for (let i = 0; i < 40 && !C._escAb; i++) { C.shieldHp = 100; C.knockUntil = 0; C.downed = false; C.lost = 0; C.hp = 9999; pvpHit(B, C, B.atk, now); n++; } B.atk = null; return C._escAb; };
  const p1 = golpe('khopesh', 'under'); C.knockUntil = 0; C.stunUntil = 0; C.downed = false; C.parry = { t0: now, a: -Math.PI / 2 }; const b1 = blockEval(C, 'slashL', B.x, B.y, Math.PI / 2, now + 500, 300), b2 = blockEval(C, 'slashL', B.x, B.y, Math.PI / 2, now + 1001, 300); C.parry = null; const d1 = dfPode(C, B.x, B.y, now + 500), d2 = dfPode(C, B.x, B.y, now + 1001);
  ok(antes && p1 === now + 1000 && !d1 && b1 === null && d2 && b2 && b2.shield, 'khopesh de baixo: guarda aberta por 1 s, depois volta' + (d2 ? '' : ' ' + JSON.stringify({ antes, p: p1 - now, d1, b1, d2, b2 })));
  C.parry = null; ok(!golpe('khopesh', 'slashL') && !golpe('machadobr', 'under'), 'só o golpe de baixo do khopesh puxa'); C.eq.secundaria = null; C.inv.esc_boi = 0; { const v = C.voc; C.voc = 0; const r = hasShield(C) ? 'tem' : golpe('khopesh', 'under'); C.voc = v; ok(!r, 'sem escudo, não há o que puxar'); }
  ok(ESC_DE.esc_boi === 'medio' && ESC_IT.esc_boi.n === 8, 'número 8 na ficha');
  /* focos */
  hostOnClient('M', { t: 'hello', name: 'Meret', cls: 'mage', lvl: 10, skin: '', ver: VERSION }); const M = S.players.M; M.inv = { wand: 1, foco_marfim: 1, foco_uas: 1 }; ok(wandOf(M) === 'foco_uas' && varEl(M) === 'holy' && pinfo(M).fco === 8, 'o uas passa a varinha, dá Luz e aparece na mão'); M.inv = { foco_thoth: 1 }; ok(WANDS.foco_thoth.dmg === WANDS.wand_arcane.dmg && pinfo(M).fco === 9 && HIST.foco_thoth.marca === 'Lenda' && CARVE.foco_thoth, 'Livro de Thoth repete a varinha arcana e só se fabrica');
  const T = TRADE; ok(T.st_arms.sell.pc_eg_corselete && T.st_arms.sell.esc_boi && !T.st_arms.sell.pc_eg_cota && T.smith.sell.wp_khopesh && T.smith.sell.pc_eg_cota && !T.smith.sell.pc_eg_cota_t && T.st_tailor.sell.pc_eg_leopardo && T.st_arcane.sell.foco_uas && !T.st_arcane.sell.foco_thoth, 'cada coisa na sua loja');
  ok(/Egito/.test(LOOT.pc_eg_cota.desc) && /20% mais leve/.test(LOOT.pc_eg_tunica.desc) && HIST.wp_khopesh.povo === 'egito', 'fichas históricas');
  void _pe; void aberto; const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
