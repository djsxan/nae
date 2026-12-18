// ============================================================
//  ROMA (v1.361.0, entrega 2 do equipamento histórico, etapa da Antiguidade). Resumo do dono de 18/12.
//    · Três conjuntos, 5 peças soltas cada (sem bônus de conjunto; o traço vem da peça):
//      Recruta de Roma (20%): capuz de pele de lobo, túnica de lã, faixas de lã, cáligas, braçadeiras de couro. 20% mais barato.
//      Legionário da República (30%): elmo de Montefortino (bronze), lorica hamata, saiote de tiras, cáligas, braçadeiras.
//        A lorica hamata cobre os braços: golpe no braço nunca escapa para a mão.
//      Legionário do Império (45%): elmo gálico imperial com crista transversal, lorica segmentata, cíngulo de tiras,
//        grevas de bronze, manica de lâminas. A segmentata protege 50%, mas desgasta 30% mais rápido.
//      Cada peça de elite tem a versão temperada (55%; a segmentata 60%), só fabricada (9 minérios e 1 gema, Ferreiro 5).
//    · Armas: gládio (estocada ×1,1 em vez de ×0,8) e spatha (+15% de dano a cavalo), mais o pilo (js/arremesso.js).
//    · Escudos: parma (pequeno), escudo oval (grande) e escudo retangular, o scutum (grande).
//    · Mago: focos de Fogo no lugar da varinha (lítuo dos áugures, tábua de maldição de chumbo, Livros Sibilinos) e a
//      veste ritual: toga com véu.
//    · Lojas: Armaria da Muralha (recruta, soldado, escudos, pilos), Forja (gládio, spatha, elite), Alfaiataria (toga e véu),
//      Arcanos & Varinhas (lítuo e tábua). Os Livros Sibilinos só se fabricam.
// ============================================================
const RM = {
  cor: { verm: '#8a1c14', verm2: '#5a120c', ferro: '#6c727c', ferroE: '#3a3e46', bronze: '#8a6a38', bronzeC: '#b08a4a', couro: '#4a2e18', couroE: '#26170c', la: '#9a3a26', branco: '#e8e2d2', lobo: '#6e6252' },
  /* chave: [espaço, material, nome, ícone, degrau, conjuntos, proteção própria] (a ordem dentro do espaço vira o código: só acrescentar) */
  p: {
    pc_rm_lobo: ['cabeca', 'couro', 'Capuz de pele de lobo', '🐺', 'recruta', ['rm1']],
    pc_rm_tunica: ['tronco', 'pano', 'Túnica de lã', '👕', 'recruta', ['rm1'], 0.2],
    pc_rm_faixas: ['pernas', 'pano', 'Faixas de lã', '🧦', 'recruta', ['rm1'], 0.2],
    pc_rm_caligas: ['pes', 'couro', 'Cáligas', '🩴', 'recruta', ['rm1', 'rm2']],
    pc_bracadeiras: ['maos', 'couro', 'Braçadeiras de couro', '🧤', 'recruta', ['rm1', 'rm2']],
    pc_rm_montefortino: ['cabeca', 'bronze', 'Elmo de Montefortino', '⛑', 'soldado', ['rm2'], 0.3],
    pc_rm_hamata: ['tronco', 'malha', 'Lorica hamata', '🦺', 'soldado', ['rm2']],
    pc_rm_saiote: ['pernas', 'couro', 'Saiote de tiras', '🎽', 'soldado', ['rm2'], 0.3],
    pc_rm_galico: ['cabeca', 'ferro', 'Elmo gálico imperial', '⛑', 'elite', ['rm3']],
    pc_rm_segmentata: ['tronco', 'ferro', 'Lorica segmentata', '🛡️', 'elite', ['rm3'], 0.5],
    pc_rm_cingulo: ['pernas', 'ferro', 'Cíngulo de tiras', '🎽', 'elite', ['rm3']],
    pc_rm_grevas: ['pes', 'bronze', 'Grevas de bronze', '🥾', 'elite', ['rm3']],
    pc_rm_manica: ['maos', 'ferro', 'Manica de lâminas', '🧤', 'elite', ['rm3']],
    pc_rm_veu: ['cabeca', 'pano', 'Véu da toga', '🧕', 'ritual', []],
    pc_rm_toga: ['tronco', 'pano', 'Toga', '🥻', 'ritual', []] },
  conj: { rm1: 'Recruta de Roma', rm2: 'Legionário da República', rm3: 'Legionário do Império' },
  temperada: ['pc_rm_galico', 'pc_rm_segmentata', 'pc_rm_cingulo', 'pc_rm_grevas', 'pc_rm_manica'],
  /* preço e peso da peça pequena por degrau; tronco e pernas dobram; bronze pesa 10% a mais; recruta romano 20% mais barato */
  deg: { recruta: [45, 1], soldado: [70, 2], elite: [90, 2.5], temperada: [160, 2.5], ritual: [20, 0.5] },
  hist: {
    pc_rm_lobo: ['séculos III a.C. a III d.C.', 'Roma', 'Pele de lobo sobre a cabeça: a marca dos vélites, os soldados mais jovens e pobres da legião.'],
    pc_rm_tunica: ['séculos III a.C. a III d.C.', 'Roma', 'A túnica de lã tingida de vermelho, a roupa de todo legionário por baixo da armadura.'],
    pc_rm_faixas: ['séculos I a III d.C.', 'Império Romano', 'Faixas de lã enroladas nas pernas contra o frio das fronteiras do norte.'],
    pc_rm_caligas: ['séculos I a.C. a II d.C.', 'Roma', 'Sandálias de couro com sola cravejada de pregos: o calçado que marchou pelo Império inteiro.'],
    pc_bracadeiras: ['Antiguidade', 'Mediterrâneo e Europa', 'Faixas de couro nos antebraços, usadas por soldados, gladiadores e caçadores.'],
    pc_rm_montefortino: ['séculos IV a I a.C.', 'Itália', 'Elmo de bronze em forma de tigela com um pino no alto: o elmo das legiões da República.'],
    pc_rm_hamata: ['séculos III a.C. a IV d.C.', 'Roma', 'Cota de malha com reforço nos ombros, a armadura mais usada pelas legiões.'],
    pc_rm_saiote: ['séculos I a.C. a II d.C.', 'Roma', 'Tiras de couro presas ao cinto que protegiam a virilha e balançavam ao marchar.'],
    pc_rm_galico: ['séculos I e II d.C.', 'Gália e Germânia', 'Elmo de ferro com protetor de nuca largo; a crista atravessada marcava o centurião.'],
    pc_rm_segmentata: ['séculos I a III d.C.', 'Império Romano', 'Lâminas de ferro presas por correias, a couraça mais famosa de Roma. Achada em Corbridge e Kalkriese.'],
    pc_rm_cingulo: ['séculos I e II d.C.', 'Império Romano', 'O cinto militar com um avental de tiras e placas de metal que tilintavam a cada passo.'],
    pc_rm_grevas: ['séculos II a.C. a II d.C.', 'Roma', 'Caneleiras de bronze moldadas na perna, usadas por centuriões e oficiais.'],
    pc_rm_manica: ['séculos I e II d.C.', 'Dácia e Britânia', 'Lâminas de ferro sobrepostas no braço da espada, criadas contra as foices dos dácios.'],
    pc_rm_veu: ['República e Império', 'Roma', 'Nos sacrifícios, o sacerdote cobria a cabeça com a borda da toga: capite velato.'],
    pc_rm_toga: ['República e Império', 'Roma', 'O manto de lã branca do cidadão romano, usado nos ritos e no fórum.'] } };
