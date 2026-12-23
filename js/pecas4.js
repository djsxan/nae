// ============================================================
//  INVENTÁRIO, ETAPA 4 (v1.259): ATRIBUTOS E ECONOMIA DAS PEÇAS
//  · Só as peças protegem (a proteção fixa da vocação saiu): cada peça reduz o dano na parte que cobre — cabeça, tronco
//    (e braços), pernas, pés e mãos. Pano 10%, couro 20%, malha 30%, ferro 45%, aço 55%. O manto cobre também as pernas.
//  · Mãos e pés são membros de verdade: têm ferimento próprio, sangram e curam como os outros; mão ferida pesa no golpe
//    como o braço, pé ferido faz mancar como a perna.
//  · Desgaste: só as armaduras gastam (1 ponto por golpe na parte coberta, de 100). Abaixo de 25 protege a metade; em 0
//    não protege. Conserta-se na Forja (malha, ferro, aço) e na Alfaiataria (pano, couro), por um quarto do preço.
//  · Placas de ferro e aço cansam quem não é Cavaleiro: 6% menos recuperação de fôlego por peça.
//  · Fabricação: Artesão faz pano e couro (na Alfaiataria); Ferreiro faz malha, ferro e aço (na Forja). O aço só se
//    fabrica. Com dois níveis acima do pedido a peça sai bem-feita (150 de durabilidade).
//  · Joias: 4 amuletos e 4 anéis com bônus pequenos (vida, fôlego, mana, crítico, proteção, achado raro).
//  · Casas nobres: quem jurou lealdade e tem favor 50 ou mais ganha a sobreveste da casa, com as cores dela.
// ============================================================
const PC4 = { durMax: 100, bemFeita: 150, conserto: 0.25, cansa: 0.06, favor: 50, perto: 7,
  parte: { head: 'cabeca', torso: 'tronco', armA: 'tronco', armB: 'tronco', handA: 'maos', handB: 'maos', legL: 'pernas', legR: 'pernas', footL: 'pes', footR: 'pes' },
  /* receita por material para a peça pequena (tronco e pernas: o dobro): [itens, ofício, nível, onde] */
  rec: { pano: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], couro: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], malha: [{ ore: 4, log: 1 }, 'ferreiro', 2, 'smith'], ferro: [{ ore: 6, log: 1 }, 'ferreiro', 3, 'smith'], aco: [{ ore: 9, gem: 1 }, 'ferreiro', 5, 'smith'] },
  onde: { st_tailor: 'na Alfaiataria', smith: 'na Forja' },
  joias: { amulet_luck: { crit: 0.05 }, am_vida: { vida: 0.05 }, am_folego: { folego: 0.06 }, am_mana: { mana: 0.08 }, goldring: { vida: 0.02 }, an_vigor: { folego: 0.04 }, an_guarda: { prot: 0.03 }, an_trevo: { raro: 0.05 } } };
if (typeof LOOT !== 'undefined') { Object.assign(LOOT, {
    am_vida: { name: 'Amuleto do Urso', price: 160, icon: '🧿', color: '#b86a4a', kg: 0.1, amuleto: 1, desc: 'Amuleto: +5% de vida máxima enquanto estiver no espaço do amuleto.' },
    am_folego: { name: 'Amuleto do Cervo', price: 160, icon: '🧿', color: '#7ab86a', kg: 0.1, amuleto: 1, desc: 'Amuleto: +6% de fôlego máximo enquanto estiver no espaço do amuleto.' },
    am_mana: { name: 'Amuleto da Coruja', price: 180, icon: '🧿', color: '#8a7ad8', kg: 0.1, amuleto: 1, desc: 'Amuleto: +8% de mana máxima enquanto estiver no espaço do amuleto.' },
    an_vigor: { name: 'Anel de Cobre', price: 110, icon: '💍', color: '#c8824a', kg: 0.05, anel: 1, desc: 'Anel: +4% de fôlego máximo enquanto estiver num dos dedos.' },
    an_guarda: { name: 'Anel de Ferro', price: 150, icon: '💍', color: '#9aa0a8', kg: 0.05, anel: 1, desc: 'Anel: 3% menos dano em qualquer parte do corpo enquanto estiver num dos dedos.' },
    an_trevo: { name: 'Anel do Trevo', price: 170, icon: '💍', color: '#5ab86a', kg: 0.05, anel: 1, desc: 'Anel: 5% mais chance de achado raro na coleta enquanto estiver num dos dedos.' } });
  if (LOOT.amulet_luck) LOOT.amulet_luck.desc = 'Amuleto: +5% de chance de acerto crítico enquanto estiver no espaço do amuleto (TAB → Inventário).';
  if (LOOT.goldring) { LOOT.goldring.anel = 1; LOOT.goldring.desc = (LOOT.goldring.desc || '') + ' No dedo: +2% de vida máxima.'; } }
