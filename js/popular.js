// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa D (03/12): população viva e doenças.
//  D1. Famílias: moradores solteiros adultos formam casais aos poucos (de preferência quem trabalha no mesmo lugar ou mora
//      junto); casais têm filhos como os nobres (3% ao dia, até 3). O filho herda o ofício dos pais.
//  D2. Idade: 1 ano por dia do jogo; dos 60 em diante, 5% ao dia de adoecer de velhice (aviso de 2 dias). Idades
//      iniciais sorteadas.
//  D3. Prosperidade: cidade próspera (celeiro normal ou cheio, humor alto, sem fome nem peste) atrai famílias de fora;
//      fome, peste ou guerra fazem famílias irem embora. Os nascimentos somam por cima.
//  D4. Limite: só cresce enquanto houver cama livre nas casas dos moradores, até o teto (POP.teto).
//  D5. Posto vago: o filho adulto ou o cônjuge assume o posto e herda o ouro; sem família, chega alguém de fora em 2 dias,
//      mas só com a cidade próspera (em crise o posto fica vago). Ver simTick (js/simulacao.js).
//  D6. Moradias: o excedente do tesouro (as "obras do reino") constrói casas novas (camas a mais); o rei jogador pode mandar
//      construir na audiência. (Ainda sem prédio novo no mapa: as camas entram nas casas que já existem.)
//  D7. Crianças: tamanho de criança; de manhã ajudam os pais, à tarde brincam na praça, à noite ficam em casa; não podem
//      ser atacadas; viram adultas aos 20 (com o ofício dos pais).
//  D8. Doença contagiosa: 0,2% ao dia por morador (o dobro com fome, frio ou inverno); quem passa uma hora perto de um
//      doente pega com 5%. Em 3 dias, 70% se curam sozinhos; os outros pioram; quem piora sem tratamento morre com 15% ao
//      dia. Chá do boticário cura 80%, o meistre 90% (e cobra), a missa soma 10%. Pobre não compra remédio sozinho.
//  D9. Peste (8 doentes ou mais): o rei decreta quarentena (fecha taverna, missa e portões por 3 dias) ou paga remédio
//      aos pobres; peste longa sem nada feito derruba a legitimidade.
//  D10. Jogadores pegam a doença igual e ela pode matar o herói (acorda no Templo).
// ============================================================
const POP = { diasAno: 7, salario: 8, teto: 70, casal: 0.03, filho: 0.03, maxFilhos: 3, maeMax: 45, adulto: 20, velho: 60, velhoCh: 0.05, aviso: 2, chega: 0.35, vai: 0.03, prospHumor: 55, cama: 2,
  doenca: 0.002, contagio: 0.05, perto: 2.5, cura3: 0.7, cha: 0.8, meistre: 0.9, missa: 0.1, morte: 0.15, rico: 40, chaPreco: 10, meistrePreco: 30, peste: 8, pesteFim: 2, quarDias: 3, remedioPreco: 20, legit: 2, obraCusto: 1500, obraCamas: 4,
  kidsF: ['pv_kid_f'], kidsM: ['pv_kid_m'], adF: ['v_house1', 'v_house2', 'v_house3', 'v_house4'], adM: ['v_trav1', 'v_trav2', 'v_trav3'] };
const POP_NM = ['Afonso', 'Aldo', 'Baltasar', 'Bento', 'Caio', 'Cosme', 'Damião', 'Dimas', 'Duarte', 'Elói', 'Fausto', 'Gaspar', 'Gil', 'Henrique', 'Jácomo', 'Lourenço', 'Martim', 'Mateus', 'Nuno', 'Olavo', 'Paio', 'Pero', 'Rui', 'Simão', 'Tomé', 'Vasco'];
const POP_NF = ['Adélia', 'Beatriz', 'Branca', 'Brites', 'Catarina', 'Constança', 'Elvira', 'Filipa', 'Flora', 'Guiomar', 'Inês', 'Joana', 'Leonor', 'Lúcia', 'Mafalda', 'Marta', 'Matilde', 'Olívia', 'Rosa', 'Sancha', 'Teresa', 'Violante'];
const POP_SN = ['Abrantes', 'Barroso', 'Cardoso', 'Dourado', 'Ferraz', 'Gaio', 'Lobato', 'Macedo', 'Nogueira', 'Pardal', 'Ribeiro', 'Rocha', 'Seixas', 'Tavares', 'Valente', 'Vilar', 'Moura', 'Fontes'];
const popPick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
function popRec() { const E = S.estate; if (!E) return null; if (!E.pop) E.pop = { seq: 0, p: {}, novos: {}, camas: 0, obras: 0, peste: null, quar: 0, foram: 0, chegaram: 0, nasceram: 0, mortos: 0, day: 0, hr: -1 }; return E.pop; }
/* quem conta como morador comum (não a corte, não as casas nobres, não visitantes) */
function popMorador(n) { return !!(n && !n.dead && !n.assist && (n.pop || (!n.transient && !n.court && !/^(guard|captain)/.test(n.kind || '') && !n.bizWorker && !n.collector && !/^vl_|^h_|^praz|^cand/.test(n.id) && n.id !== 'sxan'))); }
function popFem(n) { const nm = String(n.name || ''), ci = nm.indexOf(','), tail = ci >= 0 ? nm.slice(ci) : ''; if (/^,\s*a\s/i.test(tail)) return true; if (/^,\s*o\s/i.test(tail)) return false; if (/^(Dona|Irmã|Capitã|Lady|Mestra|Viúva|Ti) /.test(nm)) return true; return typeof femKind === 'function' ? !!femKind(n.kind) : false; }
function popP(id) { const R = popRec(); return R ? R.p[id] : null; }
function popIdade(id) { const A = popP(id); return A ? A.i0 + Math.floor((estDay() - A.d0) / POP.diasAno) : 30; }   /* lista 19: 1 ano por semana do jogo */
/* registra os moradores que ainda não têm ficha (idade sorteada) */
function popFichas() { const R = popRec(), d = estDay(); for (const n of Object.values(S.npcs)) { if (!popMorador(n) || R.p[n.id]) continue; const r = Math.random(); R.p[n.id] = { g: popFem(n) ? 'f' : 'm', i0: n.pop ? 20 : Math.round(r < 0.12 ? 18 + Math.random() * 7 : r < 0.75 ? 25 + Math.random() * 25 : 50 + Math.random() * 22), d0: d, conj: null, filhos: [], pais: [] }; } }
/* camas: as camas das casas dos moradores (D4) menos quem já mora nelas, mais as das obras */
function popCasas() { const L = []; for (const P of PROPS) { if (P.kind !== 'house' || P.apt || S.estate.r[P.id]) continue; const b = BUILDINGS[P.bi]; if (!b) continue; let beds = 0; for (let fl = 0; fl < (typeof floorsOf === 'function' ? floorsOf(b) : 1); fl++) beds += typeof dormSlots === 'function' ? dormSlots(P.bi, fl).length : 0; L.push({ bi: P.bi, beds: Math.max(POP.cama, beds) }); } return L; }
function popCamaLivre() { const R = popRec(), occ = {}; for (const n of Object.values(S.npcs)) if (!n.dead && n.home != null && (popMorador(n) || n.crianca)) occ[n.home] = (occ[n.home] || 0) + 1;
  const casas = popCasas(); let livre = R.camas || 0; for (const c of casas) livre += Math.max(0, c.beds - (occ[c.bi] || 0)); const best = casas.filter(c => c.beds - (occ[c.bi] || 0) > 0).sort((a, b) => (b.beds - (occ[b.bi] || 0)) - (a.beds - (occ[a.bi] || 0)))[0]; return { livre, bi: best ? best.bi : (casas[0] && casas[0].bi) }; }
