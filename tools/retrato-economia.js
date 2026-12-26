/* Retrato da economia (fase de melhorias, 28/11): simula DIAS dias do servidor inteiro (hostTick a cada 100 ms do
   relógio) num mundo sem jogadores e conta, por tipo de negócio NPC, receita, custo e lucro por dia, quantos fecharam,
   e a carteira dos moradores. Também mede o tempo de processador por tique (Node, sem desenho).
   Só mede; não muda nenhum número do jogo. Determinístico (tools/carregar-jogo.js, sorteio com semente).
   26/12: lê também o celeiro e a população (etapas B e D da simulação), mostra os avisos que o jogo engole e acusa
   ECONOMIA PARADA quando algum negócio aberto não fechou nenhum dia (foi assim que apareceu o relógio dividido do
   estateTick com os estados de magia, que congelou os negócios da v1.286.0 à v1.416.0).
   Uso: DIAS=10 node tools/retrato-economia.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => { const k = a.map(x => x && x.message ? x.message : String(x)).join(' ').slice(0, 110); J.ctx.__avisos[k] = (J.ctx.__avisos[k] || 0) + 1; }, error() { }, info() { }, debug() { } };
J.ctx.__avisos = {};
J.ctx.__DIAS = +(process.env.DIAS || 10); J.ctx.__hr = () => Number(process.hrtime.bigint()) / 1e6;
J.run(`(function () {
  const out = [], P = s => out.push(s), r1 = v => Math.round(v * 10) / 10;
  initNpcs(); estateLoad();
  const DAY = ESTATE_DAY_MS, d0 = estDay(), NB = () => npcbAll();
  const res = () => Object.values(S.npcs).filter(n => !n.transient && !n.dead && n.gold != null && !/^(guard|captain)/.test(n.kind || ''));
  let g0 = null; const n0ids = Object.keys(S.npcs).length;
  const tk = []; let erros = {};
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } }
    const a = __hr(); try { hostTick(); } catch (e) { const k = String(e.message).slice(0, 80); erros[k] = (erros[k] || 0) + 1; } tk.push(__hr() - a); };
  const diaInfo = [];
  for (let d = 0; d < __DIAS; d++) { const n0 = tk.length; for (let k = 0; k < DAY / 100; k++) passo();
    const N = NB(), abertos = Object.values(N).filter(B => !B.closed).length, R = res(), gs = R.map(n => n.gold || 0).sort((a, b) => a - b);
    if (d === 0) { g0 = {}; for (const n of res()) g0[n.id] = n.gold || 0; }   /* a carteira dos moradores aparece no fim do 1º dia */
    diaInfo.push('  dia ' + (estDay() - d0) + ': negócios abertos ' + abertos + '/' + Object.keys(N).length + ' · moradores ' + R.length + ' · carteira média ' + Math.round(gs.reduce((x, y) => x + y, 0) / Math.max(1, gs.length)) + ' · mediana ' + (gs[gs.length >> 1] || 0) + (() => { const m = Math.round(gs.reduce((x, y) => x + y, 0)), ng = Math.round(Object.values(N).reduce((x, B) => x + (B.cofre || 0) - (B.debt || 0), 0)), tz = Math.round((typeof coroaTr === 'function' ? coroaTr() : 0)); return ' · OURO TOTAL ' + (m + ng + tz) + ' (moradores ' + m + ', negócios ' + ng + ', tesouro ' + tz + ')' + (S.coroaFlux ? ' · tesouro no dia: +' + Math.round(S.coroaFlux.in) + ' −' + Math.round(S.coroaFlux.out) : ''); })() + (S.npcFlux ? ' · no dia: ganharam ' + Math.round(S.npcFlux.ganho) + ', gastaram ' + Math.round(S.npcFlux.gasto) : '') + ' (min ' + (gs[0] || 0) + ', máx ' + (gs[gs.length - 1] || 0) + ') · tique médio ' + (tk.slice(n0).reduce((s, x) => s + x, 0) / (tk.length - n0)).toFixed(2) + ' ms' + (() => { let t = ''; if (typeof celRec === 'function') { const C = celRec(), H = C && C.hist[C.hist.length - 1]; if (C) t += ' · celeiro: trigo ' + Math.round(C.wheat) + ', farinha ' + Math.round(C.flour) + ', ' + C.nivel + (H ? ', famintos ' + H.fam + ', mortes de fome ' + H.m : '') + ', comida ' + MKT.food + '×'; } return t; })()); }
  P('== ' + __DIAS + ' dias simulados (' + tk.length + ' tiques de 100 ms)'); out.push(...diaInfo);
  /* tempo por tique */
  const s = tk.slice().sort((a, b) => a - b), pc = q => r1(s[Math.min(s.length - 1, Math.floor(s.length * q))] * 100) / 100;
  P('== tempo de processador por tique (Node, sem desenho): média ' + r1(tk.reduce((a, b) => a + b, 0) / tk.length * 100) / 100 + ' ms · p50 ' + pc(0.5) + ' · p95 ' + pc(0.95) + ' · p99 ' + pc(0.99) + ' · máximo ' + r1(s[s.length - 1]) + ' ms');
  /* negócios NPC por tipo */
  const N = NB(), por = {};
  for (const pid in N) { const B = N[pid], PP = PROPS_BY[pid], k = PP.kind + (PP.wk ? '/' + PP.wk : '') + (PP.shopType ? '/' + PP.shopType : ''); const H = (B.hist || []).filter(h => h.d > d0);   /* sem o 1º dia (as lojas compram o estoque inicial) */
    const T = por[k] = por[k] || { n: 0, rev: 0, cost: 0, dias: 0, fech: 0, cofre: 0, nomes: [] }; T.n++; T.nomes.push(PP.name); T.cofre += B.cofre || 0; T.fech += H.some(h => h.closed) || B.closed ? 1 : 0;
    for (const h of H) { T.rev += h.rev || 0; T.cost += h.cost || 0; T.dias++; } }
  P('== negócios NPC (média por dia de funcionamento, sem o 1º dia, em ouro)');
  for (const [k, T] of Object.entries(por).sort((a, b) => (b[1].rev - b[1].cost) / Math.max(1, b[1].dias) - (a[1].rev - a[1].cost) / Math.max(1, a[1].dias))) {
    const dd = Math.max(1, T.dias); P('  ' + k.padEnd(18) + ' receita ' + String(Math.round(T.rev / dd)).padStart(5) + ' · custo ' + String(Math.round(T.cost / dd)).padStart(5) + ' · lucro ' + String(Math.round((T.rev - T.cost) / dd)).padStart(5) + ' · cofre no fim ' + Math.round(T.cofre / T.n) + (T.fech ? ' · FECHOU ' + T.fech + 'x' : '') + '  (' + T.nomes.join(', ').slice(0, 60) + ')'); }
  { const par = Object.keys(N).filter(pid => !N[pid].closed && !(N[pid].hist || []).some(h => h.d > d0)); if (__DIAS >= 2 && par.length) P('!! ECONOMIA PARADA: ' + par.length + '/' + Object.keys(N).length + ' negócios abertos sem nenhum dia fechado no histórico (o bizHour/npcbDayEnd não está rodando pelo hostTick)'); }
  /* moradores */
  const R = res().filter(n => g0 && g0[n.id] != null), DD = Math.max(1, __DIAS - 1), dg = R.map(n => ((n.gold || 0) - g0[n.id]) / DD).sort((a, b) => a - b);
  const porOf = {}; for (const n of R) { const k = n.kind || '?'; (porOf[k] = porOf[k] || []).push(((n.gold || 0) - g0[n.id]) / DD); }
  P('== moradores: ' + R.length + ' · variação da carteira por dia: mediana ' + r1(dg[dg.length >> 1] || 0) + ' · 10% mais pobres ' + r1(dg[Math.floor(dg.length * 0.1)] || 0) + ' · 10% mais ricos ' + r1(dg[Math.floor(dg.length * 0.9)] || 0));
  P('  por ofício (média de ouro ganho por dia, já descontado o que gastam): ' + Object.entries(porOf).filter(([, a]) => a.length >= 2).map(([k, a]) => k + ' ' + r1(a.reduce((s, x) => s + x, 0) / a.length) + ' (' + a.length + ')').sort().join(' · '));
  { const zer = {}; for (const n of R) { const k = n.kind || '?'; zer[k] = zer[k] || [0, 0, 1e9]; zer[k][1]++; if ((n.gold || 0) <= 0) zer[k][0]++; zer[k][2] = Math.min(zer[k][2], Math.round(n.gold || 0)); } P('  carteira no fim por ofício (zerados/total, menor carteira): ' + Object.entries(zer).sort().map(([k, z]) => k + ' ' + z[0] + '/' + z[1] + ' min ' + z[2]).join(' · ')); }
  P('== mortos durante a simulação: ' + Object.values(S.npcs).filter(n => n.dead).length + ' · NPCs no começo ' + n0ids + ', no fim ' + Object.keys(S.npcs).length + ' (inclui visitantes de passagem)');
  if (typeof popRec === 'function' && S.estate.pop) { const R = S.estate.pop; P('== população: moradores novos ' + Object.keys(R.novos || {}).length + ' · nasceram ' + (R.nasceram || 0) + ' · chegaram ' + (R.chegaram || 0) + ' · foram embora ' + (R.foram || 0) + ' · mortes (velhice/doença) ' + (R.mortos || 0)); }
  if (typeof celRec === 'function' && celRec()) { const C = celRec(); P('== celeiro por dia (trigo/farinha/entrou/consumo/famintos/mortes/nível): ' + C.hist.filter(h => h.d >= d0).map(h => [h.w, h.f, h.in, h.cons, h.fam, h.m, h.n].join('/')).join(' · ')); }
  if (Object.keys(__avisos).length) P('== avisos que o jogo engoliu: ' + Object.entries(__avisos).map(([k, n]) => n + '× ' + k).join(' | '));
  if (Object.keys(erros).length) P('== erros no tique: ' + JSON.stringify(erros));
  console.log(out.join(String.fromCharCode(10)));
})();`);
