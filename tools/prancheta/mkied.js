/* Editor de interiores DENTRO da Prancheta (lista 31, item 4A, 11/12).
   Pega a página do editor (tools/editor/editor_int_tpl.html + gerar.js.html) e transforma num módulo isolado:
   - estilo, botões e ids dentro de um Shadow DOM (não briga com os ids/estilos da Prancheta);
   - o código roda dentro de iedBoot(root, host, D); D (plantas, miniaturas, mapa, nomes) vem de ied-data.json,
     baixado só quando o usuário abre um prédio (a Prancheta não fica mais pesada ao abrir);
   - atalhos de teclado do editor só valem com o editor aberto (window.IED_ON).
   Uso: require('./mkied')(OUT) devolve o trecho de HTML para pôr no fim da Prancheta e grava OUT/ied-data.json. */
const fs = require('fs'), path = require('path');
module.exports = function mkied(OUT) {
  const E = path.join(__dirname, '..', 'editor');
  const tpl = fs.readFileSync(path.join(E, 'editor_int_tpl.html'), 'utf8').replace(/\r\n/g, '\n');
  const gen = fs.readFileSync(path.join(E, 'gerar.js.html'), 'utf8').replace(/\r\n/g, '\n');
  /* nomes e categorias moram no mkint.js: carrega sem rodar a montagem */
  const mk = fs.readFileSync(path.join(E, 'mkint.js'), 'utf8').replace(/\r\n/g, '\n');
  const NAMES = Function('return ' + mk.match(/const NAMES = (\{.*?\});\n/s)[1])();
  const CATS = Function('return ' + mk.match(/const CATS = (\[.*?\]\]);\n/s)[1])();
  const data = { data: JSON.parse(fs.readFileSync(path.join(E, 'interiors.json'), 'utf8')), mini: JSON.parse(fs.readFileSync(path.join(E, 'minis.json'), 'utf8')),
    map: JSON.parse(fs.readFileSync(path.join(E, 'citymap3.json'), 'utf8')), names: NAMES, cats: CATS, mattex: JSON.parse(fs.readFileSync(path.join(E, 'mats_tex.json'), 'utf8')) };
  fs.writeFileSync(path.join(OUT, 'ied-data.json'), JSON.stringify(data));
  const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('mkied: não achei ' + a); return s.slice(i + a.length, j); };
  /* estilo: :root vira :host, body vira .iedw */
  let css = cut(tpl, '<style>', '</style>');
  css = css.replace(/@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme=light\]\)\{/, '@media (prefers-color-scheme:dark){:host{')
    .replace(/:root\[data-theme=dark\]\{/, ':host-context([data-theme=dark]){').replace(/:root\{/, ':host{').replace(/\nbody\{/, '\n.iedw{');
  if (/:root|\nbody\{/.test(css)) throw new Error('mkied: sobrou :root/body no estilo');
  css += '\n:host{position:fixed;inset:0;z-index:60;display:block}.iedw{position:absolute;inset:0;overflow:auto;padding-top:max(10px,env(safe-area-inset-top,0px))}.iedload{display:flex;align-items:center;justify-content:center;height:80vh;font-size:18px;color:var(--mut)}.wrap{grid-template-columns:minmax(0,1fr) 300px}.wrap>.side:first-child{display:none}@media (max-width:1000px){.wrap{grid-template-columns:1fr}}';   /* o mapa é a própria Prancheta */
  /* corpo: do <header> até o modal; botão de voltar à Prancheta no começo */
  let body = tpl.slice(tpl.indexOf('<header>'), tpl.indexOf('<script>'));
  body = body.replace('<header><h1>Editor de Interiores</h1>', '<header><button id="iedback" class="pri" title="Volta ao mapa (o que você mudou fica guardado até fechar a página; use 💾 Rascunho para guardar de vez)">← Prancheta</button><h1>Interior</h1>');
  if (!body.includes('iedback')) throw new Error('mkied: cabeçalho mudou');
  /* código */
  const fix = s => s.replace(/document\.getElementById\(/g, 'root.getElementById(').replace(/document\.querySelectorAll\(/g, 'root.querySelectorAll(')
    .replace(/document\.activeElement/g, '(root.activeElement || document.body)').replace(/getComputedStyle\(document\.documentElement\)/g, 'getComputedStyle(host)')
    .replace(/window\.addEventListener\(/g, 'IEDW.addEventListener(');
  let js = cut(tpl, '<script>', '</script>');
  const put = (k, v) => { if (!js.includes(k)) throw new Error('mkied: falta ' + k); js = js.split(k).join(v); };
  put('__DATA__', 'D.data'); put('__MINI__', 'D.mini'); put('__MAP__', 'D.map'); put('__NAMES__', 'D.names'); put('__CATS__', 'D.cats'); put('__MATTEX__', 'D.mattex');
  js = fix(js); const gjs = fix(cut(gen, '<script>', '</script>'));
  if (/document\.(getElementById|querySelector)/.test(js + gjs)) throw new Error('mkied: sobrou document.* no código');
  const boot = `
/* ===== Editor de interiores dentro da Prancheta (11/12) ===== */
window.IED_ON = false;
function iedBoot(root, host, D) {
  /* ouvintes: teclado na janela (só com o editor aberto); mouse e toque dentro do editor */
  const IEDW = { addEventListener(t, f, o) { (/^key/.test(t) ? window : root).addEventListener(t, e => { if (window.IED_ON) f(e); }, o); } };
${js}
${gjs}
  root.getElementById('iedback').onclick = () => iedFecha();
  return { openB, resize, fit, refresh, has: bi => !!BY[bi] };
}
let IED = null, IEDP = null;
async function iedAbre(bi, nome) {
  let host = document.getElementById('iedhost');
  if (!host) { host = document.createElement('div'); host.id = 'iedhost'; document.body.appendChild(host); const r = host.attachShadow({ mode: 'open' });
    r.innerHTML = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=EB+Garamond:wght@400;600&display=swap"><style>' + IED_CSS + '</style><div class="iedw"><div class="iedload">Abrindo a planta de ' + esc(nome || 'prédio') + '…</div></div>'; }
  host.hidden = false; window.IED_ON = true; document.body.style.overflow = 'hidden';
  const r = host.shadowRoot;
  try {
    if (!IED) { if (!IEDP) IEDP = fetch('ied-data.json').then(x => { if (!x.ok) throw new Error(x.status); return x.json(); });
      const D = await IEDP; r.querySelector('.iedw').innerHTML = IED_BODY; IED = iedBoot(r, host, D); }
    const ok = D_tem(bi); if (!ok) { iedAviso('Este prédio ainda não tem planta de interior no editor (lote, torre de escada ou prédio novo).'); return; }
    requestAnimationFrame(() => { IED.resize(); IED.openB(bi); });
  } catch (e) { r.querySelector('.iedw').innerHTML = '<div class="iedload">Não deu para abrir o editor: ' + esc(e.message) + '. <button onclick="this.getRootNode().host.hidden=true;window.IED_ON=false;document.body.style.overflow=\\'\\'">Voltar</button></div>'; }
  function D_tem(b) { return IED && IED.has ? IED.has(b) : true; }
}
function iedAviso(t) { const host = document.getElementById('iedhost'); iedFecha(); if (typeof status === 'function') status(t, 'err'); void host; }
function iedFecha() { const h = document.getElementById('iedhost'); if (h) h.hidden = true; window.IED_ON = false; document.body.style.overflow = ''; }
window.addEventListener('keydown', e => { if (window.IED_ON && e.key === 'Escape' && !/INPUT|TEXTAREA|SELECT/.test(((document.getElementById('iedhost') || {}).shadowRoot || {}).activeElement ? document.getElementById('iedhost').shadowRoot.activeElement.tagName : '')) { const m = document.getElementById('iedhost').shadowRoot.getElementById('modal'); if (m && !m.hidden) return; iedFecha(); } });
window.addEventListener('resize', () => { if (window.IED_ON && IED) { IED.resize(); IED.fit(); IED.refresh(); } });
`;
  return '<script>\nconst IED_CSS = ' + JSON.stringify(css) + ';\nconst IED_BODY = ' + JSON.stringify(body).replace(/<\//g, '<\\/') + ';\n' + boot.replace(/<\/script/g, '<\\/script') + '\n</script>\n';
};
