/* ============================================================
   COLISEU, FASE 2, ENTREGA 7, PARTE 1 (v1.412.0): A VISITA AO HIPOGEU.
   Nos dias sem jogos o subsolo da arena vira passeio. As feras da casa ficam nas jaulas do lado norte do corredor central
   (leões, tigres, ursos, lobos e javalis; quatro jaulas vazias esperam a próxima caravana). O elefante não cabe aqui embaixo.
   · O BESTIÁRIO, Nabor Cicatriz, fica no corredor. Por 10 de ouro ele acompanha você o dia todo: anda ao seu lado pelo
     corredor e, diante de cada jaula, um cartão conta quem é a fera e de onde veio. Com o passeio pago dá para ALIMENTAR a
     fera da jaula em frente (5 de ouro): ela vem até a grade e come. A primeira que você alimenta no dia vale 1 de fama.
   · O BICO DE TRATADOR: uma vez por dia, seis jaulas marcadas para dar carne e trocar a palha. Fique parado na frente de cada
     uma até terminar. Paga 60 de ouro no fim; cada jaula tem risco de mordida pela grade.
   · Em dia de jogos não há passeio nem bico: as feras trabalham.
   Servidor: S.colHip (passes do dia, feras alimentadas, bicos em andamento). Cliente: mensagem 'colHip' com o que é seu;
   as feras são desenhadas só para quem está no subsolo (js não cria monstros de verdade: são figuras nas jaulas).
   ============================================================ */
const COLHG = { passeio: 10, comida: 5, bico: 60, jaulas: 6, tempo: 2500, mordida: 0.12, dano: [12, 24], come: 30000, perto: 0.62, vel: 2.6,
  feras: [
    { tp: 'leao', nome: 'Aníbal', de: 'das terras quentes do sul', txt: 'Leão velho, juba escura. Veio numa jaula de navio e já abriu três caçadas. Não olhe nos olhos dele por muito tempo.' },
    { tp: 'wolf', nome: 'Os Irmãos', de: 'dos Picos Gelados', txt: 'Lobos da mesma ninhada. Sobem juntos pelo alçapão e caçam juntos. Um sem o outro não come.' },
    null,
    { tp: 'tigre', nome: 'Seda', de: 'do Oriente, pela caravana da Índia', txt: 'Tigresa. Mais rápida que o leão e de menos fôlego. Custou à casa o preço de dez gladiadores.' },
    { tp: 'bear', nome: 'Barril', de: 'da Floresta Sombria', txt: 'Urso-pardo. Lento até decidir que não é. Gosta de mel e detesta tocha.' },
    { tp: 'boar', nome: 'Espeto', de: 'dos carvalhais do Vale', txt: 'Javali. Abre a caçada dos novatos: parece pouco, até acertar a presa na coxa.' },
    { tp: 'wolf', nome: 'Cinza', de: 'dos Picos Gelados', txt: 'Loba solitária, a mais esperta da casa. Aprendeu a esperar o caçador cansar.' },
    null,
    { tp: 'leao', nome: 'Rei Pequeno', de: 'nascido aqui embaixo', txt: 'Leão novo, criado na palha destas jaulas. Ainda não viu a areia; a casa guarda para um domingo grande.' },
    { tp: 'tigre', nome: 'Ferrugem', de: 'do Oriente', txt: 'Tigre macho, de pelo queimado. Já matou um tratador que virou as costas. Por isso a regra: nunca de costas.' },
    null,
    { tp: 'boar', nome: 'Trovão', de: 'dos pântanos do leste', txt: 'Javali de pântano, o dobro do peso do outro. Derruba a grade se ficar dois dias sem comer.' },
    { tp: 'bear', nome: 'Viúva', de: 'das cavernas do norte', txt: 'Ursa. Perdeu os filhotes na captura. Com ela ninguém brinca na hora da comida.' },
    { tp: 'wolf', nome: 'Manco', de: 'do Bosque de Nae', txt: 'Lobo que voltou da areia sem meia orelha e mancando. A torcida gosta; a casa não manda mais ele subir.' },
    null,
    { tp: 'leao', nome: 'Dourada', de: 'das terras quentes do sul', txt: 'Leoa. Dizem que é ela quem ensina os outros a rodear o caçador. O Aníbal só ruge; quem caça é ela.' }] };
