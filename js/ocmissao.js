/* ============================================================
   MISSÕES DA TRADIÇÃO OCULTA (v1.302.0) — magia, rodada 2, etapa 5. Cinco missões em cadeia, dadas pela Dona Dorvina
   (a última termina com a Mãe Candeia). Uma por dia do jogo; cada uma só abre depois da anterior e com a magia que ela pede.
   1 · A voz do morto (Médium 2): um morador aparece morto num beco. Ver Espíritos, achar o espírito, perguntar quem o
       matou (Falar com os Mortos). Depois contar à Dorvina ou denunciar a um sentinela. 60 de ouro; denunciando, +10 com a guarda.
   2 · A bolsa cortada (Vidente 2): uma bolsa furtada largada perto do chafariz. Ler Objeto mostra quem a largou e de onde
       vinha; Ler Lugar onde foi o furto mostra o vulto. 80 de ouro, e a prova vai para a guarda.
   3 · O sono do nobre (Oniromante 2): à noite, adormecer um lorde sorteado e Entrar no Sonho para tirar um segredo da casa.
       O segredo e 100 de ouro.
   4 · Sombra na cidade (Umbramante 2): à noite, sair da Pergaminhos & Mapas e chegar ao portão sul sem ser visto pelo
       Frei Baltasar nem por um sentinela. A heresia na cidade cai 15 e a Dorvina dá uma lição a mais naquele dia.
   5 · A encomenda da Coveira: levar um embrulho selado até a Mãe Candeia, na gruta da Baía. Se um Irmão Descalço revistar
       você no caminho e achar o embrulho, conta como heresia. 120 de ouro, a 1ª lição de Necromante na hora e o refúgio aberto.
   ============================================================ */
const OCM = { recompensa: [0, 60, 80, 100, 0, 120], guardaRep: 10, heresiaMenos: 15, freiR: 5, guardaR: 4, freiV: 1.1, chegou: 2.6, revistaR: 2.5, achou: 0.5, entrega: 4 };
const OCM_M = [null,
  { n: 'A voz do morto', cam: 'medium', nv: 2 },
  { n: 'A bolsa cortada', cam: 'vidente', nv: 2 },
  { n: 'O sono do nobre', cam: 'sonho', nv: 2 },
  { n: 'Sombra na cidade', cam: 'umbra', nv: 2 },
  { n: 'A encomenda da Coveira', cam: null, nv: 0 }];
function ocmRec(p) { const r = escDe(p); return (r.ocm = r.ocm || { n: 0, dia: -1, at: null, extra: -1 }); }
function ocmAt(p, i) { const o = ocmRec(p); return o.at && (!i || o.at.i === i) ? o.at : null; }
function ocmHash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h).toString(36); }
function ocmLivre(x, y, R) { R = R || 6; let best = null; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const tx = Math.round(x) + dx, ty = Math.round(y) + dy; if (typeof inBounds === 'function' && !inBounds(tx, ty)) continue; if (bldAt(tx, ty) >= 0 || !canStand(tx, ty, 0, 0.25)) continue; const d = Math.hypot(dx, dy); if (!best || d < best.d) best = { x: tx, y: ty, d }; } return best ? { x: best.x, y: best.y } : null; }
function ocmPerto(x, y) { let best = null; for (const b of BUILDINGS) { if (!b || !b.name) continue; const d = Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y); if (!best || d < best[1]) best = [b.name, d]; } if (!best || best[1] >= 14) return 'do centro de Nae'; const w = best[0].split(' ')[0]; return (/s$/.test(w) ? 'de ' : /a$|^Torre|^Ponte|^Estalagem|^Casa/.test(w) ? 'da ' : 'do ') + best[0]; }   /* 'do Quartel da Guarda', 'da Casa de Veludo', 'de Pergaminhos & Mapas' */
function ocmMoradores() { return Object.values(S.npcs || {}).filter(n => !n.dead && !n.downed && !n.transient && n.name && typeof NPC_LOOKS !== 'undefined' && NPC_LOOKS[n.kind] && !(typeof NPC_HAND === 'function' && NPC_HAND(n.kind)) && !/guard|captain|priest|barefoot|^k_|^inf_/.test(n.kind) && !n.seg && !n.hrole && !/^(Guarda|Sentinela|Sargento|Capitão|Irmão|Irmã|Frei)/.test(n.name) && !n.crianca); }   /* sem guardas, seguranças, gente da Fé e da corte: o culpado é gente do povo */
function ocmSorteia(L) { return L.length ? L[Math.floor(OCU.rnd() * L.length) % L.length] : null; }
function ocmNome(n) { return String((n && n.name) || 'alguém').split(',')[0]; }
function ocmPortao() { if (OCM.portao) return OCM.portao; let g = null; for (let y = CENTER + 10; y < Math.min(MAP_H, CENTER + 80); y++) for (let x = CENTER - 15; x <= CENTER + 15; x++) if (WORLD.obj[y * MAP_W + x] === O.GATE && (!g || y > g[1] || (y === g[1] && Math.abs(x - CENTER) < Math.abs(g[0] - CENTER)))) g = [x, y];
  return (OCM.portao = g ? (ocmLivre(g[0], g[1] - 1, 3) || { x: g[0], y: g[1] }) : null); }
