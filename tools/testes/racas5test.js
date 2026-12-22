/* Etapa 8, entrega 5 (v1.401.0): dois elefantes de guerra. Cartago (africano): Hano só no Nilo, 4.000, 2,5x a vida do de guerra,
   placas de bronze (30%). Índia (asiático): Rustam só na Índia e Pérsia, 5.000, 3x a vida, placas de aço (35%), torre. Os dois: 2 vagas,
   sem barda, manta nem sela, só passo e trote, assustam os cavalos, derrubam quem está na frente no trote. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && (m.t === 'err' || m.t === 'npc')) msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Brites', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 30000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  const hn = { id: 'mar_merc', kind: 'mar_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.mar_merc = hn; const _hv = cvHanoVisita, _rv = cvRustamVisita;
  cvHanoVisita = () => 'sul'; const s0 = L.seq; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'elefante_af' }); ok(L.seq === s0, 'na visita do Sahel, sem elefante');
  cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'sela' }); cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'sela' }); cvHanoVisita = () => 'norte'; msgs.length = 0; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'elefante_af' }); ok(L.seq === s0 + 2 && msgs.some(t => /duas vagas/.test(t)), 'com 2 cavalos no estábulo, não cabe o elefante (ocupa 2 vagas)');
  for (const id in L.h) if (L.h[id].dono === estOwner(B)) delete L.h[id];
  let g0 = B.gold, s1 = L.seq; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'elefante' }); ok(L.seq === s1, 'o Hano não vende o elefante da Índia');
  npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'elefante_af' }); const ha = L.h['cv' + L.seq]; ok(ha && ha.raca === 'elefante_af' && B.gold === g0 - 4000 && ha.est === 'estabulo', 'no Nilo, o Hano vende o elefante de Cartago por 4.000');
  ok(ha.vmax === Math.round(CVF.vmax * 1.4 * 2.5), 'Cartago: 2,5 vezes a vida do de guerra (' + ha.vmax + ')');
  { const _r = Math.random; Math.random = () => 0.99; ha.est = 'solto'; const ra = cvRt(ha); ra.st = 'ok'; ha.vida = ha.vmax; cvFere(ha, 'corpo', 100, 'golpe'); Math.random = _r; ok(ha.vmax - ha.vida === 70, 'as placas de bronze tiram 30% (' + (ha.vmax - ha.vida) + ')'); }
  delete L.h[ha.id]; cvHanoVisita = _hv; delete S.npcs.mar_merc;
  const rn = { id: 'rs_merc', kind: 'rs_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.rs_merc = rn; cvRustamVisita = () => 'leste'; s1 = L.seq; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'elefante' }); ok(L.seq === s1, 'no Extremo Oriente, o Rustam não tem elefante');
  cvRustamVisita = () => 'sul'; g0 = B.gold; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'elefante' }); const he = L.h['cv' + L.seq]; ok(he && he.raca === 'elefante' && B.gold === g0 - 5000 && he.est === 'estabulo', 'na Índia e Pérsia, o Rustam vende o elefante da Índia por 5.000');
  ok(he.vmax === Math.round(CVF.vmax * 1.4 * 3), 'Índia: 3 vezes a vida do de guerra (' + he.vmax + ')'); cvRustamVisita = _rv; delete S.npcs.rs_merc;
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'sela' }); msgs.length = 0; cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'sela' }); ok(cvDe(B).length === 2 && msgs.some(t => /conta como dois/.test(t)), 'elefante + 1 cavalo enchem o estábulo');
  /* sem tralha */
  msgs.length = 0; cvMsg(B, { a: 'barda', id: he.id, g: 'malha' }); ok(!he.barda && msgs.some(t => /não usa barda/.test(t)), 'sem barda'); B.inv.sela_s = 1; Object.assign(B, { x: cvRt(he).x, y: cvRt(he).y }); a26Msg(B, { a: 'a26equipa', id: he.id, k: 'sela_s' }); ok(!he.sela && B.inv.sela_s === 1, 'sem sela comum');
  const _r = Math.random; Math.random = () => 0.99; he.est = 'solto'; const re = cvRt(he); re.st = 'ok'; he.vida = he.vmax; cvFere(he, 'corpo', 100, 'golpe'); Math.random = _r; ok(he.vmax - he.vida === 65, 'as placas de aço tiram 35% (' + (he.vmax - he.vida) + ')');
  /* assusta a 10 casas */
  const hz = { id: 'cvz', dono: 'x', nome: 'Zé', pel: 'baio', raca: 'sela', est: 'solto', x: 0, y: 0, fol: 100, vida: 100, vinc: 0 }; L.h.cvz = hz; const rz = cvRt(hz); Object.assign(rz, { x: re.x + 9, y: re.y, st: 'ok' }); let n = 0; const _s = cvSusto; cvSusto = h => { if (h === hz) n++; return false; }; cvCargaTick(now_()); ok(n === 1, 'cavalo a 9 casas do elefante sorteia o susto'); cvSusto = _s; delete L.h.cvz;
  /* derruba no trote */
  hostOnClient('V', { t: 'hello', name: 'Vítor', cls: 'mage', lvl: 10, skin: '', ver: VERSION }); const V = S.players.V; B.cav = he.id; re.rider = 'B'; re.n = 2; Object.assign(re, { x: 400, y: 400 }); re._ex = 399; re._ey = 400; Object.assign(V, { x: 401.2, y: 400, fl: 0, downed: null }); let caiu = 0; const _f = flingPlayer; flingPlayer = p => { if (p === V) caiu++; }; cvElTick(now_());
  ok(caiu === 1 && V.knockUntil > now_(), 'no trote, quem está na frente cai'); Object.assign(V, { x: 398.8, y: 400 }); V._elCd = 0; re._ex = 399.5; re.x = 400; cvElTick(now_()); ok(caiu === 1, 'quem está atrás, não');
  re.n = 1; Object.assign(V, { x: 401.2 }); V._elCd = 0; re._ex = 399.8; cvElTick(now_()); ok(caiu === 1, 'a passo, não derruba'); flingPlayer = _f;
  /* só passo e trote */
  G.cav = { id: 'x', nivel: 4, manca: 4 }; G.cvs = { x: { pel: 'elefante:elefante' } }; const v = cavVelTopo(); ok(v <= CAVJ.vel[2] * 0.85 + 1e-9, 'só passo e trote, 15% mais lento (' + v.toFixed(2) + ')');
  ok(CAV.racas.elefante.tipo === 'asiatico' && CAV.racas.elefante_af.tipo === 'africano' && typeof elBuild === 'function' && typeof elPose === 'function' && CVRH.elefante.frase && CVRH.elefante_af.frase, 'modelo próprio e Enciclopédia dos dois');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
