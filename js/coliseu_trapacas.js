/* Coliseu, fase 2, entrega 4 (v1.408.0): AS TRAPAÇAS. Além do suborno das estacas, quatro formas novas de roubar na arena.
   Todas escondidas: o jogo não anuncia que existem, quem conversa com as pessoas certas descobre. Cada uma tem a sua chance
   de ser descoberta no fim da luta, com perda de fama anunciada a todos.
   Com Bruto Pelágio, o das armadilhas (subsolo do Coliseu):
     · AZEITE NA AREIA (60 de ouro): na sua próxima luta (contrato ou desafio) o adversário escorrega de tempos em tempos.
     · VENENO (1 frasco de veneno + 50 de ouro): na comida do seu adversário de hoje, ou na do campeão de uma casa nobre.
       O envenenado entra na luta com 30% a menos de vida. Serve para ganhar a luta, ou a aposta contra o campeão.
   Com o guarda do Ludus (no portão da escola):
     · COMPRAR O ADVERSÁRIO (três vezes a inscrição do contrato): o gladiador da casa entrega a luta: bate fraco e cai cedo.
     · APOSTAR CONTRA SI MESMO (50, 100 ou 200): o guarda aposta por você no seu adversário. Perdendo a luta, você recebe pela
       cotação dele, até no máximo 2,5 vezes, menos os 10% da casa.
   Descoberta: azeite 20% (−30 de fama), veneno 25% (−40), adversário comprado 30% (−50, e o prêmio volta para a casa), aposta
   contra si 25% (−40, e o ganho é confiscado). Se a vítima era o campeão de uma casa, a casa fica sabendo quem foi: −15 de
   favor com ela. Tudo vale só para o dia de jogos em que foi pago. */
const COLZ = { azeite: { preco: 60, risco: 0.2, fama: 30, cada: [6000, 9000], tombo: 1500 }, veneno: { preco: 50, item: 'poison', risco: 0.25, fama: 40, vida: 0.7 }, comprado: { vezes: 3, risco: 0.3, fama: 50, dano: 0.35, cai: 0.55 },
  contra: { valores: [50, 100, 200], risco: 0.25, fama: 40, casa: 0.9, pvp: 1.8, teto: 2.5 }, casaFavor: -15 };
function colzDe(p) { const E = S.colEv; if (!E) return null; S.colSabs = S.colSabs || {}; const q = S.colSabs[p.id]; if (q && q.ev === E.t0) return q; return S.colSabs[p.id] = { ev: E.t0 }; }
function colzMinha(p) { const fila = S.colFila || []; return fila.find(c => (c.pid === p.id || c.qid === p.id) && (!c.tipo || c.tipo === 'pvp')) || null; }
function colzFala(n, p, t) { near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: t, ms: 1 }); Net.toOne(p.id, { t: 'npc', n: n.id, text: t }); }
function colzPaga(p, v) { if ((p.gold || 0) < v) return false; p.gold -= v; sendStat(p); return true; }
/* com Bruto Pelágio, no subsolo */
function colzAzeite(p) { const n = S.npcs.col_arm; if (!n || dist(p.x, p.y, n.x, n.y) > 4 || (p.fl || 0) !== -1) return; const Z = colzDe(p), c = colzMinha(p); if (!Z || !c) { colzFala(n, p, 'Você não tem luta marcada hoje. Sem luta, sem azeite.'); return; } if (Z.azeite) { colzFala(n, p, 'Já está combinado. Não fica voltando aqui.'); return; }
  if (!colzPaga(p, COLZ.azeite.preco)) { colzFala(n, p, 'São ' + COLZ.azeite.preco + ' de ouro. Azeite bom é caro.'); return; } Z.azeite = 1; colzFala(n, p, '(cochicha) Um jarro de azeite no lado dele da areia. Ele vai dançar bonito.'); }