/* as jaulas: os vãos do lado norte que não são elevador (x a partir do centro da arena) */
function colhJaulas() { if (COLHG.j) return COLHG.j; const H = COL3.hipo, out = []; for (let x = -H.xe; x <= H.xe + 0.01; x += 1.7) { const bx = Math.round(x * 100) / 100; if (!COL3.lifts.some(l => Math.abs(l - bx) < 0.01)) out.push(bx); } return COLHG.j = out; }
const colhFera = i => COLHG.feras[i] || null;
/* a jaula em frente de (hx, hz): índice ou -1 (precisa estar no corredor central, encostado na grade) */
function colhFrente(hx, hz) { const H = COL3.hipo; if (hz > 0.2 || hz < -H.zc) return -1; const J = colhJaulas(); for (let i = 0; i < J.length; i++) if (Math.abs(hx - J[i]) < COLHG.perto) return i; return -1; }
const colhNoSub = p => !!p && p.fl === -1 && typeof COLI !== 'undefined' && p.fb === COLI.bi;

/* ---------------- SERVIDOR ---------------- */
function colhRec() { return S.colHip || (S.colHip = { passe: {}, fed: {}, bico: {}, visto: {}, fama: {} }); }
function colhDia() { return typeof calDia === 'function' ? calDia().cd : 0; }
function colhFala(p, txt) { const n = S.npcs.col_bes; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt, ms: 1 }); Net.toOne(p.id, { t: 'npc', n: 'col_bes', text: txt }); }
function colhManda(p) { const R = colhRec(), d = colhDia(), B = R.bico[p.id], now = now_(); Net.toOne(p.id, { t: 'colHip', passe: R.passe[p.id] === d ? 1 : 0, bico: B && B.cd === d ? B.falta : null, tot: COLHG.jaulas, fed: Object.keys(R.fed).filter(i => now - R.fed[i] < COLHG.come).map(Number), jogos: S.colEv ? 1 : 0 }); }
function colhPerto(p) { const n = S.npcs.col_bes; return !!n && colhNoSub(p) && dist(p.x, p.y, n.x, n.y) < 3.2; }
function colhPasseio(p) { if (!colhPerto(p)) return; const R = colhRec(), d = colhDia();
  if (S.colEv) { colhFala(p, 'Hoje não. Em dia de jogos as feras trabalham e eu também. Volte num dia sem jogos.'); return; }
  if (R.passe[p.id] === d) { colhFala(p, 'Você já pagou o passeio de hoje. Ande pelo corredor; eu vou junto.'); return; }
  if ((p.gold || 0) < COLHG.passeio) { colhFala(p, 'São ' + COLHG.passeio + ' de ouro pelo passeio. A carne delas não é de graça.'); return; }
  p.gold -= COLHG.passeio; sendStat(p); R.passe[p.id] = d; R.guia = { pid: p.id, cd: d };
  colhFala(p, 'Venha. Ande pelo corredor e pare na frente das grades: eu conto quem é cada uma. Não ponha a mão para dentro. Se quiser dar de comer, são ' + COLHG.comida + ' de ouro por fera.'); colhManda(p); }
