// ============================================================
//  INVENTÁRIO, ETAPA 3 (v1.258): PEÇAS DE ARMADURA
//  19 formas em 5 espaços (cabeça, tronco, pernas, pés, mãos), de pano, couro, malha, ferro e aço. A peça equipada sempre
//  aparece: a skin passa a ser só rosto, cabelo, corpo e cores; a armadura que vinha na skin sai. Sem peça no tronco o
//  herói fica de roupa de baixo (camisa e calção de linho), nunca nu. Todos vestem tudo.
//  Ao entrar numa guilda (e, para quem já tinha vocação, na primeira entrada depois desta versão) o herói recebe o kit:
//  Cavaleiro: cota de malha, elmo aberto, grevas de ferro · Arqueiro: corselete, perneiras, luvas, gorro e botas de couro ·
//  Mago: manto de mago, capuz e sapatos de pano. Pano e couro se compram na Alfaiataria; malha e ferro, na Forja e na Armaria.
//  A proteção por peça, o peso que cansa e o desgaste entram na etapa 4; até lá vale a proteção da vocação.
// ============================================================
const PCA = { esp: ['cabeca', 'tronco', 'pernas', 'pes', 'maos'], nomeEsp: { cabeca: 'Cabeça', tronco: 'Tronco', pernas: 'Pernas', pes: 'Pés', maos: 'Mãos' },
  mat: { pano: { n: 'pano', prot: 0.10, kg: 0.5, preco: 20 }, couro: { n: 'couro', prot: 0.20, kg: 1, preco: 45 }, malha: { n: 'malha', prot: 0.30, kg: 2, preco: 70 }, ferro: { n: 'ferro', prot: 0.45, kg: 2.5, preco: 90 }, aco: { n: 'aço', prot: 0.55, kg: 2.5, preco: 160 } },
  cor: { pano: '#b0a080', couro: '#5e4226', malha: '#70757c', ferro: '#959aa2', aco: '#d2d6de', linho: '#c2b698', linho2: '#a89a78' },
  kit: { knight: ['pc_cota', 'pc_elmo_aberto', 'pc_grevas'], archer: ['pc_corselete', 'pc_perneiras', 'pc_luvas_couro', 'pc_gorro', 'pc_botas'], mage: ['pc_manto', 'pc_capuz', 'pc_sapatos'] },   /* botas e sapatos entram no kit para ninguém ficar descalço */
  /* chave: [espaço, material, nome, ícone] — a ordem dentro de cada espaço vira o código do desenho (não mudar; só acrescentar no fim) */
  p: { pc_capuz: ['cabeca', 'pano', 'Capuz de Pano', '🧢'], pc_gorro: ['cabeca', 'couro', 'Gorro de Couro', '🧢'], pc_elmo_aberto: ['cabeca', 'ferro', 'Elmo Aberto', '⛑'], pc_elmo_nasal: ['cabeca', 'ferro', 'Elmo de Nasal', '⛑'], pc_elmo_fechado: ['cabeca', 'ferro', 'Elmo Fechado', '⛑'], pc_elmo_fechado_aco: ['cabeca', 'aco', 'Elmo Fechado de Aço', '⛑'],
    pc_gibao: ['tronco', 'pano', 'Gibão Acolchoado', '🥋'], pc_manto: ['tronco', 'pano', 'Manto de Mago', '🥋'], pc_corselete: ['tronco', 'couro', 'Corselete de Couro', '🦺'], pc_cota: ['tronco', 'malha', 'Cota de Malha', '🦺'], pc_peitoral: ['tronco', 'ferro', 'Peitoral de Placas', '🛡️'], pc_peitoral_aco: ['tronco', 'aco', 'Peitoral de Placas de Aço', '🛡️'],
    pc_calcas: ['pernas', 'pano', 'Calças de Pano', '👖'], pc_perneiras: ['pernas', 'couro', 'Perneiras de Couro', '👖'], pc_coxotes: ['pernas', 'malha', 'Coxotes de Malha', '👖'],
    pc_sapatos: ['pes', 'pano', 'Sapatos de Pano', '👞'], pc_botas: ['pes', 'couro', 'Botas de Couro', '🥾'], pc_grevas: ['pes', 'ferro', 'Grevas de Ferro', '🥾'], pc_grevas_aco: ['pes', 'aco', 'Grevas de Aço', '🥾'],
    pc_luvas: ['maos', 'pano', 'Luvas de Pano', '🧤'], pc_luvas_couro: ['maos', 'couro', 'Luvas de Couro', '🧤'], pc_manoplas: ['maos', 'ferro', 'Manoplas de Ferro', '🧤'], pc_manoplas_aco: ['maos', 'aco', 'Manoplas de Aço', '🧤'] } };
