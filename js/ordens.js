/* ============================================================
   ORDENS UNIVERSAIS E LISTA 32 (v1.307.0)
   · Um painel de ordens no formato do menu da doméstica (botões grandes com ícone, título e explicação, seções)
     serve para qualquer empregado: ordPainel(). Os trabalhadores da Herdade usam esse painel, só com as opções de
     cuidar da Herdade.
   · Mimar e afeto (presente, folga, aumento, conversas, passeio, roda de afeto com carinho 60+) valem para a
     doméstica, para os seguranças e para os trabalhadores da Herdade: ordRec() acha o registro de qualquer um deles.
   · Trabalhadores da Herdade ganham tarefas novas: lenha, minério e plantas (inclusive as silvestres), em volta da
     Herdade, guardando no baú.
   · Baú de entrada e de saída das máquinas abrem como um baú normal (pega e guarda item por item).
   · Abrigos dos bichos (galinheiro, curral, chiqueiro, colmeia): clique ou F abre um painel com os bichos, o cocho,
     o que está pronto, o histórico e as opções (recolher, comida da mochila ou do baú, comprar, abater, desmontar).
   · Desmontar qualquer construção (clique direito, também fora do modo construção) devolve todo o material.
   · Pesca: depois de cada peixe a linha volta para a água sozinha, até o jogador andar.
   ============================================================ */
const ORD = { raioColeta: 45, tetoColeta: { log: 120, hardwood: 60, ore: 120, flaxraw: 60, wheat: 60, berries: 40, herb: 40 }, histMax: 60, pescaVolta: 1500 };

/* ================= SERVIDOR ================= */
/* qualquer empregado de quem pede: doméstica, segurança ou trabalhador da Herdade */
function ordRec(p, nid) { if (typeof S === 'undefined' || !p) return null; const n = S.npcs[nid]; if (!n || n.dead) return null; const key = typeof estOwner === 'function' ? estOwner(p) : null;
  if (n.emp && n.emp === key && S.estate && S.estate.emp && S.estate.emp[key] && empNid(S.estate.emp[key]) === n.id) { const r = S.estate.emp[key]; return { kind: 'emp', r, n, key, salva: () => estateSave(), envia: () => empSend(r, key) }; }
  if (n.seg && n.seg === key && typeof segList === 'function') { const r = segList(key).find(x => x.id === n.segId); if (r) return { kind: 'seg', r, n, key, salva: () => estateSave(), envia: () => ordCarManda(p, n.id, r) }; }
  if (n.hdDom != null && typeof hd12Rec === 'function') { const H = hdRec(), D = hd12Rec(), w = D && D.l.find(q => q.id === n.hdDom); if (w && H && hdMembro(p, H)) return { kind: 'hd', r: w, n, key, salva: () => hdSalva(), envia: () => ordCarManda(p, n.id, w) }; }
  return null; }
function ordCar(r) { if (r.car == null) r.car = 10; return r.car; }
function ordSx(r, m, f) { return r.g === 'm' ? m : f; }
function ordCarManda(p, id, r) { if (p) Net.toOne(p.id, { t: 'ordcar', id, car: Math.round(ordCar(r)), off: r.off === estDay() ? 1 : 0, stroll: r.stroll ? 1 : 0, g: r.g || 'f' }); }
function ordCarAdd(p, R, v) { const r = R.r, antes = ordCar(r); r.car = Math.max(0, Math.min(100, antes + v));
  if (antes < 60 && r.car >= 60) { tell(p, '💞 ' + r.n + ' gosta muito de você agora: a roda de afeto (💞) funciona com ' + ordSx(r, 'ele', 'ela') + '.'); empSay(R.n, 'Sabe... gosto muito de trabalhar para você.'); }
  R.salva(); R.envia(); }
/* mimar um segurança ou trabalhador (a doméstica continua no código dela, lista 8) */
function ordMimo(p, R, m) { const r = R.r, n = R.n, day = estDay(), oa = ordSx(r, 'o', 'a'), ela = ordSx(r, 'ele', 'ela'); ordCar(r);
  if (m.o === 'endstroll') { if (r.stroll) { r.stroll = null; empSay(n, 'Foi um passeio ótimo. Volto ao serviço.'); R.envia(); } return; }
  if ((p.fl || 0) !== (n.fl || 0) || dist(p.x, p.y, n.x, n.y) > 3) { tell(p, 'Chegue perto de ' + r.n + '.'); return; }
  r.mimo = r.mimo || {}; if (r.mimo.d !== day) r.mimo = { d: day, gift: 0, gk: {}, talk: {} };
  if (m.o === 'gift') { const k = String(m.k); if (typeof L8_GIFT === 'undefined' || !L8_GIFT[k] || !(p.inv[k] > 0)) return; p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; sendStat(p);
    let v = L8_GIFT[k] * (r.mimo.gk[k] ? 0.4 : 1); v = Math.max(1, Math.round(Math.min(v, 30 - r.mimo.gift))); r.mimo.gift += v; r.mimo.gk[k] = 1;
    const L = (typeof L8_GIFT_LINES !== 'undefined' && L8_GIFT_LINES[k]) || null; empSay(n, L ? L[Math.floor(Math.random() * L.length)] : 'Obrigad' + oa + ', que gentil!'); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'adore', ms: 2600 });
    tell(p, 'Você deu ' + tName(k).toLowerCase() + ' a ' + r.n + '. Carinho +' + v + '.'); ordCarAdd(p, R, v); return; }
  if (m.o === 'off') { if (r.off === day) { tell(p, r.n + ' já está de folga hoje.'); return; } const v = day - (r.offLast == null ? -99 : r.offLast) >= 4 ? 8 : 3; r.off = day; r.offLast = day; n.goal = null; n.task = null;
    empSay(n, 'Folga? Obrigad' + oa + '! Vou descansar um pouco hoje.'); tell(p, r.n + ' está de folga até amanhã. Carinho +' + v + '.'); ordCarAdd(p, R, v); return; }
  if (m.o === 'raise') { const add = Math.max(2, Math.round((r.w | 0) * 0.15)), v = day - (r.raiseLast == null ? -99 : r.raiseLast) >= 6 ? 10 : 2; r.w = (r.w | 0) + add; r.raiseLast = day;
    empSay(n, 'Um aumento? Que generosidade!'); tell(p, 'O salário de ' + r.n + ' subiu ' + add + ' (agora ' + r.w + ' por dia). Carinho +' + v + '.'); ordCarAdd(p, R, v); return; }
  if (m.o === 'talk') { const s = ['food', 'thanks', 'chat'].includes(m.s) ? m.s : 'chat';
    const T = { food: ['Comi bem hoje, obrigad' + oa + '.', 'A comida da casa é boa.'], thanks: ['Não precisa agradecer, é o meu trabalho.', 'Fico feliz em servir.'], chat: R.kind === 'seg' ? ['Ontem vi um sujeito estranho rondando a praça...', 'Meu pai também foi guarda, sabia?', 'Gosto quando a noite é tranquila.'] : ['A terra aqui é boa, dá gosto plantar.', 'As galinhas andam espertas hoje.', 'Minha avó tinha uma horta igualzinha.'] }[s];
    empSay(n, T[Math.floor(Math.random() * T.length)]); if (r.mimo.talk[s]) { tell(p, 'Vocês conversam um pouco (o carinho por isso já subiu hoje).'); return; } r.mimo.talk[s] = 1; tell(p, 'Carinho +2.'); ordCarAdd(p, R, 2); return; }
  if (m.o === 'stroll') { r.stroll = { by: p.id, t0: now_(), acc: 0, done: r.strollD === day }; n.goal = null; n.task = null; empSay(n, 'Passear com você? Vamos!');
    tell(p, r.n + ' vai com você. Leve ' + ela + ' à taverna, às Termas, ao Clube ou à Casa de Veludo e fiquem um pouco juntos lá dentro.'); R.envia(); return; } }
