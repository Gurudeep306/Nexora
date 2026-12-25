import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Testing: a row of tests over three versions; two versions that differ in one
 * place; the ring of test, code, tidy; two tests and one cart; a test tool at
 * work. Function and file names are the reader's own (`words`).
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── The same tests, version after version ───────────── */

const right = (w: number) => (w <= 500 ? 40 : w <= 2000 ? 70 : 100)
const rewritten = (w: number) => (w < 500 ? 40 : w <= 2000 ? 70 : 100)

export const guard: Algorithm = {
  id: 'pl-test-guard',
  title: 'Three tests, three versions',
  blurb: 'The tests stay the same while the program changes.',
  legend: { removed: 'wrong answer' },
  inputs: [{ name: 'middle', label: 'Middle test (grams)', type: 'number', default: '500', min: 1, max: 1999 }],
  random: () => ({ middle: String([500, 500, 499, 501, rint(200, 1500)][rint(0, 4)]) }),
  code: {},
  run: (inp) => {
    const m = num(inp.middle, 500, 1, 1999)
    const asks = [100, m, 3000]
    return trace((t) => {
      const G = t.grid('tests', asks.map(() => ['', '', '']), { rowLabels: asks.map((w) => `${w} g: ${right(w)}`), colLabels: ['v1', 'v2', 'v3'] })
      const run = (col: number, f: (w: number) => number) => {
        asks.forEach((w, r) => {
          const ok = f(w) === right(w)
          G.set(r, col, ok ? 'ok' : f(w))
          // The wrong answer stays marked to the end: it is what the picture is about.
          if (!ok) G.role(r, col, 'removed')
        })
      }
      t.step('start', 'Three tests. Each has a weight, and the price it must give.')
      run(0, right)
      t.step('v1', 'Version 1 is right for all three.')
      t.step('change', 'Months later, the program is rewritten. The tests are still there.')
      const caught = m === 500
      t.ask({ q: 'What do the tests say about version 2?', answer: caught ? 'One fails' : 'All pass', wrong: [caught ? 'All pass' : 'One fails', 'All fail'], why: caught ? 'Only the price for exactly 500 has changed.' : 'The price for exactly 500 has changed, and no test asks for it.' })
      run(1, rewritten)
      if (caught) {
        t.step('run', `500 g now costs ${rewritten(500)} instead of ${right(500)}. The test noticed before a customer did.`)
        run(2, right)
        t.step('fix', 'Repaired, and all three run again. Nothing else broke.')
      } else {
        t.step('run', 'All pass. And yet version 2 is wrong: 500 g costs 70 instead of 40.')
        t.step('miss', 'No test asked for 500. Green means: right in these three cases.')
      }
    })
  },
}

/* ───────────── Two versions, one difference ───────────── */

export const edges: Algorithm = {
  id: 'pl-test-edges',
  title: 'Up to, or below?',
  blurb: 'Two versions of the same rule, asked for five weights around the limit.',
  legend: { active: 'being asked', removed: 'they differ here' },
  inputs: [{ name: 'limit', label: 'Limit (grams)', type: 'number', default: '500', min: 3, max: 9000 }],
  random: () => ({ limit: String(rint(1, 40) * 50) }),
  code: {},
  run: (inp) => {
    const limit = num(inp.limit, 500, 3, 9000)
    const at = [-2, -1, 0, 1, 2].map((d) => limit + d)
    return trace((t) => {
      const G = t.grid('both', [at.map(() => ''), at.map(() => '')], { rowLabels: ['up to', 'below'], colLabels: at.map(String), dense: true })
      t.step('start', `One version says "up to ${limit}", the other "below ${limit}". Do they ever disagree?`, { limit })
      at.forEach((w, c) => {
        G.keep('removed')
        const a = w <= limit ? 40 : 70
        const b = w < limit ? 40 : 70
        if (w === limit) t.ask({ q: `Now ${limit}. "up to" says 40. And "below"?`, answer: '70', wrong: ['40'] })
        G.set(0, c, a)
        G.set(1, c, b)
        G.role(1, c, a === b ? 'active' : 'removed')
        t.step(a === b ? 'same' : 'differ', a === b ? `${w}: both say ${a}.` : `${w}: ${a} and ${b}. Here is the difference.`, { limit, weight: w })
      })
      G.keep('removed')
      t.step('done', `One weight out of thousands. So test ${limit}, and its neighbour on each side.`, { limit })
    })
  },
}

