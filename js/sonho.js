/* ============================================================
   ONIROMANTE E EMPATA (v1.295.0) — repaginada da magia, etapa 11: mais dois caminhos ocultos da Dona Dorvina.
   ONIROMANTE
   · Sono (1ª lição; 22 de mana, 25 s): adormece por 8 s um morador ou um monstro fraco (não chefe, até 260 de vida) a até
     6 casas; num jogador, 3 s. Quem dorme assim também pode ter o sonho invadido.
   · Entrar no Sonho (2ª lição; 30 de mana; uma vez por alvo por noite): a até 2,5 casas de quem dorme, escolha: tirar um
     segredo; plantar medo (acorda com o humor 20 mais baixo e, por um dia, tem medo de você: foge e não denuncia a sua
     magia); ou dar pesadelo (não descansa: perde descanso e 12 de humor).
   EMPATA
   · Ler Coração (1ª lição; 10 de mana, 10 s): mostra o humor de um morador e o que ele pensa de você (e de outro jogador
     que estiver por perto).
   · Acalmar ou Apavorar (2ª lição; 20 de mana, 20 s): por 6 s o alvo para de lutar, ou foge.
   · Voz da Multidão (3ª lição; 40 de mana; uma vez por dia): em 6 casas, sobe ou desce 15 de humor de todos. Com a cidade
     passando fome, atiçar uma multidão de 5 ou mais adianta a revolta em um dia; acalmar atrasa um dia.
   Todas são magia oculta: quem vê pode denunciar.
   ============================================================ */
const ONI = { perto: 2.6, sonoMs: 8000, sonoJog: 3000, fracoHp: 260, humorMedo: -20, humorPesadelo: -12, descanso: 40, lentoMs: 20000 };
const EMP = { r: 6, humor: 15, ms: 6000, turba: 5 };
if (typeof OCU !== 'undefined') { OCU.cam.sonho = { n: 'Oniromante', ic: '🌙', max: 2, d: 'Sono na 1ª lição e Entrar no Sonho na 2ª.' }; OCU.cam.empata = { n: 'Empata', ic: '💗', max: 3, d: 'Ler Coração na 1ª lição, Acalmar ou Apavorar na 2ª e Voz da Multidão na 3ª.' }; }
if (typeof CAMINHOS !== 'undefined') Object.assign(CAMINHOS, {
  sono: { n: 'Sono', cam: 'Oniromante', ic: '💤', mp: 22, cd: 25000, alc: 6, aula: 'oc_sonho', nv: 1, oc: 1, d: 'Adormece por 8 s um morador ou um monstro fraco (não chefe) a até 6 casas; num jogador, 3 s. Magia oculta.' },
  sonho: { n: 'Entrar no Sonho', cam: 'Oniromante', ic: '🌙', mp: 30, cd: 3000, aula: 'oc_sonho', nv: 2, oc: 1, d: 'A até 2,5 casas de quem dorme, uma vez por alvo por noite: tirar um segredo, plantar medo (humor baixo; por um dia foge de você e não denuncia a sua magia) ou dar pesadelo (não descansa). Magia oculta.' },
  coracao: { n: 'Ler Coração', cam: 'Empata', ic: '💗', mp: 10, cd: 10000, alc: 6, aula: 'oc_empata', nv: 1, oc: 1, d: 'Mostra o humor de um morador a até 6 casas e o que ele pensa de você e de outro jogador por perto. Magia oculta.' },
  acalma: { n: 'Acalmar ou Apavorar', cam: 'Empata', ic: '🫳', mp: 20, cd: 20000, alc: 6, aula: 'oc_empata', nv: 2, oc: 1, d: 'Por 6 s o alvo (morador, monstro que não seja chefe) para de lutar, ou foge de você. Num jogador, Apavorar deixa lento por 6 s. Magia oculta.' },
  multidao: { n: 'Voz da Multidão', cam: 'Empata', ic: '📣', mp: 40, cd: 5000, aula: 'oc_empata', nv: 3, oc: 1, d: 'Uma vez por dia: em 6 casas, sobe ou desce 15 de humor de todos os moradores. Pode esfriar ou atiçar uma revolta de fome. Magia oculta.' } });
