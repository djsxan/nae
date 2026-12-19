/* Foto de lugares do mapa ao meio-dia (ou à HORA dada), com a placa de vídeo.
   Uso: PONTOS="x,y;x,y" node tools/foto-lugar.js          -> tools/.saida/lugar-1.png, lugar-2.png...
        ONDE="expressão JS que devolve [[x,y],...]" node tools/foto-lugar.js   (avaliada dentro do jogo)
        DIA=1 (dia da semana: 0 segunda ... 6 domingo)
        HORA=22  ZOOM=2.2 (escala da câmera; maior = mais perto)  ANDAR=1 (andar do prédio em que o ponto está) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9963;
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: +process.env.LARG || 1400, height: +process.env.ALT || 1000 }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=LUGAR' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(12000);
  const pts = process.env.ONDE ? await p.evaluate(e => eval(e), process.env.ONDE) : process.env.PONTOS.split(';').map(s => s.split(',').map(Number));
  console.log('pontos: ' + JSON.stringify(pts));
  /* acerta a hora antes da primeira foto: a luz leva uns segundos para acompanhar */
  await p.evaluate(([H, D]) => { try { let t = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS + ESTATE_DAY_MS * (((H - 12) % 24 + 24) % 24) / 24; if (D !== '') for (let k = 0; k < 8 && calDia(t).dow !== +D; k++) t += ESTATE_DAY_MS; simSet(t, 1, true); } catch (e) { } }, [+(process.env.HORA || 12), process.env.DIA || '']); await W(6000);
  if (process.env.ANTES) console.log('antes: ' + JSON.stringify(await p.evaluate(e => eval(e), process.env.ANTES).catch(e => 'erro ' + e.message)));   /* ANTES="expressão": roda no jogo antes das fotos (equipar tocha, window.FOTO_FB = prédio do subsolo) */
  for (const [k, [x, y]] of pts.entries()) {
    await p.evaluate((x, y, H, Z, A) => { try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((H - 12) % 24 + 24) % 24) / 24, 1, true);   /* a fase 0 do dia é o meio-dia (resHour) */ } catch (e) { }
      if (Z) { SCALE = Z; G.zoomUser = true; resize(); }
      const me = S.players[G.myId]; const fl = A | 0, fb = fl ? (window.FOTO_FB != null ? window.FOTO_FB : bldAt(x, y)) : -1, t = tileAt(x, y), z = fl ? 0 : (WORLD.ground[t] === T.CLIFF && WORLD.fl1[t] === 1) || (WORLD.ponte && WORLD.ponte[t]) ? 1 : Math.max(0, stairH(x, y));   /* 11/12: em chão alto ou na rampa, fica na altura certa */ Object.assign(me, { x, y, z, fl, fb }); G.path = null; G.pathGoal = null; Object.assign(G.me, { x, y, rx: x, ry: y, z, fl, fb }); }, x, y, +(process.env.HORA || 12), +(process.env.ZOOM || 0), +(process.env.ANDAR || 0));
    await W(5000); await p.screenshot({ path: path.join(OUT, 'lugar-' + (k + 1) + '.png') });
    if (process.env.DEPOIS) console.log('depois: ' + JSON.stringify(await p.evaluate(e => eval(e), process.env.DEPOIS).catch(e => 'erro ' + e.message)));   /* DEPOIS="expressão": avaliada no jogo depois de cada foto (para conferir o estado) */
  }
  console.log('erros:', JSON.stringify(errs) === '{}' ? 'nenhum' : JSON.stringify(errs));
  await b.close(); ed.kill(); })();
