/* Repaginada da magia, etapa 6 (v1.290.0): inimigos magos. Xamã orc (Faíscas, Pele de Pedra num aliado, Totem de cura) e
   bruxa do pântano (frasco de veneno, Lodaçal, Sono); Selo cala, Espelho devolve, Dissipar apaga totem e poça. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], fx = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = (x, y, m) => { if (m && m.t === 'fx') fx.push(m.text); };
  initNpcs(); estateLoad(); ESC.hora = () => 10; ESC.dia = () => 700; const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; escDe(M).n.def = 15;
  const t = () => now_(), nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); const m = S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; m.aggro = 'M'; return m; }, limpa = () => { for (const k in S.monsters) delete S.monsters[k]; S.totens = []; S.lamas = []; S.selos = []; fx.length = 0; M.hp = M.maxHp; M.est = {}; M.stunUntil = 0; M.slowUntil = 0; M.buffs.espelho = 0; }, so = (m, k) => { m.iniCd = {}; for (const q in INI.cd) if (q !== k) m.iniCd[q] = t() + 1e9; m.iniT = 0; };
  ok(MON.orcshaman && MON.swampwitch && MON.orcshaman.base === 'orc' && BASTIONS.find(c => c.id === 'orc').mons.orcshaman === 2 && BASTIONS.find(c => c.id === 'pools').mons.swampwitch === 2, 'xamã orc no acampamento orc e bruxa nas Salinas Podres, dois de cada');
  /* xamã */
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5); so(x, 'faiscas'); ok(iniLanca(x, MON.orcshaman, M, t()) && M.hp < M.maxHp && estTem(M, 'burn') && fx.some(s => /Faíscas/.test(s)), 'Faíscas do xamã: quem fica no lugar leva o dano e pega fogo'); ok(!iniLanca(x, MON.orcshaman, M, t()), 'a magia do xamã tem recarga'); }
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5); so(x, 'faiscas'); M.buffs.espelho = t() + 60000; const h = x.hp; iniLanca(x, MON.orcshaman, M, t()); ok(M.hp === M.maxHp && x.hp < h && fx.some(s => /devolveu/.test(s)), 'o Espelho Arcano devolve as Faíscas para o xamã'); }
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5); so(x, 'faiscas'); S.selos = [{ k: 'selo', x: 304.5, y: 300.5, fl: 0, r: 3, by: 'M', until: t() + 5000, avisoT: 0 }]; ok(!iniLanca(x, MON.orcshaman, M, t()) && M.hp === M.maxHp && fx.some(s => /calado pelo Selo/.test(s)), 'dentro do Selo o xamã não lança nada'); }
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5), o = nasce('orc', 305.5, 301.5); so(x, 'pedra'); const dano = () => { let d = 0; for (let k = 0; k < 60; k++) { const h = o.hp = 9999; M._el = 'arcane'; hitMonster(M, o, 1, 0); M._el = null; d += h - o.hp; } return Math.round(d / 60); } /* média de 60 golpes: um crítico sorteado não esconde a redução */, antes = dano(); iniLanca(x, MON.orcshaman, M, t()); const depois = dano(); ok(o.stoneUntil > t() && depois < antes * 0.7, 'Pele de Pedra num orc aliado: ele leva bem menos dano (' + antes + ' → ' + depois + ')'); }
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5), o = nasce('orc', 305.5, 301.5); x.hp = Math.round(MON.orcshaman.hp * 0.5); o.hp = 50; so(x, 'totem'); iniLanca(x, MON.orcshaman, M, t()); const h0 = o.hp, x0 = x.hp; S.iniT = 0; iniTick(t()); ok(S.totens.length === 1 && o.hp > h0 && x.hp > x0, 'ferido, o xamã finca um totem que cura os orcs por perto');
    M.pcd = {}; M.mp = M.maxMp; hostOnClient('M', { t: 'pskill', id: 'dissipar', tx: x.x, ty: x.y, a: 0 }); S.iniT = 0; const h1 = o.hp; iniTick(t()); ok(S.totens.length === 0 && o.hp === h1, 'Dissipar apaga o totem'); }
  /* bruxa */
  { limpa(); const b = nasce('swampwitch', 304.5, 300.5); so(b, 'veneno'); iniLanca(b, MON.swampwitch, M, t()); ok(M.hp < M.maxHp && estTem(M, 'poison'), 'frasco da bruxa: dano e veneno'); const h = M.hp; S.estadoT = 0; estTick(Date.now()); ok(M.hp < h, 'o veneno segue tirando vida do jogador'); }
  { limpa(); const b = nasce('swampwitch', 304.5, 300.5); so(b, 'lama'); iniLanca(b, MON.swampwitch, M, t()); S.iniT = 0; iniTick(t()); ok(S.lamas.length === 1 && M.slowUntil > t() && estTem(M, 'mud'), 'Lodaçal da bruxa: quem está na poça fica lento e enlameado');
    Object.assign(M, { x: 320, y: 320 }); M.slowUntil = 0; M.est = {}; S.iniT = 0; iniTick(t()); ok(!(M.slowUntil > t()), 'fora da poça, nada'); Object.assign(M, { x: 300.5, y: 300.5 }); }
  { limpa(); const b = nasce('swampwitch', 303.5, 300.5); so(b, 'sono'); iniLanca(b, MON.swampwitch, M, t()); ok(M.stunUntil > t() + 2500 && fx.some(s => /dormindo/.test(s)), 'Sono: o jogador dorme 3 s'); }
  { limpa(); const b = nasce('swampwitch', 303.5, 300.5); so(b, 'sono'); M.buffs.espelho = t() + 60000; iniLanca(b, MON.swampwitch, M, t()); ok(!(M.stunUntil > t()) && b.stunUntil > t() + 7000, 'com o Espelho, quem dorme é a bruxa (8 s)'); }
  { limpa(); const b = nasce('swampwitch', 320, 300.5); so(b, 'veneno'); ok(!iniLanca(b, MON.swampwitch, M, t()), 'longe demais (mais de 7,5 casas) ela não lança'); }
  /* pela decisão de verdade do monstro */
  { limpa(); const x = nasce('orcshaman', 304.5, 300.5); so(x, 'faiscas'); let erro = ''; try { monsterThink(x, Object.values(S.players), t(), 0.1); } catch (e) { erro = String(e && e.message || e); } ok(!erro && M.hp < M.maxHp, 'no ciclo normal do jogo o xamã lança sozinho' + (erro ? ': ' + erro : '')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