const RM_T = k => k + '_t';
/* ---- peças: registro, preço, peso, proteção, ficha histórica ---- */
(function () { if (typeof PCA === 'undefined') return;
  const add = (k, v, temp) => { const [e, m0, n0, ic, dg, cj, pr] = v, m = temp ? 'aco' : m0, n = temp ? n0 + (/a$|Lorica|Manica|Grevas/.test(n0) ? ' temperada' : ' temperado') : n0, deg = temp ? 'temperada' : dg, d = pcaDobro(e), [pp, kg] = RM.deg[deg];
    PCA.p[k] = [e, m, n, ic]; if (!PCA.porEsp[e].includes(k)) PCA.porEsp[e].push(k); PCA.prot = PCA.prot || {};
    const prot = temp ? (k.startsWith('pc_rm_segmentata') ? 0.6 : 0.55) : pr != null ? pr : deg === 'ritual' ? 0.1 : (typeof DEGRAUS !== 'undefined' && DEGRAUS[deg] ? DEGRAUS[deg].prot : PCA.mat[m].prot); if (prot !== PCA.mat[m].prot) PCA.prot[k] = prot;
    const preco = Math.round(pp * d * (dg === 'recruta' && k.startsWith('pc_rm_') ? 0.8 : 1)), peso = +(kg * d * (m0 === 'bronze' ? 1.1 : 1)).toFixed(2);
    if (typeof LOOT !== 'undefined') LOOT[k] = { name: n, price: preco, icon: ic, color: temp ? PCA.cor.aco : (PCA.cor[m] || '#8a7a5a'), kg: peso, peca: e, desc: 'Peça de ' + PCA.nomeEsp[e].toLowerCase() + ', de ' + PCA.mat[m0 === 'bronze' && !temp ? 'bronze' : m].n + ': ' + Math.round(prot * 100) + '% menos dano na parte que cobre; gasta com os golpes e se conserta.' + (temp ? ' Versão temperada, só fabricada.' : '') + ' Vista pela aba Inventário (TAB).' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG[k] = peso;
    const H = RM.hist[temp ? k.slice(0, -2) : k]; if (H && typeof histPoe === 'function') histPoe(k, { povo: k === 'pc_bracadeiras' ? null : 'roma', degrau: deg === 'ritual' ? null : deg, epoca: H[0], regiao: H[1], frase: H[2], conjunto: cj.map(c => RM.conj[c] + (temp ? ' temperado' : '')) }); };
  for (const [k, v] of Object.entries(RM.p)) add(k, v);
  for (const k of RM.temperada) add(RM_T(k), RM.p[k], 1);
  if (typeof HIST !== 'undefined' && HIST.pc_bracadeiras) { HIST.pc_bracadeiras.povo = null; HIST.pc_bracadeiras.conjunto = ['Recruta de Roma', 'Legionário da República']; }
  if (typeof LOOT !== 'undefined' && typeof histLinha === 'function') for (const k of Object.keys(LOOT)) if (/^pc_(rm_|bracadeiras)/.test(k)) { const l = histLinha(k); if (l && !LOOT[k].desc.includes(l)) LOOT[k].desc += ' ' + l + '.'; }
  /* traços na descrição */
  const tr = (k, t) => { if (typeof LOOT !== 'undefined' && LOOT[k]) LOOT[k].desc += ' ' + t; };
  for (const k of ['pc_rm_lobo', 'pc_rm_tunica', 'pc_rm_faixas', 'pc_rm_caligas']) tr(k, 'Traço do recruta romano: 20% mais barata.');
  tr('pc_rm_hamata', 'Traço: cobre os braços, e golpe no braço nunca escapa para a mão.'); tr('pc_rm_segmentata', 'Traço: protege 50%, mas desgasta 30% mais rápido.'); tr(RM_T('pc_rm_segmentata'), 'Traço: protege 60%, mas desgasta 30% mais rápido.');
})();
/* receitas por peça (a de recruta, soldado e elite do resumo); tronco e pernas pedem o dobro */
const RM_REC = {
  recruta: k => /lobo|caligas|bracadeiras/.test(k) ? [{ hide: 2 }, 'artesao', 2, 'st_tailor'] : [{ pano: 2 }, 'artesao', 2, 'st_tailor'],
  pc_rm_montefortino: [{ cobre: 3, estanho: 1, log: 1 }, 'ferreiro', 2, 'smith'], pc_rm_hamata: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], pc_rm_saiote: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'],
  pc_rm_galico: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_rm_segmentata: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_rm_cingulo: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], pc_rm_manica: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'],
  pc_rm_grevas: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], temperada: [{ ore: 9, gem: 1 }, 'ferreiro', 5, 'smith'], ritual: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] };
function rmReceita(k) { const v = RM.p[k] || (k.endsWith('_t') && RM.p[k.slice(0, -2)]); if (!v) return null; const t = k.endsWith('_t'), r = t ? RM_REC.temperada : v[4] === 'recruta' ? RM_REC.recruta(k) : v[4] === 'ritual' ? RM_REC.ritual : RM_REC[k]; if (!r) return null; const x = pcaDobro(v[0]), need = {}; for (const q in r[0]) need[q] = r[0][q] * x; return { need, prof: r[1], nv: r[2], onde: r[3] }; }
if (typeof PC4 !== 'undefined' && !PC4.rec.bronze) PC4.rec.bronze = [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'];

/* ---- armas: gládio e spatha (golpes e combos da espada) ---- */
Object.assign(WEAPONS, {
  gladio: { n: 'Gládio', reach: 0.85, dmg: 0.95, spd: 0.85, arc: 0.7, k: 'wp_gladio', price: 110, icon: '🗡️', model: 'gladio', base: 'sword', stabK: 1.1 / 0.8 },
  spatha: { n: 'Spatha', reach: 1.1, dmg: 1.0, spd: 1.05, arc: 1.0, k: 'wp_spatha', price: 130, icon: '⚔️', model: 'spatha', base: 'sword', cavK: 1.15 } });
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  wp_gladio: { name: 'Gládio', price: 110, icon: '🗡️', color: '#b0b4bc', wpn: 'gladio', desc: 'Espada curta e larga do legionário, feita para estocar por trás do escudo: a estocada bate ×1,1 (nas outras espadas, ×0,8). Uma mão. Use para empunhar (ou O troca de arma).' },
  wp_spatha: { name: 'Spatha', price: 130, icon: '⚔️', color: '#c0c4cc', wpn: 'spatha', desc: 'Espada longa da cavalaria romana: alcança mais e bate 15% mais a cavalo. Uma mão. Use para empunhar (ou O troca de arma).' } });
