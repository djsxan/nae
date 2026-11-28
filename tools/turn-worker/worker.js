/* Worker da Cloudflare: entrega credenciais TURN temporárias para o jogo (Nae).
   A chave TURN (TURN_KEY_ID + TURN_KEY_API_TOKEN) fica só aqui, como segredo do Worker; o navegador recebe
   apenas uma lista iceServers com usuário e senha que expiram (TTL). Veja LEIAME.md para publicar. */
const TTL = 43200;   /* 12 h: as credenciais só são usadas para abrir a conexão (e em reconexões) */
const ORIGENS = ['https://djsxan.github.io'];   /* de onde o jogo é servido; ALLOW_FILE=1 libera o jogo aberto do disco (Origin: null) para testes */

function cors(origin) {
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = ORIGENS.includes(origin) || (env.ALLOW_FILE === '1' && origin === 'null');
    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: ok ? cors(origin) : {} });
    if (!ok) return new Response('origem não permitida', { status: 403 });
    if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return new Response('Worker sem a chave TURN configurada', { status: 500, headers: cors(origin) });
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + env.TURN_KEY_ID + '/credentials/generate-ice-servers', {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: TTL })
    });
    if (!r.ok) return new Response('falha ao gerar credenciais: ' + r.status, { status: 502, headers: cors(origin) });
    const j = await r.json();
    /* tira as URLs na porta 53: navegadores costumam bloquear essa porta e a conexão demora esperando por elas */
    const iceServers = (j.iceServers || []).map(s => ({ ...s, urls: [].concat(s.urls || []).filter(u => !/:53(\?|$)/.test(u)) })).filter(s => s.urls.length);
    return new Response(JSON.stringify({ iceServers, ttl: TTL }), { headers: { ...cors(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }
};
