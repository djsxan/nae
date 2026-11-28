/* Confere se juntar arquivos (na ordem dada) muda o içamento de funções:
   1) mesma função declarada em dois arquivos do grupo;
   2) arquivo anterior que menciona, fora de funções declaradas, um nome declarado com function num arquivo posterior. */
const fs = require('fs');
const files = process.argv.slice(2);
const decl = files.map(f => new Set([...fs.readFileSync(require('path').resolve(__dirname, '../js') + '/' + f, 'utf8').matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map(m => m[1])));
let bad = 0;
for (let i = 0; i < files.length; i++) for (let j = i + 1; j < files.length; j++) for (const n of decl[i]) if (decl[j].has(n)) { bad++; console.log('DUPLICADA', n, files[i], files[j]); }
for (let i = 0; i < files.length; i++) { const src = fs.readFileSync(require('path').resolve(__dirname, '../js') + '/' + files[i], 'utf8');
  for (let j = i + 1; j < files.length; j++) for (const n of decl[j]) { const re = new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b'); if (re.test(src)) { bad++; const ln = src.split('\n').findIndex(l => re.test(l)) + 1; console.log('USA-ANTES', n, 'declarada em', files[j], 'citada em', files[i] + ':' + ln); } } }
const strict = files.filter(f => /^\s*['"]use strict['"]/.test(fs.readFileSync(require('path').resolve(__dirname, '../js') + '/' + f, 'utf8')));
if (strict.length) { bad++; console.log('USE STRICT em', strict.join(' ')); }
console.log(bad ? 'PROBLEMAS: ' + bad : 'ok: juntar ' + files.join(' + ') + ' não muda o içamento');