if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { wp_gladio: 1.2, wp_spatha: 1.6 }); if (typeof WPN_KG !== 'undefined') Object.assign(WPN_KG, { gladio: 1.2, spatha: 1.6 });
if (typeof USE !== 'undefined') Object.assign(USE, { gladio: { name: 'Gládio', cat: 'Armas', K: 450, desc: 'Golpes de gládio: mais dano com o gládio.' }, spatha: { name: 'Spatha', cat: 'Armas', K: 450, desc: 'Golpes de spatha: mais dano com a spatha.' } });
if (typeof FORJA !== 'undefined') Object.assign(FORJA, { gladio: { ore: 3, log: 1 }, spatha: { ore: 4, log: 1 } });
if (typeof histPoe === 'function') {
  histPoe('wp_gladio', { povo: 'roma', epoca: 'séculos III a.C. a III d.C.', regiao: 'Hispânia e Itália', frase: 'O gladius hispaniensis, copiado dos celtiberos, que fez de Roma a senhora do Mediterrâneo.' });
  histPoe('wp_spatha', { povo: 'roma', epoca: 'séculos I a VI d.C.', regiao: 'Império Romano', frase: 'Espada longa dos cavaleiros auxiliares, que acabou substituindo o gládio na infantaria.' });
  histPoe('wp_pilo', { povo: 'roma', epoca: 'séculos IV a.C. a III d.C.', regiao: 'Itália', frase: 'A ponta longa entortava ao bater: o inimigo não podia arrancá-lo do escudo nem devolvê-lo.' }); }
if (typeof histBases === 'function') histBases();

/* ---- escudos ---- */
if (typeof ESC_IT !== 'undefined') Object.assign(ESC_IT, { esc_parma: { n: 3, kg: 2 }, esc_oval: { n: 4, kg: 7 }, esc_scutum: { n: 5, kg: 7 } });
if (typeof ESC_DE !== 'undefined') Object.assign(ESC_DE, { esc_parma: 'pequeno', esc_oval: 'grande', esc_scutum: 'grande' });
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  esc_parma: { name: 'Parma', price: 45, icon: '🛡️', color: RM.cor.verm, desc: 'Escudo redondo e pequeno dos vélites e da cavalaria. Escudo pequeno: 80 pontos. Vai na Mão secundária: com arma de uma mão sacada, bloqueia golpes.' },
  esc_oval: { name: 'Escudo oval', price: 120, icon: '🛡️', color: RM.cor.verm, desc: 'Scutum oval da República, de tábuas coladas e couro, com bossa de ferro e espinha no meio. Escudo grande: 140 pontos; erguido, deixa 5% mais lento. Vai na Mão secundária.' },
  esc_scutum: { name: 'Escudo retangular', price: 120, icon: '🛡️', color: RM.cor.verm, desc: 'O scutum curvo do Império, vermelho com os raios de Júpiter e a bossa de bronze. Escudo grande: 140 pontos; erguido, deixa 5% mais lento. Vai na Mão secundária.' } });
if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { esc_parma: 2, esc_oval: 7, esc_scutum: 7 });
if (typeof histPoe === 'function') {
  histPoe('esc_parma', { povo: 'roma', epoca: 'séculos III a I a.C.', regiao: 'Roma', frase: 'Os vélites levavam a parma redonda, de três pés de largura, e uns dardos.' });
  histPoe('esc_oval', { povo: 'roma', degrau: 'soldado', epoca: 'séculos III a I a.C.', regiao: 'Itália', frase: 'O escudo oval da República, igual ao achado em Kasr el-Harit, no Egito.' });
  histPoe('esc_scutum', { povo: 'roma', degrau: 'elite', epoca: 'séculos I a III d.C.', regiao: 'Império Romano', frase: 'O escudo retangular e curvo do legionário; o único inteiro que sobrou foi achado em Dura-Europos.' }); }

/* ---- focos do Mago: Fogo, no lugar da varinha (mesmos números das 3 varinhas) ---- */
const RM_FOCO = { foco_lituo: { d: 'wand', el: 'fire' }, foco_tabua: { d: 'wand_fine', el: 'fire' }, foco_sibilinos: { d: 'wand_arcane', el: 'fire' } };
if (typeof WANDS !== 'undefined') { const ordem = ['wand_arcane', 'foco_sibilinos', 'wand_fine', 'foco_tabua', 'wand', 'foco_lituo'], V = Object.assign({}, WANDS); for (const k in RM_FOCO) V[k] = Object.assign({}, WANDS[RM_FOCO[k].d]); for (const k of Object.keys(WANDS)) delete WANDS[k]; for (const k of ordem) if (V[k]) WANDS[k] = V[k]; for (const k in V) if (!WANDS[k]) WANDS[k] = V[k]; }   /* o Mago usa o mais forte que carrega */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  foco_lituo: { name: 'Lítuo dos áugures', price: 10, icon: '🪄', color: '#a88a5a', desc: 'Foco de Mago (no lugar da varinha): o bastão recurvado com que os áugures liam o voo das aves. +10% de dano mágico, +10 de mana; elemento Fogo (+10 de força).' },
  foco_tabua: { name: 'Tábua de maldição de chumbo', price: 28, icon: '📜', color: '#6a6e74', desc: 'Foco de Mago: lâmina de chumbo riscada com maldições, enrolada e pregada. +20% de dano mágico, +20 de mana; elemento Fogo (+10 de força).' },
  foco_sibilinos: { name: 'Livros Sibilinos', price: 90, icon: '📕', color: '#8a1c14', desc: 'Foco de Mago: os livros de profecias que Roma consultava nas horas de perigo. +30% de dano mágico, +35 de mana; elemento Fogo (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).' } });
if (typeof CARVE !== 'undefined') CARVE.foco_sibilinos = { need: { hardwood: 1, gem: 1 }, lv: 5, desc: 'Madeira nobre para as capas e uma gema no fecho: os Livros Sibilinos.' };
if (typeof histPoe === 'function') {
  histPoe('foco_lituo', { povo: 'roma', degrau: 'recruta', epoca: 'República e Império', regiao: 'Roma', frase: 'O lituus, bastão curvo dos áugures, aparece nas moedas de Júlio César e de Augusto.' });
  histPoe('foco_tabua', { povo: 'roma', degrau: 'soldado', epoca: 'séculos I a IV d.C.', regiao: 'Britânia e Itália', frase: 'Centenas de tábuas assim foram achadas nas termas de Bath, pedindo vingança contra ladrões.' });
  histPoe('foco_sibilinos', { povo: 'roma', degrau: 'elite', epoca: 'República', regiao: 'Roma', frase: 'A lenda diz que a Sibila de Cumas vendeu os livros ao rei Tarquínio e queimou os que ele recusou.', marca: 'Lenda' }); }

