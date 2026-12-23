import type { Question } from '../../../questions/types'

const T = 'recursion'

/* Recursion — pause-and-predict questions and checks of lessons 5–8, and the cheatsheet review. */
export const questions2: Question[] = [
  /* ── 5. Divide and conquer ── */
  {
    id: 'rec-q-ask-msort-calls', topic: T, page: 'divide-conquer', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: calls of merge sort',
    prompt: 'Merge sort runs on 7 elements and stops splitting at ranges of one element. How many calls will it make in total, the first one included?',
    answer: 13,
    hint: 'Every call either has one element (a leaf) or splits into two.',
    explain: 'There are 7 leaves (one per element), and a tree in which every inner node has two children has one fewer inner node than leaves: 7 + 6 = 13 = 2n − 1.',
  },
  {
    id: 'rec-q-ask-power-calls', topic: T, page: 'divide-conquer', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: calls for 3¹³',
    prompt: 'How many calls will pw(3, 13) make in total, pw(3, 0) included?',
    answer: 5,
    explain: 'n goes 13 → 6 → 3 → 1 → 0: five calls. The number of calls is the number of binary digits of n plus one.',
  },
  {
    id: 'rec-q-dc-steps', topic: T, page: 'divide-conquer', kind: 'order', difficulty: 'easy',
    title: 'The three steps',
    prompt: 'Put the steps of a divide-and-conquer algorithm in order.',
    items: ['Divide the problem into smaller parts', 'Solve each part recursively', 'Combine the parts’ answers'],
    explain: 'Merge sort: split in half, sort each half, merge. The base case stops the dividing.',
  },
  {
    id: 'rec-q-dc-cost', topic: T, page: 'divide-conquer', kind: 'mcq', difficulty: 'medium',
    title: 'Merge sort’s cost',
    prompt: 'Merge sort does T(n) = 2T(n/2) + n work. What is that?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    answer: 1,
    explain: 'Every level of the recursion tree merges n elements in all, and halving gives log₂ n levels: n log n.',
  },
  {
    id: 'rec-q-dc-twice', topic: T, page: 'divide-conquer', kind: 'mcq', difficulty: 'hard',
    title: 'Calling the half twice',
    prompt: '`pw(x, n)` returns `pw(x, n/2) * pw(x, n/2)` (times x when n is odd), calling itself twice. How many multiplications does that make?',
    options: ['O(log n), like the fast version', 'O(n): the tree has about n leaves', 'O(n log n)', 'O(1)'],
    answer: 1,
    explain: 'Two calls per level double the work each level: 1 + 2 + 4 + … + n ≈ 2n calls. Storing the result in h first makes it one call per level, O(log n).',
  },
  {
    id: 'rec-q-dc-inv', topic: T, page: 'divide-conquer', kind: 'numeric', difficulty: 'easy',
    title: 'Count inversions',
    prompt: 'How many inversions (pairs i < j with a[i] > a[j]) does `4 1 3 2` have?',
    answer: 4,
    explain: '(4,1), (4,3), (4,2), (3,2): four. Merge sort counts them while merging, in O(n log n).',
  },
  {
    id: 'rec-q-dc-levels', topic: T, page: 'divide-conquer', kind: 'numeric', difficulty: 'easy',
    title: 'Levels of splitting',
    prompt: 'Merge sort splits 16 elements in half again and again until each part has one. How many times is a part split along one path from the top to a single element?',
    answer: 4,
    explain: '16 → 8 → 4 → 2 → 1: four splits, log₂ 16. That is also the stack depth, O(log n).',
  },

  /* ── 6. Tail calls ── */
  {
    id: 'rec-q-ask-tail-acc', topic: T, page: 'tail-calls', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the final accumulator',
    prompt: 'fact(5, 1) has become fact(4, 5). What will acc be when n reaches 1?',
    answer: 120,
    explain: 'acc collects 5, then 5·4 = 20, 20·3 = 60, 60·2 = 120: it is 5! by the time n = 1.',
  },
  {
    id: 'rec-q-tail-which', topic: T, page: 'tail-calls', kind: 'multi', difficulty: 'medium',
    title: 'Which are tail calls?',
    prompt: 'Which `return` statements make a tail call? Choose all.',
    options: ['`return f(n - 1)`', '`return n * f(n - 1)`', '`return f(n - 1) + 1`', '`return g(x, acc + 1)`'],
    answers: [0, 3],
    explain: 'A tail call is the very last thing done: its result is returned as it is. Multiplying by n or adding 1 happens after the call returns, so the frame must wait.',
  },
  {
    id: 'rec-q-tail-lang', topic: T, page: 'tail-calls', kind: 'mcq', difficulty: 'medium',
    title: 'Who removes tail calls?',
    prompt: 'Which of these languages guarantees that a tail call reuses the frame?',
    options: ['Java', 'Python', 'Scheme', 'C'],
    answer: 2,
    explain: 'Scheme’s standard requires it. Java and Python never do it; C and C++ compilers often do with optimisation on, but nothing guarantees it. So in interviews and contests, write the loop.',
  },
  {
    id: 'rec-q-tail-sum', topic: T, page: 'tail-calls', kind: 'numeric', difficulty: 'easy',
    title: 'An accumulator',
    prompt: '`s(n, acc) = n == 0 ? acc : s(n − 1, acc + n)`. What is `s(4, 0)`?',
    answer: 10,
    explain: 'acc becomes 4, 7, 9, 10 as n goes 4, 3, 2, 1, and s(0, 10) returns 10.',
  },
  {
    id: 'rec-q-tail-loop', topic: T, page: 'tail-calls', kind: 'fill', difficulty: 'medium',
    title: 'GCD as a loop',
    prompt: '`gcd(a, b) = b == 0 ? a : gcd(b, a % b)` is a tail call. Complete the loop that does the same.',
    code: `
def gcd(a, b):
    while b != 0:
        a, b = [[0]]
    return a`,
    lang: 'python',
    blanks: [['b, a % b', 'b,a%b', 'b, a%b']],
    explain: 'The tail call’s new arguments simply overwrite the old ones, exactly like the call gcd(b, a % b).',
  },
  {
    id: 'rec-q-tail-python', topic: T, page: 'tail-calls', kind: 'mcq', difficulty: 'medium',
    title: 'Tail recursion in Python',
    prompt: 'A tail-recursive Python function runs with n = 100 000. What happens?',
    options: ['It runs in one frame', 'It fails with RecursionError: Python keeps every frame', 'It is turned into a loop automatically', 'It runs, but slowly'],
    answer: 1,
    explain: 'Python never removes tail calls, and its default limit is about 1000 frames. Rewrite it as a loop.',
  },

  /* ── 7. First memoisation ── */
  {
    id: 'rec-q-ask-memo-calls', topic: T, page: 'memoisation', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: calls with a memo',
    prompt: 'With the memo, how many calls will fib(6) make in total, lookups included?',
    answer: 11,
    hint: 'Each fib(k) for k ≥ 2 is computed once and makes two calls.',
    explain: 'fib(6) … fib(2) are computed once each (5 calls), plus the calls they make that end at once: fib(1), fib(0) and the memo lookups. In all 2n − 1 = 11, against 25 without the memo.',
  },
  {
    id: 'rec-q-memo-10', topic: T, page: 'memoisation', kind: 'numeric', difficulty: 'medium',
    title: 'Calls for fib(10)',
    prompt: 'Memoised fib(n) makes 2n − 1 calls for n ≥ 1. How many for fib(10)?',
    answer: 19,
    explain: '2 · 10 − 1 = 19. The plain recursion makes 177.',
  },
  {
    id: 'rec-q-memo-when', topic: T, page: 'memoisation', kind: 'mcq', difficulty: 'easy',
    title: 'When a memo helps',
    prompt: 'When does memoisation speed up a recursion?',
    options: ['Always', 'When the same subproblems are solved again and again', 'When the recursion is a tail call', 'When the input is sorted'],
    answer: 1,
    explain: 'A memo turns a repeated question into a lookup. If no question repeats, it only costs memory.',
  },
  {
    id: 'rec-q-memo-msort', topic: T, page: 'memoisation', kind: 'mcq', difficulty: 'medium',
    title: 'Memoising merge sort?',
    prompt: 'Would a memo make merge sort faster?',
    options: ['Yes, much faster', 'No: every call sorts a different range, so nothing repeats', 'Yes, but only on sorted input', 'It would make it O(n)'],
    answer: 1,
    explain: 'Divide and conquer splits into disjoint parts; memoisation pays off when parts overlap, as in fib or grid paths.',
  },
  {
    id: 'rec-q-memo-states', topic: T, page: 'memoisation', kind: 'numeric', difficulty: 'easy',
    title: 'How many states?',
    prompt: 'paths(i, j) counts paths in a 4 × 5 grid. With a memo, at most how many different calls compute something?',
    answer: 20,
    explain: 'One per cell: 4 × 5 = 20. Without the memo the number of calls equals the number of paths, which grows exponentially with the grid.',
  },
  {
    id: 'rec-q-memo-key', topic: T, page: 'memoisation', kind: 'mcq', difficulty: 'easy',
    title: 'The memo’s key',
    prompt: '`paths(i, j)` is memoised. What must the memo be keyed by?',
    options: ['i only', 'j only', 'Both i and j', 'The number of calls so far'],
    answer: 2,
    explain: 'The key must include every argument that changes the answer. Keying by i alone would mix up different cells of a row.',
  },

  /* ── 8. Recursion to iteration ── */
  {
    id: 'rec-q-ask-prefix', topic: T, page: 'to-iteration', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: the value',
    prompt: 'What does `* + 2 3 - 9 4` evaluate to?',
    answer: 25,
    hint: 'It is (2 + 3) × (9 − 4).',
    explain: 'The operands of * are the two complete expressions after it: + 2 3 = 5 and − 9 4 = 5. 5 × 5 = 25.',
  },
  {
    id: 'rec-q-it-why', topic: T, page: 'to-iteration', kind: 'mcq', difficulty: 'easy',
    title: 'Why turn it into a loop?',
    prompt: 'A recursive solution is correct but the input can nest 10⁶ levels deep. Why rewrite it with a loop or your own stack?',
    options: ['Loops are always faster', 'A million frames overflow the call stack; your own stack lives in heap memory', 'Recursion cannot return values', 'The compiler requires it'],
    answer: 1,
    explain: 'The call stack is small (often 1–8 MB, or about 1000 calls in Python). A list or array used as a stack can grow as large as memory allows.',
  },
  {
    id: 'rec-q-it-limit', topic: T, page: 'to-iteration', kind: 'numeric', difficulty: 'easy',
    title: 'Python’s limit',
    prompt: 'What is Python’s default recursion limit, roughly?',
    answer: 1000,
    explain: '`sys.getrecursionlimit()` is 1000 by default. Raising it with `sys.setrecursionlimit` helps a little, but very deep recursion can still crash the interpreter.',
  },
  {
    id: 'rec-q-it-bottom-up', topic: T, page: 'to-iteration', kind: 'mcq', difficulty: 'medium',
    title: 'Bottom-up',
    prompt: 'J(m) = (J(m − 1) + k) mod m, with J(1) = 0. How do you compute J(10⁶) without deep recursion?',
    options: ['Memoise it', 'Loop m = 2 … n, keeping one value', 'Use a recursion tree', 'It cannot be done'],
    answer: 1,
    explain: 'Each value needs only the one before it, so compute them in the order the recursion would return them: a loop with one variable.',
  },
  {
    id: 'rec-q-it-eval', topic: T, page: 'to-iteration', kind: 'numeric', difficulty: 'medium',
    title: 'Evaluate prefix',
    prompt: 'What does `- * 3 4 5` evaluate to?',
    answer: 7,
    explain: 'Its operands are `* 3 4` = 12 and 5, so 12 − 5 = 7. Read from the right: push 5, 4, 3; * pops 3 and 4 and pushes 12; − pops 12 and 5 and pushes 7.',
  },
  {
    id: 'rec-q-it-stack', topic: T, page: 'to-iteration', kind: 'mcq', difficulty: 'easy',
    title: 'What replaces the call stack?',
    prompt: 'To remove a recursion that is not a simple tail call, what do you keep yourself?',
    options: ['A queue of results', 'A stack of the work still pending, as the calls would have kept it', 'A sorted array', 'Nothing: just delete the call'],
    answer: 1,
    explain: 'Each pending call becomes an entry you push; popping it is “returning”. Depth-first search, tree walks and expression evaluation are all written this way.',
  },

  /* ── Cheatsheet review ── */
  {
    id: 'rec-q-rv-match', topic: T, page: 'cheatsheet', kind: 'match', difficulty: 'medium',
    title: 'Pick the tool',
    prompt: 'Match each task with the recursive idea that fits it.',
    left: ['Every subset of a set', 'Sort n numbers', 'fib(90)', 'Nesting 10⁶ levels deep', 'Sum 1…n with an accumulator'],
    right: ['A take-or-skip tree', 'Divide and conquer', 'Memoisation', 'Your own stack, or a loop', 'A tail call'],
    explain: 'Subsets branch two ways per item; sorting splits and merges; fib repeats subproblems; deep nesting needs heap memory; an accumulator makes the call the last action.',
  },
  {
    id: 'rec-q-rv-space', topic: T, page: 'cheatsheet', kind: 'mcq', difficulty: 'medium',
    title: 'Stack used by merge sort',
    prompt: 'How deep does merge sort’s recursion go on n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 1,
    explain: 'Each call halves the range, so a path from the top to a single element is about log₂ n calls long.',
  },
  {
    id: 'rec-q-rv-calls', topic: T, page: 'cheatsheet', kind: 'numeric', difficulty: 'medium',
    title: 'Leaves of a ternary tree',
    prompt: 'A recursion makes 3 calls at every level and stops at depth 4. How many leaves does its tree have?',
    answer: 81,
    explain: '3⁴ = 81. Calls per level multiply: branching factor to the power of the depth.',
  },
  {
    id: 'rec-q-rv-bugs', topic: T, page: 'cheatsheet', kind: 'multi', difficulty: 'medium',
    title: 'Recursion bugs',
    prompt: 'Which of these cause a stack overflow or wrong answer? Choose all.',
    options: ['A base case some inputs never reach', 'Calling with the same argument as the caller', 'Undoing a choice after the recursive call', 'Forgetting to return the recursive call’s value'],
    answers: [0, 1, 3],
    explain: 'Unreachable base cases and calls that do not shrink recurse forever; a dropped return value loses the answer. Undoing a choice after the call is correct backtracking.',
  },
]
