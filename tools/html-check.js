/* Sintaxe dos scripts dentro das páginas (30/12: uma aspa solta derrubou o roadmap por dezenas de versões sem ninguém ver). Roda no checar.sh. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'); let ruim = 0;
for (const f of fs.readdirSync(R).filter(f => f.endsWith('.html'))) for (const m of fs.readFileSync(path.join(R, f), 'utf8').matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) { if (/type=["'](module|importmap|application)/.test(m[1])) continue; try { new Function(m[2]); } catch (e) { console.log('SINTAXE: ' + f + ': ' + e.message); ruim++; } }
process.exit(ruim ? 1 : 0);
