import type { Page } from '../../../types'

/* Recursion, lesson format 2, lessons 5–8, the cheatsheet and the chapter test. */

/* ───────────────────────── 5. Divide and conquer ───────────────────────── */

export const divideConquer: Page = {
  id: 'divide-conquer',
  title: 'Divide and conquer',
  summary: 'Split the problem into halves, solve each recursively, combine: merge sort, fast power and friends.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'Sorting a million numbers is hard. Merging two sorted lists is easy: keep taking the smaller front. So split the list in half, sort the halves, and merge. Recursion handles the “sort the halves” part.',
    },
    {
      t: 'why',
      problem: 'A lakh of answer sheets must be put in order of roll number.',
      first: 'Take each sheet and find its place among the sorted ones.',
      hurts: 'On average you pass half of the sorted pile each time. That is about 250 crore steps.',
      idea: 'Putting **two sorted piles** together is easy: take the smaller top sheet again and again. So split, let each half be sorted in the same way, and merge.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Divide', md: 'Cut the problem into smaller problems of the same kind.' },
        { term: 'Conquer', md: 'Solve each part, by recursion.' },
        { term: 'Combine', md: 'Make one answer from the answers of the parts.' },
        { term: 'Merge', md: 'Join two sorted lists into one sorted list.' },
      ],
    },
    { t: 'viz', algo: 'rec-two-piles', caption: 'Only the two top sheets are ever compared.' },
    {
      t: 'think',
      items: [
        { ask: 'Which part of sorting is easy?', md: 'Putting two sorted piles together. The smallest sheet must lie on top of one of them.' },
        { ask: 'Where do I get two sorted piles from?', md: 'Suppose two friends sort one half each. What they do is the same job with half the sheets.' },
        { ask: 'How small must a pile be, so that no work is left?', md: 'One sheet. It is sorted.' },
        { ask: 'Does that really save anything?', md: 'Each round of merging touches all n sheets. There are only log₂ n rounds. n · log n against n².' },
        { ask: 'Does it work for other problems?', md: 'Ask: if I had the answers for both halves, could I put them together **cheaply**? If yes, use **divide and conquer**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-merge-sort',
      caption: 'Split until one element is left, then merge back up.',
      ask: [{ at: 'split', nth: 2, q: 'rec-q-ask-msort-calls' }],
    },
    {
      t: 'md',
      md: '**Divide and conquer** has three steps: divide into smaller parts, solve each part recursively, combine the answers. Merge sort does 2T(n/2) + n work: every level of its tree merges n elements, and there are log₂ n levels, so O(n log n). Fast power divides too, but needs only **one** half: xⁿ = (x^(n/2))², so log₂ n calls are enough.',
    },
    {
      t: 'idea',
      md: '**Divide, solve the parts recursively, combine.**',
      points: ['Two halves + linear combine: O(n log n)', 'One half + O(1) combine: O(log n)', 'Call a repeated half once and reuse its result'],
    },
    {
      t: 'steps',
      title: 'By hand: sort 6 2 9 4',
      items: [
        { title: 'Divide', md: '`6 2` and `9 4`, then `6`, `2`, `9`, `4`. One number is already sorted.' },
        { title: 'Merge the pairs', md: '6 and 2 become `2 6`. 9 and 4 become `4 9`.' },
        { title: 'Merge the halves', md: 'The tops are 2 and 4: take 2. Then 6 and 4: take 4. Then 6 and 9: take 6. Then 9.' },
        { title: 'Result', md: '`2 4 6 9`. Each of the 2 levels moved 4 numbers: 4 × log₂ 4 = 8 moves.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-power',
      caption: 'One recursive call per level, its result used twice.',
      ask: [{ at: 'call', nth: 2, q: 'rec-q-ask-power-calls' }],
    },
    {
      t: 'code',
      title: 'Merge sort and power by halving',
      code: {
        cpp: `void msort(vector<int>& a, vector<int>& buf, int lo, int hi) {   // [lo, hi)
    if (hi - lo <= 1) return;
    int mid = (lo + hi) / 2;
    msort(a, buf, lo, mid);
    msort(a, buf, mid, hi);
    int i = lo, j = mid, k = lo;                     // merge
    while (i < mid && j < hi) buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    copy(buf.begin() + lo, buf.begin() + hi, a.begin() + lo);
}

long long pw(long long x, long long n, long long m) {
    if (n == 0) return 1 % m;
    long long h = pw(x, n / 2, m);                   // ONE call
    long long r = h * h % m;
    return n % 2 ? r * (x % m) % m : r;
}`,
        java: `static void msort(int[] a, int[] buf, int lo, int hi) {   // [lo, hi)
    if (hi - lo <= 1) return;
    int mid = (lo + hi) >>> 1;
    msort(a, buf, lo, mid);
    msort(a, buf, mid, hi);
    int i = lo, j = mid, k = lo;                     // merge
    while (i < mid && j < hi) buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    System.arraycopy(buf, lo, a, lo, hi - lo);
}

static long pw(long x, long n, long m) {
    if (n == 0) return 1 % m;
    long h = pw(x, n / 2, m);                        // ONE call
    long r = h * h % m;
    return n % 2 == 1 ? r * (x % m) % m : r;
}`,
        python: `def msort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = msort(a[:mid]), msort(a[mid:])
    out, i, j = [], 0, 0                             # merge
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]


def pw(x, n, m):
    if n == 0:
        return 1 % m
    h = pw(x, n // 2, m)                             # ONE call
    r = h * h % m
    return r * x % m if n % 2 else r`,
        js: `function msort(a, buf = new Array(a.length), lo = 0, hi = a.length) {   // [lo, hi)
  if (hi - lo <= 1) return a;
  const mid = (lo + hi) >> 1;
  msort(a, buf, lo, mid);
  msort(a, buf, mid, hi);
  let i = lo, j = mid, k = lo;                       // merge
  while (i < mid && j < hi) buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  while (i < mid) buf[k++] = a[i++];
  while (j < hi) buf[k++] = a[j++];
  for (let t = lo; t < hi; t++) a[t] = buf[t];
  return a;
}

function pw(x, n, m) {                               // BigInt arguments
  if (n === 0n) return 1n % m;
  const h = pw(x, n / 2n, m);                        // ONE call
  const r = h * h % m;
  return n % 2n ? r * (x % m) % m : r;
}`,
        c: `void msort(int *a, int *buf, int lo, int hi) {   /* [lo, hi) */
    if (hi - lo <= 1) return;
    int mid = (lo + hi) / 2;
    msort(a, buf, lo, mid);
    msort(a, buf, mid, hi);
    int i = lo, j = mid, k = lo;                     /* merge */
    while (i < mid && j < hi) buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = buf[t];
}

long long pw(long long x, long long n, long long m) {
    if (n == 0) return 1 % m;
    long long h = pw(x, n / 2, m);                   /* ONE call */
    long long r = h * h % m;
    return n % 2 ? r * (x % m) % m : r;
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Divide-and-conquer costs',
      rows: [
        { op: 'Merge sort: 2T(n/2) + O(n)', time: 'O(n log n)', space: 'O(n) buffer, O(log n) stack' },
        { op: 'Count inversions while merging', time: 'O(n log n)' },
        { op: 'Power by halving: T(n/2) + O(1)', time: 'O(log n)', space: 'O(log n) stack' },
        { op: 'Best run, split at the middle', time: 'O(n log n)', note: 'Kadane: O(n)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'By hand',
          ask: 'Merge 2 7 9 and 1 8. How many comparisons?',
          work: ['1; then 2; then 7; then 8.', 'Pile 2 is empty: lay down 9.'],
          answer: '1 2 7 8 9 after 4 comparisons',
        },
        {
          title: 'The largest by halves',
          ask: 'Find the largest of 8 numbers by halves. How many comparisons? Is it better than one walk?',
          work: ['4 + 2 + 1 = 7.', 'One walk also takes 7.'],
          answer: 'the same; halving helps only when it saves work',
        },
        {
          title: 'Fast power',
          ask: '3¹⁶ by halves: how many multiplications?',
          work: ['3¹⁶ = (3⁸)², 3⁸ = (3⁴)², 3⁴ = (3²)², 3² = 3 · 3.'],
          answer: '4, in place of 15',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Counting votes', md: 'Each booth counts its own, then districts add up the booths, and states the districts.' },
        { place: 'Sorting files too big for memory', md: 'Sort pieces that fit, write them to disk, then merge.' },
        { place: 'Many computers together', md: 'Each machine works on a part, and the partial answers are combined.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-dc-steps', 'rec-q-dc-cost', 'rec-q-dc-twice', 'rec-q-dc-inv', 'rec-q-dc-levels'] },
    {
      t: 'deeper',
      title: 'Counting while you merge, and the best run',
      blocks: [
        {
          t: 'md',
          md: '**Inversions.** A pair i < j with a[i] > a[j] lies in the left half, in the right half, or across. The recursive calls count the first two kinds. While merging, when the right half’s front is smaller than the left half’s front, it is smaller than every element still waiting on the left: add their number. Each crossing pair is counted once, so the whole count costs no more than the sort.',
        },
        {
          t: 'md',
          md: '**The best run of consecutive elements.** It lies in the left half, in the right half, or crosses the middle. A crossing run is a suffix of the left half plus a prefix of the right half, so the best one is the best suffix sum plus the best prefix sum, found by two scans from the middle outward. T(n) = 2T(n/2) + n again: O(n log n).',
        },
        {
          t: 'md',
          md: '**Why it works so often.** If combining costs less than solving, halving wins: two halves of n/2 cost less than one problem of n whenever the work grows faster than linearly. The Complexity chapter’s Master theorem turns T(n) = aT(n/b) + f(n) into a running time in one line.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 6. Tail calls ───────────────────────── */

export const tailCalls: Page = {
  id: 'tail-calls',
  title: 'Tail calls',
  summary: 'When the recursive call is the very last action, nothing waits: it is a loop in disguise.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: '`return n * fact(n − 1)` must wait for the call, then multiply. What if the multiplication happened before the call? Then nothing would wait, and one frame could do all the work.',
    },
    {
      t: 'why',
      problem: 'fact(100000) is a correct recursion, and it crashes. A hundred thousand frames are waiting, each just to do one multiplication.',
      first: 'Ask for a bigger stack.',
      hurts: 'It moves the limit and does not remove it. The next input is larger again.',
      idea: 'Do the multiplication **before** the call and hand the result along. Then no frame has anything left to do, and one frame, or a plain loop, is enough.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Tail call', md: 'A call that is the very last thing a function does.' },
        { term: 'Pending work', md: 'What is still to be done after the call comes back, such as "times n".' },
        { term: 'Accumulator', md: 'An extra argument that carries the answer so far.' },
      ],
    },
    { t: 'viz', algo: 'rec-baton', caption: 'Look at who waits in plan 1, and that nobody does in plan 2.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does each frame have to stay?', md: 'Because something is left to do after the answer comes: "times n". The frame remembers this n.' },
        { ask: 'Could I do that work before I call?', md: 'Yes, if I carry the result so far with me. n = 4, so far 1. Then n = 3, so far 4.' },
        { ask: 'What is left to do after the call now?', md: 'Nothing. The answer of the last call is already the answer of all. Its frame could be thrown away.' },
        { ask: 'What does that look like?', md: 'Two values that change each round, and a test for the end. This is a **loop**. Many languages don’t do the step for you, so write the loop yourself.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-tail-fact',
      caption: 'The accumulator carries the answer, so the frame is simply overwritten.',
      ask: [{ at: 'reuse', nth: 1, q: 'rec-q-ask-tail-acc' }],
    },
    {
      t: 'md',
      md: 'A **tail call** is a call whose result is returned unchanged: `return f(n − 1, acc · n)`. The caller has nothing left to do, so its frame is not needed. Pass the work done so far in an **accumulator** argument. Scheme guarantees frame reuse; Java and Python never do it, and C or C++ only sometimes. So in practice you turn the tail call into a loop yourself: the arguments become loop variables.',
    },
    {
      t: 'idea',
      md: '**A tail call is a loop: overwrite the arguments and jump back to the top.**',
      points: ['`return f(...)` with nothing after it is a tail call', '`n * f(...)` or `f(...) + 1` is not', 'Move the pending work into an accumulator'],
    },
    {
      t: 'steps',
      title: 'By hand: fact(4) with an accumulator',
      items: [
        { title: 'Start', md: 'n = 4, acc = 1.' },
        { title: 'Multiply first, then call', md: 'n = 3, acc = 1 × 4 = 4.' },
        { title: 'Again', md: 'n = 2, acc = 12. Then n = 1, acc = 24.' },
        { title: 'Finish', md: 'n is 1, so the answer is acc = 24. Nothing had to come back up.' },
        { title: 'See the loop', md: 'Only two boxes changed, n and acc. That is a loop with two variables.' },
      ],
    },
    {
      t: 'code',
      title: 'Factorial: waiting, tail-recursive, and the loop it becomes',
      code: {
        cpp: `long long fact(int n) {                   // waits: n frames
    return n <= 1 ? 1 : n * fact(n - 1);
}

long long factTail(int n, long long acc = 1) {   // tail call
    return n <= 1 ? acc : factTail(n - 1, acc * n);
}

long long factLoop(int n) {               // the same, as a loop
    long long acc = 1;
    while (n > 1) { acc *= n; n--; }
    return acc;
}`,
        java: `static long fact(int n) {                 // waits: n frames
    return n <= 1 ? 1 : n * fact(n - 1);
}

static long factTail(int n, long acc) {   // tail call: factTail(n, 1)
    return n <= 1 ? acc : factTail(n - 1, acc * n);
}

static long factLoop(int n) {             // the same, as a loop
    long acc = 1;
    while (n > 1) { acc *= n; n--; }
    return acc;
}`,
        python: `def fact(n):                              # waits: n frames
    return 1 if n <= 1 else n * fact(n - 1)


def fact_tail(n, acc=1):                  # tail call (Python still keeps frames)
    return acc if n <= 1 else fact_tail(n - 1, acc * n)


def fact_loop(n):                         # the same, as a loop
    acc = 1
    while n > 1:
        acc *= n
        n -= 1
    return acc`,
        js: `function fact(n) {                        // waits: n frames
  return n <= 1 ? 1 : n * fact(n - 1);
}

function factTail(n, acc = 1) {           // tail call
  return n <= 1 ? acc : factTail(n - 1, acc * n);
}

function factLoop(n) {                    // the same, as a loop
  let acc = 1;
  while (n > 1) { acc *= n; n--; }
  return acc;
}`,
        c: `long long fact(int n) {                   /* waits: n frames */
    return n <= 1 ? 1 : n * fact(n - 1);
}

long long fact_tail(int n, long long acc) {   /* tail call: fact_tail(n, 1) */
    return n <= 1 ? acc : fact_tail(n - 1, acc * n);
}

long long fact_loop(int n) {              /* the same, as a loop */
    long long acc = 1;
    while (n > 1) { acc *= n; n--; }
    return acc;
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Stack used',
      rows: [
        { op: 'n * fact(n − 1)', time: 'O(n)', space: 'O(n) frames' },
        { op: 'factTail(n − 1, acc · n), frame reused', time: 'O(n)', space: 'O(1)' },
        { op: 'The loop', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Is it a tail call?',
          ask: '`return 1 + len(rest)` and `return len(rest, count + 1)`. Which one?',
          work: ['The first still has to add 1 after the call.', 'The second hands everything over.'],
          answer: 'the second',
        },
        {
          title: 'As a loop',
          ask: '`gcd(a, b)`: if b = 0 return a, else return gcd(b, a mod b). Write it as a loop.',
          work: ['Nothing is done after the call.', 'while b ≠ 0: (a, b) ← (b, a mod b).'],
          answer: 'one line in a loop, then return a',
        },
        {
          title: 'Two calls',
          ask: 'fib(n) = fib(n − 1) + fib(n − 2). Can both be tail calls?',
          work: ['After both calls an addition is left.', 'But carry two numbers: (a, b) → (b, a + b).'],
          answer: 'not as written; with two carried values it is a loop',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A relay race', md: 'Hand over the baton and you are finished. You do not wait at the track for the end.' },
        { place: 'A running bill', md: 'The waiter carries the total so far from table to table, and does not add up at the end.' },
        { place: 'Functional languages', md: 'Scheme has no need for loops, since it promises that tail calls use no extra frames.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-tail-which', 'rec-q-tail-lang', 'rec-q-tail-sum', 'rec-q-tail-loop', 'rec-q-tail-python'] },
    {
      t: 'deeper',
      title: 'Tail calls you already know',
      blocks: [
        {
          t: 'md',
          md: '`gcd(a, b) = b == 0 ? a : gcd(b, a % b)` and recursive binary search are both tail-recursive: each call returns the next call’s answer unchanged. That is why their loop versions are so short. The Collatz steps, the digital root and reversing a number with an accumulator all follow the same recipe.',
        },
        {
          t: 'md',
          md: '**The recipe.** (1) Find the work done after the call. (2) Move it into an extra argument, so it happens before the call. (3) Return the accumulator in the base case. (4) Replace the call with “update the arguments, go back to the top”. Not every recursion can be converted this way: two recursive calls (fib, merge sort) cannot both be last. Those need your own stack (lesson 8) or memoisation (lesson 7).',
        },
      ],
    },
  ],
}

/* ───────────────────────── 7. First memoisation ───────────────────────── */

export const memoisation: Page = {
  id: 'memoisation',
  title: 'First memoisation',
  summary: 'Remember every answer the first time you compute it: exponential recursions become linear.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Your little brother asks: "What is 17 × 23?" You work it out: 391. A minute later he asks again. **Do you calculate it a second time?** Your fib function does, crores of times.',
    },
    {
      t: 'why',
      problem: 'The tree of fib(50) has about 4,000 crore calls. But it asks only 51 different questions, fib(0) to fib(50).',
      first: 'Let it run, or buy a faster computer.',
      hurts: 'Even at 10 crore calls a second it takes several minutes. And each further step makes it about 1.6 times slower.',
      idea: 'Keep a **notebook**. Before working something out, look whether it is there. After working it out, write it down. Each question is then answered once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Memo', md: 'The notebook: a table from a question to its answer.' },
        { term: 'Subproblem', md: 'One smaller question that the recursion asks.' },
        { term: 'Overlapping', md: 'The same subproblem comes up in several places of the tree.' },
        { term: 'State', md: 'The arguments that fully describe a subproblem.' },
      ],
    },
    { t: 'viz', algo: 'rec-stairs', caption: 'Each stair is worked out once, then only read.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the tree of fib(6) show?', md: 'fib(4) stands there twice, fib(3) three times. Each time a whole tree hangs below it.' },
        { ask: 'How many **different** questions are there?', md: 'fib(0) to fib(6): only 7. All the rest are repeats.' },
        { ask: 'When are two calls the same question?', md: 'When all arguments are equal, and the function looks at nothing else. Then the answer is the same as well.' },
        { ask: 'So what do I change?', md: 'Two lines. Before working: is it in the notebook? After working: write it in. This is **memoisation**.' },
        { ask: 'What does it cost now?', md: 'Different questions times the work for each. For fib: n · 1. This is how you will count in dynamic programming too.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-fib-memo',
      caption: 'A repeated call finds its answer in the memo and stops at once.',
      ask: [{ at: 'call', nth: 2, q: 'rec-q-ask-memo-calls' }],
    },
    {
      t: 'md',
      md: '**Memoisation** adds a table to a recursion: before computing f(x), look it up; after computing it, store it. It pays off when the same subproblems repeat, called **overlapping subproblems**. The running time becomes (number of different arguments) × (work per call): fib(n) drops from about 1.618ⁿ calls to 2n − 1. This is the first step of dynamic programming.',
    },
    {
      t: 'idea',
      md: '**Same question twice? Answer it once and look it up after that.**',
      points: ['Key the memo by every argument that changes the answer', 'Time = distinct states × work per state', 'Useless when nothing repeats (merge sort)'],
    },
    {
      t: 'steps',
      title: 'By hand: fib(5) with a notebook',
      items: [
        { title: 'Go down the left side', md: 'fib(5) asks fib(4), which asks fib(3), which asks fib(2). fib(2) = 1 + 0 = 1. Write it down.' },
        { title: 'fib(3)', md: '1 + fib(1) = 2. Write it down.' },
        { title: 'fib(4)', md: 'Needs fib(3) + fib(2). Both are known now: 2 + 1 = 3. No new tree below fib(2).' },
        { title: 'fib(5)', md: 'fib(4) + fib(3) = 3 + 2 = 5. Look up, add, finished.' },
        { title: 'Count', md: '9 calls instead of 15. For fib(50): 99 instead of 4,000 crore.' },
      ],
    },
    {
      t: 'code',
      title: 'Fibonacci and grid paths with a memo',
      code: {
        cpp: `long long memo[100];          // fill with -1 first

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];          // seen before
    return memo[n] = fib(n - 1) + fib(n - 2);   // compute once, keep
}

long long pathsMemo[105][105];                  // fill with -1 first

long long paths(int i, int j) {                 // moves: right or down
    if (i < 0 || j < 0) return 0;
    if (i == 0 && j == 0) return 1;
    long long &m = pathsMemo[i][j];
    if (m != -1) return m;
    return m = paths(i - 1, j) + paths(i, j - 1);
}`,
        java: `static long[] memo = new long[100];       // fill with -1 first

static long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];          // seen before
    return memo[n] = fib(n - 1) + fib(n - 2);   // compute once, keep
}

static long[][] pathsMemo = new long[105][105]; // fill with -1 first

static long paths(int i, int j) {               // moves: right or down
    if (i < 0 || j < 0) return 0;
    if (i == 0 && j == 0) return 1;
    if (pathsMemo[i][j] != -1) return pathsMemo[i][j];
    return pathsMemo[i][j] = paths(i - 1, j) + paths(i, j - 1);
}`,
        python: `from functools import cache


memo = {}


def fib(n):
    if n < 2:
        return n
    if n not in memo:                           # compute once, keep
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


@cache                                          # the same idea, built in
def paths(i, j):                                # moves: right or down
    if i < 0 or j < 0:
        return 0
    if i == 0 and j == 0:
        return 1
    return paths(i - 1, j) + paths(i, j - 1)`,
        js: `const memo = new Map();

function fib(n) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);          // seen before
  const v = fib(n - 1) + fib(n - 2);            // compute once, keep
  memo.set(n, v);
  return v;
}

const pathsMemo = new Map();

function paths(i, j) {                          // moves: right or down
  if (i < 0 || j < 0) return 0;
  if (i === 0 && j === 0) return 1;
  const key = i + ',' + j;
  if (!pathsMemo.has(key)) pathsMemo.set(key, paths(i - 1, j) + paths(i, j - 1));
  return pathsMemo.get(key);
}`,
        c: `long long memo[100];          /* fill with -1 first */

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];          /* seen before */
    return memo[n] = fib(n - 1) + fib(n - 2);   /* compute once, keep */
}

long long paths_memo[105][105];                 /* fill with -1 first */

long long paths(int i, int j) {                 /* moves: right or down */
    if (i < 0 || j < 0) return 0;
    if (i == 0 && j == 0) return 1;
    if (paths_memo[i][j] != -1) return paths_memo[i][j];
    return paths_memo[i][j] = paths(i - 1, j) + paths(i, j - 1);
}`,
      },
    },
    {
      t: 'complexity',
      title: 'With and without a memo',
      rows: [
        { op: 'fib(n)', time: 'O(1.618ⁿ) → O(n)', space: 'O(n)' },
        { op: 'Grid paths r × c', time: 'exponential → O(r·c)', space: 'O(r·c)' },
        { op: 'C(n, k) by Pascal’s rule', time: 'C(n, k) calls → O(n·k)', space: 'O(n·k)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Count the questions',
          ask: '`paths(r, c)` = paths(r − 1, c) + paths(r, c − 1) on a 10 × 10 grid. How many different questions?',
          work: ['r has 10 values, c has 10.'],
          answer: '100, though the plain recursion makes tens of thousands of calls',
        },
        {
          title: 'By hand',
          ask: 'Stairs with moves of 1, 2 or 3. ways(1) = 1, ways(2) = 2, ways(3) = 4. ways(5)?',
          work: ['ways(4) = 4 + 2 + 1 = 7.', 'ways(5) = 7 + 4 + 2.'],
          answer: '13',
        },
        {
          title: 'Does it help?',
          ask: 'Merge sort with a notebook: is it faster?',
          work: ['Each call gets another part of the list.', 'No question comes twice.'],
          answer: 'no; first look for repeats',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Browser cache', md: 'A picture that was loaded once is not fetched again.' },
        { place: 'Route planning', md: 'The best way from a junction is worked out once and used by every route through it.' },
        { place: 'When it does not help', md: 'In merge sort no two calls get the same part, so the notebook would never be read.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-memo-10', 'rec-q-memo-when', 'rec-q-memo-msort', 'rec-q-memo-states', 'rec-q-memo-key'] },
    {
      t: 'deeper',
      title: 'From memo to table',
      blocks: [
        {
          t: 'md',
          md: 'A memoised recursion fills its table in whatever order the calls happen (top-down). You can also fill the same table in a fixed order, smallest arguments first, with a loop (bottom-up): fib[i] = fib[i − 1] + fib[i − 2] for i = 2 … n. Same answers, no recursion depth, and often less overhead. This is **dynamic programming**; the DP chapters start exactly here.',
        },
        {
          t: 'md',
          md: '**What to memoise.** A function is safe to memoise when its answer depends only on its arguments: no global state that changes, no randomness. The memo’s size is the number of different argument combinations, so keep the arguments small: pass an index into the input, not a copy of the input.',
        },
        {
          t: 'md',
          md: '**Decode ways.** “226” can be read as 2-2-6, 22-6 or 2-26. From position i, read one digit (not 0) or two (10 to 26): ways(i) = ways(i + 1) + ways(i + 2) when both are allowed. Without a memo a string of 2000 ones takes about 1.618²⁰⁰⁰ calls; with one, 2000.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 8. Recursion to iteration ───────────────────────── */

export const toIteration: Page = {
  id: 'to-iteration',
  title: 'Recursion to iteration',
  summary: 'When the input decides the depth, replace the call stack with a loop or a stack of your own.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'A recursive parser handles `[1,[2,[3]]]` beautifully, then crashes on a list nested 100,000 deep. The code is right; the call stack is just too small. Keep the stack yourself.',
    },
    {
      t: 'why',
      problem: 'Your recursion is right for every small test. On the last one, nested 1,00,000 deep, it dies with "stack overflow".',
      first: 'Rewrite everything from scratch as some clever loop.',
      hurts: 'That is hard, and it is easy to break what already worked.',
      idea: 'Recursion only needs a **pile of unfinished work**. The computer kept that pile for you in a small place. Keep it yourself, in ordinary memory, where there is room for millions.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Stack', md: 'A pile: the last thing put on is the first one taken off.' },
        { term: 'Push and pop', md: 'Put on top, take from the top.' },
        { term: 'Heap memory', md: 'The large part of memory where ordinary lists live.' },
        { term: 'Prefix notation', md: 'The sign comes first: `+ 2 3` means 2 + 3.' },
        { term: 'Bottom-up', md: 'Begin with the smallest answer and build up to the one you want.' },
      ],
    },
    { t: 'viz', algo: 'rec-todo-pile', caption: 'The pile remembers what is still to be done.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does a deep recursion crash?', md: 'Each waiting call lies in a small, fixed piece of memory: the call stack. It holds some thousands of frames, not millions.' },
        { ask: 'What is kept there for me?', md: 'For each waiting call: which part it had, and where it wanted to go on. That is only a **list of unfinished work**.' },
        { ask: 'Can I keep this list myself?', md: 'Yes: a stack of my own, in ordinary memory. Push what is still to be done, pop the next.' },
        { ask: 'Do I always need the stack?', md: 'No. If nothing is left to do after the call, a loop with one or two variables is enough. If I can start from the smallest answer, fill a table **bottom-up**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-explicit-stack',
      caption: 'Read from the right: numbers wait on the stack until an operator uses them.',
      ask: [{ at: 'push', nth: 2, q: 'rec-q-ask-prefix' }],
    },
    {
      t: 'md',
      md: 'Three ways out, from simplest. A **tail call** becomes a loop (lesson 6). A recursion where each value needs only the one before it runs **bottom-up**: compute f(1), f(2), … in order. Anything else gets an **explicit stack**: push the work a call would do later, pop to “return”. Your stack lives in heap memory, which holds millions of entries, while the call stack often holds only thousands of frames.',
    },
    {
      t: 'idea',
      md: '**Depth set by the input? Use a loop, a bottom-up order, or your own stack.**',
      points: ['Tail call: overwrite the arguments', 'f(m) needs only f(m − 1): loop upward', 'Otherwise: push pending work, pop to return'],
    },
    {
      t: 'steps',
      title: 'By hand: * + 2 3 4, read from the right',
      items: [
        { title: '4, then 3, then 2', md: 'Numbers wait on the pile. From the top: 2, 3, 4.' },
        { title: 'The sign +', md: 'Take the two on top, 2 and 3. Put back 5. The pile is 5, 4.' },
        { title: 'The sign *', md: 'Take 5 and 4. Put back 20.' },
        { title: 'The end', md: 'One number is left: 20, which is (2 + 3) × 4. No function called itself.' },
      ],
    },
    {
      t: 'code',
      title: 'Josephus bottom-up, and prefix notation with a stack',
      code: {
        cpp: `long long josephus(long long n, long long k) {   // J(m) = (J(m-1) + k) mod m
    long long j = 0;                           // J(1) = 0
    for (long long m = 2; m <= n; m++) j = (j + k) % m;
    return j + 1;                              // positions from 1
}

long long evalPrefix(const vector<string>& t) {
    vector<long long> st;
    for (int i = (int)t.size() - 1; i >= 0; i--) {     // right to left
        if (t[i] == "+" || t[i] == "-" || t[i] == "*") {
            long long a = st.back(); st.pop_back();
            long long b = st.back(); st.pop_back();
            st.push_back(t[i] == "+" ? a + b : t[i] == "-" ? a - b : a * b);
        } else st.push_back(stoll(t[i]));
    }
    return st.back();
}`,
        java: `static long josephus(long n, long k) {     // J(m) = (J(m-1) + k) mod m
    long j = 0;                                // J(1) = 0
    for (long m = 2; m <= n; m++) j = (j + k) % m;
    return j + 1;                              // positions from 1
}

static long evalPrefix(String[] t) {
    ArrayDeque<Long> st = new ArrayDeque<>();
    for (int i = t.length - 1; i >= 0; i--) {  // right to left
        String x = t[i];
        if (x.equals("+") || x.equals("-") || x.equals("*")) {
            long a = st.pop(), b = st.pop();
            st.push(x.equals("+") ? a + b : x.equals("-") ? a - b : a * b);
        } else st.push(Long.parseLong(x));
    }
    return st.pop();
}`,
        python: `def josephus(n, k):                       # J(m) = (J(m-1) + k) mod m
    j = 0                                     # J(1) = 0
    for m in range(2, n + 1):
        j = (j + k) % m
    return j + 1                              # positions from 1


def eval_prefix(tokens):
    st = []
    for x in reversed(tokens):                # right to left
        if x in ('+', '-', '*'):
            a, b = st.pop(), st.pop()
            st.append(a + b if x == '+' else a - b if x == '-' else a * b)
        else:
            st.append(int(x))
    return st[0]`,
        js: `function josephus(n, k) {                 // J(m) = (J(m-1) + k) mod m
  let j = 0;                                  // J(1) = 0
  for (let m = 2; m <= n; m++) j = (j + k) % m;
  return j + 1;                               // positions from 1
}

function evalPrefix(t) {
  const st = [];
  for (let i = t.length - 1; i >= 0; i--) {   // right to left
    const x = t[i];
    if (x === '+' || x === '-' || x === '*') {
      const a = st.pop(), b = st.pop();
      st.push(x === '+' ? a + b : x === '-' ? a - b : a * b);
    } else st.push(Number(x));
  }
  return st[0];
}`,
        c: `long long josephus(long long n, long long k) {   /* J(m) = (J(m-1) + k) mod m */
    long long j = 0;                           /* J(1) = 0 */
    for (long long m = 2; m <= n; m++) j = (j + k) % m;
    return j + 1;                              /* positions from 1 */
}

long long eval_prefix(char **t, int n, long long *st) {   /* st: room for n values */
    int top = 0;
    for (int i = n - 1; i >= 0; i--) {         /* right to left */
        char c = t[i][0];
        if (t[i][1] == '\\0' && (c == '+' || c == '-' || c == '*')) {
            long long a = st[--top], b = st[--top];
            st[top++] = c == '+' ? a + b : c == '-' ? a - b : a * b;
        } else st[top++] = atoll(t[i]);
    }
    return st[0];
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Where the depth lives',
      rows: [
        { op: 'Recursion, depth d', time: 'same', space: 'd frames on the call stack' },
        { op: 'Loop or bottom-up', time: 'same', space: 'O(1) or the table' },
        { op: 'Explicit stack', time: 'same', space: 'd entries in heap memory' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'In which order?',
          ask: 'You push 1, then 2, then 3, and pop until it is empty. What order? How do you get 1 2 3?',
          work: ['The last one in comes out first: 3 2 1.', 'Push them the other way round.'],
          answer: '3 2 1; push 3, 2, 1 to get 1 2 3',
        },
        {
          title: 'Prefix by hand',
          ask: '`− 9 * 2 3`, read from the right. The result?',
          work: ['Push 3, push 2. The *: 2 · 3 = 6, push.', 'Push 9. The −: 9 − 6.'],
          answer: '3',
        },
        {
          title: 'Bottom-up',
          ask: 'fib(6) without a recursion and with two boxes.',
          work: ['(0, 1) → (1, 1) → (1, 2) → (2, 3) → (3, 5) → (5, 8) → (8, 13).', 'After 6 moves the first box holds fib(6).'],
          answer: '8',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Undo', md: 'An editor keeps its own pile of changes. The last one is undone first.' },
        { place: 'Web crawlers', md: 'Links still to be visited wait in a list, not in a million nested calls.' },
        { place: 'When recursion is fine', md: 'If the depth is small for sure, as with halving, recursion is shorter and clearer.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-it-why', 'rec-q-it-limit', 'rec-q-it-bottom-up', 'rec-q-it-eval', 'rec-q-it-stack'] },
    {
      t: 'deeper',
      title: 'Simulating any recursion',
      blocks: [
        {
          t: 'md',
          md: 'Any recursion can be simulated: push a record for each pending call holding its arguments and **where it was** (which recursive call it is waiting on). Pop the top record, continue it from that point, and push records for the calls it makes. It is exactly what the machine does with frames. In practice you rarely need the general form: tree walks, depth-first search and expression evaluation all have short explicit-stack versions, which the Trees and Graphs chapters use.',
        },
        {
          t: 'md',
          md: '**Order matters.** A stack returns the last thing pushed first. To visit children left to right with an explicit stack, push them right to left. Reading prefix notation from the right works for the same reason: the operands an operator needs were pushed just before it is reached.',
        },
        {
          t: 'md',
          md: '**Only a counter.** In the weighted nested sum, the recursive parser only remembers how deep it is. So the “stack” collapses to one integer: add 1 at `[`, subtract 1 at `]`, multiply each number by it. Always ask what the frames actually remember; often it is much less than a full stack.',
        },
      ],
    },
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'Every recursion pattern of the chapter on one page, with its cost.',
  minutes: 5,
  blocks: [
    {
      t: 'steps',
      title: 'Writing a recursive function',
      items: [
        { title: 'Say what it returns', md: '“sum(i) is the sum from i to the end.” One sentence, in words.' },
        { title: 'Base case', md: 'The smallest input, answered directly: empty, 0, one element, lo > hi.' },
        { title: 'Step', md: 'Build the answer from a smaller call, and trust that call.' },
        { title: 'Progress', md: 'Every argument must move toward the base case on every path.' },
        { title: 'Cost', md: 'Time = nodes of the recursion tree × work per node. Space = its height.' },
      ],
    },
    {
      t: 'complexity',
      title: 'Patterns at a glance',
      rows: [
        { op: 'Shrink by one (sum, reverse, palindrome)', time: 'O(n)', space: 'O(n)' },
        { op: 'Halve, one branch (binary search, power)', time: 'O(log n)', space: 'O(log n)' },
        { op: 'Halve, two branches + merge (merge sort)', time: 'O(n log n)', space: 'O(n)' },
        { op: 'Take or skip n items (subsets)', time: 'O(2ⁿ · n)', space: 'O(n)' },
        { op: 'Every ordering (permutations)', time: 'O(n! · n)', space: 'O(n)' },
        { op: 'Memoised, S states, W work each', time: 'O(S · W)', space: 'O(S)' },
        { op: 'Tail call or bottom-up loop', time: 'same', space: 'O(1)' },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'Bugs that fail hidden tests',
      md: '- A base case some inputs jump over (stepping by 2 past 0).\n- Slicing a copy at every call: O(n²) instead of O(n).\n- Calling the same half twice (`pw(n/2) * pw(n/2)`): O(n) instead of O(log n).\n- Forgetting to undo a choice after the recursive call.\n- Deep input (10⁵ levels) on the call stack, above all in Python and Java.\n- A memo keyed by only some of the arguments.',
    },
    { t: 'check', title: 'Mixed review', ids: ['rec-q-rv-match', 'rec-q-rv-space', 'rec-q-rv-calls', 'rec-q-rv-bugs'] },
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
        'rec-q-t-frames', 'rec-q-t-lifo', 'rec-q-t-print', 'rec-q-t-base', 'rec-q-t-sum-digits',
        'rec-q-t-hanoi', 'rec-q-t-tree', 'rec-q-t-subsets', 'rec-q-t-parens', 'rec-q-t-reverse',
        'rec-q-t-indices', 'rec-q-t-dc', 'rec-q-t-pow', 'rec-q-t-msort', 'rec-q-t-tail',
        'rec-q-t-memo', 'rec-q-t-memo-states', 'rec-q-t-overflow', 'rec-q-t-fill', 'rec-q-t-match',
      ],
    },
  ],
}