/* sobrevestes das casas: cota de malha com as cores da casa (entram no fim da lista do tronco: o código das outras não muda) */
if (typeof HOUSES !== 'undefined' && typeof PCA !== 'undefined') for (const h of HOUSES) { const k = 'pc_casa_' + h.id; PCA.p[k] = ['tronco', 'malha', 'Sobreveste da ' + h.n, '🦺']; PCA.porEsp.tronco.push(k); PCA.casa = PCA.casa || {}; PCA.casa[k] = h;
  if (typeof LOOT !== 'undefined') LOOT[k] = { name: 'Sobreveste da ' + h.n, price: 180, icon: '🦺', color: h.c2, kg: 4, peca: 'tronco', desc: 'Cota de malha com a sobreveste nas cores da ' + h.n + ': presente a quem jurou lealdade. Protege como malha.' }; }

if (typeof LOOT !== 'undefined' && typeof PCA !== 'undefined') for (const k of Object.keys(PCA.p)) if (LOOT[k] && !/menos dano/.test(LOOT[k].desc)) LOOT[k].desc += ' ' + Math.round(PCA.mat[PCA.p[k][1]].prot * 100) + '% menos dano na parte que cobre; gasta com os golpes e se conserta.';
/* ---------- contas ---------- */
function pc4Dur(p, k) { const d = p && p.eq && p.eq.d && p.eq.d[k]; return d == null ? PC4.durMax : d; }
function pc4Peca(p, part) { const E = p && p.eq; if (!E || !E.v) return null; let s = PC4.parte[part] || 'tronco'; if ((s === 'pernas') && !E.pernas && E.tronco === 'pc_manto') s = 'tronco'; const k = E[s]; return k && PCA.p[k] ? k : null; }
function pc4Joia(p, tipo) { const E = p && p.eq; if (!E || !E.v) return tipo === 'crit' && p && p.inv && p.inv.amulet_luck && !(p.eq && p.eq.v) ? 0.05 : 0; let n = 0; for (const s of ['amuleto', 'anel1', 'anel2']) { const J = E[s] && PC4.joias[E[s]]; if (J && J[tipo] && (p.inv || {})[E[s]] > 0) n += J[tipo]; } return n; }
/* proteção da parte atingida: a peça que cobre, pelo material e pelo estado; de roupa casual, quem tem vocação fica sem */
function pcaProt(p, part) { if (!p) return 0; const anel = pc4Joia(p, 'prot'); if (p.outfit === 'cas' && p.voc !== 0) return anel; const k = pc4Peca(p, part); if (!k) return anel; const d = pc4Dur(p, k), base = PCA.mat[PCA.p[k][1]].prot; return Math.min(0.8, (d <= 0 ? 0 : d < 25 ? base / 2 : base) + anel); }
function pc4Placas(p) { const E = p && p.eq; if (!E || !E.v || (p.cls === 'knight' && p.voc !== 0) || (p.outfit === 'cas' && p.voc !== 0)) return 0; let n = 0; for (const s of PCA.esp) { const k = E[s], m = k && PCA.p[k] && PCA.p[k][1]; if (m === 'ferro' || m === 'aco') n++; } return n; }
function pc4Gasta(p, part) { const k = pc4Peca(p, part); if (!k || (p.outfit === 'cas' && p.voc !== 0)) return; const E = p.eq; E.d = E.d || {}; const d0 = pc4Dur(p, k); if (d0 <= 0) return; const d = d0 - 1; E.d[k] = d;
  if (d === 24) tell(p, '🛠 ' + LOOT[k].name + ' está muito gasta: protege a metade. Conserte ' + PC4.onde[PC4.rec[PCA.p[k][1]][3]] + '.'); else if (d === 0) tell(p, '🛠 ' + LOOT[k].name + ' quebrou: não protege mais até ser consertada ' + PC4.onde[PC4.rec[PCA.p[k][1]][3]] + '.'); if (d === 24 || d === 0 || d % 10 === 0) ivManda(p); }
