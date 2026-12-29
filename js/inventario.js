// ============================================================
//  INVENTÁRIO E EQUIPAMENTO (plano de 05/12, 5 etapas)
//  ETAPA 1 (v1.257): a tela. Dentro da aba Inventário (TAB ou I), acima da grade da mochila, o herói aparece com os
//  espaços de equipamento em volta. Nesta etapa os espaços mostram e comandam o que o jogo já tem: arma na mão (clique
//  troca; botão saca e guarda), escudo, capa, roupa (armadura da vocação ou casual), elmo, mochila, ferramentas e o
//  amuleto. Os espaços das etapas seguintes (pernas, pés, mãos, anéis, cinto, armas guardadas, escondido) já aparecem,
//  apagados, com a explicação de quando chegam.
// ============================================================
const INVQ = { cas: 2097152,
  esp: [['cabeca', 'Cabeça', '⛑'], ['tronco', 'Tronco', '🥋'], ['pernas', 'Pernas', '👖'], ['pes', 'Pés', '🥾'], ['maos', 'Mãos', '🧤'],
    ['costas', 'Costas', '🧥'], ['principal', 'Mão principal', '🗡️'], ['secundaria', 'Mão secundária', '🛡️'], ['amuleto', 'Amuleto', '🧿'], ['anel1', 'Anel', '💍'], ['anel2', 'Anel', '💍']],
  baixo: [['cinto', 'Cinto de uso rápido', '🧪', 4], ['armas', 'Armas guardadas', '⚔️', 3], ['ferr', 'Ferramentas', '⛏', 4], ['escondido', 'Escondido', '🥷', 1], ['mochila', 'Mochila', '🎒', 1]] };
function invqEstilo() { if (typeof document === 'undefined' || document.getElementById('invq-css')) return; const s = document.createElement('style'); s.id = 'invq-css';
  s.textContent = '#inv-eq{display:grid;grid-template-columns:1fr 150px 1fr;gap:6px 10px;margin:4px 0 8px;align-items:start}#inv-eq .iq-col{display:flex;flex-direction:column;gap:5px}#inv-eq .iq-doll{grid-row:1;grid-column:2;display:flex;flex-direction:column;align-items:center;gap:4px}#inv-eq canvas{width:150px;height:190px;border-radius:8px;background:radial-gradient(#33281c,#120d08);box-shadow:inset 0 0 0 1px #5a4424}' +
    '.iq-s{display:flex;align-items:center;gap:7px;min-height:38px;padding:3px 7px;border-radius:6px;background:radial-gradient(#2e241a,#140e09);box-shadow:inset 0 0 0 1px #4a3820;font-size:12.5px;line-height:1.15;color:#d8ccb4;text-align:left;border:0;width:100%;font-family:inherit}.iq-s i{font-style:normal;font-size:19px;width:24px;text-align:center;flex:none}.iq-s b{display:block;color:#f0d890;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase}.iq-s.on{box-shadow:inset 0 0 0 1px #8a6a2a;cursor:pointer}.iq-s.on:hover{box-shadow:inset 0 0 0 2px #e8c870}.iq-s.off{opacity:.42}' +
    '#inv-eq .iq-baixo{grid-column:1 / 4;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:5px}.iq-mini{font-size:11px;opacity:.8}.iq-btn{font:600 11px Alegreya Sans,sans-serif;padding:3px 8px;border-radius:5px;border:1px solid #8a6a2a;background:#2a2016;color:#f0d890;cursor:pointer}';
  document.head.appendChild(s); }
