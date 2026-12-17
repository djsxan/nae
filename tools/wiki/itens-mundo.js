/* Itens do mundo (17/12): aba que existe SÓ no Compêndio, nunca na Enciclopédia. Reúne tudo o que se vê no mundo: móveis,
   objetos de rua, plantas, peças de construção, chãos e texturas, cada um como um artigo que o dono pode marcar e anotar.
   Fotos: tools/editor/minis.json (móveis) e tools/wiki/mundo/ (tools/wiki/fotos-mundo.js). Usado por tools/wiki/mkcomp.js. */
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '..', '..'), FM = path.join(__dirname, 'mundo');
const NOMES = require('./itens-mundo-nomes.json');   /* { id da foto: [nome, categoria, frase (opcional)] } */
const mk = fs.readFileSync(path.join(R, 'tools', 'editor', 'mkint.js'), 'utf8'), pega = (a, b) => { const i = mk.indexOf(a), j = mk.indexOf(b, i); if (i < 0 || j < 0) throw new Error('mkint.js mudou: ' + a); return new Function('return ' + mk.slice(i + a.length, j + b.length - 1))(); };
const MOV = pega('const NAMES = ', ' };'), CATS = pega('const CATS = ', ']]];');
const CM = { camas: 'Camas', mesas: 'Mesas e assentos', guardar: 'Móveis de guardar', loja: 'Balcões e loja', fogo: 'Fogo e cozinha', guilda: 'Móveis das guildas', luz: 'Luz', deco: 'Decoração', estr: 'Construção' };
const IC = { 'Camas': '🛏', 'Mesas e assentos': '🪑', 'Móveis de guardar': '🗄', 'Balcões e loja': '⚖', 'Fogo e cozinha': '🔥', 'Móveis das guildas': '🎓', 'Luz': '🕯', 'Decoração': '🏺', 'Casa de Veludo': '🍷', 'Casa da Herdade': '🏡', 'Construção': '🧱', 'Outros móveis': '📦', 'Objetos de rua': '🛢', 'Árvores e plantas': '🌳', 'Pedras e natureza': '⛰', 'Barcos e porto': '⛵', 'Peças da Herdade': '🐑', 'Máquinas montadas': '⚙', 'Chãos': '🟫', 'Texturas de parede e teto': '🏠', 'Texturas de piso': '🔲', 'Tecidos, placas e vitrais': '🪟', 'Outras texturas': '🎨' };
const num = n => n.toLocaleString('pt-BR');
module.exports = function (lugares) {   /* lugares: artigos l.<bi> que existem */
  const I = JSON.parse(fs.readFileSync(path.join(R, 'tools', 'editor', 'interiors.json'), 'utf8')), MI = JSON.parse(fs.readFileSync(path.join(R, 'tools', 'editor', 'minis.json'), 'utf8')), CT = JSON.parse(fs.readFileSync(path.join(FM, 'contagem.json'), 'utf8'));
  const a = [], img = {}, falta = [], onde = {}, solido = new Set(I.solid), P = (n, um, v) => num(n) + ' ' + (n === 1 ? um : v);
  for (const b of I.b) for (const fl in b.fls) for (const f of b.fls[fl].F || []) { const k = f.hdx ? 'x.' + f.hdx : f.t, q = onde[k] = onde[k] || {}; (q[b.bi] = q[b.bi] || { n: 0, nome: b.name, bi: b.bi }).n++; }
  const catDe = {}; for (const [k, , L] of CATS) for (const t of L) catDe[t] = CM[k];
  const MV = Object.assign({}, I.types); for (const k in I.hdx) MV['x.' + k] = I.hdx[k];
  for (const k in MV) { if (k === 'blk') continue;   /* bloqueio invisível: não é um objeto */
    const nome = MOV[k], q = MV[k]; if (!nome) { falta.push(k); continue; }
    const c = k.startsWith('x.') ? 'Casa da Herdade' : catDe[k] || (/^v/.test(k) && k !== 'vault' ? 'Casa de Veludo' : NOMES['m-' + k] ? NOMES['m-' + k][1] : 'Outros móveis'), L = Object.values(onde[k] || {}).sort((x, y) => y.n - x.n), tot = L.reduce((s, l) => s + l.n, 0), id = 'x-' + k.replace('.', '_');
    if (MI[k]) img[id] = MI[k].d;
    a.push({ i: 'o.m-' + k.replace('.', '_'), t: nome, c, ic: IC[c], img: MI[k] ? id : undefined, r: 'Móvel de interior' + (L.length ? ', em ' + P(L.length, 'lugar', 'lugares') + ' do mundo.' : '. Hoje nenhum interior usa.'), d: [['Tamanho', (q.w || 1) + ' × ' + (q.h || 1) + (q.w * q.h > 1 ? ' casas' : ' casa')], ['No mundo', P(tot, 'peça', 'peças')], ['Bloqueia a passagem', solido.has(q.t || k) || q.block ? 'sim' : 'não'], ['Código no jogo', k]],
      x: L.length ? [['Onde aparece', '<ul>' + linhas(L) + '</ul>']] : [], v: L.filter(l => lugares.has('l.' + l.bi)).map(l => 'l.' + l.bi) }); }
  function linhas(L) { const sem = L.filter(l => !lugares.has('l.' + l.bi) && /^(Casa|[a-z0-9_]+)$/.test(l.nome || '')), com = L.filter(l => !sem.includes(l)); return com.map(l => '<li>' + (lugares.has('l.' + l.bi) ? '[[l.' + l.bi + '|' + l.nome + ']]' : l.nome) + (l.n > 1 ? ', ' + l.n + ' peças' : '') + '</li>').join('') + (sem.length ? '<li>' + P(sem.length, 'casa sem nome', 'casas sem nome') + ', ' + P(sem.reduce((q, l) => q + l.n, 0), 'peça', 'peças') + '</li>' : ''); }   /* as casas comuns não têm artigo: uma linha só */
  const TP = { o: 'Objeto do mapa', d: 'Desenho 3D', c: 'Tipo de chão', t: 'Textura' };
  for (const k in CT) { const N = NOMES[k], k2 = k.replace('#', '_'), f = path.join(FM, k2 + '.webp'); if (N === 0) continue; if (!N) { falta.push(k); continue; } const tem = fs.existsSync(f), id = 'z-' + k2, q = CT[k], t = k[0]; if (tem) img[id] = 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64');
    a.push({ i: 'o.' + k2, t: N[0], c: N[1], ic: IC[N[1]], img: tem ? id : undefined, r: N[2] || TP[t] + '.', d: [['Tipo', TP[t]]].concat(t === 'o' || t === 'c' ? [['No mapa', q.n ? P(q.n, 'casa', 'casas') : 'nenhuma agora']] : [], q.em ? [['Um exemplo', '<a href="#mapa-' + q.em[0] + '-' + q.em[1] + '">ver no mapa</a>']] : [], [['Código no jogo', k.slice(2)]]), x: [], v: [] }); }
  const cats = Object.keys(IC).filter(c => a.some(q => q.c === c)), semCat = [...new Set(a.map(q => q.c))].filter(c => !IC[c]); if (semCat.length) throw new Error('categoria sem ícone: ' + semCat.join(', '));
  return { a, img, cats, IC, falta };
};
