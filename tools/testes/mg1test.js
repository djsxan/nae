/* Repaginada da magia, etapa 1 (v1.285.0): Seta Arcana (sexta magia base, projétil de 6 casas), evoluções com força 15, 30 e
   50, redistribuição grátis do Grimório (uma vez) e as dez combinadas compráveis e lançáveis. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], perto = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = (x, y, m) => { perto.push(m); };
  initNpcs(); estateLoad(); const _st = setTimeout; setTimeout = (f, ms) => { if (ms > 60) { try { f(); } catch (e) { } return 0; } return _st(f, ms); };
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 10, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); M.mp = M.maxMp;
  const sk = SKILLS.mage, k = sk.findIndex(q => q.id === 'arcbolt');
  ok(sk.length === 6 && k === 5 && sk[5].mp === 3 && sk[5].cd === 800 && sk.slice(0, 5).map(q => q.id).join() === 'ember,windstep,bloom,faith,spring', 'a Seta Arcana é a sexta magia base; as cinco antigas seguem no lugar');
  ok(TREE.mage.every(b => b.nodes.filter(n => n.evo).map(n => n.need).join() === '15,30,50'), 'evoluções destravam com força 15, 30 e 50');
  /* seta num monstro */
  const tipo = Object.keys(MON).find(t => MON[t].hp > 60 && !MON[t].boss) || Object.keys(MON)[0], mon = (x, y) => { const id = 'tm' + Math.random().toString(36).slice(2, 7); S.monsters[id] = { id, type: tipo, x, y, hp: MON[tipo].hp, maxHp: MON[tipo].hp, alt: 0 }; return S.monsters[id]; };
  const A = mon(304, 300.5), B2 = mon(306, 300.5), C = mon(300.5, 304); M.cds = []; perto.length = 0; const mp0 = M.mp;
  hostOnClient('M', { t: 'skill', i: k, a: 0 }); ok(M.mp === mp0 - 3 && A.hp < A.maxHp && B2.hp === B2.maxHp && C.hp === C.maxHp && perto.some(m => m.t === 'proj' && m.kind === 'bolt'), 'a seta gasta 3 de mana e acerta só o primeiro monstro da linha (tirou ' + (A.maxHp - A.hp) + ')');
  { const h = A.hp; hostOnClient('M', { t: 'skill', i: k, a: 0 }); ok(A.hp === h, 'a recarga de 0,8 s vale'); M.cds[k] = 0; }
  { const far = mon(300.5, 293); hostOnClient('M', { t: 'skill', i: k, a: -Math.PI / 2 }); ok(far.hp === far.maxHp, 'além de 6 casas não alcança'); M.cds[k] = 0; }
  /* pessoas: só com o ataque a pessoas ligado */
  hostOnClient('Z', { t: 'hello', name: 'Zara', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const Z = S.players.Z; Z.voc = 1; Object.assign(Z, { x: 297, y: 300.5, fl: 0, fb: -1 }); Z.hp = Z.maxHp;
  M.pplAuto = 0; hostOnClient('M', { t: 'skill', i: k, a: Math.PI }); ok(Z.hp === Z.maxHp, 'com o ataque a pessoas desligado a seta não fere jogador'); M.cds[k] = 0;
  M.pplAuto = 1; hostOnClient('M', { t: 'skill', i: k, a: Math.PI }); ok(Z.hp < Z.maxHp, 'com ele ligado, fere (tirou ' + (Z.maxHp - Z.hp) + ')'); M.pplAuto = 0; M.cds[k] = 0;
  /* força e evoluções */
  const forca = el => elemStrength(M, el); M.use = M.use || {}; M.tree = {};
  { const nd = TREE.mage.find(b => b.el === 'fire').nodes.find(n => n.id === 'w_sparks'), bI = TREE.mage.findIndex(b => b.el === 'fire'), n = TREE.mage[bI].nodes.indexOf(nd); M.use.el_fire = 0; M.mp = M.maxMp; msgs.length = 0; perto.length = 0;
    hostOnClient('M', { t: 'tskill', b: bI, n, a: 0 }); const antes = M.mp; M.use.el_fire = USE.el_fire.K * 0.2; ok(forca('fire') >= 15 && forca('fire') < 25, 'força de Fogo ' + forca('fire') + ' (entre 15 e 25)'); hostOnClient('M', { t: 'tskill', b: bI, n, a: 0 });
    ok(antes === M.maxMp && M.mp < M.maxMp, 'Faíscas: recusada com força 0, lançada com força 15 (antes pedia 25)'); }
  /* redistribuição grátis */
  M.tree = { w_flame: 3, w_focus: 2 }; M.feats = M.feats || {}; hostOnClient('M', { t: 'grimreset' }); ok(Object.keys(M.tree).length === 0 && M.feats.grim285 === 1, 'a redistribuição grátis devolve todos os pontos');
  M.tree = { w_flame: 1 }; msgs.length = 0; hostOnClient('M', { t: 'grimreset' }); ok(M.tree.w_flame === 1 && msgs.some(t => /já foi usada/.test(t)), 'só uma vez');
  hostOnClient('Z', { t: 'grimreset' }); ok(!(Z.feats && Z.feats.grim285), 'só para magos');
  /* as dez combinadas */
  { const res = []; for (const el of ['fire', 'water', 'earth', 'wind', 'holy']) M.use['el_' + el] = USE['el_' + el].K * 1.2; M.lvl = 40; M.maxMp = maxMpOf(M);
    MAGE_COMBOS.forEach((Cb, ci) => { M.tree[Cb.id] = 1; M.mp = M.maxMp; M.tcds = {}; M.cds = []; M.casting = null; M._magT = 0;   /* a pausa entre magias (v1.433) tem teste próprio */ let erro = ''; const mp1 = M.mp; perto.length = 0; try { hostOnClient('M', { t: 'tskill', c: ci, a: 0, tx: M.x + 3, ty: M.y }); } catch (e) { erro = String(e && e.message || e).slice(0, 60); } res.push([Cb.n, M.mp < mp1 && !erro, erro || (M.mp < mp1 ? '' : 'não gastou mana'), perto.length]); for (let q = 0; q < 12; q++) { try { comboTick(now_() + q * 1000); } catch (e) { res[res.length - 1][1] = false; res[res.length - 1][2] = 'erro no efeito: ' + String(e && e.message || e).slice(0, 50); } } });
    ok(elemStrength(M, 'fire') >= COMBO_NEED, 'força ' + Math.floor(elemStrength(M, 'fire')) + ' para as combinadas'); for (const [n2, bom, por] of res) ok(bom, 'combinada ' + n2 + (por ? ': ' + por : ': lançada, mana gasta, efeito roda sem erro')); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
