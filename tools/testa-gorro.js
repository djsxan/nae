/* Lista 41: plebeu com o gorro mantém a roupa. Uso: node tools/testa-gorro.js */
const R = require('path').resolve(__dirname, '..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => { let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9988', '--user-data-dir=' + process.env.TEMP + '/pt-gor' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000); let b;
  try { b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9988', defaultViewport: null, protocolTimeout: 900000 }); const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 200)] = 1; }); p.on('console', m => { if (m.type() === 'error' && !/PeerJS|Tracking/.test(m.text())) errs[m.text().slice(0, 200)] = 1; }); const E = (f, ...a) => p.evaluate(f, ...a);
    await p.goto('file:///' + R + '/index.html?mundo=GOR' + Date.now().toString(36), { waitUntil: 'domcontentloaded' }); await W(6000); await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 1500; k++) { if (await E(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(200); } await W(4000);
    await E(() => { const me = S.players[G.myId]; if (tvOn(me)) tvFim(me, 1); const t = document.getElementById('trilha'); if (t) t.style.display = 'none'; G.devTime = 'day'; });
    await E(() => { const me = S.players[G.myId]; if (tvOn(me)) tvFim(me, 1); const t = document.getElementById('trilha'); if (t) t.style.display = 'none'; G.devTime = 'day'; SCALE = G.baseScale * 2.4; G.zoomUser = true; });
    await W(3000); ok(await E(() => S.players[G.myId].voc === 0), 'herói novo é plebeu'); await p.screenshot({ path: O + 'gorro-antes.png' });
    await E(() => { const me = S.players[G.myId]; me.inv.pc_gorro = 1; hostOnClient(me.id, { t: 'eq', a: 'poe', s: 'cabeca', i: 99, k: 'pc_gorro' }); }); await W(4000);
    const info = await E(() => { const e = G.players[G.myId], P = heroPoseFor(e, performance.now()); return { pcs: e.pcs, cas: P.cas, pcO: P.pcO }; }); console.log(JSON.stringify(info));
    ok(info.pcs && info.pcO, 'o gorro vai por cima da roupa'); await p.screenshot({ path: O + 'gorro-depois.png' });
    ok(!Object.keys(errs).length, 'erros: ' + JSON.stringify(Object.keys(errs)));
  } catch (e) { ok(false, e.stack); } finally { if (b) await b.close().catch(() => { }); ed.kill(); } console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); process.exit(0); })();
