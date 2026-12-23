/*
  Nexora Motion, regular expressions: writing one from a condition. Every
  family is solved the same way: take a string, cut it at the special symbol,
  and turn each kind of block into its piece. The special symbol is 1.
*/
export type Condition =
  | { kind: 'exactly' | 'at-least' | 'at-most'; n: number }
  | { kind: 'mod'; n: number; r: number }
  | { kind: 'no-pair' }

export const CONDITION_KINDS = ['exactly', 'at-least', 'at-most', 'mod', 'no-pair'] as const
export const CONDITION_MAX = 3

export interface Block {
  w: string
  /** The piece of the expression this block turns into. */
  piece: string
}
export interface CutStep {
  title: string
  text: string
  /** Show the string cut into blocks, how many of them have their piece, and the expression so far. */
  cut: boolean
  done: number
  built: string
}
export interface Cut {
  words: string
  expr: string
  blocks: Block[]
  steps: CutStep[]
}

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const ones = (n: number) => `${NUM[n]} ${n === 1 ? '1' : '1s'}`
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${NUM[n]} times`)
const rep = (s: string, n: number) => s.repeat(n)
/** One block per 1, each with a different number of 0s after it. */
const tails = ['0', '', '00', '0', '', '00']
const after = (n: number, from = 0) => Array.from({ length: n }, (_, i): Block => ({ w: `1${tails[(i + from) % tails.length]}`, piece: '10*' }))

export function cutOf(c: Condition): Cut {
  const head: Block = { w: '00', piece: '0*' }
  const take = (n: string): CutStep => ({ title: 'Take one string from the language', text: `This one has ${n}. Any string that uses all the freedom allowed will do.`, cut: false, done: 0, built: '' })
  const cut: CutStep = { title: 'Cut before every 1', text: 'Now each block is easy to describe: some 0s at the front, then a 1 with its own 0s behind it.', cut: true, done: 0, built: '' }
  const front: CutStep = { title: 'The front block is 0*', text: 'Any number of 0s, also none. If this piece is left out, strings that start with 0 are lost.', cut: true, done: 1, built: '0*' }
  switch (c.kind) {
    case 'exactly': {
      const expr = `0*${rep('10*', c.n)}`
      return {
        words: `exactly ${ones(c.n)}`,
        expr,
        blocks: [head, ...after(c.n)],
        steps: [take(ones(c.n)), cut, front, { title: `Each 1 brings 10*`, text: `There ${c.n === 1 ? 'is one such block' : `are ${NUM[c.n]} such blocks`}, so write 10* ${times(c.n)}. No star goes round it: the number of 1s is fixed.`, cut: true, done: c.n + 1, built: expr }],
      }
    }
    case 'at-least': {
      const fixed = `0*${rep('10*', c.n - 1)}1`
      const rest: Block = { w: '0110', piece: '(0+1)*' }
      return {
        words: `at least ${ones(c.n)}`,
        expr: `${fixed}(0+1)*`,
        blocks: [head, ...after(c.n - 1), { w: '1', piece: '1' }, rest],
        steps: [
          take(ones(c.n + 2)),
          { ...cut, title: c.n === 1 ? 'Cut before the first 1' : `Cut before each of the first ${ones(c.n)}`, text: `Only ${c.n === 1 ? 'the first 1 matters' : `the first ${NUM[c.n]} matter`}. After that the condition is met for good.` },
          { ...front, done: c.n, built: `0*${rep('10*', c.n - 1)}`, title: c.n === 1 ? 'The front block is 0*' : 'The blocks before the last needed 1', text: `0* in front${c.n > 1 ? ', then 10* for each needed 1 but the last' : ''}.` },
          { title: 'The last needed 1', text: 'From here nothing can go wrong any more.', cut: true, done: c.n + 1, built: fixed },
          { title: 'Everything after it is free', text: 'Any string at all may follow, and that is (0+1)*.', cut: true, done: c.n + 2, built: `${fixed}(0+1)*` },
        ],
      }
    }
    case 'at-most': {
      const expr = `0*${rep('(ε+1)0*', c.n)}`
      return {
        words: `at most ${ones(c.n)}`,
        expr,
        blocks: [head, ...Array.from({ length: c.n }, (_, i): Block => (i === c.n - 1 && c.n > 1 ? { w: '', piece: '(ε+1)0*' } : { w: `1${tails[i]}`, piece: '(ε+1)0*' }))],
        steps: [take(ones(c.n > 1 ? c.n - 1 : 1)), { ...cut, text: `There is room for ${ones(c.n)}. A place that is not used stays empty.` }, front, { title: 'Each place is optional', text: `ε+1 reads “a 1 or nothing”. Write (ε+1)0* ${times(c.n)}, one for each 1 that is allowed.`, cut: true, done: c.n + 1, built: expr }],
      }
    }
    case 'mod': {
      const group = rep('10*', c.n)
      const lead = `0*${rep('10*', c.r)}`
      const expr = `${lead}(${group})*`
      const words = c.n === 2 ? (c.r ? 'an odd number of 1s' : 'an even number of 1s') : c.r ? `a number of 1s that leaves ${c.r} on division by ${c.n}` : `a number of 1s divisible by ${c.n}`
      return {
        words,
        expr,
        blocks: [head, ...after(c.r), ...Array.from({ length: 2 }, (_, g): Block => ({ w: after(c.n, c.r + g * c.n).map((b) => b.w).join(''), piece: group }))],
        steps: [
          take(ones(c.r + 2 * c.n)),
          { ...cut, title: `Cut into groups of ${ones(c.n)}`, text: `${c.r ? `First the ${c.r === 1 ? 'extra 1' : `${NUM[c.r]} extra 1s`}, then groups` : 'Groups'} with ${ones(c.n)} each. Every 1 keeps the 0s behind it.` },
          { ...front, done: 1 + c.r, built: lead, title: c.r ? 'The front and the extra 1s' : front.title, text: c.r ? `0* in front, then 10* ${c.r === 1 ? 'for the 1' : `for each of the ${ones(c.r)}`} left over.` : front.text },
          { title: `One group is ${group}`, text: `It holds ${ones(c.n)} and all the 0s after each of them.`, cut: true, done: 2 + c.r, built: `${lead}${group}` },
          { title: 'Any number of groups', text: `Star the group. Going round once more always adds ${ones(c.n)}, so the remainder never changes.`, cut: true, done: 3 + c.r, built: expr },
        ],
      }
    }
    case 'no-pair':
      return {
        words: 'no two 1s side by side',
        expr: '(0+10)*(ε+1)',
        blocks: [{ w: '0', piece: '0' }, { w: '10', piece: '10' }, { w: '0', piece: '0' }, { w: '10', piece: '10' }, { w: '1', piece: 'ε+1' }],
        steps: [
          take('three 1s, none of them side by side'),
          { title: 'Cut after every 0', text: 'A 1 must be followed by a 0, unless the string ends. So the only blocks are 0 and 10, and perhaps one last 1.', cut: true, done: 0, built: '' },
          { title: 'The blocks before the end', text: 'Each one is 0 or 10, in any order and any number: (0+10)*. No choice of blocks can put two 1s together.', cut: true, done: 4, built: '(0+10)*' },
          { title: 'The end', text: 'The last symbol may be a 1 with nothing after it. Add ε+1. Without it, the string 1 is lost.', cut: true, done: 5, built: '(0+10)*(ε+1)' },
        ],
      }
  }
}

/** The condition itself, for the tests and the checker: never read from the expression. */
export function holds(c: Condition, w: string): boolean {
  const n = [...w].filter((x) => x === '1').length
  switch (c.kind) {
    case 'exactly': return n === c.n
    case 'at-least': return n >= c.n
    case 'at-most': return n <= c.n
    case 'mod': return n % c.n === c.r
    case 'no-pair': return !w.includes('11')
  }
}
