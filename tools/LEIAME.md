# Ferramentas de desenvolvimento de Nae

Esta pasta não é publicada no site (veja `_config.yml`).

- `checar.sh` — sintaxe de todos os arquivos + funções globais duplicadas. Roda sozinho antes de cada commit
  pelo gancho `hooks/pre-commit` (ative uma vez com `git config core.hooksPath tools/hooks`).
- `dupfn.js` — detector de funções globais declaradas mais de uma vez (`node --expose-internals tools/dupfn.js`).
  Substituições de propósito entre arquivos ficam na lista `ACEITAS`, com o motivo.
- `rodar-testes.sh` — roda todos os testes de servidor de `testes/` (só testes ficam lá) e resume ok / FAIL / RUIM.
  Saídas em `.saida/` (fora do git). `testes/interiors.json` é dado do `intest.js`.
- `retrato.js` — retrato determinístico: carrega todos os arquivos do `index.html` na ordem real, num contexto `vm`
  com tempo, sorteio e temporizadores fixos; imprime a impressão digital do mapa (`MAPA ...`) e o estado da Casa de
  Veludo em várias horas e ações. Antes e depois de uma mudança que não deveria mudar nada, o `diff` tem de ser vazio.
  `SWAP=a.js,b.js` troca dois arquivos de ordem (para medir se a ordem importa).
- `mapa-embrulhos.js` — quem define e quem embrulha cada função global tocada pelo veludo, na ordem de carga.
- `juntar-check.js a.js b.js ...` — confere se concatenar arquivos vizinhos muda o içamento de funções.
- `console.js` — abre o jogo no Edge sem janela (com a placa de vídeo), entra no mundo e conta erros e avisos do
  console. `EV="expressão"` imprime uma expressão no fim; `WAIT=ms` espera mais; `PO=n` muda a porta.
- `reabrir.js` — teste de ponta a ponta do botão "Atualizar e reabrir o reino" (dois navegadores).
- `dois-clientes.js` — anfitrião + convidado num reino de teste, os dois na Casa de Veludo à noite (`VEL=1`: o convidado pede menu, vinho e companhia pela rede): confere se o
  convidado vê os mesmos NPCs e se há erros nos dois consoles.

Os roteiros de navegador precisam do `puppeteer-core` (`npm install` nesta pasta) e do Edge (`EDGE=caminho` troca).
- `turn-worker/` — Worker da Cloudflare que entrega credenciais TURN temporárias (veja `turn-worker/LEIAME.md`); `turn-worker/teste.mjs` testa o Worker e `turn-teste.js` testa o carregamento no jogo.
- `turn-checar.js` — confere se os servidores TURN da lista do `js/net.js` entregam retransmissão (UDP e TCP). `RELAY=1 node dois-clientes.js` testa o jogo conectando só pelo TURN.
- `carregar-jogo.js` — carrega o jogo inteiro num contexto `vm` determinístico (usado pelos dois retratos).
- `retrato-menus.js` — retrato dos menus do Veludo e do Clube (`velMenu`): 12 situações × 10 funcionários, todas as mensagens enviadas. Base para migrar os embrulhos do `velMenu`.
- `turn-latencia.js` — latência de ida e volta direta x forçada pelo TURN.
- `ordem-ganchos.js` — imprime a ordem final de cada função com ganchos (`js/ganchos.js`), de fora para dentro.
- `ganchos-check.js` — no `checar.sh`: funções migradas (lista `MIGRADAS`) não aceitam mais embrulho no estilo antigo.
- `retrato-afeto.js` — retrato dos gestos de afeto entre dois jogadores (em pé, sentados, deitados), com NPC, recusa e mãos dadas andando. Base para mexer no `affTick`.
- `afeto-dois.js` — afeto entre dois navegadores de verdade, pela rede (abraço, beijo no rosto e ficar abraçados), com foto de cada lado.
- `diag-dois.js` — anfitrião e convidado reais ficam 1 min no reino; imprime o "Copiar diagnóstico" de cada um e clica no botão do menu.
- `fotos-interiores.js` — fotos de todos os andares dos prédios replanejados (meio-dia, placa de vídeo, câmera afastada até caber o andar) e folhas de contato com 4 por folha em `.saida/fotos/`. `SO="5,20"` só esses prédios.
- `foto-lugar.js` — foto de lugares do mapa (`PONTOS="x,y;x,y"` ou `ONDE="expressão"`), com `HORA` e `ZOOM`.
- `medir-desempenho.js` — mundo novo, envelhecido (relógio a 60x por `DIAS` dias) e com `CONV` convidados na praça: tique do servidor, FPS do anfitrião, tarefas longas, banda por cliente, tamanho do salvamento, memória.
- `retrato-economia.js` — simula `DIAS` dias do servidor inteiro na máquina virtual: negócios NPC por tipo (receita, custo, lucro, fechamentos), carteira dos moradores e tempo de processador por tique.
- `retrato-luta.js` — cada vocação (níveis 1, 10, 25) contra goblin (legado: não nasce mais), esqueleto, salteador e orc: duração, resultado, vida perdida, fôlego.
- `silencios.js` — lista os pedidos do jogador que o servidor recusa sem avisar (`node --expose-internals`).
- `retrato-briga.js` — briga de punho entre dois jogadores fora da cidade (os dois socando sem parar, e um que respira): quem cai, em quanto tempo, socos, vezes sem fôlego. `LVL`, `TENT`, `FST` (custo do soco, como `FIST.st`).
- `guia/` — tudo o que faz o Guia do Viajante (`guia.html`), sem nada no Temp:
  - `guia/fotos-guia.js` (+ `guia/fotos-cenas.js`) tira as fotos do jogo para `img/guia/*.jpg` e grava as posições das marcações numeradas em `guia/marcas.json`. `VER=1` grava PNG em `.saida/guia/` para conferir; `SO=tela,luta` só essas.
  - `guia/mapa-guia.js` lê a cidade do jogo e grava `guia/citymap.json` (o mapa do capítulo 6). Rodar depois de mexer na cidade.
  - `guia/mkguia.js` gera o `guia.html`: `VER=1.xx.0 node tools/guia/mkguia.js`. Os lugares do mapa são achados pelo nome.
  - `guia/ver-guia.js` fotografa cada figura do guia gerado (`.saida/guia/ver-*.png`) e conta imagens quebradas e erros.