function colzVeneno(p, alvo) { const n = S.npcs.col_arm; if (!n || dist(p.x, p.y, n.x, n.y) > 4 || (p.fl || 0) !== -1) return; const E = S.colEv, R = colPlantel(); if (!E || !R) { colzFala(n, p, 'Só em dia de jogos. Comida envenenada de véspera perde a força.'); return; }
  if (!(p.inv && p.inv[COLZ.veneno.item] > 0)) { colzFala(n, p, 'Traga o veneno. Eu só ponho na comida; não vendo frasco.'); return; }
  let g = null, Z = null; if (alvo === 'meu') { Z = colzDe(p); if (!colzMinha(p)) { colzFala(n, p, 'Você não tem adversário marcado hoje.'); return; } if (Z.veneno) { colzFala(n, p, 'A tigela dele já está temperada.'); return; } }
  else { g = R.glad.find(q => q.vivo && q.casa === alvo); if (!g) return; if (g.ven && g.ven.ev === E.t0) { colzFala(n, p, 'Alguém já cuidou do prato desse aí hoje.'); return; } }
  if ((p.gold || 0) < COLZ.veneno.preco) { colzFala(n, p, 'São ' + COLZ.veneno.preco + ' de ouro pelo risco, fora o frasco.'); return; } colzPaga(p, COLZ.veneno.preco); p.inv[COLZ.veneno.item]--; if (!p.inv[COLZ.veneno.item]) delete p.inv[COLZ.veneno.item]; sendStat(p);
  if (g) { g.ven = { ev: E.t0, por: estOwner(p), nome: p.name }; colzFala(n, p, '(cochicha) ' + g.nome + ' vai comer bem hoje. Se ele lutar, aposte contra.'); estateSave(); } else { Z.veneno = 1; colzFala(n, p, '(cochicha) O seu adversário vai entrar na areia de estômago virado.'); } }
/* com o guarda do Ludus, no portão */
function colzCompra(p) { const n = S.npcs.col_gua; if (!n || dist(p.x, p.y, n.x, n.y) > 4.5) return; const Z = colzDe(p), c = colzMinha(p); if (!Z || !c || c.tipo) { colzFala(n, p, 'Você não tem contrato assinado hoje. Recado para quem?'); return; } if (Z.comprado) { colzFala(n, p, 'O recado já foi. Ele sabe o que fazer.'); return; }
  const v = COLC.entrada[c.g] * COLZ.comprado.vezes; if (!colzPaga(p, v)) { colzFala(n, p, 'Para um ' + COLG.graus[c.g] + ' entregar a luta são ' + v + ' de ouro. Metade é dele, metade é minha.'); return; } Z.comprado = 1; colzFala(n, p, '(baixo) Eu levo a bolsa à cela. Ele vai bater de leve e cair cedo. Não comemore demais.'); }
function colzContra(p, v) { const n = S.npcs.col_gua; if (!n || dist(p.x, p.y, n.x, n.y) > 4.5) return; v = v | 0; if (!COLZ.contra.valores.includes(v)) return; const Z = colzDe(p), c = colzMinha(p); if (!Z || !c) { colzFala(n, p, 'Você não tem luta marcada hoje.'); return; } if (Z.contra) { colzFala(n, p, 'Já apostei por você. Uma vez por luta.'); return; }
  if (!colzPaga(p, v)) { colzFala(n, p, 'Preciso das ' + v + ' moedas na mão.'); return; } Z.contra = v; colzFala(n, p, '(baixo) ' + v + ' de ouro no outro, no meu nome. Se você cair, a gente recebe. Se ganhar, perdeu a aposta.'); }
/* o envenenado entra com menos vida */
if (typeof colGladNpc === 'function') Nae.gancho('colGladNpc', 'coliseu.veneno', function (next, g, lado) { const n = next(g, lado), E = S.colEv; if (n && g && g.ven && E && g.ven.ev === E.t0) { n.maxHp = Math.round(n.maxHp * COLZ.veneno.vida); n.hp = n.maxHp; n.colGlad.ven = g.ven; g.ven = null; } return n; }, 46120);
function colzDescobre(p, key, nome, que, perda, casaVitima) { const R = colRec(), F = p ? colFicha(p) : R.pl && R.pl[key]; if (F) F.fama = Math.max(0, F.fama - perda); if (typeof sys === 'function') sys('Arena: Marcus Vettius descobriu que ' + nome + ' ' + que + '! -' + perda + ' de fama.');
  if (casaVitima && typeof hRec === 'function' && typeof HOUSE_BY !== 'undefined' && HOUSE_BY[casaVitima]) { const H = hRec(); H.favor[key] = H.favor[key] || {}; H.favor[key][casaVitima] = Math.max(0, (H.favor[key][casaVitima] || 0) + COLZ.casaFavor); if (typeof hNews === 'function') hNews('A ' + HOUSE_BY[casaVitima].n + ' soube que ' + nome + ' ' + que + '.'); if (p) tell(p, 'A ' + HOUSE_BY[casaVitima].n + ' ficou sabendo: ' + COLZ.casaFavor + ' de favor com ela.'); } }
