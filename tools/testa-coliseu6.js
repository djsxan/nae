/* Coliseu, Grandes Jogos: a lâmina giratória numa luta de contrato. Fotos em tools/.saida/cg-*.png. Uso: node tools/testa-coliseu6.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-cg-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'cg-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    await E(() => { leva(CENTER, CENTER + 60); S.colForca = 2; S.colGrandesForca = 1; }); await W(9000);
    const n = await E(() => S.colEv ? S.colEv.ids.length + ' foram, ' + S.colEv.ids.filter(id => S.npcs[id] && S.npcs[id].colAt && S.npcs[id].colAt.fase === 'sentado').length + ' sentados' : 'sem evento'); console.log(n);
    for (let k = 0; k < 30; k++) { if (await E(() => S.colEv && S.colEv.ids.every(id => !S.npcs[id] || !S.npcs[id].colAt || S.npcs[id].colAt.fase === 'sentado'))) break; await W(1500); }
    ok(await E(() => S.colEv && S.colEv.ids.length > 80), 'dia de jogos com público');
    await E(() => { leva(430, 302.2); }); for (let k = 0; k < 60; k++) { if (await E(() => COLI.meta && COLI.meta.every(P => P.foto))) break; await W(500); }
    await E(() => { leva(430, 302.2); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; SCALE = 1.55; });
    await E(() => document.body.classList.remove('semui'));
    const fase = () => E(() => S.colLuta ? S.colLuta.tipo + ':' + S.colLuta.fase : 'nada');
    const esperaF = async (f, ms) => { for (let t = 0; t < ms; t += 250) { if (f(await fase())) return true; await W(250); } return false; };
    await E(() => { const n = S.npcs.col_lan, me = S.players[G.myId]; leva(n.x - 1, n.y); me.gold = 2000; G.me.gold = 2000; npcAction(me, { n: 'col_lan', a: 'colCt', g: 0 }); const [cx, cz] = colCentro(); leva(cx, cz + COL3.arena[1] + 5.5); SCALE = 1.5; });
    ok(await esperaF(f => f === 'pl:luta', 240000), 'a sua luta começou'); await E(() => { const me = S.players[G.myId]; me.maxHp = me.hp = 20000; });
    ok(await espera(() => G.colLam && G.colLam.f === 'aviso', 20), 'o cliente recebe o aviso da lâmina'); await W(1200); await foto('aviso');
    ok(await espera(() => G.colLam && G.colLam.f === 'gira', 20), 'a lâmina gira'); await W(2500); await foto('gira'); await W(1700); await foto('gira2');
    ok(await espera(() => G.colLam && G.colLam.f === 'parada', 30), 'a lâmina para'); await W(800); await foto('parada');
    const ms = await E(() => { const t = []; for (let k = 0; k < 20; k++) { const a = performance.now(); colLamDesenha(document.createElement('canvas').getContext('2d'), 0, 0, a); t.push(performance.now() - a); } return Math.max(...t); }); ok(ms < 4, 'desenho leve (' + ms.toFixed(2) + ' ms)');
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) { } process.exit(0); })();