function ocmLoja() { const bi = ocuBi(), b = BUILDINGS[bi]; if (!b) return null; const d = doorOf(b), dv = DOOR_V[b.door || 'S']; return ocmLivre(d.x + dv[0] * 1.5, d.y + dv[1] * 1.5, 3); }
function ocmNaLoja(p) { const bi = ocuBi(); return bi >= 0 && ((p.fb != null && p.fb === bi && (p.fl || 0) !== 0) || bldAt(p.x, p.y) === bi); }
function ocmPaga(p, g) { if (g > 0) { p.gold = (p.gold || 0) + g; sendStat(p); } }
function ocmFim(p, txt) { const o = ocmRec(p), A = o.at; if (!A) return; o.n = Math.max(o.n, A.i); o.dia = escDia(); o.at = null; ocmLimpa(A); tell(p, '📜 Missão cumprida: ' + OCM_M[A.i].n + '. ' + txt + (o.n < 5 ? ' A próxima, amanhã, com a Dona Dorvina.' : '')); if (typeof estateSave === 'function') estateSave(); }
function ocmFalha(p, txt) { const o = ocmRec(p), A = o.at; if (!A) return; o.at = null; o.diaF = escDia(); ocmLimpa(A); tell(p, '📜 Missão perdida: ' + OCM_M[A.i].n + '. ' + txt + ' Fale com a Dona Dorvina amanhã para tentar de novo.'); if (typeof estateSave === 'function') estateSave(); }
function ocmLimpa(A) { for (const id of [A.v && A.v.id, A.frei]) { const n = id && S.npcs[id]; if (n && typeof visGone === 'function') visGone(n); } }
/* o corpo do beco (missão 1) */
function ocmVitima(A) { if (S.npcs[A.v.id]) return S.npcs[A.v.id]; const n = { id: A.v.id, kind: A.v.kind, name: A.v.n, transient: true, court: 'ocm', x: A.v.x, y: A.v.y, z: 0, fl: 0, fb: -1, hp: 0, maxHp: 100, downed: null, dead: true, corpseName: A.v.n, corpseT: now_(), dir: 2, pk: null };
  S.npcs[n.id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); const H = ocuRec(); if (!H.mortes.some(d => d.id === n.id)) { H.mortes.push({ id: n.id, n: A.v.n, x: A.v.x, y: A.v.y, fl: 0, t: A.t, by: A.by, ranc: null, perg: {} }); if (H.mortes.length > OCU.mortes) H.mortes.shift(); } return n; }
/* o Frei da missão 4: anda de um lado para o outro no caminho entre a loja e o portão */
function ocmFrei(p, A) { const id = 'oc_inq_m_' + ocmHash(estOwner(p)); if (S.npcs[id]) return S.npcs[id]; const n = { id, kind: OCU.inq.id, name: OCU.inq.nome, transient: true, court: 'oculta', x: A.r[0].x, y: A.r[0].y, z: 0, fl: 0, fb: -1, hp: 600, maxHp: 600, downed: null, dead: false, dir: 4, pk: null };
  S.npcs[id] = n; A.frei = id; A.alvo = 1; Net.toAll({ t: 'vspawn', v: visPublic(n) }); return n; }
