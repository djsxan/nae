// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa A (02/12): a base.
//  1. Mortes salvas: um morador fixo (os 103 da lista: moradores, sentinelas, balconistas, artesãos, mensageiros) que
//     morre continua morto quando o reino reabre. Em 2 dias do jogo chega alguém de fora para o posto, com nome e rosto
//     novos (mesmo ofício e mesma roupa) e opinião neutra sobre todos. Quando a etapa D existir, a família assume antes.
//  2. Memórias salvas: as opiniões e lembranças dos NPCs sobre os jogadores (S.op) e as testemunhas (S.wit) ficam no
//     mundo salvo, sem esmaecer. Visitantes e viajantes não guardam nada (vão embora).
//  3. A simulação em níveis (NPC longe só pula de um ponto da rotina ao outro) fica no npcWalk (js/server.js, LOD);
//     o armazenamento no IndexedDB fica no HOSTSTORE (js/server.js).
//  Números fáceis de ajustar em SIMA.
// ============================================================
const SIMA = { subDias: 2, lojaDias: 0.25, checkMs: 5000, lsMax: 5000000, lsAviso: 0.7, idbAviso: 60000000 };
const SIM_SEMPRE = new Set(['sxan']);   /* Sxan the Creator: o criador volta sempre */
let SIM_DEF = null;   /* fichas originais dos NPCs fixos (o substituto nasce delas) */
const SIM_NM = ['Afonso', 'Aldo', 'Baltasar', 'Bento', 'Bráulio', 'Caio', 'Cosme', 'Damião', 'Dimas', 'Duarte', 'Elói', 'Estêvão', 'Fausto', 'Fernão', 'Gaspar', 'Gil', 'Gonçalo', 'Henrique', 'Hilário', 'Jácomo', 'Jordão', 'Leandro', 'Lourenço', 'Martim', 'Mateus', 'Mendo', 'Olavo', 'Osvaldo', 'Paio', 'Pero', 'Quirino', 'Raimundo', 'Rodrigo', 'Sancho', 'Telmo', 'Tristão', 'Urbano', 'Valério', 'Vasco'];
const SIM_NF = ['Adélia', 'Aldonça', 'Beatriz', 'Branca', 'Brites', 'Catarina', 'Clotilde', 'Constança', 'Domingas', 'Doroteia', 'Elvira', 'Estela', 'Filipa', 'Flora', 'Genoveva', 'Gertrudes', 'Guiomar', 'Isolda', 'Joana', 'Leonor', 'Lúcia', 'Mafalda', 'Matilde', 'Mécia', 'Olívia', 'Petronila', 'Quitéria', 'Rosália', 'Sancha', 'Teresa', 'Urraca', 'Violante'];
const SIM_SN = ['Abrantes', 'Azinheira', 'Barroso', 'Brasa', 'Cardoso', 'Carvalhal', 'Cotovia', 'Dourado', 'Ferraz', 'Fontes', 'Gaio', 'Lobato', 'Macedo', 'Malheiro', 'Moura', 'Nogueira', 'Pardal', 'Pedreira', 'Pinhal', 'Quaresma', 'Ribeiro', 'Rocha', 'Seixas', 'Serrano', 'Tavares', 'Valente', 'Vilar'];
const SIM_PRE = ['Sentinela', 'Mestre', 'Mestra', 'Dona', 'Irmã', 'Irmão', 'Capitã', 'Capitão', 'Lady', 'Lorde', 'Velho', 'Velha', 'Padre', 'Sor', 'Ti', 'Viúva', 'Guarda'], SIM_PRE_F = new Set(['Mestra', 'Dona', 'Irmã', 'Capitã', 'Lady', 'Velha', 'Ti', 'Viúva']);
function simHash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
/* nome do substituto: troca o nome e mantém o título ("Bruno Serra, o Serrador" -> "Vasco Pardal, o Serrador") */
function simNome(def, g) { const full = String(def.name || 'Alguém'), ci = full.indexOf(','), head = ci >= 0 ? full.slice(0, ci) : full, tail = ci >= 0 ? full.slice(ci) : '';
  const w = head.trim().split(/\s+/), pre = SIM_PRE.includes(w[0]) && w.length > 1 ? w.shift() : '';
  const fem = /^,\s*a\s/i.test(tail) ? true : /^,\s*o\s/i.test(tail) ? false : pre ? SIM_PRE_F.has(pre) : typeof femKind === 'function' && !!femKind(def.kind);
  const h = simHash(def.id + '#' + g), L = fem ? SIM_NF : SIM_NM; let first = L[h % L.length]; if (first === w[0]) first = L[(h + 7) % L.length];
  return [pre, first, w.length >= 2 ? SIM_SN[(h >>> 8) % SIM_SN.length] : ''].filter(Boolean).join(' ') + tail; }
