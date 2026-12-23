import { trace } from '../../../engine/tracer'
import type { Tracer } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { inversions, nums } from './algorithms1'

/*
 * Elementary sorts, part 2: insertion sort (shifting into a hole), how the
 * three sorts react to sorted and reversed input, stability (selection breaks
 * ties, insertion keeps them, two-key sorting), and custom comparators
 * (length then alphabet, the largest number).
 */

let holes = 0
const hole = () => ({ id: `sb-hole-${holes++}`, v: null as Scalar })

interface InsertOpts {
  label: string
  bars?: boolean
  /** True when y must move right to make room for key (y goes after key). */
  after: (y: Scalar, key: Scalar) => boolean
  lift: (key: Scalar, i: number) => string
  shift: (y: Scalar, key: Scalar) => string
  stop: (y: Scalar, key: Scalar) => string
  place: (key: Scalar, at: number, sorted: Scalar[]) => string
  done: (sorted: Scalar[], shifts: number) => string
}

/** Insertion sort with a visible hole: the key is lifted out, bigger values slide right, the key drops in. */
function insertionTrace(t: Tracer, vals: Scalar[], o: InsertOpts) {
  const n = vals.length
  const A = t.array('a', vals, { label: o.label, bars: o.bars })
  const K = t.array('key', [null], { label: 'key' })
  let shifts = 0
  let comparisons = 0
  const sorted = (upto: number) => A.range([{ from: 0, to: upto, role: 'window', label: 'sorted' }])
  for (let i = 1; i < n; i++) {
    const keyCell = A.cells[i]
    const key = keyCell.v
    K.cells[0] = keyCell
    A.cells[i] = hole()
    A.clear().ptr('hole', i)
    K.clear().role(0, 'active')
    sorted(i - 1)
    t.step('lift', o.lift(key, i), { i, key, shifts, comparisons })
    let j = i - 1
    while (j >= 0) {
      comparisons++
      const y = A.cells[j].v
      if (o.after(y, key)) {
        A.move(j + 1, j)
        shifts++
        A.clear().ptr('hole', j).role(j + 1, 'compare')
        sorted(i)
        t.step('shift', o.shift(y, key), { i, key, shifts, comparisons })
        j--
      } else {
        A.clear().ptr('hole', j + 1).role(j, 'compare')
        sorted(i)
        t.step('cmp', o.stop(y, key), { i, key, shifts, comparisons })
        break
      }
    }
    A.cells[j + 1] = K.cells[0]
    K.cells[0] = hole()
    A.clear().ptr('hole', null).role(j + 1, 'compare')
    K.clear()
    sorted(i)
    t.step('place', o.place(key, j + 1, A.values().slice(0, i + 1)), { i, key, shifts, comparisons })
  }
  A.clear().range([])
  for (let i = 0; i < n; i++) A.role(i, 'done')
  t.step('done', o.done(A.values(), shifts), { shifts, comparisons })
}

/* ───────────────────────── Insertion sort ───────────────────────── */

