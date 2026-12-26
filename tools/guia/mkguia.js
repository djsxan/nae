/* Gera os capítulos do "Comece aqui" da Enciclopédia (antes, o guia.html). Versionado em tools/guia/ desde 29/11: as fotos ficam em img/guia/ e as posições das
   marcações numeradas em tools/guia/marcas.json, as duas coisas feitas pelo tools/guia/fotos-guia.js. Nada vem do Temp.
   Uso: VER=1.204.0 node tools/guia/mkguia.js */
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const VER = process.env.VER || '', SITE = true;
const MK = JSON.parse(fs.readFileSync(path.join(__dirname, 'marcas.json'), 'utf8'));
const SITE_IMG = { capa: 'capa', med: 'medalhoes', hud: 'tela', falar: 'conversa', menu: 'painel', luta: 'combate', coleta: 'coleta', pousada: 'pousada', trono: 'trono', trilha: 'trilha', k: 'voc-cavaleiro', a: 'voc-atirador', m: 'voc-mago' };
for (const k in SITE_IMG) if (!fs.existsSync(path.join(RAIZ, 'img', 'guia', SITE_IMG[k] + '.jpg'))) throw new Error('falta a foto img/guia/' + SITE_IMG[k] + '.jpg (rode tools/guia/fotos-guia.js)');
const I = Object.fromEntries(Object.keys(SITE_IMG).map(k => [k, 'img/guia/' + SITE_IMG[k] + '.jpg']));
/* marcação: [x, y] em % vinda do marcas.json, com um ajuste opcional */
const at = (p, dx = 0, dy = 0) => { if (!p) throw new Error('marcação faltando no marcas.json'); return [Math.round((p[0] + dx) * 10) / 10, Math.round((p[1] + dy) * 10) / 10]; };
const K = k => '<kbd>' + k + '</kbd>';

/* ---------- mapa do iniciante (a partir da Prancheta) ---------- */
const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'citymap.json'), 'utf8'));   /* feito pelo tools/guia/mapa-guia.js */
const CS = 5, x0 = 0, y0 = 0, x1 = M.w, y1 = M.h;
const COL = { g: 'var(--m-grass)', r: 'var(--m-road)', c: 'var(--m-road)', q: 'var(--m-stone)', d: 'var(--m-dirt)', t: 'var(--m-tree)', w: 'var(--m-water)', b: 'var(--m-bridge)', '#': 'var(--m-wall)', p: 'var(--m-gate)', s: 'var(--m-grass)', k: 'var(--m-wall)' };
let cells = '';
for (let y = y0; y < y1; y++) { const row = M.rows[y]; let x = x0; while (x < x1) { const c = row[x]; let e = x + 1; while (e < x1 && row[e] === c) e++; if (c !== 'g') cells += `<rect x="${(x - x0) * CS}" y="${(y - y0) * CS}" width="${(e - x) * CS + .4}" height="${CS + .4}" fill="${COL[c] || 'var(--m-grass)'}"/>`; x = e; } }
const PIN_DEF = [[/^Portal/, 'Portal de chegada', 'onde você aparece'], [/^Quadro de avisos/, 'Quadro de avisos', 'bicos e o 1º passo'], [/^Padaria da Praça/, 'Padaria da Praça', 'pão para o passo 3'], [/^Pousada do Javali/, 'Pousada do Javali Magro', 'cama por 3 de ouro'], [/^Empório do Borin/, 'Empório do Borin', 'compra e venda'], [/^Forja de Hrodgar/, 'Forja de Hrodgar', 'espada e arco da vocação'], [/^Arcanos/, 'Arcanos & Varinhas', 'cajado do mago'], [/^Quartel da Guarda/, 'Quartel da Guarda', 'guilda dos cavaleiros'], [/^Pavilhão dos Arqueiros/, 'Pavilhão dos Arqueiros', 'guilda dos arqueiros'], [/^Escola de Magia/, 'Escola de Magia', 'guilda dos magos'], [/^Ronco do Dragão/, 'Ronco do Dragão', 'a taverna'], [/^Catedral/, 'Catedral da Aurora', 'Irmã Lúmina cura'], [/^Castelo de Nae/, 'Castelo de Nae', 'o rei e a corte'], [/^Banco de Nae/, 'Banco de Nae', 'guarde seu ouro'], [/^Imobiliária/, 'Imobiliária', 'alugue uma casa'], [/^Cadeia/, 'Cadeia', 'evite!']];
const PINS = PIN_DEF.map(([re, n, d]) => { const b = M.b.find(q => re.test(q.n)); if (!b) throw new Error('mapa sem o lugar ' + n + ' (rode tools/guia/mapa-guia.js)'); return [b.i, n, d]; });
let blds = '', pins = '';
for (const b of M.b) { if (b.k === 'portal' || b.k === 'board') continue; const key = PINS.some(p => p[0] === b.i); blds += `<rect x="${(b.x - x0) * CS}" y="${(b.y - y0) * CS}" width="${b.w * CS}" height="${b.h * CS}" rx="${b.k === 'tower' ? b.w * CS / 2 : 2}" class="${key ? 'bk' : 'bo'}"/>`; }
PINS.forEach(([i, n], k) => { const b = M.b.find(q => q.i === i); const cx = (b.x + b.w / 2 - x0) * CS, cy = (b.y + b.h / 2 - y0) * CS; pins += `<g class="pin${i === 900 ? ' here' : ''}" data-p="${k + 1}"><circle cx="${cx}" cy="${cy}" r="${i === 900 ? 13 : 11}"/><text x="${cx}" y="${cy + 4.5}">${i === 900 ? '★' : k}</text></g>`; });
const LADO = { N: 'Portão Norte', S: 'Portão Sul', L: 'Portão Leste', O: 'Portão Oeste' }, SUB = { L: 'campos e ratazanas' }, jaL = {};
const gates = M.gates.map(g => { const n = LADO[g.lado], s = jaL[g.lado] ? '' : (SUB[g.lado] || ''); jaL[g.lado] = 1; return [g.x, g.y, n, s, g.lado]; });
let gl = gates.map(([x, y, n, s, L]) => { const cx = (x - x0) * CS, cy = (y - y0) * CS; if (L === 'O' || L === 'L') { const tx = L === 'O' ? cx - 22 : cx + 18; return `<g class="gate"><text x="${tx}" y="${cy}" text-anchor="middle" transform="rotate(-90 ${tx} ${cy})">${n}${s ? ' · ' + s : ''}</text></g>`; } return `<g class="gate"><text x="${cx}" y="${L === 'S' ? cy + 26 : cy - 12}" text-anchor="middle">${n}${s ? ' · ' + s : ''}</text></g>`; }).join('');
const W = (x1 - x0) * CS + 30, H = (y1 - y0) * CS + 30;
const mapSvg = `<svg viewBox="0 -4 ${W} ${H}" role="img" aria-label="Mapa simplificado da cidade de Nae com os lugares principais"><rect x="0" y="-4" width="${W}" height="${H}" fill="var(--m-grass)"/>${cells}${blds}${gl}${pins}</svg>`;
const mapLeg = PINS.map(([i, n, d], k) => `<li data-p="${k + 1}"><b class="${i === 900 ? 'star' : ''}">${i === 900 ? '★' : k}</b><span><strong>${n}</strong> <em>${d}</em></span></li>`).join('');

/* ---------- figura com marcações ---------- */
const fig = (src, alt, marks, cap, cls = '') => `<figure class="anno ${cls}"><div class="shot"><img src="${src}" alt="${alt}" loading="lazy">${marks.map((m, k) => `<span class="mk" style="left:${m[0]}%;top:${m[1]}%" data-n="${k + 1}">${k + 1}</span>`).join('')}</div><ol class="legend">${marks.map((m, k) => `<li data-n="${k + 1}"><b>${k + 1}</b><span>${m[2]}</span></li>`).join('')}</ol>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const photo = (src, alt, cap) => `<figure class="photo"><img src="${src}" alt="${alt}" loading="lazy"><figcaption>${cap}</figcaption></figure>`;
const tip = (t, b, k = 'tip') => `<aside class="call ${k}"><div class="ci">${{ tip: '💡', warn: '⚠️', key: '🗝️', fun: '🎲' }[k]}</div><div><b>${t}</b>${b}</div></aside>`;

const CH = [
  ['bemvindo', 'Bem-vindo a Nae'],
  ['heroi', 'Criando o seu herói'],
  ['tela', 'Entendendo a tela'],
  ['controles', 'Os controles'],
  ['regras', 'As três regras de ouro'],
  ['cidade', 'Conheça a cidade'],
  ['dia1', 'O seu primeiro dia'],
  ['luta', 'Lutando (e sobrevivendo)'],
  ['corpo', 'Fome, sede, frio e feridas'],
  ['lei', 'A lei da cidade'],
  ['dinheiro', 'Ganhando a vida'],
  ['lar', 'Um lugar para chamar de seu'],
  ['objetivos', 'Seus objetivos'],
  ['trono', 'O jogo do trono'],
  ['coroa', 'Roteiros para a coroa'],
  ['intriga', 'Segredos, venenos e punhais'],
  ['amigos', 'Jogando com amigos'],
  ['faq', 'Perguntas frequentes'],
];
const head = (i, sub) => `<header class="ch-h"><span class="ch-n">Capítulo ${i + 1}</span><h2>${CH[i][1]}</h2>${sub ? `<p class="ch-sub">${sub}</p>` : ''}</header>`;
const learn = l => `<div class="learn"><span>Neste capítulo</span><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;

const QUESTS = [   /* os 7 passos da trilha (js/trilha.js); o painel do jogo mostra o mesmo */
  ['Chegar a Nae', `Você aparece na praça do mercado. Leia o <b>quadro de avisos</b> (chegue perto e aperte ${K('F')}). A seta verde-água mostra o caminho.`],
  ['Primeira moeda', `Faça um bico do quadro (levar água, carregar caixas), escolha “Trabalhar um turno aqui” numa loja (1 min e 15 s) ou venda o que coletar.`],
  ['Comer, beber e um quarto', `Compre pão na <b>Padaria da Praça</b>, beba do cantil (${K('0')}) e alugue uma cabine na <b>Pousada do Javali Magro</b> (3 de ouro por dia).`],
  ['Primeira luta', 'O contrato <b>Praga nos Celeiros</b> vem sozinho: 8 ratazanas nos campos, só com os punhos. Elas revidam: olho na vida e no fôlego. Lute de dia (à noite faz frio, as ratazanas saem em enxame e há mais salteadores nas estradas). Em grupo, a luta conta para todos.'],
  ['Juntar para a vocação', 'Arma da vocação (150) e matrícula da guilda (150 enquanto você estiver nos Primeiros Passos; 250 depois). O pagamento das ratazanas já conta. Turnos nas oficinas rendem bem.'],
  ['Vocação', 'Compre a arma (espada ou arco na forja do Hrodgar, cajado na Arcanos & Varinhas) e fale com o mestre: Quartel da Guarda, Pavilhão dos Arqueiros ou Escola de Magia. Ganha 3 poções de vida.'],
  ['Escolher um rumo', 'Casa, negócio ou política: escolha no painel um objetivo para os próximos dias. O capítulo 13 ajuda a escolher.'],
];

