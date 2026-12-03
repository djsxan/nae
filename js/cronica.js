// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa F (02/12): a Crônica do reino.
//  Só os eventos grandes (até 6 por dia): coroações, mortes de reis e nobres, casamentos e nascimentos nobres, cercos,
//  disputas de terra, fomes, pestes e torneios (etapas D e E chamam crAdd), escândalos, casas fundadas e caídas e execuções.
//  Escuta as Notícias das Casas (hNews), escolhe o que é grande e escreve como cronista, com a data do reino:
//  "No 5º dia do Inverno do 3º ano, ...". Os 2 últimos anos ficam completos; os mais velhos guardam só o mais importante
//  (coroações, mortes de reis, casas caídas, pestes). Lê-se na aba Crônica do menu (filtro por casa e por ano) e com o
//  Meistre Aldous, na biblioteca do castelo (2º andar).
// ============================================================
const CRON = { maxDia: 6, anos: 2, ano: 28, antigoMax: 300 };
const CRON_TIPOS = [   /* [tipo, importância 1-3, padrão do texto da notícia, modelos] — o primeiro que casar vale */
  ['casa_caida', 3, /se extingue|sem deixar herdeiro|foi extinta|recebeu do rei o casarão da antiga/, ['{D}, uma linhagem chegou ao fim: {t}', '{D}, apagou-se um brasão de Nae: {t}', 'Que se registre, {d}, o fim de uma casa: {t}']],
  ['morte_rei', 3, /(O Rei|A Rainha|Rei [A-Z]|Rainha [A-Z])[^.]*morreu|morreu lutando pelo trono|morreu na luta pelo castelo/, ['{D}, Nae vestiu luto pelo seu soberano: {t}', '{D}, os sinos dobraram por um rei: {t}', 'Com pesar se escreve que, {d}, {t0}']],
  ['coroacao', 3, /tomou o trono|herdou a coroa|novo monarca|coroou|Viva o /, ['{D}, uma nova coroa brilhou sobre Nae: {t}', '{D}, os sinos dobraram em festa pelo novo soberano: {t}', 'Que se registre: {d}, {t0}']],
  ['cerco', 2, /cercaram o castelo|O castelo caiu|rebelião [^.]*fracassou|Levante do povo|à guerra contra a coroa|se levanta/, ['{D}, o ferro falou mais alto que a lei: {t}', '{D}, houve sangue nos portões do castelo: {t}', 'Grave-se que, {d}, {t0}']],
  ['casa_fundada', 2, /fundou a /, ['{D}, nasceu um novo brasão em Nae: {t}', '{D}, a nobreza ganhou uma casa nova: {t}']],
  ['disputa', 2, /pela força|recuaram|mandou a [^.]* devolver|deixou a [^.]* com a /, ['{D}, as terras mudaram de mão pela espada: {t}', '{D}, a lavoura virou campo de batalha: {t}', 'Conta-se que, {d}, {t0}']],
  ['execucao', 2, /guilhotina/, ['{D}, a lâmina do cadafalso desceu: {t}', '{D}, a praça viu a justiça do rei: {t}']],
  ['escandalo', 2, /Prova de pecado|Prova da bastardia|em desgraça|presa e julgada|julgado e preso|Corre pela cidade/, ['{D}, um escândalo correu de boca em boca: {t}', '{D}, a corte se calou diante da verdade: {t}']],
  ['peste', 3, /peste|quarentena/i, ['{D}, a doença caiu sobre Nae: {t}', '{D}, o povo trancou as portas por medo da peste: {t}']],
  ['fome', 2, /passa fome há 1 dia|passa fome há 7 dia|passa fome há 14 dia/, ['{D}, a fome chegou a Nae: {t}', '{D}, faltou pão nas mesas: {t}']],
  ['julgamento', 2, /foi julgado/, ['{D}, a justiça do rei se fez ouvir: {t}', '{D}, o salão do trono viu um julgamento: {t}']],
  ['morte_nobre', 2, /morreu( \(| de velhice| de doença)|morreu na/, ['{D}, Nae vestiu luto: {t}', '{D}, morreu um dos grandes do reino: {t}', 'Com pesar se escreve que, {d}, {t0}']],
  ['torneio', 2, /torneio/i, ['{D}, as trombetas chamaram para o torneio: {t}', '{D}, a liça viu um campeão: {t}']],
  ['casamento', 1, /se casaram|Casamento na Catedral|casou com/, ['{D}, a Catedral da Aurora abençoou uma união: {t}', '{D}, dois nomes se uniram diante da Aurora: {t}']],
  ['nascimento', 1, /^Nasceu /, ['{D}, houve alegria nos salões: {t}', '{D}, um herdeiro veio ao mundo: {t}']],
  ['incendio', 1, /ardeu durante a noite|incendiando a /, ['{D}, o fogo comeu uma lavoura: {t}', '{D}, viu-se fumaça sobre os campos: {t}']]];
const CRON_EST = { 'Primavera': 'da Primavera', 'Verão': 'do Verão', 'Outono': 'do Outono', 'Inverno': 'do Inverno' };

// ---------------- SERVIDOR ----------------
function crRec() { const E = S.estate; if (!E) return null; if (!E.cron) E.cron = { d0: estDay(), l: [], antigo: [] }; return E.cron; }
function crAno(d) { const R = crRec(); return Math.floor((d - R.d0) / CRON.ano) + 1; }
function crData(d) { const s = seasonNow(d * ESTATE_DAY_MS + 1000); return 'no ' + s.day + 'º dia ' + (CRON_EST[s.n] || s.n) + ' do ' + crAno(d) + 'º ano'; }
function crCasas(t) { const out = []; for (const h of Object.values(typeof HOUSE_BY !== 'undefined' ? HOUSE_BY : {})) { if (!h || !h.n) continue; const sobren = h.n.replace(/^Casa /, ''); if (t.includes(h.n) || t.includes(sobren) || (h.lord && t.includes(h.lord))) out.push(h.id); }
  if (/Rei |Rainha |Príncipe|Princesa|Aurenfell|coroa|trono|castelo/.test(t) && !out.includes('aurenfell')) out.push('aurenfell'); return out; }
/* um evento grande entra na crônica */
function crAdd(tipo, txt, imp) { const R = crRec(); if (!R || !txt) return null; const d = estDay(), T = CRON_TIPOS.find(x => x[0] === tipo), I = imp || (T ? T[1] : 1);
  const hoje = R.l.filter(e => e.d === d); if (hoje.some(e => e.o === txt)) return null;   /* a mesma notícia não entra duas vezes */
  if (hoje.length >= CRON.maxDia) { const menor = hoje.reduce((a, b) => a.imp <= b.imp ? a : b); if (menor.imp >= I) return null; R.l.splice(R.l.indexOf(menor), 1); }
  const M = T ? T[3] : ['{D}, {t}'], mod = M[Math.floor(Math.random() * M.length)], dt = crData(d), t = String(txt).trim().replace(/\s+/g, ' '), t0 = t;   /* sem baixar a primeira letra: estragava nomes ("lorde Vaelor") */
  const frase = mod.replace('{D}', dt.charAt(0).toUpperCase() + dt.slice(1)).replace('{d}', dt).replace('{t0}', t0).replace('{t}', t);
  const e = { d, k: tipo, imp: I, t: frase, o: txt, h: crCasas(t) }; R.l.push(e); crPoda(); return e; }
/* os 2 últimos anos completos; os mais velhos viram resumo com o mais importante */
function crPoda() { const R = crRec(), lim = estDay() - CRON.anos * CRON.ano; if (!R.l.length || R.l[0].d >= lim) return;
  const velhos = R.l.filter(e => e.d < lim); R.l = R.l.filter(e => e.d >= lim); for (const e of velhos) if (e.imp >= 3) { delete e.o; R.antigo.push(e); } if (R.antigo.length > CRON.antigoMax) R.antigo.splice(0, R.antigo.length - CRON.antigoMax); }
function crNoticia(t) { if (!t || !S.estate) return; for (const T of CRON_TIPOS) if (T[2].test(t)) { if (T[0] === 'morte_nobre' && /Um preso|de fome/.test(t)) return; crAdd(T[0], t); return; } }
if (typeof hNews === 'function' && typeof Nae !== 'undefined') Nae.gancho('hNews', 'cronica.noticias', function (next, t) { const r = next(t); try { crNoticia(t); } catch (e) { console.warn('crônica', e); } return r; }, 35300);
/* execução de jogador na guilhotina */
if (typeof startExecution === 'function' && typeof Nae !== 'undefined') Nae.gancho('startExecution', 'cronica.execucao', function (next, v, by) { const ok = next(v, by); try { if (ok && v && S.estate) crAdd('execucao', v.name + ' foi levado à guilhotina da praça' + (v.crimes && v.crimes.length ? ' por ' + v.crimes.join(', ') : '') + '.'); } catch (e) { } return ok; }, 35300);
function crPublic() { const R = crRec(); return { t: 'cron', l: R.l.map(e => ({ d: e.d, a: crAno(e.d), k: e.k, imp: e.imp, t: e.t, h: e.h })), antigo: R.antigo.map(e => ({ d: e.d, a: crAno(e.d), k: e.k, imp: e.imp, t: e.t, h: e.h })), ano: crAno(estDay()), casas: Object.values(HOUSE_BY).filter(h => h && h.n).map(h => [h.id, h.n]) }; }
function crMsg(p, m) { if (!S.estate) return; if (m.a === 'get') Net.toOne(p.id, crPublic()); }

// ---------------- CLIENTE ----------------
if (typeof GM_TABS !== 'undefined' && !GM_TABS.some(t => t[0] === 'cron')) { const i = GM_TABS.findIndex(t => t[0] === 'houses'); GM_TABS.splice(i + 1, 0, ['cron', 'Crônica', '📖']); }
function crDraw() { const P = typeof gmPane === 'function' && gmPane('cron'); if (!P) return; const D = G.cron; if (!D) { P.innerHTML = '<div style="padding:10px;opacity:.7">Abrindo o livro…</div>'; return; }
  const F = G.cronF || (G.cronF = { h: '', a: '' }), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const todos = D.antigo.concat(D.l).filter(e => (!F.h || e.h.includes(F.h)) && (!F.a || e.a === +F.a)), anos = [...new Set(D.antigo.concat(D.l).map(e => e.a))].sort((a, b) => b - a);
  const casas = [['', 'Todas as casas'], ['aurenfell', 'Casa Aurenfell (a coroa)']].concat(D.casas.filter(c => c[0] !== 'aurenfell'));
  let html = '<div style="padding:4px 4px 10px;font-size:13px;opacity:.85">A Crônica de Nae, escrita pelo Meistre Aldous: só o que o reino não pode esquecer. Os dois últimos anos estão completos; dos mais antigos ficaram as coroações, as mortes de reis, as casas que caíram e as pestes. Estamos no ' + D.ano + 'º ano.</div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select data-cf="h">' + casas.map(c => '<option value="' + c[0] + '"' + (F.h === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>').join('') + '</select>'
    + '<select data-cf="a"><option value="">Todos os anos</option>' + anos.map(a => '<option value="' + a + '"' + (+F.a === a ? ' selected' : '') + '>' + a + 'º ano</option>').join('') + '</select></div>';
  if (!todos.length) html += '<div style="padding:10px;opacity:.7;font-style:italic">Nada registrado ainda. As páginas esperam pelos grandes feitos do reino.</div>';
  for (const a of anos) { const L = todos.filter(e => e.a === a).sort((x, y) => y.d - x.d); if (!L.length) continue; html += '<h3 style="margin:12px 0 6px;font-family:Georgia,serif;color:#e8d090">' + a + 'º ano</h3>';
    html += L.map(e => '<p style="margin:0 0 8px;font-family:Georgia,serif;line-height:1.45;' + (e.imp >= 3 ? 'font-weight:600;' : '') + '">' + esc(e.t) + '</p>').join(''); }
  P.innerHTML = html; P.querySelectorAll('[data-cf]').forEach(s => s.onchange = () => { F[s.dataset.cf] = s.value; crDraw(); }); }
if (typeof gmShow === 'function' && typeof Nae !== 'undefined') Nae.gancho('gmShow', 'cronica.aba', function (next, tab) { const r = next(tab); if (tab === 'cron') { crDraw(); Net.send({ t: 'cron', a: 'get' }); } return r; }, 35300);
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'cronica.progEvent', function (next, m, now) {
  if (m.t === 'cron') { G.cron = m; if (typeof GM !== 'undefined' && GM.tab === 'cron') crDraw(); return true; }
  const r = next(m, now);
  if (m.t === 'courtmenu' && m.id === 'k_maester') { const d = document.getElementById('courtmenu'); if (d) { const bt = document.createElement('button'); bt.className = 'lift-btn'; bt.style.margin = '0 14px 12px'; bt.innerHTML = '<span class="lift-n">📖</span><span><b>Ler a Crônica do reino</b><br><small>O livro onde o meistre escreve o que Nae não pode esquecer.</small></span>'; bt.onclick = () => { d.remove(); if (typeof gmOpen === 'function') gmOpen('cron'); }; d.appendChild(bt); } }
  return r; }, 35300);