function colhBico(p) { if (!colhPerto(p)) return; const R = colhRec(), d = colhDia(), T = colRec(), k = typeof estOwner === 'function' ? estOwner(p) : p.name;
  if (S.colEv) { colhFala(p, 'Em dia de jogos eu não ponho novato perto das jaulas. Volte amanhã.'); return; }
  if (R.bico[p.id] && R.bico[p.id].cd === d) { colhFala(p, 'Você ainda tem ' + R.bico[p.id].falta.length + ' jaula(s) por fazer. Pare na frente de cada uma marcada.'); return; }
  T.trat = T.trat || {}; if (T.trat[k] === d) { colhFala(p, 'Por hoje chega: as feras já comeram. Amanhã tem mais.'); return; }
  const cheias = colhJaulas().map((x, i) => i).filter(i => colhFera(i)).sort(() => Math.random() - 0.5).slice(0, COLHG.jaulas).sort((a, b) => a - b);
  R.bico[p.id] = { cd: d, falta: cheias, i: -1, t: 0 }; colhFala(p, 'Seis jaulas: carne no cocho e palha nova. Pare na frente de cada uma marcada e não vire as costas. ' + COLHG.bico + ' de ouro quando acabar. Se alguma morder, a culpa é sua.'); colhManda(p); }
function colhAlimenta(p, i) { const R = colhRec(), d = colhDia(), [cx, cz] = colCentro(), F = colhFera(i), now = now_(); if (!F || !colhNoSub(p)) return;
  if (S.colEv) { tell(p, 'Em dia de jogos ninguém alimenta as feras.'); return; } if (R.passe[p.id] !== d) { tell(p, 'Fale com o bestiário: o passeio custa ' + COLHG.passeio + ' de ouro.'); return; }
  if (colhFrente(p.x - cx, p.y - cz) !== i) { tell(p, 'Chegue mais perto da grade.'); return; } if (R.fed[i] && now - R.fed[i] < COLHG.come) { tell(p, F.nome + ' ainda está comendo.'); return; }
  if ((p.gold || 0) < COLHG.comida) { tell(p, 'Ouro insuficiente.'); return; }
  p.gold -= COLHG.comida; sendStat(p); R.fed[i] = now; near(cx, cz, { t: 'colHipFed', i }, 48); let extra = '';
  if (R.fama[p.id] !== d) { R.fama[p.id] = d; const Fc = typeof colFicha === 'function' ? colFicha(p) : null; if (Fc) { Fc.fama += 1; extra = ' (+1 de fama: a arena fica sabendo de quem trata bem as feras.)'; } }
  tell(p, 'Você joga a carne pelo vão da grade. ' + F.nome + ' vem até a grade e come.' + extra); }