/* o passeio e a folga de quem não é a doméstica */
function ordPasseio(n, r, q, now, dt) { if (!r.stroll) return false; const Q = S.players[r.stroll.by];
  if (!Q || now - r.stroll.t0 > 1800000) { r.stroll = null; empSay(n, 'Vou voltando ao serviço.'); if (Q) ordCarManda(Q, n.id, r); return false; }
  const d = (Q.fl || 0) === (n.fl || 0) ? dist(n.x, n.y, Q.x, Q.y) : 99; if (d > 18 && typeof l31Perto === 'function') { const sp = l31Perto(Q); n.x = sp[0]; n.y = sp[1]; n.fl = Q.fl || 0; n.fb = Q.fl ? Q.fb : -1; n.walk = false; }
  else if (d > 1.6) empGo(n, { x: Q.x - 0.7, y: Q.y + 0.5, fl: Q.fl || 0, fb: Q.fl ? Q.fb : -1 }, d > 5 ? 2.2 : 1.5, dt); else { n.walk = false; n.dir = dirFromVecS(Q.x - n.x, Q.y - n.y); }
  const bi = WORLD.bld[tileAt(Q.x, Q.y)], b = bi >= 0 ? BUILDINGS[bi] : null, LUG = typeof L8_STROLL !== 'undefined' ? L8_STROLL : ['tavern', 'baths', 'club', 'velvet'];
  if (b && LUG.includes(b.kind) && WORLD.bld[tileAt(n.x, n.y)] === bi && !r.stroll.done) { r.stroll.acc += dt;
    if (r.stroll.acc >= 90) { r.stroll.done = true; r.strollD = estDay(); empSay(n, ['Que lugar bonito... obrigado por me trazer.', 'Fazia tempo que eu não me divertia assim.', 'Podíamos vir mais vezes.'][Math.floor(Math.random() * 3)]); tell(Q, 'O passeio com ' + r.n + ' foi um sucesso. Carinho +12.'); const R = ordRec(Q, n.id); if (R) ordCarAdd(Q, R, 12); } }
  return true; }
if (typeof S !== 'undefined' && typeof segNpcTick === 'function') { const _sgO = segNpcTick; segNpcTick = function (n, now, dt) { try { const L = segList(n.seg), r = L && L.find(x => x.id === n.segId);
    if (r && !n.dead && !n.kill && !n.fightN && !n.monT && !r.job && !r.jail && !r.flee) { if (ordPasseio(n, r, null, now, dt)) return;
      const day = estDay(); if (r.off === day && r.mode !== 'home') { r.offMode = r.mode; r.mode = 'home'; } else if (r.off !== day && r.offMode) { r.mode = r.offMode; delete r.offMode; } } } catch (e) { console.warn('ordens', e); } return _sgO.apply(this, arguments); }; }
if (typeof S !== 'undefined' && typeof empNpcTick === 'function') { const _enO = empNpcTick; empNpcTick = function (n, now, dt) { if (n.hdDom != null) { try { const D = hd12Rec(), w = D && D.l.find(q => q.id === n.hdDom);
      if (w && !n.task) { if (ordPasseio(n, w, null, now, dt)) return; if (w.off === estDay() && typeof l31DomPasso === 'function' && l31DomPasso(n, Object.assign({}, w, { modo: 'folga' }), now, dt)) return; } } catch (e) { console.warn('ordens', e); } } return _enO.apply(this, arguments); }; }
/* mensagens: mimo de segurança/trabalhador e pedido do carinho atual */
if (typeof S !== 'undefined' && typeof empMsg === 'function') { const _emO = empMsg; empMsg = function (p, m) { try { if (m && (m.a === 'mimo' || m.a === 'ordver') && m.id) { const R = ordRec(p, String(m.id));
      if (R && R.kind !== 'emp') { if (m.a === 'ordver') ordCarManda(p, R.n.id, R.r); else ordMimo(p, R, m); return; } } } catch (e) { console.warn('ordens', e); } return _emO.apply(this, arguments); }; }
/* roda de afeto com quem gosta muito de você */
if (typeof S !== 'undefined' && typeof affNpcKind === 'function') { const _akO = affNpcKind; affNpcKind = function (p, n) { const k = _akO.apply(this, arguments); if (k) return k; try { if (n && !n.dead && !n.downed && (n.seg || n.hdDom != null)) { const R = ordRec(p, n.id); if (R && R.kind !== 'emp' && ordCar(R.r) >= 60) return 'ord'; } } catch (e) { } return null; }; }
if (typeof S !== 'undefined' && typeof affNpcAsk === 'function') { const _aaO = affNpcAsk; affNpcAsk = function (p, n, k) { if (affNpcKind(p, n) !== 'ord') return _aaO.apply(this, arguments);
  const R = ordRec(p, n.id), r = R.r, c = ordCar(r), ch = c >= 85 ? 1 : c >= 70 ? 0.85 : 0.65;
  if (Math.random() >= ch) { empSay(n, ['Agora não... alguém pode ver.', 'Estou de serviço.', 'Mais tarde, talvez.'][Math.floor(Math.random() * 3)]); tell(p, r.n + ' recusou desta vez.'); return; }
  if (r.affD !== estDay()) { r.affD = estDay(); r.car = Math.min(100, c + 2); R.salva(); } empSay(n, ['Vem cá...', 'Achei que você nunca ia pedir.', 'Só um pouquinho, então.'][Math.floor(Math.random() * 3)]); affStart(p, n, k); }; }