function popNovos() { return Object.keys(popRec().novos).length; }
function popProspero() { const C = typeof celRec === 'function' ? celRec() : null, R = popRec(); if (!R) return true; if (C && (C.fome || C.nivel === 'vazio' || C.nivel === 'baixo')) return false; if (R.peste) return false; if (typeof sgRec === 'function' && sgRec().on) return false;
  const M = Object.values(S.npcs).filter(n => popMorador(n) && n.mood != null); const hm = M.length ? M.reduce((a, n) => a + n.mood, 0) / M.length : 60; return hm >= POP.prospHumor; }
function popCrise() { const C = typeof celRec === 'function' ? celRec() : null, R = popRec(); return !!((C && C.fome) || (R && R.peste) || (typeof sgRec === 'function' && sgRec().on) || (typeof terraRec === 'function' && terraRec() && terraRec().bat && terraRec().bat.on)); }
/* cria (ou recria ao abrir o reino) um morador novo: adulto (rotina completa de morador) ou criança (anda com a família) */
function popSpawn(id) { const R = popRec(), D = R.novos[id]; if (!D || S.npcs[id]) return S.npcs[id]; const kid = popIdade(id) < POP.adulto;
  const home = D.home, b = BUILDINGS[home], [hx, hy] = b ? [b.x + b.w / 2, b.y + b.h - 1.2] : [CENTER, CENTER + 12];
  const n = kid ? { id, kind: D.kind, name: D.nm + ' (' + popIdade(id) + ' anos)', transient: true, court: 'popkid', crianca: 1, pop: 1, home, x: hx, y: hy, z: 0, fl: 0, fb: -1, hp: 60, maxHp: 60, downed: null, dead: false, dir: 0 }
    : { id, kind: D.kind, name: D.nm + (D.tit || ''), role: D.role || 'morador', home, bi: D.bi ?? null, pop: 1, x: hx, y: hy, z: 0, fl: 0, postX: D.px ?? hx, postY: D.py ?? hy, hp: 90, maxHp: 90, downed: null, dead: false, gold: D.gold ?? 20, mood: 60 };
  S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); return n; }
function popNovo(o) { const R = popRec(), id = 'pv_' + (++R.seq); R.novos[id] = o; R.p[id] = { g: o.g, i0: o.idade, d0: estDay(), conj: null, filhos: [], pais: o.pais || [] }; return popSpawn(id); }
function popNome(g) { return popPick(g === 'f' ? POP_NF : POP_NM) + ' ' + popPick(POP_SN); }
/* D1: casais e filhos */
function popCasais() { const R = popRec(), solt = Object.values(S.npcs).filter(n => popMorador(n) && !n.crianca && R.p[n.id] && !R.p[n.id].conj && popIdade(n.id) >= 18 && popIdade(n.id) <= 55);
  for (const a of solt) { if (R.p[a.id].conj || Math.random() >= POP.casal) continue; const op = solt.filter(b => b !== a && !R.p[b.id].conj && R.p[b.id].g !== R.p[a.id].g);
    if (!op.length) { const cam = popCamaLivre(); if (cam.livre > 0 && popNovos() < POP.teto && a.home != null) { const g = R.p[a.id].g === 'f' ? 'm' : 'f', c = popNovo({ g, idade: Math.max(18, popIdade(a.id) - 4 + Math.round(Math.random() * 8)), nm: popNome(g), kind: popPick(g === 'f' ? POP.adF : POP.adM), home: a.home, role: 'morador', px: (a.postX ?? a.x) + 0.8, py: (a.postY ?? a.y) + 0.4, bi: null, gold: 15 }); if (c) popUne(a, c, 'veio de fora para casar com'); } continue; }
    const pref = op.sort((x, y) => ((y.bi === a.bi ? 3 : 0) + (y.home === a.home ? 2 : 0) + Math.random()) - ((x.bi === a.bi ? 3 : 0) + (x.home === a.home ? 2 : 0) + Math.random()))[0]; popUne(a, pref, 'casou com'); } }