/* o ciclo: o bestiário no posto ou ao lado de quem pagou; o bico de tratador de cada jogador */
function colhTick(now, dt) { if (typeof COLI === 'undefined' || COLI.bi == null || typeof colCentro !== 'function') return; const [cx, cz] = colCentro(), R = colhRec(), d = colhDia(), xe = COL3.hipo.xe, posto = [cx - xe + 2.6, cz + 0.35];
  let n = S.npcs.col_bes; if (!n) { n = { id: 'col_bes', kind: 'col_bes', name: 'Nabor Cicatriz, o bestiário', transient: true, court: 'coliseu', x: posto[0], y: posto[1], z: 0, fl: -1, fb: COLI.bi, hp: 220, maxHp: 220, downed: null, dead: false, dir: 4 }; S.npcs[n.id] = n; if (typeof visPublic === 'function') Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
  const g = R.guia, pg = g && g.cd === d && !S.colEv ? S.players[g.pid] : null;
  if (pg && colhNoSub(pg)) { const lado = pg.x >= n.x ? -1 : 1, tx = Math.max(cx - xe, Math.min(cx + xe, pg.x + lado * 1.3)); if (Math.abs(tx - n.x) > 0.25) colPasso(n, tx, cz + 0.35, COLHG.vel, dt); else { n.walk = false; n.dir = dirFromVecS(pg.x - n.x, pg.y - n.y); } }
  else { if (g && (g.cd !== d || !S.players[g.pid])) R.guia = null; if (Math.hypot(n.x - posto[0], n.y - posto[1]) > 0.2) colPasso(n, posto[0], posto[1], COLHG.vel, dt); else n.walk = false; }
  if (now - (R.tT || 0) < 250) return; const passo = now - (R.tT || now); R.tT = now;
  for (const p of Object.values(S.players)) { const dentro = colhNoSub(p); if (dentro !== !!p.colHipIn) { p.colHipIn = dentro ? 1 : 0; if (dentro) colhManda(p); } if (!dentro) continue;
    const B = R.bico[p.id]; if (!B || B.cd !== d) continue; if (S.colEv) { delete R.bico[p.id]; tell(p, 'Os jogos começaram: o bico de tratador fica para outro dia.'); colhManda(p); continue; }
    const i = colhFrente(p.x - cx, p.y - cz); if (i < 0 || !B.falta.includes(i) || p.downed) { B.i = -1; B.t = 0; continue; } if (B.i !== i) { B.i = i; B.t = 0; } B.t += passo; if (B.t < COLHG.tempo) continue;
    B.falta = B.falta.filter(q => q !== i); B.i = -1; B.t = 0; R.fed[i] = now; near(cx, cz, { t: 'colHipFed', i }, 48); const F = colhFera(i);
    if (Math.random() < COLHG.mordida) { const dn = COLHG.dano[0] + Math.floor(Math.random() * (COLHG.dano[1] - COLHG.dano[0] + 1)); p.hp = Math.max(1, (p.hp || 1) - dn); sendStat(p); tell(p, F.nome + ' alcança o seu braço pela grade: ' + dn + ' de dano. Nunca de costas!'); }
    else tell(p, 'Carne no cocho e palha nova para ' + F.nome + '. Falta' + (B.falta.length === 1 ? '' : 'm') + ' ' + B.falta.length + '.');
    if (!B.falta.length) { delete R.bico[p.id]; const T = colRec(), k = typeof estOwner === 'function' ? estOwner(p) : p.name; T.trat = T.trat || {}; T.trat[k] = d; p.gold = (p.gold || 0) + COLHG.bico; sendStat(p); tell(p, 'Serviço feito: ' + COLHG.bico + ' de ouro do bestiário.'); const nb = S.npcs.col_bes; if (nb) near(nb.x, nb.y, { t: 'anim', w: 'n', id: nb.id, a: 'talk', txt: 'Bom serviço. E com os dez dedos!', ms: 1 }); if (typeof estateSave === 'function') estateSave(); }
    colhManda(p); } }
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.hipogeu', function (next, now, dt) { try { if (S.npcs && S.players) colhTick(now, dt || 0.1); } catch (e) { if (!COLHG.avisou) { COLHG.avisou = 1; console.warn('colhTick', e && e.stack); } } return next(now, dt); }, 46149);
if (typeof npcAction === 'function') Nae.gancho('npcAction', 'coliseu.hipogeu', function (next, p, m) { if (m && m.n === 'col_bes') { if (m.a === 'colhPasse') { colhPasseio(p); return; } if (m.a === 'colhBico') { colhBico(p); return; } if (m.a === 'colhEl') { colhFala(p, 'O elefante não passa nem pela rampa. Fica no curral do Prado e entra pela Porta Triunfal, lá em cima, só nos Grandes Jogos.'); return; } } return next(p, m); }, 46150);
if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'coliseu.hipogeu', function (next, from, m) { if (m && m.t === 'colHipFeed') { const p = S.players && S.players[from]; if (p) colhAlimenta(p, m.i | 0); return; } return next(from, m); }, 46151);
/* quem jogos começam, os passeios acabam (o guia volta ao posto) */
if (typeof colComeca === 'function') Nae.gancho('colComeca', 'coliseu.hipogeu', function (next, now) { const r = next(now); try { for (const p of Object.values(S.players)) if (p.colHipIn) colhManda(p); } catch (e) { } return r; }, 46152);
if (typeof NPC_DIALOG !== 'undefined') NPC_DIALOG.col_bes = { greet: 'Nabor. Cuido das feras da casa há vinte anos e ainda conto dez dedos. Quer ver de perto? Ou quer trabalhar?', opts: [['🦁 O passeio pelas jaulas — ' + COLHG.passeio + ' de ouro (vale o dia todo)', { a: 'colhPasse' }], ['🥩 Trabalhar de tratador hoje — paga ' + COLHG.bico + ' de ouro', { a: 'colhBico' }], ['🐘 E o elefante?', { a: 'colhEl' }]] };
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') { NPC_LOOKS.col_bes = () => Object.assign(heroLook('knight', 'iron', '#6e4a2c'), { body: tone('#6e4a2c'), body2: tone('#3a2a1c'), accent: tone('#8a3e2e'), trim: tone('#2a2018'), weapon: null, shield: null, cape: false, head: 'none', hair: tone('#5a5852'), beard: tone('#5a5852'), skin: tone('#a8744c') }); if (typeof NPC_CLS !== 'undefined') NPC_CLS.col_bes = 'knight'; }

