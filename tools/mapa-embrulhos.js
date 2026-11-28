/* Mapa de quem define/embrulha cada função global, na ordem de carga do index.html.
   Foco: símbolos tocados pelos arquivos veludo*.js e por quem mais os toca entre eles. */
const fs = require('fs'), path = require('path');
const ROOT = require('path').resolve(__dirname, '..');
const order = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const isVel = f => /^veludo\d*\.js$/.test(f) || f === 'veludo3d.js';
const ev = {}; /* sym -> [{i,f,kind}] */
const add = (s, i, f, k) => (ev[s] = ev[s] || []).push({ i, f, k });
order.forEach((f, i) => { let src; try { src = fs.readFileSync(ROOT + '/js/' + f, 'utf8'); } catch (e) { return; }
  const defs = new Set();
  for (const m of src.matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) { defs.add(m[1]); add(m[1], i, f, 'def'); }
  for (const m of src.matchAll(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm)) { defs.add(m[1]); add(m[1], i, f, 'defv'); }
  for (const m of src.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) add(m[1], i, f, 'win');
  for (const m of src.matchAll(/(?:^|[;{}\s])([A-Za-z_$][\w$]*)\s*=\s*(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g)) { if (defs.has(m[1])) continue; add(m[1], i, f, 'wrap'); }
});
/* símbolos tocados por veludo */
const out = [];
let problems = 0;
for (const s in ev) { const E = ev[s]; const vel = E.filter(e => isVel(e.f)); if (!vel.length) continue;
  const others = E.filter(e => !isVel(e.f));
  const first = Math.min(...vel.map(e => e.i)), last = Math.max(...vel.map(e => e.i));
  const between = others.filter(e => e.i > first && e.i < last);
  const tag = between.length ? 'INTERCALADO' : (others.length ? 'fora' : 'so-veludo');
  if (between.length) problems++;
  out.push({ s, tag, seq: E.map(e => e.i + ':' + e.f.replace('.js', '') + ':' + e.k).join('  ') });
}
out.sort((a, b) => (a.tag === 'INTERCALADO' ? 0 : 1) - (b.tag === 'INTERCALADO' ? 0 : 1) || a.s.localeCompare(b.s));
console.log('arquivos veludo na ordem:', order.map((f, i) => isVel(f) ? i + ':' + f : null).filter(Boolean).join(' '));
console.log('símbolos tocados pelo veludo:', out.length, ' intercalados com outros arquivos:', problems);
for (const o of out) if (o.tag !== 'so-veludo') console.log(o.tag.padEnd(11), o.s.padEnd(22), o.seq);
