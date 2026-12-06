/* Lista 26 (06/12): carroça pela roda de emojis (puxar, estacionar em qualquer lugar, atrelar e soltar até 2 cavalos,
   conduzir, descer = estacionar), alforje (3 tamanhos, guardar, tirar, furto) e sela (bônus de fôlego), selaria. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], falas = [];
  Net.toOne = (id, m) => { if (m) rec.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t);
  initNpcs(); estateLoad(); const H = hdRec(); const p = { id: 'k', name: 'Kael', cls: 'knight', x: 620, y: 620, inv: {}, gold: 1000, hp: 100, prof: {}, feats: {}, pk: { sz: 'armacao', sk: 'rustico' } }; S.players.k = p; H.dono = estOwner(p); H.nomeDono = 'Kael'; H.passo = 5; H.v241 = 1; hdApply();
  /* carroça parada dentro da Herdade */
  let ci = -1; for (let y = HD.box[1] + 4; y < HD.box[2] && ci < 0; y++) for (let x = hdX0(y) + 4; x < hdX1(y) - 6; x++) { let livre = true; for (let dy = -2; dy <= 2 && livre; dy++) for (let dx = -2; dx <= 4; dx++) if (!c26Livre(x + dx, y + dy)) { livre = false; break; } if (livre) { ci = y * MAP_W + x; break; } }
  H.obras.push({ o: 'carroca', i: ci }); const E = c26E(); hdApply(); const cx = ci % MAP_W, cy = Math.floor(ci / MAP_W);
  ok(ci >= 0 && S.hdObj[ci] && S.hdObj[ci][0] === 'hdcarroca', 'a carroça fica no mundo onde está estacionada');
  /* cavalos */
  const L = cvRec(); L.h.c1 = { id: 'c1', dono: estOwner(p), nomeDono: 'Kael', nome: 'Trovão', pel: 'baio', est: 'solto', x: cx + 2, y: cy + 1, fol: 100, vida: 100, vinc: 0 }; L.h.c2 = { id: 'c2', dono: estOwner(p), nomeDono: 'Kael', nome: 'Brisa', pel: 'baio', est: 'estabulo', x: cx, y: cy, fol: 100, vida: 100, vinc: 0 };
  Object.assign(p, { x: cx, y: cy + 1 }); const hd = (a, o) => hdMsg(p, Object.assign({ a }, o || {}));
  hd('esatrela'); ok(L.h.c1.atr === 1 && E.cav.length === 1 && !cvSolto(p), 'atrelar: o cavalo fica preso à carroça e deixa de ser o cavalo solto do dono');
  const r1 = cvRt(L.h.c1); ok(Math.hypot(r1.x - cx, r1.y - cy) < 2.4, 'ele fica parado na frente dela');
  r1.alvo = 'k'; r1.foge = { x: 1, y: 1 }; cvTick(now_() + 1000); ok(Math.hypot(cvRt(L.h.c1).x - cx, cvRt(L.h.c1).y - cy) < 2.4 && !cvRt(L.h.c1).alvo, 'atrelado não sai do lugar (nem com assobio, nem com susto)');
  L.h.c2.est = 'solto'; L.h.c2.x = cx + 1; L.h.c2.y = cy + 2; delete S.cvR.c2; hd('esatrela'); ok(E.cav.length === 2 && L.h.c2.atr === 1, 'segundo cavalo atrelado');
  hd('esatrela'); ok(E.cav.length === 2, 'no máximo dois'); ok(c26Max() === 4 && c26Fol() === L26.folDois, 'com dois: vai até a disparada e o fôlego gasta como sem carga');
  /* conduzir */
  hd('espuxa'); ok(E.puxa === estOwner(p) && p.cav === 'c1' && !S.hdObj[ci], 'conduzir: o dono sobe na boleia e a carroça sai do lugar');
  Object.assign(p, { x: 600, y: 560 }); cvRt(L.h.c1).x = 600; cvRt(L.h.c1).y = 560; cvTick(now_() + 2000); ok(Math.hypot(cvRt(L.h.c2).x - 600, cvRt(L.h.c2).y - 560) < 1.5, 'o segundo cavalo vai ao lado do primeiro');
  /* descer = estacionar ali, fora da Herdade */
  falas.length = 0; hostOnClient('k', { t: 'cv', a: 'desmontar' }); const cr = hd6Carroca(H);
  ok(!E.puxa && !p.cav && !hdDentro(cr.i % MAP_W, Math.floor(cr.i / MAP_W)) && Math.hypot((cr.i % MAP_W) - 600, Math.floor(cr.i / MAP_W) - 560) < 4, 'descer da boleia estaciona a carroça ali mesmo, fora da Herdade');
  ok(S.hdObj[cr.i] && S.hdObj[cr.i][0] === 'hdcarroca', 'a carroça aparece no lugar novo'); ok(E.cav.length === 2 && L.h.c1.atr && Math.hypot(cvRt(L.h.c1).x - (cr.i % MAP_W), cvRt(L.h.c1).y - Math.floor(cr.i / MAP_W)) < 2.6, 'os cavalos continuam atrelados, junto dela');
  /* soltar */
  Object.assign(p, { x: cr.i % MAP_W, y: Math.floor(cr.i / MAP_W) + 1 }); hd('essolta'); ok(E.cav.length === 1 && !L.h.c2.atr && cvSolto(p) === L.h.c2, 'soltar devolve um cavalo ao dono');
  hd('essolta'); ok(E.cav.length === 1, 'com um cavalo já solto, não solta o outro'); L.h.c2.est = 'estabulo'; hd('essolta'); ok(E.cav.length === 0 && cvSolto(p) === L.h.c1, 'guardado o primeiro, solta o segundo');
  /* puxar a pé e estacionar pela roda */
  hd('espuxa'); ok(E.puxa === estOwner(p) && !p.cav, 'sem cavalo atrelado: puxa a pé'); Object.assign(p, { x: 598, y: 556 }); hd('espuxa'); ok(!E.puxa && Math.hypot((hd6Carroca(H).i % MAP_W) - 598, Math.floor(hd6Carroca(H).i / MAP_W) - 556) < 4, 'estacionar pela roda, em qualquer lugar');
  /* montar puxando atrela */
  hd('espuxa'); const rr = cvRt(L.h.c1); rr.x = p.x + 0.5; rr.y = p.y; hostOnClient('k', { t: 'cv', a: 'montar' }); ok(p.cav === 'c1' && L.h.c1.atr === 1 && E.cav.includes('c1'), 'montar puxando a carroça atrela o cavalo'); hd('espuxa'); ok(!p.cav && !E.puxa && L.h.c1.atr, 'e ao estacionar ele fica com ela');
  /* alforje e sela */
  const st = cvEstabulo(); Object.assign(p, { x: st.x, y: st.y }); const cv = (a, o) => hostOnClient('k', Object.assign({ t: 'cv', a }, o || {}));
  cv('a26compra', { k: 'alforje_p' }); cv('a26compra', { k: 'sela_s' }); ok(p.inv.alforje_p === 1 && p.inv.sela_s === 1 && p.gold === 1000 - 140, 'o alforje pequeno e a sela simples se compram no Estábulo');
  falas.length = 0; cv('a26faz', { k: 'alforje_m' }); ok(!p.inv.alforje_m && falas.some(t => /falta/.test(t)), 'sem material não fabrica'); Object.assign(p.inv, { hide: 3, pano: 3, rope: 1 }); cv('a26faz', { k: 'alforje_m' }); ok(p.inv.alforje_m === 1 && !p.inv.hide && !p.inv.pano, 'com couro, pano e corda fabrica o alforje médio');
  const r = cvRt(L.h.c1); Object.assign(p, { x: r.x + 1, y: r.y }); const fol0 = cvFolMax(L.h.c1);
  cv('a26equipa', { id: 'c1', k: 'sela_s' }); cv('a26equipa', { id: 'c1', k: 'alforje_p' }); ok(L.h.c1.sela === 'sela_s' && L.h.c1.alf === 'alforje_p' && !p.inv.sela_s && !p.inv.alforje_p, 'sela e alforje vão para o cavalo');
  ok(cvFolMax(L.h.c1) === fol0 + 5, 'a sela simples dá +5 de fôlego'); ok(c26GearCode(L.h.c1) % 100 === 11 && c26GearCode(L.h.c1) >= 100, 'o desenho do cavalo recebe sela e alforje, e o arreio de tiro por estar atrelado');
  p.inv.log = 5; p.inv.ore = 2; cv('a26poe', { id: 'c1', k: 'log', q: 999 }); ok(L.h.c1.alfInv.log === 5 && !p.inv.log, 'guardar no alforje tira da mochila'); cv('a26tira', { id: 'c1', k: 'log', q: 2 }); ok(L.h.c1.alfInv.log === 3 && p.inv.log === 2, 'e pegar de volta');
  for (let k = 0; k < 9; k++) p.inv['x' + k] = 1; const itens = Object.keys(LOOT).filter(k => !L26.alf[k] && k !== 'hd_carta' && k !== 'log').slice(0, 9); for (const k of itens) { p.inv[k] = 1; cv('a26poe', { id: 'c1', k }); } ok(Object.keys(L.h.c1.alfInv).length === 8, 'o alforje pequeno leva 8 tipos');
  cv('a26equipa', { id: 'c1', k: 'alforje_m' }); ok(L.h.c1.alf === 'alforje_m' && p.inv.alforje_p === 1, 'trocar pelo médio devolve o pequeno'); falas.length = 0; cv('a26desequipa', { id: 'c1', k: 'alf' }); ok(L.h.c1.alf === 'alforje_m' && falas.some(t => /Esvazie/.test(t)), 'alforje com carga não sai');
  /* furto */
  const q = { id: 'z', name: 'Zed', cls: 'archer', x: r.x + 1, y: r.y, inv: {}, gold: 0, hp: 100, prof: {}, feats: {}, pk: { sz: 'armacao', sk: 'rustico' } }; S.players.z = q; let crime = 0; const _w = witnessCrime; witnessCrime = () => { crime++; }; rec.length = 0;
  hostOnClient('z', { t: 'cv', a: 'a26ver', id: 'c1' }); ok(rec.some(m => m.t === 'a26' && !m.meu && m.sela === null), 'outro jogador vê o alforje do cavalo solto (não a sela)'); hostOnClient('z', { t: 'cv', a: 'a26tira', id: 'c1', k: 'log', q: 1 }); ok(q.inv.log === 1 && crime === 1, 'pegar do alforje dos outros é furto');
  hostOnClient('z', { t: 'cv', a: 'a26poe', id: 'c1', k: 'log', q: 1 }); hostOnClient('z', { t: 'cv', a: 'a26equipa', id: 'c1', k: 'sela_s' }); ok(q.inv.log === 1 && L.h.c1.sela === 'sela_s', 'mas ele não guarda nem troca nada'); witnessCrime = _w;
  /* roda de emojis */
  G.me = { id: 'k', x: hd6Carroca(H).i % MAP_W, y: Math.floor(hd6Carroca(H).i / MAP_W) + 1, z: 0, fl: 0, inv: {}, hp: 100 }; try { G.myId = 'k'; } catch (e) { } G.hd = { eu: 'dono' }; G.cav = { id: null }; G.hdPuxa = null; G.hdCarga = { c: {}, ci: hd6Carroca(H).i, cav: ['c1'] }; G.cvs = { c1: { x1: G.me.x + 1, y1: G.me.y, meu: true, pel: 'baio~11' } };
  const R = c26RodaItens().map(e => e.k); ok(R.includes('c26puxa') && R.includes('c26solta') && R.includes('a26abre'), 'roda perto da carroça: conduzir, soltar o cavalo, alforje e sela'); ok(c26RodaItens().find(e => e.k === 'c26puxa').n === 'Conduzir a carroça', 'com cavalo atrelado o nome é Conduzir');
  G.hdPuxa = { id: G.myId, n: 0 }; ok(c26RodaItens().some(e => e.k === 'c26para'), 'puxando: Estacionar a carroça aqui'); env.length = 0; c26RodaFaz('c26para'); ok(env.some(m => m.t === 'hd' && m.a === 'espuxa'), 'a roda manda o pedido');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
