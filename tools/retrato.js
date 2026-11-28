/* Retrato determinístico da Casa de Veludo.
   Carrega TODOS os arquivos do index.html, na ordem real, num contexto vm com tempo, sorteio e temporizadores fixos,
   simula o servidor em várias horas da noite com um jogador dentro e grava o estado da casa em cada ponto.
   Uso: node tretrato.js > saida.txt  (compare duas saídas com diff: tem de ser idêntico). */
const fs = require('fs'), vm = require('vm');
const ROOT = require("path").resolve(__dirname, "..");
process.chdir(ROOT);
let order = [...fs.readFileSync('index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
if (process.env.SWAP) { const [a, b] = process.env.SWAP.split(','), i = order.indexOf(a), j = order.indexOf(b); order[i] = b; order[j] = a; }
/* sorteio fixo (mulberry32) */
let seed = 12345; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const M = Object.create(null); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = rnd;
/* objeto "qualquer coisa" para APIs de navegador */
const any = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () { } : k === 'length' ? 0 : any, apply: () => any, construct: () => any, set: () => true, has: () => false });
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, TEST3D: false, console: { log() { }, warn() { }, error() { }, info() { }, debug() { } }, Math: M,
  localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, sessionStorage: { getItem: () => null, setItem() { } },
  performance: { now: () => T }, setTimeout: (f, ms) => { timers.push({ at: T + (ms || 0), f }); return timers.length; }, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, requestAnimationFrame: () => 0, cancelAnimationFrame() { },
  document: any, navigator: { userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4, language: 'pt-BR' }, location: { search: '', hash: '', href: 'file:///index.html', pathname: '/index.html', reload() { } }, history: any,
  THREE: any, Peer: any, Image: any, Audio: any, AudioContext: any, OffscreenCanvas: any, Worker: any, fetch: () => ({ then: () => ({ catch() { } }) }), matchMedia: () => ({ matches: false, addEventListener() { } }),
  addEventListener() { }, removeEventListener() { }, innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1, screen: { width: 1400, height: 900 }, getComputedStyle: () => any,
  ImageData: class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray((w || 1) * (h || 1) * 4); } }, Path2D: class { }, URLSearchParams, Map, Set, WeakMap, Promise, JSON, Uint8Array, Uint16Array, Int16Array, Int32Array, Uint32Array, Float32Array, Float64Array, Uint8ClampedArray, ArrayBuffer, DataView, TextEncoder, TextDecoder, structuredClone, queueMicrotask: () => { } };
ctx.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } };
vm.createContext(ctx); ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
const loadErr = [];
for (const f of order) { let src; try { src = fs.readFileSync('js/' + f, 'utf8'); } catch (e) { loadErr.push(f + ': nao achado'); continue; }
  try { vm.runInContext(src, ctx, { filename: f }); } catch (e) { loadErr.push(f + ': ' + String(e.message).slice(0, 90)); } }
console.log('ARQUIVOS ' + order.length + ' | falhas ao carregar: ' + loadErr.length);
for (const e of loadErr) console.log('  carga ' + e);
const worldHash = vm.runInContext(`(() => { let h = 2166136261 >>> 0; const mix = v => { h = Math.imul(h ^ (v & 255), 16777619) >>> 0; }; const keys = Object.keys(WORLD).sort(); const parts = [];
  for (const k of keys) { const v = WORLD[k]; if (ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) { const x = Math.round(v[i] * 1000); mix(x); mix(x >> 8); } parts.push(k); } else if (Array.isArray(v)) { const s = JSON.stringify(v); for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i)); parts.push(k + '[]'); } }
  return h.toString(16) + ' (' + parts.join(',') + ')'; })()`, ctx);
console.log('MAPA ' + worldHash);

vm.runInContext("Net.myId = 'HOST'; Net.isHost = true; Net.onServer = m => sent.push(m);", ctx);
const sim = `
(function(){ const out = []; const r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
  let H = 20; empHour = () => H;
  const step = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { out.push('timer erro ' + e.message); } }
    for (const [nm, fn] of [['npc', () => npcTick(getT(), 0.1)], ['emp', () => empTick(getT())], ['mage', () => mageTick(getT())]]) try { fn(); } catch (e) { out.push(nm + ' erro ' + String(e.message).slice(0, 80)); } } };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 5000, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); estateLoad();
  const b = velB('velvet'), L2W = (u, v) => localToWorld(b, u, v); const c = mk('Cliente', ...L2W(3.6, 7.9));
  const snap = tag => { const ids = Object.keys(S.npcs).filter(id => /^vl|^h_|^praz/.test(id) || (S.npcs[id].fb === BUILDINGS.indexOf(b))).sort();
    out.push('== ' + tag + ' H=' + H + ' npcs=' + ids.length + ' sent=' + sent.length);
    for (const id of ids) { const n = S.npcs[id]; out.push('  ' + id + ' ' + [r3(n.x), r3(n.y), n.fl || 0, n.sitting ? 1 : 0, n.dir, n.walking ? 'w' : '', n.downed ? 'D' : '', n.anim || '', n.vw ? n.vw.ph : ''].join(' ')); }
    const keys = Object.keys(S).filter(k => /^vl|^vel|^l15|^af/.test(k)).sort(); for (const k of keys) { let s; try { s = JSON.stringify(S[k], (kk, v) => typeof v === 'number' ? r3(v) : v); } catch (e) { s = '?'; } out.push('  S.' + k + ' ' + (s || '').slice(0, 400)); }
    const types = {}; for (const m of sent.splice(0)) types[m.t] = (types[m.t] || 0) + 1; out.push('  msgs ' + JSON.stringify(types)); };
  for (const h of [20, 22, 0, 2, 4, 6, 8]) { H = h; step(300); snap('noite'); }
  H = 22; step(100); const li = S.npcs.vl_lis; if (li) { c.x = li.x + 1; c.y = li.y; }
  for (const a of [{ t: 'vel', a: 'company', id: 'vl_lis' }, { t: 'vel', a: 'drink' }, { t: 'vel', a: 'booth', c: 0 }]) { try { hostOnClient('Cliente', a); } catch (e) { out.push('acao erro ' + a.a + ' ' + e.message); } step(150); snap('acao ' + a.a); }
  console.log(out.join(String.fromCharCode(10))); })();`;
ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
try { vm.runInContext(sim, ctx, { filename: 'sim' }); } catch (e) { console.log('SIM ERRO ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