const oniFechado = (e, now) => typeof vidFechado === 'function' && vidFechado(e, now);
const oniDorme = (e, now) => !!e && !e.dead && (e.sleeping || e.sleep != null || (e.ocuSono || 0) > now);
function oniChefe(m) { const d = MON[m.type]; return !d || d.boss || d.big || (d.hp || 0) > ONI.fracoHp; }
function oniTemMedo(n, p) { const M = n && n.ocuMedo; return !!(M && M.ate > gameNow() && M.de === memKey(p)); }
function oniAcorda(e) { if (S.players[e.id]) { e.sleep = null; } else { e.sleeping = false; } e.ocuSono = 0; if ((e.stunUntil || 0) > now_()) e.stunUntil = now_(); }
if (typeof CAM_FX !== 'undefined') {
  CAM_FX.sono = function (p, m, tx, ty, now) { const e = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.6) : null; if (!e || e === p) { tell(p, 'Sono: aponte para um morador, um monstro fraco ou um jogador a até 6 casas.'); return false; } const mon = !!(S.monsters && S.monsters[e.id]), jog = !!S.players[e.id];
    if (mon && oniChefe(e)) { tell(p, 'Sono: essa criatura é forte demais para adormecer.'); return false; } if (jog && !pvpOk(p, e)) { tell(p, 'Sono: não alcança esse jogador.'); return false; } if (oniFechado(e, now)) { tell(p, 'Sono: o alvo está de corpo fechado.'); return false; }
    const ms = (jog ? ONI.sonoJog : ONI.sonoMs) * (typeof varMul === 'function' ? varMul(p, 'dur') : 1); if (typeof estPara === 'function') estPara(e, ms); else e.stunUntil = now + ms; e.ocuSono = now + ms; if (mon) { e.aggro = null; e.atk = null; } else if (!jog) { e.fight = null; e.flee = null; }
    sfx(e.x, e.y, '💤 dormiu', '#b8a8e8', 0, true); if (jog) tell(e, '💤 Um sono pesado cai sobre você: ' + p.name + ' adormeceu você por 3 s.'); return true; };
  CAM_FX.sonho = function (p, m, tx, ty, now) { const q = ['segredo', 'medo', 'pesadelo'].includes(m.q) ? m.q : 'segredo'; let e = null, bd = ONI.perto; for (const o of Object.values(S.npcs || {}).concat(Object.values(S.players))) { if (o === p || !oniDorme(o, now) || (o.fl || 0) !== (p.fl || 0)) continue; const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; e = o; } }
    if (!e) { tell(p, 'Entrar no Sonho: chegue a 2 casas de alguém que dorme (ou adormeça alguém com Sono).'); return false; } const H = ocuRec(), jog = !!S.players[e.id], nome = String(e.name).split(',')[0], k = estOwner(p) + ':' + e.id; H.sonhos = H.sonhos || {};
    if (H.sonhos[k] === estDay()) { tell(p, 'Você já entrou no sonho de ' + nome + ' esta noite.'); return false; } if (oniFechado(e, now)) { tell(p, nome + ' dorme de corpo fechado: o sonho não abre.'); return false; } H.sonhos[k] = estDay(); for (const kk in H.sonhos) if (H.sonhos[kk] < estDay() - 1) delete H.sonhos[kk];
    sfx(e.x, e.y, '🌙', '#b8a8e8', 0, true);
    if (q === 'segredo') { if (jog) { const s = typeof secList === 'function' ? secList(e).find(x => !secList(p).some(y => y.h === x.h && y.k === x.k)) : null; if (s) { const M = secList(p); M.unshift({ h: s.h, k: s.k, d: estDay(), t: s.t }); if (typeof SEC_MAX !== 'undefined') M.length = Math.min(M.length, SEC_MAX); tell(p, '🌙 No sonho de ' + nome + ' você acha um segredo: ' + s.t); } else tell(p, '🌙 O sonho de ' + nome + ' não guarda segredo que você já não saiba.'); }
      else { const pk = typeof secRandom === 'function' ? secRandom(p, e.house ? [e.house, ['plan', 'gold', 'power', 'rel'][Math.floor(Math.random() * 4)]] : null) : null; if (pk && typeof secGive === 'function') secGive(p, pk[0], pk[1], 'tirado do sonho de ' + nome); else tell(p, '🌙 O sonho de ' + nome + ' é só pão, chuva e saudade. Nenhum segredo.'); } }
    else if (q === 'medo') { oniAcorda(e); if (jog) { e.slowUntil = Math.max(e.slowUntil || 0, now + ONI.lentoMs); tell(e, '😨 Você acorda de um salto, com o coração na boca e as pernas moles (lento por 20 s). Alguém esteve no seu sonho.'); } else { if (typeof moodAdd === 'function') moodAdd(e, ONI.humorMedo); e.ocuMedo = { de: memKey(p), ate: gameNow() + ESTATE_DAY_MS }; if (typeof empSay === 'function') empSay(e, 'Não! … foi só um sonho. Foi só um sonho.'); } tell(p, '🌙 Você planta o medo no sonho de ' + nome + (jog ? ': ele acorda de um salto.' : ': por um dia ele foge de você e não denuncia a sua magia.')); }
    else { oniAcorda(e); if (jog) { e.homeSleep = -40; if (e.buffs) e.buffs.rested = 0; tell(e, '😵 Pesadelo: você acorda mais cansado do que deitou. O descanso desta noite se perdeu.'); sendStat(e); } else { if (typeof moodAdd === 'function') moodAdd(e, ONI.humorPesadelo); if (e.need && e.need.rest != null) e.need.rest = Math.max(0, e.need.rest - ONI.descanso); e.ocuPesadelo = estDay(); } tell(p, '🌙 Você solta um pesadelo no sono de ' + nome + ': ele não descansa esta noite.'); }
    if (typeof estateSave === 'function') estateSave(); return true; };
  CAM_FX.coracao = function (p, m, tx, ty, now) { const n = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.6) : null; if (!n || !S.npcs[n.id]) { tell(p, 'Ler Coração: aponte para um morador a até 6 casas.'); return false; } const nome = String(n.name).split(',')[0]; if (n.mood == null && typeof npcMoodInit === 'function' && !n.transient) npcMoodInit(n);
    const hm = n.mood == null ? null : Math.round(n.mood), pal = hm == null ? 'fechado, difícil de ler' : hm < 25 ? 'péssimo' : hm < 45 ? 'baixo' : hm < 70 ? 'normal' : 'bom', sobre = q => { const o = S.op && S.op[n.id] && S.op[n.id][memKey(q)], v = o ? o.v : 0; return opLevel(v).n + ' (' + Math.round(v) + ')' + (o && o.why ? ': ' + o.why : ''); };
    const outro = Object.values(S.players).filter(q => q !== p && !q.dev && dist(q.x, q.y, n.x, n.y) < 8).sort((a, b) => dist(a.x, a.y, n.x, n.y) - dist(b.x, b.y, n.x, n.y))[0];
    sfx(n.x, n.y, '💗', '#f0b8d8'); tell(p, '💗 ' + nome + ': humor ' + pal + (hm == null ? '' : ' (' + hm + ' de 100)') + '. Sobre você: ' + sobre(p) + '.' + (outro ? ' Sobre ' + outro.name + ': ' + sobre(outro) + '.' : '') + (oniTemMedo(n, p) ? ' Tem medo de você.' : '') + (n.ocuPesadelo === estDay() ? ' Dormiu mal: teve pesadelo.' : '')); return true; };
  CAM_FX.acalma = function (p, m, tx, ty, now) { const pavor = m.q === 'pavor', e = typeof camAlvoEm === 'function' ? camAlvoEm(p, tx, ty, 1.6) : null; if (!e || e === p) { tell(p, 'Acalmar ou Apavorar: aponte para um morador, monstro ou jogador a até 6 casas.'); return false; } const mon = !!(S.monsters && S.monsters[e.id]), jog = !!S.players[e.id], ms = EMP.ms * (typeof varMul === 'function' ? varMul(p, 'dur') : 1);
    if (mon && (MON[e.type] || {}).boss) { tell(p, 'Um chefe não se dobra a isso.'); return false; } if (oniFechado(e, now)) { tell(p, 'O alvo está de corpo fechado.'); return false; }
    if (mon) { e.aggro = null; e.atk = null; if (pavor) { e.flee = { from: p.id, until: now + ms }; e.calmUntil = 0; } else { e.flee = null; e.calmUntil = Math.max(e.calmUntil || 0, now + ms); } }
    else if (jog) { if (!pavor) { tell(p, 'Acalmar não age em jogadores; Apavorar, sim.'); return false; } if (!pvpOk(p, e)) { tell(p, 'Não alcança esse jogador.'); return false; } e.slowUntil = Math.max(e.slowUntil || 0, now + ms); tell(e, '😨 Um pavor sem motivo aperta o seu peito: ' + p.name + ' apavorou você (lento por 6 s).'); }
    else { e.fight = null; if (pavor) { e.flee = { id: p.id, until: now + ms }; if (typeof moodAdd === 'function') moodAdd(e, -3); } else { e.flee = null; if (typeof estPara === 'function') estPara(e, ms); e.ocuCalmo = now + ms; } }
    sfx(e.x, e.y, pavor ? '😨 apavorado' : '🫳 acalmado', '#f0b8d8', 0, true); return true; };
  CAM_FX.multidao = function (p, m, tx, ty, now) { const desce = m.q === 'desce', d = typeof escDia === 'function' ? escDia() : estDay(); p.feats = p.feats || {}; if (p.feats.multDia === d) { tell(p, 'A Voz da Multidão só se ergue uma vez por dia.'); return false; }
    const L = Object.values(S.npcs || {}).filter(n => !n.dead && !n.downed && !n.sleeping && (n.fl || 0) === (p.fl || 0) && dist(n.x, n.y, p.x, p.y) <= EMP.r); if (!L.length) { tell(p, 'Voz da Multidão: não há ninguém a 6 casas para ouvir.'); return false; } p.feats.multDia = d;
    for (const n of L) { if (typeof moodAdd === 'function') moodAdd(n, desce ? -EMP.humor : EMP.humor); sfx(n.x, n.y, desce ? '😠' : '🙂', '#f0b8d8'); } sfx(p.x, p.y, '📣 voz da multidão', '#f0b8d8', 0, true);
    let extra = ''; const C = typeof celRec === 'function' ? celRec() : null; if (C && (C.fome || 0) > 0) { if (desce && L.length >= EMP.turba) { C.fome += 1; extra = ' A fome já rondava: a multidão sai mais perto da revolta (um dia a menos).'; if (typeof sys === 'function') sys('✊ Uma voz atiça a multidão faminta de Nae. A revolta ficou mais perto.'); } else if (!desce) { C.fome = Math.max(0, C.fome - 1); extra = ' A fome ronda, mas a multidão se acalma: a revolta ficou um dia mais longe.'; if (typeof sys === 'function') sys('🕊 Uma voz acalma a multidão faminta de Nae.'); } }
    tell(p, '📣 ' + L.length + ' pessoa(s) ouviram: o humor de todas ' + (desce ? 'desceu' : 'subiu') + ' ' + EMP.humor + '.' + extra); if (typeof estateSave === 'function') estateSave(); return true; }; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  /* quem tem medo do mago não o denuncia */
  if (typeof ocuTestemunhas === 'function') Nae.gancho('ocuTestemunhas', 'sonho.medo', function (next, p) { const L = next(p); try { return L.filter(n => !oniTemMedo(n, p)); } catch (e) { return L; } }, 39900);
  /* e foge quando ele chega perto */
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'sonho.tick', function (next, now) { const r = next(now); try { const t = now_(); if (S.estate && t - (S.oniT || 0) > 1500) { S.oniT = t; for (const n of Object.values(S.npcs || {})) { const M = n.ocuMedo; if (!M) continue; if (M.ate <= gameNow()) { n.ocuMedo = null; continue; } if (n.dead || n.sleeping || n.downed || (n.flee && n.flee.until > t)) continue; const q = Object.values(S.players).find(o => memKey(o) === M.de && (o.fl || 0) === (n.fl || 0) && dist(o.x, o.y, n.x, n.y) < 4); if (q) n.flee = { id: q.id, until: t + 5000 }; } } } catch (e) { console.warn('sonho', e); } return r; }, 39900);
}

