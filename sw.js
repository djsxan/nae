/* Nae: serviço mínimo, só para o celular oferecer "Instalar". Não guarda nada em cache de propósito: o jogo muda a cada
   versão e os arquivos já levam ?v=versão; um cache aqui poderia prender o jogador numa versão velha. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { });
