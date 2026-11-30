/* ============================================================
   REGISTRO DE GANCHOS — Nae.gancho(alvo, nome, fn, ordem)
   Substitui os "embrulhos" (const velha = f; f = function () { … velha(…) … }) por uma lista com ordem explícita.

   REGRA DA ORDEM: NÚMERO MAIOR RODA POR FORA, ou seja, PRIMEIRO.
   - A função original (a "base") tem ordem 0 e roda por último, no centro.
   - Cada entrada recebe (next, ...args). Chamar next(...args) segue para dentro (números menores, até a base);
     não chamar next substitui o que está dentro. O valor de next(...) é o retorno de dentro.
   - Isso reproduz a regra antiga dos embrulhos: o arquivo carregado depois ficava por fora. Os números iniciais vêm
     da ordem de carga (posição no index.html × 100; +10, +20 quando o mesmo arquivo tinha mais de um embrulho).
   - Números com espaço (100 em 100) para caber entradas novas entre as antigas. Nome e número são únicos por alvo.
   - Nomes no formato sistema.assunto (veludo.quartos, segredos.ysolde-info): sobrevivem à junção de arquivos.
   - Uma função migra inteira de uma vez; depois de migrada, tools/checar.sh recusa embrulho antigo para ela.

   Ver a ordem final: Nae.ordem('velMenu') ou Nae.ordem() no console; node tools/ordem-ganchos.js.
   ============================================================ */
const Nae = globalThis.Nae || (globalThis.Nae = {});
Nae.G = Nae.G || {};
Nae.gancho = function (alvo, nome, fn, ordem) {
  let r = Nae.G[alvo];
  if (!r) {
    const base = globalThis[alvo];
    if (typeof base !== 'function') { console.error('gancho sem a função base: ' + alvo + ' (' + nome + ')'); return; }
    r = Nae.G[alvo] = { base, lista: [], comp: null };
    globalThis[alvo] = function () { return (r.comp || naeCompor(r)).apply(this, arguments); };
  }
  if (typeof fn !== 'function' || typeof ordem !== 'number') { console.error('gancho inválido: ' + alvo + ' ' + nome); return; }
  const rep = r.lista.find(e => e.nome === nome || e.ordem === ordem);
  if (rep) console.error('gancho repetido em ' + alvo + ': ' + nome + ' (' + ordem + ') x ' + rep.nome + ' (' + rep.ordem + ')');
  r.lista.push({ nome, fn, ordem }); r.comp = null;
};
/* do menor para o maior: o último aplicado fica por fora */
function naeCompor(r) {
  let f = r.base;
  for (const e of r.lista.slice().sort((a, b) => a.ordem - b.ordem)) {
    const dentro = f;
    f = function (...a) { const self = this; return e.fn.call(self, function (...b) { return dentro.apply(self, b); }, ...a); };
  }
  return (r.comp = f);
}
/* ordem final, de fora para dentro: [[ordem, nome], …, [0, 'base']] */
Nae.ordem = function (alvo) {
  if (!alvo) { const o = {}; for (const k of Object.keys(Nae.G).sort()) o[k] = Nae.ordem(k); return o; }
  const r = Nae.G[alvo]; if (!r) return [];
  return r.lista.slice().sort((a, b) => b.ordem - a.ordem).map(e => [e.ordem, e.nome]).concat([[0, 'base']]);
};

/* FIM DA CARGA — Nae.depois(fn): guarda fn para rodar depois que todos os arquivos carregaram (js/fim.js chama
   Nae.fimDaCarga()). Serve para o código de carga que depende de arquivos carregados depois do seu (desde que os
   arquivos do veludo viraram um só, por exemplo: a luz do salão depende de js/luz.js). A ordem dos ganchos não muda:
   ela vem só dos números. */
Nae.fila = Nae.fila || [];
Nae.depois = function (fn) { if (Nae.carregado) { try { fn(); } catch (e) { console.error('Nae.depois', e); } } else Nae.fila.push(fn); };
Nae.fimDaCarga = function () { Nae.carregado = true; const L = Nae.fila.splice(0); for (const fn of L) try { fn(); } catch (e) { console.error('Nae.depois', e); } };
