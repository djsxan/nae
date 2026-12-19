// ============================================================
//  EQUIPAMENTO HISTÓRICO, ENTREGA 1: A BASE (v1.360.0, 18/12)
//  Resumo do dono (Claude Chat, 18/12): todo o equipamento passa a vir da história, em 14 povos. A etapa 1 é a Antiguidade
//  (Roma, Grécia, Egito e Celtas) em 5 entregas; esta é a base, que prepara o terreno:
//    · Povos e marcas: cada arma e peça pode dizer de que povo é, a época, a região, uma frase e se é Real ou Lenda
//      (aparece na Enciclopédia e na descrição do item). O equipamento de hoje ganha povo e nome histórico, mesmos números.
//    · Cobre e estanho: dois minérios novos, em veios no mapa (rochas com faixas de metal). Cobre é comum, estanho é raro.
//      O Hrodgar também vende os dois. Bronze = cobre + estanho: protege igual ao ferro no mesmo degrau e pesa 10% a mais.
//    · Degraus: recruta 20%, soldado 30%, elite 45%, elite temperada 55% por peça; uma peça pode ter proteção própria.
//    · Conjuntos: 5 peças do mesmo conjunto vestidas dão o nome do conjunto (sem bônus).
//    · Escudos em 3 tamanhos: pequeno 80 pontos, médio 100, grande 140. O pontinho de vida do escudo continua de 0 a 100%,
//      e o desgaste é proporcional ao tamanho. O grande deixa 5% mais lento enquanto está erguido.
//    · Textos corrigidos: machado (bate 12% mais), espadão (15%), o Cavaleiro sem "Pele de Aço", ícone da lança.
// ============================================================
const POVOS = {
  egito: { n: 'Egito', ic: '𓂀' }, grecia: { n: 'Grécia', ic: '🏛' }, roma: { n: 'Roma', ic: '🦅' }, celtas: { n: 'Celtas', ic: '☘' },
  nordicos: { n: 'Nórdicos', ic: 'ᚱ' }, francos: { n: 'Francos', ic: '⚜' }, bizancio: { n: 'Bizâncio', ic: '☦' }, normandos: { n: 'Normandos', ic: '⛵' }, cruzados: { n: 'Cruzados', ic: '✠' },
  polvora: { n: 'Europa da pólvora', ic: '💥' } };
