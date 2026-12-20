// ============================================================
//  GLADIADORES DE ROMA (v1.383.0, etapa 6 do equipamento histórico, entrega 1). Resumo do dono de 20/12 (etapa 6).
//  Séculos I a.C. a III d.C. Seis conjuntos de Roma FORA da escada recruta, soldado, elite:
//    · o tronco é só o cinto (balteus com subligáculo, 10%), as pernas são faixas acolchoadas (20%), e elmo, braço e
//      perna de metal protegem como elite (45%). As peças são soltas e se misturam; o traço vem de uma peça:
//      Múrmilo (elmo: bloquear com escudo grande gasta 30% menos pontos), Trácio (ocreas altas: golpe na perna causa 30%
//      menos), Retário (sem elmo; galerus: a esquiva gasta 30% menos fôlego), Secutor (elmo liso: a rede não o prende,
//      mas o fôlego volta 10% mais devagar), Hoplômaco (calças: +10% de dano com lança de uma mão) e Provocador
//      (cardiophylax: 30% no tronco). Só os elmos têm versão temperada (55%).
//    · Sica (25% do dano passa pelo bloqueio do escudo), tridente (estocada alcança ×1,8; ×1,3 em alvo preso na rede) e a
//      REDE: arremesso que prende por 2 s. O alvo não anda nem esquiva, mas ataca e defende, e um golpe dele corta a rede.
//      Monstros grandes e chefes só ficam lentos. A rede não se gasta: volta à mão depois de 12 s.
//    · Parmula (escudo pequeno). Sem foco nem veste ritual: Roma já tem os seus.
//  Armaria da Muralha: peças de 10% e 20%, parmula e rede. Forja: elmos, ocreas, manicas, cardiophylax, sica e tridente.
// ============================================================
const GLD = { rede: 2000, volta: 12000, redeK: 1.3, bloqueio: 0.7, perna: 0.7, esquiva: 0.7, folego: 0.9, lanca: 1.1,
  cor: { bronze: '#9a7434', bronzeC: '#c09a4e', bronzeE: '#5e4420', linho: '#d8ccb0', linhoE: '#a89a7a', couro: '#5a3a1e', couroE: '#2c1a0e', verm: '#8a1c14', pena: '#e6dfcc', rede: '#8a7a56' } };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = 'séculos I a.C. a III d.C.', RG = 'Império Romano', T = { mu: 'Traço: bloquear com escudo grande gasta 30% menos pontos do escudo.', tr: 'Traço: golpe na perna causa 30% menos.', re: 'Traço: a esquiva gasta 30% menos fôlego.', se: 'Traço: a rede não prende quem o usa; em troca, o fôlego volta 10% mais devagar.', ho: 'Traço: +10% de dano com lança de uma mão.', pr: 'Traço: protege o tronco em 30%, em vez dos 10% do cinto.' };
  const ELMOS = ['pc_gl_murmilo', 'pc_gl_grifo', 'pc_gl_secutor', 'pc_gl_hoplo', 'pc_gl_provoc'];
  povoPecas({ povo: 'roma',
    p: {
      pc_gl_murmilo: ['cabeca', 'bronze', 'Elmo de múrmilo', '🪖', 'elite', ['mu'], 0.45],
      pc_gl_grifo: ['cabeca', 'bronze', 'Elmo do grifo', '🪖', 'elite', ['tr'], 0.45],
      pc_gl_secutor: ['cabeca', 'bronze', 'Elmo liso de secutor', '🪖', 'elite', ['se'], 0.45],
      pc_gl_hoplo: ['cabeca', 'bronze', 'Elmo de hoplômaco com plumas', '🪖', 'elite', ['ho'], 0.45],
      pc_gl_provoc: ['cabeca', 'bronze', 'Elmo de provocador', '🪖', 'elite', ['pr'], 0.45],
      pc_gl_balteus: ['tronco', 'couro', 'Balteus com subligáculo', '🩲', 'recruta', ['mu', 'tr', 're', 'se', 'ho'], 0.1],
      pc_gl_cardio: ['tronco', 'bronze', 'Cardiophylax', '🛡️', 'soldado', ['pr'], 0.3],
      pc_gl_faixas: ['pernas', 'pano', 'Faixas acolchoadas', '🧦', 'recruta', ['mu', 'tr', 're', 'se', 'pr'], 0.2],
      pc_gl_calcas: ['pernas', 'pano', 'Calças acolchoadas de hoplômaco', '👖', 'recruta', ['ho'], 0.2],
      pc_gl_ocrea: ['pes', 'bronze', 'Ocrea curta', '🦿', 'elite', ['mu', 'se', 'pr'], 0.45],
      pc_gl_ocreas: ['pes', 'bronze', 'Ocreas altas', '🦿', 'elite', ['tr', 'ho'], 0.45],
      pc_gl_tornoz: ['pes', 'pano', 'Faixas de tornozelo', '🩹', 'recruta', ['re'], 0.2],
      pc_gl_manica: ['maos', 'bronze', 'Manica de gladiador', '💪', 'elite', ['mu', 'tr', 'se', 'ho', 'pr'], 0.45],
      pc_gl_galerus: ['maos', 'bronze', 'Manica com galerus', '💪', 'elite', ['re'], 0.45] },
    conj: { mu: 'Múrmilo', tr: 'Trácio', re: 'Retário', se: 'Secutor', ho: 'Hoplômaco', pr: 'Provocador' },
    temperada: ELMOS,
    traco: { pc_gl_murmilo: T.mu, pc_gl_murmilo_t: T.mu, pc_gl_ocreas: T.tr, pc_gl_galerus: T.re, pc_gl_secutor: T.se, pc_gl_secutor_t: T.se, pc_gl_calcas: T.ho, pc_gl_cardio: T.pr },
    rec: {
      pc_gl_murmilo: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_grifo: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_secutor: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_hoplo: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_provoc: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'],
      pc_gl_balteus: [{ hide: 2 }, 'artesao', 2, 'st_tailor'], pc_gl_cardio: [{ cobre: 3, estanho: 1, log: 1 }, 'ferreiro', 2, 'smith'], pc_gl_faixas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_gl_calcas: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_gl_tornoz: [{ pano: 2 }, 'artesao', 2, 'st_tailor'],
      pc_gl_ocrea: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_ocreas: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_manica: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'], pc_gl_galerus: [{ cobre: 5, estanho: 1, log: 1 }, 'ferreiro', 3, 'smith'] },
    hist: {
      pc_gl_murmilo: [E, RG, 'O múrmilo leva o nome de um peixe, o mormyros, lembrado na crista alta do elmo de aba larga.'],
      pc_gl_grifo: [E, RG, 'O elmo do trácio: aba larga e a crista curvada para a frente, que termina numa cabeça de grifo.'],
      pc_gl_secutor: [E, RG, 'O elmo do “perseguidor”: liso e redondo, de dois furos pequenos, sem nada onde a rede pudesse prender.'],
      pc_gl_hoplo: [E, RG, 'Elmo de aba larga com crista e uma pluma de cada lado, à moda dos hoplitas gregos.'],
      pc_gl_provoc: [E, RG, 'Sem crista nem aba, com a viseira de duas grades redondas e um protetor largo de nuca.'],
      pc_gl_balteus: [E, RG, 'O gladiador lutava de peito nu: só o subligáculo, a tanga de linho, preso pelo balteus, o cinto largo de bronze.'],
      pc_gl_cardio: [E, RG, 'O “guarda-coração”: uma placa de bronze no alto do peito, presa por tiras. Só o provocador a usava.'],
      pc_gl_faixas: [E, RG, 'As fasciae: faixas de linho acolchoado enroladas nas pernas, por baixo das ocreas.'],
      pc_gl_calcas: [E, RG, 'Acolchoado grosso das coxas aos tornozelos. O hoplômaco e o trácio precisavam dele: o escudo pequeno não cobria as pernas.'],
      pc_gl_ocrea: [E, RG, 'Uma caneleira só, na perna esquerda, a que ficava à frente atrás do escudo grande.'],
      pc_gl_ocreas: [E, RG, 'Duas caneleiras de bronze que passam do joelho. Compensavam o escudo pequeno do trácio e do hoplômaco.'],
      pc_gl_tornoz: [E, RG, 'O retário lutava descalço, com tiras de pano nos tornozelos: precisava de pés leves para fugir do secutor.'],
      pc_gl_manica: [E, RG, 'Proteção do braço da arma: acolchoado de linho coberto de lâminas de bronze, preso com tiras de couro.'],
      pc_gl_galerus: [E, RG, 'O galerus é a placa de bronze que sobe do ombro esquerdo do retário e protege o pescoço e o rosto. O braço leva a manica.'] } });
  /* só o elmo é temperado: o conjunto continua com o mesmo nome */
  for (const k of ELMOS) if (HIST[k] && HIST[k + '_t']) { const de = [].concat(HIST[k + '_t'].conjunto || [])[0], para = [].concat(HIST[k].conjunto || [])[0]; HIST[k + '_t'].conjunto = HIST[k].conjunto; if (de && para && LOOT[k + '_t']) LOOT[k + '_t'].desc = LOOT[k + '_t'].desc.split(de).join(para); }
  /* o Retário não usa elmo: cabeça vazia com as outras quatro peças dele */
  if (typeof histConjunto === 'function') { const _hcg = histConjunto; histConjunto = function (eq) { try { if (eq && !eq.cabeca && ['tronco', 'pernas', 'pes', 'maos'].every(e => { const h = eq[e] && HIST[eq[e]]; return h && h.conjunto && [].concat(h.conjunto).includes('Retário'); })) return 'Retário'; } catch (e) { } return _hcg(eq); }; }
  povoArmas({
    sica: { w: { n: 'Sica', reach: 0.8, dmg: 0.85, spd: 0.8, arc: 0.9, price: 90, icon: '🗡️', base: 'dagger', contorna: 0.25 }, kg: 0.9, cor: '#b0b4bc', forja: { ore: 2, log: 1 },
      desc: 'Lâmina curta e curva do trácio. Contorna o escudo: 25% do dano passa pelo bloqueio de quem defende com escudo. Uma mão.',
      hist: { povo: 'roma', epoca: E, regiao: 'Trácia e Império Romano', frase: 'Lâmina curva da Trácia, feita para alcançar atrás do escudo.' } },
    tridente: { w: { n: 'Tridente', reach: 1.1, dmg: 0.95, spd: 1.05, arc: 0.6, price: 120, icon: '🔱', base: 'spear', stabR: 1.8, redeK: GLD.redeK }, kg: 2.5, cor: '#a5793a', forja: { ore: 3, log: 2 },
      desc: 'O arpão de três pontas do retário. A estocada alcança ×1,8, e todo golpe causa 30% a mais em alvo preso na rede. Uma mão.',
      hist: { povo: 'roma', epoca: E, regiao: RG, frase: 'A fuscina, o arpão de três pontas dos pescadores.' } } });
  /* rede: arremesso sem dano, que prende (regra em gldRede) */
  if (typeof ARREM !== 'undefined') {
    ARREM.rede = { n: 'Rede', item: 'wp_rede', mun: ['wp_rede'], reload: GLD.volta, alc: 5, v: 13, dano: { wp_rede: 1 }, fica: 0, anim: 'arr_lanca', solta: 320, rede: 1 };
    WEAPONS.rede = { n: 'Rede', reach: 0.6, dmg: 0.3, spd: 1.0, arc: 0.8, k: 'wp_rede', price: 40, icon: '🕸️', noSev: 1, model: 'rede', arr: 1, base: 'dagger' };
    LOOT.wp_rede = { name: 'Rede', price: 40, icon: '🕸️', color: GLD.cor.rede, wpn: 'rede', desc: 'Rede de pesca com pesos de chumbo nas bordas. Arremesso: alcance 5. Não fere: prende o alvo por 2 s. Ele não anda nem esquiva, mas ataca e defende, e um golpe dele corta a rede. Monstros grandes e chefes só ficam lentos. A rede não se perde: volta à mão depois de 12 s. Leve 1.' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.wp_rede = 1.5; if (typeof WPN_KG !== 'undefined') WPN_KG.rede = 1.5; if (typeof USE !== 'undefined') USE.rede = { name: 'Rede', cat: 'Armas', K: 300, desc: 'Redes que prendem o alvo.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA.wp_rede = 1; if (typeof ARR_PONTA !== 'undefined') ARR_PONTA.rede = -0.2;
    histPoe('wp_rede', { povo: 'roma', epoca: E, regiao: RG, frase: 'Rede de pesca com pesos nas bordas, lançada para enredar o adversário.' }); if (typeof histBases === 'function') histBases(); }
  povoEscudos({ esc_parmula: { n: 30, kg: 2, tam: 'pequeno', nome: 'Parmula', preco: 45, cor: GLD.cor.bronze, desc: 'Escudo pequeno e quase quadrado do trácio, curvo, com a borda de bronze. Escudo pequeno: 80 pontos. Com arma de uma mão sacada, bloqueia golpes.',
    hist: { povo: 'roma', epoca: E, regiao: 'Trácia e Império Romano', frase: 'O escudinho do trácio mal cobria o tronco; por isso as duas caneleiras altas.' } } });
  povoLojas({
    st_arms: { pc_gl_balteus: 3, pc_gl_faixas: 3, pc_gl_calcas: 2, pc_gl_tornoz: 2, esc_parmula: 2, wp_rede: 2 },
    smith: { wp_sica: 2, wp_tridente: 2, pc_gl_murmilo: 1, pc_gl_grifo: 1, pc_gl_secutor: 1, pc_gl_hoplo: 1, pc_gl_provoc: 1, pc_gl_cardio: 1, pc_gl_ocrea: 2, pc_gl_ocreas: 2, pc_gl_manica: 2, pc_gl_galerus: 1 } });
}

/* ---------------- REGRAS ---------------- */
const gldLanca1 = k => { const W = WEAPONS[k]; return !!(W && !W.two && !W.arr && wpnBase(k) === 'spear'); };
const gldPreso = (q, now) => !!(q && now < (q.redeUntil || 0));
function gldSolta(q, w) { if (!q || !q.redeUntil) return; q.redeUntil = 0; near(q.x, q.y, { t: 'rede', w, id: q.id, ms: 0 }); }
/* a rede acertou: jogador fica preso (menos com o elmo de secutor); monstro comum quase para; grande e chefe ficam lentos */
function gldRede(A, p, q, k) { const now = now_();
  if (k === 'p') { if (p) q._hitBy = { k: 'p', id: p.id, t: now }; if (now < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); return; } if (p && inSafe(q.x, q.y)) witnessCrime(p, p.x, p.y);
    if (bzUsa(q, 'cabeca', /^pc_gl_secutor/)) { sfx(q.x, q.y, 'A rede escorrega!', '#e8d8a0', 0); return; }
    q.redeUntil = now + GLD.rede; q.lastCombat = now; near(q.x, q.y, { t: 'rede', w: 'p', id: q.id, ms: GLD.rede }); tell(q, 'Você está preso na rede: um golpe seu a corta.'); }
  else if (k === 'm') { if (!S.monsters[q.id]) return; const M = MON[q.type] || {};
    if (M.big || M.boss) q.slowUntil = Math.max(q.slowUntil || 0, now + GLD.rede); else { q.fslowUntil = Math.max(q.fslowUntil || 0, now + GLD.rede); q.fslowK = 0.02; }
    q.redeUntil = now + GLD.rede; near(q.x, q.y, { t: 'rede', w: 'm', id: q.id, ms: GLD.rede, g: M.big || M.boss ? 1 : 0 }); if (p && typeof useGain === 'function') useGain(p, 'rede', 1); } }
if (typeof Nae !== 'undefined') {
  if (typeof S !== 'undefined') {
    if (typeof arrHit === 'function') Nae.gancho('arrHit', 'gladiadores.rede', function (next, A, p, q, k, ...r) { if (!A || A.arr !== 'rede') return next(A, p, q, k, ...r); try { gldRede(A, p, q, k); } catch (e) { console.warn('rede', e); } }, 43990);
    /* a rede não se gasta: o arremesso devolve a que saiu, e a recarga de 12 s faz a espera */
    if (typeof arrSolta === 'function') Nae.gancho('arrSolta', 'gladiadores.volta', function (next, p) { const V = p && p.arrVai, n0 = V && V.k === 'rede' ? (p.inv.wp_rede || 0) : -1, r = next(p); if (n0 > 0 && (p.inv.wp_rede || 0) < n0) p.inv.wp_rede = n0; return r; }, 43991);
    /* preso: não anda nem esquiva. Galerus: esquiva 30% mais barata */
    if (typeof handleMove === 'function') Nae.gancho('handleMove', 'gladiadores.preso', function (next, p, m) { if (gldPreso(p, now_())) return; return next(p, m); }, 43992);
    if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'gladiadores.esquiva', function (next, from, m) { const p = m && m.t === 'dodge' && S.players && S.players[from]; if (!p) return next(from, m); if (gldPreso(p, now_())) return; if (!bzUsa(p, 'maos', /^pc_gl_galerus$/)) return next(from, m); const c = DODGE.cost; DODGE.cost = c * GLD.esquiva; try { return next(from, m); } finally { DODGE.cost = c; } }, 43993);
    /* um golpe de quem está preso corta a rede. Calças de hoplômaco: +10% com lança de uma mão */
    if (typeof playerStrike === 'function') Nae.gancho('playerStrike', 'gladiadores.golpe', function (next, p, k, ...r) { const a0 = p && p.atk, x = next(p, k, ...r), A = p && p.atk; if (!A || A === a0) return x; try { if (p.redeUntil) gldSolta(p, 'p'); if (gldLanca1(A.wpn) && bzUsa(p, 'pernas', /^pc_gl_calcas$/)) A.wdmg = (A.wdmg || 1) * GLD.lanca; } catch (e) { } return x; }, 43994);
    /* tridente em alvo preso: ×1,3. Sica: 25% do dano passa pelo bloqueio do escudo */
    if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'gladiadores.armas', function (next, p, q, A, now) { const W = A && WEAPONS[A.wpn], w0 = A && A.wdmg, sh0 = q ? (q.shieldHp ?? 100) : 0, hp0 = q ? q.hp : 0; if (W && W.redeK && gldPreso(q, now)) A.wdmg = (A.wdmg || 1) * W.redeK;
      try { const r = next(p, q, A, now); if (W && W.contorna && q && S.players[q.id] && !q.downed && (q.shieldHp ?? 100) < sh0 && q.hp >= hp0) { const B = STRIKES[A.k], M = MELEE[p.cls] || MELEE.knight, d = roll(p, B.mult * M.dmg * (A.wdmg || 1) * (1 + 0.6 * (A.c || 0)) * PVP_MELEE_K).dmg * W.contorna; damagePlayer(q, Math.max(1, Math.round(d)), { x: p.x, y: p.y, name: p.name }, 0, B.zone); sendStat(q); } return r; } finally { if (A) A.wdmg = w0; } }, 43995);
    if (typeof hitRolled === 'function') Nae.gancho('hitRolled', 'gladiadores.tridente', function (next, p, q, dmg, ...r) { try { const A = p && p.atk, W = A && WEAPONS[A.wpn]; if (W && W.redeK && q && S.monsters[q.id] && gldPreso(q, now_())) dmg = Math.round(dmg * W.redeK); } catch (e) { } return next(p, q, dmg, ...r); }, 43996);
    /* elmo de múrmilo: o escudo grande gasta 30% menos. Ocreas altas: golpe na perna causa 30% menos. Elmo de secutor: fôlego volta 10% mais devagar */
    if (typeof shieldWear === 'function') Nae.gancho('shieldWear', 'gladiadores.murmilo', function (next, p, n) { try { if (bzUsa(p, 'cabeca', /^pc_gl_murmilo/) && typeof escTam === 'function' && escTam(p) === ESC_TAM.grande) n *= GLD.bloqueio; } catch (e) { } return next(p, n); }, 43997);
    if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'gladiadores.ocreas', function (next, p, dmg, m, delay, zone, part, ...r) { try { if (p && (zone === 'legs' || /^(leg|foot)/.test(part || '')) && bzUsa(p, 'pes', /^pc_gl_ocreas$/)) dmg *= GLD.perna; } catch (e) { } return next(p, dmg, m, delay, zone, part, ...r); }, 43998);
    if (typeof survFactor === 'function') Nae.gancho('survFactor', 'gladiadores.secutor', function (next, p) { const f = next(p); try { return bzUsa(p, 'cabeca', /^pc_gl_secutor/) ? f * GLD.folego : f; } catch (e) { return f; } }, 43999);
  }
  /* cliente: quem está preso, o passo travado e a rede desenhada por cima */
  if (typeof G !== 'undefined') {
    if (typeof progEvent === 'function') Nae.gancho('progEvent', 'gladiadores.rede', function (next, m, now) { if (!m || m.t !== 'rede') return next(m, now); const eu = G.me && m.w === 'p' && m.id === G.me.id, e = m.w === 'm' ? G.monsters[m.id] : eu ? G.me : (G.players || {})[m.id]; if (e) { e.redeUntil = m.ms ? now + m.ms : 0; e.redeT0 = now; e.redeG = m.g || 0; } if (eu) G.redeUntil = m.ms ? now + m.ms : 0; return true; }, 44000);
    if (typeof speedMul === 'function') Nae.gancho('speedMul', 'gladiadores.preso', function (next) { const v = next(); return G.redeUntil && performance.now() < G.redeUntil ? v * 0.02 : v; }, 44001);
    const desenha = (alvo, ordem, mon) => Nae.gancho(alvo, 'gladiadores.rede', function (next, ctx, e, sx, sy, now) { const r = next(ctx, e, sx, sy, now); try { if (e && e.redeUntil > now) drawRede(ctx, e, sx, sy, now, mon); } catch (er) { } return r; }, ordem);
    if (typeof drawMonsterEntity === 'function') desenha('drawMonsterEntity', 44002, true); if (typeof drawHeroEntity === 'function') desenha('drawHeroEntity', 44003, false);
  }
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'gladiadores.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); if (String(skinId || '').split('~').includes('e30')) { L.shield = 'parmula'; L.shieldC = GLD.cor.bronze; } return L; }, 44004);
  /* peito nu: com o balteus ou o cardiophylax, o corpo é a pele do herói e o subligáculo de linho */
  if (typeof pcaLook === 'function') Nae.gancho('pcaLook', 'gladiadores.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3, T = typeof tone === 'function' ? tone : h => h; if (P && /^pc_gl_(balteus|cardio)$/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.skin; R.trunks = T(GLD.cor.linho); if (!P.pernas || /^pc_gl_/.test(P.pernas)) R.legs = R.skin; if (!P.pes || P.pes === 'pc_gl_tornoz') R.boots = R.skin; } } catch (e) { } return R; }, 44005);
}
/* a rede sobre o alvo: malha em losangos caindo dos ombros até o chão, com os pesos na borda */
function drawRede(ctx, e, sx, sy, now, monstro) { const left = e.redeUntil - now, al = Math.min(1, (now - (e.redeT0 || now)) / 160) * Math.min(1, left / 250), big = monstro && MON[e.type] && MON[e.type].big, w = big ? 30 : monstro ? 15 : 12, h = big ? 36 : monstro ? 20 : 30, N = 7;
  const P = (u, v) => { const a = (u - 0.5) * Math.PI * 1.15, k = 0.42 + 0.58 * Math.pow(v, 0.8); return [sx + Math.sin(a) * w * k, sy - h * (1 - v) + (1 - Math.cos(a)) * 2.5 * v]; };
  ctx.save(); ctx.globalAlpha = al * 0.9; ctx.lineCap = 'round'; ctx.strokeStyle = '#d2c49a'; ctx.lineWidth = 1.1; ctx.beginPath();
  for (let i = -N; i <= N; i++) for (const s of [1, -1]) { let on = false; for (let j = 0; j <= N; j++) { const u = (i + s * j) / N; if (u < 0 || u > 1) { on = false; continue; } const [x, y] = P(u, j / N); on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } }
  ctx.stroke(); ctx.fillStyle = '#5a5648'; for (let i = 0; i <= N; i++) { const [x, y] = P(i / N, 1); ctx.beginPath(); ctx.arc(x, y + 1, 1.6, 0, 6.3); ctx.fill(); }
  ctx.restore(); }

