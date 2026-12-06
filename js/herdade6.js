// ============================================================
//  HERDADE DA BAÍA, ETAPA 6 (03/12): escoamento da produção. Carroça (40 itens): carregue do baú e da mochila, puxe até
//  a cidade e aperte F perto de quem compra (taverneiro, padeiro, alfaiate, Borin, Fatoumata do Celeiro, Vesper à noite):
//  vende de uma vez o que aquela pessoa compra, pelo preço de mercado. Encomendas: os negócios pedem quantidades com prazo e
//  pagam a mais. Contrabando: o Vesper paga 1,3× por rum, sal e couro, sem imposto, mas em 1 de cada 10 entregas a Guarda
//  pega (multa de metade do valor e confisco). Barco de carga (80 itens): manda do baú da casa para a Capitania do Porto,
//  que paga 90% do mercado em 1 hora do jogo. O ouro vai para quem vendeu ou para o cofre comum, como o dono decidir.
// ============================================================
const HD6 = { viagemMs: 6000, crime: 120000, carroca: 40, barco: 80, barcoPreco: 300, barcoMs: ESTATE_DAY_MS / 24, cais: 0.9, vesper: { mult: 1.3, risco: 0.1, multa: 0.5, itens: ['rum', 'sal', 'couro'] }, encMax: 3, encMult: [1.3, 1.6], encDias: [2, 4],
  enc: [{ npc: 'innkeeper', n: 'Ronco do Dragão', k: ['vinho', 'rum', 'queijo', 'peixe_defumado', 'carne_defumada', 'cevada', 'mel'], q: [3, 8] },
    { npc: 'st_bakery', n: 'Padaria da Praça', k: ['farinha', 'grao', 'ovo', 'manteiga', 'leite'], q: [5, 12] },
    { npc: 'st_tailor', n: 'Alfaiataria Real', k: ['pano', 'tecido_la', 'couro', 'la', 'flaxraw'], q: [2, 6] },
    { npc: 'merchant', n: 'Empório do Borin', k: ['tabua', 'bacalhau', 'sal', 'batata', 'cenoura'], q: [5, 12] }],
  naoVende: k => /^(pl_|hd_|wp_)/.test(k) || ['vara', 'regador', 'enxada', 'sickle', 'axe', 'pickaxe', 'tv_colher'].includes(k) || !(LOOT[k] && LOOT[k].price > 0) };
Object.assign(HD2.obras, { carroca: { n: 'Carroça', need: { log: 6, ore: 2 }, max: 1 } });

/* ================= SERVIDOR ================= */
function hd6Rec() { const H = hdRec(); if (!H) return null; if (!H.esc) H.esc = { carga: {}, puxa: null, barco: 0, viagem: null, enc: [], encDia: -1, cofre: 0, vendas: 0 }; return H.esc; }
const hd6Tot = c => Object.values(c).reduce((s, n) => s + n, 0);
const hd6Carroca = H => H.obras.find(o => o.o === 'carroca');
function hd6Pago(p, H, ouro, de) { const E = hd6Rec(); E.vendas += ouro; if (H.venda === 'cofre') { E.cofre += ouro; return 'para o cofre comum'; } p.gold = (p.gold || 0) + ouro; sendStat(p); return 'para você'; }
function hd6Sync() { const H = hdRec(), E = hd6Rec(), cr = hd6Carroca(H); Net.toAll({ t: 'hdpuxa', id: E.puxa ? (Object.values(S.players).find(q => estOwner(q) === E.puxa) || {}).id || null : null, c: E.carga, s: hd6Slots(E.carga), ci: cr && !E.puxa ? cr.i : -1, n: hd6Tot(E.carga), cav: E.cav || [] }); }
function hd6Enc(d) { const E = hd6Rec(); E.enc = E.enc.filter(e => e.ate >= d); if (E.encDia === d) return; E.encDia = d; const R = Math.random;
  for (let tent = 0; E.enc.length < HD6.encMax && tent < 30; tent++) { const B = HD6.enc[Math.floor(R() * HD6.enc.length)], k = B.k[Math.floor(R() * B.k.length)]; if (E.enc.some(e => e.k === k && e.npc === B.npc) || !LOOT[k]) continue;
    E.enc.push({ id: (E.encSeq = (E.encSeq || 0) + 1), npc: B.npc, n: B.n, k, q: B.q[0] + Math.floor(R() * (B.q[1] - B.q[0] + 1)), mult: Math.round((HD6.encMult[0] + R() * (HD6.encMult[1] - HD6.encMult[0])) * 10) / 10, ate: d + HD6.encDias[0] + Math.floor(R() * (HD6.encDias[1] - HD6.encDias[0] + 1)) }); } }
