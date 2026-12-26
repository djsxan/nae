/* Onde vai o tempo de carregar a página e de entrar no mundo: node tools/carga.js   (URL=… mede o site)
   Perfil de CPU do carregamento (por arquivo e por função) e da entrada (do clique em jogar até o mundo pronto). */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms)), PORT = 9972;
(async () => { const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + (process.env.PERFIL || Date.now()), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); let b;
  try { await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
    p.on('pageerror', e => console.log('ERRO ' + (e.stack || e.message).slice(0, 300)));
    const cdp = await p.target().createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
    const resumo = (profile, nome, ms) => { const dt = profile.timeDeltas || [], porId = {}, fn = {}, arq = {}; for (const n of profile.nodes) porId[n.id] = n; let tot = 0; profile.samples.forEach((id, i) => { const cf = porId[id].callFrame, u = (cf.url || '').split('/').pop().split('?')[0] || '(navegador)', k = (cf.functionName || '(topo)') + ' ' + u + ':' + (cf.lineNumber + 1); fn[k] = (fn[k] || 0) + (dt[i] || 0); arq[u + (cf.functionName ? '' : ' (topo)')] = (arq[u + (cf.functionName ? '' : ' (topo)')] || 0) + (dt[i] || 0); tot += dt[i] || 0; });
      const top = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => String(Math.round(v / 1000)).padStart(6) + ' ms  ' + k).join('\n');
      console.log('\n===== ' + nome + ': ' + ms + ' ms de relógio, ' + Math.round(tot / 1000) + ' ms amostrados =====\npor função:\n' + top(fn, 40) + '\npor arquivo:\n' + top(arq, 30)); };
    await cdp.send('Profiler.start'); let t = Date.now();
    await p.goto((process.env.URL || 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html') + '?mundo=CAR' + Date.now().toString(36), { timeout: 180000, waitUntil: 'load' });
    let ms = Date.now() - t; resumo((await cdp.send('Profiler.stop')).profile, 'carregar a página', ms);
    await W(5000); await cdp.send('Profiler.start'); t = Date.now();
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 600; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(200); }
    ms = Date.now() - t; resumo((await cdp.send('Profiler.stop')).profile, 'entrar no mundo', ms);
    await cdp.send('Profiler.start'); t = Date.now(); await W(12000); resumo((await cdp.send('Profiler.stop')).profile, 'primeiros 12 s no mundo', 12000);
  } catch (e) { console.log('FAIL', e.stack); }
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
