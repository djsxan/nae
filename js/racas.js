// ============================================================
//  RAÇAS E TRALHA DOS CAVALOS (v1.359.0, 18/12)
//  O corpo novo (js/cavalo3d.js) já desenha quatro raças e a tralha; aqui elas entram no jogo.
//    · Raças: de sela (400, a de sempre: todo cavalo que já existia é desta), corredor (650: disparada 10% mais
//      rápida, 20% menos vida), de guerra (900: 40% mais vida, assusta metade das vezes, a barda não o deixa
//      mais lento, galope 5% mais lento) e de tiro (550: puxa a carroça sem cansar a mais e sem perder
//      velocidade, alforje 50% maior, não dispara e é 10% mais lento sozinho).
//    · Tralha, no Estábulo: sela de guerra (260, item como as outras selas: o cavaleiro cai metade das vezes),
//      manta da casa (40, só quem jurou lealdade a uma casa: só enfeite) e barda (1.500, só Cavaleiros e nobres:
//      35% menos dano no cavalo, 8% mais lento, menos o de guerra). Manta e barda ficam com o cavalo; vestir e
//      tirar é de graça no Estábulo.
//    · Selvagens nascem de sela ou corredores; o unicórnio é corredor.
//    · Desenho: a raça vai na pelagem ("baio:guerra"), a manta e a barda no código da tralha ("12.mdraemor.bdraemor").
//    · Trote e galope levantam poeira na terra e deixam marcas de casco no chão mole, que somem em 8 s.
// ============================================================
const CVRACA = {
  sela: { n: 'De sela', preco: 400, vida: 1, d: 'o de sempre, equilibrado' },
  corredor: { n: 'Corredor', preco: 650, vida: 0.8, disp: 1.1, d: 'disparada 10% mais rápida, 20% menos vida' },
  guerra: { n: 'De guerra', preco: 900, vida: 1.4, susto: 0.5, galope: 0.95, bardaMeia: 1, d: '40% mais vida, assusta metade das vezes, sente metade do peso da barda, galope 5% mais lento' },
  tiro: { n: 'De tiro', preco: 550, vida: 1, vel: 0.9, semDisp: 1, alf: 1.5, carroca: 1, d: 'puxa a carroça sem cansar a mais, alforje 50% maior, sem disparada, 10% mais lento' } };
const CVTRL = { manta: 40, barda: 1500, bardaDano: 0.65, bardaVel: 0.92, coroa: ['#6a1420', '#e8c45a'], marcaMs: 8000 };
/* etapa 8 (v1.397.0): bardas em 4 degraus, livres para todos e sem desgaste; a barda de antes é a de malha. A sela sem
   estribo dos povos antigos (+5 de fôlego, o cavaleiro cai 50% mais fácil). */
const CVBD = { acolch: { n: 'Acolchoada', dano: 0.85, vel: 0.98, preco: 300, i: 1, d: '15% menos dano no cavalo, 2% mais lento' }, couro: { n: 'Couro ou lamelar', dano: 0.75, vel: 0.96, preco: 700, i: 2, d: '25% menos dano, 4% mais lento' },
  malha: { n: 'Malha', dano: 0.65, vel: 0.92, preco: 1500, i: 3, d: '35% menos dano, 8% mais lento' }, placas: { n: 'Placas', dano: 0.55, vel: 0.9, preco: 2400, i: 4, d: '45% menos dano, 10% mais lento' } };
