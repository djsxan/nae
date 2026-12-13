/* 13/12: confere, sem navegador, que todo prédio da Prancheta pode ser pego com o mouse, mesmo em cima de um subsolo.
   Uso: node tools/prancheta/mkpranch.js && node tools/prancheta/testa-clique.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), h = fs.readFileSync(path.join(__dirname, '..', '.saida', 'prancheta', 'index.html'), 'utf8');
for (const m of h.matchAll(/<script(?![^>]*src)([^>]*)>([\s\S]*?)<\/script>/g)) if (!/json/.test(m[1])) new vm.Script(m[2]);   /* sintaxe da página inteira */
const pega = re => { const m = h.match(re); if (!m) throw new Error('não achei ' + re); return m[0]; };
const cod = pega(/const MAP = \{.*\};\n/) + 'let S = { items: [] };\n' + pega(/const dentro = [\s\S]*?\nfunction distSeg[^\n]*\n/) + pega(/function moveItemFor\(b\)[^\n]*\n/) + 'let n9 = 0; const uid = () => "t" + n9++;\nthis.X = { MAP, S, bldAt, itemAt, moveItemFor, subDe };';
const c = {}; vm.runInNewContext(cod, c); const { MAP, S, bldAt, itemAt, moveItemFor } = c.X; let ruim = 0, ok = 0; const diz = (b, t) => { if (b) ok++; else { ruim++; console.log('FAIL ' + t); } };
const pontos = b => { const L = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) L.push([b.x + x + 0.5, b.y + y + 0.5]); return L; };
for (const b of MAP.b.filter(q => !q.u)) diz(pontos(b).every(p => { const q = bldAt(p[0], p[1]); return q && !q.u; }) && pontos(b).some(p => bldAt(p[0], p[1]) === b), 'clique em ' + b.n);
const H = MAP.b.filter(b => /Herdade/.test(b.n) && b.n !== 'Herdade dos Bois'); console.log('Herdade: ' + H.map(b => b.n + ' ' + b.x + ',' + b.y + ' ' + b.w + 'x' + b.h).join(' | '));
const por = H.find(b => b.u); diz(por, 'porão existe'); diz(H.length >= 7, 'sete partes da Herdade');
/* muda o porão primeiro (como no defeito antigo) e depois cada prédio de cima: todos continuam respondendo, no lugar velho e no novo */
moveItemFor(por).x += 0; for (const b of H.filter(q => !q.u)) { const p = pontos(b).find(p => bldAt(p[0], p[1]) === b); diz(p && !itemAt(p[0], p[1]), 'porão marcado não tampa ' + b.n); const mv = moveItemFor(b); mv.x += 60; mv.y += 40; diz(itemAt(mv.x + 1.5, mv.y + 1.5) === mv, b.n + ' mudado continua pegável'); }
diz(itemAt(por.x + 1.5, por.y + 1.5) && itemAt(por.x + 1.5, por.y + 1.5).bi === por.i, 'sem prédio em cima, o porão pode ser pego');
console.log(ok + ' ok, ' + ruim + ' FAIL'); process.exit(ruim ? 1 : 0);
