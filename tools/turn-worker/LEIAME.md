# TURN da Cloudflare para Nae

O jogo conecta os navegadores direto (WebRTC). Em redes com CGNAT, dados móveis ou firewall, a conexão direta
falha e é preciso um servidor TURN para retransmitir. Os TURN gratuitos que o jogo usava não respondem mais.

Este Worker guarda a chave TURN da Cloudflare (que nunca vai para o navegador nem para o repositório) e entrega ao
jogo credenciais temporárias (12 h). O jogo (`js/net.js`, `Net.TURN_URL`) busca essas credenciais antes de conectar;
se o Worker não responder em 4 s, segue com a lista antiga.

## Publicar (uma vez)

1. **Conta**: crie (ou entre em) uma conta gratuita em https://dash.cloudflare.com.
2. **Chave TURN**: no painel, **Realtime → TURN Server → Create**. Dê um nome (ex.: `nae`). Anote o
   **Turn Token ID** e o **API Token** que aparecem (o API Token só aparece uma vez).
3. **Publicar o Worker** (no terminal, nesta pasta `tools/turn-worker`):

   ```
   npx wrangler login
   npx wrangler secret put TURN_KEY_ID          (cole o Turn Token ID)
   npx wrangler secret put TURN_KEY_API_TOKEN   (cole o API Token)
   npx wrangler deploy
   ```

   O `deploy` mostra o endereço, algo como `https://nae-turn.SEU-NOME.workers.dev`.
4. **Conferir**: abra o endereço no navegador. Deve responder `origem não permitida` (é o esperado: só o site do jogo
   pode pedir credenciais).
5. **Ligar no jogo**: em `js/net.js`, troque `TURN_URL: ''` pelo endereço do Worker e publique uma versão.
   (Ou peça ao Claude Code: "liga o TURN com o endereço https://...".)

Para testar com o jogo aberto do disco (`file://`), publique com a variável `ALLOW_FILE=1`
(`npx wrangler deploy --var ALLOW_FILE:1`); depois publique de novo sem ela.

## Custos e limites

O TURN da Cloudflare tem uma franquia gratuita mensal de tráfego retransmitido; confira o valor atual e o consumo no
painel (Realtime → TURN Server). Só passa pelo TURN quem não consegue conexão direta.

A conferência de origem barra outros sites, mas não impede que alguém copie o endereço e peça credenciais fora do
navegador. Se o consumo subir sem motivo, dá para trocar a chave no painel (o Worker continua igual, só atualize os
dois segredos).
