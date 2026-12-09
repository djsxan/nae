/* ============================================================
   ESCOLA DE MAGIA, etapa 2 (v1.282.0) — Torres, aulas e gente.
   · Cerimônia do Brasão (com o Mestre Aurelian, no saguão): o Brasão SORTEIA a Torre do mago; uma troca paga.
   · Ampulhetas: pontos por Torre; a cada semana do jogo a campeã ganha um bônus (mana volta 10% mais rápido).
   · Cinco aulas com mestre, sala e horário: 30 s de lição, uma vez por dia por matéria; experiência, pontos e a lição do dia.
   · Refeição no Grande Salão (12h–14h e 19h–21h): membro sentado come de graça uma vez por dia.
   · Doze alunos (três por Torre) com rotina: aulas, salão, arquibancada e dormitório.
   · Só magos do Círculo sobem ou descem as escadas; o térreo é de visita livre.
   Guardado em S.estate.escola. Carregar depois de guildas/prazeres/herdade (usa ganchos).
   ============================================================ */
const ESC = { troca: 500, aulaMs: 30000, xp: 40, xpNv: 12, pts: 10, porNivel: 3, nivelMax: 5,
  torres: [{ n: 'Escarlate', sk: 'escarlate', ic: '🟥', mesa: 1 }, { n: 'Safira', sk: 'safira', ic: '🟦', mesa: 4 }, { n: 'Âmbar', sk: 'ambar', ic: '🟨', mesa: 7 }, { n: 'Esmeralda', sk: 'esmeralda', ic: '🟩', mesa: 10 }],
  aulas: {
    enc: { n: 'Encantamentos', id: 'esc_p_enc', nome: 'Mestra Selene Aldravan', fem: 1, cor: '#5a2a8a', fl: 1, at: [1, 3], h: [6, 12], quando: 'de manhã, das 6h às 12h', onde: 'na Sala dos Elementos (1º andar)', lic: 'Mente afiada: a mana volta 25% mais rápido por um dia.' },
    def: { n: 'Defesa', id: 'esc_p_def', nome: 'Mestre Bóris Guarda-Alta', cor: '#3a4a6a', fl: 1, at: [1, 8], h: [12, 18], quando: 'à tarde, das 12h às 18h', onde: 'na Sala de Defesa (1º andar)', lic: 'Guarda erguida: 10% menos dano recebido por um dia.' },
    poc: { n: 'Poções', id: 'esc_p_poc', nome: 'Mestre Hemlock Raiz-Amarga', cor: '#2a4a3a', fl: -1, at: [8, 2], h: [12, 18], quando: 'à tarde, das 12h às 18h', onde: 'no laboratório do porão', lic: 'Você sai com uma Poção de Vida e uma Poção de Mana feitas na aula.' },
    herb: { n: 'Herbologia', id: 'esc_p_herb', nome: 'Mestra Flora Brotovivo', fem: 1, cor: '#4a7a3a', estufa: 1, h: [6, 12], quando: 'de manhã, das 6h às 12h', onde: 'na Estufa do pátio', lic: 'Você colhe duas Ervas Medicinais dos canteiros.' },
    ast: { n: 'Astronomia', id: 'esc_p_ast', nome: 'Mestra Estela Nocturna', fem: 1, cor: '#1a2450', fl: 4, at: [8, 5], h: [20, 4], quando: 'só à noite, das 20h às 4h', onde: 'no Observatório (4º andar)', lic: 'Mana cheia e Bem descansado por 10 minutos.' } },
  alunos: ['Tomás', 'Lívia', 'Caio', 'Inês', 'Rui', 'Marina', 'Pedro', 'Aurora', 'Davi', 'Helena', 'Nuno', 'Clara'] };