function popUne(a, b, verbo) { const R = popRec(); R.p[a.id].conj = b.id; R.p[b.id].conj = a.id; if (b.pop && a.home != null) { b.home = a.home; R.novos[b.id] && (R.novos[b.id].home = a.home); } else if (a.pop && b.home != null) { a.home = b.home; R.novos[a.id] && (R.novos[a.id].home = b.home); }
  if (typeof sys === 'function') sys('💍 ' + b.name.split(',')[0].split(' (')[0] + ' ' + verbo + ' ' + a.name.split(',')[0] + '.'); }
function popFilhos() { const R = popRec(); for (const n of Object.values(S.npcs)) { const A = R.p[n.id]; if (!popMorador(n) || !A || A.g !== 'f' || !A.conj || n.crianca) continue; const pai = S.npcs[A.conj]; if (!pai || pai.dead) continue;
    if (popIdade(n.id) > POP.maeMax || A.filhos.length >= POP.maxFilhos || Math.random() >= POP.filho) continue; if (popNovos() >= POP.teto) continue; const g = Math.random() < 0.5 ? 'm' : 'f', sob = (pai.name.split(',')[0].split(' ').slice(-1)[0] || popPick(POP_SN));
    const k = popNovo({ g, idade: 0, nm: popPick(g === 'f' ? POP_NF : POP_NM) + ' ' + sob, kind: popPick(g === 'f' ? POP.kidsF : POP.kidsM), home: n.home ?? pai.home ?? popCamaLivre().bi, pais: [n.id, pai.id], role: pai.role || n.role || 'morador', bi: pai.bi ?? n.bi ?? null, px: pai.postX, py: pai.postY, tit: popTitulo(pai) }); if (!k) continue;
    A.filhos.push(k.id); if (R.p[pai.id]) R.p[pai.id].filhos.push(k.id); R.nasceram++; if (typeof sys === 'function') sys('👶 Nasceu ' + R.novos[k.id].nm + ', filho de ' + n.name.split(',')[0] + ' e ' + pai.name.split(',')[0] + '.'); } }
function popTitulo(n) { const nm = String(n.name || ''), ci = nm.indexOf(','); return ci >= 0 ? nm.slice(ci) : ''; }
/* D2: idade; D7: criança vira adulta */
function popSalarios() { const R = popRec(), N = typeof npcbAll === 'function' ? npcbAll() : {}, abertos = Object.keys(N).filter(pid => !N[pid].closed && PROPS_BY[pid]);
  for (const id in R.novos) { const n = S.npcs[id], D = R.novos[id]; if (!n || n.dead || n.crianca) continue;
    if (!D.ajud || !N[D.ajud] || N[D.ajud].closed) { const pid = abertos.length ? abertos[(id.length * 7 + (R.seq || 0)) % abertos.length] : null; if (!pid) continue; D.ajud = pid; if (typeof sys === 'function') sys('🧰 ' + String(n.name).split(',')[0] + ' começou como ajudante em ' + (PROPS_BY[pid].name || 'um negócio da cidade') + '.'); }
    const B = N[D.ajud]; let pago = 0; if (B && B.cofre >= POP.salario + 20) { B.cofre -= POP.salario; if (B.today) B.today.cost = (B.today.cost || 0) + POP.salario; pago = POP.salario; } else if (typeof coroaPay === 'function') pago = coroaPay(POP.salario); n.gold = (n.gold || 0) + pago; } }
function popIdades() { const R = popRec(), d = estDay(); try { popSalarios(); } catch (e) { }
  for (const id in R.novos) { const n = S.npcs[id], D = R.novos[id], age = popIdade(id); if (!n) continue;
    if (n.crianca && age >= POP.adulto) { visGone(n); if (D.home == null) D.home = popCamaLivre().bi; const fem = R.p[id].g === 'f'; D.kind = popPick(fem ? POP.adF : POP.adM); const pai = D.pais && S.npcs[D.pais[1]]; if (pai && pai.kind && !/^(guard|captain)/.test(pai.kind)) D.kind = pai.kind;   /* herda o ofício: a roupa do pai */
      D.px = pai ? (pai.postX ?? pai.x) + 0.7 : D.px; D.py = pai ? (pai.postY ?? pai.y) + 0.5 : D.py; popSpawn(id); if (typeof sys === 'function') sys('🎂 ' + D.nm + ' fez ' + POP.adulto + ' anos e começou a trabalhar no ofício da família.'); }
    else if (n.crianca) n.name = D.nm + ' (' + age + ' anos)'; }
  for (const n of Object.values(S.npcs)) { const A = R.p[n.id]; if (!A || n.dead || n.crianca) continue; const age = popIdade(n.id); if (age < POP.velho) continue;
    if (A.velho == null) { if (Math.random() < POP.velhoCh / POP.diasAno) {   /* lista 19: a chance acompanha o ano mais lento */ A.velho = d + POP.aviso; if (typeof sys === 'function') sys('🕯 ' + n.name.split(',')[0] + ' (' + age + ' anos) adoeceu de velhice: dizem que não passa de dois dias.'); } }
    else if (d >= A.velho) { A.velho = null; popMorre(n, 'de velhice, aos ' + age + ' anos'); } } }
