/* ============================================================
   DESERTORES (v1.419.0) — redesenho dos monstros, Anel 2 (segunda criatura).
   Soldados de verdade que largaram o exército: grupo de 4 ou 5 (BANDO.zonas, js/bandos.js; o bando leva B.des = 1), com dois
   de ESCUDO (desesc) e dois ou três LANCEIROS (a chave continua 'deserter'); um dos lanceiros é o líder (25% mais vida).
   Também na Torre dos Desertores e na Enseada (js/world.js). O Capitão Varrick (deserterchief) não usa nada daqui.
   Nada de aviso no chão nem texto sobre eles: o jogador lê tudo pelo corpo.
   · PAREDE DE ESCUDOS (fase 3): os dois de escudo andam ombro a ombro, encarando o alvo, e até três lanceiros vêm colados
     atrás, estocando por cima. A parede vira devagar (DESERT.parede.gira). De frente segura 90% dos golpes e flechas; pelos
     lados e por trás, nada. Caiu um dos dois, a parede acaba e lutam como homens comuns.
   · EMPURRÃO (fases 1 e 2): os dois batem na borda do escudo e dão um passo juntos (1 s), depois avançam 2,5 casas: quem está
     na frente voa de costas e fica 2 s no chão. Sair para o lado ou esquivar evita; um chute num deles na preparação
     quebra a dupla.
   · LANÇA CRAVADA (fases 4 e 5): com o herói no chão, um lanceiro perto corre, ergue a lança com as duas mãos (0,9 s) e crava:
     o dobro de um golpe comum no tronco. Em quem já caiu de vez, morte direta. Ferir o lanceiro interrompe.
   · LANCEIRO SOZINHO (fase 6: guarda baixa): luta a 2 casas e pouco, recua de quem cola e varre as pernas com a haste.
   · LÍDER MORTO: só uns 30% fogem (bdPelotao, js/bandos.js); os outros continuam.
   · NOVATO (gpPoupa, desligado desde a v1.427): não nascem a menos de 45 casas, não cravam a lança em quem está caído de vez.
   Fases na linha de estado (m.gp.f, 3 bits; ver gpBits em js/golpes.js):
     1 batendo no escudo   2 avançando   3 na parede   4 lança erguida   5 cravou   6 guarda baixa   Números em DESERT.
   ============================================================ */
const DESERT = {
  tipos: ['deserter', 'desesc'], tique: 300,
  lanca: { alc: 2.3, para: 2.0, perto: 1.15, foge: 0.9, luta: 3.2, estoca: { k: 'stab', W: 470, R: 130, C: 430, arc: 0.24 }, cima: { k: 'stab', W: 560, R: 130, C: 430, arc: 0.3 }, varre: { k: 'under', W: 460, R: 160, C: 460, arc: 0.95, alc: 1.6 }, pVarre: 0.6 },
  parede: { junta: 9, perto: 9, lado: 0.23, chega: 1.0, tras: 0.56, ladoL: 0.27, tras2: 1.05, vel: 0.95, corre: 1.6, gira: 1.0, certo: 0.35, solto: 0.7, arco: 1.05, bloq: 0.9, bloqL: 0.75, espada: [3200, 4600], desfaz: 4000, longe: 13, cad: 1.7 },
  emp: { ini: 1.7, mira: 0.5, primeiro: 2500, prep: 1000, trava: 200, passo: 0.2, dist: 2.5, vel: 7, larg: 0.68, frente: 0.75, voo: 1.5, alto: 15, queda: 2000, dano: 0.7, cd: [9000, 13000], cdQuebra: 6000, quebra: 2500, tonto: 900, recua: 700 },
  crava: { ve: 6, corre: 1.7, chega: 0.12, passa: 0.5 /* o corpo fica estendido para longe do ponto: ele passa das pernas e a ponta cai no peito */, prep: 900, alcance: 1.2, folga: 150, fica: 600, dano: 2, cd: [4000, 6500], espera: 2500 },
  lider: { foge: 0.3 },
};
const dsE = t => t === 'deserter' || t === 'desesc';
const dsRnd = a => a[0] + Math.random() * (a[1] - a[0]);
function dsB(m) { return (m && m.bando && S.bandos && S.bandos[m.bando]) || null; }
/* chance de segurar um golpe vindo de (x, y). Na parede: quase tudo de frente, nada pelos lados e por trás */
function dsBloqueio(q, x, y, padrao) {
  if (!dsE(q.type)) return padrao; const B = dsB(q), P = B && B.dsP; if (!P || !q.gp || q.gp.f > 3 || !(P.e.includes(q.id) || P.l.includes(q.id))) return padrao;
  const C = DESERT.parede; if (Math.abs(bdAng(Math.atan2(y - q.y, x - q.x) - P.a)) > C.arco) return 0; return q.type === 'desesc' ? C.bloq : C.bloqL;
}

/* ---------- andar em formação ---------- */
/* na formação eles andam colados: ignora os companheiros (monStand exige 0,62 casa entre monstros), mas não atravessa parede nem o herói */
function dsPisa(m, x, y) { if (!canStand(x, y, 0, 0.25) || inSafe(x, y)) return false; for (const id in S.players) { const q = S.players[id]; if (!q.downed && !(q.knockUntil > now_()) && (q.z || 0) < 0.5 && Math.abs(q.x - x) < 0.5 && Math.abs(q.y - y) < 0.5 && dist(q.x, q.y, x, y) < 0.5 && dist(q.x, q.y, x, y) < dist(q.x, q.y, m.x, m.y)) return false; } return true; }
function dsAnda(m, x, y, step) { const dx = x - m.x, dy = y - m.y, l = Math.hypot(dx, dy); if (l < 0.01) return true; const s = Math.min(l, step), nx = m.x + dx / l * s, ny = m.y + dy / l * s;
  if (dsPisa(m, nx, ny)) { m.x = nx; m.y = ny; } else if (dsPisa(m, nx, m.y)) m.x = nx; else if (dsPisa(m, m.x, ny)) m.y = ny; else return false; return true; }
/* fora da formação: afasta-se do companheiro colado (senão os dois ficariam presos) */
function dsSepara(m, B, step) { if (!B) return; for (const id of B.ids) { const q = S.monsters[id]; if (!q || q === m) continue; const dx = m.x - q.x, dy = m.y - q.y, l = Math.hypot(dx, dy); if (l >= 0.66) continue; const a = l > 0.02 ? Math.atan2(dy, dx) : m.id * 2.4; dsAnda(m, m.x + Math.cos(a) * 0.4, m.y + Math.sin(a) * 0.4, step); return; } }
function dsVago(m, now) { return !(now < (m.stunUntil || 0) || m.gripBy || m.dragging || m.carrying || m.carryWant || m.leadP || m.returning || bdFoge(m, now) || (m._burnT || 0) > now || (m.est && (m.est.burn || 0) > now)); }

/* ---------- parede ---------- */
function dsDesfaz(B, now, ms) { const P = B.dsP; if (!P) return; B.dsP = null; B.dsE = null; B.dsNao = now + (ms || DESERT.parede.desfaz); for (const id of [...P.e, ...P.l]) { const q = S.monsters[id]; if (q && q.gp && q.gp.f <= 3) q.gp = null; } }
function dsLugar(P, i) {   /* i: 0 e 1 os de escudo; 2, 3 e 4 os lanceiros */
  const C = DESERT.parede, c = Math.cos(P.a), s = Math.sin(P.a), lat = i < 2 ? (i ? 1 : -1) * C.lado : i === 2 ? -C.ladoL : i === 3 ? C.ladoL : 0, tr = i < 2 ? 0 : i < 4 ? C.tras : C.tras2;
  return [P.x - c * tr - s * lat, P.y - s * tr + c * lat]; }
function dsTique(B, players, now) {
  const C = DESERT.parede, p = B.alvo ? S.players[B.alvo] : null, P = B.dsP, vale = p && bdVale(p, now) && !p.downed && !inSafe(p.x, p.y);
  if (P) { const V = P.e.map(id => S.monsters[id]); if (V.some(q => !q || !(q.hp > 0))) { dsDesfaz(B, now); return; }   /* caiu um dos dois: acabou a parede */
    if (!vale || P.id !== p.id || dist(P.x, P.y, p.x, p.y) > C.longe || V.some(q => !dsVago(q, now) || q.aggro !== p.id) || P.trava > 12) { dsDesfaz(B, now, 2000); return; }
    P.l = P.l.filter(id => { const q = S.monsters[id]; return q && q.hp > 0 && dsVago(q, now); }); dsLanceiros(B, P, p, now); return; }
  if (!vale || now < (B.dsNao || 0)) return;
  const E = []; for (const id of B.ids) { const q = S.monsters[id]; if (q && q.hp > 0 && q.type === 'desesc' && q.aggro === p.id && dsVago(q, now) && !q.atk && dist(q.x, q.y, p.x, p.y) <= C.perto) E.push(q); }
  if (E.length < 2) return; let par = null, bd = C.junta; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const dd = dist(E[i].x, E[i].y, E[j].x, E[j].y); if (dd < bd) { bd = dd; par = [E[i], E[j]]; } } if (!par) return;
  const x = (par[0].x + par[1].x) / 2, y = (par[0].y + par[1].y) / 2, a = Math.atan2(p.y - y, p.x - x); if (!canStand(x, y, 0, 0.3)) return;
  if ((par[0].x - x) * -Math.sin(a) + (par[0].y - y) * Math.cos(a) > 0) par.reverse();   /* cada um vai para o seu lado, sem cruzar */
  B.dsP = { id: p.id, x, y, a, e: par.map(q => q.id), l: [], t: now, trava: 0 }; B.dsEmp = Math.max(B.dsEmp || 0, now + DESERT.emp.primeiro); for (const q of par) { q.path = null; q.wander = null; } dsLanceiros(B, B.dsP, p, now);
}
function dsLanceiros(B, P, p, now) { if (P.l.length >= 3) return; const L = []; for (const id of B.ids) { const q = S.monsters[id]; if (q && q.type === 'deserter' && q.hp > 0 && q.aggro === p.id && !P.l.includes(id) && dsVago(q, now) && !(q.gp && q.gp.f > 3 && q.gp.f < 6) && dist(q.x, q.y, P.x, P.y) <= DESERT.parede.perto) L.push(q); }
  L.sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y)); for (const q of L) if (P.l.length < 3) P.l.push(q.id); }
