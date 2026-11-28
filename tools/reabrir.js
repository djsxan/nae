/* Teste de ponta a ponta do "Atualizar e reabrir o reino":
   anfitrião cria um reino com código de teste, convidado entra, o mundo ganha uma marca; o anfitrião aperta o botão;
   os dois recarregam e voltam sozinhos; confere se o reino voltou com o mesmo código, a mesma marca e o convidado dentro. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html';
const CODE = 'TRE' + Date.now().toString(36).toUpperCase().slice(-5);
async function open(port, name) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
  const rec = t => { if (/Tracking|GPU stall|WebGL|PeerJS/.test(t)) return; const k = t.slice(0, 140); errs[k] = (errs[k] || 0) + 1; };
  p.on('pageerror', e => rec('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') rec(m.type() + ' ' + m.text()); });
  await p.goto(URL0, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  return { ed, b, p, errs, name };
}
const inWorld = X => X.p.evaluate(() => !!(typeof G !== 'undefined' && G.started && G.me)).catch(() => false);
const waitWorld = async (X, s) => { for (let k = 0; k < s; k++) { if (await inWorld(X)) return true; await W(1000); } return false; };
(async () => {
  const A = await open(9801, 'Anfitriao'), B = await open(9802, 'Convidado');
  await A.p.evaluate(c => { document.getElementById('name').value = 'Anfitriao'; bodyPick(0); devGate(() => realmCreate({ name: 'Reino de Teste', code: c })); }, CODE);
  console.log('anfitriao no mundo:', await waitWorld(A, 120), 'codigo', await A.p.evaluate(() => RLM.code));
  await B.p.evaluate(c => { document.getElementById('name').value = 'Convidado'; bodyPick(0); devGate(() => realmJoin(c)); }, CODE);
  console.log('convidado no mundo:', await waitWorld(B, 120));
  await W(5000);
  const mark = 'm' + Date.now();
  await A.p.evaluate(m => { S.estate.testeReabrir = m; }, mark);
  const posB = await B.p.evaluate(() => [G.me.x, G.me.y].map(v => +v.toFixed(1)));
  console.log('antes: jogadores no anfitriao', await A.p.evaluate(() => Object.keys(S.players).length), '| convidado em', posB.join(','));
  const ban = await A.p.evaluate(() => { reopenBanner('v9.9.9'); const d = document.getElementById('reopen'); return d ? d.textContent : null; });
  console.log('faixa:', ban);
  for (const X of [A, B]) await X.p.evaluate(() => { window.__antesDaRecarga = 1; }); await A.p.evaluate(() => document.querySelector('#reopen button').click());
  await W(8000);
  const tA = Date.now(); const okA = await waitWorld(A, 150); console.log('anfitriao voltou sozinho:', okA, 'em', ((Date.now() - tA) / 1000 + 8).toFixed(0), 's');
  const okB = await waitWorld(B, 150); console.log('convidado voltou sozinho:', okB);
  await W(6000);
  const rA = await A.p.evaluate(() => ({ recarregou: !window.__antesDaRecarga, host: Net.isHost, code: RLM.code, players: Object.keys(S.players).length, mark: S.estate && S.estate.testeReabrir, wname: S.wname })).catch(e => ({ err: e.message }));
  const rB = await B.p.evaluate(() => ({ recarregou: !window.__antesDaRecarga, host: Net.isHost, code: RLM.code, pos: G.me ? [G.me.x, G.me.y].map(v => +v.toFixed(1)) : null })).catch(e => ({ err: e.message }));
  console.log('depois anfitriao:', JSON.stringify(rA), '| marca igual:', rA.mark === mark);
  console.log('depois convidado:', JSON.stringify(rB), '| posicao antes', posB.join(','));
  console.log('erros anfitriao:', JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs));
  console.log('erros convidado:', JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs));
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
