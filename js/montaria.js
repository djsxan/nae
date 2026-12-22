// ============================================================
//  MONTARIAS, ETAPA 8 — ENTREGA 1: BASE A CAVALO (v1.397.0, 21/12)
//  · Investida: no galope ou na disparada, o golpe de uma lança de uma mão causa +30% de dano e gasta do cavalo o
//    fôlego de 2 s da andadura (o dobro do que ele gasta num segundo). Depois, a investida só volta em 6 s. Vale para
//    todos, com qualquer lança de uma mão; não soma com a justa (na Liça a lança é outra).
//  · Bardas em 4 degraus e sela sem estribo: js/racas.js (regras) e js/cavalo3d.js (desenho).
//  · Arqueiro montado: puxa a corda e vira na sela para o lado do tiro; escudos grandes vão pendurados do lado do
//    cavalo (js/cavalo.js, cavRiderPose e cavSpriteMontado).
// ============================================================
const IVC = { dano: 1.3, cd: 6000, fol: 2, minN: 3 };
/* lança de uma mão: a lança comum e as lanças dos povos (base 'spear'), sem as de duas mãos */
function ivcLanca(k) { const W = typeof WEAPONS !== 'undefined' && WEAPONS[k]; return !!W && !W.two && (k === 'spear' || W.base === 'spear' || W.model === 'spear'); }

/* ================= SERVIDOR ================= */
function ivcPode(p) { if (!p || !p.cav || p.ju || !p.atk || typeof S === 'undefined' || !S.cvR) return false; const r = S.cvR[p.cav]; return !!(r && (r.n | 0) >= IVC.minN) && ivcLanca(wpnKey(p)); }
/* devolve o multiplicador da investida para este golpe (o mesmo golpe vale para todos os alvos que pegar) */
function ivcGolpe(p) { if (p._invAtk && p._invAtk === p.atk) return IVC.dano; if (!ivcPode(p)) return 1; const now = now_(); if (now < (p._invT || 0)) return 1;
  p._invT = now + IVC.cd; p._invAtk = p.atk; const r = S.cvR[p.cav], L = typeof cvRec === 'function' ? cvRec() : null, h = L && L.h[p.cav];
  if (h && typeof CAVJ !== 'undefined') { const d = Math.abs(CAVJ.fol.d[r.n | 0] || 0); h.fol = Math.max(0, (h.fol || 0) - d * IVC.fol); }
  try { Net.toOne(p.id, { t: 'ivc', ate: IVC.cd }); } catch (e) { } return IVC.dano; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof roll === 'function')
  Nae.gancho('roll', 'montaria.investida', function (next, p, mult, ...r) { try { if (p && p.atk && p.cav) mult *= ivcGolpe(p); } catch (e) { } return next(p, mult, ...r); }, 44112);

/* ================= CLIENTE ================= */
/* a investida treme a tela de leve e marca a barra; nada escrito em cima do herói */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof progEvent === 'function')
  Nae.gancho('progEvent', 'montaria.inv', function (next, m, now) { if (m && m.t === 'ivc') { G.invAte = performance.now() + (m.ate || IVC.cd); G.shake = Math.max(G.shake || 0, 4); return true; } return next(m, now); }, 44113);

/* Enciclopédia (historia.js carrega antes deste arquivo) */
if (typeof histPoe === 'function') {
  histPoe('sela_n', { epoca: 'Antiguidade', regiao: 'Grécia, Roma, Gália e Bretânia', frase: 'Gregos, romanos e celtas montavam sem estribo; ele chegou à Europa por volta do século VIII.' });
}

// ============================================================
//  ENTREGA 2: CAVALOS DA EUROPA E DA ÁFRICA (v1.398.0)
//  · Raças históricas sobre as 4 de hoje (cada uma herda da base e muda no máximo 15%): destreiro e frísio (de guerra:
//    sentem metade do peso da barda), andaluz e pônei celta (de sela), berbere (corredor). O Estábulo vende as quatro
//    europeias; o berbere vem com o Hano, nas visitas da África (o cavalo vai para o Estábulo da cidade).
//  · Bardas e mantas dos povos: itens. Compra-se na Forja (malha e placas da Europa), na Alfaiataria (mantas europeias) e
//    com o Hano (a acolchoada do Mali); no Estábulo, o item vai para o cavalo, que guarda as que recebeu.
// ============================================================
const CVR2 = {
  destreiro: { base: 'guerra', n: 'Destreiro', preco: 950, vidaK: 1.15, fol: 0.9, pels: ['preto', 'baio'], d: 'de guerra: 15% mais vida, 10% menos fôlego' },
  frisio: { base: 'guerra', n: 'Frísio', preco: 850, sustoK: 0.85, galopeK: 0.95, pels: ['preto'], d: 'de guerra: assusta 15% menos, galope 5% mais lento' },
  andaluz: { base: 'sela', n: 'Andaluz', preco: 600, vidaK: 0.95, giro: 1.15, pels: ['tordilho', 'palomino'], d: 'de sela: vira 15% mais rápido, 5% menos vida' },
  ponei: { base: 'sela', n: 'Pônei celta', preco: 350, fol: 1.15, galopeK: 0.9, pels: ['baio', 'alazao'], d: 'de sela: 15% mais fôlego, galope 10% mais lento' },
  berbere: { base: 'corredor', n: 'Berbere', preco: 650, vidaK: 0.9, folAreia: 1.1, loja: 'hano', pels: ['baio', 'alazao'], d: 'corredor: 10% mais fôlego na areia e no calor, 10% menos vida' } };
/* cada raça nova herda da base: vida, susto e galope multiplicam os da base */
if (typeof CVRACA !== 'undefined') for (const [k, R] of Object.entries(CVR2)) { const B = CVRACA[R.base], o = Object.assign({}, B, R); o.vida = +((B.vida || 1) * (R.vidaK || 1)).toFixed(4); if (R.sustoK) o.susto = (B.susto || 1) * R.sustoK; if (R.galopeK) o.galope = (B.galope || 1) * R.galopeK; CVRACA[k] = o; }
/* desenho: porte, crina e pelos (CAV.racas, ver buildHorse) */
if (typeof CAV !== 'undefined' && CAV.racas) Object.assign(CAV.racas, {
  destreiro: { n: 'Destreiro', esc: 0.98, perna: 1, larg: 1.16, osso: 1.2, cab: 1.04, pesc: 1.04, crina: 1.15, pena: 0.35, arco: 0.16, crinaT: 'tranca' },
  frisio: { n: 'Frísio', esc: 0.96, perna: 1, larg: 1.1, osso: 1.15, cab: 1.0, pesc: 1.1, crina: 1.4, pena: 1, arco: 0.22, crinaT: 'longa', longa: 1 },
  andaluz: { n: 'Andaluz', esc: 0.91, perna: 1, larg: 1.04, osso: 1, cab: 0.98, pesc: 1.06, crina: 1.3, pena: 0, arco: 0.24, crinaT: 'longa', longa: 1 },
  ponei: { n: 'Pônei celta', esc: 0.78, perna: 0.88, larg: 1.06, osso: 1.06, cab: 1.06, pesc: 0.94, crina: 0.9, pena: 0.2, crinaT: 'curta' },
  berbere: { n: 'Berbere', esc: 0.88, perna: 1.06, larg: 0.88, osso: 0.88, cab: 0.95, pesc: 1.05, crina: 0.8, pena: 0, crinaT: 'curta' } });
/* fôlego máximo da raça (cvFolMax): o berbere ganha 10% na areia */
function cvFolRaca(h) { const R = typeof CVRACA !== 'undefined' && CVRACA[cvRaca(h)]; if (!R) return 1; let k = R.fol || 1;
  if (R.folAreia && typeof S !== 'undefined' && S.cvR && typeof WORLD !== 'undefined') { const r = S.cvR[h.id], x = r ? r.x : h.x, y = r ? r.y : h.y, i = Math.round(y) * MAP_W + Math.round(x); if (WORLD.ground && typeof T !== 'undefined' && WORLD.ground[i] === T.SAND) k *= R.folAreia; } return k; }
/* curva do meu cavalo (cliente) */
function cavGiroRaca() { try { return (CVRACA[cavMinhaRaca().raca] || {}).giro || 1; } catch (e) { return 1; } }

/* bardas e mantas dos povos (itens) */
const CVBDP = {
  bd_normanda: { n: 'Barda normanda', g: 'malha', povo: 'normandos', cores: ['#7a1a18', '#d8b048'], tipo: 'losango', epoca: 'séculos XI e XII', regiao: 'Normandia e Inglaterra', frase: 'Os cavaleiros normandos cobriam o cavalo com malha, muitas vezes escondida sob um pano nas cores do senhor.' },
  bd_cruzada: { n: 'Barda cruzada', g: 'malha', povo: 'cruzados', cores: ['#ece6d6', '#a01818'], tipo: 'cruz', epoca: 'séculos XII e XIII', regiao: 'Terra Santa', frase: 'A malha do cavalo de guerra das cruzadas ia sob um caparazão claro, com a cruz.' },
  bd_polvora: { n: 'Barda de placas', g: 'placas', povo: 'polvora', cores: ['#26344e', '#d0a848'], tipo: 'quadro', epoca: 'século XV', regiao: 'Europa', frase: 'Peças de metal para a cabeça, o pescoço, o peito e a garupa do cavalo, feitas pelos mesmos armeiros das armaduras.' },
  bd_catafracto: { n: 'Barda de catafracto', g: 'placas', povo: 'bizancio', cores: ['#4e1442', '#d8b048'], tipo: 'escama', epoca: 'século X', regiao: 'Império Bizantino', frase: 'Os catafractos de Nicéforo Focas cobriam o cavalo de escamas e lâminas, da cabeça às patas.' },
  bd_mali: { n: 'Barda acolchoada do Mali', g: 'acolch', povo: 'mali', cores: ['#e2cc94', '#2a3a6a'], tipo: 'acolch', epoca: 'séculos XIII a XVI', regiao: 'Império do Mali', frase: 'A cavalaria do Mali protegia os cavalos com coberturas grossas de algodão acolchoado.' } };