function ocmVisto(p, A) { if (p.buffs && (p.buffs.iluInv || 0) > now_()) return null; const fr = A.frei && S.npcs[A.frei];
  if (fr && !fr.dead && !fr.downed && dist(fr.x, fr.y, p.x, p.y) < OCM.freiR && sightClear(fr.x, fr.y, p.x, p.y)) return fr;
  for (const n of Object.values(S.npcs)) if (n.kind === 'guard' && !n.dead && !n.downed && !n.sleeping && (n.fl || 0) === 0 && dist(n.x, n.y, p.x, p.y) < OCM.guardaR && sightClear(n.x, n.y, p.x, p.y)) return n; return null; }
/* começar a próxima missão */
function ocmComeca(p, i, say) { const o = ocmRec(p), k = estOwner(p), A = { i, passo: 0, t: gameNow() };
  if (i === 1) { const L = ocmMoradores(), q = ocmSorteia(L), mod = ocmSorteia(L.filter(n => n !== q)) || q; const B = [[CENTER - 14, CENTER + 12], [CENTER + 10, CENTER - 16], [CENTER - 20, CENTER - 12], [CENTER + 16, CENTER + 10], [CENTER - 6, CENTER - 20], [CENTER - 24, CENTER + 4], [CENTER + 24, CENTER - 4], [CENTER - 10, CENTER + 24]]; let lug = null;
    { const gente = (x, y) => Object.values(S.npcs).filter(n => !n.dead && !n.sleeping && (n.fl || 0) === 0 && dist(n.x, n.y, x, y) < 9).length + (BUILDINGS.some(b => b.name && Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y) < 3) ? 2 : 0); let bg = 1e9; for (const c of B) { const q = ocmLivre(c[0], c[1], 5); if (!q || !inSafe(q.x, q.y)) continue; const g = gente(q.x, q.y) + OCU.rnd() * 0.5; if (g < bg) { bg = g; lug = q; } } }   /* o beco mais quieto da lista: menos gente por perto para ver a magia */ if (!q || !lug) { say('Hoje a cidade está quieta demais. Volte amanhã.'); return; }
    const nm = (typeof POP_NM !== 'undefined' ? POP_NM[Math.floor(OCU.rnd() * POP_NM.length) % POP_NM.length] : 'Rufino') + ' ' + ['Lenhador', 'Tanoeiro', 'Carreteiro', 'Moleiro', 'Curtidor'][Math.floor(OCU.rnd() * 5) % 5];
    A.v = { id: 'ocm_v_' + ocmHash(k), n: nm, kind: mod.kind, x: lug.x, y: lug.y }; A.by = ocmNome(q); A.onde = ocmPerto(lug.x, lug.y); o.at = A; ocmVitima(A);
    say('Acharam ' + nm + ' morto num beco perto ' + A.onde + ', e ninguém viu nada. Os mortos viram. Use Ver Espíritos, ache o dele e pergunte quem o matou. Depois me conte, ou conte a um sentinela, se tiver estômago para isso.'); }
  else if (i === 2) { const q = ocmSorteia(ocmMoradores()), vt = ocmSorteia(ocmMoradores().filter(n => n !== q)); const bolsa = ocmLivre(CENTER + 18, CENTER - 2, 6); if (!q || !bolsa) { say('Hoje não. Volte amanhã.'); return; }
    let furto = null; for (const c of [[CENTER + 6, CENTER + 6], [CENTER + 28, CENTER + 6], [CENTER + 8, CENTER - 12], [CENTER + 26, CENTER - 10]]) { const f = ocmLivre(c[0], c[1], 5); if (f && dist(f.x, f.y, bolsa.x, bolsa.y) > 8) { furto = f; break; } } if (!furto) furto = ocmLivre(bolsa.x + 10, bolsa.y + 4, 6) || bolsa;
    A.b = bolsa; A.f = furto; A.q = ocmNome(q); A.vt = ocmNome(vt); A.de = 'a rua perto ' + ocmPerto(furto.x, furto.y); o.at = A; ocmBolsa(A, 1);
    say('Uma bolsa cortada apareceu largada perto do chafariz. A guarda nem olhou. Toque nela com Ler Objeto: vai ver quem a largou e de onde vinha. Depois vá ao lugar do furto e use Ler Lugar. Com o vulto, ninguém nega.'); }
  else if (i === 3) { const L = Object.values(S.npcs).filter(n => n.court === 'house' && n.hrole === 'lord' && !n.dead && n.house); const n = ocmSorteia(L); const b = n && typeof hSeatB === 'function' ? hSeatB(n.house) : null; if (!n || !b) { say('As casas estão de luto ou de viagem. Volte amanhã.'); return; }
    A.alvo = n.id; A.nm = ocmNome(n); A.casa = b.name; o.at = A; say(A.nm + ' dorme em ' + A.casa + ' e sonha alto. Entre lá à noite, ponha-o para dormir se estiver acordado (Sono) e entre no sonho dele (Entrar no Sonho, pergunta do segredo). Traga o que ele esconde.'); }
  else if (i === 4) { const P0 = ocmLoja(), P1 = ocmPortao(); if (!P0 || !P1) { say('Hoje as ruas estão cheias demais. Volte amanhã.'); return; } const m1 = ocmLivre(P0.x + (P1.x - P0.x) * 0.35, P0.y + (P1.y - P0.y) * 0.35, 5) || P0, m2 = ocmLivre(P0.x + (P1.x - P0.x) * 0.7, P0.y + (P1.y - P0.y) * 0.7, 5) || P1;
    A.r = [m1, m2]; A.g = P1; A.passo = 0; o.at = A; say('O Frei Baltasar recebeu o seu nome de alguém que eu ainda vou descobrir. Mostre que sabe sumir: numa noite, saia daqui e chegue ao portão sul sem que ele ou um sentinela ponham os olhos em você. Passo Sombrio e Manto são para isso.'); }
  else if (i === 5) { A.pacote = 1; o.at = A; say('Leve isto para a Mãe Candeia, na gruta das rochas da Baía da Caveira. Não abra. E não deixe um Irmão Descalço revistar você no caminho: o que tem aí dentro queima qualquer um diante da Irmã Lúmina.'); }
  if (o.at) { tell(p, '📜 Missão da tradição oculta ' + i + ' de 5: ' + OCM_M[i].n + '.'); if (typeof estateSave === 'function') estateSave(); } }
