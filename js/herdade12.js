// ============================================================
//  HERDADE DA BAÍA — DOMÉSTICOS (v1.275.0, lista de 08/12)
//  Até 3 domésticos contratados no quadro da Herdade (3 candidatos novos por dia, salário por dia, como os da Agência
//  Mão Amiga). Cada um é uma pessoa andando na herdade e faz só o que o dono marcar para ele:
//    🐔 Bichos: põe comida do baú no cocho, recolhe ovos, leite e lã, tira o mel das colmeias;
//    🌱 Lavoura: rega, cata pragas, arranca o que secou, colhe para o baú e replanta com as sementes do baú;
//    ⚙ Máquinas: abastece as máquinas com o que há no baú (e lenha), recolhe o que ficou pronto;
//    ♻ Adubo: leva restos do baú para a composteira e traz o adubo pronto.
//  Tudo sai do baú da casa e volta para ele. Trabalham das 6h às 21h; sem salário por dois dias, vão embora.
//  O lavrador antigo (contrato de 7 dias) continua valendo para quem já pagou, mas não se contrata mais: virou a tarefa Lavoura.
//  Fica salvo em S.estate.hd.dom.
// ============================================================
const HD12 = { semLavrador: 1, max: 2, cands: 3, passo: 2600, lote: 4, racaoDias: 3, velo: 1.15, de: 6, ate: 21,
  tarefas: { bichos: ['🐔', 'Bichos', 'põe comida no cocho, recolhe ovos, leite e lã, tira o mel'], lavoura: ['🌱', 'Lavoura', 'rega, cata pragas, colhe para o baú, replanta e planta os canteiros vazios com as sementes do baú'], maq: ['⚙', 'Máquinas', 'abastece com o que há no baú e recolhe o que ficou pronto'], adubo: ['♻', 'Adubo', 'leva restos para a composteira e traz o adubo'] } };

/* ================= SERVIDOR ================= */
function hd12Rec() { const H = hdRec(); if (!H) return null; if (!H.dom) H.dom = { seq: 0, l: [] }; return H.dom; }
const hd12Nid = w => 'hddom' + (typeof HDM !== 'undefined' && HDM.i ? 'r' : '') + w.id;   /* 16/12: os da Herdade do Rio têm outro nome (não se trocam com os da 1ª) */
function hd12Cands() { const day = estDay(), R = empRng(day * 11 + 5), D = hd12Rec(), out = [], usados = new Set((D ? D.l : []).map(w => w.n));
  for (let k = 0; k < HD12.cands; k++) { const g = R() < 0.5 ? 'f' : 'm'; let n = ''; for (let t = 0; t < 30 && (!n || usados.has(n)); t++) n = EMP_NAMES[g][Math.floor(R() * EMP_NAMES[g].length)]; usados.add(n);
    const jeito = ['bichos', 'lavoura', 'maq', 'adubo'][Math.floor(R() * 4)], rapido = R() < 0.35, w = 12 + Math.floor(R() * 7) + (rapido ? 4 : 0);
    out.push({ k, n, g, look: EMP_LOOKS[g][Math.floor(R() * EMP_LOOKS[g].length)], w, jeito, rapido: rapido ? 1 : 0, fora: !!(D && D.tom && D.tom.day === day && D.tom.k.includes(k)) }); }
  return out; }
function hd12Dono() { const H = hdRec(); return H && H.dono ? (Object.values(S.players).find(q => estOwner(q) === H.dono) || null) : null; }
function hd12Avisa(t) { const H = hdRec(); for (const p of Object.values(S.players)) if (hdMembro(p, H)) tell(p, t); }
function hd12Spawn(w) { const id = hd12Nid(w); if (S.npcs[id]) return S.npcs[id]; const x = HD.porta[0] + 0.5 + ((w.id % 3) - 1) * 0.9, y = HD.porta[1] + 1.6;
  const n = { id, kind: w.look, name: w.n + ', da Herdade', transient: true, emp: 'hd#' + w.id, hdDom: w.id, x, y, z: 0, fl: 0, fb: -1, postX: x, postY: y, hp: 70, maxHp: 70, downed: null, dead: false };
  S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); return n; }
