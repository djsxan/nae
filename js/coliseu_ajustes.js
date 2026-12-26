/* Coliseu, fase 2, entrega 1 (v1.404.0): ajustes rápidos decididos com o Claude Chat em 23/12.
   1) UM CONTRATO POR DIA DE JOGOS: cada jogador luta no máximo um contrato contra gladiador por dia de jogos (desafios entre
      jogadores e a caçada não contam). Se os jogos acabam antes da luta, a inscrição é devolvida e o dia não conta.
   2) O RUDIS DÁ PRIVILÉGIOS enquanto for seu: não paga entrada nos contratos, +10 de favor com a Coroa, e a torcida saúda
      você quando entra no Coliseu em dia de jogos. Tudo passa para quem levar o Rudis.
   3) TIGRE DA ARENA: mais rápido e com menos vida que o leão; alterna com ele na terceira onda da caçada.
   4) O ELEFANTE DA ARENA: nos Grandes Jogos (domingo) a caçada ganha uma quarta onda, com um elefante capturado em fúria
      (o elefante selvagem, com 50% a mais de vida). Entra pela Porta Triunfal, persegue o caçador mais perto e pisoteia.
   5) ELEFANTE DOMADO: no Estábulo dá para ARMÁ-LO PARA A GUERRA (torre e placas: vira o elefante de guerra da raça dele) ou
      comprar o ARREIO DE CARGA, que só ele usa: seis tipos de material pesado (tora, madeira, tábua, minério, pedra). */
const COLJ = { tigre: { ouro: 50, fama: 16 }, chefe: { vidaK: 1.5, vel: 3.3, pisa: [24, 38], pisaR: 1.8, pisaCd: 2400, ouro: 150, fama: 40, mais: 90000, get a() { return COL3.arena[0] - 1.6; }, get b() { return COL3.arena[1] - 1.6; } }, rudisFavor: 10,
  armar: { elefante_selv: 2000, elefante_af_selv: 1600 }, arreio: { k: 'arreio_el', preco: 300, cap: 6, so: ['log', 'hardwood', 'firewood', 'tabua', 'ore', 'lote_pedra', 'pedra_funda'] } };
function colTemRudis(p) { const R = typeof colRec === 'function' ? colRec() : null; return !!(R && R.rudis && p && R.rudis.dono === (typeof estOwner === 'function' ? estOwner(p) : p.name)); }

/* ---------------- 1 e 2: contrato por dia e o Rudis ---------------- */
if (typeof colContrato === 'function') Nae.gancho('colContrato', 'coliseu.umpordia', function (next, p, g) { const F = colFicha(p), E = S.colEv;
  if (F && E && F.ctEv === E.t0 && !S.colSemLimite) { colLanistaFala(p, 'Um contrato por dia de jogos, é a regra da casa. Volte no próximo. Hoje ainda tem a caçada e os desafios.'); return; }
  const n0 = (S.colFila || []).length, g0 = p.gold || 0, r = next(p, g), c = (S.colFila || []).length > n0 ? S.colFila[S.colFila.length - 1] : null;
  if (c && c.pid === p.id && !c.tipo && E) { F.ctEv = E.t0; if (colTemRudis(p) && c.pago) { p.gold = g0; c.pago = 0; sendStat(p); tell(p, 'Quem tem o Rudis não paga inscrição: o lanista devolve o seu ouro.'); } }
  return r; }, 46090);
