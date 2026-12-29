// ============================================================
//  BARRAS DE AÇÃO (lista 34, 13/12). O clique só seleciona e anda; todo golpe sai das teclas 1 a 8, na barra que estiver aberta:
//   0 Vocação      — as habilidades e magias de sempre (espaços #slot0 a #slot4);
//   1 Arma         — golpes da arma na mão; no arco, segurar puxa a corda e soltar atira;
//   2 Corpo a corpo — soco, gancho, empurrar, chute, banda, voadora, puxar/carregar e corda no pé.
//  Q volta e E avança a barra (v1.343); a tecla à esquerda do 1 (no teclado brasileiro, a das aspas) também avança; clicar no nome também.
//  Segurar a tecla de um golpe carrega; soltar golpeia. O golpe vai no alvo selecionado; sem alvo, para o mouse. Alvo longe:
//  só avisa. No ataque automático (R) o herói anda até o alvo e bate sozinho.
//  Parar na barra Arma ou Vocação com Q ou E saca a arma, e o primeiro golpe com ela guardada também (v1.433). G guarda e saca.
// ============================================================
const BAR = { n: ['Vocação', 'Arma', 'Corpo a corpo'], longe: 12, folga: 0.35, auto: { raio: 9, cada: 120, rota: 450, seq: ['slashL', 'slashR', 'over'], cst: 0.22 } };
if (typeof G !== 'undefined') { G.barra = 0; G.barraArma = 0; G.alvoMeu = 0; }

/* ---------- alvo ---------- */
/* o alvo que o jogador escolheu (clique, Espaço ou X): pessoa antes de monstro; null se morreu ou ficou longe demais */
function barAlvo() { const me = G.me; if (!me) return null; const perto = (x, y) => Math.hypot(x - me.x, y - me.y) <= BAR.longe;
  if (G.pTarget) { const T = G.pTarget, e = T.k === 'p' ? G.players[T.id] : G.npcs[T.id]; if (!e || e.dead || e.npDead || (e.fl || 0) !== (me.fl || 0)) G.pTarget = null; else { const x = e.rx ?? e.x, y = e.ry ?? e.y; return perto(x, y) ? { k: T.k, id: T.id, e, x, y, rad: 0.3 } : null; } }
  const m = G.alvoMeu && G.target && G.monsters[G.target]; if (!m || m.dieAt) return null; return perto(m.rx, m.ry) ? { k: 'm', id: m.id, e: m, x: m.rx, y: m.ry, rad: (MON[m.type] || {}).rad || 0.3 } : null; }
function barMira() { const me = G.me, A = barAlvo(); if (A) return Math.atan2(A.y - me.y, A.x - me.x); return me.fa ?? 0; }
let barLongeT = 0; function barLonge() { const now = performance.now(); if (now - barLongeT < 900) return; barLongeT = now; showToast('Alvo longe: chegue mais perto.'); }
/* o golpe k alcança o alvo escolhido? sem alvo, pode */
function barAlcanca(k, punho) { const A = barAlvo(), me = G.me; if (!A) return true; const av = k === 'stab' && !punho && me.running && me.walking && typeof DASH !== 'undefined' ? DASH.d : 0; return Math.hypot(A.x - me.x, A.y - me.y) <= meleeReach(k, punho).r + A.rad + BAR.folga + av; }
function barPessoa(t) { G.pTarget = t; if (t) { setTarget(null); G.alvoMeu = 0; } Net.send({ t: 'ptarget', k: t ? t.k : '', id: t ? t.id : '' }); }

/* ---------- ações ---------- */
const barPronto = () => { const me = G.me; return !!me && !me.downed && !me.sit && me.sleep == null && !me.bathing && !G.training && !me.medit; };
function barCarrega(k, punho) { if (!G.melee) G.melee = { k, t0: performance.now(), bar: 1, p: punho ? 1 : 0 }; }
function barGolpe(k, punho) { return { on: () => { if (!barPronto()) return; if (!punho && G.me.shea) { showToast(maoVazia(G.me) ? 'Sua arma está na mochila: abra o inventário (TAB) e clique nela para empunhar.' : !plArm(G.me) ? 'Você ainda não tem arma: use a barra Corpo a corpo.' : barSaca() ? 'Sacando a arma…' : 'Sua arma está guardada (G saca).'); return; } if (!barAlcanca(k, punho)) { barLonge(); return; } barCarrega(k, punho); }, off: () => { if (G.melee && G.melee.bar && G.melee.k === k) meleeRelease(); } }; }
function barTecla(k) { const T = d => window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true })); return { on: () => T(1), off: () => T(0) }; }
/* quem recebe empurrão, banda, voadora e corda: o alvo escolhido, se for pessoa e estiver ao alcance; senão o mais perto à frente */
function barBriga(a, alc, corre) { const me = G.me; if (!barPronto()) return; const A = barAlvo(); let t = null; if (A && A.k === 'm') { showToast('Isso só funciona com pessoas. Em bicho, use o Chute.'); return; }
  if (A) { if (Math.hypot(A.x - me.x, A.y - me.y) > alc + (corre ? 0.5 : 0) + 0.2) { barLonge(); return; } t = { k: A.k, id: A.id }; } else t = typeof brgPick === 'function' ? brgPick(alc) : null;
  Net.send({ t: 'brawl', a, run: me.running && me.walking ? 1 : 0, k: t && t.k, id: t && t.id }); }