function hd12Sai(w, por) { const D = hd12Rec(); D.l = D.l.filter(q => q !== w); const n = S.npcs[hd12Nid(w)]; if (n) visGone(n); hdSalva(); if (por) hd12Avisa(por); }
/* v1.279: o regador do trabalhador enche no poço (10 regas, como o do jogador) */
function hd12Poco() { if (typeof HD === 'undefined' || !HD.box) return null; for (let y = HD.box[1]; y <= HD.box[2]; y++) for (let x = HD.box[0]; x <= HD.box[0] + 50; x++) { if (!inBounds(x, y)) continue; if (WORLD.obj[y * MAP_W + x] === O.WELL && hdDentro(x, y)) return [x, y]; } return null; }
function hd12Encher(w, poco) { return { x: poco[0] + 0.5, y: poco[1] + 1.3, ms: 1800, anim: 'gather', tool: 'regador', txt: 'encheu o regador no poço', faz: () => { w.rega = 10; } }; }
function hd12SementeVaso(B) { const L = Object.keys(HD2.cult).filter(k => !HD2.cult[k].perene && Object.entries(HD2.cult[k].sem).every(([s, n]) => (B[s] || 0) >= n)); if (!L.length) return null; const pura = k => Object.keys(HD2.cult[k].sem).every(s => /^(sem_|muda_)/.test(s)) ? 0 : 1; L.sort((a, b) => pura(a) - pura(b)); return L[0]; }   /* na estufa cresce em qualquer estação */
/* o que há para fazer: devolve { x, y, ms, txt, faz } ou null */
/* v1.278: o que plantar num canteiro vazio: o que ele tinha antes; se nunca teve (ou não dá mais), a semente da estação que houver no baú (primeiro sementes e mudas de verdade; trigo, batata e ervas, que também são comida, por último) */
function hd12Semente(c, B) { const est = seasonNow().k, da = k => { const C = HD2.cult[k]; return !!C && C.est.includes(est) && Object.entries(C.sem).every(([s, n]) => (B[s] || 0) >= n); };
  if (c.ult && da(c.ult)) return c.ult; const L = Object.keys(HD2.cult).filter(da); if (!L.length) return null;
  const pura = k => Object.keys(HD2.cult[k].sem).every(s => /^(sem_|muda_)/.test(s)) ? 0 : 1, qt = k => B[Object.keys(HD2.cult[k].sem)[0]] || 0; L.sort((x, y) => pura(x) - pura(y) || qt(y) - qt(x)); return L[0]; }