/* ---- Herdade: lenha, minério e plantas ---- */
if (typeof HD12 !== 'undefined') Object.assign(HD12.tarefas, { lenha: ['🪓', 'Lenha', 'corta árvores em volta da Herdade e traz as toras'], minerio: ['⛏', 'Minério', 'quebra pedras em volta da Herdade e traz o minério'], plantas: ['🌿', 'Plantas', 'colhe linho, samambaia, trigo, frutinhas e ervas silvestres em volta da Herdade'] });
const ORD_COLETA = { lenha: o => { const g = gatherOf(o); return !!g && g.tool === 'axe' && !g.toco; }, minerio: o => { const g = gatherOf(o); return !!g && g.tool === 'pickaxe'; }, plantas: o => o === O.BERRY || o === O.HERB || (() => { const g = gatherOf(o); return !!g && g.tool === 'sickle'; })() };
function ordItemDe(o) { if (o === O.BERRY) return ['berries', 2 + (Math.random() < 0.5 ? 1 : 0)]; if (o === O.HERB) return ['herb', 1]; const g = gatherOf(o); if (!g) return null; const rare = Math.random() < g.rp, k = rare ? g.rare : g.item, n = g.tool === 'sickle' ? 1 : 3; return [k, n]; }
function ordAlvo(t, B) { const ok = ORD_COLETA[t]; if (!ok || typeof HD === 'undefined') return null; const cx = HD.porta[0], cy = HD.porta[1], R = ORD.raioColeta, ocup = new Set(Object.values(S.npcs).filter(o => o.hdJob).map(o => o.hdJob[2]).filter(v => v != null));
  let best = null, bd = 1e9; for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { if (!inBounds(x, y)) continue; const i = y * MAP_W + x, o = WORLD.obj[i]; if (!ok(o) || WORLD.bld[i] >= 0 || ocup.has(i)) continue;
    const it = o === O.BERRY ? 'berries' : o === O.HERB ? 'herb' : gatherOf(o).item; if ((B[it] || 0) >= (ORD.tetoColeta[it] || 60)) continue; const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = { i, x, y, o }; } }
  return best; }
function ordColeta(t, w, H) { const B = H.bau = H.bau || {}, A = ordAlvo(t, B); if (!A) return null; const g = gatherOf(A.o), tool = A.o === O.BERRY || A.o === O.HERB ? null : g.tool, n = S.npcs[hd12Nid(w)], longe = n ? Math.min(60000, dist(n.x, n.y, A.x, A.y) * 900) : 0;
  return { x: A.x + 0.5, y: A.y + 1.35, i: A.i, ms: tool === 'axe' || tool === 'pickaxe' ? 6000 : 1800, anim: tool === 'axe' ? 'chop' : tool === 'pickaxe' ? 'pickswing' : tool ? 'reap' : 'gather', tool, longe,
    txt: t === 'lenha' ? 'cortou uma árvore' : t === 'minerio' ? 'quebrou uma pedra' : 'colheu plantas', faz: () => { const o = WORLD.obj[A.i], nn = S.npcs[hd12Nid(w)]; if (o !== A.o || (nn && dist(nn.x, nn.y, A.x + 0.5, A.y + 0.5) > 2.6)) return; const ganho = ordItemDe(o); if (!ganho) return; B[ganho[0]] = (B[ganho[0]] || 0) + ganho[1]; const now = now_(), x = A.x, y = A.y, i = A.i;
      if (o === O.BERRY) { setObj(i, O.BUSH); (S.objBack = S.objBack || []).push({ i, o, at: now + 240000 }); }
      else if (o === O.HERB) { setObj(i, O.NONE); (S.objBack = S.objBack || []).push({ i, o, at: now + 300000 }); }
      else if (o === O.TALLGRASS || o === O.FERN) { setObj(i, O.NONE); if (!hdDentro(x, y)) (S.objBack = S.objBack || []).push({ i, o, at: now + 120000 }); }
      else if (o === O.WHEAT) { setObj(i, O.WHEATSPROUT); (S.objBack = S.objBack || []).push({ i, o, at: now + 150000 }); }
      else { const tree = g.tool === 'axe'; near(x, y, { t: tree ? 'tfall' : 'crumble', i, o, a: nn ? Math.atan2(y - nn.y, x - nn.x) : 0 }); setObj(i, tree ? O.STUMP : O.NONE); (S.objBack = S.objBack || []).push(tree ? { i, o, at: now + (typeof REBROTA !== 'undefined' ? REBROTA.ms[0] : 600000), est: 1 } : { i, o, at: now + 240000 }); } } }; }
if (typeof S !== 'undefined' && typeof hd12Trabalho === 'function') { const _htO = hd12Trabalho; hd12Trabalho = function (w, H) { const novas = ['lenha', 'minerio', 'plantas'].filter(t => w.t && w.t[t]), velhas = Object.keys(w.t || {}).some(t => w.t[t] && !novas.includes(t));
    const minhas = () => { w.rodC = ((w.rodC | 0) + 1) % Math.max(1, novas.length); for (let k = 0; k < novas.length; k++) { const J = ordColeta(novas[(w.rodC + k) % novas.length], w, H); if (J) return J; } return null; };
    let J = null; if (novas.length && (!velhas || (w.vez = !w.vez))) J = minhas(); if (!J && velhas) J = ordBichosLog(_htO.apply(this, arguments), w, H); if (!J && novas.length) J = minhas(); return J; }; }

/* ---- histórico dos abrigos ---- */
const ORD_ABR = { galinheiro: 'Galinheiro', curral: 'Curral', chiqueiro: 'Chiqueiro', colmeia: 'Colmeia' };
function ordHist(H, o, t) { H.hist = H.hist || []; H.hist.push({ d: estDay(), h: Math.floor(typeof empHour === 'function' ? empHour() : 12), o, t }); if (H.hist.length > ORD.histMax) H.hist.splice(0, H.hist.length - ORD.histMax); }
function ordItemAbr(H, k) { if (k === 'mel' || k === 'cera') return 'colmeia'; for (const [sk, E] of Object.entries(HD3A.esp)) if (E.prod && E.prod[k]) return hdAbr(H, sk); return 'todos'; }
function ordFoto(H) { return { ninho: Object.assign({}, H.ninho || {}), racao: Object.values(H.racao || {}).reduce((s, q) => s + q, 0), anim: H.anim.map(a => a.id + ':' + a.k), colm: Object.values(H.colm || {}).reduce((s, c) => s + (c.mel || 0), 0) }; }
function ordDiff(H, A, quem) { const B = ordFoto(H), nm = k => hdNomeK(k).toLowerCase();
  for (const k of new Set(Object.keys(A.ninho).concat(Object.keys(B.ninho)))) { const d = (B.ninho[k] || 0) - (A.ninho[k] || 0); if (!d) continue; ordHist(H, ordItemAbr(H, k), d > 0 ? (quem ? quem + ': ' : '') + '+' + d + ' ' + nm(k) + ' pronto(s)' : (quem || 'Alguém') + ' recolheu ' + (-d) + ' ' + nm(k)); }
  if (B.racao !== A.racao && B.racao > A.racao) ordHist(H, 'todos', (quem || 'Alguém') + ' pôs ' + (B.racao - A.racao) + ' de comida no cocho');
  if (B.colm < A.colm) ordHist(H, 'colmeia', (quem || 'Alguém') + ' tirou ' + (A.colm - B.colm) + ' mel');
  const sai = A.anim.filter(x => !B.anim.includes(x)), entra = B.anim.filter(x => !A.anim.includes(x)), en = s => (HD3A.esp[s.split(':')[1]] || { n: '?' }).n.toLowerCase();
  for (const s of entra) ordHist(H, hdAbr(H, s.split(':')[1]), quem ? quem + ' trouxe ' + en(s) : 'Nasceu um filhote de ' + en(s));
  for (const s of sai) ordHist(H, hdAbr(H, s.split(':')[1]), quem ? quem + ': ' + en(s) + ' abatido' : 'Um(a) ' + en(s) + ' morreu de fome'); }