function pc4Receita(k) { const v = PCA.p[k]; if (!v || PCA.casa && PCA.casa[k] || typeof LOOT !== 'undefined' && LOOT[k] && LOOT[k].premio) return null; const [itens, prof, nv, onde] = PC4.rec[v[1]], x = pcaDobro(v[0]), need = {}; for (const q in itens) need[q] = itens[q] * x; return { need, prof, nv, onde }; }
function pc4Perto(p, kind) { for (const n of Object.values(S.npcs || {})) if (n.kind === kind && !n.dead && dist(p.x, p.y, n.x, n.y) <= PC4.perto) return n; return null; }
function pc4Msg(p, m) { const a = m.a, k = String(m.k || ''); if (a !== 'conserta' && a !== 'fabrica') return false; const v = PCA.p[k]; if (!v) return true; const onde = PC4.rec[v[1]][3];
  if (!pc4Perto(p, onde)) { tell(p, (a === 'conserta' ? 'O conserto' : 'A oficina') + ' de ' + PCA.mat[v[1]].n + ' é ' + PC4.onde[onde] + '.'); return true; }
  if (a === 'conserta') { if (!((p.inv || {})[k] > 0)) return true; const d = pc4Dur(p, k); if (d >= PC4.durMax) { tell(p, LOOT[k].name + ' está inteira.'); return true; } const custo = Math.max(1, Math.round(LOOT[k].price * PC4.conserto * (1 - Math.max(0, d) / PC4.durMax)));
    if ((p.gold || 0) < custo) { tell(p, 'Consertar ' + LOOT[k].name + ' custa ' + custo + ' de ouro.'); return true; } p.gold -= custo; ivRec(p); p.eq.d = p.eq.d || {}; delete p.eq.d[k]; sendStat(p); ivManda(p); tell(p, '🛠 ' + LOOT[k].name + ' consertada por ' + custo + ' de ouro.'); return true; }
  const R = pc4Receita(k); if (!R) { tell(p, 'Essa peça não se fabrica.'); return true; } const lv = profLv((p.prof || {})[R.prof]); if (lv < R.nv) { tell(p, 'Precisa de ' + PROFS[R.prof] + ' nível ' + R.nv + ' (você: ' + lv + ').'); return true; }
  const falta = Object.entries(R.need).filter(([q, n]) => ((p.inv || {})[q] || 0) < n).map(([q, n]) => (n - ((p.inv || {})[q] || 0)) + ' ' + LOOT[q].name.toLowerCase()); if (falta.length) { tell(p, 'Para fazer ' + LOOT[k].name.toLowerCase() + ' falta: ' + falta.join(', ') + '.'); return true; }
  for (const [q, n] of Object.entries(R.need)) { p.inv[q] -= n; if (!p.inv[q]) delete p.inv[q]; } if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { for (const [q, n] of Object.entries(R.need)) p.inv[q] = (p.inv[q] || 0) + n; tell(p, 'Sua mochila está cheia.'); return true; }
  p.inv[k] = (p.inv[k] || 0) + 1; const boa = lv >= R.nv + 2; ivRec(p); p.eq.d = p.eq.d || {}; if (boa && p.inv[k] === 1) p.eq.d[k] = PC4.bemFeita; if (typeof profGain === 'function') profGain(p, R.prof, 10 + R.nv * 6); sendStat(p); ivManda(p);
  tell(p, '🔨 Você fez: ' + LOOT[k].name + (boa ? ' (bem-feita: aguenta mais golpes)' : '') + '. Vista em TAB → Inventário.'); return true; }
/* presente da casa a quem jurou lealdade e tem favor alto */
function pc4Presente(p) { try { if (typeof hRec !== 'function' || !p) return false; const H = hRec(), k = estOwner(p), id = H.vow[k]; if (!id) return false; const fav = (H.favor[k] || {})[id] || 0; if (fav < PC4.favor) return false; p.feats = p.feats || {}; const ja = p.feats.pcg || ''; if (ja.split(',').includes(id)) return false;
    const item = 'pc_casa_' + id; if (!LOOT[item]) return false; if (!p.inv[item] && Object.keys(p.inv).length >= invCapOf(p)) return false; p.feats.pcg = ja ? ja + ',' + id : id; p.inv[item] = (p.inv[item] || 0) + 1; sendStat(p); ivManda(p); const h = HOUSES.find(q => q.id === id);
    tell(p, '⚜ ' + (h ? h.lord : 'O lorde') + ' manda um presente pela sua lealdade: ' + LOOT[item].name + '. Vista em TAB → Inventário.'); return true; } catch (e) { return false; } }