/* ---- lojas ---- */
if (typeof TRADE !== 'undefined') {
  const sel = (tk, o) => { TRADE[tk] = TRADE[tk] || { sell: {}, buys: [] }; TRADE[tk].sell = TRADE[tk].sell || {}; Object.assign(TRADE[tk].sell, o); if (Array.isArray(TRADE[tk].buys)) for (const k in o) if (!TRADE[tk].buys.includes(k)) TRADE[tk].buys.push(k); };
  sel('st_arms', { pc_rm_lobo: 2, pc_rm_tunica: 2, pc_rm_faixas: 2, pc_rm_caligas: 3, pc_bracadeiras: 3, pc_rm_montefortino: 2, pc_rm_hamata: 2, pc_rm_saiote: 2, esc_parma: 2, esc_oval: 2, esc_scutum: 1, wp_pilo: 12 });
  sel('smith', { wp_gladio: 2, wp_spatha: 2, pc_rm_galico: 1, pc_rm_segmentata: 1, pc_rm_cingulo: 1, pc_rm_grevas: 1, pc_rm_manica: 1 });
  sel('st_tailor', { pc_rm_toga: 2, pc_rm_veu: 2 }); sel('st_arcane', { foco_lituo: 3, foco_tabua: 2 }); }

/* ---- conjuntos com peças em comum ---- */
if (typeof histConjunto === 'function') { const _hc = histConjunto; histConjunto = function (eq) { if (!eq || typeof PCA === 'undefined') return null; let c = null; for (const e of PCA.esp) { const k = eq[e], h = k && HIST[k]; if (!h || !h.conjunto) return null; const L = [].concat(h.conjunto); c = c ? c.filter(x => L.includes(x)) : L; if (!c.length) return null; } return c ? c[0] : _hc(eq); }; }

/* ---------------- ANFITRIÃO: traços e armas ---------------- */
var RM_VIT = null;   /* quem está apanhando (pickPart só recebe quem bate) */
const rmVeste = (p, k) => { const E = p && p.eq; return !!(E && E.v && PCA.esp.some(e => E[e] === k || E[e] === RM_T(k))); };
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  /* a lorica hamata cobre os braços: o golpe no braço não escapa para a mão */
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'roma.vitima', function (next, p, ...a) { const v = RM_VIT; RM_VIT = p; try { return next(p, ...a); } finally { RM_VIT = v; } }, 43650);
  if (typeof pickPart === 'function') Nae.gancho('pickPart', 'roma.hamata', function (next, m) { const part = next(m); try { if ((part === 'handA' || part === 'handB') && RM_VIT && rmVeste(RM_VIT, 'pc_rm_hamata')) return part === 'handA' ? 'armA' : 'armB'; } catch (e) { } return part; }, 43651);
  /* a segmentata desgasta 30% mais rápido */
  if (typeof pc4Gasta === 'function') Nae.gancho('pc4Gasta', 'roma.segmentata', function (next, p, part) { const r = next(p, part); try { const k = pc4Peca(p, part); if (k && k.startsWith('pc_rm_segmentata') && Math.random() < 0.3) next(p, part); } catch (e) { } return r; }, 43652);
  if (typeof pc4Receita === 'function') Nae.gancho('pc4Receita', 'roma.receitas', function (next, k) { return rmReceita(k) || next(k); }, 43653);
  /* o gládio estoca ×1,1; a spatha bate 15% mais a cavalo */
  if (typeof roll === 'function') Nae.gancho('roll', 'roma.armas', function (next, p, mult, ...r) { try { const A = p && p.atk, W = A && WEAPONS[wpnKey(p)]; if (W) { if (W.stabK && A.k === 'stab') mult *= W.stabK; if (W.cavK && p.cav) mult *= W.cavK; } } catch (e) { } return next(p, mult, ...r); }, 43654);
  /* os focos dão o elemento fixo */
  if (typeof varEl === 'function') Nae.gancho('varEl', 'roma.foco', function (next, p) { const k = typeof wandOf === 'function' && wandOf(p); return k && RM_FOCO[k] ? RM_FOCO[k].el : next(p); }, 43655);
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof varElC === 'function') Nae.gancho('varElC', 'roma.foco', function (next, me) { const I = me && me.wi, k = I && I.k; return k && RM_FOCO[k] && me.inv && me.inv[k] > 0 ? RM_FOCO[k].el : next(me); }, 43656);

/* ---------------- DESENHO ---------------- */
/* armas na mão: para -Y, +Z é o lado de cima */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'roma.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (k !== 'gladio' && k !== 'spatha') return next(L, S, trimM);
  const g = new THREE.Group(), W = { obj: g }, aco = mat('#c4c8d0', 'metal'), lat = mat('#b08a3e', 'gold'), osso = mat('#d8ccb0', 'bone'), mad = mat('#5a3a20', 'wood'), B = (w, h, d, m, x, y, z) => { const o = mesh(boxG(w * S, h * S, d * S), m, x * S, y * S, z * S); g.add(o); return o; };
  const lam = k === 'gladio' ? 0.5 : 0.78, larg = k === 'gladio' ? 0.06 : 0.045;
  { const sh = new THREE.Shape(), w = larg / 2 * S, L0 = lam * S; sh.moveTo(-w, 0); sh.lineTo(-w * (k === 'gladio' ? 0.85 : 1), -L0 * 0.55); sh.lineTo(-w * (k === 'gladio' ? 1.05 : 0.95), -L0 * 0.8); sh.lineTo(0, -L0); sh.lineTo(w * (k === 'gladio' ? 1.05 : 0.95), -L0 * 0.8); sh.lineTo(w * (k === 'gladio' ? 0.85 : 1), -L0 * 0.55); sh.lineTo(w, 0); sh.lineTo(-w, 0);
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.006 * S, bevelEnabled: true, bevelThickness: 0.004 * S, bevelSize: 0.004 * S, bevelSegments: 1 }); ge.translate(0, -0.02 * S, -0.003 * S); const bl = new THREE.Mesh(ge, aco); bl.castShadow = true; g.add(bl); }
  B(larg * 1.9, 0.025, 0.04, k === 'gladio' ? osso : lat, 0, -0.01, 0);   /* guarda */
  const pu = mesh(cylG(0.016 * S, 0.016 * S, 0.1 * S, 10), osso, 0, 0.05 * S, 0); g.add(pu); for (const y of [0.025, 0.05, 0.075]) g.add(mesh(torG(0.017 * S, 0.004 * S), mad, 0, y * S, 0)).rotation.x = Math.PI / 2;
  const po = mesh(sphG(0.026 * S), k === 'gladio' ? osso : lat, 0, 0.115 * S, 0); po.scale.set(1.3, 0.8, 1); g.add(po);
  return W; }, 43657);
