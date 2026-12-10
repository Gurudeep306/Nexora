'use strict';
/*
  The code design view's design checks and the change request (phase P44,
  steps 5 and 6; FEATURES.md B19 and B11).

  Each check has a project that triggers it and one that doesn't, in
  tests/fixtures/engineering/design/checks/; the answers below were checked
  by hand against those files (class, method and line). The change request
  is one requirement ("add a weekend rate") made on two designs of the same
  parking lot: the tangled one must open up two existing classes, the one
  with a pricing interface opens none.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const FIX = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'design');
const load = (f) => import(pathToFileURL(path.join(ENG, f)).href);
const grammars = () => import(pathToFileURL(path.join(__dirname, 'helpers', 'map-grammars.mjs')).href).then((m) => m.nodeGrammars());

function filesOf(dir) {
  const out = {};
  for (const f of fs.readdirSync(dir).sort()) out[f] = fs.readFileSync(path.join(dir, f), 'utf8');
  return out;
}

async function designOf(dir) {
  const { ProjectMap } = await load('engines/map/core/map.ts');
  const files = filesOf(dir);
  return { files, design: (await ProjectMap.read({ files }, grammars())).design() };
}

async function check(name, options) {
  const { checkDesign } = await load('design/smells.ts');
  return checkDesign((await designOf(path.join(FIX, 'checks', name))).design, options);
}

/** a finding as a line a person can check: check, methods or classes, values */
const brief = (f) => `${f.check} ${f.methods.length ? f.methods.join(',') : f.classes.map((c) => c.split('#')[1]).join(',')} ${f.at.map((a) => `${a.file}:${a.line}`).join(',')}`;

test('every check names its Module 13 lesson, its source and its three messages', async () => {
  const { CHECKS } = await load('design/smells.ts');
  const en = JSON.parse(fs.readFileSync(path.join(ENG, 'i18n', 'en.json'), 'utf8'));
  assert.deepEqual(CHECKS.map((c) => c.id), ['too-many-jobs', 'cycle', 'hub-churn', 'broken-promise', 'long-chain']);
  for (const c of CHECKS) {
    assert.match(c.lesson, /^13-\d{2}$/, c.id);
    assert.ok(c.source.length > 10, c.id);
    for (const k of ['title', 'why', 'fix']) assert.ok(en[`eng.ui.code-design.check.${c.id}.${k}`], `${c.id}.${k}`);
  }
});

test('too many jobs: a shop that keeps a cart and sends email, not a cart', async () => {
  const yes = await check('jobs-yes');
  assert.deepEqual(yes.map(brief), ['too-many-jobs Shop.addItem,Shop.removeItem,Shop.total,Shop.sendReceipt,Shop.sendReminder shop.ts:1']);
  assert.deepEqual(yes[0].groups, [
    { methods: ['addItem', 'removeItem', 'total'], fields: ['items', 'prices'], callers: ['Checkout'] },
    { methods: ['sendReceipt', 'sendReminder'], fields: ['outbox', 'sender'], callers: ['Reminders'] },
  ]);
  assert.deepEqual(yes[0].values, { cls: 'Shop', jobs: 2 });
  // describe() joins count() and total() by calling them: one job
  assert.deepEqual(await check('jobs-no'), []);
});

test('cycles: customer and order hold each other (TypeScript and Java); an order that only holds its customer is fine', async () => {
  const ts = await check('cycle-yes');
  assert.deepEqual(ts.map(brief), ['cycle Customer,Order customer.ts:4,order.ts:4']);
  assert.deepEqual(ts[0].loop, ['Customer', 'Order', 'Customer']);
  const java = await check('cycle-java');
  assert.deepEqual(java.map(brief), ['cycle Customer,Order Customer.java:5,Order.java:2']);
  assert.deepEqual(await check('cycle-no'), []);
});

test('hub with churn: needs both many dependants and many changes, and the change counts', async () => {
  const hub = await check('hub', { churn: { 'money.ts': 9 } });
  assert.deepEqual(hub.map(brief), ['hub-churn Money,Cart,Invoice,Refund,Wallet money.ts:1']);
  assert.deepEqual(hub[0].values, { cls: 'Money', users: 4, changes: 9 });
  assert.deepEqual(await check('hub', { churn: { 'money.ts': 2 } }), [], 'a stable hub is fine');
  assert.deepEqual(await check('hub'), [], 'silent without Git history');
  assert.deepEqual(await check('hub', { churn: { 'money.ts': 9 }, hubMin: 5 }), [], 'four dependants is under a bar of five');
});

test('broken promises: a square that changes its height, a penguin that refuses to fly (and Python)', async () => {
  const yes = await check('promise-yes');
  assert.deepEqual(yes.map(brief), ['broken-promise Penguin.fly,Bird.fly birds.ts:10', 'broken-promise Square.setWidth,Rectangle.setWidth shapes.ts:19']);
  assert.equal(yes[0].values.how, 'refuses');
  assert.deepEqual([yes[1].values.how, yes[1].values.field], ['writes', 'height']);
  const py = await check('promise-py');
  assert.deepEqual(py.map(brief), ['broken-promise Square.set_width,Rectangle.set_width shapes.py:14']);
  // a banner that only changes the width it was asked to, and birds that each move their own way
  assert.deepEqual(await check('promise-no'), []);
});