let barLado = 0; const barSlash = () => (barLado = !barLado) ? 'slashR' : 'slashL';
function barAcoes(b) { const me = G.me; if (!me) return []; const L = [], inv = me.inv || {}, arco = me.cls === 'archer' && !me.shea;
  if (b === 1) {
    if (arco) L.push({ n: 'Atirar', i: '🏹', d: 'Segure para puxar a corda; solte para atirar. Quanto mais puxada, mais forte. Esc relaxa.', on: () => { if (barPronto()) { G.barTiro = 1; bowPress(); } }, off: () => { G.barTiro = 0; bowRelease(); } });
    let lado = 'slashR'; L.push({ n: 'Lateral', i: '⚔', d: 'Corte de lado, pega mais de um. Segure para carregar.', on: () => { lado = barSlash(); barGolpe(lado).on(); }, off: () => barGolpe(lado).off() });
    L.push(Object.assign({ n: 'De cima', i: '🪓', d: 'Golpe alto, na cabeça. Segure para carregar.' }, barGolpe('over')), Object.assign({ n: 'Estocada', i: '🗡', d: 'Alcance maior, reto. Correndo, avança.' }, barGolpe('stab')), Object.assign({ n: 'De baixo', i: '↗', d: 'Nas pernas: deixa lento e às vezes derruba.' }, barGolpe('under')));
    if (me.cls === 'knight' && me.voc !== 0) L.push({ n: 'Escudo', i: '🛡', d: 'Empurra com o escudo e desequilibra. Pede arma de uma mão.', cd: 2500, on: () => Net.send({ t: 'sbash', a: barMira() }) });
    L.push(Object.assign({ n: 'Esquiva', i: '💨', d: 'Sai do caminho (também no C).' }, barTecla('c')), Object.assign({ n: 'Trocar', i: '⇄', d: 'Passa para a próxima arma que você tem (também no O).' }, barTecla('o')));
    if (L.length < 8) L.push(BAR_AUTO()); return L.slice(0, 8); }
  if (b === 2) {
    if (me.dragMode === 'grip') L.push({ n: 'Sufocar', i: '✊', d: 'Segurando alguém: segure a tecla para apertar.', on: () => { G.choking = true; Net.send({ t: 'choke', on: 1 }); }, off: () => { G.choking = false; Net.send({ t: 'choke', on: 0 }); } });
    else { let l2 = 'slashR'; L.push({ n: 'Soco', i: '👊', d: 'Soco de lado. Segure para carregar.', on: () => { l2 = barSlash(); barGolpe(l2, 1).on(); }, off: () => barGolpe(l2, 1).off() }); }
    L.push(Object.assign({ n: 'Gancho', i: '🤜', d: 'De baixo para cima. Segure para carregar.' }, barGolpe('under', 1)),
      { n: 'Empurrar', i: '✋', d: 'Empurra quem está perto; correndo, empurra forte e derruba.', cd: 900, on: () => barBriga('push', BRG.reach.push) },
      { n: 'Chute', i: '🦵', d: 'Quebra a guarda e afasta, gente ou bicho.', cd: 900, on: () => { if (!barPronto()) return; const A = barAlvo(); if (A && Math.hypot(A.x - G.me.x, A.y - G.me.y) > KICK.reach + A.rad + BAR.folga) { barLonge(); return; } const a = barMira(); G.faceLock = { a, until: performance.now() + 500 }; Net.send({ t: 'kick', a }); } },
      { n: 'Banda', i: '🦶', d: 'Rasteira em quem está colado. Pede a arma guardada.', cd: 1500, on: () => { if (typeof hasMove === 'function' && hasMove(G.me, 'sweep')) barTecla('c').on(); else barBriga('trip', BRG.reach.trip); } },
      { n: 'Voadora', i: '🥋', d: 'Correndo, pula com os dois pés e derruba. Você também cai.', cd: 2600, on: () => barBriga('kick', BRG.reach.kick, 1) },
      { n: 'Puxar', i: '🤝', d: 'Puxar, carregar ou agarrar quem ou o que está perto. Segure para escolher; aperte de novo para largar.', on: () => barTecla('h').on(), off: () => barTecla('h').off() },
      { n: 'Corda', i: '➰', falta: !(inv.rope > 0), d: inv.rope > 0 ? 'Por trás de alguém parado: amarra o pé, e a pessoa cai ao andar.' : 'Precisa de uma Corda (o Empório vende).', cd: 4000, on: () => barBriga('rope', BRG.reach.rope) }); return L; }
  return L; }
