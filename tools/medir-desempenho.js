/* Desempenho de um mundo velho e cheio (fase de melhorias, 28/11). Só mede, não muda nada.
   1) anfitrião sozinho num mundo novo (base); 2) envelhece o mundo acelerando o relógio do jogo (DIAS dias);
   3) entram CONV convidados e todos ficam na praça do mercado; mede de novo.
   Mede: tempo por tique do servidor (média e máximo), FPS do anfitrião, tarefas longas, banda por cliente,
   tamanho do salvamento (por chave), memória e quantos NPCs/monstros/corpos/itens existem.
   Uso: node tools/medir-desempenho.js      (DIAS=15 CONV=3 MIN=2) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const ROOM = 'TPERF' + Date.now().toString(36).toUpperCase().slice(-6), DIAS = +(process.env.DIAS || 15), CONV = +(process.env.CONV || 3), MIN = +(process.env.MIN || 2);
async function open(port, name, vw, vh) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: vw, height: vh }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=' + ROOM, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(n => { document.getElementById('name').value = n; bodyPick(0); devGate(() => enterWorld()); }, name);
  for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  return { ed, b, p, errs };
}
/* amostra por segundo no anfitrião, durante seg segundos */
async function medir(A, seg, rot) {
  await A.p.evaluate(() => { window.__M = { fps: [], tick: [], tmax: 0, bw: {}, long0: (typeof LONGT !== 'undefined' ? LONGT.length : 0) }; window.__Mi = setInterval(() => { const M = window.__M; if (!document.hidden && G.fps) M.fps.push(G.fps); if (S.tickMs != null) M.tick.push(S.tickMs); M.tmax = Math.max(M.tmax, S.tickMax || 0); for (const id in (S.bw || {})) (M.bw[id] = M.bw[id] || []).push(S.bw[id].kb); }, 1000); });
  await W(seg * 1000);
  return A.p.evaluate(rot => { clearInterval(window.__Mi); const M = window.__M, avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0, pct = (a, q) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
    const pre = HOSTSTORE.pre || '', keys = []; let tot = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (pre && !k.startsWith(pre)) continue; const n = (localStorage.getItem(k) || '').length; tot += n; keys.push([k.slice(pre.length), n]); }
    keys.sort((a, b) => b[1] - a[1]); const lt = typeof LONGT !== 'undefined' ? LONGT.slice(M.long0) : [];
    const cnt = o => o ? Object.keys(o).length : 0, mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
    return { rot, dia: typeof estDay === 'function' ? estDay() : null, fps: +avg(M.fps).toFixed(1), fps5: +pct(M.fps, 0.05).toFixed(1), tick: +avg(M.tick).toFixed(2), tick95: +pct(M.tick, 0.95).toFixed(2), tmax: +M.tmax.toFixed(1),
      longas: lt.length, longMax: lt.length ? Math.round(Math.max(...lt.map(q => q[1] || 0))) : 0, bw: Object.fromEntries(Object.entries(M.bw).map(([id, a]) => [(S.players[id] || {}).name || id, +avg(a).toFixed(1)])),
      save: Math.round(tot / 1024), saveTop: keys.slice(0, 6).map(([k, n]) => k + ' ' + Math.round(n / 1024) + 'KB').join(', '), mem,
      jogadores: cnt(S.players), npcs: cnt(S.npcs), mortos: Object.values(S.npcs || {}).filter(n => n.dead).length, monstros: (S.monsters ? (Array.isArray(S.monsters) ? S.monsters.length : cnt(S.monsters)) : null), itens: (S.items ? (Array.isArray(S.items) ? S.items.length : cnt(S.items)) : null), corpos: (S.corpses ? (Array.isArray(S.corpses) ? S.corpses.length : cnt(S.corpses)) : null) }; }, rot);
}
const linha = r => console.log(`\n== ${r.rot} (dia ${r.dia})\n  tique do servidor: média ${r.tick} ms · p95 ${r.tick95} ms · máximo ${r.tmax} ms · tarefas longas ${r.longas} (maior ${r.longMax} ms)\n  FPS do anfitrião: média ${r.fps} · pior 5% ${r.fps5}\n  banda por cliente (KB/s): ${JSON.stringify(r.bw)}\n  salvamento: ${r.save} KB  [${r.saveTop}]\n  memória JS: ${r.mem} MB · jogadores ${r.jogadores} · NPCs ${r.npcs} (mortos ${r.mortos}) · monstros ${r.monstros} · itens no chão ${r.itens} · corpos ${r.corpos}`);
(async () => {
  const A = await open(9871, 'Anfitriao', 1400, 900); await W(15000);
  const praca = await A.p.evaluate(() => { const p = S.players[G.myId]; return [p.x, p.y]; });
  linha(await medir(A, 60, 'mundo novo, anfitrião sozinho'));
  /* envelhecer: relógio do jogo a 60x por DIAS dias (um dia = 12 min reais / 60 = 12 s) */
  const t0 = Date.now(); await A.p.evaluate(() => { simSet(gameNow(), 60, false); if (typeof Net !== 'undefined' && Net.toAll) try { Net.toAll({ t: 'clk', g: gameNow(), rate: 60, paused: 0 }); } catch (e) { } });
  await A.p.evaluate(() => { window.__Ag = { tick: [], tmax: 0 }; window.__Agi = setInterval(() => { if (S.tickMs != null) window.__Ag.tick.push(S.tickMs); window.__Ag.tmax = Math.max(window.__Ag.tmax, S.tickMax || 0); }, 1000); });
  await W(DIAS * 12 * 1000);
  const ag = await A.p.evaluate(() => { clearInterval(window.__Agi); simSet(gameNow(), 1, false); const a = window.__Ag.tick; return { avg: +(a.reduce((s, x) => s + x, 0) / Math.max(1, a.length)).toFixed(2), max: +window.__Ag.tmax.toFixed(1), dia: estDay() }; });
  console.log(`\n== envelhecendo (${DIAS} dias a 60x, ${Math.round((Date.now() - t0) / 1000)} s): tique médio ${ag.avg} ms · máximo ${ag.max} ms · agora dia ${ag.dia}`);
  await W(5000);
  linha(await medir(A, 60, 'mundo velho, anfitrião sozinho'));
  const C = []; for (let k = 0; k < CONV; k++) { C.push(await open(9872 + k, 'Conv' + (k + 1), 480, 320)); await W(5000); }
  await A.p.evaluate(([x, y]) => { for (const id in S.players) { if (id === G.myId) continue; const q = S.players[id]; q.x = x + 1 + Math.random() * 2; q.y = y + Math.random() * 2; Net.toOne(id, { t: 'tp', x: q.x, y: q.y, z: 0, fl: 0, fb: -1 }); } }, praca);
  await W(10000);
  linha(await medir(A, MIN * 60, `mundo velho, ${CONV + 1} jogadores juntos na praça`));
  for (const [k, X] of [A, ...C].entries()) { const e = JSON.stringify(X.errs); console.log((k ? 'erros Conv' + k : 'erros anfitrião') + ': ' + (e === '{}' ? 'nenhum' : e)); }
  for (const X of [A, ...C]) { await X.b.close(); X.ed.kill(); } })();