/* vender a carga para um NPC perto */
function hd6Vende(p, n) { const H = hdRec(), E = hd6Rec(); if (E.puxa !== estOwner(p)) return false; if (!n || n.dead || n.downed || dist(p.x, p.y, n.x, n.y) > 3.5) return false;
  const C = E.carga, d = estDay(), linhas = []; let tot = 0;
  /* encomenda desse negócio */
  for (const e of E.enc.slice()) { if (e.npc !== n.id || (C[e.k] || 0) < e.q) continue; const v = Math.round(e.q * Math.max(1, tBuyPrice(n, p, e.k)) * e.mult); C[e.k] -= e.q; if (!C[e.k]) delete C[e.k]; tot += v; linhas.push('encomenda de ' + e.q + ' ' + hdNomeK(e.k).toLowerCase() + ' (' + v + ')'); E.enc = E.enc.filter(z => z !== e); if (typeof repAdd === 'function') try { repAdd(p, 'cidade', 1, 'encomenda da herdade'); } catch (er) { } }
  /* contrabando com o Vesper */
  if (n.id === 'tr_smug') { const ks = HD6.vesper.itens.filter(k => C[k] > 0); if (!ks.length) { if (!linhas.length) { tell(p, 'Vesper: — Rum, sal e couro. O resto, leve para os honestos.'); return true; } }
    else { let v = 0; for (const k of ks) v += Math.round(C[k] * (typeof tBase === 'function' ? tBase(k) : LOOT[k].price) * HD6.vesper.mult);
      if (Math.random() < HD6.vesper.risco) { const multa = Math.round(v * HD6.vesper.multa); for (const k of ks) delete C[k]; p.gold = Math.max(0, (p.gold || 0) - multa); hd6Crime(p); sendStat(p); hdSalva(); hd6Sync(); tell(p, '🚨 A Guarda pegou a entrega no meio! Confiscou o contrabando, cobrou ' + multa + ' de multa e agora você é procurado por contrabando (crime leve).'); if (typeof hNews === 'function') hNews('A Guarda apreendeu contrabando da Baía da Caveira numa entrega ao Vesper.'); return true; }
      for (const k of ks) delete C[k]; tot += v; linhas.push('contrabando (' + v + ', sem imposto)'); } }
  /* Fatoumata: trigo, grão e farinha vão para o Celeiro da Coroa */
  else if (n.id === 'vv_fatou') { for (const [k, g] of [['wheat', 'wheat'], ['grao', 'wheat'], ['farinha', 'flour']]) { const q = C[k] || 0; if (!q) continue; const t = typeof celEntrega === 'function' ? celEntrega(g, q) : q; if (!t) continue; const v = Math.round(t * LOOT[k].price * (typeof coroaPay === 'function' ? 1 : 1)); C[k] -= t; if (!C[k]) delete C[k]; tot += v; linhas.push(t + ' ' + hdNomeK(k).toLowerCase() + ' para o Celeiro (' + v + ')'); } }
  /* mercado: o que essa pessoa compra */
  else { const Cat = typeof tradeCat === 'function' ? tradeCat(n) : null; if (Cat) for (const k of Object.keys(C)) { if (!(Cat.buys === 'all' || (Cat.buys || []).includes(k))) continue; const q = C[k], v = q * tBuyPrice(n, p, k); if (v <= 0) continue; delete C[k]; tot += v; linhas.push(q + ' ' + hdNomeK(k).toLowerCase() + ' (' + v + ')'); } }
  if (!linhas.length) { tell(p, String(n.name).split(',')[0] + ' não compra nada do que está na carroça.'); return true; }
  const para = hd6Pago(p, H, tot); hdSalva(); hd6Sync(); tell(p, '🛒 ' + String(n.name).split(',')[0] + ' comprou: ' + linhas.join(', ') + '. Total ' + tot + ' de ouro ' + para + '.'); return true; }
