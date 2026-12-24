import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, sup, whole, wholes } from '../story'

/* Recursion — animations of the everyday problem behind a lesson. */

/* ───────────────────────── The queue that counts itself ───────────────────────── */

export const recQueue: Algorithm = {
  id: 'rec-queue',
  story: true,
  title: 'How many people stand in front of me?',
  blurb: 'Nobody can see the whole queue. Each person asks the one in front the same question, and adds 1 to the answer.',
  legend: { active: 'asking or answering', done: 'knows the answer', dim: 'waiting for an answer' },
  inputs: [{ name: 'n', label: 'People in the queue (2 to 7)', type: 'number', default: '5', min: 2, max: 7 }],
  random: () => ({ n: String(rint(3, 7)) }),
  code: {
    pseudo: `
inFront(person)                        // @start
  if person is first: return 0         // @base
  x ← inFront(the one ahead)           // @ask
  return x + 1                         // @answer`,
    cpp: `
int inFront(int i) {                   // @start
    if (i == 0) return 0;              // @base
    int x = inFront(i - 1);            // @ask
    return x + 1;                      // @answer
}`,
    java: `
static int inFront(int i) {            // @start
    if (i == 0) return 0;              // @base
    int x = inFront(i - 1);            // @ask
    return x + 1;                      // @answer
}`,
    python: `
def in_front(i):                       # @start
    if i == 0:
        return 0                       # @base
    x = in_front(i - 1)                # @ask
    return x + 1                       # @answer`,
    js: `
function inFront(i) {                  // @start
  if (i === 0) return 0;               // @base
  const x = inFront(i - 1);            // @ask
  return x + 1;                        // @answer
}`,
    c: `
int inFront(int i) {                   // @start
    if (i == 0) return 0;              // @base
    int x = inFront(i - 1);            // @ask
    return x + 1;                      // @answer
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (!(N >= 2 && N <= 7)) throw new Error('Use 2 to 7 people.')
      const names = ['Anu', 'Raj', 'Mia', 'Dev', 'Ali', 'Uma', 'Joy'].slice(0, N)
      names[N - 1] = 'You'
      const q = t.array('q', names, { label: 'the queue (the counter is on the left)' })
      const a = t.array('a', names.map(() => '?'), { label: 'people in front' })
      t.step('start', `You stand last and see only ${names[N - 2]} in front of you. How many people are ahead of you in all?`, { people: N })
      for (let i = N - 1; i > 0; i--) {
        q.clear().role(i, 'active').ptr('asks', i)
        for (let k = i + 1; k < N; k++) q.role(k, 'dim')
        t.step('ask', `${names[i]} ${i === N - 1 ? 'ask' : 'asks'} ${names[i - 1]}: "How many are in front of you?" and ${i === N - 1 ? 'wait' : 'waits'}. It is the same question, for a shorter queue.`, { waiting: N - i })
      }
      q.clear().role(0, 'active').ptr('asks', null).ptr('answers', 0)
      for (let k = 1; k < N; k++) q.role(k, 'dim')
      a.set(0, 0)
      a.role(0, 'write')
      t.step('base', `${names[0]} is the first and needs to ask nobody: "0". This is the base case. Without it, the question would travel for ever.`, { waiting: N - 1 })
      for (let i = 1; i < N; i++) {
        q.clear().role(i, 'active').ptr('answers', i)
        for (let k = 0; k < i; k++) q.role(k, 'done')
        for (let k = i + 1; k < N; k++) q.role(k, 'dim')
        a.clear().set(i, i)
        a.role(i, 'write')
        t.step('answer', `${names[i]} ${i === N - 1 ? 'hear' : 'hears'} ${i - 1}, ${i === N - 1 ? 'add' : 'adds'} 1 for ${names[i - 1]}, and ${i === N - 1 ? 'know' : 'answers'}: ${i}.`, { waiting: N - 1 - i })
      }
      q.clear().ptr('answers', null)
      a.clear().role(N - 1, 'done')
      t.step('answer', `${N - 1} people are in front of you. The question went forward ${N - 1} times, the answer came back ${N - 1} times, and nobody did more than add 1.`, { result: N - 1 })
    }),
}

/* ───────────────────────── A secret that doubles ───────────────────────── */

export const recSecret: Algorithm = {
  id: 'rec-secret',
  story: true,
  title: 'A secret told to two friends',
  blurb: 'Everybody who hears the secret tells two more people. Watch how fast one level outgrows all the earlier ones.',
  legend: { new: 'just heard it', done: 'has told two people' },
  inputs: [{ name: 'd', label: 'Rounds (1 to 4)', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ d: String(rint(2, 4)) }),
  code: {
    pseudo: `
tell(rounds)                           // @start
  if rounds = 0: return 1
  two friends each tell(rounds − 1)    // @tell
  return 1 + both counts               // @total`,
    cpp: `
long long tell(int rounds) {           // @start
    if (rounds == 0) return 1;
    long long a = tell(rounds - 1);
    long long b = tell(rounds - 1);    // @tell
    return 1 + a + b;                  // @total
}`,
    java: `
static long tell(int rounds) {         // @start
    if (rounds == 0) return 1;
    long a = tell(rounds - 1);
    long b = tell(rounds - 1);         // @tell
    return 1 + a + b;                  // @total
}`,
    python: `
def tell(rounds):                      # @start
    if rounds == 0:
        return 1
    a = tell(rounds - 1)
    b = tell(rounds - 1)               # @tell
    return 1 + a + b                   # @total`,
    js: `
function tell(rounds) {                // @start
  if (rounds === 0) return 1;
  const a = tell(rounds - 1);
  const b = tell(rounds - 1);          // @tell
  return 1 + a + b;                    // @total
}`,
    c: `
long long tell(int rounds) {           // @start
    if (rounds == 0) return 1;
    long long a = tell(rounds - 1);
    long long b = tell(rounds - 1);    // @tell
    return 1 + a + b;                  // @total
}`,
  },
  run: ({ d }) =>
    trace((t) => {
      const D = Math.floor(d as number)
      if (!(D >= 1 && D <= 4)) throw new Error('Use 1 to 4 rounds.')
      const T = t.tree('s', { label: 'who told whom', binary: true })
      const root = T.node('you')
      T.setRoot(root)
      T.role(root, 'new')
      let level = [root]
      let all = 1
      let no = 1
      t.step('start', 'You know a secret, and tell it to two friends.', { round: 0, 'know it': 1 })
      for (let r = 1; r <= D; r++) {
        const next: string[] = []
        for (const p of level) {
          T.role(p, 'done')
          for (let k = 0; k < 2; k++) {
            const c = T.node(no++)
            T.setChild(p, k, c)
            T.role(c, 'new')
            next.push(c)
          }
        }
        const before = all
        all += next.length
        level = next
        t.step('tell', `Round ${r}: ${next.length} people hear it. That is one more than everybody before them together (${before}).`, { round: r, 'new': next.length, 'know it': all })
      }
      for (const p of level) T.role(p, 'done')
      t.step('total', `After ${D} round${D > 1 ? 's' : ''} ${all} people know it: 2${sup(D + 1)} − 1. The tree is only ${D} deep, and yet it is wide. After 20 rounds it would be ${(2 ** 21 - 1).toLocaleString('en-IN')}.`, { 'know it': all })
    }),
}