function escAgora() { return ESC.hora ? ESC.hora() : typeof resHour === 'function' ? resHour() : 12; }   /* ESC.hora e ESC.dia: os testes trocam o relógio por aqui */
function escDia() { return ESC.dia ? ESC.dia() : estDay(); }
function escBi() { if (ESC.bi == null) ESC.bi = typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b.kind === 'school') : -1; return ESC.bi; }
function escEstufaBi() { if (ESC.ebi == null) ESC.ebi = typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b.vk === 'estufa') : -1; return ESC.ebi; }
const escHora = h => { const t = escAgora(); return h[0] < h[1] ? t >= h[0] && t < h[1] : t >= h[0] || t < h[1]; };
const escXY = (X, Y) => { const b = BUILDINGS[escBi()]; return [b.x + X, b.y + Y]; };   /* casa (X, Y) da planta → mundo */

/* ---------------- ANFITRIÃO ---------------- */
function escRec() { const E = S.estate; E.escola = E.escola || { t: {}, pts: [0, 0, 0, 0], sem: null, camp: -1 }; return E.escola; }
function escDe(p) { const R = escRec(), k = estOwner(p); return R.t[k] || (R.t[k] = { torre: -1, n: {}, dia: {} }); }
const escMago = p => !!p && p.cls === 'mage' && p.voc !== 0;
function escTorre(p) { if (!S.estate || !escMago(p)) return -1; const r = escRec().t[estOwner(p)]; return r && r.torre >= 0 ? r.torre : -1; }
function escNivel(r, k) { return Math.min(ESC.nivelMax, Math.floor(((r.n || {})[k] || 0) / ESC.porNivel)); }
function escCampBonus(p) { const R = S.estate && S.estate.escola; return !!R && R.camp >= 0 && escTorre(p) === R.camp; }
function escManda(p) { if (!S.estate) return; const R = escRec(), r = R.t[estOwner(p)]; Net.toOne(p.id, { t: 'escme', torre: escTorre(p), pts: R.pts, camp: R.camp, n: r ? r.n : {} }); }
function escPontos(t, n, por) { const R = escRec(); R.pts[t] = Math.max(0, (R.pts[t] || 0) + n); }
function escSorteia(p, outra) { const r = escDe(p); let t = Math.floor(Math.random() * 4); if (outra >= 0) while (t === outra) t = Math.floor(Math.random() * 4); r.torre = t; if (typeof estateSave === 'function') estateSave(); escManda(p); return t; }
function escSemana() { const R = escRec(), w = Math.floor(escDia() / 7); if (R.sem === w) return; const tinha = R.sem != null, tot = R.pts.reduce((a, c) => a + c, 0);
  if (tinha && tot > 0) { let c = 0; for (let k = 1; k < 4; k++) if (R.pts[k] > R.pts[c]) c = k; R.camp = c; if (typeof sys === 'function') sys('🏆 Escola de Magia: a Torre ' + ESC.torres[c].n + ' venceu a semana com ' + R.pts[c] + ' pontos. A bandeira dela sobe no portão e os seus magos recuperam mana mais rápido até a próxima contagem.'); }
  R.pts = [0, 0, 0, 0]; R.sem = w; if (typeof estateSave === 'function') estateSave(); for (const p of Object.values(S.players)) escManda(p); }
function escPlacar() { const R = escRec(); return ESC.torres.map((T0, k) => T0.ic + ' ' + T0.n + ': ' + (R.pts[k] || 0)).join(' · ') + (R.camp >= 0 ? '. Campeã da semana passada: ' + ESC.torres[R.camp].n + '.' : '. Ainda não houve campeã.'); }
function escAulaFim(p, k) { const A = ESC.aulas[k], r = escDe(p), now = now_(), nv0 = escNivel(r, k); r.dia[k] = escDia(); r.n[k] = (r.n[k] || 0) + 1; const nv = escNivel(r, k); p.buffs = p.buffs || {};
  if (k === 'enc') p.buffs.licEnc = now + ESTATE_DAY_MS; else if (k === 'def') p.buffs.licDef = now + ESTATE_DAY_MS;
  else if (k === 'poc') { p.pots = p.pots || { hp: 0, mp: 0 }; p.pots.hp = (p.pots.hp || 0) + 1; p.pots.mp = (p.pots.mp || 0) + 1; }
  else if (k === 'herb') { if (p.inv.herb || Object.keys(p.inv).length < invCapOf(p)) p.inv.herb = (p.inv.herb || 0) + 2; }
  else if (k === 'ast') { p.mp = p.maxMp; p.buffs.rested = Math.max(p.buffs.rested || 0, now + 600000); }
  let pts = ESC.pts, xp = ESC.xp + ESC.xpNv * (p.lvl || 1), extra = ''; if (nv > nv0) { pts += 20; xp += 100 * nv; extra = ' Você passou para o nível ' + nv + ' de ' + A.n + '!'; }
  escPontos(r.torre, pts); gainXp(p, xp); sendStat(p); escManda(p); if (typeof estateSave === 'function') estateSave();
  tell(p, '🎓 Aula de ' + A.n + ' concluída: +' + xp + ' de experiência e +' + pts + ' pontos para a Torre ' + ESC.torres[r.torre].n + '. ' + A.lic + extra); }