PCA.porEsp = {}; for (const e of PCA.esp) PCA.porEsp[e] = Object.keys(PCA.p).filter(k => PCA.p[k][0] === e);
function pcaDobro(e) { return e === 'tronco' || e === 'pernas' ? 2 : 1; }
if (typeof LOOT !== 'undefined') for (const [k, [e, m, n, ic]] of Object.entries(PCA.p)) { const M = PCA.mat[m], d = pcaDobro(e);
  LOOT[k] = { name: n, price: M.preco * d, icon: ic, color: PCA.cor[m], kg: M.kg * d, peca: e, desc: 'Peça de ' + PCA.nomeEsp[e].toLowerCase() + ', de ' + M.n + '. Vista pela aba Inventário (TAB): clique no espaço ' + PCA.nomeEsp[e] + '. Aparece no corpo e não ocupa a mochila enquanto vestida.' }; }
if (typeof IVE !== 'undefined') for (const e of PCA.esp) if (!IVE.unicos.includes(e)) IVE.unicos.push(e);
/* código do desenho: um caractere por espaço (0 = nada; 1.. = posição da peça no espaço). Com alguma peça depois da 35ª, dois
   caracteres por espaço (v1.365.0): cabem 1.295 peças, e os códigos antigos continuam valendo */
function pcaCode(eq) { const N = PCA.esp.map(e => (eq && eq[e] ? PCA.porEsp[e].indexOf(eq[e]) : -1) + 1), g = N.some(n => n > 35); return N.map(n => g ? n.toString(36).padStart(2, '0') : n.toString(36)).join(''); }
/* o mesmo código sem a peça da cabeça (para beijar) */
const pcaSemCabeca = c => { c = String(c || ''); return c.length === 2 * PCA.esp.length ? '00' + c.slice(2) : '0' + c.slice(1); };
function pcaDeCode(code) { const o = {}, c = String(code || ''), g = c.length === 2 * PCA.esp.length ? 2 : 1; PCA.esp.forEach((e, n) => { const i = parseInt(c.substr(n * g, g) || '0', 36) - 1; if (i >= 0 && PCA.porEsp[e][i]) o[e] = PCA.porEsp[e][i]; }); return o; }
function pcaTem(p) { const E = p && p.eq; return !!(E && PCA.esp.some(e => E[e])); }
/* o que os outros veem: vocação sempre mostra as peças (sem nenhuma, a roupa de baixo); de roupa casual, a casual */
function pcaVis(p) { if (!p || !p.eq || !p.eq.v) return ''; if (p.outfit === 'cas' && (p.voc !== 0 || !pcaTem(p))) return ''; return pcaCode(p.eq); }

/* ---------- aparência: a ficha da skin perde a armadura e ganha as peças ---------- */
function pcaLook(L, code, sobre) { const T = typeof tone === 'function' ? tone : (h => h), P = pcaDeCode(code), C = PCA.cor, m = k => PCA.p[k][1], cor = k => C[m(k)];
  if (sobre) L.pcaOn = 1; else Object.assign(L, { pcaOn: 1, head: 'none', pauldron: null, pattern: null, extra: null, mglove: false, quiver: L.quiver, armor: 'tunic', body: T(C.linho), body2: T(C.linho2), legs: T(C.linho2), boots: L.skin, gloveC: null, nasal: 0, greave: null, helmHand: null, openFace: false, kimonoC: null, gi: null, obi: null, furisode: false });
  if (!sobre && (!L.hair || L.hairStyle === 'bald')) { /* quem escondia a cabeça no elmo ganha cabelo curto */ if (!L.hair) L.hair = T('#4a3424'); if (!L.hairStyle || L.hairStyle === 'bald') L.hairStyle = L.hairStyle || 'short'; }
  const t = P.tronco;
  if (t === 'pc_gibao') Object.assign(L, { armor: 'vest', body: T('#a8946c'), body2: T('#8a7650') });
  else if (t === 'pc_manto') Object.assign(L, { armor: 'robe', body: L.accent || T('#3a3a5a'), body2: T('#2a2620'), legs: L.accent || T('#3a3a5a') });
  else if (t === 'pc_corselete') Object.assign(L, { armor: 'leather', body: T('#6a4a2a'), body2: T('#46301c') });
  else if (t === 'pc_cota') Object.assign(L, { armor: 'plate', body: T(C.malha), body2: T('#3e2c1c'), pattern: 'scales' });
  else if (t === 'pc_peitoral' || t === 'pc_peitoral_aco') Object.assign(L, { armor: 'plate', body: T(cor(t)), body2: T('#3e2c1c'), pauldron: 'round' });
  const pe = P.pernas; if (pe) L.legs = T(pe === 'pc_calcas' ? '#6a6048' : pe === 'pc_perneiras' ? '#5a3e24' : C.malha); else if (t === 'pc_manto') L.legs = L.body;
  const pz = P.pes; if (pz) { L.boots = T(pz === 'pc_sapatos' ? '#5a4a38' : pz === 'pc_botas' ? '#3b2a1f' : cor(pz)); if (m(pz) === 'ferro' || m(pz) === 'aco') L.greave = cor(pz); }
  const ma = P.maos; if (ma) L.gloveC = ma === 'pc_luvas' ? '#b8a888' : ma === 'pc_luvas_couro' ? '#5a3e24' : cor(ma);
  const c = P.cabeca;
  if (c === 'pc_capuz') Object.assign(L, { head: 'hood', headTone: L.accent || T('#5a4a3a') });
  else if (c === 'pc_gorro') Object.assign(L, { head: 'cap', headTone: T('#5e4226') });
  else if (c === 'pc_elmo_aberto') Object.assign(L, { head: 'helm', headTone: T(C.ferro) });
  else if (c === 'pc_elmo_nasal') Object.assign(L, { head: 'helm', headTone: T(C.ferro), nasal: 1 });
  else if (c === 'pc_elmo_fechado' || c === 'pc_elmo_fechado_aco') Object.assign(L, { head: 'greathelm', headTone: T(cor(c)), plume: L.accent || L.plume });
  return L; }
