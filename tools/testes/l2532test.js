/* v1.253.2 (05/12): na missão do linho da Ti Benta a seta aponta para um pé de capim de verdade (se faltar, nasce um
   canteiro atrás do Caldeirão); a herança cumprida continua marcada na lista da Travessia. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
const _doc = J.ctx.document, _el = { classList: { remove() { }, add() { } }, innerHTML: '', querySelectorAll: () => [], addEventListener() { } }; J.ctx.__trEl = _el;
J.ctx.document = new Proxy(_doc, { get: (t, k) => k === 'getElementById' ? (id => id === 'trilha' ? _el : t.getElementById(id)) : (typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t);
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; sys = () => { }; initNpcs();
  const c = tvB('caldeirao'); ok(!!c, 'o Caldeirão existe');
  const p = { id: 'A', name: 'Ana', x: c.x + c.w / 2, y: c.y + c.h + 1, inv: {}, feats: { trav: { s: 3, v: 3, t: [] } } };
  const a = tvAlvo(p, p.feats.trav), o = a && WORLD.obj[Math.floor(a[1]) * MAP_W + Math.floor(a[0])];
  ok(a && (o === O.TALLGRASS || o === O.FERN), 'a seta do linho aponta para um pé de capim');
  ok(a && Math.hypot(a[0] - p.x, a[1] - p.y) < 16, 'perto do Caldeirão');
  ok(tvMatoLista().length >= 8, 'há capim bastante para os 5 molhos (' + tvMatoLista().length + ')');
  const i0 = Math.floor(a[1]) * MAP_W + Math.floor(a[0]); setObj(i0, O.NONE); S.tvMatoL = null; const b = tvAlvo(p, p.feats.trav);
  ok(b && (b[0] !== a[0] || b[1] !== a[1]), 'colhido aquele pé, a seta vai ao próximo');
  /* histórico */
  p.feats.trav = { s: 10, v: 3, t: [], her: 2 }; const v = tvView(p); ok(v.her === 2, 'a herança cumprida vai para o painel');
  G.trav = v; G.trMin = 0; const el = globalThis.__trEl; trRender(); ok(/<li class="ok">A herança/.test(el.innerHTML), 'e aparece como cumprida na lista da Travessia');   /* v1.414: a lista virou rota, o cumprido é a classe ok */
  ok((el.innerHTML.match(/<li class="ok">/g) || []).length >= 9, 'junto com os passos cumpridos');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