Nae.gancho('colLutaTick', 'coliseu.trapacas', function (next, now, dt) { const Lu = S.colLuta; if (!Lu) return next(now, dt); const jog = Lu.tipo === 'pl' ? [Lu.A] : Lu.tipo === 'pvp' ? [Lu.A, Lu.B] : [];
  /* no começo da luta de um jogador: recolhe as trapaças pagas hoje */
  if (jog.length && !Lu.trp) { Lu.trp = {}; for (const p of jog) { const Z = S.colSabs && S.colSabs[p.id]; if (Z && S.colEv && Z.ev === S.colEv.t0 && (Z.azeite || Z.veneno || Z.comprado || Z.contra)) { Lu.trp[p.id] = { azeite: Z.azeite, veneno: Z.veneno, comprado: Lu.tipo === 'pl' ? Z.comprado : 0, contra: Z.contra }; delete S.colSabs[p.id]; } } }
  if (jog.length && Lu.fase === 'luta') { for (const p of jog) { const T = Lu.trp[p.id]; if (!T) continue; const adv = Lu.tipo === 'pl' ? Lu.B : (Lu.A === p ? Lu.B : Lu.A), npc = Lu.tipo === 'pl';
      if (T.veneno && !T.venOk) { T.venOk = 1; if (npc) { adv.maxHp = Math.round(adv.maxHp * COLZ.veneno.vida); adv.hp = Math.min(adv.hp, adv.maxHp); } else { adv.hp = Math.min(adv.hp, Math.round(adv.maxHp * COLZ.veneno.vida)); sendStat(adv); tell(adv, 'Você entra na areia com o estômago virado. Alguma coisa na comida...'); } }
      if (T.azeite) { if (!T.azT) T.azT = now + COLZ.azeite.cada[0] * (0.5 + Math.random() * 0.5); else if (now >= T.azT) { T.azT = now + COLZ.azeite.cada[0] + Math.random() * (COLZ.azeite.cada[1] - COLZ.azeite.cada[0]); sfx(adv.x, adv.y, 'Escorregou!', '#e0d090', 0, true);
          if (npc) { adv.colGlad.preso = now + COLZ.azeite.tombo; adv.walk = false; near(adv.x, adv.y, { t: 'anim', w: 'n', id: adv.id, a: 'hurt', ms: 900 }, 45); } else { adv.knockUntil = now + COLZ.azeite.tombo; near(adv.x, adv.y, { t: 'anim', w: 'p', id: adv.id, a: 'hurt', ms: 900 }, 45); tell(adv, 'A areia está escorregadia: você foi ao chão!'); } if (typeof colGritos === 'function') colGritos(0.5); } }
      if (T.comprado && npc && adv.hp <= adv.maxHp * COLZ.comprado.cai && adv.hp > adv.maxHp * 0.12) adv.hp = Math.floor(adv.maxHp * 0.1); } }
  const r = next(now, dt);
  /* no fim: a aposta contra si, e o lanista pode descobrir cada trapaça */
  if (S.colLuta === Lu && !Lu.trpFim && Lu.vencedor != null && (Lu.fase === 'sai' || Lu.fase === 'execucao')) { Lu.trpFim = 1; try { const R = colRec(), gb = R.glad.find(g => g.gid === Lu.gb), ga = R.glad.find(g => g.gid === Lu.ga);
      for (const p of jog) { const T = Lu.trp && Lu.trp[p.id]; if (!T) continue; const venceu = Lu.vencedor === p.id, key = estOwner(p), casaAdv = Lu.tipo === 'pl' && gb ? gb.casa : null;
        if (T.contra) { if (venceu) tell(p, 'Você venceu: a aposta contra você mesmo (' + T.contra + ') está perdida.'); else { const cot = Math.min(COLZ.contra.teto, Lu.tipo === 'pl' && Lu.cot ? Lu.cot.mb : COLZ.contra.pvp),   /* teto: apostar no azarão e cair de propósito não pode render uma fortuna */ ganho = Math.round(T.contra * cot * COLZ.contra.casa);
            if (Math.random() < COLZ.contra.risco) { colzDescobre(p, key, p.name, 'apostou contra si mesmo e entregou a luta', COLZ.contra.fama, null); tell(p, 'O lanista confiscou a aposta.'); } else { p.gold = (p.gold || 0) + ganho; sendStat(p); tell(p, 'O guarda do Ludus passa a sua parte da aposta: +' + ganho + ' de ouro.'); } } }
        if (T.azeite && Math.random() < COLZ.azeite.risco) colzDescobre(p, key, p.name, 'mandou derramar azeite na areia', COLZ.azeite.fama, casaAdv);
        if (T.veneno && Math.random() < COLZ.veneno.risco) colzDescobre(p, key, p.name, 'envenenou a comida do adversário', COLZ.veneno.fama, casaAdv);
        if (T.comprado && Math.random() < COLZ.comprado.risco) { colzDescobre(p, key, p.name, 'comprou o adversário para entregar a luta', COLZ.comprado.fama, casaAdv); if (venceu) { const pr = COLC.premio[Lu.g] * (typeof colMult === 'function' ? colMult() : 1), tira = Math.min(p.gold || 0, pr); p.gold -= tira; sendStat(p); tell(p, 'O prêmio volta para a casa: -' + tira + ' de ouro.'); } } }
      /* gladiador envenenado por alguém (campeão de casa): o lanista pode descobrir quem foi */
      for (const [n, g] of [[Lu.A, ga], [Lu.B, gb]]) { const V = n && n.colGlad && n.colGlad.ven; if (!V || !g) continue; n.colGlad.ven = null; if (Math.random() < COLZ.veneno.risco) { const p = Object.values(S.players).find(q => estOwner(q) === V.por); colzDescobre(p, V.por, V.nome, 'envenenou ' + g.nome, COLZ.veneno.fama, g.casa); } }
      if (typeof estateSave === 'function') estateSave(); } catch (e) { console.warn('trapacas', e && e.stack); } }
  return r; }, 46121);