function hd12Trabalho(w, H) { const d = estDay(), B = H.bau = H.bau || {}, xy = i => [(i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5], ordem = Object.keys(HD12.tarefas).filter(t => w.t && w.t[t]); if (!ordem.length) return null;
  w.rod = ((w.rod | 0) + 1) % ordem.length; const lista = ordem.slice(w.rod).concat(ordem.slice(0, w.rod)), poe = (k, n) => { if (n > 0) B[k] = (B[k] || 0) + n; }, tira = (k, n) => { B[k] -= n; if (!(B[k] > 0)) delete B[k]; };
  for (const t of lista) {
    if (t === 'bichos') { const abr = H.obras.find(o => o.o === 'galinheiro' || o.o === 'curral' || o.o === 'chiqueiro');
      const nin = Object.entries(H.ninho || {}).filter(([, n]) => n > 0); if (abr && nin.length) { const [x, y] = xy(abr.i); return { x, y: y + 1, ms: 2200, txt: 'recolheu ' + nin.map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', '), faz: () => { for (const [k, n] of Object.entries(H.ninho)) { poe(k, n); H.ninho[k] = 0; } } }; }
      const bocas = H.anim.length, tot = Object.values(H.racao || {}).reduce((s, q) => s + q, 0), tem = HD3A.comida.find(k => (B[k] || 0) > 0);
      if (abr && bocas && tot < bocas * 2 && tem) { const [x, y] = xy(abr.i); return { x, y: y + 1, ms: 2400, txt: 'encheu o cocho', faz: () => { let falta = bocas * HD12.racaoDias - Object.values(H.racao || {}).reduce((s, q) => s + q, 0); H.racao = H.racao || {}; for (const k of HD3A.comida) { const n = Math.min(falta, B[k] || 0); if (n <= 0) continue; tira(k, n); H.racao[k] = (H.racao[k] || 0) + n; falta -= n; } } }; }
      const col = H.obras.find(o => o.o === 'colmeia' && H.colm && H.colm[o.i] && (H.colm[o.i].mel > 0 || H.colm[o.i].cera > 0)); if (col) { const [x, y] = xy(col.i); return { x, y: y + 1, ms: 2600, txt: 'tirou o mel de uma colmeia', faz: () => { const Cm = H.colm[col.i]; if (!Cm) return; poe('mel', Cm.mel); poe('cera', Cm.cera); Cm.mel = 0; Cm.cera = 0; } }; } }
    if (t === 'lavoura') { const poco = hd12Poco(), sede = c => !c.morto && (c.cult ? c.ag !== d : !!hd12Semente(c, B));
      /* v1.279: a estufa também (colhe, replanta, rega os vasos) */
      { const est = H.obras.find(o => o.o === 'estufa'), VV = H.vasos || [], quer = V => V && (V.morto || (V.cult && HD2.cult[V.cult] && V.prog >= HD2.cult[V.cult].dias) || (V.cult && V.ag !== d) || (!V.cult && hd12SementeVaso(B))), algum = est && [0, 1, 2, 3].slice(0, HD2.vasos).some(k => quer(VV[k]) || (!VV[k] && hd12SementeVaso(B)));
        if (algum) { const molha = [0, 1, 2, 3].slice(0, HD2.vasos).some(k => { const V = VV[k]; return V ? (V.cult ? V.ag !== d : !!hd12SementeVaso(B)) : !!hd12SementeVaso(B); });
          if (molha && poco && (w.rega | 0) < 1) return hd12Encher(w, poco);
          const [x, y] = xy(est.i); return { x, y: y + 1.6, ms: 2600, anim: 'regar', tool: 'regador', txt: 'cuidou da estufa', faz: () => { H.vasos = H.vasos || []; let col = 0; for (let k = 0; k < HD2.vasos; k++) { const V = H.vasos[k] = H.vasos[k] || { cult: null, prog: 0 }, C = V.cult && HD2.cult[V.cult];
              if (V.morto) Object.assign(V, { cult: null, prog: 0, morto: 0 }); else if (C && V.prog >= C.dias) { for (const [kk, n2] of Object.entries(C.colhe)) poe(kk, n2); col++; Object.assign(V, { cult: null, prog: 0, ag: null }); }
              if (!V.cult) { const q = hd12SementeVaso(B); if (q) { for (const [kk, n2] of Object.entries(HD2.cult[q].sem)) tira(kk, n2); Object.assign(V, { cult: q, prog: 0, ag: null, seca: 0, morto: 0 }); } }
              if (V.cult && V.ag !== d && (!poco || (w.rega | 0) > 0)) { V.ag = d; V.seca = 0; if (poco) w.rega--; } } w.col = (w.col | 0) + col; } }; } }
      const quer = c => c.morto || c.praga != null || hdMaduro(c) || (c.cult && c.ag !== d) || (!c.cult && !!hd12Semente(c, B));
      const L = H.cant.filter(quer); if (L.length) { if (!hd12Beira(L[0].i)) { const k = L.findIndex(c => hd12Beira(c.i)); if (k > 0) L.unshift(L.splice(k, 1)[0]); } if (poco && (w.rega | 0) < 1 && L.some(sede)) return hd12Encher(w, poco); const [x, y] = xy(L[0].i), lote = L.slice().sort((a, b) => Math.hypot(...xy(a.i).map((v, k) => v - [x, y][k])) - Math.hypot(...xy(b.i).map((v, k) => v - [x, y][k]))).slice(0, HD12.lote);
        const colhe = lote.some(c => hdMaduro(c) || c.morto), planta = lote.some(c => !c.cult && !c.morto);
        const bei = hd12Beira(L[0].i) || [x, y + 0.9]; return { x: bei[0], y: bei[1], fx: L[0].i % MAP_W, fy: Math.floor(L[0].i / MAP_W), ms: 1200 + lote.length * 700, anim: colhe ? 'reap' : planta ? 'kneelput' : 'regar', tool: colhe ? 'sickle' : planta ? null : 'regador', txt: 'cuidou de ' + lote.length + ' canteiro(s)', faz: () => { let col = 0; for (const c of lote) { if (!H.cant.includes(c)) continue;
            if (c.morto) Object.assign(c, { morto: 0, cult: null, prog: 0, praga: null, ag: null, seca: 0 }); if (c.praga != null) c.praga = null;
            if (hdMaduro(c)) { const C = HD2.cult[c.cult], ult = c.cult; for (const [k, n] of Object.entries(C.colhe)) poe(k, Math.round(n * (c.adubo ? HD2.adubo : 1))); col++; if (C.perene) c.prog = 0; else { c.cult = null; c.prog = 0; c.ult = ult; } c.adubo = 0; }
            if (!c.cult) { const qual = hd12Semente(c, B), C = qual && HD2.cult[qual]; if (C) { for (const [k, n] of Object.entries(C.sem)) tira(k, n); Object.assign(c, { cult: qual, prog: 0, d0: d }); } }
            if (c.cult && c.ag !== d && (!poco || (w.rega | 0) > 0)) { c.ag = d; c.seca = 0; if (poco) w.rega--; } hdPut(c.i, 'hdcant', hdCantV(c)); }   /* v1.279: rega com o regador (10 regas por enchida no poço) */ w.col = (w.col | 0) + col; } }; } }
    if (t === 'maq' && typeof hd4Rec === 'function') { const Q = hd4Rec(), soma = o => Object.values(o || {}).reduce((s, q) => s + q, 0);
      for (const q of Q.p) { const D = HD4.pecas[q.t]; if (!D) continue; const pronto = soma(q.out) + soma(q.sub) + (q.t === 'saida' || D.esp ? soma(q.bau) : 0), usa = D.rec || D.rc ? hd4Usa(D).filter(k => (B[k] || 0) > 0) : [], cabe = HD4.buf - soma(q.in), fogo = (B.firewood || 0) > 0 ? 'firewood' : typeof LENHA !== 'undefined' && (B.log || 0) > LENHA.sobra ? 'log' : null, lenha = D.lenha && (q.lenha || 0) < 1 && !!fogo;
        if (!(pronto > 0 || (usa.length && cabe > 0) || lenha)) continue; const [x, y] = xy(q.i);
        return { x, y: y + 1, ms: 2200, txt: 'cuidou d' + (/a$/.test(D.n) ? 'a ' : 'o ') + D.n.toLowerCase(), faz: () => { if (!Q.p.includes(q)) return; for (const Bx of [q.out, q.sub].concat(q.t === 'saida' || D.esp ? [q.bau] : [])) for (const [k, n] of Object.entries(Bx || {})) { poe(k, n); delete Bx[k]; }
            if (D.lenha && (q.lenha || 0) < 1 && fogo && (B[fogo] || 0) > 0) { tira(fogo, 1); hd4Poe(q, fogo); }
            if (D.rec || D.rc) { let livre = HD4.buf - soma(q.in); for (const k of hd4Usa(D)) { while (livre > 0 && (B[k] || 0) > 0) { tira(k, 1); hd4Poe(q, k); livre--; } } } } }; } }
    if (t === 'adubo') { for (const ob of H.obras) { if (ob.o !== 'compost') continue; const Cp = H.comp[ob.i] = H.comp[ob.i] || { n: 0, pronto: 0, dia: d }, tem = (B.esterco || 0) > 0 || (B.palha || 0) > 6;
        if (!(Cp.pronto > 0 || (tem && Cp.n < HD2.compPor * 3))) continue; const [x, y] = xy(ob.i);
        return { x, y: y + 1, ms: 2000, txt: 'cuidou da composteira', faz: () => { if (Cp.pronto > 0) { poe('adubo', Cp.pronto); Cp.pronto = 0; } for (const k of ['esterco', 'palha']) { const guarda = k === 'palha' ? 6 : 0; while (Cp.n < HD2.compPor * 3 && (B[k] || 0) > guarda) { tira(k, 1); Cp.n++; Cp.dia = d; } } } }; }
      if ((H.ninho && H.ninho.esterco) > 0) { const abr = H.obras.find(o => o.o === 'galinheiro' || o.o === 'curral' || o.o === 'chiqueiro'); if (abr) { const [x, y] = xy(abr.i); return { x, y: y + 1, ms: 1800, txt: 'juntou o esterco', faz: () => { poe('esterco', H.ninho.esterco); H.ninho.esterco = 0; } }; } } } }
  return null; }