function popMorre(n, como) { const R = popRec(); R.mortos++; if (typeof sys === 'function') sys('⚰ ' + n.name.split(',')[0].split(' (')[0] + ' morreu ' + como + '.'); npcDie(n, null); }
/* D3: chegadas e partidas */
function popMigra() { const R = popRec(); if (popProspero()) { const cam = popCamaLivre(); if (cam.livre >= 2 && popNovos() < POP.teto - 1 && Math.random() < POP.chega) { const sob = popPick(POP_SN), a = popNovo({ g: 'm', idade: 22 + Math.floor(Math.random() * 18), nm: popPick(POP_NM) + ' ' + sob, kind: popPick(POP.adM), home: cam.bi, role: 'morador', gold: 30 }), b = popNovo({ g: 'f', idade: 20 + Math.floor(Math.random() * 18), nm: popPick(POP_NF) + ' ' + sob, kind: popPick(POP.adF), home: cam.bi, role: 'morador', gold: 30 });
      if (a && b) { R.p[a.id].conj = b.id; R.p[b.id].conj = a.id; R.chegaram += 2; if (typeof sys === 'function') sys('🧳 A família ' + sob + ' chegou de fora para morar em Nae: a cidade anda próspera.'); } } }
  else if (popCrise()) { const L = Object.keys(R.novos).filter(id => S.npcs[id] && !S.npcs[id].crianca); for (const id of L) { if (Math.random() >= POP.vai) continue; const fam = [id, R.p[id] && R.p[id].conj, ...((R.p[id] && R.p[id].filhos) || [])].filter(x => x && R.novos[x]);
      for (const x of fam) { const n = S.npcs[x]; if (n) visGone(n); delete R.novos[x]; delete R.p[x]; R.foram++; } if (typeof sys === 'function') sys('🎒 Uma família foi embora de Nae: a vida aqui ficou difícil.'); break; } } }
/* D5: o filho adulto ou o cônjuge assume o posto de um morador fixo que morreu (chamado do simTick) */
function popHerdeiro(id) { const R = popRec(); if (!R) return false; const A = R.p[id]; if (!A) return false; const cand = [...(A.filhos || []), A.conj].filter(x => x && S.npcs[x] && !S.npcs[x].dead && !S.npcs[x].crianca && R.novos[x]); const hid = cand[0]; if (!hid || typeof SIM_DEF === 'undefined' || !SIM_DEF[id]) return false;
  const H = S.npcs[hid], E = typeof simRec === 'function' ? simRec() : S.estate, def = SIM_DEF[id], old = S.npcs[id], ouro = (H.gold || 0) + Math.max(0, (old && old.gold) || 0), nm = R.novos[hid].nm + popTitulo({ name: def.name }), g = ((E.subs[id] || {}).g || 0) + 1;
  const n = npcFromDef(def); n.name = nm; n.simG = g; n.gold = ouro; n.mood = 55; S.npcs[id] = n; visGone(H); delete R.novos[hid]; R.p[id] = Object.assign({}, R.p[hid], { conj: R.p[hid].conj }); delete R.p[hid];
  if (R.p[id].conj && R.p[R.p[id].conj]) R.p[R.p[id].conj].conj = id; E.subs[id] = { g, nm }; delete E.mortos[id]; if (S.op) delete S.op[id]; if (E.npcm) delete E.npcm[id];
  Net.toAll({ t: 'nsub', id, nm, g, kind: def.kind, x: n.x, y: n.y }); if (typeof sys === 'function') sys('🏠 ' + nm.split(',')[0] + ' assumiu o posto da família e herdou ' + Math.round(ouro) + ' de ouro.'); return true; }
