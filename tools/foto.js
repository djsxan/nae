/* Fotos avulsas: node tools/foto.js lista.json [porta]. lista = [{t (nome do arquivo), x, y, fl, fb, s (zoom), hora, js (codigo rodado na pagina antes da foto), espera (ms), hud}]. Saida: tools/.saida/foto/NOME.jpg. Um navegador por vez. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const GR = 'foto', DE = 0, OUT = path.join(__dirname, '.saida', 'foto'), PORT = +(process.argv[3] || 9966), POR = 1e9, COL = 2;
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const t0 = Date.now(), ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let b; const errs = {}; let onde = 'entrada';
  try {
    for (let k = 0; k < 40 && !b; k++) { await W(300); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }).catch(() => null); }
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 });
    const anota = t => { const k = t.slice(0, 260); (errs[k] = errs[k] || { n: 0, onde }).n++; };
    p.on('pageerror', e => anota('ERRO ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || m.type() === 'warn') anota(m.type() + ' ' + m.text()); });
    await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=REV' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); for (let k = 0; k < 60 && !await p.evaluate(() => typeof R3 !== 'undefined' && R3.ok && typeof enterWorld === 'function').catch(() => 0); k++) await W(250); await W(800);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(500); }
    await W(2000);
    await p.evaluate((H, CRU) => { if (!CRU && typeof tvFim === 'function') tvFim(S.players[G.myId], 1); const st = document.createElement('style'); st.textContent = 'body > *:not(canvas):not(#game):not(#wrap){visibility:hidden}'; if (!window.__semHud) { window.__semHud = 1; }
      window.__fr = 0; window.__chF = 0; (function f() { window.__fr++; requestAnimationFrame(f); })(); const b0 = buildChunk; buildChunk = (cx, cy) => { window.__chF = window.__fr; return b0(cx, cy); }; qAutoTick = () => { }; G.qLevel = 5;   /* qualidade travada no máximo; conta quadros para saber quando o lugar acabou de montar */   /* para saber quando o chão acabou de ser pintado */
      window.__hora = H; const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((H - 12) % 24 + 24) % 24) / 24, 1, true); }, 12, !!process.env.CRU);   /* a fase 0 do dia é o meio-dia; relógio parado */
    await W(1500);
    const lista = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
    console.log(GR + ': ' + lista.length + ' fotos');
    let folha = Math.ceil(DE / POR), lote = [];
    const fecha = async () => { if (!lote.length) return; const q = await b.newPage(), larg = COL === 3 ? 640 : 960; await q.setViewport({ width: larg * COL + 8, height: 900 });
      await q.setContent('<body style="margin:0;background:#111;font:15px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(' + COL + ',' + larg + 'px);gap:4px">' + lote.map(o => '<div><div style="padding:2px 6px">' + o.t + '</div><img style="width:' + larg + 'px;display:block" src="data:image/jpeg;base64,' + o.b + '"></div>').join('') + '</body>'); await W(250);
      await q.screenshot({ path: path.join(OUT, GR + '-folha-' + (++folha) + '.png'), fullPage: true }); await q.close(); await p.bringToFront(); lote = []; };
    for (const it of lista) { onde = it.t;
      const alt = await p.evaluate(it => { if (it.x == null) { if (it.js) (0, eval)(it.js); return 0; } const me = S.players[G.myId], t = Math.floor(it.y) * MAP_W + Math.floor(it.x), z = it.fl ? 0 : (WORLD.ground[t] === T.CLIFF && WORLD.fl1[t] === 1) || (WORLD.ponte && WORLD.ponte[t]) ? 1 : Math.max(0, stairH(it.x, it.y));
        if (it.hora != null && it.hora !== window.__hora) { window.__hora = it.hora; const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((it.hora - 12) % 24 + 24) % 24) / 24, 1, true); } SCALE = it.s || 2.2; G.zoomUser = true; try { resize(); } catch (e) { } const o = { x: it.x, y: it.y, z, fl: it.fl, fb: it.fb, sit: null, sleep: null, hp: 150, food: 100, water: 100 }; Object.assign(me, o); G.path = null; G.pathGoal = null; Object.assign(G.me, o, { rx: it.x, ry: it.y }); for (const e of document.querySelectorAll('body *')) if (e.tagName !== 'CANVAS' && getComputedStyle(e).position === 'fixed' && !e.querySelector('canvas#game')) e.style.opacity = it.hud ? '' : 0; if (it.js) (0, eval)(it.js); return z; }, it);
      await W(it.espera || 2500); { let f0 = -1, t1 = Date.now(); for (let k = 0; k < 120; k++) { const [fr, chF] = await p.evaluate(() => [window.__fr, window.__chF]); if (fr - chF >= 6 && f0 >= 0 && fr - f0 >= 6 && Date.now() - t1 < 700) break; f0 = fr; t1 = Date.now(); await W(400); } }   /* espera o chão terminar de pintar */
      if (process.env.DEBUG) console.log(it.t, JSON.stringify(await p.evaluate(() => ({ fps: G.fps, ch: window.__fr - window.__chF, n: chunks.size, q: typeof qLevelNow === 'function' ? qLevelNow() : null, vis: document.visibilityState }))));
      if (it.jsDepois) await p.evaluate(c => (0, eval)(c), it.jsDepois), await W(it.depois || 600); if (it.ret) console.log(it.t, JSON.stringify(await p.evaluate(c => (0, eval)(c), it.ret))); await p.screenshot({ type: 'jpeg', quality: 88, path: path.join(OUT, it.t + '.jpg') }); }
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('segundos ' + Math.round((Date.now() - t0) / 1000) + '\nerros: ' + (Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => v.n + 'x em ' + v.onde + ': ' + k).join('\n') : 'nenhum'));
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
