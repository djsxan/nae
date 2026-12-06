/* Sorteio fixo (mulberry32) para os testes do carregador antigo: com o Math de verdade, o resultado mudava de uma rodada
   para outra e o teste falhava às vezes (rbtest, pctest, vl4test, af3test). Uso: Math: require('./_sorteio')(semente). */
module.exports = function (semente) { let seed = semente || 12345; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const M = Object.create(null); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = rnd; return M; };
