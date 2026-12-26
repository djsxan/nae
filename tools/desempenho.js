/* Parte 4 da revisão: desempenho. node tools/desempenho.js cenas.json [saida.json]
   cenas = [{ t (nome), x, y, fl, fb, s (zoom), hora, q (nível de qualidade 0-5), js (código antes de medir), tecla ('+d' segura a tecla
   durante a medição), fim (expressão avaliada e impressa depois de medir), assenta (ms antes de medir, padrão 7000), dur (ms medindo, padrão 10000), foto: 1 }]
   Mede, em cada cena: intervalo entre quadros (o que o jogador sente), tempo de CPU do quadro (quadro()), tempo do ciclo do
   anfitrião (hostTick), quantos moradores/itens na tela e a memória. Edge com a placa de vídeo (d3d11). Um navegador por vez. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida', 'desemp'), PORT = 9971; fs.mkdirSync(OUT, { recursive: true });
(async () => { const t0 = Date.now(), ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-rev-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--enable-precise-memory-info', '--disable-frame-rate-limit', '--disable-gpu-vsync', 'about:blank'], { stdio: 'ignore' });
  let b, cdp; const errs = {}, res = []; let onde = 'entrada';
  try { await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: +(process.env.DSF || 1) });
    const anota = t => { if (/Tracking Prevention|PeerJS/.test(t)) return; const k = t.slice(0, 300); (errs[k] = errs[k] || { n: 0, onde }).n++; };
    p.on('pageerror', e => anota('ERRO ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') anota(m.type() + ' ' + m.text()); });
    const tCarga = Date.now();
    await p.goto((process.env.URL || 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html') + '?mundo=DES' + Date.now().toString(36), { timeout: 180000, waitUntil: 'load' }); const carga = Date.now() - tCarga; await W(5000);
    const tEntra = Date.now();
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(250); }
    const entra = Date.now() - tEntra; console.log('carregar a página: ' + carga + ' ms · entrar no mundo: ' + entra + ' ms'); await W(5000);
    await p.evaluate(() => { if (typeof tvFim === 'function') tvFim(S.players[G.myId], 1);
      const M = window.__m = { on: 0, fr: [], q: [], h: [], last: 0 };
      const q0 = quadro; quadro = function () { const a = performance.now(); if (M.on) { if (M.last) M.fr.push(a - M.last); M.last = a; } const r = q0.apply(this, arguments); if (M.on) M.q.push(performance.now() - a); return r; };
      const h0 = hostTick; hostTick = function () { const a = performance.now(); const r = h0.apply(this, arguments); if (M.on) M.h.push(performance.now() - a); return r; };
      window.__qAuto = qAutoTick; window.__hora = -1;
      const C = window.__c = { on: 0, n: {}, quem: {}, area: {} }, P = CanvasRenderingContext2D.prototype, quem = () => { const L = (new Error().stack || '').split('\n').slice(3, 9).map(s => { const m = s.match(/at (\S+) .*?([\w.]+\.js)[^:]*:(\d+)/) || s.match(/()([\w.]+\.js)[^:]*:(\d+)/); return m ? (m[1] || '?') + ' ' + m[2] + ':' + m[3] : ''; }).filter(s => s && !/ganchos\.js/.test(s)); return L[0] || '?'; };
      for (const k of ['drawImage', 'save', 'restore', 'clip', 'createRadialGradient', 'createLinearGradient', 'fillText', 'fill', 'stroke', 'fillRect']) { const f0 = P[k]; P[k] = function () { if (C.on) { C.n[k] = (C.n[k] || 0) + 1; if ((k === 'drawImage' || k === 'clip' || k === 'createRadialGradient') && C.n[k] % 23 === 0) { const q = k + ' ← ' + quem(); C.quem[q] = (C.quem[q] || 0) + 1; if (k === 'drawImage') { const a = arguments, w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : (a[0].width || 0), h = a.length >= 9 ? a[8] : a.length >= 5 ? a[4] : (a[0].height || 0), m = this.getTransform(); C.area[q] = (C.area[q] || 0) + Math.abs(w * h * m.a * m.d); } } } return f0.apply(this, arguments); }; } });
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
      if (it.perfil) { cdp = cdp || await p.target().createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
      await p.evaluate(() => { const M = window.__m; M.fr = []; M.q = []; M.h = []; M.last = 0; M.on = 1; M.t0 = performance.now(); });
      if (it.conta) await p.evaluate(() => { const C = window.__c; C.n = {}; C.quem = {}; C.area = {}; C.on = 1; });
      await W(it.dur || 10000);
      const r = await p.evaluate(() => { const M = window.__m; M.on = 0; const dur = performance.now() - M.t0, st = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), q = f => +s[Math.min(s.length - 1, Math.floor(s.length * f))].toFixed(1); return { n: a.length, med: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p50: q(0.5), p95: q(0.95), p99: q(0.99), max: +s[s.length - 1].toFixed(1) }; };
        const vis = e => Math.abs((e.rx ?? e.x) - G.me.x) < 26 && Math.abs((e.ry ?? e.y) - G.me.y) < 26;
        return { fps: +(M.fr.length * 1000 / dur).toFixed(1), quadro: st(M.q), intervalo: st(M.fr), longos: M.fr.filter(x => x > 50).length, host: st(M.h), hostPorSeg: +(M.h.length * 1000 / dur).toFixed(1), hostCarga: +(100 * M.h.reduce((x, y) => x + y, 0) / dur).toFixed(1),
          npcs: Object.keys(G.npcs).length, npcsPerto: Object.values(G.npcs).filter(vis).length, monstros: Object.keys(G.monsters || {}).length, luzes: (G.lights || []).length, pedacos: typeof chunks !== 'undefined' ? chunks.size : null, q: typeof qLevelNow === 'function' ? qLevelNow() : null, tela: [innerWidth, innerHeight], canvas: (() => { const c = document.querySelector('canvas#game') || document.querySelector('canvas'); return c ? [c.width, c.height] : null; })(),
          heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
      if (tecla) await p.keyboard.up(tecla);
      if (it.conta) { const c = await p.evaluate(nq => { const C = window.__c; C.on = 0; const o = {}; for (const k in C.n) o[k] = Math.round(C.n[k] / nq); const tela = innerWidth * innerHeight * (window.devicePixelRatio || 1) ** 2; return { porQuadro: o, quem: Object.entries(C.quem).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => Math.round(v * 23 / nq) + '/quadro ' + k + (C.area[k] ? ' · ' + (C.area[k] * 23 / nq / tela).toFixed(2) + ' telas' : '')) }; }, r.quadro.n); r.conta = c; console.log('  chamadas por quadro em ' + it.t + ': ' + JSON.stringify(c.porQuadro) + '\n  ' + c.quem.join('\n  ')); }
      if (it.perfil) { const { profile } = await cdp.send('Profiler.stop'), dt = profile.timeDeltas || [], self = {}, porId = {}; for (const n of profile.nodes) porId[n.id] = n; let tot = 0; profile.samples.forEach((id, i) => { const n = porId[id], cf = n.callFrame, k = (cf.functionName || '(anônima)') + ' ' + (cf.url || '').split('/').pop().split('?')[0] + ':' + (cf.lineNumber + 1); self[k] = (self[k] || 0) + (dt[i] || 0); tot += dt[i] || 0; });
        const topo = Object.entries(self).sort((x, y) => y[1] - x[1]).slice(0, it.perfil > 1 ? it.perfil : 28).map(([k, v]) => (100 * v / tot).toFixed(1).padStart(5) + '%  ' + k); r.perfil = topo; console.log('  perfil de ' + it.t + ':\n  ' + topo.join('\n  ')); }
      if (it.fim) { try { console.log('  ' + it.t + ' fim: ' + JSON.stringify(await p.evaluate(c => (0, eval)(c), it.fim))); } catch (e) { console.log('  fim falhou: ' + e.message); } }
      if (it.foto) await p.screenshot({ type: 'jpeg', quality: 80, path: path.join(OUT, it.t + '.jpg') });
      r.t = it.t; res.push(r);
      console.log(it.t.padEnd(26) + ' fps ' + String(r.fps).padStart(6) + ' | quadro ms med ' + r.quadro.med + ' p95 ' + r.quadro.p95 + ' max ' + r.quadro.max + ' | intervalo p95 ' + r.intervalo.p95 + ' max ' + r.intervalo.max + ' longos ' + r.longos + ' | host med ' + (r.host ? r.host.med + ' max ' + r.host.max + ' ' + r.hostPorSeg + '/s ' + r.hostCarga + '%' : '-') + ' | npcs ' + r.npcsPerto + '/' + r.npcs + ' luzes ' + r.luzes + ' heap ' + r.heapMB + ' q' + r.q); }
    fs.writeFileSync(process.argv[3] || path.join(OUT, 'resultado.json'), JSON.stringify({ carga, entra, res }, null, 1));
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('segundos ' + Math.round((Date.now() - t0) / 1000) + '\nerros: ' + (Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => v.n + 'x em ' + v.onde + ': ' + k).join('\n') : 'nenhum'));
  if (b) await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
