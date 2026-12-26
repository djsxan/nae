/* Parte 4 da revisão: desempenho. node tools/desempenho.js cenas.json [saida.json]
   cenas = [{ t (nome), x, y, fl, fb, s (zoom), hora, q (nível de qualidade 0-5), js (código antes de medir), tecla ('+d' segura a tecla
   durante a medição), assenta (ms antes de medir, padrão 7000), dur (ms medindo, padrão 10000), foto: 1 }]
   Mede, em cada cena: intervalo entre quadros (o que o jogador sente), tempo de CPU do quadro (quadro()), tempo do ciclo do
   anfitrião (hostTick), quantos moradores/itens na tela e a memória. Edge com a placa de vídeo (d3d11). Um navegador por vez. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida', 'desemp'), PORT = 9971; fs.mkdirSync(OUT, { recursive: true });
(async () => { const t0 = Date.now(), ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--enable-precise-memory-info', '--disable-frame-rate-limit', '--disable-gpu-vsync', 'about:blank'], { stdio: 'ignore' });
  let b; const errs = {}, res = []; let onde = 'entrada';
  try { await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
    const anota = t => { if (/Tracking Prevention|PeerJS/.test(t)) return; const k = t.slice(0, 300); (errs[k] = errs[k] || { n: 0, onde }).n++; };
    p.on('pageerror', e => anota('ERRO ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') anota(m.type() + ' ' + m.text()); });
    const tCarga = Date.now();
    await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=DES' + Date.now().toString(36), { timeout: 120000, waitUntil: 'load' }); const carga = Date.now() - tCarga; await W(5000);
    const tEntra = Date.now();
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(250); }
    const entra = Date.now() - tEntra; console.log('carregar a página: ' + carga + ' ms · entrar no mundo: ' + entra + ' ms'); await W(5000);
    await p.evaluate(() => { if (typeof tvFim === 'function') tvFim(S.players[G.myId], 1);
      const M = window.__m = { on: 0, fr: [], q: [], h: [], last: 0 };
      const q0 = quadro; quadro = function () { const a = performance.now(); if (M.on) { if (M.last) M.fr.push(a - M.last); M.last = a; } const r = q0.apply(this, arguments); if (M.on) M.q.push(performance.now() - a); return r; };
      const h0 = hostTick; hostTick = function () { const a = performance.now(); const r = h0.apply(this, arguments); if (M.on) M.h.push(performance.now() - a); return r; };
      window.__qAuto = qAutoTick; window.__hora = -1; });
    const cenas = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    for (const it of cenas) { onde = it.t;
      await p.evaluate(it => { const me = S.players[G.myId];
        if (it.q != null) { qAutoTick = now => { const Q = window.__Q || (window.__Q = { t: now, n: 0 }); Q.n++; if (now - Q.t >= 1000) { G.fps = Q.n * 1000 / (now - Q.t); Q.t = now; Q.n = 0; } }; if (G.qLevel !== it.q) { G.qLevel = it.q; try { resize(); } catch (e) { } } } else qAutoTick = window.__qAuto;
        if (it.hora != null && it.hora !== window.__hora) { window.__hora = it.hora; const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((it.hora - 12) % 24 + 24) % 24) / 24, it.relogio ? 0 : 1, true); }
        if (it.x != null) { const t = Math.floor(it.y) * MAP_W + Math.floor(it.x), z = it.fl ? 0 : (WORLD.ground[t] === T.CLIFF && WORLD.fl1[t] === 1) || (WORLD.ponte && WORLD.ponte[t]) ? 1 : Math.max(0, stairH(it.x, it.y));
          SCALE = it.s || 2.2; G.zoomUser = true; try { resize(); } catch (e) { } const o = { x: it.x, y: it.y, z, fl: it.fl || 0, fb: it.fb == null ? -1 : it.fb, sit: null, sleep: null, hp: 150, food: 100, water: 100 }; Object.assign(me, o); G.path = null; G.pathGoal = null; Object.assign(G.me, o, { rx: it.x, ry: it.y }); }
        if (it.js) (0, eval)(it.js); }, it);
      await W(it.assenta || 7000);
      const tecla = it.tecla && it.tecla.slice(1); if (tecla) await p.keyboard.down(tecla);
      await p.evaluate(() => { const M = window.__m; M.fr = []; M.q = []; M.h = []; M.last = 0; M.on = 1; M.t0 = performance.now(); });
      await W(it.dur || 10000);
      const r = await p.evaluate(() => { const M = window.__m; M.on = 0; const dur = performance.now() - M.t0, st = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), q = f => +s[Math.min(s.length - 1, Math.floor(s.length * f))].toFixed(1); return { n: a.length, med: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p50: q(0.5), p95: q(0.95), p99: q(0.99), max: +s[s.length - 1].toFixed(1) }; };
        const vis = e => Math.abs((e.rx ?? e.x) - G.me.x) < 26 && Math.abs((e.ry ?? e.y) - G.me.y) < 26;
        return { fps: +(M.fr.length * 1000 / dur).toFixed(1), quadro: st(M.q), intervalo: st(M.fr), longos: M.fr.filter(x => x > 50).length, host: st(M.h), hostPorSeg: +(M.h.length * 1000 / dur).toFixed(1), hostCarga: +(100 * M.h.reduce((x, y) => x + y, 0) / dur).toFixed(1),
          npcs: Object.keys(G.npcs).length, npcsPerto: Object.values(G.npcs).filter(vis).length, monstros: Object.keys(G.monsters || {}).length, luzes: (G.lights || []).length, pedacos: typeof chunks !== 'undefined' ? chunks.size : null, q: typeof qLevelNow === 'function' ? qLevelNow() : null, tela: [innerWidth, innerHeight], canvas: (() => { const c = document.querySelector('canvas#game') || document.querySelector('canvas'); return c ? [c.width, c.height] : null; })(),
          heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
      if (tecla) await p.keyboard.up(tecla);
      if (it.foto) await p.screenshot({ type: 'jpeg', quality: 80, path: path.join(OUT, it.t + '.jpg') });
      r.t = it.t; res.push(r);
      console.log(it.t.padEnd(26) + ' fps ' + String(r.fps).padStart(6) + ' | quadro ms med ' + r.quadro.med + ' p95 ' + r.quadro.p95 + ' max ' + r.quadro.max + ' | intervalo p95 ' + r.intervalo.p95 + ' max ' + r.intervalo.max + ' longos ' + r.longos + ' | host med ' + (r.host ? r.host.med + ' max ' + r.host.max + ' ' + r.hostPorSeg + '/s ' + r.hostCarga + '%' : '-') + ' | npcs ' + r.npcsPerto + '/' + r.npcs + ' luzes ' + r.luzes + ' heap ' + r.heapMB + ' q' + r.q); }
    fs.writeFileSync(process.argv[3] || path.join(OUT, 'resultado.json'), JSON.stringify({ carga, entra, res }, null, 1));
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('segundos ' + Math.round((Date.now() - t0) / 1000) + '\nerros: ' + (Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => v.n + 'x em ' + v.onde + ': ' + k).join('\n') : 'nenhum'));
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
