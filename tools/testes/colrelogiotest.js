/* Coliseu com o relógio de verdade (v1.410.0): nada é forçado. O tempo corre até a sexta e até o domingo; os jogos abrem às 9h,
   começam às 10h, o programa inteiro acontece (três lutas, dupla, montada e, no domingo, a batalha) e só então o Coliseu
   esvazia; o público faz rodízio; o rei sai à noite e a Mão do Rei preside o resto. DIA=4 ou 6 roda um dia só. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.ctx.DIAS = process.env.DIA ? (process.env.DIA === 'nau' ? [] : [+process.env.DIA]) : [4, 6]; J.ctx.DIAS_NAU = !process.env.DIA || process.env.DIA === 'nau';
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  const dentro = () => Object.values(S.npcs).filter(n => n.colAt && n.colAt.fase !== 'sai').length;
  for (const alvo of DIAS) { const nome = alvo === 6 ? 'domingo' : 'sexta'; let n = 0; while (n < 2400 && !(calDia().dow === alvo && calHora() >= 8 && calHora() < 8.9 && (alvo !== 6 || SEASONS[calDia().ei].k !== 'summer'))) { setT(getT() + ESTATE_DAY_MS / 48); passo(4); n++; }   /* salta de meia em meia hora até a véspera dos jogos (andar dia a dia leva 7 min por dia) */
    ok(calDia().dow === alvo && !S.colEv, nome + ': antes das 9h não há jogos (' + calHora().toFixed(1) + 'h)');
    const viu = {}, log = [], gente = new Set(), amostras = []; let ult = '', t0 = getT(), abriu = null, fim = null, reiViu = false, reiVeio = false, maoViu = false, reiSaiu = null, lutaCedo = false, pres0 = 0, presT = 0;
    for (let i = 0; i < 9000; i++) { passo(1); const E = S.colEv, L = S.colLuta, tipo = L ? (L.tipo === 'time' ? L.modo || 'time' : L.tipo === 'mont' ? 'mont' : L.mont ? 'mont-pe' : L.tipo || 'luta') : '-';
      if (E && abriu == null) abriu = calHora(); if (L) { viu[tipo] = (viu[tipo] || 0) + 0; if (tipo !== ult) viu[tipo]++; if (calDia().dow === alvo && calHora() < 10) lutaCedo = true; }
      if (tipo !== ult) { ult = tipo; log.push(calHora().toFixed(1) + 'h ' + tipo + ' (' + dentro() + ' no público)'); }
      if (E && i % 20 === 0) { for (const m of Object.values(S.npcs)) if (m.colAt && m.colAt.fase === 'sentado') gente.add(m.id); if (E.aberto) amostras.push(dentro()); const P = colPreside(); if (L) { presT++; if (P) pres0++; } if (S.npcs.k_king && S.npcs.k_king.colAt) reiVeio = true; if (P && P.id === 'k_king') reiViu = true; if (P && P.id === 'k_hand') maoViu = true; if (reiViu && reiSaiu == null && !S.npcs.k_king.colAt) reiSaiu = calHora(); }
      if (abriu != null && !E) { fim = calHora(); break; } }
    const seg = (getT() - t0) / 1000, min = Math.min(...amostras.slice(15)), max = Math.max(...amostras);
    out.push('     ' + nome + ': ' + log.join(' · '));
    ok(abriu != null && abriu >= 9 && abriu < 9.3, nome + ': o Coliseu abre às 9h (' + (abriu == null ? '-' : abriu.toFixed(1)) + ')');
    ok(!lutaCedo, nome + ': nenhuma luta antes das 10h');
    ok(viu.luta === 3, nome + ': as três lutas da casa acontecem (' + (viu.luta || 0) + ')');
    ok(viu.dupla === 1, nome + ': a luta em dupla acontece'); ok(viu.mont === 1, nome + ': a luta montada acontece');
    ok(alvo === 6 ? viu.biga === 1 : !viu.biga, nome + (alvo === 6 ? ': a corrida de bigas acontece (Grandes Jogos)' : ': sem bigas (só no domingo)')); ok(alvo === 6 ? viu.batalha === 1 : !viu.batalha, nome + (alvo === 6 ? ': a batalha encenada acontece (Grandes Jogos)' : ': sem batalha (só no domingo)'));
    ok(fim != null, nome + ': os jogos acabam sozinhos depois do programa (às ' + (fim == null ? '-' : fim.toFixed(1)) + 'h, ' + seg.toFixed(0) + ' s reais)');
    ok(seg < COLP.teto / 1000 + 60, nome + ': acabam antes do teto');
    ok(max >= 80, nome + ': casa cheia (' + max + ' no pico)'); ok(min >= max * 0.55, nome + ': o rodízio não esvazia a arquibancada (mínimo ' + min + ' de ' + max + ')');
    ok(gente.size >= max * 1.15, nome + ': o público faz rodízio (' + gente.size + ' pessoas diferentes para ' + max + ' lugares ocupados)');
    if (reiVeio) { ok(reiViu, nome + ': o rei preside o começo'); ok(reiSaiu != null && (reiSaiu >= 20 || reiSaiu < 6), nome + ': o rei vai embora à noite (' + (reiSaiu == null ? '-' : reiSaiu.toFixed(1)) + 'h)'); } else { out.push('     ' + nome + ': o rei não foi aos jogos neste dia (doente ou ausente)'); ok(maoViu, nome + ': sem o rei, a Mão do Rei preside'); }
    ok(maoViu || fim == null || (fim >= 10 && fim < 21), nome + ': a Mão do Rei assume quando o rei sai'); ok(pres0 >= presT * 0.9, nome + ': quase sempre há quem presida as lutas (' + pres0 + '/' + presT + ')');
    passo(600); ok(!Object.values(S.npcs).some(m => m.colAt), nome + ': um minuto depois, ninguém ficou preso no Coliseu');
    passo(2400); ok(!S.colEv, nome + ': não recomeçam no mesmo dia nem no seguinte de manhã (' + calDia().dow + ', ' + calHora().toFixed(1) + 'h)'); }
  /* o domingo de verão: a naumaquia no lugar dos Grandes Jogos */
  if (typeof DIAS_NAU === 'undefined' || DIAS_NAU) { let n = 0; while (n < 2400 && !(calDia().dow === 6 && SEASONS[calDia().ei].k === 'summer' && calHora() >= 8 && calHora() < 8.9)) { setT(getT() + ESTATE_DAY_MS / 48); passo(4); n++; }
    ok(calDia().dow === 6 && SEASONS[calDia().ei].k === 'summer' && !S.colEv && colnHoje(), 'verão, domingo, antes das 9h: é dia de naumaquia e ainda não há jogos (' + calHora().toFixed(1) + 'h)');
    const viu = {}, log = [], t0 = getT(); let ult = '', abriu = null, fim = null, mar = null, seca = null, max = 0; for (let i = 0; i < 7000; i++) { passo(1); const E = S.colEv, L = S.colLuta, tipo = L ? (L.tipo || 'luta') : '-'; if (E && abriu == null) abriu = calHora(); if (E && E.mar && mar == null) mar = calHora(); if (E && E.marFim && seca == null) seca = calHora();
      if (tipo !== ult) { if (L) viu[tipo] = (viu[tipo] || 0) + 1; ult = tipo; log.push(calHora().toFixed(1) + 'h ' + tipo + (L && L.tipo === 'nau' ? ' ' + L.boats.filter(b => !b.f).length + 'x' + L.boats.filter(b => b.f).length : '') + ' (' + dentro() + ' no público)'); } if (E) max = Math.max(max, dentro()); if (abriu != null && !E) { fim = calHora(); break; } }
    out.push('     naumaquia: ' + log.join(' · ')); const seg = (getT() - t0) / 1000;
    ok(abriu != null && abriu >= 9 && abriu < 9.3 && mar != null && mar >= 10 && mar < 10.3, 'naumaquia: o Coliseu abre às 9h e as comportas às 10h (' + (mar == null ? '-' : mar.toFixed(1)) + ')');
    ok(viu.nau === 3 && Object.keys(viu).length === 1, 'naumaquia: três batalhas navais e nada mais (' + JSON.stringify(viu) + ')'); ok(seca != null && fim != null, 'naumaquia: a água escoa e o dia acaba sozinho (às ' + (fim == null ? '-' : fim.toFixed(1)) + 'h, ' + seg.toFixed(0) + ' s reais)');
    ok(max >= 40, 'naumaquia: com público (' + max + ' no pico)'); passo(600); ok(!Object.values(S.npcs).some(m => m.colAt), 'naumaquia: um minuto depois, ninguém ficou preso no Coliseu'); }
  ok(!erro, 'sem erro no ciclo' + (erro ? ': ' + erro : ''));
} catch (e) { out.push('FAIL quebrou: ' + e.stack); } console.log(out.join('\\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'algo falhou' : 'tudo ok'); })()`);
