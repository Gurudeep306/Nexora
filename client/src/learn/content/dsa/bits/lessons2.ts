import type { Page } from '../../../types'

/* Bit manipulation, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 5–8, the cheatsheet and the chapter test. */

/* ───────────────────────── 5. XOR tricks ───────────────────────── */

export const xorTricks: Page = {
  id: 'xor-tricks',
  title: 'XOR tricks',
  summary: 'x ^ x = 0 and x ^ 0 = x, in any order: pairs cancel, which finds lone numbers in O(1) memory.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A million numbers, each written twice, except one. A hash set would find it, but needs memory for all of them. One variable is enough, because XOR makes every pair disappear.',
    },
    {
      t: 'why',
      problem: 'Every guest at a party left a pair of shoes with a number on both. One shoe is alone. Which number is it?',
      first: 'Remember each number you saw, and cross it out when the second one comes.',
      hurts: 'For ten lakh numbers you keep up to five lakh in memory, only to find a single one.',
      idea: 'Use a switch that **undoes itself**: pressing it twice changes nothing. XOR is such a switch for every bit, so each pair vanishes without being remembered.',
    },
    {
      t: 'terms',
      items: [
        { term: 'XOR', md: '1 where two bits differ. Written `^`.' },
        { term: 'Cancel', md: 'x ^ x = 0. The second press undoes the first.' },
        { term: 'Any order', md: 'a ^ b ^ a is the same as a ^ a ^ b, so pairs need not be neighbours.' },
        { term: 'Single', md: 'The value that has no partner.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'How would I look for the single one?', md: 'I would keep a list of all I have seen, and cross out a number when it comes again. For a million numbers that is a long list.' },
        { ask: 'What do I really need from the list?', md: 'Not the numbers. Only that a second one **undoes** the first.' },
        { ask: 'Which operation undoes itself?', md: 'A light switch: press twice, and all is as before. XOR does this for every bit.' },
        { ask: 'But the partners don’t stand side by side.', md: 'They need not. Whether a lamp is on depends only on **how often** it was pressed, not on when.' },
        { ask: 'When should I think of XOR?', md: 'At "all twice but one", "one is missing", "find what changed", or when something should be undone by the same step.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-xor-cancel',
      caption: 'XOR everything in. Each pair flips the same bits twice, so it leaves no trace.',
      ask: [{ at: 'xor', nth: 3, q: 'bit-q-ask-xor' }],
    },
    {
      t: 'md',
      md: 'XOR obeys three rules: **x ^ x = 0**, **x ^ 0 = x**, and the order does not matter. So XORing a whole list is like sorting it, pairing equal values and cancelling them. Whatever has no partner is left. The same idea finds the missing number in 0 … n: XOR all of 0 … n with the list, and everything present cancels.',
    },
    {
      t: 'idea',
      md: '**XOR cancels pairs in any order. XOR is its own undo: (a ^ b) ^ b = a.**',
      points: ['One single among pairs: XOR everything', 'Missing number: XOR 0 … n with the list', 'Two singles: split by a bit where they differ', 'Range XOR: prefix XORs, p[r] ^ p[l − 1]'],
    },
    {
      t: 'steps',
      title: 'By hand: 4, 7, 2, 7, 4',
      items: [
        { title: 'Start with 0, then 4', md: '000 ^ 100 = 100.' },
        { title: 'Then 7', md: '100 ^ 111 = 011. The number means nothing now, and that is fine.' },
        { title: 'Then 2', md: '011 ^ 010 = 001.' },
        { title: 'The second 7', md: '001 ^ 111 = 110. The 7 is gone again.' },
        { title: 'The second 4', md: '110 ^ 100 = 010 = 2. Only the single is left.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-two-singles',
      caption: 'p ^ q has a 1 where p and q differ. Split by that bit and XOR each group.',
      ask: [{ at: 'low', nth: 1, q: 'bit-q-ask-two' }],
    },
    {
      t: 'viz',
      algo: 'bit-xor-prefix',
      caption: 'p[r] ^ p[l − 1]: the shared beginning cancels, the range is left.',
    },
    {
      t: 'code',
      title: 'One single, and two singles',
      code: {
        cpp: `int single(const vector<int>& a) {
    int x = 0;
    for (int v : a) x ^= v;               // pairs cancel
    return x;
}

pair<int, int> twoSingles(const vector<int>& a) {
    int x = 0;
    for (int v : a) x ^= v;               // x = p ^ q
    int low = x & -x;                     // a bit where p and q differ
    int p = 0, q = 0;
    for (int v : a) (v & low ? p : q) ^= v;
    return {min(p, q), max(p, q)};
}`,
        java: `static int single(int[] a) {
    int x = 0;
    for (int v : a) x ^= v;               // pairs cancel
    return x;
}

static int[] twoSingles(int[] a) {
    int x = 0;
    for (int v : a) x ^= v;               // x = p ^ q
    int low = x & -x;                     // a bit where p and q differ
    int p = 0, q = 0;
    for (int v : a) if ((v & low) != 0) p ^= v; else q ^= v;
    return new int[] { Math.min(p, q), Math.max(p, q) };
}`,
        python: `def single(a):
    x = 0
    for v in a:
        x ^= v                            # pairs cancel
    return x

def two_singles(a):
    x = 0
    for v in a:
        x ^= v                            # x = p ^ q
    low = x & -x                          # a bit where p and q differ
    p = q = 0
    for v in a:
        if v & low: p ^= v
        else: q ^= v
    return min(p, q), max(p, q)`,
        js: `function single(a) {
  let x = 0;
  for (const v of a) x ^= v;              // pairs cancel
  return x;
}

function twoSingles(a) {
  let x = 0;
  for (const v of a) x ^= v;              // x = p ^ q
  const low = x & -x;                     // a bit where p and q differ
  let p = 0, q = 0;
  for (const v of a) if (v & low) p ^= v; else q ^= v;
  return [Math.min(p, q), Math.max(p, q)];
}`,
        c: `int single(const int *a, int n) {
    int x = 0;
    for (int i = 0; i < n; i++) x ^= a[i];   /* pairs cancel */
    return x;
}

void two_singles(const int *a, int n, int *p, int *q) {
    int x = 0;
    for (int i = 0; i < n; i++) x ^= a[i];   /* x = p ^ q */
    int low = x & -x;
    *p = *q = 0;
    for (int i = 0; i < n; i++) { if (a[i] & low) *p ^= a[i]; else *q ^= a[i]; }
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'One single among pairs', time: 'O(n)', space: 'O(1)', note: 'a hash set needs O(n) space' },
        { op: 'Missing number in 0 … n', time: 'O(n)', space: 'O(1)' },
        { op: 'Two singles', time: 'O(n)', space: 'O(1)', note: 'two passes' },
        { op: 'One single among triples', time: 'O(31 · n)', space: 'O(1)', note: 'count each bit mod 3' },
        { op: 'Range XOR queries', time: 'O(n + q)', space: 'O(n)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The single one',
          ask: '5, 9, 5, 3, 9: XOR all.',
          work: ['5 ^ 5 = 0 and 9 ^ 9 = 0.', '0 ^ 3.'],
          answer: '3',
        },
        {
          title: 'The missing number',
          ask: 'The list holds 0 to 4 but one: 3, 0, 4, 1. Which is missing?',
          work: ['XOR of 0 to 4: 4.', 'XOR of the list: 3 ^ 0 ^ 4 ^ 1 = 6.', '4 ^ 6.'],
          answer: '2',
        },
        {
          title: 'A secret message',
          ask: 'The message is 1011, the key 0110. What is sent, and how is it read?',
          work: ['1011 ^ 0110 = 1101 is sent.', '1101 ^ 0110 = 1011.'],
          answer: 'the same key locks and opens',
        },
      ],
    },
    { t: 'viz', algo: 'bit-raid', caption: 'In real use: the spare disk is the XOR of the others.' },
    {
      t: 'world',
      items: [
        { place: 'Saving a broken disk', md: 'RAID 5 stores the XOR of the other disks. If one dies, XOR of the rest gives its data back.' },
        { place: 'A missing number', md: 'Rolls 0 to n, one absent: XOR the full list with the present one.' },
        { place: 'Checking a transfer', md: 'A parity bit is the XOR of all the bits. One flipped bit is noticed.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-xr-self', 'bit-q-xr-missing', 'bit-q-xr-swap', 'bit-q-xr-thrice', 'bit-q-xr-prefix'] },
    {
      t: 'deeper',
      title: 'Triples, and swapping without a temporary',
      blocks: [
        {
          t: 'md',
          md: '**Every number three times but one.** XOR fails: three copies XOR to the number itself. Count instead. At each bit position, the three copies of a tripled number add 0 or 3 ones, so the count taken mod 3 is exactly the single number’s bit. The same rule finds the odd one out when every other number appears k times: count mod k.',
        },
        {
          t: 'md',
          md: '**The XOR swap.** `a ^= b; b ^= a; a ^= b;` swaps two variables without a third: after the first line a holds a ^ b, the second turns b into a, the third turns a into b. It is a nice proof of “XOR is its own undo”, but do not use it in real code: it is not faster than a temporary, and if a and b are the same variable it sets it to 0.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 6. Counting bits ───────────────────────── */

export const countingBits: Page = {
  id: 'counting-bits',
  title: 'Counting bits',
  summary: 'Count the 1 bits of one number, of every number up to n, and across all pairs, each faster than the obvious loop.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'How many 1 bits does 108 have? Checking all 64 positions works, but there is a loop that runs once per 1 bit, and a table of all counts from 0 to n that costs one addition per number.',
    },
    {
      t: 'why',
      problem: 'Two photos have a 64-bit fingerprint each. The fewer places where they differ, the more alike they are. So you count 1 bits, for a crore of photos.',
      first: 'Look at each of the 64 places in turn.',
      hurts: 'That is 64 crore steps, even if a number has only two 1s in it.',
      idea: '**Jump from 1 to 1.** `n & (n − 1)` wipes the lowest 1, so you take as many steps as there are 1s and no more.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Popcount', md: 'How many 1 bits a number has.' },
        { term: 'Lowest set bit', md: 'The 1 that stands furthest to the right.' },
        { term: 'Hamming distance', md: 'In how many places two numbers differ.' },
      ],
    },
    { t: 'viz', algo: 'bit-photo-twins', caption: 'Give both photos numbers that are close: 127 and 128. Are they alike?' },
    {
      t: 'think',
      items: [
        { ask: 'How do I count the 1s?', md: 'Look at the last bit, shift, and repeat. That takes a step for each place, also for the zeros.' },
        { ask: 'Can I jump over the zeros?', md: 'I need a step that goes straight to the lowest 1. What happens to it when I take 1 away?' },
        { ask: 'Try it: 101000 − 1.', md: 'It gives 100111. The lowest 1 fell, all below turned over, and all above **stayed**. AND with the old number keeps only what stayed.' },
        { ask: 'I need the count for all numbers up to n. Again each by itself?', md: 'No. i without its last bit is i >> 1. That is a smaller number, and I have its count already. Add the last bit.' },
        { ask: 'And differences between many numbers?', md: 'Don’t compare pairs. Look at one **column**: each 0 differs from each 1 in it. Multiply, then add up the columns.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-kernighan',
      caption: 'n & (n − 1) clears the lowest 1. Count the steps until n is 0.',
      ask: [{ at: 'clear', nth: 2, q: 'bit-q-ask-kern' }],
    },
    {
      t: 'md',
      md: 'The number of 1 bits is the **popcount**. Kernighan’s loop `while (n) { n &= n − 1; c++; }` runs once per 1 bit. Built-ins do it in one instruction: `__builtin_popcountll`, `Long.bitCount`, `int.bit_count()`. The **Hamming distance** of a and b, the places where they differ, is popcount(a ^ b).',
    },
    {
      t: 'idea',
      md: '**popcount(n) = popcount(n >> 1) + (n & 1). Count columns, not pairs.**',
      points: ['Kernighan: one step per 1 bit', 'Table for 0 … n: bits[i] = bits[i >> 1] + (i & 1)', 'Hamming distance = popcount(a ^ b)', 'All pairs: c · (n − c) per bit position'],
    },
    {
      t: 'steps',
      title: 'By hand: the 1s in 44',
      items: [
        { title: 'Write it', md: '44 = 101100.' },
        { title: '44 & 43', md: '101100 & 101011 = 101000 = 40. One 1 is gone.' },
        { title: '40 & 39', md: '101000 & 100111 = 100000 = 32. Two.' },
        { title: '32 & 31', md: 'Now it is 0. Three, so the popcount is 3, after 3 steps and not 6.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-count-table',
      caption: 'i >> 1 is smaller and already counted: add back the bit it dropped.',
      ask: [{ at: 'fill', nth: 6, q: 'bit-q-ask-table' }],
    },
    {
      t: 'viz',
      algo: 'bit-columns',
      caption: 'Total Hamming distance: each column gives c · (n − c) differing pairs.',
    },
    {
      t: 'code',
      title: 'Popcount, the table, and the total Hamming distance',
      code: {
        cpp: `int popcount(unsigned long long n) {
    int c = 0;
    while (n) { n &= n - 1; c++; }       // or __builtin_popcountll(n)
    return c;
}

vector<int> table(int n) {
    vector<int> bits(n + 1, 0);
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    return bits;
}

long long totalHamming(const vector<int>& a) {
    long long total = 0, n = a.size();
    for (int b = 0; b < 31; b++) {
        long long c = 0;
        for (int v : a) c += v >> b & 1;
        total += c * (n - c);
    }
    return total;
}`,
        java: `static int popcount(long n) {
    int c = 0;
    while (n != 0) { n &= n - 1; c++; }  // or Long.bitCount(n)
    return c;
}

static int[] table(int n) {
    int[] bits = new int[n + 1];
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    return bits;
}

static long totalHamming(int[] a) {
    long total = 0, n = a.length;
    for (int b = 0; b < 31; b++) {
        long c = 0;
        for (int v : a) c += v >> b & 1;
        total += c * (n - c);
    }
    return total;
}`,
        python: `def popcount(n):
    c = 0
    while n:
        n &= n - 1                        # or n.bit_count() (3.10+)
        c += 1
    return c

def table(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)
    return bits

def total_hamming(a):
    n, total = len(a), 0
    for b in range(31):
        c = sum(v >> b & 1 for v in a)
        total += c * (n - c)
    return total`,
        js: `function popcount(n) {                   // n < 2^31; BigInt beyond
  let c = 0;
  while (n) { n &= n - 1; c++; }
  return c;
}

function table(n) {
  const bits = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
  return bits;
}

function totalHamming(a) {
  let total = 0;
  for (let b = 0; b < 31; b++) {
    let c = 0;
    for (const v of a) c += (v >> b) & 1;
    total += c * (a.length - c);
  }
  return total;
}`,
        c: `int popcount(unsigned long long n) {
    int c = 0;
    while (n) { n &= n - 1; c++; }
    return c;
}

void table(int n, int *bits) {
    bits[0] = 0;
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
}

long long total_hamming(const int *a, int n) {
    long long total = 0;
    for (int b = 0; b < 31; b++) {
        long long c = 0;
        for (int i = 0; i < n; i++) c += a[i] >> b & 1;
        total += c * (n - c);
    }
    return total;
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'Popcount, plain loop', time: 'O(bits)' },
        { op: 'Popcount, Kernighan', time: 'O(number of 1s)' },
        { op: 'Popcount, built-in', time: 'O(1)', note: 'one CPU instruction' },
        { op: 'Counts for 0 … n', time: 'O(n)' },
        { op: 'Total Hamming distance', time: 'O(31 · n)', note: 'pairs would be O(n²)' },
        { op: 'All 1 bits in 1 … n', time: 'O(log n)', note: 'one formula per bit position' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'By hand',
          ask: 'Count the 1s of 52 with n & (n − 1).',
          work: ['110100 → 110000 → 100000 → 0.'],
          answer: '3 steps, so 3',
        },
        {
          title: 'How far apart?',
          ask: 'In how many bits do 10 and 7 differ?',
          work: ['1010 ^ 0111 = 1101.'],
          answer: '3',
        },
        {
          title: 'From the table',
          ask: 'bits[12] = 2. What are bits[24] and bits[25]?',
          work: ['24 >> 1 = 12, and the last bit is 0.', '25 >> 1 = 12, and the last bit is 1.'],
          answer: '2 and 3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Similar pictures', md: 'Photo apps compare short fingerprints by Hamming distance to find near copies.' },
        { place: 'Repairing errors', md: 'Codes for memory and space probes keep valid words far apart, so a few wrong bits can be put right.' },
        { place: 'Counting members', md: 'If a set is stored as bits, its popcount is its size.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-ct-pop', 'bit-q-ct-steps', 'bit-q-ct-ham', 'bit-q-ct-table', 'bit-q-ct-pairs'] },
    {
      t: 'deeper',
      title: 'Counting all the 1s from 1 to n',
      blocks: [
        {
          t: 'md',
          md: 'Write 0, 1, 2, … in binary and read one column. Bit 0 goes 0, 1, 0, 1; bit 1 goes 0, 0, 1, 1; bit b repeats 2^b zeros and then 2^b ones, with period 2^(b+1). Among the n + 1 numbers 0 … n, the full periods give (n + 1) / 2^(b+1) · 2^b ones, and the leftover part gives max(0, (n + 1) mod 2^(b+1) − 2^b) more. Add over the about 50 bit positions of n ≤ 10¹⁵: done in microseconds, where a loop over n numbers would take days.',
        },
        {
          t: 'md',
          md: '**Popcount without a loop.** The SWAR method adds neighbouring bits in parallel: pairs, then nibbles, then bytes, with masks like 0x5555…, 0x3333… and 0x0F0F…, and a final multiply sums the bytes. It is what compilers emit when the CPU has no popcount instruction.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 7. Subsets as bitmasks ───────────────────────── */

export const subsets: Page = {
  id: 'subsets',
  title: 'Subsets as bitmasks',
  summary: 'A subset of n items is an n-bit number. Count from 0 to 2ⁿ − 1 and you have walked through every subset, with no recursion.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Four items, each in or out: that is four yes-or-no answers, which is a 4-bit number. So the 16 subsets are simply the numbers 0 to 15, and a plain for loop visits them all.',
    },
    {
      t: 'why',
      problem: 'You have 4 items and a bag with a limited weight. Which choice is best?',
      first: 'Write four nested loops, one for each item: take it or leave it.',
      hurts: 'With 5 items you have to change the program. With 20 you would write 20 loops.',
      idea: 'Four yes/no answers are **four bits**, and four bits are a number from 0 to 15. Counting from 0 to 15 visits every choice once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subset', md: 'Any choice of the items, also none or all.' },
        { term: 'Mask', md: 'The number that stands for a subset: bit i says whether item i is in.' },
        { term: '2ⁿ', md: 'The number of subsets of n items. Each new item doubles it.' },
        { term: 'Submask', md: 'A choice made only from the items of another mask.' },
      ],
    },
    { t: 'viz', algo: 'bit-pizza', caption: 'Read each row as a number, and as a pizza.' },
    {
      t: 'think',
      items: [
        { ask: 'How do I list all choices and forget none?', md: 'For each item there is one question: in or out? So a choice is a row of answers.' },
        { ask: 'What does such a row look like?', md: '1 0 1. That is a number in binary! So each choice **is** a number, and each number is a choice.' },
        { ask: 'How do I visit all?', md: 'Count from 0 to 2ⁿ − 1. The loop does not know anything about pizzas, and still can’t miss one.' },
        { ask: 'What did this save?', md: 'No recursion and no lists to copy. A whole set sits in one variable, and "both sets" is one AND.' },
        { ask: 'Where is the limit?', md: 'Each further item doubles the work. About 20 items are fine, 40 are not. Look at n in the problem: a small n invites this idea.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-subsets',
      caption: 'Bit i of the mask says “take item i”. Count the masks and check each sum.',
      ask: [{ at: 'mask', nth: 6, q: 'bit-q-ask-mask' }],
    },
    {
      t: 'md',
      md: 'For n items, **mask** runs from 0 to 2^n − 1, and item i is in the subset when `(mask >> i) & 1`. That is the recursion chapter’s take-or-skip tree, flattened into a loop. Set operations become one instruction: union `a | b`, intersection `a & b`, difference `a & ~b`, size `popcount(a)`. Keep n ≤ about 20: 2^20 is a million.',
    },
    {
      t: 'idea',
      md: '**Subsets of n items = the numbers 0 … 2ⁿ − 1. Submasks of m: sub = (sub − 1) & m.**',
      points: ['Item i is in mask when (mask >> i) & 1', 'Full set: (1 << n) − 1', 'Build a mask’s value from mask & (mask − 1) plus one item', 'All submasks of all masks: O(3ⁿ) in total'],
    },
    {
      t: 'steps',
      title: 'By hand: items worth 3, 5 and 6',
      items: [
        { title: 'How many masks?', md: '2³ = 8, from 000 to 111.' },
        { title: 'Mask 5 = 101', md: 'Bits 0 and 2 are on, so items 3 and 6: the sum is 9.' },
        { title: 'Mask 6 = 110', md: 'Bits 1 and 2: 5 + 6 = 11.' },
        { title: 'Which gives 8?', md: 'Mask 3 = 011: 3 + 5 = 8. No other mask does.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-submasks',
      caption: '(sub − 1) & m jumps straight to the next smaller submask.',
      ask: [{ at: 'sub', nth: 2, q: 'bit-q-ask-sub' }],
    },
    {
      t: 'code',
      title: 'Every subset, and every submask',
      code: {
        cpp: `// subsets with sum S, building each sum from a smaller mask
long long countSum(const vector<long long>& a, long long S) {
    int n = a.size();
    vector<long long> sum(1 << n, 0);
    long long cnt = (S == 0);
    for (int mask = 1; mask < (1 << n); mask++) {
        int low = __builtin_ctz(mask);              // lowest item in mask
        sum[mask] = sum[mask & (mask - 1)] + a[low];
        cnt += sum[mask] == S;
    }
    return cnt;
}

void submasks(int m) {
    for (int sub = m; ; sub = (sub - 1) & m) {
        visit(sub);
        if (sub == 0) break;
    }
}`,
        java: `static long countSum(long[] a, long S) {
    int n = a.length;
    long[] sum = new long[1 << n];
    long cnt = S == 0 ? 1 : 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        int low = Integer.numberOfTrailingZeros(mask);
        sum[mask] = sum[mask & (mask - 1)] + a[low];
        if (sum[mask] == S) cnt++;
    }
    return cnt;
}

static void submasks(int m) {
    for (int sub = m; ; sub = (sub - 1) & m) {
        visit(sub);
        if (sub == 0) break;
    }
}`,
        python: `def count_sum(a, S):
    n = len(a)
    sums = [0] * (1 << n)
    cnt = 1 if S == 0 else 0
    for mask in range(1, 1 << n):
        low = (mask & -mask).bit_length() - 1      # lowest item in mask
        sums[mask] = sums[mask & (mask - 1)] + a[low]
        cnt += sums[mask] == S
    return cnt

def submasks(m):
    sub = m
    while True:
        yield sub
        if sub == 0:
            return
        sub = (sub - 1) & m`,
        js: `function countSum(a, S) {
  const n = a.length;
  const sum = new Float64Array(1 << n);
  let cnt = S === 0 ? 1 : 0;
  for (let mask = 1; mask < (1 << n); mask++) {
    const low = 31 - Math.clz32(mask & -mask);    // lowest item in mask
    sum[mask] = sum[mask & (mask - 1)] + a[low];
    if (sum[mask] === S) cnt++;
  }
  return cnt;
}

function* submasks(m) {
  for (let sub = m; ; sub = (sub - 1) & m) {
    yield sub;
    if (sub === 0) return;
  }
}`,
        c: `long long count_sum(const long long *a, int n, long long S, long long *sum) {
    long long cnt = (S == 0);
    sum[0] = 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        int low = __builtin_ctz(mask);
        sum[mask] = sum[mask & (mask - 1)] + a[low];
        if (sum[mask] == S) cnt++;
    }
    return cnt;
}

void submasks(int m) {
    for (int sub = m; ; sub = (sub - 1) & m) {
        visit(sub);
        if (sub == 0) break;
    }
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'All subsets, recomputing each', time: 'O(n · 2ⁿ)' },
        { op: 'All subsets, from a smaller mask', time: 'O(2ⁿ)', space: 'O(2ⁿ)' },
        { op: 'Submasks of one mask with k bits', time: 'O(2ᵏ)' },
        { op: 'Submasks of every mask', time: 'O(3ⁿ)' },
        { op: 'Meet in the middle (n ≤ 40)', time: 'O(2^(n/2) · n)', note: 'two halves of 20' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Read a mask',
          ask: 'Items: pen, book, cup, key (bits 0 to 3). What is mask 10?',
          work: ['10 = 1010: bits 1 and 3.'],
          answer: 'book and key',
        },
        {
          title: 'Sets as numbers',
          ask: 'A = 0110 and B = 0011. What are "in both", "in any" and "only in A"?',
          work: ['A & B, A | B, A & ~B.'],
          answer: '0010, 0111, 0100',
        },
        {
          title: 'Is it possible?',
          ask: 'n = 20 and n = 40: can you try all subsets in a second?',
          work: ['2²⁰ is about 10 lakh.', '2⁴⁰ is about 1.1 lakh crore.'],
          answer: '20 yes, 40 no',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Pizza toppings', md: '5 toppings, each yes or no: 32 different pizzas.' },
        { place: 'The travelling salesman', md: 'The set of towns already visited is a mask, used as an index of a table.' },
        { place: 'Its limit', md: '20 items are a million masks. 40 are a million million, and you need another idea.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-ss-count', 'bit-q-ss-member', 'bit-q-ss-full', 'bit-q-ss-union', 'bit-q-ss-limit'] },
    {
      t: 'deeper',
      title: 'Why 3ⁿ, and meet in the middle',
      blocks: [
        {
          t: 'md',
          md: '**3ⁿ.** Looping over every mask and then over every submask of it visits each pair (sub ⊆ mask) once. For each item there are three choices: in both, in mask only, in neither. So there are 3ⁿ pairs: about 3.5 million for n = 14 and 3.5 billion for n = 20. Bitmask DP over subsets (later in the course) often has exactly this cost.',
        },
        {
          t: 'md',
          md: '**Meet in the middle.** With n = 40, 2^40 subsets is too many, but each half has only 2^20. List the sums of each half, sort one list, and for every sum s in the other ask with binary search how many give S − s. That is O(2^(n/2) · n) instead of O(2ⁿ).',
        },
      ],
    },
  ],
}

/* ───────────────────────── 8. Bit tricks interviewers love ───────────────────────── */

export const tricks: Page = {
  id: 'tricks',
  title: 'Bit tricks interviewers love',
  summary: 'Adding without +, the next number with as many 1 bits, power of four, and the largest XOR of two numbers.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: '“Add two numbers without using + or −.” It sounds like a riddle, but it is exactly how the adder inside the CPU works: XOR gives the sum digits, AND gives the carries. Each trick here is one idea from the earlier lessons, used twice.',
    },
    {
      t: 'why',
      problem: 'Inside a processor there are no numbers and no plus sign, only small gates for AND, OR and XOR. Yet it adds.',
      first: 'Store the result of every possible addition in a table.',
      hurts: 'For two 32-bit numbers the table would need 2⁶⁴ entries. No memory is that large.',
      idea: 'Add as you did at school: **write the digit, carry the one**. XOR gives the digits, AND finds the carries. Repeat until there is no carry.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Carry', md: 'The 1 that moves to the next column when 1 + 1 = 10.' },
        { term: 'Sum without carry', md: '`a ^ b`: each column by itself.' },
        { term: 'Greedy from the top', md: 'Decide the highest bit first, since it outweighs all lower ones together.' },
        { term: 'Trie', md: 'A tree in which each step down reads one more bit.' },
      ],
    },
    { t: 'viz', algo: 'bit-school-carry', caption: 'Try 999 + 1: how many rounds does the carry need?' },
    {
      t: 'think',
      items: [
        { ask: 'Adding without +. Where do I begin?', md: 'Look at how I add on paper. For each column I do two things: write a digit, and remember a carry.' },
        { ask: 'Can I separate the two jobs?', md: 'Yes. First all digits without any carry. Then all carries, each one place further left. The sum of both rows is still the answer.' },
        { ask: 'What is each job in binary?', md: 'Digit: 1 when exactly one is 1, so **XOR**. Carry: 1 when both are 1, so **AND**, then one shift.' },
        { ask: 'But now I have to add the two rows!', md: 'Yes, the same task again. The carries move left each round, so they run out. Then the digits are the answer.' },
        { ask: 'And other riddles of this kind?', md: 'Do it by hand first, then say each small step with an operator. Tricks are not found by staring, they are **taken apart**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-add',
      caption: 'a ^ b is the sum without carries; (a & b) << 1 is the carries. Repeat.',
      ask: [{ at: 'round', nth: 1, q: 'bit-q-ask-add' }],
    },
    {
      t: 'md',
      md: 'The adder: `while (b) { c = (a & b) << 1; a ^= b; b = c; }`. Each round keeps a + b the same and pushes the carries left, so it stops within 32 rounds. Next, Gosper’s hack finds the next number with the same count of 1s, which steps through all k-item subsets in order. And a power of four is a power of two whose 1 sits at an even place: test `n & 0x55555555`.',
    },
    {
      t: 'idea',
      md: '**Each trick reuses one fact: XOR adds without carry, x & −x finds the lowest 1, and high bits outweigh all lower ones.**',
      points: ['a + b = (a ^ b) + ((a & b) << 1)', 'Gosper: c = x & −x, r = x + c, next = (((r ^ x) >> 2) / c) | r', 'Power of four: one bit, at an even place', 'Max XOR: decide bits from the top, greedily'],
    },
    {
      t: 'steps',
      title: 'By hand: 5 + 3 without a plus',
      items: [
        { title: 'a = 101, b = 011', md: 'XOR is 110. AND is 001, moved left: 010.' },
        { title: 'a = 110, b = 010', md: 'XOR is 100. AND is 010, moved left: 100.' },
        { title: 'a = 100, b = 100', md: 'XOR is 000. AND is 100, moved left: 1000.' },
        { title: 'a = 0000, b = 1000', md: 'XOR is 1000, and there is no carry left. The answer is 8.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bit-gosper',
      caption: 'The lowest block of 1s: its top 1 steps up, the rest drop to the bottom.',
      ask: [{ at: 'carry', nth: 1, q: 'bit-q-ask-gosper' }],
    },
    {
      t: 'viz',
      algo: 'bit-trie',
      caption: 'Walk the trie, taking the opposite bit whenever it exists.',
    },
    {
      t: 'code',
      title: 'Add without +, Gosper’s hack, power of four',
      code: {
        cpp: `int add(int x, int y) {
    uint32_t a = x, b = y;                 // unsigned: shifts are defined
    while (b) { uint32_t c = (a & b) << 1; a ^= b; b = c; }
    return (int)a;
}

unsigned long long nextSameBits(unsigned long long x) {
    unsigned long long c = x & (~x + 1), r = x + c;
    return (((r ^ x) >> 2) / c) | r;
}

bool isPow4(long long n) {
    return n > 0 && (n & (n - 1)) == 0 && (n & 0x5555555555555555LL);
}`,
        java: `static int add(int a, int b) {
    while (b != 0) { int c = (a & b) << 1; a ^= b; b = c; }
    return a;
}

static long nextSameBits(long x) {
    long c = x & -x, r = x + c;
    return (((r ^ x) >> 2) / c) | r;
}

static boolean isPow4(long n) {
    return n > 0 && (n & (n - 1)) == 0 && (n & 0x5555555555555555L) != 0;
}`,
        python: `def add(a, b):
    M = 0xFFFFFFFF                         # stay inside 32 bits
    a, b = a & M, b & M
    while b:
        a, b = a ^ b, ((a & b) << 1) & M
    return a - (1 << 32) if a >> 31 else a

def next_same_bits(x):
    c = x & -x
    r = x + c
    return (((r ^ x) >> 2) // c) | r

def is_pow4(n):
    return n > 0 and n & (n - 1) == 0 and n & 0x5555555555555555 != 0`,
        js: `function add(a, b) {                     // 32-bit ints
  while (b !== 0) { const c = (a & b) << 1; a ^= b; b = c; }
  return a;
}

function nextSameBits(x) {                // BigInt
  const c = x & -x, r = x + c;
  return (((r ^ x) >> 2n) / c) | r;
}

const isPow4 = (n) => n > 0 && (n & (n - 1)) === 0 && (n & 0x55555555) !== 0;`,
        c: `int add(int x, int y) {
    unsigned a = (unsigned)x, b = (unsigned)y;
    while (b) { unsigned c = (a & b) << 1; a ^= b; b = c; }
    return (int)a;
}

unsigned long long next_same_bits(unsigned long long x) {
    unsigned long long c = x & (~x + 1), r = x + c;
    return (((r ^ x) >> 2) / c) | r;
}

int is_pow4(long long n) {
    return n > 0 && (n & (n - 1)) == 0 && (n & 0x5555555555555555LL);
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'Add without +', time: 'O(word size)', note: 'at most 32 rounds' },
        { op: 'Next number with as many 1 bits', time: 'O(1)' },
        { op: 'Power of four', time: 'O(1)' },
        { op: 'Largest XOR of two, trie', time: 'O(30 · n)', space: 'O(30 · n)' },
        { op: 'Largest XOR of two, all pairs', time: 'O(n²)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Add by hand',
          ask: '6 + 7 with XOR and AND.',
          work: ['110 ^ 111 = 001. 110 & 111 = 110, shifted 1100.', '0001 ^ 1100 = 1101, and 0001 & 1100 = 0.'],
          answer: '1101 = 13',
        },
        {
          title: 'The lowest 1',
          ask: 'What is 40 & −40, and what is it good for?',
          work: ['40 = 101000. The lowest 1 is worth 8.'],
          answer: '8; it is the largest power of two that divides 40',
        },
        {
          title: 'The largest XOR',
          ask: 'Which two of 3, 10, 5, 25 give the largest XOR?',
          work: ['25 = 11001 has the highest bit. Look for one with opposite bits below.', '25 ^ 5 = 11100 = 28; 25 ^ 3 = 26; 25 ^ 10 = 19.'],
          answer: '5 and 25, with 28',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'The adder in every chip', md: 'It is built from exactly these gates, with clever ways to make carries travel fast.' },
        { place: 'Trying all teams', md: 'Gosper’s trick steps through every group of k out of n, without the others.' },
        { place: 'In an interview', md: 'Nobody needs such a trick at work each day. It shows that you can reason from simple rules.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-tr-add', 'bit-q-tr-gosper', 'bit-q-tr-pow4', 'bit-q-tr-maxxor', 'bit-q-tr-why'] },
    {
      t: 'deeper',
      title: 'Why the greedy max XOR is right, and the trie',
      blocks: [
        {
          t: 'md',
          md: '**Greedy from the top.** Bit 29 is worth 2^29, more than bits 28 … 0 together (2^29 − 1). So if any pair can make bit 29 a 1, the best answer has it, whatever happens below. Fix it, then ask the same about bit 28 among the pairs that kept bit 29, and so on: 30 decisions.',
        },
        {
          t: 'md',
          md: '**The trie answers each decision.** Store every number as a root-to-leaf path of its 30 bits, top first. For a number v, walking down and taking the child with the opposite bit whenever it exists builds the best partner for v bit by bit. Doing that for every v and keeping the best gives the answer in O(30 · n). A set of prefixes does the same with hashing: at bit b, the candidate answer works when some prefix p has p ^ candidate in the set.',
        },
        {
          t: 'md',
          md: '**Gosper’s hack in use.** Start from x = (1 << k) − 1 and apply it until x reaches 2^n: you visit every k-item subset of n items in increasing order, each in O(1). It is handy when only subsets of one size matter.',
        },
      ],
    },
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'Every bit trick of the chapter on one page.',
  minutes: 5,
  blocks: [
    {
      t: 'steps',
      title: 'One bit at position i',
      items: [
        { title: 'Mask', md: '`1 << i` (use a 64-bit 1 for i ≥ 31: `1LL << i`, `1L << i`, BigInt in JavaScript).' },
        { title: 'Set', md: '`x | (1 << i)`' },
        { title: 'Clear', md: '`x & ~(1 << i)`' },
        { title: 'Toggle', md: '`x ^ (1 << i)`' },
        { title: 'Test', md: '`(x >> i) & 1`' },
      ],
    },
    {
      t: 'complexity',
      title: 'Tricks at a glance',
      rows: [
        { op: 'x & (x − 1)', time: 'x without its lowest 1', note: '0 ⇔ power of two (x > 0)' },
        { op: 'x & −x', time: 'only the lowest 1 of x', note: 'Fenwick trees' },
        { op: '(1 << k) − 1', time: 'k ones at the bottom', note: 'x & it = x mod 2ᵏ' },
        { op: 'x ^ x = 0, x ^ 0 = x', time: 'pairs cancel', note: 'single number, missing number' },
        { op: 'x << k, x >> k', time: 'x · 2ᵏ, ⌊x / 2ᵏ⌋' },
        { op: '~x', time: '−x − 1', note: '−x = ~x + 1' },
        { op: 'popcount', time: 'Kernighan: one step per 1', note: 'bits[i] = bits[i >> 1] + (i & 1)' },
        { op: 'Subsets of n items', time: 'masks 0 … 2ⁿ − 1', note: 'n ≤ 20' },
        { op: 'Next submask', time: '(sub − 1) & m', note: 'all pairs: 3ⁿ' },
        { op: 'i ^ (i >> 1)', time: 'Gray code' },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'Bugs that fail hidden tests',
      md: '- `1 << 40` in a 32-bit int: use `1LL << 40`.\n- `x & 1 == 0` parses as `x & (1 == 0)`: write `(x & 1) == 0`.\n- Shifting by 32 or more in C/C++ is undefined.\n- Right-shifting a negative number copies the sign bit; use unsigned or `>>>` when you want zeros.\n- JavaScript bitwise operators cut numbers to 32 bits: use BigInt for 64-bit values.\n- Python ints never overflow: mask with `0xFFFFFFFF` to imitate 32-bit behaviour.\n- `abs(INT_MIN)` overflows: −2³¹ has no positive partner in 32 bits.',
    },
    { t: 'check', title: 'Mixed review', ids: ['bit-q-rv-match', 'bit-q-rv-trick', 'bit-q-rv-bug', 'bit-q-rv-order'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty questions over the whole chapter.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions over every lesson. Try each one before you look at the hint.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'bit-q-t-read', 'bit-q-t-write', 'bit-q-t-neg', 'bit-q-t-byte', 'bit-q-t-and',
        'bit-q-t-xor', 'bit-q-t-not', 'bit-q-t-shl', 'bit-q-t-shr', 'bit-q-t-set',
        'bit-q-t-clear', 'bit-q-t-low', 'bit-q-t-pow2', 'bit-q-t-single', 'bit-q-t-missing',
        'bit-q-t-pop', 'bit-q-t-subsets', 'bit-q-t-submask', 'bit-q-t-add', 'bit-q-t-fill',
      ],
    },
  ],
}