- `retrato-mensagens.js` — retrato das mensagens do `velMsg` (Veludo e Clube): ~40 ações da base e dos embrulhos, como cliente, como dono e de manhã; todas as mensagens enviadas, o ouro e um resumo do estado. Base para migrar o `velMsg` (e confere o `velTick`, que roda a cada passo).
- `embrulhos.js` — lista as funções globais reatribuídas (embrulho antigo) e os ganchos, por arquivo e linha (`node --expose-internals tools/embrulhos.js "^(veludo|afeto)"`). `embrulhos-formas.js` classifica cada embrulho (padrão, substituição, fábrica, dentro de função).
- `migrar-ganchos.js` — migra para `Nae.gancho` todos os embrulhos antigos das funções dadas (`"f1,f2" --gravar`; sem `--gravar` só ensaia), com a ordem de carga.
- `juntar-carga.js` — antes de juntar arquivos num só: código de carga que mudaria de resultado (nomes ainda não definidos, estruturas mexidas pelos dois lados). O que depende de arquivo posterior vai para `Nae.depois(...)` (fila rodada pelo `js/fim.js`, o último da carga).
- `testes/_arquivo.js` — os testes leem os arquivos por ele: `'veludo'`, `'veludo4'`… são os pedaços do `js/veludo.js` juntado (marcas `### antes js/veludoN.js`), para cada teste continuar com o mesmo ambiente. Arquivos com `_` na frente não são testes.
- `foto-carga.js` — foto do herói com a carga dos biscates (balde, caixa, saco, pacote) nas mãos. `TIPOS=crates` limita.
- `trilha-anfitriao.js` — trilha no navegador com o jogador como anfitrião: quadro → biscate tem de passar do passo 2 (pegou a trava de 30/11).
- `editor/` — Editor de Interiores (página https://claude.ai/artifact/83TZ3hLVedKUgA1MyWMWG1). Para atualizar a página com o jogo atual: `node tools/editor/plantas.js` (plantas e mapa) → `node tools/editor/minis.js` (fotografa só as miniaturas que faltam) → `node tools/editor/mkint.js` (monta em tools/.saida/editor-interiores.html) e republicar. Nomes pt-BR e categorias dos móveis ficam em mkint.js. Edição recebida: `node tools/editor/importint.js <arquivo.json>` grava js/interiores.js.
- `editor/gerar.js.html` — parte generativa do editor (✨ Gerar: área/móvel + referência + imagens → db `geracao/<id>`; opções com fotos voltam na lista de pedidos). `editor/vistas.js` fotografa cada andar no jogo (tools/.saida/vistas) para a aba 🖼 Vista do jogo; publicar com `root: tools/.saida` e os arquivos `vistas/*.jpg`.
