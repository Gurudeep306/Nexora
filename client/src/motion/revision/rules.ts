/*
  Nexora Motion, revision: the two big tables of the Theory of Computation and
  the road from a language to its class. No drawing here. The tables are written
  by content/gate-notes/_checks/toc (_closure.py and _tables11.py), so a figure
  can never disagree with an answer key.
*/
import { CLOSURE } from '../turing/closureTable.ts'
import { DECIDABLE } from './decidableTable.ts'

export type TableName = 'closure' | 'decidable'
export interface Column {
  id: string
  /** Over the column; it must fit in 28 px. */
  short: string
  name: string
  /** What to remember about the column. The exceptions in it are listed from the table. */
  say: string
}
export interface Row {
  id: string
  short: string
  name: string
}
export interface BigTable {
  columns: Column[]
  rows: Row[]
  /** The words of a verdict: closed or not, decidable or not. */
  yes: string
  no: string
  cell: (col: string, row: string) => [boolean, string]
}

export const TABLES: Record<TableName, BigTable> = {
  closure: {
    columns: [
      { id: 'REG', short: 'Reg', name: 'Regular', say: 'A DFA can be swapped, reversed and run beside another DFA.' },
      { id: 'DCFL', short: 'DCFL', name: 'Deterministic context-free', say: 'One run and no guess: the answers can be swapped, but two machines cannot be mixed.' },
      { id: 'CFL', short: 'CFL', name: 'Context-free', say: 'A grammar can choose, join and repeat. One stack cannot check two things at once.' },
      { id: 'CSL', short: 'CSL', name: 'Context-sensitive', say: 'Two checks can share the same cells, one after the other. Erasing letters breaks the space limit.' },
      { id: 'REC', short: 'Rec', name: 'Recursive', say: 'Every test halts, so tests can be combined and answers swapped. Erasing letters hides how long to wait.' },
      { id: 'RE', short: 'RE', name: 'Recursively enumerable', say: 'Machines can run in turns until one says yes. Nobody can wait for a no.' },
    ],
    rows: [
      { id: 'union', short: 'Union', name: 'union' },
      { id: 'intersection', short: 'Intersection', name: 'intersection' },
      { id: 'complement', short: 'Complement', name: 'complement' },
      { id: 'difference', short: 'Difference', name: 'difference' },
      { id: 'concatenation', short: 'Joining', name: 'joining (concatenation)' },
      { id: 'star', short: 'Star', name: 'star' },
      { id: 'reversal', short: 'Reversal', name: 'reversal' },
      { id: 'with_regular', short: '∩ regular', name: 'intersection with a regular language' },
      { id: 'homomorphism', short: 'h(L)', name: 'homomorphism' },
      { id: 'inverse_homomorphism', short: 'h⁻¹(L)', name: 'inverse homomorphism' },
      { id: 'subset', short: 'Subset', name: 'subset' },
    ],
    yes: 'closed',
    no: 'not closed',
    cell: (c, r) => CLOSURE[c][r],
  },
  decidable: {
    columns: [
      { id: 'REG', short: 'DFA', name: 'DFA, NFA or regular expression', say: 'Build the machine you need and look at its graph.' },
      { id: 'DCFL', short: 'DPDA', name: 'deterministic PDA', say: 'The complement is a DPDA again, so “every string” becomes a test for emptiness. Two DPDAs can still hide Post’s dominoes.' },
      { id: 'CFL', short: 'CFG', name: 'CFG or PDA', say: 'Only the three questions you can read from the rules of one grammar.' },
      { id: 'CSL', short: 'LBA', name: 'linear bounded automaton', say: 'One string needs finitely many configurations. A question about all strings can hide a whole Turing machine.' },
      { id: 'REC', short: 'Halts', name: 'machine that always halts', say: 'You can run it on one string. You cannot run it on all of them.' },
      { id: 'RE', short: 'TM', name: 'any Turing machine', say: 'Even one string may keep you waiting for ever.' },
    ],
    rows: [
      { id: 'membership', short: 'w in L?', name: 'is w in L' },
      { id: 'emptiness', short: 'L = ∅?', name: 'is L empty' },
      { id: 'finiteness', short: 'L finite?', name: 'is L finite' },
      { id: 'universality', short: 'L = Σ*?', name: 'does L hold every string' },
      { id: 'equality', short: 'L₁ = L₂?', name: 'are two languages equal' },
      { id: 'disjoint', short: 'L₁ ∩ L₂ = ∅?', name: 'do two languages have no common string' },
      { id: 'regular', short: 'L regular?', name: 'is L regular' },
    ],
    yes: 'decidable',
    no: 'undecidable',
    cell: (c, r) => DECIDABLE[c][r],
  },
}