/* ---------------- CLIENTE ---------------- */
if (typeof ocuDialogos === 'function') ocuDialogos();
function ocuEscolha(id, titulo, texto, opts) { return function (aim, mw) { if (typeof document === 'undefined' || typeof escPainel4 !== 'function') return false; let h = '<div class="est-cost" style="margin:8px 12px">' + texto + '</div><div class="tq-btns">'; for (const [k, t] of opts) h += '<button class="est-btn" data-q="' + k + '">' + t + '</button>'; h += '</div>';
  const d = escPainel4('ocuesc_' + id, titulo, h); d.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { Net.send({ t: 'pskill', id, a: aim, tx: mw ? mw.x : undefined, ty: mw ? mw.y : undefined, q: b.dataset.q }); d.remove(); }); return true; }; }
if (typeof CAM_ANTES !== 'undefined') {
  CAM_ANTES.sonho = ocuEscolha('sonho', '🌙 Entrar no Sonho', 'Fique a 2 casas de quem dorme. Uma entrada por pessoa por noite.', [['segredo', '🤫 Tirar um segredo'], ['medo', '😨 Plantar medo<br><small>acorda de humor baixo; por um dia foge de você e não denuncia a sua magia</small>'], ['pesadelo', '😵 Dar pesadelo<br><small>não descansa esta noite</small>']]);
  CAM_ANTES.acalma = ocuEscolha('acalma', '🫳 Acalmar ou Apavorar', 'Aponte o mouse para o alvo antes de abrir. O efeito dura 6 s.', [['calma', '🫳 Acalmar<br><small>para de lutar</small>'], ['pavor', '😨 Apavorar<br><small>foge de você</small>']]);
  CAM_ANTES.multidao = ocuEscolha('multidao', '📣 Voz da Multidão', 'Todos os moradores a 6 casas ouvem. Uma vez por dia.', [['sobe', '🙂 Acalmar a multidão<br><small>+15 de humor em todos</small>'], ['desce', '😠 Atiçar a multidão<br><small>−15 de humor em todos</small>']]); }