/* ───────────────────────── The other lessons ───────────────────────── */

const dominoes = story({
  id: 'rec-dominoes',
  title: 'A row of dominoes',
  blurb: 'Two things make the whole row fall: the first one is pushed, and each one reaches the next.',
  inputs: [num('n', 'Dominoes', 7, 2, 9), num('gap', 'Too far apart after number (0: nowhere)', 0, 0, 8)],
  random: () => ({ n: '8', gap: String(rint(0, 6)) }),
  legend: { active: 'falls now', done: 'has fallen', window: 'still stands' },
  plain: [
    ['start', 'is each one close enough to the next?'],
    ['push', 'push the first: the base case'],
    ['fall', 'number k falls and pushes k + 1: the step'],
    ['gap', 'the step fails here: all others stand'],
    ['done', 'every one has fallen'],
  ],
  play: (t, { n, gap }) => {
    const N = whole(n, 2, 9, 'a number of dominoes')
    const g = whole(gap, 0, 8, 'a place')
    const A = t.array('d', Array(N).fill('I'), { label: 'dominoes' })
    t.step('start', `${N} dominoes. You don’t have to watch each of them. You check two things: does the first fall, and does each one knock over the next?`, { fallen: 0 })
    for (let i = 0; i < N; i++) {
      A.clear()
      for (let k = 0; k < i; k++) A.role(k, 'done')
      A.set(i, '/')
      A.role(i, 'active')
      t.step(i ? 'fall' : 'push', i ? `Number ${i} hits number ${i + 1}.` : 'You push number 1. Without this nothing would ever happen.', { fallen: i + 1 })
      if (g === i + 1 && i + 1 < N) {
        A.clear()
        for (let k = i + 1; k < N; k++) A.role(k, 'window')
        t.step('gap', `Number ${i + 1} does not reach number ${i + 2}. One broken step, and ${N - i - 1} stay up. In a recursion this is a call that never comes closer to the base case.`, { fallen: i + 1 })
        return
      }
    }
    A.clear()
    t.step('done', `All ${N} have fallen. With 10 lakh dominoes the same two checks would be enough. That is how you trust a recursion without tracing it.`, { fallen: N })
  },
})

