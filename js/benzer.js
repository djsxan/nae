/* ============================================================
   BENZEDEIRO E PSÍQUICO (v1.296.0) — repaginada da magia, etapa 12: os dois últimos caminhos ocultos da Dona Dorvina.
   BENZEDEIRO (tolerado pelo povo: NÃO conta como heresia)
   · Benzer (1ª lição; 20 de mana, 30 s): cura a doença de um morador, ou a infecção e o mal-estar de um jogador (ou de
     você mesmo), com 80% de chance.
   · Fechar o Corpo (2ª lição; 35 de mana; uma vez por dia): por 1 dia do jogo o alvo (ou você) fica imune a Sondar, a
     Entrar no Sonho, ao Sono e ao Acalmar ou Apavorar, e sofre metade do veneno.
   · Quebrar Maldição (3ª lição; 30 de mana, 60 s): tira do alvo (ou de você) os efeitos ocultos: medo plantado, pesadelo,
     sono, pavor e lentidão.
   PSÍQUICO (magia oculta: quem vê pode denunciar)
   · Empurrão Mental (1ª lição; 14 de mana, 6 s): empurra um alvo 4 casas para longe; com Shift, puxa para perto.
   · Arremesso (2ª lição; 18 de mana, 8 s): lança um objeto do cenário no alvo; dano de 2 acertos base.
   · Estouro Mental (3ª lição; 32 de mana, 25 s): atordoa por 2 s quem estiver a até 3 casas.
   ============================================================ */
const BNZ = { chance: 0.8, alc: 4, rnd: () => Math.random() };
const PSI = { empurra: 4, passo: 0.25, dano: 2, estouroR: 3, estouroMs: 2000, coisas: ['um caixote', 'uma pedra', 'um barril', 'um banco', 'um balde', 'uma tábua solta'] };
if (typeof OCU !== 'undefined') { OCU.cam.benze = { n: 'Benzedeiro', ic: '🌿', max: 3, d: 'Benzer na 1ª lição, Fechar o Corpo na 2ª e Quebrar Maldição na 3ª. O povo tolera: não é heresia.' }; OCU.cam.psi = { n: 'Psíquico', ic: '🧠', max: 3, d: 'Empurrão Mental na 1ª lição, Arremesso na 2ª e Estouro Mental na 3ª.' }; }
if (typeof CAMINHOS !== 'undefined') Object.assign(CAMINHOS, {
  benzer: { n: 'Benzer', cam: 'Benzedeiro', ic: '🌿', mp: 20, cd: 30000, alc: 4, aula: 'oc_benze', nv: 1, oc: 1, tol: 1, d: 'Cura a doença de um morador, ou a infecção e o mal-estar de um jogador (sem alvo, de você), com 80% de chance. O povo tolera: não é heresia.' },
  fechar: { n: 'Fechar o Corpo', cam: 'Benzedeiro', ic: '🧿', mp: 35, cd: 5000, alc: 4, aula: 'oc_benze', nv: 2, oc: 1, tol: 1, d: 'Uma vez por dia: por 1 dia do jogo o alvo (sem alvo, você) fica imune a Sondar, Entrar no Sonho, Sono e Acalmar ou Apavorar, e sofre metade do veneno. Não é heresia.' },
  quebra: { n: 'Quebrar Maldição', cam: 'Benzedeiro', ic: '🪢', mp: 30, cd: 60000, alc: 4, aula: 'oc_benze', nv: 3, oc: 1, tol: 1, d: 'Tira do alvo (sem alvo, de você) os efeitos ocultos: medo plantado, pesadelo, sono, pavor e lentidão. Não é heresia.' },
  empurrao: { n: 'Empurrão Mental', cam: 'Psíquico', ic: '🫸', mp: 14, cd: 6000, alc: 7, aula: 'oc_psi', nv: 1, oc: 1, d: 'Empurra um alvo 4 casas para longe de você; segurando Shift, puxa para perto. Chefes e criaturas grandes não saem do lugar. Magia oculta.' },
  arremesso: { n: 'Arremesso', cam: 'Psíquico', ic: '🪨', mp: 18, cd: 8000, alc: 7, aula: 'oc_psi', nv: 2, oc: 1, d: 'Lança um objeto do cenário no alvo a até 7 casas: dano de 2 acertos base. Magia oculta.' },
  estouro: { n: 'Estouro Mental', cam: 'Psíquico', ic: '🧠', mp: 32, cd: 25000, aula: 'oc_psi', nv: 3, oc: 1, d: 'Atordoa por 2 s todos a até 3 casas de você (chefes, só 1 s). Magia oculta.' } });