/* D6: obras do reino viram camas */
function popObras() { const R = popRec(), F = typeof coroaFx === 'function' ? coroaFx() : null; const ob = (F && F.obras) || 0; if (ob > 0) { R.obras += ob; F.obras = 0; } while (R.obras >= POP.obraCusto) { R.obras -= POP.obraCusto; R.camas += POP.obraCamas; if (typeof sys === 'function') sys('🏗 Com o que sobrou no tesouro, as obras do reino ergueram moradias novas: mais ' + POP.obraCamas + ' camas para quem quiser morar em Nae.'); } }
/* D8: doença */
function popDoente(n) { const A = popP(n.id); return A && A.doente; }
function popAdoece(n, como) { const A = popP(n.id); if (!A || A.doente || n.dead) return; A.doente = { d: estDay(), grave: 0 }; n.doente = 1; if (Math.random() < 0.5) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: 'Cof... cof... estou ardendo em febre.', ms: 1 }); }
function popCura(n, por) { const A = popP(n.id); if (!A || !A.doente) return; A.doente = null; n.doente = 0; if (por) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: por, ms: 1 }); }
function popDoencaDia() { const R = popRec(), C = typeof celRec === 'function' ? celRec() : null, inv = seasonNow().k === 'winter', d = estDay(); let doentes = 0;
  for (const n of Object.values(S.npcs)) { const A = R.p[n.id]; if (!A || n.dead) continue; if (!A.doente) { const k = POP.doenca * ((n.fome > 0 || (C && C.fome)) ? 2 : 1) * (inv ? 2 : 1); if (Math.random() < k) popAdoece(n); continue; }
    const D = A.doente, dias = d - D.d, missa = typeof calDomingo === 'function' && calDomingo() && !R.quar ? POP.missa : 0;
    if (!D.grave) { if ((n.gold || 0) >= POP.rico && typeof npcSpend === 'function' && npcSpend(n, 'apoth', POP.chaPreco)) { if (Math.random() < POP.cha + missa) { popCura(n, 'O chá da boticária baixou a febre.'); continue; } }   /* quem tem dinheiro compra o chá; pobre não */
      if (dias >= 3) { if (Math.random() < POP.cura3 + missa) popCura(n, 'A febre passou, graças à Aurora.'); else { D.grave = 1; if (typeof sys === 'function') sys('🤒 ' + n.name.split(',')[0].split(' (')[0] + ' piorou da doença e precisa de tratamento.'); } } }
    else { if ((n.gold || 0) >= POP.rico && npcSpend(n, 'apoth', POP.chaPreco) && Math.random() < POP.cha + missa) { popCura(n, 'Sobrevivi... o chá me salvou.'); continue; } if (Math.random() < POP.morte) { popMorre(n, 'da doença que corre pela cidade'); continue; } }
    if (popDoente(n)) doentes++; }
  /* D9: peste */
  if (!R.peste && doentes >= POP.peste) { R.peste = { d0: d, acao: null }; if (typeof hNews === 'function') hNews('A peste chegou a Nae: ' + doentes + ' moradores ardem em febre e a doença corre de casa em casa.'); }
  else if (R.peste) { if (doentes <= POP.pesteFim) { if (typeof hNews === 'function') hNews('A peste deixou Nae depois de ' + (d - R.peste.d0) + ' dias.'); R.peste = null; R.quar = 0; }
    else { const dias = d - R.peste.d0; if (!R.peste.acao && !(typeof rkHouse === 'function' && rkHouse()) && dias >= 1) popReiAge(); if (!R.peste.acao && dias >= 3 && typeof celLegitHit === 'function') { celLegitHit(POP.legit); if (typeof sys === 'function') sys('👑 A peste já dura ' + dias + ' dias e o rei não fez nada: o povo murmura.'); } } }
  if (R.quar && d >= R.quar) { R.quar = 0; if (typeof sys === 'function') sys('🚪 Acabou a quarentena: a taverna, a missa e os portões abriram de novo.'); }
  return doentes; }
function popReiAge(qual) { const R = popRec(); if (!R.peste) return; const doentes = Object.values(S.npcs).filter(n => popDoente(n) && !n.dead), pobres = doentes.filter(n => (n.gold || 0) < POP.rico), custo = pobres.length * POP.remedioPreco;
  const q = qual || (coroaTr() >= custo + 200 ? 'remedio' : 'quarentena'); R.peste.acao = q;
  if (q === 'remedio') { const pago = coroaPay(custo); let c = 0; for (const n of pobres) if (Math.random() < POP.cha) { popCura(n, 'O remédio do rei! A febre baixou.'); c++; } if (typeof hNews === 'function') hNews('O ' + (typeof sucKingName === 'function' ? sucKingName() : 'rei') + ' pagou remédio aos pobres doentes (' + pago + ' de ouro): ' + c + ' se curaram.'); }
  else { R.quar = estDay() + POP.quarDias; if (typeof hNews === 'function') hNews('Quarentena em Nae: por ordem do ' + (typeof sucKingName === 'function' ? sucKingName() : 'rei') + ', a taverna, a missa e os portões fecham por ' + POP.quarDias + ' dias.'); } }
function popQuar() { const R = popRec(); return !!(R && R.quar && estDay() < R.quar); }
/* contágio: toda hora, quem está perto de um doente (mesmo prédio ou ao ar livre) pega com 5% */
function popContagio() { const R = popRec(), L = Object.values(S.npcs).filter(n => !n.dead && R.p[n.id]), sick = L.filter(n => popDoente(n)), ps = Object.values(S.players);
  if (!sick.length && !ps.some(p => p.doenca)) return; const fontes = sick.map(n => n).concat(ps.filter(p => p.doenca)), k = POP.contagio * (popQuar() ? 0.5 : 1);
  for (const n of L) { if (popDoente(n)) continue; const b = WORLD.bld[tileAt(n.x, n.y)]; if (fontes.some(s => s !== n && dist(s.x, s.y, n.x, n.y) < POP.perto && WORLD.bld[tileAt(s.x, s.y)] === b) && Math.random() < k) popAdoece(n); }
  for (const p of ps) { if (p.doenca || p.dev || p.downed) continue; const b = WORLD.bld[tileAt(p.x, p.y)]; if (fontes.some(s => s !== p && dist(s.x, s.y, p.x, p.y) < POP.perto && WORLD.bld[tileAt(s.x, s.y)] === b) && Math.random() < k) { p.doenca = { d: estDay(), grave: 0 }; tell(p, '🤒 Você pegou a febre que corre pela cidade. Chá de ervas (boticário) ou o meistre curam; em 3 dias ela passa ou piora.'); } } }
/* D10: a doença do jogador */
function popJogadorDia() { for (const p of Object.values(S.players)) { const D = p.doenca; if (!D) continue; const dias = estDay() - D.d;
  if (!D.grave && dias >= 3) { if (Math.random() < POP.cura3) { p.doenca = null; tell(p, 'A febre passou.'); } else { D.grave = 1; tell(p, '🤒 A febre piorou. Sem tratamento (chá de ervas, o meistre), ela pode matar.'); } }
  else if (D.grave && Math.random() < POP.morte) { p.doenca = null; tell(p, 'A febre venceu o seu corpo...'); if (typeof damagePlayer === 'function') damagePlayer(p, p.hp + 9999, { name: 'a febre' }); } } }