function invqArmas(me) { try { return Object.keys(WEAPONS).filter(w => wpnHas(me, w)); } catch (e) { return []; } }
function invqArmaAtual(me) { try { const own = invqArmas(me); if (!plArm(me)) return null; return me.wpn && own.includes(me.wpn) ? me.wpn : (own.includes(WPN_DEF[me.cls]) ? WPN_DEF[me.cls] : own[0]) || null; } catch (e) { return null; } }
/* o que cada espaço mostra hoje: { t: texto, on: clicável, faz: ação, dica } ou null (vazio) */
function invqEstado(me) { const inv = me.inv || {}, E = {}, cas = !!((me.stb | 0) & INVQ.cas) || me.voc === 0, arma = invqArmaAtual(me), W = arma && WEAPONS[arma], own = invqArmas(me);
  const elmo = typeof helmSkin === 'function' && me.voc !== 0 && !cas && helmSkin(me.cls, me.skin);
  E.cabeca = elmo ? { t: 'Elmo da armadura', on: 1, faz: () => roupaSend('helm'), dica: 'Clique: tirar ou pôr o elmo.' } : { t: 'Nada', vazio: 1, dica: 'Elmos, capuzes e gorros chegam com as peças de armadura.' };
  E.tronco = me.voc === 0 ? { t: 'Roupa comum', dica: 'A armadura vem com a guilda.' } : { t: cas ? 'Roupa casual' : 'Armadura de ' + ({ knight: 'cavaleiro', archer: 'arqueiro', mage: 'mago' }[me.cls] || 'vocação'), on: 1, faz: () => roupaSend('wear'), dica: cas ? 'Clique: vestir a armadura da vocação.' : 'Clique: vestir a roupa casual (não protege).' };
  E.costas = me.ck && typeof CLOAKS !== 'undefined' && CLOAKS[me.ck] ? { t: CLOAKS[me.ck].n, on: 1, faz: () => Net.send({ t: 'use', k: CLOAKS[me.ck].k }), dica: 'Clique: tirar a capa.' } : { t: 'Sem capa', vazio: 1, dica: Object.keys(inv).some(k => typeof CLOAK_BY_ITEM !== 'undefined' && CLOAK_BY_ITEM[k]) ? 'Clique numa capa da mochila para vestir.' : 'Capas se compram na Alfaiataria.' };
  E.principal = W ? { t: W.n + (me.shea ? ' (guardada)' : ' (na mão)'), on: own.length > 1, faz: () => Net.send({ t: 'wpn' }), dica: (own.length > 1 ? 'Clique: passa para a próxima arma que você tem (tecla O). ' : '') + 'G saca e guarda.', saca: 1 } : { t: 'Punhos', vazio: 1, dica: 'Sem arma: o Oren dá uma adaga na Travessia; as guildas dão a arma da vocação.' };
  E.secundaria = me.cls === 'knight' && me.voc !== 0 && W && !W.two ? { t: 'Escudo' + (me.shp != null && me.shp < 100 ? ' (' + Math.round(me.shp) + '%)' : ''), dica: 'Vem com a arma de uma mão do Cavaleiro.' } : { t: W && W.two ? 'Ocupada (arma de duas mãos)' : 'Livre', vazio: 1, dica: 'Escudo, tocha ou segunda arma: chega com as peças.' };
  E.amuleto = inv.amulet_luck > 0 ? { t: 'Amuleto da Sorte', dica: 'Por enquanto vale só de estar na mochila.' } : { t: 'Nenhum', vazio: 1, dica: 'Amuletos e anéis ganham efeito numa etapa seguinte.' };
  for (const k of ['pernas', 'pes', 'maos', 'anel1', 'anel2']) E[k] = { t: 'Em breve', off: 1, dica: 'Este espaço chega com as peças de armadura e as joias.' };
  const P = me.pk && typeof PACK_SIZES !== 'undefined' && PACK_SIZES[me.pk.sz]; E.mochila = P ? { t: P.n, on: 1, faz: () => packJanela(), dica: 'Clique: trocar, dobrar ou largar a mochila. A tecla B larga no chão.' } : { t: 'Sem mochila (bolsos)', vazio: 1, on: 1, faz: () => packJanela(), dica: 'Clique: pôr uma mochila nas costas.' };
  const ferr = Object.keys(inv).filter(k => inv[k] > 0 && LOOT[k] && LOOT[k].tool).slice(0, 4); E.ferr = { lista: ferr.map(k => LOOT[k].icon + ' ' + LOOT[k].name), t: ferr.length ? '' : 'Nenhuma', vazio: !ferr.length, dica: 'Ferramentas na mochila. Vão aparecer penduradas no corpo numa etapa seguinte.' };
  const outras = own.filter(w => w !== arma).slice(0, 3); E.armas = { lista: outras.map(w => WEAPONS[w].icon + ' ' + WEAPONS[w].n), t: outras.length ? '' : 'Nenhuma', vazio: !outras.length, dica: 'As outras armas que você tem. Clique na mão principal (ou O) para trocar.' };
  E.cinto = { t: 'Em breve', off: 1, dica: 'Quatro itens de uso rápido em Alt + 1 a 4.' }; E.escondido = { t: 'Em breve', off: 1, dica: 'Um item pequeno que só aparece numa revista.' };
  const Q = typeof ivEu === 'function' ? ivEu() : null; if (Q) { const nm = (sl, k) => ivNome(sl, k);
    E.armas = { chips: Q.armas.map(k => nm('armas', k)), max: IVE.armas, dica: 'Armas guardadas: aparecem no corpo (cintura e costas). Clique num gancho para pôr ou tirar. O (ou a mão principal) troca a arma da mão por uma destas.' };
    E.ferr = { chips: Q.ferr.map(k => nm('ferr', k)), max: IVE.ferr, dica: 'Ferramentas penduradas na cintura: aparecem no corpo e não ocupam a mochila. Clique num gancho para pôr ou tirar.' };
    E.cinto = { chips: Q.cinto.map(k => nm('cinto', k) + ' ×' + (IVE.pots[k] ? ((me.pots || {})[k] || 0) : (inv[k] || 0))), max: IVE.cinto, dica: 'Uso rápido: comida, bebida, poção e bandagem. Alt + 1 a 4 usa na hora. Não ocupa a mochila.' };
    for (const [u, vazio, dica] of [['amuleto', 'Nenhum', 'Amuleto: não aparece no corpo; só uma revista mostra.'], ['anel1', 'Nenhum', 'Anel: não aparece no corpo; só uma revista mostra.'], ['anel2', 'Nenhum', 'Anel: não aparece no corpo; só uma revista mostra.'], ['escondido', 'Vazio', 'Um item pequeno (até 0,6 kg) escondido na bota: ladrão não leva e só uma revista acha.']]) E[u] = { t: Q[u] ? nm(u, Q[u]) : vazio, vazio: !Q[u], on: 1, faz: () => ivEscolher(u, 0), dica: dica + ' Clique para escolher.' }; }
  return E; }