/* a rede em voo (v1.385): abre girando, com os pesos na borda, em vez do desenho de flecha */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof bowEvent === 'function' && typeof drawBowTop === 'function') {
  Nae.gancho('bowEvent', 'gladiadores.redeVoo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'rede') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now }; return true; } return next(m, now); }, 44007);
  Nae.gancho('drawBowTop', 'gladiadores.redeVoo', function (next, ctx, now) { next(ctx, now); const L = Object.values(G.arrPed || {}).filter(a => a.ak === 'rede'); if (!L.length) return; const ox = G.view.ox, oy = G.view.oy; ctx.save(); ctx.lineCap = 'round';
    for (const A of L) { const t = (now - A.t0) / 1000, p = iso(A.x + A.vx * t, A.y + A.vy * t), r = 5 + 13 * Math.min(1, t / 0.35); ctx.save(); ctx.translate(p.sx + ox, p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25); ctx.scale(1, 0.62); ctx.rotate(t * 5); ctx.strokeStyle = '#d2c49a'; ctx.lineWidth = 1.1; ctx.beginPath(); for (const k of [0.36, 0.68, 1]) { ctx.moveTo(r * k, 0); ctx.arc(0, 0, r * k, 0, 6.29); } for (let i = 0; i < 8; i++) { const a = i * 0.7854; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); ctx.fillStyle = '#5a5648'; for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.7, 0, 6.3); ctx.fill(); } ctx.restore(); } ctx.restore(); }, 44008);
}

