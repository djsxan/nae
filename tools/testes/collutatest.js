/* Coliseu, etapa 5 parte 1 (v1.403.0): gladiador contra gladiador nos jogos — três lutas, polegar de quem preside pesando a
   torcida, morte ou ferido, vencedor sobe de degrau, plantel salvo, gladiadores somem da arena no fim. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(30); hostOnClient('Kael', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 10, voc: 1, skin: '', uid: 'Kael123', ver: VERSION }); passo(20);
  const L = colLote(), K = S.players.Kael; Object.assign(K, { x: L.x0 + 20, y: L.y0 + 31 });   /* na praça sul: recebe anúncios e a torcida */
  S.colForca = 2; passo(10); ok(S.colEv && S.colEv.ids.length > 60, 'dia de jogos com público');
  const R = colRec(); ok(R && R.glad.filter(g => g.vivo).length >= 12 && new Set(R.glad.map(g => g.est)).size >= 4, 'plantel de ' + (R ? R.glad.length : 0) + ' gladiadores de vários estilos');
  const vitM = Object.fromEntries(R.glad.map(g => [g.gid, g.vit])); const graus0 = Object.fromEntries(R.glad.map(g => [g.gid, g.grau])), vit0 = R.glad.reduce((s, g) => s + g.vit, 0);
  env.length = 0; let viu = 0, maxN = 0; for (let i = 0; i < 6000 && (S.colEv && (S.colEv.lutas || 0) < 3); i++) { passo(1); if (S.colLuta) { viu = Math.max(viu, (S.colEv.lutas || 0) + 1); const a = S.npcs[S.colLuta.a], b = S.npcs[S.colLuta.b]; if (a && b) maxN++; } }
  ok(S.colEv && S.colEv.lutas >= 3, 'as três lutas do dia aconteceram (' + (S.colEv ? S.colEv.lutas : '?') + ')');
  const an = env.filter(m => m && m.t === 'colAnun').map(m => m.txt), pol = an.filter(t => /polegar/.test(t));
  ok(pol.length >= 3, 'quem preside decide com o polegar em cada luta: ' + pol.map(t => t.replace(/:.*/, '')).join(' / '));
  ok(an.some(t => /Que comece/.test(t)) && an.some(t => /pede clemência/.test(t)), 'arauto: apresentação, início, clemência');
  const anims = env.filter(m => m && m.t === 'anim' && m.w === 'n'), golpes = anims.filter(m => /^atk_/.test(m.a)).length; ok(golpes > 10 && anims.some(m => m.a === 'salute') && anims.some(m => /^polegar_/.test(m.a)), 'golpes (' + golpes + '), saudação e o polegar animados');
  ok(env.some(m => m && m.t === 'colTor' && m.l.some(x => /Missio|Iugula|Mata|Poupa/.test(x[3] || ''))), 'a torcida grita Missio ou Iugula');
  const ganho = R.glad.filter(g => vitM[g.gid] != null).reduce((s, g) => s + g.vit - vitM[g.gid], 0), nD = R.hist.filter(h => h.time === 'dupla').length, nS = R.hist.filter(h => !h.time).length; ok(nS >= 3 && ganho === nS + 2 * nD, 'uma vitória por luta do programa (as três da casa e a montada), mais duas por luta em dupla (' + ganho + ', com ' + nS + ' lutas e ' + nD + ' dupla)');
  const h = R.hist.slice(-3); ok(h.length === 3 && h.every(x => x.v && x.p), 'histórico: ' + h.map(x => x.v + ' venceu ' + x.p + (x.poupa ? ' (poupado)' : ' (morto)')).join('; '));
  const mortos = h.filter(x => !x.poupa).length; ok(R.glad.filter(g => !g.vivo).length >= mortos && R.glad.filter(g => g.ferido).length >= h.length - mortos, 'mortos fora do plantel, poupados feridos');
  for (let i = 0; i < 1500 && S.colLuta; i++) passo(1); passo(120); ok(!S.colLuta && !Object.keys(S.npcs).some(id => /^glad_/.test(id)), 'os gladiadores saem da arena no fim');
  ok(!!S.estate.col && S.estate.col.glad.length >= 12, 'o plantel fica salvo no mundo');
  /* no próximo dia de jogos: feridos voltam, mortos dão lugar a novatos */
  S.colForca = 0; passo(500); S.colForca = 2; passo(10); ok(R.glad.filter(g => g.vivo).length >= 12 && !R.glad.some(g => g.vivo && g.ferido), 'no dia seguinte: feridos recuperados e novatos no lugar dos mortos');
  S.colForca = 0; passo(500); ok(!erro, 'ciclo do anfitrião sem erro ' + (erro || ''));
  } catch (e) { out.push('FAIL exceção: ' + e.stack); } const f = out.filter(l => /^FAIL/.test(l)).length; console.log(out.join(String.fromCharCode(10)) + String.fromCharCode(10) + (f ? f + ' FALHAS' : 'tudo ok')); })();`);