function popJogadorTick(now) { for (const p of Object.values(S.players)) { const D = p.doenca; if (!D || p.downed) continue; if (now - (p.popT || 0) < 20000) continue; p.popT = now; if (D.grave) { p.hp = Math.max(1, p.hp - p.maxHp * 0.02); sendStat(p); } if (Math.random() < 0.3) near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'talk', txt: 'Cof... cof...', ms: 1 }); } }
/* D7: crianças — de manhã com os pais, à tarde na praça, à noite em casa */
function popKidTick(n, now, dt) { const h = resHour(), R = popRec(), D = R.novos[n.id]; if (!D) return; let alvo;
  if (h >= 21 || h < 7) { const b = BUILDINGS[n.home]; alvo = b ? [b.x + 1 + (n.id.length % Math.max(1, b.w - 2)), b.y + 1 + (n.id.charCodeAt(n.id.length - 1) % Math.max(1, b.h - 2))] : null; n.sleeping = true; }
  else if (h < 12) { const pai = D.pais && (S.npcs[D.pais[0]] || S.npcs[D.pais[1]]); alvo = pai && !pai.dead ? [pai.x + 0.9, pai.y + 0.5] : null; n.sleeping = false; }
  else if (h < 18 && !popQuar()) { const k = n.id.charCodeAt(n.id.length - 1); alvo = [CENTER + (k % 9) - 4 + Math.sin(now / 3000 + k) * 1.5, CENTER + 13 + (k % 3) + Math.cos(now / 3000 + k) * 1.2]; n.sleeping = false; }
  else { const b = BUILDINGS[n.home]; alvo = b ? [b.x + b.w / 2, b.y + b.h / 2] : null; }
  if (!alvo) { n.walk = false; return; } if (dist(n.x, n.y, alvo[0], alvo[1]) > 0.6) n.walk = !npcWalk(n, alvo[0], alvo[1], 1.3, dt); else n.walk = false; }
/* toda hora e todo dia */
function popTick(now) { const R = popRec(); if (!R) return; if (!R.ok) { R.ok = 1; popFichas(); for (const id in R.novos) popSpawn(id); }
  const dt = Math.min(0.4, (now - (S.popKT || now)) / 1000) || 0.2; if (now - (S.popKT || 0) >= 200) { S.popKT = now; for (const n of Object.values(S.npcs)) if (n.crianca && !n.dead) popKidTick(n, now, dt); popJogadorTick(now); }
  const h = Math.floor(resHour()); if (R.hr !== h) { R.hr = h; popContagio(); }
  if (R.day !== estDay()) { const first = !R.day; R.day = estDay(); if (!first) { popFichas(); popIdades(); popCasais(); popFilhos(); popMigra(); popObras(); popDoencaDia(); popJogadorDia(); estateSave(); } } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'popular.tick', function (next, now) { const r = next(now); try { if (S.estate) popTick(now); } catch (e) { console.warn('população', e); } return r; }, 35600);
/* a morte de um morador novo apaga a ficha dele (os fixos seguem a regra das mortes salvas) */
if (typeof npcDie === 'function' && typeof Nae !== 'undefined') Nae.gancho('npcDie', 'popular.morte', function (next, n, p) { const r = next(n, p); try { const R = S.estate && popRec(); if (R && n) { const A = R.p[n.id]; if (A && A.conj && R.p[A.conj]) R.p[A.conj].conj = null; if (R.novos[n.id]) { delete R.novos[n.id]; delete R.p[n.id]; } else if (A) { A.doente = null; A.velho = null; } } } catch (e) { } return r; }, 35600);
/* criança não é alvo */
if (typeof npcDamage === 'function' && typeof Nae !== 'undefined') Nae.gancho('npcDamage', 'popular.crianca', function (next, n, dmg, p) { if (n && n.crianca) { if (p && p.id && S.players[p.id] && now_() - (p.kidT || 0) > 3000) { p.kidT = now_(); tell(p, 'É uma criança. Não.'); } return; } return next(n, dmg, p); }, 35700);
/* D9: quarentena fecha a taverna (e a missa: ver calVaiMissa) e os portões (sem visitantes); D10/D8: chá cura */
if (typeof calFechado === 'function' && typeof Nae !== 'undefined') Nae.gancho('calFechado', 'popular.quarentena', function (next, P) { if (popQuar() && P && P.wk === 'tavern') return true; return next(P); }, 35600);
if (typeof calVisMul === 'function' && typeof Nae !== 'undefined') Nae.gancho('calVisMul', 'popular.portoes', function (next) { return popQuar() ? 0 : next(); }, 35600);
if (typeof calVaiMissa === 'function' && typeof Nae !== 'undefined') Nae.gancho('calVaiMissa', 'popular.missa', function (next, n, now, dt) { if (popQuar()) return false; return next(n, now, dt); }, 35600);
if (typeof useItem === 'function' && typeof Nae !== 'undefined') Nae.gancho('useItem', 'popular.cha', function (next, p, k) { const antes = (p && p.inv && p.inv[k]) || 0; const r = next(p, k); try { if (k === 'tea' && p.doenca && antes > 0 && ((p.inv && p.inv[k]) || 0) < antes) { if (Math.random() < POP.cha) { p.doenca = null; tell(p, '☕ O chá baixou a febre: você está curado.'); } else tell(p, 'O chá aliviou, mas a febre continua.'); } } catch (e) { } return r; }, 35600);
/* presente de chá a um doente: 80% de cura */
function popRemedio(n, p) { if (!popDoente(n)) return false; if (Math.random() < POP.cha) { popCura(n, 'Obrigado... a febre está passando.'); memAdd(n, p, 'gift'); tell(p, 'O chá curou ' + n.name.split(',')[0] + '.'); } else tell(p, n.name.split(',')[0] + ' tomou o chá, mas a febre continua.'); return true; }
/* o meistre visita os doentes da cidade (o jogador paga) e cura o jogador */
function popMeistre(p) { const doentes = Object.values(S.npcs).filter(n => popDoente(n) && !n.dead), custo = doentes.length * POP.meistrePreco; if (!doentes.length) { tell(p, 'Meistre Aldous: "Não há doentes na cidade, graças à Aurora."'); return; }
  if (!canPay(p, custo)) { tell(p, 'O meistre cobra ' + POP.meistrePreco + ' por doente (' + doentes.length + ' doentes: ' + custo + ' de ouro).'); return; } payCity(p, custo); let c = 0; for (const n of doentes) if (Math.random() < POP.meistre) { popCura(n, 'O meistre me curou!'); memAdd(n, p, 'gift'); c++; }
  sendStat(p); tell(p, 'O Meistre Aldous visitou os ' + doentes.length + ' doentes por sua conta: ' + c + ' se curaram.'); if (typeof hNews === 'function' && doentes.length >= 4) hNews(p.name + ' pagou o Meistre Aldous para tratar os doentes de Nae: ' + c + ' se curaram.'); }
