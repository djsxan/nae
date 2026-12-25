/* Parte 3 da revisão: a primeira hora como novato. node tools/novato.js roteiro.json
   roteiro = [{ t: nome da foto, js: código na página, tecla: 'f' | ['i','Escape'], clique: [x, y], espera: ms, ret: expressão para imprimir }]
   Personagem novo, Travessia ligada, HUD à vista, teclas de verdade. Saída: tools/.saida/novato/NOME.jpg. Um navegador por vez. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida', 'novato'), PORT = 9969; fs.mkdirSync(OUT, { recursive: true });
(async () => { const t0 = Date.now(), ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let b; const errs = {}; let onde = 'entrada';
  try { await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
    const anota = t => { if (/Tracking Prevention|PeerJS/.test(t)) return; const k = t.slice(0, 300); (errs[k] = errs[k] || { n: 0, onde }).n++; };
    p.on('pageerror', e => anota('ERRO ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') anota(m.type() + ' ' + m.text()); });
    await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=NOV' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    const foto = n => p.screenshot({ type: 'jpeg', quality: 85, path: path.join(OUT, n + '.jpg') });
    const R = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    for (const it of R) { onde = it.t || onde;
      if (it.entra) { await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(500); } await p.evaluate(() => { qAutoTick = () => { }; G.qLevel = 5; }); }
      if (it.js) await p.evaluate(c => (0, eval)(c), it.js);
      for (const k of [].concat(it.tecla || [])) { if (k.length > 1 && k[0] === '+') { await p.keyboard.down(k.slice(1)); await W(it.segura || 1500); await p.keyboard.up(k.slice(1)); } else await p.keyboard.press(k); await W(350); }
      if (it.clique) await p.mouse.click(it.clique[0], it.clique[1]);
      await W(it.espera || 1500);
      if (it.ret) console.log((it.t || '?') + ' => ' + JSON.stringify(await p.evaluate(c => (0, eval)(c), it.ret)));
      if (it.t) await foto(it.t); }
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('segundos ' + Math.round((Date.now() - t0) / 1000) + '\nerros: ' + (Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => v.n + 'x em ' + v.onde + ': ' + k).join('\n') : 'nenhum'));
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
