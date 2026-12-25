import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf } from '../own'
import { stories } from './stories'

/*
 * Where a value lives and when it goes: the desk and the shelf, marking what
 * can be reached, when the collector runs, and a small slice that keeps much.
 */

const pick = <T,>(xs: readonly T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── Desk or shelf ───────────── */

export const escape: Algorithm = {
  id: 'pl-go-gc-escape',
  title: 'On the desk, or on the shelf?',
  blurb: 'The stack is a desk that is cleared when a function ends. What is needed longer goes to the heap.',
  legend: { active: 'happens now' },
  inputs: [{ name: 'back', label: 'build returns', type: 'string', default: '&s', hint: 's (a copy) or &s (its address)' }],
  random: () => ({ back: pick(['s', '&s']) }),
  code: {},
  run: (inp) => {
    const back = oneOf(inp.back, ['s', '&s'] as const)
    const far = back === '&s'
    return trace((t) => {
      const S = t.grid('s', [['–'], ['–']], { rowLabels: ['main', 'build'], colLabels: ['stack'] })
      const H = t.grid('h', [['–']], { rowLabels: [''], colLabels: ['heap'] })
      t.step('start', 'Each function has its own part of the stack, like a desk. It is cleared when the function ends.')
      t.step('look', `Before the program runs, the compiler asks: is s still needed after build? build returns ${back}.`)
      t.ask({
        q: `build returns ${back}. Where does s have to be?`,
        answer: far ? 'on the heap' : 'on the stack',
        wrong: [far ? 'on the stack' : 'on the heap', 'in both places'],
        why: far ? 'main will hold its address, so s must stay.' : 'main gets a copy. s itself is not needed any more.',
      })
      if (far) {
        H.set(0, 0, 'tea, 7')
        H.role(0, 0, 'active')
        S.set(1, 0, '→ heap')
        t.step('make', 's escapes: it is put on the heap, and build holds only its address.')
        H.clear()
        S.set(1, 0, '–')
        S.set(0, 0, '→ heap')
        t.step('back', 'build ends and its desk is cleared. main has the address, and s is still there.')
        t.step('after', 'Now somebody must find out when nobody needs s any more. That is the garbage collector.')
      } else {
        S.set(1, 0, 'tea, 7')
        S.role(1, 0, 'active')
        t.step('make', 's stays on the desk of build. That costs almost nothing.')
        S.clear().set(1, 0, '–')
        S.set(0, 0, 'tea, 7')
        S.role(0, 0, 'active')
        t.step('back', 'main gets a copy. build ends, and its desk is cleared with one move.')
        S.clear()
        t.step('after', 'The heap was not touched, so the garbage collector has nothing to do.')
      }
    }, { snug: true })
  },
}

/* ───────────── Marking ───────────── */

export const mark: Algorithm = {
  id: 'pl-go-gc-mark',
  title: 'Follow the arrows',
  blurb: 'The collector starts at what the program holds and follows every pointer. What it never meets is garbage.',
  legend: { active: 'looked at now' },
  inputs: [{ name: 'root', label: 'main points to', type: 'string', default: 'A', hint: 'A or D' }],
  random: () => ({ root: pick(['A', 'D']) }),
  code: {},
  run: (inp) => {
    const root = oneOf(inp.root, ['A', 'D'] as const)
    return trace((t) => {
      const nodes = [
        { id: 'main', label: 'main', x: 32, y: 8 },
        { id: 'A', label: 'A', x: 16, y: 8 },
        { id: 'B', label: 'B', x: 0, y: 0 },
        { id: 'C', label: 'C', x: 0, y: 16 },
        { id: 'D', label: 'D', x: 48, y: 0 },
        { id: 'E', label: 'E', x: 48, y: 16 },
      ]
      const G = t.graph('g', nodes, [{ from: 'main', to: root }, { from: 'A', to: 'B' }, { from: 'A', to: 'C' }, { from: 'D', to: 'E' }, { from: 'E', to: 'D' }], { directed: true })
      const todo: string[] = [root]
      t.step('start', 'Five things lie on the heap. D and E point to each other.')
      G.note(root, 'next')
      t.step('roots', `Start with what the program holds itself: main points to ${root}.`)
      t.ask({
        q: root === 'A' ? 'D and E point to each other. Do they stay?' : 'A points to B and C. Does A stay?',
        answer: root === 'A' ? 'no: main cannot reach them' : 'no: main cannot reach it',
        wrong: root === 'A' ? ['yes: each has a pointer to it', 'only one of them'] : ['yes: it holds two others', 'yes, but B and C go'],
        why: 'Only a way from the program counts.',
      })
      const seen: string[] = []
      while (todo.length) {
        const x = todo.shift()!
        for (const s of seen) G.role(s, null)
        G.role(x, 'active').note(x, '✓')
        seen.push(x)
        const next = G.adj(x).map((e) => e.to).filter((y) => !seen.includes(y))
        for (const y of next) {
          todo.push(y)
          G.note(y, 'next')
        }
        t.step('mark', next.length ? `${x} is marked. It points to ${next.join(' and ')}: look there next.` : `${x} is marked. ${x === 'E' ? 'It points to D, which has its mark already.' : 'It points to nothing.'}`)
      }
      for (const s of seen) G.role(s, null)
      const gone = ['A', 'B', 'C', 'D', 'E'].filter((x) => !seen.includes(x))
      const list = `${gone.slice(0, -1).join(', ')} and ${gone[gone.length - 1]}`
      t.step('found', `Nothing is left to look at. ✓ means: reached. ${list} have no mark.`)
      G.nodes = G.nodes.filter((n) => !gone.includes(n.id))
      G.edges = G.edges.filter((e) => !gone.includes(e.from) && !gone.includes(e.to))
      t.step('after', `Sweep: the room of ${list} is free for new values. Nothing was moved.`)
    }, { snug: true })
  },
}

/* ───────────── When it runs ───────────── */

export const pace: Algorithm = {
  id: 'pl-go-gc-pace',
  title: 'When is it time to clean?',
  blurb: 'The collector does not run all the time. It waits until the heap has grown by a certain share.',
  legend: { active: 'changed now' },
  inputs: [
    { name: 'live', label: 'Still needed (MB)', type: 'string', default: '4', hint: '4 or 8' },
    { name: 'gogc', label: 'GOGC', type: 'string', default: '100', hint: '50, 100 or 200' },
  ],
  random: () => ({ live: pick(['4', '8']), gogc: pick(['50', '100', '200']) }),
  code: {},
  run: (inp) => {
    const live = Number(oneOf(inp.live, ['4', '8'] as const))
    const gogc = Number(oneOf(inp.gogc, ['50', '100', '200'] as const))
    const extra = (live * gogc) / 100
    const goal = live + extra
    return trace((t) => {
      const G = t.grid('g', [[`${live} MB`], ['–'], [0]], { rowLabels: ['heap now', 'clean at', 'cleanings'], colLabels: [''] })
      t.step('start', `The program needs ${live} MB all the time. Everything else is soon garbage.`)
      G.set(1, 0, `${goal} MB`)
      G.role(1, 0, 'active')
      t.step('goal', `GOGC=${gogc} means: let the heap grow by ${gogc} percent. ${live} + ${extra} = ${goal}.`)
      G.clear().set(0, 0, `${live + extra / 2} MB`)
      G.role(0, 0, 'active')
      t.step('grow', 'The program works and makes new values. Nobody cleans yet.')
      G.set(0, 0, `${goal} MB`)
      t.step('full', `${goal} MB is reached. Now the collector runs, beside the program.`)
      t.ask({ q: 'How large is the heap after it?', answer: `${live} MB`, wrong: ['0 MB', `${goal} MB`], why: 'Only the garbage goes. What is needed stays.' })
      G.set(0, 0, `${live} MB`)
      G.set(2, 0, 1)
      t.step('clean', `Back to ${live} MB. The next goal is ${goal} MB again.`)
      G.clear()
      t.step('after', gogc === 100 ? 'A higher GOGC cleans less often, but needs more memory. A lower one does the opposite.' : gogc > 100 ? `Compared with 100, it cleans half as often, but the heap grows to ${goal} MB.` : `Compared with 100, it needs less memory, but cleans twice as often.`)
    }, { snug: true })
  },
}

/* ───────────── A little that keeps a lot ───────────── */

export const leak: Algorithm = {
  id: 'pl-go-gc-leak',
  title: 'A name that keeps the whole book',
  blurb: 'A slice points into its array. As long as the slice lives, the whole array lives.',
  legend: { active: 'happens now', compare: 'title points here' },
  inputs: [{ name: 'how', label: 'Keep it as', type: 'string', default: 'slice', hint: 'slice or clone' }],
  random: () => ({ how: pick(['slice', 'clone']) }),
  code: {},
  run: (inp) => {
    const cut = oneOf(inp.how, ['slice', 'clone'] as const) === 'slice'
    return trace((t) => {
      const B = t.array('b', ['G', 'o', '…', '…', '…', '…'], { label: 'the file, 8 MB', index: false })
      const V = t.grid('v', [['–', '–']], { rowLabels: [''], colLabels: ['file', 'title'] })
      V.set(0, 0, '→ all')
      t.step('start', 'A file of 8 MB was read. We need only its title, the first two bytes.')
      const C = cut ? null : t.array('c', ['G', 'o'], { label: 'own copy, 2 bytes', index: false })
      V.set(0, 1, cut ? '→ first 2' : '→ copy')
      V.role(0, 1, 'active')
      t.step('cut', cut ? 'title is a slice. It copies nothing: it points into the large array.' : 'title is a clone: two bytes in a small array of their own.')
      V.clear().set(0, 0, '–')
      t.step('drop', 'The function ends, and nobody holds file any more. Only title is kept.')
      t.ask({
        q: 'The collector comes. What can it free?',
        answer: cut ? 'nothing' : 'all 8 MB of the file',
        wrong: cut ? ['all but the 2 bytes', 'all 8 MB of the file'] : ['nothing', 'only half of it'],
        why: cut ? 'An array lives or goes as a whole.' : 'No pointer goes into the large array now.',
      })
      if (cut) {
        B.role(0, 'compare').role(1, 'compare')
        t.step('gc', 'title points into the array, so the array can be reached. All 8 MB stay, for 2 bytes.')
        B.clear()
        t.step('after', 'With a thousand files, that is 8 GB for a list of titles.')
      } else {
        t.drop(B)
        t.step('gc', 'Nothing points into the large array any more. All 8 MB are free.')
        C?.clear()
        t.step('after', 'Two bytes are left. A small copy can save a lot.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, escape, mark, pace, leak]
