/* Funções globais declaradas mais de uma vez (o defeito do l15Night).
   Uso: node --expose-internals tools/dupfn.js   (sai com código 1 se achar duplicata no mesmo arquivo
   ou entre arquivos fora da lista de sobreposições aceitas)
   - No mesmo arquivo: a última declaração vence para o arquivo inteiro, até para o código que vem antes dela. Sempre erro.
   - Entre arquivos: a do arquivo carregado depois substitui a anterior assim que ele carrega. Às vezes é de propósito;
     as aceitas ficam em ACEITAS abaixo, com o motivo. */
const fs = require('fs'), path = require('path');
let acorn; try { acorn = require('internal/deps/acorn/acorn/dist/acorn'); } catch (e) { console.error('rode com: node --expose-internals ' + path.basename(__filename)); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const ACEITAS = {
  /* 'nomeDaFuncao': 'motivo de a segunda declaração substituir a primeira de propósito', */
  drawOnFire: 'magic.js troca o fogo pintado do dragon.js pelo fogo novo (paintFlameUp), mesma assinatura',
  liveFlame: 'magic.js troca a chama do paint.js pelo fogo novo (paintFlameUp), mesma assinatura',
};
const order = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const all = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const files = order.concat(all.filter(f => !order.includes(f)).sort());
const decl = {}; /* nome -> [{f, line, bloco}] */
const walk = (node, f, inBlock) => { for (const st of node.body || []) {
  if (st.type === 'FunctionDeclaration' && st.id) (decl[st.id.name] = decl[st.id.name] || []).push({ f, line: st.loc.start.line, bloco: inBlock });
  else if (st.type === 'BlockStatement') walk(st, f, true);
  else if (st.type === 'IfStatement') { for (const b of [st.consequent, st.alternate]) if (b && b.type === 'BlockStatement') walk(b, f, true); else if (b && b.type === 'FunctionDeclaration' && b.id) (decl[b.id.name] = decl[b.id.name] || []).push({ f, line: b.loc.start.line, bloco: true }); }
  else if ((st.type === 'TryStatement')) { walk(st.block, f, true); if (st.handler) walk(st.handler.body, f, true); if (st.finalizer) walk(st.finalizer, f, true); } } };
let parseErr = 0;
for (const f of files) { const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowHashBang: true }); } catch (e) { parseErr++; console.log('NAO LEU ' + f + ': ' + e.message); continue; }
  walk(ast, f, false); }
let mesmo = 0, entre = 0, aceitas = 0; const out = [];
for (const n of Object.keys(decl).sort()) { const D = decl[n]; if (D.length < 2) continue;
  const byFile = {}; for (const d of D) (byFile[d.f] = byFile[d.f] || []).push(d.line);
  const where = D.map(d => d.f + ':' + d.line + (d.bloco ? '(bloco)' : '')).join('  ');
  if (Object.values(byFile).some(l => l.length > 1)) { mesmo++; out.push('ERRO mesmo arquivo   ' + n + '  ' + where); }
  else if (ACEITAS[n]) { aceitas++; }
  else { entre++; out.push('ERRO entre arquivos  ' + n + '  ' + where); } }
for (const l of out) console.log(l);
console.log(files.length + ' arquivos | duplicadas no mesmo arquivo: ' + mesmo + ' | entre arquivos: ' + entre + ' (aceitas: ' + aceitas + ')' + (parseErr ? ' | não lidos: ' + parseErr : ''));
process.exit(mesmo || entre || parseErr ? 1 : 0);
