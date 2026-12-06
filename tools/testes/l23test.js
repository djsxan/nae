/* Lista 23 (05/12): o painel da Herdade abre com F perto de qualquer porta da casa (antes o regador vazio perto do poço
   velho roubava o F), dentro de qualquer cômodo, e pela roda de emojis; se uma parte do painel der erro, ele abre mesmo
   assim. Auto coleta: escolhe os pontos do recurso certo (ferramenta e nível), para ao andar, com a mochila cheia ou sem
   recurso; luta quando um bicho ataca. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _send = Net.send; Net.send = m => env.push(m); const _sys = sys; sys = t => msgs.push(t);
  initNpcs(); estateLoad(); const H = hdRec(), I = (x, y) => y * MAP_W + x; H.dono = 'x'; H.passo = 5; H.v241 = 1; hdApply();
  /* painel */
  G.me = { id: 'B', x: 616.4, y: 634.4, rx: 616.4, ry: 634.4, fl: 0, inv: { regador: 1 }, dir: 0 }; G.hd = { eu: 'dono', passo: 5, rega: 0 };
  ok(typeof l25QuadroPerto === 'function' && l25QuadroPerto(), 'o herói está no quadro da Herdade, ao lado da porta');
  env.length = 0; hdF(); ok(env.length && env[0].a === 'info', 'com o regador vazio, o F no quadro ao lado da porta abre o painel (antes enchia o regador; lista 25: o painel fica no quadro)');
  Object.assign(G.me, { x: 619.6, y: 636.1, rx: 619.6, ry: 636.1 }); env.length = 0; hdF(); ok(env.length && env[0].a === 'encher', 'longe da porta, junto do poço, o F ainda enche o regador');
  ok(typeof hdLavInfoSeguro === 'function', 'o painel no servidor tem proteção contra erro');
  { const _l = hdLavInfo; hdLavInfo = () => { throw new Error('teste'); }; let r = null; try { r = hdLavInfoSeguro({ id: 'B' }); } catch (e) { r = 'quebrou'; } hdLavInfo = _l; ok(r && r.erro && msgs.some(t => /deu erro/.test(t)), 'se uma parte do painel dá erro, ele abre mesmo assim e avisa'); }
  /* auto coleta */
  ok(typeof acTick === 'function' && typeof acMenu === 'function' && AC.recursos.length >= 4, 'auto coleta: lenha, madeira de lei, minério, linho e plantas');
  { let ti = -1, oi = -1; for (let k = 0; k < WORLD.obj.length && (ti < 0 || oi < 0); k++) { const G0 = gatherOf(WORLD.obj[k]); if (!G0 || WORLD.bld[k] >= 0) continue; if (G0.item === 'log' && G0.min <= 1 && ti < 0) ti = k; if (G0.item === 'hardwood' && oi < 0) oi = k; }
    G.me = { id: 'B', x: 0, y: 0, prof: { lenhador: 1 }, inv: {} }; ok(acServe(ti, acRec('log')) && !acServe(ti, acRec('ore')), 'uma árvore comum serve para lenha e não para minério');
    if (oi >= 0) { ok(!acServe(oi, acRec('hardwood')), 'carvalho pede lenhador nível 3'); G.me.prof.lenhador = 999999; ok(!!acServe(oi, acRec('hardwood')), 'com nível 3, serve'); } }
  { const x = 564, y = 560; G.me = { id: 'B', x: x + 0.5, y: y + 0.5, rx: x + 0.5, ry: y + 0.5, z: 0, fl: 0, prof: {}, inv: { axe: 1 }, hp: 100 }; G.path = null; G.acol = null; G.keys.clear();
    acComeca('log'); ok(G.acol && G.acol.fase === 'busca', 'começa procurando o ponto mais perto'); acTick(1000); ok(G.acol && (G.acol.fase === 'anda' || G.acol.fase === 'coleta') && G.acol.alvo >= 0, 'achou um ponto e foi até ele');
    G.keys.add('d'); acTick(1100); G.keys.clear(); ok(!G.acol, 'andar com o teclado para a coleta automática');
    acComeca('log'); G.path = [[1, 1]]; acTick(1200); ok(!G.acol, 'clicar para andar também para'); G.path = null;
    G.me.inv = { axe: 1 }; const cap = invCapOf(G.me); for (let k = 0; Object.keys(G.me.inv).length < cap; k++) G.me.inv['x' + k] = 1; acComeca('log'); acTick(1300); ok(!G.acol, 'mochila cheia para');
    G.me.inv = { axe: 1 }; acComeca('log'); G.acol.fase = 'coleta'; showToast('Sua mochila está cheia.'); ok(!G.acol, 'o aviso de mochila cheia do anfitrião também para');
    G.me.inv = {}; acComeca('log'); ok(!G.acol, 'sem machado não começa'); }
  { const x = 564, y = 560; G.me = { id: 'B', x: x + 0.5, y: y + 0.5, rx: x + 0.5, ry: y + 0.5, z: 0, fl: 0, prof: {}, inv: { axe: 1 }, hp: 100, voc: 1, shea: true, cls: 'knight' }; G.monsters = { w1: { id: 'w1', x: x + 1.5, y: y + 0.5, rx: x + 1.5, ry: y + 0.5, hp: 60 } };
    acComeca('log'); G.acol.hp = 100; G.me.hp = 90; env.length = 0; acTick(2000); ok(G.acol.fase === 'luta' && G.acol.mid === 'w1', 'a vida caiu com um bicho perto: entra em luta'); acTick(2100); ok(env.some(m => m.t === 'sheathe'), 'com vocação, saca a arma');
    G.me.shea = false; acTick(2800); ok(env.some(m => m.t === 'atk'), 'e golpeia o bicho'); delete G.monsters.w1; acTick(3000); ok(G.acol && G.acol.fase === 'busca', 'bicho morto: volta a coletar'); G.acol = null; G.monsters = {}; }
  Net.send = _send; sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
