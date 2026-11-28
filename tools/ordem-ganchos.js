/* Imprime a ordem final de cada função com ganchos (de fora para dentro; número maior roda primeiro).
   Carrega o jogo inteiro no ambiente determinístico. Uso: node tools/ordem-ganchos.js [alvo] */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
const O = JSON.parse(J.run('JSON.stringify(Nae.ordem(' + (process.argv[2] ? JSON.stringify(process.argv[2]) : '') + '))'));
const mostra = (alvo, L) => { console.log(alvo + ' (' + (L.length - 1) + ' ganchos, de fora para dentro):'); for (const [n, nome] of L) console.log('  ' + String(n).padStart(5) + '  ' + nome); };
if (Array.isArray(O)) mostra(process.argv[2], O); else for (const k of Object.keys(O)) mostra(k, O[k]);