const BAR_AUTO = () => ({ n: 'Auto', i: '⟳', ativo: () => G.autoAtk, d: 'Ataque automático: anda até o alvo e ataca sozinho (também no R).', on: () => barAutoTroca() });

/* ---------- ataque automático ---------- */
const barMelee = () => !!G.me && (G.me.cls === 'knight' || G.me.voc === 0);
function barAutoTroca() { const me = G.me; if (!me || me.downed) return; if (G.autoAtk && G.pTarget) barPessoa(null);   /* v1.336: desligar também solta a pessoa */ if (barMelee()) { G.autoAtk = !G.autoAtk; G.barCaminho = null; progEvent({ t: 'autoatk', on: G.autoAtk ? 1 : 0 }, performance.now()); showToast(G.autoAtk ? 'Ataque automático ligado: vou até o alvo e bato sozinho. R desliga.' : 'Ataque automático desligado.'); barPinta(); return; }
  G.autoAtk = !G.autoAtk; Net.send({ t: 'auto', on: G.autoAtk ? 1 : 0, slots: me.cls === 'mage' ? autoSlots() : undefined }); barPinta(); }
/* quem o automático persegue: o alvo escolhido; sem ele, o bicho bravo mais perto (os mansos ficam em paz) */
function barAutoAlvo() { const A = barAlvo(); if (A && (A.k === 'm' || G.pplAuto))   /* v1.336: gente só com o botão ⚔ Pessoas ligado */ return A.k === 'n' && A.e.npDown ? null : A; const me = G.me; let best = null, bd = BAR.auto.raio; for (const id in G.monsters) { const m = G.monsters[id], D = MON[m.type] || {}; if (m.dieAt || !m.visible || D.beh || Math.abs((m.z || 0) - (me.z || 0)) > 0.5 || (me.fl || 0) !== 0) continue; const d = Math.hypot(m.rx - me.x, m.ry - me.y); if (d < bd) { bd = d; best = m; } } return best ? { k: 'm', id: best.id, e: best, x: best.rx, y: best.ry, rad: (MON[best.type] || {}).rad || 0.3 } : null; }
function barAutoPasso(now) { const me = G.me; if (!G.autoAtk || !me || G.acol || G.paused || G.dialog) return; if (me.downed) { if (barMelee()) barAutoTroca(); return; }
  const para = () => { if (G.barCaminho && G.path === G.barCaminho) { G.path = null; G.pathGoal = null; } G.barCaminho = null; };
  if (!barPronto() || me.carrying || me.lifted || (G.cav && G.cav.id) || (typeof cvConduzEu === 'function' && cvConduzEu())) { para(); return; }
  if (typeof myInput === 'function' && myInput()) { G.barSolto = now + 700; G.barCaminho = null; return; } if (now < (G.barSolto || 0)) return;   /* o jogador está andando: ele manda */
  if (G.path && G.path.length && G.path !== G.barCaminho) return;   /* clicou no chão: termina de andar primeiro */
  const A = barAutoAlvo(); if (!A) { para(); return; } const d = Math.hypot(A.x - me.x, A.y - me.y), melee = barMelee(), k = BAR.auto.seq[(G.barSeq || 0) % BAR.auto.seq.length], punho = !!me.shea, alc = melee ? meleeReach(k, punho).r + A.rad - 0.15 : CLASSES[me.cls].range - 0.6;
  if (d > alc) { if (now > (G.barRota || 0)) { G.barRota = now + BAR.auto.rota; const p = findPath(me.x, me.y, A.x, A.y, me.z, 1); if (p && p.length) { G.barCaminho = p; G.path = p; G.pathGoal = null; } } if (d > alc + 0.5 || !melee) return; } else para();
  if (!melee) return;   /* arqueiro e mago: quem atira é o servidor */
  if (me.shea && me.voc !== 0 && now > (G.barSaca || 0)) { G.barSaca = now + 1500; Net.send({ t: 'sheathe' }); return; }
  const P = G.predAtk; if (G.melee || (P && now < P.end) || now < (G.barBate || 0)) return; if (G.cst != null && typeof stamMax === 'function' && G.cst < stamMax() * BAR.auto.cst) return;   /* sem fôlego: recupera antes */
  G.barBate = now + 120; G.barSeq = (G.barSeq || 0) + 1; me.fa = Math.atan2(A.y - me.y, A.x - me.x); strike(k, 0, punho, me.fa); }