if (typeof colTermina === 'function') Nae.gancho('colTermina', 'coliseu.umpordia', function (next, now) { for (const c of S.colFila || []) if (!c.tipo) { const p = S.players[c.pid], F = p && colFicha(p); if (F) F.ctEv = 0; } return next(now); }, 46091);
if (typeof colVenceuPrimus === 'function') Nae.gancho('colVenceuPrimus', 'coliseu.rudisfavor', function (next, p) { const R = colRec(), antes = R.rudis && R.rudis.dono, r = next(p), agora = R.rudis && R.rudis.dono;
  if (agora && agora !== antes && typeof crownRec === 'function') { const C = crownRec(); if (antes && C.favor[antes]) { C.favor[antes] = Math.max(0, C.favor[antes] - COLJ.rudisFavor); const v = Object.values(S.players).find(q => estOwner(q) === antes); if (v) tell(v, 'Sem o Rudis, você perde ' + COLJ.rudisFavor + ' de favor da coroa.'); }
    if (typeof crownFavor === 'function') crownFavor(p, COLJ.rudisFavor, 'o Rudis'); }
  return r; }, 46092);
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.rudissauda', function (next, now, dt) { const E = S.colEv; if (E && now - (S.colSaudT || 0) > 1000 && typeof colDentro === 'function') { S.colSaudT = now;
    for (const p of Object.values(S.players)) { if (p._colSaud === E.t0 || p.colLuta || !colTemRudis(p) || !colDentro(p.x, p.y)) continue; p._colSaud = E.t0; colAnuncia('A arena saúda ' + p.name + ', que leva o Rudis!'); if (typeof colGritos === 'function') colGritos(0.95); } }
  return next(now, dt); }, 46093);

/* lugares reservados (v1.405): o camarote de cada casa é da família e de quem jurou lealdade a ela com favor 50 ou mais; o terraço
   do pódio é dos nobres, de quem leva o Rudis, de quem tem título da Coroa e de quem tem favor 50 com alguma casa */
function colPodeSentar(p, st) { if (!st || st.bi !== COLI.bi || p.dev) return true; const k = estOwner(p), H = typeof hRec === 'function' ? hRec() : null, fav = H && H.favor[k] || {};
  if (st.casa) { const h = typeof HOUSE_BY !== 'undefined' && HOUSE_BY[st.casa]; if (H && H.vow[k] === st.casa && (fav[st.casa] || 0) >= 50) return true; tell(p, 'Este é o camarote da ' + (h ? h.n : 'casa') + ': só a família e quem jurou lealdade a ela, com favor 50 ou mais.'); return false; }
  if (st.terr) { if (colTemRudis(p) || (typeof crownRec === 'function' && (crownRec().title[k] | 0) >= 1) || Object.values(fav).some(v => v >= 50)) return true; tell(p, 'O terraço do pódio é dos nobres. Senta aqui quem leva o Rudis, quem tem título da Coroa ou favor 50 com uma das casas. As fileiras de cima são livres.'); return false; }
  return true; }
if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'coliseu.lugares', function (next, from, m) { if (m && m.t === 'sit' && m.on && m.s != null && COLI.s0 != null) { const k = m.s | 0, p = S.players && S.players[from]; if (p && k >= COLI.s0 && k < COLI.s1 && !colPodeSentar(p, WORLD.seats[k])) return; } return next(from, m); }, 46103);
/* ---------------- 3: o tigre ---------------- */
if (typeof MON !== 'undefined' && !MON.tigre) { MON.tigre = { name: 'Tigre da Arena', hp: 170, dmg: [11, 20], xp: 100, gold: [0, 0], speed: 3.8, atk: 950, aggro: 12, beh: 'pred', sempre: 1 /* v1.417: ataca sempre, não só os fracos */, base: 'wolf', modelo: 'tigre' }; if (typeof MON_TYPES !== 'undefined' && !MON_TYPES.includes('tigre')) MON_TYPES.push('tigre'); }
if (typeof COLH !== 'undefined') COLH.abate.tigre = [COLJ.tigre.ouro, COLJ.tigre.fama];
/* ---------------- 4: o elefante da arena ---------------- */
function colChefeHoje(Lu) { if (Lu.comChefe == null) Lu.comChefe = !!(typeof colGrandes === 'function' && colGrandes() && typeof ELS !== 'undefined' && typeof cvRec === 'function' && cvRec()); return Lu.comChefe; }
function colChefeH(Lu) { const L = Lu && Lu.chefe && typeof cvRec === 'function' ? cvRec() : null; return L ? L.h[Lu.chefe] : null; }
function colChefeVivo(Lu) { const h = colChefeH(Lu); return !!(h && !h.abatido); }
function colChefeEntra(Lu, now) { const L = cvRec(), M = ELS.manadas[Math.random() < 0.5 ? 0 : 1], [cx, cz] = colCentro(), id = 'el' + (++L.seq);
  const h = L.h[id] = { id, dono: SV.dono, nomeDono: '', nome: 'O elefante da arena', pel: M.pel, raca: M.raca, est: 'solto', x: cx + COLJ.chefe.a, y: cz, fol: 100, vinc: 0, manada: 'arena', colChefe: Lu.t0, colhido: 1 };
  cvMigra(h); if (typeof cvVidaRaca === 'function') cvVidaRaca(h); h.vmax = Math.round(h.vmax * COLJ.chefe.vidaK); h.vida = h.vmax; const r = cvRt(h); r.x = h.x; r.y = h.y; Lu.chefe = id;
  sfx(h.x, h.y, 'A Porta Triunfal se abre!', '#e0a050', 0, true); colAnuncia('Grandes Jogos: a última fera é um ELEFANTE em fúria!'); if (typeof colGritos === 'function') colGritos(0.1); }