function escAcao(p, m) { const say = text => Net.toOne(p.id, { t: 'npc', n: m.n, text }), sn = S.npcs[m.n]; if (!sn || sn.dead || sn.downed) return true; if (dist(p.x, p.y, sn.x, sn.y) > 3.5 || (sn.fl || 0) !== (p.fl || 0)) { tell(p, 'Chegue mais perto para conversar.'); return true; }
  if (m.a === 'escpts') { say('As ampulhetas marcam: ' + escPlacar() + ' Aula assistida dá pontos; a contagem zera a cada semana.'); return true; }
  if (m.a === 'escbrasao' || m.a === 'esctroca') { if (!escMago(p)) { say('O Brasão só fala com magos do Círculo. Matricule-se primeiro.'); return true; } const r = escDe(p);
    if (m.a === 'escbrasao') { if (r.torre >= 0) { say('O Brasão já escolheu: você é da Torre ' + ESC.torres[r.torre].n + '. ' + (r.trocou ? 'A troca já foi usada.' : 'Uma única vez ele aceita sortear de novo, por ' + ESC.troca + ' de ouro.')); return true; }
      const t = escSorteia(p, -1); near(sn.x, sn.y, { t: 'anim', w: 'n', id: sn.id, a: 'salute', ms: 1400 }); say('O Brasão gira, as quatro cores se misturam… e para. Torre ' + ESC.torres[t].n + '! A sua mesa no Grande Salão e o seu dormitório no 3º andar esperam por você.'); if (typeof sys === 'function') sys('🏰 O Brasão sorteou ' + p.name + ' para a Torre ' + ESC.torres[t].n + '.'); return true; }
    if (r.torre < 0) { say('Primeiro a Cerimônia do Brasão.'); return true; } if (r.trocou) { say('O Brasão só aceita uma troca, e a sua já foi.'); return true; } if (!canPay(p, ESC.troca)) { say('O novo sorteio custa ' + ESC.troca + ' de ouro.'); return true; }
    payCity(p, ESC.troca); r.trocou = 1; const t = escSorteia(p, r.torre); sendStat(p); say('O Brasão gira de novo… Torre ' + ESC.torres[t].n + '. Agora é para valer.'); return true; }
  const k = Object.keys(ESC.aulas).find(q => ESC.aulas[q].id === m.n); if (!k) return false; const A = ESC.aulas[k];
  if (m.a === 'escinfo') { const r = escMago(p) ? escDe(p) : null; say(A.n + ': ' + A.quando + ', ' + A.onde + '. ' + A.lic + (r ? ' Você assistiu ' + ((r.n || {})[k] || 0) + ' aula(s): nível ' + escNivel(r, k) + ' de ' + ESC.nivelMax + ' (um nível a cada ' + ESC.porNivel + ' aulas).' : '')); return true; }
  if (m.a === 'escaula') { if (!escMago(p)) { say('As aulas são para os magos do Círculo.'); return true; } const r = escDe(p); if (r.torre < 0) { say('Você ainda não tem Torre. Passe pela Cerimônia do Brasão com o Mestre Aurelian, no saguão.'); return true; }
    if (!escHora(A.h)) { say('A aula de ' + A.n + ' é ' + A.quando + '. Volte no horário.'); return true; } if (r.dia[k] === escDia()) { say('Você já assistiu à aula de hoje. Amanhã tem mais.'); return true; } if (p.escAula) return true;
    p.escAula = k; say('Preste atenção: a lição dura meio minuto. Não saia do lugar.'); const fim = () => { p.escAula = null; if (S.players[p.id]) escAulaFim(p, k); };
    hdObra(p, ESC.aulaMs, k === 'herb' || k === 'poc' ? 'kneelput' : 'estudar', fim); setTimeout(() => { if (p.escAula === k) p.escAula = null; }, ESC.aulaMs + 500); return true; }
  return false; }