function ocmBolsa(A, forca) { const u = (S.purses || []).find(q => q.ocm === A.b.x + ':' + A.b.y); if (u && !forca) return; if (u) return; if (typeof purseDrop === 'function') { purseDrop(A.b.x, A.b.y, 0, -1, 2, A.vt); const v = S.purses[S.purses.length - 1]; if (v) v.ocm = A.b.x + ':' + A.b.y; } }
function ocmToque(A) { const H = vidRec(); H.toques.push({ x: A.b.x, y: A.b.y, fl: 0, t: gameNow(), q: A.q, k: '', o: 'a bolsa cortada', v: 'largou', a: '', de: A.de, cr: 0 }); if (H.toques.length > VID.toques) H.toques.shift(); }
function ocmFurto(A) { if (typeof vidAconteceu === 'function') vidAconteceu(A.f.x, A.f.y, 0, A.q + ' cortou a bolsa de ' + A.vt + ' e saiu andando depressa', A.q); }
/* o que a Dorvina diz quando se pergunta da missão */
function ocmFala(p, say) { const o = ocmRec(p), A = o.at, r = escDe(p);
  if (A) { if (A.i === 1) { if (A.passo === 1) { ocmPaga(p, OCM.recompensa[1]); say('"' + A.by + '." Ela repete o nome devagar, anota num caderno de capa preta e fecha. — Isso fica comigo. Tome: ' + OCM.recompensa[1] + ' de ouro.'); ocmFim(p, 'Você contou à Dorvina: ' + OCM.recompensa[1] + ' de ouro.'); return; } say('O corpo de ' + A.v.n + ' está num beco perto ' + A.onde + '. Ver Espíritos mostra onde ele paira; Falar com os Mortos, junto dele, pergunta quem o matou.'); return; }
    if (A.i === 2) { say(A.passo === 0 ? 'A bolsa está perto do chafariz. Ler Objeto junto dela.' : 'Você já sabe quem largou a bolsa. Agora o lugar do furto: ' + A.de + '. Ler Lugar lá.'); return; }
    if (A.i === 3) { say(A.nm + ', em ' + A.casa + '. À noite. Sono, se estiver acordado, e Entrar no Sonho com a pergunta do segredo.'); return; }
    if (A.i === 4) { say(A.passo === 1 ? 'Ande. O Frei está na rua.' : 'Quando for noite, saia por esta porta e chegue ao portão sul sem ser visto. Se a luz pegar você, volte aqui e recomece.'); return; }
    if (A.i === 5) { say('O embrulho ainda está com você. A Mãe Candeia espera, na gruta da Baía.'); return; } }
  if (o.n >= 5) { say('Você já fez tudo o que eu tinha para pedir. Agora é você quem escolhe os seus mortos.'); return; }
  if (o.dia === escDia() || o.diaF === escDia()) { say('Uma por dia. Volte amanhã.'); return; } const i = o.n + 1, M = OCM_M[i];
  if (M.cam && escNivel(r, 'oc_' + M.cam) < M.nv) { const C = OCU.cam[M.cam], nova = Object.keys(CAMINHOS).find(id => CAMINHOS[id].aula === 'oc_' + M.cam && CAMINHOS[id].nv === M.nv); say('Tenho um serviço para você, mas antes precisa saber ' + (nova ? CAMINHOS[nova].n : 'mais') + ' (lição ' + M.nv + ' de ' + (C ? C.n : M.cam) + ').'); return; }
  ocmComeca(p, i, say); }