function hd6Msg(p, m, H) { const a = m.a, E = hd6Rec(); if (!/^es/.test(a || '')) return false;
  if (a === 'esvende') { const n = S.npcs && S.npcs[m.id]; if (!hd6Vende(p, n)) tell(p, 'Chegue perto de quem compra, puxando a carroça.'); return true; }
  if (!hdMembro(p, H)) return true;
  if (a === 'escarrega') { if (!hd6Carroca(H)) { tell(p, 'Construa a carroça primeiro.'); return true; } if (E.puxa && E.puxa !== estOwner(p)) { tell(p, 'A carroça está com outra pessoa.'); return true; } let n = 0;
    for (const src of [H.bau, p.inv]) for (const k of Object.keys(src)) { if (HD6.naoVende(k) || src[k] <= 0) continue; const q = Math.min(src[k], HD6.carroca - hd6Tot(E.carga)); if (q <= 0) break; E.carga[k] = (E.carga[k] || 0) + q; src[k] -= q; if (!src[k]) delete src[k]; n += q; }
    sendStat(p); if (!E.puxa) hdApply(); hdSalva(); hd6Sync(); hdInfo(p); tell(p, n ? 'Você pôs ' + n + ' itens na carroça (' + hd6Tot(E.carga) + '/' + HD6.carroca + ').' : 'Nada para carregar (a carroça leva o que se vende, do baú e da mochila).'); return true; }
  if (a === 'espoe' || a === 'estira') return hd6PoeTira(p, m, H, E);
  if (a === 'esdescarrega') { for (const [k, q] of Object.entries(E.carga)) H.bau[k] = (H.bau[k] || 0) + q; E.carga = {}; hdApply(); hdSalva(); hd6Sync(); hdInfo(p); tell(p, 'A carga voltou para o baú da casa.'); return true; }
  if (a === 'espuxa') { const cr = hd6Carroca(H); if (!cr) return true; if (E.puxa) { if (E.puxa !== estOwner(p)) { tell(p, 'A carroça está com outra pessoa.'); return true; } if (!hdDentro(p.x, p.y)) { tell(p, 'Estacione dentro da cerca da herdade.'); return true; } E.puxa = null; hdApply(); hdSalva(); hd6Sync(); hdInfo(p); tell(p, 'Carroça estacionada.'); return true; }
    if (dist(p.x, p.y, (cr.i % MAP_W) + 0.5, Math.floor(cr.i / MAP_W) + 0.5) > 2.5) { tell(p, 'Chegue perto da carroça.'); return true; } E.puxa = estOwner(p); hdTira(cr.i); hdSalva(); hd6Sync(); hdInfo(p); tell(p, '🐴 Você puxa a carroça (' + hd6Tot(E.carga) + ' itens). Na cidade, F perto de quem compra vende a carga. Volte e estacione dentro da cerca (painel). A pé ela pesa: monte no seu cavalo para atrelar.'); return true; }
  if (a === 'esbarco') { if (E.barco) return true; if ((p.gold || 0) < HD6.barcoPreco) { tell(p, 'O barco de carga custa ' + HD6.barcoPreco + ' de ouro.'); return true; } p.gold -= HD6.barcoPreco; E.barco = 1; sendStat(p); hdSalva(); hdInfo(p); tell(p, '⛵ O barquinho virou barco de carga: manda até ' + HD6.barco + ' itens do baú da casa para o Porto.'); return true; }
  if (a === 'esmanda') { if (!E.barco) return true; if (E.viagem) { tell(p, 'O barco já está no mar.'); return true; } const carga = {}; let n = 0; for (const k of Object.keys(H.bau)) { if (HD6.naoVende(k)) continue; const q = Math.min(H.bau[k], HD6.barco - n); if (q <= 0) break; carga[k] = q; H.bau[k] -= q; if (!H.bau[k]) delete H.bau[k]; n += q; }
    if (!n) { tell(p, 'O baú da casa não tem nada para vender.'); return true; } E.viagem = { carga, volta: gameNow() + HD6.barcoMs, de: estOwner(p), nome: p.name }; hdSalva(); hdInfo(p); tell(p, '⛵ O barco saiu com ' + n + ' itens para a Capitania do Porto. O ouro chega em 1 hora do jogo.'); return true; }
  if (a === 'esviaja') { const c = hdCosta(630); if (dist(p.x, p.y, c + 1, 630.5) > 3.5) { tell(p, 'Vá até o píer da herdade para pegar o barco.'); return true; } const T = S.npcs && S.npcs.po_tomas; if (!T) return true;
    tell(p, '⛵ O barquinho desliza pela costa até o Porto...'); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'idle', ms: 1 }); setTimeout(() => { if (!S.players[p.id] || p.downed) return; hd6Tp(p, T.x + 1.2, T.y + 0.6, T.fl || 0, T.fb ?? -1); tell(p, 'Chegou ao Porto. Para voltar, fale com o Capitão Tomás, na Capitania.'); }, HD6.viagemMs); return true; }
  if (a === 'essaca') { if (!hdDono(p, H)) { tell(p, 'Só o dono mexe no cofre comum.'); return true; } const v = Math.min(E.cofre, Math.max(1, m.q | 0 || E.cofre)); if (!v) return true; E.cofre -= v; p.gold = (p.gold || 0) + v; sendStat(p); hdSalva(); hdInfo(p); tell(p, 'Você tirou ' + v + ' de ouro do cofre comum.'); return true; }
  return true; }
