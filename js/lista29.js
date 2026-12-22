// ============================================================
//  LISTA 29 (09/12, v1.279.0) — pedidos da madrugada de 09/12
//  No mesmo pedido, em outros arquivos: ferramenta da mão sai do cinto (inventario.js), direção travada no recurso
//  (jobs.js), seguranças na garupa e na carroça e com armas variadas, arqueiro de longe e doméstico que mora na
//  Herdade (staff.js), "Todas as plantas" na coleta automática (autocoleta.js), trabalhadores com regador e estufa e
//  2 de fora (herdade12.js), reanimar o cavalo sem tônico (cavalo.js).
//  Aqui (cliente): o visual das armas dos seguranças, o ritmo fixo do cavalo, a mudança do doméstico e o aviso do
//  cavalo caído.
// ============================================================
const L29 = { armas: ['waraxe', 'mace', 'spear', 'halberd', 'greatsword', 'bow'], bases: ['v_segm', 'v_segm2', 'v_segf'] };

if (typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  /* ---- seguranças: um tipo de NPC por arma (v_segm_mace etc.); o arqueiro é da classe arqueiro, com o arco ---- */
  if (typeof NPC_LOOKS !== 'undefined') for (const b of L29.bases) for (const a of L29.armas) { const k = b + '_' + a, f = NPC_LOOKS[b]; if (!f || NPC_LOOKS[k]) continue;
    if (a === 'bow') NPC_LOOKS[k] = () => { const L0 = f(), H = heroLook('archer', 'iron', '#4a3a2a'); return Object.assign({}, H, { body: L0.body, body2: L0.body2, accent: L0.accent, trim: L0.trim, head: 'none', hair: L0.hair, hairStyle: L0.hairStyle, beard: L0.beard, cape: false, capeTone: null, skin: L0.skin }); };
    else NPC_LOOKS[k] = () => { const L0 = f(); L0.weapon = (WEAPONS[a] && WEAPONS[a].model) || a; if (WEAPONS[a] && WEAPONS[a].two) L0.shield = null; return L0; };
    if (typeof NPC_CLS !== 'undefined') NPC_CLS[k] = a === 'bow' ? 'archer' : (NPC_CLS[b] || 'knight');
    if (typeof FEM_KINDS !== 'undefined' && FEM_KINDS.has(b)) FEM_KINDS.add(k); }

  /* ---- cavalo: ritmo fixo (Caps Lock ou roda de emojis). Escolha a andadura com Shift e trave: solte as teclas e ele
     segue nesse ritmo (pela estrada, ou reto) até o fôlego acabar; as direções continuam virando ---- */
  function l29Aviso(t) { if (typeof showToast === 'function') showToast(t); }
  function l29Fixo(on) { const C = G.cav; if (!C || !C.id) return; if (on && C.exausto) { l29Aviso('🐴 Sem fôlego: deixe ele descansar a passo antes de travar o ritmo.'); return; }
    C.fixo = on ? 1 : 0; C.toque = performance.now(); if (on && C.vDir == null && G.me) { const a = G.me.fa != null ? G.me.fa : 0; C.vDir = [Math.cos(a), Math.sin(a)]; }
    const nm = (typeof CAVJ !== 'undefined' && CAVJ.nomesNivel) ? CAVJ.nomesNivel[(C.nivel | 0) + 1] : ''; l29Aviso(on ? '🐴 Ritmo fixo' + (nm ? ': ' + String(nm).toLowerCase() : '') + '. Solte as teclas e ele segue até o fôlego acabar. Shift sobe a andadura; Caps Lock solta.' : '🐴 Ritmo solto.'); if (typeof cavHud === 'function') cavHud(); }
  if (typeof cavNivelAgora === 'function') { const _na = cavNivelAgora; cavNivelAgora = function () { const C = G.cav; if (C && C.fixo) C.toque = performance.now(); return _na.apply(this, arguments); }; }
  if (typeof cavMove === 'function') { const _mv = cavMove; cavMove = function (v, me, now, dt) { const C = G.cav;
      if (C && C.fixo) { if (!C.id || G.carona) C.fixo = 0; else if (C.exausto) { C.fixo = 0; l29Aviso('🐴 O fôlego acabou: o ritmo fixo soltou.'); } else { C.toque = performance.now(); if (!v && !C.auto && C.vDir) v = C.vDir.slice(); } }
      return _mv.call(this, v, me, now, dt); }; }
  if (typeof cavHud === 'function') { const _hud = cavHud; cavHud = function () { const r = _hud.apply(this, arguments); try { const d = document.getElementById('cvhud'); if (d && G.cav && G.cav.fixo && !d.querySelector('.l29fx')) d.insertAdjacentHTML('beforeend', '<div class="l29fx" style="font-size:11px;color:#e8c860">🔒 ritmo fixo · Caps Lock solta</div>'); } catch (e) { } return r; }; }
  if (typeof cavEspaco === 'function') { const _es = cavEspaco; cavEspaco = function () { if (G.cav && G.cav.fixo) G.cav.fixo = 0; return _es.apply(this, arguments); }; }
  window.addEventListener('keydown', e => { if ((e.key || '').toLowerCase() !== 'capslock' || e.repeat) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return; if (!(G.cav && G.cav.id) || G.carona) return; l29Fixo(!G.cav.fixo); });
  if (typeof emoteList === 'function') Nae.gancho('emoteList', 'lista29.roda', function (next) { const L = next().slice(); try { if (G.cav && G.cav.id && !G.carona && !L.some(e => e.k === 'l29fixo')) L.push(G.cav.fixo ? { k: 'l29fixo', n: 'Soltar o ritmo', i: '🔓' } : { k: 'l29fixo', n: 'Manter o ritmo', i: '🔒' }); } catch (e) { } return L; }, 29901);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'lista29.roda', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && it.k === 'l29fixo') { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); l29Fixo(!G.cav.fixo); return; } } return next(fire); }, 29901);

  /* ---- cavalo caído agonizando: avisa o que fazer quando você chega perto ---- */
  setInterval(() => { try { const me = G.me; if (!me || !G.cvs) return; for (const id in G.cvs) { const c = G.cvs[id]; if (c.st !== 4 || (typeof ELS_NOME !== 'undefined' && c.nome === ELS_NOME)) {   /* o elefante selvagem abatido não se reanima */ if (c._l29) c._l29 = 0; continue; } if (Math.hypot(c.x1 - me.x, c.y1 - me.y) < 3 && !c._l29) { c._l29 = 1; l29Aviso('🐴 ' + (c.nome || 'O cavalo') + ' agoniza: F para reanimar (com Tônico de Cavalo, na hora; sem, 5 s ajoelhado).'); } } } catch (e) { } }, 500);

  /* ---- doméstico: morar na Herdade / voltar para a cidade ---- */
  if (typeof empMenu === 'function') { const _em = empMenu; empMenu = function () { const r = _em.apply(this, arguments); try { const E = G.emp, d = document.getElementById('empmenu'), L = d && d.querySelector('.lift-list'); if (!E || !L || L.querySelector('[data-l29]')) return r;
        const me = G.me, naHd = !!(me && typeof hdDentro === 'function' && hdDentro(me.x, me.y) && G.hd && G.hd.eu && !(me.fl || 0)), emCasa = !!(me && !naHd && ((me.fl || 0) || WORLD.bld[tileAt(me.x, me.y)] >= 0));
        E.podeHd = naHd; E.podeCid = emCasa;   /* a conferência de verdade é do anfitrião (dono da Herdade, casa sua) */
        const op = (o, ic, t, sub, on) => '<button class="lift-btn" data-l29="' + o + '"' + (on ? '' : ' disabled style="opacity:.55"') + '><span class="lift-n">' + ic + '</span><span><b>' + t + '</b><br><small>' + sub + '</small></span></button>';
        L.insertAdjacentHTML('afterbegin', E.hd ? op('cidmora', '🏠', 'Voltar a morar na cidade', E.podeCid ? 'Você está numa casa sua: ' + (E.g === 'f' ? 'ela' : 'ele') + ' passa a morar aqui.' : 'Leve ' + (E.g === 'f' ? 'ela' : 'ele') + ' (Me siga) até dentro de uma casa sua na cidade e mande morar.', E.podeCid)
          : op('hdmora', '🏡', 'Morar e trabalhar na Herdade', E.podeHd ? 'Cuida da casa da Herdade por dentro: quartos, cozinha e baú da casa.' : 'Leve ' + (E.g === 'f' ? 'ela' : 'ele') + ' (Me siga: a pé, na garupa ou na carroça) até dentro da cerca da sua Herdade e mande morar.', E.podeHd));
        L.querySelectorAll('[data-l29]').forEach(b => b.onclick = () => { if (b.disabled) return; d.remove(); Net.send({ t: 'emp', a: 'order', o: b.dataset.l29 }); }); } catch (e) { } return r; }; }
}