function ordBichosLog(J, w, H) { if (!J || !/recolheu|cocho|mel|esterco/.test(J.txt || '')) return J; const f = J.faz; J.faz = () => { const A = ordFoto(H); f(); try { ordDiff(H, A, w.n); } catch (e) { } }; return J; }
if (typeof S !== 'undefined' && typeof hdAnimDia === 'function') { const _adO = hdAnimDia; hdAnimDia = function (d) { const H = hdRec(), A = H ? ordFoto(H) : null; const r = _adO.apply(this, arguments); try { if (H && A) ordDiff(H, A, null); } catch (e) { } return r; }; }
/* painel do abrigo */
function ordAbrObra(H, i) { return H.obras.find(o => ORD_ABR[o.o] && (o.i === i || hdObraTiles(o.o, o.i, o.d).includes(i))) || null; }
function ordAbrInfo(p, H, i) { const ob = ordAbrObra(H, i); if (!ob) return; const d = estDay(), esp = Object.entries(HD3A.esp).filter(([k]) => hdAbr(H, k) === ob.o);
  const anim = H.anim.filter(a => hdAbr(H, a.k) === ob.o).map(a => ({ id: a.id, k: a.k, n: HD3A.esp[a.k].n, g: a.g, idade: d - (a.nasc || d), fome: a.fome | 0, abate: HD3A.esp[a.k].abate ? 1 : 0 }));
  const prods = new Set(esp.flatMap(([, E]) => Object.keys(E.prod || {})).concat(['esterco'])), ninho = {}; for (const [k, n] of Object.entries(H.ninho || {})) if (n > 0 && (ob.o !== 'colmeia') && prods.has(k)) ninho[hdNomeK(k)] = n;
  const tot = Object.values(H.racao || {}).reduce((s, q) => s + q, 0), bocas = H.anim.length, Cm = ob.o === 'colmeia' ? (H.colm[ob.i] || { mel: 0, cera: 0, ult: d }) : null, B = H.bau || {};
  Net.toOne(p.id, { t: 'ordabr', i: ob.i, o: ob.o, n: ORD_ABR[ob.o], anim, ninho, cocho: tot, bocas, dias: bocas ? Math.floor(tot / bocas) : null, noBau: HD3A.comida.reduce((s, k) => s + (B[k] || 0), 0), naMochila: HD3A.comida.reduce((s, k) => s + (p.inv[k] || 0), 0),
    colm: Cm ? { mel: Cm.mel | 0, cera: Cm.cera | 0, prox: Math.max(0, HD3A.colmeia.mel - (d - (Cm.ult || d))) } : null, esp: esp.map(([k, E]) => ({ k, n: E.n, preco: E.preco, max: hdAnMax(H, k), tem: H.anim.filter(a => a.k === k).length })),
    hist: (H.hist || []).filter(h => h.o === ob.o || (h.o === 'todos' && ob.o !== 'colmeia')).slice(-14).reverse(), hoje: d, dono: hdDono(p, H) ? 1 : 0 }); }
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'ordens.abrigo', function (next, p, m, H) { const a = m && m.a;
  if (a === 'mqbau') return ordMqBau(p, m, H);
  if (a === 'mqusa' && hdMembro(p, H) && typeof hd4Rec === 'function') { const q = hd4Rec().p.find(x => x.i === (m.i | 0)); if (q && (q.t === 'entrada' || q.t === 'saida')) return ordMqBau(p, { i: q.i, op: 'ver' }, H); }
  if (a === 'abrinfo') { if (hdMembro(p, H)) ordAbrInfo(p, H, m.i | 0); return true; }
  if (a === 'abrcocho') { if (!hdMembro(p, H)) return true; const ob = ordAbrObra(H, m.i | 0); if (!ob) return true; const A = ordFoto(H), B = H.bau = H.bau || {}, bocas = Math.max(1, H.anim.length); let falta = bocas * 6 - A.racao, n = 0; H.racao = H.racao || {};
    for (const k of HD3A.comida) { const q = Math.min(falta, B[k] || 0); if (q <= 0) continue; B[k] -= q; if (!B[k]) delete B[k]; H.racao[k] = (H.racao[k] || 0) + q; falta -= q; n += q; }
    tell(p, n ? 'Você levou ' + n + ' de comida do baú para o cocho.' : A.racao >= bocas * 6 ? 'O cocho já tem comida para 6 dias.' : 'Não há comida de bicho no baú (palha, cevada, trigo, batata, cenoura, repolho, frutas).'); ordDiff(H, A, p.name); hdSalva(); ordAbrInfo(p, H, ob.i); return true; }
  if (m.ui === 'abr' && ['abrigo', 'colmeia', 'animal', 'abater'].includes(a)) { const A = ordFoto(H), r = next(p, m, H); try { ordDiff(H, A, p.name); if (a === 'colmeia') setTimeout(() => { try { ordDiff(H, A, p.name); ordAbrInfo(p, H, m.i | 0); } catch (e) { } }, 1700); ordAbrInfo(p, H, m.i | 0); } catch (e) { } return r; }
  return next(p, m, H); }, 461);
/* baú de entrada/saída das máquinas como baú normal */
function ordMqBau(p, m, H) { if (!hdMembro(p, H) || typeof hd4Rec !== 'function') return true; const q = hd4Rec().p.find(x => x.i === (m.i | 0)); if (!q || (q.t !== 'entrada' && q.t !== 'saida')) return true; const [x, y] = hd4Pos(q.i);
  if (dist(p.x, p.y, x + 0.5, y + 0.5) > 2.8) { tell(p, 'Chegue perto do baú.'); return true; } q.bau = q.bau || {}; const k = String(m.k || ''), Q = Math.max(1, Math.min(999, m.q | 0));
  if (m.op === 'put' && LOOT[k]) { const serve = q.t === 'saida' || k === 'firewood' || (typeof HD4_ITEM !== 'undefined' && HD4_ITEM[k] != null); if (!serve) tell(p, 'O baú de entrada só recebe o que as máquinas usam (trigo, grão, farinha, toras, batatas...).'); else { const n = Math.min(Q, p.inv[k] || 0); if (n) { p.inv[k] -= n; if (!p.inv[k]) delete p.inv[k]; q.bau[k] = (q.bau[k] || 0) + n; sendStat(p); hdSalva(); } } }
  if (m.op === 'take' && q.bau[k] > 0) { const n = Math.min(Q, q.bau[k]); if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) tell(p, 'Sua mochila está cheia.'); else { q.bau[k] -= n; if (!q.bau[k]) delete q.bau[k]; p.inv[k] = (p.inv[k] || 0) + n; sendStat(p); hdSalva(); } }
  const aceita = q.t === 'saida' ? null : Object.keys(typeof HD4_ITEM !== 'undefined' ? HD4_ITEM : {}).concat(['firewood']);
  Net.toOne(p.id, { t: 'ordmqbau', i: q.i, n: HD4.pecas[q.t].n, saida: q.t === 'saida' ? 1 : 0, bau: q.bau, aceita }); return true; }