/* ───────────── Test, code, tidy ───────────── */

export const ring: Algorithm = {
  id: 'pl-test-ring',
  title: 'Red, green, tidy',
  blurb: 'A test that fails, code that makes it pass, and a look back.',
  legend: { active: 'now', removed: 'the new test fails', pick: 'all tests pass' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const R = t.loop('ring', {
        parts: [
          { id: 'red', text: 'write a test', job: 'red' },
          { id: 'green', text: 'make it pass', job: 'green' },
          { id: 'tidy', text: 'tidy up', job: 'tidy' },
        ],
        before: 'an idea',
        after: 'finished',
        counter: 'tests',
        yes: 'it fails',
        jumps: [{ from: 'red', to: 'out', label: 'no more ideas' }],
      })
      R.go('in').count(0)
      t.step('start', 'The idea: plural(3, "pen") gives "3 pens". Not a line of it is written.')
      R.pass(1).go('red', 'removed').count(1)
      t.step('red1', 'First the test. It fails, of course: there is no plural yet.')
      R.go('green', 'pick')
      t.step('green1', 'The least that passes: always give back "3 pens". Really!')
      R.go('tidy')
      t.step('tidy1', 'Nothing to tidy yet.')
      t.ask({ q: 'Which number shows that it is not finished?', answer: '5', wrong: ['3'], why: 'It would answer "3 pens" to five as well.' })
      R.pass(2).go('red', 'removed').count(2)
      t.step('red2', 'The next test: 5 pens. The answer is "3 pens". Red.')
      R.go('green', 'pick')
      t.step('green2', 'Now the number and the word come from outside. Both tests pass.')
      R.pass(3).go('red', 'removed').count(3)
      t.step('red3', 'What about one? It says "1 pens". Red.')
      R.go('green', 'pick')
      t.step('green3', 'A special case for 1. All three pass.')
      R.go('tidy')
      t.step('tidy3', 'Two lines build nearly the same text. One is enough, and the tests still pass.')
      R.go('out')
      t.step('done', 'No more ideas, so it is finished: small, right, and guarded by three tests.')
    }),
}

/* ───────────── Two tests, one cart ───────────── */

