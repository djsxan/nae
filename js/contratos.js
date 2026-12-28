/* ============================================================
   CONTRATOS DE CAÇA (v1.426.0) — redesenho dos monstros, entrega 10: as missões pedem as criaturas novas.
   Os contratos da Capitã Varn ficam em QUESTS (js/config.js); os reais em conOffers (js/court.js); as tarefas das casas em
   hTaskOffer (js/houses.js); as dos vassalos em L2.mons (js/casa2.js). Aqui: o nome de cada criatura no singular e no plural e
   a região onde ela vive (MC_ONDE), usados em todas essas telas. O teste (tools/testes/contratostest.js) confere as regiões com
   as tabelas que de fato fazem nascer (BANDO.zonas e BASTIONS).
   ============================================================ */
/* onde: nomes das regiões e redutos (iguais aos do mapa); x: o que falta saber para achar */
const MC_ONDE = {
  rat: ['Campos de Nae'], boar: ['Campos de Nae', 'Olivais e Vinhas', 'Bosque dos Sobreiros'], wolf: ['Pinhal do Norte', 'Serra do Norte'], bandit: ['Campos de Nae', 'Terras do Oeste'],
  trasgo: ['Campos de Nae', 'Olivais e Vinhas', 'só à noite'], spider: ['Pinhal do Norte', 'Mina de Prata Abandonada'], kappa: ['Salinas Podres', 'na água'], swampwitch: ['Salinas Podres', 'perto dos kappas'],
  estepe: ['Terras do Oeste'], deserter: ['Torre dos Desertores', 'Pinhal do Norte'], ghul: ['Colinas da Necrópole', 'Pico Cinzento'], draugr: ['Colinas da Necrópole'], kooni: ['Acampamento do Oeste'], orc: ['Acampamento do Oeste'],
  kishi: ['Bosque dos Sobreiros', 'e nas estradas, ao entardecer'], impundulu: ['Pico Cinzento', 'só durante a tempestade'], mapinguari: ['Mata Antiga', 'de dia; à noite, dorme'],   /* v1.430 */
  rakshasa: ['Pico Cinzento', 'só à noite'], jiangshi: ['Colinas da Necrópole', 'só à noite, com o sacerdote'], vetala: ['Colinas da Necrópole', 'numa árvore'],   /* v1.431 */
  harpia: ['Pico Cinzento'], trollm: ['Pico Cinzento', 'de noite, ou de dia com chuva'], lobis: ['Pico Cinzento', 'Mata Antiga', 'só na lua cheia'],
  deserterchief: ['Torre dos Desertores'], smugglercap: ['Enseada dos Contrabandistas'], cryptlord: ['Necrópole dos Primeiros Reis'], elderslime: ['Salinas Podres'], spiderqueen: ['Mina de Prata Abandonada'], orcchief: ['Acampamento do Oeste'], troll: ['Garganta do Troll'],
};
const MC_ELA = new Set(['rat', 'spider', 'swampwitch', 'harpia', 'spiderqueen']);
/* "3 harpias", "1 meiga"; os chefes têm nome próprio */
function mcNome(k, n) { const q = typeof JR !== 'undefined' && JR.mon[k]; return q ? q[n === 1 ? 0 : 1] : (MON[k] || {}).name || k; }
const mcChefe = k => !!(MON[k] && MON[k].boss);
const mcPede = (k, n) => mcChefe(k) ? (MC_ELA.has(k) ? 'a ' : 'o ') + MON[k].name : n + ' ' + mcNome(k, n);
const mcOnde = k => (MC_ONDE[k] || []).join(' · ');
if (typeof JR !== 'undefined') Object.assign(JR.mon, { trasgo: ['trasgo', 'trasgos'], deserter: ['desertor', 'desertores'], desesc: ['desertor de escudo', 'desertores de escudo'] });
/* na Jornada: contratos reais, a tarefa da casa nobre e a caçada pedida por um lorde (antes só apareciam no castelo e no casarão) */
if (typeof JR_FONTES !== 'undefined') {
  const mcLinha = (id, tipo, n, de, c, onde, pr, volta, pos) => { const f = c.n - c.got, pronta = f <= 0; return { id, tipo, n, img: 'm-' + c.mon, de, pz: pronta ? volta : mcChefe(c.mon) ? 'Derrotar ' + mcPede(c.mon, 1) : 'Abater ' + (c.got ? 'mais ' : '') + f + ' ' + mcNome(c.mon, f), d: pronta ? '' : 'Procure em: ' + onde + '.', ps: [[Math.min(c.got, c.n) + ' de ' + c.n + ' ' + mcNome(c.mon, c.n), pronta]], v: [Math.min(c.got, c.n), c.n], pronta, pos: pronta ? pos : jrBicho(p_(), c.mon, onde), pr }; };
  let mcP = null; const p_ = () => mcP;
  JR_FONTES.reais = function (p, L) { if (!S.estate || typeof crownRec !== 'function') return; mcP = p; const A = Object.values(S.npcs || {}).find(n => n.court === 'herald' && !n.dead); conList(crownRec(), crownKey(p)).forEach((c, i) => L.push(mcLinha('real' + i, 'Contrato', 'Contrato real: ' + mcPede(c.mon, c.n), A ? jrDe(A.id, 'Mestre Bram') : ['', '', 'Mestre Bram'], c, mcOnde(c.mon), { g: c.g, tx: c.f + ' de favor da coroa' }, 'Entregar ao Mestre Bram, na entrada do castelo', A ? jrNpc(A.id) : null))); };
  JR_FONTES.casas = function (p, L) { if (!S.estate || !S.estate.houses || typeof hRec !== 'function') return; mcP = p; const t = hRec().task[estOwner(p)], H = t && HOUSE_BY[t.h]; if (!H) return; const n = Object.values(S.npcs || {}).find(q => q.house === H.id && q.hrole === 'lord' && !q.dead); L.push(mcLinha('casa', 'Pedido', 'Tarefa da ' + H.n, n ? jrDe(n.id) : ['', '', H.n], t, mcOnde(t.mon), { g: t.g, tx: t.f + ' de favor da casa' }, 'Voltar ao casarão', n ? jrNpc(n.id) : null)); };
  JR_FONTES.vassalo = function (p, L) { if (!S.estate || typeof vtMine !== 'function') return; const M = vtMine(estOwner(p)); if (!M || M.t.k !== 'hunt') return; mcP = p; L.push(mcLinha('vassalo', 'Pedido', 'Caçada do seu lorde', ['', '', 'Seu lorde'], Object.assign({}, M.t, { got: M.t.got | 0 }), mcOnde(M.t.mon), { tx: 'pagamento do casarão' }, 'Cumprida', null)); };
}
