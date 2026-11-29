/* Funções já migradas para o registro de ganchos (js/ganchos.js) não podem mais ser embrulhadas no estilo antigo
   (const velha = alvo; alvo = function …). Roda no tools/checar.sh. Ao migrar uma função, acrescente-a em MIGRADAS. */
const fs = require('fs'), path = require('path');
const MIGRADAS = ['velMenu', 'affTick', 'velTick', 'velMsg'];
const JS = path.resolve(__dirname, '../js');
let erros = 0;
for (const f of fs.readdirSync(JS).filter(x => x.endsWith('.js') && x !== 'ganchos.js')) {
  const L = fs.readFileSync(path.join(JS, f), 'utf8').split('\n');
  L.forEach((l, i) => { for (const a of MIGRADAS) { const re = new RegExp('(^|[^\\w$.])' + a + '\\s*=(?!=)'); if (re.test(l)) { erros++; console.log('EMBRULHO ANTIGO em função migrada: ' + a + ' em ' + f + ':' + (i + 1) + ' (use Nae.gancho)'); } } });
}
console.log('ganchos: ' + MIGRADAS.length + ' função(ões) migrada(s) (' + MIGRADAS.join(', ') + ') | embrulhos antigos: ' + erros);
process.exit(erros ? 1 : 0);
