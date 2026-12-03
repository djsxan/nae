/* Retrato das mortes (04/12, lista 19): simula DIAS dias do servidor inteiro sem jogadores e registra cada morador que
   morre — dia, quem, ofício, causa (fome, velhice, doença, outra), idade, ouro e dias de fome — e quem está com fome ou sem
   ouro no fim. Só mede. Uso: DIAS=20 node tools/retrato-mortes.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__DIAS = +(process.env.DIAS || 20);
J.run(`(function () {
  const out = [], P = s => out.push(s); initNpcs(); estateLoad(); const DAY = ESTATE_DAY_MS, d0 = estDay(), mortes = [];
  const idade = n => { try { const R = S.estate.pop && S.estate.pop.p; return R && R[n.id] ? Math.floor(R[n.id].idade ?? R[n.id].age ?? -1) : '?'; } catch (e) { return '?'; } };
  const _die = npcDie; npcDie = function (n, by, ...a) { if (n && !n.dead) mortes.push({ d: estDay() - d0, id: n.id, nome: (n.name || '').split(',')[0], kind: n.kind, causa: n._causa || (by ? 'morto por alguém' : (S.celMortos || []).includes(n.id) ? 'fome' : 'outra'), fome: n.fome | 0, ouro: Math.round(n.gold || 0) }); return _die(n, by, ...a); };
  if (typeof popMorre === 'function') { const _pm = popMorre; popMorre = function (n, txt, ...a) { if (n) n._causa = txt; return _pm(n, txt, ...a); }; }
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let d = 0; d < __DIAS; d++) { for (let k = 0; k < DAY / 100; k++) passo(); const vivos = Object.values(S.npcs).filter(n => !n.dead && !n.transient); P('  dia ' + (d + 1) + ': mortes até agora ' + mortes.length + ' · com fome ' + vivos.filter(n => n.fome > 0).length + ' · sem ouro ' + vivos.filter(n => n.gold != null && n.gold < 3).length); }
  P('== mortes em ' + __DIAS + ' dias: ' + mortes.length); for (const m of mortes) P('  dia ' + m.d + ' · ' + m.nome + ' (' + m.id + ', ' + m.kind + ') · ' + m.causa + ' · fome ' + m.fome + ' · ouro ' + m.ouro);
  const vivos = Object.values(S.npcs).filter(n => !n.dead && !n.transient), fam = vivos.filter(n => n.fome > 0);
  P('== com fome no fim: ' + fam.length + (fam.length ? ' → ' + fam.slice(0, 25).map(n => n.id + '(' + n.fome + 'd, ' + Math.round(n.gold || 0) + ')').join(' ') : ''));
  const pobres = vivos.filter(n => n.gold != null && n.gold < 10).sort((a, b) => a.gold - b.gold); P('== quase sem ouro (<10): ' + pobres.length + (pobres.length ? ' → ' + pobres.slice(0, 25).map(n => n.id + '(' + Math.round(n.gold) + ')').join(' ') : ''));
  for (const id of ['cv_rubra', 'smith', 'po_tomas', 'tr_smug']) { const n = S.npcs[id]; P('  ' + id + ': ' + (n ? (n.dead ? 'MORTO' : 'vivo') + ' · ouro ' + Math.round(n.gold || 0) + ' · fome ' + (n.fome | 0) : 'não existe')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