const DEGRAUS = { recruta: { n: 'recruta', prot: 0.20 }, soldado: { n: 'soldado', prot: 0.30 }, elite: { n: 'elite', prot: 0.45 }, temperada: { n: 'elite temperada', prot: 0.55 } };
/* ficha histórica de cada item: povo, nome histórico (se muda), degrau, época, região, frase e marca (Real ou Lenda) */
const HIST = {};
function histPoe(ks, o) { for (const k of [].concat(ks)) HIST[k] = Object.assign({ marca: 'Real' }, HIST[k] || {}, o); }
/* o equipamento de hoje (seção E do resumo) */
histPoe('wp_waraxe', { povo: 'nordicos', nome: 'Machado dinamarquês', epoca: 'séculos X e XI', regiao: 'Escandinávia e Inglaterra', frase: 'O machado de cabo longo dos vikings e dos huscarlos dos reis anglo-saxões.' });
histPoe('wp_staff', { povo: 'nordicos', nome: 'Cajado de völva', epoca: 'séculos IX e X', regiao: 'Escandinávia', frase: 'Bastão das videntes nórdicas, achado em túmulos de mulheres como o de Fyrkat, na Dinamarca.' });
histPoe(['pc_gorro', 'pc_botas', 'pc_luvas_couro'], { povo: 'nordicos', degrau: 'recruta', epoca: 'séculos VIII a XI', regiao: 'Escandinávia', frase: 'Couro de boi e de foca: a roupa de trabalho de quem remava e lutava nos barcos longos.' });
histPoe(['pc_capuz', 'pc_calcas', 'pc_sapatos'], { povo: 'francos', degrau: 'recruta', epoca: 'séculos V a IX', regiao: 'Gália e Renânia', frase: 'Lã tingida e capuz: o que vestia o homem livre chamado à guerra pelo seu senhor.' });
histPoe('pc_elmo_aberto', { povo: 'francos', nome: 'Spangenhelm', degrau: 'soldado', epoca: 'séculos V a VIII', regiao: 'Gália e Germânia', frase: 'Elmo de placas presas numa armação de faixas de ferro, usado por francos, godos e lombardos.' });
histPoe(['pc_corselete', 'pc_perneiras'], { povo: 'francos', degrau: 'soldado', epoca: 'séculos VI a IX', regiao: 'Gália', frase: 'Couro fervido e endurecido, a armadura de quem não podia pagar uma cota de malha.' });
histPoe('wp_spear', { povo: 'normandos', nome: 'Lança de cavaleiro', epoca: 'século XI', regiao: 'Normandia e Inglaterra', frase: 'A lança levada sob o braço na carga dos cavaleiros, como na Tapeçaria de Bayeux.' });
histPoe(['pc_elmo_nasal', 'pc_cota', 'pc_coxotes'], { povo: 'normandos', degrau: 'soldado', epoca: 'século XI', regiao: 'Normandia', frase: 'Elmo cônico com nasal e cota de malha até os joelhos: o cavaleiro de Hastings.' });
histPoe('wp_sword', { povo: 'normandos', nome: 'Espada de armar', epoca: 'séculos XI a XIII', regiao: 'Europa ocidental', frase: 'A espada reta de uma mão com guarda em cruz, a arma do cavaleiro e o símbolo da cavalaria.' });
histPoe('wp_mace', { povo: 'cruzados', nome: 'Maça de flanges', epoca: 'séculos XII a XV', regiao: 'Europa e Oriente Próximo', frase: 'Cabeça de aletas de ferro, feita para amassar elmos e armaduras que a lâmina não cortava.' });
histPoe('wp_dagger', { povo: 'cruzados', nome: 'Misericórdia', epoca: 'séculos XIII a XV', regiao: 'Europa ocidental', frase: 'Adaga fina para atravessar as frestas da armadura do cavaleiro caído.' });
histPoe('wp_besta', { povo: 'cruzados', nome: 'Besta genovesa', epoca: 'séculos XII a XIV', regiao: 'Gênova', frase: 'Os besteiros de Gênova eram os mercenários mais procurados da Europa medieval.' });
histPoe('pc_gibao', { povo: 'cruzados', nome: 'Gambás', degrau: 'recruta', epoca: 'séculos XII a XIV', regiao: 'Europa ocidental', frase: 'Casaco acolchoado de linho, vestido sozinho ou por baixo da malha.' });
histPoe('pc_elmo_fechado', { povo: 'cruzados', nome: 'Grande elmo', epoca: 'século XIII', regiao: 'Europa ocidental', frase: 'Elmo cilíndrico de topo chato e frestas para os olhos: o elmo dos cruzados.' });
histPoe('esc_ferro', { povo: 'cruzados', nome: 'Escudo de cavaleiro', epoca: 'séculos XII e XIII', regiao: 'Europa ocidental', frase: 'O escudo grande do cavaleiro, de madeira coberta de couro e reforçada de ferro.' });
histPoe('wp_halberd', { povo: 'polvora', nome: 'Alabarda suíça', epoca: 'séculos XIV a XVI', regiao: 'Suíça', frase: 'Machado, ponta e gancho numa haste: a arma que deu aos camponeses suíços vitória sobre cavaleiros.' });
histPoe('wp_greatsword', { povo: 'polvora', nome: 'Montante', epoca: 'séculos XV e XVI', regiao: 'Península Ibérica e Alemanha', frase: 'A espada de duas mãos: o montante português e o zweihänder alemão.' });
histPoe('arco', { povo: 'polvora', nome: 'Arco longo inglês', epoca: 'séculos XIII a XV', regiao: 'Inglaterra e País de Gales', frase: 'O arco de teixo da altura de um homem, que venceu em Crécy e em Azincourt.' });
histPoe('wp_canhao', { povo: 'polvora', nome: 'Canhão de mão', epoca: 'séculos XIV e XV', regiao: 'China e Europa', frase: 'O primeiro tubo de pólvora levado na mão e aceso com um pavio.' });
histPoe(['pc_peitoral', 'pc_grevas', 'pc_manoplas', 'pc_elmo_fechado_aco', 'pc_peitoral_aco', 'pc_grevas_aco', 'pc_manoplas_aco'], { povo: 'polvora', conjunto: 'Arnês', epoca: 'século XV', regiao: 'Itália e Alemanha', frase: 'A armadura de placas completa do fim da Idade Média, feita em Milão e em Augsburgo.' });
histPoe('esc_broquel', { povo: 'polvora', epoca: 'séculos XIII a XVI', regiao: 'Europa ocidental', frase: 'Escudo pequeno de punho, levado junto da espada e usado para desviar golpes.' });
/* nomes históricos na tela (os números ficam os mesmos) */
const HIST_NOME_ANTES = {};
function histNomes() { for (const [k, h] of Object.entries(HIST)) { if (!h.nome) continue; if (typeof LOOT !== 'undefined' && LOOT[k]) { if (HIST_NOME_ANTES[k] == null) HIST_NOME_ANTES[k] = LOOT[k].name; LOOT[k].name = h.nome; } const w = typeof LOOT !== 'undefined' && LOOT[k] && LOOT[k].wpn; if (w && typeof WEAPONS !== 'undefined' && WEAPONS[w]) WEAPONS[w].n = h.nome; if (typeof PCA !== 'undefined' && PCA.p[k]) PCA.p[k][2] = h.nome; } }
/* a linha que vai na descrição e na Enciclopédia */
function histLinha(k) { const h = HIST[k]; if (!h || !h.povo) return ''; const P = POVOS[h.povo]; return P.n + (h.degrau ? ', ' + DEGRAUS[h.degrau].n : '') + ' · ' + h.epoca + ' · ' + h.regiao + ' · ' + h.marca; }