function invqDoll(cv, me) { try { const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = false; const e = Object.assign({}, me, { dir: G.dollDir ?? 1, walking: false, running: false, sit: null, downed: false, hitAt: 0, fl: 0, rx: 0, ry: 0, _doll: 1, pkc: typeof packCodeOf === 'function' ? packCodeOf(me) : 0, sheaS: !!me.shea });   /* v1.336: sem isto o boneco nunca mostrava a mochila */
    ctx.save(); const k = 3.3 * cv.width / 150; ctx.translate(cv.width / 2, cv.height * 0.93); ctx.scale(k, k); drawHeroEntity(ctx, e, 0, 0, performance.now()); ctx.restore(); return true; } catch (er) { return false; } }
function invqTela(forca) { const me = G.me, grid = typeof document !== 'undefined' && document.getElementById('inv-grid'); if (!me || !grid) return; invqEstilo(); let d = document.getElementById('inv-eq'); if (d && !forca && G.invqK === invqChave(me)) { invqDoll(d.querySelector('canvas'), me); return; }   /* nada mudou: não redesenha (redesenhar fechava a escolha aberta a cada atualização do servidor) */ const E = invqEstado(me), info = document.getElementById('inv-info');
  if (!d) { d = document.createElement('div'); d.id = 'inv-eq'; const inv = document.getElementById('inv'), cab = inv && inv.querySelector('.gp-head'); if (cab && cab.parentNode === inv) inv.insertBefore(d, cab.nextSibling); else { const ref = document.getElementById('inv-pack') || grid; ref.parentNode.insertBefore(d, ref); } }   /* logo abaixo do título, antes da roupa e da grade */
  const slot = ([k, nome, ic]) => { const s = E[k] || { t: '—', off: 1 }; if (s.chips) { let h = ''; for (let i = 0; i < s.max; i++) h += '<button class="iq-btn iq-chip" data-eqs="' + k + '" data-eqi="' + i + '"' + (s.chips[i] ? '' : ' style="opacity:.55"') + '>' + (s.chips[i] || '+') + '</button> '; return '<div class="iq-s" data-iq="' + k + '"><i>' + ic + '</i><span><b>' + nome + '</b>' + h + '</span></div>'; } const corpo = s.lista && s.lista.length ? s.lista.join('<br>') : s.t; return '<button class="iq-s ' + (s.off ? 'off' : s.on ? 'on' : '') + '" data-iq="' + k + '"><i>' + ic + '</i><span><b>' + nome + '</b>' + (s.vazio ? '<span class="iq-mini">' + corpo + '</span>' : corpo) + '</span></button>'; };
  d.innerHTML = '<div class="iq-col">' + INVQ.esp.slice(0, 5).map(slot).join('') + '</div><div class="iq-doll"><canvas width="300" height="380" title="Clique para girar" style="cursor:pointer" onclick="G.dollDir=((G.dollDir ?? 1)+1)%8;invqDoll(this,G.me);setTimeout(()=>invqDoll(this,G.me),120)"></canvas>' + (E.principal.saca ? '<button class="iq-btn" data-iq="sacar">' + (me.shea ? 'Sacar a arma (G)' : 'Guardar a arma (G)') + '</button>' : '') + '</div><div class="iq-col">' + INVQ.esp.slice(5).map(slot).join('') + '</div><div class="iq-baixo">' + INVQ.baixo.map(slot).join('') + '</div><div id="iq-escolha" style="grid-column:1 / 4;min-height:22px;font-size:12.5px;line-height:1.9"></div>';
  d.querySelectorAll('[data-eqs]').forEach(b => b.onclick = ev => { ev.stopPropagation(); ivEscolher(b.dataset.eqs, +b.dataset.eqi); });
  invqDoll(d.querySelector('canvas'), me); G.invqK = invqChave(me); if (G.invqSel) { const q = G.invqSel; try { ivEscolher(q.s, q.i); } catch (e) { } }   /* a escolha que estava aberta continua aberta */
  d.querySelectorAll('[data-iq]').forEach(b => { const k = b.dataset.iq, s = E[k], nome = (INVQ.esp.concat(INVQ.baixo).find(q => q[0] === k) || [0, 'Arma'])[1];
    b.onmouseenter = () => { if (info) info.innerHTML = '<b>' + nome + '</b><br>' + (k === 'sacar' ? 'Saca ou guarda a arma. Guardada, o clique no chão anda; os punhos sobem com G.' : (s && s.dica) || ''); };
    if (b.tagName !== 'BUTTON') return; b.onclick = () => { if (k === 'sacar') { Net.send({ t: 'sheathe' }); } else if (s && s.on && s.faz) { s.faz(); if (IVE.unicos.includes(k)) return; } else return; setTimeout(() => { try { updateInv(); } catch (e) { } }, 650); }; }); }