/* ---------------- CLIENTE ---------------- */
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.hipogeu', function (next, m) { if (m && m.t === 'colHip') { const fed = {}, now = performance.now(); for (const i of m.fed || []) fed[i] = (G.colHip && G.colHip.fed[i]) || now; G.colHip = { passe: m.passe, bico: m.bico, tot: m.tot, fed, jogos: m.jogos }; return; }
  if (m && m.t === 'colHipFed') { G.colHip = G.colHip || { passe: 0, bico: null, fed: {} }; G.colHip.fed[m.i] = performance.now(); return; } return next(m); }, 46153);
function colhCartao(i) { let d = document.getElementById('colhcard'); const H = G.colHip, F = i >= 0 ? colhFera(i) : null, bico = H && H.bico; if (i < 0 && !bico) { if (d) d.remove(); COLHG.card = null; return; }
  const chave = i + '|' + (H ? H.passe + '|' + (bico ? bico.join(',') : '-') + '|' + (H.fed[i] ? 1 : 0) + '|' + H.jogos : ''); if (COLHG.card === chave && d) return; COLHG.card = chave;
  if (!document.getElementById('colhcss')) { const st = document.createElement('style'); st.id = 'colhcss'; st.textContent = '#colhcard{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:30;background:rgba(20,14,10,.9);border:1px solid rgba(201,162,74,.5);border-radius:8px;padding:10px 16px;color:#f1e6c8;font:500 14px "Alegreya Sans",sans-serif;max-width:min(460px,92vw)}#colhcard b{font:700 16px "Alegreya Sans SC",sans-serif;letter-spacing:.04em;color:#e8c060}#colhcard i{color:#c9b99a;font-size:13px}#colhcard p{margin:6px 0 8px}#colhcard .gp-btn{padding:8px 14px}#colhcard .ch-s{color:#c9b99a;font-size:13px}'; document.head.appendChild(st); }
  if (!d) { d = document.createElement('div'); d.id = 'colhcard'; document.body.appendChild(d); }
  const comendo = H && H.fed[i] && performance.now() - H.fed[i] < COLHG.come, marcada = bico && bico.includes(i); let h = '';
  if (i < 0) h = '<b>Serviço de tratador</b>'; else if (!F) h = '<b>Jaula vazia</b><p>Palha limpa, cocho seco. Espera a próxima caravana.</p>';
  else if (H && H.passe) h = '<b>' + F.nome + '</b> <i>· ' + F.de + '</i><p>' + F.txt + '</p>' + (H.jogos ? '<span class="ch-s">Em dia de jogos ninguém alimenta as feras.</span>' : comendo ? '<span class="ch-s">Está comendo.</span>' : '<button class="gp-btn" data-f>Alimentar · ' + COLHG.comida + ' de ouro</button>');
  else h = '<b>Uma fera na jaula</b><p class="ch-s">O bestiário conta quem é cada uma: o passeio custa ' + COLHG.passeio + ' de ouro e vale o dia todo.</p>';
  if (marcada) h += '<p class="ch-s">Jaula do seu serviço: fique parado aqui até terminar.</p>'; else if (bico) h += '<p class="ch-s">Serviço de tratador: faltam ' + bico.length + ' de ' + (H.tot || COLHG.jaulas) + ' jaulas (as marcadas com a tocha acesa).</p>';
  d.innerHTML = h; const b = d.querySelector('[data-f]'); if (b) b.onclick = () => { Net.send({ t: 'colHipFeed', i }); }; }