/* textos corrigidos (o resumo pediu na base) */
function histTextos() { if (typeof LOOT === 'undefined') return;
  const tr = (k, a, b) => { if (LOOT[k] && LOOT[k].desc) LOOT[k].desc = LOOT[k].desc.replace(a, b); };
  tr('wp_waraxe', 'bate 25% mais', 'bate 12% mais'); tr('wp_greatsword', 'bate 35% mais', 'bate 15% mais');
  if (LOOT.wp_spear) LOOT.wp_spear.icon = '🔱'; if (typeof WEAPONS !== 'undefined' && WEAPONS.spear) WEAPONS.spear.icon = '🔱'; if (LOOT.wp_halberd) LOOT.wp_halberd.icon = '🪓'; if (typeof WEAPONS !== 'undefined' && WEAPONS.halberd) WEAPONS.halberd.icon = '🪓'; }

/* ---- cobre, estanho e bronze ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  cobre: { name: 'Minério de Cobre', price: 4, icon: '🟠', color: '#c8743a', desc: 'Pedra com veios de cobre. Comum. Com estanho vira bronze na Forja.' },
  estanho: { name: 'Minério de Estanho', price: 12, icon: '⚪', color: '#b8bcc4', desc: 'Pedra com estanho, raro: os veios ficam longe da cidade. Uma parte de estanho para três de cobre faz o bronze.' } });
if (typeof ITEM_KG !== 'undefined') { ITEM_KG.cobre = 2; ITEM_KG.estanho = 2; }
if (typeof TRADE !== 'undefined' && TRADE.smith && TRADE.smith.sell) { TRADE.smith.sell.cobre = 20; TRADE.smith.sell.estanho = 6; }
if (typeof PCA !== 'undefined') { PCA.mat.bronze = { n: 'bronze', prot: 0.45, kg: 2.75, preco: 90 }; PCA.cor.bronze = '#8a6638'; PCA.prot = PCA.prot || {}; }   /* PCA.prot[k]: proteção própria da peça (degrau), acima da do material */

/* ---- veios no mapa ---- */
if (typeof O !== 'undefined') { if (O.VEIO_COBRE == null) O.VEIO_COBRE = 91; if (O.VEIO_ESTANHO == null) O.VEIO_ESTANHO = 92; if (typeof BLOCKING !== 'undefined') { BLOCKING.add(O.VEIO_COBRE); BLOCKING.add(O.VEIO_ESTANHO); } }
if (typeof GATHER !== 'undefined') {
  GATHER.VEIO_COBRE = { tool: 'pickaxe', prof: 'minerador', item: 'cobre', min: 2, rare: 'estanho', rp: 0.03, verb: 'quebrar veio de cobre' };
  GATHER.VEIO_ESTANHO = { tool: 'pickaxe', prof: 'minerador', item: 'estanho', min: 4, rare: 'gem', rp: 0.08, verb: 'quebrar veio de estanho' }; }