/* desmontar devolve todo o material */
if (typeof HD7 !== 'undefined') HD7.volta = 1;
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'ordens.mqtira', function (next, p, m, H) { if (m && m.a === 'mqtira' && hdMembro(p, H) && typeof hd4Rec === 'function') { const Q = hd4Rec(), alvo = Q.p.find(q => q.i === (m.i | 0)); if (alvo) { const D = HD4.pecas[alvo.t], [ax, ay] = hd4Pos(alvo.i); if (dist(p.x, p.y, ax + 0.5, ay + 0.5) <= 2.6) { const ant = Object.assign({}, D.need); for (const k in D.need) D.need[k] = D.need[k] * 2; try { return next(p, m, H); } finally { Object.assign(D.need, ant); } } } } return next(p, m, H); }, 462);   /* o mqtira devolve a metade: dobra por um instante para voltar tudo */
/* pesca contínua: depois do peixe, joga a linha de novo até andar */
if (typeof S !== 'undefined' && typeof hdPescaTick === 'function') { const _ptO = hdPescaTick; hdPescaTick = function (p, now) { const F = p.hdPesca, cheio = () => Object.keys(p.inv).length >= invCapOf(p); const r = _ptO.apply(this, arguments);
    try { if (F && !p.hdPesca && !p.downed && dist(p.x, p.y, F.x, F.y) <= 0.35 && now >= F.fim) { const x = p.x, y = p.y; setTimeout(() => { try { if (S.players[p.id] === p && !p.hdPesca && !p.downed && dist(p.x, p.y, x, y) <= 0.35 && !(cheio() && !Object.keys(p.inv).some(k => /^px_/.test(k)))) hdPesca(p); } catch (e) { } }, ORD.pescaVolta); } } catch (e) { }
    return r; }; }

/* ================= CLIENTE ================= */
/* painel no formato do menu da doméstica: { id, titulo, info, itens: [{ o, ic, t, sub, sel, sec, cor }], clique(o, botao, painel) } */
function ordPainel(spec) { const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = (spec.info ? '<div style="padding:8px 14px 0;font-size:14px;opacity:.85">' + spec.info + '</div>' : '') + '<div class="lift-list" style="padding-top:8px">';
  for (const it of spec.itens) { if (it.sec) { h += '<div style="padding:8px 6px 2px;font:700 14px Cinzel,serif;color:' + (it.cor || '#e8c070') + '">' + esc(it.sec) + '</div>'; continue; }
    h += '<button class="lift-btn" data-o="' + esc(it.o) + '"' + (it.off ? ' disabled' : '') + ' style="' + (it.sel ? 'outline:2px solid #7ab06a;background:rgba(90,138,74,.28);' : '') + '"><span class="lift-n">' + it.ic + '</span><span><b>' + esc(it.t) + (it.sel ? ' ✓' : '') + '</b><br><small>' + (it.subHtml || esc(it.sub || '')) + '</small></span></button>'; }
  const d = staffPanel(spec.id, spec.titulo, h + '</div>' + (spec.pe ? '<div style="padding:4px 14px 12px;font-size:13px;opacity:.7">' + spec.pe + '</div>' : ''));
  d.querySelectorAll('[data-o]').forEach(b => b.onclick = () => spec.clique(b.dataset.o, b, d)); return d; }
/* seção Mimar (a mesma da doméstica) para quem a mandar o id do NPC */
function ordMimarItens(C, ela) { const Ela = ela === 'ele' ? 'Ele' : 'Ela'; return [{ sec: '💗 Mimar · carinho ' + C.car + '/100' + (C.car >= 60 ? ' · 💞 afeto liberado' : ' · com 60, a roda de afeto funciona com ' + ela) + (C.off ? ' · de folga hoje' : ''), cor: '#e8a0b8' },
  { o: 'm_gift', ic: '🎁', t: 'Dar um presente', sub: 'Flores, doces, vestido ou colar (à venda na fruteira, na padaria, na Alfaiataria e na loja arcana).' }, { o: 'm_off', ic: '🌴', t: 'Dar folga hoje', sub: 'Descansa em casa até amanhã.' }, { o: 'm_raise', ic: '💰', t: 'Dar aumento', sub: 'Salário 15% maior (pelo menos +2 por dia).' },
  { o: 'm_talk_food', ic: '🍲', t: 'Perguntar se comeu bem', sub: 'Uma vez por dia.' }, { o: 'm_talk_thanks', ic: '🙏', t: 'Agradecer o trabalho', sub: 'Uma vez por dia.' }, { o: 'm_talk_chat', ic: '☕', t: 'Conversar um pouco', sub: 'Uma vez por dia.' },
  C.stroll ? { o: 'm_endstroll', ic: '🏠', t: 'Encerrar o passeio', sub: Ela + ' volta ao serviço.' } : { o: 'm_stroll', ic: '🚶', t: 'Levar para passear', sub: 'Vem com você: na taverna, nas Termas, no Clube ou na Casa de Veludo, depois de um tempo juntos o carinho sobe (uma vez por dia).' }]; }
function ordMimarClique(o, id, fecha) { if (!/^m_/.test(o)) return false; const send = x => { if (fecha) fecha(); Net.send(Object.assign({ t: 'emp', a: 'mimo', id }, x)); };
  if (o === 'm_gift') { if (fecha) fecha(); const gifts = Object.keys(typeof L8_GIFT !== 'undefined' ? L8_GIFT : {}).filter(k => (G.me.inv || {})[k] > 0 && LOOT[k]); const box = document.createElement('div'); box.className = 'aff-box'; box.id = 'ordgift';
    box.innerHTML = '<div class="aff-h">🎁 Presente</div>' + (gifts.length ? '<div class="aff-row">' + gifts.map(k => '<button type="button" data-k="' + k + '">' + (LOOT[k].icon || '') + ' ' + LOOT[k].name + ' <small>(' + G.me.inv[k] + ')</small></button>').join('') + '</div>' : '<div class="aff-ft">Você não tem nada que sirva de presente. Compre flores na fruteira, doces na padaria, um vestido na Alfaiataria ou um colar na loja arcana.</div>') + '<div class="aff-row"><button type="button" data-x>Fechar</button></div>';
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { box.remove(); Net.send({ t: 'emp', a: 'mimo', id, o: 'gift', k: b.dataset.k }); }); box.querySelector('[data-x]').onclick = () => box.remove(); const old = document.getElementById('ordgift'); if (old) old.remove(); document.body.appendChild(box); return true; }
  if (o === 'm_off') send({ o: 'off' }); else if (o === 'm_raise') send({ o: 'raise' }); else if (o === 'm_stroll') send({ o: 'stroll' }); else if (o === 'm_endstroll') send({ o: 'endstroll' }); else if (/^m_talk_/.test(o)) send({ o: 'talk', s: o.slice(7) }); return true; }
