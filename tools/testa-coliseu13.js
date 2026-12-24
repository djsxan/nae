/* Coliseu, etapa 5 partes 3–6: você contra um gladiador, a caçada com feras e as estacas. Fotos em tools/.saida/cx-*.png. Uso: node tools/testa-coliseu5.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-rd-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'rd-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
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
    await E(() => document.body.classList.remove('semui'));
    await E(() => { const [cx, cz] = colCentro(); leva(cx, cz + COL3.arena[1] + 5.5); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; G.zoomUser = false; SCALE = G.baseScale; });
    const acelera = () => E(() => { const L = S.colLuta; if (!L) return; if (!L.tipo && !L.mont && L.fase === 'luta') L.B.hp = Math.min(L.B.hp, 5); if (L.tipo === 'time' && L.modo === 'dupla' && L.fase === 'luta') for (const f of L.TB) f.e.hp = 2; });
    const ate = async (f, ms) => { for (let t = 0; t < ms; t += 300) { await acelera(); if (await E(f)) return true; await W(300); } return false; };
    await W(3000); await foto('dia');
    const antes = await E(() => { const P = colPreside(); return (P ? P.id : 'ninguém') + ', ' + Object.values(S.npcs).filter(n => n.colAt && n.colAt.fase === 'sentado').length + ' sentados'; }); console.log('de dia preside:', antes);
    /* a noite cai: a família real vai embora e os turnos acabam (o rodízio troca o público nos intervalos) */
    await E(() => { G.devTime = 'night'; for (const n of Object.values(S.npcs)) if (n.colAt && ['king', 'queen', 'prince', 'princess'].includes(n.court)) n.colAt.ate = 0; let k = 0; for (const n of Object.values(S.npcs)) if (n.colAt && n.colAt.ate !== Infinity && k++ % 2) n.colAt.ate = 0; });
    ok(await ate(() => { const P = colPreside(); return !!P && P.id === 'k_hand'; }, 400000), 'o rei foi embora e a Mão do Rei preside');
    ok(await ate(() => !!(S.colLuta && S.colLuta.tipo === 'time' && S.colLuta.modo === 'batalha' && S.colLuta.fase === 'luta'), 540000), 'a batalha começou, de noite');
    await W(4000); await foto('noite'); 
    const dep = await E(() => { const E0 = S.colEv; return Object.values(S.npcs).filter(n => n.colAt && n.colAt.fase === 'sentado').length + ' sentados, ' + Object.keys(E0.foi || {}).length + ' já saíram, ' + E0.ids.length + ' passaram pelo Coliseu'; }); console.log('de noite:', dep);
    await E(() => { const h = S.npcs.k_hand; leva(h.x + 1.5, h.y + 2.5); for (const q of [G.me, S.players[G.myId]]) { q.fl = h.fl; q.fb = COLI.bi; } COLI.prev = null; }); await W(3500); await foto('mao');
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); process.exit(0); })();
