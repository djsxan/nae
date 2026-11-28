/* Levantamento de clareza: pedidos do jogador que o servidor recusa EM SILÊNCIO (um "if (...) return" sem aviso).
   Procura, dentro das funções que tratam mensagens do jogador (assinatura (p, m) ou (p, n, m) e o switch do hostOnClient),
   os retornos antecipados cujo bloco não chama tell / Net.toOne / empSay / say / toast. Só lista; não muda nada.
   Uso: node --expose-internals tools/silencios.js > saida.txt */
const fs = require('fs'), path = require('path');
const acorn = require('internal/deps/acorn/acorn/dist/acorn'), walk = require('internal/deps/acorn/acorn-walk/dist/walk');
const ROOT = path.resolve(__dirname, '..'), order = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const AVISO = /\b(naeLonge|naeOcupado|stop|tell|toOne|toAll|empSay|say|showToast|err|info|npcSay|near|velSay|hSay|empMsg|sendStat|chat)\s*\(/;
const out = []; let total = 0;
for (const f of order) {
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'); let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', locations: true }); } catch (e) { continue; }
  const fnName = n => n.id ? n.id.name : null;
  walk.ancestor(ast, {
    IfStatement(node, anc) {
      const c = node.consequent, isRet = c.type === 'ReturnStatement' || (c.type === 'BlockStatement' && c.body.length === 1 && c.body[0].type === 'ReturnStatement');
      if (!isRet) return;
      const txt = src.slice(node.start, node.end); if (AVISO.test(txt)) return;
      /* a função que contém: precisa ter cara de tratador de mensagem do jogador */
      let fn = null; for (let i = anc.length - 2; i >= 0; i--) if (/Function/.test(anc[i].type)) { fn = anc[i]; break; } if (!fn) return;
      const ps = fn.params.map(q => q.name || '').join(','); if (!/^p,(m|n,m|T,n|msg)$/.test(ps) && !/^(id|pid),m$/.test(ps)) return;
      const test = src.slice(node.test.start, node.test.end).replace(/\s+/g, ' ');
      if (/^!p$|^!S\.|typeof |!m\b|^m\.a !==|^m\.t !==|m\.a !== '|isFinite|Array\.isArray/.test(test) && test.length < 30) return;   /* guardas técnicas (mensagem malformada), não são decisões de jogo */
      let nome = fnName(fn); if (!nome) for (let i = anc.length - 2; i >= 0; i--) { const a = anc[i]; if (a.type === 'VariableDeclarator' && a.id.name) { nome = a.id.name; break; } if (a.type === 'AssignmentExpression' && a.left.type === 'Identifier') { nome = a.left.name; break; } if (a.type === 'Property' && a.key) { nome = a.key.name || a.key.value; break; } }
      total++; out.push(f + ':' + node.loc.start.line + '  [' + (nome || '?') + ']  if (' + test.slice(0, 150) + ') return');
    } });
}
console.log('retornos silenciosos em tratadores de pedidos do jogador: ' + total);
console.log(out.join('\n'));