function invqChave(me) { return [me.wpn, me.shea ? 1 : 0, me.ck | 0, (me.stb | 0) & INVQ.cas, me.pk && me.pk.sz + me.pk.sk, me.skin, me.cls, me.voc, Object.keys(me.inv || {}).length, Object.values(me.inv || {}).reduce((a, b) => a + (+b || 0), 0), JSON.stringify(G.eq || 0), JSON.stringify(me.pots || 0), me.gold | 0].join('|'); }
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof updateInv === 'function') {
  Nae.gancho('updateInv', 'inventario.tela', function (next) { const r = next(); try { invqTela(); } catch (e) { console.warn('inventário', e); } return r; }, 510);
  /* com a aba aberta, o boneco acompanha o que muda (arma sacada, capa, roupa) */
  if (typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { try { const d = document.getElementById('inv-eq'); if (!d || !G.me || !d.offsetParent) return; if (G.invqK !== invqChave(G.me)) invqTela(); else invqDoll(d.querySelector('canvas'), G.me); } catch (e) { } }, 700); }

// ============================================================
//  ETAPA 2 (v1.258): espaços de verdade. O herói guarda um registro de equipamento (p.eq), conferido pelo anfitrião e
//  salvo com o herói: 3 ganchos de arma (as armas guardadas aparecem no corpo), 4 ganchos de ferramenta (penduradas na
//  cintura), cinto de uso rápido (4 itens, Alt + 1 a 4), amuleto, 2 anéis e 1 espaço escondido. O que está equipado
//  continua sendo seu e deixa de ocupar lugar na mochila. Clique num espaço para escolher o que vai nele; clique de novo
//  para esvaziar. Trocar de arma (O ou a mão principal) roda entre a arma na mão e as dos ganchos.
// ============================================================
const IVE = { pots: { hp: ['🧪', 'Poção de Vida'], mp: ['🧪', 'Poção de Mana'], band: ['🩹', 'Bandagem'] }, armas: 3, ferr: 4, cinto: 4, listas: ['armas', 'ferr', 'cinto'], unicos: ['amuleto', 'anel1', 'anel2', 'escondido'], escondeKg: 0.6, joias: { amuleto: ['amulet_luck'], anel: ['goldring'] } };
function ivCinto(k) { return !!(LOOT[k] && ((typeof FOOD !== 'undefined' && FOOD[k]) || k === 'band' || /^elixir_|^potion|^tonico$|^tea$|^ale$|^wine$/.test(k))); }
function ivPode(p, s, k) { if (!p || !k) return false; const inv = p.inv || {};
  if (s === 'armas') return !!WEAPONS[k] && wpnHas(p, k) && plArm(p);
  if (s === 'cinto' && IVE.pots[k]) return !!(p.pots && p.pots[k] > 0);   /* poções e bandagens ficam no estojo, não na mochila */
  if (!(inv[k] > 0) || !LOOT[k]) return false;
  if (s === 'ferr') return !!LOOT[k].tool; if (s === 'cinto') return ivCinto(k); if (s === 'amuleto') return IVE.joias.amuleto.includes(k) || !!LOOT[k].amuleto; if (s === 'anel1' || s === 'anel2') return IVE.joias.anel.includes(k) || !!LOOT[k].anel;
  if (s === 'escondido') return !LOOT[k].tool && !WEAPONS_ITEM(k) && (typeof itemKg === 'function' ? itemKg(k) : 0.5) <= IVE.escondeKg; return false; }
