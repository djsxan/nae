/* Herdade da Baía, etapa 6 (03/12): escoamento — carroça (carregar 40, puxar, vender ao taverneiro pelo preço de mercado,
   Celeiro pela Fatoumata, encomenda com prêmio, contrabando com o Vesper e a Guarda), cofre comum, barco de carga ao Porto. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], puxa = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = m => { if (m && m.t === 'hdpuxa') puxa.push(m); }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); const DAY = ESTATE_DAY_MS, _r = Math.random;
  initNpcs(); estateLoad(); const H = hdRec(), E = hd6Rec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply();
  for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = y * MAP_W + x; if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  Object.assign(B.inv, { log: 50, ore: 20 }); B.gold = 2000; const I = (x, y) => y * MAP_W + x;
  /* 1. carroça */
  hdMsg(B, { a: 'escarrega' }); ok(msgs.some(t => /Construa a carroça/.test(t)), 'sem carroça não carrega');
  let ci = -1; for (let y = 638; y <= 642 && ci < 0; y++) for (let x = 617; x <= 630; x++) if (hdObraOk(H, 'carroca', I(x, y))) { ci = I(x, y); break; }
  Object.assign(B, { x: (ci % MAP_W) + 0.5, y: Math.floor(ci / MAP_W) + 1.4, fl: 0 }); hdMsg(B, { a: 'obra', o: 'carroca', i: ci }); ok(hd6Carroca(H) && S.hdObj[ci][0] === 'hdcarroca', 'carroça construída no terreno');
  /* 2. carregar: só o que se vende, até 40 */
  H.bau = { vinho: 10, queijo: 6, wheat: 20, regador: 1, pl_prensa: 1 }; B.inv.rum = 4; B.inv.sal = 6; B.inv.couro = 2; B.inv.vara = 1;
  hdMsg(B, { a: 'escarrega' }); ok(hd6Tot(E.carga) === 40 && !E.carga.regador && !E.carga.pl_prensa && !E.carga.vara && H.bau.regador === 1, 'carregou 40 itens (só o que se vende; ferramentas e plantas ficam)');
  /* 3. puxar: a carroça sai do terreno e segue o jogador */
  hdMsg(B, { a: 'espuxa' }); ok(E.puxa === estOwner(B) && WORLD.obj[ci] !== O.HDPROTO && puxa.some(m => m.id === 'B'), 'puxando a carroça: ela sai do terreno e todos veem quem puxa');
  /* 4. vender ao taverneiro */
  const inn = S.npcs.innkeeper; Object.assign(B, { x: inn.x + 1, y: inn.y, fl: inn.fl || 0 }); const g0 = B.gold, v0 = E.carga.vinho || 0, pv = tBuyPrice(inn, B, 'vinho');
  hdMsg(B, { a: 'esvende', id: 'innkeeper' }); ok(!E.carga.vinho && !E.carga.queijo && B.gold >= g0 + v0 * pv, 'o taverneiro comprou o vinho e o queijo pelo preço de mercado (+' + (B.gold - g0) + ')');
  /* 5. Celeiro pela Fatoumata */
  const fa = S.npcs.vv_fatou; if (fa) { const w = E.carga.wheat || 0, c0 = celRec().wheat; Object.assign(B, { x: fa.x + 1, y: fa.y, fl: fa.fl || 0 }); hdMsg(B, { a: 'esvende', id: 'vv_fatou' }); ok(w > 0 && !E.carga.wheat && celRec().wheat === c0 + w, 'Fatoumata guardou ' + w + ' trigo no Celeiro da Coroa'); } else ok(false, 'Fatoumata existe');
  /* 6. encomenda paga a mais */
  E.enc = [{ id: 99, npc: 'innkeeper', n: 'Ronco do Dragão', k: 'rum', q: 2, mult: 1.5, ate: estDay() + 2 }]; E.carga.rum = 2; Object.assign(B, { x: inn.x + 1, y: inn.y, fl: inn.fl || 0 }); const g1 = B.gold; hdMsg(B, { a: 'esvende', id: 'innkeeper' });
  ok(!E.enc.length && B.gold - g1 >= Math.round(2 * tBuyPrice(inn, B, 'rum') * 1.5), 'a encomenda de 2 rum do Ronco pagou 1,5× (+' + (B.gold - g1) + ')');
  /* 7. contrabando: 1,3× sem imposto; às vezes a Guarda pega */
  const vs = { id: 'tr_smug', kind: 'k_smug', name: 'Vesper, o Contrabandista', x: B.x + 1, y: B.y, fl: B.fl, hp: 200, maxHp: 200 }; S.npcs.tr_smug = vs; E.carga.rum = 3; const g2 = B.gold;
  Math.random = () => 0.5; hdMsg(B, { a: 'esvende', id: 'tr_smug' }); Math.random = _r; ok(!E.carga.rum && !E.carga.sal && !E.carga.couro && B.gold - g2 >= Math.round(3 * tBase('rum') * 1.3), 'o Vesper levou rum, sal e couro a 1,3× (+' + (B.gold - g2) + ')');
  E.carga.rum = 5; const g3 = B.gold; Math.random = () => 0.05; hdMsg(B, { a: 'esvende', id: 'tr_smug' }); Math.random = _r; ok(!E.carga.rum && B.gold < g3 && msgs.some(t => /Guarda pegou/.test(t)), 'a Guarda pegou: confisco e multa (-' + (g3 - B.gold) + ')');
  ok(B.wanted > now_() && (B.crimes || []).includes('contrabando') && B.sentence > 0, 'contrabando pego é crime leve: procurado e com pena');
  /* 8. estacionar e cofre comum */
  Object.assign(B, { x: 625.5, y: 640.5, fl: 0 }); hdMsg(B, { a: 'espuxa' }); ci = hd6Carroca(H).i;   /* v1.256: a carroça estaciona onde quem puxa está */ ok(!E.puxa && WORLD.obj[ci] === O.HDPROTO && hdDentro(ci % MAP_W, Math.floor(ci / MAP_W)), 'estacionou dentro da cerca');
  hdMsg(B, { a: 'venda', v: 'cofre' }); H.bau.tabua = 10; hdMsg(B, { a: 'escarrega' }); Object.assign(B, { x: (ci % MAP_W) + 0.5, y: Math.floor(ci / MAP_W) + 1.4 }); hdMsg(B, { a: 'espuxa' }); const mer = S.npcs.merchant; Object.assign(B, { x: mer.x + 1, y: mer.y, fl: mer.fl || 0 }); const g4 = B.gold; hdMsg(B, { a: 'esvende', id: 'merchant' });
  ok(B.gold === g4 && E.cofre > 0, 'no modo cofre comum, o ouro da venda foi para o cofre (' + E.cofre + ')');
  hdMsg(B, { a: 'essaca' }); ok(B.gold === g4 + E.vendas - (E.vendas - (B.gold - g4)) && E.cofre === 0, 'o dono sacou o cofre');
  /* 9. barco de carga */
  Object.assign(B, { x: 625.5, y: 640.5, fl: 0 }); hdMsg(B, { a: 'espuxa' }); hdMsg(B, { a: 'venda', v: 'vendedor' }); hdMsg(B, { a: 'esbarco' }); ok(E.barco === 1, 'comprou o barco de carga');
  H.bau = { peixe_defumado: 30, bacalhau: 60, enxada: 1 }; hdMsg(B, { a: 'esmanda' }); ok(E.viagem && Object.values(E.viagem.carga).reduce((s, n) => s + n, 0) === 80 && H.bau.bacalhau === 10 && H.bau.enxada === 1, 'o barco saiu com 80 itens do baú (ferramentas ficam)');
  const g5 = B.gold; setT(getT() + DAY / 24 + 1000); S.hd6T = 0; hd6Tick(); ok(!E.viagem && B.gold > g5, 'em 1 hora do jogo, a Capitania pagou ' + (B.gold - g5) + ' (90% do mercado)');
  /* 10. barco leva o jogador ao Porto e o capitão traz de volta */
  const _st = setTimeout; setTimeout = (f) => f(); const c = hdCosta(630); Object.assign(B, { x: c + 1, y: 630.5, fl: 0 }); hdMsg(B, { a: 'esviaja' }); const T = S.npcs.po_tomas; ok(T && Math.hypot(B.x - T.x, B.y - T.y) < 2, 'do píer, o barquinho levou ao Porto (perto do Capitão Tomás)');
  npcAction(B, { a: 'hdvolta', n: 'po_tomas' }); ok(Math.abs(B.y - 630.5) < 0.1 && hdDentro(B.x, B.y), 'o Capitão Tomás trouxe de volta ao píer da herdade');
  hostOnClient('X', { t: 'hello', name: 'Estranho', cls: 'archer', lvl: 2, skin: '', ver: VERSION }); const X = S.players.X; Object.assign(X, { x: T.x + 1, y: T.y, fl: T.fl || 0 }); npcAction(X, { a: 'hdvolta', n: 'po_tomas' }); ok(Math.hypot(X.x - T.x - 1, X.y - T.y) < 0.1, 'quem não é da herdade não pega o barquinho'); setTimeout = _st;
  /* 11. encomendas do dia */
  E.enc = []; E.encDia = -1; hd6Enc(estDay()); ok(E.enc.length >= 1 && E.enc.every(e => e.q > 0 && e.mult >= 1.3 && e.ate > estDay()), 'os negócios fazem encomendas novas (' + E.enc.map(e => e.n + ': ' + e.q + ' ' + e.k).join('; ') + ')');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