function dsAvanca(P, p, now, dt) {   /* o centro da parede: uma vez por passo do servidor */
  if (P.t === now) return; P.t = now; const C = DESERT.parede, g = C.gira * dt, da = bdAng(Math.atan2(p.y - P.y, p.x - P.x) - P.a); P.a += Math.max(-g, Math.min(g, da));
  let erro = 0; P.e.forEach((id, i) => { const q = S.monsters[id], L = dsLugar(P, i); if (q) erro = Math.max(erro, Math.hypot(q.x - L[0], q.y - L[1])); }); P.erro = erro;
  const dd = dist(P.x, P.y, p.x, p.y); if (erro > C.solto || dd <= C.chega || now < (p.knockUntil || 0)) return;   /* espera os dois estarem no lugar; diante de um caído, abre espaço para a lança */
  const s = Math.min(dd - C.chega, MON.desesc.speed * C.vel * dt), x = P.x + (p.x - P.x) / dd * s, y = P.y + (p.y - P.y) / dd * s, N = { x, y, a: P.a };
  if ([0, 1].every(i => { const L = dsLugar(N, i); return canStand(L[0], L[1], 0, 0.22); })) { P.x = x; P.y = y; P.trava = Math.max(0, P.trava - 1); } else P.trava++;
}
/* golpe com alcance próprio (sem o fio de luz: o cliente não recebe o alcance) */
function dsGolpe(m, p, now, T, nome, alc, cad) { const d = MON[m.type], a = Math.atan2(p.y - m.y, p.x - m.x); m.gp = null; m.atk = { k: T.k, t0: now, a, W: T.W, R: T.R, C: T.C, reach: alc, arc: T.arc, tgt: p.id }; m.nextAtk = now + T.W + T.R + T.C + d.atk * 0.35 * (cad || 1); anim('m', m, 'atk_' + nome, p.x, p.y, { ms: T.W + T.R + T.C, W: T.W, ang: a }); }
function dsParede(m, B, P, p, d, now, dt) {
  const C = DESERT.parede; dsAvanca(P, p, now, dt); m.wander = null; m.ac = 0; m.path = null;
  let i = P.e.indexOf(m.id); if (i < 0) i = 2 + P.l.indexOf(m.id); const [x, y] = dsLugar(P, i), er = Math.hypot(x - m.x, y - m.y), step = bdVel(m, d, now) * dt * C.corre;
  if (er > 1.6 && !clearLine(m.x, m.y, x, y)) { m.gp = null; chase(m, x, y, step, now); return true; }
  if (er > 0.02) dsAnda(m, x, y, step);
  if (er > C.solto) { if (m.gp && m.gp.f === 3) m.gp = null; bdVira(m, p.x, p.y); return true; }   /* ainda correndo para o lugar */
  if (!m.gp || m.gp.f !== 3) m.gp = { f: 3, t0: now, a: P.a, id: p.id, d: 0 }; m.gp.a = P.a;
  if (now < (p.knockUntil || 0) || er > C.certo || now < (m.nextAtk || 0)) return true;
  const dd = dist(m.x, m.y, p.x, p.y), fr = Math.abs(bdAng(Math.atan2(p.y - m.y, p.x - m.x) - P.a));
  if (i >= 2) { if (dd <= DESERT.lanca.alc && fr <= 0.9) dsGolpe(m, p, now, DESERT.lanca.cima, 'lcima', DESERT.lanca.alc + 0.1, C.cad); return true; }
  if (now < (m.dsEsp || 0)) return true; const o = S.monsters[P.e[1 - i]];   /* a espada curta sai de vez em quando pelo lado do escudo, um de cada vez */
  if (dd <= 1.35 && fr <= 0.9 && !(o && (o.atk || (o.gp && o.gp.f !== 3)))) { m.dsEsp = now + dsRnd(C.espada); const T = STRIKES.stab, W = Math.round(T.W * 1.4); dsGolpe(m, p, now, { k: 'stab', W, R: T.R, C: T.C, arc: T.arc }, 'espada', 1.6); }
  return true;
}

/* ---------- empurrão em dupla ---------- */
function dsQuebra(B, now) { const E = B.dsE; if (!E) return; B.dsE = null; B.dsEmp = now + DESERT.emp.cdQuebra; const P = B.dsP; for (const id of P ? P.e : E.e) { const q = S.monsters[id]; if (!q) continue; q.gp = null; q.stunUntil = Math.max(q.stunUntil || 0, now + DESERT.emp.tonto); q.nextAtk = Math.max(q.nextAtk || 0, now + DESERT.emp.tonto + 300); q.guardBreak = Math.max(q.guardBreak || 0, now + DESERT.emp.quebra); near(q.x, q.y, { t: 'anim', w: 'm', id: q.id, a: 'hurt', ms: 600 }); } dsDesfaz(B, now, DESERT.emp.quebra); }
function dsEmpComeca(B, P, p, now) { const E = DESERT.emp, V = P.e.map(id => S.monsters[id]);
  if (B.dsE || now < (B.dsEmp || 0) || P.erro > DESERT.parede.certo || p.cav || p.riding || !gpAlvoOk(p, now) || now < (p.knockUntil || 0) || V.some(q => !q || q.atk || !q.gp || q.gp.f !== 3)) return false;
  if (dist(P.x, P.y, p.x, p.y) > E.ini || Math.abs(bdAng(Math.atan2(p.y - P.y, p.x - P.x) - P.a)) > E.mira) return false;
  B.dsE = { f: 1, t0: now, t: now, a: P.a, d: 0, e: P.e.slice(), id: p.id, ja: {} }; for (const q of V) q.gp = { f: 1, t0: now, a: P.a, id: p.id, d: 0 }; return true; }
function dsJoga(m, p, a, now) {
  const E = DESERT.emp, d = MON.desesc, dano = Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * E.dano), mid = m.id, ux = Math.cos(a), uy = Math.sin(a);
  if (p.dev || (typeof buffOn === 'function' && buffOn(p, 'iron'))) { damagePlayer(p, dano, m, 0, 'torso'); return; }
  const ms = gpArremessa(p, ux, uy, E.voo, { rag: 1, h: E.alto, por: m.id }); if (ms == null) return; p.parry = null; p.drawT = null; p.casting = null; p.dsAng = Math.atan2(uy, ux); p.dsAngT = now; p.knockUntil = now + ms + E.queda; p.stunUntil = now + ms + E.queda; near(p.x, p.y, { t: 'shake', s: 5 });
  tell(p, '🛡️ Os dois escudos bateram em você ao mesmo tempo e o jogaram de costas!');
  setTimeout(() => { try { if (S.players[p.id] !== p || p.downed || p.gpMorto) return; damagePlayer(p, dano, S.monsters[mid] || null, 0, 'torso'); if (p.downed || p.gpMorto) return; near(p.x, p.y, { t: 'knock', k: 'p', id: p.id, ax: p.x - ux, ay: p.y - uy, ms: Math.max(300, p.knockUntil - now_()) }); sendStat(p); } catch (e) { } }, ms);
}
function dsEmpurra(m, B, d, now, dt) {
  const G0 = DESERT.emp, E = B.dsE, P = B.dsP; if (!E || !P || !P.e.includes(m.id)) { m.gp = null; return false; }
  const V = P.e.map(id => S.monsters[id]); if (V.some(q => !q || !(q.hp > 0) || now < (q.stunUntil || 0) || !q.gp || q.gp.f > 2)) { dsQuebra(B, now); return true; }
  m.wander = null; m.ac = 0; m.atk = null;
  if (E.t !== now) { E.t = now; const p = S.players[E.id], t = now - E.t0;   /* uma vez por passo */
    if (E.f === 1) { if (p && !p.downed && t < G0.prep - G0.trava) { const da = bdAng(Math.atan2(p.y - P.y, p.x - P.x) - P.a), g = DESERT.parede.gira * 0.8 * dt; P.a += Math.max(-g, Math.min(g, da)); } E.a = P.a;
      if (t >= G0.prep * 0.5 && !E.passo) { E.passo = 1; const x = P.x + Math.cos(P.a) * G0.passo, y = P.y + Math.sin(P.a) * G0.passo; if (canStand(x, y, 0, 0.3)) { P.x = x; P.y = y; } }
      if (t >= G0.prep) { E.f = 2; E.t0 = now; for (const q of V) { q.gp.f = 2; q.gp.t0 = now; } } }
    else { let falta = G0.vel * dt, fim = false; const ux = Math.cos(E.a), uy = Math.sin(E.a);
      while (falta > 1e-6 && !fim) { const s = Math.min(0.12, falta); falta -= s; const x = P.x + ux * s, y = P.y + uy * s; if (![0, 1].every(i => { const L = dsLugar({ x, y, a: E.a }, i); return canStand(L[0], L[1], 0, 0.22); })) { fim = true; break; }
        P.x = x; P.y = y; E.d += s;
        for (const id in S.players) { const q = S.players[id]; if (E.ja[id] || q.cav || q.riding || !gpAlvoOk(q, now)) continue; const dx = q.x - P.x, dy = q.y - P.y, fr = dx * ux + dy * uy, la = Math.abs(-dx * uy + dy * ux); if (fr < -0.3 || fr > G0.frente || la > G0.larg) continue; if (now < (q.dodgeUntil || 0)) { near(q.x, q.y, { t: 'whiff', id: q.id }); E.ja[id] = 1; continue; } E.ja[id] = 1; E.pegou = 1; dsJoga(m, q, E.a, now); }
        if (E.pegou && E.para == null) E.para = E.d + 0.25;   /* bateu em alguém: mais um palmo e param, com ele no chão à frente */
        if (E.d >= (E.para != null ? Math.min(E.para, G0.dist) : G0.dist)) fim = true; }
      if (fim) { B.dsE = null; B.dsEmp = now + dsRnd(G0.cd); for (const q of V) { q.gp = { f: 3, t0: now, a: P.a, id: E.id, d: 0 }; q.nextAtk = Math.max(q.nextAtk || 0, now + G0.recua); } } } }
  const i = P.e.indexOf(m.id), [x, y] = dsLugar(P, i); if (canStand(x, y, 0, 0.22)) { m.x += (x - m.x) * (E.f === 2 ? 1 : 0.5); m.y += (y - m.y) * (E.f === 2 ? 1 : 0.5); } if (m.gp) m.gp.a = P.a;
  return true;
}