function hd6Tp(p, x, y, fl, fb) { p.x = x; p.y = y; p.z = 0; p.fl = fl; p.fb = fb; p.sit = null; p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl, fb }); }
/* contrabando pego é crime leve: procurado, e a sentença segue a lei da cidade (prisão, multa ou pelourinho) */
if (typeof CRIME_MS !== 'undefined' && !CRIME_MS.contrabando) { CRIME_MS.contrabando = HD6.crime; CRIME_TXT.contrabando = 'contrabando'; }
function hd6Crime(p) { if (typeof crimeSentence !== 'function') return; p.wanted = now_() + 300000; crimeSentence(p, 'contrabando'); Net.toAll({ t: 'wanted', id: p.id, ms: 300000 }); }
/* o Capitão Tomás leva de volta à herdade quem é dela */
if (typeof npcAction === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('npcAction', 'herdade6.barco', function (next, p, m) { if (!m || m.a !== 'hdvolta') return next(p, m); const T = S.npcs && S.npcs.po_tomas; if (!T || dist(p.x, p.y, T.x, T.y) > 3.5) { tell(p, 'Chegue mais perto do capitão.'); return; }
  const H = hdRec(); if (!H || !hdMembro(p, H)) { Net.toOne(p.id, { t: 'npc', n: 'po_tomas', text: 'O barquinho da herdade só leva quem é de lá.' }); return; } Net.toOne(p.id, { t: 'npc', n: 'po_tomas', text: 'Seu barquinho está no cais. Boa viagem.' });
  setTimeout(() => { if (!S.players[p.id] || p.downed) return; const c = hdCosta(630); hd6Tp(p, c - 0.6, 630.5, 0, -1); tell(p, '⛵ De volta ao píer da herdade.'); }, HD6.viagemMs); }, 35890);
function hd6Tick() { const H = hdRec(), E = hd6Rec(); if (!H || !E) return; if (H.dono) hd6Enc(estDay());   /* encomendas só com a herdade tendo dono */
  if (E.viagem && gameNow() >= E.viagem.volta) { const V = E.viagem; E.viagem = null; let tot = 0; for (const [k, q] of Object.entries(V.carga)) tot += Math.round(q * Math.max(1, (typeof tBase === 'function' ? tBase(k) : LOOT[k].price)) * HD6.cais);
    const p = Object.values(S.players).find(q => estOwner(q) === V.de); if (H.venda === 'cofre' || !p) { E.cofre += tot; } else { p.gold = (p.gold || 0) + tot; sendStat(p); } E.vendas += tot; hdSalva();
    for (const q of Object.values(S.players)) if (hdMembro(q, H)) tell(q, '⛵ O barco voltou do Porto: a Capitania pagou ' + tot + ' de ouro (' + (H.venda === 'cofre' || !p ? 'no cofre comum' : 'para ' + V.nome) + ').'); }
  if (E.puxa && !Object.values(S.players).some(q => estOwner(q) === E.puxa)) { E.puxa = null; hdApply(); hdSalva(); hd6Sync(); } }
function hd6Info(p) { const H = hdRec(), E = hd6Rec(), d = estDay(); return { carroca: !!hd6Carroca(H), carga: Object.entries(E.carga).map(([k, q]) => q + ' ' + hdNomeK(k).toLowerCase()).join(', '), n: hd6Tot(E.carga), cap: HD6.carroca, puxa: E.puxa ? (E.puxa === estOwner(p) ? 'eu' : 'outro') : '', barco: E.barco, barcoPreco: HD6.barcoPreco, viagem: E.viagem ? Math.max(0, Math.ceil((E.viagem.volta - gameNow()) / (ESTATE_DAY_MS / 24 / 60))) : null,
  enc: E.enc.map(e => ({ n: e.n, k: hdNomeK(e.k), q: e.q, mult: e.mult, dias: e.ate - d + 1 })), cofre: E.cofre, modo: H.venda, vendas: E.vendas }; }
/* ganchos */
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade6.escoa', function (next, p, m, H) { if (m && /^es/.test(m.a || '')) return hd6Msg(p, m, H); return next(p, m, H); }, 300);
if (typeof Nae !== 'undefined' && typeof hdLavInfo === 'function') Nae.gancho('hdLavInfo', 'herdade6.info', function (next, p) { const r = next(p); try { r.esc = hd6Info(p); } catch (e) { } return r; }, 300);
if (typeof Nae !== 'undefined' && typeof hdTick === 'function') Nae.gancho('hdTick', 'herdade6.tick', function (next, now) { const r = next(now); try { if (!S.hd6T || now - S.hd6T > 2000) { S.hd6T = now; hd6Tick(); } } catch (e) { console.warn('herdade6', e); } return r; }, 200);
if (typeof Nae !== 'undefined' && typeof hdApply === 'function') Nae.gancho('hdApply', 'herdade6.aplica', function (next) { const r = next(); try { const H = hdRec(), E = hd6Rec(), cr = H && hd6Carroca(H); if (cr) { if (E.puxa) hdTira(cr.i); else hdPut(cr.i, 'hdcarroca', hd6Slots(E.carga) * 1e5 + (hd6Tot(E.carga) ? 1 : 0)); } } catch (e) { } return r; }, 200);
/* a venda de fora da herdade (na cidade) passa pelo hdMsg antes da checagem de sócio */
if (typeof Nae !== 'undefined' && typeof hdMsg === 'function') Nae.gancho('hdMsg', 'herdade6.vende', function (next, p, m) { if (m && m.a === 'esvende') { try { hd6Msg(p, m, hdRec()); } catch (e) { console.warn('herdade6', e); } return; } return next(p, m); }, 100);
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'herdade6.ola', function (next, from, m) { const r = next(from, m); try { if (m && m.t === 'hello' && hdRec()) hd6Sync(); } catch (e) { } return r; }, 35880);