/* v1.318: os domésticos não pisam nos canteiros: a rota dá a volta, e o serviço da lavoura é feito do chão livre ao lado */
const hd12Pisa = i => { const q = S.hdObj && S.hdObj[i]; return !!q && q[0] === 'hdcant'; };
if (typeof Nae !== 'undefined' && typeof npcWalk === 'function') Nae.gancho('npcWalk', 'herdade12.canteiros', function (next, n, ...a) { if (n.hdDom == null || !hdDentro(n.x, n.y)) return next(n, ...a); NPC_EVITA = hd12Pisa; try { return next(n, ...a); } finally { NPC_EVITA = null; } }, 35880);
/* chão livre mais perto do canteiro i (primeiro embaixo, depois dos lados e em cima, depois nas quinas); null = cercado de canteiros */
function hd12Beira(i) { const x = i % MAP_W, y = Math.floor(i / MAP_W); for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = (y + dy) * MAP_W + x + dx; if (!hd12Pisa(q) && WORLD.bld[q] < 0 && hdDentro(x + dx, y + dy) && npcStand(x + dx, y + dy, 0.24)) return [x + dx, y + dy]; } return null; }
function hd12NpcTick(n, now, dt) { const D = hd12Rec(), w = D && D.l.find(q => q.id === n.hdDom), H = hdRec(); if (!w || !H) { visGone(n); return; }
  if (n.task) { if (now < (n.task.until || 0)) { n.walk = false; return; } const T = n.task; n.task = null; try { if (T.done) T.done(); } catch (e) { console.warn('herdade12', e); } }
  const spd = HD12.velo * (w.rapido ? 1.3 : 1);
  if (n.goal) { const g = n.goal, chegou = npcWalk(n, g.x, g.y, spd, dt) || dist(n.x, n.y, g.x, g.y) < 0.8 || now - g.t0 > 16000; if (chegou) { n.goal = null; n.walk = false; if (g.act) g.act(); } return; }
  if (now < (n.nextT || 0)) return; n.nextT = now + HD12.passo * (w.rapido ? 0.7 : 1) + Math.random() * 1500;
  const h = empHour(); if (h >= HD12.ate || h < HD12.de) { const x = n.postX, y = n.postY; if (dist(n.x, n.y, x, y) > 1.2) n.goal = { x, y, t0: now }; return; }
  let J = hd12Trabalho(w, H); const ocupado = j => Object.values(S.npcs).some(o => o !== n && o.hdDom != null && o.hdJob && Math.abs(o.hdJob[0] - j.x) < 0.1 && Math.abs(o.hdJob[1] - j.y) < 0.1); for (let k = 0; J && k < 4 && ocupado(J); k++) J = hd12Trabalho(w, H); if (J && ocupado(J)) J = null;   /* v1.278: dois domésticos não vão para a mesma tarefa */
  if (!J) { if (Math.random() < 0.3) { const x = HD.porta[0] + 0.5 + (Math.random() - 0.5) * 6, y = HD.porta[1] + 2 + Math.random() * 3; if (hdDentro(x, y) && npcStand(x, y, 0.25)) n.goal = { x, y, t0: now }; } return; }
  n.hdJob = [J.x, J.y, J.i]; n.goal = { x: J.x, y: J.y, t0: now + (J.longe || 0), act: () => { if (J.tool) { const fx = J.fx != null ? J.fx : J.x, fy = J.fy != null ? J.fy : J.y - 1; n.dir = dirFromVecS(fx - n.x, fy - n.y); n.walk = false; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: J.anim || 'chop', ms: J.ms, tx: fx, ty: fy, tool: J.tool }); } else empAnim(n, J.anim || 'chop', J.ms, J.fx != null ? J.fx : J.x, J.fy != null ? J.fy : J.y - 1); n.task = { until: now_() + J.ms, done: () => { n.hdJob = null; J.faz(); w.feitos = (w.feitos | 0) + 1; w.ult = J.txt; hdSalva(); } }; } }; }
