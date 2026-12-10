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
var promiseIds = new WeakMap(), promiseCount = 0, objIds = new WeakMap();
function pid(p) { var x = promiseIds.get(p); if (!x) { x = ++promiseCount; promiseIds.set(p, x); } return x; }
function enc(v, depth, refs) {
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
  // a field's value that is a followed object points to it (1.2.0)
  if (refs && objIds.has(v)) return { t: 'ref', obj: objIds.get(v), cls: clsOf(v) };
  if (v instanceof Promise) return { t: 'promise', id: pid(v) };
  if (v instanceof Error) return { t: 'error', name: String(v.name), message: String(v.message) };
  if (v instanceof Date) return { t: 'date', v: isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString() };
  if (depth >= 2) return { t: Array.isArray(v) ? 'array' : 'object', more: true };
  if (Array.isArray(v)) {
    var items = [], n = Math.min(v.length, 50);
    for (var i = 0; i < n; i++) { var d = Object.getOwnPropertyDescriptor(v, i); items.push(!d ? { t: 'hole' } : 'value' in d ? enc(d.value, depth + 1, refs) : { t: 'getter' }); }
    return { t: 'array', length: v.length, items: items };
  }
  if (v instanceof Map) { var es = []; v.forEach(function (val, key) { if (es.length < 20) es.push([enc(key, depth + 1, refs), enc(val, depth + 1, refs)]); }); return { t: 'map', size: v.size, entries: es }; }
  if (v instanceof Set) { var vs = []; v.forEach(function (val) { if (vs.length < 20) vs.push(enc(val, depth + 1, refs)); }); return { t: 'set', size: v.size, items: vs }; }
  var props = {}, keys = Object.keys(v), m = Math.min(keys.length, 30);
  for (var k = 0; k < m; k++) { var dd = Object.getOwnPropertyDescriptor(v, keys[k]); props[keys[k]] = dd && 'value' in dd ? enc(dd.value, depth + 1, refs) : { t: 'getter' }; }
  return { t: 'object', props: props, keys: keys.length };
}

// ---- the recorder ----
var callCount = 0;
function step() { if (++steps > MAX_STEPS && !stopped) { stopped = true; limit('steps'); } }
def('__nxs', function (id) { step(); push(['s', id]); });
def('__nxv', function (id, v) { push(['v', id, enc(v)]); return v; });
def('__nxu', function (id, r) { push(['u', id, enc(r)]); return r; });
def('__nxd', function (id, vals) { var out = []; for (var i = 0; i < vals.length; i++) out.push(enc(vals[i])); push(['d', id, out]); });
// objects (1.2.0): numbered the first time they are seen as \`this\`; their class is the
// most derived one (read from descriptors, so no getter runs)
var objCount = 0;
function clsOf(o) {
  var p = Object.getPrototypeOf(o), d = p && Object.getOwnPropertyDescriptor(p, 'constructor'), c = d && d.value;
  if (typeof c !== 'function') return 'Object';
  var nd = Object.getOwnPropertyDescriptor(c, 'name');
  return nd && typeof nd.value === 'string' && nd.value ? nd.value : '(anonymous class)';
}
function isObj(o) { return o !== null && (typeof o === 'object' || typeof o === 'function'); }
function seen(o) { var x = objIds.get(o); if (x) return [x, false]; x = ++objCount; objIds.set(o, x); return [x, true]; }
function made(x, o) { var e = enc(o, 1, true); push(['oc', x, clsOf(o), e && e.props ? e.props : {}]); }
// each followed object's fields as last recorded: a field holding an array, map, set or plain
// object may change in place (push, set), so they are compared again when a method on it returns
var fieldsOf = new Map(), callObj = new Map();
function keep(x, name, v, e) {
  var f = fieldsOf.get(x); if (!f) { f = new Map(); fieldsOf.set(x, f); }
  if (isObj(v) && typeof v !== 'function' && !objIds.has(v)) f.set(name, { v: v, s: JSON.stringify(e) }); else f.delete(name);
}
function recheck(x, at) {
  var f = fieldsOf.get(x); if (!f) return;
  f.forEach(function (k, name) { var e = enc(k.v, 0, true), s = JSON.stringify(e); if (s !== k.s) { k.s = s; push(['fc', x, name, e, at]); } });
}
function follow(o) { if (!isObj(o)) return 0; var s = seen(o); if (s[1]) made(s[0], o); return s[0]; }
def('__nxe', function (id, self) {
  step(); var c = ++callCount;
  if (arguments.length < 2 || !isObj(self)) { push(['e', id, c]); return c; }
  var s = seen(self); push(['e', id, c, s[0]]); if (s[1]) made(s[0], self);
  callObj.set(c, s[0]);
  return c;
});
def('__nxo', function (id, c, self) { var x = follow(self); push(['o', id, c, x]); return self; });
def('__nxf', function (id, self, v, name) { var x = follow(self), e = enc(v, 0, true); push(['f', id, x, e]); if (x) keep(x, name, v, e); return v; });
def('__nxm', function (id, o, set, name) {
  var r = set(o), x = isObj(o) ? (objIds.get(o) || 0) : 0;
  if (!x) { push(['m', id, enc(r), 0]); return r; }
  var e = enc(r, 0, true), race = wrote(x, name); push(race ? ['m', id, e, x, race] : ['m', id, e, x]); keep(x, name, r, e);
  return r;
});