const FAQ = [
  ['Não quero a trilha dos Primeiros Passos.', 'Clique em “Já conheço o jogo” no painel. Se mudar de ideia, abra a Jornada (TAB → Jornada) e clique em Reabrir.'],
  ['Não consigo sacar a arma.', `Plebeu ainda não tem arma de vocação: luta com os punhos. Compre a arma básica (150) e pague a matrícula ao mestre da guilda. Veja o capítulo 2.`],
  ['Bati num morador sem querer e agora estão me perseguindo!', `Você golpeou com ele selecionado. O clique só escolhe o alvo, mas o próximo golpe vai nele: clique de novo para soltar. Para conversar, chegue perto e aperte ${K('F')}. Se você bateu em alguém na frente de uma sentinela, aperte ${K('Y')} para se render e ir só para a cadeia.`],
  ['A sentinela mandou eu guardar a arma.', `Arma sacada na cidade é ameaça. Aperte ${K('G')}. São três avisos; no terceiro você fica procurado e elas atacam.`],
  ['Minha espada (ou meu arco) sumiu!', `Ela está guardada. Coletar, carregar alguém e trabalhar guardam a arma sozinhos. Aperte ${K('G')} para sacar.`],
  ['Estou sangrando.', `Use uma bandagem (${K('B')}). Sem bandagem: fique perto do fogo para cauterizar ou procure a Irmã Lúmina, na Catedral.`],
  ['Caí no chão. E agora?', `Você tem 30 segundos. Um amigo pode te levantar segurando ${K('F')} ou te carregar (${K('H')}) até a Irmã Lúmina. Se ninguém vier, aperte ${K('R')} para desistir e acordar no Templo.`],
  ['Fui preso.', 'Espere a pena (dormir no catre faz passar 2× mais rápido), pague a fiança ao carcereiro ou tente a gazua na porta da cela.'],
  ['Não consigo coletar.', 'Precisa da ferramenta certa na mochila (machado para árvores, picareta para pedras, foice para mato alto). Carvalho e rochas grandes pedem nível 3 do ofício.'],
  ['Como eu me defendo?', 'O herói se defende sozinho de quem está à frente dele. A perícia Defesa aumenta as chances. Fique de frente para o inimigo, cuide do fôlego e use a esquiva nos golpes fortes.'],
  ['Onde fica tal loja?', `Abra o mapa (${K('M')}), escolha Cidade e passe o mouse nos ícones. O mapa vai se revelando conforme você explora.`],
  ['Dá para jogar sem sangue?', 'Sim: em Configurações, opção Sangue, escolha Desligado.'],
  ['Meu herói some se eu trocar de computador?', 'Ele fica salvo no navegador. Para levar, use TAB → Habilidades → Exportar herói, e no outro computador, Importar herói.'],
];

const css = `
:root{--bg:#f5efe3;--card:#fffaf0;--ink:#2a2118;--mut:#6d5c48;--line:#e2d5bd;--acc:#a3301f;--acc2:#b8862f;--acc-bg:#f6e3d6;--gold-bg:#f7ecd2;--blue:#2f5a8a;--blue-bg:#e3ecf6;--green:#3f7a3a;--green-bg:#e4f0dc;--side:#efe6d4;--shadow:0 1px 2px rgba(60,40,10,.08),0 8px 24px rgba(60,40,10,.08);
--m-grass:#c9d3a0;--m-road:#e3d6b8;--m-stone:#d6cdb9;--m-dirt:#d8bf92;--m-tree:#8fa66a;--m-water:#8fbcd4;--m-bridge:#a8865a;--m-wall:#857360;--m-gate:#b8862f;--m-b:#c9b393;--m-bk:#a3301f}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#1b1610;--card:#241d15;--ink:#efe5d2;--mut:#b5a58c;--line:#3a3024;--acc:#e0705a;--acc2:#d9aa52;--acc-bg:#3a2119;--gold-bg:#33291a;--blue:#8db6e6;--blue-bg:#1d2a3a;--green:#8fc884;--green-bg:#1e2c1b;--side:#211a13;--shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.3);--m-grass:#4a5236;--m-road:#6e6450;--m-stone:#635c4f;--m-dirt:#6e5c3e;--m-tree:#34452a;--m-water:#2f5568;--m-bridge:#6b5232;--m-wall:#2e261d;--m-gate:#d9aa52;--m-b:#7d6d55;--m-bk:#e0705a;color-scheme:dark}}
:root[data-theme=dark]{--bg:#1b1610;--card:#241d15;--ink:#efe5d2;--mut:#b5a58c;--line:#3a3024;--acc:#e0705a;--acc2:#d9aa52;--acc-bg:#3a2119;--gold-bg:#33291a;--blue:#8db6e6;--blue-bg:#1d2a3a;--green:#8fc884;--green-bg:#1e2c1b;--side:#211a13;--shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.3);--m-grass:#4a5236;--m-road:#6e6450;--m-stone:#635c4f;--m-dirt:#6e5c3e;--m-tree:#34452a;--m-water:#2f5568;--m-bridge:#6b5232;--m-wall:#2e261d;--m-gate:#d9aa52;--m-b:#7d6d55;--m-bk:#e0705a;color-scheme:dark}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--ink);font:19px/1.65 'Alegreya Sans','Segoe UI',system-ui,sans-serif}
h1,h2,h3{font-family:Cinzel,'Times New Roman',serif;line-height:1.2;text-wrap:balance;margin:0}
a{color:var(--acc)}
kbd{display:inline-block;min-width:1.7em;padding:.05em .45em;margin:0 .08em;border:1px solid var(--line);border-bottom-width:3px;border-radius:6px;background:var(--card);font:700 .82em/1.5 'Alegreya Sans',sans-serif;text-align:center;color:var(--ink);white-space:nowrap}
.layout{display:grid;grid-template-columns:260px minmax(0,1fr);min-height:100vh}
nav.side{position:sticky;top:0;height:100vh;overflow:auto;background:var(--side);border-right:1px solid var(--line);padding:28px 18px 28px max(18px,env(safe-area-inset-left,0px))}
nav.side .brand{font:900 30px/1 Cinzel,serif;letter-spacing:.14em;color:var(--acc)}
nav.side .brand small{display:block;font:600 12px/1.4 'Alegreya Sans',sans-serif;letter-spacing:.12em;color:var(--mut);margin-top:6px;text-transform:uppercase}
nav.side ol{list-style:none;padding:0;margin:22px 0 0;counter-reset:c}
nav.side li{counter-increment:c}
nav.side a{display:flex;gap:10px;align-items:baseline;padding:6px 10px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:16px;line-height:1.35}
nav.side a:before{content:counter(c);font:700 12px Cinzel,serif;color:var(--mut);min-width:18px}
nav.side a:hover{background:var(--card)}
nav.side a.on{background:var(--acc);color:#fff}nav.side a.on:before{color:#fff}
nav.side .app{margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:15px}
nav.side .app a:before{content:'§'}
.mtop{display:none}
main{min-width:0;padding:0 max(16px,env(safe-area-inset-right,0px)) 80px max(16px,env(safe-area-inset-left,0px))}
.wrap{max-width:780px;margin:0 auto}
/* capa */
.cover{position:relative;margin:0 calc(-1 * max(16px,env(safe-area-inset-left,0px))) 0;min-height:560px;display:flex;align-items:flex-end;background:#120e0a center/cover no-repeat;color:#f5e9cf;overflow:hidden}
.cover:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,8,6,.1) 0%,rgba(10,8,6,.35) 45%,rgba(10,8,6,.92) 100%)}
.cover .in{position:relative;z-index:1;max-width:780px;margin:0 auto;padding:40px 24px 48px;width:100%}
.cover .kick{font:700 13px/1 'Alegreya Sans',sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#e8c27a}
.cover h1{font-size:clamp(46px,8vw,76px);letter-spacing:.06em;margin:12px 0 10px;color:#fff6e0}
.cover p{font-size:21px;max-width:36ch;margin:0 0 22px;color:#efe2c8}
.btns{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;font:700 17px 'Alegreya Sans',sans-serif;text-decoration:none;border:2px solid transparent}
.btn.p{background:#c8402a;color:#fff}.btn.p:hover{background:#ad3420}
.btn.s{border-color:rgba(255,240,210,.5);color:#fff6e0}.btn.s:hover{background:rgba(255,255,255,.1)}
/* capítulos */
section.ch{padding:64px 0 8px;border-bottom:1px solid var(--line)}
.ch-h{margin-bottom:20px}
.ch-n{font:700 13px/1 'Alegreya Sans',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--acc)}
.ch-h h2{font-size:clamp(30px,4.6vw,40px);margin:10px 0 8px}
.ch-sub{font-size:21px;color:var(--mut);margin:0;max-width:52ch}
h3{font-size:22px;margin:34px 0 10px}
p{margin:0 0 16px;max-width:66ch}
ul.plain{padding-left:22px;margin:0 0 16px}ul.plain li{margin:6px 0}
.learn{display:flex;gap:16px;align-items:flex-start;background:var(--gold-bg);border-radius:14px;padding:14px 18px;margin:0 0 26px}
.learn span{font:700 12px/1.9 'Alegreya Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--acc2);white-space:nowrap}
.learn ul{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:17px}
.learn li:before{content:'✦ ';color:var(--acc2)}
/* figuras */
figure{margin:24px 0}
.photo img,.shot img{display:block;width:100%;border-radius:12px;box-shadow:var(--shadow)}
figcaption{font-size:16px;color:var(--mut);margin-top:8px}
.anno .shot{position:relative}
.mk{position:absolute;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;background:var(--acc);color:#fff;font:800 15px/30px 'Alegreya Sans',sans-serif;text-align:center;box-shadow:0 0 0 3px #fff,0 3px 8px rgba(0,0,0,.4);transition:transform .15s}
.anno.side{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px;align-items:start}.anno.side .legend{grid-template-columns:1fr;margin:0}
@media (max-width:620px){.anno.side{grid-template-columns:minmax(0,1fr)}.anno.side .shot{max-width:280px}}
.mk.hi{transform:translate(-50%,-50%) scale(1.35)}
.legend{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px 18px}
.legend li{display:flex;gap:10px;align-items:flex-start;font-size:17px;line-height:1.4;padding:4px 6px;border-radius:8px;cursor:default}
.legend li.hi{background:var(--acc-bg)}
.legend li>b{flex:none;width:24px;height:24px;border-radius:50%;background:var(--acc);color:#fff;font:800 13px/24px 'Alegreya Sans',sans-serif;text-align:center;margin-top:1px}
/* chamadas */
.call{display:flex;gap:14px;border-radius:14px;padding:14px 18px;margin:22px 0;background:var(--blue-bg)}
.call .ci{font-size:24px;line-height:1.2}
.call b{display:block;margin-bottom:2px}
.call.warn{background:var(--acc-bg)}.call.key{background:var(--gold-bg)}.call.fun{background:var(--green-bg)}
/* cartões */
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:20px 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;box-shadow:var(--shadow)}
.card .ic{font-size:30px;line-height:1}
.card h4{font:700 19px/1.3 Cinzel,serif;margin:10px 0 6px}
.card p{font-size:17px;margin:0;color:var(--mut)}
/* vocações */
.voc{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:20px 0}
.vc{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:var(--shadow);display:flex;flex-direction:column}
.vc img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;max-width:100%}
.vc .b{padding:14px 16px 16px}
.vc h4{font:700 22px Cinzel,serif;margin:0}
.vc .for{font-size:16px;color:var(--acc);font-weight:700;margin:2px 0 10px}
.bar{display:grid;grid-template-columns:62px 1fr;align-items:center;gap:8px;font-size:14px;color:var(--mut);margin:4px 0}
.bar i{display:block;height:8px;border-radius:4px;background:var(--line);position:relative;overflow:hidden}
.bar i:after{content:'';position:absolute;inset:0 auto 0 0;width:var(--v);background:var(--acc2);border-radius:4px}
.vc p{font-size:16px;margin:10px 0 0}
/* teclado */
.keys{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:18px 0}
.kc{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.kc .kk{flex:none;min-width:64px;text-align:center}
.kc kbd{font-size:16px}
.kc span{font-size:17px;line-height:1.3}
.kc.big{border-color:var(--acc);box-shadow:inset 4px 0 0 var(--acc)}
/* regras */
.rules{counter-reset:r;display:grid;gap:14px;margin:20px 0}
.rule{counter-increment:r;display:grid;grid-template-columns:56px 1fr;gap:16px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;box-shadow:var(--shadow)}
.rule:before{content:counter(r);width:56px;height:56px;border-radius:50%;background:var(--acc);color:#fff;font:900 28px/56px Cinzel,serif;text-align:center}
.rule h4{font:700 21px/1.3 Cinzel,serif;margin:4px 0 6px}
.rule p{margin:0;font-size:18px}
/* mapa */
.map{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;box-shadow:var(--shadow);margin:20px 0}
.map .sv{overflow-x:auto}
.map svg{display:block;width:100%;min-width:520px;height:auto;border-radius:10px}
.map .bo{fill:var(--m-b);stroke:rgba(0,0,0,.18);stroke-width:1}
.map .bk{fill:var(--m-b);stroke:var(--m-bk);stroke-width:2.5}
.pin circle{fill:var(--acc);stroke:#fff;stroke-width:2.5}
.pin text{fill:#fff;font:800 13px 'Alegreya Sans',sans-serif;text-anchor:middle}
.pin.here circle{fill:#d98b1a}
.pin.hi circle{stroke:#ffd77a;stroke-width:5}
.gate text{fill:var(--ink);font:700 13px 'Alegreya Sans',sans-serif;paint-order:stroke;stroke:var(--card);stroke-width:4px}
.mleg{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px 14px}
.mleg li{display:flex;gap:10px;align-items:center;font-size:16px;line-height:1.3;padding:3px 6px;border-radius:8px}
.mleg li.hi{background:var(--acc-bg)}
.mleg b{flex:none;width:24px;height:24px;border-radius:50%;background:var(--acc);color:#fff;font:800 13px/24px 'Alegreya Sans',sans-serif;text-align:center}
.mleg b.star{background:#d98b1a}
.mleg em{color:var(--mut);font-style:normal;display:block;font-size:14px}
/* missões */
.quests{list-style:none;padding:0;margin:20px 0;display:grid;gap:10px}
.q{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;cursor:pointer;transition:background .15s}
.q:hover{border-color:var(--acc2)}
.q input{appearance:none;width:28px;height:28px;border:2px solid var(--acc2);border-radius:8px;margin:2px 0 0;display:grid;place-content:center;cursor:pointer;background:var(--card)}
.q input:checked{background:var(--green);border-color:var(--green)}
.q input:checked:after{content:'✓';color:#fff;font:900 18px/1 sans-serif}
.q h4{font:700 19px/1.3 'Alegreya Sans',sans-serif;margin:2px 0 2px}
.q h4 small{font-weight:700;color:var(--acc2);margin-right:6px}
.q p{font-size:17px;margin:0;color:var(--mut)}
.q.done{background:var(--green-bg)}.q.done h4{text-decoration:line-through;text-decoration-color:var(--green)}
.qbar{display:flex;align-items:center;gap:12px;font-size:16px;color:var(--mut)}
.qbar i{flex:1;height:10px;background:var(--line);border-radius:5px;overflow:hidden}.qbar i b{display:block;height:100%;width:0;background:var(--green);transition:width .3s}
/* golpes */
.atk{display:grid;grid-template-columns:200px 1fr;gap:20px;align-items:center;margin:20px 0}
.atk svg{width:100%;height:auto}
.tbl{overflow-x:auto;margin:16px 0}
table{border-collapse:collapse;width:100%;font-size:17px;min-width:460px}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}
th{font:700 13px 'Alegreya Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
/* necessidades */
.need{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:20px 0}
.need .card .t{font:800 30px/1 'Alegreya Sans',sans-serif;color:var(--acc);margin:8px 0 2px}
.need .card .t small{font-size:15px;color:var(--mut);font-weight:600}
/* escada */
.ladder{position:relative;margin:24px 0;padding-left:44px}
.ladder:before{content:'';position:absolute;left:17px;top:10px;bottom:10px;width:4px;border-radius:2px;background:linear-gradient(var(--acc2),var(--acc))}
.step{position:relative;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:0 0 14px;box-shadow:var(--shadow)}
.step:before{content:attr(data-s);position:absolute;left:-44px;top:12px;width:38px;height:38px;border-radius:50%;background:var(--card);border:3px solid var(--acc2);font:900 16px/32px Cinzel,serif;text-align:center;color:var(--acc)}
.step h4{font:700 20px/1.3 Cinzel,serif;margin:0 0 4px}
.step .when{font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--acc2)}
.step p{font-size:17px;margin:4px 0 0}
.paths{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:20px 0}
/* faq */
details{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:10px 0;padding:0 18px}
summary{cursor:pointer;font-weight:700;font-size:18px;padding:14px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}
summary:after{content:'+';font-size:24px;line-height:1;color:var(--acc)}
details[open] summary:after{content:'–'}
details p{font-size:17px;margin:0 0 16px}
.appx{margin:40px 0 0;background:var(--gold-bg);border-radius:16px;padding:22px 24px}
.appx h3{margin:0 0 6px}
footer{text-align:center;color:var(--mut);font-size:15px;padding:40px 0 0}
@media (max-width:900px){
 .layout{grid-template-columns:1fr}
 nav.side{display:none}
 .mtop{display:flex;position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--side);border-bottom:1px solid var(--line);padding:10px max(16px,env(safe-area-inset-right,0px)) 10px max(16px,env(safe-area-inset-left,0px));align-items:center;gap:12px}
 .mtop b{font:900 20px Cinzel,serif;letter-spacing:.12em;color:var(--acc)}
 .mtop select{flex:1;min-width:0;font:600 16px 'Alegreya Sans',sans-serif;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
 body:before{content:'';position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--side)}
 .cover{margin:0 calc(-1 * max(16px,env(safe-area-inset-left,0px)));min-height:480px}
 .atk{grid-template-columns:1fr}.atk svg{max-width:220px;margin:0 auto}
 html{scroll-padding-top:70px}
}
@media (max-width:520px){body{font-size:18px}.mk{width:24px;height:24px;font-size:13px;line-height:24px}.rule{grid-template-columns:1fr}.cover p{font-size:19px}}
`;