const CVMTP = {
  mt_templaria: { n: 'Caparazão templário', preco: 80, povo: 'cruzados', cores: ['#f0ece0', '#a01818'], tipo: 'cruz', epoca: 'séculos XII e XIII', regiao: 'Terra Santa', frase: 'O pano branco com a cruz vermelha da Ordem do Templo.' },
  mt_hospitalaria: { n: 'Caparazão hospitalário', preco: 80, povo: 'cruzados', cores: ['#1c1a1a', '#f0ece0'], tipo: 'cruz', epoca: 'séculos XII e XIII', regiao: 'Terra Santa', frase: 'O pano negro com a cruz branca da Ordem do Hospital.' } };
if (typeof LOOT !== 'undefined') { for (const [k, B] of Object.entries(CVBDP)) { const D = CVBD[B.g]; LOOT[k] = { name: B.n, price: D.preco, icon: '🐴', color: B.cores[0], kg: B.g === 'placas' ? 30 : B.g === 'malha' ? 25 : 8, desc: 'Barda ' + (B.g === 'acolch' ? 'acolchoada' : 'de ' + D.n.toLowerCase()) + ' para o cavalo: ' + D.d + ' (o de guerra sente metade do peso). Não gasta. No Estábulo, vai para o cavalo que você escolher.' }; }
  for (const [k, M] of Object.entries(CVMTP)) LOOT[k] = { name: M.n, price: M.preco, icon: '🐴', color: M.cores[0], kg: 3, desc: 'Manta para o cavalo, só de enfeite; qualquer um usa. No Estábulo, vai para o cavalo que você escolher.' }; }
if (typeof ITEM_KG !== 'undefined') { for (const k in CVBDP) ITEM_KG[k] = LOOT[k].kg; for (const k in CVMTP) ITEM_KG[k] = 3; }
if (typeof histPoe === 'function') { for (const [k, B] of Object.entries(Object.assign({}, CVBDP, CVMTP))) histPoe(k, { povo: B.povo, epoca: B.epoca, regiao: B.regiao, frase: B.frase }); }
if (typeof povoLojas === 'function') povoLojas({ smith: { bd_normanda: 1, bd_cruzada: 1, bd_polvora: 1, bd_catafracto: 1 }, st_tailor: { mt_templaria: 2, mt_hospitalaria: 2 }, mar_merc: { bd_mali: 1 } });

/* ================= SERVIDOR: vestir as bardas e mantas dos povos ================= */
function cvPovoMsg(p, m) { const L = cvRec(), st = cvEstabulo(), h = L && L.h[m.id], k = m.k, B = CVBDP[k], M = CVMTP[k]; if (!h || h.dono !== estOwner(p) || (!B && !M)) return; if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Barda e manta se vestem no Estábulo.'); return; }
  const campo = B ? 'bdp' : 'mtp', tem = Object.assign({}, (h.tem || {})[campo]);
  if (!tem[k]) { if (!(p.inv[k] > 0)) { tell(p, 'Você não tem ' + (B || M).n.toLowerCase() + '.'); return; } p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; tem[k] = 1; h.tem = Object.assign({}, h.tem, { [campo]: tem }); tell(p, '🐴 ' + h.nome + ' agora guarda: ' + (B || M).n.toLowerCase() + '.'); }
  else if ((B ? h.barda : h.manta) === k) { if (B) h.barda = null; else h.manta = null; tell(p, '🐴 Você tirou ' + (B || M).n.toLowerCase() + ' de ' + h.nome + '.'); sendStat(p); estateSave(); cvPainel(p); return; }
  if (B) { h.barda = k; h.bdg = B.g; } else h.manta = k; sendStat(p); estateSave(); cvPainel(p); }
/* comprar um cavalo com o Hano: vai para o Estábulo da cidade */
const CVHANO = { norte: ['berbere'], sul: ['berbere'] };
function cvHanoVisita() { return typeof marVisita === 'function' && typeof MAR !== 'undefined' ? MAR.visitas[marVisita()].id : ''; }
function cvHano(p, raca) { const n = S.npcs && S.npcs.mar_merc, say = t => Net.toOne(p.id, { t: 'npc', n: 'mar_merc', text: t }); if (!n || dist(p.x, p.y, n.x, n.y) > 5) return; const v = cvHanoVisita(), lista = CVHANO[v] || [];
  if (!lista.includes(raca)) { say(lista.length ? 'Desta vez eu trouxe ' + lista.map(r => CVRACA[r].n.toLowerCase()).join(' e ') + '.' : 'Desta vez não trouxe cavalos: a viagem é longa demais para eles.'); return; }
  cvPatio(); const o = cvEstabulo, ot = Net.toOne; let ok = false; S._cvLoja = 'hano'; const L = cvRec(), s0 = L.seq; cvEstabulo = () => ({ x: p.x, y: p.y }); Net.toOne = function (id, msg) { if (msg && msg.t === 'cvpainel') return; return ot.call(this, id, msg); };
  try { cvMsg(p, { a: 'comprar', pel: CVRACA[raca].pels[0], raca }); ok = L.seq > s0; } finally { cvEstabulo = o; Net.toOne = ot; S._cvLoja = null; }
  if (ok) { const h = L.h['cv' + L.seq]; if (h && h.est === 'solto') { const pt = cvPatio(); h.est = 'estabulo'; h.x = pt.x; h.y = pt.y; if (S.cvR[h.id]) delete S.cvR[h.id]; } say('Um bom ' + CVRACA[raca].n.toLowerCase() + ', criado no deserto. Mandei levar ao Estábulo da cidade: lá ele espera por você.'); estateSave(); } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof cvMsg === 'function') Nae.gancho('cvMsg', 'montaria.povos', function (next, p, m) { if (m && (m.a === 'bdp' || m.a === 'mtp')) { try { cvPovoMsg(p, m); } catch (e) { console.warn('montaria', e); } return; } return next(p, m); }, 44114);
  if (typeof npcAction === 'function') Nae.gancho('npcAction', 'montaria.hano', function (next, p, m) { if (m && m.n === 'mar_merc' && m.a === 'cvhano') { try { cvHano(p, m.r || 'berbere'); } catch (e) { console.warn('hano', e); } return; } return next(p, m); }, 44115);
  /* painel do Estábulo: o que cada cavalo guarda e o que está na mochila */
  if (typeof cvPainel === 'function') Nae.gancho('cvPainel', 'montaria.painel', function (next, p) { const o = Net.toOne; Net.toOne = function (id, msg) { try { if (msg && msg.t === 'cvpainel') { const L = cvRec(); msg.povo = { inv: Object.keys(Object.assign({}, CVBDP, CVMTP)).filter(k => p.inv[k] > 0), nomes: Object.fromEntries(Object.entries(Object.assign({}, CVBDP, CVMTP)).map(([k, B]) => [k, B.n])) };
        for (const c of msg.h || []) { const h = L.h[c.id]; if (h) { c.bdp = Object.keys((h.tem || {}).bdp || {}); c.mtp = Object.keys((h.tem || {}).mtp || {}); c.bardaK = h.barda; c.mantaK = h.manta; } } if (msg.pel) msg.pel = Object.fromEntries(Object.entries(msg.pel).filter(([k]) => !CV_PEL_SO[k])); } } catch (e) { } return o.call(this, id, msg); }; try { return next(p); } finally { Net.toOne = o; } }, 44116); }