// ---- threads (1.2.0, nexora:threads): simulated threads that take turns between statements ----
// A pausable function's body is a generator (instrument.ts). __nxinv arms the call when the callee
// is one, and the callee hands back its generator; anywhere else it runs to its end at once. The
// scheduler picks the next thread with its own generator seeded from the run's seed, so the same
// seed interleaves the same way on every device.
var apply = Reflect.apply, marked = new WeakSet(), duals = new WeakSet(), armed = false;
def('__nxreg', function (f) { if (typeof f === 'function') duals.add(f); return f; });
def('__nxregc', function (C, inst, stat) {
  if (typeof C !== 'function') return;
  var p = C.prototype, i, d;
  for (i = 0; i < inst.length; i++) { d = p && Object.getOwnPropertyDescriptor(p, inst[i]); if (d && typeof d.value === 'function') duals.add(d.value); }
  for (i = 0; i < stat.length; i++) { d = Object.getOwnPropertyDescriptor(C, stat[i]); if (d && typeof d.value === 'function') duals.add(d.value); }
});
function finish(it) {
  var r = it.next();
  while (!r.done) {
    if (r.value && r.value.nxwait && !r.value.nxwait()) throw new Error('Deadlock: this waits for another thread, but no other thread can run here');
    r = it.next();
  }
  return r.value;
}
def('__nxdual', function (self, gen) { var it = apply(gen, self, []); if (armed) { armed = false; marked.add(it); return it; } return finish(it); });
function invoke(f, t, args) { if (!duals.has(f)) return apply(f, t, args); armed = true; try { return apply(f, t, args); } finally { armed = false; } }
def('__nxinv', invoke);
def('__nxpair', function (o, k) { return [o, o[k]]; });
def('__nxinvm', function (pair, args) { return invoke(pair[1], pair[0], args); });
def('__nxg', function (v) {
  if (marked.has(v)) return v;
  var done = { done: true, value: v };
  var it = { next: function () { return done; } };
  it[Symbol.iterator] = function () { return it; };
  return it;
});

var threads = [], cur = 0, quantum = 0, tsm = (SEED ^ 0x2545f491) >>> 0;
function trand(n) {
  tsm = (tsm + 0x9e3779b9) >>> 0; var z = tsm;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
  return ((z ^ (z >>> 16)) >>> 0) % n;
}
function over(t) { return t.state === 'done' || t.state === 'failed'; }
function switchTo(id, reason) { var from = cur; cur = id; push(['th', id, from, reason]); }
function runnable() {
  var out = [];
  for (var i = 0; i < threads.length; i++) {
    var t = threads[i];
    if (t.state === 'waiting' && t.wait()) { t.state = 'ready'; t.wait = null; }
    if (t.state === 'ready') out.push(t);
  }
  return out;
}
// Runs threads until \`until()\` holds: the current one keeps going for a few statements (1 to 3,
// drawn from the seed), then the next is drawn from those that can run.
function drive(until) {
  var running = null, last = null;
  while (!until()) {
    var rs = runnable();
    if (!rs.length) {
      // nothing can ever run again: the waiting threads end here, with the deadlock as their error
      var dead = new Error('Deadlock: every thread is waiting for another');
      threads.forEach(function (t) { if (!over(t)) { t.state = 'failed'; t.error = dead; } });
      if (cur !== 0) switchTo(0, 'blocked');
      throw dead;
    }
    if (!running || running.state !== 'ready' || quantum <= 0) {
      var next = rs[trand(rs.length)];
      quantum = 1 + trand(3);
      if (next.id !== cur) switchTo(next.id, !next.started ? 'start' : last && over(last) ? 'done' : last && last.state === 'waiting' ? 'blocked' : 'turn');
      next.started = true;
      running = next;
    }
    var r;
    last = running;
    try { r = running.it.next(); }
    catch (e) { running.state = 'failed'; running.error = e; push(['er', String(e && e.name), String(e && e.message), 0]); quantum = 0; continue; }
    if (r.done) { running.state = 'done'; running.result = r.value; quantum = 0; }
    else if (r.value && r.value.nxwait) { running.state = 'waiting'; running.wait = r.value.nxwait; quantum = 0; }
    else quantum--;
  }
  if (cur !== 0) switchTo(0, last && over(last) ? 'done' : 'turn');
}
var handles = new WeakMap();
function spawn(fn) {
  if (typeof fn !== 'function') throw new TypeError('spawn needs a function to run');
  var args = Array.prototype.slice.call(arguments, 1);
  var t = { id: threads.length + 1, state: 'ready', wait: null, started: false, result: undefined, error: null };
  t.it = (function* () {
    var r; armed = duals.has(fn);
    try { r = apply(fn, undefined, args); } finally { armed = false; }
    if (marked.has(r)) return yield* r;
    return r;
  })();
  threads.push(t);
  var h = Object.freeze({ id: t.id });
  handles.set(h, t);
  return h;
}
function threadsOf(list) {
  return list.map(function (h) { var t = handles.get(h); if (!t) throw new TypeError('join takes the threads spawn gave'); return t; });
}
function results(ts) {
  for (var i = 0; i < ts.length; i++) if (ts[i].state === 'failed') throw ts[i].error;
  return ts.length === 1 ? ts[0].result : ts.map(function (t) { return t.result; });
}
function waiting(cond) { var it = (function* () { while (!cond()) yield { nxwait: cond }; })(); return it; }
function join() {
  var ts = threadsOf(Array.prototype.slice.call(arguments));
  var all = function () { return ts.every(over); };
  if (armed) {
    armed = false;
    var it = (function* () { yield* waiting(all); return results(ts); })();
    marked.add(it);
    return it;
  }
  if (cur !== 0) { if (all()) return results(ts); throw new Error('join can wait only where a thread can pause'); }
  drive(all);
  return results(ts);
}
duals.add(join);
var owners = new WeakMap();
function Lock() { if (!new.target) throw new TypeError('Lock is made with new'); owners.set(this, null); }
function holder(l) { if (!owners.has(l)) throw new TypeError('not a Lock'); return owners.get(l); }
Lock.prototype.acquire = function acquire() {
  var self = this, me = cur, free = function () { return holder(self) === null; };
  holder(self);
  if (armed) {
    armed = false;
    var it = (function* () { yield* waiting(free); owners.set(self, me); })();
    marked.add(it);
    return it;
  }
  if (!free()) throw new Error('Deadlock: the lock is held and no other thread can run here');
  owners.set(self, me);
};
Lock.prototype.release = function release() {
  if (holder(this) !== cur) throw new Error('release: this thread does not hold the lock');
  owners.set(this, null);
};
duals.add(Lock.prototype.acquire);
def('__nxthreads', Object.freeze({ spawn: spawn, join: join, Lock: Lock }));
// threads nobody joined still run, after the main program
def('__nxrunthreads', function () { if (threads.some(function (t) { return !over(t); })) drive(function () { return threads.every(over); }); });