const atkSvg = `<svg viewBox="0 0 200 260" aria-label="Onde cada golpe acerta"><g fill="none" stroke="var(--mut)" stroke-width="3" stroke-linecap="round"><circle cx="100" cy="46" r="22" fill="var(--card)"/><path d="M100 70v86M100 88l-40 40M100 88l40 40M100 156l-30 80M100 156l30 80"/></g>
<g font-family="Alegreya Sans,sans-serif" font-weight="800" font-size="13"><circle cx="100" cy="46" r="30" fill="none" stroke="var(--acc)" stroke-width="3" stroke-dasharray="5 4"/><text x="138" y="30" fill="var(--acc)">DE CIMA</text><text x="138" y="45" fill="var(--mut)" font-weight="600">cabeça</text>
<rect x="72" y="80" width="56" height="70" rx="10" fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="5 4"/><text x="4" y="104" fill="var(--blue)">LATERAL</text><text x="4" y="119" fill="var(--blue)">ESTOCADA</text><text x="4" y="134" fill="var(--mut)" font-weight="600">tronco</text>
<ellipse cx="100" cy="205" rx="46" ry="36" fill="none" stroke="var(--green)" stroke-width="3" stroke-dasharray="5 4"/><text x="148" y="214" fill="var(--green)">DE BAIXO</text><text x="148" y="229" fill="var(--mut)" font-weight="600">pernas</text></g></svg>`;