/* ================= CLIENTE ================= */
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.mar_merc) NPC_DIALOG.mar_merc.opts.splice(1, 0, ['🐴 Comprar um berbere (' + CVR2.berbere.preco + ')', { a: 'cvhano', r: 'berbere' }]);
function cavPainelPovo(m) { const d = document.getElementById('cvp'); if (!d || !m.povo || !m.h || !m.h.length) return; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), N = m.povo.nomes, box = document.createElement('div'); box.className = 'gp-note cvr-povo';
  let h = '<b>Bardas e mantas dos povos</b> <small>(compre na Forja, na Alfaiataria ou com o Hano; aqui elas vão para o cavalo)</small>';
  for (const c of m.h) { const meus = [...new Set([...(c.bdp || []), ...(c.mtp || []), ...m.povo.inv])]; if (!meus.length) continue; h += '<br>' + esc(c.nome) + ': ' + meus.map(k => { const veste = c.bardaK === k || c.mantaK === k, tem = (c.bdp || []).includes(k) || (c.mtp || []).includes(k); return '<button class="gp-btn sm' + (veste ? ' on" style="outline:2px solid #e8c45a;outline-offset:1px' : '') + '" data-pv="' + (CVBDP[k] ? 'bdp' : 'mtp') + '" data-k="' + k + '" data-id="' + c.id + '">' + (veste ? 'Tirar ' : tem ? 'Vestir ' : 'Pôr ') + esc(N[k].toLowerCase()) + '</button>'; }).join(' '); }
  box.innerHTML = h; d.appendChild(box); box.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => Net.send({ t: 'cv', a: b.dataset.pv, k: b.dataset.k, id: b.dataset.id })); }
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof cavPainel === 'function') Nae.gancho('cavPainel', 'montaria.painel', function (next, m) { const r = next(m); try { cavPainelPovo(m); } catch (e) { console.warn('painel povos', e); } return r; }, 44117);
/* Enciclopédia das raças (tools/wiki/extrai.js lê CVRH) */
const CVRH = {
  destreiro: { epoca: 'séculos XI a XV', regiao: 'Europa', frase: 'O cavalo de batalha do cavaleiro, levado pela mão direita do escudeiro até a luta.' },
  frisio: { epoca: 'séculos IX a XV', regiao: 'Frísia', frase: 'Cavalo negro e forte do norte da Europa, montado por cavaleiros pesados.' },
  andaluz: { epoca: 'da Antiguidade ao século XVI', regiao: 'Península Ibérica', frase: 'Cavalo ágil, de pescoço arqueado, levado depois às Américas pelos espanhóis.' },
  ponei: { epoca: 'Antiguidade', regiao: 'Gália e Bretânia', frase: 'Os celtas montavam cavalos pequenos e resistentes, e eram cavaleiros famosos.' },
  berbere: { epoca: 'da Antiguidade ao século XVI', regiao: 'norte da África', frase: 'O cavalo dos númidas, que montavam sem sela nem freio.' } };

// ============================================================
//  ENTREGA 3: CAVALOS DO ORIENTE E DAS PLANÍCIES (v1.399.0)
//  · Árabe e turcomeno (corredores), pônei mongol e cavalo japonês (de sela) com o Rustam, cada um na visita da sua
//    região; o cavalo das planícies (corredor) com o Hano, na visita das Américas: a raça é firme para atirar (a mira
//    não treme com ele andando, como no arco firme).
//  · Bardas e mantas do Oriente e dos Lakotas (itens, com o Rustam e o Hano). Fabricação das bardas dos povos: a
//    acolchoada e a de couro na Alfaiataria, a de malha e a de placas na Forja, com o dobro da receita da peça de
//    tronco do mesmo material (pecas4.js: PC4.rec × 4).
// ============================================================
Object.assign(CVR2, {
  arabe: { base: 'corredor', n: 'Árabe', preco: 750, dispK: 1.1, vidaK: 0.85, pels: ['tordilho', 'alazao'], loja: 'rustam', d: 'corredor: disparada 10% mais rápida, 15% menos vida' },
  turcomeno: { base: 'corredor', n: 'Turcomeno', preco: 700, fol: 1.15, sustoK: 1.1, pels: ['palomino'], loja: 'rustam', d: 'corredor: 15% mais fôlego, assusta 10% mais' },
  mongol: { base: 'sela', n: 'Pônei mongol', preco: 450, fol: 1.15, vidaK: 1.15, galopeK: 0.9, pels: ['baio', 'pampa'], loja: 'rustam', d: 'de sela: 15% mais fôlego e mais vida, galope 10% mais lento' },
  japones: { base: 'sela', n: 'Cavalo japonês', preco: 500, sustoK: 0.85, galopeK: 0.9, pels: ['preto', 'baio'], loja: 'rustam', d: 'de sela: assusta 15% menos, galope 10% mais lento' },
  planicies: { base: 'corredor', n: 'Cavalo das planícies', preco: 550, vidaK: 0.9, firme: 1, pels: ['pampa'], loja: 'hano', d: 'corredor: firme para atirar (a mira não treme com ele andando), 10% menos vida' } });
if (typeof CVRACA !== 'undefined') for (const k of ['arabe', 'turcomeno', 'mongol', 'japones', 'planicies']) { const R = CVR2[k], B = CVRACA[R.base], o = Object.assign({}, B, R); o.vida = +((B.vida || 1) * (R.vidaK || 1)).toFixed(4); if (R.sustoK) o.susto = (B.susto || 1) * R.sustoK; if (R.galopeK) o.galope = (B.galope || 1) * R.galopeK; if (R.dispK) o.disp = (B.disp || 1) * R.dispK; CVRACA[k] = o; }
if (typeof CAV !== 'undefined' && CAV.racas) Object.assign(CAV.racas, {
  arabe: { n: 'Árabe', esc: 0.86, perna: 1.08, larg: 0.84, osso: 0.82, cab: 0.86, pesc: 1.12, crina: 0.95, pena: 0, arco: 0.2, crinaT: 'media' },
  turcomeno: { n: 'Turcomeno', esc: 0.93, perna: 1.12, larg: 0.82, osso: 0.85, cab: 0.95, pesc: 1.14, crina: 0.7, pena: 0, crinaT: 'curta' },
  mongol: { n: 'Pônei mongol', esc: 0.78, perna: 0.86, larg: 1.12, osso: 1.1, cab: 1.1, pesc: 0.92, crina: 1.1, pena: 0.3, crinaT: 'tranca' },
  japones: { n: 'Cavalo japonês', esc: 0.82, perna: 0.92, larg: 1.06, osso: 1.06, cab: 1.04, pesc: 0.98, crina: 1, pena: 0.1, crinaT: 'media' },
  planicies: { n: 'Cavalo das planícies', esc: 0.86, perna: 1.02, larg: 0.92, osso: 0.92, cab: 0.97, pesc: 1.02, crina: 1, pena: 0, crinaT: 'media', pintura: 1 } });
Object.assign(CVRH, {
  arabe: { epoca: 'do século VII em diante', regiao: 'Arábia e Oriente Médio', frase: 'Cavalo leve e veloz, de cabeça pequena e cauda alta.' },
  turcomeno: { epoca: 'da Antiguidade ao século XVI', regiao: 'Ásia Central', frase: 'Antepassado de muitas raças, famoso por aguentar longas marchas.' },
  mongol: { epoca: 'século XIII', regiao: 'Mongólia', frase: 'Pequeno e duro: cada guerreiro levava vários para trocar no caminho.' },
  japones: { epoca: 'séculos XV e XVI', regiao: 'Japão', frase: 'Cavalos pequenos, mais altos que um pônei, montados pelos samurais.' },
  planicies: { epoca: 'séculos XVIII e XIX', regiao: 'América do Norte', frase: 'Descendente dos cavalos espanhóis, mudou a vida dos povos das planícies.' } });
/* quem vende cada raça em cada visita */
Object.assign(CVHANO, { americas: ['planicies'] });
const CVRUSTAM = { leste: ['mongol', 'japones'], estepes: ['arabe', 'mongol'], sul: ['arabe', 'turcomeno'] };
function cvRustamVisita() { return typeof rotaRegiao === 'function' && typeof ROTA !== 'undefined' ? ROTA.regioes[rotaRegiao()].id : ''; }

/* bardas e mantas do Oriente e dos Lakotas */
Object.assign(CVBDP, {
  bd_mameluca: { n: 'Barda acolchoada mameluca', g: 'acolch', povo: 'mamelucos', cores: ['#c8a868', '#7a1c1c'], tipo: 'acolch', epoca: 'séculos XIII a XVI', regiao: 'Egito e Síria', frase: 'Os mamelucos cobriam o cavalo com tecido grosso acolchoado, às vezes forrado de feltro.' },
  bd_rajput: { n: 'Barda acolchoada rajput', g: 'acolch', povo: 'rajputs', cores: ['#d0601a', '#e8c048'], tipo: 'acolch', epoca: 'séculos XIV a XVI', regiao: 'Rajastão', frase: 'Os cavalos dos rajputs iam cobertos de pano acolchoado e colorido, com franjas.' },
  bd_coreia: { n: 'Barda acolchoada coreana', g: 'acolch', povo: 'coreia', cores: ['#2a4a7a', '#d8c070'], tipo: 'acolch', epoca: 'séculos XV e XVI', regiao: 'Coreia de Joseon', frase: 'Cobertura de pano grosso, presa por cordões, sobre o cavalo dos cavaleiros de Joseon.' },
  bd_mongol: { n: 'Barda lamelar mongol', g: 'couro', povo: 'mongois', cores: ['#6a3a1c', '#c8a050'], tipo: 'lamela', epoca: 'século XIII', regiao: 'Mongólia', frase: 'A cavalaria pesada mongol vestia o cavalo com lamelas de couro fervido e laqueado.' },
  bd_song: { n: 'Barda lamelar da China Song', g: 'couro', povo: 'song', cores: ['#8a1c1c', '#d8b048'], tipo: 'lamela', epoca: 'séculos X a XIII', regiao: 'China', frase: 'Pequenas placas presas com cordões, como na armadura do cavaleiro.' },
  bd_japao: { n: 'Barda lamelar japonesa', g: 'couro', povo: 'japao', cores: ['#1c1c1c', '#b02020'], tipo: 'lamela', epoca: 'séculos XV e XVI', regiao: 'Japão', frase: 'O uma yoroi: plaquinhas de couro laqueado presas por cordões coloridos.' },
  bd_timurida: { n: 'Barda lamelar timúrida', g: 'couro', povo: 'timuridas', cores: ['#1c5a6a', '#d8b048'], tipo: 'lamela', epoca: 'séculos XIV e XV', regiao: 'Ásia Central', frase: 'Lamelas de couro e de metal cobriam o pescoço e o peito dos cavalos de Tamerlão.' },
  bd_lakota: { n: 'Manta de couro pintado', g: 'couro', povo: 'lakotas', cores: ['#c8a070', '#9a2a1a'], tipo: 'pintado', epoca: 'século XIX', regiao: 'Grandes Planícies', frase: 'Couro de bisão pintado com mãos e círculos, sinais dos feitos do cavaleiro.' },
  bd_safavida: { n: 'Barda de malha safávida', g: 'malha', povo: 'safavidas', cores: ['#1c6a5a', '#e0b050'], tipo: 'losango', epoca: 'séculos XVI e XVII', regiao: 'Pérsia', frase: 'Malha de anéis de ferro sob uma cobertura de seda bordada.' },
  bd_otomana: { n: 'Barda de malha otomana', g: 'malha', povo: 'otomanos', cores: ['#8a1a1a', '#e8d090'], tipo: 'losango', epoca: 'séculos XV e XVI', regiao: 'Império Otomano', frase: 'Malha e placas pequenas, com o pescoço coberto, como a dos sipahis.' } });
