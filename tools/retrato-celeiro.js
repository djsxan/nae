/* Retrato do Celeiro da Coroa e das terras (etapas B e C, 02/12): simula DIAS dias do servidor inteiro, sem jogadores, e
   mostra dia a dia a estação, o celeiro (trigo, farinha, dias de reserva, nível), o que entrou e saiu, quantos moradores
   ficaram sem comer, mortes de fome, o preço da comida e os bens com preço de mercado fora do normal; no fim, os negócios.
   Só mede. Uso: DIAS=28 node tools/retrato-celeiro.js   (INICIO=n começa no dia n do ano: 0 primavera, 7 verão, 14 outono, 21 inverno) */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => { J.ctx.__warn = (J.ctx.__warn || 0) + 1; if ((J.ctx.__warn || 0) < 6) process.stdout.write('aviso: ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.ctx.__DIAS = +(process.env.DIAS || 28); J.ctx.__INI = +(process.env.INICIO || 0); J.ctx.__hr = () => Number(process.hrtime.bigint()) / 1e6;
J.run(`(function () {
  const out = [], P = s => out.push(s);
  { const d0 = Math.floor(getT() / ESTATE_DAY_MS), alvo = Math.ceil(d0 / 28) * 28 + __INI; setT(alvo * ESTATE_DAY_MS + ESTATE_DAY_MS * 0.26); }   /* começa às 6h do dia escolhido do ano */
  initNpcs(); estateLoad();
  const erros = {}, tk = [];
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } const a = __hr(); try { hostTick(); } catch (e) { const k = String(e.message).slice(0, 90); erros[k] = (erros[k] || 0) + 1; } tk.push(__hr() - a); };
  P('dia  estação     trigo farin  dias  nível   entrou consumo famint mortes  comida  tesouro  mercado fora do normal');
  for (let d = 0; d < __DIAS; d++) { for (let k = 0; k < ESTATE_DAY_MS / 100; k++) passo();
    const C = celRec(), H = C.hist[C.hist.length - 1] || {}, fora = Object.keys(MKT.m).filter(g => Math.abs(MKT.m[g] - 1) >= 0.25).map(g => g + ' ' + MKT.m[g]).join(', ');
    const pad = (v, n) => String(v).padStart(n); P(pad(d + 1, 3) + '  ' + seasonNow().n.padEnd(10) + pad(Math.round(C.wheat), 6) + pad(Math.round(C.flour), 6) + pad(celDias(C).toFixed(1), 6) + '  ' + C.nivel.padEnd(7) + pad(H.in ?? '-', 7) + pad(H.cons ?? '-', 8) + pad(H.fam ?? '-', 7) + pad(H.m ?? '-', 7) + pad(MKT.food + '×', 8) + pad(Math.round(coroaTr()), 9) + '  ' + (typeof popRec === 'function' && S.estate.pop ? 'pop+' + Object.keys(S.estate.pop.novos).length + ' doentes ' + Object.values(S.npcs).filter(n => n.doente && !n.dead).length + ' · ' : '') + (fora || '—')); }
  const s = tk.slice().sort((a, b) => a - b); P('tique médio ' + (tk.reduce((a, b) => a + b, 0) / tk.length).toFixed(2) + ' ms · p95 ' + s[Math.floor(s.length * 0.95)].toFixed(2) + ' ms');
  const N = npcbAll(), por = {}; for (const pid in N) { const P0 = PROPS_BY[pid], k = P0.kind + '/' + (P0.wk || P0.shopType || ''), h = N[pid].hist.slice(1); if (!h.length) continue; const o = por[k] = por[k] || { rev: 0, cost: 0, n: 0, fech: 0, nome: P0.name }; for (const x of h) { o.rev += x.rev; o.cost += x.cost; o.n++; } if (N[pid].closed) o.fech++; }
  P('negócios (média por dia): ' + Object.entries(por).sort((a, b) => (b[1].rev - b[1].cost) / b[1].n - (a[1].rev - a[1].cost) / a[1].n).map(([k, o]) => k + ' ' + Math.round((o.rev - o.cost) / o.n) + (o.fech ? ' (FECHADO)' : '')).join(' · '));
  const T = terraRec(), H = hRec(); P('terras: ' + T.f.map((f, i) => TERRA_NOMES[i].replace('Fazenda ', '') + '=' + f.dono + (f.ate > estDay() ? '(queimada)' : '')).join(', '));
  P('casas (prestígio/força/ouro/coroa): ' + HOUSES.map(h => h.id + ' ' + [H.st[h.id].prestige, H.st[h.id].power, H.st[h.id].gold, H.st[h.id].crown].join('/')).join(' · '));
  P('notícias: ' + (H.news || []).slice(0, 8).map(x => 'd' + x[0] + ' ' + x[1]).join(' | '));
  const vivos = Object.values(S.npcs).filter(n => !n.transient && !n.dead).length, mortos = Object.keys((S.estate.mortos) || {}).length; P('moradores fixos vivos ' + vivos + ' · mortes registradas ' + mortos);
  if (typeof popRec === 'function' && S.estate.pop) { const R = S.estate.pop; P('população: moradores novos ' + Object.keys(R.novos).length + ' (crianças ' + Object.values(S.npcs).filter(n => n.crianca).length + ') · nasceram ' + R.nasceram + ' · chegaram ' + R.chegaram + ' · foram embora ' + R.foram + ' · mortes (velhice/doença) ' + R.mortos + ' · doentes agora ' + Object.values(S.npcs).filter(n => n.doente && !n.dead).length + ' · peste ' + (R.peste ? 'sim' : 'não') + ' · camas das obras ' + R.camas); P('NPCs no total: ' + Object.keys(S.npcs).length); }
  if (typeof crRec === 'function' && S.estate.cron) P('crônica: ' + S.estate.cron.l.length + ' registros; últimos: ' + S.estate.cron.l.slice(-4).map(e => e.t).join(' | '));
  if (Object.keys(erros).length) P('ERROS no hostTick: ' + JSON.stringify(erros));
  console.log(out.join(String.fromCharCode(10)));
})();`);
