/* Abre o jogo, entra no mundo e registra cada erro/aviso do console: quantas vezes e quando apareceu pela 1ª vez. */
const puppeteer = require('puppeteer-core'), cp = require('child_process');
const PORT = 9938 + (+process.env.PO || 0);
(async () => {
  const ed = cp.spawn((process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'), ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 4000));
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const T0 = Date.now(); let fase = 'lobby'; const cnt = {}, first = {}, full = {};
  const rec = (k, t) => { cnt[k] = (cnt[k] || 0) + 1; if (!first[k]) { first[k] = ((Date.now() - T0) / 1000).toFixed(1) + 's ' + fase; full[k] = t; } };
  p.on('pageerror', e => rec('PE ' + e.message.slice(0, 60), e.stack || e.message));
  p.on('console', async m => { if (m.type() !== 'error' && m.type() !== 'warning' && m.type() !== 'warn') return; const t0 = m.text(); if (/Tracking|GPU stall|WebGL/.test(t0)) return; let t = t0; try { for (const a of m.args().slice(1)) t += ' :: ' + await a.evaluate(e => e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); } catch (e) {} rec(m.type()[0] + ' ' + t0.slice(0, 50), t.slice(0, 700)); });
  await p.goto('file:///' + require('path').resolve(__dirname, '..').split(require('path').sep).join('/') + '/index.html' + (process.env.Q || '') + '#1,3'); await new Promise(r => setTimeout(r, 5000));
  fase = 'entrando';
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { const r = await p.evaluate(() => !!G.started && !document.getElementById('prebake')); if (r) break; await new Promise(r => setTimeout(r, 1000)); }
  fase = 'mundo'; const tm = ((Date.now() - T0) / 1000).toFixed(1);
  await new Promise(r => setTimeout(r, +(process.env.WAIT || 25000)));
  if (process.env.EV) console.log("EV:", await p.evaluate(process.env.EV));
  if (process.env.SHOT) { for (const [i, pos] of process.env.SHOT.split(";").entries()) { const [x, y] = pos.split(",").map(Number); await p.evaluate((x, y) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); G.path = null; G.pathGoal = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }, x, y); await new Promise(r => setTimeout(r, 6000)); await p.screenshot({ path: process.env.TEMP + "/shot" + i + ".png" }); } }
  console.log('mundo pronto em ' + tm + 's');
  for (const k in cnt) console.log('[' + cnt[k] + 'x, 1a em ' + first[k] + '] ' + full[k]);
  if (!Object.keys(cnt).length) console.log('sem erros');
  await b.close(); ed.kill(); })();