if (typeof G !== 'undefined') { G.ordCar = G.ordCar || {}; G.ordAsk = {}; }
/* segurança: a seção Mimar no menu dele */
if (typeof G !== 'undefined' && typeof segMenu === 'function') { const _smO = segMenu; segMenu = function (id) { _smO(id); try { const s = (G.segs || []).find(x => x.id === id), d = document.getElementById('segmenu'), L = d && d.querySelector('.lift-list'); if (!s || !L || L.querySelector('[data-ordm]')) return;
    if (!G.ordAsk[id] || performance.now() - G.ordAsk[id] > 20000) { G.ordAsk[id] = performance.now(); Net.send({ t: 'emp', a: 'ordver', id }); }
    const C = G.ordCar[id] || { car: 10, g: s.g }, ela = (C.g || s.g) === 'm' ? 'ele' : 'ela';
    for (const it of ordMimarItens(C, ela)) { if (it.sec) { const hd = document.createElement('div'); hd.dataset.ordm = 1; hd.style.cssText = 'padding:8px 6px 2px;font:700 14px Cinzel,serif;color:#e8a0b8'; hd.textContent = it.sec; L.appendChild(hd); continue; }
      const b = document.createElement('button'); b.className = 'lift-btn'; b.dataset.ordm = 1; b.innerHTML = '<span class="lift-n">' + it.ic + '</span><span><b>' + it.t + '</b><br><small>' + it.sub + '</small></span>'; b.onclick = () => ordMimarClique(it.o, id, () => d.remove()); L.appendChild(b); } } catch (e) { console.warn('ordens', e); } }; }
/* trabalhador da Herdade: o painel no formato da doméstica, só com o que é da Herdade */
function ordHdPainel(m) { let d = document.getElementById('l31dom'); if (m.fim) { if (d) d.remove(); return; } const w = m.w, ela = w.g === 'f' ? 'ela' : 'ele', a = w.g === 'f' ? 'a' : 'o', M = typeof L31_MODOS !== 'undefined' ? L31_MODOS : {};
  const MD = { trab: ['🧑‍🌾', 'Cuidar da Herdade', 'Faz as tarefas marcadas abaixo, das 6h às 21h, com o que há no baú da casa.'], segue: ['👣', 'Me siga', 'Anda atrás de você por onde for.'], aqui: ['✋', 'Fique aqui', 'Espera parad' + a + ' onde está agora.'], folga: ['☕', 'Folga', 'Descansa na porta da casa até você chamar de novo.'] };
  const itens = Object.keys(M).map(k => ({ o: 'md_' + k, ic: (MD[k] || M[k])[0], t: (MD[k] || M[k])[1], sub: (MD[k] || [0, 0, M[k][2]])[2], sel: (w.modo || 'trab') === k }));
  itens.push({ sec: '🌾 Tarefas da Herdade · ' + Object.keys(HD12.tarefas).filter(k => w.t[k]).length + ' marcada(s)', cor: '#a8d080' });
  for (const [k, T] of Object.entries(HD12.tarefas)) itens.push({ o: 'tf_' + k + '|' + (w.t[k] ? 0 : 1), ic: T[0], t: T[1], sub: (w.t[k] ? 'marcada · ' : 'clique para marcar · ') + T[2] + '.', sel: !!w.t[k] });
  if (m.dono) itens.push({ sec: '📜 Contrato', cor: '#d8b878' }, { o: 'dd', ic: '🚪', t: 'Dispensar ' + w.n, sub: 'Clique duas vezes para confirmar. ' + (ela === 'ela' ? 'Ela' : 'Ele') + ' deixa a Herdade hoje.' });
  ordPainel({ id: 'l31dom', titulo: '🌾 ' + w.n, info: (w.g === 'f' ? 'Trabalhadora' : 'Trabalhador') + ' da Herdade · ' + w.w + ' ouro/dia' + (w.rapido ? ' · rápid' + a : '') + (w.deve ? ' · <b style="color:#e88">salário atrasado</b>' : '') + (w.ult ? ' · por último: ' + String(w.ult).replace(/</g, '&lt;') + ' (' + w.feitos + ' tarefas)' : ''), itens,
    clique: (o, b, pd) => { if (o.startsWith('md_')) Net.send({ t: 'hd', a: 'dommodo', id: w.id, k: o.slice(3) }); else if (o.startsWith('tf_')) { const [k, on] = o.slice(3).split('|'); Net.send({ t: 'hd', a: 'domtarefa', id: w.id, k, on: +on }); }
      else if (o === 'dd') { if (b.dataset.ok) Net.send({ t: 'hd', a: 'domdispensa', id: w.id }); else { b.dataset.ok = 1; b.querySelector('b').textContent = 'Tem certeza? Clique de novo'; } } } }); }