/* ================= CLIENTE ================= */
function hd6Comprador() { const me = G.me; let best = null, bd = 3; for (const id in G.npcs || {}) { const n = G.npcs[id]; if (!n || n.dead || (n.fl || 0) !== (me.fl || 0)) continue; const dd = Math.hypot(n.x - me.x, n.y - me.y); if (dd < bd) { bd = dd; best = id; } } return best; }
if (typeof Nae !== 'undefined' && typeof hdF === 'function') Nae.gancho('hdF', 'herdade6.f', function (next) { try { if (G.hdPuxa && G.hdPuxa.id === G.myId && !hdDentro(G.me.x, G.me.y)) { const id = hd6Comprador(); if (id) { Net.send({ t: 'hd', a: 'esvende', id }); return true; } } } catch (e) { } return next(); }, 200);
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function') Nae.gancho('hdPainel', 'herdade6.painel', function (next, m) { next(m); const d = document.getElementById('hdp'); if (!d || !m.lav || !m.lav.esc) return; const E = m.lav.esc, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = '<div class="est-cost"><b>Escoamento</b>' + (E.vendas ? ' · vendido até agora: ' + E.vendas : '') + (E.modo === 'cofre' ? ' · cofre comum: ' + E.cofre + (m.eu === 'dono' && E.cofre ? ' <button class="gp-btn sm" data-es="essaca">sacar</button>' : '') : '') + '</div><div class="gp-note">';
  if (E.carroca) h += 'Carroça: ' + E.n + '/' + E.cap + (E.carga ? ' (' + esc(E.carga) + ')' : '') + (E.puxa === 'outro' ? ' · está com outra pessoa' : '') + '<br>' + (E.puxa !== 'outro' ? '<button class="gp-btn sm" data-es="escarrega">Carregar (baú e mochila)</button> <button class="gp-btn sm" data-es="esdescarrega">Devolver ao baú</button><br><small>Puxar, conduzir, estacionar e atrelar o cavalo: roda de emojis (T) perto da carroça.</small><br>' : '');
  else h += 'Construa a carroça (Construir) para levar a produção à cidade.<br>';
  h += '<button class="gp-btn sm" data-es="esviaja">⛵ Ir de barco ao Porto (do píer)</button><br>';
  h += E.barco ? (E.viagem != null ? '⛵ Barco no mar: volta em ' + E.viagem + ' min do jogo.' : '<button class="gp-btn sm" data-es="esmanda">⛵ Mandar o baú ao Porto (até 80, 90% do mercado)</button>') : '<button class="gp-btn sm" data-es="esbarco">⛵ Barco de carga: ' + E.barcoPreco + '</button>';
  h += '<br>Encomendas: ' + (E.enc.length ? E.enc.map(e => esc(e.n) + ' quer ' + e.q + ' ' + esc(e.k).toLowerCase() + ' (' + e.mult + '×, ' + e.dias + ' dia(s))').join(' · ') : 'nenhuma hoje') + '<br><small>A pé, a carroça é lenta; atrele o seu cavalo (T perto dela) e conduza: vai até o galope, e com dois cavalos até a disparada. Na cidade, puxando a carroça (a pé ou montado), F perto de quem compra vende. O Vesper (à noite, no Ronco) paga 1,3× por rum, sal e couro, mas a Guarda às vezes pega.</small></div>';
  const box = document.createElement('div'); box.innerHTML = h; const ref = [...d.querySelectorAll('.est-cost')].find(e => /Baú da casa/.test(e.textContent)); if (ref) d.insertBefore(box, ref); else d.appendChild(box);
  box.querySelectorAll('[data-es]').forEach(b => b.onclick = () => Net.send({ t: 'hd', a: b.dataset.es })); }, 300);
/* a carroça atrás de quem puxa */
/* v1.235.0: a carroça é um reboque — segue o ponto de engate (quem puxa a pé, ou o cavalo) a uma distância fixa e faz a curva
   por trás, sem girar presa a quem puxa. Com cavalo, varais compridos até o peito dele. */
const HD6C = { pe: 1.15, cavalo: 2.05, escala: 1.25, boleia: { vz: 0.2, vy: 0.5, vx1: 1.3, banco: 0.6, z: -1.32 } };   /* boleia: medidas da carroça (antes da escala); z = centro dela atrás do cavalo */
function hd6CartPos(e, P) { const montado = !!(e === G.me ? G.cav && G.cav.id : e.cavId), L = montado ? HD6C.cavalo : HD6C.pe, hx = e.rx ?? e.x, hy = e.ry ?? e.y; G.hdCarts = G.hdCarts || {}; let c = G.hdCarts[P.id];
  if (!c || Math.hypot(c.x - hx, c.y - hy) > L + 3) { const a = e.fa ?? 0; c = G.hdCarts[P.id] = { x: hx - Math.cos(a) * L, y: hy - Math.sin(a) * L }; }
  const dx = hx - c.x, dy = hy - c.y, d = Math.hypot(dx, dy) || 1; c.x = hx - dx / d * L; c.y = hy - dy / d * L; c.a = Math.atan2(dy, dx); c.m = montado; return c; }
