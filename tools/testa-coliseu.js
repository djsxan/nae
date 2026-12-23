/* Coliseu no jogo (v1.403.0, etapa 3): colisão do chão e o desenho em peças. Fotos em tools/.saida/cj-*.png. Uso: node tools/testa-coliseu.js (só com a placa de vídeo livre) */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-cj-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 300)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'cj-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    /* colisão do chão em pontos conhecidos (centro 430,310; arena 9×7; anel interno 14,1 / 16,1) */
    const pts = await E(() => { const q = (x, y) => canStandZ(x, y, 0, 0.24); return { entrada: q(430, 327.6), fachada: q(443.9, 322.4), corredor: q(430, 325.9), anel2: q(437, 323.3), caveaSolida: q(430, 322.1), arena: q(430, 310), tunelLeste: q(444.1, 310), caveaLeste: q(444.1, 312.6), fora: q(430, 331), ms: COLI.ms }; });
    console.log(JSON.stringify(pts));
    ok(pts.entrada && pts.corredor && pts.arena && pts.tunelLeste && pts.fora, 'anda: entrada sul, corredor, arena, túnel do portão leste e fora');
    ok(!pts.fachada && !pts.caveaSolida && !pts.caveaLeste && !pts.anel2, 'bloqueia: fachada fora das entradas, segundo anel, arquibancada maciça');
    const lugares = [['fora', 432, 338, 0.75], ['sul', 430, 333, 1.4], ['arena', 430, 312, 1.0], ['arena2', 426, 306, 1.6], ['corredor', 433, 325.6, 1.8], ['tunel', 441, 310, 1.6], ['norte', 430, 285, 1.0]];
    for (const [n, x, y, sc] of lugares) { await E(([x, y, sc]) => { leva(x, y); SCALE = sc; }, [x, y, sc]); for (let k = 0; k < 40; k++) { await W(500); if (await E(() => COLI.meta && COLI.meta.every(P => P.foto))) break; } await W(1500); await foto(n); }
    ok(await E(() => COLI.meta && COLI.meta.filter(P => P.foto).length === COLI.meta.length), 'todas as peças fotografadas: ' + await E(() => COLI.meta ? COLI.meta.filter(P => P.foto).length + '/' + COLI.meta.length + ' em ' + COLI.ms + ' ms (modelo)' : COLI.erro && COLI.erro.message));
    ok(await E(() => !!G.me && !G.me.downed), 'andou sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) { } process.exit(0); })();