if (typeof empNpcTick === 'function') { const _en = empNpcTick; empNpcTick = function (n, now, dt) { if (n.hdDom != null) { try { hd12NpcTick(n, now, dt); } catch (e) { console.warn('herdade12', e); } return; } return _en.apply(this, arguments); }; }
/* uma vez por segundo: garante as pessoas no mundo e cobra o salário do dia */
function hd12Tick(now) { if (now - (S.hd12T || 0) < 1000) return; S.hd12T = now; const H = typeof hdRec === 'function' ? hdRec() : null; if (!H || !H.dom || !H.dom.l.length) return; const day = estDay();
  if (!H.dono) { for (const w of H.dom.l.slice()) hd12Sai(w, ''); return; }
  for (const w of H.dom.l.slice()) { if (!S.npcs[hd12Nid(w)]) hd12Spawn(w);
    if ((w.paid || 0) >= day) continue; const q = hd12Dono(), pago = debit(H.dono, q, w.w);
    if (pago) { w.paid = day; w.warn = 0; if (q) { tell(q, 'Salário de ' + w.n + ' (Herdade): -' + w.w + ' de ouro (' + debitTxt(pago) + ').'); sendStat(q); } hdSalva(); }
    else if (!w.warn) { w.warn = day; hd12Avisa(w.n + ': "O meu salário (' + w.w + ' de ouro) não foi pago. Se amanhã também faltar, vou embora."'); hdSalva(); }
    else if (day > w.warn) hd12Sai(w, w.n + ' foi embora da Herdade: dois dias sem salário.'); } }
