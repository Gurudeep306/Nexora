/*
  The prelude jsrun evaluates inside QuickJS before the learner's code
  (ENGINES.md §5). It is plain JavaScript run by the engine, not by the page:

  - the recorder functions the instrumentation calls (__nxs, __nxv, …), which
    push compact records into one array; the host takes it in batches (one
    crossing per 2,048 records, not one per step: RISKS.md R5);
  - the event loop's task side: setTimeout, setInterval, clearTimeout,
    clearInterval and queueMicrotask on a virtual clock in whole
    microseconds, with HTML's rules (delays below 0 become 0; nested timers
    deeper than 5 wait at least 4 ms), run by the host one task at a time;
  - a seeded Math.random (xoshiro128**, the same generator as
    engines/core/seed.ts) and a Date that reads the virtual clock and always
    works in UTC, so a run gives the same events on every device;
  - console, formatting values the way Node prints simple ones;
  - promise tracking: `new Promise` in learner code and every `.then` are
    recorded, so the microtask queue can be drawn.

  Only these names are added to the global object, all non-enumerable; the
  instrumentation refuses learner names starting with __nx.
*/

export interface PreludeOptions {
  seed: number
  maxSteps: number
  /** the virtual clock's start, in ms since 1970 (UTC) */
  startMs: number
}

/** 2026-01-01T00:00:00Z: the virtual clock's default start. */
export const DEFAULT_START_MS = 1767225600000

