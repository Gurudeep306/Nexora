'use strict';
/*
  The code design view, live part (phase P44; jsrun 1.2.0, ENGINES.md §5).

  Three small programs (a parking lot, a library, an expense splitter) run in
  jsrun. Who made which object and who called which method, in order, and
  every object's fields at the end, equal the answers worked out by hand
  from each program's source. Two threads adding to one counter: the lost
  update is reported at the same step for the same seed, and a lock removes
  it. The same logs are compared byte for byte in Chromium, Firefox and
  WebKit by scripts/engineering/jsrun-browser.mjs.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const LIVE = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'design', 'live');
const load = (f) => import(pathToFileURL(path.join(ENG, f)).href);

async function run(source, seed = 1) {
  const { jsrun } = await load('engines/jsrun/host.ts');
  const e = jsrun();
  await e.start({ engine: 'jsrun', engineVersion: '1.2.0', seed, knobs: {}, actions: [], inputs: { entry: 'main.js', files: { 'main.js': source } } });
  const events = e.events();
  e.stop();
  return events;
}
const program = (name) => fs.readFileSync(path.join(LIVE, name), 'utf8');
const ref = (cls, obj) => ({ t: 'ref', obj, cls });
const list = (...items) => ({ t: 'array', length: items.length, items });

async function design(name, seed) {
  const { liveDesign, sequenceText } = await load('design/live.ts');
  const events = await run(program(name), seed);
  const d = liveDesign(events);
  return { events, d, lines: sequenceText(d), fields: Object.fromEntries(d.objects.map((o) => [`${o.cls}#${o.obj}`, o.fields])) };
}

test('the parking lot: objects, calls and fields as worked out by hand', async () => {
  const { lines, fields, events } = await design('parking.js');
  assert.deepEqual(lines, [
    'main creates ParkingLot#1',
    'main → ParkingLot#1.constructor',
    'ParkingLot#1 creates Slot#2',
    'ParkingLot#1 → Slot#2.constructor',
    'ParkingLot#1 creates Slot#3',
    'ParkingLot#1 → Slot#3.constructor',
    'main creates Car#4',
    'main → Car#4.constructor',
    'main → ParkingLot#1.park',
    'ParkingLot#1 → Slot#2.fits', // find stops at the first slot that fits
  ]);
  assert.deepEqual(fields, {
    'ParkingLot#1': { '#slots': list(ref('Slot', 2), ref('Slot', 3)) }, // a private field, filled by push inside the constructor
    'Slot#2': { id: 1, holds: ref('Car', 4) },
    'Slot#3': { id: 2, holds: null },
    'Car#4': { plate: 'KA-01', size: 'small' },
  });
  // Car has no constructor of its own: the one that runs is Vehicle's, on a Car
  const ctor = events.find((e) => e.kind === 'call.enter' && e.data.obj === 4);
  assert.equal(ctor.data.cls, 'Vehicle');
  assert.equal(events.find((e) => e.kind === 'obj.create' && e.data.obj === 4).data.cls, 'Car');
  // every field write names its line
  const holds = events.filter((e) => e.kind === 'obj.field' && e.data.field === 'holds').map((e) => e.at.line);
  assert.deepEqual(holds, [14, 14, 31]);
});

test('the library: a second loan of the same book stops at isAvailable', async () => {
  const { lines, fields, events } = await design('library.js');
  assert.deepEqual(lines, [
    'main creates Library#1',
    'main → Library#1.constructor',
    'main creates Book#2',
    'main → Book#2.constructor',
    'main → Library#1.add',
    'main creates Member#3',
    'main → Member#3.constructor',
    'main → Library#1.lend',
    'Library#1 → Book#2.isAvailable',
    'Library#1 → Book#2.checkout',
    'Library#1 → Member#3.take',
    'main → Library#1.lend',
    'Library#1 → Book#2.isAvailable',
  ]);
  assert.deepEqual(fields, {
    'Library#1': { books: { t: 'map', size: 1, entries: [['Dune', ref('Book', 2)]] } },
    'Book#2': { title: 'Dune', borrower: ref('Member', 3) },
    'Member#3': { name: 'Asha', books: list(ref('Book', 2)) },
  });
  assert.deepEqual(events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['true', 'false']);
});

test('the expense splitter: a class with only a field has no constructor call', async () => {
  const { lines, fields } = await design('splitter.js');
  assert.deepEqual(lines, [
    'main creates Person#1',
    'main → Person#1.constructor',
    'main creates Person#2',
    'main → Person#2.constructor',
    'main creates Group#3',
    'main creates Expense#4',
    'main → Expense#4.constructor',
    'main → Group#3.add',
    'main → Group#3.owes',
    'Group#3 → Expense#4.shareOf',
  ]);
  assert.deepEqual(fields['Expense#4'], { payer: ref('Person', 1), amount: 300, among: list(ref('Person', 1), ref('Person', 2)) });
  assert.deepEqual(fields['Group#3'], { expenses: list(ref('Expense', 4)) });
});

test('two threads lose an update, on the same step for the same seed', async () => {
  const a = await design('race.js', 1);
  const b = await design('race.js', 1);
  assert.equal(JSON.stringify(a.events), JSON.stringify(b.events), 'the same seed gives the same run');
  // worked out by hand from the log: thread 1 adds 1 and 2; thread 2 reads 2 and writes 3, then reads 3 and
  // writes 4; thread 1 reads 4 and writes 5; thread 2 had read 4 too, and writes 5 over it
  assert.deepEqual(a.d.races.map((r) => ({ seq: r.seq, obj: r.obj, field: r.field, thread: r.thread, race: r.race, line: r.at.line })), [
    { seq: 56, obj: 1, field: 'count', thread: 2, race: { with: 1, read: 4, now: 5 }, line: 7 },
  ]);
  assert.deepEqual(a.events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['5']);
  assert.deepEqual(a.d.threads, [0, 1, 2]);
  // each thread's calls are its own lane
  assert.deepEqual([...new Set(a.d.calls.map((c) => c.thread))].sort(), [1, 2]);
  // a different seed interleaves differently, and is just as repeatable
  const c = await design('race.js', 3);
  assert.deepEqual(c.d.races.map((r) => [r.seq, r.thread, r.race]), [[48, 2, { with: 1, read: 1, now: 4 }]]);
  assert.deepEqual(c.events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['3']);
});

test('a lock makes the same two threads add up to 6, with no race', async () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const { d, events } = await design('locked.js', seed);
    assert.deepEqual(d.races, [], `seed ${seed}`);
    assert.deepEqual(events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['6'], `seed ${seed}`);
    assert.ok(events.some((e) => e.kind === 'thread.switch' && e.data.reason === 'blocked'), `seed ${seed}: a thread waited for the lock`);
  }
});

test('threads: deadlock, a failing thread, join results, callbacks run at once', async () => {
  const printed = async (src) => (await run(src)).filter((e) => e.kind === 'console' || e.kind === 'error').map((e) => (e.kind === 'error' ? `${e.data.name}: ${e.data.message}` : e.data.text));
  // two locks taken in opposite orders, each thread holding one before it asks for the other: whatever the seed, every thread waits
  const deadlock = `import { spawn, join, Lock } from 'nexora:threads'
const a = new Lock(), b = new Lock()
let aHeld = false, bHeld = false, spins = 0
function one() { a.acquire(); aHeld = true; while (!bHeld) { spins++ } b.acquire() }
function two() { b.acquire(); bHeld = true; while (!aHeld) { spins++ } a.acquire() }
join(spawn(one), spawn(two))`;
  for (const seed of [1, 2, 3]) {
    const events = await run(deadlock, seed);
    assert.deepEqual(events.filter((e) => e.kind === 'error').map((e) => e.data.message), ['Deadlock: every thread is waiting for another'], `seed ${seed}`);
  }
  // join gives each thread's result, and a thread's error at the join
  assert.deepEqual(await printed(`import { spawn, join } from 'nexora:threads'
function square(n) { return n * n }
console.log(join(spawn(square, 3), spawn(square, 4)).join(','))
function boom() { throw new RangeError('no') }
try { join(spawn(boom)) } catch (e) { console.log('caught ' + e.name) }`), ['9,16', 'RangeError: no', 'caught RangeError']);
  // a callback a built-in runs (map) runs at once, and still works
  assert.deepEqual(await printed(`import { spawn, join } from 'nexora:threads'
function double(x) { return x * 2 }
function work() { return [1, 2, 3].map(double).join(' ') }
console.log(join(spawn(work)))`), ['2 4 6']);
});

test('without nexora:threads nothing pauses, and objects are still followed', async () => {
  const events = await run('class A { n = 1; bump() { this.n++; this.n += 2 } }\nconst a = new A()\na.bump()\nconsole.log(a.n)');
  assert.ok(!events.some((e) => e.kind === 'thread.switch'));
  assert.deepEqual(events.filter((e) => e.kind === 'obj.field').map((e) => e.data.value), [1, 2, 4]);
  assert.deepEqual(events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['4']);
});

test('TypeScript runs live with its types stripped, every line in place (spike S12: sucrase)', async () => {
  const { jsrun } = await load('engines/jsrun/host.ts');
  const start = async (files, entry) => {
    const e = jsrun();
    await e.start({ engine: 'jsrun', engineVersion: '1.2.0', seed: 1, knobs: {}, actions: [], inputs: { entry, files } });
    const events = e.events();
    e.stop();
    return events;
  };
  const lot = [
    'export enum Size { Small, Large }',
    'interface Parkable { plate: string }',
    'export class Lot {',
    '  private taken: string[] = []',
    '  constructor(private readonly count: number) {}',
    '  park(v: Parkable): boolean {',
    '    if (this.taken.length >= this.count) return false',
    '    this.taken.push(v.plate)',
    '    return true',
    '  }',
    '  free(): number { return this.count - this.taken.length }',
    '}',
    '',
  ].join('\n');
  const main = "import { Lot } from './lot'\nimport type { Car } from './car.js'\nconst lot: Lot = new Lot(2)\nconst car: Car = { plate: 'KA01' }\nconsole.log(lot.park(car), lot.free())\n";
  const events = await start({ 'main.ts': main, 'lot.ts': lot, 'car.ts': 'export interface Car { plate: string }\n', 'types.d.ts': 'declare const x: number\n' }, 'main.ts');
  assert.ok(!events.some((e) => e.kind === 'error'), JSON.stringify(events.filter((e) => e.kind === 'error')));
  assert.deepEqual(events.filter((e) => e.kind === 'console').map((e) => e.data.text), ['true 1']);
  // the parameter property and the field are the object's fields, at their own lines
  const fields = events.filter((e) => e.kind === 'obj.field').map((e) => `${e.data.field}@${e.at.file}:${e.at.line}`);
  assert.deepEqual(fields.slice(0, 2), ['taken@lot.ts:4', 'count@lot.ts:5']);
  // each method's call is at its own line in the TypeScript file
  const calls = Object.fromEntries(events.filter((e) => e.kind === 'call.enter' && e.data.obj).map((e) => [e.data.fn, e.at.line]));
  assert.deepEqual(calls, { constructor: 5, park: 6, free: 11 });
  const lines = new Set(events.filter((e) => e.kind === 'code.line' && e.at.file === 'lot.ts').map((e) => e.at.line));
  for (const l of [7, 8, 9, 11]) assert.ok(lines.has(l), `line ${l} ran`);
  // a TypeScript syntax error is reported where it is
  const bad = await start({ 'main.ts': 'const a: number = 1\nconst b: = 2\n' }, 'main.ts');
  const err = bad.find((e) => e.kind === 'error');
  assert.ok(err && err.data.name === 'SyntaxError');
  assert.equal(err.at.line, 2);
});