/* ---------- lança cravada em quem está no chão ---------- */
function dsChao(p, now) { return !!(p && S.players[p.id] === p && !p.dev && !p.gpMorto && !p.carriedBy && !p.tied && !p.bound && !(p.fl || 0) && (p.z || 0) < 0.5 && !p.dragBy && (p.downed || now < (p.knockUntil || 0))); }
function dsAlvoChao(m, B, now) {
  const C = DESERT.crava, id = m.aggro || m.dsUlt, p = id && S.players[id]; if (!dsChao(p, now) || inSafe(p.x, p.y) || dist(m.x, m.y, p.x, p.y) > C.ve) return null;
  if (p.downed) { p.downed.dsT = p.downed.dsT || now; if (gpPoupa(p) || now - p.downed.dsT < C.espera) return null; for (const q of Object.values(S.monsters)) if (q.carryWant === p.id || q.leadP === p.id) return null; const o = m.aggro && m.aggro !== p.id ? S.players[m.aggro] : null; if (o && bdVale(o, now) && !o.downed) return null; }   /* se um deles quer prendê-lo, vai preso; brigando com outro, não */
  else if (now < (m.dsCd || 0) || p.knockUntil - now < C.prep * 0.7) return null;
  const v = p.dsCrv != null && S.monsters[p.dsCrv]; if (v && v !== m && v.hp > 0 && now < (p.dsCrvT || 0)) return null;
  return p;
}
function dsCrava(m, B, d, now, dt) {
  const C = DESERT.crava, g = m.gp, p = S.players[g.id]; m.wander = null; m.ac = 0; m.atk = null;
  if (g.f === 5) { if (now - g.t0 >= C.fica) { m.gp = null; m.nextAtk = Math.max(m.nextAtk || 0, now + 300); } return true; }
  if (!p || p.gpMorto || m.hp < g.hp0) { m.gp = null; m.dsCd = now + dsRnd(C.cd); m.nextAtk = Math.max(m.nextAtk || 0, now + 600); if (p && p.dsCrv === m.id) p.dsCrv = null; if (p && p.downed && p.downed.dsT) p.downed.dsT = now; return false; }   /* feriram o lanceiro: interrompe */
  if (dsChao(p, now)) p.dsCrvT = now + 1000;
  if (now - g.t0 < C.prep) return true;
  g.f = 5; g.t0 = now; m.dsCd = now + dsRnd(C.cd); p.dsCrv = null;
  const pegou = !p.gpMorto && (p.downed || now < (p.knockUntil || 0) + C.folga) && now >= (p.dodgeUntil || 0) && !p.carriedBy && dist(m.x, m.y, p.x, p.y) <= C.alcance; near(m.x, m.y, { t: 'shake', s: 3 });
  if (!pegou) { near(p.x, p.y, { t: 'whiff', id: p.id }); return true; }
  if (p.downed) { if (!gpPoupa(p)) gpMata(p, m, '🗡️ O desertor cravou a lança em você, no chão.'); return true; }
  damagePlayer(p, Math.round(rint(d.dmg[0], d.dmg[1]) * MON_DMG_K * C.dano), m, 0, 'torso', 'torso'); if (S.players[p.id] === p && !p.downed) tell(p, '🗡️ A lança desceu com o peso todo no seu peito!');
  return true;
}