/* refeição no Grande Salão */
function escRefeicao(now) { const bi = escBi(), b = BUILDINGS[bi]; if (!b || !(escHora([12, 14]) || escHora([19, 21]))) return; const d = escDia();
  for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || p.downed || WORLD.bld[tileAt(p.x, p.y)] !== bi || p.x - b.x > 11.5) continue; const t = escTorre(p); if (t < 0) continue; const r = escDe(p); if (r.ref === d) continue;
    r.ref = d; p.food = 100; p.water = 100; sendStat(p); tell(p, '🍗 As travessas aparecem na mesa do Grande Salão: você come e bebe à vontade (uma vez por dia, para os magos do Círculo).'); } }
/* mestres e alunos */
function escCria(id, kind, name, x, y, fl, extra) { if (S.npcs[id]) return S.npcs[id]; const n = Object.assign({ id, kind, name, transient: true, court: 'escola', x, y, z: 0, fl, fb: fl ? escBi() : -1, postX: x, postY: y, hp: 150, maxHp: 150, downed: null, dead: false, dir: 4 }, extra || {}); S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); return n; }
function escGente() { if (!S.npcs || escBi() < 0 || S.escGente) return; S.escGente = 1;
  for (const k in ESC.aulas) { const A = ESC.aulas[k]; let x, y, fl = 0; if (A.estufa) { const e = BUILDINGS[escEstufaBi()]; if (!e) continue; x = e.x + 3; y = e.y + 2; } else { [x, y] = escXY(A.at[0], A.at[1]); fl = A.fl; } escCria(A.id, A.id, A.nome, x, y, fl, { escProf: k }); }
  ESC.alunos.forEach((nm, j) => { const t = j % 4, fem = j % 2, [x, y] = escXY(13, 3 + (j % 6)); escCria('esc_al' + j, 'esc_al' + t + (fem ? 'f' : ''), nm + ', da Torre ' + ESC.torres[t].n, x, y, 0, { escAl: j, escT: t }); }); }
/* onde cada aluno fica em cada parte do dia: [andar, X, Y, sentado, olhar dx, dy] na planta */
function escLugar(j) { const t = j % 4, q = Math.floor(j / 4), hr = escAgora();
  if ((hr >= 12 && hr < 14) || (hr >= 19 && hr < 21)) return [0, 4 + q * 2, ESC.torres[t].mesa + 1, 1, 0, -1];   /* refeição: banco ao sul da mesa da Torre */
  if (hr >= 6 && hr < 12) return t < 2 ? [1, t ? 6 : 4, 1 + q, 1, -1, 0] : [2, [2, 6, 4][q], t === 2 ? 6 : 0, 0, 0, t === 2 ? -1 : 1];   /* manhã: Escarlate e Safira na aula; Âmbar e Esmeralda na biblioteca */
  if (hr >= 14 && hr < 18) return t >= 2 ? [1, [2, 4, 6][q], t === 2 ? 10 : 7, 0, -1, 0] : [-1, [2, 5, 8][q], t ? 5 : 2, 0, -1, 0];   /* tarde: Defesa e Poções */
  if (hr >= 18 && hr < 19) return [1, t < 2 ? 10 : 15, 4 + t % 2 * 3 + q, 1, t < 2 ? 1 : -1, 0];   /* fim de tarde: arquibancada do Clube */
  return [3, [[0, 3, 5], [7, 9, 11], [8, 11, 13], [0, 3, 5]][t][q], t < 2 ? 3 : 8, 0, 0, t < 2 ? -1 : 1]; }   /* noite: dormitório da Torre */