export const sbInsertion: Algorithm = {
  id: 'sb-insertion',
  title: 'Insertion sort: lift the next value, slide bigger ones right, drop it in',
  blurb: 'The left part is always sorted. Take the next value out, shift every bigger value in the sorted part one cell right, and put the value into the gap.',
  legend: { window: 'sorted part', active: 'the key being inserted', compare: 'value compared with the key' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '5 2 4 6 1 3', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 7), 1, 20)) }),
  code: {
    pseudo: `
function insertionSort(a)
  for i ← 1 to n − 1
    key ← a[i]                                       // @lift
    j ← i − 1
    while j ≥ 0 and a[j] > key                       // @cmp
      a[j + 1] ← a[j]; j ← j − 1                     // @shift
    a[j + 1] ← key                                   // @place
  return a                                           // @done`,
    cpp: `
void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i];                                // @lift
        int j = i - 1;
        while (j >= 0 && a[j] > key) {                 // @cmp
            a[j + 1] = a[j]; j--;                      // @shift
        }
        a[j + 1] = key;                                // @place
    }
}                                                      // @done`,
    java: `
static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i];                                // @lift
        int j = i - 1;
        while (j >= 0 && a[j] > key) {                 // @cmp
            a[j + 1] = a[j]; j--;                      // @shift
        }
        a[j + 1] = key;                                // @place
    }
}                                                      // @done`,
    python: `
def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]                                    # @lift
        j = i - 1
        while j >= 0 and a[j] > key:                  # @cmp
            a[j + 1] = a[j]; j -= 1                   # @shift
        a[j + 1] = key                                # @place
    return a                                          # @done`,
    js: `
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];                                  // @lift
    let j = i - 1;
    while (j >= 0 && a[j] > key) {                     // @cmp
      a[j + 1] = a[j]; j--;                            // @shift
    }
    a[j + 1] = key;                                    // @place
  }
  return a;                                            // @done
}`,
    c: `
void insertion_sort(int *a, int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i];                                // @lift
        int j = i - 1;
        while (j >= 0 && a[j] > key) {                 // @cmp
            a[j + 1] = a[j]; j--;                      // @shift
        }
        a[j + 1] = key;                                // @place
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8)
      const inv = inversions(a)
      insertionTrace(t, a, {
        label: 'a',
        bars: true,
        after: (y, key) => (y as number) > (key as number),
        lift: (key, i) => `Lift key = ${key} out of a[${i}]. a[0..${i - 1}] is sorted; the key must find its place in it.`,
        shift: (y, key) => `${y} > ${key}: slide ${y} one cell right. The gap moves left.`,
        stop: (y, key) => `${y} ≤ ${key}: stop. Everything further left is smaller still.`,
        place: (key, at, s) => `Drop ${key} into a[${at}]. The sorted part is now ${s.join(' ')}.`,
        done: (_s, shifts) => `Sorted with ${shifts} shift${shifts === 1 ? '' : 's'}, exactly the ${inv} inversion${inv === 1 ? '' : 's'} of the input. Few inversions means little work.`,
      })
    }),
}

/* ───────────────────────── Sorted, nearly sorted, reversed ───────────────────────── */

function workOf(a0: number[]) {
  const n = a0.length
  let a = [...a0]
  const bubble = { comparisons: 0, swaps: 0 }
  for (let i = 0; i + 1 < n; i++) {
    let swapped = false
    for (let j = 0; j + 1 < n - i; j++) {
      bubble.comparisons++
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        bubble.swaps++
        swapped = true
      }
    }
    if (!swapped) break
  }
  a = [...a0]
  const selection = { comparisons: 0, swaps: 0 }
  for (let i = 0; i + 1 < n; i++) {
    let m = i
    for (let j = i + 1; j < n; j++) {
      selection.comparisons++
      if (a[j] < a[m]) m = j
    }
    if (m !== i) {
      ;[a[i], a[m]] = [a[m], a[i]]
      selection.swaps++
    }
  }
  a = [...a0]
  const insertion = { comparisons: 0, shifts: 0 }
  for (let i = 1; i < n; i++) {
    const key = a[i]
    let j = i - 1
    while (j >= 0) {
      insertion.comparisons++
      if (a[j] <= key) break
      a[j + 1] = a[j]
      insertion.shifts++
      j--
    }
    a[j + 1] = key
  }
  return { bubble, selection, insertion }
}

export const sbAdaptive: Algorithm = {
  id: 'sb-adaptive',
  title: 'Same input, three sorts: who notices that it is almost sorted?',
  blurb: 'Bubble sort with an early exit and insertion sort do less work when the input is nearly sorted (they are adaptive). Selection sort always scans everything.',
  legend: { done: 'already in its final cell' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '1 2 4 3 5 6 8 7', maxLen: 10 }],
  random: () => {
    const n = rint(6, 9)
    const a = Array.from({ length: n }, (_, i) => i + 1)
    const kind = rint(0, 2)
    if (kind === 1) a.reverse()
    if (kind === 2) for (let s = 0; s < 2; s++) {
      const i = rint(0, n - 2)
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
    }
    return { arr: list(a) }
  },
  code: {
    pseudo: `
// run all three sorts on copies of the same input     // @input
bubble: stop after a pass with no swap               // @bubble
selection: n(n − 1)/2 comparisons, always            // @selection
insertion: n − 1 + (number of inversions) at most    // @insertion
// nearly sorted: insertion and bubble win            // @verdict`,
    cpp: `
// run all three sorts on copies of the same input     // @input
bubbleSort(b);      // stops after a pass with no swap // @bubble
selectionSort(s);   // always n(n-1)/2 comparisons     // @selection
insertionSort(c);   // about n + inversions            // @insertion
// nearly sorted: insertion and bubble win            // @verdict`,
    java: `
// run all three sorts on copies of the same input     // @input
bubbleSort(b);      // stops after a pass with no swap // @bubble
selectionSort(s);   // always n(n-1)/2 comparisons     // @selection
insertionSort(c);   // about n + inversions            // @insertion
// nearly sorted: insertion and bubble win            // @verdict`,
    python: `
# run all three sorts on copies of the same input     # @input
bubble_sort(b)      # stops after a pass with no swap # @bubble
selection_sort(s)   # always n(n-1)/2 comparisons     # @selection
insertion_sort(c)   # about n + inversions            # @insertion
# nearly sorted: insertion and bubble win            # @verdict`,
    js: `
// run all three sorts on copies of the same input     // @input
bubbleSort(b);      // stops after a pass with no swap // @bubble
selectionSort(s);   // always n(n-1)/2 comparisons     // @selection
insertionSort(c);   // about n + inversions            // @insertion
// nearly sorted: insertion and bubble win            // @verdict`,
    c: `
// run all three sorts on copies of the same input     // @input
bubble_sort(b, n);     // stops after a pass with no swap // @bubble
selection_sort(s, n);  // always n(n-1)/2 comparisons  // @selection
insertion_sort(c, n);  // about n + inversions         // @insertion
// nearly sorted: insertion and bubble win            // @verdict`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 10)
      const n = a.length
      const inv = inversions(a)
      const w = workOf(a)
      const sortedA = [...a].sort((x, y) => x - y)
      const A = t.array('a', a, { label: 'input', bars: true })
      let misplaced = 0
      for (let i = 0; i < n; i++) {
        if (a[i] === sortedA[i]) A.role(i, 'done')
        else misplaced++
      }
      const shape = inv === 0 ? 'already sorted' : inv === (n * (n - 1)) / 2 ? 'reversed' : inv <= n ? 'nearly sorted' : 'shuffled'
      t.step('input', `The input is ${shape}: ${inv} inversion${inv === 1 ? '' : 's'} out of a possible ${(n * (n - 1)) / 2}. ${n - misplaced} of ${n} values already sit in their final cell.`, { n, inversions: inv })
      t.step('bubble', `Bubble sort with the early exit: ${w.bubble.comparisons} comparisons, ${w.bubble.swaps} swaps. It stops after the first pass with no swap.`, { inversions: inv, comparisons: w.bubble.comparisons, swaps: w.bubble.swaps })
      t.step('selection', `Selection sort: ${w.selection.comparisons} comparisons, as always n(n − 1)/2. It cannot tell sorted input from shuffled input.`, { inversions: inv, comparisons: w.selection.comparisons, swaps: w.selection.swaps })
      t.step('insertion', `Insertion sort: ${w.insertion.comparisons} comparisons, ${w.insertion.shifts} shifts. The shifts equal the inversions, ${inv}.`, { inversions: inv, comparisons: w.insertion.comparisons, shifts: w.insertion.shifts })
      const best = Math.min(w.bubble.comparisons, w.selection.comparisons, w.insertion.comparisons)
      const who = [w.insertion.comparisons === best && 'insertion', w.bubble.comparisons === best && 'bubble', w.selection.comparisons === best && 'selection'].filter(Boolean).join(' and ')
      t.step('verdict', `Fewest comparisons here: ${who}. Insertion sort does about n + inversions work, so it is the elementary sort to pick for nearly sorted data.`, { bubble: w.bubble.comparisons, selection: w.selection.comparisons, insertion: w.insertion.comparisons })
    }),
}

