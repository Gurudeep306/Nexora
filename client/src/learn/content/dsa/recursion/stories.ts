import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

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
      t.step('total', `After ${D} round${D > 1 ? 's' : ''} ${all} people know it: 2^${D + 1} − 1. The tree is only ${D} deep, and yet it is wide. After 20 rounds it would be ${(2 ** 21 - 1).toLocaleString('en-IN')}.`, { 'know it': all })
    }),
}

export const stories: Algorithm[] = [recQueue, recSecret]