if (typeof colOnda === 'function') Nae.gancho('colOnda', 'coliseu.feras', function (next, Lu, now) {
  if (Lu.onda >= COLH.ondas.length - 1) { Lu.onda++; colChefeEntra(Lu, now); return; }
  if (Lu.onda === COLH.ondas.length - 2) { const R = colRec(); R.feraAlt = !R.feraAlt; COLH.ondas[COLH.ondas.length - 1][0] = R.feraAlt ? 'leao' : 'tigre'; }   /* a fera grande alterna a cada caçada */
  return next(Lu, now); }, 46094);
if (typeof elsPasso === 'function') Nae.gancho('elsPasso', 'coliseu.chefe', function (next, h, r, dt, now) { if (!h || !h.colChefe) return next(h, r, dt, now);
  const Lu = S.colLuta, tn = now_(), C = COLJ.chefe; if (!Lu || Lu.chefe !== h.id || Lu.fase !== 'luta') { r.n = 0; return true; } const [cx, cz] = colCentro();
  let p = null, d = 1e9; for (const id of Lu.jog) { const q = S.players[id]; if (!q || Lu.fora.includes(id) || q.downed) continue; const dd = Math.hypot(q.x - r.x, q.y - r.y); if (dd < d) { d = dd; p = q; } }
  if (!p) { r.n = 0; return true; } r.dir = dirFromVecS(p.x - r.x, p.y - r.y);
  if (d <= C.pisaR) { r.n = 0; if (tn >= (p._elsCd || 0)) { p._elsCd = tn + C.pisaCd; p.knockUntil = tn + 900; near(r.x, r.y, { t: 'els', k: 'pisa', id: h.id }); tell(p, '🐘 O elefante da arena te pisoteou!'); damagePlayer(p, rint(C.pisa[0], C.pisa[1]), { id: 'arena', x: r.x, y: r.y, name: 'O elefante da arena' }); } return true; }
  const s = Math.min(d, C.vel * dt); let X = r.x + (p.x - r.x) / d * s, Y = r.y + (p.y - r.y) / d * s; const k = ((X - cx) / C.a) ** 2 + ((Y - cz) / C.b) ** 2; if (k > 1) { const q = 1 / Math.sqrt(k); X = cx + (X - cx) * q; Y = cz + (Y - cz) * q; }
  r.x = X; r.y = Y; r.n = 2; return true; }, 46095);
if (typeof elsAbate === 'function') Nae.gancho('elsAbate', 'coliseu.chefe', function (next, h) { if (!h || !h.colChefe) return next(h); if (h.abatido) return; h.abatido = 1; const Lu = S.colLuta, m = typeof colMult === 'function' ? colMult() : 1;
  if (Lu && Lu.chefe === h.id) { for (const id of Lu.jog) { const p = S.players[id]; if (!p || Lu.fora.includes(id)) continue; const F = colFicha(p); p.gold = (p.gold || 0) + COLJ.chefe.ouro * m; F.fama += COLJ.chefe.fama; sendStat(p); tell(p, 'O elefante da arena caiu: +' + COLJ.chefe.ouro * m + ' de ouro, +' + COLJ.chefe.fama + ' de fama.'); }
    colAnuncia('O elefante caiu! A arena inteira está de pé!'); if (typeof colGritos === 'function') colGritos(0.95); } }, 46096);