const CVBD_I = ['', 'acolch', 'couro', 'malha', 'placas'], CVSEM = { queda: 1.5 };
const cvBdg = h => (h && CVBD[h.bdg]) ? h.bdg : 'malha';
const cvBdTem = h => (h && h.tem && h.tem.bd) || (h && h.tem && h.tem.barda ? { malha: 1 } : {});
/* quanto a barda deixa o cavalo mais lento: o de guerra sente metade */
const cvBdVel = (g, raca) => { const k = (CVBD[g] || CVBD.malha).vel; return CVRACA[raca] && CVRACA[raca].bardaMeia ? 1 - (1 - k) / 2 : k; };
const cvRaca = h => (h && CVRACA[h.raca]) ? h.raca : 'sela';
/* pelagem com a raça, como o desenho e a justa recebem */
function cvPelR(h) { const r = cvRaca(h); return h.pel + (r !== 'sela' ? ':' + r : ''); }
/* a raça e a tralha a partir da pelagem que o cliente recebe ("baio:guerra~12.mdraemor.bdraemor") */
function cvRacaPel(pel) { const s = String(pel || ''), [a, g] = s.split('~'), r = a.split(':')[1]; const o = { raca: CVRACA[r] ? r : 'sela', cod: parseInt(g, 10) || 0, manta: null, barda: null };
  for (const x of String(g || '').split('.').slice(1)) { if (x[0] === 'm') o.manta = x.slice(1) || 'coroa'; if (x[0] === 'b') o.barda = x.slice(1) || 'coroa'; if (x[0] === 'g') o.grau = CVBD_I[+x.slice(1)] || null; } if (o.barda && !o.grau) o.grau = 'malha'; return o; }
/* cores da casa (casas antigas e casas fundadas por jogadores) ou da Coroa */
function cvCores(casa) { const Pv = (typeof CVBDP !== 'undefined' && CVBDP[casa]) || (typeof CVMTP !== 'undefined' && CVMTP[casa]); if (Pv) return Pv.cores; const H = typeof HOUSE_BY !== 'undefined' && HOUSE_BY[casa]; if (H) return [H.c1, H.c2]; const P = typeof PH_BY !== 'undefined' && PH_BY[casa]; if (P && P.c1) return [P.c1, P.c2 || '#e8d8b0']; return CVTRL.coroa; }

if (typeof L26 !== 'undefined') L26.sela.sela_g = { n: 'Sela de Guerra', fol: 8, preco: 260, idx: 3 };
if (typeof L26 !== 'undefined') L26.sela.sela_n = { n: 'Sela sem Estribo', fol: 5, preco: 50, idx: 4 };
if (typeof LOOT !== 'undefined') LOOT.sela_n = { name: 'Sela sem Estribo', price: 50, icon: '🏇', color: '#8a6a3a', kg: 2, desc: 'Sela de quatro cornos, como a dos romanos e dos celtas: leve, +5 de fôlego, mas sem estribo o cavaleiro cai 50% mais fácil quando o cavalo empina ou é ferido. Perto do seu cavalo, T → Alforje e sela para pôr.' };
if (typeof LOOT !== 'undefined') LOOT.sela_g = { name: 'Sela de Guerra', price: 260, icon: '🏇', color: '#5a3a22', kg: 5, desc: 'Sela de patilha alta, com placas: +8 de fôlego e o cavaleiro cai metade das vezes quando o cavalo empina ou é ferido. Perto do seu cavalo, T → Alforje e sela para pôr.' };