/* ---------- tela ---------- */
const barCd = {}, barCdT = {};
function barTroca(b, calado) { const me = G.me; if (!me) return; b = ((b % 3) + 3) % 3; if (G.melee && G.melee.bar) G.melee = null; G.barra = b; if (b !== 2) G.barraArma = b; if (me.shea && typeof brigaSet === 'function') brigaSet(b === 2, 1); barPinta(); if (!calado) { try { localStorage.setItem('nae-barra', String(G.barraArma)); } catch (e) { } } }
/* v1.433 (pedido do dono): parar na barra Arma ou Vocação com Q e E saca a arma; quem só passa por ela até a Corpo a corpo não saca */
let barSacaT = 0; function barSacaPode() { const me = G.me; return !!me && !!me.shea && !G.dev && barPronto() && !me.carrying && !me.lifted && !me.bound && !me.gripped && !me.tied && plArm(me); }
function barSaca() { const now = performance.now(); if (!barSacaPode() || now < (G.barSaca || 0)) return false; G.barSaca = now + 1200; if (typeof brigaSet === 'function') G.briga = false; Net.send({ t: 'sheathe' }); return true; }
function barSacaJa(b) { clearTimeout(barSacaT); if (b === 2) return; barSacaT = setTimeout(() => { if (G.barra === b) barSaca(); }, 260); }
let barChave = '';
function barPinta() { if (typeof document === 'undefined' || !G.me) return; const pad = document.getElementById('combat-pad'); if (!pad) return; let d = document.getElementById('barra');
  if (!d) { d = document.createElement('div'); d.id = 'barra'; d.innerHTML = '<div class="bar-abas" role="tablist"></div><div class="bar-sl"></div><div class="bar-cinto"></div>'; document.body.appendChild(d); const ab = d.firstChild; BAR.n.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.b = i; b.onclick = ev => { ev.stopPropagation(); barTroca(i); b.blur(); }; ab.appendChild(b); }); const k = document.createElement('span'); k.className = 'bar-tecla'; k.textContent = 'Q E'; k.title = 'Q: barra anterior · E: próxima barra (a tecla à esquerda do 1 também avança)'; ab.appendChild(k); G.barraArma = G.me.cls === 'mage' && G.me.voc !== 0 ? 0 : 1; try { const v = localStorage.getItem('nae-barra'); if (v != null) G.barraArma = v === '1' ? 1 : 0; } catch (e) { } if (G.me.voc === 0) G.barraArma = 1; G.barra = G.barraArma; }   /* quem ainda não tem vocação começa na barra Arma */
  const b = G.barra, L = b ? barAcoes(b) : [], ch = b + '|' + G.me.cls + '|' + L.map(a => a.n + (a.falta ? '-' : '') + (a.ativo && a.ativo() ? '+' : '')).join(','); document.body.classList.toggle('barra-acoes', b > 0); document.body.classList.toggle('barra-maos', b === 2); if (ch === barChave) return; barChave = ch;
  d.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('on', +x.dataset.b === b)); const s = d.querySelector('.bar-sl'); s.innerHTML = '';
  L.forEach((a, i) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'bar-x' + (a.falta ? ' falta' : '') + (a.ativo && a.ativo() ? ' ativo' : ''); x.dataset.tip = a.n + '\n' + a.d + '\nTecla ' + (i + 1); x.dataset.n = a.n; x.innerHTML = '<span class="anel"></span><span class="carga"></span><i>' + (typeof barIcone === 'function' ? barIcone(a) : a.i) + '</i><b>' + (i + 1) + '</b><em></em><small>' + a.n + '</small>';   /* v1.343: medalhão, anel de recarga e carga (js/barra2.js) */
    x.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); try { x.setPointerCapture(e.pointerId); } catch (er) { } barAperta(i, 1, 'toque'); }); const up = e => { e.stopPropagation(); barAperta(i, 0, 'toque'); }; x.addEventListener('pointerup', up); x.addEventListener('pointercancel', up); s.appendChild(x); }); }
