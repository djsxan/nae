# Nae: cliente para Windows

Um aplicativo que abre o jogo do site (https://djsxan.github.io/nae/) numa janela própria, pedindo a placa de vídeo forte.

## O que ele faz

- **Abre o jogo do site.** Não há cópia do jogo dentro do aplicativo: versão nova no site, versão nova no cliente, sem reinstalar.
- **Usa a placa de vídeo forte.** Pede ao Chromium a placa de alto desempenho e grava a mesma preferência no Windows (Configurações > Sistema > Tela > Elementos gráficos). Em notebooks com duas placas o navegador comum costuma abrir o jogo na fraca.
- **Não para em segundo plano.** Quem hospeda um reino continua rodando com a janela sem foco.
- **Uma janela só.** Abrir de novo traz a janela que já existe.

## Teclas

| Tecla | Faz |
|---|---|
| F11 | Tela cheia |
| F5 | Recarrega o jogo |
| Ctrl+Shift+R | Recarrega limpando o cache (se uma versão nova não aparecer) |
| Alt+F4 | Sai |

## O que o jogador precisa saber

- **Precisa de internet para abrir.** Sem rede aparece uma tela com o botão "Tentar de novo".
- **Personagens e mundos ficam separados dos do navegador.** O que foi criado no Chrome ou no Edge não aparece no cliente, e o contrário também não.
- **O Windows avisa na primeira vez.** O aplicativo não é assinado, então aparece "O Windows protegeu o computador". Clique em "Mais informações" e depois em "Executar assim mesmo".

## Montar

```
cd tools/cliente-windows
npm install
node node_modules/electron/install.js   # o npm 11 não roda sozinho o passo que baixa o Electron
npm run montar
```

Saem em `dist/`:

- `Nae-Instalador-<versão>.exe`: instala para o usuário atual, com atalho na área de trabalho e no menu Iniciar.
- `Nae-Portatil-<versão>.exe`: roda sem instalar.

`npm run abrir` abre o cliente sem montar.

## Conferir a placa de vídeo

```
NAE_GPU=C:/caminho/saida.json NAE_SAI=1 dist/win-unpacked/Nae.exe
```

Depois de 15 segundos grava em `saida.json` a placa em uso, a versão do jogo que carregou e, ao lado, uma captura da janela; e fecha.

Conferido em 24/12/2026: NVIDIA GeForce RTX 4060 em uso num PC com duas placas, jogo v1.413.0 carregado.

## Quando mexer na versão

A versão do cliente (`version` em package.json) só muda quando o próprio cliente muda. As versões do jogo não mexem aqui.
