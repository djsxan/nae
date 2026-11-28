# Ferramentas de desenvolvimento de Nae

Esta pasta não é publicada no site (veja `_config.yml`).

- `checar.sh` — sintaxe de todos os arquivos + funções globais duplicadas. Roda sozinho antes de cada commit
  pelo gancho `hooks/pre-commit` (ative uma vez com `git config core.hooksPath tools/hooks`).
- `dupfn.js` — detector de funções globais declaradas mais de uma vez (`node --expose-internals tools/dupfn.js`).
  Substituições de propósito entre arquivos ficam na lista `ACEITAS`, com o motivo.
