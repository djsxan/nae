/* O marcador de trabalho (rosa dos ventos, ponteiro e bússola) com um trabalho de verdade, a seta de localizar pessoa e a volta para a missão.
   Uso: node tools/testa-marcador.js   Fotos em tools/.saida/mk-*.png */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  const perfil = process.env.TEMP + '/pt-mk-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9998', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9998', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: +process.argv[2] || 1920, height: +process.argv[3] || 1080 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 400)] = 1; });
  try {
    await p.goto('file:///' + R + '/index.html?mundo=CZ' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await p.evaluate(() => { window.__z = []; const t0 = performance.now(); let ult = performance.now(); (function f() { const t = performance.now(); try { window.__z.push([Math.round(t - t0), +SCALE.toFixed(4), +(G.baseScale || 0).toFixed(3), Math.round(t - ult), G.started ? 1 : 0, document.getElementById('prebake') ? 1 : 0, G._plZ || 0, G.zoomUser ? 1 : 0, G.dialog ? 1 : 0, Math.round(G.fps || 0), typeof qLevelNow === 'function' ? qLevelNow() : -1, G.trav ? G.trav.s : -1]); } catch (e) { } ult = t; requestAnimationFrame(f); })();
      document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'mk-' + n + '.png' });
    for (let i = 0; i < 600; i++) { if (await E(() => G.started && G.me && !document.getElementById('prebake'))) break; await W(100); }
    const leva = (x, y) => E((x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); G.path = null; }, x, y);
    await E(() => { G.zoomUser = true; SCALE = G.baseScale; G.devTime = 'day'; const me = S.players[G.myId]; if (typeof tvFim === 'function') tvFim(me, 1); jobMsg(me, { t: 'job', a: 'take', type: 'sweep' }); }); await W(1500);
    const st = await E(() => G.job && G.job.step); ok(!!st, 'trabalho aceito pelo servidor: ' + (st && st.t)); await leva(st.x + 4, st.y + 2); await W(3500); await foto('perto');
    ok(await E(() => { const q = G.mmQ, s = G.job && G.job.step; return !!(q && s) && Math.hypot(q.x - s.x, q.y - s.y) < 0.3 && (document.getElementById('mm-bussola') || { style: { display: 'none' } }).style.display === 'none'; }), 'perto: o marcador está no lugar do trabalho, sem bússola');
    await leva(st.x - 22, st.y - 4); await W(3000); await foto('longe'); ok(await E(() => { const d = document.getElementById('mm-bussola'); return !!d && d.style.display !== 'none' && G.mmQ.d > 15; }), 'longe: a bússola aparece'); ok(await E(() => !!document.querySelector('#jobtrack .jt-passo')), 'faixa do trabalho com a agulha');
    await E(() => jobMsg(S.players[G.myId], { t: 'job', a: 'quit' })); await W(800); ok(await E(() => !G.mmJob), 'desistir apaga o alvo do trabalho');
    await E(() => { const n = Object.values(G.npcs).find(e => (e.fl || 0) === 0 && Math.hypot(e.rx - G.me.rx, e.ry - G.me.ry) > 12); G.locate = { id: n.id, x: n.rx, y: n.ry, fl: 0, fb: -1 }; }); await W(800); ok(await E(() => !!G.mmJob && !!G.mmQ), 'localizar pessoa usa o mesmo marcador'); await E(() => { G.locate = null; }); await W(500);
    ok(await E(() => G.trilha && G.trilha.alvo && !(G.me.fl || 0) ? !!G.mmQ : !G.mmQ), 'sem trabalho, volta para a missão (ou some)');
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