/* o adversário comprado bate de leve */
if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'coliseu.comprado', function (next, p, raw, m, delay, zone, part) { const Lu = S.colLuta, T = Lu && Lu.tipo === 'pl' && Lu.trp && p && Lu.trp[p.id]; if (T && T.comprado && m && Lu.B && m.id === Lu.B.id) raw = Math.max(1, Math.round(raw * COLZ.comprado.dano)); return next(p, raw, m, delay, zone, part); }, 46122);
/* quem pagou e não lutou (os jogos acabaram antes): o dinheiro não volta, é o risco do negócio; as marcas do dia somem */
if (typeof colTermina === 'function') Nae.gancho('colTermina', 'coliseu.trapacas', function (next, now) { S.colSabs = {}; return next(now); }, 46123);
if (typeof npcAction === 'function') Nae.gancho('npcAction', 'coliseu.trapacas', function (next, p, m) { if (!m) return next(p, m);
  if (m.n === 'col_arm' && m.a === 'colzAzeite') { colzAzeite(p); return; } if (m.n === 'col_arm' && m.a === 'colzVen') { colzVeneno(p, String(m.c || 'meu')); return; }
  if (m.n === 'col_gua' && m.a === 'colzCompra') { colzCompra(p); return; } if (m.n === 'col_gua' && m.a === 'colzContra') { colzContra(p, m.v); return; } return next(p, m); }, 46124);
if (typeof NPC_DIALOG !== 'undefined') { if (NPC_DIALOG.col_arm) NPC_DIALOG.col_arm.opts = NPC_DIALOG.col_arm.opts.concat([['🫒 Azeite na areia, na minha próxima luta — ' + COLZ.azeite.preco + ' de ouro', { a: 'colzAzeite' }], ['☠ Veneno na comida do meu adversário de hoje — 1 veneno e ' + COLZ.veneno.preco + ' de ouro', { a: 'colzVen', c: 'meu' }]],
    (typeof HOUSES !== 'undefined' ? HOUSES : []).map(h => ['☠ Veneno na comida do campeão da ' + h.n + ' — 1 veneno e ' + COLZ.veneno.preco + ' de ouro', { a: 'colzVen', c: h.id }]));
  if (NPC_DIALOG.col_gua) { NPC_DIALOG.col_gua.greet = 'O Ludus é da casa do lanista. Pode entrar e treinar nos postes; nas celas, não mexa com ninguém. (baixa a voz) A não ser que tenha um recado... e uma bolsa.';
    NPC_DIALOG.col_gua.opts = [['💰 Levar um recado ao meu adversário de hoje: que ele entregue a luta — três vezes a inscrição', { a: 'colzCompra' }]].concat(COLZ.contra.valores.map(v => ['🎲 Apostar contra mim mesmo, no seu nome — ' + v + ' de ouro', { a: 'colzContra', v }])); } }