const onion = story({
  id: 'rec-onion',
  title: 'Peel a word like an onion',
  blurb: 'Take off the outer pair. What is left is the same question for a smaller word, and nothing is copied.',
  inputs: [{ name: 's', label: 'Word (up to 9 letters)', type: 'string', default: 'rotor' }],
  random: () => ({ s: ['rotor', 'noon', 'market', 'racecar', 'refer'][rint(0, 4)] }),
  legend: { compare: 'the outer pair', window: 'the smaller word', dim: 'peeled off' },
  plain: [
    ['start', 'the whole word: from lo to hi'],
    ['peel', 'ends equal: ask the same of lo + 1 to hi − 1'],
    ['no', 'ends differ: answer no'],
    ['core', 'one letter or none left: answer yes'],
  ],
  play: (t, { s }) => {
    const v = [...String(s).trim().toLowerCase()]
    if (!v.length || v.length > 9) throw new Error('Use 1 to 9 letters.')
    const A = t.array('a', v, { label: 'one word, never copied' })
    t.step('start', `Is "${v.join('')}" the same from both sides? You keep two numbers, lo and hi. They say which part you are asking about.`, { lo: 0, hi: v.length - 1 })
    let lo = 0
    let hi = v.length - 1
    let d = 1
    while (lo < hi) {
      A.clear()
      for (let k = 0; k < v.length; k++) A.role(k, k < lo || k > hi ? 'dim' : 'window')
      A.role(lo, 'compare').role(hi, 'compare')
      if (v[lo] !== v[hi]) {
        t.step('no', `${v[lo]} and ${v[hi]} differ. The answer is no, and every question that waits passes this no on.`, { lo, hi, questions: d })
        return
      }
      t.step('peel', `${v[lo]} and ${v[hi]} are equal. Peel them off, and ask the same about ${hi - lo > 1 ? `"${v.slice(lo + 1, hi).join('')}"` : 'the empty word'}.`, { lo, hi, questions: d })
      lo++
      hi--
      d++
    }
    A.clear()
    for (let k = 0; k < v.length; k++) A.role(k, k < lo || k > hi ? 'dim' : 'window')
    t.step('core', `${lo === hi ? `Only "${v[lo]}" is left` : 'Nothing is left'}. That is a palindrome, so the answer is yes for all ${d} question${d > 1 ? 's' : ''}.`, { lo, hi, questions: d })
  },
})

