/* Ajudante dos testes: lê um arquivo do jogo pelo nome curto ('server', 'veludo4', 'afeto3'…).
   Desde 29/11 veludo2…veludo11 estão juntos dentro de js/veludo.js e afeto2…afeto5 dentro de js/afeto.js, separados por
   marcas "### antes js/veludoN.js" / "### antes js/afetoN.js". Os testes continuam pedindo os pedaços que sempre pediram,
   na ordem deles: 'veludo' é só o começo do arquivo (o antigo veludo.js) e 'veludo4' é só o trecho que era o veludo4.js.
   Assim o ambiente de cada teste fica igual. 'fim' (js/fim.js) roda o que ficou para depois da carga (Nae.depois). */
const fs = require('fs');
const partes = {};
const pedacos = base => { if (partes[base]) return partes[base];
  const P = partes[base] = {}, src = fs.readFileSync('js/' + base + '.js', 'utf8'), re = new RegExp('\\/\\/ #{10,}\\r?\\n\\/\\/ ### antes js\\/(' + base + '\\d+)\\.js[^\\n]*\\n\\/\\/ #{10,}\\r?\\n', 'g'); let ult = base, ini = 0, m;
  while ((m = re.exec(src))) { P[ult] = src.slice(ini, m.index); ult = m[1]; ini = m.index + m[0].length; } P[ult] = src.slice(ini); return P; };
module.exports = function arquivo(f) {
  const mm = /^(veludo|afeto)\d*$/.exec(f);
  if (mm) { const P = pedacos(mm[1]); if (!(f in P)) throw new Error('pedaço ' + f + ' não achado em js/' + mm[1] + '.js'); return P[f]; }
  return fs.readFileSync('js/' + f + '.js', 'utf8');
};