function pcaSufixo(e) { return e && e.pcs ? '~p' + e.pcs : ''; }
/* acabamentos presos ao corpo: luvas, nasal do elmo e grevas */
function pcaAcaba(R, L) { if (typeof THREE === 'undefined' || !R) return; const M = (hex, metal) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).convertSRGBToLinear(), roughness: metal ? 0.4 : 0.85, metalness: metal ? 0.75 : 0 }), metal = hex => hex === PCA.cor.ferro || hex === PCA.cor.aco;
  if (L.gloveC) for (const A of [R.A, R.B]) { if (!A || !A.hand) continue; const g = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), M(L.gloveC, metal(L.gloveC))); g.scale.set(1, 1.15, 1); A.hand.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.09, 10), M(L.gloveC, metal(L.gloveC))); p.position.set(0, 0.06, 0); A.hand.add(p); }
  if (L.nasal && R.head) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.016), M(PCA.cor.ferro, 1)); n.position.set(0, 0.02, 0.118); R.head.add(n); }
  if (L.greave) for (const Lg of [R.LA, R.LB]) { if (!Lg || !Lg.kn) continue; const g = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.26, 10), M(L.greave, 1)); g.position.set(0, -0.17, 0.008); Lg.kn.add(g); const j = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(L.greave, 1)); j.position.set(0, 0, 0.03); Lg.kn.add(j); } }

/* ---------- servidor ---------- */
function pcaKit(p) { if (!p || p.voc === 0 || !PCA.kit[p.cls]) return false; if (p.voc == null && !(p.lvl > 1)) return false; p.feats = p.feats || {}; if (p.feats.pck) return false; p.feats.pck = 1; const E = ivRec(p), dados = [];
  for (const k of PCA.kit[p.cls]) { const e = PCA.p[k][0]; p.inv[k] = (p.inv[k] || 0) + 1; if (!E[e]) E[e] = k; dados.push(PCA.p[k][2].toLowerCase()); }
  tell(p, '🛡 Kit da guilda: ' + dados.join(', ') + '. Já está vestido; veja e troque em TAB → Inventário. A armadura agora são peças: o que você veste é o que aparece.'); sendStat(p); ivManda(p); return true; }

