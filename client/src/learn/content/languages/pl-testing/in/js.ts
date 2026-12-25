import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Testing in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-test-guard': prog`
// version 1                       @start
function cost(weight) {
  if (weight <= 500) return 40  // @v1,fix
  if (weight <= 2000) return 70
  return 100
}

// version 2: one line differs
  if (weight < 500) return 40   // @change,run,miss

// the tests
check(cost(100), 40)
check(cost(middle), want)
check(cost(3000), 100)
`,
    'pl-test-edges': prog`
// limit is {=limit}                   @start
const upTo = (w) =>                 // @start
  w <= limit ? 40 : 70

const below = (w) =>
  w < limit ? 40 : 70               // @differ

for (let d = -2; d <= 2; d++) {
  const w = limit + d
  check(below(w), upTo(w))          // @same
}
// keep: limit, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests                                                  @start
check(plural(3, 'pen'), '3 pens')                      // @red1
check(plural(5, 'pen'), '5 pens')                      // @red2
check(plural(1, 'pen'), '1 pen')                       // @red3

// round 1
return '3 pens'                                        // @green1,tidy1
// round 2
return ${BT}${'$'}{n} ${'$'}{word}s${BT}               // @green2
// round 3
if (n === 1) return ${BT}${'$'}{n} ${'$'}{word}${BT}   // @green3
return ${BT}${'$'}{n} ${'$'}{word}s${BT}
// tidied
const ending = n === 1 ? '' : 's'                      // @tidy3
return ${BT}${'$'}{n} ${'$'}{word}${'$'}{ending}${BT}  // @done
`,
    'pl-test-fresh': prog`
const cart = []        // @shared,why

test('one', () => {
  cart.push(40, 20)    // @one
  check(sum(cart), 60) // @one-check
})
test('two', () => {
  cart.push(5)         // @two
  check(sum(cart), 5)  // @two-check
})
@@ own
test('one', () => {
  const cart = []      // @own,fresh
  cart.push(40, 20)    // @one
  check(sum(cart), 60) // @one-check
})
test('two', () => {
  const cart = []      // @own,fresh
  cart.push(5)         // @two
  check(sum(cart), 5)  // @two-check
})
`,
    'pl-test-tool': {
      code: prog`
import test from 'node:test'   // @start,find