/* ================= SERVIDOR ================= */
function cvCasaDe(p) { try { const v = typeof hRec === 'function' && hRec().vow ? hRec().vow[estOwner(p)] : null; return v || null; } catch (e) { return null; } }
const cvPodeBarda = p => !!p;   /* etapa 8: a barda é livre para todos */
function cvVidaRaca(h) { const r = cvRaca(h); if (h.vmaxR === r) return; const de = CVRACA[h.vmaxR] ? CVRACA[h.vmaxR].vida || 1 : 1, k = CVRACA[r].vida || 1; if (h.vmaxR == null && k === 1) { h.vmaxR = r; return; } const base = (h.vmax || CVF.vmax) / de, alvo = Math.round(base * k); h.vida = Math.round((h.vida == null ? alvo : h.vida) * alvo / (h.vmax || CVF.vmax)); h.vmax = alvo; h.vmaxR = r; }   /* a raça multiplica a vida máxima que o cavalo já tem, uma vez só (o de sela não muda) */
function cvTrlMsg(p, m) { const L = cvRec(), st = cvEstabulo(), h = L && L.h[m.id], a = m.a; if (!h || h.dono !== estOwner(p)) return; if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Manta e barda, só no Estábulo.'); return; }
  const casa = cvCasaDe(p);
  if (a === 'manta') { if (!h.tem || !h.tem.manta) { if (!casa) { tell(p, 'A manta leva as cores de uma casa: jure lealdade a uma antes.'); return; } if ((p.gold || 0) < CVTRL.manta) { tell(p, 'A manta custa ' + CVTRL.manta + ' de ouro.'); return; } p.gold -= CVTRL.manta; h.tem = Object.assign({}, h.tem, { manta: 1 }); tell(p, '🐴 ' + h.nome + ' ganhou a manta da sua casa.'); }
    else if (h.manta) { h.manta = null; tell(p, '🐴 Você tirou a manta de ' + h.nome + '.'); sendStat(p); estateSave(); cvPainel(p); return; }
    if (!casa) { tell(p, 'Sem lealdade a uma casa, a manta fica guardada.'); } else h.manta = casa; }
  else if (a === 'barda') { const g = CVBD[m.g] ? m.g : 'malha', B = CVBD[g], tem = cvBdTem(h);
    if (!tem[g]) { if ((p.gold || 0) < B.preco) { tell(p, 'A barda ' + (g === 'acolch' ? 'acolchoada' : 'de ' + B.n.toLowerCase()) + ' custa ' + B.preco.toLocaleString('pt-BR') + ' de ouro.'); return; } p.gold -= B.preco; h.tem = Object.assign({}, h.tem, { bd: Object.assign({}, tem, { [g]: 1 }) }); tell(p, '🛡️ ' + h.nome + ' agora tem barda ' + (g === 'acolch' ? 'acolchoada' : 'de ' + B.n.toLowerCase()) + (casa ? ', com o emblema da sua casa.' : ', com as cores da Coroa.')); }
    else if (h.barda && cvBdg(h) === g) { h.barda = null; tell(p, '🐴 Você tirou a barda de ' + h.nome + '.'); sendStat(p); estateSave(); cvPainel(p); return; }
    h.barda = casa || 'coroa'; h.bdg = g; }
  else return;
  sendStat(p); estateSave(); cvPainel(p); }
/* tempero temporário de constantes durante uma chamada (o servidor é de uma linha só) */
function cvCom(obj, troca, fn) { const velho = {}; for (const k in troca) { velho[k] = obj[k]; obj[k] = troca[k]; } try { return fn(); } finally { Object.assign(obj, velho); } }

