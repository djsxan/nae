// ============================================================
//  BARRA DE ATAQUE REPAGINADA (15/12, respostas do dono): continua no canto direito em 2 fileiras de 4 (teclas 1 a 8), agora
//  em medalhões de bronze com ícones desenhados, e com:
//   · anel de recarga com os segundos que faltam;
//   · anel de carga enquanto segura o golpe (ou puxa o arco);
//   · botão apagado quando não dá, com o motivo (alvo longe, só em pessoas, sem fôlego, arma guardada, falta a corda);
//   · uma 3ª fileira menor com os 4 espaços do cinto (Alt + 1 a 4 ou clique), com quantidade.
//  O desenho de cada botão sai de barPinta (js/barras.js); aqui ficam os ícones e o laço que pinta o estado.
// ============================================================
const BAR2 = { golpe: { 'Lateral': ['slashR', 0], 'De cima': ['over', 0], 'Estocada': ['stab', 0], 'De baixo': ['under', 0], 'Soco': ['slashR', 1], 'Gancho': ['under', 1] },
  briga: { 'Empurrar': 'push', 'Banda': 'trip', 'Voadora': 'kick', 'Corda': 'rope' }, carga: [150, 650], cada: 100,
  curto: [[/^Alvo longe/, 'longe'], [/^Só funciona com pessoas/, 'só pessoas'], [/^Sem fôlego/, 'sem fôlego'], [/^Arma guardada/, 'guardada'], [/ainda não tem arma/, 'sem arma'], [/^Precisa/, 'falta']] };
const barCurto = m => { for (const [re, t] of BAR2.curto) if (re.test(m)) return t; return 'indisponível'; };

/* ícones desenhados (traço claro gravado no medalhão), 24x24 */
const BAR_IC = {
  'Atirar': 'M7 3c6 3 6 15 0 18M7 3v18M3 12h16M16 9l3 3-3 3',
  'Lateral': 'M5 19L17 7l2-4-4 2L3 17M6 14l4 4M3 21l2-2M4 9q8-7 17-1',
  'De cima': 'M6 21L16 6M13 4q7-1 7 7l-4-2-3-3zM3 4v5M1 7l2 2 2-2',
  'Estocada': 'M2 12h4M7 8v8M7 12h11M18 10l4 2-4 2z',
  'De baixo': 'M12 21V8M12 3l-2 5h4zM8 17h8M4 21q-3-9 4-15',
  'Escudo': 'M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6zM12 7v10M8 11h8',
  'Esquiva': 'M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7',
  'Trocar': 'M4 8h15l-3-3M20 16H5l3 3',
  'Auto': 'M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4M10 9l5 3-5 3z',
  'Soco': 'M6 11V8a2 2 0 0 1 4 0v2M10 10V7a2 2 0 0 1 4 0v3M14 10V8a2 2 0 0 1 4 0v5c0 4-3 7-6.5 7S6 17 6 14v-3M6 11h5',
  'Gancho': 'M8 12V9a2 2 0 0 1 4 0v2M12 11V8a2 2 0 0 1 4 0v6c0 3-2 5-4.5 5S8 17 8 15zM3 21q-1-9 6-16',
  'Empurrar': 'M8 21v-8M8 13V6a1.5 1.5 0 0 1 3 0v6M11 12V4.5a1.5 1.5 0 0 1 3 0V12M14 12V6a1.5 1.5 0 0 1 3 0v8c0 4-2 7-6 7M19 9h3M19 13h3',
  'Chute': 'M10 3a2 2 0 1 0 .01 0M10 6l1 6 7 2 3-2M11 12l-3 9M8 9l-4 3',
  'Banda': 'M4 20h8l5-2M7 20l3-9 2-6M14 15q4-5 8-2M20 11l2 2-3 1',
  'Voadora': 'M17 4a2 2 0 1 0 .01 0M15 7l-5 3-7-1M10 10l2 5 9 2M10 10l-3 9',
  'Puxar': 'M9 15l6-6M7.5 11.5l-2 2a3 3 0 0 0 4.2 4.2l2-2M12.3 7.3l2-2a3 3 0 0 1 4.2 4.2l-2 2',
  'Corda': 'M6 7a6 3.5 0 1 0 12 0a6 3.5 0 1 0-12 0M12 10.5c0 5-6 5-6 10.5',
  'Sufocar': 'M5 12a7 7 0 0 0 14 0M8 12V7M12 12V6M16 12V7M5 12h14'
};
function barIcone(a) { const d = BAR_IC[a.n]; return d ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>' : a.i; }

/* por que o botão não funciona agora ('' = funciona) */
function barMotivo(a, b) { const me = G.me; if (!me || !barPronto()) return ''; if (a.falta) return a.d;
  const A = barAlvo(), longe = 'Alvo longe: chegue mais perto.', gk = BAR2.golpe[a.n];
  if (gk) { if (b === 1 && me.shea) return plArm(me) ? 'Arma guardada: aperte e ela sai da bainha (ou G).' : 'Você ainda não tem arma.';
    const B = typeof STRIKES !== 'undefined' && STRIKES[gk[0]]; if (B && G.cst != null && !(G.predAtk && performance.now() < G.predAtk.end)) { const st = B.st * ((me.shea || gk[1]) && typeof FIST !== 'undefined' ? FIST.st : 1); if (G.cst < st) return 'Sem fôlego: espere a barra de fôlego encher.'; }
    return barAlcanca(gk[0], gk[1]) ? '' : longe; }
  const bk = BAR2.briga[a.n];
  if (bk) { if (A && A.k === 'm') return 'Só funciona com pessoas.'; if (A && typeof BRG !== 'undefined' && BRG.reach[bk] != null && Math.hypot(A.x - me.x, A.y - me.y) > BRG.reach[bk] + (bk === 'kick' ? 0.5 : 0) + 0.2) return longe; return ''; }
  if (a.n === 'Chute' && A && typeof KICK !== 'undefined' && Math.hypot(A.x - me.x, A.y - me.y) > KICK.reach + A.rad + BAR.folga) return longe;
  return ''; }

/* o cinto: o que está em cada um dos 4 espaços, com ícone e quantidade */
function barCinto() { const me = G.me, E = typeof ivEu === 'function' ? ivEu() : null, L = []; if (!me) return L;
  for (let i = 0; i < 4; i++) { const k = E && E.cinto ? E.cinto[i] : null; if (!k) { L.push(null); continue; }
    const pot = typeof IVE !== 'undefined' && IVE.pots[k], n = pot ? ((me.pots || {})[k] || 0) : ((me.inv || {})[k] || 0), it = typeof LOOT !== 'undefined' && LOOT[k];
    L.push({ k, i: pot ? pot[0] : (it && it.icon) || '•', n, nome: pot ? pot[1] : (it && it.name) || k }); }
  return L; }
let barCintoCh = '';
function barCintoPinta() { const d = document.querySelector('#barra .bar-cinto'); if (!d) return; const L = barCinto(), ch = L.map(q => q ? q.k + ':' + q.n : '-').join(','); if (ch === barCintoCh && d.childNodes.length) return; barCintoCh = ch; d.innerHTML = '';
  L.forEach((q, i) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'bar-c' + (!q ? ' vazio' : q.n <= 0 ? ' acabou' : '');
    x.dataset.tip = q ? q.nome + (q.n > 0 ? ' ×' + q.n : ' (acabou)') + '\nCinto: Alt + ' + (i + 1) + ' ou clique' : 'Espaço ' + (i + 1) + ' do cinto vazio\nEscolha no inventário (I): comida, bebida, poção ou bandagem';
    x.innerHTML = '<i>' + (q ? q.i : '+') + '</i><b>' + (i + 1) + '</b>' + (q ? '<em>' + q.n + '</em>' : '');
    x.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); if (!q) { if (typeof togglePanel === 'function') togglePanel('inv'); return; } if (q.n <= 0) { showToast(q.nome + ' acabou.'); return; } Net.send({ t: 'eq', a: 'usa', i }); x.classList.remove('bate'); void x.offsetWidth; x.classList.add('bate'); });
    d.appendChild(x); }); }