function simRec() { const E = S.estate; if (!E) return null; E.mortos = E.mortos || {}; E.subs = E.subs || {}; return E; }
/* chamado no fim do initNpcs */
function simNpcsCriados() { if (!SIM_DEF) { SIM_DEF = {}; for (const n of NPCS) if (!n.transient && !SIM_DEF[n.id]) SIM_DEF[n.id] = JSON.parse(JSON.stringify(n)); } if (S.estate) simAplicar(); }
/* chamado no fim do estateLoad (uma vez por mundo aberto) */
function simMundoCarregado(E) {
  /* memórias: o objeto salvo passa a ser o de trabalho (o que já tinha na memória antes do carregamento entra junto) */
  if (E.op && typeof E.op === 'object') { for (const id in S.op || {}) if (!E.op[id]) E.op[id] = S.op[id]; S.op = E.op; } else E.op = S.op = S.op || {};
  if (E.wit && typeof E.wit === 'object') { for (const k in S.wit || {}) if (!E.wit[k]) E.wit[k] = S.wit[k]; S.wit = E.wit; } else E.wit = S.wit = S.wit || {};
  if (S.npcs) simAplicar(); }
/* mortos de outra sessão saem do mapa (ficam no registro como mortos, para "está vivo?" responder certo); substitutos voltam com o nome deles */
function simAplicar() { const E = simRec(); if (!E || !S.npcs) return;
  for (const id in E.mortos) { const n = S.npcs[id]; if (!n || n.simGone) continue; if (n.dead) continue;   /* morreu nesta sessão: o corpo fica onde caiu */
    Object.assign(n, { dead: true, simGone: 1, hp: 0, downed: null, x: 1.5, y: 1.5, postX: 1.5, postY: 1.5, route: null, patrol: null, corpseT: 0 }); }
  for (const id in E.subs) { const n = S.npcs[id], R = E.subs[id]; if (n && !E.mortos[id]) { n.name = R.nm; n.simG = R.g; } } }
function simMorte(n, p) { if (!n || n.transient || n.court || n.simGone || SIM_SEMPRE.has(n.id) || !SIM_DEF || !SIM_DEF[n.id]) return; const E = simRec(); if (!E) return;
  E.mortos[n.id] = { t: gameNow(), nm: n.name, por: p ? p.name : '' }; try { estateSave(); } catch (e) { } }
/* chega alguém de fora para o posto */
function simSubstituto(id) { const E = simRec(), def = SIM_DEF && SIM_DEF[id], M = E && E.mortos[id]; if (!M) return; if (!def) { delete E.mortos[id]; return; }
  const old = S.npcs[id]; if (old && (old.dragBy || old.onBackBy || old.carriedBy)) return;   /* alguém está levando o corpo: espera */
  const g = ((E.subs[id] || {}).g || 0) + 1, nm = simNome(def, g), n = npcFromDef(def); n.name = nm; n.simG = g;
  S.npcs[id] = n; E.subs[id] = { g, nm }; delete E.mortos[id]; if (S.op) delete S.op[id]; if (E.npcm) delete E.npcm[id];
  for (const k in S.wit || {}) for (const w of S.wit[k]) if (w.seen) w.seen = w.seen.filter(s => s !== id);   /* quem chegou não viu nada */
  Net.toAll({ t: 'nsub', id, nm, g, kind: def.kind, x: n.x, y: n.y });
  if (typeof sys === 'function') sys('🧳 ' + nm.split(',')[0] + ' chegou de fora para o lugar de ' + String(M.nm || 'quem morreu').split(',')[0] + '.');
  try { estateSave(); } catch (e) { } }
/* postos de atendimento: lojas, taverna, banco, pousada, imobiliária, estábulo e quem negocia */
function simAtende(id) { const d = SIM_DEF && SIM_DEF[id]; return !!d && (d.role === 'clerk' || ['banker', 'hotelkeeper', 'broker', 'tattooist', 'tailor', 'stablemaster', 'stable'].includes(d.kind) || (typeof TRADE !== 'undefined' && !!(TRADE[d.kind] || TRADE[id]))); }
function simTick(now) { if (now - (S.simT || 0) < SIMA.checkMs) return; S.simT = now; const E = simRec(); if (!E || !S.npcs) return; const gn = gameNow();
  for (const id in E.mortos) { const dt = gn - (E.mortos[id].t || 0), loja = simAtende(id); if (loja && dt < SIMA.lojaDias * ESTATE_DAY_MS) continue; if ((loja || dt >= ESTATE_DAY_MS) && typeof popHerdeiro === 'function' && popHerdeiro(id)) continue;   /* etapa D: o filho adulto ou o cônjuge assume */
    if (loja) { simSubstituto(id); continue; }   /* v1.433: quem atende no balcão é substituído em 3 minutos (antes a loja ficava 2 a 4 dias vazia) */
    if (dt >= SIMA.subDias * ESTATE_DAY_MS && (typeof popProspero !== 'function' || popProspero() || dt >= SIMA.subDias * 2 * ESTATE_DAY_MS)) simSubstituto(id); } }   /* lista 20: em crise o posto ficava vago para sempre (loja de varinhas vazia) */   /* sem família: alguém de fora, só com a cidade próspera */