/* escudos: parma redonda pequena, oval com espinha, retangular curvo com os raios */
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsr = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'parma' && L.shield !== 'oval' && L.shield !== 'scutumR') return _bsr(L, S, accM, trimM);
  const g = new THREE.Group(), verm = mat(RM.cor.verm, 'leather'), br = mat(RM.cor.bronze, 'gold', { roughness: 0.45 }), fe = mat('#6a6e76', 'darkmetal'), am = mat('#d8a83a', 'gold');
  if (L.shield === 'parma') { const d = mesh(cylG(0.2 * S, 0.2 * S, 0.02 * S, 24), verm, 0, -0.05 * S, 0.02 * S); d.rotation.x = Math.PI / 2; g.add(d); g.add(mesh(torG(0.2 * S, 0.012 * S, 6, 28), br, 0, -0.05 * S, 0.03 * S)); g.add(mesh(sphG(0.05 * S), br, 0, -0.05 * S, 0.045 * S)); return g; }
  const ov = L.shield === 'oval', w = ov ? 0.33 : 0.36, h = ov ? 0.7 : 0.64, R0 = w * 1.25, geo = new THREE.CylinderGeometry(R0 * S, R0 * S, h * S, 18, 6, true, -0.48, 0.96);
  if (ov) { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / (h * S * 0.5), x = P.getX(i), k = Math.sqrt(Math.max(0.05, 1 - y * y * 0.9)); P.setX(i, x * k); } P.needsUpdate = true; geo.computeVertexNormals(); }
  const body = mesh(geo, verm, 0, -0.05 * S, -R0 * S + 0.03 * S); g.add(body);
  if (ov) g.add(mesh(boxG(0.035 * S, h * 0.86 * S, 0.03 * S), mat('#7a5a34', 'wood'), 0, -0.05 * S, 0.035 * S)); else { for (const s of [-1, 1]) g.add(mesh(boxG(0.012 * S, h * 0.94 * S, 0.012 * S), am, s * 0.31 * S, -0.05 * S, -0.02 * S)); for (const s of [-1, 1]) g.add(mesh(boxG(0.6 * S, 0.012 * S, 0.012 * S), am, 0, (-0.05 + s * h * 0.47) * S, -0.02 * S));
    for (const [a, l] of [[0.5, 0.2], [-0.5, 0.2], [Math.PI / 2 + 0.5, 0.2], [Math.PI / 2 - 0.5, 0.2]]) { const r = mesh(boxG(0.012 * S, l * S, 0.006 * S), am, Math.sin(a) * 0.12 * S, -0.05 * S + Math.cos(a) * 0.12 * S, 0.033 * S); r.rotation.z = -a; g.add(r); }
    for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.028 * S, 0.12 * S, 3), am, 0, (-0.05 + s * 0.2) * S, 0.032 * S)).rotation.z = s > 0 ? 0 : Math.PI; }
  g.add(mesh(sphG(0.055 * S), ov ? fe : br, 0, -0.05 * S, 0.04 * S)); return g; }; }