function hd6CartItems(items, ox, oy) { const P = G.hdPuxa; if (!P || !P.id) return; const e = P.id === G.myId ? G.me : (G.players && G.players[P.id]); if (!e || (e.fl || 0)) return; if (e === G.me ? G.cav && G.cav.id : e.cavId) { if (G.hdCarts) delete G.hdCarts[P.id]; return; } const c = hd6CartPos(e, P);
  const d16 = ((Math.round(c.a / (Math.PI / 8)) % 16) + 16) % 16, s = natureSprite('hdcarroca', (P.n ? 1 : 0) + 10 * d16 + (P.s || 0) * 1e5); if (!s) return; const p = iso(c.x, c.y), hd = (e.rx ?? e.x) + (e.ry ?? e.y), cd = c.x + c.y; items.push({ d: c.m && cd - hd < 1.2 ? Math.min(cd, hd - 0.06) : cd, k: 0, o: O.HDPROTO, x: Math.round(c.x), y: Math.round(c.y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'herdade6.carroca', function (next, items, ox, oy) { next(items, ox, oy); try { hd6CartItems(items, ox, oy); } catch (e) { } }, 35870);
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade6.progEvent', function (next, m, now) { if (m.t === 'hdpuxa') { G.hdPuxa = m.id ? { id: m.id, n: m.n, s: m.s || 0 } : null; G.hdCarga = { c: m.c || {}, ci: m.ci ?? -1, cav: m.cav || [] }; if (document.getElementById('hd6c')) hd6CargaPainel(); return true; } return next(m, now); }, 35870);
/* modelo: carroça de duas rodas, vazia ou com sacos e caixas (v = carga + 10 × direção) */
function mHd6Carroca(v) { const slots = Math.floor(v / 1e5); v = v % 1e5; const g = grp(), M = HD3.M(), cheia = v % 10, boleia = v >= 2000; v = v % 1000; const c = grp(); hdBox(c, M.wood, 0.9, 0.08, 0.6, 0, 0.42, 0); for (const z of [-0.3, 0.3]) hdBox(c, M.old, 0.9, 0.22, 0.04, 0, 0.55, z); hdBox(c, M.old, 0.04, 0.22, 0.6, -0.45, 0.55, 0);
  for (const z of [-0.36, 0.36]) { const w = mk(new THREE.TorusGeometry(0.26, 0.04, 6, 14), M.dwood); w.position.set(-0.05, 0.28, z); c.add(w); for (let k = 0; k < 4; k++) hdBox(c, M.dwood, 0.03, 0.5, 0.03, -0.05, 0.28, z, 0, 0, k * Math.PI / 4); }
  if (boleia) { const Q = HD6C.boleia; for (const z of [-Q.vz, Q.vz]) { hdBox(c, M.dwood, Q.vx1 - 0.3, 0.045, 0.045, (Q.vx1 + 0.3) / 2, Q.vy, z); hdBox(c, M.dwood, 0.05, Q.vy - 0.4, 0.04, 0.36, (Q.vy + 0.4) / 2, z); }   /* varais retos e nivelados, na altura das alças da sela de tiro */
    hdBox(c, M.dwood, 0.06, 0.04, Q.vz * 2 + 0.06, 0.42, 0.47, 0); hdBox(c, M.wood, 0.16, 0.05, 0.62, 0.26, Q.banco, 0); hdBox(c, M.wood, 0.03, 0.14, 0.62, 0.18, Q.banco + 0.09, 0); for (const z of [-0.26, 0.26]) hdBox(c, M.dwood, 0.04, Q.banco - 0.44, 0.04, 0.26, (Q.banco + 0.44) / 2, z); }   /* travessa, banco do cocheiro com encosto */
  else for (const z of [-0.22, 0.22]) hdBox(c, M.dwood, 0.9, 0.05, 0.05, 0.75, 0.42, z, 0, 0, -0.15);
  if (slots) hd6Carga(c, slots); else if (cheia) { hdBall(c, smat('cloth', '#c8b48a'), 0.16, -0.2, 0.62, -0.12, 1, 1.1, 1); hdBall(c, smat('cloth', '#efe8d8'), 0.15, 0.05, 0.6, 0.14, 1, 1.15, 1); hdBox(c, M.wood, 0.25, 0.22, 0.25, 0.25, 0.6, -0.1); hdCyl(c, M.wood, 0.12, 0.12, 0.28, -0.3, 0.62, 0.16, 10); }
  c.rotation.y = -Math.floor(v / 10) * Math.PI / 8; c.scale.setScalar(HD6C.escala); g.add(c); return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { hdcarroca: [mHd6Carroca, 1.0] });
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.po_tomas) NPC_DIALOG.po_tomas.opts.unshift(['⛵ Voltar de barco à Herdade da Baía', { a: 'hdvolta' }]);
/* painel em abas (aprovado 03/12): Casa, Lavoura, Animais, Máquinas, Escoamento */
const HD6_ABAS = [['casa', '🏡 Casa'], ['lav', '🌱 Lavoura'], ['ani', '🐔 Animais'], ['maq', '⚙️ Máquinas'], ['esc', '🐴 Escoamento']];
function hd6Aba(t) { t = t || ''; if (/^Lavoura|^Construir/.test(t)) return 'lav'; if (/^Animais/.test(t)) return 'ani'; if (/^Máquinas/.test(t)) return 'maq'; if (/^Escoamento/.test(t)) return 'esc'; if (/^Baú da casa|^Sócios|^Vender/.test(t)) return 'casa'; return null; }
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function') Nae.gancho('hdPainel', 'herdade6.abas', function (next, m) { next(m); const d = document.getElementById('hdp'); if (!d || !m.lav) return;
  const kids = [...d.children], head = kids.findIndex(e => e.classList.contains('gp-note')); let cur = null; const sec = {};
  kids.forEach((e, i) => { if (i <= head || e.classList.contains('gp-head')) return; const hd = e.classList.contains('est-cost') ? e : (e.firstElementChild && e.firstElementChild.classList.contains('est-cost') ? e.firstElementChild : null); const a = hd ? hd6Aba(hd.textContent.trim()) : null; if (a) cur = a; if (!cur) return; e.dataset.aba = cur; (sec[cur] = sec[cur] || []).push(e); });
  const abas = HD6_ABAS.filter(([k]) => sec[k]); if (abas.length < 2) return; G.hdAba = sec[G.hdAba] ? G.hdAba : abas[0][0];
  const bar = document.createElement('div'); bar.className = 'gp-note'; bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'; bar.innerHTML = abas.map(([k, n]) => '<button class="gp-btn sm' + (k === G.hdAba ? ' on' : '') + '" data-aba="' + k + '">' + n + '</button>').join('');
  d.insertBefore(bar, kids[head + 1] || null); const mostra = () => { for (const [k, L] of Object.entries(sec)) for (const e of L) e.style.display = k === G.hdAba ? '' : 'none'; bar.querySelectorAll('[data-aba]').forEach(b => b.classList.toggle('on', b.dataset.aba === G.hdAba)); };
  bar.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { G.hdAba = b.dataset.aba; mostra(); }); mostra(); }, 400);