export function preludeSource({ seed, maxSteps, startMs }: PreludeOptions): string {
  // not-shown: JavaScript source evaluated inside the engine
  return `(function (g, SEED, MAX_STEPS, START_MS) {
'use strict';
var flush = g.__nxflush, limit = g.__nxlimit, pstate = g.__nxpstate;
delete g.__nxflush; delete g.__nxlimit; delete g.__nxpstate;
var buf = [], steps = 0, stopped = false;
function push(r) { if (stopped) return; buf.push(r); if (buf.length >= 2048) { flush(JSON.stringify(buf)); buf = []; } }
function def(name, value) { Object.defineProperty(g, name, { value: value, writable: true, configurable: true, enumerable: false }); }

// ---- values: a small tagged form; getters are never run (descriptors only) ----
var promiseIds = new WeakMap(), promiseCount = 0;
function pid(p) { var x = promiseIds.get(p); if (!x) { x = ++promiseCount; promiseIds.set(p, x); } return x; }
function enc(v, depth) {
  depth = depth || 0;
  switch (typeof v) {
    case 'undefined': return { t: 'undefined' };
    case 'boolean': case 'string': return v;
    case 'number': return (isFinite(v) && !(v === 0 && 1 / v < 0)) ? v : { t: 'number', v: (v === 0 ? '-0' : String(v)) };
    case 'bigint': return { t: 'bigint', v: String(v) };
    case 'symbol': return { t: 'symbol', v: String(v.description) };
    case 'function': return { t: 'function', name: v.name || '' };
  }
  if (v === null) return null;
  if (v instanceof Promise) return { t: 'promise', id: pid(v) };
  if (v instanceof Error) return { t: 'error', name: String(v.name), message: String(v.message) };
  if (v instanceof Date) return { t: 'date', v: isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString() };
  if (depth >= 2) return { t: Array.isArray(v) ? 'array' : 'object', more: true };
  if (Array.isArray(v)) {
    var items = [], n = Math.min(v.length, 50);
    for (var i = 0; i < n; i++) { var d = Object.getOwnPropertyDescriptor(v, i); items.push(!d ? { t: 'hole' } : 'value' in d ? enc(d.value, depth + 1) : { t: 'getter' }); }
    return { t: 'array', length: v.length, items: items };
  }
  if (v instanceof Map) { var es = []; v.forEach(function (val, key) { if (es.length < 20) es.push([enc(key, depth + 1), enc(val, depth + 1)]); }); return { t: 'map', size: v.size, entries: es }; }
  if (v instanceof Set) { var vs = []; v.forEach(function (val) { if (vs.length < 20) vs.push(enc(val, depth + 1)); }); return { t: 'set', size: v.size, items: vs }; }
  var props = {}, keys = Object.keys(v), m = Math.min(keys.length, 30);
  for (var k = 0; k < m; k++) { var dd = Object.getOwnPropertyDescriptor(v, keys[k]); props[keys[k]] = dd && 'value' in dd ? enc(dd.value, depth + 1) : { t: 'getter' }; }
  return { t: 'object', props: props, keys: keys.length };
}

// ---- the recorder ----
var callCount = 0;
function step() { if (++steps > MAX_STEPS && !stopped) { stopped = true; limit('steps'); } }
def('__nxs', function (id) { step(); push(['s', id]); });
def('__nxv', function (id, v) { push(['v', id, enc(v)]); return v; });
def('__nxu', function (id, r) { push(['u', id, enc(r)]); return r; });
def('__nxd', function (id, vals) { var out = []; for (var i = 0; i < vals.length; i++) out.push(enc(vals[i])); push(['d', id, out]); });
def('__nxe', function (id) { step(); var c = ++callCount; push(['e', id, c]); return c; });
def('__nxx', function (id, c) { push(['x', id, c]); });
def('__nxr', function (id, v) { push(['r', id, enc(v)]); return v; });
def('__nxa', function (id, c, v) { push(['a', id, c]); return v; });
def('__nxw', function (id, c, v) { push(['w', id, c, enc(v)]); return v; });

// ---- promises: new Promise(...) in learner code, and every .then ----
var reactions = new Map(), settled = new Map(), pidStack = [];
function settle(p, state, v) {
  if (settled.has(p)) return;
  settled.set(p, true);
  if (state === 'fulfilled' && v !== null && (typeof v === 'object' || typeof v === 'function')) {
    var then; try { then = v.then; } catch (e) { then = undefined; }
    if (typeof then === 'function') { push(['ps', p, 'resolving', enc(v)]); push(['mq', 'thenable', p]); return; }
  }
  push(['ps', p, state, enc(v)]);
  var n = reactions.get(p) || 0; reactions.delete(p);
  for (var i = 0; i < n; i++) push(['mq', 'reaction', p]);
}
def('__nxp', function (id, ex) {
  var p = ++promiseCount; pidStack.push(p); push(['pc', id, p]);
  if (typeof ex !== 'function') return ex;
  return function (res, rej) {
    try { return ex(function (v) { settle(p, 'fulfilled', v); return res(v); }, function (e) { settle(p, 'rejected', e); return rej(e); }); }
    catch (e) { settle(p, 'rejected', e); throw e; }
  };
});
def('__nxq', function (id, promise) { var p = pidStack.pop(); if (p !== undefined && promise instanceof Promise) promiseIds.set(promise, p); return promise; });
var realThen = Promise.prototype.then;
Object.defineProperty(Promise.prototype, 'then', { writable: true, configurable: true, enumerable: false, value: function then(onFulfilled, onRejected) {
  if (this instanceof Promise) {
    var p = pid(this), st = pstate(this);
    push(['pt', p, st]);
    if (st === 'pending') reactions.set(p, (reactions.get(p) || 0) + 1); else push(['mq', 'reaction', p]);
  }
  return realThen.call(this, onFulfilled, onRejected);
} });

// ---- the event loop's tasks: timers on a virtual clock (µs) ----
var now = 0, timers = new Map(), timerCount = 0, setSeq = 0, ready = [], taskCount = 0, nesting = 0;
function addTimer(fn, ms, args, repeat) {
  var delay = Number(ms); if (!(delay >= 0)) delay = 0; delay = Math.floor(delay);
  if (nesting > 5 && delay < 4) delay = 4;
  var id = ++timerCount, due = now + delay * 1000;
  timers.set(id, { id: id, fn: fn, args: args, due: due, seq: ++setSeq, delay: delay, repeat: repeat, nesting: nesting + 1 });
  push(['ts', id, delay, due, repeat ? 1 : 0]);
  return id;
}
function clear(id) { if (timers.has(id)) { timers.delete(id); push(['tc', id]); } }
def('setTimeout', function setTimeout(fn, ms) { return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), false); });
def('setInterval', function setInterval(fn, ms) { return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), true); });
def('clearTimeout', function clearTimeout(id) { clear(id); });
def('clearInterval', function clearInterval(id) { clear(id); });
def('queueMicrotask', function queueMicrotask(fn) {
  if (typeof fn !== 'function') throw new TypeError('queueMicrotask needs a function');
  push(['mq', 'queueMicrotask', 0]);
  realThen.call(Promise.resolve(), function () { fn(); });
});
// The host calls this once per task: queue every timer that is due (advancing the clock
// to the next one when nothing is ready), then run one task. Returns 0 when there is none.
def('__nxtick', function () {
  if (!ready.length) {
    var next = null;
    timers.forEach(function (t) { if (!t.queued && (!next || t.due < next.due || (t.due === next.due && t.seq < next.seq))) next = t; });
    if (!next) return 0;
    if (next.due > now) now = next.due;
    var due = [];
    timers.forEach(function (t) { if (!t.queued && t.due <= now) due.push(t); });
    due.sort(function (a, b) { return a.due - b.due || a.seq - b.seq; });
    for (var i = 0; i < due.length; i++) { due[i].queued = true; var task = ++taskCount; ready.push({ task: task, timer: due[i] }); push(['tq', task, due[i].id, now]); }
  }
  var item = ready.shift(), t = item.timer;
  if (!timers.has(t.id)) return 1;
  push(['tr', item.task, t.id, now]);
  if (t.repeat) { t.queued = false; t.due = now + Math.max(t.delay, nesting > 5 ? 4 : 0) * 1000; t.seq = ++setSeq; } else timers.delete(t.id);
  var outer = nesting; nesting = t.nesting;
  try { if (typeof t.fn === 'function') t.fn.apply(undefined, t.args); }
  catch (e) { push(['er', String(e && e.name), String(e && e.message), 1]); }
  finally { nesting = outer; }
  return 1;
});
def('__nxmark', function () { push(['mr']); });
// Host modules (nexora:server…) report their own registered events: kind, data as JSON, and the
// kind of the earlier event that caused it ('' for none).
def('__nxk', function (kind, json, cause) { push(['k', String(kind), String(json), String(cause || '')]); });
// Each action may get the full step budget again (a server answering many requests).
def('__nxbudget', function () { steps = 0; });
def('__nxtake', function () { var s = JSON.stringify(buf); buf = []; return s; });
def('__nxnow', function () { return now; });
def('__nxcall', function (spec, name, argsJson) {
  var task = ++taskCount; push(['tq', task, 0, now]); push(['tr', task, 0, now]);
  return import(spec).then(function (m) { return m[name].apply(undefined, JSON.parse(argsJson)); });
});

// ---- seeded Math.random: xoshiro128** seeded by SplitMix32 (as engines/core/seed.ts) ----
var sm = SEED >>> 0;
function mix() { sm = (sm + 0x9e3779b9) >>> 0; var z = sm; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0; return (z ^ (z >>> 16)) >>> 0; }
var s0 = mix(), s1 = mix(), s2 = mix(), s3 = mix(); if ((s0 | s1 | s2 | s3) === 0) s0 = 1;
function rotl(x, k) { return ((x << k) | (x >>> (32 - k))) >>> 0; }
Object.defineProperty(Math, 'random', { writable: true, configurable: true, enumerable: false, value: function random() {
  var r = Math.imul(rotl(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0, t = (s1 << 9) >>> 0;
  s2 = (s2 ^ s0) >>> 0; s3 = (s3 ^ s1) >>> 0; s1 = (s1 ^ s2) >>> 0; s0 = (s0 ^ s3) >>> 0; s2 = (s2 ^ t) >>> 0; s3 = rotl(s3, 11);
  return r / 4294967296;
} });

// ---- Date: the virtual clock, in UTC on every device ----
var RealDate = Date;
function clockMs() { return START_MS + Math.floor(now / 1000); }
function NxDate(a, b, c, d, e, f, h) {
  var n = arguments.length;
  if (!new.target) return new RealDate(clockMs()).toString();
  var dt = n === 0 ? new RealDate(clockMs()) : n === 1 ? new RealDate(a) : new RealDate(RealDate.UTC(a, b, n > 2 ? c : 1, n > 3 ? d : 0, n > 4 ? e : 0, n > 5 ? f : 0, n > 6 ? h : 0));
  Object.setPrototypeOf(dt, new.target.prototype);
  return dt;
}
NxDate.prototype = RealDate.prototype;
Object.defineProperty(RealDate.prototype, 'constructor', { value: NxDate, writable: true, configurable: true, enumerable: false });
NxDate.now = function now() { return clockMs(); };
NxDate.parse = RealDate.parse; NxDate.UTC = RealDate.UTC;
['FullYear', 'Month', 'Date', 'Day', 'Hours', 'Minutes', 'Seconds', 'Milliseconds'].forEach(function (u) {
  Object.defineProperty(RealDate.prototype, 'get' + u, { value: RealDate.prototype['getUTC' + u], writable: true, configurable: true, enumerable: false });
  if (u !== 'Day') Object.defineProperty(RealDate.prototype, 'set' + u, { value: RealDate.prototype['setUTC' + u], writable: true, configurable: true, enumerable: false });
});
Object.defineProperty(RealDate.prototype, 'getTimezoneOffset', { value: function getTimezoneOffset() { return 0; }, writable: true, configurable: true, enumerable: false });
Object.defineProperty(RealDate.prototype, 'toString', { value: function toString() { return isNaN(this.getTime()) ? 'Invalid Date' : this.toUTCString(); }, writable: true, configurable: true, enumerable: false });
def('Date', NxDate);

// ---- console, printed the way Node prints simple values ----
function show(v, depth, top) {
  if (typeof v === 'string') return top ? v : "'" + v.replace(/'/g, "\\\\'") + "'";
  if (typeof v === 'number') return (v === 0 && 1 / v < 0) ? '-0' : String(v);
  if (typeof v === 'bigint') return String(v) + 'n';
  if (typeof v === 'undefined' || v === null || typeof v === 'boolean') return String(v);
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'function') return '[Function: ' + (v.name || '(anonymous)') + ']';
  if (v instanceof Error) return (v.stack ? String(v.name) + ': ' + String(v.message) : String(v));
  if (v instanceof Promise) return 'Promise { ' + (pstate(v) === 'pending' ? '<pending>' : pstate(v) === 'rejected' ? '<rejected> …' : '…') + ' }';
  if (depth > 2) return Array.isArray(v) ? '[Array]' : '[Object]';
  if (Array.isArray(v)) { if (!v.length) return '[]'; var parts = []; for (var i = 0; i < v.length; i++) parts.push(show(v[i], depth + 1, false)); return '[ ' + parts.join(', ') + ' ]'; }
  var keys = Object.keys(v); if (!keys.length) return '{}';
  return '{ ' + keys.map(function (k) { var d = Object.getOwnPropertyDescriptor(v, k); return (/^[A-Za-z_$][\\w$]*$/.test(k) ? k : "'" + k + "'") + ': ' + (d && 'value' in d ? show(d.value, depth + 1, false) : '[Getter]'); }).join(', ') + ' }';
}
var cons = {};
['log', 'info', 'warn', 'error', 'debug'].forEach(function (m) {
  cons[m] = function () { var out = []; for (var i = 0; i < arguments.length; i++) out.push(show(arguments[i], 0, true)); push(['c', m, out.join(' ')]); };
});
def('console', cons);
})(globalThis, ${seed >>> 0}, ${Math.floor(maxSteps)}, ${Math.floor(startMs)});`
}