if (typeof Nae !== 'undefined') {
  /* o espaço aceita a peça certa */
  if (typeof ivPode === 'function') Nae.gancho('ivPode', 'pecas.espaco', function (next, p, s, k) { if (PCA.esp.includes(s)) return !!(p && PCA.p[k] && PCA.p[k][0] === s && (p.inv || {})[k] > 0); return next(p, s, k); }, 510);
  if (typeof S !== 'undefined') {
    if (typeof pinfo === 'function') Nae.gancho('pinfo', 'pecas.vis', function (next, p) { const o = next(p); try { o.pcs = pcaVis(p); } catch (e) { } return o; }, 505);
    /* mudou a peça: a ficha pública vai de novo para todos */
    if (typeof ivManda === 'function') Nae.gancho('ivManda', 'pecas.vis', function (next, p) { const antes = p._pcs; const r = next(p); try { const v = pcaVis(p); if (antes !== v) { p._pcs = v; Net.toAll({ t: 'pinfo', p: pinfo(p) }); } } catch (e) { } return r; }, 510);
    if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'pecas.kit', function (next, from, m) { const p0 = S.players[from], voc0 = p0 ? p0.voc : null, out0 = p0 ? p0.outfit : null; const r = next(from, m);
      try { const p = S.players[from]; if (p && m) { if (m.t === 'hello') { try { const voc = p.voc != null ? p.voc : (m.lvl ? (m.voc === 0 ? 0 : 1) : 0); if (voc !== 0) pcaKit(p); } catch (e) { }   /* v1.260.1: nesta hora o jogo ainda não marcou o herói novo como plebeu (isso vem logo depois): sem a conta, o plebeu ganhava o kit do Cavaleiro */ setTimeout(() => { try { const q = S.players[from]; if (q) { if (!pcaKit(q)) ivManda(q); } } catch (e) { } }, 1300); } else if (voc0 === 0 && p.voc !== 0) pcaKit(p); else if (out0 !== p.outfit) ivManda(p); } } catch (e) { } return r; }, 500);
    /* lojas: pano e couro na Alfaiataria; malha e ferro na Forja e na Armaria (o aço só se fabrica ou se acha) */
    if (typeof TRADE !== 'undefined') { const poe = (tk, mats, q) => { const T0 = TRADE[tk]; if (!T0 || !T0.sell) return; for (const [k, v] of Object.entries(PCA.p)) if (mats.includes(v[1]) && T0.sell[k] == null) T0.sell[k] = q; };
      poe('st_tailor', ['pano', 'couro'], 2); poe('smith', ['malha', 'ferro'], 1); for (const tk of Object.keys(TRADE)) if (/arm/.test(tk) && tk !== 'smith') poe(tk, ['malha', 'ferro'], 2); } }
  /* cliente */
  if (typeof G !== 'undefined') {
    if (typeof heroLook === 'function') Nae.gancho('heroLook', 'pecas.look', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { const pt = String(skinId || '').split('~').find(x => /^p(?:[0-9a-z]{5}){1,2}$/.test(x)); if (pt) pcaLook(L, pt.slice(1), String(skinId).split('~').includes('o')); } catch (e) { } return L; }, 510);
    if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'pecas.pose', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.pcs) { P.pc = e.pcs; if (e.voc === 0 && P.cas) P.pcO = 1; else delete P.cas; delete P.nh; }   /* lista 41: o plebeu fica com a roupa dele e só ganha as peças por cima */ } catch (er) { } return P; }, 8210);
    if (typeof heroSprite3D === 'function') Nae.gancho('heroSprite3D', 'pecas.sprite', function (next, cls, skin, color, P) { if (P && P.pc && !P.uni) skin = String(skin) + '~p' + P.pc + (P.pcO ? '~o' : ''); return next(cls, skin, color, P); }, 510);
    if (typeof buildHumanoid === 'function') Nae.gancho('buildHumanoid', 'pecas.acaba', function (next, L, opts) { const R = next(L, opts); try { if (L && L.pcaOn) pcaAcaba(R, L); } catch (e) { } return R; }, 510);
    if (typeof epicHero === 'function') Nae.gancho('epicHero', 'pecas.semEnfeite', function (next, R, L, S0, skin) { if (L && L.pcaOn) return; return next(R, L, S0, skin); }, 510);   /* os enfeites da armadura da skin saem com ela */
    /* a tela: cabeça, tronco, pernas, pés e mãos viram espaços de verdade */
    if (typeof invqEstado === 'function') Nae.gancho('invqEstado', 'pecas.tela', function (next, me) { const E = next(me); try { const Q = typeof ivEu === 'function' ? ivEu() : null; if (Q) { const cas = !!((me.stb | 0) & INVQ.cas) && me.voc !== 0;
        for (const e of PCA.esp) { const k = Q[e], vazio = e === 'tronco' ? 'Roupa de baixo' : e === 'pes' ? 'Descalço' : 'Nada'; E[e] = { t: k && PCA.p[k] ? PCA.p[k][2] : vazio, vazio: !k, on: 1, faz: () => ivEscolher(e, 0), dica: (k && PCA.p[k] ? 'De ' + PCA.mat[PCA.p[k][1]].n + '. ' : '') + 'Clique para escolher a peça de ' + PCA.nomeEsp[e].toLowerCase() + (cas ? '. Você está de roupa casual: as peças aparecem quando vestir a armadura (seção Roupa).' : '. A peça vestida aparece no corpo e não ocupa a mochila.') }; } } } catch (e) { } return E; }, 510); } }
