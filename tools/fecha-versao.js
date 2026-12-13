/* fecha uma versão: node fecha.js dados.json  ({old, ver, titulo, data, regras, roadmap, breveDe, brevePara}) */
const fs = require('fs'), D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), R = 'C:/Users/disss/eldmar-online/';
const ed = (f, fn) => { const a = fs.readFileSync(R + f, 'utf8'), b = fn(a); if (a === b) throw new Error('nada mudou em ' + f); fs.writeFileSync(R + f, b); };
ed('js/config.js', s => s.split(D.old).join(D.ver));
ed('index.html', s => s.split('?v=' + D.old).join('?v=' + D.ver));
ed('tools/wiki/regras-fonte.html', s => { const L = s.split('\n'), i = L.findIndex(l => l.includes(D.aposRegras)); if (i < 0) throw new Error('regras: âncora'); L.splice(i + 1, 0, '    <p>' + D.regras + '</p>'); return L.join('\n').split('Guia da versão ' + D.old).join('Guia da versão ' + D.ver); });
ed('roadmap.html', s => { const L = s.split('\n'), i = L.findIndex(l => l.includes("['" + D.old + "',")); if (i < 0) throw new Error('roadmap: âncora'); L.splice(i, 0, "      ['" + D.ver + "', '" + D.titulo + "', '" + D.data + "', '" + D.roadmap.replace(/'/g, "\'") + "'],"); let r = L.join('\n'); if (!r.includes(D.breveDe)) throw new Error('roadmap: em breve'); return r.replace(D.breveDe, D.brevePara); });
console.log('ok ' + D.ver);
