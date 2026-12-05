/* Retrato da Herdade da Baía (03/12): quanto ela rende por dia, montada e cuidada por um lavrador, comparado ao que custou.
   Montagem típica de meio de jogo: 12 canteiros (trigo, cevada, batata, cenoura, videira), regador da roda, ceifadeira,
   linha trigo → debulhadora → mó → saída, forno, galinheiro com 6 galinhas, curral com 2 cabras e 2 ovelhas, colmeias.
   O valor de tudo que sai é contado pelo preço de mercado (tBase); custos: material (preço das toras e minérios),
   animais, estufa, lavrador e o que os animais comem. Uso: DIAS=7 node tools/retrato-herdade.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () { if (typeof HD9 !== 'undefined') HD9.semTeto = 1;
  const DIAS = ${+(process.env.DIAS || 7)}, DAY = ESTATE_DAY_MS, I = (x, y) => y * MAP_W + x, t0 = Date.now();
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; hdObra = (p, ms, anim, fim) => fim();
  initNpcs(); estateLoad(); const H = hdRec(), Q = hd4Rec();
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 8, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; hdApply(); for (let y = HD.box[1] + 1; y < HD.box[2]; y++) for (let x = HD.box[0] + 1; x < hdX1(y) - 3; x++) { const i = I(x, y); if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE); }
  const preco = k => (typeof tBase === 'function' ? tBase(k) : 0) || (LOOT[k] && LOOT[k].price) || 0;
  const MAT = { log: 200, ore: 120, palha: 20, flaxraw: 4 }; Object.assign(B.inv, JSON.parse(JSON.stringify(MAT))); B.gold = 100000; const ouro0 = B.gold;
  Q.liv = { regador: 1, ceifadeira: 1 };
  const go = i => Object.assign(B, { x: (i % MAP_W) + 0.5, y: Math.floor(i / MAP_W) + 1.4, fl: 0 }); const RY = HD4.riacho.y;
  const fz = (pc, x, y, d) => { go(I(x, y)); hdMsg(B, { a: 'mqfaz', pc, i: I(x, y), d: d || 0 }); return hd4Em(Q, I(x, y)); };
  const obra = (o, x, y) => { let i = I(x, y); for (let r = 0; r < 6 && !hdObraOk(H, o, i); r++) for (let dy = -r; dy <= r && !hdObraOk(H, o, i); dy++) for (let dx = -r; dx <= r; dx++) if (hdObraOk(H, o, I(x + dx, y + dy))) { i = I(x + dx, y + dy); break; } go(i); hdMsg(B, { a: 'obra', o, i }); };
  /* máquinas */
  fz('roda', 621, RY); fz('eixo', 621, RY + 1); fz('debulha', 621, RY + 2, 0); fz('esteira', 622, RY + 2, 0); fz('mo', 623, RY + 2, 0); const sai = fz('saida', 624, RY + 2, 0);
  fz('eixo', 620, RY + 2); fz('eixo', 620, RY + 3); fz('eixo', 621, RY + 3); fz('eixo', 622, RY + 3); fz('eixo', 623, RY + 3); const forno = fz('forno', 626, RY + 4, 0);
  /* canteiros */
  B.inv.enxada = 1; const cults = ['trigo', 'trigo', 'trigo', 'trigo', 'cevada', 'cevada', 'batata', 'batata', 'cenoura', 'cenoura', 'vinha', 'trigo']; const livres = [];
  for (let y = 631; y <= 636; y++) for (let x = 617; x <= 623; x++) { const i = I(x, y); if (hdObraOk(H, 'cant', i) && WORLD.ground[i] !== T.SAND && !hd4NoRiacho(i)) livres.push(i); }
  Object.assign(B.inv, { wheat: 20, sem_cevada: 4, batata: 4, sem_cenoura: 4, muda_vinha: 1 }); let k = 0; for (const c of cults) { const i = livres[k++]; if (i == null) break; go(i); hdMsg(B, { a: 'arar', i }); hdMsg(B, { a: 'semear', i, cult: c }); }
  const rg = fz('regador', 619, RY + 3); const ce = fz('ceifadeira', 618, RY + 3, 1);
  /* animais */
  obra('galinheiro', 630, 640); obra('curral', 633, 636); obra('compost', 624, 641); obra('colmeia', 617, 642); obra('colmeia', 618, 642);
  for (const [a, g] of [['galinha', 'f'], ['galinha', 'f'], ['galinha', 'f'], ['galinha', 'f'], ['galinha', 'f'], ['galinha', 'm'], ['cabra', 'f'], ['cabra', 'm'], ['ovelha', 'f'], ['ovelha', 'm']]) hdMsg(B, { a: 'animal', k: a, g });
  /* lavrador e sementes no baú para replantar */
  hdMsg(B, { a: 'lavrador' }); Object.assign(H.bau, { wheat: 40, sem_cevada: 10, batata: 10, sem_cenoura: 10 });
  const custoOuro = ouro0 - B.gold, custoMat = Object.entries(MAT).reduce((s, [kk, n]) => s + (n - (B.inv[kk] || 0)) * preco(kk), 0);
  const ini = { bau: JSON.parse(JSON.stringify(H.bau)) }; const prod = {}; const soma = (o, k2, n) => { if (n > 0) o[k2] = (o[k2] || 0) + n; };
  /* dias: comida dos animais vem da própria herdade (palha, cevada) — o que faltar se compra */
  let comprado = 0;
  for (let d = 0; d < DIAS; d++) {
    for (let t = 0; t < DAY; t += 500) { setT(getT() + 500); S.hd4T = getT() - 500; hd4Tick(getT()); }
    S.hdT = 0; S.hd6T = 0; hdTick(Date.now());
    /* o jogador recolhe: saída, ninho, colmeias, máquinas */
    for (const q of Q.p) for (const B2 of [q.bau, q.out, q.sub]) for (const [k2, n] of Object.entries(B2 || {})) { soma(prod, k2, n); B2[k2] = 0; }
    for (const [k2, n] of Object.entries(H.ninho)) { soma(prod, k2, n); H.ninho[k2] = 0; }
    for (const Cm of Object.values(H.colm)) { soma(prod, 'mel', Cm.mel); soma(prod, 'cera', Cm.cera); Cm.mel = 0; Cm.cera = 0; }
    /* trigo do baú vai para a linha; palha e cevada para o cocho */
    if (H.bau.wheat > 30) { const q = H.bau.wheat - 30; H.bau.wheat = 30; const deb = Q.p.find(q2 => q2.t === 'debulha'); deb.in = deb.in || {}; deb.in.wheat = (deb.in.wheat || 0) + Math.min(q, 10); soma(prod, 'wheat', Math.max(0, q - 10)); }
    const precisa = H.anim.length + 2; let tem = Object.values(H.racao).reduce((s, n) => s + n, 0); for (const k2 of ['palha', 'cevada']) { const q = Math.min(prod[k2] || 0, Math.max(0, precisa * 2 - tem)); if (q > 0) { H.racao[k2] = (H.racao[k2] || 0) + q; prod[k2] -= q; tem += q; } }
    if (tem < precisa) { H.racao.palha = (H.racao.palha || 0) + (precisa - tem); comprado += (precisa - tem) * preco('palha'); }
    forno.lenha = Math.max(forno.lenha || 0, 8); if ((prod.farinha || 0) > 0) { forno.in = forno.in || {}; const q = Math.min(prod.farinha, 10); forno.in.farinha = (forno.in.farinha || 0) + q; prod.farinha -= q; }
    if (H.lavr && H.lavr.ate < estDay() + 1) hdMsg(B, { a: 'lavrador' });
  }
  for (const [k2, n] of Object.entries(H.bau)) soma(prod, k2, n - (ini.bau[k2] || 0));
  const linhas = Object.entries(prod).filter(([, n]) => n > 0).map(([k2, n]) => [k2, n, Math.round(n * preco(k2))]).sort((a, b) => b[2] - a[2]);
  const valor = linhas.reduce((s, l) => s + l[2], 0), lavrDia = HD5.lavrador.preco / HD5.lavrador.dias, lenha = DIAS * 2 * preco('firewood');
  const liquidoDia = (valor - comprado - lenha) / DIAS - lavrDia, invest = custoOuro + custoMat;
  console.log('== Herdade montada: ' + Q.p.filter(q => HD4.pecas[q.t].maq).length + ' máquinas, ' + H.cant.length + ' canteiros, ' + H.anim.length + ' animais, ' + DIAS + ' dias');
  console.log('investimento: ' + invest + ' (ouro ' + custoOuro + ' + material ' + Math.round(custoMat) + ')');
  console.log('produção (quantidade, valor de mercado):'); for (const [k2, n, v] of linhas.slice(0, 16)) console.log('  ' + (LOOT[k2] ? LOOT[k2].name : k2).padEnd(24) + String(n).padStart(5) + String(v).padStart(7));
  console.log('valor produzido por dia ' + Math.round(valor / DIAS) + ' · lavrador ' + Math.round(lavrDia) + '/dia · lenha ' + Math.round(lenha / DIAS) + '/dia · comida comprada ' + Math.round(comprado / DIAS) + '/dia');
  console.log('lucro por dia ' + Math.round(liquidoDia) + ' · se paga em ' + (liquidoDia > 0 ? (invest / liquidoDia).toFixed(1) + ' dias' : 'nunca') + ' · animais vivos ' + H.anim.length + ' · canteiros secos ' + H.cant.filter(c => c.morto).length);
  console.log('levou ' + Math.round((Date.now() - t0) / 1000) + ' s');
})();`);