/* as feras nas jaulas: paradas olhando o corredor, andando de um lado a outro, dormindo, ou comendo no cocho */
const COLH_DIR = { sul: 6, leste: 1, oeste: 5 };
function colhItens(items, ox, oy) { const me = G.me; if (!me || me.fl !== -1 || typeof COLI === 'undefined' || me.fb !== COLI.bi || typeof monSprite3D !== 'function') { const d0 = document.getElementById('colhcard'); if (d0) { d0.remove(); COLHG.card = null; } return; }
  const [cx, cz] = colCentro(), H = COL3.hipo, J = colhJaulas(), t = performance.now(), HVv = typeof HV !== 'undefined' ? HV : 16, Y = (typeof COL_HIPO !== 'undefined' ? COL_HIPO.y : -3.4), St = G.colHip, zm = -(H.zc + H.zb) / 2;
  for (let i = 0; i < J.length; i++) { const F = colhFera(i), marc = St && St.bico && St.bico.includes(i);
    if (marc) { const q = tileW(cx + J[i], cz - H.zc + 0.1, (Y + 2.3) * HVv), x = q.x + ox, y = q.y + oy, tr = 0.85 + 0.15 * Math.sin(t / 140 + i); items.push({ k: 0, d: 1e9 - 7, fig(ctx) { const g = ctx.createRadialGradient(x, y, 1, x, y, 16); g.addColorStop(0, 'rgba(255,225,150,' + 0.9 * tr + ')'); g.addColorStop(0.3, 'rgba(255,150,50,' + 0.4 * tr + ')'); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.fillRect(x - 16, y - 16, 32, 32); G.lights.push({ x, y, r: 46, c: '255,160,70', a: 0.55 * tr }); } }); }
    if (!F) continue; const fed = St && St.fed[i] && t - St.fed[i] < COLHG.come, fase = (t / 1000 + i * 7.3) % 46, dupla = F.tp === 'wolf' && F.nome === 'Os Irmãos' ? 2 : 1, L = [];
    /* a câmera olha em diagonal: pelo vão só se vê a parte da frente da jaula, por isso as feras ficam perto da grade (a carne é jogada ali) */
    for (let k = 0; k < dupla; k++) { const x0 = J[i] - 0.16 + (dupla > 1 ? (k ? 0.2 : -0.2) : 0), z0 = -(H.zc + 0.42) - (k ? 0.22 : 0); let x = x0, z = z0, dir = COLH_DIR.sul, f = -1, ak = null; const ph = (fase + k * 11) % 46;
      if (fed) { ak = 'pasta'; dir = COLH_DIR.sul; z = z0 + 0.12; }
      else if (ph < 13) { ak = 'deita'; dir = (i + k) % 2 ? COLH_DIR.leste : COLH_DIR.oeste; z = z0 - 0.12; }
      else if (ph < 31 && dupla === 1) { const u = (ph - 13) / 18 * 4, tri = u < 1 ? u : u < 3 ? 2 - u : u - 4; x = x0 + tri * 0.26; dir = (u >= 1 && u < 3) ? COLH_DIR.oeste : COLH_DIR.leste; f = Math.floor(t / 110) % 8; }
      const q = tileW(cx + x, cz + z, Y * HVv); L.push({ sx: q.x + ox, sy: q.y + oy, f, dir, ak, z }); }
    /* a parede da frente esconde a jaula: a fera aparece só pelo vão do arco, atrás das grades */
    const bx = J[i], zf = -H.zc + 0.15, P = (X, Yh, Z) => { const q = tileW(cx + X, cz + Z, Yh * HVv); return [q.x + ox, q.y + oy]; }, tp = F.tp, vao = [P(bx - 0.475, Y, zf), P(bx - 0.475, Y + 1.5, zf)]; for (let a2 = Math.PI; a2 >= -0.001; a2 -= Math.PI / 8) vao.push(P(bx + 0.475 * Math.cos(a2), Y + 1.5 + 0.475 * Math.sin(a2), zf)); vao.push(P(bx + 0.475, Y, zf));
    const grades = []; for (let g = -0.4; g <= 0.41; g += 0.115) grades.push([P(bx + g, Y, -H.zc - 0.2), P(bx + g, Y + 1.95, -H.zc - 0.2)]); L.sort((p1, p2) => p1.z - p2.z);
    const gente = []; for (const e of [me, ...Object.values(G.players || {}), ...Object.values(G.npcs || {})]) { if (!e || e.fl !== -1 || e.rx == null) continue; const ex = e.rx - cx, ez = e.ry - cz; if (Math.abs(ex - bx) > 1.4 || ez < zf || ez > 1.2) continue; gente.push(P(ex, Y, ez)); }
    /* a ordem: depois da parede da frente (as peças do subsolo entram por faixas de profundidade), sem passar por cima de quem está no corredor */
    items.push({ k: 0, d: cx + cz + Math.floor(bx + 0.1) + 1.06, fig(ctx) { ctx.save(); ctx.beginPath(); vao.forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip(); if (gente.length) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 2e5); for (const [gx, gy] of gente) ctx.rect(gx - 9, gy - 40, 18, 43); ctx.clip('evenodd'); } ctx.fillStyle = 'rgba(20,14,8,0.42)'; ctx.fillRect(-1e5, -1e5, 2e5, 2e5);
        for (const b2 of L) { const sp = monSprite3D(tp, b2.f, -1, b2.dir, -1, b2.ak, 0); if (!sp) continue; if (typeof softDab === 'function') softDab(ctx, b2.sx, b2.sy, 14, '#000000', 0.35); pblit(ctx, sp, b2.sx, b2.sy, 1); }
        ctx.strokeStyle = 'rgba(38,34,30,0.95)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const [p0, p1] of grades) { ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); } ctx.stroke(); ctx.restore(); } }); }
  colhCartao(colhFrente(me.rx - cx, me.ry - cz)); }
if (typeof colItens === 'function') Nae.gancho('colItens', 'coliseu.hipogeu', function (next, items, ox, oy, vw, vh) { const r = next(items, ox, oy, vw, vh); try { colhItens(items, ox, oy); } catch (e) { if (!COLHG.avisoC) { COLHG.avisoC = 1; console.warn('colhItens', e); } } return r; }, 46154);
/* quem anda pelo corredor central vê as grades das jaulas: a parede sul do corredor e o que fica atrás dela (celas, sala das
   armadilhas) viram silhueta, porque na câmera de cima ficam entre você e as jaulas. Cada peça do subsolo é uma faixa de
   profundidade (k = x + z) cortada em colunas de tela (c = x − z): daí sai o z aproximado de cada pedaço. */
if (typeof COLI !== 'undefined') COLI.subAl = function (P, c, al) { const me = G.me; if (!me || me.fl !== -1 || !P.k || P.k === 'HF' || P.k.slice(0, 2) !== 'H.') return al; const [cx, cz] = colCentro(), mz = me.ry - cz; if (Math.abs(mz) > COL3.hipo.zc - 0.1 || Math.abs(me.rx - cx) > COL3.hipo.xe + 1) return al;
  const k = +P.k.slice(2), hz = (k + 0.5 - (c + 0.5 - (COL3.cx - COL3.cz))) / 2; return hz > 0.55 ? Math.min(al, 0.1) : al; };