/** A table, or only some rows of it. */
export const tableOf = (name: TableName, rows?: string[]): BigTable => (rows ? { ...TABLES[name], rows: TABLES[name].rows.filter((r) => rows.includes(r.id)) } : TABLES[name])

/** The rows of a column that say no, or all that say yes when those are fewer. */
export function exceptions(t: BigTable, col: string): { all: boolean | null; yes: Row[]; no: Row[] } {
  const yes = t.rows.filter((r) => t.cell(col, r.id)[0])
  const no = t.rows.filter((r) => !t.cell(col, r.id)[0])
  return { all: no.length === 0 ? true : yes.length === 0 ? false : null, yes, no }
}

/* ------------------------------------------------------- which class is it? */

export const GATES = [
  { ask: 'Is a fixed amount of memory enough?', cls: 'Regular' },
  { ask: 'Is one stack enough, with no guessing?', cls: 'Deterministic CFL' },
  { ask: 'Is one stack enough, with guessing?', cls: 'Context-free' },
  { ask: 'Are the cells of the input enough?', cls: 'Context-sensitive' },
  { ask: 'Does some machine always halt with the answer?', cls: 'Recursive' },
  { ask: 'Does some machine say yes to every member?', cls: 'Recursively enumerable' },
] as const
export const NONE = 'Not even RE'

export interface Case {
  /** On the button. */
  name: string
  /** In words. */
  says: string
  /** One reason per gate it meets: a no for each but the last. When it passes none, there are six. */
  why: string[]
  /** The gate it passes (0 to 5), or 6 when none. */
  at: number
}