/* o laço: recarga, carga e apagado com motivo */
function barEstado() { if (typeof document === 'undefined' || !G.started || !G.me) return; const d = document.getElementById('barra'); if (!d) return; barCintoPinta();
  /* o aviso "Pessoas" fica logo acima da barra, seja qual for a altura dela (v1.365: ele cobria os botões 3 e 4 do Arqueiro e do Mago) */
  { const r = d.getBoundingClientRect(), h = r.height > 0 ? Math.round(innerHeight - r.top) + 'px' : ''; if (d._alto !== h) { d._alto = h; if (h) document.body.style.setProperty('--barra-alto', h); else document.body.style.removeProperty('--barra-alto'); } }
  const b = G.barra; if (!b) return; const L = barAcoes(b), bt = d.querySelectorAll('.bar-sl .bar-x'), now = performance.now(), pres = {}; for (const k in barPreso) { const a = barPreso[k]; if (a) pres[a.n] = 1; }
  L.forEach((a, i) => { const x = bt[i]; if (!x || x.dataset.n !== a.n) return; const id = b + a.n, fim = barCd[id] || 0, T = barCdT[id] || 1, falta = fim - now;
    const mot = barMotivo(a, b); x.classList.toggle('nao', !!mot); const tip = (mot ? '⚠ ' + mot + '\n' : '') + a.n + '\n' + a.d + '\nTecla ' + (i + 1); if (x.dataset.tip !== tip) x.dataset.tip = tip;
    const sm = x.querySelector('small'), rot = mot ? barCurto(mot) : a.n; if (sm && sm.textContent !== rot) sm.textContent = rot;
    const cd = falta > 0 ? falta / T : 0; x.style.setProperty('--cd', cd.toFixed(3)); x.classList.toggle('recarga', cd > 0); const em = x.querySelector('em'), seg = falta > 0 ? (falta >= 1000 ? Math.ceil(falta / 1000) + '' : (falta / 1000).toFixed(1)) : ''; if (em && em.textContent !== seg) em.textContent = seg;
    let cg = 0; if (pres[a.n]) { if (a.n === 'Atirar' && typeof bowPow === 'function') cg = bowPow(now); else if (G.melee && G.melee.bar) cg = Math.max(0, Math.min(1, (now - G.melee.t0 - BAR2.carga[0]) / BAR2.carga[1])); }
    x.style.setProperty('--cg', cg.toFixed(3)); x.classList.toggle('carregando', !!pres[a.n] && cg > 0); x.classList.toggle('cheia', cg >= 1); }); }
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof G !== 'undefined') setInterval(() => { try { barEstado(); } catch (e) { console.warn('barra', e); } }, BAR2.cada);