Object.assign(CVMTP, {
  mt_seda_s: { n: 'Gualdrapa de seda safávida', preco: 120, povo: 'safavidas', cores: ['#1c6a5a', '#e0b050'], tipo: 'losango', epoca: 'séculos XVI e XVII', regiao: 'Pérsia', frase: 'Pano de seda bordado que caía dos dois lados da sela.' },
  mt_seda_o: { n: 'Gualdrapa de seda otomana', preco: 120, povo: 'otomanos', cores: ['#8a1a1a', '#e8d090'], tipo: 'listra', epoca: 'séculos XV e XVI', regiao: 'Império Otomano', frase: 'A gualdrapa dos cavaleiros otomanos, de seda e fio de ouro.' },
  mt_feltro: { n: 'Manta de feltro', preco: 40, povo: 'mongois', cores: ['#b8a888', '#6a3a1c'], tipo: 'acolch', epoca: 'século XIII', regiao: 'Mongólia', frase: 'Feltro de lã de carneiro, sob e sobre a sela, contra o frio da estepe.' },
  mt_penas: { n: 'Manta de penas', preco: 80, povo: 'lakotas', cores: ['#e8e0cc', '#2a2420'], tipo: 'penas', epoca: 'século XIX', regiao: 'Grandes Planícies', frase: 'Os lakotas enfeitavam o cavalo de guerra com penas de águia.' },
  mt_pintada: { n: 'Manta pintada rajput', preco: 60, povo: 'rajputs', cores: ['#d0601a', '#1c4a7a'], tipo: 'quadro', epoca: 'séculos XIV a XVI', regiao: 'Rajastão', frase: 'Pano de algodão pintado e estampado, em cores fortes.' } });
const CVBDP3 = ['bd_mameluca', 'bd_rajput', 'bd_coreia', 'bd_mongol', 'bd_song', 'bd_japao', 'bd_timurida', 'bd_lakota', 'bd_safavida', 'bd_otomana'], CVMTP3 = ['mt_seda_s', 'mt_seda_o', 'mt_feltro', 'mt_penas', 'mt_pintada'];
if (typeof LOOT !== 'undefined') { for (const k of CVBDP3) { const B = CVBDP[k], D = CVBD[B.g]; LOOT[k] = { name: B.n, price: D.preco, icon: '🐴', color: B.cores[0], kg: B.g === 'malha' ? 25 : B.g === 'couro' ? 14 : 8, desc: 'Barda ' + (B.g === 'acolch' ? 'acolchoada' : 'de ' + D.n.toLowerCase()) + ' para o cavalo: ' + D.d + ' (o de guerra sente metade do peso). Não gasta. No Estábulo, vai para o cavalo que você escolher.' }; }
  for (const k of CVMTP3) { const M = CVMTP[k]; LOOT[k] = { name: M.n, price: M.preco, icon: '🐴', color: M.cores[0], kg: 3, desc: 'Manta para o cavalo, só de enfeite; qualquer um usa. No Estábulo, vai para o cavalo que você escolher.' }; } }
if (typeof ITEM_KG !== 'undefined') for (const k of CVBDP3.concat(CVMTP3)) ITEM_KG[k] = LOOT[k].kg;
if (typeof histPoe === 'function') for (const k of CVBDP3.concat(CVMTP3)) { const B = CVBDP[k] || CVMTP[k]; histPoe(k, { povo: B.povo, epoca: B.epoca, regiao: B.regiao, frase: B.frase }); }
if (typeof povoLojas === 'function') povoLojas({ rs_merc: Object.fromEntries(CVBDP3.concat(CVMTP3).filter(k => k !== 'bd_lakota' && k !== 'mt_penas').map(k => [k, 1])), mar_merc: { bd_lakota: 1, mt_penas: 2 } });

/* fabricação das bardas dos povos: 4× a receita da peça pequena do material (o tronco é 2×, a barda é o dobro do tronco) */
const CVFAZ = { acolch: 'pano', couro: 'couro', malha: 'malha', placas: 'aco' };
function cvBdReceita(k) { const B = CVBDP[k]; if (!B || typeof PC4 === 'undefined') return null; const r = PC4.rec[CVFAZ[B.g]]; if (!r) return null; const need = {}; for (const q in r[0]) need[q] = r[0][q] * 4; return { need, prof: r[1], nv: r[2], onde: r[3] }; }
function cvBdFaz(p, n, k) { const say = t => Net.toOne(p.id, { t: 'npc', n: n.id, text: t }); if (!k) { const lista = Object.keys(CVBDP).map(q => [q, cvBdReceita(q)]).filter(([q, R]) => R && R.onde === n.kind).map(([q, R]) => ({ k: q, n: CVBDP[q].n, need: R.need, prof: R.prof, nv: R.nv })); Net.toOne(p.id, { t: 'bdfaz', id: n.id, lista }); return; }
  const R = cvBdReceita(k); if (!R || R.onde !== n.kind) { say('Essa barda não se faz aqui.'); return; } const lv = profLv((p.prof || {})[R.prof]); if (lv < R.nv) { say('Precisa de ' + PROFS[R.prof] + ' nível ' + R.nv + ' (você: ' + lv + ').'); return; }
  const falta = Object.entries(R.need).filter(([q, c]) => ((p.inv || {})[q] || 0) < c).map(([q, c]) => (c - ((p.inv || {})[q] || 0)) + ' ' + LOOT[q].name.toLowerCase()); if (falta.length) { say('Para fazer a ' + CVBDP[k].n.toLowerCase() + ' falta: ' + falta.join(', ') + '.'); return; }
  if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { say('Sua mochila está cheia.'); return; } for (const [q, c] of Object.entries(R.need)) { p.inv[q] -= c; if (!p.inv[q]) delete p.inv[q]; } p.inv[k] = (p.inv[k] || 0) + 1; if (typeof profGain === 'function') profGain(p, R.prof, 20 + R.nv * 10); sendStat(p); if (typeof ivManda === 'function') ivManda(p); tell(p, '🔨 Você fez: ' + CVBDP[k].n + '. Leve ao Estábulo para pôr no cavalo.'); }
/* comprar um cavalo com o Rustam (o cavalo vai para o Estábulo, como com o Hano) */
function cvRustam(p, raca) { const n = S.npcs && S.npcs.rs_merc, say = t => Net.toOne(p.id, { t: 'npc', n: 'rs_merc', text: t }); if (!n || dist(p.x, p.y, n.x, n.y) > 5) return; const lista = CVRUSTAM[cvRustamVisita()] || [];
  if (!lista.includes(raca)) { say(lista.length ? 'Desta vez a caravana trouxe ' + lista.map(r => CVRACA[r].n.toLowerCase()).join(' e ') + '.' : 'Desta vez não trouxe cavalos.'); return; } if (cvCompraFora(p, raca, 'rustam')) say('Um bom ' + CVRACA[raca].n.toLowerCase() + '. Mandei levar ao Estábulo da cidade: lá ele espera por você.'); }
function cvCompraFora(p, raca, loja) { cvPatio(); const o = cvEstabulo, ot = Net.toOne, L = cvRec(), s0 = L.seq; S._cvLoja = loja; cvEstabulo = () => ({ x: p.x, y: p.y }); Net.toOne = function (id, msg) { if (msg && msg.t === 'cvpainel') return; return ot.call(this, id, msg); };
  try { cvMsg(p, { a: 'comprar', pel: CVRACA[raca].pels[0], raca }); } finally { cvEstabulo = o; Net.toOne = ot; S._cvLoja = null; }
  if (L.seq <= s0) return false; const h = L.h['cv' + L.seq]; if (h && h.est === 'solto') { const pt = cvPatio(); h.est = 'estabulo'; h.x = pt.x; h.y = pt.y; if (S.cvR[h.id]) delete S.cvR[h.id]; } estateSave(); return true; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof npcAction === 'function') Nae.gancho('npcAction', 'montaria.oriente', function (next, p, m) { try { const n = m && S.npcs && S.npcs[m.n];
    if (m && m.n === 'rs_merc' && m.a === 'cvrustam') { cvRustam(p, m.r); return; }
    if (m && m.a === 'bdfaz' && n && (n.kind === 'smith' || n.kind === 'st_tailor')) { if (dist(p.x, p.y, n.x, n.y) > 7) return; cvBdFaz(p, n, m.k && CVBDP[m.k] ? m.k : null); return; } } catch (e) { console.warn('montaria', e); } return next(p, m); }, 44118);