/* ───────────────────────── Stability: selection sort breaks ties ───────────────────────── */

/** Label equal values a, b, c… in the order they appear, so ties can be followed. */
const tagged = (a: number[]) => {
  const seen = new Map<number, number>()
  return a.map((x) => {
    const k = seen.get(x) ?? 0
    seen.set(x, k + 1)
    return `${x}${'abcdefgh'[k]}`
  })
}
const keyOf = (s: Scalar) => parseInt(String(s), 10)
const tieOrder = (cards: Scalar[]) => {
  const groups = new Map<number, string[]>()
  for (const c of cards) {
    const k = keyOf(c)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(String(c))
  }
  return [...groups.values()].filter((g) => g.length > 1)
}

export const sbUnstable: Algorithm = {
  id: 'sb-unstable',
  title: 'Selection sort is not stable: a long swap can jump over an equal value',
  blurb: 'Cards are sorted by number; the letter only shows the original order. Selection sort swaps the minimum into place from far away, and that swap can carry a card past its equal twin.',
  legend: { compare: 'the two cards swapped', done: 'sorted prefix' },
  inputs: [{ name: 'arr', label: 'Card numbers', type: 'array', default: '3 4 3 1 2', maxLen: 8 }],
  random: () => {
    const opts = ['3 4 3 1 2', '2 2 1', '3 1 3 2 1', '5 3 5 2 1', '2 3 2 1', '4 2 4 1']
    return { arr: opts[rint(0, opts.length - 1)] }
  },
  code: {
    pseudo: `
function selectionSort(cards)          // by number only   // @start
  for i ← 0 to n − 2
    m ← index of the smallest number in cards[i..]
    if m = i: nothing moves                          // @keep
    swap cards[i], cards[m]   // may jump over an equal card  // @swap
  // equal numbers may have changed order              // @done`,
    cpp: `
for (int i = 0; i + 1 < n; i++) {                      // @start
    int m = i;
    for (int j = i + 1; j < n; j++) if (num[j] < num[m]) m = j;
    if (m == i) continue;                              // @keep
    swap(card[i], card[m]);   // may jump over an equal card // @swap
}
// equal numbers may have changed order               // @done`,
    java: `
for (int i = 0; i + 1 < n; i++) {                      // @start
    int m = i;
    for (int j = i + 1; j < n; j++) if (num[j] < num[m]) m = j;
    if (m == i) continue;                              // @keep
    swap(card, i, m);         // may jump over an equal card // @swap
}
// equal numbers may have changed order               // @done`,
    python: `
for i in range(n - 1):                                # @start
    m = min(range(i, n), key=lambda j: num[j])
    if m == i:
        continue                                      # @keep
    card[i], card[m] = card[m], card[i]  # may jump over an equal card  # @swap
# equal numbers may have changed order               # @done`,
    js: `
for (let i = 0; i + 1 < n; i++) {                      // @start
  let m = i;
  for (let j = i + 1; j < n; j++) if (num[j] < num[m]) m = j;
  if (m === i) continue;                               // @keep
  [card[i], card[m]] = [card[m], card[i]];  // may jump over an equal card // @swap
}
// equal numbers may have changed order               // @done`,
    c: `
for (int i = 0; i + 1 < n; i++) {                      // @start
    int m = i;
    for (int j = i + 1; j < n; j++) if (num[j] < num[m]) m = j;
    if (m == i) continue;                              // @keep
    swap_cards(&card[i], &card[m]);  // may jump over an equal card // @swap
}
// equal numbers may have changed order               // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const cards: Scalar[] = tagged(nums(arr, 2, 8, 0, 9))
      const n = cards.length
      const A = t.array('a', cards, { label: 'cards' })
      t.step('start', `Sort the cards by number with selection sort. The letters mark the original order of equal numbers: ${cards.join(' ')}.`, { n })
      for (let i = 0; i + 1 < n; i++) {
        let m = i
        for (let j = i + 1; j < n; j++) if (keyOf(cards[j]) < keyOf(cards[m])) m = j
        if (m === i) {
          A.clear().role(i, 'compare')
          for (let d = 0; d < i; d++) A.role(d, 'done')
          t.step('keep', `${cards[i]} is already the smallest card left and already at position ${i}: nothing moves.`, { i })
          continue
        }
        const jumped = cards.slice(i + 1, m).filter((c) => keyOf(c) === keyOf(cards[i]))
        ;[cards[i], cards[m]] = [cards[m], cards[i]]
        A.swap(i, m)
        A.clear().role(i, 'compare').role(m, 'compare')
        for (let d = 0; d < i; d++) A.role(d, 'done')
        const note = jumped.length
          ? ` ${cards[m]} jumps over ${jumped.join(', ')}, a card with the same number: their order flips.`
          : ''
        t.step('swap', `Swap the smallest, ${cards[i]}, into position ${i}.${note}`, { i, m })
      }
      A.clear()
      for (let d = 0; d < n; d++) A.role(d, 'done')
      const ties = tieOrder(cards)
      const broken = ties.filter((g) => g.some((c, k) => k > 0 && c < g[k - 1]))
      t.step('done', broken.length
        ? `Sorted by number, but ${broken.map((g) => g.join(' before ')).join('; ')}: equal cards no longer keep their original order. Selection sort is not stable.`
        : `Sorted by number, and this time equal cards kept their order. That was luck: other inputs flip them, so selection sort is not stable.`, { stable: broken.length === 0 })
    }),
}

/* ───────────────────────── Stability: insertion sort keeps ties ───────────────────────── */

export const sbStable: Algorithm = {
  id: 'sb-stable',
  title: 'Insertion sort is stable: a key never slides past an equal value',
  blurb: 'Values only move right while they are strictly bigger than the key. An equal card stops the key, so cards with the same number keep the order they came in.',
  legend: { window: 'sorted part', active: 'the card being inserted', compare: 'card compared with it' },
  inputs: [{ name: 'arr', label: 'Card numbers', type: 'array', default: '3 4 3 1 2', maxLen: 8 }],
  random: () => {
    const opts = ['3 4 3 1 2', '2 2 1', '3 1 3 2 1', '5 3 5 2 1', '2 3 2 1', '4 2 4 1']
    return { arr: opts[rint(0, opts.length - 1)] }
  },
  code: {
    pseudo: `
function insertionSort(cards)          // by number only
  for i ← 1 to n − 1
    key ← cards[i]                                   // @lift
    while j ≥ 0 and num(cards[j]) > num(key)         // @cmp
      shift cards[j] right                           // @shift
    put key in the gap                               // @place
  // equal numbers keep their order: stable          // @done`,
    cpp: `
for (int i = 1; i < n; i++) {
    Card key = card[i];                                // @lift
    int j = i - 1;
    while (j >= 0 && card[j].num > key.num) {          // @cmp
        card[j + 1] = card[j]; j--;                    // @shift
    }
    card[j + 1] = key;                                 // @place
}
// equal numbers keep their order: stable             // @done`,
    java: `
for (int i = 1; i < n; i++) {
    Card key = card[i];                                // @lift
    int j = i - 1;
    while (j >= 0 && card[j].num > key.num) {          // @cmp
        card[j + 1] = card[j]; j--;                    // @shift
    }
    card[j + 1] = key;                                 // @place
}
// equal numbers keep their order: stable             // @done`,
    python: `
for i in range(1, n):
    key = card[i]                                     # @lift
    j = i - 1
    while j >= 0 and card[j].num > key.num:           # @cmp
        card[j + 1] = card[j]; j -= 1                 # @shift
    card[j + 1] = key                                 # @place
# equal numbers keep their order: stable             # @done`,
    js: `
for (let i = 1; i < n; i++) {
  const key = card[i];                                 // @lift
  let j = i - 1;
  while (j >= 0 && card[j].num > key.num) {            // @cmp
    card[j + 1] = card[j]; j--;                        // @shift
  }
  card[j + 1] = key;                                   // @place
}
// equal numbers keep their order: stable             // @done`,
    c: `
for (int i = 1; i < n; i++) {
    struct card key = card[i];                         // @lift
    int j = i - 1;
    while (j >= 0 && card[j].num > key.num) {          // @cmp
        card[j + 1] = card[j]; j--;                    // @shift
    }
    card[j + 1] = key;                                 // @place
}
// equal numbers keep their order: stable             // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const cards = tagged(nums(arr, 2, 8, 0, 9))
      insertionTrace(t, cards, {
        label: 'cards',
        after: (y, key) => keyOf(y) > keyOf(key),
        lift: (key, i) => `Lift card ${key} out of position ${i}.`,
        shift: (y, key) => `${y} has a bigger number than ${key}: slide it right.`,
        stop: (y, key) => (keyOf(y) === keyOf(key)
          ? `${y} has the same number as ${key}. Equal is not bigger, so ${key} stops behind it and stays after it.`
          : `${y} has a smaller number than ${key}: stop.`),
        place: (key, at, s) => `Put ${key} at position ${at}: ${s.join(' ')}.`,
        done: (s) => {
          const ties = tieOrder(s)
          return ties.length
            ? `Sorted by number, and ${ties.map((g) => g.join(' still before ')).join('; ')}. Equal cards kept their order: insertion sort is stable.`
            : 'Sorted by number. No two cards share a number here; try 3 4 3 1 2 to watch a tie.'
        },
      })
    }),
}

/* ───────────────────────── Two keys with a stable sort ───────────────────────── */

const NAMES = ['Dev', 'Anu', 'Fay', 'Bo', 'Eli', 'Cyd', 'Hal', 'Gia']

export const sbTwoKeys: Algorithm = {
  id: 'sb-two-keys',
  title: 'Sort by two keys: the minor key first, then a stable sort on the major key',
  blurb: 'To rank by marks, with ties in alphabetical order: sort by name, then stable-sort by marks. Students with equal marks stay in the name order from the first sort.',
  legend: { window: 'placed by marks', compare: 'record just inserted' },
  inputs: [{ name: 'arr', label: 'Marks (one per student)', type: 'array', default: '70 90 70 80 90 80', maxLen: 8 }],
  random: () => ({ arr: list(Array.from({ length: rint(5, 8) }, () => [60, 70, 80, 90][rint(0, 3)])) }),
  code: {
    pseudo: `
function rank(students)
  // records arrive in any order                     // @start
  stable sort by name, A to Z                        // @by-name
  stable sort by marks, high to low                  // @insert
  // equal marks keep the name order                 // @done`,
    cpp: `
// records arrive in any order                         // @start
stable_sort(s.begin(), s.end(), [](auto& x, auto& y) { return x.name < y.name; });   // @by-name
stable_sort(s.begin(), s.end(), [](auto& x, auto& y) { return x.marks > y.marks; }); // @insert
// equal marks keep the name order                     // @done`,
    java: `
// records arrive in any order                         // @start
s.sort(Comparator.comparing(r -> r.name));             // @by-name
s.sort((x, y) -> y.marks - x.marks);  // List.sort is stable // @insert
// equal marks keep the name order                     // @done`,
    python: `
# records arrive in any order                         # @start
s.sort(key=lambda r: r.name)                          # @by-name
s.sort(key=lambda r: -r.marks)   # sort is stable     # @insert
# equal marks keep the name order                     # @done`,
    js: `
// records arrive in any order                         // @start
s.sort((x, y) => x.name.localeCompare(y.name));        // @by-name
s.sort((x, y) => y.marks - x.marks);  // stable since ES2019 // @insert
// equal marks keep the name order                     // @done`,
    c: `
// records arrive in any order; qsort is not stable    // @start
insertion_sort_by_name(s, n);                          // @by-name
insertion_sort_by_marks_desc(s, n);  // stable         // @insert
// equal marks keep the name order                     // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const marks = nums(arr, 2, 8, 0, 100)
      const recs = marks.map((m, i) => ({ name: NAMES[i], marks: m }))
      const show = (r: { name: string; marks: number }) => `${r.name} ${r.marks}`
      const A = t.array('a', recs.map(show), { label: 'students' })
      t.step('start', 'Rank by marks, high to low; students with equal marks go in alphabetical order.', { n: recs.length })
      const ids = A.cells.map((c) => c.id)
      const order = recs.map((r, i) => ({ r, id: ids[i] }))
      order.sort((x, y) => (x.r.name < y.r.name ? -1 : x.r.name > y.r.name ? 1 : 0))
      order.forEach((o, k) => (A.cells[k] = { id: o.id, v: show(o.r) }))
      t.step('by-name', `First pass, by name: ${order.map((o) => o.r.name).join(', ')}. Marks are ignored for now.`, { pass: 1 })
      // Second pass: stable insertion sort by marks, descending, one frame per record placed.
      for (let i = 1; i < order.length; i++) {
        const cur = order[i]
        let j = i - 1
        while (j >= 0 && order[j].r.marks < cur.r.marks) {
          order[j + 1] = order[j]
          j--
        }
        order[j + 1] = cur
        order.forEach((o, k) => (A.cells[k] = { id: o.id, v: show(o.r) }))
        A.clear().role(j + 1, 'compare').range([{ from: 0, to: i, role: 'window', label: 'by marks' }])
        const tie = j >= 0 && order[j].r.marks === cur.r.marks
        t.step('insert', tie
          ? `${cur.r.name} (${cur.r.marks}) stops behind ${order[j].r.name}, who has the same marks. The name order from pass 1 survives.`
          : `${cur.r.name} (${cur.r.marks}) moves ahead of everyone with fewer marks.`, { pass: 2, placed: i + 1 })
      }
      A.clear().range([])
      for (let k = 0; k < order.length; k++) A.role(k, 'done')
      t.step('done', `Final ranking: ${order.map((o) => show(o.r)).join(', ')}. Ties are alphabetical because the second sort was stable.`, { pass: 2 })
    }),
}

/* ───────────────────────── Custom comparator: length, then alphabet ───────────────────────── */

const byLenThenAlpha = (x: string, y: string) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0)

export const sbComparator: Algorithm = {
  id: 'sb-comparator',
  title: 'A custom comparator: shorter words first, ties in dictionary order',
  blurb: 'A sort only ever asks one question: should x come before y? A comparator answers it. Here it compares lengths first and falls back to the letters on a tie.',
  legend: { window: 'sorted part', active: 'the word being inserted', compare: 'word compared with it' },
  inputs: [{ name: 's', label: 'Words (spaces between)', type: 'string', default: 'pear fig apple kiwi date' }],
  random: () => {
    const opts = ['pear fig apple kiwi date', 'cat ox bee ant zebra', 'go rust java c python', 'tea sun sky ice moon']
    return { s: opts[rint(0, opts.length - 1)] }
  },
  code: {
    pseudo: `
compare(x, y): by length, then alphabetically
insertion sort the words with compare:
  key ← w[i]                                         // @lift
  while j ≥ 0 and compare(w[j], key) > 0             // @cmp
    shift w[j] right                                 // @shift
  put key in the gap                                 // @place
// the same comparator works with any sort           // @done`,
    cpp: `
sort(w.begin(), w.end(), [](const string& x, const string& y) {
    if (x.size() != y.size()) return x.size() < y.size();
    return x < y;
});
// what sort does inside, one insertion at a time:
//   key = w[i]                                        // @lift
//   while (j >= 0 && before(key, w[j]))               // @cmp
//       w[j + 1] = w[j], j--                          // @shift
//   w[j + 1] = key                                    // @place
// done                                                // @done`,
    java: `
w.sort((x, y) -> x.length() != y.length()
        ? Integer.compare(x.length(), y.length())
        : x.compareTo(y));
// what sort does inside, one insertion at a time:
//   key = w[i]                                        // @lift
//   while (j >= 0 && cmp(w[j], key) > 0)              // @cmp
//       w[j + 1] = w[j], j--                          // @shift
//   w[j + 1] = key                                    // @place
// done                                                // @done`,
    python: `
w.sort(key=lambda x: (len(x), x))
# what sort does inside, one insertion at a time:
#   key = w[i]                                        # @lift
#   while j >= 0 and (len(w[j]), w[j]) > (len(key), key):  # @cmp
#       w[j + 1] = w[j]; j -= 1                       # @shift
#   w[j + 1] = key                                    # @place
# done                                                # @done`,
    js: `
w.sort((x, y) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0));
// what sort does inside, one insertion at a time:
//   key = w[i]                                        // @lift
//   while (j >= 0 && cmp(w[j], key) > 0)              // @cmp
//       w[j + 1] = w[j], j--                          // @shift
//   w[j + 1] = key                                    // @place
// done                                                // @done`,
    c: `
int cmp(const void *p, const void *q) {
    const char *x = *(const char **)p, *y = *(const char **)q;
    size_t a = strlen(x), b = strlen(y);
    if (a != b) return a < b ? -1 : 1;
    return strcmp(x, y);
}
qsort(w, n, sizeof(char *), cmp);
// inside, one insertion at a time: key = w[i]         // @lift
//   while (j >= 0 && cmp(&w[j], &key) > 0)            // @cmp
//       w[j + 1] = w[j], j--                          // @shift
//   w[j + 1] = key                                    // @place
// done                                                // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const words = String(s ?? '').trim().split(/\s+/).filter(Boolean)
      if (words.length < 2 || words.length > 7) throw new Error('Give 2 to 7 words.')
      if (words.some((w) => w.length > 8)) throw new Error('Keep each word to 8 letters or fewer.')
      const why = (y: string, key: string) =>
        y.length !== key.length ? `${y} has ${y.length} letters, ${key} has ${key.length}` : `both have ${y.length} letters, and "${y}" ${y < key ? 'comes before' : y > key ? 'comes after' : 'equals'} "${key}" in the dictionary`
      insertionTrace(t, words, {
        label: 'words',
        after: (y, key) => byLenThenAlpha(String(y), String(key)) > 0,
        lift: (key) => `Insert "${key}".`,
        shift: (y, key) => `compare("${y}", "${key}") > 0: ${why(String(y), String(key))}. "${y}" goes after: slide it right.`,
        stop: (y, key) => `compare("${y}", "${key}") ≤ 0: ${why(String(y), String(key))}. Stop.`,
        place: (key, at) => `"${key}" goes to position ${at}.`,
        done: (w) => `Sorted: ${w.join(', ')}. The sort never knew about lengths; it only asked the comparator.`,
      })
    }),
}

/* ───────────────────────── Custom comparator: the largest number ───────────────────────── */

export const sbLargest: Algorithm = {
  id: 'sb-largest',
  title: 'The largest number: x goes first when x followed by y beats y followed by x',
  blurb: 'Arrange numbers to form the biggest number. Neither numeric nor dictionary order works; compare the two ways of joining a pair instead.',
  legend: { window: 'sorted part', active: 'the number being inserted', compare: 'number compared with it' },
  inputs: [{ name: 'arr', label: 'Numbers', type: 'array', default: '3 30 34 5 9', maxLen: 7 }],
  random: () => {
    const opts = ['3 30 34 5 9', '10 2', '12 121 9', '8 89 898', '54 546 548 60', '1 20 3 40']
    return { arr: opts[rint(0, opts.length - 1)] }
  },
  code: {
    pseudo: `
before(x, y): x goes first when str(x) + str(y) > str(y) + str(x)
insertion sort with before:
  key ← a[i]                                         // @lift
  while j ≥ 0 and not before(a[j], key)              // @cmp
    shift a[j] right                                 // @shift
  put key in the gap                                 // @place
join the strings (print "0" if the first one is 0)   // @done`,
    cpp: `
sort(s.begin(), s.end(), [](const string& x, const string& y) { return x + y > y + x; });
// inside, one insertion at a time: key = s[i]          // @lift
//   while (j >= 0 && s[j] + key < key + s[j])          // @cmp
//       s[j + 1] = s[j], j--                          // @shift
//   s[j + 1] = key                                    // @place
// join; if s[0] == "0" the answer is "0"              // @done`,
    java: `
Arrays.sort(s, (x, y) -> (y + x).compareTo(x + y));
// inside, one insertion at a time: key = s[i]          // @lift
//   while (j >= 0 && (s[j] + key).compareTo(key + s[j]) < 0) // @cmp
//       s[j + 1] = s[j], j--                          // @shift
//   s[j + 1] = key                                    // @place
// join; if s[0] is "0" the answer is "0"              // @done`,
    python: `
from functools import cmp_to_key
s.sort(key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
# inside, one insertion at a time: key = s[i]          # @lift
#   while j >= 0 and s[j] + key < key + s[j]:          # @cmp
#       s[j + 1] = s[j]; j -= 1                       # @shift
#   s[j + 1] = key                                    # @place
# join; if s[0] == "0" the answer is "0"              # @done`,
    js: `
s.sort((x, y) => (y + x > x + y ? 1 : y + x < x + y ? -1 : 0));
// inside, one insertion at a time: key = s[i]          // @lift
//   while (j >= 0 && s[j] + key < key + s[j])          // @cmp
//       s[j + 1] = s[j], j--                          // @shift
//   s[j + 1] = key                                    // @place
// join; if s[0] === "0" the answer is "0"             // @done`,
    c: `
int cmp(const void *p, const void *q) {
    char xy[24], yx[24];
    sprintf(xy, "%s%s", *(char **)p, *(char **)q);
    sprintf(yx, "%s%s", *(char **)q, *(char **)p);
    return strcmp(yx, xy);
}
qsort(s, n, sizeof(char *), cmp);
// inside, one insertion at a time: key = s[i]          // @lift
//   while (j >= 0 && strcmp(s[j] key, key s[j]) < 0)   // @cmp
//       s[j + 1] = s[j], j--                          // @shift
//   s[j + 1] = key                                    // @place
// join; if s[0] is "0" the answer is "0"              // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 7, 0, 999).map(String)
      const before = (x: string, y: string) => x + y > y + x
      insertionTrace(t, a, {
        label: 'a',
        after: (y, key) => before(String(key), String(y)),
        lift: (key) => `Insert ${key}.`,
        shift: (y, key) => `${key}${y} > ${y}${key}, so ${key} must come before ${y}: slide ${y} right.`,
        stop: (y, key) => `${y}${key} ≥ ${key}${y}, so ${y} stays in front of ${key}. Stop.`,
        place: (key, at) => `${key} goes to position ${at}.`,
        done: (s) => {
          const joined = s.join('')
          const ans = joined.replace(/^0+(?=.)/, '')
          return `Join them: ${ans}. Plain number order or dictionary order can go wrong: for 3 and 30, dictionary order puts 30 first (303), the join test puts 3 first (330).`
        },
      })
    }),
}

