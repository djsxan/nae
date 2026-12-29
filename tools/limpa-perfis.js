/* apaga as pastas de perfil do navegador (pt-*) que os testes deixam na pasta temporária (cada uma tem ~150–500 MB; em 15/12 encheram o disco) */
const fs = require('fs'), path = require('path'), T = process.env.TEMP || process.env.TMP; if (!T) process.exit(0);
const lim = Date.now() - 20 * 60 * 1000; let n = 0;
for (const d of fs.readdirSync(T)) { if (!/^(pt-|wiki-prof)/.test(d)) continue; const p = path.join(T, d); try { const s = fs.statSync(p); if (s.isDirectory() && s.mtimeMs < lim) { fs.rmSync(p, { recursive: true, force: true }); n++; } } catch (e) { } }
if (n) console.log('perfis de navegador apagados: ' + n);