/* ================= CLIENTE ================= */
/* cavalo das planícies: a mira não treme a cavalo (soma ao arco, como o arco firme) */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof bowSway === 'function') Nae.gancho('bowSway', 'montaria.firme', function (next, now) { const v = next(now); try { const me = G.me; if (me && me.cav && G.bow.st === 'drawing' && typeof BZ !== 'undefined' && (CVRACA[cavMinhaRaca().raca] || {}).firme && typeof bzAnda === 'function' && bzAnda() && !arcoDe(Object.assign({}, me, { eq: (typeof ivEu === 'function' && ivEu()) || G.eq || {} })).firme) return Math.max(0, v - BZ.treme); } catch (e) { } return v; }, 44119);
if (typeof NPC_DIALOG !== 'undefined') {
  if (NPC_DIALOG.mar_merc) NPC_DIALOG.mar_merc.opts.splice(2, 0, ['🐴 Comprar um cavalo das planícies (' + CVR2.planicies.preco + ')', { a: 'cvhano', r: 'planicies' }]);
  if (NPC_DIALOG.rs_merc) NPC_DIALOG.rs_merc.opts.splice(1, 0, ...['arabe', 'turcomeno', 'mongol', 'japones'].map(r => ['🐴 Comprar um ' + CVR2[r].n.replace(/^Cavalo /, 'cavalo ').replace(/^Pônei/, 'pônei').replace(/^Árabe/, 'árabe').replace(/^Turcomeno/, 'turcomeno') + ' (' + CVR2[r].preco + ')', { a: 'cvrustam', r }]));
  for (const kd of ['smith', 'st_tailor']) if (NPC_DIALOG[kd]) NPC_DIALOG[kd].opts.splice(NPC_DIALOG[kd].opts.length - 1, 0, ['🐴 Fazer uma barda de cavalo', { a: 'bdfaz' }]); }
function cvBdFazTela(m) { let d = document.getElementById('bdfaz'); if (d) d.remove(); d = document.createElement('div'); d.id = 'bdfaz'; d.className = 'gp-note'; d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;background:rgba(20,16,12,.94);color:#efe6d6;padding:14px 18px;border:1px solid #7a5a2a;border-radius:10px;max-width:min(560px,94vw);max-height:80vh;overflow:auto;font:15px Alegreya Sans,sans-serif';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), inv = (G.me && G.me.inv) || {};
  d.innerHTML = '<b>🐴 Fazer uma barda</b> <button class="gp-btn sm" data-x="1" style="float:right">Fechar</button><br><small>A receita é o dobro da peça de tronco do mesmo material. Leve a barda ao Estábulo para pôr no cavalo.</small><br>' + (m.lista.length ? m.lista.map(b => '<div style="margin-top:6px"><button class="gp-btn sm" data-k="' + b.k + '">Fazer</button> ' + esc(b.n) + ' — ' + Object.entries(b.need).map(([q, c]) => c + ' ' + esc(((typeof LOOT !== 'undefined' && LOOT[q]) || { name: q }).name.toLowerCase()) + ((inv[q] || 0) < c ? ' <span style="color:#e08060">(tem ' + (inv[q] || 0) + ')</span>' : '')).join(', ') + ' · ' + esc((typeof PROFS !== 'undefined' && PROFS[b.prof]) || b.prof) + ' ' + b.nv + '</div>').join('') : '<br>Nenhuma barda se faz aqui.');
  document.body.appendChild(d); d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) d.remove(); else if (b.dataset.k) Net.send({ t: 'npc', n: m.id, a: 'bdfaz', k: b.dataset.k }); }; }
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof progEvent === 'function') Nae.gancho('progEvent', 'montaria.bdfaz', function (next, m, now) { if (m && m.t === 'bdfaz') { try { if (typeof closeDialog === 'function') closeDialog(); cvBdFazTela(m); } catch (e) { console.warn(e); } return true; } return next(m, now); }, 44120);
/* cavalo das planícies: pinturas de guerra grandes, que se leem de longe (mão vermelha no ombro, círculo no quadril) */
function cavPintura(R) { if (typeof THREE === 'undefined' || !R || !R.coluna || !R.tronco) return; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const tex = f => { x.clearRect(0, 0, 128, 128); f(); const t = new THREE.CanvasTexture(cv); if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t; };
  const mao = tex(() => cavMao(x, 64, 70, 1.2, '#b0281c')), mao2 = mao.clone(); mao2.image = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(cv, 0, 0); return c; })(); mao2.needsUpdate = true;
  const circ = tex(() => { x.strokeStyle = '#2a4a8a'; x.lineWidth = 14; x.beginPath(); x.arc(64, 64, 44, 0, 7); x.stroke(); x.fillStyle = '#e8d8a0'; x.beginPath(); x.arc(64, 64, 14, 0, 7); x.fill(); });
  const anel = z => R.tronco.reduce((u, v) => Math.abs(v[0] - z) < Math.abs(u[0] - z) ? v : u);
  for (const [z, t, s] of [[0.34, mao2, 0.27], [-0.4, circ, 0.22]]) for (const sx of [-1, 1]) { const q = anel(z), m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); p.position.set(sx * q[2] * 1.01, q[1] + q[3] * 0.25, q[0]); p.rotation.y = sx * Math.PI / 2; R.coluna.add(p); } }
if (typeof Nae !== 'undefined' && typeof buildHorse === 'function') Nae.gancho('buildHorse', 'montaria.pintura', function (next, pel, raca) { const R = next(pel, raca); try { if ((CAV.racas[R.raca] || {}).pintura) cavPintura(R); } catch (e) { console.warn('pintura', e); } return R; }, 44121);

// ============================================================
//  ENTREGA 4: CAMELO E LHAMA (v1.400.0)
//  · Camelo (700, Rustam: estepes e Islã; Índia e Pérsia): monta-se; vida como o de sela, galope 10% mais lento, alforje
//    50% maior, 15% mais fôlego na areia. O cheiro dele assusta os cavalos a até 6 casas (um sorteio por camelo que
//    chega, como o susto do monstro). Ciro usou isso contra a cavalaria da Lídia.
//  · Lhama de carga (250, Hano: Américas): não se monta; leva carga como uma carroça pequena (20 tipos de item, sem
//    precisar de alforje) e segue o dono a passo, a trote se ficar para trás. Anda solta junto do cavalo de montar.
// ============================================================
Object.assign(CVR2, {
  camelo: { base: 'sela', n: 'Camelo', preco: 700, galopeK: 0.9, folAreia: 1.15, alf: 1.5, assusta: 6, pels: ['camelo'], loja: 'rustam', d: 'monta-se: galope 10% mais lento, alforje 50% maior, 15% mais fôlego na areia; assusta os cavalos a até 6 casas' },
  lhama: { base: 'sela', n: 'Lhama de carga', preco: 250, vidaK: 0.5, carga: 1, pels: ['lhama'], loja: 'hano', d: 'não se monta: leva 20 tipos de item e segue você a passo' } });
for (const k of ['camelo', 'lhama']) { const R = CVR2[k], B = CVRACA[R.base], o = Object.assign({}, B, R); o.vida = +((B.vida || 1) * (R.vidaK || 1)).toFixed(4); if (R.galopeK) o.galope = (B.galope || 1) * R.galopeK; CVRACA[k] = o; }
const CVLH = { cap: 20, perto: 2.2, longe: 6, perde: 18, envio: 1000 };
if (typeof CAV !== 'undefined') { Object.assign(CAV.pelagens, { camelo: { corpo: '#c49a5e', crina: '#9a7444', perna: '#b88e56', focinho: '#7a5a3a' }, lhama: { corpo: '#e8dcc2', crina: '#d4c4a2', perna: '#dccfb4', focinho: '#4a3a2e' } });
  Object.assign(CAV.racas, { camelo: { n: 'Camelo', esc: 1.02, perna: 1.32, larg: 0.92, osso: 0.85, cab: 1.05, pesc: 1.45, crina: 0.18, pena: 0, crinaT: 'curta', corcova: 1, arco: -0.25, semCrina: 1, cabT: 'camelo', pescX: [0.8, -1.1, 0.4] },
    lhama: { n: 'Lhama', esc: 0.6, perna: 1.15, larg: 0.85, osso: 0.85, cab: 0.9, pesc: 1.22, crina: 0.15, pena: 0, crinaT: 'curta', fitas: 1, arco: -0.35, semCrina: 1, cabT: 'lhama', pescX: [-0.35, -0.05, 0.3] } }); }
