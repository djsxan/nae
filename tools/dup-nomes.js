/* nomes globais repetidos entre arquivos de js/ (função repetida troca a outra em silêncio): node tools/dup-nomes.js */
const fs = require('fs'), D = __dirname + '/../js/', M = {}; for (const f of fs.readdirSync(D).filter(f => f.endsWith('.js'))) for (const l of fs.readFileSync(D + f, 'utf8').split('\n')) for (const m of l.matchAll(/^(?:async )?(?:function\*? |const |let |var |class )([\w$]+)/g)) (M[m[1]] = M[m[1]] || new Set()).add(f);
for (const k in M) if (M[k].size > 1) console.log(k + ': ' + [...M[k]].join(', '));
