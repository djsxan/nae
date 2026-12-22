/* Etapa 8, entrega 2 (v1.398.0): raças da Europa e da África (preços, vida, fôlego, susto, galope, curva, pelagens,
   Estábulo x Hano), bardas e mantas dos povos como itens (lojas, vestir no Estábulo, código e cores), Enciclopédia. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); if (m && m.t === 'npc') msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Brites', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 20000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  /* 1. tabela: no máximo 15% sobre a base */
  const lim = (a, b) => Math.abs(a / b - 1) <= 0.1501; let dentro = true; for (const k in CVR2) { if (k === 'camelo' || k === 'lhama' || (CVR2[k] || {}).elefante) continue; const R = CVRACA[k], Bs = CVRACA[R.base]; if (!lim(R.vida || 1, Bs.vida || 1) || !lim(R.susto || 1, Bs.susto || 1) || !lim(R.galope || 1, Bs.galope || 1) || !lim(R.fol || 1, 1) || !lim(R.giro || 1, 1)) dentro = false; }
  ok(dentro, 'nenhuma raça muda mais de 15% sobre a base');
  ok(CVRACA.destreiro.preco === 950 && CVRACA.frisio.preco === 850 && CVRACA.andaluz.preco === 600 && CVRACA.ponei.preco === 350 && CVRACA.berbere.preco === 650, 'preços: 950, 850, 600, 350 e 650');
  ok(CVRACA.destreiro.bardaMeia && CVRACA.frisio.bardaMeia && !CVRACA.andaluz.bardaMeia, 'destreiro e frísio sentem metade do peso da barda, como o de guerra');
  /* 2. comprar no Estábulo */
  const compra = (raca, pel) => { const s0 = L.seq; cvMsg(B, { a: 'comprar', pel: pel || 'baio', raca }); return L.seq > s0 ? L.h['cv' + L.seq] : null; };
  const hd = compra('destreiro'); ok(hd && hd.raca === 'destreiro' && hd.vmax === Math.round(CVF.vmax * CVRACA.destreiro.vida) && Math.abs(CVRACA.destreiro.vida / 1.4 - 1.15) < 1e-3, 'destreiro: 15% mais vida que o de guerra (' + (hd && hd.vmax) + ')');
  ok(Math.abs(cvFolRaca(hd) - 0.9) < 1e-9 && cvFolMax(hd) < cvFolMax({ raca: 'guerra', vinc: hd.vinc }), 'destreiro: 10% menos fôlego');
  const hf = compra('frisio', 'baio'); ok(hf && hf.pel === 'preto', 'frísio só vem preto');
  const ha = compra('andaluz', 'alazao'); ok(ha && ha.pel === 'tordilho' && ha.vmax === Math.round(CVF.vmax * 0.95), 'andaluz: tordilho, 5% menos vida');
  for (const id in L.h) if (L.h[id].dono === estOwner(B)) delete L.h[id];
  const hp = compra('ponei', 'alazao'); ok(hp && hp.pel === 'alazao' && Math.abs(cvFolRaca(hp) - 1.15) < 1e-9, 'pônei celta: 15% mais fôlego');
  const g0 = B.gold; ok(!compra('berbere') && B.gold === g0 && msgs.some(t => /não se vende no Estábulo/.test(t)), 'o berbere não se vende no Estábulo');
  sent.length = 0; cvPainel(B); const P = sent.find(m => m.t === 'cvpainel'); ok(P && P.racas.destreiro && P.racas.ponei && !P.racas.berbere, 'o painel do Estábulo lista as europeias, sem o berbere');
  /* 3. susto e galope no cliente */
  let sustos = 0; const _r = Math.random; Math.random = () => 0.45; const hfr = { raca: 'frisio', vinc: 0 }; ok(Math.abs(CVRACA.frisio.susto - 0.425) < 1e-9 && cvSusto(hfr, { st: 'ok' }, 0, 0, 'x') === false, 'frísio assusta 15% menos que o de guerra (0,425)'); Math.random = _r;
  G.cav = { id: 'x', nivel: 3, manca: 4 }; G.cvs = { x: { pel: 'baio' } }; const vs = cavVelTopo(); G.cvs.x.pel = 'baio:ponei'; const vp = cavVelTopo(); G.cvs.x.pel = 'preto:frisio'; const vf = cavVelTopo(); G.cvs.x.pel = 'preto:guerra'; const vg = cavVelTopo();
  ok(Math.abs(vp - vs * 0.9) < 1e-6 && Math.abs(vf - vg * 0.95) < 1e-6, 'galope: pônei 10% mais lento; frísio 5% mais lento que o de guerra');
  G.cvs.x.pel = 'tordilho:andaluz'; const gA = cavGiroRaca(); G.cvs.x.pel = 'baio'; ok(Math.abs(gA - 1.15) < 1e-9 && cavGiroRaca() === 1, 'andaluz vira 15% mais rápido');
  ok(cvRacaPel('baio:berbere~10').raca === 'berbere' && CAV.racas.berbere && CAV.racas.ponei.esc < CAV.racas.sela.esc && CAV.racas.frisio.pena === 1, 'desenho: cada raça tem porte (pônei menor, frísio com pelos nas patas)');
  /* 4. berbere na areia */
  const hb0 = { id: 'tb', raca: 'berbere', x: 0, y: 0 }; S.cvR.tb = { x: 10, y: 10 }; const i = 10 * MAP_W + 10, g = WORLD.ground[i]; WORLD.ground[i] = T.SAND; const kA = cvFolRaca(hb0); WORLD.ground[i] = T.GRASS; const kG = cvFolRaca(hb0); WORLD.ground[i] = g; delete S.cvR.tb;
  ok(Math.abs(kA - 1.1) < 1e-9 && kG === 1, 'berbere: 10% mais fôlego na areia');
  /* 5. Hano */
  const vis = v => { cvHanoVisita = () => v; };
  const _mv = cvHanoVisita; const n = { id: 'mar_merc', kind: 'mar_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.mar_merc = n; vis('americas'); msgs.length = 0; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'berbere' }); ok(msgs.some(t => /não trouxe cavalos|trouxe cavalo das planícies/.test(t)) && !msgs.some(t => /Mandei levar/.test(t)), 'na visita das Américas, sem berbere');
  vis('norte'); const s0 = L.seq, g1 = B.gold; sent.length = 0; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'berbere' }); const hb = L.h['cv' + L.seq];
  ok(L.seq === s0 + 1 && hb.raca === 'berbere' && B.gold === g1 - 650 && hb.est === 'estabulo', 'na visita do Nilo, o Hano vende o berbere (650) e manda ao Estábulo');
  ok(!sent.some(m => m && m.t === 'cvpainel'), 'o painel do Estábulo não abre no píer'); cvHanoVisita = _mv; delete S.npcs.mar_merc;
  ok(NPC_DIALOG.mar_merc.opts.some(o => o[1] && o[1].a === 'cvhano'), 'o Hano tem a opção de vender o berbere');
  /* 6. bardas e mantas dos povos */
  ok(TRADE.smith.sell.bd_normanda && TRADE.smith.sell.bd_polvora && TRADE.smith.sell.bd_catafracto && TRADE.st_tailor.sell.mt_templaria && TRADE.mar_merc.sell.bd_mali, 'Forja vende as bardas da Europa, a Alfaiataria as mantas, o Hano a do Mali');
  ok(LOOT.bd_normanda.price === 1500 && LOOT.bd_polvora.price === 2400 && LOOT.bd_mali.price === 300 && LOOT.mt_templaria.price === 80, 'preço pelo degrau: malha 1.500, placas 2.400, acolchoada 300; manta 80');
  ok(HIST.bd_cruzada && HIST.bd_cruzada.povo === 'cruzados' && HIST.bd_cruzada.marca === 'Real' && HIST.mt_hospitalaria.frase, 'Enciclopédia: povo, frase e marca Real');
  const h = hp; Object.assign(B, { x: st.x, y: st.y }); B.inv.bd_polvora = 1; cvMsg(B, { a: 'bdp', id: h.id, k: 'bd_polvora' });
  ok(!B.inv.bd_polvora && h.barda === 'bd_polvora' && h.bdg === 'placas' && h.tem.bdp.bd_polvora, 'a barda de placas sai da mochila e vai para o cavalo');
  ok(String(c26GearCode(h)).endsWith('.bbd_polvora.g4') && cvCores('bd_polvora')[0] === '#26344e', 'código e cores da barda do povo (' + c26GearCode(h) + ')');
  const _r2 = Math.random; Math.random = () => 0.99; h.est = 'solto'; cvRt(h).st = 'ok'; h.vida = h.vmax; cvFere(h, 'corpo', 100, 'golpe'); Math.random = _r2; ok(h.vmax - h.vida === 55, 'e protege como placas (45%)');
  cvMsg(B, { a: 'bdp', id: h.id, k: 'bd_polvora' }); ok(!h.barda && h.tem.bdp.bd_polvora, 'tirar a barda: ela fica guardada no cavalo'); cvMsg(B, { a: 'bdp', id: h.id, k: 'bd_polvora' }); ok(h.barda === 'bd_polvora', 'vestir de novo, de graça');
  msgs.length = 0; cvMsg(B, { a: 'mtp', id: h.id, k: 'mt_templaria' }); ok(!h.manta && msgs.some(t => /não tem/.test(t)), 'sem o caparazão na mochila, nada');
  B.inv.mt_templaria = 1; cvMsg(B, { a: 'mtp', id: h.id, k: 'mt_templaria' }); ok(h.manta === 'mt_templaria' && String(c26GearCode(h)).includes('.mmt_templaria'), 'o caparazão templário vai sem precisar jurar uma casa');
  const o = cvRacaPel('baio:ponei~0.mmt_templaria.bbd_polvora.g4'); ok(o.manta === 'mt_templaria' && o.barda === 'bd_polvora' && o.grau === 'placas', 'o cliente lê manta e barda do povo');
  sent.length = 0; B.inv.bd_mali = 1; cvPainel(B); const P2 = sent.find(m => m.t === 'cvpainel'); const c2 = P2 && P2.h.find(c => c.id === h.id); ok(P2 && P2.povo && P2.povo.inv.includes('bd_mali') && c2 && c2.bdp.includes('bd_polvora'), 'o painel mostra o que o cavalo guarda e o que está na mochila');
  Object.assign(B, { x: st.x + 40, y: st.y }); B.inv.bd_mali = 1; cvMsg(B, { a: 'bdp', id: h.id, k: 'bd_mali' }); ok(B.inv.bd_mali === 1, 'longe do Estábulo não veste');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
