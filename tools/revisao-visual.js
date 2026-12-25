/* Revisão visual do jogo inteiro: percorre tudo, tira fotos e monta folhas de contato para olhar de uma vez.
   Uso: node tools/revisao-visual.js GRUPO [de] [ate]     grupos: ruas (fachadas, meio-dia) · noite (fachadas, 22h) · dentro (todos os andares e porões) · mapa (o mundo em grade)
   de/ate: fatia da lista (para rodar em partes). Saída: tools/.saida/rev/GRUPO-folha-N.png e GRUPO-lista.txt. Um navegador por vez (placa de vídeo). */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const GR = process.argv[2] || 'ruas', DE = +(process.argv[3] || 0), ATE = +(process.argv[4] || 1e9), OUT = path.join(__dirname, '.saida', 'rev'), PORT = 9965, POR = GR === 'mapa' ? 9 : 4, COL = GR === 'mapa' ? 3 : 2;
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const t0 = Date.now(), ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let b; const errs = {}; let onde = 'entrada';
  try {
    await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 });
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 });
    const anota = t => { const k = t.slice(0, 260); (errs[k] = errs[k] || { n: 0, onde }).n++; };
    p.on('pageerror', e => anota('ERRO ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || m.type() === 'warn') anota(m.type() + ' ' + m.text()); });
    await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=REV' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(5000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(500); }
    await W(6000);
    await p.evaluate(H => { if (typeof tvFim === 'function') tvFim(S.players[G.myId], 1); const st = document.createElement('style'); st.textContent = 'body > *:not(canvas):not(#game):not(#wrap){visibility:hidden}'; if (!window.__semHud) { window.__semHud = 1; }
      window.__fr = 0; window.__chF = 0; (function f() { window.__fr++; requestAnimationFrame(f); })(); const b0 = buildChunk; buildChunk = (cx, cy) => { window.__chF = window.__fr; return b0(cx, cy); }; qAutoTick = () => { }; G.qLevel = 5;   /* qualidade travada no máximo; conta quadros para saber quando o lugar acabou de montar */   /* para saber quando o chão acabou de ser pintado */
      window.__hora = H; const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((H - 12) % 24 + 24) % 24) / 24, 1, true); }, GR === 'noite' ? 22 : 12);   /* a fase 0 do dia é o meio-dia; relógio parado */
    await W(5000);
    const lista = (await p.evaluate(gr => {
      const L = [], nome = (b, i) => i + ' ' + (b.name || b.kind) + (b.deco ? '/' + b.deco : '');
      if (gr === 'ruas' || gr === 'noite') BUILDINGS.forEach((b, i) => { if (b.lot || b.kind === 'lot') return; const [dx, dy] = doorTile(b), v = DOOR_V[b.door || 'S'] || [0, 1]; L.push({ t: nome(b, i) + ' porta ' + (b.door || 'S'), x: dx + v[0] * 2, y: dy + v[1] * 2, fl: 0, fb: -1, s: Math.max(1, Math.min(1.9, 16 / Math.max(b.w, b.h))) }); });
      if (gr === 'dentro') BUILDINGS.forEach((b, i) => { if (b.kind === 'lot' || b.kind === 'coliseu') return; const [A, D] = bDims(b), fl = [];
        if (!b.lot) for (let f = 0; f < (typeof floorsOf === 'function' ? floorsOf(b) : 1); f++) fl.push(f);
        for (let f = minFl(b); f < 0; f++) fl.push(f);
        for (const f of fl) { let x, y; [x, y] = bLocal(b, A / 2, D / 2); L.push({ t: nome(b, i) + ' andar ' + f, x, y, fl: f, fb: f ? i : -1, s: Math.max(0.8, Math.min(3, 25 / Math.max(A, D))) }); } });
      if (gr === 'mapa') for (let y = 24; y < MAP_H; y += 48) for (let x = 24; x < MAP_W; x += 48) { let a = null; for (let r = 0; r < 8 && !a; r++) for (let k = 0; k < 8; k++) { const xx = x + Math.round(Math.cos(k * 0.785) * r), yy = y + Math.round(Math.sin(k * 0.785) * r); if (typeof walkableTile === 'function' ? walkableTile(xx, yy) : ![T.WATER].includes(WORLD.ground[yy * MAP_W + xx])) { a = [xx, yy]; break; } } if (a) L.push({ t: 'mapa ' + a.join(','), x: a[0], y: a[1], fl: 0, fb: -1, s: 0.9 }); }
      return L; }, GR)).slice(DE, ATE);
    console.log(GR + ': ' + lista.length + ' fotos');
    let folha = Math.ceil(DE / POR), lote = [];
    const fecha = async () => { if (!lote.length) return; const q = await b.newPage(), larg = COL === 3 ? 640 : 960; await q.setViewport({ width: larg * COL + 8, height: 900 });
      await q.setContent('<body style="margin:0;background:#111;font:15px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(' + COL + ',' + larg + 'px);gap:4px">' + lote.map(o => '<div><div style="padding:2px 6px">' + o.t + '</div><img style="width:' + larg + 'px;display:block" src="data:image/jpeg;base64,' + o.b + '"></div>').join('') + '</body>'); await W(250);
      await q.screenshot({ path: path.join(OUT, GR + '-folha-' + (++folha) + '.png'), fullPage: true }); await q.close(); await p.bringToFront(); lote = []; };
    for (const it of lista) { onde = it.t;
      const alt = await p.evaluate(it => { const me = S.players[G.myId], t = Math.floor(it.y) * MAP_W + Math.floor(it.x), z = it.fl ? 0 : (WORLD.ground[t] === T.CLIFF && WORLD.fl1[t] === 1) || (WORLD.ponte && WORLD.ponte[t]) ? 1 : Math.max(0, stairH(it.x, it.y));
        SCALE = it.s; G.zoomUser = true; try { resize(); } catch (e) { } const o = { x: it.x, y: it.y, z, fl: it.fl, fb: it.fb, sit: null, sleep: null, hp: 150, food: 100, water: 100 }; Object.assign(me, o); G.path = null; G.pathGoal = null; Object.assign(G.me, o, { rx: it.x, ry: it.y }); for (const e of document.querySelectorAll('body *')) if (e.tagName !== 'CANVAS' && getComputedStyle(e).position === 'fixed' && !e.querySelector('canvas#game')) e.style.opacity = 0; return z; }, it);
      await W(GR === 'dentro' ? 2000 : 1200); { let f0 = -1, t1 = Date.now(); for (let k = 0; k < 120; k++) { const [fr, chF] = await p.evaluate(() => [window.__fr, window.__chF]); if (fr - chF >= 6 && f0 >= 0 && fr - f0 >= 6 && Date.now() - t1 < 700) break; f0 = fr; t1 = Date.now(); await W(400); } }   /* espera o chão terminar de pintar */
      if (process.env.DEBUG) console.log(it.t, JSON.stringify(await p.evaluate(() => ({ fps: G.fps, ch: window.__fr - window.__chF, n: chunks.size, q: typeof qLevelNow === 'function' ? qLevelNow() : null, vis: document.visibilityState }))));
      lote.push({ t: it.t, b: await p.screenshot({ type: 'jpeg', quality: 82, encoding: 'base64' }) }); if (lote.length === POR) await fecha(); }
    await fecha(); fs.writeFileSync(path.join(OUT, GR + '-lista.txt'), lista.map((l, i) => (Math.floor((i + DE) / POR) + 1) + ' | ' + l.t + ' | ' + l.x + ',' + l.y).join('\n'));
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('segundos ' + Math.round((Date.now() - t0) / 1000) + '\nerros: ' + (Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => v.n + 'x em ' + v.onde + ': ' + k).join('\n') : 'nenhum'));
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