function WEAPONS_ITEM(k) { return /^wp_/.test(k) && k !== 'wp_dagger'; }
function ivNovo() { return { armas: [], ferr: [], cinto: ['hp', 'band'],   /* v1.343: quem começa já tem vida e bandagem no cinto */ amuleto: null, anel1: null, anel2: null, escondido: null, v: 1 }; }
/* confere o registro: tira o que o herói não tem mais, corta repetidos; na primeira vez arruma sozinho armas e ferramentas */
function ivRec(p) { let E = p.eq; const novo = !E || typeof E !== 'object' || !E.v; if (novo) E = p.eq = ivNovo();
  for (const s of IVE.listas) { const L = Array.isArray(E[s]) ? E[s] : [], vis = new Set(); E[s] = L.filter(k => typeof k === 'string' && ivPode(p, s, k) && !vis.has(k) && vis.add(k)).slice(0, IVE[s]); }
  for (const s of IVE.unicos) if (E[s] && !ivPode(p, s, E[s])) E[s] = null; if (E.anel1 && E.anel1 === E.anel2 && !((p.inv || {})[E.anel1] > 1)) E.anel2 = null;
  const cur = wpnKey(p), temArma = plArm(p); E.armas = E.armas.filter(k => !temArma || k !== cur);
  if (novo) { if (temArma) E.armas = Object.keys(WEAPONS).filter(w => w !== cur && wpnHas(p, w)).slice(0, IVE.armas); E.ferr = Object.keys(p.inv || {}).filter(k => LOOT[k] && LOOT[k].tool && p.inv[k] > 0).slice(0, IVE.ferr); if ((p.inv || {}).amulet_luck > 0) E.amuleto = 'amulet_luck'; }
  return E; }
function ivOcupa(p) { const E = p.eq; if (!E || !E.v) return 0; const s = new Set(); for (const k of E.ferr) s.add(k); for (const k of E.cinto) if (!IVE.pots[k]) s.add(k); for (const u of IVE.unicos) if (E[u]) s.add(E[u]); let n = 0; for (const k of s) if ((p.inv || {})[k] > 0) n++; return n; }
/* o que os outros veem: armas guardadas e ferramentas (ex.: "w.sword.dagger_t.axe.pickaxe") */
function ivVis(p) { const E = p.eq; if (!E || !E.v) return ''; const w = E.armas.join('.'), t = E.ferr.join('.'); return (w ? 'w.' + w : '') + (w && t ? '_' : '') + (t ? 't.' + t : ''); }
/* v1.433: a arma que sai da mão quando se empunha outra vai para o corpo (espaços de armas), em vez de sumir da tela. A da vocação não é item da
   mochila: sem isto o Mago que empunhava uma katana não achava mais o cajado. Com os três espaços cheios, volta para a mochila uma que seja item */
function ivArmaGuarda(p, w) { const E = ivRec(p); if (!w || w === wpnKey(p) || E.armas.includes(w) || !ivPode(p, 'armas', w)) return false; const item = q => typeof vsArmaItem === 'function' && !!vsArmaItem(p, q);
  if (E.armas.length >= IVE.armas) { if (item(w)) return false; const i = E.armas.map(item).lastIndexOf(true); E.armas.splice(i < 0 ? E.armas.length - 1 : i, 1); }
  E.armas.unshift(w); if (!item(w)) tell(p, WEAPONS[w].icon + ' ' + WEAPONS[w].n + ': presa ao corpo. A tecla O troca de volta.'); return true; }
function ivManda(p) { const E = ivRec(p), v = ivVis(p); Net.toOne(p.id, { t: 'eq', eq: E, cap: typeof invCap === 'function' ? invCap(p) : 0 }); if (p._eqv !== v) { p._eqv = v; Net.toAll({ t: 'pinfo', p: pinfo(p) }); } }
function ivMsg(p, m) { if (!p || !m) return; const E = ivRec(p), a = m.a, s = String(m.s || ''), i = m.i | 0;
  if (a === 'ver') { ivManda(p); return; }
  if (a === 'usa') { const k = E.cinto[i]; if (k && IVE.pots[k]) { if (k === 'band') bandage(p); else if (!p.downed) usePot(p, k); ivManda(p); } else if (k && (p.inv || {})[k] > 0) { useItem(p, k); ivManda(p); } else tell(p, 'Nada nesse espaço do cinto (TAB → Inventário para pôr).'); return; }
  if (p.downed || p.bound) return;
  if (a === 'poe') { const k = String(m.k || ''); if (!ivPode(p, s, k)) { tell(p, 'Isso não vai nesse espaço.'); return; }
    if (IVE.listas.includes(s)) { const L = E[s].filter(q => q !== k); if (i >= 0 && i < IVE[s] && L.length >= IVE[s]) L[Math.min(i, L.length - 1)] = k; else if (L.length < IVE[s]) L.push(k); else L[IVE[s] - 1] = k; E[s] = L; }
    else { if ((s === 'anel1' || s === 'anel2') && E[s === 'anel1' ? 'anel2' : 'anel1'] === k && !(p.inv[k] > 1)) E[s === 'anel1' ? 'anel2' : 'anel1'] = null; E[s] = k; }
    sendStat(p); ivManda(p); return; }
  if (a === 'tira') { if (IVE.listas.includes(s)) { const k = E[s][i]; if (k == null) return; if (s !== 'armas' && Object.keys(p.inv).length > invCap(p) - 1) { tell(p, 'A mochila está cheia: não cabe de volta.'); return; } E[s].splice(i, 1); }
    else if (IVE.unicos.includes(s)) { if (!E[s]) return; if (Object.keys(p.inv).length > invCap(p) - 1) { tell(p, 'A mochila está cheia: não cabe de volta.'); return; } E[s] = null; } sendStat(p); ivManda(p); return; } }