test('a subclass that assigns its parent\'s field does not get a field of its own', async () => {
  const { design } = await designOf(path.join(FIX, 'checks', 'promise-yes'));
  const square = design.classes.find((c) => c.name === 'Square');
  assert.deepEqual(square.fields, []);
  assert.deepEqual(square.methods[0].writes, ['height', 'width']);
});

test('long chains: reaching through two objects (TypeScript and C++); one hop, or a value\'s own methods, is fine', async () => {
  const yes = await check('chain-yes');
  assert.deepEqual(yes.map(brief), ['long-chain Shipping.label shipping.ts:7', 'long-chain Shipping.city shipping.ts:11']);
  assert.deepEqual(yes.map((f) => f.values.chain), ['this.order.customer.address.line()', 'o.buyer().home().city()']);
  assert.deepEqual((await check('chain-cpp')).map(brief), ['long-chain Shipping.label shipping.h:26']);
  assert.deepEqual(await check('chain-no'), []);
});

test('every finding\'s messages read in full, with no missing value', async () => {
  const { createT } = await load('i18n/t.ts');
  const en = JSON.parse(fs.readFileSync(path.join(ENG, 'i18n', 'en.json'), 'utf8'));
  const missing = [];
  const t = createT({ lang: 'en', catalogs: { en }, onMissing: (id) => missing.push(id) });
  const all = [
    ...(await check('jobs-yes')), ...(await check('cycle-yes')), ...(await check('hub', { churn: { 'money.ts': 9 } })),
    ...(await check('promise-yes')), ...(await check('chain-yes')),
  ];
  const titles = all.map((f) => t(`eng.ui.code-design.check.${f.check}.title`, f.values));
  for (const f of all) for (const k of ['why', 'fix']) assert.doesNotMatch(t(`eng.ui.code-design.check.${f.check}.${k}`, f.values), /[{}]/);
  assert.deepEqual(missing, []);
  assert.deepEqual(titles, [
    'Shop does 2 separate jobs',
    'Customer → Order → Customer depend on each other in a loop',
    '4 classes depend on Money, and its file changed 9 times',
    'Penguin.fly refuses what Bird.fly promised',
    'Square.setWidth also changes height, which Rectangle.setWidth leaves alone',
    'Shipping.label reaches through other objects: this.order.customer.address.line()',
    'Shipping.city reaches through other objects: o.buyer().home().city()',
  ]);
});

test('the change request: a weekend rate opens two classes in the tangled design and none behind an interface', async () => {
  const { footprint } = await load('design/smells.ts');
  const run = async (name) => footprint(await designOf(path.join(FIX, 'change', name, 'before')), await designOf(path.join(FIX, 'change', name, 'after')));
  const tangled = await run('tangled');
  assert.deepEqual(tangled.files, [
    { file: 'lot.ts', removed: [4], added: [4, 7] },
    { file: 'receipt.ts', removed: [2, 4], added: [2, 4] },
  ]);
  assert.deepEqual(tangled.classes, ['Lot', 'Receipt']);
  assert.deepEqual(tangled.methods, ['Lot.leave', 'Receipt.print']);
  assert.deepEqual(tangled.existing, { classes: ['Lot', 'Receipt'], methods: ['Lot.leave', 'Receipt.print'] });
  assert.equal(tangled.lines, 7);

  const split = await run('split');
  assert.deepEqual(split.files, [
    { file: 'setup.ts', removed: [4, 5], added: [3, 5, 6, 7] },
    { file: 'weekend.ts', removed: [], added: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] },
  ]);
  assert.deepEqual(split.classes, ['Weekend']);
  assert.deepEqual(split.existing, { classes: [], methods: [] });
});

test('the change request: a line put inside a method lights that method on both sides', async () => {
  const { footprint } = await load('design/smells.ts');
  const { ProjectMap } = await load('engines/map/core/map.ts');
  const before = { 'a.ts': 'export class A {\n  run(): number {\n    let x = 1\n    return x\n  }\n\n  other(): void {}\n}\n' };
  const after = { 'a.ts': 'export class A {\n  run(): number {\n    let x = 1\n    x = x + 1\n    return x\n  }\n\n  other(): void {}\n}\n' };
  const side = async (files) => ({ files, design: (await ProjectMap.read({ files }, grammars())).design() });
  const fp = footprint(await side(before), await side(after));
  assert.deepEqual(fp.files, [{ file: 'a.ts', removed: [], added: [4] }]);
  assert.deepEqual(fp.methods, ['A.run']);
  // and taking it out again lights it on the code after
  const back = footprint(await side(after), await side(before));
  assert.deepEqual(back.files, [{ file: 'a.ts', removed: [4], added: [] }]);
  assert.deepEqual(back.methods, ['A.run']);
});
