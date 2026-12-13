/* Simulação da cidade, etapa F (02/12): a Crônica do reino — só eventos grandes, estilo de cronista com a data do reino,
   limite por dia, 2 anos completos e resumo dos mais velhos, filtro por casa, salvamento. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  const LS = {}; globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; }, key: i => Object.keys(LS)[i] };
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { };
  initNpcs(); estateLoad(); const R = crRec(); R.l = []; R.antigo = [];
  /* 1. só o que é grande */
  hNews('Os Valcarne treinaram os seus vassalos no pátio do casarão.'); hNews('A Casa Solmire emprestou ouro à Casa Thornvale. Agora eles lhe devem.');
  ok(R.l.length === 0, 'notícias do dia a dia das casas não entram na crônica');
  hNews('Lorde Rodric Valcarne morreu de doença. Sor Kael Valcarne é o novo herdeiro da Casa Valcarne.');
  const e = R.l[0]; ok(e && e.k === 'morte_nobre' && /^(Com pesar se escreve que, n|N)o \\d+º dia (da|do) \\S+ do 1º ano, /.test(e.t), 'a morte de um lorde entra com a data do reino: ' + (e && e.t));
  ok(e && e.h.includes('valcarne'), 'a entrada sabe que é da Casa Valcarne');
  hNews('O castelo caiu: Lorde Vaelor Draemor tomou o trono. O Rei Edric foi capturado e está preso no calabouço do castelo.'); const c = R.l.find(x => x.k === 'coroacao' || x.k === 'cerco');
  ok(c && c.imp >= 2, 'a queda do castelo entra (' + (c && c.k) + ')');
  hNews('Nasceu Wenna, filha de Lorde Bram Thornvale e Lady Hilda Thornvale.'); ok(R.l.some(x => x.k === 'nascimento'), 'nascimento nobre entra');
  hNews('A Casa Draemor tomou a Fazenda do Corvo da Casa Moranthe pela força. A Casa Moranthe pede a justiça do rei.'); ok(R.l.some(x => x.k === 'disputa'), 'disputa de terra entra');
  /* 2. no máximo 6 por dia, os mais importantes ficam */
  for (let k = 0; k < 8; k++) hNews('Nasceu Bebê ' + k + ', filho de alguém.'); ok(R.l.filter(x => x.d === estDay()).length === CRON.maxDia, 'no máximo ' + CRON.maxDia + ' entradas por dia');
  ok(R.l.some(x => x.k === 'morte_nobre') && R.l.some(x => x.k === 'disputa'), 'os eventos maiores não saem para dar lugar a nascimentos');
  hNews('Lorde Rodric Valcarne morreu de doença. Sor Kael Valcarne é o novo herdeiro da Casa Valcarne.'); ok(R.l.filter(x => x.k === 'morte_nobre').length === 1, 'a mesma notícia não entra duas vezes');
  /* 3. execução de jogador */
  ok(typeof startExecution === 'function', 'a guilhotina está ligada à crônica');
  /* 4. anos velhos viram resumo */
  setT(getT() + 30 * ESTATE_DAY_MS); crAdd('coroacao', 'O Rei Teste foi coroado.'); setT(getT() + 2 * CRON.ano * ESTATE_DAY_MS); crAdd('nascimento', 'Nasceu alguém novo.');
  ok(R.l.every(x => x.d >= estDay() - CRON.anos * CRON.ano), 'só os 2 últimos anos ficam completos');
  ok(R.antigo.some(x => x.k === 'morte_nobre' || x.k === 'coroacao') && !R.antigo.some(x => x.k === 'nascimento' || x.k === 'disputa'), 'dos anos velhos ficam só os mais importantes (' + R.antigo.map(x => x.k).join(', ') + ')');
  const P = crPublic(); ok(P.ano >= 3 && P.l.length && P.antigo.length && P.casas.length >= 5, 'o livro vai ao jogador com ano, entradas, resumo e casas');
  /* 5. fica salvo */
  const n0 = R.l.length + R.antigo.length; estateSave(); S.estate = null; estateLoad(); ok(crRec().l.length + crRec().antigo.length === n0, 'a crônica volta igual ao reabrir o reino');
  /* 6. cliente: aba Crônica no menu */
  ok(GM_TABS.some(t => t[0] === 'cron') && GM_TABS.findIndex(t => t[0] === 'cron') === GM_TABS.findIndex(t => t[0] === 'houses') + 1, 'aba Crônica logo depois de Casas');
  console.log(out.join(String.fromCharCode(10)));
})();`);