/* ---------- cliente ---------- */
function ivEu() { return (typeof G !== 'undefined' && G.eq) || null; }
function ivEscolhas(me, s) { const inv = me.inv || {}, E = ivEu() || ivNovo(), q = Object.assign({}, me); if (s === 'armas') return Object.keys(WEAPONS).filter(w => ivPode(q, s, w) && w !== invqArmaAtual(me) && !E.armas.includes(w)); const usados = new Set([].concat(E.ferr, E.cinto, IVE.unicos.map(u => E[u])).filter(Boolean)); return (s === 'cinto' ? Object.keys(IVE.pots).filter(k => me.pots && me.pots[k] > 0 && !usados.has(k)) : []).concat(Object.keys(inv).filter(k => ivPode(q, s, k) && (!usados.has(k) || ((s === 'anel1' || s === 'anel2') && inv[k] > 1)))); }
function ivNome(s, k) { if (IVE.pots[k] && s === 'cinto') return IVE.pots[k][0] + ' ' + IVE.pots[k][1]; return s === 'armas' ? WEAPONS[k].icon + ' ' + WEAPONS[k].n : ((LOOT[k] && (LOOT[k].icon + ' ' + LOOT[k].name)) || k); }
function ivEscolher(s, i) { const me = G.me, box = document.getElementById('iq-escolha'); if (!me || !box) return; G.invqSel = { s, i }; const L = ivEscolhas(me, s), E = ivEu() || ivNovo(), tem = IVE.listas.includes(s) ? E[s][i] : E[s];
  const nome = (INVQ.esp.concat(INVQ.baixo).find(q => q[0] === s) || [0, s])[1];
  box.innerHTML = '<b style="color:#f0d890">' + nome + (IVE.listas.includes(s) ? ' ' + (i + 1) : '') + '</b>: ' + (tem ? 'está com ' + ivNome(s, tem) + ' <button class="iq-btn" data-eqt="1">esvaziar</button> ' : '') + (L.length ? 'pôr ' + L.map(k => '<button class="iq-btn" data-eqk="' + k + '">' + ivNome(s, k) + '</button>').join(' ') : (tem ? '' : '<span class="iq-mini">nada na mochila serve aqui.</span>'));
  box.querySelectorAll('[data-eqk]').forEach(b => b.onclick = () => { Net.send({ t: 'eq', a: 'poe', s, i, k: b.dataset.eqk }); box.innerHTML = ''; G.invqSel = null; });
  const t = box.querySelector('[data-eqt]'); if (t) t.onclick = () => { Net.send({ t: 'eq', a: 'tira', s, i }); box.innerHTML = ''; G.invqSel = null; }; }
/* desenho: armas guardadas e ferramentas presas ao corpo */
const IVE3 = { cache: {} };
function iv3Ferr(k) { const g = new THREE.Group(), wood = mat('#7a5530', 'wood'), iron = mat('#8a8e96', 'metal'), aco = mat('#c8ccd4', 'metal');
  if (k === 'axe') { g.add(mesh(cylG(0.013, 0.015, 0.42, 6), wood, 0, -0.16, 0)); g.add(mesh(boxG(0.022, 0.1, 0.075), iron, 0, -0.33, 0.035)); g.add(mesh(boxG(0.009, 0.115, 0.03), aco, 0, -0.33, 0.085)); }
  else if (k === 'pickaxe') { g.add(mesh(cylG(0.013, 0.015, 0.42, 6), wood, 0, -0.16, 0)); const h = mesh(cylG(0.014, 0.006, 0.3, 6), iron, 0, -0.35, 0); h.rotation.x = Math.PI / 2; g.add(h); }
  else if (k === 'sickle') { g.add(mesh(cylG(0.013, 0.015, 0.14, 6), wood, 0, -0.04, 0)); const b = mesh(torG(0.085, 0.009, Math.PI * 1.1), aco, 0, -0.17, 0.07); b.rotation.y = Math.PI / 2; g.add(b); }
  else if (k === 'martelo') { g.add(mesh(cylG(0.012, 0.014, 0.26, 6), wood, 0, -0.1, 0)); g.add(mesh(boxG(0.05, 0.05, 0.11), iron, 0, -0.24, 0)); }
  else if (k === 'enxada') { g.add(mesh(cylG(0.012, 0.014, 0.46, 6), wood, 0, -0.18, 0)); g.add(mesh(boxG(0.09, 0.012, 0.08), iron, 0, -0.41, 0.04)); }
  else if (k === 'vara') { g.add(mesh(cylG(0.006, 0.011, 0.75, 5), mat('#a8844a', 'wood'), 0, -0.2, 0)); g.add(mesh(cylG(0.022, 0.022, 0.02, 8), iron, 0.02, 0.05, 0)); }
  else if (k === 'regador') { g.add(mesh(cylG(0.05, 0.045, 0.09, 10), mat('#7a8a8e', 'metal'), 0, -0.12, 0)); const b = mesh(cylG(0.008, 0.012, 0.1, 6), iron, 0, -0.1, 0.07); b.rotation.x = 0.9; g.add(b); }
  else g.add(mesh(boxG(0.05, 0.09, 0.03), mat('#5a4026', 'leather'), 0, -0.08, 0));
  return g; }