/* calibragem (03/12, retrato-herdade): os produtos da herdade valiam pouco (45 de lucro por dia, 16,6 dias para se pagar) */
if (typeof LOOT !== 'undefined') { const P = { ovo: 4, cenoura: 4, cevada: 5, batata: 4, repolho: 7, uva: 6, leite: 8, mel: 14, cera: 9, la: 12, pena: 2, cana: 7, farinha: 7, grao: 4, tabua: 5, palha: 2 }; for (const [k, v] of Object.entries(P)) if (LOOT[k]) LOOT[k].price = v; }

// ============================================================
//  CARGA À MOSTRA (lista 19, 04/12): a carroça mostra o que leva — 12 lugares (3 × 2, em duas camadas) que enchem conforme a
//  carga, cada um com o tipo do que ocupa: toras, pedras/minério, sacos, barris e caixas. F perto da carroça (parada, ou a
//  sua, a pé) abre uma janela para pôr e tirar item por item da mochila — qualquer recurso, não só o que se vende.
// ============================================================
const HD6K = { tipo: k => /^(log|hardwood|tabua|lenha|firewood|plank|madeira)/.test(k) ? 1 : /^(ore|stone|coal|pedra|minerio|iron|gold_ore|tijolo|brick|clay)/.test(k) ? 2 : /^(wheat|grao|farinha|flour|cevada|flaxraw|la|sal|batata|sem_|feno|palha|tecido|pano|linho)/.test(k) ? 3 : /^(vinho|rum|ale|mel|leite|oleo|cerveja|hidromel|agua|water|azeite)/.test(k) ? 4 : 5,
  pode: k => !!(typeof LOOT !== 'undefined' && LOOT[k]) && !/^(pl_|hd_|wp_|tv_)/.test(k) && !['vara', 'regador', 'enxada', 'sickle', 'axe', 'pickaxe', 'escova', 'tonico_cav'].includes(k) };
/* lugares ocupados: proporcional à carga (40 itens = 12 lugares), divididos pelos tipos (maior resto primeiro); número em base 6 */
function hd6Slots(C) { const tot = hd6Tot(C || {}); if (!tot) return 0; const N = Math.min(12, Math.max(1, Math.ceil(tot / HD6.carroca * 12))), por = {}; for (const [k, q] of Object.entries(C)) { const t = HD6K.tipo(k); por[t] = (por[t] || 0) + q; }
  const ts = Object.keys(por).map(Number), base = ts.map(t => ({ t, f: por[t] / tot * N })); const out = base.map(b => ({ t: b.t, n: Math.floor(b.f), r: b.f - Math.floor(b.f) })); let usados = out.reduce((s, o) => s + o.n, 0);
  for (const o of out.slice().sort((a, b) => b.r - a.r)) { if (usados >= N) break; o.n++; usados++; }
  const ordem = [4, 3, 1, 2, 5], L = []; for (const t of ordem) { const o = out.find(q => q.t === t); if (o) for (let i = 0; i < o.n; i++) L.push(t); } let v = 0; for (let i = L.length - 1; i >= 0; i--) v = v * 6 + L[i]; return v; }
