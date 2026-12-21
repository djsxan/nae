/* Raças e tralha dos cavalos (v1.359.0): comprar por raça e preço, vida por raça, cavalos antigos viram de sela, manta só para
   quem jurou uma casa, barda livre para todos (etapa 8), barda de malha tira 35% do dano, sela de guerra existe na selaria, de guerra
   assusta menos, alforje do de tiro 50% maior, de tiro na carroça não cansa a mais, raça e tralha no que vai para o desenho,
   selvagens de sela ou corredores; no cliente, a leitura da pelagem e a velocidade por raça. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 5000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  /* 1. comprar por raça */
  cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'guerra' }); const hg = L.h['cv' + L.seq];
  ok(hg && hg.raca === 'guerra' && B.gold === 5000 - 900, 'cavalo de guerra custa 900 (' + B.gold + ')');
  ok(hg.vmax === Math.round(CVF.vmax * 1.4) && hg.vida === hg.vmax, 'de guerra tem 40% mais vida (' + hg.vmax + ')');
  cvMsg(B, { a: 'comprar', pel: 'alazao', raca: 'corredor' }); const hc = L.h['cv' + L.seq];
  ok(hc.raca === 'corredor' && B.gold === 5000 - 900 - 650 && hc.vmax === Math.round(CVF.vmax * 0.8), 'corredor custa 650 e tem 20% menos vida');
  cvMsg(B, { a: 'comprar', pel: 'tordilho', raca: 'tiro' }); const ht = L.h['cv' + L.seq];
  ok(ht.raca === 'tiro' && B.gold === 5000 - 900 - 650 - 550, 'de tiro custa 550');
  const g0 = B.gold; B.gold = 300; cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'guerra' }); ok(B.gold === 300, 'sem ouro não compra'); B.gold = g0;
  ok(CAVJ.preco === 400, 'o preço de base volta a 400 depois da compra');
  /* 2. cavalo antigo vira de sela */
  L.h.velho = { id: 'velho', dono: estOwner(B), nome: 'Velho', pel: 'preto', est: 'estabulo', x: 0, y: 0, fol: 100, vida: 100, vinc: 0 }; cvMigra(L.h.velho);
  ok(L.h.velho.raca === 'sela' && L.h.velho.vmax === CVF.vmax, 'cavalo antigo vira de sela, vida de sempre'); delete L.h.velho;
  /* 3. painel leva raças e tralha */
  sent.length = 0; cvPainel(B); const P = sent.find(m => m.t === 'cvpainel');
  ok(P && P.racas && P.racas.tiro.preco === 550 && P.trl && P.trl.barda === 1500 && P.h.some(c => c.raca === 'guerra'), 'painel do Estábulo mostra raças, preços e a raça de cada cavalo');
  /* 4. manta: só com casa */
  msgs.length = 0; cvMsg(B, { a: 'manta', id: hg.id }); ok(!hg.manta && msgs.some(t => /lealdade/.test(t)), 'sem casa não compra manta');
  hRec().vow = hRec().vow || {}; hRec().vow[estOwner(B)] = 'draemor'; const g1 = B.gold; cvMsg(B, { a: 'manta', id: hg.id });
  ok(hg.manta === 'draemor' && B.gold === g1 - 40, 'jurado à Draemor, a manta custa 40 e leva a casa');
  cvMsg(B, { a: 'manta', id: hg.id }); ok(!hg.manta && B.gold === g1 - 40, 'tirar a manta é de graça'); cvMsg(B, { a: 'manta', id: hg.id }); ok(hg.manta === 'draemor' && B.gold === g1 - 40, 'vestir de novo é de graça');
  /* 5. barda: livre para todos (etapa 8); sem degrau, a de malha */
  ok(cvPodeBarda({ cls: 'mage', name: 'Zé' }) && cvPodeBarda(B), 'barda: qualquer um pode (etapa 8)');
  const g2 = B.gold; cvMsg(B, { a: 'barda', id: hg.id }); ok(hg.barda === 'draemor' && B.gold === g2 - 1500, 'Cavaleiro compra barda por 1.500, com a casa');
  /* 6. o que vai para o desenho */
  hg.sela = 'sela_g'; const cod = String(c26GearCode(hg)); ok(cod === '30.mdraemor.bdraemor', 'código da tralha: sela de guerra, manta e barda (' + cod + ')');
  ok(cvPelR(hg) === 'baio:guerra' && cvPelR({ pel: 'preto' }) === 'preto', 'a pelagem leva a raça (a de sela fica como antes)');
  const o = cvRacaPel('baio:guerra~30.mdraemor.bdraemor'); ok(o.raca === 'guerra' && o.cod === 30 && o.manta === 'draemor' && o.barda === 'draemor', 'o cliente lê raça, sela, manta e barda');
  ok(cvRacaPel('alazao~12').cod === 12 && cvRacaPel('alazao').raca === 'sela', 'pelagem antiga continua lida');
  ok(L26.sela.sela_g && L26.sela.sela_g.preco === 260 && LOOT.sela_g, 'sela de guerra na selaria, 260');
  /* 7. barda tira 35% do dano */
  hg.est = 'solto'; const r = cvRt(hg); r.st = 'ok'; hg.vida = hg.vmax; const _r = Math.random; Math.random = () => 0.99; cvFere(hg, 'corpo', 20, 'golpe'); Math.random = _r;
  ok(hg.vmax - hg.vida === 13, 'com barda, 20 de dano vira 13 (' + (hg.vmax - hg.vida) + ')');
  /* 8. de guerra assusta metade das vezes */
  let sg = 0, ss = 0; const hs = { raca: 'sela', vinc: 0 }; Math.random = () => 0.6; sg = cvSusto(hg, { st: 'ok' }, 0, 0, 'x') ? 1 : 0; Math.random = _r; ok(sg === 0, 'de guerra: o sorteio acima da metade não assusta');
  /* 9. alforje do de tiro 50% maior */
  ht.alf = 'alforje_p'; ht.alfInv = {}; ht.est = 'solto'; Object.assign(B, { x: cvRt(ht).x + 0.5, y: cvRt(ht).y }); sent.length = 0; a26Msg(B, { a: 'a26ver', id: ht.id }); const A = sent.find(m => m.t === 'a26');
  ok(A && A.cap === 12, 'alforje pequeno no de tiro: 12 tipos em vez de 8 (' + (A && A.cap) + ')'); ok(L26.alf.alforje_p.cap === 8, 'a capacidade do alforje volta ao normal');
  /* 10. selvagens */
  let rs = new Set(); if (typeof svNasce === 'function') for (let k = 0; k < 30; k++) { const h = svNasce(0); rs.add(h.raca); delete L.h[h.id]; }
  ok(rs.size === 2 && rs.has('sela') && rs.has('corredor'), 'selvagens nascem de sela ou corredores');
  /* 11. lista enviada ao jogo leva a raça e a tralha */
  B.cav = null; hg.est = 'solto'; Object.assign(B, { x: cvRt(hg).x, y: cvRt(hg).y }); sent.length = 0; S.cvEnv = 0; cvTick(Date.now() + 5000); const lv = sent.filter(m => m.t === 'cvs').pop(); const row = lv && lv.l.find(c => c[0] === hg.id);
  ok(row && row[1] === 'baio:guerra' && String(row[17]).includes('.bdraemor'), 'a lista dos cavalos leva raça e barda');
  /* 12. cliente: velocidade */
  G.cav = { id: 'x', nivel: 3, manca: 4 }; G.cvs = { x: { pel: 'baio:corredor' } }; const vc = cavVelTopo(); G.cvs.x.pel = 'baio'; const vs = cavVelTopo(); G.cvs.x.pel = 'baio:tiro'; const vt = cavVelTopo(); G.cvs.x.pel = 'baio:guerra~0.bdraemor'; const vg = cavVelTopo(); G.cvs.x.pel = 'baio~0.bdraemor'; const vb = cavVelTopo();
  ok(Math.abs(vc - vs * 1.1) < 1e-6, 'corredor: disparada 10% mais rápida (' + vc.toFixed(2) + ' x ' + vs + ')');
  ok(Math.abs(vt - CAVJ.vel[3] * 0.9) < 1e-6, 'de tiro: sem disparada e 10% mais lento (' + vt.toFixed(2) + ')');
  ok(Math.abs(vg - vs * 0.95 * 0.96) < 1e-6 && Math.abs(vb - vs * 0.92) < 1e-6, 'barda de malha: de sela fica 8% mais lento, o de guerra sente metade (4%) além dos 5% do galope');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