if (typeof CV_PEL !== 'undefined') Object.assign(CV_PEL, { camelo: 'Camelo', lhama: 'Lhama' });   /* só para a compra com os mercadores: o Estábulo não mostra essas duas */
const CV_PEL_SO = { camelo: 'camelo', lhama: 'lhama' };
Object.assign(CVRH, { camelo: { epoca: 'da Antiguidade ao século XVI', regiao: 'Saara e Oriente Médio', frase: 'O cheiro do camelo assustava os cavalos; Ciro usou isso contra a cavalaria da Lídia.' },
  lhama: { epoca: 'séculos XV e XVI', regiao: 'Andes', frase: 'Os incas usavam lhamas em grandes caravanas, mas não as montavam.' } });
CVHANO.americas.push('lhama'); CVRUSTAM.estepes.push('camelo'); CVRUSTAM.sul.push('camelo');
/* corcova do camelo; fitas nas orelhas e carga nas costas da lhama */
function cavExtras(R, B) { if (typeof THREE === 'undefined' || !R.coluna || !R.tronco) return; const C = CAV.pelagens[R.pel] || CAV.pelagens.baio, anel = z => R.tronco.reduce((u, v) => Math.abs(v[0] - z) < Math.abs(u[0] - z) ? v : u), M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.85 : r });
  if (B.corcova) { const q = anel(-0.08), g = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), typeof cavMat === 'function' ? cavMat(C.corpo, 'fur') : M(C.corpo)); g.scale.set(q[2] * 0.72, 0.27, 0.27); g.position.set(0, q[1] + q[3] * 0.8, q[0] + 0.02); g.castShadow = true; R.coluna.add(g); }
  if (B.fitas) { const hd = R.cab && R.cab.children[0]; if (hd) [['#d02a5a', -1], ['#2a8ad0', 1]].forEach(([c, sx]) => { for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.05, 0.004), M([c, '#e8c020', '#2aa04a'][k])); f.position.set(sx * (0.045 + k * 0.004), 0.06 - k * 0.022, -0.035); f.rotation.z = sx * 0.4; hd.add(f); } });
    const q = anel(-0.05), CL = ['#9a1018', '#d86a08', '#3a1c08', '#d8b040', '#104a7a']; for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.095, 0.064, 14), M(CL[k], 0.95)); s.rotation.x = Math.PI / 2; s.scale.set(1, 1, 0.75); s.position.set(sx * (q[2] * 0.98 + 0.05), q[1] + q[3] * 0.05, q[0] - 0.12 + k * 0.06); s.castShadow = true; R.coluna.add(s); }   /* sacos de lã listrados nos dois lados */
    const mt = M('#9a1018', 0.95), t = new THREE.Mesh(new THREE.BoxGeometry(q[2] * 2.08, 0.03, 0.3), mt); t.position.set(0, q[1] + q[3] * 0.98, q[0]); R.coluna.add(t); for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.014, q[3] * 0.9, 0.3), mt); l.position.set(sx * q[2] * 1.03, q[1] + q[3] * 0.52, q[0]); l.rotation.z = sx * -0.12; R.coluna.add(l); }   /* manta tecida por cima, caindo dos dois lados */ const fx = new THREE.Mesh(new THREE.BoxGeometry(q[2] * 2.2, 0.018, 0.03), M('#e08a20')); fx.position.set(0, q[1] + q[3] * 1.05, q[0]); R.coluna.add(fx); } }
if (typeof Nae !== 'undefined' && typeof buildHorse === 'function') Nae.gancho('buildHorse', 'montaria.extras', function (next, pel, raca) { const R = next(pel, raca); try { const B = CAV.racas[R.raca] || {}; if (B.corcova || B.fitas) cavExtras(R, B); } catch (e) { console.warn('extras', e); } return R; }, 44122);

/* ================= SERVIDOR ================= */
/* curva do pescoço do camelo (desce e sobe) e da lhama (em pé), somada depois de cada pose */
function cavPescX(R, so1) { const B = CAV.racas[R && R.raca] || {}; if (!B.pescX || !R.pesc1) return; R.pesc1.rotation.x += B.pescX[0]; if (!so1) R.pesc2.rotation.x += B.pescX[1]; R.cab.rotation.x += B.pescX[2]; if (typeof cavPernas === 'function') cavPernas(R); }   /* refaz o tubo do pescoço; so1: a empinada já passou pela pose e só refaz pesc1 e cab */
if (typeof Nae !== 'undefined' && typeof cavPose === 'function') { Nae.gancho('cavPose', 'montaria.pescoco', function (next, R, ...a) { const v = next(R, ...a); try { cavPescX(R); } catch (e) {} return v; }, 44133); for (const nm of ['cavQueda', 'cavEmpina']) if (typeof globalThis[nm] === 'function') Nae.gancho(nm, 'montaria.pescoco', function (next, R, ...a) { const v = next(R, ...a); try { cavPescX(R, nm === 'cavEmpina'); } catch (e) {} return v; }, 44133); }
/* a lhama segue o dono (a passo; a trote se ficou para trás; desiste longe demais) e o camelo assusta os cavalos perto */
function cvCargaTick(now) { const L = cvRec(); if (!L || !S.cvR) return; const dt = Math.min(0.5, Math.max(0, (now - (S._cvLhT || now)) / 1000)); S._cvLhT = now; const cam = [];
  for (const h of Object.values(L.h)) { if (h.est !== 'solto') continue; const R = CVRACA[cvRaca(h)] || {}, r = S.cvR[h.id]; if (!r) continue; if (R.assusta) cam.push([h, r, R.assusta]);
    if (!R.carga || h.pasta || (r.st && r.st !== 'ok')) continue; const p = Object.values(S.players).find(q => estOwner(q) === h.dono); if (!p || (p.fl || 0)) { r.n = 0; continue; } r.alvo = null; const d = dist(r.x, r.y, p.x, p.y);
    if (d > CVLH.perde) { if (!r.perdeu) { r.perdeu = 1; tell(p, '🦙 ' + h.nome + ' ficou para trás. Volte até ela, ou assobie.'); } r.n = 0; continue; } r.perdeu = 0;
    if (d <= CVLH.perto) { r.n = 0; continue; } const n = d > CVLH.longe ? 2 : 1, sp = Math.min(d - CVLH.perto * 0.8, CAVJ.vel[n] * dt); r.x += (p.x - r.x) / d * sp; r.y += (p.y - r.y) / d * sp; r.dir = dirFromVecS(p.x - r.x, p.y - r.y); r.n = n; h.x = r.x; h.y = r.y; }
  if (!cam.length) return; for (const h of Object.values(L.h)) { if (h.est !== 'solto') continue; const R = CVRACA[cvRaca(h)] || {}; if (R.assusta || R.carga) continue; const r = S.cvR[h.id]; if (!r) continue; const c = cam.find(([hc, rc, raio]) => dist(r.x, r.y, rc.x, rc.y) <= raio);
    if (!c) { r.viuCam = null; continue; } if (r.viuCam === c[0].id) continue; r.viuCam = c[0].id; if ((r.sustoCd || 0) > now_()) continue; cvSusto(h, r, c[1].x, c[1].y, 'camelo'); } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'montaria.carga', function (next, now) { const r = next(now); try { cvCargaTick(now_()); } catch (e) { if (!S._cvLhErr) { S._cvLhErr = 1; console.warn('carga', e); } } return r; }, 44123);
  /* a lhama não se monta; leva a carga sem alforje; o camelo tem alforje 50% maior */
  if (typeof cvMsg === 'function') Nae.gancho('cvMsg', 'montaria.carga', function (next, p, m) { if (m && m.a === 'comprar' && CV_PEL_SO[m.pel] && m.raca !== CV_PEL_SO[m.pel]) return; try { if (m && m.a === 'assobio') { const L = cvRec(), lh = L && Object.values(L.h).find(h => h.dono === estOwner(p) && h.est === 'solto' && cvSoCarga(h)); if (lh && S.cvR[lh.id]) S.cvR[lh.id].perdeu = 0; } } catch (e) { } return next(p, m); }, 44124);
  if (typeof a26Msg === 'function') Nae.gancho('a26Msg', 'montaria.carga', function (next, p, m) { const L = cvRec(), h = L && m && L.h[m.id], R = h && CVRACA[cvRaca(h)]; if (!R || (!R.carga && !R.alf) || cvRaca(h) === 'tiro') return next(p, m);
    if (R.carga) { if (m.a === 'a26equipa' || m.a === 'a26desequipa' || m.a === 'montar') { tell(p, '🦙 A lhama leva a carga dela; não usa alforje nem sela.'); return true; } const v = L26.alf.carga_lhama; L26.alf.carga_lhama = { n: 'Carga da lhama', cap: CVLH.cap, idx: 0 }; const a0 = h.alf; h.alf = 'carga_lhama'; try { return next(p, m); } finally { if (v) L26.alf.carga_lhama = v; else delete L26.alf.carga_lhama; if (h.alf === 'carga_lhama') h.alf = a0 || null; } }
    const v = {}; for (const k in L26.alf) { v[k] = L26.alf[k].cap; L26.alf[k].cap = Math.round(v[k] * R.alf); } try { return next(p, m); } finally { for (const k in v) L26.alf[k].cap = v[k]; } }, 44125); }