export const CASES = {
  parity: { name: 'i + j even', says: 'aⁱbʲ where i + j is even', at: 0, why: ['Yes. The states only keep “even or odd” and “has a b come yet”.'] },
  hundred: { name: 'aⁿbⁿ, n ≤ 100', says: 'aⁿbⁿ where n is at most 100', at: 0, why: ['Yes. There are 101 strings, and every finite language is regular.'] },
  equal: { name: 'aⁿbⁿ', says: 'aⁿbⁿ for every n', at: 1, why: ['No. The number of a’s has no limit, and it must be remembered.', 'Yes. Push for each a, pop for each b. Every letter says what to do.'] },
  either: { name: 'i = j or j = k', says: 'aⁱbʲcᵏ where i = j or j = k', at: 2, why: ['No. Counts without a limit are compared.', 'No. Before the b’s come, the machine would have to know which pair to compare.', 'Yes. Guess the pair, then compare it with the stack.'] },
  mirror: { name: 'wwᴿ', says: 'a word, then the same word backwards', at: 2, why: ['No. The whole first half must be remembered.', 'No. Nothing marks the middle, so the machine cannot know when to start popping.', 'Yes. Guess the middle. The stack gives the word back in reverse.'] },
  three: { name: 'aⁿbⁿcⁿ', says: 'three equal blocks', at: 3, why: ['No. The counts have no limit.', 'No. One stack cannot do it even with guessing.', 'No. Checking a’s against b’s empties the stack, and nothing is left for the c’s.', 'Yes. Cross off one a, one b and one c in each round, inside the input.'] },
  copy: { name: 'ww', says: 'a word, then the same word again', at: 3, why: ['No. The whole first half must be remembered.', 'No. One stack cannot do it even with guessing.', 'No. The stack gives the word back in reverse, but it is needed in order.', 'Yes. Compare letter by letter and mark what is done, inside the input.'] },
  sums: { name: 'true sums', says: 'true sentences about whole numbers that use only + and =, with “for all” and “there is”', at: 4, why: ['No. Brackets nest to any depth.', 'No. One stack cannot do it even with guessing.', 'No. Every context-free language passes the next question, and this one fails it.', 'No. It is proved that some short sentences need far more space than their own length.', 'Yes. Presburger’s method (1929) always ends with true or false.'] },
  halts: { name: 'M halts on w', says: 'all pairs (M, w) where M halts on w', at: 5, why: ['No. Even endless memory does not decide this, as the fifth question shows.', 'No. A stack machine like this always gives an answer, and this set has no decider.', 'No. Every context-free language has a decider, and this one has none.', 'No. Every context-sensitive language has a decider too.', 'No. This is the halting problem.', 'Yes. Run M on w and say yes when it halts.'] },
  loops: { name: 'M loops on w', says: 'all pairs (M, w) where M runs for ever on w', at: 6, why: ['No. Even endless memory does not decide this, as the fifth question shows.', 'No. A stack machine like this always gives an answer, and this set has no decider.', 'No. Every context-free language has a decider, and this one has none.', 'No. Every context-sensitive language has a decider too.', 'No. With a decider for looping you could decide halting.', 'No. Halting is RE. If looping were RE too, halting would be recursive.'] },
  mod3: { name: 'i ≡ j (mod 3)', says: 'aⁱbʲ where i and j leave the same remainder by 3', at: 0, why: ['Yes. Keep the remainder of the a’s, then count it back with the b’s. No count grows.'] },
  even: { name: 'aⁿ, n even', says: 'an even number of a’s', at: 0, why: ['Yes. Two states: even and odd.'] },
  marked: { name: 'wcwᴿ', says: 'a word, a c, then the word backwards', at: 1, why: ['No. The whole first half must be remembered.', 'Yes. The c says where the middle is. Push before it, pop after it.'] },
  nested: { name: 'aᵐbⁿcⁿdᵐ', says: 'two pairs of equal blocks, one pair inside the other', at: 1, why: ['No. Counts without a limit are compared.', 'Yes. Push the a’s and the b’s. The c’s take the b’s off, then the d’s take the a’s off.'] },
  crossing: { name: 'aᵐbⁿcᵐdⁿ', says: 'two pairs of equal blocks that cross', at: 3, why: ['No. Counts without a limit are compared.', 'No. One stack cannot do it even with guessing.', 'No. When the c’s come, the b’s lie on top of the a’s they need.', 'Yes. Cross off an a with each c, then a b with each d, inside the input.'] },
  notcopy: { name: 'not ww', says: 'every string that is not a word written twice', at: 2, why: ['No. Its complement would be regular too, and ww is not.', 'No. Its complement would be deterministic context-free too, and ww is not even context-free.', 'Yes. Odd length is easy. For even length, guess one place where the two halves differ, and count with the stack.'] },
  prime: { name: 'aᵖ, p prime', says: 'as many a’s as a prime number', at: 3, why: ['No. The gaps between primes never settle into a repeating pattern.', 'No. One stack cannot do it even with guessing.', 'No. Over one letter every context-free language is regular, and this one is not.', 'Yes. Try every divisor by crossing off a’s, inside the input.'] },
  someword: { name: 'L(M) is not empty', says: 'all machines M that accept at least one string', at: 5, why: ['No. Even endless memory does not decide this, as the fifth question shows.', 'No. A stack machine like this always gives an answer, and this set has no decider.', 'No. Every context-free language has a decider, and this one has none.', 'No. Every context-sensitive language has a decider too.', 'No. It is a question about the language of M, so Rice’s theorem applies.', 'Yes. Run M on all strings in turns, and say yes when one is accepted.'] },
  noword: { name: 'L(M) is empty', says: 'all machines M that accept no string', at: 6, why: ['No. Even endless memory does not decide this, as the fifth question shows.', 'No. A stack machine like this always gives an answer, and this set has no decider.', 'No. Every context-free language has a decider, and this one has none.', 'No. Every context-sensitive language has a decider too.', 'No. It is a question about the language of M, so Rice’s theorem applies.', 'No. “Not empty” is RE. If “empty” were RE too, both would be recursive.'] },
} satisfies Record<string, Case>
export type CaseId = keyof typeof CASES