/* ---- armas no inventário (itens 10 e 11 da lista): a mão principal abre a lista das suas armas para escolher; no
   Arqueiro o arco é a mão principal (é ele que aparece ao sacar) e a adaga (ou outra) é a de corpo a corpo, na
   secundária, que só aparece na mão durante o golpe; "Armas guardadas" explica que é só o que fica pendurado no corpo ---- */
if (typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof invqTela === 'function') Nae.gancho('invqTela', 'lista29.escolha', function (next, forca) { const r = next(forca); try { if (G.l29Esc && performance.now() < G.l29Esc) { const box = document.getElementById('iq-escolha'); if (box && !box.querySelector('[data-l29w]')) l29EscolheArma(); } } catch (e) { } return r; }, 29903);   /* a tela se redesenha sozinha: a lista aberta continua aberta por um tempo */
  function l29EscolheArma() { const me = G.me, box = document.getElementById('iq-escolha'); if (!me || !box) return; const own = invqArmas(me), cur = invqArmaAtual(me); G.invqSel = null; G.l29Esc = performance.now() + 20000;
    box.innerHTML = '<b style="color:#f0d890">' + (me.cls === 'archer' ? 'Arma de corpo a corpo' : 'Arma na mão') + '</b>: ' + own.map(w => '<button class="iq-btn" data-l29w="' + w + '"' + (w === cur ? ' style="background:#5a4a1a;border-color:#e8c860"' : '') + '>' + WEAPONS[w].icon + ' ' + WEAPONS[w].n + (w === cur ? ' ✓' : '') + '</button>').join(' ') + (own.length < 2 ? ' <span class="iq-mini">A Forja do Hrodgar vende outras armas.</span>' : '');
    box.querySelectorAll('[data-l29w]').forEach(b => b.onclick = () => { G.l29Esc = 0; if (b.dataset.l29w !== cur) Net.send({ t: 'wpn', k: b.dataset.l29w }); box.innerHTML = ''; setTimeout(() => { try { updateInv(); } catch (e) { } }, 650); }); }
  if (typeof invqEstado === 'function') Nae.gancho('invqEstado', 'lista29.armas', function (next, me) { const E = next(me); try { const arma = invqArmaAtual(me), W = arma && WEAPONS[arma], own = invqArmas(me);
        if (me.cls === 'archer' && me.voc !== 0) { E.principal = { t: '🏹 Arco' + (me.shea ? ' (guardado)' : ' (na mão)'), saca: 1, dica: 'O arco é a arma do Arqueiro: G saca e guarda, e é ele que vem para a mão primeiro.' };
          E.secundaria = W ? { t: W.icon + ' ' + W.n + ' (corpo a corpo)', on: 1, faz: l29EscolheArma, dica: 'A arma de corpo a corpo do Arqueiro: fica na cintura e só vai para a mão no golpe de perto. Clique para escolher entre as que você tem.' } : { t: 'Sem arma de corpo a corpo', vazio: 1, dica: 'A adaga vem com a guilda dos arqueiros; a Forja vende outras.' }; }
        else if (W) Object.assign(E.principal, { on: 1, faz: l29EscolheArma, dica: 'Clique: escolha a arma da mão entre as que você tem (a tecla O passa para a próxima). G saca e guarda.' });
        if (E.armas) E.armas.dica = 'Só o visual: quais das suas OUTRAS armas ficam penduradas no corpo (cintura e costas). Não muda a arma da mão: para trocar, clique na ' + (me.cls === 'archer' ? 'mão secundária' : 'mão principal') + '.'; } catch (e) { } return E; }, 29903);
  /* desenho: o arqueiro mostra o arco; a arma de corpo a corpo só aparece durante o golpe */
  if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'lista29.arco', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.cls === 'archer' && P && P.wpn && !(P.act && /^atk_/.test(P.act.k || ''))) P.wpn = undefined; } catch (er) { } return P; }, 29902);
}