if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  /* cavalos antigos viram de sela; a vida segue a raça */
  if (typeof cvMigra === 'function') Nae.gancho('cvMigra', 'racas.vida', function (next, h) { const r = next(h); try { if (h && h.raca == null) h.raca = 'sela'; cvVidaRaca(h); if (h && h.tem && h.tem.barda && !h.tem.bd) h.tem.bd = { malha: 1 }; if (h && h.barda && !h.bdg) h.bdg = 'malha'; } catch (e) { } return r; }, 500);
  /* comprar com raça; manta e barda */
  if (typeof cvMsg === 'function') Nae.gancho('cvMsg', 'racas.msg', function (next, p, m) { try { const a = m && m.a;
      if (a === 'manta' || a === 'barda') { cvTrlMsg(p, m); return; }
      if (a === 'comprar') { if (CVRACA[m.raca] && CVRACA[m.raca].loja && S._cvLoja !== CVRACA[m.raca].loja) { tell(p, 'Essa raça não se vende no Estábulo.'); return; } if (CVRACA[m.raca] && CVRACA[m.raca].pels && !CVRACA[m.raca].pels.includes(m.pel)) m = Object.assign({}, m, { pel: CVRACA[m.raca].pels[0] }); const r = CVRACA[m.raca] ? m.raca : 'sela', L = cvRec(), s0 = L ? L.seq : 0; cvCom(CAVJ, { preco: CVRACA[r].preco }, () => next(p, m)); if (L && L.seq > s0) { const h = Object.values(L.h).find(q => q.id === 'cv' + L.seq); if (h) { h.raca = r; cvMigra(h); h.vida = h.vmax; estateSave(); cvPainel(p); if (r !== 'sela') tell(p, '🐴 Raça: ' + CVRACA[r].n.toLowerCase() + ' — ' + CVRACA[r].d + '.'); } } return; } } catch (e) { console.warn('racas', e); } return next(p, m); }, 520);
  /* painel: raças, preços e a tralha de cada cavalo */
  if (typeof cvPainel === 'function') Nae.gancho('cvPainel', 'racas.painel', function (next, p) { const o = Net.toOne; Net.toOne = function (id, msg) { try { if (msg && msg.t === 'cvpainel') { const L = cvRec(); msg.racas = Object.fromEntries(Object.entries(CVRACA).filter(([k, R]) => !R.loja).map(([k, R]) => [k, { n: R.n, preco: R.preco, d: R.d }])); msg.trl = { manta: CVTRL.manta, barda: CVTRL.barda, casa: cvCasaDe(p), podeBarda: cvPodeBarda(p), bds: Object.fromEntries(Object.entries(CVBD).map(([k, B]) => [k, { n: B.n, preco: B.preco, d: B.d }])) };
        for (const c of msg.h || []) { const h = L.h[c.id]; if (!h) continue; c.raca = cvRaca(h); c.tem = h.tem || {}; c.manta = h.manta || null; c.barda = h.barda || null; c.bdg = h.barda ? cvBdg(h) : null; c.bd = cvBdTem(h); } } } catch (e) { } return o.call(this, id, msg); };
    try { return next(p); } finally { Net.toOne = o; } }, 500);
  /* barda: menos dano; sela de guerra: cai metade das vezes */
  if (typeof cvFere === 'function') Nae.gancho('cvFere', 'racas.fere', function (next, h, parte, dano, tipo, por) { const bd = h && h.barda ? CVBD[cvBdg(h)].dano : 1, sg = h && h.sela === 'sela_g', sn = h && h.sela === 'sela_n', kq = sg ? 0.5 : sn ? CVSEM.queda : 1; return cvCom(CVF, kq !== 1 ? { quedaFlecha: Math.min(1, CVF.quedaFlecha * kq), quedaGolpe: Math.min(1, CVF.quedaGolpe * kq) } : {}, () => next(h, parte, dano * bd, tipo, por)); }, 500);
  /* de guerra: assusta metade das vezes; sela de guerra: derruba metade das vezes */
  if (typeof cvSusto === 'function') Nae.gancho('cvSusto', 'racas.susto', function (next, h, r, sx, sy, porque) { if (h && CVRACA[cvRaca(h)].susto && Math.random() > CVRACA[cvRaca(h)].susto) return false; if (h && h.sela === 'sela_g') return cvCom(CVV, { derruba: CVV.derruba.map(x => x * 0.5) }, () => next(h, r, sx, sy, porque)); if (h && h.sela === 'sela_n') return cvCom(CVV, { derruba: CVV.derruba.map(x => Math.min(1, x * CVSEM.queda)) }, () => next(h, r, sx, sy, porque)); return next(h, r, sx, sy, porque); }, 500);
  /* de tiro: alforje 50% maior */
  if (typeof a26Msg === 'function') Nae.gancho('a26Msg', 'racas.alforje', function (next, p, m) { const L = cvRec(), h = L && m && L.h[m.id]; if (!h || cvRaca(h) !== 'tiro') return next(p, m); const v = {}; for (const k in L26.alf) { v[k] = L26.alf[k].cap; L26.alf[k].cap = Math.round(v[k] * CVRACA.tiro.alf); } try { return next(p, m); } finally { for (const k in v) L26.alf[k].cap = v[k]; } }, 500);
  /* de tiro na carroça: não cansa a mais */
  if (typeof c26Fol === 'function') Nae.gancho('c26Fol', 'racas.carroca', function (next) { try { const at = typeof c26Atrelados === 'function' ? c26Atrelados() : []; if (at.length && at.every(h => cvRaca(h) === 'tiro')) return 1; } catch (e) { } return next(); }, 500);
  /* o código da tralha leva manta e barda (com a casa) */
  if (typeof c26GearCode === 'function') Nae.gancho('c26GearCode', 'racas.tralha', function (next, h) { const c = next(h); if (!h || (!h.manta && !h.barda)) return c; return String(c) + (h.manta ? '.m' + h.manta : '') + (h.barda ? '.b' + h.barda + (cvBdg(h) !== 'malha' ? '.g' + CVBD[cvBdg(h)].i : '') : ''); }, 500);
  /* selvagens: de sela ou corredores; o unicórnio é corredor */
  if (typeof svNasce === 'function') Nae.gancho('svNasce', 'racas.selvagem', function (next, k) { const h = next(k); try { if (h) { h.raca = (parseInt(String(h.id).replace(/\D/g, ''), 10) || 0) % 9 < 4 ? 'corredor' : 'sela'; cvMigra(h); h.vida = h.vmax; } } catch (e) { } return h; }, 500);
  if (typeof svDoma === 'function') Nae.gancho('svDoma', 'racas.lenda', function (next, p) { const D = p._svD, h = D && cvRec().h[D.id]; if (h && typeof SV !== 'undefined' && h.pel === SV.lenda.pel) { h.raca = 'corredor'; cvMigra(h); } return next(p); }, 500);
}

