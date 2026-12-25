/* Nae: cliente para Windows.
   Abre o jogo que está no site (por isso se atualiza sozinho: versão nova no site, versão nova aqui), pedindo ao Windows e
   ao Chromium a placa de vídeo forte. Em notebooks com duas placas, o navegador comum costuma abrir o jogo na placa fraca.
   Teclas: F11 tela cheia · F5 recarregar · Ctrl+Shift+R recarregar sem cache · Alt+F4 sair.
   Os personagens e mundos ficam guardados na pasta deste aplicativo: são separados dos do navegador. */
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path'), fs = require('fs'), cp = require('child_process');
const SITE = 'https://djsxan.github.io/nae/', ORIGEM = 'https://djsxan.github.io';

app.commandLine.appendSwitch('force_high_performance_gpu');   /* a placa dedicada, não a integrada */
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');   /* quem hospeda o reino não pode parar quando a janela perde o foco */
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

/* o Windows também guarda, por programa, qual placa usar (Configurações > Sistema > Tela > Elementos gráficos): 2 = alto desempenho */
function preferePlacaForte() { if (process.platform !== 'win32') return; try { cp.execFile('reg', ['add', 'HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences', '/v', process.execPath, '/t', 'REG_SZ', '/d', 'GpuPreference=2;', '/f'], { windowsHide: true }, () => { }); } catch (e) { } }

let janela = null;
function cria() {
  janela = new BrowserWindow({ width: 1600, height: 900, minWidth: 960, minHeight: 600, show: false, backgroundColor: '#120b07', title: 'Nae', icon: path.join(__dirname, 'icone.png'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false } });
  Menu.setApplicationMenu(null);
  janela.once('ready-to-show', () => { janela.maximize(); janela.show(); });
  const abre = () => janela.loadURL(SITE).catch(() => { });
  janela.webContents.on('did-fail-load', (e, cod, desc, url, principal) => { if (principal && cod !== -3) janela.loadFile(path.join(__dirname, 'semrede.html')); });   /* -3 = navegação interrompida por outra */
  janela.webContents.on('page-title-updated', e => e.preventDefault());
  /* só o jogo abre aqui dentro; qualquer outro endereço vai para o navegador do sistema */
  janela.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(SITE)) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, backgroundColor: '#120b07', icon: path.join(__dirname, 'icone.png') } }; if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  janela.webContents.on('will-navigate', (e, url) => { if (url.startsWith(ORIGEM + '/nae/') || url.startsWith('file:')) return; e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); });
  janela.webContents.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { janela.setFullScreen(!janela.isFullScreen()); e.preventDefault(); }
    else if (k.key === 'F5' && !k.control) { abre(); e.preventDefault(); }
    else if ((k.key === 'r' || k.key === 'R') && k.control && k.shift) { session.defaultSession.clearCache().then(abre); e.preventDefault(); } });
  janela.on('closed', () => { janela = null; });
  abre();
}
/* diagnóstico: NAE_GPU=arquivo grava qual placa o Chromium está usando e sai (usado no teste do cliente) */
async function diagnostico(arq) { try { const info = await app.getGPUInfo('complete'), st = app.getGPUFeatureStatus(); let jogo = null; try { jogo = await janela.webContents.executeJavaScript("({ versao: typeof VERSION !== 'undefined' ? VERSION : null, endereco: location.href, tela: !!document.querySelector('canvas'), guardado: (() => { try { localStorage.setItem('nae_cliente_teste', '1'); return localStorage.getItem('nae_cliente_teste') === '1'; } catch (e) { return false; } })() })"); const img = await janela.webContents.capturePage(); fs.writeFileSync(arq.replace(/\.json$/, '') + '.png', img.toPNG()); } catch (e) { jogo = 'erro: ' + e.message; } fs.writeFileSync(arq, JSON.stringify({ jogo, versao: app.getVersion(), electron: process.versions.electron, chrome: process.versions.chrome, ativa: (info.gpuDevice || []).filter(d => d.active).map(d => ({ fabricante: d.vendorId, dispositivo: d.deviceId, driver: d.driverVersion })), placas: (info.gpuDevice || []).length, gl: info.auxAttributes && info.auxAttributes.glRenderer, recursos: st }, null, 1)); } catch (e) { fs.writeFileSync(arq, 'erro: ' + e.message); } }

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });
  app.whenReady().then(() => { preferePlacaForte(); cria(); if (process.env.NAE_GPU) setTimeout(() => diagnostico(process.env.NAE_GPU).then(() => { if (process.env.NAE_SAI) app.quit(); }), +process.env.NAE_ESPERA || 15000); });
  app.on('window-all-closed', () => app.quit());
}
