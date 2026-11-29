/* Fotos do Guia do Viajante (29/11, depois da trilha dos 30 minutos). Tudo versionado: as fotos vão para img/guia/*.jpg e as
   posições das marcações numeradas (em % da foto) para tools/guia/marcas.json, que o tools/guia/mkguia.js lê.
   Um personagem NOVO (plebeu, com a trilha) para a tela, os medalhões, o menu e a conversa; um cavaleiro de nível 10 para a
   luta, a coleta e os retratos das vocações. Meio-dia, placa de vídeo (d3d11).
   Uso: node tools/guia/fotos-guia.js            (VER=1 grava PNG em tools/.saida/guia/ em vez de img/guia/; SO=tela,luta só essas) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.resolve(__dirname, '..', '..'), VER = process.env.VER === '1', SO = process.env.SO ? process.env.SO.split(',') : null;
const OUT = VER ? path.join(RAIZ, 'tools', '.saida', 'guia') : path.join(RAIZ, 'img', 'guia'); fs.mkdirSync(OUT, { recursive: true });
const MARCAS = path.join(__dirname, 'marcas.json'), M = fs.existsSync(MARCAS) ? JSON.parse(fs.readFileSync(MARCAS, 'utf8')) : {};
const VW = 1400, VH = 900;
async function abrir(port, nome, vet) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-guia' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: VW, height: VH }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + RAIZ.split(path.sep).join('/') + '/index.html?mundo=GUIA' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  if (vet) await p.evaluate((n, c) => { const all = loadChars(); all[charKey(n, c)] = { name: n, cls: c, voc: 1, lvl: 10, xp: 0, gold: 500, pots: { hp: 3, mp: 2, band: 3 }, inv: { axe: 1 }, quests: {}, qdone: {}, feats: {}, prof: {}, t: Date.now() }; localStorage.setItem(SAVE_KEY, JSON.stringify(all)); }, nome, vet);
  await p.evaluate((n, c) => { document.getElementById('name').value = n; bodyPick(0); if (c) { chosenClass = c; try { selectClass(c); } catch (e) { } } devGate(() => enterWorld()); }, nome, vet || null);
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(10000); return { ed, b, p, errs };
}
/* meio-dia, câmera e lugar */
const ir = (p, x, y, o = {}) => p.evaluate((x, y, o) => { try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((o.h ?? 12) - 12 + 24) % 24) / 24, 1, true); } catch (e) { }
  try { WT.rain = 0; } catch (e) { } if (o.z) { SCALE = o.z; G.zoomUser = true; } const me = S.players[G.myId], fl = o.fl | 0, fb = fl ? bldAt(x, y) : -1; Object.assign(me, { x, y, z: 0, fl, fb, dir: o.dir ?? me.dir }); G.path = null; G.pathGoal = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl, fb, dir: o.dir ?? G.me.dir }); }, x, y, o);
/* centro de um elemento da página, em % da tela */
const cen = (p, sel) => p.evaluate((sel, VW, VH) => { const e = typeof sel === 'string' ? document.querySelector(sel) : null; if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; return [Math.round(1000 * (r.x + r.width / 2) / VW) / 10, Math.round(1000 * (r.y + r.height / 2) / VH) / 10]; }, sel, VW, VH);
/* posição na tela de uma entidade do jogo (jogador, morador ou monstro) */
const ent = (p, js) => p.evaluate((js, VW, VH) => { const e = eval(js); if (!e) return null; const q = iso(e.rx ?? e.x, e.ry ?? e.y), sx = (q.sx + G.view.ox) * SCALE, sy = (q.sy + G.view.oy - (e.z || 0) * FLOOR_PX) * SCALE; const c = document.getElementById('game').getBoundingClientRect(); return [Math.round(1000 * (c.x + sx * c.width / document.getElementById('game').width) / VW) / 10, Math.round(1000 * (c.y + sy * c.height / document.getElementById('game').height) / VH) / 10]; }, js, VW, VH);
const foto = async (p, nome, clip) => { await p.evaluate(() => { for (const s of ['#toast', '#banner', '#tooltip']) { const e = document.querySelector(s); if (e) e.classList.add('hidden'); } }); const f = path.join(OUT, nome + (VER ? '.png' : '.jpg')); await p.screenshot(Object.assign({ path: f }, VER ? {} : { type: 'jpeg', quality: 84 }, clip ? { clip } : {})); console.log('foto ' + nome + ' → ' + path.relative(RAIZ, f)); };
const quer = n => !SO || SO.includes(n);
module.exports = { abrir, ir, cen, ent, foto, quer, W, M, MARCAS, VW, VH };
if (require.main === module) require('./fotos-cenas.js');
