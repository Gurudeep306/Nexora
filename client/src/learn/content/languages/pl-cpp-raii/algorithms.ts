import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * RAII: who frees a block when a function is left early, one owner that
 * moves, a count shared by many owners, and two objects that keep each
 * other alive.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Three ways out of a function ───────────── */

export const scope: Algorithm = {
  id: 'pl-cpp-rai-scope',
  title: 'Three ways out',
  blurb: 'One block is held by a plain pointer, one by a unique_ptr. Then the function is left.',
  legend: { active: 'now', removed: 'lost: nobody can free it' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '0', min: -9, max: 9, hint: '0 returns early, below 0 throws' }],
  random: () => ({ n: String([0, -1, 3, rint(-9, 9)][rint(0, 3)]) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 0, -9, 9)
    const way = n === 0 ? 'return' : n < 0 ? 'throw' : 'end'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').push('work', { n })
      t.step('start', `work(${n}) starts.`)
      S.object('p', 'block of p', [0, 0]).ref('p', 'p').role('p', 'active')
      t.step('plain', 'p is a plain pointer to a new block. Somebody has to say delete[].')
      S.clear().object('u', 'block of u', [0, 0]).ref('u', 'u').role('u', 'active')
      t.step('unique', 'u owns its block. Its destructor will say delete[].')
      S.clear()
      if (way === 'end') {
        S.drop('p').set('p', 'dangling')
        t.step('end', `n is ${n}, so work goes on to the last line, and delete[] frees the block of p.`)
      } else t.step(way, way === 'return' ? 'n is 0: out, right here. The delete[] below is never reached.' : `n is ${n}: an exception. It leaves work at once, and the delete[] below is never reached.`)
      t.ask({ q: 'work ends. Who frees the block of u?', answer: 'u itself', wrong: ['Nobody', 'delete[]'], why: 'A local object is destroyed on every way out.' })
      S.pop().drop('u')
      if (way !== 'end') S.put('p', 0, 0, 'removed')
      t.step('free', 'The brace destroys p, u and n. u frees its block on the way.')
      S.clear()
      t.step('after', way === 'end' ? 'Nothing is lost, this time. Try 0, or a number below 0.' : 'The block of p is still there, and nobody knows its address any more: a leak.')
    }, { snug: true })
  },
}

/* ───────────── One owner ───────────── */

export const unique: Algorithm = {
  id: 'pl-cpp-rai-unique',
  title: 'One owner at a time',
  blurb: 'A unique_ptr cannot be copied. It can hand its object on.',
  legend: { active: 'owns it now', dim: 'empty' },
  inputs: [{ name: 'x', label: 'Value', type: 'number', default: '7', min: 0, max: 99 }],
  random: () => ({ x: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 7, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('o', 'an int', [x]).ref('a', 'o').role('a', 'active')
      t.step('make', `make_unique makes an int with ${x}, and a owns it.`)
      t.ask({ q: 'Two owners would free it twice. So `auto b = a;` …', answer: 'is refused', wrong: ['copies it', 'shares it'], why: 'The copy constructor of unique_ptr is deleted.' })
      S.clear()
      t.step('copy', 'A copy would be a second owner. The compiler refuses this line.')
      S.set('a', 'nullptr').role('a', 'dim').ref('b', 'o').role('b', 'active')
      t.step('move', 'std::move hands it on. b owns it now, and a is empty.')
      S.set('b', 'nullptr').role('b', 'dim')
      S.push('take').ref('p', 'o').role('p', 'active')
      t.step('pass', 'take gets it for good. You can see that in the call: std::move is written there.')
      t.print(String(x))
      t.step('use', `*p reads it: ${x}.`)
      S.pop().drop('o')
      t.step('end', 'take ends, p is destroyed, and the int with it.')
      t.step('after', 'main has two empty pointers left. Nobody ever wrote delete.')
    }, { snug: true })
  },
}

/* ───────────── The last one out ───────────── */