const piles = story({
  id: 'rec-two-piles',
  title: 'Two sorted piles become one',
  blurb: 'Two friends hand you sorted answer sheets. You only ever compare the two sheets on top.',
  inputs: [
    { name: 'a', label: 'Pile 1 (sorted)', type: 'array', default: '3 8 15 21', maxLen: 5 },
    { name: 'b', label: 'Pile 2 (sorted)', type: 'array', default: '5 9 12', maxLen: 5 },
  ],
  random: () => {
    const f = () => Array.from({ length: 4 }, () => rint(1, 40)).sort((x, y) => x - y).join(' ')
    return { a: f(), b: f() }
  },
  legend: { compare: 'on top', dim: 'taken', new: 'just laid down' },
  plain: [
    ['start', 'both piles are sorted'],
    ['take', 'take the smaller of the two on top'],
    ['rest', 'one pile is empty: lay down the rest'],
    ['done', 'one sorted pile'],
  ],
  play: (t, { a, b }) => {
    const x = wholes(a, 0, 999, 1, 5)
    const y = wholes(b, 0, 999, 1, 5)
    for (const v of [x, y]) if (v.some((c, i) => i && v[i - 1] > c)) throw new Error('Each pile must be sorted, smallest first.')
    const A = t.array('a', x, { label: 'pile 1' })
    const B = t.array('b', y, { label: 'pile 2' })
    const O = t.array('o', [], { label: 'your pile', dense: true })
    let i = 0
    let j = 0
    let c = 0
    const draw = () => {
      A.clear()
      B.clear()
      for (let k = 0; k < i; k++) A.role(k, 'dim')
      for (let k = 0; k < j; k++) B.role(k, 'dim')
      if (i < x.length) A.role(i, 'compare')
      if (j < y.length) B.role(j, 'compare')
    }
    draw()
    t.step('start', 'The smallest sheet of all must be on top of one of the piles. So two sheets are all you have to look at.', { compared: 0 })
    while (i < x.length && j < y.length) {
      const first = x[i] <= y[j]
      const v = first ? x[i] : y[j]
      const said = `${x[i]} or ${y[j]}: take ${v}.`
      if (first) i++
      else j++
      c++
      draw()
      O.clear().push(v)
      O.role(O.length - 1, 'new')
      t.step('take', said, { compared: c })
    }
    const rest = i < x.length ? x.slice(i) : y.slice(j)
    O.clear()
    for (const v of rest) O.push(v)
    i = x.length
    j = y.length
    draw()
    t.step('rest', `One pile is empty. The rest, ${rest.join(' ')}, is sorted already. Lay it down as it is.`, { compared: c })
    t.step('done', `${x.length + y.length} sheets in order after ${c} comparisons. How did your friends sort their piles? In the same way, with two friends each.`, { compared: c })
  },
})

const baton = story({
  id: 'rec-baton',
  title: 'Who has to wait at the shop?',
  blurb: 'A row of friends adds up a bill. Either each one waits for the answer, or each one hands the sum on and goes home.',
  inputs: [{ name: 'a', label: 'What each one paid', type: 'array', default: '20 50 30 40', maxLen: 6 }],
  random: () => ({ a: Array.from({ length: 5 }, () => rint(1, 9) * 10).join(' ') }),
  legend: { active: 'talking', window: 'waiting', dim: 'gone home' },
  plain: [
    ['start', 'plan 1: ask on, wait, then add my part'],
    ['wait', 'plan 1: one more person waits'],
    ['back', 'plan 1: the answers come back'],
    ['pass', 'plan 2: add my part first, hand it on, go home'],
    ['done', 'the last one knows the sum'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, 0, 999, 2, 6)
    const n = v.length
    const A = t.array('a', v, { label: 'friends in a row' })
    const sum = v.reduce((p, c) => p + c, 0)
    t.step('start', 'Plan 1: "What do you all behind me have together? I will add mine to it."', { waiting: 0 })
    for (let i = 0; i < n; i++) {
      A.clear()
      for (let k = 0; k < i; k++) A.role(k, 'window')
      A.role(i, 'active')
      t.step('wait', i < n - 1 ? `Friend ${i + 1} asks the next one, and must stay: the ${v[i]} still has to be added.` : `Friend ${n} is the last, and says ${v[i]}.`, { waiting: i })
    }
    let back = v[n - 1]
    for (let i = n - 2; i >= 0; i--) {
      back += v[i]
      A.clear().role(i, 'active')
      for (let k = 0; k < i; k++) A.role(k, 'window')
      t.step('back', `Friend ${i + 1} hears ${back - v[i]}, adds ${v[i]}: ${back}.`, { waiting: i, said: back })
    }
    let s = 0
    for (let i = 0; i < n; i++) {
      s += v[i]
      A.clear()
      for (let k = 0; k < i; k++) A.role(k, 'dim')
      A.role(i, 'active')
      t.step('pass', `Plan 2: friend ${i + 1} adds ${v[i]} and says "${s} so far". ${i < n - 1 ? 'Nothing is left to do here, so go home.' : 'Nobody follows.'}`, { waiting: 0, said: s })
    }
    A.clear()
    t.step('done', `Both say ${sum}. In plan 1 up to ${n - 1} people waited, in plan 2 nobody. When nobody waits, a loop can do it.`, { 'plan 1': n - 1, 'plan 2': 0 })
  },
})