/* ================= CLIENTE ================= */
if (typeof NPC_DIALOG !== 'undefined') { if (NPC_DIALOG.mar_merc) NPC_DIALOG.mar_merc.opts.splice(3, 0, ['🦙 Comprar uma lhama de carga (' + CVR2.lhama.preco + ')', { a: 'cvhano', r: 'lhama' }]);
  if (NPC_DIALOG.rs_merc) NPC_DIALOG.rs_merc.opts.splice(5, 0, ['🐫 Comprar um camelo (' + CVR2.camelo.preco + ')', { a: 'cvrustam', r: 'camelo' }]); }

// ============================================================
//  ENTREGA 5: ELEFANTE DE GUERRA (v1.401.0) — fecha a etapa 8
//  · 5.000, com o Hano, só na visita do Nilo e do Mar Vermelho. 3 vezes a vida do cavalo de guerra; só passo e trote, 15%
//    mais lento; não usa barda nem sela comum: vem com a torre de madeira (como em Cartago) e uma proteção de couro e
//    placas (35% menos dano, como a malha). Assusta os cavalos a até 10 casas. No trote, derruba quem está na frente
//    (jogadores, moradores e monstros comuns; chefes e monstros grandes só tropeçam). No Estábulo, ocupa 2 vagas.
// ============================================================
Object.assign(CVR2, { elefante: { base: 'guerra', n: 'Elefante de guerra', preco: 5000, vidaK: 3, vel: 0.85, semDisp: 1, semGalope: 1, assusta: 10, protege: 0.65, vagas: 2, semTralha: 1, pels: ['elefante'], loja: 'hano', d: '3 vezes a vida do de guerra, só passo e trote, assusta os cavalos a até 10 casas, derruba quem está na frente no trote; vem com a torre e a proteção de couro e placas' } });
{ const R = CVR2.elefante, B = CVRACA.guerra, o = Object.assign({}, B, R); o.vida = +((B.vida || 1) * 3).toFixed(4); o.galope = 1; o.susto = 0.25; CVRACA.elefante = o; }
const CVEL = { derruba: 1.3, frente: 1.6, cd: 2500, dano: [6, 12] };
CVHANO.norte.push('elefante'); if (typeof CV_PEL !== 'undefined') CV_PEL.elefante = 'Elefante'; CV_PEL_SO.elefante = 'elefante';
Object.assign(CVRH, { elefante: { epoca: 'do século III a.C. ao século XVI', regiao: 'Índia e África', frase: 'Aníbal atravessou os Alpes com elefantes; na Índia, foram usados por séculos.' } });
if (typeof CAV !== 'undefined') { CAV.pelagens.elefante = { corpo: '#5f5b58', crina: '#3e3a38', perna: '#58544f', focinho: '#4e4a47' };
  CAV.racas.elefante = { n: 'Elefante', esc: 1.75, perna: 0.95, larg: 1.55, osso: 2.3, cab: 1.55, pesc: 0.45, crina: 0.12, pena: 0, crinaT: 'curta', elefante: 1, arco: -0.3, semCrina: 1, cabT: 'elefante', pescX: [0.3, 0.05, 0.35], pele: 'leather', caudaT: 'corda', pata: 'redonda',
    troncoT: [[-0.6, 0.72, 0.02, 0.02], [-0.585, 0.72, 0.09, 0.12], [-0.55, 0.715, 0.15, 0.21], [-0.48, 0.71, 0.18, 0.26], [-0.38, 0.71, 0.192, 0.285], [-0.24, 0.72, 0.198, 0.3], [-0.1, 0.73, 0.2, 0.31], [0.04, 0.74, 0.2, 0.315], [0.16, 0.745, 0.196, 0.312], [0.27, 0.745, 0.186, 0.3], [0.36, 0.735, 0.165, 0.275], [0.43, 0.72, 0.13, 0.225], [0.48, 0.705, 0.075, 0.14], [0.505, 0.7, 0.02, 0.03]],   /* barril alto: cernelha na frente, lombo que desce para a garupa redonda, barriga funda */
    pernaK: [[[-1, 0.1, 0.12], [0, 0.125, 0.135], [0.5, 0.12, 0.125], [1, 0.105, 0.11], [1.5, 0.097, 0.1], [2, 0.094, 0.098], [2.5, 0.096, 0.1], [3, 0.102, 0.106], [3.5, 0.108, 0.112], [4, 0.112, 0.116]], [[-1, 0.12, 0.15], [0, 0.14, 0.16], [0.5, 0.13, 0.14], [1, 0.11, 0.115], [1.5, 0.1, 0.104], [2, 0.095, 0.1], [2.5, 0.096, 0.1], [3, 0.102, 0.106], [3.5, 0.108, 0.112], [4, 0.112, 0.116]]] };   /* pernas em coluna, sem canela fina */; }
/* tromba, presas, orelhas, testeira e a torre de madeira com a proteção de couro e placas */
function cavElefante(R) { const M = (c, r, mt) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.85 : r, metalness: mt || 0 }), pele = typeof cavMat === 'function' ? cavMat('#5f5b58', 'leather') : M('#5f5b58'), marfim = M('#ece2c8', 0.4), madeira = M('#6a4424', 0.8), couro = M('#4a2e1a', 0.7), aco = M('#a8aeb4', 0.35, 0.8), pano = M('#8a1c1c', 0.85), ouro = M('#c8a040', 0.35, 0.8), hd = R.cab && R.cab.children[0];
  if (hd) { R.root.updateMatrixWorld(true); const B = CAV.racas[R.raca] || {}, ex = (B.pescX || [0, 0, 0]).reduce((a, b) => a + b, 0), iq = hd.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(R.root.getWorldQuaternion(new THREE.Quaternion())), noHd = v => v.normalize().applyQuaternion(iq).applyAxisAngle(new THREE.Vector3(1, 0, 0), -ex), Y = new THREE.Vector3(0, -1, 0);   /* direção no corpo, levada para a cabeça já com a curva do pescoço da pose */
    const fr = noHd(new THREE.Vector3(0, 0, 1)), dn = noHd(new THREE.Vector3(0, -1, 0.12)), b0 = new THREE.Vector3(0, -0.025, 0.2), Lt = 0.5, P = [];   /* tromba: desce reta e enrola para a frente na ponta */
    for (let k = 0; k <= 8; k++) { const t = k / 8, cu = Math.max(0, t - 0.7) / 0.3; P.push(b0.clone().addScaledVector(dn, Lt * t - 0.06 * cu * cu).addScaledVector(fr, 0.02 * t + 0.11 * cu * cu)); }
    const cv = new THREE.CatmullRomCurve3(P), TS = 48, RS = 16, tg = new THREE.TubeGeometry(cv, TS, 1, RS, false), ps = tg.attributes.position, rt = t => 0.062 - 0.04 * t, cc = new THREE.Vector3(), vv = new THREE.Vector3();
    for (let i = 0; i <= TS; i++) { cv.getPointAt(i / TS, cc); for (let j = 0; j <= RS; j++) { const n = i * (RS + 1) + j; vv.fromBufferAttribute(ps, n).sub(cc).multiplyScalar(rt(i / TS)).add(cc); ps.setXYZ(n, vv.x, vv.y, vv.z); } } tg.computeVertexNormals();
    const tb = new THREE.Mesh(tg, pele); tb.castShadow = true; hd.add(tb); const ponta = new THREE.Mesh(new THREE.SphereGeometry(rt(1), 10, 8), pele); ponta.position.copy(cv.getPointAt(1)); hd.add(ponta);
    const ruga = M('#4e4a47', 0.95); for (let k = 1; k < 9; k++) { const t = k / 10, rg = new THREE.Mesh(new THREE.TorusGeometry(rt(t) * 0.99, 0.0026, 4, 18), ruga); rg.position.copy(cv.getPointAt(t)); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cv.getTangentAt(t)); hd.add(rg); }   /* rugas da tromba */
    for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), pele); d.scale.set(1, 0.7, 1.2); d.position.set(sx * 0.038, 0.075, -0.01); hd.add(d); }   /* testa em dois domos */
    { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), pele); lb.scale.set(1.2, 0.6, 1); lb.position.set(0, -0.075, 0.16); hd.add(lb); }   /* lábio de baixo */
    const sh = new THREE.Shape(); sh.moveTo(0, 0.07); sh.bezierCurveTo(0.06, 0.13, 0.15, 0.12, 0.18, 0.05); sh.bezierCurveTo(0.21, -0.02, 0.19, -0.12, 0.14, -0.17); sh.bezierCurveTo(0.1, -0.22, 0.05, -0.22, 0.03, -0.16); sh.bezierCurveTo(0.01, -0.1, 0.0, -0.04, 0, 0.07);
    const bk = noHd(new THREE.Vector3(0, 0.15, -1)), up = noHd(new THREE.Vector3(0, 1, 0.15)), nx = new THREE.Vector3().crossVectors(bk, up).normalize(); up.crossVectors(nx, bk).normalize();
    for (const sx of [-1, 1]) { const eg = new THREE.ShapeGeometry(sh, 10), ep = eg.attributes.position; for (let n = 0; n < ep.count; n++) { const x = ep.getX(n); ep.setZ(n, 0.03 * (x / 0.2) * (x / 0.2)); } eg.computeVertexNormals();   /* orelha achatada, um pouco em concha */
      const o = new THREE.Mesh(eg, typeof cavMat === 'function' ? cavMat('#5f5b58', 'leather', { side: THREE.DoubleSide }) : M('#5f5b58')); o.material.side = THREE.DoubleSide; o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bk, up, nx)); o.scale.z = sx; o.position.set(sx * 0.09, 0.03, -0.01); o.rotateOnAxis(new THREE.Vector3(0, 1, 0), -sx * 0.22); o.castShadow = true; hd.add(o); }
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.26, 10), marfim); p.position.set(sx * 0.055, -0.05, 0.16); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), noHd(new THREE.Vector3(sx * 0.25, -0.35, 1))); p.translateY(0.12); hd.add(p); }   /* presas e orelhas grandes */
    const bz = M('#9a7a44', 0.4, 0.6), tt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.01, 0.11), bz); tt.position.set(0, 0.1, 0.07); tt.rotation.x = 0.2; hd.add(tt); for (const sx of [-1, 1]) { const fb = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.014, 0.11), ouro); fb.position.set(sx * 0.043, 0.102, 0.07); fb.rotation.x = 0.2; hd.add(fb); } const bo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ouro); bo.position.set(0, 0.108, 0.07); hd.add(bo); }   /* testeira de metal */
  const anel = z => R.tronco.reduce((u, v) => Math.abs(v[0] - z) < Math.abs(u[0] - z) ? v : u), q = anel(0.0), topo = q[1] + q[3];
  if (typeof cavCapa === 'function') { const A = R.tronco.filter(v => v[0] >= -0.45 && v[0] <= 0.4); cavCapa(R.coluna, A, 1.04, -0.3, Math.PI + 0.3, couro, 20); for (const z of [-0.3, -0.1, 0.1, 0.3]) { const a = anel(z); for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.08, 0.08), aco); pl.position.set(sx * a[2] * 1.05, a[1] + a[3] * 0.25, z); R.coluna.add(pl); } } }   /* couro com placas */
  const T = new THREE.Group(); T.position.set(0, topo + 0.01, -0.02); R.coluna.add(T); const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.36), madeira); T.add(base); const cobre = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.44), pano); cobre.position.y = -0.02; T.add(cobre);
  for (const [x, z] of [[-0.16, -0.17], [0.16, -0.17], [-0.16, 0.17], [0.16, 0.17]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), madeira); p.position.set(x, 0.1, z); T.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), ouro); b.position.set(x, 0.21, z); T.add(b); }
  for (const [w, d, x, z] of [[0.34, 0.012, 0, -0.17], [0.34, 0.012, 0, 0.17], [0.012, 0.34, -0.16, 0], [0.012, 0.34, 0.16, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), madeira); r.position.set(x, 0.06, z); T.add(r); const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), ouro); f.position.set(x, 0.115, z); T.add(f); }   /* torre: estacas, paredes e friso dourado */
  for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.09, 0.02), M(k % 2 ? '#e0b040' : '#8a1c1c')); fr.position.set(sx * 0.215, -0.07, -0.18 + k * 0.06); T.add(fr); }   /* franjas do pano */
  R._torre = T; }