function bnzAlvo(p, tx, ty) { const e = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.4) : null; if (e && (S.npcs[e.id] || S.players[e.id]) && dist(e.x, e.y, p.x, p.y) <= BNZ.alc + 0.5) return e; return p; }
const bnzNome = (e, p) => e === p ? 'você' : String(e.name).split(',')[0];
/* empurra ou puxa passo a passo, parando onde não dá para ficar */
function psiPode(e, x, y) { const fl = e.fl || 0, bi = (e.fb != null && e.fb >= 0) ? e.fb : WORLD.bld[tileAt(e.x, e.y)]; if (bi >= 0 || fl !== 0) return WORLD.bld[tileAt(x, y)] === bi && canStandFloor(x, y, bi, fl, 0.2); return WORLD.bld[tileAt(x, y)] < 0 && canStand(x, y, 0, 0.2); }
function psiDesloca(e, dx, dy, casas) { const L = Math.hypot(dx, dy) || 1; let x = e.x, y = e.y, andou = 0; for (let d = PSI.passo; d <= casas + 1e-6; d += PSI.passo) { const nx = e.x + dx / L * d, ny = e.y + dy / L * d; if (!psiPode(e, nx, ny)) break; x = nx; y = ny; andou = d; } e.x = x; e.y = y; if (S.players[e.id]) Net.toOne(e.id, { t: 'tp', x, y, z: e.z || 0, fl: e.fl || 0, fb: e.fb != null ? e.fb : -1 }); else { e.path = null; e.rpath = null; } return andou; }
if (typeof CAM_FX !== 'undefined') {
  CAM_FX.benzer = function (p, m, tx, ty, now) { const e = bnzAlvo(p, tx, ty), jog = !!S.players[e.id], nome = bnzNome(e, p); const doente = jog ? (e.infect > 0 || (e.sickUntil || 0) > now) : (typeof popDoente === 'function' && !!popDoente(e));
    if (!doente) { tell(p, 'Benzer: ' + (e === p ? 'você não tem' : nome + ' não tem') + ' doença nem infecção para tirar.'); return false; } sfx(e.x, e.y, '🌿 benzendo', '#b8e0a0', 0, true);
    if (BNZ.rnd() >= BNZ.chance) { tell(p, '🌿 Você reza, passa o ramo três vezes… e a doença não larga ' + nome + '. Desta vez não pegou.'); return true; }
    if (jog) { e.infect = 0; e.infT = 0; e.sickUntil = 0; sendStat(e); if (e !== p) tell(e, '🌿 ' + p.name + ' benzeu você: a infecção e o mal-estar se foram.'); } else { popCura(e, true); if (typeof memAdd === 'function') memAdd(e, p, 'gift'); if (typeof moodAdd === 'function') moodAdd(e, 6); if (typeof empSay === 'function') empSay(e, 'Deus lhe pague. Já me sinto outro.'); }
    tell(p, '🌿 Com reza, ramo e água: ' + (e === p ? 'a doença deixou você' : nome + ' está curado') + '.'); return true; };
  CAM_FX.fechar = function (p, m, tx, ty, now) { const d = typeof escDia === 'function' ? escDia() : estDay(); p.feats = p.feats || {}; if (p.feats.fechaDia === d) { tell(p, 'Fechar o Corpo: só uma vez por dia.'); return false; } p.feats.fechaDia = d; const e = bnzAlvo(p, tx, ty), ate = now + ESTATE_DAY_MS;
    if (S.players[e.id]) { e.buffs = e.buffs || {}; e.buffs.ocuFechado = ate; if (e !== p) tell(e, '🧿 ' + p.name + ' fechou o seu corpo: por um dia ninguém sonda você nem entra no seu sonho, e o veneno pega pela metade.'); } else e.ocuFechado = ate;
    sfx(e.x, e.y, '🧿 corpo fechado', '#b8e0a0', 0, true); tell(p, '🧿 Corpo fechado em ' + bnzNome(e, p) + ' por um dia do jogo.'); return true; };
  CAM_FX.quebra = function (p, m, tx, ty, now) { const e = bnzAlvo(p, tx, ty), jog = !!S.players[e.id], L = [];
    if ((e.ocuSono || 0) > now) { e.ocuSono = 0; e.stunUntil = now; L.push('sono'); } if (e.ocuMedo && e.ocuMedo.ate > gameNow()) { e.ocuMedo = null; e.flee = null; L.push('medo plantado'); } if (e.ocuPesadelo === estDay()) { e.ocuPesadelo = 0; if (e.need && e.need.rest != null && typeof ONI !== 'undefined') e.need.rest = Math.min(100, e.need.rest + ONI.descanso); L.push('pesadelo'); }
    if ((e.ocuCalmo || 0) > now) { e.ocuCalmo = 0; e.stunUntil = now; L.push('torpor'); } if (!jog && e.flee && e.flee.until > now) { e.flee = null; L.push('pavor'); } if (jog) { if ((e.slowUntil || 0) > now) { e.slowUntil = now; L.push('lentidão'); } if ((e.homeSleep || 0) < 0) { e.homeSleep = 0; L.push('pesadelo'); } }
    if (!L.length) { tell(p, 'Quebrar Maldição: não há efeito oculto em ' + bnzNome(e, p) + '.'); return false; } sfx(e.x, e.y, '🪢 maldição quebrada', '#b8e0a0', 0, true); if (jog && e !== p) { tell(e, '🪢 ' + p.name + ' quebrou a maldição que pesava em você (' + L.join(', ') + ').'); sendStat(e); } tell(p, '🪢 Desfeito em ' + bnzNome(e, p) + ': ' + L.join(', ') + '.'); return true; };
  CAM_FX.empurrao = function (p, m, tx, ty, now) { const puxa = m.q === 'puxa', e = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.6) : null; if (!e || e === p) { tell(p, 'Empurrão Mental: aponte para um alvo a até 7 casas.'); return false; } const mon = !!(S.monsters && S.monsters[e.id]), jog = !!S.players[e.id];
    if (mon && ((MON[e.type] || {}).boss || (MON[e.type] || {}).big)) { tell(p, 'Pesado demais: não sai do lugar.'); return false; } if (jog && !pvpOk(p, e)) { tell(p, 'Não alcança esse jogador.'); return false; }
    const d0 = dist(p.x, p.y, e.x, e.y); let dx = e.x - p.x, dy = e.y - p.y; if (d0 < 0.05) { dx = 1; dy = 0; } const casas = puxa ? Math.max(0, Math.min(PSI.empurra, d0 - 1)) : PSI.empurra, andou = psiDesloca(e, puxa ? -dx : dx, puxa ? -dy : dy, casas);
    if (typeof estPara === 'function') estPara(e, 500); if (mon) { e.atk = null; } if (!mon && inSafe(p.x, p.y) && typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'assault'); if (!mon && !jog && typeof memAdd === 'function') memAdd(e, p, 'assault_me'); if (jog) tell(e, '🫸 Uma força sem mão ' + (puxa ? 'puxa' : 'empurra') + ' você: ' + p.name + '.');
    sfx(e.x, e.y, puxa ? '🫷 puxado' : '🫸 empurrado', '#c8b8e8', 0, true); p._psiAndou = andou; return true; };
  CAM_FX.arremesso = function (p, m, tx, ty, now) { const e = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.6) : null; if (!e || e === p) { tell(p, 'Arremesso: aponte para um alvo a até 7 casas.'); return false; } const jog = !!S.players[e.id]; if (jog && !pvpOk(p, e)) { tell(p, 'Não alcança esse jogador.'); return false; }
    const coisa = PSI.coisas[Math.floor(Math.random() * PSI.coisas.length)], d = dist(p.x, p.y, e.x, e.y); near(p.x, p.y, { t: 'proj', id: p.id, kind: 'fruit', tx: e.x, ty: e.y, d: Math.round(d * 55) + 120, delay: 0 }); sfx(p.x, p.y, '🪨 ' + coisa + ' voa', '#c8b8e8');
    p._el = null; if (typeof estDano === 'function') estDano(e, p, PSI.dano); if (jog && inSafe(p.x, p.y) && typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'assault'); return true; };
  CAM_FX.estouro = function (p, m, tx, ty, now) { let n = 0; const perto = e => (e.fl || 0) === (p.fl || 0) && dist(e.x, e.y, p.x, p.y) <= PSI.estouroR; for (const q of Object.values(S.monsters || {})) if (q.hp > 0 && perto(q)) { estPara(q, (MON[q.type] || {}).boss ? PSI.estouroMs / 2 : PSI.estouroMs); n++; }
    for (const q of Object.values(S.npcs || {})) if (!q.dead && !q.downed && q.id !== (typeof OCU !== 'undefined' ? OCU.mestra.id : '') && q.court !== 'escola' && perto(q)) { estPara(q, PSI.estouroMs); q.fight = null; if (typeof memAdd === 'function') memAdd(q, p, 'assault_me'); n++; }
    for (const q of Object.values(S.players)) if (q !== p && perto(q) && pvpOk(p, q)) { q.stunUntil = Math.max(q.stunUntil || 0, now + PSI.estouroMs); q.atk = null; tell(q, '🧠 Um estalo dentro da cabeça: ' + p.name + ' atordoou você por 2 s.'); sendStat(q); n++; }
    near(p.x, p.y, { t: 'camfx', k: 'aviso', x: p.x, y: p.y, r: PSI.estouroR, ms: 700 }); sfx(p.x, p.y, '🧠 ESTOURO', '#c8b8e8', 0, true); tell(p, n ? '🧠 ' + n + ' atordoado(s) por 2 s.' : '🧠 O estalo se perde no ar: ninguém por perto.'); return true; }; }

/* ---------------- CLIENTE ---------------- */
if (typeof ocuDialogos === 'function') ocuDialogos();
/* Empurrão Mental: Shift puxa */
if (typeof CAM_ANTES !== 'undefined' && typeof document !== 'undefined') CAM_ANTES.empurrao = function (aim, mw) { try { if (G.keys && G.keys.has('shift')) { Net.send({ t: 'pskill', id: 'empurrao', a: aim, tx: mw ? mw.x : undefined, ty: mw ? mw.y : undefined, q: 'puxa' }); return true; } } catch (e) { } return false; };
