import { trace } from '../../../engine/tracer'
import type { Algorithm, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Scope and lifetime — scopes opening and closing around a loop body, a
 * fresh local beside a static one, and Python's LEGB lookup.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Block scopes open and close ───────────── */

export const scopeBlocks: Algorithm = {
  id: 'pl-scope-blocks',
  title: 'Scopes open and close',
  blurb: 'Each block is a scope stacked on the one around it. Entering the loop body adds a scope with its own square; leaving it wipes that scope.',
  legend: { new: 'the scope just opened', write: 'a variable being set', removed: 'about to be wiped', dim: 'outer scopes' },
  inputs: [{ name: 'n', label: 'loop up to n (1 to 4)', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {
    pseudo: `
total ← 0                       // @start
for i from 1 to n:              // @loop
    square ← i * i              // @square
    total ← total + square      // @add
// leaving the body wipes square  @close
print total                     // @done`,
    c: `
int total = 0;                  // @start
for (int i = 1; i <= n; i++) {  // @loop
    int square = i * i;         // @square
    total += square;            // @add
}                               // @close
printf("%d\\n", total);          // @done`,
    java: `
int total = 0;                  // @start
for (int i = 1; i <= n; i++) {  // @loop
    int square = i * i;         // @square
    total += square;            // @add
}                               // @close
System.out.println(total);      // @done`,
    js: `
let total = 0;                  // @start
for (let i = 1; i <= n; i++) {  // @loop
  const square = i * i;         // @square
  total += square;              // @add
}                               // @close
console.log(total);             // @done`,
  },
  run: (inp) => {
    const n = num(inp.n, 3, 1, 4)
    return trace((t) => {
      const S = t.stack('scopes', 'scopes, innermost on top')
      const show = (top: Role) => {
        S.clear()
        for (let k = 0; k < S.length - 1; k++) S.role(k, 'dim')
        S.role(S.length - 1, top)
      }
      let total = 0
      S.push(`main: total = ${total}`)
      show('new')
      t.step('start', 'main\'s scope holds total. It is the outermost scope here, and it stays open the whole time.', { total })
      S.push('for: i')
      for (let i = 1; i <= n; i++) {
        S.set(S.length - 1, `for: i = ${i}`)
        show('new')
        t.step('loop', i === 1 ? 'The for loop opens a scope for its counter i. i exists only while the loop runs.' : `Next pass: i = ${i}.`, { i, total })
        const sq = i * i
        S.push(`body: square = ${sq}`)
        show('new')
        t.step('square', `Entering the body opens a new scope, and square = ${i} * ${i} = ${sq} is made in it.`, { i, square: sq, total })
        total += sq
        S.set(0, `main: total = ${total}`)
        S.clear()
        for (let k = 1; k < S.length - 1; k++) S.role(k, 'dim')
        S.role(0, 'write')
        S.role(S.length - 1, 'new')
        t.step('add', `total += square: the body finds total by looking outwards, through the for scope, to main's scope. total = ${total}.`, { i, square: sq, total })
        show('removed')
        t.step('close', `The closing brace ends the body: its scope, and square with it, is wiped.${i < n ? ' The next pass will make a new square.' : ''}`, { i, total })
        S.pop()
      }
      S.pop()
      show('new')
      t.print(String(total))
      t.step('done', `The loop is over, so its scope (and i) is gone too. Only total is left: ${total}. Using square or i here would be a compile error.`, { total })
    })
  },
}

/* ───────────── Fresh local, kept static ───────────── */

export const lifeTimes: Algorithm = {
  id: 'pl-scope-life',
  title: 'A fresh local and a kept static',
  blurb: 'tick() has a local fresh in its stack frame and a static kept outside the stack. Three calls: fresh starts at 0 every time; kept goes on counting.',
  legend: { new: 'the call running now', write: 'being changed', removed: 'about to be wiped', dim: 'waiting' },
  inputs: [{ name: 'calls', label: 'calls (1 to 4)', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ calls: String(rint(2, 4)) }),
  code: {
    pseudo: `
function tick():                // @call
    fresh ← 0                   // new in every call
    static kept ← 0             // made once, before the first call   @start
    fresh ← fresh + 1; kept ← kept + 1   // @inc
    print fresh, kept           // @print
// return: the frame and fresh are gone  @ret`,
    c: `
void tick(void) {               // @call
    int fresh = 0;
    static int kept = 0;        // @start
    fresh++; kept++;            // @inc
    printf("%d %d\\n", fresh, kept);   // @print
}                               // @ret`,
    cpp: `
void tick() {                   // @call
    int fresh = 0;
    static int kept = 0;        // @start
    fresh++; kept++;            // @inc
    std::cout << fresh << " " << kept << "\\n";   // @print
}                               // @ret`,
  },
  run: (inp) => {
    const calls = num(inp.calls, 3, 1, 4)
    return trace((t) => {
      const K = t.array('static', [0], { label: 'static: kept', dense: true })
      const S = t.stack('stack', 'call stack')
      S.push('main')
      S.role(0, 'new')
      t.step('start', 'Before main runs, kept is placed in static memory, outside the stack, and set to 0 once.', { kept: 0 })
      let kept = 0
      for (let c = 1; c <= calls; c++) {
        S.push('tick: fresh = 0')
        S.clear()
        S.role(0, 'dim')
        S.role(1, 'new')
        K.clear()
        t.step('call', `Call ${c}: a new frame for tick, with a new fresh = 0. ${c > 1 ? 'The fresh of the last call is long gone.' : ''}`, { call: c, fresh: 0, kept })
        kept++
        S.set(1, 'tick: fresh = 1')
        S.role(1, 'write')
        K.set(0, kept)
        K.role(0, 'write')
        t.step('inc', `fresh++ makes fresh 1; kept++ makes kept ${kept}.`, { call: c, fresh: 1, kept })
        t.print(`fresh 1, kept ${kept}`)
        S.role(1, 'new')
        K.clear()
        t.step('print', `Prints fresh 1, kept ${kept}.`, { call: c, fresh: 1, kept })
        S.role(1, 'removed')
        t.step('ret', `tick returns: its frame is popped and fresh is wiped. kept is not in the frame, so it survives with ${kept}.`, { call: c, kept })
        S.pop()
        S.clear()
        S.role(0, 'new')
      }
      K.role(0, 'done')
      t.step('ret', `After ${calls} call${calls === 1 ? '' : 's'}: fresh was 1 every time, and kept counted to ${kept}. Same scope (only tick can use either name), different lifetimes.`, { kept })
    })
  },
}

/* ───────────── LEGB lookup in Python ───────────── */

const LEVELS: { level: string; names: string[] }[] = [
  { level: 'Local: inner()', names: ['y'] },
  { level: 'Enclosing: outer()', names: ['x', 'y'] },
  { level: 'Global: the module', names: ['x', 'total'] },
  { level: 'Built-in', names: ['len', 'print', 'range'] },
]

export const lookup: Algorithm = {
  id: 'pl-scope-lookup',
  title: 'Finding a name: LEGB',
  blurb: 'Inside inner(), Python looks a name up in four places, in order: Local, Enclosing, Global, Built-in. The first scope that has it wins.',
  legend: { compare: 'being searched', removed: 'not here', found: 'found: this one is used', dim: 'never searched' },
  inputs: [{ name: 'name', label: 'name to look up: x, y, total, len or z', type: 'string', default: 'x' }],
  random: () => ({ name: pick(['x', 'y', 'total', 'len', 'z']) }),
  code: {
    pseudo: `
for each scope in Local, Enclosing, Global, Built-in:   // @start,search
    if the name is there: use it, stop                  // @found
none had it: NameError                                  // @error`,
    python: `
x = "global x"; total = 0        # @start
def outer():
    x = "outer x"; y = "outer y"
    def inner():
        y = "inner y"
        print(name)              # @search,found,error
    inner()`,
  },
  run: (inp) => {
    const name = (typeof inp.name === 'string' ? inp.name.trim() : 'x') || 'x'
    return trace((t) => {
      const g = t.grid('legb', LEVELS.map((l) => [l.level, l.names.join(', ')]), { label: `inside inner(): which ${name}?`, colLabels: ['scope', 'names in it'] })
      const paint = (r: number, role: Role) => {
        g.role(r, 0, role)
        g.role(r, 1, role)
      }
      t.step('start', `The code inside inner() uses the name ${name}. Python searches from the innermost scope outwards.`, { name })
      for (let r = 0; r < LEVELS.length; r++) {
        paint(r, 'compare')
        const has = LEVELS[r].names.includes(name)
        t.step('search', `Is ${name} in ${LEVELS[r].level}? ${has ? 'Yes.' : 'No.'}`, { name, scope: LEVELS[r].level.split(':')[0] })
        if (has) {
          paint(r, 'found')
          for (let k = r + 1; k < LEVELS.length; k++) paint(k, 'dim')
          const hidden = LEVELS.slice(r + 1).some((l) => l.names.includes(name))
          t.print(`${name} → ${LEVELS[r].level.split(':')[0]}`)
          t.step('found', `Found in ${LEVELS[r].level}. The search stops here${hidden ? `: the ${name} further out is shadowed and never reached` : ''}.`, { name, scope: LEVELS[r].level.split(':')[0] })
          return
        }
        paint(r, 'removed')
      }
      t.print(`NameError: name '${name}' is not defined`)
      t.step('error', `No scope has ${name}, so Python raises NameError: name '${name}' is not defined. A typo in a name ends up here.`, { name })
    })
  },
}

export const algorithms: Algorithm[] = [scopeBlocks, lifeTimes, lookup]
