/* Memória num mundo cheio (fase de melhorias): vazamento ou cache?
   Anfitrião + CONV convidados. A cada 30 s força a coleta de lixo no anfitrião e anota a memória JS que sobra e o tamanho
   de cada cache. Fases: A) todos parados na praça, relógio normal (crescer aqui = vazamento); B) parados com o relógio a
   30x (NPCs vão e vêm); C) o anfitrião passeia pela cidade (cache cresce e deve estabilizar).
   Uso: node tools/medir-memoria.js     (MIN_A=6 MIN_B=6 MIN_C=8 CONV=3) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const ROOM = 'TMEM' + Date.now().toString(36).toUpperCase().slice(-6), CONV = +(process.env.CONV ?? 3);
const MA = +(process.env.MIN_A || 6), MB = +(process.env.MIN_B || 6), MC = +(process.env.MIN_C || 8);
async function open(port, name, vw, vh) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: vw, height: vh }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=' + ROOM, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(n => { document.getElementById('name').value = n; bodyPick(0); devGate(() => enterWorld()); }, name);
  for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  return { ed, b, p, errs };
}
const t0 = Date.now(), linhas = [];
async function amostra(A, fase) {
  const cdp = await A.p.target().createCDPSession(); await cdp.send('HeapProfiler.collectGarbage'); await cdp.detach();
  const r = await A.p.evaluate(() => { const sz = m => (m && (m.size ?? Object.keys(m).length)) || 0, g = id => { try { return eval(id); } catch (e) { return null; } };
    return { heap: Math.round(performance.memory.usedJSHeapSize / 1048576), spr3: sz(g('SPR3')), sc3: sz(g('SC3')), px: Math.round(((g('S3') || {}).px || 0) / 1e6), rigs: sz(g('_rigs')), mats: sz(g('MATS')), last: sz((g('R3') || {}).last), memo: sz(g('LAYOUT_MEMO')), npcs: sz(S.npcs), gnpcs: sz(G.npcs), mons: sz(S.monsters), fps: Math.round(G.fps || 0) }; });
  const l = [((Date.now() - t0) / 60000).toFixed(1).padStart(5) + ' min', fase, r.heap + ' MB', 'SPR3 ' + r.spr3, 'SC3 ' + r.sc3 + ' (' + r.px + ' Mpx)', 'rigs ' + r.rigs, 'MATS ' + r.mats, 'R3.last ' + r.last, 'LAYOUT ' + r.memo, 'NPCs ' + r.npcs + '/' + r.gnpcs, 'monstros ' + r.mons, 'FPS ' + r.fps].join(' · ');
  console.log(l); linhas.push(r); return r;
}
(async () => {
  const A = await open(9881, 'Anfitriao', 1400, 900); await W(10000);
  const C = []; for (let k = 0; k < CONV; k++) { C.push(await open(9882 + k, 'Conv' + (k + 1), 480, 320)); await W(4000); }
  const praca = await A.p.evaluate(() => { const p = S.players[G.myId]; return [p.x, p.y]; });
  await A.p.evaluate(([x, y]) => { for (const id in S.players) { if (id === G.myId) continue; const q = S.players[id]; q.x = x + 1 + Math.random() * 2; q.y = y + Math.random() * 2; Net.toOne(id, { t: 'tp', x: q.x, y: q.y, z: 0, fl: 0, fb: -1 }); } }, praca);
  await W(15000);
  for (let k = 0; k < MA * 2; k++) { await amostra(A, 'A parado'); await W(30000); }
  await A.p.evaluate(() => { simSet(gameNow(), 30, false); try { Net.toAll({ t: 'clk', g: gameNow(), rate: 30, paused: 0 }); } catch (e) { } });
  for (let k = 0; k < MB * 2; k++) { await amostra(A, 'B relógio 30x'); await W(30000); }
  await A.p.evaluate(() => { simSet(gameNow(), 1, false); try { Net.toAll({ t: 'clk', g: gameNow(), rate: 1, paused: 0 }); } catch (e) { } });
  /* passeio: portas de todos os prédios, um por vez, em volta da cidade */
  const pts = await A.p.evaluate(() => BUILDINGS.map((b, i) => { try { return doorOutPt(i); } catch (e) { return null; } }).filter(Boolean));
  const per = Math.max(1, Math.floor(pts.length / (MC * 2)));
  for (let k = 0; k < MC * 2; k++) { for (let q = 0; q < per; q++) { const [x, y] = pts[(k * per + q) % pts.length]; await A.p.evaluate((x, y) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, fl: 0, fb: -1 }); }, x, y); await W(30000 / per); } await amostra(A, 'C passeio'); }
  const ph = f => linhas.filter((_, i) => i >= f[0] && i < f[1]), d = (L, k) => L.length ? L[L.length - 1][k] - L[0][k] : 0;
  const LA = ph([0, MA * 2]), LB = ph([MA * 2, MA * 2 + MB * 2]), LC = ph([MA * 2 + MB * 2, 1e9]);
  console.log('\nRESUMO (memória depois da coleta de lixo):');
  for (const [n, L, m] of [['A parado', LA, MA], ['B relógio 30x', LB, MB], ['C passeio', LC, MC]]) console.log('  ' + n + ': ' + (L[0] || {}).heap + ' → ' + (L[L.length - 1] || {}).heap + ' MB (' + (d(L, 'heap') >= 0 ? '+' : '') + d(L, 'heap') + ' MB em ' + m + ' min) · rigs ' + (d(L, 'rigs') >= 0 ? '+' : '') + d(L, 'rigs') + ' · MATS +' + d(L, 'mats') + ' · SPR3 +' + d(L, 'spr3') + ' · SC3 +' + d(L, 'sc3'));
  for (const [k, X] of [A, ...C].entries()) { const e = JSON.stringify(X.errs); console.log((k ? 'erros Conv' + k : 'erros anfitrião') + ': ' + (e === '{}' ? 'nenhum' : e)); }
  for (const X of [A, ...C]) { await X.b.close(); X.ed.kill(); } })();