function escPisa(x, y, f) { const bi = escBi(); if (WORLD.bld[tileAt(x, y)] !== bi) return false; return f === 0 ? canStand(x, y, 0, 0.2) : canStandFloor(x, y, bi, f, 0.2); }
function escCaminho(f, x0, y0, x1, y1) { const K = (x, y) => x + ',' + y, de = { [K(x0, y0)]: null }, q = [[x0, y0]]; let n = 0;
  while (q.length && n++ < 400) { const [x, y] = q.shift(); if (x === x1 && y === y1) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = K(nx, ny); if (k in de) continue; if (!(nx === x1 && ny === y1) && !escPisa(nx, ny, f)) continue; if (!escPisa((x + nx) / 2, (y + ny) / 2, f) && !(nx === x1 && ny === y1)) continue; de[k] = [x, y]; q.push([nx, ny]); } }
  if (!(K(x1, y1) in de)) return null; const P = []; let c = [x1, y1]; while (c) { P.unshift(c); c = de[K(c[0], c[1])]; } return P; }
function escAlunos(now) { const bi = escBi(), b = BUILDINGS[bi]; if (!b) return; const dt = Math.min(1, (now - (S.escAlT || now)) / 1000); S.escAlT = now;
  const perto = Object.values(S.players).some(p => Math.abs(p.x - (b.x + 8)) < 34 && Math.abs(p.y - (b.y + 6)) < 30), esc = stairSpec(b, 0), [ex, ey] = bLocal(b, esc.entry[0], esc.entry[1]);
  for (const n of Object.values(S.npcs)) { if (n.escAl == null || n.dead || n.downed) continue; const [f, X, Y, senta, ox, oy] = escLugar(n.escAl), [tx, ty] = escXY(X, Y), fl = n.fl || 0, la = fl === f && Math.abs(n.x - tx) < 0.05 && Math.abs(n.y - ty) < 0.05;
    if (la) { if (n.walking) n.walking = false; n.sitting = senta ? true : undefined; n.dir = dirFromVecS(ox, oy); n.escP = null; continue; }
    if (!perto) { Object.assign(n, { x: tx, y: ty, fl: f, fb: f ? bi : -1, walking: false, escP: null }); continue; }
    n.sitting = undefined; const gx = fl === f ? tx : ex, gy = fl === f ? ty : ey, key = fl + ':' + gx + ',' + gy;
    if (!n.escP || n.escK !== key) { n.escP = escCaminho(fl, Math.round(n.x), Math.round(n.y), gx, gy); n.escK = key; n.escI = 1; if (!n.escP) { Object.assign(n, { x: tx, y: ty, fl: f, fb: f ? bi : -1, walking: false }); continue; } }
    let anda = 1.7 * dt; while (anda > 0 && n.escI < n.escP.length) { const [px, py] = n.escP[n.escI], d = Math.hypot(px - n.x, py - n.y); if (d <= anda) { n.x = px; n.y = py; anda -= d; n.escI++; } else { n.dir = dirFromVecS(px - n.x, py - n.y); n.x += (px - n.x) / d * anda; n.y += (py - n.y) / d * anda; anda = 0; } }
    n.walking = n.escI < n.escP.length; if (!n.walking && fl !== f && Math.abs(n.x - ex) < 0.05 && Math.abs(n.y - ey) < 0.05) { n.fl = f; n.fb = f ? bi : -1; n.escP = null; } } }