function iv3Grupo(code) { if (IVE3.cache[code]) return IVE3.cache[code]; const G3 = { hip: new THREE.Group(), back: new THREE.Group() }; let w = [], t = [];
  for (const parte of String(code).split('_')) { const L = parte.split('.'); if (L[0] === 'w') w = L.slice(1); else if (L[0] === 't') t = L.slice(1); }
  w.slice(0, 3).forEach((k, n) => { try { const W = WEAPONS[k]; if (!W) return; const o = buildWeapon({ weapon: W.model || k }, 1, mat('#9a7a3a', 'gold')); if (!o || !o.obj) return; const g = new THREE.Group(), c = o.obj; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); g.add(c);
      const bb = new THREE.Box3().setFromObject(c), len = bb.max.y - bb.min.y; if (len > 1.3 || o.bow || n === 2) { g.position.set(n === 2 ? -0.06 : 0.06, 0.06, -0.21 - n * 0.03); g.rotation.set(0, 0, n === 2 ? -2.6 : 2.6); G3.back.add(g); } else { const s = n === 0 ? -1 : 1; g.position.set(s * 0.2, -0.02, 0.03); g.rotation.set(-0.42, 0, -s * 0.16); G3.hip.add(g); } } catch (e) { } });
  t.slice(0, 4).forEach((k, n) => { try { if (k === 'vara') { const g = iv3Ferr(k); g.position.set(-0.11, 0.42, -0.19); g.rotation.set(0.05, 0, 0.22); G3.back.add(g); return; }   /* a vara é comprida: vai às costas */ const g = iv3Ferr(k), P = [[-0.15, -0.04, -0.13, 0.25, -0.35], [0.15, -0.04, -0.13, 0.25, 0.35], [-0.21, -0.04, -0.03, 0.1, -0.2], [0.05, -0.04, -0.17, 0.3, 0]][n]; g.position.set(P[0], P[1], P[2]); g.rotation.set(P[3], 0, P[4]); G3.hip.add(g); } catch (e) { } });
  return (IVE3.cache[code] = G3); }
/* v1.279: a ferramenta que está na mão sai do cinto */
const IV_TOOLK = { hammer: 'martelo' };
function ivSemTool(code, tool) { if (!code || !tool) return code || ''; const k = IV_TOOLK[tool] || tool; return code.split('_').map(s => { if (!s.startsWith('t.')) return s; const L = s.slice(2).split('.'), j = L.indexOf(k); if (j >= 0) L.splice(j, 1); return L.length ? 't.' + L.join('.') : ''; }).filter(Boolean).join('_'); }
function iv3Poe(R, P) { if (!R || !R.chest || !R.hips) return; const code = P && P.eqv && !P.med && !P.bed && !P.down ? ivSemTool(P.eqv, P.tool) : ''; if (R._eqC === code) return;
  if (R._eqG) { if (R._eqG.hip.parent) R._eqG.hip.parent.remove(R._eqG.hip); if (R._eqG.back.parent) R._eqG.back.parent.remove(R._eqG.back); R._eqG = null; } R._eqC = code; if (!code) return;
  const G3 = iv3Grupo(code); if (G3.hip.parent) G3.hip.parent.remove(G3.hip); if (G3.back.parent) G3.back.parent.remove(G3.back); R.hips.add(G3.hip); R.chest.add(G3.back); R._eqG = G3; }