export const shared: Algorithm = {
  id: 'pl-cpp-rai-shared',
  title: 'The last one turns off the light',
  blurb: 'Every copy of a shared_ptr adds one to a count. At 0 the object goes.',
  legend: { active: 'owns it', write: 'the count' },
  inputs: [{ name: 'n', label: 'Copies', type: 'number', default: '2', min: 1, max: 4 }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 2, 1, 4)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('o', 'the song and its count', { song: '"Hum"', count: 1 }).ref('a', 'o').role('a', 'active')
      t.step('make', 'make_shared puts the song and a count side by side. One owner: 1.')
      S.clear()
      for (let i = 1; i <= n; i++) {
        S.clear().ref(`c${i}`, 'o').put('o', 'count', i + 1)
        t.step('copy', `One more copy of the pointer, not of the song. The count is ${i + 1}.`)
      }
      t.ask({ q: 'Now a lets go. Is the song freed?', answer: 'No', wrong: ['Yes'], why: `${n === 1 ? 'One owner is' : `${n} owners are`} left.` })
      S.clear().set('a', 'nullptr').put('o', 'count', n)
      t.step('reset', `a.reset() takes one away: ${n}. The song stays.`)
      for (let i = n; i > 0; i--) {
        S.clear().forget(`c${i}`).put('o', 'count', i - 1)
        t.step(i > 1 ? 'less' : 'zero', i > 1 ? `The next one is destroyed. The count is ${i - 1}.` : 'The last one goes, and the count is 0.')
      }
      S.clear().drop('o')
      t.step('after', 'Whoever brings the count to 0 deletes the song. It does not matter who that is.')
    }, { snug: true })
  },
}

/* ───────────── Two that hold each other ───────────── */

export const ring: Algorithm = {
  id: 'pl-cpp-rai-ring',
  title: 'Two that hold each other',
  blurb: 'Each object keeps the other one alive, unless one of the two arrows does not count.',
  legend: { active: 'now', write: 'the count', dim: 'was 2', removed: 'never freed' },
  inputs: [{ name: 'w', label: 'prev is a', type: 'string', default: 'shared', hint: 'shared or weak' }],
  random: () => ({ w: ['shared', 'weak'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const weak = String(inp.w ?? '').trim().toLowerCase().startsWith('w')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('a', 'A', { next: 'null', prev: 'null', count: 1 }).object('b', 'B', { next: 'null', prev: 'null', count: 1 })
      S.ref('a', 'a').ref('b', 'b')
      t.step('make', 'Two nodes. main owns both, so each count is 1.')
      S.aim('a', 'next', 'b', null).put('b', 'count', 2)
      t.step('next', 'A owns B as well. The count of B is 2.')
      S.clear().aim('b', 'prev', 'a', null)
      if (!weak) S.put('a', 'count', 2)
      t.step('prev', weak ? 'B points back with a weak_ptr. It looks, but does not count: A stays at 1.' : 'B owns A as well. The count of A is 2.')
      t.ask({ q: 'main ends, and its two pointers go. What is freed?', answer: weak ? 'Both' : 'Nothing', wrong: [weak ? 'Nothing' : 'Both', 'Only B'], why: weak ? 'A reaches 0 first, and takes its share of B with it.' : 'Each count is still 1, because of the other node.' })
      S.clear().forget('a').forget('b')
      if (weak) {
        S.put('b', 'count', 1, 'dim').put('a', 'count', 0)
        t.step('end', 'The count of A is 0. The count of B is 1, because of A.')
        S.clear().drop('a').aim('b', 'prev', undefined, null).put('b', 'count', 0)
        t.step('free', 'A is deleted, and with it its next. So B reaches 0 too.')
        S.clear().drop('b')
        t.step('after', 'Both are gone. One weak arrow is enough to open the ring.')
      } else {
        S.put('a', 'count', 1).put('b', 'count', 1, 'dim')
        t.step('end', 'Both counts go down to 1, and there they stay.')
        S.clear().put('a', 'count', 1, 'removed')
        t.step('free', 'A waits for B, and B waits for A. Nobody else can reach them.')
        S.clear()
        t.step('after', 'A leak, without a single new in sight. Now try weak.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, scope, unique, shared, ring]