test('small', () => {          // @small
  assert.equal(cost(100), 40)
})
test('edge', () => {           // @edge
  assert.equal(cost(500), 40)  // @report
})
test('large', () => {          // @large
  assert.equal(cost(3000), 100)
})
`,
      words: {
        tool: 'node --test',
        tests: 'prices.test.mjs',
        code: 'prices.mjs',
        small: 'small',
        edge: 'edge',
        large: 'large',
        finds: 'Node opens every file named ….test.mjs. Each call of test() is one test.',
        report: 'The report: 70 !== 40, and then pass 2, fail 1.',
      },
    },
  },
  syntax: {
    check: [
      'import ',
      ['assert', 'Node’s own checks'],
      ' from ',
      ["'node:assert/strict'", 'strict: 40 and "40" are different'],
      '\n\n',
      ['assert.equal', 'stops with an error if the two differ'],
      '(',
      ['cost(500)', 'what the program gives'],
      ', ',
      ['40', 'what it should give'],
      ')',
    ],
    sweep: [
      'for (let n = 0; ',
      ['n <= 1000', 'every number from 0 to 1000'],
      '; n++) {\n  assert.equal(',
      ['quick(n)', 'the new, clever way'],
      ', ',
      ['slow(n)', 'the old way you trust'],
      ', ',
      ["'at ' + n", 'which number it was'],
      ')\n}',
    ],
    texts: ['assert.equal(', ["plural(1, 'pen')", 'the text it gives'], ', ', ["'1 pen'", 'the text you want, written out'], ')'],
    setup: [
      'let cart\n\n',
      ['beforeEach', 'runs this before every test'],
      '(() => {\n  ',
      ['cart = []', 'a new, empty list each time'],
      '\n})\n\ntest(',
      ["'total'", 'the name in the report'],
      ', () => {\n  ',
      ['cart.push(40)', 'this test’s own cart'],
      '\n})',
    ],
    tool: [
      ['test', 'from node:test: one test'],
      '(',
      ["'edge'", 'its name in the report'],
      ', () => {\n  ',
      ['assert.equal', 'compares, and shows both if they differ'],
      '(cost(500), 40)\n})',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert.equal(cost(500), 40)
`,
      rows: {
        check: { code: 'assert.equal(x, y)', look: 'assert.equal' },
        after: { code: 'AssertionError', look: 'AssertionError' },
        off: { code: 'no', look: 'no' },
      },
    },
    sweep: {
      code: prog`
for (let n = 0; n <= 1000; n++) {
  assert.equal(quick(n), slow(n))
}
`,
      rows: {
        loop: { code: 'for (let n = 0; …)', look: 'for (;;)' },
        tool: { code: 'fast-check', look: 'fast-check' },
      },
    },
    texts: {
      code: prog`
assert.equal(plural(1, 'pen'), '1 pen')
`,
      rows: {
        equal: { code: 'a === b', look: '===', means: 'text' },
        sign: {
          code: 'a == b: same, after converting?',
          look: '==?',
          means: 'loose',
          note: '`5 == "5"` is true. That is why everyone writes `===`.',
        },
      },
    },
    setup: {
      code: prog`
beforeEach(() => {
  cart = []
})
`,
      rows: {
        before: { code: 'beforeEach(…)', look: 'beforeEach' },
        order: { code: 'as written', look: 'written', note: 'Test files run side by side, though.' },
      },
    },
    tool: {
      code: prog`
import test from 'node:test'
import assert from 'node:assert/strict'

test('edge', () => {
  assert.equal(cost(500), 40)
})
`,
      rows: {
        comes: { code: 'node:test', look: 'node:test' },
        often: { code: 'Vitest', look: 'Vitest', note: 'Older projects use Jest. Both read almost the same.' },
        run: { code: 'node --test', look: 'node --test' },
        find: { code: "test('…', …)", look: 'test()' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
function cost(weight) {
  if (weight < 500) return 40
  if (weight <= 2000) return 70
  return 100
}

function check(weight, want) {
  const got = cost(weight)
  console.log(got === want ? 'ok' : 'FAIL', weight)
}

check(100, 40)
check(500, 40)
check(3000, 100)
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
const cost = (weight) => (weight < 500 ? 40 : 70)

const tests = [[1, 40], [250, 40], [499, 40], [501, 70], [900, 70]]
let failed = 0
for (const [weight, want] of tests) {
  if (cost(weight) !== want) failed += 1
}
console.log('failed:', failed)
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
function plural(n, word) {
  const ending = n > 1 ? 's' : ''
  return ${BT}${'$'}{n} ${'$'}{word}${'$'}{ending}${BT}
}

console.log(plural(3, 'pen'))
console.log(plural(1, 'pen'))
console.log(plural(0, 'pen'))
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
const cart = []

function testTotal() {
  cart.push(40)
  cart.push(20)
  let total = 0
  for (const price of cart) total += price
  console.log('total', total)
}

testTotal()
testTotal()
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
function cost(weight) {
  if (weight <= 500) return 40
  if (weight < 2000) return 70
  return 100
}

const tests = [[100, 40], [2000, 70], [3000, 100]]
let passed = 0
for (const [weight, want] of tests) {
  if (cost(weight) === want) passed += 1
  else console.log('FAIL', weight)
}
console.log(passed, 'of', tests.length, 'passed')
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
const assert = require('node:assert/strict')

function cost(weight) {
  if (weight <= 500) return 40
  if (weight < 2000) return 70
  return 100
}

assert.equal(cost(2000), 70, '2000 g is still medium')
console.log('all fine')
`,
      line: 5,
      kind: 'runtime',
      shows: 'AssertionError [ERR_ASSERTION]: 2000 g is still medium\n\n100 !== 70\n\n    at main.js:9:8\n',
      match: '2000 g is still medium',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
const assert = require('node:assert/strict')

function cost(weight) {
  if (weight <= 500) return 40
  if (weight <= 2000) return 70
  return 100
}

assert.equal(cost(2000), 70, '2000 g is still medium')
console.log('all fine')
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
function show(marks) {
  let sum = 0
  for (const mark of marks) sum += mark
  console.log('average', sum / marks.length)
}

show([80, 90])
show([])
`,
      line: 4,
      kind: 'wrong',
      shows: 'average 85\naverage NaN\n',
      why: 'With no marks it is 0 / 0, which is `NaN` in JavaScript, “not a number”, and nothing stops. The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
function show(marks) {
  let sum = 0
  for (const mark of marks) sum += mark
  if (marks.length === 0) console.log('no marks')
  else console.log('average', sum / marks.length)
}

show([80, 90])
show([])
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
function plural(n, word) {
  return ${BT}${'$'}{n} ${'$'}{word}s${BT}
}

const got = plural(1, 'pen')
const want = plural(1, 'pen')
console.log(got === want ? 'ok' : ${BT}FAIL: ${'$'}{got}, not ${'$'}{want}${BT})
`,
      line: 6,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
function plural(n, word) {
  return ${BT}${'$'}{n} ${'$'}{word}s${BT}
}

const got = plural(1, 'pen')
const want = '1 pen'
console.log(got === want ? 'ok' : ${BT}FAIL: ${'$'}{got}, not ${'$'}{want}${BT})
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: 'const limits = [500, 2000]',
      lines: [
        'for (const limit of limits) {',
        '  for (let step = {{-1|0}}; step <= 1; step++) {',
        '    console.log({{limit + step|limit * step}})',
      ],
      after: '  }\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: 'const sum = (list) => list.reduce((a, b) => a + b, 0)',
      lines: [
        'const cart = {{[]|[60]}}',
        'cart.push(40)',
        'cart.push(20)',
        'const total = {{sum(cart)|cart.length}}',
        "console.log(total === 60 ? 'ok' : 'FAIL')",
      ],
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: 'const numbers = require(\'fs\').readFileSync(0, \'utf8\').trim().split(/\\s+/).map(Number)\n\n// your code here\n',
      idiom: 'Always `!==`, never `!=`: the short one converts types before it compares.',
    },
    differ: {
      starter: prog`
function slow(n) {
  let digits = 1
  while (n >= 10) {
    n = Math.floor(n / 10)
    digits += 1
  }
  return digits
}

function quick(n) {
  if (n < 10) return 1
  if (n < 100) return 2
  if (n <= 1000) return 3
  return 4
}

const top = Number(require('fs').readFileSync(0, 'utf8'))
// your code here
`,
      idiom: 'A small function with `return n` inside the loop needs no `answer` and no `break`.',
    },
    ago: {
      starter: 'function ago(minutes) {\n  return \'just now\'    // your code here\n}\n\nfor (const word of require(\'fs\').readFileSync(0, \'utf8\').trim().split(/\\s+/)) {\n  console.log(ago(Number(word)))\n}\n',
      idiom: 'The language can do this itself: look up `Intl.RelativeTimeFormat`. It knows the plurals of many languages.',
    },
    carts: {
      starter: 'const words = require(\'fs\').readFileSync(0, \'utf8\').trim().split(/\\s+/)\n\nlet total = 0\nfor (const word of words) {\n  // your code here\n}\n',
      idiom: 'A `switch (word)` with two cases and a `default` says the same.',
    },
    report: {
      starter: 'const words = require(\'fs\').readFileSync(0, \'utf8\').trim().split(/\\s+/)\n\n// your code here\n',
      idiom: 'Destructuring, `const [name, got, want] = …`, gives each piece a name of its own.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'prices.test.mjs', code: prog`
import test from 'node:test'
import assert from 'node:assert/strict'
import { cost } from './prices.mjs'

test('small', () => {
  assert.equal(cost(100), 40)
})

test('edge', () => {
  assert.equal(cost(500), 40)
})

test('large', () => {
  assert.equal(cost(3000), 100)
})
` },
        { name: 'prices.mjs', code: prog`
export function cost(weight) {
  if (weight < 500) return 40
  if (weight <= 2000) return 70
  return 100
}
` },
      ],
      run: [
        { cmd: 'node --test --test-reporter=spec', out: '✔ small (…ms)\n✖ edge (…ms)\n✔ large (…ms)\nℹ tests 3\n…\nℹ pass 2\nℹ fail 1\n…\n✖ failing tests:\n\ntest at prices.test.mjs:9:1\n✖ edge (…ms)\n  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:\n…\n  70 !== 40\n…\n', fails: true },
      ],
    },
  },
}
export default pack
