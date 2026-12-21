/* Etapa 8, entrega 1 (v1.397.0): bardas em 4 degraus (preço, dano, velocidade, de guerra sente metade, migração da barda
   antiga para malha, código da tralha), barda livre e sem desgaste, sela sem estribo (selaria, fôlego, queda 50% mais fácil),
   investida a cavalo (galope ou disparada, lança de uma mão, +30%, fôlego do cavalo, 6 s, nada a pé, a passo, com alabarda
   ou na justa) e as poses do cliente (arqueiro montado, escudo grande). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Brites', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 10000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  cvMsg(B, { a: 'comprar', pel: 'baio', raca: 'sela' }); const h = L.h['cv' + L.seq]; cvMsg(B, { a: 'comprar', pel: 'preto', raca: 'guerra' }); const hg = L.h['cv' + L.seq];
  /* 1. bardas em 4 degraus, livres */
  ok(Object.keys(CVBD).join() === 'acolch,couro,malha,placas' && CVBD.acolch.preco === 300 && CVBD.couro.preco === 700 && CVBD.malha.preco === 1500 && CVBD.placas.preco === 2400, 'quatro degraus: 300, 700, 1.500 e 2.400');
  let g0 = B.gold; cvMsg(B, { a: 'barda', id: h.id, g: 'acolch' }); ok(h.barda === 'coroa' && h.bdg === 'acolch' && B.gold === g0 - 300, 'uma maga sem casa compra a acolchoada (300), nas cores da Coroa');
  g0 = B.gold; cvMsg(B, { a: 'barda', id: h.id, g: 'placas' }); ok(h.bdg === 'placas' && B.gold === g0 - 2400 && cvBdTem(h).acolch && cvBdTem(h).placas, 'compra a de placas e guarda a acolchoada');
  g0 = B.gold; cvMsg(B, { a: 'barda', id: h.id, g: 'acolch' }); ok(h.bdg === 'acolch' && B.gold === g0, 'trocar para uma que já tem é de graça');
  cvMsg(B, { a: 'barda', id: h.id, g: 'acolch' }); ok(!h.barda && B.gold === g0, 'tocar na que está vestida tira a barda');
  B.gold = 100; cvMsg(B, { a: 'barda', id: h.id, g: 'couro' }); ok(!cvBdTem(h).couro && msgs.some(t => /700/.test(t)), 'sem ouro não compra a de couro'); B.gold = 10000;
  /* 2. dano por degrau e sem desgaste */
  const _r = Math.random; Math.random = () => 0.99; h.est = 'solto'; const r = cvRt(h); r.st = 'ok'; const fere = g => { cvMsg(B, { a: 'barda', id: h.id, g }); if (!h.barda) cvMsg(B, { a: 'barda', id: h.id, g }); h.vida = h.vmax; cvFere(h, 'corpo', 100, 'golpe'); return h.vmax - h.vida; };
  const d = { acolch: fere('acolch'), couro: fere('couro'), malha: fere('malha'), placas: fere('placas') }; Math.random = _r;
  ok(d.acolch === 85 && d.couro === 75 && d.malha === 65 && d.placas === 55, 'cada degrau tira 15, 25, 35 e 45% do dano (' + JSON.stringify(d) + ')');
  ok(!('gasta' in h) && cvBdTem(h).placas && h.bdg === 'placas', 'a barda não gasta com os golpes');
  /* 3. código da tralha e leitura do cliente */
  ok(String(c26GearCode(h)).endsWith('.bcoroa.g4'), 'placas vão no código (' + c26GearCode(h) + ')');
  cvMsg(B, { a: 'barda', id: h.id, g: 'malha' }); ok(String(c26GearCode(h)).endsWith('.bcoroa'), 'a de malha fica com o código antigo (' + c26GearCode(h) + ')');
  ok(cvRacaPel('baio~0.bcoroa.g1').grau === 'acolch' && cvRacaPel('baio~0.bcoroa').grau === 'malha' && cvRacaPel('baio~0').grau == null, 'o cliente lê o degrau; sem degrau é malha');
  /* 4. migração: barda antiga vira malha */
  L.h.velho = { id: 'velho', dono: estOwner(B), nome: 'Velho', pel: 'preto', raca: 'sela', est: 'estabulo', x: 0, y: 0, fol: 100, vida: 100, vinc: 0, tem: { barda: 1 }, barda: 'draemor' }; cvMigra(L.h.velho);
  ok(L.h.velho.bdg === 'malha' && L.h.velho.tem.bd.malha && String(c26GearCode(L.h.velho)).endsWith('.bdraemor'), 'cavalo com a barda de antes fica com a de malha, igual no desenho'); delete L.h.velho;
  /* 5. velocidade: 2, 4, 8, 10%; de guerra sente metade */
  G.cav = { id: 'x', nivel: 3, manca: 4 }; G.cvs = { x: { pel: 'baio' } }; const v0 = cavVelTopo(), vel = (p) => { G.cvs.x.pel = p; return cavVelTopo(); };
  ok(Math.abs(vel('baio~0.bcoroa.g1') - v0 * 0.98) < 1e-6 && Math.abs(vel('baio~0.bcoroa.g2') - v0 * 0.96) < 1e-6 && Math.abs(vel('baio~0.bcoroa') - v0 * 0.92) < 1e-6 && Math.abs(vel('baio~0.bcoroa.g4') - v0 * 0.9) < 1e-6, 'de sela: 2, 4, 8 e 10% mais lento');
  const vg0 = vel('baio:guerra'); ok(Math.abs(vel('baio:guerra~0.bcoroa.g4') - vg0 * 0.95) < 1e-6 && Math.abs(vel('baio:guerra~0.bcoroa.g1') - vg0 * 0.99) < 1e-6, 'de guerra: placas 5%, acolchoada 1%');
  /* 6. sela sem estribo */
  ok(L26.sela.sela_n && L26.sela.sela_n.preco === 50 && L26.sela.sela_n.fol === 5 && LOOT.sela_n && LOOT.sela_n.price === 50, 'sela sem estribo na selaria: 50, +5 de fôlego');
  ok(typeof HIST === 'undefined' || (HIST.sela_n && HIST.sela_n.marca === 'Real'), 'sela sem estribo na Enciclopédia, marca Real');
  h.sela = 'sela_n'; ok(String(c26GearCode(h)).startsWith('40'), 'código da sela sem estribo (' + c26GearCode(h) + ')');
  let caiu = 0; const _c = cvCai; cvCai = () => { caiu++; }; r.n = 3; h.vida = h.vmax; Math.random = () => 0.5; cvFere(h, 'FE', 1, 'golpe'); const c1 = caiu; h.sela = 'sela_s'; h.vida = h.vmax; cvFere(h, 'FE', 1, 'golpe'); const c2 = caiu - c1; Math.random = _r; cvCai = _c; r.n = 0;
  ok(c1 === 1 && c2 === 0 && Math.abs(CVF.quedaGolpe - 0.4) < 1e-9, 'sem estribo cai 50% mais fácil (0,6 contra 0,4): no sorteio de 0,5 cai, com estribo não');
  let ds = []; const _s = CVV.derruba.slice(); h.sela = 'sela_n'; cvCom(CVV, {}, () => { }); const fn = cvSusto; ok(CVV.derruba.join() === _s.join(), 'a tabela da queda volta ao normal');
  /* 7. investida */
  hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const K = S.players.K; K.inv.wp_spear = 1; K.wpn = 'spear'; K.eq = Object.assign(K.eq || {}, { armas: ['wp_spear'] }); K.sheathed = false;
  const hk = Object.assign({}, h, { id: 'cvK', dono: estOwner(K), sela: 'sela_s', barda: null, fol: 100 }); L.h.cvK = hk; const rk = cvRt(hk); K.cav = 'cvK'; rk.rider = 'K'; K.atk = { k: 'stab' };
  ok(ivcLanca('spear') && !ivcLanca('halberd') && !ivcLanca('sword'), 'lança de uma mão conta; alabarda e espada não');
  const base = () => { K._invT = 0; K._invAtk = null; }; rk.n = 3; base(); ok(ivcGolpe(K) === 1.3, 'no galope, a lança bate 30% a mais');
  ok(Math.abs(hk.fol - (100 - 2 * Math.abs(CAVJ.fol.d[3]))) < 1e-6, 'a investida gasta do cavalo o fôlego de 2 s de galope (' + hk.fol + ')');
  ok(ivcGolpe(K) === 1.3, 'o mesmo golpe vale para todos os alvos que pegar'); K.atk = { k: 'stab' }; ok(ivcGolpe(K) === 1, 'o golpe seguinte, antes de 6 s, não tem investida');
  K._invT = now_() - 1; K.atk = { k: 'stab' }; rk.n = 4; ok(ivcGolpe(K) === 1.3, 'depois de 6 s volta, também na disparada');
  K.atk = { k: 'stab' }; base(); rk.n = 2; ok(ivcGolpe(K) === 1, 'a trote, nada'); rk.n = 3; K.ju = 1; ok(ivcGolpe(K) === 1, 'na justa, nada'); K.ju = 0;
  K.wpn = 'halberd'; K.inv.wp_halberd = 1; base(); ok(ivcGolpe(K) === 1, 'com alabarda (duas mãos), nada'); K.wpn = 'spear'; K.cav = null; base(); ok(ivcGolpe(K) === 1, 'a pé, nada'); K.cav = 'cvK';
  /* o gancho no roll: dano médio sobe 30% */
  Math.random = () => 0.5; base(); K.atk = { k: 'stab' }; rk.n = 3; const dI = roll(K, 1).dmg; K.atk = { k: 'stab' }; const dN = roll(K, 1).dmg; Math.random = _r;
  ok(Math.abs(dI / dN - 1.3) < 0.02, 'no golpe de verdade, o dano sobe 30% (' + dI.toFixed(1) + ' x ' + dN.toFixed(1) + ')');
  /* 8. cliente: arqueiro montado vira na sela; tiro só para arqueiro puxando */
  ok(cavTiro({ cls: 'knight' }, false, 0, 0, 2, 0) === null && cavTiro({ cls: 'archer', bowDrawT: 0 }, false, 0, 0, 2, 0) === null, 'sem arco puxado, sem pose de tiro');
  const tp = cavTiro({ cls: 'archer', bowDrawT: performance.now() - 5000, srvDir: 6 }, false, 0, 0, 2, performance.now()); ok(tp && tp.f === 2 && tp.fd === 6, 'arqueiro com a corda puxada: pose cheia, mira para o rumo mandado (' + JSON.stringify(tp) + ')');
  ok(CVR.giraTronco > 1 && CVR.giraTronco <= 1.6, 'tronco gira até ~90°');
  ok(cavEscGrande({ lk: 'knight:iron~e' + ESC_IT.esc_aspis.n + ':x' }) && cavEscGrande({ lk: 'knight:iron~e' + ESC_IT.esc_scutum.n }) && !cavEscGrande({ lk: 'knight:iron:x' }) && !cavEscGrande({ lk: 'knight:iron~e' + ESC_IT.esc_broquel.n }), 'áspis e scutum vão de lado; o médio e o broquel ficam no braço');
  ok(cavRiderVisual({ cls: 'knight', skin: 'iron', escu: ESC_IT.esc_aspis.n }).skin.includes('~e' + ESC_IT.esc_aspis.n), 'o escudo equipado vai para o cavaleiro montado');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