if (typeof Nae !== 'undefined') {
  if (typeof S !== 'undefined') {
    if (typeof ivMsg === 'function') Nae.gancho('ivMsg', 'pecas4.oficina', function (next, p, m) { try { if (m && pc4Msg(p, m)) return; } catch (e) { console.warn('oficina', e); return; } return next(p, m); }, 510);
    /* o registro guarda a durabilidade só do que o herói ainda tem */
    if (typeof ivRec === 'function') Nae.gancho('ivRec', 'pecas4.dur', function (next, p) { const E = next(p); try { if (E.d && typeof E.d === 'object') { for (const k of Object.keys(E.d)) if (!PCA.p[k] || !((p.inv || {})[k] > 0) || !isFinite(E.d[k])) delete E.d[k]; else E.d[k] = Math.max(0, Math.min(PC4.bemFeita, Math.round(E.d[k]))); } else delete E.d; } catch (e) { } return E; }, 510);
    if (typeof woundPart === 'function') Nae.gancho('woundPart', 'pecas4.gasta', function (next, p, part, dmg) { const r = next(p, part, dmg); try { if (dmg >= 3 && p && p.eq && p.eq.v) pc4Gasta(p, part); } catch (e) { } return r; }, 510);
    if (typeof survFactor === 'function') Nae.gancho('survFactor', 'pecas4.placas', function (next, p) { const f = next(p); try { const n = pc4Placas(p); return n ? f * Math.max(0.5, 1 - PC4.cansa * n) : f; } catch (e) { return f; } }, 510);
    /* mãos e pés: parte dos golpes no braço pega a mão; parte dos golpes na perna pega o pé */
    if (typeof pickPart === 'function') Nae.gancho('pickPart', 'pecas4.maosPes', function (next, m) { const part = next(m); const r = Math.random(); if ((part === 'armA' || part === 'armB') && r < 0.25) return part === 'armA' ? 'handA' : 'handB'; if ((part === 'legL' || part === 'legR') && r < 0.2) return part === 'legL' ? 'footL' : 'footR'; return part; }, 510);
    if (typeof hFavor === 'function') Nae.gancho('hFavor', 'pecas4.presente', function (next, p, id, n, why) { const r = next(p, id, n, why); try { pc4Presente(p); } catch (e) { } return r; }, 510);
    if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'pecas4.entra', function (next, from, m) { const r = next(from, m); try { if (m && m.t === 'hello') setTimeout(() => { try { const q = S.players[from]; if (q) { if (m.eq && m.eq.d && typeof m.eq.d === 'object' && q.eq && q.eq.v && !q.eq.d) { q.eq.d = {}; for (const k of Object.keys(m.eq.d).slice(0, 40)) q.eq.d[k] = +m.eq.d[k]; ivRec(q); } pc4Presente(q); q.maxHp = maxHpOf(q); ivManda(q); } } catch (e) { } }, 1700); } catch (e) { } return r; }, 495);
    /* vestiu ou tirou uma joia: a vida e a mana máximas acompanham */
    if (typeof ivManda === 'function') Nae.gancho('ivManda', 'pecas4.joias', function (next, p) { try { const hp = maxHpOf(p), mp = maxMpOf(p); if (hp !== p.maxHp || mp !== p.maxMp) { p.maxHp = hp; p.maxMp = mp; p.hp = Math.min(p.hp, hp); p.mp = Math.min(p.mp || 0, mp); sendStat(p); } } catch (e) { } return next(p); }, 505);
    /* lojas: amuletos na Lua Prateada, anéis no Empório */
    if (typeof TRADE !== 'undefined') { if (TRADE.st_witch && TRADE.st_witch.sell) Object.assign(TRADE.st_witch.sell, { am_vida: 1, am_folego: 1, am_mana: 1 }); if (TRADE.merchant && TRADE.merchant.sell) Object.assign(TRADE.merchant.sell, { an_vigor: 1, an_guarda: 1, an_trevo: 1 }); } }
  /* cliente: a tela mostra o estado da peça, o conserto e o que dá para fabricar */
  if (typeof G !== 'undefined') {
    if (typeof invqEstado === 'function') Nae.gancho('invqEstado', 'pecas4.tela', function (next, me) { const E = next(me); try { const Q = typeof ivEu === 'function' ? ivEu() : null; if (Q) { for (const e of PCA.esp) { const k = Q[e]; if (!k || !PCA.p[k] || !E[e]) continue; const d = Q.d && Q.d[k] != null ? Q.d[k] : PC4.durMax, m = PCA.mat[PCA.p[k][1]]; E[e].t += d <= 0 ? ' (quebrada)' : d < 25 ? ' (muito gasta)' : d < PC4.durMax ? ' (' + d + '%)' : d > PC4.durMax ? ' (bem-feita)' : ''; E[e].dica = 'De ' + m.n + ': ' + Math.round((d <= 0 ? 0 : d < 25 ? (PCA.prot && PCA.prot[k] != null ? PCA.prot[k] : m.prot) / 2 : (PCA.prot && PCA.prot[k] != null ? PCA.prot[k] : m.prot)) * 100) + '% menos dano nesta parte. Estado: ' + Math.max(0, d) + ' de ' + PC4.durMax + '. ' + E[e].dica; }
        for (const s of ['amuleto', 'anel1', 'anel2']) { const J = Q[s] && PC4.joias[Q[s]]; if (J && E[s]) E[s].dica = LOOT[Q[s]].desc + ' Clique para trocar.'; } } } catch (e) { } return E; }, 520);
    if (typeof ivEscolher === 'function') Nae.gancho('ivEscolher', 'pecas4.oficina', function (next, s, i) { const r = next(s, i); try { if (!PCA.esp.includes(s)) return r; const box = document.getElementById('iq-escolha'), me = G.me, Q = ivEu() || {}; if (!box || !me) return r; const inv = me.inv || {}, tem = Q[s]; let h = '';
        if (tem && Q.d && Q.d[tem] != null && Q.d[tem] < PC4.durMax) h += ' <button class="iq-btn" data-pc4c="' + tem + '">consertar (' + Math.max(1, Math.round(LOOT[tem].price * PC4.conserto * (1 - Math.max(0, Q.d[tem]) / PC4.durMax))) + ' de ouro, ' + PC4.onde[PC4.rec[PCA.p[tem][1]][3]] + ')</button>';
        const faz = PCA.porEsp[s].map(k => [k, pc4Receita(k)]).filter(q => q[1]); h += '<div class="iq-mini" style="margin-top:3px">Fabricar: ' + faz.map(([k, R]) => { const lv = profLv((me.prof || {})[R.prof]), ok = lv >= R.nv && Object.entries(R.need).every(([q, n]) => (inv[q] || 0) >= n); return '<button class="iq-btn" data-pc4f="' + k + '"' + (ok ? '' : ' style="opacity:.5"') + ' title="' + PROFS[R.prof] + ' ' + R.nv + ' · ' + Object.entries(R.need).map(([q, n]) => n + ' ' + LOOT[q].name.toLowerCase()).join(', ') + ' · ' + PC4.onde[R.onde] + '">' + LOOT[k].name + '</button>'; }).join(' ') + '<br>Passe o mouse para ver o ofício e o material. Pano e couro: Artesão, na Alfaiataria. Malha, ferro e aço: Ferreiro, na Forja.</div>';
        box.insertAdjacentHTML('beforeend', h); box.querySelectorAll('[data-pc4c]').forEach(b => b.onclick = () => Net.send({ t: 'eq', a: 'conserta', k: b.dataset.pc4c })); box.querySelectorAll('[data-pc4f]').forEach(b => b.onclick = () => Net.send({ t: 'eq', a: 'fabrica', k: b.dataset.pc4f })); } catch (e) { } return r; }, 510);
    /* a sobreveste da casa: malha por baixo, pano da casa por cima */
    if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'pecas4.casa', function (next, L, code, ...resto) { const r = next(L, code, ...resto); try { const k = pcaDeCode(code).tronco, h = PCA.casa && PCA.casa[k]; if (h) { const T = typeof tone === 'function' ? tone : (x => x); Object.assign(L, { armor: 'plate', body: T(PCA.cor.malha), body2: T('#3e2c1c'), pattern: 'scales', accent: T(h.c1), trim: T(h.c2) }); } } catch (e) { } return r; }, 510); } }