function colChefeSome(id) { const L = typeof cvRec === 'function' ? cvRec() : null; if (L && L.h[id] && L.h[id].colChefe) { delete L.h[id]; if (S.cvR) delete S.cvR[id]; } }
if (typeof colCacaFim === 'function') Nae.gancho('colCacaFim', 'coliseu.chefe', function (next, Lu, now, venceu) { const r = next(Lu, now, venceu), id = Lu && Lu.chefe; if (id) { const h = colChefeH(Lu); if (h && !h.abatido) colChefeSome(id); else setTimeout(() => colChefeSome(id), 4500); } return r; }, 46097);

/* ---------------- 5: o elefante domado: armadura de guerra e arreio de carga ---------------- */
if (typeof L26 !== 'undefined' && L26.alf && !L26.alf[COLJ.arreio.k]) L26.alf[COLJ.arreio.k] = { n: 'Arreio de Carga', cap: COLJ.arreio.cap, preco: COLJ.arreio.preco, idx: 0, soEl: 1 };
if (typeof LOOT !== 'undefined' && !LOOT[COLJ.arreio.k]) LOOT[COLJ.arreio.k] = { name: 'Arreio de Carga', price: COLJ.arreio.preco, icon: '🐘', color: '#7a5a34', kg: 6, desc: 'Arreio largo de couro e corrente, só para elefante domado: leva seis tipos de material pesado (tora, madeira, lenha, tábua, minério e pedra), e o peso vai nele. Compra-se no Estábulo. Perto do seu elefante, T → Alforje e sela para pôr.' };
function colElDomado(h) { return !!(h && COLJ.armar[h.raca] != null && h.manada == null); }
function colElArma(p, m) { const L = cvRec(), h = L && L.h[String(m.id || '')], st = cvEstabulo(); if (!h || h.dono !== estOwner(p) || !colElDomado(h)) return; if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'A armadura do elefante se encomenda no Estábulo.'); return; }
  if (h.alf) { tell(p, '🐘 Tire o arreio de carga antes: com a torre ele não leva arreio.'); return; } const preco = COLJ.armar[h.raca]; if ((p.gold || 0) < preco) { tell(p, 'A torre e as placas custam ' + preco + ' de ouro.'); return; }
  const M = ELS.manadas.find(q => q.raca === h.raca); p.gold -= preco; h.raca = M.de; if (typeof cvVidaRaca === 'function') cvVidaRaca(h); sendStat(p); estateSave(); cvPainel(p); tell(p, '🐘 ' + h.nome + ' agora é um ' + CVRACA[h.raca].n + ', com a armadura de guerra.'); }
if (typeof cvMsg === 'function') Nae.gancho('cvMsg', 'coliseu.elarma', function (next, p, m) { if (m && m.a === 'elArma') { try { colElArma(p, m); } catch (e) { console.warn('colElArma', e && e.stack); } return; } return next(p, m); }, 46098);
if (typeof a26Msg === 'function') Nae.gancho('a26Msg', 'coliseu.arreio', function (next, p, m) { const K = COLJ.arreio.k, a = m && m.a, L = cvRec(), h = L && m && m.id && L.h[m.id];
  if (a === 'a26equipa' && m.k === K) { if (!h || h.dono !== estOwner(p) || !(p.inv[K] > 0)) return true; if (a26Cavalo(p, m.id) !== h || (h.est === 'solto' && dist(p.x, p.y, cvRt(h).x, cvRt(h).y) > 6)) { tell(p, 'Chegue perto do elefante.'); return true; } if (!colElDomado(h)) { tell(p, 'O arreio de carga só serve num elefante domado, sem a torre.'); return true; }
    p.inv[K]--; if (!p.inv[K]) delete p.inv[K]; h.alf = K; h.alfInv = h.alfInv || {}; sendStat(p); estateSave(); a26Manda(p, h); tell(p, '🐘 ' + h.nome + ' agora leva o arreio de carga.'); return true; }
  if (h && h.alf === K) { if (a === 'a26poe' && !COLJ.arreio.so.includes(m.k)) { tell(p, 'O arreio de carga só leva material pesado: tora, madeira, lenha, tábua, minério e pedra.'); return true; }
    if (a === 'a26desequipa' && m.k !== 'sela') { if (h.dono !== estOwner(p)) return true; if (Object.keys(h.alfInv || {}).length) { tell(p, 'Esvazie o arreio antes de tirar.'); return true; } if (!p.inv[K] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return true; } p.inv[K] = (p.inv[K] || 0) + 1; delete h.alf; sendStat(p); estateSave(); a26Manda(p, h); return true; } }
  return next(p, m); }, 46099);