export const fresh: Algorithm = {
  id: 'pl-test-fresh',
  title: 'Two tests and a cart',
  blurb: 'First they share one cart. Then each gets its own.',
  legend: { active: 'just put in', removed: 'failed' },
  inputs: [{ name: 'first', label: 'Which test goes first?', type: 'number', default: '1', min: 1, max: 2 }],
  random: () => ({ first: String(rint(1, 2)) }),
  code: {},
  run: (inp) => {
    const two = [
      { name: 'Test 1', step: 'one', put: [40, 20] },
      { name: 'Test 2', step: 'two', put: [5] },
    ]
    const order = num(inp.first, 1, 1, 2) === 1 ? two : [two[1], two[0]]
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
    return trace((t) => {
      // Three places, drawn empty as well: the cart itself is what the picture is about.
      const cart = (id: string, label: string) => t.grid(id, [['', '', '']], { label })
      let C = cart('cart', 'one cart for both')
      const G = t.grid('results', two.map(() => ['', '']), { rowLabels: two.map((x) => `${x.name}: wants ${sum(x.put)}`), colLabels: ['shared', 'own'], dense: true })
      t.step('shared', 'Two tests, and one cart that both of them use.')
      let inCart: number[] = []
      const run = (x: (typeof two)[number], col: number, ask: boolean) => {
        C.clear()
        x.put.forEach((v) => {
          C.set(0, inCart.length, v)
          C.role(0, inCart.length, 'active')
          inCart.push(v)
        })
        t.step(x.step, `${x.name} puts in ${x.put.join(' and ')}.`)
        const got = sum(inCart)
        const want = sum(x.put)
        if (ask) t.ask({ q: `${x.name} wants ${want}. What is the total in the cart?`, answer: String(got), wrong: [String(want), '0'] })
        C.clear()
        const r = two.indexOf(x)
        G.set(r, col, got === want ? 'ok' : got)
        if (got !== want) G.role(r, col, 'removed')
        t.step(`${x.step}-check`, got === want ? `The total is ${got}. ${x.name} passes.` : `The total is ${got}, not ${want}: the other test’s prices are still in it.`)
      }
      run(order[0], 0, false)
      run(order[1], 0, true)
      C.clear()
      t.step('why', `Nothing is wrong with ${order[1].name}. It only ran second.`)
      order.forEach((x, i) => {
        t.drop(C)
        C = cart(`own${i}`, `a new cart for ${x.name}`)
        inCart = []
        if (i === 0) t.step('own', 'So the line moves: each test begins with an empty cart of its own.')
        run(x, 1, false)
      })
      C.clear()
      t.step('fresh', 'Now they pass in any order, together or alone.')
    })
  },
}

/* ───────────── A test tool at work ───────────── */

export const tool: Algorithm = {
  id: 'pl-test-tool',
  title: 'What a test tool does',
  blurb: 'It finds the tests, runs each one, and counts.',
  legend: { active: 'running', removed: 'failed' },
  inputs: [],
  code: {},
  run: (_inp, _lang, words = {}) => {
    const w: Record<string, string> = { tool: 'the tool', tests: 'test_prices.py', code: 'prices.py', small: 'small', edge: 'edge', large: 'large', cost: 'cost', finds: 'It looks for names that begin with test.', ...words }
    const stops = w.stops === 'yes'
    return trace((t) => {
      const F = t.files('files', [{ id: 'tool', name: 'You type' }, { id: 'tests', name: w.tests }, { id: 'code', name: w.code }])
      F.put('run', w.tool, 'tool').put('small', w.small, 'tests').put('edge', w.edge, 'tests').put('large', w.large, 'tests').put('cost', w.cost, 'code')
      t.step('start', 'The program is in one file, its tests in another.')
      F.role('run', 'active')
      t.step('find', w.finds)
      /** One test at a time: the arrows of the last one go, its result stays. */
      const run = (id: string, before?: string) => {
        F.clear()
        if (before) F.unlink('run', before).unlink(before, 'cost')
        F.link('run', id, { role: 'active' }).link(id, 'cost', { role: 'active' })
      }
      run('small')
      F.text('small', `${w.small} ✓`)
      t.step('small', `It runs ${w.small}. ${w.cost}(100) gives 40, as it should.`)
      run('edge', 'small')
      F.text('edge', `${w.edge} ✗`).role('edge', 'removed')
      t.step('edge', `${w.cost}(500) gives 70, not 40. ${w.edge} fails.`)
      t.ask({ q: `Does ${w.large} still run?`, answer: stops ? 'No' : 'Yes', wrong: [stops ? 'Yes' : 'No'], why: w.why })
      if (stops) {
        F.clear().unlink('run', 'edge').unlink('edge', 'cost').role('large', 'dim').role('edge', 'removed')
        t.step('stop', w.why ?? 'The program ends at the first failure.')
      } else {
        run('large', 'edge')
        F.text('large', `${w.large} ✓`).role('edge', 'removed')
        t.step('large', `Yes. A failure ends only its own test, so ${w.large} runs and passes.`)
      }
      F.clear().unlink('run', 'large').unlink('large', 'cost').role('edge', 'removed')
      t.step('report', w.report ?? 'The report: what was asked, what came back, what was wanted.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, guard, edges, ring, fresh, tool]