/* ================= CLIENTE ================= */
function cavMinhaRaca() { const c = typeof G !== 'undefined' && G.cav && G.cav.id && G.cvs && G.cvs[G.cav.id]; return cvRacaPel(c ? c.pel : ''); }
/* desenho: a sela, a manta e a barda novas (js/cavalo3d.js cavTralha); alforje e arreio de tiro continuam do c26Gear */
function cavTralhaJogo(R, pel) { const o = cvRacaPel(pel), s = Math.floor(o.cod / 10) % 10; if (!s && !o.manta && !o.barda) return false;
  const Pb = typeof CVBDP !== 'undefined' && o.barda && CVBDP[o.barda], Pm = typeof CVMTP !== 'undefined' && o.manta && CVMTP[o.manta];
  cavTralha(R, { sela: s ? ['', 'simples', 'fina', 'guerra', 'sem'][s] || 'simples' : null, manta: o.manta ? cvCores(o.manta) : null, barda: o.barda ? cvCores(o.barda) : null, grau: Pb ? Pb.g : o.grau || 'malha', bardaTipo: Pb ? Pb.tipo : null, mantaTipo: Pm ? Pm.tipo : null, casa: o.barda && typeof HERALDS !== 'undefined' && HERALDS[o.barda] ? o.barda : null }); return true; }
const CV_MARCA = [], CV_MARCA_L = new Map();
function cavMarcasTick(now) { if (typeof G === 'undefined' || !G.cvs) return; const moles = typeof T !== 'undefined' ? new Set([T.GRASS, T.FOREST, T.DIRT, T.DEAD, T.SWAMP, T.SAND]) : new Set(), terra = typeof T !== 'undefined' ? new Set([T.DIRT, T.SAND, T.DEAD]) : new Set();
  for (const id in G.cvs) { const c = G.cvs[id]; if (c.st || (c.n | 0) < 2) { CV_MARCA_L.delete(id); continue; } const e = c.rider === G.myId ? G.me : c.rider && G.players ? G.players[c.rider] : null, k = Math.min(1, (performance.now() - (c.t || 0)) / (typeof CAVJ !== 'undefined' ? CAVJ.envio : 200)), x = e ? (e.rx ?? e.x) : c.x0 + (c.x1 - c.x0) * k, y = e ? (e.ry ?? e.y) : c.y0 + (c.y1 - c.y0) * k; if (x == null || isNaN(x)) continue;   /* a posição desenhada (suave), não a que chega aos saltos */
    const L = CV_MARCA_L.get(id); if (!L) { CV_MARCA_L.set(id, { x, y, s: 0, p: now }); continue; } const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy); if (d > 3) { L.x = x; L.y = y; continue; } if (d < 0.55) continue;
    const xi = Math.round(x), yi = Math.round(y), i = typeof inBounds === 'function' && inBounds(xi, yi) ? yi * MAP_W + xi : -1, g = i >= 0 ? WORLD.ground[i] : -1, dentro = i >= 0 && WORLD.bld && WORLD.bld[i] >= 0;
    if (!dentro && moles.has(g)) { CV_MARCA.push({ x, y, dx: dx / d, dy: dy / d, s: L.s, t: now }); }
    if (!dentro && terra.has(g) && typeof spawnPart === 'function' && typeof tileW === 'function' && now - L.p > ((c.n | 0) >= 3 ? 90 : 220)) { L.p = now; for (let k = 0; k < ((c.n | 0) >= 3 ? 3 : 1); k++) { const w = tileW(x - dx / d * 0.4 + (Math.random() - 0.5) * 0.6, y - dy / d * 0.4 + (Math.random() - 0.5) * 0.6, 0); spawnPart('dust', w.x, w.y); } }
    L.x = x; L.y = y; L.s ^= 1; }
  while (CV_MARCA.length > 400 || (CV_MARCA.length && now - CV_MARCA[0].t > CVTRL.marcaMs)) CV_MARCA.shift(); }