// races: each followed field has a version; a thread that read it and writes it after another
// thread wrote it in between has lost that update
var versions = new Map(), readsBy = new Map();
function read(o, name) {
  if (!threads.length) return;
  var x = isObj(o) ? objIds.get(o) : 0; if (!x) return;
  var k = x + ':' + name, v = versions.get(k), m = readsBy.get(cur);
  if (!m) { m = new Map(); readsBy.set(cur, m); }
  m.set(k, v ? v.v : 0);
}
function wrote(x, name) {
  if (!threads.length) return null;
  var k = x + ':' + name, v = versions.get(k) || { v: 0, by: -1 }, m = readsBy.get(cur);
  var seenV = m && m.has(k) ? m.get(k) : undefined;
  var race = seenV !== undefined && seenV !== v.v && v.by !== cur ? { with: v.by, read: seenV, now: v.v } : null;
  versions.set(k, { v: v.v + 1, by: cur });
  if (m) m.delete(k);
  return race;
}
def('__nxget', function (o, get, name) { var v = get(o); read(o, name); return v; });
def('__nxread', function (o, get, name) { var v = get(o); read(o, name); return { o: o, old: v }; });
function binop(op, a, b) {
  switch (op) {
    case '+=': return a + b; case '-=': return a - b; case '*=': return a * b; case '/=': return a / b;
    case '%=': return a % b; case '**=': return a ** b; case '<<=': return a << b; case '>>=': return a >> b;
    case '>>>=': return a >>> b; case '&=': return a & b; case '|=': return a | b; case '^=': return a ^ b;
  }
  throw new SyntaxError('unknown operator ' + op);
}
// the write after the pause: \`=\` stores v; \`+=\` and friends combine the value read before the pause; ++ and --
def('__nxmt', function (id, target, set, name, op, v) {
  var o, r;
  if (op === '=') { o = target; set(o, v); r = v; }
  else if (op === '++' || op === '--') {
    o = target.o; var n = typeof target.old === 'bigint' ? target.old : +target.old;
    var one = typeof n === 'bigint' ? BigInt(1) : 1, nv = op === '++' ? n + one : n - one;
    set(o, nv); r = v ? nv : n;
  } else { o = target.o; r = binop(op, target.old, v); set(o, r); }
  var x = isObj(o) ? (objIds.get(o) || 0) : 0;
  if (!x) { push(['m', id, enc(r), 0]); return r; }
  var e = enc(r, 0, true), race = wrote(x, name); push(race ? ['m', id, e, x, race] : ['m', id, e, x]); keep(x, name, r, e);
  return r;
});
def('__nxx', function (id, c) { var x = callObj.get(c); if (x !== undefined) { callObj.delete(c); recheck(x, id); } push(['x', id, c]); });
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
