/* v1.328 no navegador: a chegada do herói novo na Vila de palafitas (Baía da Caveira). Fotos em tools/.saida/v328-*.png. Uso: node tools/testa-desembarque.js [só estas fotos...] */
const R = require('path').resolve(__dirname, '..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/', SO = process.argv.slice(2);
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9978', '--user-data-dir=' + process.env.TEMP + '/pt-des' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9978', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 200)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 200)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => !SO.length || SO.includes(n) ? p.screenshot({ path: O + 'v328-' + n + '.png' }) : null;
  try {
    await p.goto('file:///' + R + '/index.html?mundo=T328' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 1500; k++) { if (await E(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(200); }
    const falta = () => E(() => { const v = G.view; if (!v) return 99; const k = (window.devicePixelRatio || 1), cv = document.querySelector('canvas'), w = innerWidth / SCALE, h = innerHeight / SCALE; let n = 0; for (let cy = Math.floor(-v.oy / CHUNK); cy <= Math.floor((h - v.oy) / CHUNK); cy++) for (let cx = Math.floor(-v.ox / CHUNK); cx <= Math.floor((w - v.ox) / CHUNK); cx++) if (!chunks.has(chunkKey(cx, cy))) n++; return n; }).catch(() => -1);
    const t0 = Date.now(); let pronto = 0, chegou = 0; for (let k = 0; k < 80; k++) { const q = await E(() => G.me && Math.abs(G.me.rx - PALAF.inicio[0]) < 2 && Math.abs(G.me.ry - PALAF.inicio[1]) < 3); if (q && !chegou) { chegou = Date.now(); await foto('chegada-0'); } if (chegou && !pronto && await falta() <= 0) { pronto = Date.now(); break; } await W(60); }
    console.log('chegou em', chegou - t0, 'ms; chão completo', pronto - chegou, 'ms depois'); ok(chegou && pronto && pronto - chegou < 2500, 'o chão em volta do herói fica pronto logo na chegada');
    await W(1500); await foto('chegada'); await W(9500); await foto('chegada-perto');
    await E(() => { window.vai = (x, y, z) => { const me = S.players[G.myId]; Object.assign(me, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); SCALE = z || 1.3; G.zoomUser = true; }; document.querySelectorAll('#trilha,#chat,#chatlog').forEach(e => { e.style.visibility = 'hidden'; }); });
    await E(() => { const D = ESTATE_DAY_MS; try { simSet(Math.floor(gameNow() / D) * D - D * 2 + D * 0.07, 1, true); } catch (e) { console.warn('hora ' + e); } }); await W(1500); const L = [['navio', 620, 691, 1.5], ['geral', 620, 686, 1.4], ['lojas', 611, 685, 1.6], ['amuletos', 625, 685, 1.6], ['carenagem', 634, 679, 1.4], ['encalhado', 605, 684, 1.4], ['portal', 621, 681, 1.6], ['ponta', 621, 697, 1.5], ['vizinho', 630, 685.6, 1.4]];
    for (const [n, x, y, z] of L) { if (SO.length && !SO.includes(n)) continue; await E((x, y, z) => vai(x, y, z), x, y, z); await W(4500); await foto(n); }
    if (!SO.length || SO.includes('noite')) { await E(() => { const D = ESTATE_DAY_MS; simSet(Math.floor(gameNow() / D) * D + D * 0.5, 1, true); G.devTime = 'night'; vai(620, 686.2, 1.4); }); await W(6000); await foto('noite'); }
    ok(await E(() => ['tv_oren', 'tv_ze', 'pl_corda', 'pl_isca', 'pl_amul', 'pl_vigia'].every(k => S.npcs[k] && !S.npcs[k].dead)), 'moradores no lugar');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close(); ed.kill(); process.exit(0); })();