/* o cliente pede a forma do escudo pela ficha (~e3, ~e4, ~e5) */
if (typeof heroLook === 'function' && typeof Nae !== 'undefined') Nae.gancho('heroLook', 'roma.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const t = String(skinId || '').split('~').find(x => /^e[345]$/.test(x)); if (t) { L.shield = t === 'e3' ? 'parma' : t === 'e4' ? 'oval' : 'scutumR'; L.shieldC = RM.cor.verm; } } catch (e) { } return L; }, 43658);

/* peças 3D: cada uma é uma função, com as formas de js/pecas3d.js (window.PC3) */
(function () { const P3 = typeof window !== 'undefined' && window.PC3; if (!P3 || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, meia, aro, novo, rebites, fivela, raio, ombreira, mangas, luva, bota, crina, semEnfeite, semAba, OURO, TIRA } = P3, PI = Math.PI, C = RM.cor;
  const metal = t => t ? mt('aco', '#b4bac6') : mt('ferro', C.ferro), escuro = t => t ? mt('aco', '#6a7080') : mt('ferro', C.ferroE), bronze = () => mt('bronze', C.bronze);
  /* cabeça */
  /* pelo: tufos (pirâmides finas) caindo por cima de uma superfície de torno, numa geometria só */
  const pelo = (S, perfil, fi0, fi1, linhas, porLinha, comp, seed) => { const pos = [], R0 = y => { for (let i = 0; i < perfil.length - 1; i++) { const [y0, r0] = perfil[i], [y1, r1] = perfil[i + 1]; if (y <= y0 && y >= y1) return r0 + (r1 - r0) * (y0 - y) / Math.max(1e-6, y0 - y1); } return perfil[perfil.length - 1][1]; };
    let z = seed || 1; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, yT = perfil[0][0], yB = perfil[perfil.length - 1][0];
    for (let l = 0; l < linhas; l++) for (let k = 0; k < porLinha; k++) { const y = yT + (yB - yT) * (l + rnd() * 0.7) / linhas, f = fi0 + (fi1 - fi0) * (k + (l % 2) * 0.5 + rnd() * 0.5) / porLinha, r = R0(y), c = comp * (0.75 + rnd() * 0.6), w = 0.15 + rnd() * 0.06, y2 = y - c, r2 = Math.max(r, R0(Math.max(yB, y2))) + 0.012 + rnd() * 0.012, df = (rnd() - 0.5) * 0.16;
      const P = (rr, ff, yy) => [rr * Math.sin(ff) * S, yy * S, rr * Math.cos(ff) * S], A = P(r - 0.002, f - w, y), B = P(r - 0.002, f + w, y), M = P(r + 0.016, f, y - c * 0.35), T = P(r2, f + df, y2); pos.push(...A, ...M, ...T, ...M, ...B, ...T, ...A, ...B, ...M); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
  CB.pc_rm_lobo = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = mt('couro', C.lobo, { roughness: 1 }), f1 = mt('liso', '#8d8272', { roughness: 1 }), f2 = mt('liso', '#5f564a', { roughness: 1 }), cl = mt('liso', '#b5a993', { roughness: 1 }), e = mt('liso', '#1c1612', { roughness: 0.5 }), d = mt('liso', '#e8dfc8', { roughness: 0.6 }), ol = mt('liso', '#c8922a', { roughness: 0.3 });
    const topo = [[0.205, 0.03], [0.18, 0.09], [0.13, 0.13], [0.06, 0.15], [0.0, 0.15]], manto = [[0.02, 0.152], [-0.08, 0.172], [-0.2, 0.2], [-0.3, 0.215]];
    p(torno(topo.map(([y, r]) => [y, r - 0.004]).concat([[0.208, 0]]), S, 28, 4, 3, PI * 1.5, PI * 0.25), m, 0, 0, -0.01 * S); p(torno([[0.09, 0.142], [0.13, 0.126], [0.18, 0.086], [0.208, 0]], S, 28, 4, 3), m, 0, 0, -0.01 * S); p(torno(manto, S, 24, 4, 4, PI * 1.3, PI * 0.35), m, 0, 0, -0.012 * S);
    p(pelo(S, topo, PI * 0.28, PI * 1.72, 5, 20, 0.06, 7), f1, 0, 0, -0.01 * S); p(pelo(S, topo, PI * 0.28, PI * 1.72, 4, 13, 0.055, 41), f2, 0, 0.004 * S, -0.01 * S);
    p(pelo(S, manto, PI * 0.37, PI * 1.63, 8, 18, 0.075, 19), f1, 0, 0, -0.012 * S); p(pelo(S, manto, PI * 0.6, PI * 1.4, 8, 9, 0.08, 83), f2, 0, 0, -0.014 * S);
    /* a cabeça do lobo por cima da testa: crânio, focinho, nariz, presas, olhos e orelhas */
    p(bola(0.085, S, 16, 12), f1, 0, 0.155 * S, 0.065 * S, 0, 0, 0, [1, 0.72, 1]); p(new THREE.CylinderGeometry(0.03 * S, 0.056 * S, 0.12 * S, 10), f1, 0, 0.142 * S, 0.165 * S, PI / 2 + 0.16, 0, 0, [1, 1, 0.75]); p(bola(0.03, S, 12, 8), cl, 0, 0.13 * S, 0.222 * S, 0, 0, 0, [1, 0.75, 1]); p(bola(0.014, S, 10, 8), e, 0, 0.142 * S, 0.25 * S, 0, 0, 0, [1.2, 0.85, 0.8]);
    for (const s of [-1, 1]) { p(bola(0.009, S, 8, 6), ol, s * 0.042 * S, 0.178 * S, 0.135 * S); p(bola(0.03, S, 10, 8), f2, s * 0.044 * S, 0.195 * S, 0.112 * S, 0, 0, s * -0.3, [1, 0.35, 1]); p(new THREE.ConeGeometry(0.006 * S, 0.026 * S, 6), d, s * 0.02 * S, 0.104 * S, 0.226 * S, PI, 0, 0);
      p(bola(0.05, S, 10, 8), cl, s * 0.05 * S, 0.135 * S, 0.1 * S, 0, 0, 0, [0.8, 0.7, 1]);
      p(new THREE.ConeGeometry(0.032 * S, 0.085 * S, 8), f1, s * 0.068 * S, 0.235 * S, 0.035 * S, -0.15, 0, -s * 0.28, [1, 1, 0.45]); p(new THREE.ConeGeometry(0.019 * S, 0.06 * S, 8), f2, s * 0.067 * S, 0.23 * S, 0.046 * S, -0.15, 0, -s * 0.28, [1, 1, 0.35]);
      /* as patas da pele caem sobre o peito */
      p(new THREE.CylinderGeometry(0.03 * S, 0.02 * S, 0.2 * S, 8), f1, s * 0.12 * S, -0.19 * S, 0.1 * S, -0.25, 0, -s * 0.2, [1, 1, 0.6]); p(bola(0.028, S, 10, 8), f2, s * 0.1 * S, -0.295 * S, 0.128 * S, 0, 0, 0, [1, 0.8, 0.9]); for (let k = -1; k < 2; k++) p(new THREE.ConeGeometry(0.004 * S, 0.018 * S, 5), d, (s * 0.1 + k * 0.013) * S, -0.318 * S, 0.14 * S, PI, 0, 0); } };
  /* protetor de bochecha: lâmina curva que acompanha o rosto, mais estreita embaixo, com debrum */
  const bochechas = (p, S, m, o) => { const lam = (s, fol, y0, y1, l0) => { const pos = [], uv = [], idx = [], N = 10, K = 10; for (let i = 0; i <= N; i++) { const t = i / N, y = y0 + (y1 - y0) * t, r = 0.146 + fol - 0.034 * t * t, meio = 1.2 - 0.3 * t, w = l0 * (1 - 0.18 * Math.sin(t * PI) - 0.45 * t * t * t); for (let j = 0; j <= K; j++) { const f = s * (meio + (j / K - 0.5) * 2 * w); pos.push(r * Math.sin(f) * S, y * S, r * Math.cos(f) * 1.04 * S); uv.push(j / K, t); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + 1, c = a + K + 1, d = c + 1; if (s > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    for (const s of [-1, 1]) { p(lam(s, 0, 0.024, -0.128, 0.46), o, 0, 0, -0.006 * S); p(lam(s, 0.004, 0.02, -0.118, 0.39), m, 0, 0, -0.006 * S); p(bola(0.009, S, 8, 6), o, s * 0.142 * S, 0.004 * S, 0.048 * S); } };
  CB.pc_rm_montefortino = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), b = bronze(), e = mt('bronze', '#6a5028');
    p(torno([[0.02, 0.143], [0.07, 0.142], [0.12, 0.124], [0.165, 0.085], [0.192, 0.035], [0.198, 0]], S, 30, 4, 3), b, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.06]);
    p(torno([[0.02, 0.143], [0.012, 0.16], [0.006, 0.172]], S, 30, 3, 0.4, PI * 1.2, PI * 0.4), b, 0, 0, -0.006 * S); p(aro(0.144, 0.006, S, 30), e, 0, 0.028 * S, -0.006 * S, PI / 2, 0, 0, [1, 1.06, 1]);
    p(new THREE.CylinderGeometry(0.012 * S, 0.018 * S, 0.035 * S, 10), b, 0, 0.21 * S, -0.006 * S); p(bola(0.016, S, 10, 8), b, 0, 0.232 * S, -0.006 * S);
    bochechas(p, S, b, e);
    crina(p, S, C.verm); };
  CB.pc_rm_galico = (R, L, S, P, t) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = metal(t), o = mt('ouro', OURO), vm = mt('pano', C.verm, { roughness: 0.8 });
    p(torno([[0.0, 0.145], [0.06, 0.144], [0.12, 0.126], [0.165, 0.088], [0.195, 0.03], [0.2, 0]], S, 32, 4, 3), m, 0, 0, -0.006 * S, 0, 0, 0, [1, 1, 1.06]);
    p(torno([[0.02, 0.145], [0.005, 0.2], [-0.015, 0.232]], S, 30, 3, 0.6, PI * 0.9, PI * 0.55), m, 0, 0, -0.01 * S); p(aro(0.233, 0.006, S, 30, PI * 0.9), o, 0, -0.016 * S, -0.01 * S, PI / 2, 0, PI * 0.05);
    p(aro(0.149, 0.012, S, 30, PI * 0.85), o, 0, 0.055 * S, -0.004 * S, 0, PI * 1.07, 0, [1, 1, 1.06]); for (const s of [-1, 1]) p(aro(0.03, 0.006, S, 14, PI), o, s * 0.045 * S, 0.105 * S, 0.135 * S, 0, 0, 0);
    bochechas(p, S, m, o);
    p(bola(0.016, S, 8, 6), o, 0, 0.2 * S, -0.006 * S); p(new THREE.TorusGeometry(0.15 * S, 0.034 * S, 6, 22, PI), vm, 0, 0.115 * S, -0.006 * S, 0, 0, 0, [1, 1, 0.42]); };
  CB.pc_rm_galico_t = (R, L, S, P) => CB.pc_rm_galico(R, L, S, P, 1);
  CB.pc_rm_veu = (R, L, S) => { semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = mt('pano', C.branco, { roughness: 0.95 });
    p(torno([[0.02, 0.152], [0.09, 0.15], [0.16, 0.11], [0.2, 0.05], [0.212, 0]], S, 28, 4, 3), m, 0, 0, -0.016 * S); p(torno([[0.06, 0.155], [-0.1, 0.18], [-0.25, 0.21]], S, 24, 4, 4, PI * 1.4, PI * 0.3), m, 0, 0, -0.016 * S); };
  /* tronco */
  TR.pc_rm_tunica = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = mt('pano', C.la), b = mt('couro', C.couroE);
    p(casca(P, S, 0.546, -0.42, (y, a) => 0.014 + (y < -0.1 ? 0.06 * (-0.1 - y) + 0.006 * Math.sin(a * 9) * Math.min(1, (-0.1 - y) / 0.2) : 0), { u: 5, v: 6, N: 34, pernas: 1, pende: -0.12 }), m);
    mangas(R, S, m, 0.084, 0.078, -0.16); p(torno([[0.53, 0.08], [0.56, 0.074]], S, 24, 3, 0.6), m, 0, 0, -0.006 * S); p(casca(P, S, -0.035, -0.07, 0.022, { N: 2, u: 8, v: 0.4 }), b); };
  TR.pc_rm_hamata = (R, L, S, P) => { TR.pc_cota(R, L, S, P); const m = mt('malha', '#7c828c'), c = mt('couro', TIRA), o = mt('ouro', '#b08a3e');
    for (const l of [-1, 1]) ombreira(R, S, l, { m, n: 1, r: 0.104 }); const { p } = novo(R.spine, 'tronco'); for (const s of [-1, 1]) { p(caixa(0.012, 0.02, 0.05, S), c, s * 0.05 * S, 0.47 * S, (raio(P, 0.47) + 0.02) * S); } p(bola(0.012, S), o, 0, 0.45 * S, (raio(P, 0.45) + 0.03) * S);
    p(casca(P, S, -0.34, -0.43, (y, a) => 0.036 + 0.05 * (-0.34 - y) + 0.004 * Math.sin(a * 9), { N: 3, u: 7, v: 0.6, pernas: 1 }), mt('pano', C.la)); };
  TR.pc_rm_segmentata = (R, L, S, P, t) => { const { p } = novo(R.spine, 'tronco'), m = metal(t), e = escuro(t), o = mt('ouro', '#b8944a'), c = mt('couro', TIRA);
    TR.pc_rm_tunica(R, L, S, P);
    for (let k = 0; k < 7; k++) { const y0 = 0.27 - k * 0.052; p(casca(P, S, y0, y0 - 0.056, (y, a) => 0.03 + 0.006 * (y0 - y) / 0.056, { N: 3, u: 6, v: 0.5 }), m); p(casca(P, S, y0 - 0.052, y0 - 0.058, 0.037, { N: 1, u: 6, v: 0.1 }), e); }
    p(casca(P, S, 0.5, 0.27, (y, a) => 0.03 + 0.012 * Math.max(0, Math.sin(a)), { N: 6, u: 4, v: 1, corta: (y, a) => y > 0.44 && Math.abs(Math.cos(a)) > 0.86 }), m);
    for (const s of [-1, 1]) { ombreira(R, S, s, { m, n: 4, r: 0.1, fio: e }); for (const y of [0.4, 0.3]) { p(caixa(0.024, 0.012, 0.006, S), o, s * 0.04 * S, y * S, (raio(P, y) + 0.04) * S); p(bola(0.007, S, 6, 5), o, s * 0.055 * S, y * S, (raio(P, y) + 0.041) * S); } }
    p(casca(P, S, -0.06, -0.1, 0.045, { N: 2, u: 8, v: 0.4 }), c); };
  TR.pc_rm_segmentata_t = (R, L, S, P) => TR.pc_rm_segmentata(R, L, S, P, 1);
  TR.pc_rm_toga = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'), m = mt('pano', C.branco, { roughness: 0.95 }), roxo = mt('pano', '#5a1e4a');
    p(casca(P, S, 0.546, -0.62, (y, a) => 0.018 + (y < -0.1 ? 0.09 * (-0.1 - y) : 0) + 0.006 * Math.sin(a * 7 + y * 9), { u: 5, v: 8, N: 40, pernas: 1, pende: -0.12 }), m);
    mangas(R, S, m, 0.088, 0.084, -0.2); const curva = new THREE.CatmullRomCurve3([[-0.2, 0.5, 0.0], [-0.05, 0.38, 0.12], [0.1, 0.18, 0.13], [0.2, 0.0, 0.08], [0.22, -0.12, 0.0]].map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S)));
    p(new THREE.TubeGeometry(curva, 24, 0.04 * S, 8), m, 0, 0, 0, 0, 0, 0, [1, 1, 1.3]); p(casca(P, S, -0.58, -0.62, (y, a) => 0.018 + 0.054, { N: 1, u: 6, v: 0.2, pernas: 1 }), roxo); };
  /* pernas */
  PN.pc_rm_faixas = (R, L, S) => { const m = mt('pano', '#8a7458'), e = mt('pano', '#6a5640'); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); a.p(torno([[-0.18, 0.094], [-0.3, 0.088], [-0.43, 0.085]], S, 18, 3, 3), m); b.p(torno([[0.02, 0.084], [-0.1, 0.082], [-0.2, 0.068]], S, 18, 3, 3), m);
    for (let k = 0; k < 7; k++) { b.p(aro(0.082 - k * 0.002, 0.004, S, 18), e, 0, (0.0 - k * 0.028) * S, 0, PI / 2 + 0.25, 0, 0); if (k < 4) a.p(aro(0.09 - k * 0.001, 0.004, S, 18), e, 0, (-0.22 - k * 0.05) * S, 0, PI / 2 + 0.25, 0, 0); } } };
  const tiras = (R, S, P, cor, ferro, avental) => { const { p } = novo(R.spine, 'pernas'), m = mt('couro', cor), f = ferro ? mt('ferro', '#8a8e96') : mt('ouro', '#b08a3e'), zc = -0.004, n = avental ? 6 : 16;
    for (let k = 0; k < n; k++) { const a = avental ? PI / 2 + (k - (n - 1) / 2) * 0.13 : k / n * 2 * PI, q = raio(P, -0.12, a) + 0.03; p(caixa(avental ? 0.03 : 0.05, avental ? 0.26 : 0.17, 0.008, S), m, Math.cos(a) * q * S, (avental ? -0.24 : -0.2) * S, (zc + Math.sin(a) * q) * S, 0, PI / 2 - a, 0);
      for (let j = 0; j < (avental ? 5 : 2); j++) p(avental ? caixa(0.026, 0.026, 0.006, S) : bola(0.008, S, 6, 5), f, Math.cos(a) * (q + 0.006) * S, (-0.14 - j * (avental ? 0.05 : 0.09)) * S, (zc + Math.sin(a) * (q + 0.006)) * S, 0, PI / 2 - a, 0); }
    p(casca(P, S, -0.04, -0.09, 0.04, { N: 2, u: 8, v: 0.4 }), mt('couro', TIRA)); if (avental) for (let k = 0; k < 6; k++) { const a = PI / 2 + (k - 2.5) * 0.3; p(caixa(0.03, 0.03, 0.006, S), f, Math.cos(a) * (raio(P, -0.065, a) + 0.045) * S, -0.065 * S, (zc + Math.sin(a) * (raio(P, -0.065, a) + 0.045)) * S, 0, PI / 2 - a, 0); } return p; };
  PN.pc_rm_saiote = (R, L, S, P) => tiras(R, S, P, C.couro, 0, 0);
  PN.pc_rm_cingulo = (R, L, S, P, t) => { tiras(R, S, P, C.couroE, 1, 1); PN.pc_rm_faixas(R, L, S); };
  PN.pc_rm_cingulo_t = (R, L, S, P) => PN.pc_rm_cingulo(R, L, S, P, 1);
  /* pés */
  PS.pc_rm_caligas = (R, L, S) => { const m = mt('couro', '#5a3a1e'), e = mt('couro', '#2a1a0c'), f = mt('ferro', '#8a8e96'); for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes');
    b.p(caixa(0.09, 0.02, 0.21, S), e, 0, -0.012 * S, 0.055 * S); for (let k = 0; k < 8; k++) b.p(bola(0.005, S, 5, 4), f, ((k % 2) - 0.5) * 0.05 * S, -0.024 * S, (-0.03 + k * 0.024) * S);
    for (let k = 0; k < 5; k++) b.p(aro(0.05 - k * 0.002, 0.007, S, 14, PI * 1.1), m, 0, (0.015 + k * 0.006) * S, (0.02 + k * 0.033) * S, 0, 0, PI * 0.95);
    b.p(bola(0.054, S, 14, 10), m, 0, 0.04 * S, -0.012 * S, 0, 0, 0, [1, 0.85, 1.05]); for (let k = 0; k < 3; k++) a.p(aro(0.066 - k * 0.002, 0.006, S, 16), m, 0, (-0.34 + k * 0.03) * S, 0, PI / 2, 0, 0); } };
  PS.pc_rm_grevas = (R, L, S, P, t) => { PS.pc_rm_caligas(R, L, S); const m = t ? mt('aco', '#b4bac6') : bronze(), c = mt('couro', TIRA); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes');
    a.p(torno([[0.03, 0.078], [-0.08, 0.088], [-0.2, 0.083], [-0.33, 0.07], [-0.38, 0.072]], S, 22, 2, 2, 3.4, -1.7), m); a.p(meia(0.085, S), m, 0, 0.01 * S, 0.016 * S, PI / 2, 0, 0, [0.96, 0.9, 1.04]); for (const y of [-0.12, -0.28]) a.p(torno([[y, 0.088], [y - 0.016, 0.086]], S, 16, 3, 0.3), c); } };
  PS.pc_rm_grevas_t = (R, L, S, P) => PS.pc_rm_grevas(R, L, S, P, 1);
  /* mãos */
  MA.pc_bracadeiras = (R, L, S) => { const m = mt('couro', '#5e3c1e'), e = mt('couro', '#2e1c0e'); for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.035, 0.055], [0.1, 0.062], [0.17, 0.072]], S, 18, 3, 1.5), m); for (const y of [0.06, 0.1, 0.14]) g.p(aro(0.064 + (y - 0.06) * 0.1, 0.004, S, 16), e, 0, y * S, 0, PI / 2); } };
  MA.pc_rm_manica = (R, L, S, P, t) => { MA.pc_bracadeiras(R, L, S); const m = metal(t), e = escuro(t), A = R.A, up = novo(A.sh, 'maos'), lo = novo(A.hand, 'maos');
    for (let k = 0; k < 6; k++) up.p(torno([[-0.03 - k * 0.04, 0.072 - k * 0.002], [-0.07 - k * 0.04, 0.07 - k * 0.002]], S, 20, 2, 0.5), k % 2 ? e : m);
    for (let k = 0; k < 4; k++) lo.p(torno([[0.06 + k * 0.035, 0.068 + k * 0.003], [0.095 + k * 0.035, 0.07 + k * 0.003]], S, 20, 2, 0.5), k % 2 ? e : m); };
  MA.pc_rm_manica_t = (R, L, S, P) => MA.pc_rm_manica(R, L, S, P, 1);
})();
/* ---- o foco aparece na mão livre do Mago (vai na ficha como ~fc1..3, como o escudo comprado) ---- */
const FOCO_VIS = ['foco_lituo', 'foco_tabua', 'foco_sibilinos'];
const focoVis = p => { const k = p && p.cls === 'mage' && typeof wandOf === 'function' ? wandOf(p) : null; return k ? FOCO_VIS.indexOf(k) + 1 : 0; };
if (typeof Nae !== 'undefined') {
  if (typeof pinfo === 'function' && typeof S !== 'undefined') Nae.gancho('pinfo', 'roma.focoVis', function (next, p) { const o = next(p); try { o.fco = focoVis(p); } catch (e) { } return o; }, 43659);
  if (typeof ivManda === 'function' && typeof S !== 'undefined') Nae.gancho('ivManda', 'roma.focoVis', function (next, p) { const a = p && p._fcoV, r = next(p); try { const v = focoVis(p); if (p && a !== v) { p._fcoV = v; Net.toAll({ t: 'pinfo', p: pinfo(p) }); } } catch (e) { } return r; }, 43660);
  if (typeof G !== 'undefined') {
    if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'roma.foco', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.fco) P.fco = e.fco; } catch (er) { } return P; }, 43661);
    if (typeof heroSprite3D === 'function') Nae.gancho('heroSprite3D', 'roma.foco', function (next, cls, skin, color, P) { if (P && P.fco && !P.uni) skin = String(skin) + '~fc' + P.fco; return next(cls, skin, color, P); }, 43662);
    if (typeof heroLook === 'function') Nae.gancho('heroLook', 'roma.foco', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const t = String(skinId || '').split('~').find(x => /^fc\d+$/.test(x)); if (t) L.foco = +t.slice(2); } catch (e) { } return L; }, 43663);
  }
  if (typeof buildHumanoid === 'function' && typeof THREE !== 'undefined') Nae.gancho('buildHumanoid', 'roma.foco', function (next, L, opts) { const R = next(L, opts); try { if (L && L.foco && R && R.B && R.B.hand) { const S = (opts && opts.scale) || 1, g = new THREE.Group(), k = FOCO_VIS[L.foco - 1];
      if (k === 'foco_lituo') { const m = mat('#a88a5a', 'wood'); g.add(mesh(cylG(0.012 * S, 0.012 * S, 0.34 * S, 8), m, 0, -0.06 * S, 0.03 * S)); const c = mesh(torG(0.045 * S, 0.011 * S, 6, 14, Math.PI * 1.3), m, 0.04 * S, -0.25 * S, 0.03 * S); c.rotation.z = Math.PI / 2; g.add(c); }
      else if (k === 'foco_tabua') { g.add(mesh(boxG(0.1 * S, 0.14 * S, 0.012 * S), mat('#7a7e86', 'darkmetal'), 0, -0.09 * S, 0.05 * S)); g.add(mesh(cylG(0.004 * S, 0.004 * S, 0.03 * S, 5), mat('#4a4c52', 'darkmetal'), 0, -0.05 * S, 0.06 * S)); }
      else if (typeof FOCO_DES !== 'undefined' && FOCO_DES[k]) FOCO_DES[k](g, S);
      else { g.add(mesh(boxG(0.11 * S, 0.15 * S, 0.05 * S), mat('#8a1c14', 'leather'), 0, -0.09 * S, 0.05 * S)); g.add(mesh(boxG(0.1 * S, 0.14 * S, 0.046 * S), mat('#e8dcb8', 'cloth'), 0.008 * S, -0.09 * S, 0.05 * S)); for (const s of [-1, 1]) g.add(mesh(boxG(0.03 * S, 0.03 * S, 0.054 * S), mat('#d8a83a', 'gold'), s * 0.04 * S, -0.03 * S, 0.05 * S)); }
      g.name = 'foco'; R.B.hand.add(g); } } catch (e) { console.warn('foco', e); } return R; }, 43664);
}
