/* Testa o worker.js com a API da Cloudflare simulada: node tools/turn-worker/teste.mjs */
const m = await import(new URL('./worker.js', import.meta.url).href);
let called = null;
globalThis.fetch = async (url, o) => { called = { url, auth: o.headers.Authorization, body: o.body }; return new Response(JSON.stringify({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.cloudflare.com:53'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:53?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' }] }), { status: 201 }); };
const env = { TURN_KEY_ID: 'KID', TURN_KEY_API_TOKEN: 'TOK' };
const req = (origin, method = 'GET') => new Request('https://nae-turn.x.workers.dev/', { method, headers: origin ? { Origin: origin } : {} });
let r = await m.default.fetch(req('https://djsxan.github.io'), env); const j = await r.json();
console.log('permitida:', r.status, r.headers.get('Access-Control-Allow-Origin'), JSON.stringify(j.iceServers.map(s => s.urls)), 'ttl', j.ttl);
console.log('chamou:', called.url, called.auth, called.body);
r = await m.default.fetch(req('https://malicioso.example'), env); console.log('outra origem:', r.status);
r = await m.default.fetch(req('null'), env); console.log('file:// sem ALLOW_FILE:', r.status);
r = await m.default.fetch(req('null'), { ...env, ALLOW_FILE: '1' }); console.log('file:// com ALLOW_FILE:', r.status);
r = await m.default.fetch(req('https://djsxan.github.io', 'OPTIONS'), env); console.log('OPTIONS:', r.status, r.headers.get('Access-Control-Allow-Methods'));
r = await m.default.fetch(req('https://djsxan.github.io'), {}); console.log('sem chave:', r.status);
