import type { Block, Page } from '../../../types'
import { dynamicArrays as oldDynamic, insertDelete as oldInsert, reverseRotate as oldReverse, searching as oldSearching, traversal as oldTraversal, whatIsAnArray as oldWhat } from './pages1'
import { amortized as oldAmortized, memoryCache, sortedSearch } from './pages3'

/*
  Arrays, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–6.
  The short visible layer is new; the earlier, longer pages live on, folded
  under "Go deeper". Code blocks that were already verified are reused.
*/

/** An earlier page's teaching, folded under "Go deeper" (without its checks, practice lists and any block shown above). */
export const fold = (title: string, p: Page, shown: Block[] = []): Block => ({
  t: 'deeper',
  title,
  blocks: p.blocks.filter((b) => b.t !== 'check' && b.t !== 'practice' && !shown.includes(b)),
})

/** A code block of an earlier page, found by its title. */
export const codeOf = (p: Page, title: string): Block => {
  const b = p.blocks.find((x) => x.t === 'code' && x.title === title)
  if (!b) throw new Error(`no code block "${title}" on ${p.id}`)
  return b
}

/* ───────────────────────── 1. What an array is ───────────────────────── */

const createCode = codeOf(oldWhat, 'Creating, reading and writing an array')

export const whatIsAnArray: Page = {
  id: 'what-is-an-array',
  title: 'What an array is',
  summary: 'One block of memory, slots side by side: why arr[i] takes one step for any i.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'A train’s seats are numbered 0, 1, 2, … and stand in one straight line. To reach seat 40 you do not walk past seats 0 to 39: you know exactly where it is. An array works the same way.',
    },
    {
      t: 'viz',
      algo: 'arr-address',
      caption: 'Each slot’s address is worked out from the start address and the index. Watch the address row fill in.',
      ask: [{ at: 'addr', nth: 3, q: 'arr-q-ask-address' }],
    },
    {
      t: 'md',
      md: 'An **array** keeps n values of the same type in **one block of memory**, side by side. The address of `arr[i]` is `start + i × size`, one multiplication and one addition. So reading or writing **any** index costs $O(1)$. That is also why indices start at 0: `arr[0]` is the start itself.',
    },
    {
      t: 'idea',
      md: '**Contiguous memory means any index is one step away.**',
      points: ['Indices run from 0 to n − 1', 'Reading past either end is a bug, and in C or C++ nothing stops you', 'The block cannot grow in place: more room means a new, bigger block'],
    },
    createCode,
    {
      t: 'complexity',
      title: 'The cost of each operation',
      rows: [
        { op: 'Read or write arr[i]', time: 'O(1)' },
        { op: 'Search for a value', time: 'O(n)' },
        { op: 'Insert or delete in the middle', time: 'O(n)', note: 'everything after it moves' },
        { op: 'Add at the end (dynamic array)', time: 'O(1) amortised' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-access-cost', 'arr-q-address', 'arr-q-last-index', 'arr-q-zero-index', 'arr-q-oob-lang'] },
    fold('Arrays in memory, in full', oldWhat, [createCode]),
    fold('Where arrays live: stack, heap and the cache', memoryCache),
  ],
}

/* ───────────────────────── 2. Traversal ───────────────────────── */

const onePassCode = codeOf(oldTraversal, 'Common one-pass computations')

export const traversal: Page = {
  id: 'traversal',
  title: 'Traversal and one-pass tricks',
  summary: 'Visit every element once and carry what you need: a sum, a maximum, a count, the second largest.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Your class has 60 marks in a list. In one look down the list, can you find the total, the topper’s mark and how many students passed? Yes, if you carry three numbers as you go.',
    },
    {
      t: 'viz',
      algo: 'arr-traverse',
      caption: 'One pass, two running answers: the sum so far and the best so far.',
      ask: [{ at: 'loop', q: 'arr-q-ask-traverse-sum' }],
    },
    {
      t: 'md',
      md: 'A **traversal** visits each element once, left to right. The trick is choosing what to **carry**: a running sum, the best so far, a count. Each step updates them using only the current element. Start the maximum at `arr[0]`, not at 0, or an array of negative numbers gives a wrong answer.',
    },
    {
      t: 'idea',
      md: '**Carry the answer so far as you walk: one pass, O(n) time, O(1) space.**',
      points: ['Initialise from the first element, not from 0', 'Use a 64-bit sum when values or n are large', 'Need two answers? Carry both in the same pass'],
    },
    onePassCode,
    { t: 'check', title: 'Check yourself', ids: ['arr-q-trace-sum', 'arr-q-max-init', 'arr-q-overflow', 'arr-q-second', 'arr-q-fill-max'] },
    fold('One-pass computations in full: second largest, leaders', oldTraversal, [onePassCode]),
  ],
}