const barPreso = {};
function barAperta(i, baixo, de) { const key = de + i; if (!baixo) { const a = barPreso[key]; delete barPreso[key]; if (a && a.off) a.off(); return !!a; } if (barPreso[key]) return true; const a = barAcoes(G.barra)[i]; if (!a) return false; const now = performance.now(), id = G.barra + a.n; if (a.cd && now < (barCd[id] || 0)) return true; barPreso[key] = a;
  if (a.cd) { barCd[id] = now + a.cd; barCdT[id] = a.cd; } const el = document.querySelectorAll('#barra .bar-x')[i]; if (el) { el.classList.remove('bate'); void el.offsetWidth; el.classList.add('bate'); } a.on(); return true; }
/* golpe principal (botão grande do celular e gatilho do controle): atira, golpeia ou soca, conforme a mão */
let barPrincA = null; function barPrincipal(baixo) { if (!baixo) { const a = barPrincA; barPrincA = null; if (a && a.off) a.off(); return; } const me = G.me; if (!me || barPrincA) return; barPrincA = barAcoes(me.shea ? 2 : 1)[0]; if (barPrincA) barPrincA.on(); }
function barSolta(k, punho) { const g = barGolpe(k, punho); g.on(); g.off(); }

if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof G !== 'undefined') {
  const livre = e => { const t = document.activeElement; return G.started && G.me && !G.paused && !G.dialog && !G.riding && !(G.hdB && G.hdB.on) && !e.altKey && !e.ctrlKey && !e.metaKey && !(t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)); };
  window.addEventListener('keydown', e => { try { if (G.ju && G.ju.st && G.ju.l.some(q => q[0] === G.myId)) return;   /* na justa as teclas são da lança (js/justa.js) */ if (!livre(e)) return;
    if ((e.code === 'KeyQ' || e.code === 'KeyE') && !e.shiftKey && !(typeof GM !== 'undefined' && GM.on)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { const d = e.code === 'KeyE' ? 1 : 2; let n = (G.barra + d) % 3; if (G.me.voc === 0 && n === 0) n = (n + d) % 3; barTroca(n); barSacaJa(n); } return; }   /* v1.343: Q volta e E avança a barra (pedido do dono); quem não tem vocação pula a Vocação */
    if (e.code === 'Backquote' || e.key === "'") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) barTroca(G.barra + (e.shiftKey ? 2 : 1)); return; }
    if (e.key === 'Escape' && G.bow && G.bow.st === 'drawing') { G.barTiro = 0; bowCancel(); e.stopImmediatePropagation(); return; }
    const dig = /^Digit([1-8])$/.test(e.code || '') ? +e.code.slice(5) : /^[1-8]$/.test(e.key) ? +e.key : 0; if (!dig || !G.barra) return; if (document.querySelector('.gpanel.lift-panel, .vel-panel')) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) barAperta(dig - 1, 1, 'tecla'); } catch (er) { console.warn('barra', er); } }, true);
  window.addEventListener('keyup', e => { const dig = /^Digit([1-8])$/.test(e.code || '') ? +e.code.slice(5) : /^[1-8]$/.test(e.key || '') ? +e.key : 0; if (dig && barPreso['tecla' + (dig - 1)]) { barAperta(dig - 1, 0, 'tecla'); e.stopImmediatePropagation(); } }, true);
  window.addEventListener('blur', () => { for (const k in barPreso) { delete barPreso[k]; } if (G.melee && G.melee.bar) G.melee = null; if (G.bow && G.bow.st === 'drawing') { G.barTiro = 0; bowCancel(); } });
  let sheAnt = null;
  setInterval(() => { try { if (!G.started || !G.me) return; const she = !!G.me.shea; if (sheAnt !== null && she !== sheAnt) barTroca(she ? (G.briga ? 2 : G.barraArma) : G.barraArma, 1); sheAnt = she; if (!!G.briga !== (G.barra === 2) && she) { G.barra = G.briga ? 2 : G.barraArma; } barPinta(); } catch (e) { } }, 250);
  setInterval(() => { try { if (G.started) barAutoPasso(performance.now()); } catch (e) { console.warn('automático', e); } }, BAR.auto.cada);
}