const stairs = story({
  id: 'rec-stairs',
  title: 'In how many ways can you climb the stairs?',
  blurb: 'You take 1 or 2 steps at a time. The answer for each stair is asked for again and again. Write it on the stair.',
  inputs: [num('n', 'Stairs', 6, 2, 9)],
  random: () => ({ n: String(rint(3, 9)) }),
  legend: { active: 'written now', compare: 'read, not worked out again' },
  plain: [
    ['start', 'ways(1) = 1, ways(2) = 2'],
    ['add', 'the last move was 1 or 2: add the two stairs before'],
    ['done', 'compare with asking everything again'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 9, 'a number of stairs')
    const A = t.array('a', Array.from({ length: N }, (_, i) => (i < 2 ? i + 1 : '?')), { label: 'ways, written on stairs 1, 2, 3 …' })
    t.step('start', 'Stair 1: one way. Stair 2: two ways, 1 + 1 or 2.', { looked: 0 })
    const w = [0, 1, 2]
    const calls = [0, 1, 1]
    for (let k = 3; k <= N; k++) {
      w[k] = w[k - 1] + w[k - 2]
      calls[k] = 1 + calls[k - 1] + calls[k - 2]
      A.clear().set(k - 1, w[k])
      A.role(k - 1, 'active').role(k - 2, 'compare').role(k - 3, 'compare')
      t.step('add', `The last move to stair ${k} came from ${k - 1} or from ${k - 2}. Both numbers are written there: ${w[k - 1]} + ${w[k - 2]} = ${w[k]}.`, { looked: 2 * (k - 2) })
    }
    A.clear()
    t.step('done', `${w[N]} ways. Nothing was worked out twice. A recursion without notes makes ${calls[N]} calls for ${N} stairs, and for 50 stairs more than 2,500 crore.`, { ways: w[N], 'calls without notes': calls[N] })
  },
})

const todo = story({
  id: 'rec-todo-pile',
  title: 'Tidy up boxes in boxes',
  blurb: 'A box can hold more boxes. Put what still has to be opened on a pile, and always take the one on top.',
  inputs: [num('d', 'Smaller boxes in the big box', 3, 1, 4)],
  random: () => ({ d: String(rint(1, 4)) }),
  legend: { active: 'open this next', new: 'just put on' },
  plain: [
    ['start', 'put the big box on the pile'],
    ['open', 'take the top box; put the boxes inside on the pile'],
    ['done', 'the pile is empty: finished'],
  ],
  play: (t, { d }) => {
    const D = whole(d, 1, 4, 'a number of boxes')
    // The big box holds D boxes; box k holds one more box if k is odd.
    const inside = (b: string): string[] => (b === 'big' ? Array.from({ length: D }, (_, i) => 'ABCD'[i]) : b.length === 1 && 'AC'.includes(b) ? [`${b}1`] : [])
    const S = t.stack('s', 'boxes to open (top first)')
    const O = t.array('o', [], { label: 'opened' })
    S.push('big')
    S.role(0, 'new')
    t.step('start', 'You don’t know how deep the boxes go. No helper stands by to remember it for you. A pile does.', { waiting: 1 })
    let most = 1
    while (S.length) {
      const b = String(S.pop()!.v)
      const more = inside(b)
      S.clear()
      for (const x of [...more].reverse()) S.push(x)
      if (S.length) S.role(S.length - 1, 'active')
      most = Math.max(most, S.length)
      O.clear().push(b)
      O.role(O.length - 1, 'new')
      t.step('open', `Open ${b}: ${more.length ? `inside ${more.length > 1 ? 'are' : 'is'} ${more.join(', ')}. Onto the pile.` : 'no more boxes in it.'}${S.length ? ` Next is ${S.peek()!.v}.` : ''}`, { waiting: S.length })
    }
    O.clear()
    t.step('done', `The pile is empty, so nothing was forgotten. At most ${most} box${most > 1 ? 'es' : ''} waited. This is what the call stack does for a recursion. Your own pile has far more room.`, { waiting: 0, most })
  },
})

export const stories: Algorithm[] = [recQueue, recSecret, dominoes, onion, piles, baton, stairs, todo]