function cavMarcasDraw(ctx, ox, oy, now) { if (window.estOff) return; cavMarcasTick(now); if (!CV_MARCA.length || typeof iso !== 'function') return;
  for (const p of CV_MARCA) { const a = 1 - (now - p.t) / CVTRL.marcaMs; if (a <= 0) continue; const q = iso(p.x, p.y), sd = p.s ? 3.2 : -3.2;
    ctx.save(); ctx.translate(q.sx + ox, q.sy + oy); ctx.scale(1, 0.5); ctx.rotate(Math.atan2(p.dx + p.dy, p.dx - p.dy)); ctx.fillStyle = `rgba(40,28,16,${(0.55 * a).toFixed(3)})`;
    for (const f of [-1, 1]) { ctx.beginPath(); ctx.ellipse(f * 3.6, sd, 3.4, 2.9, 0, 0.5, 5.8); ctx.fill(); } ctx.restore(); } }

if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  /* velocidade por raça e barda */
  if (typeof cavVelTopo === 'function') Nae.gancho('cavVelTopo', 'racas.vel', function (next) { let v = next(); try { const o = cavMinhaRaca(), R = CVRACA[o.raca], puxa = typeof cavPuxaEu === 'function' && cavPuxaEu();
      if (R.semDisp && v > CAVJ.vel[3]) v = CAVJ.vel[3]; if (R.disp && v >= CAVJ.vel[4]) v *= R.disp; if (R.galope && v >= CAVJ.vel[3]) v *= R.galope; if (R.vel && !(R.carroca && puxa)) v *= R.vel; if (o.barda) v *= cvBdVel(o.grau, o.raca); } catch (e) { } return v; }, 500);
  if (typeof cavShift === 'function') Nae.gancho('cavShift', 'racas.shift', function (next) { const r = next(); try { if (CVRACA[cavMinhaRaca().raca].semDisp && G.cav.nivel > 2) { G.cav.nivel = 2; if (typeof cavHud === 'function') cavHud(); } } catch (e) { } return r; }, 500);
  /* desenho da tralha */
  if (typeof c26Gear === 'function') Nae.gancho('c26Gear', 'racas.desenho', function (next, R, pel) { let novo = false; try { if (typeof cavTralha === 'function') novo = cavTralhaJogo(R, pel); } catch (e) { console.warn('tralha', e); } if (!novo) return next(R, pel);
      const o = cvRacaPel(pel), resto = (o.cod >= 100 ? 100 : 0) + o.cod % 10; return resto ? next(R, String(pel).split('~')[0] + '~' + resto) : undefined; }, 500);
  /* marcas de casco e poeira (desenhadas junto das pegadas na neve) */
  if (typeof natPegDraw === 'function') Nae.gancho('natPegDraw', 'racas.marcas', function (next, ctx, ox, oy, now) { const r = next(ctx, ox, oy, now); try { cavMarcasDraw(ctx, ox, oy, now); } catch (e) { } return r; }, 500);
  /* painel do Estábulo: escolher a raça na compra; manta e barda por cavalo */
  if (typeof cavPainel === 'function') Nae.gancho('cavPainel', 'racas.painel', function (next, m) { const r = next(m); try { cavPainelRacas(m); } catch (e) { console.warn('racas painel', e); } return r; }, 520);
}
let CV_RACA_ESC = 'sela';
function cavPainelRacas(m) { const d = document.getElementById('cvp'); if (!d || !m.racas) return; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), T = m.trl || {}, br = n => Number(n).toLocaleString('pt-BR');
  /* cada cavalo: a raça e os botões de manta e barda */
  const nota = d.querySelector('.gp-note'); if (nota && m.h.length) { const linhas = nota.innerHTML.split('<br>'); m.h.forEach((c, i) => { const R = m.racas[c.raca || 'sela'], tem = c.tem || {};
      const bm = tem.manta ? '<button class="gp-btn sm" data-trl="manta" data-id="' + c.id + '">' + (c.manta ? 'Tirar manta' : 'Vestir manta') + '</button>' : (T.casa ? '<button class="gp-btn sm" data-trl="manta" data-id="' + c.id + '">Manta da casa: ' + T.manta + '</button>' : '');
      const bds = T.bds || {}, bb = Object.entries(bds).map(([g, B]) => { const tg = (c.bd || {})[g], veste = c.barda && c.bdg === g; return '<button class="gp-btn sm' + (veste ? ' on" style="outline:2px solid #e8c45a;outline-offset:1px' : '') + '" data-trl="barda" data-g="' + g + '" data-id="' + c.id + '" title="' + esc(B.d) + '">' + (veste ? 'Tirar ' : tg ? 'Vestir ' : '') + esc(B.n.split(' ')[0].toLowerCase()) + (tg ? '' : ' · ' + br(B.preco)) + '</button>'; }).join(' ');
      if (linhas[i + 1] != null) linhas[i + 1] = linhas[i + 1].replace('</b> · ', '</b> · ' + esc(R.n.toLowerCase()) + ' · ') + (bm || bb ? '<br><span class="cvr-trl">' + bm + (bb ? ' Barda: ' + bb : '') + '</span>' : ''); }); nota.innerHTML = linhas.join('<br>'); }
  /* compra: escolha da raça antes da pelagem */
  const custo = d.querySelector('.est-cost'); if (custo) { if (!m.racas[CV_RACA_ESC]) CV_RACA_ESC = 'sela'; const sel = m.racas[CV_RACA_ESC];
    custo.innerHTML = 'Comprar um cavalo <b>' + esc(sel.n.toLowerCase()) + '</b>: <b>' + br(sel.preco) + '</b> de ouro (você tem ' + br(m.gold) + ')';
    const rs = document.createElement('div'); rs.className = 'gp-note cvr-racas'; rs.innerHTML = 'Raça: ' + Object.entries(m.racas).map(([k, R]) => '<button class="gp-btn sm' + (k === CV_RACA_ESC ? ' on" style="outline:2px solid #e8c45a;outline-offset:1px' : '') + '" data-raca="' + k + '" title="' + esc(R.d) + '">' + esc(R.n) + ' · ' + br(R.preco) + '</button>').join(' ') + '<br><small>' + esc(sel.d) + '</small>';
    custo.after(rs); rs.querySelectorAll('[data-raca]').forEach(b => b.onclick = () => { CV_RACA_ESC = b.dataset.raca; cavPainel(m); });
    d.querySelectorAll('[data-a="comprar"]').forEach(b => b.onclick = () => Net.send({ t: 'cv', a: 'comprar', pel: b.dataset.pel, raca: CV_RACA_ESC })); }
  const ajuda = document.createElement('div'); ajuda.className = 'gp-note'; ajuda.innerHTML = '<small>Manta: só enfeite, nas cores da sua casa (precisa jurar lealdade). Barda, para qualquer um e sem desgaste: acolchoada (15% menos dano no cavalo, 2% mais lento), couro ou lamelar (25%, 4%), malha (35%, 8%) e placas (45%, 10%); o de guerra sente metade do peso. A sela de guerra e a sela sem estribo ficam na selaria.</small>'; const pels = d.querySelector('[data-a="comprar"]'); (pels ? pels.parentElement : nota || d.lastChild).after(ajuda);
  d.querySelectorAll('[data-trl]').forEach(b => b.onclick = () => Net.send(Object.assign({ t: 'cv', a: b.dataset.trl, id: b.dataset.id }, b.dataset.g ? { g: b.dataset.g } : {}))); }