/* o cavaleiro senta no piso da torre, não na altura da sela de um cavalo */
if (typeof Nae !== 'undefined' && typeof cavRiderPoe === 'function') Nae.gancho('cavRiderPoe', 'montaria.torre', function (next, R, E, ...a) { const v = next(R, E, ...a); try { if (R && R._torre && E && E.R && E.R.root) E.R.root.position.y += R._torre.position.y + 0.025 - CVR.sela; } catch (e) {} return v; }, 44134);
if (typeof Nae !== 'undefined' && typeof buildHorse === 'function') Nae.gancho('buildHorse', 'montaria.elefante', function (next, pel, raca) { const R = next(pel, raca); try { if ((CAV.racas[R.raca] || {}).elefante) cavElefante(R); } catch (e) { console.warn('elefante', e); } return R; }, 44126);

/* ================= SERVIDOR ================= */
const cvVagas = p => cvDe(p).reduce((n, h) => n + ((CVRACA[cvRaca(h)] || {}).vagas || 1), 0);
/* no trote, quem está na frente cai */
function cvElTick(now) { const L = cvRec(); if (!L || !S.cvR) return; for (const h of Object.values(L.h)) { if (cvRaca(h) !== 'elefante' || h.est !== 'solto') continue; const r = S.cvR[h.id]; if (!r) continue; if ((r.n | 0) < 2 || !r.rider) { r._ex = r.x; r._ey = r.y; continue; } const q = S.players[r.rider]; if (!q) continue;
    const mx = r.x - (r._ex == null ? r.x : r._ex), my = r.y - (r._ey == null ? r.y : r._ey), ml = Math.hypot(mx, my); r._ex = r.x; r._ey = r.y; if (ml < 0.01) continue; const ux = mx / ml, uy = my / ml;   /* a frente é para onde ele andou desde o último ciclo */
    const frente = (x, y) => { const ax = x - r.x, ay = y - r.y, d = Math.hypot(ax, ay); if (d > CVEL.frente || d < 0.2) return false; return (ax * ux + ay * uy) / d > 0.5; };
    for (const p of Object.values(S.players)) { if (p === q || p.downed || (p.fl || 0) || now < (p._elCd || 0) || !frente(p.x, p.y)) continue; p._elCd = now + CVEL.cd; if (typeof flingPlayer === 'function') flingPlayer(p, r.x, r.y, CVEL.derruba); p.knockUntil = now + 1500; try { damagePlayer(p, rint(CVEL.dano[0], CVEL.dano[1]), null, 0); } catch (e) { } tell(p, '🐘 O elefante te derrubou!'); }
    for (const m of Object.values(S.monsters || {})) { if (m.dead || now < (m._elCd || 0) || !frente(m.x, m.y)) continue; m._elCd = now + CVEL.cd; const M0 = typeof MON !== 'undefined' && MON[m.type]; if (typeof knockMon === 'function') { if (M0 && (M0.boss || (M0.rad || 0) > 0.8)) { m.stunUntil = Math.max(m.stunUntil || 0, now + 500); } else knockMon(m, r, now); } }
    for (const n of Object.values(S.npcs || {})) { if (n.dead || n.downed || n.transient || (n.fl || 0) || now < (n._elCd || 0) || !frente(n.x, n.y)) continue; n._elCd = now + CVEL.cd; if (typeof npcDamage === 'function') try { npcDamage(n, rint(CVEL.dano[0], CVEL.dano[1]), q); } catch (e) { } } } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'montaria.elefante', function (next, now) { const r = next(now); try { cvElTick(now_()); } catch (e) { if (!S._cvElErr) { S._cvElErr = 1; console.warn('elefante', e); } } return r; }, 44127);
  /* 2 vagas no Estábulo; sem barda, manta nem sela comum */
  if (typeof cvMsg === 'function') Nae.gancho('cvMsg', 'montaria.elefante', function (next, p, m) { try { const L = cvRec(), h = m && m.id && L && L.h[m.id];
      if (m && m.a === 'comprar') { const nova = (CVRACA[m.raca] || {}).vagas || 1; if (cvVagas(p) + nova > CAVJ.max) { tell(p, nova > 1 ? 'O elefante ocupa duas vagas: o seu estábulo não tem lugar.' : 'O estábulo guarda no máximo ' + CAVJ.max + ' cavalos seus (o elefante conta como dois).'); return; } }
      if (h && cvRaca(h) === 'elefante' && ['barda', 'manta', 'bdp', 'mtp'].includes(m.a)) { tell(p, '🐘 O elefante já vem com a proteção de couro e placas e com a torre: não usa barda nem manta.'); return; } } catch (e) { } return next(p, m); }, 44128);
  if (typeof a26Msg === 'function') Nae.gancho('a26Msg', 'montaria.elefante', function (next, p, m) { const L = cvRec(), h = L && m && L.h[m.id]; if (h && cvRaca(h) === 'elefante' && (m.a === 'a26equipa' || m.a === 'a26desequipa')) { tell(p, '🐘 O elefante não usa sela nem alforje: leva a torre.'); return true; } return next(p, m); }, 44129);
  /* a proteção de couro e placas do elefante: 35% menos dano */
  if (typeof cvFere === 'function') Nae.gancho('cvFere', 'montaria.elefante', function (next, h, parte, dano, ...r) { return next(h, parte, h && cvRaca(h) === 'elefante' ? dano * CVRACA.elefante.protege : dano, ...r); }, 44130); }

/* ================= CLIENTE ================= */
/* só passo e trote */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof cavVelTopo === 'function') Nae.gancho('cavVelTopo', 'montaria.elefante', function (next) { let v = next(); try { const o = cavMinhaRaca(); if ((CVRACA[o.raca] || {}).semGalope && v > CAVJ.vel[2] * CVRACA[o.raca].vel) v = CAVJ.vel[2] * CVRACA[o.raca].vel; } catch (e) { } return v; }, 44131);
  if (typeof cavShift === 'function') Nae.gancho('cavShift', 'montaria.elefante', function (next) { const r = next(); try { if ((CVRACA[cavMinhaRaca().raca] || {}).semGalope && G.cav.nivel > 2) { G.cav.nivel = 2; if (typeof cavHud === 'function') cavHud(); } } catch (e) { } return r; }, 44132); }
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.mar_merc) NPC_DIALOG.mar_merc.opts.splice(4, 0, ['🐘 Comprar um elefante de guerra (' + CVR2.elefante.preco.toLocaleString('pt-BR') + ')', { a: 'cvhano', r: 'elefante' }]);