const VEIO = { cobre: { longe: 45, p: 0.16, seed: 7711 }, estanho: { longe: 120, p: 0.025, seed: 7712 } };
/* nas rochas e pedras de fora da cidade; o estanho só bem longe. Determinístico (todos os clientes geram igual) */
function veiosPoe() { if (typeof WORLD === 'undefined' || !WORLD.obj || typeof O === 'undefined' || typeof hash2 !== 'function') return { cobre: 0, estanho: 0 }; const n = { cobre: 0, estanho: 0 }, C = typeof CENTER !== 'undefined' ? CENTER : MAP_W / 2;
  for (let y = 2; y < MAP_H - 2; y++) for (let x = 2; x < MAP_W - 2; x++) { const i = y * MAP_W + x, o = WORLD.obj[i]; if (o !== O.BOULDER && o !== O.ROCK) continue; if (WORLD.bld && WORLD.bld[i] >= 0) continue; if (WORLD.zone && WORLD.zone[i] === Z.VILLAGE) continue;
    const d = Math.hypot(x - C, y - C);
    if (d > VEIO.estanho.longe && hash2(x, y, VEIO.estanho.seed) < VEIO.estanho.p) { WORLD.obj[i] = O.VEIO_ESTANHO; n.estanho++; }
    else if (d > VEIO.cobre.longe && hash2(x, y, VEIO.cobre.seed) < VEIO.cobre.p) { WORLD.obj[i] = O.VEIO_COBRE; n.cobre++; } }
  return n; }
const VEIOS_N = (typeof TEST3D === 'undefined' || !TEST3D) ? veiosPoe() : { cobre: 0, estanho: 0 };
/* desenho: a mesma rocha de sempre, com faixas de metal e pepitas que brilham */
function mVeio(tipo) { return v => { const g = rockGeo(1900 + v * 11 + (tipo === 'estanho' ? 5 : 0), 0.7, 1.1, 0.85, 1.0).translate(0, 0.32, 0), M = tipo === 'estanho' ? ['#e8eef4', '#bcc8d6'] : ['#b8652c', '#e08a48'], pedra = tipo === 'estanho' ? '#4c4a46' : '#6a665e';
    vcolor(g, (c, x, y, z, ny) => { const f = Math.sin(x * 6 + y * 9 + z * 4 + vnoise(x * 3, z * 3, 31) * 5), m = ny > 0.6 && vnoise(x * 4, z * 4, 19) > 0.62; c.set(m ? '#5a7034' : f > 0.55 ? M[0] : f > 0.3 ? M[1] : pedra); c.convertSRGBToLinear(); });
    const o = grp(mk(g, smat('rock', '#ffffff', { vc: true, bump: 1.5 }))), met = smat(null, M[1], { metal: 1, rough: 0.28 });
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + v, r = 0.56 + 0.06 * (k % 2), pe = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + 0.03 * (k % 3), 0), met); pe.position.set(Math.cos(a) * r, 0.3 + 0.18 * ((k * 7) % 3) / 2, Math.sin(a) * r * 0.8); pe.rotation.set(a, a * 2, 0); o.add(pe); }
    return o; }; }
if (typeof NATURE !== 'undefined' && typeof rockGeo === 'function') { NATURE.veioCobre = [mVeio('cobre'), 1.1]; NATURE.veioEstanho = [mVeio('estanho'), 1.1]; }
if (typeof CASTS !== 'undefined' && typeof O !== 'undefined') { CASTS.add(O.VEIO_COBRE); CASTS.add(O.VEIO_ESTANHO); }

/* ---- escudos em 3 tamanhos ---- */
const ESC_TAM = { pequeno: { n: 'pequeno', pts: 80, vel: 1 }, medio: { n: 'médio', pts: 100, vel: 1 }, grande: { n: 'grande', pts: 140, vel: 0.95 } };
const ESC_DE = { esc_broquel: 'pequeno', esc_ferro: 'grande' };   /* o Cavaleiro de vocação usa o médio */
function escTam(p) { const k = typeof escuDe === 'function' ? escuDe(p) : null; return ESC_TAM[(k && ESC_DE[k]) || 'medio']; }
if (typeof LOOT !== 'undefined') for (const [k, t] of Object.entries(ESC_DE)) if (LOOT[k]) { LOOT[k].desc = LOOT[k].desc.replace(/ Mais pesado, aguenta mais\./, ''); if (!/Escudo (pequeno|médio|grande):/.test(LOOT[k].desc)) LOOT[k].desc += ' Escudo ' + ESC_TAM[t].n + ': ' + ESC_TAM[t].pts + ' pontos' + (t === 'grande' ? '; erguido, deixa 5% mais lento.' : '.'); }

