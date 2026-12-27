/* Carrega o jogo inteiro (todos os arquivos do index.html, na ordem real) num contexto vm determinístico:
   tempo, sorteio (mulberry32, semente 12345) e temporizadores fixos, APIs de navegador trocadas por objetos vazios.
   Usado por retrato.js e retrato-menus.js. Opções: { swap: 'a.js,b.js' } troca dois arquivos de ordem. */
const fs = require('fs'), vm = require('vm'), path = require('path');
function carregarJogo(opt = {}) {
  const ROOT = path.resolve(__dirname, '..'); process.chdir(ROOT);
let order = [...fs.readFileSync('index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
if (opt.swap) { const [a, b] = opt.swap.split(','), i = order.indexOf(a), j = order.indexOf(b); order[i] = b; order[j] = a; }
/* sorteio fixo (mulberry32) */
let seed = +(process.env.SEMENTE || 12345); const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const M = {}; for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = rnd;
/* objeto "qualquer coisa" para APIs de navegador */
const any = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () { } : k === 'length' ? 0 : any, apply: () => any, construct: () => any, set: () => true, has: () => false });
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, TEST3D: false, console: { log() { }, warn() { }, error() { }, info() { }, debug() { } }, Math: M,
  localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, sessionStorage: { getItem: () => null, setItem() { } },
  performance: { now: () => T }, setTimeout: (f, ms) => { timers.push({ at: T + (ms || 0), f }); return timers.length; }, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, requestAnimationFrame: () => 0, cancelAnimationFrame() { },
  document: any, navigator: { userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4, language: 'pt-BR' }, location: { search: '', hash: '', href: 'file:///index.html', pathname: '/index.html', reload() { } }, history: any,
  THREE: any, Peer: any, MutationObserver: class { observe() { } disconnect() { } takeRecords() { return []; } }, ResizeObserver: class { observe() { } disconnect() { } }, IntersectionObserver: class { observe() { } disconnect() { } }, Image: any, Audio: any, AudioContext: any, OffscreenCanvas: any, Worker: any, fetch: () => ({ then: () => ({ catch() { } }) }), matchMedia: () => ({ matches: false, addEventListener() { } }),
  addEventListener() { }, removeEventListener() { }, innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1, screen: { width: 1400, height: 900 }, getComputedStyle: () => any,
  ImageData: class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray((w || 1) * (h || 1) * 4); } }, Path2D: class { }, URLSearchParams, Map, Set, WeakMap, Promise, JSON, Uint8Array, Uint16Array, Int16Array, Int32Array, Uint32Array, Float32Array, Float64Array, Uint8ClampedArray, ArrayBuffer, DataView, TextEncoder, TextDecoder, structuredClone, queueMicrotask: () => { } };
  if (process.env.JOGO_GLOBAIS) Object.assign(ctx, JSON.parse(process.env.JOGO_GLOBAIS));   /* valores de teste (ex.: pesos de combate) antes do jogo carregar */
ctx.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } };
vm.createContext(ctx); ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
/* Math como constante do script: a busca pelo objeto global do vm é lenta e o terreno a usa milhões de vezes (27/12: a carga caiu de ~48 s) */
vm.runInContext('const Math = globalThis.Math;', ctx);
const loadErr = [];
for (const f of order) { let src; try { src = fs.readFileSync('js/' + f, 'utf8'); } catch (e) { loadErr.push(f + ': nao achado'); continue; }
  try { vm.runInContext(src, ctx, { filename: f }); } catch (e) { loadErr.push(f + ': ' + String(e.message).slice(0, 90)); } }
const worldHash = vm.runInContext(`(() => { let h = 2166136261 >>> 0; const mix = v => { h = Math.imul(h ^ (v & 255), 16777619) >>> 0; }; const keys = Object.keys(WORLD).sort(); const parts = [];
  for (const k of keys) { const v = WORLD[k]; if (ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) { const x = Math.round(v[i] * 1000); mix(x); mix(x >> 8); } parts.push(k); } else if (Array.isArray(v)) { const s = JSON.stringify(v); for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i)); parts.push(k + '[]'); } }
  return h.toString(16) + ' (' + parts.join(',') + ')'; })()`, ctx);
  vm.runInContext("Net.myId = 'HOST'; Net.isHost = true; Net.onServer = m => sent.push(m);", ctx);
  if (!opt.defesa) vm.runInContext("if (typeof DEFA !== 'undefined') DEFA.on = 0;", ctx);   /* 13/12: a defesa automática sorteia; os testes que medem golpe por golpe rodam sem ela (carregarJogo({ defesa: 1 }) liga) */
  return { ctx, vm, order, loadErr, worldHash, sent, timers, run: code => vm.runInContext(code, ctx) };
}
module.exports = { carregarJogo };