if (typeof empTick === 'function') { const _et = empTick; empTick = function (now) { try { hd12Tick(now); } catch (e) { console.warn('herdade12', e); } return _et.apply(this, arguments); }; }
/* pedidos do quadro */
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade12.dom', function (next, p, m, H) { const a = m && m.a; if (!/^dom/.test(a || '')) return next(p, m, H); if (!hdMembro(p, H)) return true; const D = hd12Rec();
  if (a === 'domcontrata') { if (!hdDono(p, H)) { tell(p, 'Só o dono da Herdade contrata.'); return true; } if ((H.passo | 0) < 5) return true; if (D.l.length >= HD12.max) { tell(p, 'A Herdade já tem ' + HD12.max + ' trabalhadores de fora. Para a casa por dentro, traga o seu doméstico da cidade e mande morar aqui.'); return true; }
    const C = hd12Cands().find(c => c.k === (m.k | 0)); if (!C || C.fora) return true; if ((p.gold || 0) < C.w) { tell(p, C.n + ' pede ' + C.w + ' de ouro pelo primeiro dia.'); return true; }
    p.gold -= C.w; const w = { id: ++D.seq, n: C.n, g: C.g, look: C.look, w: C.w, rapido: C.rapido, paid: estDay(), t: { [C.jeito]: 1 }, feitos: 0 }; D.l.push(w); const day = estDay(); if (!D.tom || D.tom.day !== day) D.tom = { day, k: [] }; D.tom.k.push(C.k);
    hd12Spawn(w); sendStat(p); hdSalva(); hdInfo(p); tell(p, '🧑‍🌾 ' + C.n + ' agora trabalha na Herdade por ' + C.w + ' de ouro por dia. Marque no quadro o que ' + (C.g === 'f' ? 'ela' : 'ele') + ' deve fazer.'); return true; }
  const w = D.l.find(q => q.id === (m.id | 0)); if (!w) return true;
  if (a === 'domtarefa') { const t = String(m.k || ''); if (!HD12.tarefas[t]) return true; w.t = w.t || {}; if (m.on) w.t[t] = 1; else delete w.t[t]; hdSalva(); hdInfo(p); return true; }
  if (a === 'domdispensa') { if (!hdDono(p, H)) { tell(p, 'Só o dono dispensa.'); return true; } hd12Sai(w, w.n + ' foi dispensad' + (w.g === 'f' ? 'a' : 'o') + ' da Herdade.'); hdInfo(p); return true; }
  return true; }, 356);
if (typeof Nae !== 'undefined' && typeof hdLavInfo === 'function') Nae.gancho('hdLavInfo', 'herdade12.info', function (next, p) { const r = next(p); try { const D = hd12Rec(), H = hdRec(); r.dom = { max: HD12.max, dono: hdDono(p, H) ? 1 : 0, l: D.l.map(w => ({ id: w.id, n: w.n, g: w.g, w: w.w, rapido: w.rapido | 0, t: w.t || {}, modo: w.modo || 'trab', feitos: w.feitos | 0, ult: w.ult || '', deve: w.warn ? 1 : 0 })), c: hd12Cands().filter(c => !c.fora) }; } catch (e) { } return r; }, 210);
/* quem chega depois vê os domésticos (os NPCs passageiros já vão na lista de visitantes) */

