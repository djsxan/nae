/* Ajudante dos testes: lê um arquivo do jogo pelo nome curto ('server', 'veludo4'…).
   Desde 29/11 veludo2…veludo11 estão juntos dentro de js/veludo.js, separados por marcas "### antes js/veludoN.js".
   Os testes continuam pedindo os pedaços que sempre pediram, na ordem deles: 'veludo' é só o começo do arquivo
   (o antigo veludo.js) e 'veludo4' é só o trecho que era o veludo4.js. Assim o ambiente de cada teste fica igual.
   'fim' (js/fim.js) roda o que ficou para depois da carga (Nae.depois). */
const fs = require('fs');
let partes = null;
module.exports = function arquivo(f) {
  if (/^veludo\d*$/.test(f)) {
    if (!partes) { partes = {}; const src = fs.readFileSync('js/veludo.js', 'utf8'), re = /\/\/ #{10,}\r?\n\/\/ ### antes js\/(veludo\d+)\.js[^\n]*\n\/\/ #{10,}\r?\n/g; let ult = 'veludo', ini = 0, m;
      while ((m = re.exec(src))) { partes[ult] = src.slice(ini, m.index); ult = m[1]; ini = m.index + m[0].length; } partes[ult] = src.slice(ini); }
    if (!(f in partes)) throw new Error('pedaço ' + f + ' não achado em js/veludo.js');
    return partes[f];
  }
  return fs.readFileSync('js/' + f + '.js', 'utf8');
};
