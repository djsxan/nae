/* Organizar a mochila: mover itens de casa, dividir montes, arrastar. Uso: node tools/testa-org.js */
const R = require('path').resolve(__dirname, '..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => { let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9988', '--user-data-dir=' + process.env.TEMP + '/pt-org' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000); let b;
  try { b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9988', defaultViewport: null, protocolTimeout: 900000 }); const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 200)] = 1; }); p.on('console', m => { if (m.type() === 'error' && !/PeerJS|Tracking/.test(m.text())) errs[m.text().slice(0, 200)] = 1; }); const E = (f, ...a) => p.evaluate(f, ...a);
    await p.goto('file:///' + R + '/index.html?mundo=ORG' + Date.now().toString(36), { waitUntil: 'domcontentloaded' }); await W(6000); await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 1500; k++) { if (await E(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(200); } await W(4000);
    await E(() => { const me = S.players[G.myId]; if (tvOn(me)) tvFim(me, 1); const t = document.getElementById('trilha'); if (t) t.style.display = 'none'; G.devTime = 'day'; });
    await E(() => { const me = S.players[G.myId]; if (tvOn(me)) tvFim(me, 1); const t = document.getElementById('trilha'); if (t) t.style.display = 'none'; Object.assign(me.inv, { rope: 6, apple: 4, log: 3 }); sendStat(me); }); await W(1500);
    await p.keyboard.press('i'); await W(2000);
    const grade = () => E(() => [...document.querySelectorAll('#inv-grid .inv-slot')].map(s => { const n = s.querySelector('.n'); return s.classList.contains('full') ? (IORG.lay[+s.dataset.io] || {}).k + ':' + (n ? n.textContent : '') : '-'; }));
    let g0 = await grade(); console.log('antes', g0.slice(0, 10).join(' '));
    const iRope = g0.findIndex(x => /^rope:/.test(x)), vaz = g0.indexOf('-'); ok(iRope >= 0 && vaz > iRope, 'corda na grade e casas vazias');
    /* arrastar de verdade: corda para a última casa */
    const ult = g0.length - 1; await E(([a, b]) => { const c = document.querySelectorAll('#inv-grid .inv-slot'), dt = new DataTransfer(), ev = (x, T) => T.dispatchEvent(new DragEvent(x, { bubbles: true, cancelable: true, dataTransfer: dt })); ev('dragstart', c[a]); ev('dragover', c[b]); ev('drop', c[b]); ev('dragend', c[a]); }, [iRope, ult]); await W(800);
    let g1 = await grade(); ok(/^rope:6$/.test(g1[ult]) && g1[iRope] !== 'rope:6', 'arrastar leva a corda para a última casa');
    /* dividir pelo menu */
    await E(() => iorgDivide('rope')); await W(600); let g2 = await grade(); const cordas = g2.filter(x => /^rope:/.test(x)); ok(cordas.length === 2 && cordas.map(x => +x.split(':')[1]).sort().join() === '3,3', 'dividir: dois montes de 3 cordas (' + cordas.join(' ') + ')');
    /* juntar de novo: arrasta um monte sobre o outro */
    const a = g2.findIndex(x => /^rope:/.test(x)), b2 = g2.lastIndexOf(g2.filter(x => /^rope:/.test(x)).pop()); await E(([a, b]) => iorgMove(a, b, false, { rope: 6 }), [a, b2]); await W(600); let g3 = await grade(); ok(g3.filter(x => /^rope:/.test(x)).join() === 'rope:6', 'soltar um monte no outro junta (' + g3.filter(x => /^rope:/.test(x)).join() + ')');
    /* chega item novo e some item: a arrumação aguenta */
    await E(() => iorgDivide('apple')); await W(500); await E(() => { const me = S.players[G.myId]; me.inv.apple = 1; me.inv.gem = 2; delete me.inv.log; sendStat(me); }); await W(1500); try { await E(() => updateInv()); } catch (e) { } await W(500); let g4 = await grade(); const soma = k => g4.filter(x => x.startsWith(k + ':')).reduce((s, x) => s + +x.split(':')[1], 0);
    ok(!g4.some(x => /:0$/.test(x)) && soma('apple') === 1 && soma('gem') === 2 && soma('log') === 0 && soma('rope') === 6, 'itens que chegam e saem: as contas batem (' + g4.filter(x => x !== '-').join(' ') + ')');
    /* fecha e abre: a arrumação continua */
    await p.keyboard.press('Escape'); await W(700); await p.keyboard.press('i'); await W(1500); let g5 = await grade(); ok(g5.indexOf('rope:6') === g4.indexOf('rope:6'), 'fecha e abre: a corda continua na mesma casa');
    await p.screenshot({ path: O + 'org-inv.png' });
    const casa = await E(() => [...document.querySelectorAll('#inv-grid .inv-slot.full')].map(s => { const L = IORG.lay[+s.dataset.io], n = s.querySelector('.n'), img = s.innerHTML; return [L && L.k, n && n.textContent, L && (L.k === 'hp' || L.k === 'mp' || L.k === 'water' ? true : img.includes(L.k) || !!(LOOT[L.k] && img.includes(LOOT[L.k].icon)))]; }));
    const me2 = await E(() => ({ hp: G.me.pots.hp, mp: G.me.pots.mp })); ok((casa.find(c => c[0] === 'mp') || [0, me2.mp])[1] == me2.mp && casa.find(c => c[0] === 'water')[1] === '∞', 'os números batem com o item (poção ' + me2.hp + ', cantil ∞)');
    ok(!Object.keys(errs).length, 'erros: ' + JSON.stringify(Object.keys(errs)));
  } catch (e) { ok(false, e.stack); } finally { if (b) await b.close().catch(() => { }); ed.kill(); } console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); process.exit(0); })();