/* tamanho do que fica salvo; aviso perto do limite */
function simSalvoInfo() { const H = HOSTSTORE, pre = H.pre; let tot = 0; for (const k in H.size) if (k.startsWith(pre) || !pre) tot += H.size[k];
  const op = S.op ? JSON.stringify(S.op).length : 0, idb = H.idbOk, lim = idb ? SIMA.idbAviso : SIMA.lsMax;
  let aviso = ''; if (H.fail) aviso = 'falhou a última gravação'; else if (tot > lim * (idb ? 1 : SIMA.lsAviso)) aviso = 'perto do limite do navegador'; else if (idb && H.lsFull) aviso = 'cópia no localStorage não cabe mais (o IndexedDB guarda tudo)';
  return { kb: Math.round(tot / 1024), op: Math.round(op / 1024), onde: idb ? 'IndexedDB' : 'localStorage', aviso }; }
function simSalvoCheck() { const I = simSalvoInfo(); if (!I.aviso || I.aviso.startsWith('cópia') || Date.now() - (S.simAvisoT || 0) < 600000) return; S.simAvisoT = Date.now();
  if (typeof sys === 'function') try { sys('⚠ Mundo salvo com ' + I.kb + ' KB no ' + I.onde + ': ' + I.aviso + '. Avise o Claude Code.'); } catch (e) { } }

if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'simulacao.mortos', function (next, now) { const r = next(now); try { simTick(now); } catch (e) { console.warn('simulacao', e); } return r; }, 35500);
/* quem entra no reino recebe quem saiu do mapa e os substitutos */
if (typeof empWelcome === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('empWelcome', 'simulacao.entrada', function (next, to) { const r = next(to);
  try { const E = simRec(); if (E && (Object.keys(E.mortos).length || Object.keys(E.subs).length)) { const subs = {}; for (const id in E.subs) if (!E.mortos[id]) subs[id] = E.subs[id];
    Net.toOne(to, { t: 'nsuball', dead: Object.keys(E.mortos).filter(id => S.npcs && S.npcs[id] && S.npcs[id].simGone), subs }); } } catch (e) { } return r; }, 35500);

/* ---------- cliente: nome e rosto do substituto ---------- */
function simCliSub(id, nm, g, kind, x, y) { if (typeof G === 'undefined') return; G.nsub = G.nsub || {}; G.nsub[id] = g;
  let e = G.npcs[id]; if (!e && kind) { e = G.npcs[id] = mkEnt({ id, kind, name: nm, x, y, isNpc: true, visible: true, dir: 0 }); }
  if (!NPCS.find(q => q.id === id) && kind) NPCS.push({ id, kind, name: nm, x, y }); for (const q of NPCS) if (q.id === id) q.name = nm;
  if (e) { e.name = nm; e.npDead = false; } if (G.npcRot) delete G.npcRot[id];
  const tag = '#' + id;   /* refaz a aparência (como as tatuagens do estúdio) */
  if (typeof _lookCache !== 'undefined') for (const k of [..._lookCache.keys()]) if (k.endsWith(tag)) _lookCache.delete(k);
  if (typeof _rigs !== 'undefined') for (const k of [..._rigs.keys()]) if (k.endsWith(tag)) _rigs.delete(k);
  if (typeof SPR3 !== 'undefined') for (const k of [...SPR3.keys()]) if (k.startsWith('n3|') && k.includes(tag + '|')) SPR3.delete(k); }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'simulacao.progEvent', function (next, m, now) {
  if (m.t === 'nsub') { simCliSub(m.id, m.nm, m.g, m.kind, m.x, m.y); return true; }
  if (m.t === 'nsuball') { for (const id of m.dead || []) if (typeof visEvent === 'function') visEvent({ t: 'vgone', id }); for (const id in m.subs || {}) simCliSub(id, m.subs[id].nm, m.subs[id].g); return true; }
  return next(m, now); }, 35500);