/* ---- armas históricas na rede: viajam como a arma de base (o código cabe em 4 bits) e o nome vai nas informações do jogador ---- */
function wpnBase(k) { const W = typeof WEAPONS !== 'undefined' && WEAPONS[k]; return W && W.base && WPN_CODE.indexOf(k) < 0 ? W.base : k; }
/* armas com base (históricas e de arremesso) usam os golpes e os combos da arma de base */
function histBases() { if (typeof WEAPONS === 'undefined' || typeof COMBO_SEQ === 'undefined') return; for (const k in WEAPONS) { const b = WEAPONS[k].base; if (b && b !== k && !COMBO_SEQ[k] && COMBO_SEQ[b]) COMBO_SEQ[k] = COMBO_SEQ[b]; }
  /* aba Habilidades: as armas históricas entram na lista de armas, com a própria miniatura */
  if (typeof HAB !== 'undefined') for (const k in WEAPONS) if (WEAPONS[k].base && USE[k] && !HAB.grupos[0][2].includes(k)) { HAB.grupos[0][2].push(k); HAB.ic[k] = [WEAPONS[k].k, 'dano']; } }
histBases();
/* ---- conjuntos: 5 peças do mesmo conjunto vestidas dão o nome ---- */
function histConjunto(eq) { if (!eq || typeof PCA === 'undefined') return null; let c = null; for (const e of PCA.esp) { const k = eq[e], h = k && HIST[k]; if (!h || !h.conjunto) return null; if (c && c !== h.conjunto) return null; c = h.conjunto; } return c; }

histNomes(); histTextos();
if (typeof LOOT !== 'undefined') for (const k of Object.keys(HIST)) { const l = histLinha(k); if (l && LOOT[k] && LOOT[k].desc && !LOOT[k].desc.includes(l)) LOOT[k].desc += ' ' + l + '.'; }

if (typeof Nae !== 'undefined') {
  /* servidor: o desgaste do escudo respeita o tamanho; a proteção própria da peça (degrau) */
  if (typeof shieldWear === 'function' && typeof S !== 'undefined') Nae.gancho('shieldWear', 'historia.escudo', function (next, p, n) { return next(p, n * 100 / escTam(p).pts); }, 43601);
  if (typeof pcaProt === 'function' && typeof S !== 'undefined') Nae.gancho('pcaProt', 'historia.degrau', function (next, p, part) { const r = next(p, part); try { const k = typeof pc4Peca === 'function' && pc4Peca(p, part), q = k && PCA.prot && PCA.prot[k]; if (q != null) { const base = PCA.mat[PCA.p[k][1]].prot; return base > 0 ? Math.min(0.8, r * q / base) : r; } } catch (e) { } return r; }, 43602);
  if (typeof pinfo === 'function' && typeof S !== 'undefined') Nae.gancho('pinfo', 'historia.arma', function (next, p) { const o = next(p); try { const k = wpnKey(p); o.hw = k && wpnBase(k) !== k ? k : ''; } catch (e) { } return o; }, 43603);
  if (typeof wpnSwap === 'function' && typeof S !== 'undefined') Nae.gancho('wpnSwap', 'historia.arma', function (next, p, k) { const a = p && wpnKey(p), r = next(p, k); try { const b = p && wpnKey(p); if (p && a !== b && (wpnBase(a) !== a || wpnBase(b) !== b)) Net.toAll({ t: 'pinfo', p: pinfo(p) }); } catch (e) { } return r; }, 43604);
  if (typeof heroPoseFor === 'function' && typeof G !== 'undefined') Nae.gancho('heroPoseFor', 'historia.arma', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e !== G.me && e.hw && WEAPONS[e.hw] && P.wpn === wpnBase(e.hw)) P.wpn = e.hw; } catch (er) { } return P; }, 43605);
  /* cliente: o escudo grande erguido deixa 5% mais lento */
  if (typeof speedMul === 'function' && typeof G !== 'undefined') Nae.gancho('speedMul', 'historia.escudo', function (next) { let v = next(); try { if (G.parrying) { const Q = (typeof ivEu === 'function' && ivEu()) || G.eq || {}, t = ESC_TAM[ESC_DE[Q.secundaria]]; if (t) v *= t.vel; } } catch (e) { } return v; }, 43606);
  /* cliente: os veios desenhados */
  if (typeof objSprite === 'function' && typeof G !== 'undefined') Nae.gancho('objSprite', 'historia.veios', function (next, o, x, y) { if (o === O.VEIO_COBRE || o === O.VEIO_ESTANHO) { const v = ((x * 7 + y * 13) >>> 0) % 3; return (typeof natureSprite === 'function' && natureSprite(o === O.VEIO_COBRE ? 'veioCobre' : 'veioEstanho', v)) || next(O.BOULDER, x, y); } return next(o, x, y); }, 43607);
}