/* ───────────────────────── 3. Insert and delete ───────────────────────── */

export const insertDelete: Page = {
  id: 'insert-delete',
  title: 'Insert and delete',
  summary: 'Opening or closing a gap in the middle moves every element after it.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'People sit in a full row of numbered seats. Someone new must sit in seat 2. Everyone from seat 2 onwards shifts one seat to the right. Who moves first?',
    },
    {
      t: 'viz',
      algo: 'arr-insert',
      initial: { arr: '3 8 14 20 27 31 40', k: '1', x: '11' },
      caption: 'Shifting starts from the right end, so no value is overwritten before it is copied.',
      ask: [{ at: 'loop', q: 'arr-q-ask-insert-front' }],
    },
    {
      t: 'md',
      md: 'To **insert** at index k, move every element from k to the end one slot right, **starting at the end**, then write the new value. To **delete** at k, move every element after k one slot left, **starting at k**. Both cost up to n moves: $O(n)$. At the end of the array nothing moves: $O(1)$.',
    },
    { t: 'viz', algo: 'arr-delete', caption: 'Deleting closes the gap: elements after k slide left, starting next to the gap.' },
    {
      t: 'idea',
      md: '**Inserting or deleting in the middle shifts everything after it: O(n).** At the end it is O(1).',
      points: ['Insert: shift right, from the last element backwards', 'Delete: shift left, from the gap forwards', 'Order does not matter? Swap with the last element and pop: O(1)'],
    },
    {
      t: 'code',
      title: 'Insert and delete at index k',
      code: {
        cpp: `// a has room for one more; n is its current size
void insertAt(vector<int>& a, int& n, int k, int x) {
    for (int j = n - 1; j >= k; j--) a[j + 1] = a[j];   // shift right, from the end
    a[k] = x;
    n++;
}
void deleteAt(vector<int>& a, int& n, int k) {
    for (int j = k; j + 1 < n; j++) a[j] = a[j + 1];    // shift left, from the gap
    n--;
}`,
        java: `// a has room for one more; returns the new size
static int insertAt(int[] a, int n, int k, int x) {
    for (int j = n - 1; j >= k; j--) a[j + 1] = a[j];   // shift right, from the end
    a[k] = x;
    return n + 1;
}
static int deleteAt(int[] a, int n, int k) {
    for (int j = k; j + 1 < n; j++) a[j] = a[j + 1];    // shift left, from the gap
    return n - 1;
}`,
        python: `def insert_at(a, k, x):
    a.append(None)                       # room for one more
    for j in range(len(a) - 2, k - 1, -1):
        a[j + 1] = a[j]                  # shift right, from the end
    a[k] = x                             # same as a.insert(k, x)

def delete_at(a, k):
    for j in range(k, len(a) - 1):
        a[j] = a[j + 1]                  # shift left, from the gap
    a.pop()                              # same as del a[k]`,
        js: `function insertAt(a, k, x) {
  a.push(undefined);                                    // room for one more
  for (let j = a.length - 2; j >= k; j--) a[j + 1] = a[j];   // shift right, from the end
  a[k] = x;                                             // same as a.splice(k, 0, x)
}
function deleteAt(a, k) {
  for (let j = k; j + 1 < a.length; j++) a[j] = a[j + 1];    // shift left, from the gap
  a.pop();                                              // same as a.splice(k, 1)
}`,
        c: `/* a has room for one more; returns the new size */
int insert_at(int *a, int n, int k, int x) {
    for (int j = n - 1; j >= k; j--) a[j + 1] = a[j];   /* shift right, from the end */
    a[k] = x;
    return n + 1;
}
int delete_at(int *a, int n, int k) {
    for (int j = k; j + 1 < n; j++) a[j] = a[j + 1];    /* shift left, from the gap */
    return n - 1;
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-insert-order', 'arr-q-insert-moves', 'arr-q-trace-insert', 'arr-q-trace-delete', 'arr-q-match-ops', 'arr-q-pop0'] },
    fold('Inserting and deleting in full, with swap-and-pop', oldInsert),
  ],
}

/* ───────────────────────── 4. Linear search ───────────────────────── */

export const searching: Page = {
  id: 'searching',
  title: 'Linear search',
  summary: 'With no order to use, look at every element until you find it, and know when to stop.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'Your roll number is somewhere on an unsorted notice board of 10 names. There is no shortcut: you read from the top until you see it, or until the list ends.',
    },
    {
      t: 'viz',
      algo: 'arr-linear-search',
      initial: { arr: '14 3 27 5 3 41 18 22 9 7', target: '9' },
      caption: 'Each comparison either finds the target or rules out one more slot.',
      ask: [{ at: 'cmp', q: 'arr-q-ask-linear' }],
    },
    {
      t: 'md',
      md: '**Linear search** compares the target with each element in turn and stops at the first match. If the target is missing, it must look at all n elements to be sure. Best case 1 comparison, worst case n, so it is $O(n)$. If the array is **sorted**, binary search does far better: about $\\log_2 n$ comparisons.',
    },
    {
      t: 'idea',
      md: '**Unsorted data leaves no shortcut: check every element, O(n).**',
      points: ['Return the first index found, or −1 if none', 'Searching many times? Sort once, or build a hash set', 'Sorted data: binary search, O(log n)'],
    },
    {
      t: 'code',
      title: 'Linear search: first index of x, or −1',
      code: {
        cpp: `int linearSearch(const vector<int>& a, int x) {
    for (int i = 0; i < (int)a.size(); i++)
        if (a[i] == x) return i;      // stop at the first match
    return -1;                        // checked all n: not there
}`,
        java: `static int linearSearch(int[] a, int x) {
    for (int i = 0; i < a.length; i++)
        if (a[i] == x) return i;      // stop at the first match
    return -1;                        // checked all n: not there
}`,
        python: `def linear_search(a, x):
    for i, v in enumerate(a):
        if v == x:
            return i                  # stop at the first match
    return -1                         # checked all n: not there`,
        js: `function linearSearch(a, x) {
  for (let i = 0; i < a.length; i++)
    if (a[i] === x) return i;         // stop at the first match
  return -1;                          // checked all n: not there
}`,
        c: `int linear_search(const int *a, int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i;      /* stop at the first match */
    return -1;                        /* checked all n: not there */
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-linear-worst', 'arr-q-linear-avg', 'arr-q-first-last', 'arr-q-search-many', 'arr-q-early-exit'] },
    fold('Searching in full: last occurrence, counting, the sentinel trick', oldSearching),
    fold('Searching a sorted array: a first look at binary search', sortedSearch),
  ],
}

/* ───────────────────────── 5. Reverse and rotate ───────────────────────── */

export const reverseRotate: Page = {
  id: 'reverse-rotate',
  title: 'Reverse and rotate',
  summary: 'Two pointers meeting in the middle reverse an array; three reversals rotate it, in place.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Rotate `1 2 3 4 5 6 7` right by 3 and you get `5 6 7 1 2 3 4`. You could shift one step at a time, three times over. There is a neat trick that needs no extra array and touches each element at most twice.',
    },
    { t: 'viz', algo: 'arr-reverse', caption: 'Reversing: swap the two ends, step both inwards, stop when they meet.' },
    {
      t: 'viz',
      algo: 'arr-rotate',
      initial: { arr: '1 2 3 4 5 6 7 8 9 10', k: '3' },
      caption: 'Rotating right by k: reverse all, then the first k, then the rest.',
      ask: [{ at: 'rev2', q: 'arr-q-ask-rotate' }],
    },
    {
      t: 'md',
      md: 'To **reverse**, swap `a[lo]` and `a[hi]`, then move `lo` right and `hi` left until they meet: $n/2$ swaps. To **rotate right by k**, first set `k = k mod n`, then reverse the whole array, reverse the first k, and reverse the rest. Each reversal puts one block in its place.',
    },
    {
      t: 'idea',
      md: '**Rotate right by k = reverse all, reverse the first k, reverse the rest.** O(n) time, O(1) space.',
      points: ['Always take k mod n first', 'Rotating left by k is rotating right by n − k', 'The same reversal helper does all three steps'],
    },
    {
      t: 'code',
      title: 'Rotate right by k with three reversals',
      code: {
        cpp: `void reverseRange(vector<int>& a, int lo, int hi) {
    while (lo < hi) swap(a[lo++], a[hi--]);
}
void rotateRight(vector<int>& a, int k) {
    int n = a.size();
    if (n == 0) return;
    k %= n;
    reverseRange(a, 0, n - 1);    // whole array
    reverseRange(a, 0, k - 1);    // first k
    reverseRange(a, k, n - 1);    // the rest
}`,
        java: `static void reverseRange(int[] a, int lo, int hi) {
    while (lo < hi) { int t = a[lo]; a[lo++] = a[hi]; a[hi--] = t; }
}
static void rotateRight(int[] a, int k) {
    int n = a.length;
    if (n == 0) return;
    k %= n;
    reverseRange(a, 0, n - 1);    // whole array
    reverseRange(a, 0, k - 1);    // first k
    reverseRange(a, k, n - 1);    // the rest
}`,
        python: `def reverse_range(a, lo, hi):
    while lo < hi:
        a[lo], a[hi] = a[hi], a[lo]
        lo += 1
        hi -= 1

def rotate_right(a, k):
    n = len(a)
    if n == 0:
        return
    k %= n
    reverse_range(a, 0, n - 1)    # whole array
    reverse_range(a, 0, k - 1)    # first k
    reverse_range(a, k, n - 1)    # the rest`,
        js: `function reverseRange(a, lo, hi) {
  while (lo < hi) { [a[lo], a[hi]] = [a[hi], a[lo]]; lo++; hi--; }
}
function rotateRight(a, k) {
  const n = a.length;
  if (n === 0) return;
  k %= n;
  reverseRange(a, 0, n - 1);      // whole array
  reverseRange(a, 0, k - 1);      // first k
  reverseRange(a, k, n - 1);      // the rest
}`,
        c: `void reverse_range(int *a, int lo, int hi) {
    while (lo < hi) { int t = a[lo]; a[lo++] = a[hi]; a[hi--] = t; }
}
void rotate_right(int *a, int n, int k) {
    if (n == 0) return;
    k %= n;
    reverse_range(a, 0, n - 1);   /* whole array */
    reverse_range(a, 0, k - 1);   /* first k */
    reverse_range(a, k, n - 1);   /* the rest */
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-reverse-swaps', 'arr-q-trace-rotate', 'arr-q-rotate-mod', 'arr-q-rotate-left', 'arr-q-rotate-steps', 'arr-q-fill-reverse'] },
    fold('Reversing and rotating in full, and why three reversals work', oldReverse),
  ],
}

/* ───────────────────────── 6. Dynamic arrays ───────────────────────── */

export const dynamicArrays: Page = {
  id: 'dynamic-arrays',
  title: 'Dynamic arrays',
  summary: 'vector, ArrayList and Python lists grow by doubling, so adding at the end is O(1) amortised.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'An array’s block cannot grow. Yet `vector.push_back`, `ArrayList.add` and `list.append` let you add forever. What happens when the block is full?',
    },
    {
      t: 'viz',
      algo: 'arr-dynamic',
      caption: 'When the buffer is full, a bigger one is allocated and every value is copied across. Watch how rarely that happens.',
      ask: [{ at: 'full', nth: 5, q: 'arr-q-ask-dyn-copies' }],
    },
    {
      t: 'md',
      md: 'A **dynamic array** keeps a block with spare room: its **size** is how many values it holds, its **capacity** how many fit. When size reaches capacity, it allocates a block **twice as big** and copies everything over. Copies happen at sizes 1, 2, 4, 8, …, which add up to less than 2n, so each push costs $O(1)$ **amortised**.',
    },
    {
      t: 'idea',
      md: '**Double the capacity when full: one push can cost O(n), but n pushes cost O(n) in total.**',
      points: ['Know the final size? Reserve it up front and skip the copies', 'After a resize, old pointers and iterators into it are invalid', 'Growing by a fixed +k instead makes n pushes cost O(n²)'],
    },
    {
      t: 'code',
      title: 'Using the dynamic array of each language',
      code: {
        cpp: `vector<int> v;
v.reserve(1000);          // optional: one allocation up front
v.push_back(7);           // O(1) amortised
v.pop_back();             // O(1)
cout << v.size() << " " << v.capacity();`,
        java: `ArrayList<Integer> v = new ArrayList<>(1000);   // optional: initial capacity
v.add(7);                 // O(1) amortised
v.remove(v.size() - 1);   // O(1) at the end
System.out.println(v.size());`,
        python: `v = []
v.append(7)               # O(1) amortised
v.pop()                   # O(1) at the end
print(len(v))`,
        js: `const v = [];
v.push(7);                // O(1) amortised
v.pop();                  // O(1) at the end
console.log(v.length);`,
        c: `/* C has no built-in dynamic array: keep size and capacity yourself */
int *v = malloc(1 * sizeof(int)), size = 0, cap = 1;
if (size == cap) {                         /* full: double */
    cap *= 2;
    v = realloc(v, cap * sizeof(int));
}
v[size++] = 7;                             /* O(1) amortised */
free(v);`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-capacity-after', 'arr-q-copies', 'arr-q-amortized', 'arr-q-growth-add', 'arr-q-invalidate'] },
    fold('Dynamic arrays in full: reserving and the cost table', oldDynamic),
    fold('Amortised analysis: three proofs that doubling is O(1), and safe shrinking', oldAmortized),
  ],
}
