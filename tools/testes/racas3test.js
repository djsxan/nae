/* Etapa 8, entrega 3 (v1.399.0): raças do Oriente e das planícies (Rustam por região, Hano nas Américas, limites de 15%,
   disparada do árabe, cavalo das planícies firme), bardas e mantas do Oriente e dos Lakotas, fabricação das bardas. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && (m.t === 'err' || m.t === 'npc')) msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Brites', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 30000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  /* 1. tabela */
  const lim = (a, b) => Math.abs(a / b - 1) <= 0.1501; let dentro = true; for (const k of ['arabe', 'turcomeno', 'mongol', 'japones', 'planicies']) { const R = CVRACA[k], Bs = CVRACA[R.base]; for (const f of ['vida', 'susto', 'galope', 'disp']) if (!lim(R[f] || 1, Bs[f] || 1)) dentro = false; if (!lim(R.fol || 1, 1)) dentro = false; }
  ok(dentro, 'nenhuma raça do Oriente muda mais de 15% sobre a base');
  ok(CVRACA.arabe.preco === 750 && CVRACA.turcomeno.preco === 700 && CVRACA.mongol.preco === 450 && CVRACA.japones.preco === 500 && CVRACA.planicies.preco === 550, 'preços: 750, 700, 450, 500 e 550');
  ok(Math.abs(CVRACA.arabe.disp - 1.21) < 1e-9 && Math.abs(CVRACA.arabe.vida - 0.68) < 1e-9 && Math.abs(CVRACA.turcomeno.susto - 1.1) < 1e-9 && Math.abs(CVRACA.mongol.vida - 1.15) < 1e-9 && Math.abs(CVRACA.japones.susto - 0.85) < 1e-9, 'árabe disparada +10% e vida −15%; turcomeno assusta 10% mais; mongol +15% de vida; japonês assusta 15% menos');
  /* 2. só fora do Estábulo */
  const g0 = B.gold, s0 = L.seq; cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'arabe' }); ok(L.seq === s0 && B.gold === g0, 'o árabe não se vende no Estábulo');
  sent.length = 0; cvPainel(B); const P = sent.find(m => m.t === 'cvpainel'); ok(P && !P.racas.arabe && !P.racas.planicies && !P.racas.mongol, 'o painel do Estábulo não lista as raças dos mercadores');
  /* 3. Rustam por região */
  const rn = { id: 'rs_merc', kind: 'rs_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.rs_merc = rn; const _rv = cvRustamVisita;
  cvRustamVisita = () => 'leste'; msgs.length = 0; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'arabe' }); ok(L.seq === s0 && msgs.some(t => /pônei mongol e cavalo japonês/.test(t)), 'no Extremo Oriente ele traz o pônei mongol e o cavalo japonês, não o árabe');
  npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'japones' }); const hj = L.h['cv' + L.seq]; ok(hj && hj.raca === 'japones' && hj.est === 'estabulo' && ['preto', 'baio'].includes(hj.pel), 'compra o cavalo japonês, que vai ao Estábulo');
  cvRustamVisita = () => 'sul'; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'turcomeno' }); const ht = L.h['cv' + L.seq]; ok(ht && ht.raca === 'turcomeno' && ht.pel === 'palomino', 'na Índia e Pérsia, o turcomeno dourado');
  for (const id in L.h) if (L.h[id].dono === estOwner(B)) delete L.h[id];
  cvRustamVisita = () => 'estepes'; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'arabe' }); const ha = L.h['cv' + L.seq]; ok(ha && ha.raca === 'arabe' && ha.vmax === Math.round(CVF.vmax * CVRACA.arabe.vida), 'nas estepes, o árabe (' + (ha && ha.vmax) + ' de vida)');
  cvRustamVisita = _rv; delete S.npcs.rs_merc;
  ok(NPC_DIALOG.rs_merc.opts.filter(o => o[1] && o[1].a === 'cvrustam' && !['camelo', 'elefante'].includes(o[1].r)).length === 4, 'o Rustam tem as 4 opções de cavalo (fora o camelo e o elefante)');
  /* 4. Hano nas Américas */
  const hn = { id: 'mar_merc', kind: 'mar_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.mar_merc = hn; const _hv = cvHanoVisita; cvHanoVisita = () => 'americas'; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'planicies' }); const hp = L.h['cv' + L.seq];
  ok(hp && hp.raca === 'planicies' && hp.pel === 'pampa', 'nas Américas, o Hano vende o cavalo das planícies (pampa)'); cvHanoVisita = () => 'norte'; const s1 = L.seq; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'planicies' }); ok(L.seq === s1, 'na visita do Nilo, não'); cvHanoVisita = _hv; delete S.npcs.mar_merc;
  /* 5. cliente: disparada do árabe, cavalo das planícies firme */
  G.cav = { id: 'x', nivel: 4, manca: 4 }; G.cvs = { x: { pel: 'alazao:corredor' } }; const vc = cavVelTopo(); G.cvs.x.pel = 'tordilho:arabe'; const va = cavVelTopo(); ok(Math.abs(va - vc * 1.1) < 1e-6, 'árabe: disparada 10% mais rápida que o corredor');
  ok(CVRACA.planicies.firme && typeof cavPintura === 'function' && CAV.racas.planicies.pintura, 'cavalo das planícies: firme para atirar e pintado');
  /* 6. bardas e mantas */
  ok(TRADE.rs_merc.sell.bd_mongol && TRADE.rs_merc.sell.bd_safavida && TRADE.rs_merc.sell.mt_feltro && TRADE.mar_merc.sell.bd_lakota && TRADE.mar_merc.sell.mt_penas && !TRADE.rs_merc.sell.bd_lakota, 'Rustam vende as do Oriente; o Hano, as dos Lakotas');
  ok(rotaCat(ROTA.regioes.findIndex(r => r.id === 'estepes')).sell.bd_mongol && !rotaCat(ROTA.regioes.findIndex(r => r.id === 'leste')).sell.bd_otomana, 'cada barda só na visita da sua região');
  ok(LOOT.bd_mongol.price === 700 && LOOT.bd_mameluca.price === 300 && LOOT.bd_otomana.price === 1500 && HIST.bd_japao.marca === 'Real' && HIST.mt_penas.povo === 'lakotas', 'preço pelo degrau e Enciclopédia');
  const h = ha; Object.assign(B, { x: st.x, y: st.y }); B.inv.bd_lakota = 1; cvMsg(B, { a: 'bdp', id: h.id, k: 'bd_lakota' }); ok(h.barda === 'bd_lakota' && h.bdg === 'couro' && cvRacaPel('pampa:planicies~0.bbd_lakota.g2').grau === 'couro', 'o couro pintado lakota vai no cavalo, como couro (25%)');
  /* 7. fabricar */
  ok(JSON.stringify(cvBdReceita('bd_mongol').need) === JSON.stringify({ hide: 8 }) && cvBdReceita('bd_mongol').onde === 'st_tailor' && cvBdReceita('bd_polvora').onde === 'smith' && cvBdReceita('bd_polvora').need.ore === 36, 'receita: o dobro do tronco (couro: 8 peles na Alfaiataria; placas: 36 minérios na Forja)');
  const ft = Object.values(S.npcs).find(n => n.kind === 'st_tailor'); Object.assign(B, { x: ft.x, y: ft.y + 1 }); sent.length = 0; npcAction(B, { n: ft.id, a: 'bdfaz' }); const Lf = sent.find(m => m.t === 'bdfaz');
  ok(Lf && Lf.lista.some(b => b.k === 'bd_mongol') && Lf.lista.some(b => b.k === 'bd_mali') && !Lf.lista.some(b => b.k === 'bd_polvora'), 'na Alfaiataria, a lista tem as acolchoadas e as de couro');
  B.prof = Object.assign({}, B.prof, { artesao: 99999 }); B.inv.hide = 8; npcAction(B, { n: ft.id, a: 'bdfaz', k: 'bd_mongol' }); ok(B.inv.bd_mongol === 1 && !B.inv.hide, 'fez a barda mongol com 8 peles');
  msgs.length = 0; npcAction(B, { n: ft.id, a: 'bdfaz', k: 'bd_polvora' }); ok(!B.inv.bd_polvora && msgs.some(t => /não se faz aqui/.test(t)), 'a de placas não se faz na Alfaiataria');
  ok(NPC_DIALOG.smith.opts.some(o => o[1] && o[1].a === 'bdfaz') && NPC_DIALOG.st_tailor.opts.some(o => o[1] && o[1].a === 'bdfaz'), 'Hrodgar e a alfaiate oferecem fazer barda');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