/* ---------------- ARMAS E ESCUDO ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'gladiadores.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['sica', 'tridente', 'rede'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = GLD.cor;
  const g = new THREE.Group(), W = { obj: g }, { fer, cil, ferroM } = formaArma(g, S), br = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.bronze).convertSRGBToLinear(), metalness: 0.45, roughness: 0.5, envMapIntensity: 0.45 }), bo = (m, x, y, z, a, b, c) => { const o = mesh(sphG(1), m, x * S, y * S, z * S); o.scale.set(a * S, b * S, c * S); g.add(o); return o; }, tubo = (P, r, m, n = 12) => { const o = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S))), n, r * S, 6), m); g.add(o); return o; };
  if (k === 'sica') { /* lâmina curta que dobra para a frente no último terço, cabo de osso com pomo de bronze */
    const c = t => 0.15 * Math.pow(Math.max(0, t - 0.3) / 0.7, 1.7), N = 18, a = [], b = []; for (let i = 0; i <= N; i++) { const t = i / N, y = -0.02 - t * 0.4, f = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1, l = 0.021; a.push([c(t) + l * f + 0.001, y]); b.unshift([c(t) - l * f, y]); } ferroM(a.concat(b), -0.02, 0.011, fer);
    cil(0.027, 0.027, 0.012, br, 0, -0.016, 0, 12); cil(0.015, 0.0165, 0.12, mat('#d8cfb4', 'bone'), 0, 0.05, 0, 10); for (let i = 0; i < 3; i++) cil(0.0175, 0.0175, 0.006, br, 0, 0.02 + i * 0.03, 0, 10); bo(br, 0, 0.118, 0, 0.02, 0.016, 0.02); return W; }
  if (k === 'tridente') { /* haste de freixo, travessa de ferro e três pontas com farpa; a do meio é mais longa */
    const H = 1.75, b0 = 0.6, t = b0 - H; cil(0.0165, 0.0185, H, mat('#7a5630', 'wood'), 0, b0 - H / 2, 0, 10); cil(0.022, 0.02, 0.07, fer, 0, t + 0.035, 0, 10); bo(br, 0, b0 + 0.01, 0, 0.022, 0.026, 0.022);
    tubo([[-0.085, t - 0.03, 0], [-0.07, t + 0.0, 0], [0, t + 0.012, 0], [0.07, t + 0.0, 0], [0.085, t - 0.03, 0]], 0.011, fer, 14);
    for (const [x, l] of [[-0.085, 0.2], [0, 0.26], [0.085, 0.2]]) { const y0 = t - (x ? 0.03 : -0.01); tubo([[x, y0, 0], [x, y0 - l, 0]], 0.0095, fer, 4); const p = mesh(coneG(0.02 * S, 0.075 * S, 4), fer, x * S, (y0 - l - 0.03) * S, 0); p.rotation.x = PI; p.scale.z = 0.5; g.add(p); for (const s of [-1, 1]) { const f = mesh(coneG(0.008 * S, 0.04 * S, 4), fer, (x + s * 0.016) * S, (y0 - l + 0.012) * S, 0); f.rotation.z = s * 0.5; g.add(f); } } /* como a lança do jogo: ponta para cima e virada (flip) */ const q = new THREE.Group(); while (g.children.length) q.add(g.children[0]); q.rotation.x = PI; g.add(q); g.rotation.x = PI; W.flip = true; return W; }
  /* rede: recolhida na mão, pendurada num molho, com a corda enrolada no pulso e os pesos de chumbo */
  const rd = mat(C.rede, 'cloth'), ch = mat('#5a5648', 'metal'); tubo([[0, 0.05, 0], [0, -0.03, 0.005], [0.01, -0.1, 0]], 0.014, rd, 8);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, r = 0.05 + (i % 2) * 0.02; tubo([[0.005, -0.08, 0], [Math.cos(a) * r * 0.7, -0.2, Math.sin(a) * r * 0.7], [Math.cos(a) * r, -0.36, Math.sin(a) * r], [Math.cos(a + 0.5) * r * 1.2, -0.5 - (i % 3) * 0.03, Math.sin(a + 0.5) * r * 1.2]], 0.0065, rd, 12); bo(ch, Math.cos(a + 0.5) * r * 1.2, -0.515 - (i % 3) * 0.03, Math.sin(a + 0.5) * r * 1.2, 0.013, 0.016, 0.013); }
  for (const y of [-0.17, -0.26, -0.35, -0.44]) { const o = mesh(new THREE.TorusGeometry((0.04 + (-y - 0.17) * 0.11) * S, 0.005 * S, 5, 16).rotateX(PI / 2), rd, 0, y * S, 0); g.add(o); } for (let i = 0; i < 3; i++) g.add(mesh(new THREE.TorusGeometry(0.02 * S, 0.006 * S, 5, 12).rotateX(PI / 2), rd, 0, (0.0 + i * 0.016) * S, 0)); return W;
}, 43748);
if (typeof buildShield === 'function' && typeof THREE !== 'undefined') { const _bsgl = buildShield; buildShield = function (L, S, accM, trimM) {
  if (L.shield !== 'parmula') return _bsgl(L, S, accM, trimM);
  /* quase quadrada e curva como uma telha, vermelha, com a borda e a bossa de bronze e um grifo de rebites */
  const g = new THREE.Group(), C = GLD.cor, M = (h, mt2 = 0) => new THREE.MeshStandardMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), roughness: mt2 ? 0.45 : 0.75, metalness: mt2, side: THREE.DoubleSide }), vm = M(C.verm), br = M(C.bronzeC, 0.5), w = 0.19, h = 0.21, zf = x => 0.1 - 0.9 * x * x, N = 10, pos = [], idx = [];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= N; i++) { const x = -w + 2 * w * i / N; pos.push(x * S, (j ? h : -h) * S, zf(x) * S); } for (let i = 0; i < N; i++) idx.push(i, i + 1, N + 1 + i, i + 1, N + 2 + i, N + 1 + i); { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); g.add(mesh(ge, vm)); }
  const borda = P => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S)), true, 'catmullrom', 0.1), 80, 0.011 * S, 6, true), br)); { const P = []; for (let i = 0; i <= N; i++) { const x = -w + 2 * w * i / N; P.push([x, h, zf(x)]); } for (let i = N; i >= 0; i--) { const x = -w + 2 * w * i / N; P.push([x, -h, zf(x)]); } borda(P); }
  const b = mesh(sphG(0.05 * S), br, 0, 0, 0.1 * S); b.scale.z = 0.6; g.add(b); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 0.105, y = Math.sin(a) * 0.125; g.add(mesh(sphG(0.0095 * S), br, x * S, y * S, (zf(x) + 0.006) * S)); } return g; }; }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, torno, caixa, bola, meia, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = GLD.cor;
  const br = t => t ? mt('aco', '#b4bac6') : mt('bronze', C.bronze), brC = t => t ? mt('aco', '#d0d6e0') : mt('bronze', C.bronzeC), brE = t => t ? mt('aco', '#6a7080') : mt('bronze', C.bronzeE), la = h => mt('pano', h, { roughness: 1 }), couro = h => mt('couro', h || C.couro), preto = () => mt('liso', '#0e0c0a', { roughness: 0.9 });
  const Z0 = -0.006;
  /* cúpula, viseira que fecha o rosto (com as duas grades redondas ou os dois furos) e a aba larga */
  const cupula = (p, S, m) => p(torno([[0.0, 0.152], [0.07, 0.15], [0.13, 0.13], [0.175, 0.09], [0.2, 0.035], [0.205, 0]], S, 36, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]);
  const viseira = (p, S, m, e, olho, grade2) => { p(torno([[0.02, 0.154], [-0.05, 0.16], [-0.13, 0.152], [-0.185, 0.128], [-0.2, 0.11]], S, 36, 4, 2), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); p(aro(0.156, 0.007, S, 36), e, 0, 0.012 * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]);
    for (const s of [-1, 1]) { const x = s * 0.06, y = -0.03, z = 0.156; p(bola(olho, S, 12, 8), preto(), x * S, y * S, z * S, 0, s * 0.35, 0, [1, 1, 0.22]); if (grade2) { p(aro(olho + 0.004, 0.006, S, 18), e, x * S, y * S, (z + 0.004) * S, 0, s * 0.35, 0); for (const d of [-0.5, 0, 0.5]) { p(caixa(0.004, olho * 1.8, 0.004, S), e, (x + d * olho) * S, y * S, (z + 0.008) * S, 0, s * 0.35, 0); p(caixa(olho * 1.8, 0.004, 0.004, S), e, x * S, (y + d * olho) * S, (z + 0.008) * S, 0, s * 0.35, 0); } } }
    p(tubo(S, [[0, 0.01, 0.166], [0, -0.09, 0.172], [0, -0.19, 0.136]], 0.007, 10), e); };
  const aba = (p, S, m, e, r = 0.25) => { p(torno([[0.04, 0.15], [0.026, 0.2], [0.016, r]], S, 44, 3, 1), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.08]); p(aro(r, 0.007, S, 44), e, 0, 0.016 * S, Z0 * S, PI / 2, 0, 0, [1, 1.08, 1]); };
  /* crista de chapa: uma barbatana de frente para trás, com a altura dada por h(u), u de 0 (frente) a 1 (nuca) */
  const barbatana = (p, S, m, e, h, n = 14) => { const base = u => { const a = -1.15 + u * 2.6, r = 0.2; return [0, 0.02 + Math.cos(a) * r * 0.96, Math.sin(a) * -r * 1.02 + Z0]; }, top = u => { const b = base(u), a = -1.15 + u * 2.6, hh = h(u); return [0, b[1] + Math.cos(a) * hh, b[2] - Math.sin(a) * hh]; };
    for (const sx of [-1, 1]) grade(p, S, 1, n, (u, v) => { const b = base(v), t = top(v); return [sx * 0.011, b[1] + (t[1] - b[1]) * u, b[2] + (t[2] - b[2]) * u]; }, m, 1, 1); const B = []; for (let i = 0; i <= n; i++) B.push(top(i / n)); p(tubo(S, B, 0.0125, n * 3), e); return top; };
  const penas = (p, S, top, cor, n = 9, c = 0.07) => { for (let i = 0; i < n; i++) { const u = 0.12 + i / (n - 1) * 0.8, t = top(u), a = -1.15 + u * 2.6; p(tubo(S, [t, [0, t[1] + Math.cos(a) * c, t[2] - Math.sin(a) * c], [0, t[1] + Math.cos(a + 0.5) * c * 1.5, t[2] - Math.sin(a + 0.5) * c * 1.5]], 0.014, 6), la(cor)); } };
  CB.pc_gl_murmilo = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = br(t), e = brE(t); cupula(p, S, m); viseira(p, S, m, e, 0.034, 1); aba(p, S, m, e, 0.26);
    /* a crista alta e quadrada do peixe */ const top = barbatana(p, S, e, br(t), u => 0.06 + 0.035 * Math.sin(Math.min(1, u * 1.6) * PI / 2)); penas(p, S, top, t ? '#8a92a0' : C.verm, 9, 0.05); };
  CB.pc_gl_grifo = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = br(t), e = brE(t), c = brC(t); cupula(p, S, m); viseira(p, S, m, e, 0.034, 1); aba(p, S, m, e, 0.25);
    /* crista que sobe da nuca e dobra para a frente, com a cabeça do grifo: bico, olho e as orelhas */ const V = [[0, 0.12, -0.165], [0, 0.22, -0.13], [0, 0.3, -0.04], [0, 0.325, 0.07], [0, 0.29, 0.15]]; p(tubo(S, V, 0.024, 28), c, 0, 0, 0, 0, 0, 0, [0.55, 1, 1]); p(bola(0.036, S, 12, 9), c, 0, 0.285 * S, 0.165 * S, 0, 0, 0, [0.7, 1, 1.15]); p(new THREE.ConeGeometry(0.02 * S, 0.06 * S, 8), c, 0, 0.255 * S, 0.21 * S, PI * 0.68, 0, 0, [0.7, 1, 1]); for (const s of [-1, 1]) { p(new THREE.ConeGeometry(0.01 * S, 0.04 * S, 5), c, s * 0.015 * S, 0.325 * S, 0.145 * S, -0.5, 0, 0); p(bola(0.006, S, 6, 5), preto(), s * 0.024 * S, 0.292 * S, 0.178 * S); }
    for (let i = 0; i < 6; i++) { const u = i / 5, y = 0.16 + u * 0.14, z = -0.16 + u * 0.13; p(tubo(S, [[0, y, z], [0, y + 0.05, z - 0.05], [0, y + 0.06, z - 0.11]], 0.012, 6), la(t ? '#8a92a0' : C.pena)); } };
  CB.pc_gl_secutor = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = brC(t), e = brE(t); cupula(p, S, m); viseira(p, S, m, e, 0.016, 0);
    /* liso como um ovo: só uma barbatana baixa e redonda, e a gola curta sobre a nuca */ barbatana(p, S, m, e, u => 0.035 * Math.sin(u * PI)); p(torno([[-0.17, 0.132], [-0.2, 0.15], [-0.215, 0.175]], S, 30, 3, 0.6, PI * 1.1, PI * 0.45), m, 0, 0, Z0 * S); };
  CB.pc_gl_hoplo = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = br(t), e = brE(t); cupula(p, S, m); viseira(p, S, m, e, 0.034, 1); aba(p, S, m, e, 0.245);
    const top = barbatana(p, S, e, br(t), u => 0.04 + 0.04 * Math.sin(u * PI)); penas(p, S, top, t ? '#8a92a0' : C.verm, 11, 0.075);
    /* uma pluma alta de cada lado, presa na aba */ for (const s of [-1, 1]) { p(new THREE.CylinderGeometry(0.012 * S, 0.014 * S, 0.05 * S, 8), e, s * 0.165 * S, 0.06 * S, -0.02 * S); for (let i = 0; i < 4; i++) { const d = (i - 1.5) * 0.02; p(tubo(S, [[s * 0.165, 0.07, -0.02], [s * (0.185 + Math.abs(d) * 0.3), 0.2, -0.03 + d], [s * 0.18, 0.31, -0.06 + d * 2], [s * 0.15, 0.36, -0.11 + d * 2.5]], 0.013, 12), la(t ? '#c8ccd4' : C.pena)); } } };
  CB.pc_gl_provoc = (R, L, S, P, t) => { t = t === 1; semEnfeite(R, S); semAba(R, S); const { p } = novo(R.head, 'cabeca'), m = br(t), e = brE(t), c = brC(t); cupula(p, S, m); viseira(p, S, m, e, 0.04, 1);
    /* sem crista: reforço na testa, um botão no alto e o protetor largo de nuca */ p(aro(0.158, 0.011, S, 30, PI * 0.85), c, 0, 0.07 * S, Z0 * S, PI / 2, 0, PI * 0.075, [1, 1.06, 1]); p(bola(0.018, S, 10, 8), c, 0, 0.205 * S, Z0 * S); p(torno([[-0.15, 0.142], [-0.19, 0.19], [-0.2, 0.255]], S, 34, 3, 0.8, PI * 1.05, PI * 0.475), m, 0, 0, Z0 * S); for (let i = 0; i < 5; i++) { const a = PI + (i - 2) * 0.32; p(bola(0.008, S, 6, 5), c, Math.sin(a) * 0.235 * S, -0.192 * S, (Math.cos(a) * 0.235 + Z0) * S); } };
  for (const k of ['murmilo', 'grifo', 'secutor', 'hoplo', 'provoc']) CB['pc_gl_' + k + '_t'] = (R, L, S, P) => CB['pc_gl_' + k](R, L, S, P, 1);

  /* ---- tronco: o cinto largo de bronze sobre a tanga; o peito fica nu (pcaLook) ---- */
  const balteus = (R, S, P) => { const { p } = novo(R.spine, 'tronco'), m = br(), e = brE(), c = brC(), rC = raioC(P, 0.03, 0.03); faixa(p, P, S, 0.055, -0.065, 0.024, m); faixa(p, P, S, 0.062, 0.046, 0.03, e); faixa(p, P, S, -0.056, -0.072, 0.03, e); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + 0.2, r = rC(-0.005, a) + 0.004; p(bola(0.0095, S, 7, 5), c, Math.cos(a) * r * S, -0.005 * S, (-0.004 + Math.sin(a) * r) * S); } p(caixa(0.07, 0.085, 0.014, S), c, 0, -0.005 * S, frente(P, 0, -0.005, 0.034) * S); p(caixa(0.03, 0.045, 0.02, S), e, 0, -0.005 * S, frente(P, 0, -0.005, 0.04) * S);
    /* a ponta da tanga caindo na frente */ grade(p, S, 4, 4, (u, v) => { const x = (v - 0.5) * 0.17 * (1 - u * 0.55), y = -0.07 - u * 0.2; return [x, y, frente(P, Math.abs(x), -0.06, 0.03) + 0.004 - u * 0.012]; }, la(C.linho), 1, 1); return p; };
  TR.pc_gl_balteus = (R, L, S, P) => { balteus(R, S, P); };
  TR.pc_gl_cardio = (R, L, S, P) => { const p = balteus(R, S, P), m = br(), e = brE(), c = brC(), rC = raioC(P, 0.016, 0.016), cr = couro(C.couroE);
    /* placa de bronze no alto do peito, de cantos arredondados, com a borda, a bossa e as tiras cruzadas nas costas */ const pt = (u, v) => { const a = PI / 2 + (v * 2 - 1) * 0.62, y = 0.44 - u * 0.19, r = rC(y, a) + 0.004; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }, B = []; grade(p, S, 5, 12, pt, m, 1, 1); for (let j = 0; j <= 12; j++) B.push(pt(0, j / 12)); for (let i = 1; i <= 5; i++) B.push(pt(i / 5, 1)); for (let j = 11; j >= 0; j--) B.push(pt(1, j / 12)); for (let i = 4; i >= 0; i--) B.push(pt(i / 5, 0)); p(tubo(S, B, 0.0085, 70), e); { const q = pt(0.5, 0.5); p(bola(0.032, S, 12, 9), c, q[0] * S, q[1] * S, (q[2] + 0.004) * S, 0, 0, 0, [1, 1, 0.4]); } for (const [u, v] of [[0.18, 0.12], [0.18, 0.88], [0.82, 0.12], [0.82, 0.88]]) { const q = pt(u, v); p(bola(0.009, S, 6, 5), c, q[0] * 1.02 * S, q[1] * S, q[2] * 1.02 * S); }
    const r2 = raioC(P, 0.012, 0.012), volta = (y0, y1, a0, a1) => { const V = []; for (let j = 0; j <= 16; j++) { const k = j / 16, a = a0 + (a1 - a0) * k, y = y0 + (y1 - y0) * k, r = r2(y, a); V.push([Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]); } p(tubo(S, V, 0.0085, 40), cr); }; for (const s of [-1, 1]) { volta(0.43, 0.3, PI / 2 + s * 0.62, PI / 2 + s * 2.6); volta(0.27, 0.36, PI / 2 + s * 0.62, PI / 2 + s * 2.6); } };

  /* ---- pernas: anéis de acolchoado (y0 a y1, raio r0 a r1) ---- */
  const aneis = (q, S, y0, y1, r0, r1, n, m, e, g = 0.004) => { const dy = (y1 - y0) / n; for (let i = 0; i < n; i++) { const y = y0 + dy * i, r = r0 + (r1 - r0) * i / n, rn = r0 + (r1 - r0) * (i + 1) / n; q.p(torno([[y, r], [y + dy * 0.5, (r + rn) / 2 + g], [y + dy, rn]], S, 20, 3, 1), i % 2 ? e : m); } };
  PN.pc_gl_faixas = (R, L, S) => { const m = la(C.linho), e = la('#c4b694'); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); aneis(a, S, -0.17, -0.43, 0.097, 0.087, 5, m, e); aneis(b, S, 0.02, -0.31, 0.086, 0.064, 6, m, e); a.p(aro(0.098, 0.006, S, 20), couro(), 0, -0.172 * S, 0, PI / 2); } };
  PN.pc_gl_calcas = (R, L, S) => { const m = la('#b8a67e'), e = la('#8a7a58'), c = couro(C.couroE); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.hp, 'pernas'), b = novo(G0.kn, 'pernas'); aneis(a, S, -0.02, -0.43, 0.108, 0.094, 7, m, e, 0.006); aneis(b, S, 0.02, -0.36, 0.092, 0.066, 6, m, e, 0.006); for (let i = 0; i < 8; i++) { const an = i / 8 * 2 * PI; a.p(tubo(S, [-0.03, -0.16, -0.3, -0.42].map(y => [Math.cos(an) * (0.118 - (-0.03 - y) * 0.036), y, Math.sin(an) * (0.118 - (-0.03 - y) * 0.036)]), 0.0038, 10), c); } } };

  /* ---- pés ---- */
  const caneleira = (a, S, perfil, m, e, c) => { a.p(torno(perfil, S, 24, 3, 2, 3.5, -1.75), m); const yT = perfil[0][0], yM = perfil[2][0]; a.p(tubo(S, perfil.map(([y, r]) => [0, y, r + 0.004]), 0.0058, 14), e); a.p(bola(0.02, S, 9, 7), c, 0, yM * S, (perfil[2][1] + 0.004) * S, 0, 0, 0, [1, 1.2, 0.45]); for (const y of [perfil[1][0], perfil[perfil.length - 2][0]]) a.p(torno([[y, 0.09], [y - 0.016, 0.088]], S, 16, 3, 0.3, 2.9, 1.7), couro(C.couroE)); void yT; };
  const descalco = (R, S, m) => { for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); for (let i = 0; i < 4; i++) a.p(aro(0.066 - i * 0.0015, 0.0075, S, 18), m, 0, (-0.33 - i * 0.026) * S, 0, PI / 2 + (i % 2 ? 0.14 : -0.14)); } };
  PS.pc_gl_tornoz = (R, L, S) => descalco(R, S, la(C.linho));
  /* ocrea curta: só na perna do escudo (a esquerda), sobre as faixas; a outra fica com a tira no tornozelo */
  PS.pc_gl_ocrea = (R, L, S) => { descalco(R, S, la(C.linhoE)); const a = novo(R.LB.kn, 'pes'); caneleira(a, S, [[0.0, 0.086], [-0.06, 0.093], [-0.16, 0.091], [-0.26, 0.08], [-0.32, 0.074]], br(), brE(), brC()); };
  PS.pc_gl_ocreas = (R, L, S) => { descalco(R, S, la(C.linhoE)); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'); caneleira(a, S, [[0.13, 0.082], [0.05, 0.097], [-0.1, 0.093], [-0.24, 0.082], [-0.33, 0.073]], br(), brE(), brC()); a.p(meia(0.088, S), brC(), 0, 0.035 * S, 0.02 * S, PI / 2, 0, 0, [0.95, 0.9, 1.1]); } };

  /* ---- mãos ---- */
  const manica = (A, S, m, e, cr) => { const up = novo(A.sh, 'maos'), lo = novo(A.hand, 'maos'); for (let k = 0; k < 7; k++) up.p(torno([[0.0 - k * 0.042, 0.08 - k * 0.0015], [-0.024 - k * 0.042, 0.083 - k * 0.0015], [-0.05 - k * 0.042, 0.079 - k * 0.0015]], S, 20, 3, 0.6), k % 2 ? e : m); for (let k = 0; k < 5; k++) lo.p(torno([[0.03 + k * 0.034, 0.062 + k * 0.003], [0.047 + k * 0.034, 0.066 + k * 0.003], [0.066 + k * 0.034, 0.064 + k * 0.003]], S, 20, 3, 0.6), k % 2 ? e : m); for (const y of [-0.06, -0.19]) up.p(aro(0.088, 0.0055, S, 18), cr, 0, y * S, 0, PI / 2); lo.p(aro(0.066, 0.0055, S, 16), cr, 0, 0.04 * S, 0, PI / 2); return up; };
  const pulso = (A, S, cr) => { const g = novo(A.hand, 'maos'); for (const y of [0.05, 0.075, 0.1]) g.p(aro(0.062 + (y - 0.05) * 0.1, 0.006, S, 16), cr, 0, y * S, 0, PI / 2); };
  MA.pc_gl_manica = (R, L, S) => { manica(R.A, S, la(C.linho), br(), couro(C.couroE)); pulso(R.B, S, couro()); };
  /* retário: a manica vai no braço esquerdo, com o galerus subindo do ombro; o direito, da rede, só a tira */
  MA.pc_gl_galerus = (R, L, S) => { const up = manica(R.B, S, la(C.linho), br(), couro(C.couroE)), m = br(), e = brE(), ini = -PI / 2 - 1.5; up.p(torno([[0.2, 0.14], [0.13, 0.122], [0.05, 0.106], [-0.03, 0.097], [-0.09, 0.094]], S, 24, 4, 1, 3.0, ini), m); up.p(torno([[0.212, 0.146], [0.2, 0.14], [0.188, 0.146]], S, 24, 3, 0.3, 3.0, ini), e); for (let i = 0; i < 5; i++) { const a = ini + 0.3 + i * 0.6; up.p(bola(0.0095, S, 6, 5), brC(), Math.sin(a) * 0.112 * S, 0.06 * S, Math.cos(a) * 0.112 * S); } pulso(R.A, S, couro()); };
})();
