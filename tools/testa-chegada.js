/* A chegada de um personagem novo: grava o zoom (SCALE) quadro a quadro desde o clique em Jogar e aponta saltos, idas e voltas.
   Uso: node tools/testa-chegada.js [largura altura]   Fotos em tools/.saida/cz-*.png */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  const perfil = process.env.TEMP + '/pt-cz-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9997', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9997', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: +process.argv[2] || 1920, height: +process.argv[3] || 1080 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 400)] = 1; });
  try {
    await p.goto('file:///' + R + '/index.html?mundo=CZ' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await p.evaluate(() => { window.__z = []; const t0 = performance.now(); let ult = performance.now(); (function f() { const t = performance.now(); try { window.__z.push([Math.round(t - t0), +SCALE.toFixed(4), +(G.baseScale || 0).toFixed(3), Math.round(t - ult), G.started ? 1 : 0, document.getElementById('prebake') ? 1 : 0, G._plZ || 0, G.zoomUser ? 1 : 0, G.dialog ? 1 : 0, Math.round(G.fps || 0), typeof qLevelNow === 'function' ? qLevelNow() : -1, G.trav ? G.trav.s : -1]); } catch (e) { } ult = t; requestAnimationFrame(f); })();
      document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let i = 0; i < 300; i++) { if (await p.evaluate(() => G.started && G.me && !document.getElementById('prebake'))) break; await W(100); } await p.screenshot({ path: O + 'cz-0.png' });
    await W(3000); await p.screenshot({ path: O + 'cz-1.png' }); await W(4500); await p.screenshot({ path: O + 'cz-2.png' });
    const z = await p.evaluate(() => window.__z);
    const leva = (x, y) => p.evaluate((x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y }); Object.assign(G.me, { x, y, rx: x, ry: y }); G.path = null; }, x, y), passo = (s, o) => p.evaluate((s, o) => { const T = S.players[G.myId].feats.trav; T.s = s; Object.assign(T, o || {}); }, s, o);
    await passo(1, { pk: 1 }); await leva(616, 690); await W(2500); await p.screenshot({ path: O + 'cz-3.png' }); await passo(2, { benta: 1 }); await W(2500); await p.screenshot({ path: O + 'cz-4.png' }); await passo(4); await W(2500); await p.screenshot({ path: O + 'cz-5.png' }); await leva(617, 697); await W(1500); await p.screenshot({ path: O + 'cz-7.png' }); await p.evaluate(() => { G.devTime = 'night'; }); await W(1500); await p.screenshot({ path: O + 'cz-8.png' }); await p.setViewport({ width: 844, height: 390 }); await W(1500); await p.screenshot({ path: O + 'cz-6.png' }); console.log('ms | SCALE | base | dt | started prebake plZ zoomUser dialog fps nivel trav');
    let a = null; for (const q of z) { const muda = !a || q.slice(4).join() !== a.slice(4).join() || q[2] !== a[2] || Math.abs(q[1] - a[1]) / a[1] > 0.03 || q[3] > 120; if (muda && process.env.TUDO) console.log(q.join(' | ')); a = q; }
    const jogo = z.filter(q => q[4] && !q[5]); let saltos = 0, volta = 0, dir = 0; for (let i = 1; i < jogo.length; i++) { const d = jogo[i][1] - jogo[i - 1][1]; if (Math.abs(d) / jogo[i - 1][1] > 0.04) saltos++; if (Math.abs(d) > 1e-4) { const s = Math.sign(d); if (dir && s !== dir) volta++; dir = s; } }
    console.log('jogando: de', jogo[0] && jogo[0][1], 'a', jogo.length && jogo[jogo.length - 1][1], '· base', jogo.length && jogo[jogo.length - 1][2], '· saltos >4%:', saltos, '· mudanças de sentido:', volta, '· pior quadro na abertura', Math.max(...jogo.slice(0, 600).map(q => q[3])), 'ms');
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