if (typeof courtMsg === 'function' && typeof Nae !== 'undefined') Nae.gancho('courtMsg', 'popular.meistre', function (next, p, m) { if (m && m.a === 'popcura') { const n = S.npcs.k_maester; if (n && !naeLonge(p, dist(p.x, p.y, n.x, n.y) > 3.5, n)) popMeistre(p); return; }
  if (m && m.a === 'heal' && p.doenca) { const r = next(p, m); if (p.hp >= p.maxHp && Math.random() < POP.meistre) { p.doenca = null; tell(p, 'O meistre também curou a sua febre.'); } return r; } return next(p, m); }, 35600);
/* audiência do rei jogador: peste e obras */
if (typeof rkMakeCases === 'function' && typeof Nae !== 'undefined') Nae.gancho('rkMakeCases', 'popular.casos', function (next) { const L = next(), R = S.estate && popRec(); if (!R) return L; const add = [];
  if (R.peste && !R.peste.acao) { const pob = Object.values(S.npcs).filter(n => popDoente(n) && !n.dead && (n.gold || 0) < POP.rico).length; add.push({ k: 'peste', who: 'Meistre Aldous', t: 'A peste corre por Nae há ' + (estDay() - R.peste.d0) + ' dia(s). O que o rei manda fazer?', o: [['Quarentena: fechar taverna, missa e portões por ' + POP.quarDias + ' dias'], ['Pagar remédio aos pobres (' + pob * POP.remedioPreco + ' do tesouro)', pob * POP.remedioPreco], ['Nada (o povo vai murmurar)']], def: 2 }); }
  if (coroaTr() >= POP.obraCusto + 300) add.push({ k: 'obra', who: 'O mestre de obras do reino', t: 'Há ouro no tesouro. Majestade, mandamos erguer moradias novas para quem quer morar em Nae?', o: [['Construir (' + POP.obraCusto + ' do tesouro, +' + POP.obraCamas + ' camas)', POP.obraCusto], ['Agora não']], def: 1 });
  return add.concat(L).map((c, i) => Object.assign(c, { i, done: null })); }, 35600);
if (typeof rkResolve === 'function' && typeof Nae !== 'undefined') Nae.gancho('rkResolve', 'popular.resolve', function (next, c, o, byHand) { if (!c || (c.k !== 'peste' && c.k !== 'obra')) return next(c, o, byHand); const opt = c.o[o]; if (!opt || c.done != null) return 'Esse caso já foi decidido.'; if (opt[1] && !rkTr(opt[1])) return 'O tesouro não tem ' + opt[1] + ' de ouro.';
  const R = popRec(); if (c.k === 'peste' && R.peste) { if (o === 0) popReiAge('quarentena'); else if (o === 1) { coroaIn(opt[1]); popReiAge('remedio'); } }   /* o remédio já sai do tesouro dentro de popReiAge */
  if (c.k === 'obra' && o === 0) { R.camas += POP.obraCamas; if (typeof hNews === 'function') hNews('O ' + sucKingName() + ' mandou erguer moradias novas: mais ' + POP.obraCamas + ' camas em Nae.'); }
  c.done = o; c.hand = byHand ? 1 : 0; estateSave(); return null; }, 35600);