if (typeof G !== 'undefined' && typeof l31DomPainel === 'function') l31DomPainel = ordHdPainel;
/* baú das máquinas */
function ordMqBauPainel(m) { let d = document.getElementById('ordmqbau'); if (!d) { d = document.createElement('div'); d.id = 'ordmqbau'; d.className = 'gpanel'; d.style.width = 'min(560px, 94vw)'; document.body.appendChild(d); } G.ordMq = m;
  const it = (k, n, act) => { const Lk = LOOT[k]; return Lk ? '<button class="est-item" data-' + act + '="' + k + '" title="' + String(Lk.name).replace(/"/g, '&quot;') + '"><span style="color:' + Lk.color + '">' + Lk.icon + '</span><b>' + n + '</b></button>' : ''; };
  const B = m.bau || {}, inv = G.me ? (typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv || {}) : {}, ok = k => !m.aceita || m.aceita.includes(k), ch = Object.keys(B).map(k => it(k, B[k], 'take')).join(''), iv = Object.keys(inv).filter(k => LOOT[k] && inv[k] > 0 && ok(k)).map(k => it(k, inv[k], 'put')).join('');
  d.innerHTML = '<div class="gp-head"><span>🧰 ' + m.n + '</span><button class="gp-x">✕</button></div><div class="est-chest"><div><div class="gp-sub">' + m.n + ' (clique pega · SHIFT pega tudo)</div><div class="est-grid">' + (ch || '<small>Vazio.</small>') + '</div></div><div><div class="gp-sub">Mochila (clique guarda · SHIFT guarda tudo)</div><div class="est-grid">' + (iv || '<small>' + (m.aceita ? 'Nada que as máquinas usem.' : 'Nada para guardar.') + '</small>') + '</div></div></div><div class="gp-note"><small>' + (m.saida ? 'O que as máquinas fizeram cai aqui pela esteira.' : 'Sai um item por segundo na esteira da frente.') + ' F ou ESC fecha.</small></div>';
  d.querySelector('.gp-x').onclick = () => { d.remove(); G.ordMq = null; };
  d.querySelectorAll('.est-item').forEach(b => b.onclick = ev => { const tk = b.dataset.take, pt = b.dataset.put; Net.send({ t: 'hd', a: 'mqbau', i: m.i, op: tk ? 'take' : 'put', k: tk || pt, q: ev.shiftKey ? 999 : 1 }); }); }
/* painel do abrigo dos bichos */
function ordAbrPainel(m) { const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), ic = { galinheiro: '🐔', curral: '🐑', chiqueiro: '🐖', colmeia: '🐝' }[m.o] || '🐾';
  let info = ''; if (m.o === 'colmeia') info = 'Mel: <b>' + m.colm.mel + '</b> · cera: <b>' + m.colm.cera + '</b> · ' + (m.colm.mel ? 'pronto para tirar' : 'próximo mel em ' + m.colm.prox + ' dia(s) (no inverno as abelhas param)');
  else { info = m.anim.length ? m.anim.map(a => (a.g === 'm' ? '♂ ' : '♀ ') + esc(a.n) + ' <small>(' + a.idade + 'd' + (a.fome ? ', <span style="color:#e88">' + a.fome + 'd sem comer</span>' : '') + ')</small>').join(' · ') : 'Nenhum bicho ainda.';
    info += '<br>Cocho: <b>' + m.cocho + '</b> de comida' + (m.bocas ? ' · ' + m.dias + ' dia(s) para os ' + m.bocas + ' bichos da Herdade' : '') + (Object.keys(m.ninho).length ? '<br>Pronto para recolher: ' + Object.entries(m.ninho).map(([k, n]) => '<b>' + n + '</b> ' + esc(k).toLowerCase()).join(', ') : ''); }
  const itens = [];
  if (m.o === 'colmeia') itens.push({ o: 'colmeia', ic: '🍯', t: 'Tirar o mel', sub: m.colm.mel ? 'Leva ' + m.colm.mel + ' mel e ' + m.colm.cera + ' cera.' : 'Ainda não há mel.', off: !m.colm.mel });
  else { itens.push({ o: 'abrigo', ic: '🧺', t: 'Recolher e pôr comida da mochila', sub: 'Recolhe o que está pronto e põe no cocho a comida de bicho que você carrega (' + m.naMochila + ').' }, { o: 'abrcocho', ic: '🧰', t: 'Encher o cocho com o baú', sub: 'Leva comida de bicho do baú da Herdade (' + m.noBau + ') até dar 6 dias.' });
    if (m.esp.length) { itens.push({ sec: '🐾 Comprar (um tropeiro traz)', cor: '#d8c088' }); for (const E of m.esp) for (const g of ['f', 'm']) itens.push({ o: 'buy|' + E.k + '|' + g, ic: g === 'f' ? '♀' : '♂', t: E.n + (g === 'f' ? ' (fêmea)' : ' (macho)') + ' · ' + E.preco + ' ouro', sub: E.tem + ' de ' + E.max + '. Com macho e fêmea bem alimentados nasce filhote a cada 7 dias.', off: E.tem >= E.max }); }
    const ab = m.anim.filter(a => a.abate); if (ab.length) { itens.push({ sec: '🔪 Abate', cor: '#d89878' }); for (const a of ab) itens.push({ o: 'abate|' + a.id, ic: '🔪', t: 'Abater ' + a.n.toLowerCase() + ' (' + a.idade + 'd)', sub: 'Clique duas vezes. Dá carne e couro.' }); } }
  itens.push({ sec: '📜 Histórico', cor: '#c8b898' }); const hist = m.hist.length ? m.hist.map(h => '<div style="font-size:13px;padding:1px 0">' + (h.d === m.hoje ? 'hoje' : (m.hoje - h.d) + 'd atrás') + ', ' + h.h + 'h · ' + esc(h.t) + '</div>').join('') : '<div style="font-size:13px;opacity:.7">Nada anotado ainda (começa a contar agora).</div>';
  if (m.dono) itens.push({ o: 'tira', ic: '🔨', t: 'Desmontar o ' + m.n.toLowerCase(), sub: 'Clique duas vezes. Devolve todo o material' + (m.anim.length ? ' (os bichos ficam sem abrigo: mude-os antes)' : '') + '.' });
  const d = ordPainel({ id: 'ordabr', titulo: ic + ' ' + m.n, info, itens, clique: (o, b) => { const i = m.i;
    if (o === 'abrigo' || o === 'colmeia' || o === 'abrcocho') Net.send({ t: 'hd', a: o, i, ui: 'abr' });
    else if (o.startsWith('buy|')) { const [, k, g] = o.split('|'); Net.send({ t: 'hd', a: 'animal', k, g, i, ui: 'abr' }); }
    else if (o.startsWith('abate|') || o === 'tira') { if (!b.dataset.ok) { b.dataset.ok = 1; b.querySelector('b').textContent = 'Tem certeza? Clique de novo'; return; } if (o === 'tira') { document.getElementById('ordabr').remove(); Net.send({ t: 'hd', a: 'obratira', i }); } else Net.send({ t: 'hd', a: 'abater', id: o.slice(6), i, ui: 'abr' }); } } });
  const L = d.querySelectorAll('.lift-list > div'); const sec = Array.from(L).find(x => /Histórico/.test(x.textContent)); if (sec) sec.insertAdjacentHTML('afterend', '<div style="padding:2px 8px 8px">' + hist + '</div>'); d.dataset.i = m.i; }
/* onde fica cada coisa no chão da Herdade (para o clique e o F) */
const ORD_ABR_SPR = { hdgalinheiro: 1, hdcurral: 1, hdchiqueiro: 1, hdcolmeia: 1 };
function ordAchaPerto(i, chaves, r, bld) {   /* lista 33: com 'bld', só vale o que está no mesmo prédio (o F atravessava a parede da Casa das Máquinas e abria o baú de entrada no lugar do baú da casa) */ if (typeof HD_FOTO === 'undefined') return -1; const x0 = i % MAP_W, y0 = Math.floor(i / MAP_W); let best = -1, bd = 1e9; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const j = (y0 + dy) * MAP_W + x0 + dx, F = HD_FOTO[j]; if (!F || !chaves[F[0]] || (bld !== undefined && WORLD.bld[j] !== bld)) continue; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = j; } } return best; }
function ordMeuTile() { const me = G.me; return Math.round(me.y) * MAP_W + Math.round(me.x); }
if (typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'ordens.msgs', function (next, m, now) { try {
      if ((m.t === 'hdinfo' || m.t === 'hdbau') && m.bau) { G.hd = G.hd || {}; G.hd.bau = m.bau; if (G.hdB && G.hdB.on && typeof hd7Barra === 'function') setTimeout(() => { try { hd7Barra(); } catch (e) { } }, 0); }   /* o menu de construir conta o baú */
      if (m.t === 'ordcar') { G.ordCar[m.id] = m; const d = document.getElementById('segmenu'); if (d && d.dataset.id === m.id) segMenu(m.id); return true; }
      if (m.t === 'ordmqbau') { ordMqBauPainel(m); return true; }
      if (m.t === 'ordabr') { ordAbrPainel(m); return true; } } catch (e) { console.warn('ordens', e); } return next(m, now); }, 7800);
  if (typeof hd7Abrir === 'function') { const _h7O = hd7Abrir; hd7Abrir = function () { const r = _h7O.apply(this, arguments); try { if (G.hdB && G.hdB.on) Net.send({ t: 'hd', a: 'info' }); } catch (e) { } return r; }; }
  /* F: baú das máquinas e abrigos abrem o painel */
  if (typeof hdF === 'function') Nae.gancho('hdF', 'ordens.f', function (next) { try { const me = G.me; if (me && !me.downed && G.hd && G.hd.eu && typeof hdDentro === 'function' && hdDentro(me.x, me.y) && !(me.fl || 0)) {
        const mq = document.getElementById('ordmqbau'); if (mq && mq.isConnected === true) { mq.remove(); G.ordMq = null; return true; }
        const ab = document.getElementById('ordabr'); if (ab && ab.isConnected === true) { ab.remove(); return true; }
        const c = ordAchaPerto(ordMeuTile(), { hdm_entrada: 1, hdm_saida: 1 }, 2, WORLD.bld[ordMeuTile()]); if (c >= 0 && Math.hypot((c % MAP_W) + 0.5 - me.x, Math.floor(c / MAP_W) + 0.5 - me.y) < 2.4) { Net.send({ t: 'hd', a: 'mqbau', op: 'ver', i: c }); return true; }
        const a = ordAchaPerto(ordMeuTile(), ORD_ABR_SPR, 2); if (a >= 0 && Math.hypot((a % MAP_W) + 0.5 - me.x, Math.floor(a / MAP_W) + 0.5 - me.y) < 2.6) { Net.send({ t: 'hd', a: 'abrinfo', i: a }); return true; } } } catch (e) { } return next(); }, 520);
  /* clique direito: também abrir o abrigo e o baú e desmontar fora do modo construção */
  if (typeof hdMenuAcoes === 'function') { const _hmO = hdMenuAcoes; hdMenuAcoes = function (i) { const L = _hmO.apply(this, arguments).slice(); try { const a = ordAchaPerto(i, ORD_ABR_SPR, 1); if (a >= 0) L.unshift(['abrinfo@' + a, '🐾 Ver o abrigo (bichos, histórico, opções)']);
      const c = ordAchaPerto(i, { hdm_entrada: 1, hdm_saida: 1 }, 0); if (c >= 0) L.unshift(['mqbau@' + c, '🧰 Abrir o baú']);
      if (G.hd && G.hd.eu === 'dono' && typeof hd7Acoes === 'function') { let A = hd7Acoes(i), alvo = i; if (!A.length) for (const t of [i - 1, i + 1, i - MAP_W, i - MAP_W - 1, i - MAP_W + 1]) { A = hd7Acoes(t); if (A.length) { alvo = t; break; } } for (const [ac, tx] of A) L.push([ac + '@' + alvo, tx.replace('(volta metade)', '(devolve todo o material)')]); } } catch (e) { } return L; }; }
  /* as ações com @ levam o tile certo (o do abrigo/peça, não o do clique) */
  if (typeof Net !== 'undefined' && Net.send) { const _nsO = Net.send.bind(Net); Net.send = function (m) { try { if (m && m.t === 'hd' && typeof m.a === 'string' && m.a.includes('@')) { const [a, i] = m.a.split('@'); m = Object.assign({}, m, { a, i: +i }); if (a === 'mqbau') m.op = 'ver'; } } catch (e) { } return _nsO(m); }; }
  /* clique esquerdo num abrigo ou baú de máquina abre o painel */
  setTimeout(() => { try { const cv = document.getElementById('game') || document.querySelector('canvas'); if (!cv) return; cv.addEventListener('mousedown', e => { try { if (e.button !== 0 || (G.hdB && G.hdB.on) || !G.started || !G.me || (G.me.fl || 0) || typeof hdOk !== 'function' || !hdOk() || !(G.hd && G.hd.eu) || typeof screenToWorld !== 'function') return;
        const w = screenToWorld(e.clientX, e.clientY), i = Math.round(w.y) * MAP_W + Math.round(w.x); if (!hdDentro(Math.round(w.x), Math.round(w.y))) return;
        const c = ordAchaPerto(i, { hdm_entrada: 1, hdm_saida: 1 }, 0), a = c < 0 ? ordAchaPerto(i, ORD_ABR_SPR, 1) : -1; if (c < 0 && a < 0) return;
        e.preventDefault(); e.stopImmediatePropagation(); const alvo = c >= 0 ? c : a, x = (alvo % MAP_W) + 0.5, y = Math.floor(alvo / MAP_W) + 0.5, msg = c >= 0 ? { t: 'hd', a: 'mqbau', op: 'ver', i: c } : { t: 'hd', a: 'abrinfo', i: a };
        if (c < 0 || Math.hypot(G.me.x - x, G.me.y - y) <= 1.9) Net.send(msg); else { G.path = typeof findPath === 'function' ? findPath(G.me.x, G.me.y, x, y, G.me.z || 0, 1) : null; G.hdPend = { a: 'mqbau@' + c, i: c, x, y, t: performance.now() }; } } catch (er) { } }, true); } catch (er) { } }, 0);
  window.addEventListener('keydown', e => { if (e.key !== 'Escape') return; for (const id of ['ordgift', 'ordmqbau', 'ordabr', 'l31dom']) { const d = document.getElementById(id); if (d) { d.remove(); if (id === 'ordmqbau') G.ordMq = null; e.stopImmediatePropagation(); e.preventDefault(); return; } } }, true);
  /* fecha o baú de máquina e o abrigo ao se afastar */
  setInterval(() => { try { const me = G.me; if (!me) return; for (const id of ['ordmqbau', 'ordabr']) { const d = document.getElementById(id); if (!d) continue; const i = id === 'ordmqbau' ? (G.ordMq && G.ordMq.i) : +d.dataset.i; if (i == null) continue; if (Math.hypot((i % MAP_W) + 0.5 - me.x, Math.floor(i / MAP_W) + 0.5 - me.y) > (id === 'ordabr' ? 14 : 3.5)) { d.remove(); if (id === 'ordmqbau') G.ordMq = null; } } } catch (e) { } }, 500);
}