const html = (SITE ? '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<link rel="icon" href="favicon.ico?v=2" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="favicon.svg?v=2"><link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="Guia do Viajante de Nae: tudo o que você precisa para começar, sobreviver ao primeiro dia e escolher os seus objetivos.">\n' : '') + `<title>Guia do Viajante · Nae</title>
${SITE ? '' : '<meta name="claude:viewport-fit-sides" content="cover">'}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;0,900;1,400&display=swap">
<style>${css}
.pmap{margin:22px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card);box-shadow:var(--shadow);overflow-x:auto}
.pmap svg{display:block;width:100%;min-width:560px;height:auto}
.pmap .nd rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5}.pmap .nd.k rect{fill:var(--gold-bg);stroke:var(--acc2);stroke-width:2}.pmap .nd.y rect{fill:var(--acc-bg);stroke:var(--acc)}.pmap .nd.sh rect{fill:var(--side);stroke-dasharray:5 4}
.pmap text{fill:var(--ink);font:700 15px 'Alegreya Sans',sans-serif}.pmap text.s{fill:var(--mut);font-weight:400;font-size:12.5px}.pmap .ar{stroke:var(--mut);stroke-width:1.6;fill:none;marker-end:url(#ah)}.pmap .ar.a{stroke:var(--acc)}.pmap .ar.d{stroke-dasharray:4 4}.pmap .lb{fill:var(--acc);font-size:12.5px;font-weight:700}
.pmap #ah path{fill:var(--mut)}.pmap figcaption{font-size:15px;color:var(--mut);margin-top:8px}
.route{margin:22px 0;border:1px solid var(--line);border-radius:14px;background:var(--card);box-shadow:var(--shadow);overflow:hidden}
.route>h4{margin:0;padding:12px 16px;background:var(--gold-bg);font:700 19px/1.3 Cinzel,serif;color:var(--ink);border-bottom:1px solid var(--line)}.route>h4 small{display:block;font:400 15px 'Alegreya Sans',sans-serif;color:var(--mut);margin-top:2px}
.route ol{list-style:none;margin:0;padding:6px 16px 10px;counter-reset:r}.route li{counter-increment:r;position:relative;padding:10px 0 10px 44px;border-bottom:1px dashed var(--line)}.route li:last-child{border-bottom:0}
.route li:before{content:counter(r);position:absolute;left:0;top:10px;width:30px;height:30px;border-radius:50%;background:var(--acc);color:#fff;font:800 15px/30px 'Alegreya Sans',sans-serif;text-align:center}
.route li b.t{display:block}.route .risk{margin:0;padding:10px 16px;background:var(--acc-bg);font-size:16px;border-top:1px solid var(--line)}
.houses{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin:16px 0}.houses div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card)}.houses b{display:block;font-family:Cinzel,serif}.houses small{color:var(--mut);font-size:15px;line-height:1.4;display:block}
.three{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:14px 0}.three div{border-radius:12px;padding:12px;background:var(--blue-bg)}.three b{display:block;font-size:22px;color:var(--blue)}
</style>${SITE ? '\n</head>\n<body>' : ''}
<div class="mtop"><b>NAE</b><select id="jump" aria-label="Ir para o capítulo">${CH.map((c, i) => `<option value="${c[0]}">${i + 1}. ${c[1]}</option>`).join('')}</select></div>
<div class="layout">
<nav class="side" aria-label="Capítulos"><div class="brand">NAE<small>Guia do Viajante</small></div><ol>${CH.map(c => `<li><a href="#${c[0]}">${c[1]}</a></li>`).join('')}</ol><div class="app"><a href="${SITE ? 'regras.html' : '#apendice'}">Apêndice: todas as regras</a></div></nav>
<main>
<div class="cover" style="background-image:url('${I.capa}')"><div class="in">
<div class="kick">O guia oficial para quem está chegando</div>
<h1>Guia do Viajante</h1>
<p>Tudo o que você precisa para chegar em Nae, sobreviver ao primeiro dia e escrever a sua própria história.</p>
<div class="btns"><a class="btn p" href="#bemvindo">Começar a ler →</a><a class="btn s" href="#dia1">Já sei o básico: os primeiros passos</a></div>
</div></div>
<div class="wrap">

<section class="ch" id="bemvindo">${head(0, 'Uma cidade medieval viva, onde você pode ser quem quiser.')}
<p>Nae é um RPG online. <b>RPG</b> quer dizer que você vive a vida de um personagem: ele fica mais forte com o tempo, conversa com as pessoas e escolhe o próprio caminho. <b>Online</b> quer dizer que seus amigos podem estar na mesma cidade que você.</p>
<p>A cidade não espera por você. Os moradores acordam, vão trabalhar, almoçam na taverna, fofocam, se casam, conspiram e dormem. Você chega de outra dimensão, com 30 moedas de ouro e pouco mais, e decide o que fazer.</p>
<div class="cards">
<div class="card"><div class="ic">🏘️</div><h4>Uma cidade viva</h4><p>Cada morador tem casa, trabalho, rotina e opinião sobre você, e lembra dela mesmo quando o reino reabre. Quem morre não volta: outro chega de fora para o lugar.</p></div>
<div class="card"><div class="ic">🧭</div><h4>Seu caminho</h4><p>Guerreiro, mercador, ladrão, nobre… ou rei. Não existe jeito errado de jogar.</p></div>
<div class="card"><div class="ic">⚔️</div><h4>Perigo de verdade</h4><p>Lutas pedem estratégia, feridas sangram e crimes têm testemunhas.</p></div>
</div>
${tip('Como ler este guia', 'Não precisa ler tudo de uma vez. Leia até o capítulo 7 (“O seu primeiro dia”), entre no jogo e siga o painel dos Primeiros Passos. Volte quando tiver curiosidade. As regras completas ficam no apêndice, no fim.', 'key')}
</section>

<section class="ch" id="heroi">${head(1, 'Três minutos e você está dentro.')}
${learn(['como criar o personagem', 'o que é um reino', 'qual vocação escolher depois'])}
<h3>Passo a passo</h3>
<ol class="plain">
<li>Na tela inicial, clique em <b>Jogar</b>.</li>
<li>Clique em <b>+ Novo plebeu</b>, escolha um nome, o corpo, a roupa e as cores (o herói do meio da tela muda ao vivo).</li>
<li>Clique em <b>Criar e jogar</b>. Da próxima vez, o herói já aparece em <b>Seus heróis</b>: escolha e clique em <b>Jogar</b>.</li>
<li>Em <b>Reinos</b>, entre num reino aberto ou clique em <b>Criar reino</b> para abrir o seu.</li>
</ol>
${tip('O que é um reino?', 'É uma partida. Cada jogador pode abrir o seu, e os amigos entram pela lista ou por um código. A cidade de um reino fica guardada: dá para voltar a ela depois, com tudo como estava.')}
<h3>Escolha a sua vocação</h3>
<p>Todo herói novo chega a Nae como <b>plebeu</b>: roupa do corpo, 30 de ouro e só os punhos. A <b>vocação</b> vem depois, na guilda: você junta o dinheiro, compra a arma básica (150) e paga a matrícula ao mestre. Nos <b>Primeiros Passos</b> (capítulo 7) a matrícula custa 150; depois, 250. Quem faz os passos costuma chegar lá em uns 15 minutos.</p>
<p>A vocação é o seu estilo de luta. Ela muda a vida, a mana e as habilidades, mas não prende você: qualquer vocação pode trabalhar, comprar casa ou virar nobre.</p>
<div class="voc">
<div class="vc"><img src="${I.k}" alt="O cavaleiro"><div class="b"><h4>Cavaleiro</h4><div class="for">Para quem gosta de ficar na frente</div>
<div class="bar">Vida<i style="--v:100%"></i></div><div class="bar">Defesa<i style="--v:100%"></i></div><div class="bar">Alcance<i style="--v:25%"></i></div><div class="bar">Facilidade<i style="--v:95%"></i></div>
<p>Espada e escudo. Aguenta muito (leva 30% menos dano) e defende com o escudo. <b>A melhor escolha para começar.</b> Mestre: Sor Bertrand, no Quartel da Guarda.</p></div></div>
<div class="vc"><img src="${I.a}" alt="O atirador"><div class="b"><h4>Atirador</h4><div class="for">Para quem gosta de distância</div>
<div class="bar">Vida<i style="--v:65%"></i></div><div class="bar">Defesa<i style="--v:40%"></i></div><div class="bar">Alcance<i style="--v:85%"></i></div><div class="bar">Facilidade<i style="--v:70%"></i></div>
<p>Arco e adaga. Ataca de longe, tem 20% de chance de golpe crítico e pode atirar sozinho no modo automático (${K('R')}). Mestra: Ilsa, no Pavilhão dos Arqueiros.</p></div></div>
<div class="vc"><img src="${I.m}" alt="O mago"><div class="b"><h4>Mago</h4><div class="for">Para quem gosta de poder</div>
<div class="bar">Vida<i style="--v:55%"></i></div><div class="bar">Defesa<i style="--v:30%"></i></div><div class="bar">Alcance<i style="--v:70%"></i></div><div class="bar">Facilidade<i style="--v:45%"></i></div>
<p>Cinco magias, uma de cada elemento (fogo, ar, terra, água e luz), nas teclas ${K('1')} a ${K('5')}. Cura aliados, solta fogo e congela inimigos. Mestre: Aurelian, na Escola de Magia.</p></div></div>
</div>
</section>

<section class="ch" id="tela">${head(2, 'Tudo o que aparece na tela, explicado.')}
${learn(['o que é cada medalhão', 'onde ficam os avisos', 'como saber o que dá para fazer'])}
${fig(I.hud, 'A tela do jogo com um plebeu recém-chegado à praça do mercado', [[...at(MK.tela.medalhoes, 2), '<b>Medalhões</b>: relógio, fome e sede, frio e corpo. Veja de perto logo abaixo.'], [...at(MK.tela.chat, -6), '<b>Chat e avisos</b>: o que acontece na cidade. Aperte Enter para falar.'], [...at(MK.tela.atalhos), '<b>Atalhos</b>: mapa, jornada, ajuda e menu.'], [...at(MK.tela.trilha, -12.3), '<b>Primeiros Passos</b>: o que fazer agora. Some sozinho quando você termina, ou no “Já conheço o jogo”.'], [...at(MK.tela.seta, 0, -4), '<b>Seta verde-água</b>: aponta para onde ir. Perto do lugar vira um anel no chão.'], [...at(MK.tela.voce, 0, -6), '<b>Você</b>, recém-chegado, como plebeu.']], 'A tela do jogo no primeiro minuto: o painel dos Primeiros Passos e a seta mostram o caminho até o quadro de avisos.')}
<h3>Os medalhões, de perto</h3>
${fig(I.med, 'Os medalhões da borda esquerda', [[...at(MK.medalhoes.itens[0]), '<b>Relógio</b>: a hora do dia. Um dia inteiro dura 12 minutos.'], [...at(MK.medalhoes.itens[1]), '<b>Fome e sede</b>: os dois arcos esvaziam com o tempo.'], [...at(MK.medalhoes.itens[2]), '<b>Frio</b>: o termômetro sobe à noite, fora de casa.'], [...at(MK.medalhoes.itens[3]), '<b>Seu corpo</b>: vida (anel de fora), mana (meio) e fôlego (dentro). A silhueta mostra as partes feridas.'], [...at(MK.medalhoes.itens[4]), '<b>Estação e dia</b>: são 4 estações de 7 dias.']], '', 'side')}
${tip('O segredo da tela', `Fique de olho no <b>aviso de ação</b>, a etiqueta escura que aparece embaixo do seu herói (veja a foto do quadro de avisos, no capítulo 7). Sempre que houver algo para fazer por perto (falar, beber, abrir um baú, sentar), ele aparece. Basta apertar ${K('F')}.`, 'key')}
<h3>O menu do jogo</h3>
<p>Aperte ${K('TAB')} para abrir o menu. O mundo continua andando enquanto ele está aberto, então feche antes de uma briga!</p>
${fig(I.menu, 'O menu do jogo na aba Personagem', [[...at(MK.painel.abas), '<b>Abas</b>: personagem, inventário, talentos, habilidades, jornada, mapa, negócios, casas…'], [...at(MK.painel.barras), '<b>Barras</b>: vida, mana, estamina e experiência.'], [...at(MK.painel.corpo, 1.6), '<b>Corpo</b>: cada parte pode se ferir.'], [...at(MK.painel.sobrev, 1.6), '<b>Sobrevivência</b>: fome, sede e frio em números.'], [...at(MK.painel.mochila, 1.6), '<b>Mochila</b>: você começa com 3 poções de vida, 2 de mana, 3 bandagens e um cantil que nunca seca.']], '')}
</section>

<section class="ch" id="controles">${head(3, 'Dez teclas para começar. O resto vem com o tempo.')}
${learn(['andar, falar e lutar', 'as teclas mais importantes', 'jogar no celular'])}
<div class="keys">
<div class="kc big"><div class="kk">${K('F')}</div><span><b>Interagir</b>: falar, beber, coletar, abrir, sentar. A tecla mais importante do jogo.</span></div>
<div class="kc"><div class="kk">${K('W')}${K('A')}${K('S')}${K('D')}</div><span><b>Andar</b> (ou clique no chão)</span></div>
<div class="kc"><div class="kk">${K('Shift')}</div><span><b>Correr</b> (gasta estamina)</span></div>
<div class="kc"><div class="kk">🖱️ esq.</div><span><b>Escolher o alvo</b> ou andar até o lugar</span></div>
<div class="kc"><div class="kk">${K("'")}</div><span><b>Trocar de barra</b> (tecla à esquerda do 1): Vocação, Arma, Corpo a corpo</span></div>
<div class="kc"><div class="kk">${K('G')}</div><span><b>Guardar ou sacar</b> a arma</span></div>
<div class="kc"><div class="kk">${K('1')}–${K('8')}</div><span><b>Golpes e habilidades</b> da barra aberta. Segure para um golpe mais forte.</span></div>
<div class="kc"><div class="kk">${K('Q')} ${K('B')}</div><span><b>Poção de vida</b> e <b>bandagem</b></span></div>
<div class="kc"><div class="kk">${K('TAB')} ${K('M')}</div><span><b>Menu</b> e <b>mapa</b></span></div>
<div class="kc"><div class="kk">${K('Enter')}</div><span><b>Chat</b>: escrever para os outros jogadores</span></div>
</div>
<h3>Para quando você estiver mais à vontade</h3>
<ul class="plain">
<li>${K('C')} esquiva · ${K('R')} liga o ataque automático, que anda até o alvo (veja o capítulo 8)</li>
<li>${K('H')} pega, carrega e larga objetos e pessoas caídas</li>
<li>${K('T')} (segurar) abre a roda de emoções: saudar, dançar, apontar…</li>
<li>${K('Ctrl')} agacha · ${K('V')} senta no chão · clique numa cadeira ou cama de perto para sentar ou deitar</li>
<li>${K('Esc')} pausa: configurações, guia e sair</li>
</ul>
${tip('No celular', 'Deite o celular. Aparece um joystick à esquerda para andar e, à direita, os botões de ataque, defesa, F (que acende quando há algo perto) e sacar a arma. A mira vai sozinha no inimigo mais perto.')}
</section>

<section class="ch" id="regras">${head(4, 'Se você só lembrar de três coisas, que sejam estas.')}
<div class="rules">
<div class="rule"><div><h4>${K('F')} conversa. O clique escolhe.</h4><p>Clicar em alguém só marca a pessoa, mas o próximo golpe vai nela. Para falar com um morador, chegue perto e aperte F. Para soltar, clique de novo.</p></div></div>
<div class="rule"><div><h4>Guarde a arma na cidade.</h4><p>Aperte ${K('G')}. Sentinelas não gostam de espada na mão: são três avisos e depois elas atacam. Saque de novo só fora dos portões.</p></div></div>
<div class="rule"><div><h4>Caído, você tem 30 segundos.</h4><p>Se a vida acabar, você cai. Um amigo pode te levantar ou te carregar até a Irmã Lúmina, na Catedral. Ande acompanhado e leve bandagens.</p></div></div>
</div>
</section>

<section class="ch" id="cidade">${head(5, 'Os lugares que você vai visitar primeiro.')}
${learn(['onde fica cada coisa', 'para que serve cada lugar', 'por onde sair da cidade'])}
<div class="map"><div class="sv">${mapSvg}</div><ol class="mleg">${mapLeg}</ol></div>
<p>O mapa acima mostra a cidade vista de cima, com o castelo ao norte. No jogo, o mapa (${K('M')}) começa escuro e vai se revelando conforme você anda: explore!</p>
${tip('Onde cada um está', 'Os moradores têm horário. Das 22h às 6h a cidade dorme: as lojas ficam sem atendente e as ruas esvaziam. Se alguém não está no lugar, volte de dia.', 'tip')}
</section>

<section class="ch" id="dia1">${head(6, 'Os Primeiros Passos: sete passos para os seus primeiros 30 minutos.')}
<p>Quem chega pela primeira vez ganha um painel no canto direito da tela, <b>Primeiros Passos</b>, com o passo da vez e uma seta que aponta para onde ir. Cada passo concluído paga um pouco de ouro (10, 15 e 20 nos passos 2 a 4) e o passo 6 dá 3 poções de vida. Já jogou antes? Clique em <b>Já conheço o jogo</b> e o painel some; dá para reabrir na Jornada. Abaixo, os mesmos passos para marcar.</p>
<div class="qbar"><span id="qn">0 de ${QUESTS.length}</span><i><b id="qb"></b></i></div>
<ol class="quests">${QUESTS.map((q, i) => `<li><label class="q"><input type="checkbox" data-q="${i}"><div><h4><small>${i + 1}</small>${q[0]}</h4><p>${q[1]}</p></div></label></li>`).join('')}</ol>
${fig(I.trilha, 'O painel dos Primeiros Passos e o marcador no quadro de avisos', [[...at(MK.trilha.painel, -12.3), '<b>O passo da vez</b>, com o que fazer. O botão de traço recolhe o painel.'], [...at(MK.trilha.pular, 6.5), '<b>Já conheço o jogo</b>: dispensa a trilha (reabre na Jornada).'], [...at(MK.trilha.quadro, 0, -6), '<b>Marcador</b>: o anel e a seta verde-água em cima do lugar certo.'], [...at(MK.trilha.voce, 0, -6), '<b>Você</b>. Chegue perto e aperte F.']], 'O primeiro passo: ler o quadro de avisos da praça do mercado.')}
${fig(I.falar, 'Conversa com Borin, o Mercador', [[...at(MK.conversa.nome, 1.6), '<b>Quem é</b>: nome e retrato do morador.'], [...at(MK.conversa.opiniao, -9), '<b>O que ele acha de você</b>. Melhora com presentes, trabalho e boas ações.'], [...at(MK.conversa.ouro, 2.6), '<b>Seu ouro</b>.'], [...at(MK.conversa.negociar, -1.5), '<b>Negociar</b>: comprar ferramentas e vender o que você caçou.'], [...at(MK.conversa.turno, -1.5), '<b>Trabalhar um turno</b>: ganhe salário em 1 min e 15 s. Bom para o passo 2 e para juntar a vocação.'], [...at(MK.conversa.ajuda, -1.5), '<b>Precisa de ajuda?</b>: pequenos serviços que pagam bem para quem está começando.']], 'Apertando F perto do Borin, no Empório. Toda conversa mostra o que dá para fazer com aquela pessoa.')}
${tip('Terminou os sete?', 'Agora você conhece o básico e tem uma vocação. Vá ao capítulo 13 (“Seus objetivos”) para escolher o que perseguir a seguir. Fome, sede e frio avisam no chat antes de ficar perigoso: leia os avisos.', 'fun')}
</section>

<section class="ch" id="luta">${head(7, 'A luta em Nae é como uma dança: lado, altura e tempo.')}
${learn(['os quatro golpes', 'como defender', 'o que fazer quando cair'])}
${fig(I.luta, 'O arco do golpe aparece no chão', [[...at(MK.combate.voce, -3, -10), '<b>Você</b>, com a tecla do golpe segurada.'], [...at([(MK.combate.voce[0] + MK.combate.alvos[0][0]) / 2 - 4, MK.combate.alvos[0][1] + 3]), '<b>Arco do golpe</b>: mostra o alcance e quem vai ser atingido.'], [...at(MK.combate.alvos[1], 8, -18), '<b>Onde vai acertar</b>: parte do corpo e força.'], [...at(MK.combate.alvos[0], 3, 2), '<b>Alvos marcados</b> por um anel no chão.']], 'Segurando o clique, o arco aparece. Solte para golpear. O plebeu luta do mesmo jeito, com os punhos: menos alcance, mas cada soco gasta só metade do fôlego.')}
<h3>Os quatro golpes</h3>
<div class="atk">${atkSvg}<div class="tbl"><table><thead><tr><th>Golpe</th><th>Como</th><th>Acerta</th><th>Bom para</th></tr></thead><tbody>
<tr><td><b>Lateral</b></td><td>${K('1')}</td><td>tronco</td><td>o equilibrado, pega até 2 inimigos</td></tr>
<tr><td><b>De cima</b></td><td>${K('2')}</td><td>cabeça</td><td>o mais forte, mas lento</td></tr>
<tr><td><b>Estocada</b></td><td>${K('3')}</td><td>tronco</td><td>rápida e longa</td></tr>
<tr><td><b>De baixo</b></td><td>${K('4')}</td><td>pernas</td><td>o mais rápido, deixa o inimigo lento</td></tr></tbody></table></div></div>
<h3>Defender</h3>
<p>O herói <b>se defende sozinho</b> de quem está à frente: às vezes apara, às vezes esquiva, às vezes contra-ataca. Escudo ajuda muito, e a perícia <b>Defesa</b> melhora tudo com o uso. Pelas costas não há defesa, então não deixe ninguém dar a volta. Para fugir de um golpe forte, esquive com ${K('C')}.</p>
${tip('Cuidado com o fôlego', 'Cada golpe, defesa e esquiva gasta fôlego (a barra de estamina). Sem fôlego, você fica lento e a guarda quebra. Respire entre os ataques.', 'warn')}
<h3>Quando você cai</h3>
<ul class="plain">
<li>Você tem <b>30 segundos</b> no chão.</li>
<li>Um amigo te levanta segurando ${K('F')} ou te carrega (${K('H')}) até a <b>Irmã Lúmina</b>, na Catedral.</li>
<li>Sem ajuda, aperte ${K('R')} para desistir: você acorda no Templo.</li>
</ul>
</section>

<section class="ch" id="corpo">${head(8, 'Seu herói tem corpo, e o corpo tem necessidades.')}
<div class="need">
<div class="card"><div class="ic">🍞</div><h4>Fome</h4><div class="t">~45 min</div><p>Coma pão, frutas, carne, ensopado. Com fome, o herói come sozinho o que tiver na mochila.</p></div>
<div class="card"><div class="ic">💧</div><h4>Sede</h4><div class="t">~30 min</div><p>O cantil bebe sozinho fora da luta. No meio de uma luta longa, beba com a tecla 0. Perto de água, aperte F.</p></div>
<div class="card"><div class="ic">❄️</div><h4>Frio</h4><div class="t">5 min <small>à noite, fora</small></div><p>Fique perto do fogo, entre numa casa ou espere o dia. O inverno é pior.</p></div>
</div>
<p>Fome, sede ou frio no máximo tiram vida aos poucos. Correr e lutar dão mais fome e sede. O jogo avisa no chat antes: com fome, com sede, com frio e de novo quando começa a tirar vida.</p>
<h3>Feridas</h3>
<p>O corpo tem dez partes: cabeça, tronco, dois braços, duas mãos, duas pernas e dois pés. Cada uma pode se ferir e sangrar. Perna ou pé ferido faz mancar; braço ou mão da arma ferido enfraquece o golpe.</p>
<ul class="plain">
<li><b>Sangrando?</b> Bandagem (${K('B')}), fogo para cauterizar ou a Irmã Lúmina.</li>
<li><b>Ferida grave sem tratar</b> pode infeccionar.</li>
<li><b>Perdeu um membro?</b> O ferreiro faz prótese e a Irmã Lúmina devolve com um ritual (o primeiro é de graça).</li>
</ul>
<h3>Equipamento: o que você veste é o que protege</h3>
<p>Abra o menu (${K('TAB')}) na aba <b>Inventário</b>, ou aperte ${K('I')}. O herói aparece com os espaços em volta. Clique num espaço para escolher o que vai nele, ou arraste o item da mochila. O que está vestido aparece no corpo e <b>não ocupa a mochila</b>.</p>
${fig('img/guia/inv-tela.jpg', 'A aba Inventário com a tela de equipamento', [], 'À esquerda, o herói com cabeça, tronco, pernas, pés e mãos de um lado, e costas, mãos da arma e do escudo, amuleto e anéis do outro. Embaixo, o cinto, as armas guardadas, as ferramentas, o espaço escondido e a mochila.')}
<ul class="plain">
<li><b>Armadura em peças.</b> Pano protege 10%, couro 20%, malha 30%, ferro 45% e aço 55%, cada peça na parte que cobre. Sem peça numa parte, o golpe ali entra inteiro.</li>
<li><b>Cada guilda dá um kit.</b> Cavaleiro: cota de malha, elmo aberto e grevas. Arqueiro: couro da cabeça aos pés. Mago: manto, capuz e sapatos.</li>
<li><b>Onde comprar.</b> Pano e couro na Alfaiataria; malha e ferro na Forja e na Armaria. O aço só se fabrica ou se acha no baú de um chefe.</li>
<li><b>Gasta e conserta.</b> As armaduras gastam com os golpes. Conserte na Forja ou na Alfaiataria antes que cheguem a zero.</li>
<li><b>Placas cansam</b> quem não é Cavaleiro.</li>
</ul>
${fig('img/guia/inv-kits.jpg', 'Roupa de baixo, os três kits, pano completo e aço completo', [], 'De frente e de costas: sem peças (roupa de baixo), o kit do Cavaleiro, o do Arqueiro, o do Mago, um conjunto de pano e as placas de aço.')}
<p>Armas guardadas e ferramentas vão em <b>ganchos</b> e aparecem penduradas. A tecla ${K('O')} troca a arma da mão por uma das guardadas.</p>
${fig('img/guia/inv-corpo.jpg', 'O herói com armas e ferramentas penduradas', [], 'Tudo junto, só as armas, só as ferramentas e com a tocha na mão.')}
<p>O <b>cinto de uso rápido</b> leva quatro itens (comida, bebida, poção, bandagem). Use com ${K('Alt')} + ${K('1')} a ${K('4')} ou tocando nos botões do canto esquerdo da tela.</p>
${fig('img/guia/inv-cinto.jpg', 'O cinto de uso rápido na tela do jogo', [], 'Os quatro botões do cinto, acima do peso da mochila.')}
<p>A <b>tocha</b> (Empório) vai na mão do escudo e ilumina de verdade à noite e nos porões. <b>Amuleto</b> e <b>anéis</b> dão bônus pequenos e, com o item do <b>espaço escondido</b>, só aparecem se você for revistado.</p>
${fig('img/guia/inv-tocha.jpg', 'Herói com a tocha acesa à noite', [], 'A luz da tocha em volta do herói; ao fundo, uma fogueira.')}
</section>

<section class="ch" id="lei">${head(9, 'Nae tem guardas, testemunhas e uma guilhotina na praça.')}
<p>Atacar alguém na cidade à vista de uma sentinela deixa você <b>procurado</b> por 5 minutos. As sentinelas gritam, perseguem e levam você para a cadeia. Sair da cidade limpa a ficha.</p>
<div class="cards">
<div class="card"><div class="ic">🙌</div><h4>Render-se (${K('Y')})</h4><p>Fique parado e uma sentinela vem te algemar. É bem melhor do que apanhar.</p></div>
<div class="card"><div class="ic">⛓️</div><h4>A cadeia</h4><p>De 2 a 6 minutos, conforme o crime. Dormir no catre faz o tempo passar mais rápido.</p></div>
<div class="card"><div class="ic">💰</div><h4>Fiança</h4><p>30 de ouro por minuto que falta. Você ou um amigo pagam ao carcereiro.</p></div>
</div>
${tip('Testemunhas importam', 'Se ninguém viu, ninguém prova. Carregar um corpo pela rua, porém, chama atenção: a sentinela vai perguntar aos moradores.', 'fun')}
</section>

<section class="ch" id="dinheiro">${head(10, 'Do primeiro trocado ao seu próprio negócio.')}
${learn(['bicos e turnos', 'coletar recursos', 'subir de ofício'])}
<div class="cards">
<div class="card"><div class="ic">📜</div><h4>Bicos</h4><p>No quadro de avisos da praça: levar água, carregar caixas, varrer. Rápido e sem risco.</p></div>
<div class="card"><div class="ic">⏳</div><h4>Turnos</h4><p>Fale com quem trabalha numa loja e escolha “Trabalhar um turno aqui”. Paga salário a cada 1 min e 15 s.</p></div>
<div class="card"><div class="ic">🪓</div><h4>Coleta</h4><p>Machado, picareta ou foice do Empório. Aperte F perto de uma árvore, pedra ou mato alto.</p></div>
<div class="card"><div class="ic">🐺</div><h4>Caça</h4><p>Contratos da Capitã Varn e o saque dos monstros, vendido ao Borin.</p></div>
</div>
${photo(I.coleta, 'Cortando lenha', 'Um toque no F e o personagem trabalha sozinho até terminar. Andar interrompe.')}
<p>Cada trabalho sobe um <b>ofício</b> (Lenhador, Minerador, Herbalista, Artesão, Comerciante, Mensageiro e Biscateiro), do nível 1 ao 10. Cada nível deixa o trabalho mais rápido e libera recursos melhores.</p>
${tip('Seu próprio negócio', 'Com dinheiro guardado, você pode comprar uma loja ou oficina na Imobiliária. Ela vende sozinha, contrata funcionários e manda mensageiros levarem mercadoria entre os seus negócios. O lucro vai direto para a sua conta no banco.', 'key')}
</section>

<section class="ch" id="lar">${head(11, 'Da cabine na pousada ao casarão no bairro nobre.')}
${photo(I.pousada, 'As cabines da Pousada do Javali Magro', 'As cabines da Pousada do Javali Magro. Cada uma tem cortina com número, catre e baú.')}
<div class="cards">
<div class="card"><div class="ic">🛏️</div><h4>Pousada</h4><p>3 de ouro por dia. Cabine com porta, baú de 12 espaços, e você acorda lá. Fale com Dona Ilsa.</p></div>
<div class="card"><div class="ic">🏠</div><h4>Casa</h4><p>Aluguel por semana ou compra. Porta trancada, baú de 48 espaços e a sua cama. Fale com Mestre Anselmo, na Imobiliária.</p></div>
<div class="card"><div class="ic">🏰</div><h4>Casarão</h4><p>No bairro nobre, pelo preço de bairro nobre. É o primeiro passo para fundar uma família.</p></div>
</div>
${tip('Um cavalo', 'No Estábulo do portão sul (' + K('F') + ' na porta), um cavalo custa 400 de ouro. ' + K('F') + ' monta e desmonta, ' + K('U') + ' assobia. Montado, cada toque em ' + K('Shift') + ' sobe do passo ao trote, ao galope e à disparada; cuidado com o fôlego dele. A pé, perto dele, escove e dê maçã, cenoura, cevada ou trigo: o vínculo sobe, ele cansa menos, se assusta menos e aprende a empinar (' + K('Espaço') + ') e a derrapar. Puxando a carroça da Herdade, monte nele: ela vai atrelada, bem mais rápido que a pé. Marque um destino no mapa (' + K('M') + ' e clique) e aperte ' + K('U') + ' montado: ele vai sozinho, pela estrada. Um amigo sobe na garupa com ' + K('F') + '.')}
${tip('A Herdade da Baía', 'Só existe uma por reino. O primeiro herói que termina os Primeiros Passos recebe a carta de um tio-avô que morreu na Baía da Caveira: quem chega com ela herda a casa em ruína da costa, ao norte do farol. Limpe o mato, conserte o telhado, erga a cerca (a praia de dentro fica sua) e plante o primeiro trigo. Com uma vara de pesca, ' + K('F') + ' perto de qualquer água joga a linha.')}
${tip('Vantagem de ter casa', 'Dentro de uma casa comprada você não sente fome nem sede, e dormir na própria cama deixa você “Bem descansado”. Quem tem casa também acorda nela ao entrar no jogo, em vez de passar pelo portal.')}
<h3>O banco</h3>
<p>O <b>Banco de Nae</b> guarda o seu ouro, empresta dinheiro e recebe o lucro dos seus negócios e aluguéis, mesmo com você fora do jogo.</p>
</section>

<section class="ch" id="objetivos">${head(12, 'Nae não tem um fim. Tem degraus. Até onde você vai subir?')}
<div class="ladder">
<div class="step" data-s="1"><span class="when">Primeira hora</span><h4>Sobreviver</h4><p>Cama na pousada, comida na mochila, a primeira luta e a vocação. Os Primeiros Passos do capítulo 7.</p></div>
<div class="step" data-s="2"><span class="when">Primeiros dias</span><h4>Ganhar a vida</h4><p>Suba um ofício até o nível 3, junte ouro no banco e faça amigos: dê presentes aos moradores (eles têm gostos, marcados com ♥ na conversa).</p></div>
<div class="step" data-s="3"><span class="when">Primeira semana</span><h4>Ter um lar</h4><p>Alugue uma casa e depois compre. Casa comprada com inquilinos rende aluguel toda semana.</p></div>
<div class="step" data-s="4"><span class="when">Quando tiver renda</span><h4>Ser dono</h4><p>Compre uma loja ou oficina, contrate funcionários e monte uma cadeia: a serraria abastece a carpintaria, que abastece a sua loja.</p></div>
<div class="step" data-s="5"><span class="when">Fama</span><h4>Ser alguém</h4><p>Com reputação alta você vira “Honrado” e depois “Herói de Nae”, com descontos e respeito dos guardas. Jure lealdade a uma das casas nobres, faça audiências com o rei, peça um título, case-se.</p></div>
<div class="step" data-s="6"><span class="when">Nobreza</span><h4>Fundar a sua casa</h4><p>Com o título de Lorde, um casarão e 5.000 de ouro, você funda a sua própria família nobre, com brasão, vassalos e soldados.</p></div>
<div class="step" data-s="7"><span class="when">Lenda</span><h4>A coroa</h4><p>A linha de sucessão… ou a força. Quem fundou uma casa pode marchar contra o rei. Os capítulos 14 a 16 contam como.</p></div>
</div>
${photo(I.trono, 'O salão do trono do Castelo de Nae', 'O salão do trono. Um dia, quem sabe, você se senta nele.')}
<h3>Ou escolha um caminho</h3>
<div class="paths">
<div class="card"><div class="ic">🗡️</div><h4>Aventureiro</h4><p>Contratos de caça, chefes fora da cidade e contratos reais do castelo. Fique forte e famoso.</p></div>
<div class="card"><div class="ic">⚖️</div><h4>Mercador</h4><p>Lojas, oficinas, mensageiros e aluguéis. Fique rico enquanto dorme.</p></div>
<div class="card"><div class="ic">🎭</div><h4>Intrigante</h4><p>Segredos, boatos, chantagem e espiões na Rua dos Prazeres. Perigoso e divertido. Veja o capítulo 16.</p></div>
<div class="card"><div class="ic">👑</div><h4>Nobre</h4><p>Favor das casas, casamento, título e, quem sabe, o trono. Veja os capítulos 14 e 15.</p></div>
</div>
</section>


<section class="ch" id="trono">${head(13, 'Quem manda em Nae, e de onde vem o poder de quem manda.')}
${learn(['quem pesa sobre o trono (o mapa de poder)','o que é legitimidade e como ela sobe e desce','a Voz do Povo: comprar apoio nos lugares da cidade','as seis casas e a linha de sucessão'])}
<p>No trono de Nae está um rei. Mas um rei só fica sentado enquanto o reino acredita nele. Essa crença tem nome: <b>legitimidade</b>. Ela vem de três lugares, e quem entende de onde ela vem aprende a erguer um rei, ou a derrubá-lo.</p>
<figure class="pmap"><svg viewBox="0 0 820 560" role="img" aria-label="Mapa de poder de Nae"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs><g class="nd k"><rect x="300" y="14" width="220" height="78" rx="12"/><text x="410" y="38" text-anchor="middle">👑 A Coroa</text><text class="s" x="410" y="57" text-anchor="middle">o rei e a família real</text><text class="s" x="410" y="73" text-anchor="middle">legitimidade = conselho + povo + Fé</text></g><g class="nd "><rect x="20" y="150" width="210" height="92" rx="12"/><text x="125" y="174" text-anchor="middle">🏛 O Conselho</text><text class="s" x="125" y="193" text-anchor="middle">Mão do Rei, Moeda,</text><text class="s" x="125" y="209" text-anchor="middle">Comandante e Meistre</text><text class="s" x="125" y="225" text-anchor="middle">(o peso maior)</text></g><g class="nd "><rect x="305" y="150" width="210" height="92" rx="12"/><text x="410" y="174" text-anchor="middle">📣 O Povo</text><text class="s" x="410" y="193" text-anchor="middle">a Voz do Povo nos</text><text class="s" x="410" y="209" text-anchor="middle">8 lugares da cidade</text><text class="s" x="410" y="225" text-anchor="middle">(quase tanto)</text></g><g class="nd "><rect x="590" y="150" width="210" height="92" rx="12"/><text x="695" y="174" text-anchor="middle">⛪ A Fé</text><text class="s" x="695" y="193" text-anchor="middle">a Irmã Lúmina e o sermão</text><text class="s" x="695" y="209" text-anchor="middle">abençoa ou condena casas</text><text class="s" x="695" y="225" text-anchor="middle">(o resto)</text></g><g class="nd "><rect x="20" y="320" width="300" height="92" rx="12"/><text x="170" y="344" text-anchor="middle">⚔ As casas nobres</text><text class="s" x="170" y="363" text-anchor="middle">Aurenfell (a do rei), Valcarne, Draemor,</text><text class="s" x="170" y="379" text-anchor="middle">Moranthe, Thornvale, Solmire</text><text class="s" x="170" y="395" text-anchor="middle">tropas, ouro, prestígio, lealdade</text></g><g class="nd sh"><rect x="500" y="320" width="300" height="92" rx="12"/><text x="650" y="344" text-anchor="middle">🕯 As sombras</text><text class="s" x="650" y="363" text-anchor="middle">quem vende segredos, venenos</text><text class="s" x="650" y="379" text-anchor="middle">e punhais na cidade</text><text class="s" x="650" y="395" text-anchor="middle">(nunca aparecem no conselho)</text></g><g class="nd y"><rect x="260" y="462" width="300" height="84" rx="12"/><text x="410" y="486" text-anchor="middle">🧭 Você</text><text class="s" x="410" y="505" text-anchor="middle">favor, lealdade, ouro, segredos…</text><text class="s" x="410" y="521" text-anchor="middle">e um dia a sua própria casa</text></g><path class="ar " d="M125,150 C125,110 250,70 298,60"/><path class="ar " d="M410,150 L410,94"/><path class="ar " d="M695,150 C695,110 570,70 522,60"/><text class="lb" x="165" y="100" text-anchor="end">apoio</text><text class="lb" x="420" y="124" text-anchor="start">apoio</text><text class="lb" x="655" y="100" text-anchor="start">bênção</text><path class="ar d" d="M200,320 C200,285 330,262 380,244"/><text class="lb" x="318" y="304" text-anchor="middle">compram apoio</text><path class="ar a" d="M60,320 C10,250 20,60 298,30"/><text class="lb" x="14" y="300" text-anchor="start">linha de sangue</text><text class="lb" x="14" y="316" text-anchor="start">e golpes</text><path class="ar d" d="M650,320 C650,280 520,200 470,96"/><text class="lb" x="672" y="290" text-anchor="start">boatos e</text><text class="lb" x="672" y="305" text-anchor="start">atentados</text><path class="ar d" d="M500,366 L322,366"/><text class="lb" x="411" y="358" text-anchor="middle">chantagem</text><path class="ar " d="M330,462 C300,440 220,430 200,414"/><text class="lb" x="250" y="448" text-anchor="end">lealdade</text><path class="ar " d="M490,462 C520,440 600,430 620,414"/><text class="lb" x="570" y="448" text-anchor="start">segredos</text><path class="ar " d="M410,462 C410,380 410,300 410,244"/><text class="lb" x="420" y="300" text-anchor="start">doações</text></svg><figcaption>Quem pesa em quem. As setas cheias são caminhos abertos; as tracejadas, caminhos às escondidas.</figcaption></figure>
<h3>A legitimidade</h3>
<div class="three"><div><b>Conselho</b>O peso maior: os lordes e os conselheiros do castelo.</div><div><b>Povo</b>Quase tanto: o que se diz nas tavernas, praças e mercados.</div><div><b>Fé</b>O resto: o que a Irmã Lúmina diz no sermão da manhã.</div></div>
<p>A aba <b>Casas</b> do menu (${K('Tab')}) mostra quem está no trono, a linha de sucessão e a legitimidade de cada um. Um rei com pouca legitimidade é um rei em perigo: os soldados largam as armas, o povo se levanta, os Irmãos Descalços pegam em armas contra ele. Um pretendente com muita legitimidade arrasta a Guarda da cidade para o lado dele.</p>
<h3>A Voz do Povo</h3>
<p>Cada casa tem um apoio em cada um dos <b>11 lugares de influência</b>: a Catedral, o Ronco do Dragão, o Dojô, o Quartel, o Banco, a Praça do Castelo, as Termas, a Casa de Veludo, o Clube do Cervo de Prata, a Pousada e o Café. Em cada lugar há um gesto que compra apoio em nome de uma casa: pagar uma rodada na taverna, doar à Catedral, patrocinar um torneio no dojô, pagar um pregão na praça, bancar a mesa dos dados no Clube. O ouro do gesto vai para o dono do negócio. Os gestos baratos rendem pouco; os caros, mais.</p>
<aside class="call tip"><div class="ci">💡</div><div><b>O apoio não fica parado</b>Com os dias, o apoio volta devagar ao que cada casa sempre teve naquele lugar. Quem quer o povo precisa voltar sempre. E um boato bem espalhado derruba numa noite o que levou dias para subir.</div></aside>
<h3>As seis casas</h3>
<div class="houses">
<div><b>👑 Aurenfell</b><small>A casa do rei. Forte na Catedral, na praça do castelo e no quartel.</small></div>
<div><b>Valcarne</b><small>Antiga e devota: Catedral e quartel.</small></div>
<div><b>Draemor</b><small>Gente de armas: dojô, quartel e as mesas do Clube.</small></div>
<div><b>Moranthe</b><small>Sabe falar ao povo: taverna, praça e a Casa de Veludo.</small></div>
<div><b>Thornvale</b><small>Brigões e beberrões: dojô, taverna e Termas.</small></div>
<div><b>Solmire</b><small>O ouro da cidade: banco, Clube e Café.</small></div>
<div><b>🧭 A sua</b><small>Quando você funda uma casa, ela entra como sexta casa da disputa, no fim da linha.</small></div>
</div>
<p>As casas não ficam paradas esperando você: brigam entre si, casam os filhos, tramam contra quem está à frente na linha, perdem herdeiros e podem até se extinguir. Uma casa extinta ou no exílio sai da disputa de vez.</p>
<h3>A linha de sucessão</h3>
<p>Quando o rei morre, a coroa passa pela linha de sangue, sem votação: primeiro o príncipe, depois o irmão do rei, depois as casas, numa ordem de parentesco que muda a cada reino. Cada morte, cada casa caída e cada casamento mexe na fila. E sempre existe o outro caminho: a força.</p>
<aside class="call key"><div class="ci">🗝️</div><div><b>A coroa tem ouvidos</b>O castelo tem um homem que sabe de tudo e não trabalha de graça. Quem mexe com o trono costuma descobrir que alguém estava ouvindo.</div></aside>
</section>

<section class="ch" id="coroa">${head(14, 'Quatro caminhos já trilhados por quem chegou ao trono. Nenhum é seguro.')}
${learn(['do zero ao trono, degrau por degrau','como dar um golpe e vencer o cerco','o que faz um rei jogador, e como perde a coroa','herdeiros: filhos, cônjuge e vassalos'])}
<div class="route"><h4>Do zero ao trono<small>O caminho longo, pela nobreza.</small></h4><ol><li><b class="t">Ganhe nome</b>Reputação, ouro no banco e amigos. Peça audiência ao rei (o arauto organiza a fila) e faça os contratos reais do castelo: cada um rende favor da coroa.</li><li><b class="t">Conquiste um título</b>Com favor suficiente, o rei concede títulos, de Cavaleiro até Lorde. Jurar lealdade a uma casa nobre e servi-la também ajuda.</li><li><b class="t">Tenha um casarão</b>Compre um casarão do bairro nobre, construa um no lote vazio (alguns dias de obra) ou peça ao rei o casarão de uma casa caída.</li><li><b class="t">Funde a sua casa</b>Lorde, casarão e uma boa quantia de ouro. Fale com o arauto do castelo ou use a aba Casas. O casarão vira sede de casa nobre: brasão, hera, criado, guardas, porta dos fundos… e um lugar no fim da linha.</li><li><b class="t">Cresça</b>Atraia vassalos (outros jogadores juram lealdade à sua casa), contrate homens de armas, encha o cofre e compre a Voz do Povo. Prestígio e força fazem a sua casa pesar.</li><li><b class="t">Espere… ou empurre</b>A linha anda quando quem está à frente morre, cai ou é condenado. Ou você não espera: veja o próximo roteiro.</li></ol></div>
<div class="route"><h4>Dar um golpe<small>O caminho curto, pela força.</small></h4><ol><li><b class="t">Enfraqueça o rei</b>Rei amado tem tropa leal. Boatos, pecados provados, um sermão contra ele: cada um derruba a legitimidade e afrouxa a lealdade dos soldados.</li><li><b class="t">Junte força</b>Homens de armas na sua casa, seguranças contratados, amigos dispostos. A Guarda da cidade pode mudar de lado: por ouro (o Comandante tem preço, mas também tem língua) ou se você tiver mais legitimidade que o rei.</li><li><b class="t">Marche</b>No criado da sua sede, escolha <b>Marchar contra o rei</b>. Os seus soldados saem do casarão e esperam você no portão do castelo; a cidade inteira fica sabendo.</li><li><b class="t">Vença o cerco</b>Abra caminho pelo pátio e pelo salão do trono. O cerco acaba quando o rei <b>morre ou se rende</b>: ferido, com você batendo nele, ele pode largar a espada. Não é preciso sentar no trono.</li><li><b class="t">Seja coroado</b>O líder rebelde é coroado na hora, e os defensores que sobraram se rendem.</li></ol><p class="risk">⚠️ Se você cair durante o cerco, acabou: os seus fogem, o rei continua e o líder rebelde vai à guilhotina. A casa fica quase sem nada. E depois de um cerco, nenhum outro por alguns dias.</p></div>
<div class="route"><h4>Ser rei<small>Agora começa a parte difícil.</small></h4><ol><li><b class="t">Sente no trono</b>Nas horas de audiência, perto do trono, aperte F. Fora delas, ou se você sair do jogo, a Mão do Rei governa por você.</li><li><b class="t">Use os poderes</b>Perdoar, declarar procurado, prender no calabouço, dar e tirar títulos, nomear e dispensar o conselho.</li><li><b class="t">Escolha um herdeiro</b>Entre os seus vassalos, o seu cônjuge e os seus filhos adultos. Se um filho ou o cônjuge herdar como personagem do jogo, você continua dono da casa, vira pai (ou mãe) do rei… e pode até tomar a coroa de volta.</li><li><b class="t">Não perca a coroa</b>Um rei jogador cai como qualquer rei: veneno, punhal, idade ou um cerco. Você continua vivo, mas a coroa vai para o herdeiro.</li></ol><p class="risk">⚠️ Um rei odiado tem cortejo vazio. Quando o rei morre, o caixão vai do castelo à Catedral, e quanto mais amado ele era, mais gente chora atrás dele.</p></div>
<div class="route"><h4>Casar bem<small>O caminho de quem tem paciência.</small></h4><ol><li><b class="t">Corteje</b>Nobres das casas aceitam casamento com quem tem favor e título. A Irmã Lúmina celebra na Catedral.</li><li><b class="t">Una as casas</b>Casar com alguém de uma casa nobre aproxima as duas famílias e muda a política da cidade.</li><li><b class="t">Tenha filhos</b>Filhos crescem e entram na lista de herdeiros da sua casa, e da coroa, se ela chegar a você.</li></ol></div>
</section>

<section class="ch" id="intriga">${head(15, 'O que não se conquista com a espada se conquista no escuro.')}
${learn(['onde nascem os segredos, e três jeitos de usá-los','como encomendar um assassinato','venenos: onde e quando','pecados, provas e o que acontece com quem é pego'])}
<h3>Onde nascem os segredos</h3>
<ul class="plain">
<li><b>A Dama Ysolde</b>, na Casa de Veludo, compra e vende segredos das casas. Ela sobe ao salão das 22h às 23h; nas outras horas fica no escritório do porão, e o capanga da escada leva você até lá.</li>
<li><b>O Mestre Corvin</b>, no castelo, vende sussurros da corte e a rotina de cada casa (onde cada lorde vai estar hoje), e paga pelo que você sabe.</li>
<li><b>Mesas e camas</b>: um lorde que perde nos dados do Clube, uma companhia da Casa de Veludo, um escriba copiando atas, um preso no calabouço… todos falam mais do que deviam.</li>
</ul>
<div class="route"><h4>Usar um segredo<small>Cada segredo tem um peso. Quanto mais pesado, mais vale, e mais perigoso é.</small></h4><ol><li><b class="t">Chantagem</b>Fale com o lorde da casa (“Tenho algo que o senhor vai querer ouvir”) e peça ouro ou favor. Pedir pouco quase sempre funciona; pedir tudo quase nunca.</li><li><b class="t">Boato</b>A Ysolde espalha pela cidade: a casa perde apoio do povo e prestígio. O segredo é gasto, e quem já pagou pelo seu silêncio não vai gostar.</li><li><b class="t">Vender</b>Para a Ysolde ou para o Corvin. O Corvin paga mais pelo que toca o trono.</li></ol><p class="risk">⚠️ Lordes chantageados têm memória: alguns mandam capangas atrás de você, outros denunciam à Guarda, e a casa passa a detestar você.</p></div>
<aside class="call key"><div class="ci">🗝️</div><div><b>Os segredos mais caros</b>Dizem que nem o rei dorme tranquilo. Há quem sussurre coisas sobre a família real que valem uma fortuna, e que custam a cabeça de quem fala demais.</div></aside>
<div class="route"><h4>Encomendar um assassinato<small>Pelas mãos de outro.</small></h4><ol><li><b class="t">Ache o Vesper</b>O contrabandista recebe à noite, numa mesa do andar de cima do Ronco do Dragão, com dois capangas ao lado.</li><li><b class="t">Escolha o alvo e o preço</b>O rei, um herdeiro, um lorde. Quanto mais você paga, melhor o assassino.</li><li><b class="t">Espere a madrugada</b>O assassino age antes do amanhecer. Se der certo, o sino toca de manhã.</li></ol><p class="risk">⚠️ Assassino que falha às vezes entrega quem pagou.</p></div>
<div class="route"><h4>Envenenar<small>Com as próprias mãos.</small></h4><ol><li><b class="t">Compre o veneno</b>Também com o Vesper.</li><li><b class="t">Escolha onde</b>No fogão de uma cozinha (a do castelo, ou a de um casarão) na hora em que a cozinheira se afasta; subornando quem serve a mesa do rei; ou direto na taça de um lorde, onde ele bebe.</li><li><b class="t">Saia de perto</b>O alvo morre na madrugada seguinte, longe de você.</li></ol><p class="risk">⚠️ Veneno deixa rastro. E entrar onde não deve segue as regras de invasão.</p></div>
<h3>Pecados e provas</h3>
<p>Algumas famílias escondem casos proibidos. Um boato mancha; uma <b>prova</b> condena: uma carta escondida no quarto, uma testemunha comprada ou um flagrante. Levada à Fé, a prova derruba a casa para sempre e pode tirar gente da linha de sucessão.</p>
<h3>Se você for pego</h3>
<p>Atentado contra a realeza leva à guilhotina. Há uma exceção que todo intrigante conhece: se a morte abriu caminho para o novo rei, na coroação ele perdoa tudo e ainda dá um cargo na corte a quem o ajudou. Matar um lorde não rende perdão a ninguém.</p>
<aside class="call warn"><div class="ci">⚠️</div><div><b>Toda intriga deixa rastro</b>Quanto mais você mexe com o trono, mais gente fica de olho em você. Às vezes, o mais esperto é vender o que sabe a quem quer enterrar a história.</div></aside>
</section>
<section class="ch" id="amigos">${head(16, 'Nae é melhor em grupo.')}
<ul class="plain">
<li><b>Jogar junto</b>: um abre o reino (Criar reino) e os outros entram pela lista ou pelo código.</li>
<li><b>Dar coisas</b>: perto de outro jogador, aperte ${K('F')} para dar ouro ou itens.</li>
<li><b>Seguir</b>: ${K('F')} num amigo e “Seguir”: você anda atrás dele.</li>
<li><b>Salvar</b>: reanime quem caiu (segure ${K('F')}), carregue (${K('H')}) ou pague a fiança na cadeia.</li>
<li><b>Casar</b>: dois jogadores podem se casar na Catedral, com a Irmã Lúmina.</li>
</ul>
${tip('Quando o anfitrião sai', 'O reino fecha e todos voltam para a lista. Mas ninguém perde nada: qualquer um que estava jogando pode reabrir aquele mundo depois, com casas e negócios como estavam.')}
</section>

<section class="ch" id="faq">${head(17, 'As dúvidas de todo mundo que está começando.')}
${FAQ.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}
<div class="appx" id="apendice"><h3>Apêndice: todas as regras</h3><p style="margin:0">Quer os números exatos, todas as magias, cada loja e cada serviço? O guia completo continua aqui, com todas as regras em detalhe.</p>${SITE ? '<p style="margin:14px 0 0"><a class="btn p" href="regras.html">Abrir todas as regras →</a></p>' : ''}</div>
</section>
<footer>${SITE ? 'Guia da versão ' + VER + ' · <a href="./">Jogar</a> · <a href="roadmap.html">Roadmap</a> · <a href="regras.html">Todas as regras</a>' : 'Nae · Guia do Viajante · protótipo para aprovação'}</footer>
</div></main></div>
<script>
(function(){
  /* marcações: destacar número da foto e da legenda juntos */
  document.querySelectorAll('figure.anno').forEach(f=>{const on=(n,v)=>f.querySelectorAll('[data-n="'+n+'"]').forEach(e=>e.classList.toggle('hi',v));f.querySelectorAll('[data-n]').forEach(e=>{e.addEventListener('mouseenter',()=>on(e.dataset.n,true));e.addEventListener('mouseleave',()=>on(e.dataset.n,false));});});
  document.querySelectorAll('.map').forEach(m=>{const on=(n,v)=>m.querySelectorAll('[data-p="'+n+'"]').forEach(e=>e.classList.toggle('hi',v));m.querySelectorAll('[data-p]').forEach(e=>{e.addEventListener('mouseenter',()=>on(e.dataset.p,true));e.addEventListener('mouseleave',()=>on(e.dataset.p,false));});});
  /* missões */
  const K='nae-guia-passos';let done={};try{done=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  const boxes=[...document.querySelectorAll('.q input')];
  const upd=()=>{let n=0;boxes.forEach(b=>{b.closest('.q').classList.toggle('done',b.checked);if(b.checked)n++;});document.getElementById('qn').textContent=n+' de '+boxes.length;document.getElementById('qb').style.width=(100*n/boxes.length)+'%';};
  boxes.forEach(b=>{b.checked=!!done[b.dataset.q];b.addEventListener('change',()=>{done[b.dataset.q]=b.checked;try{localStorage.setItem(K,JSON.stringify(done))}catch(e){}upd();});});upd();
  /* índice ativo */
  const links=[...document.querySelectorAll('nav.side a[href^="#"]')],sel=document.getElementById('jump');
  const secs=[...document.querySelectorAll('section.ch')];
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){const id=e.target.id;links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));if(sel)sel.value=id;}});},{rootMargin:'-30% 0px -60% 0px'});
  secs.forEach(s=>io.observe(s));
  if(sel)sel.value='bemvindo';
  if(sel)sel.addEventListener('change',()=>{const t=document.getElementById(sel.value);if(t)t.scrollIntoView({behavior:'smooth'});});
})();
</script>${SITE ? '\n</body>\n</html>\n' : ''}`;
const out = path.join(RAIZ, 'tools', '.saida', 'wiki', 'guia-fonte.html'); fs.mkdirSync(path.dirname(out), { recursive: true });   /* 13/12: o Guia virou o "Comece aqui" da Enciclopédia; tools/wiki/mkwiki.js lê daqui */
fs.writeFileSync(out, html); console.log((html.length / 1e6).toFixed(2) + 'MB');