/* o refúgio: a Candeia ensina quem fez a última missão, ou quem já tinha aprendido com ela antes (v1.302) */
function ocmRefugioAberto(p) { const r = escDe(p), o = r.ocm; return !!((o && o.n >= 5) || r.dia.ocultaB != null || OCU.cam.necro && escNivel(r, 'oc_necro') > 0); }
function ocmTick(now, dt) { for (const p of Object.values(S.players)) { if (p.dev || !S.estate) continue; const A = ocmAt(p); if (!A) continue;
  if (A.i === 1 && !S.npcs[A.v.id]) ocmVitima(A);
  else if (A.i === 2 && A.passo === 0 && dist(p.x, p.y, A.b.x, A.b.y) < 24) ocmBolsa(A);
  else if (A.i === 4) { const noite = umbNoite();
    if (A.passo === 0) { if (noite && ocmNaLoja(p)) { A.passo = 1; ocmFrei(p, A); tell(p, '🌑 Noite. O Frei Baltasar está na rua com a lanterna, e os sentinelas fazem a ronda. Chegue ao portão sul sem ser visto.'); } continue; }
    const fr = A.frei && S.npcs[A.frei]; if (!fr) { A.passo = 0; continue; } const T = A.r[A.alvo ? 1 : 0]; if (ocuInqAnda(fr, T.x, T.y, OCM.freiV, dt)) A.alvo = A.alvo ? 0 : 1;
    if (ocmNaLoja(p)) continue; if (!noite) { A.passo = 0; ocmLimpa(A); A.frei = null; tell(p, 'Amanheceu antes de você chegar. Na próxima noite, comece de novo da loja.'); continue; }
    const w = ocmVisto(p, A); if (w) { if (typeof empSay === 'function') empSay(w, w === fr ? 'Ali! Eu vi você, ' + p.name + '!' : 'Quem vem lá? Parado!'); A.passo = 0; ocmLimpa(A); A.frei = null; tell(p, '🔦 ' + ocmNome(w) + ' viu você. A Dorvina não vai gostar. Volte à loja e recomece numa noite.'); if (typeof estateSave === 'function') estateSave(); continue; }
    if (dist(p.x, p.y, A.g.x, A.g.y) < OCM.chegou) { const H = ocuRec(); H.m = Math.max(0, H.m - OCM.heresiaMenos); ocmRec(p).extra = escDia(); ocmFim(p, 'Ninguém viu você. A heresia na cidade caiu ' + OCM.heresiaMenos + ' (agora ' + H.m + ' de 100), e hoje a Dorvina dá uma lição a mais.'); } }
  else if (A.i === 5 && inSafe(p.x, p.y) && typeof BAREFOOT !== 'undefined' && !(p.buffs && (p.buffs.iluInv || 0) > now)) { const H = ocuRec(), k = estOwner(p); if (H.rev[k]) continue;
    const bf = BAREFOOT.map(d => S.npcs[d.id]).find(n => n && !n.dead && !n.downed && dist(n.x, n.y, p.x, p.y) < OCM.revistaR); if (!bf) continue; H.rev[k] = 1; if (typeof empSay === 'function') empSay(bf, 'Pare. Que embrulho é esse? Abra, em nome da Aurora.');
    if (OCU.rnd() < OCM.achou) { tell(p, '🔎 ' + bf.name + ' abriu o embrulho: ossos riscados, cera preta e um dedo seco. Vai denunciar.'); ocuDenuncia(p, bf, false, [bf]); ocmFalha(p, 'O embrulho foi tomado.'); } else tell(p, '🔎 ' + bf.name + ' apalpou o embrulho e deixou passar. Desta vez.'); } } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof CAM_FX !== 'undefined') {
  const _mo = CAM_FX.mortos; if (_mo) CAM_FX.mortos = function (p, m, tx, ty, now) { const r = _mo.apply(this, arguments); try { const A = ocmAt(p, 1); if (r && A && A.passo === 0) { const d = ocuMortes().find(x => x.id === A.v.id); if (d && d.perg && d.perg[estOwner(p) + ':quem']) { A.passo = 1; tell(p, '📜 Agora escolha: conte à Dona Dorvina (fale com ela, Missão) ou denuncie ' + A.by + ' a um sentinela (fale com ele).'); if (typeof estateSave === 'function') estateSave(); } } } catch (e) { console.warn('ocm', e); } return r; };
  const _lo = CAM_FX.lerobj; if (_lo) CAM_FX.lerobj = function (p, m, tx, ty, now) { let A = null; try { A = ocmAt(p, 2); if (A && A.passo === 0 && (p.fl || 0) === 0 && dist(p.x, p.y, A.b.x, A.b.y) < VID.perto) ocmToque(A); else A = null; } catch (e) { A = null; } const r = _lo.apply(this, arguments);
    try { if (r && A) { A.passo = 1; ocmFurto(A); tell(p, '📜 A bolsa conta: ' + A.q + ' a largou aqui, vindo d' + A.de + '. Vá até lá e use Ler Lugar.'); if (typeof estateSave === 'function') estateSave(); } } catch (e) { console.warn('ocm', e); } return r; };
  const _ll = CAM_FX.lerlugar; if (_ll) CAM_FX.lerlugar = function (p, m, tx, ty, now) { let A = null; try { A = ocmAt(p, 2); if (A && A.passo === 1 && (p.fl || 0) === 0 && dist(p.x, p.y, A.f.x, A.f.y) < VID.lugarR) ocmFurto(A); else A = null; } catch (e) { A = null; } const r = _ll.apply(this, arguments);
    try { if (r && A) { ocmPaga(p, OCM.recompensa[2]); if (typeof sys === 'function') sys('⚖ Com uma prova que ninguém sabe de onde veio, a guarda fez ' + A.q + ' devolver a bolsa de ' + A.vt + ' e pagar multa.'); ocmFim(p, 'O vulto de ' + A.q + ' cortando a bolsa de ' + A.vt + ' bastou: ' + OCM.recompensa[2] + ' de ouro, e a prova foi parar na guarda.'); } } catch (e) { console.warn('ocm', e); } return r; };
  const _so = CAM_FX.sonho; if (_so) CAM_FX.sonho = function (p, m, tx, ty, now) { const A = ocmAt(p, 3), H = ocuRec(), k = estOwner(p) + ':' + (A && A.alvo), antes = A && H.sonhos && H.sonhos[k]; const r = _so.apply(this, arguments);
    try { if (r && A && (m.q || 'segredo') === 'segredo' && H.sonhos && H.sonhos[k] === estDay() && antes !== estDay()) { if (!umbNoite()) tell(p, '📜 Isso não conta para a Dorvina: tinha de ser à noite, na casa dele.'); else { ocmPaga(p, OCM.recompensa[3]); ocmFim(p, 'O segredo de ' + A.nm + ' é seu, e a Dorvina manda ' + OCM.recompensa[3] + ' de ouro.'); } } } catch (e) { console.warn('ocm', e); } return r; }; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'ocmissao.tick', function (next, now) { const r = next(now); try { const t = now_(); if (t - (S.ocmT || 0) >= 250) { const dt = Math.min(0.5, (t - (S.ocmT || t)) / 1000) || 0.25; S.ocmT = t; ocmTick(t, dt); } } catch (e) { console.warn('ocm', e); } return r; }, 40600);
  if (typeof npcAction === 'function') Nae.gancho('npcAction', 'ocmissao.falas', function (next, p, m) { if (!m || !S.estate || !/^ocm(is|entrega|guarda)$/.test(String(m.a || ''))) return next(p, m); const sn = S.npcs[m.n], say = text => Net.toOne(p.id, { t: 'npc', n: m.n, text }); if (!sn || sn.dead || sn.downed) return;
    if (dist(p.x, p.y, sn.x, sn.y) > 4 || (sn.fl || 0) !== (p.fl || 0)) { tell(p, 'Chegue mais perto para conversar.'); return; }
    if (m.a === 'ocmis') { if (m.n !== OCU.mestra.id) return; if (!escMago(p) || !ocuSabe(p)) { say('Quem mandou você aqui? Não conheço você.'); return; } ocmFala(p, say); return; }
    if (m.a === 'ocmentrega') { if (!OCU.refugio || m.n !== OCU.refugio.id) return; const A = ocmAt(p, 5); if (!A) { say('Não estou esperando nada de você. Ainda.'); return; } const r = escDe(p); let lic = '';
      if (OCU.cam.necro && escNivel(r, 'oc_necro') < 1) { r.n.oc_necro = ESC.porNivel; lic = ' E ensina na hora: Erguer Morto é sua. Ponha no Grimório.'; if (typeof escManda === 'function') escManda(p); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'castup', ms: 900 }); }
      ocmPaga(p, OCM.recompensa[5]); say('Ela abre o embrulho só um pouco, cheira e sorri sem dentes. — A Dorvina ainda sabe escolher. Daqui em diante a gruta é sua também.' + lic); ocmFim(p, 'A Mãe Candeia recebeu a encomenda: ' + OCM.recompensa[5] + ' de ouro e o refúgio aberto.' + lic); return; }
    if (m.a === 'ocmguarda') { if (sn.kind !== 'guard' && sn.kind !== 'captain') return next(p, m); const A = ocmAt(p, 1); if (!A || A.passo !== 1) { say('Assassinato? Não sei de nada. Se viu alguma coisa, diga o nome.'); return; }
      ocmPaga(p, OCM.recompensa[1]); if (typeof repAdd === 'function') repAdd(p, 'guarda', OCM.guardaRep, 'denunciou um assassino'); say('"' + A.by + '"? Como você sabe? … Não quero saber. Vamos atrás dele. Tome uma recompensa pela ajuda.'); ocmFim(p, 'Você denunciou ' + A.by + ' à guarda: ' + OCM.recompensa[1] + ' de ouro e mais simpatia dos sentinelas. A Dorvina vai saber.'); return; }
    return next(p, m); }, 40600);
}

/* ---------------- CLIENTE ---------------- */
function ocmDialogos() { if (typeof NPC_DIALOG === 'undefined' || typeof OCU === 'undefined') return; const add = (k, op) => { const D = NPC_DIALOG[k]; if (D && D.opts && !D.opts.some(o => o[1] && o[1].a === op[1].a)) D.opts.unshift(op); };
  add(OCU.mestra.id, ['📜 Missão da Velada', { a: 'ocmis' }]); if (OCU.refugio) add(OCU.refugio.id, ['📦 Entregar a encomenda da Dorvina', { a: 'ocmentrega' }]); add('guard', ['🗡 Denunciar um assassinato', { a: 'ocmguarda' }]); }
if (typeof ocuDialogos === 'function' && typeof Nae !== 'undefined') Nae.gancho('ocuDialogos', 'ocmissao.dialogos', function (next) { const r = next(); try { ocmDialogos(); } catch (e) { } return r; }, 40600);
ocmDialogos();