/* ---------- o lanceiro lutando solto ---------- */
function dsLanceiro(m, B, d, p, now, dt) {
  const L = DESERT.lanca, dd = dist(m.x, m.y, p.x, p.y); if (dd > L.luta || !bdVale(p, now) || p.downed || inMist(p, m) || inSafe(p.x, p.y) || !sightClear(m.x, m.y, p.x, p.y)) { if (m.gp) m.gp = null; return false; }   /* longe: a perseguição de sempre */
  m.wander = null; m.ac = 0; m.lostAt = 0; m.path = null; const step = bdVel(m, d, now) * dt, a = Math.atan2(p.y - m.y, p.x - m.x);
  if (now >= (m.nextAtk || 0) && now >= (p.knockUntil || 0)) { if (dd <= L.perto && Math.random() < L.pVarre) { dsGolpe(m, p, now, L.varre, 'lvarre', L.varre.alc); return true; } if (dd <= L.alc) { dsGolpe(m, p, now, L.estoca, 'lestoca', L.alc + 0.1); return true; } }
  if (!m.gp || m.gp.f !== 6) m.gp = { f: 6, t0: now, a, id: p.id, d: 0 }; m.gp.a = a;
  if (dd > L.para + 0.15) { if (!moveToward(m, p.x, p.y, Math.min(step, dd - L.para))) dsAnda(m, p.x, p.y, Math.min(step, dd - L.para)); } else if (dd < L.para - 0.35) { const nx = m.x - Math.cos(a) * step * L.foge, ny = m.y - Math.sin(a) * step * L.foge; if (canStand(nx, ny, 0, 0.3)) { m.x = nx; m.y = ny; } }
  return true;
}
/* devolve true quando cuidou do desertor neste passo */
function dsPensa(m, players, now, dt) {
  if (!dsE(m.type) || !(m.hp > 0)) return false;
  const B = dsB(m), d = MON[m.type];
  if (!dsVago(m, now)) { if (m.gp) { if (m.gp.f <= 2 && B && B.dsE) dsQuebra(B, now); if (m.gp && m.gp.f === 4) m.dsCd = now + dsRnd(DESERT.crava.cd); m.gp = null; } return false; }   /* chute, magia, fogo, agarrão: o que estava fazendo morre */
  if (m.atk) return false;
  if (B) { if (now >= (B.dsProx || 0)) { B.dsProx = now + DESERT.tique; if (B.dsP) bdTique(B, players, now); dsTique(B, players, now); if (!dsVago(m, now)) return false; }   /* em formação ninguém chega à rotina do bando: o tique dela roda daqui */
    if (B.dsP) { const q = S.players[B.dsP.id]; if (q) dsEmpComeca(B, B.dsP, q, now); } }
  if (m.gp && m.gp.f <= 2) return dsEmpurra(m, B || {}, d, now, dt);
  if (m.gp && (m.gp.f === 4 || m.gp.f === 5)) { if (dsCrava(m, B, d, now, dt)) return true; }
  if (m.aggro && S.players[m.aggro]) { if (!(m.dsUlt && S.players[m.dsUlt] && S.players[m.dsUlt].downed && S.players[m.aggro].downed)) m.dsUlt = m.aggro; }
  if (m.type === 'deserter') { const q = dsAlvoChao(m, B, now);
    if (q) { m.wander = null; m.ac = 0; const C = DESERT.crava; if (q.dsCrv !== m.id || m.dsRum == null) m.dsRum = now - (q.dsAngT || 0) < 6000 ? q.dsAng : Math.atan2(q.y - m.y, q.x - m.x); q.dsCrv = m.id; q.dsCrvT = now + 800; const a = m.dsRum; let tx = q.x + Math.cos(a) * C.passa, ty = q.y + Math.sin(a) * C.passa; if (!clearLine(q.x, q.y, tx, ty)) { tx = q.x; ty = q.y; } const dd = dist(m.x, m.y, tx, ty);
      if (dd > C.chega) { if (m.gp) m.gp = null; const s = Math.min(dd - C.chega + 0.02, bdVel(m, d, now) * dt * C.corre); if (!clearLine(m.x, m.y, tx, ty)) chase(m, tx, ty, s, now); else dsAnda(m, tx, ty, s); return true; }
      m.gp = { f: 4, t0: now, a, id: q.id, hp0: m.hp, d: 0 }; m.path = null; return true; } }
  const p = m.aggro && S.players[m.aggro];
  if (!p || p.downed) { if (m.gp) m.gp = null; dsSepara(m, B, d.speed * dt); return false; }
  const P = B && B.dsP; if (P && P.id === p.id && (P.e.includes(m.id) || P.l.includes(m.id))) return dsParede(m, B, P, p, d, now, dt);
  dsSepara(m, B, d.speed * dt);
  if (m.type === 'deserter') return dsLanceiro(m, B, d, p, now, dt);
  if (m.gp) m.gp = null; return false;   /* o de escudo sozinho luta como homem comum, com o escudo de sempre (40%) */
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined')
  Nae.gancho('monsterThink', 'desertores.pensa', function (next, m, players, now, dt) {
    let feito = false; try { feito = dsPensa(m, players, now, dt); } catch (e) { m.gp = null; const B = dsB(m); if (B) { B.dsP = null; B.dsE = null; } console.warn('desertores', e); }
    if (feito) return; return next(m, players, now, dt); }, 46210);

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') for (const t of DESERT.tipos) GOLPE[t] = { k: 'desert' };   /* só para as fases irem na linha de estado; quem pensa é dsPensa */
if (typeof GP_POSE_T !== 'undefined') { GP_POSE_T.desesc = { 1: ['ds_bate', 1000, 12, 0], 2: ['ds_avanca', 380, 8, 1], 3: ['ds_parede', 1400, 12, 1] }; GP_POSE_T.deserter = { 3: ['ds_porcima', 1400, 12, 1], 4: ['ds_ergue', 900, 12, 0], 5: ['ds_crava', 400, 12, 0], 6: ['ds_guarda', 1400, 12, 1] }; }
if (typeof MON_LOOK !== 'undefined' && typeof tone === 'function') {
  /* restos do mesmo uniforme (mostarda e carvão, o brasão da torre raspado), cota de malha e barba; o de escudo de chapéu de ferro e capa, o lanceiro de elmo cônico com nasal e a manta enrolada nas costas */
  MON_LOOK.desesc = () => ({ skin: tone('#b98d6c'), hair: tone('#3a2618'), beard: tone('#4a3020'), armor: 'plate', pattern: 'scales', body: tone('#6e7076'), body2: tone('#3a2818'), accent: tone('#37302b'), legs: tone('#4a4440'), boots: tone('#2a1c12'), trim: tone('#6a5c3c'), head: 'none', bald: 1, weapon: 'rustsword', cape: 1, capeTone: tone('#4a4236') });
  MON_LOOK.deserter = () => ({ skin: tone('#c29a78'), hair: tone('#6a5238'), beard: tone('#7a5e3e'), armor: 'plate', pattern: 'scales', body: tone('#74767c'), body2: tone('#3a2818'), accent: tone('#37302b'), legs: tone('#4c443a'), boots: tone('#2a1c12'), trim: tone('#6a5c3c'), head: 'none', bald: 1, weapon: null });
}
/* pano ou tábua pintada nas duas cores do uniforme, com o brasão (uma torre) raspado, sujeira e rasgos */
function dsTela(esc) { return DESERT['_t' + esc] || (DESERT['_t' + esc] = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d'); let s = 77 + esc * 31; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.fillStyle = '#a8842f'; x.fillRect(0, 0, 128, 384); x.fillStyle = '#38312c'; x.fillRect(128, 0, 128, 384); if (esc) { x.fillStyle = '#38312c'; x.fillRect(0, 192, 128, 192); x.fillStyle = '#a8842f'; x.fillRect(128, 192, 128, 192); }   /* escudo esquartelado; tabardo partido ao meio */
    const cy = esc ? 170 : 120, k = esc ? 1.15 : 0.8; x.save(); x.translate(128, cy); x.scale(k, k); x.fillStyle = 'rgba(222,212,186,0.6)'; x.beginPath(); x.moveTo(-34, 60); x.lineTo(-26, -34); x.lineTo(-38, -34); x.lineTo(-38, -62); x.lineTo(-22, -62); x.lineTo(-22, -50); x.lineTo(-8, -50); x.lineTo(-8, -62); x.lineTo(8, -62); x.lineTo(8, -50); x.lineTo(22, -50); x.lineTo(22, -62); x.lineTo(38, -62); x.lineTo(38, -34); x.lineTo(26, -34); x.lineTo(34, 60); x.closePath(); x.fill(); x.restore();   /* o fantasma da torre */
    x.lineCap = 'round'; for (let i = 0; i < (esc ? 70 : 38); i++) { const a = -0.7 + (R() - 0.5) * 0.7, l = 26 + R() * 62, px = 128 + (R() - 0.5) * 84, py = cy + (R() - 0.5) * 128; x.strokeStyle = esc ? ['rgba(150,112,70,0.9)', 'rgba(120,86,52,0.9)', 'rgba(180,142,94,0.8)'][i % 3] : ['rgba(96,80,58,0.75)', 'rgba(60,50,42,0.7)', 'rgba(130,108,74,0.6)'][i % 3]; x.lineWidth = 3 + R() * 6; x.beginPath(); x.moveTo(px - Math.cos(a) * l / 2, py - Math.sin(a) * l / 2); x.lineTo(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2); x.stroke(); }   /* raspado a faca */
    for (let i = 0; i < 46; i++) { const px = R() * 256, py = R() * 384, r = 8 + R() * 34, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(40,28,16,' + (0.12 + R() * 0.22) + ')'); g.addColorStop(1, 'rgba(40,28,16,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    { const g = x.createLinearGradient(0, 230, 0, 384); g.addColorStop(0, 'rgba(58,42,26,0)'); g.addColorStop(1, 'rgba(58,42,26,0.75)'); x.fillStyle = g; x.fillRect(0, 230, 256, 154); }   /* barro na barra */
    if (esc) { for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(24,16,10,0.8)'; x.lineWidth = 2 + R() * 2; const px = 20 + R() * 216, py = 20 + R() * 330, a = R() * 3, l = 10 + R() * 34; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } for (const v of [52, 104, 154, 206]) { x.fillStyle = 'rgba(20,12,8,0.35)'; x.fillRect(v, 0, 2, 384); } }   /* talhos e juntas das tábuas */
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })()); }
function dsEnfeita(type, R, S) {
  const H = R.head, ch = R.chest, sp = R.spine, aco = mat('#8d929a', 'metal', { roughness: 0.42 }), acoE = mat('#4c4f55', 'darkmetal'), ferr = mat('#6e4c34', 'darkmetal'), malha = mat('#5b5e65', 'darkmetal', { roughness: 0.62 }), couro = mat('#5a3e26', 'leather'), couroE = mat('#2e2014', 'leather'), mad = mat('#7a5a36', 'wood'), madE = mat('#4e3820', 'wood');
  const barba = mat(type === 'desesc' ? '#4a3020' : '#7a5e3e', 'hair'), pano = new THREE.MeshStandardMaterial({ map: dsTela(0), roughness: 0.95, metalness: 0, side: THREE.DoubleSide }), most = mat('#94742c', 'cloth', { side: THREE.DoubleSide }), carv = mat('#342e2a', 'cloth', { side: THREE.DoubleSide });
  const add = (p, o, sx, sy, sz, rx, ry, rz) => { if (sx != null) o.scale.set(sx, sy, sz); if (rx != null) o.rotation.set(rx, ry || 0, rz || 0); p.add(o); return o; }, cil = (n, r1, r2, h, a0, al) => geo('ds' + n + S, () => new THREE.CylinderGeometry(r1 * S, r2 * S, h * S, 20, 1, true, a0, al));
  /* tabardo rasgado por cima da malha: frente e costas até o joelho, com a barra em tiras */
  { const f = new THREE.Mesh(cil('tabf', 0.176, 0.186, 0.5, -1.05, 2.1), pano); add(ch, f, 1.2, 1, 0.84); f.position.y = -0.03 * S; const b = new THREE.Mesh(cil('tabb', 0.176, 0.186, 0.5, Math.PI - 1.05, 2.1), mat('#6a5428', 'cloth', { side: THREE.DoubleSide })); add(ch, b, 1.2, 1, 0.84); b.position.y = -0.03 * S;
    for (const [z, n] of [[1, 6], [-1, 6]]) for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / (n / 2), h = (0.3 + ((i * 7 + (z > 0 ? 2 : 0)) % 5) * 0.045) * S, t = mesh(boxG(0.062 * S, h, 0.01 * S), u < 0 ? most : carv, u * 0.17 * S, -0.09 * S - h / 2, z * (0.158 - u * u * 0.03) * S); t.rotation.x = -z * 0.13; t.rotation.z = u * 0.12; sp.add(t); } }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, h = 0.17 * S, t = mesh(boxG(0.125 * S, h, 0.02 * S), malha, Math.sin(a) * 0.165 * S, -0.16 * S, Math.cos(a) * 0.125 * S); t.rotation.y = a; sp.add(t); }   /* a saia da cota de malha */
  { const cn = mesh(cylG(0.19 * S, 0.19 * S, 0.055 * S), couroE, 0, -0.055 * S, 0); add(sp, cn, 1.08, 1, 0.84); sp.add(mesh(boxG(0.055 * S, 0.06 * S, 0.02 * S), ferr, 0.02 * S, -0.055 * S, 0.165 * S)); const bl = mesh(boxG(0.09 * S, 0.1 * S, 0.06 * S), couro, -0.17 * S, -0.13 * S, 0.06 * S); bl.rotation.y = -0.6; sp.add(bl); }
  for (const K of [R.A, R.B]) { const m = mesh(sphG(0.088 * S), malha, 0, -0.01 * S, 0); add(K.sh, m, 1.05, 0.95, 1.05); add(K.sh, mesh(cylG(0.066 * S, 0.074 * S, 0.17 * S, 12), malha, 0, -0.13 * S, 0)); K.el.add(mesh(cylG(0.058 * S, 0.05 * S, 0.15 * S, 10), couro, 0, -0.14 * S, 0)); const r = mesh(torG(0.057 * S, 0.008 * S), couroE, 0, -0.08 * S, 0); r.rotation.x = Math.PI / 2; K.el.add(r); K.hand.add(mesh(sphG(0.05 * S), couroE, 0, -0.005 * S, 0)); }
  for (const L of [R.LA, R.LB]) { add(L.kn, mesh(sphG(0.07 * S), ferr, 0, 0, 0.035 * S), 1, 1.1, 0.7); for (let k = 0; k < 3; k++) { const t = mesh(torG(0.071 * S, 0.009 * S), couroE, 0, (-0.13 - k * 0.055) * S, 0); t.rotation.set(Math.PI / 2 + (k % 2 ? 0.2 : -0.2), 0, 0); L.kn.add(t); } }
  /* coifa de malha emoldurando o rosto, e a barba cheia por cima */
  { const c = new THREE.Mesh(geo('dscoif' + S, () => new THREE.SphereGeometry(0.121 * S, 20, 14, Math.PI * 0.5 + 0.78, Math.PI * 2 - 1.56)), malha); c.position.set(0, 0.0, -0.006 * S); H.add(c); const g = new THREE.Mesh(cil('gorj', 0.1, 0.2, 0.17, 0, Math.PI * 2), mat('#5b5e65', 'darkmetal', { roughness: 0.62, side: THREE.DoubleSide })); g.position.set(0, 0.245 * S, 0); g.scale.set(1.1, 1, 0.86); ch.add(g); }
  for (const [x, y, z, r, sy] of [[0, -0.105, 0.075, 0.05, 1.35], [-0.045, -0.075, 0.068, 0.04, 1.1], [0.045, -0.075, 0.068, 0.04, 1.1], [0, -0.165, 0.07, 0.034, 1.4], [-0.024, -0.14, 0.078, 0.032, 1.3], [0.026, -0.145, 0.076, 0.032, 1.3], [-0.074, -0.035, 0.05, 0.028, 1.4], [0.074, -0.035, 0.05, 0.028, 1.4]]) add(H, mesh(sphG(r * S), barba, x * S, y * S, z * S), 1, sy, 0.8);
  for (const s of [-1, 1]) add(H, mesh(capG(0.013 * S, 0.045 * S), barba, s * 0.026 * S, -0.036 * S, 0.104 * S), null, null, null, 0, 0, Math.PI / 2 + s * 0.45);   /* bigode */
  if (type === 'desesc') {
    /* chapéu de ferro de aba larga, amassado */
    const g = new THREE.Group(); g.position.set(0, 0.052 * S, -0.018 * S); g.rotation.set(-0.27, 0, 0.07); H.add(g);
    g.add(new THREE.Mesh(geo('dschap' + S, () => lathe([[0.215 * S, -0.03 * S], [0.2 * S, -0.012 * S], [0.13 * S, 0.012 * S], [0.124 * S, 0.05 * S], [0.1 * S, 0.095 * S], [0.05 * S, 0.122 * S], [0.001, 0.128 * S]], 26)), mat('#8d929a', 'metal', { roughness: 0.42, side: THREE.DoubleSide }))); { const t = mesh(torG(0.213 * S, 0.007 * S), acoE, 0, -0.029 * S, 0); t.rotation.x = Math.PI / 2; g.add(t); const t2 = mesh(torG(0.127 * S, 0.009 * S), ferr, 0, 0.016 * S, 0); t2.rotation.x = Math.PI / 2; g.add(t2); }
    add(g, mesh(sphG(0.036 * S), acoE, 0.075 * S, 0.075 * S, 0.055 * S), 1, 0.8, 0.45, 0.5, 0.9, 0); add(g, mesh(boxG(0.09 * S, 0.006 * S, 0.012 * S), ferr, -0.05 * S, 0.092 * S, 0.06 * S), null, null, null, 0.6, 0.4, 0.4);   /* o amassado e um talho com ferrugem */
    for (let i = 0; i < 8; i++) g.add(mesh(sphG(0.008 * S), acoE, Math.cos(i * 0.785) * 0.129 * S, 0.018 * S, Math.sin(i * 0.785) * 0.129 * S)); 
    /* o pavês: do ombro ao joelho, curvo, de tábuas, com espinha e aro de ferro */
    const P = new THREE.Group(), RP = 0.46, AR = 1.42, HP = 1.04; const fr = new THREE.Mesh(cil('pvf', RP, RP * 0.94, HP, -AR / 2, AR), new THREE.MeshStandardMaterial({ map: dsTela(1), roughness: 0.85, metalness: 0.02 })), tr = new THREE.Mesh(cil('pvt', RP - 0.024, RP * 0.94 - 0.024, HP - 0.01, -AR / 2, AR), mat('#5e4428', 'wood', { side: THREE.BackSide })); fr.position.z = tr.position.z = -RP * S; P.add(fr); P.add(tr);
    for (const y of [-1, 1]) { const r0 = y > 0 ? RP : RP * 0.94, t = new THREE.Mesh(geo('pva' + y + S, () => new THREE.TorusGeometry((r0 - 0.01) * S, 0.018 * S, 6, 18, AR)), acoE); t.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - AR / 2 + Math.PI); t.rotation.set(Math.PI / 2, 0, Math.PI / 2 - AR / 2); t.position.set(0, y * HP / 2 * S, -RP * S); P.add(t); }
    for (const s of [-1, 1]) { const x = Math.sin(AR / 2) * RP * 0.97, z = Math.cos(AR / 2) * RP * 0.97 - RP, t = mesh(cylG(0.018 * S, 0.018 * S, HP * S, 7), acoE, s * x * S, 0, z * S); t.rotation.x = 0.027; P.add(t); }
    add(P, mesh(capG(0.034 * S, 0.9 * S), acoE, 0, 0.0, -0.006 * S), 1, 1, 0.6, 0.026, 0, 0); add(P, mesh(sphG(0.085 * S), aco, 0, 0.04 * S, 0.004 * S), 1, 1.05, 0.62); { const t = mesh(torG(0.085 * S, 0.012 * S), acoE, 0, 0.04 * S, 0.0); P.add(t); }   /* espinha e umbo */
    for (const y of [-0.42, -0.2, 0.26, 0.44]) for (const s of [-1, 1]) { const a = s * 0.56; P.add(mesh(sphG(0.012 * S), aco, Math.sin(a) * RP * S, y * S, (Math.cos(a) * RP - RP + 0.002) * S)); }
    for (const [x, y, a] of [[0.13, 0.3, 0.25], [-0.17, -0.16, -0.2]]) { const g2 = new THREE.Group(); g2.position.set(x * S, y * S, (Math.sqrt(RP * RP - x * x) - RP) * S); g2.rotation.set(-0.25, a, 0); const h = mesh(cylG(0.006 * S, 0.006 * S, 0.17 * S, 5), mad, 0, 0, 0.08 * S); h.rotation.x = Math.PI / 2; g2.add(h); P.add(g2); }   /* hastes de flechas quebradas */
    const alca = mesh(boxG(0.03 * S, 0.18 * S, 0.03 * S), couroE, 0, 0.04 * S, -0.05 * S); P.add(alca); ch.add(P); R.dsE = P;
    const O = R.weapon && R.weapon.obj; if (O) { while (O.children.length) O.remove(O.children[0]); for (const q of [mesh(cylG(0.016 * S, 0.018 * S, 0.13 * S, 8), couroE, 0, 0.05 * S, 0), mesh(sphG(0.028 * S), ferr, 0, 0.125 * S, 0), mesh(boxG(0.17 * S, 0.028 * S, 0.036 * S), ferr, 0, -0.025 * S, 0), mesh(boxG(0.058 * S, 0.5 * S, 0.012 * S), aco, 0, -0.285 * S, 0), mesh(boxG(0.012 * S, 0.44 * S, 0.016 * S), acoE, 0, -0.25 * S, 0)]) O.add(q); const t = mesh(coneG(0.041 * S, 0.12 * S, 4), aco, 0, -0.59 * S, 0); t.rotation.x = Math.PI; t.scale.set(1, 1, 0.22); O.add(t); }   /* espada curta de soldado */
  } else {
    /* elmo cônico com nasal, torto e amassado */
    const g = new THREE.Group(); g.position.set(0, 0.03 * S, -0.004 * S); g.rotation.set(-0.08, 0.1, -0.05); H.add(g);
    g.add(new THREE.Mesh(geo('dselmo' + S, () => lathe([[0.129 * S, -0.012 * S], [0.128 * S, 0.02 * S], [0.112 * S, 0.075 * S], [0.076 * S, 0.135 * S], [0.032 * S, 0.182 * S], [0.001, 0.2 * S]], 24)), mat('#7c8189', 'metal', { roughness: 0.45, side: THREE.DoubleSide }))); { const t = mesh(torG(0.129 * S, 0.012 * S), ferr, 0, -0.008 * S, 0); t.rotation.x = Math.PI / 2; g.add(t); }
    add(g, mesh(boxG(0.03 * S, 0.12 * S, 0.014 * S), acoE, 0, -0.05 * S, 0.129 * S)); for (const a of [0, Math.PI / 2]) { const t = new THREE.Mesh(geo('dscinta' + S, () => new THREE.TorusGeometry(0.133 * S, 0.008 * S, 6, 20, Math.PI)), acoE); t.scale.set(0.95, 1.42, 1); t.rotation.y = a; t.position.y = -0.008 * S; if (!a) t.scale.y = 1.4; g.add(t); }
    add(g, mesh(sphG(0.034 * S), acoE, -0.078 * S, 0.07 * S, 0.045 * S), 0.45, 1, 1, 0, -0.5, 0.5);
    const pl = new THREE.Group(); pl.position.set(0, 0.19 * S, 0); for (let i = 0; i < 9; i++) { const c = mesh(capG(0.013 * S, (0.13 + (i % 3) * 0.03) * S), mat(i % 2 ? '#8e2a20' : '#6e1e18', 'hair'), (i % 3 - 1) * 0.013 * S, 0.0 - i * 0.012 * S, -0.03 * S - i * 0.017 * S); c.rotation.x = -0.9 - i * 0.13; pl.add(c); } pl.visible = false; g.add(pl); R.dsPl = pl;   /* o penacho gasto: só no líder */
    /* manta enrolada nas costas, com a correia atravessada no peito */
    const mt = mesh(capG(0.075 * S, 0.34 * S), mat('#6b6250', 'cloth'), 0, 0.1 * S, -0.205 * S); mt.rotation.z = Math.PI / 2 - 0.22; ch.add(mt); for (const s of [-1, 1]) { const t = mesh(torG(0.077 * S, 0.01 * S), couroE, s * 0.12 * S, (0.1 - s * 0.027) * S, -0.205 * S); t.rotation.y = Math.PI / 2; ch.add(t); } const cr = mesh(boxG(0.04 * S, 0.5 * S, 0.012 * S), couroE, 0, 0.04 * S, 0.158 * S); cr.rotation.z = -0.65; ch.add(cr);
    const fc = mesh(boxG(0.035 * S, 0.26 * S, 0.03 * S), couroE, 0.18 * S, -0.17 * S, 0.02 * S); fc.rotation.z = 0.15; sp.add(fc); sp.add(mesh(cylG(0.013 * S, 0.015 * S, 0.1 * S, 6), madE, 0.165 * S, 0.0, 0.02 * S));   /* o facão no cinto */
    /* a lança: 2,5 m, de pé no eixo Y, com a base (o conto) em y = 0 */
    const faz = () => { const L = new THREE.Group(); L.add(mesh(cylG(0.016 * S, 0.02 * S, 2.16 * S, 8), mad, 0, 1.08 * S, 0)); const c0 = mesh(coneG(0.022 * S, 0.1 * S, 7), acoE, 0, 0.03 * S, 0); c0.rotation.x = Math.PI; L.add(c0); L.add(mesh(cylG(0.02 * S, 0.026 * S, 0.12 * S, 8), acoE, 0, 2.17 * S, 0)); const l1 = mesh(coneG(0.055 * S, 0.27 * S, 4), aco, 0, 2.41 * S, 0); l1.scale.set(1, 1, 0.3); L.add(l1); const l2 = mesh(coneG(0.055 * S, 0.09 * S, 4), aco, 0, 2.235 * S, 0); l2.rotation.x = Math.PI; l2.scale.set(1, 1, 0.3); L.add(l2); for (const y of [0.72, 1.3]) L.add(mesh(cylG(0.023 * S, 0.023 * S, 0.17 * S, 8), couroE, 0, y * S, 0)); for (let k = 0; k < 3; k++) L.add(mesh(cylG(0.024 * S, 0.024 * S, 0.018 * S, 8), mat('#a89468', 'cloth'), 0, (2.02 + k * 0.026) * S, 0)); return L; };
    const L = faz(); ch.add(L); R.dsL = L; const L2 = faz(); L2.position.y = 1.0 * S; L2.rotation.x = Math.PI; L2.visible = false; R.A.hand.add(L2); R.dsL2 = L2;
    const fl = new THREE.Group(); fl.position.y = 1.96 * S; for (let i = 0; i < 4; i++) { const q = mesh(boxG(0.1 * S, (0.17 - i * 0.03) * S, 0.006 * S), i % 2 ? carv : most, (0.06 + i * 0.09) * S, -0.02 * S - i * 0.03 * S, Math.sin(i * 1.4) * 0.02 * S); q.rotation.set(0, i % 2 ? 0.35 : -0.3, -0.25); fl.add(q); } fl.visible = false; L.add(fl); R.dsFl = fl;   /* a flâmula rasgada: só na lança do líder */
  }
  R.ds = 1;
}
/* ---- mãos nos cabos: braço de dois ossos até um ponto (espaço do mundo, com o corpo sem giro) ---- */
function dsMao(K, alvo, polo) { const s = K.sh.getWorldPosition(new THREE.Vector3()), l1 = K.el.position.length(), l2 = K.hand.position.length(), v = alvo.clone().sub(s), d = Math.max(0.06, Math.min(l1 + l2 - 0.004, v.length())); v.normalize();
  const ca = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), p = polo.clone().addScaledVector(v, -polo.dot(v)); if (p.lengthSq() < 1e-4) p.set(0, -1, 0); p.normalize(); const e = v.clone().multiplyScalar(ca).addScaledVector(p, Math.sqrt(1 - ca * ca));
  aimJoint(K.sh, K.el.position, e); const el = K.el.getWorldPosition(new THREE.Vector3()); aimJoint(K.el, K.hand.position, alvo.clone().sub(el)); }
