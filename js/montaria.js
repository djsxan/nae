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
        for (const c of msg.h || []) { const h = L.h[c.id]; if (h) { c.bdp = Object.keys((h.tem || {}).bdp || {}); c.mtp = Object.keys((h.tem || {}).mtp || {}); c.bardaK = h.barda; c.mantaK = h.manta; } } } } catch (e) { } return o.call(this, id, msg); }; try { return next(p); } finally { Net.toOne = o; } }, 44116); }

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