function hd6PoeTira(p, m, H, E) { const cr = hd6Carroca(H); if (!cr) return true; if (E.puxa && E.puxa !== estOwner(p)) { tell(p, 'A carroça está com outra pessoa.'); return true; }
  const perto = E.puxa ? true : dist(p.x, p.y, (cr.i % MAP_W) + 0.5, Math.floor(cr.i / MAP_W) + 0.5) <= 2.6; if (!perto) { tell(p, 'Chegue perto da carroça.'); return true; } if (E.puxa && p.cav) { tell(p, 'Desça para mexer na carga.'); return true; }
  const k = String(m.k || ''), q = Math.max(1, Math.min(999, m.q | 0 || 1));
  if (m.a === 'espoe') { if (!HD6K.pode(k) || !(p.inv[k] > 0)) return true; const t = Math.min(q, p.inv[k], HD6.carroca - hd6Tot(E.carga)); if (t <= 0) { tell(p, 'A carroça está cheia (' + HD6.carroca + ').'); return true; } p.inv[k] -= t; if (!p.inv[k]) delete p.inv[k]; E.carga[k] = (E.carga[k] || 0) + t; }
  else { if (!(E.carga[k] > 0)) return true; const t = Math.min(q, E.carga[k]); if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return true; } E.carga[k] -= t; if (!E.carga[k]) delete E.carga[k]; p.inv[k] = (p.inv[k] || 0) + t; }
  sendStat(p); if (!E.puxa) hdApply(); hdSalva(); hd6Sync(); return true; }
/* cliente: janela da carga */
function hd6PertoCarroca() { const P = G.hdPuxa, me = G.me; if (!me || (me.fl || 0)) return false; if (P && P.id === G.myId) return !(G.cav && G.cav.id); const ci = G.hdCarga ? G.hdCarga.ci : -1; if (!(ci >= 0)) return false; return Math.hypot(me.x - ((ci % MAP_W) + 0.5), me.y - (Math.floor(ci / MAP_W) + 0.5)) <= 2.4; }
function hd6CargaPainel() { let d = document.getElementById('hd6c'); if (!d) { d = document.createElement('div'); d.id = 'hd6c'; d.className = 'gpanel'; document.body.appendChild(d); d.onclick = ev => { const b = ev.target.closest('[data-c]'); if (b) Net.send({ t: 'hd', a: b.dataset.c, k: b.dataset.k, q: +b.dataset.q }); if (ev.target.closest('.gp-x')) d.remove(); }; }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = k => (LOOT[k] && LOOT[k].name) || k, C = (G.hdCarga && G.hdCarga.c) || {}, tot = Object.values(C).reduce((s, x) => s + x, 0);
  const inv = Object.entries((G.me && G.me.inv) || {}).filter(([k, q]) => q > 0 && HD6K.pode(k));
  d.innerHTML = '<div class="gp-head"><span>🛒 Carroça · ' + tot + '/' + HD6.carroca + '</span><button class="gp-x">✕</button></div><div class="gp-sub">Na carroça</div><div class="gp-note">' + (Object.keys(C).length ? Object.entries(C).map(([k, q]) => esc(nm(k)) + ' × ' + q + ' <button class="gp-btn sm" data-c="estira" data-k="' + esc(k) + '" data-q="1">tirar 1</button> <button class="gp-btn sm" data-c="estira" data-k="' + esc(k) + '" data-q="999">tudo</button>').join('<br>') : 'vazia') + '</div>' +
    '<div class="gp-sub">Na mochila</div><div class="gp-note">' + (inv.length ? inv.map(([k, q]) => esc(nm(k)) + ' × ' + q + ' <button class="gp-btn sm" data-c="espoe" data-k="' + esc(k) + '" data-q="1">pôr 1</button> <button class="gp-btn sm" data-c="espoe" data-k="' + esc(k) + '" data-q="999">tudo</button>').join('<br>') : 'nada que caiba na carroça') + '</div>'; }
if (typeof Nae !== 'undefined' && typeof hdF === 'function') Nae.gancho('hdF', 'herdade6.carga', function (next) { try { if (hd6PertoCarroca() && !document.getElementById('hd6c')) { hd6CargaPainel(); return true; } } catch (e) { } return next(); }, 150);
/* desenho da carga: cada lugar com o seu tipo */
function hd6Carga(c, slots) { if (!slots) return; const M = HD3.M(), pos = []; for (const y of [0.52, 0.7]) for (const z of [-0.14, 0.14]) for (const x of [-0.28, 0, 0.28]) pos.push([x, y, z]);
  let v = slots; for (let i = 0; i < 12 && v > 0; i++) { const t = v % 6; v = Math.floor(v / 6); if (!t) continue; const [x, y, z] = pos[i];
    if (t === 1) { for (const dz of [-0.06, 0.06]) hdCyl(c, M.dwood, 0.055, 0.055, 0.26, x, y, z + dz, 8, 0, Math.PI / 2); }
    else if (t === 2) { const o = hdBall(c, M.stone, 0.085, x, y, z, 1.1, 0.8, 1); o.rotation.y = i; hdBall(c, M.stone, 0.06, x + 0.06, y + 0.04, z - 0.04, 1, 0.8, 1); }
    else if (t === 3) hdBall(c, smat('cloth', i % 2 ? '#c8b48a' : '#e6dcc4'), 0.1, x, y + 0.02, z, 1.1, 1.05, 0.95);
    else if (t === 4) { hdCyl(c, M.wood, 0.075, 0.075, 0.17, x, y + 0.01, z, 10); hdCyl(c, M.dwood, 0.078, 0.078, 0.02, x, y + 0.05, z, 10); hdCyl(c, M.dwood, 0.078, 0.078, 0.02, x, y - 0.03, z, 10); }
    else hdBox(c, M.wood, 0.2, 0.15, 0.2, x, y, z); } }