function dsPoe(o, pos, q) { const P = o.parent; P.updateMatrixWorld(true); o.position.copy(P.worldToLocal(pos.clone())); const pq = P.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.copy(pq.invert().multiply(q)); o.updateMatrixWorld(true); }
/* lança: g = mão de trás (direita), d = direção da ponta, b = do conto até a mão de trás, h = distância até a mão da frente (0 = uma mão só) */
function dsLanca(R, g, d, b, h, S) { const D = new THREE.Vector3(...d).normalize(), P = new THREE.Vector3(...g).multiplyScalar(S), o = P.clone().addScaledVector(D, -b * S); dsPoe(R.dsL, o, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D));
  dsMao(R.A, P, new THREE.Vector3(-0.8, -0.5, -0.6)); if (h) dsMao(R.B, P.clone().addScaledVector(D, h * S), new THREE.Vector3(0.7, -0.8, -0.2)); }
function dsEscudo(R, c, rx, ry, rz, S) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz || 0, 'YXZ')), P = new THREE.Vector3(...c).multiplyScalar(S); dsPoe(R.dsE, P, q); dsMao(R.B, P.clone().add(new THREE.Vector3(0, 0.04, -0.075).multiplyScalar(S).applyQuaternion(q)), new THREE.Vector3(0.8, -0.7, -0.3)); }
const dsMix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
/* quadros-chave: [[t, {campos}], ...]; devolve os campos no instante t (0–1) */
function dsChave(K, t) { let a = K[0], b = K[K.length - 1]; for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t <= K[i + 1][0]) { a = K[i]; b = K[i + 1]; break; } let k = (t - a[0]) / ((b[0] - a[0]) || 1); k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); const o = {}; for (const n in a[1]) o[n] = b[1][n] != null ? dsMix(a[1][n], b[1][n], k) : a[1][n]; return o; }
const DS_LAN = {   /* poses do lanceiro. tl inclina, tw torce, ht cabeça, lA/lB pernas direita/esquerda [coxa, joelho] */
  parado: [[0, { g: [-0.34, 1.08, 0.13], d: [-0.03, 1, 0.02], b: 1.04, h: 0, tl: 0.02, tw: 0, ht: 0.05, lA: [0.04, -0.06], lB: [-0.02, -0.05] }]],
  anda: [[0, { g: [-0.2, 1.2, 0.27], d: [-0.12, 0.66, -0.74], b: 0.8, h: 0, tl: 0.1, tw: 0, ht: 0.05 }]],
  ds_guarda: [[0, { g: [-0.27, 1.0, -0.1], d: [0.17, 0.1, 0.98], b: 0.62, h: 0.62, tl: 0.16, tw: -0.45, ht: 0.05, lA: [-0.42, -0.3], lB: [0.5, -0.5] }], [0.5, { g: [-0.27, 0.985, -0.08], d: [0.17, 0.12, 0.98], b: 0.62, h: 0.62, tl: 0.19, tw: -0.45, ht: 0.05, lA: [-0.44, -0.34], lB: [0.5, -0.56] }], [1, { g: [-0.27, 1.0, -0.1], d: [0.17, 0.1, 0.98], b: 0.62, h: 0.62, tl: 0.16, tw: -0.45, ht: 0.05, lA: [-0.42, -0.3], lB: [0.5, -0.5] }]],
  ds_porcima: [[0, { g: [-0.25, 1.77, -0.2], d: [0.13, -0.1, 0.99], b: 0.75, h: 0.52, tl: 0.05, tw: -0.4, ht: 0.12, lA: [-0.3, -0.12], lB: [0.32, -0.2] }], [0.5, { g: [-0.25, 1.8, -0.16], d: [0.13, -0.12, 0.99], b: 0.75, h: 0.52, tl: 0.08, tw: -0.4, ht: 0.12, lA: [-0.3, -0.14], lB: [0.32, -0.24] }], [1, { g: [-0.25, 1.77, -0.2], d: [0.13, -0.1, 0.99], b: 0.75, h: 0.52, tl: 0.05, tw: -0.4, ht: 0.12, lA: [-0.3, -0.12], lB: [0.32, -0.2] }]],
  atk_lcima: [[0, { g: [-0.25, 1.77, -0.2], d: [0.13, -0.1, 0.99], b: 0.75, h: 0.52, tl: 0.05, tw: -0.4, ht: 0.12, lA: [-0.3, -0.12], lB: [0.32, -0.2] }], [0.34, { g: [-0.32, 1.84, -0.42], d: [0.15, -0.06, 0.99], b: 0.75, h: 0.52, tl: -0.14, tw: -0.75, ht: 0.15, lA: [-0.2, -0.4], lB: [0.4, -0.2] }], [0.47, { g: [-0.12, 1.72, 0.3], d: [0.05, -0.24, 0.97], b: 0.55, h: 0.42, tl: 0.42, tw: 0.2, ht: 0.0, lA: [-0.6, -0.1], lB: [0.7, -0.75] }], [0.65, { g: [-0.12, 1.72, 0.28], d: [0.05, -0.24, 0.97], b: 0.55, h: 0.42, tl: 0.4, tw: 0.2, ht: 0.0, lA: [-0.6, -0.1], lB: [0.7, -0.75] }], [1, { g: [-0.25, 1.77, -0.2], d: [0.13, -0.1, 0.99], b: 0.75, h: 0.52, tl: 0.05, tw: -0.4, ht: 0.12, lA: [-0.3, -0.12], lB: [0.32, -0.2] }]],
  atk_lestoca: [[0, { g: [-0.27, 1.0, -0.1], d: [0.17, 0.1, 0.98], b: 0.62, h: 0.62, tl: 0.16, tw: -0.45, ht: 0.05, lA: [-0.42, -0.3], lB: [0.5, -0.5] }], [0.33, { g: [-0.3, 1.02, -0.42], d: [0.2, 0.08, 0.98], b: 0.62, h: 0.62, tl: -0.12, tw: -0.8, ht: 0.12, lA: [-0.2, -0.65], lB: [0.5, -0.25] }], [0.46, { g: [-0.1, 1.12, 0.36], d: [0.04, 0.0, 1], b: 0.45, h: 0.42, tl: 0.42, tw: 0.25, ht: -0.1, lA: [-0.72, -0.08], lB: [0.85, -0.85] }], [0.64, { g: [-0.1, 1.12, 0.34], d: [0.04, 0.0, 1], b: 0.45, h: 0.42, tl: 0.4, tw: 0.25, ht: -0.1, lA: [-0.72, -0.08], lB: [0.85, -0.85] }], [1, { g: [-0.27, 1.0, -0.1], d: [0.17, 0.1, 0.98], b: 0.62, h: 0.62, tl: 0.16, tw: -0.45, ht: 0.05, lA: [-0.42, -0.3], lB: [0.5, -0.5] }]],
  atk_lvarre: [[0, { g: [-0.2, 1.05, 0.12], d: [-0.35, 0.05, 0.93], b: 0.7, h: 0.5, tl: 0.15, tw: -0.3, ht: 0, lA: [-0.3, -0.3], lB: [0.4, -0.4] }], [0.36, { g: [0.0, 1.12, 0.12], d: [-0.97, 0.05, -0.1], b: 0.9, h: 0.42, tl: 0.1, tw: -0.9, ht: 0.1, lA: [-0.2, -0.5], lB: [0.4, -0.5] }], [0.5, { g: [-0.05, 0.92, 0.28], d: [0.1, -0.36, 0.93], b: 0.8, h: 0.45, tl: 0.42, tw: 0.1, ht: 0, lA: [-0.35, -0.6], lB: [0.5, -0.75] }], [0.64, { g: [0.0, 0.95, 0.25], d: [0.9, -0.3, 0.3], b: 0.8, h: 0.4, tl: 0.3, tw: 0.7, ht: 0, lA: [-0.35, -0.5], lB: [0.5, -0.6] }], [1, { g: [-0.27, 1.0, -0.1], d: [0.17, 0.1, 0.98], b: 0.62, h: 0.62, tl: 0.16, tw: -0.45, ht: 0.05, lA: [-0.42, -0.3], lB: [0.5, -0.5] }]],
  ds_ergue: [[0, { g: [-0.2, 1.25, 0.15], d: [0.1, -0.2, 0.97], b: 0.9, h: 0.5, tl: 0.1, tw: -0.2, ht: 0.2, lA: [-0.2, -0.2], lB: [0.3, -0.3] }], [0.42, { g: [-0.04, 2.0, 0.08], d: [0.02, -0.9, 0.44], b: 0.95, h: 0.42, tl: -0.16, tw: 0, ht: 0.55, lA: [-0.35, -0.1], lB: [0.35, -0.15] }], [1, { g: [-0.04, 2.06, 0.02], d: [0.02, -0.9, 0.44], b: 0.95, h: 0.42, tl: -0.24, tw: 0, ht: 0.62, lA: [-0.4, -0.08], lB: [0.38, -0.14] }]],
  ds_crava: [[0, { g: [-0.03, 1.75, 0.2], d: [0.02, -0.9, 0.44], b: 0.95, h: 0.42, tl: 0.15, tw: 0, ht: 0.5, lA: [-0.35, -0.3], lB: [0.5, -0.4] }], [0.25, { g: [-0.02, 1.28, 0.42], d: [0.02, -0.9, 0.44], b: 0.95, h: 0.36, tl: 0.55, tw: 0, ht: 0.35, lA: [-0.35, -0.75], lB: [0.8, -1.0] }], [1, { g: [-0.02, 1.24, 0.42], d: [0.02, -0.9, 0.44], b: 0.95, h: 0.36, tl: 0.6, tw: 0, ht: 0.35, lA: [-0.35, -0.8], lB: [0.85, -1.05] }]],
  atk_uivo: [[0, { g: [-0.34, 1.1, 0.13], d: [-0.03, 1, 0.02], b: 1.04, h: 0, tl: 0.05, tw: 0, ht: 0, lA: [0.1, -0.1], lB: [-0.1, -0.1] }], [0.4, { g: [-0.34, 1.86, 0.1], d: [-0.1, 0.99, 0.05], b: 1.04, h: 0, tl: -0.2, tw: 0.1, ht: -0.35, lA: [0.25, -0.2], lB: [-0.25, -0.1] }], [0.85, { g: [-0.34, 1.84, 0.1], d: [-0.1, 0.99, 0.05], b: 1.04, h: 0, tl: -0.18, tw: 0.1, ht: -0.35, lA: [0.25, -0.2], lB: [-0.25, -0.1] }], [1, { g: [-0.34, 1.1, 0.13], d: [-0.03, 1, 0.02], b: 1.04, h: 0, tl: 0.05, tw: 0, ht: 0, lA: [0.1, -0.1], lB: [-0.1, -0.1] }]],
  parry: [[0, { g: [-0.42, 1.2, 0.36], d: [0.93, 0.34, 0.1], b: 0.75, h: 0.7, tl: -0.08, tw: 0, ht: 0.1, lA: [-0.35, -0.3], lB: [0.35, -0.4] }]],
};
const DS_ESC = {   /* poses do de escudo. c = centro do pavês, e = giro [x, y]; k = mão da espada; w = ângulo da lâmina (wp) */
  parado: [[0, { c: [0.3, 0.62, 0.2], e: [-0.06, 0.55], tl: 0.03, tw: 0, ht: 0.05, lA: [0.04, -0.06], lB: [-0.04, -0.06], aA: [0.12, 0.16, 0.35], w: 0.35 }]],
  anda: [[0, { c: [0.29, 0.72, 0.22], e: [-0.08, 0.5], tl: 0.1, tw: 0, ht: 0.05 }]],
  ds_parede: [[0, { c: [0.05, 0.72, 0.36], e: [-0.1, 0.02], tl: 0.24, tw: 0.12, ht: 0.1, lA: [-0.34, -0.4], lB: [0.62, -0.85], aA: [0.25, 0.3, 1.45], w: 1.45 }], [0.5, { c: [0.05, 0.7, 0.37], e: [-0.12, 0.02], tl: 0.28, tw: 0.12, ht: 0.12, lA: [-0.34, -0.46], lB: [0.64, -0.92], aA: [0.25, 0.3, 1.5], w: 1.45 }], [1, { c: [0.05, 0.72, 0.36], e: [-0.1, 0.02], tl: 0.24, tw: 0.12, ht: 0.1, lA: [-0.34, -0.4], lB: [0.62, -0.85], aA: [0.25, 0.3, 1.45], w: 1.45 }]],
  /* duas pancadas da espada na borda do escudo, um passo pesado e o corpo encolhe atrás dele */
  ds_bate: [[0, { c: [0.05, 0.74, 0.38], e: [-0.08, 0], tl: 0.12, tw: 0, ht: 0.05, lA: [-0.3, -0.3], lB: [0.4, -0.5], k: [-0.3, 1.75, 0.2], w: 2.9 }], [0.14, { c: [0.05, 0.86, 0.42], e: [-0.05, 0], tl: 0.06, tw: 0.2, ht: 0.05, lA: [-0.3, -0.25], lB: [0.4, -0.45], k: [-0.27, 1.45, 0.44], w: 1.75 }], [0.28, { c: [0.05, 0.84, 0.4], e: [-0.05, 0], tl: 0.0, tw: -0.25, ht: 0.05, lA: [-0.3, -0.25], lB: [0.4, -0.4], k: [-0.36, 1.86, 0.1], w: 3.1 }], [0.42, { c: [0.05, 0.9, 0.44], e: [-0.04, 0], tl: 0.08, tw: 0.22, ht: 0.05, lA: [-0.3, -0.25], lB: [0.4, -0.45], k: [-0.27, 1.48, 0.46], w: 1.75 }], [0.58, { c: [0.05, 0.92, 0.4], e: [-0.16, 0], tl: -0.08, tw: -0.1, ht: 0.1, lA: [-0.2, -0.1], lB: [1.05, -0.75], k: [-0.4, 1.0, -0.05], w: 1.4 }], [0.74, { c: [0.04, 0.7, 0.42], e: [-0.12, 0], tl: 0.3, tw: 0.15, ht: 0.12, lA: [-0.5, -0.45], lB: [0.75, -0.95], k: [-0.4, 0.95, -0.1], w: 1.4 }], [1, { c: [0.03, 0.66, 0.34], e: [-0.2, 0], tl: 0.42, tw: 0.35, ht: 0.2, lA: [-0.55, -0.75], lB: [0.7, -1.2], k: [-0.4, 0.9, -0.18], w: 1.35 }]],
  ds_avanca: [[0, { c: [0.03, 0.86, 0.5], e: [-0.2, 0], tl: 0.55, tw: 0.35, ht: 0.25, k: [-0.42, 0.95, -0.2], w: 1.3 }]],
  atk_espada: [[0, { c: [0.08, 0.72, 0.36], e: [-0.1, 0.05], tl: 0.22, tw: 0.1, ht: 0.05, lA: [-0.34, -0.4], lB: [0.6, -0.8], k: [-0.36, 1.05, 0.0], w: 1.5 }], [0.33, { c: [0.12, 0.76, 0.36], e: [-0.08, 0.25], tl: 0.05, tw: -0.6, ht: 0.05, lA: [-0.3, -0.5], lB: [0.55, -0.6], k: [-0.4, 1.2, -0.28], w: 1.55 }], [0.46, { c: [0.22, 0.76, 0.3], e: [-0.06, 0.6], tl: 0.36, tw: 0.45, ht: 0, lA: [-0.55, -0.1], lB: [0.75, -0.85], k: [-0.22, 1.24, 0.6], w: 1.57 }], [0.62, { c: [0.22, 0.76, 0.3], e: [-0.06, 0.6], tl: 0.34, tw: 0.42, ht: 0, lA: [-0.55, -0.1], lB: [0.75, -0.85], k: [-0.22, 1.24, 0.57], w: 1.57 }], [1, { c: [0.08, 0.72, 0.36], e: [-0.1, 0.05], tl: 0.22, tw: 0.1, ht: 0.05, lA: [-0.34, -0.4], lB: [0.6, -0.8], k: [-0.36, 1.05, 0.0], w: 1.5 }]],
  parry: [[0, { c: [0.03, 0.9, 0.42], e: [-0.12, 0], tl: 0.05, tw: 0.15, ht: 0.05, lA: [-0.3, -0.35], lB: [0.45, -0.55], aA: [0.1, 0.3, 1.1], w: 1.3 }]],
  outro: [[0, { c: [0.2, 0.78, 0.34], e: [-0.08, 0.3] }]],   /* qualquer outro golpe: a pose comum do corpo, com o escudo adiante */
};
const DS_ANDA = { ds_parede: 0.55, ds_porcima: 0.55, ds_guarda: 0.6 }, DS_LENTA = new Set(['ds_parede', 'ds_porcima', 'ds_guarda']);
function dsPose(type, R, S, f, atk, ak, hurt, lost) {
  const T = type === 'desesc' ? DS_ESC : DS_LAN, anda = f >= 0, wk = anda ? Math.round(f * 1.5) % 12 : -1, ph = f / 8 * Math.PI * 2, nome = ak && T[ak] ? ak : null, P = { dir: 0, walk: nome && !DS_ANDA[ak] ? -1 : hurt >= 0 ? -1 : wk, act: hurt >= 0 ? { k: 'hurt', f: hurt } : ak && !nome ? { k: ak, f: Math.max(0, atk) } : atk >= 0 && !ak ? { k: 'swing', f: Math.min(11, Math.round(atk * 1.5)) } : null };
  const Q = buildPose('knight', P), K = dsChave(T[nome || (P.act ? (T.outro ? 'outro' : 'parado') : anda ? 'anda' : 'parado')], Math.max(0, atk) / 11);
  if (!P.act) { for (const n of ['tl', 'tw', 'ht']) if (K[n] != null) Q[n] = K[n]; if (K.lA && !(anda && DS_ANDA[ak])) { Q.lA = K.lA; Q.lB = K.lB; } else if (anda && DS_ANDA[ak]) { const v = DS_ANDA[ak], s = Math.sin(ph), c = Math.cos(ph); Q.lA = [K.lA[0] * 0.6 + 0.5 * v * s, K.lA[1] - 0.6 * v * Math.max(0, c)]; Q.lB = [K.lB[0] * 0.6 - 0.5 * v * s, K.lB[1] - 0.6 * v * Math.max(0, -c)]; } }
  if (ak === 'ds_avanca') { const a = Math.max(0, atk) / 8 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); Q.lA = [0.25 + 0.75 * s, -0.5 - 0.8 * Math.max(0, c)]; Q.lB = [0.25 - 0.75 * s, -0.5 - 0.8 * Math.max(0, -c)]; }
  if (K.aA) { Q.aA = K.aA; } if (K.w != null) Q.wp = K.w;
  if (R.weapon && R.weapon.obj) R.weapon.obj.rotation.set(0, 0, 0); applyPose(R, Q, P, anda ? ph : 0); if (typeof applyLost === 'function') applyLost(R, lost || 0);
  R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); R.root.quaternion.identity(); R.root.updateMatrixWorld(true);
  const dy = Math.min(R.LA.ft.getWorldPosition(new THREE.Vector3()).y, R.LB.ft.getWorldPosition(new THREE.Vector3()).y, R.LA.kn.getWorldPosition(new THREE.Vector3()).y - 0.05, R.LB.kn.getWorldPosition(new THREE.Vector3()).y - 0.05) / S, sobe = v => [v[0], v[1] + dy, v[2]];   /* as alturas das poses contam do chão */
  if (type === 'desesc') { if (R.dsE) { if ((lost | 0) & 4) R.dsE.visible = false; else { R.dsE.visible = true; dsEscudo(R, sobe(K.c), K.e[0], K.e[1], 0, S); } }
    if (K.k) { dsMao(R.A, new THREE.Vector3(...sobe(K.k)).multiplyScalar(S), new THREE.Vector3(-0.8, -0.6, -0.4)); const o = R.weapon && R.weapon.obj; if (o) dsMira(o, new THREE.Vector3(0, -Math.cos(K.w), Math.sin(K.w))); } return; }
  const L = R.dsL; if (!L) return; R.dsL2.visible = false; if ((lost | 0) & 2) { L.visible = false; return; } L.visible = true;
  if (!P.act) { let g = K.g, h = (lost | 0) & 4 ? 0 : K.h; if (anda && !nome) g = [g[0], g[1] + 0.012 * Math.sin(ph * 2), g[2]]; dsLanca(R, sobe(g), K.d, K.b, h, S); }
  else { const g = R.A.hand.getWorldPosition(new THREE.Vector3()); dsPoe(L, g.clone().add(new THREE.Vector3(0, -1.0 * S, 0)), new THREE.Quaternion()); if (ak === 'getup') { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.25, 0.35 + 0.6 * Math.max(0, atk) / 11, 0.7 * (1 - Math.max(0, atk) / 11)).normalize()); dsPoe(L, g.clone().add(new THREE.Vector3(0, -1.0 * S, 0).applyQuaternion(q)), q); } }
}
/* aponta a lâmina (que sai da mão para -Y) numa direção do mundo */
function dsMira(o, D) { const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), D.normalize()); o.quaternion.copy(pq.invert().multiply(q)); }
function dsRig(type) { let R = _rigs.get('mon:' + type); if (R && R.ds) return R; const S = MON_SCALE[type] || 1; R = buildHumanoid(lookFor('mon:' + type, MON_LOOK[type]), { scale: S }); dsEnfeita(type, R, S); _rigs.set('mon:' + type, R); return R; }
function dsSprite(type, f, atk, dir, hurt, ak, lost) {
  if (hurt >= 0) { f = -1; atk = -1; ak = null; } if (DS_LENTA.has(ak)) { if (f >= 0) atk = 0; else atk = Math.floor(atk / 3) * 3; } else if (atk >= 0) f = -1;
  const lid = type === 'deserter' && DESERT._lid ? 1 : 0;
  return cache3('m3|' + type + '|' + f + '|' + atk + '|' + dir + '|' + hurt + '|' + (ak || '') + '|' + lost + '|' + lid, () => {
    const R = dsRig(type), S = MON_SCALE[type] || 1; if (R.dsPl) { R.dsPl.visible = !!lid; R.dsFl.visible = !!lid; }
    dsPose(type, R, S, f, atk, ak, hurt, lost); const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a)); R.root.rotation.set(0, yaw, 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true);
    let y = Infinity; for (const L of [R.LA, R.LB]) { y = Math.min(y, L.ft.getWorldPosition(tmpV).y); y = Math.min(y, L.kn.getWorldPosition(tmpV).y - 0.05); } R.root.position.y = -y + 0.035;
    return type === 'desesc' ? fotoLarga(R.root, 82, 64, 20) : /^(ds_guarda|ds_porcima|atk_l)/.test(ak || '') ? fotoLarga(R.root, 126, 64, 20) : (ak && ak !== 'ds_ergue') || (f < 0 && !ak) ? fotoLarga(R.root, 66, 90, 24) : fotoLarga(R.root, 96, 90, 20);   /* o quadro acompanha a lança: deitada, larga; de pé, alta */
  }, 'm|' + type + dir + lid);
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'desertores.modelo', function (next, type, f, atk, dir, hurt = -1, ak = null, lost = 0) { return dsE(type) ? dsSprite(type, f, atk, dir, hurt, ak, lost) : next(type, f, atk, dir, hurt, ak, lost); }, 46211);
  /* o corpo que cai larga a lança na mão (a das poses é presa ao tronco) */
  if (typeof startFall === 'function') Nae.gancho('startFall', 'desertores.queda', function (next, o) { if (o && dsE(o.type) && !o.hero) { try { const R = dsRig(o.type); if (R.dsL) { R.dsL.visible = false; R.dsL2.visible = true; } if (R.dsE) { dsPose(o.type, R, MON_SCALE[o.type] || 1, -1, -1, null, -1, 0); } } catch (e) { } } return next(o); }, 46212);
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'desertores.lider', function (next, ctx, e, sx, sy, now) { if (!e || e.type !== 'deserter' || !((e.flags || 0) & BD_LIDER)) return next(ctx, e, sx, sy, now); DESERT._lid = 1; try { return next(ctx, e, sx, sy, now); } finally { DESERT._lid = 0; } }, 46213);
}