/* ================= CLIENTE: o quadro ================= */
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function' && typeof document !== 'undefined') Nae.gancho('hdPainel', 'herdade12.painel', function (next, m) { next(m); try { if (!m.lav || !m.lav.dom) return; const R = m.lav.dom; setTimeout(() => { try { const d = document.getElementById('hdp'); if (!d || d.querySelector('.hd12-dom')) return;
      const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), box = document.createElement('div'); box.className = 'hd12-dom'; box.style.cssText = 'margin:8px 12px;padding:8px 10px;border:1px solid #6a5434;border-radius:10px;background:#2a2218;color:#e6dcc6;font-size:13px';
      let h = '<b style="color:#f4e8c8">🧑‍🌾 Trabalhadores da Herdade</b> <small style="color:#b8a888">' + R.l.length + ' de ' + R.max + ' · trabalham das 6h às 21h, com o que há no baú da casa</small>';
      for (const w of R.l) { h += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #4a3a24"><b>' + esc(w.n) + '</b> · ' + w.w + ' de ouro por dia' + (w.rapido ? ' · rápid' + (w.g === 'f' ? 'a' : 'o') : '') + (w.deve ? ' · <span style="color:#ff9a7a">salário atrasado</span>' : '') + (w.ult ? ' <small style="color:#b8a888">· por último: ' + esc(w.ult) + ' (' + w.feitos + ' tarefas)</small>' : '') + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:5px">' + (typeof L31_MODOS !== 'undefined' ? '<small style="color:#b8a888">' + (L31_MODOS[w.modo || 'trab'] || L31_MODOS.trab)[0] + ' ' + (L31_MODOS[w.modo || 'trab'] || L31_MODOS.trab)[1] + (w.modo && w.modo !== 'trab' ? '' : ': ' + (Object.keys(w.t).map(k => HD12.tarefas[k] ? HD12.tarefas[k][1].toLowerCase() : '').filter(Boolean).join(', ') || 'nenhuma tarefa marcada')) + ' · <b>fale com ' + (w.g === 'f' ? 'ela' : 'ele') + ' (F) para dar ordens</b></small>' : (
          Object.entries(HD12.tarefas).map(([k, T]) => '<button class="gp-btn sm" data-dt="' + w.id + '|' + k + '|' + (w.t[k] ? 0 : 1) + '" title="' + esc(T[2]) + '" style="' + (w.t[k] ? 'background:#5a8a4a;color:#fff;border-color:#7ab06a' : 'opacity:.75') + '">' + T[0] + ' ' + T[1] + (w.t[k] ? ' ✓' : '') + '</button>').join(''))) + (R.dono && typeof L31_MODOS === 'undefined' ? '<button class="gp-btn sm ghost" data-dd="' + w.id + '" style="margin-left:auto">Dispensar</button>' : '') + '</div></div>'; }
      if (R.l.length && typeof L31_MODOS === 'undefined') h += '<div class="gp-note" style="margin-top:6px">' + Object.values(HD12.tarefas).map(T => T[0] + ' <b>' + T[1] + '</b>: ' + T[2]).join(' · ') + '.</div>';
      if (R.dono && R.l.length < R.max) { h += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #4a3a24"><b>Candidatos de hoje</b></div>' + (R.c.length ? R.c.map(c => '<div style="display:flex;align-items:center;gap:8px;margin-top:5px"><span style="flex:1">' + esc(c.n) + ' · jeito para <b>' + HD12.tarefas[c.jeito][1].toLowerCase() + '</b>' + (c.rapido ? ' · rápid' + (c.g === 'f' ? 'a' : 'o') : '') + '</span><button class="gp-btn sm" data-dc="' + c.k + '">Contratar: ' + c.w + ' de ouro por dia</button></div>').join('') : '<div class="gp-note">Ninguém mais hoje. Amanhã chegam outros.</div>'); }
      box.innerHTML = h; const lv = d.querySelector('[data-lv]'); if (lv && lv.parentNode) { const sm = lv.parentNode.querySelector('small'); if (sm) sm.remove(); lv.remove(); } const ref = d.querySelector('.hd8-topo') || d.querySelector('.hd9-alas');   /* v1.318: as pessoas vêm logo no começo do quadro, antes das alas */ if (ref && ref.nextSibling) d.insertBefore(box, ref.nextSibling); else d.appendChild(box);
      box.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { const [id, k, on] = b.dataset.dt.split('|'); Net.send({ t: 'hd', a: 'domtarefa', id: +id, k, on: +on }); });
      box.querySelectorAll('[data-dd]').forEach(b => b.onclick = () => Net.send({ t: 'hd', a: 'domdispensa', id: +b.dataset.dd }));
      box.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => Net.send({ t: 'hd', a: 'domcontrata', k: +b.dataset.dc }));
    } catch (e) { console.warn('herdade12', e); } }, 60); } catch (e) { } }, 610);