/* quem entra no reino vê os moradores novos (adultos não vão na lista de visitantes) */
if (typeof empWelcome === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('empWelcome', 'popular.entrada', function (next, to) { const r = next(to); try { if (S.estate) for (const id in popRec().novos) { const n = S.npcs[id]; if (n && !n.transient) Net.toOne(to, { t: 'vspawn', v: visPublic(n) }); } } catch (e) { } return r; }, 35600);

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  NPC_LOOKS.pv_kid_m = () => Object.assign(heroLook('archer', 'scout', '#7a5a3a'), { armor: 'vest', body: tone('#7a6a4a'), body2: tone('#5a4030'), head: 'none', hair: tone('#5a3a22'), hairStyle: 'short', beard: null, weapon: null, quiver: false });
  NPC_LOOKS.pv_kid_f = () => Object.assign(heroLook('archer', 'scout', '#9a5a6a'), { armor: 'robe', body: tone('#a86a7a'), body2: tone('#e8d8b0'), head: 'none', hair: tone('#6a4428'), hairStyle: 'braid', beard: null, weapon: null, quiver: false });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { pv_kid_m: 'archer', pv_kid_f: 'archer' }); if (typeof NPC_SCALE !== 'undefined') { NPC_SCALE.pv_kid_m = 0.6; NPC_SCALE.pv_kid_f = 0.6; } }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'popular.progEvent', function (next, m, now) { const r = next(m, now);
  if (m.t === 'courtmenu' && m.id === 'k_maester') { const d = document.getElementById('courtmenu'); if (d) { const bt = document.createElement('button'); bt.className = 'lift-btn'; bt.style.margin = '0 14px 12px'; bt.innerHTML = '<span class="lift-n">🩺</span><span><b>Pagar o meistre para tratar os doentes da cidade</b><br><small>' + POP.meistrePreco + ' de ouro por doente; ele cura 9 em 10.</small></span>'; bt.onclick = () => { d.remove(); Net.send({ t: 'court', a: 'popcura', id: 'k_maester' }); }; d.appendChild(bt); } }
  return r; }, 35600);

// ============================================================
//  ASSISTENTE DA NOITE (lista 20, 04/12): enquanto a Irmã Lúmina dorme, o Irmão Teobaldo, o noviço, fica no posto dela na
//  Catedral e atende os mesmos serviços (bênção, doação, ritual, redefinir a árvore). Ela acorda, ele vai embora.
//  Casamento continua só com ela.
// ============================================================
const ASSIST = { id: 'priest_n', nome: 'Irmão Teobaldo, o Noviço', kind: 'priest_n' };
function assistPost() { const L = S.npcs && S.npcs.priest; if (L && !L.dead && !L.sleeping && WORLD.bld[tileAt(L.x, L.y)] === 0) S.priestPost = { x: L.x, y: L.y, fl: L.fl || 0, fb: L.fb ?? -1 }; if (S.priestPost) return S.priestPost; const b = BUILDINGS[0]; return { x: b.x + b.w / 2, y: b.y + b.h / 2, fl: 0, fb: -1 }; }
function assistTick() { const L = S.npcs.priest, A = S.npcs[ASSIST.id], P = assistPost(), precisa = !!(L && !L.dead && (L.sleeping || WORLD.bld[tileAt(L.x, L.y)] !== 0));
  if (precisa && !A) { const n = { id: ASSIST.id, kind: ASSIST.kind, name: ASSIST.nome, x: P.x + 0.6, y: P.y, z: 0, fl: P.fl, fb: P.fb, hp: 90, maxHp: 90, downed: null, dead: false, dir: 2, assist: 1 }; S.npcs[n.id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
  else if (!precisa && A) visGone(A);
  else if (A && !A.downed) { A.x = P.x + 0.6; A.y = P.y; A.walk = false; A.path = null; } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'popular.assistente', function (next, now) { const r = next(now); try { if (now - (S.assistT || 0) > 3000) { S.assistT = now; assistTick(); } } catch (e) { } return r; }, 35870);
/* os serviços do noviço são os da Irmã: o pedido passa por ela (no posto dele, por um instante) e a resposta sai com o nome dele */
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naAs = npcAction; npcAction = function (p, m) { if (!m || m.n !== ASSIST.id) return _naAs.apply(this, arguments);
  const A = S.npcs[ASSIST.id], L = S.npcs.priest; if (!A || !p) return; if (dist(p.x, p.y, A.x, A.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; } if (!L || L.dead) { Net.toOne(p.id, { t: 'npc', n: ASSIST.id, text: 'Sem a Irmã, eu só posso rezar com você.' }); return; }
  const sv = { x: L.x, y: L.y, fl: L.fl, fb: L.fb, sleeping: L.sleeping }, to1 = Net.toOne; Object.assign(L, { x: A.x, y: A.y, fl: A.fl, fb: A.fb, sleeping: false });
  Net.toOne = (id, msg) => to1(id, msg && msg.n === 'priest' ? Object.assign({}, msg, { n: ASSIST.id }) : msg);
  try { return _naAs.call(this, p, Object.assign({}, m, { n: 'priest' })); } finally { Net.toOne = to1; Object.assign(L, sv); } }; }
/* cliente: visual (hábito marrom de noviço) e conversa */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') NPC_LOOKS[ASSIST.kind] = () => Object.assign(heroLook('mage', 'adept', '#6a4a2e'), { armor: 'robe', body: tone('#6a4a2e'), body2: tone('#3e2a1a'), accent: tone('#e9e2cf'), trim: tone('#e9e2cf'), head: 'none', hairStyle: 'short', hair: tone('#3a2618'), beard: null, weapon: 'book', shield: null, cape: false, skin: tone('#e2b896') });
if (typeof NPC_CLS !== 'undefined') NPC_CLS[ASSIST.kind] = 'mage';
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.priest) NPC_DIALOG[ASSIST.id] = { greet: 'Boa noite. A Irmã Lúmina descansa; eu cuido da capela até o amanhecer. Em que posso ajudar?', opts: NPC_DIALOG.priest.opts.slice() };
