/* Lista 31 (10/12): carroça sem ataque, baús por volume e itens da esteira, fonte só gira com máquina trabalhando,
   doméstica contratada sem casa na cidade (mora na Herdade e segue), ordens aos trabalhadores da Herdade, estrada com vão. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); env.push(m); }; Net.toAll = m => env.push(m); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; HD9.semTeto = 1;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply();
  Object.assign(B.inv, { log: 300, ore: 100 }); B.gold = 2000;
  const d0 = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d0 + ESTATE_DAY_MS, 1, true); let hora = 12; empHour = () => hora;
  try {
  /* 1. carroça: quem conduz, puxa ou vai de carona não ataca */
  let golpes = 0; const _ps = playerStrike; playerStrike = function () { golpes++; };
  S.cvCar[B.id] = { h: 'X', l: 1 }; hostOnClient('B', { t: 'atk', k: 'slashR', a: 0, c: 0 }); ok(golpes === 0 && cvConduz(B), 'de carona na carroça, o clique não ataca');
  delete S.cvCar[B.id]; const R6 = hd6Rec(); const puxa0 = R6.puxa; R6.puxa = estOwner(B); hostOnClient('B', { t: 'atk', k: 'slashR', a: 0, c: 0 }); ok(golpes === 0, 'puxando ou conduzindo a carroça, o clique não ataca');
  R6.puxa = puxa0; hostOnClient('B', { t: 'atk', k: 'slashR', a: 0, c: 0 }); ok(golpes === 1, 'sem a carroça, o golpe volta a sair'); playerStrike = _ps;

  /* 2. itens da esteira e baú por volume */
  ok(l31Idx('vinho') !== l31Idx('farinha') && l31Idx('px_robalo') !== l31Idx('bread') && l31Idx('queijo') !== l31Idx('manteiga'), 'vinho, farinha, peixe, pão, queijo e manteiga têm formas diferentes');
  ok(l31Idx('coisa_que_nao_existe') === L31_OUTRO, 'item sem forma própria vira caixote');
  ok([0, 1, 9, 10, 39, 40, 99, 100, 500].map(l31Nivel).join('') === '011223344', 'níveis do baú: vazio, pouco, meio, cheio, transbordando');
  const bau = { t: 'entrada', bau: { farinha: 3, vinho: 30 } }, v = hd4BauV(bau); ok(Math.floor(v / 10000) === l31Idx('vinho') && Math.floor(v / 1000) % 10 === 2, 'o baú mostra o item que mais tem (vinho) e o nível (meio)');
  { let gira = true; for (let nv = 1; nv <= 4; nv++) for (let d = 0; d < 4; d++) for (const pr of [0, 15, 39]) if ((Math.floor((pr * 10000 + nv * 1000 + d * 10) / 10) & 3) !== d) gira = false; ok(gira, 'o nível e o item do baú não mudam para onde ele está virado'); }
  ok(hd4BauV({ t: 'esteira', it: 'vinho' }) === 0 && hd4BauV({ t: 'saida', bau: {} }) === 0, 'esteira não tem nível; baú vazio fica fechado');
  ok((Math.floor((v + 20) / 10) & 3) === 2 && (Math.floor((v + 30) / 10) & 3) === 3, 'o giro do baú continua certo com o nível somado');

  /* 3. fonte só gira com máquina trabalhando */
  const Q = hd4Rec(); Q.p.length = 0; const ri = I(628, 640); Q.p.push({ id: 1, t: 'roda', i: ri, d: 0 }, { id: 2, t: 'mo', i: I(631, 636), d: 0 });
  hd4Redes(); const roda = Q.p[0], mo = Q.p[1]; roda.rede = roda.rede || { forca: 10, k: 1 }; mo.rede = mo.rede || roda.rede; if (!(mo.rede.forca > 0)) mo.rede.forca = 10;
  const _rd = hd4Redes; hd4Redes = () => { roda.rede = roda.rede || { forca: 10, k: 1 }; mo.rede = roda.rede; roda.rede.forca = 10; roda.rede.k = 1; };
  hd4Passo(0.2); ok(!mo.on && !roda.on, 'com força mas sem nada para moer, a roda e a mó ficam paradas');
  mo.in = { grao: 5 }; hd4Passo(0.2); ok(mo.on === 1 && roda.on === 1, 'com grão na mó, a mó trabalha e a roda gira');
  hd4Redes = _rd; Q.p.length = 0;

  /* 4. doméstica sem casa na cidade: mora na Herdade e já segue */
  const ag = S.npcs.agent; ok(!!ag, 'Mestre Farid na agência');
  Object.assign(B, { x: ag.x + 1, y: ag.y, fl: 0, fb: -1 }); const key = estOwner(B); ok(!rentalOf(B), 'Bartolina não tem casa na cidade');
  const C = empCands().find(c => c.role !== 'seg'); hostOnClient('B', { t: 'emp', a: 'hire', i: C.i }); const r = empLoad()[key];
  ok(r && r.home === 'hd' && r.mode === 'follow', 'contratada sem casa na cidade: a casa dela é a Herdade e ela já segue (' + (r && r.home) + ', ' + (r && r.mode) + ')');
  const en = r && S.npcs[empNid(r)]; ok(!!en && dist(en.x, en.y, B.x, B.y) < 3.5 && (en.fl || 0) === 0, 'ela aparece do lado de quem contratou, na agência (' + (en ? [en.x, en.y, en.fl, B.x, B.y].map(q => +(+q).toFixed(1)) : 'sem npc') + ')');
  ok(msgs.some(t => /seguindo você/.test(t) && /Herdade da Baía/.test(t)), 'o aviso diz que ela já segue e que a casa é a Herdade');

  /* 5. trabalhadores da Herdade: ordens direto com eles */
  hdMsg(B, { a: 'domcontrata', k: 0 }); const D = hd12Rec(), w = D.l[0]; ok(!!w, 'trabalhador contratado no quadro');
  env.length = 0; hdMsg(B, { a: 'domver', id: w.id }); const pv = env.find(m => m.t === 'l31dom'); ok(pv && pv.w.id === w.id && pv.w.modo === 'trab' && pv.dono === 1, 'F no trabalhador abre as ordens dele');
  env.length = 0; hdMsg(B, { a: 'domtarefa', id: w.id, k: 'adubo', on: 1 }); ok(w.t.adubo === 1 && env.some(m => m.t === 'l31dom') && !env.some(m => m.t === 'hdinfo' || m.t === 'hdp'), 'marcar tarefa pelo painel dele responde no painel, sem abrir o quadro');
  const n = S.npcs['hddom' + w.id]; Object.assign(B, { x: n.x + 6, y: n.y, fl: 0 }); hdMsg(B, { a: 'dommodo', id: w.id, k: 'segue' }); ok(w.modo === 'segue', 'Venha comigo');
  const d1 = dist(n.x, n.y, B.x, B.y); let T = now_(); for (let t = 0; t < 4000; t += 200) { T += 200; empNpcTick(n, T + 1e7, 200); } ok(dist(n.x, n.y, B.x, B.y) < d1 - 2, 'seguindo, ele vem atrás de você (' + d1.toFixed(1) + ' → ' + dist(n.x, n.y, B.x, B.y).toFixed(1) + ')');
  hdMsg(B, { a: 'dommodo', id: w.id, k: 'aqui' }); const px = n.x, py = n.y; for (let t = 0; t < 3000; t += 200) { T += 200; empNpcTick(n, T + 1e7, 200); } ok(dist(n.x, n.y, px, py) < 0.3, 'Fique aqui: espera parado');
  hdMsg(B, { a: 'dommodo', id: w.id, k: 'trab' }); ok(w.modo === 'trab', 'Trabalhar: volta às tarefas');
  const inf = hdLavInfo(B); ok(inf.dom.l[0].modo === 'trab', 'o quadro mostra o que cada um está fazendo');
  hdMsg(B, { a: 'domdispensa', id: w.id }); ok(!D.l.length, 'dispensar pelo painel dele');

  /* 6. estrada com vão: o automático atravessa até a estrada continuar */
  const ehE = (x, y) => y === 300 && (x <= 100 || x >= 104), livre = () => true; const me = { x: 99, y: 300 };
  const s = l31Salto(me, [1, 0], ehE, livre); ok(!!s && s[0] > 0.9, 'com 3 casas sem estrada na frente, segue reto até ela voltar');
  ok(!l31Salto(me, [1, 0], ehE, (x, y) => x < 101.5), 'com algo no caminho, não atravessa');
  ok(!l31Salto({ x: 99, y: 300 }, [1, 0], (x, y) => y === 300 && x <= 100, livre), 'onde a estrada acaba de vez, para');
  } catch (e) { ok(false, 'erro: ' + (e && e.stack || e)); }
  console.log(out.join('\\n'));
})()`);