function escTick(now) { if (!S.estate || !S.npcs || escBi() < 0) return; escGente(); escAlunos(now); if (now - (S.escT || 0) < 1000) return; S.escT = now; escSemana(); escRefeicao(now);
  for (const p of Object.values(S.players)) if (!p.escDica && escMago(p) && escTorre(p) < 0 && WORLD.bld[tileAt(p.x, p.y)] === escBi()) { p.escDica = 1; tell(p, '🏰 Você ainda não tem Torre. Fale com o Mestre Aurelian, no saguão, e peça a Cerimônia do Brasão.'); } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof npcAction === 'function') Nae.gancho('npcAction', 'escola.acoes', function (next, p, m) { if (m && typeof m.a === 'string' && m.a.slice(0, 3) === 'esc' && S.estate) { try { if (escAcao(p, m)) return; } catch (e) { console.warn('escola', e); return; } } return next(p, m); }, 39110);
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'escola.tick', function (next, now) { const r = next(now); try { escTick(Date.now()); } catch (e) { } return r; }, 39110);
  if (typeof hd9FloorDenied === 'function') Nae.gancho('hd9FloorDenied', 'escola.porteiro', function (next, p, b, to) { if (b && b.kind === 'school' && to !== 0 && !escMago(p) && !p.dev) { tell(p, '🖼 O retrato-porteiro da escada ergue a mão: "Daqui para cima e para baixo, só magos do Círculo." O térreo é de visita livre.'); return true; } return next(p, b, to); }, 39110);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'escola.guarda', function (next, p, raw, ...r) { if (p && p.buffs && (p.buffs.licDef || 0) > now_() && raw > 0) raw = Math.max(1, Math.round(raw * 0.9)); return next(p, raw, ...r); }, 39110);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'escola.ola', function (next, from, m) { const r = next(from, m); if (m && m.t === 'hello') { const p = S.players[from]; if (p && S.estate) try { escManda(p); } catch (e) { } } return r; }, 39110);
}

/* ---------------- CLIENTE ---------------- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  for (const k in ESC.aulas) { const A = ESC.aulas[k]; NPC_LOOKS[A.id] = () => Object.assign(heroLook('mage', 'adept', A.cor), {}); if (typeof NPC_CLS !== 'undefined') NPC_CLS[A.id] = 'mage'; if (A.fem && typeof FEM_KINDS !== 'undefined') FEM_KINDS.add(A.id); }
  ESC.torres.forEach((T0, t) => { for (const f of ['', 'f']) { const kind = 'esc_al' + t + f; NPC_LOOKS[kind] = () => Object.assign(heroLook('mage', T0.sk, '#2a2a3a'), { weapon: null }); if (typeof NPC_CLS !== 'undefined') NPC_CLS[kind] = 'mage'; if (f && typeof FEM_KINDS !== 'undefined') FEM_KINDS.add(kind); } }); }
if (typeof NPC_DIALOG !== 'undefined') {
  for (const k in ESC.aulas) { const A = ESC.aulas[k]; NPC_DIALOG[A.id] = { greet: A.nome + '. Ensino ' + A.n + ', ' + A.quando + ', ' + A.onde + '.', opts: [['🎓 Assistir à aula de ' + A.n + ' (30 s)', { a: 'escaula' }], ['O que se aprende e o meu progresso', { a: 'escinfo' }]] }; }
  if (NPC_DIALOG.gd_mage && NPC_DIALOG.gd_mage.opts) NPC_DIALOG.gd_mage.opts.push(['🏰 Cerimônia do Brasão (sortear a minha Torre)', { a: 'escbrasao' }], ['Sortear de novo, uma única vez — ' + ESC.troca + ' ouro', { a: 'esctroca' }], ['⏳ Ver as ampulhetas (pontos das Torres)', { a: 'escpts' }]);
  for (let t = 0; t < 4; t++) for (const f of ['', 'f']) NPC_DIALOG['esc_al' + t + f] = { greet: ['Torre ' + ESC.torres[t].n + '! Este ano as ampulhetas são nossas.', 'Você viu o horário? Encantamentos de manhã, Defesa e Poções à tarde, Astronomia só de noite.', 'Dizem que a Seção Proibida guarda rituais que nem os mestres leem em voz alta.'][t % 3], opts: [] }; }
if (typeof Nae !== 'undefined' && typeof document !== 'undefined' && typeof progEvent === 'function') Nae.gancho('progEvent', 'escola.eu', function (next, m, now) { if (m && m.t === 'escme') { const antes = G.esc ? G.esc.torre : null; G.esc = { torre: m.torre, pts: m.pts || [0, 0, 0, 0], camp: m.camp, n: m.n || {} }; if (antes != null && antes !== m.torre && m.torre >= 0 && typeof toast === 'function') toast('🏰 Torre ' + ESC.torres[m.torre].n); return true; } return next(m, now); }, 39110);