if (typeof cvPainel === 'function') Nae.gancho('cvPainel', 'coliseu.elefante', function (next, p) { const o = Net.toOne; Net.toOne = function (id, msg) { try { if (msg && msg.t === 'cvpainel') { const L = cvRec(), eu = estOwner(p); msg.elf = Object.values(L.h).filter(h => h.dono === eu && colElDomado(h)).map(h => ({ id: h.id, nome: h.nome, preco: COLJ.armar[h.raca], alf: h.alf || null })); msg.arreio = COLJ.arreio.preco; if (msg.racas) for (const c of msg.h || []) { const R = CVRACA[c.raca]; if (c.raca && R && !msg.racas[c.raca]) msg.racas[c.raca] = { n: R.n, preco: R.preco, d: R.d }; }   /* raça que não se vende (elefante domado) também precisa de nome no painel */ } } catch (e) { } return o.apply(this, arguments); }; try { return next(p); } finally { Net.toOne = o; } }, 46100);

/* ---------------- CLIENTE ---------------- */
if (typeof cavPainel === 'function') Nae.gancho('cavPainel', 'coliseu.elefante', function (next, m) { const r = next(m); try { const d = document.getElementById('cvp'); if (d && m.elf && m.elf.length) { const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), box = document.createElement('div'); box.className = 'gp-note'; box.id = 'cvp-el'; box.style.cssText = 'margin:8px 14px;';
    box.innerHTML = '<b>🐘 Elefante domado</b><div style="opacity:.8;font-size:13px;margin:2px 0 6px">Em pelo, ele carrega material pesado. Armado, vira elefante de guerra e não volta atrás.</div>' + m.elf.map(e => '<div style="margin:4px 0">' + esc(e.nome) + ': <button class="gp-btn sm" data-el="' + esc(e.id) + '">Armar para a guerra por ' + e.preco + '</button> <span style="opacity:.75;font-size:12px">torre e placas</span></div>').join('') + '<div style="opacity:.8;font-size:13px;margin-top:4px">O Arreio de Carga (' + m.arreio + ' de ouro, na Selaria acima) só serve nele: seis tipos de material pesado.</div>';
    box.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.el) Net.send({ t: 'cv', a: 'elArma', id: b.dataset.el }); }; d.appendChild(box); } } catch (e) { } return r; }, 46101);
if (typeof buildCreature === 'function') Nae.gancho('buildCreature', 'coliseu.tigre', function (next, type) { if (type !== 'tigre') return next(type); const R = next('wolf'); R.type = 'tigre';
  const lar = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d9862b').convertSRGBToLinear(), roughness: 0.85 }), preto = new THREE.MeshStandardMaterial({ color: new THREE.Color('#1c1410').convertSRGBToLinear(), roughness: 0.9 });
  const caixa = new THREE.Box3(); R.root.updateMatrixWorld(true); R.root.traverse(o => { if (o.isMesh && !(o.material && o.material.emissive && o.material.emissive.r > 0.1)) { o.material = lar; caixa.expandByObject(o); } });
  /* listras: aros escuros em volta do tronco, ao longo do comprimento do bicho */
  if (!caixa.isEmpty()) { const t = new THREE.Vector3(), c = new THREE.Vector3(); caixa.getSize(t); caixa.getCenter(c); const eixoX = t.x > t.z, comp = eixoX ? t.x : t.z, raio = Math.min(eixoX ? t.z : t.x, t.y) * 0.36;
    for (let i = 0; i < 5; i++) { const aro = new THREE.Mesh(new THREE.TorusGeometry(raio, raio * 0.13, 6, 18), preto), u = (i - 2) * comp * 0.11; if (eixoX) { aro.rotation.y = Math.PI / 2; aro.position.set(c.x + u, c.y + t.y * 0.12, c.z); } else aro.position.set(c.x, c.y + t.y * 0.12, c.z + u); aro.scale.y = 1.15; R.root.add(aro); } }
  R.root.scale.set(1.28, 1.28, 1.28); return R; }, 46102);