if (typeof Nae !== 'undefined') {
  /* servidor */
  if (typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'inventario.eq', function (next, from, m) { if (m && m.t === 'eq') { const p = S.players[from]; try { if (p) ivMsg(p, m); } catch (e) { console.warn('equipamento', e); } return; }
    const r = next(from, m); try { if (m && m.t === 'hello') { const p = S.players[from]; if (p) { if (m.eq && typeof m.eq === 'object' && m.eq.v) p.eq = { armas: [].concat(m.eq.armas || []).slice(0, 3), ferr: [].concat(m.eq.ferr || []).slice(0, 4), cinto: [].concat(m.eq.cinto || []).slice(0, 4), amuleto: m.eq.amuleto || null, anel1: m.eq.anel1 || null, anel2: m.eq.anel2 || null, escondido: m.eq.escondido || null, v: 1 }; for (const u of IVE.unicos) if (!(u in p.eq) && typeof m.eq[u] === 'string') p.eq[u] = m.eq[u];   /* etapa 3: os espaços das peças vêm junto; o anfitrião confere em ivRec */ setTimeout(() => { try { if (S.players[from]) ivManda(S.players[from]); } catch (e) { } }, 900); } } } catch (e) { } return r; }, 505);
  /* equipado não ocupa a mochila: a conta entra em invCap (js/mochila.js), que chama ivOcupa */
  if (typeof pinfo === 'function' && typeof S !== 'undefined') Nae.gancho('pinfo', 'inventario.vis', function (next, p) { const o = next(p); try { o.eqv = ivVis(p); } catch (e) { } return o; }, 510);
  if (typeof wpnSwap === 'function' && typeof S !== 'undefined') Nae.gancho('wpnSwap', 'inventario.ganchos', function (next, p, k) { try { const E = ivRec(p), cur = wpnKey(p); if (!k && E.armas.length) { k = E.armas[0]; const r = next(p, k); if (wpnKey(p) === k) { E.armas = E.armas.slice(1).concat([cur]).filter(w => w !== k && wpnHas(p, w)).slice(0, IVE.armas); ivManda(p); } return r; } const tinha = plArm(p) || maoVazia(p), r = next(p, k); if (tinha && wpnKey(p) !== cur) ivArmaGuarda(p, cur); ivManda(p); return r; } catch (e) { console.warn('troca de arma', e); } }, 510);
  /* cliente */
  if (typeof G !== 'undefined') { G.eq = null;
    if (typeof progEvent === 'function') Nae.gancho('progEvent', 'inventario.eq', function (next, m, now) { if (m && m.t === 'eq') { G.eq = m.eq; if (G.me) { G.me.eq = m.eq; if (m.cap) G.me.cap = m.cap; } try { const d = document.getElementById('inv-eq'); if (d && d.offsetParent) updateInv(); if (typeof saveChar === 'function') saveChar(); } catch (e) { } return true; } return next(m, now); }, 24120);
    if (typeof helloMsg === 'function') Nae.gancho('helloMsg', 'inventario.eq', function (next) { const m = next(); try { const nome = (document.getElementById('name').value || '').trim() || 'Aventureiro', sv = loadChars()[charKey(nome, chosenClass)]; if (m && sv && sv.eq && sv.eq.v) m.eq = sv.eq; } catch (e) { } return m; }, 505);
    if (typeof saveChar === 'function') Nae.gancho('saveChar', 'inventario.eq', function (next) { const r = next(); try { if (G.eq && G.me && !G.dead) { const all = loadChars(), k = G.me.voc === 0 ? String(G.me.name || '').trim().toLowerCase() + '|plebeu' : charKey(G.me.name, G.me.cls);   /* lista 26: o plebeu fica salvo em nome|plebeu */ if (all[k]) { all[k].eq = G.eq; localStorage.setItem(SAVE_KEY, JSON.stringify(all)); } } } catch (e) { } return r; }, 505);
    if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'inventario.vis', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.eqv) P.eqv = e.eqv; } catch (er) { } return P; }, 505);
    if (typeof pose3Key === 'function') Nae.gancho('pose3Key', 'inventario.vis', function (next, P) { return next(P) + (P && P.eqv ? '|q' + ivSemTool(P.eqv, P.tool) : ''); }, 505);
    if (typeof applyPose === 'function') Nae.gancho('applyPose', 'inventario.vis', function (next, R, Q, P, ph) { const r = next(R, Q, P, ph); try { iv3Poe(R, P); } catch (e) { } return r; }, 505);
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('keydown', e => { try { if (!e.altKey || e.repeat || !G.started || !G.me) return; const n = '1234'.indexOf(e.key); if (n < 0) return; const ae = document.activeElement; if (ae && /INPUT|TEXTAREA/.test(ae.tagName)) return; e.preventDefault(); e.stopImmediatePropagation(); Net.send({ t: 'eq', a: 'usa', i: n }); } catch (er) { } }, true); } }
