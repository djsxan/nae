/* Travadas ao chegar em lugares cheios: teleporta para a praça (meio-dia) e para o térreo da Casa de Veludo (noite),
   e mede por 15 s o tempo de cada quadro (pior, quantos passam de 50 e de 100 ms) e quantos esqueletos foram montados.
   Cada lugar duas vezes: a primeira chegada (cache frio) e, depois de um passeio por outros prédios, a volta.
   Uso: node tools/travadas.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const PORT = 9895, ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=TTRAV' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(15000);
  await p.evaluate(() => { const b0 = buildHumanoid; window.__bh = 0; window.__bhMs = 0; window.__scMs = 0; window.__scN = 0; window.__scK = []; window.__who = {}; buildHumanoid = function (...a) { window.__bh++; try { const st = (new Error().stack || '').split(String.fromCharCode(10)).slice(2, 5).map(l => (l.match(/at ([^ ]+)/) || [])[1] || '?').join(' < '); const kk = st + ' [rigB ' + R3.rigB + (R3.canWait ? ' espera' : '') + ']'; window.__who[kk] = (window.__who[kk] || 0) + 1; } catch (e) { } const t = performance.now(); try { return b0.apply(this, a); } finally { window.__bhMs += performance.now() - t; } }; const s0 = shootScene; shootScene = function (...a) { const t = performance.now(); try { return s0.apply(this, a); } finally { const d = performance.now() - t; window.__scMs += d; window.__scN++; } }; const c0 = scen3; scen3 = function (key, make) { const t = performance.now(); const r = c0(key, make); const d = performance.now() - t; if (d > 150) window.__scK.push(String(key).slice(0, 50) + ' = ' + Math.round(d) + ' ms'); return r; };
    window.__fr = null; let last = performance.now(); const loop = t => { if (window.__fr) { window.__fr.push([t - last, window.__bh, window.__bhMs, window.__scMs]); } last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  const hora = h => p.evaluate(h => { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((h - 12) % 24 + 24) % 24) / 24, 1, true); }, h);
  const vai = (x, y, fl, fb) => p.evaluate((x, y, fl, fb) => { const me = S.players[G.myId]; Object.assign(me, { x, y, z: 0, fl, fb }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl, fb }); }, x, y, fl, fb);
  const mede = async rot => { await p.evaluate(() => { window.__fr = []; window.__bh0 = window.__bh; }); await W(15000);
    const r = await p.evaluate(() => { const F = window.__fr; window.__fr = null; const dt = F.map(f => f[0]), per = []; for (let i = 1; i < F.length; i++) per.push(F[i][1] - F[i - 1][1]);
      return { q: dt.length, pior: Math.round(Math.max(...dt)), m50: dt.filter(x => x > 50).length, m100: dt.filter(x => x > 100).length, med: Math.round(dt.reduce((a, b) => a + b, 0) / dt.length * 10) / 10, esq: window.__bh - window.__bh0, esqQ: Math.max(0, ...per), npcs: Object.keys(G.npcs || {}).length, piorQ: (() => { let i = dt.indexOf(Math.max(...dt)); return i > 0 ? 'no pior quadro: esqueletos ' + Math.round(F[i][2] - F[i - 1][2]) + ' ms, fotos de cenário ' + Math.round(F[i][3] - F[i - 1][3]) + ' ms' : ''; })(), lentas: window.__scK.splice(0).join(' | '), quem: (() => { const w = window.__who; window.__who = {}; return Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => n + 'x ' + k).join(' ; '); })() }; });
    console.log(rot.padEnd(34) + ' quadros ' + r.q + ' · médio ' + r.med + ' ms · pior ' + r.pior + ' ms · >50 ms: ' + r.m50 + ' · >100 ms: ' + r.m100 + ' · esqueletos montados ' + r.esq + ' (máx ' + r.esqQ + ' num quadro) · NPCs ' + r.npcs + '\n     ' + r.piorQ + (r.lentas ? ' · lentas: ' + r.lentas : '') + String.fromCharCode(10) + '     montados por: ' + r.quem); };
  const praca = await p.evaluate(() => { const pl = S.players[G.myId]; return [CENTER + 3, CENTER + 22]; });
  const vel = await p.evaluate(() => { const b = velB('velvet'); return localToWorld(b, 3.6, 7.9); });
  const longe = await p.evaluate(() => BUILDINGS.map((b, i) => { try { return doorOutPt(i); } catch (e) { return null; } }).filter(Boolean));
  const passeio = async () => { for (let k = 0; k < 12; k++) { const [x, y] = longe[(k * 5) % longe.length]; await vai(x, y, 0, -1); await W(2500); } };
  await hora(12); await vai(longe[3][0], longe[3][1], 0, -1); await W(8000);
  await vai(praca[0], praca[1], 0, -1); await mede('praça (1ª chegada)');
  await passeio(); await vai(praca[0], praca[1], 0, -1); await mede('praça (volta)');
  await hora(22); await W(20000); await vai(vel[0], vel[1], 0, -1); await mede('Casa de Veludo à noite (1ª)');
  await passeio(); await vai(vel[0], vel[1], 0, -1); await mede('Casa de Veludo à noite (volta)');
  await b.close(); ed.kill(); })();
